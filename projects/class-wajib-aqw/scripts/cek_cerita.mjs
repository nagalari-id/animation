// Pemeriksaan tanpa render: urutan shot, kamera dan adegan lengkap, benturan teks, lalu menulis out/shots.json untuk cek_video.py.
//   node scripts/cek_cerita.mjs                 ringkasan semua shot
//   node scripts/cek_cerita.mjs 120,340         posisi tokoh di layar pada frame itu (perlu export CEK di story.ts)
import fs from "node:fs"; import { cerita, daftarAset } from "./umum.mjs";
const S = await cerita(), masalah = []; daftarAset();
if (process.argv[2]) {
  const proj = (c, p) => { const n = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const f = n(c.look.map((v, i) => v - c.pos[i])), r = n(x(f, [0, 1, 0])), u = x(r, f), q = p.map((v, i) => v - c.pos[i]), z = d(q, f), h = Math.tan((c.fov * Math.PI) / 360); let X = d(q, r) / z / h, Y = d(q, u) / z / h; const cr = Math.cos(-c.roll), sr = Math.sin(-c.roll); [X, Y] = [X * cr - Y * sr, X * sr + Y * cr]; return z < 0 ? "di belakang kamera" : `${Math.round(540 + X * 960)},${Math.round(960 - Y * 960)}`; };
  for (const f of process.argv[2].split(",").map(Number)) { const s = S.shotAt(f), c = S.camAt(s.id, f), o = S.CEK?.[s.id] ?? {}; console.log(`f${f} shot ${s.id}`, Object.entries(o).map(([k, [p, h]]) => `${k}: kaki ${proj(c, p)} kepala ${proj(c, [p[0], p[1] + h, p[2]])}`).join(" | ") || "(CEK belum diisi)"); }
  process.exit(0);
}
const adegan = fs.readFileSync("src/film/adegan.ts", "utf8");
for (const s of S.SHOTS) {
  if (s.b <= s.a) masalah.push(`shot ${s.id}: mulai ${s.a} tidak sebelum shot berikutnya ${s.b}`);
  if (!new RegExp(`^  ${s.id}: \\(`, "m").test(adegan)) masalah.push(`shot ${s.id}: belum ada adegannya di adegan.ts`);
  try { S.camAt(s.id, s.a); } catch { masalah.push(`shot ${s.id}: belum ada kameranya di CAMS`); }
  if (s.b - s.a > 270) masalah.push(`shot ${s.id}: ${((s.b - s.a) / 30).toFixed(1)} detik tanpa ganti tempat, pastikan kameranya punya beberapa key`);
}
const kata = JSON.parse(fs.readFileSync("voice/words.json", "utf8")), akhir = kata.at(-1).e; if (S.TOTAL / 30 < akhir) masalah.push(`TOTAL ${S.TOTAL} lebih pendek dari VO (${akhir} s)`);
const x = Object.fromEntries(Object.entries(S.XFADE).flatMap(([id, w]) => { const a = S.SHOTS[id - 1].a; return Array.from({ length: w + 1 }, (_, i) => [a - w / 2 + i, w]); }));
fs.writeFileSync("out/shots.json", JSON.stringify({ cuts: [...S.CUTS, ...S.SHOTS.map((s) => s.a)], xfade: x, flash: S.FLASHES }));
fs.writeFileSync("audio/kj.json", JSON.stringify({ KJ: { ...S.KJ, ...S.HIT }, SHOTS: S.SHOTS.map((s) => [s.id, +(s.a / 30).toFixed(3), +(s.b / 30).toFixed(3), s.place]) }));   // detik kejadian yang sama dipakai suara (audio/acara.py)
console.log(S.SHOTS.map((s) => `${s.id}. ${(s.a / 30).toFixed(1)}-${(s.b / 30).toFixed(1)}s ${s.place}`).join("\n")); console.log(masalah.length ? "PERIKSA:\n- " + masalah.join("\n- ") : "tidak ada masalah"); console.log("out/shots.json ditulis");
