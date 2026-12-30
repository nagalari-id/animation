"""Merapikan dinding di belakang Nulgath pada peta/unulgath.webp: bagian yang tertutup boss di kedua tangkapan layar dilukis ulang (gradasi dinding + lipatan kain batu), sisanya tetap gambar asli.
   python scripts/arena_nulgath.py   (sesudah gambar.py map unulgath)"""
import os, numpy as np, cv2
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); f = os.path.join(A, "public/aqw/peta/unulgath.webp"); AWAL = os.path.join(A, "tmp/unulgath_awal.webp"); K = 3; T = 60
a = np.array(Image.open(AWAL if os.path.exists(AWAL) else f).convert("RGB")).astype(np.float32); X0, X1, Y0, Y1 = 85, 282, 84, 329   # kotak dinding (koordinat 959 x 494)
s = np.s_[(Y0 + T) * K:(Y1 + T) * K]; med = lambda x0, x1: cv2.GaussianBlur(np.median(a[s][:, x0 * K:x1 * K], 1).reshape(-1, 1, 3), (1, 61), 12)
L, R = med(80, 85), med(284, 292); u = np.linspace(0, 1, (X1 - X0) * K)[None, :, None]; q = L * (1 - u) + R * u
v = np.linspace(0, 1, q.shape[0])[:, None, None]; jingga = np.array([146, 84, 36], np.float32); q = q * 0.45 + 0.55 * (np.array([58, 57, 56]) * (1 - np.clip(v * 1.5, 0, 1)) + jingga * np.clip(v * 1.5, 0, 1))
def lipat(P, w, terang, gelap):   # satu lipatan: garis pucat runcing dengan bayangan di sisi kanannya
    global q
    y = np.arange(q.shape[0]); x = np.interp(y, [(b - Y0) * K for _, b in P], [(c - X0) * K for c, _ in P]); d = np.arange(q.shape[1])[None] - x[:, None]; k = np.clip(1.25 - y / len(y), 0.25, 1)[:, None]
    m = np.clip(1 - np.abs(d) / (w * k * K), 0, 1)[..., None]; q = q * (1 - m * terang * k[..., None]) + np.array([150, 152, 156]) * m * terang * k[..., None]
    b = (np.clip(d / (4 * K), 0, 1) * np.clip(1 - d / (42 * K), 0, 1))[..., None]; q = q * (1 - gelap * b)
lipat([(150, 84), (156, 150), (172, 240), (186, 329)], 2.4, .75, .2); lipat([(231, 84), (236, 140), (250, 235), (266, 329)], 2.2, .7, .2); lipat([(97, 84), (99, 170), (103, 250), (112, 329)], 1.8, .55, .16)
q += np.random.default_rng(3).normal(0, 1.2, q.shape[:2])[..., None]; n, w = q.shape[:2]; ramp = np.minimum(np.clip(np.arange(n) / (34 * K), 0, 1)[:, None], np.minimum(np.clip(np.arange(w) / (7 * K), 0, 1), np.clip(np.arange(w)[::-1] / (16 * K), 0, 1))[None]); ramp = ramp * ramp * (3 - 2 * ramp)
for x0, y0, x1, y1 in ((222, 331, 262, 353),):   # retak sisa di anak tangga
    g = np.s_[(y0 + T) * K:(y1 + T) * K]; e = np.linspace(0, 1, (x1 - x0) * K)[None, :, None]; a[g][:, x0 * K:x1 * K] = a[g][:, x0 * K - 8:x0 * K].mean(1, keepdims=True) * (1 - e) + a[g][:, x1 * K:x1 * K + 8].mean(1, keepdims=True) * e
m = np.zeros(a.shape[:2], np.float32); m[s][:, X0 * K:X1 * K] = ramp; z = a.copy(); z[s][:, X0 * K:X1 * K] = q; m = m[..., None]
o = (a * (1 - m) + cv2.blur(z, (3, 3)) * m).clip(0, 255).astype(np.uint8)
for x0, y0, x1, y1 in ((196, 68, 242, 104), (262, 255, 286, 292)):   # noda gelap kecil: diisi dari sekelilingnya
    g = np.s_[(y0 + T) * K:(y1 + T) * K, x0 * K:x1 * K]; p = o[g].astype(np.float32); ref = cv2.medianBlur(o[g], 75).astype(np.float32); n = ((ref - p).mean(-1) > 13).astype(np.uint8); n = cv2.dilate(n, np.ones((13, 13))); o[g] = cv2.inpaint(o[g].copy(), n, 9, cv2.INPAINT_TELEA)
Image.fromarray(o).save(f, "WEBP", quality=92, method=6)
