// Papan khusus Panduan Pemula: deskripsi class (recommended enhancement), kalender quest harian, jalur level, bonus senjata, jalan menu Story, pilihan class, hitungan misi. Semua digambar ulang, bukan tangkapan layar.
import React from "react";
import { Img, staticFile } from "remotion";
import { Besar, Centang, F1, F3, Panel, Pil, TombolAQW } from "./papan";
import { clamp01 } from "./gerak";

const gbr = (n: string) => staticFile(`aqw/${n}.webp`);
const TULIS: React.CSSProperties = { fontFamily: F3, fontWeight: 700, color: "#fff6e2", textShadow: "0 3px 0 rgba(20,4,4,.85)" };

/** deskripsi class seperti di game; on 0..1 = sorotan di tulisan Recommended enhancement. Kalimatnya sama dengan di AQW Wiki */
export const DeskripsiClass: React.FC<{ nama: string; enh: string; isi: string; on: number; W?: number }> = ({ nama, enh, isi, on, W = 900 }) => (
  <Panel W={W}>
    <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 14 }}><Img src={gbr("tanda/enhance")} style={{ width: 96 }} /><div style={{ ...TULIS, fontSize: 64, color: "#ffd86a" }}>{nama}</div></div>
    <div style={{ position: "relative", padding: "10px 18px 12px", margin: "0 -8px 10px", borderRadius: 14 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 14, border: "5px solid #ffe06a", background: "rgba(255,196,60,.28)", boxShadow: "0 0 26px rgba(255,200,70,.7)", transformOrigin: "0 50%", transform: `scaleX(${clamp01(on)})`, opacity: on > 0.01 ? 1 : 0 }} />
      <div style={{ ...TULIS, position: "relative", fontSize: 47, lineHeight: 1.15, textAlign: "center" }}>Recommended enhancement: <span style={{ color: "#8dff6a", whiteSpace: "nowrap" }}>{enh}</span></div></div>
    <div style={{ ...TULIS, fontSize: 38, lineHeight: 1.25, color: "#cfc3b4" }}>{isi}</div>
  </Panel>);

/** kalender quest harian: n kotak hari, isi = berapa yang sudah selesai (boleh pecahan: kotak terakhir sedang muncul) */
export const Kalender: React.FC<{ n: number; isi: number; kolom?: number; ukur?: number; akhir?: string }> = ({ n, isi, kolom = 5, ukur = 150, akhir }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${kolom}, ${ukur}px)`, gap: ukur * 0.1 }}>{Array.from({ length: n }, (_, i) => { const s = clamp01(isi - i), last = i === n - 1 && akhir; return (
    <div key={i} style={{ width: ukur, height: ukur * 1.08, borderRadius: ukur * 0.14, border: "4px solid #d9a441", outline: "4px solid #1a0805", overflow: "hidden", position: "relative", background: s > 0.5 ? "linear-gradient(180deg,#fff6d8,#f0d9a0)" : "linear-gradient(180deg,#cdbfae,#a8988a)", boxShadow: "0 8px 12px rgba(0,0,0,.4)" }}>
      <div style={{ height: "30%", background: s > 0.5 ? "linear-gradient(180deg,#e5533f,#a81a16)" : "linear-gradient(180deg,#8a7a74,#5e514d)", borderBottom: "4px solid #1a0805", fontFamily: F1, fontSize: ukur * 0.2, lineHeight: `${ukur * 0.3}px`, color: "#fff", textAlign: "center", whiteSpace: "nowrap" }}>{ukur > 120 ? `HARI ${i + 1}` : i + 1}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: "30%", bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${(ukur / 100) * s})` }}>{last ? <Img src={gbr(akhir!)} style={{ height: 62 }} /> : <Centang />}</div>
    </div>); })}</div>);

/** jalur level: titik-titik di satu garis, terisi sampai v (nomor titik, boleh pecahan) */
export const JalurLevel: React.FC<{ titik: [string, string][]; v: number; W?: number }> = ({ titik, v, W = 940 }) => { const d = W / titik.length; return (
  <div style={{ position: "relative", width: W, height: 210 }}>
    <div style={{ position: "absolute", left: d / 2, right: d / 2, top: 52, height: 24, borderRadius: 12, border: "4px solid #1a0805", background: "#3a2228" }}><div style={{ width: `${100 * clamp01((v - 1) / (titik.length - 1))}%`, height: "100%", borderRadius: 8, background: "linear-gradient(180deg,#fff27c,#e08a22)" }} /></div>
    {titik.map(([a, b], i) => { const on = clamp01(v - i); return (<div key={i} style={{ position: "absolute", left: i * d, width: d, top: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: 124, height: 124, borderRadius: 999, border: "5px solid #e2ae46", outline: "4px solid #1a0805", background: on > 0.5 ? "radial-gradient(circle at 40% 30%, #ff8a5a, #a81a16)" : "radial-gradient(circle at 40% 30%, #6a5a60, #33262c)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.82 + 0.18 * on})`, boxShadow: "0 8px 12px rgba(0,0,0,.45)" }}><span style={{ fontFamily: F1, fontSize: a.length > 2 ? 48 : 60, color: "#fff", WebkitTextStroke: "10px #1a0805", paintOrder: "stroke fill" }}>{a}</span></div>
      <span style={{ ...TULIS, fontSize: 36, marginTop: 10, textAlign: "center", lineHeight: 1.05, color: on > 0.5 ? "#ffe9a8" : "#b9aca4" }}>{b}</span></div>); })}
  </div>); };

/** bonus senjata: angka besar + keterangannya */
export const Bonus: React.FC<{ s: string; ket: string; l?: "emas" | "merah" | "hijau" | "biru"; px?: number }> = ({ s, ket, l = "hijau", px = 190 }) => <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Besar s={s} px={px} l={l} /><Pil px={52} st={{ marginTop: 10 }}>{ket}</Pil></div>;

/** Map > Story > Prologue: k = tombol keberapa yang sedang ditekan (0..2), tekan = 0..1 */
export const JalanStory: React.FC<{ muncul: number; k: number; tekan: number }> = ({ muncul, k, tekan }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>{["Map", "Story", "Prologue"].map((s, i) => { const a = clamp01(muncul - i); return (
    <div key={s} style={{ opacity: a, transform: `translateY(${(1 - a) * 40}px)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {i > 0 && <svg width={70} height={42} viewBox="0 0 70 42" style={{ margin: "-6px 0 0" }}><path d="M6 6h58L35 38Z" fill="#ffd23c" stroke="#1a0805" strokeWidth={7} strokeLinejoin="round" /></svg>}
      <TombolAQW s={s} W={540} tekan={i === k ? tekan : 0} /></div>); })}</div>);

/** pilihan class farming lain (tulisan "aku taruh di layar") */
export const PilihanClass: React.FC<{ isi: [string, string][]; v: number; W?: number }> = ({ isi, v, W = 900 }) => (
  <Panel W={W}>{isi.map(([a, b], i) => <div key={a} style={{ opacity: clamp01(v - i), padding: "10px 6px 12px", borderTop: i ? "3px solid rgba(217,164,65,.45)" : undefined }}><div style={{ ...TULIS, fontSize: 54, color: "#ffd86a" }}>{a}</div><div style={{ ...TULIS, fontSize: 40, color: "#e9dfd0" }}>{b}</div></div>)}</Panel>);

/** penghitung misi: gambar + sudah/perlu */
export const Misi: React.FC<{ ikon: string; s: string; v: number; n: number; W?: number }> = ({ ikon, s, v, n, W = 880 }) => (
  <Panel W={W} naga={false}><div style={{ display: "flex", alignItems: "center", gap: 24 }}><Img src={gbr(ikon)} style={{ width: 118 }} /><div style={{ flex: 1 }}><div style={{ ...TULIS, fontSize: 52, whiteSpace: "nowrap" }}>{s}</div>
    <div style={{ height: 34, marginTop: 10, borderRadius: 12, border: "4px solid #1a0805", outline: "3px solid #d9a441", background: "#2a0c10", overflow: "hidden" }}><div style={{ width: `${100 * clamp01(v / n)}%`, height: "100%", background: "linear-gradient(180deg,#d6ff9a,#3f9a34)" }} /></div></div>
    <span style={{ fontFamily: F1, fontSize: 66, color: v >= n ? "#8dff6a" : "#ffe9a8", WebkitTextStroke: "10px #1a0805", paintOrder: "stroke fill" }}>{Math.floor(v)}/{n}</span></div></Panel>);
/** daftar harga armor di toko Yulgar: satu kolom per tokoh di bawahnya */
export const TokoYulgar: React.FC<{ isi: [string, string][]; W?: number }> = ({ isi, W = 1000 }) => (
  <div style={{ display: "flex", gap: 16, width: W, justifyContent: "center", alignItems: "stretch" }}>{isi.map(([n, h]) => (
    <div key={n} style={{ flex: 1, maxWidth: 460, display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#2a1c14f0", border: "6px solid #c9963f", borderRadius: 26, padding: "18px 12px 16px", textAlign: "center", boxShadow: "0 8px 0 #0006" }}>
      <div style={{ ...TULIS, fontSize: 42, lineHeight: 1.02 }}>{n}</div><div style={{ ...TULIS, fontSize: 54, lineHeight: 1, color: "#ffc52e", marginTop: 12 }}>{h}<span style={{ fontSize: 32 }}> gold</span></div>
    </div>))}</div>);
