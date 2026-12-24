"""Tempelkan awal kata ke akhir jeda (silencedetect) -> voice/words.json"""
import json, re, subprocess
w = json.load(open("voice/words.json"))
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", "voice/voice.wav", "-af", "silencedetect=noise=-38dB:d=0.1", "-f", "null", "-"], capture_output=True, text=True).stderr
S = list(zip([float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", r)], [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r)]))
for a, b in S: # jeda di tengah kata: kata sebelum jeda berakhir di awal jeda, kata sesudahnya mulai di akhir jeda
    if b - a < 0.16: continue
    i = min(range(len(w)), key=lambda j: abs(w[j]["s"] - b) + (0.25 if w[j]["s"] < a - 0.12 else 0))
    if 0.03 < abs(w[i]["s"] - b) < 0.62 and (i == 0 or b > w[i - 1]["s"] + .05):
        print(f"{w[i]['w']}: {w[i]['s']:.2f} -> {b:.2f}"); w[i]["s"] = round(b, 3)
        if i and w[i - 1]["e"] > a + .02 and a > w[i - 1]["s"] + .05: w[i - 1]["e"] = round(a, 3)
for i in range(1, len(w)):
    w[i]["s"] = max(w[i]["s"], w[i - 1]["s"] + .04); w[i]["e"] = max(w[i]["e"], w[i]["s"] + .06)
json.dump(w, open("voice/words.json", "w"), ensure_ascii=False)
print(" ".join(f"{x['w']}@{x['s']:.2f}" for x in w))
# perbaikan tangan (kata yang menempel ke jeda yang salah)
def st(k, n, s):
    i = [j for j, x in enumerate(w) if x["w"].lower().strip(".,!?:") == k][n]; w[i]["s"] = s
    if i and w[i - 1]["e"] > s: w[i - 1]["e"] = max(w[i - 1]["s"] + .05, s - .02)
    w[i]["e"] = max(w[i]["e"], s + .12)
for k, n, s in [("ultra", 0, 8.70), ("daily", 0, 9.05), ("nah", 0, 27.45), ("tim", 0, 28.05), ("dasarnya", 0, 28.2), ("pertama", 0, 38.20), ("ketiga", 0, 68.18), ("tiap", 3, 83.14), ("45", 0, 83.32),
                ("senjata", 0, 95.03), ("plus", 0, 95.48), ("kuncinya", 0, 110.43), ("di", 2, 120.35), ("sini", 0, 120.5), ("persen", 1, 65.75), ("persen", 3, 146.95), ("kalau", 0, 152.75), ("timnya", 0, 153.06), ("dari", 1, 158.60), ("empat", 2, 158.82)]: st(k, n, s)
for i in range(1, len(w)): # kata yang tersusul oleh perbaikan digeser setipis mungkin
    if w[i]["s"] <= w[i - 1]["s"]: print("geser", w[i - 1]["w"], w[i]["w"], w[i]["s"]); w[i]["s"] = w[i - 1]["s"] + .05; w[i]["e"] = max(w[i]["e"], w[i]["s"] + .1)
for i in range(len(w) - 1): w[i]["e"] = min(w[i]["e"], max(w[i + 1]["s"], w[i]["s"] + .06))
assert all(w[i + 1]["s"] > w[i]["s"] for i in range(len(w) - 1)); json.dump(w, open("voice/words.json", "w"), ensure_ascii=False)
