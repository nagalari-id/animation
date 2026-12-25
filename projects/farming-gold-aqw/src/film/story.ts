// Film pembuka: contoh terkecil yang lengkap. Ganti isinya, pola penulisannya tetap.
// Semua waktu diambil dari kata VO: fr("kata") = frame, saat("kata", ke, geser) = detik. VO diganti -> gambar ikut bergeser sendiri.
import { D_, rakit, fr, Dof, Key } from "./gerak";
import type { Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

export const TOTAL = 6196; // panjang film dalam frame, ditulis otomatis oleh scripts/waktu_kata.py
/** awal shot: selalu 2-4 frame sebelum kata pertamanya */
const B = fr("pakai", 1, -0.1), C = fr("kalau", 1, -0.1);
const D: [number, Place3][] = [
  [0, "kota"],     // 1 baru main AQW, lawan Frogzard
  [B, "kota"],     // 2 Dragonslayer: mana keisi tiap nyerang dan dipukul
  [C, "kota"],     // 3 pertanyaan ke penonton
];
/** { nomor shot: lebar larut dalam frame } untuk pindah tempat/waktu yang halus, mis. { 3: 10 }; kosong = potong keras */
export const XFADE: Record<number, number> = {};
/** kilat putih 4 frame, untuk momen besar saja */
export const FLASHES = [fr("dragonslayer")];

const F = fr("lawan", 1, -0.05), M = fr("mana", 1, -0.05), G = fr("dan", 1, -0.05);
const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: (f) => D_(f, 0, [-0.7, 1.75, 4.6], [-1.0, 1.4, 0.2], 0.002, { fov: 40, roll: -0.02 }, 0.006) },            // dekat ke wajah
    { f: F, cut: true, s: (f) => D_(f, F, [0.4, 1.55, 8.4], [-0.05, 1.3, 0], 0.0022, { fov: 42, roll: 0.02 }) },            // lebar: Frogzard kelihatan
  ],
  2: [
    { f: B, s: (f) => D_(f, B, [-0.5, 1.45, 5.2], [-0.8, 1.4, 0.4], 0.0016, { fov: 40, roll: -0.02 }, 0.005) },
    { f: M, cut: true, s: (f) => D_(f, M, [0.9, 1.5, 8.6], [0.1, 1.35, 0], 0.0018, { fov: 42, roll: 0.02 }) },               // lebar lagi: dua-duanya kelihatan
    { f: G, cut: true, s: (f) => D_(f, G, [-0.7, 1.3, 8.2], [0.1, 1.35, 0], 0.002, { fov: 42, roll: 0.03 }) },
  ],
  3: [{ f: C, s: (f) => D_(f, C, [0.2, 1.7, 7.6], [0, 1.45, 0], 0.002, { fov: 42 }) }],
};
/** guncangan kamera [detik, kuat] tepat di benturan */
export const KICKS: [number, number][] = [[saatPukul(0), 0.5], [saatPukul(1), 0.7], [fr("nyerang") / 30, 0.8], [fr("dipukul") / 30, 1]];
function saatPukul(i: number) { return (fr("frogzard") + 2 + i * 9) / 30; }
/** detik tebasan, dipakai juga oleh adegan dan (dihitung ulang) oleh acara.py */
export const PUKUL = [saatPukul(0), saatPukul(1)];
/** kabur lensa: cInf kecil = latar tajam; focus = titik fokus */
const DOF: Dof[] = [{ f: 0, cInf: 0.006 }, { f: F, cInf: 0.003 }, { f: B, cInf: 0.004 }, { f: C, cInf: 0.004 }];
export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
/** untuk cek_cerita.mjs <frame>: [posisi kaki, tinggi] tiap tokoh per shot */
export const CEK = { 1: { hero: [[-1.05, 0, 0.2], 2.2], frogzard: [[0.8, 0, -0.1], 1.5] }, 2: { ds: [[-0.9, 0, 0.5], 2.3], frogzard: [[0.95, 0, -0.1], 1.5] }, 3: { hero: [[-1.0, 0, 0.2], 2.2], ds: [[0.6, 0, 0.3], 2.3] } };
