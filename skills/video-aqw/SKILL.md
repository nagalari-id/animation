---
name: video-aqw
description: Asisten channel AQW Funky untuk game AdventureQuest Worlds (AQW), mencakup riset, naskah dan hook, video TikTok/Reels 9:16 stickman 3D, thumbnail, dan logo, memakai gambar asli AQW Wiki, subtitle sinkron VO, lagu, dan efek suara. Berisi selera user, riwayat video, fakta yang sudah diriset (Ultra, farming gold, class, Indonesian Day, AQW di HP), dan mesin film jadi. Gunakan setiap kali user ingin video, naskah, VO, hook, thumbnail, ide konten, balasan komentar, atau gambar tentang AQW, panduan boss/Ultra/farming/class/item/event, menyebut "AQW Funky", "video AQW lagi", "lanjutkan video 5 alasan", Legion Revenant, King's Echo, Ultra Darkon, Nulgath, atau melampirkan VO/lagu untuk konten AQW, meskipun tidak menyebut nama skill ini. Kalau user hanya minta rangkuman grup Facebook AQW, pakai skill rangkum-grup-aqw. Komunikasi dengan user memakai Bahasa Indonesia.
---

# Video AQW (channel AQW Funky)

Sudah jadi: Ultra Daily, Farming Gold, Ultra Darkon, 6 Class Wajib. Film baru cukup mengganti isi cerita, bukan mesinnya. `$S` = folder skill ini.

**Baca dulu `references/riwayat-channel.md`**: video apa yang sudah ada, mana yang sedang menunggu (misalnya "5 Alasan" menunggu VO), dan proyek mana yang paling cocok ditiru.

## Pilih jalurnya
| User minta | Kerjakan | Butuh sesi yang bisa menjalankan program? |
|---|---|---|
| Rangkum grup Facebook saja | skill `rangkum-grup-aqw`, lalu berhenti | tidak (lewat Claude in Chrome) |
| Jadikan rangkuman grup bahan video | `references/riset-facebook.md` | tidak |
| Naskah, hook, caption, balasan komentar | `references/naskah-dan-tts.md` + fakta di `references/riset/` | tidak |
| Video, thumbnail, potong gambar, suara | alur kerja lengkap di bawah | ya (Claude Code) |

Kerjakan hanya jalur yang diminta. Kalau sedang di Chrome atau chat biasa, berhenti di riset dan naskah, lalu beri hasil yang siap ditempel ke sesi Claude Code.

## Selera user (hasil revisi lima video, jangan diulang dari nol)
- **Bicara Bahasa Indonesia santai, pendek, tanpa istilah teknis.** Kerjakan langsung, lapor di akhir. Tanya hanya kalau benar-benar buntu.
- **Gambar harus asli AQW dan akurat.** Class yang disebut tampil dengan armor class itu, senjatanya cocok, map-nya map yang benar. Cari di AQW Wiki, jangan menggambar kira-kira. Ini keluhan paling sering di awal.
- **Rambut tiap tokoh beda**, tangan tidak terputus dari bahu, senjata benar-benar digenggam, wajah tidak tertutup senjata atau teks.
- **Tempo ikut VO apa adanya.** Jangan jalankan `scripts/tempo.py` (menambah jeda dan memperlambat) kecuali user memintanya: di Farming Gold user protes hasilnya terlalu lambat. Gambar yang menyesuaikan suara, bukan sebaliknya.
- **Naskah santai dibaca.** VO tidak pernah dipercepat, dipotong, atau diubah nadanya. Durasi video = durasi VO, agak panjang tidak apa-apa.
- **VO paling penting.** Musik dan efek tidak boleh menimpa suara. Satu lagu saja; kalau mau lebih tegang, tambah lapisan drum dan dentuman, bukan lagu kedua.
- **Isi harus berguna:** cara mengalahkannya, komposisi tim, item wajib, mekanik boss. Riset dulu, sebut hanya yang ada sumbernya.
- **Cepat.** User tidak suka menunggu lama tanpa kabar. Kirim hasil begitu jadi, beri kabar singkat sebelum proses panjang.
- Pilihan kata dan hook: `references/naskah-dan-tts.md`. "Ultra Daily" berarti empat boss: Ezrajal, Warden, Engineer, Tyndarius.
- **Benda harus persis seperti di game:** AC = koin emas bergambar naga, member = lambang bulat hitam emas bergambar naga, taunt = ikon tengkorak, Infinity Titan = sarung tangan besi (bukan pedang), Wheel of Chance = roda kayu. King's Echo laki-laki, berjenggot, bermahkota.
- **Sisi hitam pekat pada model AQW itu badannya**, jangan terpotong. Periksa kepala, sayap, dan ujung kaki boss.
- Boss harus besar di layar dan berada di arenanya sendiri. Singgasana dan latar tidak boleh ikut goyang. Jangan terlalu gelap.
- Komposisi tim di layar mengikuti yang diminta user (daftar di `riwayat-channel.md`), dan sama dengan yang disebut VO.
- Thumbnail menampilkan boss/isi utamanya utuh dan jelas. Gaya yang dipilih user: tokoh channel kaget di kiri, siluet hitam dengan tanda tanya menyala di kanan, judul 3 sampai 5 kata. Beri 2 atau 3 pilihan bersama videonya.
- Nama karakter dan nama orang di screenshot user (termasuk penulis komentar) itu pribadi: jangan masuk gambar, teks, atau nama file.

## Alur kerja

User bisa mulai dari mana saja. Lihat bahan yang sudah ada, lalu masuk di langkah yang sesuai.

### 1. Riset dan naskah → `references/naskah-dan-tts.md`
Hanya topik: riset (AQW Wiki dulu, lalu panduan pemain), tulis naskah, kirim versi siap tempel untuk **ElevenLabs**, lalu berhenti dan tunggu VO dari user. Skill ini tidak membuat suara.

Yang sudah diriset (`references/riset/`), cek lagi kalau sudah lama karena game berubah:
- `ultra-daily.md`, `ultra-darkon.md` (fase, loop taunt, enhancement), `ultra-nulgath.md`
- `farming-gold.md` (gold per tempat, semua Ultra, Awescended, boost, batas gold)
- `class-wajib.md` (skill, combo, syarat Shaman, StoneCrusher, Lord of Order, ArchPaladin, Legion Revenant, King's Echo, Void Highlord)
- `lima-alasan.md` (AQW di HP Android, Indonesian Day, jumlah class, konser, AQW Infinity)

### 2. Proyek
```bash
python3 $S/scripts/buat_proyek.py <folder>            # film pembuka 3 adegan, untuk diganti isinya
python3 $S/scripts/buat_proyek.py <folder> --contoh   # Ultra Daily lengkap, untuk revisi atau lanjutan
cd <folder> && npm install
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow opencv-python-headless onnxruntime faster-whisper
```
Taruh VO di `voice/voice.wav` (ubah dulu dengan ffmpeg kalau mp3) dan naskah yang dibaca di `voice/naskah.txt`. Hanya file ini yang diganti untuk film baru:

| File | Isi |
|---|---|
| `src/film/story.ts` | urutan shot, tempat, kamera, guncangan, fokus |
| `src/film/adegan.ts` | siapa berdiri di mana, berbuat apa, efek apa |
| `src/film/teks.tsx` | teks di layar (subtitle otomatis) |
| `src/film/sampul.tsx` | thumbnail |
| `audio/acara.py` | efek suara, peta tegang-santai |

`contoh/` di dalam proyek berisi lima file itu versi Ultra Daily: buka shot yang mirip lalu tiru.

### 3. Waktu kata
`python scripts/waktu_kata.py` → `voice/words.json` + TOTAL. Baca daftar BEDA dan KATA SUNYI yang dicetaknya, betulkan dengan `--ubah "kata#n=detik"`. Awal kalimat ditempel otomatis ke bunyinya (pengenal suara sering mulai 0,1–0,45 detik terlalu awal); `--rapat` mengulanginya setelah koreksi tangan. **VO direkam ulang dengan naskah lain:** simpan naskah lama, lalu `python scripts/pindah_penanda.py <naskah_lama.txt>` memindahkan semua penanda kata; kalimat yang baru sama sekali diberi adegan sisipan di akhir `D`, dan teks layar dicocokkan dengan kalimat barunya. Semua gerak, potongan kamera, teks, dan bunyi menempel ke kata lewat `saat("kata", ke)` dan `fr("kata", ke)`, jadi salah di sini berarti salah di semua tempat. Belum ada VO: `--rencana` memberi waktu perkiraan untuk pratinjau.

Setelah itu periksa dengan mata: `python scripts/lihat_suara.py out/suara.png 0-6 6-12 ...` menggambar suara VO dengan garis di awal tiap kata. Pengenal suara biasanya 0,1 sampai 0,25 detik terlalu awal dan sering salah di kata sesudah angka ("ribu", "juta") atau di dekat tawa dan tarikan napas. Betulkan di `voice/betul.json` (`{"kata#n": detik di VO asli}`), terutama kata yang memicu kejadian besar.

Tempo: VO dipakai apa adanya. `scripts/tempo.py` (meratakan jeda, memperlambat kalimat terburu-buru) hanya kalau user memintanya.

### 4. Gambar AQW → `references/aset-aqw.md`
Daftar dulu class, senjata, boss, dan map yang disebut naskah, cocokkan dengan yang sudah tersedia. Yang belum ada dicari dan dipotong dengan `scripts/gambar.py`.

### 5. Adegan → `references/film.md`
Isi story, adegan, teks. Lalu cek tanpa render: `node scripts/cek_cerita.mjs` dan `npx tsc --noEmit`.

### 6. Lembar cek (ulangi sampai rapi) → `references/render-qa.md`
`node scripts/lembar.mjs cek tiap 45`, buka semua `out/cek_*.jpg`, bandingkan dengan daftar periksa. Betulkan, lalu render ulang frame yang bermasalah saja. Jangan lompat ke render penuh sebelum lembar bersih: render penuh makan puluhan menit.

### 7. Suara → `references/audio.md`
Kalau user memberi lagu: `python ukur_lagu.py <lagu>` lalu `python film_audio.py` (di folder `audio/`). Hasilnya dua campuran: biasa dan **intens**. Cek dengan `python scripts/cek_suara.py`.

### 8. Render penuh, periksa, kirim → `references/render-qa.md`
```bash
node scripts/final.mjs tmp/final out/<Nama>.mp4                                             # jalankan di latar belakang
node scripts/final.mjs tmp/final out/<Nama>_intens.mp4 --suara audio/out/mix_intens.wav --gabung   # versi intens, tanpa render ulang
python scripts/cek_video.py out/<Nama>.mp4
```
Kirim berkas `_kirim.mp4` (lebih ringan), laporkan singkat apa yang berubah dan apa yang belum pasti. Jangan bilang "sudah kudengar": suara diperiksa dengan angka, bukan telinga.

### 9. Thumbnail
Atur `src/film/sampul.tsx`, lalu `node scripts/sampul.mjs`. Lihat `out/sampul_cek.jpg` (penuh, potongan 3:4 di profil, ukuran kecil). Judul 3–5 kata di y 268–450, isi utama utuh di tengah, tidak ada teks di pojok kiri bawah. Perbesar ujung tangan dan tepi boss sebelum dikirim: tangan harus mengepal utuh, boss tidak kena tepi atau tertutup tokoh. Tawarkan thumbnail bersama video tanpa menunggu diminta.

## Identitas channel
`public/merek/`: `tulisan.webp` (memanjang, untuk pojok video atau atas thumbnail), `logo.webp` (transparan), `foto.webp` (foto profil). Maskot: stickman berambut perak jabrik, kacamata bintang, headphone pink. Warna: emas #ffc52e, pink #e0317f, ungu #5a1fa0. Logo ini gambar sendiri, tanpa gambar milik game.

## Batas
- Gambar AQW milik Artix Entertainment: dipakai untuk konten penggemar milik user, bukan untuk dijual atau diklaim. Jangan membuat konten yang mengaku resmi.
- Lagu pilihan user biasanya berhak cipta. Pakai sesuai permintaan, sebut sekali bahwa TikTok bisa membisukannya, dan jangan menyimpannya ke repo atau skill.
