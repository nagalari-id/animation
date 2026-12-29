// Gambar sampul (thumbnail TikTok). Profil TikTok memotongnya jadi 3:4 (y 240-1680): judul dan wajah harus ada di dalamnya.
// Jumlah tayangan menutupi pojok kiri bawah potongan itu, jadi jangan taruh teks di sana.
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile } from "remotion";
import { Stage, CamInfo, panggung, cahaya, cvSinar } from "./cast";
import { tempel } from "./barang";
import { og, kl, drakath, rune, bara, warnet } from "./adegan";
import { Besar, Pil, garis } from "./papan";
import type { Cam, Dof, Place3 } from "./story";
import "./tim";

export type Sampul = { place: Place3; t: number; cam: Cam; dof: Dof; isi: (id: number, t: number, cam: CamInfo) => Stage; Teks: React.FC };
export const VARIAN = () => (getInputProps() as { varian?: string }).varian ?? Object.keys(SAMPUL)[0];
const Judul: React.FC<{ pil: string; children: React.ReactNode; atas?: number; px?: number; y?: number; bg?: string }> = ({ pil, children, atas = 258, px = 84, y = 1530, bg = "#d8322c" }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(24,8,40,.88) 0%, rgba(24,8,40,.55) 24%, rgba(24,8,40,0) 40%, rgba(24,8,40,0) 74%, rgba(24,8,40,.75) 100%)" }} />
    <Img src={staticFile("merek/tulisan.webp")} style={{ position: "absolute", left: 300, top: 116, width: 480 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: atas, display: "flex", flexDirection: "column", alignItems: "center" }}>{children}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}><Pil px={px} bg={bg} st={garis(12)}>{pil}</Pil></div>
  </AbsoluteFill>
);
/** kartu komentar seperti di pembuka video (tanpa nama penulis) */
const Komentar: React.FC<{ s: string; px?: number }> = ({ s, px = 104 }) => (
  <div style={{ position: "relative", background: "#ffffff", borderRadius: 38, padding: "24px 46px 30px", boxShadow: "0 14px 40px rgba(0,0,0,.55)", transform: "rotate(-2deg)", fontFamily: "Baloo, sans-serif", fontWeight: 800 }}>
    <div style={{ fontSize: 40, color: "#8a8a92", lineHeight: 1.1 }}>Balas komentar</div><div style={{ fontSize: px, color: "#14141a", lineHeight: 1.05, whiteSpace: "nowrap" }}>{s}</div>
    <div style={{ position: "absolute", left: 84, bottom: -38, width: 0, height: 0, borderLeft: "0 solid transparent", borderRight: "54px solid transparent", borderTop: "42px solid #ffffff" }} />
  </div>
);
const sinar = (out: Stage, x: number, y: number, z: number, s: number, c: string, a = 0.5) => out.spr.push({ id: "sinar" + c, cv: cvSinar(c), x, y, z, w: s, h: s, rot: 0.2, add: true, alpha: a, order: 1.6 });
const CAM: Cam = { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 };
export const SAMPUL: Record<string, Sampul> = {
  komentar: { // varian: balas komentar, tokoh channel kaget di kiri, siluet Chaos Lord ke-13 di kanan
    place: "udrakath", t: 1.6, cam: CAM, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      cahaya(out, 0.7, 2.0, -1.2, 8, "#b04aff", 0.9); sinar(out, 0.72, 2.0, -1.6, 12, "#ff9aff", 0.4); rune(out, t, [0.1, 0, 0.6], 1, "#c060ff", 5.4); bara(out, t, 26, [-2.4, 2.4, 0, 4.6, 1.4], 0.16);
      tempel(out, { img: "barang/lord13", id: "lord13" }, 0.68, 1.86, 0.6, 3.1);
      kl(out, cam, t, "hero", [-0.74, 0.44, 2.2], { expr: "shock", sj: null, arms: "cheer", balik: false, look: 0.5, noBlob: true, sc: 1.08 });
    } }),
    Teks: () => <Judul pil="13 PENJAHAT, 1 KEJUTAN" px={74} atas={268}><Komentar s="Game apa ini, jir?" /></Judul>,
  },
  warnet: { // varian: warnet 3D, pemain warnet dan armornya, judul nostalgia
    place: "warnet", t: 1.1, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 46, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      warnet(out, cam, t, (i) => (i < 4 ? { expr: i % 2 ? "laugh" : "grin" } : null));
      og(out, cam, t, "biru", [-0.74, 0.32, 2.2], { expr: "shock", arms: "cheer", facing: 1, noBlob: true, sc: 1.06 }); cahaya(out, 0.62, 1.4, 1.2, 3.4, "#5fc4ff", 0.22); kl(out, cam, t, "hero", [0.62, 0.32, 2.0], { expr: "grin", balik: false, naik: [118, 20], ang: 0.1, noBlob: true, sc: 1.06 });
    } }),
    Teks: () => <Judul pil="SEKARANG BISA DI HP" px={84}><Besar s="GAME WARNET INI" px={106} l="perak" /><div style={{ marginTop: -6 }}><Besar s="BELUM MATI?!" px={146} l="emas" /></div></Judul>,
  },
  lord: { // varian: Ultra Drakath besar di tengah, 13 Chaos Lord
    place: "udrakath", t: 1.3, cam: CAM, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      sinar(out, 0.2, 2.2, -2.2, 13, "#c060ff", 0.4); rune(out, t, [0.1, 0, 0.6], 1, "#c060ff", 5.6); bara(out, t, 26, [-2.4, 2.4, 0, 4.6, 1.4], 0.16);
      drakath(out, t, [0.42, 0.5, 0.2], { sc: 1.26 }); kl(out, cam, t, "hero", [-0.84, 0.34, 2.5], { expr: "shock", sj: null, arms: "cheer", balik: false, noBlob: true, sc: 0.98 });
    } }),
    Teks: () => <Judul pil="GAME APA INI?" px={92}><Besar s="13 PENJAHAT," px={138} l="perak" /><div style={{ marginTop: -6 }}><Besar s="1 RAHASIA" px={184} l="ungu" /></div></Judul>,
  },
};
