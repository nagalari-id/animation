"""Musik orisinal + efek suara, disusun dari waktu frasa di lines.json.
Naskah versi 2: python3 tools/sfx2.py  ->  public/audio/sfx2.wav (stereo, dipakai render-final --sfx)
Efek: rekaman asli CC0 di tools/sfx/ lewat pustaka tools/sfxlib.py; musik dan dengung tegang hasil sintesis."""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import SR, Mix, clip, db, filt, limit, reverb
J = json.load(open("src/films/kesebelas2/lines.json")); DUR = J["duration"]
L = {l["id"]: l for l in J["lines"]}
S = lambda i: L[i]["s"]; E = lambda i: L[i]["e"]; W = lambda i, k: L[i]["words"][k]["s"]
m = Mix(DUR); N = m.N; mus = np.zeros(N); hz = lambda n: 440 * 2 ** ((n - 69) / 12)
KUE, SEP, HUJ, KIL, J0 = E("utuh") + .2, E("nahan") + .25, S("itu") - .12, E("kamu") + .4, E("ti") + .12
B = W("belas", 2); PDM, PUL = E("patung"), E("pas") + .3
F1, F2, MKN, PTG, FTO, NNY = S("tiap") - .06, W("tiap", 2) - .02, W("tiga", 3) - .06, S("patungan") - .08, S("foto") - .08, S("nanya") - .14

# ── alat sintesis (musik & dengung) ─────────────────────────────────────────
def put(buf, t, x, g=1.0):
    i = int(t * SR); a = max(0, -i); i = max(0, i); j = min(N, i + len(x) - a)
    if i < N: buf[i:j] += x[a:a + j - i] * g
def env(n, a=.005, r=.1):
    e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] *= np.linspace(0, 1, na)[:n]; e[-nr:] *= np.linspace(1, 0, nr)[-n:]; return e
def tt(d): return np.arange(int(d * SR)) / SR
def osc(f, d, sh="sine"):
    p = 2 * np.pi * (np.cumsum(f) / SR if np.ndim(f) else f * tt(d))
    return np.sin(p) if sh == "sine" else 2 / np.pi * np.arcsin(np.sin(p)) if sh == "tri" else 2 * ((p / 2 / np.pi) % 1) - 1
def pluck(f, d=.25, dec=12, sh="tri"): return osc(f, d, sh) * np.exp(-tt(d) * dec) * env(int(d * SR), .003, .02)
def bell(f, d=1.2): t = tt(d); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 4), (2, .4, 6), (3.01, .2, 9)]) * env(len(t), .002, .1)
def seram(d, notes=(47, 53, 59), lp=1100):
    """Akor gesek menyeramkan dengan getar pelan."""
    t = tt(d); x = sum(osc(hz(n) * (1 + .004 * np.sin(2 * np.pi * (4.6 + q * .4) * t + q)), d, "saw") for q, n in enumerate(notes))
    return filt(x, lp, "low") * env(len(x), .02, d * .7)

# ── suasana tiap lokasi ─────────────────────────────────────────────────────
for a, b in ((0, S("tapi0") - .08), (F1, F2), (FTO, NNY), (S("g3") - .05, S("siapa") - .2), (S("oke") - .35, S("jadi2") - .15), (S("belas") - .05, DUR)):  # halaman sekolah
    m.bed("bed-burung", a, b, -43, fi=.05, fo=.05); m.bed("bed-sekolah", a, b, -40, fi=.05, fo=.05, lp=5000)
m.bed("bed-burung", KIL, PUL, -39); m.bed("bed-sekolah", KIL, PUL, -34, lp=5500, at=4)  # kilas balik: jam masuk sekolah
for a, b in ((S("fix") - .25, PDM + .4), (S("lari") - .1, S("utuh")), (E("faw2") + .25, HUJ), (E("payung") + .6, KIL), (PUL, S("oke") - .35)):
    m.bed("bed-jangkrik", a, b, -47, fi=.3, fo=.3)                                              # markas malam: jangkrik jauh di luar jendela
m.bed("bed-hujan", S("hujan") - .12, S("gasp") - .1, -37, lp=3200, at=2)                      # foto hujan: teredam, seperti dari HP
m.bed("bed-hujan", HUJ, S("ternyata") - .3, -42, fi=.3, fo=.3, lp=2500); m.bed("bed-hujan-payung", HUJ, E("payung") + .6, -34, fi=.4, fo=.35); m.bed("bed-hujan", S("ternyata") - .3, E("payung") + .6, -33, fi=.5, fo=.4)   # di bawah payung hujannya terdengar jauh
m.bed("bed-burung", SEP, E("faw2") + .25, -39); m.bed("bed-roda", SEP + .45, E("faw2") + .25, -31, fi=.2)
m.bed("hore", KUE + .1, S("kue1") + 1.0, -33, fi=.3, fo=.8)

# ── adegan 1: menghitung ────────────────────────────────────────────────────
SKALA = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17]
def hitung(t, i, lv=-22):
    p = -.55 + .11 * i
    m.put(f"pop{i % 4 + 1}", t, lv, p, "luar", SKALA[i - 1] * .5); m.put("glock", t, lv - 5, p, "mimpi", SKALA[i - 1] + 12, send=.25)
for i in range(1, 11): hitung(.02 + i * .14, i)
m.put("desir4", S("g3") - .25, -26, -.3, "luar")
m.put("dentum2", W("g3", 3), -15, 0, "gelap"); m.put("tom1", W("g3", 3), -19, 0, "gelap"); m.put(seram(1.5), W("g3", 3), -31, 0, "gelap", wide=.6, name="akor seram")
for t in (F1, F2, FTO): m.put("jepret2", t - .03, -20, .05, "ruang")                                                        # foto-foto lain
m.put("piring-goyang", MKN + .15, -27, .2, semi=3); m.put("piring", MKN + .75, -30, -.3); m.put("stik", MKN + .5, -31, .1)     # makan bareng
for k, (d, lv) in enumerate(((.42, -21), (.53, -26), (.62, -30))): m.put("glock", PTG + .08 + d, lv, .15, "ruang", semi=19 + 3 * k, send=.2)   # koin patungan
# ── adegan 2: saling tuduh ──────────────────────────────────────────────────
m.put("desir3", S("siapa") - .3, -29, .2)
for a, p, k in (("lah", -.45, 1), ("z2", .45, 2), ("salah", .1, 3)): m.put(f"sabet{k % 2 + 1}", S(a) - .1, -24, p); m.put(f"kain{k}", S(a) - .06, -29, p)
m.put("kain2", S("z1") - .16, -27, .45); m.put("langkah-kayu2", S("z1") - .1, -27, .5)
m.put("dentum3", S("tunggu") - .03, -27, 0)
for i in range(3): m.put(f"tik{i + 1}", E("kenal") + .12 + i * .42, -27 + i * 1.5, .55 * (-1) ** i, "ruang", send=.5)      # hening: jam dinding
for k, d in ((1, 0), (2, .24)): m.put(f"jangkrik{k}", E("kenal") + 1.12 + d, -31, .65, "luar")
m.put("kain1", S("tiga") - .1, -31, -.2)
# ── adegan 3: periksa foto ──────────────────────────────────────────────────
for q, a in enumerate(("cek", "zoom", "utuh")): m.put(f"pop{q + 1}", S(a) - .1, -30, .1, semi=5)                       # ketuk layar
for a in ("ultah", "hujan", "sepeda"): m.put("jepret2", S(a) - .15, -25, .05, "ruang"); m.put("desir2", S(a) - .2, -27, -.3, "ruang", semi=3)
for q, a in enumerate(("ada1", "ada2", "senyum", "belakang")):                                                                           # ZOOM 8x ke wajah gelap
    for k in range(4): m.put(f"tik{k + 1}", S(a) - .2 + k * .045, -29, .1, semi=4 + k)
    m.put("desir5", S(a) - .3, -23, 0, "gelap", semi=-5); m.put("dentum1", S(a) - .05, -16 + q, 0, "gelap"); m.put(seram(1.5, (47 + q, 53 + q, 59 + q)), S(a) - .05, -34 + q, 0, "gelap", wide=.6, name="akor seram")
m.put("guntur", S("ada2") - .35, -25, -.4, "gelap", send=.3)
m.put("dentum2", S("lagi"), -17, 0, "gelap"); m.put("kain2", S("kaget1") - .06, -29, -.1); m.put("kain2", S("ada3") - .1, -27, .1)
m.put("kain3", S("gasp") - .1, -31, .1)
# ── adegan 4: lampu padam ───────────────────────────────────────────────────
m.put("kain1", S("arwah") - .1, -26, -.1); m.put("langkah-kayu1", S("arwah") - .05, -26, -.35); m.put("jatuh2", S("arwah") + .08, -30, -.1)
for k, (n, lv) in enumerate((("listrik1", -23), ("listrik2", -26), ("listrik1", -22), ("listrik3", -21))): m.put(n, PDM + .15 + k / 14, lv, .5 - k * .1, "ruang", semi=(k % 2) * 3)
m.put("saklar", PDM + .43, -19, 0, "gelap"); m.put("dentum3", PDM + .45, -19, 0, "gelap", semi=-5)
d = S("kaget") - PDM - .5; dr = filt(osc(49, d, "saw") * .5 + osc(73.9, d) + osc(52, d) * .5 + osc(98.4 + 1.5 * np.sin(tt(d) * 2), d) * .35, 420, "low")
m.put(dr * env(len(dr), .5, .06) * np.linspace(.6, 1, len(dr)), PDM + .5, -33, 0, "gelap", wide=.8, name="dengung")
r = clip("simbal")[:int(1.0 * SR)]; m.put(r, S("zek") - 1.55, -28, .5, "gelap", rev=True, name="simbal terbalik")               # wajah menyala
m.put("kain3", S("dehem") - .12, -30, .2); m.put("glock", S("zek") - .62, -28, .55, "gelap", semi=1); m.put("glock", S("zek") - .4, -30, .6, "gelap", semi=7)
t, gap = S("zek") - .1, .8
while t < S("kaget") - .35:                                                                                                 # detak jantung makin cepat
    lv = -21 + 5 * (t - S("zek")) / 4; m.put("dentum1", t, lv, 0, "ruang", semi=5); m.put("dentum1", t + .17, lv - 3, 0, "ruang", semi=3); t += gap; gap = max(.42, gap * .9)
r = clip("simbal")[:int(.85 * SR)]; m.put(r, S("kaget") - .87, -23, 0, "gelap", rev=True, name="simbal terbalik")
m.put("simbal-redam", S("kaget") - .02, -21, 0, "ruang", wide=.5); m.put("snare", S("kaget") - .02, -17, 0); m.put("dentum2", S("kaget") - .02, -16, 0, "ruang")
m.put(seram(.9, (59, 62, 65, 68), 3000), S("kaget"), -23, 0, "ruang", wide=.6, name="akor kaget")
m.put("jatuh1", S("kaget") + .12, -19, -.2); m.put("kain2", S("kaget") + .05, -21, .2)
for k in range(11): m.put(f"lari-kayu{k % 5 + 1}", S("kaget") + .42 + k * .125, -22 - (k > 7) * 2, -.35 + .12 * (k % 3))
m.put("desir4", S("kaget") + .5, -26, .6); m.put("hp-jatuh", S("kaget") + 1.80, -18, .65)
for k in range(2): m.put(f"langkah-kayu{k + 1}", E("lari") + .1 + k * .3, -37, -.5)
m.put("kain3", S("engah") + .15, -30, .4)
for k in range(2): m.put(f"langkah-kayu{k + 3}", S("zoom") - .55 + k * .3, -28, .4)
m.put("desir1", S("zoom") - .5, -29, .2)
# ── adegan 5: foto utuh jadi hidup ──────────────────────────────────────────
for q, t in enumerate((KUE, SEP, HUJ)):
    m.put("desir-besar", t - .15, -23, 0, "mimpi", wide=.7, semi=q); m.put("chimes", t + .02, -29, .25 - .25 * q, "mimpi", wide=.5)
m.put("piring-goyang", S("kue2") - .05, -24, .4); m.put("piring-goyang", S("jatuh") - .05, -21, .45, semi=2)
m.put(osc(np.linspace(760, 430, int(.75 * SR)), .75) * env(int(.75 * SR), .05, .12), S("jatuh") + .1, -29, .4, name="siul meluncur")
m.put("desir2", S("nahan") - .22, -22, .5); m.put("piring", S("nahan") + .02, -19, .4); m.put("dentum3", S("nahan") + .02, -24, .4); m.put("glock", S("nahan") + .3, -27, .4, "mimpi", semi=12)
m.put("bel-sepeda", SEP + .62, -25, -.35, "luar")
k = 0
while SEP + .7 + k * .393 < E("faw2") + .15: m.put(f"langkah-semen{k % 4 + 1}", SEP + .7 + k * .393, -28, .3, "luar"); k += 1
m.put("kain1", S("faw2") + .1, -30, .3)
k = 0
while HUJ + .5 + k * .628 < E("payung") + .4:
    m.put(f"langkah-semen{k % 4 + 1}", HUJ + .5 + k * .628, -29, -.3 + .6 * (k % 2), "luar", semi=-3); m.put(f"tes{k % 2 + 1}", HUJ + .53 + k * .628, -31, -.3 + .6 * (k % 2), "luar"); k += 1
m.put("tawa", S("ketawa") - .02, -25, 0, "luar", wide=.6); m.put("desir2", S("ternyata") - .35, -29, .2, "luar"); m.put("desir-besar", S("payung") - .25, -25, .2, "mimpi", wide=.6); m.put("glock", S("payung") + .1, -28, .2, "mimpi", semi=12)
m.put("guntur", HUJ + 1.7, -30, .5, "luar", semi=-3)
# ── adegan 6: kilas balik ───────────────────────────────────────────────────
m.put("sabet2", S("kamu") - .5, -25, .4); m.put("kain1", S("kamu") - .48, -28, .4)
r = clip("simbal")[:int(.6 * SR)]
for t in (KIL, PUL): m.put(r, t - .62, -26, 0, "mimpi", rev=True, name="simbal terbalik"); m.put("desir-besar", t - .3, -22, 0, "mimpi", wide=.7); m.put("chimes", t, -27, 0, "mimpi", wide=.6)
for k, t in enumerate((KIL + .6, S("hari") - .3, S("manggil") - .1, S("tapi") + .4)): m.put(f"kicau{k + 1}", t, -33, (-.7, .7, -.4, .6)[k], "luar")
m.put("sabet1", S("woi") - .15, -26, -.4, "luar"); m.put("kain3", S("woi") + .1, -29, -.4, "luar")
for k in range(2): m.put("stik", E("duduk") + .3 + k * .17, -27, .35, "luar", semi=-9)                                       # tepuk bangku
m.put("desir1", S("hari") - .2, -29, 0, "luar"); m.put("dentum3", W("tapi", 5), -24, 0, "luar")
# ── adegan 7: salah panggil & Pisang ────────────────────────────────────────
m.put("tom1", S("salah"), -17, 0); m.put("simbal-redam", S("salah"), -25, 0, wide=.4); m.put("dentum3", S("salah"), -19, 0)
m.put("kain2", S("iya") - .2, -30, -.4); m.put("kain1", S("bener") + .3, -30, -.4); m.put("glock", S("bener") - .05, -29, -.3, "mimpi", semi=7)
m.put("sabet1", S("nama") + .08, -30, .4); m.put("glock", S("pisang") - .12, -28, .4, "mimpi", semi=12)
for k in range(3): m.put("jangkrik1", E("kuning") + .45 + k * .5, -25, .5, "luar"); m.put("jangkrik2", E("kuning") + .67 + k * .5, -26, .5, "luar")   # krik, krik
m.put("tom1", E("mateng") + .08, -17, -.25, semi=2); m.put("tom2", E("mateng") + .22, -17, .25, semi=-2); m.put("simbal", E("mateng") + .40, -21, .1, wide=.5); m.put("stik", E("mateng") + .40, -22, 0)   # ba dum tss
m.put("tawa", E("mateng") + .55, -26, 0, "ruang", semi=-3, wide=.6)
# ── adegan 8: foto baru ─────────────────────────────────────────────────────
for k in range(4): m.put(f"langkah-semen{k % 4 + 1}", S("oke") - .2 + k * .24, -28, -.4, "luar")
for k in range(4): m.put(f"lari-kayu{k + 1}", S("depan") + .15 + k * .15, -26, .5 - k * .15, "luar")
for k, a in enumerate(("satu", "dua", "ti")): m.put("pop1", S(a), -24, 0, "luar", semi=k * 2); m.put("glock", S(a), -26, 0, "mimpi", semi=(7, 7, 12)[k] + 12, send=.2)
m.put("flash-isi", J0 - .42, -28, .1, "luar"); m.put("jepret", J0 - .06, -14, 0, "luar"); m.put("dentum3", J0, -24, 0, "luar"); m.put("hore", J0 + .12, -30, 0, "luar", wide=.7)
for i in range(1, 12): hitung(S("resmi0") + (i - 1) * .15, i, -25)
r = clip("simbal")[:int(1.1 * SR)]; m.put(r, B - 1.12, -25, 0, "gelap", rev=True, name="simbal terbalik")                       # orang kedua belas
m.put("dentum2", B, -13, 0, "gelap"); m.put("tom1", B, -17, 0, "gelap"); m.put(seram(2.0, (47, 53, 59, 62), 1300), B, -28, 0, "gelap", wide=.7, name="akor seram")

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
kocak(0, W("g3", 3)); kocak(S("siapa") - .2, E("kenal") + .05); hangat(MKN, NNY); tegang(NNY, PDM + .15)
kocak(S("engah") - .1, S("zoom") - .3, 126); hangat(KUE, S("jadi") - .4); kocak(S("jadi") - .1, S("iya") - .3, 104, .13); hangat(S("iya") - .2, S("pisang2") - .2)
kocak(E("mateng") + .45, J0, 126, .17); kocak(J0 + .9, B, 126, .17)
# musik turun saat ada dialog; rata-rata ±22 dB di bawah suara, ±15 dB saat jeda
lv = np.sqrt(np.maximum(filt(mus ** 2, 1.5, "low"), 1e-12)); mus = mus * np.minimum(1.6, 10 ** (-35 / 20) / np.maximum(lv, 10 ** (-60 / 20)) * (lv > 10 ** (-58 / 20)))
duck = np.ones(N)
for l in J["lines"]: duck[int((l["s"] - .08) * SR):int((l["e"] + .05) * SR)] = 10 ** (-7 / 20)
mus *= filt(duck, 4, "low", 1)

# ── gabung ──────────────────────────────────────────────────────────────────
EFEK, SUASANA = m.fx() * db(-5), m.beds * db(-6)        # Brian: latar jangan sampai mengalahkan suara tokoh
fd, bd = np.ones(N), np.ones(N)
suara, sr = sf.read("public/audio/vo2.wav"); pita = butter(4, [250, 5000], "band", fs=sr, output="sos"); suara = sosfilt(pita, suara)
keras = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
kotor = sosfilt(pita, resample_poly((EFEK + SUASANA).mean(1), sr, SR))
for l in J["lines"]:  # efek & suasana mengalah saat ada suara; kalau masih menutupi dialog (pita bicara), diturunkan lagi
    dasar, target = (-6, 24) if l["words"] else (-3, 14)
    i, j = int(l["s"] * sr), int(l["e"] * sr); kurang = target - (keras(suara[i:j]) - keras(kotor[i:j]) - dasar)
    turun = dasar - float(np.clip(kurang, 0, 14)) if suara[i:j].any() else -3
    a, b = int((l["s"] - .06) * SR), int((l["e"] + .02) * SR); fd[a:b] = db(turun); bd[a:b] = db(turun * .85)
fx = EFEK * filt(fd, 12, "low", 1)[:, None] + SUASANA * filt(bd, 4, "low", 1)[:, None]
fx = fx + reverb(mus * .7071, "ruang", .22)[:N]
# pagar terakhir per 50 ms: dentuman yang jatuh tepat di tengah kata tetap 16 dB di bawah suara; di jeda pun tidak lebih keras dari dialog
h = SR // 20; n = N // h + 1; mono = np.pad(sosfilt(butter(4, [250, 5000], "band", fs=SR, output="sos"), fx.mean(1)), (0, n * h - N)).reshape(n, h)
penuh = np.pad(fx.mean(1), (0, n * h - N)).reshape(n, h); ek, ep = np.sqrt((mono ** 2).mean(1)) + 1e-9, np.sqrt((penuh ** 2).mean(1)) + 1e-9
g = np.minimum(1, db(-26) / ep)
for l in J["lines"]:
    if l["words"]: i, j = int(l["s"] * 20), int(l["e"] * 20) + 1; g[i:j] = np.minimum(g[i:j], db(keras(suara[int(l["s"] * sr):int(l["e"] * sr)]) - 16) / ek[i:j])
g = np.minimum(np.minimum(g, np.append(g[1:], 1)), np.append(1, g[:-1]))                     # turun sedikit lebih dulu, naik belakangan
fx *= np.interp(np.arange(N), (np.arange(n) + .5) * h, g)[:, None]
x = limit(fx, .30); x[-int(.012 * SR):] *= np.linspace(1, 0, int(.012 * SR))[:, None]
sf.write("public/audio/sfx2.wav", x.astype(np.float32), SR)
if "--daftar" in sys.argv:
    for t, n, lv in sorted(m.log): print(f"{t:7.2f}  {lv:6.1f} dB  {n}")
print(len(m.log), "bunyi, puncak", round(float(np.abs(x).max()), 2), "efek dB", round(20 * np.log10(fx.std()), 1), "musik dB", round(20 * np.log10(mus.std() * .7071), 1))
