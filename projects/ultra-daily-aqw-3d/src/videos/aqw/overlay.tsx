// Lapisan 2D yang tajam di atas dunia 3D: subtitle per kata + label penting (nama boss, map, urutan, bonus).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import kata from "../../../voice/words.json";
import { useF } from "./frame";
import { FPS, clamp01, smooth, pop, lin } from "./story";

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
const garis = (px: number, c = "#1a1016"): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${c}`, paintOrder: "stroke fill" });
const F1 = "Lilita, sans-serif", F2 = "Baloo, sans-serif";

const Subtitle: React.FC<{ t: number }> = ({ t }) => {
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
const Muncul: React.FC<{ t: number; a: number; b: number; y: number; children: React.ReactNode; getar?: number; dur?: number }> = ({ t, a, b, y, children, getar = 0, dur = 0.24 }) => {
  if (t < a || t > b) return null; const s = pop(t, a - 0.02, dur), o = 1 - smooth((t - b + 0.14) / 0.14), d = getar * Math.exp(-5 * (t - a)) * Math.sin((t - a) * 70);
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateX(${d}px) scale(${s})`, opacity: o }}>{children}</div>;
};
const Besar: React.FC<{ s: string; px: number; c?: string; g?: [string, string]; st?: number }> = ({ s, px, c = "#fff", g, st = 0.15 }) => (
  <div style={{ position: "relative", fontFamily: F1, fontSize: px, lineHeight: 1.0, whiteSpace: "nowrap", textAlign: "center" }}>
    <span style={{ color: "#1a1016", ...garis(px * st), filter: "drop-shadow(0 8px 0 rgba(20,8,14,.55))" }}>{s}</span>
    <span style={{ position: "absolute", inset: 0, ...(g ? { backgroundImage: `linear-gradient(180deg, ${g[0]}, ${g[1]})`, WebkitBackgroundClip: "text", color: "transparent" } : { color: c }) }}>{s}</span>
  </div>
);
const EMAS: [string, string] = ["#fff2a6", "#ffab1f"], MERAH: [string, string] = ["#ffb0a0", "#ff3524"], BIRU: [string, string] = ["#eafaff", "#5fc4ff"];
const Pil: React.FC<{ children: React.ReactNode; bg?: string; c?: string; px?: number; st?: React.CSSProperties }> = ({ children, bg = "#1d1420", c = "#fff", px = 44, st }) => (
  <div style={{ fontFamily: F1, fontSize: px, color: c, background: bg, border: "6px solid #1a1016", borderRadius: 999, padding: "8px 34px 10px", whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(20,8,14,.45)", ...st }}>{children}</div>
);
const Boss: React.FC<{ t: number; a: number; b: number; n: number; nama: string; map: string }> = ({ t, a, b, n, nama, map }) => (
  <Muncul t={t} a={a} b={b} y={170} getar={16}>
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <div style={{ width: 118, height: 118, borderRadius: 60, background: "#d8322c", border: "8px solid #1a1016", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F1, fontSize: 78, color: "#fff", ...garis(10) }}>{n}</div>
      <Besar s={nama} px={nama.length > 14 ? 92 : 104} g={EMAS} />
    </div>
    <Pil st={{ marginTop: 16 }} px={44}><span style={{ color: "#8fe3ff" }}>/join </span>{map}</Pil>
  </Muncul>
);
const Bar: React.FC<{ judul: string; v: number; teks: string; c: [string, string]; lebar?: number }> = ({ judul, v, teks, c, lebar = 820 }) => (
  <div style={{ width: lebar }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: "0 10px 6px" }}><Besar s={judul} px={50} /><Besar s={teks} px={56} g={c} /></div>
    <div style={{ height: 58, borderRadius: 16, border: "8px solid #1a1016", background: "#3a2630", overflow: "hidden", boxShadow: "0 8px 0 rgba(20,8,14,.45)" }}><div style={{ width: `${Math.max(1.2, v * 100)}%`, height: "100%", background: `linear-gradient(180deg, ${c[0]}, ${c[1]})` }} /></div>
  </div>
);
const Centang = () => <svg width={64} height={64} viewBox="0 0 64 64"><path d="M12 34 L27 49 L53 17" fill="none" stroke="#1a1016" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" /><path d="M12 34 L27 49 L53 17" fill="none" stroke="#7bea6a" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Minggu: React.FC<{ t: number; judul: string; g: [string, string]; on: (i: number) => number }> = ({ judul, g, on }) => (
  <div style={{ marginBottom: 26, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <Besar s={judul} px={70} g={g} />
    <div style={{ display: "flex", gap: 12, marginTop: 12 }}>{["S", "S", "R", "K", "J", "S", "M"].map((h, i) => { const s = on(i); return (
      <div key={i} style={{ width: 112, height: 130, borderRadius: 20, border: "7px solid #1a1016", background: s > 0 ? "#fff3cf" : "#cfc6cb", position: "relative", overflow: "hidden", boxShadow: "0 7px 0 rgba(20,8,14,.45)" }}>
        <div style={{ height: 40, background: s > 0 ? "#e2453c" : "#8f848d", borderBottom: "6px solid #1a1016", fontFamily: F1, fontSize: 30, color: "#fff", textAlign: "center", lineHeight: "40px" }}>{h}</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 4, transform: `scale(${s})` }}><Centang /></div></div>); })}</div>
  </div>
);
const IKON: Record<string, React.ReactNode> = {
  GOLD: <g><circle cx={50} cy={50} r={40} fill="#f5c33b" stroke="#1a1016" strokeWidth={7} /><circle cx={50} cy={50} r={26} fill="#ffe27a" stroke="#c88a1c" strokeWidth={5} /><path d="M50 34 L55 45 L67 46 L58 54 L61 66 L50 59 L39 66 L42 54 L33 46 L45 45 Z" fill="#c88a1c" /></g>,
  XP: <g><path d="M50 8 L62 36 L92 40 L70 61 L76 91 L50 75 L24 91 L30 61 L8 40 L38 36 Z" fill="#7b6bff" stroke="#1a1016" strokeWidth={7} strokeLinejoin="round" /><path d="M50 26 L56 44 L72 46 L60 57 L63 73 L50 64 Z" fill="#c3baff" /></g>,
  REP: <g><path d="M22 10 H78 V52 Q78 76 50 92 Q22 76 22 52 Z" fill="#3fb06a" stroke="#1a1016" strokeWidth={7} strokeLinejoin="round" /><path d="M36 48 L47 60 L66 34" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>,
  "CLASS POINTS": <g><path d="M50 6 L88 30 V70 L50 94 L12 70 V30 Z" fill="#ff8a2a" stroke="#1a1016" strokeWidth={7} strokeLinejoin="round" /><path d="M34 62 L50 34 L66 62 Z" fill="#fff1c9" stroke="#1a1016" strokeWidth={5} strokeLinejoin="round" /></g>,
};
const Chip: React.FC<{ t: number; a: number; n: string }> = ({ t, a, n }) => { const s = pop(t, a - 0.05, 0.26); return (
  <div style={{ transform: `scale(${s})`, display: "flex", alignItems: "center", gap: 16, background: "#fff6e2", border: "7px solid #1a1016", borderRadius: 28, padding: "10px 26px 10px 16px", boxShadow: "0 8px 0 rgba(20,8,14,.45)" }}><svg width={76} height={76} viewBox="0 0 100 100">{IKON[n]}</svg><span style={{ fontFamily: F1, fontSize: 50, color: "#2a1a22", whiteSpace: "nowrap" }}>{n}</span></div>); };
const Langkah: React.FC<{ on: number; n: number; s: string; c: string }> = ({ on, n, s, c }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, background: on > 0 ? c : "#4a3a44", opacity: on > 0 ? 1 : 0.78, border: "7px solid #1a1016", borderRadius: 26, padding: "8px 22px 10px 14px", transform: `scale(${1 + 0.1 * Math.sin(clamp01(on) * Math.PI)})`, boxShadow: "0 7px 0 rgba(20,8,14,.45)" }}>
    <span style={{ width: 58, height: 58, borderRadius: 30, background: "#fff", color: "#1a1016", fontFamily: F1, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</span><span style={{ fontFamily: F1, fontSize: 44, color: "#fff", whiteSpace: "nowrap", ...garis(8) }}>{s}</span></div>
);
/** ikon skill asli tiap class (AQW Wiki) */
const SKILL: Record<string, string[]> = { "LORD OF ORDER": ["LoO1", "LoO2", "LoO3", "LoO4"], ARCHPALADIN: ["Skill218", "Skill219", "Skill220", "Skill221"], "LEGION REVENANT": ["LRA1", "LRA2", "LRA3", "LRA4"], "VOID HIGHLORD": ["VHL1", "VHL2", "VHL3", "VHL4"] };
const Ikon: React.FC<{ t: number; a: number; n: string[]; w?: number }> = ({ t, a, n, w = 124 }) => <div style={{ display: "flex", gap: 16, marginTop: 14 }}>{n.map((k, i) => <Img key={k} src={staticFile(`aqw/ikon/${k}.png`)} style={{ width: w, height: w * 0.927, transform: `scale(${pop(t, a + 0.1 + i * 0.05, 0.22)})`, filter: "drop-shadow(0 6px 0 rgba(20,8,14,.55))" }} />)}</div>;
/** [mulai, selesai, class, warna, tugas, detik tugas disebut] */
const TIM: [number, number, string, [string, string], string, string, number][] = [
  [29.58, 31.6, "LORD OF ORDER", ["#fff3da", "#e0a050"], "BUFF", "#c9862a", 30.86], [31.72, 33.3, "ARCHPALADIN", EMAS, "HEAL", "#2f9f58", 32.68], [33.42, 35.1, "LEGION REVENANT", ["#e2f3ff", "#3f9dff"], "TAUNT", "#d8322c", 34.46], [36.38, 38.0, "VOID HIGHLORD", ["#ffd9cc", "#ff4a34"], "DPS", "#7a3fd0", 36.7]];
/** hitungan mundur melingkar */
const Hitung: React.FC<{ v: number; n: number; c?: string; px?: number }> = ({ v, n, c = "#ff4a34", px = 210 }) => (
  <div style={{ position: "relative", width: px, height: px }}><svg width={px} height={px} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}><circle cx={50} cy={50} r={46} fill="#1a1016" /><circle cx={50} cy={50} r={36} fill="none" stroke="#4a3a44" strokeWidth={13} /><circle cx={50} cy={50} r={36} fill="none" stroke={c} strokeWidth={13} strokeDasharray={`${226.2 * clamp01(v)} 300`} transform="rotate(-90 50 50)" /></svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F1, fontSize: px * 0.46, color: "#fff", paddingBottom: px * 0.02 }}>{n}</div></div>
);
const Tombol: React.FC<{ s: string; tekan: number }> = ({ s, tekan }) => (
  <div style={{ width: 330, height: 250, borderRadius: 44, background: "#8d8794", border: "11px solid #1a1016", transform: `translateY(${18 * tekan}px)`, boxShadow: `0 ${30 - 22 * tekan}px 0 rgba(20,8,14,.6)` }}><div style={{ margin: "8px 20px 0", height: 180, borderRadius: 30, background: tekan > 0.5 ? "#ffd84a" : "#f4f1ee", border: "8px solid #1a1016", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F1, fontSize: 104, color: "#1a1016" }}>{s}</div></div>
);
/** papan pembagian tugas di Tyndarius: baris menyala saat disebut */
const TUGAS: [string, string, string, number][] = [["ARCHPALADIN", "BOSS", "#e0a020", 112.4], ["LEGION REVENANT", "ORB KIRI", "#d8322c", 115.36], ["DPS", "ORB KANAN", "#2f6fd0", 118.0], ["LORD OF ORDER", "BUFF", "#2f9f58", 124.2]];
const Papan: React.FC<{ t: number }> = ({ t }) => { let akt = -1; TUGAS.forEach((x, i) => { if (t >= x[3] - 0.05) akt = i; }); return (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{TUGAS.map(([n, g, c, t0], i) => { const on = t >= t0 - 0.05, s = 1 + (i === akt ? 0.05 * (1 - smooth((t - t0 - 0.3) / 0.3)) * smooth((t - t0 + 0.05) / 0.12) : 0), m = pop(t, 111.3 + i * 0.07, 0.22); return (
    <div key={n} style={{ display: "flex", alignItems: "center", gap: 14, width: 860, height: 82, borderRadius: 24, border: "7px solid #1a1016", background: on ? "#fff6e2" : "#5a4a54", opacity: on ? (i === akt ? 1 : 0.86) : 0.9, transform: `scale(${s * m})`, boxShadow: i === akt ? "0 0 0 7px #ffd83a, 0 8px 0 rgba(20,8,14,.45)" : "0 6px 0 rgba(20,8,14,.45)" }}>
      <span style={{ flex: 1, paddingLeft: 26, fontFamily: F1, fontSize: 45, color: on ? "#2a1a22" : "#d8ccd2", whiteSpace: "nowrap" }}>{n}</span><span style={{ width: 340, height: 68, borderRadius: "0 15px 15px 0", background: on ? c : "#40323a", fontFamily: F1, fontSize: 45, color: on ? "#fff" : "#a99aa2", display: "flex", alignItems: "center", justifyContent: "center", ...(on ? garis(8) : {}) }}>{g}</span></div>); })}</div>); };
const Orang: React.FC<{ on: boolean }> = ({ on }) => <svg width={76} height={92} viewBox="0 0 76 92"><circle cx={38} cy={24} r={18} fill={on ? "#7bea6a" : "#5a4a54"} stroke="#1a1016" strokeWidth={7} /><path d="M10 86 Q10 48 38 48 Q66 48 66 86 Z" fill={on ? "#7bea6a" : "#5a4a54"} stroke="#1a1016" strokeWidth={7} strokeLinejoin="round" /></svg>;
const Kotak: React.FC<{ children: React.ReactNode; st?: React.CSSProperties }> = ({ children, st }) => <div style={{ background: "rgba(29,20,32,.88)", border: "7px solid #1a1016", borderRadius: 34, padding: "18px 30px 22px", ...st }}>{children}</div>;
const HP: [string, string] = ["#b6f58a", "#3fbf4a"], BHY: [string, string] = ["#ff8a78", "#e0281c"];

export const Overlay: React.FC = () => {
  const t = useF() / FPS;
  const d1 = lin([[53.75, 1], [53.85, 0.985], [54.1, 0.985], [54.2, 0.967], [54.46, 0.967], [54.56, 0.95]], t), hp = lin([[56.98, 1], [57.12, 0]], t), d2 = lin([[63.6, 0.62], [63.7, 0.54], [64.2, 0.54], [64.3, 0.46], [64.8, 0.46], [64.9, 0.38], [65.24, 0.38], [65.34, 0.3]], t);
  const skt = lin([[106.8, 0.25], [108.4, 0.92]], t), krs = lin([[108.9, 0.2], [109.7, 0.9]], t);
  return (
    <AbsoluteFill>
      <Muncul t={t} a={8.68} b={9.96} y={330} getar={26} dur={0.3}><Besar s="ULTRA" px={250} g={EMAS} st={0.12} /><div style={{ marginTop: -18, transform: `scale(${pop(t, 9.03, 0.26)})` }}><Besar s="DAILY" px={290} g={["#ffe6a0", "#ff6a1f"]} st={0.12} /></div></Muncul>
      <Muncul t={t} a={10.12} b={11.42} y={240}><Minggu t={t} judul="RESET TIAP HARI" g={EMAS} on={(i) => pop(t, 10.5 + i * 0.075)} /></Muncul>
      <Muncul t={t} a={11.5} b={14.28} y={235}><Besar s="RESET" px={130} g={EMAS} /><div style={{ transform: `scale(${pop(t, 12.14)})` }}><Pil px={64} st={{ marginTop: 10 }}>± 11.00 – 12.00 WIB</Pil></div></Muncul>
      <Muncul t={t} a={16.36} b={17.4} y={215}><Besar s="ITEM WAJIB" px={150} /></Muncul>
      <Muncul t={t} a={17.46} b={19.12} y={190} getar={16}><Besar s="SCROLL OF" px={120} g={["#fff0d8", "#ff9a5a"]} /><Besar s="ENRAGE" px={190} g={MERAH} /></Muncul>
      <Muncul t={t} a={20.0} b={21.7} y={210} getar={26}><Besar s="TAUNT!" px={240} g={MERAH} st={0.13} /></Muncul>
      <Muncul t={t} a={21.76} b={23.28} y={165}><Besar s="BOSS NYERANG" px={100} /><Besar s="KAMU DOANG" px={128} g={MERAH} /></Muncul>
      <Muncul t={t} a={23.3} b={24.14} y={110} getar={12}><Hitung v={1 - (t - 23.3) / 5} n={Math.min(6, Math.max(1, 6 - Math.floor((t - 23.34) * 3)))} px={200} /><div style={{ marginTop: 6 }}><Besar s="6 DETIK" px={120} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={24.3} b={26.02} y={215}><Besar s="BIKIN SCROLL" px={132} g={EMAS} /><div style={{ transform: `scale(${pop(t, 25.04)})` }}><Pil st={{ marginTop: 14 }} px={62}><span style={{ color: "#8fe3ff" }}>/join </span>spellcraft</Pil></div></Muncul>
      <Muncul t={t} a={26.04} b={27.2} y={235} getar={10}><Besar s="ZEALOUS INK" px={150} g={EMAS} /></Muncul>
      <Muncul t={t} a={28.18} b={29.45} y={225}><Besar s="TIM DASAR" px={150} g={EMAS} /><div style={{ marginTop: 4 }}><Besar s="4 ORANG" px={130} /></div></Muncul>
      {TIM.map(([a, b, s, g, tg, c, t2]) => <Muncul key={s} t={t} a={a} b={b} y={190} getar={12}><Besar s={s} px={s.length > 13 ? 116 : 132} g={g} /><Ikon t={t} a={a} n={SKILL[s]} /><div style={{ transform: `scale(${pop(t, t2, 0.22)})`, marginTop: 16 }}><Pil px={72} bg={c} st={{ padding: "4px 46px 8px", ...garis(10) }}>{tg}</Pil></div></Muncul>)}
      <Muncul t={t} a={35.24} b={36.34} y={215} getar={16}><Besar s="1 DPS" px={210} g={["#ffe2b8", "#ff7a2a"]} /></Muncul>
      <Boss t={t} a={39.3} b={40.55} n={1} nama="ULTRA EZRAJAL" map="ultraezrajal" />
      <Muncul t={t} a={41.04} b={42.4} y={215} getar={30}><Besar s="COUNTER" px={168} g={MERAH} /><div style={{ marginTop: -8 }}><Besar s="ATTACK!" px={168} g={MERAH} /></div></Muncul>
      <Muncul t={t} a={42.44} b={44.2} y={215}><Hitung v={1 - (t - 42.44) / 2} n={Math.min(6, Math.max(1, 6 - Math.floor((t - 42.5) * 3)))} c="#ffb52a" px={210} /><div style={{ marginTop: 6 }}><Besar s="6 DETIK" px={110} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={44.24} b={45.15} y={250} getar={30}><Besar s="DIPANTULIN!" px={150} g={EMAS} /></Muncul>
      <Muncul t={t} a={45.82} b={47.02} y={240} getar={14}><Besar s="ANCANG-ANCANG!" px={112} g={EMAS} /></Muncul>
      <Muncul t={t} a={47.02} b={48.1} y={205}><Tombol s="ESC" tekan={smooth((t - 47.12) / 0.07) * (1 - smooth((t - 47.62) / 0.15))} /></Muncul>
      <Muncul t={t} a={48.14} b={49.12} y={225} getar={24}><Besar s="STOP" px={210} g={MERAH} st={0.13} /><div style={{ marginTop: -6 }}><Besar s="MUKUL!" px={150} /></div></Muncul>
      <Muncul t={t} a={49.6} b={51.45} y={240} getar={14}><Besar s="LANJUT!" px={190} g={HP} /></Muncul>
      <Boss t={t} a={52.42} b={53.6} n={2} nama="ULTRA WARDEN" map="ultrawarden" />
      <Muncul t={t} a={53.62} b={55.66} y={225}><Bar judul="ULTRA WARDEN" v={d1} teks={`${Math.round(d1 * 100)}%`} c={BHY} /><div style={{ transform: `scale(${pop(t, 54.46)})`, marginTop: 18 }}><Pil px={56} bg="#d8322c" st={garis(9)}>TIAP TURUN 5%</Pil></div></Muncul>
      <Muncul t={t} a={55.7} b={56.6} y={240} getar={26}><Besar s="GELOMBANG!" px={160} g={["#f3dcff", "#a04aff"]} /></Muncul>
      <Muncul t={t} a={56.64} b={57.86} y={225} getar={t < 57.4 && t > 56.98 ? 30 : 0}><Bar judul="HP KAMU" v={hp} teks={hp < 0.02 ? "1" : hp > 0.98 ? "FULL" : `${Math.round(hp * 100)}%`} c={hp < 0.3 ? BHY : HP} /></Muncul>
      <Muncul t={t} a={58.7} b={60.2} y={225}><Besar s="LEGION REVENANT" px={112} g={["#e2f3ff", "#3f9dff"]} /></Muncul>
      <Muncul t={t} a={60.26} b={61.6} y={205} getar={16}><Besar s="SCROLL OF" px={110} g={["#fff0d8", "#ff9a5a"]} /><Besar s="ENRAGE" px={170} g={MERAH} /></Muncul>
      <Muncul t={t} a={61.66} b={63.1} y={225} getar={12}><Besar s="GELOMBANG" px={120} g={["#f3dcff", "#a04aff"]} /><Besar s="KETARIK KE DIA" px={118} /></Muncul>
      <Muncul t={t} a={63.3} b={67.1} y={225}><Bar judul="ULTRA WARDEN" v={d2} teks={`${Math.round(d2 * 100)}%`} c={BHY} /><div style={{ transform: `scale(${pop(t, 65.24)})`, marginTop: 18 }}><Pil px={56} bg="#d8322c" st={garis(9)}>30% = TAUNT LAGI</Pil></div></Muncul>
      <Muncul t={t} a={67.18} b={67.98} y={225} getar={30}><Besar s="NGAMUK!" px={210} g={MERAH} st={0.13} /></Muncul>
      <Boss t={t} a={69.1} b={70.05} n={3} nama="ULTRA ENGINEER" map="ultraengineer" />
      <Muncul t={t} a={71.34} b={72.92} y={215} getar={20}><Besar s="JANGAN" px={170} g={MERAH} /><div style={{ marginTop: -6 }}><Besar s="LANGSUNG MAJU!" px={118} /></div></Muncul>
      <Muncul t={t} a={73.0} b={73.78} y={240} getar={26}><Besar s="SEKALI TEMBAK!" px={122} g={BIRU} /></Muncul>
      <Muncul t={t} a={75.58} b={76.4} y={225} getar={26}><Besar s="KEBAL!" px={230} g={BIRU} st={0.13} /></Muncul>
      <Muncul t={t} a={76.5} b={80.36} y={235}><div style={{ display: "flex", gap: 14 }}><Langkah on={1} n={1} s="DEFENSE" c="#d8322c" /><Langkah on={clamp01((t - 78.12) / 0.25)} n={2} s="ATTACK" c="#2f6fd0" /><Langkah on={clamp01((t - 79.4) / 0.25)} n={3} s="BOSS" c="#e0a020" /></div></Muncul>
      <Muncul t={t} a={82.04} b={82.98} y={215} getar={30}><Besar s="COUNTER" px={168} g={MERAH} /><div style={{ marginTop: -8 }}><Besar s="ATTACK!" px={168} g={MERAH} /></div></Muncul>
      <Muncul t={t} a={83.16} b={84.78} y={230}><Besar s="TIAP 45 DETIK" px={138} g={EMAS} /></Muncul>
      <Muncul t={t} a={84.82} b={86.38} y={215} getar={34}><Besar s="LASER" px={190} g={BIRU} st={0.13} /><div style={{ marginTop: -6 }}><Besar s="RAKSASA!" px={170} g={BIRU} /></div></Muncul>
      <Muncul t={t} a={86.46} b={88.02} y={225} getar={12}><Besar s="DAMAGE DIBAGI" px={118} /><Besar s="KE SEMUA" px={150} g={BIRU} /></Muncul>
      <Muncul t={t} a={88.08} b={90.4} y={185}>{[[4, 0.25, "AMAN", HP, 88.1], [1, 1, "MATI", BHY, 88.8]].map(([n, v, s, c, a]) => <Kotak key={s as string} st={{ marginBottom: 14, transform: `scale(${pop(t, a as number, 0.24)})` }}><div style={{ display: "flex", alignItems: "center", gap: 22 }}><div style={{ display: "flex", gap: 4 }}>{[0, 1, 2, 3].map((i) => <Orang key={i} on={i < (n as number)} />)}</div><Bar judul="LASER" v={(v as number) * smooth((t - (a as number)) / 0.35)} teks={s as string} c={c as [string, string]} lebar={440} /></div></Kotak>)}</Muncul>
      <Muncul t={t} a={90.98} b={92.9} y={112}><Besar s="INSIGNIA" px={130} g={EMAS} /></Muncul>
      <Muncul t={t} a={93.36} b={94.86} y={210} getar={16}><Besar s="EXALTED" px={138} g={EMAS} /><Besar s="APOTHEOSIS" px={138} g={EMAS} /></Muncul>
      <Muncul t={t} a={95.7} b={98.4} y={205} getar={26}><Besar s="+51%" px={270} g={EMAS} st={0.12} /><div style={{ marginTop: -6 }}><Besar s={t < 97.46 ? "DAMAGE" : "KE SEMUA MONSTER"} px={t < 97.46 ? 110 : 92} /></div></Muncul>
      <Muncul t={t} a={98.5} b={99.36} y={240} getar={20}><Besar s="GILA, KAN?!" px={160} g={EMAS} /></Muncul>
      <Muncul t={t} a={101.38} b={102.4} y={240}><Besar s="KERJA SAMA!" px={156} g={EMAS} /></Muncul>
      <Boss t={t} a={103.18} b={104.6} n={4} nama="ULTRA TYNDARIUS" map="ultratyndarius" />
      <Muncul t={t} a={105.18} b={106.7} y={225}><Besar s="2 ORB API" px={170} g={["#ffe2a8", "#ff5a1f"]} /></Muncul>
      <Muncul t={t} a={106.8} b={110.2} y={190}><Kotak><Bar judul="DAMAGE BOSS" v={skt} teks={t > 107.95 ? "MAKIN SAKIT" : ""} c={BHY} lebar={840} /><div style={{ height: 14 }} /><Bar judul="PERTAHANAN" v={krs} teks={t > 109.06 ? "MAKIN KERAS" : ""} c={["#ffd98a", "#e0901c"]} lebar={840} /></Kotak></Muncul>
      <Muncul t={t} a={110.45} b={111.24} y={230} getar={16}><Besar s="KUNCINYA..." px={150} g={EMAS} /></Muncul>
      {t > 111.24 && t < 120.3 && <Muncul t={t} a={111.24} b={120.3} y={170}><Papan t={t} /></Muncul>}
      <Muncul t={t} a={120.9} b={122.55} y={205} getar={16}><Besar s="CHAOS AVENGER" px={126} g={["#efe2ff", "#9a5aff"]} /><Ikon t={t} a={120.95} n={["Skill310", "Skill311", "Skill312", "Skill313"]} /></Muncul>
      <Muncul t={t} a={122.66} b={124.0} y={195} getar={t > 123.1 ? 14 : 0}><div style={{ display: "flex", alignItems: "center", gap: 26 }}><Img src={staticFile("aqw/ikon/Skill312.png")} style={{ width: 200, height: 185, filter: "drop-shadow(0 8px 0 rgba(20,8,14,.55))", transform: `scale(${1 + 0.18 * Math.max(0, 1 - Math.abs(t - 123.14) / 0.14)})` }} /><div><Besar s="TAUNT" px={130} g={MERAH} /><Besar s="BAWAAN" px={130} /></div></div></Muncul>
      {t > 124.1 && t < 128.25 && <Muncul t={t} a={124.1} b={128.25} y={170}><Papan t={t} /></Muncul>}
      <Muncul t={t} a={128.44} b={131.95} y={225}><div style={{ display: "flex", gap: 14 }}><Langkah on={clamp01((t - 129.38) / 0.25)} n={1} s="ORB KIRI" c="#d8322c" /><Langkah on={clamp01((t - 130.28) / 0.25)} n={2} s="KANAN" c="#2f6fd0" /><Langkah on={clamp01((t - 131.2) / 0.25)} n={3} s="BOSS" c="#e0a020" /></div></Muncul>
      <Muncul t={t} a={132.7} b={134.55} y={200}>{t < 133.5 ? <Besar s="ORB HIDUP LAGI" px={118} g={["#ffe2a8", "#ff5a1f"]} /> : <><Hitung v={1 - (t - 133.5) / 4} n={Math.max(1, 30 - Math.floor((t - 133.52) * 7))} c="#ff9a2a" px={230} /><div style={{ marginTop: 6 }}><Besar s="30 DETIK" px={116} g={EMAS} /></div></>}</Muncul>
      <Muncul t={t} a={135.4} b={137.5} y={205} getar={26}><Besar s="JANGAN" px={170} g={MERAH} /><div style={{ marginTop: -6 }}><Besar s="BARENGAN!" px={170} g={MERAH} /></div></Muncul>
      <Muncul t={t} a={137.68} b={138.95} y={225} getar={20}><Besar s="MUNCULNYA" px={118} /><Besar s="JUGA BARENGAN" px={122} g={["#ffe2a8", "#ff4a1f"]} /></Muncul>
      <Muncul t={t} a={139.12} b={140.6} y={225}><div style={{ display: "flex", gap: 14 }}><Langkah on={clamp01((t - 139.2) / 0.2)} n={1} s="ORB KIRI" c="#d8322c" /><Langkah on={clamp01((t - 139.6) / 0.2)} n={2} s="KANAN" c="#2f6fd0" /><Langkah on={clamp01((t - 140.0) / 0.2)} n={3} s="BOSS" c="#e0a020" /></div></Muncul>
      <Muncul t={t} a={140.76} b={142.0} y={215} getar={34}><Besar s="TUMBANG!" px={190} g={EMAS} st={0.13} /></Muncul>
      <Muncul t={t} a={143.58} b={145.3} y={205} getar={16}><Besar s="INFERNAL FLAME" px={118} g={EMAS} /><Besar s="PYROMANCER" px={142} g={["#ffd9a0", "#ff5a1f"]} /></Muncul>
      <Muncul t={t} a={146.16} b={148.0} y={205} getar={26}><Besar s="+35%" px={270} g={EMAS} st={0.12} /><div style={{ marginTop: -6 }}><Besar s="DAMAGE" px={110} /></div></Muncul>
      <Muncul t={t} a={148.38} b={152.5} y={175}><Besar s="+25% BONUS" px={150} g={EMAS} /><div style={{ display: "flex", gap: 20, marginTop: 20 }}><Chip t={t} a={149.36} n="GOLD" /><Chip t={t} a={149.99} n="XP" /><Chip t={t} a={150.61} n="REP" /></div><div style={{ marginTop: 16 }}><Chip t={t} a={151.28} n="CLASS POINTS" /></div></Muncul>
      <Muncul t={t} a={153.3} b={154.7} y={235}><Besar s="TIM KOMPAK" px={160} g={EMAS} /></Muncul>
      <Muncul t={t} a={154.76} b={156.4} y={215} getar={14}><Besar s="1 BOSS = HITUNGAN" px={98} /><Besar s="MENIT!" px={190} g={EMAS} /></Muncul>
      <Muncul t={t} a={157.12} b={158.4} y={225} getar={26}><Besar s="MAKIN SAKIT!" px={150} g={["#ffe2a8", "#ff4a1f"]} /></Muncul>
      {t > 161.98 && <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${pop(t, 161.98, 0.24)})` }}><div style={{ background: "#fff", border: "10px solid #1a1016", borderRadius: 54, padding: "26px 54px 30px", position: "relative", boxShadow: "0 12px 0 rgba(20,8,14,.45)" }}><Besar s="KOMENTAR" px={136} g={["#ff8a5a", "#e2281c"]} st={0.1} /><div style={{ position: "absolute", left: 120, bottom: -56, width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "64px solid transparent", borderTop: "56px solid #1a1016" }} /></div></div>}
      <Subtitle t={t} />
    </AbsoluteFill>
  );
};
