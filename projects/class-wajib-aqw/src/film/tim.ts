// Class, senjata, rambut, NPC, dan monster film class wajib. Armor dan senjata = gambar asli AQW Wiki (dipotong scripts/gambar.py).
import { daftarKelas, daftarSenjata, daftarBoss, potongan, Gaya, IMGEL, u_ } from "./cast";
import type { Outfit } from "./toon";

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
