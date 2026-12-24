# Ultra Daily AQW: film 3D Stickman 9:16 (84,9 detik)

- Gaya: mesin 3D Stickman (three.js + Remotion). Tokoh stickman 2D di arena 3D, boss dan item dari gambar asli game (`public/aqw/`).
- VO: `voice/voice.wav` (VO kedua dari user, jeda dirapatkan, tempo 1,05x). Waktu per kata: `voice/words.json`.
- Alur: `src/videos/aqw/story.ts` (26 shot, kamera, guncangan, fokus), `cast.ts` (tokoh, boss, efek per shot), `sets.ts` (6 arena), `sprites.ts` (gambar game + gerak sayap/api), `overlay.tsx` (subtitle + label).
- Suara: `audio/film_audio.py` -> `audio/out/mix.wav` (perlu numpy + scipy). Cek level: `scripts/cek_suara.py`.

## Armor class
- Gambar asli dari AQW Wiki: Lord Of Order (i.imgur.com/6I5Gum8.png), ArchPaladin (0 AC) (lqq9RWF.png), Legion Revenant (dF9m16T.png). Infernal Flame Pyromancer dari screenshot user.
- Diperbesar 4x (`scripts/perbesar_gambar.py`, model garis anime ONNX), dipotong jadi badan/lengan/kaki (`scripts/potong_armor.py`) -> `public/aqw/kelas/*.png` + `src/videos/aqw/kelas.json` (titik sendi).
- Digerakkan sebagai wayang oleh `bodyArmor` di `toon.ts`: sudut lengan `naik: [depan, belakang]`, jubah melambai, kepala stickman.
- Healer = Lord Of Order (skill Ordinance menyembuhkan 7 teman setim). DPS = Infernal Flame Pyromancer + Exalted Apotheosis.

## Perintah
- Lembar kontak cepat: `scripts/cek.sh <awalan> <tiap-n-frame>` atau `scripts/daftar.sh <awalan> "f,f,f;f,f,f"`.
- Cek framing tanpa render: `node scripts/proyeksi.mjs <frame,...>`.
- Render final: `scripts/final.sh tmp/final <folder-bundle> 3`, lalu gabungkan potongan dan mux dengan `audio/out/mix.wav`.
- Tanpa GPU: WebGL `swangle`, sekitar 2 detik per frame per proses.

## Fakta (sumber: aqwwiki.wikidot.com, screenshot game user)
- Map: /ultraezrajal, /ultrawarden, /ultraengineer, /ultratyndarius.
- Ezrajal: ancang-ancang lalu Counter Attack. Warden: Celestial Shockwaves menyisakan HP 1. Engineer: kebal selama dua drone hidup, Defense Drone punya Counter Attack.
- Exalted Apotheosis: +51% damage ke semua monster. Infernal Flame Pyromancer: +35% damage, +25% gold/XP/rep/class points.
- Tidak dikonfirmasi wiki (dari draf user): urutan drone, urutan orb kiri lalu kanan, durasi 10-15 menit.

## Hasil akhir
- `out/UltraDaily_AQW_3D.mp4` (127 MB, crf 15) dan `out/UltraDaily_AQW_3D_kirim.mp4` (75 MB, crf 19, untuk diunggah). 1080x1920, 30 fps, 2548 frame, 84,93 s.
- Cek: `scripts/cek_frame.py` (0 kedip, 0 hitam, 0 beku, sambungan mulus), mix -14,4 LUFS / -1,5 dBTP. Lompatan di f252, 938, 949, 963 memang disengaja (kilat judul, pukulan ke Warden).
- Gabung potongan: `scripts/gabung.sh tmp/final out/<nama>.mp4`.
