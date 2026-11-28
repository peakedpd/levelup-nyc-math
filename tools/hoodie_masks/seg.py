import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'));sys.path.insert(0,HERE)
import mesh,numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import median_filter
def srgb2lab(c):
    c=c/255.0;l=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    M=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]);xyz=l@M.T/np.array([.95047,1,1.08883])
    f=np.where(xyz>.008856,np.cbrt(xyz),7.787*xyz+16/116);return np.stack([116*f[:,1]-16,500*(f[:,0]-f[:,1]),200*(f[:,1]-f[:,2])],1)
def dist(a,ref):
    d=a-ref;return np.sqrt((0.45*d[:,0])**2+d[:,1]**2+d[:,2]**2)
from scipy.cluster.vq import kmeans2
def dset(lab,cens):
    return np.min(np.stack([dist(lab,c) for c in cens]),0)
def cl(X,k):
    X=X[::max(1,len(X)//1500)];k=min(k,len(X));c,_=kmeans2(X,k,minit='++',seed=3);return c
def segment(h,dbg=False,hood_up=False):
    P=h['P'];N=len(P);nm=h['names'];B=mesh.boneweights(h);col=mesh.vcol(h);lab=srgb2lab(col)
    idx=lambda *ks:[nm.index(k) for k in ks]
    spine=B[:,idx('Spine','Spine01','Spine02')].sum(1)
    arms=B[:,idx('LeftShoulder','RightShoulder','LeftArm','RightArm','LeftForeArm','RightForeArm')].sum(1)
    hips=B[:,nm.index('Hips')];hand=B[:,idx('LeftHand','RightHand')].sum(1)
    head=B[:,idx('neck','Head')].sum(1);leg=B[:,idx('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg')].sum(1)
    foot=B[:,idx('LeftFoot','RightFoot','LeftToeBase','RightToeBase')].sum(1)
    y=P[:,1]
    # references
    sl=B[:,idx('LeftArm','RightArm','LeftForeArm','RightForeArm')].sum(1)>.85
    ref_h=np.median(lab[sl],0)
    hd=hand>.8;ref_s=np.median(lab[hd],0)
    jl=(leg>.8)&(y<-.25)&(y>-.8);ref_j=np.median(lab[jl],0)
    dh=dset(lab,cl(lab[sl],4));ds=dset(lab,cl(lab[hd],3));dj=dset(lab,cl(lab[jl],4))
    score=np.zeros(N)
    core=(spine+arms)
    score+=core
    legu=B[:,idx('LeftUpLeg','RightUpLeg')].sum(1)
    score+=(hips+legu*(y>-.3))*((dh<dj)&(dh<ds))
    chin=np.percentile(y[(head>.8)&(dist(lab,ref_s)<dh)],5) if ((head>.8)&(ds<dh)).sum()>20 else .78
    dhr=None
    if not hood_up:
        hs_=(head>.8)&(y>chin+.12)
        if hs_.sum()>30: dhr=dset(lab,cl(lab[hs_],4))
    hcond=(dh<ds)&(dh<dj)&((y<chin+.07)|hood_up)
    if dhr is not None: hcond&=(dh<dhr)
    score+=head*hcond
    score=np.clip(score,0,1)
    m=score>.5
    # hair / headphones hanging over the hoodie: closer to the hero's hair colours than to the hoodie's (skipped when the hood covers the hair)
    if dhr is not None: m&=~((dhr<dh*.6)&(y>-.05))
    # wrist/hand/collar skin removal
    m&=~((ds<dh*.75)&((hand>.3)|(head>.2)|(arms>.5)|(spine>.5)))
    m&=~(hand>.6)&~(foot>.3)
    # kNN vote clean (3D)
    tr=cKDTree(P);_,nn=tr.query(P,k=14);v=m[nn].mean(1)
    m2=v>.5
    return dict(m=m2,score=v,ref=(ref_h,ref_s,ref_j),chin=chin,col=col)
if __name__=='__main__':
    ims=[]
    for i in range(12):
        h=mesh.hero(i);s=segment(h);m=s['m']
        col=s['col'].copy();ov=np.where(m[:,None],np.array([255,0,255.]),col*0.6+60)
        a=mesh.render(h,ov,'front',S=200);b=mesh.render(h,ov,'back',S=200)
        W=mesh.Image.new('RGB',(400,400));W.paste(a,(0,0));W.paste(b,(200,0));ims.append(W)
        print(i,m.sum(),'/',len(m),'chin',round(s['chin'],2))
    S=mesh.Image.new('RGB',(400*6,400*2))
    for i,w in enumerate(ims):S.paste(w,((i%6)*400,(i//6)*400))
    S.save('seg_all.png')
