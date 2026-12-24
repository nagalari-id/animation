"""Latar asli AQW dari screenshot wiki: hapus HUD, pemain, dan monster (gabung beberapa screenshot, cermin, lalu inpainting LaMa), tambah atas/bawah untuk 9:16.
Pakai: python -I scripts/latar_aqw.py <folder screenshot> <lama.onnx> <folder keluar> [nama ...]   (perbesar 4x: scripts/perbesar_gambar.py)"""
import sys, numpy as np, cv2, onnxruntime as ort
SRC, MODEL, OUT = sys.argv[1:4]; PILIH = sys.argv[4:]
W, H, TOP, BOT = 959, 494, 60, 90
R = lambda x0, y0, x1, y1: ("r", x0, y0, x1, y1)
P = lambda *p: ("p", *p)
E = lambda x, y, a, b: ("e", x, y, a, b)
HUD = [R(6, 8, 212, 94), R(434, 14, 528, 44), R(938, 462, 959, 494)]
# nama: [(berkas, [bagian yang dibuang])], cermin (x0,y0,x1,y1) yang boleh diisi dari sisi seberang, sumbu cermin
L = {
 "ezrajal": dict(bawah=2, src=[("ultra-ezrajal-location-02", HUD + [R(20, 200, 208, 388), R(4, 330, 50, 356), P(590, 20, 640, 30, 700, 0, 850, 0, 850, 110, 896, 195, 850, 240, 830, 310, 800, 348, 640, 348, 600, 230)]),
                      ("inn-at-the-edge-of-time-10", HUD + [R(100, 210, 280, 400), R(4, 330, 50, 356), P(450, 0, 720, 0, 752, 190, 725, 300, 680, 322, 540, 322, 500, 270, 450, 190)])], cermin=[(560, 0, 959, 262)], sumbu=955.0, sumbu2=[((560, 262, 959, 494), 959.0)]),
 "warden": dict(bawah=2, src=[("ultra-warden-location-02", HUD + [R(20, 226, 200, 384), R(4, 330, 50, 356), R(716, 50, 812, 66), P(612, 205, 690, 150, 730, 130, 745, 60, 850, 0, 875, 90, 850, 130, 959, 130, 959, 300, 850, 370, 760, 330, 690, 345, 640, 330)]),
                     ("inn-at-the-edge-of-time-11", HUD + [R(20, 206, 206, 392), R(4, 330, 50, 356), P(420, 0, 690, 0, 740, 60, 760, 100, 850, 110, 850, 200, 780, 280, 720, 240, 660, 330, 560, 290, 430, 180)])], cermin=[(560, 262, 959, 494), (0, 262, 230, 494)], sumbu=969.0),
 "engineer": dict(bawah=2, src=[("ultra-engineer-location-02", HUD + [R(52, 282, 156, 304), P(48, 300, 150, 300, 190, 350, 190, 440, 100, 440, 50, 410, 34, 350, 34, 330), R(4, 384, 52, 408), R(555, 182, 660, 300), R(540, 336, 628, 356), R(600, 278, 716, 440), R(612, 440, 700, 462), R(820, 94, 914, 112), P(706, 180, 780, 170, 810, 128, 900, 128, 959, 150, 959, 420, 860, 420, 770, 410, 770, 270, 706, 262)]),
                       ("inn-at-the-edge-of-time-12", HUD + [R(48, 282, 152, 304), P(44, 300, 146, 300, 184, 350, 184, 440, 96, 440, 46, 410, 30, 350, 30, 330), R(4, 384, 52, 408), R(608, 182, 720, 300), R(620, 336, 700, 356), R(680, 285, 800, 440), R(700, 440, 770, 470), R(822, 94, 906, 112), P(760, 180, 790, 135, 959, 128, 959, 420, 800, 420, 760, 330)])], cermin=[(560, 290, 959, 494)], sumbu=978.0),
 "papan": dict(src=[("ultra-ezrajal-location-01", HUD + [R(112, 184, 368, 442), R(10, 416, 60, 440), R(912, 422, 959, 448)])], cermin=[(100, 344, 372, 446)], sumbu=946.0),
 "jam": dict(src=[("inn-at-the-edge-of-time-09", HUD + [R(18, 186, 262, 400), R(4, 354, 40, 382), P(700, 50, 735, 56, 778, 82, 772, 92, 730, 82, 698, 66)])]),
 "inn": dict(src=[("inn-at-the-edge-of-time-01", HUD + [R(560, 226, 672, 258)])]),
 "kota": dict(src=[("battleon-town-01", HUD + [R(470, 2, 566, 28), R(494, 290, 594, 474), R(196, 262, 268, 282), R(0, 366, 40, 390), R(918, 366, 959, 390), R(520, 458, 566, 494), R(566, 254, 596, 272), R(620, 284, 652, 304)]),
                   ("battleon-town-13", HUD + [R(470, 2, 566, 28), R(395, 10, 585, 78), R(500, 310, 590, 474), R(196, 262, 268, 282), R(0, 366, 40, 390), R(918, 366, 959, 390), R(520, 458, 566, 494), R(566, 254, 596, 272), R(620, 284, 652, 304), R(280, 270, 340, 340)])]),
 "lava": dict(src=[("ultra-avatar-1", HUD + [R(300, 360, 410, 424), R(340, 446, 392, 474), R(148, 156, 272, 280), R(520, 150, 612, 272), R(300, 40, 470, 70), P(276, 306, 276, 170, 320, 60, 350, 0, 480, 0, 520, 60, 560, 170, 560, 306, 440, 306, 420, 296, 330, 296, 310, 306)])]),
 "ladang": dict(src=[("ultra-avatar-2", HUD + [R(8, 270, 180, 404), R(4, 372, 60, 392), R(255, 132, 344, 306)])]),
 "spell": dict(src=[("spell", [R(0, 0, 190, 84), R(434, 14, 524, 40), R(456, 470, 506, 494), R(344, 486, 612, 494), R(790, 474, 959, 494), P(328, 222, 478, 222, 478, 240, 482, 262, 512, 228, 540, 240, 534, 268, 556, 300, 552, 392, 440, 374, 440, 352, 360, 352, 364, 334, 384, 316, 330, 288)])], cermin=[(322, 222, 444, 360)], sumbu=958.0),
 "hutan": dict(src=[("battleon-13", HUD + [R(0, 0, 959, 1)])]),
}
sess = ort.InferenceSession(MODEL, providers=["CPUExecutionProvider"], sess_options=(lambda o: (setattr(o, "intra_op_num_threads", 2), o)[1])(ort.SessionOptions()))
def lama(im, m):
    r = sess.run(None, {"image": (im.transpose(2, 0, 1)[None] / 255).astype(np.float32), "mask": m[None, None].astype(np.float32)})[0][0].transpose(1, 2, 0)
    return (r if r.max() > 2 else r * 255).clip(0, 255)
def isi(im, m, luar=None):
    """inpaint per gumpalan: jendela 512 (atau lebih besar lalu diperkecil) di sekitar tiap lubang"""
    im = im.astype(np.float32); hh, ww = m.shape; n, lb, st, _ = cv2.connectedComponentsWithStats((cv2.dilate(m, np.ones((25, 25))) > 0).astype(np.uint8))
    for i in sorted(range(1, n), key=lambda i: st[i][4]):
        x, y, w, h = st[i][:4]; s = int(min(max(512, 1.7 * max(w, h)), max(hh, ww))); cx, cy = x + w // 2, y + h // 2
        x0, y0 = int(np.clip(cx - s // 2, 0, max(0, ww - s))), int(np.clip(cy - s // 2, 0, max(0, hh - s))); x1, y1 = min(ww, x0 + s), min(hh, y0 + s)
        c, k = im[y0:y1, x0:x1], ((lb == i) & (m > 0))[y0:y1, x0:x1].astype(np.uint8); ch, cw = k.shape
        semua = (m if luar is None else np.maximum(m, luar))[y0:y1, x0:x1]; r = lama(cv2.resize(c, (512, 512), interpolation=cv2.INTER_AREA if s > 512 else cv2.INTER_LINEAR), (cv2.resize(semua, (512, 512), interpolation=cv2.INTER_LINEAR) > 0).astype(np.uint8)); r = cv2.resize(r, (cw, ch), interpolation=cv2.INTER_CUBIC)
        a = cv2.GaussianBlur(k.astype(np.float32), (0, 0), 1.2)[..., None]; a = np.maximum(a, k[..., None]); im[y0:y1, x0:x1] = c * (1 - a) + r * a; m[lb == i] = 0
    return im
for nama, d in L.items():
    if PILIH and nama not in PILIH: continue
    out, sisa = None, None
    for f, buang in d["src"]:
        if d.get("bawah") == 2: buang = buang + [R(340, 484, 616, 494), R(786, 476, 959, 494)]
        im = cv2.imread(f"{SRC}/{f}.png")
        if im is None: print("tidak ada", f); continue
        im = cv2.resize(im, (W, H)) if im.shape[:2] != (H, W) else im; m = np.zeros((H, W), np.uint8)
        for b in buang:
            if b[0] == "r": m[b[2]:b[4], b[1]:b[3]] = 1
            elif b[0] == "e": cv2.ellipse(m, (b[1], b[2]), (b[3], b[4]), 0, 0, 360, 1, -1)
            else: cv2.fillPoly(m, [np.array(b[1:], np.int32).reshape(-1, 2)], 1)
        if out is None: out, sisa = im.astype(np.float32), m
        else: a = cv2.GaussianBlur((sisa & (1 - m)).astype(np.float32), (0, 0), 1.0)[..., None]; k = (sisa & (1 - m))[..., None]; a = np.maximum(a * (1 - m[..., None]), k); out = out * (1 - a) + im * a; sisa = sisa & m
    for (x0, y0, x1, y1), sb in [(q, d["sumbu"]) for q in d.get("cermin", [])] + d.get("sumbu2", []):
        Mx = np.float32([[-1, 0, sb], [0, 1, 0]]); bal, bs = cv2.warpAffine(out.astype(np.float32), Mx, (W, H)), cv2.warpAffine(sisa, Mx, (W, H), flags=cv2.INTER_NEAREST, borderValue=1)
        z = np.zeros_like(sisa); z[y0:y1, x0:x1] = 1; k = (sisa & (1 - bs) & z); out = np.where(k[..., None] > 0, bal, out); sisa = sisa & (1 - k)
    C = cv2.copyMakeBorder(out.astype(np.float32), TOP, BOT, 0, 0, cv2.BORDER_REFLECT); M = np.ones((H + TOP + BOT, W), np.uint8); M[TOP:TOP + H, :] = sisa
    if nama == "hutan": pass
    # atas dan bawah: beberapa jendela lebar supaya garis menyambung
    T = np.zeros_like(M); T[TOP:TOP + H] = sisa; luar = np.ones_like(M); luar[TOP:TOP + H] = 0; C = isi(C, T.copy(), luar)
    for x in range(0, W, 320):
        a, b = max(0, min(x - 96, W - 512)), max(0, min(x - 96, W - 512)) + 512
        for y0, y1, s in ((0, 512, (0, TOP)), (H + TOP + BOT - 512, H + TOP + BOT, (512 - BOT - d.get('bawah', 22), 512))):
            k = np.zeros((512, 512), np.uint8); q0, q1 = max(0, x - a), min(512, x + 320 - a); k[s[0]:s[1], q0:512] = 1; r = lama(C[y0:y1, a:b], k); g = np.zeros((512, 512), np.float32); g[s[0]:s[1], q0:q1] = 1; C[y0:y1, a:b] = np.where(g[..., None] > 0, r, C[y0:y1, a:b])
    cv2.imwrite(f"{OUT}/{nama}.png", C.clip(0, 255).round().astype(np.uint8)); print(nama, C.shape, flush=True)
