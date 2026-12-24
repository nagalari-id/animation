"""Lembar gerak dari potongan render: python scripts/strip.py keluaran.jpg <folder> 00000 00090 ..."""
import subprocess, sys, io
from PIL import Image
im = []
for p in sys.argv[3:]:
    r = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-i", f"{sys.argv[2]}/p{p}.mp4", "-vf", "select='not(mod(n,8))',scale=150:-1,tile=12x1:padding=2", "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True, check=True)
    im.append(Image.open(io.BytesIO(r.stdout)).convert("RGB"))
S = Image.new("RGB", (max(i.width for i in im), sum(i.height for i in im))); y = 0
for i in im: S.paste(i, (0, y)); y += i.height
S.save(sys.argv[1], quality=90)
