// Alur cerita "Cara Mengalahkan Ultra Nulgath": urutan shot, kamera, detik kejadian. Semua waktu diambil dari kata di VO (voice/words.json).
import kata from "../../voice/words.json";
import { D_, rakit, Dof, Key, V3 } from "./gerak";
import type { Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

export const TOTAL = 9166;
const bersih = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
/** detik mulai kata k yang paling dekat dengan detik t */
export const w = (k: string, t: number): number => {
  let b = 9, r = 0; for (const x of kata as { w: string; s: number }[]) if (bersih(x.w) === k && Math.abs(x.s - t) < b) { b = Math.abs(x.s - t); r = x.s; }
  if (b > 1.0) throw new Error(`kata "${k}" di sekitar detik ${t} tidak ada`); return r;
};
// ---------------- shot: [frame mulai, tempat] ----------------
const a_ = (k: string, t: number) => Math.round((w(k, t) - 0.07) * 30), U: Place3 = "unulgath";
const D: [number, Place3][] = [
  [0, U],                                 // 1 hook: jangan asal hancurin pedangnya
  [a_("setiap", 2.29), U],                // 2 pedang hancur, damage makin gede
  [a_("tapi", 6.7), U],                   // 3 dibiarin 45 detik: satu tim mati
  [a_("terus", 12.65), "citadel"],        // 4 harus gimana dong?
  [a_("tenang", 14.42), "fs_buku"],       // 5 ada polanya
  [a_("kalau", 18.53), U],                // 6 hafal = gampang ditaklukin
  [a_("nulgath", 22.62), U],              // 7 boss mingguan, 4 orang, level 80
  [a_("buat", 27.64), "kota"],            // 8 ketik join
  [a_("hadiahnya", 31.32), "citadel"],    // 9 500 ribu gold, 5 insignia
  [a_("insignia", 36.19), "tercess"],     // 10 ditukar Roentgenium, Void Highlord
  [a_("jadi", 42.28), "fs_senjata"],      // 11 sayang kalau dilewatin tiap minggu
  [a_("di", 45.98), U],                   // 12 dua musuh: Nulgath 10 juta
  [a_("kedua", 50.66), U],                // 13 Overfiend Blade 1 juta
  [a_("tapi", 54.69), U],                 // 14 ancaman terbesar: kontrak
  [a_("setiap", 59.21), U],               // 15 tiap 7 detik ke semua pemain
  [a_("efeknya", 63.12), "fs_tangga"],    // 16 nempel 10 detik, numpuk
  [a_("kena", 66.19), "refuge"],          // 17 satu kali
  [a_("kena", 69.09), "refuge"],          // 18 dua kali
  [a_("kena", 72.13), "refuge"],          // 19 tiga kali
  [a_("biasanya", 77.54), U],             // 20 akhir permainan
  [a_("nah", 80.45), "fs_buku"],          // 21 taunt berperan
  [a_("taunt", 83.03), U],                // 22 maksa boss ngincar kamu
  [a_("caranya", 87.8), U],               // 23 Scroll of Enrage
  [a_("belum", 90.47), "spell"],          // 24 bikin di Spellcraft
  [a_("kalau", 94.13), U],                // 25 kontraknya cuma ke yang taunt
  [a_("tiga", 98.97), U],                 // 26 tiga lainnya aman
  [a_("tapi", 101.12), "refuge"],         // 27 kenapa harus dua orang?
  [a_("karena", 104.35), "fs_buku"],      // 28 tiap 7 detik vs 10 detik
  [a_("artinya", 109.61), U],             // 29 satu orang terus: numpuk
  [a_("makanya", 115.95), U],             // 30 gantian
  [a_("sekarang", 119.3), "fs_senjata"],  // 31 komposisi tim
  [a_("untuk", 122.02), "fs_senjata"],    // 32 Legion Revenant
  [a_("taunt", 124.94), "fs_senjata"],    // 33 Lord of Order
  [a_("2", 127.45), "fs_tangga"],         // 34 dua slot damage dealer
  [a_("kalau", 129.85), "tercess"],       // 35 gratis: 2 Dragon of Time
  [a_("tapi", 132.97), "refuge"],         // 36 kencang: Verus DoomKnight + Chrono ShadowSlayer
  [a_("untuk", 137.86), "fs_senjata"],    // 37 papan lengkap, screenshot
  [a_("oke", 144.8), U],                  // 38 mulai
  [a_("pertama", 146.86), U],             // 39 serang Nulgath, bukan pedangnya
  [a_("setelah", 151.38), U],             // 40 detik ke-4 LR taunt
  [a_("selanjutnya", 154.78), U],         // 41 tunggu tulisan Behold
  [a_("begitu", 159.87), U],              // 42 LoO taunt
  [a_("sekarang", 163.79), U],            // 43 ikon tengkorak di bawah HP
  [a_("begitu", 170.67), U],              // 44 hilang, 1-2 detik, LR lagi
  [a_("ikonnya", 177.36), "fs_buku"],     // 45 Auras UI
  [a_("setelah", 181.56), "fs_tangga"],   // 46 ulangi pola yang sama
  [a_("tulisan", 184.04), U],             // 47 Behold, LoO
  [a_("ikon", 186.99), U],                // 48 tengkorak hilang, LR
  [a_("ingat", 189.79), "refuge"],        // 49 jangan barengan, jangan asal pencet
  [a_("kalau", 194.02), U],               // 50 salah timing: numpuk
  [a_("sekarang", 197.47), U],            // 51 mekanik pedang
  [a_("overfiend", 199.8), U],            // 52 nggak bisa di-taunt
  [a_("saat", 205.8), U],                 // 53 detik ke-40
  [a_("i", 209.06), U],                   // 54 I will shatter you to the core!
  [a_("5", 211.26), U],                   // 55 100 juta damage
  [a_("jadi", 217.96), U],                // 56 hampir nggak ada yang selamat
  [a_("tapi", 222.12), U],                // 57 konsekuensinya
  [a_("setiap", 223.5), U],               // 58 damage +50%
  [a_("efek", 228.42), U],                // 59 numpuk terus
  [a_("15", 230.17), U],                  // 60 muncul kembali
  [a_("makanya", 233.3), "citadel"],      // 61 jangan sembarangan
  [a_("cara", 237.92), "fs_buku"],        // 62 hitung tulisan Behold
  [a_("kalau", 242.75), U],               // 63 dua kali: pindah ke pedang
  [a_("hancurkan", 249.04), U],           // 64 hancurkan
  [a_("setelah", 251.28), U],             // 65 balik ke Nulgath
  [a_("tapi", 253.88), U],                // 66 damage besar: pedang diabaikan
  [a_("terus", 259.64), "citadel"],       // 67 damage pas-pasan?
  [a_("dari", 261.98), U],                // 68 satu pemain mencicil
  [a_("setelah", 268.0), U],              // 69 balik ke Nulgath
  [a_("dengan", 270.91), U],              // 70 skill area
  [a_("jadi", 277.09), "fs_buku"],        // 71 tiga hal
  [a_("behold", 279.43), U],              // 72 satu
  [a_("ikon", 282.05), U],                // 73 dua
  [a_("dan", 284.83), U],                 // 74 tiga
  [a_("kalau", 289.22), U],               // 75 dikalahkan
  [a_("follow", 294.09), "kota"],         // 76 follow
  [a_("nah", 297.74), "tercess"],         // 77 pertanyaan
  [a_("tulis", 303.42), "tercess"],       // 78 komentar
];
export const XFADE: Record<number, number> = { 7: 8, 8: 8, 12: 10, 14: 8, 21: 8, 27: 8, 31: 12, 38: 12, 45: 8, 51: 12, 61: 10, 71: 12, 76: 10 };

// ---------------- detik kejadian: gambar, teks, dan suara memakai angka yang sama ----------------
const deret = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => +(a + ((b - a) * i) / Math.max(1, n - 1)).toFixed(3));
export const KJ = {
  pecah1: w("hancur", 2.98), makin: w("makin", 4.96), lama: w("lama", 8.2), e45: w("45", 9.18), mati1: w("mati", 11.7), gimana: w("gimana", 13.38),
  pola: w("pola", 16.43), belajar: w("dipelajari", 17.52), gampang: w("gampang", 21.14), takluk: w("ditaklukin", 21.46),
  nama: w("nulgath", 22.62), minggu: w("mingguan", 23.74), org4: w("4", 25.3), lv: w("level", 26.64), ketik: w("ketik", 29.24), join: w("join", 29.56),
  gold: w("500", 33.06), i5: w("5", 34.38), ins: w("insignia", 35.18), tukar: w("ditukar", 37.34), roen: w("roentgenium", 38.3), vhl: w("void", 40.92), sayang: w("sayang", 42.62), lewat: w("dilewatin", 44.26),
  dua1: w("2", 46.68), hp10: w("10", 49.16), blade: w("overfiend", 51.97), hp1: w("1", 53.16), kontrak: w("kontrak", 57.85),
  tujuh: w("7", 59.58), semua: w("semua", 61.9), sepuluh: w("10", 64.04), numpuk: w("menumpuk", 65.28),
  k1: w("kena", 66.19), d1: w("setengah", 68.3), k2: w("kena", 69.09), d2: w("setengah", 71.34), k3: w("kena", 72.13), kaget: 73.66, d3: w("habis", 74.82), heal: w("heal", 75.86), akhir: w("akhir", 79.13),
  taunt0: w("taunt", 81.78), paksa: w("memaksa", 84.46), incar: w("mengincar", 85.24), kamu: w("kamu", 85.7), teman: w("teman", 86.56), scroll: w("scroll", 88.9), belum: w("belum", 90.47), join2: w("join", 92.62),
  t25: w("taunt", 95.24), kena25: w("mengenai", 97.3), aman: w("aman", 100.34), kenapa: w("kenapa", 101.36), dua2: w("2", 102.4), tujuh2: w("7", 106.14), sepuluh2: w("10", 108.36),
  satu29: w("1", 110.88), num29: w("menumpuk", 114.2), ganti: w("bergantian", 118.2),
  siap: w("siapkan", 120.06), komp: w("komposisi", 120.54), lr: w("legion", 123.52), loo: w("lord", 126.06), slot: w("2", 127.45), dmg: w("damage", 128.7), gratis: w("gratis", 130.3), dot: w("dragon", 131.66), kencang: w("kencang", 134.02), vdk: w("verus", 135.08), css: w("chrono", 136.24),
  papan: w("enhancement", 138.22), foto: w("screenshot", 142.94), mulai: w("mulai", 146.02), serang: w("serang", 148.66), jangan: w("jangan", 149.62), bukan: w("pedangnya", 150.28),
  e4: w("4", 151.66), lrT: w("taunt", 153.62), tulisan: w("tulisan", 156.56), behold: w("behold", 157.4), abyss: w("abyss", 158.96), looT: w("taunt", 162.92),
  hp: w("hp", 165.66), ikon: w("ikon", 167.69), aktif: w("aktif", 169.9), hilang: w("hilang", 171.72), satu2: w("12", 173.0), lrT2: w("taunt", 176.16),
  nggak: w("muncul", 177.8), auras: w("auras", 179.16), adv: w("advanced", 180.24), ulang: w("ulangi", 182.62), b47: w("behold", 184.32), t47: w("taunt", 186.18), h48: w("hilang", 187.61), t48: w("taunt", 188.92),
  bareng: w("bersamaan", 191.8), asal: w("asal", 193.12), salah: w("salah", 194.22), num50: w("menumpuk", 195.78), pdg: w("pedangnya", 199.0), tolak: w("nggak", 200.52), ke52: w("mengarah", 204.42),
  e40: w("40", 206.92), core: w("i", 209.06), core2: w("core", 210.48), e5: w("5", 211.26), seratus: w("100", 215.48), belum56: w("belum", 219.12), nggak56: w("nggak", 220.56), konsek: w("konsekuensinya", 222.8),
  pecah58: w("dihancurkan", 224.72), naik50: w("50", 227.26), terus59: w("terus", 228.96), num59: w("menumpuk", 229.34), e15: w("15", 230.17), balik60: w("muncul", 232.16), sembarang: w("sembarangan", 235.52), kapan: w("kapan", 236.88),
  hitung: w("menghitung", 240.34), b62: w("behold", 241.86), b63: w("behold", 243.26), dua63: w("2", 244.22), hp63: w("hp", 245.08), pindah: w("pindah", 247.66), hancur64: w("keluar", 250.54) - 0.12, balik65: w("langsung", 252.0),
  besar66: w("besar", 255.64), mati66: w("mati", 256.86), urus: w("nggak", 258.34), pas67: w("paspasan", 261.16), satu68: w("satu", 263.7), cicil: w("mencicil", 264.62), sisa: w("tersisa", 266.2), stgh: w("setengah", 267.3), balik69: w("kembali", 269.43),
  waktu70: w("waktunya", 271.94), area: w("area", 275.46), pecah70: w("dihancurkan", 274.08) + 1.42, tiga: w("3", 278.43),
  b72: w("behold", 279.43), t72: w("taunt", 281.22), h73: w("hilang", 282.7), t73: w("taunt", 284.0), p74: w("pedangnya", 286.58), e74: w("45", 287.92), menang: w("mudah", 292.92), kalah: w("dikalahkan", 293.24),
  follow: w("follow", 294.09), tut: w("tutorial", 295.86), nunggu: w("nunggu", 299.88), b77: w("behold", 300.5), atau: w("atau", 301.35), ganti77: w("gantian", 301.6), tulis: w("tulis", 303.42), komen: w("komentar", 304.76),
};
const A = (id: number) => D[id - 1][0] / 30, C = (id: number) => D[id][0] / 30;
export const HIT = {
  s1: [0.62, 1.12, 1.66], s2: [2.62, KJ.pecah1], s6: deret(18.75, KJ.takluk - 0.12, 8), s13: [52.35], s39: deret(KJ.serang - 0.5, KJ.jangan - 0.3, 5), s40: [151.7, 152.2], s44: deret(A(44) + 0.4, KJ.hilang + 1.6, 5), s46: deret(A(46) + 0.4, C(46) - 0.3, 3),
  s52: [w("selama", 202.6), w("tetap", 203.84), KJ.ke52, 205.1], s58: [A(58) + 0.42, KJ.pecah58 - 0.2, KJ.pecah58 + 0.28], s63: deret(KJ.pindah + 0.55, C(63) - 0.1, 3), s64: deret(A(64) + 0.18, KJ.hancur64, 6), s65: deret(KJ.balik65 + 0.2, C(65) - 0.12, 5),
  s66: deret(A(66) + 0.5, KJ.mati66, 9), s68: deret(KJ.cicil - 0.1, KJ.stgh, 7), s69: deret(KJ.balik69 + 0.15, C(69) - 0.1, 3), s70: deret(KJ.waktu70 + 0.75, KJ.pecah70, 6), s72: [], s74: deret(A(74) + 0.45, KJ.p74 + 0.3, 5), s75: deret(A(75) + 0.35, KJ.kalah, 11),
};

// ---------------- letak ----------------
/** Nulgath di kiri belakang, pedang melayang di kanan */
export const NG: V3 = [-1.0, 0, -2.4], PD: V3 = [1.55, 1.1, -2.2];
/** tim berjajar di depan boss */
export const R4: Record<string, V3> = { loo: [-1.72, 0, 0.35], lr: [-0.6, 0, 1.0], dot: [0.6, 0, 1.0], dot2: [1.72, 0, 0.35] };

// ---------------- kamera ----------------
type O = { cut?: boolean; dur?: number; laju?: number; fov?: number; h?: number };
/** titik kamera mulai detik t: dari p memandang l, maju pelan */
const k_ = (t: number, p: V3, l: V3, roll = 0, o: O = {}): Key => { const f = Math.round(t * 30); return { f, cut: o.cut, dur: o.dur, s: (x) => D_(x, f, p, l, o.laju ?? 0.0011, { fov: o.fov ?? 42, roll }, o.h ?? 0) }; };
const X: O = { cut: true }, G = (dur: number): O => ({ dur });
/** seluruh arena: boss, pedang, tim */
const LUAS = (t: number, roll = 0, o: O = {}, z = 11.0, x = 0, y = 2.25): Key => k_(t, [x * 1.5, 1.85, z], [x, y, 0], roll, o);
const BOSS = (t: number, roll = 0, o: O = {}, z = 6.6, x = -0.85, y = 2.75): Key => k_(t, [x + 0.45, 1.35, z], [x, y, -2.2], roll, { laju: 0.0018, ...o });
const PEDANG = (t: number, roll = 0, o: O = {}, z = 5.6): Key => k_(t, [1.0, 1.5, z], [1.3, 2.35, -2.0], roll, { laju: 0.0018, ...o });
const TIM = (t: number, roll = 0, o: O = {}, z = 9.6, x = 0): Key => k_(t, [x * 1.6, 1.85, z], [x, 1.95, 0], roll, o);
const DEKAT = (t: number, x: number, roll = 0, o: O = {}, z = 6.6, y = 1.8): Key => k_(t, [x * 0.6, y, z], [x, y, 0.6], roll, o);
const K = KJ;
const CAMS: Record<number, Key[]> = {
  1: [k_(0, [0.75, 1.6, 8.4], [1.0, 2.2, -1], -0.03, { laju: 0.003, h: 0.006 })],
  2: [k_(A(2), [0.9, 1.55, 7.4], [1.05, 2.25, -1.2], 0.03, { laju: 0.002 }), LUAS(3.62, -0.02, G(12), 10.8, -0.1), BOSS(K.makin - 0.12, 0.05, { cut: true, laju: 0.004, h: 0.008 }, 7.4)],
  3: [PEDANG(A(3), -0.03, {}, 6.2), LUAS(K.e45 - 0.05, 0.02, X, 11.0), TIM(K.mati1 - 0.35, -0.03, G(8), 9.8)],
  4: [DEKAT(A(4), 0, 0.03, { laju: 0.002 }, 6.4)],
  5: [TIM(A(5), 0.015, {}, 9.4), TIM(K.pola, -0.015, G(16), 8.6)],
  6: [LUAS(A(6), -0.02), LUAS(K.gampang - 0.2, 0.03, G(12), 9.8, -0.2)],
  7: [BOSS(A(7), -0.03, { laju: 0.003, h: 0.006 }, 7.2), LUAS(K.org4 - 0.25, 0.015, G(16), 11.1)],
  8: [TIM(A(8), 0.02, {}, 9.2), DEKAT(K.join - 0.3, 0.1, -0.02, G(16), 7.4)],
  9: [TIM(A(9), -0.02, {}, 9.4), TIM(K.i5 - 0.15, 0.02, G(14), 8.8)],
  10: [TIM(A(10), 0.015, {}, 9.0), TIM(K.vhl - 0.2, -0.02, G(14), 8.0, 0.2)],
  11: [DEKAT(A(11), 0.1, -0.02, {}, 8.0)],
  12: [LUAS(A(12), 0.015), BOSS(47.62, -0.03, X, 7.8)],
  13: [PEDANG(A(13), 0.03, {}, 6.8), PEDANG(K.blade - 0.1, -0.03, X, 5.6)],
  14: [LUAS(A(14), -0.02, {}, 10.4, -0.2), BOSS(K.kontrak - 0.3, 0.04, { cut: true, laju: 0.003, h: 0.006 }, 7.6)],
  15: [LUAS(A(15), 0.02, {}, 11.0), TIM(K.semua, -0.015, G(16), 10.0)],
  16: [DEKAT(A(16), 0, 0.02, {}, 7.8, 1.95), DEKAT(K.numpuk - 0.1, 0, -0.03, G(10), 6.8, 1.95)],
  17: [DEKAT(A(17), -0.2, -0.02, {}, 7.8, 2.4)],
  18: [DEKAT(A(18), -0.2, 0.025, {}, 7.6, 2.4)],
  19: [DEKAT(A(19), -0.2, -0.03, {}, 7.4, 2.4), DEKAT(K.kaget, -0.2, 0.05, G(5), 6.6, 2.3), DEKAT(K.d3 - 0.1, -0.2, -0.01, G(10), 7.5, 2.3)],
  20: [LUAS(A(20), 0.03, {}, 10.6), TIM(K.akhir - 0.1, -0.02, G(12), 9.6)],
  21: [TIM(A(21), 0.02, {}, 8.8), TIM(K.taunt0 - 0.15, -0.02, G(8), 7.8)],
  22: [LUAS(A(22), -0.015, {}, 10.6), LUAS(K.paksa, 0.02, G(18), 10.0)],
  23: [DEKAT(A(23), -0.55, 0.02, {}, 7.2, 1.95), LUAS(K.scroll + 0.55, -0.015, G(12), 10.6)],
  24: [TIM(A(24), -0.02, {}, 8.8), TIM(K.join2 - 0.3, 0.02, G(16), 8.2)],
  25: [LUAS(A(25), 0.015, {}, 10.8), LUAS(K.kena25 - 0.4, -0.02, G(14), 10.0, -0.3)],
  26: [LUAS(A(26), 0.02, {}, 10.2, 0.1), LUAS(K.aman - 0.1, -0.02, G(8), 9.6, 0.25)],
  27: [TIM(A(27), -0.02, {}, 8.8), DEKAT(K.dua2 - 0.1, 0, 0.02, G(14), 7.6)],
  28: [TIM(A(28), 0.01, { laju: 0.0006 }, 9.2)],
  29: [DEKAT(A(29), -0.5, -0.02, {}, 8.4, 2.4), DEKAT(K.num29 - 0.2, -0.5, 0.03, G(12), 7.6, 2.4)],
  30: [LUAS(A(30), 0.015, {}, 10.4), LUAS(K.ganti - 0.4, -0.015, G(16), 9.8)],
  31: [TIM(A(31), -0.02, {}, 10.2), TIM(K.komp, 0.015, G(18), 9.4)],
  32: [TIM(A(32), 0.02, {}, 9.0, -0.3), DEKAT(K.lr - 0.12, -0.85, -0.03, { dur: 10, laju: 0.0018 }, 5.9)],
  33: [TIM(A(33), -0.02, {}, 9.0, 0.3), DEKAT(K.loo - 0.12, 0.85, 0.03, { dur: 10, laju: 0.0018 }, 5.9)],
  34: [TIM(A(34), 0.02, {}, 9.0)],
  35: [TIM(A(35), -0.02, {}, 9.2), TIM(K.dot - 0.2, 0.02, G(12), 8.0)],
  36: [TIM(A(36), 0.02, {}, 9.4), DEKAT(K.vdk - 0.12, -0.8, -0.03, { dur: 9, laju: 0.0018 }, 6.1), DEKAT(K.css - 0.1, 0.8, 0.03, { dur: 9, laju: 0.0018 }, 6.1)],
  37: [TIM(A(37), 0, { laju: 0.0004 }, 9.6)],
  38: [k_(A(38), [-0.3, 1.25, 9.4], [0, 2.2, 0], 0.03, { laju: 0.0024, h: 0.005 })],
  39: [LUAS(A(39), -0.015, {}, 11.0), LUAS(K.serang - 0.3, 0.025, G(12), 10.2, -0.3), PEDANG(K.jangan - 0.07, -0.03, X, 6.6)],
  40: [LUAS(A(40), 0.02, {}, 10.6, -0.2), DEKAT(152.45, -0.6, -0.02, { dur: 12 }, 7.6, 2.05)],
  41: [LUAS(A(41), 0.015, {}, 11.0), BOSS(K.behold - 0.12, -0.05, { cut: true, laju: 0.0034, h: 0.008 }, 7.2)],
  42: [LUAS(A(42), -0.02, {}, 10.8), DEKAT(161.35, -1.1, 0.025, G(14), 8.0, 2.1)],
  43: [LUAS(A(43), 0.01, { laju: 0.0006 }, 10.4, -0.2)],
  44: [LUAS(A(44), -0.015, {}, 10.6, -0.2), DEKAT(174.4, -0.6, 0.02, G(16), 7.8, 2.05)],
  45: [TIM(A(45), 0.02, {}, 8.8), TIM(K.auras - 0.2, -0.015, G(14), 8.4)],
  46: [TIM(A(46), -0.02, {}, 9.2)],
  47: [BOSS(A(47), 0.04, { laju: 0.003 }, 7.6), LUAS(185.45, -0.02, X, 10.4, -0.2)],
  48: [LUAS(A(48), 0.02, {}, 10.4, -0.2)],
  49: [TIM(A(49), -0.02, {}, 8.8), TIM(K.bareng - 0.1, 0.03, G(8), 8.0), TIM(192.6, -0.015, G(12), 8.6)],
  50: [LUAS(A(50), 0.02, {}, 10.4, -0.3), DEKAT(K.num50 - 0.25, -1.0, -0.03, G(10), 8.2, 2.1)],
  51: [k_(A(51), [0.6, 1.2, 7.4], [1.35, 2.3, -2.0], 0.04, { laju: 0.0028, h: 0.006 })],
  52: [PEDANG(A(52), -0.03, {}, 6.8), LUAS(201.9, 0.015, X, 10.8), LUAS(K.ke52 - 0.3, -0.02, G(14), 10.0, -0.3)],
  53: [LUAS(A(53), -0.015, {}, 11.0), PEDANG(207.6, 0.03, X, 7.0)],
  54: [PEDANG(A(54), -0.05, { laju: 0.0034, h: 0.008 }, 6.0)],
  55: [LUAS(A(55), 0.02, {}, 11.0), LUAS(213.25, -0.02, G(20), 10.4), TIM(K.seratus - 0.08, 0.04, { dur: 5, laju: 0.002 }, 9.6)],
  56: [TIM(A(56), -0.02, {}, 9.8), LUAS(K.nggak56, 0.02, G(20), 10.8)],
  57: [BOSS(A(57), 0.05, { laju: 0.003, h: 0.006 }, 7.4)],
  58: [k_(A(58), [0.9, 1.6, 8.2], [1.15, 2.3, -1.6], -0.03, { laju: 0.002 }), LUAS(225.55, 0.02, G(14), 10.4, -0.2), BOSS(K.naik50 - 0.15, -0.05, { cut: true, laju: 0.004, h: 0.008 }, 7.2)],
  59: [LUAS(A(59), 0.03, { laju: 0.002 }, 10.2, -0.3)],
  60: [LUAS(A(60), -0.02, {}, 11.0), LUAS(K.balik60 - 0.35, 0.03, G(12), 10.0, 0.5)],
  61: [TIM(A(61), 0.02, {}, 9.0), DEKAT(K.kapan - 0.6, 0, -0.02, G(12), 7.4)],
  62: [TIM(A(62), -0.015, {}, 9.4), TIM(K.hitung - 0.2, 0.015, G(16), 8.8)],
  63: [BOSS(A(63), 0.03, {}, 8.0), LUAS(K.hp63 - 0.1, -0.015, X, 11.0), LUAS(K.pindah - 0.1, 0.03, G(14), 10.4, 0.5)],
  64: [k_(A(64), [0.85, 1.6, 8.8], [1.1, 2.3, -1], -0.03, { laju: 0.0026, h: 0.004 })],
  65: [LUAS(A(65), 0.02, {}, 10.8), LUAS(K.balik65, -0.025, G(12), 10.0, -0.4)],
  66: [LUAS(A(66), -0.02, {}, 10.8), LUAS(K.mati66 - 0.3, 0.03, G(8), 10.0, -0.3), PEDANG(w("pedangnya", 257.94) - 0.07, -0.02, X, 7.0)],
  67: [TIM(A(67), 0.02, {}, 8.8)],
  68: [LUAS(A(68), -0.015, {}, 11.0), k_(K.satu68 - 0.1, [0.75, 1.6, 8.0], [1.1, 2.3, -1.2], 0.025, { dur: 16 })],
  69: [LUAS(A(69), 0.02, {}, 10.8)],
  70: [LUAS(A(70), -0.02, {}, 11.0), LUAS(273.0, 0.025, G(16), 10.0, 0.4)],
  71: [TIM(A(71), 0, { laju: 0.0006 }, 9.6)],
  72: [LUAS(A(72), 0.02, {}, 10.6, -0.2)],
  73: [LUAS(A(73), -0.02, {}, 10.6, -0.2)],
  74: [LUAS(A(74), 0.02, {}, 10.0, 0.6)],
  75: [LUAS(A(75), -0.02, {}, 11.0), LUAS(K.menang - 0.5, 0.03, G(12), 10.0, -0.2)],
  76: [TIM(A(76), 0.02, {}, 9.2), DEKAT(K.tut - 0.2, 0, -0.015, G(16), 7.6)],
  77: [TIM(A(77), -0.015, {}, 9.4)],
  78: [DEKAT(A(78), 0, 0.02, { laju: 0.0018 }, 7.4)],
};
export const FLASHES: number[] = [K.mati1, K.seratus, K.kalah].map((x) => Math.round(x * 30));
const P_ = (H: number[], g: number): [number, number][] => H.map((h) => [h, g]);
export const KICKS: [number, number][] = ([...P_(HIT.s1, 0.7), [K.pecah1, 1.8], [K.makin, 1.3], [K.mati1, 2.6], ...P_(HIT.s6, 0.35), [K.takluk, 1.0], [K.nama, 1.4], [K.org4, 0.7], [K.gold, 0.6], [K.vhl, 0.7], [K.hp10, 0.8], [K.blade, 0.9], [K.kontrak, 1.2], [K.semua + 0.35, 1.0],
  [K.k1, 0.8], [K.k2, 0.9], [K.k3, 1.2], [K.kaget, 1.0], [K.akhir, 0.6], [K.taunt0, 0.6], [K.incar, 0.8], [K.kena25 + 0.3, 0.6], [K.num29, 0.9], [K.lr, 0.5], [K.loo, 0.5], [K.vdk, 0.5], [K.css, 0.5], [K.mulai, 0.8], ...P_(HIT.s39, 0.35), [K.lrT, 0.6], [K.behold, 1.8], [K.abyss, 0.9], [K.looT, 0.6], [K.lrT2, 0.6],
  [K.b47, 1.2], [K.t47, 0.5], [K.t48, 0.5], [K.bareng, 0.7], [K.num50, 1.0], [K.pdg, 0.9], [K.core, 1.6], [K.core2, 1.0], [K.seratus, 3.2], [K.konsek, 0.9], [K.pecah58, 1.6], [K.naik50, 1.4], [K.num59, 1.0], [K.balik60, 0.9], [K.b63 , 0.8], [K.dua63, 1.0], ...P_(HIT.s64, 0.4), [K.hancur64, 1.8], ...P_(HIT.s65, 0.35), ...P_(HIT.s66, 0.4), [K.mati66, 1.2],
  ...P_(HIT.s68, 0.25), ...P_(HIT.s70, 0.5), [K.pecah70, 2.0], [K.b72, 1.2], ...P_(HIT.s75, 0.4), [K.kalah, 2.2], [K.follow, 0.4]] as [number, number][]).sort((a, b) => a[0] - b[0]);
const DOF: Dof[] = D.map(([f, p], i) => ({ f, cInf: i + 1 === 28 || i + 1 === 37 || i + 1 === 71 ? 2.4 : p === U ? 1.0 : 1.4 }));
export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
export const CEK: Record<number, Record<string, [V3, number]>> = {};
