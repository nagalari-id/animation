from PIL import Image, ImageDraw, ImageFont
import textwrap
F="/usr/share/fonts/opentype/inter/"
fT=ImageFont.truetype(F+"InterDisplay-Black.otf",96)
fS=ImageFont.truetype(F+"Inter-Medium.otf",38)
fN=ImageFont.truetype(F+"InterDisplay-Black.otf",58)
fG=ImageFont.truetype(F+"Inter-BoldItalic.otf",34)
fB=ImageFont.truetype(F+"Inter-Medium.otf",30)
C=[
("Godok","Si Nekat Pemimpin Geng",["Berani dan spontan, maju duluan sebelum mikir","Setia kawan, paling depan kalau teman susah","Gampang panik, tapi pantang mundur"]),
("Yaya","Si Kreatif yang Rapi",["Ramah dan lembut ke semua orang","Kreatif, penuh ide dan suka berkhayal","Teliti, suka hal kecil yang manis"]),
("Zeke","Si Santai Sok Cool",["Kalem, susah dibikin panik","Jahil, suka nyeletuk sambil senyum","Diam-diam pelindung teman"]),
("Arjune","Si Pendiam Misterius",["Irit bicara, lebih banyak mengamati","Gaya nomor satu, selalu stylish","Pemikir, jawabannya sering tak terduga"]),
("Faw","Si Ceria Penyemangat",["Polos dan gampang tertawa","Selalu menghibur teman yang sedih","Sedikit ceroboh, tapi tulus"]),
("Yin","Si Dingin yang Puitis",["Tenang dan elegan, jarang tersenyum","Kelihatan dingin, sebenarnya perhatian","Misterius, suka suasana sunyi"]),
("Tobel","Si Imut yang Usil",["Manis dan imut, tapi suka iseng","Selalu lapar, terutama makanan manis","Ekspresif, gampang ngambek dan cepat baik"]),
("Mon","Si Kucing Manja",["Manja dan gampang akrab","Penasaran, semua hal ingin dicoba","Iseng, hobi bikin kejutan kecil"]),
("Cindy","Si Jutek tapi Peduli",["Disiplin dan suka aturan","Gengsian, cemberut tapi selalu menolong","Tegas, berani menegur yang salah"]),
("Pisang","Si Bayangan Misterius",["Hampir tak pernah bicara","Muncul tiba-tiba, bikin kaget","Humornya datar tapi bikin ngakak"]),
("Uni","Si Percaya Diri yang Modis",["Penuh gaya, pusat perhatian","Supel, gampang dapat teman baru","Optimis dan suka tampil di depan kamera"]),
]
TW,IH,NB,TB,G=600,780,84,330,26
COLS=4; W=COLS*TW+(COLS+1)*G; HEAD=240
rows=[C[0:4],C[4:8],C[8:11]]; CH=IH+NB+TB
H=HEAD+len(rows)*(CH+G)+G
im=Image.new("RGB",(W,H),"#141418"); d=ImageDraw.Draw(im)
def ctext(x,y,t,f,fill): w=d.textlength(t,font=f); d.text((x-w/2,y),t,font=f,fill=fill)
ctext(W/2,50,"Jajaran Semua Karakter",fT,"#ffd21f")
ctext(W/2,165,"11 avatar balok project-roblox dan sifat mereka",fS,"#c9cbd3")
for r,row in enumerate(rows):
    x0=(W-(len(row)*TW+(len(row)-1)*G))//2; y=HEAD+r*(CH+G)
    for j,(n,tag,bul) in enumerate(row):
        i=C.index((n,tag,bul)); x=x0+j*(TW+G)
        im.paste(Image.open(f"/tmp/roster/RosterTile_{i}_50s.jpg").resize((TW,IH)),(x,y))
        d.rectangle([x,y+IH,x+TW,y+IH+NB],fill="#ffd21f")
        ctext(x+TW/2,y+IH+8,n,fN,"#141418")
        d.rectangle([x,y+IH+NB,x+TW,y+CH],fill="#23242b")
        ctext(x+TW/2,y+IH+NB+22,tag,fG,"#ffd21f")
        yy=y+IH+NB+82
        for b in bul:
            for k,ln in enumerate(textwrap.wrap(b,34)):
                if k==0: d.ellipse([x+30,yy+12,x+40,yy+22],fill="#ffd21f")
                d.text((x+54,yy),ln,font=fB,fill="#ececf0"); yy+=40
            yy+=6
        assert yy<=y+CH, (n,yy-(y+CH))
im.save("out/roster/jajaran.jpg",quality=92)
print(im.size)
