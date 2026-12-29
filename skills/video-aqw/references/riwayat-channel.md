# Riwayat channel AQW Funky

Semua proyek ada di repo `nagalari-id/animation`, branch `claude/bold-feynman-6ob70m`, folder `projects/`. VO, lagu, dan video jadi TIDAK ada di repo (hanya di sesi tempat dibuat atau di HP user); minta user mengirim ulang kalau perlu. Perbarui tabel ini setiap satu video selesai.

| Video | Folder | Hook | Status |
|---|---|---|---|
| Ultra Daily (4 boss harian) | `ultra-daily-aqw-3d` | damage kecil, wajah kecewa, lalu semua boss muncul | selesai, disetujui |
| Farming Gold Tercepat | `farming-gold-aqw` | "1 quest dapat 52 juta?!" | selesai. Thumbnail pilihan user: hero kaget + siluet dan tanda tanya |
| Cara Mengalahkan Ultra Darkon | `ultra-darkon-aqw` | "Jangan panik kalau darahnya nambah lagi!" | selesai |
| 6 Class Wajib di AQW (4:58) | `class-wajib-aqw` | "Jangan asal farming class!" | selesai (versi 5), 3 pilihan thumbnail |
| 5 Alasan Harus Main AQW | `lima-alasan-aqw` | membalas komentar "game apa ini, wok?" | naskah siap, MENUNGGU VO dari user. Gambar item Indonesia dan tampilan launcher HP sudah dicari alamatnya di RISET.md |
| Cara Mengalahkan Ultra Nulgath | `ultra-nulgath-aqw` | belum disukai ("hooknya kurang") | DITUNDA user. Riset sudah ada |

**Mulai video baru:** kalau repo tersedia, tiru `class-wajib-aqw` (mesin dan gambar paling lengkap: Shaman, StoneCrusher, Infinity Titan, King's Echo, LightCaster, Dragon of Time, Sepulchure, Ultra Dage, Ultra Darkon, Red Dragon, 20 map, tombol skill dan combo). Tanpa repo, pakai `scripts/buat_proyek.py`.

Yang bisa diambil dari tiap proyek:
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
- Ultra Nulgath dengan hook baru

## Menunggu VO: "Game apa ini, jir?" (comeback AQW)
`projects/balik-main-aqw`: naskah final tulisan user, aset siap (12 Chaos Lord, King Alteon, Doomknight 15 tahun, Mage, map nostalgia, Shadowfall, Yulgar, warnet, HP Android). Tinggal VO, lalu cerita, kamera, teks, dan suara.
