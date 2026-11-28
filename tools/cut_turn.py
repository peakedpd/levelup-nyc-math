# cut a Canva A-pose turnaround (white bg, 4 figures in a row) into transparent sprites
import sys,collections
from PIL import Image
import numpy as np
def cut(src,dst_prefix,names=("front","lside","back","rside")):
    im=Image.open(src).convert("RGB");a=np.asarray(im).astype(int);H,W,_=a.shape
    white=(a.min(axis=2)>232)&((a.max(axis=2)-a.min(axis=2))<18)
    bg=np.zeros((H,W),bool);q=collections.deque()
    for x in range(W):
        for y in (0,H-1):
            if white[y,x] and not bg[y,x]:bg[y,x]=True;q.append((y,x))
    for y in range(H):
        for x in (0,W-1):
            if white[y,x] and not bg[y,x]:bg[y,x]=True;q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<H and 0<=nx<W and white[ny,nx] and not bg[ny,nx]:bg[ny,nx]=True;q.append((ny,nx))
    alpha=np.where(bg,0,255).astype(np.uint8)
    col=(alpha>0).sum(axis=0)>2
    runs=[];x=0
    while x<W:
        if col[x]:
            s=x
            while x<W and col[x]:x+=1
            runs.append((s,x))
        else:x+=1
    runs=[r for r in runs if r[1]-r[0]>W*0.04]
    # merge tiny gaps
    m=[]
    for r in runs:
        if m and r[0]-m[-1][1]<W*0.012:m[-1]=(m[-1][0],r[1])
        else:m.append(r)
    rgba=np.dstack([a.astype(np.uint8),alpha]);out=[]
    for i,(s,e) in enumerate(m[:len(names)]):
        sub=rgba[:,s:e];rows=np.where((sub[:,:,3]>0).sum(axis=1)>0)[0]
        crop=Image.fromarray(sub[rows[0]:rows[-1]+1]);
        if crop.height>700:crop=crop.resize((int(crop.width*700/crop.height),700),Image.LANCZOS)
        p=f"{dst_prefix}_{names[i]}.webp";crop.save(p,quality=90);out.append(p)
    return len(m),out
if __name__=="__main__":
    print(cut(sys.argv[1],sys.argv[2]))
