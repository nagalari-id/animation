"""Mencari frame rusak: satu frame yang beda dari tetangganya padahal tetangganya mirip, frame hitam, beku panjang, dan sambungan potongan 90 frame."""
import json, subprocess, sys
import numpy as np
W, H = 90, 160
r = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
f = np.frombuffer(r, np.uint8).reshape(-1, H, W, 3).astype(np.float32) / 255; n = len(f); d1 = np.r_[0, np.abs(np.diff(f, axis=0)).mean((1, 2, 3))]; d2 = np.r_[0, np.abs(f[2:] - f[:-2]).mean((1, 2, 3)), 0]
kilat = [(i, round(float(min(d1[i], d1[i + 1])), 3), round(float(d2[i]), 3)) for i in range(1, n - 1) if min(d1[i], d1[i + 1]) > 0.035 and d2[i] < 0.45 * min(d1[i], d1[i + 1])]
c = json.load(open(sys.argv[2])); cuts = set(c["cuts"]) | {int(k) for k in c["xfade"]}
lompat = [(i, round(float(d1[i]), 3)) for i in range(2, n - 1) if d1[i] > 0.05 and d1[i] > 3 * max(d1[i - 1], d1[i + 1], 0.004) and i not in cuts]
beku, k = [], 0
for i in range(1, n):
    k = k + 1 if d1[i] < 1e-4 else 0
    if k == 10: beku.append(i - 9)
print("frame", n, "| kedip 1 frame:", kilat, "| lompatan tak terencana:", lompat, "| hitam:", [i for i in range(n) if f[i].mean() < 0.04], "| beku:", beku)
print("sambungan 90 frame:", [(i, round(float(d1[i] / max(np.median(d1[max(1, i - 4):i + 5]), 1e-3)), 1)) for i in range(90, n, 90) if d1[i] > 2.5 * max(np.median(d1[max(1, i - 4):i + 5]), 2e-3)])
