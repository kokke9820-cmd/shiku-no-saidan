# 悪神の眼の瞳：縁がのこぎりの歯のようになっていたので、輪郭をなめらかにならし、縁からの深さごとの平均の色で塗り直す
from PIL import Image
import os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','art','ui','eye-pup.webp')
im=Image.open(P).convert('RGBA');px=im.load();W,H=im.size
R={}
for y in range(H):
    r=[x for x in range(500,720) if px[x,y][3]>110]
    if r: R[y]=(r[0],r[-1]+1)
ys=sorted(R);cx=sum(a+b for a,b in R.values())/2/len(R);hw=[(R[y][1]-R[y][0])/2 for y in ys];n=len(ys)
for _ in range(3): hw=[sum(hw[max(0,i-7):i+8])/len(hw[max(0,i-7):i+8]) for i in range(n)]
hw=[(hw[i]+hw[n-1-i])/2 for i in range(n)]
hw=[h*min(1,min(i+.5,n-i-.5)/14)**.5 for i,h in enumerate(hw)]
S={}
for y in ys[n//5:-n//5]:
    a,b=R[y]
    for x in range(a,b):
        d=min(x-a,b-1-x);c=px[x,y];S.setdefault(d,[]).append(c[:3])
prof={d:tuple(sum(c[k] for c in v)/len(v) for k in range(3)) for d,v in S.items()};mx=max(prof)
out=Image.new('RGBA',im.size,(0,0,0,0));q=out.load()
for i,y in enumerate(ys):
    a,b=cx-hw[i],cx+hw[i]
    for x in range(int(a)-1,int(b)+2):
        cov=max(0,min(x+1,b)-max(x,a))
        if cov>0:
            d=max(0,min(x+.5-a,b-x-.5));k=min(mx,int(d));k2=min(mx,k+1);t=d-int(d);c=[prof[k][j]*(1-t)+prof[k2][j]*t for j in range(3)];q[x,y]=(*map(int,c),int(255*cov))
out.save(P,quality=92,method=6)
