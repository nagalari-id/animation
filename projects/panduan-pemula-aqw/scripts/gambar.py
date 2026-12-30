"""Gambar asli AQW -> bahan film. Jalankan dari folder proyek dengan python yang punya numpy, scipy, opencv, pillow, onnxruntime.
  python scripts/gambar.py cari "legion revenant"          halaman wiki yang cocok
  python scripts/gambar.py wiki legion-revenant-class      isi halaman (teks + alamat gambar)
  python scripts/gambar.py unduh <alamat> <nama>           simpan ke aset/asli/<nama>.png
  python scripts/gambar.py besar <nama>                    perbesar 4x dengan model garis anime -> aset/besar/<nama>.png
  python scripts/gambar.py kisi <nama> [x0 y0 x1 y1]       gambar + kisi koordinat -> out/kisi_<nama>.png, untuk memilih titik potong
  python scripts/gambar.py boss <nama> [keluaran]          hapus latar otomatis -> public/aqw/<keluaran>.webp
  python scripts/gambar.py senjata <nama>                  pakai aset/<nama>.json -> public/aqw/senjata/<nama>.webp + senjata.json
  python scripts/gambar.py armor <nama>                    pakai aset/<nama>.json -> public/aqw/kelas/<nama>_{badan,lengan,kaki}.webp + kelas.json
  python scripts/gambar.py map <nama>                      pakai aset/<nama>.json -> public/aqw/peta/<nama>.webp (tokoh dan HUD dihapus)
  python scripts/gambar.py ikon <nama>                     ikon skill bersudut bulat -> public/aqw/ikon/<nama>.webp
Semua koordinat di aset/<nama>.json = piksel gambar wiki ASLI (sebelum diperbesar). Bentuk json: references/aset-aqw.md."""
import html, json, os, re, subprocess, sys
import numpy as np
AK = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); ASLI, BESAR, PUB, FILM = (os.path.join(AK, *p) for p in (("aset", "asli"), ("aset", "besar"), ("public", "aqw"), ("src", "film")))
MODEL = os.environ.get("MODEL_DIR") or os.path.join(os.path.expanduser("~"), ".cache", "video-aqw"); HF = "https://huggingface.co/"
ALAMAT = {"esr_anime": HF + "deepghs/imgutils-models/resolve/main/real_esrgan/RealESRGAN_x4plus_anime_6B.onnx", "isnetis": HF + "skytnt/anime-seg/resolve/main/isnetis.onnx", "lama": HF + "Carve/LaMa-ONNX/resolve/main/lama_fp32.onnx"}
for d in (ASLI, BESAR, os.path.join(AK, "out"), MODEL): os.makedirs(d, exist_ok=True)
def ambil(u, f=None):
    r = subprocess.run(["curl", "-sSfL", "--compressed", "-m", "600", u, *(["-o", f] if f else [])], capture_output=True)
    if r.returncode: sys.exit(f"gagal mengambil {u}: {r.stderr.decode()[-200:]}")
    return r.stdout.decode("utf-8", "replace")
def model(n):
    import onnxruntime as ort
    f = os.path.join(MODEL, n + ".onnx")
    if not os.path.exists(f): print("mengunduh model", n, flush=True); ambil(ALAMAT[n], f + ".x"); os.rename(f + ".x", f)
    o = ort.SessionOptions(); o.intra_op_num_threads = int(os.environ.get("UTAS", max(1, min(4, (os.cpu_count() or 2) - 1)))); return ort.InferenceSession(f, o, providers=["CPUExecutionProvider"])
def spek(n): return json.load(open(os.path.join(AK, "aset", n + ".json"), encoding="utf-8"))

# ---------------- wiki ----------------
def cari(q):
    """pencarian di wiki tidak aktif, jadi alamatnya ditebak dari pola penamaannya"""
    from concurrent.futures import ThreadPoolExecutor
    d = re.sub(r"[^a-z0-9]+", "-", q.lower().replace("'", "-")).strip("-"); L = [d] + [f"{d}-{a}" for a in ("class", "armor", "monster", "npc", "location", "shop", "quests", "quest", "weapon", "sword", "axe", "staff", "dagger", "polearm", "mace", "wand", "bow", "gun", "helm", "cape", "misc-item", "item", "0-ac", "ac", "merge", "legend", "rep", "class-0-ac", "class-ac", "class-merge")]
    ada = lambda x: subprocess.run(["curl", "-sL", "-m", "25", "-o", os.devnull, "-w", "%{http_code}", "http://aqwwiki.wikidot.com/" + x], capture_output=True, text=True).stdout == "200"
    with ThreadPoolExecutor(4) as e: H = [x for x, y in zip(L, e.map(ada, L)) if y]
    print("\n".join(H) or "tidak ada yang cocok; pakai pencarian web: site:aqwwiki.wikidot.com " + q)
def wiki(slug):
    s = ambil("http://aqwwiki.wikidot.com/" + slug.split("/")[-1]); i = s.find('id="page-content"'); j = s.find('class="page-tags"', i); s = re.sub(r"<(script|style).*?</\1>", "", s[i:j if j > 0 else None], flags=re.S)
    G = [u for u in dict.fromkeys(re.findall(r'(?:src|href)="(https?://[^"]+\.(?:png|jpe?g|gif))', s)) if "image-tags" not in u]; t = html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"<(br|/p|/li|/tr|/h\d|/div)[^>]*>", "\n", s))); print(re.sub(r"\n\s*\n+", "\n", t)[17:9000].strip()); print("\nGAMBAR:"); print("\n".join(G) or "(tidak ada)")
def unduh(u, n):
    from PIL import Image
    f = os.path.join(ASLI, n + ".x"); ambil(re.sub(r"^http:", "https:", u), f)  # wiki masih menulis http:, sedangkan imgur menolaknya
    im = Image.open(f); im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB"); im.save(os.path.join(ASLI, n + ".png")); os.remove(f); print(n, im.size, im.mode)

# ---------------- memperbesar, kisi ----------------
def baca(n, dari=BESAR):
    from PIL import Image
    f = os.path.join(dari, n + ".png")
    if dari == BESAR and not os.path.exists(f): besar(n)
    a = np.array(Image.open(f)).astype(np.float32); return a[..., :3] if a.shape[2] == 4 and a[..., 3].min() > 250 else a   # alfa penuh = tidak transparan
def perbesar(a):
    s = model("esr_anime"); i = s.get_inputs()[0].name; a = a[..., :3] / 255; H, W = a.shape[:2]; T, P = 128, 12; R = np.zeros((H * 4, W * 4, 3), np.float32); q = np.pad(a, ((P, P + T), (P, P + T), (0, 0)), "reflect" if min(H, W) > P + T else "edge")
    for y in range(0, H, T):
        for x in range(0, W, T): r = s.run(None, {i: q[y:y + T + 2 * P, x:x + T + 2 * P].transpose(2, 0, 1)[None]})[0][0].transpose(1, 2, 0)[P * 4:(P + T) * 4, P * 4:(P + T) * 4]; h, w = min(T * 4, H * 4 - y * 4), min(T * 4, W * 4 - x * 4); R[y * 4:y * 4 + h, x * 4:x * 4 + w] = r[:h, :w]
    return (R.clip(0, 1) * 255).round().astype(np.uint8)
def besar(n):
    from PIL import Image
    a = np.array(Image.open(os.path.join(ASLI, n + ".png"))).astype(np.float32)
    if a.shape[2] == 4: # transparan: warna tepi diisi putih, alfa diperbesar terpisah
        al = a[..., 3:] / 255; r = perbesar(a[..., :3] * al + 255 * (1 - al)); A = np.array(Image.fromarray(a[..., 3].astype(np.uint8)).resize((a.shape[1] * 4, a.shape[0] * 4), Image.LANCZOS)); r = np.dstack([r, A])
    else: r = perbesar(a)
    Image.fromarray(r).save(os.path.join(BESAR, n + ".png")); print(n, "diperbesar", r.shape[1], "x", r.shape[0], flush=True)
def kisi(n, *k):
    from PIL import Image, ImageDraw
    a = Image.open(os.path.join(ASLI, n + ".png")).convert("RGBA"); b = Image.new("RGBA", a.size, (150, 170, 190, 255)); b.alpha_composite(a); x0, y0, x1, y1 = map(int, k) if k else (0, 0, *a.size); z = max(1.0, min(6.0, 1500 / max(x1 - x0, y1 - y0))); c = b.crop((x0, y0, x1, y1)).resize((int((x1 - x0) * z), int((y1 - y0) * z)), Image.LANCZOS).convert("RGB"); d = ImageDraw.Draw(c, "RGBA"); st = 10 if x1 - x0 <= 260 else 20
    for x in range(-(-x0 // st) * st, x1, st): t = x % (st * 5) == 0; d.line([((x - x0) * z, 0), ((x - x0) * z, c.height)], fill=(255, 0, 60, 170 if t else 60)); t and d.text(((x - x0) * z + 2, 2), str(x), fill=(255, 0, 60, 255), stroke_width=2, stroke_fill="white")
    for y in range(-(-y0 // st) * st, y1, st): t = y % (st * 5) == 0; d.line([(0, (y - y0) * z), (c.width, (y - y0) * z)], fill=(0, 60, 255, 170 if t else 60)); t and d.text((2, (y - y0) * z + 2), str(y), fill=(0, 60, 255, 255), stroke_width=2, stroke_fill="white")
    f = os.path.join(AK, "out", f"kisi_{n}.png"); c.save(f); print(f, "satu petak =", st, "piksel asli")

# ---------------- memotong ----------------
S = 4
def poli(L, sh):
    from PIL import Image, ImageDraw
    m = Image.new("L", (sh[1], sh[0])); d = ImageDraw.Draw(m); L = L if L and isinstance(L[0][0], (list, tuple)) else [L]
    for P in L: d.polygon([(x * S, y * S) for x, y in P], fill=255)
    return np.array(m) > 127
def gumpal(m, n):
    from scipy.ndimage import label
    L, _ = label(m); s = np.bincount(L.ravel()); s[0] = 0; return s[L] > n
def latar(im, cara, batas=None, benih=()):
    """topeng latar: alfa (png transparan) | putih | luar (putih yang tersambung ke tepi gambar, untuk armor yang bagian dalamnya juga putih; benih = titik di celah tertutup, mis. ketiak) | rata (langit/warna polos, dibaca dari tepi kiri-kanan tiap baris) | kanan (sama, tapi hanya tepi kanan: kiri ada rumput) | model (jaringan pemisah tokoh)"""
    from scipy.ndimage import binary_dilation, binary_opening, gaussian_filter1d
    if im.shape[2] == 4 and cara in (None, "alfa"): return im[..., 3] < 100
    rgb = im[..., :3]; cara = cara or ("putih" if np.median(rgb[:, :12].min(-1)) > 238 else "rata")
    if cara == "luar":
        from scipy.ndimage import label
        p = np.pad(rgb.min(-1) > (batas or 232), 1, constant_values=True); L, _ = label(p); k = {L[0, 0]} | {L[int(y * S) + 1, int(x * S) + 1] for x, y in benih} - {0}; return binary_dilation(np.isin(L, list(k))[1:-1, 1:-1], iterations=2)
    if cara == "putih": return binary_dilation(gumpal(rgb.min(-1) > (batas or 240), 900), iterations=2)
    if cara in ("rata", "kanan"): t = np.median(rgb[:, -40:-8] if cara == "kanan" else np.concatenate([rgb[:, 8:40], rgb[:, -40:-8]], 1), 1); return binary_dilation(gumpal(binary_opening(np.abs(rgb - gaussian_filter1d(t, 8, axis=0)[:, None]).max(-1) < (batas or 11), iterations=2), 700), iterations=1)
    return matte(rgb) < 0.5
def matte(rgb):
    import cv2
    s = model("isnetis"); H, W = rgb.shape[:2]; k = 1024 / max(H, W); r = cv2.resize(rgb, (int(W * k), int(H * k)), interpolation=cv2.INTER_AREA) / 255; c = np.zeros((1024, 1024, 3), np.float32); y, x = (1024 - r.shape[0]) // 2, (1024 - r.shape[1]) // 2; c[y:y + r.shape[0], x:x + r.shape[1]] = r
    m = s.run(None, {s.get_inputs()[0].name: c.transpose(2, 0, 1)[None]})[0][0, 0][y:y + r.shape[0], x:x + r.shape[1]]; return cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC).clip(0, 1)
def tepi(m, r=1.5):
    from scipy.ndimage import gaussian_filter
    return np.clip((gaussian_filter(m.astype(np.float32), r) - 0.45) / 0.45, 0, 1)
def pinggir(im, al):
    """warna di pinggir diganti warna dari dalam, supaya sisa latar tidak jadi garis pucat"""
    from scipy.ndimage import binary_erosion, gaussian_filter
    d = binary_erosion(al > 0.5, iterations=4).astype(np.float32); den = gaussian_filter(d, 4)[..., None]; isi = np.stack([gaussian_filter(im[..., k] * d, 4) for k in range(3)], -1) / np.maximum(den, 1e-3); isi = np.where((d[..., None] > 0) | (den < 1e-3), im[..., :3], isi); return np.where((im[..., :3].sum(-1) < isi.sum(-1))[..., None], im[..., :3], isi)
def simpan(f, rgb, al, skala=1.0, maks=2000):
    """potong ke isinya lalu simpan webp; mengembalikan kotak [x, y, lebar, tinggi] dalam piksel wiki asli"""
    import cv2
    from PIL import Image
    o = np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8); ys, xs = np.where(o[..., 3] > 6); X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; o = o[Y0:Y1, X0:X1]; k = min(skala, maks / max(o.shape[:2])); o = cv2.resize(o, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k < 1 else o
    f = os.path.join(PUB, f + ".webp"); os.makedirs(os.path.dirname(f), exist_ok=True); Image.fromarray(o).save(f, "WEBP", quality=92, method=6, alpha_quality=100, exact=True); return [round(float(v) / S, 2) for v in (X0, Y0, X1 - X0, Y1 - Y0)], (X0, Y0, X1, Y1)
def lembar(n, F):
    from PIL import Image
    c = Image.new("RGB", (1500, 900), (110, 190, 182)); x = 10
    for f in F: i = Image.open(os.path.join(PUB, f + ".webp")).convert("RGBA"); i.thumbnail((1480 // len(F), 880)); c.paste(i, (x, 10), i); x += i.width + 10
    p = os.path.join(AK, "out", f"potong_{n}.jpg"); c.save(p, quality=90); print("lihat", p)
def catat(f, n, d):
    import fcntl  # dikunci supaya beberapa gambar.py boleh jalan bersamaan
    p = os.path.join(FILM, f)
    with open(p, "r+") as h: fcntl.flock(h, fcntl.LOCK_EX); j = json.load(h); j[n] = d; h.seek(0); json.dump(j, h); h.truncate()
    print(f, n, d)
def garis(im, P, isi=None):
    """latar mirip warna bosnya: garis luar dibuat tangan (longgar 3-6 piksel), tepinya dirapikan dengan membandingkan warna dalam dan luar garis. isi = bagian yang pasti milik bosnya (tulang tipis, gigi, mata)"""
    import cv2
    H, W = im.shape[:2]; h, w = H // 2, W // 2; a = cv2.resize(im.clip(0, 255).astype(np.uint8), (w, h), interpolation=cv2.INTER_AREA)[..., ::-1].copy(); p = cv2.resize(poli(P, im.shape).astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST); dal = cv2.erode(p, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
    m = np.where(dal > 0, cv2.GC_PR_FGD, cv2.GC_BGD).astype(np.uint8); m[(p > 0) & (dal == 0)] = cv2.GC_PR_BGD; m[cv2.resize(poli(isi, im.shape).astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST) > 0 if isi else np.zeros((h, w), bool)] = cv2.GC_FGD; luar = cv2.dilate(p, np.ones((3, 3), np.uint8), iterations=60); ys, xs = np.where(luar > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    q = m[y0:y1, x0:x1].copy(); cv2.grabCut(a[y0:y1, x0:x1].copy(), q, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); o = np.zeros((h, w), np.uint8); o[y0:y1, x0:x1] = np.isin(q, (cv2.GC_FGD, cv2.GC_PR_FGD)); o = cv2.morphologyEx(o, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    return cv2.GaussianBlur(cv2.resize(o.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR), (0, 0), 1.6)
def sisi(im, al, c):
    """Tokoh AQW punya sisi belakang hitam pekat (lengan, kaki, sayap): itu badannya, JANGAN terpotong. Semua kunci = daftar poligon longgar:
    hitam: piksel hitam pekat (<= ambang, bawaan 9) di dalamnya ikut badan | isi: pasti badan | warna: [[garis, [r,g,b], selisih]] buang warna latar itu di dalam garis (celah jari) | nyala: warna menyala ikut badan | bukanhitam: gumpalan hitam dibuang (latar hitam) | rumput: warna hijau latar dibuang"""
    mx, mn = im.max(-1), im.min(-1); P = lambda k: poli(c[k], im.shape)
    if "bukanhitam" in c: al = al * (1 - tepi(gumpal(P("bukanhitam") & (mx < 10), 3000)))
    if "rumput" in c: al = al * (1 - tepi(gumpal(P("rumput") & (im[..., 1] >= im[..., 0]) & (im[..., 1] - im[..., 2] > 22), 60)))
    if "biru" in c: al = al * (1 - tepi(P("biru") & (im[..., 2] - im[..., 0] > 24)))
    if "isi" in c: al = np.maximum(al, tepi(P("isi")))
    if "nyala" in c: al = np.maximum(al, tepi(gumpal(P("nyala") & ((mx - mn > 70) | (mn > 185)), 200)))
    if "hitam" in c: al = np.maximum(al, tepi(gumpal(P("hitam") & (mx <= c.get("ambang", 9)), 700)))
    return al
def tanpaHuruf(im, K):
    """nama merah yang menimpa boss: hanya hurufnya yang diganti warna sekitarnya. K = [[x0, y0, x1, y1], ...]"""
    import cv2
    for k in K:
        x0, y0, x1, y1 = [int(v * S) for v in k]; q = im[y0:y1, x0:x1, :3].clip(0, 255).astype(np.uint8); m = ((q[..., 0] > 105) & (q[..., 1] < 85) & (q[..., 0].astype(int) - q[..., 2] > 45)).astype(np.uint8); m = cv2.dilate(m, np.ones((9, 9), np.uint8), iterations=2); im[y0:y1, x0:x1, :3] = cv2.inpaint(q[..., ::-1].copy(), m, 10, cv2.INPAINT_TELEA)[..., ::-1]
    return im
def tepian(rgb, P, lebar=6, sat=30, gelap=26):
    """sisa latar pucat di pinggir garis potong: piksel berwarna redup (selisih warna < sat) dan tidak hitam (> gelap), dalam jarak lebar piksel dari garis dan menempel ke luar"""
    import cv2; from scipy.ndimage import label
    D = cv2.distanceTransform(P.astype(np.uint8), cv2.DIST_L2, 3); mx, mn = rgb.max(-1), rgb.min(-1); b = (D < lebar * S) & ((mx - mn < sat) & (mx > gelap)) & P; L, _ = label(b | ~P); return np.isin(L, np.unique(L[~P])[:]) & P & (L > 0)
def boss(n, ke=None):
    im = baca(n); c = spek(n) if os.path.exists(os.path.join(AK, "aset", n + ".json")) else {}; al = im[..., 3] / 255 if im.shape[2] == 4 and not c.get("latar") else garis(im[..., :3], c["poli"], c.get("isi")) if c.get("latar") == "garis" else np.ones(im.shape[:2], np.float32) if c.get("latar") == "poli" else tepi((im[..., :3].min(-1) > 165) & (im[..., 2] >= im[..., 0] - 2)) if c.get("latar") == "terang" else matte(im[..., :3]) if c.get("latar", "model") == "model" else tepi(~latar(im, c["latar"], c.get("batas"), c.get("benih", ())))
    if "huruf" in c: im = tanpaHuruf(im, c["huruf"])
    al = sisi(im[..., :3], al, c)
    if "poli" in c and c.get("latar") != "garis": al = al * tepi(poli(c["poli"], im.shape))
    if "buang" in c: al = al * (1 - tepi(poli(c["buang"], im.shape)))
    for p, w, t in c.get("warna", ()): al = al * (1 - tepi(gumpal(poli(p, im.shape) & (np.abs(im[..., :3] - np.array(w)).max(-1) < t), 40)))
    if "tepian" in c: al = al * (1 - tepi(tepian(im[..., :3], poli(c["poli"], im.shape), *c["tepian"])))
    m = gumpal(al > 0.3, 1500); k, _ = simpan(ke or n, pinggir(im, al), al * m, 0.6, 1600); lembar(n, [ke or n]); print("kotak di gambar asli", k)
def senjata(n):
    import cv2
    c = spek(n); im = baca(c.get("src", n)); H, W = im.shape[:2]; m = ~latar(im, c.get("latar"), c.get("batas")); m = m & poli(c["poli"], im.shape) if "poli" in c else m
    if "lubang" in c: m &= ~poli(c["lubang"], im.shape)
    if "isi" in c: m |= poli(c["isi"], im.shape) # bagian gelap yang warnanya sama dengan langit: dipaksa ikut
    if "gamma" in c: im = np.dstack([255 * (im[..., :3].clip(0, 255) / 255) ** c["gamma"], im[..., 3:]])  # senjata yang gelap diangkat supaya terbaca di HP
    m = gumpal(m, c.get("bintik", 6000)); al = tepi(m); (x0, y0), (x1, y1) = c["arah"]; R = cv2.getRotationMatrix2D((0, 0), 90 + np.degrees(np.arctan2(y1 - y0, x1 - x0)), 1.0); q = R @ np.array([[0, 0, 1], [W, 0, 1], [0, H, 1], [W, H, 1]], float).T; R[:, 2] -= q.min(1); w, h = np.ceil(q.max(1) - q.min(1)).astype(int)
    r = cv2.warpAffine(np.dstack([pinggir(im, al) * al[..., None], al]).astype(np.float32), R, (int(w), int(h)), flags=cv2.INTER_LINEAR); A = r[..., 3].clip(0, 1); _, (X0, Y0, X1, Y1) = simpan(f"senjata/{n}", r[..., :3] / np.maximum(A, 1e-3)[..., None], A, 1.0, 1800); p = R @ np.array([c["pegang"][0] * S, c["pegang"][1] * S, 1.0])
    catat("senjata.json", n, dict(px=round(float((p[0] - X0) / (X1 - X0)), 4), py=round(float(1 - (p[1] - Y0) / (Y1 - Y0)), 4), asp=round(float((X1 - X0) / (Y1 - Y0)), 4))); lembar(n, [f"senjata/{n}"])
def armor(n):
    """badan + lengan depan + kaki depan (dicerminkan jadi yang belakang). Ujung lengan dan paha dibulatkan lalu disambung kain sampai titik sendi, supaya tidak terlihat putus saat digerakkan"""
    import cv2
    from scipy.ndimage import binary_fill_holes
    c = spek(n); im = baca(c.get("src", n)); sh = im.shape; lt = latar(im, c.get("latar"), c.get("batas"), c.get("benih", ()))
    if "isi" in c: lt = lt & ~poli(c["isi"], sh)  # bagian armor yang warnanya sama dengan langit: dipaksa ikut
    if "abu" in c:
        from scipy.ndimage import binary_dilation as lebar; mn, mx = im[..., :3].min(-1), im[..., :3].max(-1); lt = lt | lebar(gumpal((mx - mn < 14) & (mn > c["abu"][0]) & (mx < c["abu"][1]), 40), iterations=4)  # latar abu yang kelihatan lewat lubang armor
    rgb = pinggir(im, tepi(~lt)); rgb = 255 * (rgb.clip(0, 255) / 255) ** c.get("gamma", 1.0); M = {k: c[k] for k in ("leher", "sol", "pusat", "bahu", "bahu2", "pegang", "pinggul")}; M["kaki2"] = c.get("kaki2", 0.95); kep = poli(c["kepala"], sh); INK = np.array([29, 16, 22], np.float32)
    for b in ("badan", "lengan", "kaki"):
        m = poli(c[b], sh) & ~lt
        if b == "badan": m &= ~kep
        m = gumpal(m, 3000); lub = binary_fill_holes(m) & ~m & ~kep; m |= lub & ~gumpal(lub, 900); al = tepi(m); q = rgb.copy()
        if b == "badan" and "balik" in c: # bagian badan yang tertutup lengan: ditebak dari sekitarnya, supaya tidak bolong saat lengannya bergerak
            from scipy.ndimage import binary_dilation, binary_erosion, gaussian_filter
            tk = poli(c["balik"], sh) & ~m; sb = (binary_erosion(m, iterations=6) & ~binary_dilation(poli(c["lengan"], sh), iterations=8)).astype(np.float32); isi = np.zeros_like(q); W = np.zeros(sh[:2], np.float32)
            for r in (6, 14, 30, 60): d = gaussian_filter(sb, r); k = (W < 1e-3) & (d > 0.02); isi[k] = (np.stack([gaussian_filter(q[..., v] * sb, r) for v in range(3)], -1) / np.maximum(d, 1e-6)[..., None])[k]; W[k] = 1
            isi = np.stack([gaussian_filter(isi[..., v], 5) for v in range(3)], -1); m |= tk; al = tepi(m); isi = np.where(binary_erosion(m, iterations=9)[..., None], isi, INK); q = np.where(tk[..., None], isi, q)
        if b != "badan": # sambungan ke sendi
            J = c["bahu"] if b == "lengan" else c["pinggul"]; r0 = int(np.where((al > .5).any(1))[0][0]); cs = np.where((al[r0 + 5 * S:r0 + 13 * S] > .5).any(0))[0]; c0, c1 = cs[0], cs[-1]; cx, L = (c0 + c1) / 2, (c1 - c0) * (0.92 if b == "lengan" else 0.8); rr = min((c1 - c0) / 2, 16 * S); Y, X = np.mgrid[0:int(rr) + 1, 0:sh[1]]
            for ex, t in ((c0 + rr, -1), (c1 - rr, 1)): k = ((X - ex) * t > 0) & ((X - ex) ** 2 + (Y - rr) ** 2 > rr * rr); al[r0:r0 + int(rr) + 1][k] = 0
            if b == "lengan" and "polos" in c: al[:int(c["polos"] * S), c0:c1 + 1] = 0  # pangkal lengan sampai baris ini diganti kain polos (warna = kain)
            a = al[r0 + 4 * S:r0 + 18 * S] > .8; col = np.clip(np.median(q[r0 + 4 * S:r0 + 18 * S][a], 0) * .95 + 6, 0, 255) if a.any() else INK + 20; col = np.array(c["kain"], np.float32) if b == "lengan" and "kain" in c else col; p1, p2 = (int(J[0] * S), int(J[1] * S)), (int(cx), int(r0 + 14 * S)); ln = lambda t, dx=0: cv2.line(np.zeros(sh[:2], np.uint8), (p1[0] - dx, p1[1]), (p2[0] - dx, p2[1]), 255, max(2, int(t)), cv2.LINE_AA) / 255.
            lu, da = ln(L + 5 * S), ln(L); sisi = np.minimum(ln(L * .34, int(L * .22)), da); k = INK * (1 - da[..., None]) + col * da[..., None]; k = k * (1 - sisi[..., None]) + np.clip(col * 1.22 + 6, 0, 255) * sisi[..., None]; q = q * al[..., None] + k * (1 - al[..., None]); al = np.maximum(al, lu)
        M[b], _ = simpan(f"kelas/{n}_{b}", q, al, 0.75)
    catat("kelas.json", n, M); lembar(n, [f"kelas/{n}_{b}" for b in ("badan", "lengan", "kaki")])
def ikon(n):
    from PIL import Image, ImageDraw
    im = Image.open(os.path.join(ASLI, n + ".png")).convert("RGB").resize((664, 616), Image.LANCZOS); g = Image.new("L", im.size); ImageDraw.Draw(g).rounded_rectangle([14, 6, 650, 610], 84, fill=255); im.putalpha(g); im.resize((166, 154), Image.LANCZOS).save(os.path.join(PUB, "ikon", n + ".webp"), "WEBP", quality=92); print("ikon", n)
def peta(n):
    """map dari tangkapan layar wiki (959 x 494): buang HUD + tokoh, ambil dari tangkapan lain atau sisi cermin, sisanya ditebak LaMa; atas +60 dan bawah +90 baris untuk layar tegak"""
    import cv2
    from PIL import Image
    c = spek(n); W, H, TOP, BOT = 959, 494, 60, 90; ses = model("lama"); out = sisa = None
    def lama(a, m): r = ses.run(None, {"image": (a.transpose(2, 0, 1)[None] / 255).astype(np.float32), "mask": m[None, None].astype(np.float32)})[0][0].transpose(1, 2, 0); return (r if r.max() > 2 else r * 255).clip(0, 255)
    for s in c["src"]:
        a = np.array(Image.open(os.path.join(ASLI, s["gambar"] + ".png")).convert("RGB").resize((W, H), Image.LANCZOS)).astype(np.float32); m = np.zeros((H, W), np.uint8)
        for b in s["buang"]: cv2.fillPoly(m, [np.array(b if isinstance(b[0], list) else [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], np.int32)], 1)
        if "topeng" in s: m |= (np.array(Image.open(os.path.join(ASLI, s["topeng"] + ".png")).convert("L")) > 127).astype(np.uint8)  # topeng jadi (959 x 494), untuk boss yang bentuknya rumit
        if out is None: out, sisa = a, m
        else: k = (sisa & (1 - m)); g = np.maximum(cv2.GaussianBlur(k.astype(np.float32), (0, 0), 1.0) * (1 - m), k)[..., None]; out = out * (1 - g) + a * g; sisa = sisa & m
    for x0, y0, x1, y1 in c.get("cermin", []): # bagian yang boleh diisi dari sisi seberang; sumbu = x kiri + x kanan
        Mx = np.float32([[-1, 0, c["sumbu"]], [0, 1, 0]]); a, b = cv2.warpAffine(out, Mx, (W, H)), cv2.warpAffine(sisa, Mx, (W, H), flags=cv2.INTER_NEAREST, borderValue=1); z = np.zeros_like(sisa); z[y0:y1, x0:x1] = 1; k = sisa & (1 - b) & z; out = np.where(k[..., None] > 0, a, out); sisa = sisa & (1 - k)
    C = cv2.copyMakeBorder(out.astype(np.float32), TOP, BOT, 0, 0, cv2.BORDER_REFLECT); M = np.zeros((H + TOP + BOT, W), np.uint8); M[TOP:TOP + H] = sisa; luar = np.ones_like(M); luar[TOP:TOP + H] = 0; N, lb, st, _ = cv2.connectedComponentsWithStats((cv2.dilate(M, np.ones((25, 25))) > 0).astype(np.uint8)); HH, WW = M.shape
    for i in sorted(range(1, N), key=lambda i: st[i][4]):
        x, y, w, h = st[i][:4]; s = int(min(max(512, 1.7 * max(w, h)), max(HH, WW))); x0, y0 = int(np.clip(x + w // 2 - s // 2, 0, max(0, WW - s))), int(np.clip(y + h // 2 - s // 2, 0, max(0, HH - s))); x1, y1 = min(WW, x0 + s), min(HH, y0 + s); q = C[y0:y1, x0:x1]; k = ((lb == i) & (M > 0))[y0:y1, x0:x1].astype(np.uint8)
        r = lama(cv2.resize(q, (512, 512), interpolation=cv2.INTER_AREA if s > 512 else cv2.INTER_LINEAR), (cv2.resize(np.maximum(M, luar)[y0:y1, x0:x1], (512, 512), interpolation=cv2.INTER_LINEAR) > 0).astype(np.uint8)); r = cv2.resize(r, (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC); a = np.maximum(cv2.GaussianBlur(k.astype(np.float32), (0, 0), 1.2), k)[..., None]; C[y0:y1, x0:x1] = q * (1 - a) + r * a; M[lb == i] = 0
    for x in range(0, W, 320):
        a = max(0, min(x - 96, W - 512))
        for y0, s0, s1 in ((0, 0, TOP), (HH - 512, 512 - BOT - c.get("bawah", 22), 512)): q0, q1 = max(0, x - a), min(512, x + 320 - a); k = np.zeros((512, 512), np.uint8); k[s0:s1, q0:] = 1; r = lama(C[y0:y0 + 512, a:a + 512], k); C[y0 + s0:y0 + s1, a + q0:a + q1] = r[s0:s1, q0:q1]
    o = perbesar(C.clip(0, 255)); os.makedirs(os.path.join(PUB, "peta"), exist_ok=True); Image.fromarray(o).resize((W * 3, HH * 3), Image.LANCZOS).save(os.path.join(PUB, "peta", n + ".webp"), "WEBP", quality=90, method=6); Image.fromarray(o).resize((W, HH)).save(os.path.join(AK, "out", f"potong_{n}.jpg")); print("lihat", os.path.join(AK, "out", f"potong_{n}.jpg"), "| tambahkan nama ini ke tempat.ts")

    tambal(n)

def tambal(n):
    """bersihkan sisa kecil di map yang sudah jadi (tanpa menghapus tokoh ulang): "tambal":[[x0,y0,x1,y1],...] di aset/<n>.json, koordinat 959 x 494. Tiap baris diisi halus dari warna di kiri dan kanan kotaknya, cocok untuk langit, dinding, dan lantai bergaris datar. "halus":[[x0,y0,x1,y1,r],...] = langit tebakan yang kotak-kotak dihaluskan. "atas": y = semua di atas baris ini digelapkan mengikuti baris itu. "abu":[[x0,y0,x1,y1],...] = bercak warna di batu/tangga abu-abu dinetralkan"""
    from PIL import Image; import cv2
    c = spek(n); T = c.get("tambal", []); Hs = c.get("halus", []); At = c.get("atas"); Ab = c.get("abu", []); f = os.path.join(PUB, "peta", n + ".webp")
    if not (T or Hs or Ab) and At is None: return
    a = np.array(Image.open(f).convert("RGB")).astype(np.float32)
    if At is not None: Y = (At + 60) * 3; a[:Y] = cv2.GaussianBlur(a[Y + 3:Y + 15].mean(0, keepdims=True), (61, 1), 20) * np.linspace(0.35, 1, Y)[:, None, None]  # langit-langit ruangan gelap: baris tambahan di atas disambung dari baris pertama map
    for x0, y0, x1, y1 in Ab:
        m = np.zeros(a.shape[:2], np.float32); m[(y0 + 60) * 3:(y1 + 60) * 3, x0 * 3:x1 * 3] = 1; m = cv2.GaussianBlur(m, (0, 0), 5)[..., None]; a = a * (1 - m) + a.mean(-1, keepdims=True) * np.array([1.02, 1.0, 0.97]) * m
    for x0, y0, x1, y1 in T:
        X0, X1, Y0, Y1 = x0 * 3, x1 * 3, (y0 + 60) * 3, (y1 + 60) * 3; L, R = a[Y0:Y1, X0 - 9:X0].mean(1), a[Y0:Y1, X1:X1 + 9].mean(1); u = np.linspace(0, 1, X1 - X0)[None, :, None]; a[Y0:Y1, X0:X1] = L[:, None] * (1 - u) + R[:, None] * u
    for x0, y0, x1, y1, r in Hs:
        m = np.zeros(a.shape[:2], np.float32); m[max(0, (y0 + 60) * 3):(y1 + 60) * 3, x0 * 3:x1 * 3] = 1; m = cv2.GaussianBlur(m, (0, 0), 24, borderType=cv2.BORDER_REPLICATE)[..., None]; h = cv2.GaussianBlur(a, (0, 0), r); h += np.random.default_rng(1).normal(0, 1.1, a.shape[:2])[..., None]; a = a * (1 - m) + h * m  # sedikit bintik supaya gradasinya tidak bergaris
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f, "WEBP", quality=92, method=6); print("ditambal", len(T), "dihaluskan", len(Hs))

if __name__ == "__main__":
    F = dict(tambal=tambal, cari=cari, wiki=wiki, unduh=unduh, besar=besar, kisi=kisi, boss=boss, senjata=senjata, armor=armor, map=peta, ikon=ikon)
    if len(sys.argv) < 3 or sys.argv[1] not in F: sys.exit(__doc__)
    F[sys.argv[1]](*sys.argv[2:])
