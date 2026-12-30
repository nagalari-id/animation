# Isi suara film "balik main AQW". Detik kejadian diambil dari kj.json (ditulis scripts/cek_cerita.mjs dari story.ts), sama persis dengan gambar dan teks.
# 1) alat tambahan  2) musik cadangan (hanya kalau tidak ada lagu)  3) efek suara per kejadian  4) peta intensitas untuk lapisan drum
from alat_suara import *
import intens
LAGU_DB = 5.0    # selera user: backsound sedikit lebih besar dari standar (0), VO tetap paling jelas
RATAKAN = True   # keras tiap kalimat VO disamakan (tempo tidak disentuh)
# Lagu kedua di momen sedih (permintaan user): audio/in/sedih.wav (disiapkan dengan ffmpeg, 48 kHz). a..b = detik film, lagu = detik di lagunya saat a,
# masuk/keluar = lama fade, db = keras relatif lagu utama, tangga = nada lagunya (E minor), redam = efek suara diturunkan selama bagian itu.
# Birama lagunya 4 detik; melodi seruling masuk di detik 31,4 lagu = tepat di "Tapi lama-lama..." dan di "Katanya, AQW itu seperti tempat untuk pulang".
SISIPAN = [dict(berkas="sedih.wav", a=83.3, b=95.85, lagu=30.95, masuk=0.4, keluar=0.7, db=2.5, tangga=(0, 2, 4, 6, 7, 9, 11), redam=-5.0),
           dict(berkas="sedih.wav", a=241.8, b=272.15, lagu=23.85, masuk=0.5, keluar=0.8, db=4.0, tangga=(0, 2, 4, 6, 7, 9, 11), redam=-5.0)]
TANGGA_LAIN.extend((s["a"], s["b"], set(s["tangga"])) for s in SISIPAN if os.path.exists(os.path.join(HERE, "in", s["berkas"])))
MUNDUR = 9.5     # lagu petikan yang cerah: kata pendek ("2", "3") boleh diberi ruang sampai sekian dB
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
    bagian(0.0, A[7], ["Am", "F", "E"], drum=0.9, arp=0.4, chord="brass"); bagian(A[7], A[13], ["C", "F", "Am", "G"], drum=0.7, arp=0.5, chord="pad"); bagian(A[13], A[23], ["Am", "F", "G", "E"], drum=1.0, arp=0.4, chord="stab")
    bagian(A[23], A[60], ["C", "G", "Am", "F"], drum=0.6, arp=0.5, chord="pad"); bagian(A[60], DUR, ["F", "G", "C", "Am"], drum=0.7, arp=0.5, chord="pad")
SEC = [(0.0, 0), (A[7], -0.5), (A[13], 0.3), (A[23], -0.3), (A[60], 0)]

# ---------------- efek suara per kejadian ----------------
def puf(t, g=0.8, p=0.0): sfx("whoosh", X.whoosh(0.35, R(), peak=0.25, f_lo=300, f_hi=2600), t - 0.05, p, 0.9 * g); sfx("kaki", kayu(0.15), t, p, 0.3 * g)
def muncul(t, g=0.8, m=76): ui(t, 0.7 * g, 1.1); kilau(t, (m, m + 5, m + 8), 0.055, 0.55 * g)     # barang atau tokoh muncul
def neon(t, g=0.5):                                                                                  # lampu neon menyala tersendat
    for i, d in enumerate((0.0, 0.11, 0.19, 0.34)): sfx("jam", X.clink(R(), f0=3100 - 200 * i, dur=0.04), t + d, 0.0, 0.8 * g)
    sfx("pelindung", dengung(0.9, 120), t + 0.3, 0.0, 0.35 * g)
def ketik(t, n, d, g=0.3):
    for i in range(n): sfx("kertas", kayu(0.05), t + d * i / n + 0.015 * R().random(), -0.1 + 0.2 * R().random(), g * (0.7 + 0.6 * R().random()))
def rune(t, g=0.8): isi(t, 0.6, 0.5 * g); gema(t, 0.0, 0.7 * g); kilau(t, (69, 76, 81, 88), 0.06, 0.6 * g)
# hook
ui(0.12, 0.8, 1.2); larik(K["h1"], 0.75); sfx("raung", raung(1.0, 52), 0.35, 0.3, 0.7)
isi(K["n13"], 0.8, 0.7); boom(K["n13"], 1.2, 1.7); gema(K["n13"], 0.0, 0.8); kilau(K["selamat"], (72, 79, 84, 88), 0.055, 0.8); boom(K["selamat"], 0.5)
larik(K["s4"], 0.75); jeb(K["rahasia"], 0.7, 0.0); isi(K["bongkar"], 0.5, 0.6); boom(K["bongkar"], 0.9); kilau(K["bongkar"], (72, 76, 81, 86), 0.05, 0.6)
isi(K["kejut"], 0.7, 0.7); boom(K["kejut"], 1.1, 1.6); sfx("raung", raung(1.3, 46), K["kejut"] + 0.05, 0.2, 0.7); ui(K["duga"], 0.6, 0.8)
nama(K["aq"], 0.9); jeb(K["wo"], 1.0, 0.0); kaya(K["wo"], 0.5, 0); ui(K["aqw"], 0.8, 1.3); kilau(K["aqw"], (79, 84, 88, 91), 0.055, 0.7)
# dunia Lore
neon(A[8] + 0.05, 0.6); ui(K["gratis"], 0.6, 1.2); [ui(K["ramai"] + 0.09 * i, 0.4, 0.9 + 0.1 * i) for i in range(5)]
rune(K["masuk"], 0.7); gema(K["masuk"], 0.0, 0.8); kilau(K["lore"], (72, 76, 79, 84, 88), 0.07, 0.8); boom(K["lore"], 0.6)
jeb(K["good"], 0.9, -0.4); kilau(K["good"], (76, 81, 88), 0.05, 0.5, -0.4); jeb(K["evil"], 1.0, 0.4); sfx("raung", raung(0.8, 58), K["evil"] + 0.03, 0.4, 0.8); sabet(K["evil"] + 0.35, 0.0, 0.6)
ui(K["pilih"], 0.7, 1.0); ui(K["mana"], 0.7, 1.2)
nama(K["drakath"], 1.0); naganya(K["drakath"] + 0.05, 0.9); boom(K["champ"], 0.9)
jeb(K["alteon"], 0.8, 0.0); [mus("brass", I.brass(F(m), 0.9, 0.7, R()), K["alteon"] + 0.02 * i) for i, m in enumerate((57, 64, 69))]; isi(K["kutuk"], 0.9, 0.9); boom(K["kutuk"], 1.2, 1.7); sfx("raung", raung(1.1, 50), K["kutuk"] + 0.05, 0.0, 0.8)
sfx("raung", raung(1.0, 54), A[14] + 0.08, 0.2, 0.8); sabet(K["singkir"], 0.0, 1.2); sfx("whoosh", X.whoosh(0.7, R(), peak=0.3, f_lo=300, f_hi=3200), K["singkir"], 0.5, 0.9)
isi(K["l13"], 0.7, 0.7); boom(K["l13"], 1.1, 1.6); [puf(A[15] + 0.1 * i, 0.4, -0.5 + 0.09 * i) for i in range(12)]; sfx("raung", raung(1.2, 48), K["hancur"], 0.1, 0.9); boom(K["hancur"], 1.0, 1.5)
jeb(K["kalahkan"], 0.8, 0.0); larik(K["s16"], 0.75)
for k in ("s17", "s18", "s85", "s86"): larik(K[k], 0.9)
for k in ("k1", "k2", "k3", "k4"): sabet(K[k], 0.1, 1.1); boom(K[k], 1.1, 1.5); puf(K[k] + 0.1, 0.7, 0.2); ui(K[k], 0.6, 1.1)
for i, t in enumerate(K["jatuh"]): boom(t, 0.45 + 0.05 * i, 0.8); sfx("pukul", dentang(0.4), t, -0.5 + 0.09 * i, 0.45); ui(t, 0.35, 0.9 + 0.08 * i)
boom(K["tumbang"], 1.3, 1.8); kilau(K["tumbang"], (76, 81, 84, 88, 93), 0.05, 0.7)
isi(K["ke13"], 1.1, 0.8); boom(K["ke13"], 1.2, 1.8); gema(K["ke13"], 0.0, 1.0); muncul(K["sendiri"], 0.8); silang(K["spoiler"], 0.9)
# kenangan
kilau(K["kenang"], (72, 76, 79, 83, 88), 0.08, 0.8); neon(A[24] + 0.03, 0.6); ui(K["wnet"], 0.6, 1.0); ketik(A[24] + 0.2, 14, 1.8, 0.28); ui(K["teman"], 0.6, 1.1); ui(K["saudara"], 0.6, 1.25)
muncul(K["iklan"], 0.9); sfx("ui", pop_(900, 500, 0.06), K["klik"], 0.2, 1.0); kilau(K["klik"], (79, 84, 88), 0.05, 0.6)
[ui(A[27] + 0.25 + 0.16 * i, 0.4, 0.9 + 0.09 * i) for i in range(6)]; ui(K["nongkrong"], 0.7, 1.1); ui(K["ketemu"], 0.6, 1.2); jeb(K["pamer"], 0.7, 0.0); kilau(K["pamer"], (76, 81, 88, 93), 0.05, 0.8)
larik(K["s29"], 0.65); [koin(t + 0.05, 4, 0.2, 0.3) for t in K["s29"]]; detak(K["jam"], 5, 0.18, 0.4); muncul(K["update"], 0.8)
for i, t in enumerate(K["pergi"]): puf(t, 0.8, -0.4 + 0.27 * i)
larik(K["s32"], 0.45); ui(K["bosan"], 0.6, 0.7); jeb(K["sekolah"], 0.6, 0.3); jeb(K["kerja"], 0.6, 0.3); muncul(K["pengen"], 0.7); silang(K["pass"] + 0.55, 0.9); kertas(K["email"], 0.9); silang(K["emati"], 0.9); boom(K["emati"], 0.5)
jeb(K["nggakmati"], 0.9, 0.0); boom(K["nggakmati"], 0.8, 1.3); kilau(K["mati2"], (72, 76, 79, 84, 88), 0.055, 0.8)
# game-nya masih hidup
muncul(A[36] + 0.1, 0.5); silang(K["flash"], 0.9); sfx("zap", pantul(0.5), K["flash"] + 0.1, 0.0, 0.6); ui(K["th2020"], 0.6, 0.8); jeb(K["launch"], 0.9, 0.0); kilau(K["bisa1"], (76, 81, 84, 88), 0.055, 0.8)
[kertas(K["masih"] + 0.18 * i, 0.8, -0.3 + 0.3 * i) for i in range(3)]; [muncul(K[k], 0.7, 74 + 2 * i) for i, k in enumerate(("cerita", "monster", "quest", "item"))]; sfx("raung", raung(0.5, 95), K["monster"] + 0.03, 0.4, 0.6)
[sfx("koin", I.glock(F(m), 0.8, R(), dur=0.6), K["t18"] + 0.14 * i, -0.3 + 0.12 * i, 0.55) for i, m in enumerate((79, 79, 81, 79, 84, 83))]; kilau(K["t18"] + 0.05, (84, 88, 91), 0.05, 0.5)
[ui(K["org29"] + 0.07 * i, 0.4, 0.85 + 0.07 * i) for i in range(8)]; jeb(K["infinity"], 0.9, 0.0); kilau(K["infinity"], (76, 81, 88, 93), 0.055, 0.7); koin(A[42] + 0.2, 26, 0.28, 2.4); kaya(K["juta"], 0.9, 30)
jeb(K["katanya"] - 0.1, 0.6, 0.2); boom(K["mati3"], 0.6); mus("brass", I.brass(F(40), 0.7, 0.6, R(), kind="tuba", fall=-2.0), K["mati3"] + 0.05); ui(K["tinggal"], 0.6, 0.7); ui(K["nggak"], 0.6, 1.2)
larik(K["s45"], 0.75); kilau(K["enak"], (76, 81, 84), 0.055, 0.6)
# 60 FPS
for i in range(9): sfx("zap", pantul(0.09), K["patah"] - 0.5 + 0.22 * i, -0.3 + 0.07 * i, 0.5)
for i in range(4): sfx("jam", kayu(0.12), K["slide"] - 0.1 + 0.42 * i, 0.0, 0.8)
jeb(K["lbaru"], 0.9, 0.0); isi(K["f60"], 1.0, 0.9); boom(K["f60"], 1.3, 1.8); gema(K["f60"], 0.0, 0.9); kilau(K["f60"] + 0.03, (76, 81, 84, 88, 93, 96), 0.05, 0.9); ui(K["ruang"], 0.5, 1.1); ui(K["alat"], 0.6, 0.9)
# main di HP
jeb(K["hp"], 0.8, 0.0); kilau(K["android"], (79, 84, 88), 0.05, 0.6); neon(A[52] + 0.02, 0.4); ui(K["nggakharus"], 0.6, 1.1); puf(K["rebah"], 0.6); kilau(K["rebah"], (76, 81, 84), 0.06, 0.5)
ketik(K["cari"], 18, 1.9, 0.42); ui(K["resmi"], 0.6, 1.2); sfx("zap", naik(1.4, 220, 900), K["unduh"], 0.0, 0.35); ui(K["ram"], 0.6, 1.0); ui(K["g4"], 0.7, 1.3); ui(K["net"], 0.7, 1.4); ui(K["iphone"], 0.6, 0.8); detak(K["sabar"], 4, 0.25, 0.4)
# akun lama
muncul(K["akun"], 0.6); kilau(K["masihbisa"], (76, 81, 84, 88, 93), 0.05, 0.9); boom(K["masihbisa"], 0.7); ui(K["kelamaan"], 0.6, 0.7); ui(K["rendah"], 0.6, 0.8); api(K["hapus"] - 0.1, 1.2, 0.35); puf(K["hapus"] + 0.4, 0.7); detak(K["enam"], 4, 0.25, 0.4)
muncul(K["login"], 0.8); kertas(K["cekemail"], 0.9); kilau(K["buka"], (76, 81, 84), 0.055, 0.6)
# hadiah
isi(K["hadiah"], 0.6, 0.5); boom(K["hadiah"], 0.8, 1.3); kilau(K["hadiah"], (72, 76, 79, 84, 88, 91), 0.05, 0.9); ui(K["t8"], 0.6, 1.1); kertas(K["buku"], 1.0); muncul(K["lilin"], 0.8, 79); ui(K["gratis2"], 0.6, 1.3)
ketik(K["join"], 12, 1.0, 0.42); rune(K["nq"] + 0.5, 0.9); gema(A[63], 0.0, 0.8); kilau(K["klasik"], (72, 76, 79, 83, 88), 0.08, 0.7)
isi(K["t15"], 0.7, 0.6); boom(K["t15"], 0.9, 1.4); kilau(K["menarik"], (76, 81, 88), 0.05, 0.6); nama(K["dk"], 0.8); sfx("raung", raung(1.0, 54), K["dk"] + 0.05, -0.2, 0.8); muncul(K["pet"], 0.9, 79); ui(K["qk"], 0.6, 1.1)
kaya(K["gioda"], 0.8, 16); koin(K["tukar"], 8, 0.3, 0.6); [ui(K["pilihan"] + 0.16 * i, 0.7, 1.0 + 0.15 * i) for i in range(3)]; kertas(K["syarat"], 0.9); ui(K["lv50"], 0.8, 1.2); sfx("raung", raung(0.8, 60), K["tamat"] - 0.1, 0.3, 0.6); ui(K["tamat"], 0.8, 1.35)
# gratis
silang(K["takut"], 0.6); koin(K["mahal"], 14, 0.3, 0.9); kilau(K["nggakh"], (76, 81, 84, 88), 0.05, 0.8); jeb(K["kuat"], 0.8, 0.0); kilau(K["gratis3"], (79, 84, 88, 91), 0.05, 0.7)
for i, k in enumerate(("ap", "loo", "ke")): jeb(K[k], 0.75 + 0.1 * i, -0.4 + 0.4 * i); kilau(K[k] + 0.03, (72 + 3 * i, 79 + 3 * i, 84 + 3 * i, 88 + 3 * i), 0.05, 0.7, -0.4 + 0.4 * i)
larik(K["s72"], 0.5); detak(K["waktu"], 5, 0.18, 0.4); ui(K["sabar2"], 0.6, 0.9); puf(K["waras"], 0.7); ui(K["waras"], 0.7, 0.7)
# penutup hangat
kilau(K["spesial"], (72, 76, 79, 84, 88), 0.07, 0.8); ui(K["cuma"], 0.4, 1.0); muncul(K["t11"], 0.6); kilau(K["pulang"], (69, 76, 81, 84, 88), 0.08, 0.9); boom(K["pulang"], 0.5, 1.4)
for k in ("hilang", "lupa", "nama", "lupa2"): puf(K[k], 0.55)
gema(K["masuk2"], 0.0, 0.8); kilau(K["familiar"], (72, 76, 79, 84), 0.08, 0.8); neon(A[78] + 0.02, 0.4); ui(K["dulu"], 0.5, 0.9); sfx("whoosh", X.whoosh(0.6, R(), peak=0.5, f_lo=500, f_hi=4600), K["kirim"] - 0.1, 0.4, 1.0); ui(K["kirim"], 0.7, 1.3); muncul(K["ajak"], 0.6)
larik(K["s80"], 0.65); naganya(K["bareng"] - 0.5, 0.8); boom(K["bareng"], 1.0, 1.5)
rune(A[81] + 0.3, 0.5); ui(K["akunbaru"], 0.7, 1.1); isi(K["mage"], 0.8, 0.7); boom(K["mage"], 0.9, 1.4); kilau(K["mage"], (76, 81, 86, 90, 93), 0.05, 0.9); ui(K["pemula"], 0.5, 1.2)
ui(K["follow"], 0.9, 1.2); boom(K["follow"], 0.7); kilau(K["follow"] + 0.05, (79, 84, 88, 91), 0.055, 0.8); ui(K["nanya"], 0.6, 1.0); ui(K["g2"], 0.8, 1.2); sfx("raung", raung(0.8, 54), K["jir"], 0.3, 0.6)
nama(K["tahu"], 1.0); boom(K["jawab"], 0.9, 1.6); kilau(K["jawab"], (76, 81, 84, 88, 93, 96), 0.05, 0.9)

# ---------------- lapisan intens: drum perang di atas lagu, mengikuti emosi cerita ----------------
ALUR = [(0.0, .8, .7, .7), (A[4], .7, .6, .6), (A[5], .4, .5, .4), (A[6], .6, .5, .6), (A[7], .6, .6, .6), (A[8], .35, .45, .4), (A[9], .3, .4, .4), (A[10], .7, .6, .7), (A[12], .85, .7, .8), (A[13], .6, .5, .6), (A[15], .9, .7, .8), (A[16], .8, .7, .7), (A[17], 1, .9, .9), (A[20], .3, .4, .4), (A[23], .2, .3, .3), (A[27], .35, .45, .4), (A[29], .6, .6, .5),
        (A[31] - 0.7, 0, 0, 0), (A[35], .6, .6, .6), (A[36], .3, .4, .4), (A[37], .5, .55, .5), (A[41], .6, .6, .6), (A[43], .25, .35, .3), (A[45], .65, .6, .6), (A[46], .3, .4, .4), (A[48], .6, .6, .6), (A[49], .9, .8, .8), (A[50], .35, .45, .4), (A[51], .5, .55, .5), (A[56], .25, .35, .3), (A[60], .45, .5, .5), (A[63], .2, .3, .3), (A[64], .5, .5, .5), (A[65], .75, .65, .7), (A[66], .4, .5, .4),
        (A[69], .3, .4, .3), (A[70], .6, .6, .6), (A[71], .8, .7, .7), (A[72], .5, .5, .5), (A[73] - 0.4, 0, 0, 0), (A[80], .9, .8, .8), (A[81], .4, .5, .4), (A[83], .5, .5, .5), (A[84], .9, .8, .8)]
PUNCAK = [(K[n], g) for n, g in (("n13", .7), ("kejut", .7), ("wo", .8), ("drakath", 1.0), ("kutuk", .8), ("hancur", .9), ("tumbang", 1.1), ("ke13", .9), ("nggakmati", .7), ("f60", 1.1), ("dk", .7), ("ke", .7), ("bareng", .8), ("tahu", 1.0))]
NAIK = [(K[n] - 1.6, K[n]) for n in ("drakath", "hancur", "ke13", "f60", "tahu")]
JEDA = [(K[n] - 0.3, K[n]) for n in ("drakath", "ke13", "f60")]
