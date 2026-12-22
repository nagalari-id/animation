"""Susun panel storyboard jadi tiga lembar JPG. Pakai: python3 scripts/storyboard-sheet.py <folder still> <folder keluar>"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

SRC, OUT = sys.argv[1], sys.argv[2]
INTER = "/usr/share/fonts/opentype/inter/Inter-%s.otf"
f = lambda w, s: ImageFont.truetype(INTER % w, s)
JK = lambda s: ImageFont.truetype("public/fonts/jakarta-800.ttf", s)
BG, CARD, YEL, WHITE, GREY = "#121317", "#1f2128", "#ffd21f", "#ffffff", "#b4b8c4"

# (adegan, gambar, dialog, kamera, gaya: None | "zoom" | "foto")
P = [
 (1, "Foto geng di sekolah. Angka 1 sampai 10 muncul satu per satu, lalu angka 11 merah di atas sosok hitam.", "GODOK: Geng gue isinya sepuluh orang. Jadi kenapa di semua foto kami ada sebelas?", "Diam, lalu zoom cepat ke angka 11", None),
 (2, "Di markas, Godok, Yaya, Mon, dan Zeke mengerubungi HP.", "GODOK: Ini siapa?", "Agak dari atas, mendekat pelan", None),
 (2, "Mon dan Zeke saling tunjuk.", "MON: Lah, bukannya itu sepupu lo, Zek?\nZEKE: Gue kira dia fans lo!", "Setinggi mata, potong cepat bolak-balik", None),
 (2, "Semua membeku. Yaya paling dulu curiga.", "YAYA: Tunggu. Jadi nggak ada yang kenal dia?", "Diam dua detik, hening", None),
 (3, "Foto ulang tahun Tobel, di-zoom ke wajahnya. Seram.", "YAYA: Ulang tahun Tobel?\nGODOK: Ada dia.", "Hentakan zoom, bunyi drum", "zoom"),
 (3, "Foto waktu kehujanan, di-zoom juga.", "YAYA: Waktu kita kehujanan?\nGODOK: Ada dia.", "Hentakan zoom kedua", "zoom"),
 (3, "Foto Faw belajar sepeda, tetap cuma wajahnya.", "ZEKE: Ada dia! Pas di belakangnya!", "Hentakan zoom ketiga", "zoom"),
 (3, "Lampu padam. Dua mata dan satu senyum menyala di belakang Zeke.", "ZEKE: Fix. Kita diikutin arwah.\nGODOK: Zek... jangan nengok.", "Maju sangat pelan", None),
 (3, "Zeke meloncat ke punggung Godok. HP-nya terlempar.", "ZEKE: MAMA TOLONG!", "Miring, layar berguncang", None),
 (4, "Lampu menyala. Sosok itu cuma mau mengembalikan HP.", "YAYA: Fotonya jangan di-zoom. Lihat yang utuh.", "Tenang, musik berhenti", None),
 (4, "Foto utuh: dia menahan kue Tobel yang hampir jatuh.", "GODOK: Kuenya hampir jatuh. Dia yang nahan.", "Zoom mundur dari panel 5", "foto"),
 (4, "Foto utuh: dia memegangi sepeda Faw dari belakang.", "GODOK: Dia yang megangin dari belakang.", "Zoom mundur dari panel 7", "foto"),
 (4, "Foto utuh: Yaya kering di bawah payung, dia sendiri kehujanan.", "YAYA: Gue kira hujannya udah berhenti.", "Zoom mundur dari panel 6, ditahan lama", "foto"),
 (5, "Kilas balik hari pertama sekolah. Godok melambai ke arah bangku.", "PISANG: Kamu.\nGODOK: Woi! Sini, duduk bareng kita!", "Dari belakang Godok, cahaya keemasan", None),
 (5, "Dia berdiri senang dan menunjuk dirinya. Ternyata ada Zeke di belakangnya.", "GODOK: Yang gue panggil itu Zeke.", "Geser ke samping sampai Zeke terlihat", None),
 (5, "Kembali ke markas. Godok mengulurkan tangan, Zeke melongo.", "GODOK: Itu salah panggil paling bener seumur hidup gue.", "Dua tokoh sejajar, mendekat pelan", None),
 (5, "Dia menatap badannya sendiri yang hitam. Semua diam.", "MON: Pisang kan kuning?\nPISANG: Kematengan.", "Diam dua detik sebelum jawaban", None),
 (6, "Foto baru dengan Pisang di depan. Lalu muncul angka 12 di atas sosok putih.", "GODOK: Kenapa di foto ini ada dua belas?", "Sama persis dengan panel 1, lalu menyambung ke awal", None),
]
TIME = {1: "0:00–0:08", 2: "0:08–0:25", 3: "0:25–0:43", 4: "0:43–0:59", 5: "0:59–1:22", 6: "1:22–1:32"}
PW, PH, GAP, M, TH, HEAD = 540, 960, 40, 50, 330, 190
W = M * 2 + PW * 3 + GAP * 2
H = HEAD + 2 * (PH + TH + GAP) + 20

def wrap(d, t, font, w):
    out = []
    for para in t.split("\n"):
        cur = ""
        for word in para.split():
            n = (cur + " " + word).strip()
            if d.textlength(n, font=font) > w: out.append(cur); cur = word
            else: cur = n
        out.append(cur)
    return out

os.makedirs(OUT, exist_ok=True)
for pg in range(3):
    im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
    d.text((M, 42), "Orang Kesebelas", font=JK(64), fill=YEL)
    d.text((M, 124), "Storyboard video 9:16", font=f("Regular", 30), fill=GREY)
    d.text((W - M, 124), f"Lembar {pg + 1} dari 3", font=f("Regular", 30), fill=GREY, anchor="ra")
    for k in range(6):
        i = pg * 6 + k; sc, vis, dlg, camr, style = P[i]
        x = M + (k % 3) * (PW + GAP); y = HEAD + (k // 3) * (PH + TH + GAP)
        d.rectangle((x, y, x + PW, y + PH + TH), fill=CARD)
        shot = Image.open(f"{SRC}/StoryboardPreview_{i}_50s.jpg").convert("RGB")
        if style == "foto":
            d.rectangle((x, y, x + PW, y + PH), fill="#ffffff")
            shot = shot.crop((10, 30, 530, 900)).resize((496, 830)); im.paste(shot, (x + 22, y + 22))
        else: im.paste(shot, (x, y))
        if style == "zoom":
            for cx, cy, sx, sy in ((30, 110, 1, 1), (510, 110, -1, 1), (30, 930, 1, -1), (510, 930, -1, -1)):
                d.line([(x + cx + 60 * sx, y + cy), (x + cx, y + cy), (x + cx, y + cy + 60 * sy)], fill="#ffffff", width=6)
            d.text((x + PW - 30, y + 30), "ZOOM 400%", font=f("Bold", 30), fill="#ffffff", anchor="ra", stroke_width=3, stroke_fill="#000000")
        d.rectangle((x, y, x + 84, y + 68), fill=YEL)
        d.text((x + 42, y + 34), str(i + 1), font=JK(42), fill="#1b1206", anchor="mm")
        tx, ty, tw = x + 20, y + PH + 16, PW - 40
        d.text((tx, ty), f"Adegan {sc}  ({TIME[sc]})", font=f("SemiBold", 22), fill=YEL); ty += 34
        for l in wrap(d, vis, f("Regular", 24), tw): d.text((tx, ty), l, font=f("Regular", 24), fill=WHITE); ty += 31
        ty += 8
        for l in wrap(d, dlg, f("Bold", 24), tw): d.text((tx, ty), l, font=f("Bold", 24), fill=WHITE); ty += 31
        ty += 8
        for l in wrap(d, "Kamera: " + camr, f("Regular", 21), tw): d.text((tx, ty), l, font=f("Regular", 21), fill=GREY); ty += 27
        assert ty <= y + PH + TH, (i + 1, ty - y - PH - TH)
    im.save(f"{OUT}/storyboard-{pg + 1}.jpg", quality=90)
