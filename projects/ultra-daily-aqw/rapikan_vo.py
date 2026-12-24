"""Rapatkan jeda VO (maks 0.36 dtk) lalu percepat 7%: input/asli_vo.wav -> input/vo.wav"""
import re, subprocess, numpy as np
A, MAX, TEMPO = "input/asli_vo.wav", .36, 1.07
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", A, "-af", "silencedetect=noise=-36dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", r)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r)]
sr = 24000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", A, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).copy()
BUANG = (99.45, 101.55)                 # tag "pause / excited" yang ikut terbaca
out, p, n = [], 0, int(.012 * sr)
potong = [(a + MAX * .55, b - MAX * .45) for a, b in zip(st, en) if b - a > MAX and not (b > BUANG[0] and a < BUANG[1])]
potong = sorted(potong + [BUANG])
for a, b in potong:
        cut0, cut1 = int(a * sr), int(b * sr)
        seg = x[p:cut0].copy(); seg[-n:] *= np.linspace(1, 0, n); out.append(seg)
        x[cut1:cut1 + n] *= np.linspace(0, 1, n); p = cut1
out.append(x[p:]); y = np.concatenate(out)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={TEMPO}", "-ar", "48000", "input/vo.wav"], input=y.tobytes(), check=True)
