// "Ultra Daily" AQW (9:16, 30 fps): 26 shot yang ditempel ke waktu kata VO (voice/words.json).
// Isi: tempat, shot, kamera, guncangan, fokus lensa. Reaksi gambar jatuh 0-3 frame sebelum katanya.
import { W as FW, H as FH } from "./format";

export const FPS = 30;
export const TOTAL = 2548; // 84.93 s (VO 84.88 s)
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); }
  return pts[pts.length - 1][1];
};
/** muncul dengan pantulan kecil: 0 -> 1.12 -> 1 */
export const pop = (t: number, t0: number, d = 0.28) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };

// ---------------- tempat + shot ----------------
/** map asli AQW: kota = /battleontown, inn + jam + papan = /timeinn (Inn at the Edge of Time), ezrajal/warden/engineer = arena Ultra, lava + ladang = /ultratyndarius */
export type Place3 = "kota" | "jam" | "papan" | "inn" | "ezrajal" | "warden" | "engineer" | "lava" | "ladang";
export type Light = "day" | "inn" | "hall" | "space" | "lava";
export type ShotDef = { id: number; a: number; b: number; light: Light; place: Place3 };
const D: [number, Place3][] = [
  [0, "kota"],      // 1 tiap hari main AQW, damage segitu aja
  [131, "inn"],   // 2 empat boss
  [241, "inn"],   // 3 ULTRA DAILY
  [301, "jam"],    // 4 reset tiap hari (jam dinding Inn)
  [459, "kota"],    // 5 lebih cepet, gampang dihafal
  [564, "ezrajal"],   // 6 Ultra Ezrajal
  [645, "ezrajal"],   // 7 Counter Attack, dipantulin
  [766, "ezrajal"],   // 8 stop mukul dulu
  [862, "warden"],   // 9 Ultra Warden
  [931, "warden"],   // 10 gelombang, HP sisa satu
  [1056, "warden"],  // 11 healer
  [1127, "engineer"],  // 12 Ultra Engineer
  [1196, "engineer"],  // 13 dua drone, kebal
  [1282, "engineer"],  // 14 Defense Drone dulu, baru Attack Drone
  [1355, "engineer"],  // 15 Defense Drone juga Counter Attack
  [1432, "papan"],  // 16 insignia -> Exalted Apotheosis
  [1565, "kota"],   // 17 +51 persen
  [1683, "lava"],   // 18 Ultra Tyndarius
  [1750, "lava"],   // 19 orb kiri, orb kanan, boss
  [1853, "lava"],   // 20 jangan barengan
  [1907, "ladang"],  // 21 Infernal Flame Pyromancer
  [1991, "ladang"],  // 22 +35 persen, bonus 25 persen
  [2175, "ezrajal"],  // 23 tim aman
  [2327, "jam"],   // 24 10-15 menit
  [2423, "inn"],  // 25 mana yang paling sering bikin wipe
  [2523, "inn"],  // 26 tulis di komentar
];
const LIGHT_OF: Record<Place3, Light> = { kota: "day", jam: "inn", papan: "inn", inn: "space", ezrajal: "hall", warden: "hall", engineer: "space", lava: "lava", ladang: "lava" };
export const SHOTS: ShotDef[] = D.map(([a, place], i) => ({ id: i + 1, a, b: D[i + 1]?.[0] ?? TOTAL, place, light: LIGHT_OF[place] }));
export const XFADE: Record<number, number> = { 9: 10, 12: 10, 16: 10, 23: 10 };
/** kilat putih 4 frame: judul, Apotheosis lahir, baju Pyromancer */
export const FLASHES = [252, 1515, 1938];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- letak tokoh (dipakai kamera + cast) ----------------
export const HERO_T: V3 = [-1.05, 0, 0.2], FROG: V3 = [0.8, 0, -0.1];
export const EZ: V3 = [1.15, 0.75, -3.4], HERO_A: V3 = [-1.4, 0, 0.7];
export const WD: V3 = [1.1, 1.0, -3.2], HERO_W: V3 = [-0.95, 0, 1.0], HEAL_W: V3 = [-2.15, 0, 0.1];
export const EN: V3 = [1.55, 0.35, -4.4], HERO_S: V3 = [-1.55, 0, 1.1], DRONE_D: V3 = [0.25, 2.0, -0.7], DRONE_A: V3 = [-1.35, 3.1, -3.6];
export const TY: V3 = [0, -0.35, -7.5], ORB_L: V3 = [-3.75, 3.7, -5.6], ORB_R: V3 = [3.75, 3.7, -5.6], HERO_L: V3 = [-0.9, 0, 1.2];
export const BOSS4: { n: string; p: V3; h: number }[] = [
  { n: "ezrajal", p: [-1.75, 0.55, -1.6], h: 4.1 }, { n: "warden", p: [1.85, 1.05, -1.4], h: 3.5 },
  { n: "engineer", p: [-1.9, 4.35, -4.4], h: 4.6 }, { n: "tyndarius", p: [1.95, 4.2, -4.6], h: 4.7 },
];
/** pulau batu yang melayang di halaman Inn: letak = tengah permukaan atasnya; "depan" = digambar sebelum tokoh, di atas lantai */
export const PULAU: { n: string; w: number; p: V3; cermin?: boolean; depan?: boolean }[] = [
  { n: "pulau1", w: 3.9, p: [-1.75, 0.5, -1.7] }, { n: "pulau2", w: 3.3, p: [1.85, 1.0, -1.5] }, { n: "pulau1", w: 4.4, p: [-1.9, 4.3, -4.5], cermin: true }, { n: "pulau1", w: 4.4, p: [1.95, 4.15, -4.7] },
  { n: "pulau1", w: 5.0, p: [0, 0.42, 0.9], cermin: true, depan: true },
];
/** kedalaman tokoh di depan empat boss */
export const H4Z = 0.9, H4Y = 0.42;
export const APO: V3 = [0, 2.75, -1.2], PYRO: V3 = [0.75, 0, -1.0], HERO_V: V3 = [-1.0, 0, 0.9];
export const TEAM: V3[] = [[-1.7, 0, -0.7], [-0.6, 0, 0.3], [0.6, 0, 0.3], [1.62, 0, -0.7]];

// ---------------- proyeksi lukisan map (dipakai sets.ts) ----------------
/** cx = kolom lukisan di tengah panggung, yb = baris tepi belakang lantai, zb = letak layar tegak, f = piksel per satuan sudut (kecil = lukisan lebih besar) */
export type Peta = { cx: number; yb: number; zb: number; f: number; denyut?: number; getar?: number };
export const MATA = { y: 1.8, z: 9 };
export const PETA: Record<Place3, Peta> = {
  kota: { cx: 500, yb: 360, zb: -5, f: 740 },
  jam: { cx: 640, yb: 330, zb: -5, f: 640, denyut: 0.1 },
  papan: { cx: 555, yb: 332, zb: -4.5, f: 650, denyut: 0.1 },
  inn: { cx: 510, yb: 292, zb: -20, f: 640 },
  ezrajal: { cx: 480, yb: 262, zb: -8, f: 505 },
  warden: { cx: 480, yb: 262, zb: -8, f: 505 },
  engineer: { cx: 455, yb: 338, zb: -7, f: 600 },
  lava: { cx: 390, yb: 290, zb: -15, f: 640, denyut: 0.16, getar: 1.1 },
  ladang: { cx: 470, yb: 304, zb: -9, f: 740, denyut: 0.2, getar: 0.8 },
};
export const yh = (p: Peta) => p.yb - (MATA.y * p.f) / (MATA.z - p.zb);
/** titik lukisan (px, py) di layar tegak -> posisi dunia */
export const titik = (n: Place3, px: number, py: number): [number, number, number] => { const p = PETA[n], D = MATA.z - p.zb; return [((px - p.cx) * D) / p.f, MATA.y - ((py - yh(p)) * D) / p.f, p.zb]; };
export const JAM: V3 = titik("jam", 728, 70.8);
export const RJ = (51.5 * (MATA.z - PETA.jam.zb)) / PETA.jam.f;

// ---------------- kamera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** maju ke titik pandang */
const D_ = (f: number, f0: number, pos: V3, look: V3, rate = 0.0016, rest: Partial<Cam> = {}, punch = 0): Shot => {
  const k = pushK(f, f0, rate, punch);
  return { pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest };
};

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: (f) => D_(f, 0, [0.4, 1.7, 9.0], [0.0, 1.35, 0], 0.0022, { fov: 42, roll: -0.02 }) },
    { f: 47, cut: true, s: (f) => D_(f, 47, [1.1, 1.4, 7.8], [-0.05, 1.35, 0], 0.0022, { fov: 42, roll: 0.03 }) },     // "damage"
    { f: 76, cut: true, s: (f) => D_(f, 76, [-0.8, 1.75, 4.0], [-1.02, 1.42, 0.2], 0.0022, { fov: 40, roll: -0.03 }, 0.006) }, // "segitu-segitu aja"
  ],
  2: [{ f: 131, s: (f) => D_(f, 131, [0.2, 2.6, 13.4], [0, 2.85, -2], 0.0024, { fov: 48 }) }],
  3: [{ f: 241, s: (f) => D_(f, 241, [0, 2.2, 12.0], [0, 3.0, -2], 0.0022, { fov: 50 }, 0.004) }],
  4: [
    { f: 301, s: (f) => D_(f, 301, [-1.5, 1.7, 7.9], [-1.5, 2.35, -3], 0.0016, { fov: 48, roll: -0.015 }) },
    { f: 349, dur: 28, s: (f) => D_(f, 349, [-1.3, 1.75, 7.2], [-1.3, 2.3, -3], 0.0018, { fov: 48, roll: 0.015 }) },     // "reset tiap hari"
    { f: 384, cut: true, s: (f) => D_(f, 384, [JAM[0] - 0.2, JAM[1] - 0.75, 2.5], [JAM[0], JAM[1] - 0.12, -5], 0.0014, { fov: 38, roll: -0.03 }) },    // "jam 11"
  ],
  5: [
    { f: 459, s: () => ({ pos: [2.4, 1.3, 6.4], look: [-0.2, 1.1, 0], fov: 44, roll: 0.03 }) },
    { f: 499, cut: true, s: (f) => D_(f, 499, [-0.6, 1.6, 4.6], [-1.0, 1.3, 0.2], 0.0022, { fov: 40, roll: -0.02 }, 0.005) }, // "gampang dihafal"
  ],
  6: [
    { f: 564, s: (f) => D_(f, 564, [-2.2, 0.8, 8.2], [0.0, 1.5, -3.4], 0.0016, { fov: 50, roll: 0.03 }) },
    { f: 578, dur: 40, s: (f) => D_(f, 578, [-0.7, 1.5, 9.8], [0.1, 2.35, -3.4], 0.0022, { fov: 50 }) },
  ],
  7: [
    { f: 645, s: (f) => D_(f, 645, [0.0, 2.2, 6.6], [0.9, 3.2, -3.4], 0.0022, { fov: 50, roll: -0.03 }) },
    { f: 697, cut: true, s: (f) => D_(f, 697, [-1.7, 1.7, 9.4], [-0.1, 1.75, -1.6], 0.0016, { fov: 50, roll: 0.02 }) },  // "Semua damage"
    { f: 731, dur: 14, s: (f) => D_(f, 731, [-2.0, 1.4, 7.8], [-1.0, 1.35, -0.6], 0.0016, { fov: 50, roll: -0.05 }) },    // "dipantulin"
  ],
  8: [
    { f: 766, s: (f) => D_(f, 766, [-1.0, 1.7, 9.6], [-0.1, 1.95, -2.4], 0.0018, { fov: 50 }) },
    { f: 806, cut: true, s: (f) => D_(f, 806, [-1.1, 1.6, 5.2], [-1.3, 1.35, 0.7], 0.0014, { fov: 42, roll: 0.03 }, 0.005) }, // "stop"
    { f: 832, dur: 20, s: (f) => D_(f, 832, [-1.0, 1.8, 9.2], [-0.2, 1.8, -1.6], 0.0014, { fov: 50 }) },
  ],
  9: [
    { f: 857, s: (f) => D_(f, 857, [2.6, 0.9, 6.6], [0.8, 2.2, -3.2], 0.002, { fov: 50, roll: -0.03 }) },
    { f: 880, dur: 34, s: (f) => D_(f, 880, [-0.4, 1.6, 10.0], [-0.05, 2.35, -3.2], 0.002, { fov: 50 }) },
  ],
  10: [
    { f: 931, s: (f) => D_(f, 931, [-0.6, 2.2, 8.6], [0.1, 2.35, -3.2], 0.002, { fov: 50, roll: 0.03 }) },
    { f: 971, cut: true, s: (f) => D_(f, 971, [-0.7, 3.2, 11.2], [-0.1, 1.6, -2], 0.0014, { fov: 50 }) },                  // "gelombang"
    { f: 1005, cut: true, s: (f) => D_(f, 1005, [-0.6, 1.7, 5.4], [-1.05, 1.2, 1.0], 0.0016, { fov: 42, roll: -0.04 }, 0.006) }, // "HP kamu sisa satu"
  ],
  11: [
    { f: 1056, s: (f) => D_(f, 1056, [-0.9, 1.6, 6.6], [-1.6, 1.25, 0.5], 0.002, { fov: 42, roll: 0.02 }) },
    { f: 1077, dur: 24, s: (f) => D_(f, 1077, [-1.5, 1.5, 6.2], [-1.65, 1.25, 0.5], 0.002, { fov: 42, roll: -0.02 }) },
  ],
  12: [
    { f: 1122, s: (f) => D_(f, 1122, [-3.2, 4.2, 13.5], [0.2, 2.2, -6], 0.0016, { fov: 50, roll: 0.02 }) },
    { f: 1146, dur: 34, s: (f) => D_(f, 1146, [-0.9, 1.8, 10.8], [0.2, 2.45, -4], 0.002, { fov: 50 }) },
  ],
  13: [
    { f: 1196, s: (f) => D_(f, 1196, [-0.7, 2.6, 9.6], [-0.05, 2.5, -2], 0.002, { fov: 48, roll: -0.02 }) },
    { f: 1245, dur: 18, s: (f) => D_(f, 1245, [-0.6, 1.9, 10.2], [0.25, 2.45, -4], 0.0018, { fov: 50, roll: 0.02 }) },     // "kebal"
  ],
  14: [
    { f: 1282, s: (f) => D_(f, 1282, [-1.0, 1.5, 8.6], [-0.2, 1.6, -0.6], 0.002, { fov: 48, roll: 0.03 }) },
    { f: 1322, dur: 16, s: (f) => D_(f, 1322, [-1.4, 1.7, 8.6], [-0.5, 2.35, -2.6], 0.002, { fov: 48, roll: -0.03 }) },
  ],
  15: [{ f: 1355, s: (f) => D_(f, 1355, [-1.2, 1.7, 7.8], [-0.35, 1.5, -0.4], 0.0022, { fov: 48, roll: 0.02 }) }],
  16: [
    { f: 1427, s: (f) => D_(f, 1427, [0, 1.9, 9.0], [0, 2.28, -1.2], 0.0009, { fov: 48 }) },
    { f: 1515, cut: true, s: (f) => D_(f, 1515, [0.3, 2.1, 7.6], [0, 2.05, -1.2], 0.002, { fov: 48, roll: 0.03 }, 0.005) },
  ],
  17: [
    { f: 1565, s: (f) => D_(f, 1565, [0.1, 1.7, 7.5], [-0.62, 2.05, 0.1], 0.002, { fov: 42, roll: -0.02 }) },
    { f: 1621, cut: true, s: (f) => D_(f, 1621, [0.5, 1.7, 8.9], [-0.05, 1.7, 0], 0.0018, { fov: 42, roll: 0.02 }) },   // "damage ke semua monster"
  ],
  18: [
    { f: 1683, s: (f) => D_(f, 1683, [-3.0, 1.2, 9.4], [0, 3.6, -7.5], 0.002, { fov: 52, roll: 0.03 }) },
    { f: 1697, dur: 34, s: (f) => D_(f, 1697, [0, 1.9, 11.6], [0, 3.1, -7.5], 0.002, { fov: 52 }) },
  ],
  19: [
    { f: 1750, s: (f) => D_(f, 1750, [-1.0, 1.9, 10.4], [-1.7, 2.7, -5.6], 0.0016, { fov: 50, roll: -0.03 }) },
    { f: 1784, dur: 18, s: (f) => D_(f, 1784, [0.6, 1.9, 10.4], [1.7, 2.7, -5.6], 0.0016, { fov: 50, roll: 0.03 }) },
    { f: 1818, dur: 14, s: (f) => D_(f, 1818, [0, 1.8, 10.8], [0, 3.1, -7.5], 0.002, { fov: 52 }) },
  ],
  20: [{ f: 1853, s: (f) => D_(f, 1853, [0, 2.0, 11.2], [0, 2.7, -6], 0.002, { fov: 54, roll: -0.02 }) }],
  21: [
    { f: 1907, s: (f) => D_(f, 1907, [-0.4, 1.7, 7.2], [-0.05, 1.7, -0.6], 0.0016, { fov: 44 }) },
    { f: 1938, cut: true, s: (f) => D_(f, 1938, [0.2, 1.2, 5.6], [0.25, 1.75, -1.0], 0.002, { fov: 44, roll: 0.03 }, 0.005) },
  ],
  22: [
    { f: 1991, s: (f) => D_(f, 1991, [-0.3, 1.5, 5.6], [0, 1.5, 0.4], 0.0012, { fov: 42, roll: -0.02 }) },
    { f: 2046, dur: 24, s: (f) => D_(f, 2046, [0.2, 1.5, 7.2], [0, 1.9, 0.4], 0.0012, { fov: 44, roll: 0.015 }) },
  ],
  23: [
    { f: 2170, s: (f) => D_(f, 2170, [0, 1.7, 10.2], [0, 1.45, -0.5], 0.0016, { fov: 46 }) },
    { f: 2208, dur: 14, s: (f) => D_(f, 2208, [-1.7, 1.5, 4.2], [-1.92, 1.35, -0.7], 0.0018, { fov: 42, roll: 0.02 }) },
    { f: 2236, dur: 13, s: (f) => D_(f, 2236, [-0.5, 1.5, 5.2], [-0.6, 1.35, 0.3], 0.0018, { fov: 42, roll: -0.02 }) },
    { f: 2260, dur: 13, s: (f) => D_(f, 2260, [0.6, 1.5, 5.2], [0.65, 1.35, 0.3], 0.0018, { fov: 42, roll: 0.02 }) },
    { f: 2282, dur: 14, s: (f) => D_(f, 2282, [1.8, 1.5, 4.2], [1.95, 1.35, -0.7], 0.0018, { fov: 42, roll: -0.02 }) },
    { f: 2308, dur: 16, s: (f) => D_(f, 2308, [0, 1.7, 9.8], [0, 1.4, -0.4], 0.002, { fov: 46 }) },
  ],
  24: [
    { f: 2327, s: (f) => D_(f, 2327, [0.9, 1.7, 7.8], [0.6, 2.0, 0], 0.0018, { fov: 46, roll: 0.02 }) },
    { f: 2380, cut: true, s: (f) => D_(f, 2380, [0.35, 0.95, 5.4], [0.1, 1.6, 0.2], 0.0022, { fov: 44, roll: -0.03 }, 0.006) }, // "makin sakit"
  ],
  25: [{ f: 2423, s: (f) => D_(f, 2423, [0, 2.4, 14.4], [0, 3.35, -2], 0.0022, { fov: 48 }) }],
  26: [{ f: 2523, s: (f) => D_(f, 2523, [0.0, 1.5, 6.0], [0, 1.9, 0.9], 0.002, { fov: 46, roll: 0.02 }) }],
};

// ---------------- guncangan ----------------
const KICKS: [number, number][] = [[0.42, 0.35], [1.22, 0.35], [1.95, 0.35], [8.42, 0.8], [19.5, 0.8], [23.55, 0.5], [24.4, 1.1], [29.72, 0.8], [32.62, 1.1], [33.9, 1.0],
  [38.65, 0.8], [41.8, 0.6], [43.72, 1.0], [44.6, 1.0], [46.9, 0.6], [50.5, 1.0], [54.55, 0.9], [56.85, 1.0], [59.1, 1.0], [60.25, 1.0], [61.1, 0.9], [62.85, 1.1], [64.6, 0.8], [67.3, 0.6], [79.95, 0.7]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) { const n = Math.floor((t - t0) * FPS + 1e-6); if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (5 / (360 * FH / Math.min(FW, FH))) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.005 };
};
/** frame potongan keras untuk QA */
export const CUTS = Object.entries(CAMS).flatMap(([id, ks]) => [SHOTS[+id - 1].a, ...ks.filter((k) => k.cut).map((k) => k.f)]);

// ---------------- lensa ----------------
export type Dof = { f: number; cInf: number; focus?: V3 };
const DOF: Dof[] = [ // latarnya lukisan map: blur dibuat tipis supaya tetap terbaca
  { f: 0, cInf: 2.5 }, { f: 47, cInf: 3 }, { f: 76, cInf: 7, focus: [-1, 1.4, 0.2] }, { f: 131, cInf: 0 }, { f: 301, cInf: 0 }, { f: 459, cInf: 2.5 }, { f: 499, cInf: 6, focus: [-1, 1.3, 0.2] },
  { f: 564, cInf: 0 }, { f: 806, cInf: 6, focus: [-1.4, 1.4, 0.7] }, { f: 832, cInf: 0 }, { f: 1005, cInf: 7, focus: [-1.0, 1.3, 1.0] }, { f: 1056, cInf: 5, focus: [-1.6, 1.3, 0.5] },
  { f: 1122, cInf: 0 }, { f: 1427, cInf: 2 }, { f: 1565, cInf: 3 }, { f: 1683, cInf: 0 }, { f: 1907, cInf: 2.5 }, { f: 2170, cInf: 3 }, { f: 2327, cInf: 2.5 }, { f: 2423, cInf: 0 }, { f: 2523, cInf: 3, focus: [0, 1.4, 0.9] },
];
export const dofAt = (f: number) => { let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++; return DOF[i]; };
