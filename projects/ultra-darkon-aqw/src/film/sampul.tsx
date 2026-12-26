// Gambar sampul (thumbnail TikTok). Profil TikTok memotongnya jadi 3:4 (y 240-1680): judul, wajah, dan boss harus ada di dalamnya.
// Jumlah tayangan menutupi pojok kiri bawah potongan itu, jadi jangan taruh teks di sana. Judul paling banyak 3-5 kata, boss/isi utamanya harus kelihatan utuh.
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile } from "remotion";
import { Stage, CamInfo, panggung, boss, main, cahaya, debu, cvBara } from "./cast";
import { Besar, Pil, garis } from "./papan";
import type { Cam, Dof, Place3 } from "./story";

export type Sampul = { place: Place3; t: number; cam: Cam; dof: Dof; isi: (id: number, t: number, cam: CamInfo) => Stage; Teks: React.FC };
export const VARIAN = () => (getInputProps() as { varian?: string }).varian ?? Object.keys(SAMPUL)[0];
const Judul: React.FC<{ judul: string; px: number; pil: string }> = ({ judul, px, pil }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,4,8,.8) 0%, rgba(20,4,8,.45) 22%, rgba(20,4,8,0) 36%, rgba(20,4,8,0) 74%, rgba(20,4,8,.7) 100%)" }} />
    <Img src={staticFile("merek/tulisan.webp")} style={{ position: "absolute", left: 290, top: 118, width: 500 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 268, display: "flex", justifyContent: "center" }}><Besar s={judul} px={px} g={["#fff2a6", "#ff8a1f"]} st={0.14} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1490, display: "flex", justifyContent: "center" }}><Pil px={84} bg="#d8322c" st={garis(12)}>{pil}</Pil></div>
  </AbsoluteFill>
);
export const SAMPUL: Record<string, Sampul> = {
  a: { // varian: monster besar di belakang, tokoh kaget di depan
    place: "ladang", t: 1.2, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      cahaya(out, 0.2, 2.6, -1.8, 7, "#9fffb0", 0.5); boss(out, "frogzard", [0.25, 0.9, -1.2], t, { bay: 0 }, 3.4);
      main(out, cam, t, "ds", [0, -0.12, 4.15], { expr: "shock", sj: null, naik: [34, 30], look: 0, noBlob: true }); debu(out, t, 22, cvBara, "bara", [-3, 3, 0, 5, 1], 0.6, 0.18);
    } }),
    Teks: () => <Judul judul="DRAGONSLAYER" px={140} pil="MANA NGGAK HABIS?" />,
  },
};
