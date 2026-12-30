"""Gambar boss utuh dengan latarnya -> kartu di public/aqw/kartu/, dan membersihkan nama merah di atas boss (LaMa). Jalankan: python scripts/kartu.py [nama ...]"""
import os, sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gambar as g
# nama: (potongan x0,y0,x1,y1: SELURUH badan, senjata, dan sayap harus masuk; kotak tulisan merah; kotak yang dibuang penuh)
K = dict(dage=([0, 44, 854, 556], [], []), drakath=([0, 30, 716, 518], [], []), speaker=([0, 0, 1014, 587], [], [[386, 18, 504, 56], [388, 62, 536, 82]]), drago=([0, 34, 332, 548], [], []),
         darkon=([20, 55, 519, 519], [], []), gramiel=([0, 0, 432, 564], [[120, 14, 380, 48]], []), nulgath=([0, 0, 331, 544], [[95, 58, 331, 92]], []))
def bersih(n):
    a = np.array(Image.open(os.path.join(g.ASLI, n + ".png")).convert("RGB")).astype(np.float32); H, W = a.shape[:2]; m = np.zeros((H, W), np.uint8); r = (a[..., 0] > 95) & (a[..., 1] < 70) & (a[..., 2] < 70) & (a[..., 0] > 1.8 * np.maximum(a[..., 1], a[..., 2]))
    for x0, y0, x1, y1 in K[n][1]: m[y0:y1, x0:x1] |= cv2.dilate(r[y0:y1, x0:x1].astype(np.uint8), np.ones((5, 5), np.uint8))
    for x0, y0, x1, y1 in K[n][2]: m[y0:y1, x0:x1] = 1
    if not m.any(): return a
    ys, xs = np.where(m); s = min(max(xs.max() - xs.min(), ys.max() - ys.min()) + 90, H, W); x0 = int(np.clip((xs.min() + xs.max()) // 2 - s // 2, 0, W - s)); y0 = int(np.clip((ys.min() + ys.max()) // 2 - s // 2, 0, H - s)); q = cv2.resize(a[y0:y0 + s, x0:x0 + s], (512, 512), interpolation=cv2.INTER_CUBIC); k = (cv2.resize(m[y0:y0 + s, x0:x0 + s], (512, 512), interpolation=cv2.INTER_LINEAR) > 0).astype(np.float32)
    o = g.model("lama").run(None, {"image": (q.transpose(2, 0, 1)[None] / 255).clip(0, 1).astype(np.float32), "mask": k[None, None]})[0][0].transpose(1, 2, 0); o = cv2.resize((o if o.max() > 2 else o * 255).clip(0, 255), (s, s), interpolation=cv2.INTER_AREA); z = m[y0:y0 + s, x0:x0 + s, None]; a[y0:y0 + s, x0:x0 + s] = np.where(z > 0, o, a[y0:y0 + s, x0:x0 + s]); return a
if __name__ == "__main__":
    os.makedirs(os.path.join(g.PUB, "kartu"), exist_ok=True)
    for n in sys.argv[1:] or K:
        x0, y0, x1, y1 = K[n][0]; b = os.path.join(g.BESAR, n + ".png"); B = K[n][1] + K[n][2]
        if not os.path.exists(b): g.besar(n)
        o = np.array(Image.open(b).convert("RGB"))
        if B: # hanya bagian yang dibersihkan yang diperbesar lagi
            a = bersih(n); H, W = a.shape[:2]; X0, Y0, X1, Y1 = max(0, min(q[0] for q in B) - 8), max(0, min(q[1] for q in B) - 8), min(W, max(q[2] for q in B) + 8), min(H, max(q[3] for q in B) + 8); o[Y0 * 4:Y1 * 4, X0 * 4:X1 * 4] = g.perbesar(a[Y0:Y1, X0:X1])
        o = Image.fromarray(o[y0 * 4:y1 * 4, x0 * 4:x1 * 4]); o.thumbnail((1500, 1500), Image.LANCZOS)
        o.save(os.path.join(g.PUB, "kartu", n + ".webp"), "WEBP", quality=90, method=6); print(n, "kartu jadi", o.size, flush=True)
