// Pekerja render: beberapa proses berbagi daftar potongan (yang sudah jadi dilewati, jadi render yang terputus tinggal diulang).
// node scripts/pekerja.mjs <folder> <urutan> <jumlah> <frame/potongan> <skala> <propsJson> [f0 f1]      (env SERVE = bundle, CHROME)
import { renderMedia, selectComposition } from "@remotion/renderer"; import fs from "node:fs"; import path from "node:path";
const [dir, i, n, c, skala, props, f0, f1] = process.argv.slice(2), inputProps = JSON.parse(props), o = { browserExecutable: process.env.CHROME, chromiumOptions: { gl: "swangle" }, inputProps, serveUrl: process.env.SERVE };
fs.mkdirSync(dir, { recursive: true });
const composition = await selectComposition({ id: "Film", ...o }), A = +(f0 ?? 0), B = Math.min(+(f1 ?? 1e9), composition.durationInFrames);
const L = []; for (let a = A; a < B; a += +c) L.push([a, Math.min(B, a + +c) - 1]);
const urut = [...L.filter((_, k) => k % +n === +i), ...L.filter((_, k) => k % +n !== +i)];
for (const [a, b] of urut) {
  const p = path.join(dir, `p${String(a).padStart(5, "0")}.mp4`), kunci = p + ".kunci"; if (fs.existsSync(p)) continue;
  try { fs.writeFileSync(kunci, String(process.pid), { flag: "wx" }); } catch { continue; }
  const t0 = Date.now();
  await renderMedia({ composition, codec: "h264", crf: 15, x264Preset: "veryfast", jpegQuality: 95, scale: +skala, frameRange: [a, b], outputLocation: p + ".x.mp4", muted: true, concurrency: 1, timeoutInMilliseconds: 240000, logLevel: "error", ...o });
  fs.renameSync(p + ".x.mp4", p); fs.rmSync(kunci); console.log(`${a}-${b} ${((Date.now() - t0) / 1000).toFixed(0)}s = ${((Date.now() - t0) / 1000 / (b - a + 1)).toFixed(2)} s/frame`);
}
process.exit(0);
