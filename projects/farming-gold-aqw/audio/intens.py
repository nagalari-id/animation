"""Lapisan "intens": drum perang, ketukan cepat, bas pendek, nada naik, dan dentuman, tanpa melodi supaya tidak bertabrakan dengan lagunya.
Dikunci ke ketukan lagu user (audio/in/lagu.json dari ukur_lagu.py) dan naik turun mengikuti ALUR di acara.py.
Isinya sengaja di bawah 200 Hz dan di atas 6 kHz supaya wilayah suara VO tetap kosong."""
import numpy as np
from scipy import signal
from dsp import SR, ns, fades, hp, lp, bp, pan, place, make_ir, convolve_st, rng
import instruments as I

def _t(d): return np.arange(ns(d)) / SR
def taiko(r, v=1.0, f=62):
    t = _t(.6); y = np.sin(2 * np.pi * np.cumsum(f + 75 * np.exp(-t / .018)) / SR) * np.exp(-t / .17); y += .35 * np.sin(2 * np.pi * np.cumsum(2.3 * f + 90 * np.exp(-t / .012)) / SR) * np.exp(-t / .06)
    n = r.standard_normal(len(t)); return fades(v * (y + .10 * bp(n, 5500, 9500) * np.exp(-t / .012) + .16 * lp(n, 220) * np.exp(-t / .05)), .0005, .05)
def tik(r, v=1.0, d=.022): t = _t(.09); return fades(v * hp(r.standard_normal(len(t)), 8000, 3) * np.exp(-t / d), .0003, .02)
def bas(f, E8, v=1.0):
    t = _t(E8 * .92); y = signal.sawtooth(2 * np.pi * f * t) + signal.sawtooth(2 * np.pi * f * 1.006 * t + 1.3); return fades(v * .5 * np.tanh(1.6 * lp(y, 230, 3)) * np.exp(-t / .11), .003, .03)
def braam(r, f=34.65, d=2.2):
    t = _t(d); e = np.minimum(1, t / .03) * np.exp(-t / (d * .42)); y = sum(signal.sawtooth(2 * np.pi * f * k * (1 + dt) * t + p) / k ** .5 for k in (1, 2, 3) for dt, p in ((-.004, 0), (.004, 2.1)))
    y = np.tanh(.5 * lp(y, 420 , 2)) * e; s = np.sin(2 * np.pi * np.cumsum(30 + 65 * np.exp(-t / .16)) / SR) * np.exp(-t / .55); return fades(.55 * y + .9 * s, .002, .2)
def naikan(r, d, E8):
    t = _t(d); u = t / d; n = r.standard_normal(len(t)); a = u ** 2.4; y = hp(n, 6000, 3) * a * (.55 + .45 * np.sign(np.sin(2 * np.pi * t / (E8 / 2))) * (u > .5)); y += .5 * np.sin(2 * np.pi * np.cumsum(70 + 90 * u ** 2) / SR) * a; return fades(.6 * y, .01, .012)

def lapisan(N, lagu, cerita, pola, benih=77):
    r = rng(benih); o = np.zeros((2, N)); dur = N / SR; ALUR, E8, FASE, AKSEN = cerita.ALUR, pola["e8"], pola["fase"], pola["aksen"]; T = [a[0] for a in ALUR]
    def put(x, t, p, g):
        if 0 <= t < dur - .02 and g > .01: place(o, pan(x, p), t, g)
    # nada bas mengikuti nada rendah terkuat di lagu tiap 8 ketukan 1/8
    f_, tt, Z = signal.stft(lagu.mean(0), SR, nperseg=16384, noverlap=12288); q = (f_ > 52) & (f_ < 230); nada = np.round(12 * np.log2(f_[q] / 440) + 69).astype(int); A = np.abs(Z[q])
    kar = {k: np.array([A[(nada % 12) == k].sum(0)]).sum(0) for k in pola["tangga"]}   # hanya nada di tangga nada lagunya
    TK = [taiko(r, 1, f) for f in (58, 62, 60)]; KC = [taiko(r, .8, 105), taiko(r, .8, 118)]; HT = [tik(r) for _ in range(5)]; BS = {}
    n = int((dur - FASE) / E8)
    for i in range(n):
        t = FASE + i * E8; k = i % 16; s = ALUR[max(0, int(np.searchsorted(T, t + .03, side="right")) - 1)]; d, h, b = s[1:]
        if k in AKSEN: put(TK[i % 3], t, 0, d * (1.0 if k in (0, 6, 12) else .8))
        elif d >= .6 and k in (5, 8, 11, 13, 15): put(KC[i % 2], t, .35 if i % 2 else -.35, d * .4)
        if d >= .85 and k in (14, 15): put(KC[(i + 1) % 2], t + E8 / 2, -.3, d * .4)
        for j in (0, 1): put(HT[r.integers(5)], t + j * E8 / 2, .4 if j else -.25, h * ((.5 if k in AKSEN else .3) if j == 0 else .17))
        a = int(np.searchsorted(tt, FASE + (i // 8) * 8 * E8)); c = max(kar, key=lambda z: kar[z][a:a + max(2, int(8 * E8 * SR / 4096))].sum()); m = 36 + c if c < 9 else 24 + c
        if m not in BS: BS[m] = bas(I.m2f(m), E8)
        put(BS[m], t, 0, b * (.5 if k in AKSEN else .27))
    for t, g in cerita.PUNCAK: put(braam(r), t, 0, g); put(hp(I.cymbal(.8, r, 2.4), 5000), t, .1, .55 * g); put(taiko(r, 1.2, 50), t, 0, g)
    for a, b in cerita.NAIK: put(naikan(r, b - a - .03, E8), a, 0, .28)
    return hp(o + .16 * convolve_st(o.mean(0), make_ir(1.1, 5, pre=.012, hf=1.6))[:, :N], 30, 2)
def tahan(N, jeda, dB=-7.0):
    """gain untuk lagu: menahan napas di JEDA (acara.py)"""
    g = np.zeros(N)
    for a, b in jeda: g[ns(a):ns(b)] = 1
    w = ns(.05); c = np.cumsum(np.concatenate([np.zeros(1), np.pad(g, (w, 0))])); g = (c[w:] - c[:-w])[:N] / w; return 10 ** (dB * g / 20)
