// Gambar sampul (thumbnail TikTok). Profil TikTok memotongnya jadi 3:4 (y 240-1680): judul dan wajah harus ada di dalamnya.
// Jumlah tayangan menutupi pojok kiri bawah potongan itu, jadi jangan taruh teks di sana.
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile } from "remotion";
import { Stage, CamInfo, SIAP, panggung, boss, cahaya, cvSinar } from "./cast";
import { pedang, tanda } from "./nulgath";
import { kl, rune, bara } from "./adegan";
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
const api = (out: Stage, t: number, x: number, c = "#ff3a1a") => { cahaya(out, x, 2.0, -1.2, 8, c, 0.9); sinar(out, x + 0.1, 2.0, -1.6, 12, "#ff9a5a", 0.35); rune(out, t, [x - 0.3, 0, 0.6], 1, "#ff4a2a", 5.4); bara(out, t, 26); };
export const SAMPUL: Record<string, Sampul> = {
  pedang: { // varian: Nulgath utuh di kanan, tokoh channel kaget di kiri
    place: "unulgath", t: 1.4, cam: CAM, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => { api(out, t, 0.5); pedang(out, t, [-0.26, 0.95, -0.6], [[0, "marah"]], { sc: 0.98 }); cahaya(out, -0.26, 2.3, -0.9, 4, "#ff3a1a", 0.8); boss(out, "nulgath", [0.92, 0.42, -0.2], t, { bay: 0 }, 2.95); kl(out, cam, t, "hero", [-0.88, 0.44, 2.2], { expr: "shock", sj: null, arms: "cheer", balik: false, look: 0.5, noBlob: true, sc: 1.0 }); } }),
    Teks: () => <Judul pil="ULTRA NULGATH" px={92}><Besar s="JANGAN HANCURIN" px={104} st={0.16} /><div style={{ marginTop: -2 }}><Besar s="PEDANGNYA!" px={160} g={EMAS} st={0.13} /></div></Judul>,
  },
  tim: { // varian: Nulgath besar di tengah, pedang menyala, empat pemain di depannya
    place: "unulgath", t: 1.4, cam: CAM, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      api(out, t, 0.0); boss(out, "nulgath", [-0.42, 0.72, -0.4], t, { bay: 0 }, 2.75); pedang(out, t, [1.25, 1.15, -0.2], [[0, "marah"]], { sc: 0.8 }); cahaya(out, 1.25, 2.3, -0.5, 4, "#ff3a1a", 0.8);
      (["loo", "lr", "dot", "dot2"] as const).forEach((n, i) => kl(out, cam, t + i * 0.3, n, [-1.04 + 0.67 * i, 0.42, 2.2 + (i % 2) * 0.12], { expr: "stern", balik: i > 1, sc: 0.7, noBlob: true, k: SIAP }));
    } }),
    Teks: () => <Judul pil="TIM + POLA TAUNT" px={88}><Besar s="CARA NGALAHIN" px={118} st={0.16} /><div style={{ marginTop: -2 }}><Besar s="ULTRA NULGATH" px={136} g={EMAS} st={0.14} /></div></Judul>,
  },
  jam: { // varian: pedang menyala besar, jam 45, tokoh channel panik
    place: "unulgath", t: 1.4, cam: CAM, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      api(out, t, 0.6); pedang(out, t, [0.88, 0.5, 0.2], [[0, "marah"]], { sc: 1.1 }); cahaya(out, 0.88, 2.1, -0.2, 5, "#ff3a1a", 0.9);
      tanda(out, 1.0, 0, "jam45", -0.02, 2.5, 1.4, 1.0, "#ffb03a", 0.5); kl(out, cam, t, "hero", [-0.82, 0.44, 2.2], { expr: "shock", sj: null, arms: "cheer", balik: false, look: 0.5, noBlob: true, sc: 0.95 });
    } }),
    Teks: () => <Judul pil="ULTRA NULGATH" px={92}><Besar s="45 DETIK" px={176} g={EMAS} st={0.13} /><div style={{ marginTop: -6 }}><Besar s="LANGSUNG MATI!" px={116} st={0.16} /></div></Judul>,
  },
};
