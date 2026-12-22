// RobMotion — penggerak shot. Tiap shot menyebut set, look cahaya, gerak kamera (dengan goyang
// handheld dan punch-in), lalu merender aktornya. Potongan keras, caption satu kata kuning.
//
// Pakai: const { Film, seconds } = createFilm({ shots, captions, vo, offset, voLen });
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PCFShadowMap } from "three";
import { Stage, type Look, type ShadowBox, type Shot } from "./Panggung.tsx";
import { SkyDome, skyTime, useSkyEnvironment, type SkyColors } from "./Langit.tsx";
import { Voiceover } from "./Voiceover.tsx";
import { setWaterTime } from "./mats.ts";
import type { Captions } from "./captions.ts";
import { clamp, easeInOut, easeOut, lerp, pop, v3lerp, wobble, type V3 } from "./util.ts";

// ── Look cahaya ─────────────────────────────────────────────────────────────
export type LookId = "day" | "golden" | "dusk" | "night" | "interior" | "nightIn" | "rain";
type LookDef = { sky: SkyColors; sun: V3; sunColor: string; sunI: number; exposure: number; fog: number; env: number; rim?: Look["rim"] };
export const LOOKS: Record<LookId, LookDef> = {
  day: {
    sky: { zenith: "#3f86d8", horizon: "#cfe6f7", glow: "#fff6e0", halo: "#ffffff", ground: "#7a8a5a", sunDisk: 14, clouds: 0.62 },
    sun: [0.45, 0.78, 0.55],
    sunColor: "#fff3e0",
    sunI: 3.1,
    exposure: 1.0,
    fog: 0.0016,
    env: 0.68,
    rim: { color: "#e8f4ff", I: 0.7 },
  },
  golden: {
    sky: { zenith: "#4a78c0", horizon: "#ffe2bf", glow: "#ffb86b", halo: "#fff1d0", ground: "#7a6a4a", sunDisk: 18, clouds: 0.5 },
    sun: [-0.55, 0.32, 0.75],
    sunColor: "#ffdcae",
    sunI: 3.4,
    exposure: 0.98,
    fog: 0.0019,
    env: 0.8,
    rim: { color: "#ffd9a0", I: 1.5 },
  },
  dusk: {
    sky: { zenith: "#2b3f78", horizon: "#f08a5d", glow: "#ff8a4a", halo: "#ffd0a0", ground: "#4a3a3a", sunDisk: 22, clouds: 0.55 },
    sun: [-0.5, 0.12, 0.85],
    sunColor: "#ff9a5a",
    sunI: 2.6,
    exposure: 0.95,
    fog: 0.0022,
    env: 0.6,
    rim: { color: "#ffb080", I: 1.3 },
  },
  night: {
    sky: { zenith: "#0b1430", horizon: "#2a3a6a", glow: "#8fa8ff", halo: "#dfe8ff", ground: "#141a26", sunDisk: 10, clouds: 0.3 },
    sun: [0.3, 0.6, -0.7],
    sunColor: "#9fb6ff",
    sunI: 1.1,
    exposure: 1.0,
    fog: 0.002,
    env: 0.45,
    rim: { color: "#a9c2ff", I: 1.2 },
  },
  interior: {
    sky: { zenith: "#9cc4e8", horizon: "#f3e6cf", glow: "#fff0d0", halo: "#ffffff", ground: "#8a6a4a", sunDisk: 0, softbox: "#fff1dc" },
    sun: [0.35, 0.8, 0.5],
    sunColor: "#fff6ea",
    sunI: 1.25,
    exposure: 0.98,
    fog: 0,
    env: 0.55,
    rim: { color: "#ffe6c4", I: 1.25 },
  },
  // hujan mendung: langit abu kebiruan, bayangan lembut
  rain: {
    sky: { zenith: "#5d6f86", horizon: "#a9b9c8", glow: "#c9d6e2", halo: "#d8e2ea", ground: "#56606a", sunDisk: 0, clouds: 0.85 },
    sun: [0.35, 0.8, 0.5],
    sunColor: "#dfe9f5",
    sunI: 1.3,
    exposure: 0.95,
    fog: 0.006,
    env: 0.8,
    rim: { color: "#dcecff", I: 1.5 },
  },
  // ruangan malam: lampu rumah hangat, cahaya bulan kebiruan lewat jendela
  nightIn: {
    sky: { zenith: "#1a2a52", horizon: "#3a4a7a", glow: "#8fa8ff", halo: "#dfe8ff", ground: "#2a2230", sunDisk: 0, softbox: "#7f95d8" },
    sun: [0.35, 0.8, 0.5],
    sunColor: "#b8c8ff",
    sunI: 0.45,
    exposure: 0.95,
    fog: 0,
    env: 0.4,
    rim: { color: "#8fb0ff", I: 0.9 },
  },
};
const isIn = (id: LookId) => id === "interior" || id === "nightIn";

// ── Definisi shot ───────────────────────────────────────────────────────────
export type Ctx = { tl: number; u: number; T: number; dur: number };
export type ShotDef = {
  /** Detik VO saat shot mulai (potongan keras). */
  at: number;
  /** Nama set (untuk cache bayangan). */
  set: string;
  look?: LookId;
  /** Kamera dari [awal, akhir]: posisi p, target t, fov. */
  cam: { p: [V3, V3]; t: [V3, V3]; fov: [number, number]; ease?: "io" | "out" | "lin"; roll?: number };
  /** Kekuatan goyang handheld (default 1, 0 = tripod). */
  shake?: number;
  /** Punch-in: zoom cepat di detik VO `at`, sebesar `amt` (0.1–0.2). */
  punch?: { at: number; amt: number }[];
  dof?: number;
  exposure?: number;
  /** Pengali cahaya tepi (default 1). */
  rim?: number;
  shadow?: { min: V3; max: V3 };
  render: (c: Ctx) => React.ReactNode;
};

const SHADOWS = new Map<string, ShadowBox>();
const shadowFor = (key: string, sun: V3, min: V3, max: V3) => {
  const k = key + sun.join();
  let b = SHADOWS.get(k);
  if (!b) SHADOWS.set(k, (b = { min, max, mapWidth: 4096, sun }));
  return b;
};

const shotAt = (shots: ShotDef[], T: number, end: number) => {
  let i = 0;
  for (let k = 0; k < shots.length; k++) if (shots[k].at <= T) i = k;
  const s = shots[i];
  const stop = i + 1 < shots.length ? shots[i + 1].at : end;
  return { s, tl: T - s.at, dur: stop - s.at };
};

const cameraFor = (s: ShotDef, tl: number, dur: number, T: number): Shot => {
  const c = s.cam;
  const ez = c.ease === "lin" ? (x: number) => x : c.ease === "out" ? easeOut : easeInOut;
  const u = ez(clamp(tl / Math.max(0.01, dur)));
  let pos = v3lerp(c.p[0], c.p[1], u);
  let target = v3lerp(c.t[0], c.t[1], u);
  let fov = lerp(c.fov[0], c.fov[1], u);
  for (const p of s.punch ?? []) {
    const k = tl - (p.at - s.at);
    if (k > 0) fov *= 1 - p.amt * pop(k / 0.18) * (1 - 0.25 * clamp((k - 0.18) / 0.6));
  }
  const sh = s.shake ?? 1;
  const dist = Math.hypot(pos[0] - target[0], pos[1] - target[1], pos[2] - target[2]);
  const a = 0.006 * dist * sh;
  const seed = s.at * 13.7;
  pos = [pos[0] + wobble(T, seed) * a, pos[1] + wobble(T, seed + 4) * a * 0.7, pos[2] + wobble(T, seed + 9) * a * 0.5];
  target = [target[0] + wobble(T * 0.8, seed + 2) * a * 0.8, target[1] + wobble(T * 0.8, seed + 6) * a * 0.6, target[2]];
  const roll = wobble(T * 0.6, seed + 11) * 0.006 * sh + (c.roll ?? 0);
  return { pos, target, fov, roll, near: 0.15, far: 4000, focus: dist, aperture: s.dof ?? (isIn(s.look ?? "day") ? 0.00026 : 0), maxBlur: (s.dof ?? 1) ? 0.005 : 0 };
};

const Scene: React.FC<{ shots: ShotDef[]; T: number; end: number; frame: number }> = ({ shots, T, end, frame }) => {
  const envs: Record<LookId, ReturnType<typeof useSkyEnvironment>> = {
    day: useSkyEnvironment(LOOKS.day.sun, LOOKS.day.sky, LOOKS.day.env),
    golden: useSkyEnvironment(LOOKS.golden.sun, LOOKS.golden.sky, LOOKS.golden.env),
    dusk: useSkyEnvironment(LOOKS.dusk.sun, LOOKS.dusk.sky, LOOKS.dusk.env),
    night: useSkyEnvironment(LOOKS.night.sun, LOOKS.night.sky, LOOKS.night.env),
    interior: useSkyEnvironment(LOOKS.interior.sun, LOOKS.interior.sky, LOOKS.interior.env),
    rain: useSkyEnvironment(LOOKS.rain.sun, LOOKS.rain.sky, LOOKS.rain.env),
    nightIn: useSkyEnvironment(LOOKS.nightIn.sun, LOOKS.nightIn.sky, LOOKS.nightIn.env),
  };
  const { s, tl, dur } = shotAt(shots, T, end);
  const id: LookId = s.look ?? "day";
  const L = LOOKS[id];
  setWaterTime(T);
  skyTime.value = T;
  const look: Look = {
    sun: L.sun,
    sunColor: L.sunColor,
    sunI: L.sunI,
    exposure: L.exposure * (s.exposure ?? 1),
    fog: L.fog > 0 ? { color: L.sky.horizon, density: L.fog } : null,
    background: L.sky.horizon,
    environment: envs[id],
    envIntensity: 1,
    ao: isIn(id) ? 0.6 : 0.5,
    bloom: isIn(id) ? 0.08 : 0.12,
    vignette: 0.24,
    saturation: 1.1,
    rim: s.rim === undefined ? L.rim : L.rim && { ...L.rim, I: L.rim.I * s.rim },
  };
  const box = s.shadow ?? { min: [-60, -2, -60] as V3, max: [60, 30, 60] as V3 };
  const sb = shadowFor(s.set + id + box.min.join() + box.max.join(), L.sun, box.min, box.max);
  return (
    <Stage shot={cameraFor(s, tl, dur, T)} look={look} shadowBox={sb} frame={frame}>
      {!isIn(id) ? <SkyDome key={id} sun={L.sun} colors={L.sky} /> : null}
      {s.render({ tl, u: clamp(tl / dur), T, dur })}
    </Stage>
  );
};

// ── Caption ─────────────────────────────────────────────────────────────────
const FONT = "RobCaption";
let fontLoad: Promise<void> | null = null;
const loadFont = () =>
  (fontLoad ??= new FontFace(FONT, `url(${staticFile("fonts/jakarta-800.ttf")}) format("truetype")`, { weight: "800" }).load().then((ff) => {
    (document.fonts as unknown as { add(f: FontFace): void }).add(ff);
  }));

export type CaptionStyle = { color: string; stroke: string; size: number; top: number };
const DEFAULT_CAPTION: CaptionStyle = { color: "#ffd21f", stroke: "#1b1206", size: 92, top: 0.69 };

const Caption: React.FC<{ T: number; captions: Captions; st: CaptionStyle }> = ({ T, captions, st }) => {
  const w = captions.wordAt(T);
  if (!w) return null;
  const k = clamp((T - w.s) / 0.12);
  const sc = 0.82 + 0.18 * easeOut(k) + 0.06 * Math.sin(k * Math.PI);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1920 * st.top, textAlign: "center", transform: `scale(${sc})`, transformOrigin: "50% 50%" }}>
      <span
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: st.size,
          color: st.color,
          WebkitTextStroke: `${Math.round(st.size * 0.15)}px ${st.stroke}`,
          paintOrder: "stroke fill",
          textShadow: "0 6px 0 rgba(0,0,0,0.35), 0 0 24px rgba(0,0,0,0.25)",
          letterSpacing: -1,
        }}
      >
        {w.w}
      </span>
    </div>
  );
};

// ── Film ────────────────────────────────────────────────────────────────────
export type FilmConfig = {
  shots: ShotDef[];
  captions: Captions;
  /** File VO di public/, mis. "audio/vo.wav". Kosongkan untuk film tanpa VO. */
  vo?: string;
  /** VO mulai sekian detik setelah film mulai. */
  offset: number;
  /** Panjang VO (detik) dari ffprobe. */
  voLen: number;
  /** Ekor setelah VO selesai. */
  tail?: number;
  caption?: Partial<CaptionStyle>;
  /** Opsional: petakan waktu VO ke waktu shot (mis. bila satu baris VO diganti dengan yang lebih panjang). Caption tetap memakai waktu VO. */
  remap?: (T: number) => number;
  /** Opsional: kegelapan layar 0..1 menurut waktu VO, untuk transisi pudar ke hitam antar adegan (caption tetap di atasnya). */
  dip?: (T: number) => number;
  /** Opsional: kilat putih 0..1 menurut waktu VO (jepretan kamera, kilas balik). */
  flash?: (T: number) => number;
  /** Opsional: lapisan 2D di atas gambar 3D, di bawah caption (kanvas 1080x1920). */
  overlay?: (T: number) => React.ReactNode;
  /** Lama pudar di awal/akhir film (default 0.15 / 0.6; 0 = potongan keras, untuk video yang berulang). */
  fadeIn?: number;
  fadeOut?: number;
};

export type FilmProps = { withVo?: boolean; startAt?: number };

export const createFilm = (cfg: FilmConfig) => {
  const tail = cfg.tail ?? 1.2;
  const end = cfg.voLen + tail;
  const seconds = cfg.offset + end;
  const st = { ...DEFAULT_CAPTION, ...cfg.caption };
  const Film: React.FC<FilmProps> = ({ withVo = true, startAt = 0 }) => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();
    const [handle] = useState(() => delayRender("font caption"));
    const [ready, setReady] = useState(false);
    useEffect(() => {
      loadFont().then(() => {
        setReady(true);
        continueRender(handle);
      });
    }, [handle]);
    const T = frame / fps + startAt - cfg.offset;
    const fi = cfg.fadeIn ?? 0.15, fo = cfg.fadeOut ?? 0.6;
    const fade = Math.min(fi ? clamp((frame / fps + startAt) / fi) : 1, fo ? clamp((end - T) / fo) : 1);
    return (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        {ready ? (
          <>
            <ThreeCanvas
              width={width}
              height={height}
              shadows={{ type: PCFShadowMap }}
              dpr={1}
              gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }}
              camera={{ fov: 40, near: 0.15, far: 4000, position: [0, 5, 20] }}
            >
              <Scene shots={cfg.shots} T={cfg.remap ? cfg.remap(T) : T} end={cfg.remap ? cfg.remap(end) : end} frame={frame} />
            </ThreeCanvas>
            {cfg.flash && cfg.flash(T) > 0 ? <AbsoluteFill style={{ backgroundColor: "#fff", opacity: clamp(cfg.flash(T)) }} /> : null}
            {cfg.dip && cfg.dip(T) > 0 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: clamp(cfg.dip(T)) }} /> : null}
            <div style={{ position: "absolute", inset: 0, width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: "0 0" }}>
              {cfg.overlay?.(T)}
              <Caption T={T} captions={cfg.captions} st={st} />
            </div>
          </>
        ) : null}
        <AbsoluteFill style={{ backgroundColor: "#000", opacity: 1 - fade }} />
        {withVo && cfg.vo ? <Voiceover src={cfg.vo} offset={cfg.offset - startAt} /> : null}
      </AbsoluteFill>
    );
  };
  return { Film, seconds };
};
