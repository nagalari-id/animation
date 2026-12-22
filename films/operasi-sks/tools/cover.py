# Sampul 9:16: render 3D (komposisi OperasiSKSCoverFinal) + judul besar.
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out = sys.argv[1], sys.argv[2]
F = "public/fonts/jakarta-800.ttf"
im = Image.open(src).convert("RGB").resize((1080, 1920))
W, H = im.size
# gelapkan bagian atas agar judul terbaca
grad = Image.new("L", (1, H))
for y in range(H):
    grad.putpixel((0, y), int(200 * max(0, 1 - y / 760) ** 1.3))
im = Image.composite(Image.new("RGB", (W, H), (8, 6, 20)), im, grad.resize((W, H)))
d = ImageDraw.Draw(im)
def fit(text, maxw, size):
    while True:
        f = ImageFont.truetype(F, size)
        if d.textlength(text, font=f) <= maxw or size < 40: return f
        size -= 4
def line(text, y, size, fill, stroke, sw, maxw=1000):
    f = fit(text, maxw, size)
    w = d.textlength(text, font=f)
    x = (W - w) / 2
    # bayangan
    sh = Image.new("L", (W, H), 0); ImageDraw.Draw(sh).text((x + 10, y + 14), text, font=f, fill=200, stroke_width=sw, stroke_fill=200)
    im.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(8)))
    ImageDraw.Draw(im).text((x, y), text, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke)
    bb = d.textbbox((x, y), text, font=f, stroke_width=sw)
    return bb[3]
y = 110
y = line("SISTEM KEBUT", y, 150, "#ffffff", "#140c02", 12) + 6
y = line("SEMALAM!", y, 230, "#ffd21f", "#140c02", 16) + 26
# pil "H-1 UAS"
f = ImageFont.truetype(F, 64); t = "H-1 UAS"; tw = d.textlength(t, font=f)
x0 = (W - tw) / 2 - 34; x1 = (W + tw) / 2 + 34
d = ImageDraw.Draw(im)
d.rounded_rectangle([x0, y, x1, y + 96], radius=48, fill="#e0262b", outline="#140c02", width=6)
d.text(((W - tw) / 2, y + 10), t, font=f, fill="#ffffff")
im.save(out, quality=93)
print("ok", out)
