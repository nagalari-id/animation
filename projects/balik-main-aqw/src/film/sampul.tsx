// Gambar sampul (thumbnail TikTok). Profil TikTok memotongnya jadi 3:4 (y 240-1680): judul dan wajah harus ada di dalamnya.
// Jumlah tayangan menutupi pojok kiri bawah potongan itu, jadi jangan taruh teks di sana.
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile } from "remotion";
import { Stage, CamInfo, panggung, boss, cahaya, cvSinar } from "./cast";
import { tempel } from "./barang";
import { og, kl, drakath, rune, bara, warnet } from "./adegan";
import { F1, EMAS, garis } from "./papan";
import type { Cam, Dof, Place3 } from "./story";
import "./tim";

export type Sampul = { place: Place3; t: number; cam: Cam; dof: Dof; isi: (id: number, t: number, cam: CamInfo) => Stage; Teks: React.FC };
export const VARIAN = () => (getInputProps() as { varian?: string }).varian ?? Object.keys(SAMPUL)[0];
// Huruf thumbnail channel: Lilita tebal, putih dan emas, garis hitam, pil merah polos. User minta gaya ini dipertahankan (bukan huruf logo AQW yang dipakai di dalam film).
const Besar: React.FC<{ s: string; px: number; c?: string; g?: [string, string]; st?: number }> = ({ s, px, c = "#fff", g, st = 0.15 }) => (
  <div style={{ position: "relative", fontFamily: F1, fontSize: px, lineHeight: 1.0, whiteSpace: "nowrap", textAlign: "center" }}>
    <span style={{ color: "#1a1016", ...garis(px * st), filter: "drop-shadow(0 8px 0 rgba(20,8,14,.55))" }}>{s}</span>
    <span style={{ position: "absolute", inset: 0, ...(g ? { backgroundImage: `linear-gradient(180deg, ${g[0]}, ${g[1]})`, WebkitBackgroundClip: "text", color: "transparent" } : { color: c }) }}>{s}</span>
  </div>
);
const Pil: React.FC<{ children: React.ReactNode; bg?: string; px?: number; st?: React.CSSProperties }> = ({ children, bg = "#d8322c", px = 84, st }) => (
  <div style={{ fontFamily: F1, fontSize: px, color: "#fff", background: bg, border: "6px solid #1a1016", borderRadius: 999, padding: "8px 34px 10px", whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(20,8,14,.45)", ...st }}>{children}</div>
);
const Judul: React.FC<{ pil: string; children: React.ReactNode; atas?: number; px?: number; y?: number; bg?: string }> = ({ pil, children, atas = 258, px = 84, y = 1530, bg = "#d8322c" }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(24,8,40,.88) 0%, rgba(24,8,40,.55) 24%, rgba(24,8,40,0) 40%, rgba(24,8,40,0) 74%, rgba(24,8,40,.75) 100%)" }} />
    <Img src={staticFile("merek/tulisan.webp")} style={{ position: "absolute", left: 300, top: 116, width: 480 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: atas, display: "flex", flexDirection: "column", alignItems: "center" }}>{children}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}><Pil px={px} bg={bg} st={garis(12)}>{pil}</Pil></div>
  </AbsoluteFill>
);
const sinar = (out: Stage, x: number, y: number, z: number, s: number, c: string, a = 0.5) => out.spr.push({ id: "sinar" + c, cv: cvSinar(c), x, y, z, w: s, h: s, rot: 0.2, add: true, alpha: a, order: 1.6 });
const CAM: Cam = { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 };
export const SAMPUL: Record<string, Sampul> = {
  misteri: { // varian: komentar "game apa ini", tokoh channel kaget di kiri, sosok Chaos Lord ke-13 di kanan
    place: "udrakath", t: 1.6, cam: CAM, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      cahaya(out, 0.7, 2.0, -1.2, 8, "#b04aff", 0.9); sinar(out, 0.72, 2.0, -1.6, 12, "#ff9aff", 0.4); rune(out, t, [0.1, 0, 0.6], 1, "#c060ff", 5.4); bara(out, t, 26, [-2.4, 2.4, 0, 4.6, 1.4], 0.16);
      tempel(out, { img: "barang/lord13", id: "lord13" }, 0.7, 1.72, 0.6, 2.86);
      kl(out, cam, t, "hero", [-0.74, 0.44, 2.2], { expr: "shock", sj: null, arms: "cheer", balik: false, look: 0.5, noBlob: true, sc: 1.08 });
    } }),
    Teks: () => <Judul pil="AYO BALIK MAIN AQW" px={82}><Besar s="GAME APA INI," px={122} st={0.16} /><div style={{ marginTop: -4 }}><Besar s="JIR?!" px={226} g={EMAS} st={0.13} /></div></Judul>,
  },
  warnet: { // varian: warnet 3D, pemain warnet dan armornya, judul nostalgia
    place: "warnet", t: 1.1, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 46, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      warnet(out, cam, t, (i) => (i < 4 ? { expr: i % 2 ? "laugh" : "grin" } : null));
      og(out, cam, t, "biru", [-0.74, 0.32, 2.2], { expr: "shock", arms: "cheer", facing: 1, noBlob: true, sc: 1.0 }); cahaya(out, 0.62, 1.4, 1.2, 3.4, "#5fc4ff", 0.22); kl(out, cam, t, "hero", [0.62, 0.32, 2.0], { expr: "grin", balik: false, naik: [104, 14], ang: 0.1, noBlob: true, sc: 0.98 });
    } }),
    Teks: () => <Judul pil="SEKARANG BISA DI HP" px={84}><Besar s="GAME WARNET INI" px={106} st={0.16} /><div style={{ marginTop: -2 }}><Besar s="BELUM MATI?!" px={146} g={EMAS} st={0.13} /></div></Judul>,
  },
  balik: { // varian: Sepulchure dan Ultra Drakath mengapit tokoh channel, Gravelyn di belakang
    place: "udrakath", t: 1.3, cam: CAM, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      cahaya(out, 0, 2.2, -1.6, 9, "#c060ff", 0.7); sinar(out, 0, 2.2, -2.2, 13, "#ffd24a", 0.4); rune(out, t, [0, 0, 0.6], 1, "#c060ff", 5.6); bara(out, t, 26, [-2.4, 2.4, 0, 4.6, 1.4], 0.16);
      boss(out, "sepulchure", [-0.92, 0.4, 0], t, { bay: 0 }, 2.95); drakath(out, t, [1.0, 0.4, -0.2], { sc: 1.02 });
      kl(out, cam, t, "hero", [0.06, 0.42, 2.6], { expr: "laugh", sj: null, arms: "cheer", balik: false, noBlob: true, sc: 0.8 });
    } }),
    Teks: () => <Judul pil="SEKARANG ADA DI ANDROID" px={70}><Besar s="KENAPA HARUS" px={112} st={0.16} /><div style={{ marginTop: -2 }}><Besar s="BALIK KE AQW?" px={138} g={EMAS} st={0.13} /></div></Judul>,
  },
};
