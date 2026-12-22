"""Pustaka efek suara RobMotion: rekaman asli CC0 (tools/sfx/*.ogg), penempatan stereo, gema ruang,
suasana lokasi, dan musik sintesis. Dipakai oleh tools/sfx.py tiap film.

    from sfxlib import Mix
    m = Mix(durasi)
    m.put("jepret", 12.3, -14, pan=.2, room="ruang")   # -14 = kenyaringan puncak (dB, jendela 0,1 dtk)
    m.bed("bed-hujan", 28.1, 31.2, -34)                # suasana berulang tanpa sambungan terdengar
Kenyaringan dihitung sama untuk semua klip, jadi angka dB bisa dibandingkan langsung satu dengan lain.
Patokan: dialog kira-kira -14; efek utama -20..-14; gerak kecil -34..-27; suasana -42..-34."""
import glob, os
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, resample, sosfilt
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
CLIP = {os.path.basename(f)[:-4]: f for f in glob.glob(HERE + "/sfx/*.ogg")}
_c = {}
def clip(n):
    if n not in _c: _c[n] = sf.read(CLIP[n])[0]
    return _c[n]
def filt(x, f, kind, o=2): return sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
def db(v): return 10 ** (v / 20)
_kw = butter(2, [150, 9000], "band", fs=SR, output="sos")
def loud(x, win=.1):
    """Kenyaringan puncak (dB) memakai jendela `win` dtk; bas berat dan desis tinggi dihitung lebih ringan."""
    y = sosfilt(_kw, x) + .25 * x
    n = max(1, int(win * SR)); c = np.cumsum(np.concatenate([[0], y ** 2, np.zeros(n)]))
    return 10 * np.log10(max(1e-12, (c[n:] - c[:-n]).max() / n))
def pitch(x, semi): return x if not semi else resample(x, max(8, int(len(x) / 2 ** (semi / 12))))
def _ir(t60, pre, lp, hp, seed, early):
    """Gema sintetis stereo: pantulan awal + ekor yang makin gelap."""
    r = np.random.default_rng(seed); n = int(t60 * 1.2 * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = r.standard_normal(n) * 10 ** (-3 * t / t60) * np.minimum(1, t / .012)
        x = filt(filt(x, lp, "low"), hp, "high") * .5
        for d in early: k = int((d * (1 + .13 * r.random()) + .001) * SR); x[k:k + 40] += np.hanning(40) * r.choice([-1, 1]) * np.exp(-d * 30) * 2
        out.append(np.concatenate([np.zeros(int(pre * SR)), x]))
    ir = np.stack(out, 1); return ir / np.sqrt((ir ** 2).sum(0).mean())
ROOM = {"ruang": _ir(.38, .004, 5200, 180, 1, (.006, .011, .017, .023)), "luar": _ir(.55, .03, 3000, 300, 2, (.045, .08)), "gelap": _ir(2.4, .02, 2600, 90, 3, (.013, .03, .05)), "mimpi": _ir(2.0, .02, 7000, 300, 4, (.02, .04))}
SEND = {"ruang": .30, "luar": .14, "gelap": .55, "mimpi": .55}

class Mix:
    def __init__(s, dur):
        s.N = int(SR * dur) + 1; s.dry = np.zeros((s.N, 2)); s.beds = np.zeros((s.N, 2)); s.wet = {k: np.zeros((s.N, 2)) for k in ROOM}; s.log = []; s.rng = np.random.default_rng(11)
    def _add(s, buf, i, st):
        a = max(0, -i); i = max(0, i); j = min(s.N, i + len(st) - a)
        if i < j: buf[i:j] += st[a:a + j - i]
    def put(s, x, t, level, pan=0., room="ruang", semi=0., send=None, wide=0., rev=False, name=None):
        """Letakkan klip (nama atau larik) di detik t. pan -1 kiri .. 1 kanan; `semi` geser nada; `rev` dibalik."""
        name = name or (x if isinstance(x, str) else "sintesis"); y = clip(x) if isinstance(x, str) else np.asarray(x)
        y = pitch(y, semi); y = y[::-1] if rev else y
        y = y * db(level - loud(y)); a = (pan + 1) * np.pi / 4
        st = np.stack([y * np.cos(a), y * np.sin(a)], 1) * 1.19
        if wide: k = int(.011 * SR); d = np.concatenate([np.zeros(k), y])[:len(y)]; st[:, 1] = st[:, 1] * (1 - wide) + d * wide * .84
        i = int(t * SR); s._add(s.dry, i, st)
        if room: s._add(s.wet[room], i, st * (SEND[room] if send is None else send))
        s.log.append((t, name, level))
    def bed(s, n, t0, t1, level, fi=.12, fo=.25, semi=0., lp=None, at=0.):
        """Suasana t0..t1: klip diulang dengan silang halus, kanal kiri/kanan memakai bagian berbeda (lebar)."""
        y = pitch(clip(n), semi); L = int((t1 - t0) * SR); xf = int(.6 * SR); step = len(y) - xf
        def run(off):
            out = np.zeros(L + 2 * len(y)); w = np.ones(len(y)); r = np.sqrt(np.linspace(0, 1, xf)); w[:xf] = r; w[-xf:] = r[::-1]; k = 0
            while k < L + len(y): out[k:k + len(y)] += y * w; k += step
            return out[xf + off:xf + off + L]
        o = int(at * SR) % step; a, b = run(o), run((o + step // 2) % step)
        st = np.stack([a * .85 + b * .35, b * .85 + a * .35], 1)
        if lp: st = filt(st, lp, "low")
        st *= db(level) / np.sqrt((sosfilt(_kw, st.mean(1)) ** 2).mean() + 1e-12)
        e = np.ones(L); nf, ng = min(L // 2, int(fi * SR)), min(L // 2, int(fo * SR)); e[:nf] = np.linspace(0, 1, nf); e[-ng:] *= np.linspace(1, 0, ng)
        s._add(s.beds, int(t0 * SR), st * e[:, None]); s.log.append((t0, n + f" ({t1 - t0:.1f} dtk)", level))
    def fx(s):
        out = s.dry.copy()
        for k, w in s.wet.items():
            if np.any(w): out += np.stack([fftconvolve(w[:, c], ROOM[k][:, c])[:s.N] for c in range(2)], 1)
        return out
def reverb(x, room, send):
    """Gema untuk musik mono/stereo -> stereo."""
    st = x if x.ndim == 2 else np.stack([x, x], 1)
    return st + send * np.stack([fftconvolve(st[:, c], ROOM[room][:, c])[:len(st)] for c in range(2)], 1)
def limit(x, ceil=.89, rel=.06):
    """Pembatas puncak halus (lihat ke depan 3 md) supaya dentuman tidak pecah. Desis di atas 14 kHz dipotong dulu:
    klik tajam di sana membuat AAC melonjak sampai +6 dB."""
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    x = filt(x, 14000, "low", 6)
    p = np.abs(x).max(1); g = np.minimum(1, ceil / np.maximum(p, 1e-9)); w = int(rel * SR)
    g = -maximum_filter1d(-g, w); return x * uniform_filter1d(g, w // 2)[:, None]
