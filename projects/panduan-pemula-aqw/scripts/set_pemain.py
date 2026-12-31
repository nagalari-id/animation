"""Helm, topi, rambut, sayap, naga, dan pet untuk enam set pemain dari gambar wiki: python scripts/set_pemain.py [nama ...]
Titik memakai piksel gambar wiki asli (aset/asli/s_*.png). Hasil di public/aqw/."""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gambar as G
from scipy.ndimage import label, binary_dilation, binary_erosion
S = G.S
def P(t, ox=0, oy=0, z=1.0): return [((float(a) - ox) / z, (float(b) - oy) / z) for a, b in (q.split(",") for q in t.split())]
def luar(k, n=2): p = np.pad(k, 1, constant_values=True); L, _ = label(p); return binary_dilation((L == L[0, 0])[1:-1, 1:-1], iterations=n)
def jadi(n, rgb, m, skala=0.75, kecil=3000):
    m = G.gumpal(m, kecil); al = G.tepi(m); r, _ = G.simpan(n, G.pinggir(rgb, al), al, skala); print(n, np.round(r, 1).tolist(), flush=True)
def hsv(a): import cv2; return cv2.cvtColor((a / 255).clip(0, 1).astype(np.float32), cv2.COLOR_RGB2HSV)
def rgb(h): import cv2; h[..., 1:] = h[..., 1:].clip(0, 1); return cv2.cvtColor(h.astype(np.float32), cv2.COLOR_HSV2RGB) * 255
def voltaire():  # topi + rambut + kumis dan jenggot; kulit putihnya dibuang
    a = G.baca("s_voltaire")[..., :3]; topi = P("116,18 160,20 206,41 236,71 259,114 263,120 236,142 213,165 230,185 244,200 241,220 226,229 205,227 190,219 188,211 175,191 160,179 143,170 125,180 110,190 102,200 98,212 94,238 87,224 85,200 81,200 79,264 69,255 62,215 53,181 44,178 35,140 34,105 47,91 80,82 101,83 111,65")
    jenggot = P("97,274 110,266 130,263 143,267 155,265 170,272 177,283 173,300 160,320 137,330 110,319 99,300 96,285")
    m = G.poli(topi, a.shape) | (G.poli(jenggot, a.shape) & (a.min(-1) < 150)); m &= ~binary_dilation(np.abs(a - np.array([80, 84, 128])).max(-1) < 14, iterations=2); m &= ~(a.min(-1) > 150)
    h = hsv(a); h[..., 1] *= .35; jadi("s_voltaire", rgb(h), m, kecil=1500)
def helm():  # Guardian Helmet: baja -> perak, kuning -> emas, sama dengan armornya; bukaan wajah dikosongkan
    a = G.baca("s_helm")[..., :3]; m = ~luar(np.abs(a - np.array([80, 84, 128])).max(-1) < 16)
    buka = P("98,139 112,136 130,139 150,148 154,166 163,177 172,164 183,149 197,146 199,171 207,172 197,192 181,206 173,209 168,213 158,205 133,213 112,201 95,187 99,160"); h = hsv(a); H, s = h[..., 0], h[..., 1]
    k = (H > 40) & (H < 75) & (s > .25); b = (H > 180) & (H < 260) & (s > .12); h[k, 0] = 44; h[k, 1] *= .98; h[k, 2] *= 1.12; h[b, 1] *= .28; h[b, 2] = h[b, 2] * 1.35 + .10; jadi("s_helm", rgb(h), m & ~G.poli(buka, a.shape))
def rogue():  # Crimson Rogue Hood, dimerahkan sedikit supaya senada dengan Blood Ninja
    a = G.baca("s_rogue")[..., :3]; m = ~luar(a.min(-1) > 232); buka = P("98,208 100,185 105,155 122,126 142,113 175,106 196,111 206,134 206,172 202,193 182,215 146,238 121,230")
    h = hsv(a); q = (h[..., 1] > .4) & (h[..., 0] < 40); h[q, 0] = 358; h[q, 1] *= .98; jadi("s_rogue", rgb(h), m & ~G.poli(buka, a.shape))
def shag():  # Dragon Clan Shag: rambut saja, diputihkan
    a = G.baca("s_shag")[..., :3]; h = hsv(a); u = (h[..., 0] > 255) & (h[..., 0] < 310) & (h[..., 1] > .3) & ~G.poli([(128, 163), (150, 150), (246, 150), (246, 240), (128, 240)], a.shape)
    u = G.gumpal(u, 2500); kulit = (a[..., 0] > 200) & (a[..., 1] > 110) & (a[..., 2] < 185) & (h[..., 0] < 45); m = binary_dilation(u, iterations=9) & ~luar(a.min(-1) > 232) & ~binary_dilation(kulit, iterations=1)
    v = h[..., 2].copy(); h[..., 0] = 220; h[..., 1] = np.where(u, .06, h[..., 1] * .1); h[..., 2] = np.where(u, (v * 1.18 + .02), v * .5); jadi("s_shag", rgb(h), m)
def sayap(n, atas, bawah=9999, gamma=1.0):
    a = G.baca(n)[..., :3]; m = ~binary_dilation(a.min(-1) > 226, iterations=1); m[:int(atas * S)] = False; m[int(bawah * S):] = False; jadi(n, 255 * (a.clip(0, 255) / 255) ** gamma, m, 0.6, 9000)
def dusk(): sayap("s_dusk", 0, 598, .85)
def ungu(): sayap("s_ungu", 72)
def minion(): sayap("s_minion", 58, 9999, .8)
def soul():  # naga emas bercahaya: alfa dari terangnya garis
    a = G.baca("s_soul")[..., :3]; al = ((a[..., 0] - 92) / 120).clip(0, 1); al[G.poli([(200, 186), (268, 186), (268, 218), (200, 218)], a.shape)] = 0; al[int(655 * S):] = 0; al[:, :int(26 * S)] = 0
    w = (a - np.array([50, 52, 47]) * (1 - al[..., None])) / np.maximum(al[..., None], .12); r, _ = G.simpan("s_soul", w.clip(0, 255), al, .6); print("s_soul", r)
def deady():
    a = G.baca("s_deady")[..., :3]; p = P("669,684 654,686 636,700 622,718 621,742 632,762 645,775 640,835 644,875 646,900 655,922 645,945 620,985 603,1020 594,1050 598,1080 622,1099 624,1135 640,1165 640,1192 652,1212 680,1222 722,1223 742,1218 748,1206 790,1200 836,1188 850,1165 832,1130 830,1071 862,1072 886,1058 894,1030 882,1000 852,962 828,942 822,928 845,912 851,882 840,868 846,830 841,790 822,762 802,740 800,712 787,704 774,712 774,726 745,721 708,735 706,706 690,690", 476, 646, 640 / 300)
    m = G.poli(p, a.shape) & ~luar(a.min(-1) > 238, 1); b = a.clip(0, 255); jadi("s_deady", b * np.where(b.min(-1) > 150, .80, 1.0)[..., None], m, .75)  # putihnya diredupkan supaya tidak silau
def chuckles():
    a = G.baca("s_chuckles")[..., :3]; z = 640 / 492; t = P("1127,1102 1134,1066 1160,1041 1200,1028 1246,1028 1285,1043 1310,1072 1320,1108 1313,1134 1322,1164 1306,1182 1288,1184 1286,1216 1291,1245 1270,1258 1214,1260 1188,1246 1180,1200 1168,1191 1158,1166 1138,1142 1128,1120", 1058, 646, z)
    m = G.poli(t, a.shape); y, x = np.mgrid[:a.shape[0], :a.shape[1]] / S; m |= (x - (1238 - 1058) / z) ** 2 + (y - (790 - 646) / z) ** 2 < (122.5 / z) ** 2; m |= G.poli(P("1205,890 1240,968 1275,890", 1058, 646, z), a.shape); jadi("s_chuckles", a.clip(0, 255) * .88, m)
if __name__ == "__main__":
    for n in sys.argv[1:] or "voltaire helm rogue shag dusk ungu minion soul deady chuckles".split(): globals()[n]()
