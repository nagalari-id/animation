"""Menambal bagian kecil map yang sudah jadi (tanpa mengulang prosesnya): python scripts/tambal.py <map> "x0,y0,x1,y1" "x,y x,y x,y ..."   koordinat = piksel di public/aqw/peta/<map>.webp"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from PIL import Image
from gambar import model
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "aqw", "peta", sys.argv[1] + ".webp"); C = np.asarray(Image.open(f).convert("RGB")).astype(np.float32).copy(); H, W = C.shape[:2]; ses = model("lama")
for a in sys.argv[2:]:
    p = [[float(v) for v in q.split(",")] for q in a.split()]; p = [[p[0][0], p[0][1]], [p[0][2], p[0][1]], [p[0][2], p[0][3]], [p[0][0], p[0][3]]] if len(p[0]) == 4 else p
    M = np.zeros((H, W), np.uint8); cv2.fillPoly(M, [np.array(p, np.int32)], 1); ys, xs = np.where(M); s = min(H, W, max(512, int(2.2 * max(xs.ptp() if hasattr(xs, "ptp") else np.ptp(xs), np.ptp(ys))))); cx, cy = (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2
    x0, y0 = int(np.clip(cx - s // 2, 0, W - s)), int(np.clip(cy - s // 2, 0, H - s)); q, m = C[y0:y0 + s, x0:x0 + s], M[y0:y0 + s, x0:x0 + s]
    k = (cv2.resize(m, (512, 512), interpolation=cv2.INTER_LINEAR) > 0).astype(np.float32); r = ses.run(None, {"image": (cv2.resize(q, (512, 512), interpolation=cv2.INTER_AREA).transpose(2, 0, 1)[None] / 255).astype(np.float32), "mask": k[None, None]})[0][0].transpose(1, 2, 0)
    r = cv2.resize((r if r.max() > 2 else r * 255).clip(0, 255), (s, s), interpolation=cv2.INTER_CUBIC); w = np.maximum(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 4), m)[..., None]; C[y0:y0 + s, x0:x0 + s] = q * (1 - w) + r * w
Image.fromarray(C.clip(0, 255).astype(np.uint8)).save(f, "WEBP", quality=90, method=6); print("ditambal", sys.argv[1])
