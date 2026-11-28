# cut Canva Brock 4-pose sheet (white bg) into transparent sprites by connected components
# current art: art/brock/brock_raw_v3.png = Canva MAHa9Oc_ZMg (plain generic sneakers; v1 MAHa838oT5U had a logo-like mark)
import collections,numpy as np
from PIL import Image
from scipy import ndimage
import sys;im=Image.open(sys.argv[1] if len(sys.argv)>1 else 'art/brock/brock_raw_v3.png').convert('RGB');a=np.asarray(im).astype(int);H,W,_=a.shape
white=(a.min(axis=2)>228)&((a.max(axis=2)-a.min(axis=2))<20)
lab,n=ndimage.label(white);border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bg=np.isin(lab,list(border));fg=~bg
fg=ndimage.binary_opening(fg,iterations=1)
cl,cn=ndimage.label(fg);sizes=ndimage.sum(fg,cl,range(1,cn+1));order=np.argsort(-sizes)
print('components',cn,[int(sizes[i]) for i in order[:8]])
objs=ndimage.find_objects(cl)
print([ (objs[i][1].start,objs[i][1].stop,int(sizes[i])) for i in order[:8]])
rgba=np.dstack([a.astype(np.uint8),np.zeros((H,W),np.uint8)])
figs=sorted(order[:4],key=lambda i:objs[i][1].start);names=['cross','taunt','hit','friend']
extra=[i for i in order[4:] if sizes[i]>5000]
for k,i in zip(names,figs):
    mask=(cl==i+1)
    for e in extra:
        cx=(objs[e][1].start+objs[e][1].stop)/2
        if min(figs,key=lambda f:abs((objs[f][1].start+objs[f][1].stop)/2-cx))==i: mask|=(cl==e+1)
    mask=ndimage.binary_fill_holes(mask)&fg|mask
    al=(mask*255).astype(np.uint8);al=np.asarray(Image.fromarray(al).filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(0.8)))
    rgba[:,:,3]=al;ys,xs=np.where(mask);crop=Image.fromarray(rgba[ys.min():ys.max()+1,xs.min():xs.max()+1].copy())
    crop=crop.resize((int(crop.width*600/crop.height),600),Image.LANCZOS);crop.save(f'tex/brock_{k}.webp',quality=88);print(k,crop.size)
