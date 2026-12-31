// Isi film uji Panduan Pemula: siapa berdiri di mana. Tokoh memakai armor class masing-masing (tim.ts), monster dan NPC dari AQW Wiki.
import { Adegan, panggung, Stage, CamInfo, HO, cahaya, main, angka, kena, guncang, debu, cvBara, cvRune, cvSinar } from "./cast";
import { barang, mon, serang, hujan, tempel } from "./barang";
import "./tim";
import { V3, A } from "./story";

export const kl = (out: Stage, cam: CamInfo, t: number, n: string, p: V3, h: HO = {}) => { if ((h.sc ?? 1) > 0.03) main(out, cam, t, n, p, { balik: p[0] > 0.25, ...h }); };
/** set pemain dengan sayap/naga di belakangnya: [gambar, tinggi dari lantai] */
const PUNGGUNG: Record<string, [string, number]> = { pg: ["s_ungu", 0.22], pj: ["s_dusk", 0.12], pn: ["s_minion", 0.16], pc: ["s_soul", 0.05] };
export const pakai = (out: Stage, cam: CamInfo, t: number, n: string, p: V3, h: HO = {}) => { const b = PUNGGUNG[n]; if (b) mon(out, b[0], [p[0], b[1], p[2] - 0.14], t, { bay: 0 }); kl(out, cam, t, n, p, h); };
export const rune = (out: Stage, t: number, p: V3, a: number, c: string, s = 3.4) => { if (a > 0.02) out.spr.push({ id: "rune" + c, cv: cvRune(c), x: p[0], y: p[1] + 0.06, z: p[2], w: s * a, h: s * a, flat: true, rot: t * 1.1, add: true, alpha: a, glow: 1.4, order: 2 }); };
export const bara = (out: Stage, t: number, n = 14) => debu(out, t, n, cvBara, "bara", [-3, 3, 0, 5, -1.5], 0.6, 0.14);
export const sinar = (out: Stage, x: number, y: number, z: number, s: number, c: string, a = 0.5) => out.spr.push({ id: "sinar" + c, cv: cvSinar(c), x, y, z, w: s, h: s, rot: 0.2, add: true, alpha: a, order: 1.6 });
/** monster kena pukul: berkedip dan bergetar */
export const musuh = (out: Stage, t: number, n: string, p: V3, H: number[] = [], o: { balik?: boolean; sc?: number } = {}) => mon(out, n, p, t, { bay: 0.001, flash: kena(t, H), dx: guncang(t, H, 0.06), ...o });
/** Frost Spirit (/icestormunder): monsternya tidak kelihatan di game, yang ada cuma tulisan merah namanya */
export const roh = (out: Stage, t: number, x: number, y: number, z: number, h = 0.2, a = 1) => tempel(out, { img: "roh", id: "roh" }, x + 0.05 * Math.sin(t * 1.7), y + 0.06 * Math.sin(t * 2.3), z, h, 0, a, true, 9);
/** senjata hadiah melayang dengan sinar di belakangnya */
const pajang = (out: Stage, t: number, t0: number, n: string, x: number, y: number, h: number, c: string, rot = 0.35) => barang(out, t, t0, { img: `senjata/${n}`, id: n }, x, y, -0.5, h, c, rot);

const S: Adegan = {
  1: (t, cam, out) => { mon(out, "arcana_npc", [1.2, 0, -0.6], t, { bay: 0 }); kl(out, cam, t, "hero", [-1.35, 0, 0.6], { expr: "smile", facing: 1 }); kl(out, cam, t, "mage", [-0.15, 0, 1.0], { expr: "grin" }); },
  2: (t, cam, out) => { cahaya(out, 0, 2, -1.2, 6, "#ffe0a0", 0.5); rune(out, t, [0, 0, 0.7], 0.8, "#ffd86a"); kl(out, cam, t, "or", [0, 0, 0.7], { expr: "smile", sc: 1.12 }); },
  3: (t, cam, out) => { mon(out, "peti", [1.0, 0, 0.3], t, { bay: 0, dy: 0.12 * Math.abs(Math.sin((t - A(3)) * 5)) }); pajang(out, t, A(3) + 0.1, "victory", 0.9, 2.9, 2.3, "#ffe08a"); kl(out, cam, t, "hero", [-1.0, 0, 0.8], { expr: "shock", facing: 1, balik: false }); },
  4: (t, cam, out) => { const H = [A(4) + 0.5, A(4) + 1.1]; musuh(out, t, "tengkorak1", [1.15, 0, -0.9], H); serang(out, cam, t, "mage", [-1.35, 0, 0.8], [1.0, 1.1, -0.9], H, { c: ["#ff8a3a", "#ffe6c0"] }); pajang(out, t, A(4), "glory", -0.75, 3.05, 2.1, "#8ad0ff"); pajang(out, t, A(4) + 0.1, "despair", 0.75, 3.05, 2.1, "#c08aff", -0.35); },
  5: (t, cam, out) => { mon(out, "cl02_xiang", [-1.45, 0, -1.6], t, { bay: 0.001, sc: 0.95 }); mon(out, "cl01_escherion", [1.45, 0, -1.6], t, { bay: 0.001, sc: 0.95 }); kl(out, cam, t, "ap", [0, 0, 1.2], { expr: "stern" }); },
  6: (t, cam, out) => { const H = [A(6) + 0.4, A(6) + 1.0]; musuh(out, t, "naga_api", [0.75, 0, -1.9], H, { balik: true, sc: 1.12 }); bara(out, t, 24); serang(out, cam, t, "ap", [-1.4, 0, 0.7], [0.2, 1.3, -1.6], H, { c: ["#ffd24a", "#fff3c8"] }); },
  7: (t, cam, out) => { ([["ei", -1.4, 0.4], ["ic", 0, 1.0], ["mr", 1.4, 0.4]] as const).forEach(([n, x, z], i) => kl(out, cam, t + 0.3 * i, n, [x, 0, z], { balik: false, expr: i === 1 ? "stern" : "smile" })); },
  8: (t, cam, out) => { const H = [A(8) + 0.4, A(8) + 1.0]; musuh(out, t, "horror", [0.6, 0, -2.0], H, { sc: 1.08 }); serang(out, cam, t, "sh", [-1.5, 0, 0.7], [0.1, 1.4, -1.8], H, { c: ["#7bea6a", "#e6ffd8"] }); kl(out, cam, t, "vhl", [1.4, 0, 1.0], { balik: true, expr: "stern" }); },
  9: (t, cam, out) => { mon(out, "mdrakath", [1.15, 0, -0.9], t, { bay: 0.001 }); kl(out, cam, t, "loo", [-1.0, 0, 0.7], { expr: "stern", facing: 1 }); },
  10: (t, cam, out) => { const H = [A(10) + 0.5, A(10) + 1.2]; musuh(out, t, "dtroll", [0.85, 0, -1.6], H); mon(out, "gravelyn", [-1.75, 0, -1.4], t, { bay: 0.001 }); serang(out, cam, t, "sh", [-0.8, 0, 0.9], [0.7, 1.4, -1.5], H, { c: ["#7bea6a", "#e6ffd8"] }); kl(out, cam, t, "lr", [1.45, 0, 1.0], { balik: true }); },
  11: (t, cam, out) => { mon(out, "valencia", [1.2, 0, -0.4], t, { bay: 0 }); pajang(out, t, A(11) + 0.1, "awe", -0.1, 3.0, 2.6, "#ffe08a", 0); kl(out, cam, t, "hero", [-1.1, 0, 0.8], { expr: "laugh", facing: 1, balik: false }); },
  12: (t, cam, out) => { const H = [A(12) + 0.5, A(12) + 1.1]; musuh(out, t, "wicewing", [0.35, 0, -1.8], H); serang(out, cam, t, "sh", [-1.55, 0, 0.7], [0.2, 1.4, -1.8], H, { c: ["#7bea6a", "#e6ffd8"] }); kl(out, cam, t, "loo", [1.65, 0, 1.0], { balik: true }); },
  13: (t, cam, out) => { ([[-1.2, 2.75, -1.6], [1.15, 2.95, -1.8], [0.05, 2.2, -1.0], [1.35, 1.75, -0.8]] as const).forEach(([x, y, z], i) => roh(out, t + 0.7 * i, x, y, z)); kl(out, cam, t, "ei", [-0.75, 0, 0.9], { expr: "nervous", balik: false }); kl(out, cam, t, "hero", [0.8, 0, 1.0], { expr: "shock" }); },
  14: (t, cam, out) => { musuh(out, t, "golem", [1.0, 0, -1.3]); pajang(out, t, A(14) + 0.1, "mts", -1.15, 2.75, 2.7, "#6af0ff", 0.25); kl(out, cam, t, "loo", [-0.7, 0, 0.9], { sj: "mts", expr: "grin" }); },
  15: (t, cam, out) => { ([["tanda/enhance", -1.35, "#ffb04a"], ["tanda/xp", 0, "#8dff6a"], ["tanda/forge", 1.35, "#7ab8ff"]] as const).forEach(([n, x, c], i) => barang(out, t, A(15) + 0.1 * i, { img: n, id: n }, x, 2.95, -0.4, 1.2, c)); hujan(out, t, A(15) - 1, A(15) + 9, 10, [-2.2, 2.2, 0, 4.4, -0.8], 0.3); (["sc", "ap", "loo"] as const).forEach((n, i) => kl(out, cam, t + 0.3 * i, n, [-1.35 + 1.35 * i, 0, i === 1 ? 1.0 : 0.5], { expr: "smile", balik: i === 2 })); angka(out, t, A(15) + 0.3, "+30%", 0, 3.9, -0.2, "#8dff6a", 0.4, 1.7); },
  // set pemula: aw/awr = Set of Awe (pakai helm / tanpa helm), mt/mtr = Master Trainer (pakai tudung / tanpa tudung)
  16: (t, cam, out) => { kl(out, cam, t, "aw", [-0.72, 0, 0.6], { expr: "smile", balik: false }); kl(out, cam, t + 0.5, "awr", [0.78, 0, 0.6], { expr: "grin" }); },
  17: (t, cam, out) => { kl(out, cam, t, "mt", [-0.72, 0, 0.6], { balik: false }); kl(out, cam, t + 0.5, "mtr", [0.78, 0, 0.6], { expr: "smile" }); },
  18: (t, cam, out) => { kl(out, cam, t, "aw", [-0.85, 0, 0.6], { expr: "shock", balik: false, sj: null, arms: "cheer" }); kl(out, cam, t + 0.5, "mt", [0.95, 0, 0.6], { sj: null, arms: "up" }); },
  19: (t, cam, out) => { const H = [A(19) + 0.5, A(19) + 1.1]; musuh(out, t, "tengkorak1", [1.15, 0, -0.9], H); serang(out, cam, t, "aw", [-1.0, 0, 0.8], [1.0, 1.1, -0.9], H, { c: ["#ffd24a", "#fff3c8"] }); },
  20: (t, cam, out) => { const H = [A(20) + 0.5, A(20) + 1.1]; musuh(out, t, "golem", [1.2, 0, -1.6], H); serang(out, cam, t, "mt", [-1.0, 0, 0.8], [1.0, 1.4, -1.4], H, { c: ["#4af0e6", "#e0fffb"] }); },
  // armor + senjata dari toko Yulgar: yf Fighter, yh Healer, yp Blacksmith, yn Blood Ninja, ys Scorpion, yv Voodoo, yi Imperial, yd Ichneumon, yr Peasant (bawa pel)
  21: (t, cam, out) => { ([["yf", -1.42, 0.3, "smile"], ["yh", 0.12, 0.9, "grin"], ["yp", 1.42, 0.3, "laugh"]] as const).forEach(([n, x, z, e], i) => kl(out, cam, t + 0.3 * i, n, [x, 0, z], { balik: i === 0, expr: e })); },
  22: (t, cam, out) => { ([["yn", -1.42, 0.3, "stern"], ["ys", 0.2, 0.9, "stern"], ["yv", 1.42, 0.3, "grin"]] as const).forEach(([n, x, z, e], i) => kl(out, cam, t + 0.3 * i, n, [x, 0, z], { balik: i === 0, expr: e })); },
  23: (t, cam, out) => { cahaya(out, 0, 2.2, -1.2, 6, "#ffe0a0", 0.45); kl(out, cam, t, "yi", [-0.9, 0, 0.6], { balik: true, expr: "stern" }); kl(out, cam, t + 0.5, "yd", [0.95, 0, 0.6], { balik: false, expr: "smile" }); },
  24: (t, cam, out) => { ([["yi", -0.86, -1.5, "smile", true], ["yd", 0.92, -1.5, "smile", false], ["yh", -1.3, 0.5, "grin", false], ["yr", 1.15, 0.5, "smile", true]] as const).forEach(([n, x, z, e, b], i) => kl(out, cam, t + 0.37 * i, n, [x, 0, z], { expr: e, balik: b })); kl(out, cam, t, "yf", [0, 0, 1.0], { expr: "laugh", sj: null, arms: "cheer" }); },
  25: (t, cam, out) => { const H = [A(25) + 0.5, A(25) + 1.1]; musuh(out, t, "tengkorak1", [0.3, 0, -1.4], H); serang(out, cam, t, "yf", [-1.25, 0, 0.7], [0.1, 1.2, -1.2], H, { c: ["#7ab8ff", "#eaf4ff"] }); kl(out, cam, t, "yn", [1.3, 0, 0.9], { balik: false, expr: "stern" }); },
  // enam set pemain: pg Guardian, pj jas + topi Voltaire, pn Blood Ninja + Crimson Rogue Hood, pr Peasant Rags, pm Malani Warrior, pc Crystallis
  26: (t, cam, out) => { cahaya(out, 0, 2.2, -1.2, 6, "#ffe0a0", 0.4); pakai(out, cam, t, "pg", [0, 0, 0.7], { balik: false, expr: "stern" }); },
  27: (t, cam, out) => { pakai(out, cam, t, "pj", [-0.1, 0, 0.7], { balik: false, expr: "smile" }); },
  28: (t, cam, out) => { pakai(out, cam, t, "pn", [0, 0, 0.7], { balik: false, expr: "stern" }); },
  29: (t, cam, out) => { pakai(out, cam, t, "pr", [0.55, 0, 0.6], { balik: false, expr: "smile" }); mon(out, "s_chuckles", [-0.78, 0, 0.9], t, { bay: 0.001 }); },
  30: (t, cam, out) => { pakai(out, cam, t, "pm", [0.35, 0, 0.6], { balik: false, expr: "stern" }); mon(out, "s_deady", [-0.95, 0, 0.9], t, { bay: 0.001 }); },
  31: (t, cam, out) => { pakai(out, cam, t, "pc", [0, 0, 0.7], { balik: false, expr: "stern" }); },
};
export const stage = panggung(S);
