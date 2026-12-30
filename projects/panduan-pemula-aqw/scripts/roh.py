"""Tulisan merah FROST SPIRIT dari gambar wiki (monsternya memang tidak kelihatan di game): python -I scripts/roh.py -> public/aqw/roh.webp"""
import os, numpy as np, cv2
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); a = np.asarray(Image.open("aset/asli/roh.png").convert("RGB")).astype(int)
m = (a[..., 0] > 120) & (a[..., 1] < 70); y, x = np.where(m); y0, y1, x0, x1 = y.min() - 6, y.max() + 7, x.min() - 6, x.max() + 7; m = m[y0:y1, x0:x1].astype(np.uint8)
K = 4; M = cv2.resize(m * 255, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC) > 127; T = cv2.dilate(M.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))  # garis tepi hitam seperti di game
o = np.zeros((*M.shape, 4), np.uint8); o[..., :3] = np.where(M[..., None], (255, 24, 16), (20, 4, 6)); o[..., 3] = cv2.GaussianBlur(T * 255, (0, 0), 1.0); Image.fromarray(o).save("public/aqw/roh.webp", "WEBP", quality=95); print("roh", o.shape)
