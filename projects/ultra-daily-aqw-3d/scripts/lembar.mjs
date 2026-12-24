// Lembar kontak cepat: satu halaman browser untuk banyak frame (dunia tidak dibangun ulang).
// node scripts/lembar.mjs <keluaran.jpg> <f0> <f1> <tiap> [skala=0.35] [kolom=8] [propsJson]
import { bundle } from "@remotion/bundler"; import { renderFrames, selectComposition } from "@remotion/renderer"; import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
const [out, f0, f1, tiap, skala = "0.35", kol = "8", props = "{}"] = process.argv.slice(2);
const inputProps = JSON.parse(props), o = { browserExecutable: process.env.CHROME, chromiumOptions: { gl: "swangle" }, inputProps };
const serveUrl = process.env.SERVE || await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "Film", ...o });
const dir = path.resolve("tmp/lembar_" + path.basename(out, ".jpg")); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const t0 = Date.now(); let n = 0;
await renderFrames({ composition, serveUrl, frameRange: [+f0, Math.min(+f1, composition.durationInFrames - 1)], everyNthFrame: +tiap, outputDir: dir, imageFormat: "jpeg", jpegQuality: 88, scale: +skala, concurrency: 1, timeoutInMilliseconds: 200000,
  onStart: () => {}, onFrameUpdate: (k) => { n = k; }, onBrowserLog: (l) => { if (l.type === "error" && !l.text.includes("404")) console.log("[browser]", l.text.slice(0, 400)); }, ...o });
const F = fs.readdirSync(dir).filter((x) => x.endsWith(".jpeg")).sort(); console.log(F.length, "frame", ((Date.now() - t0) / 1000).toFixed(0) + "s");
fs.writeFileSync(dir + "/l.txt", F.map((f) => `file '${dir}/${f}'`).join("\n"));
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", dir + "/l.txt", "-vf", `scale=${process.env.LEBAR || 240}:-1,tile=${kol}x${Math.ceil(F.length / +kol)}:padding=4:color=black`, "-frames:v", "1", out]);
process.exit(0);
