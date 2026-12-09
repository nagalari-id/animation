// Operasi SKS — properti & set: ruang tamu markas (malam) dan koridor sekolah (pagi).
import React, { useMemo } from "react";
import { CanvasTexture, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace } from "three";
import { box, cyl, sphere } from "../../engine/geo.ts";
import { glow, plastic, textured } from "../../engine/mats.ts";
import { S } from "../../engine/parts.tsx";
import { clamp, mulberry32, type V3 } from "../../engine/util.ts";

// ── tekstur tulisan (papan tulis, layar HP, jam, kartu) ─────────────────────
type Line = { t: string; size: number; color?: string; y?: number; x?: number; align?: CanvasTextAlign };
const texCache = new Map<string, MeshStandardMaterial | MeshBasicMaterial>();
export const textMat = (key: string, w: number, h: number, bg: string, lines: Line[], opts: { basic?: boolean; border?: string; transparent?: boolean; draw?: (g: CanvasRenderingContext2D) => void } = {}) => {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  if (bg !== "none") {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
  }
  if (opts.border) {
    g.strokeStyle = opts.border;
    g.lineWidth = 14;
    g.strokeRect(7, 7, w - 14, h - 14);
  }
  if (opts.draw) opts.draw(g);
  let y = 0;
  for (const l of lines) {
    g.font = `800 ${l.size}px RobCaption, sans-serif`;
    g.fillStyle = l.color ?? "#1a1a1a";
    g.textAlign = l.align ?? "center";
    g.textBaseline = "middle";
    y = l.y ?? y + l.size * 1.25;
    g.fillText(l.t, l.x ?? w / 2, y);
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  const m = opts.basic
    ? new MeshBasicMaterial({ map: tex, transparent: !!opts.transparent, side: DoubleSide, toneMapped: false })
    : new MeshStandardMaterial({ map: tex, roughness: 0.6, transparent: !!opts.transparent });
  texCache.set(key, m);
  return m;
};

/** Panel datar bertulisan (normal +Z). */
export const Card: React.FC<{ m: MeshStandardMaterial | MeshBasicMaterial; w: number; h: number; pos?: V3; rot?: V3; s?: number }> = ({ m, w, h, pos = [0, 0, 0], rot = [0, 0, 0], s = 1 }) => (
  <mesh geometry={box(w, h, 0.02, 0.005)} material={[m, m, m, m, m, m]} position={pos} rotation={rot} scale={s} />
);

// ── benda kecil ─────────────────────────────────────────────────────────────
/** Buku paket tebal tersegel plastik bening mengilap. */
export const WrappedBook: React.FC<{ pos: V3; color: string; label: string; yaw?: number; s?: number }> = ({ pos, color, label, yaw = 0, s = 1 }) => {
  const cover = textMat(`cover-${label}-${color}`, 512, 680, color, [
    { t: label, size: 86, color: "#ffffff", y: 230 },
    { t: "KELAS XI", size: 48, color: "#ffffffcc", y: 330 },
    { t: "SEMESTER 1", size: 40, color: "#ffffffaa", y: 400 },
  ], { border: "#ffffff55" });
  const shrink = useMemo(() => new MeshStandardMaterial({ color: "#ffffff", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, envMapIntensity: 2.5 }), []);
  return (
    <group position={pos} rotation={[0, yaw, 0]} scale={s}>
      <mesh geometry={box(2.4, 0.55, 3.2, 0.04)} material={plastic(color, 0.6)} position={[0, 0.28, 0]} castShadow />
      <mesh geometry={box(2.3, 0.5, 3.1, 0.02)} material={plastic("#f4eedd", 0.8)} position={[0.06, 0.28, 0]} />
      <Card m={cover} w={2.36} h={3.16} pos={[0, 0.565, 0]} rot={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={box(2.52, 0.66, 3.32, 0.12)} material={shrink} position={[0, 0.3, 0]} />
      {/* kilap plastik */}
      <mesh geometry={box(0.12, 0.01, 2.6, 0.005)} material={glow("#ffffff", 1.4)} position={[-0.5, 0.64, 0.1]} rotation={[0, 0.5, 0]} />
      <mesh geometry={box(0.06, 0.01, 1.6, 0.005)} material={glow("#ffffff", 1.2)} position={[0.4, 0.64, -0.2]} rotation={[0, 0.5, 0]} />
    </group>
  );
};

export const Cup: React.FC<{ pos?: V3; s?: number; color?: string }> = ({ pos = [0, 0, 0], s = 1, color = "#ffffff" }) => (
  <group position={pos} scale={s}>
    <mesh geometry={cyl(0.32, 0.26, 0.7, 20)} material={plastic(color, 0.4)} position={[0, 0.35, 0]} castShadow />
    <mesh geometry={cyl(0.28, 0.28, 0.02, 20)} material={plastic("#4a2a14", 0.2)} position={[0, 0.66, 0]} />
    <mesh geometry={box(0.1, 0.36, 0.22, 0.04)} material={plastic(color, 0.4)} position={[0.36, 0.38, 0]} />
  </group>
);

export const Paper: React.FC<{ pos?: V3; rot?: V3; s?: number; lines?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], s = 1, lines = 6 }) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh geometry={box(1.2, 0.02, 1.6, 0.005)} material={plastic("#fbfaf4", 0.9)} castShadow />
    {Array.from({ length: lines }, (_, i) => (
      <mesh key={i} geometry={box(0.8 - (i % 3) * 0.15, 0.01, 0.05, 0.002)} material={plastic("#3a4a7a", 0.9)} position={[-0.05, 0.015, -0.55 + i * 0.2]} />
    ))}
  </group>
);

export const Marker: React.FC<{ color: string; pos?: V3; rot?: V3 }> = ({ color, pos = [0, 0, 0], rot = [0, 0, 0] }) => (
  <group position={pos} rotation={rot}>
    <mesh geometry={box(0.22, 0.9, 0.22, 0.06)} material={plastic(color, 0.35)} castShadow />
    <mesh geometry={box(0.18, 0.25, 0.18, 0.05)} material={plastic("#2a2a2a", 0.5)} position={[0, 0.55, 0]} />
  </group>
);

export const SauceBottle: React.FC<{ capOff?: number }> = ({ capOff = 0 }) => (
  <group>
    <mesh geometry={cyl(0.32, 0.34, 1.2, 16)} material={plastic("#c8161d", 0.3)} position={[0, 0.6, 0]} castShadow />
    <mesh geometry={cyl(0.12, 0.3, 0.3, 16)} material={plastic("#c8161d", 0.3)} position={[0, 1.35, 0]} />
    <mesh geometry={cyl(0.16, 0.16, 0.24, 16)} material={plastic("#ffd21f", 0.4)} position={[capOff * 0.5, 1.62 + capOff * 0.8, 0]} rotation={[0, 0, capOff * 2]} />
    <mesh geometry={box(0.5, 0.4, 0.02, 0.01)} material={plastic("#ffffff", 0.6)} position={[0, 0.65, 0.34]} />
  </group>
);

/** HP di tangan (normal layar −Y lokal tangan ⇒ menghadap ke depan saat lengan terangkat). */
export const PhoneInHand: React.FC<{ screen: MeshStandardMaterial | MeshBasicMaterial; a: number }> = ({ screen, a }) => (
  <group rotation={[a, 0, 0]}>
    <group position={[0, 0.55, 0.3]}>
      <mesh geometry={box(0.8, 1.6, 0.1, 0.06)} material={plastic("#1a1a1e", 0.3)} />
      <Card m={screen} w={0.72} h={1.46} pos={[0, 0, 0.06]} />
    </group>
  </group>
);

export const scheduleScreen = () =>
  textMat("phone-schedule-v3", 520, 1040, "#c9d3e0", [
    { t: "JADWAL UAS", size: 70, color: "#ffffff", y: 95 },
    { t: "HARI INI", size: 54, color: "#ffd21f", y: 175 },
    { t: "07.30", size: 46, color: "#c8161d", y: 290 },
    { t: "PENJASKES", size: 64, color: "#111111", y: 350 },
    { t: "Lari keliling", size: 42, color: "#2a2a2a", y: 415 },
    { t: "lapangan 10x", size: 42, color: "#2a2a2a", y: 465 },
    { t: "10.00", size: 46, color: "#c8161d", y: 580 },
    { t: "SENI BUDAYA", size: 60, color: "#111111", y: 640 },
    { t: "Nyanyi lagu daerah", size: 42, color: "#2a2a2a", y: 705 },
    { t: "MINGGU DEPAN:", size: 46, color: "#c8161d", y: 840 },
    { t: "MTK & BIOLOGI", size: 58, color: "#111111", y: 910 },
  ], {
    basic: true,
    draw: (g) => {
      g.fillStyle = "#0f3a73";
      g.fillRect(0, 0, 520, 220);
      g.fillStyle = "#e4e9f0";
      g.fillRect(24, 240, 472, 260);
      g.fillRect(24, 530, 472, 220);
      g.fillStyle = "#ffe7a8";
      g.fillRect(24, 785, 472, 175);
    },
  });

// ── efek kecil ──────────────────────────────────────────────────────────────
/** Huruf Z mengambang (tidur). */
export const Zzz: React.FC<{ t: number; pos: V3; s?: number }> = ({ t, pos, s = 1 }) => {
  const m = textMat("zzz", 128, 128, "none", [{ t: "Z", size: 110, color: "#9fd0ff", y: 66 }], { basic: true, transparent: true });
  return (
    <group position={pos} scale={s}>
      {[0, 1, 2].map((i) => {
        const k = ((t * 0.7 + i / 3) % 1 + 1) % 1;
        return <Card key={i} m={m} w={0.7} h={0.7} pos={[k * 1.2 + Math.sin(k * 6) * 0.2, k * 2, 0]} s={0.6 + k * 0.8} />;
      })}
    </group>
  );
};

/** Asap kepala (otak ngebul). */
export const Smoke: React.FC<{ t: number; pos: V3; amt?: number; color?: string }> = ({ t, pos, amt = 1, color = "#cfcfd4" }) => {
  const mats = useMemo(() => Array.from({ length: 10 }, () => new MeshStandardMaterial({ color, roughness: 1, transparent: true, opacity: 0.8 })), [color]);
  if (t < 0) return null;
  return (
    <group position={pos}>
      {mats.map((m, i) => {
        const k = ((t * 0.9 + i / 10) % 1 + 1) % 1;
        m.opacity = amt * 0.85 * Math.sin(k * Math.PI);
        return <mesh key={i} geometry={box(1, 1, 1, 0.3)} material={m} position={[Math.sin(i * 2.3 + t) * 0.5 * k, k * 3, Math.cos(i * 1.7) * 0.3 * k]} scale={0.3 + k * 0.7} rotation={[i, t + i, 0]} />;
      })}
    </group>
  );
};

/** Partikel bercahaya berwarna (aura Yin / semangat). */
export const Motes: React.FC<{ t: number; pos: V3; color: string; n?: number; r?: number; h?: number; amt?: number; seed?: number }> = ({ t, pos, color, n = 24, r = 2, h = 3, amt = 1, seed = 5 }) => {
  const parts = useMemo(() => {
    const rr = mulberry32(seed);
    return Array.from({ length: n }, () => ({ a: rr() * 6.28, rad: 0.3 + rr() * r, sp: 0.3 + rr() * 0.6, ph: rr(), s: 0.04 + rr() * 0.06 }));
  }, [n, r, seed]);
  const m = useMemo(() => new MeshBasicMaterial({ color, transparent: true, toneMapped: false }), [color]);
  m.opacity = amt;
  return (
    <group position={pos}>
      {parts.map((p, i) => {
        const k = ((t * p.sp + p.ph) % 1 + 1) % 1;
        const a = p.a + t * 0.6;
        return <mesh key={i} geometry={box(1, 1, 1, 0.1)} material={m} position={[Math.cos(a) * p.rad, k * h, Math.sin(a) * p.rad]} scale={p.s * Math.sin(k * Math.PI)} />;
      })}
    </group>
  );
};

/** Kertas beterbangan (angin dingin). */
export const FlyingPapers: React.FC<{ t: number; n?: number; area?: number }> = ({ t, n = 16, area = 10 }) => {
  const parts = useMemo(() => {
    const rr = mulberry32(31);
    return Array.from({ length: n }, () => ({ x: (rr() - 0.5) * area, z: (rr() - 0.5) * area, y: 1 + rr() * 4, sp: 2 + rr() * 4, ph: rr() * 6 }));
  }, [n, area]);
  if (t < 0) return null;
  return (
    <>
      {parts.map((p, i) => (
        <Paper key={i} pos={[p.x + t * p.sp, p.y + Math.sin(t * 3 + p.ph) * 0.8 + t * 0.4, p.z + Math.cos(t * 2 + p.ph)]} rot={[t * 4 + p.ph, t * 3, t * 2 + i]} s={0.7} lines={3} />
      ))}
    </>
  );
};

/** Garis kecepatan anime di latar (montase hafalan). */
export const SpeedBurst: React.FC<{ t: number; color?: string }> = ({ t, color = "#ffb12a" }) => {
  const m = useMemo(() => new MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: 0.85 }), [color]);
  const rays = useMemo(() => {
    const rr = mulberry32(9);
    return Array.from({ length: 28 }, () => ({ a: rr() * Math.PI * 2, len: 6 + rr() * 10, w: 0.12 + rr() * 0.2, ph: rr() }));
  }, []);
  return (
    <group>
      {rays.map((r, i) => {
        const k = ((t * 2.5 + r.ph) % 1 + 1) % 1;
        const d = 4 + k * 14;
        return <mesh key={i} geometry={box(r.w, r.len, 0.05, 0.01)} material={m} position={[Math.cos(r.a) * d, Math.sin(r.a) * d, 0]} rotation={[0, 0, r.a - Math.PI / 2]} />;
      })}
    </group>
  );
};

// ── set: ruang tamu markas ──────────────────────────────────────────────────
export const ROOM = { w: 30, d: 26, h: 12 };

/** Papan tulis dengan tulisan; `step` memunculkan baris demi baris. */
export const boardMat = (variant: "sks" | "kisi" | "foto") => {
  if (variant === "sks")
    return textMat("board-sks", 1024, 640, "#f8f9fb", [
      { t: "OPERASI SKS", size: 120, color: "#e23a2f", y: 150 },
      { t: "Sistem Kebut Semalam", size: 62, color: "#1d4f8c", y: 290 },
      { t: "UAS BESOK!!!", size: 80, color: "#1a1a1a", y: 450 },
    ]);
  if (variant === "kisi")
    return textMat("board-kisi", 1024, 640, "#f8f9fb", [
      { t: "KISI-KISI UAS", size: 104, color: "#1d4f8c", y: 130 },
      { t: "1. Matematika", size: 70, color: "#1a1a1a", y: 280, x: 120, align: "left" },
      { t: "2. Biologi", size: 70, color: "#1a1a1a", y: 400, x: 120, align: "left" },
      { t: "Semangat! ^_^", size: 60, color: "#e23a2f", y: 540 },
    ]);
  return textMat("board-foto", 1024, 640, "#f8f9fb", [
    { t: "FOTOSINTESIS", size: 110, color: "#1a7a3a", y: 130 },
    { t: "= FOTO-FOTO", size: 84, color: "#1a1a1a", y: 290 },
    { t: "+ SINTING", size: 84, color: "#e23a2f", y: 420 },
    { t: "di bawah matahari", size: 58, color: "#e2a01f", y: 545 },
  ]);
};

export const Whiteboard: React.FC<{ pos: V3; variant: "sks" | "kisi" | "foto" }> = ({ pos, variant }) => (
  <group position={pos}>
    {[-1, 1].map((s) => (
      <mesh key={s} geometry={box(0.2, 6.2, 0.2, 0.04)} material={plastic("#9aa0a8", 0.4)} position={[s * 3.6, 3.1, 0]} castShadow />
    ))}
    <mesh geometry={box(7.6, 4.8, 0.2, 0.06)} material={plastic("#c9ced6", 0.4)} position={[0, 5, 0]} castShadow />
    <Card m={boardMat(variant)} w={7.2} h={4.5} pos={[0, 5, 0.12]} />
    <mesh geometry={box(7, 0.16, 0.5, 0.04)} material={plastic("#9aa0a8", 0.4)} position={[0, 2.6, 0.25]} />
  </group>
);

/** Muka jam bulat digambar di kanvas (angka tegak), dipasang sebagai panel datar. */
export const clockFaceMat = () => {
  const key = "clockface-v2";
  return textMat(key, 512, 512, "none", [], { transparent: true, draw: (g) => {
    g.fillStyle = "#2a2a2e"; g.beginPath(); g.arc(256, 256, 250, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fbfaf4"; g.beginPath(); g.arc(256, 256, 222, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1a1a1a"; g.textAlign = "center"; g.textBaseline = "middle";
    for (let h = 1; h <= 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      const big = h % 3 === 0;
      g.font = `800 ${big ? 64 : 40}px RobCaption, sans-serif`;
      g.fillText(String(h), 256 + Math.sin(a) * 175, 256 - Math.cos(a) * 175 + 3);
    }
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 210 : 200;
      g.strokeStyle = "#555"; g.lineWidth = i % 5 ? 3 : 6;
      g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * 218, 256 - Math.cos(a) * 218); g.stroke();
    }
  } });
};

/** Jarum jam: sudut searah jarum jam dari angka 12. */
const Hand: React.FC<{ a: number; len: number; w: number; z: number; color?: string }> = ({ a, len, w, z, color = "#141414" }) => (
  <group rotation={[0, 0, -a]} position={[0, 0, z]}>
    <mesh geometry={box(w, len, 0.04, 0.01)} material={plastic(color)} position={[0, len / 2 - 0.08, 0]} />
  </group>
);

export const Clock: React.FC<{ pos: V3; hour: number; minute: number; s?: number }> = ({ pos, hour, minute, s = 1 }) => {
  const ha = (((hour % 12) + minute / 60) / 12) * Math.PI * 2;
  const ma = (minute / 60) * Math.PI * 2;
  return (
    <group position={pos} scale={s}>
      <mesh geometry={cyl(1.3, 1.3, 0.2, 40)} material={plastic("#2a2a2e", 0.4)} rotation={[Math.PI / 2, 0, 0]} />
      <Card m={clockFaceMat()} w={2.6} h={2.6} pos={[0, 0, 0.12]} />
      <Hand a={ha} len={0.62} w={0.11} z={0.16} />
      <Hand a={ma} len={0.95} w={0.07} z={0.19} />
      <mesh geometry={sphere(0.08, 12, 8)} material={plastic("#e23a2f")} position={[0, 0, 0.22]} />
    </group>
  );
};

/** Jam dinding: CLOCK(T) → jam & menit cerita. */
export const storyTime = (T: number): [number, number] => {
  if (T < 82.6) return [21, Math.floor(40 + (T / 82.6) * 18)];
  if (T < 95) return [3, Math.floor(clamp((T - 82.6) / 12) * 55)];
  return [6, 30];
};

const Sofa: React.FC<{ pos: V3; yaw?: number }> = ({ pos, yaw = 0 }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    <mesh geometry={box(7, 1.0, 3, 0.3)} material={textured("carpet", [1, 1], "#7a4a9a")} position={[0, 0.5, 0]} {...S} />
    <mesh geometry={box(7, 2.6, 0.9, 0.3)} material={textured("carpet", [1, 1], "#6a3a8a")} position={[0, 1.6, -1.1]} {...S} />
    {[-1, 1].map((s) => (
      <mesh key={s} geometry={box(0.9, 1.7, 3, 0.3)} material={textured("carpet", [1, 1], "#6a3a8a")} position={[s * 3.5, 0.95, 0]} {...S} />
    ))}
    <mesh geometry={box(2.9, 0.4, 2.4, 0.2)} material={plastic("#8f5ab0", 0.8)} position={[-1.6, 1.12, 0.2]} {...S} />
    <mesh geometry={box(2.9, 0.4, 2.4, 0.2)} material={plastic("#8f5ab0", 0.8)} position={[1.6, 1.12, 0.2]} {...S} />
  </group>
);

export const Cushion: React.FC<{ pos: V3; color: string; h?: number }> = ({ pos, color, h = 0.5 }) => (
  <mesh geometry={box(2.0, h, 2.0, 0.22)} material={plastic(color, 0.85)} position={[pos[0], h / 2, pos[2]]} {...S} />
);

/** Lampu ruangan: `lamp` 0..1 (berkedip), `cool` untuk suasana jam 3 pagi, `siren` lampu merah darurat. */
export const LivingRoom: React.FC<{ T: number; board: "sks" | "kisi" | "foto"; lamp?: number; cool?: number; siren?: number; dawn?: number }> = ({
  T,
  board,
  lamp = 1,
  cool = 0,
  siren = 0,
  dawn = 0,
}) => {
  const { w, d, h } = ROOM;
  const [hh, mm] = storyTime(T);
  const windowGlow = dawn > 0 ? "#ffcf8a" : "#24345e";
  const books = useMemo(() => {
    const rr = mulberry32(12);
    return Array.from({ length: 22 }, () => ({ x: (rr() - 0.5) * 24, z: -2 + (rr() - 0.5) * 18, yaw: rr() * 6, c: ["#2c6e49", "#b3141f", "#1d4f8c", "#e2b84d", "#7a4a26"][Math.floor(rr() * 5)], open: rr() > 0.6 }));
  }, []);
  return (
    <group>
      <mesh geometry={box(w + 2, 0.4, d + 4, 0.02)} material={textured("planks", [w / 6, d / 6], "#d9b48a")} position={[0, -0.2, 0]} receiveShadow />
      <mesh geometry={box(16, 0.06, 12, 0.02)} material={textured("carpet", [2, 2], "#c8433f")} position={[0, 0.03, -1]} receiveShadow />
      <mesh geometry={box(w, h, 1, 0.02)} material={textured("plaster", [w / 6, h / 6], "#e9dcc4")} position={[0, h / 2, -d / 2 - 0.5]} receiveShadow />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={box(1, h, d + 4, 0.02)} material={textured("plaster", [d / 6, h / 6], "#e3d3b8")} position={[s * (w / 2 + 0.5), h / 2, 0]} receiveShadow />
      ))}
      <mesh geometry={box(w + 2, 0.6, d + 6, 0.02)} material={plastic("#efe6d6", 0.9)} position={[0, h + 0.3, 0]} receiveShadow />
      <mesh geometry={box(w, 1.2, 0.3, 0.02)} material={plastic("#8a5a3a", 0.6)} position={[0, 0.6, -d / 2 + 0.1]} />
      {/* jendela malam di dinding kiri & kanan */}
      {[-1, 1].map((s) =>
        [-6, 4].map((z) => (
          <group key={`${s}${z}`} position={[s * (w / 2 - 0.05), 6.5, z]} rotation={[0, -s * Math.PI / 2, 0]}>
            <mesh geometry={box(4.6, 5.2, 0.2, 0.04)} material={plastic("#6b4a2b", 0.7)} />
            <mesh geometry={box(4.0, 4.6, 0.22, 0.02)} material={glow(windowGlow, dawn > 0 ? 1.4 * dawn : 0.5)} />
            <mesh geometry={box(0.16, 4.6, 0.3, 0.02)} material={plastic("#6b4a2b", 0.7)} />
            <mesh geometry={box(4.0, 0.16, 0.3, 0.02)} material={plastic("#6b4a2b", 0.7)} />
          </group>
        )),
      )}
      <Whiteboard pos={[0, 0, -11.8]} variant={board} />
      <Clock pos={[8.5, 8.6, -12.9]} hour={hh} minute={mm} />
      {/* poster */}
      <Card m={textMat("poster", 512, 680, "#ffd21f", [{ t: "UAS", size: 160, color: "#e23a2f", y: 220 }, { t: "PASTI", size: 90, y: 400 }, { t: "BISA!", size: 110, y: 530 }])} w={3} h={4} pos={[-8.5, 7, -12.95]} />
      <Sofa pos={[-10.5, 0, -9]} yaw={0.6} />
      {/* meja tengah */}
      <mesh geometry={box(7, 0.35, 4, 0.08)} material={textured("planks", [1, 1], "#b27a4a")} position={[0, 1.2, -1]} {...S} />
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} geometry={box(0.35, 1.05, 0.35, 0.05)} material={plastic("#6b4226", 0.7)} position={[sx * 3.1, 0.52, -1 + sz * 1.6]} castShadow />))}
      <WrappedBook pos={[-1.4, 1.38, -1.2]} color="#1d4f8c" label="MATEMATIKA" yaw={0.2} />
      <WrappedBook pos={[1.5, 1.38, -0.8]} color="#2c8e49" label="BIOLOGI" yaw={-0.25} />
      <Cup pos={[2.8, 1.38, -2.4]} s={0.8} color="#f3c14a" />
      {/* buku berserakan */}
      {books.map((b, i) => {
        const nearTable = Math.abs(b.x) < 4.5 && Math.abs(b.z + 1) < 3;
        const underNote = Math.abs(b.x) < 3.4 && b.z > 2.4 && b.z < 9.8; // area sisipan buku catatan
        if (nearTable || underNote) return null;
        return b.open ? (
          <group key={i} position={[b.x, 0.12, b.z]} rotation={[0, b.yaw, 0]} scale={0.8}>
            <mesh geometry={box(2.6, 0.1, 1.7, 0.03)} material={plastic(b.c)} castShadow />
            <mesh geometry={box(2.4, 0.12, 1.56, 0.02)} material={plastic("#f6edd6", 0.8)} position={[0, 0.06, 0]} />
          </group>
        ) : (
          <mesh key={i} geometry={box(1.2, 0.3, 1.6, 0.04)} material={plastic(b.c)} position={[b.x, 0.17, b.z]} rotation={[0, b.yaw, 0]} castShadow />
        );
      })}
      {/* lampu */}
      <mesh geometry={cyl(1.4, 1.8, 0.5, 24)} material={glow("#fff2d0", 1.6 * lamp)} position={[0, h - 0.3, -1]} />
      <hemisphereLight args={[cool > 0 ? "#cfd8ff" : "#fff3dd", "#6a4a3a", (0.28 + 0.12 * (1 - cool)) * lamp + 0.05]} />
      <pointLight position={[0, h - 1.5, -1]} intensity={(22 - 6 * cool) * lamp} distance={60} decay={1.4} color={cool > 0 ? "#ffe8c8" : "#ffd9a8"} />
      <pointLight position={[0, h * 0.6, d / 2]} intensity={(14 - 4 * cool) * lamp + 2} distance={60} decay={1.4} color="#fff2dc" />
      {siren > 0 ? <pointLight position={[0, h - 2, 4]} intensity={22 * siren} distance={50} decay={1.2} color="#ff2a2a" /> : null}
      {dawn > 0 ? <pointLight position={[-w / 2 + 1, 7, -3]} intensity={30 * dawn} distance={50} decay={1.2} color="#ffb860" /> : null}
    </group>
  );
};

// ── set: koridor sekolah (pagi) ─────────────────────────────────────────────
export const Corridor: React.FC = () => {
  const L = 110;
  const lockerCols = ["#3d78c9", "#3d78c9", "#2f62a8"];
  return (
    <group>
      <mesh geometry={box(14, 0.4, L, 0.02)} material={textured("tiles", [3, L / 4], "#e8e4da")} position={[0, -0.2, -L / 2 + 25]} receiveShadow />
      {/* dinding kanan: loker */}
      <mesh geometry={box(1, 11, L, 0.02)} material={textured("plaster", [L / 6, 2], "#f1e7cf")} position={[7.5, 5.5, -L / 2 + 25]} receiveShadow />
      {Array.from({ length: 30 }, (_, i) => (
        <group key={i} position={[6.6, 0, 20 - i * 2.2]}>
          <mesh geometry={box(0.9, 6, 2.1, 0.06)} material={plastic(lockerCols[i % 3], 0.45)} position={[0, 3, 0]} {...S} />
          {[4.6, 4.9, 5.2].map((y) => <mesh key={y} geometry={box(0.06, 0.08, 1.2, 0.01)} material={plastic("#1d3d6a", 0.5)} position={[-0.46, y, 0]} />)}
          <mesh geometry={box(0.1, 0.5, 0.14, 0.03)} material={plastic("#d0d4da", 0.3)} position={[-0.48, 3.2, 0.6]} />
        </group>
      ))}
      {/* dinding kiri: jendela terbuka ke halaman */}
      <mesh geometry={box(1, 2.6, L, 0.04)} material={textured("plaster", [L / 6, 1], "#f1e7cf")} position={[-7.5, 1.3, -L / 2 + 25]} {...S} />
      <mesh geometry={box(1, 2.2, L, 0.04)} material={textured("plaster", [L / 6, 1], "#f1e7cf")} position={[-7.5, 9.9, -L / 2 + 25]} {...S} />
      {Array.from({ length: 19 }, (_, i) => (
        <mesh key={i} geometry={box(1.1, 6.2, 1.1, 0.05)} material={plastic("#e7d8b8", 0.7)} position={[-7.5, 5.7, 22 - i * 6]} {...S} />
      ))}
      <mesh geometry={box(14, 0.5, L, 0.02)} material={plastic("#f4efe4", 0.9)} position={[0, 11.2, -L / 2 + 25]} />
      {/* papan pengumuman */}
      <Card m={textMat("mading", 640, 400, "#2c6e49", [{ t: "SELAMAT UAS!", size: 80, color: "#ffd21f", y: 130 }, { t: "Jujur itu keren", size: 52, color: "#ffffff", y: 260 }], { border: "#7a4a26" })} w={5} h={3.1} pos={[6.0, 8.3, -14]} rot={[0, -Math.PI / 2, 0]} />
      {/* pepohonan di halaman */}
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[-16 - (i % 2) * 4, 0, 16 - i * 12]}>
          <mesh geometry={cyl(0.5, 0.6, 5, 10)} material={plastic("#6b4226", 0.8)} position={[0, 2.5, 0]} castShadow />
          <mesh geometry={box(5, 4.5, 5, 0.8)} material={plastic("#3f9a4a", 0.8)} position={[0, 6.6, 0]} castShadow />
        </group>
      ))}
      <mesh geometry={box(60, 0.2, L, 0.02)} material={textured("grass", [10, 20])} position={[-37, -0.1, -L / 2 + 25]} receiveShadow />
    </group>
  );
};
