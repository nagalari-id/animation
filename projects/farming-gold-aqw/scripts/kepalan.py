"""Memberi kepalan tangan pada lengan armor Warrior (hero): jari di gambar wiki terpotong bergerigi.
python scripts/kepalan.py   -> public/aqw/kelas/warrior_lengan.webp + ukuran kotaknya di src/film/kelas.json. Sumber: aset/asli/warrior_lengan.webp (salinan sebelum diubah)."""
import json, os, shutil
from PIL import Image, ImageDraw
A, P = "aset/asli/warrior_lengan.webp", "public/aqw/kelas/warrior_lengan.webp"
if not os.path.exists(A):
    if Image.open(P).height != 669: raise SystemExit("lengan sudah berkepalan, tidak perlu diubah lagi")
    shutil.copy(P, A)
K, TINTA, KULIT, BAYANG = 4, (29, 16, 24, 255), (250, 226, 205, 255), (224, 184, 160, 255)
im = Image.open(A).convert("RGBA"); w, h0 = im.size; h = h0 + 36
buang = Image.new("L", (w * K, h0 * K), 0); s = lambda q: [(x * K, y * K) for x, y in q]
ImageDraw.Draw(buang).polygon(s([(199, 530), (222, 575), (222, h0), (60, h0), (60, 622), (72, 624), (100, 627), (135, 626), (165, 616), (186, 598), (196, 575)]), fill=255)
bersih = im.copy(); bersih.paste((0, 0, 0, 0), (0, 0), buang.resize((w, h0), Image.LANCZOS))
for x in range(w):                                                    # sisa kulit oranye disamakan dengan warna wajah
    for y in range(h0):
        r, g, b, a = bersih.getpixel((x, y))
        if a and r > 170 and r - b > 60 and g > 95: q = min(1, r / 250); bersih.putpixel((x, y), (int(250 * q), int(226 * q), int(205 * q), a))
t = Image.new("RGBA", (w * K, h * K), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
def pil(x0, y0, x1, y1, r, isi, garis=6): d.rounded_rectangle([x0 * K, y0 * K, x1 * K, y1 * K], r * K, fill=isi, outline=TINTA, width=garis * K)
J = ((50, 676), (84, 689), (118, 691), (152, 680))
pil(160, 545, 224, 655, 30, KULIT)                                    # ibu jari di sisi depan
for x, y in J: pil(x, 570, x + 41, y, 19, KULIT)   # empat jari menekuk
for x, y in J: d.arc([(x + 9) * K, (y - 30) * K, (x + 32) * K, (y - 10) * K], 20, 160, fill=BAYANG, width=5 * K)
out = t.resize((w, h), Image.LANCZOS); out.alpha_composite(bersih); out.save(P, lossless=True)
p = "src/film/kelas.json"; j = json.load(open(p)); j["warrior"]["lengan"][3] = round(h / 3, 2); json.dump(j, open(p, "w")); print(out.size, j["warrior"]["lengan"])
