"use strict";
/* =====================================================================
   LevelUp city3d.js: the open-world layer ("the educational GTA").  Loaded after world2.js, cine3d.js and acting3d.js.
   1. MARKET STREET: a second NYC block east of the first one (walk off the east end of the street). Canva storefronts,
      traffic with a real crosswalk signal, pedestrians, Marcia's Deli, Toy Town, Theo's family food cart, the Block Party stage.
   2. HUSTLES (side jobs): run the register at the deli, the food cart, Toy Town and Mr. Sal's clothing store. Ring up the
      order, then count back the change with real bills and coins.  Math: hustle_core.js (checked by tools/verify_hustle.js).
   3. STORY: Chapter 1 "Block Party" — 8 missions with cutscenes, a mission marker and a waypoint.
   4. HUD: minimap, objective line, Block Bucks wallet, Block Rep stars, 📱 phone (missions, jobs, wallet).
   5. RULES: jaywalking or touching a register that isn't yours costs XP and Rep (kid-safe: cars always stop for you).
   Public: window.CITY (state, api), window.HUSTLEUI.
   ===================================================================== */
(function(){
if(!window.HUSTLE||typeof T==="undefined"||typeof S==="undefined")return;
const H=HUSTLE,$=s=>document.querySelector(s),V3=T.Vector3,now=()=>performance.now();
const MZ=1000,MW=98,MD=26;               /* Market Street: centre z, width (x), depth (z) */
const CITY=window.CITY={MZ,ui:null,log:[]};
/* ---------- saved state ---------- */
const DEF={v:1,m:0,cash:0,earned:0,rep:2,jobs:{},seen:{},strikes:0,done:false,jar:{}};
let ST=(()=>{try{return Object.assign({},DEF,JSON.parse(localStorage.getItem("lu_city")||"{}"))}catch(_){return Object.assign({},DEF)}})();
const save=()=>{try{localStorage.setItem("lu_city",JSON.stringify(ST))}catch(_){}};
CITY.state=()=>ST;CITY.reset=()=>{ST=JSON.parse(JSON.stringify(DEF));save();hud()};
const post=o=>{try{parent.postMessage(o,"*")}catch(_){}};
const evid=(sk,ok,ctx,q,why,lv,typed)=>{try{post({lv3d:"skillres",src:"city",sk,lv:lv||1,typed:typed?1:0,tries:ok?1:2,why:ok?null:(why||null),ctx,q:String(q||"").replace(/<[^>]+>/g,"").slice(0,120),xp:0})}catch(_){}};
const giveXP=(xp,coins=0)=>{if(xp)post({lv3d:"mres",review:true,id:0,idx:0,tries:1,xp,coins})};
const pop=(t,col)=>{try{POP.textContent=t;POP.style.color=col||"#ffd23f";POP.style.opacity=1;clearTimeout(pop.t);pop.t=setTimeout(()=>{POP.style.opacity=0;POP.style.color=""},1700)}catch(_){}};
function rep(d,why){const r0=ST.rep;ST.rep=Math.max(0,Math.min(5,ST.rep+d));save();hud();if(ST.rep!==r0)toast((d>0?"⭐ Block Rep up":"⚠️ Block Rep down")+(why?" · "+why:""),d>0?"#6dff6b":"#ff9a6b")}

/* ---------- 1. MARKET STREET ---------- */
const G=new T.Group();G.position.set(0,0,MZ);S.add(G);
const MTC={};const mt=(c,o)=>{const k=c+"|"+JSON.stringify(o||{});return MTC[k]||(MTC[k]=M(c,o||{}))};
const texL=(n,fb)=>{const t=TL.load("tex/"+n+".webp",undefined,undefined,()=>{if(fb){t.image=fb.image;t.needsUpdate=true}});t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const ctex=(w,h,draw)=>{const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
/* storefront fallback (drawn) used until/unless the Canva facade tex/mk_<name>.webp is present */
function drawnFacade(label,aw,glow){return ctex(512,512,(c,W,H)=>{c.fillStyle="#8d4b3b";c.fillRect(0,0,W,H);for(let r=0;r<40;r++)for(let k=0;k<12;k++){c.fillStyle=`rgba(0,0,0,${.04+((r*7+k*3)%5)*.012})`;c.fillRect(k*44+(r%2)*22,r*13,42,11)}
  for(let f=0;f<2;f++)for(let i=0;i<3;i++){const x=56+i*150,y=40+f*120;c.fillStyle="#e9e0cf";c.fillRect(x-8,y-8,96,104);c.fillStyle=(i+f)%2?"#ffe2a0":"#203040";c.fillRect(x,y,80,88)}
  c.fillStyle="#262a2e";c.fillRect(0,300,W,212);c.fillStyle=aw;c.beginPath();c.moveTo(14,300);c.lineTo(W-14,300);c.lineTo(W-4,352);c.lineTo(4,352);c.closePath();c.fill();
  c.fillStyle="#fff";c.font="900 40px Trebuchet MS";c.textAlign="center";c.fillText(label,W/2,340);
  c.fillStyle=glow;c.fillRect(30,370,170,120);c.fillRect(W-200,370,170,120);c.fillStyle="#3b2d22";c.fillRect(W/2-45,372,90,140);c.fillStyle="#9fd3ff";c.fillRect(W/2-36,382,72,66)})}
/* Canva AI storefronts that are in tex/ (mk_<name>.webp); any shop not listed uses the drawn storefront */
const CANVA_FAC=["deli","toys","pizza","bakery","laundromat","sneakers"];
const SHOPS={deli:["DELI","#c8102e","#ffe9b8"],toys:["TOY TOWN","#1f5fd0","#ffe27a"],pizza:["PIZZA","#1d8a3a","#ffb46a"],bakery:["BAKERY","#e46aa0","#ffe0ec"],laundromat:["LAUNDROMAT","#6a3fb0","#dff1ff"],sneakers:["SNEAKERS","#111","#ffffff"]};
const brickM=mt(0x8d4b3b,{roughness:.95}),roofM=mt(0x4a3b44),stoneM=mt(0xd9cdb8,{roughness:.9}),ironM=mt(0x222222,{metalness:.5,roughness:.5});
const FACM={};
function facadeMat(kind){if(FACM[kind])return FACM[kind];let t;
  if(SHOPS[kind]){t=CANVA_FAC.includes(kind)?texL("mk_"+kind,drawnFacade(...SHOPS[kind])):drawnFacade(...SHOPS[kind])}else t=TL.load("tex/"+kind+".webp");t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  return FACM[kind]=new T.MeshStandardMaterial({map:t,roughness:.8})}
/* upper floors: brick with 4 windows per floor (one canvas, repeated per floor), lit windows at random */
const UPTEX=(()=>{const t=ctex(512,256,(c,W,H)=>{try{c.drawImage(BRICK_IMG,0,0,W,H)}catch(_){c.fillStyle="#8d4b3b";c.fillRect(0,0,W,H)}
  for(let i=0;i<4;i++){const x=34+i*122,y=50;c.fillStyle="#e9e0cf";c.fillRect(x-8,y-10,76,150);c.fillStyle=(i*7+3)%3?"#1e2a3a":"#ffe2a0";c.fillRect(x,y,60,124);c.fillStyle="#e9e0cf";c.fillRect(x+27,y,6,124);c.fillRect(x,y+58,60,6);c.fillStyle="#d9cdb8";c.fillRect(x-12,y+128,84,12)}});t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
const UPM={};function upMat(h){const k=Math.round(h);if(UPM[k])return UPM[k];const t=UPTEX.clone();t.needsUpdate=true;t.repeat.set(1,Math.max(1,Math.round(h/2.6)));return UPM[k]=new T.MeshStandardMaterial({map:t,roughness:.92})}
function mBuilding(kind,x,side,up){const W=10,D=10,Hh=10;const g=new T.Group();const fm=facadeMat(kind),bm=typeof brickMat==="function"?brickMat(D,Hh):brickM,mats=[bm,bm,roofM,bm,fm,bm];
  const b=new T.Mesh(new T.BoxGeometry(W,Hh,D),mats);b.position.y=Hh/2;b.castShadow=b.receiveShadow=true;b.userData.solid=1;g.add(b);
  if(up>0){const ub=typeof brickMat==="function"?brickMat(D*.96,up):brickM,t=new T.Mesh(new T.BoxGeometry(W*.96,up,D*.96),[ub,ub,roofM,ub,upMat(up),ub]);t.position.y=Hh+up/2;t.userData.solid=1;t.castShadow=true;g.add(t)}
  const add=(geo,m,px,py,pz)=>{const o=new T.Mesh(geo,m);o.position.set(px,py,pz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
  add(new T.BoxGeometry(W+.6,.6,1.1),stoneM,0,Hh+(up>0?0:-.3),D/2+.3);[-W/2+.25,W/2-.25].forEach(px=>add(new T.BoxGeometry(.5,Hh,.6),stoneM,px,Hh/2,D/2+.25));
  /* parapet on the roof */
  const top=Hh+up;add(new T.BoxGeometry(W*.96,.8,.3),mt(0x6e3a2e),0,top+.4,D*.48-.15);
  if(SHOPS[kind]){const aw=add(new T.BoxGeometry(W*.92,.22,2),mt(new T.Color(SHOPS[kind][1]).getHex(),{roughness:.7}),0,3.95,D/2+1);aw.rotation.x=-.3;aw.userData.awning=1;g.userData.aw=aw}
  g.position.set(x,0,side*(9+D/2));if(side>0)g.rotation.y=Math.PI;G.add(g);return g}
/* ground: road, sidewalks, curbs, crosswalk, plaza */
{const road=TL.load("tex/road.webp");road.colorSpace=T.SRGBColorSpace;road.wrapS=road.wrapT=T.RepeatWrapping;road.center.set(.5,.5);road.rotation=Math.PI/2;road.repeat.set(1,MW/8);
 const pl=(w,d,mat,x,z,y=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;G.add(m);return m};
 pl(MW+30,8,new T.MeshStandardMaterial({map:road,roughness:.9}),0,0,.005);
 const sw=TL.load("tex/sidewalk.webp");sw.colorSpace=T.SRGBColorSpace;sw.wrapS=sw.wrapT=T.RepeatWrapping;sw.repeat.set(MW/5,1);
 [-6.5,6.5].forEach(z=>pl(MW,5,new T.MeshStandardMaterial({map:sw,roughness:.95}),0,z,.12));
 pl(400,400,mt(0x4a4550,{roughness:1}),0,0,-.03);
 [-4,4].forEach(z=>box(G,MW,.24,.3,mt(0xbdb8b0),0,.12,z,0));
 /* crosswalk at x=-6: white bars */
 for(let i=0;i<7;i++){const m=pl(3.2,.5,mt(0xf4f4f0,{roughness:.6}),-6,-3.3+i*1.1,.013)}
 /* lane line */
 for(let x=-MW/2;x<MW/2;x+=4)if(Math.abs(x+6)>3)pl(2,.14,mt(0xffd23f,{roughness:.6}),x,0,.011);
 /* plaza on the north side for the Block Party stage */
 pl(20,10,mt(0xb9a58a,{roughness:.95}),35,14,.13);}
const SOUTH=[["apartment",-40,4],["bakery",-30,6],["deli",-20,3],["apartment",-10,8],["pizza",0,2],["laundromat",10,5],["toys",20,4],["apartment",30,7],["sneakers",40,3]];
const NORTH=[["sneakers",-40,5],["apartment",-30,2],["laundromat",-20,7],["pizza",-10,4],["apartment",0,6],["bakery",10,3],["apartment",20,9]];
SOUTH.forEach(([k,x,u])=>mBuilding(k,x,-1,u));NORTH.forEach(([k,x,u])=>mBuilding(k,x,1,u));
/* corner buildings past both ends so the block never shows a gap */[[-50,-1,5],[-50,1,3],[50,-1,6],[50,1,4]].forEach(([x,sd,u])=>mBuilding("apartment",x,sd,u));
/* the back wall of the plaza and the closed east end ("Uptown: Chapter 2") */
box(G,20,4,.6,mt(0x7b4a3a),35,2,19.3);box(G,.6,4,10,mt(0x7b4a3a),25.3,2,14);box(G,.6,4,10,mt(0x7b4a3a),44.7,2,14);
{const sk=TL.load("tex/skyline.webp");sk.colorSpace=T.SRGBColorSpace;sk.wrapS=T.RepeatWrapping;sk.repeat.x=-3;const cyl=new T.Mesh(new T.CylinderGeometry(95,95,60,48,1,true),new T.MeshBasicMaterial({map:sk,side:T.BackSide,fog:false,toneMapped:false}));cyl.position.y=24;G.add(cyl)}
/* invisible walls: ends of the block (west end is the way back, east end is the closed construction fence) */
[[-MW/2-.4,0,.8,20],[MW/2+.4,0,.8,20]].forEach(([x,z,w,d])=>{const o=box(G,w,4,d,mt(0x000000),x,2,z);o.visible=false});
/* east end construction fence + sign */
for(let i=0;i<5;i++){const z=-3.6+i*1.8;box(G,.25,1.1,1.6,mt(0xff7a1a,{roughness:.6}),MW/2-1,.55,z);box(G,.3,.18,1.62,mt(0xffffff),MW/2-1,.75,z,0)}
sign(G,"UPTOWN · OPENS IN CHAPTER 2",MW/2-1.3,2.6,0,6,.7,"#ff7a1a","#14123a",-Math.PI/2);
/* west end: the way back to the first block */
{const a=new T.Group();a.position.set(-MW/2+1,0,0);G.add(a);[-4.4,4.4].forEach(z=>box(a,.4,5.4,.4,ironM,0,2.7,z));box(a,.4,.5,9.2,ironM,0,5.4,0,0);sign(a,"← BACK TO THE BLOCK",0,4.7,0,5,.6,"#1f7a72","#ffffff",Math.PI/2)}
/* street lamps + trees + benches + hydrants (cheap shapes, shared materials) */
{const pole=mt(0x1d3b2a,{metalness:.4,roughness:.5}),bulb=mt(0xfff2c0,{emissive:0xffc66b,emissiveIntensity:1.4}),trunk=mt(0x5a3d26),leaf=mt(0x3f8f3a,{roughness:.9}),wood=mt(0x7a5236),red=mt(0xc8102e,{roughness:.5});
 for(let x=-44;x<=44;x+=12)[-4.6,4.6].forEach(z=>{box(G,.18,4.6,.18,pole,x,2.3,z,1);const b=new T.Mesh(new T.SphereGeometry(.28,10,8),bulb);b.position.set(x,4.7,z+(z<0?.3:-.3));G.add(b)});
 [[-35,-8.2],[-31,-8.2],[-13,-8.2],[-3,-8.2],[7,-8.2],[14,-8.2],[31,-8.2],[37,-8.2],[-35,8.2],[-25,8.2],[-14,8.2],[-6,8.2],[9,8.2],[16,8.2]].forEach(([x,z])=>{box(G,.3,2.2,.3,trunk,x,1.1,z,1);const l=new T.Mesh(new T.SphereGeometry(1.4,10,8),leaf);l.position.set(x,3.2,z);l.castShadow=true;G.add(l)});
 [[-15,-7.8],[14,7.8],[-34,7.8]].forEach(([x,z])=>{box(G,2.2,.12,.6,wood,x,.55,z,1);box(G,2.2,.5,.12,wood,x,.85,z+(z<0?-.28:.28),0)});
 [[-25,-4.6],[16,4.6]].forEach(([x,z])=>{const h=new T.Mesh(new T.CylinderGeometry(.2,.24,.8,12),red);h.position.set(x,.52,z);h.userData.solid=1;G.add(h)})}
/* traffic signal: one pole each side of the crosswalk with a WALK / STOP light */
const SIG={t:0,walk:false,heads:[]};
{const sigTex=(walk)=>ctex(128,128,(c,W)=>{c.fillStyle="#111";c.fillRect(0,0,W,W);c.fillStyle=walk?"#e8fff0":"#ff6b3b";c.font="900 30px Trebuchet MS";c.textAlign="center";c.fillText(walk?"WALK":"STOP",64,60);c.font="54px sans-serif";c.fillText(walk?"🚶":"✋",64,116)});
 SIG.tw=sigTex(true);SIG.ts=sigTex(false);
 [[-8.4,-4.5,0],[-3.6,4.5,Math.PI]].forEach(([x,z,ry])=>{box(G,.16,3.4,.16,ironM,x,1.7,z,1);const m=new T.Mesh(new T.PlaneGeometry(.7,.7),new T.MeshStandardMaterial({map:SIG.ts,emissive:0xffffff,emissiveMap:SIG.ts,emissiveIntensity:.8}));m.position.set(x,3.1,z+(z<0?.12:-.12));m.rotation.y=ry;G.add(m);SIG.heads.push(m)})}
/* food cart (Theo's family) on the north sidewalk */
const CART={x:2,z:6.2};
{const c=new T.Group();c.position.set(CART.x,0,CART.z);G.add(c);const st=mt(0xc9ced4,{metalness:.7,roughness:.3});box(c,2.6,1.1,1.2,st,0,.75,0);box(c,2.7,.08,1.3,mt(0x2c2f33),0,1.33,0,0);
 [[-1,.5],[1,.5],[-1,-.5],[1,-.5]].forEach(([x,z])=>{const w=new T.Mesh(new T.CylinderGeometry(.22,.22,.12,14),mt(0x1a1a1a));w.rotation.x=Math.PI/2;w.position.set(x,.22,z>0?.62:-.62);c.add(w)});
 const um=new T.Mesh(new T.ConeGeometry(1.9,.7,12,1,true),mt(0xffd23f,{side:T.DoubleSide}));um.position.set(0,3.1,0);c.add(um);box(c,.06,1.8,.06,ironM,0,2.2,0,0);
 sign(c,"🌭 HOT DOGS · PRETZELS",0,1.75,-.66,2.6,.38,"#c8102e","#ffffff",Math.PI);sign(c,"🌭 HOT DOGS · PRETZELS",0,1.75,.66,2.6,.38,"#c8102e","#ffffff",0)}
/* walk-up counters for the deli and Toy Town (sidewalk window with a register) */
const DESK={deli:{x:-23.4,z:-6.9},toys:{x:23.4,z:-6.9}};
for(const k in DESK){const d=DESK[k],c=new T.Group();c.position.set(d.x,0,d.z);G.add(c);box(c,3.2,1.05,.8,mt(k==="deli"?0x8a5a32:0x2b5fb0,{roughness:.7}),0,.65,0);box(c,3.3,.08,.9,mt(0xe9e0cf),0,1.2,0,0);
  const reg=new T.Group();reg.position.set(.9,1.24,0);c.add(reg);box(reg,.55,.3,.4,mt(0x2c2f33),0,.15,0,0);box(reg,.45,.25,.06,mt(0x17ff9a,{emissive:0x0a6a40,emissiveIntensity:.8}),0,.42,-.12,0);d.reg=reg;
  sign(c,k==="deli"?"ORDER HERE":"CHECK OUT",-.5,.75,.41,1.8,.36,k==="deli"?"#c8102e":"#1f5fd0","#ffffff",0)}
/* Block Party stage (lit up at the end of Chapter 1) */
const STAGE={x:35,z:15};
{const s=new T.Group();s.position.set(STAGE.x,0,STAGE.z);G.add(s);box(s,10,.6,5,mt(0x24407a),0,.3,0);box(s,10.4,.1,5.4,mt(0xffd23f,{emissive:0x664400,emissiveIntensity:.3}),0,.62,0,0);
 [[-4.6,-2],[4.6,-2]].forEach(([x,z])=>box(s,.2,4,.2,ironM,x,2,z));box(s,9.6,.2,.2,ironM,0,4,-2,0);
 STAGE.banner=sign(s,"BLOCK PARTY · SATURDAY",0,3.4,-2.1,7,.8,"#ff3bd4","#ffffff",Math.PI);
 const spk=mt(0x111111,{roughness:.6});STAGE.spk=[box(s,1,1.8,.8,spk,-3.4,1.5,-1.4),box(s,1,1.8,.8,spk,3.4,1.5,-1.4)];STAGE.spk.forEach(o=>o.visible=false);
 sign(s,"🎶 DJ",0,1.1,-2.52,1.4,.5,"#14123a","#ffd23f",Math.PI);STAGE.lights=[];for(let i=0;i<14;i++){const b=new T.Mesh(new T.SphereGeometry(.12,8,6),mt([0xff3bd4,0x2bd9ff,0xffd23f,0x6dff6b][i%4],{emissive:[0xff3bd4,0x2bd9ff,0xffd23f,0x6dff6b][i%4],emissiveIntensity:.2}));b.position.set(-4.6+i*.7,3.9-Math.sin(i/13*Math.PI)*.5,-1.9);s.add(b);STAGE.lights.push(b)}
 STAGE.g=s}
const MKKEEP=new T.Group();/* placeholder so the merge list can name dynamic things */
/* lights: soft sky light for the open block, a warm fill like the first street */
const HEMI=new T.HemisphereLight(0xcfe6ff,0x8a6a4a,1.05);G.add(HEMI);const FILL=new T.PointLight(0xfff1d8,12,140);FILL.position.set(0,30,0);G.add(FILL);FILL.userData.hemi=HEMI;
G.updateMatrixWorld(true);solidsOf(G);
/* the sidewalks are 12 cm above the road: give them a walkable top so shoes stand on them, not in them */
[-1,1].forEach(s=>SOL.push({x0:-MW/2,x1:MW/2,z0:MZ+(s<0?-9:4.2),z1:MZ+(s<0?-4.2:9),y0:0,top:.12}));
/* Chromebooks: merge every static single-material mesh by material (hundreds of draw calls become a few dozen) */
function mergeStatic(root,keep){const inv=new T.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),dead=[];
  const put=(k,g,sh)=>{if(!by.has(k))by.set(k,{gs:[],shadow:false});const e=by.get(k);e.gs.push(g);e.shadow=e.shadow||sh};
  root.traverse(o=>{if(!o.isMesh||keep.has(o)||o.isInstancedMesh||!o.geometry.attributes.normal||o.material.transparent)return;let p=o;while(p&&p!==root){if(keep.has(p))return;p=p.parent}
    const src=o.geometry,g=(src.index?src.toNonIndexed():src.clone());if(!g.attributes.uv)g.setAttribute("uv",new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    if(Array.isArray(o.material)){/* a box with a different material per face: split it into one piece per material */
      for(const gr of src.groups){const sub=new T.BufferGeometry();for(const a of ["position","normal","uv"]){const A=g.attributes[a],it=A.itemSize;sub.setAttribute(a,new T.BufferAttribute(A.array.slice(gr.start*it,(gr.start+gr.count)*it),it))}put(o.material[gr.materialIndex],sub,o.castShadow)}g.dispose()}
    else put(o.material,g,o.castShadow);dead.push(o)});
  dead.forEach(o=>o.parent.remove(o));let n=0;
  for(const [mat,e] of by){let c=0;e.gs.forEach(g=>c+=g.attributes.position.count);const P2=new Float32Array(c*3),N2=new Float32Array(c*3),UV=new Float32Array(c*2);let at=0;
    for(const g of e.gs){P2.set(g.attributes.position.array,at*3);N2.set(g.attributes.normal.array,at*3);UV.set(g.attributes.uv.array,at*2);at+=g.attributes.position.count;g.dispose()}
    const geo=new T.BufferGeometry();geo.setAttribute("position",new T.BufferAttribute(P2,3));geo.setAttribute("normal",new T.BufferAttribute(N2,3));geo.setAttribute("uv",new T.BufferAttribute(UV,2));geo.computeBoundingSphere();
    const m=new T.Mesh(geo,mat);m.castShadow=e.shadow;m.receiveShadow=true;root.add(m);n++}
  return n}
CITY.merged=mergeStatic(G,new Set([...SIG.heads,...STAGE.lights,...STAGE.spk,DESK.deli.reg,DESK.toys.reg,MKKEEP]));
ROOMS.market={cx:0,cz:MZ,ST:[],g:G,light:FILL,w:MW,d:MD+12,h:40,open:true,exit:{x:-MW/2+1.5,z:MZ},
  spawns:{west:{x:-MW/2+3.5,z:MZ-6.4,yaw:Math.PI/2}},
  exits:[{x:-MW/2+1.3,z:MZ,to:"street",label:"Press E — walk back to your block ←"}]};
try{roomLights()}catch(_){}
/* moving cars: stop at the crosswalk on WALK and always stop for a person in front of them */
const CARS=[];{const cols=[0xffc81e,0x2b6fd8,0xd93a3a,0xf2f2f2,0x2e9b57];
 [[-40,-2,6.5],[5,-2,6],[30,2,-7],[-15,2,-6.4]].forEach(([x,z,v],i)=>{const g=taxi();S.remove(g);G.add(g);if(i){g.children[0].material=g.children[0].material.clone();g.children[0].material.color.setHex(cols[i]);g.children[2].visible=false}
   CARS.push({x,z,v,v0:v,m:g})})}
/* crowd: a few kids walk the sidewalks (hero models, loaded only when you first come to Market Street) */
const CROWD=[];const POOL=["hero02","hero05","hero09","hero11"];let crowdLoading=false;
function loadCrowd(){if(crowdLoading)return;crowdLoading=true;let i=0;const next=()=>{if(i>=POOL.length)return;const n=POOL[i++];loadChar(CHAR3D(n),1.75).then(a=>{if(a){S.remove(a.g);G.add(a.g);const lane=CROWD.length%2?-6.2:6.2;CROWD.push({a,n,x:-30+CROWD.length*17,z:lane,d:CROWD.length%2?1:-1,busy:null})}setTimeout(next,600)})};next()}
/* shopkeepers in Market Street: Ms. Marcia at the deli, the Arcade Worker at Toy Town */
const KEEP={deli:{url:()=>window.MARCIA3D_URL,h:2.35,x:-25.1,z:-8.0,a:null,name:"Ms. Marcia",voice:"marcia"},toys:{url:()=>window.WORKER3D_URL,h:1.9,x:21.7,z:-8.0,a:null,name:"the Arcade Worker",voice:"worker"}};
function loadKeepers(){for(const k in KEEP){const s=KEEP[k];if(s.loading)continue;s.loading=1;loadChar(s.url(),s.h).then(a=>{if(!a)return;S.remove(a.g);G.add(a.g);a.g.position.set(s.x,.12,s.z);s.a=a})}}
const wpos=(x,z)=>({x,z:MZ+z});
if(window.CINEMA){const reg=(key,s,voice)=>CINEMA.register(key,{name:s.name.replace(/^the /,"The "),key:voice,pos:()=>wpos(s.x,s.z),head:()=>s.a&&window.boneHead?boneHead(s.a,new V3(s.x,1.9,MZ+s.z)):new V3(s.x,1.9,MZ+s.z),act:()=>s.a});
  reg("marcia_deli",KEEP.deli,"marcia");reg("worker_toys",KEEP.toys,"worker")}

/* ---------- moving between the blocks ---------- */
function toMarket(){if(AREA==="market")return;try{RET={x:54,z:-1}}catch(_){}goRoom("market","west");loadCrowd();loadKeepers();onArrive("market")}
function toBlock(){RET={x:54.5,z:-.6};leaveRoom();onArrive("street")}
CITY.toMarket=toMarket;CITY.toBlock=toBlock;
/* street east end: a sign + arch that says where you're going */
{const a=new T.Group();a.position.set(57.6,0,0);S.add(a);[-4.4,4.4].forEach(z=>box(a,.4,5.4,.4,ironM,0,2.7,z,0));box(a,.4,.5,9.2,ironM,0,5.4,0,0);sign(a,"MARKET ST →",-.22,4.9,0,4.2,.6,"#c8102e","#ffffff",-Math.PI/2);CITY.arch=a}

/* ---------- 2. HUSTLES (side jobs) ---------- */
const JOBSPOT={deli:{area:"market",x:-23.4,z:-5.6,label:"Press E — work the deli counter for Ms. Marcia 🥪"},
  cart:{area:"market",x:CART.x,z:CART.z-1.5,label:"Press E — run Theo's family food cart 🌭"},
  toys:{area:"market",x:23.4,z:-5.6,label:"Press E — work the Toy Town register 🧸"},
  clothes:{area:"clothing",label:"Press E — work Mr. Sal's register (side job) 👕"}};
function spotPos(j){if(CITY.SPOT&&CITY.SPOT[j])return CITY.SPOT[j]();const s=JOBSPOT[j];if(s.area==="market")return{x:s.x,z:MZ+s.z};const CL=ROOMS.clothing;return{x:CL.cx+2.6,z:CL.cz-4.6}}
/* each finished shift moves that job up a level; Mr. Sal's store starts at level 3, where the sales begin */
const jobLevel=j=>Math.min(6,(j==="clothes"?3:1)+((ST.jobs[j]&&ST.jobs[j].shifts)||0));
const unlocked=j=>j==="deli"||ST.m>=3&&j==="cart"||ST.m>=4&&j==="toys"||ST.m>=5&&j==="clothes"||ST.done;
/* the money tray: bills and coins drawn in CSS */
const CSS=`#hjob{position:fixed;inset:0;z-index:60;display:none;align-items:stretch;justify-content:flex-end;pointer-events:none;font-family:'Trebuchet MS',system-ui,sans-serif}
#hjob .pn{pointer-events:auto;width:min(470px,100vw);margin-top:var(--topbar,52px);max-height:calc(100vh - var(--topbar,52px));overflow:auto;background:linear-gradient(#fffaf0,#f6ecd8);border-left:6px solid #14123a;box-shadow:-10px 0 30px rgba(0,0,0,.35);padding:14px 16px 18px;box-sizing:border-box;color:#14123a}
#hjob h3{margin:0;font-size:20px}#hjob .sub{font-size:13px;opacity:.75;margin:2px 0 8px}
#hjob .rc{background:#fff;border:2px dashed #b9a58a;border-radius:10px;padding:8px 12px;font:600 15px 'Courier New',monospace}
#hjob .rc div{display:flex;justify-content:space-between;gap:8px}#hjob .rc .m{font-size:12px;color:#7a5a3a;justify-content:flex-start}
#hjob .q{font-weight:900;font-size:18px;margin:12px 0 6px}#hjob .say{background:#14123a;color:#fff;border-radius:12px;padding:8px 12px;margin:8px 0;font-size:15px}
#hjob .scr{font:900 30px 'Courier New',monospace;background:#14123a;color:#17ff9a;border-radius:10px;padding:6px 12px;text-align:right;min-height:40px}
#hjob .kp{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}#hjob button{font:800 18px 'Trebuchet MS',sans-serif;border:0;border-radius:10px;padding:10px 6px;background:#e9e0cf;color:#14123a;cursor:pointer;box-shadow:0 3px 0 #b9a58a}
#hjob button:active{transform:translateY(2px);box-shadow:none}#hjob .go{background:#1d8a3a;color:#fff;box-shadow:0 3px 0 #0c5a22}#hjob .alt{background:#fff;border:2px solid #14123a;box-shadow:none}
#hjob .tray{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px}#hjob .bill{background:#cfe8c8;border:2px solid #4b7a43;color:#21401c;font-size:15px;border-radius:6px}
#hjob .coin{border-radius:50%;width:58px;height:58px;justify-self:center;font-size:13px;background:radial-gradient(#f1f1f1,#b8b8b8);border:2px solid #8a8a8a;padding:0}#hjob .coin.p{background:radial-gradient(#f0b07a,#b5653a);border-color:#8a4a2a}
#hjob .hand{min-height:44px;display:flex;flex-wrap:wrap;gap:4px;align-items:center;background:#fff;border:2px solid #14123a;border-radius:10px;padding:6px;margin-top:8px}
#hjob .hand span{font-size:13px;padding:4px 7px;border-radius:12px;background:#ffd23f;cursor:pointer}#hjob .hint{background:#fff3c4;border-left:5px solid #ffb400;padding:6px 10px;margin:8px 0;font-size:14px;border-radius:6px}
#hjob .row{display:flex;gap:8px;margin-top:10px}#hjob .row>*{flex:1}#hjob .ok{color:#1d8a3a;font-weight:900}#hjob .bad{color:#c8102e;font-weight:900}
#hjob .bar{height:8px;background:#e9e0cf;border-radius:5px;overflow:hidden;margin:6px 0}#hjob .bar i{display:block;height:100%;background:#1d8a3a}
@media (max-width:700px){#hjob{align-items:flex-end}#hjob .pn{width:100vw;margin-top:0;max-height:62vh;border-left:0;border-top:6px solid #14123a}#hjob button{padding:8px 4px;font-size:16px}#hjob .scr{font-size:24px}}`;
{const st=document.createElement("style");st.textContent=CSS+HUDCSS();document.head.appendChild(st)}
try{document.documentElement.style.setProperty("--topbar",window.parent===window?"0px":"52px")}catch(_){}
const HJ=document.createElement("div");HJ.id="hjob";HJ.innerHTML='<div class="pn"></div>';document.body.appendChild(HJ);const PN=HJ.querySelector(".pn");
const DLBL={2000:"$20",1000:"$10",500:"$5",100:"$1",25:"25¢",10:"10¢",5:"5¢",1:"1¢"};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let SH=null;/* the shift in progress */
const CUSTN=5;
function startShift(job){if(SH||CITY.ui)return;if(!unlocked(job)){toast("🔒 "+H.JOBS[job].name+" opens later in the story");return}
  try{document.exitPointerLock()}catch(_){}for(const k in K)K[k]=false;try{JOY.x=JOY.z=0}catch(_){}
  const L=layout(job);CITY.back={x:P.x,z:P.z};P.x=L.me.x;P.z=L.me.z;P.yaw=L.me.yaw;P.vy=0;if(L.buddy){TH.x=L.buddy.x;TH.z=L.buddy.z}
  const lv=jobLevel(job);SH={job,lv,n:0,seed:(Date.now()%100000)+((ST.jobs[job]&&ST.jobs[job].shifts)||0)*977,cents:0,xp:0,first:0,pro:0,cust:[],t0:now()};CITY.ui="job";
  HJ.style.display="flex";nextCustomer();CITY.log.push({ev:"shift",job,lv});}
function nextCustomer(){const o=H.makeOrder(SH.job,SH.lv,SH.seed+SH.n*31);SH.o=o;SH.step="total";SH.tries=0;SH.typed="";SH.hand=[];SH.firstT=false;SH.firstC=false;SH.hint="";callCustomer();render()}
const J=()=>H.JOBS[SH.job];
function render(){if(!SH)return;const o=SH.o,j=J(),lv=H.LEVELS[SH.lv];let h=`<h3>${j.icon} ${esc(j.name)}</h3><div class="sub">Side job · Level ${SH.lv}: ${esc(lv.desc)} · Customer ${Math.min(SH.n+1,CUSTN)} of ${CUSTN} · Earned ${H.money(SH.cents)}</div><div class="bar"><i style="width:${SH.n/CUSTN*100}%"></i></div>`;
  if(SH.step==="done"){h+=summary();PN.innerHTML=h;PN.querySelector("[data-a=close]").onclick=endShift;const nx=PN.querySelector("[data-a=again]");if(nx)nx.onclick=()=>{endShift(true);startShift(SH0job)};return}
  h+=`<div class="rc">${o.lines.map(l=>`<div><span>${esc(l.t)}</span><span>${l.p<0?"−"+H.money(-l.p):H.money(l.p)}</span></div>`+(l.math&&SH.step!=="total"?`<div class="m">${esc(l.math)}</div>`:"")).join("")}${SH.step!=="total"?`<div style="border-top:2px solid #14123a;margin-top:4px;padding-top:4px"><b>TOTAL</b><b>${H.money(o.total)}</b></div>`:""}</div>`;
  if(SH.say)h+=`<div class="say">${esc(SH.say)}</div>`;
  if(SH.step==="total"){h+=`<div class="q">1. Ring it up: what is the total?</div><div class="scr">$${esc(SH.typed||"0")}</div>${SH.hint?`<div class="hint">${esc(SH.hint)}</div>`:""}
    <div class="kp">${["7","8","9","⌫","4","5","6",".","1","2","3","0"].map(k=>`<button data-k="${k}">${k}</button>`).join("")}</div><div class="row"><button class="go" data-a="ent">Ring it up ✔</button></div>`}
  else if(SH.step==="change"){const g=H.sum(SH.hand);h+=`<div class="q">2. The customer pays ${H.money(o.paid)}. Count back the change.</div>
    <div class="sub">Tap bills and coins to put them in your hand. Tap one in your hand to take it back.</div><div class="tray">${H.DENOMS.map(d=>`<button class="${d>=100?"bill":"coin"+(d===1?" p":"")}" data-d="${d}">${DLBL[d]}</button>`).join("")}</div>
    <div class="hand">${SH.hand.length?SH.hand.map((d,i)=>`<span data-i="${i}">${DLBL[d]}</span>`).join(""):'<i style="opacity:.6">Your hand is empty</i>'}</div><div class="scr" style="font-size:22px">Giving: ${H.money(g)}</div>
    ${SH.hint?`<div class="hint">${SH.hint}</div>`:""}<div class="row"><button class="alt" data-a="cnt">🧮 Count up</button><button class="go" data-a="give">Hand it over ✔</button></div>`}
  else if(SH.step==="thanks"){h+=`<div class="q ok">${esc(SH.result)}</div><div class="row"><button class="go" data-a="next">${SH.n+1>=CUSTN?"Finish the shift":"Next customer ▶"}</button></div>`}
  h+=`<div class="row"><button class="alt" data-a="quit" style="flex:.6;font-size:14px">Take a break</button>${window.LUPLAYER?`<button class="alt" data-a="les" style="flex:.6;font-size:14px">📺 Money lesson</button>`:""}</div>`;
  PN.innerHTML=h;PN.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>key(b.dataset.k));PN.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{SH.hand.push(+b.dataset.d);render()});
  PN.querySelectorAll(".hand [data-i]").forEach(b=>b.onclick=()=>{SH.hand.splice(+b.dataset.i,1);render()});
  const on=(a,f)=>{const b=PN.querySelector(`[data-a=${a}]`);if(b)b.onclick=f};on("ent",enterTotal);on("give",giveChange);on("cnt",countHint);on("next",afterCustomer);on("quit",()=>endShift());on("les",()=>{try{LUPLAYER.open(12,{from:"hustle"})}catch(_){}})}
let SH0job=null;
function key(k){if(!SH||SH.step!=="total")return;if(k==="⌫")SH.typed=SH.typed.slice(0,-1);else if(k==="."){if(!SH.typed.includes("."))SH.typed+=(SH.typed?"":"0")+"."}else{const p=SH.typed.split(".");if(p[1]!==undefined&&p[1].length>=2)return;if(SH.typed.length<7)SH.typed+=k}render()}
function enterTotal(){const v=H.parseMoney(SH.typed);if(v==null){SH.hint="Type the total with a decimal point, like 7.85";render();return}
  const r=H.checkTotal(SH.o,v);SH.tries++;if(SH.tries===1)evid(SH.o.lines.some(l=>l.math)?"multistep":"addsub",r.ok,SH.job+" · ring up total","Total for "+SH.o.lines.map(l=>l.n||"").join(", ")+" = "+H.money(SH.o.total),r.why,Math.min(3,Math.ceil(SH.lv/2)),1);
  if(r.ok){if(SH.tries===1)SH.firstT=true;SH.say=custLine("paying",SH.o);SH.step="change";SH.tries=0;SH.hint="";sfx("ding")}
  else if(SH.tries<2){SH.hint=r.why;SH.say=custLine("huh");sfx("buzz");SH.typed=""}
  else{SH.hint="The total is "+H.money(SH.o.total)+". "+(SH.o.lines.filter(l=>l.math).map(l=>l.math).join(" · ")||"Add the prices: "+SH.o.lines.map(l=>H.money(l.p)).join(" + ")+" = "+H.money(SH.o.total))+".";SH.say=custLine("paying",SH.o);SH.step="change";SH.tries=0;sfx("buzz")}
  CITY.log.push({ev:"total",ok:r.ok,typed:v,want:SH.o.total});render()}
function countHint(){const st=H.countUp(SH.o.total,SH.o.paid);SH.hint="Count up from <b>"+H.money(SH.o.total)+"</b> to <b>"+H.money(SH.o.paid)+"</b>:<br>"+st.map(s=>esc(s.say)).join("<br>");SH.usedHint=true;render()}
function giveChange(){const r=H.checkChange(SH.o,SH.hand);SH.tries++;if(SH.tries===1)evid("addsub",r.ok,SH.job+" · make change","Change from "+H.money(SH.o.paid)+" for "+H.money(SH.o.total)+" = "+H.money(SH.o.change),r.why,Math.min(3,Math.ceil(SH.lv/2)),1);CITY.log.push({ev:"change",ok:r.ok,given:H.sum(SH.hand),want:SH.o.change});
  if(r.ok){if(SH.tries===1)SH.firstC=true;finishCustomer(true,r.pro&&SH.tries===1)}
  else if(SH.tries<2){SH.hint=esc(r.why);SH.say=custLine(r.diff>0?"toomuch":"short");sfx("buzz");render()}
  else{SH.hand=H.fewest(SH.o.change);SH.hint="The change is "+H.money(SH.o.change)+": "+H.money(SH.o.paid)+" − "+H.money(SH.o.total)+". Here it is with the fewest bills and coins.";render();setTimeout(()=>{if(SH&&SH.step==="change")finishCustomer(false,false)},2200)}}
function finishCustomer(ok,pro){const first={total:SH.firstT,change:SH.firstC,pro};const rw=H.reward(SH.job,first);SH.cents+=rw.cents;SH.xp+=rw.xp;if(first.total&&first.change)SH.first++;if(pro)SH.pro++;
  SH.result=(first.total&&first.change?"Perfect! ":"Done. ")+"+"+H.money(rw.cents)+(first.total&&first.change?" (with a 50¢ tip)":"")+(pro?" · ⭐ Pro: fewest coins!":"");SH.say=custLine(first.total&&first.change?"happy":"ok");SH.step="thanks";try{const a=SH.c?SH.c.a:SH.cl&&SH.cl.a;if(a&&typeof charPose==="function")charPose(a,first.total&&first.change?"cheer":"wave",1400)}catch(_){}sfx("cash");render();releaseCustomer()}
function afterCustomer(){SH.n++;if(SH.n>=CUSTN){SH.step="done";payShift();render()}else nextCustomer()}
function payShift(){const j=SH.job,rec=ST.jobs[j]=ST.jobs[j]||{shifts:0,best:0,perfect:0};rec.shifts++;rec.best=Math.max(rec.best,SH.first);if(SH.first===CUSTN)rec.perfect++;
  ST.cash+=SH.cents;ST.earned+=SH.cents;ST.jar[j]=(ST.jar[j]||0)+SH.cents;save();giveXP(SH.xp,Math.round(SH.cents/100));
  if(SH.first>=4)rep(1,"great shift at "+H.JOBS[j].name);hud();CITY.log.push({ev:"paid",job:j,cents:SH.cents,xp:SH.xp,first:SH.first});
  try{confetti(P.x,P.fy+1.6,P.z)}catch(_){}storyEvent("shift",j)}
function summary(){const nl=Math.min(6,SH.lv+1);return `<div class="q">Shift complete! 🎉</div><div class="rc"><div><span>Customers served</span><span>${CUSTN}</span></div><div><span>Perfect (first try)</span><span>${SH.first} of ${CUSTN}</span></div><div><span>Pro change (fewest coins)</span><span>${SH.pro}</span></div><div><span>Pay + tips</span><span>${H.money(SH.cents)}</span></div><div><span>XP</span><span>+${SH.xp}</span></div></div>
  <div class="say">${esc(J().boss.replace(/^the /,"The "))}: ${SH.first>=4?"You're a natural! Come back any time.":SH.first>=2?"Nice work. Practice makes perfect!":"Thanks for the help! Counting up from the total makes change easier."}</div>
  <div class="sub">Next shift here: Level ${jobLevel(SH.job)} · ${esc(H.LEVELS[jobLevel(SH.job)].desc)}${nl>SH.lv?" (harder!)":""}</div><div class="row"><button class="alt" data-a="again">Work another shift</button><button class="go" data-a="close">Done ✔</button></div>`}
function endShift(again){const j=SH&&SH.job;SH0job=j;if(SH&&SH.step!=="done"&&SH.n>0){/* leaving early: keep the pay for customers already served */ST.cash+=SH.cents;ST.earned+=SH.cents;ST.jar[j]=(ST.jar[j]||0)+SH.cents;save();giveXP(SH.xp);hud()}
  releaseCustomer(true);if(CITY.back){P.x=CITY.back.x;P.z=CITY.back.z;CITY.back=null}SH=null;CITY.ui=null;HJ.style.display="none";CITY.cam=null;if(!again)storyEvent("shiftClosed",j)}
/* where you stand, where the customer stands, and the camera, for each job (world coordinates) */
function layout(j){if(CITY.LAYOUT&&CITY.LAYOUT[j])return CITY.LAYOUT[j]();const CL=ROOMS.clothing,w=(x,z)=>({x,z:MZ+z});
  if(j==="deli")return{me:{...w(-23.0,-7.9),yaw:0},cust:w(-23.0,-5.2),cam:[-28.4,2.7,MZ-3.3],look:[-22.7,1.35,MZ-6.9],buddy:w(-20.4,-8.0)};
  if(j==="toys")return{me:{...w(23.8,-7.9),yaw:0},cust:w(23.8,-5.2),cam:[28.2,2.7,MZ-3.3],look:[23.1,1.35,MZ-6.9],buddy:w(26.3,-8.0)};
  if(j==="cart")return{me:{...w(2.5,7.55),yaw:Math.PI},cust:w(2.5,4.85),cam:[6.6,2.7,MZ+3.0],look:[1.9,1.35,MZ+6.3],buddy:w(.7,7.55)};
  return{me:{x:CL.cx-1.4,z:CL.cz-6.25,yaw:0},cust:{x:CL.cx-1.4,z:CL.cz-3.85},cam:[CL.cx+2.8,2.55,CL.cz-2.1],look:[CL.cx-1.3,1.25,CL.cz-5.3],buddy:{x:CL.cx+2.4,z:CL.cz-4.2}}}
CITY.layout=layout;
/* customers: what they say */
const LINES={paying:o=>"Here you go! "+payWords(o.paid)+".",huh:()=>"Hmm, that doesn't look right. Can you check the total?",toomuch:()=>"Whoa, that's too much change! I want to be fair.",short:()=>"I think I'm missing some change.",happy:()=>["Thanks! Have a great day!","Perfect, thank you!","You're fast! Thanks!","Exactly right. See you tomorrow!"][Math.floor(Math.random()*4)],ok:()=>"Thanks for checking it carefully."};
const custLine=(k,o)=>LINES[k](o);
function payWords(c){const b=H.fewest(c).filter(d=>d>=100),coins=c%100,cnt={};b.forEach(d=>cnt[d]=(cnt[d]||0)+1);const nw=["","a","two","three","four","five"];
  const parts=Object.keys(cnt).sort((a,b)=>b-a).map(d=>(nw[cnt[d]]||cnt[d])+" $"+(d/100)+" bill"+(cnt[d]>1?"s":""));if(coins)parts.push(coins+"¢ in coins");return parts.join(" and ").replace(/^a/,"A")+" — that's "+H.money(c)}
/* a customer from the crowd walks up to the counter while you work */
let SHOPPER=null;/* the customer inside Mr. Sal's store (one hero model, loaded the first time you work there) */
function callCustomer(){if(!SH)return;const L=layout(SH.job);
  const free0=CROWD.filter(c=>!c.busy);
  if(SH.job==="clothes"||SH.job==="concession"||!free0.length){const sd=SH.job==="clothes"?1:L.cust.z>MZ?-1:1,go=a=>{if(!SH)return;SH.cl={a,x:L.cust.x+(SH.job==="clothes"?3:6),z:L.cust.z+(SH.job==="clothes"?4.5:.3*sd),tx:L.cust.x,tz:L.cust.z}};if(SHOPPER)go(SHOPPER);else loadChar(CHAR3D(["hero05","hero02","hero09"][Math.floor(Math.random()*3)]),1.75).then(a=>{SHOPPER=a;go(a)});return}
  const free=CROWD.filter(c=>!c.busy);if(!free.length)return;const c=free.sort((a,b)=>Math.abs(a.x-L.cust.x)-Math.abs(b.x-L.cust.x))[0];
  /* if they're far away, they come round the corner of the next building so you don't wait */if(Math.abs(c.x-L.cust.x)>9){c.x=L.cust.x+(c.x>L.cust.x?7:-7);c.z=L.cust.z-MZ+(L.cust.z>MZ?.9:-.9)}c.busy={x:L.cust.x,z:L.cust.z-MZ};SH.c=c}
function releaseCustomer(all){if(SH&&SH.c){SH.c.busy=null;SH.c=null}if(SH&&SH.cl){SH.cl.tx+=4;SH.cl.tz+=5;SH.cl.leave=true}if(all){CROWD.forEach(c=>c.busy=null);if(SHOPPER)SHOPPER.g.visible=false}}
/* the camera during a shift: behind the counter over your shoulder, looking at the customer */
function jobCam(){if(!SH)return null;const L=layout(SH.job),pos=new V3(...L.cam),look=new V3(...L.look);
  /* the side panel covers the right of the screen on wide screens: aim a little right so the counter sits in the open part */
  if(innerWidth>700){const f=look.clone().sub(pos).setY(0).normalize(),r=new V3(-f.z,0,f.x);look.addScaledVector(r,1.5*Math.min(1,(470/innerWidth)/.37))}return{pos,look}}
/* tiny sounds (Web Audio, no files) */
let AC=null;function sfx(k){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);const t=AC.currentTime;
  const P0={ding:[880,1320,.18],buzz:[180,140,.22],cash:[660,990,.3],whistle:[1800,2200,.35]}[k]||[440,440,.1];o.type=k==="buzz"?"square":"sine";o.frequency.setValueAtTime(P0[0],t);o.frequency.linearRampToValueAtTime(P0[1],t+P0[2]);g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+P0[2]+.05);o.start(t);o.stop(t+P0[2]+.06)}catch(_){}}
document.addEventListener("keydown",e=>{if(!SH||window.LUPLAYER&&LUPLAYER.isOpen())return;const k=e.key;if(SH.step==="total"){if(/^[0-9]$/.test(k)||k==="."){key(k);e.preventDefault()}else if(k==="Backspace"){key("⌫");e.preventDefault()}else if(k==="Enter"){enterTotal();e.preventDefault()}}
  else if(SH.step==="change"&&k==="Enter"){giveChange();e.preventDefault()}else if(SH.step==="thanks"&&(k==="Enter"||k===" ")){afterCustomer();e.preventDefault()}else if(k==="Escape")endShift();e.stopPropagation()},true);
window.HUSTLEUI={start:startShift,state:()=>SH,key,enterTotal,giveChange,give:d=>{if(SH){SH.hand.push(d);render()}},next:afterCustomer,end:endShift,levelOf:jobLevel};

/* ---------- 3. STORY: Chapter 1 "Block Party" ---------- */
const GOAL=6000;/* the new speaker costs $60 */
const MISSIONS=[
 {id:"news",title:"Big News",obj:"Talk to Theo on your block",at:()=>({area:"street",x:TH.x,z:TH.z,who:"theo"})},
 {id:"walk",title:"Market Street",obj:"Walk east to Market Street and find Marcia's Deli",at:()=>({area:"market",x:-23.4,z:MZ-4.9})},
 {id:"deli",title:"Lunch Rush",obj:"Work a shift at Marcia's Deli",at:()=>({area:"market",...spotPos("deli")}),job:"deli"},
 {id:"cart",title:"Cart Crew",obj:"Run Theo's family food cart",at:()=>({area:"market",...spotPos("cart")}),job:"cart"},
 {id:"toys",title:"Toy Town",obj:"Work the Toy Town register",at:()=>({area:"market",...spotPos("toys")}),job:"toys"},
 {id:"sal",title:"Sal's Big Sale",obj:"Work Mr. Sal's register in the Clothing Store (sale prices!)",at:()=>({area:"clothing",...spotPos("clothes")}),job:"clothes"},
 {id:"jar",title:"Count the Jar",obj:"Meet Theo at the Block Party stage",at:()=>({area:"market",x:STAGE.x,z:MZ+STAGE.z-3.6})},
 {id:"party",title:"Block Party!",obj:"Chapter 1 complete — enjoy the party!",at:()=>({area:"market",x:STAGE.x,z:MZ+STAGE.z-3.6})}];
CITY.MISSIONS=MISSIONS;
const cur=()=>MISSIONS[Math.min(ST.m,MISSIONS.length-1)];
function advance(to){ST.m=Math.max(ST.m,to);save();hud();const m=cur();toast("📱 New mission: "+m.title,"#ffd23f");CITY.log.push({ev:"mission",m:ST.m})}
function talk(npc,lines,then){CITY.lastTalk={npc,lines:lines.map(l=>typeof l==="string"?l:l.text)};if(window.CINEMA&&CINEMA.talk&&!CITY.noCine){try{if(CINEMA.talk(npc,lines,then))return}catch(_){}}if(then)then()}
function heroL(t){return{text:t,who:"hero"}}
function storyEvent(ev,arg){if(CITY.onStory&&CITY.onStory(ev,arg))return;
  if(ev==="shift"){const m=cur();if(m.job===arg){if(arg==="deli")talk("marcia_deli",["You're a natural behind the counter!","Here's your pay. Theo told me about the speaker. Every dollar counts!"],()=>advance(3));
      else if(arg==="cart")talk("theo",["We sold out of pretzels! My mom is going to be so happy.","Next stop: Toy Town. The Arcade Worker runs it now, and he's swamped."],()=>advance(4));
      else if(arg==="toys")talk("worker_toys",["Great counting! Not one penny off.","Mr. Sal is having a big sale back on your block. He'll need a cashier who knows fractions!"],()=>advance(5));
      else if(arg==="clothes")talk("sal",["Half off, a quarter off... you didn't miss a beat!","Go find Theo at the stage on Market Street. I think you have enough!"],()=>advance(6))}}
  if(ev==="arrive"&&arg==="market"&&ST.m===1)talk("marcia_deli",["You must be Theo's friend! Welcome to Market Street.","The lunch rush is starting and my cashier is out sick. Can you ring up orders and make change?",heroL("Sure! We're raising money for the block party speaker."),"Then let's get to work. Come behind the counter!"],()=>advance(2))}
function onArrive(a){if(a==="market"&&ST.m===1)setTimeout(()=>toast("👋 Ms. Marcia is waving at you from the deli!"),1200)}
/* story beats that start when you walk up to someone (so the camera is close, like a real cutscene) */
function proximityBeats(){if(CITY.ui||SH||QG||document.body.classList.contains("cnOn"))return;
  if(AREA==="market"&&ST.m===1&&!ST.seen.marcia&&Math.hypot(P.x+23.4,P.z-(MZ-5.2))<4.5){ST.seen.marcia=1;save();storyEvent("arrive","market")}
  if(AREA==="clothing"&&ST.m===5&&!ST.seen.sal){const p=spotPos("clothes");if(Math.hypot(P.x-p.x,P.z-p.z)<4.5){ST.seen.sal=1;save();talk("sal",["Welcome back! Today is my big sale.","Some things are half off, some are a quarter off. Can you work the register?",heroL("Fractions of money? I can do that!"),"Find the sale price first, then count back the change."])}}}
/* mission 1: Theo tells you about the party (when you walk up to him, or right away the first time the city is opened) */
function newsScene(){talk("theo",["Did you hear? Saturday is the Market Street Block Party!","But the DJ's speaker broke. A new one costs $60.","If we work some side jobs on Market Street, we can raise the money!",heroL("Let's do it! Where's Market Street?"),"Just walk east, past the arcade. Follow the yellow marker!"],()=>{advance(1)})}
/* mission 7: count the jar, a two-step word problem with your real earnings */
function jarTask(){const amts=["deli","cart","toys","clothes"].map(j=>ST.jar[j]||0),tot=amts.reduce((a,b)=>a+b,0);const need=GOAL;
  const q1={q:`You earned ${amts.map(H.money).join(", ")} at the four jobs. How much is in the jar altogether?`,a:tot};
  const q2=tot>=need?{q:`The speaker costs ${H.money(need)}. How much money is left over after you buy it?`,a:tot-need}:{q:`The speaker costs ${H.money(need)}. How much more do you need?`,a:need-tot};
  return{amts,tot,need,qs:[q1,q2]}}
function openJar(){const J0=jarTask();let i=0,tries=0,typed="";CITY.ui="jar";HJ.style.display="flex";try{document.exitPointerLock()}catch(_){}
  const draw=(msg)=>{const q=J0.qs[i];PN.innerHTML=`<h3>🫙 Count the Jar</h3><div class="sub">Mission 7 · Multi-step word problem (4.OA.A.3, 4.MD.A.2)</div><div class="say">Theo: ${esc(q.q)}</div><div class="scr">$${esc(typed||"0")}</div>${msg?`<div class="hint">${msg}</div>`:""}
    <div class="kp">${["7","8","9","⌫","4","5","6",".","1","2","3","0"].map(k=>`<button data-k="${k}">${k}</button>`).join("")}</div><div class="row"><button class="go" data-a="ok">Check ✔</button></div>`;
    PN.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==="⌫")typed=typed.slice(0,-1);else if(k==="."){if(!typed.includes("."))typed+=(typed?"":"0")+"."}else if(typed.length<7)typed+=k;draw(msg)});
    PN.querySelector("[data-a=ok]").onclick=check};
  const check=()=>{const v=H.parseMoney(typed),q=J0.qs[i];tries++;if(tries===1)evid("addsub",v===q.a,"savings jar · budget",(q.q||"")+" = "+H.money(q.a),null,2,1);CITY.log.push({ev:"jar",i,typed:v,want:q.a});
    if(v===q.a){sfx("ding");giveXP(tries===1?15:8);i++;tries=0;typed="";if(i>=J0.qs.length){HJ.style.display="none";CITY.ui=null;
        if(J0.tot>=J0.need){ST.cash-=J0.need;save();hud();party()}else{talk("theo",["We're close! Let's work a few more shifts, then come back to the stage."]);}return}draw("✔ Right! Next question:")}
    else if(tries<2){sfx("buzz");typed="";draw(i===0?"Add the four amounts. Line up the decimal points: dollars under dollars, cents under cents.":"Subtract: "+(J0.tot>=J0.need?H.money(J0.tot)+" − "+H.money(J0.need):H.money(J0.need)+" − "+H.money(J0.tot))+".")}
    else{sfx("buzz");typed="";const ans=H.money(q.a);i===0?draw(`It's ${ans}: ${J0.amts.map(H.money).join(" + ")} = ${ans}. Type ${ans} to keep going.`):draw(`It's ${ans}. Type ${ans} to keep going.`)}};
  draw()}
CITY.jar=jarTask;CITY.openJar=openJar;
/* the finale */
function party(){ST.done=true;ST.m=7;save();hud();STAGE.spk.forEach(o=>o.visible=true);CITY.partyT=now();giveXP(100,25);rep(2,"you saved the Block Party!");
  talk("theo",["We did it! The new speaker is here!",heroL("Every shift, every customer, every penny counted."),"Look, everybody's coming! Even Brock!","Chapter 1 complete. You're officially a Market Street hero!"],()=>{toast("🏆 Chapter 1 complete: Block Party Hero","#ffd23f");try{confetti(P.x,P.fy+2,P.z)}catch(_){}})}
CITY.party=party;


/* ---------- 6. SPEND BLOCK BUCKS: be the customer (you add it up and check your own change) ---------- */
const STORES={pizza:{name:"Pizza",icon:"🍕",x:0,z:-6.9,items:[["Cheese slice",275,"🍕"],["Pepperoni slice",325,"🍕"],["Garlic knots",190,"🧄"],["Soda",125,"🥤"]]},
  bakery:{name:"Bakery",icon:"🧁",x:-30,z:-6.9,items:[["Cupcake",185,"🧁"],["Cookie",95,"🍪"],["Black-and-white cookie",240,"🍪"],["Hot cocoa",210,"☕"]]},
  sneakers:{name:"Sneakers",icon:"👟",x:40,z:-6.9,items:[["Neon laces",350,"🎀"],["Sneaker keychain",425,"🔑"],["Poster of the block",600,"🖼️"],["Wristband",175,"⌚"]]}};
function openStore(id){if(SH||CITY.ui)return;const st=STORES[id];let cart=[],step="pick",typed="",tries=0,paid=0,msg="";CITY.ui="store";HJ.style.display="flex";try{document.exitPointerLock()}catch(_){}
  const tot=()=>cart.reduce((a,i)=>a+st.items[i][1],0);
  const draw=()=>{let h=`<h3>${st.icon} ${esc(st.name)} — you're the customer</h3><div class="sub">You have ${H.money(ST.cash)} in Block Bucks. Pick up to 3 things, then pay.</div>`;
    if(step==="pick"){h+=`<div class="tray" style="grid-template-columns:1fr 1fr">${st.items.map((it,i)=>`<button data-i="${i}">${it[2]} ${esc(it[0])}<br><b>${H.money(it[1])}</b></button>`).join("")}</div>
      <div class="hand">${cart.length?cart.map((i,k)=>`<span data-k="${k}">${st.items[i][2]} ${esc(st.items[i][0])}</span>`).join(""):'<i style="opacity:.6">Nothing picked yet</i>'}</div>${msg?`<div class="hint">${msg}</div>`:""}
      <div class="row"><button class="alt" data-a="x">Leave</button><button class="go" data-a="pay" ${cart.length?"":"disabled"}>Go pay ✔</button></div>`}
    else{h+=`<div class="rc">${cart.map(i=>`<div><span>${esc(st.items[i][0])}</span><span>${H.money(st.items[i][1])}</span></div>`).join("")}${step==="change"?`<div style="border-top:2px solid #14123a;margin-top:4px;padding-top:4px"><b>TOTAL</b><b>${H.money(tot())}</b></div>`:""}</div>
      <div class="q">${step==="total"?"The cashier waits: what's your total?":`You pay with ${H.money(paid)}. How much change should you get back?`}</div><div class="scr">$${esc(typed||"0")}</div>${msg?`<div class="hint">${msg}</div>`:""}
      <div class="kp">${["7","8","9","⌫","4","5","6",".","1","2","3","0"].map(k=>`<button data-n="${k}">${k}</button>`).join("")}</div><div class="row"><button class="alt" data-a="x">Leave</button><button class="go" data-a="ok">Check ✔</button></div>`}
    PN.innerHTML=h;PN.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{if(cart.length<3)cart.push(+b.dataset.i);msg="";draw()});PN.querySelectorAll(".hand [data-k]").forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.k,1);draw()});
    PN.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{const k=b.dataset.n;if(k==="⌫")typed=typed.slice(0,-1);else if(k==="."){if(!typed.includes("."))typed+=(typed?"":"0")+"."}else if(typed.length<7)typed+=k;draw()});
    const on=(a,f)=>{const b=PN.querySelector(`[data-a=${a}]`);if(b)b.onclick=f};on("x",close);on("pay",()=>{if(tot()>ST.cash){msg=`That's ${H.money(tot())}, but you only have ${H.money(ST.cash)}. Put something back, or work a shift to earn more!`;draw();return}step="total";typed="";tries=0;msg="";draw()});on("ok",check)};
  const close=()=>{HJ.style.display="none";CITY.ui=null};
  const check=()=>{const v=H.parseMoney(typed),want=step==="total"?tot():paid-tot();tries++;if(tries===1)evid("addsub",v===want,st.name+" · shopping "+(step==="total"?"total":"change"),(step==="total"?"Total ":"Change ")+"= "+H.money(want),null,2,1);CITY.log.push({ev:"buy",step,typed:v,want});
    if(v===want){sfx("ding");if(tries===1)giveXP(4);if(step==="total"){paid=[100,500,1000,2000,5000].find(b=>b>tot())||Math.ceil((tot()+1)/1000)*1000;step="change";typed="";tries=0;msg="";draw()}
      else{ST.cash-=tot();cart.forEach(i=>{const n=st.items[i][0];ST.bag=ST.bag||{};ST.bag[n]=(ST.bag[n]||0)+1});save();hud();sfx("cash");toast(`🛍️ Bought ${cart.length} thing${cart.length>1?"s":""} at ${st.name}!`);try{confetti(P.x,P.fy+1.6,P.z)}catch(_){}close()}}
    else{sfx("buzz");typed="";msg=tries<2?(step==="total"?"Add the prices: dollars with dollars, cents with cents.":"Count up from "+H.money(tot())+" to "+H.money(paid)+"."):"It's "+H.money(want)+". Type "+H.money(want)+" to keep going.";draw()}};
  draw()}
CITY.openStore=openStore;CITY.STORES=STORES;

/* ---------- interactions: walk-ups for the jobs, the arch, the stage, Theo's news ---------- */
const _int=interactions;interactions=function(){const L=_int();if(QG||CITY.ui||SH)return L;const add=[];
  if(AREA==="market"){for(const j of ["deli","cart","toys"]){const p=spotPos(j);add.push({type:"city",x:p.x,z:p.z,r:2.1,label:unlocked(j)?JOBSPOT[j].label:"🔒 "+H.JOBS[j].name+" — keep going in the story",fn:()=>startShift(j)})}
    for(const k of ["deli","toys"]){const d=DESK[k];add.push({type:"city",x:d.x+1.4,z:MZ+d.z+1.1,r:1.2,label:"Press E — open the register",fn:()=>registerTouch(k)})}
    if(ST.m>=6)add.push({type:"city",x:STAGE.x,z:MZ+STAGE.z-3.6,r:2.6,label:ST.done?"Press E — dance at the Block Party 🎉":"Press E — count the money jar with Theo 🫙",fn:()=>ST.done?dance():talk("theo",["Let's count the jar! We need $60 for the speaker."],openJar)})}
  if(AREA==="clothing"&&(unlocked("clothes"))){const p=spotPos("clothes");add.push({type:"city",x:p.x,z:p.z,r:1.6,label:JOBSPOT.clothes.label,fn:()=>startShift("clothes")})}
  /* Theo's news goes last so it never takes E away from a prop or door next to you */
  const late=AREA==="street"&&ST.m===0&&Math.hypot(P.x-TH.x,P.z-TH.z)<3?[{type:"city",x:TH.x,z:TH.z,r:3,label:"Press E — Theo has big news! 📱",fn:newsScene}]:[];
  return add.concat(L,late)};
const _try=tryDoor;tryDoor=function(){const d=nearDoor;if(d&&d.type==="city")return d.fn();return _try()};
/* touching a register that isn't yours (when you're not working) costs XP; the shopkeeper says so */
function registerTouch(k){const s=KEEP[k];giveXP(-10);rep(-1,"that's not your register");pop("−10 XP","#ff6b3b");sfx("buzz");talk(k==="deli"?"marcia_deli":"worker_toys",["Hey! That's not yours to open. Ask to work a shift and I'll show you how it's done."])}
function dance(){try{confetti(P.x,P.fy+2,P.z)}catch(_){}toast("🎶 Everybody's dancing!");CITY.partyT=now()}

/* ---------- 5. RULES: crosswalk ---------- */
let lastJay=0;
function crossRules(dt,t){SIG.t+=dt;const cyc=SIG.t%16;const walk=cyc>10;if(walk!==SIG.walk){SIG.walk=walk;SIG.heads.forEach(m=>{m.material.map=m.material.emissiveMap=walk?SIG.tw:SIG.ts;m.material.needsUpdate=true})}
  const lx=P.x,lz=P.z-MZ,inRoad=Math.abs(lz)<3.7,onCross=Math.abs(lx+6)<1.9;
  for(const c of CARS){/* stop at the line on WALK, and always stop for a person ahead */const ahead=c.v>0?c.x+2.6:c.x-2.6,dir=Math.sign(c.v0),stopX=-6-dir*3.2;
    let want=c.v0;if(SIG.walk&&(dir>0?c.x<stopX&&ahead>stopX-1.2:c.x>stopX&&ahead<stopX+1.2))want=0;
    const px=(P.x-c.x)*dir;if(Math.abs(lz-c.z)<1.6&&px>-3&&px<6.5)want=0;
    c.v+=(want-c.v)*Math.min(1,dt*(want===0?6:1.5));c.x+=c.v*dt;if(c.x>62)c.x=-62;if(c.x<-62)c.x=62;c.m.position.set(c.x,0,c.z);c.m.rotation.y=c.v0>0?0:Math.PI}
  if(inRoad&&P.onG){const jay=!onCross;const red=onCross&&!SIG.walk&&CARS.some(c=>Math.abs(c.x-P.x)<14);if((jay||red)&&t-lastJay>9000){lastJay=t;ST.strikes++;save();giveXP(-5);rep(-1,jay?"jaywalking":"crossing on STOP");sfx("whistle");pop("−5 XP","#ff6b3b");
      toast(jay?"🚸 Use the crosswalk! −5 XP":"✋ Wait for WALK! −5 XP","#ff9a6b");CITY.log.push({ev:"jay",jay})}}}

/* ---------- 4. HUD: minimap, objective, wallet, rep, phone ---------- */
function HUDCSS(){return `#cityhud{position:fixed;right:12px;top:64px;z-index:30;display:flex;flex-direction:column;align-items:flex-end;gap:6px;pointer-events:none;font-family:'Trebuchet MS',system-ui,sans-serif}
#cityhud canvas{width:150px;height:150px;border-radius:50%;border:4px solid #14123a;box-shadow:0 4px 14px rgba(0,0,0,.35);background:#2a2f3a}
#cityhud .chip{background:rgba(20,18,58,.88);color:#fff;border-radius:14px;padding:5px 10px;font:800 14px 'Trebuchet MS',sans-serif;white-space:nowrap}
#cityhud .obj{max-width:260px;white-space:normal;text-align:right;background:rgba(255,210,63,.95);color:#14123a}
#cityhud .ph{pointer-events:auto;cursor:pointer;background:#14123a;color:#fff;border:0;border-radius:14px;padding:7px 12px;font:800 14px 'Trebuchet MS',sans-serif;box-shadow:0 3px 0 #000}
#citytoast{position:fixed;left:50%;top:86px;transform:translateX(-50%);z-index:62;background:#14123a;color:#ffd23f;font:900 18px 'Trebuchet MS',sans-serif;padding:9px 16px;border-radius:16px;opacity:0;transition:opacity .3s;pointer-events:none;text-align:center;max-width:90vw}
#cityphone{position:fixed;right:16px;top:64px;z-index:61;width:min(330px,92vw);max-height:80vh;overflow:auto;background:#14123a;color:#fff;border-radius:26px;padding:16px;display:none;box-shadow:0 10px 40px rgba(0,0,0,.5);font-family:'Trebuchet MS',system-ui,sans-serif}
#cityphone h4{margin:6px 0 4px;color:#ffd23f}#cityphone .it{background:#231f5c;border-radius:12px;padding:8px 10px;margin:6px 0;font-size:14px}#cityphone .it.done{opacity:.55}#cityphone .it.now{outline:2px solid #ffd23f}
#cityphone button{font:800 13px 'Trebuchet MS';border:0;border-radius:10px;padding:6px 10px;margin-top:6px;cursor:pointer;background:#ffd23f;color:#14123a}
@media (max-width:700px){#cityhud{top:56px;right:6px;gap:4px}#cityhud canvas{width:96px;height:96px}#cityhud .chip{font-size:12px;padding:4px 8px}#cityhud .obj{max-width:150px;font-size:11px}#cityhud .ph{font-size:12px;padding:5px 9px}#citytoast{top:40%;font-size:16px}}`}
const HUD=document.createElement("div");HUD.id="cityhud";HUD.innerHTML='<canvas width="300" height="300"></canvas><div class="chip"><span data-h="cash"></span> · <span data-h="rep"></span></div><div class="chip obj" data-h="obj"></div><button class="ph" data-h="ph">📱 Phone (J)</button>';document.body.appendChild(HUD);
const MAP=HUD.querySelector("canvas"),MC=MAP.getContext("2d");
const TO=document.createElement("div");TO.id="citytoast";document.body.appendChild(TO);
function toast(t,col){TO.textContent=t;TO.style.color=col||"#ffd23f";TO.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>TO.style.opacity=0,2600)}
CITY.toast=toast;
const stars=n=>`<span style="color:#ffd23f">${"★".repeat(n)}</span><span style="color:#6b6790">${"★".repeat(5-n)}</span>`;
function hud(){HUD.querySelector("[data-h=cash]").textContent="💵 "+H.money(ST.cash);HUD.querySelector("[data-h=rep]").innerHTML=stars(ST.rep);HUD.querySelector("[data-h=cash]").parentNode.title="Block Bucks and Block Rep";
  const m=cur();HUD.querySelector("[data-h=obj]").textContent=(ST.done?"🏆 ":"▶ ")+m.title+": "+m.obj+(ST.m===6&&ST.earned<GOAL?" (you have "+H.money(ST.earned)+" of $60.00)":"")}
HUD.querySelector("[data-h=ph]").onclick=()=>phone();
const PH=document.createElement("div");PH.id="cityphone";document.body.appendChild(PH);
function phone(open){const show=open!=null?open:PH.style.display!=="block";PH.style.display=show?"block":"none";if(!show)return;
  PH.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><b>📱 Phone</b><button data-a="x">✕</button></div>
   <h4>Chapter 1 · Block Party</h4>${MISSIONS.map((m,i)=>`<div class="it ${i<ST.m||ST.done&&i<=ST.m?"done":i===ST.m?"now":""}">${i<ST.m||ST.done?"✅":i===ST.m?"▶":"🔒"} <b>${esc(m.title)}</b><br><span style="opacity:.8">${i<=ST.m?esc(m.obj):"???"}</span></div>`).join("")}
   <h4>Side jobs</h4>${Object.values(H.JOBS).map(j=>{const r=ST.jobs[j.id]||{};return `<div class="it">${j.icon} <b>${esc(j.name)}</b><br>${unlocked(j.id)?`Level ${jobLevel(j.id)} · ${r.shifts||0} shifts · best ${r.best||0}/5<br><button data-w="${j.id}">📍 Set waypoint</button>`:"🔒 Opens in the story"}</div>`}).join("")}
   <h4>My stuff</h4><div class="it">${Object.keys(ST.bag||{}).length?Object.entries(ST.bag).map(([n,c])=>esc(n)+(c>1?" ×"+c:"")).join(", "):"Nothing yet. Spend Block Bucks at the Pizza, Bakery or Sneakers shops on Market Street."}</div>
   <h4>Wallet</h4><div class="it">💵 ${H.money(ST.cash)} Block Bucks · earned ${H.money(ST.earned)} in all<br>Block Rep ${stars(ST.rep)}<br><span style="opacity:.8">Rep goes up for great shifts and missions, down for jaywalking or touching a register that isn't yours.</span></div>`;
  PH.querySelector("[data-a=x]").onclick=()=>phone(false);PH.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{CITY.way={job:b.dataset.w};toast("📍 Waypoint set: "+H.JOBS[b.dataset.w].name);phone(false)})}
document.addEventListener("keydown",e=>{if(SH||CITY.ui)return;const a=document.activeElement;if(a&&/input|textarea/i.test(a.tagName))return;if(e.key==="j"||e.key==="J"){phone();e.preventDefault()}});
/* where the yellow marker should be right now: the mission target, or the way out of the area you're in */
function target(){let t;if(CITY.way&&!(ST.m<6&&cur().job===CITY.way.job)){const j=CITY.way.job,p=spotPos(j);t={area:JOBSPOT[j].area,x:p.x,z:p.z};if(AREA===t.area&&Math.hypot(P.x-t.x,P.z-t.z)<2.5)CITY.way=null}else t=cur().at();
  if(!t)return null;if(t.area===AREA)return t;
  if(AREA==="street"){if(t.area==="market")return{area:"street",x:56.5,z:0,via:1};if(t.area==="clothing"){const d=DOORS.filter(d=>d.kind==="clothing").sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];return d?{area:"street",x:d.x,z:d.z,via:1}:null}}
  if(AREA==="street"&&t.area==="uptown")return{area:"street",x:56.5,z:0,via:1};
  if(AREA==="market")return t.area==="uptown"?{area:"market",x:MW/2-2.2,z:MZ,via:1}:{area:"market",x:-MW/2+1.3,z:MZ,via:1};
  const R0=ROOMS[AREA];if(R0){const ex=(R0.exits||[]).find(e=>e.to==="street")||(R0.exits||[])[0]||R0.exit;return ex?{area:AREA,x:ex.x,z:ex.z,via:1}:null}return null}
CITY.target=target;
/* 3D marker: a glowing ring + beam + bobbing arrow */
const MK=new T.Group();{const mm=new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.55,depthWrite:false});const ring=new T.Mesh(new T.CylinderGeometry(1.1,1.1,.08,32,1,true),mm);ring.position.y=.1;
 const beam=new T.Mesh(new T.CylinderGeometry(.9,1.1,5,24,1,true),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide}));beam.position.y=2.5;
 const arr=new T.Mesh(new T.ConeGeometry(.35,.7,4),new T.MeshBasicMaterial({color:0xffd23f}));arr.rotation.x=Math.PI;arr.position.y=3.2;MK.add(ring,beam,arr);MK.userData.arr=arr}S.add(MK);
/* minimap: the block you're in, buildings, roads, you, Theo, the marker */
function drawMap(t){const W=300,c=MC,sc=AREA==="market"||AREA==="street"?2.3:6;c.clearRect(0,0,W,W);c.save();c.beginPath();c.arc(150,150,148,0,7);c.clip();c.fillStyle="#3a3f4b";c.fillRect(0,0,W,W);
  c.translate(150,150);c.rotate(camYaw+Math.PI);/* map turns with the camera so "up" is where you're looking */
  const cz=AREA==="market"?MZ:AREA==="street"?0:(ROOMS[AREA]?ROOMS[AREA].cz:0),cx0=AREA==="street"||AREA==="market"?0:(ROOMS[AREA]?ROOMS[AREA].cx:0);
  const X=x=>(x-P.x)*sc,Z=z=>(z-P.z)*sc;
  if(AREA==="street"||AREA==="market"){const half=AREA==="street"?60:MW/2;c.fillStyle="#22252c";c.fillRect(X(-half-8),Z(cz-4),(half*2+16)*sc,8*sc);c.fillStyle="#9a958c";c.fillRect(X(-half),Z(cz-9),half*2*sc,5*sc);c.fillRect(X(-half),Z(cz+4),half*2*sc,5*sc);
    c.fillStyle="#8d4b3b";const blds=AREA==="street"?[...Array(12)].map((_,i)=>-55+i*10):null;
    if(AREA==="street")blds.forEach(x=>{c.fillRect(X(x-4.8),Z(-19),9.6*sc,10*sc);c.fillRect(X(x-4.8),Z(9),9.6*sc,10*sc)});
    else{SOUTH.forEach(([k,x])=>{c.fillStyle=SHOPS[k]?SHOPS[k][1]:"#8d4b3b";c.fillRect(X(x-4.8),Z(MZ-19),9.6*sc,10*sc)});NORTH.forEach(([k,x])=>{c.fillStyle=SHOPS[k]?SHOPS[k][1]:"#8d4b3b";c.fillRect(X(x-4.8),Z(MZ+9),9.6*sc,10*sc)});c.fillStyle="#b9a58a";c.fillRect(X(25),Z(MZ+9),20*sc,10*sc);
      c.fillStyle="#fff";for(let i=0;i<5;i++)c.fillRect(X(-7.6),Z(MZ-3.5+i*1.6),3.2*sc,.6*sc);CARS.forEach(k=>{c.fillStyle="#ffc81e";c.fillRect(X(k.x-2),Z(MZ+k.z-.9),4*sc,1.8*sc)})}
    if(AREA==="street"){c.fillStyle="#c8102e";c.fillRect(X(56),Z(-4),3*sc,8*sc)}}
  else{const R0=ROOMS[AREA];if(R0){c.fillStyle="#5a4f63";c.fillRect(X(cx0-(R0.w||18)/2),Z(cz-(R0.d||16)/2),(R0.w||18)*sc,(R0.d||16)*sc)}}
  const tg=target();if(tg&&tg.area===AREA){c.fillStyle="#ffd23f";c.beginPath();c.arc(X(tg.x),Z(tg.z),9,0,7);c.fill();c.strokeStyle="#14123a";c.lineWidth=3;c.stroke()}
  c.fillStyle="#2bd9ff";c.beginPath();c.arc(X(TH.x),Z(TH.z),6,0,7);c.fill();c.restore();
  /* you: arrow in the middle, pointing where you face */
  c.save();c.translate(150,150);c.rotate(-(P.yaw-camYaw-Math.PI)+Math.PI);c.fillStyle="#ffffff";c.strokeStyle="#14123a";c.lineWidth=3;c.beginPath();c.moveTo(0,-14);c.lineTo(10,11);c.lineTo(0,5);c.lineTo(-10,11);c.closePath();c.fill();c.stroke();c.restore();
  /* off-map marker: an arrow on the rim pointing at it */
  if(tg&&tg.area===AREA){const dx=(tg.x-P.x)*sc,dz=(tg.z-P.z)*sc,a=Math.atan2(dz,dx)+camYaw+Math.PI,d=Math.hypot(dx,dz);if(d>130){c.save();c.translate(150+Math.cos(a)*128,150+Math.sin(a)*128);c.rotate(a+Math.PI/2);c.fillStyle="#ffd23f";c.beginPath();c.moveTo(0,-12);c.lineTo(9,6);c.lineTo(-9,6);c.closePath();c.fill();c.restore()}}
  c.fillStyle="#fff";c.font="900 22px Trebuchet MS";c.textAlign="center";c.fillText(AREA==="market"?"MARKET ST":AREA==="street"?"YOUR BLOCK":((CITY.ROOMDEF&&/^shop_/.test(AREA)&&CITY.ROOMDEF[AREA.slice(5)])?CITY.ROOMDEF[AREA.slice(5)].name:(AREA||"")).toUpperCase(),150,288)}

/* ---------- per-frame ---------- */
let mapT=0;
const _ug=updateGame;updateGame=function(dt,t){_ug(dt,t);
  HUD.style.display=CITY.hidden||document.body.classList.contains("cnOn")?"none":"flex";
  /* seamless edges: walk off the east end of the block into Market Street, off the west end of Market Street back */
  if(!QG&&!CITY.ui&&!SH){if(AREA==="street"&&P.x>57.3&&Math.abs(P.z)<5)toMarket();else if(AREA==="market"&&P.x<-MW/2+1.6)toBlock()}
  proximityBeats();
  if(AREA==="market"){crossRules(dt,t);
    for(const c of CROWD){const a=c.a;let mv=false,yaw;if(c.busy){const dx=c.busy.x-c.x,dz=c.busy.z-c.z,d=Math.hypot(dx,dz);if(d>.15){const s=Math.min(1.6*dt,d);c.x+=dx/d*s;c.z+=dz/d*s;mv=true;yaw=Math.atan2(dx,dz)}else yaw=c.busy.party?0:Math.atan2(P.x-c.x,P.z-MZ-c.z)}
      else{if(Math.abs(c.z)<5.6||Math.abs(c.z)>7.6){const tz=c.z>0?6.2:-6.2;c.z+=(tz-c.z)*Math.min(1,dt*1.5)}c.x+=c.d*1.25*dt;if(c.x>44)c.d=-1;if(c.x<-44)c.d=1;mv=true;yaw=c.d>0?Math.PI/2:-Math.PI/2}
      a.g.position.set(c.x,.12,c.z);turn(a,yaw,dt);step(a,mv,dt,1.6*1.6)}
    for(const k in KEEP){const s=KEEP[k];if(s.a){s.a.g.position.set(s.x,.12,s.z);turn(s.a,Math.atan2(P.x-s.x,P.z-MZ-s.z),dt);step(s.a,false,dt)}}

    if(ST.done){CROWD.forEach((c,i)=>{if(!c.busy||c.busy.party)c.busy={party:1,x:STAGE.x-3+i*2,z:STAGE.z-4.2-(i%2)*1.2}});CROWD.forEach(c=>{if(c.busy&&c.busy.party&&Math.hypot(c.busy.x-c.x,c.busy.z-c.z)<.2&&typeof charPose==="function")charPose(c.a,"cheer",300)})}
    if(CITY.partyT){const k=(t-CITY.partyT)/1000;STAGE.lights.forEach((b,i)=>b.material.emissiveIntensity=1+Math.sin(k*6+i)*.8);STAGE.spk.forEach((o,i)=>o.scale.setScalar(1+Math.max(0,Math.sin(k*12+i))*.05))}}
  if(SH){const L=layout(SH.job);P.x=L.me.x;P.z=L.me.z;P.yaw=L.me.yaw;if(L.buddy){TH.x=L.buddy.x;TH.z=L.buddy.z}try{PR.style.display="none"}catch(_){}
    const c=SH.cl;if(c&&c.a){const a=c.a;a.g.visible=AREA===(SH.job==="clothes"?"clothing":SH.job==="concession"?"uptown":"market");if(!a.g.parent||a.g.parent!==S)S.add(a.g);const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz),mv=d>.12;if(mv){const k=Math.min(1.8*dt,d);c.x+=dx/d*k;c.z+=dz/d*k}a.g.position.set(c.x,supportAt(c.x,c.z,.2),c.z);turn(a,mv?Math.atan2(dx,dz):Math.atan2(P.x-c.x,P.z-c.z),dt);step(a,mv,dt,1.8*1.6);if(c.leave&&!mv)a.g.visible=false}}
  else if(SHOPPER)SHOPPER.g.visible=false;
  /* yellow marker */
  const tg=(ST.done&&!CITY.way)?null:target();MK.visible=!!tg&&!SH&&!CITY.ui&&!document.body.classList.contains("cnOn");if(MK.visible){MK.position.set(tg.x,0,tg.z);MK.userData.arr.position.y=3.1+Math.sin(t/300)*.25;MK.rotation.y=t/900}
  if(t-mapT>100){mapT=t;drawMap(t)}};
const _gc=gameCam;gameCam=function(dt){const jc=jobCam();if(jc&&!document.body.classList.contains("cnOn")){cam.position.lerp(jc.pos,Math.min(1,dt*4));cam.lookAt(jc.look);return true}return _gc(dt)};
const _blk=BLOCKIN;BLOCKIN=()=>_blk()||!!SH||!!CITY.ui;
hud();
/* first time in the city: the story starts by itself (skipped in automated browsers unless a test asks) */
if(ST.m===0&&!ST.seen.intro&&!(navigator.webdriver&&!window.__cityTest))setTimeout(()=>{if(ST.m===0&&!ST.seen.intro&&AREA==="street"&&!QG){ST.seen.intro=1;save();toast("📱 New mission: Big News — Theo has something to tell you!");setTimeout(()=>{if(ST.m===0&&AREA==="street"&&!QG&&!CITY.ui&&!document.body.classList.contains("cnOn"))newsScene()},2500)}},6000);
CITY.api={evid,cur,advance,talk,heroL,jobLevel,unlocked,layout,mergeStatic,mt,ctex,giveXP,toast,sfx,openStore,HJ,PN,esc,rep,stars,SHOPS,SOUTH,NORTH,save:()=>save(),st:()=>ST,startShift,storyEvent,advance,newsScene,hud,drawMap,toMarket,toBlock,crossRules,CARS,SIG,CROWD,KEEP,STAGE,G};
})();
