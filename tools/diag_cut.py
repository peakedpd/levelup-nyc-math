# cut heroNN_diag_raw.png -> dq1 (3/4 front stride), dq2 (3/4 back stride), blink; orient dq1/dq2 like existing _fq/_bq
import sys,os;sys.path.insert(0,'/workspace/levelup/tools')
from cut_turn import cut
from PIL import Image,ImageOps
import numpy as np
os.chdir('/workspace/levelup')
def sig(im):
    a=np.asarray(im.convert('RGBA').resize((40,120))).astype(float);return a*(a[:,:,3:]/255.)
for n in sys.argv[1:]:
    src=f'art/turnarounds/hero{n}_diag_raw.png'
    if not os.path.exists(src):continue
    c,_=cut(src,f'img/hero{n}',names=('dq1','dq2','blink'))
    for k,ref in (('dq1','_fq'),('dq2','_bq')):
        p=f'img/hero{n}_{k}.webp';im=Image.open(p);r=Image.open(f'img/hero{n}{ref}.webp')
        if np.abs(sig(ImageOps.mirror(im))-sig(r)).mean()<np.abs(sig(im)-sig(r)).mean():ImageOps.mirror(im).save(p,quality=90)
    print(n,c)
