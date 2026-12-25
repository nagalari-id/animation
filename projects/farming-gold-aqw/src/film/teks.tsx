// Teks di layar: apa yang muncul, dari detik berapa sampai berapa. Komponen siap pakai ada di papan.tsx.
// Zona aman 1080x1920: y 150-560 untuk teks atas; subtitle otomatis di bawah; jangan menutupi wajah.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useF } from "./frame";
import { FPS, saat, pop, lin } from "./gerak";
import { Subtitle, Muncul, Besar, Pil, Bar, EMAS, BIRU } from "./papan";

export const Overlay: React.FC = () => {
  const t = useF() / FPS, p = saat("nyerang"), q = saat("dipukul"), mana = lin([[p, 0.3], [p + 0.3, 0.65], [q, 0.65], [q + 0.3, 1]], t);
  return (
    <AbsoluteFill>
      <Muncul t={t} a={saat("lawan")} b={saat("pakai", 1, -0.15)} y={230} getar={12}><Besar s="FROGZARD" px={170} g={EMAS} /><Pil px={60} st={{ marginTop: 12 }}><span style={{ color: "#8fe3ff" }}>/join </span>battleon</Pil></Muncul>
      <Muncul t={t} a={saat("dragonslayer")} b={saat("mana", 1, -0.05)} y={230} getar={16}><Besar s="DRAGONSLAYER" px={136} g={EMAS} /></Muncul>
      <Muncul t={t} a={saat("mana")} b={saat("kalau", 1, -0.15)} y={230}><Bar judul="MANA KAMU" v={mana} teks={`${Math.round(mana * 100)}%`} c={BIRU} /></Muncul>
      <Muncul t={t} a={saat("class", 2)} b={99} y={240} getar={12}><Besar s="CLASS KAMU" px={150} g={EMAS} /><div style={{ transform: `scale(${pop(t, saat("apa"))})` }}><Besar s="APA?" px={190} /></div></Muncul>
      <Subtitle t={t} />
    </AbsoluteFill>
  );
};
