"""Naskah berubah atau VO direkam ulang: pindahkan semua penanda kata s("kata", n) dan a_("kata", n) ke naskah baru.
  python scripts/pindah_penanda.py <naskah_lama.txt> [voice/naskah.txt] [--ganti ganti.json] [--tulis]
Tanpa --tulis cuma melapor. Kata yang hilang dari naskah baru HARUS ditunjuk di ganti.json: {"kata#n": "tiga kata berurutan@1"} = kata ke-1 (mulai 0) dari frasa itu di naskah baru.
Baca seluruh laporan [lama] -> [baru]: kalimat yang ditulis ulang kadang cocok ke kata yang salah. Sesudahnya: npx tsc --noEmit, node scripts/cek_cerita.mjs, lalu cocokkan teks layar dengan kalimat barunya."""
import difflib, json, os, re, sys
AK = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); BERKAS = ["src/film/story.ts", "src/film/adegan.ts", "src/film/teks.tsx", "audio/acara.py"]
A = sys.argv[1:]; tulis = "--tulis" in A; gj = A[A.index("--ganti") + 1] if "--ganti" in A else None; P = [v for v in A if not v.startswith("--") and v != gj]
n_ = lambda s: re.sub(r"[^a-z0-9]", "", s.lower()); baca = lambda f: [n_(k) for k in open(f, encoding="utf-8").read().split()]
a, b = baca(P[0]), baca(P[1] if len(P) > 1 else os.path.join(AK, "voice", "naskah.txt")); M = {i + k: j + k for i, j, n in difflib.SequenceMatcher(None, a, b, False).get_matching_blocks() for k in range(n)}
def tunjuk(v):
    f, _, o = v.partition("@"); f = [n_(k) for k in f.split()]; I = [i for i in range(len(b) - len(f) + 1) if b[i:i + len(f)] == f]
    if len(I) != 1: sys.exit(f"frasa '{v}' ada {len(I)}x di naskah baru, harus tepat 1x")
    return I[0] + int(o or 0)
G = {k: tunjuk(v) for k, v in (json.load(open(gj, encoding="utf-8")) if gj else {}).items()}; hilang, lapor = {}, []
def ganti(m):
    w, n = n_(m[2]), int(m[4] or 1); I = [i for i, k in enumerate(a) if k == w]
    if len(I) < n: hilang[f"{w}#{n}"] = "tidak ada di naskah lama"; return m[0]
    i = I[n - 1]; j = G.get(f"{w}#{n}", M.get(i))
    if j is None: hilang[f"{w}#{n}"] = " ".join(a[max(0, i - 3):i + 4]); return m[0]
    k = b[:j + 1].count(b[j]); x, y = " ".join(a[max(0, i - 2):i + 3]), " ".join(b[max(0, j - 2):j + 3])
    if x != y: lapor.append(f"{w}#{n} [{x}] -> {b[j]}#{k} [{y}]")
    return f'{m[1]}("{b[j]}"' + (f", {k}" if k > 1 or m[4] else "")
baru = {f: re.sub(r'\b(s|a_)\(\s*"([^"]+)"(?:(\s*,\s*)(\d+))?', ganti, open(os.path.join(AK, f), encoding="utf-8").read()) for f in BERKAS if os.path.exists(os.path.join(AK, f))}
print("\n".join(dict.fromkeys(lapor)))
if hilang: print("\nHILANG, tunjuk penggantinya di ganti.json:"); print("\n".join(f"  {k}: {v}" for k, v in hilang.items())); sys.exit(1)
if tulis:
    for f, t in baru.items(): open(os.path.join(AK, f), "w", encoding="utf-8").write(t)
print("ditulis" if tulis else "\nsemua penanda punya pasangan; tambah --tulis untuk menyimpan")
