"""Menyamakan keras suara VO supaya tidak kadang kecil kadang besar:  python scripts/ratakan.py voice/voice.wav voice/voice_rata.wav
VO dari AI sering bernapas: ada kalimat 7 dB lebih pelan, dan akhir kalimat jatuh sampai 10 dB. Satu gain tetap tidak menolong.
1) tiap FRASA (potongan di antara jeda) dibawa ke keras yang sama  2) tiap SUKU yang masih jatuh/meloncat ditarik ke tengah (sekitar 75%), naik turun halus
3) kompresor lembut + penahan puncak. Jeda, tawa kecil, dan napas tidak ikut diangkat melebihi frasa di dekatnya. Waktunya tidak bergeser satu sampel pun."""
import os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.ndimage import gaussian_filter1d, maximum_filter1d, minimum_filter1d
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cek_rata import SR, baca, bobot, keras, kalimat
SASARAN, H = -18.0, SR // 200   # H = langkah 5 ms
def tingkat(x, ms):  # daya berbobot telinga, dirata-rata halus, per 5 ms
    p = bobot(x) ** 2; n = len(p) // H; p = p[:n * H].reshape(-1, H).mean(1); return p, gaussian_filter1d(p, ms / 5)
def frasa(W, jeda=0.16):
    F = [[W[0]]]
    for a, b in zip(W, W[1:]):
        if b["s"] - a["e"] > jeda or a["w"][-1] in ".!?,": F.append([])
        F[-1].append(b)
    return [(f[0]["s"], f[-1]["e"]) for f in F]
def ratakan(x):
    W, _ = kalimat(); n = len(x) // H; tt = np.arange(n) * H / SR
    # 1. gain per frasa, garis lurus di antara frasa (jadi di dalam jeda gain berpindah tanpa terdengar)
    for _ in range(2):
        p = bobot(x) ** 2; T, G = [], []
        for a, b in frasa(W):
            k = keras(p, a, b)
            if np.isfinite(k): T += [a, b]; G += [np.clip(SASARAN - k, -12, 14)] * 2
        o = np.argsort(T, kind="stable"); g = gaussian_filter1d(np.interp(tt, np.array(T)[o], np.array(G)[o]), 5); x = x * 10 ** (np.interp(np.arange(len(x)) / SR, tt, g) / 20)
    # 2. per suku kata: selisih dari sasaran ditarik sekitar 75%, hanya di bagian yang memang berbunyi
    for kuat, ms in ((0.65, 70), (0.3, 40)):
        p, h = tingkat(x, ms); L = 10 * np.log10(h + 1e-12); bunyi = L > SASARAN - 19; d = np.where(bunyi, np.clip(SASARAN - L, -8, 11) * kuat, np.nan); i = np.where(bunyi)[0]; d = np.interp(np.arange(n), i, d[i]); jauh = np.abs(np.arange(n) - i[np.clip(np.searchsorted(i, np.arange(n)), 0, len(i) - 1)])
        d = np.where(bunyi, d, np.minimum(d, 0)); d = gaussian_filter1d(d, ms / 5 * 0.8); x = x * 10 ** (np.interp(np.arange(len(x)) / SR, tt, d) / 20)
    # 3. kompresor lembut 2,5:1 (serang 4 ms, lepas 90 ms) lalu penahan puncak
    e = np.sqrt(tingkat(x, 8)[1]); E = 20 * np.log10(e + 1e-9); r = np.minimum(0, (SASARAN + 3 - E) * 0.6); y = np.empty_like(r); z = 0.0; a1, a2 = np.exp(-5 / 4), np.exp(-5 / 90)
    for i, v in enumerate(r): z = v + (z - v) * (a1 if v < z else a2); y[i] = z
    x = x * 10 ** (np.interp(np.arange(len(x)) / SR, tt, y) / 20); k = keras(bobot(x) ** 2, 0, len(x) / SR); x = x * 10 ** ((-16.5 - k) / 20)
    P = 10 ** (-1.6 / 20); w = int(0.004 * SR); m = np.minimum(1, P / np.maximum(maximum_filter1d(np.abs(signal.resample_poly(x, 2, 1)).reshape(-1, 2).max(1), 2 * w + 1), 1e-9)); m = gaussian_filter1d(minimum_filter1d(m, w), w / 3); return np.clip(x * m, -P, P)
if __name__ == "__main__":
    a, b = sys.argv[1:3]; x = baca(a); y = ratakan(x.copy()); assert len(y) == len(x)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", b], input=y.astype(np.float32).tobytes(), check=True); print(b, f"{len(y)/SR:.2f} s, puncak {20*np.log10(np.abs(y).max()):.1f} dB")
