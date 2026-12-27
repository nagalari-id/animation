// UJI ASET: isi tiap adegan di story.ts. Ditulis ulang begitu VO masuk.
import { Adegan, panggung, SIAP, Stage, CamInfo, HO, Kelas, boss, main, cahaya } from "./cast";
import { tempel } from "./barang";
import type { V3 } from "./story";
import "./tim";

const satu = (out: Stage, cam: CamInfo, t: number, n: Kelas, x = -0.05, h: HO = {}) => main(out, cam, t, n, [x, 0, 0.6], { expr: "grin", ...h });
const dua = (out: Stage, cam: CamInfo, t: number, n: Kelas, npc: string, p: V3 = [0.95, 0, -0.3]) => { boss(out, npc, p, t, { bay: 0.001 }); main(out, cam, t, n, [-1.0, 0, 0.6], { sj: null, expr: "smile" }); };
const S: Adegan = {
  1: (t, cam, out) => satu(out, cam, t, "sh"), 2: (t, cam, out) => satu(out, cam, t, "sc"), 3: (t, cam, out) => satu(out, cam, t, "loo"),
  4: (t, cam, out) => satu(out, cam, t, "ap"), 5: (t, cam, out) => satu(out, cam, t, "lr"), 6: (t, cam, out) => satu(out, cam, t, "ke"),
  7: (t, cam, out) => dua(out, cam, t, "sh", "rayst", [0.8, 0, -0.3]), 8: (t, cam, out) => { satu(out, cam, t, "sc", -0.95, { k: SIAP }); satu(out, cam, t, "ti", 0.95, { balik: true, k: SIAP }); },
  9: (t, cam, out) => dua(out, cam, t, "loo", "mdrakath"), 10: (t, cam, out) => dua(out, cam, t, "ap", "artix"), 11: (t, cam, out) => dua(out, cam, t, "ke", "victoria"),
  12: (t, cam, out) => { cahaya(out, 0, 1.6, 0, 6, "#ffd86a", 0.4); tempel(out, { img: "senjata/rds", id: "senjata/rds" }, -1.45, 1.75, 0.4, 2.6, 0.12, 1, true, 18); tempel(out, { img: "crown", id: "crown" }, 0.05, 3.0, 0.4, 1.2, 0, 1, true, 18); tempel(out, { img: "rarmor", id: "rarmor" }, 0.15, 1.15, 0.4, 2.3, 0, 1, true, 18); tempel(out, { img: "senjata/mace", id: "senjata/mace" }, 1.5, 1.75, 0.4, 2.7, -0.12, 1, true, 18); },
  13: (t, cam, out) => satu(out, cam, t, "ke", -0.9, { sj: null, naik: [16, 100], expr: "shock" }), 14: (t, cam, out) => satu(out, cam, t, "ke", 0, { sj: "gada", ang: -0.35, naik: [40, 70], expr: "laugh" }),
  15: (t, cam, out) => { boss(out, "udage", [0.7, 0.2, -1.6], t, { bay: 0.001 }); satu(out, cam, t, "lr", -1.0, { k: SIAP, expr: "stern" }); },
  16: (t, cam, out) => { for (const [x, z] of [[1.35, -1.6], [0.45, -0.6], [1.5, 0.4]] as const) boss(out, "gorilla", [x, 0, z], t + x, { bay: 0.001 }); satu(out, cam, t, "sh", -1.15, { k: SIAP, expr: "stern" }); },
};
S[6] = (t, cam, out) => { boss(out, "corvak", [1.2, 0, -2.2], t, { bay: 0.001 }); satu(out, cam, t, "ke", -0.95, { k: SIAP, expr: "stern" }); };
export const stage = panggung(S);
