// Tempat (lukisan map asli AQW) dan letak berdiri tokoh/boss bawaan. Map baru = satu nama di Place3 + satu baris di LIGHT_OF dan PETA.
import type { V3 } from "./gerak";

/** map asli AQW: kota = /battleontown, inn + jam + papan = /timeinn, spell = kelas Craft Magic (/spellcraft), ezrajal/warden/engineer = arena Ultra, lava + ladang = /ultratyndarius, udarkon = arena /ultradarkon, ulobi = ruang depan /ultradarkon tempat NPC La */
export type Place3 = "kota" | "jam" | "papan" | "inn" | "spell" | "ezrajal" | "warden" | "engineer" | "lava" | "ladang" | "udarkon" | "ulobi"
  | "arcan" | "hutan" | "gaiazor" | "battleoff" | "hub" | "revenant" | "termina" | "kamar" | "mace" | "takhta" | "alteon" | "udage" | "unulgath" | "udrakath" | "ugramiel" | "tercess" | "lair" | "sepul"
  | "nostalgia" | "shadowfall" | "yulgar" | "warnet" | "rumah" | "sore"
  | "lobi" | "hachiko" | "akiba" | "bambu" | "bambu2" | "kuburan" | "lichwar" | "museum" | "vault" | "escherion" | "vath" | "kitsune" | "wolfwing"
  | "trainers" | "river" | "firewar" | "icearena" | "shadowtown" | "icewing" | "iceunder" | "halltantang";
export type Light = "day" | "inn" | "hall" | "space" | "lava" | "neon" | "malam" | "senja";
export const LIGHT_OF: Record<Place3, Light> = { kota: "day", jam: "inn", papan: "inn", spell: "inn", inn: "space", ezrajal: "hall", warden: "hall", engineer: "space", lava: "lava", ladang: "lava", udarkon: "day", ulobi: "day",
  arcan: "day", hutan: "day", gaiazor: "hall", battleoff: "inn", hub: "hall", revenant: "hall", termina: "day", kamar: "inn", mace: "inn", takhta: "inn", alteon: "day", udage: "hall", unulgath: "hall", udrakath: "space", ugramiel: "day", tercess: "hall", lair: "lava", sepul: "hall",
  nostalgia: "day", shadowfall: "hall", yulgar: "inn", warnet: "neon", rumah: "malam", sore: "senja",
  lobi: "inn", hachiko: "inn", akiba: "day", bambu: "day", bambu2: "day", kuburan: "hall", lichwar: "hall", museum: "inn", vault: "hall", escherion: "hall", vath: "lava", kitsune: "day", wolfwing: "hall",
  trainers: "day", river: "day", firewar: "lava", icearena: "hall", shadowtown: "hall", icewing: "hall", iceunder: "hall", halltantang: "inn" };

// ---------------- letak tokoh dan boss bawaan ----------------
export const HERO_T: V3 = [-1.05, 0, 0.2], FROG: V3 = [0.8, 0, -0.1];
export const EZ: V3 = [1.15, 0.75, -3.4], HERO_A: V3 = [-1.4, 0, 0.7];
export const WD: V3 = [1.1, 1.0, -3.2], HERO_W: V3 = [-0.95, 0, 1.0], HEAL_W: V3 = [-2.15, 0, 0.1];
export const EN: V3 = [1.55, 0.35, -4.4], HERO_S: V3 = [-1.55, 0, 1.1], DRONE_D: V3 = [0.25, 2.0, -0.7], DRONE_A: V3 = [-1.35, 3.1, -3.6];
export const TY: V3 = [0, -0.35, -7.5], ORB_L: V3 = [-3.75, 3.7, -5.6], ORB_R: V3 = [3.75, 3.7, -5.6], HERO_L: V3 = [-0.9, 0, 1.2];
export const BOSS4: { n: string; p: V3; h: number }[] = [
  { n: "ezrajal", p: [-1.75, 0.55, -1.6], h: 4.1 }, { n: "warden", p: [1.85, 1.05, -1.4], h: 3.5 },
  { n: "engineer", p: [-1.9, 4.35, -4.4], h: 4.6 }, { n: "tyndarius", p: [1.95, 4.2, -4.6], h: 4.7 },
];
/** pulau batu yang melayang di halaman Inn: letak = tengah permukaan atasnya; "depan" = digambar sebelum tokoh, di atas lantai */
export const PULAU: { n: string; w: number; p: V3; cermin?: boolean; depan?: boolean }[] = [
  { n: "pulau1", w: 3.9, p: [-1.75, 0.5, -1.7] }, { n: "pulau2", w: 3.3, p: [1.85, 1.0, -1.5] }, { n: "pulau1", w: 4.4, p: [-1.9, 4.3, -4.5], cermin: true }, { n: "pulau1", w: 4.4, p: [1.95, 4.15, -4.7] },
  { n: "pulau1", w: 5.0, p: [0, 0.42, 0.9], cermin: true, depan: true },
];
/** kedalaman tokoh di depan empat boss */
export const H4Z = 0.9, H4Y = 0.42;
export const APO: V3 = [0, 2.75, -1.2], PYRO: V3 = [0.75, 0, -1.0], HERO_V: V3 = [-0.78, 0, 0.7];
/** regu di arena (boss di kanan): Lord Of Order, ArchPaladin, Legion Revenant, DPS */
export const REGU: V3[] = [[-1.35, 0, -1.9], [-2.5, 0, -1.3], [-1.72, 0, 0.6], [-0.5, 0, 1.1]];
/** regu menghadang laser Engineer, dan regu di depan Tyndarius */
export const BARIS: V3[] = [[-1.8, 0, -0.3], [-0.64, 0, 0.7], [0.6, 0, 0.7], [1.72, 0, -0.3]], API4: V3[] = [[-1.95, 0, 0.7], [-0.68, 0, 1.5], [0.62, 0, 1.5], [1.9, 0, 0.7]];
export const NEV: V3 = [0.95, 0, -0.5], GUL: V3 = [0, 2.75, -1.2];
export const TEAM: V3[] = [[-1.7, 0, -0.7], [-0.6, 0, 0.3], [0.6, 0, 0.3], [1.62, 0, -0.7]];


// ---------------- proyeksi lukisan map (dipakai sets.ts) ----------------
/** cx = kolom lukisan di tengah panggung, yb = baris tepi belakang lantai, zb = letak layar tegak, f = piksel per satuan sudut (kecil = lukisan lebih besar) */
export type Peta = { /** nama lukisan kalau satu map dipakai dua sudut */ map?: Place3; cx: number; yb: number; zb: number; f: number; denyut?: number; getar?: number; /** >1 = lukisan yang gelap diangkat sedikit supaya terbaca di HP */ terang?: number };
export const MATA = { y: 1.8, z: 9 };
export const PETA: Record<Place3, Peta> = {
  kota: { cx: 500, yb: 360, zb: -5, f: 740 },
  jam: { cx: 640, yb: 330, zb: -5, f: 640, denyut: 0.1 },
  papan: { cx: 555, yb: 332, zb: -4.5, f: 650, denyut: 0.1 },
  spell: { cx: 478, yb: 322, zb: -5, f: 740, terang: 1.5 },
  inn: { cx: 510, yb: 292, zb: -20, f: 640 },
  ezrajal: { cx: 480, yb: 262, zb: -8, f: 505 },
  warden: { cx: 480, yb: 262, zb: -8, f: 505 },
  engineer: { cx: 455, yb: 338, zb: -7, f: 600 },
  lava: { cx: 390, yb: 290, zb: -15, f: 640, denyut: 0.16, getar: 1.1 },
  ladang: { cx: 470, yb: 304, zb: -9, f: 740, denyut: 0.2, getar: 0.8 },
  udarkon: { cx: 480, yb: 372, zb: -6, f: 700, terang: 0.86 },
  ulobi: { cx: 520, yb: 364, zb: -6, f: 700, terang: 0.84 },
  // ---- class wajib: arcan = /arcangrove (toko reputasi), hutan = jalan Arcangrove (Gorillaphant), gaiazor = toko StoneCrusher, battleoff = Mirror Drakath, hub = /darkthronehub (Artix),
  // revenant = quest Legion Revenant, termina = /terminatemple (Victoria), kamar + mace = kamar Swordhaven (gada Alden di dinding), takhta = singgasana Swordhaven, alteon = /alteonfight (naga), udage + unulgath = arena Ultra
  arcan: { cx: 412, yb: 330, zb: -6, f: 700 },
  hutan: { cx: 262, yb: 318, zb: -6, f: 700 },
  gaiazor: { cx: 420, yb: 338, zb: -6, f: 700, terang: 1.4 },
  battleoff: { cx: 450, yb: 372, zb: -6, f: 700, terang: 1.25 },
  hub: { cx: 460, yb: 432, zb: -6, f: 760, terang: 1.5 },
  revenant: { cx: 420, yb: 330, zb: -6, f: 700, terang: 1.7 },
  termina: { cx: 480, yb: 402, zb: -6, f: 700 },
  kamar: { cx: 490, yb: 276, zb: -6, f: 760 },
  mace: { map: "kamar", cx: 806, yb: 276, zb: -6, f: 700 },
  takhta: { cx: 480, yb: 306, zb: -6, f: 700 },
  alteon: { cx: 430, yb: 330, zb: -6, f: 700 },
  udage: { cx: 485, yb: 236, zb: -8, f: 680, terang: 1.45 },
  unulgath: { cx: 612, yb: 352, zb: -6, f: 700 },
  // arena /championdrakath, arena /ultragramiel, dan /tercessuinotlim (tempat Dark Makai)
  udrakath: { cx: 690, yb: 262, zb: -8, f: 700, terang: 1.35 },
  ugramiel: { cx: 482, yb: 262, zb: -8, f: 700 },
  // ruang Red Dragon di /join lair (Vasalkar's Lair)
  lair: { cx: 445, yb: 206, zb: -8, f: 700, terang: 1.3 },
  // ruang singgasana Sepulchure di /join sepulchurebattle
  sepul: { cx: 405, yb: 332, zb: -7, f: 700, terang: 1.2 },
  // ---- comeback: nostalgia = Battleon klasik (/join nostalgiaquest), shadowfall = benteng tengkorak naga kubu Evil, yulgar = Yulgar's Inn, warnet = gambar sendiri
  nostalgia: { cx: 480, yb: 424, zb: -6, f: 700 },
  shadowfall: { cx: 500, yb: 444, zb: -7, f: 720, terang: 1.3 },
  yulgar: { cx: 440, yb: 344, zb: -6, f: 700, terang: 1.15 },
  // ruangan 3D (aset/ruang, sets.ts ruang3): angka di sini tidak dipakai
  warnet: { cx: 480, yb: 360, zb: -6, f: 700 }, rumah: { cx: 480, yb: 360, zb: -6, f: 700 }, sore: { cx: 480, yb: 360, zb: -6, f: 700 },
  // ---- revisi: lobi + hachiko = /hachiko (lobi dan kamar Hachiko Hotel), akiba = /akiba (kota Yokai), bambu + bambu2 = /bamboo (kuil lentera, tempat Tanuki), kuburan = /graveyard, lichwar = hutan gelap, museum + vault = /museum dan /doomvault
  lobi: { cx: 482, yb: 312, zb: -6, f: 700 }, hachiko: { cx: 235, yb: 300, zb: -6, f: 700 }, akiba: { cx: 480, yb: 414, zb: -6, f: 800 }, bambu: { cx: 520, yb: 420, zb: -6, f: 700 }, bambu2: { cx: 620, yb: 440, zb: -6, f: 700 }, kuburan: { cx: 504, yb: 380, zb: -6, f: 700, terang: 1.2 },
  lichwar: { cx: 400, yb: 292, zb: -9, f: 660, terang: 1.3 }, museum: { cx: 482, yb: 312, zb: -7, f: 620 }, vault: { cx: 475, yb: 306, zb: -7, f: 660, terang: 1.3 },
  // sarang Chaos Lord: escherion = /escherion, vath = /stalagbite (naga Stalagbite), kitsune = /kitsune, wolfwing = /wolfwing
  escherion: { cx: 350, yb: 372, zb: -6, f: 700, terang: 1.25 }, vath: { cx: 640, yb: 330, zb: -6, f: 700 }, kitsune: { cx: 480, yb: 330, zb: -6, f: 700 }, wolfwing: { cx: 450, yb: 320, zb: -6, f: 700, terang: 1.6 },
  tercess: { cx: 380, yb: 300, zb: -7, f: 620, terang: 1.2 },
  // ---- Panduan Pemula: trainers, river, firewar, icearena = /icestormarena, shadowtown = /shadowbattleon, icewing, iceunder = /icestormunder, halltantang = /chchallenge
  trainers: { cx: 330, yb: 350, zb: -6, f: 700 }, river: { cx: 480, yb: 340, zb: -6, f: 700 }, firewar: { cx: 440, yb: 360, zb: -6, f: 700, terang: 1.25 }, icearena: { cx: 480, yb: 300, zb: -7, f: 700 },
  shadowtown: { cx: 560, yb: 330, zb: -6, f: 700, terang: 1.35 }, icewing: { cx: 537, yb: 326, zb: -7, f: 700 }, iceunder: { cx: 480, yb: 250, zb: -8, f: 700, terang: 1.2 }, halltantang: { cx: 480, yb: 330, zb: -6, f: 700 },
};
export const yh = (p: Peta) => p.yb - (MATA.y * p.f) / (MATA.z - p.zb);
/** titik lukisan (px, py) di layar tegak -> posisi dunia */
export const titik = (n: Place3, px: number, py: number): [number, number, number] => { const p = PETA[n], D = MATA.z - p.zb; return [((px - p.cx) * D) / p.f, MATA.y - ((py - yh(p)) * D) / p.f, p.zb]; };
/** titik lantai lukisan (px, py) -> tempat berdiri di lantai 3D, plus meter per piksel lukisan di situ (untuk menyamakan ukuran boss dengan arenanya) */
export const lantai = (n: Place3, px: number, py: number): { p: [number, number, number]; m: number } => { const p = PETA[n], D = (MATA.y * p.f) / (py - yh(p)); return { p: [((px - p.cx) * D) / p.f, 0, MATA.z - D], m: D / p.f }; };
export const JAM: V3 = titik("jam", 728, 70.8);
export const RJ = (51.5 * (MATA.z - PETA.jam.zb)) / PETA.jam.f;

