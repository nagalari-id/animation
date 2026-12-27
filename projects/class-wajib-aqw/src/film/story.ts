// Alur cerita "6 class wajib di AQW": urutan shot, kamera, detik kejadian. Semua waktu diambil dari kata di VO (voice/words.json).
import kata from "../../voice/words.json";
import { D_, rakit, Dof, Key, V3 } from "./gerak";
import { titik, type Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

export const TOTAL = 8933;
const bersih = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
/** detik mulai kata k yang paling dekat dengan detik t (naskah penuh kata berulang seperti "skill" dan "3", jadi dicari menurut letaknya) */
export const w = (k: string, t: number): number => {
  let b = 9, r = 0; for (const x of kata as { w: string; s: number }[]) if (bersih(x.w) === k && Math.abs(x.s - t) < b) { b = Math.abs(x.s - t); r = x.s; }
  if (b > 1.2) throw new Error(`kata "${k}" di sekitar detik ${t} tidak ada`); return r;
};
// ---------------- shot: [frame mulai, tempat] ----------------
const a_ = (k: string, t: number) => Math.round((w(k, t) - 0.07) * 30);
const D: [number, Place3][] = [
  [0, "hutan"],                       // 1 capek farming
  [a_("eh", 3.2), "unulgath"],        // 2 ternyata nggak kepakai
  [a_("ini", 5.7), "takhta"],         // 3 6 class wajib + skill, combo, cara dapat
  [a_("urut", 12.4), "kota"],         // 4 tangga: gampang -> susah
  [a_("dan", 15.5), "alteon"],        // 5 yang terakhir manggil naga
  [a_("nomor", 19.2), "arcan"],       // 6 SHAMAN
  [a_("kenapa", 23.6), "hutan"],      // 7 kena 3 monster
  [a_("dan", 27.8), "hutan"],         // 8 damage 2 kali lipat
  [a_("jadi", 32.1), "hutan"],        // 9 combo farming 2-3
  [a_("lawan", 35.7), "lair"],        // 10 combo boss 5-2-3-2-3, lawan Red Dragon
  [a_("dapatnya", 44.1), "arcan"],    // 11 reputasi Arcangrove
  [a_("nomor", 50.2), "gaiazor"],     // 12 STONECRUSHER
  [a_("kenapa", 54), "udarkon"],     // 13 skill 3, lawan Ultra Darkon
  [a_("skill", 59.7), "udarkon"],    // 14 skill 4
  [a_("skill", 63.6), "udarkon"],    // 15 skill 2
  [a_("combonya", 66.1), "udarkon"], // 16 combo
  [a_("butuh", 71.9), "gaiazor"],     // 17 3 reputasi
  [a_("eh", 79.5), "gaiazor"],        // 18 eh, tunggu
  [a_("kamu", 84.35), "gaiazor"],     // 19 Infinity Titan
  [a_("nomor", 88.9), "battleoff"],   // 20 LORD OF ORDER
  [a_("skill", 92.2), "udrakath"],    // 21 skill 2
  [a_("skill", 95.4), "udrakath"],    // 22 skill 3
  [a_("skill", 99.4), "udrakath"],    // 23 skill 4
  [a_("skill", 103), "udrakath"],     // 24 skill 5
  [a_("combonya", 106.7), "udrakath"],// 25 combo
  [a_("nah", 112.9), "battleoff"],    // 26 cicil tiap hari
  [a_("syaratnya", 121.3), "battleoff"], // 27 Mirror Drakath
  [a_("nomor", 126.2), "hub"],        // 28 ARCHPALADIN
  [a_("skill", 130), "unulgath"],     // 29 skill 4
  [a_("skill", 134.4), "unulgath"],   // 30 skill 3
  [a_("skill", 137), "unulgath"],     // 31 skill 2
  [a_("skill", 139.6), "unulgath"],   // 32 skill 5
  [a_("jadi", 145.8), "unulgath"],    // 33 combo
  [a_("cara", 154.7), "udrakath"],    // 34 13 Lords of Chaos
  [a_("terus", 160), "hub"],          // 35 8 quest Artix
  [a_("nomor", 166.3), "revenant"],   // 36 LEGION REVENANT
  [a_("kenapa", 173.4), "tercess"],   // 37 kena 3 dari jauh
  [a_("skill", 178), "udage"],        // 38 skill 4
  [a_("skill", 183), "udage"],        // 39 skill 3
  [a_("dan", 187.4), "udage"],        // 40 tumpuk sampai 2 kali lipat
  [a_("combonya", 196.1), "udage"],   // 41 combo
  [a_("syaratnya", 203.5), "revenant"], // 42 syarat
  [a_("tapi", 208.3), "revenant"],    // 43 20 kali, 37 ribu
  [a_("mau", 215.2), "udage"],        // 44 Ultra Dage tiap minggu
  [a_("dalam", 218.3), "revenant"],   // 45 4 minggu
  [a_("nomor", 221.8), "takhta"],     // 46 KING'S ECHO
  [a_("kenapa", 226.8), "sepul"],     // 47 skill 2 dan 3, lawan Sepulchure
  [a_("terus", 233.3), "alteon"],     // 48 naga
  [a_("serangan", 236.2), "sepul"],   // 49 pasti crit, mana, 13 kali
  [a_("jadi", 243.1), "sepul"],       // 50 combo
  [a_("boss", 249.8), "sepul"],       // 51 skill 4 + taunt
  [a_("syaratnya", 258.4), "termina"],// 52 syarat
  [a_("terus", 265.3), "takhta"],     // 53 4 barang
  [a_("macenya", 270.5), "mace"],     // 54 mace di dinding
  [a_("armornya", 273.3), "takhta"],  // 55 50 juta gold
  [a_("tenang", 276.9), "kota"],      // 56 video farming gold
  [a_("jadi", 280.8), "takhta"],      // 57 rangkuman
  [a_("dari", 290.9), "takhta"],      // 58 kamu punya berapa
  [a_("follow", 294.7), "kota"],      // 59 follow
];
export const XFADE: Record<number, number> = { 6: 10, 12: 10, 17: 8, 20: 10, 26: 8, 28: 10, 34: 8, 36: 10, 42: 8, 46: 10, 52: 8, 57: 10 };

// ---------------- detik kejadian: gambar, teks, dan suara memakai angka yang sama ----------------
const deret = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => +(a + ((b - a) * i) / Math.max(1, n - 1)).toFixed(3));
const plus = (H: number[], g: number) => H.map((h) => +(h + g).toFixed(3));
export const KJ = {
  // pembuka
  h1: deret(0.35, 2.75, 6), h2a: [w("eh", 3.2) + 0.5, w("ternyata", 4) + 0.1], pental: w("kepakai", 4.5) + 0.12, enam: w("6", 5.9), aqw: w("aqw", 8.1), m6: deret(w("6", 5.9), w("punya", 7.4), 6),
  lSkill: w("skill", 9.9), lCombo: w("combo", 10.7), lDapat: w("dapatnya", 11.6), gampang: w("gampang", 13.5), susah: w("susah", 14.9), naga0: w("naga", 17), tonton: w("tonton", 18),
  // shaman
  sh: w("shaman", 21.2), sFarm: w("farming", 22.1), s2: w("2", 24.8), s3: w("3nya", 25.3), s3m: w("3", 26.8), d3: w("3", 28.3), d2: w("2", 29.5), lipat: w("lipat", 31.5), dua: w("2", 30.9),
  cf: [w("2", 33.6), w("3", 34.2)], ulang: w("ulang", 34.8), cb: [w("5", 37.1), w("2", 38.1), w("3", 38.6), w("2", 39.2), w("3", 39.6)], nocrit: w("crit", 40.9), makin: [w("lama", 42.7), w("makin", 43), w("sakit", 43.5)],
  gratis: w("gratis", 44.5), rep: w("reputasi", 45.8), rank10: w("10", 47.4), arcan: w("arcangrove", 49.3),
  // stonecrusher
  sc: w("stonecrusher", 51), c3: w("3nya", 55.1), cepat: w("cepat", 56.7), crit30: w("30", 58.5), c4: w("4nya", 59.9), tahan: w("tahan", 61.5), p50: w("50", 62.2), c2: w("2nya", 63.8), empuk: w("empuk", 65.3),
  cc: [w("3", 67.9), w("4", 68.4)], semua: w("semua", 70.4), butuh3: w("3", 72.2), r1: w("arcangrove", 73.9), r2: w("brightoak", 74.7), r3: w("mythsong", 75.6), dapat1: w("dapat", 78), dariSh: w("shaman", 78.5),
  tunggu: w("tunggu", 79.9), ac: w("ac", 81.1), member: w("member", 81.7), dolar: w("10", 82.7), cek: w("cek", 83.5), titan: w("infinity", 85), sama: w("sama", 86.8), perlu: w("nggak", 87.5),
  // lord of order
  loo: w("lord", 89.7), buff: w("buff", 91.4), l2: w("2", 92.4), p20: w("20", 94.4), l3: w("3", 95.5), heal: w("ngeheal", 96.3), p30: w("30", 98.3), l4: w("4", 99.6), p40: w("40", 101.7), l5: w("5", 103.2), hilang: w("hilang", 104.8), detik4: w("4", 105.8),
  cl: [w("2", 108.1), w("3", 108.6), w("4", 109.1)], simpan: w("simpan", 110.4), sakit5: w("sakit", 112.3), cicil: w("cicil", 114.5), q10: w("10", 116.7), sehari1: w("1", 118.4), telat: w("telat", 119), telat2: w("telat", 120), lv50: w("50", 122.3), mirror: w("mirror", 124), battle: w("battleoff", 125.4),
  // archpaladin
  ap: w("archpaladin", 127.1), mati: w("matinya", 129.3), a4: w("4nya", 130.3), p90: w("90", 132), tujuh: w("7", 133.6), a3: w("3nya", 134.6), aheal: w("heal", 135.4), a2: w("2nya", 137.2), lemah: w("lemah", 138.9), a5: w("5nya", 139.7), sakit2: w("2", 140.4), aktif: w("aktif", 142.6), lenyap: w("hilang", 145),
  ca: [w("4", 147.5), w("2", 148.4), w("2", 148.95), w("2", 149.4)], habis: w("habis", 150.7), ca5: w("5", 151.9), tipis: w("tipis", 152.9), ca3: w("3", 153.9), agak: w("susah", 156.1), lords: w("13", 158.1), q8: w("8", 160.8), artix: w("artix", 161.7), hub: w("dark", 162.9), nomem: w("member", 165.2),
  // legion revenant
  lr: w("legion", 167.2), guna: w("serbaguna", 169.1), g1: w("farming", 170), g2: w("support", 171), g3: w("solo", 171.9), k3: w("3", 175.5), jauh: w("jauh", 177.2), r4: w("4nya", 178.2), p30b: w("30", 181.7), r3s: w("3nya", 183.2), p40b: w("40", 186.3), rk10: w("10", 188.4),
  empukb: w("empuk", 190.9), penuh: w("penuh", 192.1), duakali: w("2", 194.6), bebas: w("khusus", 197.5), semuab: w("semua", 198.7), cr: [w("3", 200.9), w("4nya", 201.3)], putus: w("putus", 202.6), lv80: w("80", 204.5), evil: w("evil", 205.9), legioner: w("legioner", 207.2),
  siap2: w("siapsiap", 208.5), q20: w("20", 211.2), q37: w("37", 213.3), item: w("item", 214.4), dage: w("ultra", 216.7), minggu4: w("4", 218.5), sekali: w("sekali", 220.8),
  // king's echo
  ke: w("kings", 223.8), kuat: w("kuat", 225.5), e2: w("2nya", 227.7), empukc: w("empuk", 229.2), e3: w("3nya", 230.2), en8: w("8", 232.5), e5: w("5nya", 234), naga: w("naga", 235.5), pcrit: w("crit", 237.7), mana: w("penuh", 238.8), auto: w("auto", 239.9), x13: w("13", 241.3), sakit13: w("sakit", 242.5),
  ck: [w("2", 244.5), w("3", 245), w("2", 245.5), w("3", 245.9)], ck8: w("8", 247.3), ck5: w("5", 248.4), nyerang: w("nyerang", 250.1), e4: w("4", 250.9), tahan2: w("ketahan", 252.3), detik2: w("2", 253.3), paksa: w("dipaksa", 254.7), taunt: w("taunt", 257), scroll: w("scroll", 257.7),
  lv80b: w("80", 259.3), good: w("good", 260.7), sword: w("swordhaven", 261.9), rumb: w("rumbling", 263.6), b4: w("4", 266.1), pedang: w("pedang", 267.8), mace: w("mace", 268.4), mahkota: w("mahkota", 268.9), armor: w("armor", 269.8), dinding: w("dinding", 272.2), juta50: w("50", 274.7), gold: w("gold", 275.7), video: w("video", 279.6),
  // penutup
  t1: w("farming", 281.5), t1a: w("shaman", 282.1), t1b: w("legion", 283), t2: w("support", 284.3), t2a: w("stonecrusher", 285), t2b: w("lord", 285.8), t3: w("nahan", 287.1), t3a: w("archpaladin", 287.9), t4: w("solo", 289), t4a: w("kings", 289.8),
  berapa: w("berapa", 292.4), tulis: w("tulis", 293.1), follow: w("follow", 294.7), funky: w("aqw", 295.1), salah: w("salah", 296.6),
  // pukulan (gambar + suara)
  hShaman: [] as number[], hTeam: [] as number[],
};
/** pukulan tambahan per bagian */
export const HIT = {
  s7: [KJ.s2 + 0.1, KJ.s3 + 0.15, KJ.s3m + 0.05], s9: [KJ.cf[0] + 0.05, KJ.cf[1] + 0.05, KJ.ulang + 0.1, KJ.ulang + 0.45], s10: plus(KJ.cb.slice(1), 0.05), s10b: deret(w("serangan", 41.6), KJ.makin[2] + 0.1, 5),
  t13: deret(w("lebih", 57.4), KJ.crit30 + 0.85, 6), t16: deret(KJ.semua, w("siap", 71.5), 6), t23: deret(w("damage", 100.2), KJ.p40 + 1.0, 6), a31: deret(KJ.a2 + 0.1, KJ.lemah, 4), a33: plus(KJ.ca.slice(1), 0.05), r37: [KJ.k3 + 0.05, w("sekaligus", 176.1) + 0.1, KJ.jauh + 0.05],
  r40: deret(w("serangan", 189.1), KJ.penuh, 12), r41: deret(KJ.semuab, w("siap", 199.5) + 0.2, 6), k50: plus(KJ.ck, 0.05), d44: deret(KJ.dage, w("minggu", 217.6) + 0.2, 5),
};
// ---------------- letak ----------------
/** boss di belakang tim, boss di kanan (satu lawan satu), orang di kiri depan, tim berempat */
export const BB: V3 = [0.3, 0.2, -2.6], BR: V3 = [1.15, 0, -1.7], KI: V3 = [-1.15, 0, 0.7], BN: V3 = [1.42, 0, -1.3];
export const P4: V3[] = [[-1.5, 0, 0.2], [-0.52, 0, 1.0], [0.52, 0, 1.0], [1.5, 0, 0.2]];
/** panggung dua tingkat: depan Shaman, StoneCrusher, Lord of Order; belakang ArchPaladin, Legion Revenant, King's Echo */
export const P6: Record<string, V3> = { sh: [-1.42, 0, 1.0], sc: [0, 0, 1.15], loo: [1.42, 0, 1.0], ap: [-1.42, 1.62, -0.7], lr: [0, 1.62, -0.6], ke: [1.42, 1.62, -0.7] };
/** tangga dari gampang ke susah */
export const TG = (i: number): V3 => [-1.8 + 0.72 * i, 0.42 * i, 1.1 - 0.3 * i];

// ---------------- kamera ----------------
type O = { cut?: boolean; dur?: number; laju?: number; fov?: number; roll?: number; h?: number };
/** satu titik kamera: mulai di detik t, dari posisi p memandang l, maju pelan */
const k_ = (t: number, p: V3, l: V3, roll = 0, o: O = {}): Key => { const f = Math.round(t * 30); return { f, cut: o.cut, dur: o.dur, s: (x) => D_(x, f, p, l, o.laju ?? 0.0014, { fov: o.fov ?? 42, roll }, o.h ?? 0) }; };
const A = (id: number) => D[id - 1][0] / 30, C: O = { cut: true }, G = (dur: number): O => ({ dur });
const TIM = (t: number, roll = 0, o: O = {}, z = 10.4): Key => k_(t, [0, 2.05, z], [0, 1.95, 0], roll, o);
const DEKAT = (t: number, x: number, roll = 0, o: O = {}, z = 6.2): Key => k_(t, [x * 0.6, 1.75, z], [x, 1.72, 0.6], roll, o);
/** letak x gada di dinding kamar istana */
const MC = titik("mace", 950, 128)[0];
/** kartu nama class: dari jauh lalu mendekat saat namanya disebut */
const NAMA = (id: number, k: number, x = 0): Key[] => [k_(A(id), [x + 0.3, 1.5, 9.4], [x, 1.95, 0], 0.03, { laju: 0.0024 }), k_(k - 0.12, [x, 1.95, 7.7], [x, 2.05, 0.3], -0.02, { dur: 9, laju: 0.002 })];
const CAMS: Record<number, Key[]> = {
  1: [k_(0, [0.1, 1.9, 8.8], [0.05, 1.85, 0], 0.025, { laju: 0.0024, h: 0.006 }), k_(w("capekcapek", 2.1) - 0.1, [-0.6, 1.7, 5.9], [-0.85, 1.72, 0.6], -0.03, { cut: true, laju: 0.003 })],
  2: [k_(A(2), [-0.3, 1.8, 9.6], [0.05, 1.95, 0], -0.02, { laju: 0.002 }), k_(KJ.pental, [-0.4, 1.6, 7.6], [-0.35, 1.7, 0.3], 0.03, { dur: 9, laju: 0.002 })],
  3: [k_(A(3), [0, 2.4, 12.6], [0, 2.3, 0], 0.01, { laju: 0.0018 }), k_(w("lengkap", 9.45), [0.25, 2.3, 11.4], [0, 2.3, 0], -0.02, { cut: true, laju: 0.0018 })],
  4: [k_(A(4), [-0.9, 2.0, 9.2], [-0.8, 2.3, 0.4], 0.02), k_(w("sampai", 14), [0.2, 2.7, 11.6], [0.05, 2.55, 0], -0.015, G(16))],
  5: [k_(A(5), [-0.3, 1.5, 7.6], [-0.4, 2.0, 0.4], 0.03, { laju: 0.0026 }), k_(KJ.naga0 - 0.12, [0, 1.9, 10.6], [0.1, 2.25, 0], -0.03, { dur: 7, laju: 0.002 }), k_(KJ.tonton - 0.05, [-0.5, 1.8, 7.4], [-0.45, 2.0, 0.4], 0.02, { dur: 12 })],
  6: NAMA(6, KJ.sh), 7: [k_(A(7), [0.2, 1.9, 9.6], [0.1, 1.85, 0], -0.02), k_(KJ.s3m - 0.15, [0.25, 1.85, 8.9], [0.2, 1.85, 0], 0.02, G(9))],
  8: [k_(A(8), [-0.1, 1.9, 9.4], [0.05, 1.85, 0], 0.02), k_(KJ.dua - 0.3, [0.3, 1.85, 8.8], [0.2, 1.85, 0], -0.03, { dur: 8, laju: 0.0024 })],
  9: [k_(A(9), [0.1, 1.95, 9.8], [0.05, 1.95, 0], -0.015)],
  10: [k_(A(10), [0.5, 1.95, 11.3], [0.62, 2.1, 0], 0.015, { laju: 0.002 }), k_(KJ.cb[0] - 0.25, [-0.2, 1.8, 9.9], [0.12, 2.0, 0], -0.02, G(14)), k_(w("bossnya", 40.2) - 0.1, [0.1, 1.8, 9.0], [0.12, 1.95, -0.2], 0.03, C), k_(w("serangan", 41.6), [0, 1.95, 9.7], [0.15, 2.0, 0], -0.02, { cut: true, laju: 0.002 })],
  11: [k_(A(11), [0.1, 1.8, 8.8], [0, 1.85, 0], -0.02), k_(KJ.rep, [0, 1.85, 8.2], [0, 1.9, 0], 0.015, G(16)), k_(w("ambil", 48.1), [0.1, 1.8, 7.6], [0.1, 1.85, 0.2], -0.015, G(16))],
  12: NAMA(12, KJ.sc), 13: [TIM(A(13), 0.02), TIM(KJ.cepat - 0.1, -0.02, G(12), 9.6)], 14: [TIM(A(14), -0.015, {}, 10.6), TIM(KJ.p50 - 0.1, 0.02, G(10), 9.6)], 15: [k_(A(15), [0.6, 1.7, 9.0], [0.35, 2.15, -0.8], -0.03, { laju: 0.002 })],
  16: [TIM(A(16), 0.015, {}, 10.0), TIM(w("habis", 69.3), -0.015, { cut: true, laju: 0.002 }, 10.6)],
  17: [k_(A(17), [0.1, 1.85, 9.0], [0, 1.95, 0], 0.015), k_(w("nah", 76.3), [-0.1, 1.8, 7.8], [0, 1.85, 0], -0.015, C)],
  18: [DEKAT(A(18), -0.05, 0.04, { laju: 0.003, h: 0.006 }, 5.6), k_(w("pernah", 80.7), [0.1, 1.85, 8.2], [0, 1.95, 0], -0.015, C), k_(KJ.cek - 0.05, [0, 1.8, 7.0], [0, 1.9, 0], 0.02, G(9))],
  19: [k_(A(19), [-0.4, 1.8, 9.2], [0.1, 1.95, 0], -0.02), k_(KJ.titan - 0.12, [0.5, 1.8, 8.0], [0.35, 1.95, 0.2], 0.02, G(9)), k_(w("skillnya", 86.4), [0, 1.85, 8.4], [0, 1.9, 0.2], -0.01, G(14))],
  20: NAMA(20, KJ.loo), 21: [TIM(A(21), 0.02)], 22: [TIM(A(22), -0.02, {}, 10.0)], 23: [TIM(A(23), 0.02, { laju: 0.002 })], 24: [k_(A(24), [-0.4, 1.8, 9.6], [0.1, 2.0, 0], -0.03, { laju: 0.0024 }), TIM(KJ.hilang - 0.1, 0.02, G(8), 9.4)],
  25: [TIM(A(25), 0.015, {}, 10.2), k_(w("skill", 109.7) - 0.05, [-0.4, 1.7, 7.4], [-0.3, 1.9, 0.6], -0.02, C), TIM(w("serangan", 111.1), 0.02, G(12), 10.2)],
  26: [k_(A(26), [0.1, 1.85, 8.6], [0, 1.95, 0], -0.015), k_(w("questnya", 116), [0, 1.85, 8.2], [0, 1.95, 0], 0.01, G(16)), k_(KJ.telat - 0.05, [-0.1, 1.8, 7.0], [-0.05, 1.85, 0.4], -0.02, C)],
  27: [k_(A(27), [-0.1, 1.85, 9.0], [0, 1.95, 0], 0.015), k_(KJ.mirror - 0.1, [0.4, 1.8, 7.8], [0.25, 1.9, 0], -0.015, G(12))],
  28: NAMA(28, KJ.ap), 29: [k_(A(29), [-0.3, 1.8, 10.0], [0.1, 2.0, 0], 0.02, { laju: 0.002 }), TIM(KJ.p90 - 0.15, -0.015, G(9), 9.8)], 30: [TIM(A(30), 0.015, {}, 9.8)], 31: [k_(A(31), [0.6, 1.8, 8.8], [0.4, 2.1, -0.6], -0.03, { laju: 0.002 })],
  32: [k_(A(32), [-0.4, 1.75, 9.0], [0.15, 1.95, 0], 0.02, { laju: 0.002 }), k_(w("tapi", 143.3), [-0.5, 1.75, 7.4], [-0.45, 1.85, 0.5], -0.02, C)],
  33: [k_(A(33), [-0.2, 1.9, 9.8], [0.1, 2.0, 0], -0.015), k_(w("skill", 150) - 0.05, [-0.4, 1.8, 8.6], [0, 1.95, 0.2], 0.02, C), TIM(w("darah", 152.5) - 0.05, -0.015, C, 9.8)],
  34: [k_(A(34), [-0.8, 1.8, 7.4], [-0.95, 1.9, 0.4], 0.015), k_(w("tamatin", 157.2), [-0.3, 1.8, 10.0], [0.15, 2.0, 0], -0.02, { cut: true, laju: 0.002 })],
  35: [k_(A(35), [0.1, 1.85, 9.2], [0, 1.95, 0], 0.015), k_(KJ.artix - 0.1, [0.2, 1.85, 8.8], [0.1, 1.95, 0], -0.015, G(12)), k_(w("tapi", 164.1), [-0.1, 1.85, 8.4], [0, 1.95, 0], 0.02, C)],
  36: [...NAMA(36, KJ.lr), k_(KJ.g1 - 0.1, [0.1, 1.85, 8.2], [0, 2.0, 0.2], 0.015, G(10))], 37: [k_(A(37), [-0.2, 1.9, 9.8], [0.1, 1.95, 0], -0.02, { laju: 0.002 }), k_(KJ.k3 - 0.1, [0.2, 1.9, 9.2], [0.15, 1.95, 0], 0.02, G(9))],
  38: [TIM(A(38), 0.02), TIM(KJ.p30b - 0.1, -0.015, G(9), 9.6)], 39: [k_(A(39), [-0.3, 1.8, 9.4], [0.1, 1.95, 0], -0.02), k_(w("berkurang", 185.3), [-0.5, 1.8, 7.8], [-0.35, 1.9, 0.4], 0.02, G(12))],
  40: [k_(A(40), [0.2, 1.9, 9.8], [0.1, 2.0, 0], 0.015), k_(w("kalau", 191.6), [0.6, 1.75, 8.6], [0.35, 2.05, -0.5], -0.02, G(14)), k_(KJ.duakali - 0.12, [0.2, 1.95, 10.0], [0.1, 2.05, 0], 0.03, { cut: true, laju: 0.0024 })],
  41: [k_(A(41), [-0.2, 1.9, 9.4], [0.1, 1.95, 0], -0.015), k_(w("yang", 200.1), [-0.4, 1.8, 7.8], [-0.2, 1.95, 0.4], 0.02, C)],
  42: [k_(A(42), [0.1, 1.85, 8.8], [0, 1.95, 0], 0.015), k_(KJ.legioner - 0.15, [0, 1.8, 7.6], [0, 1.9, 0.2], -0.015, G(12))], 43: [k_(A(43), [0, 1.85, 8.2], [0, 1.95, 0], -0.02), k_(w("totalnya", 212.6), [0.1, 2.0, 9.6], [0, 2.1, 0], 0.015, G(14))],
  44: [k_(A(44), [-0.3, 1.8, 9.8], [0.15, 2.0, 0], 0.02, { laju: 0.0022 })], 45: [k_(A(45), [0.1, 1.85, 8.6], [0, 1.95, 0], -0.015)],
  46: [...NAMA(46, KJ.ke), k_(w("ini", 224.8), [0.1, 1.5, 7.2], [0, 2.1, 0.4], 0.02, G(10))],
  47: [k_(A(47), [-0.3, 1.85, 9.8], [0.1, 2.0, 0], 0.02), k_(w("skill", 230), [-0.85, 1.85, 7.8], [-0.95, 2.1, 0.4], -0.02, C)], 48: [k_(A(48), [-0.85, 1.7, 7.6], [-0.9, 2.15, 0.5], 0.03, { laju: 0.0026 }), k_(KJ.naga - 0.55, [0, 1.8, 10.8], [0.05, 2.3, 0], -0.03, { dur: 8, laju: 0.002 })],
  49: [k_(A(49), [0, 2.0, 10.6], [0, 2.2, 0], 0.02, { laju: 0.002 }), k_(w("mana", 238.2), [-0.5, 1.85, 7.4], [-0.55, 2.0, 0.5], -0.02, C), k_(w("dan", 239.8), [-0.2, 1.9, 9.2], [0.1, 2.05, 0], 0.02, { cut: true, laju: 0.002 })],
  50: [k_(A(50), [-0.2, 1.9, 9.8], [0, 2.05, 0], -0.015), k_(w("terus", 248), [0, 2.0, 10.8], [0, 2.2, 0], 0.02, { cut: true, laju: 0.002 })],
  51: [k_(A(51), [-0.3, 1.85, 9.6], [0.1, 2.0, 0], -0.02), k_(KJ.e4 - 0.1, [-0.25, 1.85, 8.9], [-0.1, 2.0, 0.2], 0.02, G(9)), k_(w("dan", 254.1), [0.1, 1.9, 9.8], [0.1, 2.05, 0], -0.015, G(14)), k_(w("jadi", 256.2), [-0.25, 1.85, 8.6], [-0.1, 2.0, 0.2], 0.02, C)],
  52: [k_(A(52), [0.1, 1.9, 9.2], [0, 2.0, 0], 0.015), k_(w("dan", 262.8), [0.3, 1.85, 8.0], [0.15, 1.95, 0], -0.015, G(14))], 53: [k_(A(53), [0, 1.95, 9.8], [0, 2.1, 0], -0.01), k_(KJ.pedang - 0.1, [0, 2.0, 9.0], [0, 2.15, 0], 0.01, G(12))],
  54: [k_(A(54), [MC - 1.7, 1.9, 8.6], [MC - 1.6, 2.0, 0], 0.02), k_(KJ.dinding - 0.4, [MC - 1.35, 1.95, 8.2], [MC - 1.0, 2.2, 0], -0.015, G(14))], 55: [k_(A(55), [0, 1.9, 8.4], [0, 2.0, 0], -0.02), k_(KJ.juta50 - 0.1, [0, 2.0, 9.8], [0, 2.1, 0], 0.02, { dur: 10, laju: 0.0022 })],
  56: [k_(A(56), [-0.1, 1.9, 8.8], [0, 2.0, 0], 0.015), k_(KJ.video - 0.2, [0.4, 1.95, 7.8], [0.3, 2.05, 0], -0.015, G(12))],
  57: [k_(A(57), [0, 2.6, 13.4], [0, 2.85, 0], -0.01, { laju: 0.0008 })], 58: [k_(A(58), [0.2, 2.5, 12.6], [0, 2.5, 0], 0.015, { laju: 0.0016 }), k_(KJ.tulis - 0.05, [0, 2.4, 11.6], [0, 2.45, 0], -0.02, G(10))], 59: [k_(A(59), [0, 2.5, 12.8], [0, 2.6, 0], 0.015, { laju: 0.002 })],
};

// ---------------- kilat putih dan guncangan kamera ----------------
export const FLASHES: number[] = [KJ.naga0, KJ.naga].map((x) => Math.round(x * 30));
const P_ = (H: number[], g: number): [number, number][] => H.map((h) => [h, g]);
export const KICKS: [number, number][] = ([...P_(KJ.h1, 0.4), ...P_(KJ.h2a, 0.4), [KJ.pental, 1.6], ...P_(KJ.m6, 0.35), [KJ.aqw, 0.8], [KJ.lSkill, 0.4], [KJ.lCombo, 0.4], [KJ.lDapat, 0.4], [KJ.gampang, 0.4], [KJ.susah, 0.5], [KJ.naga0, 2],
  ...P_([KJ.sh, KJ.sc, KJ.loo, KJ.ap, KJ.lr, KJ.ke], 1.1), ...P_(HIT.s7, 0.8), [KJ.dua, 1.4], [KJ.d2, 0.6], ...P_(HIT.s9, 0.8), [KJ.cb[0], 0.8], ...P_(HIT.s10, 0.7), ...P_(HIT.s10b, 0.9), [KJ.rank10, 0.8], [KJ.arcan, 0.5],
  [KJ.c3, 0.7], [KJ.crit30, 0.8], ...P_(HIT.t13, 0.35), [KJ.c4, 0.7], [KJ.p50, 1], [KJ.c2, 0.9], [KJ.empuk, 0.5], ...P_(KJ.cc, 0.7), ...P_(HIT.t16, 0.6), [KJ.r1, 0.4], [KJ.r2, 0.4], [KJ.r3, 0.4], [KJ.dapat1, 0.5], [KJ.tunggu, 0.9], [KJ.dolar, 0.6], [KJ.titan, 1.1],
  [KJ.l2, 0.6], [KJ.p20, 0.7], [KJ.l3, 0.6], [KJ.p30, 0.7], [KJ.l4, 0.6], ...P_(HIT.t23, 0.5), [KJ.p40, 0.8], [KJ.l5, 0.7], [KJ.hilang, 1.2], ...P_(KJ.cl, 0.6), [KJ.sakit5, 1.3], [KJ.cicil, 0.5], [KJ.q10, 0.5], [KJ.sehari1, 0.5], [KJ.telat, 0.5], [KJ.lv50, 0.5], [KJ.mirror, 0.7],
  [KJ.a4, 0.7], [KJ.p90, 1.2], [KJ.aheal, 0.6], ...P_(HIT.a31, 0.6), [KJ.sakit2, 1.5], [KJ.lenyap, 0.7], [KJ.ca[0], 0.7], ...P_(HIT.a33, 0.7), [KJ.ca5, 1.4], [KJ.ca3, 0.6], [KJ.lords, 0.8], [KJ.q8, 0.6], [KJ.artix, 0.6],
  [KJ.g1, 0.4], [KJ.g2, 0.4], [KJ.g3, 0.4], ...P_(HIT.r37, 0.9), [KJ.r4, 0.7], [KJ.p30b, 0.7], [KJ.r3s, 0.7], [KJ.p40b, 0.9], ...P_(HIT.r40, 0.35), [KJ.duakali, 1.6], ...P_(HIT.r41, 0.5), ...P_(KJ.cr, 0.6), [KJ.lv80, 0.4], [KJ.evil, 0.4], [KJ.legioner, 0.6], [KJ.q20, 0.7], [KJ.q37, 0.9], ...P_(HIT.d44, 0.7), [KJ.sekali, 0.7],
  [KJ.kuat, 0.8], [KJ.e2, 0.9], [KJ.e3, 0.7], [KJ.en8, 0.8], [KJ.naga, 2.2], [KJ.pcrit, 1.8], [KJ.mana, 0.5], [KJ.x13, 1.6], ...P_(HIT.k50, 0.7), [KJ.ck5, 1.8], [KJ.e4, 0.8], [KJ.tahan2, 1.1], [KJ.paksa, 0.7], [KJ.taunt, 0.6], [KJ.lv80b, 0.4], [KJ.good, 0.4], [KJ.sword, 0.4], [KJ.rumb, 0.4],
  ...P_([KJ.pedang, KJ.mace, KJ.mahkota, KJ.armor], 0.6), [KJ.dinding, 0.6], [KJ.juta50, 1.1], [KJ.video, 0.6], ...P_([KJ.t1a, KJ.t1b, KJ.t2a, KJ.t2b, KJ.t3a, KJ.t4a], 0.4), [KJ.berapa, 0.6], [KJ.tulis, 0.6], [KJ.funky, 0.8]] as [number, number][]).sort((x, y) => x[0] - y[0]);

// ---------------- lensa: latar sedikit kabur supaya tokoh menonjol; tajam kalau boss di belakang harus terbaca ----------------
const TAJAM = new Set([2, 5, 10, 13, 14, 15, 16, 21, 22, 23, 24, 25, 29, 30, 31, 32, 33, 34, 38, 39, 40, 41, 44, 47, 48, 49, 50, 51, 53, 54]);
const DOF: Dof[] = D.map(([f], i) => ({ f, cInf: TAJAM.has(i + 1) ? 0 : 1.8 }));
export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
/** untuk node scripts/cek_cerita.mjs <frame>: posisi tokoh utama di layar */
export const CEK: Record<number, Record<string, [V3, number]>> = Object.fromEntries(D.map((_, i) => [i + 1, { pemain: [KI, 2.05] as [V3, number], boss: [BR, 3.8] as [V3, number] }]));
