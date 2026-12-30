"""Seberapa rata keras suara VO:  python scripts/cek_rata.py voice/voice.wav [--rinci]
Tiap kalimat dan tiap kata diukur dengan bobot telinga (K) hanya pada bagian yang berbunyi, lalu dibandingkan dengan nilai tengah film."""
import json, os, subprocess, sys
import numpy as np
from scipy import signal
AK = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); SR = 48000
def baca(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def bobot(x):
    x = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    return signal.lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x)
def keras(p, a, b, pagar=-45):
    q = p[int(a * SR):int(b * SR)]; n = SR // 50; q = q[:len(q) // n * n].reshape(-1, n).mean(1)
    if not len(q): return np.nan
    q = q[q > max(q.max() * 10 ** (-20 / 10), 10 ** (pagar / 10))]; return 10 * np.log10(q.mean()) if len(q) else np.nan
def kalimat():
    W = json.load(open(os.path.join(AK, "voice", "words.json"), encoding="utf-8")); F, c = [], []
    for w in W:
        c.append(w)
        if w["w"][-1] in ".!?": F.append(c); c = []
    return W, F + ([c] if c else [])
if __name__ == "__main__":
    p = bobot(baca(sys.argv[1])) ** 2; W, F = kalimat(); K = np.array([keras(p, f[0]["s"], f[-1]["e"]) for f in F]); k = np.array([keras(p, w["s"], w["e"]) for w in W]); md = np.nanmedian(K)
    print(f"kalimat: tengah {md:.1f} dB, sebaran {np.nanstd(K):.2f} dB, paling pelan {np.nanmin(K)-md:+.1f}, paling keras {np.nanmax(K)-md:+.1f}"); print(f"kata   : sebaran {np.nanstd(k):.2f} dB, 5% {np.nanpercentile(k,5)-md:+.1f}, 95% {np.nanpercentile(k,95)-md:+.1f} | loncat antar kalimat {np.nanmean(np.abs(np.diff(K))):.2f} dB, terbesar {np.nanmax(np.abs(np.diff(K))):.1f}")
    if "--rinci" in sys.argv:
        for f, x in zip(F, K): print(f"{f[0]['s']:6.1f} {x-md:+5.1f}  " + " ".join(f"{w['w']}({keras(p, w['s'], w['e'])-md:+.0f})" for w in f))
