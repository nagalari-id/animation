import { createFilm } from "../../engine/Film.tsx";
import { makeCaptions } from "../../engine/captions.ts";
import { SHOTS } from "./shots.tsx";
import words from "./words.json";

// VO sudah disusun ulang sesuai urutan naskah (lihat NOTES.md); words.json = teks naskah dibagi ke frame bersuara.
// Suara Yin diganti (4,24 → 5,87 dtk): shot ditulis dengan waktu lama, dipetakan dari waktu VO baru.
const yinRemap = (T: number) => (T < 72.47 ? T : T < 78.34 ? 72.44 + ((T - 72.47) * 4.24) / 5.87 : T - 1.66);
const CAPTIONS = makeCaptions(words, {}, (w) => w.replace(/\.\.\.$/, "").toUpperCase());

export const OperasiSKS = createFilm({ shots: SHOTS, captions: CAPTIONS, vo: "audio/vo.wav", offset: 0, voLen: 134.23, tail: 5.6, remap: yinRemap });
