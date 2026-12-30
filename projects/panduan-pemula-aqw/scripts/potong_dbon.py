"""Dragonblade of Nulgath (AQW Wiki) -> public/aqw/senjata/dbon.webp, tegak, ujung di atas. Pedangnya jauh lebih terang daripada latar malamnya, jadi dipisah dari kecerahan; lubang cincin emas tetap bolong."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from scipy.ndimage import label, binary_dilation, binary_fill_holes
from gambar import baca, gumpal, poli, tepi, pinggir, simpan, catat, lembar
im = baca("dbon")[..., :3]; mx = im.max(-1); S = 4
luar = poli([[[24, 90], [120, 60], [180, 60], [186, 100], [292, 150], [256, 122], [256, 50], [330, 8], [400, 14], [418, 54], [540, 62], [546, 98], [522, 114], [518, 150], [560, 160], [660, 186], [780, 200], [925, 345], [905, 362], [720, 402], [600, 356], [500, 322], [450, 330], [462, 378], [440, 384], [380, 330], [302, 320], [300, 350], [246, 332], [216, 266], [218, 196], [292, 182], [150, 156], [142, 200], [70, 160], [24, 104]]], im.shape)
m = (mx > 88) & luar; m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)) > 0; m = gumpal(m, 20000)
lub = binary_fill_holes(m) & ~m; L, n = label(lub)
latar = (im[..., 2] > im[..., 0] + 10) | ((im[..., 1] > im[..., 0]) & (im[..., 1] > im[..., 2] + 12))   # langit kebiruan atau rumput
for i in range(1, n + 1):
    k = L == i
    if not (k.sum() > 700 and latar[k].mean() > 0.5): m |= k   # mata, sela sisik, garis tinta = bagian pedang
m = binary_dilation(m, iterations=5) & luar; al = tepi(m); H, W = m.shape
(x0, y0), (x1, y1) = (34, 97), (908, 346); R = cv2.getRotationMatrix2D((0, 0), 90 + np.degrees(np.arctan2(y1 - y0, x1 - x0)), 1.0); q = R @ np.array([[0, 0, 1], [W, 0, 1], [0, H, 1], [W, H, 1]], float).T; R[:, 2] -= q.min(1); w, h = np.ceil(q.max(1) - q.min(1)).astype(int)
r = cv2.warpAffine(np.dstack([pinggir(im, al) * al[..., None], al]).astype(np.float32), R, (int(w), int(h)), flags=cv2.INTER_LINEAR); A = r[..., 3].clip(0, 1)
_, (X0, Y0, X1, Y1) = simpan("senjata/dbon", r[..., :3] / np.maximum(A, 1e-3)[..., None], A, 1.0, 1800); p = R @ np.array([215 * S, 143 * S, 1.0])
catat("senjata.json", "dbon", dict(px=round(float((p[0] - X0) / (X1 - X0)), 4), py=round(float(1 - (p[1] - Y0) / (Y1 - Y0)), 4), asp=round(float((X1 - X0) / (Y1 - Y0)), 4))); lembar("dbon", ["senjata/dbon"])
