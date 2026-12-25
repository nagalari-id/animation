// Alat waktu dan kamera, sama untuk semua film. story.ts mengisi datanya lalu memanggil rakit().
import { W as FW, H as FH } from "./format";
import kata from "../../voice/words.json";
import { LIGHT_OF, Light, Place3 } from "./tempat";

export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); }
  return pts[pts.length - 1][1];
};
/** muncul dengan pantulan kecil: 0 -> 1.12 -> 1 */
export const pop = (t: number, t0: number, d = 0.28) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };


// ---------------- waktu kata VO ----------------
const bersih = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** detik mulai kata ke-n dari VO: saat("orb", 2) = kemunculan kedua kata "orb". Dua kata boleh: saat("attack drone") */
export const saat = (k: string, ke = 1, geser = 0): number => {
  const Q = k.split(" ").map(bersih), W = kata as { w: string; s: number; e: number }[]; let n = 0;
  for (let i = 0; i + Q.length <= W.length; i++) if (Q.every((x, j) => bersih(W[i + j].w) === x) && ++n === ke) return W[i].s + geser;
  throw new Error(`kata "${k}" ke-${ke} tidak ada di voice/words.json`);
};
/** frame dari saat(): dipakai untuk potongan kamera dan awal shot */
export const fr = (k: string, ke = 1, geser = 0) => Math.round(saat(k, ke, geser) * FPS);

// ---------------- kamera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Shot = Partial<Cam> & { pos: V3; look: V3 };
export type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** maju pelan ke titik pandang: D_(f, frame mulai, posisi, pandangan, laju, { fov, roll }, hentakan di awal) */
export const D_ = (f: number, f0: number, pos: V3, look: V3, rate = 0.0016, rest: Partial<Cam> = {}, punch = 0): Shot => {
  const k = pushK(f, f0, rate, punch);
  return { pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest };
};


// ---------------- perakit ----------------
export type ShotDef = { id: number; a: number; b: number; light: Light; place: Place3 };
export type Dof = { f: number; cInf: number; focus?: V3 };
export type Cerita = { TOTAL: number; D: [number, Place3][]; XFADE: Record<number, number>; CAMS: Record<number, Key[]>; KICKS: [number, number][]; DOF: Dof[] };
export const rakit = ({ TOTAL, D, XFADE, CAMS, KICKS, DOF }: Cerita) => {
  const SHOTS: ShotDef[] = D.map(([a, place], i) => ({ id: i + 1, a, b: Math.min(TOTAL, ...D.map(([x]) => x).filter((x) => x > a)), place, light: LIGHT_OF[place] }));
  const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
  const layersAt = (f: number): { id: number; alpha: number }[] => {
    for (const s of SHOTS) { const x = XFADE[s.id]; if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }]; }
    return [{ id: shotAt(f).id, alpha: 1 }];
  };
  const kickAt = (t: number) => {
    let a = 0;
    for (const [t0, g] of KICKS) { const n = Math.floor((t - t0) * FPS + 1e-6); if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
    return a;
  };
  const camAt = (id: number, f: number): Cam => {
    const c = run(CAMS[id], f), a = kickAt(f / FPS);
    if (!a) return c;
    const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
    const m = (5 / (360 * FH / Math.min(FW, FH))) * Math.tan((c.fov * Math.PI) / 360) * L * a;
    return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.005 };
  };
  /** frame potongan keras untuk pemeriksaan */
  const CUTS = Object.entries(CAMS).flatMap(([id, ks]) => [SHOTS[+id - 1].a, ...ks.filter((k) => k.cut).map((k) => k.f)]);
  const dofAt = (f: number) => { let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++; return DOF[i]; };
  return { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt };
};
