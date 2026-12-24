import sys, numpy as np, onnxruntime as ort
from PIL import Image
SP="/tmp/claude-0/s/997786356880/scratchpad/"; src,out=sys.argv[1:3]
o=ort.SessionOptions(); o.intra_op_num_threads=2; s=ort.InferenceSession(SP+"model/esr_anime.onnx",o,providers=["CPUExecutionProvider"]); i=s.get_inputs()[0]
im=np.array(Image.open(src).convert("RGB")).astype(np.float32)/255; H,W=im.shape[:2]; print(src[-12:],i.shape,flush=True)
T,P=128,12; R=np.zeros((H*4,W*4,3),np.float32); pad=np.pad(im,((P,P+T),(P,P+T),(0,0)),"reflect")
for y in range(0,H,T):
    for x in range(0,W,T):
        t=pad[y:y+T+2*P,x:x+T+2*P].transpose(2,0,1)[None]; r=s.run(None,{i.name:t})[0][0].transpose(1,2,0); r=r[P*4:(P+T)*4,P*4:(P+T)*4]; h,w=min(T*4,H*4-y*4),min(T*4,W*4-x*4); R[y*4:y*4+h,x*4:x*4+w]=r[:h,:w]
Image.fromarray((R.clip(0,1)*255).round().astype(np.uint8)).save(out)
