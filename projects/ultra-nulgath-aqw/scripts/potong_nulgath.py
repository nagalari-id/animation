"""Nulgath the Archfiend utuh dari gambar wiki yang latarnya terang (nulgath_mon = halaman nulgath-monster). Latar dibuang dengan banjir warna terang + garis tangan di tempat yang bersentuhan (pedang, tanaman, kursi).
   python scripts/potong_nulgath.py   -> public/aqw/nulgath.webp"""
import os, sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gambar as G
B = os.path.join(G.BESAR, "nulgath_mon.png")
if not os.path.exists(B): Image.fromarray(G.perbesar(np.array(Image.open(os.path.join(G.ASLI, "nulgath_mon.png")).convert("RGB").crop((110, 50, 490, 599))).astype(np.float32))).save(B)
a = np.array(Image.open(B).convert("RGB")).astype(np.int16); H, W = a.shape[:2]; mx, mn = a.max(-1), a.min(-1)
P = lambda *q: cv2.fillPoly(np.zeros((H, W), np.uint8), [np.array(x, np.int32) for x in q], 1) > 0
kotak = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
BUANG = P(kotak(0, 0, 329, 885), [[0, 0], [330, 0], [330, 470], [349, 470], [352, 518], [347, 560], [347, 590], [342, 604], [333, 611], [329, 625], [335, 650], [344, 668], [344, 700], [240, 760], [235, 1300], [100, 1650], [0, 1650]],
  [[351, 906], [361, 913], [370, 930], [379, 951], [376, 961], [371, 960], [344, 940], [341, 936], [346, 920]], [[220, 893], [295, 913], [307, 934], [335, 968], [346, 984], [343, 993], [339, 994], [310, 985], [287, 980], [257, 973], [240, 970], [220, 970]],
  [[220, 972], [243, 975], [280, 998], [321, 1020], [319, 1033], [313, 1047], [309, 1063], [307, 1073], [307, 1090], [303, 1093], [299, 1113], [300, 1120], [220, 1120]], [[235, 1113], [298, 1113], [297, 1150], [305, 1190], [315, 1215], [311, 1245], [235, 1245]],
  [[639, 1040], [601, 1080], [603, 1107], [604, 1130], [603, 1157], [597, 1173], [581, 1193], [570, 1205], [566, 1220], [557, 1247], [547, 1275], [541, 1297], [560, 1318], [585, 1345], [602, 1368], [607, 1380], [632, 1405], [645, 1430], [655, 1458], [657, 1455], [661, 1400], [666, 1350], [671, 1300], [676, 1287], [681, 1275], [696, 1267], [697, 1260], [701, 1247], [717, 1238], [727, 1227], [734, 1210], [741, 1198], [751, 1192], [748, 1177], [747, 1153], [749, 1138], [754, 1136], [753, 1130], [749, 1112], [737, 1093], [721, 1079], [701, 1069], [681, 1062], [659, 1055], [642, 1042]],
  [[1470, 860], [1520, 860], [1520, 1480], [1465, 1464], [1446, 1425], [1441, 1393], [1431, 1350], [1444, 1318], [1425, 1298], [1395, 1279], [1470, 1262]], [[800, 55], [971, 55], [971, 85], [969, 122], [800, 122]], [[976, 55], [1520, 55], [1520, 112], [985, 112], [979, 92]],
  [[290, 870], [330, 870], [330, 926], [300, 907], [290, 905]], [[834, 97], [846, 97], [846, 304], [842, 308], [842, 338], [834, 338]], kotak(1270, 230, 1520, 290), [[1520, 640], [1430, 640], [1420, 655], [1408, 690], [1406, 722], [1392, 770], [1374, 830], [1368, 860], [1445, 878], [1520, 900]])
terang = ((mx > 92) & (mx - mn < 46)) | BUANG
KOTAK = [(868, 1355, 992, 1500), (843, 300, 868, 339), (916, 402, 940, 436), (1056, 946, 1084, 974)]   # celah tertutup: selangkangan, sela tanduk, dagu
# sisi jauh Nulgath hitam pekat: di daerah ini semua yang tidak hitam = latar (kursi abu-abu, bayangan sepatu)
hitam = P([[1216, 640], [1520, 560], [1520, 2196], [1000, 2196], [985, 1600], [990, 1350], [1040, 1120], [1130, 1060], [1140, 900]]) & (mx > 24); terang |= hitam
n, lb = cv2.connectedComponents(terang.astype(np.uint8), connectivity=4); tepi = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1], lb[BUANG], *[[k for k in np.unique(lb[y0:y1, x0:x1]) if k and (q := lb == k).sum() < 40000 and mx[q].mean() > 125 and (mx - mn)[q].mean() < 24] for x0, y0, x1, y1 in KOTAK]]).astype(int)); bg = np.isin(lb, tepi[tepi > 0]); fg = ~bg
buka = cv2.morphologyEx(fg.astype(np.uint8), cv2.MORPH_OPEN, np.ones((13, 13))); lantai = P([[0, 1480], [890, 1480], [890, 1575], [995, 1575], [995, 1480], [1520, 1480], [1520, 2196], [0, 2196]], kotak(0, 1245, 330, 1500)); fg = np.where(lantai, buka > 0, fg)   # garis ubin tipis hilang
n, lb, st, _ = cv2.connectedComponentsWithStats(fg.astype(np.uint8), connectivity=4); fg = lb == 1 + st[1:, 4].argmax()
al = cv2.erode(fg.astype(np.uint8), np.ones((3, 3))).astype(np.float32); d = cv2.distanceTransform(fg.astype(np.uint8), cv2.DIST_L2, 5); al = cv2.GaussianBlur(al, (0, 0), 1.1)
c = a * np.clip((d - 1) / 5, 0.12, 1)[..., None]; c = np.where(d[..., None] < 7, c, a)   # garis tinta hitam di tepi, tidak ada sisa warna latar
o = Image.fromarray(np.dstack([c.clip(0, 255), al * 255]).astype(np.uint8), "RGBA"); o = o.crop(o.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox()); print(o.size)
o.save(os.path.join(G.PUB, "nulgath.webp"), quality=93, method=6)
