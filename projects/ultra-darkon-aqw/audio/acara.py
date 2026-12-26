# Isi suara film ini: musik cadangan, efek suara per kejadian, dan peta intensitas. Waktunya memakai saat("kata"), sama seperti gambar.
from alat_suara import *

B, C = saat("pakai", 1, -0.1), saat("kalau", 1, -0.1)
# ---------------- 1) musik sintesis: hanya terpakai kalau tidak ada lagu di audio/in/lagu.wav ----------------
# bagian(mulai, selesai, [akor per 4 ketuk], drum, arp, bas, chord="pad|brass|stab|", mel=[(ketuk, panjang, nada midi)])
TEMA = [(0, 1, 76), (1, .5, 74), (1.5, .5, 72), (2, 1, 74), (3, 1, 79), (4, 1.5, 76), (5.5, .5, 74), (6, 1, 72), (7, 1, 74), (8, 1, 76), (9, .5, 77), (9.5, .5, 79), (10, 1, 81), (11, 1, 79)]
bagian(0.0, B, ["C", "F"], drum=0.8, arp=0.45, chord="", crash=0); bagian(B, C, ["C", "G", "Am", "F"], drum=0.9, arp=0.5, mel=TEMA, melv=0.34); bagian(C, DUR, ["Am", "G"], drum=0.5, arp=0.5, crash=0.3)
SEC = [(0.0, 0), (B, 0.5), (C, -1)]   # kenyaringan relatif tiap bagian (dB)

# ---------------- 2) efek suara per kejadian ----------------
L = saat("frogzard") + 2 / 30; p, q = saat("nyerang"), saat("dipukul")
for h in (L, L + 0.3): hit(h, 0.3)
swing(saat("lawan"), 0.6); gema(B - 0.1); boom(saat("dragonslayer"), 0.8); kilau(saat("dragonslayer") + 0.05, (76, 79, 84), 0.06, 0.6)
hit(p, 0.3, 1.1); kilau(p + 0.1, (79, 84, 88), 0.05, 0.6); boom(q, 0.8); sfx("suara", X.oof(R()), q + 0.04, -0.2, 0.5); kilau(q + 0.15, (79, 84, 88, 91), 0.05, 0.7)
ui(saat("class", 2), 0.8, 1.1); ui(saat("apa"), 0.8, 1.3)

# ---------------- 3) lapisan intens (hanya kalau ada lagu) ----------------
ALUR = [(0.0, .4, .4, .4), (B, .85, .7, .7), (C, .4, .5, .5)]    # (detik, drum perang, ketukan cepat, bas), 0..1, mengikuti emosi cerita
PUNCAK = [(saat("dragonslayer"), .9), (q, .7)]                   # dentuman besar
NAIK = [(B - 0.6, saat("dragonslayer"))]                         # nada naik menuju dentuman
JEDA = [(saat("dragonslayer") - 0.2, saat("dragonslayer"))]      # lagu menahan napas sesaat sebelum momen besar
