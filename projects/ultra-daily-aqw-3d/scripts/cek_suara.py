"""Cek suara tanpa mendengar: kenyaringan sesaat SFX/musik terhadap VO per 5 detik, dan apakah benturan jatuh di waktunya."""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "audio"))
from dsp import SR, read_wav, momentary, true_peak, integrated
O = os.path.join(os.path.dirname(__file__), "..", "audio", "out")
S = {n: read_wav(os.path.join(O, f"{n}.wav"))[0] for n in ("stem_voice", "stem_music", "stem_sfx", "mix")}
M = {n: np.asarray(momentary(x)) for n, x in S.items()}
hop = 0.01; print("detik   VO(maks)  musik(rata)  sfx(maks)  sfx-VO")
for a in range(0, 163, 5):
    s = slice(int(a / hop), int((a + 5) / hop)); f = lambda n, g: g(M[n][s]); v, m, x = f("stem_voice", np.max), f("stem_music", np.median), f("stem_sfx", np.max); print(f"{a:3d}-{a+5:<3d} {v:8.1f} {m:10.1f} {x:10.1f} {x-v:8.1f}")
e = np.abs(S["stem_sfx"]).max(0); n = int(SR * 0.005); e = e[: len(e) // n * n].reshape(-1, n).max(1)
for t in (8.7, 17.46, 20.04, 39.3, 44.3, 55.72, 56.98, 60.3, 67.2, 73.18, 77.5, 78.82, 84.84, 93.33, 97.5, 103.2, 113.98, 116.66, 118.72, 123.12, 129.5, 130.4, 131.28, 136.72, 137.7, 140.78, 143.55, 157.18, 161.32):
    i = int(t / 0.005); print(f"benturan {t:5.2f}: sebelum {e[i-12:i-2].max():.3f} -> sesudah {e[i:i+14].max():.3f}")
print("puncak mix dBTP", round(float(true_peak(S["mix"])), 2), "LUFS", round(float(integrated(S["mix"])), 2))
