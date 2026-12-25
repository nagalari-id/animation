# Suara film "Ultra Daily" AQW: musik orisinal per bagian + efek suara sintesis + VO asli (gain tidak diubah).
# Semua waktu mengikuti src/videos/aqw/story.ts dan cast.ts. Sumber bunyi: dsp.py / instruments.py / sfx_gen.py.
# Versi 4: kalau audio/in/lagu.wav ada (lagu pilihan user, tidak ikut repo), lagu itu menggantikan musik sintesis.
# Mix: musik ~17 LU di bawah VO (sudah termasuk turun 3 dB saat bicara), SFX ~19 LU di bawah VO, limiter -2 dB.
import json, os
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from dsp import SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, momentary, true_peak, lp, hp, bp, st, read_wav, write_wav
import instruments as I
import sfx_gen as X

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
FPS, TOTAL = 30, 4889
DUR = TOTAL / FPS; N = ns(DUR); F = I.m2f
R0 = rng(1951)
R = lambda: rng(int(R0.integers(1 << 30)))
cues = []; T = {}; S = {}; MEMO = {}
def memo(k, fn):
    if k not in MEMO: MEMO[k] = fn()
    return MEMO[k]
def put(D, name, x, t, p=0.0, g=1.0):
    if t >= DUR - 0.01 or t < 0: return
    if name not in D: D[name] = np.zeros((2, N))
    place(D[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)
mus = lambda *a: put(T, *a)
sfx = lambda *a: put(S, *a)
tt = lambda d: np.arange(ns(d)) / SR

# ---------------- alat musik tambahan ----------------
def kick(v=1.0): t = tt(0.32); return fades(v * (np.sin(2 * np.pi * np.cumsum(46 + 130 * np.exp(-t / 0.022)) / SR) * np.exp(-t / 0.11) + 0.25 * hp(R().standard_normal(len(t)), 2000) * np.exp(-t / 0.004)), 0.0003, 0.03)
def hat(v=0.4, d=0.05): t = tt(d * 4); return fades(v * hp(R().standard_normal(len(t)), 7000) * np.exp(-t / d), 0.0003, 0.02)
def bass(m, d, v=0.8):
    t = tt(d); f = F(m); y = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 9)); return fades(v * 0.5 * np.tanh(1.4 * lp(y, 620, 2)) * np.exp(-t / (d * 0.9)), 0.004, 0.03)
def lead(m, d, v=0.6):  # gelombang kotak lembut ala game
    t = tt(d + 0.08); f = F(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.12) / 0.1, 0, 1)); ph = np.cumsum(f) / SR; y = sum(np.sin(2 * np.pi * k * ph) / k for k in (1, 3, 5, 7, 9)); e = np.minimum(1, t / 0.006) * np.exp(-t / (d * 1.4)) * np.clip((d + 0.07 - t) / 0.07, 0, 1); return v * 0.5 * lp(y, 4200, 1) * e
CH = {"Am": [45, 57, 60, 64], "F": [41, 57, 60, 65], "G": [43, 55, 59, 62], "E": [40, 56, 59, 64], "C": [48, 55, 60, 64], "Dm": [38, 57, 62, 65], "Em": [40, 55, 59, 64], "Bb": [46, 58, 62, 65]}
Q = 60 / 132

def bagian(t0, t1, prog, drum=1.0, arp=0.5, bas=0.8, chord="pad", mel=None, mk="lead", melv=0.5, half=False, arpk="pluck", crash=0.55):
    """satu bagian musik mulai tepat di t0: bas, drum, arpeggio, akor, melodi (daftar (ketuk, panjang, nada))"""
    if crash: mus("perc", I.cymbal(crash, R(), 2.2), t0, 0.1, 0.8)
    k = 0
    while t0 + k * Q / 2 < t1 - 0.06:
        t = t0 + k * Q / 2; b = k / 2; c = CH[prog[int(b // 4) % len(prog)]]
        if bas and k % 2 == 0 or (bas and k % 8 in (3, 7)): mus("bas", memo(("b", c[0], k % 2), lambda: bass(c[0] if c[0] > 39 else c[0], Q * (0.9 if k % 2 == 0 else 0.42))), t, 0.0, bas)
        if arp:
            m = [c[1], c[2], c[3], c[1] + 12, c[3], c[2], c[1] + 12, c[2]][k % 8] + 12
            mus("arp", memo((arpk, m), lambda: I.pluck(F(m), 0.6, R(), dur=0.5, bright=0.6) if arpk == "pluck" else I.glock(F(m + 12), 0.4, R(), dur=0.8)), t, 0.45 if k % 2 else -0.45, arp)
        if drum:
            kk = (0, 5) if half else (0, 3, 4)
            if k % 8 in kk or (not half and k % 8 == 6 and int(b // 4) % 2): mus("perc", memo("kick", kick), t, 0.0, drum)
            if (k % 8 == 4) if half else (k % 4 == 2): mus("perc", memo("sn", lambda: I.snare(0.75, R(), dur=0.28)), t, 0.05, 0.55 * drum)
            mus("perc", memo(("hat", k % 2), lambda: hat(0.34 if k % 2 else 0.22)), t, 0.3, drum * 0.8)
        if k % 8 == 0:
            d = min(4 * Q, t1 - t)
            if chord == "pad": mus("pad", I.pad([F(m) for m in c[1:]], d, 0.42, R(), att=0.06, rel=0.25, warm=1300), t, 0.0, 0.7)
            if chord == "brass":
                for m in c[1:]: mus("brass", memo(("br", m, round(d, 2)), lambda: I.brass(F(m), d * 0.85, 0.55, R(), kind="horn")), t, 0.2, 0.55)
                mus("brass", I.brass(F(c[0]), d * 0.85, 0.65, R(), kind="tuba"), t, -0.15, 0.6)
        if chord == "stab" and k % 8 in (0, 3, 6):
            for m in c[1:]: mus("brass", memo(("st", m), lambda: I.brass(F(m), 0.16, 0.7, R(), kind="stab")), t, 0.15, 0.42)
        k += 1
    if mel:
        for (b, d, m) in mel:
            t = t0 + b * Q
            if t < t1 - 0.12: mus("mel", lead(m, d * Q * 0.95, melv) if mk == "lead" else I.brass(F(m), d * Q * 0.92, melv, R(), kind="horn"), t, -0.08)
def gulung(a, b, v1=0.7):
    for (t, v) in I.snare_roll(a, b, 0.12, v1, R(), rate=20.0): mus("perc", I.snare(v * 0.6, R(), dur=0.12), t, 0.0, 0.7)
def pukul(t, c, d=1.4, g=1.0):  # akor besar
    for m in CH[c][1:]: mus("brass", I.brass(F(m), d, 0.8, R(), kind="horn"), t, 0.15, 0.7 * g)
    mus("brass", I.brass(F(CH[c][0] - (12 if CH[c][0] > 47 else 0)), d, 0.85, R(), kind="tuba"), t, -0.1, 0.8 * g); mus("perc", I.timpani(F(CH[c][0]), 0.8, R(), dur=1.6), t, 0.0, g); mus("perc", I.cymbal(0.7, R(), 2.4), t, 0.0, 0.9 * g)

TEMA = [(0, 1, 76), (1, .5, 74), (1.5, .5, 72), (2, 1, 74), (3, 1, 79), (4, 1.5, 76), (5.5, .5, 74), (6, 1, 72), (7, 1, 74), (8, 1, 76), (9, .5, 77), (9.5, .5, 79), (10, 1, 81), (11, 1, 79), (12, 1.5, 76), (13.5, .5, 74), (14, 2, 72),
        (16, 1, 81), (17, .5, 79), (17.5, .5, 76), (18, 1, 79), (19, 1, 84), (20, 1.5, 83), (21.5, .5, 79), (22, 2, 76)]
TEGANG = [(0, .75, 69), (1, .5, 72), (1.5, .5, 71), (2, 1.5, 69), (4, .75, 65), (5, .5, 69), (5.5, .5, 67), (6, 1.5, 65), (8, .75, 67), (9, .5, 71), (9.5, .5, 69), (10, 1.5, 67), (12, 1, 68), (13, 1, 71), (14, 2, 76), (16, .75, 69), (17, .5, 72), (17.5, .5, 76), (18, 2, 74), (20, 1, 72), (21, 1, 71), (22, 2, 69)]
RENCANA = [(0, 1.5, 69), (1.5, .5, 72), (2, 2, 76), (4, 1.5, 77), (5.5, .5, 76), (6, 2, 72), (8, 1.5, 79), (9.5, .5, 76), (10, 2, 72), (12, 1.5, 74), (13.5, .5, 71), (14, 2, 67),
           (16, 1, 69), (17, 1, 76), (18, 1.5, 81), (19.5, .5, 79), (20, 1.5, 77), (21.5, .5, 76), (22, 2, 72), (24, 1, 76), (25, 1, 79), (26, 2, 84), (28, 1.5, 83), (29.5, .5, 79)]
geser = lambda M, n: [(b, d, m + n) for b, d, m in M]
# ---------------- susunan musik ----------------
bagian(0.0, 3.2, ["C", "F"], drum=0.8, arp=0.45, chord="", crash=0)                                # santai di kota
mus("pad", I.pad([F(57), F(60), F(63)], 1.4, 0.3, R(), att=0.1, rel=0.3), 3.3)                      # "segitu-segitu aja": datar
for k, m in enumerate([64, 62, 60]): mus("mel", I.pluck(F(m - 12), 0.7, R(), dur=0.6, bright=0.3), 3.5 + k * 0.3)
bagian(4.62, 8.6, ["Am", "F"], drum=0.0, arp=0.4, bas=0.7, chord="pad", crash=0.3); gulung(7.2, 8.62)
if os.path.exists(os.path.join(HERE, "in", "lagu.wav")): bagian = gulung = pukul = mus = lambda *a, **k: None  # musik sintesis tidak dipakai, hemat waktu
pukul(8.7, "C", 1.3); bagian(8.7, 14.25, ["C", "G", "Am"], drum=0.9, arp=0.5, chord="pad", mel=TEMA, melv=0.34, crash=0)
bagian(14.3, 17.38, ["Am", "G"], drum=0.4, arp=0.5, bas=0.6, chord="pad", arpk="glock", crash=0.2); gulung(16.5, 17.4, 0.6)
pukul(17.46, "F", 1.1); bagian(17.46, 19.1, ["F"], drum=0.9, arp=0.5, chord="pad", crash=0)
bagian(19.15, 24.1, ["Am", "F", "E"], drum=0.95, arp=0.35, chord="stab", mel=TEGANG, mk="horn", melv=0.45)
bagian(24.15, 27.3, ["F", "G"], drum=0.45, arp=0.6, bas=0.55, chord="pad", arpk="glock", half=True, crash=0.25)
bagian(27.35, 38.05, ["C", "F", "G", "C", "F", "G"], drum=0.85, arp=0.4, chord="brass", mel=[(5.0, 1.2, 76), (9.7, 1.2, 79), (13.4, 1.2, 81), (18.3, 1.0, 84), (20.7, 1.8, 86)], mk="horn", melv=0.5, crash=0.4)
bagian(38.1, 49.1, ["Am", "F", "G", "E", "Am", "E"], drum=1.0, arp=0.35, chord="stab", mel=TEGANG, mk="horn", melv=0.5)
bagian(49.15, 51.5, ["F", "G"], drum=1.0, arp=0.55, chord="pad", mel=[(0, 1, 77), (1, 1, 79), (2, 1, 81), (3, 1.6, 84)], melv=0.32, crash=0.4)
bagian(51.55, 56.9, ["Dm", "Bb", "E"], drum=1.0, arp=0.3, chord="brass", half=True); mus("brass", I.brass(F(40), 1.0, 0.9, R(), kind="tuba", fall=-2.0), 56.98)
bagian(57.9, 63.1, ["F", "G", "Am"], drum=0.95, arp=0.5, chord="pad", mel=[(0, 1.5, 72), (1.5, .5, 74), (2, 2, 76), (4, 1.5, 79), (5.5, .5, 77), (6, 2, 74), (8, 1, 76), (9, 1, 79), (10, 1.4, 81)], mk="horn", melv=0.42, crash=0.4)
bagian(63.15, 67.1, ["Dm", "E"], drum=0.9, arp=0.4, chord="stab", crash=0.35); gulung(66.2, 67.15, 0.6); pukul(67.2, "E", 0.7)
bagian(68.0, 80.35, ["Am", "Em", "F", "E", "Am", "F", "E"], drum=0.95, arp=0.45, chord="pad", arpk="glock", mel=geser(TEGANG, 12), melv=0.26)
bagian(80.4, 82.95, ["Dm", "E"], drum=0.8, arp=0.3, chord="stab", crash=0.4)
bagian(83.0, 84.8, ["Am"], drum=0.6, arp=0.4, chord="pad", half=True, crash=0.3); gulung(84.0, 84.8, 0.6); pukul(84.86, "E", 1.2); bagian(84.86, 86.4, ["E"], drum=0.9, arp=0.0, chord="", half=True, crash=0)
bagian(86.45, 90.4, ["F", "G", "C"], drum=0.8, arp=0.55, chord="pad", mel=[(0, 1.5, 77), (1.5, .5, 79), (2, 2, 81), (4, 1.5, 79), (5.5, .5, 81), (6, 1.6, 84)], melv=0.3, crash=0.4)
bagian(90.45, 93.2, ["F", "G"], drum=0.0, arp=0.6, bas=0.6, chord="pad", arpk="glock", crash=0.2); gulung(92.2, 93.28, 0.8)
pukul(93.33, "C", 1.5); bagian(93.33, 99.3, ["C", "G", "Am", "F"], drum=1.0, arp=0.55, chord="brass", mel=TEMA, melv=0.38, crash=0)
bagian(99.4, 102.35, ["Am", "E"], drum=0.8, arp=0.4, chord="pad", half=True, crash=0.4)
bagian(102.45, 110.2, ["Am", "F", "G", "E", "Am"], drum=1.12, arp=0.3, chord="stab", mel=geser(TEGANG, -12), mk="horn", melv=0.6, crash=0.7)
bagian(110.25, 123.98, ["Am", "F", "C", "G"], drum=0.9, arp=0.45, chord="pad", mel=RENCANA, mk="horn", melv=0.42, crash=0.4)
bagian(124.05, 128.25, ["F", "G", "Am"], drum=0.6, arp=0.55, bas=0.7, chord="pad", arpk="glock", crash=0.3)
bagian(128.3, 131.9, ["Am", "F"], drum=1.15, arp=0.35, chord="stab", mel=[(0, .75, 57), (1, .5, 60), (1.5, .5, 64), (2, 2, 62), (4, .75, 60), (5, .5, 65), (5.5, .5, 64), (6, 1.4, 69)], mk="horn", melv=0.6, crash=0.6)
bagian(131.95, 134.5, ["Dm", "E"], drum=0.6, arp=0.45, chord="pad", half=True, crash=0.3)
bagian(134.6, 136.66, ["Am"], drum=0.7, arp=0.4, chord="stab", crash=0.3); mus("brass", I.brass(F(40), 0.9, 0.9, R(), kind="tuba", fall=-2.0), 136.72); bagian(137.6, 138.95, ["E"], drum=0.8, arp=0.3, chord="stab", crash=0.5)
bagian(139.0, 140.7, ["F"], drum=1.1, arp=0.5, chord="stab", crash=0.5); gulung(139.75, 140.72, 0.8); pukul(140.78, "C", 1.2, 1.1); bagian(140.78, 142.05, ["C"], drum=0.9, arp=0.6, chord="pad", crash=0)
bagian(142.1, 143.45, ["G"], drum=0.0, arp=0.6, bas=0.5, chord="pad", arpk="glock", crash=0.2); gulung(142.6, 143.5, 0.7)
pukul(143.55, "F", 1.2); bagian(143.55, 152.5, ["F", "G", "C", "Am", "F"], drum=1.0, arp=0.55, chord="pad", mel=TEMA[:-9] + [(16, 1, 81), (17, 1, 84), (18, 1.6, 86)], melv=0.34, crash=0)
bagian(152.6, 157.1, ["F", "G", "Am"], drum=0.9, arp=0.55, chord="pad", mel=[(0, 1, 72), (1, 1, 76), (2, 1, 79), (3, 1, 81), (4, 1, 83), (5, 1.6, 86), (7.5, .5, 84), (8, 1.6, 88)], melv=0.32, crash=0.35)
pukul(157.18, "C", 1.1); bagian(158.45, 161.25, ["Am", "E"], drum=0.6, arp=0.5, chord="pad", crash=0.2); pukul(162.0, "C", 0.75, 0.9)
cues += [(0, "musik kota"), (8.7, "judul"), (17.46, "Scroll of Enrage"), (27.35, "tim"), (38.1, "Ezrajal"), (51.55, "Warden"), (68.0, "Engineer"), (93.33, "Apotheosis"), (102.45, "Tyndarius"), (110.25, "bagi tugas"), (143.55, "Pyromancer"), (152.6, "tim kompak"), (162.0, "penutup")]

# ---------------- efek suara ----------------
def pop_(f0=420, f1=980, d=0.13): t = tt(d); return fades(np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * np.minimum(1, t / (d * 0.5))) / SR) * np.exp(-t / (d * 0.35)), 0.001, 0.02)
def ledak(d=1.3, g=1.0): t = tt(d); return fades(g * (1.2 * np.sin(2 * np.pi * np.cumsum(34 + 90 * np.exp(-t / 0.06)) / SR) * np.exp(-t / 0.3) + lp(R().standard_normal(len(t)), 1500, 2) * np.exp(-t / 0.16) + 0.5 * hp(R().standard_normal(len(t)), 2500) * np.exp(-t / 0.02) + 0.7 * lp(R().standard_normal(len(t)), 220, 2) * np.exp(-t / 0.5)), 0.0005, 0.15)
def dentang(d=0.5): t = tt(d); return fades(sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / q) for f, a, q in ((1180, .5, .12), (2470, .4, .09), (3890, .3, .06), (5630, .2, .04))) + 0.8 * hp(R().standard_normal(len(t)), 3000) * np.exp(-t / 0.008) + 0.8 * np.sin(2 * np.pi * 150 * t) * np.exp(-t / 0.05), 0.0004, 0.05)
def kayu(d=0.3): t = tt(d); return fades(np.sin(2 * np.pi * 190 * t * (1 + 0.3 * np.exp(-t / 0.01))) * np.exp(-t / 0.05) + 0.7 * bp(R().standard_normal(len(t)), 300, 2800, 1) * np.exp(-t / 0.012), 0.0003, 0.03)
def raung(d=1.2, f=62):  # geraman boss
    t = tt(d); f0 = f * (1 + 0.5 * np.exp(-t / 0.25)) * (1 + 0.05 * np.sin(2 * np.pi * 23 * t)); ph = np.cumsum(f0) / SR; y = signal.sawtooth(2 * np.pi * ph) + 0.6 * signal.sawtooth(2 * np.pi * ph * 1.503); y = bp(y, 90, 900, 1) + 0.6 * bp(R().standard_normal(len(t)), 200, 1600, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * t)); return fades(np.tanh(1.6 * y) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6, 0.02, 0.2)
def dengung(d, f=220, g=1.0):  # kubah pelindung / sinar
    t = tt(d); return fades(g * sum(np.sin(2 * np.pi * f * k * t + k) / k for k in (1, 1.5, 2, 3.01)) * (0.7 + 0.3 * np.sin(2 * np.pi * 8 * t)) * 0.4, 0.12, 0.25)
def naik(d, f0=200, f1=1800):  # riser
    t = tt(d); u = t / d; return fades((0.5 * np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** u) / SR) + 0.6 * bp(R().standard_normal(len(t)), 600, 6000, 1)) * u ** 2, 0.02, 0.02)
def pantul(d=0.4): t = tt(d); return fades(np.sin(2 * np.pi * np.cumsum(1900 * np.exp(-t / 0.12) + 180) / SR) * np.exp(-t / 0.14) + 0.3 * hp(R().standard_normal(len(t)), 3000) * np.exp(-t / 0.05), 0.001, 0.05)
def kilau(t, notes=(84, 88, 91, 96), dt=0.055, g=0.6, p=0.2):
    for i, m in enumerate(notes): sfx("kilau", I.glock(F(m), 0.6, R(), dur=1.0), t + i * dt, p, g)
def swing(t, g=0.8, p=0.0): sfx("ayun", X.whoosh(0.26, R(), peak=0.55, f_lo=700, f_hi=4200, tail=0.1), t - 0.15, p, g)
def boom(t, g=1.0, d=1.3): sfx("ledak", ledak(d), t, 0.0, g)
def ui(t, g=0.5, hi=1.0): sfx("ui", pop_(420 * hi, 980 * hi), t, 0.0, g)

def robek(d=0.5): t = tt(d); return fades(0.9 * hp(R().standard_normal(len(t)), 1800) * np.exp(-t / 0.09) * (0.5 + 0.5 * signal.square(2 * np.pi * 46 * t)) + np.sin(2 * np.pi * np.cumsum(260 + 700 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.16), 0.0005, 0.1)
def lafal(t, p=0.0, g=1.0): sfx("zap", naik(0.5, 260, 1300), t - 0.52, p, 0.4 * g); sfx("lafal", robek(), t, p, 1.0 * g); sfx("ledak", ledak(0.7, 0.7), t, p, 0.55 * g); sfx("lafal", I.glock(F(69), 0.8, R(), dur=1.2), t + 0.02, p, 0.5 * g); sfx("lafal", I.glock(F(76), 0.7, R(), dur=1.2), t + 0.09, p, 0.45 * g); sfx("pelindung", dengung(0.9, 175), t + 0.05, p, 0.3 * g)
def hit(t, p=0.2, g=1.0, d=0.8): swing(t, d * g, p); sfx("pukul", dentang(), t, p, 0.75 * g)
def gema(t, p=0.0, g=1.0): sfx("whoosh", X.whoosh(1.4, R(), peak=0.3, f_lo=120, f_hi=1500, width=1.1), t - 0.02, p, 1.3 * g)
fire = lambda d: bp(R().standard_normal(ns(d)), 250, 1800, 1) * (0.6 + 0.4 * np.abs(lp(R().standard_normal(ns(d)), 9, 1) * 30).clip(0, 1.6))
def api(t, d, g=0.2): sfx("api", fades(fire(d), min(0.4, d / 4), min(0.5, d / 4)), t, 0.0, g)

for h in (0.45, 1.3, 2.1, 2.56): swing(h, 1.8, -0.1); sfx("pukul", kayu(), h, 0.25, 2.2); sfx("pukul", kick(0.8), h, 0.1, 0.9); ui(h + 0.03, 0.6, 1.3)
for i, h in enumerate((3.4, 3.72, 4.02)): ui(h, 0.8, 1.0 - 0.14 * i)
for i, h in enumerate((4.9, 5.4, 5.88, 6.34)): sfx("whoosh", X.whoosh(0.4, R(), peak=0.7, tail=0.1), h - 0.3, (-0.5, 0.5, -0.4, 0.4)[i], 0.6); sfx("ledak", ledak(0.7, 0.7), h, (-0.5, 0.5, -0.4, 0.4)[i], 0.5 + 0.08 * i)
sfx("raung", raung(1.0, 70), 6.42, 0.4, 0.5); sfx("whoosh", naik(0.9), 7.8, 0.0, 0.6); boom(8.7, 1.1, 1.6); boom(9.05, 0.7, 1.0); kilau(9.1)
ui(10.12, 0.6)
for i in range(7): sfx("ui", pop_(700 + 60 * i, 1300 + 90 * i, 0.09), 10.5 + i * 0.075, -0.4 + i * 0.13, 0.4)
for i in range(16): sfx("jam", X.clink(R(), f0=2400 if i % 2 else 1900, dur=0.05), 10.7 + i * 0.092, 0.0, 0.35)
for h in (12.16, 13.04): sfx("jam", I.glock(F(64), 0.9, R(), dur=2.0), h, 0.0, 0.7); sfx("jam", I.glock(F(71), 0.6, R(), dur=1.6), h, 0.1, 0.4)
# Scroll of Enrage, taunt, spellcraft
ui(16.38, 0.6, 1.1); sfx("zap", naik(0.85, 260, 2200), 16.6, 0.0, 0.7); boom(17.46, 0.9, 1.4); sfx("lafal", robek(), 17.46, 0.0, 0.8); kilau(17.55, (76, 81, 84, 88, 93), 0.06, 0.7)
lafal(20.04, -0.2, 1.2); ui(20.02, 0.6, 0.8); sfx("raung", raung(0.8, 55), 20.3, 0.3, 0.9); sfx("whoosh", X.whoosh(0.5, R(), peak=0.8, f_lo=200, f_hi=1800), 21.76, 0.2, 0.9); swing(22.22, 1.0); sfx("pukul", dentang(), 22.22, 0.0, 0.8); sfx("ledak", ledak(0.8, 0.8), 22.22, 0.0, 0.7); ui(23.3, 0.7, 1.1)
for i in range(3): sfx("jam", X.clink(R(), f0=2300 if i % 2 else 1900, dur=0.06), 23.4 + i * 0.27, 0.0, 0.5)
sfx("whoosh", X.whoosh(0.6, R(), peak=0.4, f_lo=300, f_hi=2400), 24.1, 0.2, 0.6); ui(25.06, 0.6, 1.1); ui(26.08, 0.6, 1.25); kilau(26.12, (79, 83, 86), 0.06, 0.5); sfx("lafal", robek(0.35), 26.66, 0.0, 0.5); kilau(26.7, (84, 88, 91, 96), 0.05, 0.6)
# tim
for i in range(4): ui(28.02 + i * 0.16, 0.45, 0.9 + 0.12 * i)
for i, h in enumerate((29.6, 31.74, 33.44, 35.66)): sfx("whoosh", X.whoosh(0.35, R(), peak=0.7, tail=0.1), h - 0.3, 0.0, 0.6); sfx("ledak", ledak(0.6, 0.6), h, 0.0, 0.5); kilau(h, ((84, 88), (79, 86), (72, 75), (76, 83))[i], 0.07, 0.4)
kilau(30.88, (76, 79, 83, 88, 91), 0.05, 0.6); kilau(32.7, (72, 76, 79, 84, 88), 0.05, 0.6); lafal(34.52, 0.0, 0.8); hit(35.7, 0.0, 0.9); hit(37.3, 0.0, 0.9); ui(36.7, 0.6, 0.9)
# Ezrajal
sfx("whoosh", X.whoosh(1.0, R(), peak=0.7, f_lo=200, f_hi=1600), 38.4, 0.3, 0.9); boom(39.3, 1.0); sfx("raung", raung(1.1, 96), 39.42, 0.3, 0.5)
sfx("pelindung", pantul(0.5)[::-1].copy(), 40.75, 0.2, 0.4); sfx("pelindung", dengung(3.9, 233), 41.04, 0.2, 0.55); ui(41.04, 0.7, 0.8); ui(42.44, 0.5, 1.1)
for i in range(5): sfx("jam", X.clink(R(), f0=2300 if i % 2 else 1900, dur=0.06), 42.5 + i * 0.27, 0.0, 0.4)
swing(43.6, 1.0); sfx("pukul", dentang(), 43.6, 0.2, 0.9); sfx("zap", pantul(), 43.93, 0.1, 0.8); boom(44.3, 1.1); sfx("suara", X.oof(R()), 44.35, -0.3, 1.0); sfx("pukul", kayu(), 44.74, -0.3, 0.7); kilau(44.82, (88, 91, 88), 0.11, 0.35, -0.3)
swing(45.45, 0.7); sfx("zap", naik(1.4, 160, 900), 45.75, 0.2, 0.8); sfx("ui", kayu(0.2), 47.14, 0.0, 1.6); ui(47.16, 0.8, 0.7); sfx("whoosh", X.whoosh(0.35, R(), peak=0.4, tail=0.1), 47.14, -0.2, 0.7); sfx("pelindung", dengung(2.2, 233), 47.5, 0.2, 0.5); ui(48.16, 0.7, 0.8)
sfx("zap", pantul(0.5), 49.3, 0.2, 0.5); ui(49.62, 0.6, 1.25)
for h, p in ((50.0, 0.1), (50.4, -0.1), (50.8, 0.2), (51.1, 0.0)): hit(h, p, 0.95)
# Warden
sfx("whoosh", X.whoosh(1.0, R(), peak=0.6, f_lo=150, f_hi=1200), 51.5, 0.4, 0.9); sfx("raung", raung(1.2, 48), 52.4, 0.2, 1.3); boom(52.44, 0.7)
for h in (53.75, 54.1, 54.46): hit(h, 0.2, 1.0)
ui(54.5, 0.7, 0.8); sfx("zap", naik(0.7, 120, 700), 55.02, 0.2, 0.9); boom(55.72, 1.3, 1.8); gema(55.72)
boom(56.98, 1.0); sfx("suara", X.oof(R()), 57.03, -0.2, 1.0); kilau(57.4, (88, 91, 88), 0.11, 0.35, -0.2)
for h in (58.75, 59.4, 62.75): hit(h, 0.1, 0.75)
lafal(60.3, -0.3, 1.2); sfx("raung", raung(0.7, 52), 60.55, 0.3, 0.8); boom(61.7, 0.8, 1.2); gema(61.7, 0.0, 0.8); boom(62.24, 0.8, 1.0); sfx("pelindung", dengung(1.0, 247), 61.5, -0.3, 0.5); kilau(62.7, (79, 84, 88), 0.06, 0.5)
for h, p in ((63.6, 0.1), (64.2, 0.3), (64.8, 0.0), (65.24, 0.2)): hit(h, p, 0.85)
ui(65.28, 0.8, 0.8); sfx("zap", naik(0.9, 120, 800), 66.25, 0.2, 0.6); sfx("raung", raung(1.0, 44), 67.14, 0.2, 1.6); boom(67.2, 1.2, 1.4); lafal(67.62, -0.3, 0.8)
# Engineer
sfx("whoosh", X.whoosh(1.1, R(), peak=0.7, f_lo=200, f_hi=1800), 68.0, 0.4, 0.9); boom(69.08, 0.95)
for h, p in ((69.3, 0.1), (69.5, -0.4)): sfx("zap", pop_(300, 1500, 0.22), h, p, 0.6)
rr = R()
for i in range(9): sfx("kaki", X.stroll_step(rr), 70.28 + i * 0.16, -0.3 + 0.04 * i, 0.9)
ui(71.36, 0.8, 0.7); sfx("zap", naik(0.65, 300, 2400), 72.5, 0.2, 0.9); sfx("zap", pantul(0.5), 73.12, 0.0, 1.0); boom(73.18, 1.2, 1.5); sfx("suara", X.oof(R()), 73.24, -0.1, 0.9)
ui(74.0, 0.5, 1.1); ui(74.2, 0.5, 1.2); sfx("pelindung", dengung(2.0, 330), 74.5, 0.1, 0.4); hit(75.6, 0.2, 0.9); sfx("zap", pantul(0.3), 75.64, 0.2, 0.5); ui(75.62, 0.7, 0.9)
ui(76.52, 0.5); hit(77.05, 0.0, 0.9); swing(77.48, 0.8); boom(77.5, 1.1); ui(78.14, 0.5, 1.15); swing(78.8, 0.9, -0.3); boom(78.82, 1.2); ui(79.42, 0.5, 1.3); hit(79.5, 0.2, 1.1); hit(79.92, 0.2, 1.1); boom(79.93, 0.6)
sfx("zap", pop_(300, 1500, 0.22), 80.42, 0.1, 0.6); sfx("zap", naik(0.55, 200, 1100), 81.45, 0.1, 0.6); sfx("pelindung", dengung(0.95, 247), 82.0, 0.1, 0.6); ui(82.06, 0.7, 0.8)
ui(83.2, 0.6, 1.0); sfx("zap", naik(1.45, 120, 1500), 83.35, 0.2, 1.0); boom(84.84, 1.4, 2.0); sfx("zap", fades(hp(lp(signal.sawtooth(2 * np.pi * 92 * tt(2.3)) + 0.7 * R().standard_normal(ns(2.3)), 2600, 1), 70, 1), 0.02, 0.5), 84.84, 0.0, 0.55); boom(85.3, 0.7); boom(85.75, 0.6)
sfx("zap", pantul(0.5), 86.48, 0.0, 0.8)
for i in range(4): ui(86.6 + i * 0.05, 0.4, 1.1 + 0.1 * i); ui(88.4 + i * 0.14, 0.45, 1.0 + 0.12 * i)
kilau(89.54, (79, 84, 88, 91), 0.06, 0.6)
# insignia -> Apotheosis
for h, p, m in ((91.0, -0.5, 79), (91.5, 0.0, 83), (91.98, 0.5, 86)): sfx("kilau", I.glock(F(m), 0.8, R(), dur=1.2), h, p, 0.9); ui(h, 0.4, 1.2)
sfx("zap", naik(1.0, 300, 2600), 92.32, 0.0, 0.9); boom(93.33, 1.2, 1.8); kilau(93.41, (84, 88, 91, 96, 100, 103), 0.06, 0.8)
kilau(95.1, (79, 84, 88), 0.06, 0.5); ui(95.72, 0.8, 1.1); swing(97.45, 1.1); sfx("pukul", dentang(), 97.5, 0.3, 0.9)
for i, h in enumerate((97.5, 97.56, 97.6)): boom(h, 0.8); sfx("pukul", X.wood_crack(R()), h + 0.02, 0.2 * i, 0.7); sfx("pukul", kayu(), 98.2 + 0.12 * i, 0.4 - 0.3 * i, 0.6)
ui(98.52, 0.7, 1.2); kilau(98.56, (84, 88, 91), 0.06, 0.5)
# Tyndarius
for i in range(4): sfx("whoosh", X.whoosh(0.4, R(), peak=0.5, tail=0.1), 99.4 + i * 0.12, -0.5 + 0.33 * i, 0.5); sfx("kaki", kayu(0.2), 99.87 + i * 0.12, -0.5 + 0.33 * i, 0.8)
ui(101.4, 0.7, 1.1); sfx("ledak", lp(R().standard_normal(ns(1.4)), 180, 2) * np.sin(np.linspace(0, np.pi, ns(1.4))), 102.3, 0.0, 2.0); boom(103.2, 1.2); sfx("raung", raung(1.5, 42), 103.25, 0.0, 1.4); api(102.6, 38.5, 0.16)
for h, p in ((105.22, -0.5), (105.52, 0.5)): sfx("whoosh", X.whoosh(0.4, R(), peak=0.6, f_lo=300, f_hi=2000), h - 0.2, p, 0.7); sfx("ledak", ledak(0.9, 0.8), h, p, 0.8)
sfx("zap", naik(1.6, 90, 500), 106.5, 0.0, 0.7); sfx("raung", raung(0.7, 46), 107.95, 0.0, 1.0); sfx("raung", raung(0.8, 40), 109.05, 0.0, 1.3); boom(109.06, 0.8)
ui(110.45, 0.6, 0.9)
for i in range(4): ui(111.24 + i * 0.08, 0.45, 0.95 + 0.12 * i); sfx("ayun", X.whoosh(0.26, R(), peak=0.5, f_lo=700, f_hi=3600, tail=0.1), 111.15 + i * 0.08, -0.5 + 0.33 * i, 0.4)
for h in (112.38, 115.34, 117.98, 124.18): ui(h, 0.7, 1.15)
sfx("whoosh", X.whoosh(0.45, R(), peak=0.5, tail=0.1), 112.85, 0.0, 0.8); lafal(113.98, 0.0, 1.2); sfx("raung", raung(1.0, 44), 114.2, 0.0, 1.2); lafal(116.66, -0.4, 1.1); lafal(118.72, 0.4, 1.1)
sfx("zap", naik(0.5, 260, 1800), 120.42, 0.1, 0.6); boom(120.93, 1.0, 1.4); kilau(121.0, (76, 79, 84, 88), 0.06, 0.6); swing(123.1, 1.1, 0.3); boom(123.12, 1.0, 1.2); sfx("lafal", robek(), 123.12, 0.3, 0.8); ui(122.7, 0.6)
sfx("ui", pop_(700, 260, 0.18), 125.04, 0.2, 1.0); kilau(126.34, (72, 76, 79, 84, 88, 91), 0.05, 0.8); sfx("pelindung", dengung(1.2, 294), 126.36, 0.0, 0.35); swing(127.05, 0.9); boom(127.32, 1.0)
for h, k, p in ((129.2, 129.5, -0.5), (130.1, 130.4, 0.5), (139.1, 139.4, -0.5), (139.6, 139.9, 0.5)): swing(h, 1.0, p * 0.4); sfx("whoosh", X.whoosh(0.4, R(), peak=0.8, f_lo=500, f_hi=3000), h, p, 0.7); sfx("ledak", ledak(1.2), k, p, 1.1)
for h in (129.4, 130.3, 131.22, 139.2, 139.6, 140.0): ui(h, 0.5, 1.1)
swing(131.0, 1.0); boom(131.28, 1.1); swing(131.4, 1.0); boom(131.62, 1.2); sfx("raung", raung(0.7, 50), 131.4, 0.0, 0.7)
sfx("zap", naik(0.7, 150, 900), 132.05, 0.0, 0.7); sfx("ledak", ledak(1.0), 132.72, -0.5, 0.9); sfx("ledak", ledak(1.0), 132.84, 0.5, 0.9); ui(133.52, 0.7, 1.1)
for i in range(4): sfx("jam", X.clink(R(), f0=2300 if i % 2 else 1900, dur=0.06), 133.6 + i * 0.25, 0.0, 0.5)
ui(135.42, 0.8, 0.7); sfx("zap", naik(1.1, 160, 1000), 135.6, 0.0, 0.6); sfx("ledak", ledak(1.4), 136.72, -0.5, 1.1); sfx("ledak", ledak(1.4), 136.74, 0.5, 1.1); sfx("ui", pop_(700, 260, 0.18), 136.86, 0.0, 0.9); sfx("ledak", ledak(1.1), 137.7, -0.5, 1.0); sfx("ledak", ledak(1.1), 137.72, 0.5, 1.0); sfx("raung", raung(1.1, 40), 137.76, 0.0, 1.5)
boom(140.3, 1.0); boom(140.55, 1.0); sfx("raung", raung(1.3, 38), 140.76, 0.0, 1.5)
for i in range(7): boom(140.78 + i * 0.13, 1.2 - 0.08 * i, 1.4)
kilau(141.2, (84, 88, 91, 96), 0.06, 0.6)
# hadiah, tim, penutup
sfx("zap", naik(1.1, 220, 2000), 142.42, 0.2, 0.7); boom(143.55, 1.0); kilau(143.63, (79, 84, 88, 91, 96), 0.06, 0.7); api(143.55, 2.2, 0.2)
ui(146.18, 0.8, 1.1); kilau(146.22, (84, 91), 0.07, 0.5); ui(148.4, 0.7)
for i, h in enumerate((149.36, 149.99, 150.61, 151.28)): sfx("koin", I.glock(F(88 + 3 * i), 0.8, R(), dur=0.7), h, -0.3 + 0.2 * i, 0.7); sfx("koin", I.glock(F(93 + 3 * i), 0.8, R(), dur=0.9), h + 0.07, -0.3 + 0.2 * i, 0.7); ui(h, 0.4, 1.3)
for i in range(18): sfx("koin", X.clink(R(), f0=3000 + 900 * R().random(), dur=0.09), 149.5 + i * 0.16 + 0.05 * R().random(), R().uniform(-0.7, 0.7), 0.3)
ui(153.32, 0.7, 1.1); kilau(153.4, (76, 79, 84, 88), 0.05, 0.6); ui(154.78, 0.7, 1.2)
for i in range(6): sfx("jam", X.clink(R(), f0=2300 if i % 2 else 1900, dur=0.05), 154.85 + i * 0.13, 0.2, 0.35)
sfx("zap", naik(0.5, 300, 1500), 156.67, 0.0, 0.6); boom(157.18, 1.0); api(157.18, 1.2, 0.25)
for i in range(4): ui(158.82 + i * 0.12, 0.5, 0.9 + 0.12 * i)
sfx("raung", raung(0.8, 55), 160.35, 0.0, 0.9); boom(161.32, 1.2); sfx("suara", X.oof(R()), 161.38, -0.4, 0.7); sfx("suara", X.oof(R()), 161.46, 0.4, 0.7)
ui(162.0, 0.9, 1.1); kilau(162.08, (84, 88, 91), 0.06, 0.6)

# ---------------- mix ----------------
v, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav")); v = v.mean(0)
if sr != SR: g = np.gcd(sr, SR); v = signal.resample_poly(v, SR // g, sr // g)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]; voice = st(voice); Lv = integrated(voice)
def limiter(x, ceil_db=-2.0, look=0.003, rel=0.08):
    g = np.minimum(1.0, dbg(ceil_db) / np.maximum(maximum_filter1d(np.max(np.abs(x), axis=0), size=2 * ns(look) + 1, mode="nearest"), 1e-9)); a = float(np.exp(-1.0 / (rel * SR))); out = np.empty_like(g); cur = 1.0
    for i, q in enumerate(g.tolist()): cur = q if q < cur else q + (cur - q) * a; out[i] = cur
    return x * out
duck = np.zeros(N)
for w in json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8")): duck[ns(max(0, w["s"] - 0.08)):ns(min(DUR, w["e"] + 0.15))] = 1
duck = uniform_filter1d(duck, ns(0.12))
BAL = {"bas": 0.9, "perc": 0.8, "arp": 0.75, "pad": 0.8, "brass": 0.8, "mel": 0.9}
music = sum((BAL[n] * x for n, x in T.items()), np.zeros((2, N))); music = music + 0.18 * convolve_st(music.mean(0), make_ir(1.3, 5, pre=0.016, hf=1.4))[:, :N]
music = hp(music, 35, 2)
# ratakan kenyaringan antar bagian (bagian tenang sengaja sedikit lebih pelan), pindah gain halus 60 ms
SEC = [(0.0, 0), (4.62, -2), (8.7, 0), (14.3, -1), (17.46, 0), (19.15, 0), (24.15, -1), (27.35, 0), (38.1, 0), (49.15, 0), (51.55, 0), (57.9, 0), (63.15, 0), (68.0, 0), (80.4, 0), (83.0, 0), (86.45, -0.5), (90.45, -1), (93.33, 1), (99.4, -1), (102.45, 0.5), (110.25, 0), (124.05, -0.5), (128.3, 0.5), (131.95, -1), (134.6, 0), (139.0, 0.5), (142.1, -1), (143.55, 0), (152.6, 0), (158.45, -1), (DUR, 0)]
L0 = integrated(music); gn = np.ones(N)
for (a_, rel), (b_, _) in zip(SEC, SEC[1:]): gn[ns(a_):ns(b_)] = dbg(float(np.clip(L0 + rel - integrated(music[:, ns(a_):ns(b_)]), -7, 9)))
kk = ns(0.06); music *= np.convolve(np.pad(gn, kk, mode="edge"), np.ones(kk) / kk, mode="same")[kk:-kk][None, :]
LAGU = os.path.join(HERE, "in", "lagu.wav")
if os.path.exists(LAGU):
    lg, ls = read_wav(LAGU); assert ls == SR, "ubah dulu ke %d Hz" % SR
    d0 = int(np.argmax(np.abs(lg).max(0) > 0.01)); lg = lg[:, d0:d0 + N]; music = np.zeros((2, N)); music[:, :lg.shape[1]] = lg
    music = hp(music, 40, 2); music = music - 0.30 * bp(music, 900, 3800, 1)  # beri ruang untuk suara VO
    # bagian lagu yang memang sepi (mis. detik 15-18) diangkat halus, paling banyak 6 dB, supaya backsong tidak terasa hilang
    m_ = np.asarray(momentary(music)); w_ = 150; m_ = np.convolve(np.pad(np.maximum(m_, -70), w_, mode="edge"), np.ones(2 * w_ + 1) / (2 * w_ + 1), mode="valid")
    g_ = np.clip(np.median(m_) - 1.5 - m_, 0, 6); music *= dbg(np.interp(np.arange(N) / SR, np.arange(len(g_)) * 0.01, g_))[None, :]
    fo_ = ns(2.2); music[:, -fo_:] *= np.cos(np.linspace(0, np.pi / 2, fo_)) ** 1.2
# Versi 5: musik dan SFX dibagi 3 pita. Selama VO bicara, pita tempat suara manusia (250 Hz - 5 kHz) dikosongkan jauh lebih dalam daripada bas dan desis,
# jadi suaranya tidak ketimpa tetapi tenaga musiknya tetap terasa. Jeda antar kata di bawah 0,35 detik dianggap masih bicara (musik tidak naik-turun gelisah).
import sys
import intens
WD = json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8")); duck = np.zeros(N); akhir = -9.0
for w in WD:
    a_ = max(0, w["s"] - 0.10); a_ = akhir if a_ - akhir < 0.35 else a_; akhir = min(DUR, w["e"] + 0.12); duck[ns(max(0, a_)):ns(akhir)] = 1
duck = uniform_filter1d(duck, ns(0.16))
def sela(x, bas, tengah, atas):
    """turunkan (dB) per pita selama VO bicara"""
    lo = signal.sosfiltfilt(signal.butter(2, 250, "lowpass", fs=SR, output="sos"), x); hi = signal.sosfiltfilt(signal.butter(2, 5000, "highpass", fs=SR, output="sos"), x); mid = x - lo - hi
    return lo * dbg(bas * duck)[None, :] + mid * dbg(tengah * duck)[None, :] + hi * dbg(atas * duck)[None, :]
bus = sum(S.values()); bus = bus + 0.12 * convolve_st(bus.mean(0), make_ir(0.9, 9, pre=0.01, hf=1.2))[:, :N]; bus = hp(bus, 30, 2); bus *= dbg(Lv - 18.0 - integrated(bus)); bus = limiter(bus, 20 * np.log10(np.abs(voice).max()) - 10.0)
bus = sela(bus, -2.0, -12.0, -8.0); music *= dbg(Lv - 15.5 - integrated(music)); AKHIR = dbg(-14.5 - Lv)  # satu gain tetap untuk seluruh film, VO tetap satu nada
perang = intens.lapisan(N, music); perang *= dbg(Lv - 16.5 - integrated(perang)); perang = limiter(perang, 20 * np.log10(np.abs(voice).max()) - 9.0); fo_ = ns(0.5); perang[:, -fo_:] *= np.linspace(1, 0, fo_)
fi, fo = ns(0.01), ns(0.12); rep = {}
for nama, lagu_, lapis in (("mix", music, None), ("mix_intens", music * intens.tahan(N)[None, :], sela(perang, -1.5, -8.0, -3.0))):
    m1 = sela(lagu_, -3.5, -10.0, -6.0); x_ = [voice * AKHIR, m1 * AKHIR, bus * AKHIR] + ([lapis * AKHIR] if lapis is not None else [])
    mix = limiter(sum(x_)); mix[:, :fi] *= np.linspace(0, 1, fi); mix[:, -fo:] *= np.linspace(1, 0, fo); write_wav(os.path.join(OUT, nama + ".wav"), mix)
    rep[nama] = {"musik_LUFS": round(float(integrated(x_[1])), 2), "mix_LUFS": round(float(integrated(mix)), 2), "mix_dBTP": round(float(true_peak(mix)), 2)}
    for n, x in zip(("stem_voice", "stem_music", "stem_sfx", "stem_intens"), x_): write_wav(os.path.join(OUT, n + ("_i" if nama != "mix" and n == "stem_music" else "") + ".wav"), x)
rep["lain"] = {"voice": round(float(integrated(voice * AKHIR)), 2), "sfx": round(float(integrated(bus * AKHIR)), 2), "intens": round(float(integrated(sela(perang, -1.5, -8.0, -3.0) * AKHIR)), 2)}
json.dump(rep, open(os.path.join(OUT, "laporan.json"), "w"), indent=1); print(rep)
