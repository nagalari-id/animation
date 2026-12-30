// Perlengkapan khusus Ultra Nulgath: pedang melayang (Overfiend Blade) dengan semua keadaannya, pecahan, kontrak, dan aura. Semuanya fungsi murni dari t.
import { Stage, BO, boss, cahaya, ledak, cvRune, cvCincin, cvBara, debu, hh } from "./cast";
import type { Spr } from "./sprites";
import type { V3 } from "./gerak";
import { clamp01, easeOut, pop, smooth } from "./gerak";
import { tempel, gelang } from "./barang";
import DATA from "../../public/aqw/pedang/pedang.json";

/** tinggi pedang di dunia (meter) */
export const TP = 2.9;
export type Sikap = "utuh" | "marah" | "retak1" | "retak2";
/** pedang melayang naik turun; ganti = [detik, sikap] berurutan; marah berdenyut */
export const pedang = (out: Stage, t: number, p: V3, ganti: [number, Sikap][] = [[0, "utuh"]], o: BO = {}) => {
  let s: Sikap = ganti[0][1], t0 = ganti[0][0]; for (const [a, b] of ganti) if (t >= a) { s = b; t0 = a; }
  const y = p[1] + 0.09 * Math.sin(t * 1.9), panas = s === "marah" ? 0.75 + 0.25 * Math.sin(t * 13) : s === "utuh" ? 0.3 : 0.55, k = o.sc ?? 1;
  cahaya(out, p[0], y + TP * 0.5 * k, p[2] - 0.35, 3.6 * k, s === "marah" ? "#ff2a12" : "#ff7a2a", panas); out.spr.push({ id: "rune#ff5a2a", cv: cvRune("#ff5a2a"), x: p[0], y: 0.05, z: p[2], w: 1.9 * k, h: 1.9 * k, flat: true, rot: t * 0.9, add: true, alpha: 0.5 + 0.4 * panas, order: 2 });
  boss(out, "pedang/" + s, [p[0], y, p[2]], t, { bay: 0.0, ...o, dx: (o.dx ?? 0) + (s === "marah" ? 0.025 * Math.sin(t * 57) : 0), flash: o.flash ?? [1, 1, 1, 0.5 * (1 - clamp01((t - t0) / 0.18)) * (t0 > 0 ? 1 : 0)] });
};
/** pecah tepat di k: 25 kepingan asli gambar pedangnya terlempar lalu jatuh */
export const pecah = (out: Stage, t: number, k: number, p: V3, sc = 1) => {
  const u = t - k; if (u < 0) return; ledak(out, t, k, p[0], p[1] + TP * 0.5, p[2] + 0.3, 2.6, "#fff2c0", "#ff5a1a"); const H = TP * sc, W = H * DATA.rasio;
  DATA.keping.forEach((q, i) => {
    const hx = hh(i, 21) - 0.5, vx = q.x * 5.2 + hx * 1.4, vy = 1.6 + 2.4 * hh(i, 22) + 1.4 * (q.y - 0.4), x = p[0] + q.x * W + vx * u, y0 = p[1] + q.y * H + vy * u - 3.6 * u * u, y = Math.max(0.06 + 0.1 * hh(i, 23), y0), diam = y0 < y ? 0 : 1, a = 1 - smooth((u - 1.5 - 0.5 * hh(i, 24)) / 0.5);
    tempel(out, { img: "pedang/" + q.n, id: "pedang/" + q.n }, x, y, p[2] + 0.1 + 0.5 * hh(i, 25), q.h * H, hx * (diam ? u : 0.7) * 7, a, false, 4.4);
  });
  debu(out, t, Math.round(18 * (1 - clamp01(u / 2))), cvBara, "bara", [p[0] - 1.4, p[0] + 1.4, 0, 3.4, p[2] + 0.4], 1.4, 0.16);
};
/** pedang muncul lagi: turun dari atas dalam cahaya */
export const turun = (t: number, k: number): number => 3.2 * (1 - easeOut(clamp01((t - k) / 0.5)));
/** kontrak nomor n melayang di atas kepala atau di tengah layar */
export const kontrak = (out: Stage, t: number, k: number, n: 1 | 2 | 3, x: number, y: number, z: number, h = 1.2) => {
  const s = h * pop(t, k, 0.3); if (s < 0.02) return; const c = ["#ffb04a", "#ff6a2a", "#ff1e1e"][n - 1]; cahaya(out, x, y, z - 0.25, 2.3 * s, c, 0.6);
  out.spr.push({ id: "cc" + c, cv: cvCincin(c), x, y, z: z - 0.1, w: 1.5 * s * (0.7 + 0.8 * clamp01((t - k) / 0.4)), h: 1.5 * s * (0.7 + 0.8 * clamp01((t - k) / 0.4)), add: true, alpha: 1 - clamp01((t - k) / 0.5) });
  tempel(out, { img: `tanda/kontrak${n}`, id: `tanda/kontrak${n}` }, x, y + 0.05 * Math.sin(t * 2.3 + n), z, s, 0.03 * Math.sin(t * 1.7 + n), 1, false, 4.6);
};
/** lambang apa saja dari public/aqw/tanda, melayang */
export const tanda = (out: Stage, t: number, k: number, n: string, x: number, y: number, z: number, h = 1, c = "#ffd24a", a = 0.55) => { const s = h * pop(t, k, 0.3); if (s < 0.02) return; cahaya(out, x, y, z - 0.25, 2.1 * s, c, a); tempel(out, { img: "tanda/" + n, id: "tanda/" + n }, x, y + 0.05 * Math.sin(t * 2.1 + x * 3), z, s, 0, 1, false, 4.6); };

/** kontrak nomor n dilempar dari a dan menempel di b tepat di detik k */
export const lemparKontrak = (out: Stage, t: number, k: number, n: 1 | 2 | 3, a: V3, b: V3, h = 0.72, d = 0.55) => {
  const u = (t - k + d) / d, c = ["#ffb04a", "#ff6a2a", "#ff1e1e"][n - 1]; if (u <= 0) return;
  if (u < 1) { for (let i = 0; i < 5; i++) { const v = Math.max(0, u - i * 0.055), e = v * v * (3 - 2 * v), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e + 1.0 * 4 * v * (1 - v) * 0.5, z = a[2] + (b[2] - a[2]) * e; if (i) cahaya(out, x, y, z, 1.1 - 0.15 * i, c, 0.7 - 0.13 * i, 7); else tempel(out, { img: `tanda/kontrak${n}`, id: `tanda/kontrak${n}` }, x, y, z, h * (0.55 + 0.45 * u), 5 * (1 - u), 1, true, 19); } return; }
  ledak(out, t, k, b[0], b[1], b[2] + 0.1, 1.1, "#ffe6c0", c); gelang(out, t, k, b[0], b[2], c, 3);
};
/** tumpukan kontrak di atas kepala: K = detik tiap kontrak menempel; berjajar dan bergeser saat bertambah */
export const tumpukan = (out: Stage, t: number, K: number[], x: number, y: number, z: number, h = 0.7, sampai = 1e9) => {
  const a = 1 - smooth((t - sampai) / 0.2), n = K.reduce((s, k) => s + smooth((t - k) / 0.18), 0); if (a < 0.02 || n <= 0) return;
  K.forEach((k, i) => { const s = h * pop(t, k - 0.02, 0.26) * a; if (s < 0.02) return; const c = ["#ffb04a", "#ff6a2a", "#ff1e1e"][i], X = x + (i - (n - 1) / 2) * h * 0.98; cahaya(out, X, y, z - 0.2, 2.2 * s, c, 0.6); tempel(out, { img: `tanda/kontrak${i + 1}`, id: `tanda/kontrak${i + 1}` }, X, y + 0.03 * Math.sin(t * 2.6 + i), z, s, 0.03 * Math.sin(t * 2 + i), 1, true, 19.5); });
};
/** cincin waktu di sekeliling lambang: sisa 1..0 */
const cvWaktu = (n: number, c: string): NonNullable<Spr["cv"]> => [256, 256, (_p, g) => { for (const [w, k, a] of [[34, "#1a0805", 1], [20, "#4a2a22", 1], [20, c, n / 60]] as const) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.arc(128, 128, 104, -Math.PI / 2, -Math.PI / 2 + a * 2 * Math.PI); g.stroke(); } }];
export const cincinWaktu = (out: Stage, sisa: number, x: number, y: number, z: number, h: number, c = "#ffd24a") => { const n = Math.round(60 * clamp01(sisa)); if (h > 0.02) out.spr.push({ id: `cw${c}${n}`, cv: cvWaktu(n, c), x, y, z, w: h, h, front: true, order: 19.4 }); };
/** ancang-ancang Behold: tenaga merah tersedot ke Nulgath lalu meledak mulai k selama d */
export const behold = (out: Stage, t: number, k: number, p: V3, d = 2.2) => {
  const a = smooth((t - k + 0.25) / 0.25) * (1 - smooth((t - k - d) / 0.4)); gelang(out, t, k, p[0], p[2], "#ff4a2a", 8); gelang(out, t, k + 0.25, p[0], p[2], "#ffb03a", 6); ledak(out, t, k, p[0], p[1] + 2.4, p[2] - 0.5, 2.3, "#fff0c0", "#ff3a1a"); if (a < 0.02) return;
  cahaya(out, p[0], p[1] + 2.5, p[2] - 0.4, 9.5, "#ff2a12", 0.65 * a); for (let i = 0; i < 26; i++) { const u = (t * 1.5 + hh(i, 1)) % 1, w = i * 0.76, r = 4.2 * (1 - u); out.spr.push({ id: "bara", cv: cvBara, x: p[0] + r * Math.cos(w), y: p[1] + 2.5 + r * Math.sin(w), z: p[2] + 0.7, w: 0.34, h: 0.34, add: true, glow: 1.5, alpha: a * u, order: 7 }); }
};
/** ledakan 100 juta dari pedang di detik k */
export const ledakPedang = (out: Stage, t: number, k: number, p: V3) => {
  const u = (t - k) / 1.0; if (u < 0 || u > 1.3) return; const y = p[1] + TP * 0.5; if (u < 1) { const r = 10 * easeOut(u); out.bola.push({ x: p[0], y: y - 0.6, z: p[2], rx: r, ry: r * 0.8, col: [1.8, 0.5, 0.2], a: 0.6 * (1 - u) }); }
  for (let i = 0; i < 6; i++) ledak(out, t, k + i * 0.08, p[0] + (i ? 4.4 * (hh(i, 7) - 0.75) : 0), y + (i ? 2.4 * (hh(i, 8) - 0.6) : 0), p[2] + 0.5, i ? 3.6 : 8, "#fff4c8", i % 2 ? "#ff3a1a" : "#ff8a1e"); gelang(out, t, k, p[0], p[2], "#ff5a3a", 11); gelang(out, t, k + 0.2, p[0], p[2], "#ffb03a", 8);
};
