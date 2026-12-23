"""Penyelaras kata sederhana untuk teks yang sudah diketahui: model bunyi (HMM, satu Gauss per keadaan) dilatih dari rekaman film ini sendiri.
Dipakai build_vo2.py untuk waktu subtitle: Selaras([(tokoh, audio 24 kHz, teks), ...]).awal(tokoh, audio, teks) -> awal tiap kata (detik)."""
import re
import numpy as np
from scipy.fft import dct
SR, H, N = 24000, 240, 600
_m = np.linspace(2595 * np.log10(1 + 80 / 700), 2595 * np.log10(1 + 8000 / 700), 34); _h = 700 * (10 ** (_m / 2595) - 1); _f = np.fft.rfftfreq(1024, 1 / SR)
FB = np.array([np.clip(np.minimum((_f - _h[i]) / (_h[i + 1] - _h[i]), (_h[i + 2] - _f) / (_h[i + 2] - _h[i + 1])), 0, None) for i in range(32)])
def fitur(x):
    x = np.pad(x, (N // 2, N)); n = (len(x) - N) // H
    X = np.stack([x[i * H:i * H + N] for i in range(n)]) * np.hanning(N); P = np.log(abs(np.fft.rfft(X, 1024)) ** 2 @ FB.T + 1e-7)
    c = dct(P, axis=1, norm="ortho")[:, :13]; e = P.mean(1); c[:, 0] = e - np.percentile(e, 95); c[:, 0] = np.maximum(c[:, 0], -9) * 1.5   # koefisien 0: keras relatif
    return c
def bunyi(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    return re.findall(r"ng|ny|[a-z]", w)
class Selaras:
    def __init__(s, data, putaran=14):
        F = {}
        for k, x, _ in data: F.setdefault(k, []).append(fitur(x))
        s.mu = {}
        for k, v in F.items():
            a = np.concatenate(v); a = a[a[:, 0] > -6]; s.mu[k] = (a[:, 1:].mean(0), a[:, 1:].std(0) + 1e-3)
        U = [(s._norm(k, fitur(x)), *s._rantai(t)) for k, x, t in data]; U = [u for u in U if len(u[0]) > len(u[1])]
        ph = sorted({q for _, st, _, _ in U for q in st}); s.id = {p: i for i, p in enumerate(ph)}; D = U[0][0].shape[1]
        rata = []                                              # awal: bagi rata frame yang bersuara
        for O, st, lw, _ in U:
            on = O[:, 0] > -4.5; idx = np.where(on)[0]; a = np.full(len(O), -1); sp = [i for i in range(len(st)) if st[i][0] != "_"]
            for r, i in enumerate(idx): a[i] = sp[min(len(sp) - 1, r * len(sp) // len(idx))]
            a[a < 0] = 0; rata.append(a)
        s._latih(U, rata, D)
        for _ in range(putaran): s._latih(U, [s._viterbi(O, st, lw)[0] for O, st, lw, _ in U], D)
    def _norm(s, k, c):
        m, d = s.mu[k]; c = c.copy(); c[:, 1:] = (c[:, 1:] - m) / d; return np.hstack([c, np.gradient(c, axis=0) * 2])
    def _rantai(s, t):
        st, lewat, awal = ["__"], [], []                       # "__" = hening; hening antar kata boleh dilewati
        for j, w in enumerate(t.split()):
            if j: lewat.append(len(st)); st.append("__")
            awal.append(len(st))
            for p in bunyi(w): st += [p + str(q) for q in range(2 if p in "ptkbdgcj" else 3)]
        return st + ["__"], set(lewat), awal
    def _latih(s, U, A, D):
        n = len(s.id); a0, a1, a2 = np.zeros(n), np.zeros((n, D)), np.zeros((n, D))
        for (O, st, _, _), a in zip(U, A):
            q = np.array([s.id[p] for p in st])[a]; np.add.at(a0, q, 1); np.add.at(a1, q, O); np.add.at(a2, q, O ** 2)
        g = a2.sum(0) / a0.sum() - (a1.sum(0) / a0.sum()) ** 2; c = np.maximum(a0, 1)[:, None]
        s.M = a1 / c; s.V = np.maximum((a2 / c - s.M ** 2) * (a0 / (a0 + 8))[:, None] + g * (8 / (a0 + 8))[:, None], g * .08)
        s.K = -.5 * np.log(s.V).sum(1)
    def _viterbi(s, O, st, lewat):
        q = np.array([s.id[p] for p in st]); K = len(q); T = len(O); M, V = s.M[q], s.V[q]
        L = s.K[q][None] - .5 * (((O[:, None] - M[None]) ** 2) / V[None]).sum(2)
        d = np.full(K, -np.inf); d[0] = L[0, 0]; d[1] = L[0, 1]; B = np.zeros((T, K), np.int8); lo = np.array([k - 1 in lewat for k in range(K)])
        for t in range(1, T):
            a = d; b = np.concatenate([[-np.inf], d[:-1]]); c = np.where(lo, np.concatenate([[-np.inf] * 2, d[:-2]]), -np.inf)
            z = np.stack([a, b, c]); B[t] = z.argmax(0); d = z.max(0) + L[t]
        k = K - 1 if d[K - 1] >= d[K - 2] else K - 2; p = np.zeros(T, int)
        for t in range(T - 1, -1, -1): p[t] = k; k -= int(B[t, k])
        return p, d.max() / T
    def awal(s, k, x, t):
        O = s._norm(k, fitur(x)); st, lw, aw = s._rantai(t); p, n = s._viterbi(O, st, lw)
        return [max(0, int(np.argmax(p >= a)) * H / SR) for a in aw]
