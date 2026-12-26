// SEMENTARA: film pamer aset (100 frame). Diganti cerita tutorial saat VO sudah ada.
import { D_, rakit, Dof, Key } from "./gerak";
import type { Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

export const TOTAL = 100;
const D: [number, Place3][] = [[0, "udarkon"], [30, "udarkon"], [60, "udarkon"]];
export const XFADE: Record<number, number> = {};
export const FLASHES: number[] = [];
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => D_(f, 0, [0.05, 2.3, 11.4], [0.05, 2.5, -1], 0.001, { fov: 42 }) }],
  2: [{ f: 30, s: (f) => D_(f, 30, [0, 2.0, 11.2], [0, 2.3, 0], 0.001, { fov: 42 }) }],
  3: [{ f: 60, s: (f) => D_(f, 60, [0.1, 1.45, 5.6], [0.1, 1.4, 0], 0.0, { fov: 40 }) }],
};
export const KICKS: [number, number][] = [];
const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
export const CEK = {};
