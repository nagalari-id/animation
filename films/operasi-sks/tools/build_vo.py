import json,subprocess,numpy as np,soundfile as sf,sherpa_onnx
M="/home/claude/asr/sherpa-onnx-whisper-small/"
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+"small-encoder.int8.onnx",decoder=M+"small-decoder.int8.onnx",tokens=M+"small-tokens.txt",language="id",task="transcribe",num_threads=4)
SR=44100
raw=subprocess.run(["ffmpeg","-v","error","-i","vo/vo.mp3","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout
x=np.frombuffer(raw,np.float32).copy()
def load(f):
    r=subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout
    return np.frombuffer(r,np.float32).copy()
SRC={"main":x,"yin":load("vo/yin_new.wav"),"pisang":load("vo/pisang.mp3"),"cindy":load("vo/cindy_new.wav"),"yaya":load("vo/yaya_new.wav")}
TARGET_DB=-19.0  # RMS bagian bersuara, sama untuk semua tokoh
# id, speaker, src start, src end, pre-gap, caption text
L=[
("G1","godok",0.0,13.10,0.30,"Besok Ujian Akhir Semester. Dan satu-satunya hal yang gue buka selama 6 bulan terakhir cuma tutup botol saus di kantin. Malam ini, hidup dan mati kami bergantung pada satu misi: Sistem Kebut Semalam!"),
("M1","mon",26.42,32.30,0.50,"Oke, karena waktunya cuma semalam, kita langsung fokus ke kisi-kisi Matematika dan Biologi, ya."),
("A1","arjune",39.08,48.45,0.35,"Nggak perlu ngapalin rumus, Mon. Secara statistik, kalau soal pilihan ganda dan kita mentok, jawab aja C. Peluang benernya 25%"),
("C1","cindy:cindy",0.0,7.76,0.35,"Tunggu dulu! Jangan mulai dulu! Judul babnya belum aku kasih sticker kelinci, nanti materinya nggak masuk ke otak tahu!"),
("P1","pisang:pisang",0.0,3.32,3.30,"Ini belajar bareng apa pameran anak-anak yang siap tinggal kelas sih?!"),
("G2","godok",13.28,18.62,0.45,"Otak gue ngebul! Gimana cara ngapalin istilah Biologi yang panjangnya kayak kereta api begini?!"),
("Z1","zeke",89.15,100.45,0.35,"Lemah! Belajar itu pakai metode jembatan keledai. Dengerin baik-baik: Fotosintesis artinya proses foto-foto pas lagi sinting di bawah sinar matahari!"),
("F1","faw",108.80,113.15,0.35,"Wah, pinter banget Kak Zeke! Aku catet ya biar nggak lupa!"),
("P2","pisang:pisang",3.55,8.20,0.35,"Kalau besok kertas ujian lo dicoret merah sama guru, gue ketawain paling depan, Zek."),
("YIN","yin:yin",0.0,7.54,0.90,"Mitokondria... retikulum endoplasma... nukleus..."),
("G3","godok",18.84,22.78,1.30,"Yin! Lo lagi baca rangkuman Biologi apa lagi manggil penghuni komplek sebelah?!"),
("M2","mon",32.50,38.95,1.30,"Ini intisari paling penting yang udah aku rangkum. Tinggal 3 jam lagi sebelum berangkat. Ayo hafalin bareng-bareng!"),
("Z2","zeke",100.90,108.78,3.60,"Gila, nggak sia-sia begadang semalaman. Semua rumus Matematika sama Biologi udah nempel permanen di kepala gue!"),
("G4","godok",22.90,26.10,0.35,"Sama! Pengawas bakal kaget ngeliat nilai kita hari ini!"),
("Y3","yaya:yaya",0.45,5.05,0.70,"Kalian abis kesurupan massal apa gimana? Kok tampang udah kayak mayat hidup semua?"),
("A2","arjune",48.60,53.90,0.35,"Biasa, Ya. Abis maraton ngapalin Matematika sama Biologi buat UAS hari ini."),
("Y4","yaya:yaya",6.10,19.30,1.50,"Hari ini itu, jadwalnya UAS Penjaskes, praktik lari keliling lapangan sepuluh putaran, sama Seni Budaya nyanyi lagu daerah. Matematika sama Biologi baru diuji minggu depan."),
]
TAIL=6.0
hop=441
def env(seg):
    f=seg[:len(seg)//hop*hop].reshape(-1,hop); return 20*np.log10(np.sqrt((f**2).mean(1))+1e-9)
out=[];t=0.0;lines=[]
for lid,spk,a,b,gap,txt in L:
    src="main"
    if ":" in spk: spk,src=spk.split(":")
    seg=SRC[src][int(a*SR):int(b*SR)].copy()
    r=env(seg); v=r>-40
    # samakan volume: RMS frame bersuara → TARGET_DB
    fr=seg[:len(seg)//hop*hop].reshape(-1,hop)
    rms=np.sqrt((fr[v[:len(fr)]]**2).mean())
    seg*=10**(TARGET_DB/20)/max(rms,1e-6)
    seg*=10**({"F1":2.6}.get(lid,0)/20)  # koreksi kecil hasil ukur LUFS per baris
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
    fd=int(0.015*SR); seg[:fd]*=np.linspace(0,1,fd); seg[-fd:]*=np.linspace(1,0,fd)  # cegah klik di potongan
    t+=gap; out.append(np.zeros(int(gap*SR),np.float32))
    st=t; out.append(seg); t+=len(seg)/SR
    ws=txt.split()
    # segmen bersuara (dipisah jeda >=0.12 dtk), jumlah kata per segmen dari ASR
    segs=[];i=0;n=len(v)
    while i<n:
        if v[i]:
            j=i
            while j<n and (v[j] or (j+12<n and v[j:j+12].any())): j+=1
            segs.append([i,j]); i=j
        else: i+=1
    merged=[]
    for a2,b2 in segs:
        if merged and (b2-a2<20 or a2-merged[-1][1]<12): merged[-1][1]=b2
        else: merged.append([a2,b2])
    if lid=="YIN":  # 4 istilah = 4 frasa terpanjang
        top=sorted(sorted(merged,key=lambda m:m[0]-m[1])[:len(ws)])
        merged=top
    cnt=[]
    for a2,b2 in merged:
        st_=rec.create_stream(); st_.accept_waveform(SR,seg[max(0,a2*hop-2000):b2*hop+2000]); rec.decode_stream(st_)
        cnt.append(max(1,len(st_.result.text.split())))
    tot=sum(cnt); acc=0; alloc=[]; prev=0
    for c in cnt:
        acc+=c; k=round(acc*len(ws)/tot); alloc.append(k-prev); prev=k
    vow=lambda w: max(1,sum(ch in "aiueoAIUEO" for ch in w))
    words=[];wi=0
    for (a2,b2),k in zip(merged,alloc):
        if k<=0: continue
        part=ws[wi:wi+k]; wi+=k
        vi=np.where(v[a2:b2])[0]+a2
        Ls=np.array([vow(w)+0.5 for w in part]); c=np.concatenate([[0],np.cumsum(Ls)])/Ls.sum()
        for q,w in enumerate(part):
            f0=vi[min(len(vi)-1,int(c[q]*len(vi)))]; f1=vi[max(0,min(len(vi)-1,int(c[q+1]*len(vi))-1))]
            words.append({"w":w,"s":round(st+f0*hop/SR,3),"e":round(st+(f1+1)*hop/SR,3)})
    print("   ",lid,cnt,alloc)
    lines.append({"id":lid,"spk":spk,"s":round(st,3),"e":round(t,3),"words":words})
    print(f"{lid:4} {spk:7} {st:7.2f}-{t:7.2f}")
out.append(np.zeros(int(TAIL*SR),np.float32)); t+=TAIL
y=np.concatenate(out)
sf.write("vo/vo_edit.wav",y,SR)
json.dump({"duration":round(t,3),"lines":lines},open("vo/lines.json","w"),ensure_ascii=False,indent=1)
print("total",t)
