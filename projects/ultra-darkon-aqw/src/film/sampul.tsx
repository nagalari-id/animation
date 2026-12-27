// Gambar sampul (thumbnail TikTok). Profil TikTok memotongnya jadi 3:4 (y 240-1680): judul, wajah, dan boss harus ada di dalamnya.
// Jumlah tayangan menutupi pojok kiri bawah potongan itu, jadi jangan taruh teks di sana. Judul paling banyak 3-5 kata, boss/isi utamanya harus kelihatan utuh.
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile } from "remotion";
import { Stage, CamInfo, panggung, boss, main, cahaya, debu, cvBara, cvSinar } from "./cast";
import { Kartu } from "./teks";
import { Besar, Pil, garis, F1 } from "./papan";
import type { Cam, Dof, Place3 } from "./story";

export type Sampul = { place: Place3; t: number; cam: Cam; dof: Dof; isi: (id: number, t: number, cam: CamInfo) => Stage; Teks: React.FC };
export const VARIAN = () => (getInputProps() as { varian?: string }).varian ?? Object.keys(SAMPUL)[0];
const Judul: React.FC<{ pil: string; children: React.ReactNode; atas?: number; px?: number; y?: number; bg?: string }> = ({ pil, children, atas = 262, px = 84, y = 1524, bg = "#d8322c" }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,4,8,.85) 0%, rgba(20,4,8,.5) 22%, rgba(20,4,8,0) 38%, rgba(20,4,8,0) 72%, rgba(20,4,8,.75) 100%)" }} />
    <Img src={staticFile("merek/tulisan.webp")} style={{ position: "absolute", left: 300, top: 116, width: 480 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: atas, display: "flex", flexDirection: "column", alignItems: "center" }}>{children}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}><Pil px={px} bg={bg} st={garis(12)}>{pil}</Pil></div>
  </AbsoluteFill>
);
/** tirai merah gelap di belakang boss: arena aslinya putih, boss hitamnya jadi lebih menonjol */
const tirai = (out: Stage) => { out.spr.push({ id: "lantai", cv: [64, 256, (_p, g) => { const r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, "#d8321e"); r.addColorStop(0.45, "#7a1220"); r.addColorStop(1, "#2a0812"); g.fillStyle = r; g.fillRect(0, 0, 64, 256); }], x: 0, y: 0.04, z: 2.2, w: 14, h: 9.6, flat: true, alpha: 0.88, order: 1.1 }); out.spr.push({ id: "tirai", cv: [256, 512, (_p, g) => { const r = g.createRadialGradient(128, 250, 10, 128, 250, 300); r.addColorStop(0, "#ff5a2a"); r.addColorStop(0.35, "#c01826"); r.addColorStop(0.8, "#4a0a1c"); r.addColorStop(1, "#22060f"); g.fillStyle = r; g.fillRect(0, 0, 256, 512); }], x: 0, y: 1.9, z: -2.6, w: 11, h: 17, alpha: 0.93, order: 1.2 }); };
const sinar = (out: Stage, x: number, y: number, z: number, s: number, c: string, a = 0.5) => out.spr.push({ id: "sinar" + c, cv: cvSinar(c), x, y, z, w: s, h: s, rot: 0.2, add: true, alpha: a, order: 1.6 });
const TIP: [string, string, string][] = [["FASE 1", "#2f6fd0", "Heal gantian. Turunin di bawah 70% dalam 1 menit"], ["FASE 2", "#7a3fd0", "Taunt gantian. Jangan kena sabit 3 kali"], ["LEDAKAN", "#e0761c", "Stop skill 5 di 12 juta, pakai lagi di 4,7 juta"], ["FASE 3", "#d8322c", "Bertahan 50 detik, baru serang habis-habisan"]];
export const SAMPUL: Record<string, Sampul> = {
  utama: { // varian: Darkon besar di tengah, dua pemain kaget di depan
    place: "udarkon", t: 1.2, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      tirai(out); sinar(out, 0.2, 2.2, -1.8, 11, "#ff8a3a", 0.42); cahaya(out, 0.2, 2.4, -1.5, 6, "#ff4a2a", 0.7);
      boss(out, "darkon", [0.42, 0.42, -0.6], t, { bay: 0 }, 3.15); debu(out, t, 26, cvBara, "bara", [-2.4, 2.4, 0, 4.6, 1.4], 0.6, 0.17);
      main(out, cam, t, "lr", [-0.92, 0.36, 1.6], { expr: "shock", look: 0.4, noBlob: true }); main(out, cam, t, "loo", [1.04, 0.36, 1.6], { expr: "stern", look: -0.3, noBlob: true });
    } }),
    Teks: () => <Judul pil="DARAHNYA NAMBAH LAGI?!" px={74}><Besar s="CARA NGALAHIN" px={122} st={0.15} /><div style={{ marginTop: -6 }}><Besar s="ULTRA DARKON" px={152} g={["#fff2a6", "#ff9a1f"]} st={0.14} /></div></Judul>,
  },
  panik: { // varian: jangan panik, darah boss balik ke 90%
    place: "udarkon", t: 2.0, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      tirai(out); sinar(out, 0.6, 2.0, -1.8, 11, "#ffb04a", 0.36); cahaya(out, 0.7, 2.0, -1.5, 6, "#3fe070", 0.55);
      boss(out, "darkon", [0.78, 0.4, -0.4], t, { bay: 0 }, 2.75); debu(out, t, 20, cvBara, "bara", [-2.4, 2.4, 0, 4.6, 1.4], 0.6, 0.16);
      main(out, cam, t, "sc", [-0.74, 0.42, 2.2], { expr: "shock", sj: null, arms: "cheer", look: 0.5, noBlob: true });
    } }),
    Teks: () => <Judul pil="CARA NGALAHIN ULTRA DARKON" px={64}><Besar s="JANGAN PANIK!" px={138} g={["#fff2a6", "#ff9a1f"]} st={0.15} /><div style={{ marginTop: 14, position: "relative", width: 900, height: 104, borderRadius: 26, border: "11px solid #1a1016", background: "#3a1a22", overflow: "hidden", boxShadow: "0 0 0 7px #7dffa0, 0 14px 0 rgba(20,8,14,.45)" }}><div style={{ width: "90%", height: "100%", background: "linear-gradient(180deg,#d6ffb8,#43c95a)" }} /><div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><Besar s={"20% JADI 90%"} px={78} st={0.16} /></div></div></Judul>,
  },
  kartu: { // varian: kartu tim lengkap untuk diposting atau dipin, bukan sampul
    place: "udarkon", t: 1.0, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, _cam, out) => { tirai(out); debu(out, t, 20, cvBara, "bara", [-2.4, 2.4, 0, 4.6, 1.4], 0.6, 0.16); } }),
    Teks: () => <AbsoluteFill style={{ background: "rgba(24,8,16,.45)" }}><Img src={staticFile("merek/tulisan.webp")} style={{ position: "absolute", left: 340, top: 40, width: 400 }} /><div style={{ position: "absolute", left: 34, top: 136 }}><Kartu /></div>
      <div style={{ position: "absolute", left: 34, right: 34, top: 1395, display: "flex", flexDirection: "column", gap: 14 }}>{TIP.map(([a, c, b]) => <div key={a} style={{ display: "flex", alignItems: "center", gap: 18, height: 104, borderRadius: 26, background: "#fff6e2", border: "7px solid #1a1016", padding: "0 20px" }}><div style={{ fontFamily: F1, fontSize: 38, color: "#fff", background: c, borderRadius: 16, width: 184, textAlign: "center", padding: "8px 0 12px", flexShrink: 0 }}>{a}</div><span style={{ fontFamily: F1, fontSize: 34, color: "#2a1a22", whiteSpace: "nowrap" }}>{b}</span></div>)}</div></AbsoluteFill>,
  },
};
