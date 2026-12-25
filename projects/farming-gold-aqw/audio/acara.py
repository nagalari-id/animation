# Isi suara film "farming gold". Detik kejadian diambil dari kj.json (ditulis scripts/cek_cerita.mjs dari story.ts), sama persis dengan gambar dan teks.
# 1) alat koin/kertas  2) musik per bagian  3) efek suara per kejadian  4) peta intensitas (hanya kalau ada lagu)
from alat_suara import *
import intens
_d = json.load(open(os.path.join(HERE, "kj.json"))); K = _d["KJ"]; A = {i: a for i, a, b, _ in _d["SHOTS"]}; B = {i: b for i, a, b, _ in _d["SHOTS"]}
s = saat

# ---------------- alat tambahan ----------------
def koin(t, n=14, g=0.3, d=1.2, p=0.0):
    r = R()
    for i in range(n): sfx("koin", X.clink(R(), f0=2700 + 1500 * r.random(), dur=0.09), t + d * (i / n) ** 1.4 + 0.02 * r.random(), float(np.clip(p + r.uniform(-0.6, 0.6), -0.9, 0.9)), g * (0.7 + 0.5 * r.random()))
def cring(t, g=0.8, m=88, p=0.1): sfx("koin", I.glock(F(m), 0.8, R(), dur=0.7), t, p, g); sfx("koin", I.glock(F(m + 5), 0.8, R(), dur=1.0), t + 0.075, p, g)   # bunyi dapat uang
def kaya(t, g=1.0, n=30): boom(t, 0.85 * g, 1.5); cring(t + 0.03, 0.9 * g); koin(t + 0.05, n, 0.34 * g, 1.7); kilau(t + 0.14, (79, 84, 88, 91, 96), 0.05, 0.55 * g)
def jeb(t, g=0.9, p=0.2): sfx("whoosh", X.whoosh(0.4, R(), peak=0.8, tail=0.08), t - 0.32, p, 0.7 * g); boom(t, 0.8 * g, 1.1); sfx("kaki", kayu(0.25), t + 0.01, p, 0.9 * g)   # monster mendarat
def kertas(t, g=0.8, p=0.1): sfx("kertas", fades(hp(R().standard_normal(ns(0.16)), 2500) * np.exp(-tt(0.16) / 0.04) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * tt(0.16))), 0.001, 0.03), t - 0.02, p, 0.5 * g); ui(t, 0.55 * g, 1.1)
def kunci(t, g=1.0): sfx("pukul", dentang(0.35), t, 0.1, 0.7 * g); sfx("kaki", kayu(0.2), t + 0.07, 0.1, 0.9 * g)
def klik(t, d, n, g=0.45, akhir=2.2):  # roda berputar: klik rapat lalu melambat
    for i in range(n): sfx("jam", X.clink(R(), f0=1500 if i % 2 else 1750, dur=0.05), t + d * (i / n) ** akhir, 0.1, g)
def larik(T_, g=0.9, p=0.1):
    for i, t in enumerate(T_): hit(t, p + 0.12 * (-1) ** i, g)
def detak(t, n, dt, g=0.45):
    for i in range(n): sfx("jam", X.clink(R(), f0=2300 if i % 2 else 1900, dur=0.06), t + i * dt, 0.0, g)
TK = [intens.taiko(rng(5), 1, f) for f in (58, 62, 60)]; KC = [intens.taiko(rng(6), .8, 105), intens.taiko(rng(7), .8, 118)]
def perang(t0, t1, v=0.8):   # drum perang di atas musik, satu ketukan dengan bagian()
    i = 0
    while t0 + i * Q / 2 < t1 - 0.08:
        t, k = t0 + i * Q / 2, i % 16
        if k in (0, 3, 6, 8, 11, 14): mus("perc", TK[i % 3], t, 0.0, v * (1.0 if k in (0, 6) else 0.75))
        elif v > 0.7 and k in (5, 13, 15): mus("perc", KC[i % 2], t, 0.35 if i % 2 else -0.35, 0.4 * v)
        i += 1
def puncak(t, g=1.0, c="C"): mus("bas", intens.braam(rng(int(t * 10)), F(CH[c][0] - 12 if CH[c][0] > 43 else CH[c][0]) , 2.0), t, 0.0, 0.8 * g); mus("perc", intens.taiko(rng(9), 1.2, 50), t, 0.0, g)
def tanjak(a, b, g=0.32): mus("perc", intens.naikan(rng(int(a * 10)), b - a - 0.03, Q / 2), a, 0.0, g)

# ---------------- melodi ----------------
GOLD = [(0, .5, 79), (.5, .5, 84), (1, 1, 88), (2, .5, 86), (2.5, .5, 84), (3, 1, 86), (4, .5, 77), (4.5, .5, 81), (5, 1, 84), (6, .5, 83), (6.5, .5, 81), (7, 1, 79), (8, .5, 76), (8.5, .5, 79), (9, 1, 84), (10, .5, 83), (10.5, .5, 79), (11, 1, 81), (12, 1.5, 83), (13.5, .5, 84), (14, 1.8, 86)]
JALAN = [(0, 1, 76), (1, .5, 79), (1.5, .5, 76), (2, 2, 74), (4, 1, 72), (5, .5, 74), (5.5, .5, 76), (6, 2, 79), (8, 1, 81), (9, .5, 79), (9.5, .5, 76), (10, 2, 72), (12, 1.5, 74), (13.5, .5, 71), (14, 1.8, 74)]
GELAP = [(0, .75, 69), (1, .5, 72), (1.5, .5, 71), (2, 1.5, 69), (4, .75, 65), (5, .5, 69), (5.5, .5, 67), (6, 1.5, 65), (8, .75, 67), (9, .5, 71), (9.5, .5, 69), (10, 1.5, 67), (12, 1, 68), (13, 1, 71), (14, 1.8, 76)]
JUARA = [(0, 1.5, 72), (1.5, .5, 76), (2, 2, 79), (4, 1.5, 81), (5.5, .5, 79), (6, 2, 77), (8, 1.5, 79), (9.5, .5, 76), (10, 2, 84), (12, 1.5, 83), (13.5, .5, 79), (14, 1.8, 86)]
CGAF, AFCG, AFGE, FGAC = ["C", "F", "Am", "G"], ["Am", "F", "C", "G"], ["Am", "F", "G", "E"], ["F", "G", "Am", "C"]
def ulang(M, n, L=16): return [(b + L * i, d, m) for i in range(n) for b, d, m in M]

# ---------------- susunan musik: tiap bagian mulai tepat di pergantian adegan ----------------
bagian(0.0, K["koin52"] - 0.3, ["Am", "F"], drum=0.5, arp=0.5, chord="pad", crash=0.2); gulung(1.7, K["koin52"], 0.8); tanjak(1.2, K["koin52"])
pukul(K["koin52"], "C", 1.3); bagian(K["koin52"], A[2], ["C"], drum=1.0, arp=0.6, chord="", mel=GOLD, melv=0.36, crash=0)
bagian(A[2], A[3], ["Am", "E"], drum=0.0, arp=0.55, bas=0.5, chord="pad", arpk="glock", crash=0.2)
bagian(A[3], A[4], ["Am", "F", "G"], drum=0.7, arp=0.5, chord="pad", crash=0.3); gulung(A[4] - 1.3, A[4], 0.7)
bagian(A[4], A[7], CGAF, drum=0.85, arp=0.5, chord="pad", mel=ulang(GOLD, 2), melv=0.3, crash=0.45)
bagian(A[7], A[9], ["Dm", "Am", "E"], drum=0.7, arp=0.45, chord="pad", crash=0.4); tanjak(A[9], K["lima"], 0.3)
bagian(A[9], K["lima"], ["F"], drum=0.4, arp=0.5, chord="pad", crash=0); pukul(K["lima"], "C", 1.4); puncak(K["lima"], 0.7); bagian(K["lima"], A[10], ["C", "G"], drum=1.0, arp=0.6, chord="", mel=GOLD, melv=0.36, crash=0)
def tempat(i, akhir, prog, mel, mk, r, v, dv, kuat, bab="pad", mv=0.34):   # satu peringkat: diam sebentar -> monster mendarat -> jalan
    bagian(A[i], r - 0.05, [prog[0]], drum=0.0, arp=0.4, bas=0.5, chord="pad", crash=0.2); gulung(A[i] + 0.2, r, 0.6); puncak(r, 0.6 * kuat, prog[0]); bagian(r, akhir, prog, drum=dv, arp=0.45, chord=bab, mel=mel, mk=mk, melv=mv, crash=0.5); perang(r, B[i], v)
tempat(10, A[12], CGAF, ulang(JALAN, 2), "lead", K["r7"], 0.55, 0.85, 0.8)
tempat(12, A[15], AFCG, ulang(JUARA, 3), "horn", K["r6"], 0.6, 0.85, 0.9); gulung(K["koin6"] - 1.0, K["koin6"], 0.7)
pukul(K["koin6"], "C", 1.3); bagian(K["koin6"], A[16], ["C", "G"], drum=1.0, arp=0.6, chord="", mel=GOLD, melv=0.36, crash=0)
tempat(16, A[19], FGAC, ulang(geser(JALAN, 5), 2), "lead", K["r5"], 0.65, 0.9, 0.9)
tempat(19, K["setor4"] - 0.05, AFGE, GELAP, "horn", K["r4"], 0.7, 0.85, 1.0, "stab", 0.45); pukul(K["setor4"], "C", 1.2); bagian(K["setor4"], A[22], ["C"], drum=1.0, arp=0.6, chord="", crash=0)
tempat(22, A[24], ["Am", "Em", "F", "E"], geser(GELAP, 12), "lead", K["r3"], 0.75, 0.9, 1.0, "pad", 0.26)
bagian(A[24], K["lemah"], ["E"], drum=0.0, arp=0.4, bas=0.6, chord="pad", crash=0.2); tanjak(A[24], K["lemah"], 0.34); puncak(K["lemah"], 0.8, "Am"); bagian(K["lemah"], A[25], ["Am", "F"], drum=1.05, arp=0.4, chord="stab", crash=0.5); perang(K["lemah"], A[25], 1.0)
bagian(A[25], A[26], ["F", "G", "C"], drum=0.75, arp=0.6, chord="pad", arpk="glock", mel=GOLD, melv=0.28, crash=0.3)
tempat(26, A[28], AFGE, ulang(GELAP, 2), "horn", K["r2"], 0.9, 1.0, 1.1, "stab", 0.5)
bagian(A[28], K["stop"], ["Dm"], drum=0.6, arp=0.3, chord="stab", crash=0.4); perang(A[28], K["stop"], 0.8); bagian(K["stop"] + 0.5, A[29], ["E"], drum=0.0, arp=0.4, bas=0.5, chord="pad", crash=0)
bagian(A[29], A[30], CGAF, drum=0.85, arp=0.5, chord="pad", mel=ulang(JALAN, 2), melv=0.3, crash=0.35); gulung(A[30] - 0.9, s("satu", 5), 0.8)
puncak(s("satu", 5), 0.9, "Am"); bagian(s("satu", 5), K["juta3"] - 0.05, ["Am", "F", "G"], drum=1.0, arp=0.35, chord="brass", mel=GELAP, mk="horn", melv=0.5, crash=0.6); perang(s("satu", 5), K["juta3"], 1.0); tanjak(K["juta3"] - 1.6, K["juta3"], 0.34)
pukul(K["juta3"], "C", 1.5, 1.1); puncak(K["juta3"], 0.9); bagian(K["juta3"], A[31], ["C", "F"], drum=1.1, arp=0.6, chord="", mel=GOLD, melv=0.4, crash=0); perang(K["juta3"], A[31], 0.8)
bagian(A[31], A[33], AFCG, drum=0.8, arp=0.5, chord="pad", mel=ulang(JUARA, 2), mk="horn", melv=0.36, crash=0.35)
bagian(A[33], A[34], ["Am", "E"], drum=1.0, arp=0.35, chord="stab", crash=0.5); perang(A[33], A[34], 0.9)
bagian(A[34], K["juta13"], ["F"], drum=0.8, arp=0.5, chord="pad", crash=0.3); bagian(K["juta13"], K["juta67"] - 0.05, ["G", "Am"], drum=0.95, arp=0.55, chord="pad", crash=0.5); tanjak(K["juta67"] - 1.9, K["juta67"], 0.36); gulung(K["juta67"] - 1.0, K["juta67"], 0.8)
pukul(K["juta67"], "C", 1.6, 1.2); puncak(K["juta67"], 1.0); bagian(K["juta67"], A[35], ["C"], drum=1.15, arp=0.6, chord="", mel=GOLD, melv=0.42, crash=0); perang(K["juta67"], A[35], 0.9)
bagian(A[35], K["koinV"], ["Dm", "Am", "F", "E"], drum=0.75, arp=0.45, chord="pad", mel=JALAN, melv=0.28, crash=0.35); pukul(K["koinV"], "C", 1.0, 0.8); bagian(K["koinV"], A[37], ["C", "G"], drum=0.9, arp=0.55, chord="", crash=0)
bagian(A[37], K["ultra"] - 0.05, ["Am"], drum=0.0, arp=0.35, bas=0.4, chord="pad", crash=0); gulung(K["ultra"] - 0.8, K["ultra"], 0.8); pukul(K["ultra"], "F", 1.2, 1.1); puncak(K["ultra"], 0.9, "F")
bagian(K["ultra"], K["koinH"], FGAC, drum=1.0, arp=0.45, chord="brass", mel=JUARA, mk="horn", melv=0.5, crash=0); perang(K["ultra"], K["koinH"], 0.95); bagian(K["koinH"], K["sejuta"] - 0.05, ["G"], drum=0.8, arp=0.5, chord="pad", crash=0.3); pukul(K["sejuta"], "C", 1.2); bagian(K["sejuta"], A[40], ["C"], drum=1.0, arp=0.6, chord="", mel=GOLD, melv=0.36, crash=0)
bagian(A[40], A[41], ["F", "G"], drum=0.7, arp=0.5, chord="pad", crash=0.3)
bagian(A[41], A[47], AFGE, drum=1.0, arp=0.45, chord="brass", mel=ulang(JUARA, 2), mk="horn", melv=0.42, crash=0.5); perang(A[41], A[47], 0.85); bagian(A[47], K["speaker"] - 0.05, ["E"], drum=0.0, arp=0.3, bas=0.6, chord="pad", crash=0); tanjak(A[47], K["speaker"], 0.36)
puncak(K["speaker"], 1.1, "Am"); bagian(K["speaker"], A[48], ["Am", "F"], drum=1.1, arp=0.4, chord="brass", crash=0.7); perang(K["speaker"], A[48], 1.0)
bagian(A[48], K["enam4"] - 0.05, ["F", "G", "Am", "G"], drum=0.9, arp=0.55, chord="pad", mel=JUARA, melv=0.32, crash=0.4); tanjak(K["enam4"] - 1.8, K["enam4"], 0.36); gulung(K["enam4"] - 1.0, K["enam4"], 0.8); pukul(K["enam4"], "C", 1.4, 1.2); puncak(K["enam4"], 1.0); bagian(K["enam4"], A[49], ["C"], drum=1.15, arp=0.6, chord="", mel=GOLD, melv=0.42, crash=0)
bagian(A[49], K["buka"] - 0.05, ["Am"], drum=0.0, arp=0.55, bas=0.5, chord="pad", arpk="glock", crash=0.2); tanjak(A[49] + 0.6, K["buka"], 0.3); pukul(K["buka"], "F", 1.3); bagian(K["buka"], A[51], FGAC, drum=0.8, arp=0.6, chord="pad", arpk="glock", mel=JUARA, melv=0.32, crash=0)
bagian(A[51], K["boost52"] - 0.05, ["G"], drum=0.4, arp=0.6, chord="pad", crash=0.2); gulung(K["boost52"] - 1.0, K["boost52"], 0.9); tanjak(A[51], K["boost52"], 0.38); pukul(K["boost52"], "C", 1.7, 1.3); puncak(K["boost52"], 1.1); bagian(K["boost52"], A[52], ["C"], drum=1.15, arp=0.6, chord="", mel=GOLD, melv=0.42, crash=0)
bagian(A[52], A[54], ["Dm", "Am", "F", "E"], drum=0.75, arp=0.45, chord="pad", mel=ulang(GELAP, 2), mk="horn", melv=0.36, crash=0.35)
bagian(A[54], K["max100"], ["Am", "E"], drum=0.6, arp=0.45, chord="pad", half=True, crash=0.3); mus("brass", I.brass(F(40), 1.0, 0.9, R(), kind="tuba", fall=-2.0), K["max100"]); bagian(K["max100"] + 1.0, A[55], ["E"], drum=0.0, arp=0.3, bas=0.4, chord="pad", crash=0)
bagian(A[55], K["tembus"] - 0.05, ["F", "G", "Am", "G"], drum=0.75, arp=0.55, chord="pad", mel=JALAN, melv=0.28, crash=0.3); tanjak(K["tembus"] - 1.8, K["tembus"], 0.36); gulung(K["tembus"] - 0.9, K["tembus"], 0.8); pukul(K["tembus"], "C", 1.4, 1.2); puncak(K["tembus"], 1.0); bagian(K["tembus"], A[56], ["C"], drum=1.1, arp=0.6, chord="", mel=GOLD, melv=0.4, crash=0)
bagian(A[56], A[58], CGAF, drum=0.95, arp=0.55, chord="pad", mel=GOLD, melv=0.34, crash=0.4); bagian(A[58], K["komen"] - 0.03, ["F", "G"], drum=0.8, arp=0.55, chord="pad", crash=0.3); pukul(K["komen"], "C", 1.3)
SEC = sorted({0.0: 0, A[2]: -1.5, A[3]: -1, A[4]: 0, A[7]: 0, A[9]: 0, A[10]: 0, A[12]: 0, A[16]: 0, A[19]: 0, A[22]: 0, A[25]: -0.5, A[26]: 0.5, A[29]: -0.5, A[30]: 1, A[31]: -0.5, A[33]: 0.5, A[34]: 0, K["juta67"]: 1.5, A[35]: -1, A[37]: -1, K["ultra"]: 1, A[40]: -1, A[41]: 0.5, K["speaker"]: 1, A[48]: 0, K["enam4"]: 1.5, A[49]: -1, A[51]: 0, K["boost52"]: 1.5, A[52]: -0.5, A[55]: -0.5, K["tembus"]: 1, A[56]: 0}.items())

# ---------------- efek suara per kejadian ----------------
# pembuka
kertas(0.08, 1.2); ui(s("yang"), 0.6, 1.2); kaya(K["koin52"], 1.15, 40); sfx("ui", pop_(300, 700, 0.2), K["siluet"], 0.3, 0.7); sfx("whoosh", X.whoosh(0.4, R(), peak=0.6, tail=0.1), K["setor"] - 0.42, 0.1, 0.8); boom(K["setor"], 0.9); koin(K["setor"], 18, 0.34); ui(s("tonton"), 0.6, 1.1); kilau(s("habis"), (84, 88), 0.09, 0.45)
for i, t in enumerate(K["kartu7"]): sfx("whoosh", X.whoosh(0.22, R(), peak=0.8, tail=0.06), t - 0.17, -0.4 + 0.13 * i, 0.5); sfx("kaki", kayu(0.22), t, -0.4 + 0.13 * i, 1.0); ui(t + 0.01, 0.4, 0.85 + 0.08 * i)
boom(K["kartu7"][6], 0.8); kilau(K["kartu7"][6] + 0.05, (79, 84, 88), 0.06, 0.5)
# boost
ui(K["boost"], 0.7, 1.1); kilau(K["boost"] + 0.03, (76, 79, 84, 88), 0.05, 0.6); cring(K["dobel"], 0.7); ui(s("hampir"), 0.6, 0.9); boom(K["kali2"], 0.8); cring(K["kali2"] + 0.02, 0.9, 91); koin(K["kali2"], 16, 0.32)
for t in (K["cape"], K["beast"]): sfx("whoosh", X.whoosh(0.45, R(), peak=0.6, f_lo=300, f_hi=2600), t - 0.2, 0.0, 0.8); kilau(t + 0.05, (76, 83, 88), 0.06, 0.5)
sfx("whoosh", X.whoosh(0.45, R(), peak=0.6, f_lo=300, f_hi=2600), K["ambilB"] - 0.2, 0.0, 0.8); boom(K["legi"], 0.8); kilau(K["legi"] + 0.03, (71, 76, 83, 88), 0.055, 0.6); sfx("raung", raung(0.7, 70), K["legi"] + 0.02, -0.2, 0.6)
ui(K["p25"], 0.8, 1.2); ui(K["p30"], 0.8, 1.3); swing(K["roda"] - 0.02, 1.0); klik(K["roda"], 2.4, 34, 0.5); sfx("whoosh", X.whoosh(1.4, R(), peak=0.25, f_lo=150, f_hi=1500), K["roda"], 0.1, 0.9)
sfx("zap", naik(0.5, 260, 1800), K["tukar"] - 0.5, 0.1, 0.6); boom(K["tukar"], 0.7); kilau(K["tukar"] + 0.03, (79, 84, 88, 91), 0.05, 0.6); kaya(K["dua2"], 0.8, 20)
for i, t in enumerate(K["tiga"]): cring(t, 0.55, 84 + 3 * i); koin(t, 8, 0.28, 0.5)
kaya(K["lima"], 1.1, 40)
for t, g in ((K["member60"], 0.5), (K["gratis60"], 0.45)): swing(t, 0.7); klik(t, 1.5, 18, g)
ui(K["gratis60"], 0.7, 1.2); ui(s("seminggu"), 0.6, 0.9); jeb(K["satuLagi"] - 0.2, 0.7, 0.3); kilau(K["ragnar"] + 0.05, (76, 83, 88, 91), 0.055, 0.6); cring(K["ragnar"] + 0.1, 0.8)
# 7 sampai 1: kedatangan
def datang(k, f, g=1.0): jeb(k, g); sfx("raung", raung(1.1, f), k + 0.06, 0.3, 0.9 * g); gema(k, 0.1, 0.6)
datang(K["r7"], 88); jeb(K["r7"] + 0.28, 0.6, 0.0); cring(s("190"), 0.7); ui(s("gratis", 2), 0.7, 1.2); ui(s("level"), 0.6); larik(K["h7"], 0.85); cring(K["koin7"], 0.9); koin(K["koin7"], 20, 0.34)
datang(K["r6"], 70); cring(s("222"), 0.7); ui(s("gratis", 3), 0.7, 1.2); kertas(K["buku"], 1.0); kunci(K["buku"] + 0.35); kunci(s("circles", 3), 0.8); kilau(s("circles", 3) + 0.05, (79, 84, 88), 0.06, 0.5); larik(K["h6"], 0.75)
for i in range(12): sfx("koin", I.glock(F(84 + i % 5), 0.4, R(), dur=0.3), K["medali"] + 0.5 + i * 0.09, 0.4 * (-1) ** i, 0.35)
swing(K["setor6"], 1.0); ui(s("sekaligus"), 0.8, 1.1); ui(s("jenis"), 0.6, 1.0); ui(s("medalnya", 2) + 0.1, 0.6, 1.2); kaya(K["koin6"], 1.1, 40)
datang(K["r5"], 80); cring(s("270"), 0.7); ui(s("khusus"), 0.7, 0.9); kertas(K["quest5"][0], 1.0, -0.2); kertas(K["quest5"][1], 1.0, 0.4); ui(s("sama", 2), 0.8, 1.2); larik(K["h5"], 0.85); cring(K["koin5"], 0.9); koin(K["koin5"], 26, 0.34, 1.5)
datang(K["r4"], 52, 1.1); jeb(K["r4"] + 0.3, 0.6, 0.4); cring(s("300", 2), 0.7); kunci(K["gembok"], 1.2); sfx("pelindung", dengung(2.6, 175), K["gembok"], 0.2, 0.4)
for i in range(3): kunci(s("cuma", 2) + 0.1 * i, 0.5)
ui(K["jumat"], 0.8, 0.9); kunci(K["jumat"] + 0.36, 0.9); kilau(K["jumat"] + 0.42, (79, 84, 88, 91), 0.06, 0.6); larik(K["h4"], 0.7); kaya(K["setor4"], 1.0, 34)
sfx("zap", naik(0.7, 300, 2600), K["r3"] - 0.7, 0.2, 0.7); boom(K["r3"], 1.0, 1.6); sfx("pelindung", dengung(2.4, 330), K["r3"], 0.2, 0.4); kilau(K["r3"] + 0.05, (88, 93, 96), 0.07, 0.5); cring(s("300", 3), 0.7); ui(s("gratis", 5), 0.8, 1.2); boom(s("level", 2), 0.6); ui(s("level", 2), 0.7, 0.7)
for i in range(3): jeb(K["sendiri"] + 0.15 + i * 0.13, 0.4, -0.4 + 0.4 * i)
sfx("zap", naik(1.0, 160, 1500), K["charge"], 0.2, 1.0); sfx("pelindung", dengung(1.4, 247), K["charge"] - 0.3, 0.2, 0.5); sfx("zap", pantul(0.5), K["lemah"], 0.2, 0.9); boom(K["lemah"], 1.0); larik(K["h3"], 0.95); boom(K["h3"][-1], 0.9)
sfx("zap", naik(0.6, 300, 2400), K["binding"] - 0.6, 0.1, 0.7); boom(K["binding"], 0.7); kilau(K["binding"] + 0.03, (84, 88, 91, 96), 0.06, 0.7); swing(K["jual"], 0.9, 0.3); cring(K["jual"] + 0.45, 1.0); koin(K["jual"] + 0.45, 18, 0.34); ui(s("satu", 4), 0.6, 1.2)
datang(K["r2"], 60, 1.2); cring(s("390"), 0.7); sfx("raung", raung(1.2, 74), K["binky"], 0.3, 1.3); boom(K["binky"], 0.7); swing(K["stun"], 1.1, 0.2); boom(K["stun"], 1.1); sfx("suara", X.oof(R()), K["stun"] + 0.05, -0.3, 1.0)
for i in range(4): kilau(K["stun"] + 0.5 + i * 0.6, (88, 91, 88), 0.11, 0.3, -0.3)
detak(s("21"), 8, 0.16, 0.35); sfx("pelindung", dengung(2.2, 196), K["counter"], 0.2, 0.6); boom(K["counter"], 0.8); sfx("raung", raung(0.8, 66), K["counter"] + 0.1, 0.3, 0.8); sfx("ui", pop_(700, 200, 0.22), K["stop"], 0.0, 1.0); sfx("kaki", kayu(0.25), K["stop"], 0.0, 1.0)
kertas(s("dua", 5), 0.9); kertas(K["questA"], 0.9); larik((s("ribu", 11), s("gold", 12) + 0.1), 0.85); hit(K["matiA"], 0.2, 1.1); boom(K["matiA"] + 0.04, 0.9); koin(K["matiA"] + 0.06, 24, 0.36); cring(s("10", 4), 0.8); kertas(K["questB"], 1.0); koin(s("gold", 13), 16, 0.32); cring(s("gold", 13), 0.7)
# nomor 1
jeb(s("satu", 5), 1.2, 0.1); sfx("raung", raung(1.6, 40), s("satu", 5) + 0.06, 0.2, 1.4); gema(s("satu", 5)); kertas(K["r1"], 1.2); boom(K["r1"], 0.7); kaya(K["juta3"], 1.2, 46); ui(s("khusus", 3), 0.7, 0.9)
rr = R()
for i in range(4): sfx("kaki", X.stroll_step(rr), K["crag"] - 0.42 + i * 0.11, 0.5 - 0.1 * i, 0.9)
sfx("jam", kayu(0.3), K["crag"], 0.3, 1.0); sfx("suara", raung(0.5, 150), K["crag"] + 0.05, 0.3, 0.5); boom(K["crag"], 0.6); cring(s("5", 1), 0.6)
kilau(s("15", 2), (91, 96), 0.06, 0.5, -0.3); sfx("raung", raung(0.4, 110), K["sigil"], 0.0, 0.5); ui(K["sigil"], 0.7, 1.0); kertas(K["kontrak"], 1.1); cring(K["kontrak"], 0.7)
for i in range(13): sfx("kertas", fades(hp(R().standard_normal(ns(0.07)), 2200) * np.exp(-tt(0.07) / 0.02), 0.001, 0.02), K["tumpuk"] + i * (K["tumpuk13"] - K["tumpuk"]) / 12, -0.5 + i / 12, 0.55); sfx("kaki", kayu(0.1), K["tumpuk"] + i * (K["tumpuk13"] - K["tumpuk"]) / 12, -0.5 + i / 12, 0.4)
boom(K["tumpuk13"], 0.6); sfx("raung", raung(1.0, 48), A[33] + 0.05, 0.3, 1.0); larik(K["h1"], 0.9); boom(K["h1"][-1], 0.8); kilau(K["rune"], (76, 83, 88, 91), 0.05, 0.7); swing(K["setor1"], 1.0, 0.3); cring(K["setor1"] + 0.3, 0.8)
kaya(K["satu"], 0.6, 14)
for i in range(12): sfx("kertas", kayu(0.08), K["tigabelas"] + i / 16, -0.3, 0.45)
kaya(K["juta13"], 0.9, 28); kaya(K["juta67"], 1.3, 56); klik(K["supplies"], 2.5, 24, 0.5); kilau(s("chance"), (91, 96, 91), 0.07, 0.5, -0.3); koin(s("spin") + 0.2, 12, 0.25); kertas(K["voucher"], 1.1); boom(K["voucher"], 0.7); kilau(K["voucher"] + 0.03, (79, 84, 88), 0.06, 0.6); swing(K["jualV"] + 0.15, 0.9, 0.3); kaya(K["koinV"], 0.95, 30)
# ultra
sfx("suara", X.oof(R()), s("grinding"), 0.0, 0.5)
for i, f in enumerate((96, 48, 330, 42)): jeb(K["ultra"] + 0.08 * i, 0.55, (-0.5, 0.5, -0.4, 0.4)[i]); (sfx("pelindung", dengung(0.9, f), K["harian"][i], (-0.5, 0.5, -0.4, 0.4)[i], 0.6) if f > 200 else sfx("raung", raung(0.8, f), K["harian"][i], (-0.5, 0.5, -0.4, 0.4)[i], 1.0)); sfx("whoosh", X.whoosh(0.4, R(), peak=0.6, tail=0.1), K["harian"][i] - 0.22, 0.0, 0.6); cring(K["koinH"] + 0.16 * i, 0.5, 84 + 2 * i, (-0.5, 0.5, -0.4, 0.4)[i])
gema(K["ultra"]); kaya(K["sejuta"], 1.1, 44); ui(K["minggu"], 0.7, 1.1); detak(K["minggu"] + 0.4, 10, 0.17, 0.35); sfx("jam", I.glock(F(64), 0.9, R(), dur=2.0), K["jumatR"], 0.0, 0.7); sfx("jam", I.glock(F(71), 0.6, R(), dur=1.6), K["jumatR"] + 0.02, 0.1, 0.4)
for n, f, u in (("drago", 58, "200"), ("dage", 52, None), ("nulgath", 42, None), ("drakath", 56, None), ("gramiel", 90, "750"), ("darkon", 60, "1")):
    jeb(K[n], 0.9, 0.2); sfx("raung", raung(0.8, f), K[n] + 0.05, 0.2, 0.7)
    if u: cring(s(u), 0.8); koin(s(u), 18, 0.32)
for t5 in K["limaratus"]: cring(t5, 0.8); koin(t5, 20, 0.32)
jeb(K["speaker"], 1.3, 0.0); sfx("raung", raung(1.7, 36), K["speaker"] + 0.05, 0.0, 1.6); gema(K["speaker"]); kaya(K["dua2jt"], 1.1, 44)
for i in range(7): sfx("kaki", kayu(0.2), K["semua"] + 0.08 * i, -0.5 + 0.16 * i, 0.7)
kaya(K["duabelas"], 0.9, 26); kaya(K["enam4"], 1.3, 60)
# awescension
ui(s("ini", 5), 0.6, 1.0); boom(K["buka"], 0.9); kilau(K["buka"] + 0.02, (76, 79, 84, 88, 91, 96), 0.055, 0.8); koin(K["buka"], 14, 0.3)
for i in range(8): sfx("kaki", kayu(0.15), K["q8"] + 0.07 * i, -0.4 + 0.11 * i, 0.6); ui(K["q8"] + 0.07 * i, 0.25, 0.9 + 0.06 * i)
kaya(K["q7"], 0.8, 20); kaya(K["q10"], 1.0, 32); sfx("zap", naik(0.9, 260, 2200), K["boost52"] - 0.9, 0.0, 0.8); kaya(K["boost52"], 1.4, 70)
boom(K["syarat"], 0.9); sfx("suara", X.oof(R()), K["syarat"] + 0.03, -0.2, 0.7); ui(K["lv100"], 0.7, 0.9)
for n in ("adk", "awe", "dra"): jeb(K[n], 0.7, 0.0); sfx("pukul", dentang(), K[n] + 0.02, 0.0, 0.4)
ui(K["sekali"], 0.8, 0.8); sfx("ui", pop_(700, 200, 0.22), K["jangan"], 0.0, 1.0); boom(K["jangan"], 0.7); kilau(K["lengkap"], (79, 84, 88, 91), 0.06, 0.6)
# batas 100 juta
sfx("suara", X.oof(R()), K["mentok"], 0.0, 0.8); koin(s("gold", 20), 34, 0.3, K["max100"] - s("gold", 20) + 0.2); boom(K["max100"], 0.8); sfx("pelindung", pantul(0.5), K["max100"] + 0.02, 0.1, 0.8)
for i in range(9): sfx("pelindung", pantul(0.18), K["max100"] + 0.45 + 0.15 * i, 0.3 * (-1) ** i, 0.3)
kilau(s("triknya", 2) + 0.05, (84, 91, 96), 0.06, 0.7); ui(s("triknya", 2), 0.7, 1.3); koin(s("pas", 3), 14, 0.28); kertas(K["setorB"], 1.1); sfx("zap", naik(0.7, 300, 2400), K["tembus"] - 0.7, 0.1, 0.9); sfx("zap", pantul(0.6), K["tembus"], 0.1, 0.9); kaya(K["tembus"], 1.4, 64)
# penutup
for t in (K["seven3"], K["ultraH"]): kertas(t, 0.9); kilau(t + 0.03, (79, 84), 0.07, 0.45)
kaya(K["gas"], 0.95, 28); ui(K["follow"], 0.8, 1.0); boom(K["funky"], 0.6); kilau(K["funky"] + 0.03, (79, 84, 88, 91), 0.055, 0.6); ui(s("gold", 22), 0.6, 1.0); ui(K["tanya"], 0.8, 1.2); ui(K["komen"], 0.9, 1.1); boom(K["komen"], 0.6); kilau(K["komen"] + 0.05, (84, 88, 91, 96), 0.06, 0.6)

# ---------------- lapisan intens: dipakai kalau user memberi lagu di audio/in/lagu.wav ----------------
ALUR = [(0.0, .5, .5, .4), (A[2], .1, .2, .3), (A[3], .5, .5, .5), (A[4], .4, .5, .45), (A[10], .7, .7, .6), (A[13], .45, .5, .5), (A[14], .8, .7, .6), (A[16], .8, .7, .7), (A[20], .4, .5, .5), (A[21], .8, .8, .7), (A[22], .8, .7, .7), (A[25], .4, .5, .5), (A[26], .95, .8, .8), (A[29], .5, .6, .5), (A[30], 1, .9, .9), (A[31], .5, .6, .6), (A[33], .9, .8, .8), (A[35], .5, .5, .5), (K["ultra"], 1, .9, .9), (A[40], .4, .5, .5), (A[41], .95, .8, .8), (K["speaker"], 1, .9, .9), (A[49], .1, .3, .3), (K["buka"], .6, .6, .6), (K["boost52"], 1, .9, .9), (A[52], .5, .5, .6), (A[54], .3, .5, .5), (K["tembus"], 1, .9, .9), (A[56], .6, .6, .6)]
PUNCAK = [(K[n], g) for n, g in (("koin52", .8), ("lima", .7), ("r6", .7), ("r4", .7), ("r2", .9), ("juta3", 1), ("juta67", 1), ("ultra", 1), ("speaker", 1), ("enam4", .9), ("boost52", 1.1), ("tembus", .9))]
NAIK = [(K[n] - 1.8, K[n]) for n in ("koin52", "lima", "r2", "juta3", "juta67", "ultra", "speaker", "enam4", "boost52", "tembus")]
JEDA = [(K[n] - 0.4, K[n]) for n in ("juta3", "ultra", "boost52")]
