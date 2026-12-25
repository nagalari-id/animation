"""Membuat proyek video AQW baru dari skill ini.
  python <skill>/scripts/buat_proyek.py <folder proyek>            film pembuka 3 adegan, untuk diganti isinya
  python <skill>/scripts/buat_proyek.py <folder proyek> --contoh   film "Ultra Daily" lengkap (40 shot), untuk ditiru atau direvisi
Yang mana pun yang dipilih, film Ultra Daily tetap disalin ke <proyek>/contoh/ sebagai rujukan tulisan."""
import os, shutil, sys
a = [x for x in sys.argv[1:] if not x.startswith("--")]
if len(a) != 1: sys.exit(__doc__)
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "template"); P = os.path.abspath(a[0]); isi = os.path.join(T, "contoh" if "--contoh" in sys.argv else "awal")
if os.path.exists(P) and os.listdir(P): sys.exit(f"{P} sudah berisi; pakai folder baru supaya tidak ada yang tertimpa")
shutil.copytree(os.path.join(T, "proyek"), P, dirs_exist_ok=True, ignore=shutil.ignore_patterns("node_modules", "__pycache__", "tmp", "out")); shutil.copytree(os.path.join(T, "contoh"), os.path.join(P, "contoh"))
for d in ("voice", "audio/in", "out", "tmp", "aset/asli", "aset/besar"): os.makedirs(os.path.join(P, d), exist_ok=True)
for n in os.listdir(isi):
    ke = {"acara.py": "audio", "naskah.txt": "voice", "naskah_tts.txt": "voice", "words.json": "voice"}.get(n, "src/film"); shutil.copy(os.path.join(isi, n), os.path.join(P, ke, n))
print("proyek siap:", P); print("lanjut: cd ke sana, npm install, lalu taruh VO di voice/voice.wav dan naskahnya di voice/naskah.txt (atau python scripts/waktu_kata.py --rencana untuk pratinjau tanpa VO)")
