"""Alat bangun ruangan 3D di Blender (bpy). Koordinat = koordinat film: x kanan, y atas, z ke arah kamera (Blender: x, -z, y)."""
import bpy, math, os, sys, numpy as np, addon_utils
from mathutils import Matrix, Vector
addon_utils.enable("cycles")
TX = os.environ["TEKSTUR"]
P = lambda x, y, z: (x, -z, y)
def bersih():
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable("cycles")
def srgb(h, k=1.0):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(k * (v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c) + (1.0,)
_m = {}
def mat(nama, warna="#888888", kasar=0.6, logam=0.0, pijar=0.0, gambar=None, bikin=None, kilap=0.4):
    if nama in _m and _m[nama].name in bpy.data.materials: return _m[nama]
    m = bpy.data.materials.new(nama); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(warna); b.inputs["Roughness"].default_value = kasar; b.inputs["Metallic"].default_value = logam; b.inputs["Specular IOR Level"].default_value = kilap
    if gambar:
        t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(gambar if os.path.isabs(gambar) else os.path.join(TX, gambar), check_existing=True); t.extension = "EXTEND"; uv = N.new("ShaderNodeUVMap"); L.new(uv.outputs[0], t.inputs[0]); L.new(t.outputs[0], b.inputs["Base Color"])
        if pijar: L.new(t.outputs[0], b.inputs["Emission Color"])
    elif pijar: b.inputs["Emission Color"].default_value = srgb(warna)
    b.inputs["Emission Strength"].default_value = pijar
    if bikin: bikin(m, N, L, b)
    _m[nama] = m; return m
AKAR = [None]
def pasang(o, m=None, tinta=True):
    if o.name not in bpy.context.scene.collection.objects and not o.users_collection: bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    o["tinta"] = tinta
    if AKAR[0]: o.parent = AKAR[0]
    return o
def jala(nama, V, F, UV=None):
    me = bpy.data.meshes.new(nama); me.from_pydata([P(*v) for v in V], [], F); me.update()
    if UV:
        u = me.uv_layers.new(name="UVMap"); i = 0
        for f in F:
            for k in range(len(f)): u.data[i].uv = UV[k % len(UV)]; i += 1
    return bpy.data.objects.new(nama, me)
def tumpul(o, r, n=2):
    if r > 0: b = o.modifiers.new("b", "BEVEL"); b.width = r; b.segments = n; b.limit_method = "ANGLE"; b.harden_normals = False
    return o
def putar(o, x, y, z, ry=0.0, rx=0.0, rz=0.0):
    """letak + putaran di koordinat film (ry = memutar terhadap sumbu tegak, positif = kiri ke belakang)"""
    C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, "Y") @ Matrix.Rotation(rx, 4, "X") @ Matrix.Rotation(rz, 4, "Z"); o.matrix_local = C @ M @ C.inverted(); return o
def kotak(x, y, z, w, h, d, m, r=0.02, ry=0.0, rx=0.0, rz=0.0, tinta=True, pusat=None):
    """kotak: x, z = tengah, y = ALAS; pusat = titik putar (x, y, z) kalau bukan tengah alas"""
    a, b, c = w / 2, h, d / 2; q = [(-a, 0, -c), (a, 0, -c), (a, 0, c), (-a, 0, c), (-a, b, -c), (a, b, -c), (a, b, c), (-a, b, c)]
    o = pasang(jala("kotak", q, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)][::1]), m, tinta); balik(o); tumpul(o, min(r, 0.45 * min(w, h, d))); return putar(o, x, y, z, ry, rx, rz)
def balik(o):
    import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
def bidang(x, y, z, w, h, m, ry=0.0, rx=0.0, rz=0.0, tinta=False):
    """persegi tegak menghadap +z (ke kamera) sebelum diputar; x, y, z = tengah"""
    a, b = w / 2, h / 2; return putar(pasang(jala("bidang", [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)]), m, tinta), x, y, z, ry, rx, rz)
def tabung(x, y, z, r, h, m, r2=None, n=28, rx=0.0, ry=0.0, rz=0.0, tumpulan=0.0, tinta=True):
    r2 = r if r2 is None else r2; V = [(r * math.cos(2 * math.pi * i / n), 0, r * math.sin(2 * math.pi * i / n)) for i in range(n)] + [(r2 * math.cos(2 * math.pi * i / n), h, r2 * math.sin(2 * math.pi * i / n)) for i in range(n)]
    o = pasang(jala("tabung", V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]), m, tinta); balik(o); halus(o); tumpul(o, tumpulan); return putar(o, x, y, z, ry, rx, rz)
def halus(o, sudut=40):
    for p in o.data.polygons: p.use_smooth = True
    o.data.set_sharp_from_angle(angle=math.radians(sudut)); return o
def bola(x, y, z, r, m, sy=1.0, n=24, tinta=True):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n // 2, radius=r); o = bpy.context.object; o.data.materials.append(m); halus(o, 180); o["tinta"] = tinta
    if AKAR[0]: o.parent = AKAR[0]
    o.matrix_local = Matrix.Translation(P(x, y, z)) @ Matrix.Diagonal((1, 1, sy, 1)); return o
def pipa(T, r, m, tinta=False, tutup=False, n=8):
    """tabung melengkung lewat titik T"""
    c = bpy.data.curves.new("pipa", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = n // 4; c.use_fill_caps = True; s = c.splines.new("NURBS" if len(T) > 3 else "POLY"); s.points.add(len(T) - 1)
    for p, q in zip(s.points, T): p.co = (*P(*q), 1)
    if len(T) > 3: s.order_u = 4; s.use_endpoint_u = True
    s.use_cyclic_u = tutup; o = bpy.data.objects.new("pipa", c); return pasang(o, m, tinta)
def tulisan(s, x, y, z, tinggi, m, tebal=0.03, garis=None, ry=0.0, font="lilita.ttf", rx=0.0, rapat=1.0):
    """tulisan berdiri menghadap kamera; garis = jari-jari tabung neon (hanya tepi huruf)"""
    c = bpy.data.curves.new("teks", "FONT"); c.body = s; c.font = bpy.data.fonts.load(os.path.join(TX, font), check_existing=True); c.size = tinggi; c.align_x = "CENTER"; c.align_y = "CENTER"; c.space_character = rapat
    if garis: c.fill_mode = "NONE"; c.bevel_depth = garis; c.bevel_resolution = 2
    else: c.extrude = tebal
    o = bpy.data.objects.new("teks", c); pasang(o, m, False)
    C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); o.matrix_local = C @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, "Y") @ Matrix.Rotation(rx, 4, "X"); return o
def lampu(jenis, x, y, z, kuat, warna, ukuran=0.3, ke=None, ukuran2=None, sudut=60, campur=0.6, sebar=None):
    l = bpy.data.lights.new("lampu", jenis); l.energy = kuat; l.color = srgb(warna)[:3]
    if jenis == "AREA": l.size = ukuran; l.shape = "RECTANGLE" if ukuran2 else "SQUARE"; l.size_y = ukuran2 or ukuran; l.spread = math.radians(sebar or 180)
    elif jenis == "SUN": l.angle = ukuran
    else: l.shadow_soft_size = ukuran
    if jenis == "SPOT": l.spot_size = math.radians(sudut); l.spot_blend = campur
    o = bpy.data.objects.new("lampu", l); bpy.context.scene.collection.objects.link(o); o.location = P(x, y, z); o["lampu"] = True
    if ke is not None: o.rotation_euler = (Vector(P(*ke)) - Vector(P(x, y, z))).to_track_quat("-Z", "Y").to_euler()
    return o
def kabut(x, y, z, w, h, d, rapat, warna="#ffffff", g=0.3):
    o = kotak(x, y, z, w, h, d, None, 0, tinta=False); o["kabut"] = True; m = bpy.data.materials.new("kabut"); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.remove(N["Principled BSDF"]); v = N.new("ShaderNodeVolumePrincipled"); v.inputs["Density"].default_value = rapat; v.inputs["Color"].default_value = srgb(warna); v.inputs["Anisotropy"].default_value = g; L.new(v.outputs[0], N["Material Output"].inputs["Volume"]); o.data.materials.clear(); o.data.materials.append(m); return o
def langit(warna, kuat):
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = srgb(warna); w.node_tree.nodes["Background"].inputs[1].default_value = kuat
def kamera(pos, ke, fov, W, H):
    """fov = sudut tegak (derajat); sama persis dengan proyektor di film (peta.json)"""
    c = bpy.data.cameras.new("k"); o = bpy.data.objects.new("k", c); bpy.context.scene.collection.objects.link(o); o.location = P(*pos); o.rotation_euler = (Vector(P(*ke)) - Vector(P(*pos))).to_track_quat("-Z", "Y").to_euler(); c.sensor_fit = "VERTICAL"; c.angle_y = math.radians(fov); c.clip_end = 200; bpy.context.scene.camera = o; S = bpy.context.scene; S.render.resolution_x = W; S.render.resolution_y = H; S.render.resolution_percentage = 100
def render(jalur, spp, pajanan=0.0, tampil="AgX", nada="AgX - Medium High Contrast", skala=100):
    S = bpy.context.scene; S.render.engine = "CYCLES"; c = S.cycles; c.device = "CPU"; S.render.threads_mode = "FIXED"; S.render.threads = int(os.environ.get("BENANG", "4")); c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 7; c.diffuse_bounces = 4; c.glossy_bounces = 3; c.volume_bounces = 0; c.sample_clamp_indirect = 6; c.sample_clamp_direct = 0; c.caustics_reflective = c.caustics_refractive = False
    for k, v in (("volume_step_rate", 4.0), ("volume_max_steps", 64), ("volume_biased", False)):
        try: setattr(c, k, v)
        except Exception: pass
    S.view_settings.view_transform = tampil
    try: S.view_settings.look = nada
    except Exception as e: print("look", e)
    S.view_settings.exposure = pajanan; S.render.resolution_percentage = skala; S.render.image_settings.file_format = "PNG"; S.render.filepath = jalur; bpy.ops.render.render(write_still=True)
def ekspor(jalur, pos, fov, asp, n=(520, 840)):
    """semua segitiga ruang (tanpa huruf neon) di koordinat film, int16 milimeter, lalu peta kedalaman n[0] x n[1] dilihat dari proyektor (uint16 milimeter, baris bawah dulu)"""
    H = []; O = [o for o in bpy.context.scene.objects if o.type in ("MESH", "CURVE", "FONT")]
    for o in O:
        for md in o.modifiers: md.show_viewport = md.type != "BEVEL"
        if o.get("kabut") or o.type == "FONT": o.hide_viewport = True
    dg = bpy.context.evaluated_depsgraph_get(); dg.update()
    for o in O:
        if o.hide_viewport: continue
        e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); M = np.array(o.matrix_world); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
        T = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", T); p = co[T]; H.append(np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1)); e.to_mesh_clear()
    A = np.round(np.concatenate(H).clip(-32, 32) * 1000).astype(np.int16); k = math.tan(math.radians(fov / 2)); Z = np.zeros((n[1], n[0]), np.uint16); o = Vector(P(*pos)); S = bpy.context.scene
    for j in range(n[1]):
        for i in range(n[0]):
            d = Vector(P((2 * (i + .5) / n[0] - 1) * k * asp, (2 * (j + .5) / n[1] - 1) * k, -1)); u, h, *_ = S.ray_cast(dg, o, d.normalized()); Z[j, i] = min(65535, round((o - h).dot(Vector(P(0, 0, 1))) * 1000)) if u else 65535
    with open(jalur, "wb") as f: f.write(np.array([len(A), n[0], n[1]], np.uint32).tobytes()); f.write(A.tobytes()); f.write(b"" if A.nbytes % 4 == 0 else b"\0\0"); f.write(Z.tobytes())
    print(jalur, len(A) // 3, "segitiga, kedalaman", Z.min(), Z.max())
