// "Farming gold tercepat di AQW": 62 shot yang ditempel ke waktu kata VO (voice/words.json).
// Isi: tempat tiap shot, kamera, guncangan, fokus lensa, dan detik kejadian (KJ) yang dipakai bersama oleh gambar, teks, dan suara.
import { D_, rakit, saat, fr, Dof, Key, V3 } from "./gerak";
import type { Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

export const TOTAL = 8248; // panjang film dalam frame, ditulis otomatis oleh scripts/waktu_kata.py
const s = saat, a_ = (k: string, n = 1) => fr(k, n, -0.09); // awal shot: 2-3 frame sebelum katanya
const D: [number, Place3][] = [
  [0, "kota"],                       // 1 satu quest, 52 juta gold
  [a_("sekali"), "museum"],            // 2 sekali setor; quest apa? di akhir
  [a_("sebelum"), "inn"],           // 3 tujuh tempat farming
  [a_("tapi"), "kota"],              // 4 siapin boost
  [a_("pertama"), "kota"],           // 5 Double Gold
  [a_("kedua"), "spell"],            // 6 item boost: Cape of Awe, Head of the Legion Beast
  [a_("ketiga"), "wheelroom"],       // 7 Doom Gold Boost, putar roda
  [a_("tukar"), "wheelroom"],        // 8 XP Boost jadi Gold Boost
  [a_("kalau"), "kota"],          // 9 lima kali lipat
  [a_("nomor"), "arena"],            // 10 #7 Battleground E
  [a_("gratis", 2), "arena"],           // 11 level 61, 10 monster
  [a_("nomor", 2), "circles"],       // 12 #6 Seven Circles War
  [a_("gratis", 3), "circles"],      // 13 tamatin cerita dulu
  [a_("lawan"), "circles"],          // 14 Wrath Guard, medali 300
  [a_("dua", 3), "circles"],         // 15 810 ribu
  [a_("nomor", 3), "arena"],         // 16 #5 Honor Hall
  [a_("khusus"), "arena"],           // 17 dua quest sekaligus
  [a_("cuma"), "arena"],            // 18 10 monster, 30 ribu
  [a_("nomor", 4), "lichwar"],       // 19 #4 Lich War
  [a_("khusus", 2), "lichwar"],      // 20 member / Friday the 13th
  [a_("kumpulin", 1), "lichwar"],    // 21 medali 500
  [a_("nomor", 5), "archmage"],      // 22 #3 ArchMage
  [a_("lawannya", 1), "archmage"],      // 23 Prismata level 255
  [a_("pas", 2), "archmage"],        // 24 charge: armor melemah
  [a_("dia", 3), "archmage"],        // 25 Elemental Binding dijual
  [a_("nomor", 6), "vault"],         // 26 #2 Doom Vault
  [a_("targetnya"), "vault"],        // 27 Binky, stun 21 detik
  [a_("kalau", 2), "vault"],            // 28 Counter Attack
  [a_("ambil", 3), "vault"],         // 29 dua quest
  [a_("dan", 2), "evilwar"],            // 30 #1 Leery Contract
  [a_("khusus", 3), "evilwar"],      // 31 pet Crag & Bamboozle
  [a_("tukar", 2), "evilwar"],       // 32 resep kontrak
  [a_("terus", 3), "evilwar"],       // 33 Undead Legend
  [a_("satu", 8), "evilwar"],        // 34 1 kontrak -> 13 -> boost
  [a_("diamondnya"), "tercess"],     // 35 Supplies to Spin the Wheel of Chance
  [a_("kalau", 4), "tercess"],       // 36 Voucher of Nulgath
  [a_("males"), "inn"],              // 37 nggak suka grinding? Ultra
  [a_("yang", 5), "inn"],            // 38 empat Ultra harian
  [a_("masingmasing"), "inn"],       // 39 sejuta tiap hari
  [a_("yang", 6), "jam"],            // 40 mingguan, reset Jumat
  [a_("ultra", 2), "udrago"],        // 41 Drago, tiap Ultra mingguan di arenanya sendiri
  [a_("ultra", 3), "udage"],         // 42 Dage
  [a_("ultra", 4), "unulgath"],      // 43 Nulgath
  [a_("champion"), "udrakath"],      // 44 Champion Drakath
  [a_("ultra", 5), "ugramiel"],      // 45 Gramiel
  [a_("ultra", 6), "udarkon"],       // 46 Darkon
  [a_("dan", 6), "uspeaker"],        // 47 Speaker
  [a_("semuanya"), "inn"],           // 48 12 juta -> 64 juta
  [a_("nah"), "museum"],             // 49 Awescension, Trissa
  [a_("ada", 5), "museum"],          // 50 delapan quest
  [a_("pakai", 4), "museum"],        // 51 52 juta
  [a_("tapi", 6), "spell"],          // 52 syaratnya berat
  [a_("ingat"), "museum"],         // 53 cuma sekali
  [a_("terakhir", 2), "kota"],       // 54 maksimal 100 juta
  [a_("triknya", 2), "kota"],           // 55 triknya
  [a_("jadi", 9), "circles"],        // 56 pemain gratis
  [a_("kalau", 5), "evilwar"],       // 57 member
  [a_("gold", 22), "kota"],          // 58 tulis di komentar
  [a_("ngambilnya"), "circles"],       // 59 sisipan antara 6 dan 7: ambil Head of the Legion Beast, harus jadi legioner (rakit() mengurutkan menurut waktu, nomor lain tidak bergeser)
  [a_("member"), "wheelroom"],       // 60 sisipan setelah 8: member putar tiap hari, pemain gratis seminggu sekali
  [a_("member", 2), "kota"],         // 61 sisipan sebelum 9: member ambil satu lagi dari Ragnar di Battleon
  [a_("follow"), "kota"],            // 62 sisipan sebelum 58: follow AQW Funky
];
export const XFADE: Record<number, number> = { 5: 8, 10: 10, 12: 10, 16: 10, 19: 10, 22: 10, 26: 10, 30: 12, 37: 12, 49: 12, 54: 10, 56: 10, 62: 10 };

// ---------------- detik kejadian: gambar, teks, dan suara memakai angka yang sama ----------------
const rata = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => +(a + ((b - a) * i) / Math.max(1, n - 1)).toFixed(3));
export const KJ = {
  koin52: s("52"), siluet: s("sekali", 1, 0.02), setor: s("setor") + 0.02, kartu7: rata(s("7"), s("cepat") + 0.1, 7), boost: s("boost") - 0.02,
  dobel: s("double"), kali2: s("dua", 1) - 0.02, cape: s("cape"), beast: s("head"), p25: s("25"), p30: s("30"), ambilB: s("ngambilnya"), legi: s("legioner"),
  roda: s("putar"), tukar: s("jadi", 2), dua2: s("dikali", 2), lima: s("lima"), gabung: s("kalau"), tiga: [s("kalau") + 0.05, s("tigatiganya") + 0.12, s("nyala") + 0.12],
  r7: s("battleground"), h7: rata(s("tiap", 3), s("monster") + 0.75, 5), koin7: s("10", 2) + 0.15,
  r6: s("seven", 2), buku: s("tamatin"), h6: rata(s("lawan") + 0.35, s("sampai", 2) + 0.1, 6), medali: s("medalnya"), setor6: s("setor", 2), koin6: s("810"),
  r5: s("honor"), quest5: [s("honor", 2) - 0.04, s("battleground", 2) - 0.04], h5: rata(s("10", 3) + 0.1, s("dapat", 2) + 0.1, 5), koin5: s("30", 2),
  r4: s("lich"), gembok: s("khusus", 2) + 0.1, jumat: s("friday"), h4: rata(s("kumpulin", 1) + 0.3, s("sampai", 3) + 0.55, 6), setor4: s("setor", 3),
  r3: s("archmage"), sendiri: s("ajak") - 0.02, charge: s("charge"), lemah: s("melemah"), h3: rata(s("serang") + 0.12, s("habishabisan") + 0.8, 7), binding: s("elemental"), jual: s("jual") + 0.1,
  r2: s("doom", 2), binky: s("binky"), stun: s("stunnya"), counter: s("counter"), stop: s("berhenti"), questA: s("yulgars"), matiA: s("mati") - 0.05, questB: s("darkons"),
  r1: s("leery"), juta3: s("3"), crag: s("crag"), diamond: s("diamond"), sigil: s("dark"), kontrak: s("kontrak") - 0.02, tumpuk: s("tumpuk"), tumpuk13: s("13") + 0.35,
  h1: rata(s("terus", 3) + 0.55, s("dage") + 0.05, 5), rune: s("runenya"), setor1: s("setor", 4), satu: s("100"), tigabelas: s("13", 2), juta13: s("13", 3), juta67: s("67"),
  supplies: s("supplies"), voucher: s("voucher"), jualV: s("jual", 2), koinV: s("250"),
  ultra: s("ultra"), harian: [s("ezrajal"), s("warden"), s("engineer"), s("tyndarius")], koinH: s("250", 2), sejuta: s("sejuta"), minggu: s("mingguan"), jumatR: s("jumat"),
  drago: s("drago"), dage: s("dage", 2), nulgath: s("nulgath", 3), drakath: s("champion"), limaratus: [s("500", 2), s("500", 3), s("500", 4)], gramiel: s("gramiel"), darkon: s("darkon"), speaker: s("speaker"), dua2jt: s("2"), semua: s("semuanya"), duabelas: s("12"), enam4: s("64"),
  buka: s("awescension"), q8: s("8"), q7: s("7", 2), q10: s("10", 5), boost52: s("52", 2), syarat: s("berat"), lv100: s("level", 3), adk: s("arch"), awe: s("armor"), dra: s("original"),
  sekali: s("sekali", 4), jangan: s("jangan", 2), lengkap: s("lengkap"), mentok: s("mentok"), max100: s("100", 3), hampir: s("hampir", 2), setorB: s("setor", 5), tembus: s("tembus", 2), seven3: s("seven", 4), ultraH: s("ultra", 8), gas: s("gas"), tanya: s("berapa"), member60: s("member"), gratis60: s("gratis"), satuLagi: s("ambil"), ragnar: s("ragnar"), follow: s("follow"), funky: s("aqw", 3), komen: s("tulis"),
};
/** kilat putih 4 frame: momen besar saja */
export const FLASHES = [KJ.koin52, KJ.lima, KJ.koin6, KJ.r1, KJ.juta67, KJ.enam4, KJ.boost52, KJ.tembus].map((v) => Math.round(v * 30));

// ---------------- letak tetap ----------------
export const HR: V3 = [-1.3, 0, 0.6], MK: V3 = [1.05, 0, -0.7]; // pemain di kiri, monster di kanan
export const RODA: V3 = [0.55, 2.75, -2.6];

// ---------------- kamera ----------------
type O = { cut?: boolean; dur?: number; laju?: number; fov?: number; roll?: number; h?: number };
/** satu titik kamera: mulai di frame f, dari posisi p memandang l, maju pelan */
const k_ = (f: number, p: V3, l: V3, o: O = {}): Key => ({ f, cut: o.cut, dur: o.dur, s: (x) => D_(x, f, p, l, o.laju ?? 0.0014, { fov: o.fov ?? 42, roll: o.roll ?? 0 }, o.h ?? 0) });
const F = (v: number, g = -0.05) => Math.round((v + g) * 30), A = (id: number) => D[id - 1][0];
const LEBAR = (id: number, x = 0, roll = 0, z = 10.6): Key => k_(A(id), [x, 1.95, z], [0.05, 1.8, 0], { roll }); // lebar: pemain + monster utuh
const CAMS: Record<number, Key[]> = {
  1: [k_(0, [-0.5, 1.75, 5.0], [-0.25, 1.5, 0.2], { fov: 40, roll: -0.03, laju: 0.003, h: 0.006 }), k_(F(s("yang")), [0.5, 1.8, 7.6], [0, 1.6, 0], { cut: true, roll: 0.03, laju: 0.0024 }), k_(F(KJ.koin52), [0, 2.0, 9.6], [0, 1.95, 0], { cut: true, roll: -0.02, laju: 0.0024, h: 0.006 })],
  2: [k_(A(2), [0.3, 1.8, 9.0], [0.1, 1.65, 0], { roll: 0.02 }), k_(F(s("quest", 2)), [0.7, 1.75, 6.2], [0.85, 1.65, -0.3], { cut: true, roll: -0.03, laju: 0.003 }), k_(F(s("tonton")), [-0.9, 1.65, 5.6], [-0.85, 1.5, 0.4], { cut: true, roll: 0.02 })],
  3: [k_(A(3), [-0.4, 1.9, 9.0], [0, 2.4, 0], { roll: -0.02 }), k_(F(s("7")), [0, 2.6, 13.6], [0, 3.05, -1], { dur: 20, laju: 0.0016 })],
  4: [k_(A(4), [-0.25, 1.75, 7.4], [-0.02, 1.75, 0.2], { roll: 0.03, laju: 0.0024, h: 0.005 })],
  5: [k_(A(5), [0.3, 1.9, 9.6], [0, 1.9, 0], { roll: -0.015 }), k_(F(s("hampir")), [-0.5, 1.8, 8.4], [0, 1.85, 0], { dur: 22, roll: 0.02 }), k_(F(s("gold", 4)), [0, 1.9, 8.0], [0, 2.0, 0], { cut: true, roll: -0.02, laju: 0.0026 })],
  6: [k_(A(6), [0.2, 1.9, 9.2], [0, 1.85, 0], {}), k_(F(KJ.cape), [-0.7, 1.8, 7.2], [-0.45, 1.8, 0], { dur: 18, roll: -0.025 }), k_(F(KJ.beast), [0.75, 1.8, 7.7], [0.62, 1.8, 0], { dur: 18, roll: 0.025 })],
  59: [k_(A(59), [0.3, 1.9, 10.0], [0.12, 1.85, 0], { roll: 0.02 }), k_(F(s("harus")), [0, 1.85, 8.8], [0.08, 1.8, 0], { dur: 18, roll: -0.02 })],
  7: [k_(A(7), [-0.3, 1.9, 9.8], [0.1, 2.1, -1], { roll: 0.02 }), k_(F(KJ.roda), [0.0, 2.2, 8.4], [0.08, 2.25, -1.6], { dur: 20, roll: -0.035, laju: 0.0018 })],
  8: [k_(A(8), [0.2, 1.9, 9.0], [0, 1.95, -0.2], { roll: -0.015 }), k_(F(KJ.dua2), [-0.2, 1.8, 7.2], [0.05, 2.0, 0], { cut: true, roll: 0.03, laju: 0.003, h: 0.005 })],
  9: [k_(A(9), [0, 1.9, 9.4], [0, 1.8, 0], { roll: 0.02 }), k_(F(KJ.lima), [0, 2.1, 11.4], [0, 2.2, 0], { dur: 14, roll: -0.02, laju: 0.0024, h: 0.004 })],
  60: [k_(A(60), [-0.1, 1.9, 9.6], [-0.03, 2.0, -0.6], { cut: true, roll: 0.02 }), k_(F(KJ.gratis60), [0.12, 1.85, 9.3], [0.05, 1.95, -0.4], { dur: 16, roll: -0.02 })],
  61: [k_(A(61), [-0.3, 1.8, 9.0], [0, 1.8, 0], { roll: -0.02 }), k_(F(KJ.ragnar), [0.1, 1.8, 8.6], [0.02, 1.8, 0], { dur: 14, roll: 0.02, laju: 0.0014 })],
  62: [k_(A(62), [0, 1.9, 10.4], [0, 2.0, 0], { roll: -0.015, laju: 0.002 })],
  10: [k_(A(10), [-2.2, 1.1, 8.2], [-0.4, 1.6, -1], { roll: 0.03 }), k_(F(KJ.r7), [0, 1.95, 11.2], [0.1, 1.9, 0], { dur: 16, laju: 0.0018 })],
  11: [LEBAR(11, -0.3, -0.02), k_(F(s("tiap", 3)), [-0.8, 1.6, 8.6], [0.1, 1.65, 0], { dur: 14, roll: 0.03 }), k_(F(KJ.koin7), [0.3, 1.9, 9.6], [0, 1.8, 0], { dur: 14, roll: -0.02 })],
  12: [k_(A(12), [1.4, 1.1, 8.2], [-0.8, 1.55, 0], { roll: -0.03 }), k_(F(KJ.r6), [0, 1.95, 11.0], [0.1, 1.85, 0], { dur: 16, laju: 0.0018 })],
  13: [k_(A(13), [0.2, 1.85, 8.6], [0, 1.75, 0], { roll: 0.02 }), k_(F(KJ.buku), [-0.4, 1.75, 8.4], [0, 1.75, 0], { dur: 20, roll: -0.02 })],
  14: [LEBAR(14, -0.4, 0.02), k_(F(KJ.medali), [0.2, 1.75, 9.0], [-0.1, 1.75, 0], { dur: 18, roll: -0.02 }), k_(F(s("baru")), [-0.9, 1.7, 7.0], [-0.7, 1.75, 0.4], { cut: true, roll: 0.03 })],
  15: [k_(A(15), [0, 1.9, 9.6], [0, 1.85, 0], { roll: -0.02 }), k_(F(KJ.koin6), [0, 2.2, 11.6], [0, 2.2, 0], { dur: 10, laju: 0.0022, h: 0.005 })],
  16: [k_(A(16), [-2.2, 1.2, 8.6], [-0.3, 1.7, -1], { roll: 0.03 }), k_(F(KJ.r5), [0, 1.95, 11.4], [0.1, 1.95, 0], { dur: 16, laju: 0.0018 })],
  17: [k_(A(17), [0.2, 1.85, 8.4], [-0.05, 1.8, 0], { roll: 0.015 }), k_(F(s("ambil", 2)), [0.05, 1.8, 9.9], [0.08, 1.85, 0], { dur: 18, roll: -0.02 }), k_(F(s("monsternya")), [0.2, 1.95, 11.0], [0, 1.85, -0.5], { cut: true, roll: 0.02 }), k_(F(s("dihitung")), [-0.3, 1.85, 9.4], [0, 1.85, 0], { dur: 16, roll: -0.02 })],
  18: [LEBAR(18, 0.3, -0.03, 10.2), k_(F(KJ.koin5), [0, 1.85, 9.0], [-0.1, 1.85, 0], { dur: 12, roll: 0.02, laju: 0.0024 })],
  19: [k_(A(19), [0.6, 2.7, 7.8], [-0.7, 1.55, 0], { roll: -0.03 }), k_(F(KJ.r4), [0, 1.95, 11.0], [0.1, 1.9, 0], { dur: 16, laju: 0.0018 })],
  20: [k_(A(20), [-0.2, 1.85, 8.8], [0, 1.75, 0], { roll: 0.02 }), k_(F(s("pemain", 2)), [0.4, 1.75, 7.8], [0.05, 1.7, 0], { dur: 18, roll: -0.02 }), k_(F(KJ.jumat), [-0.2, 1.85, 9.4], [0, 1.8, 0], { dur: 14, roll: 0.02 })],
  21: [LEBAR(21, 0.3, 0.02), k_(F(s("500")), [-0.3, 1.75, 8.8], [-0.1, 1.75, 0], { dur: 18, roll: -0.02 }), k_(F(KJ.setor4), [0, 2.0, 10.2], [0, 1.95, 0], { cut: true, laju: 0.0026 })],
  22: [k_(A(22), [-2.0, 1.2, 8.6], [-0.3, 1.8, -1], { roll: 0.03 }), k_(F(KJ.r3), [0, 1.95, 11.0], [0.1, 1.9, 0], { dur: 16 }), k_(F(s("tapi", 5)), [-0.3, 1.8, 9.2], [0, 1.85, 0], { dur: 20, roll: -0.02 })],
  23: [k_(A(23), [-0.9, 1.2, 8.8], [0.1, 1.9, -0.4], { roll: 0.03 }), k_(F(KJ.sendiri), [0, 1.9, 10.4], [0, 1.75, 0], { cut: true, roll: -0.015 })],
  24: [k_(A(24), [0.1, 1.9, 10.2], [0.1, 1.9, 0], { roll: -0.02 }), k_(F(KJ.lemah), [0.5, 2.0, 8.0], [0.6, 2.2, -0.5], { dur: 14, roll: 0.03 }), k_(F(s("situ")), [-0.3, 1.9, 10.4], [0.05, 1.8, 0], { cut: true, laju: 0.002, h: 0.005 })],
  25: [k_(A(25), [0.1, 1.9, 9.4], [0, 1.85, 0], { roll: 0.015 }), k_(F(KJ.binding), [0.1, 1.9, 8.0], [0.1, 1.95, 0], { dur: 16, roll: -0.025 }), k_(F(KJ.jual), [0, 1.8, 8.8], [-0.1, 1.75, 0], { dur: 16, roll: 0.02 })],
  26: [k_(A(26), [1.2, 1.0, 8.0], [-0.9, 1.5, 0], { roll: -0.03 }), k_(F(KJ.r2), [0, 1.95, 11.2], [0.1, 1.85, 0], { dur: 16, laju: 0.0018 })],
  27: [k_(A(27), [-0.3, 1.8, 10.4], [0.2, 1.7, 0], { roll: 0.02, laju: 0.0022 }), k_(F(KJ.stun), [-0.8, 1.7, 6.8], [-0.8, 1.6, 0.4], { dur: 14, roll: -0.03 })],
  28: [k_(A(28), [0.2, 1.9, 10.6], [0.1, 1.75, 0], { roll: -0.02 }), k_(F(KJ.stop), [-0.6, 1.75, 8.0], [-0.3, 1.65, 0], { dur: 14, roll: 0.025 })],
  29: [k_(A(29), [0.1, 1.85, 8.8], [0, 1.8, 0], { roll: 0.015 }), k_(F(s("10", 4)), [-0.1, 1.9, 10.6], [0.1, 1.75, 0], { cut: true, roll: -0.02 }), k_(F(s("sama", 3)), [0.1, 1.85, 9.4], [0, 1.85, 0], { cut: true, roll: 0.02 })],
  30: [k_(A(30), [-1.6, 1.0, 9.0], [-0.1, 2.2, -1.5], { roll: 0.03, laju: 0.0024 }), k_(F(KJ.r1), [0, 2.0, 11.6], [0, 2.1, 0], { dur: 12, laju: 0.0018, h: 0.005 }), k_(F(s("kalau", 3)), [0.4, 1.9, 9.6], [0, 1.85, 0], { dur: 22, roll: -0.02 }), k_(F(KJ.juta3), [0, 2.0, 11.0], [0, 2.1, 0], { dur: 12, laju: 0.002 })],
  31: [k_(A(31), [0.2, 1.8, 9.0], [0, 1.65, 0], { roll: -0.015 }), k_(F(KJ.crag), [0.4, 1.7, 8.8], [0.1, 1.7, 0], { dur: 18, roll: 0.025 })],
  32: [k_(A(32), [0, 1.9, 9.0], [0, 1.9, 0], {}), k_(F(KJ.sigil), [0.2, 1.9, 8.9], [0.05, 1.95, 0], { dur: 20, roll: 0.02 }), k_(F(KJ.tumpuk), [0, 1.95, 10.0], [0, 1.95, 0], { cut: true, roll: -0.02 })],
  33: [LEBAR(33, -0.3, 0.02, 11.0), k_(F(KJ.rune), [0, 1.8, 8.4], [-0.1, 1.75, 0], { dur: 14, roll: -0.02 })],
  34: [k_(A(34), [0.1, 1.9, 9.2], [0, 1.8, 0], { roll: 0.02 }), k_(F(KJ.tigabelas), [-0.2, 1.95, 10.0], [0, 1.95, 0], { dur: 18, roll: -0.02 }), k_(F(KJ.juta67), [0, 2.2, 12.0], [0, 2.3, 0], { dur: 12, laju: 0.0022, h: 0.005 })],
  35: [k_(A(35), [0.2, 1.8, 9.8], [0.05, 1.75, -0.4], { roll: 0.015 }), k_(F(s("spin")), [0.3, 1.8, 9.0], [0.1, 1.8, -0.4], { dur: 20, roll: -0.02 })],
  36: [k_(A(36), [0, 1.9, 8.2], [0, 1.85, 0], { roll: -0.02 }), k_(F(KJ.jualV), [0.2, 1.85, 8.8], [0, 1.8, 0], { dur: 16, roll: 0.02 }), k_(F(KJ.koinV), [0, 2.0, 10.0], [0, 1.95, 0], { dur: 14, laju: 0.0022 })],
  37: [k_(A(37), [-0.2, 2.0, 7.2], [0, 1.95, 0.9], { roll: 0.02 }), k_(F(KJ.ultra), [0, 2.3, 14.0], [0, 3.1, -2], { dur: 14, laju: 0.0018, fov: 48 })],
  38: [k_(A(38), [0, 2.4, 14.4], [0, 3.1, -2], { fov: 48 }), k_(F(KJ.harian[0]), [-0.5, 2.5, 9.0], [-1.35, 2.5, -1.6], { dur: 14, fov: 48, roll: -0.03 }), k_(F(KJ.harian[1]), [0.5, 2.6, 9.0], [1.35, 2.7, -1.4], { dur: 14, fov: 48, roll: 0.03 }), k_(F(KJ.harian[2]), [-0.6, 3.6, 7.4], [-1.6, 5.6, -4.4], { dur: 14, fov: 50, roll: -0.03 }), k_(F(KJ.harian[3]), [0.6, 3.6, 7.4], [1.6, 5.6, -4.6], { dur: 14, fov: 50, roll: 0.03 })],
  39: [k_(A(39), [0, 2.4, 14.6], [0, 3.2, -2], { fov: 48 }), k_(F(KJ.sejuta), [0, 2.1, 9.0], [0, 2.3, 0.6], { dur: 18, fov: 46, laju: 0.002 })],
  40: [k_(A(40), [-1.0, 1.75, 8.6], [-0.9, 1.9, -1], { fov: 46, roll: -0.015 }), k_(F(KJ.jumatR), [-1.2, 1.75, 6.4], [-1.1, 1.7, 0], { dur: 14, fov: 44, roll: 0.025 })],
  41: [k_(A(41), [0.1, 1.95, 10.2], [0, 2.35, 0], { roll: 0.02, laju: 0.0022 })],
  42: [k_(A(42), [0.2, 1.9, 9.8], [0, 1.25, 0], { roll: -0.02, laju: 0.003 })],
  43: [k_(A(43), [-0.2, 1.7, 10.2], [0, 1.6, 0], { roll: 0.02, laju: 0.003 })],
  44: [k_(A(44), [0.1, 1.9, 10.4], [0, 1.45, 0], { roll: -0.015, laju: 0.0022 }), k_(F(KJ.limaratus[2]), [0, 2.0, 11.0], [0, 1.6, 0], { dur: 14, laju: 0.002 })],
  45: [k_(A(45), [-0.1, 1.95, 10.4], [0, 1.85, 0], { roll: -0.02, laju: 0.0022 })],
  46: [k_(A(46), [0.1, 1.95, 10.4], [0, 1.6, 0], { roll: 0.02, laju: 0.0022 })],
  47: [k_(A(47), [0, 1.6, 15.4], [0, 3.3, 0], { roll: -0.02, laju: 0.002 }), k_(F(KJ.speaker), [0, 1.7, 17.0], [0, 3.95, -0.5], { dur: 14, laju: 0.0002, h: 0.004 })],
  48: [k_(A(48), [0, 2.5, 13.8], [0, 3.0, -1.5], { fov: 46 }), k_(F(KJ.enam4), [0, 2.4, 12.6], [0, 2.9, -1], { dur: 12, fov: 48, laju: 0.0024, h: 0.005 })],
  49: [k_(A(49), [0.3, 1.8, 9.0], [0.1, 1.65, 0], { roll: -0.02 }), k_(F(KJ.buka), [0.5, 1.7, 6.4], [0.75, 1.55, -0.2], { cut: true, roll: 0.03, laju: 0.0024, h: 0.005 }), k_(F(s("museum")), [0.1, 1.85, 9.2], [0.1, 1.7, 0], { dur: 20, roll: -0.01 })],
  50: [k_(A(50), [0, 1.9, 9.6], [0, 1.95, 0], { roll: 0.015 }), k_(F(KJ.q7), [-0.1, 1.9, 8.8], [0, 1.95, 0], { dur: 18, roll: -0.02 })],
  51: [k_(A(51), [0, 1.8, 9.4], [0, 1.75, 0], { roll: 0.02, laju: 0.003 }), k_(F(KJ.boost52), [0, 2.2, 11.8], [0, 2.3, 0], { dur: 10, laju: 0.0024, h: 0.006 })],
  52: [k_(A(52), [-0.4, 1.75, 7.6], [-0.2, 1.65, 0.2], { roll: -0.02 }), k_(F(s("harus", 2)), [0.1, 1.85, 9.4], [0, 1.75, 0], { dur: 22 }), k_(F(KJ.adk), [0, 1.85, 10.0], [0, 1.75, 0], { cut: true, laju: 0.0018 })],
  53: [k_(A(53), [0.2, 1.8, 8.6], [0, 1.75, 0], { roll: 0.02 }), k_(F(KJ.jangan), [-0.6, 1.7, 6.6], [-0.5, 1.6, 0.4], { cut: true, roll: -0.03, laju: 0.0024 })],
  54: [k_(A(54), [-0.6, 1.7, 7.0], [-0.4, 1.6, 0.4], { roll: 0.02 }), k_(F(s("gold", 20)), [0, 1.95, 10.0], [0, 1.85, 0], { cut: true, roll: -0.015 })],
  55: [k_(A(55), [0.3, 1.75, 7.4], [-0.1, 1.65, 0.3], { roll: -0.02 }), k_(F(s("pas", 3)), [0, 1.9, 9.6], [0, 1.85, 0], { dur: 22 }), k_(F(KJ.tembus), [0, 2.2, 11.6], [0, 2.3, 0], { dur: 10, laju: 0.0024, h: 0.006 })],
  56: [k_(A(56), [-0.2, 1.8, 8.6], [0, 1.75, 0], { roll: 0.02 }), k_(F(KJ.seven3), [0.3, 1.85, 9.4], [0.05, 1.8, 0], { dur: 20, roll: -0.02 })],
  57: [k_(A(57), [0.2, 1.8, 8.8], [0, 1.7, 0], { roll: -0.02 }), k_(F(KJ.gas), [-0.2, 1.9, 10.0], [0, 1.85, 0], { dur: 12, roll: 0.02, laju: 0.0026 })],
  58: [k_(A(58), [0, 1.9, 9.8], [0, 1.85, 0], { roll: 0.015 }), k_(F(KJ.komen), [0, 1.75, 7.6], [0, 1.75, 0.6], { dur: 14, roll: -0.02, laju: 0.0024 })],
};

// ---------------- guncangan kamera: [detik, kuat] ----------------
const P_ = (H: number[], g: number): [number, number][] => H.map((h) => [h, g]);
const KICKS: [number, number][] = ([[KJ.koin52, 1.1], [KJ.setor, 0.6], ...P_(KJ.kartu7, 0.25), [KJ.boost, 0.6], [KJ.dobel, 0.6], [KJ.kali2, 0.9], [KJ.cape, 0.6], [KJ.beast, 0.6], [KJ.legi, 0.9], [KJ.dua2, 0.9], [KJ.lima, 1.2],
  [KJ.r7, 1], ...P_(KJ.h7, 0.5), [KJ.r6, 1], ...P_(KJ.h6, 0.5), [KJ.koin6, 1.2], [KJ.r5, 1], ...P_(KJ.quest5, 0.5), ...P_(KJ.h5, 0.5), [KJ.koin5, 0.8], [KJ.r4, 1], [KJ.jumat, 0.6], ...P_(KJ.h4, 0.5), [KJ.setor4, 0.8],
  [KJ.r3, 1], [KJ.lemah, 0.8], ...P_(KJ.h3, 0.55), [KJ.binding, 0.5], [KJ.jual, 0.5], [KJ.r2, 1], [KJ.binky, 1], [KJ.stun, 1], [KJ.counter, 0.7], [KJ.questA, 0.5], [KJ.matiA, 0.8], [KJ.questB, 0.6],
  [KJ.r1, 1.4], [KJ.juta3, 0.9], [KJ.crag, 0.8], [KJ.kontrak, 0.8], ...P_(KJ.h1, 0.55), [KJ.rune, 0.6], [KJ.satu, 0.5], [KJ.juta13, 0.9], [KJ.juta67, 1.3], [KJ.voucher, 0.6], [KJ.koinV, 0.8],
  [KJ.ultra, 1], ...P_(KJ.harian, 0.7), [KJ.sejuta, 0.9], [KJ.jumatR, 0.6], [KJ.drago, 0.8], [KJ.dage, 0.6], [KJ.nulgath, 0.6], [KJ.drakath, 0.6], ...P_(KJ.limaratus, 0.5), [KJ.gramiel, 0.8], [KJ.darkon, 0.9], [KJ.speaker, 1.2], [KJ.dua2jt, 0.8], [KJ.duabelas, 0.7], [KJ.enam4, 1.3],
  [KJ.buka, 1.2], [KJ.q7, 0.6], [KJ.q10, 0.8], [KJ.boost52, 1.5], [KJ.syarat, 0.8], [KJ.adk, 0.5], [KJ.awe, 0.5], [KJ.dra, 0.5], [KJ.jangan, 0.6], [KJ.mentok, 0.9], [KJ.max100, 0.8], [KJ.setorB, 0.6], [KJ.tembus, 1.4], [KJ.gas, 0.8], [KJ.gratis60, 0.4], [KJ.ragnar, 0.8], [KJ.funky, 0.6], [KJ.komen, 0.8]] as [number, number][]).sort((x, y) => x[0] - y[0]);

// ---------------- lensa: latar sedikit kabur supaya tokoh menonjol, tajam saat map diperkenalkan ----------------
const DOF: Dof[] = D.map(([f], i) => ({ f, cInf: [3, 7, 10, 12, 16, 19, 22, 26, 30, 35, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48].includes(i + 1) ? 0 : 2.2 })).sort((x, y) => x.f - y.f);

export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
/** untuk node scripts/cek_cerita.mjs <frame>: posisi tokoh utama di layar */
export const CEK: Record<number, Record<string, [V3, number]>> = Object.fromEntries(D.map((_, i) => [i + 1, { pemain: [HR, 1.95] as [V3, number], monster: [MK, 3] as [V3, number] }]));
