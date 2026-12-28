# Naskah dan teks TTS

## Riset
1. Halaman AQW Wiki untuk setiap boss, class, item, dan map yang disebut: `python scripts/gambar.py cari "<nama>"` lalu `wiki <alamat>`. Angka (persen, detik, harga, level) hanya dari wiki atau dari user.
2. Strategi (urutan taunt, komposisi) dari panduan pemain: situs komunitas, video tutorial. Kalau dua sumber berbeda, pilih yang lebih umum dan sampaikan ke user mana yang tidak pasti.
3. Catat di `RISET.md` proyek: klaim, sumber, yakin atau belum. Simpan nama pemain di luar catatan.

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

## Versi TTS (user memakai Gemini 3.8 Flash TTS di Google AI Studio)
Beri user **dua kotak terpisah** siap salin:
1. **Style instructions:** `excited and energetic, like a hyped gaming YouTuber, at a lively, natural pace. Keep the volume steady from start to finish and end every sentence at full strength.`
2. **Teks:** naskah saja.

Model ini membaca semua yang ada di kotak teks. Yang tidak dibaca hanya tag jeda dan bunyi seperti `<short pause>` dan `<long pause>`. Karena itu:
- ekspresi sesaat memakai tanda suara resmi 3.8 dalam kurung sudut, bahasa Inggris: `<laugh>`, `<sigh>`, `<breath>`, `<short pause>`, `<long pause>` (tabel di panduan prompt Gemini TTS, Google Cloud). Sekitar 15 sampai 20 untuk naskah 5 menit: laugh setelah candaan, sigh setelah kabar buruk; jangan taruh dua tanda berdampingan; **jangan pakai tanda gasp** (`<gasp>` atau `[gasps]`), user tidak mau;
- jangan tulis emosi atau arahan di kotak teks (`<excited>`, `(semangat)`, `[teriak]` ikut dibaca atau diabaikan tidak menentu); taruh di style;
- angka dieja ("tiga puluh persen"), singkatan dipisah ("A-Q-W"), garis miring dieja ("join spellcraft");
- nama sulit boleh ditulis menurut bunyinya di versi TTS, sementara `naskah.txt` tetap ejaan aslinya;
- `<short pause>` di antar bagian saja. `<long pause>` di tiap bagian ditambah `tempo.py` pernah membuat user protes suaranya terlalu lambat.

Simpan dua berkas: `voice/naskah.txt` (ejaan untuk subtitle, kata per kata sama dengan yang dibaca) dan `voice/naskah_tts.txt`. Contoh nyata: `contoh/`.

Setelah VO datang: jalankan `waktu_kata.py`, bandingkan dengan naskah. Kalau VO melewatkan atau menambah kalimat, sesuaikan `naskah.txt` dengan yang benar-benar terdengar. Kalau tag ikut terbaca atau faktanya salah ucap, beri tahu user bagian dan detiknya.
