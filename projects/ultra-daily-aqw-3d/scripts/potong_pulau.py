"""Memotong pulau batu melayang dari latar halaman Inn at the Edge of Time (sudah diperbesar 4x) lalu menyimpan semua latar sebagai JPG.
Pakai: python -I scripts/potong_pulau.py <folder latar 4x> <folder sementara> <public/aqw> [jadi]"""
import sys, os, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, label
B, TMP, OUT = sys.argv[1:4]; S = 4; TOP = 60
P = {"pulau1": [(322, 265), (338, 261), (376, 257), (400, 259), (411, 263), (405, 270), (396, 276), (385, 287), (372, 297), (360, 307), (352, 300), (344, 291), (338, 286), (328, 279)],
     "pulau2": [(659, 274), (675, 267), (700, 265.5), (714, 270), (708, 277), (703, 288), (690, 294), (681, 305), (676, 296), (668, 288), (663, 281)]}
im = Image.open(f"{B}/inn.png").convert("RGB")
for n, q in P.items():
    xs, ys = [a for a, _ in q], [b for _, b in q]; x0, y0, x1, y1 = int(min(xs)) - 4, int(min(ys)) - 4, int(max(xs)) + 5, int(max(ys)) + 5
    c = im.crop((x0 * S, (y0 + TOP) * S, x1 * S, (y1 + TOP) * S))
    if len(sys.argv) < 5: c.save(f"{TMP}/{n}.png"); continue
    g = Image.open(f"{TMP}/{n}_4x.png").convert("RGB"); k = g.width / (x1 - x0); m = Image.new("L", g.size); ImageDraw.Draw(m).polygon([((x - x0) * k, (y - y0) * k) for x, y in q], fill=255)
    al = np.clip((gaussian_filter(np.array(m) / 255.0, 4) - 0.45) / 0.45, 0, 1); a = np.array(g).astype(np.float32); a = 255 * (a / 255) ** 0.72 # batunya dicerahkan sedikit supaya terbaca
    hijau = (a[..., 1] > a[..., 0] * 1.12) & (a[..., 1] > a[..., 2] * 1.12); al = al * (1 - np.clip(gaussian_filter(hijau.astype(np.float32), 2) * 1.6, 0, 1))
    kotor = (a[..., 1] > a[..., 2] * 1.2) & (a[..., 1] > 55); al = al * (1 - np.clip(gaussian_filter(kotor.astype(np.float32), 3) * 2.5, 0, 1)); L, _ = label(al > 0.05); s = np.bincount(L.ravel()); s[0] = 0; al = al * (L == s.argmax()); a = np.maximum(a, np.array([27, 21, 38], np.float32))
    a[al < 0.02] = 0
    o = Image.fromarray(np.dstack([a, al * 255]).clip(0, 255).astype(np.uint8)).resize((g.width // 2, g.height // 2), Image.LANCZOS); o.crop(o.getbbox()).save(f"{OUT}/{n}.png", optimize=True)
if len(sys.argv) > 4:
    os.makedirs(OUT + "/peta", exist_ok=True)
    for f in sorted(os.listdir(B)): Image.open(f"{B}/{f}").convert("RGB").save(f"{OUT}/peta/{f[:-4]}.jpg", quality=90, subsampling=0, optimize=True); print(f)
