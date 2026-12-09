// Operasi SKS — daftar shot (detik VO hasil susun ulang, lihat words.json).
import React from "react";
import type { ShotDef } from "../../engine/Film.tsx";
import { box } from "../../engine/geo.ts";
import { glow, plastic } from "../../engine/mats.ts";
import { clamp, easeOut, pop, type V3 } from "../../engine/util.ts";
import { CorridorCast, HOME, NAMES, RoomCast, cheadY, cpos, head, zOff, type Name } from "./cast.tsx";
import { Card, Clock, Corridor, LivingRoom, Motes, SpeedBurst, storyTime, textMat } from "./props.tsx";

// ── set per waktu ───────────────────────────────────────────────────────────
const lampAt = (T: number) => {
  if (T < 11.9) return 0.55;
  if (T >= 76.6 && T < 80.2) {
    const f = Math.sin(T * 47) + Math.sin(T * 23.7) * 0.7 + Math.sin(T * 91);
    return f > 0.4 ? 1.1 : f > -0.6 ? 0.35 : 0.05;
  }
  if (T >= 82.5 && T < 90.8) return 0.75;
  return 1;
};
const boardAt = (T: number) => (T < 14.4 ? "sks" : T >= 53.9 && T < 82.5 ? "foto" : "kisi") as "sks" | "kisi" | "foto";
export const Room: React.FC<{ T: number; only?: Name[]; noCast?: boolean }> = ({ T, only, noCast }) => (
  <>
    <LivingRoom T={T} board={boardAt(T)} lamp={lampAt(T)} cool={T >= 82.5 && T < 93.9 ? 1 : 0} siren={T < 11.9 ? 0.5 + 0.5 * Math.sin(T * 9) : 0} dawn={T >= 93.9 && T < 95.4 ? clamp((T - 93.9) / 0.6) : 0} />
    {noCast ? null : <RoomCast T={T} only={only} />}
  </>
);
const Hall: React.FC<{ T: number; only?: Name[] }> = ({ T, only }) => (
  <>
    <Corridor />
    <CorridorCast T={T} only={only} />
  </>
);

// ── kamera ──────────────────────────────────────────────────────────────────
type Cam = ShotDef["cam"];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Kamera menghadap wajah tokoh di ruang tamu. ang = putar di sekitar tokoh, dy = naik/turun. */
const fc = (n: Name, o: { d?: number; ang?: number; dy?: number; push?: number; fov?: [number, number]; tdy?: number; tx?: number } = {}): Cam => {
  const { d = 8, ang = 0, dy = 0.3, push = 0.8, fov = [34, 31], tdy = 0, tx = 0 } = o;
  const a = HOME[n].yaw + ang;
  const t = add(head(n), [Math.cos(a) * tx, tdy, -Math.sin(a) * tx]);
  const dir: V3 = [Math.sin(a), 0, Math.cos(a)];
  return { p: [add(t, [dir[0] * d, dy, dir[2] * d]), add(t, [dir[0] * (d - push), dy, dir[2] * (d - push)])], t: [t, t], fov };
};
/** Kamera wajah di koridor (ikut rombongan berjalan). Tokoh menghadap +Z (Yaya −Z). */
const cc = (n: Name, a0: number, a1: number, o: { d?: number; ang?: number; dy?: number; push?: number; fov?: [number, number]; tdy?: number } = {}): Cam => {
  const { d = 8, ang = 0, dy = 0.2, push = 0.6, fov = [34, 31], tdy = 0 } = o;
  const base = n === "yaya" ? Math.PI : 0;
  const a = base + ang;
  const dir: V3 = [Math.sin(a), 0, Math.cos(a)];
  const at = (T: number, dd: number): [V3, V3] => {
    const p = cpos(n, T);
    const t: V3 = [p[0], cheadY(n) + tdy, p[2]];
    return [add(t, [dir[0] * dd, dy, dir[2] * dd]), t];
  };
  const [p0, t0] = at(a0, d);
  const [p1, t1] = at(a1, d - push);
  return { p: [p0, p1], t: [t0, t1], fov, ease: "lin" };
};
const shift = (c: Cam, dz: [number, number]): Cam => ({ ...c, p: [add(c.p[0], [0, 0, dz[0]]), add(c.p[1], [0, 0, dz[1]])], t: [add(c.t[0], [0, 0, dz[0]]), add(c.t[1], [0, 0, dz[1]])] });

// ── sisipan (insert) ────────────────────────────────────────────────────────
const choiceCard = (l: string, hot: boolean) =>
  textMat(`choice-${l}-${hot}`, 256, 256, hot ? "#ffd21f" : "#ffffff", [{ t: l, size: 170, color: hot ? "#e23a2f" : "#1d4f8c", y: 138 }], { basic: true, border: hot ? "#e23a2f" : "#1d4f8c" });
const Choices: React.FC<{ T: number }> = ({ T }) => {
  const hot = T >= 28.35;
  const pct = textMat("pct25", 512, 256, "none", [{ t: "25%", size: 200, color: "#ffd21f", y: 130 }], { basic: true, transparent: true });
  return (
    <group position={[-1.2, 5.6, -1]} rotation={[0, 0.35, 0]}>
      {["A", "B", "C", "D"].map((l, i) => {
        const isC = l === "C";
        const s = 1 + (isC && hot ? 0.45 * pop((T - 28.35) / 0.2) + 0.25 : 0);
        const fade = !isC && hot ? 0.6 : 1;
        return <Card key={l} m={choiceCard(l, isC && hot)} w={1.3} h={1.3} pos={[(i - 1.5) * 1.6, Math.sin(T * 3 + i) * 0.1 + (isC && hot ? 0.3 : 0), isC && hot ? 0.5 : 0]} s={s * fade} />;
      })}
      {T >= 29.5 ? <Card m={pct} w={3.4} h={1.7} pos={[0.6, 2.6, 0.3]} s={easeOut(clamp((T - 29.5) / 0.18))} /> : null}
    </group>
  );
};

const bunnyMat = () =>
  textMat("bunny-v2", 256, 256, "none", [], {
    basic: true,
    transparent: true,
    draw: (g) => {
      // stiker kelinci digambar dengan bentuk (tanpa glyph khusus)
      const ell = (x: number, y: number, rx: number, ry: number, rot: number, fill: string) => {
        g.beginPath();
        g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
        g.fillStyle = fill;
        g.fill();
      };
      g.lineJoin = "round";
      // pinggiran putih stiker
      ell(128, 150, 96, 86, 0, "#ffffff");
      ell(88, 66, 34, 66, -0.25, "#ffffff");
      ell(168, 66, 34, 66, 0.25, "#ffffff");
      // kepala & telinga pink
      ell(88, 70, 24, 56, -0.25, "#ff8fc0");
      ell(168, 70, 24, 56, 0.25, "#ff8fc0");
      ell(88, 76, 11, 38, -0.25, "#ffd0e4");
      ell(168, 76, 11, 38, 0.25, "#ffd0e4");
      ell(128, 152, 84, 74, 0, "#ff8fc0");
      // mata, pipi, hidung, mulut
      ell(98, 142, 11, 14, 0, "#2a1a22");
      ell(158, 142, 11, 14, 0, "#2a1a22");
      ell(102, 137, 4, 4, 0, "#ffffff");
      ell(162, 137, 4, 4, 0, "#ffffff");
      ell(78, 172, 14, 9, 0, "#ff5a8f");
      ell(178, 172, 14, 9, 0, "#ff5a8f");
      ell(128, 164, 8, 6, 0, "#c8306a");
      g.strokeStyle = "#2a1a22";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(128, 170);
      g.quadraticCurveTo(118, 186, 108, 178);
      g.moveTo(128, 170);
      g.quadraticCurveTo(138, 186, 148, 178);
      g.stroke();
    },
  });
const Notebook: React.FC<{ T: number }> = ({ T }) => {
  const cols = ["#ff5aa0", "#ffd21f", "#5ad06a", "#4ab0ff", "#ff8a2a", "#b06aff"];
  const title = textMat("nb-title", 512, 128, "none", [{ t: "BAB 1: SEL", size: 80, color: "#2a2a2a", y: 66 }], { basic: true, transparent: true });
  return (
    <group position={[0, 1.4, 0]}>
      <mesh geometry={box(4.2, 0.12, 5.4, 0.04)} material={plastic("#fbfaf4", 0.85)} />
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} geometry={box(3.8, 0.01, 0.03, 0.002)} material={plastic("#9fc3e8", 0.9)} position={[0, 0.07, -1.8 + i * 0.42]} />
      ))}
      <Card m={title} w={2.6} h={0.65} pos={[-0.55, 0.09, -2.05]} rot={[-Math.PI / 2, 0, 0]} />
      {cols.map((c, i) => {
        const k = clamp((T - 32.4 - i * 0.35) / 0.3);
        return k > 0 ? <mesh key={c} geometry={box(3.2 * k, 0.012, 0.28, 0.01)} material={plastic(c, 0.4)} position={[-1.6 + 1.6 * k, 0.085, -1.2 + i * 0.42]} /> : null;
      })}
      {T >= 34.66 ? <Card m={bunnyMat()} w={1.35} h={1.35} pos={[1.35, 0.11, -1.95]} rot={[-Math.PI / 2, 0, -0.18]} s={easeOut(clamp((T - 34.66) / 0.12)) * (1 + 0.35 * pop((T - 34.66) / 0.15) * (1 - clamp((T - 34.9) / 0.3)))} /> : null}
    </group>
  );
};

const LongWord: React.FC<{ T: number }> = ({ T }) => {
  const syl = ["DE", "OK", "SI", "RI", "BO", "NU", "KLE", "AT", "+", "RE", "TI", "KU", "LUM"];
  const x0 = 4 - (T - 47.8) * 5;
  return (
    <group position={[0, 3.0, 1.8]}>
      {syl.map((s, i) => (
        <group key={i} position={[x0 + i * 2.3, 0.75, 0]}>
          <mesh geometry={box(2.1, 1.5, 1.4, 0.15)} material={plastic(i === 0 ? "#e23a2f" : "#1d4f8c", 0.4)} castShadow />
          <Card m={textMat(`syl-${s}`, 256, 192, "#ffffff", [{ t: s, size: 110, color: "#1a1a1a", y: 100 }], { basic: true })} w={1.7} h={1.1} pos={[0, 0.1, 0.72]} />
          {[-0.6, 0.6].map((w) => <mesh key={w} geometry={box(0.5, 0.5, 0.2, 0.1)} material={plastic("#222", 0.6)} position={[w, -0.75, 0.65]} />)}
        </group>
      ))}
    </group>
  );
};

const sunMat = () =>
  textMat("faw-sun", 128, 128, "none", [], {
    basic: true,
    transparent: true,
    draw: (g) => {
      g.strokeStyle = "#e2801f";
      g.lineWidth = 8;
      g.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.beginPath();
        g.moveTo(64 + Math.cos(a) * 38, 64 + Math.sin(a) * 38);
        g.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58);
        g.stroke();
      }
      g.beginPath();
      g.arc(64, 64, 28, 0, Math.PI * 2);
      g.fillStyle = "#ffc21f";
      g.fill();
      g.stroke();
    },
  });
const FawNote: React.FC<{ T: number }> = ({ T }) => {
  const lines = ["Fotosintesis =", "foto-foto pas", "lagi sinting", "di bawah", "matahari!"];
  return (
    <group position={[0, 1.4, 0]}>
      <mesh geometry={box(4.2, 0.12, 5.0, 0.04)} material={plastic("#fff4d6", 0.85)} />
      {lines.map((l, i) => {
        const k = clamp((T - 63.8 - i * 0.3) / 0.25);
        return k > 0 ? <Card key={l} m={textMat(`faw2-${i}`, 640, 120, "none", [{ t: l, size: 76, color: i >= 3 ? "#d06a10" : "#d0306a", y: 62, x: 14, align: "left" }], { basic: true, transparent: true })} w={3.8} h={0.71} pos={[0, 0.08, -1.85 + i * 0.88]} rot={[-Math.PI / 2, 0, 0]} s={k} /> : null;
      })}
      <Card m={sunMat()} w={0.9} h={0.9} pos={[1.35, 0.09, 1.65]} rot={[-Math.PI / 2, 0, 0.3]} s={easeOut(clamp((T - 65.3) / 0.2))} />
    </group>
  );
};

/** Jam dinding yang sama dengan di awal (muka jam & jarum identik), bergetar + bercahaya saat berdentang jam 3. */
const BigClock: React.FC<{ T: number }> = ({ T }) => {
  const ring = [82.6, 83.15, 83.7].some((c) => T >= c && T < c + 0.25);
  const [hh, mm] = storyTime(Math.max(T, 82.6));
  return (
    <group position={[8.5, 8.6, -12.75]} rotation={[0, 0, ring ? Math.sin(T * 60) * 0.04 : 0]}>
      {ring ? <mesh geometry={box(3.2, 3.2, 0.05, 1.5)} material={glow("#ffd21f", 0.6)} position={[0, 0, -0.08]} /> : null}
      <Clock pos={[0, 0, 0]} hour={hh} minute={mm} />
    </group>
  );
};

/** Latar garis cepat menghadap kamera di belakang kepala tokoh (montase). */
const burstFor = (n: Name, T: number) => {
  const h = head(n);
  const a = HOME[n].yaw;
  return (
    <group position={[h[0] - Math.sin(a) * 2.5, h[1], h[2] - Math.cos(a) * 2.5]} rotation={[0, a, 0]}>
      <SpeedBurst t={T} />
    </group>
  );
};

/** Medium shot: badan atas + sekitar tokoh (lebih sedikit close-up). */
const mc = (n: Name, o: { d?: number; ang?: number; fov?: [number, number]; tdy?: number; dy?: number } = {}): Cam =>
  fc(n, { d: o.d ?? 11, ang: o.ang ?? 0, push: 0.9, tdy: o.tdy ?? -0.9, dy: o.dy ?? 0.9, fov: o.fov ?? [38, 35] });
/** Papan tulis utuh (tanpa Godok/Zeke yang duduk di depannya). */
const BOARD_FULL: Cam = { p: [[0, 6.4, 7.6], [0, 6.2, 6.6]], t: [[0, 5, -11.8], [0, 5, -11.8]], fov: [46, 45] };
const BOARD_MON: Cam = { p: [[-1.0, 6.0, 8.0], [-1.0, 5.9, 7.2]], t: [[-1.2, 4.6, -11], [-1.2, 4.6, -11]], fov: [54, 53] };
const NO_FRONT: Name[] = ["mon", "arjune", "cindy", "pisang", "faw", "yin", "tobel"];

// ── daftar shot ─────────────────────────────────────────────────────────────
const WIDE: Cam = { p: [[8, 10.8, 11.5], [6.5, 10, 10]], t: [[-1, 2.6, -4.5], [-1, 2.8, -4.5]], fov: [62, 58] };
const montage = (n: Name, hide: Name[] = []): Omit<ShotDef, "at"> => ({
  set: "room",
  look: "nightIn",
  cam: fc(n, { d: 7.5, push: 1.2, fov: [38, 32], dy: 0.1, tdy: -0.4 }),
  shake: 2.4,
  render: ({ T }) => (
    <>
      <Room T={T} only={hide.length ? NAMES.filter((x) => !hide.includes(x)) : undefined} />
      {burstFor(n, T)}
    </>
  ),
});

export const SHOTS: ShotDef[] = [
  // ── SCENE 1: hook ──
  {
    at: -0.3,
    set: "room",
    look: "nightIn",
    cam: { p: [[0.4, 9.5, 5.5], [0.2, 7.0, 3.2]], t: [[0, 1.6, -1], [0, 1.7, -1]], fov: [42, 36] },
    punch: [{ at: 0.4, amt: 0.15 }],
    shake: 1.4,
    render: ({ T }) => <Room T={T} noCast />,
  },
  { at: 1.85, set: "room", look: "nightIn", cam: mc("godok", { d: 10, tdy: -0.6 }), render: ({ T }) => <Room T={T} /> },
  { at: 4.2, set: "room", look: "nightIn", cam: mc("godok", { d: 9.5, ang: 0.55, tdy: -0.5 }), punch: [{ at: 4.6, amt: 0.12 }], render: ({ T }) => <Room T={T} /> },
  {
    at: 5.6,
    set: "room",
    look: "nightIn",
    cam: fc("godok", { d: 10.5, ang: 0.35, dy: -0.2, push: 0.6, fov: [38, 36], tdy: -0.9 }),
    punch: [{ at: 6.6, amt: 0.14 }],
    render: ({ T }) => <Room T={T} />,
  },
  { at: 8.0, set: "room", look: "nightIn", cam: fc("godok", { d: 4.5, dy: -1.2, push: 0.6, fov: [44, 40], ang: -0.2 }), punch: [{ at: 9.6, amt: 0.15 }], shake: 1.3, render: ({ T }) => <Room T={T} /> },
  {
    at: 10.1,
    set: "room",
    look: "nightIn",
    cam: { p: [[6.4, 8.4, -7.2], [7.2, 8.5, -8.6]], t: [[8.5, 8.5, -13], [8.5, 8.6, -13]], fov: [38, 34] },
    punch: [{ at: 11.1, amt: 0.12 }],
    render: ({ T }) => <Room T={T} />,
  },
  { at: 11.9, set: "room", look: "nightIn", cam: BOARD_FULL, punch: [{ at: 12.5, amt: 0.1 }], shake: 1.2, render: ({ T }) => <Room T={T} only={NO_FRONT} /> },
  // ── SCENE 2 ──
  { at: 13.45, set: "room", look: "nightIn", cam: WIDE, shake: 0.8, render: ({ T }) => <Room T={T} /> },
  { at: 15.3, set: "room", look: "nightIn", cam: BOARD_MON, shake: 0.6, render: ({ T }) => <Room T={T} only={NO_FRONT} /> },
  { at: 18.2, set: "room", look: "nightIn", cam: { p: [[0.5, 6.8, 9.5], [0.3, 6.4, 8.5]], t: [[0, 3.4, -5], [0, 3.4, -5]], fov: [52, 50] }, render: ({ T }) => <Room T={T} /> },
  { at: 20.6, set: "room", look: "nightIn", cam: fc("arjune", { d: 7.5, push: 1.0, fov: [34, 30] }), punch: [{ at: 21.1, amt: 0.15 }], render: ({ T }) => <Room T={T} /> },
  { at: 22.9, set: "room", look: "nightIn", cam: mc("arjune", { ang: 0.4 }), render: ({ T }) => <Room T={T} /> },
  // reaksi: Godok mikir keras dengar "statistik"
  { at: 24.05, set: "room", look: "nightIn", cam: mc("godok", { d: 10, ang: 0.3, tdy: -0.5 }), render: ({ T }) => <Room T={T} /> },
  { at: 26.0, set: "room", look: "nightIn", cam: { p: [[1.5, 5.6, 6.5], [1.8, 5.4, 5.8]], t: [[6.4, 3.0, -0.3], [6.4, 3.0, -0.3]], fov: [46, 44] }, render: ({ T }) => <Room T={T} /> },
  {
    at: 27.7,
    set: "room",
    look: "nightIn",
    cam: { p: [[4.5, 6.8, 11], [3.8, 6.6, 10]], t: [[-0.8, 6.0, -1], [-0.8, 6.3, -1]], fov: [46, 44] },
    punch: [{ at: 28.35, amt: 0.14 }, { at: 29.55, amt: 0.1 }],
    render: ({ T }) => (
      <>
        <Room T={T} />
        <Choices T={T} />
      </>
    ),
  },
  { at: 30.2, set: "room", look: "nightIn", cam: mc("cindy", { d: 10, tdy: -0.5 }), punch: [{ at: 30.4, amt: 0.16 }], shake: 1.4, render: ({ T }) => <Room T={T} /> },
  {
    at: 32.3,
    set: "nb",
    look: "nightIn",
    cam: { p: [[0.05, 9.8, 8.9], [0.0, 9.5, 8.7]], t: [[0, 0.2, 7.0], [0, 0.2, 7.0]], fov: [54, 51] }, shake: 0.3,
    punch: [{ at: 34.66, amt: 0.05 }],
    render: ({ T }) => (
      <>
        <LivingRoom T={T} board="kisi" />
        <group position={[0, -1.2, 6]}>
          <Notebook T={T} />
        </group>
      </>
    ),
  },
  { at: 36.3, set: "room", look: "nightIn", cam: mc("cindy", { d: 10, ang: 0.5 }), render: ({ T }) => <Room T={T} /> },
  { at: 38.3, set: "room", look: "nightIn", cam: fc("tobel", { d: 9, ang: -0.5, push: 0.8, tdy: -0.6, fov: [38, 34] }), shake: 0.5, render: ({ T }) => <Room T={T} /> },
  { at: 39.6, set: "room", look: "nightIn", cam: mc("pisang", { d: 10, ang: -0.35, tdy: -0.5 }), exposure: 1.4, punch: [{ at: 40.8, amt: 0.1 }], render: ({ T }) => <Room T={T} /> },
  // sudut pandang Pisang: "pameran anak-anak" (Pisang di belakang kamera, disembunyikan)
  { at: 42.0, set: "room", look: "nightIn", cam: { p: [[11, 7.5, -1.2], [10.3, 7.2, -1.0]], t: [[-2.5, 2.8, -2.5], [-2.5, 2.8, -2.5]], fov: [56, 52] }, punch: [{ at: 43.5, amt: 0.12 }], render: ({ T }) => <Room T={T} only={NAMES.filter((x) => x !== "pisang")} /> },
  // ── SCENE 3 ──
  { at: 44.3, set: "room", look: "nightIn", cam: mc("godok", { d: 10, tdy: 0.2, fov: [40, 36] }), punch: [{ at: 45.8, amt: 0.16 }], shake: 1.6, render: ({ T }) => <Room T={T} /> },
  {
    at: 47.8,
    set: "room",
    look: "nightIn",
    cam: { p: [[0, 4.6, 9.5], [0, 4.4, 8.8]], t: [[0, 3.6, 1.8], [0, 3.6, 1.8]], fov: [42, 40] },
    shake: 1.2,
    render: ({ T }) => (
      <>
        <Room T={T} only={["mon", "godok", "zeke"]} />
        <LongWord T={T} />
      </>
    ),
  },
  { at: 50.9, set: "room", look: "nightIn", cam: fc("zeke", { d: 4.5, dy: -1.2, push: 0.6, fov: [44, 40] }), punch: [{ at: 51.0, amt: 0.18 }], shake: 1.5, render: ({ T }) => <Room T={T} /> },
  { at: 53.9, set: "room", look: "nightIn", cam: mc("zeke", { ang: -0.35 }), render: ({ T }) => <Room T={T} /> },
  { at: 56.0, set: "room", look: "nightIn", cam: BOARD_FULL, punch: [{ at: 57.6, amt: 0.06 }], render: ({ T }) => <Room T={T} only={NO_FRONT} /> },
  {
    at: 59.5,
    set: "room",
    look: "nightIn",
    cam: mc("zeke", { d: 10, tdy: -0.3 }),
    punch: [{ at: 60.9, amt: 0.12 }],
    render: ({ T }) => (
      <>
        <Room T={T} />
        <Motes t={T} pos={[head("zeke")[0], head("zeke")[1] + 0.5, head("zeke")[2]]} color="#ffd54a" n={20} r={1.8} h={2.5} />
      </>
    ),
  },
  { at: 61.8, set: "room", look: "nightIn", cam: mc("faw", { d: 10, tdy: -0.6 }), punch: [{ at: 63.4, amt: 0.12 }], render: ({ T }) => <Room T={T} /> },
  {
    at: 63.7,
    set: "nb2",
    look: "nightIn",
    cam: { p: [[0.05, 9.8, 8.9], [0.0, 9.5, 8.7]], t: [[0, 0.2, 7.0], [0, 0.2, 7.0]], fov: [54, 51] }, shake: 0.3,
    render: ({ T }) => (
      <>
        <LivingRoom T={T} board="kisi" />
        <group position={[0, -1.2, 6]}>
          <FawNote T={T} />
        </group>
      </>
    ),
  },
  { at: 66.7, set: "room", look: "nightIn", cam: mc("pisang", { d: 10, tdy: -0.6 }), exposure: 1.4, shake: 0.5, render: ({ T }) => <Room T={T} /> },
  { at: 68.9, set: "room", look: "nightIn", cam: { p: [[10.6, 6.6, 2.4], [10.2, 6.4, 1.9]], t: [[3.6, 3.4, -4.6], [3.6, 3.4, -4.6]], fov: [42, 40] }, exposure: 1.2, punch: [{ at: 70.9, amt: 0.14 }], render: ({ T }) => <Room T={T} /> },
  { at: 71.3, set: "room", look: "nightIn", cam: mc("yin", { d: 9.5, ang: -0.4 }), shake: 0.5, render: ({ T }) => <Room T={T} only={NAMES.filter((x) => x !== "pisang")} /> },
  { at: 72.4, set: "room", look: "nightIn", cam: fc("yin", { d: 6.5, ang: 0.4, push: 1.6, fov: [32, 28] }), shake: 0.3, exposure: 0.85, render: ({ T }) => <Room T={T} /> },
  { at: 74.4, set: "room", look: "nightIn", cam: fc("yin", { d: 4.5, dy: -1.4, push: 0.6, ang: -0.3, fov: [44, 40] }), shake: 0.6, exposure: 0.8, render: ({ T }) => <Room T={T} /> },
  {
    at: 76.6,
    set: "room",
    look: "nightIn",
    cam: WIDE,
    shake: 2.2,
    render: ({ T }) => (
      <>
        <Room T={T} />
      </>
    ),
  },
  { at: 77.7, set: "room", look: "nightIn", cam: { p: [[0, 4.6, 2.8], [0, 4.4, 2.0]], t: [[0, 3.4, -5.4], [0, 3.4, -5.4]], fov: [40, 38] }, shake: 2.0, render: ({ T }) => <Room T={T} /> },
  { at: 80.4, set: "room", look: "nightIn", cam: { p: [[1.5, 4.2, 0.0], [1.0, 4.0, -0.8]], t: [[-1.05, 3.7, -5.4], [-1.05, 3.7, -5.4]], fov: [44, 40] }, punch: [{ at: 82.0, amt: 0.12 }], shake: 1.8, render: ({ T }) => <Room T={T} /> },
  // ── SCENE 4: jam 3 pagi ──
  {
    at: 82.5,
    set: "room",
    look: "nightIn",
    cam: { p: [[7.0, 8.0, -5.0], [7.6, 8.3, -6.8]], t: [[8.5, 8.6, -13], [8.5, 8.6, -13]], fov: [38, 36] },
    punch: [{ at: 82.6, amt: 0.08 }, { at: 83.7, amt: 0.1 }],
    render: ({ T }) => (
      <>
        <Room T={T} />
        <BigClock T={T} />
      </>
    ),
  },
  { at: 84.3, set: "room", look: "nightIn", cam: mc("mon", { d: 11, dy: 4.5, tdy: -0.6 }), render: ({ T }) => <Room T={T} /> },
  { at: 86.9, set: "room", look: "nightIn", cam: { p: [[0.5, 6.2, 5.8], [0.3, 5.8, 4.8]], t: [[0, 3.2, -4.5], [0, 3.2, -4.5]], fov: [54, 50] }, render: ({ T }) => <Room T={T} /> },
  { at: 89.3, set: "room", look: "nightIn", cam: mc("mon", { d: 10, dy: 4.2, tdy: -0.4 }), punch: [{ at: 90.0, amt: 0.14 }], render: ({ T }) => <Room T={T} /> },
  // montase hafalan kilat
  { at: 90.8, ...montage("godok") },
  { at: 91.35, ...montage("zeke") },
  { at: 91.9, ...montage("arjune") },
  { at: 92.45, ...montage("cindy") },
  { at: 93.0, ...montage("faw") },
  { at: 93.5, ...montage("yin", ["pisang"]) },
  { at: 93.95, ...montage("pisang") },
  { at: 94.4, set: "room", look: "nightIn", cam: { p: [[8, 10.8, 11.5], [5, 9.5, 8]], t: [[-3, 4, -4.5], [-3, 4, -4.5]], fov: [62, 56] }, render: ({ T }) => <Room T={T} /> },
  // ── SCENE 5: koridor pagi ──
  // shot pembuka koridor kosong saat layar terang lagi (waktu shot 95.25–95.30 direntang ±1,6 dtk VO lewat pace.json)
  { at: 95.25, set: "hall", look: "golden", cam: { p: [[2.2, 7.6, 12], [1.8, 7.2, 8.5]], t: [[-0.8, 3.2, -30], [-0.8, 3.2, -30]], fov: [50, 48], ease: "lin" }, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} only={[]} /> },
  {
    at: 95.3,
    set: "hall",
    look: "golden",
    cam: shift({ p: [[1.5, 6.5, 20], [1.0, 5.5, 15]], t: [[0, 3.6, -2], [0, 3.6, -2]], fov: [44, 40], ease: "lin" }, [zOff(95.3), zOff(98)]),
    shadow: { min: [-40, -2, -60], max: [40, 30, 40] },
    render: ({ T }) => <Hall T={T} />,
  },
  { at: 98.0, set: "hall", look: "golden", cam: cc("zeke", 98, 101, { d: 9, tdy: -0.8, push: 1 }), shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 101.0, set: "hall", look: "golden", cam: cc("zeke", 101, 103.3, { d: 9.5, push: 0.8, fov: [36, 33], tdy: -0.6 }), punch: [{ at: 101.4, amt: 0.14 }], shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 103.3, set: "hall", look: "golden", cam: cc("godok", 103.3, 104.7, { d: 9.5, ang: -0.2, push: 0.3, fov: [36, 34], tdy: -0.6 }), punch: [{ at: 104.0, amt: 0.12 }], shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  // rombongan sok yakin berjalan (tampak depan)
  { at: 104.7, set: "hall", look: "golden", cam: shift({ p: [[2.4, 5.2, 12.5], [2.1, 5.0, 11.5]], t: [[-0.4, 3.6, -2], [-0.4, 3.6, -2]], fov: [44, 42] }, [zOff(104.7), zOff(106.6)]), shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 106.6, set: "hall", look: "golden", cam: { p: [[-0.2, 7.2, -4.5], [-0.2, 7.0, -3.8]], t: [[-0.6, 3.8, 12], [-0.6, 3.8, 8]], fov: [40, 38] }, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 109.8, set: "hall", look: "golden", cam: cc("yaya", 109.8, 112.8, { d: 4.6, push: 0.5, fov: [48, 45], tdy: -0.6 }), punch: [{ at: 111.5, amt: 0.12 }], shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 112.8, set: "hall", look: "golden", cam: cc("arjune", 112.8, 115.2, { d: 9, ang: 0.3, push: 0.6, fov: [38, 35], tdy: -0.5 }), shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 115.2, set: "hall", look: "golden", cam: { p: [[2.8, 6.8, 11.5], [2.4, 6.6, 10.8]], t: [[-1, 3.6, -1], [-1, 3.6, -1]], fov: [42, 40] }, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 118.2, set: "hall", look: "golden", cam: { p: [[-7.6, 4.8, 2.0], [-7.2, 4.7, 1.9]], t: [[-1.0, 3.9, 1.8], [-1.0, 3.9, 1.8]], fov: [52, 50] }, shake: 0.4, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 120.3, set: "hall", look: "golden", cam: { p: [[-1.7, 3.95, -1.75], [-1.7, 3.9, -1.55]], t: [[-1.7, 3.47, 1.36], [-1.7, 3.47, 1.36]], fov: [44, 41] }, shake: 0.3, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} only={NAMES.filter((n) => n !== "godok")} /> },
  { at: 123.6, set: "hall", look: "golden", cam: cc("godok", 123.6, 126.6, { d: 10, ang: 0.6, push: 0.8, fov: [36, 33], tdy: -0.6 }), shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 126.6, set: "hall", look: "golden", cam: { p: [[-7.4, 5.4, 1.2], [-7.0, 5.2, 1.6]], t: [[-0.8, 3.8, 1.8], [-0.8, 3.8, 1.8]], fov: [50, 48] }, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 129.1, set: "hall", look: "golden", cam: { p: [[0.6, 9.0, -1.0], [0.6, 8.8, -0.65]], t: [[-0.6, 3.6, 3.3], [-0.6, 3.6, 3.3]], fov: [44, 42] }, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  // reaksi rombongan dari balik bahu Yaya ("baru diuji…")
  { at: 130.45, set: "hall", look: "golden", cam: cc("godok", 130.45, 131.3, { d: 8.5, ang: -0.45, push: 0.5, fov: [36, 34], tdy: -0.5 }), shake: 0.6, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 131.3, set: "hall", look: "golden", cam: { p: [[0.6, 8.75, -0.55], [0.6, 8.6, -0.3]], t: [[-0.6, 3.6, 3.3], [-0.6, 3.6, 3.3]], fov: [42, 40] }, punch: [{ at: 131.4, amt: 0.14 }], shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 132.4, set: "hall", look: "golden", cam: { p: [[3.5, 9.0, 11], [3.2, 8.6, 10]], t: [[0, 3.2, -2], [0, 3.2, -2]], fov: [46, 44] }, punch: [{ at: 132.45, amt: 0.2 }], shake: 0, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 133.5, set: "hall", look: "golden", cam: { p: [[0, 10.2, 9], [0, 10.4, 8]], t: [[0, 0.5, -3], [0, 0.5, -3]], fov: [55, 55] }, shake: 1.8, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
  { at: 135.3, set: "hall", look: "golden", cam: { p: [[2.2, 4.6, 1.5], [3.0, 9.6, 8]], t: [[2.6, 3.9, -6.5], [1.5, 2.0, -4]], fov: [40, 50], ease: "io" }, shake: 0.5, shadow: { min: [-40, -2, -60], max: [40, 30, 40] }, render: ({ T }) => <Hall T={T} /> },
];
