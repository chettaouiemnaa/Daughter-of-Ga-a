import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
d='/tmp/claude-0/s/350291623289/scratchpad/porte2/'
A=np.asarray(Image.open(d+'facade-v4.jpg').convert('RGB')).copy()
X0,Y0=1022,1657
cols=[43+48.3*k for k in range(9)]; cols=[int(round(c)) for c in cols]
rows=[55,102,156,207,260]
def cell(i,j): return (X0+cols[i],Y0+rows[j],X0+cols[i+1],Y0+rows[j+1])
targets=[(i,j) for i in range(2,6) for j in range(0,3)]
rng=np.random.default_rng(int(sys.argv[1]) if len(sys.argv)>1 else 3)
for (i,j) in targets:
    donors=[(c,j) for c in (1,6,7)] if j==0 else [(c,r) for c in (1,6,7) for r in (1,2,3)]+[(c,3) for c in range(2,6)]
    di,dj=donors[rng.integers(len(donors))]
    tx0,ty0,tx1,ty1=cell(i,j); sx0,sy0,sx1,sy1=cell(di,dj)
    w=min(tx1-tx0,sx1-sx0); h=min(ty1-ty0,sy1-sy0)
    A[ty0:ty0+h,tx0:tx0+w]=np.asarray(Image.open(d+'facade-v4.jpg').convert('RGB'))[sy0:sy0+h,sx0:sx0+w]
# tap from first version
B=np.asarray(Image.open(d+'porte-vasque.jpg').convert('RGB')).astype(float)
bx,by=1203+105,1603+70; P=B[by:by+125,bx:bx+160]
L=P.mean(-1)
m=L<100; m[:9]=False
m=nd.binary_closing(m,iterations=2); m=nd.binary_fill_holes(m)
lab,n=nd.label(m); sz=nd.sum(m,lab,range(1,n+1)); m=lab==(np.argmax(sz)+1)
m=nd.binary_opening(m,iterations=1)
Image.fromarray((m*255).astype(np.uint8)).save(d+'tap-mask.png')
alpha=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))
tap=Image.fromarray(P.astype(np.uint8)).convert('RGBA'); tap.putalpha(alpha)
bb=tap.getbbox(); tap=tap.crop(bb)
s=float(sys.argv[2]) if len(sys.argv)>2 else .8
tap=tap.resize((int(tap.width*s),int(tap.height*s)),Image.LANCZOS)
out=Image.fromarray(A)
cx=X0+236; top=Y0+int(sys.argv[3]) if len(sys.argv)>3 else Y0+82
px=cx-tap.width//2
sh=Image.new('RGBA',tap.size,(70,45,20,0)); sh.putalpha(tap.getchannel('A').point(lambda v:int(v*.35)).filter(ImageFilter.GaussianBlur(4)))
out.paste(sh,(px+9,top+11),sh); out.paste(tap,(px,top),tap)
out.save(d+'facade-v5.jpg',quality=95)
out.crop((X0,Y0,1504,Y0+480)).save(d+'z-v5.jpg')
print(tap.size, bb)
