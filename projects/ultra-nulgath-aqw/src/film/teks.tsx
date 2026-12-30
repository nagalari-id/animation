// Teks film uji. Komponen BarNulgath (dua bar darah + ikon taunt), PapanAura (tiruan menu Advanced Options), dan Baris tim tetap dipakai di film jadinya.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useF } from "./frame";
import { pop, clamp01 } from "./gerak";
import { SHOTS, A } from "./story";
import { Muncul, Besar, Pil, Panel, F3 } from "./papan";

const gbr = (n: string) => staticFile(`aqw/${n}.webp`), B = (i: number) => SHOTS[i - 1].b / 30;
/** bar darah boss seperti di game: nama, sisa darah, angka */
const Bar1: React.FC<{ nama: string; v: number; s: string; W: number; c: [string, string]; ikon?: string }> = ({ nama, v, s, W, c, ikon }) => (
  <div style={{ width: W, position: "relative" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: "0 12px 4px", fontFamily: F3, fontWeight: 700, fontSize: 42, color: "#fff6e2", textShadow: "0 0 6px #1a0805, 0 4px 0 #1a0805, 0 0 3px #1a0805", whiteSpace: "nowrap" }}><span>{nama}</span><span style={{ color: "#ffd86a" }}>{s}</span></div>
    <div style={{ height: 46, borderRadius: 12, border: "4px solid #d9a441", outline: "4px solid #1a0805", background: "#2a0c10", overflow: "hidden" }}><div style={{ width: `${Math.max(1, v * 100)}%`, height: "100%", background: `linear-gradient(180deg, rgba(255,255,255,.45), rgba(255,255,255,0) 45%, rgba(0,0,0,.25)), linear-gradient(90deg, ${c[0]}, ${c[1]})` }} /></div>
    {ikon && <Img src={gbr(ikon)} style={{ position: "absolute", left: 6, top: 108, width: 86 }} />}
  </div>);
export const BarNulgath: React.FC<{ n: number; p: number; taunt?: boolean }> = ({ n, p, taunt }) => (
  <div style={{ display: "flex", gap: 34, alignItems: "flex-start" }}><Bar1 nama="Nulgath" v={n} s={`${(10 * n).toFixed(1).replace(".0", "").replace(".", ",")} juta`} W={560} c={["#ff6a4a", "#c4141c"]} ikon={taunt ? "tanda/tengkorak" : undefined} /><Bar1 nama="Pedang" v={p} s={p >= 0.995 ? "1 juta" : `${Math.round(1000 * p)} ribu`} W={360} c={["#ffc04a", "#e0681c"]} /></div>);
/** Advanced Options > Auras UI (digambar ulang, bukan tangkapan layar) */
export const PapanAura: React.FC<{ on: number }> = ({ on }) => (
  <Panel W={860}><div style={{ fontFamily: F3, fontWeight: 700, fontSize: 58, color: "#ffd86a", textAlign: "center", marginBottom: 14 }}>Advanced Options</div>
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "14px 22px", borderRadius: 16, border: "3px solid #d9a441", background: "linear-gradient(90deg, rgba(90,160,70,.55), rgba(90,160,70,.15))" }}>
      <div style={{ width: 66, height: 66, borderRadius: 12, border: "4px solid #e2ae46", background: "#140609", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={54} height={54} viewBox="0 0 64 64" style={{ transform: `scale(${on})` }}><path d="M10 34 L26 50 L54 14" fill="none" stroke="#8dff6a" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></svg></div>
      <span style={{ flex: 1, fontFamily: F3, fontWeight: 700, fontSize: 60, color: "#fff6e2" }}>Auras UI</span><Img src={gbr("tanda/tengkorak")} style={{ width: 78 }} /></div></Panel>);
const J: React.FC<{ t: number; i: number; s: string; px?: number; y?: number; l?: "emas" | "merah" | "perak"; kecil?: string }> = ({ t, i, s, px = 130, y = 180, l = "emas", kecil }) => <Muncul t={t} a={A(i) + 0.05} b={B(i)} y={y}><Besar s={s} px={px} l={l} />{kecil && <Pil px={54} st={{ marginTop: 14 }}>{kecil}</Pil>}</Muncul>;

export const Overlay: React.FC = () => {
  const t = useF() / 30, bar = (i: number, n: number, p: number, taunt = false) => <Muncul t={t} a={A(i)} b={B(i)} y={170}><BarNulgath n={n} p={p} taunt={taunt} /></Muncul>;
  return (<AbsoluteFill>
    <J t={t} i={1} s="ULTRA NULGATH" px={128} kecil="/join ultranulgath" />
    {bar(2, 1, 1)}{bar(3, 0.86, 0.72, true)}{bar(4, 0.62, 0.55)}
    <J t={t} i={5} s="PEDANG HANCUR!" px={122} l="merah" /><J t={t} i={6} s="DAMAGE +50%" px={140} l="merah" kecil="tiap pedangnya hancur" />
    <J t={t} i={7} s="3 KONTRAK" px={150} kecil="bergantian tiap 7 detik" />
    <Muncul t={t} a={A(8) + 0.05} b={B(8)} y={150}><PapanAura on={pop(t, A(8) + 0.5, 0.25)} /></Muncul>
    <J t={t} i={9} s="PERLENGKAPAN" px={132} /><J t={t} i={10} s="SCROLL OF ENRAGE" px={106} kecil="/join spellcraft" />
    <J t={t} i={11} s="OPSI LEBIH CEPAT" px={108} kecil="Verus DoomKnight + Chrono ShadowSlayer" /><J t={t} i={12} s="HADIAHNYA" px={150} />
  </AbsoluteFill>);
};
void clamp01;
