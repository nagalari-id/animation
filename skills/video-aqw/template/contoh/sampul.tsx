// Gambar sampul (thumbnail TikTok). Profil TikTok memotongnya jadi 3:4 (y 240-1680): judul, wajah, dan boss harus ada di dalamnya.
// Jumlah tayangan menutupi pojok kiri bawah potongan itu, jadi jangan taruh teks di sana. Judul paling banyak 3-5 kata.
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile } from "remotion";
import { Stage, CamInfo, panggung, boss, main, cahaya, debu, cvBara, orb } from "./cast";
import { Besar, Pil, EMAS, garis } from "./papan";
import type { Cam, Dof, Place3 } from "./story";

export type Sampul = { place: Place3; t: number; cam: Cam; dof: Dof; isi: (id: number, t: number, cam: CamInfo) => Stage; Teks: React.FC };
export const VARIAN = () => (getInputProps() as { varian?: string }).varian ?? Object.keys(SAMPUL)[0];
export const SAMPUL: Record<string, Sampul> = {
  a: { // varian: empat boss mengepung, satu tokoh kaget di tengah
    place: "lava", t: 1.2, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      const B: [string, number, number, number, string, number][] = [["engineer", -1.02, 1.72, 2.62, "#9fd4ff", -1.2], ["tyndarius", 1.04, 1.52, 2.72, "#ffb04a", -1.2], ["ezrajal", -0.98, 0.42, 2.3, "#ffe9a8", 0], ["warden", 1.0, 0.5, 2.12, "#c9a2ff", 0]];
      for (const [n, x, y, h, c, z] of B) { cahaya(out, x, y + h * 0.55, z - 0.5, h * 1.6, c, 0.55); boss(out, n, [x, y, z], t, { bay: 0 }, h); }
      main(out, cam, t, "pyro", [0, -0.12, 4.15], { expr: "shock", sj: null, naik: [34, 30], look: 0, noBlob: true }); debu(out, t, 22, cvBara, "bara", [-3, 3, 0, 5, 1], 0.6, 0.18);
    } }),
    Teks: () => <Judul pil="CARA KALAHIN 4 BOSS"><Besar s="ULTRA DAILY" px={172} g={["#fff2a6", "#ff8a1f"]} st={0.14} /></Judul>,
  },
  b: { // varian: satu boss raksasa di belakang tim berempat
    place: "lava", t: 2.0, cam: { pos: [0, 1.8, 9], look: [0, 2.32, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      cahaya(out, 0, 3.0, -8.6, 15, "#ff7a1a", 0.55); boss(out, "tyndarius", [0, -1.75, -6.5], t, { bay: 0, amp: 1.2 }, 6.5);
      orb(out, t, [-1.74, 2.65, -1], 0.5); orb(out, t, [1.78, 2.65, -1], 0.5);
      // senjata hanya di dua orang tepi (mengarah ke luar), supaya tidak ada wajah yang tertutup
      ["ap", "loo", "cav", "lr"].forEach((n, i) => { const m = i === 1 || i === 2; main(out, cam, t, n, [[-1.02, -0.38, 0.4, 1.02][i], 0, m ? 2.5 : 2.0], { expr: "stern", balik: i > 1, noBlob: true, ...(m ? { sj: null, naik: [16, 14] as [number, number] } : { ang: 0.32, naik: [38, 12] as [number, number] }) }); }); debu(out, t, 26, cvBara, "bara", [-3, 3, 0, 5, 1], 0.6, 0.2);
    } }),
    Teks: () => <Judul pil="4 BOSS, 4 TRIK"><Besar s="ULTRA" px={226} g={EMAS} st={0.13} /><div style={{ marginTop: -28 }}><Besar s="DAILY" px={252} g={["#ffe6a0", "#ff5a1a"]} st={0.13} /></div></Judul>,
  },
};
const Judul: React.FC<{ pil: string; children: React.ReactNode }> = ({ pil, children }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,4,8,.8) 0%, rgba(20,4,8,.45) 22%, rgba(20,4,8,0) 36%, rgba(20,4,8,0) 74%, rgba(20,4,8,.7) 100%)" }} />
    <Img src={staticFile("merek/tulisan.webp")} style={{ position: "absolute", left: 290, top: 118, width: 500 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 268, display: "flex", flexDirection: "column", alignItems: "center" }}>{children}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1490, display: "flex", justifyContent: "center" }}><Pil px={84} bg="#d8322c" st={garis(12)}>{pil}</Pil></div>
  </AbsoluteFill>
);
