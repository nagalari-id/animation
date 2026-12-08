import { createFilm } from "../../engine/Film.tsx";
import { makeCaptions } from "../../engine/captions.ts";
import { SHOTS } from "./shots.tsx";
import words from "./words.json";

// VO sudah disusun ulang sesuai urutan naskah (lihat NOTES.md); words.json = teks naskah dibagi ke frame bersuara.
const CAPTIONS = makeCaptions(words, {}, (w) => w.replace(/\.\.\.$/, "").toUpperCase());

export const OperasiSKS = createFilm({ shots: SHOTS, captions: CAPTIONS, vo: "audio/vo.wav", offset: 0, voLen: 132.6, tail: 5.6 });
