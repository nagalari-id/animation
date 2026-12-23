// Avatar balok gaya game klasik (proporsi R6): badan 2×2×1, lengan & kaki ±1×2×1, kepala kotak
// bersudut tumpul dengan wajah stiker datar, rambut low-poly runcing, kaos/celana bertekstur lipatan,
// lengan pendek/panjang, tangan balok + jempol, sabuk, sepatu sneaker bersol.
// Pivot: kaki di pinggul (y=2), lengan di bahu (y≈4). Titik asal di telapak kaki.
import React from "react";
import { Color, MeshStandardMaterial } from "three";
import { box, cyl, sphere, torus } from "./geo.ts";
import { faceMaterial, headGeometry, HEAD, type BrowStyle, type Expr, type EyeStyle, type FaceExtra, type MouthStyle } from "./face.ts";
import { hairGeometry, hairMaterial, type HairStyle } from "./hair.ts";
import { cloth, clothShade, pantsMats, shirtMats, sleeveMats, type Pattern, type Print } from "./cloth.ts";
import { glow, metal, plastic } from "./mats.ts";

export type Hat = "none" | "turban" | "turbanBig" | "turbanKid" | "bork" | "helmet" | "fez" | "turbanUlama" | "catCap" | "boxHat" | "berryStem";
export type Outfit = {
  skin: string;
  shirt: string;
  sleeve?: string; // arm colour (defaults to shirt)
  pants: string;
  shoes?: string;
  robe?: string; // long kaftan skirt over the upper legs
  sash?: string;
  trim?: string; // vertical front stripe on the torso
  hat: Hat;
  hatColor?: string;
  hatTop?: string;
  beard?: string;
  hair?: string;
  /** Gaya rambut low-poly (default "short" bila `hair` diisi). */
  hairStyle?: HairStyle;
  cape?: string;
  shield?: string;
  /** "tee" = kaos lengan pendek, "long" = lengan panjang (default), "tank" = tanpa lengan. */
  shirtStyle?: "tee" | "long" | "tank";
  /** Sablon di dada kaos + warnanya. */
  print?: Print;
  printColor?: string;
  /** "long" (default) | "shorts". `cuff` = garis terang di bawah lutut (celana jogger). */
  pantsStyle?: "long" | "shorts";
  cuff?: string;
  /** Sabuk/karet pinggang gelap di antara baju dan celana. */
  belt?: string;
  /** Warna sol sepatu (default putih untuk sneaker). `shoeStyle` "sneaker" (default) | "boot". */
  soles?: string;
  shoeStyle?: "sneaker" | "boot" | "chunky" | "mary" | "fluffy";
  /** Aksen wajah: blush, freckles, bandage. */
  face?: FaceExtra;
  /** Gaya mata & alis (lihat face.ts). */
  eyes?: EyeStyle;
  brows?: BrowStyle;
  /** Bentuk mulut santai: "cat" = ω (":3") pada ekspresi neutral/smile/calm/wink. */
  mouth?: MouthStyle;
  /** Panel depan korset (warna panel) dengan tali silang `laces` + pita kecil di leher. */
  bodice?: string;
  laces?: string;
  /** Ekor kucing (warna bulu) dengan cap telapak di ujungnya. */
  tail?: string;
  /** Benda besar di punggung: "berryFork" = stroberi raksasa ditusuk garpu + pita merah. */
  back?: "berryFork";
  /** Warna garis wajah (mata, mulut, alis). Default hitam; untuk kulit sangat gelap pakai abu terang. */
  faceInk?: string;
  /** "classic" (R6 kotak, default) | "slim" (badan & tungkai ramping, kepala tampak lebih besar). */
  body?: "classic" | "slim";
  /** Pola kain menyeluruh untuk baju / celana + warna polanya. */
  shirtPattern?: Pattern;
  shirtPatternColor?: string;
  pantsPattern?: Pattern;
  pantsPatternColor?: string;
  /** Baju crop: perut terlihat (kulit) di bawah baju. */
  crop?: boolean;
  /** Luaran terbuka di depan: kardigan/jaket (berlengan panjang) atau rompi. */
  jacket?: string;
  jacketStyle?: "open" | "vest";
  jacketButtons?: string;
  /** Rok/gaun mengembang dari pinggang; `dressLen` panjang (default 1.1), `dressPattern` mis. "lace". */
  dress?: string;
  dressLen?: number;
  dressPattern?: Pattern;
  /** Ujung lengan mengembang (gaun gotik/putri). */
  bellSleeves?: boolean;
  /** Overall/celana kodok: panel dada + tali bahu (warna), `overallsPrint` gambar di dada. Pakai bersama pants sewarna. */
  overalls?: string;
  overallsPrint?: Print;
  /** Kaus kaki pendek berenda di atas sepatu. */
  socks?: string;
  /** Kaus kaki selutut (bukan pendek). */
  socksHigh?: boolean;
  /** Tinggi kaus kaki selutut (default 1.0 = sampai bawah celana pendek; lebih kecil = lutut terlihat). */
  socksLen?: number;
  /** Pola kaus kaki, mis. "fishnet" (jala) atau "lace". Default rajut. */
  socksPattern?: Pattern;
  socksPatternColor?: string;
  /** Panjang celana pendek dari pinggul (default 0.95 dari kaki 2.0). */
  shortsLen?: number;
  /** Ujung celana pendek berumbai (denim sobek) dengan warna benang ini. */
  fray?: string;
  /** Warna bingkai kacamata `sunglassesHead` (default lensa hitam + bingkai perak). */
  glasses?: string;
  /** Dasi di depan baju. */
  tie?: string;
  /** Tali paha (garter) di kaki kiri. */
  thighStrap?: string;
  /** Penghangat kaki rajut di betis. */
  warmers?: string;
  /** Gelang tangan lebar. */
  wristband?: string;
  /** "block" (default) | "full" (brewok lebat + kumis, mulut tetap terlihat). */
  beardStyle?: "block" | "full";
  /** Aksesori: xClip (jepit silang hijau muda di poni), berryCharms (bunga + stroberi kecil di dada), daisyClip, sunglassesHead (warna bingkai: `glasses`), crossEarrings, bowNecklace, veil, scarf, bowClip. */
  acc?: Acc[];
  accColor?: string;
};
export type Acc = "daisyClip" | "sunglassesHead" | "crossEarrings" | "bowNecklace" | "veil" | "scarf" | "bowClip" | "xClip" | "berryCharms";

/** Ukuran badan per tipe: posisi pinggul, kaki, bahu + skala blok badan/lengan/kaki. */
type V3 = [number, number, number];
const BODY = {
  classic: { hip: 2, legX: 0.51, legS: [1, 1, 1] as V3, torsoS: [1, 1, 1] as V3, th: 2, armX: 1.5, armS: [1, 1, 1] as V3 },
  slim: { hip: 1.7, legX: 0.37, legS: [0.72, 0.85, 0.78] as V3, torsoS: [0.76, 0.78, 0.76] as V3, th: 1.56, armX: 1.1, armS: [0.62, 0.84, 0.66] as V3 },
};

export type Pose = {
  la: [number, number]; // left arm  [forward swing (+ = forward/up), outward]
  ra: [number, number];
  ll: number; // left leg forward swing
  rl: number;
  hy: number; // head yaw
  hp: number; // head pitch (+ = look up)
  lean: number; // torso lean forward
  bob: number; // vertical offset
  sit?: number; // 0..1 sitting
};
export const REST: Pose = { la: [0, 0.09], ra: [0, 0.09], ll: 0, rl: 0, hy: 0, hp: 0, lean: 0, bob: 0 };

const S = { castShadow: true, receiveShadow: true } as const;
/** Rumbai ujung celana pendek: [x, z, panjang, rotY] di sekeliling keliman. */
const FRAY: [number, number, number, number][] = [
  ...Array.from({ length: 9 }, (_, i) => [-0.42 + i * 0.105, 0.5, 0.1 + ((i * 7) % 5) * 0.035, 0] as [number, number, number, number]),
  ...Array.from({ length: 9 }, (_, i) => [-0.42 + i * 0.105, -0.5, 0.08 + ((i * 3) % 4) * 0.03, 0] as [number, number, number, number]),
  ...[-1, 1].flatMap((k) => Array.from({ length: 6 }, (_, i) => [k * 0.48, -0.38 + i * 0.15, 0.09 + ((i * 5) % 4) * 0.03, Math.PI / 2] as [number, number, number, number])),
];
const R = 0.09; // bevel

const HatMesh: React.FC<{ o: Outfit }> = ({ o }) => {
  const c = o.hatColor ?? "#f4f1ea";
  const top = o.hatTop ?? "#c4262e";
  switch (o.hat) {
    case "turbanBig":
      return (
        <group position={[0, HEAD.h / 2 - 0.12, 0]} scale={0.86}>
          <mesh geometry={sphere(0.92, 40, 20)} material={plastic(c, 0.7)} scale={[1, 0.82, 1]} position={[0, 0.48, 0]} {...S} />
          <mesh geometry={torus(0.7, 0.2, 14, 40)} material={plastic(c, 0.7)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.12, 0]} {...S} />
          <mesh geometry={cyl(0.26, 0.32, 0.5, 24)} material={plastic(top, 0.55)} position={[0, 1.18, 0]} {...S} />
          <mesh geometry={sphere(0.12, 16, 8)} material={metal("#e8c35a")} position={[0, 0.62, 0.86]} {...S} />
          <mesh geometry={box(0.06, 0.42, 0.06, 0.02)} material={plastic("#ffffff", 0.4)} position={[0, 0.92, 0.84]} rotation={[0.25, 0, 0]} />
        </group>
      );
    case "turban":
      return (
        <group position={[0, HEAD.h / 2 - 0.12, 0]}>
          <mesh geometry={sphere(0.8, 36, 18)} material={plastic(c, 0.7)} scale={[1, 0.7, 1]} position={[0, 0.34, 0]} {...S} />
          <mesh geometry={torus(0.62, 0.16, 12, 36)} material={plastic(c, 0.7)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} {...S} />
          <mesh geometry={cyl(0.22, 0.28, 0.36, 24)} material={plastic(top, 0.55)} position={[0, 0.86, 0]} {...S} />
          <mesh geometry={sphere(0.09, 16, 8)} material={metal("#e8c35a")} position={[0, 0.46, 0.76]} {...S} />
        </group>
      );
    case "turbanKid":
      return (
        <group position={[0, HEAD.h / 2 - 0.1, 0]}>
          <mesh geometry={sphere(0.74, 32, 16)} material={plastic(c, 0.7)} scale={[1, 0.6, 1]} position={[0, 0.22, 0]} {...S} />
          <mesh geometry={torus(0.62, 0.13, 12, 36)} material={plastic(c, 0.7)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.06, 0]} {...S} />
          <mesh geometry={cyl(0.2, 0.25, 0.26, 24)} material={plastic(top, 0.55)} position={[0, 0.62, 0]} {...S} />
        </group>
      );
    case "turbanUlama":
      return (
        <group position={[0, HEAD.h / 2 - 0.12, 0]}>
          <mesh geometry={cyl(0.72, 0.7, 0.42, 36)} material={plastic(c, 0.75)} position={[0, 0.2, 0]} {...S} />
          <mesh geometry={torus(0.7, 0.13, 10, 36)} material={plastic(c, 0.75)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.06, 0]} {...S} />
          <mesh geometry={sphere(0.52, 28, 14, Math.PI * 2, Math.PI / 2)} material={plastic(top, 0.6)} position={[0, 0.4, 0]} {...S} />
        </group>
      );
    case "bork":
      // Janissary cap: white felt sleeve folding back + gold front plate
      return (
        <group position={[0, HEAD.h / 2 - 0.15, 0]}>
          <mesh geometry={cyl(0.7, 0.72, 0.36, 32)} material={plastic(c, 0.7)} position={[0, 0.15, 0]} {...S} />
          <mesh geometry={cyl(0.5, 0.66, 0.9, 32)} material={plastic(c, 0.7)} position={[0, 0.72, -0.05]} rotation={[-0.15, 0, 0]} {...S} />
          <mesh geometry={box(0.9, 0.12, 1.9, 0.05)} material={plastic(c, 0.7)} position={[0, 1.05, -0.95]} rotation={[-1.2, 0, 0]} {...S} />
          <mesh geometry={box(0.34, 0.5, 0.08, 0.03)} material={metal("#e2b84d")} position={[0, 0.45, 0.66]} {...S} />
        </group>
      );
    case "helmet":
      return (
        <group position={[0, HEAD.h / 2 - 0.2, 0]}>
          <mesh geometry={sphere(0.76, 32, 16, Math.PI * 2, Math.PI / 2)} material={metal("#a8adb3", 0.35)} position={[0, 0.06, 0]} {...S} />
          <mesh geometry={cyl(0.8, 0.8, 0.12, 32)} material={metal("#8d9297", 0.4)} position={[0, 0.06, 0]} {...S} />
          <mesh geometry={box(0.12, 0.5, 0.12, 0.03)} material={metal("#a8adb3", 0.35)} position={[0, 0.98, 0]} {...S} />
          <mesh geometry={box(0.14, 0.42, 0.9, 0.06)} material={plastic(o.hatTop ?? "#b3242a", 0.7)} position={[0, 1.02, -0.1]} {...S} />
        </group>
      );
    case "catCap":
      // topi bundar lembut bertelinga kucing + lidah topi pendek; rambut tetap tampil di bawahnya
      return (
        <group position={[0, HEAD.h / 2 + 0.02, 0]}>
          <mesh geometry={sphere(0.86, 10, 5, Math.PI * 2, Math.PI / 2)} material={plastic(c, 0.75)} scale={[1, 0.62, 1]} position={[0, 0.02, -0.04]} {...S} />
          <mesh geometry={cyl(0.86, 0.88, 0.14, 10)} material={plastic(clothShade(c, 0.8), 0.75)} position={[0, 0.02, -0.04]} {...S} />
          <mesh geometry={box(1.0, 0.07, 0.4, 0.03)} material={plastic(c, 0.75)} position={[0, 0.0, 0.82]} rotation={[0.12, 0, 0]} {...S} />
          {[-1, 1].map((k) => (
            <mesh key={k} geometry={cyl(0, 0.22, 0.36, 3)} material={plastic(c, 0.75)} position={[k * 0.5, 0.58, -0.02]} rotation={[0, 0, -k * 0.35]} {...S} />
          ))}
        </group>
      );
    case "boxHat": {
      // topi kotak bercoretan kucing, pinggiran lebar, telinga terkulai di kedua sisi
      const m = cloth(c, "plain", "doodle", "#f2f2f2");
      return (
        <group position={[0, HEAD.h / 2 + 0.05, 0]}>
          <mesh geometry={box(1.45, 0.75, 1.3, 0.08)} material={m} position={[0, 0.4, 0]} rotation={[-0.08, 0, 0]} {...S} />
          <mesh geometry={box(1.75, 0.1, 1.6, 0.04)} material={plastic(c, 0.75)} position={[0, 0.02, 0.05]} {...S} />
          {[-1, 1].map((k) => (
            <mesh key={k} geometry={box(0.75, 0.12, 0.5, 0.06)} material={plastic(c, 0.75)} position={[k * 0.98, -0.28, 0.05]} rotation={[0, 0, k * -1.0]} {...S} />
          ))}
        </group>
      );
    }
    case "berryStem": {
      // topi tangkai stroberi: kelopak daun hijau melebar di puncak rambut + batang melengkung ke atas
      return (
        <group position={[0, HEAD.h / 2 + 0.44, -0.02]}>
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            return (
              <group key={i} rotation={[0, a, 0]}>
                <mesh geometry={sphere(1, 10, 6)} material={plastic(c, 0.6)} position={[0, -0.12, 0.5]} rotation={[0.42, 0, 0]} scale={[0.27, 0.08, 0.5]} {...S} />
              </group>
            );
          })}
          <mesh geometry={sphere(0.2, 10, 6)} material={plastic(c, 0.6)} scale={[1, 0.5, 1]} {...S} />
          <mesh geometry={cyl(0.06, 0.08, 0.4, 8)} material={plastic(c, 0.6)} position={[0.02, 0.2, 0]} rotation={[0, 0, -0.15]} {...S} />
          <mesh geometry={cyl(0.05, 0.06, 0.3, 8)} material={plastic(c, 0.6)} position={[0.11, 0.45, 0]} rotation={[0, 0, -0.55]} {...S} />
        </group>
      );
    }
    case "fez":
      return <mesh geometry={cyl(0.42, 0.52, 0.55, 28)} material={plastic(top, 0.6)} position={[0, HEAD.h / 2 + 0.2, 0]} {...S} />;
    default:
      return o.hair ? <mesh geometry={hairGeometry(o.hairStyle ?? "short")} material={hairMaterial(o.hair)} {...S} /> : null;
  }
};

/** Lengan: kaos (lengan pendek), lengan panjang, atau tanpa lengan; tangan balok dengan jempol. */
const Arm: React.FC<{ o: Outfit; s: -1 | 1; sleeve: string }> = ({ o, s, sleeve }) => {
  const style = o.jacket && o.jacketStyle !== "vest" ? "long" : o.shirtStyle ?? "long";
  const sc = o.jacket && o.jacketStyle !== "vest" ? o.jacket : sleeve;
  const pat = o.jacket && o.jacketStyle !== "vest" ? "knit" : o.shirtPattern;
  const skin = plastic(o.skin, 0.55);
  return (
    <>
      {style === "long" ? (
        <mesh geometry={box(0.98, 1.6, 1, R)} material={sleeveMats(sc, pat, o.shirtPatternColor)} position={[0, -0.78, 0]} {...S} />
      ) : (
        <mesh geometry={box(0.92, 1.6, 0.94, R)} material={skin} position={[0, -0.84, 0]} {...S} />
      )}
      {style === "tee" ? <mesh geometry={box(1.04, 0.82, 1.06, 0.1)} material={sleeveMats(sc, pat, o.shirtPatternColor)} position={[0, -0.36, 0]} {...S} /> : null}
      {o.bellSleeves ? <mesh geometry={cyl(0.58, 0.95, 0.9, 8)} material={cloth(sc, "plain", "none", "", undefined, o.dressPattern, "#5a5a66")} position={[0, -1.35, 0]} {...S} /> : null}
      {o.wristband ? <mesh geometry={box(1.04, 0.32, 1.06, 0.06)} material={cloth(o.wristband, "plain", "none", "", undefined, "knit")} position={[0, -1.36, 0]} {...S} /> : null}
      {/* tangan: blok sedikit lebih lebar dengan celah sambungan + jempol di sisi dalam depan */}
      <mesh geometry={box(0.96, 0.52, 0.98, 0.14)} material={skin} position={[0, -1.78, 0.02]} {...S} />
      <mesh geometry={box(0.26, 0.34, 0.3, 0.08)} material={skin} position={[-s * 0.36, -1.66, 0.44]} {...S} />
    </>
  );
};

/** Sepatu: sneaker (sol putih tebal), chunky (sol sangat tebal), mary (sepatu datar bertali), bot. */
const Shoe: React.FC<{ o: Outfit }> = ({ o }) => {
  const c = o.shoes!;
  if (o.shoeStyle === "boot")
    return (
      <>
        <mesh geometry={box(1.02, 0.7, 1.08, 0.1)} material={plastic(c, 0.6)} position={[0, -1.62, 0.02]} {...S} />
        <mesh geometry={box(1.04, 0.14, 1.16, 0.05)} material={plastic(o.soles ?? clothShade(c, 0.5), 0.8)} position={[0, -1.93, 0.05]} {...S} />
      </>
    );
  if (o.shoeStyle === "fluffy")
    return (
      <>
        {/* bot bulu: badan bot membulat + lingkar bulu bergumpal di atas */}
        <mesh geometry={box(1.12, 0.42, 1.2, 0.2)} material={plastic(c, 0.95)} position={[0, -1.76, 0.04]} {...S} />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <mesh key={i} geometry={sphere(0.22, 6, 4)} material={plastic(c, 0.95)} position={[Math.cos(a) * 0.5, -1.56 + (i % 2) * 0.05, Math.sin(a) * 0.52]} {...S} />;
        })}
        <mesh geometry={box(1.1, 0.12, 1.22, 0.05)} material={plastic(clothShade(c, 0.82), 0.8)} position={[0, -1.95, 0.05]} {...S} />
      </>
    );
  if (o.shoeStyle === "mary")
    return (
      <>
        <mesh geometry={box(1.02, 0.3, 1.14, 0.12)} material={plastic(c, 0.35)} position={[0, -1.85, 0.07]} {...S} />
        <mesh geometry={box(1.06, 0.08, 0.2, 0.03)} material={plastic(c, 0.35)} position={[0, -1.62, 0.1]} {...S} />
      </>
    );
  const chunky = o.shoeStyle === "chunky";
  return (
    <>
      <mesh geometry={box(1.04, 0.4, 1.16, 0.14)} material={plastic(c, 0.45)} position={[0, chunky ? -1.66 : -1.74, 0.07]} {...S} />
      <mesh geometry={box(1.08, chunky ? 0.3 : 0.15, 1.24, 0.06)} material={plastic(o.soles ?? "#f4f4f2", 0.7)} position={[0, chunky ? -1.86 : -1.93, 0.09]} {...S} />
      {/* lidah + tiga tali, tutup ujung karet, dan garis samping */}
      <group position={[0, chunky ? 0.08 : 0, 0]}>
        <mesh geometry={box(0.5, 0.07, 0.42, 0.03)} material={plastic(clothShade(c, 1.35), 0.7)} position={[0, -1.54, 0.38]} rotation={[0.35, 0, 0]} {...S} />
        {[0, 1, 2].map((i) => <mesh key={i} geometry={box(0.56, 0.05, 0.055, 0.02)} material={plastic(o.soles ?? "#f4f4f2", 0.6)} position={[0, -1.475 - i * 0.045, 0.27 + i * 0.12]} rotation={[0.35, 0, 0]} />)}
        <mesh geometry={box(1.06, 0.17, 0.3, 0.08)} material={plastic(o.soles ?? "#f4f4f2", 0.55)} position={[0, -1.82, 0.54]} />
        {[-1, 1].map((k) => <mesh key={k} geometry={box(0.03, 0.1, 0.62, 0.012)} material={plastic(o.soles ?? "#f4f4f2", 0.55)} position={[k * 0.525, -1.71, -0.02]} rotation={[-0.3, 0, 0]} />)}
      </group>
    </>
  );
};

/** Lensa kacamata tembus pandang (sewarna bingkai, lebih terang). */
const lensMats = new Map<string, MeshStandardMaterial>();
const tintedLens = (c: string) => {
  let m = lensMats.get(c);
  if (!m) {
    m = new MeshStandardMaterial({ color: new Color(clothShade(c, 1.6)), roughness: 0.1, transparent: true, opacity: 0.4, depthWrite: false });
    lensMats.set(c, m);
  }
  return m;
};

/** Pita kecil (kalung, jepit rambut). */
const Bow: React.FC<{ c: string; pos: V3; s?: number }> = ({ c, pos, s = 1 }) => (
  <group position={pos} scale={s}>
    {[-1, 1].map((k) => (
      <mesh key={k} geometry={cyl(0.02, 0.14, 0.2, 4)} material={plastic(c, 0.5)} position={[k * 0.1, 0, 0]} rotation={[0, 0, (k * Math.PI) / 2]} {...S} />
    ))}
    <mesh geometry={box(0.08, 0.08, 0.06, 0.02)} material={plastic(c, 0.5)} {...S} />
    {[-1, 1].map((k) => (
      <mesh key={`t${k}`} geometry={box(0.05, 0.16, 0.03, 0.01)} material={plastic(c, 0.5)} position={[k * 0.05, -0.1, 0]} rotation={[0, 0, k * 0.4]} />
    ))}
  </group>
);

/** Stroberi low-poly: badan merah meruncing + biji kuning + kelopak daun hijau. Sumbu ke +y (daun di atas). */
const SEEDS = Array.from({ length: 34 }, (_, i) => {
  const yy = 0.75 - (i / 34) * 1.4; // dari atas ke bawah
  const a = i * 2.4;
  return [yy, a] as [number, number];
});
const berryR = (yy: number) => Math.max(0.12, Math.sqrt(Math.max(0, 1 - ((yy - 0.15) / 1.0) ** 2)) * (yy > 0.15 ? 1 : 0.55 + (yy + 0.85) * 0.45));
export const Strawberry: React.FC<{ s?: number; leaf?: string; seeds?: boolean }> = ({ s = 1, leaf = "#8fd16a", seeds = true }) => (
  <group scale={s}>
    <mesh geometry={sphere(1, 12, 8)} material={plastic("#d8262f", 0.35)} scale={[0.92, 0.72, 0.92]} position={[0, 0.2, 0]} {...S} />
    <mesh geometry={cyl(0.86, 0.14, 1.1, 12)} material={plastic("#d8262f", 0.35)} position={[0, -0.35, 0]} {...S} />
    {seeds
      ? SEEDS.map(([yy, a], i) => {
          const rr = berryR(yy) * 0.9 + 0.02;
          return <mesh key={i} geometry={box(0.05, 0.11, 0.03, 0.01)} material={plastic("#f3d36b", 0.5)} position={[Math.cos(a) * rr, yy, Math.sin(a) * rr]} rotation={[0, -a + Math.PI / 2, 0]} />;
        })
      : null}
    {Array.from({ length: 7 }, (_, i) => (
      <group key={`l${i}`} rotation={[0, (i / 7) * Math.PI * 2, 0]}>
        <mesh geometry={cyl(0, 0.16, 0.6, 4)} material={plastic(leaf, 0.6)} position={[0, 0.78, 0.38]} rotation={[1.2, 0, 0]} scale={[1, 1, 0.35]} {...S} />
      </group>
    ))}
    <mesh geometry={cyl(0.06, 0.08, 0.35, 6)} material={plastic(leaf, 0.6)} position={[0, 1.0, 0]} {...S} />
  </group>
);

/** Garpu perak panjang (dipanggul melintang di punggung): ujung gagang bercap telapak kucing di dekat tanah,
 *  kepala garpu berukir hati di atas bahu, pita merah di leher garpu, stroberi raksasa tertusuk di ujung garpu.
 *  Titik asal = ujung gagang; sumbu garpu ke +y. */
const FORK = metal("#eef0f4", 0.22);
const BerryFork: React.FC = () => (
  <group>
    {/* ujung gagang melebar + cap telapak (sisi depan & belakang) */}
    <mesh geometry={sphere(0.3, 10, 6)} material={FORK} scale={[1, 1.35, 0.35]} position={[0, 0.25, 0]} {...S} />
    {[-1, 1].map((f) => (
      <group key={f} position={[0, 0.22, f * 0.1]} rotation={[0, f < 0 ? Math.PI : 0, 0]}>
        <mesh geometry={sphere(0.09, 8, 4)} material={plastic("#c4c7ce", 0.5)} scale={[1, 0.85, 0.3]} position={[0, -0.05, 0]} />
        {[-0.11, -0.04, 0.04, 0.11].map((x, i) => (
          <mesh key={i} geometry={sphere(0.035, 6, 4)} material={plastic("#c4c7ce", 0.5)} scale={[1, 1, 0.3]} position={[x, 0.08 + (i === 1 || i === 2 ? 0.04 : 0), 0]} />
        ))}
      </group>
    ))}
    <mesh geometry={cyl(0.09, 0.13, 5.0, 8)} material={FORK} position={[0, 2.95, 0]} {...S} />
    <mesh geometry={sphere(0.14, 8, 6)} material={FORK} position={[0, 5.45, 0]} {...S} />
    {/* kepala garpu + ukiran hati */}
    <mesh geometry={box(0.7, 0.42, 0.08, 0.04)} material={FORK} position={[0, 5.75, 0]} {...S} />
    {[-0.14, 0, 0.14].map((x) => (
      <mesh key={x} geometry={torus(0.05, 0.012, 4, 10)} material={plastic("#b9bcc4", 0.5)} position={[x, 5.72, -0.045]} />
    ))}
    {[-0.27, -0.09, 0.09, 0.27].map((x) => (
      <mesh key={x} geometry={box(0.09, 0.85, 0.07, 0.02)} material={FORK} position={[x, 6.35, 0]} {...S} />
    ))}
    <group position={[0, 7.05, 0]} rotation={[0, 0, 0.6]}>
      <Strawberry s={1.15} />
    </group>
    {/* pita merah besar di leher garpu */}
    <group position={[0, 5.2, -0.1]} rotation={[0, 0, -0.3]}>
      {[-1, 1].map((k) => (
        <mesh key={k} geometry={cyl(0.05, 0.32, 0.55, 4)} material={plastic("#d42a32", 0.45)} position={[k * 0.28, 0, 0]} rotation={[0, 0, (k * Math.PI) / 2]} {...S} />
      ))}
      <mesh geometry={box(0.18, 0.18, 0.14, 0.05)} material={plastic("#d42a32", 0.45)} {...S} />
      {[-1, 1].map((k) => (
        <mesh key={`t${k}`} geometry={box(0.14, 0.7, 0.05, 0.02)} material={plastic("#d42a32", 0.45)} position={[k * 0.14, -0.4, 0]} rotation={[0, 0, k * 0.35]} {...S} />
      ))}
    </group>
  </group>
);

/** Ekor kucing: rantai ruas mengecil yang turun lalu melengkung ke samping; ujung pipih bercap telapak. */
const TAIL_BEND: [number, number][] = [[0.75, 0.15], [-0.2, 0.2], [-0.2, 0.15], [-0.15, 0.1], [-0.1, 0.1], [0, 0.2], [0, 0.3]];
const CatTail: React.FC<{ c: string }> = ({ c }) => {
  const seg = 0.36;
  let node: React.ReactNode = (
    <group position={[0, -seg, 0]}>
      <mesh geometry={sphere(0.16, 10, 6)} material={plastic(c, 0.8)} scale={[1, 1.3, 0.75]} position={[0, -0.12, 0]} {...S} />
      <mesh geometry={sphere(0.055, 8, 4)} material={plastic("#b9b9c0", 0.6)} scale={[1, 1, 0.4]} position={[0, -0.16, 0.115]} />
      {[-0.06, -0.02, 0.02, 0.06].map((x, i) => (
        <mesh key={i} geometry={sphere(0.022, 6, 4)} material={plastic("#b9b9c0", 0.6)} scale={[1, 1, 0.4]} position={[x, -0.07 + Math.abs(x) * -0.6 + (i === 1 || i === 2 ? 0.02 : 0), 0.115]} />
      ))}
    </group>
  );
  for (let i = TAIL_BEND.length - 1; i >= 0; i--) {
    const [rx, rz] = TAIL_BEND[i];
    const r = 0.12 - i * 0.006;
    node = (
      <group position={[0, i === 0 ? 0 : -seg, 0]} rotation={[rx, 0, rz]}>
        <mesh geometry={cyl(r * 0.92, r, seg + 0.04, 8)} material={plastic(c, 0.8)} position={[0, -seg / 2, 0]} {...S} />
        {node}
      </group>
    );
  }
  return <>{node}</>;
};

/** Aksesori di kepala (dalam ruang kepala: pusat kepala = 0, wajah ke +z). */
const HeadAcc: React.FC<{ o: Outfit }> = ({ o }) => {
  const acc = o.acc ?? [];
  const T = HEAD.h / 2, HW = HEAD.w / 2, HD = HEAD.d / 2;
  return (
    <>
      {acc.includes("daisyClip") ? (
        <group position={[HW + 0.02, T - 0.02, 0.3]} rotation={[0, Math.PI / 2.4, 0]}>
          {Array.from({ length: 10 }, (_, i) => (
            <mesh key={i} geometry={box(0.07, 0.24, 0.03, 0.02)} material={plastic("#fbfbf6", 0.5)} position={[Math.cos((i / 10) * Math.PI * 2) * 0.13, Math.sin((i / 10) * Math.PI * 2) * 0.13, 0]} rotation={[0, 0, (i / 10) * Math.PI * 2 - Math.PI / 2]} />
          ))}
          <mesh geometry={cyl(0.07, 0.07, 0.06, 12)} material={plastic("#f2c94c", 0.5)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]} />
        </group>
      ) : null}
      {acc.includes("xClip") ? (
        <group position={[-HW + 0.22, T - 0.26, HD + 0.16]} rotation={[0.08, 0.2, 0]}>
          {[-1, 1].map((k) => (
            <mesh key={k} geometry={box(0.36, 0.05, 0.04, 0.015)} material={plastic(o.accColor ?? "#c9e47a", 0.4)} rotation={[0, 0, k * 0.45]} position={[0, k * 0.02, 0]} />
          ))}
        </group>
      ) : null}
      {acc.includes("bowClip") ? <Bow c={o.accColor ?? "#141414"} pos={[HW - 0.1, T + 0.12, 0.3]} s={1.4} /> : null}
      {acc.includes("sunglassesHead") ? (
        o.glasses ? (
        <group position={[0, T + 0.4, 0.22]} rotation={[-0.3, 0, 0]}>
          {/* bingkai bulat berwarna + lensa tembus pandang berwarna senada */}
          {[-1, 1].map((k) => (
            <group key={k} position={[k * 0.29, 0, 0]}>
              <mesh geometry={torus(0.18, 0.035, 6, 20)} material={plastic(o.glasses!, 0.35)} scale={[1.15, 0.9, 1]} {...S} />
              <mesh geometry={cyl(0.17, 0.17, 0.02, 18)} material={tintedLens(o.glasses!)} scale={[1.15, 1, 0.9]} rotation={[Math.PI / 2, 0, 0]} />
            </group>
          ))}
          <mesh geometry={box(0.16, 0.05, 0.05, 0.02)} material={plastic(o.glasses, 0.35)} position={[0, 0.06, 0]} />
          {[-1, 1].map((k) => (
            <mesh key={`a${k}`} geometry={box(0.05, 0.05, 0.8, 0.01)} material={plastic(o.glasses!, 0.35)} position={[k * 0.56, 0.04, -0.4]} />
          ))}
        </group>
      ) : (
        <group position={[0, T + 0.4, 0.22]} rotation={[-0.3, 0, 0]}>
          {[-1, 1].map((k) => (
            <mesh key={k} geometry={box(0.42, 0.2, 0.06, 0.04)} material={metal("#1a1c20", 0.25)} position={[k * 0.27, 0, 0]} {...S} />
          ))}
          <mesh geometry={box(1.15, 0.05, 0.05, 0.02)} material={metal("#c8ccd2", 0.3)} position={[0, 0.08, 0]} />
          {[-1, 1].map((k) => (
            <mesh key={`a${k}`} geometry={box(0.04, 0.04, 0.8, 0.01)} material={metal("#c8ccd2", 0.3)} position={[k * 0.57, 0.06, -0.4]} />
          ))}
        </group>
        )
      ) : null}
      {acc.includes("crossEarrings")
        ? [-1, 1].map((k) => (
            <group key={k} position={[k * (HW + 0.04), -0.22, 0.05]}>
              <mesh geometry={torus(0.05, 0.015, 6, 12)} material={metal("#d0d4da", 0.25)} position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
              <mesh geometry={box(0.035, 0.26, 0.035, 0.01)} material={metal(k < 0 ? "#1a1a1a" : "#d0d4da", 0.25)} position={[0, -0.18, 0]} />
              <mesh geometry={box(0.035, 0.035, 0.14, 0.01)} material={metal(k < 0 ? "#1a1a1a" : "#d0d4da", 0.25)} position={[0, -0.11, 0]} />
            </group>
          ))
        : null}
      {acc.includes("veil") ? (
        <group>
          {/* tudung kain gelap: menutup puncak, sisi, dan belakang sampai punggung */}
          <mesh geometry={box(HEAD.w + 0.5, 0.36, HEAD.d + 0.46, 0.14)} material={cloth(o.accColor ?? "#121216", "plain", "none", "", undefined, "lace", "#3a3a44")} position={[0, T + 0.24, -0.2]} {...S} />
          {[-1, 1].map((k) => (
            <mesh key={k} geometry={box(0.16, 2.4, HEAD.d + 0.3, 0.06)} material={cloth(o.accColor ?? "#121216", "plain", "none", "", undefined, "lace", "#3a3a44")} position={[k * (HW + 0.3), T - 1.1, -0.3]} rotation={[0, 0, k * -0.08]} {...S} />
          ))}
          <mesh geometry={box(HEAD.w + 0.75, 2.6, 0.16, 0.06)} material={cloth(o.accColor ?? "#121216", "plain", "none", "", undefined, "lace", "#3a3a44")} position={[0, T - 1.2, -HD - 0.3]} {...S} />
          {/* hiasan renda runcing di atas dahi */}
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={`l${i}`} geometry={cyl(0, 0.06, 0.16, 4)} material={metal("#2a2a30", 0.4)} position={[-0.72 + i * 0.18, T + 0.47, HD - 0.02]} />
          ))}
          <mesh geometry={box(HEAD.w + 0.4, 0.07, 0.07, 0.02)} material={metal("#8a8f98", 0.3)} position={[0, T + 0.32, HD + 0.02]} />
        </group>
      ) : null}
    </>
  );
};

export const Avatar: React.FC<{
  o: Outfit;
  pose?: Pose;
  expr?: Expr;
  pos?: [number, number, number];
  yaw?: number;
  scale?: number;
  holding?: "flag" | "scroll" | "sword" | "none";
  flagT?: number;
  /** Benda bebas di tangan kanan/kiri (koordinat lokal tangan: telapak di [0,-1.95,0]). */
  rh?: React.ReactNode;
  lh?: React.ReactNode;
  /** Kantung mata gelap (begadang). */
  bags?: boolean;
  /** Bukaan mulut saat bicara: 0 (ikut ekspresi) sampai 3. */
  talk?: number;
}> = ({ o, pose = REST, expr = "neutral", pos = [0, 0, 0], yaw = 0, scale = 1, holding = "none", flagT = 0, rh, lh, bags = false, talk = 0 }) => {
  const sleeve = o.sleeve ?? o.shirt;
  const sit = pose.sit ?? 0;
  const legSit = -sit * Math.PI / 2;
  const B = BODY[o.body ?? "classic"];
  const acc = o.acc ?? [];
  const jk = o.jacket;
  const dLen = o.dressLen ?? 1.1;
  const sockLen = o.socksLen ?? 1.0;
  const sLen = o.shortsLen ?? 0.95;
  return (
    <group position={pos} rotation={[0, yaw, 0]} scale={scale}>
      <group position={[0, pose.bob - sit * B.hip * 0.5, 0]}>
        {/* kaki: celana bertekstur + sepatu */}
        {([-1, 1] as const).map((s) => (
          <group key={s} position={[s * B.legX, B.hip, 0]} rotation={[(s < 0 ? pose.ll : pose.rl) * -1 + legSit, 0, 0]}>
            <group scale={B.legS}>
              {o.pantsStyle === "shorts" ? (
                <>
                  <mesh geometry={box(0.96, sLen, 1, R)} material={pantsMats(o.pants, undefined, o.pantsPattern, o.pantsPatternColor)} position={[0, -sLen / 2 + 0.005, 0]} {...S} />
                  <mesh geometry={box(0.9, 2.1 - sLen, 0.92, R)} material={plastic(o.skin, 0.55)} position={[0, -(sLen + 2.0) / 2 + 0.075, 0]} {...S} />
                  {o.fray
                    ? FRAY.map(([x, z, h, ry], i) => (
                        <mesh key={i} geometry={box(0.07, h, 0.05, 0.015)} material={plastic(o.fray!, 0.9)} position={[x, -sLen - h / 2, z]} rotation={[0, ry, (i % 3 - 1) * 0.12]} />
                      ))
                    : null}
                </>
              ) : (
                <mesh geometry={box(0.96, 2, 1, R)} material={pantsMats(o.pants, o.cuff, o.pantsPattern, o.pantsPatternColor)} position={[0, -1, 0]} {...S} />
              )}
              {o.warmers ? <mesh geometry={box(1.06, 0.95, 1.08, 0.12)} material={cloth(o.warmers, "plain", "none", "", undefined, "knit")} position={[0, -1.35, 0]} {...S} /> : null}
              {o.socks ? (
                <>
                  <mesh geometry={box(0.98, o.socksHigh ? sockLen : 0.42, 1.0, 0.1)} material={cloth(o.socks, "plain", "none", "", undefined, o.socksPattern ?? "knit", o.socksPatternColor ?? "#9a9aa0")} position={[0, o.socksHigh ? -1.95 + sockLen / 2 : -1.55, 0]} {...S} />
                  <mesh geometry={box(1.16, 0.14, 1.18, 0.05)} material={cloth(o.socks, "plain", "none", "", undefined, o.socksPattern ? "lace" : o.socksHigh ? "knit" : "lace", "#b8b8b8")} position={[0, o.socksHigh ? -1.98 + sockLen : -1.36, 0]} {...S} />
                </>
              ) : null}
              {o.thighStrap && s < 0 ? (
                <>
                  <mesh geometry={box(1.02, 0.13, 1.04, 0.04)} material={plastic(o.thighStrap, 0.5)} position={[0, -1.1, 0]} {...S} />
                  <mesh geometry={box(0.18, 0.18, 0.06, 0.03)} material={metal("#d0d4da", 0.3)} position={[-0.25, -1.1, 0.53]} />
                </>
              ) : null}
              {o.shoes ? <Shoe o={o} /> : null}
            </group>
          </group>
        ))}
        {/* badan atas berporos di pinggul untuk condong */}
        <group position={[0, B.hip, 0]} rotation={[pose.lean, 0, 0]}>
          <group scale={B.torsoS}>
            {o.crop ? (
              <>
                <mesh geometry={box(2, 1.45, 1, R)} material={shirtMats(o.shirt, o.print, o.printColor, o.shirtPattern, o.shirtPatternColor)} position={[0, 1.275, 0]} {...S} />
                <mesh geometry={box(1.94, 0.6, 0.94, R)} material={plastic(o.skin, 0.55)} position={[0, 0.3, 0]} {...S} />
              </>
            ) : (
              <mesh geometry={box(2, 2, 1, R)} material={shirtMats(o.shirt, o.print, o.printColor, o.shirtPattern, o.shirtPatternColor)} position={[0, 1, 0]} {...S} />
            )}
            {jk ? (
              <>
                {/* luaran: cangkang belakang+sisi (sisi depan tersembunyi di dalam badan) + dua panel depan */}
                <mesh geometry={box(2.08, 2.02, 1.0, R)} material={cloth(jk, "shirtSide", "none", "", undefined, o.jacketStyle === "vest" ? "none" : "knit")} position={[0, 1, -0.07]} {...S} />
                {[-1, 1].map((k) => (
                  <mesh key={k} geometry={box(0.66, 2.02, 0.1, 0.04)} material={cloth(jk, "plain", "none", "", undefined, o.jacketStyle === "vest" ? "none" : "knit")} position={[k * 0.71, 1, 0.52]} rotation={[0, k * -0.05, 0]} {...S} />
                ))}
                {o.jacketButtons ? [0.5, 0.95, 1.4].map((y) => <mesh key={y} geometry={cyl(0.06, 0.06, 0.04, 10)} material={plastic(o.jacketButtons!, 0.4)} position={[-0.45, y, 0.58]} rotation={[Math.PI / 2, 0, 0]} />) : null}
              </>
            ) : null}
            {o.overalls ? (
              <>
                <mesh geometry={box(1.3, 1.05, 0.08, 0.04)} material={[...Array(4).fill(plastic(o.overalls, 0.7)), cloth(o.overalls, "shirtFront", o.overallsPrint ?? "none", "#f4f4f4"), plastic(o.overalls, 0.7)]} position={[0, 0.72, 0.53]} {...S} />
                <mesh geometry={box(2.04, 0.5, 1.04, 0.06)} material={plastic(o.overalls, 0.7)} position={[0, 0.22, 0]} {...S} />
                {[-1, 1].map((k) => (
                  <group key={k}>
                    <mesh geometry={box(0.2, 0.95, 0.06, 0.02)} material={plastic(o.overalls!, 0.7)} position={[k * 0.55, 1.62, 0.53]} {...S} />
                    <mesh geometry={box(0.2, 0.06, 1.04, 0.02)} material={plastic(o.overalls!, 0.7)} position={[k * 0.55, 2.02, 0]} {...S} />
                    <mesh geometry={box(0.2, 1.8, 0.06, 0.02)} material={plastic(o.overalls!, 0.7)} position={[k * 0.55, 1.1, -0.53]} {...S} />
                    <mesh geometry={cyl(0.07, 0.07, 0.05, 10)} material={metal("#d0d4da", 0.3)} position={[k * 0.55, 1.22, 0.57]} rotation={[Math.PI / 2, 0, 0]} />
                  </group>
                ))}
              </>
            ) : null}
            {o.tie ? (
              <>
                <mesh geometry={box(0.24, 0.2, 0.08, 0.04)} material={plastic(o.tie, 0.5)} position={[0, 1.86, 0.54]} {...S} />
                <mesh geometry={box(0.2, 1.1, 0.05, 0.03)} material={plastic(o.tie, 0.5)} position={[0, 1.2, 0.53]} {...S} />
                <mesh geometry={cyl(0, 0.14, 0.2, 4)} material={plastic(o.tie, 0.5)} position={[0, 0.58, 0.53]} rotation={[Math.PI, Math.PI / 4, 0]} {...S} />
              </>
            ) : null}
            {o.belt ? <mesh geometry={box(2.02, 0.16, 1.03, 0.05)} material={plastic(o.belt, 0.75)} position={[0, 0.07, 0]} {...S} /> : null}
            {o.dress ? (
              <group position={[0, 0.15, 0]} rotation={[sit * -1.2, 0, 0]}>
                <mesh geometry={cyl(1.2, 1.2 + dLen * 0.45, dLen, 16)} material={cloth(o.dress, "plain", "none", "", undefined, o.dressPattern, "#4a4a55")} position={[0, -dLen / 2, 0]} scale={[1, 1, 0.8]} rotation={[0, Math.PI / 8, 0]} {...S} />
                <mesh geometry={cyl(1.24 + dLen * 0.45, 1.32 + dLen * 0.5, 0.22, 16)} material={cloth(clothShade(o.dress, 1.4), "plain", "none", "", undefined, "lace", "#000000")} position={[0, -dLen - 0.05, 0]} scale={[1, 1, 0.8]} rotation={[0, Math.PI / 8, 0]} {...S} />
              </group>
            ) : null}
            {o.bodice ? (
              <>
                {/* panel korset depan + tali silang + pita kecil di leher */}
                <mesh geometry={box(1.0, 1.3, 0.06, 0.03)} material={plastic(o.bodice, 0.7)} position={[0, 1.18, 0.52]} {...S} />
                <mesh geometry={box(2.06, 0.24, 1.06, 0.05)} material={cloth(o.bodice, "plain", "none", "", undefined, "lace", "#c8c8c8")} position={[0, 0.3, 0]} {...S} />
                {[0.95, 1.2, 1.45].flatMap((y) =>
                  [-1, 1].map((k) => <mesh key={`${y}${k}`} geometry={box(1.0, 0.045, 0.03, 0.01)} material={plastic(o.laces ?? "#d42a32", 0.5)} position={[0, y, 0.565]} rotation={[0, 0, k * 0.22]} />),
                )}
                <Bow c={o.laces ?? "#d42a32"} pos={[0, 1.78, 0.57]} s={1.3} />
              </>
            ) : null}
            {acc.includes("berryCharms")
              ? [-1, 1].map((k) => (
                  <group key={`ch${k}`} position={[k * 0.74, 1.3, 0.56]}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <mesh key={i} geometry={sphere(0.07, 6, 4)} material={plastic("#fbfbf6", 0.5)} scale={[1, 1, 0.5]} position={[Math.cos((i / 5) * Math.PI * 2) * 0.09, Math.sin((i / 5) * Math.PI * 2) * 0.09, 0]} />
                    ))}
                    <mesh geometry={sphere(0.045, 6, 4)} material={plastic("#f2c94c", 0.5)} position={[0, 0, 0.03]} />
                    {[-1, 1].map((m) => (
                      <mesh key={`lf${m}`} geometry={sphere(0.1, 6, 4)} material={plastic("#6fbf4f", 0.6)} scale={[1.3, 0.6, 0.4]} position={[m * 0.17, -0.1, -0.01]} rotation={[0, 0, m * 0.5]} />
                    ))}
                    <group position={[-0.06, -0.35, 0.02]}><Strawberry s={0.13} seeds={false} /></group>
                    <group position={[0.1, -0.52, 0.02]}><Strawberry s={0.11} seeds={false} /></group>
                  </group>
                ))
              : null}
            {o.trim ? <mesh geometry={box(0.34, 2.0, 0.06, 0.02)} material={plastic(o.trim)} position={[0, 1, 0.51]} {...S} /> : null}
            {o.sash ? <mesh geometry={box(2.06, 0.34, 1.06, 0.06)} material={plastic(o.sash)} position={[0, 0.25, 0]} {...S} /> : null}
            {o.robe ? (
              <>
                <mesh geometry={box(2.1, 1.25, 1.12, 0.08)} material={shirtMats(o.robe)} position={[0, -0.5, 0]} rotation={[sit * -1.2, 0, 0]} {...S} />
                {o.trim ? <mesh geometry={box(0.34, 1.2, 0.06, 0.02)} material={plastic(o.trim)} position={[0, -0.5, 0.58]} /> : null}
              </>
            ) : null}
            {o.cape ? <mesh geometry={box(2.1, 2.6, 0.16, 0.06)} material={plastic(o.cape, 0.75)} position={[0, 0.75, -0.62]} rotation={[0.06, 0, 0]} {...S} /> : null}
            {acc.includes("scarf") ? (
              <>
                <mesh geometry={box(1.5, 0.42, 1.12, 0.16)} material={cloth(o.accColor ?? "#1d1d20", "plain", "none", "", undefined, "knit")} position={[0, 1.92, 0.02]} {...S} />
                <mesh geometry={box(0.42, 1.0, 0.14, 0.06)} material={cloth(o.accColor ?? "#1d1d20", "plain", "none", "", undefined, "knit")} position={[0.3, 1.35, 0.58]} rotation={[0.05, 0, 0.12]} {...S} />
              </>
            ) : null}
            {acc.includes("bowNecklace") ? (
              <>
                <mesh geometry={torus(0.52, 0.018, 6, 28)} material={plastic(o.accColor ?? "#141414", 0.5)} position={[0, 2.0, 0.05]} rotation={[Math.PI / 2 - 0.25, 0, 0]} />
                <Bow c={o.accColor ?? "#141414"} pos={[0, 1.85, 0.54]} s={0.9} />
              </>
            ) : null}
          </group>
          {o.back === "berryFork" ? (
            <group position={[2.1, -B.hip + 0.12, -0.75 * B.torsoS[2]]} rotation={[-0.06, 0, 0.69]} scale={0.82}>
              <BerryFork />
            </group>
          ) : null}
          {o.tail ? (
            <group position={[0.15, 0.25, -0.5 * B.torsoS[2]]} rotation={[0, 0, 0]}>
              <CatTail c={o.tail} />
            </group>
          ) : null}
          {/* lengan */}
          {([-1, 1] as const).map((s) => {
            const a = s < 0 ? pose.la : pose.ra;
            return (
              <group key={s} position={[s * B.armX, B.th * 0.975, 0]} rotation={[-a[0], 0, s * a[1]]}>
                <group scale={B.armS}>
                  <Arm o={o} s={s} sleeve={sleeve} />
                </group>
                {s > 0 && rh ? <group position={[0, -1.95 * B.armS[1], 0]}>{rh}</group> : null}
                {s < 0 && lh ? <group position={[0, -1.95 * B.armS[1], 0]}>{lh}</group> : null}
                {s > 0 && holding === "flag" ? <Flag t={flagT} /> : null}
                {s > 0 && holding === "sword" ? (
                  <group position={[0, -1.85, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
                    <mesh geometry={box(0.16, 2.6, 0.06, 0.02)} material={metal("#d6dbe0", 0.2)} position={[0, 1.4, 0]} {...S} />
                    <mesh geometry={box(0.7, 0.14, 0.2, 0.04)} material={metal("#e2b84d")} position={[0, 0.1, 0]} {...S} />
                  </group>
                ) : null}
                {s < 0 && holding === "scroll" ? (
                  <mesh geometry={cyl(0.16, 0.16, 1.2, 16)} material={plastic("#f0e2bc")} position={[0, -1.9, 0.35]} rotation={[0, 0, Math.PI / 2]} {...S} />
                ) : null}
              </group>
            );
          })}
          {/* kepala */}
          <group position={[0, B.th + HEAD.h / 2 + 0.06, 0]} rotation={[-pose.hp, pose.hy, 0]}>
            <mesh geometry={cyl(0.34, 0.38, 0.24, 20)} material={plastic(o.skin, 0.55)} position={[0, -HEAD.h / 2 - 0.04, 0]} />
            <mesh geometry={headGeometry()} material={faceMaterial(o.skin, expr, o.face, o.eyes, o.brows, bags, o.faceInk, o.mouth, talk)} {...S} />
            {o.beard && o.beardStyle === "full" ? (
              <group>
                {/* brewok: dagu + rahang + kumis, celah di mulut */}
                <mesh geometry={box(1.3, 0.34, 0.36, 0.12)} material={hairMaterial(o.beard!, true)} position={[0, -0.55, 0.52]} {...S} />
                {[-0.42, -0.14, 0.14, 0.42].map((x, i) => (
                  <mesh key={`b${i}`} geometry={cyl(0, 0.2, 0.36, 4)} material={hairMaterial(o.beard!, true)} position={[x, -0.82, 0.48]} rotation={[Math.PI, (i * 0.7) % 1, 0]} {...S} />
                ))}
                {[-1, 1].map((k) => (
                  <mesh key={k} geometry={box(0.2, 0.75, 0.9, 0.08)} material={hairMaterial(o.beard!, true)} position={[k * 0.67, -0.25, 0.1]} {...S} />
                ))}
                <mesh geometry={box(0.6, 0.12, 0.1, 0.05)} material={hairMaterial(o.beard!, true)} position={[0, -0.19, 0.63]} {...S} />
                <mesh geometry={box(0.34, 0.12, 0.1, 0.04)} material={hairMaterial(o.beard!, true)} position={[0, -0.4, 0.63]} {...S} />
              </group>
            ) : o.beard ? (
              <mesh geometry={box(1.1, 0.5, 0.34, 0.12)} material={plastic(o.beard, 0.8)} position={[0, -0.5, 0.56]} {...S} />
            ) : null}
            {o.hat === "none" ? <HatMesh o={o} /> : <group scale={[1.14, 1, 1.12]}><HatMesh o={o} /></group>}
            {o.hat !== "none" && o.hair && o.hairStyle ? <mesh geometry={hairGeometry(o.hairStyle)} material={hairMaterial(o.hair)} {...S} /> : null}
            <HeadAcc o={o} />
          </group>
        </group>
      </group>
    </group>
  );
};

/** Ottoman-red flag on a pole held in the right hand; waves with t. */
export const Flag: React.FC<{ t: number; color?: string; pole?: number }> = ({ t, color = "#c8102e", pole = 7 }) => (
  <group position={[0, -1.85, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh geometry={cyl(0.08, 0.08, pole, 10)} material={plastic("#6b4a2b")} position={[0, pole / 2 - 1.2, 0]} {...S} />
    <mesh geometry={sphere(0.18, 12, 8)} material={metal("#e8c35a")} position={[0, pole - 1.1, 0]} />
    <FlagCloth t={t} color={color} pos={[0, pole - 2.1, 0]} />
  </group>
);

/** A flag made of a few hinged blocky strips (game-style waving). */
export const FlagCloth: React.FC<{ t: number; color?: string; pos: [number, number, number]; w?: number; h?: number; emblem?: boolean }> = ({
  t,
  color = "#c8102e",
  pos,
  w = 3.2,
  h = 2.0,
  emblem = true,
}) => {
  const n = 5;
  const sw = w / n;
  let acc: React.ReactNode = null;
  for (let i = n - 1; i >= 0; i--) {
    const ang = Math.sin(t * 5 - i * 0.9) * 0.22;
    acc = (
      <group position={[i === 0 ? 0.08 : sw, 0, 0]} rotation={[0, ang, 0]}>
        <mesh geometry={box(sw + 0.02, h, 0.07, 0.02)} material={plastic(color, 0.7)} position={[sw / 2, 0, 0]} castShadow />
        {emblem && i === 2 ? (
          <group position={[sw / 2, 0, 0]}>
            <mesh geometry={torus(0.42, 0.11, 8, 28, Math.PI * 1.5)} material={plastic("#ffffff", 0.6)} rotation={[0, 0, Math.PI * 0.5]} position={[-0.05, 0, 0.05]} />
            <mesh geometry={box(0.24, 0.24, 0.08, 0.02)} material={plastic("#ffffff", 0.6)} position={[0.35, 0, 0.05]} rotation={[0, 0, Math.PI / 4]} />
          </group>
        ) : null}
        {acc}
      </group>
    );
  }
  return <group position={pos}>{acc}</group>;
};

export const glint = glow;

// ── Cast ───────────────────────────────────────────────────────────────────
export const CAST = {
  fatih: { skin: "#d9a273", shirt: "#b3141f", sleeve: "#b3141f", pants: "#2a2f45", shoes: "#3a2616", robe: "#b3141f", sash: "#e2b84d", trim: "#e2b84d", hat: "turbanBig", hatColor: "#f6f3ec", hatTop: "#b3141f" },
  fatihKid: { skin: "#dcaa7c", shirt: "#1f7a4d", pants: "#e9dfc6", shoes: "#5a3a1e", sash: "#e2b84d", hat: "turbanKid", hatColor: "#f6f3ec", hatTop: "#1f7a4d" },
  fatihOld: { skin: "#cf9a6c", shirt: "#7a1520", pants: "#2a2f45", shoes: "#3a2616", robe: "#7a1520", sash: "#e2b84d", trim: "#e2b84d", hat: "turbanBig", hatColor: "#f6f3ec", hatTop: "#7a1520", beard: "#d9d6cf" },
  baby: { skin: "#e3b38a", shirt: "#ffffff", pants: "#ffffff", hat: "none", hair: "#3a2414" },
  murad: { skin: "#c99063", shirt: "#1d4f8c", pants: "#2a2f45", shoes: "#3a2616", robe: "#1d4f8c", sash: "#e2b84d", trim: "#e2b84d", hat: "turbanBig", hatColor: "#f6f3ec", hatTop: "#1d4f8c", beard: "#2b1a10" },
  ulama: { skin: "#c48a5c", shirt: "#e9e2d0", pants: "#e9e2d0", shoes: "#5a3a1e", robe: "#e9e2d0", sash: "#2c6e49", hat: "turbanUlama", hatColor: "#ffffff", hatTop: "#2c6e49", beard: "#eeeeee" },
  vizier: { skin: "#d39d6e", shirt: "#4d2a7a", pants: "#2a2f45", shoes: "#3a2616", robe: "#4d2a7a", sash: "#e2b84d", hat: "turban", hatColor: "#ffffff", hatTop: "#4d2a7a", beard: "#3a2414" },
  janissary: { skin: "#d8a578", shirt: "#1f4fa3", pants: "#c8102e", shoes: "#e2b84d", sash: "#e2b84d", hat: "bork", hatColor: "#f4f1ea" },
  janissary2: { skin: "#b9814f", shirt: "#c8102e", pants: "#1f4fa3", shoes: "#e2b84d", sash: "#e2b84d", hat: "bork", hatColor: "#f4f1ea" },
  sailor: { skin: "#c9925f", shirt: "#ffffff", pants: "#1f4fa3", shoes: "#3a2616", sash: "#c8102e", hat: "fez", hatTop: "#c8102e" },
  guard: { skin: "#e2b48c", shirt: "#7d1e6e", sleeve: "#7d1e6e", pants: "#4a4e57", shoes: "#3a2616", sash: "#e2b84d", hat: "helmet", hatTop: "#7d1e6e", cape: "#7d1e6e", hair: "#3a2414" },
  // pemeran modern (gaya kaos + celana, mirip avatar game klasik)
  // Godok: avatar referensi pertama Brian (rambut merah runcing, bekas luka di pipi, kaos putih, celana abu)
  godok: { skin: "#f1d6c6", shirt: "#f2f2f0", shirtStyle: "tee", pants: "#b8bbc2", cuff: "#e8e8ea", belt: "#1b1b1e", shoes: "#141416", hat: "none", hair: "#c8161d", hairStyle: "spiky", face: "scar" },
  hero: { skin: "#f1d6c6", shirt: "#f2f2f0", shirtStyle: "tee", pants: "#b8bbc2", cuff: "#e8e8ea", belt: "#1b1b1e", shoes: "#141416", hat: "none", hair: "#c8161d", hairStyle: "spiky", face: "bandage" },
  kid: { skin: "#e8bb8f", shirt: "#2f7fd6", shirtStyle: "tee", print: "star", printColor: "#ffd21f", pants: "#2c3550", belt: "#1b1b1e", shoes: "#e23a2f", hat: "none", hair: "#2a1a10", hairStyle: "swoop" },
  girl: { skin: "#f0caa6", shirt: "#ff7fb0", shirtStyle: "tee", print: "heart", printColor: "#ffffff", pants: "#3b4a8c", shoes: "#ffffff", soles: "#ff7fb0", hat: "none", hair: "#5a3420", hairStyle: "long", face: "blush" },
  sporty: { skin: "#a8734c", shirt: "#1fa463", shirtStyle: "tank", print: "number", printColor: "#ffffff", pants: "#22252b", pantsStyle: "shorts", shoes: "#f7f7f7", soles: "#22252b", hat: "none", hair: "#111111", hairStyle: "buzz" },
  worker: { skin: "#d39d6e", shirt: "#e3742a", shirtStyle: "long", print: "pocket", pants: "#3a5a8a", belt: "#4a2e18", shoes: "#5a3a1e", shoeStyle: "boot", hat: "none", hair: "#3a2414", hairStyle: "short", beard: "#3a2414" },
  // pemeran dari karakter pilihan Brian (versi orisinal, terinspirasi gaya avatar mereka)
  yaya: { body: "slim", skin: "#e9b48c", shirt: "#f7f3ec", shirtStyle: "tee", jacket: "#eee6d8", jacketButtons: "#a58e74", pants: "#4a3226", pantsStyle: "shorts", pantsPattern: "plaid", pantsPatternColor: "#2a1a12", warmers: "#ece8e2", shoes: "#3a2418", shoeStyle: "mary", hat: "none", hair: "#b9b2ad", hairStyle: "messyPony", eyes: "star", brows: "thin", face: "blush", acc: ["daisyClip"] },
  zeke: { skin: "#dcdcd8", shirt: "#1f5f8c", shirtStyle: "tank", jacket: "#141416", jacketStyle: "vest", wristband: "#161618", pants: "#2a2a2e", pantsPattern: "denim", shoes: "#3e8a7a", hat: "none", hair: "#141214", hairStyle: "wavy", beard: "#141214", beardStyle: "full" },
  arjune: { skin: "#e6c09a", shirt: "#2a2826", shirtStyle: "long", shirtPattern: "stripes", shirtPatternColor: "#6e655c", pants: "#1c1c1e", pantsPattern: "denim", cuff: "#4a4a4e", shoes: "#e8e8e8", soles: "#1c1c1e", hat: "none", hair: "#141216", hairStyle: "emo", eyes: "sharp", brows: "thin", acc: ["sunglassesHead", "crossEarrings", "scarf"], accColor: "#1c1c20" },
  faw: { body: "slim", skin: "#f1dcd0", shirt: "#e8e0cc", shirtStyle: "tank", print: "pocket", pants: "#3e5470", pantsStyle: "shorts", pantsPattern: "denim", shoes: "#1c1c1e", shoeStyle: "chunky", soles: "#e8e8e8", hat: "none", hair: "#e3d6bf", hairStyle: "wavy", eyes: "anime", brows: "thin", face: "blush", acc: ["bowNecklace"] },
  yin: { body: "slim", skin: "#f2ece8", shirt: "#141418", shirtStyle: "long", shirtPattern: "lace", shirtPatternColor: "#3a3a44", dress: "#141418", dressLen: 1.55, dressPattern: "lace", bellSleeves: true, pants: "#141418", shoes: "#0e0e10", shoeStyle: "mary", hat: "none", hair: "#e8e8ec", hairStyle: "bob", eyes: "droopy", brows: "thin", acc: ["veil", "bowNecklace"], accColor: "#101014" },
  // Tobel: "ava stroberi" (ganti 2026-12-10 dari screenshot Brian): rambut bob merah berponi + topi tangkai daun
  // stroberi, jepit silang hijau, kulit putih pucat, mulut ":3" + bintik pipi, atasan apron gingham merah dengan
  // korset bertali + hiasan bunga/stroberi + keliman renda putih, celana pendek putih berkaret abu, kaus kaki paha
  // belang putih, sepatu merah, garpu perak panjang melintang di punggung (ujung gagang bercap telapak dekat tanah,
  // pita merah di leher garpu) dengan stroberi raksasa di atas bahu
  tobel: { body: "slim", skin: "#f7f4f3", shirt: "#fbf7f6", shirtStyle: "tank", shirtPattern: "gingham", shirtPatternColor: "#d8262f", bodice: "#fbfaf8", laces: "#d42a32", pants: "#f8f8f6", pantsStyle: "shorts", belt: "#a9adb5", shortsLen: 0.7, socks: "#f7f7f7", socksHigh: true, socksLen: 1.05, socksPattern: "stripes", socksPatternColor: "#dcdce2", shoes: "#cf1f2a", shoeStyle: "mary", hat: "berryStem", hatColor: "#a9de80", hair: "#e2333d", hairStyle: "bobBangs", eyes: "anime", brows: "none", face: "blushFreckles", mouth: "cat", back: "berryFork", acc: ["xClip", "berryCharms"] },
  mon: { body: "slim", skin: "#f3d9cc", shirt: "#f6f6f6", shirtStyle: "tee", shirtPattern: "stripes", shirtPatternColor: "#1a1a1c", overalls: "#1a1a1c", overallsPrint: "cat", pants: "#1a1a1c", pantsStyle: "shorts", thighStrap: "#111113", socks: "#ffffff", shoes: "#111113", shoeStyle: "mary", hat: "catCap", hatColor: "#2a2a2e", hair: "#f1eff0", hairStyle: "long", eyes: "anime", brows: "thin", face: "blush" },
  // Pisang: avatar klasik serba hitam (badan, kaos, celana), kepala botak, wajah senyum klasik
  pisang: { skin: "#20272d", shirt: "#1b2126", shirtStyle: "tee", pants: "#15191d", shoes: "#0f1316", soles: "#262e35", hat: "none", eyes: "classic", brows: "none", faceInk: "#9aa4ad" },
  // Uni: gadis Thailand, rambut hitam lurus sampai lewat pinggang, kacamata cokelat di atas kepala,
  // kaos putih grafis, celana pendek denim abu muda berumbai, kaus kaki jala selutut, bot bulu merah muda
  uni: { body: "slim", skin: "#f6e4dc", shirt: "#f8f7f4", shirtStyle: "tee", print: "graphic", printColor: "#5a3a26", pants: "#c9ccd2", pantsStyle: "shorts", pantsPattern: "denim", pantsPatternColor: "#8e939c", fray: "#f2f2f0", socks: "#f6f6f6", socksHigh: true, socksLen: 0.85, shortsLen: 0.7, socksPattern: "fishnet", shoes: "#f2c7d4", shoeStyle: "fluffy", hat: "none", hair: "#121014", hairStyle: "longStraight", eyes: "anime", brows: "thin", face: "blush", acc: ["sunglassesHead"], glasses: "#6e3a1a" },
  cindy: { body: "slim", skin: "#f0caa6", shirt: "#f7f7f5", shirtStyle: "tee", tie: "#b3202a", dress: "#a81e26", dressLen: 0.62, dressPattern: "plaid", pants: "#f0caa6", pantsStyle: "shorts", socks: "#f8f8f6", socksHigh: true, shoes: "#5a3820", shoeStyle: "mary", hat: "boxHat", hatColor: "#1a1a1c", hair: "#9a7a5e", hairStyle: "pigtails", eyes: "anime", brows: "thin", face: "blush" },
} satisfies Record<string, Outfit>;
