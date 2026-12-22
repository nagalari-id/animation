// Rambut low-poly: tudung + jumputan runcing (kerucut 4–5 sisi, flat shading) digabung jadi SATU
// geometri per gaya, jadi kerumunan tetap ringan. Koordinat lokal kepala: pusat kepala di 0, wajah ke +z.
import { BoxGeometry, BufferGeometry, ConeGeometry, IcosahedronGeometry, SphereGeometry, Euler, Float32BufferAttribute, MeshStandardMaterial, Quaternion, Vector3, Color } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cached } from "./geo.ts";
import { HEAD } from "./face.ts";
import { mulberry32 } from "./util.ts";

export type HairStyle = "spiky" | "short" | "swoop" | "long" | "buzz" | "afro" | "ponytail" | "messyPony" | "wavy" | "curlyBob" | "bob" | "emo" | "pigtails" | "longStraight" | "bobBangs";

const UP = new Vector3(0, 1, 0);
const flat = (g: BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g;
  n.deleteAttribute("uv");
  n.computeVertexNormals();
  return n;
};

/** Kerucut dari titik `base` ke arah `dir` sepanjang `len`. */
const spike = (base: [number, number, number], dir: [number, number, number], len: number, rad: number, sides = 4, twist = 0) => {
  const g = new ConeGeometry(rad, len, sides, 1);
  g.rotateY(twist);
  g.translate(0, len / 2, 0);
  const d = new Vector3(...dir).normalize();
  g.applyQuaternion(new Quaternion().setFromUnitVectors(UP, d));
  g.translate(...base);
  return flat(g);
};
const slab = (w: number, h: number, d: number, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
  const g = new BoxGeometry(w, h, d);
  g.applyQuaternion(new Quaternion().setFromEuler(new Euler(...rot)));
  g.translate(...pos);
  return flat(g);
};

/** Gumpalan bersegi (ikal/gelombang). */
const blob = (pos: [number, number, number], r: number, sy = 1) => {
  const g = new IcosahedronGeometry(r, 0);
  g.scale(1, sy, 1);
  g.translate(...pos);
  return flat(g);
};
const T = HEAD.h / 2; // puncak kepala
const HW = HEAD.w / 2;
const HD = HEAD.d / 2;

/** Tudung dasar: menutup puncak, belakang, dan sisi atas kepala, wajah tetap bersih. */
/** Kubah bersegi rendah (faceted) yang membungkus puncak kepala. */
const dome = (thick: number, lift = 0) => {
  const g = new SphereGeometry(1, 8, 4, Math.PI / 8, Math.PI * 2, 0, Math.PI / 2);
  g.scale(HW + 0.17 + thick, 0.34 + thick + lift, HD + 0.17 + thick);
  g.translate(0, T - 0.1, -0.03);
  return flat(g);
};
const cap = (thick = 0.12, back = 0.75, side = 0.45): BufferGeometry[] => [
  dome(thick * 0.6),
  slab(HEAD.w + thick * 2, back, thick * 2, [0, T - back / 2, -HD - thick * 0.2]),
  ...[-1, 1].map((s) => slab(thick * 2, side, HEAD.d * 0.8, [s * (HW + thick * 0.2), T - side / 2, -HD * 0.15])),
];

const build = (style: HairStyle): BufferGeometry => {
  const r = mulberry32(style.length * 97 + 13);
  const j = (a: number) => (r() - 0.5) * a;
  const parts: BufferGeometry[] = [];
  switch (style) {
    case "spiky": {
      // massa rambut tebal: tudung tebal + bongkahan bersudut, poni besar menyapu dahi
      parts.push(...cap(0.16, 0.95, 0.7));
      parts.push(dome(0.12, 0.12));
      // mahkota: sedikit jumputan besar & gemuk, condong ke belakang
      const crown: [number, number, number, number][] = [[-0.45, 0.15, -0.5, 0.6], [0, 0.25, -0.1, 0.75], [0.42, 0.1, 0.55, 0.62], [-0.2, -0.35, -0.3, 0.55], [0.3, -0.3, 0.3, 0.5], [0, -0.55, 0, 0.5]];
      for (const [x, z, dx, len] of crown) parts.push(spike([x, T + 0.15, z], [dx, 1, -0.55 + j(0.2)], len, 0.34, 4, r()));
      // poni: bongkahan pipih lebar yang jatuh ke dahi (ujung berhenti di atas alis)
      for (let i = 0; i < 4; i++) {
        const x = -0.5 + i * 0.34 + j(0.05);
        const g = spike([x, T + 0.12, HD - 0.02], [x * 0.7 + 0.25, -1, 0.42], 0.5 + r() * 0.08, 0.27, 4, Math.PI / 4);
        parts.push(g);
      }
      // sisi: helai runcing turun menutupi telinga
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) parts.push(spike([s * (HW + 0.08), T - 0.05 - i * 0.2, 0.15 - i * 0.3], [s * 0.55, -1, -0.1], 0.5 + r() * 0.12, 0.22, 4, r()));
      // belakang: jumputan ke bawah-belakang
      for (let i = 0; i < 4; i++) {
        const x = -0.5 + i * 0.33;
        parts.push(spike([x, T - 0.2 - (i % 2) * 0.18, -HD - 0.08], [x * 0.5, -0.8, -0.6], 0.5 + r() * 0.12, 0.25, 4, r()));
      }
      break;
    }
    case "messyPony": {
      // kuncir tinggi berantakan + poni + helai panjang di depan telinga + rambut mencuat
      parts.push(...cap(0.1, 0.75, 0.5));
      for (let i = 0; i < 6; i++) parts.push(spike([-0.55 + i * 0.22, T + 0.03, HD - 0.04], [j(0.4), -1, 0.4], 0.3 + r() * 0.08, 0.14, 4, r()));
      parts.push(blob([0.05, T + 0.12, -0.35], 0.3, 0.8));
      for (let i = 0; i < 6; i++) parts.push(spike([j(0.2), T + 0.15, -0.45], [j(1.2), -0.5 + j(1.2), -1], 0.8 + r() * 0.5, 0.15, 4, r()));
      for (const s of [-1, 1]) {
        // helai panjang di depan telinga sampai dada
        parts.push(spike([s * (HW + 0.02), T - 0.05, 0.25], [s * 0.12, -1, 0.12], 1.75, 0.13, 4, r()));
        parts.push(spike([s * (HW + 0.06), T - 0.1, -0.05], [s * 0.25, -1, -0.05], 1.55, 0.15, 4, r()));
        parts.push(spike([s * (HW + 0.06), T - 0.15, -0.35], [s * 0.2, -1, -0.15], 1.45, 0.16, 4, r()));
      }
      // ekor kuncir panjang menjuntai di punggung + tirai belakang sampai bahu
      for (let i = 0; i < 5; i++) parts.push(spike([-0.2 + i * 0.1, T + 0.05, -0.55], [j(0.4), -1, -0.25 + j(0.2)], 1.9 + r() * 0.4, 0.17, 4, r()));
      parts.push(slab(HEAD.w + 0.2, 1.0, 0.22, [0, T - 0.95, -HD - 0.08]));
      for (let i = 0; i < 4; i++) parts.push(spike([j(0.8), T + 0.2, j(0.6)], [j(1.4), 1, j(1.4)], 0.35 + r() * 0.3, 0.05, 3, r()));
      break;
    }
    case "wavy": {
      // rambut panjang bergelombang: tirai belakang + gumpalan-gumpalan sampai dada
      parts.push(...cap(0.12, 1.2, 0.9));
      parts.push(slab(0.3, 0.3, 0.12, [-0.28, T + 0.02, HD + 0.05], [0, 0, 0.5]));
      parts.push(slab(0.3, 0.3, 0.12, [0.3, T + 0.02, HD + 0.05], [0, 0, -0.5]));
      for (const s of [-1, 1]) {
        parts.push(spike([s * 0.2, T + 0.05, HD + 0.02], [s * 0.9, -1, 0.2], 0.5, 0.17, 4, r()));
        for (let i = 0; i < 6; i++) parts.push(blob([s * (HW + 0.06 + (i % 2) * 0.06), T - 0.35 - i * 0.28, 0.1 - (i % 2) * 0.15], 0.24 + r() * 0.05, 1.2));
      }
      for (let i = 0; i < 6; i++) for (const x of [-0.45, 0, 0.45]) parts.push(blob([x + (i % 2) * 0.12, T - 0.4 - i * 0.28, -HD - 0.08], 0.28, 1.1));
      break;
    }
    case "curlyBob": {
      parts.push(...cap(0.12, 0.95, 0.85));
      for (let i = 0; i < 7; i++) parts.push(blob([-0.6 + i * 0.2 + j(0.05), T + 0.02 + j(0.06), HD + 0.02], 0.15 + r() * 0.04, 1.1));
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) parts.push(blob([s * (HW + 0.1 + (i === 3 ? 0.1 : 0)), T - 0.25 - i * 0.24, 0.15 - (i % 2) * 0.3], 0.22 + r() * 0.06));
      for (let i = 0; i < 5; i++) parts.push(blob([-0.6 + i * 0.3, T - 0.75 - (i % 2) * 0.12, -HD - 0.02], 0.24));
      for (let i = 0; i < 7; i++) parts.push(blob([j(1.2), T + 0.12, j(1.0) - 0.1], 0.24 + r() * 0.06, 0.8));
      parts.push(spike([0.1, T + 0.2, 0.2], [0.4, 1, 0.3], 0.35, 0.06, 3, 0));
      break;
    }
    case "bob": {
      parts.push(...cap(0.11, 1.0, 0.95));
      // poni tebal + satu helai menyamping
      for (let i = 0; i < 7; i++) parts.push(spike([-0.6 + i * 0.2, T + 0.05, HD + 0.02], [j(0.3) + 0.15, -1, 0.3], 0.55 + r() * 0.1, 0.19, 4, r()));
      parts.push(spike([-0.15, T + 0.05, HD + 0.04], [-0.55, -1, 0.25], 0.75, 0.2, 4, 0.4));
      for (const s of [-1, 1]) parts.push(slab(0.26, 1.05, 0.9, [s * (HW + 0.08), T - 0.62, 0.02]));
      parts.push(slab(HEAD.w + 0.4, 1.05, 0.26, [0, T - 0.62, -HD - 0.08]));
      break;
    }
    case "bobBangs": {
      // bob sebahu berlapis: poni rata tebal (sedikit berhelai) di dahi, sisi membingkai pipi sampai dagu,
      // ujung bawah melengkung keluar berjumput, belakang sampai tengkuk
      parts.push(...cap(0.12, 1.0, 0.95));
      parts.push(dome(0.1, 0.06));
      for (let i = 0; i < 8; i++) parts.push(slab(0.19, 0.42 + (i % 3 === 1 ? 0.06 : 0), 0.12, [-0.6 + i * 0.172, T - 0.12, HD + 0.06], [0.1, 0, j(0.08)]));
      for (let i = 0; i < 4; i++) parts.push(spike([-0.52 + i * 0.35, T - 0.28, HD + 0.08], [j(0.2), -1, 0.15], 0.2, 0.07, 4, 0.3));
      for (const s of [-1, 1]) {
        parts.push(slab(0.24, 1.15, 1.0, [s * (HW + 0.1), T - 0.68, 0.0]));
        // helai depan telinga sampai dagu + jumput ujung keluar
        parts.push(slab(0.2, 1.2, 0.3, [s * (HW + 0.06), T - 0.7, HD - 0.06], [0, 0, s * -0.05]));
        for (let i = 0; i < 3; i++) parts.push(spike([s * (HW + 0.12), T - 1.15, 0.45 - i * 0.45], [s * 1, -0.55, j(0.4)], 0.38, 0.13, 4, r()));
      }
      // belakang: bob penuh membulat + helai vertikal + ujung bergerigi
      parts.push(slab(HEAD.w + 0.42, 1.15, 0.26, [0, T - 0.68, -HD - 0.08]));
      for (let i = 0; i < 6; i++) parts.push(slab(0.24, 1.0 + (i % 2) * 0.12, 0.14, [-0.6 + i * 0.24, T - 0.62 - (i % 2) * 0.06, -HD - 0.24], [-0.08, 0, j(0.06)]));
      for (let i = 0; i < 9; i++) parts.push(spike([-0.72 + i * 0.18, T - 1.18, -HD - 0.14], [j(0.5), -1, -0.25], 0.26 + r() * 0.16, 0.11, 4, r()));
      break;
    }
    case "emo": {
      // poni tebal menyapu miring di atas mata + jumputan berantakan
      parts.push(...cap(0.13, 0.9, 0.7));
      parts.push(dome(0.1, 0.08));
      for (let i = 0; i < 7; i++) {
        const x = -0.62 + i * 0.2;
        parts.push(spike([x, T + 0.06, HD - 0.04], [0.45 + j(0.3), -1, 0.4], 0.5 + r() * 0.12, 0.17, 4, r()));
      }
      for (let i = 0; i < 7; i++) parts.push(spike([j(1.0), T + 0.15, j(0.9) - 0.1], [j(1.2), 0.7, -0.8 + j(0.6)], 0.4 + r() * 0.2, 0.18, 4, r()));
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) parts.push(spike([s * (HW + 0.08), T - 0.1 - i * 0.18, 0.1 - i * 0.28], [s * 0.4, -1, -0.15], 0.45, 0.17, 4, r()));
      for (let i = 0; i < 4; i++) parts.push(spike([-0.45 + i * 0.3, T - 0.3, -HD - 0.06], [j(0.4), -1, -0.5], 0.5, 0.2, 4, r()));
      break;
    }
    case "pigtails": {
      // belah tengah, dua kuncir rendah di sisi bawah telinga menjuntai bergelombang sampai dada
      parts.push(...cap(0.11, 0.9, 0.8));
      for (const s of [-1, 1]) {
        parts.push(slab(0.62, 0.2, 0.16, [s * 0.32, T - 0.02, HD + 0.04], [0, 0, s * -0.35]));
        parts.push(spike([s * 0.12, T + 0.04, HD + 0.04], [s * 0.9, -1, 0.15], 0.55, 0.16, 4, r()));
        parts.push(blob([s * (HW + 0.12), -0.3, 0.0], 0.2, 1));
        for (let i = 0; i < 5; i++) parts.push(blob([s * (HW + 0.18 + (i % 2) * 0.06), -0.55 - i * 0.24, 0.12 + (i % 2) * 0.06], 0.25 - i * 0.025, 1.25));
      }
      break;
    }
    case "short": {
      parts.push(...cap(0.09, 0.6, 0.4));
      for (let i = 0; i < 6; i++) {
        const x = -0.6 + i * 0.24 + j(0.04);
        parts.push(spike([x, T + 0.02, HD - 0.02], [j(0.2), -1, 0.35], 0.2 + r() * 0.06, 0.13, 4, r()));
      }
      for (let i = 0; i < 6; i++) parts.push(spike([j(1.0), T + 0.06, j(0.9)], [j(0.6), 1, -0.4], 0.16 + r() * 0.08, 0.2, 4, r()));
      break;
    }
    case "swoop": {
      parts.push(...cap(0.11, 0.7, 0.5));
      // poni menyapu ke satu sisi
      for (let i = 0; i < 6; i++) {
        const x = -0.55 + i * 0.22;
        parts.push(spike([x, T + 0.05, HD - 0.1], [1, -0.25 - i * 0.06, 0.4], 0.45 + i * 0.03, 0.17, 4, r()));
      }
      parts.push(slab(HEAD.w * 0.9, 0.22, 0.3, [0.05, T + 0.12, 0.25], [0.3, 0, -0.08]));
      for (let i = 0; i < 4; i++) parts.push(spike([j(1), T + 0.05, -0.2 + j(0.6)], [0.3, 0.8, -0.6], 0.25, 0.2, 4, r()));
      break;
    }
    case "long": {
      // rambut panjang lurus: tudung + tirai helai-helai pipih sampai punggung, helai samping di depan bahu
      parts.push(...cap(0.11, 1.2, 1.0));
      for (let i = 0; i < 7; i++) {
        const x = -0.66 + i * 0.22;
        parts.push(spike([x, T + 0.02, HD - 0.03], [j(0.25) + 0.1, -1, 0.35], 0.42 + r() * 0.1, 0.16, 4, r()));
      }
      for (const s of [-1, 1]) {
        parts.push(slab(0.24, 1.3, 0.6, [s * (HW + 0.1), T - 0.75, -0.1]));
        for (let i = 0; i < 3; i++) parts.push(spike([s * (HW + 0.1), T - 1.3, 0.12 - i * 0.22], [s * 0.05, -1, 0.05], 0.95 + r() * 0.35, 0.15, 4, Math.PI / 4));
      }
      parts.push(slab(HEAD.w + 0.34, 1.6, 0.24, [0, T - 1.15, -HD - 0.07]));
      for (let i = 0; i < 7; i++) parts.push(spike([-0.72 + i * 0.24, T - 1.85, -HD - 0.07], [j(0.15), -1, -0.05], 0.7 + r() * 0.4, 0.16, 4, Math.PI / 4));
      break;
    }
    case "longStraight": {
      // rambut hitam lurus sangat panjang (sampai lewat pinggang): poni tipis berbelah, tirai samping
      // membingkai wajah lalu jatuh di depan bahu, tirai belakang panjang yang sedikit melebar ke bawah
      parts.push(...cap(0.11, 1.2, 1.1));
      for (let i = 0; i < 6; i++) {
        const x = -0.58 + i * 0.232;
        const side = x < 0 ? -1 : 1;
        parts.push(spike([x, T + 0.02, HD - 0.03], [side * 0.18 + j(0.1), -1, 0.32], 0.34 + r() * 0.12, 0.14, 4, r()));
      }
      for (const s of [-1, 1]) {
        parts.push(slab(0.22, 1.45, 0.62, [s * (HW + 0.09), T - 0.72, 0.0]));
        // helai depan: dari samping pipi turun di depan bahu sampai dada bawah
        parts.push(slab(0.3, 1.3, 0.16, [s * 0.6, T - 1.75, 0.5], [0, 0, s * -0.04]));
        for (let i = 0; i < 2; i++) parts.push(spike([s * (0.52 + i * 0.16), T - 2.35, 0.5], [s * 0.04, -1, 0.02], 0.4 + r() * 0.25, 0.12, 4, Math.PI / 4));
      }
      parts.push(slab(HEAD.w + 0.36, 1.9, 0.24, [0, T - 1.2, -HD - 0.08]));
      parts.push(slab(HEAD.w + 0.46, 0.8, 0.22, [0, T - 2.4, -HD - 0.1]));
      for (let i = 0; i < 8; i++) parts.push(spike([-0.84 + i * 0.24, T - 2.75, -HD - 0.1], [j(0.15), -1, -0.04], 0.3 + r() * 0.35, 0.15, 4, Math.PI / 4));
      break;
    }
    case "ponytail": {
      parts.push(...cap(0.1, 0.7, 0.45));
      for (let i = 0; i < 5; i++) parts.push(spike([-0.52 + i * 0.26, T + 0.02, HD - 0.04], [j(0.3), -1, 0.4], 0.26, 0.15, 4, r()));
      parts.push(slab(0.3, 0.3, 0.3, [0, T - 0.1, -HD - 0.22]));
      parts.push(spike([0, T - 0.15, -HD - 0.3], [0, -1, -0.45], 1.1, 0.22, 5, 0.3));
      break;
    }
    case "buzz": {
      parts.push(slab(HEAD.w + 0.05, 0.12, HEAD.d + 0.05, [0, T - 0.02, 0]));
      parts.push(slab(HEAD.w + 0.05, 0.55, 0.06, [0, T - 0.27, -HD - 0.01]));
      for (const s of [-1, 1]) parts.push(slab(0.06, 0.35, HEAD.d * 0.75, [s * (HW + 0.01), T - 0.2, -0.1]));
      break;
    }
    case "afro": {
      for (let i = 0; i < 26; i++) {
        const a = r() * Math.PI * 2, e = r() * 1.2 - 0.25;
        const p: [number, number, number] = [Math.cos(a) * Math.cos(e) * 0.75, T - 0.05 + Math.sin(e) * 0.55, Math.sin(a) * Math.cos(e) * 0.7 - 0.12];
        if (p[2] > 0.35 && p[1] < T + 0.05) continue; // jangan tutup wajah
        const g = new BoxGeometry(0.5, 0.5, 0.5);
        g.applyQuaternion(new Quaternion().setFromEuler(new Euler(r(), r(), r())));
        g.translate(...p);
        parts.push(flat(g));
      }
      parts.push(...cap(0.14, 0.8, 0.5));
      break;
    }
  }
  const g = mergeGeometries(parts.map((p) => (p.getAttribute("uv") ? (p.deleteAttribute("uv"), p) : p)), false)!;
  // gradasi helai: pangkal lebih gelap, ujung lebih terang, tiap helai sedikit berbeda
  const col: number[] = [];
  for (const p of parts) {
    const a = p.getAttribute("position"), k = 0.9 + r() * 0.2;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < a.count; i++) { lo = Math.min(lo, a.getY(i)); hi = Math.max(hi, a.getY(i)); }
    const down = (lo + hi) / 2 < T; // helai yang jatuh: ujungnya di bawah
    for (let i = 0; i < a.count; i++) {
      const u = (a.getY(i) - lo) / Math.max(0.01, hi - lo), t = down ? 1 - u : u, v = k * (0.8 + 0.42 * t);
      col.push(v, v, v);
    }
  }
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  return g;
};

export const hairGeometry = (style: HairStyle) => cached(`hair|${style}`, () => build(style));

const hm = new Map<string, MeshStandardMaterial>();
/** Material rambut: flat shading agar sisi runcing terlihat tegas seperti mesh game. */
/** `plain`: untuk jenggot/kumis (geometri tanpa gradasi warna). */
export const hairMaterial = (color: string, plain = false) => {
  const key = color + plain;
  let m = hm.get(key);
  if (!m) {
    m = new MeshStandardMaterial({ color: new Color(color), roughness: 0.46, metalness: 0, flatShading: true, vertexColors: !plain });
    hm.set(key, m);
  }
  return m;
};
