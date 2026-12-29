// Komponen teks 2D yang tajam di atas dunia 3D: subtitle per kata, judul besar, pil, bar HP, papan tugas, hitungan mundur, chip hadiah.
// Dipakai di teks.tsx. Umum untuk semua film; ukuran untuk layar 1080 x 1920.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import kata from "../../voice/words.json";
import { clamp01, smooth, pop } from "./gerak";

type K = { w: string; s: number; e: number };
const W = kata as K[];
const GRUP: K[][] = [];
// frasa dipotong di tanda baca, lalu dibagi rata (maks 4 kata / 21 huruf); frasa satu kata yang berdekatan digabung
{
  const F: K[][] = [[]]; for (const k of W) { F[F.length - 1].push(k); if (/[.,!?:]$/.test(k.w)) F.push([]); }
  const len = (a: K[]) => a.reduce((n, k) => n + k.w.length + 1, -1), P: K[][] = [];
  for (const f of F.filter((x) => x.length)) { const z = P[P.length - 1]; if (z && f.length <= 2 && z.length <= 2 && !/[.!?]$/.test(z[z.length - 1].w) && len(z) + len(f) < 20 && f[0].s - z[z.length - 1].e < 0.35) z.push(...f); else P.push([...f]); }
  for (const f of P) {
    const n = f.length, B: [number, number][] = Array(n + 1).fill([1e9, 0]); B[0] = [0, 0]; const per = len(f) / Math.ceil(Math.max(len(f) / 20, n / 4));
    for (let j = 1; j <= n; j++) for (let i = Math.max(0, j - 4); i < j; i++) { const g = f.slice(i, j), L = len(g); if (L > 21 && g.length > 1) continue; const c = B[i][0] + (L - per) ** 2 + (g.length === 1 && n > 1 ? 60 : 0); if (c < B[j][0]) B[j] = [c, i]; }
    const O: K[][] = []; for (let j = n; j > 0; j = B[j][1]) O.unshift(f.slice(B[j][1], j)); GRUP.push(...O);
  }
}
export const garis = (px: number, c = "#1a1016"): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${c}`, paintOrder: "stroke fill" });
export const F1 = "Lilita, sans-serif", F2 = "Baloo, sans-serif";

export const Subtitle: React.FC<{ t: number }> = ({ t }) => {
  let i = -1; for (let k = 0; k < GRUP.length; k++) if (t >= GRUP[k][0].s - 0.06) i = k;
  if (i < 0) return null;
  const g = GRUP[i], akhir = g[g.length - 1].e, next = GRUP[i + 1]?.[0].s ?? 999; if (t > Math.max(akhir + 0.45, akhir) && t < next - 0.06) return null;
  let aktif = 0; g.forEach((k, j) => { if (t >= k.s - 0.03) aktif = j; }); const m = 0.86 + 0.14 * smooth((t - g[0].s + 0.06) / 0.12);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1335, height: 190, display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "center", gap: "0 20px", transform: `scale(${m})` }}>
      {g.map((k, j) => <span key={j} style={{ fontFamily: F2, fontWeight: 800, fontSize: 76, lineHeight: "88px", color: j === aktif ? "#ffd83a" : "#ffffff", ...garis(16), transform: j === aktif ? "translateY(-4px) scale(1.05)" : undefined }}>{k.w}</span>)}
    </div>
  );
};
export const Muncul: React.FC<{ t: number; a: number; b: number; y: number; children: React.ReactNode; getar?: number; dur?: number }> = ({ t, a, b, y, children, getar = 0, dur = 0.24 }) => {
  if (t < a || t > b) return null; const s = pop(t, a - 0.02, dur), o = 1 - smooth((t - b + 0.14) / 0.14), d = getar * Math.exp(-5 * (t - a)) * Math.sin((t - a) * 70);
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateX(${d}px) scale(${s})`, opacity: o }}>{children}</div>;
};
/** huruf bergaya logo AdventureQuest Worlds: muka emas berukir ulir, tepi atas putih gading, sisi tebal merah tua, garis luar hitam */
export const F3 = "Almendra, Lilita, serif";
const ULIR = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'><g fill='none' stroke='rgb(122,62,8)' stroke-opacity='.42' stroke-width='3.4' stroke-linecap='round'><path d='M18 140 C40 110 8 88 30 60 C46 40 22 26 34 8'/><path d='M27 66 C48 72 58 54 46 47 C38 43 33 53 41 55'/><path d='M25 98 C8 92 4 108 14 111'/><path d='M36 24 C52 30 62 14 52 9'/><path d='M96 150 C84 122 118 110 106 84 C98 64 124 52 112 24'/><path d='M108 92 C126 98 138 82 127 75 C119 71 114 80 121 83'/><path d='M103 112 C86 108 80 122 90 126'/><path d='M114 44 C98 44 92 30 102 25'/></g></svg>")}")`;
type Logam = [string, string, string, string, string]; // atas, tengah, bawah, sisi, cahaya
const LOGAM: Record<string, Logam> = { emas: ["#fff27c", "#ffd23c", "#e08a22", "#5b1c10", "rgba(255,190,60,.6)"], merah: ["#ffd9c4", "#ff6a3c", "#b81a10", "#3a0808", "rgba(255,90,50,.6)"], biru: ["#f2fcff", "#7fd2ff", "#2f7fd8", "#0c2350", "rgba(90,190,255,.6)"], perak: ["#ffffff", "#f1ecdf", "#bfb6a8", "#3a2a30", "rgba(255,255,255,.35)"], hijau: ["#f4ffd8", "#9cec6a", "#3f9a34", "#123a14", "rgba(130,240,110,.6)"], ungu: ["#fbe6ff", "#d08aff", "#7a2fd0", "#260a4a", "rgba(190,100,255,.65)"] };
export const Besar: React.FC<{ s: string; px: number; c?: string; g?: [string, string]; st?: number; l?: keyof typeof LOGAM }> = ({ s, px, g, l }) => {
  const k = l ?? (!g ? "perak" : g === MERAH ? "merah" : g === BIRU ? "biru" : g === EMAS ? "emas" : "hijau"), [a, b, c, sisi, gl] = LOGAM[k], e = px / 100, lapis: React.CSSProperties = { position: "absolute", inset: 0 };
  return (<div style={{ position: "relative", fontFamily: F3, fontWeight: 700, fontSize: px, lineHeight: 1.04, whiteSpace: "nowrap", textAlign: "center", letterSpacing: px * 0.012 }}>
    <span style={{ position: "relative", color: "#1a0805", ...garis(px * 0.14, "#1a0805"), textShadow: `${-5 * e}px ${8 * e}px 0 #1a0805`, filter: `drop-shadow(0 0 ${9 * e}px ${gl})` }}>{s}</span>
    <span style={{ ...lapis, color: sisi, textShadow: Array.from({ length: 7 }, (_, i) => `${(-(i + 1) * 0.6 * e).toFixed(1)}px ${((i + 1) * e).toFixed(1)}px 0 ${sisi}`).join(",") }}>{s}</span>
    <span style={{ ...lapis, color: "#fffbe8", transform: `translate(${1.6 * e}px, ${-1.8 * e}px)` }}>{s}</span>
    <span style={{ ...lapis, backgroundImage: `${k === "emas" ? ULIR + ", " : ""}linear-gradient(180deg, ${a} 14%, ${b} 50%, ${c} 88%)`, backgroundSize: k === "emas" ? `${px * 1.3}px ${px * 1.3}px, 100% 100%` : undefined, WebkitBackgroundClip: "text", color: "transparent" }}>{s}</span>
  </div>);
};
/** panel hitam bergaris emas seperti jendela login AQW, dengan hiasan naga di dua sudut atas */
export const Panel: React.FC<{ children: React.ReactNode; W?: number; naga?: boolean; st?: React.CSSProperties }> = ({ children, W, naga = true, st }) => (
  <div style={{ position: "relative", width: W, boxSizing: "border-box", background: "linear-gradient(180deg, rgba(34,14,20,.94), rgba(8,4,10,.95))", border: "4px solid #d9a441", outline: "4px solid #1a0805", borderRadius: 26, boxShadow: "0 0 0 1px #1a0805 inset, 0 10px 26px rgba(0,0,0,.5)", padding: "22px 34px 26px", ...st }}>
    {naga && [0, 1].map((i) => <Img key={i} src={staticFile("aqw/barang/naga.webp")} style={{ position: "absolute", width: 92, top: -34, [i ? "right" : "left"]: -40, transform: i ? "scaleX(-1)" : undefined, filter: "brightness(1.35)" }} />)}
    {children}
  </div>
);
/** tombol merah berbingkai emas dari halaman login AQW */
export const TombolAQW: React.FC<{ s: string; W?: number; tekan?: number }> = ({ s, W = 720, tekan = 0 }) => (
  <div style={{ position: "relative", width: W, height: W * 0.323, transform: `scale(${1 - 0.07 * tekan})`, filter: `brightness(${1 + 0.35 * tekan}) drop-shadow(0 8px 10px rgba(0,0,0,.55))` }}><Img src={staticFile("aqw/barang/tombol.webp")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /><div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: W * 0.004 }}><Besar s={s} px={Math.min(W * 0.125, (W * 0.62) / (0.6 * s.length))} l="perak" /></div></div>
);
export const EMAS: [string, string] = ["#fff2a6", "#ffab1f"], MERAH: [string, string] = ["#ffb0a0", "#ff3524"], BIRU: [string, string] = ["#eafaff", "#5fc4ff"];
export const Pil: React.FC<{ children: React.ReactNode; bg?: string; c?: string; px?: number; st?: React.CSSProperties }> = ({ children, bg = "#2a1018", c = "#fff6e2", px = 44, st }) => (
  <div style={{ fontFamily: F3, fontWeight: 700, fontSize: px, lineHeight: 1.1, color: c, background: `linear-gradient(180deg, rgba(255,255,255,.2), rgba(255,255,255,0) 46%, rgba(0,0,0,.35) 47%, rgba(0,0,0,.12)), ${bg}`, border: "4px solid #e2ae46", outline: "4px solid #1a0805", borderRadius: 999, padding: "6px 36px 9px", whiteSpace: "nowrap", boxShadow: "0 9px 14px rgba(0,0,0,.45)", textShadow: "0 3px 0 rgba(20,4,4,.85), 0 0 8px rgba(20,4,4,.6)", ...st }}>{children}</div>
);
export const Boss: React.FC<{ t: number; a: number; b: number; n: number; nama: string; map: string }> = ({ t, a, b, n, nama, map }) => (
  <Muncul t={t} a={a} b={b} y={170} getar={16}>
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <div style={{ width: 118, height: 118, borderRadius: 60, background: "#d8322c", border: "8px solid #1a1016", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F1, fontSize: 78, color: "#fff", ...garis(10) }}>{n}</div>
      <Besar s={nama} px={nama.length > 14 ? 92 : 104} g={EMAS} />
    </div>
    <Pil st={{ marginTop: 16 }} px={44}><span style={{ color: "#8fe3ff" }}>/join </span>{map}</Pil>
  </Muncul>
);
export const Bar: React.FC<{ judul: string; v: number; teks: string; c: [string, string]; lebar?: number }> = ({ judul, v, teks, c, lebar = 820 }) => (
  <div style={{ width: lebar }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: "0 10px 6px" }}><Besar s={judul} px={50} /><Besar s={teks} px={56} g={c} /></div>
    <div style={{ height: 58, borderRadius: 16, border: "8px solid #1a1016", background: "#3a2630", overflow: "hidden", boxShadow: "0 8px 0 rgba(20,8,14,.45)" }}><div style={{ width: `${Math.max(1.2, v * 100)}%`, height: "100%", background: `linear-gradient(180deg, ${c[0]}, ${c[1]})` }} /></div>
  </div>
);
export const Centang = () => <svg width={64} height={64} viewBox="0 0 64 64"><path d="M12 34 L27 49 L53 17" fill="none" stroke="#1a1016" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" /><path d="M12 34 L27 49 L53 17" fill="none" stroke="#7bea6a" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const Minggu: React.FC<{ t: number; judul: string; g: [string, string]; on: (i: number) => number }> = ({ judul, g, on }) => (
  <div style={{ marginBottom: 26, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <Besar s={judul} px={70} g={g} />
    <div style={{ display: "flex", gap: 12, marginTop: 12 }}>{["S", "S", "R", "K", "J", "S", "M"].map((h, i) => { const s = on(i); return (
      <div key={i} style={{ width: 112, height: 130, borderRadius: 20, border: "7px solid #1a1016", background: s > 0 ? "#fff3cf" : "#cfc6cb", position: "relative", overflow: "hidden", boxShadow: "0 7px 0 rgba(20,8,14,.45)" }}>
        <div style={{ height: 40, background: s > 0 ? "#e2453c" : "#8f848d", borderBottom: "6px solid #1a1016", fontFamily: F1, fontSize: 30, color: "#fff", textAlign: "center", lineHeight: "40px" }}>{h}</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 4, transform: `scale(${s})` }}><Centang /></div></div>); })}</div>
  </div>
);
export const IKON: Record<string, React.ReactNode> = {
  GOLD: <g><circle cx={50} cy={50} r={40} fill="#f5c33b" stroke="#1a1016" strokeWidth={7} /><circle cx={50} cy={50} r={26} fill="#ffe27a" stroke="#c88a1c" strokeWidth={5} /><path d="M50 34 L55 45 L67 46 L58 54 L61 66 L50 59 L39 66 L42 54 L33 46 L45 45 Z" fill="#c88a1c" /></g>,
  XP: <g><path d="M50 8 L62 36 L92 40 L70 61 L76 91 L50 75 L24 91 L30 61 L8 40 L38 36 Z" fill="#7b6bff" stroke="#1a1016" strokeWidth={7} strokeLinejoin="round" /><path d="M50 26 L56 44 L72 46 L60 57 L63 73 L50 64 Z" fill="#c3baff" /></g>,
  REP: <g><path d="M22 10 H78 V52 Q78 76 50 92 Q22 76 22 52 Z" fill="#3fb06a" stroke="#1a1016" strokeWidth={7} strokeLinejoin="round" /><path d="M36 48 L47 60 L66 34" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>,
  "CLASS POINTS": <g><path d="M50 6 L88 30 V70 L50 94 L12 70 V30 Z" fill="#ff8a2a" stroke="#1a1016" strokeWidth={7} strokeLinejoin="round" /><path d="M34 62 L50 34 L66 62 Z" fill="#fff1c9" stroke="#1a1016" strokeWidth={5} strokeLinejoin="round" /></g>,
};
export const Chip: React.FC<{ t: number; a: number; n: string }> = ({ t, a, n }) => { const s = pop(t, a - 0.05, 0.26); return (
  <div style={{ transform: `scale(${s})`, display: "flex", alignItems: "center", gap: 16, background: "#fff6e2", border: "7px solid #1a1016", borderRadius: 28, padding: "10px 26px 10px 16px", boxShadow: "0 8px 0 rgba(20,8,14,.45)" }}><svg width={76} height={76} viewBox="0 0 100 100">{IKON[n]}</svg><span style={{ fontFamily: F1, fontSize: 50, color: "#2a1a22", whiteSpace: "nowrap" }}>{n}</span></div>); };
export const Langkah: React.FC<{ on: number; n: number; s: string; c: string }> = ({ on, n, s, c }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, background: on > 0 ? c : "#4a3a44", opacity: on > 0 ? 1 : 0.78, border: "7px solid #1a1016", borderRadius: 26, padding: "8px 22px 10px 14px", transform: `scale(${1 + 0.1 * Math.sin(clamp01(on) * Math.PI)})`, boxShadow: "0 7px 0 rgba(20,8,14,.45)" }}>
    <span style={{ width: 58, height: 58, borderRadius: 30, background: "#fff", color: "#1a1016", fontFamily: F1, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</span><span style={{ fontFamily: F1, fontSize: 44, color: "#fff", whiteSpace: "nowrap", ...garis(8) }}>{s}</span></div>
);
/** ikon skill asli tiap class (AQW Wiki) */
export const SKILL: Record<string, string[]> = { "LORD OF ORDER": ["LoO1", "LoO2", "LoO3", "LoO4"], ARCHPALADIN: ["Skill218", "Skill219", "Skill220", "Skill221"], "LEGION REVENANT": ["LRA1", "LRA2", "LRA3", "LRA4"], "VOID HIGHLORD": ["VHL1", "VHL2", "VHL3", "VHL4"] };
export const Ikon: React.FC<{ t: number; a: number; n: string[]; w?: number }> = ({ t, a, n, w = 124 }) => <div style={{ display: "flex", gap: 16, marginTop: 14 }}>{n.map((k, i) => <Img key={k} src={staticFile(`aqw/ikon/${k}.webp`)} style={{ width: w, height: w * 0.927, transform: `scale(${pop(t, a + 0.1 + i * 0.05, 0.22)})`, filter: "drop-shadow(0 6px 0 rgba(20,8,14,.55))" }} />)}</div>;
/** hitungan mundur melingkar */
export const Hitung: React.FC<{ v: number; n: number; c?: string; px?: number }> = ({ v, n, c = "#ff4a34", px = 210 }) => (
  <div style={{ position: "relative", width: px, height: px }}><svg width={px} height={px} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}><circle cx={50} cy={50} r={46} fill="#1a1016" /><circle cx={50} cy={50} r={36} fill="none" stroke="#4a3a44" strokeWidth={13} /><circle cx={50} cy={50} r={36} fill="none" stroke={c} strokeWidth={13} strokeDasharray={`${226.2 * clamp01(v)} 300`} transform="rotate(-90 50 50)" /></svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F1, fontSize: px * 0.46, color: "#fff", paddingBottom: px * 0.02 }}>{n}</div></div>
);
export const Tombol: React.FC<{ s: string; tekan: number }> = ({ s, tekan }) => (
  <div style={{ width: 330, height: 250, borderRadius: 44, background: "#8d8794", border: "11px solid #1a1016", transform: `translateY(${18 * tekan}px)`, boxShadow: `0 ${30 - 22 * tekan}px 0 rgba(20,8,14,.6)` }}><div style={{ margin: "8px 20px 0", height: 180, borderRadius: 30, background: tekan > 0.5 ? "#ffd84a" : "#f4f1ee", border: "8px solid #1a1016", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F1, fontSize: 104, color: "#1a1016" }}>{s}</div></div>
);
/** papan pembagian tugas: baris menyala saat disebut. tugas = [nama, tugas, warna, detik disebut], muncul = detik papan masuk */
export type Tugas = [string, string, string, number][];
export const Papan: React.FC<{ t: number; tugas: Tugas; muncul: number }> = ({ t, tugas, muncul }) => { let akt = -1; tugas.forEach((x, i) => { if (t >= x[3] - 0.05) akt = i; }); return (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{tugas.map(([n, g, c, t0], i) => { const on = t >= t0 - 0.05, s = 1 + (i === akt ? 0.05 * (1 - smooth((t - t0 - 0.3) / 0.3)) * smooth((t - t0 + 0.05) / 0.12) : 0), m = pop(t, muncul + i * 0.07, 0.22); return (
    <div key={n} style={{ display: "flex", alignItems: "center", gap: 14, width: 860, height: 82, borderRadius: 24, border: "7px solid #1a1016", background: on ? "#fff6e2" : "#5a4a54", opacity: on ? (i === akt ? 1 : 0.86) : 0.9, transform: `scale(${s * m})`, boxShadow: i === akt ? "0 0 0 7px #ffd83a, 0 8px 0 rgba(20,8,14,.45)" : "0 6px 0 rgba(20,8,14,.45)" }}>
      <span style={{ flex: 1, paddingLeft: 26, fontFamily: F1, fontSize: 45, color: on ? "#2a1a22" : "#d8ccd2", whiteSpace: "nowrap" }}>{n}</span><span style={{ width: 340, height: 68, borderRadius: "0 15px 15px 0", background: on ? c : "#40323a", fontFamily: F1, fontSize: 45, color: on ? "#fff" : "#a99aa2", display: "flex", alignItems: "center", justifyContent: "center", ...(on ? garis(8) : {}) }}>{g}</span></div>); })}</div>); };
export const Orang: React.FC<{ on: boolean }> = ({ on }) => <svg width={76} height={92} viewBox="0 0 76 92"><circle cx={38} cy={24} r={18} fill={on ? "#7bea6a" : "#5a4a54"} stroke="#1a1016" strokeWidth={7} /><path d="M10 86 Q10 48 38 48 Q66 48 66 86 Z" fill={on ? "#7bea6a" : "#5a4a54"} stroke="#1a1016" strokeWidth={7} strokeLinejoin="round" /></svg>;
export const Kotak: React.FC<{ children: React.ReactNode; st?: React.CSSProperties }> = ({ children, st }) => <div style={{ background: "rgba(29,20,32,.88)", border: "7px solid #1a1016", borderRadius: 34, padding: "18px 30px 22px", ...st }}>{children}</div>;
export const HP: [string, string] = ["#b6f58a", "#3fbf4a"], BHY: [string, string] = ["#ff8a78", "#e0281c"];
