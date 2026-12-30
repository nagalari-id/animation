// Perlengkapan khusus Ultra Nulgath: pedang melayang (Overfiend Blade) dengan semua keadaannya, pecahan, kontrak, dan aura. Semuanya fungsi murni dari t.
import { Stage, BO, boss, cahaya, ledak, cvRune, cvCincin, cvBara, debu, hh, medali } from "./cast";
import type { V3 } from "./gerak";
import { clamp01, easeOut, pop, smooth } from "./gerak";
import { tempel } from "./barang";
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
void medali;
