# animation

Kode animasi dari project **Animasi**. Video hasil render tidak disimpan di sini.

## Isi

- `skills/project-roblox/` — skill pembuat video cerita avatar balok 9:16 (Remotion + React Three Fiber).
  - `SKILL.md` — petunjuk skill.
  - `references/` — gaya visual, cara membangun film, QA.
  - `new-project.mjs` — membuat project film baru dari template.
  - `template/` — project Remotion: engine avatar (`src/engine/`), contoh film (`src/films/`), skrip render dan transkripsi VO (`scripts/`).

## Menjalankan template

```bash
cd skills/project-roblox/template
npm install
npx remotion studio
```

Render final memakai `scripts/render-final.mjs`. Transkripsi VO memakai `scripts/transcribe.py` (sherpa-onnx).

## Mengemas ulang skill

```bash
cd skills && zip -r project-roblox.zip project-roblox
```

Lalu unggah zip di Settings > Capabilities > Skills.
