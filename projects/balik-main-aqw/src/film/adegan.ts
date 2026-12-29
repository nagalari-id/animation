// UJI ASET film comeback (lihat story.ts): semua tokoh, NPC, Chaos Lord, dan benda baru berdiri di map-nya.
import { Adegan, panggung, boss, main, orang, cahaya, debu, cvBara, Stage } from "./cast";
import { barang, tempel, mon } from "./barang";
import { LORD, PEMAIN } from "./tim";
import type { V3 } from "./story";

const P4: V3[] = [[-1.35, 0, -0.9], [1.35, 0, -0.9], [-1.2, 2.55, -2.2], [1.3, 2.55, -2.2]];
const lord = (a: number) => (t: number, _c: unknown, out: Stage) => { debu(out, t, 14, cvBara, "bara", [-3, 3, 0, 6, -1], 0.5, 0.14); P4.forEach((p, i) => boss(out, LORD[a + i], p, t, { sc: i > 1 ? 0.9 : 1 })); };
const S: Adegan = {
  1: (t, cam, out) => { orang(out, cam, t, [-1.3, 0, 0.4], { o: PEMAIN.biru, ok: "biru", i: 1, expr: "grin", facing: 1 }); orang(out, cam, t, [0, 0, 0.9], { o: PEMAIN.pink, ok: "pink", i: 2, expr: "smile", arms: "up" }); orang(out, cam, t, [1.25, 0, 0.4], { o: PEMAIN.merah, ok: "merah", i: 3, expr: "shock", facing: 1, balik: true }); },
  2: (t, cam, out) => { main(out, cam, t, "mage", [-0.85, 0, 0.6], { expr: "smile" }); main(out, cam, t, "hero", [0.95, 0, 0.5], { expr: "grin", balik: true }); boss(out, "twilly1", [0.1, 0, 1.6], t); },
  3: (t, cam, out) => { main(out, cam, t, "mage", [-1.05, 0, 0.6], { expr: "grin" }); boss(out, "cysero1", [0.95, 0, 0.2], t); },
  4: (t, _c, out) => { boss(out, "raja2", [0.4, 0, 0], t); },
  5: (t, _c, out) => { boss(out, "raja1", [-0.95, 0, 0.4], t); boss(out, "udrakath", [1.0, 0, -1.4], t); },
  6: (t, _c, out) => { mon(out, "sepulchure", [0.2, 0, -0.8], t); },
  7: lord(0), 8: lord(4), 9: lord(8),
  10: (t, cam, out) => { main(out, cam, t, "dk", [-0.7, 0, 0.6], { expr: "stern" }); boss(out, "twilly_pet", [0.7, 0, 1.0], t); barang(out, t, 0, { img: "barang/gioda", id: "gioda" }, 1.1, 2.55, 0.4, 0.9); barang(out, t, 0, { img: "barang/lilin", id: "lilin" }, 0.35, 3.3, 0, 0.9); barang(out, t, 0, { img: "barang/buku", id: "buku" }, -1.0, 3.35, 0, 0.95); },
  11: (t, _c, out) => { cahaya(out, 0, 1.8, -1, 6, "#d63bff", 0.6); tempel(out, { img: "barang/lord13", id: "lord13" }, 0, 1.6, 0, 3.3); },
};
export const stage = panggung(S);
