import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR=48000; DUR=138.43; N=int(SR*DUR)
out=np.zeros(N); mus=np.zeros(N); amb=np.zeros(N)  # mus = musik sintetis lama (hanya untuk skala SFX), amb = dengung seram + terompet
rng=np.random.default_rng(7)
def R2(t):  # waktu shot -> VO v2 (baris Yin diperpanjang 4.24 -> 5.87 dtk)
    if t<72.44: return t
    if t<76.68: return 72.47+(t-72.44)*5.87/4.24
    return t+1.66
def R3(t):  # waktu shot -> VO v3/v4 (dua baris Yaya di ruang tamu diganti suara Pisang yang lebih pendek)
    v=R2(t)
    if v<39.78: return v
    if v<44.30: return 39.78+(v-39.78)*3.32/4.52
    if v<66.27: return v-1.2
    if v<71.27: return 65.07+(v-66.27)*4.64/5.0
    v-=1.56
    # VO v4: akhir "tahu!" Cindy utuh + adegan Tobel ngorok diperpanjang (shot 38.3-39.6 -> 38.3-41.34)
    if v<38.3: return v
    if v<39.6: return 38.3+(v-38.3)*3.04/1.3
    return v+1.74
import json as _j
_K=np.array(_j.load(open('src/films/sks/pace.json')))
def V5(v4): return float(np.interp(v4,_K[:,1],_K[:,0]))  # VO v4 -> v5 (Cindy baru + jeda dirapatkan)
def R4(t): return V5(R3(t))
def put(buf,t,x,g=1.0):
    i=int(R4(t)*SR); j=min(N,i+len(x)); 
    if i<N: buf[i:j]+=x[:j-i]*g
def env(n,a=0.005,r=0.1):
    e=np.ones(n); na=max(1,int(a*SR)); nr=max(1,int(r*SR))
    e[:na]=np.linspace(0,1,na); e[-nr:]*=np.linspace(1,0,nr); return e
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def tone(f,d,shape='sine'):
    t=np.arange(int(d*SR))/SR
    ph=2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR if np.ndim(f) else 2*np.pi*f*t
    if shape=='sine': return np.sin(ph)
    if shape=='tri': return 2/np.pi*np.arcsin(np.sin(ph))
    if shape=='saw': return 2*((ph/(2*np.pi))%1)-1
    if shape=='sq': return np.sign(np.sin(ph))
def pluck(f,d=0.25,dec=12,shape='tri'):
    x=tone(f,d,shape)*np.exp(-np.arange(int(d*SR))/SR*dec); return x*env(len(x),0.003,0.02)
def noise(d): return rng.standard_normal(int(d*SR))
def click(): x=hp(noise(0.02),2000)*np.exp(-np.arange(int(0.02*SR))/SR*300); return x
def whoosh(d=0.45,up=True):
    n=noise(d); t=np.linspace(0,1,len(n)); x=bp(n,300,3000)*np.sin(np.pi*t)**2; return x
# ── hook: sirene + detak jam
t=np.arange(int(11.9*SR))/SR
f=850+300*np.sin(2*np.pi*t/1.4)
sir=tone(f,11.9,'saw'); sir=lp(sir,2500)*env(len(sir),0.3,0.6)
put(out,0,sir,0.10)
for k in np.arange(0,13.4,0.5): put(out,k,click(),0.5 if int(k*2)%2==0 else 0.35)
put(out,11.75,whoosh(0.5),0.6); put(out,13.3,whoosh(0.4),0.4)
# ── musik komedi (C mayor, 132 bpm)
def song(t0,t1,bpm=132,bright=1.0,g=0.16):
    b=60/bpm; prog=[(48,[60,64,67]),(45,[57,60,64]),(41,[53,57,60]),(43,[55,59,62])]
    mel=[72,74,76,79,76,74,72,67, 69,72,74,72,69,67,64,67, 65,69,72,74,72,69,65,69, 67,71,74,79,77,74,71,74]
    t=t0;i=0
    while t<t1-0.05:
        bar=(i//8)%4; root,ch=prog[bar]; hz=lambda m:440*2**((m-69)/12)
        if i%2==0: put(mus,t,pluck(hz(root),0.3,9,'tri'),g*1.2)
        if i%2==1:
            for m in ch: put(mus,t,pluck(hz(m+12),0.18,18,'sq')*0.25,g*0.6)
        mi=mel[i%32]
        if i%4!=3: put(mus,t,pluck(hz(mi)*bright,0.2,14,'sine'),g*0.55)
        if i%4==0: put(mus,t,lp(noise(0.08),180)*np.exp(-np.arange(int(0.08*SR))/SR*40)*6,g*1.0)
        if i%4==2: put(mus,t,hp(noise(0.05),5000)*np.exp(-np.arange(int(0.05*SR))/SR*80),g*0.5)
        t+=b/2;i+=1
song(13.45,71.3)
song(84.3,90.8,132,1.0,0.13)
song(90.8,95.3,168,2.0,0.17)
song(95.3,132.4,120,1.0,0.13)
# seram: dengung + "theremin"
t=np.arange(int(12.8*SR))/SR
dr=(tone(55,12.8,'saw')*0.5+tone(55*1.5+0.7,12.8,'sine')); dr=lp(dr,400)*env(len(dr),1.0,1.5)
put(amb,71.3,dr,0.12)
th=tone(660+40*np.sin(2*np.pi*5.5*t)+120*np.sin(2*np.pi*0.3*t),12.8)*env(len(t),1.5,1.5)
put(amb,71.3,th,0.035)
# ── adegan 2
# dengkur Tobel: rekaman ngorok dari Brian, ditambahkan setelah normalisasi (lihat bawah)
# stabilo mencicit + stiker pop
for k in np.arange(32.4,34.6,0.35): put(out,k,bp(noise(0.12),2500,6000)*env(int(0.12*SR),0.01,0.05),0.25)
put(out,34.66,pluck(880,0.15,25,'sine')+pluck(1320,0.15,25,'sine'),0.4)
put(out,28.35,pluck(1046,0.4,8,'sine')+pluck(1568,0.4,8,'sine'),0.25)
put(out,29.5,pluck(784,0.3,8,'sq')*0.4,0.25)
# ── adegan 3
put(out,45.6,bp(noise(1.2),1500,7000)*env(int(1.2*SR),0.05,0.6),0.25)
for k in np.arange(47.8,50.9,0.28): put(out,k,bp(noise(0.12),200,1200)*env(int(0.12*SR),0.005,0.08),0.4)
put(out,47.85,tone(np.linspace(900,1000,int(0.6*SR)),0.6,'sine')*env(int(0.6*SR),0.05,0.2),0.12)
put(out,50.95,whoosh(0.35),0.6); put(out,51.0,lp(noise(0.25),150)*np.exp(-np.arange(int(0.25*SR))/SR*15)*4,0.6)
for k in np.arange(63.8,65.2,0.2): put(out,k,bp(noise(0.15),1800,5000)*env(int(0.15*SR),0.01,0.05),0.18)
put(out,70.9,pluck(220,0.3,10,'saw'),0.15)
# lampu kedip + angin
bz=(tone(120,3.6,'saw')*0.4); bz=bz*(np.sin(2*np.pi*13*np.arange(len(bz))/SR)>0); put(out,76.6,lp(bz,2000)*env(len(bz),0.02,0.3),0.12)
w=bp(noise(4.0),200,1400)*np.sin(np.linspace(0,np.pi,int(4*SR)))**1.5; put(out,76.5,w,0.6)
put(out,76.6,whoosh(0.6),0.5)
# ── adegan 4: jam berdentang 3x
def bell(f0,d=1.6):
    t=np.arange(int(d*SR))/SR; x=sum(a*np.sin(2*np.pi*f0*r*t)*np.exp(-t*dk) for r,a,dk in [(1,1,2.5),(2.0,0.5,3.5),(2.76,0.35,5),(5.4,0.2,8)]); return x*env(len(x),0.002,0.2)
for k in [82.6,83.15,83.7]: put(out,k,bell(523),0.25)
for k in [90.8,91.35,91.9,92.45,93.0,93.5,93.95,94.4]: put(out,k,whoosh(0.3),0.45)
# burung pagi
for k in np.arange(94.0,97.5,0.33):
    if rng.random()<0.75:
        d=0.09; f=np.linspace(3200+rng.random()*800,4200+rng.random()*900,int(d*SR)); put(out,k+rng.random()*0.1,tone(f,d)*env(int(d*SR),0.005,0.03),0.12)
# langkah kaki rombongan
for k in np.arange(95.4,106.0,0.42): put(out,k,lp(noise(0.06),400)*np.exp(-np.arange(int(0.06*SR))/SR*60)*3,0.25)
for k in np.arange(106.6,108.6,0.3): put(out,k,lp(noise(0.05),700)*np.exp(-np.arange(int(0.05*SR))/SR*70)*3,0.25)
put(out,118.7,pluck(1318,0.4,8,'sine')+pluck(1760,0.4,8,'sine')*0.6,0.25)
# piringan tergores
d=0.7; t=np.arange(int(d*SR))/SR; f=1800*np.abs(np.sin(2*np.pi*2.2*t))+200
sc=bp(noise(d),300,4000)*0.6+tone(f,d,'saw')*0.3; put(out,132.38,sc*env(len(sc),0.005,0.1),0.7)
for k in [134.05,134.15,134.25,134.35,134.45,134.6]: put(out,k,lp(noise(0.3),180)*np.exp(-np.arange(int(0.3*SR))/SR*12)*5,0.5)
# terompet sedih
for i,(m,dd) in enumerate([(62,0.45),(61,0.45),(60,0.45),(59,1.2)]):
    t0=135.4+i*0.48; f=440*2**((m-69)/12); tt=np.arange(int(dd*SR))/SR
    vib=f*(1+0.012*np.sin(2*np.pi*6*tt)*(tt>0.3)); x=lp(tone(vib,dd,'saw'),1800)*env(len(tt),0.03,0.15)
    put(amb,t0,x,0.12)
# tepuk tangan sinis Pisang (emote Applaud): tangan bertemu saat sin(6.5 T) = 0
for k in range(int(40.9*6.5/np.pi)+1, int(44.3*6.5/np.pi)+1):
    put(out,k*np.pi/6.5,bp(noise(0.06),700,3800)*np.exp(-np.arange(int(0.06*SR))/SR*70)*2.2,0.22)
# duck musik di bawah VO
import json
lines=json.load(open('vo/lines.json'))['lines']
duck=np.ones(N)
for l in lines:
    a=int(l['s']*SR); b=int(l['e']*SR); duck[a:b]=0.55
duck=lp(duck,3,1)
# skala SFX tetap sama seperti versi dengan musik sintetis (agar efek suara tidak berubah volumenya)
g=0.6/np.max(np.abs(out+(mus+amb)*duck))
mix=(out+amb*duck)*g
# ngorok Tobel (waktu VO v4): satu tarikan ngorok + awal hembusan, memudar sebelum Pisang bicara (41.52)
import subprocess
sn=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","vo/snore.mp3","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout,np.float32).astype(float)
sn=sn[int(4.45*SR):int(7.45*SR)].copy()
sn*=env(len(sn),0.02,0.45)
loud=sn[:int(1.6*SR)]; sn*=10**(-24/20)/np.sqrt((loud**2).mean())  # RMS tarikan ngorok ~ -24 dBFS (setara suara dialog)
i=int(V5(38.42)*SR); mix[i:i+len(sn)]+=sn
print('snore peak',np.abs(sn).max(),'mix peak',np.abs(mix).max())
# ── musik latar dari Brian (stereo)
# lagu 1 (siang): masuk detik 13 video dari 0:07 lagu, turun saat dialog/ngorok, hilang saat adegan seram Yin,
#   memudar bersama layar di transisi malam → pagi (VO 93,0–93,8)
# lagu 2 (malam): adegan koridor pagi, masuk saat layar terang lagi (VO 94,0) dari 0:20 lagu, hilang saat Yaya datang
def load2(f,off):
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True).stdout,np.float32).astype(float).reshape(-1,2)
    return x[int(off*SR):]
def place(x,tv):
    y=np.zeros((N,2)); a0=int(tv*SR); n_=min(N-a0,len(x)); y[a0:a0+n_]=x[:n_]; return y
START_V=13.0; SRC_OFF=7.0
NIGHT_V=94.0; NIGHT_OFF=20.0; NIGHT_DB=2.0  # lagu malam ±2 dB lebih pelan dari lagu siang → disamakan
MUS_DB=-3.0; DUCK_DB=-6.0
dm=np.ones(N)
for l in lines:
    a=int(l['s']*SR); b=int(l['e']*SR); dm[a:b]=10**(DUCK_DB/20)
a=int(V5(38.42)*SR); dm[a:a+int(3.0*SR)]=10**(DUCK_DB/20)  # ngorok Tobel
dm=lp(dm,3,1)
def ramp(t0,t1,v0,v1):  # kurva gain linear antara dua waktu VO
    x=np.ones(N); a,b=int(t0*SR),int(t1*SR); x[:a]=v0; x[a:b]=np.linspace(v0,v1,b-a); x[b:]=v1; return x
c0,c1=R4(71.3),R4(84.3); yaya=R4(106.6)
sec=np.clip(ramp(c0-0.5,c0,1,0)+ramp(c1,c1+1.2,0,1),0,1)  # 1 → 0 sebelum adegan seram, 0 → 1 sesudahnya
day=place(load2("music/kokiri.m4a",SRC_OFF),START_V)*(10**(MUS_DB/20)*dm*sec*ramp(START_V,START_V+0.3,0,1)*ramp(93.0,93.8,1,0))[:,None]
night=place(load2("music/kokiri_night.mp3",NIGHT_OFF),NIGHT_V)*(10**((MUS_DB+NIGHT_DB)/20)*dm*ramp(NIGHT_V,NIGHT_V+1.2,0,1)*ramp(yaya,yaya+0.8,1,0))[:,None]
kk=day+night
print('yaya datang (VO)',round(yaya,2))
# kicau burung saat koridor kosong muncul (waktu VO langsung)
for k in np.arange(94.3,95.6,0.3):
    if rng.random()<0.8:
        d=0.09; f=np.linspace(3200+rng.random()*800,4200+rng.random()*900,int(d*SR)); x=tone(f,d)*env(int(d*SR),0.005,0.03)
        i0=int((k+rng.random()*0.1)*SR); mix[i0:i0+len(x)]+=x*0.12*g
# perata: bagian lagu yang keras (mis. montase tanpa dialog) dibatasi ±−36 dBFS RMS agar musik tetap di latar
lv=lp((kk**2).mean(1),2.5,2); lv=10*np.log10(np.maximum(lv,1e-12))
kk*=np.minimum(1,10**((-36.0-lv)/20))[:,None]
st=np.stack([mix*np.sqrt(0.5)]*2,1)+kk  # mono SFX → stereo pada −3 dB per kanal (sama seperti aformat ffmpeg)
print('music peak',np.abs(kk).max(),'stereo peak',np.abs(st).max())
sf.write('public/audio/sfx.wav',st.astype(np.float32),SR)
import os
if os.environ.get('STEM'): sf.write('/tmp/music_stem.wav',kk.astype(np.float32),SR)
print('ok',len(st)/SR)
