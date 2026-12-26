// Isi cerita: siapa berdiri di mana, berbuat apa. SEMENTARA: adegan pamer aset (lihat out/pamer_*.jpg); diganti isi tutorial saat VO sudah ada.
import { Adegan, panggung, SIAP, cahaya, boss, main, Kelas } from "./cast";
import { lantai, V3 } from "./story";
import { ikonTaunt } from "./lambang";
import "./tim";

const D = lantai("udarkon", 545, 425), H = 190 * D.m;
const darkon = (out: Parameters<typeof main>[0], t: number, k = 1) => { cahaya(out, D.p[0], H * 0.55, D.p[2] - 0.4, H * 2.1, "#ff4a3a", 0.5); boss(out, "darkon", D.p, t, { bay: 0, sc: (H * k) / 3.2 }); };
const REGU: [Kelas, V3][] = [["loo", [-1.72, 0, -0.5]], ["lc", [-0.85, 0, 0.7]], ["sc", [1.05, 0, 0.7]], ["lr", [1.85, 0, -0.5]]];
const CEPAT: [Kelas, V3][] = [["csh", [-1.8, 0, -0.5]], ["ke", [-0.92, 0, 0.5]], ["ai", [0.0, 0, -0.4]], ["vdk", [0.92, 0, 0.5]], ["pcm", [1.85, 0, -0.5]]];
const S: Adegan = {
  1: (t, cam, out) => { darkon(out, t); ikonTaunt(out, t, 0, D.p[0] - 0.25, H * 1.16, D.p[2] + 0.2, 0.95, 1); REGU.forEach(([n, p]) => main(out, cam, t, n, p, { expr: n === "lr" || n === "sc" ? "stern" : "smile" })); },
  2: (t, cam, out) => { CEPAT.forEach(([n, p], i) => main(out, cam, t, n, p, { expr: i % 2 ? "stern" : "grin" })); },
  3: (t, cam, out) => { const i = Math.round((t * 30 - 60) / 4), n = [...REGU, ...CEPAT][Math.min(8, i)][0]; main(out, cam, t, n, [0, 0, 0], { expr: "grin", ...(Math.round(t * 30) % 4 === 1 ? { k: SIAP } : Math.round(t * 30) % 4 === 2 ? { k: 0.05 } : {}) }); }, // satu per satu
};
export const stage = panggung(S);
