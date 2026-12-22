// Kepala balok bersudut tumpul + wajah stiker 2D di sisi depan (gaya avatar game klasik).
// Kepala = RoundedBox; grup material BoxGeometry: 0 +x, 1 −x, 2 +y, 3 −y, 4 +z (depan/wajah), 5 −z.
// Wajah dilukis di kanvas dalam satuan dunia (1 satuan = PX piksel), pusat kanvas = pusat sisi depan.
import { CanvasTexture, Color, MeshStandardMaterial, SRGBColorSpace, type Material } from "three";
import { box } from "./geo.ts";
import { plastic } from "./mats.ts";

/** Ukuran kepala. `r` (setengah lebar) dipertahankan untuk kode lama yang memakainya. */
export const HEAD = { w: 1.3, h: 1.24, d: 1.22, bevel: 0.2, r: 0.65 };

export const headGeometry = () => box(HEAD.w, HEAD.h, HEAD.d, HEAD.bevel, 5);

export type Expr =
  | "neutral" | "smile" | "grin" | "shock" | "determined" | "angry" | "cry" | "calm"
  | "worried" | "smug" | "think" | "nervous" | "happy" | "sad" | "wink" | "pout"
  | "sleep" | "dazed" | "fired";

/** Gaya mata: classic (oval hitam), anime (besar berkilau + bulu mata), star (anime + kilau bintang),
 *  droopy (setengah terpejam, sayu), sharp (sipit tajam). Gaya alis: thick, thin, none. */
export type EyeStyle = "classic" | "anime" | "star" | "droopy" | "sharp";
export type BrowStyle = "thick" | "thin" | "none";
/** Aksen wajah opsional (bukan ekspresi): pipi merona, bintik, plester di pipi. */
export type FaceExtra = "none" | "blush" | "freckles" | "blushFreckles" | "bandage" | "scar";
/** Bentuk mulut santai: "cat" = mulut kucing ω (":3") untuk neutral/smile/calm/wink. */
export type MouthStyle = "normal" | "cat";

const PX = 420; // piksel per satuan dunia
const CW = Math.round(HEAD.w * PX);
const CH = Math.round(HEAD.h * PX);
const cache = new Map<string, Material[]>();

const paintFace = (g: CanvasRenderingContext2D, skin: string, expr: Expr, extra: FaceExtra, es: EyeStyle, bs: BrowStyle, bags = false, inkCol?: string, mouth: MouthStyle = "normal", talk = 0) => {
  const cute = es === "anime" || es === "star" || es === "droopy";
  const ms = cute ? 0.62 : 1; // mulut lebih kecil untuk wajah imut
  g.fillStyle = skin;
  g.fillRect(0, 0, CW, CH);
  const cx = CW / 2;
  const cy = CH / 2 + 0.03 * PX; // sedikit di bawah tengah
  const X = (x: number) => cx + x * PX;
  const Y = (y: number) => cy - y * PX; // y dunia ke atas
  const u = (n: number) => n * PX;
  g.lineCap = "round";
  g.lineJoin = "round";
  const ink = inkCol ?? "#141012";
  const mouthIn = inkCol ? "#05070a" : "#3b0f14";
  const ex = 0.2, ey = 0.04;

  const stroke = (w: number, col = ink) => {
    g.strokeStyle = col;
    g.lineWidth = u(w);
    g.stroke();
  };
  const oval = (x: number, y: number, rx: number, ry: number, col = ink, rot = 0) => {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(X(x), Y(y), u(rx), u(ry), rot, 0, Math.PI * 2);
    g.fill();
  };
  /** Alis tebal: dari dalam (x 0.1) ke luar (x 0.32); inner/outer = naik(+)/turun(−). */
  const brow = (s: -1 | 1, inner: number, outer: number, arch = 0.02) => {
    if (bs === "none") return;
    const y0 = cute ? 0.3 : 0.24;
    if (bs === "thin") {
      g.beginPath();
      g.moveTo(X(s * 0.11), Y(y0 + inner));
      g.quadraticCurveTo(X(s * 0.22), Y(y0 + (inner + outer) / 2 + arch), X(s * 0.32), Y(y0 + outer));
      stroke(0.022, "#3a2a28");
      return;
    }
    g.beginPath();
    g.moveTo(X(s * 0.09), Y(y0 + inner));
    g.quadraticCurveTo(X(s * 0.21), Y(y0 + (inner + outer) / 2 + arch), X(s * 0.33), Y(y0 + outer));
    stroke(0.055);
  };
  /** Mata oval hitam + titik kilau + bayangan tipis di bawah (ciri wajah stiker klasik). */
  const eye = (s: -1 | 1, ry = 0.085, look = 0) => {
    if (es !== "classic") return fancyEye(s, ry / 0.085, look);
    g.save();
    g.globalAlpha = 0.18;
    g.beginPath();
    g.arc(X(s * ex), Y(ey - 0.02), u(0.085), 0.15 * Math.PI, 0.85 * Math.PI);
    stroke(0.03, "#6b3a2e");
    g.restore();
    oval(s * ex + look, ey, 0.058, ry * 1.08);
    oval(s * ex + look + 0.014, ey + ry * 0.42, 0.016, 0.02, "rgba(255,255,255,0.95)");
  };
  const eyes = (ry = 0.085, look = 0) => {
    eye(-1, ry, look);
    eye(1, ry, look);
  };
  /** Mata tertutup: lengkung ke atas (senang) atau ke bawah (sedih/tidur). */
  /** Mata bergaya (anime/star/droopy/sharp). k = skala tinggi dari ekspresi. */
  const fancyEye = (s: -1 | 1, k: number, look: number) => {
    const x = s * (cute ? 0.23 : ex) + look;
    const y = ey - (cute ? 0.03 : 0);
    if (es === "sharp") {
      const rx = 0.09, ry = 0.07 * k;
      g.save();
      g.beginPath();
      g.ellipse(X(x), Y(y), u(rx), u(ry), 0, 0, Math.PI * 2);
      g.fillStyle = "#ffffff";
      g.fill();
      g.clip();
      oval(x + s * -0.01, y - 0.005, 0.05, 0.065, "#2d2a2e");
      oval(x + s * -0.01, y - 0.005, 0.022, 0.028);
      oval(x + s * -0.01 - 0.015, y + 0.02, 0.012, 0.012, "rgba(255,255,255,0.9)");
      g.restore();
      g.beginPath();
      g.moveTo(X(x - rx * s), Y(y - 0.005));
      g.quadraticCurveTo(X(x), Y(y + ry * 1.5), X(x + rx * s * 1.1), Y(y + 0.012));
      stroke(0.022);
      return;
    }
    const rx = 0.085, ry = 0.11 * k;
    g.save();
    g.beginPath();
    g.ellipse(X(x), Y(y), u(rx), u(ry), 0, 0, Math.PI * 2);
    if (es === "droopy") {
      // kelopak atas turun miring ke luar: potong bagian atas iris
      g.save();
      g.clip();
      const iris = g.createLinearGradient(0, Y(y + ry), 0, Y(y - ry));
      iris.addColorStop(0, "#1c1820");
      iris.addColorStop(1, "#6a6270");
      g.fillStyle = iris;
      g.fillRect(X(x - rx), Y(y + ry), u(2 * rx), u(2 * ry));
      g.fillStyle = skin;
      g.beginPath();
      g.moveTo(X(x - rx * 1.2), Y(y + ry * 1.2));
      g.lineTo(X(x + rx * 1.2), Y(y + ry * 1.2));
      g.lineTo(X(x + rx * 1.2 * s), Y(y + ry * 0.05));
      g.lineTo(X(x - rx * 1.2 * s), Y(y + ry * 0.3));
      g.closePath();
      g.fill();
      g.restore();
      g.beginPath();
      g.moveTo(X(x - rx * 1.15 * s), Y(y + ry * 0.3));
      g.lineTo(X(x + rx * 1.2 * s), Y(y + ry * 0.02));
      stroke(0.026);
      oval(x + 0.02, y - ry * 0.35, 0.016, 0.016, "rgba(255,255,255,0.9)");
      g.restore();
      // kantung mata tipis
      g.save();
      g.globalAlpha = 0.25;
      g.beginPath();
      g.arc(X(x), Y(y - ry * 0.4), u(rx * 1.1), 0.2 * Math.PI, 0.8 * Math.PI);
      stroke(0.02, "#5a2e3a");
      g.restore();
      return;
    }
    g.clip();
    const iris = g.createLinearGradient(0, Y(y + ry), 0, Y(y - ry));
    iris.addColorStop(0, "#141018");
    iris.addColorStop(0.55, "#3c3646");
    iris.addColorStop(1, "#8c8496");
    g.fillStyle = iris;
    g.fillRect(X(x - rx), Y(y + ry), u(2 * rx), u(2 * ry));
    g.restore();
    // bulu mata atas tebal + kibasan luar
    g.beginPath();
    g.ellipse(X(x), Y(y), u(rx * 1.05), u(ry * 1.02), 0, Math.PI * 1.1, Math.PI * 1.9);
    stroke(0.03);
    g.beginPath();
    g.moveTo(X(x + s * rx * 0.95), Y(y + ry * 0.5));
    g.lineTo(X(x + s * rx * 1.4), Y(y + ry * 0.75));
    stroke(0.022);
    if (es === "star") {
      g.save();
      g.translate(X(x - 0.015), Y(y + ry * 0.3));
      g.fillStyle = "#ffffff";
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rr = u(i % 2 ? 0.012 : 0.04);
        g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      g.closePath();
      g.fill();
      g.restore();
    } else oval(x - 0.02, y + ry * 0.35, 0.026, 0.03, "rgba(255,255,255,0.95)");
    oval(x + 0.03, y - ry * 0.45, 0.012, 0.012, "rgba(255,255,255,0.85)");
  };
  const shut = (s: -1 | 1, happy: boolean) => {
    g.beginPath();
    if (happy) {
      g.moveTo(X(s * ex - 0.075), Y(ey - 0.02));
      g.quadraticCurveTo(X(s * ex), Y(ey + 0.09), X(s * ex + 0.075), Y(ey - 0.02));
    } else {
      g.moveTo(X(s * ex - 0.075), Y(ey + 0.02));
      g.quadraticCurveTo(X(s * ex), Y(ey - 0.06), X(s * ex + 0.075), Y(ey + 0.02));
    }
    stroke(0.035);
  };
  const arcMouth = (w0: number, depth: number, y = -0.26, lw = 0.038) => {
    const w = w0 * ms;
    if (cute) lw *= 0.75;
    g.beginPath();
    g.moveTo(X(-w), Y(y));
    g.quadraticCurveTo(X(0), Y(y - depth), X(w), Y(y));
    stroke(lw);
  };
  /** Mulut kucing ω (":3"): dua lengkung kecil berdampingan. Dipakai bila mouth = "cat". */
  const catMouth = (y = -0.25, open = 0) => {
    const w = 0.045;
    g.beginPath();
    g.moveTo(X(-2 * w), Y(y + 0.012));
    g.quadraticCurveTo(X(-w), Y(y - 0.05 - open), X(0), Y(y + 0.008));
    g.quadraticCurveTo(X(w), Y(y - 0.05 - open), X(2 * w), Y(y + 0.012));
    stroke(0.02);
  };
  const relaxed = (w0: number, depth: number, y?: number) => (mouth === "cat" ? catMouth(-0.25, depth > 0.05 ? 0.012 : 0) : arcMouth(w0, depth, y));
  /** Mulut terbuka berbentuk D dengan deret gigi atas dan lidah. */
  const openMouth = (w0: number, d0: number, y = -0.22) => {
    const w = w0 * ms, d = d0 * ms;
    g.beginPath();
    g.moveTo(X(-w), Y(y));
    g.lineTo(X(w), Y(y));
    g.quadraticCurveTo(X(w * 0.9), Y(y - d * 1.6), X(0), Y(y - d * 1.6));
    g.quadraticCurveTo(X(-w * 0.9), Y(y - d * 1.6), X(-w), Y(y));
    g.closePath();
    g.fillStyle = mouthIn;
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "#ffffff";
    g.fillRect(X(-w), Y(y), u(2 * w), u(d * 0.42));
    g.fillStyle = "#e0505a";
    g.beginPath();
    g.ellipse(X(0), Y(y - d * 1.5), u(w * 0.55), u(d * 0.6), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    stroke(0.03);
  };
  /** Gigi mengatup (meringis/gugup): persegi bulat putih dengan garis gigi. */
  const teeth = (w0: number, h0: number, y = -0.25, tilt = 0) => {
    const w = w0 * ms, h = h0 * ms;
    g.save();
    g.translate(X(0), Y(y));
    g.rotate(tilt);
    const r = u(h * 0.45);
    g.beginPath();
    g.roundRect(u(-w), u(-h / 2), u(2 * w), u(h), r);
    g.fillStyle = "#ffffff";
    g.fill();
    g.save();
    g.clip();
    g.beginPath();
    g.moveTo(u(-w), 0);
    g.lineTo(u(w), 0);
    for (let i = 1; i < 5; i++) {
      const x = -w + (2 * w * i) / 5;
      g.moveTo(u(x), u(-h / 2));
      g.lineTo(u(x), u(h / 2));
    }
    g.strokeStyle = "#8a8a8a";
    g.lineWidth = u(0.012);
    g.stroke();
    g.restore();
    g.beginPath();
    g.roundRect(u(-w), u(-h / 2), u(2 * w), u(h), r);
    g.strokeStyle = ink;
    g.lineWidth = u(0.03);
    g.stroke();
    g.restore();
  };

  switch (expr) {
    case "neutral":
      eyes();
      brow(-1, 0, 0);
      brow(1, 0, 0);
      relaxed(0.09, 0.025);
      break;
    case "smile":
      eyes();
      brow(-1, 0.01, -0.01);
      brow(1, 0.01, -0.01);
      relaxed(0.15, 0.09, -0.22);
      break;
    case "happy":
      shut(-1, true);
      shut(1, true);
      brow(-1, 0.03, 0);
      brow(1, 0.03, 0);
      openMouth(0.15, 0.07);
      break;
    case "grin":
      eyes();
      brow(-1, 0.02, -0.01);
      brow(1, 0.02, -0.01);
      openMouth(0.17, 0.08);
      break;
    case "wink":
      eye(-1);
      shut(1, true);
      brow(-1, 0.02, 0);
      brow(1, 0.05, 0.02);
      relaxed(0.14, 0.08, -0.22);
      break;
    case "shock":
      for (const s of [-1, 1] as const) {
        oval(s * ex, ey, 0.1, 0.11, "#ffffff");
        g.beginPath();
        g.ellipse(X(s * ex), Y(ey), u(0.1), u(0.11), 0, 0, Math.PI * 2);
        stroke(0.028);
        oval(s * ex, ey, 0.035, 0.04);
      }
      brow(-1, 0.1, 0.07);
      brow(1, 0.1, 0.07);
      oval(0, -0.29, 0.07, 0.09, mouthIn);
      break;
    case "determined":
      eyes(0.07);
      brow(-1, -0.05, 0.03, 0);
      brow(1, -0.05, 0.03, 0);
      g.beginPath();
      g.moveTo(X(-0.11), Y(-0.26));
      g.quadraticCurveTo(X(0.02), Y(-0.27), X(0.13), Y(-0.23));
      stroke(0.038);
      break;
    case "angry":
      eyes(0.065);
      brow(-1, -0.09, 0.04, 0);
      brow(1, -0.09, 0.04, 0);
      teeth(0.13, 0.085, -0.27);
      break;
    case "cry":
      shut(-1, false);
      shut(1, false);
      brow(-1, 0.08, -0.02);
      brow(1, 0.08, -0.02);
      g.fillStyle = "#4fb3f0";
      for (const s of [-1, 1]) g.fillRect(X(s * ex - 0.025), Y(ey - 0.04), u(0.05), u(0.3));
      openMouth(0.11, 0.06, -0.26);
      break;
    case "sad":
      eyes(0.075);
      brow(-1, 0.08, -0.03);
      brow(1, 0.08, -0.03);
      arcMouth(0.1, -0.05, -0.3);
      break;
    case "calm":
      shut(-1, true);
      shut(1, true);
      brow(-1, 0, 0);
      brow(1, 0, 0);
      relaxed(0.12, 0.06);
      break;
    case "worried":
      eyes();
      brow(-1, 0.08, -0.02);
      brow(1, 0.08, -0.02);
      oval(0, -0.27, 0.05, 0.035, mouthIn);
      break;
    case "nervous":
      eyes(0.085, 0.01);
      brow(-1, 0.07, -0.02);
      brow(1, -0.02, 0.03, 0);
      teeth(0.13, 0.085, -0.27, -0.05);
      break;
    case "smug":
      eyes(0.065);
      brow(-1, 0, 0);
      brow(1, -0.05, 0.05);
      g.beginPath();
      g.moveTo(X(-0.07), Y(-0.26));
      g.quadraticCurveTo(X(0.06), Y(-0.29), X(0.16), Y(-0.2));
      stroke(0.038);
      break;
    case "pout":
      // "marah imut": alis menukik, mata besar, mulut cemberut kecil
      eyes(0.095);
      brow(-1, -0.07, 0.03, -0.01);
      brow(1, -0.07, 0.03, -0.01);
      arcMouth(0.07, -0.035, -0.27);
      break;
    case "think":
      eyes(0.085, 0.02);
      brow(-1, 0.03, 0.01);
      brow(1, -0.05, 0.04);
      g.beginPath();
      g.moveTo(X(-0.06), Y(-0.27));
      g.lineTo(X(0.09), Y(-0.24));
      stroke(0.038);
      break;
    case "sleep":
      // tidur: mata terpejam turun, mulut "o" kecil
      shut(-1, false);
      shut(1, false);
      brow(-1, 0, -0.01);
      brow(1, 0, -0.01);
      oval(0, -0.27, 0.035, 0.03, mouthIn);
      break;
    case "dazed":
      // pingsan: mata silang X, mulut bergelombang
      for (const s of [-1, 1] as const) {
        const x = s * (cute ? 0.22 : ex);
        g.beginPath();
        g.moveTo(X(x - 0.06), Y(ey + 0.06));
        g.lineTo(X(x + 0.06), Y(ey - 0.06));
        g.moveTo(X(x - 0.06), Y(ey - 0.06));
        g.lineTo(X(x + 0.06), Y(ey + 0.06));
        stroke(0.032);
      }
      g.beginPath();
      g.moveTo(X(-0.12), Y(-0.27));
      for (let i = 1; i <= 6; i++) g.lineTo(X(-0.12 + i * 0.04), Y(-0.27 + (i % 2 ? 0.025 : -0.015)));
      stroke(0.03);
      break;
    case "fired": {
      // semangat membara: mata api oranye
      for (const s of [-1, 1] as const) {
        const x = s * (cute ? 0.22 : ex);
        g.fillStyle = "#ff5a1a";
        g.beginPath();
        g.moveTo(X(x - 0.08), Y(ey - 0.07));
        g.quadraticCurveTo(X(x - 0.09), Y(ey + 0.08), X(x - 0.02), Y(ey + 0.15));
        g.quadraticCurveTo(X(x), Y(ey + 0.06), X(x + 0.04), Y(ey + 0.13));
        g.quadraticCurveTo(X(x + 0.1), Y(ey + 0.04), X(x + 0.08), Y(ey - 0.07));
        g.closePath();
        g.fill();
        oval(x, ey - 0.01, 0.045, 0.05, "#ffe14a");
        oval(x, ey - 0.02, 0.02, 0.025, "#ffffff");
      }
      brow(-1, -0.08, 0.04, 0);
      brow(1, -0.08, 0.04, 0);
      openMouth(0.15, 0.07);
      break;
    }
  }

  // bicara: tutup mulut ekspresi dengan kulit, lalu gambar mulut terbuka 1..3
  if (talk) {
    g.fillStyle = skin;
    g.fillRect(X(-0.21), Y(-0.165), u(0.42), u(0.26));
    openMouth([0, 0.07, 0.1, 0.12][talk], [0, 0.028, 0.055, 0.085][talk], -0.215);
  }

  if (bags) {
    for (const s of [-1, 1]) {
      const x = s * (cute ? 0.23 : ex);
      oval(x, ey - (cute ? 0.17 : 0.13), 0.1, 0.04, "rgba(70,35,90,0.5)");
      oval(x, ey - (cute ? 0.2 : 0.16), 0.08, 0.025, "rgba(70,35,90,0.35)");
    }
  }

  if (extra === "blush" || extra === "blushFreckles") {
    for (const s of [-1, 1]) oval(s * 0.33, -0.12, 0.08, 0.04, "rgba(240,110,110,0.35)");
  }
  if (extra === "blushFreckles") {
    for (const s of [-1, 1]) for (const [dx, dy] of [[-0.03, 0.01], [0.01, -0.02], [0.04, 0.015], [0.0, 0.035]]) oval(s * (0.31 + dx), -0.11 + dy, 0.009, 0.009, "rgba(150,70,55,0.7)");
  } else if (extra === "freckles") {
    for (const s of [-1, 1]) for (const [dx, dy] of [[0, 0], [0.05, 0.03], [0.07, -0.02], [-0.04, -0.03]]) oval(s * (0.3 + dx), -0.1 + dy, 0.011, 0.011, "rgba(120,60,40,0.55)");
  } else if (extra === "scar") {
    // goresan merah di pipi (bekas luka gaya stiker)
    g.strokeStyle = "rgba(190,30,40,0.85)";
    g.lineCap = "round";
    for (const [x0, y0, x1, y1, w] of [[-0.42, -0.02, -0.3, -0.1, 0.018], [-0.44, -0.08, -0.33, -0.15, 0.014], [-0.4, -0.14, -0.31, -0.2, 0.012], [-0.37, 0.03, -0.32, -0.01, 0.01]] as const) {
      g.beginPath();
      g.moveTo(X(x0), Y(y0));
      g.lineTo(X(x1), Y(y1));
      g.lineWidth = u(w);
      g.stroke();
    }
    for (const [x, y] of [[-0.29, -0.05], [-0.45, -0.17], [-0.35, -0.23]]) oval(x, y, 0.008, 0.008, "rgba(190,30,40,0.8)");
  } else if (extra === "bandage") {
    g.save();
    g.translate(X(0.33), Y(-0.1));
    g.rotate(-0.5);
    g.fillStyle = "#e9c9a0";
    g.beginPath();
    g.roundRect(u(-0.1), u(-0.035), u(0.2), u(0.07), u(0.03));
    g.fill();
    g.strokeStyle = "rgba(0,0,0,0.25)";
    g.lineWidth = u(0.008);
    g.stroke();
    g.restore();
  }
};

/** Material kepala (array 6 sisi): kulit polos + sisi depan berwajah. */
/** `ink`: warna garis wajah (default hitam); untuk kulit sangat gelap pakai abu terang agar ekspresi terbaca. */
export const faceMaterial = (skin: string, expr: Expr, extra: FaceExtra = "none", es: EyeStyle = "classic", bs: BrowStyle = "thick", bags = false, ink?: string, mouth: MouthStyle = "normal", talk = 0): Material[] => {
  const key = `${skin}|${expr}|${extra}|${es}|${bs}|${bags}|${ink ?? ""}|${mouth}|${talk}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = CW;
  c.height = CH;
  paintFace(c.getContext("2d")!, skin, expr, extra, es, bs, bags, ink, mouth, talk);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  const front = new MeshStandardMaterial({ map: tex, color: new Color("#ffffff"), roughness: 0.55, metalness: 0 });
  const s = plastic(skin, 0.55);
  const arr = [s, s, s, s, front, s];
  cache.set(key, arr);
  return arr;
};
