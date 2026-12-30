"""Merapikan bagian tengah map yang tadinya tertutup boss (tebakan LaMa-nya berantakan): python scripts/rapi_map.py <icewing|halltantang|icearena|iceunder>
Dijalankan sekali sesudah gambar.py map. Ruangannya simetris dan bergaris datar, jadi bagian yang rusak disalin dari sisi seberang atau diteruskan dari kiri-kanannya. Koordinat = lukisan 959 x 644."""
import os, sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); n = sys.argv[1]; A = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); f = os.path.join(A, "public/aqw/peta", n + ".webp"); a = np.asarray(Image.open(f).convert("RGB")).astype(np.float32).copy()
R = lambda *v: [round(k * 3) for k in v]
def tempel(x, y, q, bulu=6):  # tempel dengan tepi lembut
    h, w = q.shape[:2]; m = np.zeros((h + 2, w + 2), np.float32); m[1:-1, 1:-1] = 1; d = np.clip(cv2.distanceTransform((m > 0).astype(np.uint8), cv2.DIST_L2, 3)[1:-1, 1:-1] / bulu, 0, 1)[..., None]; a[y:y + h, x:x + w] = a[y:y + h, x:x + w] * (1 - d) + q * d
def baris(x0, y0, x1, y1, L=None, K=None):  # tiap baris diisi dari warna di kiri dan kanannya
    x0, y0, x1, y1 = R(x0, y0, x1, y1); l = np.median(a[y0:y1, R(L[0])[0]:R(L[1])[0]] if L else a[y0:y1, x0 - 24:x0], 1); r = np.median(a[y0:y1, R(K[0])[0]:R(K[1])[0]] if K else a[y0:y1, x1:x1 + 24], 1); u = np.linspace(0, 1, x1 - x0)[None, :, None]; tempel(x0, y0, l[:, None] * (1 - u) + r[:, None] * u, 4)
def salin(x0, y0, x1, y1, X, cermin=False, bulu=9): x0, y0, x1, y1, X = R(x0, y0, x1, y1, X); q = a[y0:y1, x0:x1].copy(); tempel(X, y0, q[:, ::-1] if cermin else q, bulu)
def malam(x0, x1, y1):
    """langit hitam di atas tembok: malam kebiruan berbintang, sama dengan yang terlihat di jendelanya"""
    x0, x1, y1 = R(x0, x1, y1); u = np.linspace(0, 1, y1)[:, None, None]; g = np.random.default_rng(4); z = np.array((16, 17, 42)) * (1 - u) + np.array((58, 56, 104)) * u + np.zeros((1, x1 - x0, 1)); k = int(260 * (x1 - x0) / a.shape[1])
    for x, y, r, t in zip(g.integers(6, x1 - x0 - 6, k), g.integers(4, y1 - 20, k), g.uniform(1.2, 3.2, k), g.uniform(60, 190, k)): cv2.circle(z, (int(x), int(y)), int(round(r)), (t, t, min(255, t + 40)), -1, cv2.LINE_AA)
    a[:y1, x0:x1] = z
if n == "icewing":
    baris(346, 344, 664, 384, (334, 346), (668, 684)); baris(546, 382, 632, 418); baris(374, 474, 452, 506); baris(616, 280, 640, 300)
    salin(378, 262, 446, 350, 464, bulu=24); salin(378, 262, 446, 350, 546, bulu=24); baris(516, 332, 560, 350); baris(376, 378, 432, 390)
    malam(357, 717, 97)  # langit-langit hitam di atas teras
    a[R(520)[0]:, R(938)[0]:] = a[R(520)[0]:, R(932)[0]:R(938)[0]].mean(1, keepdims=True)
elif n == "halltantang":
    from gambar import perbesar
    h = np.asarray(Image.open(os.path.join(A, "aset/asli/hall1.png")).convert("RGB")).copy(); g = h[176:226, 420:548].copy(); m = ((g[..., 0] > 120) & (g[..., 1] < 70) & (g[..., 2] < 70)).astype(np.uint8); m = cv2.dilate(m, np.ones((3, 3), np.uint8)); g = cv2.inpaint(g[..., ::-1].copy(), m, 3, cv2.INPAINT_TELEA)[..., ::-1]  # tulisan nama di patung: hanya hurufnya yang dibuang
    p = np.asarray(Image.fromarray(np.asarray(perbesar(g.astype(np.float32))).clip(0, 255).astype(np.uint8)).resize((128 * 3, 50 * 3), Image.LANCZOS)).astype(np.float32); tempel(R(434)[0], R(249)[0], p[R(13)[0]:R(35)[0], R(14)[0]:R(114)[0]], 6)
    X = lambda c: int(1140 + .6 * c); Y = lambda c: int(630 + .6 * c); C = X(495)  # c = koordinat potongan 5x yang dilihat waktu memeriksa
    a[Y(645):Y(722), C:X(745)] = np.median(a[Y(645):Y(722), X(748):X(812)], 1)[:, None]; a[Y(503):Y(645), C:X(702)] = np.median(a[Y(503):Y(645), X(705):X(750)], 1)[:, None]
    M = np.zeros(a.shape[:2], np.float32); P = lambda q: np.array([[X(x) * 8, Y(y) * 8] for x, y in q], np.int32)
    def blok(q, c0, c1): m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [P(q)], 255, cv2.LINE_AA, 3); m = (m / 255.)[..., None]; ys = np.where(m.max(1) > 0)[0]; u = np.clip((np.arange(a.shape[0]) - ys[0]) / max(1, np.ptp(ys)), 0, 1)[:, None, None]; a[:] = a * (1 - m) + (np.array(c0) * (1 - u) + np.array(c1) * u) * m
    INK = (40, 30, 34); blok([[490, 333], [646, 333], [682, 349], [698, 511], [490, 511]], INK, INK); blok([[490, 338], [642, 338], [674, 352], [490, 352]], (150, 140, 142), (150, 140, 142)); blok([[490, 355], [676, 355], [691, 505], [490, 505]], (116, 106, 111), (84, 74, 80))
    b = a[Y(336):Y(722), C:X(832)][:, ::-1].copy(); w = b.shape[1]; tempel(C - w, Y(336), b, 3); a[Y(336):Y(722), C - 12:C + 12] = cv2.GaussianBlur(a[Y(336):Y(722), C - 30:C + 30], (0, 0), 3)[:, 18:42]
    z = a[Y(286):Y(338), X(740) - 90:X(740)].copy(); tempel(2 * C - X(740), Y(286), z[:, ::-1], 6)
    a[Y(508):Y(722), C - 45:C + 45] = np.median(a[Y(508):Y(722), C + 60:C + 150], 1)[:, None]  # sambungan cermin di tengah tangga
    for r0, r1 in ((826, 846), (922, 938)): a[r0:r1, C - 18:C + 16] = np.median(a[r0:r1, C + 18:C + 40], 1)[:, None]  # noda kecil di tengah alas patung
    a[827:846, C - 118:C] = a[827:846, C:C + 118][:, ::-1]  # garis tepi atas alas: sisi kiri disamakan dengan kanan
    a[R(520)[0]:, R(938)[0]:] = a[R(520)[0]:, R(932)[0]:R(938)[0]].mean(1, keepdims=True)
elif n == "icearena":
    for k in ((264, 436, 336, 476), (430, 388, 488, 422), (508, 400, 580, 440), (708, 462, 756, 500)): baris(*k)
    malam(0, 959, 80)
    a[R(520)[0]:, R(938)[0]:] = a[R(520)[0]:, R(932)[0]:R(938)[0]].mean(1, keepdims=True)
elif n == "iceunder":
    baris(356, 388, 380, 446); baris(366, 500, 602, 576); a = 255 * (a.clip(0, 255) / 255) ** 0.56 * np.array((0.92, 1.0, 1.16))  # ruangan bawah tanah aslinya hampir hitam: diangkat dan dibuat kebiruan supaya terbaca di HP
    w = cv2.GaussianBlur(a.max(2), (0, 0), 24); w = np.clip((w - 14) / 46, 0, 1); w = (w * w * (3 - 2 * w))[..., None]; a = a * w + np.array((11, 13, 25)) * (1 - w)  # tepi lingkaran cahaya dihaluskan
Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f, "WEBP", quality=92, method=6); print("rapi", n)
