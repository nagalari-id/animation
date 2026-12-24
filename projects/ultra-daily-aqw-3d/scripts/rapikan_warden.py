"""Melukis ulang bulu sayap atas Warden yang terpotong label nama di screenshot, dan membuang sisa latar. Koordinat = potongan (340,0) skala 2x."""
import sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import binary_fill_holes, label
P = "public/aqw/warden.png"; a = np.array(Image.open(P).convert("RGBA")); H, W = a.shape[:2]; S = 4
T = lambda L: [((x / 2 + 340) * S, y / 2 * S) for x, y in L]
def mask(L): m = Image.new("L", (W * S, H * S)); ImageDraw.Draw(m).polygon(T(L), fill=255); return np.array(m.resize((W, H), Image.LANCZOS))
# 1) buang sisa latar: blok gelap di kiri pangkal sayap, serpihan putih di dekat potongan, gumpalan hitam di ujung bulu
for L in ([(100, 585), (146, 585), (160, 635), (200, 720), (222, 762), (205, 792), (150, 778), (100, 778)], [(440, 155), (520, 150), (500, 178), (452, 222), (440, 235)], [(872, 230), (935, 230), (935, 300), (890, 292), (905, 262)]):
    a[..., 3] = np.minimum(a[..., 3], 255 - mask(L))
# 2) bulu baru di belakang bulu yang ada
lay = Image.new("RGBA", (W * S, H * S)); d = ImageDraw.Draw(lay)
def bulu(luar, dalam, c1="#292929", c2="#3b3b3b"):
    d.polygon(T(luar), fill=c1); d.polygon(T(dalam), fill=c2); d.line(T(luar + [luar[0]]), fill="#0c0c0c", width=int(1.6 * S), joint="curve")
bulu([(225, 360), (262, 290), (292, 232), (322, 160), (362, 92), (412, 28), (404, 88), (390, 150), (372, 206), (350, 262), (322, 330), (290, 372)], [(300, 300), (318, 240), (346, 172), (404, 60), (394, 128), (370, 200), (346, 258), (316, 330)])
bulu([(318, 340), (345, 275), (378, 218), (424, 158), (478, 104), (548, 52), (528, 110), (494, 162), (458, 208), (424, 252), (392, 310), (350, 352)], [(372, 292), (392, 238), (434, 180), (532, 82), (506, 136), (452, 204), (404, 284)])
bulu([(392, 312), (420, 258), (452, 214), (486, 184), (470, 232), (440, 288)], [(420, 286), (440, 244), (474, 200), (456, 244)])
lay = np.array(lay.resize((W, H), Image.LANCZOS)).astype(float); A = a.astype(float); al, bl = A[..., 3:] / 255, lay[..., 3:] / 255; o = al + bl * (1 - al)
A[..., :3] = np.where(o > 0, (A[..., :3] * al + lay[..., :3] * bl * (1 - al)) / np.maximum(o, 1e-6), 0); A[..., 3:] = o * 255; a = A.round().astype(np.uint8)
# 3) lubang kecil di dalam gambar (gigi) ditutup dengan warna sekitarnya
s = a[..., 3] > 140; L, n = label(binary_fill_holes(s) & ~s); h = np.zeros((H, W), np.uint8)
for i in range(1, n + 1):
    if (L == i).sum() < 420: h[L == i] = 1
h = cv2.dilate(h, np.ones((3, 3), np.uint8)); a[..., :3] = cv2.inpaint(a[..., :3].copy(), h, 4, cv2.INPAINT_TELEA); a[..., 3][h > 0] = 255
Image.fromarray(a).save(P, optimize=True)
