// Orang Kesebelas, naskah versi 2 — daftar shot. Semua waktu mengikuti nama frasa VO di lines.json,
// jadi kalau VO disusun ulang (tools/build_vo2.py), potongan gambar ikut bergeser sendiri.
import React from "react";
import { Avatar, CAST, type Pose } from "../../engine/Avatar.tsx";
import type { Expr } from "../../engine/face.ts";
import type { Ctx, ShotDef } from "../../engine/Film.tsx";
import { cyl, sphere } from "../../engine/geo.ts";
import { plastic } from "../../engine/mats.ts";
import * as P from "../../engine/poses.ts";
import { MeshPhysicalMaterial } from "three";
import { clamp, easeInOut, easeOut, lerp, pop, type V3 } from "../../engine/util.ts";
import raw from "./lines.json";
import { Bench, Bike, Cake, Card, GlowFace, Markas, Num, PartyTable, Phone, RainFX, School, Street, textMat, Umbrella } from "../kesebelas/props.tsx";
import { PUTIH } from "../kesebelas/storyboard.tsx";

type Name = keyof typeof CAST;
export const LINES = raw.lines;
const line = (id: string) => LINES.find((l) => l.id === id)!;
/** awal frasa, akhir frasa, awal kata ke-i */
export const S = (id: string) => line(id).s;
export const E = (id: string) => line(id).e;
const W = (id: string, i: number) => line(id).words[i].s;
const talkOf = (n: string, T: number) => {
  const l = LINES.find((x) => x.spk === n && T >= x.s && T < x.e);
  return l && l.words.length ? l.m[Math.min(l.m.length - 1, Math.floor((T - l.s) * 15))] : 0;
};
/** Saat lampu padam. */
const PADAM = E("patung");
const k01 = (T: number, a: number, d: number) => clamp((T - a) / d);
const ex = (T: number, first: Expr, ...keys: [number, Expr][]) => keys.reduce((e, [t, x]) => (T >= t ? x : e), first);
const up: [number, number] = [2.75, 0.3];
const NAMES = Object.keys(CAST);

/** Tokoh yang bernapas, mengangguk saat bicara, dan mulutnya mengikuti suara (kecuali `mute`). */
const A: React.FC<{ n: Name; T: number; pos: V3; yaw?: number; e?: Expr; p?: Partial<Pose>; rh?: React.ReactNode; lh?: React.ReactNode; mute?: boolean }> = ({ n, T, pos, yaw = 0, e = "neutral", p = {}, rh, lh, mute }) => {
  const m = mute ? 0 : talkOf(n, T);
  const talking = !mute && LINES.some((l) => l.spk === n && l.words.length > 0 && T >= l.s - 0.05 && T < l.e + 0.05);
  const b = { ...P.idle(T, NAMES.indexOf(n) * 1.3), ...p };
  if (talking) { b.hp += Math.sin(T * 11) * 0.05; b.bob += Math.abs(Math.sin(T * 8)) * 0.05; }
  return <Avatar o={CAST[n]} pos={pos} yaw={yaw} expr={e} pose={b} rh={rh} lh={lh} talk={m} />;
};
const mix = (a: Partial<Pose>, b: Partial<Pose>, k: number) => {
  const z: Pose = { la: [0.04, 0.06], ra: [0.04, 0.06], ll: 0, rl: 0, hy: 0, hp: 0, lean: 0, bob: 0 };
  return P.mixPose({ ...z, ...a }, { ...z, ...b }, k);
};

type Cam = ShotDef["cam"];
const cam = (p0: V3, t0: V3, f0: number, p1: V3 = p0, t1: V3 = t0, f1 = f0, o: Partial<Cam> = {}): Cam => ({ p: [p0, p1], t: [t0, t1], fov: [f0, f1], ...o });
/** Bidikan sedang satu tokoh di x,z: maju pelan. */
const med = (x: number, z: number, y = 3.75, d = 11.5, side = 0): Cam => cam([x + side, y + 0.6, z + d], [x, y, z], 40, [x + side * 0.85, y + 0.5, z + d * 0.92], [x, y, z], 40, { ease: "lin" });

// ── foto bersama ────────────────────────────────────────────────────────────
type Spot = [Name, number, number, Expr, Partial<Pose>?]; // nama, x, baris
const OLD: Spot[] = [
  ["tobel", -2.9, 0, "happy"], ["mon", 0, 0, "wink"], ["uni", 2.9, 0, "smile", { ra: up }],
  ["yaya", -2.9, 1, "smile"], ["godok", 0, 1, "grin"], ["cindy", 3.0, 1, "pout"],
  ["zeke", -2.9, 2, "smug"], ["faw", 0, 2, "happy", { la: up }], ["yin", 2.9, 2, "neutral"],
  ["arjune", -1.6, 3, "neutral"], ["pisang", 2.0, 3, "smile"],
];
const NEW: Spot[] = [
  ["mon", -2.9, 0, "wink", { la: up }], ["pisang", 0, 0, "smile"], ["uni", 2.9, 0, "happy", { ra: up }],
  ["yaya", -2.9, 1, "happy"], ["godok", 0, 1, "grin"], ["cindy", 3.0, 1, "smile"],
  ["zeke", -2.9, 2, "grin"], ["faw", 0, 2, "happy", { la: up }], ["yin", 2.9, 2, "smile"],
  ["arjune", -2.6, 3, "smile"], ["tobel", 0.5, 3, "happy"],
];
const slim = (n: Name) => (CAST[n] as { body?: string }).body === "slim";
const row = (r: number): [number, number] => [r * 2.5, 1.5 - r * 3];
/** `num(i)` = detik munculnya angka ke-i (tak hingga = tidak muncul). */
const Group: React.FC<{ spots: Spot[]; T: number; num: (i: number) => number; hot?: number; hide?: Name[]; still?: boolean }> = ({ spots, T, num, hot, hide = [], still }) => (
  <>
    {spots.map(([n, x, r, e, p], i) => {
      if (hide.includes(n)) return null;
      const [y, z] = row(r);
      const h = slim(n) ? 5.35 : 6.0;
      const k = pop(k01(T, num(i + 1), 0.22));
      return (
        <React.Fragment key={n}>
          <A n={n} T={still ? 1 : T} pos={[x, y, z]} e={e} p={p} mute />
          {T >= num(i + 1) ? <Num n={i + 1} pos={[x + (n === "tobel" ? 0.3 : n === "godok" ? 1.15 : 0), y + h - (n === "godok" ? 0.5 : 0) + (n === "tobel" || n === "cindy" ? 0.45 : 0.1), z + 0.9]} hot={i + 1 === hot} s={0.85 * k} /> : null}
        </React.Fragment>
      );
    })}
  </>
);
const never = () => Infinity;

// ── tiga kenangan: `t` = null berarti foto diam, angka = kenangannya hidup ──
const Birthday: React.FC<{ t: number | null }> = ({ t }) => {
  const a = t ?? 0;
  // kue oleng → ditahan Pisang
  const o = S("kue1"), save = t === null ? 1 : easeOut(k01(t, S("nahan") - o - 0.12, 0.4));
  const tilt = t === null ? -0.36 : lerp(lerp(-0.05, -0.27, easeInOut(k01(t, S("kue2") - o - 0.1, 0.6))) - 0.27 * easeInOut(k01(t, S("jatuh") - o - 0.1, 0.8)) + Math.sin(a * 11) * 0.03, -0.1, save);
  const T = t === null ? 1 : a;
  return (
    <>
      <Markas eve party t={T} />
      <PartyTable pos={[-1.9, 0, 1.7]} />
      <A n="tobel" T={T} pos={[-2.0, 0.3, -0.6]} e={t !== null && save > 0.1 && save < 1 ? "shock" : "happy"} p={{ la: [1.4 + (t === null ? 0 : Math.abs(Math.sin(a * 9)) * 0.5), -0.3], ra: [1.4 + (t === null ? 0 : Math.abs(Math.sin(a * 9)) * 0.5), -0.3] }} mute />
      <A n="faw" T={T} pos={[-3.4, 0.8, -4]} e="happy" p={{ la: up, bob: t === null ? 0 : Math.abs(Math.sin(a * 7)) * 0.25 }} mute />
      <A n="uni" T={T} pos={[0.2, 0.8, -4]} e="happy" p={{ la: up, bob: t === null ? 0 : Math.abs(Math.sin(a * 7 + 1)) * 0.25 }} mute />
      <A n="pisang" T={T} pos={[lerp(2.9, 2.1, save), 0, -0.5]} yaw={-0.15} e="smile" p={{ la: [0.95, -0.1], ra: [0.95, -0.1], hy: 0, lean: 0.12 * (1 - save) }} mute />
      <Cake pos={[1.15, 1.95, 1.6]} rot={[0.05, 0, tilt]} s={0.88} t={T} />
    </>
  );
};
const BikeRide: React.FC<{ t: number | null }> = ({ t }) => {
  const a = t ?? 0, s = Math.sin(a * 8);
  const d = t === null ? 0 : a * 2.6 - 1.5;
  return (
    <>
      <group position={[-d * 0.42, 0, -d * 0.9]}><Street /></group>
      <group rotation={[0, 0.55, 0]}>
        <group rotation={[0, 0, t === null ? 0 : Math.sin(a * 5) * 0.035]}>
          <Bike spin={a * 2.6} />
          <A n="faw" T={1 + a} pos={[0, 1.75, -0.5]} e="grin" p={{ sit: 0.75, la: [1.25, 0.12], ra: [1.25, 0.12], hy: 0.3, bob: 0 }} mute />
        </group>
        <A n="pisang" T={1 + a} pos={[1.1, 0, -3.3]} e="smile" p={{ lean: 0.2, la: [1.0, -0.05], ra: [0.35 + (t === null ? 0 : s * 0.4), 0.15], ll: t === null ? 0.55 : s * 0.7, rl: t === null ? -0.6 : -s * 0.7, hp: 0.15, hy: 0.45, bob: t === null ? 0 : Math.abs(Math.cos(a * 8)) * 0.15 }} mute />
      </group>
    </>
  );
};
const RainWalk: React.FC<{ t: number | null; tadah?: number; reda?: boolean }> = ({ t, tadah = 0, reda }) => {
  const a = t ?? 0, s = t === null ? 1 : Math.sin(a * 5 + 1.5), b = t === null ? 0 : Math.abs(Math.cos(a * 5 + 1.5)) * 0.1;
  return (
    <>
      <group position={[0, 0, t === null ? 0 : -a * 1.6]}><Street wet /></group>
      <A n="yaya" T={1 + a} pos={[-1.1, 0, 0.4]} e="smile" p={{ ll: 0.45 * s, rl: -0.45 * s, la: [-0.4 * s, 0.06], ra: [lerp(0.4 * s, 1.35, tadah), lerp(0.06, 0.12, tadah)], hp: tadah * 0.22, bob: b }} mute />
      <A n="pisang" T={1 + a} pos={[1.9, 0, -1.5]} yaw={-0.1} e="smile" p={{ la: [2.0, 0], ra: [0, 0.1], ll: -0.35 * s, rl: 0.35 * s, bob: b }} mute />
      <Umbrella pos={[0.3, 4.7 + b, 0.1]} rot={[0.05, 0.2, 0.28]} />
      <RainFX t={a + 3} drip={{ c: [-0.45, 6.6, 0.6], r: 2.45 }} keep={(x, y, z) => !(y < 7.4 && Math.hypot(x + 0.7, z - 0.3) < 2.2) && !(reda && z > 0 && Math.abs(x + 1.1 + (z - 0.4) * 0.23) < 2)} />
    </>
  );
};

// ── markas: empat sahabat mengerubungi HP ───────────────────────────────────
const Huddle: React.FC<Ctx & { god?: Expr; ya?: Expr; mo?: Expr; ze?: Expr; look?: number; lamp?: number }> = ({ T, god = "worried", ya = "think", mo = "neutral", ze = "think", look = 0, lamp = 1 }) => (
  <>
    <Markas eve={lamp < 1} lamp={lamp} t={T} />
    <A n="godok" T={T} pos={[-2.2, 0, 0]} yaw={0.55} e={god} p={{ ra: [1.1, -0.2], hp: -0.2 * (1 - look), hy: look * 0.4 }} />
    <A n="yaya" T={T} pos={[2.4, 0, 0.6]} yaw={-0.6} e={ya} p={{ hp: -0.15 * (1 - look), hy: -look * 0.4 }} />
    <A n="mon" T={T} pos={[-0.9, 0.6, -3]} yaw={0.1} e={mo} p={{ hp: -0.1 }} />
    <A n="zeke" T={T} pos={[1.9, 0.3, -3.2]} yaw={-0.25} e={ze} p={{ hp: -0.1 }} />
    <Phone pos={[0.1, 2.9 + Math.sin(T * 2) * 0.03, 1.8]} rot={[-0.45, 0, 0]} s={1.3} />
  </>
);
/** Mon (kiri) dan Zeke (kanan) saling tuduh, Godok di belakang. */
const Tuduh: React.FC<Ctx> = ({ T }) => {
  const m = easeOut(k01(T, S("lah") - 0.02, 0.2)) * (1 - easeOut(k01(T, S("z2"), 0.3)));
  const z = easeOut(k01(T, S("z2") - 0.05, 0.2));
  const kaget = easeOut(k01(T, S("z1") - 0.15, 0.15));
  return (
    <>
      <Markas t={T} />
      <A n="mon" T={T} pos={[-2.2, 0, 0.6]} yaw={0.75} e={ex(T, "neutral", [S("lah"), "smug"], [S("z2") + 0.9, "shock"], [S("les"), "neutral"])} p={mix({}, { ra: [1.35, -0.1], la: [0.25, 0.6] }, m)} />
      <A n="zeke" T={T} pos={[2.2, 0, 0]} yaw={-0.6} e={ex(T, "neutral", [S("z1") - 0.15, "shock"], [S("z2"), "angry"], [E("mon!") + 0.1, "smug"], [S("les"), "shock"])} p={{ ...mix(mix({}, { la: [1.1, -0.75], ra: [0.4, 0.5] }, kaget), { la: [1.35, 0], ra: [0.5, 0.4] }, z), lean: -0.1 * kaget }} />
      <A n="godok" T={T} pos={[-0.1, 0.7, -4.5]} e="worried" p={{ hy: T < S("z1") - 0.1 ? -0.35 : T < S("z2") ? 0.35 : -0.3 }} />
    </>
  );
};
const Diam: React.FC<Ctx> = ({ T }) => {
  const k = easeInOut(k01(T, E("kenal") + 0.1, 0.35)); // saling lirik, lalu semua menatap penonton
  const c = 1 - easeInOut(k01(T, E("kenal") + 0.85, 0.3));
  return (
    <>
      <Markas t={T} />
      <A n="yaya" T={T} pos={[0, 0, 2.6]} e={ex(T, "think", [S("kenal"), "worried"])} p={{ ra: [lerp(2.6, 0.1, easeOut(k01(T, S("jadi0"), 0.4))), 0.1], hy: Math.sin(T * 1.1) * 0.25 * c * (1 - k) }} />
      <A n="godok" T={T} pos={[-2.5, 0, -0.8]} yaw={0.35} e={ex(T, "worried", [E("kenal"), "shock"])} p={{ hy: 0.55 * k * c - 0.3 * (1 - c) }} />
      <A n="zeke" T={T} pos={[2.5, 0, -0.8]} yaw={-0.35} e="nervous" p={{ hy: -0.55 * k * c + 0.3 * (1 - c) }} />
      <A n="mon" T={T} pos={[1.15, 1.5, -5]} e={ex(T, "neutral", [E("kenal"), "shock"])} />
    </>
  );
};
const Tahun: React.FC<Ctx> = ({ T }) => (
  <>
    <Markas t={T} />
    <A n="godok" T={T} pos={[-1.2, 0, 1]} yaw={0.12} e={ex(T, "nervous", [S("nanya"), "worried"], [W("nanya", 9), "sad"])} p={T < S("nanya") ? { la: [0.85, 0.35], ra: [0.1, 0.1] } : { ra: [0.7, 0.55], la: [0.7, 0.55], hy: Math.sin(T * 5) * 0.12 }} />
    <A n="yaya" T={T} pos={[1.9, 0.2, -1.8]} yaw={-0.25} e="worried" p={{ ra: [0.6, -0.3] }} />
    <A n="zeke" T={T} pos={[3.6, 0.4, -4.8]} yaw={-0.3} e="nervous" />
    <A n="mon" T={T} pos={[-3.4, 0.6, -4.2]} yaw={0.3} e="worried" />
  </>
);
const YayaHP: React.FC<Ctx & { e?: Expr; eve?: boolean; lift?: number }> = ({ T, e = "determined", eve, lift = 1 }) => (
  <>
    <Markas eve={eve} t={T} />
    <A n="yaya" T={T} pos={[0, 0, 1]} yaw={0.05} e={e} p={{ la: [1.25 * lift, -0.35], ra: [1.35 * lift + Math.max(0, Math.sin(T * 9)) * 0.12, -0.45], hp: -0.12 }} />
    <Phone pos={[0.05, 2.6 * lift + 0.2, 2.75]} rot={[-0.5, 0, 0]} s={0.95} />
    <A n="zeke" T={T} pos={[2.4, 0.4, -3.5]} yaw={-0.3} e="nervous" p={{ hp: -0.05 }} />
    <A n="godok" T={T} pos={[-2.3, 0.4, -3]} yaw={0.35} e="worried" p={{ hp: -0.05 }} />
  </>
);
/** Zeke dan Godok ketakutan. */
const Takut: React.FC<Ctx> = ({ T }) => {
  const g = Math.sin(T * 42) * 0.025, hug = easeOut(k01(T, S("arwah") - 0.1, 0.3));
  const lamp = T < PADAM + 0.15 ? 1 : [0.25, 0.9, 0.3, 0.7, 0.05][Math.min(4, Math.floor((T - PADAM - 0.15) * 14))];
  return (
    <>
      <Markas eve lamp={lamp} t={T} />
      <A n="zeke" T={T} pos={[lerp(1.0, 0.4, hug) + g, 0, 1.4]} yaw={-0.12} e={ex(T, "nervous", [S("arwah"), "shock"], [S("rajin"), "worried"])} p={T < S("arwah") - 0.1 ? P.armsCrossed() : { la: [1.4, -0.4], ra: [1.6, 0.35], bob: Math.abs(g) }} />
      <A n="godok" T={T} pos={[lerp(-2.6, -1.4, hug) - g, 0, 0.9]} yaw={0.45} e="shock" p={{ la: [1.5, -0.35], ra: [1.0, -0.3] }} />
      <A n="mon" T={T} pos={[2.9, 0.5, -3]} yaw={-0.3} e="shock" p={{ la: [2.2, -0.4], ra: [2.2, -0.4] }} />
      <A n="yaya" T={T} pos={[-3.2, 0.7, -3.6]} yaw={0.3} e="worried" />
    </>
  );
};
const Gelap: React.FC<Ctx> = ({ T }) => {
  const on = k01(T, S("zek") - 0.75, 0.06);
  const turn = easeInOut(k01(T, S("emang") + 0.45, 0.55)); // Zeke menoleh pelan
  const kedip = Math.floor(T * 10) % 23 === 0 ? 0.1 : 1;
  return (
    <>
      <Markas eve lamp={0.2} t={T} />
      <A n="zeke" T={T} pos={[0.5, 0, 1.6]} yaw={-0.2} e={ex(T, "nervous", [S("dehem"), "smug"], [S("emang") + 0.55, "nervous"])} p={{ hy: lerp(-0.2, 0.95, turn), ...(T > S("dehem") - 0.1 && T < S("kenapa") - 0.05 ? { ra: [2.35, -0.55] as [number, number], hp: -0.12 } : {}) }} />
      <A n="godok" T={T} pos={[-2.5, 0, 0]} yaw={0.6} e="shock" p={{ la: [0.9 + Math.sin(T * 40) * 0.03, 0.3], bob: Math.sin(T * 38) * 0.02 }} />
      {on ? <group scale={[1, kedip, 1]} position={[0, 5 * (1 - kedip), 0]}><GlowFace pos={[2.75, 5.0, -1.6]} yaw={-0.1} s={1.35} /></group> : null}
    </>
  );
};
const Mama: React.FC<Ctx> = ({ T }) => {
  const a = T - S("kaget");
  const j = Math.sin(clamp(a / 0.95) * Math.PI) * 1.5 + 1.6 * clamp(a / 0.12); // melompat ke punggung Godok
  const f = Math.sin(T * 30) * 0.2;
  const fly = Math.min(a / 1.2, 1.53), jatuh = fly >= 1.53; // HP terlempar, lalu tergeletak di lantai
  return (
    <>
      <Markas eve lamp={a < 0.06 ? 0.2 : 0.75} t={T} />
      <A n="godok" T={T} pos={[-1.4 + Math.sin(T * 9) * 0.15, 0, 0.8]} yaw={0.15} e={a < 0.4 ? "shock" : "dazed"} p={{ lean: 0.12, la: [0.7 + f, 0.8], ra: [0.7 - f, 0.6], ll: 0.3 + f, rl: -0.3 - f }} />
      <A n="zeke" T={T} pos={[-0.7 + Math.sin(T * 9) * 0.15, Math.max(0, j), -0.7]} yaw={0.05} e="shock" p={{ la: [2.6 + f, 0.5], ra: [2.6 - f, 0.6], ll: 1.1 + f, rl: 0.7 - f }} />
      <A n="pisang" T={T} pos={[2.9, 0, -2.6]} yaw={-0.3} e="smile" />
      <Phone pos={[2.0 + fly * 0.75, 3.2 + Math.sin(fly * Math.PI * 0.8) * 4.6, 1.0]} rot={jatuh ? [-Math.PI / 2, 0, 0.5] : [a * 5, -0.3, 0.6 + a * 4]} s={1} />
    </>
  );
};
const Engah: React.FC<Ctx> = ({ T }) => {
  const h = Math.abs(Math.sin(T * 7));
  const wave = easeOut(k01(T, S("engah") + 0.15, 0.3));
  return (
    <>
      <Markas eve t={T} />
      <A n="zeke" T={T} pos={[-1.9, 0, -0.9]} yaw={0.4} e="nervous" p={{ lean: 0.1 + h * 0.08, la: [1.3, -0.3], ra: [1.3, -0.3], bob: h * 0.06 }} />
      <A n="godok" T={T} pos={[-3.0, 0, 1.1]} yaw={0.7} e="nervous" p={{ lean: 0.08 + h * 0.06, la: [0.5, 0.2], ra: [0.5, 0.2] }} />
      <A n="pisang" T={T} pos={[1.9, 0, 0]} yaw={-0.3} e="smile" p={{ la: [2.6 * wave, 0.25 + Math.sin(T * 10) * 0.2 * wave] }} />
    </>
  );
};
const Sodor: React.FC<Ctx> = ({ T }) => {
  const k = easeOut(k01(T, S("zoom") - 0.55, 0.35));
  return (
    <>
      <Markas eve t={T} />
      <A n="pisang" T={T} pos={[1.7, 0, -0.6]} yaw={-0.15} e="smile" p={{ la: [1.15 * k, -0.1], hy: -0.2 }} />
      <Phone pos={[lerp(1.0, 0.4, k), lerp(2.2, 3.0, k), 1.9]} rot={[-0.2, -0.05, 0.05]} s={1.15} />
      <A n="yaya" T={T} pos={[-2.3, 0, 0.9]} yaw={0.8} e={ex(T, "shock", [S("zoom"), "think"], [S("utuh"), "smile"])} p={{ ra: [lerp(0.2, 0.9, k), 0], la: [0.3, 0.2] }} />
      <A n="zeke" T={T} pos={[-1.6, 0.6, -4.6]} yaw={0.3} e="nervous" />
    </>
  );
};
/** Yaya mendekat ke Pisang, malu-malu. */
const Haru: React.FC<Ctx> = ({ T }) => (
  <>
    <Markas eve t={T} />
    <A n="yaya" T={T} pos={[-1.7, 0, 0.8]} yaw={0.35} e={ex(T, "worried", [S("terus"), "sad"])} p={{ la: [0.9, -0.45], ra: [0.9, -0.45], hp: -0.08 }} />
    <A n="pisang" T={T} pos={[1.9, 0, -0.4]} yaw={-0.35} e="smile" p={{ hy: -0.15 }} />
    <A n="mon" T={T} pos={[0, 1.0, -4.6]} e="worried" />
  </>
);
/** Godok berhadapan dengan Pisang; Zeke, Yaya, dan Mon di belakang. */
const Tanya: React.FC<Ctx> = ({ T }) => {
  const pt = easeInOut(k01(T, S("kamu") - 0.5, 0.45)) * (1 - easeOut(k01(T, S("jadi") - 1, 0.1)));
  const salam = easeOut(k01(T, S("bener") + 0.3, 0.4));
  const malu = T > S("salah") + 0.5 && T < S("dan");
  const tuding = easeOut(k01(T, S("salah") - 0.05, 0.15)) * (1 - easeOut(k01(T, S("iya"), 0.4)));
  return (
    <>
      <Markas eve t={T} />
      <A n="godok" T={T} pos={[-2.1, 0, 0.4]} yaw={0.55} e={ex(T, "worried", [S("kamu"), "shock"], [S("jadi") - 1.2, "nervous"], [S("iya"), "smile"], [S("nama"), "grin"], [E("nama"), "smile"])} p={malu ? { ra: [2.7 + Math.sin(T * 12) * 0.08, -0.15], la: [0.1, 0.1], hp: -0.08 } : mix(T < S("kamu") ? { ra: [0.8, 0.1] } : {}, { ra: [1.15, -0.05] }, salam)} />
      <A n="pisang" T={T} pos={[2.1, 0, 0.4]} yaw={-0.5} e="smile" p={{ ...mix(mix({}, { la: [1.5, -0.05] }, pt), { ra: [1.15, -0.1] }, easeOut(k01(T, S("nama") + 0.1, 0.4))), hy: T > S("jadi") && T < S("iya") ? -0.35 : -0.05 }} />
      <A n="zeke" T={T} pos={[0, 0.9, -4.2]} e={ex(T, "nervous", [S("jadi") - 1.2, "think"], [S("salah"), "shock"], [S("bener"), "smile"])} p={{ ...mix({}, { ra: [1.5, 0.25], la: [0.5, 0.5] }, tuding), hy: tuding * -0.3 }} />
      <A n="yaya" T={T} pos={[3.3, 1.1, -5]} yaw={-0.2} e={ex(T, "worried", [S("bener"), "smile"])} />
      <A n="mon" T={T} pos={[-3.2, 1.1, -5]} yaw={0.2} e={ex(T, "think", [S("bener"), "happy"])} />
    </>
  );
};
const Zek: React.FC<Ctx> = ({ T }) => {
  const t = easeOut(k01(T, S("salah") - 0.05, 0.15));
  return (
    <>
      <Markas eve t={T} />
      <A n="zeke" T={T} pos={[0.5, 0, 1]} yaw={-0.15} e={ex(T, "think", [S("salah"), "angry"], [E("salah"), "shock"])} p={{ ...mix(P.armsCrossed(), { ra: [1.5, 0.3], la: [0.5, 0.55] }, t), hy: -0.25 * t }} />
      <A n="yaya" T={T} pos={[3.0, 0.8, -3.6]} yaw={-0.25} e={ex(T, "think", [S("salah"), "shock"])} />
      <A n="mon" T={T} pos={[-2.2, 0.8, -3.8]} yaw={0.25} e={ex(T, "neutral", [S("salah"), "shock"])} />
    </>
  );
};
const Kocak: React.FC<Ctx> = ({ T }) => {
  const h = E("mateng") + 0.45, tawa = T > h;
  const l = P.laugh(T);
  return (
    <>
      <Markas eve t={T} />
      <A n="pisang" T={T} pos={[1.2, 0, 1]} yaw={-0.1} e={ex(T, "smile", [S("kuning") + 0.3, "neutral"], [h + 0.5, "smile"])} p={{ la: [0.6 * k01(T, S("mateng"), 0.2), 0.07 + 0.18 * k01(T, S("mateng"), 0.2)], ra: [0.6 * k01(T, S("mateng"), 0.2), 0.07 + 0.18 * k01(T, S("mateng"), 0.2)], hp: T > S("kuning") + 0.6 && T < S("mateng") + 0.3 ? -0.25 : 0 }} />
      <A n="mon" T={T} pos={[-2.3, 0, 0.8]} yaw={0.6} e={ex(T, "think", [E("kuning") + 0.2, "neutral"], [h, "happy"])} p={tawa ? l : { ra: [2.2, -0.5], hy: Math.sin(T * 2.2) * 0.15, lean: 0.06 }} />
      <A n="godok" T={T} pos={[-1.6, 1, -4.6]} yaw={0.2} e={ex(T, "smile", [S("kuning"), "shock"], [h, "happy"])} p={tawa ? P.laugh(T + 0.4) : {}} />
      <A n="yaya" T={T} pos={[3.3, 1.2, -4.8]} yaw={-0.2} e={ex(T, "smile", [S("kuning"), "shock"], [h, "happy"])} p={tawa ? P.laugh(T + 0.9) : {}} />
      <A n="zeke" T={T} pos={[0.8, 1.4, -7]} e={ex(T, "smile", [S("kuning"), "shock"], [h, "grin"])} p={tawa ? P.laugh(T + 1.3) : {}} />
    </>
  );
};
// ── kilas balik hari pertama sekolah ────────────────────────────────────────
const Woi: React.FC<Ctx> = ({ T }) => {
  const w = easeOut(k01(T, S("woi") - 0.15, 0.2));
  const tunjuk = easeInOut(k01(T, E("duduk") + 0.15, 0.35));
  return (
    <>
      <School t={T} />
      <A n="godok" T={T} pos={[-1.9, 0, 4.2]} yaw={2.75} e="grin" p={{ la: [3.0 * w, 0.05 + Math.sin(T * 13) * 0.25 * w], ra: [0.2, 0.2], bob: Math.abs(Math.sin(T * 7)) * 0.15 * w }} />
      <Bench pos={[2.7, 0, -4]} yaw={-0.2} />
      <A n="pisang" T={T} pos={[2.7, 0.15, -3.8]} yaw={-0.25} e={ex(T, "neutral", [E("woi"), "shock"], [E("duduk") + 0.1, "smile"])} p={{ sit: 1, ra: [lerp(0.6, 1.05, tunjuk), -0.55 * tunjuk], la: [0.6, 0], hy: T < E("woi") ? 0.7 : -0.1, hp: T < E("woi") ? -0.2 : 0 }} />
    </>
  );
};
const Panggil: React.FC<Ctx> = ({ T }) => (
  <>
    <School t={T} />
    <A n="godok" T={T} pos={[0, 0, 5]} yaw={0.08} e="grin" p={{ la: up, ra: [2.95, 0.05 + Math.sin(T * 13) * 0.25], bob: Math.abs(Math.sin(T * 7)) * 0.2 }} mute />
  </>
);
const Belakang: React.FC<Ctx> = ({ T }) => (
  <>
    <School t={T} />
    <A n="pisang" T={T} pos={[-1.5, 0, -1.2]} yaw={0.05} e="smile" p={{ ra: [0.9 + 0.7 * easeOut(k01(T, S("tapi") - 0.2, 0.4)), -0.55], la: [0.2, 0.2] }} mute />
    <Bench pos={[0.6, 0, -4]} yaw={-0.1} />
    <A n="zeke" T={T} pos={[2.5, 0, -6.6]} yaw={-0.15} e={ex(T, "smile", [S("pas") + 0.3, "worried"])} p={{ la: [2.75, 0.25 + Math.sin(T * 9) * 0.25] }} mute />
  </>
);
// ── foto akhir ──────────────────────────────────────────────────────────────
const Baris: React.FC<Ctx> = ({ T }) => {
  const j = k01(T, S("depan") + 0.15, 0.6); // Pisang turun ke barisan depan
  const m = 1 - easeInOut(k01(T, E("depan"), 0.35));
  return (
    <>
      <School risers t={T} />
      <Group spots={NEW} T={T} num={never} hide={["mon", "pisang"]} />
      <A n="mon" T={T} pos={[lerp(-2.9, -2.6, m), 0, lerp(1.5, 6.5, m)]} yaw={T < S("depan") ? 2.7 : lerp(0, 2.4, m)} e={m > 0.5 ? "grin" : "wink"} p={m > 0.3 ? { la: [2.5 + Math.sin(T * 10) * 0.3, 0.5], ra: [2.5 - Math.sin(T * 10) * 0.3, 0.5] } : { la: up }} />
      <A n="pisang" T={T} pos={[lerp(5.8, 0, easeInOut(j)), Math.sin(j * Math.PI) * 0.7, lerp(2.2, 1.5, j)]} yaw={lerp(-0.7, 0, j)} e="smile" p={j > 0 && j < 1 ? { ll: Math.sin(T * 14) * 0.6, rl: -Math.sin(T * 14) * 0.6 } : {}} />
    </>
  );
};
/** Foto baru: diam membeku setelah jepretan; orang kedua belas muncul begitu saja. */
const FotoBaru: React.FC<Ctx & { num?: (i: number) => number; dua?: number }> = ({ T, num = never, dua = Infinity }) => (
  <>
    <School risers t={1} />
    <Group spots={NEW} T={T} num={num} still />
    <Avatar o={PUTIH} pos={[3.3, 7.5, -7.7]} pose={{ ...P.idle(1), ra: [2.8, 0.35] }} expr="smile" />
    {T >= dua ? <Num n={12} hot pos={[3.3, 13.9, -6.6]} s={pop(k01(T, dua, 0.22))} /> : null}
  </>
);

// ── tiga tahun ikut: makan bareng, patungan, foto ───────────────────────────
const Makan: React.FC<Ctx> = ({ T }) => {
  const y = (k: number): [number, number] => [1.2 + Math.max(0, Math.sin(T * 7 + k * 1.9)) * 0.75, -0.42];
  return (
    <>
      <Markas t={T} />
      <PartyTable pos={[0.2, 0, 2.0]} />
      {[[1.45, 0.7], [0.15, 0.95]].map(([x, z]) => <group key={x} position={[x + 0.2, 1.96, z + 1.4]}><mesh geometry={cyl(0.46, 0.3, 0.26, 26)} material={plastic("#ffffff", 0.2)} position={[0, 0.12, 0]} castShadow receiveShadow /><mesh geometry={sphere(0.4, 18, 10)} material={plastic("#fff4d8", 0.8)} position={[0, 0.2, 0]} scale={[1, 0.55, 1]} castShadow /><mesh geometry={sphere(0.13, 12, 9)} material={plastic("#e3703a", 0.4)} position={[0.12, 0.42, 0.1]} castShadow /></group>)}
      <A n="godok" T={T} pos={[-1.95, 0.2, -0.4]} yaw={0.15} e="grin" p={{ ra: y(0), la: [0.35, -0.05] }} mute />
      <A n="faw" T={T} pos={[0.35, 0.3, -0.7]} e="happy" p={{ ra: [0.75 + Math.sin(T * 7) * 0.2, -0.3], la: [0.5, -0.1] }} mute />
      <A n="pisang" T={T} pos={[2.65, 0.2, -0.4]} yaw={-0.2} e="smile" p={{ la: y(2), ra: [0.35, -0.05] }} mute />
      <A n="zeke" T={T} pos={[-2.9, 1.0, -4]} yaw={0.25} e="smug" mute />
    </>
  );
};
const KACA = new MeshPhysicalMaterial({ color: "#e8f6fc", transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false });
/** Toples patungan: koin dijatuhkan bergantian, yang terakhir dari Pisang. */
const Patungan: React.FC<Ctx> = ({ T }) => {
  const a = T - S("patungan");
  const m = plastic("#ffc928", 0.28);
  const jatuh = k01(a, 0.25, 0.22);
  return (
    <>
      <Markas t={T} />
      <PartyTable pos={[0, 0, 2.0]} />
      <group position={[0.4, 1.96, 2.7]}>
        <mesh geometry={cyl(0.78, 0.74, 1.5, 32)} material={KACA} position={[0, 0.76, 0]} />
        <mesh geometry={cyl(0.82, 0.82, 0.1, 32)} material={plastic("#e3404a", 0.4)} position={[0, 0.05, 0]} />
        {Array.from({ length: 26 }, (_, i) => <mesh key={i} geometry={cyl(0.2, 0.2, 0.05, 18)} material={m} position={[Math.sin(i * 2.4) * 0.45, 0.14 + Math.floor(i / 5) * 0.09, Math.cos(i * 2.4) * 0.45]} rotation={[Math.sin(i * 3) * 0.16, i, Math.cos(i * 5) * 0.16]} castShadow />)}
        <Card m={textMat("patungan", 512, 170, "#fffdf2", [{ t: "PATUNGAN", size: 84, color: "#1b1206", y: 90 }], { border: "#e3404a" })} w={1.3} h={0.43} pos={[0, 1.12, 0.8]} />
        {jatuh < 1 ? <mesh geometry={cyl(0.22, 0.22, 0.05, 20)} material={m} position={[0.15, lerp(2.35, 0.6, jatuh * jatuh), 0]} rotation={[1.2 + a * 9, 0, 0.4]} castShadow /> : null}
      </group>
      <A n="pisang" T={T} pos={[1.5, 0.2, -0.3]} yaw={-0.25} e="smile" p={{ ra: [1.75, -0.12], la: [0.3, 0.1], hp: -0.12 }} mute />
      <A n="mon" T={T} pos={[-1.6, 0.4, -0.9]} yaw={0.35} e="happy" p={{ la: [1.0, -0.25], hp: -0.1 }} mute />
    </>
  );
};
/** Foto-foto lain: swafoto di depan sekolah, di jalan, dan di markas; Pisang selalu ada di belakang. */
const Swafoto: React.FC<{ di: "jalan" | "markas" | "sekolah" }> = ({ di }) => {
  const q: Record<string, Spot[]> = {
    jalan: [["faw", -2.3, 0, "grin", { la: up }], ["uni", 0, 0, "wink"], ["cindy", 2.3, 0, "pout"], ["arjune", -1.2, 1, "neutral"], ["pisang", 1.6, 1, "smile"]],
    markas: [["godok", -2.4, 0, "grin"], ["yaya", 0.1, 0, "happy", { ra: up }], ["zeke", 2.6, 0, "smug"], ["mon", -1.2, 1, "wink", { la: up }], ["pisang", 1.5, 1, "smile"]],
    sekolah: [["godok", -1.9, 0, "grin", { la: [1.6, 0.35] }], ["tobel", 0.8, 0, "happy"], ["zeke", -0.7, 1, "smug"], ["pisang", 2.2, 1, "smile"]],
  };
  return (
    <>
      {di === "jalan" ? <Street /> : di === "markas" ? <Markas /> : <School />}
      {q[di].map(([n, x, b, e, p]) => <A key={n} n={n} T={1} pos={[x, b * 0.9, 1 - b * 2.4]} e={e} p={p} mute />)}
    </>
  );
};
const kaget = (n: Name, x: number): React.FC<Ctx> => function Kaget({ T }) {
  return <><Markas eve t={T} /><A n={n} T={T} pos={[x, 0, 1]} yaw={-0.05} e="shock" p={{ la: [2.45, 0.02], ra: [2.45, 0.02], lean: -0.08 }} /></>;
};
const GodokKaget = kaget("godok", 0), YayaKaget = kaget("yaya", 0);
/** Yaya mengejar dua penakut itu. */
const Cegah: React.FC<Ctx> = ({ T }) => (
  <>
    <Markas eve t={T} />
    <A n="yaya" T={T} pos={[0.2, 0, 1]} yaw={-0.25} e={ex(T, "shock", [W("lari", 1), "determined"])} p={{ ra: [1.55, 0.12], la: [0.5, 0.45], lean: 0.12, bob: Math.abs(Math.sin(T * 10)) * 0.12 }} />
    <A n="mon" T={T} pos={[-2.5, 0.5, -3.6]} yaw={0.25} e="shock" p={{ hy: -0.4 }} />
  </>
);
/** "Kami semua sibuk ketawa": Godok, Zeke, dan Mon terpingkal di pinggir jalan. */
const Ketawa: React.FC<Ctx> = ({ T }) => (
  <>
    <Street />
    <A n="godok" T={T} pos={[-2.0, 0, 0.6]} yaw={0.45} e="happy" p={{ ...P.laugh(T), ra: [1.45, -0.05] }} mute />
    <A n="zeke" T={T} pos={[0.5, 0, -0.6]} yaw={0.35} e="grin" p={P.laugh(T + 0.5)} mute />
    <A n="mon" T={T} pos={[2.6, 0, 0.9]} yaw={0.2} e="happy" p={P.laugh(T + 1.1)} mute />
  </>
);
/** Godok memeriksa foto baru di HP. */
const CekLagi: React.FC<Ctx> = ({ T }) => (
  <>
    <Markas t={T} />
    <A n="godok" T={T} pos={[-0.2, 0, 1]} e={ex(T, "smile", [W("jadi2", 2), "think"], [E("jadi2"), "worried"])} p={{ la: [1.25, -0.35], ra: [1.3, -0.4], hp: -0.14 }} />
    <Phone pos={[-0.15, 2.85, 2.8]} rot={[-0.5, 0, 0]} s={0.95} />
    <A n="yaya" T={T} pos={[2.6, 0.5, -3.5]} yaw={-0.3} e="think" />
    <A n="pisang" T={T} pos={[-2.9, 0.5, -3.8]} yaw={0.3} e={ex(T, "smile", [E("jadi2"), "shock"])} />
  </>
);

// ── daftar shot ─────────────────────────────────────────────────────────────
type Def = Omit<ShotDef, "set"> & { set?: string };
const SEBELAS = W("g3", 3), BELAS = W("belas", 2);
const hitung = (a: number, d: number) => (i: number) => a + (i - 1) * d;
const zoomBalik = (from: Cam, to: Cam): Cam => ({ p: [from.p[0], to.p[0]], t: [from.t[0], to.t[0]], fov: [from.fov[0], to.fov[0]], roll: 0, ease: "out" });
const kueZ = cam([2.9, 5.0, 8.6], [2.05, 4.5, -0.5], 23), kueU = cam([0, 5.2, 17], [0, 3.8, 0], 41);
const sepZ = cam([6.9, 5.3, 0.6], [-0.45, 4.6, -3.0], 23), sepU = cam([11.5, 5.2, 5.4], [-0.5, 3.0, -0.6], 44);
const hujZ = cam([1.4, 4.7, 6.6], [1.85, 4.55, -1.5], 23), hujU = cam([0.2, 3.9, 17], [0.3, 4.1, -0.5], 40);
/** jeda antara foto muncul dan mulai "hidup" */
const hidup = (T: number, at: number) => Math.max(0, T - at);
const KUE = E("utuh") + 0.2, SEP = E("nahan") + 0.25, HUJ = S("itu") - 0.12, KILAS = E("kamu") + 0.4, PULANG = E("pas") + 0.3;
const MKN = W("tiga", 3) - 0.06, PTG = S("patungan") - 0.08, FTO = S("foto") - 0.08, NNY = S("nanya") - 0.14;
const FOTO1 = S("tiap") - 0.06, FOTO2 = W("tiap", 2) - 0.02;
/** Rentang waktu foto yang di-zoom / utuh, untuk bingkai galeri HP ("" = bingkai tanpa tanda). */
export const FOTO: { a: number; b: number; z: string }[] = [
  { a: FOTO1, b: S("g3") - 0.05, z: "" }, { a: FTO, b: NNY, z: "" },
  { a: S("ultah") - 0.12, b: S("kaget1") - 0.06, z: "1x" }, { a: S("ada1") - 0.08, b: S("hujan") - 0.12, z: "8x" },
  { a: S("hujan") - 0.12, b: S("ada2") - 0.08, z: "1x" }, { a: S("ada2") - 0.08, b: S("senyum") - 0.08, z: "8x" }, { a: S("senyum") - 0.08, b: S("gasp") - 0.1, z: "16x" },
  { a: S("sepeda") - 0.08, b: S("ada3") - 0.12, z: "1x" }, { a: S("belakang") - 0.08, b: S("fix") - 0.25, z: "8x" },
];
export const JEPRET = E("ti") + 0.12;

const D: Def[] = [
  // 1. pembuka: angka muncul satu per satu, lalu foto-foto lain
  { at: 0, cam: cam([0, 8.4, 27], [0, 5.0, -2], 41, [0, 8.6, 25.4], [0, 5.2, -2], 41, { ease: "lin" }), render: ({ T }) => <><School risers t={T} /><Group spots={OLD} T={T} num={(i) => (i > 10 ? Infinity : 0.02 + i * 0.14)} /></> },
  { at: S("tapi0") - 0.08, look: "interior", cam: med(-0.2, 1, 3.7, 11), render: ({ T }) => <><Markas t={T} /><A n="godok" T={T} pos={[-0.2, 0, 1]} e="think" p={{ ra: [1.2, 0.35], la: [1.2, 0.35], bob: 0 }} /><A n="yaya" T={T} pos={[2.6, 0.5, -3.5]} yaw={-0.3} e="think" /><A n="zeke" T={T} pos={[-2.9, 0.5, -3.8]} yaw={0.3} e="think" /></> },
  { at: FOTO1, shake: 0.2, cam: cam([0, 5.0, 16.5], [0, 3.6, 0], 40, [0, 5.0, 15.6], [0, 3.6, 0], 40, { roll: -0.03, ease: "lin" }), render: () => <Swafoto di="jalan" /> },
  { at: FOTO2, look: "interior", shake: 0.2, cam: cam([0.2, 5.0, 16.5], [0.1, 3.6, 0], 40, [0.2, 5.0, 15.6], [0.1, 3.6, 0], 40, { roll: 0.03, ease: "lin" }), render: () => <Swafoto di="markas" /> },
  { at: S("g3") - 0.05, cam: cam([0, 8.6, 26], [0, 5.1, -2], 41, [0.3, 9.0, 24.4], [0.4, 5.6, -3], 41), punch: [{ at: SEBELAS, amt: 0.07 }], render: ({ T }) => <><School risers t={T} /><Group spots={OLD} T={T} num={(i) => (i > 10 ? SEBELAS : 0)} hot={11} /></> },
  { at: E("g3") + 0.05, cam: cam([1.7, 11.6, 6], [1.7, 11.7, -7], 38, [1.7, 11.7, 4.6], [1.85, 11.9, -7], 38, { ease: "lin" }), render: ({ T }) => <><School risers t={T} /><Group spots={OLD} T={T} num={(i) => (i === 11 ? 0 : Infinity)} hot={11} /></> },
  // 2. siapa dia
  { at: S("siapa") - 0.25, look: "interior", cam: cam([0, 7.4, 16.5], [0, 3.7, 0], 42, [0, 7.0, 15.2], [0, 3.7, 0], 42), render: (c) => <Huddle {...c} /> },
  { at: S("sih") - 0.08, look: "interior", cam: med(-1.7, 0.4, 3.7, 11, 1.4), render: (c) => <Huddle {...c} god="think" look={easeInOut(k01(c.T, S("sih") + 0.1, 0.4))} /> },
  { at: S("lah") - 0.1, look: "interior", cam: cam([0.2, 4.8, 17], [0, 3.6, 0], 41, [0, 4.8, 16], [0, 3.6, 0], 41, { ease: "lin" }), render: (c) => <Tuduh {...c} /> },
  { at: S("z1") - 0.12, look: "interior", cam: med(2.0, 0, 3.7, 11, -1.2), punch: [{ at: W("z1", 2), amt: 0.08 }], render: (c) => <Tuduh {...c} /> },
  { at: S("z2") - 0.04, look: "interior", cam: cam([-0.5, 4.8, 16.5], [0, 3.6, 0], 41, [0, 4.8, 15.4], [0, 3.6, 0], 41), punch: [{ at: S("mon!"), amt: 0.08 }], render: (c) => <Tuduh {...c} /> },
  { at: S("aku") - 0.14, look: "interior", cam: med(-1.9, 0.6, 3.2, 11, 1.2), render: (c) => <Tuduh {...c} /> },
  { at: S("tunggu") - 0.2, look: "interior", cam: med(0, 2.6, 3.3, 11.5), render: (c) => <Diam {...c} /> },
  { at: S("kenal") - 0.06, look: "interior", cam: cam([0, 4.4, 18.5], [0, 3.8, 0], 41, [0, 4.4, 16.6], [0, 3.8, 0], 41, { ease: "lin" }), shake: 0.4, render: (c) => <Diam {...c} /> },
  { at: S("tiga") - 0.15, look: "interior", cam: cam([0.2, 4.6, 13.6], [-0.7, 3.7, 0], 40, [0, 4.5, 13], [-0.8, 3.7, 0], 40), render: (c) => <Tahun {...c} /> },
  { at: MKN, look: "interior", cam: cam([0.6, 6.6, 15.4], [0.2, 2.6, 0], 40, [0.4, 6.4, 14.4], [0.2, 2.6, 0], 40, { ease: "lin" }), render: (c) => <Makan {...c} /> },
  { at: PTG, look: "interior", cam: cam([0.2, 4.6, 13.8], [0.5, 2.75, 1], 39, [0.3, 4.4, 12.8], [0.5, 2.75, 1], 39, { ease: "lin" }), render: (c) => <Patungan {...c} /> },
  { at: FTO, shake: 0.2, cam: cam([0, 4.9, 14.6], [0.1, 3.7, 0], 40, [0, 4.9, 13.8], [0.1, 3.7, 0], 40, { roll: -0.04, ease: "lin" }), render: () => <Swafoto di="sekolah" /> },
  { at: NNY, look: "interior", cam: cam([1.4, 4.4, 14.2], [0.8, 3.6, -1.5], 41, [2.0, 4.4, 13.6], [1.3, 3.6, -1.5], 41, { ease: "lin" }), render: (c) => <Tahun {...c} /> },
  { at: W("nanya", 7) - 0.04, look: "interior", cam: med(-1.2, 1, 3.7, 11, -0.9), punch: [{ at: W("nanya", 9), amt: 0.07 }], render: (c) => <Tahun {...c} /> },
  // 3. foto di-zoom satu per satu
  { at: S("cek") - 0.2, look: "interior", cam: med(0.1, 1, 3.4, 12), render: (c) => <YayaHP {...c} /> },
  { at: S("ultah") - 0.12, look: "interior", shake: 0.2, cam: cam([-2.6, 4.9, 12], [-1.9, 3.7, -0.6], 36, [-2.5, 4.9, 11.4], [-1.9, 3.7, -0.6], 36), render: () => <Birthday t={null} /> },
  { at: S("kaget1") - 0.06, look: "interior", cam: cam([0.2, 4.9, 8.8], [0, 4.3, 1], 40, [0.1, 4.9, 8.2], [0, 4.3, 1], 38, { ease: "out" }), render: (c) => <GodokKaget {...c} /> },
  { at: S("ada1") - 0.08, look: "interior", exposure: 0.62, shake: 0.3, cam: cam([2.6, 5.0, 11], [2.0, 4.4, -0.5], 26, [2.9, 5.0, 8.6], [2.05, 4.5, -0.5], 22, { ease: "out", roll: 0.06 }), render: () => <Birthday t={null} /> },
  { at: S("hujan") - 0.12, look: "rain", shake: 0.2, cam: cam([-2.4, 4.0, 11.5], [-1.5, 3.4, 0.4], 34, [-2.3, 4.0, 11], [-1.5, 3.4, 0.4], 34), render: () => <RainWalk t={null} /> },
  { at: S("ada2") - 0.08, look: "rain", exposure: 0.7, shake: 0.3, cam: cam([1.2, 4.6, 8.6], [1.8, 4.5, -1.5], 28, [1.3, 4.7, 7.6], [1.83, 4.52, -1.5], 26, { ease: "out", roll: -0.05 }), render: () => <RainWalk t={null} /> },
  { at: S("senyum") - 0.08, look: "rain", exposure: 0.66, shake: 0.3, punch: [{ at: S("lagi"), amt: 0.16 }], cam: cam([1.5, 4.6, 5.6], [1.87, 4.5, -1.5], 23, [1.6, 4.6, 4.9], [1.88, 4.5, -1.5], 22, { ease: "out", roll: 0.06 }), render: () => <RainWalk t={null} /> },
  { at: S("gasp") - 0.1, look: "interior", cam: cam([0.2, 4.4, 9.0], [0, 3.8, 1], 40, [0.1, 4.4, 8.4], [0, 3.8, 1], 38, { ease: "out" }), render: (c) => <YayaKaget {...c} /> },
  { at: S("sepeda") - 0.08, shake: 0.2, cam: cam([7.6, 5.2, 8.5], [0.4, 4.0, 0.3], 34, [7.3, 5.2, 8.2], [0.4, 4.0, 0.3], 34), render: () => <BikeRide t={null} /> },
  { at: S("ada3") - 0.12, look: "interior", cam: cam([0.6, 4.9, 10.2], [0.4, 4.3, 1], 40, [0.5, 4.9, 9.4], [0.4, 4.3, 1], 38, { ease: "out" }), render: ({ T }) => <><Markas eve t={T} /><A n="zeke" T={T} pos={[0.4, 0, 1]} yaw={-0.05} e="shock" p={{ la: [2.45, 0.02], ra: [2.45, 0.02], lean: -0.08 }} /></> },
  { at: S("belakang") - 0.08, exposure: 0.8, shake: 0.4, punch: [{ at: S("belakang") + 0.35, amt: 0.14 }], cam: cam([8.0, 5.4, 1.4], [-0.4, 4.6, -3.0], 25, [6.9, 5.3, 0.6], [-0.45, 4.6, -3.0], 23, { ease: "out", roll: 0.05 }), render: () => <BikeRide t={null} /> },
  { at: S("fix") - 0.25, look: "interior", cam: med(0.6, 1.4, 3.8, 10.5), render: (c) => <Takut {...c} /> },
  { at: S("arwah") - 0.1, look: "interior", cam: cam([-0.3, 4.8, 16], [-0.2, 3.7, 0], 41, [-0.3, 4.6, 15], [-0.2, 3.7, 0], 41, { ease: "lin" }), render: (c) => <Takut {...c} /> },
  { at: S("patung") - 0.12, look: "interior", cam: cam([0.2, 4.7, 12.4], [-0.3, 3.9, 1], 40, [0.1, 4.7, 11.6], [-0.3, 3.9, 1], 40, { ease: "lin" }), render: (c) => <Takut {...c} /> },
  { at: PADAM + 0.5, look: "nightIn", exposure: 0.9, shake: 0.5, cam: cam([0.2, 4.7, 18], [0.2, 4.0, 0], 42, [0.2, 4.7, 16.4], [0.2, 4.0, 0], 42, { ease: "lin" }), render: (c) => <Gelap {...c} /> },
  { at: S("jangan") - 0.12, look: "nightIn", exposure: 1.5, shake: 0.5, cam: cam([-2.0, 4.7, 12.4], [-1.9, 3.9, 0], 40, [-1.9, 4.7, 11.6], [-1.9, 3.9, 0], 40, { ease: "lin" }), render: (c) => <Gelap {...c} /> },
  { at: S("dehem") - 0.2, look: "nightIn", exposure: 1.7, shake: 0.5, cam: cam([0.9, 4.8, 13], [1.5, 4.2, 0], 40, [1.2, 4.8, 12], [1.6, 4.3, 0], 40, { ease: "lin" }), render: (c) => <Gelap {...c} /> },
  { at: E("emang") + 0.1, look: "nightIn", exposure: 0.95, shake: 0.3, cam: cam([2.2, 5.0, 6.5], [2.6, 4.75, -1.6], 40, [2.3, 5.0, 4.6], [2.7, 4.8, -1.6], 38, { ease: "lin" }), render: ({ T }) => <><Markas eve lamp={0.2} t={T} /><GlowFace pos={[2.75, 5.0, -1.6]} yaw={-0.1} s={1.35} /></> },
  { at: S("kaget") - 0.02, look: "interior", exposure: 0.85, shake: 4, cam: cam([-0.2, 3.6, 18.5], [0.3, 4.4, 0], 42, [-0.2, 3.6, 16.6], [0.3, 4.4, 0], 41, { ease: "out", roll: -0.07 }), punch: [{ at: S("tolong"), amt: 0.08 }], render: (c) => <Mama {...c} /> },
  { at: S("lari") - 0.12, look: "interior", shake: 1.6, cam: med(0.2, 1, 3.4, 11.5, 0.8), render: (c) => <Cegah {...c} /> },
  { at: S("engah") - 0.14, look: "interior", cam: cam([0, 4.8, 17], [-0.4, 3.7, 0], 41, [-0.1, 4.8, 16], [-0.4, 3.7, 0], 41), render: (c) => <Engah {...c} /> },
  // 4. foto utuh
  { at: S("zoom") - 0.6, look: "interior", cam: cam([-0.4, 4.5, 14.5], [-0.8, 3.5, 0], 40, [-0.5, 4.5, 13.5], [-0.8, 3.5, 0], 40), render: (c) => <Sodor {...c} /> },
  { at: W("zoom", 4) - 0.06, look: "interior", cam: cam([-0.2, 4.7, 17], [0, 3.7, 0], 40, [0.1, 4.4, 14], [0, 3.6, 0], 40), render: (c) => <Sodor {...c} /> },
  { at: S("utuh") - 0.1, look: "interior", cam: med(0.1, 1, 3.4, 12), render: (c) => <YayaHP {...c} e="smile" eve /> },
  { at: KUE, look: "interior", shake: 0.5, cam: zoomBalik(kueZ, kueU), render: ({ T }) => <Birthday t={hidup(T, S("kue1"))} /> },
  { at: S("jatuh") - 0.14, look: "interior", cam: cam([1.8, 4.6, 10.4], [0.9, 3.0, 1], 40, [1.7, 4.5, 9.8], [0.9, 3.0, 1], 40, { ease: "lin" }), render: ({ T }) => <Birthday t={hidup(T, S("kue1"))} /> },
  { at: S("nahan") - 0.2, look: "interior", cam: cam([2.2, 4.8, 12], [1.6, 3.4, 0], 40, [2.0, 4.7, 11], [1.6, 3.4, 0], 40), render: ({ T }) => <Birthday t={hidup(T, S("kue1"))} /> },
  { at: SEP, shake: 0.5, cam: zoomBalik(sepZ, sepU), render: ({ T }) => <BikeRide t={hidup(T, SEP + 0.5)} /> },
  { at: S("ketawa") - 0.06, cam: cam([0.4, 4.7, 15.4], [0.3, 3.6, 0], 41, [0.3, 4.7, 14.6], [0.3, 3.6, 0], 41, { ease: "lin" }), render: (c) => <Ketawa {...c} /> },
  { at: S("faw2") - 0.3, cam: cam([9.5, 4.2, 1.5], [-0.8, 3.4, -2.2], 38, [9.2, 4.2, 1.0], [-0.9, 3.4, -2.3], 38, { ease: "lin" }), render: ({ T }) => <BikeRide t={hidup(T, SEP + 0.5)} /> },
  { at: E("faw2") + 0.25, look: "interior", cam: cam([-0.2, 4.5, 14.6], [0, 3.6, 0], 41, [-0.1, 4.5, 13.8], [0, 3.6, 0], 41), render: (c) => <Haru {...c} /> },
  // hujannya "reda": hanya Yaya yang tampak, lalu kamera naik ke payung, lalu mundur
  { at: HUJ, look: "rain", shake: 0.5, cam: cam([-3.3, 3.9, 9.8], [-1.75, 3.5, 0.4], 30, [-3.2, 3.9, 9.0], [-1.7, 3.6, 0.4], 30, { ease: "lin" }), render: ({ T }) => <RainWalk t={hidup(T, HUJ)} tadah={easeInOut(k01(T, S("reda") - 0.1, 0.5))} reda /> },
  { at: S("ternyata") - 0.3, look: "rain", shake: 0.5, cam: cam([-1.6, 2.9, 10.5], [-1.0, 3.9, 0.2], 36, [-0.7, 2.6, 12.6], [0.1, 4.75, 0], 40), render: ({ T }) => <RainWalk t={hidup(T, HUJ)} tadah={1} /> },
  { at: S("payung") - 0.12, look: "rain", shake: 0.5, cam: zoomBalik(hujZ, hujU), render: ({ T }) => <RainWalk t={hidup(T, HUJ)} tadah={1 - easeInOut(k01(T, S("payung") + 0.2, 0.4))} /> },
  // 5. siapa yang mengajak
  { at: E("payung") + 0.6, look: "interior", cam: cam([0, 4.8, 18], [0, 3.8, 0], 40, [0, 4.8, 16.6], [0, 3.8, 0], 40), render: (c) => <Tanya {...c} /> },
  { at: S("dulu") - 0.12, look: "interior", cam: med(-1.7, 0.4, 3.7, 11.5, 1.6), render: (c) => <Tanya {...c} /> },
  { at: S("kamu") - 0.55, look: "interior", cam: med(1.7, 0.4, 3.7, 11.5, -1.4), render: (c) => <Tanya {...c} /> },
  { at: KILAS, look: "golden", cam: cam([-1.0, 6.6, 18.5], [0.2, 3.7, -1], 40, [-0.8, 6.2, 17], [0.3, 3.7, -1], 40), render: (c) => <Woi {...c} /> },
  { at: S("duduk") + 0.3, look: "golden", cam: cam([1.6, 4.4, 8], [2.6, 3.2, -3.8], 38, [1.8, 4.3, 7], [2.6, 3.2, -3.8], 38), render: (c) => <Woi {...c} /> },
  { at: S("kekehg") - 0.1, look: "golden", cam: cam([0.6, 4.2, 17], [0, 4.2, 5], 41, [0.3, 4.2, 15.8], [0, 4.2, 5], 41), render: (c) => <Panggil {...c} /> },
  { at: S("tapi") - 0.3, look: "golden", cam: cam([-2.0, 5.0, 10.5], [-1.3, 3.9, -1.2], 38, [-1.6, 5.0, 10.5], [-1.0, 3.9, -1.2], 38), punch: [{ at: W("tapi", 5), amt: 0.05 }], render: (c) => <Belakang {...c} /> },
  { at: S("berdiri") - 0.15, look: "golden", cam: cam([-0.9, 5.2, 14], [0.0, 4.0, -3], 40, [0.2, 5.0, 10.5], [1.2, 4.0, -4], 38), render: (c) => <Belakang {...c} /> },
  { at: PULANG, look: "interior", cam: cam([0, 4.8, 17.4], [0, 3.8, 0], 40, [0, 4.8, 16.8], [0, 3.8, 0], 40), render: (c) => <Tanya {...c} /> },
  { at: S("jadi") - 0.12, look: "interior", cam: med(0.5, 1, 3.8, 11.5), render: (c) => <Zek {...c} /> },
  { at: S("selama") + 0.3, look: "interior", cam: med(-0.6, 0.4, 3.7, 14, 1.2), render: (c) => <Tanya {...c} /> },
  { at: S("salah") - 0.07, look: "interior", cam: cam([1.2, 4.4, 12.2], [0.6, 3.8, 1], 40, [1.0, 4.4, 11.5], [0.6, 3.8, 1], 40), punch: [{ at: W("salah", 1), amt: 0.1 }], render: (c) => <Zek {...c} /> },
  { at: S("iya") - 0.35, look: "interior", cam: med(-1.7, 0.4, 3.7, 11.5, 1.6), render: (c) => <Tanya {...c} /> },
  { at: S("bener") - 0.08, look: "interior", cam: cam([0, 4.8, 17], [0, 3.8, 0], 40, [0, 4.6, 15.6], [0, 3.7, 0], 40), render: (c) => <Tanya {...c} /> },
  { at: S("jadi1") - 0.15, look: "interior", cam: cam([1.2, 4.6, 14.5], [-0.3, 3.6, 0], 41, [1.0, 4.6, 14], [-0.2, 3.6, 0], 41), render: (c) => <Tanya {...c} /> },
  { at: S("pisang") - 0.25, look: "interior", cam: med(1.7, 0.4, 3.7, 11.5, -1.2), render: (c) => <Tanya {...c} /> },
  { at: S("pisang2") - 0.15, look: "interior", cam: med(-2.0, 0.8, 3.2, 11.5, 1.0), render: (c) => <Kocak {...c} /> },
  { at: S("kuning") - 0.05, look: "interior", shake: 0.5, cam: cam([-0.2, 4.7, 17], [-0.2, 3.8, 0], 39, [-0.2, 4.7, 16], [-0.2, 3.8, 0], 39), render: (c) => <Kocak {...c} /> },
  { at: E("kuning") + 0.5, look: "interior", shake: 0.15, cam: cam([1.2, 4.5, 12.5], [1.2, 3.9, 1], 38, [1.2, 4.5, 10.2], [1.2, 4.0, 1], 38, { ease: "lin" }), render: (c) => <Kocak {...c} /> },
  { at: E("mateng") + 0.4, look: "interior", cam: cam([0, 4.8, 17.5], [0, 3.9, 0], 41, [0, 4.8, 16.2], [0, 3.9, 0], 41), render: (c) => <Kocak {...c} /> },
  // 6. foto baru
  { at: S("oke") - 0.35, cam: cam([-1.6, 7.0, 29], [0, 6.0, -1], 41, [-1.0, 7.4, 27.5], [0, 6.2, -1], 41), render: (c) => <Baris {...c} /> },
  { at: S("depan") - 0.1, cam: cam([1.4, 6.0, 25], [0.6, 4.6, 1], 40, [0.4, 5.6, 22], [0, 4.4, 1], 40), render: (c) => <Baris {...c} /> },
  { at: S("satu") - 0.12, cam: cam([0, 8.4, 28], [0, 5.3, -2], 42, [0, 8.6, 26], [0, 5.4, -2], 42, { ease: "lin" }), render: (c) => <Baris {...c} /> },
  { at: JEPRET, shake: 0, cam: cam([0, 8.4, 24.4], [0, 6.0, -1], 38, [0, 8.4, 23], [0, 6.0, -1], 38, { ease: "lin" }), render: (c) => <FotoBaru {...c} num={hitung(S("resmi0"), 0.15)} /> },
  { at: S("jadi2") - 0.15, look: "interior", cam: med(-0.2, 1, 3.7, 11), render: (c) => <CekLagi {...c} /> },
  { at: S("belas") - 0.05, cam: cam([0, 8.8, 26], [0, 5.5, -2], 42, [0.3, 9.3, 25], [0.5, 6.1, -3], 42), punch: [{ at: BELAS, amt: 0.05 }], render: (c) => <FotoBaru {...c} num={() => 0} dua={BELAS} /> },
];
export const SHOTS: ShotDef[] = D.map((d) => ({ shadow: { min: [-24, -1, -26], max: [24, 18, 14] }, ...d, set: "s" + (d.look ?? "day") }));
if (SHOTS.some((s, i) => i > 0 && s.at <= SHOTS[i - 1].at)) throw new Error("urutan shot kacau: " + SHOTS.filter((s, i) => i > 0 && s.at <= SHOTS[i - 1].at).map((s) => s.at).join());
/** Kilat putih: jepretan kamera, mundur ke kilas balik, dan kembali darinya. */
export const flash = (T: number) => Math.max(...[[FOTO1, 0.02, 0.22, 0.75], [FOTO2, 0.02, 0.22, 0.75], [FTO, 0.02, 0.22, 0.75], [KILAS, 0.18, 0.55, 0.9], [PULANG, 0.15, 0.4, 0.8], [JEPRET, 0.03, 0.5, 1]].map(([t, a, b, v]) => v * (T < t ? clamp(1 - (t - T) / a) : clamp(1 - (T - t) / b))));
