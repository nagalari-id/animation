// Alat panggung: tokoh kartu 2D di dunia 3D, senjata, boss, efek. Adegan tiap shot ada di adegan.ts.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, INK, SKINS, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts, Gear, Armor } from "./toon";
import KELAS from "./kelas.json";
import SENJATA from "./senjata.json";
import { FPS, V3, smooth, clamp01, lin, pop, easeOut } from "./gerak";
import { HERO_T, FROG, EZ, HERO_A, WD, HERO_W, HEAL_W, EN, HERO_S, DRONE_D, DRONE_A, TY, ORB_L, ORB_R, BOSS4, APO, PYRO, HERO_V, TEAM, REGU, BARIS, API4, NEV, GUL, H4Z, H4Y } from "./tempat";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { Spr, ASP } from "./sprites";
import { Dyn } from "./sets";

// ---------------- canvas pool ----------------
export type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
export const makeEntry = (w: number, h: number): Entry => {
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
export const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const BODY = (() => { const g = new THREE.PlaneGeometry(800 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
export const CARD = new THREE.PlaneGeometry(1, 1);
export const ROOTS = new Set<THREE.Object3D>();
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
export type Stage = { places: Place[]; fx: FxPlace[]; spr: Spr[]; bola: Bola[]; sinar: Sinar[]; dyn: Dyn; wajah?: [number, number, number, number][] };

export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const q = (v: number, n = 120) => Math.round(v * n) / n;
export const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [2400, 3000, 3.0] : d < 6.5 ? [1440, 1800, 1.8] : d < 16 ? [640, 800, 0.8] : d < 45 ? [320, 400, 0.4] : [200, 250, 0.25]; // kartu 800 x 1000 satuan: lengan yang terentang tidak terpotong tepi

// ---------------- light ----------------
export const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
export const tmp = new THREE.Vector3();
export const LNAME = "day" as const;
export const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
export const findSun = (cam: CamInfo, out: THREE.Vector3) => {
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
export const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
export const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: Math.abs(c) < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life ----------------
export const LEAD = 2 / FPS;
export const LID = [0.5, 1, 1, 0.5];
export const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
export const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
/** the expression in force at time t from a cue list [[time, expr], ...] (changes land LEAD before the word) */
export const cue = <T,>(t: number, list: [number, T][]): T => { let e = list[0][1]; for (const [ts, x] of list) if (t >= ts - LEAD) e = x; return e; };

export type Who = { i: number; o: Outfit; okey: string };
export const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = (who.i * 5 + 3) % 7 + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  const rg = who.o.ruang ?? 1; // helm tinggi: gambar diperkecil, kartunya diperbesar, ukuran di layar tetap
  return { key, x, y, z, scale: scale / rg, mirror, roll, draw: (p) => { p.g.translate(100, 0); if (rg !== 1) { p.g.translate(300, 975); p.g.scale(rg, rg); p.g.translate(-300, -975); } if (view.side) bodySide(p, who.o, s2); else bodyFront(p, who.o, f2); }, size: [w, h, k] };
};
export const front = { side: false, mirror: false };

export const CONTACT: { day: [number, number, number] } = { day: [0.2, 0.21, 0.33] };
export const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
export const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
export const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
export const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1, tail = true) => {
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
export const u_ = (k: Gear, x: number, y: number): [number, number] => [k.cx + x * k.u, k.hc + y * k.u];
/** rambut runcing gaya game: tepi atas bergerigi, poni menutup dahi */
export const rambut = (col: string, tua: string) => (p: Pen, k: Gear) => {
  const f = k.facing * 4, L = ([[-52, 14], [-66, 4], [-57, -8], [-76, -24], [-58, -34], [-70, -58], [-44, -56], [-42, -84], [-18, -66], [-2, -94], [14, -67], [40, -86], [42, -57], [68, -60], [57, -35], [76, -26], [57, -9], [66, 4], [52, 14],
    [46, -10], [38, -2], [30, -26], [17 + f, -9], [6 + f, -31], [-7 + f, -10], [-17, -30], [-28, -4], [-39, -24], [-46, -2]] as [number, number][]).map(([x, y]) => u_(k, x, y));
  p.shadedFill(L, col, tua, -0.7, 60 * k.u, 0.4); p.poly(L, null, 4.4 * k.u);
  for (const [a, b, c, d] of [[-34, -54, -30, -34], [-8, -66, -4, -42], [22, -62, 18, -40], [46, -44, 40, -26]]) p.stroke([u_(k, a, b), u_(k, c, d)], 2.4 * k.u, tua);
};
/** garis tertutup halus lewat titik-titik; titik bertanda 1 tetap runcing */
export type Tk = [number, number, 1?];
export const halus = (k: Gear, T: Tk[]): [number, number][] => {
  const n = T.length, O: [number, number][] = [], tg = (i: number, d: 0 | 1) => (T[i][2] ? 0 : ((T[(i + 1) % n][d] as number) - (T[(i + n - 1) % n][d] as number)) * 0.5);
  for (let i = 0; i < n; i++) { const a = T[i], j = (i + 1) % n, b = T[j]; for (let m = 0; m < 8; m++) { const h = m / 8, h2 = h * h, h3 = h2 * h, f = (d: 0 | 1) => (2 * h3 - 3 * h2 + 1) * a[d] + (h3 - 2 * h2 + h) * tg(i, d) + (3 * h2 - 2 * h3) * b[d] + (h3 - h2) * tg(j, d); O.push(u_(k, f(0), f(1))); } }
  return O;
};
export type Gaya = { depan: Tk[]; belakang?: Tk[]; helai: number[][]; helaiB?: number[][]; ikat?: [number, number, string] };
export const potongan = (col: string, tua: string, g: Gaya): Pick<Outfit, "kepala" | "belakang"> => {
  const cat = (p: Pen, k: Gear, T: Tk[], c: string, H: number[][] = []) => { const L = halus(k, T); p.shadedFill(L, c, tua, -0.7, 60 * k.u, 0.4); p.poly(L, null, 4.4 * k.u); for (const [a, b, c1, d, e, f] of H) p.stroke([u_(k, a, b), u_(k, c1, d), u_(k, e, f)], 2.4 * k.u, tua); };
  return { kepala: (p, k) => cat(p, k, g.depan, col, g.helai), belakang: g.belakang && ((p, k) => { cat(p, k, g.belakang!, col, g.helaiB); if (g.ikat) { const [x, y, c] = g.ikat; p.stroke([u_(k, x - 7, y - 5), u_(k, x + 7, y + 5)], 9 * k.u, c); } }) };
};
// Lord Of Order: panjang belah tengah, jatuh ke bahu
export const PANJANG: Gaya = {
  belakang: [[-30, -62], [-60, -40], [-70, 0], [-72, 40], [-80, 84], [-62, 78, 1], [-60, 98, 1], [-42, 76], [-20, 60], [20, 60], [42, 76], [60, 98, 1], [62, 78, 1], [80, 84], [72, 40], [70, 0], [60, -40], [30, -62]],
  helaiB: [[-66, 10, -66, 40, -70, 70], [66, 10, 66, 40, 70, 70]],
  depan: [[0, -66], [-30, -66], [-54, -44], [-63, -8], [-62, 26], [-54, 48, 1], [-50, 20], [-44, -6], [-24, -24], [0, -44, 1], [24, -24], [44, -6], [50, 20], [54, 48, 1], [62, 26], [63, -8], [54, -44], [30, -66]],
  helai: [[-10, -56, -34, -42, -52, -12], [10, -56, 34, -42, 52, -12], [-24, -58, -46, -38, -57, 2], [24, -58, 46, -38, 57, 2]],
};
// ArchPaladin: pendek rapi, disisir naik ke samping
export const KLIMIS: Gaya = {
  depan: [[-51, 12, 1], [-58, -10], [-54, -34], [-40, -54], [-14, -70], [20, -80], [50, -74], [66, -56, 1], [58, -50], [56, -30], [56, -8], [51, 12, 1], [45, -12], [38, -30], [14, -30], [-14, -26], [-34, -20], [-45, -8]],
  helai: [[-36, -34, -8, -52, 34, -62], [-24, -30, 6, -42, 46, -50], [-44, -34, -26, -52, 0, -62]],
};
// Legion Revenant: poni miring menutup sebelah mata, kuncir panjang di belakang
export const PONI: Gaya = {
  belakang: [[-34, -40], [-62, -44], [-88, -20], [-96, 24], [-88, 70], [-96, 104, 1], [-72, 82], [-62, 44], [-58, 10], [-40, -8]],
  helaiB: [[-66, -28, -82, 6, -80, 60], [-54, -16, -70, 14, -72, 50]], ikat: [-56, -30, "#4fb4ff"],
  depan: [[-52, 14, 1], [-60, -12], [-54, -42], [-28, -66], [6, -74], [36, -64], [56, -40], [62, -8], [58, 16], [50, 34, 1], [44, 18], [26, 11, 1], [18, -2], [-2, -12, 1], [-8, -16], [-30, -16, 1], [-38, -18], [-46, -4]],
  helai: [[-22, -52, 10, -34, 34, 10], [-4, -60, 30, -40, 48, 8], [-38, -46, -20, -34, 4, -18]],
};
// Chaos Avenger: disisir ke belakang, diikat tinggi seperti samurai
export const SAMURAI: Gaya = {
  belakang: [[2, -64], [-14, -92], [-46, -108], [-84, -96], [-108, -62], [-116, -18, 1], [-96, -46], [-92, -6, 1], [-76, -48], [-66, -24, 1], [-56, -58], [-30, -62]],
  helaiB: [[-14, -76, -54, -92, -92, -58], [-20, -68, -56, -74, -78, -40]], ikat: [-6, -72, "#e2281c"],
  depan: [[-52, 18, 1], [-61, -10], [-54, -42], [-30, -64], [0, -72], [30, -64], [54, -42], [61, -10], [52, 18, 1], [47, -10], [40, -30], [30, -14, 1], [22, -36], [6, -20, 1], [0, -40], [-14, -18, 1], [-22, -38], [-38, -24], [-46, -6]],
  helai: [[-44, -22, -34, -48, -10, -62], [44, -26, 30, -48, 4, -62], [-18, -34, -10, -52, 0, -64]],
};
// armor asli dari AQW Wiki (Warrior untuk hero di awal, lalu Lord Of Order, ArchPaladin (0 AC), Legion Revenant, Infernal Flame Pyromancer), dipasang ke stickman
export const armor = (n: keyof typeof KELAS, pundak: number[][], kain: boolean, celana?: [string, number]): Armor => ({ ...(KELAS[n] as unknown as Omit<Armor, "gambar" | "pundak">), pundak, kain, celana, gambar: (b) => IMGEL(`kelas/${n}_${b}`) });
export const kelasOutfit = (a: Armor, skin: string, r: Outfit["kepala"] | Pick<Outfit, "kepala" | "belakang">): Outfit => ({ jacket: "#444", pants: "#444", boots: "#444", skin, ...(typeof r === "function" ? { kepala: r } : r), armor: a });
export const HERO = kelasOutfit(armor("warrior", [[107, 9], [92, 62], [113, 57], [128, 69], [146, 110], [144, 154], [113, 164], [60, 169], [45, 152], [27, 158], [25, 128], [36, 80], [62, 66], [76, 40]], false), SKINS[0], rambut("#dfe4ee", "#97a1b8"));
export const LOO = kelasOutfit(armor("loo", [[30, 230], [60, 100], [95, 0], [180, 70], [200, 150], [176, 196], [146, 210], [110, 212], [75, 214]], true), SKINS[0], potongan("#f3dc9a", "#c79f52", PANJANG));
export const AP = kelasOutfit(armor("ap", [[0, 190], [0, 0], [150, 0], [150, 90], [141, 166], [118, 166], [104, 171], [100, 188]], false), SKINS[1], potongan("#7a4a2c", "#4a2a18", KLIMIS));
export const LR = kelasOutfit(armor("lr", [[50, 178], [60, 60], [184, 60], [172, 120], [176, 150], [158, 164], [146, 157], [122, 160], [96, 164]], true, ["#12141f", 54]), "#e6cdb6", potongan("#3d4a78", "#1b2140", PONI));
export const PYROMAN = kelasOutfit(armor("pyro", [[100, 214], [100, 60], [250, 60], [275, 120], [262, 200], [250, 246], [218, 274], [196, 236], [180, 216], [150, 200], [122, 217]], true, ["#4d1212", 84]), SKINS[0], rambut("#dfe4ee", "#97a1b8"));

export const VHL = kelasOutfit(armor("vhl", [[20, 40], [130, 50], [124, 100], [103, 118], [107, 150], [130, 196], [132, 228], [112, 262], [92, 249], [64, 256], [34, 258], [26, 225]], true), SKINS[0], rambut("#4a3f4c", "#1e1822"));
export const CAV = kelasOutfit(armor("cav", [[36, 40], [75, 40], [92, 92], [106, 58], [126, 84], [129, 110], [112, 150], [112, 178], [60, 190], [28, 176], [42, 120]], true), SKINS[0], potongan("#a98be0", "#5a3f9c", SAMURAI));

// ---------------- lukisan efek ----------------
export type G2 = CanvasRenderingContext2D;
export const PUTIH = "#dfe3ee"; // putih penuh terkena bloom dan jadi kabur
export const teks = (s: string, col: string, px = 150, stroke = "#1d1016"): Spr["cv"] => {
  const w = Math.ceil(px * (0.62 * s.length + 0.8)), h = Math.ceil(px * 1.5);
  return [w, h, (_p, g) => { g.font = `400 ${px}px Lilita`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = stroke; g.lineWidth = px * 0.3; g.strokeText(s, w / 2, h / 2); g.fillStyle = col; g.fillText(s, w / 2, h / 2); }];
};
export const lembut = (g: G2, x: number, y: number, r: number, s: [number, string][]) => { const k = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([a, c]) => k.addColorStop(a, c)); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
export const cvCahaya = (c: string): Spr["cv"] => [256, 256, (_p, g) => lembut(g, 128, 128, 128, Array.from({ length: 17 }, (_, i): [number, string] => [i / 16, c + Math.round(255 * Math.pow(1 - i / 16, 1.7) * (1 - i / 16 * 0.2)).toString(16).padStart(2, "0")]))];
export const cvSabet = (c1: string, c2: string): Spr["cv"] => [512, 512, (_p, g) => { // sabit: busur luar dikurangi lingkaran yang digeser
  const m = -0.8, h = 1.42; for (const [d, c, R, a] of [[0.5, c1, 240, 0.85], [0.3, c2, 232, 1], [0.13, "#ffffff", 226, 1]] as const) {
    const cx = 256 - d * R * Math.cos(m), cy = 256 - d * R * Math.sin(m), r2 = Math.hypot(R * Math.cos(h) + d * R, R * Math.sin(h)), h2 = Math.atan2(R * Math.sin(h), R * Math.cos(h) + d * R);
    g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(256, 256, R, m - h, m + h); g.arc(cx, cy, r2, m + h2, m - h2, true); g.closePath(); g.fill(); } }];
export const cvLedak = (c1: string, c2: string): Spr["cv"] => [512, 512, (p, g) => { lembut(g, 256, 256, 256, [[0, c1 + "ff"], [0.35, c2 + "99"], [0.6, c2 + "3c"], [0.82, c2 + "10"], [1, c2 + "00"]]); for (const [n, r, c] of [[14, 236, c2], [14, 178, c1], [10, 108, "#ffffff"]] as const) { const q: [number, number][] = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + n, d = i % 2 ? r * 0.55 : r * (0.8 + 0.2 * hh(i, n)); q.push([256 + d * Math.cos(a), 256 + d * Math.sin(a)]); } p.poly(q, c, 0); } }];
export const cvCincin = (c: string): Spr["cv"] => [512, 512, (_p, g) => { for (const [r, w, a] of [[236, 26, 1], [205, 10, 0.7], [176, 5, 0.5]]) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } }];
/** cincin rune tipis armor Lord Of Order */
export const cvCincin2: Spr["cv"] = [256, 256, (_p, g) => { g.strokeStyle = "#ffe9bd"; for (const [r, w] of [[122, 4], [98, 3]]) { g.lineWidth = w; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } g.lineWidth = 5; for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, b = a + (i % 3 ? 0.09 : -0.06); g.beginPath(); g.moveTo(128 + 103 * Math.cos(a), 128 + 103 * Math.sin(a)); g.lineTo(128 + 116 * Math.cos(b), 128 + 116 * Math.sin(b)); g.stroke(); } }];
export const cvRune = (c: string): Spr["cv"] => [512, 512, (_p, g) => { g.strokeStyle = c; g.translate(256, 256); for (const [r, w] of [[244, 7], [206, 4], [120, 5]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.lineWidth = 6; for (const o of [0, Math.PI / 3]) { g.beginPath(); for (let i = 0; i < 4; i++) { const a = o + (i * 2 * Math.PI) / 3; if (i) g.lineTo(204 * Math.cos(a), 204 * Math.sin(a)); else g.moveTo(204 * Math.cos(a), 204 * Math.sin(a)); } g.stroke(); } for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; g.beginPath(); g.moveTo(212 * Math.cos(a), 212 * Math.sin(a)); g.lineTo(236 * Math.cos(a), 236 * Math.sin(a)); g.stroke(); } }];
export const cvSinar = (c: string): Spr["cv"] => [512, 512, (_p, g) => { g.translate(256, 256); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, w = 0.05 + 0.06 * hh(i, 4), L = 200 + 56 * hh(i, 8), k = g.createLinearGradient(0, 0, L * Math.cos(a), L * Math.sin(a)); k.addColorStop(0, c + "dd"); k.addColorStop(1, c + "00"); g.fillStyle = k; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * Math.cos(a - w), L * Math.sin(a - w)); g.lineTo(L * Math.cos(a + w), L * Math.sin(a + w)); g.fill(); } }];
/** tanda tambah: hijau = heal, biru = mana */
export const cvPlus = (c: string): Spr["cv"] => [128, 128, (p) => p.poly([[48, 14], [80, 14], [80, 48], [114, 48], [114, 80], [80, 80], [80, 114], [48, 114], [48, 80], [14, 80], [14, 48], [48, 48]], c, 9)];
export const cvTambah = cvPlus("#5dea8f");
export const cvKoin: Spr["cv"] = [128, 128, (p) => { p.ell(64, 64, 54, 54, "#f5c33b", 8); p.ell(64, 64, 38, 38, "#ffe07a", 5); p.poly([[64, 38], [72, 56], [90, 58], [76, 70], [80, 88], [64, 78], [48, 88], [52, 70], [38, 58], [56, 56]], "#e0a324", 0); }];
export const cvBohlam: Spr["cv"] = [256, 300, (p, g) => { lembut(g, 128, 120, 128, [[0, "#fff3a8ff"], [0.5, "#ffe05a66"], [1, "#ffe05a00"]]); p.ell(128, 116, 62, 62, "#ffe35a", 9); p.poly([[100, 168], [156, 168], [152, 214], [104, 214]], "#c9ccd2", 8); p.stroke([[104, 184], [152, 184]], 5); p.stroke([[104, 200], [152, 200]], 5); p.stroke([[108, 118], [120, 138], [128, 112], [136, 138], [148, 118]], 6, "#a8641e"); }];
export const cvBintang: Spr["cv"] = [128, 128, (p) => { const q: [number, number][] = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 24 : 56, a = (k * 36 - 90) * Math.PI / 180; q.push([64 + r * Math.cos(a), 64 + r * Math.sin(a)]); } p.poly(q, "#ffd84a", 8); }];
export const cvAsap: Spr["cv"] = [256, 256, (p) => { for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; p.ell(128 + 58 * Math.cos(a), 132 + 48 * Math.sin(a), 48, 42, "#f3ece4", 0); } p.ell(128, 128, 70, 60, "#ffffff", 0); }];
export const cvBara: Spr["cv"] = [64, 64, (_p, g) => lembut(g, 32, 32, 32, [[0, "#fff2b0ff"], [0.35, "#ffa02aee"], [1, "#ff4a0a00"]])];
export const nomor = (n: number, c: string): Spr["cv"] => [220, 220, (p, g) => { p.ell(110, 110, 92, 92, c, 14); g.font = "400 140px Lilita"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.lineJoin = "round"; g.strokeStyle = INK; g.strokeText(String(n), 110, 118); g.fillStyle = PUTIH; g.fillText(String(n), 110, 118); }];
/** medali insignia: potongan gambar boss di dalam bingkai emas */
export const medali = (img: HTMLImageElement, sx: number, sy: number, s: number, dasar: string): Spr["cv"] => [400, 400, (p, g) => {
  const q: [number, number][] = []; for (let i = 0; i < 32; i++) { const a = (i / 32) * 6.283, r = i % 2 ? 176 : 192; q.push([200 + r * Math.cos(a), 200 + r * Math.sin(a)]); }
  p.poly(q, "#e2b03c", 12); p.ell(200, 200, 160, 160, "#fbe08a", 6); g.save(); g.beginPath(); g.arc(200, 200, 146, 0, 7); g.clip(); g.fillStyle = dasar; g.fillRect(0, 0, 400, 400); g.drawImage(img, sx, sy, s, s, 54, 54, 292, 292); g.restore(); p.ell(200, 200, 146, 146, null, 9);
}];
// ---------------- pembantu panggung ----------------
export type Senjata = string | null;
// senjata asli dari AQW Wiki (scripts/potong_senjata.py), tegak dengan ujung di atas; h = panjang di dunia, titik pegang dari senjata.json
export const sen = (n: keyof typeof SENJATA, h: number) => ({ img: `senjata/${n}`, w: h * SENJATA[n].asp, h, px: SENJATA[n].px, py: SENJATA[n].py, rot: 0 });
export const SJ: Record<string, { img: string; w: number; h: number; px: number; py: number; rot: number }> = {
  pedang: sen("default_sword", 1.62), suci: sen("blod_axe", 1.5), gelap: sen("loyal_blade", 1.95), tertib: sen("loo_polearm", 2.5), iblis: sen("overfiend", 2.25), kacau: sen("cav_greatsword", 2.35),
  apo: { img: "apotheosis", w: 1.95, h: 1.95 / 1.62, px: 0.2562, py: 0.6929, rot: 1.85 }, // gambar aslinya mendatar, ujung di kanan-bawah
};
export const hcv = document.createElement("canvas"); hcv.width = hcv.height = 4;
export const hpen = new Pen(hcv.getContext("2d")!);
/** ayunan senjata: 0 = diangkat ke belakang, 1 = selesai menebas; diam (siaga) di 1.2 */
export const SIAP = 1.2;
export const lengan = (k: number) => (k <= 1 ? 138 + 140 * k : 278 + 30 * ((k - 1) / 0.2)), arah = (k: number) => (k <= 1 ? -0.75 + 2.5 * k : 1.75 - 1.2 * ((k - 1) / 0.2));
/** sikap lengan hero berarmor: [lengan depan, lengan belakang] dalam derajat */
export const GAYA: Partial<Record<NonNullable<FrontOpts["arms"]>, [number, number]>> = { up: [158, 150], shrug: [52, 46], fist: [152, 18], cheer: [150, 146] };
export const tebas = (t: number, hits: number[], diam = SIAP) => {
  let k = diam;
  for (const h of hits) { const d = t - h; if (d > -0.34 && d < 0.5) k = d < -0.1 ? diam * (1 - smooth((d + 0.34) / 0.2)) : d < 0.02 ? smooth((d + 0.1) / 0.12) : d < 0.16 ? 1 : 1 + (diam - 1) * smooth((d - 0.16) / 0.3); }
  return Math.round(k * 30) / 30;
};
/** cincin rune yang melayang di bahu armor Lord Of Order */
export const cincinLoo = (out: Stage, t: number, x: number, y: number, z: number, a = 1) => { for (const [dx, dy, r0] of [[-0.36, 1.42, 0.35], [0.33, 1.4, -0.35]] as const) for (const [w, e] of [[0.42, 0], [0.3, 1]] as const) out.spr.push({ id: "runeLoo", cv: cvCincin2, x: x + dx + Math.sign(dx) * 0.07 * e, y: y + dy + 0.02 * Math.sin(t * 2 + e), z: z + 0.14, w: w * (0.62 + 0.1 * Math.sin(t * 1.7 + e)), h: w, rot: r0 + 0.15 * Math.sin(t * 1.3 + e), add: true, alpha: 0.45 + 0.35 * a, order: 6 }); };
export type HO = { o?: Outfit; ok?: string; expr?: Expr; arms?: FrontOpts["arms"]; k?: number; sj?: Senjata; mode?: FrontOpts["mode"]; phase?: number; tilt?: number; headTilt?: number; facing?: -1 | 0 | 1; look?: number; hop?: number; naik?: [number, number]; sc?: number; i?: number; wave?: number; ang?: number; tangan?: 0 | 1; angin?: number; noBlob?: boolean; balik?: boolean };
/** satu tokoh + bayangan + senjata yang menempel di tangannya */
export const orang = (out: Stage, cam: CamInfo, t: number, pos: V3, h: HO = {}) => {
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
    const srg = sj === "gauntlet", dk = srg ? 0.14 : arm ? 0.04 : -0.07;
    const ang = h.ang ?? (ayun ? arah(h.k!) : -1.85);
    out.spr.push({ id: "sj" + sj, img: W.img, x: pos[0] + nz * dx + nx * dk, y: y + dy, z: pos[2] - nx * dx + nz * dk, yaw, w: W.w * sc, h: W.h * sc, px: W.px, py: W.py, rot: srg ? s1 * (Math.PI - (fo.naik![0] * Math.PI) / 180) : s1 * (W.rot - ang), mirror: h.balik, order: 4 });
  }
};
export type BO = { sc?: number; a?: number; flash?: [number, number, number, number]; tint?: [number, number, number]; dx?: number; dy?: number; rot?: number; amp?: number; bay?: number };
/** yang berdiri di tanah (tidak melayang naik-turun) */
export const NAPAK = new Set(["tyndarius", "pyromancer", "frogzard"]);
export const BH: Record<string, [number, number, number, number]> = { frogzard: [1.5, 0, 0.5, 0.01], ezrajal: [6.1, 1, 0.45, 0.02], warden: [5.4, 2, 0.5, 0.1], engineer: [6.0, 3, 0.45, 0.02], tyndarius: [9.0, 4, 0.5, 0.03], orb: [2.1, 4, 0.5, 0.45], pyromancer: [2.75, 0, 0.45, 0.02] };
/** boss dari gambar game: mengapung/bernapas, sayap mengepak, bisa kilat saat kena pukul */
export const boss = (out: Stage, n: string, p: V3, t: number, o: BO = {}, h0?: number) => {
  const [H, wp, px, py] = BH[n], sc = o.sc ?? 1, h = (h0 ?? H) * sc, melayang = NAPAK.has(n) ? 0 : 0.13 * Math.sin(t * 1.9 + p[0]);
  out.spr.push({ id: n, img: n, x: p[0] + (o.dx ?? 0), y: p[1] + melayang + (o.dy ?? 0), z: p[2], w: h * ASP[n], h, px, py, rot: o.rot ?? 0, warp: wp, amp: o.amp ?? 1, t, alpha: o.a, flash: o.flash, tint: o.tint });
  if (o.bay !== 0 && n !== "orb") out.fx.push({ key: `blob|contact|${hexOf(CONTACT.day, 0.8)}`, cw: 128, ch: 128, draw: (q2) => fxContact(q2, hexOf(CONTACT.day, 0.8)), x: p[0], y: (o.bay ?? 0) + 0.02, z: p[2], w: h * 0.62, h: h * 0.24, flat: true });
};
/** angka damage gaya game: melompat naik lalu memudar */
export const angka = (out: Stage, t: number, t0: number, s: string, x: number, y: number, z: number, col = "#ffffff", h = 0.62, dur = 0.9, naik = 0.65) => {
  if (col === "#ffffff") col = PUTIH;
  const u = (t - t0) / dur; if (u < 0 || u > 1) return;
  const cv = teks(s, col), sc = pop(t, t0, 0.22); out.spr.push({ id: `tx|${s}|${col}`, cv, x, y: y + naik * easeOut(u), z, w: h * (cv![0] / cv![1]) * sc, h: h * sc, alpha: 1 - smooth((u - 0.65) / 0.35), front: true });
};
export const ledak = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s = 2, c1 = "#fff2a8", c2 = "#ff9a2a") => {
  const u = (t - t0) / 0.45; if (u < 0 || u > 1) return; const e = easeOut(u);
  out.spr.push({ id: `led|${c1}${c2}`, cv: cvLedak(c1, c2), x, y, z, w: s * (0.35 + 0.9 * e), h: s * (0.35 + 0.9 * e), rot: u * 0.5 + x, alpha: 1 - smooth((u - 0.35) / 0.65), front: true, order: 19 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + x, d = s * 0.75 * e * (0.6 + 0.5 * hh(i, 5)); out.spr.push({ id: "bara", cv: cvBara, x: x + d * Math.cos(a), y: y + d * Math.sin(a) - 0.7 * u * u, z, w: 0.34 * (1 - u) + 0.05, h: 0.34 * (1 - u) + 0.05, add: true, glow: 1.3, front: true }); }
};
export const sabet = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s = 2, rot = 0, c1 = "#ffd24a", c2 = "#fff3b8", mir = false) => {
  const u = (t - t0 + 0.05) / 0.24; if (u < 0 || u > 1) return;
  out.spr.push({ id: `sab|${c1}${c2}`, cv: cvSabet(c1, c2), x, y, z, w: s * (0.8 + 0.35 * u), h: s * (0.8 + 0.35 * u), rot: rot + (0.9 - 1.5 * easeOut(u)) * (mir ? -1 : 1), mirror: mir, alpha: 1 - smooth((u - 0.5) / 0.5), front: true, order: 18 });
};
export const cahaya = (out: Stage, x: number, y: number, z: number, s: number, c: string, a = 1, o = 2) => out.spr.push({ id: "ch|" + c, cv: cvCahaya(c), x, y, z, w: s, h: s, add: true, alpha: a, order: o });
export const pusing = (out: Stage, t: number, x: number, y: number, z: number) => { for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.571; out.spr.push({ id: "bint", cv: cvBintang, x: x + 0.44 * Math.cos(a), y: y + 0.09 * Math.sin(a), z: z + 0.12 + 0.02 * Math.sin(a), w: 0.2, h: 0.2, front: true }); } };
export const label = (out: Stage, s: string, x: number, y: number, z: number, h = 0.42, col = "#ff4634", a = 1) => { const cv = teks(s, col, 110, "#1d0a0c"); out.spr.push({ id: `tx|${s}|${col}|L`, cv, x, y, z, w: h * (cv![0] / cv![1]) * a, h: h * a, alpha: clamp01(a), front: true }); };
export const lencana = (out: Stage, n: number, x: number, y: number, z: number, s: number, c = "#d8322c") => out.spr.push({ id: `no${n}${c}`, cv: nomor(n, c), x, y, z, w: s, h: s, front: true, order: 21 });
export const kena = (t: number, hits: number[]): [number, number, number, number] => { let a = 0; for (const h of hits) if (t >= h && t < h + 0.16) a = Math.max(a, 0.42 * (1 - (t - h) / 0.16)); return [1, 1, 1, a]; };
export const guncang = (t: number, hits: number[], k = 0.12) => { let a = 0; for (const h of hits) if (t >= h && t < h + 0.4) a += k * Math.sin((t - h) * 60) * (1 - (t - h) / 0.4); return a; };
/** kubah pelindung + lingkaran sihir di lantai */
export const kubah = (out: Stage, t: number, x: number, y: number, z: number, rx: number, ry: number, c: [number, number, number], hex: string, a: number, lantai = 0) => {
  if (a <= 0.01) return; out.bola.push({ x, y, z, rx: rx * (1 + 0.02 * Math.sin(t * 9)), ry: ry * (1 + 0.02 * Math.sin(t * 9)), col: c, a });
  out.spr.push({ id: "rune" + hex, cv: cvRune(hex), x, y: lantai + 0.06, z, w: rx * 2.5, h: rx * 2.5, flat: true, rot: t * 0.9, add: true, alpha: a, glow: 1.4, order: 2 });
};
/** Frogzard (monster pertama di Battleon Town) sebagai sasaran latihan; mati = detik ia terpental */
export const kodok = (out: Stage, t: number, p: V3, hits: number[] = [], mati = 1e9) => {
  let d = 0; for (const h of hits) if (t > h) d += Math.exp(-6 * (t - h)) * Math.cos(9 * (t - h)); const u = (t - mati) / 0.55, x = p[0] + 0.16 * d;
  if (u < 0) { boss(out, "frogzard", [x, p[1], p[2]], t, { flash: kena(t, hits), rot: -0.13 * d + 0.02 * Math.sin(t * 5), sc: 1 + 0.015 * Math.sin(t * 6), dy: 0.05 * Math.abs(Math.sin(t * 3.2)) }); label(out, "Frogzard", p[0] + 0.05, 1.72, p[2] + 0.1, 0.27); }
  else if (u < 1) { boss(out, "frogzard", [p[0] + 2.6 * u, p[1] + 3.4 * u - 1.6 * u * u + 0.2, p[2] - 1.6 * u], t, { rot: -5 * u, sc: 1 - 0.55 * u, bay: 0, flash: [1, 1, 1, 0.6 * (1 - u)] }); for (let k = 0; k < 6; k++) { const a = k * 1.05; out.spr.push({ id: "asap", cv: cvAsap, x: p[0] + (0.35 + 0.7 * u) * Math.cos(a), y: 0.35 + 0.6 * Math.abs(Math.sin(a)), z: p[2] + 0.2, w: 0.9 * (1 - 0.4 * u), h: 0.8 * (1 - 0.4 * u), alpha: 0.85 * (1 - u) }); } }
};
export const empat = (out: Stage, t: number, muncul: number[], marah = 0) => {
  BOSS4.forEach((b, i) => { const s = pop(t, muncul[i], 0.32); if (s <= 0) return; boss(out, b.n, b.p, t + i, { sc: s, bay: 0.0 + b.p[1] - 0.12, dx: marah * 0.05 * Math.sin(t * 31 + i * 2) }, b.h);
    cahaya(out, b.p[0], b.p[1] + b.h * 0.5, b.p[2] - 0.4, b.h * 1.5, ["#ffe9a8", "#c9a2ff", "#9fd4ff", "#ff7a2a"][i], 0.4 * s);
    const u = (t - muncul[i]) / 0.5; if (u > 0 && u < 1) for (let k = 0; k < 5; k++) { const a = k * 1.26; out.spr.push({ id: "asap", cv: cvAsap, x: b.p[0] + (0.7 + u) * Math.cos(a), y: b.p[1] + 0.3 + 0.5 * Math.abs(Math.sin(a)), z: b.p[2] + 0.5, w: 1.1 * (1 - 0.3 * u), h: 1.0 * (1 - 0.3 * u), alpha: 0.8 * (1 - u) }); } });
};
export const debu = (out: Stage, t: number, n: number, c: Spr["cv"], id: string, box: [number, number, number, number, number], v: number, s: number, add = true) => { for (let i = 0; i < n; i++) { const [x0, x1, y0, y1, z] = box, H = y1 - y0, y = y0 + ((hh(i, 2) * H + t * v * (0.6 + 0.8 * hh(i, 3))) % H + H) % H; out.spr.push({ id, cv: c, x: x0 + (x1 - x0) * hh(i, 1) + 0.25 * Math.sin(t * 1.6 + i), y, z: z + 3 * (hh(i, 6) - 0.5), w: s * (0.5 + hh(i, 4)), h: s * (0.5 + hh(i, 4)), add, alpha: Math.sin(Math.PI * clamp01((y - y0) / H)), rot: i, order: 7 }); } };
export const lompat = (t: number, t0: number, d: number, h: number) => { const u = (t - t0) / d; return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; };
/** sudut lengan armor: bergerak dari a ke b mulai t0 */
export const nk = (t: number, t0: number, a: number, b: number, d = 0.16) => a + (b - a) * smooth((t - t0) / d);
export const kejut = (t: number, c: [number, Expr][]) => cue<Expr>(t, c);

// ---------------- regu + taunt ----------------
export type Kelas = string; // bawaan: hero vhl cav loo ap lr pyro ds; tambah dengan daftarKelas() di adegan.ts
/** outfit, kunci, senjata khas, nomor tokoh, sikap diam */
export const CL: Record<Kelas, [Outfit, string, Senjata, number, HO]> = {
  hero: [HERO, "hero", "pedang", 1, {}], vhl: [VHL, "vhl", "iblis", 1, { ang: -0.5, naik: [22, 12] }], cav: [CAV, "cav", "kacau", 1, { ang: -0.5, naik: [22, 12] }],
  loo: [LOO, "loo", "tertib", 7, { ang: -0.05, naik: [18, 12] }], ap: [AP, "ap", "suci", 22, { ang: -0.45, naik: [18, 10] }], lr: [LR, "lr", "gelap", 23, { ang: -0.45, naik: [18, 10] }], pyro: [PYROMAN, "pyro", "apo", 1, { ang: -0.5, naik: [16, 12] }],
};
/** class baru (armornya sudah dipotong dengan scripts/gambar.py). Dipanggil sekali di atas adegan.ts */
export const daftarKelas = (n: Kelas, d: { armor: keyof typeof KELAS; pundak: number[][]; kain?: boolean; celana?: [string, number]; kulit?: string; rambut: Outfit["kepala"] | Pick<Outfit, "kepala" | "belakang">; senjata: Senjata; nomor?: number; sikap?: HO }) => {
  CL[n] = [kelasOutfit(armor(d.armor, d.pundak, d.kain ?? false, d.celana), d.kulit ?? SKINS[0], d.rambut), n, d.senjata, d.nomor ?? 1, d.sikap ?? { ang: -0.45, naik: [18, 11] }];
};
/** senjata baru: ukuran dalam meter, titik pegang dari senjata.json, rot = kemiringan gambar */
export const daftarSenjata = (n: string, gambar: keyof typeof SENJATA, tinggi: number, rot = 0) => { const m = SENJATA[gambar]; SJ[n] = { img: `senjata/${gambar}`, w: tinggi * m.asp, h: tinggi, px: m.px, py: m.py, rot }; };
/** boss/monster baru: tinggi (meter), warp = gerak (0 diam, 1 sayap, 2 kabut, 3 mesin, 4 api), px py = titik tumpu di gambar */
export const daftarBoss = (n: string, tinggi: number, warp = 0, px = 0.5, py = 0.02, diam = false) => { BH[n] = [tinggi, warp, px, py]; if (diam) NAPAK.add(n); };
daftarKelas("ds", { armor: "dragonslayer", senjata: "pedang", kulit: SKINS[1], rambut: potongan("#a8452c", "#6a2416", KLIMIS), nomor: 9,
  pundak: [[140, 47], [109, 47], [121, 58], [81, 75], [72, 86], [34, 87], [54, 100], [19, 105], [47, 118], [20, 137], [34, 136], [33, 146], [48, 140], [42, 160], [60, 163], [68, 160], [83, 178], [118, 150], [136, 128], [144, 112], [143, 84]] });
export const main = (out: Stage, cam: CamInfo, t: number, n: Kelas, p: V3, h: HO = {}) => {
  const [o, ok, sj, i, d] = CL[n]; orang(out, cam, t, p, { o, ok, i, sj, facing: 1, ...(h.k === undefined && !h.arms ? d : {}), ...h });
  if (h.mode !== "sit" && h.mode !== "fall") (out.wajah ??= []).push([p[0], p[1] + (h.hop ?? 0) + (n === "vhl" || n === "cav" ? 1.93 : n === "hero" ? 1.7 : 1.82) * (h.sc ?? 1), p[2], 0.42 * (h.sc ?? 1)]);
  if (n === "loo" && h.mode !== "sit" && h.mode !== "fall") cincinLoo(out, t, p[0], p[1] + (h.hop ?? 0), p[2], 0.4);
};
/** gulungan Scroll of Enrage: lambangnya diambil dari gambar item di AQW Wiki */
export const cvGulung = (): Spr["cv"] => [420, 440, (p, g) => {
  p.poly([[62, 60], [358, 60], [350, 220], [358, 380], [62, 380], [70, 220]], "#e8dcc4", 10); g.save(); g.beginPath(); g.rect(74, 66, 272, 308); g.clip(); g.drawImage(IMGEL("enrage"), 76, 86, 268, 268 * 254 / 277); g.restore();
  for (const y of [46, 394]) { p.poly([[40, y - 24], [380, y - 24], [380, y + 24], [40, y + 24]], "#c9b48c", 10); p.ell(40, y, 20, 26, "#8a4a2a", 9); p.ell(380, y, 20, 26, "#8a4a2a", 9); }
}];
export const gulungan = (out: Stage, x: number, y: number, z: number, h: number, rot = 0, a = 1) => { if (h > 0.01) out.spr.push({ id: "gulung", cv: cvGulung(), x, y, z, w: h * 0.955, h, rot, alpha: a, front: true, order: 17 }); };
/** tanda bidik merah di atas kepala orang yang sedang memegang taunt */
export const cvBidik: Spr["cv"] = [256, 256, (_p, g) => { for (const [w, c] of [[46, INK], [26, "#ff3426"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.arc(128, 128, 74, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(128 + 50 * Math.cos(a), 128 + 50 * Math.sin(a)); g.lineTo(128 + 100 * Math.cos(a), 128 + 100 * Math.sin(a)); g.stroke(); } } g.fillStyle = "#ff3426"; g.beginPath(); g.arc(128, 128, 13, 0, 7); g.fill(); }];
export const bidik = (out: Stage, t: number, x: number, y: number, z: number, s = 1) => { if (s > 0.01) out.spr.push({ id: "bidik", cv: cvBidik, x, y: y + 0.03 * Math.sin(t * 6), z, w: 0.62 * s, h: 0.62 * s, rot: 0.25 * Math.sin(t * 2.4), front: true, order: 20 }); };
export const cvTinta: Spr["cv"] = [200, 260, (p, g) => { p.poly([[78, 26], [122, 26], [122, 82], [168, 126], [168, 226], [152, 242], [48, 242], [32, 226], [32, 126], [78, 82]], "#3a2a5e", 10); g.save(); g.beginPath(); g.rect(40, 146, 120, 88); g.clip(); g.fillStyle = "#ffc93a"; g.fillRect(40, 146, 120, 88); g.fillStyle = "#fff0a8"; g.fillRect(40, 146, 120, 14); g.restore(); p.poly([[70, 12], [130, 12], [130, 40], [70, 40]], "#8a5a2c", 9); p.stroke([[58, 136], [58, 214]], 9, "#ffffff"); }];
export const cvNaik: Spr["cv"] = [128, 128, (p) => p.poly([[64, 12], [112, 62], [82, 62], [82, 116], [46, 116], [46, 62], [16, 62]], "#ffd34a", 9)];
/** partikel kecil naik di sekitar satu orang: buff (panah), heal (tambah) */
export const naikan = (out: Stage, t: number, x: number, z: number, a: number, cv: Spr["cv"], id: string, n = 8, y0 = 0) => { if (a > 0.02) for (let i = 0; i < n; i++) { const u = (t * 0.9 + hh(i, 1)) % 1; out.spr.push({ id, cv, x: x + 1.35 * (hh(i, 2) - 0.5), y: y0 + 0.3 + 2.0 * u, z: z + 0.4 * (hh(i, 3) - 0.3), w: 0.26, h: 0.26, alpha: a * Math.sin(u * Math.PI), front: true }); } };
/** satu orang membaca Scroll of Enrage: gulungan diangkat, pecah jadi cahaya merah tepat di t0, lalu ia ditandai */
export const lafal = (out: Stage, cam: CamInfo, t: number, n: Kelas, p: V3, t0: number, h: HO = {}, pegang = 0.7, tahan = 9) => {
  const s = h.balik ? -1 : 1, on = t > t0 - pegang && t < t0 + 0.55, x = p[0] + s * 0.34, y = p[1] + 2.38;
  main(out, cam, t, n, p, on ? { ...h, k: undefined, arms: undefined, sj: null, naik: [nk(t, t0 - pegang, 18, 150), 14], hop: (h.hop ?? 0) + lompat(t, t0 - 0.08, 0.32, 0.22) } : h);
  if (on && t < t0 + 0.06) { const q2 = pop(t, t0 - pegang + 0.08, 0.24); cahaya(out, x, y, p[2] - 0.1, 1.9 * q2, "#ff5a3a", 0.75); gulungan(out, x, y + 0.03 * Math.sin(t * 7), p[2] + 0.12, 0.78 * q2 * (1 + 0.25 * smooth((t - t0 + 0.14) / 0.16)), 0.08 * Math.sin(t * 5)); }
  ledak(out, t, t0, x + s * 0.1, y + 0.12, p[2] + 0.15, 1.5, "#ffe0c0", "#ff3a2a");
  for (let i = 0; i < 2; i++) { const u = (t - t0 - i * 0.12) / 0.6; if (u > 0 && u < 1) out.spr.push({ id: "cin#ff5a44", cv: cvCincin("#ff5a44"), x: p[0], y: 0.07 + p[1], z: p[2], w: 5 * easeOut(u), h: 5 * easeOut(u), flat: true, add: true, glow: 1.3, alpha: 1 - u, order: 2.5 }); }
  bidik(out, t, p[0], p[1] + (n === "vhl" || n === "cav" ? 2.75 : n === "hero" ? 2.4 : 2.55) + (h.hop ?? 0), p[2] + 0.15, pop(t, t0 + 0.18, 0.25) * (1 - smooth((t - t0 - tahan) / 0.2)));
};
/** garis taunt: orang -> sasaran */
export const tarik = (out: Stage, t: number, t0: number, a: V3, b: V3, dur = 9, col: [number, number, number] = [2.4, 0.35, 0.22]) => {
  const u = smooth((t - t0) / 0.18), e = 1 - smooth((t - t0 - dur) / 0.25); if (u <= 0 || e <= 0.02) return; const c = a.map((v, i) => v + (b[i] - v) * u) as V3;
  out.sinar.push({ a, b: c, w: e * (0.05 + 0.02 * Math.sin(t * 22)), col }); for (let i = 0; i < 4; i++) { const k = ((t * 1.3 + i / 4) % 1) * u; out.spr.push({ id: "ch|#ff5a3a", cv: cvCahaya("#ff5a3a"), x: b[0] + (a[0] - b[0]) * k, y: b[1] + (a[1] - b[1]) * k, z: b[2] + (a[2] - b[2]) * k, w: 0.5, h: 0.5, add: true, glow: 1.5, alpha: e * u, order: 7 }); }
};
/** kilat merah saat boss/orb ketarik taunt */
export const panas = (f?: [number, number, number, number]): [number, number, number, number] | undefined => f && (f[0] === 1 && f[1] === 1 && f[2] === 1 ? [1, 0.72, 0.3, f[3]] : f);
export const ketarik = (t: number, t0: number, d = 0.5): [number, number, number, number] => { const u = (t - t0) / d; return [1, 0.16, 0.08, u > 0 && u < 1 ? 0.55 * (1 - u) : 0]; };
export const gabung = (...F: ([number, number, number, number] | undefined)[]) => F.reduce((a, b) => (!b ? a : !a || b[3] > a[3] ? b : a), undefined);
export const tyn = (out: Stage, t: number, o: BO = {}, merah = 0) => { boss(out, "tyndarius", TY, t, { bay: 0, ...o, flash: panas(o.flash) }); cahaya(out, 0, 5, TY[2] - 1.2, 17 + 6 * merah, merah > 0.5 ? "#ff3a1a" : "#ff8a2a", 0.5 + 0.4 * merah); debu(out, t, 24, cvBara, "bara", [-6, 6, -1, 9, -3], 1.1, 0.24); };
export const orb = (out: Stage, t: number, p: V3, s = 1, flash?: [number, number, number, number]) => { if (s <= 0.01) return; boss(out, "orb", p, t + p[0], { sc: s, flash }); cahaya(out, p[0], p[1], p[2] - 0.2, 4.2 * s, "#ffb03a", 0.7); };
/** tebasan melayang dari orang ke sasaran jauh, sampai tepat di k */
export const lempar = (out: Stage, t: number, k: number, a: V3, b: V3, c1 = "#ffd24a", c2 = "#fff3b8", s = 1.9) => { const u = (t - (k - 0.34)) / 0.34; if (u > 0 && u < 1) out.spr.push({ id: `sab|${c1}${c2}`, cv: cvSabet(c1, c2), x: a[0] + (b[0] - a[0]) * u, y: a[1] + 1.5 + (b[1] - a[1] - 1.5) * u, z: a[2] + (b[2] - a[2]) * u, w: s, h: s, rot: b[0] < a[0] ? 1.6 : -0.2, mirror: b[0] < a[0], glow: 1.2, order: 18 }); };
export const jatuh = (t: number, k: number, naik = 0.5): HO => (t < k + 0.32 ? { mode: "fall", sj: null, expr: "shock", hop: lompat(t, k, 0.32, naik), naik: [142, 142] } : { mode: "sit", sj: null, expr: "dazed", naik: [40, 40] });
export const API: Kelas[] = ["loo", "ap", "lr", "vhl"];
export const WT: V3 = [0.2, 4.2, -3.0], TT: V3 = [0, 5.0, -6.9];

export const cvSilang: Spr["cv"] = [256, 256, (p) => { const k: [number, number][] = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); for (const [x, y] of [[0, -34], [70, -104], [104, -70], [34, 0]] as const) k.push([128 + x * c - y * s, 128 + x * s + y * c]); } p.poly(k, "#ff3426", 13); }];
export const silang = (out: Stage, x: number, y: number, z: number, s: number) => { if (s > 0.01) out.spr.push({ id: "silang", cv: cvSilang, x, y, z, w: s, h: s, front: true, order: 20 }); };
/** laser tebal: lembaran cahaya di kedalaman ujung b, lurus di layar dari a ke b (terbaca juga di depan gaun putih Engineer) */
export const cvLaser: Spr["cv"] = [128, 64, (_p, g) => { const k = g.createLinearGradient(0, 0, 128, 0); for (const [u, c] of [[0, "#1c6cff00"], [0.16, "#1c6cffaa"], [0.27, "#38a4ffff"], [0.38, "#c8f4ffff"], [0.5, "#ffffffff"], [0.62, "#c8f4ffff"], [0.73, "#38a4ffff"], [0.84, "#1c6cffaa"], [1, "#1c6cff00"]] as const) k.addColorStop(u, c); g.fillStyle = k; g.fillRect(0, 0, 128, 64); }];
export const laser = (out: Stage, cam: CamInfo, a: V3, b: V3, w: number, alpha = 1, depan = false) => {
  if (w < 0.01 || alpha < 0.02) return; const P = [cam.pos.x, cam.pos.y, cam.pos.z], f = cam.fwd, r = cam.right, dp = (p: V3) => (p[0] - P[0]) * f.x + (p[1] - P[1]) * f.y + (p[2] - P[2]) * f.z, k = dp(b) / dp(a), A = a.map((v, i) => P[i] + (v - P[i]) * k), d = b.map((v, i) => v - A[i]);
  const u = [r.y * f.z - r.z * f.y, r.z * f.x - r.x * f.z, r.x * f.y - r.y * f.x], x = d[0] * r.x + d[1] * r.y + d[2] * r.z, y = d[0] * u[0] + d[1] * u[1] + d[2] * u[2];
  out.spr.push({ id: "laser", cv: cvLaser, x: (A[0] + b[0]) / 2, y: (A[1] + b[1]) / 2, z: (A[2] + b[2]) / 2, w, h: Math.hypot(x, y), rot: Math.atan2(y, x) - Math.PI / 2, alpha, glow: 1.15, front: depan, order: depan ? 18.5 : 6.5 });
};
/** gelombang ungu Warden */
export const gelombang = (out: Stage, t: number, g0: number) => { for (let i = 0; i < 4; i++) { const u = (t - g0 - i * 0.15) / 0.95; if (u > 0 && u < 1) { out.spr.push({ id: "cin#d7a2ff", cv: cvCincin("#d7a2ff"), x: WD[0], y: 0.08 + i * 0.02, z: WD[2], w: 26 * easeOut(u), h: 26 * easeOut(u), flat: true, add: true, glow: 1.25, alpha: 0.8 * (1 - u * u), order: 2.5 }); if (!i) { const r = 12 * easeOut(u); out.bola.push({ x: WD[0], y: 1.2, z: WD[2], rx: r, ry: r * 0.55, col: [0.62, 0.3, 0.95], a: 0.55 * (1 - u) }); } } } };
/** dua sinar drone yang melindungi Engineer */
export const pelindung = (out: Stage, t: number, s: number) => { for (const p of [DRONE_D, DRONE_A]) { const b: V3 = [EN[0] - 0.4, 3.2, EN[2]]; out.sinar.push({ a: [p[0], p[1] + 0.2, p[2]], b: [p[0] + (b[0] - p[0]) * s, p[1] + 0.2 + (b[1] - p[1] - 0.2) * s, p[2] + (b[2] - p[2]) * s], w: s * (0.09 + 0.03 * Math.sin(t * 25)), col: [0.7, 1.5, 2.2] }); } };
/** orb yang pecah di detik k; nomor urutan muncul di t0 */
export const pecah = (out: Stage, t: number, p: V3, k: number, n: number, t0: number, c = "#d8322c") => { if (t < k) { orb(out, t, p, 1, t > k - 0.3 ? [1, 1, 0.8, 0.4 * Math.abs(Math.sin(t * 25))] : undefined); lencana(out, n, p[0], p[1] + 1.55, p[2] + 0.3, 0.95 * pop(t, t0), c); } ledak(out, t, k, p[0], p[1], p[2] + 0.5, 5.5, "#fff6c0", "#ff8a1e"); };
/** ArchPaladin yang tetap memegang taunt Tyndarius di belakang orang lain */
export const taruhAP = (out: Stage, cam: CamInfo, t: number, x: number) => { tarik(out, t, 0, [x, 2.0, -0.2], TT); main(out, cam, t, "ap", [x, 0, -0.2], { k: SIAP, expr: "stern" }); bidik(out, t, x, 2.6, -0.1); };

export let IMGEL: (n: string) => HTMLImageElement = () => { throw new Error("aset belum dimuat"); };
export const pasangGambar = (f: (n: string) => HTMLImageElement) => { IMGEL = f; };

/** isi cerita per shot -> fungsi yang dipanggil mesin: export const stage = panggung(S) di akhir adegan.ts */
export type Adegan = Record<number, (t: number, cam: CamInfo, out: Stage) => void>;
export const panggung = (S: Adegan) => (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [], spr: [], bola: [], sinar: [], dyn: {} }; findSun(cam, SUN); S[id]?.(t, cam, out); jagaWajah(out, cam); return out;
};
/** koin dan medali yang melayang tepat di depan wajah tokoh dipudarkan, supaya wajahnya tidak pernah tertutup */
const KECIL = new Set(["koinG", "medal", "mega", "diamond"]);
const jagaWajah = (out: Stage, cam: CamInfo) => {
  if (!out.wajah?.length) return; const R = cam.right, F = cam.fwd, ux = R.y * F.z - R.z * F.y, uy = R.z * F.x - R.x * F.z, uz = R.x * F.y - R.y * F.x;
  const layar = (x: number, y: number, z: number) => { const a = x - cam.pos.x, b = y - cam.pos.y, c = z - cam.pos.z, d = Math.max(0.1, a * F.x + b * F.y + c * F.z); return [(a * R.x + b * R.y + c * R.z) / d, (a * ux + b * uy + c * uz) / d, d]; };
  const W = out.wajah.map(([x, y, z, r]) => { const [a, b, d] = layar(x, y, z); return [a, b, r / d]; });
  for (const k of out.spr) if (KECIL.has(k.id) && (k.order ?? 0) >= 18) { const [a, b, d] = layar(k.x, k.y, k.z); for (const [wa, wb, wr] of W) k.alpha = (k.alpha ?? 1) * smooth((Math.hypot(a - wa, b - wb) - wr - 0.3 * k.h / d) / (0.22 * k.h / d + 0.012)); }
};
