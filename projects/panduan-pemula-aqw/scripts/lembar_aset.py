"""Lembar aset untuk dikirim ke user: python scripts/lembar_aset.py -> out/Aset_Panduan_Pemula.jpg (jalankan dulu: SKALA=0.5 KOL=5 LEBAR=400 node scripts/lembar.mjs uji "45,105,...,1185")"""
import glob, os, subprocess
from PIL import Image
A = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); os.chdir(A); P = "file://" + A + "/public/"
S = [i.crop((x, y, x + 400, y + 711)) for i in map(Image.open, sorted(glob.glob("out/uji_?.jpg"))) for y in range(0, i.height - 700, 715) for x in range(0, i.width - 390, 404)]; S = [c for c in S if c.convert("L").getextrema()[1] > 60]  # petak kosong dibuang
for b in range(0, len(S), 5):
    r = Image.new("RGB", (2016, 711), (21, 16, 28)); [r.paste(c, (404 * j, 0)) for j, c in enumerate(S[b:b + 5])]; r.save(f"out/baris_{b // 5 + 1}.jpg", quality=92)
g = lambda n, t, h, k="": f'<figure class="{k}"><div style="height:{h}px"><img src="{P}aqw/{n}.webp" style="max-height:{h}px"></div><figcaption>{t}</figcaption></figure>'
sek = lambda j, isi, k="": f'{f'<h2>{j}</h2>' if j else '<div style=height:12px></div>'}<section class="{k}">{isi}</section>'
s = lambda a, b: f"{a}<small>{b}</small>"
h = f'''<meta charset=utf-8><style>@font-face{{font-family:L;src:url({P}font/lilita.woff2)}}@font-face{{font-family:B;src:url({P}font/baloo800.woff2)}}
*{{box-sizing:border-box}}body{{margin:0;width:1600px;background:linear-gradient(#231a2c,#15101c);color:#fff;font-family:B;padding:44px 46px 50px}}h1{{font:400 92px/1 L;margin:0;color:#ffc52e}}p{{font-size:34px;margin:6px 0 4px;color:#d8ccdf}}h2{{font:400 50px/1 L;margin:40px 0 18px;color:#fff}}
section{{display:flex;gap:18px;flex-wrap:wrap}}figure{{margin:0;flex:1;background:#5d6a80;border-radius:20px;padding:18px 12px 12px;text-align:center}}figure div{{display:flex;align-items:center;justify-content:center}}figure img{{max-width:100%;object-fit:contain}}figcaption{{font-size:28px;line-height:1.15;margin-top:12px}}small{{display:block;font-size:23px;color:#ffe08a}}
.peta figure{{flex:0 0 calc(25% - 14px);padding:0 0 12px;background:#33293f;overflow:hidden}}.peta img{{width:100%;height:100%;object-fit:cover;object-position:50% 55%}}.boss figure{{flex:0 0 calc(33.333% - 12px)}}</style>
<h1>ASET PANDUAN PEMULA</h1><p>Semua sudah masuk ke mesin video dan tinggal menunggu VO.</p>'''
uji = lambda i: f'<img src="file://{A}/out/baris_{i}.jpg" style="width:100%;display:block;margin-bottom:6px;border-radius:14px">'
h += "<h2>Set pemula</h2><p style='margin:-6px 0 16px'>Set of Awe (/museum) dan Master Trainer (/chchallenge). Dua-duanya nambah 25% XP dan gold.</p>" + uji(4) + sek("", "".join(g(n, t, 300) for n, t in (("awe_helm", s("Helm of Awe", "+25% XP dan gold")), ("awe_cape", s("Cape of Awe", "+25% XP dan gold")), ("mt_helm", s("Master Trainer's Helm", "+10% damage")))))
h += sek("Monster dan boss", "".join(g(n, t, 330) for n, t in (("wicewing", s("Warlord Icewing", "level 75, /join icewing")), ("horror", s("Frostspawn Horror", "/join icestormarena")), ("golem", s("Training Golem", "level 255, /join chchallenge")), ("naga_api", s("Fire Dragon", "/join firewar")), ("dtroll", s("Doomed Troll", "/join shadowbattleon")), ("tengkorak1", s("Skeletal Warrior", "/join graveyard")))), "boss")
h += sek("Senjata dan NPC", "".join(g("senjata/" + n, t, 430) for n, t in (("victory", s("Silver Victory Blade", "awal quest")), ("glory", s("Arcane Blade of Glory", "+20% XP")), ("despair", s("Shadow Blade of Despair", "+20% XP")), ("awe", s("Blade of Awe", "+10%")), ("mts", s("Master Trainer's Sword", "+30%")))) + "".join(g(n, t, 430) for n, t in (("arcana_npc", s("Arcana", "guru Mage")), ("valencia", s("Valencia", "quest Awe")))))
h += sek("Map baru", "".join(g("peta/" + n, t, 240) for n, t in (("trainers", "/trainers"), ("river", "/river"), ("firewar", "/firewar"), ("icearena", "/icestormarena"), ("shadowtown", "/shadowbattleon"), ("icewing", "/icewing"), ("iceunder", "/icestormunder"), ("halltantang", "/chchallenge"))), "peta")
h += sek("Lambang", "".join(g(n, t, 170) for n, t in (("peti", "Loot Chest"), ("roh", s("Frost Spirit", "monsternya memang nggak kelihatan")), ("tanda/enhance", "Enhancement"), ("tanda/forge", "Forge"), ("tanda/xp", "XP"), ("xpboost", "XP Boost"), ("koin_ac", "AC"))))
h += '<h2>Percobaan di mesin video</h2>' + ''.join(map(uji, (1, 2, 3)))
open("out/_lembar.html", "w").write(h)
subprocess.run(["node", "-e", "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),g=await b.newPage({viewport:{width:1600,height:1200}});await g.goto('file://'+process.argv[1]);await g.waitForTimeout(600);await g.screenshot({path:'out/Aset_Panduan_Pemula.jpg',fullPage:true,type:'jpeg',quality:90});await b.close()})()", A + "/out/_lembar.html"], check=True); os.remove("out/_lembar.html")
