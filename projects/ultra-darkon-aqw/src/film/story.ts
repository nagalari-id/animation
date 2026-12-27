// Alur cerita tutorial Ultra Darkon: urutan shot, kamera, detik kejadian. Semua waktu diambil dari kata di VO (voice/words.json).
import { D_, rakit, saat as s, fr, Dof, Key, V3 } from "./gerak";
import type { Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

export const TOTAL = 6586;
// ---------------- shot: [frame mulai, tempat] ----------------
const a_ = (k: string, ke = 1) => fr(k, ke, -0.07);
const U: Place3 = "udarkon", L: Place3 = "ulobi";
const D: [number, Place3][] = [
  [0, U],                          // 1 hook: darahnya nambah lagi
  [a_("pas", 1), U],               // 2 meledak, balik 90 persen, satu tim mati
  [a_("tenang"), U],               // 3 satu skill penyelamat, skill apa?
  [a_("darkon", 2), U],            // 4 boss mingguan, 4 orang
  [a_("syaratnya"), "kota"],       // 5 syarat: level 90, tamat cerita
  [a_("masuknya"), L],             // 6 join + quest NPC La
  [a_("hadiahnya"), L],            // 7 hadiah
  [a_("darahnya", 3), U],          // 8 22 juta HP, 4 menit 30 detik
  [a_("pertama"), L],              // 9 siapin tim: 2 taunt 2 heal
  [a_("yang", 2), L],              // 10 yang taunt: LR + SC, wajib scroll
  [a_("belum"), "spell"],          // 11 bikin di Spellcraft
  [a_("yang", 3), L],              // 12 yang heal: LC + LoO
  [a_("enhancement", 2), L],       // 13 kartu lengkap, screenshot
  [a_("kedua"), U],                // 14 pahami loop taunt
  [a_("taunt", 4), U],             // 15 taunt itu maksa boss ngincar kamu
  [a_("caranya"), U],              // 16 Scroll of Enrage, 6 detik
  [a_("kenapa"), U],               // 17 tanpa taunt kena 4 orang
  [a_("nah", 1), U],               // 18 loop = gantian
  [a_("legion", 2), U],            // 19 LR duluan, tengkorak, SC
  [a_("habis", 2), U],             // 20 balik ke LR, ulang terus
  [a_("jangan", 2), U],            // 21 jangan barengan
  [a_("sekarang"), U],             // 22 fase 1
  [a_("tiap", 1), U],              // 23 tiap 12 detik 90 persen, acak
  [a_("makanya", 1), U],           // 24 heal gantian
  [a_("tiap", 2), U],              // 25 Re Mi Fa Sol La Si Do
  [a_("jadi", 2), U],              // 26 kejar 70 persen
  [a_("fase", 2), U],              // 27 fase 2
  [a_("darkon", 9), U],            // 28 nanam benih
  [a_("kena", 4), U],              // 29 ditanam, tumbuh, dipanen
  [a_("tapi", 1), U],              // 30 loop rapi = aman
  [a_("nah", 2), U],               // 31 20 persen meledak
  [a_("penyelamatnya"), U],        // 32 skill 5 Lord of Order
  [a_("tapi", 2), U],              // 33 4 detik, 25 detik
  [a_("darahnya", 5), U],          // 34 12 juta: simpan
  [a_("darahnya", 6), U],          // 35 4,7 juta: pakai
  [a_("nah", 3), U],               // 36 nambah lagi 90 persen, fase terakhir
  [a_("selama"), U],               // 37 50 detik kebal
  [a_("damage", 2), U],            // 38 damage sakit, heal dipotong
  [a_("makanya", 2), U],           // 39 jangan Vainglory
  [a_("jadi", 5), U],              // 40 bertahan
  [a_("lewat"), U],                // 41 kebalik, habisin
  [a_("satu", 9), U],              // 42 jangan ada yang mati
  [a_("jadi", 8), U],              // 43 ingat 3 hal
  [a_("follow"), "kota"],          // 44 follow
  [a_("kamu", 8), U],              // 45 mati di fase berapa
];
export const XFADE: Record<number, number> = { 4: 10, 5: 8, 6: 8, 9: 10, 11: 8, 12: 8, 14: 12, 22: 12, 27: 12, 31: 10, 36: 10, 42: 10, 43: 10, 44: 10 };

// ---------------- detik kejadian: gambar, teks, dan suara memakai angka yang sama ----------------
const deret = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => +(a + ((b - a) * i) / Math.max(1, n - 1)).toFixed(3));
export const KJ = {
  nambah: s("nambah"), jurus: s("jurusnya"),
  h2: deret(s("udah"), s("mati", 1), 2), ledak1: s("meledak", 1), balik1: s("90", 1), mati1: s("mati", 2) - 0.12,
  skill1: s("skill", 1), apa: s("skill", 2), tonton: s("tonton"), cara: s("cara"),
  boss: s("darkon", 2), orang4: s("4", 1), level: s("level"), tamat: s("tamatin"),
  masuk: s("join", 1), quest: s("quest-nya"), la: s("npc"), gold: s("1", 1), insignia: s("5", 1), concerto: s("arcana's"),
  hp22: s("22"), waktu: s("4", 2), kelewat: s("kelewat"), mati2: s("mati", 3) - 0.1,
  tim: s("siapin"), taunt2: s("2", 1), heal2: s("2", 2), lr: s("legion", 1), sc: s("stonecrusher", 1), scroll: s("scroll", 1),
  spell: s("join", 2), lc: s("lightcaster"), loo: s("lord", 1), kartu: s("enhancement", 2), shot: s("screenshot"),
  loop: s("loop", 1), incarT: s("bukan"), ngincar: s("ngincar"), pakai: s("scroll", 2), enam: s("6"), semua4: s("4", 3) - 0.1, gantian: s("gantian", 1),
  lrT: s("duluan"), tkg: s("ikon"), hilang: s("hilang", 1), scT: s("taunt", 7), balikLr: s("legion", 3), siap: s("siap"), ulang: s("ulang"),
  bareng: s("barengan", 1), buang: s("kebuang"),
  fase1: s("fase", 1), motong: s("90", 3), acak: s("acak"), ditaunt: s("di-taunt"), jHeal: s("jangan", 3), heal1: s("heal", 4) - 0.1, simpan: s("simpan", 1), kena1: s("buat", 3) - 0.05, nolong: s("nolongin"),
  nada: ["re", "mi", "fa", "sol", "la", "si"].map((n) => s(n, n === "la" ? 2 : 1)), doo: s("do"), kenaDo: s("kena", 3), mati3: s("mati", 4) - 0.05,
  kejar: s("kejar"), h26: deret(s("dalam"), s("persen", 3) - 0.1, 9), tujuh: s("70"),
  fase2: s("fase", 2), awas: s("awas"), tanam: s("benih", 2) + 0.12, b1: s("ditanam"), b2: s("tumbuh"), b3: s("dipanen", 1), mati4: s("mati", 5) - 0.05,
  t30a: s("loop", 3), t30b: s("benihnya"), aman: s("nggak", 3),
  bahaya: s("bahaya"), dua0: s("20"), ledak2: s("meledak", 2), mati5: s("mati", 6) - 0.1,
  lima: s("skill", 3), ledak3: s("ledakannya"), nol3: s("hilang", 2), empat: s("4", 4), dua5: s("25"), pas: s("pas", 3),
  dua12: s("12", 2), stop: s("berhenti"), simpan2: s("simpan", 2), em47: s("4,7"), pakai5: s("pakai", 3), h35: deret(s("serang"), s("dia", 3) - 0.05, 7), ledak4: s("meledak", 3), selamat: s("kalian", 2),
  nambah2: s("nambah", 2), balik9: s("90", 4), jangan3: s("jangan", 4), fase3: s("fase", 3), lima0: s("50", 1), kebal: s("kebal"), h37: [s("darkon", 11), s("kebal"), s("kebal") + 0.42],
  sakit: s("sakit-sakitnya"), potong: s("dipotong"), vain: s("vainglory"), ngurang: s("ngurangin"),
  buru: s("buru-buru"), tahan: s("bertahan"), tg: s("taunt", 11), hg: s("heal", 6),
  lewat: s("lewat"), kebalik: s("kebalik"), dnol: s("nol"), tiga: s("3", 1), h41: deret(s("3", 1), s("habisin") - 0.12, 6), habisin: s("habisin"),
  mati6: s("mati", 8) - 0.05, tambah: s("nambah", 3), t750: s("750"), ingat: s("3", 2), r1: s("taunt", 12), r2: s("heal", 7), r3: s("simpan", 3),
  follow: s("follow"), funky: s("aqw"), sering: s("paling", 2), berapa: s("fase", 4), tulis: s("tulis"),
};

// ---------------- letak ----------------
/** Darkon di kanan (satu lawan satu), Darkon di belakang tim, tinggi badannya */
export const DR: V3 = [1.3, 0.12, -1.7], DB: V3 = [0.42, 0.42, -2.3], DH = 3.6;
/** tim berempat berjajar, dan satu orang di kiri depan */
export const R4: Record<"lr" | "sc" | "lc" | "loo", V3> = { lr: [-1.44, 0, 0.55], sc: [-0.5, 0, 1.1], lc: [0.5, 0, 1.1], loo: [1.42, 0, 0.55] };
export const KI: V3 = [-1.15, 0, 0.7];

// ---------------- kamera ----------------
type O = { cut?: boolean; dur?: number; laju?: number; fov?: number; roll?: number; h?: number };
/** satu titik kamera: mulai di frame f, dari posisi p memandang l, maju pelan */
const k_ = (f: number, p: V3, l: V3, o: O = {}): Key => ({ f, cut: o.cut, dur: o.dur, s: (x) => D_(x, f, p, l, o.laju ?? 0.0014, { fov: o.fov ?? 42, roll: o.roll ?? 0 }, o.h ?? 0) });
const F = (v: number, g = -0.05) => Math.round((v + g) * 30), A = (id: number) => D[id - 1][0];
const TIM = (id: number, roll = 0, z = 10.6): Key => k_(A(id), [0, 2.05, z], [0, 1.95, 0], { roll });
const CAMS: Record<number, Key[]> = {
  1: [k_(0, [-1.12, 1.7, 5.8], [-1.02, 1.66, 0.8], { fov: 40, roll: -0.03, laju: 0.003, h: 0.006 }), k_(F(s("kalau", 1)), [0.2, 2.1, 10.8], [0.05, 2.05, 0], { cut: true, roll: 0.02, laju: 0.0022 }), k_(F(s("itu", 1)), [-0.7, 1.5, 6.0], [0.2, 2.45, -2.2], { cut: true, roll: -0.04, laju: 0.0028, h: 0.006 })],
  2: [k_(A(2), [0.3, 2.0, 9.6], [0.05, 1.95, 0], { roll: 0.02, laju: 0.002 }), k_(F(KJ.ledak1), [0, 2.1, 10.8], [0, 2.05, 0], { dur: 10, roll: -0.02 }), k_(F(s("satu", 1)), [0, 1.7, 9.8], [0, 1.65, 0.6], { cut: true, roll: 0.03, laju: 0.0024 })],
  3: [k_(A(3), [0.1, 1.95, 9.8], [0, 1.9, 0], { roll: -0.015 }), k_(F(KJ.apa), [0.05, 1.8, 5.6], [0, 1.75, 0.3], { cut: true, roll: 0.03, laju: 0.003, h: 0.005 }), k_(F(KJ.tonton), [0, 2.05, 10.8], [0, 1.95, 0], { cut: true, roll: -0.02, laju: 0.002 })],
  4: [k_(A(4), [-0.4, 1.4, 8.8], [0.55, 2.15, -1.7], { roll: 0.02, laju: 0.002 }), k_(F(KJ.orang4 - 0.3), [0, 2.05, 10.8], [0, 1.95, 0], { dur: 14 })],
  5: [k_(A(5), [0.2, 1.75, 8.6], [0.05, 1.7, 0], { roll: -0.02 }), k_(F(KJ.tamat), [-0.1, 1.75, 7.8], [0.05, 1.7, 0], { dur: 18, roll: 0.02 })],
  6: [k_(A(6), [-0.35, 1.8, 9.4], [0, 1.75, 0], { roll: 0.02 }), k_(F(s("sebelum")), [0.35, 1.7, 8.0], [0.2, 1.65, 0], { cut: true, roll: -0.02 }), k_(F(KJ.la), [-0.3, 1.65, 6.2], [-0.5, 1.6, 0], { dur: 14, laju: 0.002 })],
  7: [k_(A(7), [0.2, 1.8, 8.8], [0, 1.75, 0], { roll: 0.02 }), k_(F(KJ.insignia), [-0.1, 1.8, 8.0], [0.05, 1.8, 0], { dur: 14, roll: -0.02 }), k_(F(s("bahan")), [0.15, 1.75, 7.0], [0.1, 1.75, 0], { cut: true, roll: 0.02 })],
  8: [k_(A(8), [-0.5, 1.5, 9.0], [0.4, 2.1, -1.7], { roll: -0.02 }), k_(F(s("waktu", 1)), [0, 2.0, 10.4], [0, 1.95, 0], { cut: true, roll: 0.01 }), k_(F(KJ.kelewat), [0, 1.75, 9.8], [0, 1.7, 0.4], { cut: true, roll: 0.03, laju: 0.0024 })],
  9: [k_(A(9), [0, 1.9, 9.6], [0, 1.8, 0], { roll: 0.015 }), k_(F(KJ.taunt2), [-0.3, 1.95, 9.2], [-0.25, 1.9, 0.3], { dur: 12, roll: -0.02 }), k_(F(KJ.heal2), [0.3, 1.95, 9.2], [0.25, 1.9, 0.3], { dur: 12, roll: 0.02 })],
  10: [k_(A(10), [0.1, 1.7, 7.2], [0, 1.6, 0], { roll: -0.015 }), k_(F(KJ.lr), [-0.45, 1.6, 5.3], [-0.75, 1.55, 0.3], { dur: 9, roll: 0.02 }), k_(F(KJ.sc), [0.45, 1.6, 5.3], [0.75, 1.55, 0.3], { dur: 9, roll: -0.02 }), k_(F(s("wajib")), [0, 1.8, 7.8], [0, 1.8, 0], { cut: true, roll: 0.02, laju: 0.002 })],
  11: [k_(A(11), [0.2, 1.75, 8.2], [0, 1.75, 0], { roll: 0.02, laju: 0.002 })],
  12: [k_(A(12), [0.1, 1.7, 7.2], [0, 1.6, 0], { roll: 0.015 }), k_(F(KJ.lc), [-0.45, 1.65, 5.6], [-0.75, 1.6, 0.3], { dur: 9, roll: -0.02 }), k_(F(KJ.loo), [0.45, 1.65, 5.6], [0.75, 1.6, 0.3], { dur: 9, roll: 0.02 })],
  13: [k_(A(13), [0, 1.9, 9.6], [0, 1.8, 0], { laju: 0.0006 })],
  14: [k_(A(14), [-0.3, 1.9, 9.8], [0.1, 1.9, 0], { roll: -0.02, laju: 0.002 })],
  15: [k_(A(15), [0, 1.95, 10.0], [0.1, 1.9, 0], { roll: 0.015 }), k_(F(s("bukan")), [0.1, 1.95, 9.0], [0.1, 1.9, 0], { dur: 18, roll: -0.015 })],
  16: [k_(A(16), [-0.5, 1.8, 7.0], [-0.4, 1.9, 0.6], { roll: 0.02, laju: 0.002 }), k_(F(KJ.pakai + 0.6), [0.05, 1.95, 9.6], [0.1, 1.95, 0], { dur: 14, roll: -0.01 })],
  17: [k_(A(17), [0.2, 2.0, 10.4], [0, 1.95, 0], { roll: 0.02 }), k_(F(s("ada", 5)), [0, 1.9, 9.4], [0, 1.85, 0], { dur: 20, roll: -0.02 })],
  18: [k_(A(18), [0, 1.85, 8.6], [0, 1.8, 0], { roll: -0.015 }), k_(F(s("dua", 1)), [0, 1.8, 7.6], [0, 1.75, 0], { dur: 18 })],
  19: [k_(A(19), [-0.4, 1.9, 9.2], [0, 1.9, 0], { roll: 0.02 }), k_(F(KJ.tkg - 0.25), [0.2, 2.5, 6.2], [0.62, 2.75, -1.7], { cut: true, laju: 0.0024, roll: -0.02 }), k_(F(s("stonecrusher", 2)), [0.2, 1.95, 9.8], [0, 1.95, 0], { cut: true, roll: -0.02 })],
  20: [k_(A(20), [-0.2, 1.95, 9.8], [0, 1.95, 0], { roll: 0.015 }), k_(F(KJ.ulang), [0.1, 2.0, 10.6], [0, 2.0, 0], { dur: 16, roll: -0.015 })],
  21: [k_(A(21), [0, 1.85, 8.4], [0, 1.85, 0], { roll: 0.02, laju: 0.002 }), k_(F(s("nanti", 2)), [0.45, 1.8, 6.6], [0.6, 1.85, 0.4], { dur: 14, roll: -0.02 })],
  22: [k_(A(22), [-0.8, 1.2, 8.4], [0.6, 2.3, -1.7], { roll: 0.04, laju: 0.003, h: 0.005 })],
  23: [k_(A(23), [0.1, 2.05, 10.4], [0, 1.95, 0], { roll: -0.015 }), k_(F(s("orangnya")), [0, 1.9, 9.0], [0, 1.8, 0.4], { dur: 16, roll: 0.015 })],
  24: [k_(A(24), [0, 1.9, 9.4], [0, 1.85, 0], { roll: 0.015 }), k_(F(s("satu", 6)), [0.1, 1.85, 8.7], [0, 1.85, 0], { dur: 16 }), k_(F(s("buat", 3)), [0, 1.9, 9.2], [0, 1.8, 0], { dur: 14, roll: -0.02 })],
  25: [k_(A(25), [0.2, 2.0, 10.0], [0, 1.95, 0], { roll: 0.02 }), k_(F(KJ.nada[0]), [0, 2.05, 10.6], [0, 2.0, 0], { dur: 14 }), k_(F(s("kalau", 3)), [-0.5, 1.6, 8.0], [0.3, 2.1, -1], { cut: true, roll: -0.03, laju: 0.003 }), k_(F(s("sekali", 1)), [0, 1.9, 9.6], [0, 1.85, 0], { cut: true, roll: 0.02 })],
  26: [k_(A(26), [-0.3, 1.9, 9.4], [0, 1.9, 0], { roll: -0.02, laju: 0.002 }), k_(F(s("darah", 2)), [0.3, 2.0, 10.2], [0, 1.95, 0], { dur: 18, roll: 0.02 })],
  27: [k_(A(27), [-0.7, 1.3, 7.8], [0.6, 2.3, -1.7], { roll: -0.04, laju: 0.003, h: 0.005 })],
  28: [k_(A(28), [0.1, 1.95, 9.6], [0.05, 1.9, 0], { roll: 0.02, laju: 0.002 })],
  29: [k_(A(29), [0, 1.85, 8.8], [0.05, 1.85, 0], { roll: -0.015 }), k_(F(s("tiga")), [-0.1, 1.8, 7.9], [-0.05, 1.8, 0.2], { dur: 22, roll: 0.03 }), k_(F(KJ.b3), [0, 1.8, 8.8], [0, 1.75, 0], { cut: true, roll: -0.03, laju: 0.0024 })],
  30: [k_(A(30), [0.1, 1.95, 9.6], [0, 1.9, 0], { roll: 0.015 }), k_(F(KJ.t30b), [-0.1, 1.9, 8.6], [0, 1.85, 0], { dur: 20, roll: -0.015 })],
  31: [k_(A(31), [-0.6, 1.4, 8.2], [0.5, 2.2, -1.7], { roll: 0.03, laju: 0.0024 }), k_(F(s("pas", 2)), [0, 2.05, 10.4], [0, 2.0, 0], { cut: true, roll: -0.015, laju: 0.002 }), k_(F(s("satu", 8)), [0, 1.7, 9.8], [0, 1.6, 0.6], { cut: true, roll: 0.03 })],
  32: [k_(A(32), [0.2, 1.8, 7.7], [0.05, 1.85, 0.3], { roll: -0.02, laju: 0.002 }), k_(F(s("damage", 1)), [0, 2.05, 10.6], [0, 2.0, 0], { cut: true, roll: 0.015 })],
  33: [k_(A(33), [0.1, 1.8, 8.0], [0, 1.85, 0], { roll: 0.015 }), k_(F(s("dan", 5)), [-0.1, 1.8, 7.4], [0, 1.85, 0], { dur: 20, roll: -0.015 }), k_(F(s("jadi", 3)), [0, 1.8, 6.2], [0, 1.8, 0.2], { dur: 18 })],
  34: [k_(A(34), [0.1, 1.95, 9.6], [0, 1.95, 0], { roll: -0.015 }), k_(F(KJ.stop), [0.1, 1.85, 8.0], [-0.1, 1.85, 0], { dur: 14, roll: 0.02 })],
  35: [k_(A(35), [0, 1.95, 9.4], [0, 1.95, 0], { roll: 0.015 }), k_(F(KJ.pakai5), [0, 2.05, 10.6], [0, 2.0, 0], { dur: 12, roll: -0.01 }), k_(F(KJ.selamat), [0, 1.85, 8.8], [0, 1.8, 0.4], { cut: true, roll: 0.02, laju: 0.002 })],
  36: [k_(A(36), [-0.4, 1.7, 9.4], [0.3, 2.1, -1], { roll: 0.02 }), k_(F(KJ.jangan3), [-0.6, 1.85, 7.2], [-0.45, 1.8, 0.6], { cut: true, roll: -0.02 }), k_(F(KJ.fase3 - 0.2), [-0.7, 1.3, 7.2], [0.1, 2.35, -2.3], { cut: true, roll: 0.04, laju: 0.003 })],
  37: [k_(A(37), [0.1, 2.0, 10.4], [0, 1.95, 0], { roll: -0.015, laju: 0.002 })],
  38: [k_(A(38), [0, 1.95, 9.8], [0, 1.9, 0], { roll: 0.02 }), k_(F(s("heal", 5)), [-0.35, 1.8, 7.8], [-0.1, 1.75, 0.2], { dur: 18, roll: -0.02 })],
  39: [k_(A(39), [0.1, 1.8, 7.8], [0, 1.8, 0], { roll: 0.02 }), k_(F(s("heal-nya")), [-0.1, 1.75, 6.8], [-0.05, 1.7, 0.3], { dur: 18, roll: -0.02 })],
  40: [k_(A(40), [0.1, 2.0, 10.2], [0, 1.95, 0], { roll: -0.015 }), k_(F(KJ.tahan), [0, 1.95, 9.2], [0, 1.85, 0.3], { dur: 16, roll: 0.015 })],
  41: [k_(A(41), [-0.2, 1.95, 9.8], [0, 1.95, 0], { roll: 0.02 }), k_(F(s("dan", 7)), [0.2, 1.95, 9.2], [0.1, 1.9, 0], { dur: 18, roll: -0.02 }), k_(F(KJ.habisin), [0, 2.05, 10.6], [0, 2.0, 0], { dur: 8, roll: 0.02, laju: 0.003 })],
  42: [k_(A(42), [0, 1.85, 9.2], [0, 1.8, 0], { roll: -0.02 }), k_(F(s("darah", 4)), [0.1, 2.0, 10.4], [0.05, 2.0, 0], { dur: 14, roll: 0.02 })],
  43: [k_(A(43), [0, 1.9, 9.8], [0, 1.75, 0], { roll: 0.01, laju: 0.0012 })],
  44: [k_(A(44), [0, 1.85, 9.6], [0, 1.85, 0], { roll: -0.015, laju: 0.002 })],
  45: [k_(A(45), [0, 1.95, 10.0], [0, 1.9, 0], { roll: 0.015 }), k_(F(KJ.tulis), [0, 1.8, 7.8], [0, 1.75, 0.5], { dur: 14, roll: -0.02, laju: 0.0024 })],
};

// ---------------- kilat putih dan guncangan kamera ----------------
export const FLASHES: number[] = [KJ.ledak1, KJ.ledak2, KJ.ledak4, KJ.habisin].map((x) => Math.round(x * 30));
const P_ = (H: number[], g: number): [number, number][] => H.map((h) => [h, g]);
export const KICKS: [number, number][] = ([[KJ.nambah, 1], [KJ.jurus, 0.5], ...P_(KJ.h2, 0.5), [KJ.ledak1, 2], [KJ.balik1, 0.8], [KJ.mati1, 1], [KJ.apa, 0.8], [KJ.cara, 0.8], [KJ.boss, 0.8], ...P_([0, 1, 2, 3].map((i) => KJ.orang4 + i * 0.12), 0.25), [KJ.level, 0.6], [KJ.tamat, 0.6], [KJ.quest, 0.5], [KJ.gold, 0.8], [KJ.insignia, 0.6], [KJ.concerto, 0.8],
  [KJ.hp22, 0.7], [KJ.waktu, 0.6], [KJ.kelewat, 0.8], [KJ.mati2, 1.3], [KJ.taunt2, 0.5], [KJ.heal2, 0.5], [KJ.lr, 0.5], [KJ.sc, 0.5], [KJ.scroll, 0.6], [KJ.lc, 0.5], [KJ.loo, 0.5], [KJ.kartu, 0.5], [KJ.loop, 0.5], [KJ.ngincar, 0.7], [KJ.pakai + 0.5, 0.8], [KJ.semua4, 1.6], [KJ.gantian, 0.4], [KJ.lrT, 0.7], [KJ.scT, 0.8], [KJ.balikLr, 0.4],
  [KJ.bareng, 0.8], [KJ.buang, 0.6], [KJ.fase1, 1], [KJ.motong, 1.4], [KJ.ditaunt, 0.5], [KJ.jHeal, 0.5], [KJ.kena1, 0.9], ...KJ.nada.map((x, i): [number, number] => [x, 0.4 + 0.12 * i]), [KJ.doo, 1], [KJ.kenaDo, 1.8], ...P_(KJ.h26, 0.5), [KJ.tujuh, 0.5],
  [KJ.fase2, 1], [KJ.tanam, 0.6], [KJ.b1, 0.6], [KJ.b2, 0.7], [KJ.b3, 1.6], [KJ.bahaya, 0.6], [KJ.dua0, 0.7], [KJ.ledak2, 2.2], [KJ.lima, 0.7], [KJ.ledak3 + 0.12, 1.4], [KJ.nol3, 0.5], [KJ.stop, 0.7], [KJ.pakai5, 1], ...P_(KJ.h35, 0.5), [KJ.ledak4, 2.2],
  [KJ.balik9, 0.9], [KJ.fase3, 1], [KJ.kebal, 0.7], [KJ.sakit, 1.3], [KJ.potong, 0.6], [KJ.vain, 0.7], [KJ.tahan, 0.9], [KJ.kebalik, 0.8], [KJ.dnol, 0.5], ...P_(KJ.h41, 0.7), [KJ.habisin, 2], [KJ.mati6, 0.9], [KJ.t750, 0.8], [KJ.r1, 0.4], [KJ.r2, 0.4], [KJ.r3, 0.5], [KJ.funky, 0.6], [KJ.berapa, 0.5]] as [number, number][]).sort((x, y) => x[0] - y[0]);

// ---------------- lensa: latar sedikit kabur supaya tokoh menonjol; tajam kalau Darkon di belakang harus terbaca ----------------
const DOF: Dof[] = D.map(([f], i) => ({ f, cInf: [5, 7, 9, 10, 11, 12, 18, 24, 39, 43, 44].includes(i + 1) ? 2.2 : 0 })).sort((x, y) => x.f - y.f);
export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
/** untuk node scripts/cek_cerita.mjs <frame>: posisi tokoh utama di layar */
export const CEK: Record<number, Record<string, [V3, number]>> = Object.fromEntries(D.map((_, i) => [i + 1, { pemain: [KI, 2.05] as [V3, number], darkon: [DR, DH] as [V3, number] }]));
