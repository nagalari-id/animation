"""Penutup kepala yang ikut armor dari toko Yulgar: python scripts/toko_yulgar.py -> public/aqw/{ninja_ikat,scorpion_topeng}.webp
ninja_ikat: ikat kepala besi + kain hitam Blood Ninja. scorpion_topeng: kacamata + masker Scorpion Assassin Armor. Digambar di atas kepala stickman (src/film/tim.ts)."""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gambar as G
from scipy.ndimage import binary_dilation, binary_opening
Z = {"y_ninja": (0, 900 / 656), "y_scorpion": (946, 900 / 613)}
def potong(asal, nama, titik, gamma=1.0):
    off, z = Z[asal]; P = [((x - off) / z, y / z) for x, y in titik]; a = G.baca(asal)[..., :3]; kulit = (a[..., 0] > 150) & (a[..., 0] - a[..., 2] > 45); m = G.poli(P, a.shape) & ~binary_dilation(kulit, iterations=4) & (a.min(-1) < 236 if nama != "ninja_ikat" else True); m = binary_opening(m, iterations=5)
    al = G.tepi(G.gumpal(m, 800)); r, _ = G.simpan(nama, G.pinggir(255 * (a.clip(0, 255) / 255) ** gamma, al), al, 0.75); print(nama, "kotak (titik kisi)", [round(r[0] * z + off, 1), round(r[1] * z, 1), round(r[2] * z, 1), round(r[3] * z, 1)])
potong("y_ninja", "ninja_ikat", [(181, 100), (206, 101), (208, 94), (224, 96), (250, 100), (276, 102), (294, 104), (292, 128), (284, 137), (274, 138), (262, 154), (244, 143), (234, 135), (210, 131), (206, 122), (182, 122)])
potong("y_scorpion", "scorpion_topeng", [(1139, 130), (1140, 105), (1150, 90), (1168, 83), (1196, 80), (1224, 86), (1250, 92), (1255, 110), (1255, 136), (1246, 152), (1238, 157), (1229, 180), (1206, 203), (1183, 192), (1160, 182), (1150, 156)], 0.85)
