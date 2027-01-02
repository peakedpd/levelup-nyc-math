"use strict";
/* =====================================================================
   LevelUp hold3d.js: things you pick up are really in your hand (loaded after world2.js).
   HOLD.hand(mesh,kind) is called every frame by whatever owns the item (litter, toys, shirts, fruit, Ms. Okafor's desk...).
   The hero's right arm bends with two-bone IK on top of the walk/idle animation, the palm turns up, and the item rides on the
   RightHand bone, turned the way the player faces. Picking up reaches down to the item first; letting go puts size and rotation back.
   kinds: "palm" (rests on the open palm) · "hang" (hangs from the fist: a shirt on a hanger, a litter bag) · "bat" (both hands)
   ===================================================================== */
(function(){
const V=()=>new T.Vector3(),UP=new T.Vector3(0,1,0),now=()=>performance.now();
const a=V(),b=V(),c=V(),e=V(),t=V(),d1=V(),d2=V(),qd=new T.Quaternion(),qp=new T.Quaternion(),qi=new T.Quaternion(),box3=new T.Box3();
/* bones, looked up once per model */
function bones(H){if(H._hold&&H._hold.g===H.g)return H._hold;const o={g:H.g};H.g.traverse(x=>{if(x.isBone)o[x.name]=o[x.name]||x});return H._hold=o}
const wp=(o,v)=>{const m=o.matrixWorld.elements;return v.set(m[12],m[13],m[14])};
/* rotate a bone by a world-space rotation */
function worldRot(bone,q){bone.parent.getWorldQuaternion(qp);qi.copy(qp).invert();bone.quaternion.premultiply(qp).premultiply(q).premultiply(qi);bone.updateWorldMatrix(false,true)}
function reach(A,F,Hn,target,pole,w){
  wp(A,a);wp(F,b);wp(Hn,c);const l1=a.distanceTo(b),l2=b.distanceTo(c);d1.copy(target).sub(a);let d=d1.length();const mx=(l1+l2)*.985;d=Math.max(Math.abs(l1-l2)+.02,Math.min(mx,d));d1.normalize();
  t.copy(a).addScaledVector(d1,d);const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));d2.copy(pole).addScaledVector(d1,-pole.dot(d1)).normalize();e.copy(a).addScaledVector(d1,x).addScaledVector(d2,h);
  qd.setFromUnitVectors(b.clone().sub(a).normalize(),e.clone().sub(a).normalize());if(w<1)qd.slerp(new T.Quaternion(),1-w);worldRot(A,qd);
  wp(F,b);wp(Hn,c);const goal=w<1?c.clone().lerp(t,w):t;qd.setFromUnitVectors(c.clone().sub(b).normalize(),goal.clone().sub(b).normalize());worldRot(F,qd)}
/* ---- which item, and how it started ---- */
let cur=null,prev=null,arm=0;
const SIZE={"toy block":.62,"toy ball":.6,"snack wrapper":1,"soda can":1,"litter bag":1,basketball:1,shirt:.72,apple:.9,"grade book":.7,stapler:.62,mug:.85,fruit:.8,prize:.8};
function place(m,pos,q,s){const P0=m.parent;P0.updateWorldMatrix(true,false);const M4=new T.Matrix4().compose(pos,q,new T.Vector3(s,s,s)).premultiply(new T.Matrix4().copy(P0.matrixWorld).invert());M4.decompose(m.position,m.quaternion,m.scale);m.updateMatrixWorld(true)}
function hand(m,kind="palm",name=""){
  const H=ACT.hero;if(!m||!m.parent)return;
  if(!cur||cur.m!==m){if(cur)let_go(cur);m.updateWorldMatrix(true,false);box3.setFromObject(m);const size=box3.getSize(V());
    cur={m,kind,name,q0:m.quaternion.clone(),s0:m.scale.clone(),from:m.getWorldPosition(V()),t0:now(),
      s:SIZE[name]||Math.min(1,.26/Math.max(.05,Math.min(size.x,size.z)))};
    /* how far the lowest and highest points are from the mesh's own centre, upright, at held size */
    const q=m.quaternion.clone(),p=m.position.clone(),sc=m.scale.clone();m.quaternion.identity();m.scale.copy(sc).multiplyScalar(cur.s);m.updateWorldMatrix(true,true);box3.setFromObject(m);const y=m.getWorldPosition(V()).y;cur.lo=y-box3.min.y;cur.hi=box3.max.y-y;m.quaternion.copy(q);m.scale.copy(sc);m.position.copy(p);m.updateWorldMatrix(true,true)}
  cur.seen=true;const k=Math.min(1,(now()-cur.t0)/420),fw=V(),rt=V();
  const yaw=H?H.yaw:P.yaw;fw.set(Math.sin(yaw),0,Math.cos(yaw));rt.set(-Math.cos(yaw),0,Math.sin(yaw));const face=new T.Quaternion().setFromAxisAngle(UP,yaw);const s=cur.s*cur.s0.x;
  /* no body to hold it (first person, or the model is still loading): show it low on the right of the view */
  if(!H||!H.g.visible||!bones(H).RightHand){const cy=camYaw+Math.PI,f=new T.Vector3(Math.sin(cy),0,Math.cos(cy)),r=new T.Vector3(-Math.cos(cy),0,Math.sin(cy));
    place(m,new T.Vector3(P.x,P.fy+1.38,P.z).addScaledVector(f,.62).addScaledVector(r,.3),new T.Quaternion().setFromAxisAngle(UP,cy),s);return}
  const B=bones(H);H.g.position.set(P.x,P.fy,P.z);H.g.updateWorldMatrix(true,true);wp(B.RightArm,a);wp(B.RightForeArm,b);wp(B.RightHand,c);const L=a.distanceTo(b)+b.distanceTo(c),sh=a.clone();
  /* rest pose: forearm forward at belly height. hang: arm a little lower. First 0.42 s: reach to the item, then bring it up */
  const goal=sh.clone().addScaledVector(fw,L*(kind==="hang"?.5:.62)).addScaledVector(UP,-L*(kind==="hang"?.66:.5)).addScaledVector(rt,L*.06);
  if(k<1){const near=cur.from.clone();const g2=sh.clone().add(near.sub(sh).setLength(L*.97));const u=k<.45?k/.45:1-(k-.45)/.55;goal.lerp(g2,u*u*(3-2*u))}
  const pole=UP.clone().multiplyScalar(-1).addScaledVector(fw,-.55).addScaledVector(rt,.35);reach(B.RightArm,B.RightForeArm,B.RightHand,goal,pole,1);
  wp(B.RightForeArm,b);wp(B.RightHand,c);const dir=c.clone().sub(b).normalize();
  if(kind==="palm"){/* turn the palm up: half at the forearm, half at the wrist, then level the hand */
    qd.setFromAxisAngle(dir,-Math.PI/4);worldRot(B.RightForeArm,qd);worldRot(B.RightHand,qd)}
  wp(B.RightHand,c);const fl=b.distanceTo(c);
  const at=c.clone().addScaledVector(dir,fl*(kind==="hang"?.3:.5));
  if(kind==="hang")at.y-=cur.hi+fl*.02;else at.y+=cur.lo+fl*.07;
  if(k<.45)at.copy(cur.from);else if(k<1){const u=(k-.45)/.55;at.lerpVectors(cur.from,at.clone(),Math.min(1,u*1.6))}
  const ss=s+(cur.s0.x-s)*Math.max(0,1-k*1.4);place(m,at,k<.45?cur.q0:face,ss)}
function let_go(o){o.m.quaternion.copy(o.q0);o.m.scale.copy(o.s0)}
/* where something lands when you set it down: on the ground just in front of you, not under your feet */
function front(d=.55){const y=ACT.hero?ACT.hero.yaw:P.yaw,x=P.x+Math.sin(y)*d,z=P.z+Math.cos(y)*d;return blocked(x,z,P.fy)?{x:P.x,z:P.z}:{x,z}}
/* toss a copy of an item from the hand in an arc (into a trash can, the toy box) */
const FLY=[];
function toss(m,x,y,z){const g=m.clone();m.updateWorldMatrix(true,false);S.add(g);m.matrixWorld.decompose(g.position,g.quaternion,g.scale);FLY.push({g,f:g.position.clone(),to:new T.Vector3(x,y,z),t:now()})}
/* two hands on a bat: the handle (-Y end of the mesh) sits in the fists and the barrel points up and back; s = swing 0..1 */
function bat(m,s){const H=ACT.hero;if(!H||!bones(H).RightHand)return false;const B=bones(H);H.g.updateWorldMatrix(true,true);const yaw=H.yaw,fw=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)),rt=new T.Vector3(-Math.cos(yaw),0,Math.sin(yaw));
  wp(B.RightArm,a);wp(B.LeftArm,b);const mid=a.clone().add(b).multiplyScalar(.5);wp(B.RightForeArm,c);const L=a.distanceTo(c)*2;
  const ang=-.55+s*2,g0=mid.clone().addScaledVector(fw,L*(.52+.12*Math.sin(s*Math.PI))).addScaledVector(rt,L*(.3-.5*s)).addScaledVector(UP,-L*(.16+.1*s));
  const ax=UP.clone().multiplyScalar(1-s*.92).addScaledVector(rt,Math.cos(ang)*(.25+.6*s)*(1-s*1.1)).addScaledVector(fw,.06+s*.95).normalize();
  const pole=UP.clone().multiplyScalar(-1);reach(B.RightArm,B.RightForeArm,B.RightHand,g0.clone().addScaledVector(ax,L*.1).addScaledVector(fw,-L*.1),pole.clone().addScaledVector(rt,.6),1);reach(B.LeftArm,B.LeftForeArm,B.LeftHand,g0.clone().addScaledVector(ax,-L*.06).addScaledVector(fw,-L*.1),pole.clone().addScaledVector(rt,-.6),1);
  wp(B.RightHand,c);wp(B.RightForeArm,b);const g1=c.clone().add(c.clone().sub(b).multiplyScalar(.3));m.position.copy(g1).addScaledVector(ax,.4);m.quaternion.setFromUnitVectors(UP,ax);return true}
/* palm position, for things thrown from the hand */
function palm(){const H=ACT.hero;if(!H||!H.g.visible||!bones(H).RightHand)return new T.Vector3(P.x,P.fy+1.3,P.z);const B=bones(H);H.g.updateWorldMatrix(true,true);return wp(B.RightHand,V())}
const _ug=updateGame;updateGame=function(dt,t0){/* owners may run inside or after this wrapper, so an item is released when a whole frame went by without anyone holding it */
  if(cur){if(!cur.seen){let_go(cur);cur=null}else cur.seen=false}_ug(dt,t0);
  for(let i=FLY.length-1;i>=0;i--){const f=FLY[i],u=Math.min(1,(now()-f.t)/480);f.g.position.lerpVectors(f.f,f.to,u);f.g.position.y+=Math.sin(u*Math.PI)*.45;f.g.rotation.x+=dt*5;if(u>=1){S.remove(f.g);FLY.splice(i,1)}}};
/* call when the player puts the item down: its own size and rotation come back at once */
function release(){if(cur){let_go(cur);cur=null}}
window.HOLD={hand,release,front,toss,bat,palm,cur:()=>cur,bones};
})();
