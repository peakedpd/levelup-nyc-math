"use strict";
/* =====================================================================
   LevelUp acting (acting3d.js, loaded last in street3d.html).
   The Meshy characters are single-texture rigs with no face bones, so faces are acted by re-painting the face part of
   the texture at run time:
     - a front view of the face is rebuilt from the texture (projecting the face triangles onto a flat "face image"),
     - variants are painted on that flat image (mouth half-open / open for talking, an upset face: frown + lowered brows),
     - each variant is baked back into a copy of the texture, and the copies are swapped while the character speaks or reacts.
   Bodies get small additive bone moves on top of the clips (a speaking nod, an upset head-shake with hands on hips).
   Public: ACTING.speak(key, ms), ACTING.mood(key, "upset"|"", ms), ACTING.face(actor) (debug), ACTING.FACES (per-character tuning).
   ===================================================================== */
(function(){
const V3=T.Vector3,N=176;
/* face-image coords are in "head units" (distance Head bone -> head_end bone): x in [-.6,.6], y in [-.2,1.0] above the Head bone */
const X0=-.6,X1=.6,Y0=-.2,Y1=1.0;
const fx2px=x=>(x-X0)/(X1-X0)*N,fy2px=y=>(Y1-y)/(Y1-Y0)*N;
/* per-character face tuning (head units): m = mouth centre [x,y], mw = mouth width, b = brow centres y and half-spacing x */
const DEF={m:[0,.2],mw:.2,by:.52,bx:.15,bw:.2};
const FACES={hero00:{m:[-0.006,0.056],mw:0.288,by:0.442,bx:0.198,bc:-0.006,bw:0.287},
 hero01:{m:[-0.012,0.064],mw:0.252,by:0.460,bx:0.195,bc:-0.021,bw:0.283},
 hero02:{m:[-0.012,0.056],mw:0.288,by:0.453,bx:0.207,bc:-0.021,bw:0.300},
 hero03:{m:[0.000,0.028],mw:0.216,by:0.406,bx:0.162,bc:0.012,bw:0.235},
 hero04:{m:[-0.017,0.064],mw:0.252,by:0.442,bx:0.185,bc:-0.011,bw:0.269},
 hero05:{m:[0.006,0.136],mw:0.288,by:0.532,bx:0.192,bc:0.000,bw:0.278},
 hero06:{m:[-0.006,0.100],mw:0.270,by:0.472,bx:0.180,bc:-0.006,bw:0.261},
 hero07:{m:[0.072,0.040],mw:0.288,by:0.508,bx:0.204,bc:0.084,bw:0.296},
 hero08:{m:[0.006,0.056],mw:0.252,by:0.382,bx:0.153,bc:0.015,bw:0.222},
 hero09:{m:[0.019,0.140],mw:0.252,by:0.536,bx:0.169,bc:0.031,bw:0.244},
 hero10:{m:[0.012,0.070],mw:0.396,by:0.668,bx:0.237,bc:0.003,bw:0.344},
 hero11:{m:[0.042,0.112],mw:0.288,by:0.508,bx:0.198,bc:0.042,bw:0.287},
 theo:{m:[-0.024,0.106],mw:0.360,by:0.484,bx:0.198,bc:-0.024,bw:0.287},
 marcia:{m:[-0.012,0.142],mw:0.216,by:0.520,bx:0.152,bc:-0.008,bw:0.221},
 okafor:{m:[0.000,0.118],mw:0.306,by:0.520,bx:0.180,bc:0.006,bw:0.261},
 worker:{m:[-0.006,0.148],mw:0.180,by:0.466,bx:0.132,bc:-0.012,bw:0.191},
 sal:{m:[-0.017,0.142],mw:0.216,by:0.700,bx:0.188,bc:-0.044,bw:0.273},
 brock:{m:[-0.006,0.088],mw:0.252,by:0.520,bx:0.198,bc:-0.012,bw:0.287}};
function bonesOf(a){if(a.bn)return a.bn;const bn={};a.g.traverse(o=>{if(o.isBone||/^head/i.test(o.name))bn[o.name]=o});return a.bn=bn}
function skinOf(a){let m=null;a.g.traverse(o=>{if(!m&&o.isSkinnedMesh&&o.material&&o.material.map)m=o});return m}
/* ---------- build the face kit for an actor (once, ~30-80 ms) ---------- */
function faceKit(a,key){if(a.faceKit!==undefined)return a.faceKit;a.faceKit=null;try{
  const mesh=skinOf(a),bn=bonesOf(a);if(!mesh||!bn.Head||!bn.head_end)return null;const img=mesh.material.map.image;if(!img||!img.width)return null;
  /* bind pose for measuring, then put every bone back exactly as it was */
  const bones=mesh.skeleton.bones,save=bones.map(b=>[b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
  const wrap=a.g,wr=wrap.rotation.y,wp=wrap.position.clone();wrap.rotation.y=0;wrap.position.set(0,0,0);mesh.skeleton.pose();wrap.updateMatrixWorld(true);
  const hp=bn.Head.getWorldPosition(new V3()),he=bn.head_end.getWorldPosition(new V3()),hips=bn.Hips?bn.Hips.getWorldPosition(new V3()):null,s0=he.distanceTo(hp),sh=hips?hips.distanceTo(hp):0,s=sh&&s0<sh*.25?sh*.55:s0||.29;/* a few rigs have head_end on top of Head: fall back to a share of the torso */
  const g=mesh.geometry,pos=g.attributes.position,uv=g.attributes.uv,idx=g.index,n=pos.count,P=new Float32Array(n*3),v=new V3(),inHead=new Uint8Array(n);
  /* skin only the vertices weighted to the head/neck */
  const si=g.attributes.skinIndex,sw=g.attributes.skinWeight,headIdx=new Set();bones.forEach((b,i)=>{if(/^(head|neck)/i.test(b.name))headIdx.add(i)});
  for(let i=0;i<n;i++){let wsum=0;if(headIdx.has(si.getX(i)))wsum+=sw.getX(i);if(headIdx.has(si.getY(i)))wsum+=sw.getY(i);if(headIdx.has(si.getZ(i)))wsum+=sw.getZ(i);if(headIdx.has(si.getW(i)))wsum+=sw.getW(i);if(wsum<.5)continue;
    mesh.getVertexPosition(i,v);v.applyMatrix4(mesh.matrixWorld);const x=(v.x-hp.x)/s,y=(v.y-hp.y)/s,z=(v.z-hp.z)/s;P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;if(x>X0&&x<X1&&y>Y0&&y<Y1&&z>.12)inHead[i]=1}
  bones.forEach((b,i)=>{b.position.copy(save[i][0]);b.quaternion.copy(save[i][1]);b.scale.copy(save[i][2])});wrap.rotation.y=wr;wrap.position.copy(wp);wrap.updateMatrixWorld(true);
  const W=img.width,H=img.height,cv=document.createElement("canvas");cv.width=W;cv.height=H;const cx=cv.getContext("2d",{willReadFrequently:true});cx.drawImage(img,0,0);const base=cx.getImageData(0,0,W,H);
  /* texel list: for every front-facing face triangle, the texels it covers and where they sit on the flat face image */
  const TI=[],FX=[],FY=[],seen=new Uint8Array(W*H),tc=idx?idx.count:n;const ix=i=>idx?idx.getX(i):i;
  for(let t=0;t<tc;t+=3){const i0=ix(t),i1=ix(t+1),i2=ix(t+2);if(!inHead[i0]||!inHead[i1]||!inHead[i2])continue;
    const ax=P[i0*3],ay=P[i0*3+1],az=P[i0*3+2],bx=P[i1*3],by=P[i1*3+1],bz=P[i1*3+2],qx=P[i2*3],qy=P[i2*3+1],qz=P[i2*3+2];
    const nz=(bx-ax)*(qy-ay)-(by-ay)*(qx-ax),nx=(by-ay)*(qz-az)-(bz-az)*(qy-ay),ny=(bz-az)*(qx-ax)-(bx-ax)*(qz-az),nl=Math.hypot(nx,ny,nz)||1;if(nz/nl<.25)continue;
    const u0=uv.getX(i0)*W,v0=uv.getY(i0)*H,u1=uv.getX(i1)*W,v1=uv.getY(i1)*H,u2=uv.getX(i2)*W,v2=uv.getY(i2)*H,den=(v1-v2)*(u0-u2)+(u2-u1)*(v0-v2);if(Math.abs(den)<1e-9)continue;
    const xa=Math.max(0,Math.floor(Math.min(u0,u1,u2)-1)),xb=Math.min(W-1,Math.ceil(Math.max(u0,u1,u2)+1)),ya=Math.max(0,Math.floor(Math.min(v0,v1,v2)-1)),yb=Math.min(H-1,Math.ceil(Math.max(v0,v1,v2)+1));
    for(let py=ya;py<=yb;py++)for(let px=xa;px<=xb;px++){const cxp=px+.5,cyp=py+.5;let w0=((v1-v2)*(cxp-u2)+(u2-u1)*(cyp-v2))/den,w1=((v2-v0)*(cxp-u2)+(u0-u2)*(cyp-v2))/den,w2=1-w0-w1;
      const e=-.9/Math.sqrt(Math.abs(den));/* about one texel of bleed so seams are covered */ if(w0<e||w1<e||w2<e)continue;const k=py*W+px;if(seen[k])continue;seen[k]=1;
      TI.push(k);FX.push(fx2px(w0*ax+w1*bx+w2*qx));FY.push(fy2px(w0*ay+w1*by+w2*qy))}}
  if(TI.length<200)return null;
  /* flat face image: splat the texels, then fill holes from neighbours */
  const F=new Float32Array(N*N*4),C=new Float32Array(N*N);for(let j=0;j<TI.length;j++){const x=Math.round(FX[j]-.5),y=Math.round(FY[j]-.5);if(x<0||y<0||x>=N||y>=N)continue;const o=(y*N+x),k=TI[j]*4;F[o*4]+=base.data[k];F[o*4+1]+=base.data[k+1];F[o*4+2]+=base.data[k+2];C[o]++}
  const fc=document.createElement("canvas");fc.width=fc.height=N;const fg=fc.getContext("2d",{willReadFrequently:true}),fd=fg.createImageData(N,N);
  for(let o=0;o<N*N;o++)if(C[o]){fd.data[o*4]=F[o*4]/C[o];fd.data[o*4+1]=F[o*4+1]/C[o];fd.data[o*4+2]=F[o*4+2]/C[o];fd.data[o*4+3]=255}
  for(let pass=0;pass<6;pass++){const d=fd.data,cp=new Uint8ClampedArray(d);let holes=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;if(cp[o+3])continue;let r=0,gg=0,b=0,c=0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=N||yy>=N)continue;const q=(yy*N+xx)*4;if(cp[q+3]){r+=cp[q];gg+=cp[q+1];b+=cp[q+2];c++}}
      if(c>=2){d[o]=r/c;d[o+1]=gg/c;d[o+2]=b/c;d[o+3]=255}else holes++}if(!holes)break}
  fg.putImageData(fd,0,0);
  const cfg=Object.assign({},DEF,FACES[key]||{});
  return a.faceKit={mesh,base,W,H,TI,FX,FY,fc,cfg,key,tex:{"":mesh.material.map},cur:""}}catch(e){a.faceErr=String(e);return null}}
/* ---------- painting on the flat face image ---------- */
function feather(g,x,y,rx,ry,draw){/* draw() paints onto a scratch canvas, which is then composited through a soft ellipse */
  const c=document.createElement("canvas");c.width=c.height=N;const q=c.getContext("2d");draw(q);q.globalCompositeOperation="destination-in";const gr=q.createRadialGradient(x,y,0,x,y,1);
  q.save();q.translate(x,y);q.scale(rx,ry);q.translate(-x,-y);const rg=q.createRadialGradient(x,y,0,x,y,1);rg.addColorStop(0,"rgba(0,0,0,1)");rg.addColorStop(.72,"rgba(0,0,0,1)");rg.addColorStop(1,"rgba(0,0,0,0)");q.fillStyle=rg;q.fillRect(x-1.2,y-1.2,2.4,2.4);q.restore();g.drawImage(c,0,0)}
function avgColor(g,x,y,r){const d=g.getImageData(Math.round(x-r),Math.round(y-r),Math.max(1,r*2|0),Math.max(1,r*2|0)).data;let R=0,G=0,B=0,c=0;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;R+=d[i];G+=d[i+1];B+=d[i+2];c++}c=c||1;return [R/c,G/c,B/c]}
const rgb=(c,k=1)=>`rgb(${c[0]*k|0},${c[1]*k|0},${c[2]*k|0})`;
const PAINT={
  /* talking: a dark mouth opening with a hint of teeth and tongue, sized by how open (0..1) */
  talk(g,cfg,open,dy){const mx=fx2px(cfg.m[0]),my=fy2px(cfg.m[1])+(dy||0),u=N/(X1-X0),w=cfg.mw*u*(.3+.07*open),h=cfg.mw*u*(.07+.13*open);
    /* warm, not-too-dark interior (a near-black patch picks up the sky light and reads grey-blue in the 3D shot) */
    g.save();g.beginPath();g.ellipse(mx,my+h*.3,w,h,0,0,Math.PI*2);g.fillStyle="#5b1a17";g.shadowColor="rgba(70,20,16,.5)";g.shadowBlur=1.6;g.fill();g.shadowBlur=0;g.clip();
    if(open>.5){g.fillStyle="#e4d3c5";g.beginPath();g.ellipse(mx,my+h*.3-h*.62,w*.55,h*.2,0,0,Math.PI*2);g.fill()}/* upper teeth */
    g.beginPath();g.ellipse(mx,my+h*1.12,w*.6,h*.55,0,0,Math.PI*2);g.fillStyle="#b8504f";g.fill();g.restore()},
  /* upset: the smile is flipped into a frown and both brows tilt down toward the nose and sit lower */
  upset(g,cfg,src){const u=N/(X1-X0),mx=fx2px(cfg.m[0]),my=fy2px(cfg.m[1]),mw=cfg.mw*u,K=cfg.up||{};
    /* mouth: only the lips are flipped (smile -> frown) inside a small soft ellipse */
    feather(g,mx,my,mw*(K.mrx||.62),mw*(K.mry||.36),q=>{q.save();q.translate(mx,my);q.scale(1,-1);q.translate(-mx,-my);q.drawImage(src,0,0);q.restore()});
    [-1,1].forEach(sd=>{const bx=fx2px((cfg.bc===undefined?cfg.m[0]:cfg.bc)+sd*cfg.bx),by=fy2px(cfg.by),bw=cfg.bw*u,rot=-sd*(K.rot||.36),dy=bw*(K.dy||.07);
      /* brows: forehead skin over the old brow, then the same brow turned so its inner end points down at the nose */
      const skin=avgColor(src.getContext("2d",{willReadFrequently:true}),bx,by-bw*.42,2.5);
      feather(g,bx,by,bw*.66,bw*.2,q=>{q.fillStyle=rgb(skin);q.fillRect(0,0,N,N)});
      const c=document.createElement("canvas");c.width=c.height=N;const q=c.getContext("2d");q.drawImage(src,0,0);q.globalCompositeOperation="destination-in";
      q.save();q.translate(bx,by);q.scale(bw*.64,bw*.19);const rg=q.createRadialGradient(0,0,0,0,0,1);rg.addColorStop(0,"rgba(0,0,0,1)");rg.addColorStop(.7,"rgba(0,0,0,1)");rg.addColorStop(1,"rgba(0,0,0,0)");q.fillStyle=rg;q.fillRect(-1.2,-1.2,2.4,2.4);q.restore();
      g.save();g.translate(bx,by+dy);g.rotate(rot);g.translate(-bx,-by);g.drawImage(c,0,0);g.restore()})}
};
/* bake a painted face image back into a copy of the texture */
function variant(kit,name,paint){if(kit.tex[name])return kit.tex[name];const fc2=document.createElement("canvas");fc2.width=fc2.height=N;const g=fc2.getContext("2d",{willReadFrequently:true});g.drawImage(kit.fc,0,0);paint(g,kit.cfg,kit.fc);
  const A=kit.fc.getContext("2d",{willReadFrequently:true}).getImageData(0,0,N,N).data,B=g.getImageData(0,0,N,N).data;
  const out=new ImageData(new Uint8ClampedArray(kit.base.data),kit.W,kit.H),d=out.data;let changed=0;
  for(let j=0;j<kit.TI.length;j++){const x=Math.min(N-1,Math.max(0,Math.round(kit.FX[j]-.5))),y=Math.min(N-1,Math.max(0,Math.round(kit.FY[j]-.5))),o=(y*N+x)*4;
    const dr=B[o]-A[o],dg=B[o+1]-A[o+1],db=B[o+2]-A[o+2];if(!dr&&!dg&&!db)continue;const k=kit.TI[j]*4;d[k]=d[k]+dr;d[k+1]=d[k+1]+dg;d[k+2]=d[k+2]+db;changed++}
  const cv=document.createElement("canvas");cv.width=kit.W;cv.height=kit.H;cv.getContext("2d").putImageData(out,0,0);const t=kit.tex[""].clone();t.image=cv;t.needsUpdate=true;t.userData={face:name,changed};return kit.tex[name]=t}
function setFace(a,key,name){const kit=faceKit(a,key);if(!kit||kit.cur===name)return;let t=kit.tex[name];
  if(!t){if(name==="upset")t=variant(kit,name,(g,c,src)=>PAINT.upset(g,c,src));else if(name==="talk1")t=variant(kit,name,(g,c)=>PAINT.talk(g,c,.25));else if(name==="talk2")t=variant(kit,name,(g,c)=>PAINT.talk(g,c,1));
    else if(name==="upset_talk")t=variant(kit,name,(g,c,src)=>{PAINT.upset(g,c,src);PAINT.talk(g,c,.45,1)})}
  if(!t)return;kit.mesh.material.map=t;kit.cur=name}
/* ---------- who is speaking / reacting ---------- */
const ST={};const st=k=>ST[k]||(ST[k]={speak:0,mood:"",moodT:0});
const KEYS=["hero","theo","marcia","okafor","okafor_st","worker","sal","brock"];
const faceKey=k=>k==="hero"?(window.CHARS3D&&CHARS3D.FILES[CHARS3D.idx|0])||"hero00":k==="okafor_st"?"okafor":k;
function speak(key,ms){st(key).speak=performance.now()+(ms||2500)}
function mood(key,m,ms){const s=st(key);s.mood=m||"";s.moodT=m?performance.now()+(ms||3000):0}
/* scene dialog (cine3d): the character whose line is on screen is speaking while the line is fresh */
function cineSpeaker(now){const C=window.CINEMA,c=C&&C.cur;if(!c||!c.text)return null;const who=c.who==="hero"?"hero":c.npc==="okafor_street"?"okafor_st":c.npc;
  const dur=Math.max(1500,c.text.length*65),el=now-(c.lt0||now);return el<dur&&!(c.vdone&&el>600)?who:null}
/* syllable-like mouth rhythm: 0 closed, 1 half, 2 open */
function mouthAt(t,seed){const a=Math.sin(t*.021+seed)+Math.sin(t*.0337+seed*2.1)*.7+Math.sin(t*.0093+seed*.7)*.5;return a>.75?2:a>-.15?1:0}
/* ---------- additive bone acting (applied after the mixers; restored if the mixer did not rewrite the bone) ---------- */
const TW=new Map();
function tweak(b,fn){if(!b)return;const r=TW.get(b);if(r&&b.quaternion.equals(r.qa))b.quaternion.copy(r.q);const q=b.quaternion.clone();fn(b);TW.set(b,{q,qa:b.quaternion.clone()})}
function release(b){const r=TW.get(b);if(!r)return;if(b.quaternion.equals(r.qa))b.quaternion.copy(r.q);TW.delete(b)}
const ARM=["LeftArm","RightArm","LeftForeArm","RightForeArm","Head","Spine02","Spine01","Spine","neck"];
const _ug=updateGame;updateGame=function(dt,now){_ug(dt,now);try{act(dt,now)}catch(e){if(!ACTING.err){ACTING.err=String(e&&e.stack||e);console.error(e)}}};
function act(dt,now){const cs=cineSpeaker(now);
  for(const key of KEYS){const a=ACT[key];if(!a||!a.clips||!a.g.visible)continue;const s=st(key),bn=bonesOf(a);
    const talking=cs===key||s.speak>now;if(s.moodT&&now>s.moodT){s.mood="";s.moodT=0}
    const up=s.mood==="upset";s.uw=T.MathUtils.clamp((s.uw||0)+(up?dt*4:-dt*4),0,1);const uw=s.uw*s.uw*(3-2*s.uw);
    /* face */
    const m=talking?mouthAt(now,key.length*1.7):0;const fo=ACTING.force&&ACTING.force[key];setFace(a,faceKey(key),fo!==undefined?fo:up?(m?"upset_talk":"upset"):m===2?"talk2":m===1?"talk1":"");
    /* body */
    if(!talking&&!uw){if(s.posed){ARM.forEach(n=>release(bn[n]));s.posed=false}continue}s.posed=true;const t=now/1000;
    tweak(bn.Head,b=>{if(talking){b.rotateX(Math.sin(t*9.5)*.035+Math.sin(t*15)*.015);b.rotateZ(Math.sin(t*3.1)*.02)}if(uw){b.rotateX(.14*uw);b.rotateY(Math.sin(t*6.2)*.2*uw*Math.max(0,1-((now-(s.moodT-(s.moodMs||3000)))/1700)))}});
    if(uw){tweak(bn.Spine02,b=>b.rotateX(.07*uw));
      const P0=ACTING.POSE;tweak(bn.LeftArm,b=>{b.rotateX(P0.ua[0]*uw);b.rotateY(P0.ua[1]*uw);b.rotateZ(P0.ua[2]*uw)});tweak(bn.RightArm,b=>{b.rotateX(P0.ua[0]*uw);b.rotateY(-P0.ua[1]*uw);b.rotateZ(-P0.ua[2]*uw)});
      tweak(bn.LeftForeArm,b=>{b.rotateX(P0.fa[0]*uw);b.rotateY(P0.fa[1]*uw);b.rotateZ(P0.fa[2]*uw)});tweak(bn.RightForeArm,b=>{b.rotateX(P0.fa[0]*uw);b.rotateY(-P0.fa[1]*uw);b.rotateZ(-P0.fa[2]*uw)})}
    else["LeftArm","RightArm","LeftForeArm","RightForeArm","Spine02"].forEach(n=>release(bn[n]))}}
/* debug: the painted flat face image for a variant, as a data URL (used to tune FACES) */
function preview(a,key,name){const kit=faceKit(a,key);if(!kit)return null;const c=document.createElement("canvas");c.width=c.height=N;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(kit.fc,0,0);
  if(name==="upset")PAINT.upset(g,kit.cfg,kit.fc);else if(name==="talk1")PAINT.talk(g,kit.cfg,.25);else if(name==="talk2")PAINT.talk(g,kit.cfg,1);return c.toDataURL()}
window.ACTING={preview,speak,mood:(k,m,ms)=>{mood(k,m,ms);st(k).moodMs=ms||3000},face:(a,key)=>faceKit(a,key),setFace,FACES,DEF,ST,N,POSE:{ua:[0,0,0],fa:[0,0,0]},px:{fx2px,fy2px}};
})();
