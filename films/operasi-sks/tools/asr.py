import sys, json, subprocess, numpy as np, sherpa_onnx
audio, out = sys.argv[1], sys.argv[2]
M="/home/claude/asr/sherpa-onnx-whisper-small/"
raw = subprocess.run(["ffmpeg","-v","error","-i",audio,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout
pcm = np.frombuffer(raw,dtype=np.float32)
sr=16000; hop=160
fr = pcm[:len(pcm)//hop*hop].reshape(-1,hop)
rms = 20*np.log10(np.sqrt((fr**2).mean(1))+1e-9)
voiced = rms > -38
# find gaps >= 0.18s
gaps=[]; i=0; n=len(voiced)
while i<n:
    if not voiced[i]:
        j=i
        while j<n and not voiced[j]: j+=1
        if j-i>=18: gaps.append((i,j))
        i=j
    else: i+=1
# chunks between gaps
bounds=[]; prev=0
for a,b in gaps:
    if a>prev: bounds.append((prev,a))
    prev=b
if prev<n: bounds.append((prev,n))
# merge chunks shorter than 0.6s? keep, but merge so each <= 20s is fine
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+"small-encoder.int8.onnx",decoder=M+"small-decoder.int8.onnx",tokens=M+"small-tokens.txt",language="id",task="transcribe",num_threads=4)
res=[]
for a,b in bounds:
    if b-a<8: continue
    s=rec.create_stream(); s.accept_waveform(sr,pcm[max(0,a*hop-1600):b*hop+1600]); rec.decode_stream(s)
    txt=s.result.text.strip()
    v=np.where(voiced[a:b])[0]+a
    ws=txt.split()
    words=[]
    if ws:
        # distribute words by char length over voiced frames
        L=np.array([len(w)+1 for w in ws],float); c=np.concatenate([[0],np.cumsum(L)])/L.sum()
        for k,w in enumerate(ws):
            f0=v[min(len(v)-1,int(c[k]*len(v)))]; f1=v[min(len(v)-1,int(c[k+1]*len(v))-1)]
            words.append({"w":w,"s":round(f0*hop/sr,3),"e":round((f1+1)*hop/sr,3)})
    res.append({"s":round(a*hop/sr,2),"e":round(b*hop/sr,2),"text":txt,"words":words})
    print(f"{a*hop/sr:7.2f}-{b*hop/sr:7.2f} {txt}",flush=True)
json.dump(res,open(out,"w"),ensure_ascii=False,indent=1)
