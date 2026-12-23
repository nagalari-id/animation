# Orang Kesebelas

Film pendek 9:16 (1 menit 56 detik, 63 potongan) gaya avatar balok, dari 7 rekaman suara per tokoh.

```bash
npm install
export BROWSER_EXE=/opt/pw-browsers/chromium_headless_shell GL=swangle   # tanpa GPU
python3 tools/build_vo.py <folder rekaman>   # potong & susun rekaman -> public/audio/vo.wav + src/films/kesebelas/lines.json
python3 tools/sfx.py                         # musik sintesis + 74 klip rekaman CC0 (tools/sfx) -> public/audio/sfx.wav
node scripts/stills.mjs OrangKesebelasPreview 1.2,5.0 out/qa
node scripts/render-final.mjs --comp=OrangKesebelasFinal --out=out/orang-kesebelas.mp4 --vo=public/audio/vo.wav --offset=0 --sfx=public/audio/sfx.wav --seg=3
```

- `src/films/kesebelas/shots.tsx`: semua potongan. Waktunya memakai nama frasa dari `lines.json`, jadi ikut bergeser bila susunan suara berubah.
- `film.tsx`: caption dan bingkai galeri HP ("ZOOM 8x"). `props.tsx`: set & properti. `storyboard.tsx`: 18 panel storyboard (`StoryboardPreview`).
- Render paralel: jalankan 4 proses dengan `WORKER=0/4` sampai `3/4` dan `CONCURRENCY=1`; buat bundel sekali lalu isi `SERVE_URL` agar tidak berebut cache.
- `src/engine/kit.tsx`: set & properti detail yang bisa dipakai film lain. `tools/sfxlib.py`: campuran stereo, gema ruang, suasana.
- `ONLY=0,5,8` pada render-final merender segmen tertentu saja. `python3 tools/sfx.py --daftar` menampilkan semua bunyi beserta waktunya.
- Rekaman suara dan video tidak disimpan di repo.

## Versi 2 (naskah baru, 2 menit 22 detik, 80 potongan)

```bash
python3 tools/build_vo2.py <folder: rev.wav godok.wav mp.wav zeke3.wav yaya3.wav>   # -> public/audio/vo2.wav + src/films/kesebelas2/lines.json
python3 tools/sfx2.py                                                     # -> public/audio/sfx2.wav (perlu vo2.wav: efek mengalah di pita suara bicara)
node scripts/render-final.mjs --comp=OrangKesebelas2Final --out=out/orang-kesebelas-2.mp4 --vo=public/audio/vo2.wav --offset=0 --sfx=public/audio/sfx2.wav --seg=3
```

- Rekaman mono 24 kHz: `zeke3.wav` (Algenib) dan `yaya3.wav` (Kore) dari Google AI Studio; `rev.wav` (ElevenLabs) untuk Godok dan Mon; `mp.wav` untuk Pisang; `godok.wav` (rekaman pertama) hanya untuk dua kalimat yang menyebut Zeke. Titik potong, jeda yang dibuang, dan frasa yang dilambatkan ada di `build_vo2.py`; ganti bila rekamannya diulang.
- Latar: saat ada kata, efek, suasana, dan musik minimal ±17 dB di bawah suara (pita 250-5000 Hz); di jeda tidak lebih keras dari dialog.
- "Zeke" dibaca "ze-ke" (dua suku kata).
- `tools/selaras.py`: mencari awal tiap kata dari teks yang sudah diketahui (HMM kecil yang dilatih dari rekaman film ini), untuk waktu subtitle.
- `src/films/kesebelas2/film.tsx`: nama pembicara di atas subtitle. Pisang ditulis "???" sampai dia menyebut namanya.
- Pratinjau cepat: komposisi `OrangKesebelas2Preview` (540x960, 30 fps).
