---
name: video-aqw
description: Membuat video TikTok/Reels/Shorts 9:16 tentang game AdventureQuest Worlds (AQW) untuk channel AQW Funky dari VO dan naskah yang sudah jadi, bergaya stickman 3D dengan gambar asli AQW (armor class, senjata, boss, map dari AQW Wiki), subtitle per kata sinkron VO, lagu, efek suara, juga thumbnail dan logo channel. Berisi mesin film jadi, selera user, dan daftar proyek yang bisa ditiru. Gunakan setiap kali user mengirim VO atau lagu untuk konten AQW, minta video, animasi, thumbnail, logo, atau gambar AQW, atau merevisi video AQW yang sudah ada (armor, boss, map, backsound, volume, tempo), menyebut "AQW Funky", "video AQW lagi", "lanjutkan video 5 alasan", meskipun tidak menyebut nama skill ini. Untuk naskah saja pakai skill naskah-aqw, untuk rangkuman grup Facebook pakai skill rangkum-grup-aqw. Komunikasi dengan user memakai Bahasa Indonesia.
---

# Video AQW (channel AQW Funky)

Sudah jadi: Ultra Daily, Farming Gold, Ultra Darkon, 6 Class Wajib, Balik Main AQW. Film baru cukup mengganti isi cerita, bukan mesinnya. `$S` = folder skill ini.

**Baca dulu `references/riwayat-channel.md`**: video apa yang sudah ada, mana yang sedang menunggu (misalnya "5 Alasan" menunggu VO), dan proyek mana yang paling cocok ditiru.

Skill ini mulai dari VO dan naskah. Belum ada naskah: pakai skill `naskah-aqw`, lalu tunggu VO dari user. Butuh sesi yang bisa menjalankan program (Claude Code).

## Selera user (hasil revisi lima video, jangan diulang dari nol)
- **Bicara Bahasa Indonesia santai, pendek, tanpa istilah teknis.** Kerjakan langsung, lapor di akhir. Tanya hanya kalau benar-benar buntu.
- **Gambar harus asli AQW dan akurat.** Class yang disebut tampil dengan armor class itu, senjatanya cocok, map-nya map yang benar. Cari di AQW Wiki, jangan menggambar kira-kira. Ini keluhan paling sering di awal.
- **Rambut tiap tokoh beda**, tangan tidak terputus dari bahu, senjata benar-benar digenggam, wajah tidak tertutup senjata atau teks.
- **Tempo ikut VO apa adanya.** Jangan jalankan `scripts/tempo.py` (menambah jeda dan memperlambat) kecuali user memintanya: di Farming Gold user protes hasilnya terlalu lambat. Gambar yang menyesuaikan suara, bukan sebaliknya.
- **Naskah santai dibaca.** VO tidak pernah dipercepat, dipotong, atau diubah nadanya. Durasi video = durasi VO, agak panjang tidak apa-apa.
- **VO paling penting.** Musik dan efek tidak boleh menimpa suara. Satu lagu utama; kalau mau lebih tegang, tambah lapisan drum dan dentuman, bukan lagu kedua. Lagu kedua hanya kalau user memintanya untuk momen tertentu (misalnya lagu sedih): pakai `SISIPAN`, lihat `references/audio.md`.
- **Isi harus berguna:** cara mengalahkannya, komposisi tim, item wajib, mekanik boss. Riset dulu, sebut hanya yang ada sumbernya.
- **Cepat.** User tidak suka menunggu lama tanpa kabar. Kirim hasil begitu jadi, beri kabar singkat sebelum proses panjang.
- Kata di layar ikut gaya naskahnya: "member" (bukan Legend), "mati" (bukan wipe), "cara ngalahin" di judul thumbnail (bukan "cara kalahkan"), tanpa kata "komunitas" dan "curang". "Ultra Daily" berarti empat boss: Ezrajal, Warden, Engineer, Tyndarius.
- **Benda harus persis seperti di game:** AC = koin emas bergambar naga, member = lambang bulat hitam emas bergambar naga, taunt = ikon tengkorak, Infinity Titan = sarung tangan besi (bukan pedang), Wheel of Chance = roda kayu. King's Echo laki-laki, berjenggot, bermahkota.
- **Sisi hitam pekat pada model AQW itu badannya**, jangan terpotong. Periksa kepala, sayap, dan ujung kaki boss.
- Boss harus besar di layar dan berada di arenanya sendiri. Singgasana dan latar tidak boleh ikut goyang. Jangan terlalu gelap.
- Komposisi tim di layar mengikuti yang diminta user (daftar di `riwayat-channel.md`), dan sama dengan yang disebut VO.
- Thumbnail menampilkan boss/isi utamanya utuh dan jelas. Gaya yang dipilih user: tokoh channel kaget di kiri, siluet hitam dengan tanda tanya menyala di kanan, judul 3 sampai 5 kata. **Huruf thumbnail selalu gaya channel**: Lilita tebal putih dan emas bergaris hitam, pil merah polos (contoh `sampul.tsx` di `balik-main-aqw`), bukan huruf logo AQW yang dipakai di dalam film. Beri 2 atau 3 pilihan bersama videonya.
- Nama karakter dan nama orang di screenshot user (termasuk penulis komentar) itu pribadi: jangan masuk gambar, teks, atau nama file.

## Alur kerja

User bisa mulai dari mana saja. Lihat bahan yang sudah ada, lalu masuk di langkah yang sesuai.

### 1. Bahan
VO dari user (ElevenLabs, biasanya mp3) dan naskah yang dibaca. Simpan naskah dengan ejaan subtitle di `voice/naskah.txt`: AQW, HP, angka biasa, tanpa tanda `[excited]`. Setelah waktu kata keluar, bandingkan dengan naskah: kalimat yang terlewat atau berubah di VO diikuti di `naskah.txt`; tanda yang ikut terbaca atau fakta yang salah ucap diberitahukan ke user lengkap dengan detiknya. Riset fakta per topik ada di skill `naskah-aqw` dan di `RISET.md` tiap proyek.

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
`python scripts/waktu_kata.py` → `voice/words.json` + TOTAL. VO berbeda dari naskah: samakan `naskah.txt` dengan yang diucapkan, lalu `--lagi` mencocokkan ulang tanpa mendengar ulang (koreksi `--ubah` perlu ditulis lagi). Baca daftar BEDA dan KATA SUNYI yang dicetaknya, betulkan dengan `--ubah "kata#n=detik"`. Awal kalimat ditempel otomatis ke bunyinya (pengenal suara sering mulai 0,1–0,45 detik terlalu awal); `--rapat` mengulanginya setelah koreksi tangan. **VO direkam ulang dengan naskah lain:** simpan naskah lama, lalu `python scripts/pindah_penanda.py <naskah_lama.txt>` memindahkan semua penanda kata; kalimat yang baru sama sekali diberi adegan sisipan di akhir `D`, dan teks layar dicocokkan dengan kalimat barunya. Semua gerak, potongan kamera, teks, dan bunyi menempel ke kata lewat `saat("kata", ke)` dan `fr("kata", ke)`, jadi salah di sini berarti salah di semua tempat. Belum ada VO: `--rencana` memberi waktu perkiraan untuk pratinjau.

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
