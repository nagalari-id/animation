"""Menyusun lagu yang lebih pendek dari film supaya sambungannya tidak terdengar dan penutup asli lagunya jatuh di akhir film.
  python susun_lagu.py <mulai> <pindah> <ke>      (nomor ketukan 1/8, kelipatan 8; jalankan sesudah ukur_lagu.py)
Lagu dimulai dari ketukan <mulai>; tiap sampai <pindah> ia melompat ke <ke>, bagian yang isinya sama. Lompatan terakhir dilewati kalau sisa lagu pas sampai akhir film."""
import json, os, sys
import numpy as np
from scipy import signal
from dsp import SR, ns, read_wav, write_wav
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "in"); asli = os.path.join(D, "lagu_asli.wav"); W = os.path.join(D, "lagu.wav"); J = os.path.join(D, "lagu.json"); JA = os.path.join(D, "lagu_asli.json")
if not os.path.exists(asli): os.replace(W, asli); os.replace(J, JA)
P = json.load(open(JA)); TOTAL = float(json.load(open(os.path.join(D, "..", "kj.json")))["SHOTS"][-1][2]); mulai, pindah, ke = map(int, sys.argv[1:4])
x = read_wav(asli)[0]; x = x[:, int(np.argmax(np.abs(x).max(0) > 0.01)):]; m = x.mean(0); at = lambda k: P["fase"] + k * P["e8"]
# jarak ulang yang tepat: cocokkan pola pukulan (kenaikan spektrum), bukan gelombangnya, karena bagian yang diulang dimainkan lagi, bukan salinan
def pukulan(t0, t1):
    H = 48; f, _, Z = signal.stft(m[ns(t0):ns(t1)], SR, nperseg=1024, noverlap=1024 - H); Z = np.log1p(300 * np.abs(Z[(f > 40) & (f < 11000)])); o = np.maximum(0, np.diff(Z, axis=1)).sum(0); return o - np.convolve(o, np.ones(400) / 400, "same")
a, w, g = ns(at(pindah)), 5.0, 0.08; u = pukulan(at(pindah) - w, at(pindah) + w); v = pukulan(at(ke) - w - g, at(ke) + w + g); r = np.array([np.corrcoef(u, v[k:k + len(u)])[0, 1] for k in range(len(v) - len(u) + 1)]); i = int(np.argmax(r)); geser = i * 48 / SR - g; L = a - ns(at(ke) + geser)
print(f"kemiripan pola pukulan {r[i]:.2f} (sebarang geseran: {np.median(r):.2f}), jarak ulang {L/SR:.4f} s, geser {geser*1000:.1f} ms")
pre, xf = ns(0.012), ns(0.03); p = ns(at(mulai)) - pre; N = ns(TOTAL) + SR; out = np.zeros((2, 0)); cut = a - ns(0.02); titik = []; akhir = len(m) / SR
while True:
    sisa = N / SR - out.shape[1] / SR
    if (x.shape[1] - p) / SR >= sisa - 2.2: out = np.concatenate([out, x[:, p:]], 1); break   # sisa lagu cukup sampai akhir film: pakai penutup aslinya
    q = x[:, p:cut + xf].copy(); r_ = np.linspace(1, 0, xf); n = cut - p; k = x[:, cut - L:cut - L + xf] * r_[::-1]; q[:, -xf:] = q[:, -xf:] * r_ + k; out = np.concatenate([out, q], 1); titik.append(round(out.shape[1] / SR - xf / SR, 2)); p = cut - L + xf
y = np.zeros((2, max(N, out.shape[1]))); y[:, :out.shape[1]] = out; y[:, :ns(0.006)] *= np.linspace(0, 1, ns(0.006)); write_wav(W, y)
json.dump({**P, "fase": pre / SR}, open(J, "w")); h = np.abs(out.mean(0)); print("sambungan di detik", titik, "| film", TOTAL, "| bunyi terakhir lagu di", round(np.where(h > 0.02)[0][-1] / SR, 2))
