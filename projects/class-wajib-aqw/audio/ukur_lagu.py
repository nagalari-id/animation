"""Siapkan lagu pilihan user:  python ukur_lagu.py <berkas mp3/wav/m4a>
Mengubahnya ke audio/in/lagu.wav (48 kHz) dan mengukur ketukan, fase, pola aksen, dan tangga nada -> audio/in/lagu.json, dipakai lapisan intens."""
import json, os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.ndimage import uniform_filter1d
from dsp import SR, ns, read_wav
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "in"); os.makedirs(D, exist_ok=True); W = os.path.join(D, "lagu.wav")
if len(sys.argv) > 1 and os.path.abspath(sys.argv[1]) != W: subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", sys.argv[1], "-vn", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", W], check=True)
x = read_wav(W)[0]; x = x[:, int(np.argmax(np.abs(x).max(0) > 0.01)):].mean(0); panjang = len(x) / SR; x = x[:ns(180)]; H = 240
f, _, Z = signal.stft(x, SR, nperseg=1024, noverlap=1024 - H); Z = np.log1p(300 * np.abs(Z[(f >= 30) & (f < 11000)])); o = np.maximum(0, np.diff(Z, axis=1)).sum(0); o = np.maximum(0, o - uniform_filter1d(o, 80)); t = np.arange(len(o)) * H / SR
kuat = lambda B: np.array([abs(np.exp(-2j * np.pi * b / 60 * t) @ o) for b in B]) / o.sum()
B = np.arange(260, 520, 0.1); k = kuat(B); b = B[np.argmax(k)]; B2 = np.arange(b - 0.15, b + 0.15, 0.005); b = float(B2[np.argmax(kuat(B2))]); b = round(b) if abs(b - round(b)) < 0.06 else b   # denyut 1/8 per menit
z = np.exp(-2j * np.pi * b / 60 * t) @ o; e8 = 60 / b; fase = (-np.angle(z) / (2 * np.pi)) % 1 * e8; n = int((t[-1] - fase) / e8) // 16 * 16
g = np.array([o[max(0, int(round((fase + i * e8) * SR / H)) - 3):int(round((fase + i * e8) * SR / H)) + 4].max() for i in range(n)]).reshape(-1, 16).mean(0); aksen = sorted(int(i) for i in np.argsort(-g)[:6])
f, _, Z = signal.stft(x, SR, nperseg=8192, noverlap=4096); q = (f > 55) & (f < 1500); pc = np.round(12 * np.log2(f[q] / 440) + 69).astype(int) % 12; c = np.array([np.abs(Z[q][pc == i]).sum() for i in range(12)]); TG = [0, 2, 4, 5, 7, 9, 11]
r = max(range(12), key=lambda r: sum(c[(r + i) % 12] for i in TG)); tangga = sorted((r + i) % 12 for i in TG); NM = "C C# D D# E F F# G G# A A# B".split()
json.dump(dict(e8=e8, fase=float(fase), aksen=aksen, tangga=tangga), open(os.path.join(D, "lagu.json"), "w"))
print(f"panjang {panjang:.1f} s | denyut 1/8 = {b:g}/menit (sekitar {b/2:g} BPM) | awal ketukan {fase*1000:.0f} ms | aksen {aksen} | nada {[NM[i] for i in tangga]}"); print("kejelasan denyut", round(float(k.max()), 3), "(di bawah 0,1 = ketukannya samar: lapisan intens bisa terasa tidak pas, pakai mix.wav saja)")
