// Uji bentuk avatar: depan seluruh badan, 3/4 close-up, belakang, jajaran pemeran, close-up ekspresi.
import { Avatar, CAST, type Outfit } from "../../engine/Avatar.tsx";
import { Ground } from "../../engine/parts.tsx";
import { createFilm, type ShotDef } from "../../engine/Film.tsx";
import { makeCaptions } from "../../engine/captions.ts";
import type { Expr } from "../../engine/face.ts";
import * as P from "../../engine/poses.ts";

const hero: Outfit = CAST.hero;
const still = (p: [number, number, number], t: [number, number, number], fov: number) => ({ p: [p, p] as [typeof p, typeof p], t: [t, t] as [typeof t, typeof t], fov: [fov, fov] as [number, number] });
const G = () => <Ground tex="sand" size={200} rep={30} />;
const LINE: [Outfit, Expr][] = [[CAST.kid, "grin"], [CAST.girl, "happy"], [CAST.sporty, "determined"], [CAST.worker, "smug"], [CAST.janissary, "angry"]];
const PERIOD: [Outfit, Expr][] = [[CAST.fatih, "determined"], [CAST.janissary, "grin"], [CAST.ulama, "calm"], [CAST.vizier, "think"], [CAST.guard, "angry"]];
const FRIENDS: [Outfit, Expr][] = [[CAST.yaya, "neutral"], [CAST.zeke, "smug"], [CAST.arjune, "neutral"], [CAST.faw, "happy"], [CAST.yin, "neutral"], [CAST.tobel, "neutral"]];
const EXPRS: Expr[] = ["nervous", "shock", "angry", "wink"];

const SHOTS: ShotDef[] = [
  { at: 0, set: "a", shake: 0, cam: still([0, 3.4, 13], [0, 3.0, 0], 32), render: () => (<><G /><Avatar o={hero} expr="nervous" /></>) },
  { at: 1, set: "a", shake: 0, cam: still([4.2, 5.6, 6.2], [0, 4.4, 0], 32), render: () => (<><G /><Avatar o={hero} expr="grin" yaw={0.15} /></>) },
  { at: 2, set: "a", shake: 0, cam: still([-6, 4.2, -9], [0, 3.0, 0], 36), render: () => (<><G /><Avatar o={hero} expr="smile" /></>) },
  { at: 3, set: "b", shake: 0, cam: still([0, 5, 50], [0, 3.4, 0], 30), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} />{LINE.map(([o, e], i) => <Avatar key={i} o={o} pose={i === 1 ? P.cheer(tl + 0.3) : i === 3 ? P.armsCrossed() : P.idle(tl, i)} expr={e} pos={[(i - 2) * 3.3, 0, (i % 2) * -3]} />)}</>) },
  { at: 4, set: "b", shake: 0, cam: still([0, 5, 50], [0, 3.6, 0], 30), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} />{PERIOD.map(([o, e], i) => <Avatar key={i} o={o} pose={i === 2 ? P.pointUp(tl) : P.idle(tl, i)} expr={e} pos={[(i - 2) * 3.3, 0, (i % 2) * -3]} />)}</>) },
  { at: 5, set: "a", shake: 0, cam: still([0, 3.1, 14], [0, 2.9, 0], 30), render: () => (<><G />{EXPRS.map((e, i) => <Avatar key={e} o={i % 2 ? CAST.kid : hero} expr={e} pos={[(i % 2 - 0.5) * 2.4, i < 2 ? 2.6 : 0, 0]} scale={0.45} />)}</>) },
  { at: 6, set: "b", shake: 0, cam: still([0, 3.6, 30], [0, 3.0, 0], 26), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} />{FRIENDS.map(([o, e], i) => <Avatar key={i} o={o} pose={P.idle(tl, i)} expr={e} pos={[(i - 2.5) * 3.7, 0, 0]} />)}</>) },
  { at: 7, set: "b", shake: 0, cam: still([0, 3.8, 32], [0, 3.2, 0], 24), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} />{FRIENDS.slice(0, 3).map(([o, e], i) => <Avatar key={i} o={o} pose={P.idle(tl, i)} expr={e} pos={[(i - 1) * 2.9, 0, (i % 2) * -2.5]} />)}</>) },
  { at: 8, set: "b", shake: 0, cam: still([0, 3.8, 32], [0, 3.2, 0], 24), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} />{FRIENDS.slice(3).map(([o, e], i) => <Avatar key={i} o={o} pose={P.idle(tl, i)} expr={e} pos={[(i - 1) * 2.9, 0, (i % 2) * -2.5]} />)}</>) },
  { at: 9, set: "b", shake: 0, cam: still([0, 4.6, 17], [0, 4.1, 0], 22), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} />{[FRIENDS[0], FRIENDS[2], FRIENDS[4]].map(([o, e], i) => <Avatar key={i} o={o} pose={P.idle(tl, i)} expr={e} pos={[(i - 1) * 3.4, 0, 0]} yaw={(1 - i) * 0.25} />)}</>) },
  { at: 10, set: "b", shake: 0, cam: still([2.2, 3.6, 16], [0, 2.9, 0], 26), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} /><Avatar o={CAST.mon} pose={P.idle(tl)} expr="neutral" yaw={0.1} /></>) },
  { at: 11, set: "b", shake: 0, cam: still([-6, 3.8, -11], [0, 2.8, 0], 30), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} /><Avatar o={CAST.mon} pose={P.idle(tl)} expr="smile" /></>) },
  { at: 12, set: "b", shake: 0, cam: still([2.2, 3.6, 16], [0, 2.9, 0], 26), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} /><Avatar o={CAST.cindy} pose={P.idle(tl)} expr="pout" yaw={0.1} /></>) },
  { at: 13, set: "b", shake: 0, cam: still([-6, 3.8, -11], [0, 2.8, 0], 30), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} /><Avatar o={CAST.cindy} pose={P.idle(tl)} expr="pout" /></>) },
  { at: 14, set: "a", shake: 0, cam: still([0, 3.4, 13], [0, 3.0, 0], 32), render: () => (<><G /><Avatar o={CAST.godok} expr="nervous" /></>) },
  { at: 15, set: "a", shake: 0, cam: still([3.2, 5.4, 6.4], [0, 4.5, 0], 30), render: () => (<><G /><Avatar o={CAST.godok} expr="nervous" yaw={0.15} /></>) },
  { at: 16, set: "b", shake: 0, cam: still([2.2, 3.6, 16], [0, 2.9, 0], 26), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} /><Avatar o={CAST.pisang} pose={P.idle(tl)} expr="smile" yaw={0.1} /></>) },
  { at: 17, set: "a", shake: 0, cam: still([3.2, 5.4, 6.4], [0, 4.5, 0], 30), render: () => (<><G /><Avatar o={CAST.pisang} expr="smug" yaw={0.15} /></>) },
  { at: 18, set: "a", shake: 0, cam: still([0, 3.1, 14], [0, 2.9, 0], 30), render: () => (<><G />{(["grin", "shock", "angry", "smug"] as Expr[]).map((e, i) => <Avatar key={e} o={CAST.pisang} expr={e} pos={[(i % 2 - 0.5) * 2.4, i < 2 ? 2.6 : 0, 0]} scale={0.45} />)}</>) },
  { at: 19, set: "b", shake: 0, cam: still([0, 4.6, 17], [0, 4.1, 0], 22), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} />{[CAST.pisang, { ...CAST.pisang, faceInk: undefined }, CAST.godok].map((o, i) => <Avatar key={i} o={o} pose={P.idle(tl, i)} expr="smile" pos={[(i - 1) * 3.4, 0, 0]} yaw={(1 - i) * 0.25} />)}</>) },
  { at: 20, set: "b", shake: 0, cam: still([2.2, 3.6, 16], [0, 2.9, 0], 26), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} /><Avatar o={CAST.uni} pose={P.idle(tl)} expr="smile" yaw={0.1} /></>) },
  { at: 21, set: "a", shake: 0, cam: still([2.4, 4.6, 7.2], [0, 3.9, 0], 30), render: () => (<><G /><Avatar o={CAST.uni} expr="happy" yaw={0.15} /></>) },
  { at: 22, set: "b", shake: 0, cam: still([-6, 3.8, -11], [0, 2.8, 0], 30), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} /><Avatar o={CAST.uni} pose={P.idle(tl)} expr="smile" /></>) },
  { at: 23, set: "a", shake: 0, cam: still([0, 3.1, 14], [0, 2.9, 0], 30), render: () => (<><G />{(["grin", "shock", "pout", "wink"] as Expr[]).map((e, i) => <Avatar key={e} o={CAST.uni} expr={e} pos={[(i % 2 - 0.5) * 2.4, i < 2 ? 2.6 : 0, 0]} scale={0.45} />)}</>) },
  { at: 24, set: "b", shake: 0, cam: still([1.6, 4.0, 18.5], [0, 3.3, 0], 28), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} /><Avatar o={CAST.tobel} pose={P.idle(tl)} expr="neutral" yaw={0.1} /></>) },
  { at: 25, set: "a", shake: 0, cam: still([2.0, 4.4, 7.2], [0, 3.9, 0], 30), render: () => (<><G /><Avatar o={CAST.tobel} expr="smile" yaw={0.15} /></>) },
  { at: 26, set: "b", shake: 0, cam: still([-6.5, 4.2, -13.5], [0, 3.2, 0], 32), render: ({ tl }) => (<><Ground tex="grass" size={200} rep={30} /><Avatar o={CAST.tobel} pose={P.idle(tl)} expr="neutral" /></>) },
  { at: 27, set: "a", shake: 0, cam: still([0, 3.1, 14], [0, 2.9, 0], 30), render: () => (<><G />{(["happy", "shock", "pout", "wink"] as Expr[]).map((e, i) => <Avatar key={e} o={CAST.tobel} expr={e} pos={[(i % 2 - 0.5) * 2.4, i < 2 ? 2.6 : 0, 0]} scale={0.45} />)}</>) },
];
export const AvatarTest = createFilm({ shots: SHOTS, captions: makeCaptions({ words: [] }), offset: 0, voLen: 28, tail: 0 });
