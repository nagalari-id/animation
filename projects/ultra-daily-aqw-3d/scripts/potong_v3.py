"""Aset versi 3 dari gambar AQW Wiki (4x): armor Void Highlord + Chaos Avenger, Neveya, Scroll of Enrage, ikon skill.
Pakai: python -I scripts/potong_v3.py <folder gambar 4x> <public/aqw>. Koordinat = piksel gambar wiki asli."""
import sys, json, numpy as np, cv2
from PIL import Image, ImageDraw
from scipy.ndimage import label, gaussian_filter, binary_erosion, binary_dilation, binary_opening
SRC, OUT = sys.argv[1:3]; S, K = 4, 3
buka = lambda n: np.array(Image.open(f"{SRC}/{n}.png").convert("RGB")).astype(np.float32)
def poly(P, sh): m = Image.new("L", (sh[1], sh[0])); ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in P], fill=255); return np.array(m) > 127
def bersih(m, kecil): L, _ = label(m); s = np.bincount(L.ravel()); s[0] = 0; m = s[L] > kecil; L, _ = label(~m); s = np.bincount(L.ravel()); return m | (s[L] < 260)
tepi = lambda m, r=1.5: np.clip((gaussian_filter(m.astype(np.float32), r) - 0.45) / 0.45, 0, 1)
def simpan(f, rgb, m, gamma=1.0, k=K):
    rgb = 255 * (rgb.clip(0, 255) / 255) ** gamma; o = np.dstack([rgb, tepi(m) * 255]).clip(0, 255).astype(np.uint8); o = cv2.resize(o, (o.shape[1] * k // S, o.shape[0] * k // S), interpolation=cv2.INTER_AREA)
    ys, xs = np.where(o[..., 3] > 6); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; Image.fromarray(o[y0:y1, x0:x1]).save(f"{OUT}/{f}.png", optimize=True); return [round(v / k, 2) for v in (x0, y0, x1 - x0, y1 - y0)]
A = {
"vhl": dict(src="vhl2", gamma=0.72, leher=(181, 214), sol=622, pusat=180, bahu=(84, 250), bahu2=(262, 250), pegang=(82, 382), pinggul=(124, 386), kaki2=0.95,
 kepala=[(141, 150), (146, 130), (160, 120), (185, 120), (200, 131), (208, 152), (207, 176), (203, 202), (192, 208), (178, 210), (160, 202), (150, 190), (142, 175)],
 badan=[(26, 50), (36, 72), (43, 106), (42, 140), (51, 168), (60, 146), (61, 134), (84, 92), (104, 78), (117, 62), (124, 56), (128, 60), (122, 80), (110, 96), (100, 116), (98, 132), (104, 150), (112, 156), (120, 160), (118, 140), (116, 131), (124, 142), (133, 143), (138, 150), (133, 156), (131, 186), (138, 190), (141, 160), (150, 190), (165, 206), (185, 214), (204, 206), (206, 180), (212, 156), (222, 148), (218, 160), (226, 146), (228, 162), (240, 150), (241, 130), (222, 100), (216, 74), (220, 47), (226, 68), (233, 83), (240, 60), (248, 54), (246, 82), (253, 112), (262, 130), (270, 147), (278, 182), (290, 140), (306, 116), (322, 104), (308, 134), (298, 164), (283, 204), (290, 210), (294, 226), (285, 238), (292, 252), (286, 255), (262, 253), (258, 271), (240, 264), (228, 262), (214, 264), (208, 278), (201, 296), (201, 312), (215, 334), (216, 345), (205, 352), (208, 380), (210, 556), (202, 561), (188, 560), (180, 556), (170, 563), (160, 562), (160, 570), (140, 582), (112, 583), (128, 504), (138, 440), (146, 400), (150, 356), (143, 344), (130, 330), (133, 308), (138, 302), (133, 288), (140, 285), (120, 274), (112, 262), (92, 246), (64, 254), (40, 254), (32, 249), (42, 240), (30, 220), (34, 206), (43, 200), (32, 165), (31, 100)],
 jubah=[(130, 316), (108, 352), (80, 402), (56, 436), (22, 513), (40, 496), (50, 500), (52, 548), (60, 552), (74, 520), (80, 478), (100, 430), (136, 400), (144, 350)], jw=(22, 31, 34),
 lengan=[(62, 246), (66, 258), (46, 272), (40, 290), (43, 305), (49, 308), (46, 318), (58, 350), (59, 372), (62, 390), (74, 399), (90, 401), (102, 397), (104, 380), (100, 360), (102, 350), (93, 349), (92, 338), (97, 324), (103, 312), (111, 302), (110, 292), (116, 280), (113, 262), (112, 246)],
 kaki=[(106, 352), (122, 344), (136, 360), (138, 398), (146, 415), (145, 430), (136, 456), (113, 490), (104, 514), (101, 530), (108, 545), (108, 562), (102, 574), (107, 600), (106, 622), (95, 627), (86, 622), (84, 616), (62, 612), (50, 602), (57, 570), (55, 556), (62, 524), (74, 498), (77, 480), (75, 455), (78, 415), (82, 402), (96, 396)]),
"cav": dict(src="cav2", gamma=0.62, leher=(177, 118), sol=557, pusat=172, bahu=(76, 172), bahu2=(246, 168), pegang=(70, 300), pinggul=(124, 276), kaki2=0.95,
 kepala=[(134, 46), (141, 30), (160, 20), (180, 21), (198, 34), (206, 60), (208, 88), (200, 101), (187, 113), (176, 118), (165, 113), (150, 99), (143, 82), (136, 70)],
 badan=[(69, 48), (71, 66), (78, 88), (90, 93), (100, 88), (105, 62), (122, 82), (128, 100), (131, 88), (142, 84), (152, 98), (166, 116), (178, 120), (202, 100), (208, 88), (212, 104), (220, 112), (224, 100), (232, 104), (242, 100), (237, 62), (247, 80), (256, 106), (251, 130), (258, 146), (260, 180), (246, 186), (236, 180), (230, 166), (227, 150), (221, 172), (212, 190), (207, 212), (212, 224), (204, 236), (206, 250), (216, 266), (224, 280), (230, 302), (213, 334), (204, 330), (200, 272), (190, 266), (166, 268), (150, 262), (120, 256), (108, 262), (108, 250), (118, 248), (132, 246), (120, 238), (104, 216), (126, 226), (126, 200), (118, 176), (110, 194), (104, 176), (60, 184), (36, 172), (46, 150), (46, 120), (58, 112), (55, 80)],
 rantai=[(136, 262), (212, 262), (212, 336), (200, 350), (160, 362), (148, 360), (146, 332), (136, 334)],
 lengan=[(60, 160), (104, 160), (104, 190), (97, 200), (98, 235), (92, 262), (96, 284), (92, 296), (98, 326), (88, 328), (62, 314), (51, 302), (54, 272), (58, 262), (50, 244), (42, 252), (33, 222), (30, 208), (28, 192), (19, 175), (46, 186), (60, 186)],
 kaki=[(108, 252), (150, 256), (152, 300), (150, 356), (138, 372), (134, 388), (120, 406), (100, 440), (96, 456), (105, 482), (98, 492), (106, 520), (108, 542), (98, 556), (78, 560), (44, 552), (37, 540), (38, 526), (46, 500), (50, 490), (43, 480), (58, 450), (61, 430), (55, 372), (62, 350), (88, 336), (104, 338), (106, 328), (102, 318), (110, 296), (104, 270)]),
}
f = "src/videos/aqw/kelas.json"; meta = json.load(open(f))
for n, c in A.items():
    im = buka(c["src"]); r, g, b = im[..., 0], im[..., 1], im[..., 2]; sh = im.shape; mx = im.max(-1); M = {k: list(c[k]) if isinstance(c[k], tuple) else c[k] for k in ("leher", "sol", "pusat", "bahu", "bahu2", "pegang", "pinggul", "kaki2")}; kep = poly(c["kepala"], sh)
    if n == "vhl":
        lat = im.min(-1) > 238; L, _ = label(lat); s = np.bincount(L.ravel()); lat = binary_dilation((s[L] > 900) & lat, iterations=2)
        lat |= (mx - im.min(-1) < 7) & (im.mean(-1) > 52) & (np.arange(sh[0])[:, None] > 548 * S) # bayangan di lantai
    else:
        t = np.median(np.concatenate([im[:, :30], im[:, -30:]], 1), 1); t = np.stack([gaussian_filter(t[:, k], 8) for k in range(3)], 1); lat = np.abs(im - t[:, None]).max(-1) < 7; lat = binary_opening(lat, iterations=3); L, _ = label(lat); s = np.bincount(L.ravel()); lat = (s[L] > 900) & lat
    for bg in ("badan", "lengan", "kaki"):
        P0 = poly(c[bg], sh); m = P0 & ~(lat if n == "vhl" else lat & ~binary_erosion(P0, iterations=11)); q = im.copy()
        if bg == "badan":
            m &= ~kep
            if "jubah" in c: # jubah belakang disambung di balik lengan
                j = poly(c["jubah"], sh) & ~lat & ~m; asli = j & (mx < 70) & (r < g + 6); q = np.where((j & ~asli)[..., None], np.array(c["jw"], np.float32), q); m |= j
                hitam = binary_erosion(m & (mx < 9) & poly([(215, 40), (330, 40), (330, 210), (275, 210), (215, 150)], sh), iterations=7); q = np.where(hitam[..., None], np.array([44, 20, 20], np.float32), q) # tanduk sisi jauh
            if "rantai" in c: k = binary_dilation(poly(c["rantai"], sh) & (mx > 62), iterations=4); m = (m & ~poly([(140, 268), (206, 268), (206, 336), (212, 362), (140, 362)], sh)) | k | (m & poly([(200, 262), (232, 262), (232, 340), (206, 336)], sh))
        m = bersih(m, 3000); M[bg] = siman = simpan(f"kelas/{n}_{bg}", q, m, c["gamma"])
    meta[n] = M
json.dump(json.loads(json.dumps(meta, default=float)), open(f, "w"))
# Neveya (NPC pembuat scroll di /join spellcraft)
im = buka("nev1"); N = [(56, 176), (55, 160), (62, 150), (68, 149), (64, 160), (75, 154), (100, 151), (112, 158), (110, 145), (119, 154), (121, 166), (128, 178), (124, 186), (126, 204), (130, 214), (124, 218), (118, 206), (114, 216), (112, 228), (108, 224), (122, 232), (128, 246), (140, 266), (150, 274), (158, 294), (163, 318), (159, 344), (150, 368), (145, 350), (140, 338), (132, 343), (126, 337), (124, 328), (126, 320), (122, 306), (124, 290), (130, 280), (116, 262), (112, 256), (108, 262), (110, 280), (116, 284), (112, 300), (118, 312), (128, 344), (134, 362), (142, 372), (150, 388), (162, 400), (160, 430), (166, 446), (162, 464), (150, 473), (132, 474), (126, 462), (130, 448), (134, 434), (140, 420), (142, 405), (124, 396), (114, 385), (124, 430), (122, 446), (110, 456), (90, 455), (68, 450), (40, 450), (36, 442), (38, 430), (48, 382), (60, 330), (64, 312), (62, 298), (68, 280), (64, 264), (55, 254), (56, 246), (66, 240), (68, 230), (70, 232), (72, 222), (62, 224), (56, 212), (50, 206), (48, 190), (52, 178)]
kayu = binary_opening((im[..., 0] > im[..., 2] * 1.22) & (im[..., 1] > im[..., 2] * 0.97) & (im[..., 0] > im[..., 1] * 1.12) & (im.max(-1) < 118) & (im.max(-1) > 34), iterations=3); m = bersih(poly(N, im.shape) & ~binary_dilation(kayu, iterations=2), 3000); mm = simpan("neveya", im, m, 0.9, 4); print("neveya", mm)
# lambang di layar Scroll of Enrage -> gulungan (dilukis di cast.ts); hanya bagian gulungannya
s = buka("scroll"); o = cv2.resize(s, None, fx=0.75, fy=0.75, interpolation=cv2.INTER_AREA); Image.fromarray(o.clip(0, 255).astype(np.uint8)).save(f"{OUT}/enrage.png", optimize=True)
for n in ("VHL1", "VHL2", "VHL3", "VHL4", "Skill310", "Skill311", "Skill312", "Skill313"):
    im = buka(n); g = Image.new("L", (im.shape[1], im.shape[0])); ImageDraw.Draw(g).rounded_rectangle([14, 6, im.shape[1] - 14, im.shape[0] - 6], 84, fill=255); Image.fromarray(np.dstack([im, np.array(g)]).clip(0, 255).astype(np.uint8)).resize((166, 154), 1).save(f"{OUT}/ikon/{n}.png", optimize=True)
W = Image.new("RGB", (1500, 1100), (110, 190, 182)); x = 5
for n in A:
    for bg in ("badan", "lengan", "kaki"): i = Image.open(f"{OUT}/kelas/{n}_{bg}.png"); i.thumbnail((420, 760)); W.paste(i, (x, 5), i); x += i.width + 5
i = Image.open(f"{OUT}/neveya.png"); i.thumbnail((300, 560)); W.paste(i, (min(x, 1200), 520), i); i = Image.open(f"{OUT}/enrage.png"); i.thumbnail((260, 260)); W.paste(i, (5, 820))
for k, n in enumerate(("LRA1", "VHL1", "VHL2", "Skill310", "Skill311", "Skill313")): i = Image.open(f"{OUT}/ikon/{n}.png"); print(n, i.size, i.mode); i.thumbnail((130, 130)); W.paste(i, (300 + k * 140, 850), i.convert("RGBA"))
W.save(sys.argv[3], quality=90)
