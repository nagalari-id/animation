// UJI ASET: nama class + 5 tombol skill asli di atas adegan 1-6. Ditulis ulang begitu VO masuk.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useF } from "./frame";
import { SHOTS } from "./story";
import { Besar } from "./papan";

const NAMA: [string, string][] = [["shaman", "SHAMAN"], ["sc", "STONECRUSHER"], ["loo", "LORD OF ORDER"], ["ap", "ARCHPALADIN"], ["lr", "LEGION REVENANT"], ["ke", "KING'S ECHO"]];
/** deretan tombol skill asli dari game; hidup = nomor yang sedang menyala */
export const Tombol: React.FC<{ k: string; w?: number; hidup?: number[] }> = ({ k, w = 176, hidup }) => <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>{[1, 2, 3, 4, 5].map((n) => <Img key={n} src={staticFile(`aqw/tombol/${k}_${n}.webp`)} style={{ width: w, filter: hidup && !hidup.includes(n) ? "grayscale(.8) brightness(.55)" : "drop-shadow(0 7px 0 rgba(20,8,14,.5))" }} />)}</div>;
export const Overlay: React.FC = () => {
  const f = useF(), i = SHOTS.findIndex((s) => f >= s.a && f < s.b), N = NAMA[i];
  return N ? <AbsoluteFill><div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center" }}><Besar s={N[1]} px={N[1].length > 13 ? 112 : 132} /></div><div style={{ position: "absolute", left: 0, right: 0, top: 1560 }}><Tombol k={N[0]} /></div></AbsoluteFill> : null;
};
