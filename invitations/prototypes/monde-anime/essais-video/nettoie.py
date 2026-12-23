import cv2,numpy as np
def nettoie(deco):
    d=deco.clip(0,255).astype(np.uint8); g=cv2.GaussianBlur(cv2.cvtColor(d,cv2.COLOR_BGR2GRAY),(0,0),1); H,W=g.shape; m=np.zeros((H,W),np.uint8)
    P=lambda *p:cv2.fillPoly(m,[np.array(p,np.int32)],255)
    cv2.line(m,(330,598),(378,664),255,5); cv2.line(m,(568,690),(615,726),255,5); P((322,596),(338,598),(350,632),(332,642),(322,620)); P((290,612),(306,630),(335,664),(400,664),(384,676),(296,684))
    r=np.zeros_like(m); r[628:676,392:492]=1; m[(r>0)&(g<88)]=255
    r=np.zeros_like(m); cv2.ellipse(r,(372,1140),(66,62),0,-5,140,1,34); fond=cv2.medianBlur(d,21); m[(r>0)&(cv2.cvtColor(fond,cv2.COLOR_BGR2GRAY).astype(int)-g>7)]=255
    m=cv2.dilate(m,np.ones((3,3),np.uint8)); o=cv2.inpaint(d,m,5,cv2.INPAINT_TELEA).astype(np.float32)
    n=np.random.default_rng(1).normal(0,1,(H,W)).astype(np.float32); n=cv2.GaussianBlur(n,(0,0),.9)*9; w=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),1)
    o=o+(n*w)[...,None]
    v=cv2.GaussianBlur(np.pad(np.ones((12,50),np.float32),((7,7),(9,9))),(0,0),2)[...,None]; y0,x0=690,556   # la lisse de la clôture reprend, prise juste à côté
    o[y0:y0+26,x0:x0+68]=o[y0:y0+26,x0:x0+68]*(1-v)+o[y0:y0+26,x0+72:x0+140].copy()*v
    # entre les oreilles : le feuillage clair pris juste au-dessus
    y0,y1,x0,x1,e=640,700,276,402,64; v=np.zeros((y1-y0,x1-x0),np.float32); v[8:,7:-7]=1; v=cv2.GaussianBlur(v,(0,0),2.5,borderType=cv2.BORDER_REPLICATE)[...,None]
    o[y0:y1,x0:x1]=o[y0:y1,x0:x1]*(1-v)+o[y0-e:y1-e,x0:x1].copy()*v
    return o
if __name__=='__main__':
    d=cv2.imread('../vent/deco.jpg').astype(np.float32); cv2.imwrite('../vent/dz.png',cv2.resize(nettoie(d)[500:1260,40:620],None,fx=1.6,fy=1.6))
