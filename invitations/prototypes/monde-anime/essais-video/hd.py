"""Montage en haute qualité du cheval à la barrière : tête et encolure de la vidéo 1080p, corps du dessin, branche dans la brise.
Le mouvement de la branche est celui, suivi point par point, de la vidéo ralentie ; le trait est celui du dessin en pleine résolution."""
import cv2,numpy as np,os
S='/tmp/claude-0/s/350291623289/scratchpad/'; B='/home/user/Daughter-of-Ga-a/invitations/public/monde/balade/'; W,H=1080,1918; k=W/1504
def L(f):
    c=cv2.VideoCapture(S+'video/'+f);o=[]
    while True:
        a,i=c.read()
        if not a:return o
        o.append(i)
des=lambda n:cv2.resize(cv2.imread(B+n),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)
def masque(p,fl):
    m=np.zeros((H,W),np.float32); cv2.fillPoly(m,[(np.array(p)*k).astype(np.int32)],1.); return cv2.GaussianBlur(m,(0,0),fl)[...,None]
cheval,prairie=des('cheval-proche.jpg'),des('prairie.jpg')
V=[cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4).astype(np.float32) if f.shape[:2]!=(H,W) else f.astype(np.float32) for f in L('cHD.mp4')]
corr=cv2.GaussianBlur(cheval-V[4],(0,0),60)
P=L('vP1-lent.avi'); g=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in P]; D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); D.setFinestScale(0)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); prec=None
def branche_nette(i):
    global prec
    f=D.calc(g[i],g[0],None if prec is None else prec.copy()); prec=f; f=cv2.GaussianBlur(f,(0,0),1.6); s=W/360
    F=cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC)*s
    n=cv2.remap(prairie,xx+F[...,0],yy+F[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    v=cv2.resize(P[i],(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    return n,v
X0,Y0,X1,Y1=[int(v*k) for v in (150,400,1060,960)]; h,w=Y1-Y0,X1-X0
pts=[(1085,450),(1085,640),(1000,800),(790,930),(560,975)]
cs=np.array([np.median(prairie[int((y-14)*k):int((y+14)*k),int((x-14)*k):int((x+14)*k)].reshape(-1,3),axis=0) for x,y in pts]); yl=np.arange(Y0,Y1)/k
ciel=np.stack([np.interp(yl,[q[1] for q in pts],cs[:,c]) for c in range(3)],-1)[:,None].astype(np.float32)
by,bx=np.mgrid[0:h,0:w].astype(np.float32); xo,yo=bx/k+150,by/k+400
gm=np.clip(by/(60*k),0,1)*np.clip(bx/(40*k),0,1)*np.clip((h-by)/(30*k),0,1)
gm*=1-cv2.GaussianBlur((((xo>415)&(xo<530)&(yo>765)&(yo<905))|((xo<390)&(yo>930))|((xo>800)&(yo>835))).astype(np.float32),(0,0),6)
DX,DY=int(-150*k),int(20*k)
def pose(fond,f):
    z=f[Y0:Y1,X0:X1]; d=(ciel-z).max(-1); a=np.clip((d-14)/26,0,1); a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5)))*gm
    u=np.clip((d-14)/70,.35,1)[...,None]; c=np.clip((z-ciel*(1-u)*.8)/(u+(1-u)*.2),0,255)*np.array([.80,.84,.82],np.float32)
    o=fond.copy(); x0,y0=max(0,DX),max(0,DY); sx,sy=x0-DX,y0-DY; hh,ww=min(h-sy,H-y0),min(w-sx,W-x0); A=a[sy:sy+hh,sx:sx+ww,None]
    o[y0:y0+hh,x0:x0+ww]=o[y0:y0+hh,x0:x0+ww]*(1-A)+c[sy:sy+hh,sx:sx+ww]*A; return o
m=masque([(40,1100),(230,820),(300,735),(560,700),(800,735),(870,900),(1030,990),(1200,1120),(1345,1270),(1345,1545),(1250,1535),(1000,1505),(770,1478),(700,1474),(695,1500),(690,1720),(40,1720)],4)
if __name__=='__main__':
    os.makedirs(S+'vent/hd-cheval',exist_ok=True)
    for i in range(len(V)):
        n,v=branche_nette(i)
        if i==60: cv2.imwrite(S+'vent/hb.jpg',np.hstack([x[int(400*k):int(960*k),int(300*k):int(1060*k)] for x in (n,v)]))
        o=pose(cheval,n); o=o*(1-m)+(V[i]+corr)*m; cv2.imwrite(S+f'vent/hd-cheval/{i:04d}.jpg',o.clip(0,255).astype(np.uint8),[1,95])
