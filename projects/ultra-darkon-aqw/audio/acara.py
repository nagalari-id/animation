# Isi suara film "Ultra Darkon". Detik kejadian diambil dari kj.json (ditulis scripts/cek_cerita.mjs dari story.ts), sama persis dengan gambar dan teks.
# 1) alat tambahan  2) musik cadangan (hanya kalau tidak ada lagu)  3) efek suara per kejadian  4) peta intensitas untuk lapisan drum
from alat_suara import *
import intens
PUDAR = 0.15     # lagunya sudah disusun (susun_lagu.py 336 544 96) dan punya penutup sendiri di akhir film: tidak perlu dipudarkan 2 detik
RATAKAN = False   # VO ElevenLabs sudah rata (sebaran 0,75 dB): jangan diolah lagi
_d = json.load(open(os.path.join(HERE, "kj.json"))); K = _d["KJ"]; A = {i: a for i, a, b, _ in _d["SHOTS"]}; B = {i: b for i, a, b, _ in _d["SHOTS"]}
s = saat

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

# ---------------- musik cadangan ----------------
if not ADA_LAGU:
    bagian(0.0, A[4], ["Am", "F", "E"], drum=0.9, arp=0.4, chord="brass"); bagian(A[4], A[14], ["C", "F", "Am", "G"], drum=0.8, arp=0.5, chord="pad"); bagian(A[14], A[22], ["Am", "F", "C", "G"], drum=0.7, arp=0.5, chord="pad")
    bagian(A[22], A[31], ["Am", "F", "G", "E"], drum=1.0, arp=0.4, chord="stab"); bagian(A[31], A[43], ["Am", "Em", "F", "E"], drum=1.1, arp=0.4, chord="brass"); bagian(A[43], DUR, ["F", "G", "C"], drum=0.9, arp=0.6, chord="pad")
SEC = [(0.0, 0), (A[4], -0.5), (A[22], 0), (A[31], 0.5), (A[43], 0)]

# ---------------- efek suara per kejadian ----------------
# pembuka
boom(0.05, 0.9); sfx("raung", raung(1.0, 60), 0.12, 0.3, 0.8); ui(s("kalau", 1), 0.6, 0.8); pulih(K["nambah"], 0.6, 1.2); isi(K["jurus"] + 0.1, 0.7, 0.7); jeb(s("ultra", 1), 1.1, 0.1); sfx("raung", raung(1.2, 48), s("ultra", 1) + 0.06, 0.1, 1.2)
larik(K["h2"], 0.8); ledakan(K["ledak1"], 1.1); pulih(K["balik1"] - 0.25, 0.6, 1.1); sabet(K["mati1"] - 0.02); tim_mati(K["mati1"], 1.0)
perisai(K["skill1"], 2.0); ui(s("nyelamatin"), 0.6, 1.2); sfx("zap", naik(0.5, 260, 1800), K["apa"] - 0.5, 0.1, 0.6); boom(K["apa"], 0.9); kilau(K["apa"] + 0.03, (76, 83, 88), 0.07, 0.6); ui(K["tonton"], 0.7, 1.1); jeb(K["cara"] - 0.16, 0.8, 0.0)
# info boss
jeb(K["boss"], 1.0, 0.1); sfx("raung", raung(1.0, 56), K["boss"] + 0.06, 0.2, 0.9); ui(s("boss", 1), 0.6, 0.9)
for i in range(4): jeb(K["orang4"] - 0.1 + 0.09 * i, 0.45, -0.5 + 0.33 * i)
ui(s("syaratnya"), 0.6, 0.9); boom(K["level"], 0.6); kilau(K["level"] + 0.03, (79, 84, 88), 0.06, 0.6); kertas(K["tamat"], 1.1, 0.3); cring(K["tamat"] + 0.12, 0.5)
sfx("whoosh", X.whoosh(0.5, R(), peak=0.6, f_lo=300, f_hi=2600), K["masuk"] - 0.2, 0.0, 0.9); kilau(K["masuk"] + 0.05, (76, 83, 88), 0.06, 0.6, 0.2); ui(s("ambil"), 0.7, 1.1); kertas(K["quest"], 1.2); cring(K["la"], 0.6)
ui(s("hadiahnya"), 0.6, 1.0); kaya(K["gold"], 1.2, 44)
for i in range(5): ui(K["insignia"] + 0.08 * i, 0.5, 0.9 + 0.08 * i); sfx("koin", I.glock(F(79 + 2 * i), 0.6, R(), dur=0.5), K["insignia"] + 0.08 * i, -0.4 + 0.2 * i, 0.5)
ui(s("enhancement", 1), 0.6, 0.9); sfx("zap", naik(0.5, 260, 1900), K["concerto"] - 0.5, 0.2, 0.6); boom(K["concerto"], 0.8); kilau(K["concerto"] + 0.03, (79, 84, 88, 91, 96), 0.055, 0.8, 0.2)
boom(K["hp22"], 0.9); detak(s("waktu", 1) + 0.05, 7, 0.24, 0.5); detak(K["kelewat"] - 0.72, 6, 0.12, 0.6); sfx("jam", I.glock(F(64), 0.9, R(), dur=2.0), K["kelewat"], 0.0, 0.7); tim_mati(K["mati2"], 1.0)
# tim
ui(s("pertama"), 0.7, 1.0); jeb(K["tim"], 0.7, 0.0); jeb(K["taunt2"], 0.6, -0.4); ui(K["taunt2"], 0.7, 0.9); sembuh(K["heal2"], 0.8, 0.4); ui(K["heal2"], 0.7, 1.2)
for t, p in ((K["lr"], -0.3), (K["sc"], 0.3)): jeb(t, 0.8, p); swing(t + 0.12, 0.9, p); kilau(t + 0.1, (72, 79, 84), 0.06, 0.4, p)
silang(s("wajib"), 0.5); kertas(K["scroll"], 1.3); boom(K["scroll"], 0.6); sfx("zap", naik(0.5, 300, 1600), K["spell"] - 0.45, 0.2, 0.6); kilau(K["spell"], (76, 83, 88, 95), 0.07, 0.7, 0.2)
for t, p in ((K["lc"], -0.2), (K["loo"], 0.2)): jeb(t, 0.7, p); sembuh(t + 0.08, 0.8, p)
sfx("whoosh", X.whoosh(0.4, R(), peak=0.6, tail=0.1), A[13] - 0.2, 0.0, 0.9)
for i in range(5): sfx("kertas", kayu(0.14), A[13] + 0.07 + 0.08 * i, -0.3 + 0.15 * i, 0.6); ui(A[13] + 0.07 + 0.08 * i, 0.35, 0.85 + 0.08 * i)
sfx("jam", X.clink(R(), f0=1500, dur=0.05), K["shot"], 0.0, 1.0); sfx("kertas", fades(hp(R().standard_normal(ns(0.09)), 3000) * np.exp(-tt(0.09) / 0.02), 0.001, 0.02), K["shot"] + 0.05, 0.0, 1.0); ui(K["shot"], 0.6, 1.3)
# loop taunt
ui(s("kedua"), 0.7, 1.0); jeb(K["loop"], 0.7, 0.0); swing(K["loop"] + 0.1, 0.8); ui(s("maksa"), 0.6, 0.9); taunt(K["ngincar"], -0.2, 0.8); sabet(K["incarT"], -0.3, 0.7)
taunt(K["pakai"] + 0.3, 0.0, 1.1); detak(K["enam"], 6, 0.17, 0.5); ui(s("kenapa"), 0.6, 0.9); isi(K["semua4"], 0.8, 0.8)
for i in range(4): sabet(K["semua4"] + 0.06 * i, -0.45 + 0.3 * i, 0.7)
boom(K["semua4"] + 0.05, 0.9); ui(s("loop", 2), 0.6, 1.0); swing(K["gantian"], 0.9); kilau(K["gantian"] + 0.04, (76, 81, 84), 0.07, 0.5)
taunt(K["lrT"], -0.4); sfx("jam", kayu(0.25), K["tkg"], 0.2, 0.9); boom(K["tkg"], 0.6); detak(K["tkg"] + 0.3, 7, 0.2, 0.45); silang(K["hilang"], 1.0); taunt(K["scT"], -0.1, 1.05)
ui(K["balikLr"], 0.6, 1.0); kertas(K["siap"], 0.9); taunt(K["siap"] + 0.35, -0.4, 0.7); taunt(K["ulang"] + 0.25, -0.1, 0.7); taunt(K["ulang"] + 0.85, -0.4, 0.6)
silang(K["bareng"], 0.9); kertas(K["bareng"] - 0.1, 0.9, -0.4); kertas(K["bareng"] - 0.05, 0.9, 0.4); mati(K["bareng"] + 0.15, 0.2, 0.4); silang(K["buang"], 1.1); boom(K["buang"], 0.7)
# fase 1
jeb(K["fase1"], 1.1, 0.1); sfx("raung", raung(1.2, 52), K["fase1"] + 0.05, 0.2, 1.1); gema(K["fase1"]); detak(s("tiap", 1), 6, 0.2, 0.45); sabet(K["motong"], 0.2, 1.2); boom(K["motong"] + 0.03, 1.0); mati(K["motong"] + 0.05, 0.2, 0.7)
for i in range(6): ui(K["acak"] + 0.09 * i, 0.4, 0.8 + 0.12 * (i % 3))
silang(K["ditaunt"], 0.9); sembuh(K["jHeal"] + 0.2, 0.5, -0.4); sembuh(K["jHeal"] + 0.22, 0.5, 0.4); silang(s("barengan", 2), 1.0); sembuh(K["heal1"], 0.8, 0.4); ui(K["simpan"], 0.7, 0.8); sabet(K["kena1"], 0.0, 0.9); sembuh(K["nolong"] + 0.1, 0.9, -0.3)
sfx("raung", raung(0.9, 62), A[25] + 0.1, 0.2, 0.7)
for i, (t, m) in enumerate(zip(K["nada"], (62, 64, 65, 67, 69, 71))):   # re mi fa sol la si: tangga nada sungguhan, makin keras
    sfx("nada", I.glock(F(m + 12), 1.0, R(), dur=1.0), t, -0.4 + 0.15 * i, 0.65 + 0.04 * i); sfx("nada", I.brass(F(m), 0.45, 0.5 + 0.08 * i, R()), t, 0.0, 0.26 + 0.03 * i); sabet(t, -0.3 + 0.1 * i, 0.4 + 0.05 * i)
isi(K["doo"], 0.7, 0.8); sfx("nada", I.glock(F(84), 1.0, R(), dur=1.6), K["doo"], 0.0, 1.2); sfx("nada", I.brass(F(72), 1.0, 1.0, R()), K["doo"], 0.0, 0.6); sfx("raung", raung(1.0, 50), K["doo"], 0.1, 1.0); sabet(K["kenaDo"], 0.0, 1.3); boom(K["kenaDo"], 1.2, 1.6); mati(K["mati3"], 0.0, 1.0)
jeb(K["kejar"], 0.8, 0.0); larik(K["h26"], 0.75); boom(K["tujuh"], 0.8); kilau(K["tujuh"] + 0.05, (79, 84, 88), 0.06, 0.5)
# fase 2
jeb(K["fase2"], 1.1, 0.1); sfx("raung", raung(1.2, 50), K["fase2"] + 0.05, 0.2, 1.1); gema(K["fase2"]); ui(K["awas"], 0.7, 0.8); taunt(A[28] + 0.4, -0.4, 0.6); sfx("ui", pop_(180, 520, 0.24), K["tanam"], -0.3, 1.0); sfx("pelindung", dengung(0.9, 110), K["tanam"], -0.3, 0.5)
for t, f, g in ((K["b1"], 180, 0.8), (K["b2"], 260, 1.0)): sabet(t, -0.2, g); sfx("ui", pop_(f, 3 * f, 0.26), t + 0.06, -0.1, 1.0)
isi(K["b3"], 0.6, 0.8); sabet(K["b3"], 0.0, 1.4); boom(K["b3"], 1.3, 1.6); sfx("raung", raung(0.9, 48), K["b3"] + 0.05, 0.2, 0.9); mati(K["mati4"], -0.1, 1.1)
taunt(K["t30a"], -0.4, 0.8); taunt(K["t30b"], -0.1, 0.8); kilau(K["aman"], (76, 79, 84, 88), 0.055, 0.8); cring(K["aman"] + 0.05, 0.5)
# ledakan 20%
sfx("pelindung", dengung(1.6, 65), A[31], 0.0, 0.7); boom(K["bahaya"], 1.1, 1.6); sfx("raung", raung(1.3, 44), K["bahaya"] + 0.04, 0.1, 1.2); detak(K["dua0"], 8, 0.16, 0.45); ledakan(K["ledak2"], 1.25); tim_mati(K["mati5"], 0.9)
sfx("zap", naik(0.6, 300, 2200), K["lima"] - 0.6, 0.1, 0.7); boom(K["lima"], 0.9); kilau(K["lima"] + 0.03, (79, 84, 88, 91, 96), 0.055, 0.9); perisai(K["ledak3"] - 0.45, 2.2, 0.8); ledakan(K["ledak3"], 0.85); sfx("pelindung", pantul(0.6), K["ledak3"] + 0.12, 0.0, 1.0)
for i in range(4): ui(K["nol3"] + 0.05 * i, 0.45, 1.0 + 0.12 * i)
kilau(K["nol3"] + 0.1, (84, 88, 91), 0.06, 0.6); perisai(s("efeknya", 2), 2.0, 0.6); detak(s("efeknya", 2) + 0.15, 4, 0.5, 0.55); sfx("ui", pop_(700, 220, 0.24), s("efeknya", 2) + 2.0, 0.0, 0.8); detak(s("dan", 5) + 0.1, 11, 0.24, 0.42); boom(K["pas"], 0.7); ui(K["pas"], 0.8, 1.2)
boom(K["dua12"], 0.7); ui(K["dua12"], 0.7, 0.9); silang(K["stop"], 1.2); boom(K["stop"], 0.8); sfx("jam", kayu(0.3), K["simpan2"], 0.0, 1.1); ui(K["simpan2"], 0.6, 0.8)
boom(K["em47"], 0.7); ui(K["em47"], 0.7, 1.0); perisai(K["pakai5"], 3.6, 1.1); boom(K["pakai5"], 0.8); larik(K["h35"], 0.8); ledakan(K["ledak4"], 1.1); sfx("pelindung", pantul(0.6), K["ledak4"] + 0.12, 0.0, 1.0); kilau(K["selamat"], (76, 79, 84, 88, 91), 0.06, 1.0); cring(K["selamat"] + 0.05, 0.7)
# fase terakhir
pulih(K["nambah2"], 0.9, 1.1); pulih(K["balik9"], 0.5, 1.2); boom(K["balik9"], 0.8); ui(K["jangan3"], 0.7, 0.9); ledakan(K["fase3"], 0.7); sfx("raung", raung(1.6, 42), K["fase3"] + 0.05, 0.1, 1.4)
sfx("pelindung", dengung(2.4, 165), K["lima0"], 0.2, 0.7); detak(K["lima0"], 8, 0.24, 0.45)
for t in K["h37"]: swing(t, 0.8, 0.1); sfx("zap", pantul(0.35), t, 0.2, 0.8)
boom(K["kebal"], 0.7); sabet(K["sakit"], -0.1, 1.2); boom(K["sakit"], 1.0); mati(K["sakit"] + 0.05, -0.1, 0.5); sembuh(K["potong"] - 0.4, 0.5); sfx("ui", pop_(700, 180, 0.3), K["potong"], 0.0, 1.0); boom(K["potong"], 0.6)
sfx("whoosh", X.whoosh(0.45, R(), peak=0.6, f_lo=300, f_hi=2600), s("cape") - 0.2, 0.3, 0.8); silang(K["vain"], 1.2); boom(K["vain"], 0.9); sembuh(s("heal-nya"), 0.6, -0.2); sfx("zap", naik(0.8, 900, 200), K["ngurang"], -0.2, 0.7); mati(K["ngurang"] + 0.7, -0.2, 0.7)
ui(K["buru"], 0.6, 0.8); boom(K["tahan"], 1.0); gema(K["tahan"], 0.0, 0.7); perisai(K["tahan"], 1.0, 0.5); taunt(K["tg"] + 0.35, -0.4, 0.8); sembuh(K["hg"] + 0.05, 0.8, 0.2); sembuh(K["hg"] + 0.5, 0.8, 0.4)
detak(K["lewat"], 7, 0.22, 0.45); isi(K["kebalik"], 0.9, 0.8); boom(K["kebalik"], 1.4, 1.8); sfx("pukul", dentang(0.8), K["kebalik"], 0.2, 1.0); kilau(K["kebalik"] + 0.05, (76, 83, 88, 91, 96), 0.05, 0.9); sfx("ui", pop_(700, 220, 0.3), K["dnol"], 0.0, 1.0); boom(K["tiga"], 0.9)
larik(K["h41"], 1.0); boom(K["habisin"], 1.7, 2.2); gema(K["habisin"], 0.0, 1.2); sfx("raung", raung(1.4, 58), K["habisin"] + 0.05, 0.2, 1.1); kaya(K["habisin"] + 0.15, 0.9, 36)
silang(s("jangan", 6), 0.7); sabet(K["mati6"] - 0.05, -0.1, 1.0); mati(K["mati6"], -0.1, 1.0); pulih(K["tambah"], 0.6, 1.0); boom(K["t750"], 0.7)
# penutup
ui(s("jadi", 8), 0.6, 0.9); boom(K["ingat"], 0.6)
for i, k in enumerate(("r1", "r2", "r3")): kertas(K[k], 1.1, -0.2 + 0.2 * i); sfx("kaki", kayu(0.2), K[k], 0.0, 0.8)
sembuh(K["r2"] + 0.05, 0.6, 0.3); perisai(K["r3"], 0.9, 0.5); ui(K["follow"], 0.8, 1.0); boom(K["funky"], 0.8); kilau(K["funky"] + 0.03, (79, 84, 88, 91), 0.055, 0.8)
sfx("raung", raung(0.8, 60), A[45] + 0.1, 0.2, 0.7)
for i in range(3): ui(K["berapa"] + 0.09 * i, 0.8, 0.9 + 0.15 * i)
ui(K["tulis"], 0.9, 1.3); boom(K["tulis"], 0.6); kilau(K["tulis"] + 0.05, (84, 88, 91, 96), 0.06, 0.6)

# ---------------- lapisan intens: drum perang di atas lagu, mengikuti emosi cerita ----------------
ALUR = [(0.0, .7, .6, .6), (A[3], .4, .5, .5), (A[4], .6, .5, .5), (A[5], .3, .4, .4), (A[8], .7, .6, .6), (A[9], .4, .5, .45), (A[13], .1, .3, .3), (A[14], .5, .5, .5), (A[17], .7, .6, .6), (A[18], .5, .5, .5), (A[21], .4, .5, .5), (A[22], .85, .7, .7), (A[24], .6, .6, .6), (A[25], .8, .7, .7), (A[26], 1, .9, .8), (A[27], .85, .7, .7), (A[30], .6, .6, .6), (A[31], 1, .9, .9), (A[32], .6, .6, .6), (A[34], .7, .7, .7), (A[35], 1, .9, .9), (A[36], .7, .6, .7), (A[37], .9, .8, .8), (A[39], .6, .6, .6), (A[40], .9, .8, .8), (K["kebalik"], 1, 1, .9), (A[42], .5, .6, .6), (A[43], .6, .6, .6), (A[44], .6, .6, .6)]
PUNCAK = [(K[n], g) for n, g in (("ledak1", 1), ("cara", .6), ("boss", .6), ("fase1", .9), ("kenaDo", .8), ("fase2", .9), ("b3", .8), ("ledak2", 1.1), ("lima", .7), ("ledak4", 1), ("fase3", 1.1), ("kebalik", 1), ("habisin", 1.1), ("funky", .5))]
NAIK = [(K[n] - 1.6, K[n]) for n in ("ledak1", "fase1", "fase2", "ledak2", "ledak4", "fase3", "kebalik", "habisin")]
JEDA = [(K[n] - 0.35, K[n]) for n in ("ledak2", "fase3", "kebalik")]
