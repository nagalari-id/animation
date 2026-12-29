# Suara

Semua di folder `audio/`. `acara.py` = isi film ini; sisanya mesin umum.

1. **Lagu dari user**: `python ukur_lagu.py <berkas>` membuat `in/lagu.wav` + `in/lagu.json` (ketukan, fase, aksen, tangga nada). Lagu lebih pendek dari film diulang otomatis di kelipatan ketukan. Tanpa lagu, musik sintesis di `acara.py` yang dipakai. Tawarkan ke user untuk memberi lagu; jangan mengunduh lagu sendiri. Bunyi bernada (koin, kilau, lonceng) otomatis digeser ke tangga nada lagunya.
2. **acara.py**: efek suara per kejadian (`hit`, `swing`, `boom`, `kilau`, `ui`, `gema`, `lafal`, `api`, `sfx("raung", raung(...), t, pan, keras)`), waktunya `saat("kata")` yang sama dengan gambarnya. Jangan membunyikan semua gerakan: cukup yang terlihat jelas, sekitar 1–2 bunyi per detik.
   - `ALUR` = (detik, drum perang, ketukan cepat, bas) 0..1 mengikuti emosi cerita: penjelasan .3–.5, boss .8–1, momen sunyi 0.
   - `PUNCAK` dentuman besar, `NAIK` nada naik yang berakhir tepat di puncak, `JEDA` lagu menahan napas 0,2–1 detik sebelumnya. Paling banyak satu per 12–15 detik, kalau terlalu sering tidak terasa lagi.
3. `python film_audio.py` → `out/mix.wav`, dan `out/mix_intens.wav` kalau ada lagu (lagu yang sama + drum dan dentuman).
4. `python scripts/cek_suara.py` dari folder proyek.

## Angka yang disetujui user
- VO: keras tiap kalimat DISAMAKAN dulu (`scripts/ratakan.py`, otomatis dipanggil film_audio.py), lalu satu gain ke −14,5 LUFS, puncak ≤ −1,5 dBTP. Satu gain tetap saja tidak cukup: VO dari Gemini TTS beda antar kalimat sampai 11 dB dan akhir kalimat sering jatuh, dan user langsung mendengarnya ("kadang kecil kadang besar").
- Cek dengan `python scripts/cek_rata.py voice/voice_rata.wav`: sebaran kalimat ≤ 0,5 dB, kalimat terjauh ≤ 1,5 dB, sebaran kata sekitar 1 dB. Jangan lebih rata dari itu, supaya tekanan kata tetap hidup.
- Selama VO bicara, lagu ±21 LU dan efek ±23 LU di bawahnya. Pita 250 Hz–5 kHz diturunkan 10–12 dB, bas dan desis lebih sedikit, jadi tenaganya masih terasa.
- Kata yang selisihnya di bawah 10 dB pada 1–4 kHz: paling banyak ±3%. Kata dengan nilai jauh di bawah nol biasanya salah waktu di `words.json`, periksa itu dulu.

## Kalau user bilang…
- "suaranya ketimpa": lihat kata mana di `cek_suara.py`; turunkan angka tengah di `sela(...)` 2–3 dB, dan efek yang jatuh tepat di kata itu.
- "backsound terlalu besar": ubah −15.5 di `film_audio.py` jadi −18. "Kekecilan": −13.
- "kurang intens/hambar": naikkan `ALUR` dan tambah `PUNCAK`, bukan volume lagu.
- Gambar tidak berubah? Cukup `film_audio.py` lalu `final.mjs ... --gabung`, selesai dalam hitungan menit. Nama keluaran baru? Salin dulu `<lama>_kirim.mp4` jadi `<baru>_kirim.mp4`, supaya gambarnya tidak dikodekan ulang.

## Tambahan dari video yang lebih baru
- Setelan di `acara.py`: `LAGU_DB` (0 = bawaan; 5 = backsound "agak besar", yang disukai user di Ultra Darkon dan Class Wajib), `MUNDUR` (paling banyak berapa dB lagu turun saat kata pelan; 9,5 kalau `LAGU_DB` 5), `PUDAR` (lama lagu memudar di akhir), `RATAKAN = False` kalau VO sudah rata (ElevenLabs biasanya sudah).
- Lagu lebih pendek dari film: `python ukur_lagu.py <lagu>` lalu `python susun_lagu.py <mulai> <pindah> <ke>` mencari titik ulang yang isinya sama, jadi sambungannya tidak terdengar. `audio/in/lagu.wav` proyek lama bisa berupa tautan ke proyek lain: periksa dengan `ls -l` sebelum menimpanya.
- Berkas kirim diukur lagi sesudah digabung: −14,5 LUFS, puncak paling tinggi −1,5 dBTP.
- **Lagu kedua di momen tertentu** (diminta user di `balik-main-aqw`, lagu sedih): ubah ke `audio/in/<nama>.wav` 48 kHz dengan ffmpeg, lalu isi `SISIPAN` di `acara.py` (contohnya di proyek itu): `a`..`b` detik film, `lagu` detik di lagunya, `masuk`/`keluar` lama fade, `db`, `tangga`, `redam` untuk efek suara. Lagu utama menepi sendiri. Pilih `lagu` supaya melodinya masuk tepat di kalimat yang emosional, mulai dan berhenti di jeda antar kalimat, dan nolkan `ALUR` di bagian itu supaya tidak ada drum. Lagu pelan terasa lebih kecil: `db` 2,5 sampai 4.
- Ganti lagu atau volume saja: `film_audio.py`, lalu `final.mjs ... --gabung` (beberapa menit, gambar tidak dirender ulang).
