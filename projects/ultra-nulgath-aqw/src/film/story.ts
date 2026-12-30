// FILM UJI ASET Ultra Nulgath: satu shot per kelompok aset, dipakai sampai VO datang. Setelah VO ada, isi file ini diganti alur cerita yang menempel ke kata (tiru ../balik-main-aqw/src/film/story.ts).
import { rakit, Dof, Key, V3 } from "./gerak";
import type { Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

/** panjang satu shot uji (frame) */
const N = 60;
const D: [number, Place3][] = (["unulgath", "unulgath", "unulgath", "unulgath", "unulgath", "unulgath", "fs_tangga", "fs_buku", "fs_senjata", "spell", "refuge", "citadel"] as Place3[]).map((p, i) => [i * N, p]);
export const TOTAL = N * D.length;
export const XFADE: Record<number, number> = {};
export const A = (id: number) => D[id - 1][0] / 30;
type O = { cut?: boolean; dur?: number; laju?: number; fov?: number; h?: number };
const k_ = (t: number, p: V3, l: V3, roll = 0, o: O = {}): Key => { const f = Math.round(t * 30), v = o.laju ?? 0.0018; return { f, cut: o.cut, dur: o.dur, s: (g: number) => { const u = 1 - v * (g - f); return { pos: [l[0] + (p[0] - l[0]) * u, l[1] + (p[1] - l[1]) * u, l[2] + (p[2] - l[2]) * u], look: l, fov: o.fov ?? 42, roll }; } } as Key; };
const L = (id: number, z = 10.6, y = 2.05, x = 0, roll = 0): Key[] => [k_(A(id), [x * 1.4, 1.85, z], [x, y, 0], roll)];
const CAMS: Record<number, Key[]> = { 1: L(1, 11.0, 2.3, 0, 0.02), 2: L(2, 11.3, 2.35), 3: L(3, 10.2, 2.1, 0.1, -0.02), 4: L(4, 9.6, 2.1, 0, 0.02), 5: L(5, 10.2, 2.0), 6: L(6, 10.8, 2.3, 0, -0.03), 7: L(7, 10.2, 2.0), 8: L(8, 9.4, 1.9, 0, 0.015), 9: L(9, 9.8, 2.0), 10: L(10, 8.8, 1.9), 11: L(11, 9.2, 1.8, 0, -0.015), 12: L(12, 9.8, 2.0) };
export const FLASHES: number[] = [];
export const KICKS: [number, number][] = [[A(5) + 0.35, 1.6]];
const DOF: Dof[] = D.map(([f]) => ({ f, cInf: 1.2 }));
export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
export const CEK: Record<number, Record<string, [V3, number]>> = {};
