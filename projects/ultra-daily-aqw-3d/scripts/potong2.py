# GrabCut pada ukuran 2x dengan petunjuk poligon + warna. keluaran cut/<n>.png (RGBA, tepi dirapikan)
import cv2, numpy as np, sys
SP="/tmp/claude-0/s/997786356880/scratchpad/cut/"
def load(n): u=cv2.imread(SP+n+"_4x.png"); return cv2.resize(u,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
def poly(sh,P,k=2): m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[(np.array(P,float)*k).astype(np.int32)],255); return m
def simpan(n,im,m,blur=.8):
    m=cv2.GaussianBlur(m,(0,0),blur); ys,xs=np.where(m>40); a,b,c,d=max(0,ys.min()-6),ys.max()+7,max(0,xs.min()-6),xs.max()+7
    cv2.imwrite(SP+n+".png",np.dstack([im,m])[a:b,c:d]); print(n,(d-c,b-a),"asal",c/2,a/2)
def besar(m,mins=400):
    n,l,s,_=cv2.connectedComponentsWithStats((m>127).astype(np.uint8),connectivity=8)
    o=np.zeros_like(m)
    for i in range(1,n):
        if s[i,4]>=mins: o[l==i]=255
    return o
def label(im,box,k=2):
    x0,y0,x1,y1=[int(v*k) for v in box]; r=im[y0:y1,x0:x1].astype(int); m=((r[...,2]>r[...,1]+45)&(r[...,2]>r[...,0]+45)).astype(np.uint8)*255
    m=cv2.dilate(m,np.ones((7,7),np.uint8)); M=np.zeros(im.shape[:2],np.uint8); M[y0:y1,x0:x1]=m; return cv2.inpaint(im,M,5,cv2.INPAINT_TELEA)
def model(n,sh): return cv2.resize(cv2.imread(SP+n+"_m.png",0),(sh[1],sh[0]),interpolation=cv2.INTER_AREA)
def gc(im,sure_bg,sure_fg,prob,it=5):
    M=np.full(im.shape[:2],cv2.GC_PR_BGD,np.uint8); M[prob>0]=cv2.GC_PR_FGD; M[sure_bg>0]=cv2.GC_BGD; M[sure_fg>0]=cv2.GC_FGD
    cv2.grabCut(im,M,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK); return np.where((M==1)|(M==3),255,0).astype(np.uint8)
W=sys.argv[1:]
# koordinat poligon = piksel gambar wiki asli
def ungu(im,m):  # buang garis kisi ungu yang ikut terpotong
    b=im.astype(int); u=((b[...,2]>b[...,1]+38)&(b[...,0]>b[...,1]+38)&(b[...,1]<70)).astype(np.uint8)*255; u=cv2.dilate(u,np.ones((3,3),np.uint8)); o=m.copy(); o[u>0]=0; return o
if "ezrajal" in W:
    im=load("ezrajal"); im=label(im,(125,88,285,112)); m=model("ezrajal",im.shape); q=lambda P: poly(im.shape,P,.5)
    luar=poly(im.shape,[(60,0),(330,0),(470,20),(490,150),(560,330),(480,520),(400,600),(120,600),(118,470),(60,430),(20,330),(60,240),(78,170)])
    a=((m>105)&(luar>0)).astype(np.uint8)*255
    Z1=[(0,0),(1235,0),(1190,330),(1100,560),(1045,685),(1020,550),(1005,755),(972,610),(935,580),(915,540),(950,690),(985,790),(985,880),(1030,960),(1090,1080),(990,1195),(930,1180),(915,1130),(940,1090),(925,1040),(930,1000),(880,930),(820,925),(600,1000),(700,1060),(740,1100),(790,1250),(620,1300),(620,1400),(640,1480),(560,1490),(440,1600),(395,1700),(370,1850),(300,1900),(0,1900)]
    A=[(530,1000),(528,900),(548,850),(550,740),(500,690),(530,668),(455,628),(530,622),(520,592),(400,558),(470,570),(535,552),(420,515),(355,465),(440,500),(530,500),(400,420),(330,350),(290,292),(360,340),(470,410),(545,470),(540,440),(430,330),(340,240),(300,185),(380,250),(500,370),(560,430),(620,485),(560,380),(460,250),(350,130),(420,210),(540,340),(610,430),(680,490),(640,420),(560,320),(490,180),(455,98),(520,200),(600,320),(650,390),(690,450),(650,370),(600,240),(556,62),(600,180),(660,320),(695,400),(666,310),(668,85),(685,220),(705,370),(740,510),(780,620),(803,700),(812,590),(826,770),(838,660),(874,592),(850,720),(835,900),(880,930),(928,1000),(925,1060),(800,1100),(700,1060)]
    B=[(530,1000),(400,1020),(365,1045),(290,1110),(210,1210),(155,1345),(215,1300),(200,1348),(330,1290),(305,1380),(400,1330),(480,1350),(520,1290),(510,1350),(555,1400),(600,1410),(650,1400),(630,1310),(800,1260),(760,1080),(600,990)]
    Z2=[(1445,0),(1800,0),(1800,155),(1700,205),(1620,285),(1530,350),(1425,403),(1480,330),(1500,260),(1570,160),(1607,92),(1520,205),(1440,295),(1345,390),(1250,470),(1345,340),(1400,200),(1432,10)]
    a[q(Z1)>0]=0; a[q(Z2)>0]=0; gelap=(im.max(2)<72)&(q([(250,0),(700,0),(720,380),(640,500),(540,720),(250,720)])>0); a[(q(A)>0)|(q(B)>0)]=255; a[gelap]=0; a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); simpan("ezrajal",im,besar(ungu(im,a),900))
if "engineer" in W:
    im=load("engineer"); m=model("engineer",im.shape); a=(m>120).astype(np.uint8)*255; simpan("engineer",im,besar(a,900))
if "pyromancer" in W:
    im=load("pyromancer"); m=model("pyromancer",im.shape); a=(m>120).astype(np.uint8)*255
    buang=poly(im.shape,[(200,60),(296,60),(296,290),(262,290),(240,270),(200,200),(212,120)]); a[buang>0]=0
    simpan("pyromancer",im,besar(a,900))
if "warden" in W:
    im=load("warden"); im=label(im,(175,65,310,92)); m=model("warden",im.shape)
    luar=poly(im.shape,[(215,60),(330,25),(420,20),(420,110),(536,150),(536,420),(480,440),(440,558),(330,545),(200,470),(110,510),(60,505),(20,440),(25,310),(60,300),(110,330),(110,400),(100,470),(120,350),(140,215),(215,215)])
    kol=poly(im.shape,[(140,0),(212,0),(210,120),(222,222),(140,222)]); kol|=poly(im.shape,[(170,55),(300,55),(300,92),(170,92)])
    pf=((m>90)&(luar>0)&(kol==0)).astype(np.uint8)*255; fg=cv2.erode(((m>200)&(kol==0)).astype(np.uint8)*255,np.ones((5,5),np.uint8)); fg[luar==0]=0
    simpan("warden",im,besar(ungu(im,pf),700))
if "tyndarius" in W:
    im=load("tyndarius"); im=label(im,(195,72,405,92))
    luar=poly(im.shape,[(275,0),(350,60),(385,140),(420,80),(450,100),(480,170),(540,210),(545,270),(525,330),(520,420),(560,520),(591,560),(591,566),(0,566),(0,540),(80,510),(150,440),(150,330),(150,220),(200,140),(225,90)])
    inti=poly(im.shape,[(295,110),(330,130),(345,180),(390,190),(420,230),(450,300),(490,340),(480,430),(430,420),(400,400),(390,470),(500,540),(80,545),(220,480),(260,400),(230,420),(190,420),(170,330),(220,230),(260,190),(280,140)])
    b=im.astype(int); terang=((b[...,2]>215)&(b[...,1]>120)&(luar>0)).astype(np.uint8)*255
    bg=(luar==0).astype(np.uint8)*255; a=gc(im,bg,cv2.bitwise_or(cv2.erode(inti,np.ones((25,25),np.uint8)),terang),cv2.bitwise_or(inti,terang)); 
    a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); simpan("tyndarius",im,besar(a,2000))
if "apotheosis" in W:
    im=load("apotheosis"); h,w=im.shape[:2]; b=im.astype(int); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(int)
    kolom=np.median(im[:,:40].reshape(h,40,3),axis=1)[:,None,:]; d=np.abs(b-kolom).max(2)
    t=((d>62)).astype(np.uint8)*255; t=cv2.morphologyEx(t,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); bay=poly(im.shape,[(180,330),(400,330),(430,420),(180,430)]); t[bay>0]=0
    simpan("apotheosis",im,besar(t,3000))
if "orb" in W:
    im=load("orb"); im=label(im,(35,205,255,230)); luar=poly(im.shape,[(40,120),(60,60),(90,25),(110,70),(130,15),(165,60),(185,75),(193,95),(197,130),(190,190),(160,214),(75,214),(50,180)])
    b=im.astype(int); a=((b[...,2]>200)&(b[...,1]>70)&(luar>0)).astype(np.uint8)*255; a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); el=np.zeros_like(a); cv2.ellipse(el,(int(118*2),int(143*2)),(int(74*2),int(72*2)),0,0,360,255,-1); yy=np.arange(a.shape[0])[:,None]; a[(yy>150*2)&(el==0)]=0; simpan("orb",im,besar(a,2000))

if "meriam" in W:
    im=load("meriam"); m=model("meriam",im.shape); g=im.astype(int); f=.77
    P=[(90,15),(130,8),(240,45),(275,32),(310,65),(385,185),(437,190),(440,226),(510,226),(560,222),(690,245),(720,205),(850,212),(880,235),(985,345),(985,375),(910,362),(880,470),(850,470),(800,480),(700,425),(660,420),(450,380),(340,355),(230,440),(180,450),(170,430),(15,400),(110,345),(130,300),(0,290),(0,195),(100,150),(140,150),(195,110),(150,105)]
    L=poly(im.shape,[(x*f,y*f) for x,y in P]); a=(((m>45)|(g.max(2)>150))&(L>0)).astype(np.uint8)*255; a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); simpan("meriam",im,besar(a,3000))
