"""Ubah voice/naskah_tts.txt (tanda <...> untuk Google AI Studio) menjadi format ElevenLabs v3: tanda [ ... ], tanpa tanda jeda (jeda dari titik, koma, dan baris kosong).
Hasil: voice/naskah_elevenlabs.txt (bertanda) dan voice/naskah_elevenlabs_polos.txt (untuk model tanpa tanda, misalnya Multilingual v2)."""
import re
t = open("voice/naskah_tts.txt", encoding="utf-8").read().strip()
t = t.replace("<short pause> ", "").replace("<gasp>", "[gasps]").replace("<laugh>", "[laughs]").replace("<sigh>", "[sighs]")
sisa = re.findall(r"<[^>]+>", t); assert not sisa, sisa
v3 = "\n\n".join("[excited] " + p for p in t.split("\n\n")) + "\n"
polos = re.sub(r" ?\[[^\]]+\]", "", t).strip() + "\n"
open("voice/naskah_elevenlabs.txt", "w", encoding="utf-8").write(v3); open("voice/naskah_elevenlabs_polos.txt", "w", encoding="utf-8").write(polos)
print("bertanda", len(v3), "huruf; polos", len(polos), "huruf; tanda:", {x: v3.count(x) for x in sorted(set(re.findall(r"\[[^\]]+\]", v3)))})
