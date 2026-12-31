// FILM UJI ASET Panduan Pemula: satu shot per kelompok aset, dipakai sampai VO datang. Setelah VO ada, isi file ini diganti alur cerita yang menempel ke kata (tiru ../balik-main-aqw/src/film/story.ts).
import { rakit, Dof, Key, V3 } from "./gerak";
import type { Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

/** panjang satu shot uji (frame) */
const N = 60;
const D: [number, Place3][] = (["trainers", "trainers", "river", "kuburan", "kota", "firewar", "arcan", "icearena", "battleoff", "shadowtown", "museum", "icewing", "iceunder", "halltantang", "yulgar", "museum", "halltantang", "kota", "kuburan", "halltantang", "yulgar", "yulgar", "yulgar", "yulgar", "kuburan", "yulgar", "river", "hutan", "arcan", "trainers", "hachiko"] as Place3[]).map((p, i) => [i * N, p]);
export const TOTAL = N * D.length;
export const XFADE: Record<number, number> = {};
export const A = (id: number) => D[id - 1][0] / 30;
type O = { cut?: boolean; dur?: number; laju?: number; fov?: number };
const k_ = (t: number, p: V3, l: V3, roll = 0, o: O = {}): Key => { const f = Math.round(t * 30), v = o.laju ?? 0.0018; return { f, cut: o.cut, dur: o.dur, s: (g: number) => { const u = 1 - v * (g - f); return { pos: [l[0] + (p[0] - l[0]) * u, l[1] + (p[1] - l[1]) * u, l[2] + (p[2] - l[2]) * u], look: l, fov: o.fov ?? 42, roll }; } } as Key; };
const L = (id: number, z = 10.6, y = 2.05, x = 0, roll = 0): Key[] => [k_(A(id), [x * 1.4, 1.85, z], [x, y, 0], roll)];
const CAMS: Record<number, Key[]> = { 1: L(1, 9.8, 1.95), 2: L(2, 9.6, 2.3), 3: L(3, 9.6, 1.9, 0, 0.015), 4: L(4, 10.0, 2.1), 5: L(5, 10.0, 2.3), 6: L(6, 10.8, 2.2, 0, -0.02), 7: L(7, 9.8, 2.4), 8: L(8, 9.8, 2.0), 9: L(9, 10.4, 2.4), 10: L(10, 10.6, 2.1, 0, 0.02), 11: L(11, 9.6, 2.0), 12: L(12, 11.0, 2.2, 0, -0.02), 13: L(13, 10.8, 2.1), 14: L(14, 10.4, 2.1), 15: L(15, 9.8, 2.1), 16: L(16, 9.0, 1.85), 17: L(17, 9.0, 1.85), 18: L(18, 8.2, 2.0), 19: L(19, 9.8, 2.0, 0, 0.015), 20: L(20, 10.2, 2.1, 0, -0.015), 21: L(21, 9.8, 2.15), 22: L(22, 9.8, 2.15), 23: L(23, 9.4, 2.15), 24: L(24, 11.5, 2.3), 25: L(25, 10.2, 2.1, 0, 0.015), 26: L(26, 9.0, 2.0), 27: L(27, 8.8, 2.0), 28: L(28, 9.0, 2.05), 29: L(29, 8.6, 1.95), 30: L(30, 8.6, 1.95), 31: L(31, 9.6, 2.15) };
export const FLASHES: number[] = [];
export const KICKS: [number, number][] = [];
const DOF: Dof[] = D.map(([f]) => ({ f, cInf: 1.2 }));
export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
export const CEK: Record<number, Record<string, [V3, number]>> = {};
