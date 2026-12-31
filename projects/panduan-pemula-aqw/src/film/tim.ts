// Class, senjata, rambut, NPC, dan monster film comeback (sebagian dibawa dari film class wajib). Armor dan senjata = gambar asli AQW Wiki (dipotong scripts/gambar.py).
import { daftarKelas, daftarSenjata, daftarBoss, potongan, Gaya, IMGEL, u_, CL } from "./cast";
import type { Gear, Outfit, Pen } from "./toon";
import { wajahHelm } from "./toon";

// ---------------- rambut: tiap class beda ----------------
/** StoneCrusher: mohawk */
const MOHAWK: Gaya = { depan: [[-22, -46], [-36, -60], [-34, -90, 1], [-16, -80], [-6, -108, 1], [10, -86], [28, -104, 1], [34, -80], [56, -84, 1], [46, -56], [30, -42], [14, -26, 1], [0, -42]], helai: [[-20, -54, -18, -66, -8, -84], [4, -50, 8, -66, 20, -84], [24, -50, 32, -62, 42, -72]] };
/** LightCaster: bob sebahu, poni disisir ke samping */
const BOB: Gaya = {
  belakang: [[-30, -60], [-60, -40], [-72, 0], [-75, 36], [-64, 62], [-44, 56, 1], [-20, 50], [20, 50], [44, 56, 1], [64, 62], [75, 36], [72, 0], [60, -40], [30, -60]],
  depan: [[10, -72], [-26, -69], [-54, -46], [-64, -8], [-65, 30], [-52, 54, 1], [-46, 22], [-44, -2], [-30, -20], [-6, -34], [16, -44, 1], [30, -26], [44, -4], [48, 22], [54, 52, 1], [65, 28], [64, -8], [54, -46], [34, -66]],
  helai: [[14, -58, -18, -48, -44, -18], [2, -62, -34, -50, -56, -6], [24, -58, 44, -38, 54, -4]],
};
/** Chrono ShadowHunter: acak-acakan */
const ACAK: Gaya = { depan: [[-54, 16, 1], [-64, -6], [-72, -30, 1], [-58, -40], [-62, -64, 1], [-38, -62], [-26, -86, 1], [-8, -70], [14, -90, 1], [26, -68], [52, -76, 1], [52, -52], [72, -44, 1], [62, -20], [60, -2], [52, 18, 1], [46, -6], [38, -22], [28, -4, 1], [18, -26], [4, -6, 1], [-8, -28], [-20, -6, 1], [-32, -28], [-42, -10]], helai: [[-40, -52, -36, -40, -34, -30], [-10, -62, -8, -48, -8, -34], [18, -62, 20, -46, 18, -32], [42, -52, 42, -40, 40, -28]] };
/** King's Echo: laki-laki, rambut dan jenggot cokelat pendek seperti Raja Alteon, memakai King Alteon's Crown (gambar wiki) */
const CAMBANG: Gaya = {
  depan: [[-20, -62], [-46, -50], [-56, -24], [-55, -4], [-51, 6, 1], [-46, -4], [-42, -20, 1], [-20, -26], [20, -26], [42, -20, 1], [46, -4], [51, 6, 1], [55, -4], [56, -24], [46, -50], [20, -62]], helai: [],
};
const JENGGOT: Gaya = { depan: [[-51, 12, 1], [-52, 28], [-45, 46], [-34, 58, 1], [-26, 60], [-18, 76, 1], [-8, 74], [2, 90, 1], [10, 74], [20, 75, 1], [27, 60], [35, 57, 1], [45, 46], [52, 28], [51, 12, 1], [43, 26], [30, 36], [14, 37], [0, 41, 1], [-14, 37], [-30, 36], [-43, 26]], helai: [[-28, 44, -22, 54, -17, 66], [-8, 50, -4, 62, 1, 78], [12, 48, 14, 58, 18, 68], [32, 42, 32, 48, 32, 54]] };
const RAJA = ((): Pick<Outfit, "kepala" | "belakang"> => {
  const r = potongan("#8a4d28", "#54290f", CAMBANG), j = potongan("#8a4d28", "#54290f", JENGGOT);
  return { kepala: (p, k) => {
    j.kepala!(p, k); r.kepala!(p, k); const im = IMGEL("crown"), g = p.g, L = 176 * k.u, T = L * (im.height / im.width) * 0.86, [x, y] = u_(k, -94, -10); g.save();
    if (p.rot) { const [A, cx, cy, dx = 0, dy = 0] = p.rot; g.translate(cx + dx, cy + dy); g.rotate(A); g.translate(-cx, -cy); } g.drawImage(im, x, y - T, L, T); g.restore();
  } };
})();
/** Dragon of Time: rambut putih menyala terurai di kedua sisi, memakai mahkota bertanduk Dragon of Time Helm (gambar wiki) */
const URAI: Gaya = {
  belakang: [[-30, -62], [-60, -40], [-72, 0], [-74, 40], [-86, 78], [-104, 104, 1], [-70, 96], [-50, 60], [50, 60], [64, 92], [82, 116, 1], [80, 70], [74, 40], [72, 0], [60, -40], [30, -62]], helaiB: [[-66, 10, -68, 46, -84, 86], [66, 10, 68, 46, 76, 90]],
  depan: [[0, -73], [-34, -65], [-58, -38], [-66, 0], [-70, 40], [-62, 74, 1], [-52, 36], [-46, 6, 1], [-40, -14], [-14, -30], [16, -30], [40, -14], [46, 6, 1], [53, 36], [66, 70, 1], [70, 36], [66, 0], [58, -38], [34, -65]], helai: [[-52, -30, -60, 0, -61, 46], [54, -30, 60, 0, 63, 44], [-34, -56, -46, -36, -50, -10], [36, -56, 46, -36, 50, -10]],
};
const WAKTU = ((): Pick<Outfit, "kepala" | "belakang"> => {
  const r = potongan("#fffdf0", "#efc052", URAI);
  return { belakang: r.belakang, kepala: (p, k) => {
    r.kepala!(p, k); const im = IMGEL("dot_tanduk"), g = p.g, L = 138 * k.u, T = L * (im.height / im.width), [x, y] = u_(k, -86, -2); g.save();
    if (p.rot) { const [A, cx, cy, dx = 0, dy = 0] = p.rot; g.translate(cx + dx, cy + dy); g.rotate(A); g.translate(-cx, -cy); } g.drawImage(im, x, y - T, L, T); g.restore();
  } };
})();
/** Arcana Invoker: duri ke atas */
const DURI: Gaya = { depan: [[-52, 10, 1], [-62, -16], [-84, -44, 1], [-56, -48], [-64, -90, 1], [-32, -70], [-20, -116, 1], [0, -78], [20, -116, 1], [32, -70], [64, -90, 1], [56, -48], [84, -44, 1], [62, -16], [52, 10, 1], [46, -14], [34, -36], [16, -28, 1], [0, -46], [-16, -28, 1], [-34, -36], [-46, -14]], helai: [[-20, -42, -22, -66, -20, -92], [20, -42, 22, -66, 20, -92], [-42, -34, -50, -52, -56, -72], [42, -34, 50, -52, 56, -72]] };
/** Paladin Chronomancer: kuncir samping */
const KUNCIR: Gaya = {
  belakang: [[-20, -62], [-46, -92], [-86, -96], [-108, -60], [-100, -10], [-114, 32, 1], [-84, 16], [-74, -20], [-70, -50], [-46, -54]], helaiB: [[-50, -74, -86, -74, -92, -8]], ikat: [-46, -66, "#ffcf4a"],
  depan: [[-54, 24, 1], [-62, -6], [-54, -44], [-28, -66], [4, -74], [36, -64], [56, -42], [62, -8], [54, 26, 1], [48, 4], [40, -16], [24, -6, 1], [18, -24], [-4, -34], [-26, -26], [-40, -12], [-48, 6]],
  helai: [[20, -58, -10, -52, -40, -34], [30, -50, 38, -36, 40, -22], [0, -64, -30, -56, -50, -36]],
};
/** Verus DoomKnight: panjang lurus, poni rata */
const LURUS: Gaya = {
  belakang: [[-30, -60], [-62, -36], [-71, 10], [-76, 44], [-72, 78, 1], [-46, 64], [0, 60], [46, 64], [72, 78, 1], [76, 44], [71, 10], [62, -36], [30, -60]], helaiB: [[-64, 14, -68, 40, -66, 66], [64, 14, 68, 40, 66, 66]],
  depan: [[0, -73], [-34, -65], [-58, -38], [-65, 0], [-63, 46, 1], [-52, 46, 1], [-48, -4, 1], [-24, -9, 1], [0, -11], [24, -9, 1], [48, -4, 1], [52, 46, 1], [63, 46, 1], [65, 0], [58, -38], [34, -65]],
  helai: [[-26, -58, -30, -36, -28, -16], [0, -62, 0, -40, 0, -18], [26, -58, 30, -36, 28, -16]],
};

/** Shaman: rambut pendek disisir ke belakang, satu kepang kecil di samping (pelindung bahunya harus tetap kelihatan) */
const KEPANG: Gaya = {
  belakang: [[-20, -64], [-54, -50], [-70, -16], [-68, 22, 1], [-56, 34], [-58, 58, 1], [-44, 44], [44, 44], [58, 40, 1], [68, 14], [70, -16], [54, -50], [20, -64]],
  depan: [[0, -80], [-34, -72], [-60, -46], [-67, -8], [-58, 18, 1], [-50, -6], [-38, -30], [-10, -46, 1], [2, -34], [30, -40], [46, -18], [52, 22, 1], [64, 4], [64, -26], [50, -56], [28, -74]],
  helai: [[-6, -70, -30, -58, -48, -28], [8, -72, 34, -58, 52, -28], [0, -64, 4, -54, 6, -44]],
};
// ---------------- senjata ----------------
daftarSenjata("tinju", "sc_fist", 1.05); daftarSenjata("cahaya", "celestial_staff", 2.3); daftarSenjata("pistol", "cs_gun", 0.8); daftarSenjata("raja", "king_sword", 1.95);
daftarSenjata("ana", "anagenesis", 2.2); daftarSenjata("palu", "pcm_hammer", 2.05); daftarSenjata("takdir", "fated_blade", 1.85);
daftarSenjata("mana", "mana_scepter", 1.95); daftarSenjata("gada", "mace", 1.95); daftarSenjata("naga", "rds", 2.0);
daftarSenjata("waktu", "dot_wing", 2.35); daftarSenjata("gauntlet", "titan_gauntlet2", 0.98); // gauntlet = sarung tangan: selalu searah lengan (cast.ts)

// ---------------- class ----------------
daftarKelas("sc", { armor: "stonecrusher", senjata: "tinju", kulit: "#f8c89a", kain: true, nomor: 31, rambut: potongan("#4a332a", "#241612", MOHAWK), sikap: { ang: -0.3, naik: [20, 14] }, pundak: [[48, 68], [142, 68], [150, 95], [140, 125], [116, 150], [100, 167], [74, 153], [48, 153]] });
daftarKelas("lc", { armor: "lightcaster", senjata: "cahaya", kain: true, nomor: 32, rambut: potongan("#d6e6ff", "#8fa8dc", BOB), sikap: { ang: -0.05, naik: [18, 12] }, pundak: [[62, 48], [150, 48], [153, 80], [160, 100], [167, 137], [152, 142], [150, 165], [125, 164], [97, 182], [62, 176]] });
daftarKelas("csh", { armor: "chrono", senjata: "pistol", kulit: "#edc4a0", kain: true, nomor: 33, rambut: potongan("#8a5a34", "#54321a", ACAK), sikap: { ang: -0.6, naik: [34, 11] }, pundak: [[70, 74], [128, 74], [136, 100], [134, 121], [122, 132], [93, 142], [80, 159], [70, 159]] });
daftarKelas("ke", { armor: "king", senjata: "raja", nomor: 34, kain: true, rambut: RAJA, pundak: [[16, 52], [80, 28], [105, 8], [130, 10], [150, 60], [156, 196], [128, 256], [113, 192], [116, 169], [90, 164], [66, 156], [34, 142]] });
daftarKelas("ai", { armor: "arcana", senjata: "ana", kulit: "#e9c0a4", nomor: 35, rambut: potongan("#c22a30", "#6a0f18", DURI), pundak: [[38, 108], [91, 46], [104, 76], [116, 70], [112, 97], [126, 97], [126, 126], [113, 124], [92, 141], [80, 148], [62, 147], [38, 142]] });
daftarKelas("pcm", { armor: "pcm", senjata: "palu", nomor: 36, kain: true, rambut: potongan("#e39243", "#a3561c", KUNCIR), sikap: { ang: -0.2, naik: [18, 11] }, pundak: [[10, 36], [92, 48], [119, 90], [106, 120], [99, 157], [44, 168], [10, 158]] });
daftarKelas("vdk", { armor: "verus", senjata: "takdir", kulit: "#e6cdb6", nomor: 37, rambut: potongan("#3a2c38", "#170f18", LURUS), pundak: [[0, 0], [104, 50], [112, 106], [126, 101], [132, 140], [126, 180], [113, 210], [100, 213], [58, 225], [10, 236], [0, 218]] });
const PDK = (P: number[][]) => P;
daftarKelas("sh", { armor: "shaman", senjata: "mana", kulit: "#e2ae84", kain: true, nomor: 41, rambut: potongan("#2f2a3a", "#16131f", KEPANG), sikap: { ang: -0.1, naik: [20, 12] }, pundak: PDK([[54, 104], [64, 97], [64, 86], [80, 76], [100, 72], [112, 71], [125, 53], [136, 28], [143, 45], [148, 72], [149, 100], [152, 126], [139, 147], [121, 160], [105, 180], [86, 164], [66, 158], [59, 136]]) });
daftarKelas("dot", { armor: "dot", senjata: "waktu", kulit: "#f6c69a", kain: true, nomor: 43, rambut: WAKTU, sikap: { ang: -0.12, naik: [20, 12] }, pundak: PDK([[108, 88], [140, 20], [155, 22], [165, 40], [180, 45], [212, 108], [222, 78], [232, 105], [237, 112], [245, 130], [243, 150], [236, 165], [225, 175], [206, 187], [190, 189.5], [187, 178], [179, 172], [168, 180.5], [122, 182], [118, 180], [117, 160], [122, 138], [116, 126]]) });
daftarKelas("ti", { armor: "titan", senjata: "gauntlet", kulit: "#e8bd98", nomor: 42, rambut: potongan("#f0c24a", "#a8761e", DURI), sikap: { ang: -0.3, naik: [18, 12] }, pundak: PDK([[64, 88], [107, 91], [124, 97], [134, 112], [138, 134], [130, 152], [112, 150], [100, 148], [88, 137], [71, 128], [67, 118]]) });
// ---------------- NPC, monster, naga: tinggi (meter), gerak, titik tumpu ----------------
for (const [n, h, px] of [["artix", 2.35, 0.32], ["victoria", 2.1, 0.45], ["mdrakath", 2.35, 0.35], ["rayst", 2.1, 0.5]] as const) daftarBoss(n, h, 0, px, 0.02, true);
daftarBoss("gorilla", 2.0, 0, 0.55, 0.02, true); daftarBoss("makai", 1.7, 0, 0.5, 0.02); daftarBoss("corvak", 4.6, 0, 0.5, 0.02, true); daftarBoss("reddragon", 3.3, 0, 0.4, 0.04, true);
// boss Ultra: titik tumpu = kaki badannya (sayap, ekor, dan singgasana melebar ke satu sisi)
daftarBoss("nulgath", 3.9, 0, 0.4, 0.02, true); daftarBoss("darkon", 3.75, 0, 0.7, 0.02, true); daftarBoss("sepulchure", 3.6, 0, 0.7, 0.03, true); daftarBoss("gramiel", 4.1, 0, 0.5, 0.02, true); daftarBoss("udage", 3.1, 0, 0.68, 0.04, true); daftarBoss("udrakath", 3.2, 0, 0.32, 0.03, true);

// ================ film comeback ================
/** Mage: belah tengah, ujung bergelombang */
const GELOMBANG: Gaya = {
  belakang: [[-28, -60], [-58, -40], [-68, -4], [-66, 30], [-52, 46, 1], [52, 46, 1], [66, 30], [68, -4], [58, -40], [28, -60]],
  depan: [[0, -76], [-34, -66], [-60, -40], [-69, 0], [-62, 34, 1], [-52, 14], [-48, -10], [-34, -30], [-6, -48, 1], [4, -48, 1], [32, -30], [46, -8], [52, 16], [62, 36, 1], [69, 0], [60, -40], [34, -66]],
  helai: [[-6, -64, -36, -52, -52, -14], [6, -64, 36, -52, 54, -12], [-20, -62, -46, -46, -58, 6]],
};
/** DoomKnight 15 tahun: rambut putih pendek acak, matanya tetap kelihatan */
const SEPUH: Gaya = { depan: [[-54, 12, 1], [-64, -12], [-76, -30, 1], [-60, -44], [-58, -76, 1], [-34, -66], [-14, -94, 1], [4, -72], [30, -92, 1], [38, -64], [66, -66, 1], [58, -40], [74, -20, 1], [60, -6], [54, 14, 1], [46, -10], [30, -30], [16, -12, 1], [2, -34], [-14, -14, 1], [-28, -34], [-44, -12]], helai: [[-34, -56, -38, -42, -34, -28], [0, -64, 4, -50, 2, -36], [32, -56, 36, -44, 34, -30]] };
daftarSenjata("tongkat", "default_staff", 2.1); daftarSenjata("malig", "dk_sword", 2.3);
daftarKelas("mage", { armor: "mage1", senjata: "tongkat", kulit: "#f3c79c", kain: true, nomor: 51, rambut: potongan("#b5672f", "#6d3816", GELOMBANG), sikap: { ang: -0.05, naik: [18, 12] }, pundak: PDK([[97.7, 99.6], [121.1, 97.7], [134.8, 113.3], [139.8, 136.7], [132.8, 171.9], [127.0, 195.3], [99.6, 190.6], [64.5, 169.9], [50.8, 164.1], [50.8, 150.4], [66.4, 134.8], [84.0, 111.3]]) });
daftarKelas("dk", { armor: "dk_m", senjata: "malig", kulit: "#e3cbbb", nomor: 52, rambut: potongan("#eceaf6", "#a79cc8", SEPUH), sikap: { ang: -0.4, naik: [18, 11] }, pundak: PDK([[65.0, 160.1], [99.8, 204.2], [111.4, 206.5], [99.8, 160.1], [106.7, 60.3], [143.9, 113.7], [134.6, 162.4], [150.8, 146.2], [185.6, 160.1], [206.5, 197.2], [190.3, 222.7], [197.2, 245.9], [178.7, 271.5], [150.8, 252.9], [116.0, 264.5], [89.1, 284.0], [97.4, 232.0], [83.5, 218.1], [85.8, 181.0]]) });

/** pemain di depan komputer (warnet, rumah): kaos biasa, rambut beda-beda, tanpa armor */
const kaos = (jacket: string, pants: string, hair: string, garis: string, g: Gaya, skin: string): Outfit => { const r = potongan(hair, garis, g); return { jacket, pants, boots: "#f4f1ea", skin, kepala: r.kepala, belakang: r.belakang }; };
export const PEMAIN: Record<string, Outfit> = {
  biru: kaos("#2f78d6", "#33405e", "#2a2230", "#120d16", ACAK, "#e6b88c"), merah: kaos("#d23b48", "#3b3f52", "#3a2620", "#190f0c", KLIMIS2(), "#d9a273"),
  hijau: kaos("#3fa35b", "#4a4038", "#241c26", "#0f0a12", MOHAWK, "#f0c79f"), pink: kaos("#e0317f", "#2f4a63", "#5a3426", "#2b1710", BOB, "#f3cba4"), kuning: kaos("#e8a92c", "#2d3a55", "#1f1a24", "#0c090f", KUNCIR, "#e2ae84"),
};
function KLIMIS2(): Gaya { return { depan: [[-50, 6, 1], [-62, -18], [-56, -48], [-30, -72], [6, -80], [44, -72, 1], [62, -46], [60, -16], [52, 6, 1], [48, -16], [40, -34], [10, -44], [-22, -38], [-42, -22]], helai: [[-34, -54, 4, -66, 44, -56], [-42, -40, -4, -54, 48, -42]] }; }

/** 12 Chaos Lord menurut urutan cerita; yang ke-13 sengaja hanya siluet (barang/lord13) */
export const LORD = ["cl01_escherion", "cl02_xiang", "cl03_vath", "cl04_kitsune", "cl05_wolfwing", "cl06_kimberly", "cl07_ledgermayne", "cl08_tibicenas", "cl09_khasaanda", "cl10_iadoa", "cl11_lionfang", "cl12_alteon"];
// [tinggi meter, titik tumpu mendatar = tengah badan] (pedang, sayap, dan ekor melebar ke satu sisi)
const LT: [number, number][] = [[2.7, 0.52], [2.5, 0.52], [2.3, 0.42], [2.7, 0.72], [2.5, 0.45], [2.2, 0.5], [3.0, 0.5], [3.1, 0.6], [2.9, 0.55], [2.4, 0.5], [2.9, 0.68], [2.9, 0.45]];
LORD.forEach((n, i) => daftarBoss(n, LT[i][0], 0, LT[i][1], 0.02, n !== "cl08_tibicenas"));
daftarBoss("gravelyn", 2.35, 0, 0.68, 0.02, true); daftarBoss("tanuki", 1.75, 0, 0.36, 0.02, true); daftarBoss("raja1", 2.6, 0, 0.5, 0.02, true); daftarBoss("raja2", 2.6, 0, 0.62, 0.02, true); daftarBoss("cysero1", 2.25, 0, 0.5, 0.01, true); daftarBoss("twilly1", 0.95, 0, 0.6, 0.02, true); daftarBoss("twilly_pet", 0.95, 0, 0.68, 0.02, true);

// ================ film panduan pemula ================
/** Oracle: panjang disisir ke samping, ujungnya melengkung */
const SAMPING: Gaya = {
  belakang: [[-28, -60], [-60, -38], [-70, 0], [-74, 40], [-84, 74], [-70, 98, 1], [-48, 78], [-40, 56], [40, 56], [58, 78, 1], [70, 40], [70, 0], [60, -38], [28, -60]], helaiB: [[-62, 10, -68, 44, -72, 82], [62, 6, 66, 32, 62, 62]],
  depan: [[22, -76], [-14, -76], [-46, -58], [-63, -22], [-66, 22], [-58, 50, 1], [-50, 18], [-44, -6], [-24, -18], [4, -28], [28, -44, 1], [40, -26], [48, 0], [53, 30, 1], [65, 10], [63, -24], [50, -56]], helai: [[24, -62, -14, -54, -44, -14], [16, -68, -30, -56, -56, 0], [32, -60, 48, -38, 56, 0]],
};
/** Eternal Inversionist: jambul miring ke satu sisi */
const MIRING: Gaya = { depan: [[-54, 8, 1], [-62, -20], [-56, -50], [-34, -68], [-4, -80], [34, -104, 1], [40, -84], [74, -88, 1], [62, -60], [82, -44, 1], [62, -24], [56, 10, 1], [48, -12], [34, -26], [40, -4, 1], [12, -30], [16, -10, 1], [-14, -32], [-38, -26], [-46, -10]], helai: [[-32, -56, 0, -72, 32, -88], [-22, -42, 20, -60, 62, -72], [6, -40, 40, -48, 70, -40]] };
/** Imperial Chunin: disanggul tinggi dengan ikat merah */
const SANGGUL: Gaya = {
  belakang: [[-16, -66], [-30, -84], [-28, -112], [0, -126], [28, -112], [30, -84], [16, -66]], helaiB: [[-14, -84, -8, -104, 6, -114]], ikat: [0, -76, "#c8242c"],
  depan: [[0, -74], [-34, -66], [-58, -40], [-64, -8], [-58, 20, 1], [-49, -4], [-42, -24], [-16, -40], [0, -32, 1], [16, -40], [42, -24], [49, -4], [58, 20, 1], [64, -8], [58, -40], [34, -66]], helai: [[-6, -66, -34, -52, -48, -22], [6, -66, 34, -52, 48, -22]],
};
/** Master Ranger: gondrong diikat belakang */
const GONDRONG: Gaya = {
  belakang: [[-20, -60], [-56, -44], [-70, -14], [-82, 20], [-104, 44, 1], [-78, 44], [-62, 30], [-54, 6], [54, 6], [66, -14], [54, -44], [20, -60]],
  depan: [[-52, 22, 1], [-63, -4], [-62, -38], [-42, -64], [-20, -78, 1], [-2, -70], [22, -82, 1], [34, -66], [56, -48], [64, -14], [54, 18, 1], [48, -8], [36, -28], [24, -14, 1], [8, -36], [-10, -20, 1], [-24, -36], [-38, -16, 1], [-46, -4]], helai: [[-28, -60, -38, -46, -42, -26], [2, -62, 4, -48, 0, -30], [28, -62, 38, -46, 38, -30]],
};
daftarSenjata("menang", "victory", 2.0); daftarSenjata("jaya", "glory", 2.1); daftarSenjata("putus", "despair", 2.1); daftarSenjata("awe", "awe", 2.15); daftarSenjata("mts", "mts", 2.35);
daftarKelas("or", { armor: "oracle", senjata: "tongkat", kulit: "#d9a06c", kain: true, nomor: 61, rambut: potongan("#e8e4f4", "#9d94bd", SAMPING), sikap: { ang: -0.05, naik: [18, 12] }, pundak: PDK([[80, 88], [94, 84], [108, 94], [108, 200], [92, 200], [88, 178], [80, 165], [78, 150], [86, 132], [86, 118]]) });
daftarKelas("ei", { armor: "inversi", senjata: "awe", kulit: "#f3c39a", kain: true, nomor: 62, rambut: potongan("#4fc7e8", "#1f6f96", MIRING), sikap: { ang: -0.35, naik: [18, 12] }, pundak: PDK([[60, 112], [64, 96], [74, 86], [104, 78], [124, 82], [124, 158], [104, 158], [92, 152], [78, 144], [64, 133]]) });
daftarKelas("ic", { armor: "chunin", senjata: "jaya", kulit: "#f0c9a2", kain: true, nomor: 63, rambut: potongan("#1f1b26", "#0b0910", SANGGUL), sikap: { ang: -0.35, naik: [18, 12] }, pundak: PDK([[60, 110], [122, 106], [134, 120], [134, 164], [52, 160], [50, 148], [60, 138]]) });
daftarKelas("mr", { armor: "ranger", senjata: "menang", kulit: "#e7b98e", kain: true, nomor: 64, rambut: potongan("#7a4a24", "#46270f", GONDRONG), sikap: { ang: -0.35, naik: [18, 12] }, pundak: PDK([[52, 128], [84, 92], [118, 86], [128, 110], [124, 168], [68, 174], [54, 156]]) });
// NPC, monster, peti
for (const [n, h, px] of [["golem", 2.9, 0.4], ["wicewing", 3.6, 0.42], ["horror", 3.0, 0.5], ["naga_api", 2.9, 0.5], ["dtroll", 2.9, 0.62], ["tengkorak1", 2.2, 0.66], ["valencia", 2.1, 0.5], ["arcana_npc", 2.4, 0.45], ["peti", 1.05, 0.5]] as const) daftarBoss(n, h, 0, px, 0.02, true);

// ---------------- set pemula: Set of Awe (/museum) dan Master Trainer (/chchallenge) ----------------
/** pendek dan rapi, belah samping */
const BELAH: Gaya = {
  depan: [[-52, 12, 1], [-60, -12], [-56, -42], [-36, -64], [-4, -74], [30, -70], [54, -50], [61, -18], [53, 12, 1], [48, -10], [42, -26], [22, -34], [-8, -48, 1], [-22, -32], [-38, -20], [-46, -6]],
  helai: [[-10, -52, -30, -44, -48, -18], [-4, -60, -30, -54, -50, -34], [2, -56, 30, -50, 48, -26]],
};
/** ikal tebal */
const IKAL: Gaya = {
  depan: [[-54, 14], [-68, 4], [-64, -14], [-78, -30], [-62, -42], [-62, -66], [-42, -66], [-30, -88], [-10, -78], [8, -94], [24, -78], [46, -84], [52, -64], [72, -56], [64, -36], [78, -18], [64, -8], [66, 8], [52, 14], [46, -4], [36, -14], [26, -8], [16, -20], [2, -12], [-10, -22], [-22, -12], [-34, -18], [-46, -4]],
  helai: [[-44, -30, -34, -40, -26, -28], [-14, -44, -2, -56, 8, -42], [22, -36, 34, -48, 44, -34], [-34, -58, -22, -68, -12, -56], [16, -64, 28, -72, 38, -60]],
};
type Pk = Pick<Outfit, "kepala">;
/** gambar helm menempel ke kepala: x0 y0 lebar (satuan kepala), sy = tinggi terhadap lebar aslinya */
const helm = (nama: string, x0: number, y0: number, L0: number, T0: number, dulu?: (p: Pen, k: Gear) => void): Pk => ({ kepala: (p, k) => {
  dulu?.(p, k); const im = IMGEL(nama), g = p.g, [x, y] = u_(k, x0, y0); g.save();
  if (p.rot) { const [A, cx, cy, dx = 0, dy = 0] = p.rot; g.translate(cx + dx, cy + dy); g.rotate(A); g.translate(-cx, -cy); } g.drawImage(im, x, y, L0 * k.u, T0 * k.u); g.restore();
} });
// Helm of Awe: titik di gambar wiki (piksel) -> satuan kepala. Wajah stickman digambar di bukaan helmnya
const HX = (x: number) => (x - 226) * 0.78, HY = (y: number) => (y - 417) * 0.6, KULIT_AWE = "#f2c199";
const BUKA = [[198, 376], [195, 392], [195, 412], [201, 429], [212, 438], [234, 455], [233, 480], [232, 504], [250, 497], [267, 485], [271, 457], [287, 437], [295, 419], [300, 398], [299, 390], [262, 400], [214, 386]];
const HELM_AWE = helm("awe_helm", HX(43.8), HY(20.2), 319 * 0.78, 517 * 0.6, (p, k) => {
  const L = BUKA.map(([x, y]) => u_(k, HX(x), HY(y))); p.shadedFill(L, KULIT_AWE, "#c98f6a", -0.7, 60 * k.u, 0.4); p.stroke([[232, 504], [250, 497], [267, 485]].map(([x, y]) => u_(k, HX(x), HY(y))), 4.4 * k.u);
  wajahHelm(p, k, KULIT_AWE, [HX(221), HY(415)], [HX(284), HY(420)], [HX(250), HY(474)]);
});
const HELM_MT = helm("mt_tudung", (97.2 - 172) * 0.77, (27.5 - 133) * 0.62, 156.2 * 0.77, 220.5 * 0.62);
const PDK_AWE = [[72, 172], [79, 140], [74, 130], [76, 107], [116, 85], [145, 93], [160, 112], [164, 131], [180, 142], [180, 160], [166, 173], [150, 172], [136, 168], [126, 169], [102, 177]];
const PDK_MT = [[16, 120], [44, 107], [46, 97], [30, 61], [72, 64], [98, 54], [85, 21], [111, 38], [140, 61], [150, 74], [152, 100], [158, 122], [150, 142], [138, 146], [128, 162], [104, 166], [72, 154], [40, 141]];
for (const [n, r, no] of [["aw", HELM_AWE, 71], ["awr", potongan("#c9602c", "#7c3312", BELAH), 72]] as const) {
  daftarKelas(n, { armor: "awe_set", senjata: "awe", kulit: KULIT_AWE, nomor: no, rambut: r, celana: ["#1c2130", 40], sikap: { ang: -0.4, naik: [20, 12] }, pundak: PDK_AWE });
  Object.assign(CL[n][0], { mantel: { gambar: () => IMGEL("awe_cape"), x: -17, y: 100, w: 236 }, ruang: n === "aw" ? 0.8 : 0.94 });
}
for (const [n, r, no] of [["mt", HELM_MT, 73], ["mtr", potongan("#5a3a78", "#2f1b45", IKAL), 74]] as const)
  daftarKelas(n, { armor: "mtrainer", senjata: "mts", kulit: "#e9b88f", nomor: no, rambut: r, kain: true, celana: ["#15171a", 40], sikap: { ang: -0.4, naik: [20, 12] }, pundak: PDK_MT });

// ---------------- toko Yulgar (/join yulgar): armor dan senjata yang dibayar pakai gold, tidak khusus member ----------------
/** Imperial Plate Armor: cepak */
const CEPAK: Gaya = { depan: [[-51, 6, 1], [-57, -14], [-53, -40], [-38, -59], [-14, -69], [14, -69], [38, -59], [53, -40], [57, -14], [51, 6, 1], [46, -16, 1], [40, -34], [16, -39, 1], [0, -41], [-16, -39], [-40, -34, 1], [-46, -16]], helai: [[-30, -52, -28, -48, -28, -44], [-10, -60, -9, -55, -9, -50], [12, -60, 12, -55, 11, -50], [32, -52, 31, -48, 30, -44]] };
/** Simple Green Healer's Robe: kuncir dua, poni rata */
const KUNCIR2: Gaya = {
  belakang: [[-20, -62], [-56, -48], [-84, -34], [-104, 4], [-98, 52], [-108, 92, 1], [-80, 74], [-68, 34], [-62, -4], [62, -4], [68, 34], [80, 74], [108, 92, 1], [98, 52], [104, 4], [84, -34], [56, -48], [20, -62]], helaiB: [[-76, -22, -92, 12, -88, 62], [76, -22, 92, 12, 88, 62]],
  depan: [[-54, 18, 1], [-63, -6], [-60, -38], [-36, -64], [0, -74], [36, -64], [60, -38], [63, -6], [54, 18, 1], [48, -8], [42, -18], [26, -14, 1], [18, -20], [2, -14, 1], [-8, -20], [-24, -14, 1], [-34, -20], [-46, -8]], helai: [[0, -70, -2, -46, 0, -24], [-26, -62, -34, -44, -34, -26], [26, -62, 34, -44, 34, -26]],
};
/** Blacksmith Apprentice: brewok, rambut disisir ke belakang */
const SISIR: Gaya = { depan: [[-51, 14, 1], [-60, -12], [-60, -40], [-42, -62], [-12, -76], [24, -74], [50, -56], [60, -30], [58, -4], [51, 14, 1], [46, -10], [38, -36], [10, -46], [-18, -44], [-38, -34], [-46, -8]], helai: [[-34, -38, -36, -52, -26, -64], [-8, -48, -10, -62, 0, -72], [20, -46, 24, -60, 26, -70]] };
const BREWOK: Gaya = { depan: [[-51, 4, 1], [-56, 28], [-48, 52], [-30, 72], [0, 82], [30, 72], [48, 52], [56, 28], [51, 4, 1], [42, 24], [26, 30], [12, 26], [0, 29], [-12, 26], [-26, 30], [-42, 24]], helai: [[-36, 40, -30, 54, -20, 64], [-4, 50, -2, 62, 0, 74], [34, 40, 30, 54, 22, 64]] };
/** Peasant Rags: potongan mangkok */
const MANGKOK: Gaya = { depan: [[-56, 26, 1], [-68, 14], [-70, -18], [-56, -50], [-28, -70], [0, -75], [28, -70], [56, -50], [70, -18], [68, 14], [56, 26, 1], [50, 4], [46, -14, 1], [24, -10], [0, -14], [-24, -10], [-46, -14, 1], [-50, 4]], helai: [[-34, -58, -44, -38, -44, -18], [-12, -66, -16, -42, -16, -18], [12, -66, 16, -42, 16, -18], [34, -58, 44, -38, 44, -18]] };
/** Fighter: samping tipis, atas disisir naik */
const JABRIK: Gaya = { depan: [[-52, 4, 1], [-55, -22], [-52, -42], [-60, -66, 1], [-34, -72], [-30, -100, 1], [-4, -84], [14, -114, 1], [24, -86], [50, -100, 1], [48, -74], [66, -72, 1], [54, -46], [55, -22], [52, 4, 1], [46, -16], [40, -34], [20, -40, 1], [4, -34], [-12, -42, 1], [-26, -34], [-42, -30], [-47, -14]], helai: [[-36, -42, -34, -62, -28, -80], [-4, -44, 2, -66, 10, -90], [24, -46, 34, -64, 42, -82]] };
/** Ichneumon Dragonslayer: panjang terurai ke satu sisi */
const TERURAI: Gaya = {
  belakang: [[-26, -62], [-62, -46], [-78, -8], [-80, 40], [-96, 84], [-78, 78, 1], [-88, 120, 1], [-54, 96], [-36, 60], [30, 50], [56, 40], [68, 8], [62, -40], [26, -62]], helaiB: [[-68, 0, -70, 44, -80, 88], [-54, 20, -56, 54, -66, 90]],
  depan: [[-54, 34, 1], [-66, 6], [-66, -30], [-46, -62], [-12, -78], [24, -74], [52, -54], [64, -22], [60, 10], [50, 22, 1], [50, -6], [36, -32], [10, -46, 1], [-8, -30], [-34, -10], [-44, 8]], helai: [[8, -60, -20, -46, -46, -6], [14, -64, -26, -58, -56, -16], [20, -62, 44, -48, 56, -10]],
};
/** Voodoo Brawler: gimbal */
const GIMBAL: Gaya = {
  belakang: [[-24, -62], [-62, -40], [-74, -4], [-86, 34], [-90, 62, 1], [-74, 58], [-72, 88, 1], [-56, 68], [-46, 84, 1], [-38, 56], [38, 56], [46, 84, 1], [56, 68], [72, 88, 1], [74, 58], [90, 62, 1], [86, 34], [74, -4], [62, -40], [24, -62]], helaiB: [[-66, -10, -72, 26, -78, 56], [-56, 10, -58, 40, -60, 72], [66, -10, 72, 26, 78, 56], [56, 10, 58, 40, 60, 72]], ikat: [-44, -34, "#d8a13a"],
  depan: [[-54, 36, 1], [-66, 20], [-66, -16], [-50, -52], [-20, -74], [14, -76], [48, -56], [66, -18], [66, 20], [54, 36, 1], [49, 8], [44, -14, 1], [34, -26], [26, -6, 1], [12, -32], [2, -16, 1], [-10, -34], [-24, -8, 1], [-32, -26], [-44, -12, 1], [-49, 8]], helai: [[-12, -68, -36, -44, -42, -18], [-4, -68, -16, -48, -22, -14], [6, -68, 18, -48, 24, -14], [14, -66, 38, -44, 42, -20]],
};
const gabung = (...L: Pk[]): Pk => ({ kepala: (p, k) => L.forEach((x) => x.kepala!(p, k)) });
// penutup kepala yang ikut armornya: titik di kisi wiki -> satuan kepala
const IKAT_NINJA = helm("ninja_ikat", (180.8 - 238) * 1.0, (93.3 - 134) * 0.92 - 19, 112.5, 60.4 * 0.92), TOPENG = helm("scorpion_topeng", (1138.7 - 1197) * 0.99, (83 - 120) * 0.88, 116.4 * 0.99, 120 * 0.86);
daftarSenjata("kama", "ys_kama", 1.5); daftarSenjata("genesis", "ys_genesis", 1.95); daftarSenjata("barbed", "ys_barbed", 2.0); daftarSenjata("pest", "ys_pestilence", 2.35); daftarSenjata("broad", "ys_broad", 2.05);
daftarSenjata("grumpy", "ys_grumpy", 1.75); daftarSenjata("pel", "ys_mop", 2.1); daftarSenjata("slayer", "ys_slayer", 2.1); daftarSenjata("gergaji", "ys_saw", 2.05);
daftarKelas("yn", { armor: "y_ninja", senjata: "kama", kulit: "#d99c62", nomor: 81, rambut: gabung(potongan("#241a20", "#0d080b", DURI), IKAT_NINJA), celana: ["#3a0808", 34], sikap: { ang: -0.3, naik: [18, 12] }, pundak: PDK([[33, 184], [26, 165], [39, 149], [62, 137], [93, 130], [128, 120], [135, 157], [131, 193], [102, 213], [98, 216], [73, 197], [57, 195]]) });
daftarKelas("yi", { armor: "y_imperial", senjata: "broad", kulit: "#c9a866", nomor: 82, rambut: potongan("#4a3524", "#241710", CEPAK), celana: ["#33475c", 40], sikap: { ang: -0.4, naik: [20, 12] }, pundak: PDK([[25, 145], [43, 141], [45, 92], [66, 60], [101, 40], [125, 34], [129, 14], [145, 4], [159, 11], [167, 42], [169, 92], [165, 185], [117, 191], [88, 187], [63, 187], [46, 177], [27, 170]]) });
daftarKelas("ys", { armor: "y_scorpion", senjata: "barbed", kulit: "#dcb389", nomor: 83, rambut: gabung(potongan("#8f8a96", "#55505e", MOHAWK), TOPENG), celana: ["#4a2f34", 34], sikap: { ang: -0.35, naik: [18, 12] }, pundak: PDK([[44, 109], [48, 82], [59, 54], [84, 63], [106, 36], [128, 54], [133, 89], [136, 129], [124, 170], [112, 163], [95, 141], [78, 141], [67, 153], [56, 134], [44, 127]]) });
daftarKelas("yh", { armor: "y_healer", senjata: "pest", kulit: "#e6bd92", kain: true, nomor: 84, rambut: potongan("#e8763a", "#a8431a", KUNCIR2), celana: ["#356029", 38], sikap: { ang: -0.05, naik: [18, 12] }, pundak: PDK([[43, 95], [111, 97], [129, 115], [139, 153], [136, 179], [125, 177], [113, 164], [104, 141], [73, 138], [63, 144]]) });
daftarKelas("yp", { armor: "y_pandai", senjata: "grumpy", kulit: "#e0b88f", kain: true, nomor: 85, rambut: gabung(potongan("#3b2a22", "#1a110d", BREWOK), potongan("#3b2a22", "#1a110d", SISIR)), celana: ["#5a4020", 40], sikap: { ang: -0.2, naik: [18, 11] }, pundak: PDK([[46, 162], [68, 130], [87, 122], [114, 122], [124, 137], [122, 179], [122, 225], [114, 207], [103, 198], [87, 181], [69, 173], [49, 166]]) });
daftarKelas("yr", { armor: "y_rakyat", senjata: "pel", kulit: "#dfba92", nomor: 86, rambut: potongan("#d8b25a", "#94702a", MANGKOK), celana: ["#6f4c22", 36], sikap: { ang: -0.05, naik: [18, 12] }, pundak: PDK([[110, 123], [119, 119], [123, 149], [118, 177], [114, 174]]) });
daftarKelas("yf", { armor: "y_fighter", senjata: "genesis", kulit: "#e3b98e", nomor: 87, rambut: potongan("#b8442a", "#6d2212", JABRIK), celana: ["#4c5238", 38], sikap: { ang: -0.4, naik: [20, 12] }, pundak: PDK([[16, 119], [29, 107], [34, 90], [52, 84], [76, 81], [81, 72], [110, 70], [129, 84], [137, 100], [132, 119], [120, 158], [107, 187], [97, 198], [87, 187], [65, 174], [48, 169], [26, 167], [21, 152], [29, 142], [27, 132]]) });
daftarKelas("yd", { armor: "y_ichneumon", senjata: "slayer", kulit: "#e6b88c", kain: true, nomor: 88, rambut: potongan("#f1ece2", "#b3a896", TERURAI), celana: ["#1c1c28", 40], sikap: { ang: -0.4, naik: [20, 12] }, pundak: PDK([[22, 165], [40, 141], [33, 114], [50, 94], [41, 87], [70, 71], [90, 67], [80, 37], [114, 54], [140, 67], [157, 101], [161, 134], [157, 158], [171, 175], [188, 200], [167, 208], [144, 222], [128, 225], [127, 212], [143, 196], [142, 161], [107, 156], [80, 160]]) });
daftarKelas("yv", { armor: "y_voodoo", senjata: "gergaji", kulit: "#c98f62", kain: true, nomor: 89, rambut: potongan("#3a2630", "#170d13", GIMBAL), celana: ["#2b2a28", 40], sikap: { ang: -0.35, naik: [18, 12] }, pundak: PDK([[59, 158], [61, 123], [75, 95], [107, 99], [116, 120], [122, 144], [121, 174], [104, 169]]) });

// ---------------- enam set yang dipakai pemain (dari tangkapan layar pemilik channel); sayap dan naga dipasang di belakangnya lewat pakai() di adegan.ts ----------------
/** wajah di bukaan helm: kulit dulu, lalu mata dan mulut stickman */
const bukaan = (L: number[][], kulit: string, m1: [number, number], m2: [number, number], mu: [number, number]) => (p: Pen, k: Gear) => { p.shadedFill(L.map(([x, y]) => u_(k, x, y)), kulit, "#c98f6a", -0.7, 60 * k.u, 0.4); wajahHelm(p, k, kulit, m1, m2, mu); };
const HELM_GUARDIAN = helm("s_helm", (32.5 - 148) * 0.8 + 5, (21.5 - 156) * 0.76, 186.8 * 0.8, 219.2 * 0.76, bukaan([[-38, -20], [48, -20], [50, 12], [36, 34], [14, 46], [-16, 48], [-34, 32]], "#f2c199", [-15, 0], [35, 4], [6, 29]));
const TOPI_VOLTAIRE = helm("s_voltaire", (35.5 - 137) * 0.74 + 8, (21 - 231) * 0.6 - 4, 224.5 * 0.74, 306.8 * 0.6);
/** Crimson Rogue Hood di atas poni hitam */
const TUDUNG_ROGUE = helm("s_rogue", (25 - 152) * 0.82 + 7, (22.8 - 150) * 0.6, 200.8 * 0.82, 236.2 * 0.6, (p, k) => { p.poly([[-46, -46], [-44, 6], [-34, -18], [-24, 0], [-17, -22], [-4, -12], [4, -26], [16, -16], [26, -28], [38, -12], [44, -26], [52, -8], [52, -46]].map(([x, y]) => u_(k, x, y)), "#1a161e", 3 * k.u); });
const RAMBUT_SHAG = helm("s_shag", (10.8 - 170) * 0.74, (26 - 190) * 0.62, 243.8 * 0.74, 259.8 * 0.62, (p, k) => { const [x, y] = u_(k, -50, -3); p.ell(x, y, 13 * k.u, 18 * k.u, "#e2b48c", 4 * k.u); });
/** Peasant Rags: ekor kuda tinggi, dua juntai panjang di pipi */
const EKOR: Gaya = {
  belakang: [[6, -66], [-16, -92], [-52, -112], [-92, -108], [-122, -80], [-134, -40], [-128, 4], [-138, 44, 1], [-112, 26], [-108, 58, 1], [-92, 14], [-88, -26], [-74, -52], [-50, -60]], helaiB: [[-40, -88, -92, -84, -112, 0], [-46, -78, -84, -66, -100, 16]],
  depan: [[-50, 66, 1], [-62, 34], [-66, -6], [-56, -42], [-30, -64], [2, -72], [34, -62], [56, -40], [64, -6], [60, 34], [50, 68, 1], [44, 28], [42, -2], [28, -26], [8, -42, 1], [-6, -28], [-24, -14], [-38, 2], [-42, 30]], helai: [[2, -66, -26, -50, -48, -8], [10, -66, 34, -50, 50, -8], [-54, 8, -56, 30, -52, 52], [54, 8, 54, 30, 51, 54]], ikat: [-34, -66, "#8a7446"],
};
/** Crystallis Citizen's Coat: hitam acak-acakan */
const KUSUT: Gaya = { depan: [[-54, 34, 1], [-72, 26, 1], [-66, 0], [-88, -8, 1], [-68, -28], [-84, -54, 1], [-54, -58], [-56, -88, 1], [-26, -76], [-14, -104, 1], [8, -78], [34, -98, 1], [38, -68], [70, -72, 1], [60, -42], [84, -30, 1], [66, -10], [74, 20, 1], [54, 32, 1], [49, 6], [42, -18], [37, -8, 1], [26, -24], [10, -10, 1], [2, -25], [-14, -12, 1], [-22, -24], [-36, 6, 1], [-44, -10]], helai: [[-10, -76, -30, -50, -32, -20], [6, -74, 4, -46, 8, -14], [22, -70, 38, -46, 36, -18], [-34, -64, -56, -40, -58, -8]] };
daftarSenjata("gblade", "s_guardian_blade", 2.1); daftarSenjata("trisula", "s_trident", 2.75); daftarSenjata("palu", "s_palu", 1.7); daftarSenjata("spirit", "s_spirit", 2.2); daftarSenjata("oni", "s_oni", 2.0);
daftarBoss("s_ungu", 2.02, 0, 0.5, 0, true); daftarBoss("s_dusk", 1.8, 0, 0.5, 0, true); daftarBoss("s_minion", 2.1, 0, 0.52, 0, true); daftarBoss("s_soul", 3.05, 0, 0.47, 0, true); daftarBoss("s_deady", 0.95, 0, 0.5, 0.01, true); daftarBoss("s_chuckles", 1.1, 0, 0.5, 0.01, true);
daftarKelas("pg", { armor: "s_guardian", senjata: "gblade", kulit: "#f2c199", nomor: 91, rambut: HELM_GUARDIAN, celana: ["#8f9099", 40], sikap: { ang: -0.35, naik: [20, 12] }, pundak: PDK([[12,139],[17,117],[27,102],[27,78],[45,75],[60,71],[57,57],[73,45],[71,30],[96,20],[107,33],[120,57],[128,90],[133,123],[120,141],[96,150],[66,162],[54,157],[39,178],[29,168],[30,141],[18,155]]) });
daftarKelas("pj", { armor: "s_jas", senjata: "trisula", kulit: "#e8b98a", nomor: 92, rambut: TOPI_VOLTAIRE, celana: ["#4a4e5c", 40], sikap: { ang: -0.12, naik: [16, 10] }, pundak: PDK([[122,134],[138,123],[148,171],[136,208],[130,197],[138,171]]) });
daftarKelas("pn", { armor: "y_ninja", senjata: "palu", kulit: "#f0c9a4", nomor: 93, rambut: TUDUNG_ROGUE, celana: ["#3a0808", 34], sikap: { ang: -0.42, naik: [18, 12] }, pundak: PDK([[33, 184], [26, 165], [39, 149], [62, 137], [93, 130], [128, 120], [135, 157], [131, 193], [102, 213], [98, 216], [73, 197], [57, 195]]) });
daftarKelas("pr", { armor: "s_gaun", senjata: "barbed", kulit: "#e9bf98", kain: true, nomor: 94, rambut: potongan("#e6cf8c", "#a8894a", EKOR), celana: ["#d3a781", 30], sikap: { ang: -0.3, naik: [14, 10] }, pundak: PDK([[73,149],[80,134],[82,118],[96,107],[115,108],[131,124],[134,149],[124,168],[115,152],[103,168],[90,158],[75,153]]) });
daftarKelas("pm", { armor: "s_malani", senjata: "spirit", kulit: "#e2b48c", nomor: 95, rambut: RAMBUT_SHAG, celana: ["#1b1a20", 36], sikap: { ang: -0.4, naik: [20, 12] }, pundak: PDK([[32,117],[35,102],[47,100],[63,76],[85,63],[88,54],[104,50],[123,57],[140,74],[146,95],[149,120],[153,136],[150,151],[136,159],[123,151],[101,151],[82,136],[69,133],[60,136],[44,129]]) });
daftarKelas("pc", { armor: "s_coat", senjata: "oni", kulit: "#f3c49c", nomor: 96, rambut: potongan("#23232b", "#0c0c11", KUSUT), celana: ["#17171b", 40], sikap: { ang: -0.3, naik: [18, 12] }, pundak: PDK([[88,106],[101,104],[110,147],[104,175],[97,171],[102,147]]) });
