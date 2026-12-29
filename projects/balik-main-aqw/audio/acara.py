# Isi suara film "6 class wajib di AQW". Detik kejadian diambil dari kj.json (ditulis scripts/cek_cerita.mjs dari story.ts), sama persis dengan gambar dan teks.
# 1) alat tambahan  2) musik cadangan (hanya kalau tidak ada lagu)  3) efek suara per kejadian  4) peta intensitas untuk lapisan drum
from alat_suara import *
import intens
LAGU_DB = 5.0    # selera user: backsound sedikit lebih besar dari standar (0), VO tetap paling jelas
RATAKAN = True   # keras tiap kalimat VO disamakan (tempo tidak disentuh)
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
    bagian(0.0, A[6], ["Am", "F", "E"], drum=0.9, arp=0.4, chord="brass"); bagian(A[6], A[20], ["C", "F", "Am", "G"], drum=0.8, arp=0.5, chord="pad"); bagian(A[20], A[36], ["Am", "F", "C", "G"], drum=0.8, arp=0.5, chord="pad")
    bagian(A[36], A[46], ["Am", "F", "G", "E"], drum=1.0, arp=0.4, chord="stab"); bagian(A[46], A[57], ["Am", "Em", "F", "E"], drum=1.1, arp=0.4, chord="brass"); bagian(A[57], DUR, ["F", "G", "C"], drum=0.9, arp=0.6, chord="pad")
SEC = [(0.0, 0), (A[6], -0.5), (A[46], 0.3), (A[57], 0)]

# ---------------- efek suara per kejadian ----------------
# pembuka
larik(K["h1"], 0.8); larik(K["h2a"], 0.7); sfx("raung", raung(1.0, 56), A[2] + 0.05, 0.3, 0.8); sabet(K["pental"], -0.3, 1.3); boom(K["pental"], 1.1, 1.5); mati(K["pental"] + 0.1, -0.4, 0.9)
for i, t in enumerate(K["m6"]): sfx("ui", pop_(420 + 70 * i, 1000 + 120 * i, 0.16), t, -0.4 + 0.16 * i, 0.8); boom(t, 0.4, 0.7)
jeb(K["aqw"], 0.9, 0.0); kilau(K["aqw"] + 0.03, (72, 79, 84, 88), 0.06, 0.7)
for i, t in enumerate((K["lSkill"], K["lCombo"], K["lDapat"])): ui(t, 0.8, 0.9 + 0.15 * i); sfx("kaki", kayu(0.2), t, 0.0, 0.6)
ui(K["gampang"], 0.7, 1.2); kilau(K["gampang"], (76, 81, 84), 0.06, 0.5, -0.4); jeb(K["susah"], 0.8, 0.4); sfx("raung", raung(0.7, 70), K["susah"] + 0.04, 0.3, 0.5)
naganya(K["naga0"], 1.1); ui(K["tonton"], 0.7, 1.1)
# 1 shaman
nama(K["sh"]); ui(K["sFarm"], 0.6, 1.1); ui(w("kenapa", 23.6), 0.6, 0.9); tekan(K["s2"], 1); tekan(K["s3"], 2); apinya(K["s7"][0]); airnya(K["s7"][1])
for i in range(3): sfx("koin", I.glock(F(76 + 4 * i), 0.8, R(), dur=0.6), K["s7"][2] + 0.09 * i, -0.2 + 0.2 * i, 0.7)
tekan(K["d2"], 1, 0.7); apinya(K["d2"], 0.8); tekan(K["dua"] - 0.05, 2); airnya(K["dua"], 1.2); boom(K["dua"], 1.0, 1.4); cring(K["dua"] + 0.05, 0.6)
for i, t in enumerate(K["s9"]): tekan(t - 0.05, 1 + i % 2); (airnya if i % 2 else apinya)(t, 0.8)
sfx("whoosh", X.whoosh(0.5, R(), peak=0.5), K["ulang"] - 0.1, 0.0, 0.7)
sfx("raung", raung(1.4, 50), A[10] + 0.05, 0.3, 1.1); sfx("raung", raung(1.0, 76), A[10] + 0.12, 0.3, 0.6); ui(w("lawan", 35.7), 0.6, 0.8)
for t, n in zip(K["cb"], (5, 2, 3, 2, 3)): tekan(t, n - 1)
skill(K["cb"][0], 0.9, 69)
for i, t in enumerate(K["s10"]): (airnya if i % 2 else apinya)(t, 0.8)
api(K["nocrit"] - 0.3, 0.8, 0.5); sfx("whoosh", X.whoosh(0.5, R(), peak=0.6, tail=0.15, f_lo=200, f_hi=1500), K["nocrit"] - 0.35, 0.1, 0.9); boom(K["nocrit"], 0.7, 1.0); silang(K["nocrit"], 0.6)
for i, t in enumerate(K["s10b"]): (airnya if i % 2 else apinya)(t, 0.6 + 0.13 * i)
boom(K["s10b"][-1], 1.1, 1.5); cring(K["gratis"], 0.8); kertas(K["rep"], 1.0); kilau(K["rank10"], (76, 81, 84, 88, 93), 0.055, 0.9); boom(K["rank10"], 0.6); ui(K["rank10"] + 0.3, 0.7, 1.3); kertas(w("ambil", 48.1), 1.0); cring(K["arcan"], 0.5)
# 2 stonecrusher
nama(K["sc"]); ui(w("support", 52.3), 0.6, 1.1); ui(w("kenapa", 54), 0.6, 0.9); tekan(w("skill", 54.9), 2); skill(K["c3"], 0.9); sfx("whoosh", X.whoosh(0.5, R(), peak=0.5, f_lo=500, f_hi=4200), K["cepat"] - 0.2, 0.0, 0.9)
larik(K["t13"], 0.6); boom(K["crit30"], 0.8); cring(K["crit30"], 0.5); tekan(w("skill", 59.7), 3); perisai(K["tahan"] - 0.1, 2.0, 0.9); sabet(K["p50"], 0.0, 0.8); sfx("pelindung", pantul(0.6), K["p50"] + 0.05, 0.0, 0.9); boom(K["p50"], 0.8)
tekan(w("skill", 63.6), 1); sabet(K["c2"] + 0.15, 0.1, 1.1); silang(w("makin", 64.9), 0.7); sabet(K["empuk"], 0.1, 0.9); sabet(K["empuk"] + 0.3, 0.2, 1.0)
for i, t in enumerate(K["cc"]): tekan(t, 2 + i); skill(t, 0.7, 72 + 3 * i)
for i in range(5): tekan(K["semua"] + 0.2 * i, i, 0.8)
larik(K["t16"], 0.75)
for i, k in enumerate(("r1", "r2", "r3")): kertas(K[k], 1.1, -0.2 + 0.2 * i); sfx("kaki", kayu(0.2), K[k], 0.0, 0.6)
jeb(w("arcangrovenya", 76.8), 0.6, -0.4); ui(K["dapat1"], 0.8, 1.3); kilau(K["dapat1"], (79, 84, 88), 0.06, 0.6)
silang(K["tunggu"], 0.9); boom(K["tunggu"], 0.8); cring(K["ac"], 0.9); koin(K["ac"] + 0.05, 10, 0.3, 0.8); cring(K["member"], 0.7); ui(K["dolar"], 0.7, 1.0); jeb(K["cek"], 0.6, 0.0); isi(K["titan"], 0.7, 0.6); jeb(K["titan"], 1.0, 0.3); kilau(K["titan"] + 0.03, (72, 79, 84, 88, 91), 0.055, 0.9, 0.3); gema(K["titan"], 0.2, 0.7); ui(K["sama"], 0.6, 1.0); kilau(K["perlu"], (76, 81, 84, 88), 0.06, 0.7); ui(K["perlu"], 0.6, 1.2)
# 3 lord of order
nama(K["loo"]); skill(K["buff"], 0.9, 76)
tekan(w("skill", 92.2), 1); skill(K["l2"], 0.9); kilau(K["p20"], (76, 83, 88, 91), 0.055, 0.7); boom(K["p20"], 0.6); tekan(w("skill", 95.4), 2); sembuh(K["heal"], 1.0); skill(w("damage", 97), 0.7, 74); boom(K["p30"], 0.7); kilau(K["p30"], (76, 83, 88), 0.06, 0.6)
tekan(w("skill", 99.4), 3); larik(K["t23"], 0.7); boom(K["p40"], 0.9); cring(K["p40"], 0.5); tekan(w("skill", 103), 4); perisai(w("damage", 104.2), 3.0, 1.1)
for t in (K["hilang"], K["hilang"] + 1.0): sabet(t, 0.0, 0.8); sfx("pelindung", pantul(0.6), t + 0.04, 0.0, 0.9)
detak(K["detik4"], 4, 0.25, 0.4)
for i, t in enumerate(K["cl"]): tekan(t, 1 + i); skill(t, 0.55, 72 + 2 * i)
sfx("jam", kayu(0.3), K["simpan"], 0.0, 1.0); isi(K["sakit5"], 1.0, 0.9); sfx("raung", raung(1.1, 50), w("serangan", 111.1), 0.2, 0.9); tekan(K["sakit5"] - 0.4, 4); perisai(K["sakit5"] - 0.3, 1.4, 1.0); boom(K["sakit5"], 1.4, 1.8); sfx("pelindung", pantul(0.7), K["sakit5"] + 0.05, 0.0, 1.1); kilau(K["sakit5"] + 0.12, (84, 88, 91), 0.06, 0.6)
jeb(K["cicil"], 0.6, 0.0); ui(w("hari", 115.2), 0.7, 1.1)
for i in range(10): sfx("kertas", kayu(0.12), K["q10"] + 0.04 * i, -0.4 + 0.09 * i, 0.5)
ui(K["sehari1"], 0.8, 1.2); silang(K["telat"], 0.8); silang(K["telat2"], 1.0); boom(K["telat2"], 0.6); kertas(w("level", 122), 1.0); kertas(K["mirror"], 1.1, 0.3); kilau(K["mirror"], (76, 83, 88), 0.07, 0.6, 0.3); kertas(w("join", 125), 1.0)
# 4 archpaladin
nama(K["ap"]); perisai(K["mati"] - 0.05, 1.3, 0.8); sfx("raung", raung(1.0, 54), A[29] + 0.05, 0.3, 0.7); tekan(w("skill", 130), 3); skill(K["a4"], 0.9, 76); sfx("pelindung", dengung(1.2, 250), K["a4"] + 0.25, 0.3, 0.5)
for t, g in ((K["p90"], 0.8), (w("detik", 133.95), 0.55)): sabet(t, -0.3, g); sfx("pelindung", pantul(0.5), t + 0.04, -0.2, 0.8 * g)
detak(K["tujuh"], 4, 0.2, 0.4); tekan(w("skill", 134.4), 2); sembuh(K["aheal"], 1.2); sembuh(K["aheal"] + 0.3, 0.9, 0.2); tekan(w("skill", 137), 1); larik(K["a31"], 0.7); sfx("zap", naik(0.7, 900, 220), K["lemah"], 0.2, 0.7)
tekan(w("skill", 139.6), 4); isi(K["sakit2"], 0.7, 0.8); sabet(K["sakit2"], 0.2, 1.3); boom(K["sakit2"], 1.4, 1.8); cring(K["sakit2"] + 0.05, 0.6); ui(w("kalau", 141.6), 0.6, 0.9); sfx("zap", naik(0.6, 1200, 200), K["lenyap"] - 0.1, 0.2, 0.9); silang(K["lenyap"], 0.8)
for t, n in zip(K["ca"], (4, 2, 2, 2)): tekan(t, n - 1)
skill(K["ca"][0], 0.7, 76); larik(K["a33"], 0.8); detak(w("mau", 150.5), 5, 0.17, 0.5); tekan(K["ca5"], 4); sabet(K["ca5"], 0.1, 1.2); boom(K["ca5"], 1.2, 1.6); sabet(K["tipis"], -0.1, 0.9); mati(K["tipis"] + 0.02, -0.2, 0.5); tekan(K["ca3"], 2); sembuh(K["ca3"] + 0.02, 1.2)
ui(K["agak"], 0.6, 0.8); isi(K["lords"], 0.8, 0.7); jeb(K["lords"], 1.1, 0.3); sfx("raung", raung(1.5, 48), K["lords"] + 0.05, 0.3, 1.1); gema(K["lords"], 0.2, 0.8); kertas(K["q8"], 1.1); kilau(K["artix"], (76, 81, 88), 0.07, 0.6, 0.3); cring(K["nomem"] - 0.35, 0.45); kertas(w("join", 162.4), 1.0); ui(w("tenang", 164.3), 0.6, 1.1); kilau(K["nomem"], (76, 81, 84, 88), 0.06, 0.8); cring(K["nomem"], 0.4)
# 5 legion revenant
nama(K["lr"]); ui(w("paling", 168.8), 0.6, 1.0); sabet(K["g1"], 0.0, 0.8); skill(K["g2"], 0.9, 74); sabet(K["g3"], 0.1, 1.0)
for i, k in enumerate(("g1", "g2", "g3")): ui(K[k], 0.7, 0.9 + 0.15 * i)
ui(w("kenapa", 173.4), 0.7, 0.9)
for t, g in zip(K["r37"], (0.8, 0.8, 1.1)): [sabet(t + 0.03 * i, -0.1 + 0.25 * i, 0.55 * g) for i in range(3)]; boom(t, 0.8 * g)
tekan(w("skill", 178), 3); skill(K["r4"], 0.9, 69)
for i, k in enumerate(("damage", "crit", "dodge")): ui(w(k, (179.1, 179.8, 180.5)[i]), 0.6, 0.9 + 0.15 * i)
kilau(K["p30b"], (74, 81, 86, 90), 0.055, 0.8); boom(K["p30b"], 0.8); tekan(w("skill", 183), 2); perisai(K["r3s"] + 0.3, 3.2, 0.9)
for t, g in ((w("berkurang", 185.3) - 0.1, 0.7), (K["p40b"], 0.9)): sabet(t, -0.2, g); sfx("pelindung", pantul(0.5), t + 0.04, -0.2, 0.9 * g)
kilau(K["rk10"], (74, 81, 86), 0.06, 0.6); larik(K["r40"], 0.5); silang(K["empukb"], 0.6); isi(K["duakali"], 1.2, 0.9); sabet(K["duakali"], 0.2, 1.3); boom(K["duakali"], 1.5, 1.9); cring(K["duakali"] + 0.05, 0.6)
ui(K["bebas"], 0.7, 1.1); larik(K["r41"], 0.6)
for i in range(5): tekan(K["semuab"] + 0.13 * i, i, 0.75)
for i, t in enumerate(K["cr"]): tekan(t, 2 + i); skill(t, 0.7, 72 + 3 * i)
silang(K["putus"], 0.8); kertas(w("level", 204.2), 1.0, -0.2); kertas(w("rank", 205.4), 1.0); kertas(w("jadi", 206.8), 1.0, 0.2); isi(K["legioner"], 0.6, 0.5); boom(K["legioner"], 0.8); gema(K["legioner"], 0.0, 0.6)
silang(K["siap2"], 0.7); boom(K["siap2"], 0.6)
for i in range(20): sfx("kertas", fades(hp(R().standard_normal(ns(0.09)), 2500) * np.exp(-tt(0.09) / 0.03), 0.001, 0.02), K["q20"] - 0.35 + 0.055 * i, -0.5 + 0.05 * i, 0.55)
boom(K["q20"], 0.7); jeb(K["q37"], 1.0, 0.0); mus("brass", I.brass(F(40), 0.8, 0.8, R(), kind="tuba", fall=-2.0), K["q37"] + 0.1); kilau(w("jalan", 215.6), (76, 81, 88), 0.06, 0.6); sfx("raung", raung(1.2, 50), w("kalahin", 216.3), 0.2, 1.0); larik(K["d44"], 0.8)
for i in range(4): ui(K["minggu4"] + 0.12 * i, 0.6, 1.0 + 0.12 * i)
kilau(K["sekali"], (76, 81, 84, 88, 93), 0.055, 1.0); cring(K["sekali"], 0.6); boom(K["sekali"], 0.6)
# 6 king's echo
isi(K["ke"], 1.3, 0.9); nama(K["ke"], 1.15); [mus("brass", I.brass(F(m), 1.2, 0.9, R()), K["ke"] + 0.02 * i) for i, m in enumerate((57, 64, 69))]; jeb(K["kuat"], 0.9, 0.0); kilau(K["kuat"], (76, 81, 88, 93), 0.055, 0.7)
ui(w("kenapa", 226.8), 0.6, 0.9); tekan(w("skill", 227.5), 1); sabet(K["e2"] + 0.15, 0.2, 1.1); silang(w("makin", 228.8), 0.6); sabet(K["empukc"], 0.2, 0.8); tekan(w("skill", 230), 2)
t0 = w("ngumpulin", 230.7)
for i in range(8): sfx("koin", I.glock(F(72 + (0, 2, 4, 5, 7, 9, 11, 12)[i]), 0.8, R(), dur=0.5), t0 + (K["en8"] - t0) * (i + 1) / 8, -0.4 + 0.1 * i, 0.65)
boom(K["en8"], 0.7); tekan(w("skill", 233.7), 4); isi(K["naga"], 1.4, 1.0); naganya(K["naga"] - 0.1, 1.25)
sfx("raung", raung(0.8, 66), A[49] + 0.1, -0.3, 0.8); api(K["pcrit"] - 0.25, 0.9, 0.5); sabet(K["pcrit"], 0.2, 1.2); boom(K["pcrit"], 1.5, 1.9); cring(K["pcrit"] + 0.05, 0.6); pulih(K["mana"], 0.7, 1.0); sabet(K["auto"] + 0.1, 0.2, 0.7); isi(K["x13"] + 0.1, 0.8, 0.8); sabet(K["x13"] + 0.1, 0.2, 1.4); boom(K["x13"] + 0.1, 1.4, 1.8); cring(K["x13"] + 0.15, 0.6); sabet(K["sakit13"], 0.2, 1.1)
for t, n in zip(K["ck"], (2, 3, 2, 3)): tekan(t, n - 1)
larik(K["k50"], 0.75); kilau(K["ck8"], (76, 81, 84, 88), 0.05, 0.8); tekan(K["ck5"], 4); naganya(K["ck5"] + 0.05, 1.0); api(K["ck5"], 0.8, 0.4); sfx("whoosh", X.whoosh(0.5, R(), peak=0.5), w("ulang", 249) - 0.1, 0.0, 0.7); sabet(w("ulang", 249) + 0.1, 0.2, 0.8)
sfx("raung", raung(1.0, 54), K["nyerang"] - 0.2, 0.3, 0.9); tekan(K["e4"], 3); perisai(K["e4"] + 0.05, 3.0, 1.0)
for t, g in ((K["tahan2"], 0.9), (K["tahan2"] + 0.8, 0.6), (w("nyerang", 255.3), 0.8)): sabet(t, -0.2, g); sfx("pelindung", pantul(0.6), t + 0.04, -0.2, 0.9 * g)
detak(K["detik2"], 3, 0.22, 0.4); sfx("raung", raung(0.6, 95), K["paksa"] + 0.03, 0.3, 0.8); boom(K["paksa"], 0.7); sfx("zap", pantul(0.4), K["paksa"], 0.2, 0.7); jeb(K["taunt"], 0.8, 0.0); silang(K["scroll"], 0.9)
for i, t in enumerate((w("level", 259.2), w("rank", 260.3), w("rank", 261.4), w("tamatin", 263))): kertas(t, 1.0, -0.3 + 0.2 * i)
ui(K["b4"], 0.7, 1.0)
for i, k in enumerate(("pedang", "mace", "mahkota", "armor")): jeb(K[k], 0.6, (-0.4, 0.4, -0.2, 0.2)[i]); kilau(K[k] + 0.02, (72 + 4 * i, 79 + 4 * i, 84 + 4 * i), 0.05, 0.6, (-0.4, 0.4, -0.2, 0.2)[i])
kilau(w("gampang", 270.9), (76, 81, 84), 0.06, 0.6); sfx("whoosh", X.whoosh(0.4, R(), peak=0.6), K["dinding"] - 0.35, 0.3, 0.8); sfx("pukul", dentang(0.8), K["dinding"], 0.3, 0.6); kilau(K["dinding"], (79, 84, 88), 0.06, 0.6, 0.3)
ui(w("armornya", 273.3), 0.6, 0.9); kaya(K["juta50"], 1.2, 48); kaya(K["gold"], 0.8, 24); ui(w("tenang", 276.9), 0.6, 1.2); kertas(w("cara", 277.7), 1.2, 0.3); cring(K["video"], 0.6)
# penutup
for a, L in ((K["t1"], (K["t1a"], K["t1b"])), (K["t2"], (K["t2a"], K["t2b"])), (K["t3"], (K["t3a"],)), (K["t4"], (K["t4a"],))):
    kertas(a, 0.9)
    for i, t in enumerate(L): ui(t, 0.7, 1.0 + 0.15 * i); kilau(t, (76, 83, 88), 0.05, 0.45, -0.2 + 0.4 * i)
for i in range(6): ui(K["berapa"] + 0.05 * i, 0.55, 0.9 + 0.1 * i)
ui(K["tulis"], 0.9, 1.3); boom(K["tulis"], 0.6); kilau(K["tulis"] + 0.05, (84, 88, 91, 96), 0.06, 0.6); ui(K["follow"], 0.8, 1.0); boom(K["funky"], 0.9); gema(K["funky"], 0.0, 0.6); kilau(K["funky"] + 0.03, (79, 84, 88, 91), 0.055, 0.9)

# ---------------- lapisan intens: drum perang di atas lagu, mengikuti emosi cerita ----------------
ALUR = [(0.0, .7, .6, .6), (A[3], .6, .5, .5), (A[4], .4, .5, .4), (A[5], .8, .7, .7), (A[6], .4, .4, .4), (A[7], .6, .6, .6), (A[10], .8, .7, .7), (A[11], .4, .5, .4), (A[12], .5, .5, .5), (A[13], .65, .6, .6), (A[17], .35, .45, .4), (A[18], .2, .3, .3), (A[19], .5, .5, .5), (A[20], .5, .5, .5), (A[21], .65, .6, .6), (A[25], .8, .7, .7), (A[26], .35, .45, .4), (A[28], .5, .5, .5),
        (A[29], .7, .6, .6), (A[32], .85, .7, .7), (A[34], .6, .5, .6), (A[35], .35, .45, .4), (A[36], .6, .6, .6), (A[37], .7, .6, .6), (A[40], .85, .8, .7), (A[41], .7, .6, .6), (A[42], .35, .45, .4), (A[43], .5, .5, .5), (A[44], .8, .7, .7), (A[45], .4, .5, .4), (A[46], .7, .6, .7), (A[47], .8, .7, .7), (A[48], 1, .9, .9), (A[50], 1, .9, .9), (A[51], .85, .7, .7), (A[52], .4, .5, .4), (A[55], .6, .6, .6), (A[56], .35, .45, .4), (A[57], .6, .6, .6)]
PUNCAK = [(K[n], g) for n, g in (("pental", .7), ("naga0", 1.0), ("sh", .5), ("sc", .5), ("loo", .5), ("sakit5", .8), ("ap", .5), ("sakit2", .8), ("lords", .8), ("lr", .5), ("duakali", 1.0), ("ke", .9), ("naga", 1.2), ("pcrit", .8), ("x13", .9), ("ck5", .9), ("juta50", .6), ("funky", .6))]
NAIK = [(K[n] - 1.6, K[n]) for n in ("naga0", "sakit5", "duakali", "ke", "naga", "ck5")]
JEDA = [(K[n] - 0.3, K[n]) for n in ("naga0", "duakali", "naga")]
