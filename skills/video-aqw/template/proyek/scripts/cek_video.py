"""Pemeriksaan file MP4 jadi:  python scripts/cek_video.py out/<film>.mp4
Mencari frame hitam/beku, kedip satu frame, lompatan yang tidak direncanakan (memakai out/shots.json dari cek_cerita.mjs), blok gambar rusak; lalu ukuran, durasi terhadap VO, dan keras suara."""
import json, os, re, subprocess, sys
import numpy as np
AK = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); F = sys.argv[1]; W, H, B = 90, 160, 10
j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,duration", "-of", "json", F], capture_output=True, check=True).stdout)["streams"]; v = next(s for s in j if s["codec_type"] == "video"); a = next((s for s in j if s["codec_type"] == "audio"), None)
if v["width"] > v["height"]: W, H = H, W
r = subprocess.run(["ffmpeg", "-v", "error", "-i", F, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout; f = np.frombuffer(r, np.uint8).reshape(-1, H, W, 3).astype(np.float32) / 255; n = len(f); buruk = []
d1 = np.r_[0, np.abs(np.diff(f, axis=0)).mean((1, 2, 3))]; d2 = np.r_[0, np.abs(f[2:] - f[:-2]).mean((1, 2, 3)), 0]; c = json.load(open(os.path.join(AK, "out", "shots.json"))) if os.path.exists(os.path.join(AK, "out", "shots.json")) else dict(cuts=[], xfade={}, flash=[]); potong = set(c["cuts"]) | {int(k) for k in c["xfade"]} | {x + i for x in c.get("flash", []) for i in range(6)}
def lapor(nama, L): print(f"{nama}: {L or 'tidak ada'}"); buruk.extend([nama] if L else [])
lapor("kedip satu frame", [i for i in range(1, n - 1) if min(d1[i], d1[i + 1]) > 0.035 and d2[i] < 0.45 * min(d1[i], d1[i + 1])]); lapor("lompatan tak terencana", [i for i in range(2, n - 1) if d1[i] > 0.05 and d1[i] > 3 * max(d1[i - 1], d1[i + 1], 0.004) and i not in potong])
lapor("frame hitam", [i for i in range(n) if f[i].mean() < 0.02]); beku, k = [], 0
for i in range(1, n):
    k = k + 1 if d1[i] < 1e-4 else 0
    if k == 10: beku.append(i - 9)
lapor("gambar beku", beku); blok = lambda d: np.abs(d).mean(3).reshape(len(d), H // B, B, W // B, B).mean((2, 4)); p, q, s = blok(f[1:-1] - f[:-2]), blok(f[1:-1] - f[2:]), blok(f[2:] - f[:-2]); m = np.minimum(p, q); lapor("blok gambar rusak", [int(i) + 1 for i in np.where(((m > 0.12) & (s < 0.3 * m)).sum((1, 2)) >= 6)[0]])
kata = json.load(open(os.path.join(AK, "voice", "words.json"), encoding="utf-8"))[-1]["e"]; print(f"{v['width']}x{v['height']} {v['codec_name']} {v['pix_fmt']} {v['r_frame_rate']} fps | {n} frame = {n/30:.2f} s, kata terakhir selesai {kata:.2f} s | {os.path.getsize(F)/1e6:.1f} MB"); buruk.extend(["film lebih pendek dari VO"] if n / 30 < kata else [])
if a: e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", F, "-map", "0:a", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]); P = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1]); print(f"suara {a['codec_name']} {float(a['duration']):.2f} s | {I} LUFS (target -14 s.d. -15) | puncak {P} dBTP (paling keras -1)"); buruk.extend(["keras suara di luar target"] if not -15.6 < I < -13.4 or P > -1 else [])
else: buruk.append("tidak ada suara"); print("tidak ada suara")
print("HASIL:", "BERSIH" if not buruk else "PERIKSA " + ", ".join(buruk))
