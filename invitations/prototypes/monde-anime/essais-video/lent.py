import cv2,numpy as np,sys
def L(f):
    c=cv2.VideoCapture(f);o=[]
    while True:
        k,i=c.read()
        if not k:return o
        o.append(i)
F=L('/tmp/claude-0/s/350291623289/scratchpad/video/vP1.mp4'); G=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in F]; D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
fl=[D.calc(G[i],G[i+1],None) for i in range(len(G)-1)]
if len(sys.argv)<2:
    # vitesse des branches (hors ciel) au fil de la prise
    m=(cv2.GaussianBlur(G[0],(0,0),3)<185); m[330:]=False; m[:,:0]=False
    v=np.array([np.percentile(np.linalg.norm(f,axis=-1)[m],92) for f in fl]); print('vitesse par image', v.round(1).tolist())
    for n in (40,48,56): r=[(round(float(v[i:i+n].mean()),2),round(float(v[i:i+n].max()),2),i) for i in range(0,len(v)-n)]; print(n,sorted(r)[:4])
else:
    n,src=121,float(sys.argv[1]); h,w=G[0].shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    back=[D.calc(G[i+1],G[i],None) for i in range(int(src)+2)]
    O=cv2.VideoWriter(sys.argv[2],cv2.VideoWriter_fourcc(*'FFV1'),24,(w,h))
    for k in range(n):
        t=src*k/(n-1); i=min(int(t),len(fl)-1); a=t-i
        A=cv2.remap(F[i],xx-fl[i][...,0]*a,yy-fl[i][...,1]*a,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        B=cv2.remap(F[i+1],xx-back[i][...,0]*(1-a),yy-back[i][...,1]*(1-a),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        O.write((A*(1-a)+B*a).clip(0,255).astype(np.uint8))
    O.release()
