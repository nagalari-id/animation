// Tokoh kartu 2D di dunia 3D + semua efek per shot: stage(id, t, cam) mengatur siapa berdiri di mana, senjata, boss, efek.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, INK, SKINS, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts, Gear, Armor } from "./toon";
import KELAS from "./kelas.json";
import SENJATA from "./senjata.json";
import { FPS, SHOTS, V3, smooth, clamp01, lin, pop, easeOut, HERO_T, FROG, EZ, HERO_A, WD, HERO_W, HEAL_W, EN, HERO_S, DRONE_D, DRONE_A, TY, ORB_L, ORB_R, BOSS4, APO, PYRO, HERO_V, TEAM, REGU, BARIS, API4, NEV, GUL, H4Z, H4Y } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { Spr, ASP } from "./sprites";
import { Dyn } from "./sets";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(800 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = rt ? Math.min(rt.width, rt.height) / 1080 : Math.min(r.domElement.width, r.domElement.height) / 1080; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; fwd: THREE.Vector3; sun?: THREE.Vector3 };
export type Bola = { x: number; y: number; z: number; rx: number; ry: number; col: [number, number, number]; a: number };
export type Sinar = { a: V3; b: V3; w: number; col: [number, number, number] };
export type Stage = { places: Place[]; fx: FxPlace[]; spr: Spr[]; bola: Bola[]; sinar: Sinar[]; dyn: Dyn };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [2400, 3000, 3.0] : d < 6.5 ? [1440, 1800, 1.8] : d < 16 ? [640, 800, 0.8] : d < 45 ? [320, 400, 0.4] : [200, 250, 0.25]; // kartu 800 x 1000 satuan: lengan yang terentang tidak terpotong tepi

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
const LNAME = "day" as const;
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: Math.abs(c) < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life ----------------
const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
/** the expression in force at time t from a cue list [[time, expr], ...] (changes land LEAD before the word) */
const cue = <T,>(t: number, list: [number, T][]): T => { let e = list[0][1]; for (const [ts, x] of list) if (t >= ts - LEAD) e = x; return e; };

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = (who.i * 5 + 3) % 7 + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return { key, x, y, z, scale, mirror, roll, draw: (p) => { p.g.translate(100, 0); if (view.side) bodySide(p, who.o, s2); else bodyFront(p, who.o, f2); }, size: [w, h, k] };
};
const front = { side: false, mirror: false };

const CONTACT: { day: [number, number, number] } = { day: [0.2, 0.21, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1, tail = true) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day" && tail) {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- kostum ----------------
const u_ = (k: Gear, x: number, y: number): [number, number] => [k.cx + x * k.u, k.hc + y * k.u];
/** rambut runcing gaya game: tepi atas bergerigi, poni menutup dahi */
const rambut = (col: string, tua: string) => (p: Pen, k: Gear) => {
  const f = k.facing * 4, L = ([[-52, 14], [-66, 4], [-57, -8], [-76, -24], [-58, -34], [-70, -58], [-44, -56], [-42, -84], [-18, -66], [-2, -94], [14, -67], [40, -86], [42, -57], [68, -60], [57, -35], [76, -26], [57, -9], [66, 4], [52, 14],
    [46, -10], [38, -2], [30, -26], [17 + f, -9], [6 + f, -31], [-7 + f, -10], [-17, -30], [-28, -4], [-39, -24], [-46, -2]] as [number, number][]).map(([x, y]) => u_(k, x, y));
  p.shadedFill(L, col, tua, -0.7, 60 * k.u, 0.4); p.poly(L, null, 4.4 * k.u);
  for (const [a, b, c, d] of [[-34, -54, -30, -34], [-8, -66, -4, -42], [22, -62, 18, -40], [46, -44, 40, -26]]) p.stroke([u_(k, a, b), u_(k, c, d)], 2.4 * k.u, tua);
};
/** garis tertutup halus lewat titik-titik; titik bertanda 1 tetap runcing */
type Tk = [number, number, 1?];
const halus = (k: Gear, T: Tk[]): [number, number][] => {
  const n = T.length, O: [number, number][] = [], tg = (i: number, d: 0 | 1) => (T[i][2] ? 0 : ((T[(i + 1) % n][d] as number) - (T[(i + n - 1) % n][d] as number)) * 0.5);
  for (let i = 0; i < n; i++) { const a = T[i], j = (i + 1) % n, b = T[j]; for (let m = 0; m < 8; m++) { const h = m / 8, h2 = h * h, h3 = h2 * h, f = (d: 0 | 1) => (2 * h3 - 3 * h2 + 1) * a[d] + (h3 - 2 * h2 + h) * tg(i, d) + (3 * h2 - 2 * h3) * b[d] + (h3 - h2) * tg(j, d); O.push(u_(k, f(0), f(1))); } }
  return O;
};
type Gaya = { depan: Tk[]; belakang?: Tk[]; helai: number[][]; helaiB?: number[][]; ikat?: [number, number, string] };
const potongan = (col: string, tua: string, g: Gaya): Pick<Outfit, "kepala" | "belakang"> => {
  const cat = (p: Pen, k: Gear, T: Tk[], c: string, H: number[][] = []) => { const L = halus(k, T); p.shadedFill(L, c, tua, -0.7, 60 * k.u, 0.4); p.poly(L, null, 4.4 * k.u); for (const [a, b, c1, d, e, f] of H) p.stroke([u_(k, a, b), u_(k, c1, d), u_(k, e, f)], 2.4 * k.u, tua); };
  return { kepala: (p, k) => cat(p, k, g.depan, col, g.helai), belakang: g.belakang && ((p, k) => { cat(p, k, g.belakang!, col, g.helaiB); if (g.ikat) { const [x, y, c] = g.ikat; p.stroke([u_(k, x - 7, y - 5), u_(k, x + 7, y + 5)], 9 * k.u, c); } }) };
};
// Lord Of Order: panjang belah tengah, jatuh ke bahu
const PANJANG: Gaya = {
  belakang: [[-30, -62], [-60, -40], [-70, 0], [-72, 40], [-80, 84], [-62, 78, 1], [-60, 98, 1], [-42, 76], [-20, 60], [20, 60], [42, 76], [60, 98, 1], [62, 78, 1], [80, 84], [72, 40], [70, 0], [60, -40], [30, -62]],
  helaiB: [[-66, 10, -66, 40, -70, 70], [66, 10, 66, 40, 70, 70]],
  depan: [[0, -66], [-30, -66], [-54, -44], [-63, -8], [-62, 26], [-54, 48, 1], [-50, 20], [-44, -6], [-24, -24], [0, -44, 1], [24, -24], [44, -6], [50, 20], [54, 48, 1], [62, 26], [63, -8], [54, -44], [30, -66]],
  helai: [[-10, -56, -34, -42, -52, -12], [10, -56, 34, -42, 52, -12], [-24, -58, -46, -38, -57, 2], [24, -58, 46, -38, 57, 2]],
};
// ArchPaladin: pendek rapi, disisir naik ke samping
const KLIMIS: Gaya = {
  depan: [[-51, 12, 1], [-58, -10], [-54, -34], [-40, -54], [-14, -70], [20, -80], [50, -74], [66, -56, 1], [58, -50], [56, -30], [56, -8], [51, 12, 1], [45, -12], [38, -30], [14, -30], [-14, -26], [-34, -20], [-45, -8]],
  helai: [[-36, -34, -8, -52, 34, -62], [-24, -30, 6, -42, 46, -50], [-44, -34, -26, -52, 0, -62]],
};
// Legion Revenant: poni miring menutup sebelah mata, kuncir panjang di belakang
const PONI: Gaya = {
  belakang: [[-34, -40], [-62, -44], [-88, -20], [-96, 24], [-88, 70], [-96, 104, 1], [-72, 82], [-62, 44], [-58, 10], [-40, -8]],
  helaiB: [[-66, -28, -82, 6, -80, 60], [-54, -16, -70, 14, -72, 50]], ikat: [-56, -30, "#4fb4ff"],
  depan: [[-52, 14, 1], [-60, -12], [-54, -42], [-28, -66], [6, -74], [36, -64], [56, -40], [62, -8], [58, 16], [50, 34, 1], [44, 18], [26, 11, 1], [18, -2], [-2, -12, 1], [-8, -16], [-30, -16, 1], [-38, -18], [-46, -4]],
  helai: [[-22, -52, 10, -34, 34, 10], [-4, -60, 30, -40, 48, 8], [-38, -46, -20, -34, 4, -18]],
};
// armor asli dari AQW Wiki (Warrior untuk hero di awal, lalu Lord Of Order, ArchPaladin (0 AC), Legion Revenant, Infernal Flame Pyromancer), dipasang ke stickman
const armor = (n: "warrior" | "loo" | "ap" | "lr" | "pyro" | "vhl" | "cav", pundak: number[][], kain: boolean, celana?: [string, number]): Armor => ({ ...(KELAS[n] as unknown as Omit<Armor, "gambar" | "pundak">), pundak, kain, celana, gambar: (b) => IMGEL(`kelas/${n}_${b}`) });
const kelasOutfit = (a: Armor, skin: string, r: Outfit["kepala"] | Pick<Outfit, "kepala" | "belakang">): Outfit => ({ jacket: "#444", pants: "#444", boots: "#444", skin, ...(typeof r === "function" ? { kepala: r } : r), armor: a });
const HERO = kelasOutfit(armor("warrior", [[107, 9], [92, 62], [113, 57], [128, 69], [146, 110], [144, 154], [113, 164], [60, 169], [45, 152], [27, 158], [25, 128], [36, 80], [62, 66], [76, 40]], false), SKINS[0], rambut("#dfe4ee", "#97a1b8"));
const LOO = kelasOutfit(armor("loo", [[30, 230], [60, 100], [95, 0], [180, 70], [200, 150], [176, 196], [146, 210], [110, 212], [75, 214]], true), SKINS[0], potongan("#f3dc9a", "#c79f52", PANJANG));
const AP = kelasOutfit(armor("ap", [[0, 190], [0, 0], [150, 0], [150, 90], [141, 166], [118, 166], [104, 171], [100, 188]], false), SKINS[1], potongan("#7a4a2c", "#4a2a18", KLIMIS));
const LR = kelasOutfit(armor("lr", [[50, 178], [60, 60], [184, 60], [172, 120], [176, 150], [158, 164], [146, 157], [122, 160], [96, 164]], true, ["#12141f", 54]), "#e6cdb6", potongan("#3d4a78", "#1b2140", PONI));
const PYROMAN = kelasOutfit(armor("pyro", [[100, 214], [100, 60], [250, 60], [275, 120], [262, 200], [250, 246], [218, 274], [196, 236], [180, 216], [150, 200], [122, 217]], true, ["#4d1212", 84]), SKINS[0], rambut("#dfe4ee", "#97a1b8"));

const VHL = kelasOutfit(armor("vhl", [[20, 40], [130, 50], [124, 100], [103, 118], [107, 150], [130, 196], [132, 228], [112, 262], [92, 249], [64, 256], [34, 258], [26, 225]], true), SKINS[0], rambut("#dfe4ee", "#97a1b8"));
const CAV = kelasOutfit(armor("cav", [[36, 40], [75, 40], [92, 92], [106, 58], [126, 84], [129, 110], [112, 150], [112, 178], [60, 190], [28, 176], [42, 120]], true), SKINS[0], rambut("#dfe4ee", "#97a1b8"));

// ---------------- lukisan efek ----------------
type G2 = CanvasRenderingContext2D;
const PUTIH = "#dfe3ee"; // putih penuh terkena bloom dan jadi kabur
const teks = (s: string, col: string, px = 150, stroke = "#1d1016"): Spr["cv"] => {
  const w = Math.ceil(px * (0.62 * s.length + 0.8)), h = Math.ceil(px * 1.5);
  return [w, h, (_p, g) => { g.font = `400 ${px}px Lilita`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = stroke; g.lineWidth = px * 0.3; g.strokeText(s, w / 2, h / 2); g.fillStyle = col; g.fillText(s, w / 2, h / 2); }];
};
const lembut = (g: G2, x: number, y: number, r: number, s: [number, string][]) => { const k = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([a, c]) => k.addColorStop(a, c)); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const cvCahaya = (c: string): Spr["cv"] => [256, 256, (_p, g) => lembut(g, 128, 128, 128, Array.from({ length: 17 }, (_, i): [number, string] => [i / 16, c + Math.round(255 * Math.pow(1 - i / 16, 1.7) * (1 - i / 16 * 0.2)).toString(16).padStart(2, "0")]))];
const cvSabet = (c1: string, c2: string): Spr["cv"] => [512, 512, (_p, g) => { // sabit: busur luar dikurangi lingkaran yang digeser
  const m = -0.8, h = 1.42; for (const [d, c, R, a] of [[0.5, c1, 240, 0.85], [0.3, c2, 232, 1], [0.13, "#ffffff", 226, 1]] as const) {
    const cx = 256 - d * R * Math.cos(m), cy = 256 - d * R * Math.sin(m), r2 = Math.hypot(R * Math.cos(h) + d * R, R * Math.sin(h)), h2 = Math.atan2(R * Math.sin(h), R * Math.cos(h) + d * R);
    g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(256, 256, R, m - h, m + h); g.arc(cx, cy, r2, m + h2, m - h2, true); g.closePath(); g.fill(); } }];
const cvLedak = (c1: string, c2: string): Spr["cv"] => [512, 512, (p, g) => { lembut(g, 256, 256, 256, [[0, c1 + "ff"], [0.35, c2 + "99"], [0.6, c2 + "3c"], [0.82, c2 + "10"], [1, c2 + "00"]]); for (const [n, r, c] of [[14, 236, c2], [14, 178, c1], [10, 108, "#ffffff"]] as const) { const q: [number, number][] = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + n, d = i % 2 ? r * 0.55 : r * (0.8 + 0.2 * hh(i, n)); q.push([256 + d * Math.cos(a), 256 + d * Math.sin(a)]); } p.poly(q, c, 0); } }];
const cvCincin = (c: string): Spr["cv"] => [512, 512, (_p, g) => { for (const [r, w, a] of [[236, 26, 1], [205, 10, 0.7], [176, 5, 0.5]]) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } }];
/** cincin rune tipis armor Lord Of Order */
const cvCincin2: Spr["cv"] = [256, 256, (_p, g) => { g.strokeStyle = "#ffe9bd"; for (const [r, w] of [[122, 4], [98, 3]]) { g.lineWidth = w; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } g.lineWidth = 5; for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, b = a + (i % 3 ? 0.09 : -0.06); g.beginPath(); g.moveTo(128 + 103 * Math.cos(a), 128 + 103 * Math.sin(a)); g.lineTo(128 + 116 * Math.cos(b), 128 + 116 * Math.sin(b)); g.stroke(); } }];
const cvRune = (c: string): Spr["cv"] => [512, 512, (_p, g) => { g.strokeStyle = c; g.translate(256, 256); for (const [r, w] of [[244, 7], [206, 4], [120, 5]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.lineWidth = 6; for (const o of [0, Math.PI / 3]) { g.beginPath(); for (let i = 0; i < 4; i++) { const a = o + (i * 2 * Math.PI) / 3; if (i) g.lineTo(204 * Math.cos(a), 204 * Math.sin(a)); else g.moveTo(204 * Math.cos(a), 204 * Math.sin(a)); } g.stroke(); } for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; g.beginPath(); g.moveTo(212 * Math.cos(a), 212 * Math.sin(a)); g.lineTo(236 * Math.cos(a), 236 * Math.sin(a)); g.stroke(); } }];
const cvSinar = (c: string): Spr["cv"] => [512, 512, (_p, g) => { g.translate(256, 256); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, w = 0.05 + 0.06 * hh(i, 4), L = 200 + 56 * hh(i, 8), k = g.createLinearGradient(0, 0, L * Math.cos(a), L * Math.sin(a)); k.addColorStop(0, c + "dd"); k.addColorStop(1, c + "00"); g.fillStyle = k; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * Math.cos(a - w), L * Math.sin(a - w)); g.lineTo(L * Math.cos(a + w), L * Math.sin(a + w)); g.fill(); } }];
const cvTambah: Spr["cv"] = [128, 128, (p) => p.poly([[48, 14], [80, 14], [80, 48], [114, 48], [114, 80], [80, 80], [80, 114], [48, 114], [48, 80], [14, 80], [14, 48], [48, 48]], "#5dea8f", 9)];
const cvKoin: Spr["cv"] = [128, 128, (p) => { p.ell(64, 64, 54, 54, "#f5c33b", 8); p.ell(64, 64, 38, 38, "#ffe07a", 5); p.poly([[64, 38], [72, 56], [90, 58], [76, 70], [80, 88], [64, 78], [48, 88], [52, 70], [38, 58], [56, 56]], "#e0a324", 0); }];
const cvBohlam: Spr["cv"] = [256, 300, (p, g) => { lembut(g, 128, 120, 128, [[0, "#fff3a8ff"], [0.5, "#ffe05a66"], [1, "#ffe05a00"]]); p.ell(128, 116, 62, 62, "#ffe35a", 9); p.poly([[100, 168], [156, 168], [152, 214], [104, 214]], "#c9ccd2", 8); p.stroke([[104, 184], [152, 184]], 5); p.stroke([[104, 200], [152, 200]], 5); p.stroke([[108, 118], [120, 138], [128, 112], [136, 138], [148, 118]], 6, "#a8641e"); }];
const cvBintang: Spr["cv"] = [128, 128, (p) => { const q: [number, number][] = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 24 : 56, a = (k * 36 - 90) * Math.PI / 180; q.push([64 + r * Math.cos(a), 64 + r * Math.sin(a)]); } p.poly(q, "#ffd84a", 8); }];
const cvAsap: Spr["cv"] = [256, 256, (p) => { for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; p.ell(128 + 58 * Math.cos(a), 132 + 48 * Math.sin(a), 48, 42, "#f3ece4", 0); } p.ell(128, 128, 70, 60, "#ffffff", 0); }];
const cvBara: Spr["cv"] = [64, 64, (_p, g) => lembut(g, 32, 32, 32, [[0, "#fff2b0ff"], [0.35, "#ffa02aee"], [1, "#ff4a0a00"]])];
const nomor = (n: number, c: string): Spr["cv"] => [220, 220, (p, g) => { p.ell(110, 110, 92, 92, c, 14); g.font = "400 140px Lilita"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.lineJoin = "round"; g.strokeStyle = INK; g.strokeText(String(n), 110, 118); g.fillStyle = PUTIH; g.fillText(String(n), 110, 118); }];
/** medali insignia: potongan gambar boss di dalam bingkai emas */
const medali = (img: HTMLImageElement, sx: number, sy: number, s: number, dasar: string): Spr["cv"] => [400, 400, (p, g) => {
  const q: [number, number][] = []; for (let i = 0; i < 32; i++) { const a = (i / 32) * 6.283, r = i % 2 ? 176 : 192; q.push([200 + r * Math.cos(a), 200 + r * Math.sin(a)]); }
  p.poly(q, "#e2b03c", 12); p.ell(200, 200, 160, 160, "#fbe08a", 6); g.save(); g.beginPath(); g.arc(200, 200, 146, 0, 7); g.clip(); g.fillStyle = dasar; g.fillRect(0, 0, 400, 400); g.drawImage(img, sx, sy, s, s, 54, 54, 292, 292); g.restore(); p.ell(200, 200, 146, 146, null, 9);
}];
// ---------------- pembantu panggung ----------------
type Senjata = "pedang" | "apo" | "suci" | "gelap" | "tertib" | "iblis" | "kacau" | null;
// senjata asli dari AQW Wiki (scripts/potong_senjata.py), tegak dengan ujung di atas; h = panjang di dunia, titik pegang dari senjata.json
const sen = (n: keyof typeof SENJATA, h: number) => ({ img: `senjata/${n}`, w: h * SENJATA[n].asp, h, px: SENJATA[n].px, py: SENJATA[n].py, rot: 0 });
export const SJ: Record<Exclude<Senjata, null>, { img: string; w: number; h: number; px: number; py: number; rot: number }> = {
  pedang: sen("default_sword", 1.62), suci: sen("blod_axe", 1.5), gelap: sen("loyal_blade", 1.95), tertib: sen("loo_polearm", 2.5), iblis: sen("overfiend", 2.25), kacau: sen("cav_greatsword", 2.35),
  apo: { img: "apotheosis", w: 1.95, h: 1.95 / 1.62, px: 0.2562, py: 0.6929, rot: 1.85 }, // gambar aslinya mendatar, ujung di kanan-bawah
};
const hcv = document.createElement("canvas"); hcv.width = hcv.height = 4;
const hpen = new Pen(hcv.getContext("2d")!);
/** ayunan senjata: 0 = diangkat ke belakang, 1 = selesai menebas; diam (siaga) di 1.2 */
const SIAP = 1.2;
const lengan = (k: number) => (k <= 1 ? 138 + 140 * k : 278 + 30 * ((k - 1) / 0.2)), arah = (k: number) => (k <= 1 ? -0.75 + 2.5 * k : 1.75 - 1.2 * ((k - 1) / 0.2));
/** sikap lengan hero berarmor: [lengan depan, lengan belakang] dalam derajat */
const GAYA: Partial<Record<NonNullable<FrontOpts["arms"]>, [number, number]>> = { up: [158, 150], shrug: [52, 46], fist: [152, 18], cheer: [150, 146] };
const tebas = (t: number, hits: number[], diam = SIAP) => {
  let k = diam;
  for (const h of hits) { const d = t - h; if (d > -0.34 && d < 0.5) k = d < -0.1 ? diam * (1 - smooth((d + 0.34) / 0.2)) : d < 0.02 ? smooth((d + 0.1) / 0.12) : d < 0.16 ? 1 : 1 + (diam - 1) * smooth((d - 0.16) / 0.3); }
  return Math.round(k * 30) / 30;
};
/** cincin rune yang melayang di bahu armor Lord Of Order */
const cincinLoo = (out: Stage, t: number, x: number, y: number, z: number, a = 1) => { for (const [dx, dy, r0] of [[-0.36, 1.42, 0.35], [0.33, 1.4, -0.35]] as const) for (const [w, e] of [[0.42, 0], [0.3, 1]] as const) out.spr.push({ id: "runeLoo", cv: cvCincin2, x: x + dx + Math.sign(dx) * 0.07 * e, y: y + dy + 0.02 * Math.sin(t * 2 + e), z: z + 0.14, w: w * (0.62 + 0.1 * Math.sin(t * 1.7 + e)), h: w, rot: r0 + 0.15 * Math.sin(t * 1.3 + e), add: true, alpha: 0.45 + 0.35 * a, order: 6 }); };
type HO = { o?: Outfit; ok?: string; expr?: Expr; arms?: FrontOpts["arms"]; k?: number; sj?: Senjata; mode?: FrontOpts["mode"]; phase?: number; tilt?: number; headTilt?: number; facing?: -1 | 0 | 1; look?: number; hop?: number; naik?: [number, number]; sc?: number; i?: number; wave?: number; ang?: number; tangan?: 0 | 1; angin?: number; noBlob?: boolean; balik?: boolean };
/** satu tokoh + bayangan + senjata yang menempel di tangannya */
const orang = (out: Stage, cam: CamInfo, t: number, pos: V3, h: HO = {}) => {
  if (h.facing === -1) h = { ...h, facing: 1, balik: !h.balik };
  const i = h.i ?? 1, o = h.o ?? HERO, ok = h.ok ?? "hero", sc = h.sc ?? 1, y = pos[1] + (h.hop ?? 0), sj = h.sj ?? null, ayun = h.k !== undefined;
  const fo: FrontOpts = { mode: h.mode ?? "stand", phase: h.phase ?? 0, expr: h.expr ?? "neutral", arms: ayun ? undefined : h.arms, prop: ayun ? ["senjata", h.k!] : null, tilt: (h.tilt ?? 0) + 1.2 * Math.sin(t * 2.4 + i), headTilt: h.headTilt ?? 0, facing: h.facing ?? 0, look: h.look ?? h.facing ?? 0,
    wave: h.wave, blink: lidAt(t, i), angin: q(h.angin ?? 0.35 * Math.sin(t * 2.6 + i), 12) };
  fo.tilt = q(fo.tilt!, 5); const arm = !!o.armor; if (arm) { fo.prop = null; fo.arms = undefined; fo.facing = h.facing || 1; fo.look = h.look ?? 1; const n = h.naik ?? (ayun ? [lengan(h.k!), 14] : h.arms ? GAYA[h.arms] ?? [12, 10] : [12, 10]), g = 1.5 * Math.sin(t * 2.4 + i); fo.naik = [q(n[0] + g, 1), q(n[1] + g, 1)]; }
  // dengan senjata: badan di belakang, senjata di tengah, lengan depan + kepala di depan, jadi gagangnya benar-benar digenggam
  // semua lapisan sejajar (yaw sama) dan cuma digeser ke arah kamera, jadi senjata tidak pernah menembus rambut
  const yaw = Math.atan2(cam.pos.x - pos[0], cam.pos.z - pos[2]), nx = Math.sin(yaw), nz = Math.cos(yaw);
  const kartu = (lapis: FrontOpts["lapis"], d: number) => { const pl = person(cam, { i, o, okey: ok }, pos[0] + nx * d, y, pos[2] + nz * d, front, lapis ? { ...fo, lapis } : fo, {}, sc); pl.yaw = yaw; if (h.balik) pl.mirror = !pl.mirror; out.places.push(pl); };
  if (sj && arm) { kartu("bawah", 0); kartu("atas", 0.08); } else kartu(undefined, 0);
  if (!h.noBlob) blob(out, pos[0], pos[1], pos[2], sc, (h.hop ?? 0) > 0.05 ? Math.max(0.2, 1 - (h.hop ?? 0)) : 1);
  if (sj) {
    hpen.rot = null; bodyFront(hpen, o, { ...fo, light: 0, seed: (i * 5 + 3) % 7 + 1 });
    const hd = hpen.hands[h.tangan ?? (arm ? 0 : 1)], W = SJ[sj], s1 = h.balik ? -1 : 1, dx = s1 * (hd[0] - 300) * SU * sc, dy = (975 - hd[1]) * SU * sc;
    const dk = arm ? 0.04 : -0.07;
    const ang = h.ang ?? (ayun ? arah(h.k!) : -1.85);
    out.spr.push({ id: "sj" + sj, img: W.img, x: pos[0] + nz * dx + nx * dk, y: y + dy, z: pos[2] - nx * dx + nz * dk, yaw, w: W.w * sc, h: W.h * sc, px: W.px, py: W.py, rot: s1 * (W.rot - ang), mirror: h.balik, order: 4 });
  }
};
type BO = { sc?: number; a?: number; flash?: [number, number, number, number]; tint?: [number, number, number]; dx?: number; dy?: number; rot?: number; amp?: number; bay?: number };
const BH: Record<string, [number, number, number, number]> = { frogzard: [1.5, 0, 0.5, 0.01], ezrajal: [6.1, 1, 0.45, 0.02], warden: [5.4, 2, 0.5, 0.1], engineer: [6.0, 3, 0.45, 0.02], tyndarius: [9.0, 4, 0.5, 0.03], orb: [2.1, 4, 0.5, 0.45], pyromancer: [2.75, 0, 0.45, 0.02] };
/** boss dari gambar game: mengapung/bernapas, sayap mengepak, bisa kilat saat kena pukul */
const boss = (out: Stage, n: string, p: V3, t: number, o: BO = {}, h0?: number) => {
  const [H, wp, px, py] = BH[n], sc = o.sc ?? 1, h = (h0 ?? H) * sc, melayang = n === "tyndarius" || n === "pyromancer" || n === "frogzard" ? 0 : 0.13 * Math.sin(t * 1.9 + p[0]);
  out.spr.push({ id: n, img: n, x: p[0] + (o.dx ?? 0), y: p[1] + melayang + (o.dy ?? 0), z: p[2], w: h * ASP[n], h, px, py, rot: o.rot ?? 0, warp: wp, amp: o.amp ?? 1, t, alpha: o.a, flash: o.flash, tint: o.tint });
  if (o.bay !== 0 && n !== "orb") out.fx.push({ key: `blob|contact|${hexOf(CONTACT.day, 0.8)}`, cw: 128, ch: 128, draw: (q2) => fxContact(q2, hexOf(CONTACT.day, 0.8)), x: p[0], y: (o.bay ?? 0) + 0.02, z: p[2], w: h * 0.62, h: h * 0.24, flat: true });
};
/** angka damage gaya game: melompat naik lalu memudar */
const angka = (out: Stage, t: number, t0: number, s: string, x: number, y: number, z: number, col = "#ffffff", h = 0.62, dur = 0.9, naik = 0.65) => {
  if (col === "#ffffff") col = PUTIH;
  const u = (t - t0) / dur; if (u < 0 || u > 1) return;
  const cv = teks(s, col), sc = pop(t, t0, 0.22); out.spr.push({ id: `tx|${s}|${col}`, cv, x, y: y + naik * easeOut(u), z, w: h * (cv![0] / cv![1]) * sc, h: h * sc, alpha: 1 - smooth((u - 0.65) / 0.35), front: true });
};
const ledak = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s = 2, c1 = "#fff2a8", c2 = "#ff9a2a") => {
  const u = (t - t0) / 0.45; if (u < 0 || u > 1) return; const e = easeOut(u);
  out.spr.push({ id: `led|${c1}${c2}`, cv: cvLedak(c1, c2), x, y, z, w: s * (0.35 + 0.9 * e), h: s * (0.35 + 0.9 * e), rot: u * 0.5 + x, alpha: 1 - smooth((u - 0.35) / 0.65), front: true, order: 19 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + x, d = s * 0.75 * e * (0.6 + 0.5 * hh(i, 5)); out.spr.push({ id: "bara", cv: cvBara, x: x + d * Math.cos(a), y: y + d * Math.sin(a) - 0.7 * u * u, z, w: 0.34 * (1 - u) + 0.05, h: 0.34 * (1 - u) + 0.05, add: true, glow: 1.3, front: true }); }
};
const sabet = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s = 2, rot = 0, c1 = "#ffd24a", c2 = "#fff3b8", mir = false) => {
  const u = (t - t0 + 0.05) / 0.24; if (u < 0 || u > 1) return;
  out.spr.push({ id: `sab|${c1}${c2}`, cv: cvSabet(c1, c2), x, y, z, w: s * (0.8 + 0.35 * u), h: s * (0.8 + 0.35 * u), rot: rot + (0.9 - 1.5 * easeOut(u)) * (mir ? -1 : 1), mirror: mir, alpha: 1 - smooth((u - 0.5) / 0.5), front: true, order: 18 });
};
const cahaya = (out: Stage, x: number, y: number, z: number, s: number, c: string, a = 1, o = 2) => out.spr.push({ id: "ch|" + c, cv: cvCahaya(c), x, y, z, w: s, h: s, add: true, alpha: a, order: o });
const pusing = (out: Stage, t: number, x: number, y: number, z: number) => { for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.571; out.spr.push({ id: "bint", cv: cvBintang, x: x + 0.44 * Math.cos(a), y: y + 0.09 * Math.sin(a), z: z + 0.12 + 0.02 * Math.sin(a), w: 0.2, h: 0.2, front: true }); } };
const label = (out: Stage, s: string, x: number, y: number, z: number, h = 0.42, col = "#ff4634", a = 1) => { const cv = teks(s, col, 110, "#1d0a0c"); out.spr.push({ id: `tx|${s}|${col}|L`, cv, x, y, z, w: h * (cv![0] / cv![1]) * a, h: h * a, alpha: clamp01(a), front: true }); };
const lencana = (out: Stage, n: number, x: number, y: number, z: number, s: number, c = "#d8322c") => out.spr.push({ id: `no${n}${c}`, cv: nomor(n, c), x, y, z, w: s, h: s, front: true, order: 21 });
const kena = (t: number, hits: number[]): [number, number, number, number] => { let a = 0; for (const h of hits) if (t >= h && t < h + 0.16) a = Math.max(a, 0.42 * (1 - (t - h) / 0.16)); return [1, 1, 1, a]; };
const guncang = (t: number, hits: number[], k = 0.12) => { let a = 0; for (const h of hits) if (t >= h && t < h + 0.4) a += k * Math.sin((t - h) * 60) * (1 - (t - h) / 0.4); return a; };
/** kubah pelindung + lingkaran sihir di lantai */
const kubah = (out: Stage, t: number, x: number, y: number, z: number, rx: number, ry: number, c: [number, number, number], hex: string, a: number, lantai = 0) => {
  if (a <= 0.01) return; out.bola.push({ x, y, z, rx: rx * (1 + 0.02 * Math.sin(t * 9)), ry: ry * (1 + 0.02 * Math.sin(t * 9)), col: c, a });
  out.spr.push({ id: "rune" + hex, cv: cvRune(hex), x, y: lantai + 0.06, z, w: rx * 2.5, h: rx * 2.5, flat: true, rot: t * 0.9, add: true, alpha: a, glow: 1.4, order: 2 });
};
/** Frogzard (monster pertama di Battleon Town) sebagai sasaran latihan; mati = detik ia terpental */
const kodok = (out: Stage, t: number, p: V3, hits: number[] = [], mati = 1e9) => {
  let d = 0; for (const h of hits) if (t > h) d += Math.exp(-6 * (t - h)) * Math.cos(9 * (t - h)); const u = (t - mati) / 0.55, x = p[0] + 0.16 * d;
  if (u < 0) { boss(out, "frogzard", [x, p[1], p[2]], t, { flash: kena(t, hits), rot: -0.13 * d + 0.02 * Math.sin(t * 5), sc: 1 + 0.015 * Math.sin(t * 6), dy: 0.05 * Math.abs(Math.sin(t * 3.2)) }); label(out, "Frogzard", p[0] + 0.05, 1.72, p[2] + 0.1, 0.27); }
  else if (u < 1) { boss(out, "frogzard", [p[0] + 2.6 * u, p[1] + 3.4 * u - 1.6 * u * u + 0.2, p[2] - 1.6 * u], t, { rot: -5 * u, sc: 1 - 0.55 * u, bay: 0, flash: [1, 1, 1, 0.6 * (1 - u)] }); for (let k = 0; k < 6; k++) { const a = k * 1.05; out.spr.push({ id: "asap", cv: cvAsap, x: p[0] + (0.35 + 0.7 * u) * Math.cos(a), y: 0.35 + 0.6 * Math.abs(Math.sin(a)), z: p[2] + 0.2, w: 0.9 * (1 - 0.4 * u), h: 0.8 * (1 - 0.4 * u), alpha: 0.85 * (1 - u) }); } }
};
const empat = (out: Stage, t: number, muncul: number[], marah = 0) => {
  BOSS4.forEach((b, i) => { const s = pop(t, muncul[i], 0.32); if (s <= 0) return; boss(out, b.n, b.p, t + i, { sc: s, bay: 0.0 + b.p[1] - 0.12, dx: marah * 0.05 * Math.sin(t * 31 + i * 2) }, b.h);
    cahaya(out, b.p[0], b.p[1] + b.h * 0.5, b.p[2] - 0.4, b.h * 1.5, ["#ffe9a8", "#c9a2ff", "#9fd4ff", "#ff7a2a"][i], 0.4 * s);
    const u = (t - muncul[i]) / 0.5; if (u > 0 && u < 1) for (let k = 0; k < 5; k++) { const a = k * 1.26; out.spr.push({ id: "asap", cv: cvAsap, x: b.p[0] + (0.7 + u) * Math.cos(a), y: b.p[1] + 0.3 + 0.5 * Math.abs(Math.sin(a)), z: b.p[2] + 0.5, w: 1.1 * (1 - 0.3 * u), h: 1.0 * (1 - 0.3 * u), alpha: 0.8 * (1 - u) }); } });
};
const debu = (out: Stage, t: number, n: number, c: Spr["cv"], id: string, box: [number, number, number, number, number], v: number, s: number, add = true) => { for (let i = 0; i < n; i++) { const [x0, x1, y0, y1, z] = box, H = y1 - y0, y = y0 + ((hh(i, 2) * H + t * v * (0.6 + 0.8 * hh(i, 3))) % H + H) % H; out.spr.push({ id, cv: c, x: x0 + (x1 - x0) * hh(i, 1) + 0.25 * Math.sin(t * 1.6 + i), y, z: z + 3 * (hh(i, 6) - 0.5), w: s * (0.5 + hh(i, 4)), h: s * (0.5 + hh(i, 4)), add, alpha: Math.sin(Math.PI * clamp01((y - y0) / H)), rot: i, order: 7 }); } };
const lompat = (t: number, t0: number, d: number, h: number) => { const u = (t - t0) / d; return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; };
/** sudut lengan armor: bergerak dari a ke b mulai t0 */
const nk = (t: number, t0: number, a: number, b: number, d = 0.16) => a + (b - a) * smooth((t - t0) / d);
const kejut = (t: number, c: [number, Expr][]) => cue<Expr>(t, c);

// ---------------- regu + taunt ----------------
type Kelas = "hero" | "vhl" | "cav" | "loo" | "ap" | "lr" | "pyro";
/** outfit, kunci, senjata khas, nomor tokoh, sikap diam */
export const CL: Record<Kelas, [Outfit, string, Senjata, number, HO]> = {
  hero: [HERO, "hero", "pedang", 1, {}], vhl: [VHL, "vhl", "iblis", 1, { ang: -0.5, naik: [22, 12] }], cav: [CAV, "cav", "kacau", 1, { ang: -0.5, naik: [22, 12] }],
  loo: [LOO, "loo", "tertib", 7, { ang: -0.05, naik: [18, 12] }], ap: [AP, "ap", "suci", 22, { ang: -0.45, naik: [18, 10] }], lr: [LR, "lr", "gelap", 23, { ang: -0.45, naik: [18, 10] }], pyro: [PYROMAN, "pyro", "apo", 1, { ang: -0.5, naik: [16, 12] }],
};
const main = (out: Stage, cam: CamInfo, t: number, n: Kelas, p: V3, h: HO = {}) => {
  const [o, ok, sj, i, d] = CL[n]; orang(out, cam, t, p, { o, ok, i, sj, facing: 1, ...(h.k === undefined && !h.arms ? d : {}), ...h });
  if (n === "loo" && h.mode !== "sit" && h.mode !== "fall") cincinLoo(out, t, p[0], p[1] + (h.hop ?? 0), p[2], 0.4);
};
/** gulungan Scroll of Enrage: lambangnya diambil dari gambar item di AQW Wiki */
const cvGulung = (): Spr["cv"] => [420, 440, (p, g) => {
  p.poly([[62, 60], [358, 60], [350, 220], [358, 380], [62, 380], [70, 220]], "#e8dcc4", 10); g.save(); g.beginPath(); g.rect(74, 66, 272, 308); g.clip(); g.drawImage(IMGEL("enrage"), 76, 86, 268, 268 * 254 / 277); g.restore();
  for (const y of [46, 394]) { p.poly([[40, y - 24], [380, y - 24], [380, y + 24], [40, y + 24]], "#c9b48c", 10); p.ell(40, y, 20, 26, "#8a4a2a", 9); p.ell(380, y, 20, 26, "#8a4a2a", 9); }
}];
const gulungan = (out: Stage, x: number, y: number, z: number, h: number, rot = 0, a = 1) => { if (h > 0.01) out.spr.push({ id: "gulung", cv: cvGulung(), x, y, z, w: h * 0.955, h, rot, alpha: a, front: true, order: 17 }); };
/** tanda bidik merah di atas kepala orang yang sedang memegang taunt */
const cvBidik: Spr["cv"] = [256, 256, (_p, g) => { for (const [w, c] of [[46, INK], [26, "#ff3426"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.arc(128, 128, 74, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(128 + 50 * Math.cos(a), 128 + 50 * Math.sin(a)); g.lineTo(128 + 100 * Math.cos(a), 128 + 100 * Math.sin(a)); g.stroke(); } } g.fillStyle = "#ff3426"; g.beginPath(); g.arc(128, 128, 13, 0, 7); g.fill(); }];
const bidik = (out: Stage, t: number, x: number, y: number, z: number, s = 1) => { if (s > 0.01) out.spr.push({ id: "bidik", cv: cvBidik, x, y: y + 0.03 * Math.sin(t * 6), z, w: 0.62 * s, h: 0.62 * s, rot: 0.25 * Math.sin(t * 2.4), front: true, order: 20 }); };
const cvTinta: Spr["cv"] = [200, 260, (p, g) => { p.poly([[78, 26], [122, 26], [122, 82], [168, 126], [168, 226], [152, 242], [48, 242], [32, 226], [32, 126], [78, 82]], "#3a2a5e", 10); g.save(); g.beginPath(); g.rect(40, 146, 120, 88); g.clip(); g.fillStyle = "#ffc93a"; g.fillRect(40, 146, 120, 88); g.fillStyle = "#fff0a8"; g.fillRect(40, 146, 120, 14); g.restore(); p.poly([[70, 12], [130, 12], [130, 40], [70, 40]], "#8a5a2c", 9); p.stroke([[58, 136], [58, 214]], 9, "#ffffff"); }];
const cvNaik: Spr["cv"] = [128, 128, (p) => p.poly([[64, 12], [112, 62], [82, 62], [82, 116], [46, 116], [46, 62], [16, 62]], "#ffd34a", 9)];
/** partikel kecil naik di sekitar satu orang: buff (panah), heal (tambah) */
const naikan = (out: Stage, t: number, x: number, z: number, a: number, cv: Spr["cv"], id: string, n = 8, y0 = 0) => { if (a > 0.02) for (let i = 0; i < n; i++) { const u = (t * 0.9 + hh(i, 1)) % 1; out.spr.push({ id, cv, x: x + 1.35 * (hh(i, 2) - 0.5), y: y0 + 0.3 + 2.0 * u, z: z + 0.4 * (hh(i, 3) - 0.3), w: 0.26, h: 0.26, alpha: a * Math.sin(u * Math.PI), front: true }); } };
/** satu orang membaca Scroll of Enrage: gulungan diangkat, pecah jadi cahaya merah tepat di t0, lalu ia ditandai */
const lafal = (out: Stage, cam: CamInfo, t: number, n: Kelas, p: V3, t0: number, h: HO = {}, pegang = 0.7, tahan = 9) => {
  const s = h.balik ? -1 : 1, on = t > t0 - pegang && t < t0 + 0.55, x = p[0] + s * 0.34, y = p[1] + 2.38;
  main(out, cam, t, n, p, on ? { ...h, k: undefined, arms: undefined, sj: null, naik: [nk(t, t0 - pegang, 18, 150), 14], hop: (h.hop ?? 0) + lompat(t, t0 - 0.08, 0.32, 0.22) } : h);
  if (on && t < t0 + 0.06) { const q2 = pop(t, t0 - pegang + 0.08, 0.24); cahaya(out, x, y, p[2] - 0.1, 1.9 * q2, "#ff5a3a", 0.75); gulungan(out, x, y + 0.03 * Math.sin(t * 7), p[2] + 0.12, 0.78 * q2 * (1 + 0.25 * smooth((t - t0 + 0.14) / 0.16)), 0.08 * Math.sin(t * 5)); }
  ledak(out, t, t0, x + s * 0.1, y + 0.12, p[2] + 0.15, 1.5, "#ffe0c0", "#ff3a2a");
  for (let i = 0; i < 2; i++) { const u = (t - t0 - i * 0.12) / 0.6; if (u > 0 && u < 1) out.spr.push({ id: "cin#ff5a44", cv: cvCincin("#ff5a44"), x: p[0], y: 0.07 + p[1], z: p[2], w: 5 * easeOut(u), h: 5 * easeOut(u), flat: true, add: true, glow: 1.3, alpha: 1 - u, order: 2.5 }); }
  bidik(out, t, p[0], p[1] + (n === "vhl" || n === "cav" ? 2.75 : n === "hero" ? 2.4 : 2.55) + (h.hop ?? 0), p[2] + 0.15, pop(t, t0 + 0.18, 0.25) * (1 - smooth((t - t0 - tahan) / 0.2)));
};
/** garis taunt: orang -> sasaran */
const tarik = (out: Stage, t: number, t0: number, a: V3, b: V3, dur = 9, col: [number, number, number] = [2.4, 0.35, 0.22]) => {
  const u = smooth((t - t0) / 0.18), e = 1 - smooth((t - t0 - dur) / 0.25); if (u <= 0 || e <= 0.02) return; const c = a.map((v, i) => v + (b[i] - v) * u) as V3;
  out.sinar.push({ a, b: c, w: e * (0.05 + 0.02 * Math.sin(t * 22)), col }); for (let i = 0; i < 4; i++) { const k = ((t * 1.3 + i / 4) % 1) * u; out.spr.push({ id: "ch|#ff5a3a", cv: cvCahaya("#ff5a3a"), x: b[0] + (a[0] - b[0]) * k, y: b[1] + (a[1] - b[1]) * k, z: b[2] + (a[2] - b[2]) * k, w: 0.5, h: 0.5, add: true, glow: 1.5, alpha: e * u, order: 7 }); }
};
/** kilat merah saat boss/orb ketarik taunt */
const panas = (f?: [number, number, number, number]): [number, number, number, number] | undefined => f && (f[0] === 1 && f[1] === 1 && f[2] === 1 ? [1, 0.72, 0.3, f[3]] : f);
const ketarik = (t: number, t0: number, d = 0.5): [number, number, number, number] => { const u = (t - t0) / d; return [1, 0.16, 0.08, u > 0 && u < 1 ? 0.55 * (1 - u) : 0]; };
const gabung = (...F: ([number, number, number, number] | undefined)[]) => F.reduce((a, b) => (!b ? a : !a || b[3] > a[3] ? b : a), undefined);
const tyn = (out: Stage, t: number, o: BO = {}, merah = 0) => { boss(out, "tyndarius", TY, t, { bay: 0, ...o, flash: panas(o.flash) }); cahaya(out, 0, 5, TY[2] - 1.2, 17 + 6 * merah, merah > 0.5 ? "#ff3a1a" : "#ff8a2a", 0.5 + 0.4 * merah); debu(out, t, 24, cvBara, "bara", [-6, 6, -1, 9, -3], 1.1, 0.24); };
const orb = (out: Stage, t: number, p: V3, s = 1, flash?: [number, number, number, number]) => { if (s <= 0.01) return; boss(out, "orb", p, t + p[0], { sc: s, flash }); cahaya(out, p[0], p[1], p[2] - 0.2, 4.2 * s, "#ffb03a", 0.7); };
/** tebasan melayang dari orang ke sasaran jauh, sampai tepat di k */
const lempar = (out: Stage, t: number, k: number, a: V3, b: V3, c1 = "#ffd24a", c2 = "#fff3b8", s = 1.9) => { const u = (t - (k - 0.34)) / 0.34; if (u > 0 && u < 1) out.spr.push({ id: `sab|${c1}${c2}`, cv: cvSabet(c1, c2), x: a[0] + (b[0] - a[0]) * u, y: a[1] + 1.5 + (b[1] - a[1] - 1.5) * u, z: a[2] + (b[2] - a[2]) * u, w: s, h: s, rot: b[0] < a[0] ? 1.6 : -0.2, mirror: b[0] < a[0], glow: 1.2, order: 18 }); };
const jatuh = (t: number, k: number, naik = 0.5): HO => (t < k + 0.32 ? { mode: "fall", sj: null, expr: "shock", hop: lompat(t, k, 0.32, naik), naik: [142, 142] } : { mode: "sit", sj: null, expr: "dazed", naik: [40, 40] });
const API: Kelas[] = ["loo", "ap", "lr", "vhl"];
const WT: V3 = [0.2, 4.2, -3.0], TT: V3 = [0, 5.0, -6.9];

const cvSilang: Spr["cv"] = [256, 256, (p) => { const k: [number, number][] = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); for (const [x, y] of [[0, -34], [70, -104], [104, -70], [34, 0]] as const) k.push([128 + x * c - y * s, 128 + x * s + y * c]); } p.poly(k, "#ff3426", 13); }];
const silang = (out: Stage, x: number, y: number, z: number, s: number) => { if (s > 0.01) out.spr.push({ id: "silang", cv: cvSilang, x, y, z, w: s, h: s, front: true, order: 20 }); };
/** laser tebal: lembaran cahaya di kedalaman ujung b, lurus di layar dari a ke b (terbaca juga di depan gaun putih Engineer) */
const cvLaser: Spr["cv"] = [128, 64, (_p, g) => { const k = g.createLinearGradient(0, 0, 128, 0); for (const [u, c] of [[0, "#1c6cff00"], [0.16, "#1c6cffaa"], [0.27, "#38a4ffff"], [0.38, "#c8f4ffff"], [0.5, "#ffffffff"], [0.62, "#c8f4ffff"], [0.73, "#38a4ffff"], [0.84, "#1c6cffaa"], [1, "#1c6cff00"]] as const) k.addColorStop(u, c); g.fillStyle = k; g.fillRect(0, 0, 128, 64); }];
const laser = (out: Stage, cam: CamInfo, a: V3, b: V3, w: number, alpha = 1, depan = false) => {
  if (w < 0.01 || alpha < 0.02) return; const P = [cam.pos.x, cam.pos.y, cam.pos.z], f = cam.fwd, r = cam.right, dp = (p: V3) => (p[0] - P[0]) * f.x + (p[1] - P[1]) * f.y + (p[2] - P[2]) * f.z, k = dp(b) / dp(a), A = a.map((v, i) => P[i] + (v - P[i]) * k), d = b.map((v, i) => v - A[i]);
  const u = [r.y * f.z - r.z * f.y, r.z * f.x - r.x * f.z, r.x * f.y - r.y * f.x], x = d[0] * r.x + d[1] * r.y + d[2] * r.z, y = d[0] * u[0] + d[1] * u[1] + d[2] * u[2];
  out.spr.push({ id: "laser", cv: cvLaser, x: (A[0] + b[0]) / 2, y: (A[1] + b[1]) / 2, z: (A[2] + b[2]) / 2, w, h: Math.hypot(x, y), rot: Math.atan2(y, x) - Math.PI / 2, alpha, glow: 1.15, front: depan, order: depan ? 18.5 : 6.5 });
};
/** gelombang ungu Warden */
const gelombang = (out: Stage, t: number, g0: number) => { for (let i = 0; i < 4; i++) { const u = (t - g0 - i * 0.15) / 0.95; if (u > 0 && u < 1) { out.spr.push({ id: "cin#d7a2ff", cv: cvCincin("#d7a2ff"), x: WD[0], y: 0.08 + i * 0.02, z: WD[2], w: 26 * easeOut(u), h: 26 * easeOut(u), flat: true, add: true, glow: 1.25, alpha: 0.8 * (1 - u * u), order: 2.5 }); if (!i) { const r = 12 * easeOut(u); out.bola.push({ x: WD[0], y: 1.2, z: WD[2], rx: r, ry: r * 0.55, col: [0.62, 0.3, 0.95], a: 0.55 * (1 - u) }); } } } };
/** dua sinar drone yang melindungi Engineer */
const pelindung = (out: Stage, t: number, s: number) => { for (const p of [DRONE_D, DRONE_A]) { const b: V3 = [EN[0] - 0.4, 3.2, EN[2]]; out.sinar.push({ a: [p[0], p[1] + 0.2, p[2]], b: [p[0] + (b[0] - p[0]) * s, p[1] + 0.2 + (b[1] - p[1] - 0.2) * s, p[2] + (b[2] - p[2]) * s], w: s * (0.09 + 0.03 * Math.sin(t * 25)), col: [0.7, 1.5, 2.2] }); } };
/** orb yang pecah di detik k; nomor urutan muncul di t0 */
const pecah = (out: Stage, t: number, p: V3, k: number, n: number, t0: number, c = "#d8322c") => { if (t < k) { orb(out, t, p, 1, t > k - 0.3 ? [1, 1, 0.8, 0.4 * Math.abs(Math.sin(t * 25))] : undefined); lencana(out, n, p[0], p[1] + 1.55, p[2] + 0.3, 0.95 * pop(t, t0), c); } ledak(out, t, k, p[0], p[1], p[2] + 0.5, 5.5, "#fff6c0", "#ff8a1e"); };
/** ArchPaladin yang tetap memegang taunt Tyndarius di belakang orang lain */
const taruhAP = (out: Stage, cam: CamInfo, t: number, x: number) => { tarik(out, t, 0, [x, 2.0, -0.2], TT); main(out, cam, t, "ap", [x, 0, -0.2], { k: SIAP, expr: "stern" }); bidik(out, t, x, 2.6, -0.1); };

// ---------------- adegan ----------------
const S: Record<number, (t: number, cam: CamInfo, out: Stage) => void> = {
  1: (t, cam, out) => {
    const H = [0.45, 1.3, 2.1, 2.56], dk = t >= 98 / FPS;
    main(out, cam, t, "hero", HERO_T, !dk ? { k: tebas(t, H), expr: kejut(t, [[0, "stern"], [2.3, "neutral"]]), tilt: 4, hop: Math.max(...H.map((h) => lompat(t, h - 0.3, 0.34, 0.22))) }
      : { expr: kejut(t, [[0, "neutral"], [3.98, "nervous"]]), naik: [nk(t, 3.88, 12, 52), nk(t, 3.88, 10, 46)], ang: nk(t, 3.88, -0.08, -0.3), headTilt: nk(t, 3.88, 0, 6), facing: 0 });
    H.forEach((h, i) => { sabet(out, t, h, FROG[0] - 0.3, 1.25, 0.5, 1.7, -0.3, "#8fd0ff", "#e4f4ff"); angka(out, t, h, "100", FROG[0] + 0.05 + (i - 1) * 0.1, 2.15, 0.5, "#ffffff", 0.55, 0.75); });
    if (dk) [3.4, 3.72, 4.02].forEach((h, i) => angka(out, t, h, "100", HERO_T[0] - 0.38 + i * 0.44, 2.12 + (i % 2) * 0.1, 0.5, "#ffffff", 0.3, 1.4, 0.16));
    kodok(out, t, FROG, H);
  },
  2: (t, cam, out) => { empat(out, t, [4.9, 5.4, 5.88, 6.34]); main(out, cam, t, "hero", [0, H4Y, H4Z], { expr: kejut(t, [[0, "neutral"], [4.9, "nervous"], [6.34, "shock"]]), arms: t > 6.32 ? "up" : undefined, ang: t > 6.32 ? 0.2 : -1.85, look: 0 }); debu(out, t, 14, cvBara, "bara", [-3, 3, 0, 8, 0], 0.5, 0.14); },
  3: (t, cam, out) => { empat(out, t, [0, 0, 0, 0], t > 8.68 ? 1 : 0); cahaya(out, 0, 4.4, -6, 16, "#ffd24a", 0.5 * pop(t, 8.68)); main(out, cam, t, "hero", [0, H4Y, H4Z], { expr: kejut(t, [[0, "shock"], [8.7, "stern"]]), k: t > 8.68 ? SIAP : undefined, ang: t > 8.68 ? undefined : -1.85 }); },
  4: (t, cam, out) => { // jam dinding Inn berangka XIII: jarum berputar lalu berhenti di XI, kemudian XII
    out.dyn.jam = lin([[0, 2], [10.7, 2], [12.15, 24], [12.76, 24], [13.05, 25]], t);
    main(out, cam, t, "hero", [-1.95, 0, 0.1], { expr: kejut(t, [[0, "neutral"], [10.6, "grin"]]), ang: -0.2 });
    main(out, cam, t, "loo", [-0.75, 0, 0.4], { expr: "smile", naik: [18, nk(t, 10.3, 62, 14)], balik: true, look: 1 });
  },
  5: (t, cam, out) => {
    const t0 = 17.46, s = pop(t, t0, 0.35), g = smooth((t - 16.6) / 0.8);
    cahaya(out, GUL[0], GUL[1], GUL[2] - 0.6, 3 + 5 * g, "#ff7a4a", 0.6 * g); ledak(out, t, t0, GUL[0], GUL[1], GUL[2] + 0.5, 5.5, "#fff0d8", "#ff5a3a");
    if (t < t0) for (let i = 0; i < 14; i++) { const u = (t * 1.4 + hh(i, 1)) % 1, a = i * 0.9, d = 2.4 * (1 - u); out.spr.push({ id: "bara", cv: cvBara, x: GUL[0] + d * Math.cos(a), y: GUL[1] + d * Math.sin(a), z: GUL[2], w: 0.3, h: 0.3, add: true, glow: 1.4, alpha: g * u, order: 7 }); }
    if (s > 0) { out.spr.push({ id: "sinarM", cv: cvSinar("#ff8a5a"), x: GUL[0], y: GUL[1], z: GUL[2] - 0.8, w: 8, h: 8, rot: t * 0.35, add: true, alpha: 0.45, order: 1.5 }); gulungan(out, GUL[0], GUL[1] + 0.08 * Math.sin(t * 2.2), GUL[2], 2.5 * s, 0.06 * Math.sin(t * 1.6)); debu(out, t, 18, cvBara, "bara", [-2, 2, 0.4, 5.4, -0.8], 0.7, 0.2); }
    main(out, cam, t, "hero", [0.85, 0, 0.4], { balik: true, expr: kejut(t, [[0, "smile"], [15.6, "neutral"], [17.46, "shock"], [18.3, "grin"]]), arms: t > 17.44 && t < 18.3 ? "up" : undefined, ang: t > 17.44 && t < 18.3 ? 0.2 : -0.04, hop: lompat(t, 14.8, 0.3, 0.12) });
  },
  6: (t, cam, out) => {
    const t0 = 20.04, P: V3 = [-0.75, 0, 1.0], Q: V3 = [-1.95, 0, 0.1], sl = 22.22, m = smooth((t - 21.7) / 0.35), H = [sl];
    boss(out, "warden", WD, t, { dx: -0.8 * m, dy: -0.3 * m, sc: 1 + 0.08 * m, amp: 1.2 + 0.8 * m, flash: ketarik(t, t0 + 0.12, 0.7), rot: 0.05 * m }); cahaya(out, WD[0], 3.6, WD[2] - 0.8, 9, t > t0 ? "#ff6a5a" : "#b98cff", 0.5);
    tarik(out, t, t0 + 0.05, [P[0], 1.9, P[2]], [WT[0] - 0.8 * m, WT[1] - 0.3 * m, WT[2]]);
    main(out, cam, t, "loo", Q, { expr: kejut(t, [[0, "nervous"], [20.2, "relief"], [21.5, "smile"]]) }); bidik(out, t, Q[0], 2.55, Q[2] + 0.15, 1 - smooth((t - t0) / 0.15));
    lafal(out, cam, t, "hero", P, t0, { k: t > 20.6 ? SIAP : undefined, ang: t > 20.6 ? undefined : -1.85, expr: kejut(t, [[0, "stern"], [21.7, "nervous"], [22.22, "shock"], [22.75, "stern"], [23.4, "nervous"]]), tilt: -9 * smooth((t - sl) / 0.08) * (1 - smooth((t - sl - 0.2) / 0.3)) });
    H.forEach((h) => { sabet(out, t, h, P[0] + 0.45, 1.5, P[2] + 0.5, 2.2, 0.4, "#b05aff", "#fbe3ff", true); ledak(out, t, h, P[0] + 0.62, 1.1, P[2] + 0.4, 1.25, "#fbe3ff", "#b05aff"); });
  },
  7: (t, cam, out) => {
    const s = pop(t, 24.3, 0.3), k = 26.08, b = pop(t, k, 0.3), N: V3 = [NEV[0], 0, NEV[2]], x = -0.02, y = 1.75;
    out.spr.push({ id: "neveya", img: "neveya", x: N[0], y: 0.03 * Math.sin(t * 2.1), z: N[2], w: 2.45 * ASP.neveya * s, h: 2.45 * s * (1 + 0.006 * Math.sin(t * 2.4)), px: 0.45, py: 0.01 }); blob(out, N[0], 0, N[2], 1.2);
    main(out, cam, t, "hero", [-0.98, 0, 0.35], { expr: kejut(t, [[0, "smile"], [26.05, "grin"]]), ang: 0.02, naik: [nk(t, 26.4, 18, 118), 12], sj: t > 26.3 ? null : "pedang" });
    cahaya(out, x, y, 0.1, 2.6 * b, "#ffd24a", 0.85); if (b > 0) { const g = smooth((t - 26.62) / 0.3); out.spr.push({ id: "tinta", cv: cvTinta, x, y: y + 0.05 * Math.sin(t * 4), z: 0.3, w: 0.62 * b * (1 - g), h: 0.8 * b * (1 - g), rot: 0.1 * Math.sin(t * 3), front: true, order: 17 }); gulungan(out, x, y + 0.05 * Math.sin(t * 4), 0.32, 1.0 * pop(t, 26.66, 0.26)); }
    ledak(out, t, 26.66, x, y, 0.4, 2.6, "#fff6d0", "#ffb03a"); debu(out, t, 10, cvBara, "bara", [-1.4, 1.4, 0.3, 3.6, -0.2], 0.6, 0.13);
  },
  8: (t, cam, out) => {
    const C: [Kelas, number, Expr, string][] = [["loo", 29.62, "smile", "#ffcf8a"], ["ap", 31.76, "stern", "#ffe28a"], ["lr", 33.46, "stern", "#4fb4ff"], ["vhl", 35.66, "stern", "#ff6a5a"]];
    C.forEach(([n, t0, ex, c], i) => { const p = TEAM[i], a = smooth((t - t0 + 0.1) / 0.25), hop = lompat(t, t0 - 0.06, 0.32, 0.3) + (t < 29.4 ? lompat(t, 28.02 + i * 0.16, 0.28, 0.16) : 0), w = CL[n][2]; cahaya(out, p[0], 1.2, -1.2, 3.8, c, 0.25 + 0.6 * a, 1.5); out.spr.push({ id: "rune" + c, cv: cvRune(c), x: p[0], y: 0.05, z: p[2], w: 1.9, h: 1.9, flat: true, rot: t * 0.8, add: true, alpha: a, glow: 1.3, order: 2 });
      const up = t > t0 - 0.08, dps = i === 3; if (i === 2 && t > 34.0) lafal(out, cam, t, "lr", p, 34.52, { balik: true, expr: "grin", sj: "gelap" }, 0.6, 3);
      else main(out, cam, t, n, p, { sj: (i === 1 || i === 2) && t < t0 - 0.05 && t > 29.4 ? null : w, expr: a > 0.5 && i !== 1 ? "grin" : a > 0.5 ? "smile" : ex, balik: i >= 2, ...(dps ? { k: tebas(t, [35.7, 37.3]) } : { naik: [nk(t, t0 - 0.08, 18, 148), nk(t, t0 - 0.08, 10, 26)] as [number, number], ang: i === 0 ? nk(t, t0 - 0.08, -0.05, -0.16) : nk(t, t0 - 0.08, -0.45, -0.12) }), hop });
      if (dps && up) for (const h of [35.7, 37.3]) sabet(out, t, h, p[0] - 0.5, 1.5, p[2] + 0.7, 2.4, 0.2, "#ff5a3a", "#ffe0c0", true); });
    naikan(out, t, TEAM[0][0], TEAM[0][2] + 0.3, smooth((t - 30.86) / 0.2), cvNaik, "naik"); naikan(out, t, TEAM[1][0], TEAM[1][2] + 0.3, smooth((t - 32.68) / 0.2), cvTambah, "plus"); cahaya(out, TEAM[1][0], 1.2, TEAM[1][2] - 0.2, 3.2, "#6dffa8", 0.6 * smooth((t - 32.68) / 0.2));
  },
  9: (t, cam, out) => {
    const e = easeOut((t - 38.5) / 0.8); boss(out, "ezrajal", EZ, t, { dy: 6 * (1 - e), amp: 1.5 - 0.5 * e }); cahaya(out, EZ[0], 3.6, EZ[2] - 0.8, 9, "#ffeab0", 0.55 * e);
    ledak(out, t, 39.3, EZ[0], 0.5, EZ[2] + 0.4, 4.5, "#fffbe0", "#ffd86a"); API.forEach((n, i) => main(out, cam, t, n, REGU[i], { k: SIAP, expr: kejut(t, [[0, "stern"], [39.2, "shock"], [40.1, "stern"]]) })); debu(out, t, 12, cvBara, "bara", [-2, 4, 0, 7, -2], 0.7, 0.13);
  },
  10: (t, cam, out) => {
    const H = [43.6], kn = 44.3, mental = clamp01((t - kn) / 0.42), on = smooth((t - 41.02) / 0.25);
    boss(out, "ezrajal", EZ, t, { flash: kena(t, H), dx: guncang(t, H, 0.05), amp: 1 + on * 0.5 }); cahaya(out, EZ[0], 3.4, EZ[2] - 0.8, 9, "#ffeab0", 0.5); kubah(out, t, EZ[0], 3.0, EZ[2], 2.9, 3.5, [1.5, 0.95, 0.25], "#ffc53a", on);
    H.forEach((h) => { sabet(out, t, h, -0.2, 2.0, -0.6, 2.4, -0.2, "#ff5a3a", "#ffe0c0"); angka(out, t, h, "100", 1.0, 2.2, -0.6, "#ffffff", 0.6, 0.7); });
    if (t > 43.95 && t < kn + 0.05) { const u = clamp01((t - 43.95) / 0.35); out.spr.push({ id: "pantul", cv: cvCahaya("#ff5a2a"), x: 0.5 - 2.0 * u, y: 2.4 - 1.0 * u, z: -1.4 + 2.6 * u, w: 1.7, h: 1.7, add: true, glow: 1.6 }); }
    ledak(out, t, kn, HERO_A[0] + 0.2, 1.4, HERO_A[2] + 0.3, 2.8, "#fff2a8", "#ff4a2a"); angka(out, t, kn + 0.02, "-100", HERO_A[0] + 0.2, 1.75, 1.3, "#ff3a2a", 0.85, 1.05);
    const m = smooth((t - 43.35) / 0.2) * (1 - smooth((t - 43.75) / 0.25));
    if (t < kn) main(out, cam, t, "vhl", [HERO_A[0] + 0.55 * m, 0, HERO_A[2] - 0.9 * m], { k: tebas(t, H), expr: kejut(t, [[0, "nervous"], [43.2, "stern"], [43.9, "shock"]]), hop: lompat(t, 43.33, 0.4, 0.5) });
    else { const p: V3 = [HERO_A[0] - 0.4 * easeOut(mental), 0, HERO_A[2] + 0.5 * mental]; main(out, cam, t, "vhl", p, mental < 1 ? { mode: "fall", sj: null, expr: "shock", tilt: -22 * mental, naik: [142, 142], hop: lompat(t, kn, 0.42, 1.0) } : { mode: "sit", sj: null, expr: "dazed", naik: [40, 40] }); if (mental >= 1) pusing(out, t, p[0], 1.62, p[2]); }
  },
  11: (t, cam, out) => {
    const siap = smooth((t - 45.7) / 0.6), on = smooth((t - 47.5) / 0.25), k = 47.16, mu = smooth((t - k) / 0.22);
    boss(out, "ezrajal", EZ, t, { amp: 1 + siap * 0.8, dx: siap * (1 - on) * 0.05 * Math.sin(t * 45), flash: [1, 0.85, 0.4, 0.3 * siap * (0.6 + 0.4 * Math.sin(t * 18))] });
    cahaya(out, EZ[0], 3.4, EZ[2] - 0.8, 9 + 2 * siap, "#ffeab0", 0.5 + 0.3 * siap); kubah(out, t, EZ[0], 3.0, EZ[2], 2.9, 3.5, [1.5, 0.95, 0.25], "#ffc53a", on);
    if (t < 47.7) for (let i = 0; i < 16; i++) { const u = ((t * 1.5 + hh(i, 1)) % 1), a = i * 0.9, d = 3.8 * (1 - u); out.spr.push({ id: "bara", cv: cvBara, x: EZ[0] + d * Math.cos(a), y: 3.1 + d * Math.sin(a), z: EZ[2] + 0.5, w: 0.34, h: 0.34, add: true, glow: 1.4, alpha: siap * u, order: 7 }); }
    main(out, cam, t, "vhl", [HERO_A[0] + 0.45 * (1 - mu), 0, HERO_A[2] - 0.5 * (1 - mu)], t < k ? { k: t < 45.75 ? tebas(t, [45.45]) : SIAP, expr: kejut(t, [[0, "stern"], [45.9, "nervous"]]) } : { expr: kejut(t, [[0, "stern"], [48.2, "whistle"]]), hop: lompat(t, k, 0.3, 0.3), ang: -0.15 });
  },
  12: (t, cam, out) => {
    const hil = smooth((t - 49.25) / 0.5), H = [50.0, 50.8], G = [50.4, 51.1]; boss(out, "ezrajal", EZ, t, { flash: kena(t, [...H, ...G]), dx: guncang(t, [...H, ...G], 0.08) }); cahaya(out, EZ[0], 3.4, EZ[2] - 0.8, 9, "#ffeab0", 0.5); kubah(out, t, EZ[0], 3.0, EZ[2], 2.9 + hil, 3.5 + hil, [1.5, 0.95, 0.25], "#ffc53a", 1 - hil);
    const m = Math.max(0, ...H.map((h) => smooth((t - h + 0.3) / 0.2) * (1 - smooth((t - h - 0.12) / 0.2)))), n = Math.max(0, ...G.map((h) => smooth((t - h + 0.3) / 0.2) * (1 - smooth((t - h - 0.12) / 0.2))));
    H.forEach((h, i) => { sabet(out, t, h, 0.1, 2.3 + i * 0.5, -0.8, 2.6, i, "#ff5a3a", "#ffe0c0"); angka(out, t, h, "100", 0.8, 3.4, -0.8, "#ffffff", 0.6, 0.7); }); G.forEach((h, i) => { sabet(out, t, h, 0.5, 1.8 + i, -1.2, 2.2, 2 + i, "#4fb4ff", "#e4f4ff"); angka(out, t, h, "100", 1.5, 2.8, -0.8, "#ffffff", 0.6, 0.7); });
    main(out, cam, t, "vhl", [-0.72 + 0.4 * m, 0, 1.0 - 1.0 * m], { k: tebas(t, H), expr: kejut(t, [[0, "neutral"], [49.4, "stern"]]), hop: 0.5 * m }); main(out, cam, t, "lr", [-1.95 + 0.7 * n, 0, 0.6 - 1.2 * n], { k: tebas(t, G), expr: "grin", hop: 0.5 * n });
  },
  13: (t, cam, out) => {
    const e = easeOut((t - 51.55) / 0.9), k = 52.44; boss(out, "warden", WD, t, { sc: 0.4 + 0.6 * e, dy: 1.6 * (1 - e), dx: 2.4 * (1 - e) + guncang(t, [k], 0.1), amp: 1.5, rot: -0.12 * Math.sin(clamp01((t - k + 0.1) / 0.6) * Math.PI) }); cahaya(out, WD[0], 3.6, WD[2] - 0.8, 9, "#b98cff", 0.5 * e);
    if (t > k) for (let i = 0; i < 3; i++) { const u = (t - k - i * 0.13) / 0.6; if (u > 0 && u < 1) out.spr.push({ id: "cin#e7b8ff", cv: cvCincin("#e7b8ff"), x: WD[0] - 1.6, y: 4.1, z: WD[2] + 0.4, w: 0.6 + 4 * u, h: 0.6 + 4 * u, add: true, alpha: 1 - u, order: 7 }); }
    API.forEach((n, i) => main(out, cam, t, n, REGU[i], { k: SIAP, expr: kejut(t, [[0, "stern"], [k, "shock"], [53.0, "nervous"]]) }));
  },
  14: (t, cam, out) => {
    const H = [53.75, 54.1, 54.46], g0 = 55.72, siap = smooth((t - 55.0) / 0.55) * (1 - smooth((t - g0 - 0.03) / 0.2)), kn = 56.98, P: V3 = [HERO_W[0], 0, HERO_W[2]];
    boss(out, "warden", WD, t, { sc: 1 + 0.07 * siap, flash: t < 54.9 ? kena(t, H) : [0.75, 0.45, 1, 0.22 * siap], dx: guncang(t, [...H, g0], 0.1), amp: 1.3 + siap }); cahaya(out, WD[0], 3.6, WD[2] - 0.8, 9 + 3 * siap, "#b98cff", 0.5 + 0.5 * siap);
    H.forEach((h, i) => { sabet(out, t, h, 0.3 + i * 0.25, 2.6 + (i % 2) * 0.7, -1.0, 2.2, i, "#ff5a3a", "#ffe0c0"); angka(out, t, h, "100", 0.4 + i * 0.35, 3.8, -0.8, "#ffffff", 0.55, 0.6); }); gelombang(out, t, g0);
    ledak(out, t, kn, P[0] + 0.2, 1.3, P[2] + 0.3, 2.6, "#fbe3ff", "#b05aff"); angka(out, t, kn + 0.04, "HP 1", P[0] + 0.1, 1.7, 1.6, "#ff3a2a", 0.42, 1.0, 0.14);
    const j = clamp01((t - kn) / 0.35), q2: V3 = [P[0] - 0.1 * j, 0, P[2]]; main(out, cam, t, "vhl", q2, t < kn ? { k: tebas(t, H), expr: kejut(t, [[0, "stern"], [55.1, "nervous"], [55.8, "shock"]]), hop: Math.max(0, ...H.map((h) => lompat(t, h - 0.3, 0.34, 0.4))) } : jatuh(t, kn, 0.6)); if (j >= 1) pusing(out, t, q2[0], 1.62, q2[2]);
    main(out, cam, t, "loo", HEAL_W, { expr: kejut(t, [[0, "stern"], [55.7, "shock"], [57.1, "nervous"]]), naik: [18, nk(t, 55.7, 10, 40)] });
  },
  15: (t, cam, out) => {
    const L: V3 = [-1.5, 0, 0.9], t0 = 60.3, g0 = 61.7, k = 62.24; boss(out, "warden", WD, t, { amp: 1.3, flash: gabung(ketarik(t, t0 + 0.1), [0.75, 0.45, 1, 0.25 * smooth((t - 61.3) / 0.3) * (1 - smooth((t - g0) / 0.2))]), dx: guncang(t, [g0], 0.1) }); cahaya(out, WD[0], 3.6, WD[2] - 0.8, 9, "#b98cff", 0.55);
    tarik(out, t, t0 + 0.05, [L[0], 1.9, L[2]], WT);
    for (let i = 0; i < 9; i++) { const u = (t - g0 - i * 0.05) / 0.5; if (u > 0 && u < 1) { const a = (i % 3) - 1, x = WT[0] + (L[0] - WT[0]) * u, y = 2.6 + (1.2 - 2.6) * u + 1.2 * a * Math.sin(u * Math.PI), z = WT[2] + (L[2] - WT[2]) * u; cahaya(out, x, y, z, 1.7 * (1 - 0.4 * u), "#c07aff", 1, 7); out.spr.push({ id: "cin#d7a2ff", cv: cvCincin("#d7a2ff"), x, y, z, w: 1.5 * (1 - 0.6 * u), h: 1.5 * (1 - 0.6 * u), add: true, glow: 1.3, order: 7 }); } }
    ledak(out, t, k, L[0] + 0.25, 1.3, L[2] + 0.3, 2.4, "#fbe3ff", "#b05aff"); kubah(out, t, L[0], 1.0, L[2], 0.95, 1.25, [1.4, 0.35, 0.3], "#ff5a44", 0.75 * smooth((t - 61.5) / 0.2));
    main(out, cam, t, "loo", [-1.85, 0, -1.4], { expr: kejut(t, [[0, "neutral"], [k, "smile"]]) }); main(out, cam, t, "ap", [-1.0, 0, -1.1], { expr: "stern", k: SIAP });
    const H = [58.75, 59.4, 62.75]; main(out, cam, t, "vhl", [-0.2, 0, 0.5], { k: tebas(t, H), expr: kejut(t, [[0, "stern"], [k + 0.1, "grin"]]), hop: Math.max(0, ...H.map((h) => lompat(t, h - 0.3, 0.34, 0.35))) }); if (t > 61) { sabet(out, t, 62.75, 0.5, 2.4, -1.2, 2.4, 0.5, "#ff5a3a", "#ffe0c0"); angka(out, t, 62.75, "100", 0.7, 3.4, -0.8, "#ffffff", 0.6, 0.7); }
    lafal(out, cam, t, "lr", L, t0, { expr: kejut(t, [[0, "stern"], [60.4, "grin"], [61.7, "stern"], [62.6, "grin"]]), hop: lompat(t, 58.7, 0.3, 0.2), tilt: -8 * smooth((t - k) / 0.06) * (1 - smooth((t - k - 0.15) / 0.25)) }, 1.1);
  },
  16: (t, cam, out) => {
    const L: V3 = [-1.5, 0, 0.9], H = [63.6, 64.2, 64.8, 65.24], kg = 67.18, am = smooth((t - kg) / 0.2), t0 = 67.62; boss(out, "warden", WD, t, { sc: 1 + 0.12 * am, amp: 1.3 + 1.4 * am, dx: guncang(t, H, 0.08) + am * 0.1 * Math.sin(t * 50), flash: am > 0 ? [1, 0.2, 0.12, 0.42 * am * (0.7 + 0.3 * Math.sin(t * 30))] : kena(t, H) }); cahaya(out, WD[0], 3.6, WD[2] - 0.8, 9 + 4 * am, am > 0.4 ? "#ff3a2a" : "#b98cff", 0.5 + 0.4 * am);
    H.forEach((h, i) => { sabet(out, t, h, 0.3 + (i % 2) * 0.4, 2.4 + (i % 3) * 0.6, -1.0, 2.3, i, i % 2 ? "#ffe28a" : "#ff5a3a", "#fff0d8"); angka(out, t, h, "100", 0.5 + (i % 2) * 0.5, 3.7, -0.8, "#ffffff", 0.55, 0.6); });
    for (let i = 0; i < 3; i++) { const u = (t - kg - i * 0.13) / 0.6; if (u > 0 && u < 1) out.spr.push({ id: "cin#ff8a7a", cv: cvCincin("#ff8a7a"), x: WD[0] - 1.6, y: 4.1, z: WD[2] + 0.4, w: 0.6 + 5 * u, h: 0.6 + 5 * u, add: true, alpha: 1 - u, order: 7 }); }
    tarik(out, t, t0 + 0.04, [L[0], 1.9, L[2]], WT); main(out, cam, t, "ap", [-1.0, 0, -1.1], { k: tebas(t, [H[1], H[3]]), expr: kejut(t, [[0, "stern"], [kg, "shock"]]) }); main(out, cam, t, "vhl", [-0.2, 0, 0.5], { k: tebas(t, [H[0], H[2]]), expr: kejut(t, [[0, "stern"], [kg, "shock"]]), hop: Math.max(0, lompat(t, H[0] - 0.3, 0.34, 0.35), lompat(t, H[2] - 0.3, 0.34, 0.35)) });
    lafal(out, cam, t, "lr", L, t0, { expr: kejut(t, [[0, "stern"], [kg, "nervous"], [t0, "stern"]]) }, 3.8);
  },
  17: (t, cam, out) => {
    const e = easeOut((t - 67.95) / 1.05); boss(out, "engineer", EN, t, { dy: 4 * (1 - e) }); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5 * e); ledak(out, t, 69.08, EN[0], 0.4, EN[2] + 0.4, 4, "#ffffff", "#9fd4ff");
    out.dyn.droneD = { s: pop(t, 69.3), panas: 0 }; out.dyn.droneA = { s: pop(t, 69.5), panas: 0 }; API.forEach((n, i) => main(out, cam, t, n, [REGU[i][0] - 0.05, 0, REGU[i][2] + 0.2], { k: SIAP, expr: kejut(t, [[0, "stern"], [69.1, "shock"], [69.8, "nervous"]]) }));
  },
  18: (t, cam, out) => {
    const jl = clamp01((t - 70.2) / 1.5), kn = 73.18, P: V3 = [-2.0 + 1.35 * jl, 0, 1.3 - 0.3 * jl], isi = smooth((t - 72.5) / 0.55) * (1 - smooth((t - kn) / 0.1)), M: V3 = [EN[0] - 0.5, 3.6, EN[2] + 0.2];
    boss(out, "engineer", EN, t, { amp: 1 + isi, flash: [0.7, 0.95, 1, 0.3 * isi] }); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5); cahaya(out, M[0], M[1], M[2], 3.4 * isi, "#9fe4ff", 1, 7); out.dyn.droneD = { s: 1, panas: 0 }; out.dyn.droneA = { s: 1, panas: isi };
    const w = smooth((t - kn + 0.05) / 0.05) * (1 - smooth((t - kn - 0.12) / 0.2)); laser(out, cam, M, [P[0] + 0.1, 1.2, P[2] - 0.1], 0.75 * w); ledak(out, t, kn, P[0] + 0.2, 1.3, P[2] + 0.3, 3.4, "#ffffff", "#6fc6ff"); angka(out, t, kn + 0.05, "MATI!", P[0] + 0.1, 1.75, P[2] + 0.5, "#ff3a2a", 0.5, 1.2, 0.2);
    main(out, cam, t, "vhl", P, t < kn ? (jl < 1 ? { mode: "march", phase: q((t * 1.6) % 1, 40), expr: "whistle", ang: -0.5, naik: [22, 20] } : { k: SIAP, expr: kejut(t, [[0, "neutral"], [72.3, "nervous"], [73.0, "shock"]]) }) : jatuh(t, kn, 0.8)); if (t > kn + 0.35) pusing(out, t, P[0], 1.62, P[2]);
    main(out, cam, t, "loo", [-2.15, 0, -0.3], { expr: kejut(t, [[0, "neutral"], [71.3, "shock"]]), naik: [18, nk(t, 71.3, 12, 78)] });
  },
  19: (t, cam, out) => {
    const s = smooth((t - 74.4) / 0.4), on = smooth((t - 74.95) / 0.35), H = [75.6]; boss(out, "engineer", EN, t, {}); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5);
    out.dyn.droneD = { s: 1 + 0.12 * Math.sin(clamp01((t - 74.35) / 0.4) * Math.PI), panas: 0 }; out.dyn.droneA = { s: 1 + 0.12 * Math.sin(clamp01((t - 74.5) / 0.4) * Math.PI), panas: 0 };
    label(out, "Defense Drone", DRONE_D[0], DRONE_D[1] + 1.25, DRONE_D[2], 0.4, "#ff4634", pop(t, 74.0)); label(out, "Attack Drone", DRONE_A[0], DRONE_A[1] + 1.4, DRONE_A[2], 0.48, "#ff4634", pop(t, 74.2)); pelindung(out, t, s);
    kubah(out, t, EN[0], 3.0, EN[2], 2.8, 3.5, [0.4, 1.05, 1.6], "#8fdcff", on); sabet(out, t, 75.6, 0.1, 2.0, -1.4, 2.2, 0, "#ff5a3a", "#ffe0c0"); angka(out, t, 75.62, "0", 1.15, 3.7, -1.0, "#d6dbe4", 0.95, 0.85);
    main(out, cam, t, "vhl", HERO_S, { k: tebas(t, H), expr: kejut(t, [[0, "nervous"], [75.2, "stern"], [75.7, "shock"]]), hop: lompat(t, 75.3, 0.34, 0.4) });
  },
  20: (t, cam, out) => {
    const k1 = 77.5, k2 = 78.82, H1 = [77.05, 77.48], H2 = [78.8], H3 = [79.5, 79.92]; boss(out, "engineer", EN, t, { flash: gabung(kena(t, [k2, ...H3])), dx: guncang(t, [k2, ...H3], 0.1) }); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5);
    const a1 = t < k1, a2 = t < k2; out.dyn.droneD = a1 ? { s: 1 + guncang(t, H1, 0.12), panas: t > 77.05 ? 0.6 : 0 } : null; out.dyn.droneA = a2 ? { s: 1, panas: t > 78.5 ? 0.6 : 0 } : null;
    for (const [p, on] of [[DRONE_D, a1], [DRONE_A, a2]] as const) if (on) out.sinar.push({ a: [p[0], p[1] + 0.2, p[2]], b: [EN[0] - 0.4, 3.2, EN[2]], w: 0.09, col: [0.7, 1.5, 2.2] });
    kubah(out, t, EN[0], 3.0, EN[2], 2.8, 3.5, [0.4, 1.05, 1.6], "#8fdcff", a2 ? (a1 ? 1 : 0.65) : 1 - smooth((t - k2) / 0.2));
    if (a1) { label(out, "Defense Drone", DRONE_D[0], DRONE_D[1] + 1.25, DRONE_D[2], 0.4); lencana(out, 1, DRONE_D[0] - 0.95, DRONE_D[1] + 0.2, DRONE_D[2] + 0.3, 0.62 * pop(t, 76.6)); } if (a2) { label(out, "Attack Drone", DRONE_A[0], DRONE_A[1] + 1.4, DRONE_A[2], 0.48); lencana(out, 2, DRONE_A[0] - 1.15, DRONE_A[1] + 0.2, DRONE_A[2] + 0.3, 0.8 * pop(t, 78.15), "#2f6fd0"); }
    H1.forEach((h) => sabet(out, t, h, DRONE_D[0] - 0.2, 2.2, 0.0, 2.0, 0.2, "#ff5a3a", "#ffe0c0")); H2.forEach((h) => sabet(out, t, h, DRONE_A[0], 3.6, -2.6, 2.4, 0.4, "#ff5a3a", "#ffe0c0")); H3.forEach((h, i) => { sabet(out, t, h, 0.8, 2.8 + i * 0.6, -2.6, 2.8, i, "#ff5a3a", "#ffe0c0"); angka(out, t, h, "100", 0.9 + i * 0.5, 4.4, -2.4, "#ffffff", 0.75, 0.7); });
    ledak(out, t, k1, DRONE_D[0], DRONE_D[1] + 0.2, DRONE_D[2] + 0.3, 3.6, "#e8fbff", "#6fc6ff"); ledak(out, t, k2, DRONE_A[0], DRONE_A[1] + 0.2, DRONE_A[2] + 0.3, 4.4, "#ffe8fb", "#f08ae0");
    const j = smooth((t - 78.44) / 0.34), kb = smooth((t - 78.92) / 0.34), m = smooth((t - 76.82) / 0.2) * (1 - smooth((t - 77.75) / 0.25)), z = Math.max(0, ...H3.map((h) => smooth((t - h + 0.28) / 0.18) * (1 - smooth((t - h - 0.1) / 0.2))));
    main(out, cam, t, "vhl", [HERO_S[0] + 1.35 * m + 0.4 * j + 0.5 * z, 0, HERO_S[2] - 1.0 * m - 2.6 * j * (1 - kb) - 1.6 * z], { k: tebas(t, [...H1, ...H2, ...H3]), expr: kejut(t, [[0, "stern"], [79.95, "grin"]]), hop: lompat(t, 76.78, 0.28, 0.35) + lompat(t, 77.2, 0.3, 0.45) + 1.9 * j * (1 - kb) + 0.6 * z });
  },
  21: (t, cam, out) => {
    const on = smooth((t - 82.0) / 0.25), md = smooth((t - 81.5) / 0.4); boss(out, "engineer", EN, t, {}); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5);
    out.dyn.droneD = { s: pop(t, 80.4) * (1 + 0.03 * md * Math.sin(t * 40)), panas: md }; out.dyn.droneA = { s: pop(t, 80.4), panas: 0 }; label(out, "Defense Drone", DRONE_D[0], DRONE_D[1] + 1.32, DRONE_D[2], 0.42, "#ff4634", pop(t, 80.95) * (1 - smooth((t - 81.92) / 0.14)));
    kubah(out, t, DRONE_D[0], DRONE_D[1] + 0.1, DRONE_D[2], 1.35, 1.35, [1.6, 0.5, 0.2], "#ff8a3a", on); main(out, cam, t, "vhl", [HERO_S[0] + 0.55 - 0.45 * on, 0, HERO_S[2] - 0.5], { ...(t < 82.0 ? { k: SIAP } : { ang: -0.6, naik: [60, 120] as [number, number] }), expr: kejut(t, [[0, "stern"], [81.5, "nervous"], [82.05, "shock"]]), hop: lompat(t, 82.02, 0.26, 0.2) });
  },
  22: (t, cam, out) => {
    const L0 = 84.84, bg = 86.48, isi = smooth((t - 83.3) / 1.2) * (1 - smooth((t - 86.9) / 0.4)), M: V3 = [EN[0] - 0.75, 3.7, EN[2] + 0.3], T: V3 = [0, 1.0, 0.6], Q: V3 = [0.1, 2.9, -1.3], w = smooth((t - L0) / 0.08) * (1 - smooth((t - 87.25) / 0.3)), b = smooth((t - bg) / 0.18), aman = t > 87.6;
    boss(out, "engineer", EN, t, { amp: 1 + isi, flash: [0.55, 0.8, 1, 0.22 * isi * (0.7 + 0.3 * Math.sin(t * 25))], dx: 0.05 * isi * Math.sin(t * 47) }); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5); cahaya(out, M[0], M[1], M[2] + 0.1, 3 * isi * (1 + 0.08 * Math.sin(t * 30)), "#8fd8ff", 0.9, 7);
    if (t < L0) for (let i = 0; i < 18; i++) { const u = (t * 1.6 + hh(i, 1)) % 1, a = i * 0.9, d = 3.4 * (1 - u); out.spr.push({ id: "ch|#9fe4ff", cv: cvCahaya("#9fe4ff"), x: M[0] + d * Math.cos(a), y: M[1] + d * Math.sin(a), z: M[2] + 0.2, w: 0.45, h: 0.45, add: true, glow: 1.3, alpha: isi * u, order: 7 }); }
    if (w > 0.02) { const e = b, F: V3 = [T[0] + (Q[0] - T[0]) * e, T[1] + (Q[1] - T[1]) * e, T[2] + (Q[2] - T[2]) * e]; laser(out, cam, M, F, w * (1.5 - 0.6 * e + 0.12 * Math.sin(t * 40))); if (e > 0.01) { BARIS.forEach((p, i) => { laser(out, cam, Q, [p[0], 2.3, p[2] + 0.1], 0.36 * e * w); const s2 = (0.8 + 0.15 * Math.sin(t * 31 + i * 2)) * e * w; out.spr.push({ id: "led|#ffffff#6fc6ff", cv: cvLedak("#ffffff", "#6fc6ff"), x: p[0], y: 2.32, z: p[2] + 0.2, w: s2, h: s2, rot: t * 4 + i, order: 8 }); }); out.spr.push({ id: "led|#ffffff#6fc6ff", cv: cvLedak("#ffffff", "#6fc6ff"), x: Q[0], y: Q[1], z: Q[2] + 0.2, w: 1.5 * e * w, h: 1.5 * e * w, rot: t * 3, front: true, order: 19 }); } }
    for (const k of [L0 + 0.04, 85.3, 85.75]) ledak(out, t, k, T[0], T[1] - 0.35, T[2] + 0.3, 2.4, "#ffffff", "#6fc6ff");
    API.forEach((n, i) => { const p = BARIS[i], hp = lompat(t, 88.4 + i * 0.14, 0.3, 0.25) + lompat(t, 89.54 + i * 0.05, 0.3, 0.3); if (b > 0) { angka(out, t, bg + 0.12 + i * 0.05, "1/4", p[0], 2.55, p[2] + 0.3, "#8fe3ff", 0.52, 1.5, 0.2); kubah(out, t, p[0], 1.0, p[2], 0.62, 1.2, [0.35, 1.3, 0.7], "#6dffa8", 0.45 * smooth((t - 88.1 - i * 0.14) / 0.2)); }
      main(out, cam, t, n, p, { balik: i > 1, ...(aman ? {} : { k: SIAP }), expr: kejut(t, [[0, "nervous"], [L0, "shock"], [bg, "stern"], [87.6, "relief"], [88.4, "grin"]]), hop: hp, tilt: t > L0 && t < bg ? 2 * Math.sin(t * 50 + i) : 0 }); if (aman && i === 0) naikan(out, t, p[0], p[2], 0, cvTambah, "plus"); });
  },
  23: (t, cam, out) => {
    const M = [{ n: "ezrajal", t0: 91.0, c: [60, 250, 560], b: "#6a4a86" }, { n: "warden", t0: 91.5, c: [180, 330, 470], b: "#5a3a86" }, { n: "engineer", t0: 91.98, c: [170, 130, 330], b: "#4a86c8" }] as const, g = smooth((t - 92.9) / 0.38), lahir = 93.32;
    if (t < lahir + 0.05) M.forEach((m, i) => { const s = pop(t, m.t0, 0.3); if (s <= 0) return; const x = APO[0] + (i - 1) * 1.55 * (1 - g), y = APO[1] + 0.55 * (1 - g) + 0.07 * Math.sin(t * 2.6 + i) + 0.9 * Math.sin(Math.PI * g) * (i - 1); cahaya(out, x, y, APO[2] - 0.2, 2.4, "#ffe08a", 0.7 * s); out.spr.push({ id: "med" + m.n, cv: medali(IMGEL(m.n), m.c[0], m.c[1], m.c[2], m.b), x, y, z: APO[2] + 0.1 * i, w: 1.35 * s * (1 - 0.4 * g), h: 1.35 * s * (1 - 0.4 * g), rot: 0.06 * Math.sin(t * 3 + i) }); if (t < 92.8) label(out, ["Ezrajal", "Warden", "Engineer"][i], x, y - 0.95, APO[2] + 0.5, 0.36, "#ffd24a", s); });
    cahaya(out, APO[0], APO[1], APO[2] - 0.6, 4 + 5 * g, "#fff0b0", 0.35 + 0.6 * g); ledak(out, t, lahir, APO[0], APO[1], APO[2] + 0.5, 6.5, "#ffffff", "#ffd24a");
    if (t >= lahir) { const s = pop(t, lahir, 0.35); out.spr.push({ id: "sinar", cv: cvSinar("#ffe28a"), x: APO[0], y: APO[1], z: APO[2] - 0.8, w: 8.5, h: 8.5, rot: t * 0.35, add: true, alpha: 0.5, order: 1.5 }); out.spr.push({ id: "apo", img: "apotheosis", x: APO[0] + 0.15, y: APO[1] - 0.25 + 0.09 * Math.sin(t * 2), z: APO[2], w: 4.1 * s, h: 4.1 * s / ASP.apotheosis, rot: 0.8 + 0.05 * Math.sin(t * 1.4) }); debu(out, t, 20, cvBara, "bara", [-2, 2, 0.4, 5.4, -0.8], 0.7, 0.2); }
    main(out, cam, t, "vhl", [0.95, 0, 0.4], { balik: true, ang: 0.06, sj: t < lahir ? "iblis" : null, expr: kejut(t, [[0, "smile"], [93.3, "shock"], [94.0, "grin"]]), arms: t > 93.3 && t < 94.0 ? "up" : undefined });
  },
  24: (t, cam, out) => {
    const k = 97.5, P = HERO_T, sb = t < 2912 / FPS, ak = t >= 98.45; const F: [V3, number][] = [[[0.75, 0, 0.1], 0], [[1.75, 0, -1.4], 0.06], [[0.05, 0, -1.9], 0.1]];
    if (!sb) F.forEach(([p, d]) => { kodok(out, t, p, [], k + d); if (t > k + d) { ledak(out, t, k + d, p[0], 1.1, p[2] + 0.4, 2.8); angka(out, t, k + d + 0.02, "151", p[0], 1.15 + (p[2] < -1 ? 0.7 : 0), p[2] + 0.7, "#ffd63a", 0.85, 1.3); } });
    if (sb) { cahaya(out, P[0] + 0.55, 2.5, 0, 4.4, "#ffe28a", 0.6 + 0.1 * Math.sin(t * 8), 1.5); out.spr.push({ id: "sinar", cv: cvSinar("#ffe28a"), x: P[0] + 0.5, y: 2.6, z: -0.4, w: 5, h: 5, rot: t * 0.5, add: true, alpha: 0.4, order: 1.4 }); main(out, cam, t, "vhl", P, { sj: "apo", naik: [nk(t, 95.3, 60, 152), 14], ang: 0.25 + 0.05 * Math.sin(t * 3), expr: "grin", hop: lompat(t, 95.72, 0.3, 0.25) }); debu(out, t, 12, cvBara, "bara", [-2, 1, 0.5, 4, 0], 0.7, 0.16); }
    else { main(out, cam, t, "vhl", P, ak ? { sj: "apo", naik: [150, 146], ang: 0.2, expr: "laugh", hop: 0.14 * Math.abs(Math.sin((t - 98.45) * 7)) } : { sj: "apo", k: tebas(t, [k]), expr: kejut(t, [[0, "stern"], [97.7, "grin"]]), tilt: 5, hop: lompat(t, k - 0.34, 0.36, 0.5) }); sabet(out, t, k, 0.55, 1.3, 0.8, 3.8, -0.3, "#ffb52a", "#fff0a0"); }
  },
  25: (t, cam, out) => {
    const e = easeOut((t - 102.3) / 0.95), k = 103.2; if (t > 102.3) { boss(out, "tyndarius", TY, t, { dy: -7 * (1 - e), dx: guncang(t, [k], 0.12), bay: 0 }); cahaya(out, 0, 5, TY[2] - 1.2, 17, "#ff8a2a", 0.5 * e); } debu(out, t, 26, cvBara, "bara", [-6, 6, -1, 9, -3], 1.1, 0.24);
    if (t > 102.3 && t < 103.5) for (let i = 0; i < 12; i++) { const u = clamp01((t - 102.35 - hh(i, 1) * 0.3) / 0.8), a = (hh(i, 2) - 0.5) * 7; if (u > 0 && u < 1) out.spr.push({ id: "bara", cv: cvBara, x: a, y: 5 * Math.sin(u * 2.4) * (0.5 + hh(i, 3)), z: TY[2] + 1.2, w: 0.9 * (1 - u), h: 0.9 * (1 - u), add: true, glow: 1.5, order: 7 }); }
    API.forEach((n, i) => { const j = clamp01((t - 99.45 - i * 0.12) / 0.4), p = API4[i], s = i < 2 ? -1 : 1; main(out, cam, t, n, [p[0] + s * 2.2 * (1 - easeOut(j)), 0, p[2]], { balik: i > 1, ...(t > 101.35 ? { k: SIAP } : {}), expr: kejut(t, [[0, "stern"], [101.4, "grin"], [102.4, "nervous"], [k, "shock"], [103.8, "stern"]]), hop: lompat(t, 99.45 + i * 0.12, 0.42, 0.7) + lompat(t, 101.8, 0.3, 0.2) }); });
  },
  26: (t, cam, out) => {
    const am = smooth((t - 106.9) / 2.6), pk = Math.max(smooth((t - 107.9) / 0.15) * (1 - smooth((t - 108.3) / 0.4)), smooth((t - 109.0) / 0.15) * (1 - smooth((t - 109.4) / 0.4))); tyn(out, t, { sc: 1 + 0.1 * am + 0.05 * pk, amp: 1 + am, flash: [1, 0.3, 0.1, 0.18 * am + 0.3 * pk], dx: 0.06 * am * Math.sin(t * 40) }, am);
    orb(out, t, ORB_L, pop(t, 105.2) * (1 + 0.28 * am)); orb(out, t, ORB_R, pop(t, 105.5) * (1 + 0.28 * am)); ledak(out, t, 105.22, ORB_L[0], ORB_L[1], ORB_L[2] + 0.5, 4.5, "#fff6c0", "#ff8a1e"); ledak(out, t, 105.52, ORB_R[0], ORB_R[1], ORB_R[2] + 0.5, 4.5, "#fff6c0", "#ff8a1e");
    const s = smooth((t - 106.7) / 0.5) * (0.8 + 0.2 * Math.sin(t * 9)); if (s > 0.02) for (const p of [ORB_L, ORB_R]) out.sinar.push({ a: p, b: [0, 4.6, TY[2] + 0.4], w: 0.1 * s, col: [2.6, 1.1, 0.25] });
    API.forEach((n, i) => main(out, cam, t, n, API4[i], { balik: i > 1, k: SIAP, expr: kejut(t, [[0, "stern"], [105.2, "shock"], [106.6, "nervous"], [109.0, "shock"]]) }));
  },
  27: (t, cam, out) => { tyn(out, t); orb(out, t, ORB_L); orb(out, t, ORB_R); API.forEach((n, i) => main(out, cam, t, n, API4[i], { balik: i > 1, expr: kejut(t, [[0, "stern"], [111.27, "grin"]]), naik: [nk(t, 111.2 + i * 0.08, 18, 146), 16], ang: nk(t, 111.2 + i * 0.08, -0.45, i === 0 ? -0.14 : -0.12), hop: lompat(t, 111.2 + i * 0.08, 0.32, 0.35) })); },
  28: (t, cam, out) => {
    const m = easeOut((t - 112.9) / 0.5), t0 = 113.98, P: V3 = [API4[1][0] + 0.62 * m, 0, API4[1][2] - 0.6 * m]; tyn(out, t, { flash: ketarik(t, t0 + 0.1, 0.8), amp: 1.2 }); orb(out, t, ORB_L); orb(out, t, ORB_R); tarik(out, t, t0 + 0.04, [P[0], 2.0, P[2]], TT);
    for (const [n, x, z, b] of [["loo", -2.0, 0.2, false], ["lr", 1.15, 0.1, true], ["vhl", 2.05, 0.6, true]] as const) main(out, cam, t, n, [x, 0, z], { balik: b, expr: "stern", k: SIAP });
    lafal(out, cam, t, "ap", P, t0, { k: t > 114.6 ? SIAP : undefined, expr: kejut(t, [[0, "stern"], [114.1, "grin"]]), hop: lompat(t, 112.9, 0.45, 0.6) }, 0.6);
  },
  29: (t, cam, out) => {
    const t0 = 116.66, P: V3 = [-1.45, 0, 1.2]; tyn(out, t); orb(out, t, ORB_L, 1, ketarik(t, t0 + 0.1, 0.8)); orb(out, t, ORB_R); tarik(out, t, t0 + 0.04, [P[0], 2.0, P[2]], [ORB_L[0] + 0.3, ORB_L[1] - 0.6, ORB_L[2] + 0.4]); taruhAP(out, cam, t, 0.45);
    lafal(out, cam, t, "lr", P, t0, { balik: true, k: t > 117.3 ? SIAP : undefined, expr: kejut(t, [[0, "stern"], [116.8, "grin"]]), hop: lompat(t, 115.4, 0.36, 0.4) }, 0.8);
  },
  30: (t, cam, out) => {
    const t0 = 118.72, gt = 120.93, fx = 123.12, P: V3 = [1.15, 0, 1.2], oR: V3 = [ORB_R[0] - 0.3, ORB_R[1] - 0.6, ORB_R[2] + 0.4], A: V3 = [P[0], 2.0, P[2]]; tyn(out, t); orb(out, t, ORB_L); orb(out, t, ORB_R, 1, gabung(ketarik(t, t0 + 0.1, 0.8), ketarik(t, fx + 0.05, 0.8)));
    if (t < 3606 / FPS) { tarik(out, t, t0 + 0.04, A, oR); taruhAP(out, cam, t, -0.45); lafal(out, cam, t, "vhl", P, t0, { k: t > 119.3 ? SIAP : undefined, expr: kejut(t, [[0, "stern"], [118.85, "grin"]]), hop: lompat(t, 118.02, 0.36, 0.4) }, 0.7); return; }
    const s = t >= gt, a = pop(t, gt, 0.3); cahaya(out, P[0], 1.4, P[2] - 0.6, 5 * a, "#a35aff", 0.8, 1.5); if (s) { out.spr.push({ id: "sinarU", cv: cvSinar("#b98cff"), x: P[0], y: 1.7, z: P[2] - 0.8, w: 7 * a, h: 7 * a, rot: t * 0.4, add: true, alpha: 0.4, order: 1.4 }); out.spr.push({ id: "rune#b98cff", cv: cvRune("#b98cff"), x: P[0], y: 0.06, z: P[2], w: 2.6 * a, h: 2.6 * a, flat: true, rot: t, add: true, glow: 1.4, order: 2 }); }
    ledak(out, t, gt, P[0], 1.5, P[2] - 0.5, 4.4, "#f0e0ff", "#8a4aff"); ledak(out, t, fx, P[0] + 1.1, 1.5, P[2] + 0.4, 1.9, "#f0e0ff", "#8a4aff"); tarik(out, t, fx + 0.03, A, oR, 9, [1.7, 0.45, 2.6]); bidik(out, t, P[0], 2.75, P[2] + 0.15, pop(t, fx + 0.12, 0.25));
    main(out, cam, t, s ? "cav" : "vhl", P, { ...(s ? { k: tebas(t, [fx]) } : {}), expr: kejut(t, [[0, "stern"], [gt, "grin"], [122.9, "stern"], [123.4, "grin"]]), hop: lompat(t, gt - 0.02, 0.32, 0.35) + lompat(t, fx - 0.26, 0.34, 0.35) });
  },
  31: (t, cam, out) => {
    const P: V3 = [-0.55, 0, 1.4], bf = 126.36, H = [127.32], a = smooth((t - bf) / 0.25), sl = pop(t, 124.95, 0.25) * (1 - smooth((t - 125.95) / 0.15)); tyn(out, t, { flash: kena(t, H), dx: guncang(t, H, 0.12) }); orb(out, t, ORB_L); orb(out, t, ORB_R);
    if (t > 125.9) for (const [n, x, z, b] of [["ap", 0.55, 0.5, true], ["lr", -2.05, 0.3, false], ["cav", 1.85, 1.0, true]] as const) { main(out, cam, t, n, [x, 0, z], { balik: b, k: SIAP, expr: a > 0.5 ? "grin" : "stern" }); naikan(out, t, x, z + 0.3, a, cvNaik, "naik", 6); out.spr.push({ id: "rune#ffcf8a", cv: cvRune("#ffcf8a"), x, y: 0.05, z, w: 1.9 * a, h: 1.9 * a, flat: true, rot: t, add: true, glow: 1.4, order: 2 }); }
    if (sl > 0) { gulungan(out, P[0] + 1.25, 1.7, P[2] + 0.1, 0.85 * sl, 0.08); silang(out, P[0] + 1.25, 1.7, P[2] + 0.2, 0.8 * sl); }
    if (a > 0) { cahaya(out, P[0], 2.4, P[2] - 0.3, 3.4 * a, "#ffd98a", 0.8); for (let i = 0; i < 2; i++) { const u = (t - bf - i * 0.16) / 0.8; if (u > 0 && u < 1) out.spr.push({ id: "cin#ffe0a0", cv: cvCincin("#ffe0a0"), x: P[0], y: 0.07, z: P[2], w: 9 * easeOut(u), h: 9 * easeOut(u), flat: true, add: true, glow: 1.3, alpha: 1 - u, order: 2.5 }); } }
    H.forEach((h) => { lempar(out, t, h, P, [-0.4, 4.6, TY[2] + 1], "#ffcf6a", "#fff6da", 2.2); ledak(out, t, h, -0.4, 4.6, TY[2] + 1, 4.6, "#fff6da", "#ffb84a"); angka(out, t, h, "100", -0.2, 5.9, TY[2] + 1.5, "#ffffff", 1.1, 0.8); });
    main(out, cam, t, "loo", P, { ...(t > 127.0 ? { k: tebas(t, [H[0] - 0.3]) } : { naik: [nk(t, bf - 0.1, 18, 150), nk(t, 125.0, 12, 60) - (t > bf ? 34 : 0)] as [number, number], ang: nk(t, bf - 0.1, -0.05, -0.16) }), expr: kejut(t, [[0, "smile"], [125.0, "neutral"], [126.2, "smile"], [127.2, "stern"], [127.6, "grin"]]), headTilt: t > 125 && t < 125.8 ? 5 * Math.sin((t - 125) * 16) : 0, hop: lompat(t, bf - 0.06, 0.32, 0.25) + lompat(t, 126.95, 0.36, 0.45) });
  },
  32: (t, cam, out) => {
    const kL = 129.5, kR = 130.4, kB = [131.28, 131.62]; tyn(out, t, { flash: kena(t, kB), dx: guncang(t, kB, 0.18) }); pecah(out, t, ORB_L, kL, 1, 128.9); pecah(out, t, ORB_R, kR, 2, 129.9, "#2f6fd0");
    lempar(out, t, kL, API4[2], ORB_L, "#4fb4ff", "#e4f4ff"); lempar(out, t, kL, API4[3], ORB_L); lempar(out, t, kR, API4[0], ORB_R, "#ffcf6a", "#fff6da"); lempar(out, t, kR, API4[3], ORB_R, "#a35aff", "#f0e0ff"); lencana(out, 3, 0, 7.45, TY[2] + 0.4, 1.25 * pop(t, 130.95), "#e0a020"); API4.forEach((p, i) => lempar(out, t, kB[i % 2], p, [(i - 1.5) * 0.8, 4.6, TY[2] + 1], ["#ffcf6a", "#ffe28a", "#4fb4ff", "#a35aff"][i], "#ffffff", 1.7));
    kB.forEach((k, i) => { ledak(out, t, k, (i - 0.5) * 1.6, 4.4 + i, TY[2] + 0.8, 5.5, "#ffffff", "#ffd24a"); angka(out, t, k, "151", (i - 0.5) * 2.2, 5.6 + i, TY[2] + 1.5, "#ffd63a", 1.25, 0.8); });
    API.forEach((n, i) => { const c = (n === "vhl" ? "cav" : n) as Kelas, H = [kL - 0.3, kR - 0.3, kB[i % 2] - 0.3]; main(out, cam, t, c, API4[i], { balik: i > 1 ? t < kR - 0.7 || i === 2 : false, k: tebas(t, H), expr: kejut(t, [[0, "stern"], [131.4, "grin"]]), hop: Math.max(0, ...H.map((h) => lompat(t, h - 0.24, 0.36, 0.35 + 0.05 * i))) }); });
  },
  33: (t, cam, out) => {
    const k = 132.72; tyn(out, t); for (const [p, d] of [[ORB_L, 0], [ORB_R, 0.12]] as const) { const s = pop(t, k + d, 0.35); orb(out, t, p, s, [1, 1, 0.8, 0.6 * (1 - smooth((t - k - d) / 0.4))]); ledak(out, t, k + d, p[0], p[1], p[2] + 0.4, 4.6, "#fff6c0", "#ff8a1e"); if (t < k + d) for (let i = 0; i < 10; i++) { const u = (t * 1.5 + hh(i, 1)) % 1, a = i * 0.7, r = 2.2 * (1 - u); out.spr.push({ id: "bara", cv: cvBara, x: p[0] + r * Math.cos(a), y: p[1] + r * Math.sin(a), z: p[2] + 0.3, w: 0.4, h: 0.4, add: true, glow: 1.4, alpha: u, order: 7 }); } }
    API.forEach((n, i) => { const c = (n === "vhl" ? "cav" : n) as Kelas; main(out, cam, t, c, API4[i], { balik: i > 1, k: tebas(t, i === 1 ? [132.3, 133.9] : i === 3 ? [132.2, 133.4] : [1e3]), expr: kejut(t, [[0, "grin"], [k, "shock"], [133.5, "stern"]]) }); });
  },
  34: (t, cam, out) => {
    const k = 136.72, b = 137.7, am = smooth((t - b) / 0.3), pr = smooth((t - 135.4) / 0.6); tyn(out, t, { sc: 1 + 0.12 * am, flash: [1, 0.25, 0.08, 0.42 * am * (0.7 + 0.3 * Math.sin(t * 30))], dx: am * 0.12 * Math.sin(t * 50), amp: 1 + 1.6 * am }, am);
    for (const p of [ORB_L, ORB_R]) { if (t < k) orb(out, t, p, 1 + 0.1 * pr * Math.abs(Math.sin(t * 12)), [1, 1, 0.8, 0.45 * pr * Math.abs(Math.sin(t * 12))]); else orb(out, t, p, 1.12 * pop(t, b), [1, 0.3, 0.1, 0.35 * am]); ledak(out, t, k, p[0], p[1], p[2] + 0.5, 6, "#fff6c0", "#ff5a1e"); ledak(out, t, b, p[0], p[1], p[2] + 0.5, 5.5, "#fff6c0", "#ff3a1a"); silang(out, p[0] * 0.88, p[1], p[2] + 0.8, 1.9 * pop(t, k + 0.12) * (1 - smooth((t - b + 0.2) / 0.15))); if (am > 0) out.sinar.push({ a: p, b: [0, 4.6, TY[2] + 0.4], w: 0.13 * am * (0.8 + 0.2 * Math.sin(t * 11)), col: [2.8, 0.8, 0.2] }); }
    API.forEach((n, i) => { const c = (n === "vhl" ? "cav" : n) as Kelas; main(out, cam, t, c, API4[i], { balik: i > 1, ...(t < k ? { k: SIAP } : i === 0 || i === 3 ? { arms: "up" as const, sj: null } : { k: SIAP }), expr: kejut(t, [[0, "stern"], [135.4, "nervous"], [k, "shock"], [137.2, "nervous"], [b, "shock"]]), hop: lompat(t, k, 0.3, 0.25) + lompat(t, b, 0.3, 0.3) }); });
  },
  35: (t, cam, out) => {
    const kL = 139.4, kR = 139.9, kB = [140.3, 140.55], m = 140.78, j = clamp01((t - m) / 1.0); if (j < 1) boss(out, "tyndarius", TY, t, { bay: 0, flash: t > m ? [1, 1, 0.9, 0.7 * (1 - smooth(j / 0.5))] : panas(kena(t, kB)), dx: guncang(t, [...kB, m], 0.2) + (j > 0 ? 0.12 * Math.sin(t * 45) * (1 - j) : 0), dy: -7.5 * j * j, rot: -0.22 * smooth(j), a: 1 - smooth((j - 0.6) / 0.4) }); cahaya(out, 0, 5, TY[2] - 1.2, 17, "#ff8a2a", 0.5 * (1 - j)); debu(out, t, 24, cvBara, "bara", [-6, 6, -1, 9, -3], 1.1, 0.24);
    pecah(out, t, ORB_L, kL, 1, 139.1); pecah(out, t, ORB_R, kR, 2, 139.5, "#2f6fd0"); lempar(out, t, kL, API4[2], ORB_L, "#4fb4ff", "#e4f4ff"); lempar(out, t, kR, API4[3], ORB_R, "#a35aff", "#f0e0ff"); kB.forEach((k, i) => { lempar(out, t, k, API4[i * 3], [(i - 0.5) * 1.4, 4.6, TY[2] + 1], i ? "#a35aff" : "#ffcf6a", "#ffffff", 2.2); ledak(out, t, k, (i - 0.5) * 1.6, 4.4 + i, TY[2] + 0.8, 5, "#ffffff", "#ffd24a"); });
    for (let i = 0; i < 7; i++) ledak(out, t, m + i * 0.13, (hh(i, 1) - 0.5) * 5, 1.5 + 4.5 * hh(i, 2) * (1 - 0.5 * j), TY[2] + 0.9, 4.5 + 2 * hh(i, 3), i % 2 ? "#ffffff" : "#fff2a8", "#ff7a1e");
    API.forEach((n, i) => { const c = (n === "vhl" ? "cav" : n) as Kelas, w = t > 141.15, H = [kL - 0.3, kR - 0.3, kB[i % 2] - 0.3]; main(out, cam, t, c, API4[i], { balik: i > 1, ...(w ? { naik: [150, i % 2 ? 140 : 24] as [number, number], ang: i === 0 ? -0.16 : -0.12 } : { k: tebas(t, H) }), expr: kejut(t, [[0, "stern"], [m + 0.1, "shock"], [141.15, "laugh"]]), hop: w ? 0.22 * Math.abs(Math.sin((t - 141.15) * 6.5 + i * 0.5)) : Math.max(0, ...H.map((h) => lompat(t, h - 0.24, 0.36, 0.3))) }); });
  },
  36: (t, cam, out) => {
    const L = 143.54, s = t >= L ? pop(t, L, 0.3) : 0; cahaya(out, PYRO[0], 1.8, PYRO[2] - 0.5, 4.6, "#ff9a3a", t < L ? 0.35 + 0.65 * smooth((t - 142.4) / 1.1) : 0.75); if (t < L) for (let i = 0; i < 14; i++) { const u = (t * 1.3 + hh(i, 1)) % 1, a = t * 4 + i, r = 0.8 * (1 - u); out.spr.push({ id: "bara", cv: cvBara, x: PYRO[0] + r * Math.cos(a), y: 0.4 + 2.8 * u, z: PYRO[2] + r * Math.sin(a), w: 0.4, h: 0.4, add: true, glow: 1.4, order: 7 }); }
    ledak(out, t, L, PYRO[0], 1.7, PYRO[2] + 0.4, 5, "#fff2c0", "#ff7a1e"); if (s) { boss(out, "pyromancer", PYRO, t, { sc: s, bay: 0.0001 }); out.spr.push({ id: "sinarO", cv: cvSinar("#ff9a4a"), x: PYRO[0], y: 1.8, z: PYRO[2] - 0.7, w: 6, h: 6, rot: t * 0.35, add: true, alpha: 0.4, order: 1.5 }); debu(out, t, 18, cvBara, "bara", [-0.6, 2.1, 0.3, 3.8, -0.6], 1.0, 0.22); }
    if (t < L + 0.05) main(out, cam, t, "cav", HERO_V, { ang: 0.12, expr: kejut(t, [[0, "smile"], [L, "shock"]]) });
  },
  37: (t, cam, out) => {
    const g = t > 149.3, P: V3 = [0.05, 0, 0.4], a = 146.18, b = 148.4; cahaya(out, P[0], 1.3, 0, 4.8, "#ff9a3a", 0.45 + 0.1 * Math.sin(t * 9), 1.5); out.spr.push({ id: "sinarO", cv: cvSinar("#ff9a4a"), x: P[0], y: 1.5, z: -0.5, w: 7, h: 7, rot: t * 0.3, add: true, alpha: 0.3, order: 1.4 });
    main(out, cam, t, "pyro", P, { naik: [nk(t, a - 0.08, 16, 148) + (t > b ? 9 * Math.sin(t * 8) : 0), nk(t, b - 0.05, 12, 136) - (t > b ? 9 * Math.sin(t * 8) * smooth((t - b) / 0.2) : 0)], ang: nk(t, a - 0.08, -0.08, 0.2), expr: kejut(t, [[0, "stern"], [a, "grin"], [149.3, "laugh"]]), hop: g ? 0.16 * Math.abs(Math.sin(t * 6)) : lompat(t, a - 0.04, 0.3, 0.3) + lompat(t, b - 0.04, 0.3, 0.2) });
    debu(out, t, 16, cvBara, "bara", [-1.8, 1.2, 0, 4, 0.2], 1.2, 0.22); if (g) for (let i = 0; i < 22; i++) { const u = ((t - 149.3) * 0.7 + hh(i, 1)) % 1, st = 149.3 + hh(i, 1) * 0.6; if (t > st) out.spr.push({ id: "koin", cv: cvKoin, x: -2.4 + 4.8 * hh(i, 2), y: 5.2 - 5.2 * u, z: -1.2 + 2.0 * hh(i, 3), w: 0.3 * Math.abs(Math.cos(t * 5 + i)) + 0.03, h: 0.3 }); }
  },
  38: (t, cam, out) => {
    const k = 157.18, s = t > k, ft = t >= 4662 / FPS, P: V3 = [0.1, 0, 0.2]; out.dyn.jam = lin([[152, 13], [154.7, 13.02], [155.6, 13.17]], t);
    if (!ft) { (["loo", "ap", "lr", "pyro"] as Kelas[]).forEach((n, i) => main(out, cam, t, n, TEAM[i], { balik: i > 1, expr: t > 153.3 ? (i === 1 ? "smile" : "grin") : "smile", naik: [nk(t, 153.34, 18, 146), 14], ang: nk(t, 153.34, i === 3 ? -0.05 : i ? -0.45 : -0.05, i === 3 ? 0.05 : i ? -0.12 : -0.15), hop: lompat(t, 153.34, 0.32, 0.35) + lompat(t, 154.8 + i * 0.1, 0.3, 0.25) })); return; }
    if (s) { const a = pop(t, k); cahaya(out, P[0], 1.3, -0.3, 6 * a, "#ff9a3a", 0.9, 1.5); out.spr.push({ id: "sinarO", cv: cvSinar("#ff9a4a"), x: P[0], y: 1.6, z: -0.8, w: 8 * a, h: 8 * a, rot: t * 0.5, add: true, alpha: 0.4, order: 1.4 }); debu(out, t, 18, cvBara, "bara", [-2, 1, 0, 4, 0], 1.6, 0.24); }
    main(out, cam, t, "pyro", P, { naik: [nk(t, k - 0.08, 16, 148), nk(t, k - 0.08, 10, 140)], ang: nk(t, k - 0.08, -0.08, 0.2), expr: kejut(t, [[0, "smile"], [156.5, "grin"], [k, "stern"], [157.7, "grin"]]), hop: lompat(t, k - 0.06, 0.32, 0.4) });
  },
  39: (t, cam, out) => {
    const k0 = 161.32; empat(out, t, [0, 0, 0, 0], t > 160.3 ? 1 : 0); BOSS4.forEach((b, i) => { const s = pop(t, 158.82 + i * 0.12), y = i < 2 ? 4.55 : b.p[1] + b.h + 0.42, z = b.p[2] + (i < 2 ? -0.4 : 0.5); label(out, ["Ezrajal", "Warden", "Engineer", "Tyndarius"][i], b.p[0] + 0.25, y, z, 0.62, "#ff4634", s); lencana(out, i + 1, b.p[0] - 1.12, y, z, 0.66 * s); });
    (["loo", "ap", "lr", "pyro"] as Kelas[]).forEach((n, i) => { const p: V3 = [-1.72 + i * 1.15, H4Y, H4Z + (i === 1 || i === 2 ? 0.4 : 0)], k = k0 + i * 0.06; main(out, cam, t, n, p, t < k ? { balik: i > 1, expr: kejut(t, [[0, "stern"], [159.7, "nervous"]]) } : { ...jatuh(t, k), balik: i > 1 }); if (t > k + 0.3) pusing(out, t + i, p[0], 1.62 + H4Y, p[2]); });
    if (t > k0) ledak(out, t, k0, 0, 0.9, H4Z + 0.7, 3.4, "#fff2a8", "#ff4a2a"); debu(out, t, 14, cvBara, "bara", [-3, 3, 0, 8, 0], 0.5, 0.14);
  },
  40: (t, cam, out) => { empat(out, t, [0, 0, 0, 0]); main(out, cam, t, "pyro", [0, H4Y, H4Z], { sj: null, expr: "grin", naik: [nk(t, 161.98, 16, 152), 24], look: 0, hop: lompat(t, 162.0, 0.3, 0.25) + lompat(t, 162.4, 0.3, 0.2) }); },
};
let IMGEL: (n: string) => HTMLImageElement = () => { throw new Error("aset belum dimuat"); };
export const pasangGambar = (f: (n: string) => HTMLImageElement) => { IMGEL = f; };

/** semua yang bergerak di shot `id` pada detik t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [], spr: [], bola: [], sinar: [], dyn: {} };
  findSun(cam, SUN); S[id]?.(t, cam, out); return out;
};
export { SHOTS };
