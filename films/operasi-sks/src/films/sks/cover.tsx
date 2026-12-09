// Sampul (thumbnail) 9:16: semua tokoh "mata api" saat montase hafalan, malam hari. Judul ditambahkan di tools/cover.py.
import { createFilm } from "../../engine/Film.tsx";
import { makeCaptions } from "../../engine/captions.ts";
import type { ShotDef } from "../../engine/Film.tsx";
import { Room } from "./shots.tsx";
import { SpeedBurst } from "./props.tsx";

const T0 = 92.0; // waktu shot: montase, semua tokoh bermata api
const cam = (p: [number, number, number], t: [number, number, number], fov: number): ShotDef["cam"] => ({ p: [p, p], t: [t, t], fov: [fov, fov] });
const burstGodok = <group position={[-2.8, 3.68, -7.88]} rotation={[0, 0.12, 0]}><SpeedBurst t={T0} /></group>;
const SHOTS: ShotDef[] = [
  { at: 0, set: "room", look: "nightIn", cam: cam([-1.76, 4.3, 0.76], [-2.5, 3.25, -5.4], 52), render: () => (<><Room T={T0} />{burstGodok}</>) },
  { at: 1, set: "room", look: "nightIn", cam: cam([-1.76, 4.3, 0.76], [-2.5, 3.25, -5.4], 52), render: () => <Room T={T0} /> },
  { at: 2, set: "room", look: "nightIn", cam: cam([0, 4.6, 3.2], [0, 3.6, -5.4], 68), render: () => <Room T={T0} /> },
];
export const OperasiSKSCover = createFilm({ shots: SHOTS, captions: makeCaptions({ words: [] }, {}, (w) => w), offset: 0, voLen: 3, tail: 0.5 });
