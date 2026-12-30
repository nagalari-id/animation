"""Membersihkan noda kecil di map yang sudah jadi: python scripts/noda.py <map> x0,y0,x1,y1 ...  (koordinat 959 x 494). Isi kotak ditebak dari sekelilingnya."""
import os, sys, numpy as np, cv2
from PIL import Image
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public/aqw/peta", sys.argv[1] + ".webp"); a = np.array(Image.open(f).convert("RGB")); K, T = 3, 60
for b in sys.argv[2:]:
    x0, y0, x1, y1 = [int(v) for v in b.split(",")]; p = 24; Y0, Y1, X0, X1 = max(0, (y0 + T) * K - p), (y1 + T) * K + p, max(0, x0 * K - p), min(a.shape[1], x1 * K + p); g = a[Y0:Y1, X0:X1].copy(); m = np.zeros(g.shape[:2], np.uint8); m[p:-p, min(p, x0 * K):g.shape[1] - p if X1 < a.shape[1] else None] = 255
    a[Y0:Y1, X0:X1] = cv2.inpaint(g, m, 12, cv2.INPAINT_TELEA)
Image.fromarray(a).save(f, "WEBP", quality=93, method=6)
