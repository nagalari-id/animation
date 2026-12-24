import sys, numpy as np, onnxruntime as ort, time
from PIL import Image
SP="/tmp/claude-0/s/997786356880/scratchpad"; U="/root/.claude/uploads/c43d55f5-4f84-57dc-a03a-66c5b0e8edc5/"
so=ort.SessionOptions(); so.intra_op_num_threads=4
es=ort.InferenceSession(SP+"/model/esr_anime.onnx",so); ini=es.get_inputs()[0].name
seg=ort.InferenceSession(SP+"/model/isnetis.onnx",so); inz=seg.get_inputs()[0].name
def up(im,t=192,p=12):
    a=np.asarray(im.convert("RGB")).astype(np.float32)/255; h,w=a.shape[:2]; o=np.zeros((h*4,w*4,3),np.float32)
    P=np.pad(a,((p,p+t),(p,p+t),(0,0)),mode="edge")
    for y in range(0,h,t):
        for x in range(0,w,t):
            q=P[y:y+t+2*p,x:x+t+2*p].transpose(2,0,1)[None]
            r=es.run(None,{ini:q})[0][0].transpose(1,2,0)[p*4:-p*4,p*4:-p*4]
            hh,ww=min(t,h-y)*4,min(t,w-x)*4; o[y*4:y*4+hh,x*4:x*4+ww]=r[:hh,:ww]
    return Image.fromarray((o.clip(0,1)*255).astype(np.uint8))
def mask(im,s=1024):
    w,h=im.size; k=s/max(w,h); r=im.convert("RGB").resize((int(w*k),int(h*k)),Image.LANCZOS)
    c=np.zeros((s,s,3),np.float32); ox,oy=(s-r.width)//2,(s-r.height)//2; c[oy:oy+r.height,ox:ox+r.width]=np.asarray(r)/255.
    m=seg.run(None,{inz:c.transpose(2,0,1)[None]})[0][0,0][oy:oy+r.height,ox:ox+r.width]
    return Image.fromarray((m.clip(0,1)*255).astype(np.uint8)).resize((w,h),Image.LANCZOS)
J={"ezrajal":(SP+"/ref/ezrajal.png",None),"warden":(SP+"/ref/warden.png",None),"engineer":(SP+"/ref/engineer.png",None),"tyndarius":(SP+"/ref/tyndarius.png",None),
"orb":(SP+"/ref/fire_orb.png",None),"pyromancer":(SP+"/ref/pyromancer.png",None),"apotheosis":(SP+"/ref/apotheosis.png",None),"meriam":(U+"b4bb877d-image.jpg",(690,20,1460,400)),"hero":(U+"5308b6a8-image.jpg",(985,380,1300,630))}
for n in sys.argv[1:] or J:
    f,c=J[n]; im=Image.open(f).convert("RGB"); im=im.crop(c) if c else im
    t=time.time(); u=up(im); m=mask(u); u.save(f"{SP}/cut/{n}_4x.png"); m.save(f"{SP}/cut/{n}_m.png"); print(n,im.size,round(time.time()-t,1),flush=True)
