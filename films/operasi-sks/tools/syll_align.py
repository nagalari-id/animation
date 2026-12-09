"""Caption per kata: kata dibagi ke frasa (jeda) memakai jumlah kata hasil ASR per frasa,
lalu di dalam frasa tiap suku kata dipasangkan ke puncak energi suku kata (syllable nuclei)."""
import json,subprocess,re,numpy as np
from scipy.signal import butter,sosfiltfilt,find_peaks
SR=16000
VO="vo/vo_edit.wav"; LJ="vo/lines.json"; AR="vo/align_raw.json"
raw=subprocess.run(["ffmpeg","-v","error","-i",VO,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout
X=np.frombuffer(raw,np.float32).astype(np.float64)
Y=sosfiltfilt(butter(4,[300,2500],'band',fs=SR,output='sos'),X)
hop=160; E=np.sqrt(np.convolve(Y**2,np.ones(640)/640,'same'))[::hop]
EdB=20*np.log10(E+1e-9)
SPECIAL={"6":2,"3":2,"25%":7,"c":1}
def syl(w):
    k=re.sub(r"[^a-z0-9%]","",w.lower())
    if k in SPECIAL: return SPECIAL[k]
    k=re.sub(r"(ai|au|oi|ei)","A",k)
    return max(1,len(re.findall(r"[aiueoA]+",k)))
def peaks(a,b):
    i0,i1=int(a*100),int(b*100); seg=EdB[i0:i1]
    if len(seg)<3: return np.array([a])
    p,_=find_peaks(seg,prominence=2.5,distance=9,height=seg.max()-28)
    return (p+i0)/100.0
d=json.load(open(LJ)); R=json.load(open(AR))
for l in d['lines']:
    r=R.get(l['id'])
    if r is None: continue
    ws=l['words']; m=len(ws)
    cnt=[max(1,len(x['full'])) for x in r]; tot=sum(cnt)
    alloc=[];acc=0;prev=0
    for c in cnt:
        acc+=c; k=round(acc*m/tot); alloc.append(k-prev); prev=k
    wi=0
    for x,k in zip(r,alloc):
        part=ws[wi:wi+k]; wi+=k
        if not part: continue
        S=[syl(w['w']) for w in part]; St=sum(S)
        P=peaks(x['s'],x['e']); n=len(P)
        cs=0
        for j,w in enumerate(part):
            if j==0: t=x['s']
            else:
                pi=min(n-1,int(round(cs*n/St)))
                t=max(x['s'],P[pi]-0.08)
            w['s']=round(t,3); cs+=S[j]
        for j,w in enumerate(part):
            w['e']=round(part[j+1]['s'] if j+1<len(part) else x['e'],3)
    for k in range(1,m):
        if ws[k]['s']<ws[k-1]['s']+0.08: ws[k]['s']=round(ws[k-1]['s']+0.08,3)
    print(l['id'],' '.join(f"{w['w']}@{w['s']:.2f}" for w in ws))
json.dump(d,open(LJ,"w"),ensure_ascii=False,indent=1)
