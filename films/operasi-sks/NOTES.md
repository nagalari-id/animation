# Catatan film: Operasi SKS — Belajar Bareng H-1 UAS

- VO: ElevenLabs (satu suara), datang dikelompokkan per tokoh (Godok, Mon, Arjune, Cindy, Yaya, Zeke, Faw, Yin).
  Disusun ulang sesuai urutan naskah dengan `tools/build_vo.py` → `public/audio/vo.wav` (138,4 dtk termasuk jeda aksi + ekor 6 dtk).
- Offset VO: 0 (jeda awal 0,3 dtk sudah ada di vo.wav). voLen 134,2, tail 5,6.
- Revisi 1 (9 Des): suara Yin diganti rekaman baru (lebih panjang, shot dipetakan lewat `remap`), volume tiap baris disamakan, caption diselaraskan per frasa (jumlah kata per frasa dari ASR), close-up dikurangi (helper `mc` = medium shot), papan tulis tampil utuh (Mon pindah ke samping papan).
- Caption: teks naskah dibagi ke frame bersuara tiap baris (words.json), bukan hasil ASR mentah.
- Revisi 2 (9 Des): batas baris Cindy/Yaya dibetulkan (kata "tau" Cindy sempat masuk ke baris Yaya), caption diselaraskan ulang:
  `tools/align.py` (segmen per jeda + jumlah kata ASR) → `tools/syll_align.py` (kata ditempel ke puncak suku kata) →
  `tools/qc_align.py --write` (cek ulang tiap kata dengan ASR jendela ±0,45 dtk; geser >0,35 dtk dibatalkan).
  Jam dinding digambar di kanvas (angka tegak), sisipan buku catatan Cindy + stiker kelinci (digambar, bukan emoji) dan catatan Faw
  dibidik dari atas dengan fov 51–54 agar seluruh halaman terbaca di 9:16, layar HP jadwal UAS dibidik dari posisi Godok (Godok disembunyikan).
- Revisi 3 (9 Des): tokoh baru Pisang (preset `CAST.pisang`) menggantikan Yaya di ruang tamu; dua dialog Yaya di ruang tamu
  (P1, P2) memakai suara `vo/pisang.mp3` yang lebih pendek, jadi waktu VO v3 dipetakan ke waktu shot lewat
  `pisRemap` ∘ `yinRemap` di film.ts (dan `R()` di tools/sfx.py). Yaya hanya muncul di koridor akhir. Pisang ikut rombongan
  ke sekolah (CBASE kiri belakang) dan ikut pingsan; shot Pisang memakai exposure 1,2–1,4 karena avatarnya serba hitam.
  Tepuk tangan sinis Pisang (emote Applaud) + SFX tepukan saat "pameran anak-anak"; shot lebar berikutnya = sudut pandang Pisang.
- Revisi 4 (9 Des): akhir baris Cindy diperpanjang ke 62,00 dtk sumber (kata "tahu!" sebelumnya terpotong), jeda sebelum P1
  jadi 3,3 dtk untuk adegan Tobel ngorok (rekaman `vo/snore.mp3` dari Brian, ditambahkan di tools/sfx.py setelah normalisasi).
  Shot Tobel mulai 38,3 (setelah Cindy selesai) dan direntang lewat `tobRemap`; buku di wajah Tobel terangkat saat ngorok.
  Setiap potongan VO diberi fade 15 ms agar tidak klik.
- Revisi 5 (9 Des): suara Cindy diganti rekaman baru (`vo/cindy_new.wav`, sumber `cindy` di build_vo.py), caption C1 diselaraskan
  per suku kata. Jam besar di menit 1:22 kini memakai komponen `Clock` yang sama dengan jam dinding (waktu dari `storyTime`).
  Pacing: jeda antar baris dipangkas (total ±5 dtk, VO 135,08 dtk) dan dipetakan ke waktu shot lama lewat `pace.json`
  (pasangan [waktu VO v5, waktu VO v4]) → `paceRemap` di film.ts dan `V5()` di tools/sfx.py. Shot panjang dipecah
  (4,2 · 24,05 · 103,3/104,7 · 129,1/130,45/131,3), rata-rata shot 2,15 → 1,99 dtk. Lead-in Yin menyembunyikan Pisang (menghalangi).
- Revisi 6 (9 Des): suara Yaya (Y3, Y4) diganti `vo/yaya_new.wav` (sumber `yaya`); Y4 kini "Hari ini itu, jadwalnya …".
  File WAV ini header-nya salah: `ffmpeg -ss` sebelum `-i` mendarat di 2× waktu, jadi potong dari hasil decode utuh (build_vo sudah begitu).
  Caption Y3/Y4 diset manual dari jendela ASR bertumbuh + puncak suku kata. `pace.json` kini [waktu VO v6, waktu VO v4]
  (peta v6→v5 per frasa Yaya digabung dengan peta v5→v4), voLen 130,24, total 135,9 dtk.
- Revisi 7 (9 Des): musik latar sintetis diganti lagu kiriman Brian (`music/kokiri.m4a`, tidak disimpan di repo).
  tools/sfx.py kini menulis sfx.wav stereo: SFX mono −3 dB per kanal (setara aformat ffmpeg) + lagu stereo. Lagu mulai detik 0,
  +3 dB, turun −6 dB saat dialog dan ngorok, hilang di adegan seram Yin (dengung tetap), berhenti di bunyi piringan tergores.
  Skala SFX tetap dihitung dari campuran lama agar volume efek tidak berubah. Ukuran: musik ±14 LU di bawah dialog, ±10 LU di jeda.
- Revisi 8 (9 Des): lagu masuk di detik 13 video (setelah hook), diputar dari detik 0:07 lagu, MUS_DB −3 (turun 6 dB),
  plus perata (RMS 1 dtk dibatasi −36 dBFS). Hasil ukur: musik ±20 LU di bawah dialog, ±13 LU di montase tanpa dialog.
- Revisi 9 (9 Des): transisi pelan malam → pagi (1:32). VO diberi jeda +2,38 dtk sebelum Z2 (gap 5,98 di build_vo.py).
  Shot lebar ruang tamu direntang (VO 92,51–94,0, layar pudar ke hitam 93,0–93,8 lewat opsi baru `dip` di createFilm),
  lalu shot koridor kosong (waktu shot 95,25–95,30 direntang ke VO 94,0–95,6, cast disembunyikan, terang lagi 94,0–94,9,
  kicau burung) sebelum rombongan + Z2 di 95,65. Musik: lagu siang pudar bersama layar; lagu malam kiriman Brian
  (`music/kokiri_night.mp3`, tidak di repo) mulai 94,0 dari 0:20 lagu, hilang (0,8 dtk) saat Yaya datang (shot 106,6).
- Alat `tools/*.py` dijalankan dari folder kerja yang berisi `vo/` (vo.mp3, yin_new.wav) dan folder proyek; model ASR di `M=` (sherpa-onnx whisper-small).
- Musik + SFX orisinal hasil sintesis `tools/sfx.py` → `public/audio/sfx.wav` (sirene, detak jam, BGM komedi, dengkur,
  lampu kedip + angin, jam berdentang 3x, burung pagi, piringan tergores, gedebuk pingsan, terompet sedih).
- Set: ruang tamu markas malam (look `nightIn` baru), koridor sekolah pagi (look `golden`).
- Tambahan engine: ekspresi `sleep`, `dazed`, `fired`; `bags` (kantung mata); `rh`/`lh` benda di tangan; look `nightIn`.
- Render: `BROWSER_EXE=/opt/pw-browsers/chromium_headless_shell GL=swangle`, final 1080x1920@30.
- Sampul "Sistem Kebut Semalam": `node scripts/stills.mjs OperasiSKSCoverFinal 0.4 out/cover` (Godok mata api + garis semangat,
  src/films/sks/cover.tsx), lalu `python3 tools/cover.py <still> out/cover_sks.jpg` untuk judul + label "H-1 UAS".
