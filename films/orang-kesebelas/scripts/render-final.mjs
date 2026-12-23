// RobMotion — render final per segmen (bisa dilanjutkan bila terhenti), gabung segmen,
// lalu tempel VO di offsetnya (+ musik opsional) dan normalisasi dua lintasan ke −14 LUFS,
// true peak −1.5 dBTP.
//
// Pakai: node scripts/render-final.mjs --comp=FilmFinal --out=out/film.mp4 --vo=public/audio/vo.wav --offset=0.25
//        [--music=public/audio/musik.wav --musicDb=-20] [--sfx=public/audio/sfx.wav] [--seg=8] [--crf=16]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const arg = (k, d) => {
  const a = process.argv.find((x) => x.startsWith(`--${k}=`));
  return a ? a.slice(k.length + 3) : d;
};
const comp = arg("comp");
const out = arg("out");
if (!comp || !out) {
  console.error("Pakai: node scripts/render-final.mjs --comp=<Final> --out=<file.mp4> [--vo=<audio>] [--offset=<detik>]");
  process.exit(1);
}
const vo = arg("vo");
const offset = Number(arg("offset", "0"));
const music = arg("music");
const musicDb = Number(arg("musicDb", "-20"));
const sfx = arg("sfx");
const segSec = Number(arg("seg", "8"));
const crf = Number(arg("crf", "16"));
const gl = process.env.GL || "angle";

const work = path.join(path.dirname(out), `.${path.basename(out, ".mp4")}_seg`);
fs.mkdirSync(work, { recursive: true });

// ── video per segmen ────────────────────────────────────────────────────────
console.log("bundle…");
const serveUrl = process.env.SERVE_URL || (await bundle({ entryPoint: path.resolve("src/index.ts") })); // SERVE_URL: pakai bundel jadi (aman untuk beberapa proses sekaligus)
const browserExecutable = process.env.BROWSER_EXE || null;
const composition = await selectComposition({ serveUrl, id: comp, chromiumOptions: { gl }, browserExecutable, timeoutInMilliseconds: 300000 });
const { durationInFrames: N, fps } = composition;
const per = Math.max(1, Math.round(segSec * fps));
const total = Math.ceil(N / per);
const segs = [];
for (let a = 0, k = 0; a < N; a += per, k++) {
  const b = Math.min(N - 1, a + per - 1);
  const file = path.join(work, `seg_${String(k).padStart(4, "0")}.mp4`);
  segs.push(file);
  if (fs.existsSync(file) && fs.statSync(file).size > 1000) continue; // sudah ada → lanjut
  if (process.env.ONLY && !process.env.ONLY.split(",").map(Number).includes(k)) continue; // ONLY=0,1,12: render segmen tertentu saja (demo)
  // WORKER=k/n: beberapa proses paralel (tiap proses punya browser/GPU sendiri) membagi segmen
  const [wk, wn] = (process.env.WORKER || "0/1").split("/").map(Number);
  if (k % wn !== wk) continue;
  const tmp = file.replace(".mp4", ".part.mp4");
  const t0 = Date.now();
  await renderMedia({ serveUrl, composition, codec: "h264", crf, muted: true, frameRange: [a, b], outputLocation: tmp, chromiumOptions: { gl }, pixelFormat: "yuv420p", browserExecutable, timeoutInMilliseconds: 300000, concurrency: Number(process.env.CONCURRENCY || 4) });
  fs.renameSync(tmp, file);
  console.log(`segmen ${k + 1}/${total} (frame ${a}–${b}) ${((Date.now() - t0) / 1000).toFixed(0)} dtk`);
}
if ((process.env.WORKER || process.env.ONLY) && !segs.every((f) => fs.existsSync(f))) {
  console.log("worker selesai; segmen lain masih dikerjakan proses lain");
  process.exit(0);
}
const list = path.join(work, "list.txt");
fs.writeFileSync(list, segs.map((f) => `file '${path.resolve(f).replace(/\\/g, "/")}'`).join("\n"));
const silent = path.join(work, "video.mp4");
execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", silent]);
const dur = N / fps;

// ── audio ───────────────────────────────────────────────────────────────────
if (!vo && !music && !sfx) {
  fs.copyFileSync(silent, out);
} else {
  const inputs = [];
  const chains = [];
  const labels = [];
  let n = 1;
  const add = (file, chain, label) => {
    inputs.push("-i", file);
    chains.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,${chain}[${label}]`);
    labels.push(`[${label}]`);
    n++;
  };
  // VO mono: ffmpeg mengecilkannya 3 dB saat dijadikan stereo, padahal sfx sudah stereo; kembalikan supaya imbangannya sesuai hitungan sfx.py
  const kanal = vo ? execFileSync("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels", "-of", "csv=p=0", vo]).toString().trim() : "2";
  if (vo) add(vo, `volume=${kanal === "1" ? "3.01" : "0"}dB,adelay=${Math.round(offset * 1000)}:all=1`, "v");
  if (music) add(music, `volume=${musicDb}dB`, "m");
  if (sfx) add(sfx, "anull", "s"); // sfx.wav sudah disusun sepanjang film dari detik 0
  const mix = labels.length > 1 ? `${labels.join("")}amix=inputs=${labels.length}:duration=longest:normalize=0[a0]` : `${labels[0]}anull[a0]`;
  const target = "I=-14:TP=-1.5:LRA=11";
  // lintasan 0: naikkan ke −14 LUFS lebih dulu dan jinakkan puncak dentuman dengan pembatas,
  // supaya loudnorm tetap linear (mode dinamis membuat volume dialog naik-turun)
  const head = [...chains, mix].join(";");
  const p0 = spawnSync("ffmpeg", ["-hide_banner", "-i", silent, ...inputs, "-filter_complex", `${head};[a0]ebur128`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const lufs = Number([...(p0.stderr || "").matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1] ?? -14);
  const pre = `${head};[a0]apad,atrim=0:${dur.toFixed(3)},volume=${(-13.4 - lufs).toFixed(2)}dB,alimiter=limit=0.70:level=false:attack=4:release=70:latency=1`;

  // lintasan 1: ukur
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", silent, ...inputs, "-filter_complex", `${pre},loudnorm=${target}:print_format=json`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const js = (r.stderr || "").match(/\{[^{}]*"input_i"[^{}]*\}/);
  let norm = `loudnorm=${target}`;
  if (js) {
    const m = JSON.parse(js[0]);
    // naikkan rata saja lalu batasi puncak: loudnorm lintasan 2 bisa jatuh ke mode dinamis dan mengangkat latar di jeda dialog
    norm = `volume=${(-14 - Number(m.input_i)).toFixed(2)}dB,alimiter=limit=0.80:level=false:attack=3:release=60:latency=1`;
    console.log(`kenyaringan awal ${m.input_i} LUFS → target −14 LUFS`);
  }
  // lintasan 2: terapkan
  execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", silent, ...inputs, "-filter_complex", `${pre},${norm}[a]`, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-aac_tns", "0", "-ar", "48000", "-movflags", "+faststart", out]);
}

const info = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_name,width,height,r_frame_rate", "-of", "compact", out]).toString();
console.log(info.trim());
console.log("selesai →", out, "(folder segmen boleh dihapus:", work + ")");
