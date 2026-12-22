"""Musik orisinal + efek suara hasil sintesis, disusun dari waktu frasa di lines.json.
python3 tools/sfx.py  ->  public/audio/sfx.wav (dipakai render-final --sfx)"""
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000
J = json.load(open("src/films/kesebelas/lines.json")); DUR = J["duration"]; N = int(SR * DUR) + 1
L = {l["id"]: l for l in J["lines"]}
S = lambda i: L[i]["s"]; E = lambda i: L[i]["e"]; W = lambda i, k: L[i]["words"][k]["s"]
rng = np.random.default_rng(11)
fx = np.zeros(N); mus = np.zeros(N)
def put(buf, t, x, g=1.0):
    i = int(t * SR); a = max(0, -i); i = max(0, i); j = min(N, i + len(x) - a)
    if i < N: buf[i:j] += x[a:a + j - i] * g
def filt(x, f, kind, o=2): return sosfilt(butter(o, f, kind, fs=SR, output="sos"), x)
def env(n, a=.005, r=.1):
    e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] *= np.linspace(0, 1, na)[:n]; e[-nr:] *= np.linspace(1, 0, nr)[-n:]; return e
def tt(d): return np.arange(int(d * SR)) / SR
def osc(f, d, sh="sine"):
    p = 2 * np.pi * (np.cumsum(f) / SR if np.ndim(f) else f * tt(d))
    return np.sin(p) if sh == "sine" else 2 / np.pi * np.arcsin(np.sin(p)) if sh == "tri" else 2 * ((p / 2 / np.pi) % 1) - 1
def pluck(f, d=.25, dec=12, sh="tri"): return osc(f, d, sh) * np.exp(-tt(d) * dec) * env(int(d * SR), .003, .02)
def noise(d): return rng.standard_normal(int(d * SR))
def whoosh(d=.4, lo=300, hi=3000): n = noise(d); return filt(n, [lo, hi], "band") * np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
def thud(d=.25, f=150): return filt(noise(d), f, "low") * np.exp(-tt(d) * 15) * 5
def boom(d=1.6): return osc(np.linspace(75, 34, int(d * SR)), d) * np.exp(-tt(d) * 2.4) * env(int(d * SR), .004, .3)
def shutter(): x = np.zeros(int(.16 * SR)); c = filt(noise(.03), 1500, "high") * np.exp(-tt(.03) * 160); x[:len(c)] += c; k = int(.085 * SR); x[k:k + len(c)] += c * .8; return x
def bell(f, d=1.2): t = tt(d); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 4), (2, .4, 6), (3.01, .2, 9)]) * env(len(t), .002, .1)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ── efek suara ──────────────────────────────────────────────────────────────
for i in range(1, 11): put(fx, .05 + i * .17, pluck(hz(72 + i), .12, 28, "sine"), .28)      # angka 1..10
put(fx, S("g3") - .1, whoosh(.35), .4)
put(fx, W("g3", 6), boom(), .5); put(fx, W("g3", 6), pluck(hz(60), .5, 6, "saw"), .1)          # "sebelas"
for a in ("lah", "z2", "lo"): put(fx, S(a) - .1, whoosh(.28), .4)
put(fx, S("salah"), thud(), .5)
for i in range(4): put(fx, E("kenal") + .12 + i * .42, filt(noise(.02), 2500, "high") * np.exp(-tt(.02) * 300), .3)  # jam berdetak saat semua diam
for a in ("ultah", "hujan", "sepeda"): put(fx, S(a) - .14, shutter() * .6, .35); put(fx, S(a) - .14, whoosh(.2, 800, 5000), .25)     # geser foto
for a in ("ada1", "ada2", "ada3"):                                                              # zoom ke wajah gelap
    put(fx, S(a) - .12, whoosh(.3, 200, 1500), .5); put(fx, S(a) - .05, boom(1.3), .36)
    c = sum(osc(hz(m), 1.1, "saw") for m in (47, 53, 59)); put(fx, S(a) - .05, filt(c, 900, "low") * env(int(1.1 * SR), .01, .8), .05)
put(fx, S("belakang"), boom(1.2), .34)
r = filt(noise(E("ada2") - S("hujan") + .3), [900, 7000], "band"); put(fx, S("hujan") - .12, r * env(len(r), .05, .15), .05)  # hujan di foto
for k, g in enumerate([.5, .3, .4, .3, .6]): put(fx, E("arwah") + .15 + k / 14, filt(osc(120, .06, "saw"), 2500, "low") * env(int(.06 * SR), .002, .01), g * .3)
put(fx, E("arwah") + .45, thud(.4, 260), .7)                                                    # lampu padam
d = S("mama") - E("arwah") - .5; dr = filt(osc(49, d, "saw") * .5 + osc(73.9, d) + osc(52, d) * .5, 380, "low"); put(fx, E("arwah") + .5, dr * env(len(dr), .4, .05), .12)
put(fx, S("zek") - .75, osc(1250 + 25 * np.sin(2 * np.pi * 6 * tt(1.6)), 1.6) * env(int(1.6 * SR), .3, 1.0), .035)          # wajah menyala
for k in range(3):                                                                              # detak jantung
    for o in (0, .17): put(fx, S("kenapa") - .1 + k * .62 + o, thud(.18, 90), .7)
put(fx, E("emang"), osc(np.linspace(180, 900, int(.8 * SR)), .8, "saw") * np.linspace(0, 1, int(.8 * SR)) ** 2 * env(int(.8 * SR), .01, .02), .05)
put(fx, S("mama") - .02, thud(.4, 400), .6); c = sum(osc(hz(m), .9, "saw") for m in (59, 62, 65, 68)); put(fx, S("mama"), filt(c, 2500, "low") * np.exp(-tt(.9) * 4), .07)
for k in range(9): put(fx, S("mama") + .95 + k * .13, thud(.09, 500), .3)                        # kaki panik
put(fx, S("mama") + 1.75, filt(noise(.05), [600, 3500], "band") * np.exp(-tt(.05) * 70), .7)     # HP jatuh
KUE, SEP, HUJ, KIL = E("utuh") + .2, E("nahan") + .25, S("itu") - .12, E("kamu") + .35
for t in (KUE, SEP, HUJ): put(fx, t, whoosh(.8, 400, 5000), .35); put(fx, t + .3, bell(hz(79)), .07); put(fx, t + .42, bell(hz(83)), .06)
put(fx, S("kue2") + .2, osc(np.linspace(700, 420, int(.7 * SR)), .7) * env(int(.7 * SR), .05, .1), .06); put(fx, S("nahan") - .1, thud(.2, 200), .5)
for k in np.arange(SEP + .7, E("faw2"), .11): put(fx, k, filt(noise(.015), 3000, "high") * np.exp(-tt(.015) * 350), .07)
d = E("berhenti") + .55 - HUJ; r = filt(noise(d), [700, 7500], "band"); put(fx, HUJ, r * env(len(r), .3, .4), .055)
for t in (KIL - .15, E("berdiri") + .15): put(fx, t, whoosh(.7, 500, 6000), .45); put(fx, t + .15, bell(hz(84), 1.5), .08)
d = E("berdiri") + .3 - KIL                                                                     # burung di sekolah
for k in np.arange(KIL + .3, KIL + d - .4, .9): put(fx, k + rng.random() * .3, osc(np.linspace(3300, 4300, int(.09 * SR)), .09) * env(int(.09 * SR), .005, .03), .05)
for k in range(3): put(fx, E("kuning") + .55 + k * .5, sum(osc(f * (1 + .02 * np.sin(2 * np.pi * 20 * tt(.09))), .09) for f in (4100, 4600)) * env(int(.09 * SR), .005, .03), .035)  # jangkrik
for k in (0, .11): put(fx, E("mateng") + .08 + k, thud(.12, 300), .5)
put(fx, E("mateng") + .32, filt(noise(.5), 5000, "high") * np.exp(-tt(.5) * 9), .18)            # ba dum tss
for k in range(4): put(fx, S("depan") + .15 + k * .15, thud(.07, 600), .35)
for a in ("satu", "dua", "ti"): put(fx, S(a), pluck(hz(88), .12, 25, "sine"), .14)
J0 = E("ti") + .12; put(fx, J0 - .02, shutter(), .9)
for i in range(1, 12): put(fx, S("resmi") + (i - 1) * .15, pluck(hz(72 + i), .12, 28, "sine"), .2)
B = W("belas", 4); put(fx, B, boom(2.2), .75); c = sum(osc(hz(m), 1.8, "saw") for m in (47, 53, 59, 62)); put(fx, B, filt(c, 1100, "low") * env(int(1.8 * SR), .01, 1.2), .07)

# ── musik ───────────────────────────────────────────────────────────────────
def kocak(t0, t1, bpm=112, g=.16, up=0):   # petik jenaka
    b = 60 / bpm; pr = [(48, (60, 64, 67)), (45, (57, 60, 64)), (50, (57, 62, 65)), (43, (55, 59, 65))]
    mel = [72, None, 76, 74, None, 72, 69, None, 72, None, 74, 77, None, 74, 71, None]; t, i = t0, 0
    while t < t1 - .05:
        root, ch = pr[(i // 8) % 4]
        if i % 4 == 0: put(mus, t, pluck(hz(root + up), .35, 8), g * 1.2)
        if i % 4 == 2: [put(mus, t, pluck(hz(m + up), .14, 22), g * .4) for m in ch]
        m = mel[i % 16]
        if m: put(mus, t, pluck(hz(m + 12 + up), .2, 14, "sine"), g * .5)
        t += b / 2; i += 1
def hangat(t0, t1, bpm=84, g=.13):          # kotak musik + pad lembut
    b = 60 / bpm; pr = [(48, (60, 64, 67, 71)), (43, (59, 62, 67, 74)), (45, (60, 64, 69, 72)), (41, (57, 60, 65, 72))]; t, i = t0, 0
    while t < t1 - .05:
        root, ch = pr[(i // 8) % 4]
        if i % 8 == 0:
            d = min(4 * b + .4, t1 - t + .3); p = sum(osc(hz(m), d, "tri") + osc(hz(m) * 1.004, d, "tri") for m in (root, *ch[:3])); put(mus, t, filt(p, 900, "low") * env(len(p), min(.5, d / 3), min(.6, d / 3)), g * .22)
        put(mus, t, bell(hz(ch[[0, 2, 1, 3, 2, 1, 3, 2][i % 8]] + 12), .9), g * .5); t += b / 2; i += 1
def tegang(t0, t1, g=.12):
    d = t1 - t0; x = filt(osc(55, d, "saw") * .6 + osc(82.9, d) + osc(58.3, d) * .4, 420, "low"); put(mus, t0, x * env(len(x), .4, .3), g)
    for k in np.arange(t0, t1 - .1, .5): put(mus, k, pluck(hz(45), .2, 16), g * .7)
kocak(0, W("g3", 6)); kocak(S("siapa") - .2, E("kenal") + .05); tegang(S("tiga") - .1, E("arwah") + .15)
kocak(E("mama") + .15, S("bentar") - .3, 126); hangat(KUE, S("jadi") - .4); kocak(S("jadi") - .1, S("iya") - .3, 104, .13); hangat(S("iya") - .2, S("pisang2") - .2)
kocak(E("mateng") + .45, J0, 126, .17); kocak(J0 + .9, B, 126, .17)
# musik turun saat ada dialog; rata-rata ±20 dB di bawah suara, ±13 dB saat jeda
lv = np.sqrt(np.maximum(filt(mus ** 2, 1.5, "low"), 1e-12)); mus = mus * np.minimum(1.6, 10 ** (-33 / 20) / np.maximum(lv, 10 ** (-60 / 20)) * (lv > 10 ** (-58 / 20)))
duck = np.ones(N)
for l in J["lines"]: duck[int((l["s"] - .08) * SR):int((l["e"] + .05) * SR)] = 10 ** (-7 / 20)
mus *= filt(duck, 4, "low", 1)
fx = np.tanh(fx * 1.1) * .62
fd = np.ones(N)
for l in J["lines"]:  # efek ikut mengalah saat ada kata, supaya dialog tetap jelas
    if l["words"]: fd[int((l["s"] - .02) * SR):int(l["e"] * SR)] = .42
fx *= filt(fd, 12, "low", 1)
x = fx + mus; print("puncak", abs(x).max(), "musik dB", 20 * np.log10(mus.std()))
sf.write("public/audio/sfx.wav", np.stack([x, x], 1).astype(np.float32) * .7071, SR)
