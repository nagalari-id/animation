# Riwayat channel AQW Funky

Semua proyek ada di repo `nagalari-id/animation`, branch `claude/bold-feynman-6ob70m`, folder `projects/`. VO, lagu, dan video jadi TIDAK ada di repo (hanya di sesi tempat dibuat atau di HP user); minta user mengirim ulang kalau perlu. Perbarui tabel ini setiap satu video selesai.

| Video | Folder | Hook | Status |
|---|---|---|---|
| Ultra Daily (4 boss harian) | `ultra-daily-aqw-3d` | damage kecil, wajah kecewa, lalu semua boss muncul | selesai, disetujui |
| Farming Gold Tercepat | `farming-gold-aqw` | "1 quest dapat 52 juta?!" | selesai. Thumbnail pilihan user: hero kaget + siluet dan tanda tanya |
| Cara Mengalahkan Ultra Darkon | `ultra-darkon-aqw` | "Jangan panik kalau darahnya nambah lagi!" | selesai |
| 6 Class Wajib di AQW (4:58) | `class-wajib-aqw` | "Jangan asal farming class!" | selesai (versi 5), 3 pilihan thumbnail |
| Game apa ini, jir? / balik main AQW (4:52) | `balik-main-aqw` | membalas komentar "Game apa ini, jir?" + siluet Chaos Lord ke-13 | video jadi (direvisi: Gravelyn, Dragonblade of Nulgath, 12 tempat baru, tiap lord di sarangnya, lagu sedih di dua momen), 3 pilihan thumbnail |
| 5 Alasan Harus Main AQW | `lima-alasan-aqw` | membalas komentar "game apa ini, wok?" | naskah siap, MENUNGGU VO dari user. Gambar item Indonesia dan tampilan launcher HP sudah dicari alamatnya di RISET.md |
| Cara Mengalahkan Ultra Nulgath (5:05) | `ultra-nulgath-aqw` | "Jangan asal hancurin pedang Nulgath!" (hook lama "45 detik..." ditolak) | video jadi 30 Desember 2026, 3 pilihan thumbnail (lihat ASET.md di proyeknya; lagu diulang mulus dengan `susun_lagu.py`). Tim di layar: Legion Revenant, Lord of Order, 2 Dragon of Time |
| Panduan Pemula: level 1 sampai siap Ultra | `panduan-pemula-aqw` | "Baru main AQW? Jangan langsung kejar level." | naskah siap 30 Desember 2026 (sekitar 5 menit), MENUNGGU VO dari user. Fakta di `skills/naskah-aqw/references/riset/panduan-pemula.md` |
| Cara ngabisin AC dengan bijak | `ac-bijak-aqw` | "2.000 AC kamu bisa hilang, cuma buat class yang sebenernya gratis." | naskah siap 30 Desember 2026 (sekitar 4 menit), MENUNGGU VO dari user. Tayang sesudah Panduan Pemula, yang di akhirnya menyebut video ini. Fakta di `skills/naskah-aqw/references/riset/ac-bijak.md` |

**Mulai video baru:** kalau repo tersedia, tiru `class-wajib-aqw` (mesin dan gambar paling lengkap: Shaman, StoneCrusher, Infinity Titan, King's Echo, LightCaster, Dragon of Time, Sepulchure, Ultra Dage, Ultra Darkon, Red Dragon, 20 map, tombol skill dan combo). Tanpa repo, pakai `scripts/buat_proyek.py`.

Yang bisa diambil dari tiap proyek:
- `balik-main-aqw` (mesin terbaru): judul bergaya logo AQW (`Besar` di `papan.tsx`), panel dan tombol dari layar login (`Panel`, `TombolAQW`), kartu komentar, ruangan 3D warnet dan kamar (malam dan sore), 12 Chaos Lord + Drakath, pemain dunia nyata berkaos (`PEMAIN`), benda bergaya item AQW.
- `class-wajib-aqw`: deretan tombol combo yang menyala mengikuti VO (`scripts/tombol.py`), siluet tokoh untuk thumbnail (`siluet()` di `sampul.tsx`), lagu pendek yang diulang tanpa sambungan (`audio/susun_lagu.py`).
- `farming-gold-aqw`: 7 arena Ultra mingguan, kartu boss, roda berputar, NPC Trissa dan Swindle Bilk.
- `ultra-darkon-aqw`: penjelasan loop taunt, ikon tengkorak Focus (`lambang.ts`), kartu tim dan enhancement.

## Tim yang diminta user
- Lawan Ultra Dage: Chaos Avenger, Legion Revenant, Lord of Order, ArchPaladin.
- Lawan Ultra Darkon: Legion Revenant, StoneCrusher, LightCaster, Lord of Order.
- King's Echo melawan Sepulchure di ruang singgasananya. Shaman melawan Red Dragon di /join lair.

## Ide video berikutnya
- Kenapa pemain lama balik main AQW lagi (nostalgia warnet)
- Cara main AQW di HP Android
- Semua item Indonesia di AQW (tayang awal Agustus, waktu event Indonesian Day)
- Pertanyaan yang paling sering muncul di grup Facebook (rangkumannya dari skill `rangkum-grup-aqw`)
- `aqw-funky/sampul-profil`: sampul/latar profil TikTok penuh NPC (tegak 1080x1920 dan panjang 3000x1000); langit biru Battleon, user menolak versi yang terlalu ungu. 14 NPC baru sudah dipotong bersih di `npc/` (Warlic, Beleen, Robina, Galanoth, Zorbak, Yulgar, Valencia, Rolith, Reens, Safiria, Twig, Vayle, Nythera, Aria); `potong_npc.py` = cara memotong gambar NPC wiki, `susun.py` = susunan baris tokoh (ganti daftar nama lalu jalankan).
