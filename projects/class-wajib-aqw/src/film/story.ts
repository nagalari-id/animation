// UJI ASET: satu adegan 1 detik per class / tokoh / tempat, untuk memeriksa armor, senjata, dan map sebelum VO datang. Ditulis ulang begitu VO masuk.
import { D_, rakit, Dof, Key, V3 } from "./gerak";
import type { Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

const P: Place3[] = ["hutan", "gaiazor", "battleoff", "hub", "revenant", "alteon", "arcan", "gaiazor", "battleoff", "hub", "termina", "takhta", "mace", "kamar", "udage", "hutan"];
export const TOTAL = P.length * 30;
const D: [number, Place3][] = P.map((p, i) => [i * 30, p]);
export const XFADE: Record<number, number> = {};
export const FLASHES: number[] = [];
export const KICKS: [number, number][] = [];
const kam = (i: number): Key => ({ f: i * 30, s: (x) => D_(x, i * 30, (i < 6 ? [0, 1.75, 7.6] : [0, 1.9, 9.4]) as V3, (i < 6 ? [0, 1.55, 0] : [0, 1.8, 0]) as V3, 0.001, { fov: 42, roll: 0 }, 0) });
const CAMS: Record<number, Key[]> = Object.fromEntries(P.map((_, i) => [i + 1, [kam(i)]]));
const DOF: Dof[] = D.map(([f]) => ({ f, cInf: 1.5 }));
export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
export const CEK: Record<number, Record<string, [V3, number]>> = {};
