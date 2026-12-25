"""Seberapa jelas tiap kata VO di atas musik/SFX (dB), di pita vokal 300-1000 Hz dan konsonan 1-4 kHz. Tanpa mendengar, hanya mengukur."""
import sys, json; sys.path.insert(0, "audio")
from dsp import *; import numpy as np
from scipy import signal
from scipy.ndimage import uniform_filter1d
D = "audio/out/"; g = lambda n: read_wav(D + f"stem_{n}.wav")[0].mean(0); v, m, mi, s, x = map(g, ("voice", "music", "music_i", "sfx", "intens")); W = json.load(open("voice/words.json")); k = ns(.04)
def lev(y, b): z = signal.sosfiltfilt(signal.butter(4, b, "bandpass", fs=SR, output="sos"), y); return uniform_filter1d(z * z, k)
for nama, lain in (("tanpa tambahan", m + s), ("dengan lapisan intens", mi + s + x)):
    print("==", nama)
    for b in ((300, 1000), (1000, 4000)):
        A, B = lev(v, b), lev(lain, b); r = []
        for w in W:
            a, c = ns(w["s"]), max(ns(w["e"]), ns(w["s"]) + 10); r.append(10 * np.log10((A[a:c].mean() + 1e-12) / (B[a:c].mean() + 1e-12)))
        r = np.array(r); j = np.where(r < 10)[0]; print(f"{b}: tengah {np.median(r):.1f} dB, 10% terendah {np.percentile(r, 10):.1f}, kata < 10 dB: {len(j)} dari {len(W)}", [(round(W[i]['s'], 1), W[i]['w'], round(float(r[i]))) for i in j][:14])
M = {n: np.asarray(momentary(np.vstack([y, y]))) for n, y in (("VO", v), ("lagu", mi), ("intens", x), ("sfx", s))}
print("detik    VO   lagu intens  sfx (maks sesaat, LUFS)"); print("\n".join(f"{a:3d}-{a+10:<3d}" + "".join(f"{np.max(M[n][a*100:(a+10)*100]):7.1f}" for n in M) for a in range(0, 160, 10)))
