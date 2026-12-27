"""Memperbaiki tempo VO: jeda antar kalimat dibuat lega dan rata, kalimat yang terburu-buru diperlambat sedikit (nada tidak berubah). Tidak pernah mempercepat.
  python scripts/tempo.py            baca voice/vo_asli.wav + voice/words_asli.json -> voice/voice.wav + voice/words.json + voice/tempo.json
  python scripts/tempo.py --lihat    hanya tabel kecepatan tiap kalimat
Aturan ada di KONSTANTA di bawah. words_asli.json = keluaran waktu_kata.py untuk VO asli."""
import json, os, re, subprocess, sys, tempfile
import numpy as np, scipy.io.wavfile as W
AK = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); V = os.path.join(AK, "voice")
SANTAI = 5.7        # suku kata per detik yang masih enak didengar; kalimat yang lebih cepat diperlambat ke sini
MAKS = 1.16         # paling banyak dipanjangkan 16%
JEDA = {"koma": (0.22, 0.38), "titik": (0.47, 0.65), "baris": (0.64, 0.85), "bagian": (1.02, 1.20), "lain": (0.0, 0.36)}  # (paling pendek, paling panjang) detik
SUKU = dict(quest=1, gold=1, boost=1, double=2, item=2, cape=1, of=1, awe=1, goddess=2, war=1, doom=1, wheel=1, xp=2, battleground=3, e=1, level=2, seven=2, circles=2, map=1, wrath=1, guard=1, honor=2, hall=1, member=2, lich=1, event=2, friday=2, the=1, archmage=2, charge=1, elemental=4, binding=2, vault=1, stun=1, counter=2, attack=2, second=2, errand=2, leery=2, contract=2, pet=1, crag=1, bamboozle=3, ac=2, diamond=2, nulgath=2, dark=1, makai=2, sigil=2, undead=2, legend=2, evil=2, dage=1, rune=1, supplies=3, to=1, spin=1, chance=1, voucher=2, grinding=2, ultra=2, warden=2, engineer=3, reset=2, drago=2, champion=3, speaker=2, awescension=3, head=1, legion=2, beast=1, legioner=3, trissa=2, arch=1, doomknight=2, armor=2, original=4, aqw=3, worst=1, nightmare=2, yulgars=2, darkons=2, gas=1, friday13th=5)
SAT = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"]
def bilang(n):
    if n < 10: return SAT[n]
    if n == 10: return "sepuluh"
    if n == 11: return "sebelas"
    if n < 20: return SAT[n - 10] + " belas"
    if n < 100: return SAT[n // 10] + " puluh" + (" " + SAT[n % 10] if n % 10 else "")
    return ("seratus" if n < 200 else SAT[n // 100] + " ratus") + (" " + bilang(n % 100) if n % 100 else "")
def suku(k):
    k = k.lower()
    if k.startswith("13th"): return 2
    if m := re.match(r"(\d+)(?:,(\d))?", k): return sum(len(re.findall(r"[aiueo]", s)) for s in (bilang(int(m[1])) + (" koma " + SAT[int(m[2])] if m[2] else "")).split())
    if k == "&": return 1
    n = 0
    for b in re.split(r"[-\s]", k):
        b = re.sub(r"[^a-z0-9]", "", b)
        if b: n += SUKU.get(b) or max(1, len(re.findall(r"ai(?!\w)|au(?!\w)|[aiueo]", b)))
    return n
def pulau(x, sr, amb=-50.0, celah=.10):
    h = int(sr * .01); n = len(x) // h; e = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-7); P = []; i = 0
    while i < n:
        if e[i] > amb:
            j = i
            while j < n and e[j] > amb: j += 1
            if P and (i - P[-1][1]) * .01 < celah: P[-1][1] = j
            else: P.append([i, j])
            i = j
        else: i += 1
    return [(a * .01, b * .01) for a, b in P if b - a >= 5], e
def cocokkan(w, P):
    """kata -> pulau suara: waktu pengenal suara sebagai petunjuk, kecepatan bicara sebagai pengecek. Lalu waktu di dalam pulau dirapikan."""
    S = np.array([suku(k["w"]) for k in w], float); N, M = len(w), len(P); K = np.r_[0, np.cumsum(S)]; C = np.full((M + 1, N + 1), 1e18); B = np.zeros((M + 1, N + 1), int); C[0, 0] = 0
    mid = np.array([k["s"] + .02 if k.get("t") else (k["s"] + min(k["e"], k["s"] + .3)) / 2 for k in w]); berat = np.array([400 if k.get("t") else 14 for k in w])
    for m in range(1, M + 1):
        a, b = P[m - 1]; d = b - a; luar = np.where(mid < a, a - mid, np.where(mid > b, mid - b, 0)) ** 2 * berat; L = np.r_[0, np.cumsum(luar)]
        for j in range(N + 1):
            lo = max(0, j - 16); c0 = C[m - 1, lo:j + 1]
            if not (c0 < 1e17).any(): continue
            s = K[j] - K[lo:j + 1]; laju = np.abs(np.log(np.maximum(s, .35) / (6.0 * d + .15))) ** 2 * 1.3 * np.minimum(1, d / .5) + (s == 0) * (0.15 + 3 * d)
            t = c0 + laju + (L[j] - L[lo:j + 1]); q = int(np.argmin(t)); C[m, j] = t[q]; B[m, j] = lo + q
    out = [None] * N; j = N; idx = [None] * N
    for m in range(M, 0, -1):
        i = B[m, j]; a, b = P[m - 1]
        if j > i:
            c = np.r_[0, np.cumsum(S[i:j])] / S[i:j].sum(); duga = a + (b - a) * c
            for k in range(i, j):
                s0 = duga[k - i]; wh = w[k]["s"]; s = wh if w[k].get("t") else a if k == i else (.5 * s0 + .5 * wh if abs(wh - s0) < .3 else s0); out[k] = [s, None]; idx[k] = m - 1
            for k in range(i, j): out[k][1] = b if k == j - 1 else None
        j = i
    for k in range(N):
        if k and out[k][0] <= out[k - 1][0] + .04: out[k][0] = out[k - 1][0] + .05
    for k in range(N):
        if out[k][1] is None: out[k][1] = out[k + 1][0]
    return [dict(w=w[k]["w"], s=float(out[k][0]), e=float(out[k][1]), p=idx[k]) for k in range(N)]
if __name__ == "__main__":
    tmp = tempfile.mkdtemp(); f = os.path.join(tmp, "a.wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(V, "vo_asli.wav"), "-ac", "1", "-c:a", "pcm_s16le", f], check=True)
    sr, x = W.read(f); x = x.astype(np.float64) / 32768; P, e = pulau(x, sr)
    baris = open(os.path.join(V, "naskah.txt"), encoding="utf-8").read().split("\n"); jenis = [] # jenis jeda sesudah tiap kata
    for i, b in enumerate(baris):
        k = b.split()
        for n, q in enumerate(k):
            j = "koma" if q[-1] in ",:" else "titik" if q[-1] in ".!?" else "lain"
            if n == len(k) - 1: j = "bagian" if i + 1 >= len(baris) or not baris[i + 1].strip() else "baris"
            jenis.append(j)
    w = json.load(open(os.path.join(V, "words_asli.json"), encoding="utf-8")); assert len(w) == len(jenis)
    if os.path.exists(os.path.join(V, "betul.json")): # koreksi tangan: {"kata#n": detik di VO asli}
        for k, s in json.load(open(os.path.join(V, "betul.json"))).items():
            n, u = k.rsplit("#", 1); I = [i for i, q in enumerate(w) if re.sub(r"[^a-z0-9]", "", q["w"].lower()) == re.sub(r"[^a-z0-9]", "", n.lower())]; w[I[int(u) - 1]].update(s=s, e=s + .1, t=1)
    w = cocokkan(w, P)
    # kalimat = kata sampai tanda baca akhir; kecepatan dihitung dari bagian bersuaranya
    K, a = [], 0
    for i, j in enumerate(jenis):
        if j != "lain" and (j != "koma" or (i + 1 < len(w) and w[i + 1]["p"] != w[i]["p"])): K.append((a, i + 1)); a = i + 1
    f = np.ones(len(P)); lihat = []
    for a, b in K:
        s = sum(suku(q["w"]) for q in w[a:b]); I = sorted({q["p"] for q in w[a:b]}); d = w[b - 1]["e"] - w[a]["s"] - sum(max(0, P[i + 1][0] - P[i][1] - .12) for i in range(I[0], I[-1])); r = s / max(.1, d); q = (s * r + 3 * 6.2) / (s + 3); g = float(np.clip((q / SANTAI) ** .75, 1, MAKS))
        for i in I: f[i] = max(f[i], g)
        lihat.append((w[a]["s"], r, g, " ".join(q["w"] for q in w[a:b])))
    if "--lihat" in sys.argv:
        for t, r, g, s in lihat: print(f"{t:7.2f}  {r:4.1f}/s  x{g:4.2f}  {s}")
        r = np.array([v[1] for v in lihat]); print("laju tengah", np.median(r).round(2), "| >6.5:", int((r > 6.5).sum()), "dari", len(r)); sys.exit()
    def lambat(y, g):
        if g < 1.015: return y
        a, b = os.path.join(tmp, "i.wav"), os.path.join(tmp, "o.wav"); W.write(a, sr, (np.clip(y, -1, 1) * 32767).astype(np.int16))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", f"rubberband=tempo={1 / g:.5f}:pitch=1:transients=smooth:detector=soft:phase=laminar:window=standard:formant=preserved:channels=together", "-c:a", "pcm_s16le", b], check=True)
        z = W.read(b)[1].astype(np.float64) / 32768; n = int(round(len(y) * g)); return np.r_[z, np.zeros(max(0, n - len(z)))][:n]
    akhir = {} # jeda setelah pulau i -> jenis
    for i in range(len(w) - 1):
        if w[i + 1]["p"] != w[i]["p"]: akhir[w[i]["p"]] = jenis[i]
    # jeda baru tiap celah; pulau tanpa kata di antaranya (napas, tawa, kaget) ikut dihitung supaya jeda totalnya tidak jadi dua kali lipat
    celah = {i: P[i + 1][0] - P[i][1] for i in range(len(P) - 1)}; baru = dict(celah); pw = sorted({q["p"] for q in w})
    for i, j in zip(pw, pw[1:]):
        lo, hi = JEDA[akhir[i]]; D = sum(P[k][1] - P[k][0] for k in range(i + 1, j)); G = sum(celah[k] for k in range(i, j)); mau = float(np.clip(G, max(min(lo, .3), lo - D), max(min(hi, .36), hi - D / 2)))
        for k in range(i, j): baru[k] = celah[k] * mau / G
    rng = np.random.default_rng(7); peta, out, T = [], [], 0.0; tepi = .045 # sisakan ekor/awal suara asli di tepi jeda
    def tambah(y, t0, t1): # potongan [t0,t1] VO asli -> posisi sekarang
        global T
        peta.append((t0, t1, T, T + len(y) / sr)); out.append(y); T += len(y) / sr
    awal = P[0][0]; lama = 0.0; tot = []
    for i, (a, b) in enumerate(P):
        a0 = max(0, a - tepi) if i else 0; b0 = min(len(x) / sr, b + tepi) if i + 1 < len(P) else len(x) / sr
        if i and a0 < P[i - 1][1] + tepi: a0 = (P[i - 1][1] + a) / 2
        if i + 1 < len(P) and P[i + 1][0] - tepi < b0: b0 = (b + P[i + 1][0]) / 2
        y = lambat(x[int(a0 * sr):int(b0 * sr)], f[i]); n = min(len(y) // 4, int(.006 * sr)); y = y.copy()
        if i: y[:n] *= np.linspace(0, 1, n)
        if i + 1 < len(P): y[-n:] *= np.linspace(1, 0, n)
        tambah(y, a0, b0)
        if i + 1 < len(P):
            g = P[i + 1][0] - b; mau = baru[i]; tot.append((akhir.get(i, "-"), g, mau))
            n = max(0, int((mau - (b0 - b) - (P[i + 1][0] - max((b + P[i + 1][0]) / 2, P[i + 1][0] - tepi))) * sr)); lama = P[i + 1][0]
            if n: z = rng.standard_normal(n) * 10 ** (-80 / 20); peta.append((b0, max(b0, P[i + 1][0] - tepi), T, T + n / sr)); out.append(z); T += n / sr
    y = np.concatenate(out); y *= min(1.0, 10 ** (-1.5 / 20) / np.abs(y).max()) # satu gain tetap, supaya puncak hasil pelambatan tidak terpotong
    W.write(os.path.join(V, "voice.wav"), sr, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    A = np.array([p[0] for p in peta] + [peta[-1][1]]); Bt = np.array([p[2] for p in peta] + [peta[-1][3]]); ke = lambda t: float(np.interp(t, A, Bt))
    kel = [{"w": q["w"], "s": round(ke(q["s"]), 3), "e": round(ke(q["e"]), 3)} for q in w]
    for i in range(1, len(kel)): kel[i]["s"] = max(kel[i]["s"], round(kel[i - 1]["s"] + .05, 3)); kel[i - 1]["e"] = min(kel[i - 1]["e"], kel[i]["s"])
    json.dump(kel, open(os.path.join(V, "words.json"), "w", encoding="utf-8"), ensure_ascii=False); json.dump({"peta": [[round(v, 4) for v in p] for p in peta], "durasi": round(T, 3)}, open(os.path.join(V, "tempo.json"), "w"))
    st = os.path.join(AK, "src", "film", "story.ts"); s = open(st, encoding="utf-8").read(); F = int(np.ceil(T * 30)) + 1; open(st, "w", encoding="utf-8").write(re.sub(r"export const TOTAL = \d+", f"export const TOTAL = {F}", s, count=1))
    print(f"panjang {len(x) / sr:.2f} -> {T:.2f} detik, TOTAL {F} frame; diperlambat {(f > 1.015).sum()} dari {len(P)} potongan, paling banyak x{f.max():.2f}")
    for j in JEDA: q = [(g, m) for k, g, m in tot if k == j]; print(f"  jeda {j:7s} {len(q):3d} buah: tengah {np.median([g for g, _ in q]):.2f} -> {np.median([m for _, m in q]):.2f}")
