"""Kamar pemain, sudut ruangan. python kamar.py <keluar.png> [skala%] [spp] [malam|pagi] [mesh.bin]"""
from alat import *
import random
SUDUT = math.radians(38)   # ruangan diputar supaya pojoknya kelihatan (dua titik lenyap)
def bangun(waktu="malam"):
    bersih(); random.seed(7); M = waktu == "malam"; langit("#1a2560" if M else "#a07ad0", 0.2 if M else 0.35)
    ak = bpy.data.objects.new("ruang", None); bpy.context.scene.collection.objects.link(ak); C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); T = Matrix.Translation((-0.35, 0, -5.0)) @ Matrix.Rotation(-SUDUT, 4, "Y"); ak.matrix_world = C @ T @ C.inverted(); AKAR[0] = ak; bpy.context.view_layer.update()
    D = lambda x, y, z: tuple(T @ Vector((x, y, z)))   # koordinat ruang -> film, untuk lampu
    # koordinat ruang: pojok di (0, 0, 0); dinding JENDELA = x = 0 (memanjang ke +z), dinding MEJA = z = 0 (memanjang ke +x)
    def papan(m, N, L, b):
        t = N.new("ShaderNodeTexCoord"); s = N.new("ShaderNodeMapping"); c = N.new("ShaderNodeTexBrick"); c.offset = 0.5; c.inputs["Color1"].default_value = srgb("#a8693f"); c.inputs["Color2"].default_value = srgb("#8a5230"); c.inputs["Mortar"].default_value = srgb("#3a2012"); c.inputs["Scale"].default_value = 1; c.inputs["Mortar Size"].default_value = 0.008; c.inputs["Brick Width"].default_value = 2.4; c.inputs["Row Height"].default_value = 0.34; L.new(t.outputs["Object"], s.inputs[0]); L.new(s.outputs[0], c.inputs[0]); L.new(c.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.3
    def garis(m, N, L, b):
        t = N.new("ShaderNodeTexCoord"); w = N.new("ShaderNodeTexWave"); w.bands_direction = "DIAGONAL"; w.inputs["Scale"].default_value = 1.4; r = N.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = srgb("#3d4f8c"); r.color_ramp.elements[1].color = srgb("#455a9c"); r.color_ramp.interpolation = "CONSTANT"; r.color_ramp.elements[1].position = 0.5; L.new(t.outputs["Object"], w.inputs[0]); L.new(w.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs["Base Color"])
    lantai, tembok, lis, plafon = mat("lantai", kilap=0.5, bikin=papan), mat("tembok", "#46599a", 0.85), mat("lis", "#efe6da", 0.5), mat("plafon", "#5a6590", 0.9)
    kayu, kayu2, hitam, putih = mat("kayu", "#b97a48", 0.42), mat("kayu2", "#7d4a2a", 0.5), mat("hitam", "#14151b", 0.35), mat("putih", "#f2efe8", 0.6); seprai, selimut, bantal = mat("seprai", "#e8e4f2", 0.9), mat("selimut", "#c23a5a", 0.95), mat("bantal", "#fff8ec", 0.95)
    kotak(5.5, -0.1, 7.5, 13, 0.1, 17, lantai, 0); kotak(5.5, 4.5, 7.5, 13, 0.1, 17, plafon, 0); kotak(5.5, 0, -0.1, 13, 4.5, 0.2, tembok, 0)
    # dinding jendela berlubang: z 1.5-3.7, y 1.35-3.55
    z0, z1, y0, y1 = 1.45, 3.75, 1.35, 3.6; [kotak(-0.1, a, (b + c) / 2, 0.2, d, c - b, tembok, 0) for a, b, c, d in ((0, 0, z0, 4.5), (0, z1, 16, 4.5), (0, z0, z1, y0), (y1, z0, z1, 4.5 - y1))]
    for a, b, c, d in ((y0 - 0.08, z0 - 0.08, z1 + 0.08, 0.1), (y1 - 0.02, z0 - 0.08, z1 + 0.08, 0.1)): kotak(0.02, a, (b + c) / 2, 0.26 if a < 2 else 0.14, d, c - b, lis, 0.02)
    for z in (z0, z1): kotak(0.02, y0, z, 0.12, y1 - y0, 0.1, lis, 0.02)
    kotak(-0.06, y0, (z0 + z1) / 2, 0.07, y1 - y0, 0.07, lis, 0.01); kotak(-0.06, (y0 + y1) / 2, (z0 + z1) / 2, 0.07, 0.07, z1 - z0, lis, 0.01)
    # langit di luar jendela
    def langitnya(m, N, L, b):
        t = N.new("ShaderNodeUVMap"); s = N.new("ShaderNodeSeparateXYZ"); r = N.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].color = srgb("#28408c" if M else "#ffd89a"); e[1].color = srgb("#070c2c" if M else "#5fa0e8"); L.new(t.outputs[0], s.inputs[0]); L.new(s.outputs[1], r.inputs[0]); L.new(r.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1.4 if M else 1.5; b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    bidang(-6, 3.4, 1.0, 16, 9, mat("langit", bikin=langitnya), math.pi / 2)
    if M:
        bola(-5.4, 4.05, -0.62, 0.42, mat("bulan", "#fff3cf", pijar=7), tinta=False)
        for i in range(46): bola(-5.8, 1.6 + 4.6 * random.random(), -5 + 9 * random.random(), 0.012 + 0.02 * random.random(), mat("bintang", "#ffffff", pijar=9), tinta=False, n=6)
    for i in range(11): h = 0.7 + 1.1 * random.random(); kotak(-5.0, -0.5, -4.4 + 0.72 * i, 0.4, h + 1.1, 0.66, mat("kota", "#0d1230" if M else "#8a6a8a", 0.9), 0, tinta=False); [bidang(-4.79, 0.2 + 0.3 * random.randint(1, 3), -4.55 + 0.72 * i + 0.28 * q, 0.1, 0.13, mat("jdl", "#ffd070", pijar=5 if M else 0.5), math.pi / 2) for q in range(2) if random.random() < 0.7 and M]
    # gorden
    def gorden(zc, w, m):
        V, F, n = [], [], 26
        for i in range(n + 1): u = i / n; x = 0.2 + 0.06 * math.sin(u * 22); V += [(x, 0.75, zc - w / 2 + w * u), (0.18 + 0.045 * math.sin(u * 22), 3.95, zc - w / 2 + w * u)]
        for i in range(n): F.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        o = pasang(jala("gorden", V, F), m, True); halus(o, 180); o.modifiers.new("s", "SOLIDIFY").thickness = 0.02
    gm = mat("gorden", "#d9793a", 0.95); gorden(z0 - 0.12, 0.6, gm); gorden(z1 + 0.12, 0.6, gm); pipa([(0.2, 3.98, z0 - 0.7), (0.2, 3.98, z1 + 0.7)], 0.035, kayu2, True); [bola(0.2, 3.98, z, 0.07, kayu2) for z in (z0 - 0.7, z1 + 0.7)]
    # kasur di bawah jendela
    bz, bl, bw = 2.75, 3.3, 1.55; kotak(0.12 + bw / 2, 0.14, bz, bw, 0.32, bl, kayu, 0.04); kotak(0.12 + bw / 2, 0, bz - bl / 2, bw + 0.08, 1.25, 0.12, kayu, 0.05); kotak(0.12 + bw / 2, 0, bz + bl / 2, bw + 0.08, 0.75, 0.12, kayu, 0.05); kotak(0.12 + bw / 2, 0.46, bz, bw - 0.08, 0.26, bl - 0.16, seprai, 0.1); kotak(0.12 + bw / 2, 0.52, bz + 0.55, bw + 0.03, 0.26, bl - 1.25, selimut, 0.1); kotak(0.12 + bw / 2, 0.7, bz - 0.12, bw + 0.02, 0.1, 0.34, mat("lipat", "#ffd9c0", 0.95), 0.05)
    kotak(0.12 + bw / 2, 0.7, bz - 1.12, 1.05, 0.22, 0.55, bantal, 0.11, 0.08, -0.25)
    # boneka frogzard kecil di kasur, bentuk sederhana
    # meja + komputer di dinding MEJA
    mx, mw = 3.05, 2.5; kotak(mx, 0.98, 0.55, mw, 0.08, 1.0, kayu, 0.02); [kotak(x, 0, z, 0.09, 0.98, 0.09, kayu2, 0.01) for x in (mx - mw / 2 + 0.08, mx + mw / 2 - 0.08) for z in (0.14, 0.96)]; kotak(mx + 0.82, 0.32, 0.55, 0.72, 0.66, 0.86, kayu2, 0.02); [kotak(mx + 0.82, 0.37 + 0.31 * i, 0.985, 0.64, 0.27, 0.02, kayu, 0.015) for i in range(2)]; [bola(mx + 0.82, 0.5 + 0.31 * i, 1.015, 0.03, mat("krom", "#d8c080", 0.25, 1.0)) for i in range(2)]
    ry = 0.34; R = lambda a, b, c: (mx - 0.22 + a * math.cos(ry) + c * math.sin(ry), b, 0.48 - a * math.sin(ry) + c * math.cos(ry)); kotak(*R(0, 1.06, 0), 0.46, 0.03, 0.3, hitam, 0.01, ry); kotak(*R(0, 1.08, -0.06), 0.08, 0.32, 0.05, hitam, 0.01, ry); kotak(*R(0, 1.24, 0), 1.34, 0.82, 0.07, hitam, 0.025, ry); bidang(*R(0, 1.655, 0.04), 1.26, 0.74, mat("layar", gambar="kota.jpg", pijar=2.6 if M else 1.3, kasar=0.2), ry)
    for q, c in enumerate(("#ffcf4a", "#4ac7ff", "#ff5d7a", "#7ce26b", "#b880ff")): bidang(*R(-0.24 + 0.12 * q, 1.345, 0.043), 0.098, 0.075, mat(f"sk{q}", c, pijar=2.2), ry)
    bidang(*R(-0.44, 1.965, 0.043), 0.3, 0.045, mat("hp", "#ff2e3a", pijar=2.4), ry); kotak(*R(0.02, 1.06, 0.36), 0.8, 0.035, 0.24, putih, 0.012, ry); kotak(*R(0.6, 1.06, 0.36), 0.12, 0.045, 0.18, putih, 0.022, ry)
    # lampu meja (hangat) dan mug, buku
    lx, lz = mx + 0.98, 0.42; tabung(lx, 1.06, lz, 0.15, 0.04, hitam, tumpulan=0.01); pipa([(lx, 1.08, lz), (lx + 0.12, 1.62, lz - 0.04)], 0.022, hitam, True); pipa([(lx + 0.12, 1.62, lz - 0.04), (lx - 0.14, 1.95, lz + 0.12)], 0.022, hitam, True); tabung(lx - 0.18, 1.8, lz + 0.15, 0.2, 0.2, mat("kap", "#e0a02a", 0.4), 0.08, rz=-0.35); bola(lx - 0.22, 1.8, lz + 0.17, 0.085, mat("bohlam", "#ffd08a", pijar=30 if M else 4), tinta=False)
    tabung(mx - 1.0, 1.06, 0.72, 0.085, 0.19, mat("mug", "#e0317f", 0.35), tumpulan=0.01); [kotak(mx + 0.62, 1.06 + 0.075 * i, 0.72, 0.42, 0.072, 0.3, mat(f"buku{i}", c, 0.6), 0.01, 0.1 * (i - 1)) for i, c in enumerate(("#2b62c4", "#d9951d", "#2f9a55"))]
    # kursi
    kx, kz, kr = mx - 0.5, 1.55, 2.75; K = lambda a, b, c: (kx + a * math.cos(kr) + c * math.sin(kr), b, kz - a * math.sin(kr) + c * math.cos(kr)); km = mat("kursi", "#c22532", 0.4); kotak(*K(0, 0.58, 0), 0.68, 0.13, 0.64, km, 0.06, kr); kotak(*K(0, 0.8, -0.32), 0.64, 0.95, 0.12, km, 0.06, kr, 0.1); tabung(kx, 0.14, kz, 0.045, 0.46, hitam)
    for q in range(5): a = q * 2 * math.pi / 5; pipa([(kx, 0.14, kz), (kx + 0.35 * math.cos(a), 0.08, kz + 0.35 * math.sin(a))], 0.028, hitam, True); bola(kx + 0.35 * math.cos(a), 0.05, kz + 0.35 * math.sin(a), 0.05, hitam)
    # poster dan rak
    bidang(1.05, 2.75, 0.015, 1.2, 1.55, mat("poster1", gambar="infinity.jpg", kasar=0.4)); [kotak(1.05, y, 0.02, 1.3, 0.05, 0.04, kayu2, 0.01) for y in (1.95, 3.5)]; bidang(4.9, 2.7, 0.015, 1.1, 1.5, mat("poster2", gambar="lair.jpg", kasar=0.4))
    kotak(mx, 2.72, 0.2, 2.3, 0.07, 0.4, kayu, 0.015); C5 = ["#c22532", "#2b62c4", "#2f9a55", "#d9951d", "#7a3fd0", "#e0e0e6"]; x = mx - 1.05
    for i in range(9): w = 0.07 + 0.05 * random.random(); h = 0.34 + 0.16 * random.random(); kotak(x + w / 2, 2.79, 0.2, w, h, 0.27, mat("bk" + str(i % 6), C5[i % 6], 0.6), 0.008); x += w + 0.008
    for i in range(3): X = mx + 0.35 + 0.32 * i; tabung(X, 2.79, 0.2, 0.09, 0.05, hitam); tabung(X, 2.84, 0.2, 0.05, 0.2, mat("piala", "#e8b52e", 0.2, 1.0), 0.1); bola(X, 3.1, 0.2, 0.06, mat("piala"))
    # lampu tumblr melintang di dinding
    T1 = [(0.06, 4.0, 5.2), (0.06, 3.86, 4.6), (0.06, 4.18, 3.9)]; T2 = [(0.1 + 0.42 * i, 4.12 - 0.16 * abs(math.sin(i * 0.9)), 0.06) for i in range(14)]; pipa(T2, 0.008, hitam)
    for i in range(27): u = i / 26 * 13; a = int(min(u, 12.99)); f = u - a; p = [T2[a][k] + (T2[a + 1][k] - T2[a][k]) * f for k in range(3)]; bola(p[0], p[1] - 0.05, p[2] + 0.02, 0.028, mat("tumblr", "#ffc06a", pijar=26 if M else 5), tinta=False, n=10)
    # karpet, sandal, ransel, bola
    tabung(2.75, 0.0, 3.6, 1.35, 0.03, mat("karpet", "#7a3f8c", 0.98), n=48, tumpulan=0.01); tabung(2.75, 0.03, 3.6, 1.08, 0.012, mat("karpet2", "#e0b060", 0.98), n=48); tabung(2.75, 0.042, 3.6, 0.9, 0.01, mat("karpet"), n=48)
    kotak(4.75, 0, 0.75, 0.75, 0.95, 0.5, mat("ransel", "#2b62c4", 0.8), 0.16, -0.2); kotak(4.72, 0.1, 1.05, 0.5, 0.45, 0.16, mat("ransel2", "#ffb52a", 0.8), 0.06, -0.2)
    # ---------- cahaya ----------
    if M:
        lampu("AREA", *D(-2.3, 4.3, 1.3), 950, "#7fa4ff", 1.7, D(3.0, 0, 4.2), 1.7, sebar=28); lampu("AREA", *D(-0.4, 2.5, 2.6), 90, "#5f86ff", 1.9, D(4, 0.6, 2.8), 2.0)
        lampu("AREA", *R2(D, R(0, 1.65, 0.12)), 60, "#8fe0ff", 1.2, R2(D, R(0, 1.3, 3)), 0.7); lampu("SPOT", *D(lx - 0.24, 1.7, lz + 0.18), 620, "#ff9a3c", 0.05, D(lx - 0.7, 0.9, lz + 0.7), sudut=130, campur=0.9); lampu("POINT", *D(lx - 0.26, 1.66, lz + 0.24), 90, "#ffa850", 0.1)
        lampu("AREA", *D(2.8, 3.9, 0.5), 90, "#ffb469", 4.6, D(2.8, 0, 1.2), 0.2); lampu("SPOT", *D(7.2, 4.1, 5.8), 420, "#ff6f8f", 0.6, D(1.2, 0.6, 3.0), sudut=60, campur=1.0)
    else:
        lampu("AREA", *D(-3.4, 4.6, 0.6), 2000, "#ffa850", 1.7, D(3.2, 0, 4.3), 1.7, sebar=24); lampu("AREA", *D(-0.4, 2.5, 2.6), 120, "#ffc890", 1.9, D(4, 0.6, 2.8), 2.0); lampu("AREA", *D(5, 4.3, 5), 70, "#d9b8ff", 3.5, D(2.5, 0, 2)); lampu("SPOT", *D(lx - 0.24, 1.7, lz + 0.18), 40, "#ffa040", 0.06, D(lx - 0.7, 0.9, lz + 0.7), sudut=130, campur=0.9)
    AKAR[0] = None; kabut(0, 0.02, -1.0, 9, 4.4, 9, 0.011 if M else 0.009, "#dfe6ff" if M else "#ffe6c8", 0.5)
def R2(D, p): return D(*p)
KAM = ((0, 1.8, 9), (0, 1.8, -8), 54, 1560, 2520)
if __name__ == "__main__":
    a = sys.argv[1:]; bangun(a[3] if len(a) > 3 else "malam"); kamera(*KAM); render(os.path.abspath(a[0]), int(a[2]) if len(a) > 2 else 48, 0.0, skala=int(a[1]) if len(a) > 1 else 30)
    if len(a) > 4: ekspor(os.path.abspath(a[4]), KAM[0], KAM[2], KAM[3] / KAM[4])
