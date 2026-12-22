# Orang Kesebelas

Film pendek 9:16 (±90 detik) gaya avatar balok. Tahap sekarang: storyboard, menunggu voiceover.

```bash
npm install
export BROWSER_EXE=/opt/pw-browsers/chromium_headless_shell GL=swangle   # tanpa GPU
node scripts/stills.mjs StoryboardPreview 0.5,1.5,2.5 out/sb             # panel n = detik n-0,5 (18 panel)
python3 scripts/storyboard-sheet.py out/sb <folder keluar>
```

`src/films/kesebelas/`: props.tsx = set & properti, storyboard.tsx = susunan tokoh dan kamera tiap panel.
