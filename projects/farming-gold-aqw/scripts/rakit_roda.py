"""Wheel of Chance (roda kayu Swindle Bilk di /tercessuinotlim) dari gambar toko di wiki, dipisah supaya bisa berputar:
   python scripts/rakit_roda.py   ->  public/aqw/chance_{muka,poros,kaki,panah}.webp
muka = piringan depan + 8 kenop (diputar di pusatnya) | poros = kancing hijau | kaki = penyangga + tebal roda (diam) | panah = penunjuk merah (diam).
Titik ditulis dalam piksel kisi 6x (mulai dari 425, 75 di gambar wiki 680 x 391). Bagian yang tertutup panah disalin dari ruas sebelahnya."""
import os, sys
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from gambar import baca, perbesar, PUB, AK
im = baca("swindle")[..., :3]; Q = lambda p: ((p[0] / 6 + 425) * 4, (p[1] / 6 + 75) * 4); C = Q((669, 643)); K = 4 / 6
KENOP = [(465, 201), (780, 201), (1067, 406), (1138, 800), (872, 1077), (522, 1111), (280, 906), (233, 448)]
MUKA = [(522, 188), (620, 170), (650, 151), (730, 162), (830, 176), (905, 210), (972, 260), (1013, 266), (1018, 304), (1060, 348), (1112, 440), (1150, 535), (1160, 604), (1192, 637), (1184, 705), (1168, 760), (1140, 855), (1088, 922), (1016, 986), (1032, 1012), (960, 1057), (900, 1076), (822, 1106), (775, 1119), (694, 1128), (673, 1155), (575, 1113), (470, 1074), (350, 990), (325, 978), (293, 978), (278, 950), (236, 860), (213, 740), (206, 662), (203, 634), (183, 627), (194, 560), (220, 498), (262, 410), (300, 362), (388, 270), (432, 238)]
TEBAL = [(835, 160), (905, 172), (982, 204), (1062, 274), (1132, 374), (1177, 480), (1202, 590), (1205, 650), (1194, 750), (1156, 858), (1092, 948), (1026, 1012), (960, 1000), (900, 600)]
KAKI = [[(470, 1040), (436, 1122), (350, 1308), (163, 1604), (166, 1609), (292, 1609), (322, 1568), (512, 1162), (560, 1040)], [(768, 1090), (845, 1540), (915, 1545), (919, 1493), (856, 1110), (850, 1060)], [(940, 1000), (962, 1062), (1010, 1180), (1186, 1596), (1200, 1609), (1319, 1611), (1319, 1600), (1152, 1308), (1034, 1012), (1000, 940)]]
PANAH = [(125, 39), (313, 204), (357, 156), (399, 325), (403, 346), (393, 371), (197, 352), (226, 312), (31, 153)]; TUTUP = [(330, 150), (420, 250), (425, 385), (180, 372), (170, 330), (230, 260)]
def topeng(P, sh=im.shape[:2]): m = np.zeros(sh, np.uint8); cv2.fillPoly(m, [np.round(np.array([Q(p) for p in P]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return m.astype(np.float32) / 255
def bulat(p, r, sh=im.shape[:2]): m = np.zeros(sh, np.uint8); x, y = Q(p); cv2.circle(m, (round(x * 16), round(y * 16)), round(r * K * 16), 255, -1, cv2.LINE_AA, 4); return m.astype(np.float32) / 255
def simpan(n, rgb, a, x0, y0, x1, y1, besar=2):
    x0, y0, x1, y1 = map(int, (x0, y0, x1, y1)); c, al = rgb[y0:y1, x0:x1], a[y0:y1, x0:x1]; r = cv2.resize(perbesar(np.ascontiguousarray(c).astype(np.float32)), None, fx=besar / 4, fy=besar / 4, interpolation=cv2.INTER_AREA); A = cv2.resize(al, (r.shape[1], r.shape[0]), interpolation=cv2.INTER_CUBIC); A = np.clip((A - 0.3) / 0.6, 0, 1)
    Image.fromarray(np.dstack([r, (A * 255).round().astype(np.uint8)])).save(os.path.join(PUB, n + ".webp"), "WEBP", quality=93, method=6, alpha_quality=100, exact=True); print(n, r.shape[1], "x", r.shape[0], "| pusat roda di", round((C[0] - x0) * besar, 1), round((C[1] - y0) * besar, 1))
R = cv2.getRotationMatrix2D(C, -96, 1.0); putar = lambda a: cv2.warpAffine(a, R, (a.shape[1], a.shape[0]), flags=cv2.INTER_CUBIC)
muka = np.maximum.reduce([topeng(MUKA), *[bulat(p, 54) for p in KENOP]]); tutup = cv2.GaussianBlur(topeng(TUTUP), (0, 0), 1.5); tutup *= 1 - np.maximum(bulat(KENOP[0], 56), bulat(KENOP[7], 56)); g = im * (1 - tutup[..., None]) + putar(im) * tutup[..., None]; am = muka * (1 - tutup) + np.minimum(putar(topeng(MUKA)), 1) * tutup
poros = bulat((632, 654), 118); lub = np.maximum(bulat((650, 654), 122), poros); g2 = g * (1 - lub[..., None]) + np.array([96, 66, 52], np.float32) * lub[..., None]; r = 90 * 4
if __name__ == "__main__":
    simpan("chance_muka", g2.clip(0, 255), am, C[0] - r, C[1] - r, C[0] + r, C[1] + r)
    x, y = Q((648, 654)); simpan("chance_poros", im, topeng([(648 + 118 * np.cos(t), 654 + 116 * np.sin(t)) for t in np.linspace(0, 6.283, 90)]), x - 84, y - 84, x + 84, y + 84)
    al = np.maximum.reduce([topeng(TEBAL), *[topeng(p) for p in KAKI]]); isi = bulat((680, 643), 478); k = np.maximum(isi - topeng(TEBAL), 0)[..., None]; q = im * (1 - k) + np.array([50, 35, 30], np.float32) * k; simpan("chance_kaki", q, np.maximum(al, isi), C[0] - 440, C[1] - 360, C[0] + 440, Q((0, 1618))[1])
    x0, y0 = Q((22, 30)); x1, y1 = Q((412, 380)); simpan("chance_panah", im, topeng(PANAH), x0, y0, x1, y1)
    c = Image.new("RGBA", (1760, 1420), (120, 170, 150, 255)); [c.alpha_composite(Image.open(os.path.join(PUB, f"chance_{n}.webp")).convert("RGBA").rotate(a), (x, y)) for n, x, y, a in (("kaki", 0, 0, 0), ("muka", 160, 0, 0))]; c.convert("RGB").save(os.path.join(AK, "out", "potong_roda.jpg"), quality=90)
