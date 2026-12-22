"""Pilih rekaman terbaik tiap kalimat, ratakan volume, lalu susun: VO lengkap, per tokoh, per kalimat, dan lines.json."""
import json, os, subprocess, sys, re, shutil, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
from naskah import L
SR = 48000; OUT = sys.argv[1]; B = os.environ.get("TTS_DIR", "/home/user/tts")
PICK = dict(g01=5,g02=6,g03=6,m01=5,z01=2,m02=1,y01=1,g04=1,g05=2,y02=2,g06=3,y03=6,g07=6,y04=4,z02=6,z03=3,g08=3,z04=2,z05=2,y05=2,y06=1,g09=1,g10=1,y07=1,g11=1,p01=2,g12=2,g13=5,g14=1,z06=1,g15=1,g16=2,p02=1,m03=2,p03=1,m04=2,g17=2,g18=2)
SLOW = {"y04": .86}                                            # kalimat yang terlalu cepat
TRIM = {"z03": -5, "g08": -5, "y07": -2, "z05": 2, "g12": 1}   # bisikan lebih pelan, teriakan lebih keras
hp = butter(3, 70, "high", fs=SR, output="sos")
for d in ("per-kalimat", "per-tokoh"): shutil.rmtree(f"{OUT}/{d}", ignore_errors=True); os.makedirs(f"{OUT}/{d}")
full, t, lines, per = [], 0, [], {}
for k, (i, ad, who, _, _, txt, gap) in enumerate(L, 1):
    p = f"{B}/out/{i}_{PICK[i]}.wav"
    if i in SLOW: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-af", f"atempo={SLOW[i]}", "/tmp/slow.wav"], check=True); p = "/tmp/slow.wav"
    x, sr = sf.read(p); assert sr == SR; x = sosfiltfilt(hp, x)
    h = 480; r = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); v = np.where(r > r.max() * .035)[0]
    x = x[max(0, v[0] * h - 1440):min(len(x), (v[-1] + 1) * h + 5760)]
    r = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); x = x * 10 ** ((-20 + TRIM.get(i, 0)) / 20) / np.sqrt((r[r > r.max() * .1] ** 2).mean())
    a = abs(x); x = np.where(a > .6, np.sign(x) * (.6 + .3 * np.tanh((a - .6) / .3)), x)
    x[:240] *= np.linspace(0, 1, 240); x[-1920:] *= np.linspace(1, 0, 1920)
    full += [np.zeros(int(gap * SR)), x]; t += int(gap * SR); lines.append({"id": i, "adegan": ad, "tokoh": who, "teks": txt, "s": round(t / SR, 3), "e": round((t + len(x)) / SR, 3)}); t += len(x)
    sf.write(f"{OUT}/per-kalimat/{k:02d}-{who}.wav", x, SR, subtype="PCM_16"); per.setdefault(who, []).extend([x, np.zeros(SR)])
full = np.concatenate(full + [np.zeros(SR)]); sf.write(f"{OUT}/voice-over-lengkap.wav", full, SR, subtype="PCM_16")
for w, xs in per.items(): sf.write(f"{OUT}/per-tokoh/{w}.wav", np.concatenate(xs), SR, subtype="PCM_16")
json.dump(lines, open(f"{OUT}/lines.json", "w"), indent=1, ensure_ascii=False)
print("durasi", round(len(full) / SR, 1), "puncak", abs(full).max()); print(*[f"{l['id']}:{l['s']:.1f}-{l['e']:.1f}" for l in lines])
