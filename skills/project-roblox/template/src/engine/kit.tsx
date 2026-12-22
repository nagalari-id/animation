// RobMotion — kit aset set & properti detail tinggi. Semua dibuat dari geometri + tekstur kanvas,
// memakai instancing untuk benda berjumlah banyak (rumput, daun, buku, lampu tali, hujan).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute, IcosahedronGeometry, InstancedMesh, LatheGeometry, Matrix4, Euler, MeshBasicMaterial, MeshStandardMaterial, Quaternion, Shape, ExtrudeGeometry, SRGBColorSpace, TubeGeometry, Vector2, Vector3, type Material } from "three";
import { box, cached, cyl, sphere, torus } from "./geo.ts";
import { glow, metal, plastic, textured } from "./mats.ts";
import { FX_LAYER } from "./Panggung.tsx";
import { mulberry32, type V3 } from "./util.ts";

const S = { castShadow: true, receiveShadow: true } as const;

// ── instancing ──────────────────────────────────────────────────────────────
export type Item = { p: V3; r?: V3; s?: number | V3; c?: string };
/** Banyak benda dalam satu gambar: `items` = posisi/rotasi/skala/warna tiap benda. */
export const Inst: React.FC<{ geo: BufferGeometry; mat: Material; items: Item[]; cast?: boolean; receive?: boolean; fx?: boolean }> = ({ geo, mat, items, cast = true, receive = true, fx }) => {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!;
    const M = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), sc = new Vector3(), c = new Color();
    items.forEach((it, i) => {
      e.set(...(it.r ?? [0, 0, 0]));
      const s = it.s ?? 1;
      if (typeof s === "number") sc.setScalar(s); else sc.set(...s);
      m.setMatrixAt(i, M.compose(v.set(...it.p), q.setFromEuler(e), sc));
      if (it.c) m.setColorAt(i, c.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    if (fx) m.layers.set(FX_LAYER);
  }, [items, fx]);
  return <instancedMesh key={items.length} ref={ref} args={[geo, mat, items.length]} castShadow={cast} receiveShadow={receive} frustumCulled={false} />;
};

const canvasMat = new Map<string, MeshStandardMaterial | MeshBasicMaterial>();
/** Bahan dari lukisan kanvas (sekali per `key`). */
export const painted = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, o: { basic?: boolean; alpha?: boolean; rough?: number; add?: boolean; emissive?: number; double?: boolean } = {}) => {
  const hit = canvasMat.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!, mulberry32([...key].reduce((a, x) => (a * 31 + x.charCodeAt(0)) >>> 0, 7)));
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const m = o.basic
    ? new MeshBasicMaterial({ map, transparent: !!o.alpha, toneMapped: false, depthWrite: !o.alpha, side: o.double ? DoubleSide : undefined, blending: o.add ? AdditiveBlending : undefined })
    : new MeshStandardMaterial({ map, transparent: !!o.alpha, roughness: o.rough ?? 0.6, side: o.double ? DoubleSide : undefined, ...(o.emissive ? { emissiveMap: map, emissive: new Color("#ffffff"), emissiveIntensity: o.emissive } : {}) });
  canvasMat.set(key, m);
  return m;
};
/** Bidang datar menghadap +z dengan bahan lukisan. */
export const Pic: React.FC<{ m: Material; w: number; h: number; pos?: V3; rot?: V3; fx?: boolean; shadow?: boolean }> = ({ m, w, h, pos, rot, fx, shadow }) => (
  <mesh material={m} position={pos} rotation={rot} layers={fx ? FX_LAYER : 0} receiveShadow={shadow}><planeGeometry args={[w, h]} /></mesh>
);

// ── gambar tokoh balok mini (untuk foto, layar HP, poster) ──────────────────
export type Mini = { x: number; y: number; s: number; hair?: string; skin: string; shirt: string; pants?: string; cap?: boolean; ink?: string; up?: boolean };
export const drawMini = (g: CanvasRenderingContext2D, m: Mini) => {
  const { x, y, s } = m, R = (a: number, b: number, w: number, h: number, c: string, r = 0.1) => { g.fillStyle = c; g.beginPath(); g.roundRect(x + a * s, y + b * s, w * s, h * s, r * s); g.fill(); };
  R(-0.5, 1.75, 0.48, 1.0, m.pants ?? "#3a4152"); R(0.02, 1.75, 0.48, 1.0, m.pants ?? "#3a4152");
  if (m.up) { R(-0.92, -0.1, 0.4, 1.05, m.shirt); R(-0.92, -0.35, 0.4, 0.36, m.skin); } else { R(-0.94, 0.75, 0.42, 0.95, m.shirt); R(-0.94, 1.55, 0.42, 0.32, m.skin); }
  R(0.52, 0.75, 0.42, 0.95, m.shirt); R(0.52, 1.55, 0.42, 0.32, m.skin);
  R(-0.52, 0.75, 1.04, 1.05, m.shirt);
  if (m.hair) R(-0.5, -0.42, 1.0, 0.85, m.hair, 0.24);
  R(-0.4, -0.22, 0.8, 0.86, m.skin, 0.18);
  if (m.hair) { g.fillStyle = m.hair; g.beginPath(); g.moveTo(x - 0.46 * s, y - 0.3 * s); for (let i = 0; i <= 6; i++) g.lineTo(x + (-0.46 + i * 0.153) * s, y + (i % 2 ? 0.1 : -0.06) * s); g.lineTo(x + 0.46 * s, y - 0.34 * s); g.fill(); }
  if (m.cap) { R(-0.52, -0.52, 1.04, 0.36, "#1e1e22", 0.12); R(-0.56, -0.2, 1.12, 0.08, "#1e1e22", 0.03); }
  g.fillStyle = m.ink ?? "#17130f";
  for (const k of [-1, 1]) { g.beginPath(); g.ellipse(x + k * 0.17 * s, y + 0.17 * s, 0.055 * s, 0.09 * s, 0, 0, 7); g.fill(); }
  g.strokeStyle = m.ink ?? "#17130f"; g.lineWidth = 0.045 * s; g.lineCap = "round"; g.beginPath(); g.arc(x, y + 0.28 * s, 0.15 * s, 0.35, Math.PI - 0.35); g.stroke();
};

// ── interior ────────────────────────────────────────────────────────────────
/** Lampu tali yang melengkung di antara titik-titik. */
export const Bulbs: React.FC<{ pts: V3[]; sag?: number; per?: number; on?: number; colors?: string[] }> = ({ pts, sag = 0.8, per = 9, on = 1, colors = ["#ffd9a0"] }) => {
  const { items, wire } = useMemo(() => {
    const items: Item[] = [], path: Vector3[] = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < per; k++) {
      const u = k / per, p = pts[i].map((a, j) => a + (pts[i + 1][j] - a) * u) as V3;
      p[1] -= Math.sin(u * Math.PI) * sag;
      path.push(new Vector3(...p));
      items.push({ p: [p[0], p[1] - 0.2, p[2]] });
    }
    path.push(new Vector3(...pts[pts.length - 1]));
    return { items, wire: new TubeGeometry(new CatmullRomCurve3(path), items.length * 3, 0.03, 5) };
  }, [pts, sag, per]);
  const sock = useMemo(() => items.map((i) => ({ p: [i.p[0], i.p[1] + 0.13, i.p[2]] as V3 })), [items]);
  return (
    <>
      <mesh geometry={wire} material={plastic("#2a2420", 0.7)} />
      <Inst geo={cyl(0.06, 0.07, 0.14, 8)} mat={plastic("#2a2420", 0.6)} items={sock} cast={false} />
      {colors.map((c, q) => <Inst key={c} geo={sphere(0.13, 12, 9)} mat={on > 0.3 ? glow(c, 2.6) : plastic("#8a7a64", 0.2)} items={items.filter((_, i) => i % colors.length === q)} cast={false} receive={false} />)}
    </>
  );
};

/** Tanaman pot berdaun lebar. */
export const Plant: React.FC<{ pos: V3; s?: number; pot?: string; seed?: number }> = ({ pos, s = 1, pot = "#e9e2d4", seed = 4 }) => {
  const leaf = cached("leaf", () => {
    const sh = new Shape();
    sh.moveTo(0, 0); sh.bezierCurveTo(0.34, 0.3, 0.3, 0.95, 0, 1.5); sh.bezierCurveTo(-0.3, 0.95, -0.34, 0.3, 0, 0);
    const g = new ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 8 });
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, p.getZ(i) - y * y * 0.3 + Math.abs(x) * 0.35); }
    g.computeVertexNormals();
    return g;
  });
  const items = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: 22 }, (_, i): Item => ({ p: [0, 1.15 + r() * 0.5, 0], r: [0.25 + (i / 22) * 1.0, i * 2.4 + r(), 0], s: 0.9 + r() * 0.75, c: ["#2f7d3a", "#3f9a48", "#58b254", "#246b34"][Math.floor(r() * 4)] })).map((x) => ({ ...x, r: x.r }));
  }, [seed]);
  return (
    <group position={pos} scale={s}>
      <mesh geometry={cyl(0.72, 0.5, 1.15, 28)} material={plastic(pot, 0.35)} position={[0, 0.58, 0]} {...S} />
      <mesh geometry={torus(0.7, 0.07, 8, 28)} material={plastic(pot, 0.35)} position={[0, 1.14, 0]} rotation={[Math.PI / 2, 0, 0]} {...S} />
      <mesh geometry={cyl(0.66, 0.66, 0.05, 24)} material={plastic("#4a3322", 0.95)} position={[0, 1.1, 0]} />
      {items.map((it, i) => <group key={i} rotation={[0, it.r![1], 0]} position={it.p}><mesh geometry={leaf} material={plastic(it.c!, 0.45)} rotation={[it.r![0], 0, 0]} scale={it.s as number} {...S} /></group>)}
    </group>
  );
};

export const FloorLamp: React.FC<{ pos: V3; on?: number; h?: number }> = ({ pos, on = 1, h = 6 }) => (
  <group position={pos}>
    <mesh geometry={cyl(0.7, 0.8, 0.16, 28)} material={metal("#3a332c", 0.4)} position={[0, 0.08, 0]} {...S} />
    <mesh geometry={cyl(0.06, 0.06, h, 10)} material={metal("#b08a4a", 0.3)} position={[0, h / 2, 0]} {...S} />
    <mesh geometry={cyl(0.62, 1.05, 1.25, 32, true)} position={[0, h + 0.1, 0]} castShadow><meshStandardMaterial color="#ffe3b4" emissive="#ffb765" emissiveIntensity={0.85 * on} side={DoubleSide} roughness={0.8} /></mesh>
    <mesh geometry={sphere(0.26, 14, 10)} material={on > 0.3 ? glow("#fff0cc", 3) : plastic("#cfc4b0", 0.3)} position={[0, h, 0]} />
  </group>
);

export const Sofa: React.FC<{ pos: V3; yaw?: number; w?: number; color?: string; cushions?: string[] }> = ({ pos, yaw = 0, w = 7, color = "#e07a4e", cushions = ["#f3d27a", "#2f7f86"] }) => {
  const m = plastic(color, 0.85), n = 2;
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <mesh geometry={box(w, 0.9, 2.9, 0.22)} material={m} position={[0, 0.85, 0]} {...S} />
      {Array.from({ length: n }, (_, i) => (
        <React.Fragment key={i}>
          <mesh geometry={box((w - 1.3) / n - 0.06, 0.62, 2.35, 0.26)} material={m} position={[(i - 0.5) * ((w - 1.3) / n), 1.5, 0.25]} {...S} />
          <mesh geometry={box((w - 1.3) / n - 0.08, 1.75, 0.75, 0.32)} material={m} position={[(i - 0.5) * ((w - 1.3) / n), 2.55, -0.85]} rotation={[-0.14, 0, 0]} {...S} />
        </React.Fragment>
      ))}
      <mesh geometry={box(w, 2.6, 0.6, 0.24)} material={m} position={[0, 1.9, -1.3]} {...S} />
      {[-1, 1].map((k) => <mesh key={k} geometry={box(0.75, 1.75, 2.9, 0.3)} material={m} position={[k * (w / 2 - 0.3), 1.45, 0.02]} {...S} />)}
      {[-1, 1].flatMap((k) => [-1, 1].map((z) => <mesh key={`${k}${z}`} geometry={cyl(0.12, 0.08, 0.45, 10)} material={plastic("#6a4224", 0.5)} position={[k * (w / 2 - 0.5), 0.22, z * 1.1]} castShadow />))}
      {cushions.map((c, i) => <mesh key={c} geometry={box(1.35, 1.35, 0.5, 0.24)} material={plastic(c, 0.85)} position={[(i ? 1 : -1) * (w / 2 - 1.45), 2.3, 0.05]} rotation={[-0.3, i ? -0.25 : 0.25, 0.14 * (i ? 1 : -1)]} {...S} />)}
    </group>
  );
};

/** Jendela dinding (menghadap +z) dengan pemandangan, kusen, ambang, dan gorden. */
export const RoomWindow: React.FC<{ pos: V3; rot?: V3; w?: number; h?: number; night?: boolean; curtain?: string }> = ({ pos, rot, w = 4, h = 5.2, night, curtain = "#f6e9d2" }) => {
  const view = painted(`view-${!!night}`, 512, 640, (g, r) => {
    const sk = g.createLinearGradient(0, 0, 0, 640);
    if (night) { sk.addColorStop(0, "#0d1a3d"); sk.addColorStop(1, "#3a4c86"); } else { sk.addColorStop(0, "#7cc0ef"); sk.addColorStop(0.7, "#ffe3b0"); sk.addColorStop(1, "#ffd08a"); }
    g.fillStyle = sk; g.fillRect(0, 0, 512, 640);
    if (night) {
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,240,${0.3 + r() * 0.7})`; g.beginPath(); g.arc(r() * 512, r() * 420, 0.8 + r() * 1.8, 0, 7); g.fill(); }
      g.fillStyle = "#fff6d8"; g.shadowColor = "#fff6d8"; g.shadowBlur = 50; g.beginPath(); g.arc(370, 130, 42, 0, 7); g.fill(); g.shadowBlur = 0;
      g.fillStyle = "#26386e"; g.beginPath(); g.arc(352, 120, 38, 0, 7); g.fill();
    } else for (const [x, y, k] of [[130, 130, 1], [380, 210, 0.8]]) { g.fillStyle = "rgba(255,255,255,0.92)"; for (const [dx, dy, q] of [[0, 0, 40], [44, 8, 32], [-42, 10, 30], [18, -22, 30]]) { g.beginPath(); g.arc(x + dx * k, y + dy * k, q * k, 0, 7); g.fill(); } }
    for (const [c, base, amp] of (night ? [["#1a2a55", 470, 40], ["#101c3c", 540, 26]] : [["#8cbf74", 480, 40], ["#5d9d4c", 550, 26]]) as [string, number, number][]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 640); for (let x = 0; x <= 512; x += 8) g.lineTo(x, base - Math.sin(x * 0.013 + base) * amp); g.lineTo(512, 640); g.fill(); }
    if (night) for (let i = 0; i < 9; i++) { g.fillStyle = "#ffcf78"; g.fillRect(30 + i * 54 + r() * 20, 560 + r() * 40, 8, 10); }
  }, { rough: 0.2, emissive: night ? 0.6 : 1.0 });
  const fr = plastic("#fbf7ee", 0.4);
  const fold = cached(`curtain${h}`, () => {
    const pts: number[] = [], idx: number[] = [], n = 24;
    for (let i = 0; i <= n; i++) for (const y of [h / 2 + 0.55, -h / 2 - 0.5]) pts.push((i / n) * 1.25, y, Math.sin((i / n) * Math.PI * 7) * 0.13);
    for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pts, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  });
  return (
    <group position={pos} rotation={rot}>
      <Pic m={view} w={w} h={h} pos={[0, 0, 0.03]} />
      {[[0, h / 2 + 0.12, w + 0.5, 0.28], [0, -h / 2 - 0.12, w + 0.5, 0.28]].map(([x, y, a, b], i) => <mesh key={i} geometry={box(a, b, 0.3, 0.05)} material={fr} position={[x, y, 0.12]} {...S} />)}
      {[-1, 1].map((k) => <mesh key={k} geometry={box(0.28, h + 0.3, 0.3, 0.05)} material={fr} position={[k * (w / 2 + 0.12), 0, 0.12]} {...S} />)}
      <mesh geometry={box(0.14, h, 0.16, 0.03)} material={fr} position={[0, 0, 0.1]} {...S} />
      <mesh geometry={box(w, 0.14, 0.16, 0.03)} material={fr} position={[0, h * 0.14, 0.1]} {...S} />
      <mesh geometry={box(w + 1.1, 0.18, 0.8, 0.05)} material={fr} position={[0, -h / 2 - 0.3, 0.35]} {...S} />
      <mesh geometry={cyl(0.07, 0.07, w + 2.6, 10)} material={metal("#b08a4a", 0.3)} position={[0, h / 2 + 0.6, 0.5]} rotation={[0, 0, Math.PI / 2]} {...S} />
      {[-1, 1].map((k) => <mesh key={k} geometry={fold} position={[k * (w / 2 + 0.75) - (k > 0 ? 0.55 : 0.7), 0, 0.45]} castShadow receiveShadow><meshStandardMaterial color={curtain} roughness={0.9} side={DoubleSide} /></mesh>)}
    </group>
  );
};

/** Berkas cahaya miring dari jendela (tambahan warna, tanpa bayangan). */
export const LightShaft: React.FC<{ pos: V3; rot: V3; w?: number; l?: number; a?: number; color?: string }> = ({ pos, rot, w = 4, l = 14, a = 0.25, color = "255,226,170" }) => {
  const m = painted(`shaft${a}${color}`, 128, 256, (g) => {
    const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, `rgba(${color},${a})`); v.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = v; g.fillRect(0, 0, 128, 256);
    g.globalCompositeOperation = "destination-in"; const h = g.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, "rgba(0,0,0,0)"); h.addColorStop(0.25, "#000"); h.addColorStop(0.75, "#000"); h.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = h; g.fillRect(0, 0, 128, 256);
  }, { basic: true, alpha: true, add: true, double: true });
  return <Pic m={m} w={w} h={l} pos={pos} rot={rot} fx />;
};

/** Debu melayang di berkas cahaya. */
export const Motes: React.FC<{ t: number; n?: number; area?: [V3, V3] }> = ({ t, n = 46, area = [[-7, 4, -10], [7, 11, -5]] }) => {
  const m = useMemo(() => new MeshBasicMaterial({ color: "#ffe9c0", transparent: true, opacity: 0.5, toneMapped: false }), []);
  const base = useMemo(() => { const r = mulberry32(5); return Array.from({ length: n }, () => [r(), r(), r(), 0.4 + r()]); }, [n]);
  const items = base.map(([a, b, c, d]): Item => { const [lo, hi] = area; return { p: [lo[0] + (hi[0] - lo[0]) * a + Math.sin(t * 0.5 * d + a * 9) * 0.5, lo[1] + (hi[1] - lo[1]) * ((b + t * 0.012 * d) % 1), lo[2] + (hi[2] - lo[2]) * c], s: 0.018 + d * 0.014 }; });
  return <Inst geo={sphere(1, 6, 5)} mat={m} items={items} cast={false} receive={false} fx />;
};

/** Bendera segitiga warna-warni pada tali. */
export const Pennants: React.FC<{ a: V3; b: V3; n?: number; sag?: number }> = ({ a, b, n = 12, sag = 0.9 }) => {
  const tri = cached("pennant", () => { const s = new Shape(); s.moveTo(-0.45, 0); s.lineTo(0.45, 0); s.lineTo(0, -1.05); s.lineTo(-0.45, 0); return new ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }); });
  const items = useMemo(() => Array.from({ length: n }, (_, i): Item => { const u = (i + 0.5) / n; return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u], r: [0.06, 0, (u - 0.5) * 0.5], c: ["#e3404a", "#ffd21f", "#2fa39a", "#f58b4c", "#5b8fe0"][i % 5] }; }), [a, b, n, sag]);
  return <Inst geo={tri} mat={plastic("#ffffff", 0.75)} items={items} />;
};

// ── luar ruang ──────────────────────────────────────────────────────────────
/** Pohon rindang: gumpalan daun bersegi dengan tiga nada hijau. */
export const LeafTree: React.FC<{ pos: V3; s?: number; seed?: number; tint?: [string, string, string]; flowers?: string }> = ({ pos, s = 1, seed = 1, tint = ["#3f8f36", "#58ad42", "#7cc654"], flowers }) => {
  const { items, buds } = useMemo(() => {
    const r = mulberry32(seed * 97), items: Item[] = [], buds: Item[] = [];
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, k = i / 26, y = 3.9 + k * 3.7, R = Math.sin(0.35 + k * 2.6) * 2.15;
      const p: V3 = [Math.cos(a) * R * (0.6 + r() * 0.5), y + (r() - 0.5) * 0.5, Math.sin(a) * R * (0.6 + r() * 0.5)], q = 0.95 + r() * 0.65;
      items.push({ p, r: [r() * 3, r() * 3, r() * 3], s: [q, q * 0.85, q], c: tint[Math.min(2, Math.floor(k * 2.2 + r() * 0.9))] });
      if (flowers) for (let j = 0; j < 4; j++) { const b = r() * 6.28; buds.push({ p: [p[0] + Math.cos(b) * q, p[1] + (r() - 0.3) * q * 0.9, p[2] + Math.sin(b) * q], s: 0.13 + r() * 0.08 }); }
    }
    return { items, buds };
  }, [seed, tint, flowers]);
  return (
    <group position={pos} scale={s}>
      <mesh geometry={cyl(0.3, 0.52, 4.4, 9)} material={textured("planks", [0.6, 1], "#a88a70", 0.95)} position={[0, 2.2, 0]} {...S} />
      {[[0.7, 0.55], [-0.75, 2.6], [0.6, 4.6]].map(([t, y], i) => <mesh key={i} geometry={cyl(0.12, 0.2, 1.9, 7)} material={plastic("#6d4a2f", 0.9)} position={[Math.sin(y) * 0.6, 3.7, Math.cos(y) * 0.6]} rotation={[Math.cos(y) * t, 0, -Math.sin(y) * t]} castShadow />)}
      <Inst geo={cached("leafblob", () => new IcosahedronGeometry(1, 2))} mat={plastic("#ffffff", 0.75)} items={items} />
      {flowers ? <Inst geo={sphere(1, 10, 7)} mat={plastic(flowers, 0.6)} items={buds} cast={false} /> : null}
    </group>
  );
};

/** Pagar tanaman bergumpal sepanjang sumbu x. */
export const Hedge: React.FC<{ pos: V3; w: number; h?: number; d?: number; yaw?: number; seed?: number; flowers?: string[] }> = ({ pos, w, h = 1.5, d = 1.3, yaw = 0, seed = 3, flowers }) => {
  const { a, f } = useMemo(() => {
    const r = mulberry32(seed), a: Item[] = [], f: Item[] = [];
    for (let i = 0, n = Math.round(w * 2.6); i < n; i++) { const q = (0.42 + r() * 0.3) * Math.min(1, h / 1.25); a.push({ p: [(r() - 0.5) * w, h * 0.2 + r() * h * 0.65, (r() - 0.5) * d * 0.8], r: [r() * 3, r() * 3, 0], s: q, c: ["#3c8a36", "#4c9f40", "#66b54b"][Math.floor(r() * 3)] }); }
    if (flowers) for (let i = 0; i < w * 3; i++) f.push({ p: [(r() - 0.5) * w, 0.5 + r() * h * 0.75, d * 0.5 + 0.12], s: 0.12 + r() * 0.07, c: flowers[Math.floor(r() * flowers.length)] });
    return { a, f };
  }, [w, h, d, seed, flowers]);
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <mesh geometry={box(w, h * 0.8, d * 0.8, 0.2)} material={plastic("#33782f", 0.9)} position={[0, h * 0.4, 0]} {...S} />
      <Inst geo={cached("leafblob", () => new IcosahedronGeometry(1, 2))} mat={plastic("#ffffff", 0.78)} items={a} />
      {f.length ? <Inst geo={sphere(1, 10, 7)} mat={plastic("#ffffff", 0.55)} items={f} cast={false} /> : null}
    </group>
  );
};

/** Rumpun rumput + bunga kecil tersebar; `skip` = daerah tanpa rumput (jalan, lantai). */
export const Tufts: React.FC<{ n?: number; x: [number, number]; z: [number, number]; skip?: (x: number, z: number) => boolean; seed?: number; tint?: string }> = ({ n = 1500, x, z, skip, seed = 9, tint = "#ffffff" }) => {
  const blade = cached("tuft", () => {
    const p: number[] = [], nn: number[] = [];
    for (let i = 0; i < 6; i++) { const a = i * 1.05, l = 0.32 + (i % 3) * 0.11, cx = Math.cos(a) * 0.07, cz = Math.sin(a) * 0.07, tx = Math.cos(a) * 0.24, tz = Math.sin(a) * 0.24, ox = -Math.sin(a) * 0.045, oz = Math.cos(a) * 0.045; p.push(cx - ox, 0, cz - oz, cx + ox, 0, cz + oz, tx, l, tz); for (let k = 0; k < 3; k++) nn.push(0, 1, 0); }
    const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(p, 3)); g.setAttribute("normal", new Float32BufferAttribute(nn, 3)); return g;
  });
  const m = useMemo(() => new MeshStandardMaterial({ color: tint, roughness: 0.85, side: DoubleSide }), [tint]);
  const { a, f } = useMemo(() => {
    const r = mulberry32(seed), a: Item[] = [], f: Item[] = [];
    while (a.length < n) { const px = x[0] + r() * (x[1] - x[0]), pz = z[0] + r() * (z[1] - z[0]); if (skip?.(px, pz)) { if (r() < 0.002) break; continue; } a.push({ p: [px, 0, pz], r: [0, r() * 6, 0], s: 0.8 + r() * 0.9, c: ["#4f9c38", "#68b548", "#86c958", "#3f8a34"][Math.floor(r() * 4)] }); if (r() < 0.05) f.push({ p: [px + 0.2, 0.36 + r() * 0.15, pz], s: 0.1, c: ["#ffffff", "#ffd84a", "#ff9dbb"][Math.floor(r() * 3)] }); }
    return { a, f };
  }, [n, x[0], x[1], z[0], z[1], seed]);
  return <><Inst geo={blade} mat={m} items={a} cast={false} /><Inst geo={sphere(1, 10, 7)} mat={plastic("#ffffff", 0.6)} items={f} cast={false} /></>;
};

const pane = (key: string, warm: boolean) => painted(`pane-${key}-${warm}`, 256, 256, (g) => {
  const k = g.createLinearGradient(0, 0, 256, 256);
  if (warm) { k.addColorStop(0, "#ffe9b8"); k.addColorStop(1, "#f0a95c"); } else { k.addColorStop(0, "#bfe4f7"); k.addColorStop(0.5, "#6fa9cc"); k.addColorStop(1, "#4d83a8"); }
  g.fillStyle = k; g.fillRect(0, 0, 256, 256);
  g.fillStyle = warm ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.32)"; g.beginPath(); g.moveTo(40, 256); g.lineTo(130, 0); g.lineTo(180, 0); g.lineTo(90, 256); g.fill(); g.beginPath(); g.moveTo(120, 256); g.lineTo(205, 0); g.lineTo(222, 0); g.lineTo(137, 256); g.fill();
  g.fillStyle = "rgba(255,250,240,0.75)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(80, 0); g.quadraticCurveTo(60, 120, 0, 190); g.fill(); g.beginPath(); g.moveTo(256, 0); g.lineTo(176, 0); g.quadraticCurveTo(196, 120, 256, 190); g.fill();
}, { rough: 0.12, emissive: warm ? 0.9 : 0.12 });

/** Jendela luar gedung/rumah: kusen, kisi, ambang, kanopi opsional; menghadap +z. */
export const OutWindow: React.FC<{ pos: V3; w?: number; h?: number; frame?: string; lit?: boolean; awning?: string; box?: boolean }> = ({ pos, w = 3, h = 3, frame = "#ffffff", lit = false, awning, box: planter }) => (
  <group position={pos}>
    <mesh geometry={box(w + 0.5, h + 0.5, 0.24, 0.06)} material={plastic(frame, 0.45)} {...S} />
    <Pic m={pane("a", lit)} w={w} h={h} pos={[0, 0, 0.13]} />
    <mesh geometry={box(0.13, h, 0.12, 0.03)} material={plastic(frame, 0.45)} position={[0, 0, 0.16]} castShadow />
    <mesh geometry={box(w, 0.13, 0.12, 0.03)} material={plastic(frame, 0.45)} position={[0, h * 0.16, 0.16]} castShadow />
    <mesh geometry={box(w + 0.9, 0.2, 0.6, 0.05)} material={plastic(frame, 0.45)} position={[0, -h / 2 - 0.3, 0.26]} {...S} />
    {awning ? Array.from({ length: 6 }, (_, i) => <mesh key={i} geometry={box((w + 0.9) / 6, 0.08, 1.3, 0.02)} material={plastic(i % 2 ? "#fbf7ee" : awning, 0.7)} position={[-(w + 0.9) / 2 + ((i + 0.5) * (w + 0.9)) / 6, h / 2 + 0.45, 0.66]} rotation={[0.55, 0, 0]} {...S} />) : null}
    {planter ? <Hedge pos={[0, -h / 2 - 0.2, 0.45]} w={w} h={0.6} d={0.5} seed={Math.round(Math.abs(pos[0]) * 7) + 2} flowers={["#ff6f91", "#ffd84a", "#ffffff"]} /> : null}
  </group>
);

const gable = (w: number, h: number, d: number) => cached(`gable${w},${h},${d}`, () => {
  const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0);
  const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
});
/** Rumah kampung ceria menghadap +z: atap pelana bergenteng, teras, pintu, jendela berkanopi, cerobong. */
export const Cottage: React.FC<{ pos: V3; yaw?: number; wall?: string; trim?: string; roof?: string; lit?: boolean; seed?: number }> = ({ pos, yaw = 0, wall = "#f3d9a4", trim = "#ffffff", roof = "#ffffff", lit = false }) => {
  const W = 9, D = 8, H = 6, RH = 3.4, sl = Math.hypot(D / 2 + 0.8, RH + 0.55), an = Math.atan2(RH + 0.55, D / 2 + 0.8);
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <mesh geometry={box(W, H, D, 0.05)} material={textured("plaster", [3, 2], wall)} position={[0, H / 2, 0]} {...S} />
      <mesh geometry={box(W + 0.16, 1.1, D + 0.16, 0.05)} material={textured("brick", [3, 0.5])} position={[0, 0.55, 0]} {...S} />
      <mesh geometry={gable(D, RH, W)} material={textured("plaster", [0.25, 0.25], wall)} position={[0, H, 0]} rotation={[0, Math.PI / 2, 0]} {...S} />
      {[-1, 1].map((k) => (
        <group key={k} position={[0, H + RH / 2 + 0.02, (k * (D / 2 + 0.5)) / 2]} rotation={[k * an, 0, 0]}>
          <mesh geometry={box(W + 1.4, 0.26, sl, 0.05)} material={textured("roof", [3.2, 1.7], roof, 0.7)} {...S} />
          <mesh geometry={box(W + 1.5, 0.34, 0.18, 0.04)} material={plastic(trim, 0.5)} position={[0, -0.02, (k * sl) / 2]} {...S} />
        </group>
      ))}
      <mesh geometry={cyl(0.2, 0.2, W + 1.5, 10)} material={plastic("#a5452e", 0.7)} position={[0, H + RH + 0.38, 0]} rotation={[0, 0, Math.PI / 2]} {...S} />
      <mesh geometry={box(1, 2.4, 1, 0.05)} material={textured("brick", [0.5, 1])} position={[2.6, H + RH - 0.4, -1.4]} {...S} />
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <mesh key={`${x}${z}`} geometry={box(0.34, H, 0.34, 0.04)} material={plastic(trim, 0.5)} position={[(x * W) / 2, H / 2, (z * D) / 2]} {...S} />))}
      {/* pintu + teras */}
      <mesh geometry={box(2.1, 3.9, 0.2, 0.05)} material={plastic(trim, 0.5)} position={[-2.1, 2.2, D / 2 + 0.05]} {...S} />
      <mesh geometry={box(1.65, 3.5, 0.24, 0.05)} material={plastic("#2f7f86", 0.4)} position={[-2.1, 2.1, D / 2 + 0.08]} {...S} />
      {[1.3, 2.9].map((y) => <mesh key={y} geometry={box(1.1, 1.1, 0.06, 0.03)} material={plastic("#3b949b", 0.4)} position={[-2.1, y, D / 2 + 0.2]} />)}
      <mesh geometry={sphere(0.1, 10, 8)} material={metal("#e2b84d", 0.25)} position={[-1.5, 2.1, D / 2 + 0.28]} />
      <mesh geometry={box(3.2, 0.36, 1.9, 0.05)} material={textured("pavers", [0.8, 0.5])} position={[-2.1, 0.18, D / 2 + 0.95]} {...S} />
      <OutWindow pos={[2.1, 3.1, D / 2 + 0.05]} w={2.6} h={2.2} frame={trim} awning="#e3564a" box lit={lit} />
      {[-1, 1].map((k) => <group key={k} position={[(k * W) / 2, 0, 0]} rotation={[0, (k * Math.PI) / 2, 0]}><OutWindow pos={[0, 3.2, 0.05]} w={2.4} h={2.2} frame={trim} lit={lit} awning="#3a8f8a" /></group>)}
    </group>
  );
};

export const PicketFence: React.FC<{ pos: V3; w: number; yaw?: number; color?: string }> = ({ pos, w, yaw = 0, color = "#fbf8f0" }) => {
  const items = useMemo(() => Array.from({ length: Math.floor(w / 0.55) }, (_, i): Item => ({ p: [-w / 2 + 0.28 + i * 0.55, 0.75, 0] })), [w]);
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <Inst geo={box(0.3, 1.4, 0.1, 0.04)} mat={plastic(color, 0.6)} items={items} />
      <Inst geo={cyl(0, 0.21, 0.24, 4)} mat={plastic(color, 0.6)} items={useMemo(() => items.map((i) => ({ p: [i.p[0], 1.55, 0] as V3, r: [0, Math.PI / 4, 0] as V3, s: [1, 1, 0.45] as V3 })), [items])} />
      {[0.45, 1.05].map((y) => <mesh key={y} geometry={box(w, 0.14, 0.08, 0.03)} material={plastic(color, 0.6)} position={[0, y, -0.08]} {...S} />)}
    </group>
  );
};

/** Tiang listrik sepanjang -z dengan kabel melengkung + lampu jalan. */
export const PowerLine: React.FC<{ x: number; z0: number; n?: number; gap?: number; lit?: boolean }> = ({ x, z0, n = 4, gap = 14, lit }) => {
  const wire = useMemo(() => {
    const out: TubeGeometry[] = [];
    for (const dx of [-0.9, 0, 0.9]) { const p: Vector3[] = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 8; k++) { const u = k / 8; p.push(new Vector3(dx, 10.3 - Math.sin(u * Math.PI) * 0.9, z0 - (i + u) * gap)); } p.push(new Vector3(dx, 10.3, z0 - (n - 1) * gap)); out.push(new TubeGeometry(new CatmullRomCurve3(p), n * 14, 0.03, 4)); }
    return out;
  }, [n, gap, z0]);
  return (
    <group position={[x, 0, 0]}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[0, 0, z0 - i * gap]}>
          <mesh geometry={cyl(0.16, 0.24, 11, 10)} material={textured("planks", [0.3, 2], "#b9a48e", 0.95)} position={[0, 5.5, 0]} {...S} />
          <mesh geometry={box(2.4, 0.2, 0.2, 0.04)} material={plastic("#6b4a30", 0.8)} position={[0, 10.1, 0]} {...S} />
          <mesh geometry={cyl(0.05, 0.05, 1.6, 8)} material={metal("#5a6068", 0.4)} position={[x < 0 ? 0.8 : -0.8, 7.6, 0]} rotation={[0, 0, Math.PI / 2]} {...S} />
          <mesh geometry={box(0.8, 0.2, 0.42, 0.08)} material={lit ? glow("#ffe0a0", 2.4) : plastic("#dfe3e6", 0.3)} position={[x < 0 ? 1.7 : -1.7, 7.52, 0]} {...S} />
        </group>
      ))}
      {wire.map((g, i) => <mesh key={i} geometry={g} material={plastic("#22252a", 0.6)} />)}
    </group>
  );
};

/** Bukit lembut di kejauhan. */
export const Hills: React.FC<{ z?: number; tint?: [string, string] }> = ({ z = -95, tint = ["#7fb86a", "#9ac98a"] }) => (
  <group>
    {([[-60, 34, 0], [-8, 26, 1], [46, 38, 0], [96, 30, 1], [-112, 32, 1]] as const).map(([x, r, k]) => <mesh key={x} geometry={sphere(1, 28, 14, Math.PI * 2, Math.PI / 2)} material={plastic(tint[k], 0.95)} position={[x, -1, z - k * 18]} scale={[r * 1.35, r * 0.42, r * 0.6]} />)}
  </group>
);

// ── hujan ───────────────────────────────────────────────────────────────────
/** Hujan: garis jatuh memudar, riak + percikan di tanah, tetes dari tepi payung (`drip` = pusat payung & jari-jari). */
export const RainFX: React.FC<{ t: number; n?: number; keep?: (x: number, y: number, z: number) => boolean; drip?: { c: V3; r: number } }> = ({ t, n = 620, keep, drip }) => {
  const streak = painted("streak", 16, 128, (g) => { const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, "rgba(225,240,255,0)"); v.addColorStop(1, "rgba(236,246,255,0.62)"); g.fillStyle = v; g.beginPath(); g.moveTo(8, 0); g.lineTo(13, 118); g.arc(8, 118, 5, 0, Math.PI); g.fill(); }, { basic: true, alpha: true, double: true });
  const ringM = painted("ripple-ring", 128, 128, (g) => { for (const [q, a, w] of [[56, 0.5, 5], [36, 0.28, 3]]) { g.strokeStyle = `rgba(235,246,255,${a})`; g.lineWidth = w; g.beginPath(); g.arc(64, 64, q, 0, 7); g.stroke(); } }, { basic: true, alpha: true, double: true });
  const quad = cached("quad", () => { const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setAttribute("uv", new Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; });
  const seeds = useMemo(() => { const r = mulberry32(17); return Array.from({ length: n }, () => ({ x: (r() - 0.5) * 24, z: -16 + r() * 25, ph: r(), sp: 1.5 + r() * 0.8, l: 0.7 + r() * 0.9 })); }, [n]);
  const fall: Item[] = [], ring: Item[] = [], hop: Item[] = [], off: Item = { p: [0, -50, 0], s: 0.001 };
  for (const d of seeds) {
    const f = (((t * d.sp + d.ph) % 1) + 1) % 1, y = 13 - f * 13;
    fall.push(keep && !keep(d.x, y, d.z) ? off : { p: [d.x - y * 0.035, y, d.z], r: [0, 0, 0.035], s: [0.045, d.l * 1.5, 1] });
  }
  seeds.slice(0, 260).forEach((d, i) => {
    const f = (((t * 1.7 + d.ph * 3.1) % 1) + 1) % 1, x = d.x * 0.45, dry = keep && !keep(x, 0.2, d.z);
    ring.push(dry ? off : { p: [x, 0.1 + i * 0.00005, d.z], r: [-Math.PI / 2, 0, 0], s: (0.1 + f * 0.62) * (f > 0.92 ? 0.001 : 1) });
    for (const k of [-1, 1]) hop.push(dry || f > 0.4 ? off : { p: [x + k * f * 0.5, 0.12 + Math.sin((f / 0.4) * Math.PI) * 0.28, d.z], s: 0.035 });
  });
  if (drip) for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; if (Math.sin(a) > 0.35) continue; /* jangan menetes di depan wajah */ const f = (((t * 1.25 + i * 0.37) % 1) + 1) % 1; hop.push({ p: [drip.c[0] + Math.cos(a) * drip.r, drip.c[1] - f * f * drip.c[1], drip.c[2] + Math.sin(a) * drip.r], s: [0.025, 0.06, 0.025] }); }
  const dropM = useMemo(() => new MeshBasicMaterial({ color: "#eaf5ff", transparent: true, opacity: 0.8, toneMapped: false }), []);
  return <><Inst geo={quad} mat={streak} items={fall} cast={false} receive={false} fx /><Inst geo={quad} mat={ringM} items={ring} cast={false} receive={false} fx /><Inst geo={sphere(1, 6, 5)} mat={dropM} items={hop} cast={false} receive={false} fx /></>;
};

/** Genangan mengilap tak beraturan di jalan basah. */
export const Puddles: React.FC<{ at: [number, number, number][] }> = ({ at }) => {
  const m = useMemo(() => new MeshStandardMaterial({ color: "#5f7183", roughness: 0.04, metalness: 0.35 }), []);
  const geo = (k: number) => cached(`puddle${k}`, () => { const r = mulberry32(k + 3), s = new Shape(), pts = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.283, q = 0.7 + r() * 0.45; return new Vector2(Math.cos(a) * q * 1.5, Math.sin(a) * q * 0.8); }); s.moveTo(pts[0].x, pts[0].y); s.splineThru([...pts.slice(1), pts[0]]); const g = new ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 40 }); g.rotateX(-Math.PI / 2); return g; });
  return <>{at.map(([x, z, s], i) => <mesh key={i} geometry={geo(i % 4)} material={m} position={[x, 0.075, z]} scale={[s, 1, s]} receiveShadow />)}</>;
};

// ── payung ──────────────────────────────────────────────────────────────────
/** Kanopi payung melengkung delapan juring; sumbu +y, puncak di y=`h`. */
export const canopyGeo = (gore: number, R = 2.5, h = 1.15) => cached(`canopy${gore}${R}${h}`, () => {
  const p: number[] = [], idx: number[] = [], nr = 9, na = 8, a0 = (gore / 8) * Math.PI * 2;
  for (let i = 0; i <= nr; i++) for (let k = 0; k <= na; k++) {
    const u = i / nr, v = k / na, sc = Math.sin(v * Math.PI), rr = R * u * (1 - 0.075 * sc * u * u), a = a0 + (v * Math.PI) / 4;
    p.push(Math.cos(a) * rr, h * (1 - Math.pow(u, 1.9)) + 0.12 * sc * Math.sin(u * Math.PI), Math.sin(a) * rr);
  }
  for (let i = 0; i < nr; i++) for (let k = 0; k < na; k++) { const a = i * (na + 1) + k, b = a + na + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
export const flameGeo = () => cached("flame", () => new LatheGeometry([[0, 0], [0.07, 0.05], [0.095, 0.13], [0.06, 0.25], [0.02, 0.36], [0, 0.42]].map(([a, b]) => new Vector2(a, b)), 14));
