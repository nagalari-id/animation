// Lambang yang hidup untuk tutorial Ultra Darkon. Gambar diamnya dari scripts/tanda.py (public/aqw/tanda).
import { Stage, IMGEL } from "./cast";
import type { Spr } from "./sprites";
import { clamp01, pop } from "./gerak";

const LANGKAH = 60;
/** ikon tengkorak (efek taunt) seperti di game: bayangan hitam berputar searah jarum jam dari atas; n = 0 terang penuh .. LANGKAH gelap penuh */
const cvTengkorak = (n: number): NonNullable<Spr["cv"]> => [512, 512, (_p, g) => {
  g.drawImage(IMGEL("tanda/tengkorak"), 0, 0); if (!n) return; g.save(); g.beginPath(); g.roundRect(13, 27, 487, 461, 38); g.clip();
  g.fillStyle = "rgba(4,3,2,.88)"; g.beginPath(); g.moveTo(256, 257); g.arc(256, 257, 420, -Math.PI / 2, -Math.PI / 2 + (n / LANGKAH) * 2 * Math.PI); g.closePath(); g.fill(); g.restore();
}];
/** taunt aktif mulai t0 selama dur detik (Scroll of Enrage = 6). Muncul dengan pantulan, menggelap, lalu hilang */
export const ikonTaunt = (out: Stage, t: number, t0: number, x: number, y: number, z: number, h = 0.8, dur = 6) => {
  const u = clamp01((t - t0) / dur), s = pop(t, t0, 0.25) * (1 - clamp01((t - t0 - dur) / 0.15)); if (s <= 0.01) return; const n = Math.floor(u * LANGKAH);
  out.spr.push({ id: "tkg" + n, cv: cvTengkorak(n), x, y, z, w: h * s, h: h * s, front: true, order: 20 });
};
