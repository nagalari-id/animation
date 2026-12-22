"""QC + perbaikan caption: untuk tiap kata, decode jendela audio mulai dari waktu caption;
kata pertama yang terdengar harus kata itu. Bila tidak, cari geser ±0,45 dtk yang cocok."""
import json,subprocess,re,sys,numpy as np
from multiprocessing import Pool
SR=16000; M="/home/claude/asr/sherpa-onnx-whisper-small/"
VO="vo/vo_edit.wav"; LJ="vo/lines.json"
raw=subprocess.run(["ffmpeg","-v","error","-i",VO,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout
X=np.frombuffer(raw,np.float32)
rec=None
def init():
    global rec
    import sherpa_onnx
    rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+"small-encoder.int8.onnx",decoder=M+"small-decoder.int8.onnx",tokens=M+"small-tokens.txt",language="id",task="transcribe",num_threads=1)
norm=lambda w: re.sub(r"[^a-z0-9]","",w.lower())
ALIAS={"6":["6","enam"],"3":["3","tiga"],"25":["25","dua"],"c":["c","ce","se","jay","ci"],"nggak":["ng","gak","ga","nga"],"sticker":["st","sti"],"zek":["ze","zi","zek"],"penjaskes":["pen"],"ngapalin":["nga","ngh","hap"],"ngeliat":["nge","li"]}
def ok(target,heard):
    t=norm(target)
    if not heard: return False
    h=heard[0]
    keys=ALIAS.get(t,[t[:3]])
    return any(h.startswith(k[:3]) or (len(k)<3 and h.startswith(k)) for k in keys) or (len(t)>=3 and t[:3] in h[:4])
def dec(a,b):
    s=rec.create_stream(); s.accept_waveform(SR,X[max(0,int(a*SR)):int(b*SR)]); rec.decode_stream(s)
    return [w for w in (norm(x) for x in s.result.text.split()) if w]
def check(job):
    lid,k,w,s,lo,hi=job
    if ok(w,dec(s-0.03,s+1.1)): return lid,k,0.0,True
    for off in [-0.1,0.1,-0.2,0.2,-0.3,0.3,-0.45,0.45]:
        t=s+off
        if t<lo or t>hi: continue
        if ok(w,dec(t-0.03,t+1.1)): return lid,k,off,False
    return lid,k,None,False
if __name__=="__main__":
    d=json.load(open(LJ)); jobs=[]
    for l in d['lines']:
        ws=l['words']
        for k,w in enumerate(ws):
            lo=ws[k-1]['s']+0.05 if k else l['s']-0.1
            hi=ws[k+1]['s']-0.05 if k+1<len(ws) else l['e']-0.1
            jobs.append((l['id'],k,w['w'],w['s'],lo,hi))
    with Pool(4,initializer=init) as p: res=p.map(check,jobs)
    good=sum(1 for r in res if r[3]); fixed=sum(1 for r in res if not r[3] and r[2] is not None); bad=[r for r in res if r[2] is None]
    print(f"cocok {good}/{len(res)}, digeser {fixed}, tak terverifikasi {len(bad)}")
    L={l['id']:l for l in d['lines']}
    for lid,k,off,_ in res:
        if off: L[lid]['words'][k]['s']=round(L[lid]['words'][k]['s']+off,3)
    for l in d['lines']:
        ws=l['words']
        for k in range(1,len(ws)):
            if ws[k]['s']<ws[k-1]['s']+0.08: ws[k]['s']=round(ws[k-1]['s']+0.08,3)
        for k,w in enumerate(ws): w['e']=round(ws[k+1]['s'] if k+1<len(ws) else l['e'],3)
    print("tak terverifikasi:",[(lid,L[lid]['words'][k]['w']) for lid,k,_,_ in bad])
    if "--write" in sys.argv: json.dump(d,open(LJ,"w"),ensure_ascii=False,indent=1)
