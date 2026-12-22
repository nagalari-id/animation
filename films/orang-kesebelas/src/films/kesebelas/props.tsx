// Orang Kesebelas — properti & set: markas (sore/malam), halaman sekolah, jalan hujan, dan jalan sepeda.
import React, { useMemo } from "react";
import { CanvasTexture, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace } from "three";
import { box, cyl, sphere, torus } from "../../engine/geo.ts";
import { glow, metal, plastic, textured } from "../../engine/mats.ts";
import { Ground, S, Tree } from "../../engine/parts.tsx";
import { mulberry32, type V3 } from "../../engine/util.ts";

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

export const Phone: React.FC<{ pos?: V3; rot?: V3; s?: number; lit?: boolean }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], s = 1, lit = true }) => {
  // layar: tiga foto kecil geng, selalu ada sosok hitam di belakang
  const scr = textMat("phone-gallery", 360, 720, "#f4f6fa", [{ t: "GALERI", size: 58, color: "#1b1206", y: 60 }], {
    basic: true,
    draw: (g) => [["#7ec3f0", 110], ["#f7c873", 310], ["#8a97ad", 510]].forEach(([c, y]) => {
      g.fillStyle = c as string; g.fillRect(24, y as number, 312, 184);
      g.fillStyle = "#15191d"; g.fillRect(222, (y as number) + 40, 46, 46); g.fillRect(208, (y as number) + 88, 74, 96);
      ["#e3222b", "#f3e6c0", "#c9ccd2"].forEach((k, i) => { g.fillStyle = "#f0caa6"; g.fillRect(48 + i * 56, (y as number) + 74, 38, 38); g.fillStyle = k; g.fillRect(42 + i * 56, (y as number) + 114, 50, 70); });
    }),
  });
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh geometry={box(0.9, 1.8, 0.12, 0.06)} material={plastic("#1a1a1e", 0.3)} castShadow />
      {lit ? <Card m={scr} w={0.8} h={1.62} pos={[0, 0, 0.065]} /> : null}
    </group>
  );
};

/** Kue ulang tahun dua tingkat; titik asal di dasar piring. */
export const Cake: React.FC<{ pos: V3; rot?: V3; s?: number }> = ({ pos, rot = [0, 0, 0], s = 1 }) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh geometry={cyl(1.35, 1.2, 0.12, 32)} material={plastic("#ffffff", 0.3)} position={[0, 0.06, 0]} {...S} />
    <mesh geometry={cyl(1.1, 1.1, 0.75, 32)} material={plastic("#ffd9e2", 0.6)} position={[0, 0.5, 0]} {...S} />
    <mesh geometry={torus(1.08, 0.1, 8, 32)} material={plastic("#e3404a", 0.5)} position={[0, 0.88, 0]} rotation={[Math.PI / 2, 0, 0]} />
    <mesh geometry={cyl(0.7, 0.7, 0.55, 32)} material={plastic("#fff6ea", 0.6)} position={[0, 1.15, 0]} {...S} />
    {[0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2;
      return (
        <group key={i} position={[Math.cos(a) * 0.45, 1.42, Math.sin(a) * 0.45]}>
          <mesh geometry={cyl(0.05, 0.05, 0.42, 8)} material={plastic(["#4aa3e0", "#ffd21f", "#e3404a", "#6fbf4f", "#b070d0"][i], 0.4)} position={[0, 0.2, 0]} />
          <mesh geometry={sphere(0.08, 8, 6)} material={glow("#ffb040", 3)} scale={[1, 1.7, 1]} position={[0, 0.52, 0]} />
        </group>
      );
    })}
  </group>
);

/** Payung; titik asal di gagang bawah, sumbu ke +y. */
export const Umbrella: React.FC<{ pos: V3; rot?: V3; s?: number }> = ({ pos, rot = [0, 0, 0], s = 1 }) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh geometry={cyl(0.06, 0.06, 3.2, 8)} material={metal("#d0d4da", 0.3)} position={[0, 1.5, 0]} {...S} />
    <mesh geometry={cyl(0.12, 0.12, 0.6, 10)} material={plastic("#5a3820", 0.5)} position={[0, 0, 0]} {...S} />
    {Array.from({ length: 8 }, (_, i) => (
      <mesh key={i} material={plastic(i % 2 ? "#ffd21f" : "#f7f3e6", 0.6)} geometry={cyl(0.05, 2.5, 1.0, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4)} position={[0, 2.75, 0]} castShadow material-side={DoubleSide} />
    ))}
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
      <mesh geometry={box(0.6, 0.2, 0.95, 0.09)} material={plastic("#2a2a2e", 0.6)} position={[0, 2.45, -0.65]} {...S} />
      <mesh geometry={cyl(0.07, 0.07, 1.9, 10)} material={plastic("#2a2a2e", 0.4)} position={[0, 3.0, 1.05]} rotation={[0, 0, Math.PI / 2]} {...S} />
    </group>
  );
};

export const Bench: React.FC<{ pos: V3; yaw?: number }> = ({ pos, yaw = 0 }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    {[-0.55, 0, 0.55].map((z) => <mesh key={z} geometry={box(5, 0.16, 0.48, 0.04)} material={plastic("#b2763f", 0.7)} position={[0, 1.0, z]} {...S} />)}
    {[1.7, 2.3].map((y) => <mesh key={y} geometry={box(5, 0.42, 0.14, 0.04)} material={plastic("#b2763f", 0.7)} position={[0, y, -0.8]} {...S} />)}
    {[-2.1, 2.1].map((x) => <mesh key={x} geometry={box(0.2, 2.5, 0.2, 0.04)} material={plastic("#3a3f46", 0.5)} position={[x, 1.25, -0.72]} {...S} />)}
    {[-2.1, 2.1].map((x) => <mesh key={x} geometry={box(0.2, 1, 0.2, 0.04)} material={plastic("#3a3f46", 0.5)} position={[x, 0.5, 0.55]} {...S} />)}
  </group>
);

/** Garis hujan; `keep(x, z)` = false untuk daerah yang terlindung payung. */
export const Rain: React.FC<{ t: number; n?: number; keep?: (x: number, y: number, z: number) => boolean }> = ({ t, n = 420, keep }) => {
  const m = useMemo(() => new MeshBasicMaterial({ color: "#dcebff", transparent: true, opacity: 0.55, toneMapped: false }), []);
  const drops = useMemo(() => {
    const r = mulberry32(17);
    return Array.from({ length: n }, () => ({ x: (r() - 0.5) * 18, z: -9 + r() * 16, ph: r(), sp: 1.4 + r() * 0.8 }));
  }, [n]);
  return (
    <>
      {drops.map((d, i) => {
        const y = 12 - (((t * d.sp + d.ph) % 1) + 1) % 1 * 12;
        return keep && !keep(d.x, y, d.z) ? null : <mesh key={i} geometry={box(0.03, 0.9, 0.03, 0.01)} material={m} position={[d.x, y, d.z]} />;
      })}
    </>
  );
};

// ── set: markas geng ────────────────────────────────────────────────────────
/** `lamp` 0..1 terang lampu, `eve` = langit malam di jendela, `party` = hiasan ulang tahun. */
export const Markas: React.FC<{ lamp?: number; eve?: boolean; party?: boolean }> = ({ lamp = 1, eve, party }) => {
  const w = 26, d = 24, h = 13;
  const pin = ["#7ec3f0", "#f7c873", "#8a97ad", "#9fd07a", "#e79ab0", "#c9a7e8"];
  return (
    <group>
      <mesh geometry={box(w + 2, 0.4, d + 4, 0.02)} material={textured("planks", [5, 4], "#d9b48a")} position={[0, -0.2, 0]} receiveShadow />
      <mesh geometry={box(15, 0.06, 11, 0.02)} material={plastic("#3f8f94", 0.95)} position={[0, 0.03, 0]} receiveShadow />
      <mesh geometry={box(w, h, 1, 0.02)} material={textured("plaster", [4, 2], "#f0dfbf")} position={[0, h / 2, -d / 2 - 0.5]} receiveShadow />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={box(1, h, d + 4, 0.02)} material={textured("plaster", [4, 2], "#e7d2ae")} position={[s * (w / 2 + 0.5), h / 2, 0]} receiveShadow />
          <mesh geometry={box(0.2, 5, 5, 0.04)} material={plastic("#6b4a2b", 0.7)} position={[s * (w / 2 - 0.05), 6, -4]} />
          <mesh geometry={box(0.24, 4.4, 4.4, 0.02)} material={glow(eve ? "#24345e" : "#ffc98a", eve ? 0.5 : 1.3)} position={[s * (w / 2 - 0.06), 6, -4]} />
        </group>
      ))}
      <mesh geometry={box(w + 2, 0.4, d + 4, 0.02)} material={plastic("#f3ead8", 0.9)} position={[0, h + 0.2, 0]} />
      <mesh geometry={box(w, 1, 0.3, 0.02)} material={plastic("#8a5a3a", 0.6)} position={[0, 0.5, -d / 2 + 0.1]} />
      {/* papan foto geng di dinding belakang */}
      <mesh geometry={box(9, 5, 0.2, 0.05)} material={plastic("#a8703f", 0.8)} position={[0, 7.2, -d / 2 + 0.1]} />
      {pin.map((c, i) => (
        <group key={c} position={[-2.9 + (i % 3) * 2.9, 8.3 - Math.floor(i / 3) * 2.2, -d / 2 + 0.25]} rotation={[0, 0, ((i * 7) % 5 - 2) * 0.04]}>
          <mesh geometry={box(2.3, 1.8, 0.04, 0.01)} material={plastic("#ffffff", 0.8)} />
          <mesh geometry={box(2.0, 1.35, 0.05, 0.01)} material={plastic(c, 0.8)} position={[0, 0.1, 0.01]} />
          {["#e3222b", "#f3e6c0", "#c9ccd2", "#15191d"].map((k, j) => <mesh key={k} geometry={box(0.3, 0.7, 0.05, 0.03)} material={plastic(k, 0.8)} position={[-0.68 + j * 0.45, -0.2, 0.03]} />)}
        </group>
      ))}
      {/* sofa & rak */}
      <group position={[-8.6, 0, -7]} rotation={[0, 0.5, 0]}>
        <mesh geometry={box(6.5, 1.1, 3, 0.3)} material={plastic("#d9694a", 0.85)} position={[0, 0.6, 0]} {...S} />
        <mesh geometry={box(6.5, 2.6, 0.9, 0.3)} material={plastic("#c65a3e", 0.85)} position={[0, 1.7, -1.1]} {...S} />
      </group>
      <group position={[9, 0, -9.5]}>
        {[0.6, 2.6, 4.6].map((y) => <mesh key={y} geometry={box(5, 0.2, 2, 0.03)} material={plastic("#8a5a3a", 0.7)} position={[0, y, 0]} {...S} />)}
        {[-2.4, 2.4].map((x) => <mesh key={x} geometry={box(0.2, 5, 2, 0.03)} material={plastic("#8a5a3a", 0.7)} position={[x, 2.5, 0]} {...S} />)}
        {Array.from({ length: 14 }, (_, i) => <mesh key={i} geometry={box(0.4, 1.4, 1.2, 0.03)} material={plastic(["#2c6e49", "#b3141f", "#1d4f8c", "#e2b84d"][i % 4], 0.7)} position={[-1.9 + (i % 7) * 0.6, i < 7 ? 1.4 : 3.4, 0.2]} />)}
      </group>
      {party
        ? Array.from({ length: 8 }, (_, i) => {
            const x = -6.3 + i * 1.8, y = 6.4 + (i % 3) * 0.9;
            return (
              <group key={i} position={[x, y, -6]}>
                <mesh geometry={sphere(0.8, 20, 14)} material={plastic(["#e3404a", "#ffd21f", "#4aa3e0", "#6fbf4f"][i % 4], 0.25)} scale={[1, 1.2, 1]} {...S} />
                <mesh geometry={cyl(0.015, 0.015, 3, 5)} material={plastic("#ffffff")} position={[0, -2.4, 0]} />
              </group>
            );
          })
        : null}
      <hemisphereLight args={["#fff3dd", "#6a4a3a", 0.45 * lamp + 0.03]} />
      <pointLight position={[0, h - 1.5, 1]} intensity={26 * lamp} distance={60} decay={1.4} color="#ffdcb0" />
      <pointLight position={[0, 6, 11]} intensity={16 * lamp} distance={60} decay={1.4} color="#fff2dc" />
    </group>
  );
};

// ── set: halaman sekolah ────────────────────────────────────────────────────
export const School: React.FC<{ risers?: boolean }> = ({ risers }) => (
  <group>
    <Ground tex="grass" size={240} rep={36} />
    <mesh geometry={box(16, 0.1, 40, 0.02)} material={textured("tiles", [4, 10], "#e2dccd")} position={[0, 0.02, 6]} receiveShadow />
    {/* gedung */}
    <group position={[0, 0, -20]}>
      <mesh geometry={box(44, 15, 6, 0.05)} material={textured("plaster", [8, 3], "#f6e3b8")} position={[0, 7.5, 0]} {...S} />
      <mesh geometry={box(46, 1.2, 8, 0.1)} material={plastic("#c4553a", 0.7)} position={[0, 15.4, 0]} {...S} />
      {[-18, -13, -8, 8, 13, 18].flatMap((x) => [4, 10.4].map((y) => (
        <group key={`${x}${y}`} position={[x, y, 3.05]}>
          <mesh geometry={box(3.4, 3.4, 0.2, 0.04)} material={plastic("#ffffff", 0.6)} />
          <mesh geometry={box(2.9, 2.9, 0.24, 0.02)} material={plastic("#7fb6d9", 0.15)} />
        </group>
      )))}
      <Card m={textMat("nama-sekolah", 1024, 200, "#1d4f8c", [{ t: "SEKOLAH", size: 130, color: "#ffffff", y: 106 }])} w={9} h={1.8} pos={[0, 11.4, 3.15]} />
      <mesh geometry={box(5, 6.4, 0.3, 0.04)} material={plastic("#7a4a26", 0.6)} position={[0, 3.2, 3.05]} />
    </group>
    {([[-13, -9, 1.3], [13, -10, 1.5], [-16, 3, 1.2], [16, 2, 1.3]] as V3[]).map(([x, z, s]) => <Tree key={x} pos={[x, 0, z]} s={s} />)}
    {/* undakan untuk foto bersama */}
    {risers ? [1, 2, 3].map((i) => <mesh key={i} geometry={box(15, i * 2.5, 3, 0.05)} material={plastic(i % 2 ? "#cfc6b4" : "#ddd5c4", 0.8)} position={[0, i * 1.25, 1.5 - i * 3]} {...S} />) : null}
  </group>
);

/** Jalan kampung untuk adegan hujan dan sepeda. */
export const Street: React.FC<{ wet?: boolean }> = ({ wet }) => (
  <group>
    <Ground tex="grass" size={240} rep={36} tint={wet ? "#8f9f90" : "#ffffff"} />
    <mesh geometry={box(11, 0.1, 90, 0.02)} material={plastic(wet ? "#4c5560" : "#8b8f96", wet ? 0.15 : 0.85)} position={[0, 0.02, -20]} receiveShadow />
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} geometry={box(0.3, 0.02, 2.4, 0.005)} material={plastic("#f2efe2", 0.7)} position={[0, 0.09, 8 - i * 6]} receiveShadow />)}
    {[-1, 1].map((s) => (
      <group key={s}>
        <mesh geometry={box(0.6, 0.4, 90, 0.05)} material={plastic("#cfcabd", 0.8)} position={[s * 5.8, 0.15, -20]} receiveShadow />
        {[0, 1, 2, 3].map((i) => (
          <group key={i} position={[s * 14, 0, -4 - i * 12]}>
            <mesh geometry={box(9, 6.5, 8, 0.05)} material={plastic(["#f3d9a4", "#a9d3e0", "#eeb7a0", "#cfe0ae"][(i + (s > 0 ? 2 : 0)) % 4], 0.8)} position={[0, 3.25, 0]} {...S} />
            <mesh geometry={cyl(0.4, 7.4, 3.2, 4)} material={plastic("#b8573a", 0.8)} position={[0, 8.1, 0]} rotation={[0, Math.PI / 4, 0]} {...S} />
          </group>
        ))}
        {[0, 1, 2].map((i) => <Tree key={i} pos={[s * 7.8, 0, -10 - i * 12]} s={1} />)}
      </group>
    ))}
  </group>
);
