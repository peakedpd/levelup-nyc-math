import sys,json,os;HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'));sys.path.insert(0,HERE)
import mesh,seg,numpy as np
from PIL import Image,ImageDraw
OUT=os.path.join(ROOT,'img/hero_masks');os.makedirs(OUT,exist_ok=True)
def lin(c):
    c=c/255.0;return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
refs={}
for i in range(12):
    h=mesh.hero(i);s=seg.segment(h,hood_up=(i==5));v=s['score'];F=h['F'];U=h['U'];T=h['T'];H,W=T.shape[:2]
    tri_on=v[F].mean(1)>.5
    # label every texel covered by a triangle (1 = hoodie, 2 = other), then flood the unused padding between UV islands with the nearest
    # island's label so mipmaps/bilinear never blend hoodie texels with empty (black) gaps
    img=Image.new('L',(W,H),0);d=ImageDraw.Draw(img)
    pts=lambda f:[(U[a,0]*W,U[a,1]*H) for a in f]
    for t in np.where(~tri_on)[0]: d.polygon(pts(F[t]),fill=2,outline=2)
    for t in np.where(tri_on)[0]: d.polygon(pts(F[t]),fill=1)
    lab=np.asarray(img).copy()
    from scipy.ndimage import distance_transform_edt
    _,(iy,ix)=distance_transform_edt(lab==0,return_indices=True)
    lab=lab[iy,ix]
    img=Image.fromarray(((lab==1)*255).astype(np.uint8),'L')
    img.save(f'{OUT}/hero{i:02d}.webp','WEBP',lossless=True,method=6)
    m=np.asarray(img)>127
    B=mesh.boneweights(h);nm=h['names'];sl=B[:,[nm.index(k) for k in ('LeftArm','RightArm','LeftForeArm','RightForeArm')]].sum(1)>.85
    lum=(lin(mesh.vcol(h)[sl])@np.array([.2126,.7152,.0722]))
    refs[i]=dict(refL=float(np.median(lum)),mean=float(lum.mean()),px=int(m.sum()))
    print(i,refs[i],os.path.getsize(f'{OUT}/hero{i:02d}.webp'))
json.dump(refs,open(os.path.join(HERE,'refs.json'),'w'))
