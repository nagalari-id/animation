"""Potong ulang dari screenshot game: gagang + cincin + bulu gelap Exalted Apotheosis, dan armor Pyromancer lengkap dengan lengan + kaki belakang.
Lalu menutup sendi armor: ujung lengan dibulatkan dan disambung kain sampai ke titik sendi di dalam pelindung bahu.   python -I scripts/potong_ulang.py <folder cut> <kelas lama> <public/aqw> <kelas.json>"""
import cv2, json, sys, numpy as np
CUT, LAMA, PUB, KJ = sys.argv[1:5]; INK = (22, 16, 29)
def simpan(p, rgb, a): cv2.imwrite(p, np.dstack([np.where(a[..., None] > 0, rgb, 0), a]).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9])
def lapis(bw, at, x, y):  # menaruh RGBA 'at' di atas kanvas RGBA (premultiplied tidak perlu: alpha biasa)
    h, w = at.shape[:2]; X0, Y0 = max(0, x), max(0, y); X1, Y1 = min(bw.shape[1], x + w), min(bw.shape[0], y + h); s = at[Y0 - y:Y1 - y, X0 - x:X1 - x].astype(np.float32); d = bw[Y0:Y1, X0:X1].astype(np.float32)
    sa, da = s[..., 3:] / 255, d[..., 3:] / 255; oa = sa + da * (1 - sa); c = (s[..., :3] * sa + d[..., :3] * da * (1 - sa)) / np.maximum(oa, 1e-4); bw[Y0:Y1, X0:X1] = np.dstack([c, oa * 255]).round().astype(np.uint8)
# ---------- Exalted Apotheosis ----------
im = cv2.resize(cv2.imread(CUT + "/apotheosis_4x.png"), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); H, W = im.shape[:2]; b = im.astype(int)
P = lambda L: cv2.fillPoly(np.zeros((H, W), np.uint8), [(np.array(L, float) * 2).round().astype(np.int32)], 255) > 0
kol = np.median(im[:, :40].reshape(H, 40, 3), axis=1)[:, None, :]; d = np.abs(b - kol).max(2)
t = (d > 62).astype(np.uint8) * 255; t = cv2.morphologyEx(t, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); t[P([(205, 345), (300, 330), (400, 330), (430, 420), (205, 430)])] = 0
n, l, s, _ = cv2.connectedComponentsWithStats(t, connectivity=8); a = np.isin(l, [i for i in range(1, n) if s[i, 4] >= 3000])
g, r = b[..., 1], b[..., 2]; teal = (g - r > 0.2 * np.maximum(g, 1)) & (g > 14); teal = cv2.morphologyEx(teal.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
gagang = P([(165, 137), (172, 137), (180, 140), (190, 141), (193, 144), (203, 144), (210, 149), (216, 149), (222, 153), (230, 153), (238, 157), (246, 158), (252, 161), (262, 161), (266, 172), (262, 176), (255, 175), (247, 172), (240, 171), (232, 168), (222, 167), (214, 163), (203, 161), (197, 158), (188, 155), (180, 152), (168, 152), (163, 149)])
yy, xx = np.mgrid[0:H, 0:W] / 2.0; e1 = ((xx - 221) / 70) ** 2 + ((yy - 157.5) / 70.5) ** 2; e2 = ((xx - 221.3) / 60) ** 2 + ((yy - 157) / 60) ** 2; cincin = (e1 < 1) & (e2 > 1)
gelap = P([(195, 222), (176, 232), (178, 235), (163, 241), (167, 245), (152, 256), (139, 268), (160, 265), (156, 275), (172, 271), (172, 281), (184, 279), (192, 272), (198, 278), (204, 266), (225, 262), (240, 252), (262, 242), (262, 222), (245, 222), (220, 227)])
gelap |= P([(340, 226), (396, 238), (520, 266), (540, 300), (518, 308), (505, 295), (495, 294), (496, 306), (470, 296), (461, 292), (458, 284), (432, 281), (430, 275), (416, 277), (412, 270), (402, 271), (395, 263), (360, 257), (338, 252)])
gelap |= P([(540, 348), (520, 356), (493, 368), (495, 382), (512, 388), (514, 408), (517, 430), (532, 430), (536, 445), (536, 476), (548, 476), (554, 452), (575, 438), (580, 446), (595, 443), (594, 430), (612, 412), (634, 416), (634, 403), (613, 396), (607, 380), (612, 360), (600, 353), (595, 338), (560, 335)])
a |= gagang | cincin | (gelap & ~teal); a = cv2.GaussianBlur(cv2.morphologyEx(a.astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), (0, 0), .8)
ys, xs = np.where(a > 40); y0, y1, x0, x1 = max(0, ys.min() - 6), ys.max() + 7, max(0, xs.min() - 6), xs.max() + 7; simpan(PUB + "/apotheosis.png", im[y0:y1, x0:x1], a[y0:y1, x0:x1])
print("apotheosis", (x1 - x0, y1 - y0), "genggam px,py =", round((215 * 2 - x0) / (x1 - x0), 4), round(1 - (156 * 2 - y0) / (y1 - y0), 4), "lebar asal", round((x1 - x0) / 2, 1))
# ---------- armor Pyromancer ----------
lama = cv2.imread(LAMA + "/pyromancer.png", -1); p4 = cv2.resize(cv2.imread(CUT + "/pyromancer_4x.png"), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); h, w = lama.shape[:2]
R = cv2.matchTemplate(p4, lama[300:700, 100:400, :3], cv2.TM_SQDIFF); _, _, (mx, my), _ = cv2.minMaxLoc(R); ox, oy = mx - 100, my - 300; print("pyro asal", ox, oy, lama.shape)
KL = json.load(open(LAMA + "/kelas.json")); K = json.load(open(LAMA + "/kelas.json")); py = K["pyro"]
def bag(n, b): return cv2.imread(f"{LAMA}/{n}_{b}.png", -1)
def redup(x, k=(0.66, 0.60, 0.62), dasar=(10, 4, 12)): y = x.copy().astype(np.float32); y[..., :3] = y[..., :3] * k + np.array(dasar); return y.clip(0, 255).astype(np.uint8)
# api di bahu: warna jingga-kuning di atas pelindung bahu
F = p4[max(0, oy):oy + 185, ox:ox + 260].astype(np.float32); f = np.zeros((185, 260, 4), np.uint8); fy = max(0, -oy)
fb = F; lum = fb.max(2); al = np.clip((fb[..., 2] - 95) / 110, 0, 1); yf, xf = np.mgrid[0:fb.shape[0], 0:fb.shape[1]]; Pf = cv2.fillPoly(np.zeros(fb.shape[:2], np.uint8), [(np.array([(56, 28), (125, 16), (128, 60), (112, 80), (100, 72), (90, 54), (86, 60), (95, 82), (66, 80), (66, 62), (56, 60)], float) * 2 - (ox, max(0, oy))).round().astype(np.int32)], 255) > 0
al = cv2.GaussianBlur((al * Pf).astype(np.float32), (0, 0), 1.0); f[fy:fy + fb.shape[0]] = np.dstack([fb, al * 255]).clip(0, 255).astype(np.uint8)[: 185 - fy]
# pelindung bahu depan, dicerminkan jadi yang belakang
bd = bag("pyro", "badan"); bx, by, bw_, bh = [int(round(v)) for v in py["badan"]]
pund = cv2.fillPoly(np.zeros((h, w), np.uint8), [np.array([(100, 214), (100, 80), (250, 60), (275, 120), (262, 200), (250, 246), (218, 274), (196, 236), (180, 216), (150, 200), (122, 217)], np.int32)], 255)
kan = np.zeros((h + 60, w + 120, 4), np.uint8); lapis(kan, bd, bx, by + 60); q = kan[60:, :w].copy(); q[..., 3] = np.minimum(q[..., 3], pund); ps = q[70:280, 95:280]  # kanvas digeser 60 px ke bawah untuk api
bahu = np.zeros((h + 60, w + 120, 4), np.uint8); lapis(bahu, f, 0, 60); api = bahu.copy(); depan = api.copy()
blk = np.zeros_like(bahu); lapis(blk, f, 0, 60); lapis(blk, ps, 95, 130)  # api + pelindung bahu depan
blk = cv2.flip(blk[:, 60:300], 1); ap2 = redup(blk, (0.8, 0.74, 0.74))
BX2 = 385 - (300 - 165) + 8  # sendi belakang x=385, sendi depan x=165
badan = np.zeros((h + 60, w + 120, 4), np.uint8); lapis(badan, ap2, BX2, 8); lapis(badan, f, 0, 60); lapis(badan, bd, bx, by + 60)
ys, xs = np.where(badan[..., 3] > 6); X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; cv2.imwrite(PUB + "/kelas/pyro_badan.png", badan[Y0:Y1, X0:X1]); py["badan"] = [int(X0), int(Y0) - 60, int(X1 - X0), int(Y1 - Y0)]
# ---------- sambungan lengan ----------
S = {"warrior": ((90, 128), (230, 128)), "loo": ((122, 165), (318, 165)), "ap": ((80, 130), (254, 135)), "lr": ((125, 140), (244, 138)), "vhl": ((84, 225), (264, 228)), "cav": ((80, 145), (240, 148)), "pyro": ((165, 216), (380, 222))}
KK = {"loo": (204, 338), "vhl": (164, 352)}
def sambung(n, b, J, lebar=0.92, naik=0.0):
    im = bag(n, b); x, y, bw2, bh2 = K[n][b]; s = im.shape[1] / bw2; A = im[..., 3]; rows = np.where((A > 128).any(1))[0]; r0 = rows[0]; pita = (A[r0 + int(5 * s):r0 + int(13 * s)] > 128).any(0); cs = np.where(pita)[0]; c0, c1 = cs[0], cs[-1]; cx, lw = (c0 + c1) / 2, (c1 - c0) * lebar
    jx, jy = (J[0] - x) * s, (J[1] - y) * s; m = int(lw / 2 + 8 * s); kiri, atas = max(0, int(m - jx)), max(0, int(m - jy)); kanan = max(0, int(jx + m - im.shape[1])); o = np.zeros((im.shape[0] + atas, im.shape[1] + kiri + kanan, 4), np.uint8)
    # bulatkan sudut potongan lurus
    A2 = A.copy(); rr = min((c1 - c0) / 2, 16 * s); Y, X = np.mgrid[0:int(rr) + 1, 0:im.shape[1]]
    for ex, tanda in ((c0 + rr, -1), (c1 - rr, 1)):
        luar = ((X - ex) * tanda > 0) & (((X - ex) ** 2 + (Y - rr) ** 2) > rr * rr); bl = A2[r0:r0 + int(rr) + 1]; bl[luar[: bl.shape[0]]] = 0
    im2 = im.copy(); im2[..., 3] = A2; top = im[r0 + int(4 * s):r0 + int(18 * s)]; ops = top[top[..., 3] > 200][:, :3]; col = np.median(ops, 0) if len(ops) else np.array([40, 40, 40]); col = np.clip(col * 0.95 + 6, 0, 255)
    p1 = (int(jx + kiri), int(jy + atas)); p2 = (int(cx + kiri), int(r0 + 14 * s + atas)); lk = o.copy(); oc = np.zeros((*o.shape[:2], 3), np.uint8); oa = np.zeros(o.shape[:2], np.uint8); L = max(4, int(lw))
    cv2.line(oa, p1, p2, 255, int(L + 5 * s), cv2.LINE_AA); oc[:] = INK; isi = np.zeros_like(oa); cv2.line(isi, p1, p2, 255, L, cv2.LINE_AA); sisi = np.zeros_like(oa); dd = int(L * 0.22); cv2.line(sisi, (p1[0] - dd, p1[1]), (p2[0] - dd, p2[1]), 255, int(L * 0.34), cv2.LINE_AA)
    sisi = np.minimum(sisi, isi); f1 = isi[..., None] / 255.; oc = oc * (1 - f1) + col * f1; f2 = sisi[..., None] / 255.; oc = oc * (1 - f2) + np.clip(col * 1.22 + 6, 0, 255) * f2; lk = np.dstack([oc, oa]).round().astype(np.uint8); lapis(lk, im2, kiri, atas)
    ys, xs = np.where(lk[..., 3] > 6); a0, a1, b0, b1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; cv2.imwrite(f"{PUB}/kelas/{n}_{b}.png", lk[b0:b1, a0:a1]); K[n][b] = [round(x + (a0 - kiri) / s, 2), round(y + (b0 - atas) / s, 2), round((a1 - a0) / s, 2), round((b1 - b0) / s, 2)]
for n, (j1, j2) in S.items(): sambung(n, "lengan", j1); K[n]["bahu"], K[n]["bahu2"] = list(j1), list(j2)
for n, j in KK.items(): sambung(n, "kaki", j, 0.8); K[n]["pinggul"] = list(j)
K["cav"]["pegang"] = [76, 310]; json.dump(K, open(KJ, "w"))
# ---------- gambar pamer Pyromancer: lengan + kaki belakang ----------
o = np.zeros((h + 60, w + 160, 4), np.uint8); ln = bag("pyro", "lengan"); lx, ly, _, _ = KL["pyro"]["lengan"]
lb = np.zeros_like(o); lapis(lb, ln, int(lx), int(ly) + 60); lb = cv2.flip(lb[:, :w], 1); sx = (w - 1 - 165); M = cv2.getRotationMatrix2D((sx, 225 + 60), 7, 0.97); M[0, 2] += 392 - sx; M[1, 2] += 6
lb = cv2.warpAffine(lb, M, (o.shape[1], o.shape[0]), flags=cv2.INTER_AREA); lapis(o, redup(lb), 0, 0)
q = p4[oy if oy > 0 else 0:, :]; pg = lama.copy(); hitam = (pg[..., :3].max(2) < 30) & (pg[..., 3] > 100); reg = cv2.fillPoly(np.zeros((h, w), np.uint8), [np.array([(300, 490), (400, 440), (440, 500), (490, 790), (561, 860), (561, 960), (380, 960), (350, 760), (315, 620)], np.int32)], 255) > 0; hitam &= reg
hm = cv2.GaussianBlur(hitam.astype(np.float32), (0, 0), 1.2)[..., None]; Yk, Xk = np.mgrid[0:h, 0:w].astype(np.float32); tekuk = 0.5 + 0.5 * np.sin(Yk / 21 + Xk / 55); tepi = cv2.distanceTransform(hitam.astype(np.uint8), cv2.DIST_L2, 5)
celana = np.dstack([18 + 7 * tekuk, 13 + 6 * tekuk, 52 + 20 * tekuk]); celana *= np.clip(tepi / 26, 0.55, 1.12)[..., None]; sepatu = Yk > 872 + (Xk - 380) * 0.08
celana = np.where(sepatu[..., None], np.dstack([24 + 0 * Yk, 20 + 0 * Yk, 86 + 0 * Yk]) * np.clip(tepi / 22, 0.6, 1.15)[..., None], celana); sol = hitam & (tepi < 400) & (Yk > 925 - (Xk < 450) * 5); celana = np.where(sol[..., None], np.array([36, 120, 170]), celana)
gr = hitam & (tepi < 4); celana = np.where(gr[..., None], np.array(INK), celana); pg[..., :3] = (pg[..., :3] * (1 - hm) + celana * hm).clip(0, 255).astype(np.uint8)
lapis(o, ap2, BX2, 8); lapis(o, f, 0, 60); lapis(o, pg, 0, 60); ys, xs = np.where(o[..., 3] > 6); cv2.imwrite(PUB + "/pyromancer.png", o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); print("pyromancer", o.shape, xs.min(), xs.max(), ys.min(), ys.max())
