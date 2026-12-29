"""Sampul profil TikTok penuh NPC AQW:  python susun.py [tegak|panjang] [skala=2]  ->  aqw-funky/sampul-profil/out/
Tiap baris: (nama, x tengah, y telapak, tinggi, balik). Digambar dari belakang ke depan; baris belakang diselimuti kabut warna."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
A = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(A, "..", ".."); CARI = [os.path.join(A, "npc")] + [os.path.join(P, p, "public", "aqw") for p in ("balik-main-aqw", "farming-gold-aqw", "class-wajib-aqw", "ultra-darkon-aqw")]
def ambil(n):
    f = next(os.path.join(d, n + ".webp") for d in CARI if os.path.exists(os.path.join(d, n + ".webp"))); a = Image.open(f).convert("RGBA"); return a.crop(a.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
def baris(y, h, N, x0, x1): # N: "nama" | "nama<" (dibalik) | ("nama", dx, dy, skala)
    r = []
    for i, q in enumerate(N):
        if q is None: continue
        n, dx, dy, s = q if isinstance(q, tuple) else (q, 0, 0, 1); r.append((n.rstrip("<"), x0 + (x1 - x0) * i / max(1, len(N) - 1) + dx, y + dy, h * s, n.endswith("<")))
    return r
TEGAK = dict(W=1080, H=1920, peta=(540, 1290, 1.02), sinar=(560, 560), kabut=[(0.30, [("reddragon", 215, 335, 250, True), ("icydragon", 880, 300, 230, False)]),
    (0.26, baris(930, 660, ["udrakath"], 590, 590) + baris(1010, 690, ["nulgath", ("sepulchure", 0, 0, 0.98)], 190, 880)),
    (0.10, baris(1195, 560, ["noxus", "gravelyn", ("raja2", 0, 0, 1.08), "artix", ("galanoth", 0, 0, 1.03), ("udrago", 0, 10, 1.0)], 95, 985)),
    (0.05, baris(1405, 540, [("vayle", 30, 0, 1), "rayst", "warlic", "safiria", "rolith", ("victoria", -10, 0, 1), ("cl06_kimberly", -45, -10, 0.86)], 70, 1010)),
    (0.0, baris(1625, 540, [("robina", 0, 0, 0.98)], 975, 975) + baris(1625, 540, ["trissa", "yulgar", "nythera", ("cysero1", 0, 0, 1.12), "beleen", "reens"], 95, 800)),
    (0.0, baris(1835, 500, [("neveya", 0, 0, 1), ("aria", 0, 0, 1), ("valencia", 0, 0, 1.0)], 110, 985)),
    (0.0, baris(1885, 280, ["zorbak", ("twilly1", 0, 0, 1.06), "twig", ("swindlebilk", 0, 0, 1.0), ("twilly_pet", 0, 0, 1.06)], 275, 850))])
PANJANG = dict(W=3000, H=1000, peta=(1500, 905, 1.0), sinar=(1500, 300), tanah=(0.70, 0.90), kabut=[(0.30, [("reddragon", 560, 285, 235, True), ("icydragon", 2520, 265, 205, False)]),
    (0.26, baris(850, 800, ["nulgath", ("udage", 40, 0, 0.98), ("udrakath", 0, -60, 0.95), ("undeadlegend", -95, 0, 1), "sepulchure"], 230, 2730)),
    (0.10, baris(925, 670, ["noxus", ("cl01_escherion", 0, 0, 1.03), "gravelyn", ("engineer", 0, 0, 1.0), ("raja2", 0, 0, 1.05), "udrago", "artix", "galanoth", None, ("cl02_xiang", 0, -10, 1.04), "ragnar", None, "gramiel"], 236, 2780)),
    (0.04, baris(1000, 600, [("robina", 2520, 0, 1)], 146, 146) + baris(1000, 600, ["vayle", "rayst", "warlic", "safiria", "rolith", "victoria", "trissa", "yulgar", "nythera", ("cysero1", 0, 0, 1.12), "beleen", "reens"], 146, 2456) + baris(1000, 600, [("cl06_kimberly", 0, -20, 0.86)], 2865, 2865)),
    (0.0, [("neveya", 455, 1080, 510, False), ("aria", 1505, 1080, 500, False), ("valencia", 2350, 1080, 510, False)]),
    (0.0, baris(985, 265, ["frogzard", "zorbak", ("tanuki", 0, 0, 1.12), "twilly1", ("twig", 40, 0, 1), "swindlebilk", ("twilly_pet", -40, 0, 1), "makai"], 230, 2740))])
KABUT = np.array([128, 48, 168], np.float32)
def latar(c, s):
    W, H = c["W"] * s, c["H"] * s; y = np.linspace(0, 1, H)[:, None]; T = [0, .16, .32, .5, 1]; C = np.array([[70, 24, 150], [168, 48, 208], [255, 104, 168], [255, 196, 104], [255, 214, 130]], np.float32); g = np.stack([np.interp(y[:, 0], T, C[:, k]) for k in range(3)], -1)[:, None].repeat(W, 1)
    cx, cy, z = c["peta"]; sx, sy = c["sinar"]; X, Y = np.meshgrid(np.arange(W) - sx * s, np.arange(H) - sy * s); th = np.arctan2(Y, X); r = np.hypot(X, Y) / (900 * s); sinar = np.clip(np.sin(th * 13 + 0.4) * 4 + 0.5, 0, 1) * np.clip(1.25 - r, 0, 1); g = g + (np.array([255, 236, 170]) - g) * (0.34 * sinar + 0.75 * np.exp(-(r * 1.7) ** 2)).clip(0, 1)[..., None]
    m = Image.open(os.path.join(P, "balik-main-aqw", "public", "aqw", "peta", "nostalgia.webp")).convert("RGB"); w = int(max(c["W"] * z, c["H"] * 0.62 * m.width / m.height) * s); m = m.resize((w, int(w * m.height / m.width)), Image.LANCZOS); a = np.array(m, np.float32); by = a.shape[0]
    langit = (a[..., 2] > a[..., 0] + 18) & (a[..., 2] > 110); awan = (a.min(-1) > 225) | ((a[..., 0] > 215) & (a[..., 1] > 215) & (a[..., 2] > 90)); xx = np.arange(a.shape[1])[None] / a.shape[1]; langit |= (xx < 0.125) & (np.arange(by)[:, None] < by * 0.3) & (a[..., 1] > a[..., 0] - 4) & (a[..., 1] > a[..., 2] - 30); mk = 1 - np.array(Image.fromarray(((langit | awan) & (np.arange(by)[:, None] < by * 0.36)).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5 * s)), np.float32) / 255
    mk = mk * np.clip((np.arange(by)[:, None] / by - 0.03) / 0.09, 0, 1); a = a * np.array([1.06, 0.88, 0.92]) + np.array([26, 4, 26]); y0 = int(cy * s - by * 0.42); x0 = int(cx * s - w / 2); f = Image.fromarray(np.dstack([a.clip(0, 255), mk * 255]).astype(np.uint8)); o = Image.fromarray(g.clip(0, 255).astype(np.uint8)).convert("RGBA"); q = Image.new("RGBA", o.size); q.paste(f, (x0, y0)); o.alpha_composite(q)
    if y0 + by < H: d = np.array(o); d[y0 + by - 2:] = d[y0 + by - 3][None]; o = Image.fromarray(d)
    if "tanah" in c: u, v = c["tanah"]; k = np.clip((np.arange(H) / H - u) / (v - u), 0, 1)[:, None, None]; d = np.array(o, np.float32); d[..., :3] += (np.array([66, 40, 78]) - d[..., :3]) * k; o = Image.fromarray(d.astype(np.uint8))
    return o
def tempel(o, n, x, y, h, balik, k, s):
    a = ambil(n); z = h * s / a.height; a = a.resize((max(1, int(a.width * z)), int(h * s)), Image.LANCZOS); a = a.transpose(Image.FLIP_LEFT_RIGHT) if balik else a; b = 40 * s; q = Image.new("RGBA", (a.width + 2 * b, a.height + 2 * b)); q.paste(a, (b, b)); al = q.getchannel("A"); X, Y = int(x * s - q.width / 2), int(y * s - h * s - b)
    def lapis(m, w, kuat): c = Image.new("RGBA", q.size, w + (0,)); c.putalpha(m.point(lambda v: int(min(255, v * kuat)))); kv = Image.new("RGBA", o.size); kv.paste(c, (X, Y)); o.alpha_composite(kv)
    lapis(al.filter(ImageFilter.GaussianBlur(14 * s)), (30, 6, 50), 0.75); lapis(al.filter(ImageFilter.MaxFilter(2 * s + 1)).filter(ImageFilter.GaussianBlur(2.2 * s)), (255, 214, 160), 0.8)
    if k: d = np.array(q, np.float32); d[..., :3] += (KABUT - d[..., :3]) * k; q = Image.fromarray(d.clip(0, 255).astype(np.uint8))
    kv = Image.new("RGBA", o.size); kv.paste(q, (X, Y)); o.alpha_composite(kv)
if __name__ == "__main__":
    j = sys.argv[1] if len(sys.argv) > 1 else "tegak"; s = int(sys.argv[2]) if len(sys.argv) > 2 else 2; c = {"tegak": TEGAK, "panjang": PANJANG}[j]; o = latar(c, s)
    for k, B in c["kabut"]:
        for n, x, y, h, b in B: tempel(o, n, x, y, h, b, k, s)
    os.makedirs(os.path.join(A, "out"), exist_ok=True); f = os.path.join(A, "out", f"{j}_{s}x.png"); o.convert("RGB").save(f); print(f, o.size)
