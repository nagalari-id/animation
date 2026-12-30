# Isi suara film "Cara Mengalahkan Ultra Nulgath". Detik kejadian diambil dari kj.json (ditulis scripts/cek_cerita.mjs dari story.ts), sama persis dengan gambar dan teks.
# 1) alat tambahan  2) musik cadangan (hanya kalau tidak ada lagu)  3) efek suara per kejadian  4) peta intensitas untuk lapisan drum
from alat_suara import *
import intens
LAGU_DB = 5.0    # selera user: backsound sedikit lebih besar dari standar (0), VO tetap paling jelas
RATAKAN = True   # keras tiap kalimat VO disamakan (tempo tidak disentuh)
MUNDUR = 9.5     # kata pendek ("2", "3") boleh diberi ruang sampai sekian dB
_d = json.load(open(os.path.join(HERE, "kj.json"))); K = _d["KJ"]; A = {i: a for i, a, b, _ in _d["SHOTS"]}; B = {i: b for i, a, b, _ in _d["SHOTS"]}
_K = [("".join(c for c in x["w"].lower() if c.isalnum()), x["s"]) for x in json.load(open(os.path.join(HERE, "..", "voice", "words.json")))]
def w(k, t): return min((abs(s - t), s) for n, s in _K if n == k)[1]   # detik kata k yang paling dekat dengan detik t

# ---------------- alat tambahan ----------------
def koin(t, n=14, g=0.3, d=1.2, p=0.0):
    r = R()
    for i in range(n): sfx("koin", X.clink(R(), f0=2700 + 1500 * r.random(), dur=0.09), t + d * (i / n) ** 1.4 + 0.02 * r.random(), float(np.clip(p + r.uniform(-0.6, 0.6), -0.9, 0.9)), g * (0.7 + 0.5 * r.random()))
def cring(t, g=0.8, m=88, p=0.1): sfx("koin", I.glock(F(m), 0.8, R(), dur=0.7), t, p, g); sfx("koin", I.glock(F(m + 5), 0.8, R(), dur=1.0), t + 0.075, p, g)
def kaya(t, g=1.0, n=30): boom(t, 0.85 * g, 1.5); cring(t + 0.03, 0.9 * g); koin(t + 0.05, n, 0.34 * g, 1.7); kilau(t + 0.14, (79, 84, 88, 91, 96), 0.05, 0.55 * g)
def jeb(t, g=0.9, p=0.2): sfx("whoosh", X.whoosh(0.4, R(), peak=0.8, tail=0.08), t - 0.32, p, 0.7 * g); boom(t, 0.8 * g, 1.1); sfx("kaki", kayu(0.25), t + 0.01, p, 0.9 * g)
def kertas(t, g=0.8, p=0.1): sfx("kertas", fades(hp(R().standard_normal(ns(0.16)), 2500) * np.exp(-tt(0.16) / 0.04) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * tt(0.16))), 0.001, 0.03), t - 0.02, p, 0.5 * g); ui(t, 0.55 * g, 1.1)
def larik(T_, g=0.9, p=0.1):
    for i, t in enumerate(T_): hit(t, p + 0.12 * (-1) ** i, g)
def detak(t, n, dt, g=0.45):
    for i in range(n): sfx("jam", X.clink(R(), f0=2300 if i % 2 else 1900, dur=0.06), t + i * dt, 0.0, g)
def isi(t, d=1.0, g=1.0): sfx("zap", naik(d, 90, 900), t - d, 0.1, 0.9 * g); sfx("pelindung", dengung(d, 82), t - d, 0.1, 0.5 * g)   # Darkon mengumpulkan tenaga
def ledakan(t, g=1.0): isi(t, 1.0, 0.8 * g); boom(t, 1.6 * g, 2.2); boom(t + 0.09, 1.0 * g, 1.6); gema(t, 0.0, g); sfx("raung", raung(1.3, 46), t + 0.04, 0.1, 0.8 * g)
def sembuh(t, g=0.7, p=0.0): kilau(t, (72, 76, 79, 84), 0.055, g, p)
def pulih(t, d=0.6, g=1.0): sfx("zap", naik(d, 220, 1500), t - 0.05, 0.2, 0.7 * g); kilau(t, (64, 71, 76, 83, 88), d / 6, 0.6 * g, 0.2)   # darah Darkon nambah
def taunt(t, p=-0.3, g=1.0): kertas(t - 0.32, 0.9 * g, p); sfx("zap", pantul(0.4), t, 0.2, 0.7 * g); sfx("raung", raung(0.5, 95), t + 0.03, 0.3, 0.6 * g); boom(t, 0.55 * g, 0.9)   # scroll dibuka, tanda tengkorak nempel di boss
def sabet(t, p=0.0, g=1.0): swing(t, 1.1 * g, 0.3); sfx("pukul", dentang(0.6), t, p, 0.6 * g); boom(t, 0.75 * g, 0.9)
def mati(t, p=0.0, g=1.0): sfx("suara", X.oof(R()), t + 0.03, p, 0.9 * g); sfx("kaki", kayu(0.3), t + 0.28, p, 0.9 * g)
def tim_mati(t, g=1.0): boom(t, 1.1 * g, 1.6); [mati(t + 0.05 * i, -0.45 + 0.3 * i, 0.7 * g) for i in range(4)]; mus("brass", I.brass(F(40), 1.0, 0.9, R(), kind="tuba", fall=-2.0), t); sfx("suara", I.brass(F(40), 0.9, 0.8, R(), kind="tuba", fall=-2.0), t + 0.1, 0.0, 0.35 * g)
def silang(t, g=0.9): sfx("ui", pop_(700, 200, 0.22), t, 0.0, g); sfx("kaki", kayu(0.22), t, 0.0, 0.8 * g)
def perisai(t, d=1.6, g=1.0): sfx("zap", naik(0.35, 300, 1700), t - 0.33, 0.0, 0.6 * g); sfx("pelindung", dengung(d, 330), t, 0.0, 0.55 * g); kilau(t, (79, 84, 88, 91), 0.05, 0.7 * g)

def tekan(t, i=0, g=0.9): sfx("ui", pop_(500 + 90 * i, 1150 + 160 * i, 0.12), t, -0.3 + 0.15 * i, g); sfx("jam", X.clink(R(), f0=1700 + 140 * i, dur=0.05), t, -0.3 + 0.15 * i, 0.55 * g)   # tombol skill ditekan
def skill(t, g=0.8, m=72): sfx("zap", naik(0.3, 300, 1500), t - 0.3, 0.0, 0.5 * g); kilau(t, (m, m + 7, m + 12, m + 16), 0.05, 0.6 * g); sfx("whoosh", X.whoosh(0.4, R(), peak=0.4, f_lo=300, f_hi=2600), t - 0.1, 0.0, 0.6 * g)
def nama(t, g=1.0): isi(t, 0.9, 0.6 * g); jeb(t, 1.0 * g, 0.0); gema(t, 0.0, 0.8 * g); kilau(t + 0.05, (72, 79, 84, 88, 91), 0.06, 0.8 * g)   # nama class muncul
def apinya(t, g=0.9): sfx("whoosh", X.whoosh(0.4, R(), peak=0.8, tail=0.1, f_lo=250, f_hi=1800), t - 0.34, 0.1, 0.8 * g); api(t - 0.05, 0.7, 0.35 * g); boom(t, 0.75 * g, 0.9)
def airnya(t, g=0.9): sfx("whoosh", X.whoosh(0.7, R(), peak=0.45, f_lo=400, f_hi=5200, tail=0.25), t - 0.3, 0.1, 1.0 * g); sfx("pelindung", pantul(0.35), t, 0.1, 0.5 * g); boom(t, 0.7 * g, 1.0)
def naganya(t, g=1.0): isi(t, 0.9, 0.7 * g); boom(t, 1.5 * g, 2.0); gema(t, 0.1, 1.1 * g); sfx("raung", raung(1.7, 50), t + 0.02, 0.2, 1.5 * g); sfx("raung", raung(1.2, 78), t + 0.12, 0.3, 0.8 * g)

# ---------------- musik cadangan ----------------
if not ADA_LAGU:
    bagian(0.0, A[7], ["Am", "F", "E"], drum=0.9, arp=0.4, chord="brass"); bagian(A[7], A[31], ["Am", "F", "G", "E"], drum=0.7, arp=0.5, chord="pad"); bagian(A[31], A[38], ["C", "F", "Am", "G"], drum=0.5, arp=0.5, chord="pad"); bagian(A[38], DUR, ["Am", "F", "G", "E"], drum=1.0, arp=0.4, chord="stab")
SEC = [(0.0, 0), (A[7], -0.5), (A[31], -0.8), (A[38], 0.3), (A[76], 0)]

# ---------------- efek suara per kejadian ----------------
def puf(t, g=0.8, p=0.0): sfx("whoosh", X.whoosh(0.35, R(), peak=0.25, f_lo=300, f_hi=2600), t - 0.05, p, 0.9 * g); sfx("kaki", kayu(0.15), t, p, 0.3 * g)
def muncul(t, g=0.8, m=76): ui(t, 0.7 * g, 1.1); kilau(t, (m, m + 5, m + 8), 0.055, 0.55 * g)     # barang atau tokoh muncul
def neon(t, g=0.5):                                                                                  # lampu neon menyala tersendat
    for i, d in enumerate((0.0, 0.11, 0.19, 0.34)): sfx("jam", X.clink(R(), f0=3100 - 200 * i, dur=0.04), t + d, 0.0, 0.8 * g)
    sfx("pelindung", dengung(0.9, 120), t + 0.3, 0.0, 0.35 * g)
def ketik(t, n, d, g=0.3):
    for i in range(n): sfx("kertas", kayu(0.05), t + d * i / n + 0.015 * R().random(), -0.1 + 0.2 * R().random(), g * (0.7 + 0.6 * R().random()))
def rune(t, g=0.8): isi(t, 0.6, 0.5 * g); gema(t, 0.0, 0.7 * g); kilau(t, (69, 76, 81, 88), 0.06, 0.6 * g)
def behold(t, g=1.0): isi(t, 0.9, 0.8 * g); boom(t, 1.25 * g, 1.9); gema(t, 0.0, 1.0 * g); sfx("raung", raung(1.3, 46), t + 0.04, -0.2, 1.0 * g)          # tulisan Behold: tenaga tersedot lalu meledak
def kontrak(t, p=0.1, g=0.9): sfx("whoosh", X.whoosh(0.45, R(), peak=0.8, tail=0.08), t - 0.4, -0.3, 0.7 * g); kertas(t, 0.9 * g, p); boom(t, 0.65 * g, 0.9)   # kontrak dilempar dan menempel
def pecah(t, g=1.0):                                                                                                                                    # pedang hancur berkeping
    boom(t, 1.35 * g, 1.8); sfx("pukul", dentang(0.9), t, 0.3, 0.9 * g); r = R()
    for i in range(14): sfx("koin", X.clink(R(), f0=1500 + 1900 * r.random(), dur=0.1), t + 0.02 + 0.55 * (i / 14) ** 1.3, float(r.uniform(-0.2, 0.7)), 0.38 * g * (0.6 + 0.6 * r.random()))
def senang(t, g=0.7): kilau(t, (72, 76, 79, 84, 88), 0.05, g)
def besi(T_, g=0.7, p=0.3):                                                                                                                             # memukul pedang: bunyi besi
    for i, t in enumerate(T_): hit(t, p, 0.85 * g); sfx("pukul", dentang(0.35), t, p, 0.5 * g)
def tambah50(t, g=1.0): isi(t, 0.6, 0.8 * g); boom(t, 1.1 * g, 1.6); sfx("raung", raung(1.0, 50), t + 0.03, -0.2, 1.0 * g)
def ledak100(t): isi(t, 1.6, 1.0); boom(t, 1.7, 2.4); boom(t + 0.1, 1.2, 1.8); gema(t, 0.1, 1.2); api(t, 1.4, 0.5); sfx("raung", raung(1.2, 44), t + 0.05, 0.1, 0.8)
# ---- hook ----
ui(0.12, 0.7, 1.2); besi(K["s1"], 0.85); besi(K["s2"][:1], 0.8); pecah(K["pecah1"], 0.95); behold(K["makin"], 0.95)
detak(K["e45"], 6, 0.36, 0.5); isi(K["mati1"], 1.6, 0.9); ledak100(K["mati1"]); tim_mati(K["mati1"] + 0.12, 0.9)
ui(K["gimana"], 0.7, 0.7); senang(w("tenang", 14.42), 0.6); [muncul(K["pola"] + 0.1 + 0.22 * i, 0.8, 74 + 3 * i) for i in range(3)]; ui(K["belajar"], 0.5, 1.2)
larik(K["s6"], 0.6, -0.2); boom(K["takluk"], 1.1, 1.6); senang(K["takluk"] + 0.05, 0.8); puf(K["takluk"] + 0.1, 0.8, -0.3)
# ---- info ----
nama(K["nama"], 0.85); sfx("raung", raung(1.2, 48), K["nama"] + 0.25, -0.2, 0.8); jeb(K["minggu"], 0.6, 0.0); [jeb(K["org4"] + 0.3 + 0.13 * i, 0.55, -0.4 + 0.27 * i) for i in range(4)]; ui(K["lv"], 0.7, 1.2)
ketik(K["ketik"] - 0.1, 17, K["join"] + 1.0 - K["ketik"], 0.4); rune(K["join"] + 0.1, 0.7); kaya(K["gold"], 0.9, 26); [ui(K["i5"] + 0.1 * i, 0.55, 0.95 + 0.09 * i) for i in range(5)]; senang(K["ins"], 0.6)
sfx("zap", naik(K["roen"] - K["tukar"], 220, 1300), K["tukar"], 0.0, 0.5); boom(K["roen"], 0.7, 1.1); kilau(K["roen"], (79, 84, 88, 91, 96), 0.05, 0.8); nama(K["vhl"], 0.7); ui(K["sayang"], 0.6, 0.7); [silang(K["lewat"] - 0.1 + 0.32 * i, 0.6) for i in range(3)]
# ---- dua musuh ----
jeb(K["dua1"], 0.8, -0.3); jeb(K["dua1"] + 0.15, 0.7, 0.4); sfx("raung", raung(1.1, 48), 47.9, -0.2, 0.9); boom(K["hp10"], 0.8, 1.3); isi(K["blade"], 0.6, 0.6); jeb(K["blade"], 0.8, 0.3); sfx("pukul", dentang(0.9), K["blade"], 0.3, 0.6); boom(K["hp1"], 0.7, 1.1)
isi(K["kontrak"], 0.8, 0.7); boom(K["kontrak"], 1.0, 1.5); [kertas(K["kontrak"] + 0.12 * i, 0.9, -0.3 + 0.3 * i) for i in range(3)]; sfx("raung", raung(0.9, 50), K["kontrak"] + 0.3, -0.2, 0.8)
detak(K["tujuh"], 7, 0.3, 0.45); [kontrak(K["semua"] + 0.3 + 0.07 * i, -0.45 + 0.3 * i, 0.65) for i in range(4)]; detak(K["sepuluh"], 3, 0.36, 0.45); kontrak(K["numpuk"], 0.0, 0.8); kontrak(K["numpuk"] + 0.32, 0.2, 0.8)
for n in (1, 2, 3): kontrak(K[f"k{n}"] + 0.12, 0.0, 0.75 + 0.12 * n); ui(K[f"d{n}"], 0.7, 1.0 - 0.12 * n)
sfx("zap", pantul(0.4), K["kaget"], 0.0, 0.7); mati(K["d3"], 0.0, 0.8); puf(K["heal"], 0.6); sfx("raung", raung(1.1, 46), K["akhir"], -0.2, 0.9); mus("brass", I.brass(F(40), 1.0, 0.9, R(), kind="tuba", fall=-2.0), K["akhir"]); boom(K["akhir"], 0.7, 1.4)
# ---- taunt ----
isi(K["taunt0"], 0.6, 0.6); boom(K["taunt0"], 0.9, 1.4); kilau(K["taunt0"], (69, 76, 81, 88), 0.05, 0.8); kontrak(83.75, 0.4, 0.7); taunt(K["incar"], -0.3, 0.7); kontrak(86.05, -0.3, 0.7); ui(K["kamu"], 0.6, 1.1); ui(K["teman"], 0.6, 1.3)
taunt(K["scroll"] + 0.55, -0.1, 0.95); ui(K["belum"], 0.6, 0.8); ketik(K["join2"] - 0.5, 16, 1.0, 0.4); sfx("zap", naik(1.0, 300, 1500), K["join2"] - 1.0, 0.3, 0.4); muncul(K["join2"], 1.0, 79); boom(K["join2"], 0.6)
taunt(K["t25"], -0.2, 0.85); kontrak(K["kena25"] + 0.3, -0.2, 0.9); senang(K["aman"], 0.8); [ui(98.97 + 0.16 * i, 0.5, 1.0 + 0.12 * i) for i in range(3)]; ui(K["kenapa"], 0.6, 0.75); [jeb(K["dua2"] + 0.12 * i, 0.6, -0.3 + 0.6 * i) for i in range(2)]
kontrak(A[28] + 0.4, -0.3, 0.6); kontrak(K["tujuh2"], 0.1, 0.75); silang(K["sepuluh2"], 0.8); [kontrak(t, -0.2, g) for t, g in ((111.3, 0.75), (112.9, 0.85), (K["num29"], 1.05))]; mati(K["num29"] + 0.45, -0.2, 0.8)
taunt(K["ganti"] - 1.2, -0.3, 0.7); taunt(K["ganti"] + 0.05, 0.3, 0.8)
# ---- komposisi tim ----
muncul(K["siap"], 0.5); [ui(A[31] + 0.35 + 0.16 * i, 0.5, 0.85 + 0.09 * i) for i in range(4)]; jeb(K["komp"], 0.6, 0.0); jeb(K["lr"], 0.9, -0.2); kilau(K["lr"] + 0.03, (69, 76, 81, 84), 0.05, 0.7, -0.2); jeb(K["loo"], 0.9, 0.2); kilau(K["loo"] + 0.03, (72, 79, 84, 88), 0.05, 0.7, 0.2)
[ui(K["slot"] + 0.15 * i, 0.6, 1.0 + 0.1 * i) for i in range(2)]; ui(K["dmg"], 0.6, 0.9); senang(K["gratis"], 0.6); [jeb(K["dot"] + 0.18 * i, 0.8, -0.3 + 0.6 * i) for i in range(2)]; ui(K["kencang"], 0.6, 1.2); jeb(K["vdk"], 0.9, -0.2); apinya(K["vdk"], 0.5); jeb(K["css"], 0.9, 0.2); detak(K["css"] + 0.1, 4, 0.12, 0.35)
kertas(A[37] + 0.05, 0.9); [ui(A[37] + 0.1 + 0.08 * i, 0.4, 0.9 + 0.08 * i) for i in range(6)]; sfx("ui", pop_(900, 500, 0.06), K["foto"], 0.0, 1.0); sfx("kertas", kayu(0.08), K["foto"] + 0.05, 0.0, 0.8); senang(K["foto"] + 0.05, 0.5)
# ---- mulai: pola taunt ----
isi(K["mulai"], 0.8, 0.8); boom(K["mulai"], 1.0, 1.6); sfx("raung", raung(1.0, 50), K["mulai"] + 0.1, -0.2, 0.7); larik(K["s39"], 0.65, -0.2); silang(K["bukan"], 0.9); detak(A[40] + 0.1, 3, 0.3, 0.45); larik(K["s40"], 0.5, -0.2)
taunt(K["lrT"], -0.1, 0.9); larik([155.1, 155.6, 156.1], 0.5, -0.2); behold(K["behold"], 1.0); boom(K["abyss"], 0.7, 1.3); larik([160.5, 161.2, 162.0], 0.45, -0.2); taunt(K["looT"], -0.4, 0.9)
larik([164.4, 165.2, 166.4, 168.6, 169.6], 0.4, -0.2); ui(K["hp"], 0.6, 1.0); muncul(K["ikon"], 0.8, 72); ui(K["aktif"], 0.6, 1.2); larik(K["s44"], 0.4, -0.2); sfx("ui", pop_(900, 260, 0.18), K["hilang"], -0.3, 0.8); detak(172.5, 4, 0.5, 0.45); taunt(K["lrT2"], -0.1, 0.9)
ui(K["nggak"], 0.6, 0.7); muncul(K["auras"] - 0.3, 0.6); sfx("ui", pop_(900, 500, 0.06), K["adv"] + 0.35, 0.0, 1.0); senang(K["adv"] + 0.38, 0.6); sfx("whoosh", X.whoosh(0.5, R(), peak=0.5), K["ulang"] - 0.1, 0.0, 0.7); ui(K["ulang"], 0.6, 1.1)
behold(K["b47"], 0.8); taunt(K["t47"], -0.4, 0.75); sfx("ui", pop_(900, 260, 0.18), K["h48"], -0.3, 0.8); taunt(K["t48"], -0.1, 0.75)
taunt(K["bareng"], 0.0, 0.7); [silang(K["bareng"] + 0.28 + 0.05 * i, 0.6) for i in range(2)]; [tekan(192.7 + 0.13 * i, i % 5, 0.5) for i in range(9)]; silang(K["asal"] + 0.35, 0.8)
[kontrak(t, -0.4, g) for t, g in ((K["salah"], 0.75), (K["salah"] + 0.8, 0.85), (K["num50"], 1.0))]; mati(K["num50"] + 0.35, -0.4, 0.8)
# ---- pedang ----
sfx("whoosh", X.whoosh(0.6, R(), peak=0.85, tail=0.08), A[51] + 0.25, 0.3, 1.0); boom(A[51] + 0.75, 1.1, 1.7); sfx("pukul", dentang(1.0), A[51] + 0.75, 0.3, 0.9); muncul(A[52] + 0.12, 0.6); silang(K["tolak"], 0.9); taunt(202.1, -0.1, 0.75); larik(K["s52"], 0.45, -0.2)
larik([206.0, 206.4], 0.5, -0.2); isi(K["e40"], 0.6, 0.8); boom(K["e40"], 1.0, 1.6); api(K["e40"], 1.0, 0.4); [boom(K["e40"] + 0.6 + 0.6 * i, 0.4, 0.8) for i in range(3)]; isi(K["core"], 0.7, 0.8); boom(K["core"], 1.1, 1.8); gema(K["core"], 0.2, 1.1); sfx("raung", raung(1.4, 42), K["core"] + 0.05, 0.2, 1.0); boom(K["core2"], 0.8, 1.4)
detak(K["e5"], 5, (K["seratus"] - K["e5"]) / 5, 0.6); ledak100(K["seratus"]); tim_mati(K["seratus"] + 0.12, 0.9); ui(K["belum56"], 0.5, 0.7); sfx("raung", raung(1.0, 48), K["nggak56"] + 0.3, -0.2, 0.7); jeb(K["konsek"], 0.7, 0.0); sfx("raung", raung(0.9, 50), K["konsek"] + 0.05, -0.2, 0.7)
besi(K["s58"], 0.8); pecah(K["pecah58"] + 0.28, 0.95); tambah50(K["naik50"], 1.0); tambah50(K["terus59"], 0.65); tambah50(K["num59"], 0.85); detak(K["e15"], 6, 0.27, 0.45); sfx("whoosh", X.whoosh(0.6, R(), peak=0.85, tail=0.08), K["balik60"] - 0.35, 0.3, 0.9); boom(K["balik60"] + 0.2, 0.9, 1.4); sfx("pukul", dentang(0.9), K["balik60"] + 0.2, 0.3, 0.7)
ui(233.6, 0.6, 0.8); silang(K["sembarang"], 0.8); muncul(K["kapan"] - 0.3, 0.8, 74); detak(K["kapan"], 4, 0.25, 0.45); senang(w("gampang", 238.4), 0.4); [muncul(K["b62"] + 0.4 * i, 0.8, 72 + 4 * i) for i in range(2)]
behold(K["b63"], 0.7); behold(K["dua63"], 0.8); ui(K["hp63"], 0.6, 0.9); [sfx("whoosh", X.whoosh(0.4, R(), peak=0.5), K["pindah"] + 0.04 * i, 0.1 * i, 0.6) for i in range(4)]; besi(K["s63"], 0.6); besi(K["s64"], 0.7); pecah(K["hancur64"], 1.0)
larik(K["s65"], 0.6, -0.2); larik(K["s66"], 0.55, -0.2); boom(K["mati66"], 1.1, 1.7); senang(K["mati66"] + 0.05, 0.8); puf(K["mati66"] + 0.1, 0.8, -0.3); ui(K["urus"], 0.6, 1.2)
ui(260.4, 0.5, 0.8); ui(K["pas67"], 0.6, 0.65); larik([262.4, 263.0, 263.6], 0.4, -0.2); jeb(K["satu68"], 0.6, 0.2); besi(K["s68"], 0.5); ui(K["stgh"], 0.7, 1.2); larik([268.4, 268.9] + K["s69"], 0.5, -0.2)
[(sfx("whoosh", X.whoosh(0.35, R(), peak=0.4, f_lo=300, f_hi=3000), t - 0.1, 0.0, 0.5), boom(t, 0.5, 0.8), hit(t, 0.1, 0.5)) for t in K["s70"]]; pecah(K["pecah70"], 1.0)
# ---- tiga hal, menang, penutup ----
jeb(K["tiga"], 0.8, 0.0); kilau(K["tiga"], (76, 81, 88), 0.05, 0.6); behold(K["b72"], 0.75); taunt(K["t72"], -0.4, 0.7); sfx("ui", pop_(900, 260, 0.18), K["h73"], -0.3, 0.8); taunt(K["t73"], -0.1, 0.7); besi(K["s74"], 0.55); pecah(K["e74"], 0.95)
larik(K["s75"], 0.6, -0.2); sembuh(290.4, 0.5); isi(K["kalah"], 0.9, 0.8); boom(K["kalah"], 1.5, 2.2); gema(K["kalah"], 0.0, 1.0); kilau(K["kalah"] + 0.05, (76, 81, 84, 88, 93, 96), 0.05, 0.9); koin(K["kalah"] + 0.1, 18, 0.32, 1.2)
ui(K["follow"], 0.9, 1.2); boom(K["follow"], 0.7); kilau(K["follow"] + 0.05, (79, 84, 88, 91), 0.055, 0.8); ui(K["tut"], 0.5, 1.1); jeb(K["nunggu"], 0.6, -0.3); jeb(K["ganti77"], 0.6, 0.3); boom(K["tulis"], 0.6, 1.2); kilau(K["komen"], (76, 81, 84, 88, 93), 0.05, 0.8)

# ---------------- lapisan intens: drum perang di atas lagu, mengikuti tegangnya cerita ----------------
ALUR = [(0.0, .9, .8, .8), (A[3], 1, .9, .9), (A[4] - 0.2, 0, 0, 0), (A[5], .4, .5, .4), (A[6], .9, .8, .8), (A[7], .8, .7, .7), (A[8], .4, .5, .4), (A[10], .5, .5, .5), (A[12], .8, .7, .7), (A[14], .7, .6, .7), (A[16], .5, .5, .5), (A[17], .7, .6, .6), (A[19], .9, .7, .8), (A[20], .3, .4, .3), (A[21], .6, .6, .6), (A[24], .35, .45, .4),
        (A[25], .7, .6, .6), (A[27], .35, .45, .4), (A[29], .8, .7, .7), (A[31], .4, .5, .4), (A[34], .5, .5, .5), (A[37], .25, .4, .3), (A[38], 1, .9, .9), (A[43], .6, .6, .6), (A[45], .3, .4, .4), (A[47], .9, .8, .8), (A[49], .5, .5, .5), (A[50], .8, .7, .7), (A[51], .8, .7, .7), (A[53], 1, .8, .9), (A[56], .3, .4, .3), (A[57], .7, .6, .7), (A[58], .9, .8, .8), (A[61], .35, .45, .4),
        (A[63], 1, .9, .9), (A[67], .3, .4, .4), (A[68], .8, .7, .7), (A[70], 1, .9, .9), (A[71], .4, .5, .4), (A[72], .9, .8, .8), (A[75], 1, 1, 1), (A[76], .4, .5, .4), (A[77], .35, .45, .4), (A[78] - 0.3, 0, 0, 0)]
PUNCAK = [(K[n], g) for n, g in (("makin", .8), ("mati1", 1.2), ("takluk", .9), ("nama", .8), ("kontrak", .8), ("taunt0", .7), ("mulai", .9), ("behold", 1.0), ("e40", .8), ("seratus", 1.2), ("naik50", .9), ("hancur64", 1.0), ("pecah70", 1.0), ("kalah", 1.2))]
NAIK = [(K[n] - 1.6, K[n]) for n in ("mati1", "behold", "seratus", "hancur64", "kalah")]
JEDA = [(K[n] - 0.3, K[n]) for n in ("mati1", "seratus", "kalah")]
