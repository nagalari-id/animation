// Satu pekerja render (dipanggil final.mjs). Beberapa pekerja berbagi daftar potongan; potongan yang sudah jadi dilewati.
import { renderMedia, selectComposition } from "@remotion/renderer"; import fs from "node:fs"; import path from "node:path"; import { OPSI } from "./umum.mjs";
const [dir, i, n, c, skala] = process.argv.slice(2), serveUrl = process.env.SERVE, inputProps = { post: { msaa: 0, dpr: 1 } }, composition = await selectComposition({ id: "Film", serveUrl, inputProps, ...OPSI }), B = composition.durationInFrames, L = [];
for (let a = 0; a < B; a += +c) L.push([a, Math.min(B, a + +c) - 1]);
for (const [a, b] of [...L.filter((_, k) => k % +n === +i), ...L.filter((_, k) => k % +n !== +i)]) {
  const p = path.join(dir, `p${String(a).padStart(5, "0")}.mp4`), kunci = p + ".kunci"; if (fs.existsSync(p)) continue;
  try { fs.writeFileSync(kunci, String(process.pid), { flag: "wx" }); } catch { continue; }
  const t0 = Date.now(); await renderMedia({ composition, serveUrl, inputProps, codec: "h264", crf: 15, x264Preset: "veryfast", jpegQuality: 95, scale: +skala, frameRange: [a, b], outputLocation: p + ".x.mp4", muted: true, concurrency: 1, logLevel: "error", ...OPSI });
  fs.renameSync(p + ".x.mp4", p); fs.rmSync(kunci); console.log(`${a}-${b}: ${((Date.now() - t0) / 1000 / (b - a + 1)).toFixed(2)} s/frame`);
}
process.exit(0);
