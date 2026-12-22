// Materials: blocky-game "smooth plastic" plus procedural canvas textures (cobble, stone with
// brick bands, planks, tiles, carpet, grass, water ripples). Everything cached and seeded.
import { CanvasTexture, Color, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, type Texture } from "three";
import { mulberry32 } from "./util.ts";

const mats = new Map<string, MeshStandardMaterial>();

/** Flat smooth plastic, the blocky-avatar look. */
export const plastic = (color: string, rough = 0.42) => {
  const k = `p${color}${rough}`;
  let m = mats.get(k);
  if (!m) {
    m = new MeshStandardMaterial({ color: new Color(color), roughness: rough, metalness: 0 });
    mats.set(k, m);
  }
  return m;
};
export const metal = (color: string, rough = 0.32) => {
  const k = `m${color}${rough}`;
  let m = mats.get(k);
  if (!m) {
    m = new MeshStandardMaterial({ color: new Color(color), roughness: rough, metalness: 0.85 });
    mats.set(k, m);
  }
  return m;
};
export const glow = (color: string, intensity = 2) => {
  const k = `g${color}${intensity}`;
  let m = mats.get(k);
  if (!m) {
    m = new MeshStandardMaterial({ color: new Color(color), emissive: new Color(color), emissiveIntensity: intensity, roughness: 0.6 });
    mats.set(k, m);
  }
  return m;
};

type Painter = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void;
const texCache = new Map<string, CanvasTexture>();
const canvasTex = (key: string, w: number, h: number, paint: Painter, seed = 7): CanvasTexture => {
  let t = texCache.get(key);
  if (t) return t;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  paint(g, w, h, mulberry32(seed));
  t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
};
const shade = (hex: string, k: number) => {
  const c = new Color(hex);
  c.multiplyScalar(k);
  return `#${c.getHexString()}`;
};

/** Peta normal dari terang-gelap lukisan (Sobel): celah papan, ubin, dan serat ikut menangkap cahaya. */
export const normalFrom = (src: HTMLCanvasElement, strength: number, size = Math.min(512, src.width)): CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(src, 0, 0, size, size);
  const im = g.getImageData(0, 0, size, size), d = im.data;
  const L = new Float32Array(size * size);
  for (let i = 0; i < L.length; i++) L[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
  for (let y = 0; y < size; y++) {
    const u = ((y + size - 1) % size) * size, v = ((y + 1) % size) * size, r = y * size;
    for (let x = 0; x < size; x++) {
      const a = (x + size - 1) % size, b = (x + 1) % size, i = (r + x) * 4;
      const nx = (L[r + a] - L[r + b]) * strength, ny = (L[v + x] - L[u + x]) * strength, k = 127 / Math.hypot(nx, ny, 1);
      d[i] = 128 + nx * k; d[i + 1] = 128 + ny * k; d[i + 2] = 128 + k; d[i + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  return t;
};

const cobble: Painter = (g, w, h, r) => {
  g.fillStyle = "#6f655a";
  g.fillRect(0, 0, w, h);
  const n = 11;
  const cs = w / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const cx = (x + 0.5 + (y % 2) * 0.5) * cs + (r() - 0.5) * cs * 0.25;
      const cy = (y + 0.5) * cs + (r() - 0.5) * cs * 0.25;
      const rx = cs * (0.38 + r() * 0.08), ry = cs * (0.36 + r() * 0.08);
      const base = ["#a39684", "#8f8270", "#b2a590", "#978a76", "#857a6b"][Math.floor(r() * 5)];
      for (const dx of [-w, 0, w]) {
        const grd = g.createRadialGradient(cx + dx - rx * 0.3, cy - ry * 0.3, 1, cx + dx, cy, rx * 1.1);
        grd.addColorStop(0, shade(base, 1.18));
        grd.addColorStop(1, shade(base, 0.72));
        g.fillStyle = grd;
        g.beginPath();
        g.ellipse(cx + dx, cy, rx, ry, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
    }
};

const stoneBand: Painter = (g, w, h, r) => {
  // Big ashlar blocks with a red-brick band every few courses (Theodosian-wall look).
  g.fillStyle = "#8e8576";
  g.fillRect(0, 0, w, h);
  const rows = 8;
  const rh = h / rows;
  for (let y = 0; y < rows; y++) {
    const brick = y % 4 === 3;
    const bw = brick ? w / 10 : w / 4;
    const off = (y % 2) * bw * 0.5;
    for (let x = -1; x < w / bw + 1; x++) {
      const base = brick
        ? ["#9b4a33", "#8c3f2b", "#a85a3e"][Math.floor(r() * 3)]
        : ["#cbbf9f", "#bdb08f", "#d4c8a8", "#b6a886", "#c6b996"][Math.floor(r() * 5)];
      const x0 = x * bw + off;
      const grd = g.createLinearGradient(0, y * rh, 0, (y + 1) * rh);
      grd.addColorStop(0, shade(base, 1.08));
      grd.addColorStop(1, shade(base, 0.86));
      g.fillStyle = grd;
      g.fillRect(x0 + 2, y * rh + 2, bw - 4, rh - 4);
      // pits
      g.fillStyle = "rgba(60,50,40,0.18)";
      for (let k = 0; k < 6; k++) g.fillRect(x0 + r() * bw, y * rh + r() * rh, 2 + r() * 4, 2 + r() * 3);
    }
  }
};

const planks: Painter = (g, w, h, r) => {
  // papan lantai berselang-seling: warna tiap papan berbeda, serat halus, sesekali mata kayu
  const n = 8, rh = h / n;
  for (let i = 0; i < n; i++) {
    let x = -r() * w * 0.5;
    const x00 = x;
    while (x < w) {
      const pw = x === x00 ? w * 0.5 + x + w * 0.1 : w * (0.4 + r() * 0.25);
      const base = shade("#96643a", 0.86 + r() * 0.3);
      g.save();
      g.beginPath(); g.rect(x, i * rh, pw, rh); g.clip();
      g.fillStyle = base; g.fillRect(x, i * rh, pw, rh);
      for (let k = 0; k < 26; k++) {
        const y = i * rh + r() * rh, a = (r() - 0.5) * 9;
        g.strokeStyle = r() < 0.6 ? `rgba(58,30,12,${0.07 + r() * 0.13})` : `rgba(255,214,160,${0.05 + r() * 0.09})`;
        g.lineWidth = 0.8 + r() * 2.2;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + pw * 0.3, y + a, x + pw * 0.7, y - a, x + pw, y + a * 0.4); g.stroke();
      }
      if (r() < 0.35) {
        const kx = x + pw * (0.2 + r() * 0.6), ky = (i + 0.3 + r() * 0.4) * rh;
        for (let q = 5; q > 0; q--) { g.strokeStyle = `rgba(60,30,12,${0.32 - q * 0.04})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(kx, ky, q * 4.4, q * 2.1, 0, 0, 7); g.stroke(); }
      }
      g.fillStyle = "rgba(255,225,180,0.16)"; g.fillRect(x, i * rh + 3, pw, 2);
      g.fillStyle = "rgba(34,16,6,0.75)"; g.fillRect(x, i * rh, pw, 3); g.fillRect(x + pw - 3, i * rh, 3, rh);
      g.restore();
      x += pw;
    }
  }
};

/** Kabut warna lembut (skala besar) supaya bidang luas tidak rata, tanpa bintik kotak. */
const mottle = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, dark: string, light: string, size: number) => {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, q = size * (0.5 + r()), c = r() < 0.5 ? dark : light;
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      if (x + dx < -q || x + dx > w + q || y + dy < -q || y + dy > h + q) continue;
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q);
      gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, "0)"));
      g.fillStyle = gr; g.fillRect(x + dx - q, y + dy - q, q * 2, q * 2);
    }
  }
};
const speck = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, cols: string[], a: number, b: number) => {
  for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); g.arc(r() * w, r() * h, a + r() * (b - a), 0, 7); g.fill(); }
};
const asphalt: Painter = (g, w, h, r) => {
  g.fillStyle = "#85898f"; g.fillRect(0, 0, w, h);
  mottle(g, w, h, r, 40, "rgba(50,54,60,0.16)", "rgba(190,194,198,0.13)", w * 0.22);
  speck(g, w, h, r, 9000, ["#777b81", "#92969b", "#6c7076", "#a0a3a6", "#7e8288"], 0.6, 1.9);
  g.strokeStyle = "rgba(48,50,54,0.55)";
  for (let i = 0; i < 3; i++) { let x = r() * w, y = r() * h; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo((x += (r() - 0.35) * 40), (y += (r() - 0.5) * 44)); g.stroke(); }
};
const cork: Painter = (g, w, h, r) => {
  g.fillStyle = "#c08a52"; g.fillRect(0, 0, w, h);
  speck(g, w, h, r, 5200, ["#a87340", "#d3a068", "#96612f", "#c9935a", "#dcae78"], 1.2, 4.2);
};
const pavers: Painter = (g, w, h, r) => {
  // paving blok berselang-seling, sudut tumpul, warna pasir hangat
  g.fillStyle = "#8f8674"; g.fillRect(0, 0, w, h);
  const rows = 8, bw = w / 4, bh = h / rows;
  for (let y = 0; y < rows; y++) for (let x = -1; x < 5; x++) {
    const x0 = x * bw + (y % 2) * bw * 0.5, k = ((x + 4) % 4) * 31 + y * 17, v = Math.sin(k * 12.9) * 0.5 + 0.5;
    const base = shade(["#e2d3b6", "#d8c4a2", "#e9dcc3", "#d3bd9b"][k % 4], 0.94 + v * 0.1);
    const gr = g.createLinearGradient(x0, y * bh, x0, (y + 1) * bh);
    gr.addColorStop(0, shade(base, 1.07)); gr.addColorStop(0.15, base); gr.addColorStop(0.85, base); gr.addColorStop(1, shade(base, 0.86));
    g.fillStyle = gr; g.beginPath(); g.roundRect(x0 + 2.5, y * bh + 2.5, bw - 5, bh - 5, 8); g.fill();
  }
  speck(g, w, h, r, 1500, ["rgba(120,100,70,0.16)", "rgba(255,250,235,0.2)"], 0.8, 2.4);
};
const rug: Painter = (g, w, h, r) => {
  // karpet tenun: bidang toska tua, bingkai krem, dan barisan wajik
  const T = "#23737a", K = "#f0dfba", M = "#e58a4e", N = "#174f56";
  g.fillStyle = T; g.fillRect(0, 0, w, h);
  const fr = (i: number, t: number, c: string) => { g.strokeStyle = c; g.lineWidth = t; g.strokeRect(i, i * 1.36, w - 2 * i, h - 2 * i * 1.36); };
  fr(6, 14, K); fr(34, 7, M); fr(58, 20, N); fr(80, 5, K);
  const dia = (x: number, y: number, q: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - q * 1.36); g.lineTo(x + q, y); g.lineTo(x, y + q * 1.36); g.lineTo(x - q, y); g.fill(); };
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
    const x = 140 + (i * (w - 280)) / 8, y = 180 + (j * (h - 360)) / 6;
    if ((i + j) % 2) dia(x, y, 9, M); else { dia(x, y, 30, N); dia(x, y, 21, K); dia(x, y, 12, T); }
  }
  g.globalAlpha = 0.13;
  for (let y = 0; y < h; y += 4) { g.fillStyle = (y / 4) % 2 ? "#ffffff" : "#000000"; g.fillRect(0, y, w, 2); }
  g.globalAlpha = 1; void r;
};
const wallpaint: Painter = (g, w, h, r) => {
  // cat dinding putih-tulang yang diberi warna lewat tint; hanya kabut halus + bekas rol
  g.fillStyle = "#f4f2ee"; g.fillRect(0, 0, w, h);
  mottle(g, w, h, r, 26, "rgba(150,140,125,0.05)", "rgba(255,255,255,0.08)", w * 0.3);
  speck(g, w, h, r, 2600, ["rgba(130,120,110,0.05)", "rgba(255,255,255,0.10)"], 0.7, 1.8);
};
const brick: Painter = (g, w, h, r) => {
  g.fillStyle = "#cbbba6"; g.fillRect(0, 0, w, h);
  const rows = 10, bh = h / rows, bw = w / 5;
  for (let y = 0; y < rows; y++) for (let x = -1; x < 6; x++) {
    const v = Math.sin((((x + 5) % 5) * 7 + y * 13) * 5.3) * 0.5 + 0.5;
    g.fillStyle = shade("#b4583f", 0.82 + v * 0.34); g.beginPath(); g.roundRect(x * bw + (y % 2) * bw * 0.5 + 2, y * bh + 2, bw - 4, bh - 4, 3); g.fill();
  }
  speck(g, w, h, r, 1500, ["rgba(60,20,10,0.12)", "rgba(255,220,200,0.12)"], 0.7, 2.2);
};

const tiles: Painter = (g, w, h, r) => {
  const n = 4;
  const s = w / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      g.fillStyle = (x + y) % 2 ? "#e8dcc4" : "#d8c7a6";
      g.fillRect(x * s, y * s, s, s);
      g.fillStyle = "#2f6f8f";
      g.save();
      g.translate(x * s + s / 2, y * s + s / 2);
      g.rotate(Math.PI / 4);
      g.fillRect(-s * 0.12, -s * 0.12, s * 0.24, s * 0.24);
      g.restore();
      g.strokeStyle = "rgba(90,70,50,0.35)";
      g.lineWidth = 3;
      g.strokeRect(x * s, y * s, s, s);
      void r;
    }
};

const carpet: Painter = (g, w, h, r) => {
  g.fillStyle = "#a3242b";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#e3b34c";
  g.lineWidth = w * 0.03;
  g.strokeRect(w * 0.06, h * 0.06, w * 0.88, h * 0.88);
  g.strokeStyle = "#1f3f6b";
  g.lineWidth = w * 0.015;
  g.strokeRect(w * 0.12, h * 0.12, w * 0.76, h * 0.76);
  g.fillStyle = "#e3b34c";
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      g.save();
      g.translate(w * (0.25 + i * 0.125), h * (0.25 + j * 0.125));
      g.rotate(Math.PI / 4);
      g.fillRect(-w * 0.02, -w * 0.02, w * 0.04, w * 0.04);
      g.restore();
    }
  void r;
};

const grass: Painter = (g, w, h, r) => {
  g.fillStyle = "#5aa43c"; g.fillRect(0, 0, w, h);
  mottle(g, w, h, r, 34, "rgba(34,92,28,0.22)", "rgba(168,214,92,0.2)", w * 0.2);
  for (let i = 0; i < 7000; i++) {
    const x = r() * w, y = r() * h, l = 6 + r() * 12, a = -Math.PI / 2 + (r() - 0.5) * 1.3;
    g.strokeStyle = ["rgba(58,128,40,0.55)", "rgba(116,186,70,0.5)", "rgba(44,104,34,0.5)", "rgba(150,206,86,0.42)"][Math.floor(r() * 4)];
    g.lineWidth = 1 + r() * 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
};

const sand: Painter = (g, w, h, r) => {
  g.fillStyle = "#cdb88a";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2000; i++) {
    g.fillStyle = ["#c2ad7e", "#d6c294", "#bba574"][Math.floor(r() * 3)];
    g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4);
  }
};

const roofTiles: Painter = (g, w, h, r) => {
  // genteng lengkung bertumpuk: tiap genteng punya sisi terang dan bayangan di ujung bawah
  const rows = 8, cols = 8, tw = w / cols, th = h / rows;
  g.fillStyle = "#6e2c1c"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < rows; y++) for (let x = -1; x <= cols; x++) {
    const v = Math.sin((((x + cols) % cols) * 7 + y * 13) * 5.3) * 0.5 + 0.5, base = shade("#c0573a", 0.84 + v * 0.28), x0 = (x + (y % 2) * 0.5) * tw;
    const gr = g.createLinearGradient(x0, 0, x0 + tw, 0);
    gr.addColorStop(0, shade(base, 0.62)); gr.addColorStop(0.35, shade(base, 1.18)); gr.addColorStop(1, shade(base, 0.7));
    g.fillStyle = gr; g.beginPath(); g.roundRect(x0 + 1, y * th - 4, tw - 2, th + 1, [0, 0, tw * 0.42, tw * 0.42]); g.fill();
  }
  void r;
};

const plaster: Painter = (g, w, h, r) => {
  g.fillStyle = "#f1e6cf"; g.fillRect(0, 0, w, h);
  mottle(g, w, h, r, 30, "rgba(150,118,76,0.07)", "rgba(255,252,240,0.12)", w * 0.26);
  speck(g, w, h, r, 3000, ["rgba(140,112,76,0.07)", "rgba(255,255,250,0.12)"], 0.7, 2.2);
};

const ripple: Painter = (g, w, h, r) => {
  // Normal-map-like ripples encoded as colour: neutral (128,128,255) with soft waves.
  const img = g.createImageData(w, h);
  const ph = Array.from({ length: 6 }, () => [r() * 6.28, 1 + Math.floor(r() * 4), 1 + Math.floor(r() * 4)]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let dx = 0, dy = 0;
      for (const [p, fx, fy] of ph) {
        const a = ((x / w) * fx + (y / h) * fy) * Math.PI * 2 + p;
        dx += Math.cos(a) * fx * 0.12;
        dy += Math.cos(a) * fy * 0.12;
      }
      const i = (y * w + x) * 4;
      img.data[i] = 128 + dx * 60;
      img.data[i + 1] = 128 + dy * 60;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
};

export const TEX = {
  cobble: () => canvasTex("cobble", 512, 512, cobble, 11),
  stone: () => canvasTex("stone", 512, 512, stoneBand, 21),
  planks: () => canvasTex("planks", 1024, 1024, planks, 31),
  tiles: () => canvasTex("tiles", 512, 512, tiles, 41),
  carpet: () => canvasTex("carpet", 512, 512, carpet, 51),
  grass: () => canvasTex("grass", 1024, 1024, grass, 61),
  sand: () => canvasTex("sand", 512, 512, sand, 71),
  roof: () => canvasTex("roof", 512, 512, roofTiles, 81),
  plaster: () => canvasTex("plaster", 512, 512, plaster, 91),
  asphalt: () => canvasTex("asphalt", 1024, 1024, asphalt, 111),
  cork: () => canvasTex("cork", 512, 512, cork, 121),
  pavers: () => canvasTex("pavers", 1024, 1024, pavers, 131),
  rug: () => canvasTex("rug", 1024, 1024, rug, 141),
  wall: () => canvasTex("wall", 512, 512, wallpaint, 151),
  brick: () => canvasTex("brick", 512, 512, brick, 161),
  ripple: () => {
    const t = canvasTex("ripple", 256, 256, ripple, 101);
    t.colorSpace = "";
    return t;
  },
};

/** Kekuatan timbul tiap tekstur (0 = rata). */
const BUMP: Partial<Record<keyof typeof TEX, number>> = { planks: 1.6, tiles: 0.8, grass: 2.2, sand: 1.2, roof: 3.2, plaster: 2, cobble: 3, stone: 2, asphalt: 2.4, cork: 1.6, pavers: 2.2, rug: 0.9, wall: 3, brick: 2.4, carpet: 0.6 };
const normals = new Map<string, CanvasTexture>();

/** Textured material; `rep` = texture repeats (cloned texture per key). */
export const textured = (name: keyof typeof TEX, rep: [number, number], tint = "#ffffff", rough = 0.85) => {
  const k = `t${name}${rep}${tint}${rough}`;
  let m = mats.get(k);
  if (!m) {
    const base = TEX[name]() as Texture;
    const t = base.clone();
    t.repeat.set(rep[0], rep[1]);
    t.needsUpdate = true;
    m = new MeshStandardMaterial({ map: t, color: new Color(tint), roughness: rough, metalness: 0 });
    const bump = BUMP[name];
    if (bump) {
      let n = normals.get(name);
      if (!n) normals.set(name, (n = normalFrom((base as CanvasTexture).image as HTMLCanvasElement, bump)));
      m.normalMap = n.clone();
      m.normalMap.repeat.set(rep[0], rep[1]);
      m.normalMap.needsUpdate = true;
    }
    mats.set(k, m);
  }
  return m;
};

const waterMats = new Map<string, MeshStandardMaterial>();
/** Blue game water; offset animated by the caller through `setWaterTime`. */
export const water = (color = "#2a86c8", rep = 8) => {
  const k = `${color}${rep}`;
  let m = waterMats.get(k);
  if (!m) {
    const n = TEX.ripple().clone();
    n.repeat.set(rep, rep);
    n.needsUpdate = true;
    m = new MeshStandardMaterial({ color: new Color(color), roughness: 0.12, metalness: 0.05, normalMap: n, transparent: true, opacity: 0.93 });
    m.normalScale.set(0.35, 0.35);
    waterMats.set(k, m);
  }
  return m;
};
export const setWaterTime = (t: number) => {
  for (const m of waterMats.values()) {
    const n = m.normalMap!;
    n.offset.set(t * 0.02, t * 0.013);
  }
};
