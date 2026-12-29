// UJI ASET film comeback: satu shot per kelompok aset, supaya semuanya dilihat di mesin film sebelum VO datang. Diganti cerita sungguhan sesudah voice/words.json ada.
import { D_, rakit, Dof, Key, V3 } from "./gerak";
import type { Place3 } from "./tempat";
export * from "./gerak"; export * from "./tempat";

export const TOTAL = 8775;
const D: [number, Place3][] = [
  [0, "warnet"],        // 1 pemain di warnet
  [30, "nostalgia"],    // 2 Battleon klasik: Mage, pemula, Twilly
  [60, "yulgar"],       // 3 Yulgar's Inn: Cysero, Mage
  [90, "takhta"],       // 4 King Alteon sebelum kena Chaos
  [120, "sepul"],       // 5 King Alteon kena Chaos, Drakath
  [150, "shadowfall"],  // 6 Sepulchure di kubu Evil
  [180, "udrakath"],    // 7 Chaos Lord 1-4
  [210, "udrakath"],    // 8 Chaos Lord 5-8
  [240, "udrakath"],    // 9 Chaos Lord 9-12
  [270, "kota"],        // 10 DoomKnight 15 tahun, pet, GIoDA, lilin
  [300, "udrakath"],    // 11 yang ke-13
];
export const XFADE: Record<number, number> = {};
export const FLASHES: number[] = [];
const lebar = (f0: number, fov = 42, z = 8.6, y = 1.55, ty = 1.5): Key[] => [{ f: f0, s: (f) => D_(f, f0, [0, y, z], [0, ty, 0], 0.001, { fov }) }];
const CAMS: Record<number, Key[]> = { 1: lebar(0, 38), 2: lebar(30, 38), 3: lebar(60, 38), 4: lebar(90, 38), 5: lebar(120, 42), 6: lebar(150, 42, 9, 1.7, 2.0), 7: lebar(180, 46, 9.4, 1.8, 2.3), 8: lebar(210, 46, 9.4, 1.8, 2.3), 9: lebar(240, 46, 9.4, 1.8, 2.3), 10: lebar(270, 38), 11: lebar(300, 40) };
export const KICKS: [number, number][] = [];
const DOF: Dof[] = [{ f: 0, cInf: 0.002 }];
export const { SHOTS, shotAt, layersAt, kickAt, camAt, CUTS, dofAt } = rakit({ TOTAL, D, XFADE, CAMS, KICKS, DOF });
export const CEK: Record<number, Record<string, [V3, number]>> = {};
