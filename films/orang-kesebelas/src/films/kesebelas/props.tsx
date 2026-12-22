// Orang Kesebelas — properti & set: markas (sore/malam), halaman sekolah, jalan hujan, dan jalan sepeda.
import React from "react";
import { CanvasTexture, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace } from "three";
import { box, cyl, sphere, torus } from "../../engine/geo.ts";
import { Strawberry } from "../../engine/Avatar.tsx";
import { glow, metal, plastic, textured } from "../../engine/mats.ts";
import { Bulbs, canopyGeo, Cottage, drawMini, flameGeo, FloorLamp, Hedge, Hills, Inst, LeafTree, LightShaft, Motes, OutWindow, painted, Pennants, Pic, PicketFence, Plant, PowerLine, Puddles, RainFX, RoomWindow, Sofa, Tufts, type Item, type Mini } from "../../engine/kit.tsx";
import { Ground, S } from "../../engine/parts.tsx";
import { type V3 } from "../../engine/util.ts";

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

/** Angka hitungan di atas kepala: bulat kuning, atau merah untuk orang yang "lebih". */
export const Num: React.FC<{ n: number; pos: V3; hot?: boolean; s?: number }> = ({ n, pos, hot, s = 1 }) => {
  const m = textMat(`num-${n}-${!!hot}`, 256, 256, "none", [{ t: String(n), size: 150, color: hot ? "#ffffff" : "#1b1206", y: 136 }], {
    basic: true, transparent: true,
    draw: (g) => {
      g.fillStyle = hot ? "#ffffff" : "#1b1206"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
      g.fillStyle = hot ? "#e3222b" : "#ffd21f"; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill();
    },
  });
  const k = (hot ? 1.5 : 1) * s;
  return <mesh material={m} position={pos} scale={k} renderOrder={5}><planeGeometry args={[1, 1]} /></mesh>;
};

/** Dua mata dan satu senyum yang menyala di kegelapan. */
export const GlowFace: React.FC<{ pos: V3; yaw?: number; s?: number }> = ({ pos, yaw = 0, s = 1 }) => {
  const m = textMat("glowface", 256, 256, "none", [], {
    basic: true, transparent: true,
    draw: (g) => {
      g.shadowColor = "#cfe8ff"; g.shadowBlur = 18; g.fillStyle = "#ffffff"; g.strokeStyle = "#ffffff"; g.lineWidth = 12; g.lineCap = "round";
      for (const x of [84, 172]) { g.beginPath(); g.ellipse(x, 96, 13, 24, 0, 0, 7); g.fill(); }
      g.beginPath(); g.arc(128, 128, 58, 0.35, Math.PI - 0.35); g.stroke();
    },
  });
  return <mesh material={m} position={pos} rotation={[0, yaw, 0]} scale={s}><planeGeometry args={[1.25, 1.25]} /></mesh>;
};

// ── foto geng: enam kenangan; Pisang selalu berdiri di belakang ─────────────
const GENG: Record<string, Omit<Mini, "x" | "y" | "s">> = {
  godok: { skin: "#f1d6c6", hair: "#d3202a", shirt: "#f4f4f2", pants: "#b8bbc2" }, yaya: { skin: "#e9b48c", hair: "#c4beb8", shirt: "#efe6d6", pants: "#4a3226" },
  zeke: { skin: "#dcdcd8", hair: "#1b1a1d", shirt: "#1f5f8c", pants: "#2a2a2e" }, mon: { skin: "#f3d9cc", hair: "#f1eff0", shirt: "#2a2a2e", cap: true },
  tobel: { skin: "#f7f4f3", hair: "#e2333d", shirt: "#f3b0b4", pants: "#ffffff" }, faw: { skin: "#f1dcd0", hair: "#e3d6bf", shirt: "#e8e0cc", pants: "#3e5470" },
  uni: { skin: "#f6e4dc", hair: "#17151a", shirt: "#f8f7f4", pants: "#c9ccd2" }, cindy: { skin: "#f0caa6", hair: "#9a7a5e", shirt: "#f7f7f5", pants: "#a81e26" },
  pisang: { skin: "#262e35", shirt: "#1b2126", pants: "#15191d", ink: "#c3ccd4" },
};
type Scene = "ultah" | "hujan" | "sepeda" | "pantai" | "kemah" | "sekolah";
const SCENES: Scene[] = ["ultah", "hujan", "sepeda", "pantai", "kemah", "sekolah"];
/** Lukis satu foto kenangan di kotak x,y,w,h. */
const drawPhoto = (g: CanvasRenderingContext2D, k: Scene, x: number, y: number, w: number, h: number) => {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y);
  const sky: Record<Scene, [string, string, string]> = { ultah: ["#f6c98a", "#fbe6c0", "#c98a5c"], hujan: ["#6f8299", "#a9b9c8", "#59636e"], sepeda: ["#58b0ea", "#cdeafb", "#8b8f96"], pantai: ["#3fb0e8", "#c8f0fb", "#f2d9a0"], kemah: ["#1c2b5c", "#6a5a9a", "#3a5a3c"], sekolah: ["#5db2ea", "#d8f0fb", "#e2d3b6"] };
  const [a, b, fl] = sky[k], gr = g.createLinearGradient(0, 0, 0, h * 0.7); gr.addColorStop(0, a); gr.addColorStop(1, b);
  g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = fl; g.fillRect(0, h * 0.7, w, h);
  const c = (px: number, py: number, r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(px * w, py * h, r * h, 0, 7); g.fill(); };
  if (k === "pantai") { g.fillStyle = "#1f8fc4"; g.fillRect(0, h * 0.48, w, h * 0.22); c(0.84, 0.2, 0.09, "#fff0a8"); }
  if (k === "kemah") { c(0.85, 0.18, 0.07, "#fff6d8"); g.fillStyle = "#f08a3c"; g.beginPath(); g.moveTo(w * 0.02, h * 0.74); g.lineTo(w * 0.17, h * 0.3); g.lineTo(w * 0.34, h * 0.74); g.fill(); }
  if (k === "sekolah") { g.fillStyle = "#f6e3b8"; g.fillRect(w * 0.08, h * 0.16, w * 0.84, h * 0.56); g.fillStyle = "#c4553a"; g.fillRect(w * 0.04, h * 0.1, w * 0.92, h * 0.08); g.fillStyle = "#7fb6d9"; for (const q of [0.14, 0.3, 0.62, 0.78]) g.fillRect(w * q, h * 0.26, w * 0.09, h * 0.14); }
  if (k === "sepeda") { g.fillStyle = "#6fb653"; g.fillRect(0, h * 0.56, w, h * 0.14); c(0.12, 0.42, 0.17, "#4f9c40"); c(0.9, 0.44, 0.19, "#5bab49"); }
  if (k === "ultah") for (const [px, py, col] of [[0.1, 0.16, "#e3404a"], [0.26, 0.1, "#ffd21f"], [0.76, 0.11, "#4aa3e0"], [0.91, 0.18, "#6fbf4f"]] as [number, number, string][]) { c(px, py, 0.075, col); g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px * w, (py + 0.075) * h); g.lineTo(px * w, h * 0.5); g.stroke(); }
  const who: Record<Scene, string[]> = { ultah: ["tobel", "faw", "uni"], hujan: ["yaya", "mon"], sepeda: ["faw", "zeke"], pantai: ["godok", "zeke", "cindy"], kemah: ["mon", "godok", "yaya"], sekolah: ["godok", "yaya", "zeke", "mon"] };
  const n = who[k].length, q = h * 0.185;
  drawMini(g, { ...GENG.pisang, x: w * (k === "sekolah" ? 0.9 : 0.86), y: h * 0.37, s: q * 0.88 });
  who[k].forEach((m, i) => drawMini(g, { ...GENG[m], x: w * (0.17 + (i * 0.54) / Math.max(1, n - 1)), y: h * 0.42 + (i % 2) * h * 0.03, s: q, up: i === 0 }));
  if (k === "hujan") { g.strokeStyle = "rgba(235,245,255,0.6)"; g.lineWidth = 2; for (let i = 0; i < 34; i++) { const rx = ((i * 73) % 100) / 100, ry = ((i * 41) % 100) / 100; g.beginPath(); g.moveTo(rx * w, ry * h); g.lineTo(rx * w - 3, ry * h + h * 0.08); g.stroke(); } }
  const sh = g.createLinearGradient(0, 0, w, h); sh.addColorStop(0, "rgba(255,255,255,0.22)"); sh.addColorStop(0.4, "rgba(255,255,255,0)"); g.fillStyle = sh; g.fillRect(0, 0, w, h);
  g.restore();
};
const photoMat = (k: Scene) => painted(`foto-${k}`, 640, 500, (g) => { g.fillStyle = "#fffdf7"; g.fillRect(0, 0, 640, 500); drawPhoto(g, k, 28, 26, 584, 392); g.fillStyle = "rgba(0,0,0,0.07)"; g.fillRect(28, 416, 584, 3); }, { rough: 0.35 });

export const Phone: React.FC<{ pos?: V3; rot?: V3; s?: number; lit?: boolean }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], s = 1, lit = true }) => {
  // layar galeri: tiga foto kenangan, selalu ada sosok hitam di belakang
  const scr = painted("phone-gallery", 540, 1090, (g) => {
    g.fillStyle = "#101319"; g.fillRect(0, 0, 540, 1090);
    g.font = "800 30px RobCaption, sans-serif"; g.fillStyle = "#fff"; g.textBaseline = "middle"; g.textAlign = "left"; g.fillText("19.42", 40, 40);
    g.fillRect(452, 30, 44, 20); g.fillRect(498, 36, 5, 8);
    g.font = "800 62px RobCaption, sans-serif"; g.fillText("GALERI", 36, 118);
    (["ultah", "hujan", "sepeda"] as Scene[]).forEach((k, i) => { g.save(); g.beginPath(); g.roundRect(26, 178 + i * 276, 488, 258, 26); g.clip(); drawPhoto(g, k, 26, 178 + i * 276, 488, 258); g.restore(); });
    g.fillStyle = "#1b202a"; g.fillRect(0, 1012, 540, 78); g.fillStyle = "#fff"; g.beginPath(); g.roundRect(180, 1066, 180, 8, 4); g.fill();
  }, { basic: true });
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh geometry={box(0.98, 1.92, 0.13, 0.09)} material={metal("#3a4252", 0.28)} castShadow />
      <mesh geometry={box(0.93, 1.87, 0.135, 0.09)} material={plastic("#0c0d10", 0.12)} />
      {lit ? <Pic m={scr} w={0.86} h={1.735} pos={[0, 0, 0.071]} /> : null}
      <mesh geometry={cyl(0.028, 0.028, 0.01, 14)} material={plastic("#20242c", 0.1)} position={[0, 0.83, 0.073]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={box(0.03, 0.26, 0.05, 0.012)} material={metal("#59647a", 0.3)} position={[0.495, 0.35, 0]} />
      <mesh geometry={box(0.4, 0.4, 0.05, 0.08)} material={metal("#2b313d", 0.3)} position={[-0.22, 0.66, -0.08]} />
      {[[-0.31, 0.75], [-0.13, 0.75], [-0.31, 0.57]].map(([x, y]) => <mesh key={`${x}${y}`} geometry={cyl(0.07, 0.07, 0.04, 16)} material={plastic("#0a0c12", 0.05)} position={[x, y, -0.115]} rotation={[Math.PI / 2, 0, 0]} />)}
    </group>
  );
};

/** Kue ulang tahun dua tingkat: lelehan krim, stroberi, taburan, lilin; titik asal di dasar piring. */
export const Cake: React.FC<{ pos: V3; rot?: V3; s?: number; t?: number }> = ({ pos, rot = [0, 0, 0], s = 1, t = 0 }) => {
  const ring = (n: number, R: number, y: number, k = 1, j = 0): Item[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + j; return { p: [Math.cos(a) * R, y, Math.sin(a) * R], r: [0, -a, 0], s: k }; });
  const drip = (n: number, R: number, y: number): Item[] => ring(n, R, y).map((d, i) => { const l = 0.55 + ((i * 7) % 5) * 0.22; return { ...d, p: [d.p[0], y - l * 0.11, d.p[2]], s: [1, l, 1] }; });
  const spr: Item[] = ring(40, 0.9, 0.9, 1, 0.1).map((d, i) => ({ p: [d.p[0] * (0.92 + ((i * 13) % 10) * 0.012), 0.905, d.p[2] * (0.92 + ((i * 13) % 10) * 0.012)], r: [0, i * 1.7, Math.PI / 2], s: 1, c: ["#4aa3e0", "#ffd21f", "#e3404a", "#6fbf4f", "#b070d0"][i % 5] }));
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh geometry={cyl(1.5, 1.15, 0.1, 40)} material={plastic("#ffffff", 0.12)} position={[0, 0.05, 0]} {...S} />
      <mesh geometry={torus(1.47, 0.035, 8, 48)} material={metal("#e2b84d", 0.22)} position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={cyl(1.08, 1.1, 0.78, 40)} material={plastic("#ffb9cb", 0.5)} position={[0, 0.49, 0]} {...S} />
      <mesh geometry={cyl(1.11, 1.09, 0.1, 40)} material={plastic("#fff8ee", 0.3)} position={[0, 0.85, 0]} {...S} />
      <Inst geo={sphere(0.13, 12, 9)} mat={plastic("#fff8ee", 0.3)} items={drip(20, 1.06, 0.82).map((d) => ({ ...d, s: [1, 1.5 * (d.s as V3)[1] + 0.4, 0.6] }))} />
      <Inst geo={sphere(0.125, 12, 9)} mat={plastic("#fff1f3", 0.4)} items={ring(26, 1.1, 0.16)} />
      <mesh geometry={cyl(0.68, 0.7, 0.58, 36)} material={plastic("#fff3e2", 0.5)} position={[0, 1.18, 0]} {...S} />
      <mesh geometry={cyl(0.71, 0.69, 0.09, 36)} material={plastic("#e3404a", 0.22)} position={[0, 1.46, 0]} {...S} />
      <Inst geo={sphere(0.1, 12, 9)} mat={plastic("#e3404a", 0.22)} items={drip(14, 0.66, 1.42).map((d) => ({ ...d, s: [1, 1.7 * (d.s as V3)[1] + 0.4, 0.6] }))} />
      <Inst geo={sphere(0.09, 10, 8)} mat={plastic("#ffffff", 0.35)} items={ring(18, 0.71, 0.95)} />
      <Inst geo={cyl(0.018, 0.018, 0.09, 5)} mat={plastic("#ffffff", 0.4)} items={spr} cast={false} />
      {ring(6, 0.93, 1.0, 1, 0.3).map((d, i) => <group key={i} position={[d.p[0], 1.02, d.p[2]]} rotation={[Math.PI, 0, 0]}><Strawberry s={0.12} seeds={false} /></group>)}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2, f = 1 + Math.sin(t * 17 + i * 2) * 0.1;
        return (
          <group key={i} position={[Math.cos(a) * 0.43, 1.48, Math.sin(a) * 0.43]}>
            <mesh geometry={cyl(0.05, 0.05, 0.46, 12)} material={plastic(["#4aa3e0", "#ffd21f", "#e3404a", "#6fbf4f", "#b070d0"][i], 0.35)} position={[0, 0.23, 0]} castShadow />
            {[0.1, 0.22, 0.34].map((y) => <mesh key={y} geometry={torus(0.052, 0.012, 5, 14)} material={plastic("#ffffff", 0.4)} position={[0, y, 0]} rotation={[Math.PI / 2 + 0.4, 0, 0]} />)}
            <mesh geometry={flameGeo()} material={glow("#ff9a2a", 2.8)} position={[0, 0.5, 0]} scale={[1, f, 1]} rotation={[0, 0, Math.sin(t * 9 + i) * 0.12]} />
            <mesh geometry={flameGeo()} material={glow("#fff2b0", 3.4)} position={[0, 0.52, 0.02]} scale={[0.5, 0.55 * f, 0.5]} />
          </group>
        );
      })}
    </group>
  );
};

/** Meja pesta bertaplak renda bergelombang, dengan piring dan gelas. */
export const PartyTable: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <mesh geometry={box(4.5, 0.2, 2.7, 0.06)} material={textured("planks", [1, 0.6], "#e0b98c", 0.5)} position={[0, 1.75, 0]} {...S} />
    <mesh geometry={box(4.62, 0.1, 2.82, 0.05)} material={plastic("#fffaf0", 0.85)} position={[0, 1.88, 0]} {...S} />
    <Inst geo={cyl(0.24, 0.24, 0.06, 20)} mat={plastic("#fffaf0", 0.85)} items={Array.from({ length: 10 }, (_, i): Item => ({ p: [-2.07 + i * 0.46, 1.72, 1.4], r: [Math.PI / 2, 0, 0] }))} />
    <Inst geo={sphere(0.07, 8, 6)} mat={plastic("#e3404a", 0.5)} items={Array.from({ length: 10 }, (_, i): Item => ({ p: [-2.07 + i * 0.46, 1.66, 1.44] }))} cast={false} />
    <mesh geometry={box(4.6, 0.16, 0.04, 0.01)} material={plastic("#fffaf0", 0.85)} position={[0, 1.81, 1.41]} />
    {[-1.9, 1.9].flatMap((x) => [-1, 1].map((z) => <mesh key={`${x}${z}`} geometry={cyl(0.15, 0.1, 1.7, 14)} material={plastic("#9a643c", 0.5)} position={[x, 0.85, z]} castShadow />))}
    {([[-1.6, 0.75, "#4aa3e0"], [-0.5, 0.9, "#ffd21f"]] as [number, number, string][]).map(([x, z, c]) => (
      <group key={x} position={[x, 1.94, z]}>
        <mesh geometry={cyl(0.42, 0.3, 0.05, 24)} material={plastic("#ffffff", 0.2)} {...S} />
        <mesh geometry={cyl(0.15, 0.12, 0.38, 18)} material={plastic(c, 0.25)} position={[0.55, 0.19, -0.2]} {...S} />
        <mesh geometry={cyl(0.02, 0.02, 0.6, 6)} material={plastic("#e3404a", 0.4)} position={[0.6, 0.42, -0.2]} rotation={[0, 0, -0.25]} />
      </group>
    ))}
  </group>
);

/** Payung melengkung berrusuk; titik asal di gagang bawah, sumbu ke +y. */
export const Umbrella: React.FC<{ pos: V3; rot?: V3; s?: number }> = ({ pos, rot = [0, 0, 0], s = 1 }) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh geometry={cyl(0.05, 0.05, 3.3, 12)} material={metal("#d8dce2", 0.22)} position={[0, 1.6, 0]} {...S} />
    <mesh geometry={cyl(0.11, 0.13, 0.7, 14)} material={plastic("#6a3f22", 0.35)} position={[0, 0, 0]} {...S} />
    <mesh geometry={cyl(0.02, 0.07, 0.4, 10)} material={metal("#d8dce2", 0.22)} position={[0, 3.42, 0]} {...S} />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <React.Fragment key={i}>
          <mesh geometry={canopyGeo(i)} position={[0, 2.12, 0]} castShadow receiveShadow><meshStandardMaterial color={i % 2 ? "#ffc91f" : "#fff8e6"} roughness={0.42} side={DoubleSide} /></mesh>
          <mesh geometry={sphere(0.06, 8, 6)} material={metal("#d8dce2", 0.25)} position={[Math.cos(a) * 2.5, 2.11, Math.sin(a) * 2.5]} />
          <mesh geometry={cyl(0.018, 0.018, 1.55, 6)} material={metal("#aeb4bc", 0.3)} position={[Math.cos(a) * 0.72, 2.55, Math.sin(a) * 0.72]} rotation={[0, -a, -1.2]} />
        </React.Fragment>
      );
    })}
  </group>
);

/** Sepeda sederhana menghadap +Z; roda menyentuh y=0. */
export const Bike: React.FC<{ color?: string; spin?: number }> = ({ color = "#28a0c8", spin = 0 }) => {
  const tube = (a: V3, b: V3, r = 0.08) => {
    const dy = b[1] - a[1], dz = b[2] - a[2];
    return <mesh geometry={cyl(r, r, Math.hypot(dy, dz), 10)} material={plastic(color, 0.35)} position={[0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[Math.atan2(dz, dy), 0, 0]} {...S} />;
  };
  return (
    <group>
      {[-1.7, 1.7].map((z) => (
        <group key={z} position={[0, 1.05, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={torus(0.95, 0.12, 10, 36)} material={plastic("#1c1c20", 0.7)} {...S} />
          {Array.from({ length: 6 }, (_, i) => <mesh key={i} geometry={cyl(0.02, 0.02, 1.9, 6)} material={metal("#d0d4da", 0.3)} rotation={[0, 0, (i / 6) * Math.PI - spin]} />)}
        </group>
      ))}
      {tube([0, 1.05, -1.7], [0, 1.0, 0])}
      {tube([0, 1.0, 0], [0, 2.35, 1.2])}
      {tube([0, 1.0, 0], [0, 2.4, -0.6])}
      {tube([0, 1.05, -1.7], [0, 2.2, -0.55])}
      {tube([0, 2.2, -0.55], [0, 2.35, 1.2])}
      {tube([0, 1.05, 1.7], [0, 3.0, 1.1])}
      {/* pelek, sepatbor, rantai, pedal, keranjang, lampu, bel */}
      {[-1.7, 1.7].map((z) => (
        <group key={`r${z}`} position={[0, 1.05, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={torus(0.84, 0.045, 8, 40)} material={metal("#e4e8ec", 0.18)} />
          <mesh geometry={cyl(0.11, 0.11, 0.3, 14)} material={metal("#c4cad2", 0.22)} rotation={[Math.PI / 2, 0, 0]} {...S} />
          <mesh geometry={torus(1.13, 0.05, 6, 24, Math.PI * 0.8)} material={plastic(color, 0.25)} rotation={[0, 0, z > 0 ? 0.1 : 0.55]} scale={[1, 1, 4]} {...S} />
        </group>
      ))}
      <group position={[0.16, 1.0, 0]} rotation={[spin * 0.6, 0, 0]}>
        <mesh geometry={torus(0.27, 0.035, 6, 24)} material={metal("#c4cad2", 0.25)} rotation={[0, Math.PI / 2, 0]} />
        {[0, 1, 2].map((i) => <mesh key={i} geometry={box(0.03, 0.52, 0.06, 0.01)} material={metal("#c4cad2", 0.25)} rotation={[(i * Math.PI) / 3, 0, 0]} />)}
        {[-1, 1].map((k) => (
          <group key={k}>
            <mesh geometry={box(0.06, 0.62, 0.09, 0.02)} material={metal("#9aa2ac", 0.3)} position={[k > 0 ? 0.08 : -0.38, k * 0.3, 0]} />
            <mesh geometry={box(0.4, 0.09, 0.26, 0.03)} material={plastic("#1f1f23", 0.6)} position={[k > 0 ? 0.3 : -0.6, k * 0.6, 0]} rotation={[-spin * 0.6, 0, 0]} />
          </group>
        ))}
      </group>
      {[0.25, -0.25].map((y) => <mesh key={y} geometry={box(0.03, 0.03, 1.7, 0.01)} material={plastic("#2b2c30", 0.4)} position={[0.17, 1.02 + y * 0.9, -0.85]} rotation={[y > 0 ? 0.08 : -0.08, 0, 0]} />)}
      <group position={[0, 2.75, 1.85]}>
        <mesh geometry={box(1.15, 0.06, 0.85, 0.02)} material={plastic("#c98f52", 0.7)} position={[0, -0.4, 0]} {...S} />
        {[-0.36, -0.18, 0, 0.18, 0.36].flatMap((y) => [<mesh key={`a${y}`} geometry={box(1.2, 0.09, 0.05, 0.02)} material={plastic("#d8a262", 0.7)} position={[0, y, 0.44]} castShadow />, <mesh key={`b${y}`} geometry={box(1.2, 0.09, 0.05, 0.02)} material={plastic("#d8a262", 0.7)} position={[0, y, -0.44]} castShadow />, ...[-1, 1].map((k) => <mesh key={`c${y}${k}`} geometry={box(0.05, 0.09, 0.85, 0.02)} material={plastic("#d8a262", 0.7)} position={[k * 0.58, y, 0]} castShadow />)])}
        {[-0.45, -0.15, 0.15, 0.45].map((x) => <mesh key={x} geometry={box(0.06, 0.84, 0.08, 0.02)} material={plastic("#b77f45", 0.7)} position={[x, 0, 0.45]} />)}
      </group>
      <mesh geometry={cyl(0.16, 0.11, 0.24, 18)} material={metal("#d8dde4", 0.2)} position={[0, 2.12, 1.62]} rotation={[Math.PI / 2, 0, 0]} {...S} />
      <mesh geometry={sphere(0.13, 12, 8)} material={glow("#fff3cc", 1.2)} position={[0, 2.12, 1.7]} scale={[1, 1, 0.4]} />
      {[-1, 1].map((k) => <mesh key={`g${k}`} geometry={cyl(0.1, 0.1, 0.42, 12)} material={plastic("#e3564a", 0.6)} position={[k * 0.85, 3.0, 1.05]} rotation={[0, 0, Math.PI / 2]} {...S} />)}
      <mesh geometry={sphere(0.12, 12, 8, Math.PI * 2, Math.PI / 2)} material={metal("#e2b84d", 0.18)} position={[-0.45, 3.06, 1.05]} />
      <mesh geometry={box(0.6, 0.2, 0.95, 0.09)} material={plastic("#6a3f22", 0.45)} position={[0, 2.45, -0.65]} {...S} />
      <mesh geometry={cyl(0.07, 0.07, 1.9, 10)} material={plastic("#2a2a2e", 0.4)} position={[0, 3.0, 1.05]} rotation={[0, 0, Math.PI / 2]} {...S} />
    </group>
  );
};

export const Bench: React.FC<{ pos: V3; yaw?: number }> = ({ pos, yaw = 0 }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    {[-0.55, 0, 0.55].map((z) => <mesh key={z} geometry={box(5, 0.16, 0.48, 0.04)} material={textured("planks", [1, 0.12], "#ecc394", 0.55)} position={[0, 1.0, z]} {...S} />)}
    {[1.7, 2.3].map((y) => <mesh key={y} geometry={box(5, 0.42, 0.14, 0.04)} material={textured("planks", [1, 0.12], "#ecc394", 0.55)} position={[0, y, -0.8]} {...S} />)}
    {[-2.1, 2.1].map((x) => <mesh key={x} geometry={box(0.2, 2.5, 0.2, 0.04)} material={plastic("#3a3f46", 0.5)} position={[x, 1.25, -0.72]} {...S} />)}
    {[-2.1, 2.1].map((x) => <mesh key={x} geometry={box(0.2, 1, 0.2, 0.04)} material={plastic("#3a3f46", 0.5)} position={[x, 0.5, 0.55]} {...S} />)}
  </group>
);

// ── set: markas geng ────────────────────────────────────────────────────────
const BULB: V3[][] = [[[-9, 12.2, -11.4], [-3, 12, -11.2], [3, 12, -11.2], [9, 12.2, -11.4]]];
const WAINS: Item[] = Array.from({ length: 13 }, (_, i) => ({ p: [-12 + i * 2, 1.95, -11.78] }));
/** `lamp` 0..1 terang lampu, `eve` = langit malam di jendela, `party` = hiasan ulang tahun, `t` = detik (debu, api). */
export const Markas: React.FC<{ lamp?: number; eve?: boolean; party?: boolean; t?: number }> = ({ lamp = 1, eve, party, t = 0 }) => {
  const w = 26, d = 24, h = 13, white = plastic("#fbf6ea", 0.45), wood = textured("planks", [2, 0.3], "#c9986a", 0.5);
  return (
    <group>
      <mesh geometry={box(w + 2, 0.4, d + 4, 0.02)} material={textured("planks", [3, 3.2], "#ffd9a8", 0.36)} position={[0, -0.2, 0]} receiveShadow />
      <mesh geometry={box(14, 0.08, 11.5, 0.04)} material={textured("rug", [1, 1], "#ffffff", 0.95)} position={[0, 0.04, 0.6]} receiveShadow />
      <Inst geo={box(0.09, 0.04, 0.42, 0.015)} mat={plastic("#f0dfba", 0.9)} items={Array.from({ length: 112 }, (_, i): Item => ({ p: [-6.9 + (i % 56) * 0.251, 0.05, i < 56 ? 6.5 : -5.3], r: [0, ((i * 7) % 5 - 2) * 0.09, 0] }))} cast={false} />
      {/* dinding belakang: cat + panel kayu putih + lis */}
      <mesh geometry={box(w, h, 1, 0.02)} material={textured("wall", [4, 2], "#8fc4bd", 0.9)} position={[0, h / 2, -d / 2 - 0.5]} receiveShadow />
      <mesh geometry={box(w, 3.9, 0.16, 0.02)} material={white} position={[0, 1.95, -d / 2 + 0.06]} receiveShadow />
      <Inst geo={box(1.62, 2.5, 0.1, 0.05)} mat={plastic("#efe7d6", 0.5)} items={WAINS} />
      {[[3.95, 0.24, 0.34], [0.32, 0.64, 0.3], [h - 0.35, 0.6, 0.4]].map(([y, a, b]) => <mesh key={y} geometry={box(w, a, b, 0.05)} material={white} position={[0, y, -d / 2 + b / 2]} {...S} />)}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={box(1, h, d + 4, 0.02)} material={textured("wall", [4, 2], "#7fb6b0", 0.9)} position={[s * (w / 2 + 0.5), h / 2, 0]} receiveShadow />
          <mesh geometry={box(0.16, 3.9, d + 4, 0.02)} material={white} position={[s * (w / 2 - 0.06), 1.95, 0]} receiveShadow />
          <RoomWindow pos={[s * (w / 2 - 0.05), 7.4, -2]} rot={[0, (-s * Math.PI) / 2, 0]} night={eve} />
          <RoomWindow pos={[s * 7.6, 7.5, -d / 2 + 0.05]} w={3.4} h={4.8} night={eve} />
        </group>
      ))}
      <mesh geometry={box(w + 2, 0.4, d + 4, 0.02)} material={plastic("#fbf3e2", 0.9)} position={[0, h + 0.2, 0]} />
      {[-9, -4.5, 0, 4.5].map((z) => <mesh key={z} geometry={box(w, 0.62, 0.6, 0.06)} material={wood} position={[0, h - 0.3, z]} {...S} />)}
      {/* papan foto geng */}
      <group position={[0, 7.3, -d / 2 + 0.1]}>
        <mesh geometry={box(9.2, 5.3, 0.16, 0.03)} material={textured("cork", [2.4, 1.4])} {...S} />
        {[-1, 1].map((k) => <React.Fragment key={k}><mesh geometry={box(9.7, 0.34, 0.34, 0.06)} material={wood} position={[0, k * 2.72, 0.08]} {...S} /><mesh geometry={box(0.34, 5.6, 0.34, 0.06)} material={wood} position={[k * 4.7, 0, 0.08]} {...S} /></React.Fragment>)}
        {SCENES.map((k, i) => (
          <group key={k} position={[-2.95 + (i % 3) * 2.95, 1.25 - Math.floor(i / 3) * 2.45, 0.16]} rotation={[0, 0, ((i * 7) % 5 - 2) * 0.035]}>
            <mesh geometry={box(2.62, 2.05, 0.04, 0.01)} material={plastic("#fffdf7", 0.5)} {...S} />
            <Pic m={photoMat(k)} w={2.6} h={2.03} pos={[0, 0, 0.026]} shadow />
            <mesh geometry={sphere(0.1, 12, 9)} material={plastic(["#e3404a", "#ffd21f", "#4aa3e0"][i % 3], 0.2)} position={[0, 0.93, 0.1]} castShadow />
          </group>
        ))}
        {([[-4.15, 0.1, "#ffe27a"], [4.15, -0.2, "#ff9fb4"], [1.45, -2.2, "#a8e08a"]] as [number, number, string][]).map(([x, y, c]) => <mesh key={x} geometry={box(0.62, 0.62, 0.02, 0.005)} material={plastic(c, 0.8)} position={[x, y, 0.13]} rotation={[0.06, 0, x * 0.05]} castShadow />)}
      </group>
      <Bulbs pts={BULB[0]} per={8} sag={1.1} on={lamp} colors={["#ffd08a", "#ffb35c"]} />
      {/* perabot di dinding belakang */}
      <Sofa pos={[0, 0, -10]} w={8} />
      <FloorLamp pos={[-5.7, 0, -9.6]} on={lamp} h={6.4} />
      <Plant pos={[5.6, 0, -9.4]} s={1.55} pot="#f3e7d2" />
      <group position={[9.6, 0, -9.7]}>
        {[0.3, 2.3, 4.3, 6.3].map((y) => <mesh key={y} geometry={box(4.6, 0.2, 2, 0.04)} material={wood} position={[0, y, 0]} {...S} />)}
        {[-2.3, 2.3].map((x) => <mesh key={x} geometry={box(0.22, 6.5, 2, 0.04)} material={wood} position={[x, 3.25, 0]} {...S} />)}
        <Inst geo={box(0.36, 1.5, 1.2, 0.04)} mat={plastic("#ffffff", 0.6)} items={Array.from({ length: 24 }, (_, i): Item => ({ p: [-1.9 + (i % 9) * 0.42, 1.15 + Math.floor(i / 9) * 2 + ((i * 5) % 3) * 0.03, 0.1], r: [0, 0, i % 9 === 8 ? -0.18 : 0], s: [1, 0.86 + ((i * 7) % 4) * 0.08, 1], c: ["#2c6e49", "#d8434a", "#2f6db0", "#eebf4a", "#7a5cc0", "#f2efe6"][(i * 5) % 6] }))} />
        <Trophy pos={[1.3, 6.4, 0]} /><Trophy pos={[-0.6, 6.4, 0.1]} s={0.75} />
      </group>
      <group position={[-9.6, 0, -9.4]}>
        <mesh geometry={box(4.2, 2.6, 2.2, 0.1)} material={wood} position={[0, 1.5, 0]} {...S} />
        {[-1, 1].map((k) => <mesh key={k} geometry={box(1.9, 2.1, 0.12, 0.05)} material={plastic("#e9c9a0", 0.5)} position={[k * 1, 1.5, 1.12]} {...S} />)}
        <mesh geometry={box(3.2, 2, 0.18, 0.08)} material={plastic("#17181c", 0.15)} position={[0, 4, 0]} {...S} />
        <mesh geometry={box(1.2, 0.16, 0.7, 0.05)} material={plastic("#17181c", 0.3)} position={[0, 2.88, 0]} {...S} />
      </group>
      {party
        ? <>
            <Pennants a={[-7, 11.4, -8]} b={[7, 11.4, -8]} n={13} sag={1.4} />
            {Array.from({ length: 9 }, (_, i) => {
              const x = -6.4 + i * 1.62, y = 6.5 + (i % 3) * 0.95 + Math.sin(t * 1.3 + i) * 0.08, c = ["#e3404a", "#ffd21f", "#4aa3e0", "#6fbf4f", "#f58bb4"][i % 5];
              return (
                <group key={i} position={[x, y, -6 - (i % 2) * 0.7]} rotation={[0, 0, Math.sin(t * 0.9 + i) * 0.05]}>
                  <mesh geometry={sphere(0.8, 28, 20)} material={plastic(c, 0.14)} scale={[1, 1.2, 1]} {...S} />
                  <mesh geometry={sphere(0.6, 20, 10, Math.PI * 2, 1.1)} material={plastic(c, 0.14)} position={[0, -0.42, 0]} rotation={[Math.PI, 0, 0]} scale={[0.85, 1.05, 0.85]} />
                  <mesh geometry={cyl(0.02, 0.12, 0.16, 10)} material={plastic(c, 0.3)} position={[0, -1.06, 0]} />
                  <mesh geometry={cyl(0.014, 0.014, 3.4, 5)} material={plastic("#ffffff")} position={[0, -2.8, 0]} />
                </group>
              );
            })}
            <Inst geo={box(0.17, 0.015, 0.1, 0.004)} mat={plastic("#ffffff", 0.5)} items={Array.from({ length: 110 }, (_, i): Item => ({ p: [Math.sin(i * 12.9) * 6.3, 0.1, Math.cos(i * 7.3) * 5.5], r: [0, i, 0], c: ["#e3404a", "#ffd21f", "#4aa3e0", "#6fbf4f", "#f58bb4"][i % 5] }))} cast={false} />
          </>
        : null}
      {!eve && lamp > 0.5 ? <><LightShaft pos={[-5.4, 5.6, -7]} rot={[0, 0.25, 0.72]} w={3.6} l={13} a={0.2} /><LightShaft pos={[-2.6, 5.0, -4]} rot={[0, 0.25, 0.72]} w={2.4} l={13} a={0.12} /><Motes t={t} /></> : null}
      <hemisphereLight args={["#fff8ec", "#8a6a58", 0.5 * lamp + 0.03]} />
      <pointLight position={[0, h - 1.8, 1]} intensity={24 * lamp} distance={60} decay={1.4} color="#ffecd4" />
      <pointLight position={[0, 6, 11]} intensity={15 * lamp} distance={60} decay={1.4} color="#fff2dc" />
      <pointLight position={[-5.7, 7, -8.6]} intensity={14 * lamp} distance={16} decay={1.6} color="#ffb765" />
      {eve ? <pointLight position={[8, 8, -8]} intensity={9} distance={18} decay={1.5} color="#7f9cff" /> : null}
    </group>
  );
};
const Trophy: React.FC<{ pos: V3; s?: number }> = ({ pos, s = 1 }) => {
  const g = metal("#f0c14e", 0.18);
  return (
    <group position={pos} scale={s}>
      <mesh geometry={box(0.7, 0.3, 0.7, 0.04)} material={plastic("#3a2a22", 0.4)} position={[0, 0.15, 0]} {...S} />
      <mesh geometry={cyl(0.08, 0.2, 0.4, 14)} material={g} position={[0, 0.5, 0]} {...S} />
      <mesh geometry={cyl(0.42, 0.14, 0.75, 22)} material={g} position={[0, 1.05, 0]} {...S} />
      {[-1, 1].map((k) => <mesh key={k} geometry={torus(0.22, 0.045, 7, 18)} material={g} position={[k * 0.42, 1.12, 0]} {...S} />)}
    </group>
  );
};

// ── set: halaman sekolah ────────────────────────────────────────────────────
const lantai = (x: number, z: number) => (Math.abs(x) < 8.4 && z > -15) || (z < -15.4 && Math.abs(x) < 24);
export const School: React.FC<{ risers?: boolean; t?: number }> = ({ risers, t = 0 }) => {
  const white = plastic("#fffaf0", 0.45);
  return (
    <group>
      <Ground tex="grass" size={260} rep={30} />
      <mesh geometry={box(16, 0.12, 42, 0.03)} material={textured("pavers", [3, 8], "#d9cdb8", 0.75)} position={[0, 0.02, 5]} receiveShadow />
      {[-1, 1].map((k) => <mesh key={k} geometry={box(0.42, 0.3, 42, 0.07)} material={plastic("#e8dfcd", 0.7)} position={[k * 8.1, 0.1, 5]} {...S} />)}
      <Tufts n={1500} x={[-24, 24]} z={[-15, 14]} skip={lantai} />
      <group position={[0, 0, -20]}>
        <mesh geometry={box(44, 15, 6, 0.05)} material={textured("plaster", [9, 3], "#ffe9b4")} position={[0, 7.5, 0]} {...S} />
        <mesh geometry={box(44.2, 2.1, 6.3, 0.05)} material={textured("brick", [12, 0.8])} position={[0, 1.05, 0]} {...S} />
        {[2.2, 7.6].map((y) => <mesh key={y} geometry={box(44.4, 0.3, 6.6, 0.06)} material={white} position={[0, y, 0]} {...S} />)}
        {[-21.6, -15.5, -10.4, -5.4, 5.4, 10.4, 15.5, 21.6].map((x) => <mesh key={x} geometry={box(0.8, 15, 0.5, 0.06)} material={white} position={[x, 7.5, 3.1]} {...S} />)}
        {/* atap genteng + talang */}
        <mesh geometry={box(47, 0.5, 8.4, 0.1)} material={white} position={[0, 15.1, 0.3]} {...S} />
        <mesh geometry={box(47.4, 0.4, 6.6, 0.06)} material={textured("roof", [16, 2], "#ffffff", 0.65)} position={[0, 17, 1.9]} rotation={[0.62, 0, 0]} {...S} />
        <mesh geometry={cyl(0.2, 0.2, 47.4, 12)} material={plastic("#e8dfcd", 0.4)} position={[0, 15.2, 4.6]} rotation={[0, 0, Math.PI / 2]} {...S} />
        {[-18.5, -13, -7.9, 7.9, 13, 18.5].flatMap((x) => [4.9, 11.2].map((y) => <OutWindow key={`${x}${y}`} pos={[x, y, 3.05]} w={3.2} h={3.3} box={y < 6} />))}
        {[-2.7, 2.7].map((x) => <OutWindow key={x} pos={[x, 10.2, 3.05]} w={2.4} h={2.6} />)}
{risers ? null : <Card m={textMat("nama-sekolah", 1024, 200, "#1f4f86", [{ t: "SEKOLAH", size: 122, color: "#ffffff", y: 106 }], { border: "#f3d27a" })} w={7.4} h={1.45} pos={[0, 13.3, 3.3]} />}
        {/* pintu masuk: undakan, dua pintu kaca, tiang, dan kanopi */}
        {[0, 1].map((i) => <mesh key={i} geometry={box(9 - i * 1.2, 0.3, 3.4 - i, 0.05)} material={textured("pavers", [2, 0.8], "#ffffff", 0.7)} position={[0, 0.15 + i * 0.3, 4.6 - i * 0.5]} {...S} />)}
        <mesh geometry={box(5.6, 6.2, 0.4, 0.06)} material={white} position={[0, 3.6, 3.1]} {...S} />
        {[-1, 1].map((k) => (
          <group key={k} position={[k * 1.25, 3.4, 3.35]}>
            <mesh geometry={box(2.3, 5.5, 0.2, 0.06)} material={plastic("#9a4a2c", 0.35)} {...S} />
            <mesh geometry={box(1.55, 2.6, 0.24, 0.05)} material={plastic("#8fc3dd", 0.08)} position={[0, 1.0, 0]} />
            <mesh geometry={box(1.55, 1.5, 0.25, 0.05)} material={plastic("#b3603c", 0.35)} position={[0, -1.6, 0]} />
            <mesh geometry={cyl(0.05, 0.05, 1.1, 10)} material={metal("#e2b84d", 0.2)} position={[-k * 0.92, 0, 0.22]} castShadow />
          </group>
        ))}
        {[-3.9, 3.9].map((x) => <React.Fragment key={x}><mesh geometry={cyl(0.32, 0.36, 6.4, 22)} material={white} position={[x, 3.6, 5.6]} {...S} />{[0.6, 6.7].map((y) => <mesh key={y} geometry={box(1, 0.34, 1, 0.05)} material={white} position={[x, y, 5.6]} {...S} />)}</React.Fragment>)}
        <mesh geometry={box(9.6, 0.6, 3.8, 0.08)} material={plastic("#c4553a", 0.5)} position={[0, 7.2, 4.6]} {...S} />
        <mesh geometry={box(9.8, 0.16, 4, 0.05)} material={white} position={[0, 6.9, 4.6]} {...S} />
        {[-14.5, 14.5].map((x) => <Hedge key={x} pos={[x, 0, 4.6]} w={15} h={1.7} seed={x + 40} flowers={["#ff6f91", "#ffd84a", "#ffffff"]} />)}
      </group>
      {([[-13, -8.5, 1.3, 1], [13, -9.5, 1.5, 2], [-16.5, 3, 1.25, 3], [16.5, 2, 1.35, 4]] as [number, number, number, number][]).map(([x, z, s, k]) => <LeafTree key={x} pos={[x, 0, z]} s={s} seed={k} flowers={k % 2 ? "#ffb3c7" : undefined} />)}
      {([[-34, -34, 2.2], [-22, -38, 2.6], [24, -36, 2.4], [36, -32, 2.2]] as V3[]).map(([x, z, s]) => <LeafTree key={x} pos={[x, 0, z]} s={s} seed={x + 50} />)}
      {[-9.6, 9.6].map((x) => <Hedge key={x} pos={[x, 0, -3]} w={11} yaw={Math.PI / 2} h={1.3} seed={x + 20} flowers={["#ffffff", "#ffd84a"]} />)}
      {/* tiang bendera */}
      <group position={[-15, 0, -13]}>
        <mesh geometry={cyl(0.9, 1.1, 0.5, 24)} material={textured("pavers", [1, 0.3])} position={[0, 0.25, 0]} {...S} />
        <mesh geometry={cyl(0.09, 0.12, 17, 12)} material={metal("#e4e8ec", 0.25)} position={[0, 8.7, 0]} {...S} />
        <mesh geometry={sphere(0.22, 14, 10)} material={metal("#f0c14e", 0.2)} position={[0, 17.3, 0]} />
        <Merah t={t} />
      </group>
      {/* undakan kayu untuk foto bersama */}
      {risers ? [1, 2, 3].map((i) => {
        const y = i * 2.5, z = 1.5 - i * 3;
        return (
          <group key={i} position={[0, 0, z]}>
            <mesh geometry={box(15, y - 0.2, 2.8, 0.04)} material={plastic("#4f8f8c", 0.7)} position={[0, (y - 0.2) / 2, 0]} {...S} />
            <mesh geometry={box(15.3, 0.24, 3.05, 0.05)} material={textured("planks", [3, 0.5], "#ffe0b4", 0.5)} position={[0, y - 0.12, 0.02]} {...S} />
            <Inst geo={box(1.36, 1.98, 0.12, 0.05)} mat={plastic(i % 2 ? "#5fa5a1" : "#6db3ae", 0.6)} items={Array.from({ length: 10 }, (_, k): Item => ({ p: [-6.75 + k * 1.5, y - 1.36, 1.42] }))} />
          </group>
        );
      }) : null}
    </group>
  );
};
/** Bendera merah putih berkibar. */
const Merah: React.FC<{ t: number }> = ({ t }) => (
  <>{Array.from({ length: 9 }, (_, i) => {
    const w = 0.42, a = Math.sin(t * 4 - i * 0.7) * 0.05 * i;
    return <group key={i} position={[0.25 + i * w, 15.4, a * 1.4]} rotation={[0, Math.cos(t * 4 - i * 0.7) * 0.22, 0]}><mesh geometry={box(w + 0.05, 1.2, 0.05, 0.01)} material={plastic("#e01f2d", 0.7)} position={[0, 0.6, 0]} castShadow /><mesh geometry={box(w + 0.05, 1.2, 0.05, 0.01)} material={plastic("#ffffff", 0.7)} position={[0, -0.6, 0]} castShadow /></group>;
  })}</>
);

/** Jalan kampung untuk adegan hujan dan sepeda. */
const HOUSE = ["#ffdf9e", "#a9dbe8", "#ffbfa6", "#d3e9a6"], ROOFC = ["#ffffff", "#d8c0b0", "#ffe0d0", "#c8b8b0"];
const jalan = (x: number) => Math.abs(x) < 8.4;
export const Street: React.FC<{ wet?: boolean }> = ({ wet }) => (
  <group>
    <Ground tex="grass" size={260} rep={30} tint={wet ? "#8fa596" : "#ffffff"} />
    <mesh geometry={box(11, 0.12, 110, 0.02)} material={textured("asphalt", [2, 20], wet ? "#5c6672" : "#c3c7cc", wet ? 0.24 : 0.88)} position={[0, 0.01, -24]} receiveShadow />
    {wet ? <Puddles at={[[-2.6, 3.2, 1.2], [2.9, 5.2, 0.9], [3.3, -2.4, 1.3], [-3.2, -5, 1.4], [0.8, -9, 1.6], [-1.2, 7.4, 0.8]]} /> : null}
    <Inst geo={box(0.3, 0.02, 2.4, 0.005)} mat={plastic("#f7f3e4", 0.6)} items={Array.from({ length: 11 }, (_, i): Item => ({ p: [0, 0.085, 8 - i * 6] }))} cast={false} />
    {[-1, 1].map((s) => (
      <group key={s}>
        <mesh geometry={box(0.45, 0.42, 110, 0.07)} material={plastic("#ddd8ca", 0.7)} position={[s * 5.7, 0.12, -24]} {...S} />
        <mesh geometry={box(2.3, 0.28, 110, 0.03)} material={textured("pavers", [0.7, 26], wet ? "#a4adb4" : "#ffffff", wet ? 0.35 : 0.8)} position={[s * 7.05, 0.12, -24]} receiveShadow />
        {[0, 1, 2, 3].map((i) => <Cottage key={i} pos={[s * 15.2, 0, -4 - i * 13]} yaw={(-s * Math.PI) / 2} wall={HOUSE[(i + (s > 0 ? 2 : 0)) % 4]} roof={ROOFC[(i * 3 + (s > 0 ? 1 : 0)) % 4]} lit={wet} />)}
        {[0, 1, 2, 3].map((i) => <PicketFence key={i} pos={[s * 8.9, 0, -4 - i * 13]} w={10} yaw={Math.PI / 2} />)}
        {[0, 1, 2].map((i) => <LeafTree key={i} pos={[s * 9.6, 0, -10.6 - i * 13]} s={1.05} seed={i * 2 + (s > 0 ? 1 : 0)} flowers={i % 2 ? undefined : "#ffb3c7"} tint={wet ? ["#2f6a3a", "#3f7f45", "#568f55"] : undefined} />)}
      </group>
    ))}
    <PowerLine x={-6.9} z0={3} n={5} gap={15} lit={wet} />
    <Tufts n={900} x={[-13, 13]} z={[-34, 9]} skip={jalan} tint={wet ? "#9ab09c" : "#ffffff"} />
    <Hills z={-105} tint={wet ? ["#7e929c", "#93a5ae"] : undefined} />
  </group>
);
export { RainFX };
