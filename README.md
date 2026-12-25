# animation

Kode animasi dari project **Animasi**. Video hasil render tidak disimpan di sini.

## Isi

- `skills/project-roblox/` — skill pembuat video cerita avatar balok 9:16 (Remotion + React Three Fiber).
  - `SKILL.md` — petunjuk skill.
  - `references/` — gaya visual, cara membangun film, QA.
  - `new-project.mjs` — membuat project film baru dari template.
  - `template/` — project Remotion: engine avatar (`src/engine/`), contoh film (`src/films/`), skrip render dan transkripsi VO (`scripts/`).

- `skills/video-aqw/` — skill pembuat video AQW (AdventureQuest Worlds) 9:16 untuk channel AQW Funky: stickman 3D dengan gambar asli AQW, subtitle per kata, musik + efek, thumbnail.
  - `SKILL.md` — petunjuk skill; `references/` — naskah + TTS, gambar wiki, adegan, suara, render.
  - `scripts/buat_proyek.py` — membuat project film baru.
  - `template/` — mesin film, film pembuka 3 adegan (`awal/`), dan film Ultra Daily lengkap (`contoh/`).
- `projects/ultra-daily-aqw-3d/` — project asli video Ultra Daily.
- `projects/aqw-funky/` — logo channel AQW Funky dan thumbnail.

Gambar AQW milik Artix Entertainment, dipakai untuk konten penggemar. VO dan lagu tidak disimpan di repo.

## Menjalankan template (project-roblox)

```bash
cd skills/project-roblox/template
npm install
npx remotion studio
```

Render final memakai `scripts/render-final.mjs`. Transkripsi VO memakai `scripts/transcribe.py` (sherpa-onnx).

## Mengemas ulang skill

```bash
cd skills && zip -r <nama>.zip <nama>   # project-roblox atau video-aqw
```

Lalu unggah zip di Settings > Capabilities > Skills.
