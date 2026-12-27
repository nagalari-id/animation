"""Mengosongkan singgasana Swordhaven di peta takhta: isi tiap baris diteruskan dari tepi kiri ke tepi kanan sosok yang berdiri di depannya.
Jalankan dari folder proyek: python scripts/singgasana.py   (asal: aset/besar/takhta_awal.webp, hasil: public/aqw/peta/takhta.webp)"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
im = Image.open("aset/besar/takhta_awal.webp").convert("RGB"); a = np.asarray(im).astype(np.float32).copy(); X0, Y0 = 1230, 480; asal = a.copy()
# (baris, kiri, kanan) pada potongan 2x; di antaranya ditarik lurus
def isi(K, w=5, ld=None):
    K = [(y / 2, l / 2, r / 2) for y, l, r in K]; ys = np.arange(int(K[0][0]), int(K[-1][0]) + 1); L = np.interp(ys, [k[0] for k in K], [k[1] for k in K]); R = np.interp(ys, [k[0] for k in K], [k[2] for k in K])
    kir = np.stack([asal[Y0 + y, X0 + int(l) - w:X0 + int(l)].mean(0) if ld is None else asal[Y0 + min(y, ld), X0 + int(l) - w:X0 + int(l)].mean(0) for y, l in zip(ys, L)]); kan = np.stack([asal[Y0 + y, X0 + int(r):X0 + int(r) + w].mean(0) for y, r in zip(ys, R)])
    if K[-1][0] < 361: kir, kan = gaussian_filter(kir, (6, 0)), gaussian_filter(kan, (6, 0))   # sandaran polos: tanpa garis-garis
    for i, (y, l, r) in enumerate(zip(ys, L, R)): n = int(r) - int(l); u = np.linspace(0, 1, n)[:, None]; c = kir[i] * (1 - u) + kan[i] * u; a[Y0 + y, X0 + int(l):X0 + int(r)] = c * (1 + (0.10 if y < 361 else 0) * np.sin(u * np.pi))
isi([(44, 366, 396), (132, 366, 396)], 6); isi([(130, 332, 540), (300, 332, 540)], 8)
isi([(286, 296, 480), (340, 280, 500), (440, 280, 520), (520, 250, 540), (560, 226, 560), (600, 216, 574), (716, 216, 574)], 8, ld=285)
isi([(717, 224, 580), (800, 222, 580), (870, 270, 606), (944, 252, 612), (1000, 210, 650), (1050, 205, 655), (1062, 205, 650), (1110, 170, 650), (1200, 150, 650)], 6)
Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save("public/aqw/peta/takhta.webp", "WEBP", quality=92, method=6)
