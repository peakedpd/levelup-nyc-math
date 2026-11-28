import sys,os;sys.path.insert(0,'tools')
from cut_turn import cut
from PIL import Image,ImageOps
import numpy as np
os.chdir('/workspace/levelup');T='/tmp/okc'
os.makedirs(T,exist_ok=True)
sets=[('art/okafor/turn_raw.png',('front','fq','side','bq','back')),('art/okafor/walkfront_raw.png',('wfa','wfb','wfq')),('art/okafor/walkback_raw.png',('wside','wbq','wback')),('art/okafor/wavetalk_raw.png',('wave','talk'))]
def sig(im):
    a=np.asarray(im.convert('RGBA').resize((40,120))).astype(float);return a[:50]*(a[:50,:,3:]/255.)
for src,names in sets:
    n,outs=cut(src,f'{T}/t',names=names);print(src,n)
    for k in names:
        im=Image.open(f'{T}/t_{k}.webp').convert('RGBA')
        old=Image.open(f'art/okafor/old/teacher_{k}.webp').convert('RGBA').crop(Image.open(f'art/okafor/old/teacher_{k}.webp').getchannel('A').getbbox())
        if k not in('front','back','wfa','wfb','wback','wave','talk'):
            d0=np.abs(sig(im)-sig(old)).mean();d1=np.abs(sig(ImageOps.mirror(im))-sig(old)).mean()
            if d1<d0:im=ImageOps.mirror(im)
            print(k,round(d0,1),round(d1,1))
        s=1000/im.height;im=im.resize((max(1,int(im.width*s)),1000),Image.LANCZOS)
        c=Image.new('RGBA',(700,1000),(0,0,0,0))
        if im.width>700:im=im.crop(((im.width-700)//2,0,(im.width-700)//2+700,1000))
        c.alpha_composite(im,((700-im.width)//2,0));c.save(f'tex/teacher_{k}.webp',quality=88)
