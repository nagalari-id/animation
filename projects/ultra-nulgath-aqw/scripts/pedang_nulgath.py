"""Overfiend Blade melayang (boss kedua di /ultranulgath) dari potongan senjata overfiend: ujung di bawah, muka tegak. Lima keadaan + kepingan.
   python scripts/pedang_nulgath.py  -> public/aqw/pedang/{utuh,marah,retak1,retak2}.webp, keping_NN.webp, pedang.json (letak kepingan)"""
import json, os, numpy as np, cv2
from PIL import Image
from scipy.spatial import cKDTree
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); D = os.path.join(A, "public/aqw/pedang"); os.makedirs(D, exist_ok=True)
im = Image.open(os.path.join(A, "public/aqw/senjata/overfiend.webp")).convert("RGBA").rotate(180); P = 70; W, H = im.width + 2 * P, im.height + 2 * P
k = Image.new("RGBA", (W, H)); k.paste(im, (P, P)); a = np.array(k).astype(np.float32); rgb, al = a[..., :3], a[..., 3] / 255; R = np.random.default_rng(11)
def simpan(n, c, al): Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8), "RGBA").save(os.path.join(D, n + ".webp"), quality=92, method=6)
def tumpuk(c, al, g, warna):   # cahaya di belakang pedang
    ao = al + g * (1 - al); return (c * al[..., None] + np.array(warna, np.float32) * (g * (1 - al))[..., None]) / np.maximum(ao, 1e-3)[..., None], ao
halo = lambda s, p: np.clip(cv2.GaussianBlur((al > .5).astype(np.float32), (0, 0), s) * p, 0, 1) * (1 - np.clip(np.abs(np.linspace(-1.08, 1.08, H)) - .93, 0, .15) / .15)[:, None]
c, o = tumpuk(rgb, al, halo(12, .55), (255, 96, 20)); simpan("utuh", c, o)
panas = np.clip((rgb[..., 0] - rgb[..., 2]) / 160, 0, 1)[..., None]; m = rgb * np.array([1.3, .56, .46]) + np.array([48, 2, 0]); m = m * (1 - panas) + np.array([255, 196, 84]) * panas; c, o = tumpuk(m, al, halo(24, 1.15), (255, 44, 10)); simpan("marah", c, o)
# retakan = batas sel Voronoi yang digoyang; kepingan memakai sel yang sama, jadi pecahnya persis di retakan
ys, xs = np.nonzero(al > .5); n = 26; t = np.linspace(P + 60, H - P - 60, n); pts = []
for i, y in enumerate(t):
    b = xs[np.abs(ys - y) < 6]; pts.append([b.min() + (b.max() - b.min()) * [.22, .74, .48][i % 3] + R.normal(0, 10), y + R.normal(0, 12)])
gx, gy = [cv2.GaussianBlur(R.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 14) * 420 + cv2.GaussianBlur(R.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 4) * 34 for _ in range(2)]
Y, X = np.mgrid[0:H, 0:W]; q = np.stack([X + gx, Y + gy], -1).reshape(-1, 2); d, id = cKDTree(np.array(pts) * [1.35, 1]).query(q * [1.35, 1], k=2); sel = id[:, 0].reshape(H, W); jr = (d[:, 1] - d[:, 0]).reshape(H, W)
bil = np.clip((np.arange(H) - P - 520) / 200, 0, 1)[:, None]
for nm, lb, ks in (("retak1", 7, .45), ("retak2", 12, 1.0)):
    if ks < 1: pilih = np.isin(sel, np.arange(n)[8::1]) & (cv2.GaussianBlur(R.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 60) * 200 > -.35)
    else: pilih = np.ones((H, W), bool)
    r = np.clip(1 - jr / lb, 0, 1) * pilih; inti = np.clip(1 - jr / (lb * .42), 0, 1) * pilih; gl = cv2.GaussianBlur(r.astype(np.float32), (0, 0), 9) * 1.5
    c = rgb * (1 - .75 * np.clip(r * 2, 0, 1)[..., None]); c = c + np.array([255, 74, 8]) * np.clip(gl, 0, 1)[..., None] * .8; c = c * (1 - inti[..., None]) + np.array([255, 232, 150]) * inti[..., None]; c, o = tumpuk(c, al, halo(16, .55 + .4 * ks), (255, 70, 14)); simpan(nm, c, o)
L = []
for i in range(n):
    m = ((sel == i) & (al > .3)).astype(np.uint8); nn, lb, st, ce = cv2.connectedComponentsWithStats(m)
    if nn < 2: continue
    j = 1 + st[1:, 4].argmax(); m = (lb == j).astype(np.float32); x, y, w, h, s = st[j]
    if s < 2500: continue
    b = 14; x0, y0, x1, y1 = max(0, x - b), max(0, y - b), min(W, x + w + b), min(H, y + h + b); e = np.clip(1 - jr / 13, 0, 1)[..., None]; c = rgb * (1 - e) + np.array([255, 150, 40]) * e; ma = cv2.GaussianBlur(m, (0, 0), 1) * al
    g = cv2.GaussianBlur(m, (0, 0), 6) * .7; ao = ma + g * (1 - ma); c = (c * ma[..., None] + np.array([255, 80, 14]) * (g * (1 - ma))[..., None]) / np.maximum(ao, 1e-3)[..., None]
    nama = f"keping_{len(L):02d}"; simpan(nama, c[y0:y1, x0:x1], ao[y0:y1, x0:x1]); L.append({"n": nama, "x": round((x0 + x1) / 2 / W - .5, 4), "y": round(1 - (y0 + y1) / 2 / H, 4), "w": round((x1 - x0) / W, 4), "h": round((y1 - y0) / H, 4)})
json.dump({"rasio": round(W / H, 4), "keping": L}, open(os.path.join(D, "pedang.json"), "w")); print(W, H, len(L), "keping")
