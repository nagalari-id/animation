"""ULTRA Sepulchure (/join sepulchurebattle): garis luar buatan tangan (angka = piksel gambar kisi, 3,211x gambar asli) + pilihan warna. Sisi belakangnya hitam pekat (tanduk, bahu, lengan, kaki): itu badannya, ikut dipotong. Tidak dicerminkan: aslinya sudah menghadap ke kiri."""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gambar as G
from scipy.ndimage import binary_opening, binary_closing, binary_dilation, binary_erosion, label
L = [(38,1185),(55,1172),(75,1178),(130,1185),(200,1173),(270,1148),(330,1112),(380,1077),(412,1065),(480,1058),(560,1038),(620,1015),(650,1006),(665,988),(680,960),(682,940),(660,944),(610,910),(575,914),(558,886),(590,852),(590,822),(608,812),(640,815),(655,825),(685,813),(700,783),(748,742),(746,726),(713,716),(688,690),(650,660),(606,652),(650,643),(690,648),(713,665),(710,640),(706,616),
 (663,618),(682,602),(675,550),(670,500),(655,472),(625,442),(598,420),(650,430),(702,482),(720,530),(727,558),(780,520),(790,500),(783,470),(800,443),(822,430),(812,380),(812,328),(826,365),(836,408),(845,340),(872,280),(866,340),(860,396),(890,353),(910,333),(945,298),(958,283),(967,256),(973,300),(985,340),(996,332),(994,342),(1066,336),(1040,375),(1020,408),(1066,453),(1068,464),(1092,483),(1076,490),(1084,518),(1106,543),(1102,490),(1118,450),(1162,424),(1146,455),(1131,490),(1130,540),(1142,570),(1142,600),(1156,637),(1122,652),(1172,682),(1205,682),(1197,757),(1244,758),(1207,790),(1198,800),(1192,822),(1180,828),
 (1232,960),(1282,1090),(1317,1213),(1318,1235),(1302,1275),(1272,1310),(1238,1330),(1231,1294),(1200,1287),(1200,1318),(1220,1336),(1217,1366),(1160,1420),(1110,1382),(1070,1355),(1090,1330),(1082,1290),(1086,1264),(960,1265),(853,1271),(842,1309),(720,1318),(640,1316),(643,1300),(680,1253),(697,1255),(706,1225),(712,1182),(660,1212),(560,1258),(480,1287),(400,1304),(320,1310),(250,1302),(170,1277),(110,1242),(60,1207)]
Z = 1448 / 451; im = G.baca("sepulchure").astype(np.float32); K = lambda P: G.poli([[(x / Z, y / Z) for x, y in P]], im.shape)
r, g, b = (im[..., k] for k in range(3)); mx = im.max(-1); inti = K(L)
latar = (mx > 7) & (mx < 125) & (r < 1.13 * np.maximum(g, 1) + 2)                                   # batu, lantai, dan sorot kuning: tidak kemerahan
longgar = binary_dilation(inti, iterations=10) & ~K([(1180,640),(1448,640),(1448,1500),(1180,1500)])  # kanan bawah hitam di atas hitam: ikuti garisnya
dalam = binary_erosion(inti, iterations=9)
m = (inti | (longgar & ((r > 1.35 * np.maximum(g, 1)) & (r > 40) | (mx > 150) | (mx < 4)))) & (~latar | dalam)
m = G.gumpal(binary_opening(binary_closing(m, iterations=2), iterations=2), 4000); n, _ = label(~m); u = np.bincount(n.ravel()); m |= (u[n] < 700) & inti
al = G.tepi(m, 1.4); rgb = 255 * (G.pinggir(im, al).clip(0, 255) / 255) ** 0.74                      # aslinya gelap: diangkat supaya terbaca di HP
print("kotak", G.simpan("sepulchure", rgb, al, 1.0, 1700)[0]); G.lembar("sepulchure", ["sepulchure"])

def ruang():
    """ruang singgasana aslinya hampir hitam: dinaikkan, dan lantai gelap di depan disambung (warna batu + garis papan) supaya baju hitam tetap terbaca. Jalankan sesudah: gambar.py map sepul"""
    import cv2; from PIL import Image
    f = os.path.join(G.PUB, "peta", "sepul.webp"); m = os.path.join(G.BESAR, "sepul_map.png")
    if "baru" in sys.argv or not os.path.exists(m): Image.open(f).convert("RGB").save(m)
    a = np.array(Image.open(m)).astype(np.float32); H, W = a.shape[:2]; a = 255 * (a / 255) ** 0.76; Y, X = np.mgrid[0:H, 0:W].astype(np.float32) / 3
    k = np.clip((Y - 398) / 10, 0, 1) * np.clip((720 - X) / 200, 0, 1) * np.clip((X + 60) / 120, 0, 1); lt = np.array([50, 53, 62], np.float32) * (1 - 0.3 * np.clip((Y - 440) / 200, 0, 1))[..., None]
    y, d = 412.0, 11.0
    while y < 644: lt = lt * (1 - 0.45 * np.exp(-((Y - y) / 0.7) ** 2))[..., None]; y += d; d *= 1.16
    for x in (180, 300, 415, 530, 650): c = 440 + (x - 440) * (1 + (Y - 400) / 330); q = np.floor((Y - 400) / 52 + x / 115) % 2; lt = lt * (1 - 0.35 * q * np.exp(-((X - c) / 0.7) ** 2))[..., None]
    tangga = np.clip((Y - 425) / 12, 0, 1) * np.clip((X - 520) / 40, 0, 1) * np.clip((700 - X) / 30, 0, 1); a = a * (1 - tangga[..., None]); a = np.maximum(a, lt * k[..., None])
    Image.fromarray(cv2.GaussianBlur(a, (0, 0), 0.6).clip(0, 255).astype(np.uint8)).save(f, "WEBP", quality=91, method=6); Image.open(f).resize((959, 644)).save(os.path.join(G.AK, "out", "ruang_sepul.jpg")); print("ruang", W, H)
if "ruang" in sys.argv: ruang()
