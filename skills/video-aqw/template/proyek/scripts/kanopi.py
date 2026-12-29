"""Baris tambahan di atas map luar ruangan (180 piksel pertama) diganti tajuk daun bergaris tinta. python scripts/kanopi.py <map> x,y   (x,y = piksel yang warna daunnya ditiru)"""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "aqw", "peta", sys.argv[1] + ".webp"); a = Image.open(f).convert("RGB"); W = a.width; x, y = [int(v) for v in sys.argv[2].split(",")]; c = np.median(np.asarray(a)[y - 6:y + 6, x - 6:x + 6].reshape(-1, 3), 0); r = np.random.default_rng(5)
L = Image.new("RGBA", (W * 2, 700), (0, 0, 0, 0)); d = ImageDraw.Draw(L); w = lambda k: tuple(int(v) for v in np.clip(c * k, 0, 255)) + (255,)
def daun(y0, s, k, tinta):
    P, X = [(-60, -60)], -60.0
    while X < 2 * W + 60:
        n = float(r.uniform(0.7, 1.3)) * s; yy = y0 + float(r.uniform(-0.25, 0.25)) * s; P += [(X + n * t, yy + 0.36 * n * math.sin(math.pi * t) ** 0.8) for t in np.linspace(0, 1, 14)]; X += n
    P += [(2 * W + 60, -60)]; d.polygon(P, fill=w(k)); d.line(P[1:-1], fill=tinta, width=6, joint="curve")
daun(392, 300, 1.0, (28, 34, 14, 255)); daun(262, 240, 0.8, w(0.52)); daun(120, 210, 0.62, w(0.4)); L = L.resize((W, 350), Image.LANCZOS); a.paste(L, (0, 0), L); a.save(f, "WEBP", quality=90, method=6); print("tajuk", sys.argv[1])
