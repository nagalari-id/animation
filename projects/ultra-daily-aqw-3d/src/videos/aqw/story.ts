// "Ultra Daily" AQW versi 3 (9:16, 30 fps): 40 shot yang ditempel ke waktu kata VO (voice/words.json).
// Isi: tempat, shot, kamera, guncangan, fokus lensa. Reaksi gambar jatuh 0-3 frame sebelum katanya.
import { W as FW, H as FH } from "./format";

export const FPS = 30;
export const TOTAL = 4889; // 162.97 s (VO 162.93 s)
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
/** map asli AQW: kota = /battleontown, inn + jam + papan = /timeinn, spell = kelas Craft Magic (/spellcraft), ezrajal/warden/engineer = arena Ultra, lava + ladang = /ultratyndarius */
export type Place3 = "kota" | "jam" | "papan" | "inn" | "spell" | "ezrajal" | "warden" | "engineer" | "lava" | "ladang";
export type Light = "day" | "inn" | "hall" | "space" | "lava";
export type ShotDef = { id: number; a: number; b: number; light: Light; place: Place3 };
const D: [number, Place3][] = [
  [0, "kota"],         // 1 tiap hari main AQW, damage segitu aja
  [139, "inn"],        // 2 empat boss
  [227, "inn"],        // 3 ULTRA DAILY
  [300, "jam"],        // 4 reset tiap hari, jam 11-12 WIB
  [429, "papan"],      // 5 item wajib: Scroll of Enrage
  [575, "warden"],     // 6 taunt: boss dipaksa nyerang kamu, 6 detik
  [725, "spell"],      // 7 /join spellcraft, Zealous Ink
  [819, "ezrajal"],    // 8 tim: LoO, AP, LR, DPS (Void Highlord)
  [1143, "ezrajal"],   // 9 Ultra Ezrajal
  [1218, "ezrajal"],   // 10 Counter Attack 6 detik, dipantulin
  [1356, "ezrajal"],   // 11 ancang-ancang -> Escape
  [1475, "ezrajal"],   // 12 lanjut lagi
  [1547, "warden"],    // 13 Ultra Warden
  [1605, "warden"],    // 14 tiap 5 persen: gelombang, HP sisa satu
  [1737, "warden"],    // 15 Legion Revenant: Scroll of Enrage, gelombang ketarik
  [1895, "warden"],    // 16 taunt lagi di 30 persen, ngamuk
  [2040, "engineer"],  // 17 Ultra Engineer
  [2102, "engineer"],  // 18 jangan langsung maju
  [2214, "engineer"],  // 19 drone hidup -> kebal
  [2292, "engineer"],  // 20 Defense Drone, Attack Drone, boss
  [2412, "engineer"],  // 21 Defense Drone juga Counter Attack
  [2490, "engineer"],  // 22 laser raksasa dibagi rata
  [2714, "papan"],     // 23 insignia -> Exalted Apotheosis
  [2847, "kota"],      // 24 +51 persen ke semua monster
  [2982, "lava"],      // 25 Ultra Tyndarius
  [3125, "lava"],      // 26 dua orb api, makin sakit, makin keras
  [3308, "lava"],      // 27 bagi tugas
  [3368, "lava"],      // 28 ArchPaladin taunt Tyndarius
  [3456, "lava"],      // 29 Legion Revenant taunt orb kiri
  [3536, "lava"],      // 30 DPS taunt orb kanan, Chaos Avenger
  [3722, "lava"],      // 31 Lord Of Order buff tim
  [3849, "lava"],      // 32 urutan: orb kiri, orb kanan, boss
  [3960, "lava"],      // 33 orb hidup lagi setelah 30 detik
  [4038, "lava"],      // 34 jangan mati barengan
  [4170, "lava"],      // 35 ulangi sampai tumbang
  [4263, "ladang"],    // 36 Infernal Flame Pyromancer
  [4361, "ladang"],    // 37 +35 persen, bonus 25 persen
  [4578, "jam"],       // 38 tim kompak, hitungan menit
  [4754, "inn"],       // 39 mana yang paling sering bikin mati
  [4857, "inn"],       // 40 tulis di komentar
];
const LIGHT_OF: Record<Place3, Light> = { kota: "day", jam: "inn", papan: "inn", spell: "inn", inn: "space", ezrajal: "hall", warden: "hall", engineer: "space", lava: "lava", ladang: "lava" };
export const SHOTS: ShotDef[] = D.map(([a, place], i) => ({ id: i + 1, a, b: D[i + 1]?.[0] ?? TOTAL, place, light: LIGHT_OF[place] }));
export const XFADE: Record<number, number> = { 8: 10, 13: 10, 17: 10, 23: 10, 36: 10, 38: 10 };
/** kilat putih 4 frame: judul, Apotheosis lahir, ganti class Chaos Avenger, baju Pyromancer */
export const FLASHES = [261, 2800, 3628, 4306];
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
export const APO: V3 = [0, 2.75, -1.2], PYRO: V3 = [0.75, 0, -1.0], HERO_V: V3 = [-0.78, 0, 0.7];
/** regu di arena (boss di kanan): Lord Of Order, ArchPaladin, Legion Revenant, DPS */
export const REGU: V3[] = [[-1.35, 0, -1.9], [-2.5, 0, -1.3], [-1.72, 0, 0.6], [-0.5, 0, 1.1]];
/** regu menghadang laser Engineer, dan regu di depan Tyndarius */
export const BARIS: V3[] = [[-1.8, 0, -0.3], [-0.64, 0, 0.7], [0.6, 0, 0.7], [1.72, 0, -0.3]], API4: V3[] = [[-1.95, 0, 0.7], [-0.68, 0, 1.5], [0.62, 0, 1.5], [1.9, 0, 0.7]];
export const NEV: V3 = [0.95, 0, -0.5], GUL: V3 = [0, 2.75, -1.2];
export const TEAM: V3[] = [[-1.7, 0, -0.7], [-0.6, 0, 0.3], [0.6, 0, 0.3], [1.62, 0, -0.7]];

// ---------------- proyeksi lukisan map (dipakai sets.ts) ----------------
/** cx = kolom lukisan di tengah panggung, yb = baris tepi belakang lantai, zb = letak layar tegak, f = piksel per satuan sudut (kecil = lukisan lebih besar) */
export type Peta = { cx: number; yb: number; zb: number; f: number; denyut?: number; getar?: number };
export const MATA = { y: 1.8, z: 9 };
export const PETA: Record<Place3, Peta> = {
  kota: { cx: 500, yb: 360, zb: -5, f: 740 },
  jam: { cx: 640, yb: 330, zb: -5, f: 640, denyut: 0.1 },
  papan: { cx: 555, yb: 332, zb: -4.5, f: 650, denyut: 0.1 },
  spell: { cx: 478, yb: 322, zb: -5, f: 740 },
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
    { f: 66, cut: true, s: (f) => D_(f, 66, [1.1, 1.4, 7.8], [-0.05, 1.35, 0], 0.0022, { fov: 42, roll: 0.03 }) },     // "tapi damage"
    { f: 98, cut: true, s: (f) => D_(f, 98, [-0.8, 1.75, 4.0], [-1.02, 1.42, 0.2], 0.0022, { fov: 40, roll: -0.03 }, 0.006) }, // "segitu-segitu aja"
  ],
  2: [{ f: 139, s: (f) => D_(f, 139, [0.2, 2.6, 13.4], [0, 2.85, -2], 0.0022, { fov: 48 }) }],
  3: [{ f: 227, s: (f) => D_(f, 227, [0, 2.2, 12.2], [0, 3.0, -2], 0.0018, { fov: 50 }, 0.004) }],
  4: [
    { f: 300, s: (f) => D_(f, 300, [-1.5, 1.7, 7.7], [-1.4, 2.4, -3], 0.0018, { fov: 48, roll: -0.015 }) },
    { f: 343, cut: true, s: (f) => D_(f, 343, [JAM[0] - 0.2, JAM[1] - 0.75, 2.9], [JAM[0], JAM[1] - 0.12, -5], 0.0014, { fov: 38, roll: -0.03 }) },    // "jam 11"
  ],
  5: [
    { f: 429, s: (f) => D_(f, 429, [0.2, 1.7, 7.4], [0.35, 1.75, 0], 0.0016, { fov: 44, roll: 0.015 }) },
    { f: 516, dur: 26, s: (f) => D_(f, 516, [0, 1.9, 9.0], [0, 2.3, -1.2], 0.0018, { fov: 47 }) },                         // "Scroll of Enrage"
  ],
  6: [
    { f: 575, s: (f) => D_(f, 575, [-0.4, 1.8, 10.0], [-0.1, 2.2, -2.6], 0.0016, { fov: 50, roll: 0.02 }) },
    { f: 642, dur: 24, s: (f) => D_(f, 642, [-0.9, 1.8, 9.0], [0.0, 2.1, -2.2], 0.002, { fov: 50, roll: -0.02 }) },        // "boss dipaksa"
    { f: 669, cut: true, s: (f) => D_(f, 669, [-0.7, 1.75, 6.0], [-0.9, 1.82, 1.0], 0.0016, { fov: 44, roll: 0.03 }, 0.005) }, // "kamu doang"
  ],
  7: [
    { f: 725, s: (f) => D_(f, 725, [0.2, 1.7, 9.0], [0.05, 1.85, -0.5], 0.002, { fov: 46, roll: -0.015 }) },
    { f: 776, dur: 24, s: (f) => D_(f, 776, [0.3, 1.6, 7.4], [0.1, 1.75, -0.3], 0.0018, { fov: 46, roll: 0.02 }) },         // "Zealous Ink"
  ],
  8: [
    { f: 814, s: (f) => D_(f, 814, [0, 1.7, 10.2], [0, 1.45, -0.5], 0.0016, { fov: 46 }) },
    { f: 880, dur: 16, s: (f) => D_(f, 880, [-1.7, 1.5, 4.3], [-1.9, 1.4, -0.7], 0.0011, { fov: 42, roll: 0.02 }) },
    { f: 944, dur: 15, s: (f) => D_(f, 944, [-0.5, 1.5, 5.3], [-0.6, 1.4, 0.3], 0.0012, { fov: 42, roll: -0.02 }) },
    { f: 995, dur: 15, s: (f) => D_(f, 995, [0.6, 1.5, 5.3], [0.65, 1.4, 0.3], 0.0012, { fov: 42, roll: 0.02 }) },
    { f: 1050, dur: 16, s: (f) => D_(f, 1050, [1.7, 1.5, 4.9], [1.8, 1.5, -0.7], 0.0012, { fov: 42, roll: -0.02 }) },
    { f: 1112, dur: 20, s: (f) => D_(f, 1112, [0, 1.7, 9.8], [0, 1.4, -0.4], 0.0014, { fov: 46 }) },
  ],
  9: [
    { f: 1143, s: (f) => D_(f, 1143, [-2.0, 0.9, 8.8], [-0.2, 1.6, -3.0], 0.0016, { fov: 50, roll: 0.03 }) },
    { f: 1160, dur: 36, s: (f) => D_(f, 1160, [-0.7, 1.6, 10.2], [0.0, 2.35, -3.4], 0.002, { fov: 50 }) },
  ],
  10: [
    { f: 1218, s: (f) => D_(f, 1218, [0.0, 2.2, 6.6], [0.9, 3.2, -3.4], 0.002, { fov: 50, roll: -0.03 }) },
    { f: 1290, cut: true, s: (f) => D_(f, 1290, [-1.7, 1.7, 9.4], [-0.1, 1.75, -1.6], 0.0016, { fov: 50, roll: 0.02 }) },  // "semua damage"
    { f: 1322, dur: 14, s: (f) => D_(f, 1322, [-2.0, 1.4, 7.8], [-1.0, 1.35, -0.6], 0.0016, { fov: 50, roll: -0.05 }) },    // "dipantulin"
  ],
  11: [
    { f: 1356, s: (f) => D_(f, 1356, [-1.0, 1.7, 9.6], [-0.1, 1.95, -2.4], 0.0018, { fov: 50 }) },
    { f: 1412, cut: true, s: (f) => D_(f, 1412, [-1.1, 1.6, 5.4], [-1.25, 1.45, 0.7], 0.0014, { fov: 42, roll: 0.03 }, 0.005) }, // "Escape"
  ],
  12: [{ f: 1475, s: (f) => D_(f, 1475, [-1.0, 1.8, 9.6], [-0.1, 1.95, -2.0], 0.002, { fov: 50, roll: -0.02 }) }],
  13: [
    { f: 1542, s: (f) => D_(f, 1542, [2.6, 0.9, 6.6], [0.8, 2.2, -3.2], 0.002, { fov: 50, roll: -0.03 }) },
    { f: 1560, dur: 32, s: (f) => D_(f, 1560, [-0.4, 1.6, 10.2], [-0.05, 2.35, -3.2], 0.002, { fov: 50 }) },
  ],
  14: [
    { f: 1605, s: (f) => D_(f, 1605, [-0.6, 2.2, 9.0], [0.1, 2.35, -3.2], 0.0018, { fov: 50, roll: 0.03 }) },
    { f: 1662, cut: true, s: (f) => D_(f, 1662, [-0.7, 3.2, 11.2], [-0.1, 1.7, -2], 0.0014, { fov: 50 }) },                  // "gelombang"
    { f: 1699, cut: true, s: (f) => D_(f, 1699, [-0.6, 1.7, 5.6], [-1.0, 1.25, 1.0], 0.0016, { fov: 42, roll: -0.04 }, 0.006) }, // "HP kamu sisa satu"
  ],
  15: [
    { f: 1737, s: (f) => D_(f, 1737, [-1.6, 1.6, 6.4], [-1.45, 1.6, 0.8], 0.0014, { fov: 44, roll: 0.02 }) },
    { f: 1836, cut: true, s: (f) => D_(f, 1836, [-0.9, 2.3, 10.6], [-0.1, 2.05, -2], 0.0018, { fov: 50, roll: -0.02 }) },      // "biar gelombangnya"
  ],
  16: [
    { f: 1895, s: (f) => D_(f, 1895, [-1.3, 1.6, 7.4], [-0.9, 1.75, 0], 0.0016, { fov: 46, roll: 0.02 }) },
    { f: 1924, dur: 34, s: (f) => D_(f, 1924, [-0.5, 1.9, 10.4], [0.0, 2.4, -3.2], 0.0016, { fov: 50 }) },                     // "darahnya sisa 30 persen"
    { f: 2000, dur: 16, s: (f) => D_(f, 2000, [-0.2, 1.8, 8.6], [0.4, 2.7, -3.2], 0.002, { fov: 50, roll: -0.03 }) },          // "ngamuk"
  ],
  17: [
    { f: 2035, s: (f) => D_(f, 2035, [-3.2, 4.2, 13.5], [0.2, 2.2, -6], 0.0016, { fov: 50, roll: 0.02 }) },
    { f: 2052, dur: 34, s: (f) => D_(f, 2052, [-0.9, 1.8, 10.8], [0.2, 2.45, -4], 0.002, { fov: 50 }) },
  ],
  18: [
    { f: 2102, s: (f) => D_(f, 2102, [-0.8, 1.9, 9.8], [0.0, 2.2, -3], 0.0018, { fov: 50, roll: 0.02 }) },
    { f: 2174, dur: 16, s: (f) => D_(f, 2174, [-1.4, 1.5, 7.6], [-0.5, 1.8, -1], 0.0018, { fov: 48, roll: -0.03 }) },            // "mati sekali tembak"
  ],
  19: [
    { f: 2214, s: (f) => D_(f, 2214, [-0.7, 2.6, 9.6], [-0.05, 2.5, -2], 0.0018, { fov: 48, roll: -0.02 }) },
    { f: 2258, dur: 18, s: (f) => D_(f, 2258, [-0.6, 1.9, 10.2], [0.25, 2.45, -4], 0.0018, { fov: 50, roll: 0.02 }) },     // "kebal"
  ],
  20: [
    { f: 2292, s: (f) => D_(f, 2292, [-1.0, 1.5, 8.6], [-0.2, 1.6, -0.6], 0.0018, { fov: 48, roll: 0.03 }) },
    { f: 2336, dur: 16, s: (f) => D_(f, 2336, [-1.4, 1.7, 8.6], [-0.5, 2.35, -2.6], 0.0018, { fov: 48, roll: -0.03 }) },    // "baru Attack Drone"
    { f: 2374, dur: 14, s: (f) => D_(f, 2374, [-0.8, 1.8, 9.8], [0.3, 2.45, -4], 0.002, { fov: 50, roll: 0.02 }) },          // "bosnya"
  ],
  21: [{ f: 2412, s: (f) => D_(f, 2412, [-1.2, 1.7, 7.8], [-0.35, 1.5, -0.4], 0.002, { fov: 48, roll: 0.02 }) }],
  22: [
    { f: 2490, s: (f) => D_(f, 2490, [-0.1, 1.9, 10.2], [0.4, 2.9, -4.4], 0.002, { fov: 50, roll: -0.02 }) },
    { f: 2530, dur: 16, s: (f) => D_(f, 2530, [-0.2, 2.6, 11.4], [0.1, 2.3, -2], 0.0014, { fov: 50, roll: 0.02 }) },           // "laser raksasa"
    { f: 2584, dur: 24, s: (f) => D_(f, 2584, [0, 2.1, 10.0], [0, 1.95, -0.8], 0.001, { fov: 48 }) },                          // "dibagi ke semua"
  ],
  23: [
    { f: 2709, s: (f) => D_(f, 2709, [0, 1.9, 9.0], [0, 2.28, -1.2], 0.0009, { fov: 48 }) },
    { f: 2800, cut: true, s: (f) => D_(f, 2800, [0.3, 2.1, 7.8], [0, 2.05, -1.2], 0.002, { fov: 48, roll: 0.03 }, 0.005) },
  ],
  24: [
    { f: 2847, s: (f) => D_(f, 2847, [0.1, 1.7, 7.7], [-0.62, 2.05, 0.1], 0.0018, { fov: 42, roll: -0.02 }) },
    { f: 2912, cut: true, s: (f) => D_(f, 2912, [0.5, 1.8, 9.6], [0.1, 1.75, -0.2], 0.0016, { fov: 42, roll: 0.02 }) },   // "ke semua monster"
    { f: 2952, dur: 14, s: (f) => D_(f, 2952, [-0.6, 1.6, 5.4], [-0.95, 1.6, 0.2], 0.0018, { fov: 42, roll: -0.03 }) },     // "Gila, kan?!"
  ],
  25: [
    { f: 2982, s: (f) => D_(f, 2982, [-0.08, 1.5, 11.2], [-0.08, 1.95, 0.8], 0.0016, { fov: 50, roll: 0.02 }) },
    { f: 3064, dur: 34, s: (f) => D_(f, 3064, [0, 1.9, 11.8], [0, 3.1, -7.5], 0.002, { fov: 52 }) },                            // "Ultra Tyndarius"
  ],
  26: [
    { f: 3125, s: (f) => D_(f, 3125, [0, 2.0, 11.0], [0, 2.9, -7.0], 0.0014, { fov: 52, roll: -0.02 }) },
    { f: 3192, dur: 30, s: (f) => D_(f, 3192, [-0.1, 1.8, 10.8], [-0.1, 3.0, -7.0], 0.001, { fov: 54, roll: 0.02 }) },         // "makin lama orb-nya hidup"
  ],
  27: [{ f: 3308, s: (f) => D_(f, 3308, [0, 1.6, 10.4], [0, 2.1, 1.0], 0.0016, { fov: 50 }, 0.003) }],
  28: [
    { f: 3368, s: (f) => D_(f, 3368, [-0.5, 1.7, 8.4], [-0.1, 2.0, -0.5], 0.0016, { fov: 50, roll: 0.02 }) },
    { f: 3404, dur: 20, s: (f) => D_(f, 3404, [0.3, 1.8, 10.6], [0, 3.0, -7.5], 0.002, { fov: 52, roll: -0.02 }) },              // "taunt Tyndarius"
  ],
  29: [{ f: 3456, s: (f) => D_(f, 3456, [-0.7, 1.9, 9.8], [-1.75, 2.6, -5.6], 0.0018, { fov: 50, roll: -0.03 }) }],
  30: [
    { f: 3536, s: (f) => D_(f, 3536, [0.7, 1.9, 9.8], [1.75, 2.6, -5.6], 0.0018, { fov: 50, roll: 0.03 }) },
    { f: 3606, cut: true, s: (f) => D_(f, 3606, [0.6, 1.5, 6.4], [0.75, 1.8, 0.9], 0.0014, { fov: 46, roll: -0.02 }) },         // "Di sini, Chaos Avenger"
    { f: 3672, dur: 24, s: (f) => D_(f, 3672, [0.5, 1.9, 9.4], [1.6, 2.6, -5.6], 0.0018, { fov: 50, roll: 0.03 }) },            // "taunt bawaan"
  ],
  31: [
    { f: 3722, s: (f) => D_(f, 3722, [-0.1, 1.5, 6.6], [0.0, 1.8, 1.2], 0.0012, { fov: 44, roll: 0.02 }) },
    { f: 3780, dur: 22, s: (f) => D_(f, 3780, [0, 1.9, 10.4], [0, 2.4, -3.0], 0.002, { fov: 52, roll: -0.01 }) },               // "Cukup buff tim"
  ],
  32: [
    { f: 3849, s: (f) => D_(f, 3849, [0, 1.9, 11.0], [0, 2.9, -7], 0.0014, { fov: 52 }) },
    { f: 3876, dur: 14, s: (f) => D_(f, 3876, [-0.4, 1.9, 10.8], [-0.7, 2.8, -6], 0.0014, { fov: 51, roll: -0.03 }) },
    { f: 3902, dur: 14, s: (f) => D_(f, 3902, [0.4, 1.9, 10.8], [0.7, 2.8, -6], 0.0014, { fov: 51, roll: 0.03 }) },
    { f: 3926, dur: 12, s: (f) => D_(f, 3926, [0, 1.8, 10.8], [0, 3.1, -7.5], 0.002, { fov: 52 }) },
  ],
  33: [{ f: 3960, s: (f) => D_(f, 3960, [0.3, 2.0, 11.0], [0, 2.9, -6.5], 0.0018, { fov: 53, roll: 0.02 }) }],
  34: [
    { f: 4038, s: (f) => D_(f, 4038, [0, 2.0, 11.4], [0, 2.8, -6], 0.0006, { fov: 54, roll: -0.02 }) },
    { f: 4122, dur: 22, s: (f) => D_(f, 4122, [0, 1.8, 9.8], [0, 2.8, -6], 0.0016, { fov: 54, roll: 0.02 }) },                 // "munculnya juga barengan"
  ],
  35: [{ f: 4170, s: (f) => D_(f, 4170, [-0.4, 1.9, 11.4], [0, 3.0, -7], 0.0018, { fov: 52, roll: 0.02 }) }],
  36: [
    { f: 4258, s: (f) => D_(f, 4258, [-0.4, 1.7, 7.4], [-0.05, 1.7, -0.6], 0.0016, { fov: 44 }) },
    { f: 4306, cut: true, s: (f) => D_(f, 4306, [0.2, 1.2, 5.8], [0.25, 1.75, -1.0], 0.002, { fov: 44, roll: 0.03 }, 0.005) },
  ],
  37: [
    { f: 4361, s: (f) => D_(f, 4361, [-0.3, 1.5, 5.8], [0, 1.5, 0.4], 0.0012, { fov: 42, roll: -0.02 }) },
    { f: 4432, dur: 24, s: (f) => D_(f, 4432, [0.2, 1.5, 7.4], [0, 1.9, 0.4], 0.0011, { fov: 44, roll: 0.015 }) },
  ],
  38: [
    { f: 4573, s: (f) => D_(f, 4573, [0.2, 1.7, 9.8], [0.05, 1.9, 0], 0.0016, { fov: 48, roll: 0.015 }) },
    { f: 4662, cut: true, s: (f) => D_(f, 4662, [0.35, 0.95, 5.8], [0.1, 1.65, 0.2], 0.002, { fov: 44, roll: -0.03 }, 0.006) }, // "Dan akun kamu"
  ],
  39: [{ f: 4754, s: (f) => D_(f, 4754, [0, 2.4, 14.4], [0, 3.35, -2], 0.002, { fov: 48 }) }],
  40: [{ f: 4857, s: (f) => D_(f, 4857, [0.0, 1.5, 6.0], [0, 1.9, 0.9], 0.002, { fov: 46, roll: 0.02 }) }],
};

// ---------------- guncangan ----------------
const KICKS: [number, number][] = [[0.45, 0.35], [1.3, 0.35], [2.1, 0.35], [2.56, 0.35], [6.34, 0.5], [8.7, 0.8], [17.46, 0.8], [20.04, 0.7], [22.22, 0.8], [30.9, 0.3], [35.7, 0.5], [39.3, 0.8], [43.6, 0.5], [44.3, 1.1],
  [50.0, 0.5], [50.4, 0.5], [50.8, 0.5], [52.44, 0.8], [55.72, 1.1], [56.98, 1.0], [60.3, 0.6], [62.24, 0.7], [67.2, 1.1], [69.08, 0.8], [73.18, 1.1], [75.62, 0.6], [77.5, 1.0], [78.82, 1.0], [79.5, 0.6], [79.92, 0.6], [82.06, 0.6],
  [84.84, 1.2], [85.3, 0.6], [85.75, 0.5], [93.33, 1.0], [97.5, 0.9], [103.2, 1.0], [114.0, 0.7], [116.66, 0.6], [118.72, 0.6], [120.93, 0.8], [123.12, 0.8], [127.32, 0.5], [129.5, 1.0], [130.4, 1.0], [131.28, 0.8], [131.62, 0.6],
  [136.72, 1.1], [137.7, 0.7], [139.4, 0.5], [139.9, 0.5], [140.3, 0.6], [140.78, 1.2], [143.55, 0.8], [146.2, 0.6], [157.18, 0.7], [161.32, 0.8]];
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
  { f: 0, cInf: 2.5 }, { f: 66, cInf: 3 }, { f: 98, cInf: 7, focus: [-1, 1.4, 0.2] }, { f: 139, cInf: 0 }, { f: 429, cInf: 2.5, focus: [0.7, 1.4, 0.4] }, { f: 516, cInf: 2 }, { f: 575, cInf: 0 }, { f: 669, cInf: 5, focus: [-0.95, 1.4, 1.0] },
  { f: 725, cInf: 2.5, focus: [0, 1.4, 0] }, { f: 814, cInf: 3 }, { f: 1143, cInf: 0 }, { f: 1412, cInf: 6, focus: [-1.4, 1.4, 0.7] }, { f: 1475, cInf: 0 }, { f: 1699, cInf: 7, focus: [-1.0, 1.3, 1.0] }, { f: 1737, cInf: 3, focus: [-1.5, 1.4, 0.9] },
  { f: 1836, cInf: 0 }, { f: 2709, cInf: 2 }, { f: 2847, cInf: 3 }, { f: 2982, cInf: 0 }, { f: 3606, cInf: 3, focus: [0.75, 1.4, 1.2] }, { f: 3672, cInf: 0 }, { f: 3722, cInf: 3, focus: [-0.4, 1.4, 1.4] }, { f: 3780, cInf: 0 },
  { f: 4258, cInf: 2.5 }, { f: 4573, cInf: 2.5 }, { f: 4754, cInf: 0 }, { f: 4857, cInf: 3, focus: [0, 1.4, 0.9] },
];
export const dofAt = (f: number) => { let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++; return DOF[i]; };
