// Gambar sampul (thumbnail TikTok). Profil TikTok memotongnya jadi 3:4 (y 240-1680): judul dan wajah harus ada di dalamnya.
// Jumlah tayangan menutupi pojok kiri bawah potongan itu, jadi jangan taruh teks di sana.
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile } from "remotion";
import { Stage, CamInfo, panggung, boss, main, cahaya, debu, label, cvBara, cvSinar, cvRune } from "./cast";
import { Besar, Pil, garis } from "./papan";
import type { Cam, Dof, Place3, V3 } from "./story";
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
/** latar polos bercahaya di belakang tokoh, supaya enam class langsung terbaca di ukuran kecil */
const tirai = (out: Stage, a: string, b: string, c: string) => { out.spr.push({ id: "lantai", cv: [64, 256, (_p, g) => { const r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, a); r.addColorStop(0.45, b); r.addColorStop(1, c); g.fillStyle = r; g.fillRect(0, 0, 64, 256); }], x: 0, y: 0.04, z: 2.2, w: 14, h: 9.6, flat: true, alpha: 0.9, order: 1.1 }); out.spr.push({ id: "tirai", cv: [256, 512, (_p, g) => { const r = g.createRadialGradient(128, 250, 10, 128, 250, 300); r.addColorStop(0, a); r.addColorStop(0.4, b); r.addColorStop(1, c); g.fillStyle = r; g.fillRect(0, 0, 256, 512); }], x: 0, y: 1.9, z: -3.2, w: 12, h: 18, alpha: 0.95, order: 1.2 }); };
const sinar = (out: Stage, x: number, y: number, z: number, s: number, c: string, a = 0.5) => out.spr.push({ id: "sinar" + c, cv: cvSinar(c), x, y, z, w: s, h: s, rot: 0.2, add: true, alpha: a, order: 1.6 });
/** tokoh jadi siluet gelap (gambar class yang dirahasiakan) */
const siluet = (out: Stage, isi: () => void, c = "#0b0618") => { const n0 = out.places.length, n1 = out.spr.length; isi(); for (const x of out.spr.slice(n1)) if (!x.add) x.tint = [0.03, 0.02, 0.06]; for (const pl of out.places.slice(n0)) { const d = pl.draw; pl.key += "#siluet"; pl.draw = (p) => { d(p); const g = p.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.globalAlpha = 0.94; g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }; } };
export const SAMPUL: Record<string, Sampul> = {
  utama: { // varian: King's Echo di tengah depan, lima class lain mengapit, naga di belakang
    place: "takhta", t: 1.2, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      tirai(out, "#c050ff", "#5a1c98", "#1c0a38"); sinar(out, 0.1, 2.0, -2.8, 13, "#ffd24a", 0.4); cahaya(out, 0.1, 2.3, -1.6, 6, "#ffc83a", 0.7);
      boss(out, "corvak", [0.62, 0.62, -2.0], t, { bay: 0 }, 3.75); debu(out, t, 26, cvBara, "bara", [-2.4, 2.4, 0, 4.6, 1.4], 0.6, 0.16);
      const P: [string, V3, string][] = [["ap", [-1.32, 0.62, -0.5], "grin"], ["lr", [1.12, 0.72, -0.5], "grin"], ["sh", [-1.34, 0.12, 0.9], "laugh"], ["loo", [1.36, 0.12, 0.9], "smile"], ["sc", [0.72, 0.12, 1.1], "grin"]];
      for (const [n, p, e] of P.slice(0, 4)) main(out, cam, t, n, p, { expr: e as "grin", sj: null, balik: p[0] > 0, noBlob: true, sc: 0.86 });
      main(out, cam, t, "sc", [-0.78, 0.2, 1.5], { expr: "grin", sj: null, noBlob: true, sc: 0.86 });
      main(out, cam, t, "ke", [0.24, 0.26, 2.0], { expr: "grin", naik: [118, 20], ang: 0.1, noBlob: true, sc: 1.06 });
    } }),
    Teks: () => <Judul pil="+ SKILL, COMBO, CARA DAPAT" px={64}><Besar s="6 CLASS WAJIB" px={150} g={["#fff2a6", "#ff9a1f"]} st={0.14} /><div style={{ marginTop: -2 }}><Besar s="DI AQW!" px={168} st={0.14} /></div></Judul>,
  },
  kosong: { // varian: enam class rapi dua baris, tanpa naga
    place: "takhta", t: 2.0, cam: { pos: [0, 1.9, 9.6], look: [0, 1.95, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      tirai(out, "#ff7a3a", "#b0202c", "#30081a"); sinar(out, 0, 2.0, -2.8, 13, "#ffd24a", 0.45); cahaya(out, 0, 2.2, -1.6, 7, "#ffb03a", 0.6); debu(out, t, 24, cvBara, "bara", [-2.4, 2.4, 0, 4.6, 1.4], 0.6, 0.16);
      const P: [string, V3, string][] = [["ap", [-1.4, 1.35, -0.9], "grin"], ["lr", [0, 1.45, -0.9], "grin"], ["ke", [1.4, 1.35, -0.9], "grin"], ["sh", [-1.3, 0, 1.2], "laugh"], ["sc", [0, -0.05, 1.5], "grin"], ["loo", [1.3, 0, 1.2], "smile"]];
      for (const [n, p, e] of P) { out.spr.push({ id: "rune#ffd24a", cv: cvRune("#ffd24a"), x: p[0], y: p[1] + 0.05, z: p[2], w: 1.7, h: 1.7, flat: true, add: true, alpha: 0.8, glow: 1.3, order: 2 }); main(out, cam, t, n, p, { expr: e as "grin", sj: null, balik: p[0] > 0.2, noBlob: true, sc: 1.02 }); }
    } }),
    Teks: () => <Judul pil="KAMU PUNYA BERAPA?" px={84}><Besar s="6 CLASS WAJIB" px={150} g={["#fff2a6", "#ff9a1f"]} st={0.14} /><div style={{ marginTop: -2 }}><Besar s="JANGAN SALAH FARMING!" px={86} st={0.15} /></div></Judul>,
  },
  misteri: { // varian: siluet King's Echo bertanda tanya, tokoh channel kaget di depannya
    place: "takhta", t: 1.6, cam: { pos: [0, 1.8, 9], look: [0, 1.9, 0], fov: 42, roll: 0 }, dof: { f: 0, cInf: 0 },
    isi: panggung({ 0: (t, cam, out) => {
      tirai(out, "#4fd8ff", "#1450b8", "#081238"); sinar(out, 0.72, 2.0, -2.6, 14, "#ffe27a", 0.55); cahaya(out, 0.72, 2.0, -1.2, 7.5, "#ffd24a", 0.95); debu(out, t, 24, cvBara, "bara", [-2.4, 2.4, 0, 4.6, 1.4], 0.6, 0.16);
      siluet(out, () => main(out, cam, t, "ke", [0.76, 0.42, 1.2], { expr: "stern", naik: [22, 20], ang: 0.12, noBlob: true, sc: 1.32 })); label(out, "?", 0.76, 2.12, 2.0, 1.05, "#ffd24a", 1);
      main(out, cam, t, "hero", [-0.74, 0.5, 2.4], { expr: "shock", sj: null, arms: "cheer", look: 0.5, noBlob: true, sc: 1.06 });
    } }),
    Teks: () => <Judul pil="6 CLASS WAJIB AQW" px={92}><Besar s="KAMU PUNYA" px={124} st={0.16} /><div style={{ marginTop: -4 }}><Besar s="CLASS INI?!" px={176} g={["#fff2a6", "#ff9a1f"]} st={0.13} /></div></Judul>,
  },
};
