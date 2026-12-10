# Gaya visual RobMotion

Tujuan: terasa seperti cuplikan sinematik dari game avatar balok — terang, plastik, lucu, tapi dipotong
seperti trailer. Semua angka di bawah adalah nilai yang sudah terbukti di film contoh.

## Tokoh
- Avatar balok gaya game klasik (proporsi R6): badan 2×2×1, lengan & kaki ±1×2×1 terpisah, kepala **kotak
  bersudut tumpul** (`HEAD` 1,3×1,24×1,22) dengan wajah stiker datar di sisi depan. Tangan = blok kepalan dengan
  celah sambungan + jempol. Kaki diberi celah kecil di selangkangan.
- Wajah stiker tebal: alis hitam tebal, mata oval hitam + titik kilau + bayangan tipis di bawah mata.
  Ekspresi berganti tepat di kata VO (`exprAt(T, [[detik, "smile"], ...])`): neutral, smile, happy, grin,
  wink, pout (marah imut), shock, determined, angry, cry, sad, calm, worried, nervous (meringis, gigi mengatup), smug, think.
  Aksen wajah `face`: blush, freckles, bandage, scar (goresan merah di pipi).
- Tipe badan `body`: classic (R6 kotak, default) atau slim (badan & tungkai ramping, kepala tampak lebih besar,
  cocok untuk tokoh perempuan/imut).
- Mata `eyes`: classic | anime (besar berkilau + bulu mata) | star (kilau bintang) | droopy (sayu) | sharp (sipit tajam);
  alis `brows`: thick | thin | none. Mata imut otomatis memakai mulut lebih kecil.
- Rambut low-poly runcing (`hair` + `hairStyle`): spiky, short, swoop, long, ponytail, buzz, afro, messyPony,
  wavy, curlyBob, bob, emo, pigtails.
  Satu geometri per gaya (ringan untuk kerumunan), flat shading supaya sisi runcing terlihat tegas.
- Pakaian bertekstur (lipatan kain, kerah, keliman), bukan warna polos:
  `shirtStyle` tee (kaos lengan pendek, lengan kulit) | long (default) | tank; `print` star/stripe/bolt/heart/
  number/pocket + `printColor`; `pantsStyle` long | shorts, `cuff` (garis terang bawah lutut), `belt`;
  sepatu `shoes` + `soles` (sneaker bersol putih, default) atau `shoeStyle: "boot"`.
- Lapisan & pola: `jacket` (+ `jacketStyle` open/vest, `jacketButtons`), `dress` (+ `dressLen`, `dressPattern`),
  `bellSleeves`, `crop`, `warmers` (penghangat kaki rajut), `wristband`, pola kain `shirtPattern`/`pantsPattern`
  (stripes, knit, denim, plaid, lace), sepatu `shoeStyle` sneaker | chunky | mary | boot, brewok `beardStyle: "full"`.
- Overall `overalls` (+ `overallsPrint`, mis. "cat"), kaus kaki berenda `socks`, tali paha `thighStrap`,
  `socksHigh` (kaus kaki selutut), dasi `tie`, topi `catCap` (bertelinga kucing) dan `boxHat` (topi kotak bercoretan
  kucing + telinga terkulai); rambut tetap tampil di bawah topi bila `hairStyle` diisi.
- Aksesori `acc` (+ `accColor`): daisyClip, bowClip, sunglassesHead, crossEarrings, bowNecklace, veil, scarf.
  `glasses` = warna bingkai bulat sunglassesHead (lensa tembus pandang senada).
- Opsi gaya stroberi (dipakai tobel): hairStyle `bobBangs`, hat `berryStem`, pola kain `gingham`, `face: "blushFreckles"`,
  `mouth: "cat"` (mulut ω pada neutral/smile/calm/wink), `bodice` + `laces` (panel korset bertali), `tail` (ekor kucing),
  `back: "berryFork"` (garpu panjang dari dekat tanah sampai atas bahu), acc `xClip` dan `berryCharms`, `socksPatternColor`. Komponen `Strawberry` bisa dipakai sebagai properti.
- Detail tungkai: `shortsLen` (panjang celana pendek), `fray` (rumbai keliman), `socksLen` + `socksPattern`
  (mis. "fishnet"), `shoeStyle: "fluffy"` (bot bulu). Rambut `longStraight` = lurus sampai lewat pinggang.
- Pakaian sejarah tetap ada: sash, trim, robe, cape, beard, topi turbanBig, turban, turbanKid, turbanUlama,
  bork, helmet, fez (topi otomatis dilebarkan agar pas di kepala kotak).
- Pemeran siap pakai di `CAST`: godok (avatar referensi pertama Brian: rambut merah runcing, bekas luka di pipi,
  kaos putih, celana abu, sneaker hitam-putih; cocok dengan ekspresi "nervous"), hero (rambut merah runcing, kaos putih, celana abu jogger, sneaker),
  kid, girl, sporty, worker, karakter Brian: yaya (kardigan, rambut kuncir abu, mata bintang), zeke (brewok,
  rambut panjang hitam, rompi), arjune (sweter belang, syal, kacamata di kepala, anting salib), faw (rambut
  pirang bergelombang, kalung pita, celana pendek denim), yin (gotik: kerudung renda, gaun hitam, mata sayu),
  tobel ("ava stroberi": rambut bob merah berponi + topi tangkai daun stroberi, jepit silang hijau, kulit putih pucat, mulut ":3" + bintik pipi, apron gingham merah bertali korset + hiasan bunga/stroberi, celana pendek putih, kaus kaki paha belang, sepatu merah, garpu perak panjang melintang di punggung dengan stroberi raksasa di atas bahu), mon (topi telinga kucing, rambut
  panjang putih, kaos belang + overall bergambar kucing, tali paha, kaus kaki berenda), cindy (topi kotak bercoretan kucing, kuncir dua
  cokelat muda, kemeja putih + dasi merah, rok merah, kaus kaki selutut, wajah "pout"), pisang (avatar klasik serba hitam,
  kepala botak, wajah senyum klasik digambar abu terang lewat `faceInk` agar ekspresi tetap terbaca), uni (gadis Thailand: rambut hitam lurus
  sampai lewat pinggang, kacamata bingkai cokelat di atas kepala, kaos putih grafis, celana pendek denim abu berumbai,
  kaus kaki jala selutut, bot bulu merah muda) + pemeran sejarah film contoh. Buat pemeran baru dengan menyalin lalu mengganti warna/gaya;
  tetap orisinal (tanpa logo/merek/tokoh bernama dari game).
- Cek bentuk tokoh cepat: `npm run avatar-sheet` → `out/avatar/_sheet.jpg` (depan, 3/4, belakang, jajaran, ekspresi).
- Pose selalu hidup: idle bernapas, walk/run berayun, cheer melompat, point, explain, think, shocked, laugh,
  pull, holdFlag/raiseFlag, sit/sitExplain, fire. Tokoh utama ≥ 1 perubahan pose atau ekspresi per shot.

## Dunia
- Material plastik (kekasaran 0,5) + tekstur prosedural bergaya balok: cobble, stone, planks, tiles,
  carpet, grass, sand, roof, plaster. Air dengan normal map bergerak.
- Set dibangun dari komponen (`parts.tsx`): Ground, Water, Wall, Tower, Dome, Minaret, House, District,
  Tent, Tree, Ship, Cannon, Chain, Room, Carpet, Book, Shelf, Flag/FlagCloth.
- Kota terasa ramai: District berisi rumah acak (seed), bendera berkibar, pohon, kerumunan (`Army`).

## Cahaya (look)
| look | Pakai untuk |
|---|---|
| `day` | default: langit biru cerah, matahari tinggi, bayangan tegas |
| `golden` | kemenangan, kenangan, kota indah |
| `dusk` | akhir hidup, refleksi, ketegangan sore |
| `night` | rahasia, serangan malam |
| `interior` | ruangan: lampu hangat, tanpa kubah langit, bloom rendah |
Grading: saturasi 1,08, kontras lembut, vinyet 0,2, bloom 0,12 (interior 0,05).

## Kamera (bahasa trailer)
- **Potongan keras** setiap 1,2–3,5 detik, tepat di awal frasa VO. Tidak ada transisi geser/fade di tengah film
  (fade hitam hanya di awal 0,15 dtk dan akhir 0,6 dtk).
- **Gerak pelan setiap shot**: push-in / pull-out / orbit kecil dari `p[0]` ke `p[1]` (ease io).
- **Goyang handheld** di semua shot (`shake` 1; 2–2,5 untuk ledakan/aksi; 0,5 untuk adegan tenang).
- **Punch-in**: zoom cepat 10–20 % pada kata penting (angka, nama, kata emosi) — 1 per shot maksimal.
- Ragam sudut wajib dalam satu film: close-up wajah, low-angle dramatis ke tembok/menara, aerial wide,
  over-the-shoulder ke kerumunan/musuh, wide set, insert benda (peta, buku, meriam), reaksi tokoh lawan.
- Pola emosi: hook kuat 0–3 dtk (close-up + punch-in), lalu bergantian wide ↔ close; klimaks = efek besar
  (ledakan, tembok runtuh, bendera naik), penutup = pull-back pelan dari wajah tokoh ke dunia.

## Caption
- Satu kata per layar, kuning `#ffd21f`, Plus Jakarta Sans 800, 92 px (di kanvas 1080), garis tepi gelap
  14 px, bayangan jatuh, posisi 69 % tinggi layar, animasi pop 0,12 dtk.
- Kata ditahan sampai kata berikut (maks. +0,35 dtk setelah selesai diucapkan); hilang saat jeda panjang.
- Tanda baca ujung dibuang; ejaan dibetulkan sesuai naskah.

## Efek
- `Blast`: kilatan moncong + lampu oranye + asap balok yang mengembang.
- `Ball`: peluru melengkung. `Impact`: pecahan batu + debu. `Splash`: percikan air.
- `Sparkles`: kilau emas melayang (keajaiban, ilmu, kemenangan).
- Efek bercahaya diletakkan di `FX_LAYER` agar tidak merusak AO/DOF.

## Audio
- VO wajib. Musik & SFX opsional (orisinal/berlisensi). Master −14 LUFS, true peak di bawah −1 dBTP.
