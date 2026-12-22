# Membangun film RobMotion

## Struktur proyek
```
src/engine/     mesin (jangan disalin ulang per film; perbaiki di sini bila perlu)
  Film.tsx      createFilm(), ShotDef, LOOKS, caption, VO
  Panggung.tsx  kamera, matahari + bayangan, pasca-proses
  Langit.tsx    kubah langit + cahaya lingkungan
  Avatar.tsx    rig avatar, Outfit, Pose, Flag, FlagCloth, CAST contoh
  face.ts       kepala + wajah stiker (Expr)
  poses.ts      pustaka pose + mixPose/after
  crowd.tsx     Army (kerumunan berbaris)
  parts.tsx     komponen set
  kit.tsx       set & properti detail siap pakai (rumah, pohon, pagar, sofa, jendela, hujan, lampu)
  fx.tsx        Blast, Ball, Impact, Sparkles, Splash
  mats.ts       plastic, metal, glow, textured, water
  captions.ts   makeCaptions(words, fix, post)
  geo.ts        box, cyl, sphere, torus, cached
tools/sfxlib.py penyusun efek suara stereo; tools/sfx/ = 74 klip rekaman asli CC0
src/films/<id>/ satu folder per film: sets/, shots.tsx, captions.ts, words.json, film.ts
src/Root.tsx    daftar film → komposisi <Id>Preview & <Id>Final
```

## Film baru
```ts
// src/films/<id>/film.ts
import { createFilm } from "../../engine/Film.tsx";
import { SHOTS } from "./shots.tsx";
import { CAPTIONS } from "./captions.ts";
export const MyFilm = createFilm({ shots: SHOTS, captions: CAPTIONS, vo: "audio/vo.wav", offset: 0.25, voLen: 61.3, tail: 1.2 });
```
Lalu tambahkan `{ id: "MyFilm", film: MyFilm }` ke `FILMS` di `Root.tsx`.
- `offset` 0,2–0,4 dtk (beri napas sebelum kata pertama). `voLen` = durasi ffprobe.

## ShotDef
```tsx
{
  at: 12.4,                       // detik VO, potongan keras
  set: "kota",                    // kunci cache bayangan
  look: "golden",
  cam: { p: [[x,y,z],[x,y,z]], t: [[x,y,z],[x,y,z]], fov: [38, 34], ease: "io" },
  shake: 1, punch: [{ at: 13.1, amt: 0.15 }],
  shadow: { min: [-60,-2,-60], max: [60,30,60] }, // perbesar untuk shot aerial
  render: ({ tl, u, T, dur }) => (<>
    <KotaSet t={T} />
    <Avatar o={CAST.hero} pos={[0,0,0]} yaw={0} pose={P.after(tl, P.idle(tl), P.cheer(tl), 0.8)} expr={exprAt(T, [[12.4,"calm"],[13.1,"grin"]])} />
  </>),
}
```
- `tl` = detik sejak shot mulai, `T` = detik VO, `u` = 0..1 progres shot.
- Waktu efek ditulis relatif terhadap `tl` (mis. `<Blast t={tl - 0.6} …/>`), atau `T - <detik VO>` agar pas di kata.

## Ukuran & framing (penting untuk 9:16)
- Avatar tinggi ±5,3 unit (kaki y=0, mata ±4,6). Kepala close-up: target y≈4,6, jarak 7–9, fov 33–38.
- Lebar setengah layar yang terlihat = `tan(fov/2) × 0,5625 × jarak`. Dua tokoh berjarak 3,8 unit butuh
  jarak kamera ≥ 9 pada fov 36. Hitung dulu sebelum render.
- Avatar menghadap +Z saat `yaw = 0`. Kamera di +Z melihat wajah.
- Shot aerial: kamera y 40–90, fov 40–50, perbesar `shadow` box agar seluruh area berbayang.
- Interior: tembok belakang di −Z; kamera di dalam ruangan (z < d/2), exposure 0,9–1.

## Pemeran
Buat `CAST` milik film sendiri (objek `Outfit`), mis.:
```ts
const HERO: Outfit = { skin: "#d9a273", shirt: "#1d4f8c", pants: "#2a2f45", shoes: "#3a2616", hat: "none", hair: "#2b1a10" };
```
Warna jenuh dan berbeda per tokoh agar terbaca di layar kecil.

## Kerumunan
`<Army t={T} rows={3} cols={12} origin={[x,0,z]} dx={2.6} dz={3.6} yaw={Math.PI} mode="cheer" seed={3} />`
— baris memanjang berlawanan arah hadap; mode idle | cheer | march | run | pull; `advance` untuk maju.

## Medan berbukit
Pakai fungsi tinggi `h(x,z)` untuk tanah (lihat `HeightGround` di film contoh) dan pakai fungsi yang sama
untuk menaruh tokoh/benda (`y = h(x,z)`) dan memastikan kamera di atas tanah.

## Set & properti detail (`kit.tsx`)
Pakai komponen ini dulu sebelum menggambar dari nol:
- Luar ruang: `Cottage`, `LeafTree`, `Hedge`, `Tufts`, `PicketFence`, `PowerLine`, `Hills`, `Puddles`, `OutWindow`.
- Dalam ruang: `Sofa`, `FloorLamp`, `Plant`, `RoomWindow` (`night`), `Bulbs`, `Pennants`, `LightShaft`, `Motes`.
- Hujan: `<RainFX t={T} keep={(x,y,z) => …} drip={{ c: [x,y,z], r }} />`; `keep` membuang tetes di bawah atap atau payung.
- Banyak benda sama: `Inst` (satu geometri, banyak salinan). Gambar di kanvas: `painted` + `Pic`; foto kecil berisi tokoh: `drawMini`.
- Tekstur (`textured`) kini punya normal map: planks, grass, roof, plaster, asphalt, cork, pavers, rug, wall, brick, dan lainnya di `mats.ts`.
- Cahaya tepi tokoh diatur per look (`rim`) atau per shot (`rim: 0.5` untuk mengurangi).
- Bila `LightShaft` atau `Motes` lewat di depan wajah, geser areanya ke belakang tokoh.

## Efek suara (`tools/sfx.py`)
`python3 tools/sfx.py <panjang film dtk>` menulis `public/audio/sfx.wav`; lalu render final dengan `--sfx=public/audio/sfx.wav`.
- `m.put(klip, detik, dB, pan, room)` untuk bunyi, `m.bed(klip, t0, t1, dB)` untuk suasana. `room`: ruang, luar, gelap, mimpi.
- Patokan dB: dialog ±-14, efek utama -20..-14, gerak kecil -34..-27, suasana -42..-34. Di bawah dialog beri jarak sekitar 10 dB.
- Klip langkah, desir, pop, dan kicau punya beberapa variasi; gilir nomornya supaya tidak terdengar berulang.
