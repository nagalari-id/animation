"""Helm dan jubah set pemula dari gambar wiki: python scripts/set_pemula.py -> public/aqw/{awe_helm,mt_helm,mt_tudung,awe_cape}.webp
awe_helm: bukaan wajahnya dikosongkan, mata dan mulut stickman digambar di situ (src/film/tim.ts). mt_helm: bayangan abu di bawahnya dibuang, digelap-terangkan sama dengan armornya."""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gambar as G
from scipy.ndimage import label, binary_dilation
S = G.S
def luar(k):  # daerah k yang tersambung ke tepi gambar
    p = np.pad(k, 1, constant_values=True); L, _ = label(p); return binary_dilation((L == L[0, 0])[1:-1, 1:-1], iterations=2)
def jadi(n, rgb, m, skala=0.75):
    m = G.gumpal(m, 3000); al = G.tepi(m); r, _ = G.simpan(n, G.pinggir(rgb, al), al, skala); print(n, "kotak di gambar asli", np.round(r, 1).tolist() if r is not None else "")
a = G.baca("awe_helm")[..., :3]; m = ~luar(a.min(-1) > 232)
buka = [(200, 378), (197, 392), (197, 412), (203, 428), (214, 436), (237, 453), (236, 480), (235, 503), (234, 512), (264, 512), (265, 484), (268, 455), (284, 436), (292, 418), (297, 398), (297, 392), (290, 403), (277, 421), (270, 435), (267, 448), (259, 459), (253, 448), (252, 432), (243, 418), (230, 405), (214, 391)]
jadi("awe_helm", a, m & ~G.poli(buka, a.shape))
a = G.baca("mt_helm")[..., :3]; d = a.max(-1) - a.min(-1); m = ~luar((a.min(-1) > 232) | ((d < 9) & (a[..., 1] > 88)))
jadi("mt_helm", 255 * (a.clip(0, 255) / 255) ** 0.7, m)
tudung = [(97, 187), (106, 170), (108, 150), (102, 130), (98, 110), (96, 90), (102, 76), (124, 58), (126, 53), (140, 51), (156, 38), (167, 22), (202, 38), (224, 60), (234, 68), (240, 79), (247, 100), (247, 144), (256, 149), (247, 160), (247, 180), (236, 176), (238, 200), (236, 217), (224, 221), (211, 231), (204, 248), (185, 244), (160, 233), (130, 213)]  # tanpa kerah: kerahnya sudah ada di armor
jadi("mt_tudung", 255 * (a.clip(0, 255) / 255) ** 0.7, m & G.poli(tudung, a.shape))
a = G.baca("awe_cape")[..., :3]; m = ~luar(a.min(-1) > 232); m[int(435 * S):] = False; jadi("awe_cape", a, m)
