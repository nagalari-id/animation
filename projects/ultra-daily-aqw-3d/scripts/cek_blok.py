"""Mencari kerusakan sebagian layar: blok gambar yang beda di satu frame saja padahal frame sebelum dan sesudahnya sama.  python -I scripts/cek_blok.py film.mp4"""
import subprocess, sys
import numpy as np
W, H, B = 90, 160, 10
r = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
f = np.frombuffer(r, np.uint8).reshape(-1, H, W, 3).astype(np.float32) / 255
blok = lambda d: np.abs(d).mean(3).reshape(len(d), H // B, B, W // B, B).mean((2, 4))
a, b = blok(f[1:-1] - f[:-2]), blok(f[1:-1] - f[2:]); c = blok(f[2:] - f[:-2])
rusak = (np.minimum(a, b) > 0.12) & (c < 0.3 * np.minimum(a, b))
n = rusak.sum((1, 2)); print("frame dengan >= 6 blok berkedip:", [(int(i) + 1, int(n[i])) for i in np.where(n >= 6)[0]])
