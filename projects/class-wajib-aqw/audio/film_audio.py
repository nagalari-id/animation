"""Campuran akhir. Jalankan dari folder audio:  python film_audio.py
Masuk: voice/voice.wav (VO; keras tiap kalimat disamakan dulu oleh scripts/ratakan.py), acara.py, dan audio/in/lagu.wav kalau user memberi lagu.
Keluar: out/mix.wav (lagu + efek) dan, kalau ada lagu, out/mix_intens.wav (ditambah drum dan dentuman), stem_*.wav, laporan.json."""
from alat_suara import *
from scipy.ndimage import maximum_filter1d, uniform_filter1d
import subprocess, sys
import acara, intens

RATA = os.path.join(ROOT, "voice", "voice_rata.wav" if getattr(acara, "RATAKAN", True) else "voice.wav")
if getattr(acara, "RATAKAN", True): subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "ratakan.py"), os.path.join(ROOT, "voice", "voice.wav"), RATA], check=True)  # semua kalimat disamakan kerasnya; waktunya tidak bergeser; acara.RATAKAN = False = VO sudah rata, dipakai apa adanya
v, sr = read_wav(RATA); v = v.mean(0)
if sr != SR: g = np.gcd(sr, SR); v = signal.resample_poly(v, SR // g, sr // g)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]; voice = st(voice); Lv = integrated(voice); puncak_vo = 20 * np.log10(np.abs(voice).max())
def limiter(x, ceil_db=-2.0, look=0.003, rel=0.08):
    g = np.minimum(1.0, dbg(ceil_db) / np.maximum(maximum_filter1d(np.max(np.abs(x), axis=0), size=2 * ns(look) + 1, mode="nearest"), 1e-9)); a = float(np.exp(-1.0 / (rel * SR))); out = np.empty_like(g); cur = 1.0
    for i, q in enumerate(g.tolist()): cur = q if q < cur else q + (cur - q) * a; out[i] = cur
    return x * out

# ---------------- musik ----------------
POLA = None
if ADA_LAGU:
    lg, ls = read_wav(LAGU); assert ls == SR, "jalankan ukur_lagu.py dulu, lagunya harus %d Hz" % SR
    pj = os.path.join(HERE, "in", "lagu.json"); assert os.path.exists(pj), "jalankan dulu: python ukur_lagu.py <berkas lagu>"
    POLA = {**json.load(open(pj)), **getattr(acara, "POLA", {})}; d0 = int(np.argmax(np.abs(lg).max(0) > 0.01)); lg = lg[:, d0:]
    if lg.shape[1] < N:   # lagu lebih pendek dari film: diulang tepat di kelipatan 32 ketukan 1/8, disambung halus 30 ms
        L = max(1, int((lg.shape[1] / SR - 0.05) // (32 * POLA["e8"]))) * 32 * POLA["e8"]; n, x = ns(L), ns(0.03); r = np.linspace(0, 1, x); music = np.zeros((2, N + n + x)); t = 0
        while t < N: q = lg[:, :n + x].copy(); q[:, -x:] *= r[::-1]; q[:, :x] *= r if t else 1; music[:, t:t + q.shape[1]] += q; t += n
        music = music[:, :N]; print(f"lagu diulang tiap {L:.2f} detik")
    else: music = lg[:, :N].copy()
    music = hp(music, 40, 2); music = music - 0.30 * bp(music, 900, 3800, 1)
    # bagian lagu yang sepi diangkat halus (paling banyak 6 dB) supaya tidak hilang di bawah VO
    m_ = np.asarray(momentary(music)); w_ = 150; m_ = np.convolve(np.pad(np.maximum(m_, -70), w_, mode="edge"), np.ones(2 * w_ + 1) / (2 * w_ + 1), mode="valid")
    g_ = np.clip(np.median(m_) - 1.5 - m_, 0, 6); music *= dbg(np.interp(np.arange(N) / SR, np.arange(len(g_)) * 0.01, g_))[None, :]
    fo_ = min(ns(getattr(acara, "PUDAR", 2.2)), N // 4); music[:, -fo_:] *= np.cos(np.linspace(0, np.pi / 2, fo_)) ** 1.2
else:
    BAL = {"bas": 0.9, "perc": 0.8, "arp": 0.75, "pad": 0.8, "brass": 0.8, "mel": 0.9}
    music = sum((BAL[n] * x for n, x in T.items()), np.zeros((2, N))); music = hp(music + 0.18 * convolve_st(music.mean(0), make_ir(1.3, 5, pre=0.016, hf=1.4))[:, :N], 35, 2)
    SEC = [*acara.SEC, (DUR, 0)] if acara.SEC[-1][0] < DUR else acara.SEC; L0 = integrated(music); gn = np.ones(N)
    for (a_, rel), (b_, _) in zip(SEC, SEC[1:]): gn[ns(a_):ns(b_)] = dbg(float(np.clip(L0 + rel - integrated(music[:, ns(a_):ns(b_)]), -7, 9)))
    kk = ns(0.06); music *= np.convolve(np.pad(gn, kk, mode="edge"), np.ones(kk) / kk, mode="same")[kk:-kk][None, :]

# ---------------- ruang untuk VO ----------------
# Musik dan efek dibagi 3 pita. Selama VO bicara, pita suara manusia (250 Hz - 5 kHz) dikosongkan jauh lebih dalam daripada bas dan desis:
# suaranya tidak ketimpa, tenaga musiknya tetap terasa. Jeda di bawah 0,35 detik dianggap masih bicara supaya musik tidak naik-turun gelisah.
duck = np.zeros(N); akhir = -9.0
for w in KATA:
    a_ = max(0, w["s"] - 0.10); a_ = akhir if a_ - akhir < 0.35 else a_; akhir = min(DUR, w["e"] + 0.12); duck[ns(max(0, a_)):ns(akhir)] = 1
duck = uniform_filter1d(duck, ns(0.16)); PITA = [signal.butter(2, 250, "lowpass", fs=SR, output="sos"), signal.butter(2, 5000, "highpass", fs=SR, output="sos")]
def sela(x, bas, tengah, atas):
    """turunkan (dB) per pita selama VO bicara"""
    lo, hi = (signal.sosfiltfilt(q, x) for q in PITA); mid = x - lo - hi
    return lo * dbg(bas * duck)[None, :] + mid * dbg(tengah * duck)[None, :] + hi * dbg(atas * duck)[None, :]
def mundur(x, vo, batas=13.0, paling=getattr(acara, "MUNDUR", 7.0)):
    """kata yang diucapkan pelan: pita suara manusia di musik turun sedikit lagi, hanya selama kata itu, sampai VO unggul <batas> dB (paling banyak <paling> dB)"""
    ukur = lambda y, b: uniform_filter1d(signal.sosfiltfilt(signal.butter(4, b, "bandpass", fs=SR, output="sos"), y) ** 2, ns(0.04)); t = np.zeros(N)
    for b in ((300, 1000), (1000, 4000)):
        pv, pm = ukur(vo.mean(0), b), ukur(x.mean(0), b)
        for w in KATA:
            i, j = ns(w["s"]), min(N, max(ns(w["e"]), ns(w["s"]) + ns(0.05))); k = 10 * np.log10((pv[i:j].mean() + 1e-12) / (pm[i:j].mean() + 1e-12)); p, q = max(0, i - ns(0.07)), min(N, j + ns(0.07)); t[p:q] = np.maximum(t[p:q], np.clip(batas - k, 0, paling))
    t = uniform_filter1d(t, ns(0.09)); lo, hi = (signal.sosfiltfilt(q, x) for q in PITA); return lo + hi + (x - lo - hi) * dbg(-t)[None, :]
bus = sum(S.values(), np.zeros((2, N))); bus = bus + 0.12 * convolve_st(bus.mean(0), make_ir(0.9, 9, pre=0.01, hf=1.2))[:, :N]; bus = hp(bus, 30, 2)
bus *= dbg(Lv - 18.0 - integrated(bus)); bus = sela(limiter(bus, puncak_vo - 10.0), -2.0, -12.0, -8.0)
music *= dbg(Lv - 15.5 + getattr(acara, "LAGU_DB", 0.0) - integrated(music)); AKHIR = dbg(-14.5 - Lv)   # satu gain tetap untuk seluruh film: VO tetap satu nada
versi = [("mix", music, None)]
if POLA:
    perang = intens.lapisan(N, music, acara, POLA); perang *= dbg(Lv - 16.5 - integrated(perang)); perang = limiter(perang, puncak_vo - 9.0); perang[:, -ns(0.5):] *= np.linspace(1, 0, ns(0.5))
    versi.append(("mix_intens", music * intens.tahan(N, acara.JEDA)[None, :], sela(perang, -1.5, -8.0, -3.0)))

# ---------------- tulis ----------------
fi, fo = ns(0.01), ns(0.12); rep = {}
for nama, lagu_, lapis in versi:
    x_ = {"stem_voice": voice, "stem_music" + ("" if lapis is None else "_i"): mundur(sela(lagu_, -3.5, -10.0, -6.0), voice), "stem_sfx": bus, **({} if lapis is None else {"stem_intens": lapis})}; x_ = {n: x * AKHIR for n, x in x_.items()}
    mix = limiter(sum(x_.values())); mix[:, :fi] *= np.linspace(0, 1, fi); mix[:, -fo:] *= np.linspace(1, 0, fo); write_wav(os.path.join(OUT, nama + ".wav"), mix)
    for n, x in x_.items(): write_wav(os.path.join(OUT, n + ".wav"), x)
    rep[nama] = {"mix_LUFS": round(float(integrated(mix)), 2), "puncak_dBTP": round(float(true_peak(mix)), 2), **{n[5:] + "_LUFS": round(float(integrated(x)), 1) for n, x in x_.items()}}
json.dump(rep, open(os.path.join(OUT, "laporan.json"), "w"), indent=1); print(json.dumps(rep, indent=1))
