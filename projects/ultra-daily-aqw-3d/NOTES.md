# Ultra Daily AQW: film 3D Stickman 9:16 (versi 3: 163 detik)

- Gaya: mesin 3D Stickman (three.js + Remotion). Tokoh stickman 2D di arena 3D, boss dan item dari gambar asli game (`public/aqw/`).
- VO: `voice/voice.wav` (VO ketiga dari user, tidak dipercepat dan tidak dipotong, 162,93 detik). Waktu per kata: `voice/words.json`.
- Alur: `src/videos/aqw/story.ts` (40 shot, kamera, guncangan, fokus), `cast.ts` (tokoh, boss, efek per shot), `sets.ts` (latar dari lukisan map asli), `sprites.ts` (gambar game + gerak sayap/api), `overlay.tsx` (subtitle + label).
- Suara: `audio/film_audio.py` -> `audio/out/mix.wav` (perlu numpy + scipy). Cek level: `scripts/cek_suara.py`.

## Armor class
- Gambar asli dari AQW Wiki: Lord Of Order (i.imgur.com/6I5Gum8.png), ArchPaladin (0 AC) (lqq9RWF.png), Legion Revenant (dF9m16T.png). Infernal Flame Pyromancer dari screenshot user.
- Diperbesar 4x (`scripts/perbesar_gambar.py`, model garis anime ONNX), dipotong jadi badan/lengan/kaki (`scripts/potong_armor.py`) -> `public/aqw/kelas/*.png` + `src/videos/aqw/kelas.json` (titik sendi).
- Digerakkan sebagai wayang oleh `bodyArmor` di `toon.ts`: sudut lengan `naik: [depan, belakang]`, jubah melambai, kepala stickman.
- Healer = Lord Of Order (skill Ordinance menyembuhkan 7 teman setim). DPS = Infernal Flame Pyromancer + Exalted Apotheosis.

## Latar: map asli AQW
- Lukisan map dari AQW Wiki dibersihkan dari tokoh dan HUD (`scripts/latar_aqw.py`), diperbesar 4x, disimpan di `public/aqw/peta/*.jpg`.
- Dipetakan dengan proyeksi kamera ke lantai + dinding belakang (`lukisan()` di `sets.ts`, setelan `PETA` di `story.ts`), jadi kamera tetap bisa bergerak di dalam lukisan.
- Tempat: Battleon Town (`kota`), Inn at the Edge of Time (`inn` pulau melayang, `jam` jam dinding 13 angka, `papan` papan "Challenges!" Sir Cole), Ultra Ezrajal, Ultra Warden, Ultra Engineer, Ultra Avatar Tyndarius (`lava`, `ladang`).
- Muka jam digambar ulang di `kamarJam()` karena jarumnya bergerak. Di game memang ada angka XIII. Pulau melayang dipotong `scripts/potong_pulau.py`.

## Senjata dan musuh: asli AQW
- Dipotong `scripts/potong_senjata.py` -> `public/aqw/senjata/*.png` + `src/videos/aqw/senjata.json` (titik genggam).
- Pemain: armor Warrior + Default Sword, lalu Exalted Apotheosis. Lord Of Order: Lord of Order Polearm. ArchPaladin: Blinding Light of Destiny (Axe). Legion Revenant: Blade of the Loyal Legion Warrior.
- Monster latihan di Battleon: Frogzard. Ikon skill class (`public/aqw/ikon/`) dari halaman class di wiki.

## Rambut (dilukis, `potongan()` di `cast.ts`)
- Hero (Warrior dan Pyromancer, orang yang sama): jabrik perak. Lord Of Order: panjang belah tengah. ArchPaladin: pendek klimis. Legion Revenant: poni miring + kuncir.

## Naskah v5 (VO sudah ada, dipakai di versi 3)
- `voice/naskah.txt` (yang dibaca VO), `voice/naskah_v5_tts.txt` (untuk Gemini 3.8 Flash TTS). Riset dan sumber: `RISET_ULTRA.md`.
- Aturan Gemini 3.8 TTS: semua isi kotak teks dibaca, kecuali tag bunyi dan jeda seperti `<short pause>`, `<long pause>`. Emosi dan tempo ditulis pendek di kolom style. Style yang dipakai: `excited and energetic, like a hyped gaming YouTuber, at an unhurried, clear pace`.
- User minta tempo pelan: jangan percepat VO ini.

## Tambahan versi 3
- Class DPS: Void Highlord (Ezrajal, Warden, Engineer) dan Chaos Avenger (Tyndarius, taunt bawaan = skill Flux). Armor, senjata, ikon skill dari AQW Wiki, dipotong `scripts/potong_v3.py` dan `scripts/potong_senjata.py`.
- Neveya, Scroll of Enrage, dan ruang spellcraft juga dari AQW Wiki (`public/aqw/neveya.png`, `enrage.png`, `peta/spell.jpg`).
- Efek di `cast.ts`: `lafal` (baca scroll), `bidik` (tanda target), `tarik` (garis taunt), `laser` (lembaran cahaya tebal), `silang` (tanda X). Papan tugas Tyndarius: `Papan` di `overlay.tsx`.
- Suara: satu gain tetap untuk seluruh mix supaya VO tetap satu nada (-14,5 LUFS).

## Perintah
- Lembar kontak cepat: `scripts/cek.sh <awalan> <tiap-n-frame>` atau `scripts/daftar.sh <awalan> "f,f,f;f,f,f"`.
- Cek framing tanpa render: `node scripts/proyeksi.mjs <frame,...>`.
- Render final: `scripts/final.sh tmp/final3 <folder-bundle> 3`, lalu gabungkan potongan dan mux dengan `audio/out/mix.wav`.
- Tanpa GPU: WebGL `swangle`, sekitar 2 detik per frame per proses.

## Fakta (sumber: aqwwiki.wikidot.com, screenshot game user)
- Map: /ultraezrajal, /ultrawarden, /ultraengineer, /ultratyndarius.
- Ezrajal: ancang-ancang lalu Counter Attack. Warden: Celestial Shockwaves menyisakan HP 1. Engineer: kebal selama dua drone hidup, Defense Drone punya Counter Attack.
- Exalted Apotheosis: +51% damage ke semua monster. Infernal Flame Pyromancer: +35% damage, +25% gold/XP/rep/class points.
- Tidak dikonfirmasi wiki (dari draf user): urutan drone, urutan orb kiri lalu kanan, durasi 10-15 menit.

## Hasil akhir versi 3
- `out/UltraDaily_AQW_3D_v3.mp4` (353 MB, crf 15) dan `out/UltraDaily_AQW_3D_v3_kirim.mp4` (untuk diunggah). 1080x1920, 30 fps, 4889 frame, 162,97 s.
- Cek: `scripts/cek_frame.py` (0 kedip, 0 hitam, 0 beku). Lompatan f261 dan f3628 disengaja (kilat). Mix -14,5 LUFS / -1,6 dBTP.
- Render ulang sebagian: pindahkan `p<frame>.mp4` yang berubah dari `tmp/final3`, lalu jalankan `scripts/final.sh` lagi dengan bundle baru.
- Gundukan lahar di kaki Tyndarius tidak ikut berkilat saat dia dipukul (`uKaki` di `sprites.ts`).

## Hasil akhir (versi 2: map dan senjata asli AQW)
- `out/UltraDaily_AQW_3D_v2.mp4` (169 MB, crf 15) dan `out/UltraDaily_AQW_3D_v2_kirim.mp4` (untuk diunggah). 1080x1920, 30 fps, 2548 frame, 84,93 s. Versi 1 tetap ada di `out/UltraDaily_AQW_3D.mp4`.
- Cek: `scripts/cek_frame.py` (0 kedip, 0 hitam, 0 beku, sambungan mulus), `scripts/cek_blok.py` (kerusakan sebagian layar), mix -14,4 LUFS / -1,5 dBTP. Lompatan di f252 dan f949 disengaja (kilat judul, pukulan ke Warden).
- Bidang latar harus dipecah jadi petak kecil. Dengan dua segitiga raksasa, latar pernah loncat satu frame (f870).
- Gabung potongan: `scripts/gabung.sh tmp/final2 out/<nama>.mp4`.

## Versi 4: perbaikan karakter, senjata, dan suara (permintaan user)
- **Tangan putus**: `scripts/potong_ulang.py` membulatkan ujung lengan/paha 7 armor dan menyambungnya dengan kain sampai titik sendi di dalam pelindung bahu (`kelas.json` ikut berubah). Kartu tokoh dilebarkan 600 -> 800 satuan supaya lengan terentang tidak terpotong tepi kartu.
- **Infernal Flame Pyromancer**: di screenshot asli lengan + kaki belakangnya siluet hitam dan ikut terbuang. Sekarang lengan belakang = cermin lengan depan yang digelapkan, kaki belakang diwarnai, pelindung bahu dan api di kedua bahu kembali.
- **Exalted Apotheosis** dipotong ulang: gagang ulir hitam-putih, separuh bawah cincin, bulu gelap, dan ornamen bawah tidak hilang lagi. Titik genggam tepat di gagang.
- **Senjata di dalam genggaman**: `orang()` menggambar badan -> senjata -> lengan depan + kepala (`FrontOpts.lapis`), semua sejajar (`yaw` sama) supaya senjata tidak menembus rambut. Pose diam: pedang tegak supaya tidak keluar layar (shot 1, 4, 5, 7, 11, 23, 37, 38).
- **Suara**: lagu pilihan user di `audio/in/lagu.wav` (tidak ikut repo, lagu berhak cipta) menggantikan musik sintesis; tanpa file itu skrip kembali ke musik sintesis. Musik ~17 LU dan SFX ~18 LU di bawah VO (v3: ~10,6 dan ~13). Bagian lagu yang sepi diangkat halus, paling banyak 6 dB. VO tidak diubah.
- Render: `scripts/final.sh tmp/final4b tmp/bundle_v4 3`.
- Hasil akhir v4: `out/UltraDaily_AQW_3D_v4.mp4` (4889 frame, 1080x1920), -14,6 LUFS, puncak -1,6 dBTP, 0 frame hitam/beku/berkedip. Potongan p00090 dan p04230 dirender ulang dengan `tmp/bundle_v4c`.

## Versi 5: suara VO tidak ketimpa + pilihan musik intens (audio saja, gambar = v4)
- Diukur per kata (`scripts/cek_kata.py`): di v4 sekitar 1 dari 7 kata bertabrakan dengan musik di 1-4 kHz. Sekarang musik dan SFX dibagi 3 pita; selama VO bicara pita 250 Hz - 5 kHz turun 10-12 dB. Kata < 10 dB tinggal 9 dari 370 (3 di antaranya cuma salah waktu di words.json).
- `audio/intens.py`: drum perang, ketukan cepat, bas pendek, nada naik, dentuman. Dikunci ke lagu user (190 BPM, C# minor, pola 3-3-3-3-2-2). `ALUR` = ramai-sepinya tiap bagian, `PUNCAK`/`NAIK`/`JEDA` = momen besar.
- `film_audio.py` menulis dua mix: `mix.wav` (lagu saja) dan `mix_intens.wav` (lagu + lapisan intens). Keluaran: `out/UltraDaily_AQW_3D_v5.mp4` dan `out/UltraDaily_AQW_3D_v5_intens.mp4`.
