// Dipakai semua skrip render: mencari browser, memilih mesin WebGL, mendaftar gambar, membungkus proyek.
import { bundle } from "@remotion/bundler"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
export const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."); process.chdir(AKAR);
if (!fs.existsSync("voice/words.json")) { console.log("voice/words.json belum ada. Jalankan dulu: python scripts/waktu_kata.py (sudah ada VO) atau python scripts/waktu_kata.py --rencana (pratinjau tanpa VO)"); process.exit(1); }
const TMP = path.join(AKAR, "tmp"); fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync("out", { recursive: true }); process.env.TMPDIR = process.env.TEMP = process.env.TMP = TMP;
const cariChrome = () => { // browser yang sudah terpasang di sesi cloud; kalau tidak ada, Remotion memakai/mengunduh miliknya sendiri
  if (process.env.CHROME) return process.env.CHROME; const d = "/opt/pw-browsers"; if (!fs.existsSync(d)) return undefined;
  for (const n of fs.readdirSync(d).filter((x) => x.startsWith("chromium_headless_shell"))) for (const s of ["chrome-headless-shell-linux64/chrome-headless-shell", "chrome-linux/headless_shell"]) { const p = path.join(d, n, s); if (fs.existsSync(p)) return p; }
  return undefined;
};
/** tanpa kartu grafis (sesi cloud) = swangle; di komputer dengan GPU = angle. Paksa dengan env GL=... */
export const GL = process.env.GL || (process.platform === "linux" && !fs.existsSync("/dev/dri") ? "swangle" : "angle");
export const OPSI = { browserExecutable: cariChrome(), chromiumOptions: { gl: GL }, timeoutInMilliseconds: 240000 };
export const PEKERJA = +(process.env.PEKERJA || (GL === "swangle" ? Math.max(1, Math.min(3, os.cpus().length - 1)) : 1));
/** daftar gambar di public/aqw -> src/film/aset.json, jadi gambar baru langsung bisa dipakai */
export const daftarAset = () => {
  const d = path.join(AKAR, "public", "aqw"), L = fs.readdirSync(d, { recursive: true }).map((f) => String(f).split(path.sep).join("/")).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && !f.startsWith("ikon/")).sort();
  const p = path.join(AKAR, "src", "film", "aset.json"), s = JSON.stringify(L, null, 0); if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== s) fs.writeFileSync(p, s); return L;
};
export const bundel = async (nama = "bundle") => { daftarAset(); return bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public"), outDir: path.join(TMP, nama) }); };
/** muat story.ts (data murni) di Node */
export const cerita = async () => { const { build } = await import("esbuild"); const o = path.join(TMP, "story.mjs"); await build({ entryPoints: ["src/film/story.ts"], bundle: true, format: "esm", outfile: o, logLevel: "error" }); return import("file://" + o + "?" + Date.now()); };
export const saring = (s) => s.split("\n").filter((l) => l.trim() && !/memory|docker|lower amount|THREE\./i.test(l)).join("\n");
