#!/usr/bin/env python3
"""Lambang khusus Panduan Pemula (gambar sendiri): python scripts/tanda_pemula.py -> public/aqw/tanda/{enhance,xp,forge}.webp + out/tanda_pemula.jpg"""
import base64, math, os, subprocess
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); os.chdir(A); D = "public/aqw/tanda"; INK = "#1d1016"
FONT = base64.b64encode(open("public/font/lilita.woff2", "rb").read()).decode()
def kotak(isi, a, b, id): return f'''<defs><radialGradient id="{id}" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></radialGradient></defs><rect x="22" y="22" width="468" height="468" rx="84" fill="url(#{id})" stroke="{INK}" stroke-width="20"/><rect x="42" y="42" width="428" height="428" rx="66" fill="none" stroke="#ffd86a" stroke-width="12"/>{isi}'''
LANDASAN = f'''<path d="M92 292h250c44 0 78-10 104-30 2 58-34 92-92 98-26 4-34 22-22 44h30v44H150v-44h32c12-26 0-44-28-48-40-6-62-30-62-64Z" fill="#8f97ad" stroke="{INK}" stroke-width="18" stroke-linejoin="round"/><path d="M104 304h236c36 0 64-6 86-18" fill="none" stroke="#e6ebf7" stroke-width="14" stroke-linecap="round"/>'''
PALU = f'''<g transform="rotate(-32 270 170)"><rect x="252" y="150" width="34" height="170" rx="14" fill="#9a5a34" stroke="{INK}" stroke-width="16"/><rect x="186" y="74" width="166" height="92" rx="18" fill="#d6dcec" stroke="{INK}" stroke-width="18"/><path d="M200 92h136" stroke="#fff" stroke-width="14" stroke-linecap="round"/></g>'''
def kilat(x, y, r, c="#fff3a6"): return f'<polygon points="{" ".join(f"{x+(r if i%2==0 else r*.28)*math.sin(math.pi*i/4):.0f},{y-(r if i%2==0 else r*.28)*math.cos(math.pi*i/4):.0f}" for i in range(8))}" fill="{c}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
API = f'<path d="M256 96c52 52 96 92 96 156 0 56-42 98-96 98s-96-42-96-98c0-34 18-58 40-82 4 22 12 34 26 42 0-46 8-80 30-116Z" fill="#ff7a2a" stroke="{INK}" stroke-width="18" stroke-linejoin="round"/><path d="M258 196c26 28 42 48 42 78 0 28-18 48-44 48s-44-20-44-46c0-18 8-32 18-44 4 10 8 16 16 20 0-22 4-38 12-56Z" fill="#ffe06a"/>'
IK = {
 "enhance": kotak(LANDASAN + PALU + kilat(396, 150, 58) + kilat(118, 212, 40), "#4aa6e8", "#12386e", "e1"),
 "forge": kotak(LANDASAN + f'<g transform="translate(20 -52) scale(.92)">{API}</g>', "#c23a2a", "#3a0c12", "e2"),
 "xp": f'<defs><radialGradient id="x1" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#b48aff"/><stop offset="1" stop-color="#4a1fa8"/></radialGradient></defs><circle cx="256" cy="256" r="232" fill="#ffd23c" stroke="{INK}" stroke-width="20"/><circle cx="256" cy="256" r="190" fill="url(#x1)" stroke="{INK}" stroke-width="14"/><path d="M96 214A168 168 0 0 1 222 92" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="20" stroke-linecap="round"/><text x="256" y="330" text-anchor="middle" font-size="220" fill="#fff" stroke="{INK}" stroke-width="30" paint-order="stroke" stroke-linejoin="round">XP</text>',
}
hal = f'<meta charset=utf-8><style>@font-face{{font-family:L;src:url(data:font/woff2;base64,{FONT})}}body{{margin:0;background:transparent}}svg{{display:block;margin:4px;font-family:L}}</style>' + "".join(f'<svg id="{n}" width="512" height="512" viewBox="0 0 512 512">{s}</svg>' for n, s in IK.items())
open("out/_tanda.html", "w", encoding="utf-8").write(hal)
JS = """const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),g=await b.newPage({viewport:{width:1100,height:900}});await g.goto('file://'+process.argv[1]);await g.evaluate("document.fonts.load('40px L')");await g.waitForTimeout(300);for(const n of process.argv[2].split(','))await g.locator('#'+n).screenshot({path:'out/_'+n+'.png',omitBackground:true});await b.close()})()"""
subprocess.run(["node", "-e", JS, os.path.abspath("out/_tanda.html"), ",".join(IK)], check=True); o = Image.new("RGB", (len(IK) * 300, 300), (120, 128, 150))
for i, n in enumerate(IK): im = Image.open(f"out/_{n}.png").convert("RGBA"); im.save(f"{D}/{n}.webp", quality=92); os.remove(f"out/_{n}.png"); im.thumbnail((280, 280)); o.paste(im, (i * 300 + 10, 10), im)
o.save("out/tanda_pemula.jpg", quality=90)
