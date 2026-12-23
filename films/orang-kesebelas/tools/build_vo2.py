"""Susun VO versi 2 (naskah v2): python3 tools/build_vo2.py <folder rekaman, semua 24 kHz mono>
  zeke3.wav  Zeke dari Google AI Studio (satu berkas, urut naskah)
  yaya3.wav  Yaya dari Google AI Studio (yaya-1 lalu yaya-2 dalam satu berkas)
  rev.wav    rekaman revisi ElevenLabs (yang dipakai: Godok dan Mon)
  mp.wav     rekaman pertama "mon dan pisang" (yang dipakai tinggal suara Pisang)
  godok.wav  rekaman pertama Godok (hanya kalimat yang menyebut "Ze-ke", di revisi terdengar satu suku kata)
Keluaran: public/audio/vo2.wav dan src/films/kesebelas2/lines.json.
Batas frasa dari jeda, spektrogram, dan pencocokan dengan rekaman pertama (DTW MFCC); tidak didengarkan."""
import json, subprocess, sys, tempfile, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
SR = 24000
SRC = {n: sf.read(f"{sys.argv[1]}/{n}.wav")[0] for n in ("rev", "mp", "godok", "zeke3", "yaya3")}; SRC["diam"] = np.zeros(SR)
TARGET, JAGA = -19.0, 0.8   # JAGA: seberapa kuat tiap frasa disamakan kerasnya (1 = rata total, 0 = apa adanya)
G, Y, Z, M, P = ("godok", "rev"), ("yaya", "yaya3"), ("zeke", "zeke3"), ("mon", "rev"), ("pisang", "mp")
G1, DIAM = ("godok", "godok"), ("zeke", "diam")   # potongan dari rekaman pertama; DIAM: jeda tanpa suara
# id, (tokoh, rekaman), mulai, selesai (dtk sumber), jeda sebelum (None = menyambung tanpa jeda dari frasa sebelumnya), teks ("" = suara tanpa kata)
L = [
 ("tawa", G, 0.08, 0.64, 0.10, ""),
 ("g1", G, 0.92, 2.44, 0.05, "Geng gue ada sepuluh orang"),
 ("tapi0", G, 3.46, 3.90, 0.28, "Tapi"),
 ("tiap", G, 3.90, 5.32, None, "tiap kali kami foto bareng"),
 ("g3", G, 5.76, 7.32, 0.32, "yang nongol selalu SEBELAS"),
 ("siapa", G, 8.47, 9.88, 1.15, "Yang di pojok belakang ini"),
 ("sih", G, 10.15, 10.83, 0.24, "siapa sih"),
 ("lah", M, 121.17, 123.30, 0.38, "Lho itu kan sepupunya Zeke"),
 ("z1", Z, 0.00, 2.56, 0.28, "Sepupu gue dari mana"),
 ("z2", Z, 3.04, 4.29, 0.20, "Itu kan temen les LO"),
 ("mon!", Z, 4.29, 4.62, None, "Mon"),
 ("aku", M, 124.77, 125.74, 0.45, "Aku"),
 ("les", M, 125.84, 127.26, 0.10, "nggak pernah les"),
 ("tunggu", Y, 0.00, 1.24, 0.50, "Sebentar"),
 ("jadi0", Y, 2.18, 2.91, 0.36, "Jadi"),
 ("kenal", Y, 3.49, 5.26, 0.14, "nggak ada yang kenal dia"),
 ("tiga", G, 12.46, 14.52, 1.55, "Tiga tahun dia ikut makan bareng"),
 ("patungan", G, 14.52, 15.60, None, "ikut patungan"),
 ("foto", G, 15.72, 16.60, 0.18, "ikut foto"),
 ("nanya", G, 17.26, 20.50, 0.50, "Dan nggak ada satu pun dari kami yang pernah nanya namanya"),
 ("cek", Y, 7.16, 8.17, 0.60, "Buka semua foto lama"),
 ("ultah", Y, 8.94, 9.95, 0.35, "Ulang tahun Tobel"),
 ("kaget1", G, 21.30, 21.54, 0.22, ""),
 ("ada1", G, 21.96, 22.50, 0.36, "Ada dia"),
 ("hujan", Y, 10.83, 12.72, 0.42, "Waktu kita kehujanan"),
 ("ada2", G, 23.18, 23.66, 0.42, "Ada"),
 ("senyum", G, 24.23, 25.06, 0.36, "Senyum"),
 ("lagi", G, 25.25, 25.76, 0.26, "lagi"),
 ("gasp", Y, 13.57, 14.10, 0.42, ""),
 ("sepeda", Y, 14.85, 16.19, 0.30, "Faw belajar naik sepeda"),
 ("ada3", Z, 5.36, 8.42, 0.40, "Ada dia"),
 ("belakang", Z, 9.59, 10.45, 0.20, "Nempel di belakangnya"),
 ("fix", Z, 12.24, 12.84, 0.75, "Fix"),
 ("arwah", Z, 13.48, 14.95, 0.36, "Kita punya hantu"),
 ("rajin", Z, 16.21, 17.42, 0.50, "Dan hantunya"),
 ("patung", Z, 17.82, 19.19, 0.32, "rajin patungan"),
 ("zek", G1, 65.44, 66.00, 1.85, "Zeke"),
 ("jangan", G, 27.76, 29.46, 0.55, "jangan nengok ke belakang"),
 ("dehem", Z, 19.98, 20.34, 0.70, ""),
 ("kenapa", Z, 21.79, 22.62, 0.36, "Kenapa"),
 ("emang", Z, 23.42, 24.60, 0.44, "Cuma mati lampu doang kan"),
 ("kaget", DIAM, 0.00, 0.19, 1.05, ""),
 ("mama", Z, 26.31, 27.50, 0.14, "MAMA"),
 ("tolong", Z, 27.58, 28.67, 0.14, "TOLONG"),
 ("lari", Y, 17.50, 18.31, 0.40, "Tunggu jangan lari"),
 ("engah", Z, 24.78, 25.82, 0.35, ""),
 ("zoom", Y, 19.92, 21.93, 0.80, "Dari tadi kita cuma nge-zoom mukanya"),
 ("utuh", Y, 22.76, 24.04, 0.36, "Coba lihat fotonya yang utuh"),
 ("kue1", G, 30.31, 31.61, 1.00, "Di ulang tahun Tobel"),
 ("kue2", G, 31.82, 32.73, 0.22, "kuenya miring"),
 ("jatuh", G, 32.96, 33.74, 0.22, "hampir jatuh"),
 ("nahan", G, 34.25, 35.17, 0.50, "Dia yang nahan"),
 ("faw1", G, 35.96, 37.47, 0.80, "Waktu Faw belajar sepeda"),
 ("ketawa", G, 37.63, 39.07, 0.14, "kami semua sibuk ketawa"),
 ("faw2", G, 40.03, 41.11, 0.60, "Dia yang megangin"),
 ("terus", Y, 26.04, 26.64, 0.90, "Terus"),
 ("itu", Y, 26.64, 27.71, None, "yang hujan itu"),
 ("reda", Y, 30.37, 32.98, 0.36, "gue kira hujannya udah reda"),
 ("ternyata", Y, 35.40, 36.10, 0.65, "Ternyata"),
 ("payung", Y, 37.68, 38.74, 0.36, "gue dipayungin"),
 ("maaf", G, 41.90, 42.50, 1.30, "Maaf ya"),
 ("sebenernya", G, 43.10, 43.88, 0.45, "Sebenernya"),
 ("dulu", G, 44.11, 44.64, 0.26, "dulu"),
 ("ngajak", G, 44.68, 45.93, 0.10, "siapa yang ngajak lo gabung"),
 ("kamu", P, 15.30, 16.11, 0.95, "Kamu"),
 ("woi", G, 46.74, 47.07, 1.15, "Woi"),
 ("sini", G, 47.07, 47.54, None, "sini"),
 ("duduk", G, 47.70, 48.54, 0.26, "Duduk bareng kita"),
 ("kekehg", G, 49.38, 49.90, 0.75, ""),
 ("hari", G, 49.92, 51.06, 0.03, "Hari pertama sekolah"),
 ("manggil", G, 51.06, 52.40, None, "gue emang manggil orang"),
 ("tapi", G1, 64.00, 65.99, 0.45, "Tapi yang gue panggil itu ZEKE"),
 ("berdiri", G, 54.55, 55.13, 0.38, "yang berdiri"),
 ("pas", G, 55.13, 55.98, None, "pas di belakang dia"),
 ("jadi", Z, 30.73, 32.09, 1.10, "Jadi"),
 ("selama", Z, 32.09, 33.32, None, "selama tiga tahun ini"),
 ("salah", Z, 34.03, 35.04, 0.26, "lo SALAH manggil orang"),
 ("iya", G, 56.60, 57.86, 0.80, "Iya"),
 ("dan", G, 58.10, 58.72, 0.30, "Dan itu"),
 ("bener", G, 58.72, 61.24, None, "salah panggil paling bener seumur hidup gue"),
 ("jadi1", G, 61.87, 62.36, 0.75, "Jadi"),
 ("nama", G, 62.66, 63.52, 0.32, "nama lo siapa"),
 ("pisang", P, 16.91, 17.65, 0.65, "Pisang"),
 ("pisang2", M, 128.49, 129.04, 0.50, "Pisang"),
 ("kekehm", M, 129.62, 130.20, 0.16, ""),
 ("kuning", M, 130.21, 131.80, 0.03, "Bukannya pisang itu kuning"),
 ("desah", P, 18.11, 18.40, 1.70, ""),
 ("mateng", P, 18.60, 19.45, 0.14, "Kematengan"),
 ("oke", M, 132.85, 133.77, 2.00, "Ayo foto lagi"),
 ("depan", M, 133.95, 134.95, 0.20, "Pisang di depan ya"),
 ("satu", M, 135.29, 136.02, 0.40, "Satu"),
 ("dua", M, 136.12, 136.80, 0.12, "dua"),
 ("ti", M, 136.91, 137.42, 0.12, "TIGA"),
 ("resmi0", G, 64.51, 65.19, 1.25, "Sekarang"),
 ("resmi", G, 65.19, 66.86, None, "geng gue resmi sebelas orang"),
 ("jadi2", G, 67.36, 68.70, 0.60, "Tapi di foto ini"),
 ("belas", G, 68.94, 69.96, 0.55, "kok ada DUA BELAS"),
]
# awal tiap kata (dtk dari awal frasa), hasil tools/selaras.py lalu dicek di spektrogram; frasa satu kata mulai dari bunyi pertamanya
KATA = {
  "g1": [0, 0.34, 0.53, 0.72, 1.04], "tiap": [0, 0.16, 0.4, 0.61, 0.87], "g3": [0, 0.18, 0.61, 0.9], "siapa": [0, 0.24, 0.32, 0.63, 0.9], "sih": [0, 0.47],
  "lah": [0.01, 0.48, 0.73, 0.96, 1.6], "z1": [0.42, 1.17, 1.36, 1.59], "z2": [0.02, 0.19, 0.51, 0.83, 1.16], "les": [0, 0.32, 0.77], "kenal": [0, 0.46, 0.66, 1.16, 1.45],
  "tiga": [0, 0.22, 0.68, 0.77, 0.99, 1.31], "patungan": [0, 0.26], "foto": [0, 0.22], "nanya": [0, 0.48, 0.74, 0.86, 1.2, 1.44, 1.62, 1.92, 2.06, 2.46, 2.69],
  "cek": [0.01, 0.28, 0.56, 0.72], "ultah": [0.01, 0.27, 0.59], "ada1": [0.03, 0.24], "hujan": [0.01, 0.98, 1.28], "sepeda": [0.01, 0.39, 0.7, 0.85],
  "ada3": [0.46, 0.65], "belakang": [0, 0.3, 0.38], "arwah": [0, 0.56, 0.84], "rajin": [0.02, 0.22], "patung": [0, 0.53], "jangan": [0.04, 0.34, 1.05, 1.18],
  "emang": [0, 0.22, 0.5, 0.72, 0.97], "lari": [0, 0.36, 0.57], "zoom": [0.01, 0.24, 0.54, 0.72, 1.04, 1.43], "utuh": [0.01, 0.27, 0.45, 0.85, 0.96],
  "kue1": [0, 0.12, 0.39, 0.65], "kue2": [0, 0.36], "jatuh": [0, 0.23], "nahan": [0, 0.31, 0.48], "faw1": [0, 0.3, 0.56, 0.83], "ketawa": [0, 0.27, 0.53, 0.96],
  "faw2": [0, 0.32, 0.47], "itu": [0, 0.22, 0.53], "reda": [0, 0.2, 0.92, 1.38, 1.62], "payung": [0, 0.2], "maaf": [0.01, 0.36],
  "ngajak": [0, 0.42, 0.51, 0.74, 0.85], "duduk": [0, 0.23, 0.46], "hari": [0, 0.24, 0.56], "manggil": [0, 0.29, 0.57, 0.8],
  "tapi": [0, 0.24, 0.37, 0.51, 0.8, 1.39], "berdiri": [0, 0.19], "pas": [0.01, 0.18, 0.24, 0.54], "selama": [0, 0.3, 0.52, 0.81],
  "salah": [0, 0.18, 0.43, 0.76], "dan": [0, 0.32], "bener": [0, 0.46, 0.92, 1.32, 1.59, 1.93, 2.21], "nama": [0.02, 0.27, 0.35], "kuning": [0, 0.42, 0.7, 0.95],
  "oke": [0, 0.26, 0.47], "depan": [0, 0.26, 0.36, 0.65], "resmi": [0, 0.25, 0.54, 0.94, 1.29], "jadi2": [0, 0.46, 0.6, 0.88], "belas": [0, 0.18, 0.3, 0.48],
  "iya": [0.6],
  "tunggu": [0.27],
  "jadi": [0.48],
  "kenapa": [0.02],
}
# jeda terlalu panjang di dalam satu frasa yang dibuang, dan bunyi napas yang diangkat (dtk sumber; waktu di L tetap waktu berkas asli)
BUANG = {"zeke3": [(0.34, 0.72), (5.76, 7.84), (31.12, 31.64)], "yaya3": [(0.15, 0.50), (30.96, 31.44)]}
ANGKAT = {"zeke3": [(5.30, 5.76, 17)]}
def geser(src, t): return t - sum(min(t, b) - a for a, b in BUANG.get(src, []) if t > a)
for n, r in ANGKAT.items():
    for a, b, d in r: SRC[n][int(a * SR):int(b * SR)] *= 10 ** (d / 20)
for n, r in BUANG.items():
    for a, b in sorted(r, reverse=True): SRC[n] = np.concatenate([SRC[n][:int(a * SR)], SRC[n][int(b * SR):]])
L = [(i, w, geser(w[1], a), geser(w[1], b), g, t) for i, w, a, b, g, t in L]
TAIL = 1.5
TRIM = {"zek": -5, "jangan": -2, "fix": -2, "arwah": -2, "rajin": -1, "patung": -1, "gasp": -5, "kaget1": -7, "engah": -7, "kekehg": -6, "kekehm": -6, "tawa": -3, "desah": -7, "dehem": -3, "mama": 4.5, "tolong": 4.5, "woi": 3, "duduk": 2.5, "ternyata": -1, "payung": -1}
# dilambatkan tanpa mengubah nada: panggilan "Zeke" yang ragu, dan frasa Google AI Studio yang terlalu cepat (di atas 8 suku kata per detik)
PELAN = {"zek": 0.88, "cek": 0.84, "ultah": 0.9, "sepeda": 0.92, "lari": 0.9, "utuh": 0.88, "ada3": 0.92, "belakang": 0.84, "emang": 0.88, "salah": 0.9}
def mouth(x):
    n = SR // 15; r = [float(np.sqrt((x[i:i + n] ** 2).mean())) for i in range(0, len(x), n)]; k = max(r) or 1
    return [0 if q < .12 * k else 1 if q < .35 * k else 2 if q < .65 * k else 3 for q in r]
def stretch(x, tempo):
    d = tempfile.mkdtemp(); sf.write(f"{d}/a.wav", x, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{d}/a.wav", "-af", f"rubberband=tempo={tempo}:formant=preserved", "-ar", str(SR), f"{d}/b.wav"], check=True); return sf.read(f"{d}/b.wav")[0]
def rms(x):
    fr = x[:len(x) // 240 * 240].reshape(-1, 240); r = np.sqrt((fr ** 2).mean(1)); v = r > r.max() * .06; return 20 * np.log10(np.sqrt((fr[v] ** 2).mean())), v
LP, HP = butter(2, 280, "low", fs=SR, output="sos"), butter(2, 300, "high", fs=SR, output="sos")
def jernih(x):
    """Frasa pelan yang tenaganya hampir hanya nada dasar terdengar redup di HP: bagian bawah 280 Hz dikurangi."""
    selisih = rms(x)[0] - rms(sosfiltfilt(HP, x))[0]
    return x - sosfiltfilt(LP, x) * (1 - 10 ** (-min(max(selisih - 5, 0) * 1.3, 11) / 20))
def keras(x): return .5 * rms(x)[0] + .5 * (rms(sosfiltfilt(HP, x))[0] + 4.5)   # rata-rata keras utuh dan keras di atas 300 Hz (yang terdengar di pengeras HP)
# keras rata-rata tiap tokoh (hanya frasa berkata)
AVG = {}
for l in L:
    if l[5]: AVG.setdefault(l[1][0], []).append(keras(jernih(SRC[l[1][1]][int(l[2] * SR):int(l[3] * SR)])))
AVG = {k: float(np.median(v)) for k, v in AVG.items()}
out, t, lines = [], 0.0, []
for q, (lid, (spk, src), a, b, gap, txt) in enumerate(L):
    f, h = PELAN.get(lid, 1), 240
    if gap is None: x = sisa[:int((b - a) * SR)]; sisa = sisa[len(x):]      # lanjutan potongan yang sama: tanpa jeda, keras dan sambungannya utuh
    else:
        n = q + 1
        while n < len(L) and L[n][4] is None: n += 1                        # frasa yang menyambung diolah sebagai satu potongan
        x = SRC[src][int(a * SR):int(L[n - 1][3] * SR)].copy()
        if f != 1: x = stretch(x, f)
        if x.any(): x = jernih(x); x *= 10 ** ((TARGET + TRIM.get(lid, 0) - (JAGA * keras(x) + (1 - JAGA) * AVG[spk])) / 20)
        if np.abs(x).max() > .9: x = np.tanh(x / .95) * .95
        n0, n1 = int(.006 * SR), int(.025 * SR); x[:n0] *= np.linspace(0, 1, n0); x[-n1:] *= np.linspace(1, 0, n1)
        if n > q + 1: sisa = x[int((b - a) * SR):]; x = x[:int((b - a) * SR)]
        gap *= .82 if gap < .6 else .92
        g = int(round(gap * SR)); out.append(np.zeros(g)); t += g / SR
    out.append(x); ws = []; v = rms(x)[1] if x.any() else None
    if txt:
        W = txt.split(); on = np.where(v)[0]; i0, i1 = on[0], on[-1] + 1
        ws = [{"w": w, "s": round(t + k / f, 3)} for w, k in zip(W, KATA.get(lid) or [i0 / 100 * f], strict=True)]
        for j in range(1, len(ws)): ws[j]["s"] = max(ws[j]["s"], round(ws[j - 1]["s"] + .09, 3))
        for j in range(len(ws)): ws[j]["e"] = ws[j + 1]["s"] if j + 1 < len(ws) else round(t + i1 / 100, 3)
    lines.append({"id": lid, "spk": spk, "s": round(t, 3), "e": round(t + len(x) / SR, 3), "words": ws, "m": mouth(x)}); t += len(x) / SR
out.append(np.zeros(int(TAIL * SR))); t += TAIL
v = np.concatenate(out); sf.write("public/audio/vo2.wav", v.astype(np.float32), SR, subtype="PCM_16")
json.dump({"duration": round(t, 3), "lines": lines}, open("src/films/kesebelas2/lines.json", "w"), ensure_ascii=False, indent=0)
print("total", round(t, 2), "puncak", round(float(abs(v).max()), 2)); print("  ".join(f"{l['id']}:{l['s']:.2f}-{l['e']:.2f}" for l in lines))
