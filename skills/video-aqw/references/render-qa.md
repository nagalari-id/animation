# Render, pemeriksaan, jebakan

## Perintah
```bash
node scripts/lembar.mjs cek tiap 45              # semua film, satu gambar per 1,5 detik
SKALA=0.6 KOL=4 node scripts/lembar.mjs ulang "120,345,900"    # frame tertentu, lebih besar
node scripts/final.mjs tmp/final out/Nama.mp4    # 1080x1920, juga membuat out/Nama_kirim.mp4
```
Tanpa kartu grafis ±1–2 detik per frame per proses; 163 detik film ≈ 30–60 menit dengan 3 proses. Jalankan di latar belakang. Terputus: jalankan perintah yang sama, potongan yang sudah jadi dilewati. Mengubah satu shot: hapus `tmp/final/p<frame>.mp4` yang memuatnya (kelipatan 90 frame), lalu jalankan lagi.

## Daftar periksa lembar (buka gambarnya, jangan menebak dari kode)
- Class yang disebut VO = armor yang tampil; senjata dan map cocok.
- Tangan tersambung ke bahu di semua pose, senjata di dalam genggaman, tidak keluar tepi layar.
- Wajah tidak tertutup senjata, teks, efek, atau tokoh lain. Rambut tokoh dalam satu adegan berbeda.
- Boss terlihat utuh minimal sekali saat dikenalkan; tidak terpotong tepi.
- Teks tidak bertabrakan dengan angka damage, label, atau subtitle, dan ejaannya benar.
- Frame tepat di detik benturan (`saat(...)` + 1) memperlihatkan benturannya.
- Tidak ada nama pemain, sisa HUD, atau siluet tokoh di latar.

## Setelah render
`python scripts/cek_video.py out/Nama.mp4` harus BERSIH. Lompatan yang dilaporkan di frame yang memang berisi ledakan besar boleh, asal sudah dilihat. Lalu ambil beberapa frame dari MP4 jadi dan lihat sekali lagi, termasuk satu dari setiap boss.

## Jebakan yang pernah terjadi
- **VO bagian awal/akhir meleset**: pengenal suara menaruh kata di tengah jeda. `waktu_kata.py` menempelkannya ke akhir jeda; kata yang jatuh di bagian sunyi tetap harus dibetulkan tangan.
- **Tangan putus**: titik `bahu` terlalu jauh dari pangkal lengan, atau `pundak` tidak menutup sendi. Geser `bahu` ke dalam pelindung bahu.
- **Sisi jauh armor hitam**: di gambar wiki memang begitu; pakai sisi depan, belakangnya dicerminkan.
- **Gambar pucat/menyala**: putih penuh kena efek pendar. Pakai `PUTIH` (#dfe3ee), kurangi `cahaya` di belakang benda terang.
- **Latar loncat satu frame**: bidang latar harus tetap dipecah petak kecil (`sets.ts`), jangan diganti satu bidang besar.
- **Model atau paket gagal diunduh**: huggingface.co, i.imgur.com, dan aqwwiki.wikidot.com harus diizinkan di pengaturan jaringan sesi. Pengenal suara `small` cukup; `medium` 1,5 GB dan sering macet.
- **Proyek hilang**: sesi cloud dibersihkan saat ditinggal. Simpan proyek (tanpa node_modules, VO, lagu, video) ke repo user setelah tiap tahap besar.
- **Kemajuan tidak terlihat**: render panjang tanpa kabar bikin user bertanya. Kirim lembar cek atau kabar singkat sebelum mulai render penuh.
