// Teks film uji Panduan Pemula: mencoba semua papan di pemula.tsx.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useF } from "./frame";
import { pop } from "./gerak";
import { SHOTS, A } from "./story";
import { Muncul, Besar, Pil } from "./papan";
import { DeskripsiClass, Kalender, JalurLevel, Bonus, JalanStory, PilihanClass, Misi, TokoYulgar } from "./pemula";

const B = (i: number) => SHOTS[i - 1].b / 30;
const J: React.FC<{ t: number; i: number; s: string; px?: number; y?: number; l?: "emas" | "merah" | "perak"; kecil?: string }> = ({ t, i, s, px = 130, y = 180, l = "emas", kecil }) => <Muncul t={t} a={A(i) + 0.05} b={B(i)} y={y}><Besar s={s} px={px} l={l} />{kecil && <Pil px={54} st={{ marginTop: 14 }}>{kecil}</Pil>}</Muncul>;

export const Overlay: React.FC = () => {
  const t = useF() / 30, M = (i: number, y: number, isi: React.ReactNode) => <Muncul t={t} a={A(i) + 0.05} b={B(i)} y={y}>{isi}</Muncul>, u = (i: number) => t - A(i);
  return (<AbsoluteFill>
    <J t={t} i={1} s="PILIH CLASS" px={140} kecil="/join trainers" />
    {M(2, 170, <DeskripsiClass nama="Oracle" enh="Spellbreaker" isi="Oracles are strong healers and can see into everyone's future, past and present!" on={pop(t, A(2) + 0.4, 0.3)} />)}
    <J t={t} i={3} s="LOOT CHEST" px={140} kecil="/join river" />
    {M(4, 150, <Bonus s="+20% XP" ket="pakai di level 30" px={150} />)}
    {M(5, 150, <JalanStory muncul={3} k={2} tekan={pop(t, A(5) + 1, 0.2)} />)}
    {M(6, 170, <><Besar s="LEVEL 10 KE 30" px={118} l="merah" /><Pil px={54} st={{ marginTop: 14 }}>/join firewar</Pil></>)}
    {M(7, 160, <PilihanClass isi={[["Eternal Inversionist", "Eternal rank 10, kena 6 musuh"], ["Imperial Chunin", "Yokai rank 10, kena 2 musuh"], ["Master Ranger", "Sandsea rank 10, kena 2 musuh"]]} v={3} />)}
    <J t={t} i={8} s="FROSTSPAWN HORROR" px={98} l="perak" kecil="/join icestormarena" />
    {M(9, 150, <Kalender n={10} isi={3 + 2 * u(9)} />)}
    {M(10, 170, <Misi ikon="tengkorak1" s="Quest Gravelyn" v={Math.min(10, 2 + 6 * u(10))} n={10} />)}
    {M(11, 170, <Bonus s="+10%" ket="Blade of Awe" px={150} l="emas" />)}
    <J t={t} i={12} s="75 RIBU XP" px={150} kecil="Warlord Icewing" />
    <J t={t} i={13} s="NGGAK KELIHATAN!" px={104} l="perak" kecil="/join icestormunder" />
    {M(14, 170, <Bonus s="+30%" ket="Master Trainer's Sword" px={150} />)}
    {M(15, 170, <JalurLevel titik={[["1", "class"], ["30", "+20% XP"], ["50", "LoO"], ["75", "+XP"], ["80", "+30%"], ["100", "GG"]]} v={1 + 3 * u(15)} />)}
    <J t={t} i={16} s="SET OF AWE" px={150} kecil="/join museum" />
    <J t={t} i={17} s="MASTER TRAINER" px={118} kecil="/join chchallenge" />
    {M(18, 170, <Bonus s="+25%" ket="XP dan gold" px={150} />)}
    {M(21, 150, <TokoYulgar isi={[["Fighter", "5.000"], ["Simple Green Healer's Robe", "100"], ["Blacksmith Apprentice", "2.500"]]} />)}
    {M(22, 150, <TokoYulgar isi={[["Blood Ninja", "10.000"], ["Scorpion Assassin", "30.000"], ["Voodoo Brawler", "12.000"]]} />)}
    {M(23, 150, <TokoYulgar isi={[["Imperial Plate Armor", "200.000"], ["Ichneumon Dragonslayer", "50.000"]]} />)}
    <J t={t} i={24} s="YULGAR'S INN" px={132} kecil="/join yulgar" />
    <J t={t} i={26} s="GUARDIAN" px={132} kecil="Armor, Helmet, Blade: Guardian Shop" />
    <J t={t} i={27} s="VOLTAIRE" px={132} kecil="Fishman Trident + Wings of Dusk" />
    <J t={t} i={28} s="BLOOD NINJA" px={124} kecil="Crimson Rogue Hood + Minion's Wings" />
    <J t={t} i={29} s="PEASANT RAGS" px={120} kecil="Barbed Horror + Chuckles' Skull" />
    <J t={t} i={30} s="MALANI WARRIOR" px={108} kecil="Spirithunter Katana + Deady" />
    <J t={t} i={31} s="CRYSTALLIS" px={124} kecil="Shinobi's Dragon Soul" />
  </AbsoluteFill>);
};
