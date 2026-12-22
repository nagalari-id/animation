#!/usr/bin/env python3
"""Contoh penyusun efek suara film -> public/audio/sfx.wav (48 kHz stereo). Ganti isinya per film.
Butuh: pip install numpy scipy soundfile. Daftar klip: tools/sfx/KREDIT.md. Cara pakai: tools/sfxlib.py."""
import os, sys
import soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import SR, Mix, limit
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 6.0  # panjang film (dtk); waktu di bawah = detik film
m = Mix(DUR)
m.bed("bed-burung", 0, DUR, -40)                          # suasana lokasi
for i in range(4): m.put(f"langkah-semen{i % 4 + 1}", .6 + i * .42, -30, pan=-.5 + i * .3, room="luar")
m.put("desir-besar", 2.6, -26, wide=1)                    # perpindahan kamera
m.put("pop1", 3.2, -24, pan=.2)                           # benda muncul
m.put("dentum2", 4.4, -18, room="gelap")                  # aksen kejutan
out = limit(m.fx() + m.beds, .6)
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "audio", "sfx.wav")
os.makedirs(os.path.dirname(dst), exist_ok=True); sf.write(dst, out, SR, subtype="PCM_16")
print(f"{len(m.log)} bunyi, puncak {abs(out).max():.2f} -> {os.path.normpath(dst)}")
