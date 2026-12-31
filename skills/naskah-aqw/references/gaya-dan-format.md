# Gaya dan format naskah

## Riset
1. Halaman AQW Wiki untuk setiap boss, class, item, dan map yang disebut. Alamatnya biasanya nama dengan strip: `aqwwiki.wikidot.com/legion-revenant`. Pencarian di wiki mati; pakai pencarian web atau halaman daftar. Angka (persen, detik, harga, level) hanya dari wiki atau dari user.
2. Strategi (urutan taunt, komposisi) dari panduan pemain: situs komunitas, video tutorial. Kalau dua sumber berbeda, pilih yang lebih umum dan sampaikan ke user mana yang tidak pasti.
3. Catat (di `RISET.md` kalau ada proyeknya): klaim, sumber, yakin atau belum. Simpan nama pemain di luar catatan.

## Bentuk naskah
| Bagian | Isi | Panjang |
|---|---|---|
| Hook | masalah yang dirasakan pemain, bukan perkenalan | 3–5 detik |
| Janji | nama topiknya, apa untungnya | 3–5 detik |
| Syarat | item wajib, tim, map (`/join ...`) | 10–25 detik |
| Isi | satu mekanik per bagian: apa yang terjadi → apa yang harus dilakukan | sebagian besar |
| Hadiah | kenapa layak dikerjakan | 10–20 detik |
| Penutup | satu pertanyaan ke penonton | 3–6 detik |

Kalimat pendek, bahasa lisan ("nggak", "kamu", "bareng"), satu gagasan per kalimat. Tempo VO yang disetujui sekitar 2,3 kata per detik: 150 kata ≈ 65 detik. Istilah game tetap dalam bahasa aslinya (taunt, heal, drone). Sebutan pemain ikut kebiasaan user: "member" (bukan Legend), "jadi legioner" (bukan masuk Undead Legion), "mati" (bukan wipe).

## Kesukaan user soal naskah
- **Hook harus kuat dan langsung kena.** Yang disukai: "Jangan panik kalau darahnya nambah lagi!", "Jangan asal farming class!", "Login AQW, terus bengong, bingung mau ngapain? Jangan asal bunuh monster!", membalas komentar penonton ("Game apa ini, wok?"). Yang ditolak: perkenalan biasa, "game luar negeri ini" (pakai "game MMORPG ini"), judul "cara mengalahkan ..." saja, dan hook yang dibuka dengan angka atau statistik ("level 50 itu belum sampai 3%", ditolak 31 Desember 2026: "kurang"). Mulai dari situasi yang dialami penonton, angkanya jadi alasan di kalimat berikutnya.
- Jelaskan untuk orang awam dengan istilah game yang normal. Istilah sulit dijelaskan satu kalimat ("taunt itu maksa boss nyerang kamu"). Jangan pakai kiasan "mancing", "pemancing", "dokter", "babak".
- Kata yang dihindari: "curang", "komunitas", "wipe" (pakai "mati"), "Legend" (pakai "member"), "masuk Undead Legion" (pakai "jadi legioner"), Powerword Die/PWD.
- Sebut "cape", bukan "jubah" (permintaan user, 31 Desember 2026).
- **Jangan mengulang kata jualan.** "Gratis" cukup sekali dalam satu naskah (permintaan user, 31 Desember 2026: "kebanyakan ngomong gratis"). Hitung juga kata yang gampang keulang seperti "terus", "ambil", "jadi".
- Untuk pemula, anggap penonton baru bikin akun: jelaskan tiap istilah waktu pertama muncul, mulai dari layar dan cara nyerang.
- Class dijelaskan dengan: kenapa bagus (skill mana, efeknya apa), combo, cara dapat. Urut dari yang gampang.
- Yang dijanjikan di hook harus benar-benar muncul di isi.
- **Bagian nostalgia pun harus ada datanya.** Jangan mengarang pengalaman penonton ("kamu lulus, warnetnya tutup, kamu kira game-nya hilang" ditolak user karena tidak valid). Pakai cerita pemain dari rangkuman grup, tanpa nama.
- Setelah perubahan kecil: tunjukkan bagian yang berubah di chat dan kirim naskah lengkapnya sebagai file, jangan menempel ulang semuanya.

## Versi ElevenLabs (yang dipakai user sekarang)
User merekam VO sendiri dengan ElevenLabs (Eleven v4). Tulis langsung `voice/naskah_elevenlabs.txt`.
- **Jangan terlalu excited** (permintaan user, 28 Desember 2026): nadanya seperti cerita ke teman. `[excited]` paling banyak sekali, di kabar terbaiknya; tanda seru secukupnya; `[curious]` untuk membaca pertanyaan, `[chuckles]` sebelum bagian lucu, `[sighs]` di bagian haru.
- Satu cerita yang mengalir lebih disukai daripada daftar alasan bernomor. **Jangan pakai `[gasps]`**, user tidak mau.
- Jeda dari koma, titik, dan baris kosong. Tidak ada tanda jeda.
- Angka dieja, singkatan diberi strip supaya dibaca per huruf: `A-Q-W`, `M-M-O-R-P-G`. "HP" (ponsel) ditulis `hape`. Perintah map ditulis "join rangda" tanpa garis miring.
- `voice/naskah.txt` tetap ejaan untuk subtitle: AQW, MMORPG, HP, angka biasa.
- Perkiraan durasi: jumlah kata dibagi 2,4 per detik (terukur di Ultra Darkon dan Class Wajib).

## Versi Google AI Studio (cadangan: Gemini 3.8 Flash TTS)
Beri user **dua kotak terpisah** siap salin:
1. **Style instructions:** `excited and energetic, like a hyped gaming YouTuber, at a lively, natural pace. Keep the volume steady from start to finish and end every sentence at full strength.`
2. **Teks:** naskah saja.

Model ini membaca semua yang ada di kotak teks. Yang tidak dibaca hanya tag jeda dan bunyi seperti `<short pause>` dan `<long pause>`. Karena itu:
- ekspresi sesaat memakai tanda suara resmi 3.8 dalam kurung sudut, bahasa Inggris: `<laugh>`, `<sigh>`, `<breath>`, `<short pause>`, `<long pause>` (tabel di panduan prompt Gemini TTS, Google Cloud). Sekitar 15 sampai 20 untuk naskah 5 menit: laugh setelah candaan, sigh setelah kabar buruk; jangan taruh dua tanda berdampingan; **jangan pakai tanda gasp** (`<gasp>` atau `[gasps]`), user tidak mau;
- jangan tulis emosi atau arahan di kotak teks (`<excited>`, `(semangat)`, `[teriak]` ikut dibaca atau diabaikan tidak menentu); taruh di style;
- angka dieja ("tiga puluh persen"), singkatan dipisah ("A-Q-W"), garis miring dieja ("join spellcraft");
- nama sulit boleh ditulis menurut bunyinya di versi TTS, sementara `naskah.txt` tetap ejaan aslinya;
- `<short pause>` di antar bagian saja. `<long pause>` di tiap bagian ditambah `tempo.py` pernah membuat user protes suaranya terlalu lambat.

Simpan dua berkas: `voice/naskah.txt` (ejaan untuk subtitle, kata per kata sama dengan yang dibaca) dan `voice/naskah_tts.txt`. 
