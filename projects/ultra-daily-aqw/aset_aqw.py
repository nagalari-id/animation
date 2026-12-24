# -*- coding: utf-8 -*-
"""Aset tambahan video Ultra Daily: boss, drone, orb, pedang, perisai, dan latar arena.
Didaftarkan ke mesin skill stikman-cerita tanpa mengubah berkas skill."""
import math
import benda as BD
import dunia as DN
from stik import *

OW = 5.0
API = (255, 120, 50)


def pts(f, l):
    return [f(*p) for p in l]


def mata(c, f, s, x=34, y=-20, warna=(255, 236, 120), r=17):
    for sx in (-1, 1):
        c.poly(pts(f, [(sx * (x - r), y + 2), (sx * (x + r), y - r), (sx * (x + r * .7), y + r * .8)]), warna, 4 * s)
        c.ell(*f(sx * (x + 3), y - 1), 5 * s, 6 * s, OUT)


def mulut(c, f, s, y=28):
    c.poly(pts(f, [(-34, y - 6), (34, y - 6), (22, y + 16), (-22, y + 16)]), MERAH_TUA, 4 * s)
    for x in (-20, 0, 20):
        c.poly(pts(f, [(x - 8, y - 5), (x + 8, y - 5), (x, y + 6)]), PUTIH)


def bob(f, t, amp=9):
    dy = math.sin(t * 2.6) * amp
    return lambda x, y: f(x, y + dy)


def ezrajal(c, f, s, t, **k):
    f = bob(f, t)
    for a in range(12):                                    # cakram jam di punggung
        q = a * math.pi / 6 + t * .5
        c.line(pts(f, [(math.cos(q) * 138, -40 + math.sin(q) * 138), (math.cos(q) * 164, -40 + math.sin(q) * 164)]), KUNING, 12 * s)
    c.ell(*f(0, -40), 138 * s, 138 * s, (255, 232, 160), OW * s)
    c.blob(pts(f, [(0, -90), (74, -20), (120, 150), (60, 176), (0, 150), (-60, 176), (-120, 150), (-74, -20)]), UNGU_TUA, OW * s)
    c.line(pts(f, [(0, 40), (0, 146)]), KUNING, 9 * s)
    c.blob(pts(f, [(0, -132), (70, -90), (74, -20), (40, 34), (-40, 34), (-74, -20), (-70, -90)]), UNGU, OW * s)
    c.ell(*f(0, -28), 56 * s, 50 * s, (50, 40, 90), OW * s)
    mata(c, f, s, 26, -34, r=15)
    for sx in (-1, 1):
        c.ell(*f(sx * 128, 66 + math.sin(t * 4 + sx) * 10), 26 * s, 26 * s, UNGU, OW * s)


def warden(c, f, s, t, **k):
    f = bob(f, t, 5)
    for sx in (-1, 1):
        c.tube(f(sx * 40, 110), f(sx * 46, 172), 40 * s, ABU_TUA, 5 * s)
        c.ell(*f(sx * 104, -4), 48 * s, 42 * s, BIRU, OW * s)
    c.blob(pts(f, [(-92, -30), (92, -30), (76, 110), (0, 136), (-76, 110)]), ABU, OW * s, n=5)
    c.poly(pts(f, [(0, 0), (26, 34), (0, 80), (-26, 34)]), KUNING, 4 * s)
    for sx in (-1, 1):
        c.poly(pts(f, [(sx * 40, -130), (sx * 104, -190), (sx * 70, -90)]), KUNING, OW * s)
    c.blob(pts(f, [(0, -160), (62, -130), (66, -60), (36, -14), (-36, -14), (-66, -60), (-62, -130)]), (150, 160, 184), OW * s)
    c.poly(pts(f, [(-52, -96), (52, -96), (46, -58), (-46, -58)]), OUT)
    mata(c, f, s, 24, -76, (255, 110, 90), 13)
    q = lambda x, y: f(-132 + x, 46 + y)
    perisai(c, q, s * 1.5, t, rel=1.5)
    g = lambda x, y: f(140 + x, 60 + y)
    c.line(pts(g, [(0, 90), (0, -150)]), COKLAT_TUA, 14 * s)
    c.rect(*g(-52, -190), *g(52, -120), ABU_TUA, OW * s, r=10 * s)


def engineer(c, f, s, t, **k):
    f = bob(f, t, 6)
    n = 10
    p = []
    for i in range(n * 4):                                 # roda gigi di punggung
        r = 160 if i % 4 < 2 else 130
        a = i * 2 * math.pi / (n * 4) + t * .6
        p.append((math.cos(a) * r, -20 + math.sin(a) * r))
    c.poly(pts(f, p), ORANYE, OW * s)
    for sx in (-1, 1):
        c.tube(f(sx * 36, 110), f(sx * 42, 172), 34 * s, ABU_TUA, 5 * s)
        c.tube(f(sx * 86, 20), f(sx * 138, 70 + math.sin(t * 5 + sx) * 12), 28 * s, ABU_TUA, 5 * s)
        c.ell(*f(sx * 142, 80 + math.sin(t * 5 + sx) * 12), 28 * s, 28 * s, KUNING, OW * s)
    c.rect(*f(-88, -10), *f(88, 124), (110, 150, 170), OW * s, r=22 * s)
    c.ell(*f(0, 56), 34 * s, 34 * s, (120, 240, 230), OW * s)
    c.rect(*f(-76, -132), *f(76, -18), (150, 190, 204), OW * s, r=24 * s)
    c.line(pts(f, [(0, -132), (0, -170)]), OUT, 7 * s)
    c.ell(*f(0, -176), 13 * s, 13 * s, MERAH if int(t * 4) % 2 else KUNING, 4 * s)
    mata(c, f, s, 32, -86, (255, 236, 120), 17)
    c.rect(*f(-36, -52), *f(36, -34), PUTIH, 4 * s, r=4 * s)
    for x in (-18, 0, 18):
        c.line(pts(f, [(x, -52), (x, -34)]), OUT, 3 * s)


def lidah_api(f, r, y0, t, n=9):
    p = []
    for i in range(n):
        a = -math.pi + i * math.pi / (n - 1)
        rr = r * (1.5 + .16 * math.sin(t * 9 + i * 2)) if i % 2 else r * 1.02
        p.append(f(math.cos(a) * rr * .95, y0 + math.sin(a) * rr))
    return p


def tyndarius(c, f, s, t, **k):
    f = bob(f, t)
    for sx in (-1, 1):                                     # sayap api
        w = math.sin(t * 4) * 14
        c.poly(pts(f, [(sx * 50, 10), (sx * 130, -130 + w), (sx * 200, -110 + w), (sx * 168, -56 + w), (sx * 196, -16 + w), (sx * 146, 10), (sx * 150, 54), (sx * 70, 70)]), API, OW * s)
    c.blob(pts(f, [(0, -30), (80, 0), (72, 110), (24, 170), (-24, 170), (-72, 110), (-80, 0)]), MERAH_TUA, OW * s)
    c.poly(pts(f, [(0, 30), (30, 66), (0, 120), (-30, 66)]), KUNING, 4 * s)
    top = lidah_api(f, 78, -60, t)
    c.poly(top + pts(f, [(70, 0), (34, 34), (-34, 34), (-70, 0)]), ORANYE, OW * s)
    c.blob(pts(f, [(0, -96), (52, -70), (56, -16), (0, 24), (-56, -16), (-52, -70)]), KUNING, 4 * s)
    mata(c, f, s, 26, -50, PUTIH, 15)
    mulut(c, f, s * .8, -12)


def _drone(c, f, s, t, col, ikon):
    f = bob(f, t, 8)
    for sx in (-1, 1):
        c.line(pts(f, [(sx * 34, -14), (sx * 66, -40)]), OUT, 8 * s)
        w = 34 * abs(math.cos(t * 24)) + 8
        c.ell(*f(sx * 66, -46), w * s, 7 * s, PUTIH, 4 * s)
    c.ell(*f(0, 0), 48 * s, 42 * s, col, OW * s)
    ikon(f)


def drone_def(c, f, s, t, **k):
    _drone(c, f, s, t, BIRU, lambda g: perisai(c, lambda x, y: g(x, y + 2), s * .6, t, rel=.6, col=PUTIH))


def drone_atk(c, f, s, t, **k):
    def ik(g):
        c.line(pts(g, [(-16, 18), (16, -18)]), PUTIH, 9 * s)
        c.line(pts(g, [(16, 18), (-16, -18)]), PUTIH, 9 * s)
    _drone(c, f, s, t, MERAH, ik)


def orb(c, f, s, t, **k):
    f = bob(f, t, 8)
    c.poly(lidah_api(f, 46, 0, t) + pts(f, [(44, 20), (0, 48), (-44, 20)]), API, OW * s)
    c.ell(*f(0, 2), 36 * s, 36 * s, KUNING, OW * s)
    c.ell(*f(-10, -10), 9 * s, 9 * s, PUTIH)


def pedang(c, f, s, t, **k):
    c.poly(pts(f, [(-15, -30), (15, -30), (19, -150), (0, -196), (-19, -150)]), (255, 232, 140), OW * s)
    c.poly(pts(f, [(0, -34), (13, -34), (16, -148), (0, -186)]), ORANYE)
    c.line(pts(f, [(0, -40), (0, -150)]), PUTIH, 5 * s)
    c.poly(pts(f, [(-46, -44), (0, -28), (46, -44), (38, -16), (-38, -16)]), UNGU, OW * s)
    c.tube(f(0, -12), f(0, 24), 12 * s, UNGU_TUA, 4 * s)
    c.ell(*f(0, -26), 9 * s, 9 * s, (120, 240, 230), 3 * s)


def perisai(c, f, s, t, rel=1.0, col=BIRU, **k):
    p = [(0, -44), (38, -30), (34, 14), (0, 44), (-34, 14), (-38, -30)]
    c.poly([f(x * rel, y * rel) for x, y in p], col, 4.5 * s)
    c.line([f(0, -26 * rel), f(0, 26 * rel)], KUNING, 8 * s)
    c.line([f(-20 * rel, -8 * rel), f(20 * rel, -8 * rel)], KUNING, 8 * s)


def insignia(c, f, s, t, warna=KUNING, **k):
    col = tuple(warna)
    c.poly(pts(f, [(-24, 20), (-34, 74), (-10, 60), (0, 78), (10, 60), (34, 74), (24, 20)]), MERAH, 4 * s)
    c.ell(*f(0, 0), 46 * s, 46 * s, col, OW * s)
    c.poly([f(math.cos(-math.pi / 2 + i * math.pi / 5) * (30 if i % 2 == 0 else 13), math.sin(-math.pi / 2 + i * math.pi / 5) * (30 if i % 2 == 0 else 13)) for i in range(10)], PUTIH, 3 * s)


def aura_api(c, f, s, t, **k):
    c.poly(lidah_api(f, 170, -40, t, 13) + pts(f, [(180, 90), (120, 220), (-120, 220), (-180, 90)]), (255, 170, 80), OW * s)
    c.poly(lidah_api(f, 128, -20, t * 1.2 + 1, 11) + pts(f, [(136, 80), (90, 210), (-90, 210), (-136, 80)]), KUNING_MUDA)


for fn in (ezrajal, warden, engineer, tyndarius, drone_def, drone_atk, orb, pedang, perisai, insignia, aura_api):
    BD.BENDA[fn.__name__] = fn

TEMA = {"ungu": ((92, 74, 160), (188, 160, 226), (138, 118, 190)), "biru": ((66, 106, 170), (172, 208, 240), (116, 150, 200)),
        "hijau": ((54, 124, 130), (176, 226, 214), (108, 168, 164)), "api": ((150, 54, 60), (255, 184, 120), (196, 104, 90))}


def arena_b(c, t, o):
    a, b, p = TEMA.get(o.get("tema", "ungu"), TEMA["ungu"])
    c.gradient(a, b)
    c.set_depth(.45)
    for x in range(-1500, 1501, 500):                      # lengkung jauh
        c.rect(x - 170, -760, x + 170, 60, mix(a, b, .45), 0, r=170)
    c.set_depth(.75)
    for x in range(-1450, 1451, 580):                      # pilar
        c.rect(x - 52, -1500, x + 52, 20, p, 4)
        c.rect(x - 74, -40, x + 74, 24, terang(p, .2), 4, r=8)
        c.poly([(x - 20, -430), (x + 20, -430), (x + 9, -370), (x - 9, -370)], COKLAT_TUA, 4)
        w = math.sin(t * 9 + x) * 6
        c.blob([(x, -520 - w), (x + 26, -462), (x + 14, -430), (x - 14, -430), (x - 26, -462)], ORANYE, 4)
        c.ell(x, -450, 10, 14, KUNING)
    c.set_depth(1.0)
    lt = mix(b, (255, 255, 255), .35)
    c.rect(-3200, 0, 3200, 1800, lt)
    c.line([(-3200, 0), (3200, 0)], OUT, 4)
    for y in (110, 280, 520):
        c.line([(-3200, y), (3200, y)], mix(lt, a, .3), 4)
    for x in range(-3000, 3001, 300):
        c.line([(x, 2), (x * 1.9, 900)], mix(lt, a, .3), 4)


DN.SET["arena"] = (arena_b, lambda c, t, o: None)


# ------------------------------------------------------------------ penyesuaian mesin (hanya untuk proyek ini)
import adegan as AD
import film as FM
import tokoh as TK

TK.POSE["hunus"] = TK._P((46, -112, "m"), (112, 14, "f"))      # pedang terhunus di samping kepala


def _bawa(self, c, st, hands, bawa, t):
    """Mesin asli menganggap posisi tangan = piksel layar, padahal koordinat dunia -> benda tergambar di luar layar."""
    b = {"jenis": bawa} if isinstance(bawa, str) else bawa
    s = st["s"] * self.tk.p["skala"]
    x, y = hands["L" if b.get("tangan") == "kiri" else "R"]["pos"]
    BD.gambar(c, b["jenis"], x, y, s * b.get("skala", 1.0), b.get("rot", 0) * st["flip"], t)
    if b["jenis"] == "pedang":
        c.ell(x, y, 17 * s, 17 * s, PUTIH, 4 * s)


AD.Aktor._bawa = _bawa
_eb = FM.e_back
FM.e_back = lambda p, s=1.70158: 0.0 if s == 3 else _eb(p, s)   # kata aktif subtitle tidak membesar (menabrak kata sebelah)
