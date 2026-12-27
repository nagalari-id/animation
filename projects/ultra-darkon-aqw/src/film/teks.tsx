// Teks di layar: apa yang muncul, dari detik berapa sampai berapa. Detik kejadian dari KJ (story.ts), sisanya dari kata VO.
// Zona teks y 150-560; subtitle otomatis di bawah. Satu ide pada satu waktu.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useF } from "./frame";
import { FPS, saat as s, pop, lin, smooth, clamp01, easeOut } from "./gerak";
import { KJ, SHOTS } from "./story";
import { Subtitle, Muncul, Besar, Pil, Ikon, Hitung, IKON, Centang, garis, F1, EMAS, MERAH, BIRU } from "./papan";

const HIJAU: [string, string] = ["#e0ffd0", "#4fd06a"], MERAHP = "#d8322c", HIJAUP = "#2f9f58", BIRUP = "#2f6fd0", UNGUP = "#7a3fd0", ORANYE = "#e0761c";
const gbr = (n: string) => staticFile(`aqw/${n}.webp`);
const ikut = (t: number, a: number, d = 0.26): React.CSSProperties => ({ transform: `scale(${pop(t, a, d)})` });
const rb = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const kotak: React.CSSProperties = { border: "7px solid #1a1016", boxShadow: "0 8px 0 rgba(20,8,14,.45)" };

/** judul besar satu atau dua baris */
const J: React.FC<{ t: number; a: number; b: number; s1: string; s2?: string; p1?: number; p2?: number; g1?: [string, string]; g2?: [string, string]; a2?: number; y?: number; getar?: number }> = ({ t, a, b, s1, s2, p1 = 150, p2 = 150, g1, g2, a2, y = 205, getar = 16 }) => (
  <Muncul t={t} a={a} b={b} y={y} getar={getar}><Besar s={s1} px={p1} g={g1} />{s2 && <div style={{ marginTop: -4, ...(a2 !== undefined ? ikut(t, a2) : {}) }}><Besar s={s2} px={p2} g={g2} /></div>}</Muncul>
);
const Tag: React.FC<{ children: React.ReactNode; bg: string; px?: number }> = ({ children, bg, px = 58 }) => <Pil px={px} bg={bg} st={garis(9)}>{children}</Pil>;
const Gbr: React.FC<{ n: string; h: number; st?: React.CSSProperties }> = ({ n, h, st }) => <Img src={gbr(n)} style={{ height: h, filter: "drop-shadow(0 7px 0 rgba(20,8,14,.45))", ...st }} />;
/** bar darah Darkon; tanda = garis putih di bar (0..1) */
const Darah: React.FC<{ t: number; a: number; b: number; v: number; kanan: string; tanda?: number[]; hijau?: number; y?: number; g?: [string, string] }> = ({ t, a, b, v, kanan, tanda = [], hijau = 0, y = 158, g = MERAH }) => (
  <Muncul t={t} a={a} b={b} y={y}><div style={{ width: 920 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: "0 8px 8px" }}><Besar s="ULTRA DARKON" px={60} /><Besar s={kanan} px={82} g={hijau > 0.05 ? HIJAU : g} /></div>
    <div style={{ position: "relative", height: 70, borderRadius: 20, border: "9px solid #1a1016", background: "#3a1a22", overflow: "hidden", boxShadow: `0 0 0 6px ${hijau > 0.05 ? "#7dffa0" : "#e0a83a"}, 0 14px 0 rgba(20,8,14,.45)` }}>
      <div style={{ width: `${Math.max(0, v * 100)}%`, height: "100%", background: hijau > 0.05 ? "linear-gradient(180deg,#d6ffb8,#43c95a)" : "linear-gradient(180deg,#ff8a78,#e0281c)" }} />
      {tanda.map((x) => <div key={x} style={{ position: "absolute", left: `${x * 100}%`, top: 0, bottom: 0, width: 9, marginLeft: -4, background: "#fff" }} />)}
    </div></div></Muncul>
);
/** judul bagian: nomor atau ikon di lingkaran + judul */
const Bab: React.FC<{ t: number; a: number; b: number; kecil: string; besar: string; px?: number; g?: [string, string]; ikon?: string; a2?: number; bg?: string }> = ({ t, a, b, kecil, besar, px = 170, g = EMAS, ikon, a2, bg = MERAHP }) => (
  <Muncul t={t} a={a} b={b} y={175} getar={18}><Tag bg={bg} px={70}>{kecil}</Tag><div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 22, ...ikut(t, a2 ?? a) }}>{ikon && <Gbr n={ikon} h={150} />}<Besar s={besar} px={px} g={g} /></div></Muncul>
);
const Baris: React.FC<{ t: number; a: number; no?: number; s1: string; c: string; ikon?: string; w?: number }> = ({ t, a, no, s1, c, ikon, w = 900 }) => <div style={{ ...ikut(t, a - 0.03), display: "flex", alignItems: "center", gap: 20, width: w, height: 124, borderRadius: 30, background: "#fff6e2", padding: "0 24px", boxSizing: "border-box", ...kotak }}><div style={{ width: 84, height: 84, borderRadius: 22, background: c, border: "6px solid #1a1016", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F1, fontSize: 60, color: "#fff", flexShrink: 0, ...garis(9) }}>{no ?? <Centang />}</div><span style={{ fontFamily: F1, fontSize: 60, color: "#2a1a22", whiteSpace: "nowrap", flex: 1 }}>{s1}</span>{ikon && <Img src={gbr(ikon)} style={{ height: 96 }} />}</div>;
/** nama class dengan ikon skill asli dan perannya */
const Kelas: React.FC<{ t: number; a: number; b: number; nama: string; peran: string; c: string; ik: string[] }> = ({ t, a, b, nama, peran, c, ik }) => <Muncul t={t} a={a} b={b} y={165} getar={14}><Tag bg={c} px={56}>{peran}</Tag><div style={{ marginTop: 6 }}><Besar s={nama} px={Math.min(150, 1640 / nama.length)} g={EMAS} /></div><Ikon t={t} a={a} n={ik} w={118} /></Muncul>;
/** jam henti 4:30 */
const Jam: React.FC<{ sisa: number; tulis: string; c?: string }> = ({ sisa, tulis, c = "#ffb01e" }) => <div style={{ position: "relative", width: 330, height: 330 }}><svg width={330} height={330} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 8px 0 rgba(20,8,14,.45))" }}><rect x={43} y={0} width={14} height={12} rx={3} fill="#e8b23a" stroke="#1a1016" strokeWidth={3} /><circle cx={50} cy={54} r={43} fill="#e8b23a" stroke="#1a1016" strokeWidth={4} /><circle cx={50} cy={54} r={34} fill="#fff6e2" stroke="#1a1016" strokeWidth={3} /><circle cx={50} cy={54} r={30} fill="none" stroke={c} strokeWidth={7} strokeDasharray={`${188.5 * clamp01(sisa)} 400`} transform="rotate(-90 50 54)" /></svg><div style={{ position: "absolute", left: 0, right: 0, top: 128, textAlign: "center", fontFamily: F1, fontSize: 92, color: "#1a1016" }}>{tulis}</div></div>;
const Merahnya: React.FC<{ a: number; c?: string }> = ({ a, c = "190,20,24" }) => (a < 0.01 ? null : <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 62% at 50% 50%, rgba(${c},0) 55%, rgba(${c},.75) 100%)`, opacity: a }} />);

// ---------------- kartu lengkap (di-screenshot penonton) ----------------
const TIM: [string, string, string, string, string][] = [
  ["LEGION REVENANT", "TAUNT 1", "lr", "Arcana's Concerto | Wizard | Wizard | Absolution / Lament", "Sage Tonic + Potent Malevolence Elixir + Scroll of Enrage"],
  ["STONECRUSHER", "TAUNT 2", "stonecrusher", "Valiance | Fighter | Anima / Forge | Absolution", "Fate Tonic + Potent Destruction Elixir + Scroll of Enrage"],
  ["LIGHTCASTER", "HEAL", "lightcaster", "Praxis | Wizard | Wizard | Wizard", "Sage Tonic + Potent Malevolence Elixir + Potent Honor Potion"],
  ["LORD OF ORDER", "HEAL + SKILL 5", "loo", "Awe Blast / Valiance | Luck | Forge | Absolution", "Divine Elixir + Fate Tonic + Potent Life Potion"],
];
const kc = (x: string, c: string, px = 30): React.ReactNode => <span style={{ fontFamily: F1, fontSize: px, color: c, whiteSpace: "nowrap" }}>{x}</span>;
export const Kartu: React.FC<{ t?: number; a?: number }> = ({ t = 99, a = 0 }) => (
  <div style={{ width: 1012, borderRadius: 36, background: "#fff3da", padding: "20px 22px 22px", boxSizing: "border-box", ...kotak, borderWidth: 9 }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "0 6px 12px" }}>{kc("TIM ULTRA DARKON", "#c42a22", 62)}{kc("Weapon | Class | Helm | Cape", "#7a5a4a", 28)}</div>
    {TIM.map(([n, r, k, e, p], i) => { const E = e.split(" | "); return (
      <div key={n} style={{ ...ikut(t, a + 0.08 * i), display: "flex", gap: 16, background: "#fffdf6", borderRadius: 24, border: "6px solid #1a1016", marginBottom: 12, padding: "10px 14px", alignItems: "center" }}>
        <div style={{ width: 118, height: 150, borderRadius: 18, background: i < 2 ? "#ffd9cc" : "#d3f5da", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", border: "5px solid #1a1016" }}><Img src={gbr(`kelas/${k}_badan`)} style={{ height: 128, maxWidth: 108, objectFit: "contain" }} /></div>
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ display: "flex", alignItems: "center", gap: 14 }}>{kc(n, "#2a1a22", 44)}<span style={{ fontFamily: F1, fontSize: 28, color: "#fff", background: i < 2 ? MERAHP : HIJAUP, borderRadius: 12, padding: "3px 14px 5px", whiteSpace: "nowrap" }}>{r}</span></div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px 7px", margin: "7px 0 6px" }}>{E.map((x, j) => <span key={j} style={{ fontFamily: F1, fontSize: 28, color: "#fff", background: ["#7a3fd0", "#2f6fd0", "#b8622a", "#3a3a52"][j], borderRadius: 10, padding: "2px 11px 4px", whiteSpace: "nowrap" }}>{x}</span>)}</div>
          <div style={{ fontFamily: F1, fontSize: 26, color: "#6a4a3a", whiteSpace: "nowrap" }}>{p}</div></div></div>); })}
    <div style={{ ...ikut(t, a + 0.42), background: "#2b1d38", borderRadius: 24, border: "6px solid #1a1016", padding: "12px 20px 16px", display: "flex", flexDirection: "column", gap: 5 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>{kc("CLASS PENGGANTI (TIM CEPAT)", "#ffd84a", 40)}</div>
      {[["TAUNT", "#ff8a6a", "Legion Revenant + Lord of Order (skill 5)"], ["HEAL", "#7dffa0", "Paladin Chronomancer / StoneCrusher"], ["DAMAGE", "#8fd0ff", "Chrono ShadowHunter (cape Lament), Arcana Invoker,"], ["", "#8fd0ff", "King's Echo, Verus DoomKnight, LightCaster"]].map(([x, c, y], i) => <div key={i} style={{ display: "flex", gap: 14, alignItems: "baseline" }}><span style={{ width: 142 }}>{kc(x, c, 32)}</span>{kc(y, "#fff", 31)}</div>)}
      <div style={{ marginTop: 4 }}>{kc("JANGAN PAKAI CAPE VAINGLORY!", "#ff6a5a", 36)}</div></div>
  </div>
);

const NADA = ["RE", "MI", "FA", "SOL", "LA", "SI", "DO"];
export const Overlay: React.FC = () => {
  const t = useF() / FPS, K = KJ, B = (id: number) => SHOTS[id - 1].b / FPS - 0.04, A = (id: number) => SHOTS[id - 1].a / FPS; // awal dan akhir shot
  const naik = (k: number, d = 0.55) => easeOut((t - k) / d), persen = (v: number) => `${Math.round(v * 100)}%`;
  const v1 = 0.2 + 0.7 * naik(K.nambah), v2 = t < K.balik1 - 0.25 ? 0.24 - 0.04 * clamp01((t - K.h2[0]) / 0.5) : 0.2 + 0.7 * naik(K.balik1 - 0.25);
  const v26 = 1 - 0.31 * clamp01((t - K.h26[0]) / (K.tujuh + 0.2 - K.h26[0])), v31 = lin([[A(31), 0.62], [K.dua0 - 0.55, 0.32], [K.dua0, 0.2]], t), hp12 = lin([[A(34), 14.6], [K.dua12, 12]], t), hp47 = t < K.pakai5 ? lin([[A(35), 6.2], [K.em47, 4.7]], t) : lin([[K.h35[0], 4.7], [K.ledak4, 4.4]], t), v36 = t < K.nambah2 ? 0.2 : t < K.balik9 ? 0.2 + 0.25 * naik(K.nambah2, 0.9) : 0.45 + 0.45 * naik(K.balik9, 0.5);
  const tn = NADA.filter((_, i) => t >= (i < 6 ? K.nada[i] : K.doo) - 0.03).length, merah = Math.max(0.85 * smooth((t - K.ledak1) / 0.15) * (1 - smooth((t - A(3)) / 0.3)), 0.8 * smooth((t - K.kelewat) / 0.3) * (1 - smooth((t - A(9)) / 0.3)), 0.75 * smooth((t - K.doo) / 0.2) * (1 - smooth((t - A(26)) / 0.3)), 0.7 * smooth((t - K.b3) / 0.15) * (1 - smooth((t - A(30)) / 0.3)), 0.85 * smooth((t - K.dua0) / 0.8) * (1 - smooth((t - A(32)) / 0.3)), 0.6 * smooth((t - K.fase3) / 0.3) * (1 - smooth((t - K.kebalik) / 0.25)));
  const langkah = (n: string, on: boolean, c: string, k: number) => <div key={n + k} style={{ fontFamily: F1, fontSize: 68, color: on ? "#fff" : "#a99aa2", background: on ? c : "#40323a", borderRadius: 24, padding: "10px 24px 14px", whiteSpace: "nowrap", transform: `scale(${on ? 1 + 0.12 * (1 - smooth((t - k) / 0.3)) : 0.94})`, ...(on ? garis(8) : {}), ...kotak }}>{n}</div>;
  const giliran = t < K.siap ? -1 : t < K.ulang + 0.2 ? 0 : t < K.ulang + 0.85 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Merahnya a={merah} /><Merahnya a={0.7 * smooth((t - K.kebalik) / 0.3) * (1 - smooth((t - A(42)) / 0.3))} c="255,176,30" />
      {/* ---------- hook ---------- */}
      <J t={t} a={-0.4} b={s("kalau", 1) - 0.06} s1="JANGAN" s2="PANIK!" p1={190} p2={240} g2={MERAH} y={165} />
      <Darah t={t} a={s("kalau", 1) - 0.05} b={s("itu", 1) - 0.06} v={v1} kanan={persen(v1)} hijau={t > K.nambah - 0.05 ? 1 : 0} />
      <J t={t} a={s("ultra", 1)} b={B(1)} s1="ULTRA DARKON" p1={148} g1={EMAS} y={200} getar={20} />
      <Darah t={t} a={A(2)} b={s("satu", 1) - 0.06} v={v2} kanan={persen(v2)} hijau={t > K.balik1 - 0.25 ? 1 : 0} />
      <J t={t} a={K.mati1 - 0.05} b={B(2)} s1="SATU TIM" s2="MATI!" p1={150} p2={230} g2={MERAH} y={175} getar={26} />
      <J t={t} a={s("satu", 2)} b={K.apa - 0.12} s1="1 SKILL" s2="PENYELAMAT" p1={180} p2={138} g1={EMAS} a2={s("nyelamatin")} y={175} />
      <J t={t} a={K.apa} b={K.tonton - 0.12} s1="SKILL APA?" p1={186} g1={EMAS} y={215} getar={22} />
      <J t={t} a={K.tonton} b={K.cara - 0.3} s1="TONTON" s2="SAMPAI HABIS" p1={170} p2={132} g2={EMAS} a2={s("sampai", 1)} y={175} />
      <J t={t} a={K.cara - 0.18} b={B(3)} s1="CARA NGALAHIN" s2="ULTRA DARKON" p1={118} p2={146} g2={EMAS} y={190} getar={20} />
      {/* ---------- info boss ---------- */}
      <Muncul t={t} a={K.boss} b={B(4)} y={170} getar={18}><Besar s="ULTRA DARKON" px={146} g={EMAS} /><div style={{ display: "flex", gap: 20, marginTop: 14 }}><div style={ikut(t, s("boss", 1))}><Tag bg={UNGUP} px={62}>BOSS MINGGUAN</Tag></div><div style={ikut(t, K.orang4)}><Tag bg={MERAHP} px={62}>4 ORANG</Tag></div></div></Muncul>
      <Muncul t={t} a={s("syaratnya")} b={B(5)} y={165}><Besar s="SYARATNYA" px={118} g={EMAS} /><div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 16 }}><Baris t={t} a={K.level} s1="LEVEL 90" c={HIJAUP} /><Baris t={t} a={K.tamat} s1="TAMAT CERITA DARKON" c={HIJAUP} /></div></Muncul>
      <Muncul t={t} a={K.masuk} b={s("sebelum") - 0.1} y={210} getar={14}><Besar s="CARA MASUK" px={118} g={EMAS} /><Pil px={84} st={{ marginTop: 14, borderRadius: 34 }}><span style={{ color: "#8fe3ff" }}>/join </span>ultradarkon</Pil></Muncul>
      <Muncul t={t} a={s("ambil")} b={B(6)} y={185} getar={14}><Besar s="AMBIL QUEST DULU!" px={104} g={EMAS} /><div style={{ marginTop: 14, ...ikut(t, K.la) }}><Tag bg={MERAHP} px={76}>NPC LA</Tag></div></Muncul>
      <J t={t} a={s("hadiahnya")} b={K.gold - 0.08} s1="HADIAHNYA" p1={170} g1={EMAS} y={200} />
      <Muncul t={t} a={K.gold} b={s("bahan") - 0.1} y={160} getar={16}><div style={{ display: "flex", alignItems: "center", gap: 18 }}><svg width={130} height={130} viewBox="0 0 100 100">{IKON.GOLD}</svg><Besar s={rb(1000000 * (naik(K.gold, 0.5) > 0.995 ? 1 : Math.floor(naik(K.gold, 0.5) * 100) / 100))} px={140} g={EMAS} /></div><div style={{ marginTop: 16, ...ikut(t, K.insignia) }}><Tag bg={MERAHP} px={68}>+ 5 DARKON INSIGNIA</Tag></div></Muncul>
      <Muncul t={t} a={s("enhancement", 1)} b={B(7)} y={175} getar={18}><Tag bg={UNGUP} px={60}>ENHANCEMENT SENJATA</Tag><div style={{ marginTop: 8, ...ikut(t, K.concerto) }}><Besar s="ARCANA'S CONCERTO" px={108} g={EMAS} /></div></Muncul>
      <Darah t={t} a={s("darahnya", 3)} b={s("waktu", 1) - 0.1} v={naik(K.hp22 - 0.2, 0.5)} kanan={rb(22000000 * (naik(K.hp22 - 0.2, 0.6) > 0.995 ? 1 : Math.floor(naik(K.hp22 - 0.2, 0.6) * 220) / 220))} />
      <Muncul t={t} a={s("waktu", 1)} b={K.mati2 - 0.05} y={150} getar={14}><Jam sisa={t < K.kelewat ? 1 - 0.75 * clamp01((t - K.waktu) / (K.kelewat - K.waktu)) : 0} tulis={t < K.kelewat ? "4:30" : "0:00"} c={t < K.kelewat ? "#ffb01e" : "#ff3a2a"} /><div style={{ marginTop: 4, ...ikut(t, K.waktu) }}><Besar s={t < K.kelewat ? "4 MENIT 30 DETIK" : "WAKTU HABIS!"} px={88} g={t < K.kelewat ? EMAS : MERAH} /></div></Muncul>
      <J t={t} a={K.mati2} b={B(8)} s1="SATU TIM" s2="MATI!" p1={150} p2={230} g2={MERAH} y={175} getar={26} />
      {/* ---------- tim ---------- */}
      <Bab t={t} a={s("pertama")} b={K.taunt2 - 0.12} kecil="LANGKAH 1" besar="SIAPIN TIM" a2={K.tim} />
      <Muncul t={t} a={K.taunt2} b={B(9)} y={200}><div style={{ display: "flex", gap: 40 }}>{([["2 TAUNT", MERAH, K.taunt2], ["2 HEAL", HIJAU, K.heal2]] as const).map(([x, g, k]) => <div key={x} style={{ display: "flex", flexDirection: "column", alignItems: "center", ...ikut(t, k) }}><Besar s={x} px={138} g={g as [string, string]} /></div>)}</div></Muncul>
      <Kelas t={t} a={K.lr} b={K.sc - 0.06} nama="LEGION REVENANT" peran="TAUNT 1" c={MERAHP} ik={["LRA1", "LRA2", "LRA3", "LRA4"]} />
      <Kelas t={t} a={K.sc} b={s("wajib") - 0.1} nama="STONECRUSHER" peran="TAUNT 2" c={MERAHP} ik={["SC1", "SC2", "SC3", "SC4"]} />
      <J t={t} a={s("wajib")} b={B(10)} s1="WAJIB BAWA" s2="SCROLL OF ENRAGE" p1={132} p2={110} g2={EMAS} a2={K.scroll} y={190} />
      <Muncul t={t} a={s("bikin")} b={B(11)} y={165} getar={14}><Besar s="BIKIN DI SINI" px={118} g={EMAS} /><div style={ikut(t, K.spell)}><Pil px={78} st={{ marginTop: 10, borderRadius: 34 }}><span style={{ color: "#8fe3ff" }}>/join </span>spellcraft</Pil></div><div style={{ marginTop: 14, ...ikut(t, K.spell + 0.15) }}><Pil px={40} bg="#fff6e2" c="#2a1a22">Zealous Ink + SpellCrafting rank 5 = 40 scroll</Pil></div></Muncul>
      <Kelas t={t} a={K.lc} b={K.loo - 0.06} nama="LIGHTCASTER" peran="HEAL" c={HIJAUP} ik={["LC1", "LC2", "LC3", "LC4"]} />
      <Kelas t={t} a={K.loo} b={B(12)} nama="LORD OF ORDER" peran="HEAL + SKILL 5" c={HIJAUP} ik={["LoO1", "LoO2", "LoO3", "LoO4"]} />
      {t > A(13) - 0.02 && t < B(13) && <AbsoluteFill style={{ background: `rgba(20,12,26,${0.72 * smooth((t - A(13)) / 0.2)})` }} />}
      <Muncul t={t} a={A(13) + 0.02} b={B(13)} y={116}><Kartu t={t} a={A(13) + 0.05} /></Muncul>
      {t > K.shot - 0.05 && t < B(13) && <div style={{ position: "absolute", left: 0, right: 0, top: 1545, display: "flex", justifyContent: "center", ...ikut(t, K.shot) }}><Tag bg={ORANYE} px={64}>SCREENSHOT DULU!</Tag></div>}
      {/* ---------- loop taunt ---------- */}
      <Bab t={t} a={s("kedua")} b={B(14)} kecil="LANGKAH 2" besar="LOOP TAUNT" a2={K.loop} px={164} />
      <J t={t} a={s("taunt", 4)} b={B(15)} s1="TAUNT =" s2="BOSS NGINCAR KAMU" p1={150} p2={104} g1={EMAS} a2={s("maksa")} y={185} />
      <Muncul t={t} a={s("pakai", 1)} b={B(16)} y={165} getar={14}><Besar s="SCROLL OF ENRAGE" px={112} g={EMAS} />{t > s("efeknya", 1) - 0.05 && <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 10, ...ikut(t, s("efeknya", 1)) }}><Hitung v={1 - (t - K.pakai - 0.55) / 6} n={6} px={190} /><Besar s="DETIK" px={130} /></div>}</Muncul>
      <J t={t} a={s("kenapa")} b={s("serangan", 1) - 0.1} s1="KENAPA HARUS" s2="ADA YANG TAUNT?" p1={118} p2={114} g2={EMAS} a2={s("ada", 3)} y={190} />
      <J t={t} a={K.semua4} b={B(17)} s1="KENA" s2="4 ORANG SEKALIGUS!" p1={190} p2={102} g1={MERAH} y={170} getar={26} />
      <J t={t} a={s("loop", 2)} b={B(18)} s1="LOOP TAUNT" s2="= GANTIAN" p1={150} p2={160} g1={EMAS} a2={K.gantian} y={175} />
      <Muncul t={t} a={s("legion", 2)} b={K.hilang - 0.05} y={165}><Tag bg={MERAHP} px={60}>TAUNT 1</Tag><div style={{ marginTop: 6 }}><Besar s="LEGION REVENANT" px={110} g={EMAS} /></div></Muncul>
      <J t={t} a={K.hilang} b={s("stonecrusher", 2) - 0.08} s1="IKONNYA" s2="HILANG?" p1={140} p2={170} g2={MERAH} y={175} />
      <Muncul t={t} a={s("stonecrusher", 2)} b={B(19)} y={165} getar={12}><Tag bg={MERAHP} px={60}>LANGSUNG TAUNT!</Tag><div style={{ marginTop: 6 }}><Besar s="STONECRUSHER" px={132} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={s("balik", 2)} b={B(20)} y={165}><div style={{ display: "flex", gap: 18, alignItems: "center" }}>{langkah("LEGION REVENANT", giliran === 0, MERAHP, t > K.ulang + 0.8 ? K.ulang + 0.85 : K.siap)}</div><div style={{ margin: "6px 0" }}><Gbr n="tanda/putar" h={108} st={{ transform: `rotate(${t * 150}deg)` }} /></div>{langkah("STONECRUSHER", giliran === 1, UNGUP, K.ulang + 0.2)}</Muncul>
      <J t={t} a={s("jangan", 2)} b={s("nanti", 2) - 0.1} s1="JANGAN TAUNT" s2="BARENGAN!" p1={124} p2={168} g2={MERAH} a2={K.bareng} y={180} />
      <J t={t} a={s("satu", 4)} b={B(21)} s1="1 SCROLL" s2="KEBUANG" p1={160} p2={160} g2={MERAH} a2={K.buang} y={180} />
      {/* ---------- fase 1 ---------- */}
      <Bab t={t} a={K.fase1} b={B(22)} kecil="DARAH 100% - 70%" besar="FASE 1" px={230} bg={UNGUP} />
      <J t={t} a={s("tiap", 1)} b={K.motong - 0.1} s1="TIAP" s2="12 DETIK" p1={130} p2={190} g2={EMAS} a2={s("12", 1)} y={180} />
      <J t={t} a={K.motong} b={s("orangnya") - 0.08} s1="-90%" s2="DARAH 1 ORANG" p1={230} p2={112} g1={MERAH} a2={s("darah", 1)} y={165} getar={24} />
      <Muncul t={t} a={K.acak} b={B(23)} y={185}><Besar s="ORANGNYA ACAK" px={128} g={EMAS} /><div style={{ marginTop: 14, ...ikut(t, s("nggak", 2)) }}><Tag bg={MERAHP} px={66}>NGGAK BISA DI-TAUNT</Tag></div></Muncul>
      <J t={t} a={K.jHeal} b={K.heal1 - 0.6} s1="JANGAN HEAL" s2="BARENGAN!" p1={132} p2={164} g2={MERAH} a2={s("barengan", 2)} y={180} />
      <Muncul t={t} a={K.heal1 - 0.5} b={K.nolong - 0.1} y={215}><div style={{ display: "flex", gap: 30, alignItems: "center" }}><div style={{ width: 460, display: "flex", justifyContent: "center", ...ikut(t, K.simpan) }}><Besar s="SIMPAN" px={128} g={EMAS} /></div><div style={{ width: 460, display: "flex", justifyContent: "center", ...ikut(t, K.heal1) }}><Besar s="HEAL" px={150} g={HIJAU} /></div></div></Muncul>
      <J t={t} a={K.nolong} b={B(24)} s1="BUAT NOLONGIN" p1={124} g1={HIJAU} y={215} />
      <Muncul t={t} a={s("nadanya")} b={s("sekali", 1) - 0.1} y={170}><Besar s={tn < 7 ? "NADANYA NAIK!" : "SAMPAI DO?"} px={124} g={tn < 7 ? EMAS : MERAH} /><div style={{ display: "flex", gap: 10, marginTop: 14 }}>{NADA.map((n, i) => { const on = i < tn, k = i < 6 ? K.nada[i] : K.doo; return <div key={n} style={{ width: 128, height: 110, borderRadius: 24, background: on ? (i === 6 ? "#ff3a1a" : `hsl(${320 - i * 6},85%,${62 - i * 3}%)`) : "#40323a", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F1, fontSize: 58, color: on ? "#fff" : "#8f808a", transform: `scale(${on ? 1 + 0.25 * (1 - smooth((t - k) / 0.3)) : 1})`, ...kotak, ...(on ? garis(9) : {}) }}>{n}</div>; })}</div></Muncul>
      <J t={t} a={K.kenaDo} b={B(25)} s1="SEKALI KENA" s2="MATI!" p1={132} p2={230} g2={MERAH} a2={K.mati3 - 0.25} y={170} getar={26} />
      <Muncul t={t} a={K.kejar} b={s("dalam") - 0.05} y={200} getar={22}><Besar s="KEJAR!" px={240} g={EMAS} /></Muncul>
      <Darah t={t} a={s("dalam")} b={B(26)} v={v26} kanan={persen(v26)} tanda={[0.7]} g={v26 < 0.7 ? HIJAU : MERAH} />
      <Muncul t={t} a={s("1", 3)} b={B(26)} y={352}><Tag bg={ORANYE} px={66}>1 MENIT: DI BAWAH 70%</Tag></Muncul>
      {/* ---------- fase 2 ---------- */}
      <Bab t={t} a={K.fase2} b={B(27)} kecil="DARAH 70% - 20%" besar="FASE 2" px={220} bg={UNGUP} />
      <Muncul t={t} a={K.tanam - 0.1} b={B(28)} y={190}><Besar s="BENIH NEMPEL KE" px={110} /><Besar s="YANG LAGI TAUNT" px={114} g={MERAH} /></Muncul>
      <Muncul t={t} a={s("kena", 4)} b={B(29)} y={150}><div style={{ display: "flex", gap: 22 }}>{([["1", "DITANAM", K.b1, "benih1"], ["2", "TUMBUH", K.b2, "benih2"], ["3", "DIPANEN!", K.b3, "benih3"]] as const).map(([n, x, k, g], i) => { const on = t > k - 0.04; return <div key={n} style={{ width: 312, height: 356, borderRadius: 34, background: on ? (i === 2 ? "#ffcfc6" : "#fff6e2") : "#40323a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 1 + 0.12 * (1 - smooth((t - k) / 0.3)) : 0.95})`, ...kotak }}><Img src={gbr("tanda/" + g)} style={{ height: 208, opacity: on ? 1 : 0.25 }} /><div style={{ marginTop: 6, fontFamily: F1, fontSize: 60, color: on ? (i === 2 ? "#c4201a" : "#2a1a22") : "#8f808a" }}>{on ? x : `KENA ${n}x`}</div></div>; })}</div>{t > K.mati4 - 0.3 && <div style={{ marginTop: 4, ...ikut(t, K.mati4 - 0.2) }}><Besar s="LANGSUNG MATI!" px={120} g={MERAH} /></div>}</Muncul>
      <J t={t} a={K.t30a} b={B(30)} s1="LOOP TAUNT RAPI" s2="= AMAN!" p1={112} p2={168} g2={HIJAU} a2={K.aman} y={180} />
      {/* ---------- ledakan ---------- */}
      <J t={t} a={s("momen")} b={s("pas", 2) - 0.1} s1="MOMEN PALING" s2="BAHAYA!" p1={122} p2={220} g2={MERAH} a2={K.bahaya - 0.15} y={170} getar={24} />
      <Darah t={t} a={s("pas", 2)} b={s("satu", 8) - 0.08} v={v31} kanan={persen(v31)} tanda={[0.2]} />
      <J t={t} a={s("satu", 8)} b={B(31)} s1="SATU TIM" s2="BISA MATI!" p1={150} p2={164} g2={MERAH} a2={K.mati5} y={180} getar={24} />
      <J t={t} a={K.lima} b={s("damage", 1) - 0.1} s1="SKILL 5" s2="LORD OF ORDER" p1={220} p2={126} g1={EMAS} a2={s("lord", 2)} y={165} getar={20} />
      <J t={t} a={s("damage", 1)} b={B(32)} s1="DAMAGE LEDAKAN" s2="HILANG!" p1={114} p2={210} g2={HIJAU} a2={K.nol3} y={175} />
      <Muncul t={t} a={s("efeknya", 2)} b={s("jadi", 3) - 0.08} y={190}><div style={{ display: "flex", gap: 90 }}><div style={{ display: "flex", flexDirection: "column", alignItems: "center", ...ikut(t, K.empat - 0.35) }}><Hitung v={1 - (t - s("efeknya", 2)) / 2} n={4} c="#5fc4ff" px={240} /><Besar s="DETIK AKTIF" px={62} g={BIRU} /></div>{t > s("dan", 5) && <div style={{ display: "flex", flexDirection: "column", alignItems: "center", ...ikut(t, s("dan", 5)) }}><Hitung v={(t - s("dan", 5)) / (s("jadi", 3) - 0.3 - s("dan", 5))} n={25} c="#ff8a2a" px={240} /><Besar s="DETIK JEDA" px={62} g={["#ffe2b8", "#ff8a2a"]} /></div>}</div></Muncul>
      <J t={t} a={s("waktunya", 1)} b={B(33)} s1="WAKTUNYA" s2="HARUS PAS!" p1={140} p2={170} g2={EMAS} a2={K.pas - 0.25} y={180} />
      <Darah t={t} a={s("darahnya", 5)} b={B(34)} v={hp12 / 22} kanan={`${hp12.toFixed(1).replace(".", ",").replace(",0", "")} JUTA`} tanda={[12 / 22]} g={EMAS} />
      <Muncul t={t} a={K.stop} b={B(34)} y={356} getar={18}><Tag bg={MERAHP} px={84}>{t < K.simpan2 - 0.05 ? "STOP SKILL 5!" : "SIMPAN SKILL 5!"}</Tag></Muncul>
      <Darah t={t} a={s("darahnya", 6)} b={K.selamat - 0.12} v={hp47 / 22} kanan={`${hp47.toFixed(1).replace(".", ",")} JUTA`} tanda={[4.7 / 22]} g={EMAS} />
      <Muncul t={t} a={K.pakai5} b={s("serang") - 0.05} y={356} getar={18}><Tag bg={HIJAUP} px={84}>PAKAI SKILL 5!</Tag></Muncul>
      <Muncul t={t} a={s("serang")} b={K.selamat - 0.12} y={356} getar={18}><Tag bg={ORANYE} px={84}>SERANG BARENG!</Tag></Muncul>
      <J t={t} a={K.selamat + 0.3} b={B(35)} s1="SELAMAT!" p1={210} g1={HIJAU} y={200} getar={20} />
      {/* ---------- fase 3 ---------- */}
      <Darah t={t} a={A(36)} b={K.jangan3 - 0.12} v={v36} kanan={persen(v36)} hijau={t > K.nambah2 ? 1 : 0} />
      <J t={t} a={K.jangan3} b={K.fase3 - 0.3} s1="JANGAN PANIK!" p1={134} g1={EMAS} y={215} />
      <Bab t={t} a={K.fase3 - 0.05} b={B(36)} kecil="DARAH 90% - 0%" besar="FASE TERAKHIR" px={134} g={MERAH} />
      <Muncul t={t} a={K.lima0 - 0.05} b={B(37)} y={155} getar={16}><Hitung v={1 - 0.3 * clamp01((t - K.lima0) / 2.3)} n={50} px={236} c="#ffb01e" /><div style={ikut(t, K.kebal)}><Besar s="DARKON KEBAL!" px={134} g={MERAH} /></div></Muncul>
      <J t={t} a={s("damage", 2)} b={s("heal", 5) - 0.1} s1="DAMAGE DIA" s2="SAKIT BANGET!" p1={130} p2={128} g2={MERAH} a2={K.sakit} y={185} getar={22} />
      <J t={t} a={s("heal", 5)} b={B(38)} s1="HEAL KAMU" s2="-80%" p1={140} p2={230} g2={MERAH} a2={K.potong} y={165} getar={20} />
      <J t={t} a={s("jangan", 5)} b={s("heal-nya") - 0.1} s1="JANGAN PAKAI" s2="VAINGLORY!" p1={128} p2={158} g2={MERAH} a2={K.vain} y={180} getar={18} />
      <J t={t} a={s("heal-nya")} b={B(39)} s1="HEAL MALAH" s2="NGURANGIN DARAH!" p1={134} p2={108} g2={MERAH} a2={K.ngurang} y={190} />
      <J t={t} a={K.buru - 0.4} b={s("penting") - 0.1} s1="NGGAK USAH" s2="BURU-BURU" p1={136} p2={150} g2={EMAS} a2={K.buru} y={185} />
      <Muncul t={t} a={K.tahan} b={B(40)} y={165} getar={20}><Besar s="BERTAHAN!" px={176} g={EMAS} /><div style={{ display: "flex", gap: 18, marginTop: 12 }}><div style={ikut(t, K.tg)}><Tag bg={MERAHP} px={54}>TAUNT GANTIAN</Tag></div><div style={ikut(t, K.hg)}><Tag bg={HIJAUP} px={54}>HEAL GANTIAN</Tag></div></div></Muncul>
      <J t={t} a={K.lewat} b={s("damage", 3) - 0.08} s1="LEWAT 50 DETIK" s2="KEBALIK!" p1={122} p2={200} g2={EMAS} a2={K.kebalik} y={170} />
      <J t={t} a={s("damage", 3)} b={s("dan", 7) - 0.05} s1="DAMAGE DARKON" s2="0" p1={118} p2={250} g2={BIRU} a2={K.dnol} y={165} />
      <J t={t} a={s("damage", 4)} b={K.habisin - 0.08} s1="DAMAGE KAMU" s2="3x LIPAT!" p1={128} p2={210} g2={EMAS} a2={K.tiga} y={165} getar={20} />
      <J t={t} a={K.habisin} b={B(41)} s1="HABISIN!" p1={230} g1={EMAS} y={195} getar={28} />
      <J t={t} a={s("jangan", 6)} b={s("tiap", 3) - 0.08} s1="JANGAN ADA" s2="YANG MATI!" p1={140} p2={158} g2={MERAH} a2={s("yang", 10)} y={180} />
      <Darah t={t} a={s("tiap", 3)} b={B(42)} v={0.4 + (0.75 / 22) * naik(K.t750, 0.4)} kanan={t > K.t750 ? "+750.000" : "40%"} hijau={t > K.tambah ? 1 : 0} />
      {/* ---------- penutup ---------- */}
      <Muncul t={t} a={s("jadi", 8)} b={B(43)} y={140}><Besar s="INGAT 3 HAL!" px={116} g={EMAS} /><div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 13 }}><Baris t={t} a={K.r1} no={1} s1="TAUNT GANTIAN" c={MERAHP} ikon="tanda/taunt" /><Baris t={t} a={K.r2} no={2} s1="HEAL GANTIAN" c={HIJAUP} ikon="tanda/heal" /><Baris t={t} a={K.r3} no={3} s1="SIMPAN SKILL 5: 12 JUTA" c={BIRUP} ikon="tanda/perisai5" /></div></Muncul>
      <Muncul t={t} a={K.follow} b={B(44)} y={150} getar={18}><Img src={staticFile("merek/logo.webp")} style={{ height: 385, ...ikut(t, K.funky) }} /><div style={{ marginTop: 6 }}><Tag bg={MERAHP} px={76}>+ FOLLOW</Tag></div></Muncul>
      <Muncul t={t} a={s("kamu", 8)} b={99999} y={170}><Besar s="KAMU MATI DI" px={120} /><div style={{ display: "flex", gap: 20, marginTop: 12 }}>{["FASE 1", "FASE 2", "FASE 3"].map((x, i) => <div key={x} style={ikut(t, K.berapa + i * 0.09)}><Tag bg={[BIRUP, UNGUP, MERAHP][i]} px={70}>{x}</Tag></div>)}</div><div style={{ marginTop: 18, ...ikut(t, K.tulis) }}><Pil px={66} bg="#fff6e2" c="#2a1a22">Tulis di komentar!</Pil></div></Muncul>
      <Subtitle t={t} />
    </AbsoluteFill>
  );
};
