"""Chrono ShadowSlayer = potongan armor Chrono ShadowHunter (bentuknya sama) diwarnai seperti gambar wiki-nya: kain abu-abu tua, jam dan tabung hijau.
   python scripts/warna_slayer.py -> public/aqw/kelas/slayer_*.webp + baris "slayer" di src/film/kelas.json"""
import json, os, numpy as np, cv2
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
for n in ("badan", "lengan", "kaki"):
    a = np.array(Image.open(os.path.join(A, f"public/aqw/kelas/chrono_{n}.webp")).convert("RGBA")); h = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32); H, Sx, V = h[..., 0] * 2, h[..., 1], h[..., 2]
    biru = (H > 140) & (H < 215) & (Sx > 60); terang = np.clip((V - 118) / 40, 0, 1) * biru; kain = biru * (1 - terang)
    hj = h.copy(); hj[..., 0] = np.where(biru, 62, h[..., 0]); hj[..., 1] = np.minimum(hj[..., 1], 190); hj = cv2.cvtColor(hj.clip(0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32)
    ab = np.stack([V * .74 + 8, V * .70 + 7, V * .68 + 7], -1); c = a[..., :3].astype(np.float32); c = c * (1 - (terang + kain)[..., None]) + hj * terang[..., None] + ab * kain[..., None]
    Image.fromarray(np.dstack([c.clip(0, 255).astype(np.uint8), a[..., 3]])).save(os.path.join(A, f"public/aqw/kelas/slayer_{n}.webp"), quality=94, method=6)
f = os.path.join(A, "src/film/kelas.json"); k = json.load(open(f)); k["slayer"] = k["chrono"]; json.dump(k, open(f, "w"))
