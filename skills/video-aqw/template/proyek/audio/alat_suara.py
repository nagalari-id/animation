"""Alat bunyi untuk semua film: musik sintesis, efek suara, dan daftar bunyi. acara.py memanggilnya, film_audio.py mencampurnya.
Semua waktu dalam detik film. saat("kata", ke) memberi detik sebuah kata VO, jadi bunyi bisa ditempel ke kata."""
import json, os, re
import numpy as np
from scipy import signal
from dsp import SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, momentary, true_peak, lp, hp, bp, st, read_wav, write_wav
import instruments as I
import sfx_gen as X

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
FPS, TOTAL = 30, int(re.search(r"export const TOTAL = (\d+)", open(os.path.join(ROOT, "src", "film", "story.ts"), encoding="utf-8").read())[1])   # panjang film diambil dari story.ts
DUR = TOTAL / FPS; N = ns(DUR); F = lambda m, t=None: I.m2f(m); TANGGA_LAIN = []
KATA = json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8")); LAGU = os.path.join(HERE, "in", "lagu.wav"); ADA_LAGU = os.path.exists(LAGU)
if ADA_LAGU and os.path.exists(os.path.join(HERE, "in", "lagu.json")):   # bunyi bernada (koin, kilau, lonceng) digeser ke nada terdekat di tangga nada lagu user supaya tidak sumbang
    TANGGA = set(json.load(open(os.path.join(HERE, "in", "lagu.json")))["tangga"]); TANGGA_LAIN = []   # [(detik a, detik b, tangga nada)] = bagian yang memakai lagu lain (SISIPAN di acara.py)
    F = lambda m, t=None: I.m2f(next((m + d for d in (0, 1, -1, 2, -2) if (m + d) % 12 in next((q for a, b, q in TANGGA_LAIN if t is not None and a <= t < b), TANGGA)), m))
R0 = rng(1951)
R = lambda: rng(int(R0.integers(1 << 30)))
T = {}; S = {}; MEMO = {}
def saat(k, ke=1, geser=0.0):
    q = [re.sub(r"[^a-z0-9]", "", x.lower()) for x in k.split()]; W = [re.sub(r"[^a-z0-9]", "", w["w"].lower()) for w in KATA]; n = 0
    for i in range(len(W) - len(q) + 1):
        if W[i:i + len(q)] == q:
            n += 1
            if n == ke: return KATA[i]["s"] + geser
    raise ValueError(f'kata "{k}" ke-{ke} tidak ada di voice/words.json')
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

geser = lambda M, n: [(b, d, m + n) for b, d, m in M]
if ADA_LAGU: bagian = gulung = pukul = mus = lambda *a, **k: None  # ada lagu pilihan user: musik sintesis tidak dipakai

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
    for i, m in enumerate(notes): sfx("kilau", I.glock(F(m, t), 0.6, R(), dur=1.0), t + i * dt, p, g)
def swing(t, g=0.8, p=0.0): sfx("ayun", X.whoosh(0.26, R(), peak=0.55, f_lo=700, f_hi=4200, tail=0.1), t - 0.15, p, g)
def boom(t, g=1.0, d=1.3): sfx("ledak", ledak(d), t, 0.0, g)
def ui(t, g=0.5, hi=1.0): sfx("ui", pop_(420 * hi, 980 * hi), t, 0.0, g)

def robek(d=0.5): t = tt(d); return fades(0.9 * hp(R().standard_normal(len(t)), 1800) * np.exp(-t / 0.09) * (0.5 + 0.5 * signal.square(2 * np.pi * 46 * t)) + np.sin(2 * np.pi * np.cumsum(260 + 700 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.16), 0.0005, 0.1)
def lafal(t, p=0.0, g=1.0): sfx("zap", naik(0.5, 260, 1300), t - 0.52, p, 0.4 * g); sfx("lafal", robek(), t, p, 1.0 * g); sfx("ledak", ledak(0.7, 0.7), t, p, 0.55 * g); sfx("lafal", I.glock(F(69), 0.8, R(), dur=1.2), t + 0.02, p, 0.5 * g); sfx("lafal", I.glock(F(76), 0.7, R(), dur=1.2), t + 0.09, p, 0.45 * g); sfx("pelindung", dengung(0.9, 175), t + 0.05, p, 0.3 * g)
def hit(t, p=0.2, g=1.0, d=0.8): swing(t, d * g, p); sfx("pukul", dentang(), t, p, 0.75 * g)
def gema(t, p=0.0, g=1.0): sfx("whoosh", X.whoosh(1.4, R(), peak=0.3, f_lo=120, f_hi=1500, width=1.1), t - 0.02, p, 1.3 * g)
fire = lambda d: bp(R().standard_normal(ns(d)), 250, 1800, 1) * (0.6 + 0.4 * np.abs(lp(R().standard_normal(ns(d)), 9, 1) * 30).clip(0, 1.6))
def api(t, d, g=0.2): sfx("api", fades(fire(d), min(0.4, d / 4), min(0.5, d / 4)), t, 0.0, g)

