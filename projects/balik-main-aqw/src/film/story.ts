// Alur cerita "Game apa ini, jir? — kenapa balik main AQW": urutan shot, kamera, detik kejadian. Semua waktu diambil dari kata di VO (voice/words.json).
import kata from "../../voice/words.json";
import { D_, rakit, Dof, Key, V3 } from "./gerak";
import type { Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

export const TOTAL = 8775;
const bersih = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
/** detik mulai kata k yang paling dekat dengan detik t */
export const w = (k: string, t: number): number => {
  let b = 9, r = 0; for (const x of kata as { w: string; s: number }[]) if (bersih(x.w) === k && Math.abs(x.s - t) < b) { b = Math.abs(x.s - t); r = x.s; }
  if (b > 1.2) throw new Error(`kata "${k}" di sekitar detik ${t} tidak ada`); return r;
};
// ---------------- shot: [frame mulai, tempat] ----------------
const a_ = (k: string, t: number) => Math.round((w(k, t) - 0.07) * 30);
const D: [number, Place3][] = [
  [0, "udrakath"],                      // 1 hook: komentar "Game apa ini, jir?"
  [a_("ini", 1.65), "udrakath"],        // 2 13 penjahat (siluet)
  [a_("buat", 4.34), "kota"],           // 3 menyelamatkan dunia
  [a_("tapi", 6.05), "lichwar"],          // 4 makin jauh main
  [a_("makin", 7.91), "sepul"],         // 5 rahasia terbongkar
  [a_("dan", 10.07), "udrakath"],       // 6 satu kejutan: siluet ke-13
  [a_("namanya", 14.91), "kota"],       // 7 AdventureQuest Worlds alias AQW
  [a_("game", 18.87), "warnet"],        // 8 MMORPG gratis, dulu ramai di warnet
  [a_("ceritanya", 22.94), "alteon"],   // 9 masuk ke dunia Lore
  [a_("di", 25.82), "shadowfall"],      // 10 Good dan Evil
  [a_("kamu", 29.34), "shadowfall"],    // 11 pilih kubu
  [a_("tapi", 31.83), "udrakath"],      // 12 Drakath muncul
  [a_("king", 36.64), "takhta"],        // 13 King Alteon kena kutukan
  [a_("sepulchure", 40.15), "sepul"],   // 14 Sepulchure disingkirkan
  [a_("terus", 43.44), "udrakath"],     // 15 13 Chaos Lord
  [a_("tugas", 47.84), "escherion"],     // 16 kalahkan satu per satu
  [a_("satu", 50.9), "escherion"],          // 17 satu kalah
  [a_("dua", 52.02), "vath"],           // 18 dua kalah
  [Math.round(54.06 * 30), "udrakath"], // 19 sisanya tumbang sampai 12
  [a_("terus", 55.71), "udrakath"],     // 20 siapa yang ke-13
  [a_("nah", 57.54), "lobi"],           // 21 cari tahu sendiri
  [a_("aku", 61.73), "lobi"],           // 22 nggak mau spoiler
  [a_("buat", 63.07), "nostalgia"],     // 23 kenangan sendiri
  [a_("ada", 66.36), "warnet"],         // 24 dari warnet
  [a_("ada", 68.72), "warnet"],         // 25 diajak teman
  [a_("ada", 70.77), "rumah"],          // 26 iklan diklik
  [a_("dari", 74.58), "akiba"],     // 27 tempat nongkrong
  [a_("ketemu", 77.48), "kota"],        // 28 Battleon, pamer armor
  [a_("farming", 80), "tercess"],         // 29 farming berjam-jam
  [a_("sampai", 81.7), "yulgar"],       // 30 nungguin update
  [a_("tapi", 83.93), "nostalgia"],     // 31 satu per satu berhenti
  [a_("ada", 86.5), "hutan"],           // 32 bosan grinding
  [a_("ada", 88.5), "rumah"],           // 33 sibuk sekolah atau kerja
  [a_("ada", 90.49), "rumah"],          // 34 lupa password, email mati
  [a_("padahal", 95.83), "kota"],       // 35 game-nya nggak pernah mati
  [a_("waktu", 98.69), "rumah"],        // 36 Flash berhenti
  [a_("artix", 102.09), "hub"],         // 37 launcher sendiri
  [a_("sampai", 106.72), "akiba"],     // 38 update jalan terus
  [a_("ada", 109.38), "alteon"],        // 39 cerita, monster, quest, item baru
  [a_("umurnya", 113.66), "kota"],      // 40 18 tahun
  [a_("bahkan", 116.14), "termina"],    // 41 AQW Infinity, 29.000 orang
  [a_("yang", 123.32), "hub"],          // 42 2,1 juta dolar
  [a_("lumayan", 127.01), "kuburan"],     // 43 katanya sudah mati
  [a_("terus", 130.41), "nostalgia"],   // 44 AQW lama ditinggal? nggak
  [a_("malah", 133.61), "bambu2"],      // 45 makin enak dimainkan
  [a_("dulu", 135.44), "kota"],         // 46 patah-patah
  [a_("mau", 139.17), "kota"],          // 47 kayak slideshow
  [a_("sekarang", 141.95), "hub"],      // 48 launcher baru
  [a_("kata", 144.4), "kota"],          // 49 60 FPS
  [a_("hasilnya", 150.82), "rumah"],    // 50 tergantung perangkat
  [a_("dan", 153.1), "hachiko"],      // 51 HP Android
  [a_("jadi", 157.59), "warnet"],       // 52 nggak harus ke warnet
  [a_("sambil", 159.3), "sore"],        // 53 sambil rebahan
  [a_("caranya", 160.98), "sore"],      // 54 cari launcher
  [a_("terus", 164.96), "sore"],        // 55 unduh, RAM 4 GB
  [a_("buat", 170.93), "hachiko"],       // 56 iPhone sabar dulu
  [a_("terus", 173.78), "rumah"],       // 57 akun lama masih bisa
  [a_("tapi", 177.89), "kuburan"],        // 58 akun rendah bisa dihapus
  [a_("jadi", 184.57), "rumah"],        // 59 login sekarang, cek email
  [a_("soalnya", 188.59), "museum"],      // 60 hadiah akun lama
  [a_("kalau", 190.97), "museum"],        // 61 8 tahun: Book of Lore, lilin
  [a_("habis", 196.69), "kota"],        // 62 ketik /join nostalgiaquest
  [a_("kamu", 199.35), "nostalgia"],    // 63 Battleon klasik
  [a_("kalau", 203.82), "hub"],         // 64 15 tahun
  [a_("ada", 207.65), "hub"],           // 65 armor DoomKnight, pet
  [a_("hadiah", 211.13), "museum"],        // 66 GIoDA
  [a_("token", 214.76), "yulgar"],      // 67 ditukar item pilihan
  [a_("tapi", 218.73), "sepul"],        // 68 syaratnya
  [a_("terus", 224.52), "vault"],      // 69 takut bayar mahal
  [a_("banyak", 228.26), "takhta"],     // 70 class gratis
  [a_("contohnya", 231.26), "takhta"],  // 71 ArchPaladin, Lord of Order, King's Echo
  [a_("bayarnya", 235.24), "hutan"],    // 72 waktu, kesabaran, kewarasan
  [a_("tapi", 242.14), "bambu"],       // 73 yang bikin spesial
  [a_("ada", 246.59), "rumah"],         // 74 balik setelah 11 tahun
  [a_("katanya", 249.49), "nostalgia"], // 75 tempat untuk pulang
  [a_("item", 255.82), "tercess"],       // 76 item, quest, nama teman lupa
  [a_("tapi", 261.24), "kota"],         // 77 Battleon tetap familiar
  [a_("tinggal", 265.26), "warnet"],    // 78 teman-teman yang dulu
  [a_("jadi", 268.91), "rumah"],        // 79 kirim video ini
  [a_("siapa", 272.12), "lair"],        // 80 bertualang bareng lagi
  [a_("belum", 275.19), "spell"],       // 81 belum pernah main: Mage
  [a_("follow", 282.53), "kota"],       // 82 follow
  [a_("dan", 286.85), "udrakath"],      // 83 Game apa ini, jir?
  [a_("sekarang", 290.24), "udrakath"], // 84 sudah tahu jawabannya
  // ---- sisipan di "sampai 12 tumbang": dua lord lagi, masing-masing di sarangnya
  [a_("sampai", 53.05), "kitsune"],     // 85 tiga kalah
  [Math.round(53.54 * 30), "wolfwing"], // 86 empat kalah
];
export const XFADE: Record<number, number> = { 7: 8, 23: 14, 27: 10, 31: 10, 35: 8, 53: 10, 63: 12, 73: 12, 75: 16, 77: 12, 78: 14, 82: 8 };

// ---------------- detik kejadian: gambar, teks, dan suara memakai angka yang sama ----------------
const deret = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => +(a + ((b - a) * i) / Math.max(1, n - 1)).toFixed(3));
export const KJ = {
  h1: [0.3, 0.75, 1.2], n13: w("13", 3.16), jahat: w("penjahat", 3.6), selamat: w("menyelamatkan", 4.58), jauh: w("jauh", 6.74), rahasia: w("rahasia", 8.56), bongkar: w("terbongkar", 9.12), satu: w("satu", 11.6), kejut: w("kejutan", 12.04), duga: w("duga", 14.2),
  aq: w("adventurequest", 15.34), wo: w("worlds", 16.38), aqw: w("aqw", 17.44), mmo: w("mmorpg", 19.1), gratis: w("gratis", 19.92), ramai: w("ramai", 21), masuk: w("masuk", 23.92), lore: w("lore", 25.02),
  good: w("good", 28.46), evil: w("evil", 29), pilih: w("pilih", 30.36), mana: w("mana", 31.1), drakath: w("drakath", 33.48), champ: w("champion", 34.92), alteon: w("alteon", 36.78), kutuk: w("kutukan", 38.92), singkir: w("disingkirkan", 42.32), l13: w("13", 44.68), hancur: w("menghancurkan", 46.02),
  tugas: w("tugas", 47.84), kalahkan: w("kalahkan", 48.75), k1: w("kalah", 51.16), k2: w("kalah", 52.3), k3: 53.3, k4: 53.82, k12: w("12", 53.4), tumbang: w("tumbang", 54.79), ke13: w("ke13", 57.24), sendiri: w("cari", 59.94), spoiler: w("spoiler", 62.12),
  kenang: w("kenangan", 65.28), wnet: w("warnet", 67.76), teman: w("teman", 69.39), saudara: w("saudara", 69.86), iklan: w("iklannya", 71.86), klik: w("diklik", 73.84), nongkrong: w("nongkrong", 76.64), ketemu: w("ketemu", 77.48), pamer: w("pamer", 78.92), farm: w("farming", 80), jam: w("berjamjam", 80.66), update: w("update", 82.54),
  pergi: [w("satu", 84.94), w("satu", 85.4), w("mulai", 85.7), w("berhenti", 86.08)], bosan: w("bosan", 87.28), sibuk: w("sibuk", 88.76), sekolah: w("sekolah", 89.02), kerja: w("kerja", 89.66), pengen: w("pengen", 91.6), pass: w("password", 92.92), email: w("email", 94.12), emati: w("mati", 94.9), nggakmati: w("nggak", 96.88), mati2: w("mati", 97.94),
  flash: w("flash", 100.06), th2020: w("2020", 100.82), launch: w("launcher", 103.14), bisa1: w("dimainkan", 105.74), masih: w("masih", 108), cerita: w("cerita", 109.52), monster: w("monster", 110.54), quest: w("quest", 111.58), item: w("item", 112.47), t18: w("18", 114.32),
  th2026: w("2026", 116.9), org29: w("29000", 118.6), infinity: w("infinity", 122.26), juta: w("21", 124.82), dolar: w("dolar", 126.28), katanya: w("katanya", 128.86), mati3: w("mati", 129.46), tinggal: w("ditinggal", 131.76), nggak: w("nggak", 132.74), enak: w("enak", 134.14),
  patah: w("patahpatah", 137.78), slide: w("slideshow", 140.84), lbaru: w("baru", 144), f60: w("60", 147.79), ruang: w("ruangan", 149.68), alat: w("perangkat", 152.02), hp: w("hp", 156.54), android: w("android", 156.74), nggakharus: w("nggak", 157.84), rebah: w("rebahan", 159.54),
  cari: w("cari", 161.78), exp: w("experimental", 162.38), resmi: w("resmi", 163.94), unduh: w("unduh", 165.08), ram: w("ram", 167.3), g4: w("4", 168.32), net: w("internetnya", 169.46), iphone: w("iphone", 171.4), sabar: w("sabar", 172.16), akun: w("akun", 174.3), tenang: w("tenang", 175.74), masihbisa: w("masih", 176.52),
  kelamaan: w("kelamaan", 178.88), rendah: w("rendah", 181.34), hapus: w("dihapus", 182.02), enam: w("enam", 182.78), login: w("login", 185.38), cekemail: w("emailnya", 186.76), buka: w("buka", 187.92), hadiah: w("hadiah", 189.44), t8: w("8", 191.84), buku: w("book", 193.16), lilin: w("lilin", 194.58), gratis2: w("gratis", 195.74),
  join: w("join", 197.66), nq: w("nostalgiaquest", 198.04), klasik: w("klasik", 201.42), t15: w("15", 204.66), menarik: w("menarik", 206.62), dk: w("armor", 207.8), pet: w("pet", 209.3), qk: w("quest", 210.1), gioda: w("golden", 212.22), tukar: w("ditukar", 215.46), pilihan: w("pilihan", 216.5), syarat: w("syaratnya", 219.32), lv50: w("level", 221.02), tamat: w("menamatkan", 222.36),
  takut: w("takut", 225.08), mahal: w("mahal", 225.64), nggakh: w("nggak", 227.37), kuat: w("kuat", 228.94), gratis3: w("gratis", 229.28), ap: w("archpaladin", 231.74), loo: w("lord", 232.86), ke: w("kings", 234.06), uang: w("uang", 236.64), waktu: w("waktu", 237.74), sabar2: w("kesabaran", 238.64), waras: w("kewarasan", 241.14), spesial: w("spesial", 244.06), cuma: w("cuma", 244.7),
  t11: w("11", 248.04), tempat: w("tempat", 251.2), pulang: w("pulang", 252.01), hilang: w("hilang", 256.46), lupa: w("lupa", 258.12), nama: w("nama", 258.95), lupa2: w("lupa", 260.48), masuk2: w("masuk", 262.06), familiar: w("familiar", 264.38), kurang: w("kurang", 266), dulu: w("temanteman", 266.66), kirim: w("kirim", 269.54), ajak: w("ajak", 270.92), bareng: w("bertualang", 273.78),
  belum: w("belum", 275.19), nmas: w("nggak", 276.2), akunbaru: w("akun", 277.46), mage: w("mage", 280.12), pemula: w("pemula", 281.74), follow: w("follow", 282.53), nanya: w("nanya", 287.92), g2: w("game", 288.75), jir: w("jir", 289.68), tahu: w("tahu", 291.26), jawab: w("jawabannya", 291.58),
};
/** pukulan tambahan per bagian */
export const HIT = {
  s4: [6.4, 6.9, 7.4], s16: deret(49.0, 50.3, 4), s17: [50.95, KJ.k1], s18: [52.05, KJ.k2], s85: [53.08, KJ.k3], s86: [53.6, KJ.k4], jatuh: deret(54.2, KJ.tumbang + 0.02, 8), s29: deret(80.05, 81.45, 5), s32: [86.75, 87.45, 88.1], s45: deret(133.8, 135.0, 4), s72: deret(236.2, 240.6, 9), s80: deret(272.5, 274.9, 9),
};
// ---------------- letak ----------------
/** 12 Chaos Lord berderet tiga tingkat, yang ke-13 paling atas di tengah */
export const L12: V3[] = Array.from({ length: 12 }, (_, i) => [-1.95 + 1.3 * (i % 4), 1.3 * Math.floor(i / 4), -0.4 - 1.0 * Math.floor(i / 4)] as V3);
export const P4: V3[] = [[-1.5, 0, 0.2], [-0.52, 0, 1.0], [0.52, 0, 1.0], [1.5, 0, 0.2]];

// ---------------- kamera ----------------
type O = { cut?: boolean; dur?: number; laju?: number; fov?: number; h?: number; m?: number };
const k_ = (t: number, p0: V3, l: V3, roll = 0, o: O = {}): Key => { const m = o.m ?? (p0[2] < 9 ? 1.24 : 1.12), p: V3 = [l[0] + (p0[0] - l[0]) * m, p0[1], l[2] + (p0[2] - l[2]) * m]; const f = Math.round(t * 30); return { f, cut: o.cut, dur: o.dur, s: (x) => D_(x, f, p, l, (o.laju ?? 0.0016) * 0.65, { fov: o.fov ?? 42, roll }, o.h ?? 0) }; };
const A = (id: number) => D[id - 1][0] / 30, C: O = { cut: true }, G = (dur: number): O => ({ dur });
/** lebar biasa: mendekat pelan ke tengah panggung */
const TIM = (t: number, roll = 0, o: O = {}, z = 9.4, x = 0): Key => k_(t, [x * 1.6, 1.85, z], [x, 1.95, 0], roll, o);
const DEKAT = (t: number, x: number, roll = 0, o: O = {}, z = 6.2, y = 1.72): Key => k_(t, [x * 0.6, y, z], [x, y, 0.6], roll, o);
const CAMS: Record<number, Key[]> = {
  1: [k_(0, [0.2, 1.7, 9.4], [0.1, 2.1, 0], 0.03, { laju: 0.003, h: 0.006 })], 2: [k_(A(2), [0, 1.2, 9.4], [0, 2.45, 0], -0.02, { laju: 0.0026 }), k_(KJ.n13 - 0.1, [0, 1.5, 11.2], [0, 2.7, 0], 0.01, { dur: 10, laju: 0.0012 })],
  3: [TIM(A(3), 0.02, {}, 8.6)], 4: [k_(A(4), [1.4, 1.3, 6.8], [-0.2, 1.6, 0], -0.02, { laju: 0.002 })], 5: [k_(A(5), [-0.5, 1.6, 9.2], [0, 2.1, 0], 0.015, { laju: 0.0026 })],
  6: [k_(A(6), [0.4, 1.3, 9.6], [0.1, 2.1, -0.5], -0.02, { laju: 0.0012 }), k_(KJ.satu, [0.15, 1.5, 7.4], [0.2, 2.3, -0.8], 0.02, { dur: 22, laju: 0.002 }), k_(w("nggak", 13.28), [-0.8, 1.7, 6.2], [-0.95, 1.75, 0.6], -0.02, C)],
  7: [k_(A(7), [0, 2.0, 11.4], [0, 2.4, 0], 0, { laju: 0.0022 }), k_(KJ.aqw - 0.1, [0, 1.8, 9.2], [0, 2.2, 0], 0.01, G(10))],
  8: [k_(A(8), [0.55, 2.7, 8.6], [-0.1, 2.0, -4], 0.02, { laju: 0.0012 }), k_(KJ.gratis + 0.35, [-0.35, 1.35, 6.6], [0.1, 1.55, -1.5], -0.015, { dur: 46, laju: 0.0016 })],
  9: [k_(A(9), [-0.3, 1.7, 7.4], [0, 1.95, 0], 0.02), k_(KJ.lore - 0.3, [0, 1.8, 9.2], [0, 2.1, 0], -0.01, G(16))],
  10: [k_(A(10), [0, 1.8, 11.4], [0, 2.25, 0], 0.02, { laju: 0.0024 }), k_(KJ.good - 0.1, [-1.1, 1.7, 7.6], [-1.05, 2.0, 0], -0.02, G(8)), k_(KJ.evil - 0.06, [1.1, 1.7, 8.2], [0.95, 2.3, 0], 0.03, G(7))],
  11: [TIM(A(11), -0.01, {}, 10.2), k_(KJ.pilih, [0, 1.75, 7.4], [0, 1.95, 0.4], 0.015, G(16))],
  12: [k_(A(12), [-0.6, 1.8, 6.6], [-0.7, 1.75, 0.5], -0.02), k_(KJ.drakath - 0.1, [0, 1.3, 10.2], [0.1, 2.3, -0.6], 0.03, { cut: true, laju: 0.003 }), k_(KJ.champ - 0.12, [0.2, 1.3, 7.2], [0.35, 2.35, -0.6], -0.03, { dur: 9, laju: 0.002 })],
  13: [k_(A(13), [0.3, 1.6, 8.6], [0.1, 1.8, 0], 0.015, { m: 1 }), k_(KJ.kutuk - 0.12, [0, 1.6, 7.2], [0.1, 1.85, 0], -0.03, { dur: 8, laju: 0.0026, h: 0.004, m: 1 })], 14: [k_(A(14), [-0.3, 1.6, 9.2], [0.1, 2.35, 0], -0.015, { laju: 0.0022 }), k_(KJ.singkir - 0.1, [0.2, 1.8, 10.2], [0, 2.2, 0], 0.03, G(7))],
  15: [k_(A(15), [0, 1.4, 8.4], [0, 2.0, -0.5], 0.01), k_(KJ.l13 - 0.1, [0, 1.6, 12.0], [0, 2.75, 0], -0.01, { dur: 12, laju: 0.0012 })], 16: [DEKAT(A(16), -0.05, 0.02, {}, 6.0), k_(KJ.kalahkan - 0.06, [-0.3, 1.5, 9.0], [0.1, 2.0, 0], -0.025, { cut: true, laju: 0.0024 })],
  17: [k_(A(17), [0.2, 1.6, 8.0], [0.2, 1.8, 0], 0.03, { laju: 0.003 })], 18: [k_(A(18), [-0.2, 1.6, 8.0], [0.1, 1.8, 0], -0.03, { laju: 0.003 })], 19: [k_(A(19), [0, 1.7, 11.2], [0, 2.5, 0], 0.01, { laju: 0.0014 })], 85: [k_(A(85), [0.2, 1.6, 8.0], [0.2, 1.8, 0], 0.03, { laju: 0.004 })], 86: [k_(A(86), [-0.2, 1.6, 8.0], [-0.2, 1.8, 0], -0.03, { laju: 0.004 })],
  20: [k_(A(20), [0, 1.2, 8.8], [0, 2.1, 0], -0.02, { laju: 0.004 })], 21: [DEKAT(A(21), 0, 0.015, {}, 6.4), TIM(KJ.sendiri - 0.15, -0.01, G(14), 8.2)], 22: [DEKAT(A(22), 0, -0.03, { laju: 0.003 }, 5.4)],
  23: [k_(A(23), [-1.0, 2.2, 10.4], [0, 2.0, 0], 0.01, { laju: 0.0012 }), k_(KJ.kenang - 0.3, [0.4, 1.8, 8.4], [0, 1.95, 0], -0.01, G(30))], 24: [k_(A(24), [-0.9, 1.25, 5.8], [0.35, 1.5, -1.2], 0.015, { laju: 0.0024 })], 25: [k_(A(25), [0.9, 1.6, 6.2], [0.05, 1.6, 0], -0.02, { laju: 0.002 })],
  26: [k_(A(26), [-0.7, 1.75, 6.6], [0.2, 1.75, -0.6], 0.01, { laju: 0.0014 }), k_(w("terus", 73.12), [-0.1, 1.9, 5.4], [0.35, 1.95, -0.6], -0.02, G(20))], 27: [k_(A(27), [0.8, 1.9, 9.6], [0, 1.9, 0], -0.01, { laju: 0.0016 })],
  28: [k_(A(28), [-0.6, 1.8, 8.6], [0, 1.9, 0], 0.015), k_(KJ.pamer - 0.08, [0.2, 1.4, 6.9], [0, 1.85, 0.3], -0.03, C)], 29: [k_(A(29), [0.1, 1.7, 8.6], [0.1, 1.85, 0], 0.02, { laju: 0.002 })], 30: [k_(A(30), [0.4, 1.75, 7.8], [0, 1.95, 0], -0.015)],
  31: [k_(A(31), [0, 1.9, 9.6], [0, 1.9, 0], 0, { laju: -0.0004 }), k_(KJ.pergi[3], [0.1, 1.9, 7.6], [0, 1.7, 0], 0.015, { dur: 30, laju: 0.001 })], 32: [k_(A(32), [-0.3, 1.6, 7.6], [0, 1.75, 0], -0.02)], 33: [k_(A(33), [-0.5, 1.7, 6.9], [0, 1.85, -0.2], 0.015)],
  34: [k_(A(34), [-0.6, 1.7, 6.6], [0.1, 1.7, 0], -0.015), k_(KJ.pass - 0.15, [0.2, 1.9, 5.9], [0.35, 2.0, -0.2], 0.02, G(12)), k_(KJ.email - 0.12, [-0.3, 1.9, 6.4], [-0.1, 2.0, -0.2], -0.02, G(12))],
  35: [k_(A(35), [-1.2, 2.1, 10.2], [0, 2.0, 0], 0.01, { laju: 0.0022 }), k_(KJ.nggakmati - 0.1, [0, 1.8, 8.6], [0, 2.05, 0], -0.015, G(14))], 36: [k_(A(36), [0.5, 1.7, 6.8], [0.05, 1.9, -0.4], -0.01), k_(KJ.flash - 0.15, [0, 1.95, 5.8], [0, 2.1, -0.4], 0.02, G(14))],
  37: [k_(A(37), [-0.4, 1.8, 8.6], [0, 2.05, 0], 0.015), k_(KJ.launch - 0.1, [0.1, 1.9, 7.8], [0.05, 2.2, 0], -0.015, G(14))], 38: [TIM(A(38), 0.015, {}, 8.8)], 39: [k_(A(39), [0, 1.9, 10.0], [0, 2.25, 0], -0.01, { laju: 0.0012 })],
  40: [k_(A(40), [0.4, 1.7, 8.4], [0, 1.95, 0], 0.02), k_(KJ.t18 - 0.1, [0, 1.75, 7.2], [0, 2.0, 0], -0.015, G(10))], 41: [k_(A(41), [0, 1.9, 10.4], [0, 2.4, 0], 0.01), k_(KJ.org29 - 0.15, [0, 1.8, 9.4], [0, 2.3, 0], -0.02, G(12)), k_(w("buat", 120.98), [0, 2.1, 8.2], [0, 2.6, 0], 0.01, G(20))],
  42: [k_(A(42), [0.4, 1.8, 9.4], [0, 2.1, 0], 0.02), k_(KJ.juta - 0.12, [0, 1.75, 8.0], [0, 2.1, 0], -0.02, { dur: 9, laju: 0.002 })], 43: [k_(A(43), [-0.4, 1.6, 7.4], [0, 1.75, 0], -0.015), k_(KJ.katanya - 0.1, [0.4, 1.5, 6.4], [0.25, 1.65, 0], 0.02, G(12))],
  44: [k_(A(44), [0.5, 1.8, 8.8], [0, 1.95, 0], 0.01), k_(KJ.nggak - 0.08, [0, 1.8, 6.8], [0, 1.9, 0.3], -0.03, { cut: true, laju: 0.003 })], 45: [k_(A(45), [-0.4, 1.6, 9.0], [0.1, 2.0, 0], 0.02, { laju: 0.0026 })],
  46: [k_(A(46), [0, 2.1, 9.8], [0, 1.9, 0], 0, { laju: 0 })], 47: [k_(A(47), [0.2, 1.8, 7.6], [0.1, 1.85, 0], 0.01, { laju: 0 })], 48: [k_(A(48), [0.3, 1.8, 8.4], [0, 2.1, 0], -0.015)],
  49: [k_(A(49), [-1.6, 2.4, 10.4], [0, 1.95, 0], 0.01, { laju: 0.0012 }), k_(KJ.f60 - 0.1, [0, 1.9, 9.0], [0, 2.0, 0], -0.015, { dur: 14, laju: 0.0016 }), k_(KJ.ruang - 0.7, [1.4, 2.1, 9.8], [0, 1.95, 0], 0.015, G(40))],
  50: [k_(A(50), [0.7, 1.7, 6.6], [0.1, 1.65, 0], 0.01)], 51: [k_(A(51), [0, 1.9, 9.0], [0, 2.0, 0], -0.01, { laju: 0.0012 }), k_(KJ.hp - 0.14, [0, 1.95, 7.6], [0, 2.15, 0], 0.015, { dur: 9, laju: 0.002 })], 52: [k_(A(52), [0.3, 1.7, 7.4], [0, 1.7, -1], -0.015)],
  53: [k_(A(53), [0.8, 1.5, 4.8], [-0.7, 1.25, -1.6], 0.02, { laju: 0.0014 })], 54: [k_(A(54), [0.4, 1.75, 6.4], [0, 1.85, 0], 0.01), k_(KJ.resmi - 0.2, [-0.2, 1.75, 5.9], [0, 1.85, 0], -0.01, G(30))], 55: [k_(A(55), [0.3, 1.75, 6.4], [0, 1.85, 0], -0.015), k_(w("pastikan", 166.77), [0.7, 1.7, 7.0], [0, 1.85, 0], 0.01, G(24))],
  56: [k_(A(56), [0.2, 1.75, 7.0], [0, 1.85, 0.2], -0.02), DEKAT(KJ.sabar - 0.1, 0, 0.02, G(9), 5.8)], 57: [k_(A(57), [0.5, 1.7, 7.0], [0, 1.75, 0], 0.015), k_(KJ.tenang - 0.08, [-0.2, 1.75, 6.0], [0, 1.8, 0.2], -0.02, G(12))],
  58: [k_(A(58), [-0.3, 1.8, 8.2], [0, 1.9, 0], -0.01), k_(w("akun", 179.94), [0.2, 1.7, 7.0], [0.05, 1.75, 0], 0.015, C), k_(KJ.enam - 0.1, [0, 1.8, 7.8], [0, 1.9, 0], -0.01, G(14))], 59: [k_(A(59), [0.6, 1.75, 6.8], [0.1, 1.75, 0], 0.01), k_(w("dan", 186.22), [-0.3, 1.85, 6.0], [0, 1.9, 0], -0.015, G(18))],
  60: [k_(A(60), [0, 1.8, 7.8], [0, 1.95, 0], 0.02)], 61: [k_(A(61), [-0.3, 1.8, 8.6], [0, 1.95, 0], -0.01), k_(KJ.buku - 0.12, [0.1, 1.8, 7.4], [0, 2.05, 0], 0.015, G(10))], 62: [k_(A(62), [0.2, 1.8, 8.0], [0, 1.95, 0], -0.015), k_(KJ.nq + 0.4, [0, 1.6, 5.6], [0, 1.8, 0], 0.03, { dur: 14, laju: 0.006 })],
  63: [k_(A(63), [-0.9, 2.3, 10.6], [0, 2.0, 0], 0.01, { laju: 0.0014 }), k_(KJ.klasik - 0.4, [0.3, 1.8, 8.6], [0, 1.95, 0], -0.01, G(36))], 64: [k_(A(64), [-0.3, 1.7, 8.6], [0, 1.95, 0], 0.015, { laju: 0.0024 })],
  65: [k_(A(65), [0.3, 1.3, 7.4], [-0.1, 1.9, 0], -0.03, { laju: 0.0026 }), k_(KJ.pet - 0.15, [0.4, 1.5, 6.8], [0.3, 1.7, 0.4], 0.02, G(14))], 66: [k_(A(66), [0, 1.8, 7.6], [0, 2.1, 0], 0.02, { laju: 0.003 })], 67: [k_(A(67), [-0.3, 1.85, 8.8], [0, 2.1, 0], -0.01), k_(KJ.pilihan, [0.1, 1.85, 8.0], [0, 2.15, 0], 0.01, G(26))],
  68: [k_(A(68), [0.3, 1.7, 8.6], [0, 2.0, 0], -0.015), k_(KJ.lv50 - 0.2, [0, 1.8, 8.2], [0, 2.05, 0], 0.01, G(16))], 69: [DEKAT(A(69), 0, 0.02, {}, 6.6), k_(KJ.nggakh - 0.06, [0, 1.8, 7.6], [0, 1.95, 0], -0.03, C)], 70: [k_(A(70), [0, 1.7, 9.2], [0, 1.75, 0], 0.01, { laju: 0.0012, m: 1 })],
  71: [k_(A(71), [-0.4, 1.6, 8.8], [-0.2, 1.75, 0], 0.02, { m: 1 }), k_(KJ.loo - 0.1, [0, 1.6, 8.6], [0, 1.75, 0], -0.01, { dur: 8, m: 1 }), k_(KJ.ke - 0.1, [0.4, 1.6, 8.4], [0.2, 1.75, 0], 0.02, { dur: 8, m: 1 })], 72: [k_(A(72), [0.1, 1.8, 8.8], [0.1, 1.9, 0], -0.015, { laju: 0.0012 }), k_(w("mungkin", 239.69), [-0.5, 1.7, 6.4], [-0.6, 1.75, 0.5], 0.03, { cut: true, laju: 0.002 })],
  73: [k_(A(73), [-1.0, 1.4, 8.6], [0, 2.1, 0], 0.01, { laju: 0.001 }), k_(KJ.cuma, [0.4, 1.7, 7.8], [0, 2.0, 0], -0.01, G(40))], 74: [k_(A(74), [-1.0, 1.35, 5.6], [0.35, 1.45, -0.8], 0.01, { laju: 0.0018 })],
  75: [k_(A(75), [0.3, 1.2, 6.4], [0, 1.9, 0], -0.01, { laju: -0.0006 }), k_(KJ.pulang - 0.5, [0, 2.2, 10.4], [0, 2.1, 0], 0, { dur: 60, laju: 0.0006 })], 76: [k_(A(76), [-0.2, 1.8, 7.6], [0, 2.0, 0], 0.01, { laju: 0.0012 })],
  77: [k_(A(77), [0.9, 1.4, 7.0], [0, 1.9, 0], 0.015, { laju: 0.0006 }), k_(w("rasanya", 263.56), [0, 1.9, 9.8], [0, 2.1, 0], -0.005, G(50))], 78: [k_(A(78), [-0.4, 1.4, 6.0], [0.1, 1.5, -1], 0.01, { laju: 0.0008 }), k_(KJ.dulu - 0.1, [0.1, 1.6, 7.4], [0, 1.65, -0.6], -0.005, { dur: 46, laju: 0.0008 })],
  79: [k_(A(79), [0.6, 1.7, 6.4], [0.1, 1.75, 0], 0.01), k_(KJ.ajak - 0.1, [0, 1.75, 5.8], [0, 1.85, 0.2], -0.02, G(12))], 80: [k_(A(80), [-0.4, 1.7, 10.4], [0.1, 2.15, 0], 0.02, { laju: 0.0022 })],
  81: [k_(A(81), [0, 1.8, 7.8], [0, 1.95, 0], -0.01), k_(w("bikin", 277.18), [0.3, 1.7, 7.2], [0, 1.9, 0], 0.015, G(20)), k_(KJ.mage - 0.12, [0, 1.5, 6.4], [0, 1.95, 0.2], -0.025, G(9))], 82: [k_(A(82), [0, 1.9, 9.6], [0, 2.2, 0], 0.01, { laju: 0.0012 })],
  83: [k_(A(83), [-0.2, 1.7, 7.4], [-0.1, 1.95, 0], -0.015), k_(KJ.g2 - 0.06, [0.1, 1.6, 6.0], [0, 1.9, 0.3], 0.03, { cut: true, laju: 0.003 })], 84: [k_(A(84), [0, 1.6, 8.0], [0, 2.1, 0], -0.01, { laju: 0.003 })],
};

// ---------------- kilat putih dan guncangan kamera ----------------
export const FLASHES: number[] = [KJ.drakath, KJ.nq + 0.95].map((x) => Math.round(x * 30));
const P_ = (H: number[], g: number): [number, number][] => H.map((h) => [h, g]);
export const KICKS: [number, number][] = ([...P_(KJ.h1, 0.7), [KJ.n13, 0.9], [KJ.kejut, 0.8], [KJ.aqw, 0.6], [KJ.lore, 0.5], [KJ.good, 0.5], [KJ.evil, 0.6], [KJ.drakath, 2.2], [KJ.champ, 0.8], [KJ.kutuk, 1.3], [KJ.singkir, 1.6], [KJ.l13, 0.9], ...P_(HIT.s16, 0.35), [KJ.k1, 0.9], [KJ.k2, 0.9], [KJ.k3, 0.9], [KJ.k4, 0.9], ...P_(HIT.jatuh, 0.3), [KJ.ke13, 0.6],
  [KJ.klik, 0.4], ...P_(HIT.s29, 0.25), [KJ.pass, 0.7], [KJ.nggakmati, 0.6], [KJ.t18, 0.5], [KJ.juta, 0.7], [KJ.nggak, 0.8], ...P_(HIT.s45, 0.3), [KJ.f60, 0.7], [KJ.hp, 0.8], [KJ.hapus, 0.6], [KJ.dk, 0.6], [KJ.gioda, 0.6], [KJ.nggakh, 0.7], [KJ.ap, 0.4], [KJ.loo, 0.4], [KJ.ke, 0.4], ...P_(HIT.s80, 0.35), [KJ.mage, 0.4], [KJ.g2, 0.6], [KJ.tahu, 0.6]] as [number, number][]).map(([t, g]) => [Math.round(t * 30), g] as [number, number]).sort((a, b) => a[0] - b[0]);
/** ruangan 3D dan adegan ramai: latar tetap tajam; sisanya latar dibuat lembut seperti lensa film */
const TAJAM = new Set([2, 15, 19, 46, 47, 49]);
const DOF: Dof[] = D.map(([f, p], i) => ({ f, cInf: TAJAM.has(i + 1) ? 0 : p === "warnet" || p === "rumah" || p === "sore" ? 1.1 : 1.6 }));
export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
export const CEK: Record<number, Record<string, [V3, number]>> = {};
