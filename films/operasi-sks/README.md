# Operasi SKS: Belajar Bareng H-1 UAS

Film pendek 9:16 (±2:18) gaya avatar balok, 9 tokoh (Godok, Mon, Yaya, Arjune, Zeke, Cindy, Faw, Yin, Tobel).
Dibuat dengan skill `project-roblox`. Video & audio tidak disimpan di repo (ada di folder proyek).

```bash
npm install
# taruh vo.wav dan sfx.wav di public/audio/ (lihat tools/build_vo.py dan tools/sfx.py)
export BROWSER_EXE=/opt/pw-browsers/chromium_headless_shell GL=swangle   # tanpa GPU
npx remotion render OperasiSKSPreview out/preview.mp4
node scripts/render-final.mjs --comp=OperasiSKSFinal --out=out/final.mp4 --vo=public/audio/vo.wav --offset=0 --sfx=public/audio/sfx.wav
```

Kode film: `src/films/sks/` (cast.tsx = akting per tokoh, shots.tsx = 58 shot, props.tsx = set & properti).
