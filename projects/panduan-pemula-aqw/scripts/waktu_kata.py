"""Waktu tiap kata VO -> voice/words.json (dan TOTAL di src/film/story.ts mengikuti panjang VO).
  python scripts/waktu_kata.py                          dari voice/voice.wav + voice/naskah.txt (transkrip, dicocokkan ke naskah, ditempel ke jeda)
  python scripts/waktu_kata.py --rencana                belum ada VO: waktu perkiraan dari naskah.txt, untuk pratinjau gambar
  python scripts/waktu_kata.py --lagi                   naskah.txt sudah disamakan dengan VO: cocokkan lagi tanpa mendengar ulang
  python scripts/waktu_kata.py --rapat                  tempelkan lagi awal kata ke bunyinya (setelah --ubah atau words.json lama)
  python scripts/waktu_kata.py --ubah "ultra#2=8.70" "daily=9.05"    betulkan awal kata ke-n (dalam detik), sisanya menyesuaikan
Nama sulit (Tyndarius, Apotheosis, ...) otomatis diberikan ke pengenal suara dari naskah. Model: env WHISPER (bawaan small; medium lebih teliti tetapi unduhannya 1,5 GB)."""
import difflib, json, os, re, subprocess, sys
import numpy as np
AK = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); V = os.path.join(AK, "voice"); WAV, NAS, OUT = (os.path.join(V, n) for n in ("voice.wav", "naskah.txt", "words.json")); STORY = os.path.join(AK, "src", "film", "story.ts")
n_ = lambda s: re.sub(r"[^a-z0-9]", "", s.lower()); bulat = lambda W: [{"w": w["w"], "s": round(float(w["s"]), 3), "e": round(float(w["e"]), 3)} for w in W]
def rapikan(w):
    for i in range(1, len(w)): w[i]["s"] = max(w[i]["s"], w[i - 1]["s"] + .05)
    for i in range(len(w)): w[i]["e"] = max(w[i]["e"], w[i]["s"] + .06); w[i]["e"] = min(w[i]["e"], w[i + 1]["s"]) if i + 1 < len(w) else w[i]["e"]
    return w
def tulis(w, dur=None):
    json.dump(bulat(rapikan(w)), open(OUT, "w", encoding="utf-8"), ensure_ascii=False)
    if dur and os.path.exists(STORY):
        s = open(STORY, encoding="utf-8").read(); T = int(np.ceil(dur * 30)) + 1; b = re.sub(r"export const TOTAL = \d+", f"export const TOTAL = {T}", s, count=1); open(STORY, "w", encoding="utf-8").write(b); print("TOTAL =", T, "frame =", round(T / 30, 2), "detik")
    print(" ".join(f"{x['w']}@{x['s']:.2f}" for x in w))
def suku(k): return max(1, len(re.findall(r"[aiueo]+", k.lower())) if not k.isupper() or len(k) > 5 else len(re.sub(r"\W", "", k))) if not re.search(r"\d", k) else 2 * len(re.sub(r"\D", "", k)) + 1
def rapat(w, x):
    """Awal kalimat sering tercatat 0,1-0,45 detik sebelum bunyinya (pengenal suara mulai di jeda): awal kata dipindah ke bunyi yang bertahan, kata berikutnya berbagi menurut suku kata."""
    L = 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(320) / 320, "same")[::160]) + 1e-6); geser = []
    for i in range(len(w) - 1):
        k, n = w[i], w[i + 1]; a, b = int(k["s"] * 100), int(k["e"] * 100); q = L[a:b + 60]
        if len(q) < 8: continue
        v = q > max(q.max() - 20, -52); on = next((j for j in range(len(v) - 7) if v[j:j + 7].sum() >= 5), 0)
        if on < 8 or a + on > n["e"] * 100: continue
        s = k["s"] + on / 100 - .03; geser.append(f"{k['w']} {k['s']:.2f}->{s:.2f}"); k["s"] = s; p, r = suku(k["w"]), suku(n["w"])
        if i: w[i - 1]["e"] = min(w[i - 1]["e"], s)
        if n["s"] - s < .1 * p and n["s"] - k["e"] < .08 and k["w"][-1] not in ".!?,": n["s"] = s + (n["e"] - s) * p / (p + r); k["e"] = n["s"]
        k["e"] = max(k["e"], s + .08)
    return geser
kata = open(NAS, encoding="utf-8").read().split()
if "--rencana" in sys.argv: # 5,2 suku kata per detik = tempo santai yang disetujui; jeda di tanda baca
    t, w = 0.15, []
    for k in kata: d = suku(k) / 5.2; w.append(dict(w=k, s=t, e=t + d)); t += d + (0.45 if k[-1] in ".!?" else 0.22 if k[-1] in ",:" else 0.02)
    tulis(w, t + 0.2); print("PERKIRAAN: ganti dengan waktu asli setelah VO ada"); sys.exit()
if "--ubah" in sys.argv:
    w = json.load(open(OUT, encoding="utf-8"))
    for a in sys.argv[sys.argv.index("--ubah") + 1:]:
        m = re.fullmatch(r"(.+?)(?:#(\d+))?=([\d.]+)", a); I = [i for i, x in enumerate(w) if n_(x["w"]) == n_(m[1])]
        if len(I) < int(m[2] or 1): sys.exit(f"kata {m[1]} ke-{m[2] or 1} tidak ada")
        i, s = I[int(m[2] or 1) - 1], float(m[3]); w[i].update(s=s, e=max(w[i]["e"], s + .12)); j = i - 1
        while j >= 0 and w[j]["s"] > s - .05: w[j]["s"] = s - .05 * (i - j); j -= 1
        if i: w[i - 1]["e"] = min(w[i - 1]["e"], s)
    tulis(w); sys.exit()
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", WAV, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout; x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; dur = len(x) / 16000
if dur > 600: sys.exit("VO lebih dari 10 menit: minta user membaginya jadi beberapa video")
if "--rapat" in sys.argv: w = json.load(open(OUT, encoding="utf-8")); print("DITEMPEL ke bunyi:", rapat(w, x) or "tidak ada"); tulis(w, dur); sys.exit()
from faster_whisper import WhisperModel
nama = sorted({re.sub(r"[^\w'-]", "", k) for i, k in enumerate(kata) if k[:1].isupper() and i and kata[i - 1][-1] not in ".!?"}); P = "AdventureQuest Worlds. " + ", ".join(nama)[:600]; tr = []
def dengar(alat, tipe): seg, _ = WhisperModel(os.environ.get("WHISPER", "small"), device=alat, compute_type=tipe).transcribe(x, language="id", word_timestamps=True, beam_size=5, vad_filter=False, initial_prompt=P); return [dict(w=q.word.strip(), s=q.start, e=q.end) for s in seg for q in s.words]
TR = os.path.join(V, "transkrip.json")
if "--lagi" in sys.argv and os.path.exists(TR): tr = json.load(open(TR, encoding="utf-8"))  # naskah.txt dibetulkan mengikuti VO: transkrip lama dipakai lagi, tidak perlu mendengar ulang
else:
    try: tr = dengar("cuda", "float16")
    except Exception: tr = dengar("cpu", "int8")
json.dump(bulat(tr), open(os.path.join(V, "transkrip.json"), "w", encoding="utf-8"), ensure_ascii=False)
A, B, out, beda = [n_(k) for k in kata], [n_(w["w"]) for w in tr], [None] * len(kata), []
for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, A, B, False).get_opcodes():
    if op != "equal": beda.append((" ".join(kata[i0:i1]) or "-", " ".join(w["w"] for w in tr[j0:j1]) or "-", round(float(tr[min(j0, len(tr) - 1)]["s"]), 1)))
    if op == "equal" or (op == "replace" and i1 - i0 == j1 - j0):
        for i, j in zip(range(i0, i1), range(j0, j1)): out[i] = [tr[j]["s"], tr[j]["e"]]
    elif i1 > i0:
        s = tr[j0]["s"] if j1 > j0 else tr[max(0, j0 - 1)]["e"]; e = tr[j1 - 1]["e"] if j1 > j0 else (tr[j0]["s"] if j0 < len(tr) else s + .3); L = [len(kata[i]) + 1 for i in range(i0, i1)]; c = 0
        for i, l in zip(range(i0, i1), L): out[i] = [s + (e - s) * c / sum(L), s + (e - s) * (c + l) / sum(L)]; c += l
w = [dict(w=k, s=a, e=b) for k, (a, b) in zip(kata, out)]
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", WAV, "-af", "silencedetect=noise=-38dB:d=0.1", "-f", "null", "-"], capture_output=True, text=True).stderr
J = list(zip([float(v) for v in re.findall(r"silence_start: (-?[\d.]+)", r)], [float(v) for v in re.findall(r"silence_end: ([\d.]+)", r)])); geser = []
for a, b in J: # pengenal suara sering memulai kata di tengah jeda: awal kata ditempel ke akhir jeda, kata sebelumnya berakhir di awal jeda
    if b - a < 0.16 or b > dur - 0.05: continue
    i = min(range(len(w)), key=lambda j: abs(w[j]["s"] - b) + (0.25 if w[j]["s"] < a - 0.12 else 0))
    if 0.03 < abs(w[i]["s"] - b) < 0.62 and (i == 0 or b > w[i - 1]["s"] + .05):
        if abs(w[i]["s"] - b) > 0.25: geser.append(f"{w[i]['w']} {w[i]['s']:.2f}->{b:.2f}")
        w[i]["s"] = b
        if i and w[i - 1]["e"] > a + .02 and a > w[i - 1]["s"] + .05: w[i - 1]["e"] = a
rp = rapat(w, x); tulis(w, dur); print("\nDITEMPEL ke bunyi:", rp or "tidak ada"); print("\nBEDA naskah | terdengar | detik (cek: VO melewatkan/menambah kata, atau hanya beda ejaan):"); print("\n".join(map(str, beda)) or "tidak ada"); print("\nDIGESER JAUH ke jeda (cek beberapa):", geser or "tidak ada")
sunyi = [w[i]["w"] for i in range(len(w)) if any(a <= w[i]["s"] and w[i]["e"] <= b for a, b in J)]; print("KATA YANG JATUH DI BAGIAN SUNYI (pasti salah, betulkan dengan --ubah):", sunyi or "tidak ada")
