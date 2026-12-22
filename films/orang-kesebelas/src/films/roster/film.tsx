// Jajaran pemeran: satu shot per preset bernama (dipakai untuk gambar jajaran semua karakter).
import { Avatar, CAST, type Outfit } from "../../engine/Avatar.tsx";
import { Ground } from "../../engine/parts.tsx";
import { createFilm, type ShotDef } from "../../engine/Film.tsx";
import { makeCaptions } from "../../engine/captions.ts";
import type { Expr } from "../../engine/face.ts";
import * as P from "../../engine/poses.ts";

const still = (p: [number, number, number], t: [number, number, number], fov: number) => ({ p: [p, p] as [typeof p, typeof p], t: [t, t] as [typeof t, typeof t], fov: [fov, fov] as [number, number] });
export const ROSTER: [string, Outfit, Expr][] = [
  ["Godok", CAST.godok, "grin"], ["Yaya", CAST.yaya, "smile"], ["Zeke", CAST.zeke, "smug"], ["Arjune", CAST.arjune, "neutral"],
  ["Faw", CAST.faw, "happy"], ["Yin", CAST.yin, "neutral"], ["Tobel", CAST.tobel, "smile"], ["Mon", CAST.mon, "smile"],
  ["Cindy", CAST.cindy, "pout"], ["Pisang", CAST.pisang, "smile"], ["Uni", CAST.uni, "smile"],
];
// Tobel lebih lebar (stroberi raksasa + garpu di punggung): kamera sedikit mundur & geser
const camFor = (name: string) => (name === "Tobel" ? still([0.2, 3.9, 19], [-0.7, 3.4, 0], 24) : still([0.6, 3.7, 19], [0, 3.15, 0], 20));
const SHOTS: ShotDef[] = ROSTER.map(([name, o, e], i) => ({
  at: i, set: "r", shake: 0, cam: camFor(name),
  render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} /><Avatar o={o} pose={P.idle(tl)} expr={e} yaw={0.08} /></>),
}));
export const Roster = createFilm({ shots: SHOTS, captions: makeCaptions({ words: [] }), offset: 0, voLen: ROSTER.length, tail: 0 });
