"""Susun VO versi 2 (naskah v2) dari 4 rekaman: python3 tools/build_vo2.py <folder berisi godok.wav yaya.wav zeke.wav mp.wav>
(mp.wav = "mon dan pisang", sudah diubah ke 24 kHz mono). Keluaran: public/audio/vo2.wav dan src/films/kesebelas2/lines.json.
Batas frasa dari jeda tiap rekaman, dicocokkan dengan ucapan pembanding (DTW MFCC); tidak didengarkan."""
import json, re, subprocess, sys, tempfile, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, find_peaks
SR = 24000
SRC = {n: sf.read(f"{sys.argv[1]}/{n}.wav")[0] for n in ("godok", "yaya", "zeke", "mp")}
TARGET, JAGA = -19.0, 0.72   # JAGA: seberapa kuat tiap frasa disamakan kerasnya (1 = rata total, 0 = apa adanya)
G, Y, Z, M, P = ("godok", "godok"), ("yaya", "yaya"), ("zeke", "zeke"), ("mon", "mp"), ("pisang", "mp")
# id, (tokoh, rekaman), mulai, selesai (dtk sumber), jeda sebelum, teks ("" = suara tanpa kata), [awal tiap kata di sumber]
L = [
 ("tawa", G, 0.10, 0.44, 0.12, ""),
 ("g1", G, 1.09, 2.06, 0.10, "Geng gue ada sepuluh orang"),
 ("tapi0", G, 2.97, 3.58, 0.28, "Tapi"),
 ("tiap", G, 4.12, 5.62, 0.12, "tiap kali kami foto bareng"),
 ("g3", G, 6.26, 7.52, 0.32, "yang nongol selalu SEBELAS"),
 ("siapa", G, 9.25, 11.42, 1.15, "Yang di pojok belakang ini", [9.25, 9.85, 10.12, 10.57, 11.02]),
 ("sih", G, 11.79, 12.52, 0.22, "siapa sih"),
 ("lah", M, 0.05, 2.17, 0.38, "Lho itu kan sepupunya Zeke", [0.06, 0.60, 0.88, 1.09, 1.72]),
 ("z1", Z, 0.68, 1.83, 0.28, "Sepupu gue dari mana"),
 ("z2", Z, 2.40, 4.16, 0.22, "Itu kan temen les LO"),
 ("mon!", Z, 4.72, 4.95, 0.10, "Mon"),
 ("aku", M, 3.13, 4.10, 0.45, "Aku"),
 ("les", M, 4.24, 5.72, 0.12, "nggak pernah les"),
 ("tunggu", Y, 0.33, 0.82, 0.55, "Sebentar"),
 ("jadi0", Y, 1.57, 2.03, 0.40, "Jadi"),
 ("kenal", Y, 2.44, 3.40, 0.22, "nggak ada yang kenal dia"),
 ("tiga", G, 14.62, 16.18, 1.65, "Tiga tahun dia ikut makan bareng"),
 ("patungan", G, 16.68, 17.50, 0.22, "ikut patungan"),
 ("foto", G, 17.84, 18.80, 0.22, "ikut foto"),
 ("nanya", G, 20.11, 22.95, 0.50, "Dan nggak ada satu pun dari kami yang pernah nanya namanya"),
 ("cek", Y, 4.20, 5.38, 0.60, "Buka semua foto lama"),
 ("ultah", Y, 5.76, 6.60, 0.35, "Ulang tahun Tobel"),
 ("kaget1", G, 23.77, 24.33, 0.22, ""),
 ("ada1", G, 24.80, 25.37, 0.10, "Ada dia"),
 ("hujan", Y, 7.23, 8.30, 0.42, "Waktu kita kehujanan"),
 ("ada2", G, 26.03, 26.36, 0.42, "Ada"),
 ("senyum", G, 27.77, 28.26, 0.38, "Senyum"),
 ("lagi", G, 28.82, 29.28, 0.30, "lagi"),
 ("gasp", Y, 8.92, 9.60, 0.42, ""),
 ("sepeda", Y, 10.06, 11.62, 0.10, "Faw belajar naik sepeda"),
 ("ada3", Z, 6.10, 6.58, 0.45, "Ada dia"),
 ("belakang", Z, 7.46, 8.33, 0.22, "Nempel di belakangnya"),
 ("fix", Z, 10.02, 10.48, 0.75, "Fix"),
 ("arwah", Z, 11.14, 11.84, 0.32, "Kita punya hantu"),
 ("rajin", Z, 12.79, 13.50, 0.55, "Dan hantunya"),
 ("patung", Z, 14.24, 15.16, 0.35, "rajin patungan"),
 ("zek", G, 30.03, 30.35, 1.85, "Zek"),
 ("jangan", G, 31.36, 32.09, 0.50, "jangan nengok ke belakang"),
 ("dehem", Z, 15.85, 16.68, 0.55, ""),
 ("kenapa", Z, 18.36, 18.67, 0.22, "Kenapa"),
 ("emang", Z, 19.70, 20.78, 0.40, "Cuma mati lampu doang kan"),
 ("kaget", Z, 21.31, 21.50, 1.05, ""),
 ("mama", Z, 22.03, 22.72, 0.16, "MAMA"),
 ("tolong", Z, 23.14, 23.78, 0.14, "TOLONG"),
 ("lari", Y, 11.80, 12.95, 0.45, "Tunggu jangan lari", [11.96, 12.30, 12.68]),
 ("engah", Z, 24.60, 25.45, 0.35, ""),
 ("zoom", Y, 14.30, 16.52, 0.95, "Dari tadi kita cuma nge-zoom mukanya"),
 ("utuh", Y, 17.11, 18.41, 0.42, "Coba lihat fotonya yang utuh"),
 ("kue1", G, 33.77, 34.84, 1.00, "Di ulang tahun Tobel"),
 ("kue2", G, 35.38, 36.05, 0.22, "kuenya miring"),
 ("jatuh", G, 36.46, 37.06, 0.18, "hampir jatuh"),
 ("nahan", G, 38.53, 39.42, 0.55, "Dia yang nahan"),
 ("faw1", G, 40.97, 42.12, 0.85, "Waktu Faw belajar sepeda"),
 ("ketawa", G, 42.22, 43.76, 0.12, "kami semua sibuk ketawa"),
 ("faw2", G, 45.00, 45.86, 0.60, "Dia yang megangin"),
 ("terus", Y, 19.68, 20.15, 0.95, "Terus"),
 ("itu", Y, 20.43, 21.23, 0.28, "yang hujan itu"),
 ("reda", Y, 22.00, 23.34, 0.50, "gue kira hujannya udah reda"),
 ("ternyata", Y, 25.18, 26.22, 0.70, "Ternyata"),
 ("payung", Y, 26.90, 28.08, 0.40, "gue dipayungin"),
 ("maaf", G, 48.28, 48.68, 1.35, "Maaf ya"),
 ("sebenernya", G, 49.66, 50.31, 0.45, "Sebenernya"),
 ("dulu", G, 50.84, 51.41, 0.28, "dulu"),
 ("ngajak", G, 51.82, 53.14, 0.20, "siapa yang ngajak lo gabung"),
 ("kamu", P, 15.30, 16.11, 0.95, "Kamu"),
 ("woi", G, 55.87, 56.18, 1.15, "Woi"),
 ("sini", G, 56.52, 56.91, 0.22, "sini"),
 ("duduk", G, 57.36, 58.07, 0.28, "Duduk bareng kita"),
 ("kekehg", G, 59.57, 60.10, 0.75, ""),
 ("hari", G, 60.98, 62.00, 0.10, "Hari pertama sekolah"),
 ("manggil", G, 62.30, 63.36, 0.18, "gue emang manggil orang"),
 ("tapi", G, 64.00, 65.99, 0.45, "Tapi yang gue panggil itu ZEKE"),
 ("berdiri", G, 66.59, 67.25, 0.38, "yang berdiri"),
 ("pas", G, 67.57, 68.55, 0.16, "pas di belakang dia"),
 ("jadi", Z, 27.29, 27.80, 1.10, "Jadi"),
 ("selama", Z, 28.49, 29.78, 0.28, "selama tiga tahun ini"),
 ("salah", Z, 30.34, 31.62, 0.32, "lo SALAH manggil orang"),
 ("iya", G, 70.61, 71.46, 0.85, "Iya"),
 ("dan", G, 73.86, 74.47, 0.35, "Dan itu"),
 ("bener", G, 74.90, 77.51, 0.20, "salah panggil paling bener seumur hidup gue"),
 ("jadi1", G, 79.45, 79.98, 0.75, "Jadi"),
 ("nama", G, 80.63, 81.20, 0.35, "nama lo siapa"),
 ("pisang", P, 16.91, 17.65, 0.65, "Pisang"),
 ("pisang2", M, 6.49, 7.11, 0.50, "Pisang"),
 ("kekehm", M, 7.46, 8.18, 0.16, ""),
 ("kuning", M, 8.20, 9.93, 0.02, "Bukannya pisang itu kuning"),
 ("desah", P, 18.11, 18.40, 1.70, ""),
 ("mateng", P, 18.60, 19.45, 0.14, "Kematengan"),
 ("oke", M, 10.54, 11.42, 2.00, "Ayo foto lagi"),
 ("depan", M, 11.63, 12.54, 0.22, "Pisang di depan ya"),
 ("satu", M, 12.97, 13.65, 0.40, "Satu"),
 ("dua", M, 13.66, 14.24, 0.10, "dua"),
 ("ti", M, 14.28, 14.79, 0.10, "TIGA"),
 ("resmi0", G, 83.48, 84.15, 1.25, "Sekarang"),
 ("resmi", G, 84.48, 85.65, 0.16, "geng gue resmi sebelas orang"),
 ("jadi2", G, 87.90, 88.70, 0.60, "Tapi di foto ini"),
 ("belas", G, 90.45, 91.15, 0.60, "kok ada DUA BELAS"),
]
TAIL = 1.5
TRIM = {"zek": -2, "jangan": -1, "fix": -2, "arwah": -2, "rajin": -1, "patung": -1, "gasp": -5, "kaget1": -7, "engah": -7, "kekehg": -6, "kekehm": -6, "tawa": -3, "desah": -7, "dehem": -3, "mama": 2.5, "tolong": 2.5, "kaget": 1, "woi": 1.5, "sini": 1.5, "duduk": 1, "ternyata": -1, "payung": -1}
PELAN = {"jangan": 0.72}     # diucapkan terlalu cepat (8 suku kata dalam 0,7 dtk): dilambatkan tanpa mengubah nada
def syl(w):
    k = re.sub(r"(ai|au|oi)(?=\b|$)", "a", re.sub(r"[^a-z]", "", w.lower())); return max(1, len(re.findall(r"[aiueo]", k)))
def mouth(x):
    n = SR // 15; r = [float(np.sqrt((x[i:i + n] ** 2).mean())) for i in range(0, len(x), n)]; k = max(r)
    return [0 if q < .12 * k else 1 if q < .35 * k else 2 if q < .65 * k else 3 for q in r]
def stretch(x, tempo):
    d = tempfile.mkdtemp(); sf.write(f"{d}/a.wav", x, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{d}/a.wav", "-af", f"rubberband=tempo={tempo}:formant=preserved", "-ar", str(SR), f"{d}/b.wav"], check=True); return sf.read(f"{d}/b.wav")[0]
def rms(x):
    fr = x[:len(x) // 240 * 240].reshape(-1, 240); r = np.sqrt((fr ** 2).mean(1)); v = r > r.max() * .06; return 20 * np.log10(np.sqrt((fr[v] ** 2).mean())), v
# keras rata-rata tiap tokoh (hanya frasa berkata)
AVG = {}
for l in L:
    if l[5]: AVG.setdefault(l[1][0], []).append(rms(SRC[l[1][1]][int(l[2] * SR):int(l[3] * SR)])[0])
AVG = {k: float(np.median(v)) for k, v in AVG.items()}
bp = butter(3, [300, 2500], "band", fs=SR, output="sos")
out, t, lines = [], 0.0, []
for lid, (spk, src), a, b, gap, txt, *hand in L:
    x = SRC[src][int(a * SR):int(b * SR)].copy(); f = PELAN.get(lid, 1)
    if f != 1: x = stretch(x, f)
    lv, v = rms(x); h = 240
    x *= 10 ** ((TARGET + TRIM.get(lid, 0) - (JAGA * lv + (1 - JAGA) * AVG[spk])) / 20)
    if np.abs(x).max() > .9: x = np.tanh(x / .95) * .95
    n0, n1 = int(.006 * SR), int(.025 * SR); x[:n0] *= np.linspace(0, 1, n0); x[-n1:] *= np.linspace(1, 0, n1)
    gap *= .88 if gap < .6 else 1
    g = int(round(gap * SR)); out.append(np.zeros(g)); t += g / SR; out.append(x); ws = []
    if txt:
        W = txt.split(); on = np.where(v)[0]; i0, i1 = on[0], on[-1] + 1
        if hand: ws = [{"w": w, "s": round(t + (s - a) / f, 3)} for w, s in zip(W, hand[0], strict=True)]
        else:
            y = sosfiltfilt(bp, x); k = int(.04 * SR); e = 20 * np.log10(np.sqrt(np.convolve(y ** 2, np.ones(k) / k, "same"))[::h] + 1e-9)
            pk = find_peaks(e[i0:i1], prominence=2.0, distance=8, height=e[i0:i1].max() - 25)[0] + i0
            c = np.concatenate([[0], np.cumsum([syl(w) for w in W])]); c = c / c[-1]
            for j, w in enumerate(W):
                lin = s = i0 + c[j] * (i1 - i0)
                if j and len(pk):
                    q = pk[np.argmin(abs(pk - 7 - lin))] - 7
                    if abs(q - lin) < 13: s = q
                ws.append({"w": w, "s": round(t + s / 100, 3)})
        for j in range(1, len(ws)): ws[j]["s"] = max(ws[j]["s"], round(ws[j - 1]["s"] + .09, 3))
        for j in range(len(ws)): ws[j]["e"] = ws[j + 1]["s"] if j + 1 < len(ws) else round(t + i1 / 100, 3)
    lines.append({"id": lid, "spk": spk, "s": round(t, 3), "e": round(t + len(x) / SR, 3), "words": ws, "m": mouth(x)}); t += len(x) / SR
out.append(np.zeros(int(TAIL * SR))); t += TAIL
v = np.concatenate(out); sf.write("public/audio/vo2.wav", v.astype(np.float32), SR, subtype="PCM_16")
json.dump({"duration": round(t, 3), "lines": lines}, open("src/films/kesebelas2/lines.json", "w"), ensure_ascii=False, indent=0)
print("total", round(t, 2), "puncak", round(float(abs(v).max()), 2)); print("  ".join(f"{l['id']}:{l['s']:.2f}-{l['e']:.2f}" for l in lines))
