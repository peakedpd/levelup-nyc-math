import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'));sys.path.insert(0,HERE)
import glb,numpy as np
from PIL import Image,ImageDraw
def hero(i):
    j,b=glb.load(os.path.join(ROOT,f'models/characters/hero{i:02d}.glb'))
    p=j['meshes'][0]['primitives'][0];A=p['attributes']
    P=glb.acc(j,b,A['POSITION']).astype(np.float64)/32767.0
    U=glb.acc(j,b,A['TEXCOORD_0']).astype(np.float64)/65535.0
    F=glb.acc(j,b,p['indices']).reshape(-1,3).astype(np.int64)
    J=glb.acc(j,b,A['JOINTS_0']).astype(np.int64)
    Wt=glb.acc(j,b,A['WEIGHTS_0']).astype(np.float64)
    ac=j['accessors'][A['WEIGHTS_0']]
    if ac.get('normalized'): Wt=Wt/ (65535.0 if ac['componentType']==5123 else 255.0)
    k=[n for n,im in enumerate(j['images']) if 'baseColor' in im.get('name','')][0]
    T=np.asarray(glb.tex(j,b,k).convert('RGB'))
    names=[j['nodes'][n]['name'] for n in j['skins'][0]['joints']]
    return dict(P=P,U=U,F=F,J=J,W=Wt,T=T,names=names)
def vcol(h):
    T=h['T'];H,W=T.shape[:2];U=h['U']
    x=np.clip((U[:,0]*(W-1)).round().astype(int),0,W-1);y=np.clip((U[:,1]*(H-1)).round().astype(int),0,H-1)
    return T[y,x].astype(np.float64)
def boneweights(h):
    n=len(h['names']);B=np.zeros((len(h['P']),n))
    for k in range(4): np.add.at(B,(np.arange(len(B)),h['J'][:,k]),h['W'][:,k])
    return B
def render(h,col,view='front',S=500,aspect=1.0):
    P=h['P'];F=h['F']
    if view=='front': X=P[:,0];Z=P[:,2]
    elif view=='back': X=-P[:,0];Z=-P[:,2]
    else: X=P[:,2];Z=-P[:,0]
    Y=P[:,1]
    # orientation: determine front is +z? assume
    sx=lambda x:(x*0.5+1.0)*S*0.5*1.0; 
    W=S;Hh=S*2
    im=Image.new('RGB',(W,Hh),(235,235,235));d=ImageDraw.Draw(im)
    zc=Z[F].mean(1);order=np.argsort(zc)
    px=(X*S*0.5+S/2);py=(1-Y)*Hh/2
    for t in order:
        f=F[t];c=tuple(int(v) for v in col[f].mean(0))
        d.polygon([(px[a],py[a]) for a in f],fill=c)
    return im
