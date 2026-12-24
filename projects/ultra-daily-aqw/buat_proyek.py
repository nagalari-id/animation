# -*- coding: utf-8 -*-
"""Menulis proyek.json. Isi VO: taruh di input/vo.mp3 lalu jalankan ulang."""
import json, os, glob
D = os.path.dirname(os.path.abspath(__file__))
vo = sorted(glob.glob(os.path.join(D, "input", "vo.*")))


def A(id, x, pose="diam", eks="senang", hadap="depan", aksi=(), **k):
    return dict(id=id, x=x, pose=pose, ekspresi=eks, hadap=hadap, aksi=list(aksi), **k)


def B(jenis, x, y, s=1, **k):
    return dict(jenis=jenis, x=x, y=y, skala=s, **k)


def T(isi, gaya="seru", pos=(.5, .2), uk=100, **k):
    return dict(isi=isi, gaya=gaya, posisi=list(pos), ukuran=uk, **k)


def K(awal, *g):
    return {"awal": awal, "gerak": list(g)}


def G(jenis, at, ke=None, **k):
    d = dict(jenis=jenis, **({"kata": at} if isinstance(at, str) else {"t": at}), **k)
    if ke:
        d["ke"] = ke
    return d


def E(jenis, at, **k):
    return dict(jenis=jenis, **({"kata": at} if isinstance(at, str) else {"t": at}), **k)


PED = {"jenis": "pedang", "tangan": "kanan", "rot": 16, "skala": 1.1}
W = dict(x=0, y=-300, z=.86)
ar = lambda tema: {"latar": "arena", "opsi": {"tema": tema}}
ad = []

# 1 hook
ad.append(dict(**ar("ungu"), musik="semangat",
  narasi="Mau dapet senjata plus 51 persen damage, dan armor boost Gold 30 persen, tanpa farming ratusan jam? Kuncinya cuma satu: rutin Ultra Daily di AQW!",
  tokoh=[A("raka", -190, "kaget", "panik", "kanan", [
      dict(kata="Mau dapet", geser=.5, pose="hunus", ekspresi="terpana", bawa=PED),
      dict(kata="armor boost", pose="hunus", ekspresi="semangat"),
      dict(kata="tanpa farming", pose="mikir", ekspresi="mikir", efek="tanya", efek_dur=1.6),
      dict(kata="Kuncinya", pose="hunus", ekspresi="semangat")])],
  benda=[B("tyndarius", 215, -430, 1.15, lapis="belakang", t=0),
         B("koin", 40, -610, 1.4, kata="Gold", sampai_kata="30 persen"), B("koin", -60, -660, 1.1, kata="Gold", geser=.15, sampai_kata="30 persen")],
  teks=[T("+51%", pos=(.3, .2), uk=170, kata="51 persen", sampai_kata="damage"),
        T("GOLD +30%", pos=(.5, .2), uk=120, kata="Gold", sampai_kata="30 persen"),
        T("ULTRA DAILY", pos=(.5, .16), uk=125, kata="Ultra Daily", sampai=99)],
  efek=[E("garis_kecepatan", 0, dur=.7), E("garis_kecepatan", "Ultra Daily", dur=.7), E("flash", "Ultra Daily", dur=.3)],
  kamera=K(dict(x=215, y=-450, z=2.1), G("goyang", .05, kuat=12, dur=.8), G("pull", .45, W, dur=.7),
           G("punch", "51 persen", kuat=.15), G("push", "tanpa farming", dict(ukuran="penuh", fokus="raka", dy=-60), dur=1.2),
           G("pull", "Kuncinya", W, dur=.7), G("punch", "Ultra Daily", kuat=.16))))

# 2 weekly vs daily
ad.append(dict(latar="ruang_belajar", waktu="siang", musik="santai", transisi={"jenis": "whip", "dur": .45},
  narasi="Beda sama Ultra Weekly yang reset seminggu sekali, Ultra Daily reset setiap hari, sekitar jam 11 atau 12 siang WIB.",
  tokoh=[A("nadia", -300, "tunjuk", "senang", "kanan", [
      dict(kata="seminggu", pose="angkat_bahu", ekspresi="cemberut"),
      dict(kata="setiap hari", pose="jempol", ekspresi="semangat", efek="kilau", efek_dur=1.5),
      dict(kata="sekitar jam", pose="tunjuk_atas", ekspresi="senang")])],
  benda=[B("jam", -110, -640, 2.3, jam="12:00", kata="sekitar jam", sampai=99)],
  teks=[T("WEEKLY · 1x seminggu", "judul", (.5, .13), 52, warna="abu", kata="Ultra Weekly", sampai_kata="Ultra Daily"),
        T("DAILY · tiap hari", "judul", (.5, .13), 60, warna="hijau", kata="setiap hari", sampai=99)],
  kamera=K(dict(ukuran="penuh", fokus="nadia", dy=-90), G("push", "seminggu", dict(ukuran="sedang", fokus="nadia"), dur=1),
           G("punch", "setiap hari", kuat=.12), G("pull", "sekitar jam", dict(x=-200, y=-400, z=1.15), dur=.9))))

# 3 cocok pemula
ad.append(dict(latar="taman", waktu="siang", musik="ceria", transisi={"jenis": "geser", "dur": .45},
  narasi="Pertarungannya cepet, mekaniknya gampang dihafal, cocok banget buat kamu yang baru mau mulai main di public room.",
  tokoh=[A("raka", -900, "lari", "semangat", "kanan", [
            dict(t=.05, ke_x=-170, durasi=1.7, gaya="lari"),
            dict(kata="gampang", pose="ide", ekspresi="senang", efek="bohlam", efek_dur=1.6),
            dict(kata="baru mau", pose="tunjuk", ekspresi="tertawa")], bawa=PED),
         A("nadia", 190, "lambai", "senang", "kiri", [dict(kata="cocok", pose="jempol", ekspresi="tertawa"), dict(kata="public room", pose="sorak", ekspresi="semangat")])],
  balon=[dict(oleh="nadia", teks="Gabung yuk!", kata="mulai main", sampai=99, ukuran=52)],
  kamera=K(dict(ukuran="penuh", fokus="raka"), G("ikut", 0, fokus="raka", sampai=1.6), G("pindah", 1.4, dict(x=0, y=-330, z=1.0), dur=.8),
           G("push", "gampang", dict(ukuran="sedang", fokus="raka", dy=-60), dur=.7), G("pindah", "cocok banget", dict(x=10, y=-340, z=1.02), dur=.9))))

# 4 empat boss (panel)
def panel(b, tema, kata, geser):
    return dict(muncul=dict(kata=kata, geser=geser), **ar(tema), benda=[B(b, 0, -330, 1.5, lapis="belakang")], kamera=K(dict(x=0, y=-320, z=1.25)))
ad.append(dict(tipe="komik", grid=[2, 2], musik="semangat", warna_halaman="krem", transisi={"jenis": "whip", "dur": .4},
  narasi="Ada empat Ultra Daily yang wajib kamu kelarin tiap hari.",
  panel=[panel("ezrajal", "ungu", "Ada", -.3), panel("warden", "biru", "Ada", .3), panel("engineer", "hijau", "Ada", .9), panel("tyndarius", "api", "Ada", 1.5)]))

# 5 Ezrajal
ad.append(dict(**ar("ungu"), musik="tegang", transisi={"jenis": "flash", "dur": .3},
  narasi="Pertama, Ultra Ezrajal. Dia punya Counter Attack, jadi jangan asal mukul.",
  tokoh=[A("raka", -230, "hunus", "semangat", "kanan", [dict(kata="Counter", pose="kaget", ekspresi="panik", efek="tanda_seru", efek_dur=1.5),
         dict(kata="jangan asal", pose="silang", ekspresi="cemas")], bawa=PED)],
  benda=[B("ezrajal", 200, -380, 1.2, lapis="belakang")],
  teks=[T("1. EZRAJAL", "judul", (.5, .11), 72, warna="ungu", t=.2, sampai=99), T("/ultraezrajal", "kapsul", (.5, .175), 42, t=.6, sampai=99),
        T("COUNTER!", pos=(.62, .29), uk=110, warna="merah", kata="Counter", sampai_kata="jadi")],
  kamera=K(dict(x=200, y=-420, z=1.7), G("pull", "Dia punya", W, dur=.8), G("goyang", "Counter", kuat=12, dur=.7),
           G("push", "jangan asal", dict(ukuran="penuh", fokus="raka", dy=-90, z=1.15), dur=.8))))

# 6 Warden
ad.append(dict(**ar("biru"), musik="tegang", transisi={"jenis": "whip", "dur": .4},
  narasi="Kedua, Ultra Warden. Serangannya keras, jadi fokus heal dan buff tim.",
  tokoh=[A("raka", -290, "hunus", "marah", "kanan", [dict(kata="Serangannya", pose="kaget", ekspresi="panik", efek="bintang", efek_dur=1.6),
          dict(kata="heal", pose="sorak", ekspresi="semangat")], skala=.85),
         A("nadia", -80, "diam", "cemas", "kanan", [dict(kata="fokus heal", pose="angkat_tangan", ekspresi="semangat", efek="hati", efek_dur=2)], skala=.85)],
  benda=[B("warden", 255, -400, 1.05, lapis="belakang")],
  teks=[T("2. WARDEN", "judul", (.5, .11), 72, warna="biru", t=.2, sampai=99), T("/ultrawarden", "kapsul", (.5, .175), 42, t=.6, sampai=99),
        T("DUAR!", pos=(.35, .3), uk=130, warna="oranye", kata="Serangannya", sampai_kata="keras"),
        T("+HEAL", pos=(.35, .3), uk=110, warna="hijau", kata="heal", sampai=99)],
  kamera=K(dict(x=255, y=-440, z=1.7), G("pull", 1.0, W, dur=.7), G("goyang", "Serangannya", kuat=16, dur=.8), G("miring", "keras", r=3, dur=.4),
           G("miring", "fokus", r=0, dur=.4), G("push", "fokus heal", dict(x=-130, y=-330, z=1.15), dur=.9))))

# 7 Engineer
ad.append(dict(**ar("hijau"), musik="tegang", transisi={"jenis": "whip", "dur": .4},
  narasi="Ketiga, Ultra Engineer. Dia dijaga dua drone, jadi beresin drone-nya dulu.",
  tokoh=[A("raka", -250, "mikir", "mikir", "kanan", [dict(kata="dua drone", pose="hunus", ekspresi="kaget"), dict(kata="beresin", pose="hunus", ekspresi="semangat")], bawa=PED)],
  benda=[B("engineer", 225, -300, 1.0, lapis="belakang"), B("drone_def", 60, -680, 1.3, kata="dua drone"), B("drone_atk", 310, -680, 1.3, kata="dua drone", geser=.25)],
  teks=[T("3. ENGINEER", "judul", (.5, .11), 72, warna="hijau", t=.2, sampai=99), T("/ultraengineer", "kapsul", (.5, .175), 42, t=.6, sampai=99)],
  kamera=K(dict(x=225, y=-360, z=1.7), G("pull", "Dia dijaga", dict(x=0, y=-380, z=.86), dur=.7), G("pindah", "dua drone", dict(x=30, y=-430, z=.95), dur=.7),
           G("pindah", "beresin", dict(x=0, y=-380, z=.88), dur=.8), G("punch", "dulu", kuat=.12))))

# 8 Apotheosis
ad.append(dict(latar="polos", warna=[190, 176, 240], musik="semangat", transisi={"jenis": "iris", "dur": .5},
  narasi="Kumpulin insignia dari tiga boss ini buat merge Exalted Apotheosis, senjata plus 51 persen damage ke All yang ramah banget buat F2P!",
  tokoh=[A("raka", 0, "terpana" if 0 else "kaget", "terpana", "depan", [
      dict(kata="buat merge", pose="kepal", ekspresi="semangat"),
      dict(kata="Exalted", pose="hunus", ekspresi="bangga", bawa=PED, efek="kilau", efek_dur=1.5),
      dict(kata="ramah", pose="jempol", ekspresi="tertawa")])],
  benda=[B("insignia", -230, -640, 1.5, kata="insignia", sampai_kata="buat merge", warna=[160, 130, 230]),
         B("insignia", 0, -690, 1.5, kata="insignia", geser=.25, sampai_kata="buat merge", warna=[90, 150, 235]),
         B("insignia", 230, -640, 1.5, kata="insignia", geser=.5, sampai_kata="buat merge", warna=[80, 190, 160])],
  teks=[T("EXALTED APOTHEOSIS", "judul", (.5, .12), 60, warna="ungu", kata="Exalted", sampai=99),
        T("+51% DAMAGE", pos=(.5, .22), uk=110, kata="51 persen", sampai_kata="ke All"), T("RAMAH F2P", pos=(.5, .22), uk=110, warna="hijau", kata="ramah", sampai=99)],
  efek=[E("flash", "Exalted", dur=.35), E("garis_kecepatan", "Exalted", dur=.7)],
  kamera=K(dict(x=0, y=-360, z=.9), G("push", "buat merge", dict(ukuran="sedang", fokus="raka", dy=-30), dur=.7), G("pull", "Exalted", dict(x=0, y=-340, z=1.05), dur=.5),
           G("ayun", "senjata", kuat=50, periode=4, sampai=7), G("punch", "51 persen", kuat=.14), G("push", "ramah", dict(x=0, y=-330, z=1.25), dur=1))))

# 9 Tyndarius
ad.append(dict(**ar("api"), musik="tegang", transisi={"jenis": "whip", "dur": .4},
  narasi="Keempat, Ultra Tyndarius. Dari sini kamu bisa dapetin Infernal Flame Pyromancer,",
  tokoh=[A("raka", -230, "hunus", "marah", "kanan", [dict(kata="Dari sini", pose="hunus", ekspresi="semangat"), dict(kata="Infernal", pose="hunus", ekspresi="terpana")], bawa=PED)],
  benda=[B("tyndarius", 210, -430, 1.15, lapis="belakang")],
  teks=[T("4. TYNDARIUS", "judul", (.5, .11), 72, warna="merah", t=.2, sampai=99), T("/ultratyndarius", "kapsul", (.5, .175), 42, t=.6, sampai=99)],
  kamera=K(dict(x=210, y=-470, z=1.8), G("goyang", .1, kuat=9, dur=.7), G("pull", "Dari sini", W, dur=.9), G("push", "Infernal", dict(ukuran="penuh", fokus="raka", dy=-90), dur=.8))))
ad.append(dict(**ar("api"), musik="semangat", transisi={"jenis": "flash", "dur": .35},
  narasi="armor plus 30 persen Gold, XP, Rep, dan Class Points, plus 35 persen damage ke All.",
  tokoh=[A("raka_api", 0, "pinggang", "bangga", "depan", [dict(kata="Class", pose="sorak", ekspresi="semangat"), dict(kata="35 persen", pose="hunus", ekspresi="marah"), dict(kata="ke All", pose="jempol", ekspresi="bangga")])],
  benda=[B("aura_api", 0, -250, 1.15, lapis="belakang", t=0)],
  teks=[T("+30%", pos=(.5, .11), uk=140, kata="30 persen", sampai_kata="Points"),
        T("GOLD", "kapsul", (.2, .215), 46, kata="Gold", sampai_kata="Points"), T("XP", "kapsul", (.42, .215), 46, kata="XP", sampai_kata="Points"),
        T("REP", "kapsul", (.6, .215), 46, kata="Rep", sampai_kata="Points"), T("CP", "kapsul", (.78, .215), 46, kata="Class", sampai_kata="Points"),
        T("+35% DAMAGE", pos=(.5, .15), uk=115, warna="oranye", kata="35 persen", sampai=99)],
  kamera=K(dict(ukuran="sedang", fokus="raka_api"), G("pull", .3, dict(x=0, y=-360, z=.98), dur=1), G("ayun", "Gold", kuat=45, periode=4, sampai=4.5),
           G("zoom_cepat", "35 persen", dict(x=0, y=-370, z=1.3)), G("goyang", "35 persen", kuat=8, dur=.5))))

# 11 wipe
ad.append(dict(**ar("biru"), musik="lucu", transisi={"jenis": "geser", "dur": .45},
  narasi="Biar nggak bikin satu tim wipe, inget tiga aturan simpel ini.",
  tokoh=[A("bimo", -270, "sedih", "sedih", aksi=[dict(t=.2, efek="bintang", efek_dur=1.8), dict(kata="inget tiga", ekspresi="kaget", pose="diam")], skala=.8),
         A("raka", 0, "sedih", "malu", aksi=[dict(t=.3, efek="keringat", efek_dur=1.8), dict(kata="inget tiga", ekspresi="semangat", pose="hunus")], skala=.8),
         A("dimas", 270, "sedih", "sedih", aksi=[dict(t=.4, efek="bintang", efek_dur=1.8), dict(kata="inget tiga", ekspresi="kaget", pose="diam")], skala=.8)],
  teks=[T("WIPE!", pos=(.5, .22), uk=190, warna="merah", kata="wipe", sampai_kata="inget"), T("3 ATURAN", pos=(.5, .2), uk=140, kata="tiga aturan", sampai=99)],
  kamera=K(dict(x=0, y=-270, z=.9), G("goyang", "wipe", kuat=14, dur=.7), G("zoom_cepat", "inget tiga", dict(ukuran="sedang", fokus="raka", y=-290, z=1.6)), G("pull", "aturan", dict(x=0, y=-300, z=.92), dur=.9))))

# 12 class
ad.append(dict(**ar("hijau"), musik="semangat", transisi={"jenis": "whip", "dur": .4},
  narasi="Satu, bawa class meta: Lord of Order, ArchPaladin, Legion Revenant, ditambah satu DPS atau support.",
  tokoh=[A("loo", -315, "pinggang", "bangga", skala=.68, aksi=[dict(kata="satu DPS", pose="sorak")]),
         A("ap", -105, "kepal", "semangat", skala=.68, bawa={"jenis": "perisai"}),
         A("lr", 105, "silang", "jahil", skala=.68, aksi=[dict(kata="satu DPS", pose="sorak")]),
         A("raka", 300, "hunus", "semangat", skala=.68, bawa=PED)],
  teks=[T("1. CLASS META", "judul", (.5, .12), 68, warna="biru", t=.2, sampai=99),
        T("LORD OF ORDER", pos=(.5, .23), uk=88, warna="kuning", kata="Lord", sampai_kata="Order"), T("ARCHPALADIN", pos=(.5, .23), uk=92, warna="putih", kata="ArchPaladin", sampai=dict(kata="Legion")),
        T("LEGION REVENANT", pos=(.5, .23), uk=80, warna="ungu", kata="Legion", sampai_kata="Revenant"), T("+ DPS / SUPPORT", pos=(.5, .23), uk=80, warna="oranye", kata="satu DPS", sampai=99)],
  kamera=K(dict(x=0, y=-280, z=.92), G("pindah", "Lord", dict(x=-290, y=-250, z=1.9), dur=.45), G("pindah", "ArchPaladin", dict(x=-105, y=-250, z=1.9), dur=.4),
           G("pindah", "Legion", dict(x=105, y=-250, z=1.9), dur=.4), G("pull", "ditambah", dict(x=15, y=-280, z=.88), dur=.8), G("punch", "DPS", kuat=.1))))

# 13 counter
ad.append(dict(**ar("ungu"), musik="tegang", transisi={"jenis": "whip", "dur": .4},
  narasi="Dua, pas lawan Ezrajal dan Engineer, langsung berhenti mukul begitu muncul tulisan Counter Attack!",
  tokoh=[A("raka", -230, "hunus", "marah", "kanan", [dict(kata="lawan", pose="hunus", ekspresi="semangat"), dict(kata="Engineer", pose="hunus", ekspresi="marah"),
         dict(kata="langsung berhenti", pose="kaget", ekspresi="kaget", bawa=False), dict(kata="Counter", pose="silang", ekspresi="tenang", efek="keringat", efek_dur=1.5)], bawa=PED)],
  benda=[B("ezrajal", 200, -400, 1.2, lapis="belakang", t=0)],
  teks=[T("2. STOP MUKUL", "judul", (.5, .12), 68, warna="merah", t=.2, sampai=99), T("STOP!", pos=(.65, .24), uk=170, warna="merah", kata="langsung berhenti", sampai_kata="mukul"),
        T("COUNTER ATTACK!", pos=(.5, .22), uk=92, warna="kuning", kata="Counter", sampai=99)],
  efek=[E("garis_kecepatan", "Counter", dur=.9), E("vinyet", 0, kuat=.4, sampai=99)],
  kamera=K(W, G("push", .4, dict(x=-20, y=-330, z=1.0), dur=2), G("zoom_cepat", "langsung berhenti", dict(ukuran="sedang", fokus="raka", dy=-40)),
           G("pull", "begitu", dict(x=0, y=-320, z=.88), dur=.7), G("goyang", "Counter", kuat=16, dur=.8), G("punch", "Counter", kuat=.15))))

# 14 urutan drone / 15 orb
ad.append(dict(**ar("hijau"), musik="semangat", transisi={"jenis": "whip", "dur": .4},
  narasi="Tiga, ikutin urutan target. Di Engineer, Defense Drone dulu, baru Attack Drone.",
  tokoh=[A("nadia", -250, "tunjuk_atas", "senang", "kanan", [dict(kata="Defense", pose="tunjuk", ekspresi="semangat"), dict(kata="Attack Drone", pose="jempol", ekspresi="tertawa")])],
  benda=[B("engineer", 215, -250, .85, lapis="belakang", t=0), B("drone_def", 40, -640, 1.5, t=0), B("drone_atk", 300, -640, 1.5, t=0),
         B("centang", 40, -640, 2, kata="Defense", geser=.7), B("centang", 300, -640, 2, kata="Attack Drone", geser=.6)],
  teks=[T("3. URUTAN TARGET", "judul", (.5, .12), 64, warna="hijau", t=.2, sampai=99),
        T("Defense, lalu Attack", "kapsul", (.5, .185), 44, kata="Di Engineer", sampai=99)],
  kamera=K(dict(ukuran="sedang", fokus="nadia"), G("pull", "Di Engineer", dict(x=0, y=-380, z=.88), dur=.7), G("push", "Defense", dict(x=20, y=-420, z=.98), dur=.6),
           G("pindah", "baru Attack", dict(x=110, y=-450, z=1.12), dur=.5), G("pull", "Attack Drone", dict(x=0, y=-380, z=.9), dur=.8, geser=.8))))
ad.append(dict(**ar("api"), musik="semangat", transisi={"jenis": "whip", "dur": .4},
  narasi="Di Tyndarius, orb kiri dulu, baru orb kanan, dan jangan bunuh dua-duanya barengan.",
  tokoh=[A("raka", 0, "tunjuk_kiri", "semangat", "depan", [dict(kata="orb kiri", pose="tunjuk_kiri"), dict(kata="orb kanan", pose="tunjuk"),
         dict(kata="jangan bunuh", pose="silang", ekspresi="cemas")], skala=.8)],
  benda=[B("tyndarius", 0, -640, 1.0, lapis="belakang", t=0), B("orb", -270, -330, 1.7, t=0, sampai=99), B("orb", 270, -330, 1.7, t=0, sampai=99),
         B("centang", -270, -330, 1.7, kata="kiri", geser=.4, sampai=dict(kata="jangan bunuh")), B("centang", 270, -330, 1.7, kata="kanan", geser=.4, sampai=dict(kata="jangan bunuh"))],
  teks=[T("1", pos=(.18, .43), uk=130, kata="orb kiri", sampai_kata="orb kanan"), T("2", pos=(.82, .43), uk=130, kata="orb kanan", sampai_kata="jangan"),
        T("Kiri, lalu kanan", "kapsul", (.5, .12), 52, t=.3, sampai_kata="orb kanan"), T("JANGAN BARENGAN!", pos=(.5, .13), uk=84, warna="merah", kata="jangan bunuh", sampai=99)],
  kamera=K(dict(x=0, y=-620, z=1.5), G("pull", .5, dict(x=0, y=-370, z=.92), dur=.7), G("pindah", "orb kiri", dict(x=-120, y=-350, z=1.15), dur=.5),
           G("pindah", "orb kanan", dict(x=120, y=-350, z=1.15), dur=.5), G("pull", "jangan bunuh", dict(x=0, y=-370, z=.92), dur=.6), G("goyang", "jangan bunuh", kuat=8, dur=.5))))

# 16 penutup
ad.append(dict(latar="padang", waktu="sore", musik="ceria", transisi={"jenis": "iris", "dur": .55},
  narasi="Cuma butuh 10 sampai 15 menit sehari, progres akunmu bakal jauh lebih cepet.",
  tokoh=[A("raka_api", -900, "jalan", "bangga", "kanan", [dict(t=.05, ke_x=-10, durasi=2.6, gaya="jalan"), dict(kata="progres", pose="hunus", ekspresi="tertawa", hadap="depan", efek="kilau", efek_dur=1.8)], bawa=PED)],
  teks=[T("10-15 MENIT", pos=(.5, .2), uk=120, kata="10 sampai", sampai_kata="sehari"), T("LEVEL UP!", pos=(.5, .2), uk=140, warna="kuning", kata="jauh lebih", sampai=99)],
  kamera=K(dict(ukuran="penuh", fokus="raka_api"), G("ikut", 0, fokus="raka_api", sampai=2.5), G("pindah", 2.2, dict(x=0, y=-330, z=1.05), dur=.8), G("punch", "jauh lebih", kuat=.14))))
ad.append(dict(latar="taman", waktu="sore", musik="ceria", transisi={"jenis": "geser", "dur": .45},
  narasi="Ultra Daily mana yang paling sering bikin tim kamu gagal? Tulis di kolom komentar!",
  tokoh=[A("raka", -170, "mikir", "mikir", "kanan", [dict(t=.4, efek="tanya", efek_dur=2), dict(kata="Tulis", pose="lambai", ekspresi="tertawa", hadap="depan")]),
         A("nadia", 180, "angkat_bahu", "mikir", "kiri", [dict(kata="gagal", pose="tepuk", ekspresi="tertawa"), dict(kata="Tulis", pose="tunjuk_atas", ekspresi="semangat", hadap="depan")])],
  teks=[T("TULIS DI KOMENTAR!", pos=(.5, .2), uk=78, warna="kuning", kata="Tulis", sampai=99)],
  kamera=K(dict(ukuran="sedang", fokus="raka"), G("whip", "paling sering", dict(ukuran="sedang", fokus="nadia")), G("pull", "Tulis", dict(x=0, y=-330, z=1.0), dur=.8), G("punch", "komentar", kuat=.1))))

# waktu kata hasil transkrip (input/words.json) -> awal tiap adegan tepat sebelum kata pertamanya
wf = os.path.join(D, "input", "words.json")
if vo and os.path.exists(wf):
    ws, k = json.load(open(wf)), 0
    for i, a in enumerate(ad):
        if i:
            a["mulai"] = round(max(ws[k - 1]["e"] - .05, ws[k]["s"] - .15), 3)
        k += len(a["narasi"].split())
    assert k == len(ws), (k, len(ws))

proj = {"judul": "Ultra Daily AQW", "ukuran": [1080, 1920], "fps": 30, "vo": os.path.relpath(vo[0], D) if vo else None,
        "musik": "auto", "mood_musik": "semangat", "subtitle": True, "fade_masuk": 0.0, "fade_keluar": .6,
        "tokoh": {"raka": "raka", "nadia": "nadia", "bimo": "bimo", "dimas": "dimas",
                  "raka_api": {"dasar": "raka", "kemeja": [226, 70, 50], "dasi": "kuning", "bawah_warna": [120, 30, 40]},
                  "loo": {"dasar": "nadia", "hijab": "kuning", "hijab_tua": [220, 160, 40], "dasi": "kuning"},
                  "ap": {"dasar": "dimas", "kemeja": [150, 200, 250], "dasi": "kuning"},
                  "lr": {"dasar": "bimo", "kemeja": [110, 80, 170], "dasi": "hitam"}},
        "adegan": ad}
json.dump(proj, open(os.path.join(D, "proyek.json"), "w"), indent=1, ensure_ascii=False)
open(os.path.join(D, "input", "naskah.txt"), "w").write("\n\n".join(a["narasi"] for a in ad) + "\n")
