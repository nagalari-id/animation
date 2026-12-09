// Operasi SKS — pemeran, posisi, dan "skrip akting" per tokoh sebagai fungsi waktu VO (T).
// Semua shot memanggil RoomCast/CorridorCast sehingga akting tetap nyambung antar-potongan.
import React from "react";
import { Avatar, CAST, REST, type Outfit, type Pose } from "../../engine/Avatar.tsx";
import type { Expr } from "../../engine/face.ts";
import { box } from "../../engine/geo.ts";
import { plastic } from "../../engine/mats.ts";
import * as P from "../../engine/poses.ts";
import { clamp, easeInOut, easeOut, lerp, type V3 } from "../../engine/util.ts";
import { Book } from "../../engine/parts.tsx";
import { Cup, Cushion, Marker, Motes, Paper, PhoneInHand, SauceBottle, Smoke, Zzz, scheduleScreen } from "./props.tsx";

export type Name = "godok" | "mon" | "yaya" | "arjune" | "zeke" | "cindy" | "faw" | "yin" | "tobel" | "pisang";
export const NAMES: Name[] = ["godok", "mon", "yaya", "arjune", "zeke", "cindy", "faw", "yin", "tobel", "pisang"];
/** Yaya tidak ikut belajar di ruang tamu (tempatnya diisi Pisang); ia baru muncul di koridor. */
const ROOM_NAMES = NAMES.filter((n) => n !== "yaya");
const O: Record<Name, Outfit> = {
  godok: CAST.godok,
  mon: CAST.mon,
  yaya: CAST.yaya,
  arjune: CAST.arjune,
  zeke: CAST.zeke,
  cindy: CAST.cindy,
  faw: CAST.faw,
  yin: CAST.yin,
  tobel: CAST.tobel,
  pisang: CAST.pisang,
};
const slim = (n: Name) => O[n].body === "slim";

/** exprAt: ekspresi berganti tepat di detik VO. */
export const exprAt = (T: number, keys: [number, Expr][]): Expr => {
  let e = keys[0][1];
  for (const [t, x] of keys) if (T >= t) e = x;
  return e;
};
const inR = (T: number, a: number, b: number) => T >= a && T < b;
const P0 = (p: Partial<Pose>): Pose => ({ ...REST, ...p });

// ── ruang tamu ──────────────────────────────────────────────────────────────
type Spot = { p: V3; yaw: number; sit: boolean; cushion?: string };
export const HOME: Record<Name, Spot> = {
  mon: { p: [-4.9, 0, -9.8], yaw: 0.35, sit: false },
  godok: { p: [-2.5, 0, -5.4], yaw: 0.12, sit: true, cushion: "#e2b84d" },
  zeke: { p: [2.5, 0, -5.4], yaw: -0.12, sit: true, cushion: "#3d78c9" },
  arjune: { p: [-6.2, 0, -2.4], yaw: 0.95, sit: true, cushion: "#555a66" },
  cindy: { p: [-6.6, 0, 1.8], yaw: 1.35, sit: true, cushion: "#ff7fb0" },
  yaya: { p: [6.2, 0, -2.4], yaw: -0.95, sit: true, cushion: "#a58e74" },
  pisang: { p: [6.2, 0, -2.4], yaw: -0.95, sit: true, cushion: "#e8c23a" },
  faw: { p: [6.6, 0, 1.8], yaw: -1.35, sit: true, cushion: "#7fd0ff" },
  yin: { p: [10, 0, -7], yaw: -0.7, sit: true, cushion: "#3a2a4a" },
  tobel: { p: [-11.93, 0.9, -8.26], yaw: 0.6, sit: true },
};
/** Tinggi tengah kepala tokoh di rumah (untuk framing kamera). */
export const headY = (n: Name, sit = HOME[n].sit) => HOME[n].p[1] + (sit ? (slim(n) ? 3.09 : 3.68) : slim(n) ? 3.94 : 4.68);
export const head = (n: Name): V3 => [HOME[n].p[0], headY(n), HOME[n].p[2]];

const pale = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  const mix = (v: number, w: number) => Math.round(lerp(v, w, 0.55));
  const r = mix(n >> 16, 0xd8), g = mix((n >> 8) & 255, 0xe6), b = mix(n & 255, 0xe0);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
};

/** Kacamata hitam yang diturunkan Arjune dari kepala ke mata (lokal kepala). */
const Shades: React.FC<{ k: number }> = ({ k }) => {
  const y = lerp(0.72, 0.06, easeOut(k));
  const z = lerp(0.1, 0.66, easeOut(k));
  const m = plastic("#0e0e12", 0.15);
  return (
    <group position={[0, y, z]} rotation={[lerp(-1.2, 0, easeOut(k)), 0, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={box(0.42, 0.26, 0.06, 0.05)} material={m} position={[s * 0.25, 0, 0]} />
      ))}
      <mesh geometry={box(0.16, 0.05, 0.05, 0.02)} material={m} position={[0, 0.06, 0]} />
      {[-1, 1].map((s) => (
        <mesh key={`a${s}`} geometry={box(0.04, 0.05, 0.62, 0.02)} material={m} position={[s * 0.46, 0.06, -0.3]} />
      ))}
    </group>
  );
};

type St = { pose: Pose; expr: Expr; rh?: React.ReactNode; lh?: React.ReactNode; extra?: React.ReactNode; o?: Outfit; p?: V3; yaw?: number };
const sitIdle = (T: number, ph: number) => ({ ...P.idle(T, ph), sit: 1 });
const sitP = (p: Partial<Pose>): Pose => ({ ...P0(p), sit: 1 });
const tremble = (T: number) => Math.sin(T * 45) * 0.05;

const roomState = (n: Name, T: number): St => {
  const ph = NAMES.indexOf(n) * 1.3;
  const night3 = T >= 82.5;
  const montage = inR(T, 90.8, 95.3);
  if (montage && n !== "tobel" && n !== "mon" && n !== "yaya")
    return { pose: { ...P.explain(T * 2.2 + ph), sit: 1, ll: 0, rl: 0 }, expr: "fired", rh: n === "faw" || n === "cindy" ? <Marker color="#ffd21f" pos={[0, -0.2, 0.2]} rot={[1.4, 0, 0]} /> : undefined };
  switch (n) {
    case "godok": {
      if (inR(T, 5.6, 8.0)) {
        const k = clamp((T - 6.0) / 0.6);
        return { pose: sitP({ ra: [1.35, 0.05], la: [0.3, 0.1], hp: 0.05 }), expr: T < 6.4 ? "determined" : "grin", rh: <group rotation={[1.35, 0, 0]} position={[0, -0.1, 0.1]}><SauceBottle capOff={k} /></group> };
      }
      if (inR(T, 44.3, 50.9)) {
        const s = Math.sin(T * 16);
        return { pose: sitP({ ra: [2.85 + s * 0.2, -0.45], la: [2.6 - s * 0.2, -0.4], hy: s * 0.05, bob: Math.abs(s) * 0.05 }), expr: exprAt(T, [[44.3, "nervous"], [45.8, "shock"], [47.0, "cry"]]), extra: <Smoke t={T - 45.6} pos={[0, 5.0, 0]} amt={T < 50 ? 1 : 0.5} /> };
      }
      if (inR(T, 76.6, 82.5)) {
        const k = easeOut(clamp((T - 76.9) / 0.4));
        return { pose: sitP({ la: [1.5, -0.55], ra: [1.5, -0.2], lean: 0.08, bob: tremble(T) }), expr: T < 78.5 ? "shock" : exprAt(T, [[78.5, "angry"], [80.4, "shock"]]), p: [lerp(-2.5, -1.05, k), 0, -5.4], yaw: lerp(0.12, 0.7, k) };
      }
      if (night3) return { pose: T < 86.5 ? sitIdle(T, ph) : sitP({ ra: [1.1, 0.05], bob: Math.sin(T * 2) * 0.02 }), expr: T < 89.3 ? "sad" : "determined", rh: T >= 86.5 ? <group rotation={[1.1, 0, 0]}><Cup pos={[0, -0.35, 0.1]} s={0.8} /></group> : undefined };
      return {
        pose: T < 13.4 ? sitP({ la: [0.6, 0.2], ra: [0.6, 0.2], lean: 0.1, bob: Math.sin(T * 30) * 0.02 }) : sitIdle(T, ph),
        expr: exprAt(T, [[0, "worried"], [1.85, "nervous"], [8.0, "determined"], [13.4, "neutral"], [20.6, "think"], [26, "grin"], [30.2, "neutral"], [39.6, "nervous"], [50.9, "worried"], [56, "think"], [61.8, "neutral"], [66.2, "smile"], [71.3, "worried"]]),
      };
    }
    case "zeke": {
      if (inR(T, 50.9, 61.8))
        return {
          pose: T < 53.9 ? sitP(P.armsCrossed()) : T < 56 ? { ...P.explain(T), sit: 1, ll: 0, rl: 0 } : T < 59.5 ? sitP({ ra: [2.7, -0.2], la: [0.3, 0.1], hy: -0.3 }) : sitP({ ra: [2.4, 0.3], la: [0.9, 0.3], hp: 0.15, bob: Math.abs(Math.sin(T * 6)) * 0.08 }),
          expr: exprAt(T, [[50.9, "angry"], [51.4, "determined"], [55.1, "smug"], [59.5, "grin"]]),
        };
      if (inR(T, 66.2, 71.3)) return { pose: sitIdle(T, ph), expr: T < 68.9 ? "smug" : "nervous" };
      if (inR(T, 76.6, 82.5)) {
        const k = easeOut(clamp((T - 76.9) / 0.4));
        return { pose: sitP({ la: [1.5, -0.2], ra: [1.5, -0.55], lean: 0.08, bob: tremble(T + 0.3) }), expr: "shock", p: [lerp(2.5, 1.05, k), 0, -5.4], yaw: lerp(-0.12, -0.7, k) };
      }
      if (night3) return { pose: T < 86.5 ? sitIdle(T, ph) : sitP({ ra: [1.1, 0.05] }), expr: T < 89.3 ? "sad" : "determined", rh: T >= 86.5 ? <group rotation={[1.1, 0, 0]}><Cup pos={[0, -0.35, 0.1]} s={0.8} color="#3d78c9" /></group> : undefined };
      return { pose: T > 13.4 && T < 44 ? sitP(P.armsCrossed()) : sitIdle(T, ph), expr: exprAt(T, [[0, "neutral"], [13.4, "smug"], [39.6, "neutral"], [71.3, "worried"]]) };
    }
    case "arjune": {
      const lowered = inR(T, 20.9, 30.2);
      const o = lowered ? { ...O.arjune, acc: ["crossEarrings", "scarf"] as Outfit["acc"] } : O.arjune;
      const shades = lowered ? <Shades k={clamp((T - 20.95) / 0.35)} /> : null;
      if (inR(T, 20.6, 30.2))
        return {
          o,
          pose: T < 21.3 ? sitP({ ra: [2.7, -0.3], hp: -0.05 }) : T < 28.3 ? { ...P.explain(T), sit: 1, ll: 0, rl: 0 } : sitP({ ra: [2.1, 0.2], la: [0.3, 0.1] }),
          expr: exprAt(T, [[20.6, "smug"], [22.9, "think"], [24.5, "smug"], [28.3, "wink"]]),
          extra: shades,
        };
      if (night3) return { pose: T < 86.5 ? sitIdle(T, ph) : sitP({ ra: [1.1, 0.05] }), expr: "sad", rh: T >= 86.5 ? <group rotation={[1.1, 0, 0]}><Cup pos={[0, -0.35, 0.1]} s={0.8} color="#222" /></group> : undefined };
      return { o, pose: sitIdle(T, ph), expr: exprAt(T, [[0, "smug"], [39.6, "neutral"], [56, "think"], [71.3, "worried"]]) };
    }
    case "cindy": {
      const col = inR(T, 30.2, 44.3) || T < 30.2;
      const s = Math.sin(T * 11);
      return {
        pose: col && !night3 ? sitP({ ra: [1.05 + s * 0.12, -0.15 + s * 0.08], la: [0.8, -0.1], lean: 0.15, hp: -0.2 }) : night3 ? sitP({ ra: [0.9, 0.1], la: [0.9, -0.1] }) : sitIdle(T, ph),
        expr: exprAt(T, [[0, "pout"], [30.2, "angry"], [31.2, "pout"], [34.7, "happy"], [35.1, "pout"], [44.3, "neutral"], [71.3, "worried"], [82.5, "sad"]]),
        rh: !night3 ? <Marker color={["#ff5aa0", "#ffd21f", "#5ad06a", "#4ab0ff", "#ff8a2a", "#b06aff"][Math.floor(T / 0.9) % 6]} pos={[0, -0.25, 0.25]} rot={[1.2, 0, 0]} /> : night3 ? <group rotation={[0.9, 0, 0]}><Paper pos={[0, -0.2, 0.4]} rot={[-0.3, 0, 0]} s={0.8} /></group> : undefined,
        extra: !night3 ? (
          <group position={[0, 0.9, 2.4]}>
            <mesh geometry={box(2.0, 0.1, 1.5, 0.03)} material={plastic("#fbfaf4", 0.8)} castShadow />
          </group>
        ) : null,
      };
    }
    case "pisang": {
      // tepuk tangan sinis (emote "Applaud") saat menyindir "pameran anak-anak"
      if (inR(T, 40.9, 44.3)) {
        const c = Math.abs(Math.sin(T * 6.5));
        return { pose: sitP({ ra: [1.25, -0.42 + c * 0.32], la: [1.25, -0.42 + c * 0.32], hp: -0.05 }), expr: "smug" };
      }
      if (inR(T, 39.6, 40.9)) return { pose: sitP({ ra: [2.5, -0.05], la: [0.4, 0.1], hy: -0.2, hp: -0.05 }), expr: "angry" };
      if (inR(T, 66.2, 71.3)) return { pose: sitP(P.armsCrossed()), expr: exprAt(T, [[66.2, "neutral"], [69.1, "smug"]]) };
      if (night3) return { pose: sitIdle(T, ph), expr: "calm" };
      return { pose: sitIdle(T, ph), expr: exprAt(T, [[0, "neutral"], [20.6, "think"], [30.2, "neutral"], [50.9, "think"], [71.3, "worried"]]) };
    }
    case "yaya": {
      if (inR(T, 39.6, 44.3)) return { pose: sitP({ ra: [2.5, -0.05], la: [0.4, 0.1], hy: -0.2, hp: -0.05 }), expr: exprAt(T, [[39.6, "angry"], [42.0, "smug"]]) };
      if (inR(T, 66.2, 71.3)) return { pose: sitP(P.armsCrossed()), expr: exprAt(T, [[66.2, "neutral"], [69.1, "smug"]]) };
      if (night3) return { pose: sitIdle(T, ph), expr: "calm" };
      return { pose: sitIdle(T, ph), expr: exprAt(T, [[0, "neutral"], [20.6, "think"], [30.2, "neutral"], [50.9, "think"], [71.3, "worried"]]) };
    }
    case "faw": {
      if (inR(T, 61.8, 66.2)) {
        const s = Math.sin(T * 13);
        return { pose: sitP({ ra: [1.0 + s * 0.1, -0.2], la: [0.8, -0.1], lean: 0.18, hp: -0.1 }), expr: T < 63.6 ? "grin" : "happy", rh: <Marker color="#ff5aa0" pos={[0, -0.25, 0.25]} rot={[1.2, 0, 0]} />, extra: <mesh geometry={box(2.0, 0.1, 1.5, 0.03)} material={plastic("#fff4d6", 0.8)} position={[0, 0.9, 2.4]} castShadow /> };
      }
      return { pose: sitIdle(T, ph), expr: exprAt(T, [[0, "smile"], [26, "happy"], [30.2, "smile"], [50.9, "grin"], [71.3, "worried"], [82.5, "sad"]]) };
    }
    case "yin": {
      const book = <group rotation={[1.0, 0, 0]}><Book pos={[0.6, -0.3, 0.3]} open color="#3a1a4a" yaw={0} /></group>;
      const aura = inR(T, 72.3, 82.6) ? <Motes t={T} pos={[0, 0.5, 0]} color="#b46aff" n={30} r={2.4} h={5} amt={T < 76.6 ? 0.9 : 1} seed={4} /> : null;
      return { pose: sitP({ ra: [1.0, 0.25], la: [1.0, -0.25], hp: inR(T, 71.3, 76.7) ? -0.12 : 0, lean: inR(T, 71.3, 72.4) ? 0.2 : 0 }), expr: exprAt(T, [[0, "neutral"], [71.3, "think"], [72.4, "neutral"], [82.5, "calm"]]), rh: book, extra: aura };
    }
    case "tobel": {
      // ngorok panjang (waktu shot 38.36-39.6): buku di wajah terangkat saat tarikan ngorok, jatuh lagi saat hembusan
      const lift = T < 38.36 || T > 39.6 ? 0 : T < 39.05 ? easeInOut(clamp((T - 38.36) / 0.69)) : 1 - easeOut(clamp((T - 39.2) / 0.3));
      return {
        pose: sitP({ la: [0.5, 0.1], ra: [0.5, 0.1], bob: Math.sin(T * 1.6) * 0.03 + lift * 0.06 }),
        expr: "sleep",
        extra: (
          <>
            <group position={[0, 3.05 + lift * 0.45, 0.72 + lift * 0.15]} rotation={[-1.35 - lift * 0.35, 0, 0]} scale={0.62}>
              <Book pos={[0, 0, 0]} open color="#2c6e49" />
            </group>
            <Zzz t={T} pos={[0.6, 4.3, 0.3]} s={0.9 + lift * 0.5} />
          </>
        ),
      };
    }
    case "mon": {
      if (inR(T, 14.4, 20.6)) return { pose: P.explain(T), expr: exprAt(T, [[14.4, "smile"], [17.0, "happy"]]) };
      if (inR(T, 84.3, 90.8)) return { pose: T < 89.3 ? P0({ ra: [1.3, 0.05], la: [0.9, 0.1] }) : P.cheer(T), expr: T < 89.3 ? "smile" : "happy", rh: T < 89.3 ? <group rotation={[1.3, 0, 0]}><Paper pos={[0, -0.3, 0.6]} s={0.9} /></group> : undefined, lh: T < 89.3 ? <group rotation={[0.9, 0, 0]}><Cup pos={[0, -0.35, 0.1]} s={0.8} color="#f3c14a" /></group> : undefined };
      if (inR(T, 76.6, 82.5)) return { pose: P.shocked(T - 76.6), expr: "worried" };
      return { pose: P.idle(T, ph), expr: exprAt(T, [[0, "smile"], [44.3, "calm"], [50.9, "nervous"], [56, "smile"], [71.3, "worried"], [82.5, "smile"]]), rh: <Marker color="#1d4f8c" pos={[0, -0.2, 0.2]} rot={[1.4, 0, 0]} /> };
    }
  }
};

export const RoomCast: React.FC<{ T: number; only?: Name[] }> = ({ T, only }) => (
  <>
    {ROOM_NAMES.filter((n) => !only || only.includes(n)).map((n) => {
      const h = HOME[n];
      const st = roomState(n, T);
      const o = st.o ?? O[n];
      const p = st.p ?? h.p;
      const yaw = st.yaw ?? h.yaw;
      const bags = T >= 82.5 && n !== "tobel";
      return (
        <group key={n}>
          {h.cushion ? (
            <group position={[p[0] - Math.sin(yaw) * 0.25, 0, p[2] - Math.cos(yaw) * 0.25]}>
              <Cushion pos={[0, 0, 0]} color={h.cushion} h={slim(n) ? 0.45 : 0.5} />
            </group>
          ) : null}
          <group position={p} rotation={[0, yaw, 0]}>
            <Avatar o={o} pose={st.pose} expr={st.expr} rh={st.rh} lh={st.lh} bags={bags} />
            {n === "arjune" && st.extra && inR(T, 20.6, 30.2) ? <group position={[0, headY("arjune") - h.p[1], 0]}>{st.extra}</group> : n !== "arjune" ? st.extra : null}
          </group>
        </group>
      );
    })}
  </>
);

// ── koridor sekolah ─────────────────────────────────────────────────────────
const STOP = 106;
const WALK = 1.5;
export const CBASE: Record<Name, V3> = {
  godok: [-1.4, 0, 0],
  zeke: [1.7, 0, 0.4],
  arjune: [-4.3, 0, -1.7],
  cindy: [4.2, 0, -1.9],
  faw: [-2.1, 0, -4.0],
  yin: [1.6, 0, -4.2],
  mon: [4.6, 0, -5.8],
  tobel: [-0.2, 0, -8.6],
  yaya: [-0.6, 0, 4.4],
  pisang: [-4.6, 0, -7.4],
};
/** Geseran rombongan sepanjang koridor (0 saat berhenti). */
export const zOff = (T: number) => WALK * (Math.min(T, STOP) - STOP);
const FALL_AT: Partial<Record<Name, number>> = { godok: 133.7, zeke: 133.9, arjune: 133.6, cindy: 134.0, faw: 133.8, yin: 134.15, pisang: 133.75 };

const yayaPos = (T: number): V3 => {
  const z = T < 106.6 ? 18 : T < 108.6 ? lerp(18, 6.0, (T - 106.6) / 2.0) : T < 118.3 ? 6.0 : lerp(6.0, 3.3, easeInOut(clamp((T - 118.3) / 0.8)));
  return [-0.6, 0, z];
};
export const cpos = (n: Name, T: number): V3 => (n === "yaya" ? yayaPos(T) : [CBASE[n][0], 0, CBASE[n][2] + zOff(T)]);
export const cheadY = (n: Name) => (slim(n) ? 3.94 : 4.68);

const corridorState = (n: Name, T: number): St => {
  const ph = NAMES.indexOf(n) * 1.7;
  const walking = T < STOP;
  const zombie = (t: number) => ({ ...P.walk(t, 0.55, ph), la: [1.35 + Math.sin(t * 3.8 + ph) * 0.1, 0.05] as [number, number], ra: [1.35 - Math.sin(t * 3.8 + ph) * 0.1, 0.05] as [number, number], hp: -0.06, lean: 0.05 });
  const shockT = 132.4;
  if (T >= shockT && n !== "mon" && n !== "tobel" && n !== "yaya") {
    return { pose: P.shocked(T - shockT), expr: T < (FALL_AT[n] ?? 134) ? "shock" : "dazed", o: { ...O[n], skin: pale(O[n].skin) } };
  }
  switch (n) {
    case "yaya": {
      if (T < 108.6) return { pose: P.walk(T, 1), expr: "smile" };
      if (T < 109.8) return { pose: P.idle(T), expr: "think" };
      if (T < 118.3) return { pose: P.armsCrossed(), expr: exprAt(T, [[109.8, "smug"], [112.8, "neutral"], [115.2, "think"]]) };
      const a = lerp(0.1, 1.6, easeOut(clamp((T - 118.4) / 0.6)));
      const arm = T > 126.6 ? lerp(1.6, 0.6, easeOut(clamp((T - 126.6) / 0.5))) : a;
      return { pose: P0({ ra: [arm, 0.05], la: [0.1, 0.08] }), expr: exprAt(T, [[118.3, "neutral"], [126.6, "calm"], [129.1, "neutral"], [132.4, "smile"]]), rh: <PhoneInHand screen={scheduleScreen()} a={arm} /> };
    }
    case "tobel":
      return { pose: walking ? { ...P.walk(T, 0.45), hp: -0.25 } : P0({ hp: -0.25, bob: Math.sin(T * 1.5) * 0.02 }), expr: "sleep", extra: <Zzz t={T} pos={[0.6, 5.0, 0]} s={0.8} /> };
    case "mon":
      return { pose: walking ? P.walk(T, 0.6, ph) : P.idle(T, ph), expr: T >= shockT ? "nervous" : exprAt(T, [[0, "smile"], [118.3, "worried"]]) };
    case "zeke":
      if (inR(T, 98.0, 103.3)) return { pose: { ...P.walk(T, 0.55, ph), ra: [1.15 + Math.max(0, Math.sin(T * 9)) * 0.25, -0.5] as [number, number], la: [0.3, 0.1] as [number, number], hp: 0.1 }, expr: exprAt(T, [[98.0, "grin"], [101.0, "smug"]]) };
      break;
    case "godok":
      if (inR(T, 103.3, 106.6)) return { pose: { ...P.walk(T, 0.55, ph), hp: Math.abs(Math.sin(T * 6)) * -0.18 }, expr: "grin" };
      if (inR(T, 118.6, 132.4)) return { pose: P0({ lean: 0.2, hp: -0.15 }), expr: exprAt(T, [[118.6, "think"], [121.5, "worried"], [125.2, "nervous"], [129.1, "shock"]]) };
      break;
    case "arjune":
      if (inR(T, 112.8, 118.3)) return { pose: T < 114 ? P0({ ra: [2.9, 0.3], la: [2.9, 0.3], lean: -0.1, hp: 0.2 }) : P.idle(T, ph), expr: T < 114 ? "happy" : "smug" };
      break;
  }
  const base: Expr = exprAt(T, [[0, "grin"], [106.6, "smile"], [107.8, "smug"], [118.3, "neutral"], [121.5, "worried"], [126.6, "nervous"], [129.1, "shock"]]);
  return { pose: walking ? zombie(T) : P.idle(T, ph), expr: base };
};

export const CorridorCast: React.FC<{ T: number; only?: Name[] }> = ({ T, only }) => (
  <>
    {NAMES.filter((n) => !only || only.includes(n)).map((n) => {
      const st = corridorState(n, T);
      const p = cpos(n, T);
      const yaw = n === "yaya" ? Math.PI : 0;
      const fall = FALL_AT[n];
      const k = fall !== undefined ? easeOut(clamp((T - fall) / 0.45)) : 0;
      const bags = n !== "yaya" && n !== "tobel";
      return (
        <group key={n} position={p} rotation={[0, yaw, 0]}>
          {/* jatuh telentang: berputar di tumit */}
          <group rotation={[-k * Math.PI * 0.5, 0, 0]} position={[0, k * 0.5, 0]}>
            <Avatar o={st.o ?? O[n]} pose={st.pose} expr={st.expr} rh={st.rh} bags={bags} />
            {st.extra}
          </group>
        </group>
      );
    })}
  </>
);
