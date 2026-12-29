"""Cheval à la barrière : seul le cheval vient de la vidéo, découpé image par image ; tout le décor est le dessin, immobile."""
import cv2,numpy as np,onnxruntime as ort,os
from concurrent.futures import ThreadPoolExecutor
from hd import L,des,masque,S,W,H,k,m as zone
so=ort.SessionOptions(); so.intra_op_num_threads=2; s=ort.InferenceSession(S+'modele/isnet.onnx',so,providers=['CPUExecutionProvider']); nm=s.get_inputs()[0].name
def matte(im,y0,y1):
    z=im[y0:y1]; x=cv2.resize(z,(1024,1024),interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32)/255-.5
    y=s.run(None,{nm:x.transpose(2,0,1)[None]})[0][0,0]; o=np.zeros(im.shape[:2],np.float32); o[y0:y1]=cv2.resize(y.clip(0,1),(W,y1-y0)); return o
deux=lambda im:np.maximum(matte(im,480,1300),matte(im,380,1420))
V=[cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4) for f in L('cHD.mp4')]; N=len(V); d8=lambda n:des(n).clip(0,255).astype(np.uint8)
D0,D1=d8('cheval-proche.jpg'),d8('pose-cheval-regard.jpg')
if os.path.exists(S+'modele/mattes.npy'): M=[x.astype(np.float32)/255 for x in np.load(S+'modele/mattes.npy')]
else:
    with ThreadPoolExecutor(2) as ex: M=list(ex.map(deux,V+[D0,D1]))
    np.save(S+'modele/mattes.npy',(np.array(M)*255).astype(np.uint8))
A0,A1=M[N],M[N+1]; M=M[:N]
K=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
# décor sans cheval : le dessin, complété derrière la tête par l'autre pose
c0,c1=[cv2.GaussianBlur((cv2.dilate(a,K(4))>.25).astype(np.float32),(0,0),1)[...,None] for a in (A0,A1)]
deco=D0.astype(np.float32)*(1-c0)+D1.astype(np.float32)*c0; trou=((c0[...,0]>.5)&(c1[...,0]>.5))
som=np.zeros((H,W,3),np.float32); poi=np.zeros((H,W,1),np.float32)
for v,a in zip(V,M): q=(cv2.dilate(a,K(6))<.1).astype(np.float32)[...,None]; som+=v*q; poi+=q
r=trou&(poi[...,0]>4); deco[r]=(som/np.maximum(poi,1))[r]
g=[cv2.resize(cv2.cvtColor(v,cv2.COLOR_BGR2GRAY),(W//2,H//2),interpolation=cv2.INTER_AREA) for v in V]; F=cv2.DISOpticalFlow_create(1); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
from nettoie import nettoie; brut=deco; deco=nettoie(deco)
corr=cv2.GaussianBlur(D0.astype(np.float32)-V[4],(0,0),60)
def oreilles(i,t):   # ce qui est nettement plus sombre que le décor, au-dessus de la tête, et qui y tient
    e=cv2.GaussianBlur((deco-(V[i]+corr)).mean(-1),(0,0),1.5); o=np.zeros((H,W),np.uint8); o[520:790,110:600]=(e[520:790,110:600]>24); o=cv2.morphologyEx(o,cv2.MORPH_OPEN,K(1))
    o&=cv2.dilate(t,K(130)); u=((o+t)>0).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(u); return (l==1+st[1:,4].argmax()).astype(np.uint8)
def alpha(i):
    D=cv2.DISOpticalFlow_create(1); a=[M[i]]
    for j in (i-6,i-3,i+3,i+6):
        if 0<=j<N:
            f=cv2.resize(D.calc(g[i],g[j],None),(W,H))*2; a.append(cv2.remap(M[j],xx+f[...,0],yy+f[...,1],cv2.INTER_LINEAR))
    a=np.array(a); t=np.maximum(a[0],np.median(a,axis=0)); t=np.maximum(t,np.sort(a,axis=0)[-2]); t=(t>.35).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(t); t=(l==1+st[1:,4].argmax()).astype(np.uint8); t=oreilles(i,t); t=cv2.morphologyEx(t,cv2.MORPH_CLOSE,K(7)); return t.astype(np.float32)
with ThreadPoolExecutor(4) as ex: T=list(ex.map(alpha,range(N)))
barre=masque([(735,1431),(1248,1487),(1248,1352),(1339,1352),(1339,1605),(1248,1592),(735,1504)],1.5); D0f=D0.astype(np.float32)
os.makedirs(S+'vent/hd-cheval',exist_ok=True); aire=[]
for i in range(N):
    t=np.mean([T[j] for j in range(max(0,i-1),min(N,i+2))],axis=0) if 0<i<N-1 else T[i]
    a=cv2.GaussianBlur(cv2.dilate(np.maximum(T[i],(t>.5).astype(np.float32)),K(2)),(0,0),1.3)[...,None]*zone; aire.append(int(T[i].sum()))
    o=deco*(1-a)+(V[i]+corr)*a; o=D0f*(1-zone)+o*zone; o=o*(1-barre)+D0f*barre
    cv2.imwrite(S+f'vent/hd-cheval/{i:04d}.jpg',o.clip(0,255).astype(np.uint8),[1,95])
cv2.imwrite(S+'vent/deco.jpg',brut); print('surface du cheval, plus gros écart entre deux images : %.1f %%'%(100*np.abs(np.diff(aire)).max()/np.mean(aire)))
