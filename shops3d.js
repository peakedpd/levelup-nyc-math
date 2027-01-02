"use strict";
/* =====================================================================
   LevelUp shops3d.js: walk-in interiors for every Market Street storefront (loaded after city3d.js).
   Each shop is a real 3D room you enter through its front door: Marcia's Deli, Toy Town, Pizza, Bakery,
   Laundromat, Sneakers. Everything you can see is built from shapes (shelves stocked item by item, glass cases,
   glowing fridges, ovens, washers, a toy train), merged by material so Chromebooks stay smooth.
   Press E on things: they do something (doors swing, the train runs, washers spin, the oven roars) and most ask a
   short math question about what you're looking at (hustle_core.js HUSTLE.moment, checked by tools/verify_hustle.js).
   The counters sell things for Block Bucks (you add up your total and your change).
   ===================================================================== */
(function(){
if(!window.CITY||!CITY.api||!window.HUSTLE)return;
const H=HUSTLE,A=CITY.api,MZ=CITY.MZ,V3=T.Vector3,mt=A.mt,now=()=>performance.now();
const W=16,D=12,HT=4.4;
const ROOMDEF={
 deli:{cz:1100,name:"Marcia's Deli",wall:0xf2e6cf,floor:["#f4f1ea","#2c2f33"],sign:"#c8102e"},
 toys:{cz:1130,name:"Toy Town",wall:0xdcecff,floor:["#ffd23f","#2bd9ff"],sign:"#1f5fd0"},
 pizza:{cz:1160,name:"Pizza Shop",wall:0xf6ead2,floor:["#f4f1ea","#c8102e"],sign:"#1d8a3a"},
 bakery:{cz:1190,name:"Corner Bakery",wall:0xffeef4,floor:["#fff7ef","#f2b7cf"],sign:"#e46aa0"},
 laundromat:{cz:1220,name:"Laundromat",wall:0xe8f2ff,floor:["#dfe6ee","#b9c3cf"],sign:"#6a3fb0"},
 sneakers:{cz:1250,name:"Sneaker Store",wall:0x2c2f36,floor:["#3a3f4b","#2a2f3a"],sign:"#111111"}};
CITY.ROOMDEF=ROOMDEF;
const TICK={};/* per-room animations */
const PROPS={};/* per-room interactive spots */
const KEEPIN=new Set();
/* ---------- small building kit (local coordinates inside a room group) ---------- */
const bx=(g,w,h,d,c,x,y,z,solid=1,o)=>box(g,w,h,d,typeof c==="number"?mt(c,o):c,x,y,z,solid);
function cyl(g,r,h,c,x,y,z,o,seg=16){const m=new T.Mesh(new T.CylinderGeometry(r,r,h,seg),typeof c==="number"?mt(c,o):c);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function ball(g,r,c,x,y,z,o){const m=new T.Mesh(new T.SphereGeometry(r,12,10),typeof c==="number"?mt(c,o):c);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
const rnd=(()=>{let s=12345;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
/* wall shelf: frame + boards, each board stocked with little products (boxes, cans, rounds) */
function shelf(g,x,z,w,ry,rows,cols,stock){const s=new T.Group();s.position.set(x,0,z);s.rotation.y=ry;g.add(s);const wood=mt(0x8a5a32,{roughness:.8});
  bx(s,w,2.4,.12,wood,0,1.2,-.28);[-w/2,w/2].forEach(px=>bx(s,.08,2.4,.6,wood,px,1.2,0));
  for(let r=0;r<rows;r++){const y=.35+r*(2/rows);bx(s,w,.06,.6,wood,0,y,0,0);for(let c=0;c<cols;c++){const px=-w/2+(c+.5)*w/cols;stock(s,px,y+.03,r,c)}}return s}
/* glass case: wood base, glass box (kept separate so it stays see-through), items inside */
function glassCase(g,x,z,w,stock){bx(g,w,.85,.9,0xe9e0cf,x,.43,z);const gl=new T.Mesh(new T.BoxGeometry(w,.55,.9),new T.MeshStandardMaterial({color:0xcfefff,transparent:true,opacity:.22,roughness:.05,metalness:.1}));gl.position.set(x,1.13,z);g.add(gl);
  bx(g,w,.04,.9,0xd9d4c8,x,1.42,z,0);for(let i=0;i<Math.round(w/.45);i++)stock(g,x-w/2+.25+i*.45,.89,z)}
/* drink fridge: tall cabinet with a lit window and rows of bottles, a door that swings */
function fridge(g,x,z,ry,col){const f=new T.Group();f.position.set(x,0,z);f.rotation.y=ry;g.add(f);bx(f,1.3,2.3,.8,0xd9dde2,0,1.15,0,1,{metalness:.4,roughness:.4});
  bx(f,1.1,1.9,.02,mt(0xe8fbff,{emissive:0xbfefff,emissiveIntensity:.6}),0,1.2,-.38,0);
  for(let r=0;r<4;r++)for(let c=0;c<5;c++)cyl(f,.07,.32,[0xc8102e,0x1d8a3a,0xff9a1a,0x2b6fd8,0xffd23f][(r+c)%5],-.4+c*.2,.45+r*.45,-.28,{roughness:.3},8);
  const pv=new T.Group();pv.position.set(-.6,0,-.42);f.add(pv);const door=new T.Mesh(new T.BoxGeometry(1.2,2.1,.04),new T.MeshStandardMaterial({color:0xdff6ff,transparent:true,opacity:.3,roughness:.05}));door.position.set(.6,1.2,0);pv.add(door);KEEPIN.add(pv);return pv}
function stool(g,x,z,c){cyl(g,.05,.7,0x9aa3ad,x,.35,z,{metalness:.6});cyl(g,.24,.08,c,x,.74,z,{roughness:.5})}
function table(g,x,z,n,c){cyl(g,.05,.72,0x2c2f33,x,.36,z,{metalness:.5});cyl(g,.55,.05,c,x,.75,z);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;stool(g,x+Math.cos(a)*.95,z+Math.sin(a)*.95,0xc8102e)}}
function menuBoard(g,x,y,z,w,h,title,lines,bg,fg,ry=0){const CW=1024,CH=Math.round(CW*h/w);const t=A.ctex(CW,CH,(c,W2,H2)=>{c.fillStyle=bg;c.fillRect(0,0,W2,H2);c.strokeStyle=fg;c.lineWidth=Math.max(6,H2*.03);c.strokeRect(10,10,W2-20,H2-20);c.fillStyle=fg;c.textAlign="center";
  const tf=Math.round(H2*.17);c.font=`900 ${tf}px Trebuchet MS`;c.fillText(title,W2/2,tf*1.15);const top=tf*1.6,lh=(H2-top-H2*.06)/Math.max(1,lines.length),lf=Math.round(Math.min(lh*.78,tf*.8));c.font=`700 ${lf}px Trebuchet MS`;
  lines.forEach((l,i)=>{const yy=top+lh*(i+.75);c.textAlign="left";c.fillText(l[0],W2*.06,yy);c.textAlign="right";c.fillText(l[1],W2*.94,yy)})});
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.35,roughness:.8}));m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m}
function counter(g,x,z,w,c){bx(g,w,1.05,.9,c,x,.53,z);bx(g,w+.1,.08,1,0xe9e0cf,x,1.09,z,0);const reg=new T.Group();reg.position.set(x+w/2-.5,1.13,z);g.add(reg);bx(reg,.55,.3,.4,0x2c2f33,0,.15,0,0);bx(reg,.45,.25,.06,mt(0x17ff9a,{emissive:0x0a6a40,emissiveIntensity:.8}),0,.42,-.12,0);return reg}
const prop=(room,x,z,label,fn,r=1.5)=>(PROPS[room]=PROPS[room]||[]).push({x,z,label,fn,r});
/* ---------- the quick math question (one per prop, XP once a day per prop) ---------- */
const QPN=A.PN,QHJ=A.HJ;
function ask(id,kind,opt,after){const ST=A.st();ST.mom=ST.mom||{};const day=new Date().toDateString(),fresh=ST.mom[id]!==day;const m=H.moment(kind,(Date.now()/1000|0)%100000,opt);let tries=0;CITY.ui="moment";QHJ.style.display="flex";try{document.exitPointerLock()}catch(_){}
  CITY.lastMoment=m;
  const draw=msg=>{QPN.innerHTML=`<h3>${opt.icon||"🔢"} ${A.esc(opt.title||"Math moment")}</h3><div class="sub">${A.esc(m.std)}${fresh?" · +3 XP if you get it on the first try":" · practice (XP once a day)"}</div><div class="say">${A.esc(m.q)}</div>
    ${msg?`<div class="hint">${msg}</div>`:""}<div class="tray" style="grid-template-columns:1fr 1fr">${m.ch.map(c=>`<button data-c="${A.esc(c)}">${A.esc(c)}</button>`).join("")}</div><div class="row"><button class="alt" data-a="x">Close</button></div>`;
    QPN.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>pick(b.dataset.c));QPN.querySelector("[data-a=x]").onclick=close};
  const close=()=>{QHJ.style.display="none";CITY.ui=null;if(after)after()};
  const pick=c=>{tries++;if(tries===1&&A.evid)A.evid(({rate:"mult",round:"rounding",hits:"fractions",sides:"mult",yards:"mult",area:"mult",perim:"addsub",elapsed:"addsub",budget:"divide",rows:"mult",share:"divide",price:"mult",quarters:"mult",pizza:"fractions",time:"addsub",mm:"mult",feet:"mult",area:"mult",perim:"multistep",elapsed:"addsub",budget:"divide"})[kind]||"multistep",c===m.ans,((ROOMDEF[String(AREA).replace("shop_","")]||{}).name||(AREA==="uptown"?"Uptown ballfield":AREA==="market"?"Market Street":"Shop"))+" · "+id,m.q+" → "+m.ans,m.hint,2);CITY.log.push({ev:"moment",id,kind,c,want:m.ans,tries});if(c===m.ans){A.sfx("ding");if(tries===1&&fresh){A.giveXP(3);ST.mom[id]=day;A.save()}QPN.innerHTML=`<h3>✔ ${A.esc(m.ans)}</h3><div class="say">${A.esc(m.hint)}</div><div class="row"><button class="go" data-a="x">Nice! ✔</button></div>`;QPN.querySelector("[data-a=x]").onclick=close}
    else{A.sfx("buzz");draw(tries<2?A.esc(m.hint):"The answer is "+A.esc(m.ans)+". "+A.esc(m.hint))}};
  draw()}
CITY.ask=ask;
/* ---------- build each room ---------- */
for(const k in ROOMDEF){const R=ROOMDEF[k];const fm=checkerTex(R.floor[0],R.floor[1],8);
  const g=shell("shop_"+k,R.cz,W,D,HT,{wall:R.wall,floorMap:fm,doors:[{wall:"front",at:0,w:2.4}],lightI:60});R.g=g;
  doorFrame(g,0,D/2-.25,Math.PI,"MARKET ST",new T.Color(R.sign).getHex());
  sign(g,R.name.toUpperCase(),0,3.82,-D/2+.23,5,.55,R.sign,"#ffffff");
  /* ceiling lights */for(let i=-1;i<=1;i++)bx(g,2.4,.08,.5,mt(0xffffff,{emissive:0xfff6dd,emissiveIntensity:1}),i*5,HT-.05,0,0);
  /* window strip on the front wall so it reads as a shop front */bx(g,4.4,1.6,.05,mt(0xbfe6ff,{emissive:0x7fb7e0,emissiveIntensity:.35,roughness:.1}),-4.6,1.8,D/2-.22,0);bx(g,4.4,1.6,.05,mt(0xbfe6ff,{emissive:0x7fb7e0,emissiveIntensity:.35,roughness:.1}),4.6,1.8,D/2-.22,0);
  /* wainscoting + trim + a clock + two framed posters, so every wall has something on it */
  const wc=new T.Color(R.wall).multiplyScalar(.78).getHex();[[0,-D/2+.22,W,0],[-W/2+.22,0,D,Math.PI/2],[W/2-.22,0,D,Math.PI/2]].forEach(([x,z,L,ry])=>{const o=bx(g,L-.5,1,.06,wc,x,.5,z,0);o.rotation.y=ry;const tr=bx(g,L-.5,.08,.1,0xffffff,x,1.02,z,0);tr.rotation.y=ry});
  const clock=A.ctex(256,256,(c)=>{c.fillStyle="#fff";c.beginPath();c.arc(128,128,120,0,7);c.fill();c.lineWidth=12;c.strokeStyle="#14123a";c.stroke();c.fillStyle="#14123a";for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.fillRect(128+Math.sin(a)*96-4,128-Math.cos(a)*96-4,8,8)}c.lineWidth=10;c.beginPath();c.moveTo(128,128);c.lineTo(128,58);c.moveTo(128,128);c.lineTo(178,128);c.stroke()});
  {const m=new T.Mesh(new T.CircleGeometry(.4,24),new T.MeshStandardMaterial({map:clock}));m.position.set(W/2-.25,3.2,-3.8);m.rotation.y=-Math.PI/2;g.add(m)}
  [[-W/2+.25,2.6,1.2,Math.PI/2],[W/2-.25,2.6,3.6,-Math.PI/2]].forEach(([x,y,z,ry],i)=>{const t=A.ctex(256,320,(c,W2,H2)=>{c.fillStyle=["#ffd23f","#2bd9ff","#ff3bd4","#6dff6b"][(i+R.cz/30|0)%4];c.fillRect(0,0,W2,H2);c.fillStyle="#14123a";c.font="900 54px Trebuchet MS";c.textAlign="center";c.fillText(i?"NYC":"I ♥",W2/2,140);c.fillText(i?"MARKET ST":"NY",W2/2,210)});
    const f=new T.Mesh(new T.PlaneGeometry(.9,1.1),new T.MeshStandardMaterial({map:t}));f.position.set(x,y,z);f.rotation.y=ry;g.add(f);const fr=bx(g,.05,1.22,1.02,0x2c2f33,x+(x<0?-.03:.03),y,z,0)});
  for(let i=-1;i<=1;i++){cyl(g,.01,.8,0x222222,i*4.2,HT-.4,-1.5,{},6);const sh=new T.Mesh(new T.ConeGeometry(.35,.3,16,1,true),mt(new T.Color(R.sign).getHex(),{side:T.DoubleSide}));sh.position.set(i*4.2,HT-.85,-1.5);g.add(sh);ball(g,.1,mt(0xfff2c0,{emissive:0xffc66b,emissiveIntensity:1.2}),i*4.2,HT-.95,-1.5)}
  ROOMS["shop_"+k].spawns={door:{x:0,z:R.cz+D/2-2.3,yaw:Math.PI}};
  ROOMS["shop_"+k].exits=[{x:0,z:R.cz+D/2-.9,to:"market",spawn:"from_"+k,label:"Press E — back out to Market Street"}];
  ROOMS["shop_"+k].exit={x:0,z:R.cz+D/2-.9}}
const RM=k=>ROOMDEF[k].g;
/* ===== Marcia's Deli ===== */
{const g=RM("deli"),k="deli";
 glassCase(g,-2,-2.2,5,(gg,x,y,z)=>{const c=[0xd96a6a,0xf2d98a,0xe8a07a,0xf4e6c8][Math.floor(rnd()*4)];bx(gg,.36,.12,.5,c,x,y+.07,z,0)});
 counter(g,3.2,-2.2,3.2,mt(0x8a5a32));
 menuBoard(g,0,2.3,-D/2+.24,6.6,1.6,"MARCIA'S DELI MENU",H.JOBS.deli.menu.slice(0,6).map(m=>[m[0],H.money(m[1])]),"#14123a","#ffd23f");
 const fr=[fridge(g,-6.9,-3.2,Math.PI/2),fridge(g,-6.9,-1.6,Math.PI/2)];
 shelf(g,6.6,1.5,3,-Math.PI/2,4,5,(s,x,y,r)=>{bx(s,.3,.36,.18,[0xffd23f,0xc8102e,0x2b6fd8,0xff9a1a][r%4],x,y+.18,0,0)});/* chips */
 shelf(g,-6.6,2.6,2.6,Math.PI/2,3,4,(s,x,y)=>{for(let i=0;i<2;i++)cyl(s,.13,.08,0xd9a560,x-.08+i*.16,y+.05,0,{roughness:.7},10)});/* bagels */
 const cm=new T.Group();cm.position.set(4.6,1.13,-2.4);g.add(cm);bx(cm,.5,.6,.4,0x2c2f33,0,.3,0,0);bx(cm,.2,.08,.2,0xc0c4c8,0,.52,.18,0);KEEPIN.add(cm);
 for(let i=0;i<3;i++)stool(g,-6+i*1.3,3.4,0xc8102e);bx(g,4,.06,.6,0xe9e0cf,-4.8,1.05,4.1);bx(g,4,1,.12,0x8a5a32,-4.8,.5,4.35);
 prop(k,-6,-2.4,"Press E — open the drink fridge 🧃",()=>{fr.forEach(p=>p.userData.open=!p.userData.open);ask("deli_fridge","rows",{thing:"bottles",where:"fridge",title:"Drink fridge",icon:"🧃"})});
 prop(k,-5.6,2.6,"Press E — count the bagels 🥯",()=>ask("deli_bagels","share",{thing:"bagels",title:"Bagel rack",icon:"🥯"}));
 prop(k,5.6,1.5,"Press E — look at the chip rack 🥔",()=>ask("deli_chips","price",{thing:"bags of chips",price:125,title:"Chip rack",icon:"🥔"}));
 prop(k,4.6,-1.3,"Press E — make a coffee ☕",()=>{cm.userData.steam=now();A.sfx("cash");ask("deli_coffee","price",{thing:"coffees",price:135,title:"Coffee machine",icon:"☕"})});
 prop(k,0,-1.2,"Press E — look in the deli case 🥪",()=>ask("deli_case","rows",{thing:"sandwiches",where:"deli case",title:"Deli case",icon:"🥪"}));
 prop(k,3.6,-1.2,"Press E — order lunch with Block Bucks 💵",()=>A.openStore("deli_in"));
 TICK[k]=(dt,t)=>{fr.forEach(p=>{const w=p.userData.open?-1.6:0;p.rotation.y+=(w-p.rotation.y)*Math.min(1,dt*6)});if(cm.userData.steam){const e=(t-cm.userData.steam)/1000;cm.rotation.y=e<1.5?Math.sin(e*40)*.03:0}}}
/* ===== Toy Town ===== */
let TRAIN=null;
{const g=RM("toys"),k="toys";
 const toy=(s,x,y,r,c)=>{const t=(r+c)%4;if(t===0)ball(s,.14,[0xc8102e,0x2b6fd8,0xffd23f][c%3],x,y+.14,0);else if(t===1){bx(s,.22,.32,.18,0x9aa3ad,x,y+.16,0,0,{metalness:.5});bx(s,.16,.12,.14,0x17ff9a,x,y+.38,0,0,{emissive:0x0a6a40,emissiveIntensity:.6})}
   else if(t===2){ball(s,.13,0xa0703a,x,y+.13,0);ball(s,.09,0xa0703a,x,y+.32,0)}else bx(s,.28,.2,.06,[0xff3bd4,0x6a3fb0,0x1d8a3a][c%3],x,y+.1,0,0)};
 shelf(g,-6.6,-1,4.4,Math.PI/2,4,6,(s,x,y,r,c)=>toy(s,x,y,r,c));shelf(g,6.6,-1,4.4,-Math.PI/2,4,6,(s,x,y,r,c)=>toy(s,x,y,r+1,c));shelf(g,-2,-5.6,5,0,4,8,(s,x,y,r,c)=>toy(s,x,y,r+2,c));
 counter(g,3.4,-4.2,3,mt(0x2b5fb0));
 /* toy train on a loop of track in the middle */const trk=new T.Group();trk.position.set(0,0,1);g.add(trk);for(let i=0;i<48;i++){const a=i/48*Math.PI*2;bx(trk,.5,.03,.12,0x5a3d26,Math.cos(a)*2.4,.02,Math.sin(a)*1.4,0).rotation.y=-a}
 TRAIN=new T.Group();g.add(TRAIN);const cars=[];for(let i=0;i<4;i++){const c=new T.Group();bx(c,.5,.3,.3,[0xc8102e,0x2b6fd8,0xffd23f,0x1d8a3a][i],0,.22,0,0);if(i===0)cyl(c,.06,.22,0x222222,.12,.48,0);[-.15,.15].forEach(x=>[-.16,.16].forEach(z=>{const w=cyl(c,.08,.04,0x111111,x,.09,z,{},10);w.rotation.x=Math.PI/2}));TRAIN.add(c);cars.push(c)}KEEPIN.add(TRAIN);
 /* bouncy ball bin */const bin=new T.Group();bin.position.set(-4,0,3.6);g.add(bin);cyl(bin,.7,.6,0x2bd9ff,0,.3,0,{roughness:.5},20);const balls=[];for(let i=0;i<14;i++)balls.push(ball(bin,.12,[0xc8102e,0xffd23f,0x1d8a3a,0xff3bd4,0x2b6fd8][i%5],(rnd()-.5)*.8,.62+rnd()*.12,(rnd()-.5)*.8));KEEPIN.add(bin);
 /* kite hanging from the ceiling + a jar of marbles on the counter */const kite=new T.Mesh(new T.ConeGeometry(.6,.9,4),mt(0xff3bd4));kite.rotation.z=Math.PI;kite.position.set(2,3.4,1);g.add(kite);KEEPIN.add(kite);cyl(g,.008,HT-3.84,0xffffff,2,(HT+3.84)/2,1,{},5);
 const jar=new T.Mesh(new T.CylinderGeometry(.22,.22,.45,16),new T.MeshStandardMaterial({color:0xdff6ff,transparent:true,opacity:.35}));jar.position.set(2.4,1.36,-4.2);g.add(jar);for(let i=0;i<18;i++)ball(g,.05,[0xc8102e,0x2b6fd8,0xffd23f,0x1d8a3a][i%4],2.4+(rnd()-.5)*.28,1.18+rnd()*.3,-4.2+(rnd()-.5)*.28);
 menuBoard(g,4.6,2.3,-D/2+.24,4,1.4,"TODAY'S TOYS",H.JOBS.toys.menu.slice(0,5).map(m=>[m[0],H.money(m[1])]),"#1f5fd0","#ffffff");
 let trainOn=0;
 prop(k,0,3.3,"Press E — run the toy train 🚂",()=>{trainOn=now();A.sfx("whistle");ask("toys_train","time",{dur:[5,10,15,20,25],what:"The toy train",title:"Toy train",icon:"🚂"})},1.8);
 prop(k,-4,2.6,"Press E — bounce the balls 🔴",()=>{balls.forEach(b=>b.userData.vy=2+rnd()*2);ask("toys_balls","share",{thing:"bouncy balls",title:"Bouncy ball bin",icon:"🔴"})});
 prop(k,-5.6,-1,"Press E — look at the toy shelf 🤖",()=>ask("toys_shelf","rows",{thing:"toys",title:"Toy shelf",icon:"🤖"}));
 prop(k,-2,-4.6,"Press E — check the back wall 🧸",()=>ask("toys_wall","rows",{thing:"teddy bears",title:"Back wall",icon:"🧸"}));
 prop(k,2.4,-3.2,"Press E — count the marble jar 🔵",()=>ask("toys_jar","price",{thing:"marble bags",price:85,title:"Marble jar",icon:"🔵"}));
 prop(k,3.8,-3.2,"Press E — buy a toy with Block Bucks 💵",()=>A.openStore("toys_in"));
 prop(k,2,1.6,"Press E — measure the kite 🪁",()=>ask("toys_kite","feet",{thing:"kite string",title:"Kite",icon:"🪁"}));
 TICK[k]=(dt,t)=>{const sp=trainOn&&t-trainOn<12000?1.4:.25;TRAIN.userData.a=(TRAIN.userData.a||0)+dt*sp;cars.forEach((c,i)=>{const a=TRAIN.userData.a-i*.28;c.position.set(Math.cos(a)*2.4,0,1+Math.sin(a)*1.4);c.rotation.y=-a-Math.PI/2});
   balls.forEach(b=>{if(b.userData.vy==null)return;b.userData.vy-=9*dt;b.position.y+=b.userData.vy*dt;if(b.position.y<.62){b.position.y=.62;b.userData.vy=Math.abs(b.userData.vy)>.6?-b.userData.vy*.55:null}});kite.rotation.y=t/1500}}
/* ===== Pizza ===== */
{const g=RM("pizza"),k="pizza";
 const oven=new T.Group();oven.position.set(-4.4,0,-5.2);g.add(oven);bx(oven,3,2.6,1.4,mt(0xa8513a,{roughness:.95}),0,1.3,0);const mouth=bx(oven,1.2,.7,.06,mt(0x2a0a00,{emissive:0xff5a1a,emissiveIntensity:.6}),0,1.2,.71,0);cyl(oven,.25,1.4,0x6e3a2e,.9,3.3,-.2);KEEPIN.add(mouth);
 counter(g,2.4,-3.6,4.4,mt(0x1d8a3a));
 for(let i=0;i<3;i++){const p=new T.Group();p.position.set(.9+i*1.2,1.13,-3.6);g.add(p);cyl(p,.42,.04,0xe8a03a,0,.02,0,{roughness:.7},24);cyl(p,.38,.02,0xd23b2a,0,.05,0,{roughness:.6},24);for(let s=0;s<8;s++){const l=new T.Mesh(new T.BoxGeometry(.76,.005,.012),mt(0x5a2a10));l.rotation.y=s/8*Math.PI;l.position.y=.065;p.add(l)}}
 menuBoard(g,3,2.3,-D/2+.24,5,1.5,"PIZZA MENU",[["Cheese slice","$2.75"],["Pepperoni slice","$3.25"],["Garlic knots","$1.90"],["Soda","$1.25"],["Whole pie (8 slices)","$18.00"]],"#14123a","#ffffff");
 for(const [x,z] of [[-4.5,1],[-1,2.6],[3,1.6],[5.6,3.6]])table(g,x,z,3,0xf4f1ea);
 const fount=new T.Group();fount.position.set(6.4,1.13,-3.6);g.add(fount);bx(fount,.9,.8,.5,0xc9ced4,0,.4,0,0,{metalness:.6});[-.25,0,.25].forEach((x,i)=>bx(fount,.18,.2,.06,[0xc8102e,0x2b6fd8,0xff9a1a][i],x,.55,.27,0));
 let roar=0;
 prop(k,-4.4,-3.8,"Press E — fire up the pizza oven 🔥",()=>{roar=now();A.sfx("whistle");ask("pizza_oven","time",{dur:[10,12,15,18,20],what:"A pizza in the oven",title:"Pizza oven",icon:"🔥"})},1.8);
 prop(k,2.1,-2.6,"Press E — look at the pizzas 🍕",()=>ask("pizza_pies","pizza",{title:"Fresh pies",icon:"🍕"}));
 prop(k,-1,1.6,"Press E — sit with friends 🪑",()=>ask("pizza_table","share",{thing:"slices",title:"Pizza party",icon:"🪑"}));
 prop(k,6.4,-2.6,"Press E — fill a soda 🥤",()=>ask("pizza_soda","price",{thing:"sodas",price:125,title:"Soda fountain",icon:"🥤"}));
 prop(k,4,-2.6,"Press E — order with Block Bucks 💵",()=>A.openStore("pizza"));
 TICK[k]=(dt,t)=>{const e=roar?(t-roar)/1000:9;mouth.material.emissiveIntensity=.6+(e<6?1.6*Math.max(0,1-e/6)*(1+.3*Math.sin(t/60)):.15*Math.sin(t/300))}}
/* ===== Bakery ===== */
{const g=RM("bakery"),k="bakery";
 glassCase(g,-1.5,-2.4,6,(gg,x,y,z)=>{const t=Math.floor(rnd()*3);if(t===0){cyl(gg,.12,.12,0xf2d98a,x,y+.06,z,{},12);ball(gg,.11,[0xff6bb0,0x9fd3ff,0xfff3c4][Math.floor(rnd()*3)],x,y+.16,z)}else if(t===1){cyl(gg,.17,.1,0x8a5a32,x,y+.05,z,{},14)}else bx(gg,.32,.12,.22,0xf4e6c8,x,y+.06,z,0)});
 counter(g,4.4,-2.4,2.6,mt(0xe46aa0));
 /* tiered cake on a stand */const cake=new T.Group();cake.position.set(-5.2,0,-4.6);g.add(cake);cyl(cake,.5,1,0xe9e0cf,0,.5,0);[[.5,.3,0xffffff],[.38,.26,0xff9ac8],[.26,.22,0xffffff]].forEach(([r,h,c],i)=>cyl(cake,r,h,c,0,1+i*.26+h/2,0,{},20));ball(cake,.06,0xc8102e,0,1.79,0);
 shelf(g,6.6,1.6,4,-Math.PI/2,4,5,(s,x,y)=>{const m=new T.Mesh(new T.CapsuleGeometry(.08,.22,4,8),mt(0xc9894a,{roughness:.8}));m.rotation.z=Math.PI/2;m.position.set(x,y+.1,0);s.add(m)});/* bread */
 menuBoard(g,0,2.3,-D/2+.24,6,1.5,"FRESH TODAY",[["Cupcake","$1.85"],["Cookie","$0.95"],["Black-and-white cookie","$2.40"],["Hot cocoa","$2.10"],["Birthday cake (12 slices)","$24.00"]],"#ffffff","#e46aa0");
 const tray=new T.Group();tray.position.set(-4,0,2.4);g.add(tray);bx(tray,1.6,.9,1,0x8a5a32,0,.45,0);for(let r=0;r<3;r++)for(let c=0;c<5;c++)ball(tray,.08,[0xff6bb0,0x9fd3ff,0xfff3c4][r],-.6+c*.3,.98,-.3+r*.3);
 for(const [x,z] of [[1,2.4],[3.8,3.4]])table(g,x,z,2,0xffffff);
 prop(k,-5.2,-3.5,"Press E — look at the birthday cake 🎂",()=>ask("bakery_cake","pizza",{dish:"cake",title:"Birthday cake",icon:"🎂"}));
 prop(k,-4,1.5,"Press E — count the cupcake tray 🧁",()=>ask("bakery_tray","rows",{thing:"cupcakes",where:"tray",title:"Cupcake tray",icon:"🧁"}));
 prop(k,5.6,1.6,"Press E — look at the bread shelf 🍞",()=>ask("bakery_bread","share",{thing:"rolls",title:"Bread shelf",icon:"🍞"}));
 prop(k,-1.5,-1.4,"Press E — look in the pastry case 🍪",()=>ask("bakery_case","price",{thing:"cookies",price:95,title:"Pastry case",icon:"🍪"}));
 prop(k,4.6,-1.4,"Press E — buy a treat with Block Bucks 💵",()=>A.openStore("bakery"));
 TICK[k]=(dt,t)=>{cake.rotation.y=t/4000}}
/* ===== Laundromat ===== */
{const g=RM("laundromat"),k="laundromat";const drums=[];
 const washer=(x,z,ry,top)=>{const w=new T.Group();w.position.set(x,top?1.05:0,z);w.rotation.y=ry;g.add(w);bx(w,1,1,.9,0xf2f4f6,0,.5,0,top?0:1,{roughness:.4});const ring=cyl(w,.34,.05,0x9aa3ad,0,.52,.46,{metalness:.6},20);ring.rotation.x=Math.PI/2;
   const drum=new T.Group();drum.position.set(0,.52,.47);w.add(drum);const glass=new T.Mesh(new T.CircleGeometry(.29,20),mt(0x5a7fa0,{emissive:0x22405a,emissiveIntensity:.3,roughness:.1}));drum.add(glass);const sock=bx(drum,.2,.08,.01,[0xc8102e,0xffd23f,0x2b6fd8][drums.length%3],.08,.05,.01,0);drums.push({drum,on:0});KEEPIN.add(drum);bx(w,.3,.06,.02,0x17ff9a,.3,.88,.46,0,{emissive:0x0a6a40,emissiveIntensity:.8});return drums.length-1};
 for(let i=0;i<6;i++){washer(-6.9,-4.5+i*1.15,Math.PI/2);washer(-6.9,-4.5+i*1.15,Math.PI/2,true)}for(let i=0;i<6;i++)washer(-3.2+i*1.15,-5.3,0);
 bx(g,1.2,4,4,0xd9dde2,6.9,2,-2.6);/* change machine + vending */const cmac=new T.Group();cmac.position.set(6.6,0,1.4);g.add(cmac);bx(cmac,.8,1.7,.6,0x6a3fb0,0,.85,0);bx(cmac,.5,.3,.02,0xffd23f,0,1.3,-.31,0,{emissive:0x664400,emissiveIntensity:.4});
 bx(g,4,.08,1.2,0xe9e0cf,1.6,.95,1.6);bx(g,4,.9,1.1,0x8a5a32,1.6,.45,1.6);/* folding table */for(let i=0;i<5;i++)bx(g,.5,.12,.4,[0xffffff,0x9fd3ff,0xffd23f,0xff9ac8,0xc8e8c0][i],.2+i*.7,1.05,1.6,0);
 for(let i=0;i<4;i++)stool(g,-1+i*1.2,3.6,0x6a3fb0);
 menuBoard(g,3.4,2.3,-D/2+.24,4.6,1.4,"PRICES",[["Wash","$2.25"],["Dry (per 10 min)","$0.25"],["Soap","$1.00"],["Change machine","4 quarters = $1"]],"#6a3fb0","#ffffff");
 prop(k,-5.6,-2,"Press E — start a washer 🫧",()=>{drums.slice(0,12).forEach((d,i)=>{if(i%3===0)d.on=now()});ask("laundry_washer","time",{what:"The washer",title:"Washer",icon:"🫧"})},2);
 prop(k,0,-4.2,"Press E — start a dryer 🌀",()=>{drums.slice(12).forEach(d=>d.on=now());ask("laundry_dryer","time",{what:"The dryer",title:"Dryer",icon:"🌀"})},2);
 prop(k,6,1.4,"Press E — use the change machine 🪙",()=>{A.sfx("cash");ask("laundry_change","quarters",{title:"Change machine",icon:"🪙"})});
 prop(k,1.6,2.6,"Press E — fold the laundry 👕",()=>ask("laundry_fold","share",{thing:"socks",title:"Folding table",icon:"🧦"}));
 TICK[k]=(dt,t)=>{drums.forEach(d=>{if(d.on&&t-d.on<15000)d.drum.rotation.z+=dt*9})}}
/* ===== Sneakers ===== */
{const g=RM("sneakers"),k="sneakers";
 const shoe=(s,x,y,r,c)=>{const col=[0xc8102e,0xffffff,0x2b6fd8,0x111111,0xffd23f,0x1d8a3a][(r*3+c)%6];bx(s,.34,.1,.14,0xf4f4f0,x,y+.05,0,0);bx(s,.3,.12,.13,col,x-.02,y+.15,0,0);bx(s,.12,.1,.12,col,x-.1,y+.25,0,0)};
 shelf(g,-6.6,-.5,6,Math.PI/2,5,7,shoe);shelf(g,6.6,-.5,6,-Math.PI/2,5,7,shoe);shelf(g,0,-5.6,7,0,5,9,shoe);
 for(const z of [0.8,2.8])bx(g,3,.45,.7,0x8a5a32,0,.23,z);/* benches */
 const mirror=new T.Mesh(new T.PlaneGeometry(1,2),mt(0xcfe6ff,{metalness:.9,roughness:.05}));mirror.position.set(4.6,1.4,D/2-.25);mirror.rotation.y=Math.PI;g.add(mirror);
 counter(g,-3.6,3.8,2.6,mt(0x111111));const ruler=bx(g,.3,.03,1.2,0xffd23f,2.4,.02,1.8,0);
 sign(g,"NEW KICKS",-5,2.9,-D/2+.3,2.4,.45,"#c8102e","#ffffff");
 prop(k,-5.6,-.5,"Press E — look at the sneaker wall 👟",()=>ask("sneak_wall","rows",{thing:"pairs",where:"wall",title:"Sneaker wall",icon:"👟"}),2);
 prop(k,0,-4.6,"Press E — check the new arrivals 👟",()=>ask("sneak_new","price",{thing:"pairs of laces",price:350,title:"New arrivals",icon:"🎀"}));
 prop(k,2.4,1.8,"Press E — measure your foot 📏",()=>ask("sneak_foot","mm",{thing:"sneaker",cm:[18,29],title:"Foot measurer",icon:"📏"}));
 prop(k,-3,2.9,"Press E — buy something with Block Bucks 💵",()=>A.openStore("sneakers"));
 prop(k,4.6,4.8,"Press E — check your fit in the mirror 🪞",()=>{A.toast("Looking fresh! 😎");A.sfx("ding")})}
/* the deli and Toy Town counters inside sell food and toys */
A.STORES_ADD=1;
if(CITY.STORES){CITY.STORES.deli_in={name:"Marcia's Deli",icon:"🥪",items:[["Bagel",150,"🥯"],["Egg sandwich",375,"🍳"],["Orange juice",200,"🧃"],["Apple",75,"🍎"]]};
  CITY.STORES.toys_in={name:"Toy Town",icon:"🧸",items:[["Yo-yo",325,"🪀"],["Bouncy ball",75,"🔴"],["Trading cards",425,"🃏"],["Sticker",65,"⭐"]]}}
/* merge each room's static meshes */
for(const k in ROOMDEF){const g=RM(k);g.updateMatrixWorld(true);solidsOf(g);ROOMDEF[k].merged=A.mergeStatic(g,KEEPIN)}
try{roomLights()}catch(_){}
/* ---------- doors on Market Street: every storefront of a kind leads into that shop ---------- */
const DOORS2=[];A.SOUTH.forEach(([kind,x])=>{if(ROOMDEF[kind])DOORS2.push({kind,x,z:MZ-8.1,side:-1})});A.NORTH.forEach(([kind,x])=>{if(ROOMDEF[kind])DOORS2.push({kind,x,z:MZ+8.1,side:1})});
CITY.SHOPDOORS=DOORS2;
function enterShop(d){CITY.lastDoor=d;const sp=ROOMS.market.spawns;sp["from_"+d.kind]={x:d.x,z:d.z-d.side*1.4,yaw:d.side<0?0:Math.PI};goRoom("shop_"+d.kind,"door");
  const K=CITY.api.KEEP;if(d.kind==="deli"&&K.deli.a){CITY.inside={a:K.deli.a,x:4.8,z:-3.2}}else if(d.kind==="toys"&&K.toys.a){CITY.inside={a:K.toys.a,x:3.4,z:-5}}else CITY.inside=null}
CITY.enterShop=enterShop;
const _int=interactions;interactions=function(){const L=_int();if(QG||CITY.ui)return L;const add=[];
  if(AREA==="market")for(const d of DOORS2)add.push({type:"city",x:d.x,z:d.z,r:1.5,label:`Press E — go inside ${ROOMDEF[d.kind].name.replace(/^(Laundromat|Pizza Shop|Corner Bakery|Sneaker Store)$/,"the $1")} 🚪`,fn:()=>enterShop(d)});
  const m=/^shop_(.+)$/.exec(AREA);if(m&&PROPS[m[1]]){const R=ROOMDEF[m[1]];for(const p of PROPS[m[1]])add.push({type:"city",x:p.x,z:R.cz+p.z,r:p.r,label:p.label,fn:p.fn})}
  if(!add.length)return L;const near=add.filter(d=>Math.hypot(d.x-P.x,d.z-P.z)<d.r).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));
  return near.concat(L.filter(d=>d.type==="exit2"),add.filter(d=>!near.includes(d)),L.filter(d=>d.type!=="exit2"))};
const _try=tryDoor;tryDoor=function(){const d=nearDoor;if(d&&d.type==="city")return d.fn();return _try()};
/* ---------- per frame: animations, the shopkeeper inside ---------- */
const _ug=updateGame;updateGame=function(dt,t){_ug(dt,t);const m=/^shop_(.+)$/.exec(AREA);if(m&&TICK[m[1]])TICK[m[1]](dt,t);
  const K=CITY.api.KEEP;for(const k of ["deli","toys"]){const s=K[k];if(!s.a)continue;const R=ROOMDEF[k];const inside=AREA==="shop_"+k&&CITY.inside&&CITY.inside.a===s.a;
    if(inside){if(s.a.g.parent!==S){S.attach?S.attach(s.a.g):S.add(s.a.g)}s.a.g.visible=true;s.a.g.position.set(CITY.inside.x,0,R.cz+CITY.inside.z);turn(s.a,Math.atan2(P.x-CITY.inside.x,P.z-R.cz-CITY.inside.z),dt);step(s.a,false,dt)}
    else if(s.a.g.parent===S&&AREA!=="shop_"+k){A.G.add(s.a.g)}}};
CITY.shops={ROOMDEF,PROPS,TICK,enterShop};
})();
