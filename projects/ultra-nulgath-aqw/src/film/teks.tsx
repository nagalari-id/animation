// Teks di layar "Cara Mengalahkan Ultra Nulgath". Huruf, panel, dan bar meniru gaya AQW (papan.tsx).
// Zona teks y 130-620; subtitle otomatis di bawah. Satu ide pada satu waktu, muncul tepat saat katanya disebut.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useF } from "./frame";
import { pop, smooth, clamp01, easeOut, lin } from "./gerak";
import { KJ as K, SHOTS, w, TOTAL } from "./story";
import { Subtitle, Muncul, Besar, Pil, Panel, Hitung, Orang, F1, F3, garis } from "./papan";

const gbr = (n: string) => staticFile(`aqw/${n}.webp`), ikut = (t: number, a: number, d = 0.26): React.CSSProperties => ({ transform: `scale(${pop(t, a - 0.03, d)})` });
const A = (i: number) => SHOTS[i - 1].a / 30, B = (i: number) => SHOTS[i - 1].b / 30;
type L = "emas" | "merah" | "biru" | "perak" | "hijau" | "ungu";
const MERAHP = "#a81c16", HIJAUP = "#2c7a34", BIRUP = "#1f5a9c", lebar = (s: string, p: number, W = 985) => Math.min(p, W / (0.64 * s.length));
/** bar darah boss seperti di game: nama, sisa darah, angka */
const Bar1: React.FC<{ nama: string; v: number; s: string; W: number; c: [string, string]; ikon?: string; z?: number; u?: number }> = ({ nama, v, s, W, c, ikon, z = 1, u = 0 }) => (
  <div style={{ width: W, position: "relative" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: "0 12px 4px", fontFamily: F3, fontWeight: 700, fontSize: 42, color: "#fff6e2", textShadow: "0 0 6px #1a0805, 0 4px 0 #1a0805, 0 0 3px #1a0805", whiteSpace: "nowrap" }}><span>{nama}</span><span style={{ color: "#ffd86a" }}>{s}</span></div>
    <div style={{ height: 46, borderRadius: 12, border: "4px solid #d9a441", outline: "4px solid #1a0805", background: "#2a0c10", overflow: "hidden" }}><div style={{ width: `${Math.max(1, v * 100)}%`, height: "100%", background: `linear-gradient(180deg, rgba(255,255,255,.45), rgba(255,255,255,0) 45%, rgba(0,0,0,.25)), linear-gradient(90deg, ${c[0]}, ${c[1]})` }} /></div>
    {ikon && <Img src={gbr(ikon)} style={{ position: "absolute", left: 6, top: 112, width: 92, transform: `scale(${z})`, transformOrigin: "20% 10%", filter: "drop-shadow(0 5px 0 rgba(20,4,4,.7))" }} />}
  </div>);
export const BarNulgath: React.FC<{ n: number; p: number; taunt?: number; u?: number }> = ({ n, p, taunt, u }) => (
  <div style={{ display: "flex", gap: 34, alignItems: "flex-start" }}><Bar1 nama="Nulgath" v={n} s={n < 0.0005 ? "MATI" : `${(10 * n).toFixed(1).replace(".0", "").replace(".", ",")} juta`} W={560} c={["#ff6a4a", "#c4141c"]} ikon={taunt ? "tanda/tengkorak" : undefined} z={taunt} u={u} /><Bar1 nama="Pedang" v={p} s={p >= 0.995 ? "1 juta" : p < 0.0005 ? "HANCUR" : `${Math.round(1000 * p)} ribu`} W={360} c={["#ffc04a", "#e0681c"]} /></div>);
/** Advanced Options > Auras UI (digambar ulang, bukan tangkapan layar) */
export const PapanAura: React.FC<{ on: number }> = ({ on }) => (
  <Panel W={860}><div style={{ fontFamily: F3, fontWeight: 700, fontSize: 58, color: "#ffd86a", textAlign: "center", marginBottom: 14 }}>Advanced Options</div>
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "14px 22px", borderRadius: 16, border: "3px solid #d9a441", background: "linear-gradient(90deg, rgba(90,160,70,.55), rgba(90,160,70,.15))" }}>
      <div style={{ width: 66, height: 66, borderRadius: 12, border: "4px solid #e2ae46", background: "#140609", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={54} height={54} viewBox="0 0 64 64" style={{ transform: `scale(${on})` }}><path d="M10 34 L26 50 L54 14" fill="none" stroke="#8dff6a" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></svg></div>
      <span style={{ flex: 1, fontFamily: F3, fontWeight: 700, fontSize: 60, color: "#fff6e2" }}>Auras UI</span><Img src={gbr("tanda/tengkorak")} style={{ width: 78 }} /></div></Panel>);

/** judul satu atau dua baris; ukuran menyesuaikan lebar layar */
const J: React.FC<{ t: number; a: number; b: number; s1: string; s2?: string; p1?: number; p2?: number; l1?: L; l2?: L; a2?: number; y?: number; getar?: number }> = ({ t, a, b, s1, s2, p1 = 140, p2 = 150, l1 = "perak", l2 = "emas", a2, y = 175, getar = 12 }) => (
  <Muncul t={t} a={a} b={b} y={y} getar={getar}><Besar s={s1} px={lebar(s1, p1)} l={s2 ? l1 : l1 === "perak" ? "emas" : l1} />{s2 && <div style={{ marginTop: 2, ...(a2 !== undefined ? ikut(t, a2) : {}) }}><Besar s={s2} px={lebar(s2, p2)} l={l2} /></div>}</Muncul>
);
const Tag: React.FC<{ t: number; a: number; b: number; y?: number; bg?: string; px?: number; children: React.ReactNode }> = ({ t, a, b, y = 150, bg = MERAHP, px = 56, children }) => <Muncul t={t} a={a} b={b} y={y}><Pil bg={bg} px={px}>{children}</Pil></Muncul>;
/** kecil di pil, besar di bawahnya */
const Bab: React.FC<{ t: number; a: number; b: number; kecil: string; besar: string; a2?: number; px?: number; y?: number; bg?: string; l?: L }> = ({ t, a, b, kecil, besar, a2, px = 130, y = 160, bg = MERAHP, l = "emas" }) => <Muncul t={t} a={a} b={b} y={y} getar={8}><Pil bg={bg} px={60}>{kecil}</Pil><div style={{ marginTop: 8, ...(a2 !== undefined ? ikut(t, a2) : {}) }}><Besar s={besar} px={lebar(besar, px)} l={l} /></div></Muncul>;
/** tulisan boss di tengah layar game: miring, merah, bertanda kutip */
const Ucap: React.FC<{ t: number; a: number; b: number; s: [string, string]; a2: number; y?: number; k?: number }> = ({ t, a, b, s, a2, y = 330, k = 1 }) => <Muncul t={t} a={a} b={b} y={y} getar={16} dur={0.2}><div style={{ width: 1000 * k, padding: `${20 * k}px 0 ${26 * k}px`, textAlign: "center", background: "linear-gradient(90deg, rgba(40,4,4,0), rgba(40,4,4,.86) 14%, rgba(40,4,4,.86) 86%, rgba(40,4,4,0))", fontFamily: F3, fontWeight: 700, fontSize: 104 * k, lineHeight: 1.04, color: "#ff6a4a", textShadow: "0 0 26px rgba(255,60,20,.75), 0 5px 0 #1a0403" }}><div>{s[0]}</div><div style={ikut(t, a2, 0.2)}>{s[1]}</div></div></Muncul>;
/** kotak ketik /join */
const Join: React.FC<{ t: number; a: number; b: number; s: string; a1: number; b1: number; y?: number }> = ({ t, a, b, s, a1, b1, y = 200 }) => <Muncul t={t} a={a} b={b} y={y}><Panel W={960}><div style={{ background: "#0c0507", border: "4px solid #e2ae46", borderRadius: 16, padding: "0 28px 10px", fontFamily: F3, fontWeight: 700, fontSize: 84, lineHeight: 1, color: "#fff6e2", whiteSpace: "pre", height: 124, display: "flex", alignItems: "center" }}>{s.slice(0, Math.round(s.length * clamp01((t - a1) / (b1 - a1))))}<span style={{ color: "#ffd86a", opacity: Math.floor(t * 2.6) % 2 ? 1 : 0 }}>|</span></div></Panel></Muncul>;
const Efek: React.FC<{ t: number; a: number; n: number; s: string; k: string; m: string }> = ({ t, a, n, s, k, m }) => { const on = t > a - 0.03, z = on ? 1 : 0.35; return <div style={{ display: "flex", alignItems: "center", gap: 20, height: 112, padding: "0 18px", borderRadius: 18, opacity: z, background: on ? "linear-gradient(90deg, rgba(200,40,24,.62), rgba(200,40,24,.14))" : "rgba(226,174,70,.1)", border: "2px solid rgba(226,174,70,.6)", transform: `scale(${on ? 1 + 0.06 * (1 - smooth((t - a) / 0.3)) : 1})` }}>
  <Img src={gbr("tanda/kontrak" + n)} style={{ width: 84 }} /><span style={{ fontFamily: F3, fontWeight: 700, fontSize: 60, color: "#ffd86a", width: 84 }}>{n}x</span><span style={{ flex: 1, fontFamily: F3, fontWeight: 700, fontSize: 58, color: "#fff6e2", whiteSpace: "nowrap", textShadow: "0 3px 0 rgba(20,4,4,.9)" }}>{s}</span><span style={{ fontFamily: F3, fontWeight: 700, fontSize: 64, color: m, whiteSpace: "nowrap", textShadow: "0 3px 0 rgba(20,4,4,.9)" }}>{k}</span></div>; };
/** garis waktu: kontrak tiap 7 detik, efeknya 10 detik, jadi bertumpuk */
const GarisWaktu: React.FC<{ t: number; a: number; b2: number; c: number }> = ({ t, a, b2, c }) => { const S = 44, W = 18 * S, u1 = smooth((t - a) / 0.7), u2 = smooth((t - b2) / 0.6), z = pop(t, c, 0.26), baris = (y: number, x0: number, u: number, n: number, col: string) => <><Img src={gbr("tanda/kontrak" + n)} style={{ position: "absolute", left: x0 * S - 6, top: y - 8, width: 92, transform: `scale(${clamp01(u * 5)})`, zIndex: 2 }} /><div style={{ position: "absolute", left: x0 * S + 36, top: y, height: 76, width: Math.max(0, 10 * S * u - 36), background: col, borderRadius: "0 18px 18px 0", border: "4px solid #1a0805", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "flex-start", paddingLeft: 62, fontFamily: F3, fontWeight: 700, fontSize: 46, color: "#fff6e2", overflow: "hidden", whiteSpace: "nowrap", textShadow: "0 3px 0 rgba(20,4,4,.9)" }}>10 detik</div></>;
  return <Panel W={920}><div style={{ position: "relative", width: W, height: 372, margin: "0 auto" }}>{z > 0.02 && <div style={{ position: "absolute", left: 7 * S, top: 0, width: 3 * S, height: 262, background: "rgba(255,50,24,.42)", border: "4px dashed #ff6a4a", boxSizing: "border-box", borderRadius: 12, opacity: clamp01(z) }} />}{baris(22, 0, u1, 1, "#c4761e")}{baris(142, 7, u2, 2, "#b8371a")}
    <div style={{ position: "absolute", left: 0, top: 262, width: W, height: 6, background: "#e2ae46" }} />{[0, 7, 10, 17].map((n) => <div key={n} style={{ position: "absolute", left: n * S - 60, top: 268, width: 120, textAlign: "center", fontFamily: F3, fontWeight: 700, fontSize: n === 7 || n === 10 ? 54 : 42, color: n === 7 ? "#ffd86a" : n === 10 ? "#ff8a6a" : "#c9b48c", opacity: n === 7 ? clamp01(u2 * 4 + 0.15) : n === 10 ? clamp01(z + 0.15) : 1 }}><div style={{ width: 6, height: 16, background: "#e2ae46", margin: "0 auto" }} />{n}</div>)}</div></Panel>; };
// ---------------- papan lengkap untuk screenshot ----------------
const TIM: [string, string, string, string, string][] = [
  ["LEGION REVENANT", "TAUNT 1", "lr", "Arcana's Concerto | Wizard | Wizard | Penitence", "Sage Tonic + Potent Malevolence + Scroll of Enrage"],
  ["LORD OF ORDER", "TAUNT 2", "loo", "Awe Blast | Luck | Forge | Penitence", "Potent Revitalize + Fate Tonic + Scroll of Enrage"],
  ["DRAGON OF TIME x2", "GRATIS", "dot", "Elysium | Wizard | Pneuma | Vainglory", "Sage Tonic + Potent Malevolence + Potent Honor"],
  ["VERUS DOOMKNIGHT", "KENCANG", "verus", "Ravenous | Luck | Anima | Vainglory", "Fate Tonic + Battle Elixir + Potent Honor"],
  ["CHRONO SHADOWSLAYER", "KENCANG", "chrono", "Valiance | Luck | Vim | Lament", "Fate Tonic + Battle Elixir + Felicitous Philtre"],
];
const kc = (s: string, c: string, px: number) => <span style={{ fontFamily: F1, fontSize: px, color: c, whiteSpace: "nowrap", lineHeight: 1.1 }}>{s}</span>;
export const Kartu: React.FC<{ t?: number; a?: number }> = ({ t = 99, a = 0 }) => (
  <div style={{ width: 1012, borderRadius: 34, background: "linear-gradient(180deg, #3a1512, #1d0a0a)", padding: "16px 20px 20px", boxSizing: "border-box", border: "7px solid #e2ae46", outline: "6px solid #1a0805", boxShadow: "0 14px 34px rgba(0,0,0,.5)" }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "0 6px 12px" }}>{kc("TIM ULTRA NULGATH", "#ffd86a", 58)}{kc("Weapon | Class | Helm | Cape", "#e8cfa6", 28)}</div>
    {TIM.map(([n, r, k, e, p], i) => { const taunt = i < 2, gratis = i === 2; return (
      <div key={n} style={{ ...ikut(t, a + 0.08 * i), display: "flex", gap: 14, background: "#fff8ea", borderRadius: 20, border: "5px solid #1a0805", marginBottom: 10, padding: "7px 12px", alignItems: "center" }}>
        <div style={{ width: 104, height: 134, borderRadius: 16, background: taunt ? "#ffd3c4" : gratis ? "#d3f5da" : "#d6e6ff", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", border: "4px solid #1a0805" }}><Img src={gbr(`kelas/${k}_badan`)} style={{ height: 116, maxWidth: 96, objectFit: "contain" }} /></div>
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ display: "flex", alignItems: "center", gap: 14 }}>{kc(n, "#2a120e", 42)}<span style={{ fontFamily: F1, fontSize: 28, color: "#fff", background: taunt ? MERAHP : gratis ? HIJAUP : BIRUP, borderRadius: 12, padding: "3px 14px 5px", whiteSpace: "nowrap" }}>{r}</span></div>
          <div style={{ display: "flex", gap: 7, margin: "6px 0 5px" }}>{e.split(" | ").map((x, j) => <span key={j} style={{ fontFamily: F1, fontSize: 28, color: "#fff", background: ["#8a2f6a", "#2f6fd0", "#b8622a", "#3a3a52"][j], borderRadius: 10, padding: "2px 11px 4px", whiteSpace: "nowrap" }}>{x}</span>)}</div>
          <div style={{ fontFamily: F1, fontSize: 28, color: "#6a3a2a", whiteSpace: "nowrap" }}>{p}</div></div></div>); })}
    <div style={{ ...ikut(t, a + 0.5), background: "rgba(0,0,0,.45)", borderRadius: 20, border: "4px solid #a8742a", padding: "10px 18px 14px", display: "flex", flexDirection: "column", gap: 4 }}>{kc("CLASS PENGGANTI", "#ffd86a", 38)}
      {[["TAUNT", "#ff9a7a", "ArchPaladin + Legion Revenant (LoO jadi heal)"], ["PEDANG", "#8dffa0", "Dragon of Time (cicil HP pedangnya)"], ["CEPAT", "#9ad0ff", "Verus DoomKnight + LoO taunt, LR, ArchFiend"]].map(([x, c, y]) => <div key={x} style={{ display: "flex", gap: 12, alignItems: "baseline" }}><span style={{ width: 138 }}>{kc(x, c, 31)}</span>{kc(y, "#fff6e2", 31)}</div>)}</div>
  </div>);
const Merahnya: React.FC<{ a: number }> = ({ a }) => a > 0.01 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 72% 62% at 50% 50%, rgba(200,10,0,0) 55%, rgba(200,10,0,.85) 100%)", opacity: a }} /> : null;

export const Overlay: React.FC = () => {
  const t = useF() / 30, akhir = TOTAL / 30 + 1, T = { t };
  const n = lin([[18.5, 0.3], [K.takluk, 0], [39, 0], [145, 1], [K.serang - 0.5, 1], [K.jangan, 0.95], [154.7, 0.91], [163.7, 0.85], [170.6, 0.8], [177.2, 0.76], [184, 0.72], [189.7, 0.7], [194, 0.7], [201.9, 0.68], [205.7, 0.64], [207, 0.62], [242, 0.6], [251.9, 0.6], [253.8, 0.54], [253.88, 0.4], [K.mati66, 0], [261.9, 0], [261.95, 0.74], [267.9, 0.7], [270.8, 0.66], [K.pecah70, 0.55], [289.1, 0.55], [289.2, 0.34], [K.kalah, 0]], t);
  const p = lin([[2.29, 0.25], [K.pecah1, 0], [6, 0], [6.1, 1], [K.pindah + 0.5, 1], [A(64), 0.85], [K.hancur64, 0], [253.8, 0], [253.9, 1], [K.cicil - 0.1, 1], [K.stgh, 0.42], [K.waktu70 + 0.7, 0.42], [K.pecah70, 0], [276.8, 0], [277, 0.7], [A(74), 0.7], [K.e74, 0]], t);
  const pB = t > 223 && t < 224.95 ? lin([[223.5, 0.4], [K.pecah58, 0.12], [K.pecah58 + 0.28, 0]], t) : t > 224.9 && t < 230 ? 0 : p;
  // taunt yang sedang aktif: [mulai, habis]; ikonnya muncul di bawah HP Nulgath dan menggelap berputar seperti di game
  const TA = ([[K.lrT, 159.62], [K.looT, K.hilang], [K.lrT2, 181], [K.t47, K.h48], [K.t48, 193], [202.1, 208]] as const).find(([a, b]) => t >= a && t < b + 0.15), besar43 = 1 + 0.5 * smooth((t - K.ikon + 0.2) / 0.25) * (1 - smooth((t - K.aktif) / 0.3));
  const zT = TA ? pop(t, TA[0], 0.25) * (1 - smooth((t - TA[1]) / 0.12)) * besar43 : 0, uT = TA ? clamp01((t - TA[0]) / (TA[1] - TA[0])) : 0;
  const bar = (i: number, a = A(i), b = B(i)) => t > a - 0.3 && t < b + 0.3 ? <Muncul t={t} a={a} b={b} y={150}><BarNulgath n={n} p={pB} taunt={zT} u={uT} /></Muncul> : null, Y = 390;
  const merah = Math.max(0.9 * smooth((t - K.e45) / 1.6) * (1 - smooth((t - A(4)) / 0.2)), 0.7 * smooth((t - K.k3) / 0.3) * (1 - smooth((t - A(21)) / 0.3)), 0.85 * smooth((t - K.e40) / 0.6) * (1 - smooth((t - A(57)) / 0.3)), 0.6 * smooth((t - K.naik50) / 0.2) * (1 - smooth((t - A(60)) / 0.3)));
  const lima = 5 * (1 - clamp01((t - K.e5) / (K.seratus - K.e5)));
  return (<AbsoluteFill>
    <Merahnya a={merah} />
    {/* ---------- hook ---------- */}
    <J {...T} a={-0.4} b={B(1)} s1="JANGAN HANCURIN" s2="PEDANGNYA!" p1={104} p2={170} l2="merah" y={150} />
    <J {...T} a={A(2)} b={K.makin - 0.15} s1="PEDANG HANCUR" p1={130} y={200} /><J {...T} a={K.makin - 0.05} b={B(2)} s1="DAMAGE NULGATH" s2="MAKIN GEDE!" p1={124} p2={170} l2="merah" y={165} getar={22} />
    <J {...T} a={w("dibiarin", 7.52)} b={K.e45 - 0.4} s1="DIBIARIN KELAMAAN?" p1={120} y={200} /><J {...T} a={K.e45 - 0.05} b={K.mati1 - 0.1} s1="DALAM 45 DETIK" p1={150} y={190} /><J {...T} a={K.mati1 - 0.05} b={B(3)} s1="SATU TIM MATI!" p1={150} l1="merah" y={190} getar={26} />
    <J {...T} a={A(4) + 0.05} b={B(4)} s1="TERUS HARUS" s2="GIMANA?" p1={120} p2={190} a2={K.gimana} y={170} />
    <J {...T} a={A(5) + 0.05} b={K.pola - 0.1} s1="TENANG" p1={190} l1="hijau" y={200} /><J {...T} a={K.pola} b={B(5)} s1="ADA POLANYA!" p1={160} y={200} />
    {bar(6)}<J {...T} a={K.gampang} b={B(6)} s1="JAUH LEBIH GAMPANG!" l1="hijau" y={Y} />
    {/* ---------- info ---------- */}
    <Muncul t={t} a={A(7) + 0.05} b={K.org4 - 0.1} y={165} getar={14}><Besar s="ULTRA NULGATH" px={lebar("ULTRA NULGATH", 150)} l="emas" /><div style={{ marginTop: 12, ...ikut(t, K.minggu) }}><Pil bg={MERAHP} px={64}>BOSS MINGGUAN</Pil></div></Muncul>
    <Muncul t={t} a={K.org4 - 0.05} b={B(7)} y={150}><div style={{ display: "flex", alignItems: "center", gap: 26 }}><Besar s="4 ORANG" px={150} l="emas" /><div style={{ display: "flex", gap: 6 }}>{[0, 1, 2, 3].map((i) => <div key={i} style={ikut(t, K.org4 + 0.08 * i)}><Orang on /></div>)}</div></div><div style={{ marginTop: 10, ...ikut(t, K.lv) }}><Pil bg={BIRUP} px={66}>MINIMAL LEVEL 80</Pil></div></Muncul>
    <Join {...T} a={A(8) + 0.05} b={B(8)} s="/join ultranulgath" a1={K.ketik - 0.1} b1={K.join + 1.0} />
    <J {...T} a={A(9) + 0.05} b={K.gold - 0.1} s1="HADIAHNYA" p1={150} y={200} /><J {...T} a={K.gold} b={K.i5 - 0.08} s1="500.000 GOLD" p1={160} y={200} /><J {...T} a={K.i5} b={B(9)} s1="500.000 GOLD" s2="+ 5 NULGATH INSIGNIA" p1={112} p2={96} l1="emas" l2="merah" y={160} />
    <J {...T} a={A(10) + 0.05} b={K.roen - 0.1} s1="TUKAR INSIGNIA" p1={130} y={200} /><J {...T} a={K.roen - 0.05} b={w("bahan", 39.6) - 0.1} s1="2 ROENTGENIUM" p1={150} l1="hijau" y={200} /><Bab {...T} a={w("bahan", 39.6)} b={B(10)} kecil="BAHAN BUAT CLASS" besar="VOID HIGHLORD" a2={K.vhl} px={140} />
    <J {...T} a={A(11) + 0.05} b={B(11)} s1="SAYANG BANGET" s2="KALAU DILEWATIN" p1={140} l2="merah" a2={K.lewat} y={165} />
    {/* ---------- dua musuh ---------- */}
    <J {...T} a={A(12) + 0.05} b={47.6} s1="ADA 2 MUSUH" p1={160} y={190} /><Bab {...T} a={w("nulgath", 48.44)} b={B(12)} kecil="MUSUH 1: NULGATH" besar="10 JUTA HP" a2={K.hp10} px={160} />
    <Bab {...T} a={A(13) + 0.05} b={B(13)} kecil="MUSUH 2: OVERFIEND BLADE" besar="1 JUTA HP" a2={K.hp1} px={160} />
    <J {...T} a={w("ancaman", 55.35)} b={B(14)} s1="ANCAMAN TERBESAR" s2="KONTRAK NULGATH" p1={104} l2="merah" a2={K.kontrak} y={165} />
    {t > A(15) - 0.2 && t < K.semua && <Muncul t={t} a={A(15) + 0.05} b={K.semua - 0.1} y={150}><div style={{ display: "flex", gap: 26, alignItems: "center" }}><Besar s="SETIAP" px={120} l="perak" /><Hitung v={1 - clamp01((t - K.tujuh) / (K.semua + 0.3 - K.tujuh))} n={Math.max(1, Math.ceil(7 * (1 - clamp01((t - K.tujuh) / (K.semua + 0.3 - K.tujuh)))))} px={220} /><Besar s="DETIK" px={120} l="perak" /></div></Muncul>}
    <J {...T} a={K.semua} b={B(15)} s1="SEMUA PEMAIN" s2="KENA KONTRAK!" p1={130} l2="merah" y={165} getar={20} />
    <J {...T} a={A(16) + 0.05} b={K.numpuk - 0.1} s1="EFEKNYA" s2="10 DETIK" p1={120} p2={180} a2={K.sepuluh} y={165} /><J {...T} a={K.numpuk} b={B(16)} s1="BISA NUMPUK!" p1={160} l1="merah" y={195} getar={18} />
    {t > A(17) - 0.2 && t < B(19) + 0.2 && <Muncul t={t} a={A(17) + 0.02} b={B(19)} y={140}><Panel W={960}><div style={{ display: "flex", flexDirection: "column", gap: 12 }}><Efek {...T} a={K.k1} n={1} s="Defense" k={t > K.d1 - 0.05 ? "-50%" : "..."} m="#ffb04a" /><Efek {...T} a={K.k2} n={2} s="Damage" k={t > K.d2 - 0.05 ? "-50%" : "..."} m="#ff8a4a" /><Efek {...T} a={K.k3} n={3} s="Defense" k={t > K.d3 - 0.05 ? "HABIS" : "..."} m="#ff5a3a" /></div></Panel></Muncul>}
    <Tag {...T} a={K.heal} b={B(19)} y={608} px={52}>HEAL HAMPIR NGGAK MASUK</Tag>
    <J {...T} a={K.akhir - 0.05} b={B(20)} s1="GAME OVER" p1={180} l1="merah" y={200} getar={20} />
    {/* ---------- taunt ---------- */}
    <J {...T} a={A(21) + 0.05} b={B(21)} s1="SOLUSINYA" s2="TAUNT" p1={120} p2={220} a2={K.taunt0} y={150} />
    <J {...T} a={A(22) + 0.05} b={B(22)} s1="TAUNT =" s2="BOSS NGINCAR KAMU" p1={140} a2={K.paksa} y={160} />
    <Bab {...T} a={A(23) + 0.05} b={B(23)} kecil="CARA TAUNT" besar="SCROLL OF ENRAGE" a2={K.scroll} />
    <J {...T} a={A(24) + 0.05} b={K.belum + 0.85} s1="BELUM PUNYA?" p1={150} y={200} /><Join {...T} a={K.belum + 0.95} b={B(24)} s="/join spellcraft" a1={K.join2 - 0.5} b1={K.join2 + 0.5} />
    <J {...T} a={A(25) + 0.05} b={K.kena25 - 0.35} s1="ADA YANG TAUNT?" p1={130} y={195} /><J {...T} a={K.kena25 - 0.25} b={B(25)} s1="KONTRAKNYA" s2="CUMA KENA DIA" p1={120} l2="merah" y={160} />
    <J {...T} a={A(26) + 0.05} b={B(26)} s1="3 LAINNYA" s2="AMAN!" p1={140} p2={200} l2="hijau" a2={K.aman} y={155} />
    <J {...T} a={K.kenapa - 0.05} b={B(27)} s1="KENAPA HARUS" s2="2 ORANG?" p1={124} p2={180} a2={K.dua2} y={160} />
    {t > A(28) - 0.2 && t < B(28) + 0.2 && <Muncul t={t} a={A(28) + 0.05} b={B(28)} y={135}><GarisWaktu t={t} a={A(28) + 0.35} b2={K.tujuh2} c={K.sepuluh2 - 0.05} /></Muncul>}<Tag {...T} a={K.sepuluh2 + 0.1} b={B(28)} y={582} px={60}>NUMPUK DI SINI!</Tag>
    <J {...T} a={A(29) + 0.75} b={K.num29 - 0.1} s1="1 ORANG" s2="TAUNT TERUS?" p1={150} a2={w("terus", 111.6)} y={160} /><J {...T} a={K.num29} b={B(29)} s1="KONTRAKNYA NUMPUK!" l1="merah" y={195} getar={20} />
    <J {...T} a={A(30) + 0.05} b={B(30)} s1="TAUNT HARUS" s2="GANTIAN!" p1={130} p2={190} l2="hijau" a2={K.ganti} y={155} />
    {/* ---------- komposisi ---------- */}
    <J {...T} a={K.komp - 0.55} b={B(31)} s1="KOMPOSISI TIM" p1={150} y={195} />
    <Bab {...T} a={A(32) + 0.05} b={B(32)} kecil="TAUNT 1" besar="LEGION REVENANT" a2={K.lr} px={140} /><Bab {...T} a={A(33) + 0.05} b={B(33)} kecil="TAUNT 2" besar="LORD OF ORDER" a2={K.loo} px={140} />
    <J {...T} a={A(34) + 0.05} b={B(34)} s1="2 SLOT SISANYA" s2="DAMAGE DEALER" p1={112} p2={140} a2={K.dmg} y={165} />
    <Bab {...T} a={A(35) + 0.05} b={B(35)} kecil="GRATIS" besar="2 DRAGON OF TIME" a2={K.dot - 0.3} bg={HIJAUP} px={140} />
    <Bab {...T} a={A(36) + 0.05} b={K.css - 0.12} kecil="DAMAGE LEBIH KENCANG" besar="VERUS DOOMKNIGHT" a2={K.vdk} bg={BIRUP} px={140} /><Bab {...T} a={K.css - 0.06} b={B(36)} kecil="DAMAGE LEBIH KENCANG" besar="CHRONO SHADOWSLAYER" bg={BIRUP} px={140} />
    {t > A(37) - 0.2 && t < B(37) + 0.2 && <Muncul t={t} a={A(37) + 0.02} b={B(37)} y={104}><Kartu t={t} a={A(37) + 0.05} /></Muncul>}
    {t > K.foto - 0.05 && t < B(37) && <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "center", ...ikut(t, K.foto) }}><Pil bg={MERAHP} px={66}>SCREENSHOT DULU!</Pil></div>}
    {/* ---------- mulai ---------- */}
    <J {...T} a={A(38) + 0.1} b={B(38)} s1="OKE, MULAI!" p1={170} y={190} getar={18} />
    {bar(39)}<J {...T} a={w("langsung", 148.2)} b={K.jangan - 0.1} s1="SEMUA SERANG NULGATH" y={Y} /><J {...T} a={K.jangan - 0.03} b={B(39)} s1="JANGAN PEDANGNYA DULU" l1="merah" y={Y} />
    {bar(40)}<J {...T} a={A(40) + 0.05} b={152.45} s1="DETIK KE-4" p1={150} y={Y} /><Bab {...T} a={w("legion", 152.52)} b={B(40)} kecil="TAUNT PERTAMA" besar="LEGION REVENANT" y={Y - 10} px={120} />
    {bar(41)}<J {...T} a={A(41) + 0.6} b={K.behold - 0.12} s1="TUNGGU TULISAN..." p1={110} y={Y} /><Ucap {...T} a={K.behold - 0.03} b={B(41)} s={["Behold the power", "of the Abyss!"]} a2={w("of", 158.4)} y={Y - 20} />
    {bar(42)}<Ucap {...T} a={A(42)} b={161.35} s={["Behold the power", "of the Abyss!"]} a2={150} y={Y - 20} k={0.8} /><Bab {...T} a={w("lord", 161.42)} b={B(42)} kecil="LANGSUNG TAUNT!" besar="LORD OF ORDER" y={Y - 10} px={130} />
    {bar(43)}<Tag {...T} a={K.hp - 0.8} b={K.ikon - 0.1} y={Y + 40} px={60}>LIHAT DI BAWAH HP NULGATH</Tag><J {...T} a={K.ikon} b={B(43)} s1="IKON TENGKORAK" s2="= TAUNT MASIH AKTIF" p1={118} l2="hijau" a2={w("menandakan", 168.6)} y={Y + 40} />
    {bar(44)}<J {...T} a={A(44) + 0.4} b={172.3} s1="IKONNYA HILANG?" p1={124} y={Y} />
    <J {...T} a={172.4} b={174.5} s1="TUNGGU 1-2 DETIK" p1={120} y={Y} /><Bab {...T} a={w("legion", 175.1)} b={B(44)} kecil="TAUNT LAGI" besar="LEGION REVENANT" y={Y - 10} px={120} />
    <J {...T} a={A(45) + 0.05} b={K.auras - 0.45} s1="IKONNYA" s2="NGGAK MUNCUL?" p1={130} y={165} />{t > K.auras - 0.6 && t < B(45) + 0.2 && <Muncul t={t} a={K.auras - 0.35} b={B(45)} y={150}><PapanAura on={pop(t, K.adv + 0.35, 0.25)} /></Muncul>}
    <J {...T} a={A(46) + 0.4} b={B(46)} s1="ULANGI POLANYA" p1={140} y={195} />
    {bar(47)}<Ucap {...T} a={K.b47 - 0.05} b={185.45} s={["Behold the power", "of the Abyss!"]} a2={150} y={Y - 20} k={0.86} /><Bab {...T} a={w("lord", 185.59)} b={B(47)} kecil="TAUNT" besar="LORD OF ORDER" y={Y - 10} px={130} />
    {bar(48)}<J {...T} a={A(48) + 0.1} b={188.15} s1="TENGKORAK HILANG" p1={120} y={Y} /><Bab {...T} a={w("legion", 188.23)} b={B(48)} kecil="TAUNT" besar="LEGION REVENANT" y={Y - 10} px={120} />
    <J {...T} a={w("jangan", 190.32)} b={192.5} s1="JANGAN TAUNT" s2="BARENGAN!" p1={124} p2={170} l2="merah" a2={K.bareng} y={160} /><J {...T} a={w("jangan", 192.8)} b={B(49)} s1="JANGAN ASAL PENCET!" l1="merah" y={195} />
    {bar(50)}<J {...T} a={K.salah - 0.1} b={K.num50 - 0.15} s1="SALAH TIMING?" p1={130} y={Y} /><J {...T} a={K.num50 - 0.05} b={B(50)} s1="KONTRAKNYA NUMPUK!" l1="merah" y={Y} getar={18} />
    {/* ---------- pedang ---------- */}
    <J {...T} a={w("mekanik", 198.5)} b={B(51)} s1="MEKANIK PEDANG" p1={140} y={190} />
    <J {...T} a={A(52) + 0.25} b={201.85} s1="PEDANG NGGAK BISA" s2="DI-TAUNT" p1={106} p2={180} l2="merah" a2={K.tolak + 0.5} y={160} />{bar(52, 202.0)}<J {...T} a={w("taunt", 203.65)} b={B(52)} s1="TAUNT TETAP KE NULGATH" y={Y + 30} />
    <J {...T} a={K.e40 - 0.55} b={B(53)} s1="DETIK KE-40" p1={170} l1="merah" y={190} getar={16} />
    <Ucap {...T} a={A(54) + 0.03} b={B(54)} s={["I will shatter you", "to the core!"]} a2={w("to", 209.9)} y={165} />
    {t > A(55) - 0.2 && t < K.seratus && <Muncul t={t} a={A(55) + 0.03} b={K.seratus - 0.08} y={150}><Hitung v={lima / 5} n={Math.max(1, Math.ceil(lima))} px={320} /></Muncul>}<J {...T} a={K.seratus - 0.03} b={B(55)} s1="100 JUTA" s2="DAMAGE!" p1={210} p2={150} l1="merah" y={150} getar={34} />
    <J {...T} a={A(56) + 0.3} b={K.nggak56 - 0.45} s1="PEDANG BELUM HANCUR?" y={195} /><J {...T} a={w("hampir", 220.24)} b={B(56)} s1="HAMPIR NGGAK ADA" s2="YANG SELAMAT" p1={110} l2="merah" y={165} />
    <J {...T} a={A(57) + 0.1} b={B(57)} s1="ADA KONSEKUENSINYA!" l1="merah" y={195} />
    {bar(58, A(58), K.naik50 - 0.3)}<J {...T} a={K.pecah58 - 0.05} b={K.naik50 - 0.4} s1="PEDANG HANCUR" p1={130} y={Y} /><J {...T} a={K.naik50 - 0.28} b={B(58)} s1="DAMAGE NULGATH" s2="+50%" p1={116} p2={260} l2="merah" a2={K.naik50} y={140} getar={26} />
    {t > A(59) - 0.2 && t < B(59) + 0.2 && <Muncul t={t} a={A(59) + 0.02} b={B(59)} y={160}><Besar s="TERUS NUMPUK!" px={118} l="merah" /><div style={{ display: "flex", gap: 20, marginTop: 14 }}>{[0, K.terus59, K.num59].map((k, i) => <div key={i} style={ikut(t, k)}><Pil bg={["#8a3a1a", "#a8281a", "#c4140e"][i]} px={76}>+50%</Pil></div>)}</div></Muncul>}
    {t > A(60) - 0.2 && t < K.balik60 && <Muncul t={t} a={A(60) + 0.03} b={K.balik60 - 0.3} y={150}><div style={{ display: "flex", gap: 30, alignItems: "center" }}><Hitung v={1 - clamp01((t - K.e15) / (K.balik60 - 0.4 - K.e15))} n={Math.max(1, Math.ceil(15 * (1 - clamp01((t - K.e15) / (K.balik60 - 0.4 - K.e15)))))} px={250} /><Besar s="DETIK" px={150} l="perak" /></div></Muncul>}<J {...T} a={K.balik60 - 0.2} b={B(60)} s1="PEDANGNYA MUNCUL LAGI!" y={195} />
    <J {...T} a={w("nggak", 233.9)} b={K.kapan - 0.65} s1="JANGAN DIHANCURIN" s2="SEMBARANGAN" p1={104} l2="merah" a2={K.sembarang} y={165} /><J {...T} a={K.kapan - 0.45} b={B(61)} s1="HARUS TAHU" s2="WAKTUNYA" p1={120} p2={170} a2={K.kapan} y={160} />
    <J {...T} a={A(62) + 0.05} b={K.hitung - 0.15} s1="CARA PALING GAMPANG" l1="hijau" y={195} /><J {...T} a={K.hitung - 0.05} b={B(62)} s1="HITUNG TULISAN" s2="BEHOLD" p1={112} p2={200} a2={K.b62} l2="merah" y={155} />
    {t > A(63) - 0.2 && t < K.hp63 + 0.2 && <Muncul t={t} a={K.b63 - 0.15} b={K.hp63 - 0.1} y={150} getar={16}><Besar s="BEHOLD" px={170} l="merah" /><div style={{ marginTop: 6, ...(t < K.dua63 ? {} : ikut(t, K.dua63)) }}><Besar s={t < K.dua63 - 0.03 ? "1x" : "2x"} px={200} l="emas" /></div></Muncul>}{bar(63, K.hp63 - 0.05)}<J {...T} a={K.pindah - 0.5} b={B(63)} s1="PINDAH KE PEDANG!" y={Y} getar={16} />
    {bar(64)}<J {...T} a={A(64) + 0.05} b={B(64)} s1="HANCURKAN PEDANG!" l1="merah" y={Y} getar={16} />{bar(65)}<J {...T} a={K.balik65} b={B(65)} s1="BALIK KE NULGATH" y={Y} />
    {bar(66, A(66), K.urus - 0.5)}<J {...T} a={A(66) + 0.6} b={K.mati66 - 0.35} s1="DAMAGE TIM BESAR?" y={Y} /><J {...T} a={K.mati66 - 0.1} b={K.urus - 0.5} s1="NULGATH MATI DULUAN" l1="hijau" y={Y} /><J {...T} a={K.urus - 0.35} b={B(66)} s1="PEDANGNYA" s2="BIARIN AJA" p1={120} p2={160} l2="hijau" a2={K.urus} y={160} />
    <J {...T} a={w("damage", 260.4)} b={B(67)} s1="DAMAGE TIM" s2="PAS-PASAN?" p1={130} p2={160} a2={K.pas67} y={160} />
    {bar(68)}<J {...T} a={K.satu68 - 0.05} b={K.sisa - 0.1} s1="1 PEMAIN: CICIL PEDANG" y={Y} /><J {...T} a={K.sisa} b={B(68)} s1="SISAIN DI BAWAH 50%" l1="hijau" y={Y} />{bar(69)}<J {...T} a={w("kembali", 269.43)} b={B(69)} s1="BALIK KE NULGATH" y={Y} />
    {bar(70)}<J {...T} a={w("pedang", 272.98)} b={K.area - 0.65} s1="PEDANG CEPAT HANCUR" y={Y} /><J {...T} a={w("skill", 275.14)} b={B(70)} s1="PAKAI SKILL AREA!" l1="hijau" y={Y} />
    {/* ---------- tiga hal ---------- */}
    <J {...T} a={A(71) + 0.1} b={B(71)} s1="CUKUP HAFALIN" s2="3 HAL" p1={120} p2={230} a2={K.tiga} y={150} />
    <Bab {...T} a={A(72) + 0.03} b={280.5} kecil="1" besar="BEHOLD MUNCUL" px={140} l="merah" /><Bab {...T} a={w("lord", 280.58)} b={B(72)} kecil="1. BEHOLD MUNCUL" besar="LORD OF ORDER TAUNT" px={120} />
    <Bab {...T} a={A(73) + 0.03} b={283.23} kecil="2" besar="TENGKORAK HILANG" px={140} l="merah" /><Bab {...T} a={w("legion", 283.31)} b={B(73)} kecil="2. TENGKORAK HILANG" besar="LEGION REVENANT TAUNT" px={120} />
    <Bab {...T} a={A(74) + 0.03} b={K.p74 - 0.1} kecil="3" besar="PALING PENTING" px={140} l="merah" /><Bab {...T} a={K.p74} b={B(74)} kecil="3. HANCURKAN PEDANG" besar="SEBELUM 45 DETIK" a2={K.e74 - 0.45} px={140} l="merah" />
    {bar(75)}<J {...T} a={K.menang - 0.35} b={B(75)} s1="JADI LEBIH MUDAH!" l1="hijau" y={Y} />
    {/* ---------- penutup ---------- */}
    <Muncul t={t} a={A(76) + 0.03} b={B(76)} y={150} getar={8}><Img src={staticFile("merek/tulisan.webp")} style={{ width: 800, display: "block" }} /><div style={{ marginTop: 14, ...ikut(t, K.follow + 0.15) }}><Pil bg={MERAHP} px={74}>FOLLOW</Pil></div></Muncul>
    {t > A(77) - 0.2 && t < B(77) + 0.2 && <Muncul t={t} a={A(77) + 0.05} b={B(77)} y={150}><Besar s="TIM KALIAN?" px={136} l="perak" /><div style={{ display: "flex", gap: 24, marginTop: 14 }}>{([["NUNGGU", "BEHOLD", K.nunggu, MERAHP], ["GANTIAN", "TERUS", K.ganti77, BIRUP]] as const).map(([x, y, k, c]) => <div key={x} style={{ ...ikut(t, k), width: 480, borderRadius: 28, background: c, border: "6px solid #e2ae46", outline: "5px solid #1a0805", textAlign: "center", padding: "14px 0 20px", fontFamily: F1, fontSize: 92, lineHeight: 1.02, color: "#fff6e2" }}><div style={garis(12)}>{x}</div><div style={garis(12)}>{y}</div></div>)}</div></Muncul>}
    <J {...T} a={A(78) + 0.03} b={akhir} s1="TULIS DI" s2="KOMENTAR!" p1={140} p2={180} a2={K.komen - 0.1} y={160} />
    <Subtitle t={t} />
  </AbsoluteFill>);
};
void easeOut;
