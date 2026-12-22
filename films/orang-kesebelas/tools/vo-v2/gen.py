"""python3 gen.py <seed,...> [id,...]: rekam tiap kalimat dengan VoxCPM2, 2 proses sekaligus."""
import sys, subprocess, os
from concurrent.futures import ThreadPoolExecutor
from naskah import L, REF
B = os.environ.get("TTS_DIR", "/home/user/tts"); seeds = sys.argv[1].split(","); only = sys.argv[2].split(",") if len(sys.argv) > 2 else None
def go(a):
    l, s = a; o = f"{B}/out/{l[0]}_{s}.wav"
    if os.path.exists(o): return
    subprocess.run([f"{B}/b/bin/llama-tts", "-m", f"{B}/m/lm.gguf", "-mm", f"{B}/m/mm.gguf", "-t", "2", "-s", s, "--tts-speaker-file", f"{B}/out/{REF[l[2]]}", "-p", f"({l[4]}){l[5]}", "--output", o + ".part.wav"], capture_output=True)
    if os.path.exists(o + ".part.wav"): os.rename(o + ".part.wav", o)
with ThreadPoolExecutor(2) as p: list(p.map(go, [(l, s) for s in seeds for l in L if not only or l[0] in only]))
