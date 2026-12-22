import sys,subprocess,numpy as np
a0,a1,thr,mg=float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5])
raw=subprocess.run(["ffmpeg","-v","error","-ss",str(a0),"-t",str(a1-a0),"-i",sys.argv[1],"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
p=np.frombuffer(raw,np.float32);fr=p[:len(p)//160*160].reshape(-1,160)
r=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9);v=r>thr
i=0
while i<len(v):
    if not v[i]:
        j=i
        while j<len(v) and not v[j]: j+=1
        if j-i>=mg: print(f"gap {a0+i/100:.2f}-{a0+j/100:.2f}")
        i=j
    else:i+=1
