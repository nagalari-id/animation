"""Memotong senjata, armor Warrior, dan Frogzard (gambar AQW Wiki yang sudah diperbesar 4x) untuk film.
Pakai: python -I scripts/potong_senjata.py <folder gambar 4x> <public/aqw> [nama ...]
Hasil: senjata/<nama>.png tegak (ujung di atas) + senjata.json (titik pegang), kelas/warrior_*.png + kelas.json, frogzard.png.
Semua koordinat = piksel gambar wiki asli."""
import sys, os, json, numpy as np, cv2
from PIL import Image, ImageDraw
from scipy.ndimage import label, gaussian_filter, binary_dilation, binary_erosion, binary_opening
SRC, OUT, PILIH = sys.argv[1], sys.argv[2], sys.argv[3:]
S = 4
def buka(n): return np.array(Image.open(f"{SRC}/{n}.png").convert("RGB")).astype(np.float32)
def poly(P, sh):
    m = Image.new("L", (sh[1], sh[0])); ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in P], fill=255); return np.array(m) > 127
def bersih(m, kecil): # buang pulau kecil, tutup lubang sangat kecil
    L, _ = label(m); s = np.bincount(L.ravel()); s[0] = 0; m = (s[L] > kecil); L, _ = label(~m); s = np.bincount(L.ravel()); return m | (s[L] < 260)
def tepi(m, r=1.5): return np.clip((gaussian_filter(m.astype(np.float32), r) - 0.45) / 0.45, 0, 1)

# ---- senjata: src, poligon kasar, latar, arah (pangkal -> ujung), titik pegang
J = {
 "default_sword": dict(src="default-sword-1", latar="putih", arah=[(34, 47), (737, 246)], pegang=(118, 70),
  poli=[[(14, 24), (44, 24), (54, 36), (200, 76), (222, 48), (236, 50), (228, 78), (680, 200), (742, 246), (668, 254), (222, 130), (206, 150), (192, 146), (196, 108), (48, 70), (32, 74), (14, 60)]]),
 "loo_polearm": dict(src="loo_polearm", latar="putih", celah=70, arah=[(16, 73), (1128, 386)], pegang=(372, 170),
  poli=[[(8, 64), (62, 40), (150, 40), (190, 100), (300, 128), (352, 146), (450, 172), (560, 170), (600, 140), (640, 100), (720, 100), (720, 200), (800, 210), (850, 215), (1000, 290), (1140, 385), (1020, 400), (800, 375), (700, 300), (690, 330), (640, 395), (560, 395), (540, 300), (500, 240), (440, 204), (330, 172), (180, 128), (150, 165), (80, 165), (56, 110), (8, 82)]]),
 "blod_axe": dict(src="blinding-light-of-destiny-axe-1", latar="hijau", arah=[(12, 70), (350, 164)], pegang=(92, 92),
  poli=[[(6, 58), (50, 58), (150, 90), (160, 60), (170, 10), (270, 4), (360, 10), (424, 90), (424, 150), (404, 210), (400, 250), (330, 282), (240, 282), (160, 230), (134, 150), (150, 136), (240, 160), (232, 148), (48, 104), (6, 80)]],
  inti=[[(14, 70), (53, 73), (53, 76), (128, 95), (236, 126), (250, 120), (300, 134), (300, 144), (340, 160), (290, 158), (240, 146), (230, 141), (125, 110), (50, 90)]]),
 "cav_greatsword": dict(src="cav_w", latar="putih", luar=1, celah=300, arah=[(20, 30), (742, 231)], pegang=(104, 50), lubang=[(172, 66), (180, 52), (206, 48), (200, 66)],
  poli=[[(13, 24), (24, 13), (38, 13), (52, 25), (110, 38), (160, 54), (172, 52), (184, 43), (204, 45), (212, 40), (218, 41), (212, 29), (234, 29), (250, 39), (268, 36), (276, 48), (354, 71), (362, 77), (374, 77), (663, 160), (745, 232), (690, 240), (634, 251), (568, 232), (556, 226), (548, 226), (264, 145), (254, 143), (240, 142), (228, 140), (224, 133), (198, 134), (182, 123), (194, 116), (186, 108), (190, 96), (184, 88), (170, 84), (130, 72), (100, 64), (50, 47), (28, 50), (20, 42)]]),
 "overfiend": dict(src="vw4", latar="gelap", arah=[(20, 86), (795, 304)], pegang=(128, 117),
  poli=[[(17, 84), (34, 71), (46, 75), (58, 86), (90, 90), (120, 99), (150, 109), (180, 117), (205, 127), (214, 131), (230, 120), (238, 106), (231, 92), (250, 84), (270, 91), (272, 73), (296, 84), (304, 78), (298, 60), (280, 35), (318, 48), (342, 64), (350, 52), (356, 74), (374, 84), (386, 78), (376, 52), (346, 20), (402, 40), (424, 60), (429, 94), (406, 100), (398, 110), (404, 119), (430, 134), (460, 152), (494, 160), (506, 176), (516, 180), (528, 168), (542, 175), (558, 194), (570, 202), (582, 199), (569, 184), (569, 170), (592, 170), (616, 184), (632, 192), (640, 184), (643, 168), (660, 169), (704, 204), (754, 254), (800, 304), (780, 312), (720, 332), (660, 346), (600, 347), (590, 336), (602, 322), (597, 314), (574, 314), (545, 306), (533, 298), (545, 288), (558, 283), (549, 276), (525, 276), (498, 281), (490, 266), (478, 264), (462, 270), (440, 264), (400, 258), (368, 258), (356, 262), (372, 294), (354, 312), (326, 327), (308, 318), (264, 313), (300, 302), (286, 284), (262, 278), (210, 266), (250, 254), (240, 242), (223, 229), (240, 214), (234, 206), (226, 213), (210, 203), (202, 187), (212, 191), (221, 184), (214, 160), (208, 150), (200, 148), (170, 146), (130, 132), (100, 120), (70, 110), (50, 104), (33, 108), (23, 97)]]),
 "loyal_blade": dict(src="lr_blade-of-the-loyal-legion-warrior", latar="abu", arah=[(28, 36), (832, 190)], pegang=(238, 92),
  poli=[[(16, 26), (190, 60), (178, 28), (260, 50), (300, 66), (420, 104), (424, 108), (560, 170), (690, 200), (844, 176), (760, 228), (600, 240), (470, 224), (330, 190), (340, 170), (300, 150), (284, 236), (264, 236), (228, 212), (190, 200), (90, 104), (90, 92), (190, 110), (180, 92), (16, 42)]]),
}
def senjata(n, c):
    im = buka(c["src"]); H, W = im.shape[:2]; P = np.zeros((H, W), bool)
    for q in c["poli"]: P |= poly(q, im.shape)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    if c["latar"] == "putih":
        lat = im.min(-1) > 243; L, _ = label(lat); s = np.bincount(L.ravel()); s[np.unique(L[P])] = s[np.unique(L[P])] if not c.get("luar") else 0; s[np.setdiff1d(np.unique(L[~P]), [0])] = 10 ** 9; lat = (s[L] > c.get("celah", 900)) & lat
        if "lubang" in c: lat |= poly(c["lubang"], im.shape) & (im.min(-1) > 235)
        # bilah abu-abu muda tetap, celah ukiran terbuka
        lat = binary_dilation(lat, iterations=2)
    elif c["latar"] == "hijau":
        lat = (b < 95) & (r < 60) & (g < 95) & (b > r + 4); lat |= (g > r * 1.25) & (g > b * 1.3) & (g < 130)
        for q in c["inti"]: lat &= ~poly(q, im.shape)
        lat = binary_opening(lat, iterations=2); lat = binary_dilation(lat, iterations=2)
    elif c["latar"] == "gelap": # langit malam: warna tepi per baris
        t = np.median(np.concatenate([im[:, :40], im[:, -20:]], 1), 1); lat = (np.abs(im - t[:, None]).max(-1) < 9); lat = binary_opening(lat, iterations=3); L, _ = label(lat); s = np.bincount(L.ravel()); lat = binary_dilation((s[L] > 1200) & lat, iterations=1)
    else:
        d = np.abs(im - 51).max(-1); lat = d < 14; L, _ = label(lat); s = np.bincount(L.ravel()); lat = (s[L] > 500) & lat; lat = binary_dilation(lat, iterations=2)
    m = P & ~lat; m = binary_opening(m, iterations=3) if c["latar"] != "hijau" else m; m = bersih(m, 6000); al = tepi(m)
    # warna tepi diperluas keluar supaya pinggirnya tidak pucat
    dalam = binary_erosion(m, iterations=4); isi = im.copy(); w = dalam.astype(np.float32); num = np.stack([gaussian_filter(im[..., k] * w, 4) for k in range(3)], -1); den = gaussian_filter(w, 4)[..., None]
    isi = np.where(dalam[..., None] | (den < 1e-3), isi, num / np.maximum(den, 1e-3)); gelap = im.sum(-1) < isi.sum(-1); isi = np.where(gelap[..., None], im, isi)
    (x0, y0), (x1, y1) = c["arah"]; a = np.degrees(np.arctan2(y1 - y0, x1 - x0)); R = cv2.getRotationMatrix2D((0, 0), 90 + a, 1.0)
    K = np.array([[0, 0, 1], [W, 0, 1], [0, H, 1], [W, H, 1]], float).T; q = R @ K; mn, mx = q.min(1), q.max(1); R[:, 2] -= mn; ww, hh = np.ceil(mx - mn).astype(int)
    pre = np.dstack([isi * al[..., None], al * 255]); rot = cv2.warpAffine(pre.astype(np.float32), R, (int(ww), int(hh)), flags=cv2.INTER_AREA if False else cv2.INTER_LINEAR)
    A = rot[..., 3:4] / 255; rgb = np.where(A > 1e-3, rot[..., :3] / np.maximum(A, 1e-3), 0); ys, xs = np.where(A[..., 0] > 0.02); X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    p = R @ np.array([c["pegang"][0] * S, c["pegang"][1] * S, 1.0]); o = np.dstack([rgb, A * 255])[Y0:Y1, X0:X1].clip(0, 255).astype(np.uint8)
    k = min(1.0, 1800 / o.shape[0]); o = cv2.resize(o, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    os.makedirs(OUT + "/senjata", exist_ok=True); Image.fromarray(o).save(f"{OUT}/senjata/{n}.png", optimize=True)
    return dict(px=round((p[0] - X0) / (X1 - X0), 4), py=round(1 - (p[1] - Y0) / (Y1 - Y0), 4), asp=round((X1 - X0) / (Y1 - Y0), 4))

# ---- armor Warrior
WR = dict(leher=(176, 112), sol=553, pusat=158, bahu=(84, 152), bahu2=(232, 152), pegang=(84, 300), pinggul=(134, 244), kaki2=0.95)
WP = dict(
 kepala=[(134, 40), (140, 18), (160, 8), (190, 14), (204, 40), (207, 60), (203, 84), (190, 100), (175, 108), (160, 102), (146, 88), (142, 70)],
 badan=[(108, 11), (100, 40), (94, 61), (113, 58), (124, 68), (132, 76), (141, 73), (150, 100), (175, 110), (198, 94), (202, 100), (201, 115), (207, 118), (212, 135), (211, 155), (206, 172), (201, 190), (201, 219), (213, 222), (214, 247), (208, 262), (196, 269), (189, 260), (186, 271), (174, 279), (164, 272), (160, 250), (157, 236), (122, 240), (118, 226), (124, 207), (129, 197), (119, 188), (111, 178), (113, 163), (60, 167), (52, 160), (46, 150), (32, 156), (29, 130), (36, 105), (38, 85), (56, 72), (66, 66), (76, 42)],
 lengan=[(44, 152), (52, 161), (62, 167), (100, 164), (113, 162), (112, 180), (98, 184), (100, 206), (94, 210), (92, 224), (87, 232), (91, 248), (88, 261), (97, 270), (102, 288), (94, 302), (93, 315), (78, 318), (71, 308), (56, 308), (49, 299), (44, 293), (44, 272), (40, 255), (40, 243), (44, 234), (40, 220), (31, 222), (31, 214), (35, 212), (29, 199), (39, 186), (40, 173), (49, 173)],
 kaki=[(121, 226), (157, 226), (161, 250), (160, 290), (154, 316), (143, 345), (136, 359), (129, 362), (128, 388), (120, 399), (107, 419), (101, 438), (93, 444), (92, 458), (95, 475), (93, 492), (89, 510), (96, 535), (96, 545), (80, 555), (60, 558), (38, 550), (34, 535), (37, 517), (42, 500), (46, 484), (45, 468), (56, 455), (59, 420), (60, 380), (61, 362), (76, 346), (87, 338), (90, 322), (86, 315), (92, 290), (100, 268), (108, 240)])
def warrior():
    im = buka("warrior-armor-2"); H, W = im.shape[0] // S, im.shape[1] // S; lat = im.min(-1) > 240; L, _ = label(lat); s = np.bincount(L.ravel()); lat = binary_dilation((s[L] > 1500) & lat, iterations=2)
    # bayangan di lantai: abu-abu netral di sekitar sepatu
    y = np.arange(H * S)[:, None] / S; sd = (im.max(-1) - im.min(-1) < 9) & (y > 470) & (im.mean(-1) > 40); lat |= binary_dilation(binary_opening(sd, iterations=3), iterations=1)
    hitam = binary_opening(im.max(-1) < 10, iterations=8); L, _ = label(hitam); s = np.bincount(L.ravel()); s[0] = 0; hitam = binary_dilation(s[L] > 60000, iterations=5) # sisi kanan gambar wiki hitam polos
    meta = {k: list(v) if isinstance(v, tuple) else v for k, v in WR.items()}; kep = poly(WP["kepala"], im.shape); K = 3
    bagian = {}
    for bg in ("badan", "lengan", "kaki"):
        m = poly(WP[bg], im.shape) & ~lat & ~hitam
        if bg == "badan": m &= ~kep
        if bg == "kaki": m &= ~binary_dilation(binary_opening((im[..., 0] > 170) & (im[..., 0] > im[..., 2] * 1.45), iterations=3), iterations=7) # tangan yang ikut terpotong
        bagian[bg] = [im.copy(), bersih(m, 5000)]
    # pelindung bahu kanan = salinan kiri yang dicerminkan, diperkecil, dan digelapkan (menggantikan bagian yang hitam)
    rgb, m = bagian["badan"]; pad = poly([(108, 11), (94, 61), (113, 58), (128, 70), (143, 105), (143, 152), (113, 162), (60, 167), (46, 150), (32, 156), (29, 130), (36, 105), (38, 85), (66, 66), (76, 42)], im.shape) & m
    sx, sy = 0.70, 0.92; M = np.array([[-sx, 0, (224 + 107 * sx) * S], [0, sy, (30 - 12 * sy) * S]], np.float32); q = cv2.warpAffine(rgb, M, (im.shape[1], im.shape[0]), flags=cv2.INTER_AREA); qm = cv2.warpAffine(pad.astype(np.float32), M, (im.shape[1], im.shape[0])) > 0.5
    kulit = kep & ~m; belakang = qm & ~m; rgb = np.where(belakang[..., None], q * np.array([0.62, 0.62, 0.7]), rgb); bagian["badan"] = [rgb, m | (belakang & ~kulit)]
    # kerah di balik dagu diisi supaya leher tidak bolong
    ker = poly([(142, 74), (150, 100), (175, 112), (200, 96), (202, 84), (196, 70), (150, 66)], im.shape) & ~bagian["badan"][1]; bagian["badan"][0] = np.where(ker[..., None], np.array([44, 28, 22], np.float32), bagian["badan"][0]); bagian["badan"][1] = bagian["badan"][1] | ker
    os.makedirs(OUT + "/kelas", exist_ok=True)
    for bg, (c, m) in bagian.items():
        c = 255 * (c.clip(0, 255) / 255) ** 0.88; o = np.dstack([c, tepi(m) * 255]).clip(0, 255).astype(np.uint8); o = cv2.resize(o, (W * K, H * K), interpolation=cv2.INTER_AREA)
        ys, xs = np.where(o[..., 3] > 6); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; Image.fromarray(o[y0:y1, x0:x1]).save(f"{OUT}/kelas/warrior_{bg}.png", optimize=True); meta[bg] = [round(v / K, 2) for v in (x0, y0, x1 - x0, y1 - y0)]
    f = "src/videos/aqw/kelas.json"; k = json.load(open(f)); k["warrior"] = json.loads(json.dumps(meta, default=float)); json.dump(k, open(f, "w"))

FZ = [(24, 211), (28, 200), (42, 182), (52, 181), (73, 159), (106, 135), (119, 114), (143, 89), (145, 90), (138, 119), (160, 113), (196, 115), (215, 103), (217, 104), (201, 138), (240, 126), (268, 131), (280, 141), (262, 141), (231, 152), (252, 158), (266, 178), (246, 178), (242, 181), (258, 188), (266, 201), (252, 199), (246, 206), (248, 219), (300, 215), (340, 218), (372, 232), (398, 254), (411, 272), (380, 268), (330, 265), (290, 278), (264, 286), (300, 297), (308, 294), (314, 315), (311, 330), (302, 358), (301, 376), (293, 380), (292, 390), (303, 410), (244, 454), (258, 412), (194, 432), (228, 394), (256, 378), (270, 360), (288, 320), (252, 321), (240, 336), (228, 335), (218, 326), (204, 350), (190, 372), (178, 386), (91, 391), (98, 375), (128, 362), (168, 351), (192, 325), (166, 316), (144, 324), (128, 318), (121, 298), (126, 280), (138, 266), (122, 257), (96, 258), (77, 273), (66, 266), (62, 272), (52, 248), (50, 226), (30, 226)]
def frogzard():
    im = buka("frogzard"); m = poly(FZ, im.shape); r, g, b = im[..., 0], im[..., 1], im[..., 2]
    rumput = (g > r * 1.25) & (g > b * 1.6) & (g > 60); bata = (r > g * 1.12) & (r > 150) & (b < g) & (np.arange(im.shape[0])[:, None] < 175 * S); bata |= (r > g * 1.2) & (np.arange(im.shape[1])[None] > 180 * S) & (np.arange(im.shape[0])[:, None] < 215 * S); d = binary_erosion(m, iterations=26); m &= ~((rumput | bata) & ~d); m = bersih(binary_opening(m, iterations=2), 9000)
    kaki = poly([(121, 298), (126, 280), (138, 266), (150, 270), (160, 290), (186, 300), (204, 300), (222, 330), (204, 352), (190, 374), (178, 388), (90, 392), (96, 374), (128, 360), (168, 350), (192, 325), (166, 316), (144, 326), (126, 320)], im.shape) & (im.max(-1) < 24) & m
    kd = binary_erosion(kaki, iterations=7); im = np.where(kd[..., None], np.array([34, 74, 60], np.float32), im) # kaki belakang yang hitam polos diberi warna gelapnya
    o = np.dstack([im, tepi(m) * 255]).clip(0, 255).astype(np.uint8); o = cv2.resize(o, None, fx=0.6, fy=0.6, interpolation=cv2.INTER_AREA); ys, xs = np.where(o[..., 3] > 6); Image.fromarray(o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).save(f"{OUT}/frogzard.png", optimize=True)

f = "src/videos/aqw/senjata.json"; meta = json.load(open(f)) if os.path.exists(f) else {}
for n, c in J.items():
    if (not PILIH or n in PILIH) and os.path.exists(f"{SRC}/{c['src']}.png"): meta[n] = senjata(n, c); print(n, meta[n], flush=True)
json.dump(meta, open(f, "w"), default=float)
if not PILIH or "warrior" in PILIH: warrior(); print("warrior")
if (not PILIH or "frogzard" in PILIH) and os.path.exists(f"{SRC}/frogzard.png"): frogzard(); print("frogzard")
