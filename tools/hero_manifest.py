# pick the turnaround side view that faces the same way as the walk _side art, write hero_sprites.js
import json,os
from PIL import Image,ImageOps
import numpy as np
os.chdir("/workspace/levelup")
def sig(im,flip=False):
    im=im.convert("RGBA")
    if flip:im=ImageOps.mirror(im)
    a=np.asarray(im.resize((40,120))).astype(float)
    m=a[:,:,3:]/255.;top=a[:45]*m[:45]  # head/shoulders
    return top,m[:45]
def facing_score(im,ref):
    t,_=sig(im);r,_=sig(ref);return np.abs(t-r).mean()
man={}
for n in range(1,12):
    id=f"{n:02d}";ref=Image.open(f"img/hero{id}_side.webp")
    best=None
    for k in ("lside","rside"):
        p=f"img/hero{id}_t_{k}.webp"
        if not os.path.exists(p):continue
        im=Image.open(p)
        for fl in (False,True):
            s=facing_score(ImageOps.mirror(im) if fl else im,ref)
            if best is None or s<best[0]:best=(s,k,fl)
    s,k,fl=best;im=Image.open(f"img/hero{id}_t_{k}.webp")
    if fl:im=ImageOps.mirror(im)
    im.save(f"img/hero{id}_t_side.webp",quality=90)
    e={"front_idle":f"img/hero{id}_t_front.webp","side_idle":f"img/hero{id}_t_side.webp","back_idle":f"img/hero{id}_t_back.webp"}
    for k,f in (("front_w1",f"img/hero{id}_wf1.webp"),("front_w2",f"img/hero{id}_wf2.webp"),("fq_b",f"img/hero{id}_dq1.webp"),("bq_b",f"img/hero{id}_dq2.webp"),("blink",f"img/hero{id}_blink.webp")):
        if os.path.exists(f):e[k]=f
    man[id]=e;print(id,k,fl,round(s,1))
open("hero_sprites.js","w").write("/* Canva-generated hero turnaround + walk frames (art/turnarounds) */\nwindow.HERO_SPRITES="+json.dumps(man)+";\n")
