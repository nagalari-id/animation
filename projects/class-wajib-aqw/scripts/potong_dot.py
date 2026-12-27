"""Dragon of Time dan Infinity Titan: langkah tambahan sesudah gambar.py. Jalankan dari folder proyek:
  python scripts/potong_dot.py garis    hapus garis putus-putus bawaan tangkapan layar di sarung tangan Titan -> aset/besar/titan_g2.png (sebelum: gambar.py senjata titan_gauntlet2)
  python scripts/potong_dot.py pita     sambung pita belakang armor yang tertutup lengan (sesudah: gambar.py armor dot)
  python scripts/potong_dot.py tanduk   mahkota bertanduk Dragon of Time Helm -> public/aqw/dot_tanduk.webp
Sumber: aqwwiki.wikidot.com/dragon-of-time-armor, /dragon-of-time-helm, /infinity-titan-gauntlet-gauntlet"""
import json, os, sys
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gambar as g
def garis():
    a = cv2.imread(os.path.join(g.BESAR, "titan_gauntlet2.png")); m = np.zeros(a.shape[:2], np.uint8); md = cv2.medianBlur(a, 41)
    for x0, y0, x1, y1 in ((156, 76, 162, 90), (158, 96, 164, 108), (169, 111, 182, 115), (189, 113, 197, 124), (201, 123, 214, 129), (219.5, 111, 223.5, 124), (222, 93, 230, 105), (200, 50, 212, 60), (230, 76, 236, 88)):
        b = np.s_[int(y0 * 4):int(y1 * 4), int(x0 * 4):int(x1 * 4)]; p = a[b].astype(int); m[b] |= ((p[..., 1] >= p[..., 2] - 8) & (p.max(-1) < 120)).astype(np.uint8)
    o = cv2.inpaint(a, cv2.dilate(m, np.ones((11, 11), np.uint8)), 7, cv2.INPAINT_TELEA); cv2.imwrite(os.path.join(g.BESAR, "titan_g2.png"), 255 * (o / 255.0) ** 1.55)  # sedikit digelapkan supaya permatanya tidak memutih kena cahaya
def pita():
    f = os.path.join(g.PUB, "kelas", "dot_badan.webp"); o = np.array(Image.open(f)).astype(np.float32); x0, y0, w, h = json.load(open(os.path.join(g.FILM, "kelas.json")))["dot"]["badan"]; k = o.shape[0] / h
    P = lambda L: np.array([[(x - x0) * k * 8, (y - y0) * k * 8] for x, y in L], np.int32)  # 3 bit pecahan
    ki, ka = [[172.5, 267], [160, 285], [147, 301], [132, 316]], [[189, 284.5], [177, 301], [160, 317], [140, 333]]; b = np.zeros((*o.shape[:2], 4), np.uint8)
    cv2.fillPoly(b, [P(ki + ka[::-1])], (176, 152, 104, 255), cv2.LINE_AA, 3)
    for L in (ki, ka): cv2.polylines(b, [P(L)], False, (29, 20, 18, 255), max(2, int(1.3 * k)), cv2.LINE_AA, 3)
    b = b.astype(np.float32); A, B = o[..., 3:] / 255, b[..., 3:] / 255; q = A + B * (1 - A); r = (o[..., :3] * A + b[..., :3] * B * (1 - A)) / np.maximum(q, 1e-3)
    Image.fromarray(np.dstack([r, q * 255]).clip(0, 255).astype(np.uint8)).save(f, "WEBP", quality=92, method=6, alpha_quality=100, exact=True); g.lembar("dot", ["kelas/dot_badan"])
def tanduk():
    P = [[76, 14.5], [70.5, 45], [69.5, 75], [72, 87], [59.5, 90], [66, 105], [73, 118], [74, 129], [68.5, 133], [85, 143], [97, 160], [108, 178], [118, 195], [130, 210], [147.5, 227.5], [143.5, 214], [141, 205], [146, 199], [156, 196], [170, 198], [180, 208], [190, 228], [196, 238.5], [199, 235], [208, 215], [216, 202], [226, 197], [231, 199], [232, 210], [227, 227], [237, 213], [241, 192], [246, 165], [250, 145], [254.5, 120], [253.5, 95], [247, 70], [238, 50], [225.5, 27], [231, 50], [233.5, 75], [233, 90], [221, 79], [230, 95], [234, 108], [232, 120], [224, 109], [224, 126], [208, 114], [196, 103], [186, 85.5], [178, 104], [165, 117], [152, 122.5], [151, 103.5], [143, 113], [128, 106], [110, 88], [95, 65], [84, 40]]
    im = g.baca("dot_helm"); al = g.tepi(g.poli(P, im.shape)); print(g.simpan("dot_tanduk", im[..., :3], al, 0.75)); g.lembar("dot_tanduk", ["dot_tanduk"])
if __name__ == "__main__": dict(garis=garis, pita=pita, tanduk=tanduk)[sys.argv[1]]()
