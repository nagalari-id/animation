"""Benda kecil 3D berlatar transparan untuk film (pengganti gambar datar). python benda.py <folder keluar> <nama,...> [piksel] [spp]"""
from alat import *
from PIL import Image, ImageFilter
EMAS = lambda: mat("emas", "#ffb82a", 0.3, 0.35)
def kue():
    ungu, pink, krim = mat("ungu", "#7a3ad8", 0.5), mat("pink", "#e8357f", 0.5), mat("krim", "#fff2dc", 0.55); tabung(0, 0, 0, 1.32, 0.06, mat("piring", "#e6e9f2", 0.2), 1.4, 64, tumpulan=0.02)
    for y, r, h, m in ((0.06, 1.05, 0.62, ungu), (0.72, 0.68, 0.52, pink)):
        tabung(0, y, 0, r, h, m, n=64, tumpulan=0.05); tabung(0, y + h - 0.05, 0, r + 0.035, 0.11, krim, n=64, tumpulan=0.05); n = int(r * 17)
        for i in range(n): a = 6.283 * i / n; L = 0.13 + 0.1 * abs(math.sin(i * 2.3)); bola(1.0 * (r + 0.01) * math.cos(a), y + h - 0.02 - L * 0.55, (r + 0.01) * math.sin(a), 0.085, krim, L / 0.11)
        for i in range(n): a = 6.283 * (i + .5) / n; bola((r + 0.04) * math.cos(a), y + 0.07, (r + 0.04) * math.sin(a), 0.075, krim)
        for i in range(9): a = 6.283 * i / 9 + r; bola((r + 0.015) * math.cos(a), y + h * 0.42, (r + 0.015) * math.sin(a), 0.055, EMAS())
    for s, x in (("1", -0.24), ("8", 0.22)): tulisan(s, x, 1.68, 0.05, 0.86, EMAS(), 0.09); pipa([(x, 1.98, 0.05), (x, 2.08, 0.05)], 0.014, mat("sumbu", "#2a1a16", 0.9)); api(x, 2.2, 0.05, 0.075)
    return (0, 1.18, 0), 3.0
def api(x, y, z, r):
    bola(x, y, z, r, mat("api", "#ff8a1a", pijar=5), 1.9, tinta=False); bola(x, y - 0.25 * r, z + 0.5 * r, r * 0.6, mat("api2", "#ffe89a", pijar=8), 1.6, tinta=False); lampu("POINT", x, y, z + 0.25, 14, "#ffb050", 0.1)
def kado():
    ungu, emas = mat("ungu", "#6f35d4", 0.42), mat("pita", "#ffc22e", 0.3); kotak(0, 0, 0, 1.7, 1.25, 1.7, ungu, 0.04); kotak(0, 1.2, 0, 1.86, 0.36, 1.86, mat("tutup", "#8a4ef0", 0.42), 0.05)
    for a, b in ((0.36, 1.74), (1.74, 0.36)): kotak(0, 0, 0, a, 1.22, b, emas, 0.01)
    for a, b in ((0.38, 1.9), (1.9, 0.38)): kotak(0, 1.19, 0, a, 0.39, b, emas, 0.02)
    for s in (-1, 1): pipa([(0, 1.6, 0), (s * 0.35, 1.75, 0), (s * 0.82, 2.25, 0), (s * 0.62, 2.45, 0), (s * 0.25, 2.1, 0), (0, 1.62, 0)], 0.1, emas); pipa([(0, 1.62, 0.1), (s * 0.3, 1.62, 0.35), (s * 0.55, 1.6, 0.75)], 0.075, emas)
    bola(0, 1.7, 0.04, 0.17, emas); return (0, 1.18, 0), 3.0
def nisan():
    batu = mat("batu", "#8e94a6", 0.85, bikin=lambda m, N, L, b: gerinjul(N, L, b, 9, 0.22)); w, h, V, F = 0.78, 1.35, [], []; T = [(-w, 0), (w, 0), (w, h)] + [(w * math.cos(a * math.pi / 14), h + w * 0.92 * math.sin(a * math.pi / 14)) for a in range(1, 14)] + [(-w, h)]; n = len(T)
    V = [(x, y, 0.17) for x, y in T] + [(x, y, -0.17) for x, y in T]; o = pasang(jala("nisan", V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]), batu); balik(o); tumpul(o, 0.05, 3); putar(o, 0, 0.1, 0); kotak(0, 0, 0, 1.95, 0.22, 0.75, batu, 0.05)
    g = mat("ukir", "#23252f", 0.9); tulisan("AQW", 0, 1.62, 0.175, 0.62, g, 0.01); tulisan("SUDAH", 0, 1.16, 0.175, 0.32, g, 0.01); tulisan("MATI?", 0, 0.84, 0.175, 0.32, g, 0.01); bola(0, -0.42, 0, 1.0, mat("rumput", "#3f8a34", 0.95, bikin=lambda m, N, L, b: gerinjul(N, L, b, 26, 0.6)), 0.55, 48)
    import random; random.seed(3)
    for i in range(90): a, r = 6.283 * random.random(), 0.55 + 0.4 * random.random(); x, z = r * math.cos(a), r * math.sin(a); y = -0.42 + 0.55 * math.sqrt(max(0, 1 - r * r)); q = 0.12 + 0.14 * random.random(); pipa([(x, y, z), (x + 0.06 * (random.random() - .5), y + q, z + 0.03)], 0.03, mat("helai", "#7ed35a", 0.8))
    return (0, 0.98, 0), 3.4
def gerinjul(N, L, b, s, k): t = N.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = s; t.inputs["Detail"].default_value = 6; u = N.new("ShaderNodeBump"); u.inputs["Strength"].default_value = k; u.inputs["Distance"].default_value = 0.05; L.new(t.outputs[0], u.inputs["Height"]); L.new(u.outputs[0], b.inputs["Normal"])
def surat():
    return email(False)
def email(silang=True):
    p, q = mat("amplop", "#f3f0ea", 0.7), mat("lipatan", "#d5cfc4", 0.75); kotak(0, 0, 0, 2.3, 1.5, 0.12, p, 0.04)
    for V, z in (([(-1.13, 0.03, 0.07), (0, 0.86, 0.1), (1.13, 0.03, 0.07)], 0), ([(-1.13, 1.47, 0.07), (1.13, 1.47, 0.07), (0, 0.62, 0.13)], 0)): o = pasang(jala("lipat", V, [(0, 1, 2)]), q if V[0][1] < 1 else p); o.modifiers.new("s", "SOLIDIFY").thickness = 0.03
    pipa([(-1.12, 1.46, 0.1), (0, 0.6, 0.15)], 0.016, mat("garis", "#8d8578", 0.8)); pipa([(1.12, 1.46, 0.1), (0, 0.6, 0.15)], 0.016, mat("garis"))
    if not silang: return (0, 0.75, 0), 2.5
    tabung(0.98, 0.18, 0.1, 0.46, 0.14, mat("merah", "#d8232c", 0.32), n=48, rx=math.pi / 2, tumpulan=0.03)
    for s in (-1, 1): pipa([(0.98 - 0.2, 0.18 - 0.2 * s, 0.28), (0.98 + 0.2, 0.18 + 0.2 * s, 0.28)], 0.062, mat("putih", "#ffffff", 0.4))
    return (0.05, 0.68, 0), 2.7
def tugas():
    y = 0
    for i, (c, w, r) in enumerate((("#c8232f", 1.9, 0.06), ("#2b62c4", 1.75, -0.08), ("#2f9a55", 1.85, 0.1), ("#e8a526", 1.6, -0.05))): m = mat("bk" + c, c, 0.5); kotak(0, y, 0, w, 0.035, 1.25, m, 0.012, r); kotak(0.03, y + 0.035, 0.02, w - 0.08, 0.17, 1.2, mat("kertas", "#f5ecd8", 0.9), 0.01, r); kotak(0, y + 0.205, 0, w, 0.035, 1.25, m, 0.012, r); kotak(-w / 2 + 0.02, y, 0, 0.05, 0.24, 1.25, m, 0.02, r); y += 0.245
    a = mat("laptop", "#aeb4c2", 0.3, 0.7); kotak(0, y, 0.05, 1.5, 0.06, 1.0, a, 0.025); kotak(0, y + 0.06, 0.1, 1.3, 0.01, 0.5, mat("tombol", "#22242c", 0.5), 0.003); kotak(0, y + 0.05, -0.45, 1.5, 0.98, 0.05, a, 0.025, rx=-0.22)
    im = os.path.join(TX, "laptop.png"); bidang(0, y + 0.53, -0.525, 1.38, 0.84, mat("lcd", gambar=im, pijar=0.9), rx=-0.22)
    kotak(0.92, y + 0.62, 0.15, 0.74, 0.92, 0.02, mat("memo", "#fff3b8", 0.8), 0.004, -0.25, -0.12, -0.12); tulisan("DEADLINE", 0.935, y + 1.32, 0.14, 0.145, mat("tmerah", "#d8232c", 0.6), 0.003, ry=-0.25, rx=-0.12)
    for i in range(3): bidang(0.92, y + 1.13 - 0.14 * i, 0.145, 0.5, 0.035, mat("baris", "#8c8468", 0.9), -0.25, -0.12)
    return (0.12, 1.12, 0), 3.2
def buku():
    m, e = mat("kulit", "#a81f34", 0.45, bikin=lambda m, N, L, b: gerinjul(N, L, b, 30, 0.12)), EMAS(); R = -0.42; g = lambda x, y, z: (x * math.cos(R) + z * math.sin(R), y, -x * math.sin(R) + z * math.cos(R))
    kotak(*g(0, 0, -0.2), 1.6, 2.1, 0.08, m, 0.03, R); kotak(*g(0.02, 0.05, 0), 1.5, 2.0, 0.34, mat("kertas", "#f3e6c4", 0.9), 0.01, R); kotak(*g(0, 0, 0.2), 1.6, 2.1, 0.08, m, 0.03, R); kotak(*g(-0.8, 0, 0), 0.1, 2.1, 0.48, m, 0.045, R)
    for y in (0.3, 1.05, 1.8): kotak(*g(-0.815, y, 0), 0.11, 0.09, 0.5, e, 0.02, R)
    for sx, sy in ((1, 0), (1, 1)): kotak(*g(0.66, 0.0 if not sy else 1.8, 0.21), 0.3, 0.3, 0.09, e, 0.03, R)
    o = tabung(*g(0.05, 1.28, 0.24), 0.46, 0.06, e, n=48, rx=math.pi / 2, ry=R, tumpulan=0.02); tabung(*g(0.05, 1.28, 0.28), 0.36, 0.05, mat("dalam", "#4a1018", 0.5), n=48, rx=math.pi / 2, ry=R)
    for i in range(4): kotak(*g(0.05, 1.28 - 0.31, 0.345), 0.62 if i % 2 else 0.0001, 0.0001, 0.03, e, 0, R) if False else None
    V = []; [V.append((( 0.34 if i % 2 == 0 else 0.1) * math.cos(i * math.pi / 4), (0.34 if i % 2 == 0 else 0.1) * math.sin(i * math.pi / 4), 0.0)) for i in range(8)]; b = pasang(jala("bintang", V, [tuple(range(8))]), e); b.modifiers.new("s", "SOLIDIFY").thickness = 0.05; putar(b, *g(0.05, 1.28, 0.36), R); bola(*g(0.05, 1.28, 0.38), 0.09, mat("permata", "#5fe0ff", 0.1, pijar=0.8))
    tulisan("BOOK OF", *g(0.05, 0.6, 0.25), 0.25, e, 0.02, ry=R); tulisan("LORE", *g(0.05, 0.34, 0.25), 0.34, e, 0.02, ry=R); return (0, 1.05, 0), 2.6
def lilin():
    e = EMAS(); tabung(0, 0, 0, 0.62, 0.07, e, 0.7, 48, tumpulan=0.02); tabung(0, 0.07, 0, 0.3, 0.12, e, 0.27, 40, tumpulan=0.02)
    def lurik(m, N, L, b): t = N.new("ShaderNodeTexCoord"); s = N.new("ShaderNodeSeparateXYZ"); a = N.new("ShaderNodeMath"); a.operation = "ARCTAN2"; k = N.new("ShaderNodeMath"); k.operation = "MULTIPLY_ADD"; k.inputs[1].default_value = 0.3183; f = N.new("ShaderNodeMath"); f.operation = "FRACT"; r = N.new("ShaderNodeValToRGB"); r.color_ramp.interpolation = "CONSTANT"; r.color_ramp.elements[0].color = srgb("#e8357f"); r.color_ramp.elements[1].color = srgb("#ffc83a"); r.color_ramp.elements[1].position = 0.5; z = N.new("ShaderNodeMath"); z.operation = "MULTIPLY"; z.inputs[1].default_value = 1.7; L.new(t.outputs["Object"], s.inputs[0]); L.new(s.outputs[1], a.inputs[0]); L.new(s.outputs[0], a.inputs[1]); L.new(a.outputs[0], k.inputs[0]); L.new(s.outputs[2], z.inputs[0]); L.new(z.outputs[0], k.inputs[2]); L.new(k.outputs[0], f.inputs[0]); L.new(f.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs["Base Color"])
    tabung(0, 0.16, 0, 0.24, 1.45, mat("lurik", kasar=0.4, bikin=lurik), n=48, tumpulan=0.03); k = mat("lilin", "#fff1d0", 0.45); tabung(0, 1.56, 0, 0.255, 0.09, k, n=48, tumpulan=0.04)
    for i in range(9): a = 6.283 * i / 9; L = 0.12 + 0.13 * abs(math.sin(i * 1.7)); bola(0.225 * math.cos(a), 1.57 - L * 0.4, 0.225 * math.sin(a), 0.062, k, L / 0.075)
    pipa([(0, 1.62, 0), (0.01, 1.78, 0)], 0.018, mat("sumbu", "#2a1a16", 0.9)); api(0.01, 1.98, 0, 0.13); return (0, 1.12, 0), 2.7
def gioda():
    e = EMAS(); C = 1.15; tabung(0, C, -0.09, 1.1, 0.18, e, n=96, rx=math.pi / 2, tumpulan=0.04); tabung(0, C, 0.08, 0.93, 0.03, mat("emas2", "#e08f14", 0.4, 0.2), n=96, rx=math.pi / 2)
    for i in range(24): a = 6.283 * i / 24; bola(1.015 * math.cos(a), C + 1.015 * math.sin(a), 0.1, 0.045, mat("titik", "#ffe28a", 0.25, 0.3))
    V, F = [(0, 0, 0.26)], []; [V.append(((0.7 if i % 2 == 0 else 0.31) * math.sin(i * math.pi / 5), (0.7 if i % 2 == 0 else 0.31) * math.cos(i * math.pi / 5), 0)) for i in range(10)]; F = [(0, 1 + i, 1 + (i + 1) % 10) for i in range(10)]; o = pasang(jala("bintang", V, F), mat("permata", "#7a35f0", 0.16, 0.0, kilap=0.9)); balik(o); putar(o, 0, C + 0.13, 0.11)
    tulisan("GIoDA", 0, C - 0.66, 0.2, 0.46, mat("tulis", "#fffaf0", 0.4), 0.05); return (0, C, 0), 2.55
def hp():
    """HP Android mendatar; layar = tampilan asli AQW di HP (hp_layar.png, nama dan obrolan sudah dihapus)"""
    a, b = mat("bodi", "#23252e", 0.25, 0.6), mat("kaca", "#050507", 0.12); o = kotak(0, 0, 0, 3.62, 1.98, 0.2, a, 0.085); o.modifiers["b"].segments = 5; kotak(0, 0.07, 0.03, 3.48, 1.84, 0.18, b, 0.07); bidang(0, 0.99, 0.125, 1.7 * 2074 / 1189, 1.7, mat("layarhp", gambar="hp_layar.png", pijar=0.95, kasar=0.3))
    tabung(-1.6, 0.99, 0.12, 0.045, 0.012, mat("lensa", "#1b2436", 0.1), rx=math.pi / 2); [kotak(x, 1.97, 0, w, 0.04, 0.09, a, 0.012) for x, w in ((-0.9, 0.5), (-0.2, 0.3))]
    return (0, 0.99, 0), 4.0
def lapis(jenis):
    """ganti semua bahan jadi satu lapisan gambar: warna rata, bayangan, arah permukaan, atau nomor benda"""
    import random; random.seed(2)
    if jenis == "nomor":  # hijau murni = api (tidak dibayangi), biru murni = tulisan kecil dan rumput (tanpa garis dalam)
        for o in bpy.context.scene.objects:
            m = o.material_slots[0].name if o.material_slots else ""; o.color = (0, 1, 0, 1) if m.startswith("api") else (0, 0, 1, 1) if m.startswith(("ukir", "tmerah", "helai", "baris")) else (random.uniform(0.3, 1), random.uniform(0.1, 0.9), random.uniform(0.1, 0.9), 1)
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        N, L = m.node_tree.nodes, m.node_tree.links; b = N.get("Principled BSDF"); o = N["Material Output"]
        if not b: continue
        if jenis == "bayang": d = N.new("ShaderNodeBsdfDiffuse"); d.inputs[0].default_value = (1, 1, 1, 1); L.new(d.outputs[0], o.inputs["Surface"]); continue
        e = N.new("ShaderNodeEmission"); L.new(e.outputs[0], o.inputs["Surface"]); q = b.inputs["Base Color"]
        if jenis == "warna":
            if q.is_linked: L.new(q.links[0].from_socket, e.inputs[0])
            else: e.inputs[0].default_value = q.default_value
        elif jenis == "arah": g = N.new("ShaderNodeNewGeometry"); k = N.new("ShaderNodeVectorMath"); k.operation = "MULTIPLY_ADD"; k.inputs[1].default_value = k.inputs[2].default_value = (0.5, 0.5, 0.5); L.new(g.outputs["Normal"], k.inputs[0]); L.new(k.outputs[0], e.inputs[0])
        else: g = N.new("ShaderNodeObjectInfo"); L.new(g.outputs["Color"], e.inputs[0])
def buat(n, keluar, px, spp=16):
    """gaya gambar item AQW: warna rata tiga tingkat bertepi tajam, kilap keras, garis tinta tipis di dalam dan tebal di luar"""
    bersih(); langit("#000000", 0); c, w = globals()[n](); C = Vector(c); d = 9.0; pos = (c[0] - 1.6, c[1] + 1.5, c[2] + d); kamera(pos, c, 2 * math.degrees(math.atan(w * 1.12 / 2 / math.hypot(d, 2.2))), px, px)
    for o in list(bpy.context.scene.objects):
        if o.type == "LIGHT": bpy.data.objects.remove(o)
    S = bpy.context.scene; S.render.film_transparent = True; S.render.image_settings.color_mode = "RGBA"; S.render.image_settings.color_depth = "16"; lampu("SUN", c[0] - 5, c[1] + 7, c[2] + 6, math.pi, "#ffffff", 0.02, c); G = {}
    for k in ("bayang", "warna", "arah", "nomor"):
        lapis(k); f = os.path.join(keluar, f"_{n}_{k}.png"); S.cycles.use_denoising = False
        render(f, spp if k != "nomor" else 4, 0.0, "Standard" if k == "warna" else "Raw", "None"); im = bpy.data.images.load(f, check_existing=False); im.colorspace_settings.name = "Non-Color"; a = np.empty(px * px * 4, np.float32); im.pixels.foreach_get(a); G[k] = a.reshape(px, px, 4)[::-1].copy(); os.remove(f)
    from scipy import ndimage as nd
    A, W, B, R, I = G["warna"][..., 3], G["warna"][..., :3], G["bayang"][..., :3].mean(2), G["arah"][..., :3] * 2 - 1, G["nomor"][..., :3]; st = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1)); q = px / 760
    B = nd.median_filter(B, 3); g = st(0.2, 0.27, B)[..., None]; t = st(0.8, 0.86, B)[..., None]; lum = W.mean(2, keepdims=True)
    gelap = W * np.array([0.56, 0.5, 0.6]); terang = np.clip(W * 1.1 + 0.07, 0, 1); K = gelap * (1 - g) + W * g; K = K * (1 - t) + terang * t
    lh = np.array([-5, -6, 7.0]); lh /= np.linalg.norm(lh); vw = np.array([-1.6, -9, 1.5]); vw /= np.linalg.norm(vw); hh = lh + vw; hh /= np.linalg.norm(hh); sp = (st(0.972, 0.984, (R * hh).sum(2)) * st(0.3, 0.4, B))[..., None]; K = K + (np.array([1, 0.98, 0.88]) - K) * sp * 0.75
    nyala = (I[..., 1] > 0.9) & (I[..., 0] < 0.1); K = np.where(nyala[..., None], W, K)
    # emas: pita kilap miring seperti bingkai Book of Lore
    r, gg, b = W[..., 0], W[..., 1], W[..., 2]; emas = ((r > 0.8) & (gg > 0.5) & (gg < 0.86) & (b < 0.5) & ~nyala); yy, xx = np.mgrid[0:px, 0:px]; u = (xx + yy * 0.7) / q; pita = ((u % 170) < 26) | (((u + 40) % 170) < 9); m = (emas & pita & (B > 0.24))[..., None]; K = np.where(m, K + (np.array([1, 0.95, 0.6]) - K) * 0.8, K)
    def tepi(X, bt, rad):
        X = np.where(A[..., None] > 0.5, X, 0); e = np.zeros(A.shape)
        for g in ((0, 1), (1, 0), (1, 1), (1, -1)): e = np.maximum(e, np.abs(X - np.roll(X, g, (0, 1))).max(2))
        return nd.maximum_filter((e > bt).astype(np.float32), rad)
    ink = np.maximum(tepi(I, 0.03, max(2, round(2.6 * q))), tepi(R, 0.62, max(2, round(2 * q)))); halus = nd.binary_dilation((I[..., 2] > 0.95) & (I[..., 0] < 0.05), iterations=max(2, round(3 * q))); ink = nd.gaussian_filter(ink * (1 - halus), 0.7)[..., None] * 0.92; T = np.array([0.1, 0.05, 0.04]); K = K * (1 - ink) + T * ink
    luar = nd.binary_dilation(A > 0.4, iterations=max(3, round(5.5 * q))); o = np.dstack([K * A[..., None] + T * (1 - A[..., None]), nd.gaussian_filter(luar.astype(np.float32), 0.9)]); im = Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8), "RGBA"); im = im.crop(im.getbbox()); im.save(os.path.join(keluar, n + ".webp"), quality=93, method=6); print(n, im.size)
if __name__ == "__main__":
    k = os.path.abspath(sys.argv[1]); os.makedirs(k, exist_ok=True)
    for n in sys.argv[2].split(","): _m.clear() if False else None; import alat; alat._m.clear(); buat(n, k, int(sys.argv[3]) if len(sys.argv) > 3 else 500, int(sys.argv[4]) if len(sys.argv) > 4 else 16)
