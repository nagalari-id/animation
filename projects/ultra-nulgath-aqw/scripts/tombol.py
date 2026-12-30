"""Logo skill asli (AQW Wiki, 83 piksel) -> tombol seragam 320 piksel bernomor: public/aqw/tombol/<kelas>_<1..5>.webp dan <kelas>_pasif.webp
Jalankan dari folder proyek: python scripts/tombol.py   (gambar mentah di aset/asli/ikon_<nama>.png)"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gambar as G
KELAS = {"shaman": ["Auto_Attack", "Skill34", "Skill68", "Skill46", "Skill69", "Passive_Skill"],
         "sc": ["Auto_Attack", "Skill171", "Skill172", "Skill173", "Skill174", "Passive_Skill"],
         "loo": ["LoOAANew", "LoO1", "LoO2", "LoO3", "LoO4", "LoOPassiveNew"],
         "ap": ["Auto_Attack", "Skill218", "Skill219", "Skill220", "Skill221", "Passive_Skill"],
         "lr": ["LRAA", "LRA1", "LRA2", "LRA3", "LRA4", "LRPassiveNew"],
         "ke": ["KEaa", "KE2", "KE3", "KE4", "KE5", "KEpassive"]}
W, H, R = 320, 296, 92
def topeng(w, h, r, k=4):
    m = Image.new("L", (w * k, h * k)); ImageDraw.Draw(m).rounded_rectangle([2 * k, 2 * k, (w - 2) * k - 1, (h - 2) * k - 1], r * k, fill=255); return m.resize((w, h), Image.LANCZOS)
def besarkan(n):
    a = Image.open(os.path.join(G.ASLI, f"ikon_{n}.png")).convert("RGBA"); q = np.array(a); al = q[..., 3] > 200; ys, xs = np.where(al)
    a = a.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); dasar = Image.new("RGBA", a.size, (14, 14, 16, 255)); dasar.alpha_composite(a)
    b = Image.fromarray(G.perbesar(np.array(dasar.convert("RGB")).astype(np.float32))); return b.resize((W + 8, H + 8), Image.LANCZOS).crop((4, 4, W + 4, H + 4))
def nomor(im, t):
    """angka di pojok kiri bawah seperti di game; sekaligus menutup angka bawaan sebagian gambar wiki"""
    w, h, r = 104, 104, 34; k = 4; b = Image.new("RGBA", (w * k, h * k)); d = ImageDraw.Draw(b); d.rounded_rectangle([0, 0, w * k - 1, h * k - 1], r * k, fill=(255, 255, 255, 255)); d.rounded_rectangle([7 * k, 7 * k, (w - 7) * k - 1, (h - 7) * k - 1], (r - 6) * k, fill=(18, 14, 24, 255))
    f = ImageFont.truetype(HURUF, 74 * k); x0, y0, x1, y1 = d.textbbox((0, 0), t, font=f); d.text(((w * k - x1 - x0) / 2, (h * k - y1 - y0) / 2), t, font=f, fill="white"); im.alpha_composite(b.resize((w, h), Image.LANCZOS), (0, im.height - h)); return im
def buat(n, t):
    o = Image.new("RGBA", (W + 24, H + 24)); a = besarkan(n).convert("RGBA"); a.putalpha(topeng(W, H, R))
    g = Image.new("RGBA", (W + 12, H + 12), (18, 14, 24, 255)); g.putalpha(topeng(W + 12, H + 12, R + 6)); o.alpha_composite(g, (6 + 0, 6)); o.alpha_composite(a, (12, 12)); return nomor(o, t) if t else o
if __name__ == "__main__":
    F = [os.path.join(r, x) for r, _, f in os.walk(os.path.join(G.AK, "public", "font")) for x in f if x.lower().endswith((".ttf", ".otf"))]; HURUF = next((f for f in F if "Bold" in f or "Black" in f), F[0] if F else "DejaVuSans-Bold.ttf"); print("huruf", HURUF)
    os.makedirs(os.path.join(G.PUB, "tombol"), exist_ok=True)
    for k, L in KELAS.items():
        for i, n in enumerate(L): buat(n, str(i + 1) if i < 5 else "").save(os.path.join(G.PUB, "tombol", f"{k}_{i + 1 if i < 5 else 'pasif'}.webp"), "WEBP", quality=93, method=6)
        print(k, flush=True)
