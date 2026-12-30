// Render penuh 1080x1920 per potongan 90 frame, sambung, pasang suara, lalu buat versi kecil untuk dikirim.
//   node scripts/final.mjs <folder potongan> <keluaran.mp4> [--suara audio/out/mix.wav] [--gabung] [--skala 1]
// Terputus? Jalankan lagi perintah yang sama, potongan yang sudah jadi dilewati. Mengganti sebagian adegan: hapus p<frame>.mp4 yang berubah lalu jalankan lagi.
// --gabung = tidak merender, cuma menyambung + mengganti suara (kalau yang berubah hanya audio).
import { execFileSync, spawn } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { PEKERJA, bundel, cerita, saring } from "./umum.mjs";
const A = process.argv.slice(2), opsi = (n, d) => { const i = A.indexOf("--" + n); return i < 0 ? d : A[i + 1]; }, [dir, out] = A, C = 90, suara = opsi("suara", "audio/out/mix.wav"), ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a], { stdio: "inherit" });
const { TOTAL } = await cerita(), N = Math.ceil(TOTAL / C); fs.mkdirSync(dir, { recursive: true });
if (!A.includes("--gabung")) {
  for (const f of fs.readdirSync(dir)) if (/\.kunci$|\.x\.mp4$/.test(f)) fs.rmSync(path.join(dir, f));
  const SERVE = await bundel("bundle_" + path.basename(dir));
  await Promise.all(Array.from({ length: PEKERJA }, (_, i) => new Promise((ok) => { const p = spawn(process.execPath, ["scripts/pekerja.mjs", dir, i, PEKERJA, C, opsi("skala", "1")], { env: { ...process.env, SERVE } }); const c = (d) => { const s = saring(String(d)); if (s) console.log(s); }; p.stdout.on("data", c); p.stderr.on("data", c); p.on("close", ok); })));
}
const P = fs.readdirSync(dir).filter((f) => /^p\d+\.mp4$/.test(f)).sort(); if (P.length !== N) { console.log(`baru ${P.length} dari ${N} potongan, jalankan lagi`); process.exit(1); }
const L = path.join(dir, "daftar.txt"); fs.writeFileSync(L, P.map((f) => `file '${path.resolve(dir, f).split(path.sep).join("/")}'`).join("\n")); const S = fs.existsSync(suara) ? ["-i", suara, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "320k", "-ar", "48000"] : [];
ff("-f", "concat", "-safe", "0", "-i", L, ...S, "-c:v", "copy", "-movflags", "+faststart", out);
const kirim = out.replace(/\.mp4$/, "_kirim.mp4"); if (A.includes("--gabung") && fs.existsSync(kirim)) { fs.renameSync(kirim, kirim + ".lama.mp4"); ff("-i", kirim + ".lama.mp4", ...S, "-c:v", "copy", "-movflags", "+faststart", kirim); fs.rmSync(kirim + ".lama.mp4"); }
else ff("-i", out, "-c:v", "libx264", "-preset", "fast", "-crf", "21", "-maxrate", "7M", "-bufsize", "14M", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", kirim);
for (const f of [out, kirim]) console.log(f, (fs.statSync(f).size / 1e6).toFixed(0) + " MB");
