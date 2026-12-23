"""Montage HD de la prairie : branches du dessin dans la brise, queues calmes, chevaux de la vidéo 1080p (le pie ralenti)."""
import cv2,numpy as np,glob,os
from hd import L,des,masque,branche_nette,S,W,H,k
prairie=des('prairie.jpg')
V=[cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4) for f in L('pHD.mp4')]; N=len(V)
corr=cv2.GaussianBlur(prairie-V[4].astype(np.float32),(0,0),60)
D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); g=lambda f:cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); mem={}
def inter(t):
    i=min(int(t),N-2); a=t-i
    if a<.02: return V[i].astype(np.float32)
    if i not in mem: mem.clear(); mem[i]=(D.calc(g(V[i]),g(V[i+1]),None),D.calc(g(V[i+1]),g(V[i]),None))
    f,b=mem[i]; r=lambda im,fl,u:cv2.remap(im,xx-fl[...,0]*u,yy-fl[...,1]*u,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    e=float(np.clip((a-.5)*3+.5,0,1))   # on s'appuie sur l'image la plus proche : moins de flou
    return r(V[i],f,a)*(1-e)+r(V[i+1],b,1-a)*e
# le pie : la descente (images 42 à 88) étalée sur près de quatre secondes
tp=np.interp(np.arange(N),[0,14,104,N-1],[30,42,88,98]); tp=cv2.GaussianBlur(tp.astype(np.float32)[None],(0,0),4)[0]
mg=masque([(800,1600),(905,1610),(1010,1690),(1030,1800),(1062,1905),(1062,1980),(1130,2180),(770,2180),(770,1700)],6)
ma=masque([(400,1590),(500,1620),(588,1760),(598,1880),(590,1990),(490,1990),(470,1880),(440,1760),(405,1700)],5)
mp=masque([(935,1440),(1160,1440),(1250,1560),(1362,1575),(1366,1700),(1290,1760),(1262,1800),(1205,1990),(1000,1992),(940,1800),(930,1600)],5)
# le gris passe devant : contour serré de son encolure, de son oreille et de sa tête
mt=masque([(770,1600),(880,1622),(922,1690),(950,1770),(974,1855),(987,1908),(1012,1902),(1019,1912),(1000,1962),(1004,2000),(998,2095),(968,2146),(930,2150),(880,2160),(770,2160)],1.6)
mv=masque([(-60,-60),(1564,-60),(1564,1330),(1000,1395),(620,1405),(215,1420),(205,900),(140,560),(-60,560)],10)
Q=[cv2.resize(cv2.imread(f),(W,H)).astype(np.float32) for f in sorted(glob.glob(S+'vent/q-prairie/*.jpg'))]
os.makedirs(S+'vent/hd-prairie',exist_ok=True)
for i in range(N):
    n,_=branche_nette(i); v=V[i].astype(np.float32)+corr; o=Q[min(i,len(Q)-1)]
    o=o*(1-mv)+n*mv; o=o*(1-ma)+v*ma; o=o*(1-mg)+v*mg; o=o*(1-mp)+(inter(float(tp[i]))+corr)*mp; o=o*(1-mt)+v*mt
    cv2.imwrite(S+f'vent/hd-prairie/{i:04d}.jpg',o.clip(0,255).astype(np.uint8),[1,95])
