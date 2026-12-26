#!/usr/bin/env python3
"""Lambang untuk tutorial Ultra Darkon. Dua sumber: gambar SVG buatan sendiri (di bawah) dan ikon item asli dari game yang latarnya dibuang.
   python scripts/tanda.py            -> public/aqw/tanda/*.webp + out/tanda.jpg
Ikon item mentah (latar abu-abu polos) dibaca dari aset/asli/item_*.png; yang tidak ada dilewati."""
import base64, os, subprocess, math
import numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); os.chdir(A); D = "public/aqw/tanda"; os.makedirs(D, exist_ok=True); os.makedirs("out", exist_ok=True)
FONT = next(os.path.join(r, f) for r, _, F in os.walk("public") for f in F if "ilita" in f); INK = "#1d1016"
b64 = lambda p: base64.b64encode(open(p, "rb").read()).decode()

def kotak(isi, a, b, id):  # bingkai persegi seperti ikon skill di game
    return f'''<defs><radialGradient id="{id}" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></radialGradient></defs>
<rect x="22" y="22" width="468" height="468" rx="84" fill="url(#{id})" stroke="{INK}" stroke-width="20"/><rect x="42" y="42" width="428" height="428" rx="66" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="8"/>{isi}'''
def bulat(isi, a, b, c, id):
    return f'''<defs><radialGradient id="{id}" cx=".42" cy=".34" r=".8"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></radialGradient></defs>
<circle cx="256" cy="256" r="232" fill="{c}" stroke="{INK}" stroke-width="20"/><circle cx="256" cy="256" r="194" fill="url(#{id})" stroke="{INK}" stroke-width="14"/><path d="M92 210 A172 172 0 0 1 220 88" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="16" stroke-linecap="round"/>{isi}'''
# ikon Focus (efek Scroll of Enrage) persis seperti di game: tengkorak cokelat keemasan di kotak abu-abu tua berbingkai logam. Bayangan jamnya digambar di src/film/lambang.ts
TENGKORAK = '''<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bdb9b0"/><stop offset=".12" stop-color="#8f8b84"/><stop offset=".88" stop-color="#6d6963"/><stop offset="1" stop-color="#989389"/></linearGradient><clipPath id="tk"><path d="M385 200C275 200 188 285 188 385c0 66 34 108 78 134l4 92c76 10 154 12 228 8l12-98c40-28 66-76 66-134 0-104-82-187-191-187Z"/></clipPath></defs>
<g transform="translate(-55 -78) scale(.7355 .7575)"><rect x="92" y="138" width="662" height="608" rx="44" fill="url(#g1)" stroke="#16130f" stroke-width="16"/><rect x="129" y="178" width="588" height="532" rx="26" fill="#2b2a2a" stroke="#16130f" stroke-width="13"/>
<g clip-path="url(#tk)"><rect x="150" y="180" width="460" height="460" fill="#ac8a55"/><path d="M150 180h150c-22 50-22 110-4 160 30 40 60 54 66 92 4 40-30 34-22 70 12 40 56 50 20 60-26-6-40-30-72-78-18 0-14 40 14 66 14 14 30 26 38 44 6 14 6 22 4 40H150Z" fill="#7b5d36"/><path d="M620 180v460H476c16-34 22-70 26-108 10-30 40-60 44-110 4-70 2-150-34-216Z" fill="#8d6c40"/><path d="M392 380c40-26 60-30 62-20-20 20-30 44-24 90Z" fill="#8d6c40"/></g>
<ellipse cx="295" cy="403" rx="56" ry="49" fill="#0c0a08"/><ellipse cx="480" cy="403" rx="52" ry="49" fill="#0c0a08"/><path d="M386 440c-14 18-28 44-26 66 14 16 40 18 54 4 4-20-12-48-28-70Z" fill="#0c0a08"/><path d="M380 404c26 10 50 32 58 60l-14 30c-12-32-28-62-44-90Z" fill="#f1e3c4"/>
<g stroke="#7b5d36" stroke-width="9" stroke-linecap="round"><path d="M352 592v22M396 596v22M440 592v24"/></g></g>'''
def bidik(c, w, r=196): return f'<g fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"><circle cx="256" cy="256" r="{r-26}"/>' + "".join(f'<path d="M256 {256-r}v44" transform="rotate({k*90} 256 256)"/>' for k in range(4)) + "</g>"
TANAH = f'<path d="M96 424c20-52 80-76 160-76s140 24 160 76c4 14-6 26-22 26H118c-16 0-26-12-22-26Z" fill="#4a2230" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/><path d="M140 408c24-26 66-36 104-37" fill="none" stroke="#7a3a4a" stroke-width="12" stroke-linecap="round"/>'
def biji(x, y, s): return f'<g transform="translate({x} {y}) scale({s})"><path d="M0-96c44 34 66 74 60 116-5 38-30 60-60 60s-55-22-60-60c-6-42 16-82 60-116Z" fill="#2c0f18" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/><path d="M2-58l-14 44 22 22-20 50" fill="none" stroke="#ff3a2a" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 8l24 16M-12-14l-22 6" stroke="#ff3a2a" stroke-width="9" stroke-linecap="round"/><path d="M-34-20c4-14 12-28 20-38" stroke="#fff" stroke-opacity=".45" stroke-width="9" fill="none" stroke-linecap="round"/></g>'
def daun(x, y, r, s, c="#c4202a", k="#ff5a48"): return f'<g transform="translate({x} {y}) rotate({r}) scale({s})"><path d="M0 0c20-52 66-78 132-74-14 14-18 24-16 38-16-2-26 4-32 18-14-4-26 0-34 14-16-4-32-4-50 4Z" fill="{c}" stroke="{INK}" stroke-width="{13/s}" stroke-linejoin="round"/><path d="M14-12c24-24 54-40 90-50" stroke="{k}" stroke-width="8" fill="none" stroke-linecap="round"/></g>'
SABIT = f'<g><path d="M104 440 300 118" stroke="{INK}" stroke-width="44" stroke-linecap="round"/><path d="M104 440 300 118" stroke="#8a5a44" stroke-width="22" stroke-linecap="round"/><path d="M262 104C340 0 508 70 486 300c-34-84-104-128-206-130Z" fill="#e8ecf6" stroke="{INK}" stroke-width="18" stroke-linejoin="round"/><path d="M300 104c70-40 136 6 158 96" stroke="#ff3a2a" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M252 88l58 92" stroke="{INK}" stroke-width="44" stroke-linecap="round"/><path d="M252 88l58 92" stroke="#e8b23a" stroke-width="22" stroke-linecap="round"/></g>'
def bintang(n, r1, r2, c, putar=0): return f'<polygon points="{" ".join(f"{256+(r1 if i%2==0 else r2)*math.cos(math.pi*i/n+putar):.0f},{256+(r1 if i%2==0 else r2)*math.sin(math.pi*i/n+putar):.0f}" for i in range(2*n))}" fill="{c}" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/>'
def nada(s, c="#ff2f9a", t="#ffe3f2"): return f'''<g style="filter:drop-shadow(0 0 16px {c}) drop-shadow(0 0 34px {c})"><text x="256" y="300" text-anchor="middle" font-size="{236 if len(s)<3 else 190}" fill="{t}" stroke="{c}" stroke-width="22" paint-order="stroke" stroke-linejoin="round">{s}</text>
<path d="M176 432V346l160-26v84" fill="none" stroke="{t}" stroke-width="15" stroke-linejoin="round"/><ellipse cx="154" cy="434" rx="28" ry="20" transform="rotate(-18 154 434)" fill="{t}"/><ellipse cx="314" cy="406" rx="28" ry="20" transform="rotate(-18 314 406)" fill="{t}"/></g>'''
def panahPutar():
    o = ""
    for k, (c, t) in enumerate((("#3f7bff", "#a9c8ff"), ("#18b8b0", "#a6fff4"))):
        o += f'<g transform="rotate({k*180} 256 256)"><path d="M92 300A170 170 0 0 1 338 107" fill="none" stroke="{INK}" stroke-width="84"/><path d="M92 300A170 170 0 0 1 338 107" fill="none" stroke="{c}" stroke-width="54"/><path d="M104 262A156 156 0 0 1 318 114" fill="none" stroke="{t}" stroke-width="12" stroke-linecap="round"/><path d="M322 36l112 128-158 34Z" fill="{c}" stroke="{INK}" stroke-width="17" stroke-linejoin="round"/></g>'
    return o
PERISAI = f'''<path d="M256 30c60 40 124 56 196 56 4 178-46 320-196 396C106 406 56 264 60 86c72 0 136-16 196-56Z" fill="#e8b23a" stroke="{INK}" stroke-width="20" stroke-linejoin="round"/><path d="M256 82c46 26 92 40 146 44-2 142-42 242-146 302-104-60-144-160-146-302 54-4 100-18 146-44Z" fill="#fff3cf" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/><path d="M256 82c46 26 92 40 146 44-2 142-42 242-146 302Z" fill="#f2d68e"/>
<text x="256" y="348" text-anchor="middle" font-size="270" fill="#c4202a" stroke="{INK}" stroke-width="26" paint-order="stroke" stroke-linejoin="round">5</text>'''
SASARAN = f'<g>{bidik(INK, 62, 168)}{bidik("#ffffff", 32, 168)}<circle cx="256" cy="256" r="52" fill="#ffd24a" stroke="{INK}" stroke-width="16"/><circle cx="242" cy="240" r="13" fill="#fff"/></g>'
PALANG = f'<path d="M206 116h100v90h90v100h-90v90H206v-90h-90V206h90Z" fill="#ffffff" stroke="{INK}" stroke-width="18" stroke-linejoin="round"/><path d="M306 116v90h90v100h-90v90h-26V280h90v-48h-90V116Z" fill="#cfe9d6"/><path d="M138 258h62l18-40 34 84 26-60 14 16h82" fill="none" stroke="#e2303a" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>'
def larang(): return f'<g fill="none"><circle cx="256" cy="256" r="214" stroke="{INK}" stroke-width="66"/><path d="M106 106 406 406" stroke="{INK}" stroke-width="66"/><circle cx="256" cy="256" r="214" stroke="#ee2a24" stroke-width="40"/><path d="M106 106 406 406" stroke="#ee2a24" stroke-width="40"/><path d="M80 190A190 190 0 0 1 190 80" stroke="#ff9a8a" stroke-width="10" stroke-linecap="round"/></g>'
JUBAH = f'<image href="data:image/webp;base64,{b64("../farming-gold-aqw/public/aqw/cape_awe.webp")}" x="86" y="30" width="350" height="452" style="filter:brightness(1.3) saturate(1.1)"/>' if os.path.exists("../farming-gold-aqw/public/aqw/cape_awe.webp") else ""
JAM = f'<rect x="222" y="14" width="68" height="60" rx="14" fill="#e8b23a" stroke="{INK}" stroke-width="16"/><path d="M400 104l40 40" stroke="{INK}" stroke-width="44" stroke-linecap="round"/><path d="M400 104l40 40" stroke="#e8b23a" stroke-width="20" stroke-linecap="round"/><circle cx="256" cy="284" r="206" fill="#e8b23a" stroke="{INK}" stroke-width="20"/><circle cx="256" cy="284" r="162" fill="#fff6e2" stroke="{INK}" stroke-width="12"/><path d="M256 284V122A162 162 0 1 1 142 169Z" fill="#ff6a5a" fill-opacity=".55"/>' + "".join(f'<path d="M256 136v22" stroke="{INK}" stroke-width="11" transform="rotate({k*30} 256 284)"/>' for k in range(12)) + f'<text x="256" y="328" text-anchor="middle" font-size="124" fill="#c4202a" stroke="#fff6e2" stroke-width="26" paint-order="stroke" stroke-linejoin="round">4:30</text>'
def bar(isi, ket):  # contoh batang HP: garis di 70% dan 20%; di video isinya bergerak
    X = lambda p: 60 + 880 * p
    return f'''<rect x="30" y="66" width="940" height="92" rx="46" fill="#e8b23a" stroke="{INK}" stroke-width="16"/><rect x="56" y="84" width="888" height="56" rx="28" fill="#2a0d14"/><clipPath id="c{ket}"><rect x="60" y="88" width="880" height="48" rx="24"/></clipPath><g clip-path="url(#c{ket})"><rect x="60" y="88" width="{880*isi}" height="48" fill="#e0242a"/><rect x="60" y="92" width="{880*isi}" height="14" fill="#ff8a7a"/></g>''' + "".join(f'<path d="M{X(p)} 76v72" stroke="#fff" stroke-width="9"/><path d="M{X(p)} 60l-24-34h48Z" fill="{c}" stroke="{INK}" stroke-width="11" stroke-linejoin="round"/>' for p, c in ((.7, "#5fd0ff"), (.2, "#ffd24a")))
IK = {
 "tengkorak": TENGKORAK,
 "benih1": bulat(TANAH + biji(256, 292, 1.35), "#f3c9d6", "#a54a68", "#5a1a2c", "g2"),
 "benih2": bulat(TANAH + f'<path d="M256 380C250 320 272 280 256 210" stroke="{INK}" stroke-width="36" fill="none" stroke-linecap="round"/><path d="M256 380C250 320 272 280 256 210" stroke="#c4202a" stroke-width="16" fill="none" stroke-linecap="round"/>' + daun(258, 268, 0, .95) + f'<g transform="matrix(-1 0 0 1 514 0)">{daun(256, 310, 6, .85)}</g>' + biji(256, 184, .72), "#ffc9b0", "#c4502f", "#7a1c1c", "g3"),
 "benih3": bulat(f'<g>{TANAH}</g>' + daun(236, 368, 12, .8) + f'<g transform="matrix(-1 0 0 1 480 0)">{daun(256, 372, 10, .8)}</g>' + SABIT, "#ff8a6a", "#8a0f18", "#2a0810", "g4"),
 "taunt": bulat(SASARAN, "#ff7a5a", "#b01a1e", "#ffb04a", "g5"), "heal": bulat(PALANG, "#7be08a", "#1c8a4a", "#d8ffb0", "g6"),
 "vainglory": JUBAH + f'<g transform="translate(270 262) scale(.47)"><circle cx="256" cy="256" r="214" fill="#fff"/>{larang()}</g>', "perisai5": PERISAI, "jam": JAM, "putar": panahPutar(),
 **{f"nada_{s.lower()}": nada(s) for s in ("RE", "MI", "FA", "SOL", "LA", "SI")}, "nada_do": bintang(14, 246, 176, "#ff3a1e", .1) + bintang(14, 190, 140, "#ffcf3a", .3) + f'<text x="256" y="338" text-anchor="middle" font-size="230" fill="#fff" stroke="{INK}" stroke-width="30" paint-order="stroke" stroke-linejoin="round">DO</text>',
}
def item(n):  # ikon item game di latar polos (28,28,28): alfa dari terang piksel, warna dikembalikan
    p = f"aset/asli/item_{n}.png"
    if not os.path.exists(p): return None
    a = np.asarray(Image.open(p).convert("RGB")).astype(np.float32); d = np.abs(a - a[2, 2]).max(-1); al = np.clip((d - 6) / 26, 0, 1)
    if n == "enrage2": h, w = al.shape; al[int(h * .925):, :int(w * .19)] = 0 # buang sisa tulisan di pojok
    from scipy.ndimage import binary_fill_holes; al = np.maximum(al, binary_fill_holes(al > .9)); c = np.where(al[..., None] > .02, (a - a[2, 2] * (1 - al[..., None])) / np.maximum(al[..., None], .02), a)
    o = Image.fromarray(np.dstack([c.clip(0, 255), al * 255]).astype(np.uint8), "RGBA"); o = o.crop(o.getbbox()); k = 420 / max(o.size); return o.resize((round(o.width * k), round(o.height * k)), Image.LANCZOS)
hal = f'<style>@font-face{{font-family:L;src:url(data:font/woff2;base64,{b64(FONT)})}}body{{margin:0;background:transparent}}svg{{display:block;margin:4px;font-family:L}}</style>' + "".join(f'<svg id="{n}" width="512" height="512" viewBox="0 0 512 512">{s}</svg>' for n, s in IK.items()) + "".join(f'<svg id="{n}" width="1000" height="180" viewBox="0 0 1000 180">{bar(v, n)}</svg>' for n, v in (("hp100", 1), ("hp20", .2)))
open("out/_tanda.html", "w", encoding="utf-8").write("<meta charset=utf-8>" + hal)
JS = """const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),g=await b.newPage({viewport:{width:1100,height:900}});await g.goto('file://'+process.argv[1]);await g.evaluate("document.fonts.load('40px L')");await g.waitForTimeout(300);for(const n of process.argv[2].split(','))await g.locator('#'+n).screenshot({path:'out/_'+n+'.png',omitBackground:true});await b.close()})()"""
N = [*IK, "hp100", "hp20"]; subprocess.run(["node", "-e", JS, os.path.abspath("out/_tanda.html"), ",".join(N)], check=True)
for n in N: Image.open(f"out/_{n}.png").convert("RGBA").save(f"{D}/{n}.webp", quality=92); os.remove(f"out/_{n}.png")
for n in ("tonic", "elixir", "potion", "scroll", "enrage2"):
    im = item(n)
    if im: im.save(f"{D}/{n}.webp", quality=93)
F = sorted(f for f in os.listdir(D)); k = 7; o = Image.new("RGB", (k * 230, math.ceil(len(F) / k) * 230), (120, 128, 150))
for i, f in enumerate(F): im = Image.open(f"{D}/{f}").convert("RGBA"); im.thumbnail((214, 214)); o.paste(im, (i % k * 230 + 8 + (214 - im.width) // 2, i // k * 230 + 8 + (214 - im.height) // 2), im)
o.save("out/tanda.jpg", quality=90); print(len(F), "lambang:", " ".join(f[:-5] for f in F))
