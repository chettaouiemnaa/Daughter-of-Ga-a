"""Pose les vrais gestes (vidéo) sur le dessin animé par la brise, avec un masque doux par cheval."""
import cv2, numpy as np, glob, sys, os
S='/tmp/claude-0/s/350291623289/scratchpad/'; W,H=720,1280; k=W/1504
GOUTTE={48:(131,299),49:(131,302),50:(132,304),51:(133,306),52:(135,308),53:(137,312),54:(139,315),55:(141,318),56:(143,320),57:(144,323)}
def sans_goutte(f,i,n):   # le point clair qui glisse sur la joue : remplacé par la peau autour
    if n!='cI.mp4' or not 48<=i<=56: return f
    m=np.zeros(f.shape[:2],np.uint8); a=GOUTTE[i]; cv2.circle(m,a,4 if i<55 else 3,255,-1); g=cv2.inpaint(f,m,4,cv2.INPAINT_TELEA); w=cv2.GaussianBlur(m,(0,0),1.)[...,None]/255.
    grain=(f.astype(np.float32)-cv2.GaussianBlur(f,(0,0),1.5).astype(np.float32)); grain=np.roll(grain,(-12,-10),(0,1)).clip(-7,7)
    return (f*(1-w)+(g+grain)*w).clip(0,255).astype(np.uint8)
def video(f):
    c=cv2.VideoCapture(S+'video/'+f); o=[]
    while True:
        ok,i=c.read()
        if not ok: return o
        i=sans_goutte(i,len(o),f)
        o.append(cv2.resize(i,(W,H),interpolation=cv2.INTER_LANCZOS4).astype(np.float32))
def base(d): return [cv2.resize(cv2.imread(f),(W,H)).astype(np.float32) for f in sorted(glob.glob(S+f'vent/{d}/*.jpg'))]
def masque(p,flou):
    m=np.zeros((H,W),np.float32); cv2.fillPoly(m,[(np.array(p)*k).astype(np.int32)],1.); return cv2.GaussianBlur(m,(0,0),flou)[...,None]
def accorde(v,ref,m):   # même teinte que le dessin : on corrige l'écart de couleur, lissé
    d=cv2.GaussianBlur(ref-v[min(5,len(v)-1)],(0,0),40); return [i+d for i in v]
def ecrit(fr,nom):
    os.makedirs(S+'vent/'+nom,exist_ok=True)
    for i,f in enumerate(fr): cv2.imwrite(S+f'vent/{nom}/{i:04d}.jpg',f.clip(0,255).astype(np.uint8),[1,94])
B=base('s-prairie'); ref=B[0]; G,Hh=video('pG.mp4'),video('pH.mp4'); G,Hh=accorde(G,ref,0),accorde(Hh,ref,0)
mg=masque([(800,1600),(905,1610),(1010,1690),(1120,1880),(1140,2180),(770,2180),(770,1700)],9)
mp=masque([(975,1440),(1160,1440),(1250,1560),(1362,1575),(1366,1700),(1290,1760),(1260,1800),(1190,1900),(1062,1900),(1045,1800),(1015,1770),(950,1730)],7)
ma=masque([(400,1590),(500,1620),(588,1760),(598,1880),(590,1990),(490,1990),(470,1880),(440,1760),(405,1700)],6)
# le vent : les branches viennent d'une prise où Luma les redessine vraiment, au-dessus de la clôture seulement
Vt=accorde(video('vP1-lent.avi'),ref,0)
mv=masque([(-60,-60),(1564,-60),(1564,1405),(620,1405),(215,1420),(205,900),(140,560),(-60,560)],10)
out=[]
for i,b in enumerate(B):
    h=Hh[min(i,len(Hh)-1)]; j=i if i<88 else max(0,176-i); g=G[j]
    b=b*(1-mv)+Vt[i]*mv
    f=b*(1-ma)+g*ma; f=f*(1-mg)+G[i]*mg; f=f*(1-mp)+h*mp; out.append(f)
ecrit(out,'m-prairie')
B=[cv2.resize(cv2.imread(S+'video/net.jpg'),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)]*121; C=accorde(video('cI.mp4'),B[0],0)
# seule la tête et l'encolure bougent ; la barre cache la jointure, le corps reste celui du dessin
m=masque([(50,1100),(270,800),(380,745),(770,745),(850,900),(1010,990),(1190,1120),(1340,1270),(1340,1548),(1250,1537),(1000,1507),(770,1481),(700,1476),(690,1500),(680,1700),(60,1700)],4)
# la ramure du fond : la prise où elle frémit (peu, mais pour de vrai), au-dessus des oreilles
R=accorde(video('vC1-lent.avi'),B[0],0); mr=masque([(-60,-60),(1232,-60),(1232,700),(-60,700)],8)
# au premier plan, la grande branche de gauche de la prairie, qui se balance pour de vrai, détachée de son ciel
V0=video('vP1-lent.avi'); X0,Y0,X1,Y1=[int(v*k) for v in (150,400,1060,960)]
pts=[(1085,450),(1085,640),(1000,800),(790,930),(560,975)]
cs=np.array([np.median(V0[0][int((y-14)*k):int((y+14)*k),int((x-14)*k):int((x+14)*k)].reshape(-1,3),axis=0) for x,y in pts])
yl=np.arange(Y0,Y1)/k; ciel=np.stack([np.interp(yl,[q[1] for q in pts],cs[:,c]) for c in range(3)],-1)[:,None].astype(np.float32)
h,w=Y1-Y0,X1-X0; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); xo,yo=xx/k+150,yy/k+400
gm=np.clip((yy)/(60*k),0,1)*np.clip((xx)/(40*k),0,1)*np.clip((h-yy)/(30*k),0,1)
gm*=1-(cv2.GaussianBlur((((xo>415)&(xo<530)&(yo>765)&(yo<905))|((xo<390)&(yo>930))|((xo>800)&(yo>835))).astype(np.float32),(0,0),4))
DX,DY=int(-150*k),int(20*k)   # l'attache tombe sur le tronc de gauche
def pose(fond,f):
    z=f[Y0:Y1,X0:X1]; d=(ciel-z).max(-1); a=np.clip((d-14)/26,0,1); a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((3,3)))*gm
    u=np.clip((d-14)/70,.35,1)[...,None]; c=np.clip((z-ciel*(1-u)*.8)/(u+(1-u)*.2),0,255)*np.array([.80,.84,.82],np.float32)
    o=fond.copy(); x0,y0=max(0,DX),max(0,DY); sx,sy=x0-DX,y0-DY; hh,ww=min(h-sy,H-y0),min(w-sx,W-x0); A=a[sy:sy+hh,sx:sx+ww,None]
    o[y0:y0+hh,x0:x0+ww]=o[y0:y0+hh,x0:x0+ww]*(1-A)+c[sy:sy+hh,sx:sx+ww]*A; return o
sortie=[]
for i,b in enumerate(B):
    f=b*(1-mr)+R[i]*mr; f=pose(f,V0[i]); f=f*(1-m)+C[min(i,len(C)-1)]*m; sortie.append(f)
ecrit(sortie,'m-cheval')
