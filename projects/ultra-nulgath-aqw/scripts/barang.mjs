// Ekspor benda gambar sendiri dan bingkai gambar resmi (aset/barang.html):  node scripts/barang.mjs [nama ...]   -> public/aqw/barang/<nama>.webp, warnet dan rumah -> public/aqw/peta/
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process"; import path from "node:path"; import fs from "node:fs";
const r = createRequire("/opt/node22/lib/node_modules/"); let pw; try { pw = r("playwright"); } catch { pw = createRequire(import.meta.url)("playwright"); }
const mau = process.argv.slice(2), b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1520, height: 1000 }, deviceScaleFactor: 1 }), w = await b.newPage({ viewport: { width: 1520, height: 1000 }, deviceScaleFactor: 3 });
fs.mkdirSync("tmp", { recursive: true }); fs.mkdirSync("public/aqw/barang", { recursive: true });
for (const h of [p, w]) { h.on("console", (m) => m.type() === "error" && console.log(m.text())); await h.goto("file://" + path.resolve("aset/barang.html")); await h.evaluate(() => document.fonts.ready); await h.waitForLoadState("networkidle"); }
for (const id of await p.$$eval(".b", (e) => e.map((x) => x.id))) {
  if (mau.length && !mau.includes(id)) continue; const peta = ["warnet", "rumah"].includes(id), f = `tmp/barang_${id}.png`, o = peta ? `public/aqw/peta/${id}.webp` : `public/aqw/barang/${id}.webp`;
  await (peta ? w : p).locator("#" + id).screenshot({ path: f, omitBackground: true }); execFileSync("ffmpeg", ["-y", "-v", "error", "-i", f, "-c:v", "libwebp", "-quality", "90", o]); console.log(o, (fs.statSync(o).size / 1024).toFixed(0) + " KB");
}
await b.close();
