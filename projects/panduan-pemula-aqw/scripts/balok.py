"""Langit-langit ruangan: baris tambahan di atas map (180 piksel pertama) diganti balok kayu gelap bergaris tinta. python scripts/balok.py <map> [warna r,g,b]"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "aqw", "peta", sys.argv[1] + ".webp"); a = Image.open(f).convert("RGB"); W = a.width; c = np.array([int(v) for v in (sys.argv[2] if len(sys.argv) > 2 else "92,66,46").split(",")]); r = np.random.default_rng(3)
b = Image.fromarray((c[None, None] * np.linspace(0.34, 0.86, 360)[:, None, None] * np.ones((1, W * 2, 1))).astype(np.uint8)); d = ImageDraw.Draw(b)
for y in (118, 236): d.line([(0, y), (2 * W, y)], fill=(24, 15, 12), width=7); d.line([(0, y + 9), (2 * W, y + 9)], fill=tuple(int(v * 0.95) for v in c), width=5)
for i in range(70): x, y = r.integers(0, 2 * W), int(r.choice([30, 60, 92, 150, 180, 210, 270, 300, 326]) + r.integers(-8, 8)); d.line([(x, y), (x + int(r.integers(120, 520)), y + int(r.integers(-3, 4)))], fill=tuple(int(v * 0.36) for v in c), width=3)
d.line([(0, 352), (2 * W, 352)], fill=(20, 12, 10), width=15); a.paste(b.resize((W, 180), Image.LANCZOS), (0, 0)); a.save(f, "WEBP", quality=90, method=6); print("balok", sys.argv[1])
