// Gambar sampul (thumbnail) dari src/film/sampul.tsx:  node scripts/sampul.mjs [varian] [skala=2]   -> out/sampul_<varian>.png (1080x1920)
// Dirender 2x lalu diperkecil supaya tepinya halus. Juga membuat out/sampul_cek.jpg: tampilan penuh, potongan 3:4 di profil TikTok, dan ukuran kecil.
import { renderStill, selectComposition } from "@remotion/renderer"; import { execFileSync } from "node:child_process"; import fs from "node:fs"; import { OPSI, bundel, saring } from "./umum.mjs";
const [v, skala = "2"] = process.argv.slice(2), nama = v ? [v] : [...fs.readFileSync("src/film/sampul.tsx", "utf8").matchAll(/^  (\w+): \{ \/\/ varian/gm)].map((m) => m[1]), serveUrl = await bundel("bundle_sampul"), P = [];
for (const n of nama) {
  const inputProps = { varian: n }, composition = await selectComposition({ serveUrl, id: "Sampul", inputProps, ...OPSI }), x = `tmp/sampul_${n}.png`, p = `out/sampul_${n}.png`, t0 = Date.now();
  await renderStill({ composition, serveUrl, inputProps, frame: 0, output: x, imageFormat: "png", scale: +skala, ...OPSI, logLevel: "error", onBrowserLog: (l) => { if (l.type === "error") { const s = saring(l.text); if (s) console.log(s.slice(0, 400)); } } });
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", x, "-vf", "scale=1080:1920:flags=lanczos", "-frames:v", "1", p]); P.push(p); console.log(p, ((Date.now() - t0) / 1000).toFixed(0) + "s");
}
const f = P.map((_, i) => `[${i}]split=3[a${i}][b${i}][c${i}];[a${i}]scale=540:960[A${i}];[b${i}]crop=1080:1440:0:240,scale=540:720,pad=540:960:0:0:black[B${i}];[c${i}]crop=1080:1440:0:240,scale=180:240,pad=200:960:10:0:black[C${i}];[A${i}][B${i}][C${i}]hstack=3[r${i}]`).join(";") + ";" + (P.length > 1 ? P.map((_, i) => `[r${i}]`).join("") + `vstack=${P.length}[o]` : "[r0]null[o]");
execFileSync("ffmpeg", ["-y", "-v", "error", ...P.flatMap((p) => ["-i", p]), "-filter_complex", f, "-map", "[o]", "-frames:v", "1", "out/sampul_cek.jpg"]); console.log("lihat out/sampul_cek.jpg"); process.exit(0);
