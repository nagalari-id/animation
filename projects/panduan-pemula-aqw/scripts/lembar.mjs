// Lembar kontak cepat, dibagi ke beberapa proses. Hasil: out/<nama>_1.jpg, out/<nama>_2.jpg, ...
//   node scripts/lembar.mjs <nama> tiap <n> [f0] [f1]        satu frame tiap n frame
//   node scripts/lembar.mjs <nama> "10,45,90,130"            frame pilihan
// env: SKALA=0.36 (1 = ukuran penuh), KOL=6, LEBAR=360 (lebar tiap gambar di lembar), TEKS=0 (tanpa teks), PEKERJA
import { renderFrames, selectComposition } from "@remotion/renderer"; import { execFileSync, spawn } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
import { OPSI, PEKERJA, bundel, cerita, saring } from "./umum.mjs";
const [nama, mode, a1, a2, a3] = process.argv.slice(2), { SKALA = "0.36", KOL = "6", LEBAR = "360" } = process.env;
if (process.env.ANAK) {
  const F = JSON.parse(process.env.ANAK), out = nama, inputProps = { post: { msaa: 0, ...(process.env.TEKS === "0" ? { teks: false } : {}) }, daftar: F }, serveUrl = process.env.SERVE, dir = path.resolve("tmp/lembar_" + path.basename(out, ".jpg"));
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const composition = await selectComposition({ serveUrl, id: "Film", inputProps, ...OPSI }), t0 = Date.now();
  await renderFrames({ composition, serveUrl, inputProps, frameRange: [0, F.length - 1], outputDir: dir, imageFormat: "jpeg", jpegQuality: 90, scale: +SKALA, concurrency: 1, onStart: () => {}, onFrameUpdate: () => {}, onBrowserLog: (l) => { if (l.type === "error" && !l.text.includes("404")) console.log("[browser]", l.text.slice(0, 400)); }, ...OPSI });
  const G = fs.readdirSync(dir).filter((x) => x.endsWith(".jpeg")).sort((a, b) => a.localeCompare(b, "en", { numeric: true })); fs.writeFileSync(dir + "/l.txt", G.map((f) => `file '${(dir + "/" + f).split(path.sep).join("/")}'`).join("\n"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", dir + "/l.txt", "-vf", `scale=${LEBAR}:-1,tile=${Math.min(+KOL, G.length)}x${Math.ceil(G.length / +KOL)}:padding=4:color=black`, "-frames:v", "1", "-q:v", "2", out]);
  console.log(out, "frame", F.join(","), ((Date.now() - t0) / 1000).toFixed(0) + "s"); process.exit(0);
}
const S = await cerita(); let F;
if (mode === "tiap") { F = []; for (let f = +(a2 ?? 0) + Math.floor(+a1 / 3); f < Math.min(+(a3 ?? 1e9), S.TOTAL); f += +a1) F.push(f); } else F = mode.split(/[,; ]+/).map(Number);
const SERVE = await bundel(), n = Math.min(PEKERJA, Math.ceil(F.length / 2)), per = Math.ceil(F.length / n);
await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok) => { const p = spawn(process.execPath, [process.argv[1], `out/${nama}_${i + 1}.jpg`], { env: { ...process.env, SERVE, ANAK: JSON.stringify(F.slice(i * per, (i + 1) * per)) } }); let s = ""; p.stdout.on("data", (d) => (s += d)); p.stderr.on("data", (d) => (s += d)); p.on("close", (k) => { console.log(saring(s) || `kode ${k}`); if (k) process.exitCode = 1; ok(); }); })));
