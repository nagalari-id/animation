// Gambar sampul (thumbnail TikTok). Profil TikTok memotongnya jadi 3:4 (y 240-1680): judul, wajah, dan boss harus ada di dalamnya.
// Jumlah tayangan menutupi pojok kiri bawah potongan itu, jadi jangan taruh teks di sana. Judul paling banyak 3-5 kata, boss/isi utamanya harus kelihatan utuh.
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile } from "remotion";
import { Stage, CamInfo, panggung, boss, main, cahaya, debu, cvBara } from "./cast";
import { gunung, tempel, cvG } from "./barang";
import { Besar, Pil, garis } from "./papan";
import type { Cam, Dof, Place3 } from "./story";

export type Sampul = { place: Place3; t: number; cam: Cam; dof: Dof; isi: (id: number, t: number, cam: CamInfo) => Stage; Teks: React.FC };
export const VARIAN = () => (getInputProps() as { varian?: string }).varian ?? Object.keys(SAMPUL)[0];
const Judul: React.FC<{ pil: string; children: React.ReactNode }> = ({ pil, children }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,4,8,.8) 0%, rgba(20,4,8,.45) 22%, rgba(20,4,8,0) 36%, rgba(20,4,8,0) 74%, rgba(20,4,8,.7) 100%)" }} />
    <Img src={staticFile("merek/tulisan.webp")} style={{ position: "absolute", left: 290, top: 118, width: 500 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 284, display: "flex", flexDirection: "column", alignItems: "center" }}>{children}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1490, display: "flex", justifyContent: "center" }}><Pil px={84} bg="#d8322c" st={garis(12)}>{pil}</Pil></div>
  </AbsoluteFill>
);
// koin ditaruh satu-satu supaya tidak ada yang menutupi wajah atau kepala boss: [x, y, z, tinggi, putar, pipih]
const koin = (out: Stage, K: [number, number, number, number, number][]) => K.forEach(([x, y, z, h, r]) => tempel(out, { cv: cvG, id: "koinG" }, x, y, z, h, r, 1, false, 18.2));
export const SAMPUL: Record<string, Sampul> = {
  a: { // varian: empat boss di belakang gunung emas, tokoh bersorak di depan
    place: "evilwar", t: 1.2, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      const B: [string, number, number, number, string, number][] = [["nulgath", -0.98, 1.3, 2.45, "#ff5a3a", -1.2], ["gramiel", 1.0, 1.42, 2.3, "#9fd4ff", -1.2], ["wrathguard", -1.0, 0.36, 1.4, "#4ad8e8", 0], ["binky", 0.98, 0.42, 1.12, "#7bff5a", 0]];
      for (const [n, x, y, h, c, z] of B) { cahaya(out, x, y + h * 0.55, z - 0.5, h * 1.7, c, 0.6); boss(out, n, [x, y, z], t, { bay: 0 }, h); }
      cahaya(out, 0, 0.9, 1.2, 4, "#ffd24a", 0.6); gunung(out, t, 0, 2.2, 0.95); koin(out, [[-0.02, 3.35, 0.5, 0.3, 0.2], [-1.72, 3.5, 0.5, 0.26, -0.3], [0.05, 2.62, 0.5, 0.24, 0.4], [1.72, 3.62, 0.5, 0.24, 0.3], [-1.74, 1.75, 0.6, 0.26, 0.5], [1.76, 1.72, 0.6, 0.24, -0.4], [-1.55, 0.3, 1, 0.26, 0.1], [1.5, 0.22, 1, 0.28, -0.2]]);
      main(out, cam, t, "hero", [0, 0.02, 4.1], { expr: "laugh", sj: null, arms: "cheer", look: 0, noBlob: true }); debu(out, t, 22, cvBara, "bara", [-3, 3, 0, 5, 1], 0.6, 0.18);
    } }),
    Teks: () => <Judul pil="7 TEMPAT TERCEPAT"><Besar s="FARMING GOLD" px={146} g={["#fff2a6", "#ff9a1f"]} st={0.14} /></Judul>,
  },
  b: { // varian: gunung emas raksasa, Nulgath mengintai, tokoh di puncak kegirangan
    place: "museum", t: 2.0, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      cahaya(out, 0, 2.2, -1.6, 9, "#ffd24a", 0.7);
      for (const [n, x, y, h, c] of [["nulgath", -1.0, 0.75, 3.0, "#ff5a3a"], ["binky", 0.86, 1.72, 1.42, "#7bff5a"]] as [string, number, number, number, string][]) { cahaya(out, x, y + h * 0.5, -1.5, h * 1.5, c, 0.55); boss(out, n, [x, y, -1], t, { bay: 0 }, h); }
      gunung(out, t, 0, 0.8, 1.75); koin(out, [[0.12, 3.5, 0.5, 0.34, 0.2], [-1.74, 3.45, 0.5, 0.3, -0.3], [1.7, 3.55, 0.5, 0.32, 0.3], [-1.76, 1.95, 0.6, 0.3, 0.5], [1.74, 1.55, 0.6, 0.3, -0.4], [-1.7, 0.95, 1, 0.34, 0.1], [1.62, 0.75, 1.2, 0.34, -0.2], [0.95, 3.75, 0.4, 0.24, -0.5]]);
      main(out, cam, t, "hero", [0, 0.02, 3.9], { expr: "laugh", sj: null, arms: "cheer", look: 0, noBlob: true });
    } }),
    Teks: () => <Judul pil="SEKALI SETOR!"><Besar s="52 JUTA GOLD" px={158} g={["#fff2a6", "#ff9a1f"]} st={0.14} /></Judul>,
  },
};
