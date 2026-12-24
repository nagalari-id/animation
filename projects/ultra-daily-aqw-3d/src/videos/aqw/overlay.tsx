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
  const g = GRUP[i], akhir = g[g.length - 1].e, next = GRUP[i + 1]?.[0].s ?? 99; if (t > Math.max(akhir + 0.45, akhir) && t < next - 0.06) return null;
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
const SKILL: Record<string, string[]> = { "LORD OF ORDER": ["LoO1", "LoO2", "LoO3", "LoO4"], ARCHPALADIN: ["Skill218", "Skill219", "Skill220", "Skill221"], "LEGION REVENANT": ["LRA1", "LRA2", "LRA3", "LRA4"] };
const TIM: [number, number, string, [string, string]][] = [[73.74, 74.7, "LORD OF ORDER", ["#fff3da", "#e0a050"]], [74.72, 75.46, "ARCHPALADIN", EMAS], [75.48, 76.42, "LEGION REVENANT", ["#e2f3ff", "#3f9dff"]], [76.46, 77.5, "1 DPS", ["#ffe2b8", "#ff7a2a"]]];

export const Overlay: React.FC = () => {
  const t = useF() / FPS;
  const darah = lin([[31.0, 1], [31.25, 1], [31.33, 0.78], [31.62, 0.78], [31.7, 0.5], [31.98, 0.5], [32.08, 0.24]], t), hp = t < 35.9 ? lin([[33.86, 1], [34.0, 0]], t) : smooth((t - 36.0) / 0.55);
  return (
    <AbsoluteFill>
      <Muncul t={t} a={8.42} b={10.0} y={330} getar={26} dur={0.3}><Besar s="ULTRA" px={250} g={EMAS} st={0.12} /><div style={{ marginTop: -18 }}><Besar s="DAILY" px={290} g={["#ffe6a0", "#ff6a1f"]} st={0.12} /></div></Muncul>
      <Muncul t={t} a={10.5} b={12.75} y={205}><Minggu t={t} judul="ULTRA WEEKLY" g={BIRU} on={(i) => (i === 0 ? pop(t, 10.95) : 0)} />{t > 11.45 && <div style={{ transform: `scale(${pop(t, 11.46)})` }}><Minggu t={t} judul="ULTRA DAILY" g={EMAS} on={(i) => pop(t, 11.75 + i * 0.075)} /></div>}</Muncul>
      <Muncul t={t} a={13.05} b={15.2} y={235}><Besar s="RESET" px={130} g={EMAS} /><Pil px={64} st={{ marginTop: 10 }}>± 11.00 – 12.00 WIB</Pil></Muncul>
      <Boss t={t} a={19.5} b={21.42} n={1} nama="ULTRA EZRAJAL" map="ultraezrajal" />
      <Muncul t={t} a={22.52} b={24.36} y={215} getar={30}><Besar s="COUNTER" px={168} g={MERAH} /><div style={{ marginTop: -8 }}><Besar s="ATTACK!" px={168} g={MERAH} /></div></Muncul>
      <Muncul t={t} a={24.42} b={25.45} y={250} getar={30}><Besar s="DIPANTULIN!" px={150} g={EMAS} /></Muncul>
      <Muncul t={t} a={26.9} b={28.2} y={250} getar={24}><Besar s="STOP!" px={260} g={MERAH} st={0.13} /></Muncul>
      <Boss t={t} a={29.7} b={31.0} n={2} nama="ULTRA WARDEN" map="ultrawarden" />
      <Muncul t={t} a={31.02} b={33.5} y={225}><Bar judul="ULTRA WARDEN" v={darah} teks={`${Math.round(darah * 100)}%`} c={["#ff8a78", "#e0281c"]} /></Muncul>
      <Muncul t={t} a={33.52} b={37.45} y={225} getar={t < 34.3 ? 30 : 0}><Bar judul="HP KAMU" v={hp} teks={t < 33.86 ? "FULL" : hp < 0.02 ? "1" : hp > 0.98 ? "FULL" : `${Math.round(hp * 100)}%`} c={hp < 0.3 ? ["#ff8a78", "#e0281c"] : ["#b6f58a", "#3fbf4a"]} /></Muncul>
      <Boss t={t} a={38.64} b={39.95} n={3} nama="ULTRA ENGINEER" map="ultraengineer" />
      <Muncul t={t} a={41.76} b={42.74} y={225} getar={26}><Besar s="KEBAL!" px={230} g={BIRU} st={0.13} /></Muncul>
      <Muncul t={t} a={42.84} b={45.2} y={235}><div style={{ display: "flex", gap: 18 }}><Langkah on={1} n={1} s="DEFENSE" c="#d8322c" /><Langkah on={clamp01((t - 44.1) / 0.25)} n={2} s="ATTACK" c="#2f6fd0" /></div></Muncul>
      <Muncul t={t} a={46.82} b={47.72} y={215} getar={30}><Besar s="COUNTER" px={168} g={MERAH} /><div style={{ marginTop: -8 }}><Besar s="ATTACK!" px={168} g={MERAH} /></div></Muncul>
      <Muncul t={t} a={48.0} b={50.35} y={112}><Besar s="INSIGNIA" px={130} g={EMAS} /></Muncul>
      <Muncul t={t} a={50.62} b={52.12} y={210} getar={16}><Besar s="EXALTED" px={138} g={EMAS} /><Besar s="APOTHEOSIS" px={138} g={EMAS} /></Muncul>
      <Muncul t={t} a={53.08} b={56.0} y={205} getar={26}><Besar s="+51%" px={270} g={EMAS} st={0.12} /><div style={{ marginTop: -6 }}><Besar s={t < 54.72 ? "DAMAGE" : "KE SEMUA MONSTER"} px={t < 54.72 ? 110 : 92} /></div></Muncul>
      <Boss t={t} a={56.8} b={58.34} n={4} nama="ULTRA TYNDARIUS" map="ultratyndarius" />
      <Muncul t={t} a={58.66} b={61.72} y={225}><div style={{ display: "flex", gap: 14 }}><Langkah on={clamp01((t - 58.66) / 0.25)} n={1} s="ORB KIRI" c="#d8322c" /><Langkah on={clamp01((t - 59.6) / 0.25)} n={2} s="KANAN" c="#2f6fd0" /><Langkah on={clamp01((t - 60.7) / 0.25)} n={3} s="BOSS" c="#e0a020" /></div></Muncul>
      <Muncul t={t} a={62.0} b={63.52} y={205} getar={26}><Besar s="JANGAN" px={170} g={MERAH} /><div style={{ marginTop: -6 }}><Besar s="BARENGAN!" px={170} g={MERAH} /></div></Muncul>
      <Muncul t={t} a={64.62} b={66.3} y={205} getar={16}><Besar s="INFERNAL FLAME" px={118} g={EMAS} /><Besar s="PYROMANCER" px={142} g={["#ffd9a0", "#ff5a1f"]} /></Muncul>
      <Muncul t={t} a={67.26} b={68.42} y={205} getar={26}><Besar s="+35%" px={270} g={EMAS} st={0.12} /><div style={{ marginTop: -6 }}><Besar s="DAMAGE" px={110} /></div></Muncul>
      <Muncul t={t} a={68.76} b={72.45} y={175}><Besar s="+25% BONUS" px={150} g={EMAS} /><div style={{ display: "flex", gap: 20, marginTop: 20 }}><Chip t={t} a={69.58} n="GOLD" /><Chip t={t} a={70.14} n="XP" /><Chip t={t} a={70.77} n="REP" /></div><div style={{ marginTop: 16 }}><Chip t={t} a={71.26} n="CLASS POINTS" /></div></Muncul>
      <Muncul t={t} a={72.6} b={73.7} y={240}><Besar s="TIM AMAN" px={170} /></Muncul>
      {TIM.map(([a, b, s, g]) => <Muncul key={s} t={t} a={a} b={b} y={250} getar={12}><Besar s={s} px={s.length > 13 ? 116 : 132} g={g} />{SKILL[s] && <div style={{ display: "flex", gap: 16, marginTop: 14 }}>{SKILL[s].map((n, i) => <Img key={n} src={staticFile(`aqw/ikon/${n}.png`)} style={{ width: 124, height: 115, transform: `scale(${pop(t, a + 0.1 + i * 0.05, 0.22)})`, filter: "drop-shadow(0 6px 0 rgba(20,8,14,.55))" }} />)}</div>}</Muncul>)}
      <Muncul t={t} a={77.76} b={79.35} y={205}><Besar s="10–15 MENIT" px={156} g={EMAS} /><Pil px={56} st={{ marginTop: 10 }}>cukup sekali sehari</Pil></Muncul>
      <Muncul t={t} a={79.92} b={80.8} y={225} getar={26}><Besar s="MAKIN SAKIT!" px={150} g={["#ffe2a8", "#ff4a1f"]} /></Muncul>
      {t > 84.12 && <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${pop(t, 84.12, 0.24)})` }}><div style={{ background: "#fff", border: "10px solid #1a1016", borderRadius: 54, padding: "26px 54px 30px", position: "relative", boxShadow: "0 12px 0 rgba(20,8,14,.45)" }}><Besar s="KOMENTAR" px={136} g={["#ff8a5a", "#e2281c"]} st={0.1} /><div style={{ position: "absolute", left: 120, bottom: -56, width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "64px solid transparent", borderTop: "56px solid #1a1016" }} /></div></div>}
      <Subtitle t={t} />
    </AbsoluteFill>
  );
};
