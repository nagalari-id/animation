"""Warnet malam hari: lorong komputer, neon di dinding belakang, lantai memantul. python warnet.py <keluar.png> [skala%] [spp] x [mesh.bin]"""
from alat import *
import random
def bangun():
    bersih(); random.seed(4); langit("#0a1030", 0.05)
    # bahan
    def ubin(m, N, L, b):
        t = N.new("ShaderNodeTexCoord"); s = N.new("ShaderNodeMapping"); c = N.new("ShaderNodeTexBrick"); c.offset = 0; c.squash = 1; c.inputs["Color1"].default_value = srgb("#c9b89a"); c.inputs["Color2"].default_value = srgb("#b7a486"); c.inputs["Mortar"].default_value = srgb("#4a3c34"); c.inputs["Scale"].default_value = 1; c.inputs["Mortar Size"].default_value = 0.012; c.inputs["Brick Width"].default_value = 0.8; c.inputs["Row Height"].default_value = 0.8; L.new(t.outputs["Object"], s.inputs[0]); L.new(s.outputs[0], c.inputs[0]); L.new(c.outputs[0], b.inputs["Base Color"])
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 1.6; r = N.new("ShaderNodeMapRange"); r.inputs["To Min"].default_value = 0.1; r.inputs["To Max"].default_value = 0.34; L.new(t.outputs["Object"], n.inputs["Vector"]); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs["Roughness"])
    lantai = mat("lantai", kilap=0.6, bikin=ubin); tembok = mat("tembok", "#2c6a72", 0.75); bawah = mat("bawah", "#16343f", 0.6); plafon = mat("plafon", "#4b5866", 0.9); balok = mat("balok", "#26303c", 0.7)
    kayu, kayu2, hitam, putih, abu = mat("kayu", "#a5673a", 0.42), mat("kayu2", "#6f3f22", 0.5), mat("hitam", "#15161c", 0.35), mat("putih", "#d8dbe2", 0.42), mat("abu", "#8b92a0", 0.4)
    kursi = [mat(f"kursi{i}", c, 0.33) for i, c in enumerate(("#c22532", "#2b62c4", "#d9951d", "#2f9a55"))]; krom = mat("krom", "#c8ccd4", 0.18, 1.0)
    # ruang
    kotak(0, -0.1, -1, 9, 0.1, 26, lantai, 0); kotak(-3.55, 0, -1, 0.2, 4.7, 26, tembok, 0); kotak(3.55, 0, -1, 0.2, 4.7, 26, tembok, 0); kotak(0, 0, -10.6, 9, 4.7, 0.2, tembok, 0); kotak(0, 4.6, -1, 9, 0.1, 26, plafon, 0)
    for s in (-1, 1): kotak(s * 3.42, 0, -1, 0.08, 1.15, 26, bawah, 0.01); kotak(s * 3.4, 1.15, -1, 0.12, 0.07, 26, kayu, 0.01)
    kotak(0, 0, -10.45, 7, 1.15, 0.08, bawah, 0.01); kotak(0, 1.15, -10.43, 7, 0.07, 0.12, kayu, 0.01)
    for z in range(-10, 9, 2): kotak(0, 4.32, z + 0.4, 7.2, 0.28, 0.22, balok, 0.02)
    # lampu tabung di plafon: dingin, sebagian mati
    for i, z in enumerate((-8.6, -4.6, -0.6, 3.4)):
        k = (1.0, 0.25, 1.0, 0.5)[i]; kotak(0, 4.2, z, 0.34, 0.1, 1.7, putih, 0.02); [tabung(x, 4.17, z - 0.75, 0.035, 1.5, mat(f"tl{i}", "#bfe6ff", pijar=9 * k), rx=math.pi / 2, tinta=False) for x in (-0.09, 0.09)]
    # bilik: kiri dan kanan
    G = ["nostalgia", "lair", "kota", "shadowfall", "yulgar", "udrakath", "hutan", "alteon"]; W = ["#ffd9a0", "#ff9a5a", "#b8e6ff", "#c8ffb0"]
    for s in (-1, 1):
        for i in range(5):
            z = -1.55 - 1.95 * i; j = i * 2 + (s > 0); kotak(s * 2.72, 0.92, z, 1.36, 0.07, 1.8, kayu, 0.015); kotak(s * 3.3, 0, z, 0.1, 0.92, 1.8, kayu2, 0.01); kotak(s * 2.72, 0, z - 0.92, 1.36, 1.38, 0.06, kayu2, 0.012); kotak(s * 2.72, 1.38, z - 0.92, 1.4, 0.05, 0.1, kayu, 0.012)
            ry = -s * 0.62   # layar menoleh ke lorong dan ke kamera
            mx, mz = s * 2.72, z - 0.22; R = lambda a, b, c: (mx + a * math.cos(ry) + c * math.sin(ry), b, mz - a * math.sin(ry) + c * math.cos(ry))
            kotak(*R(0, 1.0, -0.05), 0.5, 0.1, 0.42, abu, 0.03, ry); kotak(*R(0, 1.09, -0.1), 1.02, 0.86, 0.42, putih if j % 3 else abu, 0.07, ry); kotak(*R(0, 1.2, -0.42), 0.74, 0.6, 0.4, putih if j % 3 else abu, 0.1, ry); kotak(*R(0, 1.17, 0.1), 0.9, 0.68, 0.03, hitam, 0.04, ry)
            g = mat("layar_" + G[j % 8], gambar=G[j % 8] + ".jpg", pijar=(2.6 if G[j % 8] in ("lair", "shadowfall", "udrakath") else 1.75), kasar=0.2); bidang(*R(0, 1.51, 0.121), 0.8, 0.58, g, ry)
            # papan skill dan bar HP di layar
            for q, c in enumerate(("#ffcf4a", "#4ac7ff", "#ff5d7a", "#7ce26b", "#b880ff")): bidang(*R(-0.2 + 0.1 * q, 1.265, 0.124), 0.082, 0.06, mat(f"sk{q}", c, pijar=2.2), ry)
            bidang(*R(-0.26, 1.755, 0.124), 0.22, 0.035, mat("hp", "#ff2e3a", pijar=2.4), ry)
            kotak(*R(-0.02, 0.99, 0.42), 0.68, 0.035, 0.2, putih, 0.012, ry); kotak(*R(0.45, 0.99, 0.44), 0.1, 0.04, 0.15, putih, 0.02, ry)
            if j % 2 == 0: [tabung(*R(-0.62 + 0.0, 0.99 + 0.0, 0.2), 0.075, 0.2, mat("gelas", W[j % 4], 0.3), 0.09)]; pipa([R(-0.62, 1.12, 0.2), R(-0.6, 1.3, 0.2), R(-0.52, 1.36, 0.22)], 0.012, mat("sedotan", "#ff4a5a", 0.4))
            else: pipa([R(-0.68, 1.08, 0.22), R(-0.66, 1.32, 0.2), R(-0.55, 1.4, 0.2), R(-0.44, 1.32, 0.2), R(-0.42, 1.08, 0.22)], 0.024, hitam, True); [bola(*R(x, 1.09, 0.22), 0.075, mat("busa", "#e0317f", 0.5)) for x in (-0.68, -0.42)]
            kotak(s * 3.05, 0, z + 0.5, 0.5, 0.78, 0.34, abu if j % 2 else hitam, 0.03); bola(s * 2.79, 0.6, z + 0.5, 0.022, mat("led", "#39ff7a", pijar=14), tinta=False)
            # kursi
            cx, cz, cr = s * 1.72, z + 0.42, -s * (0.75 + 0.35 * random.uniform(-1, 1)); km = kursi[(i + (s > 0) * 2) % 4]; K = lambda a, b, c: (cx + a * math.cos(cr) + c * math.sin(cr), b, cz - a * math.sin(cr) + c * math.cos(cr))
            kotak(*K(0, 0.56, 0), 0.62, 0.11, 0.6, km, 0.05, cr); kotak(*K(0, 0.72, 0.3), 0.58, 0.72, 0.1, km, 0.05, cr, -0.12); kotak(*K(0, 0.5, 0.33), 0.12, 0.4, 0.05, krom, 0.01, cr); tabung(cx, 0.14, cz, 0.04, 0.44, krom)
            for q in range(5): a = cr + q * 2 * math.pi / 5; pipa([(cx, 0.14, cz), (cx + 0.32 * math.cos(a), 0.08, cz + 0.32 * math.sin(a))], 0.025, hitam, True); bola(cx + 0.32 * math.cos(a), 0.045, cz + 0.32 * math.sin(a), 0.045, hitam)
            # cahaya layar ke meja, kursi, dan dinding
            p = R(0, 1.5, 0.35); q = R(0, 1.2, 2.0); lampu("AREA", *p, 40, ("#7fd4ff", "#ff9a4a", "#9be0ff", "#b6a0ff", "#ffc078")[j % 5], 0.7, q, 0.5)
            # poster di dinding samping
            if i < 4: bidang(s * 3.43, 2.95, z - 0.1, 1.05, 1.35, mat("poster" + str(j), gambar=("kickstarter", "nostalgia", "infinity", "udrakath", "alteon", "lair", "shadowfall", "yulgar")[j % 8] + ".jpg", kasar=0.35), -s * math.pi / 2)
    # dinding belakang: neon, kasir, pintu
    kotak(0, 2.55, -10.44, 5.3, 1.62, 0.1, hitam, 0.06); tulisan("WARNET", 0, 3.68, -10.3, 1.05, mat("neon1", "#ff2a5c", pijar=22), garis=0.028); tulisan("24 JAM", 0, 2.92, -10.3, 0.62, mat("neon2", "#2fe0ff", pijar=20), garis=0.022)
    pipa([(-2.5, 2.62, -10.3), (2.5, 2.62, -10.3)], 0.025, mat("neon3", "#ffb52a", pijar=22)); pipa([(-2.5, 4.12, -10.3), (2.5, 4.12, -10.3)], 0.025, mat("neon3")); lampu("AREA", 0, 3.4, -9.9, 260, "#ff3a6e", 4.4, (0, 0.8, -2), 1.2); lampu("AREA", 0, 2.3, -9.9, 90, "#35d8ff", 3.0, (0, 0, -4), 0.5)
    kotak(0, 0, -9.7, 2.4, 1.16, 0.6, kayu2, 0.03); kotak(0, 1.16, -9.7, 2.6, 0.08, 0.75, kayu, 0.02); bidang(0, 0.6, -9.39, 1.5, 0.62, mat("kasir", "#ffd23c", 0.4)); tulisan("KASIR", 0, 0.6, -9.37, 0.42, mat("kasirt", "#a5141f", 0.5), 0.01)
    for x, h, c in ((-0.9, 0.42, "#e0317f"), (-0.66, 0.5, "#35c07a"), (-0.42, 0.42, "#ff8a1e"), (0.75, 0.3, "#d8dbe2")): tabung(x, 1.24, -9.6, 0.1, h, mat("botol" + c, c, 0.25), 0.06)
    # cahaya dari pintu masuk di belakang kamera (hangat) dan lampu jalan dari kiri atas
    lampu("SPOT", 2.9, 4.2, 3.6, 1100, "#ff9442", 0.16, (-0.7, 0, -1.0), sudut=46, campur=0.55); lampu("SPOT", -3.0, 4.2, 0.6, 700, "#3f9cff", 0.16, (0.9, 0, -3.4), sudut=44, campur=0.5); lampu("AREA", 0, 4.05, -0.6, 45, "#bfe6ff", 0.4, (0, 0, -0.6), 1.5)
    # sandal dekat kamera, kabel
    for x, r in ((-1.62, 0.25), (-1.28, 0.05)): kotak(x, 0, 0.75, 0.2, 0.05, 0.5, mat("sandal", "#f1f4fa", 0.6), 0.09, r); pipa([(x - 0.09, 0.05, 0.78), (x, 0.13, 0.62), (x + 0.09, 0.05, 0.78)], 0.018, mat("tali", "#2b62c4", 0.5), True)
    kabut(0, 0.01, -3.5, 6.9, 4.5, 14, 0.03, "#cfe0ff", 0.45)
KAM = ((0, 1.8, 9), (0, 1.8, -8), 54, 1560, 2520)
if __name__ == "__main__":
    a = sys.argv[1:]; bangun(); kamera(*KAM); render(os.path.abspath(a[0]), int(a[2]) if len(a) > 2 else 48, 0.0, skala=int(a[1]) if len(a) > 1 else 30)
    if len(a) > 4: ekspor(os.path.abspath(a[4]), KAM[0], KAM[2], KAM[3] / KAM[4])
