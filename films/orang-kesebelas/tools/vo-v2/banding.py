# Rekaman kalimat yang sama harus lebih mirip satu sama lain (DTW MFCC) daripada dengan kalimat lain tokoh itu.
import glob,os,re,numpy as np,soundfile as sf
from scipy.fft import dct
from scipy.signal import resample_poly
from concurrent.futures import ProcessPoolExecutor
def mf(p):
    x,sr=sf.read(p);x=resample_poly(x,1,sr//16000) if sr>16000 else x;r=abs(x)>abs(x).max()*.04;i=np.where(r)[0];x=x[i[0]:i[-1]]
    F=np.stack([x[k:k+400]*np.hanning(400) for k in range(0,len(x)-400,240)]);S=abs(np.fft.rfft(F,512))**2
    m=lambda f:2595*np.log10(1+f/700);e=np.linspace(m(80),m(7500),42);h=700*(10**(e/2595)-1);f=np.arange(257)*16000/512
    B=np.stack([np.clip(np.minimum((f-h[i])/(h[i+1]-h[i]),(h[i+2]-f)/(h[i+2]-h[i+1])),0,None) for i in range(40)])
    c=dct(np.log(S@B.T+1e-8),axis=1,norm='ortho')[:,1:14];return (c-c.mean(0))/(c.std(0)+1e-6)
def d(a,b):
    C=((a[:,None]-b[None])**2).sum(2)**.5;n,m=C.shape;D=np.full((n+1,m+1),1e9);D[0,0]=0
    for i in range(n):
        for j in range(m):D[i+1,j+1]=C[i,j]+min(D[i,j],D[i,j+1],D[i+1,j])
    return D[n,m]/(n+m)
def job(t):
    v=[(p[-9:-4],mf(p)) for p in sorted(glob.glob(os.environ.get('TTS_DIR','/home/user/tts')+f'/out/{t}[0-9][0-9]_?.wav'))];r=[]
    for n,a in v:
        same=[(d(a,b),q) for q,b in v if q[:3]==n[:3] and q!=n];oth=[(d(a,b),q) for q,b in v if q[:3]!=n[:3] and .4<len(b)/len(a)<2.5]
        near=sorted(same)[:3]
        r.append((n,round(min(same)[0],2),round(min(oth)[0],2) if oth else 9,min(oth)[1] if oth else '-',[(q[-1],round(z,2)) for z,q in near]))
    return r
if __name__=='__main__':
    with ProcessPoolExecutor(4) as P:
        for r in P.map(job,['g','y','z','mp'[0],'p']):
            for x in r: print(*x,'' if x[1]<x[2] else '<<< CEK')
