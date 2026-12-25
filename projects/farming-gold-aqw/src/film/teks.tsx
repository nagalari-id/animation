// Teks di layar: apa yang muncul, dari detik berapa sampai berapa. Detik kejadian diambil dari KJ (story.ts), sisanya dari kata VO.
// Zona teks y 150-560; subtitle otomatis di bawah. Satu ide pada satu waktu.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useF } from "./frame";
import { FPS, saat as s, pop, lin, smooth, clamp01, easeOut } from "./gerak";
import { KJ, SHOTS } from "./story";
import { Subtitle, Muncul, Besar, Pil, Bar, Minggu, Langkah, Hitung, Kotak, Centang, IKON, garis, F1, EMAS, MERAH, BIRU, HP, BHY } from "./papan";

const HIJAU = "#2f9f58", UNGU = "#7a3fd0", MERAHP = "#d8322c", HANGAT: [string, string] = ["#ffe2b8", "#ff7a2a"], UNGUG: [string, string] = ["#efe2ff", "#9a5aff"];
const rb = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const Koin: React.FC<{ px: number }> = ({ px }) => <svg width={px} height={px} viewBox="0 0 100 100" style={{ flexShrink: 0 }}>{IKON.GOLD}</svg>;
const ikut = (t: number, a: number, d = 0.26): React.CSSProperties => ({ transform: `scale(${pop(t, a, d)})` });
/** angka gold yang berputar naik mulai detik a */
const Gold: React.FC<{ t: number; a: number; v: number; px?: number; ekor?: string; dur?: number }> = ({ t, a, v, px = 120, ekor, dur = 0.55 }) => { const u = easeOut((t - a) / dur); return (
  <div style={{ display: "flex", alignItems: "center", gap: 18, ...ikut(t, a - 0.03) }}><Koin px={px * 0.95} /><Besar s={rb(u >= 1 ? v : Math.round((v * u) / 1000) * 1000)} px={px} g={EMAS} />{ekor && <Besar s={ekor} px={px * 0.5} />}</div>); };
const LOGAM: Record<number, string> = { 7: "#5a6a8a", 6: "#5a6a8a", 5: "#5a6a8a", 4: "#5a6a8a", 3: "#b8713a", 2: "#8f9ab0", 1: "#e0a020" };
/** papan peringkat: nomor, nama tempat, /join, gratis/member, lalu gold per menit */
const Peringkat: React.FC<{ t: number; a: number; b: number; n: number; nama: string; map: string; tag?: [string, string, number]; gpm: number; tg: number }> = ({ t, a, b, n, nama, map, tag, gpm, tg }) => (
  <Muncul t={t} a={a} b={b} y={158} getar={18}>
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}><div style={{ width: 138, height: 138, borderRadius: 70, background: LOGAM[n], border: "9px solid #1a1016", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F1, fontSize: 78, color: "#fff", boxShadow: "0 8px 0 rgba(20,8,14,.45)", flexShrink: 0, ...garis(11) }}>#{n}</div><Besar s={nama} px={Math.min(126, 1560 / nama.length)} g={EMAS} /></div>
    <div style={{ display: "flex", gap: 16, marginTop: 12 }}><Pil px={46}><span style={{ color: "#8fe3ff" }}>/join </span>{map}</Pil>{tag && <div style={ikut(t, tag[2])}><Pil px={46} bg={tag[1]} st={garis(8)}>{tag[0]}</Pil></div>}</div>
    <div style={{ marginTop: 16, ...ikut(t, tg - 0.03) }}>{t > tg - 0.05 && <div style={{ background: "rgba(29,20,32,.9)", border: "7px solid #1a1016", borderRadius: 34, padding: "8px 34px 14px 22px", boxShadow: "0 8px 0 rgba(20,8,14,.45)" }}><Gold t={t} a={tg} v={gpm} px={112} ekor="/ menit" /></div>}</div>
  </Muncul>
);
/** judul besar satu atau dua baris */
const J: React.FC<{ t: number; a: number; b: number; s1: string; s2?: string; p1?: number; p2?: number; g1?: [string, string]; g2?: [string, string]; a2?: number; y?: number; getar?: number }> = ({ t, a, b, s1, s2, p1 = 150, p2 = 150, g1, g2, a2, y = 205, getar = 16 }) => (
  <Muncul t={t} a={a} b={b} y={y} getar={getar}><Besar s={s1} px={p1} g={g1} />{s2 && <div style={{ marginTop: -4, ...(a2 !== undefined ? ikut(t, a2) : {}) }}><Besar s={s2} px={p2} g={g2} /></div>}</Muncul>
);
const Tag: React.FC<{ children: React.ReactNode; bg: string; px?: number }> = ({ children, bg, px = 62 }) => <Pil px={px} bg={bg} st={garis(9)}>{children}</Pil>;
/** lembar kalender Friday the 13th */
const Jumat13: React.FC = () => <div style={{ width: 330, height: 300, borderRadius: 34, border: "10px solid #1a1016", background: "#fff6e2", overflow: "hidden", boxShadow: "0 12px 0 rgba(20,8,14,.45)" }}><div style={{ height: 92, background: "#c42a22", borderBottom: "9px solid #1a1016", fontFamily: F1, fontSize: 60, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", ...garis(9) }}>FRIDAY</div><div style={{ fontFamily: F1, fontSize: 178, lineHeight: "176px", color: "#2a1a22", textAlign: "center" }}>13</div></div>;
const Baris: React.FC<{ t: number; a: number; s1: string; c: string }> = ({ t, a, s1, c }) => <div style={{ ...ikut(t, a - 0.03), display: "flex", alignItems: "center", gap: 18, width: 820, height: 100, borderRadius: 28, border: "8px solid #1a1016", background: "#fff6e2", boxShadow: "0 8px 0 rgba(20,8,14,.45)", padding: "0 24px" }}><div style={{ width: 70, height: 70, borderRadius: 18, background: c, border: "6px solid #1a1016", display: "flex", alignItems: "center", justifyContent: "center" }}><Centang /></div><span style={{ fontFamily: F1, fontSize: 58, color: "#2a1a22", whiteSpace: "nowrap" }}>{s1}</span></div>;

export const Overlay: React.FC = () => {
  const t = useF() / FPS, K = KJ, B = (id: number) => SHOTS[id - 1].b / FPS - 0.04; // akhir shot
  const mon7 = Math.min(10, 2 * K.h7.filter((h) => t >= h).length), mon5 = Math.min(10, 2 * K.h5.filter((h) => t >= h).length);
  const med6 = clamp01((t - K.medali - 0.3) / (s("300") + 0.55 - K.medali - 0.3)), med4 = clamp01((t - K.h4[0] - 0.4) / (s("500") + 0.6 - K.h4[0] - 0.4)), nK = Math.min(13, Math.max(1, 1 + Math.floor(((t - K.tumpuk) / (K.tumpuk13 - K.tumpuk)) * 12)));
  const g52 = clamp01((t - s("gold", 20)) / (K.max100 - s("gold", 20)));
  return (
    <AbsoluteFill>
      {/* ---------- pembuka ---------- */}
      <J t={t} a={s("satu")} b={K.koin52 - 0.12} s1="1 QUEST" p1={210} g1={EMAS} y={225} />
      <J t={t} a={K.koin52} b={B(1)} s1="52 JUTA" p1={236} g1={EMAS} s2="GOLD!" p2={190} a2={s("gold", 1)} getar={30} y={185} />
      <J t={t} a={K.siluet} b={s("quest", 2) - 0.12} s1="SEKALI SETOR" p1={146} s2="LANGSUNG CAIR!" p2={124} g2={EMAS} a2={s("cair")} y={195} />
      <J t={t} a={s("quest", 2)} b={s("tonton") - 0.12} s1="YANG MANA?" p1={160} g1={MERAH} y={225} />
      <J t={t} a={s("tonton")} b={B(2)} s1="TONTON" p1={150} s2="SAMPAI HABIS!" p2={132} g2={EMAS} a2={s("habis")} />
      <J t={t} a={s("7") - 0.05} b={B(3)} s1="TOP 7" p1={190} g1={EMAS} s2="FARMING GOLD" p2={122} a2={s("farming")} y={168} />
      {/* ---------- boost ---------- */}
      <J t={t} a={s("siapin")} b={B(4)} s1="SIAPIN BOOST!" p1={138} g1={EMAS} y={225} />
      <Muncul t={t} a={K.dobel} b={s("gold", 4) - 0.12} y={205} getar={12}><Besar s="DOUBLE GOLD" px={150} g={EMAS} /><div style={{ marginTop: 14, ...ikut(t, s("hampir")) }}><Tag bg={MERAHP}>HAMPIR TIAP MINGGU</Tag></div></Muncul>
      <J t={t} a={s("gold", 4)} b={B(5)} s1="GOLD" p1={150} s2="×2" p2={260} g2={EMAS} a2={K.kali2} y={165} getar={22} />
      <Muncul t={t} a={K.cape} b={K.beast - 0.1} y={190} getar={12}><Besar s="CAPE OF AWE" px={128} g={MERAH} /><div style={ikut(t, K.p25)}><Besar s="+25%" px={190} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={K.beast} b={B(6)} y={190} getar={12}><Besar s="HEAD OF THE" px={104} g={BIRU} /><Besar s="LEGION BEAST" px={122} g={BIRU} /><div style={ikut(t, K.p30)}><Besar s="+30%" px={210} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={K.ambilB} b={s("harus") - 0.1} y={180} getar={12}><Besar s="AMBILNYA DI" px={92} /><Besar s="SEVEN CIRCLES WAR" px={104} g={BIRU} /><Pil px={46} st={{ marginTop: 12 }}><span style={{ color: "#8fe3ff" }}>/join </span>sevencircleswar</Pil></Muncul>
      <J t={t} a={s("harus")} b={B(59)} s1="HARUS JADI" p1={124} s2="LEGIONER DULU!" p2={128} g2={MERAH} a2={K.legi - 0.03} y={205} getar={16} />
      <Muncul t={t} a={s("boost", 3)} b={K.roda - 0.1} y={215} getar={12}><Besar s="BOOST" px={170} g={EMAS} /><Besar s="HARIAN!" px={170} g={EMAS} /></Muncul>
      <Muncul t={t} a={K.roda} b={B(7)} y={165} getar={12}><Besar s="PUTAR" px={110} /><Besar s="WHEEL OF DOOM" px={122} g={MERAH} /><Pil px={46} st={{ marginTop: 10 }}><span style={{ color: "#8fe3ff" }}>/join </span>doom</Pil></Muncul>
      <Muncul t={t} a={s("xp")} b={K.dua2 - 0.1} y={225}><div style={{ display: "flex", alignItems: "center", gap: 26 }}><Besar s="XP" px={150} g={BIRU} /><div style={ikut(t, K.tukar)}><Besar s="→" px={130} /></div><div style={ikut(t, K.tukar + 0.06)}><Besar s="GOLD" px={170} g={EMAS} /></div></div></Muncul>
      <Muncul t={t} a={K.member60} b={K.gratis60 - 0.1} y={205} getar={12}><Tag bg={UNGU} px={84}>MEMBER</Tag><div style={{ marginTop: 8, ...ikut(t, s("putar", 2)) }}><Besar s="PUTAR TIAP HARI" px={122} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={K.gratis60} b={B(60)} y={205} getar={12}><Tag bg={HIJAU} px={84}>PEMAIN GRATIS</Tag><div style={{ marginTop: 8, ...ikut(t, s("seminggu")) }}><Besar s="SEMINGGU SEKALI" px={118} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={K.dua2} b={B(8)} y={175} getar={26}><Besar s="×2 LAGI!" px={210} g={EMAS} /><div style={{ marginTop: 8, ...ikut(t, s("selama")) }}><Tag bg={MERAHP} px={84}>SELAMA 1 JAM</Tag></div></Muncul>
      <Muncul t={t} a={K.satuLagi} b={K.ragnar - 0.1} y={220} getar={10}><Tag bg={UNGU} px={78}>MEMBER</Tag><div style={{ marginTop: 6 }}><Besar s="AMBIL 1 LAGI!" px={140} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={K.ragnar} b={B(61)} y={195} getar={16}><Besar s="NPC RAGNAR" px={146} g={BIRU} /><div style={{ marginTop: 12, ...ikut(t, K.ragnar + 0.35) }}><Pil px={56}><span style={{ color: "#8fe3ff" }}>/join </span>battleon</Pil></div></Muncul>
      <Muncul t={t} a={K.gabung} b={K.lima - 0.1} y={250}><div style={{ display: "flex", gap: 16, alignItems: "center" }}>{[["×2", K.tiga[0]], ["×1,3", K.tiga[1]], ["×2", K.tiga[2]]].map(([x, a], i) => <React.Fragment key={i}><div style={ikut(t, (a as number) + 0.04)}><Tag bg={["#e0a020", MERAHP, "#e0a020"][i]} px={92}>{x}</Tag></div></React.Fragment>)}</div></Muncul>
      <Muncul t={t} a={K.lima} b={B(9)} y={165} getar={34}><Besar s="5× LIPAT" px={200} g={EMAS} st={0.13} /><div style={ikut(t, s("lebih"))}><Besar s="LEBIH!" px={150} g={HANGAT} /></div></Muncul>
      {/* ---------- #7 ---------- */}
      <Peringkat t={t} a={K.r7} b={B(10)} n={7} nama="BATTLEGROUND E" map="battlegrounde" gpm={190000} tg={s("190")} />
      <Muncul t={t} a={s("gratis", 2)} b={s("tiap", 3) - 0.1} y={205} getar={10}><Tag bg={HIJAU} px={92}>GRATIS</Tag><div style={{ marginTop: 14, ...ikut(t, s("level")) }}><Besar s="MINIMAL LEVEL 61" px={104} /></div></Muncul>
      <Muncul t={t} a={s("tiap", 3)} b={K.koin7 - 0.08} y={230}><Bar judul="MONSTER" v={mon7 / 10} teks={`${mon7}/10`} c={BHY} /></Muncul>
      <Muncul t={t} a={K.koin7} b={B(11)} y={225} getar={20}><Gold t={t} a={K.koin7} v={10000} px={190} /></Muncul>
      {/* ---------- #6 ---------- */}
      <Peringkat t={t} a={K.r6} b={B(12)} n={6} nama="SEVEN CIRCLES WAR" map="sevencircleswar" gpm={222000} tg={s("222")} />
      <Muncul t={t} a={s("gratis", 3)} b={K.buku - 0.1} y={235} getar={10}><Tag bg={HIJAU} px={92}>GRATIS JUGA</Tag></Muncul>
      <Muncul t={t} a={K.buku} b={B(13)} y={195} getar={12}><Besar s="TAMATIN CERITA" px={116} g={EMAS} /><Besar s="DULU!" px={130} g={EMAS} /><div style={{ marginTop: 10, ...ikut(t, s("map", 2)) }}><Pil px={48}><span style={{ color: "#8fe3ff" }}>/join </span>sevencircles</Pil></div></Muncul>
      <J t={t} a={s("wrath")} b={K.medali - 0.1} s1="WRATH GUARD" p1={142} g1={BIRU} y={235} />
      <Muncul t={t} a={K.medali} b={s("baru") - 0.12} y={180}><Kotak><Bar judul="WAR MEDAL" v={med6} teks={`${Math.round(med6 * 300)}/300`} c={BIRU} /><div style={{ height: 12 }} /><Bar judul="MEGA WAR MEDAL" v={med6} teks={`${Math.round(med6 * 300)}/300`} c={UNGUG} /></Kotak><div style={{ marginTop: 14, ...ikut(t, s("jangan")) }}><Tag bg={MERAHP} px={60}>JANGAN DISETOR DULU!</Tag></div></Muncul>
      <J t={t} a={K.setor6} b={B(14)} s1="SETOR" p1={150} s2="SEKALIGUS!" p2={150} g2={EMAS} a2={s("sekaligus")} getar={14} />
      <Muncul t={t} a={s("penuh")} b={K.koin6 - 0.08} y={225}><Besar s="MEDAL PENUH" px={140} g={EMAS} /></Muncul>
      <Muncul t={t} a={K.koin6} b={B(15)} y={195} getar={34}><Gold t={t} a={K.koin6} v={810000} px={200} dur={0.9} /><div style={ikut(t, s("gold", 9))}><Besar s="GOLD!" px={140} g={HANGAT} /></div></Muncul>
      {/* ---------- #5 ---------- */}
      <Peringkat t={t} a={K.r5} b={B(16)} n={5} nama="HONOR HALL" map="honorhall" gpm={270000} tg={s("270")} />
      <Muncul t={t} a={s("khusus")} b={s("ambil", 2) - 0.1} y={235} getar={10}><Tag bg={UNGU} px={92}>KHUSUS MEMBER</Tag></Muncul>
      <Muncul t={t} a={s("ambil", 2)} b={s("monsternya") - 0.12} y={215} getar={10}><Besar s="AMBIL 2 QUEST" px={132} g={EMAS} /><div style={ikut(t, s("sekaligus", 2))}><Besar s="SEKALIGUS!" px={132} /></div></Muncul>
      <J t={t} a={s("monsternya")} b={s("sekali", 3) - 0.08} s1="MONSTERNYA" p1={128} s2="SAMA!" p2={190} g2={EMAS} a2={s("sama", 2)} y={190} />
      <J t={t} a={s("sekali", 3)} b={B(17)} s1="SEKALI LAWAN" p1={124} s2="DIHITUNG 2×!" p2={150} g2={EMAS} a2={s("dihitung")} y={195} />
      <Muncul t={t} a={s("10", 3)} b={K.koin5 - 0.08} y={230}><Bar judul="MONSTER" v={mon5 / 10} teks={`${mon5}/10`} c={BHY} /></Muncul>
      <Muncul t={t} a={K.koin5} b={B(18)} y={225} getar={20}><Gold t={t} a={K.koin5} v={30000} px={190} /></Muncul>
      {/* ---------- #4 ---------- */}
      <Peringkat t={t} a={K.r4} b={B(19)} n={4} nama="LICH WAR" map="lichwar" gpm={300000} tg={s("300", 2)} />
      <Muncul t={t} a={s("khusus", 2)} b={s("pemain", 2) - 0.1} y={235} getar={10}><Tag bg={UNGU} px={92}>KHUSUS MEMBER</Tag></Muncul>
      <Muncul t={t} a={s("pemain", 2)} b={s("event", 2) - 0.1} y={215} getar={8}><Tag bg={HIJAU} px={76}>PEMAIN GRATIS</Tag><div style={{ marginTop: 10, ...ikut(t, s("cuma", 2)) }}><Besar s="CUMA BISA PAS..." px={110} /></div></Muncul>
      <Muncul t={t} a={s("event", 2)} b={B(20)} y={160} getar={t > K.jumat ? 0 : 10}><Jumat13 /></Muncul>
      <Muncul t={t} a={K.h4[0]} b={K.setor4 - 0.1} y={180}><Kotak><Bar judul="LICH WAR MEDAL" v={med4} teks={`${Math.round(med4 * 500)}/500`} c={HP} /><div style={{ height: 12 }} /><Bar judul="MEGA MEDAL" v={med4} teks={`${Math.round(med4 * 500)}/500`} c={UNGUG} /></Kotak></Muncul>
      <J t={t} a={K.setor4} b={B(21)} s1="SETOR" p1={150} s2="BORONGAN!" p2={158} g2={EMAS} a2={s("borongan")} getar={24} />
      {/* ---------- #3 ---------- */}
      <Peringkat t={t} a={K.r3} b={B(22)} n={3} nama="ARCHMAGE" map="archmage" gpm={300000} tg={s("300", 3)} tag={["GRATIS", HIJAU, s("gratis", 5)]} />
      <Muncul t={t} a={s("prismata")} b={K.sendiri - 0.1} y={200} getar={14}><Besar s="PRISMATA" px={150} g={UNGUG} /><div style={{ marginTop: 8, ...ikut(t, s("level", 2)) }}><Tag bg={MERAHP} px={86}>LEVEL 255</Tag></div></Muncul>
      <J t={t} a={K.sendiri} b={B(23)} s1="AJAK" p1={150} g1={EMAS} s2="TEMAN!" p2={210} a2={s("teman")} getar={22} />
      <Muncul t={t} a={K.charge} b={K.lemah - 0.08} y={230}><Bar judul="LAGI CHARGE..." v={clamp01((t - K.charge) / (K.lemah - K.charge))} teks="" c={UNGUG} /></Muncul>
      <J t={t} a={K.lemah} b={s("serang") - 0.1} s1="ARMOR" p1={140} s2="MELEMAH!" p2={160} g2={MERAH} getar={24} />
      <J t={t} a={s("serang")} b={B(24)} s1="SERANG!" p1={220} g1={HANGAT} s2="HABIS-HABISAN" p2={112} a2={s("habishabisan")} getar={26} y={185} />
      <J t={t} a={K.binding} b={K.jual - 0.1} s1="ELEMENTAL" p1={130} g1={UNGUG} s2="BINDING" p2={150} g2={UNGUG} />
      <J t={t} a={K.jual} b={s("15") - 0.08} s1="JUAL AJA!" p1={180} g1={EMAS} y={225} />
      <Muncul t={t} a={s("15")} b={B(25)} y={210} getar={16}><Gold t={t} a={s("15")} v={15000} px={190} /><div style={ikut(t, s("satu", 4))}><Besar s="PER BIJI" px={110} /></div></Muncul>
      {/* ---------- #2 ---------- */}
      <Peringkat t={t} a={K.r2} b={B(26)} n={2} nama="DOOM VAULT" map="doomvault" gpm={390000} tg={s("390")} />
      <J t={t} a={K.binky} b={K.stun - 0.1} s1="BINKY!" p1={230} g1={["#e6ffd0", "#5fd02a"]} getar={28} y={215} />
      <Muncul t={t} a={K.stun} b={B(27)} y={150} getar={16}><Hitung v={1 - (t - s("21")) / 3} n={t < s("21") ? 21 : Math.max(1, 21 - Math.floor((t - s("21") - 0.3) * 9 > 0 ? (t - s("21") - 0.3) * 9 : 0))} c="#7fe04a" px={230} /><div style={{ marginTop: 4 }}><Besar s="STUN 21 DETIK" px={118} g={["#e6ffd0", "#5fd02a"]} /></div></Muncul>
      <J t={t} a={K.counter} b={K.stop - 0.1} s1="COUNTER" p1={168} g1={MERAH} s2="ATTACK!" p2={168} g2={MERAH} getar={28} />
      <J t={t} a={K.stop} b={B(28)} s1="STOP" p1={210} g1={MERAH} s2="NYERANG!" p2={150} a2={s("nyerang")} getar={22} y={190} />
      <J t={t} a={s("ambil", 3)} b={K.questA - 0.1} s1="AMBIL 2 QUEST" p1={136} g1={EMAS} y={235} />
      <Muncul t={t} a={K.questA} b={s("10", 4) - 0.12} y={200} getar={12}><Tag bg={MERAHP} px={62}>QUEST 1</Tag><div style={{ marginTop: 8 }}><Besar s="YULGAR'S WORST" px={112} g={EMAS} /><Besar s="NIGHTMARE" px={126} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={s("10", 4)} b={s("sama", 3) - 0.12} y={205} getar={14}><Gold t={t} a={s("10", 4)} v={10000} px={180} /><div style={ikut(t, s("tiap", 4))}><Besar s="TIAP BINKY MATI" px={110} /></div></Muncul>
      <Muncul t={t} a={K.questB} b={B(29)} y={200} getar={12}><Tag bg={MERAHP} px={62}>QUEST 2</Tag><div style={{ marginTop: 8 }}><Besar s="DARKON'S" px={120} g={HANGAT} /><Besar s="SECOND ERRAND" px={112} g={HANGAT} /></div></Muncul>
      {/* ---------- #1 ---------- */}
      <J t={t} a={s("nomor", 7)} b={K.r1 - 0.1} s1="NOMOR 1!" p1={210} g1={EMAS} y={225} getar={24} />
      <Peringkat t={t} a={K.r1} b={s("kalau", 3) - 0.1} n={1} nama="LEERY CONTRACT" map="evilwardage" gpm={3000000} tg={999} />
      <Muncul t={t} a={s("kalau", 3)} b={K.juta3 - 0.1} y={240} getar={8}><Besar s="KONTRAK SIAP" px={136} g={EMAS} /></Muncul>
      <Muncul t={t} a={K.juta3} b={B(30)} y={185} getar={34}><Gold t={t} a={K.juta3} v={3000000} px={158} dur={0.7} /><div style={{ marginTop: 4, ...ikut(t, s("per", 6)) }}><Besar s="PER MENIT!" px={132} g={HANGAT} /></div></Muncul>
      <Muncul t={t} a={s("khusus", 3)} b={K.crag - 0.1} y={235} getar={10}><Tag bg={UNGU} px={92}>KHUSUS MEMBER</Tag></Muncul>
      <Muncul t={t} a={K.crag} b={B(31)} y={190} getar={16}><Besar s="CRAG &" px={138} g={EMAS} /><Besar s="BAMBOOZLE" px={138} g={EMAS} /><div style={{ marginTop: 12, ...ikut(t, s("5", 1)) }}><Tag bg="#2f6fd0" px={76}>PET · 5.000 AC</Tag></div></Muncul>
      <Muncul t={t} a={s("15", 2)} b={K.tumpuk - 0.12} y={250}><div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={ikut(t, s("15", 2))}><Tag bg="#c82238" px={58}>15 DIAMOND</Tag></div><div style={ikut(t, K.sigil - 0.1)}><Besar s="+" px={90} /></div><div style={ikut(t, K.sigil)}><Tag bg={UNGU} px={58}>1 SIGIL</Tag></div><div style={ikut(t, K.kontrak - 0.1)}><Besar s="=" px={90} /></div></div><div style={{ marginTop: 14, ...ikut(t, K.kontrak) }}><Besar s="1 KONTRAK" px={132} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={K.tumpuk} b={B(32)} y={205} getar={10}><Besar s="TUMPUK" px={130} /><Besar s={`${nK}/13`} px={200} g={EMAS} /></Muncul>
      <Muncul t={t} a={s("undead")} b={K.rune - 0.1} y={205} getar={14}><Besar s="UNDEAD LEGEND" px={122} g={BIRU} /><div style={{ marginTop: 12, ...ikut(t, s("map", 3)) }}><Pil px={52}><span style={{ color: "#8fe3ff" }}>/join </span>evilwardage</Pil></div></Muncul>
      <J t={t} a={K.rune} b={K.setor1 - 0.1} s1="AMBIL RUNE" p1={156} g1={BIRU} y={230} />
      <J t={t} a={K.setor1} b={B(33)} s1="SETOR!" p1={220} g1={EMAS} y={215} />
      <Muncul t={t} a={s("satu", 8)} b={K.tigabelas - 0.1} y={200}><Besar s="1 KONTRAK" px={126} /><Gold t={t} a={K.satu} v={100000} px={170} /></Muncul>
      <Muncul t={t} a={K.tigabelas} b={s("pakai", 2) - 0.1} y={200} getar={10}><Besar s="13 KONTRAK" px={130} />{t > K.juta13 - 0.05 && <Gold t={t} a={K.juta13} v={1300000} px={158} />}</Muncul>
      <Muncul t={t} a={s("pakai", 2)} b={K.juta67 - 0.08} y={240} getar={8}><Tag bg={MERAHP} px={92}>BOOST PENUH</Tag></Muncul>
      <Muncul t={t} a={K.juta67} b={B(34)} y={190} getar={34}><Besar s="6,7 JUTA" px={230} g={EMAS} st={0.13} /><Besar s="GOLD!" px={150} g={HANGAT} /></Muncul>
      <Muncul t={t} a={s("diamondnya")} b={K.supplies - 0.1} y={235} getar={8}><Besar s="CARI DIAMOND" px={138} g={["#ffd0d6", "#e8364a"]} /></Muncul>
      <Muncul t={t} a={K.supplies} b={B(35)} y={175} getar={10}><div style={{ display: "flex", gap: 14, alignItems: "center" }}><Tag bg={MERAHP} px={54}>QUEST</Tag><Pil px={46}><span style={{ color: "#8fe3ff" }}>/join </span>tercessuinotlim</Pil></div><div style={{ marginTop: 8 }}><Besar s="SUPPLIES TO SPIN" px={108} g={EMAS} /></div><div style={ikut(t, s("wheel", 2) - 0.2)}><Besar s="THE WHEEL OF CHANCE" px={86} g={EMAS} /></div></Muncul>
      <J t={t} a={K.voucher} b={K.jualV - 0.1} s1="VOUCHER" p1={160} g1={MERAH} s2="OF NULGATH" p2={124} g2={MERAH} />
      <J t={t} a={K.jualV} b={s("satu", 9) - 0.1} s1="JUAL AJA!" p1={180} g1={EMAS} y={225} />
      <Muncul t={t} a={s("satu", 9)} b={B(36)} y={215} getar={8}><Besar s="1 BIJI" px={120} />{t > K.koinV - 0.05 && <Gold t={t} a={K.koinV} v={250000} px={180} />}</Muncul>
      {/* ---------- Ultra ---------- */}
      <J t={t} a={s("males")} b={s("kerjain") - 0.1} s1="MALES" p1={130} s2="GRINDING?" p2={156} g2={MERAH} a2={s("grinding")} getar={8} />
      <J t={t} a={s("tenang")} b={K.ultra - 0.06} s1="TENANG!" p1={180} g1={EMAS} y={215} getar={8} />
      <J t={t} a={K.ultra} b={B(37)} s1="ULTRA!" p1={260} g1={EMAS} y={170} getar={34} />
      <Muncul t={t} a={s("harian", 2)} b={K.harian[0] - 0.12} y={175} getar={14}><Besar s="4 ULTRA" px={160} g={EMAS} /><Besar s="HARIAN" px={150} g={HANGAT} /></Muncul>
      {["EZRAJAL", "WARDEN", "ENGINEER", "TYNDARIUS"].map((n, i) => <Muncul key={n} t={t} a={K.harian[i]} b={i < 3 ? K.harian[i + 1] - 0.08 : B(38)} y={170} getar={14} dur={0.2}><div style={{ display: "flex", alignItems: "center", gap: 20 }}><div style={{ width: 118, height: 118, borderRadius: 60, background: MERAHP, border: "8px solid #1a1016", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F1, fontSize: 78, color: "#fff", ...garis(10) }}>{i + 1}</div><Besar s={n} px={138} g={EMAS} /></div></Muncul>)}
      <Muncul t={t} a={s("masingmasing")} b={K.sejuta - 0.1} y={185}><Besar s="MASING-MASING" px={104} />{t > K.koinH - 0.05 && <Gold t={t} a={K.koinH} v={250000} px={170} />}</Muncul>
      <Muncul t={t} a={K.sejuta} b={B(39)} y={170} getar={30}><Besar s="1 JUTA" px={230} g={EMAS} st={0.13} /><div style={ikut(t, s("tiap", 5))}><Besar s="TIAP HARI!" px={132} g={HANGAT} /></div></Muncul>
      <Muncul t={t} a={K.minggu} b={s("resetnya") - 0.1} y={195} getar={12}><Besar s="7 ULTRA" px={160} g={EMAS} /><Besar s="MINGGUAN" px={150} g={HANGAT} /></Muncul>
      <Muncul t={t} a={s("resetnya")} b={B(40)} y={215}><Minggu t={t} judul="RESET TIAP JUMAT" g={EMAS} on={(i) => (i === 4 ? pop(t, K.jumatR) : 0)} /></Muncul>
      {([["ULTRA DRAGO", K.drago, 41, "200", 200000], ["ULTRA GRAMIEL", K.gramiel, 45, "750", 750000], ["ULTRA DARKON", K.darkon, 46, "1", 1000000], ["ULTRA SPEAKER", K.speaker, 47, "2", 2000000]] as [string, number, number, string, number][]).map(([n, a, id, w, v]) => <Muncul key={n} t={t} a={a - 0.12} b={B(id)} y={id === 47 ? 1008 : 170} getar={16}><Besar s={n} px={128} g={HANGAT} />{t > s(w) - 0.05 && <Gold t={t} a={s(w)} v={v} px={v > 999999 ? 152 : 180} />}</Muncul>)}
      <J t={t} a={s("dan", 6)} b={s("ultra", 7) - 0.1} s1="RAJANYA..." p1={132} g1={EMAS} y={225} getar={8} />
      {([["ULTRA DAGE", s("ultra", 3), 42, 0], ["ULTRA NULGATH", s("ultra", 4), 43, 1], ["CHAMPION DRAKATH", K.drakath, 44, 2]] as [string, number, number, number][]).map(([n, a, id, i]) => <Muncul key={n} t={t} a={a - 0.06} b={B(id)} y={170} getar={14} dur={0.2}><Besar s={n} px={Math.min(136, 1700 / n.length)} g={HANGAT} />{t > K.limaratus[i] - 0.05 && <Gold t={t} a={K.limaratus[i]} v={500000} px={180} />}</Muncul>)}
      <J t={t} a={K.semua} b={K.duabelas - 0.1} s1="SEMUANYA BERES" p1={120} y={215} getar={8} />
      <Muncul t={t} a={K.duabelas} b={s("pakai", 3) - 0.1} y={165} getar={24}><Besar s="12 JUTA+" px={210} g={EMAS} /><div style={ikut(t, s("seminggu", 2))}><Besar s="SEMINGGU!" px={134} g={HANGAT} /></div></Muncul>
      <Muncul t={t} a={s("pakai", 3)} b={K.enam4 - 0.08} y={235} getar={8}><Tag bg={MERAHP} px={92}>BOOST PENUH</Tag></Muncul>
      <Muncul t={t} a={K.enam4} b={B(48)} y={160} getar={36}><Besar s="64 JUTA" px={246} g={EMAS} st={0.13} /><Besar s="GOLD!" px={150} g={HANGAT} /></Muncul>
      {/* ---------- Awescension ---------- */}
      <J t={t} a={s("ini", 5)} b={K.buka - 0.1} s1="INI DIA" p1={150} s2="QUEST-NYA!" p2={150} g2={EMAS} a2={s("quest", 6)} getar={10} />
      <Muncul t={t} a={K.buka} b={B(49)} y={195} getar={24}><Besar s="AWESCENSION" px={140} g={EMAS} />{t < s("map", 4) - 0.05 && <div style={{ marginTop: 10, ...ikut(t, s("trissa")) }}><Tag bg={UNGU} px={64}>NPC TRISSA</Tag></div>}{t > s("map", 4) - 0.05 && <div style={{ marginTop: 10, ...ikut(t, s("map", 4)) }}><Pil px={60}><span style={{ color: "#8fe3ff" }}>/join </span>museum</Pil></div>}</Muncul>
      <J t={t} a={K.q8} b={s("yang", 8) - 0.1} s1="8 QUEST" p1={190} g1={EMAS} y={175} />
      <Muncul t={t} a={s("yang", 8)} b={s("yang", 9) - 0.1} y={170} getar={8}><Besar s="QUEST KE-7" px={118} />{t > K.q7 - 0.05 && <Besar s="7 JUTA!" px={176} g={EMAS} />}</Muncul>
      <Muncul t={t} a={s("yang", 9)} b={B(50)} y={170} getar={8}><Besar s="YANG TERAKHIR" px={114} />{t > K.q10 - 0.05 && <div style={ikut(t, K.q10)}><Besar s="10 JUTA!" px={190} g={EMAS} /></div>}</Muncul>
      <Muncul t={t} a={s("pakai", 4)} b={K.boost52 - 0.08} y={235} getar={8}><Tag bg={MERAHP} px={92}>BOOST PENUH</Tag></Muncul>
      <Muncul t={t} a={K.boost52} b={B(51)} y={155} getar={38}><Besar s="52 JUTA" px={250} g={EMAS} st={0.13} /><Besar s="GOLD!" px={170} g={HANGAT} /></Muncul>
      <J t={t} a={s("syaratnya")} b={K.lv100 - 0.1} s1="SYARATNYA" p1={136} s2="BERAT!" p2={200} g2={MERAH} a2={K.syarat} getar={12} y={190} />
      <J t={t} a={K.lv100} b={s("punya") - 0.1} s1="LEVEL 100" p1={200} g1={EMAS} y={215} />
      <Muncul t={t} a={s("punya")} b={K.adk - 0.1} y={235}><Besar s="PUNYA ITEM INI" px={130} g={EMAS} /></Muncul>
      <J t={t} a={K.adk} b={K.awe - 0.06} s1="ARCH" p1={130} g1={MERAH} s2="DOOMKNIGHT" p2={138} g2={MERAH} getar={10} />
      <J t={t} a={K.awe} b={K.dra - 0.06} s1="ARMOR" p1={130} g1={EMAS} s2="OF AWE" p2={140} g2={EMAS} getar={10} />
      <J t={t} a={K.dra} b={B(52)} s1="ORIGINAL" p1={124} g1={UNGUG} s2="DRAKATH ARMOR" p2={116} g2={UNGUG} getar={10} />
      <J t={t} a={s("cuma", 3)} b={s("jangan", 2) - 0.1} s1="CUMA BISA" p1={136} s2="SEKALI!" p2={200} g2={MERAH} a2={K.sekali} y={190} />
      <J t={t} a={K.jangan} b={s("sebelum", 2) - 0.08} s1="JANGAN" p1={180} g1={MERAH} s2="DISETOR DULU!" p2={126} a2={s("disetor", 2)} getar={22} y={195} />
      <J t={t} a={s("sebelum", 2)} b={B(53)} s1="BOOST LENGKAP" p1={126} g1={EMAS} s2="DULU!" p2={150} g2={EMAS} a2={K.lengkap} getar={10} />
      {/* ---------- 100 juta ---------- */}
      <J t={t} a={K.mentok - 0.5} b={s("gold", 20) - 0.1} s1="AWAS" p1={150} s2="MENTOK!" p2={210} g2={MERAH} a2={K.mentok} getar={10} y={185} />
      <Muncul t={t} a={s("gold", 20)} b={B(54)} y={185} getar={t > K.max100 ? 0 : 6}><Kotak><Bar judul="GOLD KAMU" v={g52} teks={`${Math.round(g52 * 100)} JUTA`} c={g52 > 0.98 ? BHY : EMAS} lebar={840} /></Kotak><div style={{ marginTop: 18, ...ikut(t, K.max100) }}><Tag bg={MERAHP} px={80}>MAKSIMAL 100 JUTA</Tag></div></Muncul>
      <J t={t} a={s("triknya", 2)} b={s("pas", 3) - 0.1} s1="TRIKNYA!" p1={190} g1={EMAS} y={225} getar={14} />
      <Muncul t={t} a={s("pas", 3)} b={K.setorB - 0.08} y={185} getar={6}><Kotak><Bar judul="GOLD KAMU" v={0.6 + 0.36 * smooth((t - s("pas", 3)) / (K.hampir - s("pas", 3)))} teks="99 JUTA" c={EMAS} lebar={840} /></Kotak><div style={{ marginTop: 18, ...ikut(t, K.hampir) }}><Tag bg="#e0a020" px={72}>HAMPIR 100 JUTA</Tag></div></Muncul>
      <J t={t} a={K.setorB} b={K.tembus - 0.08} s1="BARU SETOR" p1={136} s2="QUEST BESAR!" p2={132} g2={EMAS} a2={s("quest", 7)} getar={12} />
      <Muncul t={t} a={K.tembus} b={B(55)} y={160} getar={38}><Besar s="TEMBUS!" px={236} g={EMAS} st={0.13} /><div style={ikut(t, s("lewat"))}><Besar s="LEWAT BATAS!" px={128} g={HANGAT} /></div></Muncul>
      {/* ---------- penutup ---------- */}
      <Muncul t={t} a={s("pemain", 3)} b={B(56)} y={165} getar={8}><Tag bg={HIJAU} px={76}>PEMAIN GRATIS</Tag><div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 16 }}><Baris t={t} a={K.seven3} s1="SEVEN CIRCLES WAR" c={BIRU[1]} /><Baris t={t} a={K.ultraH} s1="ULTRA HARIAN" c={EMAS[1]} /></div></Muncul>
      <Muncul t={t} a={s("member", 6)} b={B(57)} y={175} getar={10}><Tag bg={UNGU} px={86}>MEMBER</Tag><div style={{ marginTop: 12, ...ikut(t, K.gas) }}><Besar s="LEERY" px={150} g={EMAS} /><Besar s="CONTRACT!" px={150} g={EMAS} /></div></Muncul>
      <Muncul t={t} a={K.follow} b={B(62)} y={150} getar={18}><Img src={staticFile("merek/logo.webp")} style={{ height: 385, ...ikut(t, K.funky) }} /><div style={{ marginTop: 6 }}><Tag bg={MERAHP} px={92}>+ FOLLOW</Tag></div></Muncul>
      <J t={t} a={s("gold", 22)} b={K.komen - 0.12} s1="GOLD KAMU" p1={150} s2="BERAPA?" p2={200} g2={EMAS} a2={K.tanya} getar={8} y={190} />
      {t > K.komen && <div style={{ position: "absolute", left: 0, right: 0, top: 225, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${pop(t, K.komen, 0.24)})` }}><div style={{ background: "#fff", border: "10px solid #1a1016", borderRadius: 54, padding: "26px 54px 30px", position: "relative", boxShadow: "0 12px 0 rgba(20,8,14,.45)" }}><Besar s="KOMENTAR" px={136} g={["#ff8a5a", "#e2281c"]} st={0.1} /><div style={{ position: "absolute", left: 120, bottom: -56, width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "64px solid transparent", borderTop: "56px solid #1a1016" }} /></div></div>}
      <Subtitle t={t} />
    </AbsoluteFill>
  );
};
void lin; void Langkah;
