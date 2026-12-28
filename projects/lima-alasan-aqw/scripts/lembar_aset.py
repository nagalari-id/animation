"""Lembar gambar mentah wiki untuk dilihat: python scripts/lembar_aset.py hasil.jpg [potong_bawah] nama ..."""
import sys
from PIL import Image, ImageDraw, ImageFont
hasil, pot, nama = sys.argv[1], float(sys.argv[2]), sys.argv[3:]
W, H, K = 300, 330, 5; B = (len(nama) + K - 1) // K
L = Image.new("RGB", (W * K, H * B), (24, 26, 44)); d = ImageDraw.Draw(L); F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
for i, n in enumerate(nama):
    n, _, j = n.partition("="); a = Image.open(f"aset/asli/{n}.png").convert("RGBA"); a = a.crop((0, 0, a.width, int(a.height * (1 - pot))))
    a.thumbnail((W - 16, H - 44)); x, y = i % K * W, i // K * H; L.paste(a, (x + (W - a.width) // 2, y + 6), a); d.text((x + W / 2, y + H - 18), (j or n).replace("_", " "), font=F, fill=(255, 214, 90), anchor="mm")
L.save(hasil, quality=90)
