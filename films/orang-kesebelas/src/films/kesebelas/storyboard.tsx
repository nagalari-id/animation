// Orang Kesebelas — storyboard: satu panel diam per detik. Susunan tokoh & sudut kamera di sini jadi acuan film.
import React from "react";
import { Avatar, CAST, type Outfit, type Pose } from "../../engine/Avatar.tsx";
import type { Expr } from "../../engine/face.ts";
import { createFilm, type ShotDef } from "../../engine/Film.tsx";
import { makeCaptions } from "../../engine/captions.ts";
import * as P from "../../engine/poses.ts";
import type { V3 } from "../../engine/util.ts";
import { Bench, Bike, Cake, GlowFace, Markas, Num, Phone, RainFX, School, Street, Umbrella } from "./props.tsx";
import { box } from "../../engine/geo.ts";
import { plastic } from "../../engine/mats.ts";

type Name = keyof typeof CAST;
const slim = (n: Name) => (CAST[n] as Outfit).body === "slim";
const A: React.FC<{ n: Name; pos: V3; yaw?: number; e?: Expr; p?: Partial<Pose>; rh?: React.ReactNode; lh?: React.ReactNode }> = ({ n, pos, yaw = 0, e = "neutral", p = {}, rh, lh }) => (
  <Avatar o={CAST[n]} pos={pos} yaw={yaw} expr={e} pose={{ ...P.idle(1), hy: 0, ...p }} rh={rh} lh={lh} />
);
/** Orang kedua belas: kebalikan Pisang, serba putih. */
export const PUTIH: Outfit = { ...CAST.pisang, skin: "#f7f7f4", shirt: "#ffffff", pants: "#eeeeea", shoes: "#e4e4e0", soles: "#d8d8d4", faceInk: "#3a4048" };

const cam = (p: V3, t: V3, fov: number, roll = 0): ShotDef["cam"] => ({ p: [p, p], t: [t, t], fov: [fov, fov], roll });
const up: [number, number] = [2.75, 0.3];

// ── foto bersama ────────────────────────────────────────────────────────────
type Spot = [Name, number, number, Expr, Partial<Pose>?]; // nama, x, baris
const row = (r: number): [number, number] => [r * 2.5, 1.5 - r * 3]; // tinggi, z
const Group: React.FC<{ spots: Spot[]; hot?: number }> = ({ spots, hot }) => (
  <>
    {spots.map(([n, x, r, e, p], i) => {
      const [y, z] = row(r);
      const h = slim(n) ? 5.35 : 6.0;
      return (
        <React.Fragment key={n}>
          <A n={n} pos={[x, y, z]} e={e} p={p} />
          <Num n={i + 1} pos={[x + (n === "tobel" ? 0.3 : n === "godok" ? 1.15 : 0), y + h - (n === "godok" ? 0.5 : 0) + (n === "tobel" || n === "cindy" ? 0.45 : 0.1), z + 0.9]} hot={i + 1 === hot} s={0.85} />
        </React.Fragment>
      );
    })}
  </>
);
const OLD: Spot[] = [
  ["tobel", -2.9, 0, "happy"], ["mon", 0, 0, "wink"], ["uni", 2.9, 0, "smile", { ra: up }],
  ["yaya", -2.9, 1, "smile"], ["godok", 0, 1, "grin"], ["cindy", 3.0, 1, "pout"],
  ["zeke", -2.9, 2, "smug"], ["faw", 0, 2, "happy", { la: up }], ["yin", 2.9, 2, "neutral"],
  ["arjune", -1.6, 3, "neutral"], ["pisang", 2.0, 3, "smile"],
];
const NEW: Spot[] = [
  ["mon", -2.9, 0, "wink", { la: up }], ["pisang", 0, 0, "smile"], ["uni", 2.9, 0, "happy", { ra: up }],
  ["yaya", -2.9, 1, "happy"], ["godok", 0, 1, "grin"], ["cindy", 3.0, 1, "smile"],
  ["zeke", -2.9, 2, "grin"], ["faw", 0, 2, "happy", { la: up }], ["yin", 2.9, 2, "smile"],
  ["arjune", -2.6, 3, "smile"], ["tobel", 0.5, 3, "happy"],
];

// ── tiga foto (dipakai dua kali: di-zoom lalu utuh) ─────────────────────────
const Birthday = () => (
  <>
    <Markas eve party />
    <mesh geometry={box(4.4, 0.3, 2.6, 0.06)} material={plastic("#fbfaf4", 0.8)} position={[-1.9, 1.75, 1.7]} castShadow receiveShadow />
    {[-3.8, 0].map((x) => <mesh key={x} geometry={box(0.3, 1.7, 2.2, 0.05)} material={plastic("#8a5a3a", 0.7)} position={[x, 0.85, 1.7]} castShadow />)}
    <A n="tobel" pos={[-2.0, 0.3, -0.6]} e="happy" p={{ la: [1.4, -0.3], ra: [1.4, -0.3] }} />
    <A n="faw" pos={[-3.4, 0.8, -4]} e="happy" p={{ la: up }} />
    <A n="uni" pos={[0.2, 0.8, -4]} e="happy" p={{ la: up }} />
    <A n="pisang" pos={[2.1, 0, -0.5]} yaw={-0.15} e="smile" p={{ la: [0.95, -0.1], ra: [0.95, -0.1], hy: 0 }} />
    <Cake pos={[1.15, 1.95, 1.6]} rot={[0.05, 0, -0.36]} s={0.88} />
  </>
);
const BikeRide = () => (
  <>
    <Street />
    <group rotation={[0, 0.55, 0]}>
      <Bike />
      <A n="faw" pos={[0, 1.75, -0.5]} e="grin" p={{ sit: 0.75, la: [1.25, 0.12], ra: [1.25, 0.12], hy: 0.3 }} />
      <A n="pisang" pos={[1.1, 0, -3.3]} e="smile" p={{ lean: 0.2, la: [1.0, -0.05], ra: [0.35, 0.15], ll: 0.55, rl: -0.6, hp: 0.15, hy: 0.45 }} />
    </group>
  </>
);
const RainWalk: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Street wet />
    <A n="yaya" pos={[-1.1, 0, 0.4]} e="smile" p={{ ll: 0.45, rl: -0.45, la: [-0.4, 0.06], ra: [0.4, 0.06] }} />
    <A n="pisang" pos={[1.9, 0, -1.5]} yaw={-0.1} e="smile" p={{ la: [2.0, 0], ra: [0, 0.1], ll: -0.35, rl: 0.35 }} />
    <Umbrella pos={[0.3, 4.7, 0.1]} rot={[0.05, 0.2, 0.28]} />
    <RainFX t={t} keep={(x, y, z) => !(y < 7.4 && Math.hypot(x + 0.7, z - 0.3) < 2.2)} />
  </>
);

type Panel = Omit<ShotDef, "at" | "set">;
export const PANELS: Panel[] = [
  // 1. foto geng
  { cam: cam([0, 8.6, 25], [0, 7.0, -2], 41), render: () => (<><School risers /><Group spots={OLD} hot={11} /></>) },
  // 2. empat orang mengerubungi HP
  { look: "interior", cam: cam([0, 7.4, 16.5], [0, 3.7, 0], 42), render: () => (<>
    <Markas />
    <A n="godok" pos={[-2.2, 0, 0]} yaw={0.55} e="worried" p={{ ra: [1.1, -0.2], hp: -0.2 }} />
    <A n="yaya" pos={[2.4, 0, 0.6]} yaw={-0.6} e="think" p={{ hp: -0.15 }} />
    <A n="mon" pos={[-0.9, 0.6, -3]} yaw={0.1} e="neutral" p={{ hp: -0.1 }} />
    <A n="zeke" pos={[1.9, 0.3, -3.2]} yaw={-0.25} e="think" p={{ hp: -0.1 }} />
    <Phone pos={[0.1, 2.9, 1.8]} rot={[-0.45, 0, 0]} s={1.3} />
  </>) },
  // 3. Mon dan Zeke saling tunjuk
  { look: "interior", cam: cam([0, 4.8, 17], [0, 3.6, 0], 41), render: () => (<>
    <Markas />
    <A n="mon" pos={[-2.2, 0, 0.6]} yaw={0.75} e="wink" p={{ ra: [1.25, -0.1], la: [0.3, 0.6] }} />
    <A n="zeke" pos={[2.2, 0, 0]} yaw={-0.6} e="shock" p={{ la: [1.25, 0], ra: [0.5, 0.4], lean: -0.1 }} />
    <A n="godok" pos={[-0.1, 0.7, -4.5]} e="worried" />
  </>) },
  // 4. semuanya diam
  { look: "interior", cam: cam([0, 4.4, 18], [0, 3.8, 0], 41), render: () => (<>
    <Markas />
    <A n="yaya" pos={[0, 0, 2.6]} e="think" />
    <A n="godok" pos={[-2.5, 0, -0.8]} yaw={0.35} e="shock" p={{ hy: 0.4 }} />
    <A n="zeke" pos={[2.5, 0, -0.8]} yaw={-0.35} e="nervous" p={{ hy: -0.4 }} />
    <A n="mon" pos={[0, 1.6, -4]} e="shock" />
  </>) },
  // 5–7. foto di-zoom ke wajah sosok hitam
  { look: "interior", exposure: 0.62, cam: cam([2.9, 5.0, 8.6], [2.05, 4.5, -0.5], 23, 0.06), render: Birthday },
  { look: "rain", exposure: 0.7, cam: cam([1.4, 4.7, 6.6], [1.85, 4.55, -1.5], 23, -0.05), render: ({ tl }) => <RainWalk t={tl} /> },
  { exposure: 0.8, cam: cam([6.9, 5.3, 0.6], [-0.45, 4.6, -3.0], 23, 0.05), render: BikeRide },
  // 8. mati lampu
  { look: "nightIn", exposure: 0.9, cam: cam([0.2, 4.7, 17], [0.2, 4.0, 0], 42), render: () => (<>
    <Markas eve lamp={0.2} />
    <A n="zeke" pos={[0.5, 0, 1.6]} yaw={-0.2} e="nervous" p={{ hy: -0.2 }} />
    <A n="godok" pos={[-2.5, 0, 0]} yaw={0.6} e="shock" p={{ la: [0.9, 0.3] }} />
    <GlowFace pos={[2.75, 5.0, -1.6]} yaw={-0.1} s={1.35} />
  </>) },
  // 9. MAMA TOLONG
  { look: "interior", exposure: 0.8, cam: cam([-0.2, 3.6, 18], [0.3, 4.4, 0], 41, -0.07), render: () => (<>
    <Markas eve lamp={0.6} />
    <A n="godok" pos={[-1.4, 0, 0.8]} yaw={0.15} e="dazed" p={{ lean: 0.12, la: [0.7, 0.8], ra: [0.7, 0.6], ll: 0.3, rl: -0.3 }} />
    <A n="zeke" pos={[-0.7, 2.9, -0.7]} yaw={0.05} e="shock" p={{ la: [2.6, 0.5], ra: [2.6, 0.6], ll: 1.1, rl: 0.7 }} />
    <A n="pisang" pos={[2.9, 0, -2.6]} yaw={-0.3} e="smile" />
    <Phone pos={[2.7, 7.4, 1.0]} rot={[0.35, -0.3, 0.6]} s={1} />
  </>) },
  // 10. HP disodorkan
  { look: "interior", cam: cam([-0.2, 4.7, 17], [0, 3.7, 0], 40), render: () => (<>
    <Markas eve />
    <A n="pisang" pos={[1.7, 0, -0.6]} yaw={-0.15} e="smile" p={{ la: [1.15, -0.1] }} />
    <Phone pos={[0.4, 3.0, 1.9]} rot={[-0.2, -0.05, 0.05]} s={1.15} />
    <A n="yaya" pos={[-2.3, 0, 0.9]} yaw={0.8} e="shock" p={{ ra: [0.5, 0], la: [0.3, 0.2] }} />
    <A n="zeke" pos={[-1.6, 0.6, -4.6]} yaw={0.3} e="nervous" />
  </>) },
  // 11–13. foto utuh
  { look: "interior", cam: cam([0, 5.2, 17], [0, 3.8, 0], 41), render: Birthday },
  { cam: cam([11.5, 5.2, 5.4], [-0.5, 3.0, -1.1], 42), render: BikeRide },
  { look: "rain", cam: cam([0.2, 3.9, 17], [0.3, 4.1, -0.5], 40), render: ({ tl }) => <RainWalk t={tl} /> },
  // 14. kilas balik: Godok melambai
  { look: "golden", cam: cam([-1.0, 6.6, 17.5], [0.2, 3.7, -1], 40), render: () => (<>
    <School />
    <A n="godok" pos={[-1.9, 0, 4.2]} yaw={2.75} e="grin" p={{ la: [3.0, 0.05], ra: [0.2, 0.2] }} />
    <Bench pos={[2.7, 0, -4]} yaw={-0.2} />
    <A n="pisang" pos={[2.7, 0.15, -3.8]} yaw={-0.25} e="smile" p={{ sit: 1, ra: [0.6, 0], la: [0.6, 0] }} />
  </>) },
  // 15. ternyata Zeke di belakangnya
  { look: "golden", cam: cam([-0.6, 5.2, 14], [0.4, 4.0, -3], 38), render: () => (<>
    <School />
    <A n="pisang" pos={[-1.5, 0, -1.2]} yaw={0.05} e="smile" p={{ ra: [0.9, -0.55], la: [0.2, 0.2] }} />
    <Bench pos={[0.6, 0, -4]} yaw={-0.1} />
    <A n="zeke" pos={[2.5, 0, -6.6]} yaw={-0.15} e="worried" p={{ la: up }} />
  </>) },
  // 16. salah panggil paling bener
  { look: "interior", cam: cam([0, 4.8, 17], [0, 3.8, 0], 40), render: () => (<>
    <Markas eve />
    <A n="godok" pos={[-2.1, 0, 0.4]} yaw={0.55} e="smile" p={{ ra: [1.05, -0.05] }} />
    <A n="pisang" pos={[2.1, 0, 0.4]} yaw={-0.5} e="smile" />
    <A n="zeke" pos={[0, 0.9, -4.6]} e="shock" />
  </>) },
  // 17. kematengan
  { look: "interior", cam: cam([0, 4.7, 17], [0, 3.8, 0], 39), render: () => (<>
    <Markas eve />
    <A n="pisang" pos={[1.2, 0, 1]} yaw={-0.1} e="neutral" p={{ la: [0.6, 0.25], ra: [0.6, 0.25], hp: -0.25 }} />
    <A n="mon" pos={[-2.3, 0, 0.8]} yaw={0.6} e="think" p={{ ra: [0.8, 0.1] }} />
    <A n="godok" pos={[-1.6, 1, -4.6]} yaw={0.2} e="shock" />
    <A n="yaya" pos={[3.3, 1.2, -4.8]} yaw={-0.2} e="shock" />
  </>) },
  // 18. foto baru, dua belas orang
  { cam: cam([0, 8.8, 25], [0, 7.3, -2], 42), render: () => (<>
    <School risers />
    <Group spots={NEW} />
    <Avatar o={PUTIH} pos={[3.3, 7.5, -7.7]} pose={{ ...P.idle(1), ra: [2.8, 0.35] }} expr="smile" />
    <Num n={12} hot pos={[3.3, 13.9, -6.6]} />
  </>) },
];
const SHOTS: ShotDef[] = PANELS.map((p, i) => ({ shake: 0, set: `p${i}`, shadow: { min: [-24, -1, -26], max: [24, 18, 14] }, ...p, at: i }));
export const Storyboard = createFilm({ shots: SHOTS, captions: makeCaptions({ words: [] }), offset: 0, voLen: PANELS.length, tail: 1 });
