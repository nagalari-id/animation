"""Potong NPC dari gambar AQW Wiki untuk sampul profil:  python potong_npc.py <folder gambar asli> <folder kerja> [nama ...]  ->  npc/<nama>.webp
Memakai model yang sama dengan scripts/gambar.py (perbesar 4x lalu hapus latar), lalu dibetulkan per NPC. Koordinat = piksel gambar wiki asli.
y0 = potong tepat di bawah gelembung tanda seru | buang = pasti latar | hitam = sisi belakang hitam pekat yang ikut badan | isi = pasti badan | poli = garis luar tokoh (dirapikan GrabCut) | lubang = isi lubang di dalam badan | gelap = [garis, ambang hijau] benda gelap di latar terang"""
import os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, binary_erosion, binary_fill_holes, label
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(A, "..", "..", "balik-main-aqw", "scripts"))
import gambar as G
NPC = {
    "warlic": dict(f="warlic_2", y0=60, buang=[[(0, 0), (165, 0), (165, 95), (140, 112), (0, 112)], [(0, 230), (30, 230), (30, 370), (0, 440)], [(190, 378), (215, 374), (235, 440), (210, 446), (198, 412)]], hitam=[[(38, 255), (98, 240), (100, 352), (62, 372), (36, 350)], [(14, 472), (75, 472), (75, 500), (14, 500)], [(158, 480), (214, 480), (214, 512), (158, 512)]]),
    "beleen": dict(f="beleen_8", y0=160), "galanoth": dict(f="galanoth_4", y0=121), "nythera": dict(f="nythera_2", y0=132), "aria": dict(f="aria_3", y0=78),
    "robina": dict(f="robina_6", y0=120, gelap=[[(58, 185), (142, 158), (146, 200), (126, 228), (104, 246), (60, 206)], 150], hitam=[[(196, 305), (264, 300), (264, 476), (214, 476)]], isi=[[(116, 273), (150, 268), (150, 318), (119, 372), (100, 368), (106, 320)]], buang=[[(0, 215), (58, 215), (82, 263), (114, 268), (104, 318), (99, 355), (93, 380), (80, 398), (60, 440), (40, 480), (0, 480)]]),
    "vayle": dict(f="vayle_6", y0=88, buang=[[(121, 262), (134, 243), (145, 262), (128, 274)]]),
    "yulgar": dict(f="yulgar_3", y0=78, buang=[[(40, 100), (78, 108), (83, 130), (82, 153), (77, 162), (67, 180), (40, 185)], [(173, 190), (211, 190), (211, 235), (188, 233), (174, 243)], [(172, 257), (192, 250), (211, 248), (211, 270), (172, 270)]], hitam=[[(38, 178), (84, 178), (84, 252), (38, 262)], [(15, 325), (100, 325), (100, 408), (15, 408)]]),
    "zorbak": dict(f="zorbak_7", y0=112, poli=[(57, 210), (75, 206), (95, 208), (108, 222), (114, 229), (122, 228), (128, 215), (145, 196), (165, 185), (190, 180), (187, 198), (181, 214), (176, 228), (163, 234), (163, 243), (157, 247), (141, 252), (147, 262), (162, 258), (160, 268), (167, 275), (165, 282), (168, 287), (161, 297), (170, 292), (185, 284), (194, 284), (197, 292), (190, 302), (175, 312), (168, 316), (177, 336), (175, 348), (165, 346), (155, 338), (149, 335), (149, 348), (135, 354), (122, 353), (113, 347), (100, 349), (95, 344), (97, 332), (100, 329), (88, 325), (85, 310), (88, 304), (96, 300), (94, 292), (98, 283), (90, 275), (87, 262), (88, 250), (93, 240), (76, 226)]),
    "twig": dict(f="twig_2", y0=157, lubang=True, buang=[[(0, 320), (62, 326), (72, 334), (82, 343), (95, 345), (110, 341), (118, 336), (150, 332), (213, 332), (213, 361), (0, 361)]]),
    "safiria": dict(f="safiria_7", y0=100, buang=[[(191, 300), (285, 300), (285, 392), (199, 392), (194, 350)], [(110, 243), (129, 248), (132, 287), (118, 304), (105, 287)], [(75, 378), (106, 378), (94, 406), (75, 406)]]),
    "valencia": dict(f="valencia_3", y0=120, hitam=[[(110, 290), (192, 285), (205, 470), (208, 506), (133, 506), (120, 420)]]),
    "rolith": dict(f="rolith_6", y0=111, buang=[[(70, 100), (190, 100), (175, 117), (150, 118), (125, 118), (110, 121), (103, 128), (101, 145), (102, 165), (97, 172), (85, 160), (70, 150)], [(138, 105), (192, 105), (192, 132), (172, 124), (150, 116)]]),
    "reens": dict(f="reens_2", y0=122, buang=[[(212, 240), (244, 240), (244, 440), (204, 440)]]),
}
def potong(n, asli, kerja):
    import cv2
    c = NPC[n]; f, y0 = c["f"], c["y0"]; b = os.path.join(kerja, f + ".png"); m = os.path.join(kerja, f + ".npy")
    if not os.path.exists(b):
        a = Image.open(os.path.join(asli, f + ".png")).convert("RGBA"); d = Image.new("RGBA", a.size, "white"); d.alpha_composite(a); Image.fromarray(G.perbesar(np.array(d.convert("RGB").crop((0, y0, *a.size)), np.float32))).save(b)
    im = np.array(Image.open(b)).astype(np.float32)
    if not os.path.exists(m): np.save(m, G.matte(im).astype(np.float16))
    al = np.load(m).astype(np.float32); al = np.clip((al - 0.25) / 0.6, 0, 1); P = lambda q: G.poli([(x, y - y0) for x, y in q], im.shape); mx = im.max(-1)
    for q in c.get("hitam", ()): p = P(q); k = p & (mx < 16); al = np.where(k, 1, np.where(p & (al < 0.9), 0, al))
    for q in c.get("isi", ()): al = np.maximum(al, G.tepi(P(q)))
    if "gelap" in c: q, t = c["gelap"]; al = np.maximum(al, G.tepi(P(q) & (im[..., 1] < t), 1.0))
    if "poli" in c:
        p = P(c["poli"]); z = 2; q = cv2.resize(p.astype(np.uint8), None, fx=1 / z, fy=1 / z, interpolation=cv2.INTER_NEAREST) > 0; g = np.where(q, 3, 2).astype(np.uint8); g[binary_erosion(q, iterations=7)] = 1; g[~binary_dilation(q, iterations=5)] = 0
        s = cv2.resize(im.astype(np.uint8), (q.shape[1], q.shape[0]), interpolation=cv2.INTER_AREA)[..., ::-1].copy(); cv2.setRNGSeed(1); cv2.grabCut(s, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); al = G.tepi(cv2.resize(np.isin(g, (1, 3)).astype(np.float32), (p.shape[1], p.shape[0])) > 0.5, 2.0)
    for q in c.get("buang", ()): al = al * (1 - G.tepi(P(q)))
    if c.get("lubang"): al = np.maximum(al, G.tepi(binary_fill_holes(al > 0.5)))
    L, k = label(al > 0.35); u = np.bincount(L.ravel()); u[0] = 0; al = al * binary_dilation(np.isin(L, np.where(u > 0.02 * u.max())[0]), iterations=3)
    rgb = G.pinggir(im, al); o = np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8); ys, xs = np.where(o[..., 3] > 6); o = Image.fromarray(o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); s = min(1, 1150 / o.height); o = o.resize((int(o.width * s), int(o.height * s)), Image.LANCZOS)
    os.makedirs(os.path.join(A, "npc"), exist_ok=True); o.save(os.path.join(A, "npc", n + ".webp"), "WEBP", quality=92, method=4, exact=True); print(n, o.size, flush=True)
if __name__ == "__main__":
    for n in sys.argv[3:] or NPC: potong(n, *sys.argv[1:3])
