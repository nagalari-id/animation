import { createFilm } from "../../engine/Film.tsx";
import { makeCaptions } from "../../engine/captions.ts";
import { SHOTS } from "./shots.tsx";
import pace from "./pace.json";
import words from "./words.json";

// VO sudah disusun ulang sesuai urutan naskah (lihat NOTES.md); words.json = teks naskah dibagi ke frame bersuara.
// Suara Yin diganti (4,24 → 5,87 dtk): shot ditulis dengan waktu lama, dipetakan dari waktu VO baru.
const yinRemap = (T: number) => (T < 72.47 ? T : T < 78.34 ? 72.44 + ((T - 72.47) * 4.24) / 5.87 : T - 1.66);
const CAPTIONS = makeCaptions(words, {}, (w) => w.replace(/\.\.\.$/, "").toUpperCase());

/** VO v3: dua baris Yaya di ruang tamu diganti suara Pisang (lebih pendek); waktu VO v3 → v2. */
const pisRemap = (T: number) =>
  T < 39.78 ? T : T < 43.1 ? 39.78 + ((T - 39.78) * 4.52) / 3.32 : T < 65.07 ? T + 1.2 : T < 69.71 ? 66.27 + ((T - 65.07) * 5.0) / 4.64 : T + 1.56;
/** VO v4: "tahu!" Cindy utuh (+0,14 dtk) dan adegan Tobel ngorok diperpanjang; waktu VO v4 → v3. */
/** VO v5: suara Cindy baru + jeda antar-dialog dirapatkan; titik pasangan [waktu v5, waktu v4] dari tools/build_vo + kata kunci. */
const PACE = pace as [number, number][];
const paceRemap = (T: number) => {
  if (T <= PACE[0][0]) return T;
  for (let i = 1; i < PACE.length; i++) {
    const [a0, b0] = PACE[i - 1];
    const [a1, b1] = PACE[i];
    if (T <= a1) return b0 + ((T - a0) * (b1 - b0)) / (a1 - a0);
  }
  const [a, b] = PACE[PACE.length - 1];
  return b + (T - a);
};
const tobRemap = (T: number) => (T < 38.3 ? T : T < 41.34 ? 38.3 + ((T - 38.3) * 1.3) / 3.04 : T - 1.74);
export const OperasiSKS = createFilm({ shots: SHOTS, captions: CAPTIONS, vo: "audio/vo.wav", offset: 0, voLen: 132.62, tail: 5.6, dip: (T) => (T < 93.0 || T > 94.9 ? 0 : T < 93.8 ? (T - 93.0) / 0.8 : T < 94.0 ? 1 : 1 - (T - 94.0) / 0.9), remap: (T) => yinRemap(pisRemap(tobRemap(paceRemap(T)))) });
