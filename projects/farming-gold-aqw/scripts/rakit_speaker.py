"""Rakit Ultra Speaker (The First Speaker = Malgor) dari dua gambar wiki: sayap, zirah sayap, ekor dari gambar boss; badan dari gambar armor Malgor (tanpa senjata, sama seperti di arena), helm dari gambar monster Malgor.
python scripts/rakit_speaker.py [rakit|kartu]   koordinat = piksel gambar wiki asli; semua dikerjakan pada ukuran 4x
Bahan: `gambar.py unduh https://i.imgur.com/Ons3QgA.png speaker` dan `gambar.py unduh https://i.imgur.com/jvH8Ewm.png malgor` dan `gambar.py unduh https://i.imgur.com/nLdaiEm.png malgor_armor`, lalu `gambar.py besar` untuk ketiganya (halaman wiki: the-first-speaker, malgor-monster-1, malgor-the-shadowlord)."""
import os, sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gambar as g
naik = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
blur = lambda m, r: cv2.GaussianBlur(m.astype(np.float32), (0, 0), r)
def isi(P, sh): m = np.zeros(sh[:2], np.uint8); cv2.fillPoly(m, [np.round(np.array(p, np.float32) * 4 * 16).astype(np.int32) for p in P], 1, shift=4); return m > 0
def baca(n): return np.array(Image.open(os.path.join(g.BESAR, n + ".png")).convert("RGB")).astype(np.float32)
HELM = [(281.5,79),(284,95),(286,108),(290,118),(294,128),(299,134),(304,137),(311,141),(311.5,148),(312.7,156),(316,162),(319.5,168),(322.5,176),(325.5,184),(329,192),(333.5,186.5),(338.5,179.5),(342.5,173.5),(347.5,170.5),(352.5,167.5),(358.5,162.3),(364.5,157.3),(371,152.5),(377,146),(370,147.7),(365,150),(362,150),(364,147),(368.5,142.3),(373.5,137.5),(366,139),(362.5,138),(364,134),(367,131),(374,125),(380,120.5),(386,120),(389,120),(394,109),(400,98.5),(404.5,85),(408.5,63.5),(400,75),(394,86),(392.3,81.5),(388,92),(382,100),(374,107.5),(366,112),(365,102.5),(356,103.5),(354,97.5),(346,100.5),(344.8,89.5),(337,96.5),(331,100.5),(322,108.5),(316,118),(313,125),(308,126),(300,121.5),(294,111.5),(288,98),(285,90)]
KEPALA = [(171,24),(190,30),(205,62),(203,84),(192,102),(168,116),(152,112),(136,98),(131,76),(126,50),(134,30),(150,24)]   # wajah polos di gambar armor, ditutup hitam lalu helm
SELA = [[(118,399),(110,404),(105,410),(101,418),(96,423),(91.3,430),(89.3,440),(93.3,446.5),(91.3,452),(90.8,457),(91.3,463),(88.5,468),(87.5,475),(87,480),(89,482),(90.3,490),(90.5,500),(92,507),(90,513),(90,530),(240,530),(240,503),(235,498),(232,496),(228,494),(225,494),(221,497),(218,499),(205,498),(197,495.5),(193.5,492),(192.5,485),(192,473),(193.5,470),(192.5,466),(190,460),(186,454.5),(185.3,470),(184.5,470),(180,456),(175,440),(168,418),(165.3,407),(164.5,415),(162,440),(160.3,459.5),(159,459.5),(156,440),(152,422),(148.5,411),(144,430),(139.5,447),(135.5,460),(134.5,460),(131,440),(128.8,423),(125.2,441),(124.7,441),(121,418)], [(185.8,421),(186,452.5),(194,455.5),(188,443),(198,446.5),(196.5,435),(190.3,419),(191,424)]]   # celah di antara kedua kaki (berisi putih dan bayangan lantai)
PERMATA = [[(45,82),(68,82),(68,108),(45,108)], [(118,98),(142,98),(142,126),(118,126)], [(160,225),(182,225),(182,250),(160,250)]]   # kilau putih yang memang milik armor
def badan():
    """badan Malgor TANPA senjata (gambar armor di wiki, latar putih) + helm dari gambar monster; keluaran menghadap kiri, piksel x4 gambar armor yang dicerminkan, bidang ditambah 60 piksel wiki di atas"""
    im = baca("malgor_armor"); mn, mx = im.min(-1), im.max(-1); latar = (mn > 150) & (mx - mn < 30); _, L = cv2.connectedComponents(latar.astype(np.uint8)); tepi = set(np.unique(np.concatenate([L[0], L[-1], L[:, 0], L[:, -1]]))) - {0}; luar = np.isin(L, list(tepi))
    N = np.bincount(L.ravel()); T = np.bincount(L.ravel(), mn.ravel()) / np.maximum(N, 1); milik = np.unique(L[isi(PERMATA, im.shape) & latar]); luar |= np.isin(L, [v for v in range(1, len(N)) if N[v] > 60 and T[v] > 230 and v not in milik])  # celah sungguhan putih penuh; kilau perak lebih redup
    G = isi([SELA[0]], im.shape) | isi([SELA[1]], im.shape); luar |= G | ((cv2.dilate(G.astype(np.uint8), np.ones((11, 11), np.uint8)) > 0) & (mx > 34) & (mx - mn < 7) & isi([[(178,415),(241,415),(241,535),(178,535)]], im.shape))
    luar &= ~isi([KEPALA], im.shape)
    dekat = cv2.dilate(luar.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; al = np.where(luar, 0, np.where(dekat, 1 - naik(mn, 45, 215), 1)).astype(np.float32); m = g.gumpal(al > 0.4, 3000); al *= cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)); al = naik(blur(al, 0.9), 0.12, 0.88)
    rgb = im * np.where(dekat & (mn > 60), 0.12, 1.0)[..., None]; kp = isi([KEPALA], im.shape) & ((im[..., 0] - im[..., 2] > 28) & (im[..., 1] > 0.55 * im[..., 0]) | (mn > 150) | (mx < 60)); kp = cv2.morphologyEx(kp.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)) > 0; rgb[kp] = 6; al[kp] = 1
    rgb = cv2.copyMakeBorder(rgb[:, ::-1], 240, 0, 80, 80, cv2.BORDER_CONSTANT); al = cv2.copyMakeBorder(al[:, ::-1], 240, 0, 80, 80, cv2.BORDER_CONSTANT)
    hm, ha = potong(baca("malgor"), [HELM]); k = 1.2376; ke = ((HX + 20) * 4, (HY + 60) * 4); M = np.float32([[k, 0, ke[0] - 329 * 4 * k], [0, k, ke[1] - 191.5 * 4 * k]]); q = cv2.warpAffine(np.dstack([hm * ha[..., None], ha]), M, (rgb.shape[1], rgb.shape[0]), flags=cv2.INTER_CUBIC); a = q[..., 3:].clip(0, 1)
    al2 = np.maximum(al, a[..., 0]); return q[..., :3] + rgb * (1 - a), al2
HX, HY = 131, 110                         # ujung dagu helm pada gambar armor yang dicerminkan
ZIRAH = [(549.3,88),(541,93.2),(532,99.5),(524,108.5),(515,118.5),(506,129.5),(503.3,133),(498.7,137),(495.8,141.5),(494.8,145.5),(495.8,149),(498,150.3),(501.5,149.3),(505.2,150),(505,152),(505.3,156),(503.3,162),(499,166.5),(495.3,170),(494.6,174),(500,174.8),(505,171.8),(511,168.3),(515,165),(516.8,157),(518.2,152.3),(522.3,146.7),(525.6,142.5),(524,138.3),(520.5,139.2),(517.3,141),(519.8,137),(517.8,132),(518.8,128),(524.3,120),(530.3,111.5),(538.3,102),(544.3,95.5)]
SAYAP = [(571.5,-2),(565,7.5),(558,14.7),(550,23.7),(543,31.7),(537.7,38),(535.7,43),(534.5,47.5),(534.5,52),(535.7,58),(538.7,65),(543.2,71.3),(548.7,76.3),(551.7,79.8),(552.7,83),(552.8,92),(553.7,102),(554.3,108),(553.2,113),(549.7,121),(545.7,131),(540.7,141),(536.7,148.5),(535,143.8),(531.7,151),(526.8,161),(524.7,169),(521,172),(517,175),(512,179.3),(505,186.7),(498,192.8),(493,197),(490.5,196),(489.6,189.3),(486.3,194.5),(482,199),(478,203),(478,221),(485,221.5),(493,220.3),(500,221.7),(506,220.7),(510,225.7),(512.6,227.3),(514.7,224.7),(520,229),(524,234),(527,240),(529,247),(530.3,258),(531,275),(530.4,300),(530.3,320),(531.2,327.6),(533.6,318),(537.2,300),(540.2,285),(544.2,265),(548.2,245),(549.7,237.7),(553.2,229.2),(558.2,220.2),(563.2,213.8),(568.2,209.8),(572,208.8),(580,209.8),(587,212.2),(594,216.2),(601,221.3),(606,226.2),(611,232.2),(618,240.4),(630,254.4),(645,270.6),(660,287.4),(672,301.6),(680,313.3),(686,323.2),(688.6,325.9),(686.2,319.5),(679.2,305.7),(669.2,286.7),(660.2,267.8),(652.2,250.8),(646.2,238.8),(642.8,230),(640.8,218),(639.6,205),(639.5,193),(641.3,182),(644.3,172),(648.3,161.3),(652.2,155.3),(657.2,151.3),(663.2,148.7),(670.5,147.4),(676,148.4),(690,152.7),(710,159.9),(730,166.8),(750,174),(770,181.9),(790,189.9),(805,196.4),(818,203.3),(828,207.9),(835,210.2),(840.8,211.3),(836,205.7),(825,198.6),(810,189),(795,178.5),(775,165),(760,154),(745,142.5),(735,134.7),(729.3,130.7),(722.3,122.7),(716.3,112.7),(711.8,101),(709.6,90),(709.6,80),(711.3,73),(713.2,68.7),(716.2,65.7),(725,60.3),(735,55.8),(750,50.6),(770,44.8),(790,39.4),(820,33.2),(850,29.7),(880,25),(910,20.6),(940,16.4),(965,13.5),(980,11.8),(985.7,10.8),(984,9.8),(960,9),(935,7.7),(905,5.5),(880,3.3),(855,0.7),(843,-2)]
EKOR = [(478,259.5),(484,262.7),(490,267.2),(495.5,273.2),(488,272.3),(488,273.7),(492.2,278.7),(499.2,283.7),(504,289.9),(497.3,289.3),(496.5,291),(500.2,295.8),(507.2,301.7),(513.4,308),(506.7,307.4),(508.3,310.8),(515.3,317.3),(520.8,328.6),(513.5,327.4),(515.3,332.3),(520.3,339.3),(525.3,350.1),(520.4,349),(521.8,357),(524.8,368.9),(520.1,367.8),(519.8,375),(517.9,382.8),(514.2,382),(510.2,387.2),(506,391.3),(504,390),(498,392.3),(490,392.6),(480,391.6),(469,388.8),(455,383.3),(440,378.3),(428,376),(420,375.6),(411,377.5),(404.2,381.2),(402,385),(401.8,392),(403.3,400),(407.3,409),(414.3,421),(423.3,433),(435.3,449),(450.3,470),(465.3,489.5),(477.3,504.5),(485,515.3),(480,512.3),(467,499.8),(452,484.8),(440,472.2),(430,461.2),(423.4,453.6),(421,452.8),(419.3,448.2),(416.4,444.7),(414,445.7),(411.3,440.2),(408.4,436.7),(406.3,437.7),(404.3,431.7),(401.4,427.2),(398.3,428.6),(395.8,421.7),(391,414.3),(387.3,417),(386.3,411),(385.1,402),(383.8,398.7),(381.4,397.3),(378.2,398.1),(379.3,391),(381.3,383),(381.4,379.7),(378,378),(381.8,372.8),(387.8,366.8),(391.6,362.7),(387.6,359.7),(391,357.7),(400,357.2),(409,356.2),(412.5,354.8),(412.2,349.7),(418,350.7),(425,353.7),(431.3,354.2),(432.8,351),(439,353.2),(446,356.7),(451,358.4),(456,357.2),(462,360.2),(472,365.2),(483,369.4),(492,370.9),(496.8,370),(499.4,366.8),(500,358),(499.2,349),(495.7,336),(489.7,321),(483.7,307),(480,297),(476,280)]
U = 2.4                                   # piksel keluaran per piksel wiki
LX, LY, CX = 1064, 600, 532               # ukuran kanvas dan sumbu simetri, piksel wiki
def potong(im, P):
    m = isi(P, im.shape); d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5); m &= ~((d < 9) & (np.maximum(im[..., 1], im[..., 2]) - im[..., 0] > 6) & (im.max(-1) > 20)); m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    al = blur(blur(m, 2.0) > 0.5, 1.3); al = naik(al, 0.25, 0.8); d = cv2.distanceTransform((al > 0.5).astype(np.uint8), cv2.DIST_L2, 5); w = naik(d, 1.5, 6.0)[..., None]
    return im * np.where(im.max(-1, keepdims=True) < 130, 0.2 + 0.8 * w, 0.65 + 0.35 * w), al
def taruh(rgb, al, dari, ke, k=1.0, balik=False):
    """titik `dari` (piksel wiki gambar asal) jatuh di titik `ke` (kanvas), skala k; hasilnya warna terkali alfa"""
    f = (-1 if balik else 1) * k * U / 4; M = np.float32([[f, 0, ke[0] * U - dari[0] * 4 * f], [0, k * U / 4, ke[1] * U - dari[1] * k * U]]); a = np.dstack([rgb * al[..., None], al * 255]); s = 4 / (k * U)
    if s > 1.2: a = cv2.GaussianBlur(a, (0, 0), 0.35 * s)
    return cv2.warpAffine(a, M, (int(LX * U), int(LY * U)), flags=cv2.INTER_CUBIC if s < 1.2 else cv2.INTER_LINEAR).clip(0, 255)
def di_atas(b, a): return a + b * (1 - a[..., 3:] / 255)
def warna(a, gamma, jenuh=1.0, kali=(1, 1, 1)):
    al = np.maximum(a[..., 3:] / 255, 1e-3); c = (a[..., :3] / al / 255).clip(0, 1); m = c.max(-1, keepdims=True) + 1e-4; c = c * (m ** gamma / m); l = c.mean(-1, keepdims=True); c = (l + (c - l) * jenuh) * np.array(kali); return np.dstack([c.clip(0, 1) * 255 * al, a[..., 3]])
def rata(al, c): return np.dstack([al[..., None] * np.array(c, np.float32), al * 255])
def aliran(im):
    """enam pita energi merah yang menggantung di sayap: bentuk dari gambar asli, warnanya dibuat ulang supaya bersih"""
    r, hb = im[..., 0], np.maximum(im[..., 1], im[..., 2]); m = np.zeros(im.shape[:2], np.float32)
    for P in ([(553,200),(574,200),(577,420),(574,556),(556,556),(549,420)], [(612,236),(636,236),(640,400),(630,466),(612,466),(606,400)], [(674,140),(696,140),(701,260),(694,325),(674,325),(671,260)]): m = np.maximum(m, isi([P], im.shape) * naik(r - hb, 120, 215))
    m = m * (g.gumpal(m > 0.4, 300) | (cv2.dilate(g.gumpal(m > 0.4, 300).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)); d = naik(blur(m, 5), 0.55, 1.0)[..., None]; return (np.array([150, 4, 12]) * (1 - d) + np.array([206, 20, 16]) * d).astype(np.float32), m
def cincin():
    """lingkaran rune di belakang kepala, digambar ulang (di gambar asli tertutup tombol dan tulisan nama)"""
    S = 3; W, H = int(LX * U * S / 2), int(230 * U * S); K = np.zeros((H, W), np.uint8); cx, cy, a, b = W / 2, 118 * U * S, 53 * U * S, 62 * U * S
    q = lambda r, t: (cx + a * r * np.sin(t), cy - b * r * np.cos(t)); T = np.linspace(0, 2 * np.pi, 361)
    def pita(r0, r1, v=255): cv2.fillPoly(K, [np.int32([q(r1, t) for t in T])], int(v)); cv2.fillPoly(K, [np.int32([q(r0, t) for t in T])], 0)
    def bentuk(P, v=255): cv2.fillPoly(K, [np.int32([q(*p) for p in P])], int(v))
    pita(1.33, 1.375); pita(0.74, 1.10)
    for i in range(12): t = i * np.pi / 6; bentuk([(0.75, t - 0.13), (0.66, t - 0.08), (0.66, t + 0.08), (0.75, t + 0.13)])
    for i in range(72): t = (i + 0.5) * np.pi / 36; bentuk([(0.985, t - 0.012), (1.035 if i % 2 else 1.06, t - 0.012), (1.035 if i % 2 else 1.06, t + 0.012), (0.985, t + 0.012)], 0)
    R = np.random.RandomState(7)
    for i in range(28):
        t = (i + 0.5) * np.pi / 14; n = R.randint(4); L = {0: [((1.15, -.05), (1.29, -.05)), ((1.29, -.05), (1.22, .05)), ((1.22, .05), (1.15, .05))], 1: [((1.15, 0), (1.29, 0)), ((1.24, 0), (1.29, .06)), ((1.24, 0), (1.29, -.06))], 2: [((1.15, -.05), (1.29, .05)), ((1.29, -.05), (1.15, .05))], 3: [((1.15, -.05), (1.22, .05)), ((1.22, .05), (1.29, -.04)), ((1.15, .05), (1.18, .05))]}[n]
        for (r0, x0), (r1, x1) in L: cv2.line(K, *[tuple(int(v) for v in q(r, t + x)) for r, x in ((r0, x0), (r1, x1))], 255, int(1.5 * U * S), cv2.LINE_AA)
    for i in range(8):
        t = i * np.pi / 4; u, l = (1.95, 0.10) if i == 0 else (1.72, 0.075) if i % 2 else (1.62, 0.08); bentuk([(1.08, t - l), (u, t), (1.08, t + l)])
    k = cv2.resize(K, (W // S, H // S), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; A = np.zeros((int(LY * U), int(LX * U)), np.float32); x = (A.shape[1] - k.shape[1]) // 2; A[:k.shape[0], x:x + k.shape[1]] = k; return A
def rakit():
    im = baca("speaker"); mb, ab = badan(); s, sa = potong(im, [SAYAP]); z, za = potong(im, [ZIRAH]); e, ea = potong(im, [EKOR]); st, sta = aliran(im); n = 1
    kiri = lambda c, a, x=0: [taruh(c, a, (461, 0), (CX, 0), n, v) for v in (True, False)]; O = np.zeros((int(LY * U), int(LX * U), 4), np.float32); C = cincin()
    for q in kiri(st, sta): O = di_atas(O, q)
    d = naik(blur(C, 1.6 * U), 0.3, 1.0)[..., None]; O = di_atas(O, np.dstack([(np.array([150, 4, 12]) * (1 - d) + np.array([210, 26, 18]) * d) * C[..., None], C * 255]))
    Sy = np.zeros_like(O)
    for q in kiri(s, sa) + kiri(z, za): Sy = di_atas(Sy, q)
    Sy = di_atas(warna(taruh(e, ea, (486, 275), (CX + 32, 312), 1.04), 0.62, 1.05), warna(Sy, 0.62, 1.05)); a = Sy[..., 3] / 255; luar = np.clip(blur(a, 0.9 * U) * 2.6, 0, 1); O = di_atas(O, rata(luar * 0.95, (196, 22, 20))); O = di_atas(O, Sy)
    B = warna(taruh(mb, ab, (146.8 + 20, 95.9 + 60), (CX, 207), 0.53), 0.52, 1.12, (1.05, 1.0, 1.0)); a = B[..., 3] / 255; O = di_atas(O, rata(np.clip(blur(a, 7 * U) * 1.1, 0, 1) * 0.75 * np.clip(O[..., 3] / 255 + 0.0, 0, 1), (214, 70, 44))); O = di_atas(O, rata(np.clip(blur(a, 0.6 * U) * 2.2, 0, 1), (226, 132, 96))); return di_atas(O, B)
if __name__ == "__main__":
    a = sys.argv[1] if len(sys.argv) > 1 else "rakit"
    if a == "badan":
        rgb, al = badan(); Image.fromarray((rgb * al[..., None] + np.array((90, 190, 190)) * (1 - al[..., None])).clip(0, 255).astype(np.uint8)).resize((rgb.shape[1] * 5 // 8, rgb.shape[0] * 5 // 8), 3).save("out/b.png")
    if a == "rakit":
        O = rakit(); al = O[..., 3:] / 255; rgb = np.where(al > 0.004, O[..., :3] / np.maximum(al, 0.004), 0)
        r, hb = rgb[..., 0], np.maximum(rgb[..., 1], rgb[..., 2]); m = naik(r, 200, 255) * naik(r - hb, 110, 190); rgb[..., 0] = r - m * 45  # merah murni memutih di film (ambang cahaya), jadi diredam sedikit
        k, _ = g.simpan("uspeaker", rgb, al[..., 0], 1.0, 2600); print("speaker", O.shape, "kotak (piksel kanvas x4)", k)
    if a in ("rakit", "kartu"):  # kartu boss di adegan rekap: Speaker yang sama di depan arenanya
        P = os.path.join(g.PUB, "peta", "uspeaker.webp"); L = Image.open(P).convert("RGB"); w, h = L.size; k = 1500 / (w * 0.62); L = L.resize((round(w * k), round(h * k)), 3); x = (L.width - 1500) // 2; L = L.crop((x, 0, x + 1500, 868))
        b = Image.open(os.path.join(g.PUB, "uspeaker.webp")).convert("RGBA"); t = 850; b = b.resize((round(b.width * t / b.height), t), 3); L.paste(b, ((1500 - b.width) // 2, 0), b); L.save(os.path.join(g.PUB, "kartu", "speaker.webp"), "WEBP", quality=90, method=6); print("kartu", L.size)
