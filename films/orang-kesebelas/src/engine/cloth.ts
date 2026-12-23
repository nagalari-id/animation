// Tekstur pakaian prosedural untuk avatar: lipatan kain lembut, kerah, keliman, sablon sederhana,
// lipatan celana, manset. Satu kanvas per (warna, jenis), di-cache. Seed tetap → hasil deterministik.
import { CanvasTexture, Color, MeshStandardMaterial, SRGBColorSpace } from "three";
import { normalFrom } from "./mats.ts";
import { mulberry32 } from "./util.ts";

export type Print = "none" | "star" | "stripe" | "bolt" | "heart" | "number" | "pocket" | "cat" | "doodle" | "graphic";
/** Pola kain menyeluruh: belang (sweter), rajut (rib), denim, kotak-kotak, renda. */
export type Pattern = "none" | "stripes" | "knit" | "denim" | "plaid" | "lace" | "fishnet" | "gingham";
type Kind = "shirtFront" | "shirtBack" | "shirtSide" | "sleeve" | "pantsFront" | "pantsBack" | "pantsSide" | "plain";

const shade = (hex: string, k: number) => {
  const c = new Color(hex);
  c.multiplyScalar(k);
  return `#${c.getHexString()}`;
};
const lum = (hex: string) => {
  const c = new Color(hex);
  return 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
};

const S = 256; // satuan lukis
const K = 2; // piksel per satuan (kanvas 512)
const folds = (g: CanvasRenderingContext2D, base: string, r: () => number, n: number, vertical: boolean) => {
  const light = lum(base) > 0.6;
  g.save();
  g.filter = `blur(${7 * K}px)`;
  for (let i = 0; i < n; i++) {
    const dark = r() < 0.6;
    g.strokeStyle = dark ? shade(base, light ? 0.9 : 0.74) : shade(base, light ? 1.05 : 1.3);
    g.globalAlpha = 0.35 + r() * 0.35;
    g.lineWidth = 6 + r() * 12;
    g.beginPath();
    if (vertical) {
      const x = r() * S;
      g.moveTo(x, r() * S * 0.3);
      g.bezierCurveTo(x + (r() - 0.5) * 60, S * 0.4, x + (r() - 0.5) * 60, S * 0.7, x + (r() - 0.5) * 40, S * (0.75 + r() * 0.3));
    } else {
      const y = r() * S;
      const x0 = r() * S * 0.4;
      g.moveTo(x0, y);
      g.quadraticCurveTo(x0 + 60, y + (r() - 0.5) * 50, x0 + 80 + r() * 120, y + (r() - 0.5) * 70);
    }
    g.stroke();
  }
  g.restore();
};
const hem = (g: CanvasRenderingContext2D, base: string, y: number, h: number, k = 0.78) => {
  g.fillStyle = shade(base, k);
  g.globalAlpha = 0.6;
  g.fillRect(0, y, S, h);
  g.globalAlpha = 1;
  g.fillStyle = shade(base, 0.6);
  g.fillRect(0, y, S, 2);
};

const paintPrint = (g: CanvasRenderingContext2D, base: string, p: Print, accent: string) => {
  const ink = accent;
  g.save();
  g.fillStyle = ink;
  g.strokeStyle = ink;
  switch (p) {
    case "star": {
      g.translate(S / 2, S * 0.45);
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? 22 : 52;
        g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      g.closePath();
      g.fill();
      break;
    }
    case "stripe":
      for (let i = 0; i < 3; i++) g.fillRect(0, S * 0.34 + i * 30, S, 13);
      break;
    case "bolt":
      g.beginPath();
      g.moveTo(S * 0.56, S * 0.22);
      g.lineTo(S * 0.38, S * 0.5);
      g.lineTo(S * 0.5, S * 0.5);
      g.lineTo(S * 0.42, S * 0.72);
      g.lineTo(S * 0.64, S * 0.42);
      g.lineTo(S * 0.52, S * 0.42);
      g.closePath();
      g.fill();
      break;
    case "heart":
      g.translate(S / 2, S * 0.42);
      g.beginPath();
      g.moveTo(0, 30);
      g.bezierCurveTo(-60, -10, -30, -50, 0, -20);
      g.bezierCurveTo(30, -50, 60, -10, 0, 30);
      g.fill();
      break;
    case "number":
      g.font = "900 110px sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("7", S / 2, S * 0.48);
      break;
    case "cat": {
      // wajah kucing sederhana (siluet kepala + telinga, mata & mulut garis)
      g.translate(S / 2, S * 0.5);
      g.beginPath();
      g.ellipse(0, 10, 66, 46, 0, 0, Math.PI * 2);
      g.moveTo(-60, -8);
      g.lineTo(-52, -62);
      g.lineTo(-18, -32);
      g.moveTo(60, -8);
      g.lineTo(52, -62);
      g.lineTo(18, -32);
      g.fill();
      g.strokeStyle = base;
      g.lineWidth = 6;
      g.lineCap = "round";
      for (const k of [-1, 1]) {
        g.beginPath();
        g.moveTo(k * 34, 4);
        g.lineTo(k * 16, 4);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(-10, 26);
      g.quadraticCurveTo(-5, 34, 0, 26);
      g.quadraticCurveTo(5, 34, 10, 26);
      g.stroke();
      break;
    }
    case "graphic": {
      // kaos grafis: tulisan tebal dua baris + gambar kecil merah di bawahnya
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "900 44px Arial Black, Arial, sans-serif";
      g.fillText("LIKE", S / 2, S * 0.3);
      g.fillText("ME", S / 2, S * 0.47);
      g.fillStyle = "#c8262e";
      g.beginPath();
      g.arc(S * 0.47, S * 0.66, 13, 0, Math.PI * 2);
      g.arc(S * 0.56, S * 0.64, 11, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#2f6b2a";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(S * 0.51, S * 0.69);
      g.lineTo(S * 0.5, S * 0.8);
      g.stroke();
      break;
    }
    case "doodle": {
      // coretan lucu: tapak kucing, dua wajah kucing kecil, titik-titik
      g.lineWidth = 5;
      g.lineCap = "round";
      const paw = (x: number, y: number, k: number) => {
        g.beginPath();
        g.ellipse(x, y + 8 * k, 20 * k, 16 * k, 0, 0, Math.PI * 2);
        g.fill();
        for (const [dx, dy] of [[-22, -16], [-8, -26], [8, -26], [22, -16]]) {
          g.beginPath();
          g.arc(x + dx * k, y + dy * k, 7 * k, 0, Math.PI * 2);
          g.fill();
        }
        g.beginPath();
        g.arc(x, y, 46 * k, 0, Math.PI * 2);
        g.stroke();
      };
      const kitty = (x: number, y: number, k: number) => {
        g.beginPath();
        g.moveTo(x - 20 * k, y + 14 * k);
        g.lineTo(x - 20 * k, y - 16 * k);
        g.lineTo(x - 8 * k, y - 6 * k);
        g.lineTo(x + 8 * k, y - 6 * k);
        g.lineTo(x + 20 * k, y - 16 * k);
        g.lineTo(x + 20 * k, y + 14 * k);
        g.closePath();
        g.fill();
      };
      paw(S * 0.7, S * 0.42, 1);
      kitty(S * 0.22, S * 0.35, 1.3);
      kitty(S * 0.36, S * 0.62, 0.9);
      for (const [x, y] of [[0.12, 0.7], [0.5, 0.78], [0.55, 0.2], [0.85, 0.8]]) {
        g.beginPath();
        g.arc(S * x, S * y, 5, 0, Math.PI * 2);
        g.fill();
      }
      break;
    }
    case "pocket":
      g.fillStyle = shade(base, 0.88);
      g.fillRect(S * 0.6, S * 0.28, S * 0.2, S * 0.18);
      g.strokeStyle = shade(base, 0.7);
      g.lineWidth = 2;
      g.strokeRect(S * 0.6, S * 0.28, S * 0.2, S * 0.18);
      break;
  }
  g.restore();
};

const mats = new Map<string, MeshStandardMaterial>();

/** Material kain bertekstur. `accent` = warna sablon. */
const paintPattern = (g: CanvasRenderingContext2D, base: string, p: Pattern, pc: string, r: () => number) => {
  g.save();
  switch (p) {
    case "stripes":
      g.fillStyle = pc;
      for (let y = 0; y < S; y += 44) g.fillRect(0, y, S, 22);
      // tekstur rajut halus di atas belang
      g.globalAlpha = 0.12;
      g.fillStyle = "#000";
      for (let x = 0; x < S; x += 8) g.fillRect(x, 0, 2, S);
      break;
    case "knit":
      for (let x = 0; x < S; x += 16) {
        g.fillStyle = shade(base, 0.84);
        g.fillRect(x, 0, 4, S);
        g.fillStyle = shade(base, 1.06);
        g.fillRect(x + 7, 0, 3, S);
      }
      g.globalAlpha = 0.25;
      g.fillStyle = shade(base, 0.8);
      for (let y = 0; y < S; y += 12) for (let x = 0; x < S; x += 16) g.fillRect(x + 2, y, 10, 2);
      break;
    case "denim":
      g.globalAlpha = 0.22;
      g.strokeStyle = shade(base, 1.5);
      g.lineWidth = 1.5;
      for (let i = -S; i < S; i += 5) {
        g.beginPath();
        g.moveTo(i, S);
        g.lineTo(i + S, 0);
        g.stroke();
      }
      g.globalAlpha = 0.35;
      g.fillStyle = shade(base, 1.45);
      g.filter = "blur(14px)";
      g.fillRect(S * 0.25, S * 0.15, S * 0.4, S * 0.55);
      break;
    case "plaid":
      g.globalAlpha = 0.45;
      g.fillStyle = pc;
      for (let i = 0; i < S; i += 48) {
        g.fillRect(i, 0, 14, S);
        g.fillRect(0, i, S, 14);
      }
      g.globalAlpha = 0.3;
      g.fillStyle = shade(base, 0.6);
      for (let i = 24; i < S; i += 48) {
        g.fillRect(i, 0, 3, S);
        g.fillRect(0, i, S, 3);
      }
      break;
    case "gingham": {
      // kotak-kotak gingham taplak piknik: lajur tembus 50% + persilangan penuh (warna pola di atas dasar terang)
      const q = 32;
      g.fillStyle = pc;
      g.globalAlpha = 0.5;
      for (let i = 0; i < S; i += q * 2) {
        g.fillRect(i, 0, q, S);
        g.fillRect(0, i, S, q);
      }
      g.globalAlpha = 0.5;
      for (let x = 0; x < S; x += q * 2) for (let y = 0; y < S; y += q * 2) g.fillRect(x, y, q, q);
      break;
    }
    case "fishnet":
      // jaring diagonal rapat (kaus kaki jala)
      g.strokeStyle = pc;
      g.globalAlpha = 0.7;
      g.lineWidth = 4;
      for (let k = -S; k < S * 2; k += 30) {
        g.beginPath();
        g.moveTo(k, 0);
        g.lineTo(k + S, S);
        g.moveTo(k, 0);
        g.lineTo(k - S, S);
        g.stroke();
      }
      break;
    case "lace":
      g.strokeStyle = pc;
      g.globalAlpha = 0.35;
      g.lineWidth = 1.5;
      for (let y = 10; y < S; y += 20)
        for (let x = (y / 20) % 2 ? 10 : 0; x < S; x += 20) {
          g.beginPath();
          g.arc(x, y, 4 + r() * 2, 0, Math.PI * 2);
          g.stroke();
          g.beginPath();
          g.arc(x, y, 2, 0, Math.PI * 2);
          g.stroke();
        }
      break;
  }
  g.restore();
};

export const cloth = (base: string, kind: Kind, print: Print = "none", accent = "#1a1a1a", cuff?: string, pattern: Pattern = "none", pc = "#222222") => {
  const key = `${base}|${kind}|${print}|${accent}|${cuff ?? ""}|${pattern}|${pc}`;
  let m = mats.get(key);
  if (m) return m;
  const c = document.createElement("canvas");
  c.width = c.height = S * K;
  const g = c.getContext("2d")!;
  g.scale(K, K);
  const r = mulberry32([...key].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0);
  g.fillStyle = base;
  g.fillRect(0, 0, S, S);
  // gradasi lembut atas terang → bawah sedikit gelap (bacaan volume)
  const grd = g.createLinearGradient(0, 0, 0, S);
  grd.addColorStop(0, "rgba(255,255,255,0.08)");
  grd.addColorStop(1, "rgba(0,0,0,0.1)");
  g.fillStyle = grd;
  g.fillRect(0, 0, S, S);
  paintPattern(g, base, pattern, pc, r);
  switch (kind) {
    case "shirtFront":
    case "shirtBack":
      folds(g, base, r, 9, true);
      folds(g, base, r, 4, false);
      if (kind === "shirtFront") {
        paintPrint(g, base, print, accent);
        // kerah leher bundar
        g.strokeStyle = shade(base, 0.72);
        g.lineWidth = 9;
        g.beginPath();
        g.ellipse(S / 2, -4, S * 0.17, S * 0.1, 0, 0, Math.PI);
        g.stroke();
      }
      hem(g, base, S - 16, 16);
      break;
    case "shirtSide":
      folds(g, base, r, 5, true);
      hem(g, base, S - 16, 16);
      break;
    case "sleeve":
      folds(g, base, r, 5, false);
      hem(g, base, S - 26, 26);
      break;
    case "pantsFront":
    case "pantsBack":
    case "pantsSide":
      folds(g, base, r, 8, true);
      // kerutan lutut & pergelangan
      g.save();
      g.globalAlpha = 0.45;
      g.filter = `blur(${4 * K}px)`;
      g.strokeStyle = shade(base, 0.7);
      g.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        const y = S * (0.48 + i * 0.06) + (r() - 0.5) * 8;
        g.beginPath();
        g.moveTo(S * 0.1, y);
        g.quadraticCurveTo(S * 0.5, y + (r() - 0.5) * 22, S * 0.9, y + (r() - 0.5) * 10);
        g.stroke();
      }
      g.restore();
      if (cuff) {
        g.fillStyle = cuff;
        g.globalAlpha = 0.85;
        g.fillRect(0, S * 0.74, S, S * 0.05);
        g.globalAlpha = 1;
      }
      if (kind === "pantsSide") {
        g.fillStyle = shade(base, 0.8);
        g.fillRect(S / 2 - 2, 0, 4, S);
      }
      break;
    case "plain":
      folds(g, base, r, 3, true);
      paintPrint(g, base, print, accent);
      break;
  }
  // anyaman halus + setik ganda di atas keliman
  g.globalAlpha = 0.022;
  for (let q = 0; q < S; q += 1.5) { g.fillStyle = q % 3 ? "#000" : "#fff"; g.fillRect(0, q, S, 0.75); g.fillRect(q, 0, 0.75, S); }
  g.globalAlpha = 1;
  if (kind !== "plain") {
    g.strokeStyle = shade(base, lum(base) > 0.3 ? 0.72 : 1.5); g.lineWidth = 0.9; g.setLineDash([4, 2.6]);
    for (const y of kind === "sleeve" ? [S - 30, S - 34] : kind.startsWith("shirt") ? [S - 20, S - 24] : [S - 12]) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }
    g.setLineDash([]);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  // kain: lipatan & anyaman halus timbul lewat peta normal, bukan lewat noda gelap di warna
  m = new MeshStandardMaterial({ map: t, roughness: 0.78, metalness: 0, normalMap: normalFrom(c, 1.7, 256) });
  mats.set(key, m);
  return m;
};

/** Array 6 sisi untuk kotak badan: urutan +x, −x, +y, −y, +z (depan), −z (belakang). */
export const shirtMats = (base: string, print: Print = "none", accent = "#1a1a1a", pattern: Pattern = "none", pc?: string) => {
  const side = cloth(base, "shirtSide", "none", "", undefined, pattern, pc);
  const plain = cloth(base, "plain", "none", "", undefined, pattern, pc);
  return [side, side, plain, plain, cloth(base, "shirtFront", print, accent, undefined, pattern, pc), cloth(base, "shirtBack", "none", "", undefined, pattern, pc)];
};
export const pantsMats = (base: string, cuff?: string, pattern: Pattern = "none", pc?: string) => {
  const side = cloth(base, "pantsSide", "none", "", cuff, pattern, pc);
  const plain = cloth(base, "plain", "none", "", undefined, pattern, pc);
  return [side, side, plain, plain, cloth(base, "pantsFront", "none", "", cuff, pattern, pc), cloth(base, "pantsBack", "none", "", cuff, pattern, pc)];
};
export const sleeveMats = (base: string, pattern: Pattern = "none", pc?: string) => {
  const s = cloth(base, "sleeve", "none", "", undefined, pattern, pc);
  const plain = cloth(base, "plain", "none", "", undefined, pattern, pc);
  return [s, s, plain, plain, s, s];
};
export { shade as clothShade };
