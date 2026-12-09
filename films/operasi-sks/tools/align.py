"""Penyelarasan caption per kata tanpa timestamp ASR: decode awalan audio (prefix) tiap 0,1 dtk
dengan whisper (sherpa-onnx) dan catat kapan jumlah kata yang cocok bertambah."""
import json,subprocess,sys,re,numpy as np
from multiprocessing import Pool
SR=16000
M="/home/claude/asr/sherpa-onnx-whisper-small/"
VO="vo/vo_edit.wav"; LJ="vo/lines.json"
raw=subprocess.run(["ffmpeg","-v","error","-i",VO,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout
X=np.frombuffer(raw,np.float32)
rec=None
def init():
    global rec
    import sherpa_onnx
    rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+"small-encoder.int8.onnx",decoder=M+"small-decoder.int8.onnx",tokens=M+"small-tokens.txt",language="id",task="transcribe",num_threads=1)
norm=lambda w: re.sub(r"[^a-z0-9]","",w.lower())
def dec(a):
    s=rec.create_stream(); s.accept_waveform(SR,a); rec.decode_stream(s); return [w for w in (norm(x) for x in s.result.text.split()) if w]
def match(pre,full):
    k=0
    for a,b in zip(pre,full):
        if a[:2]==b[:2] or a in b or b.startswith(a[:3]): k+=1
        else: break
    return k
def segments(a):
    fr=a[:len(a)//160*160].reshape(-1,160); v=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9)>-40
    segs=[];i=0;n=len(v)
    while i<n:
        if v[i]:
            j=i
            while j<n and (v[j] or (j+15<n and v[j:j+15].any())): j+=1
            segs.append([i,j]); i=j
        else: i+=1
    out=[]
    for s in segs:
        if out and (s[1]-s[0]<25): out[-1][1]=s[1]
        else: out.append(s)
    return [(s*0.01,e*0.01) for s,e in out]
def work(line):
    if line['id']=='YIN': return line['id'],None
    s0=line['s']; a=X[int(s0*SR):int(line['e']*SR)]
    res=[]
    for ss,se in segments(a):
        seg=a[int(ss*SR):int(se*SR)+1600]
        full=dec(seg); onsets=[]; best=0; t=0.15
        while t<=se-ss+0.1 and best<len(full):
            k=match(dec(seg[:int(t*SR)]),full)
            while best<k: onsets.append(t); best+=1
            t+=0.1
        while best<len(full): onsets.append(se-ss); best+=1
        res.append({"s":s0+ss,"e":s0+se,"full":full,"on":[s0+ss+max(0,o-0.18) for o in onsets]})
    return line['id'],res
if __name__=="__main__":
    d=json.load(open(LJ))
    with Pool(4,initializer=init) as p: R=dict(p.map(work,d['lines']))
    json.dump(R,open("vo/align_raw.json","w"),indent=1)
    for l in d['lines']:
        r=R[l['id']]
        if r is None: continue
        ws=l['words']; N=sum(len(x['full']) for x in r); m=len(ws)
        ons=[o for x in r for o in x['on']]
        ends=[x['e'] for x in r for _ in x['full']]
        for k,w in enumerate(ws):
            j=min(len(ons)-1,int(k*N/m))
            w['s']=round(ons[j],3)
        for k in range(1,m):
            if ws[k]['s']<=ws[k-1]['s']+0.06: ws[k]['s']=round(ws[k-1]['s']+0.06,3)
        for k,w in enumerate(ws):
            nxt=ws[k+1]['s'] if k+1<m else l['e']
            w['e']=round(min(nxt,l['e']),3)
        print(l['id'],N,m,' '.join(f"{w['w']}@{w['s']:.2f}" for w in ws))
    json.dump(d,open(LJ,"w"),ensure_ascii=False,indent=1)
