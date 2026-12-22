"""Susun VO dari 7 rekaman per tokoh ke urutan naskah: python3 tools/build_vo.py <folder rekaman>
Keluaran: public/audio/vo.wav dan src/films/kesebelas/lines.json (waktu tiap frasa + tiap kata).
Batas frasa dicari dari jeda di tiap rekaman; kata ditempel ke puncak suku kata di dalam frasanya."""
import json, re, sys, glob, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, find_peaks
SR = 24000
SRC = {n: sf.read(glob.glob(f"{sys.argv[1]}/*{n}.wav")[0])[0] for n in ("godok-1", "godok-2", "yaya-1", "yaya-2", "zeke", "mon", "pisang")}
TARGET = -19.0
# id, rekaman, mulai, selesai (dtk sumber), jeda sebelum, teks caption ("" = bukan kata)
L = [
 ("g1", "godok-1", 0.00, 1.84, 0.30, "Geng gue isinya sepuluh orang"),
 ("g2", "godok-1", 2.36, 3.48, 0.25, "Jadi tolong jelasin"),
 ("g3", "godok-1", 4.02, 6.46, 0.22, "kenapa di semua foto kami ada sebelas"),
 ("siapa", "godok-1", 7.20, 7.98, 0.90, "Ini siapa"),
 ("lah", "mon", 0.00, 0.28, 0.40, "Lah"),
 ("sepupu", "mon", 0.73, 2.55, 0.15, "bukannya itu sepupu lo Zek"),
 ("z1", "zeke", 0.00, 1.09, 0.30, "Sepupu gue"),
 ("z2", "zeke", 1.53, 3.78, 0.20, "Gue kira dia fans lo"),
 ("tunggu", "yaya-1", 0.00, 0.42, 0.45, "Tunggu"),
 ("kenal", "yaya-1", 1.08, 3.80, 0.35, "Jadi nggak ada yang kenal dia"),
 ("tiga", "godok-1", 8.79, 10.50, 1.60, "Tiga tahun dia ikut nongkrong"),
 ("nanya", "godok-1", 10.93, 12.85, 0.25, "Dan nggak ada satu pun dari kami yang pernah nanya"),
 ("cek", "yaya-1", 4.60, 5.86, 0.55, "Cek semua fotonya"),
 ("ultah", "yaya-1", 7.40, 8.27, 0.35, "Ulang tahun Tobel"),
 ("ada1", "godok-1", 13.57, 14.18, 0.45, "Ada dia"),
 ("hujan", "yaya-1", 9.44, 10.70, 0.40, "Waktu kita kehujanan"),
 ("ada2", "godok-1", 14.82, 15.70, 0.45, "Ada dia"),
 ("sepeda", "yaya-1", 11.92, 13.56, 0.40, "Faw belajar naik sepeda"),
 ("gasp", "zeke", 5.47, 5.72, 0.30, ""),
 ("ada3", "zeke", 6.28, 7.10, 0.15, "Ada dia"),
 ("belakang", "zeke", 7.50, 8.53, 0.15, "Pas di belakangnya"),
 ("fix", "zeke", 10.02, 10.66, 0.55, "Fix"),
 ("arwah", "zeke", 11.09, 12.09, 0.25, "Kita diikutin arwah"),
 ("zek", "godok-1", 16.35, 16.64, 1.75, "Zek"),
 ("jangan", "godok-1", 17.44, 17.85, 0.40, "jangan"),
 ("kenapa", "zeke", 13.26, 13.67, 0.60, "Kenapa"),
 ("emang", "zeke", 14.14, 14.83, 0.25, "Emang ada ap-"),
 ("mama", "zeke", 15.35, 17.47, 0.85, "MA- MAMA TOLONG"),
 ("engah", "zeke", 18.51, 19.27, 0.50, ""),
 ("bentar", "yaya-1", 14.85, 15.34, 1.30, "Bentar"),
 ("fotonya", "yaya-1", 16.20, 16.85, 0.35, "Fotonya"),
 ("zoom", "yaya-1", 17.42, 18.27, 0.18, "jangan di-zoom"),
 ("utuh", "yaya-1", 19.10, 19.88, 0.35, "Lihat yang utuh"),
 ("kue1", "godok-2", 0.00, 1.30, 1.00, "Di ulang tahun Tobel"),
 ("kue2", "godok-2", 1.66, 2.92, 0.18, "kuenya hampir jatuh"),
 ("nahan", "godok-2", 3.47, 4.36, 0.45, "Dia yang nahan"),
 ("faw1", "godok-2", 5.19, 6.64, 0.75, "Waktu Faw belajar sepeda"),
 ("faw2", "godok-2", 7.11, 8.41, 0.30, "dia yang megangin dari belakang"),
 ("terus", "yaya-2", 0.00, 0.80, 0.90, "Terus"),
 ("itu", "yaya-2", 1.18, 2.72, 0.30, "waktu hujan itu"),
 ("berhenti", "yaya-2", 4.42, 6.15, 0.60, "gue kira hujannya udah berhenti"),
 ("sebenernya", "godok-2", 9.45, 10.14, 1.35, "Sebenernya"),
 ("ngajak", "godok-2", 10.79, 12.05, 0.35, "siapa yang ngajak lo ke sini"),
 ("kamu", "pisang", 0.00, 0.74, 0.90, "Kamu"),
 ("woi", "godok-2", 13.78, 14.10, 1.15, "Woi"),
 ("sini", "godok-2", 14.56, 14.98, 0.25, "Sini"),
 ("duduk", "godok-2", 15.32, 16.03, 0.20, "duduk bareng kita"),
 ("hari", "godok-2", 17.42, 18.68, 0.90, "Hari pertama sekolah"),
 ("manggil", "godok-2", 19.26, 20.49, 0.22, "gue emang manggil orang"),
 ("tapi", "godok-2", 21.41, 22.49, 0.50, "Tapi yang gue panggil itu Zeke"),
 ("berdiri", "godok-2", 23.34, 24.74, 0.35, "Dia berdiri pas di belakangnya"),
 ("jadi", "zeke", 19.68, 20.28, 1.10, "Jadi"),
 ("selama", "zeke", 20.62, 22.28, 0.15, "selama tiga tahun ini"),
 ("lo", "zeke", 23.07, 23.33, 0.30, "lo"),
 ("salah", "zeke", 23.52, 25.18, 0.10, "SALAH manggil orang"),
 ("iya", "godok-2", 25.69, 26.02, 0.90, "Iya"),
 ("dan", "godok-2", 27.00, 27.75, 0.45, "Dan itu"),
 ("bener", "godok-2", 28.31, 30.10, 0.18, "salah panggil paling bener seumur hidup gue"),
 ("nama", "godok-2", 31.13, 31.72, 0.75, "Nama lo siapa"),
 ("pisang", "pisang", 1.12, 2.00, 0.60, "Pisang"),
 ("pisang2", "mon", 3.04, 3.70, 0.55, "Pisang"),
 ("kuning", "mon", 4.17, 5.36, 0.25, "Pisang kan kuning"),
 ("mateng", "pisang", 2.34, 3.42, 2.00, "Kematengan"),
 ("kekeh", "mon", 6.03, 6.72, 1.60, ""),
 ("oke", "mon", 6.76, 7.02, 0.02, "Oke"),
 ("rapat", "mon", 7.17, 7.73, 0.12, "semuanya rapat"),
 ("depan", "mon", 8.22, 8.83, 0.25, "Pisang di depan"),
 ("satu", "mon", 9.18, 10.05, 0.30, "Satu"),
 ("dua", "mon", 10.44, 11.26, 0.15, "dua"),
 ("ti", "mon", 11.59, 11.95, 0.18, "tiga"),
 ("resmi", "godok-2", 32.63, 34.51, 1.25, "Sekarang geng gue resmi sebelas orang"),
 ("jadi2", "godok-2", 35.32, 35.84, 0.40, "Jadi"),
 ("jelasin", "godok-2", 36.24, 36.97, 0.10, "tolong jelasin"),
 ("belas", "godok-2", 37.68, 39.29, 0.30, "kenapa di foto ini ada dua belas"),
]
TAIL = 1.4
LINE_TRIM = {"zek": -4, "jangan": -4, "fix": -2, "arwah": -2, "gasp": -5, "engah": -7, "kekeh": -4, "mama": 2, "terus": -1.5, "itu": -1.5, "berhenti": -1.5}  # bisik & desah tetap lebih pelan
def syl(w):
    k = re.sub(r"(ai|au|oi)(?=\b|$)", "a", re.sub(r"[^a-z]", "", w.lower())); return max(1, len(re.findall(r"[aiueo]", k)))
def mouth(x):  # bukaan mulut 0..3 tiap 1/15 dtk dari keras-lembut suara
    n = SR // 15; r = [float(np.sqrt((x[i:i + n] ** 2).mean())) for i in range(0, len(x), n)]; k = max(r)
    return [0 if q < .12 * k else 1 if q < .35 * k else 2 if q < .65 * k else 3 for q in r]
bp = butter(3, [300, 2500], "band", fs=SR, output="sos")
out, t, lines = [], 0.0, []
for lid, src, a, b, gap, txt in L:
    x = SRC[src][int(a * SR):int(b * SR)].copy()
    h = 240; fr = x[:len(x) // h * h].reshape(-1, h); r = np.sqrt((fr ** 2).mean(1)); v = r > r.max() * 0.06
    x *= 10 ** ((TARGET + LINE_TRIM.get(lid, 0)) / 20) / np.sqrt((fr[v] ** 2).mean())
    pk = np.abs(x).max(); x = np.tanh(x / .95) * .95 if pk > .9 else x
    n0, n1 = int(.006 * SR), int(.03 * SR); x[:n0] *= np.linspace(0, 1, n0); x[-n1:] *= np.linspace(1, 0, n1)
    out.append(np.zeros(int(round(gap * SR)))); t += int(round(gap * SR)) / SR; out.append(x)
    ws = []
    if txt:
        on = np.where(v)[0]; i0, i1 = on[0], on[-1] + 1
        y = sosfiltfilt(bp, x); k = int(.04 * SR); E = 20 * np.log10(np.sqrt(np.convolve(y ** 2, np.ones(k) / k, "same"))[::h] + 1e-9)
        P = find_peaks(E[i0:i1], prominence=2.0, distance=8, height=E[i0:i1].max() - 25)[0] + i0
        W = txt.split(); S = [syl(w) for w in W]; c = np.concatenate([[0], np.cumsum(S)]) / sum(S)
        for j, w in enumerate(W):
            lin = i0 + c[j] * (i1 - i0)
            s = i0 if j == 0 else lin
            if j and len(P):  # tempel ke suku kata terdekat bila tidak jauh dari perkiraan
                q = P[np.argmin(abs(P - 7 - lin))] - 7
                if abs(q - lin) < 13: s = q
            ws.append({"w": w, "s": round(t + s / 100, 3)})
        for j in range(1, len(ws)): ws[j]["s"] = max(ws[j]["s"], round(ws[j - 1]["s"] + .09, 3))
        for j in range(len(ws)): ws[j]["e"] = ws[j + 1]["s"] if j + 1 < len(ws) else round(t + i1 / 100, 3)
    lines.append({"id": lid, "spk": src.split("-")[0], "s": round(t, 3), "e": round(t + len(x) / SR, 3), "words": ws, "m": mouth(x)}); t += len(x) / SR
out.append(np.zeros(int(TAIL * SR))); t += TAIL
sf.write("public/audio/vo.wav", np.concatenate(out).astype(np.float32), SR, subtype="PCM_16")
json.dump({"duration": round(t, 3), "lines": lines}, open("src/films/kesebelas/lines.json", "w"), ensure_ascii=False, indent=0)
print("total", round(t, 2)); print("  ".join(f"{l['id']}:{l['s']:.2f}-{l['e']:.2f}" for l in lines))
