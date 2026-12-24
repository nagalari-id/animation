# Suara film "Ultra Daily" AQW: musik orisinal per bagian + efek suara sintesis + VO asli (gain tidak diubah).
# Semua waktu mengikuti src/videos/aqw/story.ts dan cast.ts. Sumber bunyi: dsp.py / instruments.py / sfx_gen.py.
# Mix: musik ~8 LU di bawah VO dan turun 3 dB saat bicara, SFX ~13 LU di bawah VO, limiter -1.2 dBTP.
import json, os
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d
from dsp import SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, true_peak, lp, hp, bp, st, read_wav, write_wav
import instruments as I
import sfx_gen as X

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
FPS, TOTAL = 30, 2548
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
# ---------------- susunan musik ----------------
bagian(0.0, 2.5, ["C"], drum=0.8, arp=0.45, chord="", crash=0)                                    # santai di kota
mus("pad", I.pad([F(57), F(60), F(63)], 1.4, 0.3, R(), att=0.1, rel=0.3), 3.05)                    # "segitu-segitu aja": datar
for k, m in enumerate([64, 62, 60]): mus("mel", I.pluck(F(m - 12), 0.7, R(), dur=0.6, bright=0.3), 3.2 + k * 0.28)
bagian(4.42, 8.3, ["Am", "F"], drum=0.0, arp=0.4, bas=0.7, chord="pad", crash=0.3); gulung(6.7, 8.35)
pukul(8.42, "C", 1.3); bagian(8.42, 15.25, ["C", "G", "Am", "F"], drum=0.9, arp=0.5, chord="pad", mel=TEMA, melv=0.34, crash=0)
bagian(15.3, 18.7, ["F", "G"], drum=1.0, arp=0.6, chord="pad", mel=[(0, 1, 77), (1, 1, 79), (2, 1, 81), (3, 1, 84), (4, 1, 83), (5, 1, 79), (6, 1.4, 84)], melv=0.32, crash=0.4)
bagian(18.8, 25.5, ["Am", "F", "G", "E"], drum=1.0, arp=0.35, chord="stab", mel=TEGANG, mk="horn", melv=0.5)
bagian(25.6, 28.55, ["Dm", "E"], drum=0.55, arp=0.4, bas=0.6, chord="pad", half=True, crash=0.3)
bagian(28.7, 33.8, ["Dm", "Bb", "E"], drum=1.0, arp=0.3, chord="brass", half=True); mus("brass", I.brass(F(40), 1.5, 0.9, R(), kind="tuba", fall=-2.0), 33.86)
bagian(35.2, 37.45, ["F", "G"], drum=0.4, arp=0.5, bas=0.5, chord="pad", arpk="glock", crash=0.25)
bagian(37.55, 45.15, ["Am", "Em", "F", "E"], drum=0.95, arp=0.45, chord="pad", arpk="glock", mel=[(b, d, m + 12) for b, d, m in TEGANG], melv=0.26)
bagian(45.2, 47.7, ["Dm", "E"], drum=0.8, arp=0.3, chord="stab", crash=0.4)
bagian(47.85, 50.35, ["F", "G"], drum=0.0, arp=0.6, bas=0.6, chord="pad", arpk="glock", crash=0.2); gulung(49.3, 50.45, 0.8)
pukul(50.5, "C", 1.5); bagian(50.5, 56.0, ["C", "G", "F"], drum=1.0, arp=0.55, chord="brass", mel=TEMA, melv=0.38, crash=0)
bagian(56.15, 61.75, ["Am", "F", "E"], drum=1.15, arp=0.3, chord="stab", mel=[(b, d, m - 12) for b, d, m in TEGANG], mk="horn", melv=0.6, crash=0.7)
bagian(61.83, 62.8, ["E"], drum=0.6, arp=0.4, chord="pad", crash=0); mus("brass", I.brass(F(40), 0.6, 0.9, R(), kind="tuba", fall=-1.5), 62.86)
gulung(63.62, 64.55, 0.7); pukul(64.6, "F", 1.2); bagian(64.6, 72.4, ["F", "G", "C", "Am"], drum=1.0, arp=0.55, chord="pad", mel=[(b, d, m) for b, d, m in TEMA], melv=0.34, crash=0)
bagian(72.5, 77.5, ["C", "F", "G"], drum=0.85, arp=0.35, chord="brass", mel=[(2.8, .8, 76), (4.9, .8, 79), (6.6, .8, 81), (8.75, 1.4, 84)], mk="horn", melv=0.5, crash=0.4)
bagian(77.6, 80.75, ["F", "G"], drum=1.0, arp=0.6, chord="pad", mel=[(0, 1, 72), (1, 1, 76), (2, 1, 79), (3, 1, 81), (4, 1, 83), (5, 1.6, 86)], melv=0.32, crash=0.35)
bagian(80.83, 83.5, ["Am", "E"], drum=0.6, arp=0.5, chord="pad", crash=0.2); pukul(84.12, "C", 0.75, 0.9)
cues += [(0, "musik kota"), (8.42, "judul"), (18.8, "Ezrajal"), (28.7, "Warden"), (37.55, "Engineer"), (50.5, "Apotheosis"), (56.15, "Tyndarius"), (64.6, "Pyromancer"), (72.5, "tim"), (84.12, "penutup")]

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

for h in (0.42, 1.22, 1.95): swing(h, 1.8, -0.1); sfx("pukul", kayu(), h, 0.25, 2.2); sfx("pukul", kick(0.8), h, 0.1, 0.9); ui(h + 0.03, 0.6, 1.3)
for i, h in enumerate((2.62, 2.98, 3.32)): ui(h, 0.8, 1.0 - 0.14 * i)
for i, h in enumerate((4.5, 5.1, 5.7, 6.24)): sfx("whoosh", X.whoosh(0.4, R(), peak=0.7, tail=0.1), h - 0.3, (-0.5, 0.5, -0.4, 0.4)[i], 0.6); sfx("ledak", ledak(0.7, 0.7), h, (-0.5, 0.5, -0.4, 0.4)[i], 0.5 + 0.08 * i)
sfx("raung", raung(1.0, 70), 6.3, 0.4, 0.5)
sfx("whoosh", naik(0.9), 7.52, 0.0, 0.6); boom(8.42, 1.1, 1.6); kilau(8.5)
ui(10.5, 0.6); ui(11.46, 0.6, 1.15)
for i in range(7): sfx("ui", pop_(700 + 60 * i, 1300 + 90 * i, 0.09), 11.75 + i * 0.075, -0.4 + i * 0.13, 0.4)
for i in range(14): sfx("jam", X.clink(R(), f0=2400 if i % 2 else 1900, dur=0.05), 11.5 + i * 0.1, 0.0, 0.35)
for h in (13.14, 14.02): sfx("jam", I.glock(F(64), 0.9, R(), dur=2.0), h, 0.0, 0.7); sfx("jam", I.glock(F(71), 0.6, R(), dur=1.6), h, 0.1, 0.4)
rr = R()
for i in range(12): sfx("kaki", X.stroll_step(rr), 15.32 + i * 0.11, -0.2 if i % 2 else 0.3, 0.7)
ui(17.12, 0.6, 1.4); kilau(17.16, (91, 96), 0.07, 0.6)
# Ezrajal
sfx("whoosh", X.whoosh(1.0, R(), peak=0.7, f_lo=200, f_hi=1600), 18.6, 0.3, 0.9); boom(19.5, 1.0); sfx("raung", raung(1.1, 96), 19.62, 0.3, 0.5)
for h in (20.6, 21.5): sfx("whoosh", X.whoosh(0.6, R(), peak=0.5, f_lo=150, f_hi=700), h, 0.3, 0.5)
sfx("pelindung", dengung(2.9, 233), 22.42, 0.2, 0.55); sfx("pelindung", pantul(0.5)[::-1].copy(), 22.2, 0.2, 0.4); ui(22.52, 0.6, 0.8)
swing(23.55, 1.0); sfx("pukul", dentang(), 23.55, 0.2, 0.9); sfx("zap", pantul(), 24.0, 0.1, 0.8); boom(24.4, 1.1); sfx("suara", X.oof(R()), 24.45, -0.3, 1.0); sfx("pukul", kayu(), 24.86, -0.3, 0.7); kilau(24.95, (88, 91, 88, 91), 0.11, 0.35, -0.3)
sfx("zap", naik(1.1, 160, 900), 25.9, 0.2, 0.7); ui(26.92, 0.8, 0.7); sfx("pelindung", dengung(1.5, 233), 26.6, 0.2, 0.45); sfx("zap", pantul(0.5), 28.0, 0.2, 0.45); swing(28.6, 0.8); sfx("pukul", dentang(), 28.6, 0.2, 0.8)
# Warden
sfx("whoosh", X.whoosh(1.0, R(), peak=0.6, f_lo=150, f_hi=1200), 28.75, 0.4, 0.9); sfx("raung", raung(1.35, 48), 29.68, 0.2, 1.3); boom(29.72, 0.7)
for h in (31.25, 31.62, 31.98): swing(h, 0.8); sfx("pukul", dentang(), h, 0.2, 0.75)
sfx("zap", naik(0.55, 120, 700), 32.08, 0.2, 0.9); boom(32.62, 1.3, 1.8); sfx("whoosh", X.whoosh(1.4, R(), peak=0.3, f_lo=120, f_hi=1500, width=1.1), 32.6, 0.0, 1.3)
boom(33.86, 1.0); sfx("suara", X.oof(R()), 33.92, -0.2, 1.0); kilau(34.3, (88, 91, 88, 91), 0.11, 0.35, -0.2)
for i in range(6): sfx("jam", kick(0.7), 34.45 + i * 0.26, 0.0, 0.5 if i % 2 == 0 else 0.3)   # detak jantung
kilau(35.95, (72, 76, 79, 84, 88, 91, 96), 0.06, 0.8, -0.2); sfx("pelindung", dengung(1.4, 330), 35.95, -0.2, 0.4); ui(36.3, 0.5, 1.2)
# Engineer
sfx("whoosh", X.whoosh(1.1, R(), peak=0.7, f_lo=200, f_hi=1800), 37.55, 0.4, 0.9); boom(38.63, 0.95); 
for h, p in ((38.9, 0.1), (39.15, -0.4)): sfx("zap", pop_(300, 1500, 0.22), h, p, 0.6)
sfx("pelindung", dengung(4.3, 330), 40.35, 0.1, 0.35); ui(41.78, 0.7, 0.9); swing(42.05, 0.8); sfx("pukul", dentang(), 42.05, 0.2, 0.8); sfx("zap", pantul(0.3), 42.08, 0.2, 0.5)
ui(42.84, 0.5); swing(43.18, 0.8); sfx("pukul", dentang(), 43.18, 0.0, 0.7); swing(43.7, 0.8); boom(43.72, 1.1); ui(44.1, 0.5, 1.15); swing(44.6, 0.9, -0.3); boom(44.62, 1.2)
sfx("zap", pop_(300, 1500, 0.22), 45.2, 0.1, 0.6); sfx("zap", naik(0.5, 200, 1100), 46.35, 0.1, 0.6); sfx("pelindung", dengung(1.0, 247), 46.75, 0.1, 0.6); ui(46.84, 0.7, 0.8)
# insignia -> Apotheosis
for h, p, m in ((48.32, -0.5, 79), (48.75, 0.0, 83), (49.2, 0.5, 86)): sfx("kilau", I.glock(F(m), 0.8, R(), dur=1.2), h, p, 0.9); ui(h, 0.4, 1.2)
sfx("zap", naik(1.0, 300, 2600), 49.5, 0.0, 0.9); boom(50.5, 1.2, 1.8); kilau(50.58, (84, 88, 91, 96, 100, 103), 0.06, 0.8)
kilau(52.3, (79, 84, 88), 0.06, 0.5); ui(53.1, 0.8, 1.1); swing(54.5, 1.1); sfx("pukul", dentang(), 54.55, 0.3, 0.9); boom(54.55, 1.0); sfx("pukul", X.wood_crack(R()), 54.57, 0.3, 0.8); sfx("pukul", kayu(), 55.3, 0.4, 0.7)
# Tyndarius
sfx("ledak", lp(R().standard_normal(ns(1.4)), 180, 2) * np.sin(np.linspace(0, np.pi, ns(1.4))), 56.0, 0.0, 2.0); boom(56.8, 1.1); sfx("raung", raung(1.5, 42), 56.85, 0.0, 1.4)
fire = lambda d: bp(R().standard_normal(ns(d)), 250, 1800, 1) * (0.6 + 0.4 * np.abs(lp(R().standard_normal(ns(d)), 9, 1) * 30).clip(0, 1.6)); sfx("api", fades(fire(7.2), 0.4, 0.5), 56.3, 0.0, 0.22)
for h, k, p in ((58.8, 59.12, -0.5), (59.96, 60.28, 0.5)): swing(h, 1.0, p * 0.4); sfx("whoosh", X.whoosh(0.4, R(), peak=0.8, f_lo=500, f_hi=3000), h, p, 0.7); sfx("ledak", ledak(1.2), k, p, 1.1)
for h in (58.68, 59.62, 60.72): ui(h, 0.5, 1.1)
swing(61.05, 1.0); boom(61.1, 1.1); swing(61.4, 1.0); boom(61.45, 1.2); sfx("raung", raung(0.7, 50), 61.2, 0.0, 0.7)
ui(62.02, 0.7, 0.7); sfx("ledak", ledak(1.4), 62.86, -0.5, 1.1); sfx("ledak", ledak(1.4), 62.88, 0.5, 1.1); sfx("raung", raung(0.8, 40), 62.92, 0.0, 1.3)
# hadiah, tim, penutup
sfx("zap", naik(0.95, 220, 2000), 63.65, 0.2, 0.7); boom(64.6, 1.0); kilau(64.68, (79, 84, 88, 91, 96), 0.06, 0.7); sfx("api", fades(fire(2.0), 0.1, 0.6), 64.6, 0.2, 0.2)
ui(67.28, 0.8, 1.1); kilau(67.32, (84, 91), 0.07, 0.5); ui(68.78, 0.7)
for i, h in enumerate((69.58, 70.14, 70.77, 71.26)): sfx("koin", I.glock(F(88 + 3 * i), 0.8, R(), dur=0.7), h, -0.3 + 0.2 * i, 0.7); sfx("koin", I.glock(F(93 + 3 * i), 0.8, R(), dur=0.9), h + 0.07, -0.3 + 0.2 * i, 0.7); ui(h, 0.4, 1.3)
for i in range(16): sfx("koin", X.clink(R(), f0=3000 + 900 * R().random(), dur=0.09), 69.7 + i * 0.16 + 0.05 * R().random(), R().uniform(-0.7, 0.7), 0.3)
for i, h in enumerate((73.74, 74.7, 75.46, 76.44)): sfx("whoosh", X.whoosh(0.35, R(), peak=0.7, tail=0.1), h - 0.3, 0.0, 0.6); sfx("ledak", ledak(0.6, 0.6), h, 0.0, 0.5); kilau(h, ((84, 88), (79, 86), (72, 75), (84, 91))[i], 0.07, 0.4)
ui(77.76, 0.7, 1.1); sfx("zap", naik(0.5, 300, 1500), 79.42, 0.0, 0.6); boom(79.93, 1.0); sfx("api", fades(fire(0.95), 0.05, 0.3), 79.93, 0.0, 0.25)
for i in range(4): ui(82.28 + i * 0.1, 0.5, 0.9 + 0.12 * i)
sfx("raung", raung(0.8, 55), 83.0, 0.0, 0.9); boom(83.55, 1.2); sfx("suara", X.oof(R()), 83.62, -0.4, 0.7); sfx("suara", X.oof(R()), 83.7, 0.4, 0.7)
ui(84.12, 0.9, 1.1); kilau(84.2, (84, 88, 91), 0.06, 0.6)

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
k = ns(0.12); duck = np.convolve(duck, np.ones(k) / k, mode="same")
BAL = {"bas": 0.9, "perc": 0.8, "arp": 0.75, "pad": 0.8, "brass": 0.8, "mel": 0.9}
music = sum(BAL[n] * x for n, x in T.items()); music = music + 0.18 * convolve_st(music.mean(0), make_ir(1.3, 5, pre=0.016, hf=1.4))[:, :N]
music = hp(music, 35, 2)
# ratakan kenyaringan antar bagian (bagian tenang sengaja sedikit lebih pelan), pindah gain halus 60 ms
SEC = [(0.0, 0), (4.42, -2), (8.42, 0), (15.3, 0), (18.8, 0), (25.6, -2), (28.7, 0), (35.2, -2), (37.55, 0), (45.2, 0), (47.85, -1), (50.5, 1), (56.15, 0.5), (61.83, 0), (64.6, 0), (72.5, 0), (77.6, 0), (80.83, -1), (DUR, 0)]
L0 = integrated(music); gn = np.ones(N)
for (a_, rel), (b_, _) in zip(SEC, SEC[1:]): gn[ns(a_):ns(b_)] = dbg(float(np.clip(L0 + rel - integrated(music[:, ns(a_):ns(b_)]), -7, 9)))
kk = ns(0.06); music *= np.convolve(np.pad(gn, kk, mode="edge"), np.ones(kk) / kk, mode="same")[kk:-kk][None, :]
music *= dbg(Lv - 8.0 - integrated(music)); music *= dbg(-3.0 * duck)[None, :]
bus = sum(S.values()); bus = bus + 0.12 * convolve_st(bus.mean(0), make_ir(0.9, 9, pre=0.01, hf=1.2))[:, :N]; bus = hp(bus, 30, 2); bus *= dbg(Lv - 13.0 - integrated(bus))
mix = limiter(voice + music + bus); fi, fo = ns(0.01), ns(0.12); mix[:, :fi] *= np.linspace(0, 1, fi); mix[:, -fo:] *= np.linspace(1, 0, fo)
for n, x in (("mix", mix), ("stem_voice", voice), ("stem_music", music), ("stem_sfx", bus)): write_wav(os.path.join(OUT, n + ".wav"), x)
rep = {"voice_LUFS": round(Lv, 2), "music_LUFS": round(integrated(music), 2), "sfx_LUFS": round(integrated(bus), 2), "mix_LUFS": round(integrated(mix), 2), "mix_dBTP": round(float(true_peak(mix)), 2), "detik": N / SR}
json.dump(rep, open(os.path.join(OUT, "laporan.json"), "w"), indent=1); print(rep)
