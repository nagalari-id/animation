// Gambar sampul (thumbnail TikTok). Profil TikTok memotongnya jadi 3:4 (y 240-1680): judul, wajah, dan boss harus ada di dalamnya.
// Jumlah tayangan menutupi pojok kiri bawah potongan itu, jadi jangan taruh teks di sana. Judul paling banyak 3-5 kata, boss/isi utamanya harus kelihatan utuh.
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile } from "remotion";
import { Stage, CamInfo, panggung, boss, main, cahaya, debu, cvBara, cvSinar, label } from "./cast";
import { gunung, tempel, cvG } from "./barang";
import { Besar, Pil, garis } from "./papan";
import type { Cam, Dof, Place3 } from "./story";

export type Sampul = { place: Place3; t: number; cam: Cam; dof: Dof; isi: (id: number, t: number, cam: CamInfo) => Stage; Teks: React.FC };
export const VARIAN = () => (getInputProps() as { varian?: string }).varian ?? Object.keys(SAMPUL)[0];
const Judul: React.FC<{ pil: string; children: React.ReactNode; atas?: number; px?: number; y?: number }> = ({ pil, children, atas = 262, px = 84, y = 1524 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,4,8,.8) 0%, rgba(20,4,8,.45) 22%, rgba(20,4,8,0) 36%, rgba(20,4,8,0) 74%, rgba(20,4,8,.7) 100%)" }} />
    <Img src={staticFile("merek/tulisan.webp")} style={{ position: "absolute", left: 300, top: 116, width: 480 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: atas, display: "flex", flexDirection: "column", alignItems: "center" }}>{children}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}><Pil px={px} bg="#d8322c" st={garis(12)}>{pil}</Pil></div>
  </AbsoluteFill>
);
// koin ditaruh satu-satu supaya tidak ada yang menutupi wajah atau kepala boss: [x, y, z, tinggi, putar, pipih]
const koin = (out: Stage, K: [number, number, number, number, number][]) => K.forEach(([x, y, z, h, r]) => tempel(out, { cv: cvG, id: "koinG" }, x, y, z, h, r, 1, false, 18.2));
/** sinar berputar besar di belakang isi utama */
const sinar = (out: Stage, x: number, y: number, z: number, s: number, c: string, a = 0.5) => out.spr.push({ id: "sinar" + c, cv: cvSinar(c), x, y, z, w: s, h: s, rot: 0.2, add: true, alpha: a, order: 1.6 });
export const SAMPUL: Record<string, Sampul> = {
  utama: { // varian: tokoh bersorak di gunung emas, diapit tiga boss
    place: "udrakath", t: 1.2, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      cahaya(out, 0, 1.9, -1.8, 9, "#a03aff", 0.85); sinar(out, 0, 1.9, -1.6, 10, "#ffd24a", 0.55); cahaya(out, 0, 1.4, -1.4, 5.5, "#ffb52e", 0.6);
      for (const [n, x, y, h, c] of [["nulgath", -1.18, 0.76, 2.5, "#ff5a3a"], ["gramiel", 1.02, 0.74, 2.2, "#9fd4ff"], ["beast_depan", 0, 2.36, 0.98, "#5fa8ff"]] as [string, number, number, number, string][]) { cahaya(out, x, y + h * 0.5, -0.5, h * 1.5, c, 0.6); if (n === "beast_depan") tempel(out, { img: n, id: n }, x, y + h * 0.5, 0, h); else boss(out, n, [x, y, 0], t, { bay: 0 }, h); }
      gunung(out, t, -1.05, 0.5, 0.95); gunung(out, t, 1.05, 0.5, 0.95); gunung(out, t, 0, 0.8, 1.35); cahaya(out, 0, 0.9, 1.2, 4, "#ffd24a", 0.5);
      koin(out, [[-1.78, 3.3, 0.4, 0.27, -0.3], [1.78, 3.28, 0.4, 0.27, 0.3], [-0.42, 2.32, 0.5, 0.2, 0.4], [0.42, 2.36, 0.5, 0.2, -0.4], [-1.76, 0.62, 1, 0.26, 0.3], [1.74, 0.7, 1, 0.26, -0.3]]);
      main(out, cam, t, "hero", [0, 0.37, 1.9], { expr: "laugh", sj: null, arms: "cheer", look: 0, noBlob: true }); debu(out, t, 18, cvBara, "bara", [-3, 3, 0, 5, 1], 0.5, 0.15);
    } }),
    Teks: () => <Judul pil="52 JUTA SEKALI SETOR!" px={78}><Besar s="FARMING GOLD" px={148} g={["#fff2a6", "#ff9a1f"]} st={0.15} /><div style={{ marginTop: -6 }}><Besar s="TERCEPAT!" px={168} st={0.15} /></div></Judul>,
  },
  misteri: { // varian: quest rahasia, siluet NPC bertanda tanya, tokoh kaget di depan gunung emas
    place: "museum", t: 2.0, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      cahaya(out, 0.7, 2.0, -1.6, 8, "#ffd24a", 0.8); sinar(out, 0.75, 2.0, -1.4, 8, "#fff0b0", 0.6);
      gunung(out, t, 0, 0.5, 1.5); gunung(out, t, -1.2, 0.5, 0.8); gunung(out, t, 1.25, 0.5, 0.8); boss(out, "trissa", [0.78, 0.45, 1.2], t, { bay: 0, tint: [0.02, 0.02, 0.05] }, 2.35); label(out, "?", 0.76, 2.12, 1.5, 0.95, "#ffd24a", 1);
      koin(out, [[-1.72, 2.85, 0.5, 0.3, -0.3], [1.72, 2.75, 0.5, 0.3, 0.3], [1.72, 1.2, 1, 0.3, -0.4], [-1.74, 1.3, 1, 0.26, 0.2]]);
      main(out, cam, t, "hero", [-0.64, 0.62, 2.9], { expr: "shock", sj: null, arms: "cheer", look: 0.5, noBlob: true });
    } }),
    Teks: () => <Judul pil="FARMING GOLD TERCEPAT" px={76}><Besar s="1 QUEST DAPAT" px={108} st={0.16} /><div style={{ marginTop: -4 }}><Besar s="52 JUTA?!" px={222} g={["#fff2a6", "#ff9a1f"]} st={0.13} /></div></Judul>,
  },
};
