import sys; sys.path.insert(0,'/workspace/levelup/tools')
from patch import patch
P='/workspace/levelup/street3d.html'
pairs=[]
# --- sky: gradient dome that follows the camera + untonemapped skyline so there is never a colour gap
pairs.append(('const sky=new T.Mesh(new T.CylinderGeometry(95,95,60,64,1,true),new T.MeshBasicMaterial({map:st,side:T.BackSide,fog:false}));sky.position.y=24;S.add(sky);',
'''const sky=new T.Mesh(new T.CylinderGeometry(95,95,60,64,1,true),new T.MeshBasicMaterial({map:st,side:T.BackSide,fog:false,toneMapped:false}));sky.position.y=24;S.add(sky);
/* sky dome: matches the top colour of the skyline art, deepens to zenith, so looking up never shows a gap */
const SKYDOME=new T.Mesh(new T.SphereGeometry(320,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader:"varying vec3 vP;void main(){float h=clamp(vP.y,0.0,1.0);vec3 hz=vec3(0.204,0.506,0.859),zn=vec3(0.10,0.30,0.70);vec3 c=mix(hz,zn,smoothstep(0.30,0.95,h));float cl=smoothstep(0.55,0.75,sin(vP.x*9.0+vP.z*4.0)*0.5+0.5)*smoothstep(0.25,0.5,h)*0.12;gl_FragColor=vec4(c+cl,1.0);}"}));
SKYDOME.renderOrder=-10;S.add(SKYDOME);S.background=new T.Color(0x3481db);
/* ground that reaches the horizon (no void under the skyline) */
plane(900,900,new T.MeshStandardMaterial({color:0x4a4550,roughness:1}),0,0,-.03);
/* procedural brick texture (mortar lines + colour variation) so walls read as real masonry */
const BRICK_IMG=(()=>{const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");g.fillStyle="#cdb9a6";g.fillRect(0,0,256,256);
  const rows=16,bh=256/rows,bw=32;for(let r=0;r<rows;r++)for(let k=-1;k<9;k++){const x=k*bw+(r%2?bw/2:0),v=Math.random();g.fillStyle=`rgb(${130+v*40|0},${60+v*22|0},${48+v*18|0})`;g.fillRect(x+1.5,r*bh+1.5,bw-3,bh-3);g.fillStyle="rgba(0,0,0,.08)";g.fillRect(x+1.5,r*bh+bh-4,bw-3,2.5)}return c})();
const BRICKC={};function brickMat(w,h){const k=Math.round(w)+"x"+Math.round(h);if(BRICKC[k])return BRICKC[k];const t=new T.CanvasTexture(BRICK_IMG);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(Math.max(1,w/4),Math.max(1,h/3));t.anisotropy=4;return BRICKC[k]=new T.MeshStandardMaterial({map:t,roughness:.95})}
/* instanced detail parts: thousands of sills / frames / window panes for the cost of a few draw calls */
const INST={};function inst(name,m4){(INST[name]=INST[name]||[]).push(m4)}
const _q=new T.Quaternion(),_e=new T.Euler();
function partAt(g,name,x,y,z,sx,sy,sz,ry=0){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),_q.setFromEuler(_e.set(0,ry,0)),new T.Vector3(sx,sy,sz));inst(name,new T.Matrix4().multiplyMatrices(g.matrixWorld,m))}'''))
# --- buildings: brick walls, recessed windows with sills/lintels, parapets, roof props, door portals
pairs.append(('const mats=[brick,brick,roofM,brick,front,brick];','const bm=brickMat(D,H),mats=[bm,bm,roofM,bm,front,bm];'))
pairs.append(('if(h>0){const t=new T.Mesh(new T.BoxGeometry(W*.96,h,D*.96),[brick,brick,roofM,brick,brick,brick]);t.position.y=H+h/2;t.castShadow=true;t.userData.solid=1;g.add(t);\n    const win=new T.MeshStandardMaterial({color:0xffe6a8,emissive:0xffc66b,emissiveIntensity:.6});\n    for(let r=0;r<Math.floor(h/2.6);r++)for(let c=0;c<4;c++){const w=new T.Mesh(new T.PlaneGeometry(1.1,1.4),win);w.position.set(-3.3+c*2.2,H+1.4+r*2.6,D*.48+.01);g.add(w)}}',
 'if(h>0){const tb=brickMat(D*.96,h),t=new T.Mesh(new T.BoxGeometry(W*.96,h,D*.96),[tb,tb,roofM,tb,tb,tb]);t.position.y=H+h/2;t.castShadow=true;t.receiveShadow=true;t.userData.solid=1;g.add(t)}'))
pairs.append(('  g.position.set(x,0,side*(9+D/2));if(side>0)g.rotation.y=Math.PI;S.add(g);',
'''  /* door portal: jambs + lintel stand out from the wall so the painted door reads as set back into the building */
  {const dx=kind==="apartment"?2:0,y0=kind==="school"||kind==="apartment"?1.2:0,y1=kind==="school"?5.9:kind==="apartment"?5.5:3.9,hw=kind==="apartment"?1.25:1.45,trim=kind==="arcade"?M(0x2a1a4a,{emissive:0xff2bc0,emissiveIntensity:.25}):stone;
   [-hw,hw].forEach(px=>add(new T.BoxGeometry(.32,y1-y0,.55),trim,dx+px,y0+(y1-y0)/2,fz+.27));add(new T.BoxGeometry(hw*2+.5,.45,.7),trim,dx,y1+.2,fz+.34);
   const lamp=new T.Mesh(new T.SphereGeometry(.16,12,10),bulbM0);lamp.position.set(dx-hw-.45,y1-.6,fz+.35);g.add(lamp)}
  g.position.set(x,0,side*(9+D/2));if(side>0)g.rotation.y=Math.PI;S.add(g);g.updateMatrixWorld(true);
  const top=H+h,fzz=D/2;
  /* upper-floor windows: dark/lit glass set back, stone sill + lintel + side frames in front */
  if(h>0){const rows=Math.floor(h/2.6);for(let r=0;r<rows;r++)for(let c=0;c<4;c++){const wx=-3.3+c*2.2,wy=H+1.5+r*2.6,fzw=D*.48;
     partAt(g,Math.random()<.45?"glassLit":"glass",wx,wy,fzw+.005,1.1,1.4,.02);partAt(g,"stone",wx,wy-.78,fzw+.12,1.4,.14,.28);partAt(g,"stone",wx,wy+.8,fzw+.08,1.3,.18,.18);
     partAt(g,"frame",wx-.6,wy,fzw+.06,.1,1.5,.14);partAt(g,"frame",wx+.6,wy,fzw+.06,.1,1.5,.14);partAt(g,"frame",wx,wy,fzw+.05,1.1,.06,.08);
     if((r+c+Math.round(x))%7===0)partAt(g,"ac",wx,wy-.55,fzw+.32,.7,.42,.5)}}
  /* parapet + coping around the roof */
  {const w0=h>0?W*.96:W,d0=h>0?D*.96:D;partAt(g,"parapet",0,top+.45,d0/2-.15,w0,.9,.3);partAt(g,"parapet",0,top+.45,-d0/2+.15,w0,.9,.3);partAt(g,"parapet",w0/2-.15,top+.45,0,.3,.9,d0);partAt(g,"parapet",-w0/2+.15,top+.45,0,.3,.9,d0);
   partAt(g,"stone",0,top+.95,d0/2-.15,w0+.2,.12,.45);
   /* roof props: stair bulkhead, AC units, chimneys, and the classic NYC water tower on some roofs */
   const sd=Math.abs(Math.round(x*7+h*3))%5;partAt(g,"bulk",-2.4+sd*.4,top+1.1,-1.5,2.2,2.2,2.4);partAt(g,"ac",2.2,top+.45,1.2,1.2,.8,1);partAt(g,"ac",2.2,top+.45,-.6,1.2,.8,1);partAt(g,"chim",-3.6,top+1.2,3,.6,2.4,.6);
   if(sd<2){const wt=new T.Group();const wood=M(0x7a5236,{roughness:.9});const barrel=new T.Mesh(new T.CylinderGeometry(1.15,1.2,2.2,16),wood);barrel.position.y=3.3;const cone=new T.Mesh(new T.ConeGeometry(1.35,1.1,16),M(0x3c3c3c));cone.position.y=4.95;
     for(let k=0;k<3;k++){const band=new T.Mesh(new T.TorusGeometry(1.19,.04,6,20),M(0x222222,{metalness:.6}));band.rotation.x=Math.PI/2;band.position.y=2.5+k*.8;wt.add(band)}
     [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]].forEach(([lx,lz])=>{const l=new T.Mesh(new T.BoxGeometry(.12,2.2,.12),M(0x2a2a2a,{metalness:.5}));l.position.set(lx,1.1,lz);wt.add(l)});
     wt.add(barrel,cone);wt.position.set(1.8,top,-2.2);wt.traverse(o=>{if(o.isMesh)o.castShadow=true});g.add(wt)}}'''))
pairs.append(('const brick=new T.MeshStandardMaterial({color:0x8d4b3b,roughness:.95}),roofM=new T.MeshStandardMaterial({color:0x4a3b44});',
 'const brick=new T.MeshStandardMaterial({color:0x8d4b3b,roughness:.95}),roofM=new T.MeshStandardMaterial({color:0x4a3b44}),bulbM0=new T.MeshStandardMaterial({color:0xfff2c0,emissive:0xffc66b,emissiveIntensity:1.5});'))
# apartment stoop lines up with the painted door (x +2) and its door trigger follows
pairs.append(('if(kind==="apartment"||kind==="school"){for(let i=0;i<4;i++)add(new T.BoxGeometry(3.2,.3,.9),stone,0,.15+i*.3,fz+3.0-i*.7);\n     [-1.7,1.7].forEach(px=>{const rl=add(new T.BoxGeometry(.08,.08,3.3),iron,px,1.55,fz+1.6);rl.rotation.x=-.33;[fz+.3,fz+2.9].forEach(pz=>add(new T.BoxGeometry(.08,pz<fz+1?2:1,.08),iron,px,pz<fz+1?1:.5,pz))});',
 'if(kind==="apartment"||kind==="school"){const sx=kind==="apartment"?2:0;for(let i=0;i<4;i++)add(new T.BoxGeometry(3.2,.3,.9),stone,sx,.15+i*.3,fz+3.0-i*.7);\n     [-1.7,1.7].forEach(px=>{const rl=add(new T.BoxGeometry(.08,.08,3.3),iron,sx+px,1.55,fz+1.6);rl.rotation.x=-.33;[fz+.3,fz+2.9].forEach(pz=>add(new T.BoxGeometry(.08,pz<fz+1?2:1,.08),iron,sx+px,pz<fz+1?1:.5,pz))});'))
pairs.append(('DOORS.push({kind,id:{school:"school",arcade:"arcade",clothing:"shop",apartment:"apt"}[kind],name:NAMES[kind],x,z:side*9.2});}',
 'DOORS.push({kind,id:{school:"school",arcade:"arcade",clothing:"shop",apartment:"apt"}[kind],name:NAMES[kind],x:x+(kind==="apartment"?(side>0?-2:2):0),z:side*9.2});}'))
# build the instanced meshes once all buildings exist
pairs.append(('[-1,1].forEach(e=>{const m=new T.Mesh(new T.BoxGeometry(10,26,40),[brick,brick,roofM,brick,brick,brick]);',
'''{const IM={glass:M(0x1e2a3a,{roughness:.15,metalness:.6}),glassLit:M(0xffe2a0,{emissive:0xffc06a,emissiveIntensity:.75,roughness:.3}),stone:M(0xd9cdb8,{roughness:.9}),frame:M(0xece4d4,{roughness:.8}),parapet:M(0x6e3a2e,{roughness:.95}),bulk:M(0x7b4a3a,{roughness:.95}),ac:M(0xb8bcc2,{metalness:.4,roughness:.5}),chim:M(0x5e3428,{roughness:.95})};
  const ub=new T.BoxGeometry(1,1,1);for(const k in INST){const im=new T.InstancedMesh(ub,IM[k],INST[k].length);INST[k].forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=k!=="glass"&&k!=="glassLit";im.receiveShadow=true;im.frustumCulled=false;S.add(im)}}
[-1,1].forEach(e=>{const m=new T.Mesh(new T.BoxGeometry(10,26,40),[brickMat(40,26),brickMat(40,26),roofM,brickMat(40,26),brickMat(40,26),brickMat(40,26)]);'''))
# --- camera: keep direction, shorten the boom when it would leave the room/street (no more top-down squashed views)
pairs.append(('else{const want=new T.Vector3(P.x,hy,P.z).addScaledVector(off,camDist);if(want.y<ground+.3)want.y=ground+.3;if(AREA!=="street"){const R0=ROOMS[AREA];want.x=Math.max(R0.cx-RW/2+.5,Math.min(R0.cx+RW/2-.5,want.x));want.z=Math.max(R0.cz-RD/2+.5,Math.min(R0.cz+RD/2-.5,want.z));want.y=Math.min(RH-.3,want.y)}else{want.z=Math.max(-8.6,Math.min(8.6,want.z))}cam.position.lerp(want,Math.min(1,dt*10));',
 'else{const head=new T.Vector3(P.x,hy,P.z);let bx0,bx1,bz0,bz1,by1;if(AREA!=="street"){const R0=ROOMS[AREA];bx0=R0.cx-RW/2+.45;bx1=R0.cx+RW/2-.45;bz0=R0.cz-RD/2+.45;bz1=R0.cz+RD/2-.45;by1=RH-.35}else{bx0=-60;bx1=60;bz0=-8.7;bz1=8.7;by1=99}\n  let tt=camDist;const lim=(o,d,a0,a1)=>{if(d>1e-4)tt=Math.min(tt,(a1-o)/d);else if(d<-1e-4)tt=Math.min(tt,(a0-o)/d)};lim(head.x,off.x,bx0,bx1);lim(head.z,off.z,bz0,bz1);lim(head.y,off.y,ground+.3,by1);\n  const want=head.clone().addScaledVector(off,Math.max(.6,tt));if(want.y<ground+.3)want.y=ground+.3;cam.position.lerp(want,Math.min(1,dt*10));'))
pairs.append(('function enterRoom(kind){const R0=ROOMS[kind];if(!R0)return;RET={x:P.x,z:P.z-Math.sign(P.z)*1.2};AREA=kind;P.x=R0.exit.x;P.z=R0.exit.z-1;P.fy=0;P.vy=0;TH.x=P.x+1.2;TH.z=P.z+.4;camYaw=0;camPitch=.3;camDist=Math.min(camDist,6)}',
 'function enterRoom(kind){const R0=ROOMS[kind];if(!R0)return;if(AREA==="street")RET={x:P.x,z:P.z-Math.sign(P.z||1)*1.2};AREA=kind;P.x=R0.exit.x;P.z=R0.exit.z-2.6;P.fy=0;P.vy=0;P.yaw=Math.PI;TH.x=P.x+1.2;TH.z=P.z+.6;camYaw=0;camPitch=.32;camDist=5.2;try{parent.postMessage({lv3d:"area",area:kind},"*")}catch(_){}}'))
pairs.append(('function leaveRoom(){AREA="street";P.x=RET.x;P.z=RET.z;P.fy=.12;P.vy=0;TH.x=P.x+1;TH.z=P.z;camDist=8.5}',
 'function leaveRoom(){AREA="street";if(!RET)RET={x:-52,z:-6.5};P.x=RET.x;P.z=RET.z;P.fy=.12;P.vy=0;P.yaw=RET.z<0?0:Math.PI;camYaw=P.yaw+Math.PI;TH.x=P.x+1;TH.z=P.z;camDist=8.5;try{parent.postMessage({lv3d:"area",area:"street"},"*")}catch(_){}}'))
# ask phase: put the camera behind the player looking at the answers
pairs.append(('if(t>last+1.4){QG.phase="ask";QG.t0=now;QG.lock=false;QG.camWant=null;camDist=Math.min(camDist,6.5);camPitch=.45;',
 'if(t>last+1.4){QG.phase="ask";QG.t0=now;QG.lock=false;QG.camWant=null;camYaw=P.yaw+Math.PI;camDist=QG.indoor?5.6:6.5;camPitch=QG.indoor?.36:.45;'))
# sky dome follows the camera
pairs.append(('sun.position.set(P.x-30,40,P.z+25);','SKYDOME.position.copy(cam.position);sun.position.set(P.x-30,40,P.z+25);'))
# read math symbols aloud properly
pairs.append(('function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);',
 'function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/×/g," times ").replace(/÷/g," divided by ").replace(/−/g," minus ").replace(/=/g," equals ").replace(/[🎉👋⭐]/gu,""));'))
# embedded: lock hint sits below the parent's HUD and fades
pairs.append(('#lockhint{position:fixed;left:50%;top:12px;','.emb #lockhint{top:64px}#lockhint{position:fixed;left:50%;top:12px;'))
patch(P,pairs)
