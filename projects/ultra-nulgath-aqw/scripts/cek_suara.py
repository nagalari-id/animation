"""Memeriksa campuran suara dengan angka (tanpa mendengar):  python scripts/cek_suara.py
1) tiap kata VO dibanding musik+efek di pita vokal dan konsonan; di bawah 10 dB = berisiko ketimpa  2) keras tiap lapisan per 10 detik  3) dentuman jatuh di waktunya"""
import json, os, sys
import numpy as np
from scipy import signal
from scipy.ndimage import uniform_filter1d
AK = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); sys.path.insert(0, os.path.join(AK, "audio"))
from dsp import SR, ns, read_wav, momentary
O = os.path.join(AK, "audio", "out"); g = lambda n: read_wav(os.path.join(O, f"stem_{n}.wav"))[0].mean(0); ada = os.path.exists(os.path.join(O, "stem_intens.wav")) and os.path.exists(os.path.join(O, "mix_intens.wav"))
v, m, s = map(g, ("voice", "music", "sfx")); W = json.load(open(os.path.join(AK, "voice", "words.json"), encoding="utf-8")); V = [("mix", m + s, {"lagu": m})]
if ada: mi, x = g("music_i"), g("intens"); V.append(("mix_intens", mi + s + x, {"intens": x}))
def lev(y, b): z = signal.sosfiltfilt(signal.butter(4, b, "bandpass", fs=SR, output="sos"), y); return uniform_filter1d(z * z, ns(.04))
for nama, lain, _ in V:
    for ket, b in (("vokal 300-1000 Hz", (300, 1000)), ("konsonan 1-4 kHz", (1000, 4000))):
        A, B = lev(v, b), lev(lain, b); r = np.array([10 * np.log10((A[ns(w["s"]):max(ns(w["e"]), ns(w["s"]) + 10)].mean() + 1e-12) / (B[ns(w["s"]):max(ns(w["e"]), ns(w["s"]) + 10)].mean() + 1e-12)) for w in W]); j = np.where(r < 10)[0]
        print(f"{nama:10s} {ket}: tengah {np.median(r):.1f} dB | < 10 dB: {len(j)} dari {len(W)} kata ({100*len(j)/len(W):.1f}%)", ", ".join(f"{W[i]['w']}@{W[i]['s']:.1f}({r[i]:.0f})" for i in j[:12]))
print("(nilai jauh di bawah nol biasanya kata yang waktunya salah di words.json, bukan ketimpa musik)")
M = {n: np.asarray(momentary(np.vstack([y, y]))) for n, y in {"VO": v, "lagu": m, "efek": s, **({"intens": x} if ada else {})}.items()}; print("detik    " + "".join(f"{n:>8s}" for n in M) + "   (maks sesaat, LUFS)")
for a in range(0, int(len(v) / SR), 10): print(f"{a:3d}-{a+10:<4d} " + "".join(f"{np.max(q[a*100:(a+10)*100]):8.1f}" if len(q[a*100:]) else "" for q in M.values()))
import acara
e = np.abs(s if not ada else s + x); k = ns(.005); e = e[:len(e) // k * k].reshape(-1, k).max(1); kosong = [t for t, _ in acara.PUNCAK if int(t / .005) + 14 < len(e) and e[int(t / .005):int(t / .005) + 14].max() < 1.3 * e[max(0, int(t / .005) - 14):max(1, int(t / .005) - 2)].max()]
print("dentuman yang kurang menonjol:", kosong or "tidak ada")
