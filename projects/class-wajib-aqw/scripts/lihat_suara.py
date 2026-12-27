"""Gambar suara VO dengan garis di awal tiap kata, untuk memeriksa dan membetulkan waktu kata dengan mata.
  python scripts/lihat_suara.py out/suara.png 0-6 6-12 12-18            potongan detik (paling enak 6 detik per baris, 8 baris per gambar)
  python scripts/lihat_suara.py out/suara.png 0-6 --hasil               VO yang sudah diatur temponya (voice.wav + words.json)
Bawaan: vo_asli.wav + words_asli.json, ditimpa voice/betul.json {"kata#n": detik}. Cara membaca: s/c/j = kabut terang di atas, vokal = garis bertumpuk di bawah,
napas/kaget/tawa = kabut redup merata tanpa garis; kata tidak pernah mulai di dalam napas. Pengenal suara cenderung 0,1-0,25 detik terlalu awal, dan kata sesudah angka ("ribu", "juta") paling sering meleset."""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.signal import spectrogram
V = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "voice"); hasil = "--hasil" in sys.argv; A = [a for a in sys.argv[1:] if a != "--hasil"]; SR = 24000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(V, "voice.wav" if hasil else "vo_asli.wav"), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout; x = np.frombuffer(raw, np.int16) / 32768
w = json.load(open(os.path.join(V, "words.json" if hasil else "words_asli.json"), encoding="utf-8")); p = os.path.join(V, "betul.json"); c = {}
b = json.load(open(p, encoding="utf-8")) if os.path.exists(p) and not hasil else {}
for k in w: n = re.sub(r"[^a-z0-9]", "", k["w"].lower()); c[n] = c.get(n, 0) + 1; k["n"] = f"{n}#{c[n]}"; k["s"] = b.get(k["n"], k["s"])
L, T, G = 1500, 230, []
for r in A[1:]:
    a, z = map(float, r.split("-")); s = x[int(a * SR):int(z * SR)]; S = spectrogram(s, SR, nperseg=512, noverlap=440)[2]; D = np.clip((10 * np.log10(S + 1e-12) + 105) / 65, 0, 1)[:170][::-1]
    g = Image.new("RGB", (L, T + 45)); g.paste(Image.fromarray((D * 255).astype(np.uint8)).resize((L, T)).convert("RGB"), (0, 0)); d = ImageDraw.Draw(g); X = lambda t: (t - a) / (z - a) * L
    for t in np.arange(np.ceil(a * 5) / 5, z, .2): d.line([(X(t), T - 4), (X(t), T + 4)], fill=(255, 200, 0)); d.text((X(t) - 14, T + 6), f"{t:.1f}", fill=(255, 200, 0))
    for i, k in enumerate(w):
        if a <= k["s"] < z: d.line([(X(k["s"]), 0), (X(k["s"]), T)], fill=(80, 200, 255)); d.text((X(k["s"]) + 2, T + 20 + 12 * (i % 2)), k["n"], fill=(80, 200, 255))
    G.append(g)
o = Image.new("RGB", (L, (T + 45) * len(G)))
for i, g in enumerate(G): o.paste(g, (0, (T + 45) * i))
o.save(A[0]); print(A[0])
