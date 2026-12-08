import json,subprocess,numpy as np,soundfile as sf
SR=44100
raw=subprocess.run(["ffmpeg","-v","error","-i","vo/vo.mp3","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout
x=np.frombuffer(raw,np.float32).copy()
# id, speaker, src start, src end, pre-gap, caption text
L=[
("G1","godok",0.0,13.10,0.30,"Besok Ujian Akhir Semester. Dan satu-satunya hal yang gue buka selama 6 bulan terakhir cuma tutup botol saus di kantin. Malam ini, hidup dan mati kami bergantung pada satu misi: Sistem Kebut Semalam!"),
("M1","mon",26.42,32.30,1.10,"Oke, karena waktunya cuma semalam, kita langsung fokus ke kisi-kisi Matematika dan Biologi, ya."),
("A1","arjune",39.08,48.45,0.35,"Nggak perlu ngapalin rumus, Mon. Secara statistik, kalau soal pilihan ganda dan kita mentok, jawab aja C. Peluang benernya 25%"),
("C1","cindy",54.08,61.75,0.35,"Tunggu dulu! Jangan mulai dulu! Judul babnya belum aku kasih sticker kelinci, nanti materinya nggak masuk ke otak tahu!"),
("Y1","yaya",61.80,66.40,1.70,"Ini belajar bareng apa pameran anak-anak yang siap tinggal kelas sih?!"),
("G2","godok",13.28,18.62,1.00,"Otak gue ngebul! Gimana cara ngapalin istilah Biologi yang panjangnya kayak kereta api begini?!"),
("Z1","zeke",89.15,100.45,0.35,"Lemah! Belajar itu pakai metode jembatan keledai. Dengerin baik-baik: Fotosintesis artinya proses foto-foto pas lagi sinting di bawah sinar matahari!"),
("F1","faw",108.80,113.15,0.35,"Wah, pinter banget Kak Zeke! Aku catet ya biar nggak lupa!"),
("Y2","yaya",66.60,71.60,0.35,"Kalau besok kertas ujian lo dicoret merah sama guru, gue ketawain paling depan, Zek."),
("YIN","yin",113.22,118.05,1.20,"Mitokondria... retikulum endoplasma... nukleus..."),
("G3","godok",18.84,22.78,1.90,"Yin! Lo lagi baca rangkuman Biologi apa lagi manggil penghuni komplek sebelah?!"),
("M2","mon",32.50,38.95,1.80,"Ini intisari paling penting yang udah aku rangkum. Tinggal 3 jam lagi sebelum berangkat. Ayo hafalin bareng-bareng!"),
("Z2","zeke",100.90,108.78,4.60,"Gila, nggak sia-sia begadang semalaman. Semua rumus Matematika sama Biologi udah nempel permanen di kepala gue!"),
("G4","godok",22.90,26.10,0.35,"Sama! Pengawas bakal kaget ngeliat nilai kita hari ini!"),
("Y3","yaya",71.80,76.60,1.20,"Kalian abis kesurupan massal apa gimana? Kok tampang udah kayak mayat hidup semua?"),
("A2","arjune",48.60,53.90,0.35,"Biasa, Ya. Abis maraton ngapalin Matematika sama Biologi buat UAS hari ini."),
("Y4","yaya",76.70,89.00,2.20,"Hari ini jadwalnya UAS Penjaskes, praktik lari keliling lapangan sepuluh putaran, sama Seni Budaya nyanyi lagu daerah. Matematika sama Biologi baru diuji minggu depan."),
]
TAIL=6.0
hop=441
def env(seg):
    f=seg[:len(seg)//hop*hop].reshape(-1,hop); return 20*np.log10(np.sqrt((f**2).mean(1))+1e-9)
out=[];t=0.0;lines=[]
for lid,spk,a,b,gap,txt in L:
    seg=x[int(a*SR):int(b*SR)]
    r=env(seg); v=r>-40
    # compress internal silences >0.3s to 0.3s
    keep=np.ones(len(v),bool); i=0
    while i<len(v):
        if not v[i]:
            j=i
            while j<len(v) and not v[j]: j+=1
            if j-i>30 and i>0 and j<len(v): keep[i+15:j-15]=False
            i=j
        else:i+=1
    mask=np.repeat(keep,hop); mask=np.concatenate([mask,np.ones(len(seg)-len(mask),bool)])
    seg=seg[mask]; v=v[keep]
    t+=gap; out.append(np.zeros(int(gap*SR),np.float32))
    st=t; out.append(seg); t+=len(seg)/SR
    vi=np.where(v)[0]; ws=txt.split()
    Ls=np.array([len(w)+1.5 for w in ws]); c=np.concatenate([[0],np.cumsum(Ls)])/Ls.sum()
    words=[]
    for k,w in enumerate(ws):
        f0=vi[min(len(vi)-1,int(c[k]*len(vi)))]; f1=vi[max(0,min(len(vi)-1,int(c[k+1]*len(vi))-1))]
        words.append({"w":w,"s":round(st+f0*hop/SR,3),"e":round(st+(f1+1)*hop/SR,3)})
    lines.append({"id":lid,"spk":spk,"s":round(st,3),"e":round(t,3),"words":words})
    print(f"{lid:4} {spk:7} {st:7.2f}-{t:7.2f}")
out.append(np.zeros(int(TAIL*SR),np.float32)); t+=TAIL
y=np.concatenate(out)
sf.write("vo/vo_edit.wav",y,SR)
json.dump({"duration":round(t,3),"lines":lines},open("vo/lines.json","w"),ensure_ascii=False,indent=1)
print("total",t)
