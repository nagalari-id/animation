"""Gambar boss utuh dengan latarnya -> kartu 3:4 di public/aqw/kartu/, dan membersihkan nama merah di atas boss (LaMa). Jalankan: python scripts/kartu.py [nama ...]"""
import os, sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gambar as g
# nama: (potongan x0,y0,x1,y1 = 3:4, mulai di bawah nama merah kalau bisa; kotak tulisan merah; kotak yang dibuang penuh)
K = dict(dage=([430, 44, 814, 556], [], []), drakath=([8, 30, 374, 518], [], []), speaker=([240, 0, 680, 587], [], [[386, 18, 504, 56], [388, 62, 536, 82]]), drago=([0, 44, 332, 487], [], []),
         darkon=([171, 55, 519, 519], [], []), gramiel=([9, 0, 432, 564], [[120, 14, 380, 48]], []), nulgath=([0, 60, 331, 501], [[95, 58, 331, 92]], []))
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
        x0, y0, x1, y1 = K[n][0]; b = os.path.join(g.BESAR, n + ".png")
        if not (K[n][1] or K[n][2]) and os.path.exists(b): o = Image.open(b).convert("RGB").crop((x0 * 4, y0 * 4, x1 * 4, y1 * 4)) # tidak ada yang perlu dibersihkan: pakai hasil perbesaran yang sudah ada
        else: a = bersih(n); Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(os.path.join(g.ASLI, n + "_bersih.png")); o = Image.fromarray(g.perbesar(a[y0:y1, x0:x1]))
        o = o.resize((900, 1200), Image.LANCZOS); o.save(os.path.join(g.PUB, "kartu", n + ".webp"), "WEBP", quality=90, method=6); print(n, "kartu jadi", flush=True)
