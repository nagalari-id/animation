// Isi film uji: siapa berdiri di mana. Boss dan pedang memakai nulgath.ts; tim memakai armor class masing-masing (tim.ts).
import { Adegan, panggung, Stage, CamInfo, HO, cahaya, main, angka, kena, guncang, pusing, debu, tebas, sabet, cvBara, cvRune, SIAP } from "./cast";
import { barang, mon, serang, hujan } from "./barang";
import { ikonTaunt } from "./lambang";
import { pedang, pecah, turun, kontrak, tanda } from "./nulgath";
import "./tim";
import { V3, A, smooth } from "./story";

export const kl = (out: Stage, cam: CamInfo, t: number, n: string, p: V3, h: HO = {}) => { if ((h.sc ?? 1) > 0.03) main(out, cam, t, n, p, { balik: p[0] > 0.25, ...h }); };
export const rune = (out: Stage, t: number, p: V3, a: number, c: string, s = 3.4) => { if (a > 0.02) out.spr.push({ id: "rune" + c, cv: cvRune(c), x: p[0], y: p[1] + 0.06, z: p[2], w: s * a, h: s * a, flat: true, rot: t * 1.1, add: true, alpha: a, glow: 1.4, order: 2 }); };
export const bara = (out: Stage, t: number, n = 14) => debu(out, t, n, cvBara, "bara", [-3, 3, 0, 5, -1.5], 0.6, 0.14);
/** Nulgath di arenanya; marah = bertambah besar dan merah tiap pedangnya hancur */
export const NG: V3 = [-1.0, 0, -2.4], PD: V3 = [1.6, 0.5, -2.2];
export const nulgath = (out: Stage, t: number, p: V3 = NG, o: { sc?: number; marah?: number; H?: number[] } = {}) => { const m = o.marah ?? 0; cahaya(out, p[0], 2.1, p[2] - 0.5, 6.5, m ? "#ff2a1a" : "#b04a3a", 0.6 + 0.3 * m); rune(out, t, p, 0.8, "#ff3a2a", 4.2); mon(out, "nulgath", p, t, { bay: 0.001, sc: (o.sc ?? 1) * (1 + 0.12 * m), flash: kena(t, o.H ?? []), dx: guncang(t, o.H ?? [], 0.06) }); };
/** tim utama: Legion Revenant (taunt 1), Lord Of Order (taunt 2), dua Dragon of Time */
export const TIM4: [string, V3][] = [["loo", [-1.75, 0, 0.3]], ["lr", [-0.62, 0, 1.0]], ["dot", [0.62, 0, 1.0]], ["dot2", [1.75, 0, 0.3]]];
const tim4 = (out: Stage, cam: CamInfo, t: number, f: (i: number) => HO = () => ({})) => TIM4.forEach(([n, p], i) => kl(out, cam, t + i * 0.3, n, p, f(i)));

const S: Adegan = {
  1: (t, cam, out) => { nulgath(out, t); pedang(out, t, PD); bara(out, t, 16); kl(out, cam, t, "hero", [0.1, 0, 1.4], { expr: "shock", facing: 1 }); },
  2: (t, cam, out) => { nulgath(out, t); pedang(out, t, PD); tim4(out, cam, t); },
  3: (t, cam, out) => { const H = [A(3) + 0.5, A(3) + 1.1]; nulgath(out, t, NG, { H }); pedang(out, t, PD); ikonTaunt(out, t, A(3) - 0.4, NG[0] + 0.1, 4.35, NG[2] + 0.6, 0.85); serang(out, cam, t, "lr", [-1.6, 0, 0.9], [NG[0], 1.4, NG[2]], H, { c: ["#7a4aff", "#e6dcff"], angka: "TAUNT" }); kl(out, cam, t, "loo", [0.2, 0, 1.3], { expr: "stern" }); kl(out, cam, t, "dot", [1.5, 0, 0.8]); },
  4: (t, cam, out) => { pedang(out, t, [0.75, 0.3, -1.2], [[0, "marah"]], { sc: 1.15 }); bara(out, t, 26); tanda(out, t, A(4), "jam45", -1.1, 3.05, -0.4, 1.6, "#ff4a2a", 0.16); kl(out, cam, t, "dot", [-0.9, 0, 0.9], { expr: "nervous", facing: 1, balik: true }); },
  5: (t, cam, out) => { const k = A(5) + 0.35, p: V3 = [0, 0.3, -1.6]; if (t < k) pedang(out, t, p, [[0, "retak2"]]); else pecah(out, t, k, p); (["lr", "loo"] as const).forEach((n, i) => kl(out, cam, t, n, [i ? 1.6 : -1.6, 0, 0.8], { expr: "shock" })); },
  6: (t, cam, out) => { nulgath(out, t, [-0.55, 0, -2.4], { marah: 1 }); bara(out, t, 30); tanda(out, t, A(6), "amuk", 1.45, 3.75, -0.6, 1.25, "#ff5a1a", 0.3); pedang(out, t, [1.75, 0.55 + turun(t, A(6) + 0.2), -1.9], [[0, "utuh"]], { sc: 0.9 }); kl(out, cam, t, "loo", [-1.5, 0, 1.0], { expr: "pained" }); kl(out, cam, t, "dot2", [0.55, 0, 1.1], { expr: "nervous", balik: false }); },
  7: (t, cam, out) => { ([1, 2, 3] as const).forEach((n) => kontrak(out, t, A(7) + 0.12 * n, n, -1.45 + 1.45 * (n - 1), 2.85, -0.6, 1.45)); kl(out, cam, t, "loo", [0, 0, 0.9], { expr: "pained", tilt: 0.05 }); pusing(out, t, 0, 1.95, 0.9); },
  8: (t, cam, out) => { cahaya(out, 0, 2, -1.5, 7, "#ffb45a", 0.5); kl(out, cam, t, "lr", [-1.0, 0, 0.6]); kl(out, cam, t, "loo", [1.0, 0, 0.6]); tanda(out, t, A(8), "mata", 0, 3.3, -0.4, 1.2, "#ff8a2a"); },
  9: (t, cam, out) => { ["scroll", "potion", "elixir", "tonic"].forEach((n, i) => tanda(out, t, A(9) + 0.1 * i, n, -1.5 + i, 3.0, -0.4, 0.86, "#7ab8ff")); kl(out, cam, t, "ap", [-1.0, 0, 0.6]); kl(out, cam, t, "vhl", [1.0, 0, 0.6]); },
  10: (t, cam, out) => { cahaya(out, 0, 2.6, -1, 5, "#ff5a3a", 0.6); barang(out, t, A(10), { img: "enrage", id: "enrage" }, 0, 3.0, -0.3, 1.35, "#ff6a3a"); kl(out, cam, t, "lr", [-0.85, 0, 0.7], { expr: "smile" }); kl(out, cam, t, "loo", [0.85, 0, 0.7], { expr: "smile" }); },
  11: (t, cam, out) => { const H = [A(11) + 0.6]; kl(out, cam, t, "vdk", [-0.95, 0, 0.7], { k: tebas(t, H, SIAP), balik: false }); sabet(out, t, H[0], -0.6, 1.3, 1.1, 1.9, 0.2); kl(out, cam, t, "css", [0.95, 0, 0.7], { balik: true }); cahaya(out, 0, 2, -1.4, 7, "#8ab4ff", 0.5); },
  12: (t, cam, out) => { hujan(out, t, A(12) - 1, A(12) + 9, 16, [-2.2, 2.2, 0, 4.4, -0.8], 0.32); tanda(out, t, A(12), "insignia", -1.15, 2.95, -0.3, 1.25, "#ff5a3a"); tanda(out, t, A(12) + 0.2, "roentgenium", 0.35, 2.95, -0.3, 1.2, "#5aff9a"); kl(out, cam, t, "vhl", [1.35, 0, 0.6], { expr: "grin" }); kl(out, cam, t, "hero", [-0.8, 0, 0.8], { expr: "laugh", arms: "cheer", sj: null }); angka(out, t, A(12) + 0.2, "+500 RIBU GOLD", 0, 0.42, 1.8, "#ffd24a", 0.3, 1.9); },
};
void smooth;
export const stage = panggung(S);
