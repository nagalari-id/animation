"""Perbaikan tangan + tempelkan awal kata ke akhir jeda (silencedetect) -> voice/words.json"""
import json, re, subprocess
w = json.load(open("voice/words.json"))
def idx(k, n=0): return [i for i, x in enumerate(w) if x["w"].lower().startswith(k.lower())][n]
def st(i, s, e): w[i]["s"], w[i]["e"] = s, e
k = idx("Keempat"); st(k, 56.19, 56.57); st(k + 1, 56.83, 57.12); st(k + 2, 57.12, 58.05); st(k - 1, 55.36, 55.84)
d = idx("drone-nya"); st(d - 1, 40.18, 40.38); st(d, 40.38, 40.84)
a = idx("Lord"); st(idx("ArchPaladin"), 74.72, 75.3); st(idx("Legion"), 75.5, 75.72)
c = idx("10", 0); st(c, 77.82, 78.0); st(c + 1, 78.0, 78.16); st(c + 2, 78.16, 78.44)
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", "voice/voice.wav", "-af", "silencedetect=noise=-36dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
S = list(zip([float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", r)], [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r)]))
for a, b in S:
    i = min(range(len(w)), key=lambda j: abs(w[j]["s"] - b))
    if 0.03 < abs(w[i]["s"] - b) < 0.34 and (i == 0 or b > w[i - 1]["s"] + .05) and w[i]["e"] > b + .05:
        w[i]["s"] = round(b, 3)
        if i and w[i - 1]["e"] > a + .02 and a > w[i - 1]["s"] + .05: w[i - 1]["e"] = round(a, 3)
for i in range(1, len(w)):
    w[i]["s"] = max(w[i]["s"], w[i - 1]["s"] + .04); w[i]["e"] = max(w[i]["e"], w[i]["s"] + .06)
json.dump(w, open("voice/words.json", "w"), ensure_ascii=False)
print(" ".join(f"{x['w']}@{x['s']:.2f}" for x in w))
