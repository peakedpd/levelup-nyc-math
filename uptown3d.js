"use strict";
/* =====================================================================
   LevelUp uptown3d.js: Chapter 2 "The Big Game" (loaded after shops3d.js).
   After the Block Party, the construction gate at the east end of Market Street opens onto Uptown:
   a neighborhood ballfield with bleachers, a scoreboard, a ticket booth and a snack stand.
   Captain Rivera's Uptown Tigers play their big game on Saturday, and the field isn't ready.
   Story missions (all math + life skills, 4th grade):
     8  Meet Captain Rivera at the ballfield gate                (cutscene)
     9  Fix the field with Jade from the field crew                   (area and perimeter, 4.MD.A.3)
    10  Open the ticket booth                                  (rows x seats, a ticket budget with a remainder, 4.NBT.B.5 / 4.OA.A.3)
    11  Work the snack stand                                   (making change, the same register game as Chapter 1)
    12  Post the game schedule on the scoreboard               (elapsed time, 4.MD.A.2)
    13  Play ball!                                             (cutscene, fireworks, +120 XP)
   Every first-try answer is sent to the learning record (Teacher Hub: City jobs & shops).
   ===================================================================== */
(function(){
if(!window.CITY||!CITY.api||!window.HUSTLE)return;
const H=HUSTLE,A=CITY.api,MZ=CITY.MZ,MW=98,V3=T.Vector3,mt=A.mt,now=()=>performance.now();
const UZ=1400,UW=74,UD=64;
const UG=new T.Group();UG.position.set(0,0,UZ);S.add(UG);
const bx=(w,h,d,c,x,y,z,solid=1,o)=>box(UG,w,h,d,typeof c==="number"?mt(c,o):c,x,y,z,solid);
/* ---------- the ballfield ---------- */
{
 const gm=mt(0x3f9a3a,{roughness:.95});bx(UW,.1,UD,gm,0,-.05,0,0);
 /* mowing stripes */
 for(let i=0;i<8;i++)if(i%2)bx(UW-4,.012,UD/8-.2,0x48a843,0,.01,-UD/2+UD/16+i*UD/8,0,{roughness:.95});
 /* infield dirt diamond, centered east of the gate */
 const dirt=mt(0xb9824f,{roughness:1});const d=new T.Mesh(new T.BoxGeometry(22,.03,22),dirt);d.rotation.y=Math.PI/4;d.position.set(10,.02,4);d.receiveShadow=true;UG.add(d);
 const inner=new T.Mesh(new T.BoxGeometry(14,.035,14),mt(0x46a544,{roughness:.95}));inner.rotation.y=Math.PI/4;inner.position.set(10,.03,4);UG.add(inner);
 const bases=[[10,11.8],[10+7.8,4],[10,4-7.8],[10-7.8,4]];/* home (south), 1st (east), 2nd (north), 3rd (west) */
 bases.forEach(([x,z],i)=>{const b=new T.Mesh(new T.BoxGeometry(.7,.08,.7),mt(0xffffff));b.rotation.y=Math.PI/4;b.position.set(x,.06,z);UG.add(b)});
 const mound=new T.Mesh(new T.CylinderGeometry(1.5,1.8,.25,20),dirt);mound.position.set(10,.12,4);UG.add(mound);
 /* chalk lines from home plate */
 const chalk=mt(0xffffff,{roughness:.8});[[1,1],[-1,1]].forEach(([sx])=>{const l=new T.Mesh(new T.BoxGeometry(.12,.02,30),chalk);l.position.set(10+sx*10.6,.06,11.8-10.6);l.rotation.y=-sx*Math.PI/4;UG.add(l)});
 /* outfield fence (north and east), green with a yellow top */
 const fg=mt(0x1f5a35,{roughness:.8}),fy=mt(0xffd23f);
 bx(UW,2.2,.4,fg,0,1.1,-UD/2+.2);bx(UW,.18,.5,fy,0,2.25,-UD/2+.2,0);bx(.4,2.2,UD,fg,UW/2-.2,1.1,0);bx(.5,.18,UD,fy,UW/2-.2,2.25,0,0);
 bx(UW,2.2,.4,fg,0,1.1,UD/2-.2);
 /* west wall with the gate back to Market Street */
 bx(.4,2.6,UD/2-5,mt(0x7b4a3a),-UW/2+.2,1.3,-UD/4-2.5);bx(.4,2.6,UD/2-5,mt(0x7b4a3a),-UW/2+.2,1.3,UD/4+2.5);
 [-3.1,3.1].forEach(z=>bx(.16,3.8,.16,0x3b3f47,-UW/2+.45,1.9,z,0));sign(UG,"← BACK TO MARKET STREET",-UW/2+.5,3.4,0,6,.7,"#1f7a72","#ffffff",Math.PI/2);
 /* skyline + sky ring */
 try{const sk=TL.load("tex/skyline.webp");sk.colorSpace=T.SRGBColorSpace;sk.wrapS=T.RepeatWrapping;sk.repeat.x=-3;const cyl=new T.Mesh(new T.CylinderGeometry(95,95,60,48,1,true),new T.MeshBasicMaterial({map:sk,side:T.BackSide,fog:false,toneMapped:false}));cyl.position.y=24;UG.add(cyl)}catch(_){}
 /* light towers */
 [[-30,-28],[32,-28],[32,26]].forEach(([x,z])=>{bx(.5,14,.5,0x8a8f98,x,7,z);bx(3.2,1.2,.4,0xdfe6ee,x,14.2,z,0);bx(3,1,.1,mt(0xfff6c8,{emissive:0xfff0b0,emissiveIntensity:1.2}),x,14.2,z+(z<0?.26:-.26),0)});
}
/* bleachers on the north side, facing the field: 6 rows */
const BL={x:-6,z:-24,rows:6,seats:12};
{const wood=mt(0x9aa3ad,{metalness:.3,roughness:.5}),seat=mt(0x2b6fd8,{roughness:.6});
 for(let r=0;r<BL.rows;r++){bx(24,.45*(r+1),1.1,wood,BL.x,.225*(r+1),BL.z-r*1.1);bx(24,.08,.5,seat,BL.x,.45*(r+1)+.04,BL.z-r*1.1+.2,0)}
 bx(24,1.2,.15,0x6d7480,BL.x,.6,BL.z+.62,0)}
/* scoreboard */
let SB=null;
function boardTex(line2){return A.ctex(1024,512,(c,w,h)=>{c.fillStyle="#0d2a1a";c.fillRect(0,0,w,h);c.strokeStyle="#ffd23f";c.lineWidth=14;c.strokeRect(10,10,w-20,h-20);
  c.fillStyle="#ffd23f";c.font="bold 78px Arial";c.textAlign="center";c.fillText("UPTOWN TIGERS",w/2,120);c.fillStyle="#fff";c.font="bold 54px Arial";c.fillText("vs  HARLEM HAWKS",w/2,200);
  c.fillStyle="#ff9a3b";c.font="bold 64px Arial";c.fillText(line2||"SATURDAY · TIME: ??",w/2,320);c.fillStyle="#8fe3a8";c.font="44px Arial";c.fillText("HOME 0   ·   GUEST 0",w/2,420)})}
{bx(.5,7,.5,0x3b3f47,20,3.5,-29);bx(.5,7,.5,0x3b3f47,32,3.5,-29);SB=new T.Mesh(new T.PlaneGeometry(14,7),new T.MeshBasicMaterial({map:boardTex(),toneMapped:false}));SB.position.set(26,8.5,-28.9);UG.add(SB)}
/* ticket booth near the gate */
{bx(3.2,2.6,2.4,0xd93a3a,-27,1.3,10);bx(3.6,.3,2.8,0xffffff,-27,2.75,10,0);bx(1.6,.9,.1,mt(0xbfe3ff,{transparent:true,opacity:.6}),-27,1.55,11.22,0);
 sign(UG,"TICKETS",-27,3.17,10,3,.6,"#ffd23f","#14123a",0)}
/* snack stand */
{bx(7,2.8,.3,0xf2e6cf,-20,1.4,-14);bx(.3,2.8,3.2,0xf2e6cf,-23.4,1.4,-12.5);[-23.4,-16.6].forEach(x=>bx(.16,2.8,.16,0xffffff,x,1.4,-10.2));bx(7.6,.25,4.6,0xc8102e,-20,2.95,-12,0);for(let i=0;i<7;i++)bx(.5,.35,.1,i%2?0xffffff:0xc8102e,-23.25+i,2.7,-9.75,0);
 bx(6.6,1.05,.6,0x7a5236,-20,.52,-10.2);sign(UG,"SNACK STAND",-20,3.4,-10.3,5,.7,"#c8102e","#ffffff",0);
 const menu=A.ctex(512,512,(c,w,h)=>{c.fillStyle="#14123a";c.fillRect(0,0,w,h);c.fillStyle="#ffd23f";c.font="bold 46px Arial";c.textAlign="center";c.fillText("MENU",w/2,60);c.font="30px Arial";c.fillStyle="#fff";c.textAlign="left";
  H.JOBS.concession.menu.forEach((m,i)=>{c.fillText(m[0],30,110+i*38);c.textAlign="right";c.fillText(H.money(m[1]),w-30,110+i*38);c.textAlign="left"})});
 const mb=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:menu,toneMapped:false}));mb.position.set(-18,1.75,-13.82);UG.add(mb)}
/* dugout bench + water cooler + bat rack */
{bx(8,.5,1,0x5a3d26,2,.25,16);bx(8,2.2,.2,0x2e3a48,2,1.1,16.7);const cool=new T.Mesh(new T.CylinderGeometry(.35,.35,.8,14),mt(0xff7a1a));cool.position.set(-1.5,.9,16);UG.add(cool)}
/* rain tarp rolled beside the infield (the field crew needs its area) */
{const tarp=new T.Mesh(new T.CylinderGeometry(.45,.45,7,14),mt(0x2b6fd8,{roughness:.6}));tarp.rotation.z=Math.PI/2;tarp.position.set(-3,.45,-.4);tarp.castShadow=true;UG.add(tarp)}
/* celebration: fireworks (hidden until the big game) */
const FW=[];{const cols=[0xffd23f,0xff5a8a,0x2bd9ff,0x8fe36a];for(let i=0;i<40;i++){const m=new T.Mesh(new T.SphereGeometry(.22,6,5),new T.MeshBasicMaterial({color:cols[i%4]}));m.visible=false;UG.add(m);FW.push({m,v:new V3(),t:0})}}
const HEMI=new T.HemisphereLight(0xcfe6ff,0x6a8a4a,1.1);UG.add(HEMI);const FILL=new T.PointLight(0xfff1d8,12,160);FILL.position.set(0,30,0);UG.add(FILL);FILL.userData.hemi=HEMI;
UG.updateMatrixWorld(true);solidsOf(UG);
try{A.mergeStatic(UG,new Set([SB,...FW.map(f=>f.m)]))}catch(e){console.error(e)}
ROOMS.uptown={cx:0,cz:UZ,ST:[],g:UG,light:FILL,w:UW,d:UD,h:40,open:true,exit:{x:-UW/2+1.5,z:UZ},
  spawns:{west:{x:-UW/2+3.5,z:UZ,yaw:Math.PI/2}},
  exits:[{x:-UW/2+1.3,z:UZ,to:"market",spawn:"east",label:"Press E — back to Market Street ←"}]};
ROOMS.market.spawns.east={x:MW/2-4.2,z:MZ-6.4,yaw:-Math.PI/2};
/* invisible walls around the field */
[[-UW/2-.4,0,.8,UD],[UW/2+.4,0,.8,UD],[0,-UD/2-.4,UW,.8],[0,UD/2+.4,UW,.8]].forEach(([x,z,w,d])=>{bx(w,4,d,0x000000,x,2,z).visible=false});bx(7,.9,.9,0x000000,-3,.45,-.4).visible=false;solidsOf(UG);
try{roomLights()}catch(_){}
/* ---------- people ---------- */
const PPL={coach:{n:"hero11",name:"Captain Rivera",x:-24,z:2,h:1.85,voice:"coach",face:Math.PI/2},
  grounds:{n:"hero05",name:"Jade (field crew)",x:-5,z:-4,h:1.75,voice:"grounds",face:0},
  tix:{n:"hero02",name:"Ticket Crew",x:-24.9,z:11.6,h:1.7,voice:"tix",face:0},
  snack:{n:"hero09",name:"Snack Crew",x:-21.9,z:-12.2,h:1.75,voice:"snack",face:0}};
let loaded=false;
function loadPeople(){if(loaded)return;loaded=true;let i=0;const keys=Object.keys(PPL);const next=()=>{if(i>=keys.length)return;const k=keys[i++],p=PPL[k];
  loadChar(CHAR3D(p.n),p.h).then(a=>{if(a){S.remove(a.g);UG.add(a.g);a.g.position.set(p.x,0,p.z);a.g.rotation.y=p.face;p.a=a}setTimeout(next,300)})};next()}
if(window.CINEMA)for(const k in PPL){const p=PPL[k];CINEMA.register("up_"+k,{name:p.name,key:p.voice,pos:()=>new V3(p.x,0,UZ+p.z),head:()=>p.a&&window.boneHead?boneHead(p.a,new V3(p.x,1.8,UZ+p.z)):new V3(p.x,1.8,UZ+p.z),act:()=>p.a})}
/* ---------- story ---------- */
const ST=()=>A.st();
const M=A.heroL;
CITY.MISSIONS.push(
 {id:"c2",title:"Chapter 2: The Big Game",obj:"Go through the gate at the east end of Market Street and find Captain Rivera",at:()=>({area:"uptown",x:PPL.coach.x+1.5,z:UZ+PPL.coach.z})},
 {id:"field",title:"Fix the Field",obj:"Help Jade from the field crew get the field ready",at:()=>({area:"uptown",x:PPL.grounds.x,z:UZ+PPL.grounds.z+1.6})},
 {id:"tix",title:"Ticket Booth",obj:"Open the ticket booth: count the seats and plan the tickets",at:()=>({area:"uptown",x:-27,z:UZ+12.6})},
 {id:"snack",title:"Snack Stand",obj:"Work a shift at the snack stand",at:()=>({area:"uptown",x:-20,z:UZ-8.6}),job:"concession"},
 {id:"board",title:"Game Time",obj:"Put the game schedule on the scoreboard",at:()=>({area:"uptown",x:26,z:UZ-24})},
 {id:"game",title:"Play Ball!",obj:"Take your seat in the bleachers for the big game",at:()=>({area:"uptown",x:BL.x,z:UZ+BL.z+2.2})},
 {id:"c2done",title:"Chapter 2 complete!",obj:"Chapter 2 complete — you helped Uptown play ball! Work any job to keep earning.",at:()=>({area:"uptown",x:BL.x,z:UZ+BL.z+2.2})});
const C2=8;/* mission index of the first Chapter 2 mission */
const solved=id=>CITY.log.some(e=>e.ev==="moment"&&e.id===id&&e.c===e.want);
function quiz(list,done){/* list of [id,kind,opt]: each must be answered right before the next */
  const go=i=>{if(i>=list.length){done();return}const [id,kind,opt]=list[i];CITY.ask(id,kind,opt,()=>{if(solved(id))go(i+1);else A.toast("Try that one again when you're ready. Press E on it!")})};go(0)}
function toUptown(){if(!ST().done){A.toast("🔒 Uptown opens after the Block Party (finish Chapter 1 first)");return}
  goRoom("uptown","west");loadPeople();if(ST().m===7)A.advance(C2);if(ST().m>C2+4&&!CITY.boardSet){CITY.boardSet=1;SB.material.map=boardTex("GAME DAY: SATURDAY");SB.material.needsUpdate=true}A.hud();CITY.log.push({ev:"area",to:"uptown"})}
CITY.toUptown=toUptown;
const coachTalk=()=>{const m=ST().m;
  if(m<=C2)A.talk("up_coach",["Hey! You're the kid who saved the Block Party, right?","I'm Rivera, captain of the Uptown Tigers. We play the Harlem Hawks on Saturday, the biggest game of the year.",M("How can I help?"),"Everything is behind! The field needs fixing, the ticket booth isn't open, and our snack stand has no cashier.","Start with Jade on the field crew, over by the infield."],()=>A.advance(C2+1));
  else if(m>=C2+6)A.talk("up_coach",["Best game ever! You can work the snack stand any time.","Remember: count up from the total and your change will always be fair."]);
  else A.talk("up_coach",["Thanks for pitching in!","Your next job: "+A.cur().obj+"."])};
function groundsTalk(){const m=ST().m;if(m<C2+1){A.talk("up_grounds",["Hi there! Talk to Captain Rivera first, over by the gate."]);return}
  if(m>C2+1){CITY.ask("up_tarp_p","area",{thing:"rain tarp",title:"Field crew practice",icon:"📐"});return}
  A.talk("up_grounds",["Rain is coming Friday. We have to cover the infield dirt with a tarp.","Then the bullpen needs a new fence all the way around.",M("So I need area for the tarp and perimeter for the fence?"),"Exactly! Area covers the inside. Perimeter goes around the outside."],()=>
    quiz([["up_tarp","area",{thing:"rain tarp",title:"Cover the infield (area)",icon:"📐"}],["up_fence","perim",{thing:"bullpen",title:"Fence the bullpen (perimeter)",icon:"🚧"}]],()=>{A.giveXP(20);A.talk("up_grounds",["Perfect measuring! The field is ready.","The captain says the ticket booth is next. It's by the gate."],()=>A.advance(C2+2))}))}
function tixTalk(){const m=ST().m;if(m<C2+2){A.talk("up_tix",["The booth opens soon. Captain Rivera knows the plan!"]);return}
  if(m>C2+2){CITY.ask("up_budget_p","budget",{thing:"ticket",title:"Ticket budget practice",icon:"🎟️"});return}
  A.talk("up_tix",["We need to know how many fans fit in the bleachers, and families need to plan their money.",M("Let's count the seats first.")],()=>
    quiz([["up_seats","rows",{rows:6,thing:"seats",where:"bleacher section",title:"Count the seats",icon:"💺"}],["up_budget","budget",{thing:"ticket",title:"Plan a family's tickets",icon:"🎟️"}]],()=>{A.giveXP(20);A.talk("up_tix",["Booth's open! Smart shoppers always check what's left over.","The snack stand needs a cashier. Go help out!"],()=>A.advance(C2+3))}))}
function boardTalk(){const m=ST().m;if(m<C2+4){A.toast("The scoreboard is waiting for the schedule. Keep going on your missions!");return}
  CITY.ask(m===C2+4?"up_time":"up_time_p","elapsed",{what:"The big game",title:m===C2+4?"Post the schedule (elapsed time)":"Scoreboard practice",icon:"⏱️"},()=>{if(m===C2+4&&solved("up_time")){const q=/starts at (\S+) and ends at (\d+:\d\d)/.exec(CITY.lastMoment.q);SB.material.map=boardTex(q?"SATURDAY  "+q[1]+" – "+q[2]:"GAME DAY: SATURDAY");SB.material.needsUpdate=true;CITY.boardSet=1;A.giveXP(15);A.talk("up_coach",["The schedule is up! Fans will know exactly when to come.","Grab a seat in the bleachers. It's game time!"],()=>A.advance(C2+5))}})}
let fwT=0;
function bigGame(){if(ST().m!==C2+5){A.toast(ST().m>C2+5?"⚾ Go Tigers! (Chapter 2 complete)":"The big game hasn't started yet.");return}
  P.x=BL.x;P.z=UZ+BL.z+1.4;fwT=now();A.talk("up_coach",["Here we go! Bottom of the ninth, the Tigers are down by one...","CRACK! A hit! Two runs score! The Tigers win!",M("We did it! The field, the tickets, the snacks, the schedule!"),"You kept it fair and you did the math. That's what a real teammate does."],()=>{ST().c2=1;A.save();A.giveXP(120,30);A.rep(2,"you helped Uptown play ball!");try{confetti(P.x,P.fy+1.6,P.z)}catch(_){}A.advance(C2+6)})}
/* snack stand job: where you stand, the customer, the camera */
CITY.LAYOUT=CITY.LAYOUT||{};CITY.SPOT=CITY.SPOT||{};
CITY.LAYOUT.concession=()=>({me:{x:-20,z:UZ-11.4,yaw:0},cust:{x:-20,z:UZ-8.6},cam:[-15.6,2.7,UZ-6.6],look:[-20.2,1.35,UZ-10.4],buddy:{x:-17.8,z:UZ-11.6}});
CITY.SPOT.concession=()=>({x:-20,z:UZ-8.6});
const _onStory=CITY.onStory;CITY.onStory=function(ev,arg){if(_onStory&&_onStory(ev,arg))return true;
  if(ev==="shift"&&arg==="concession"&&ST().m===C2+3){A.talk("up_coach",["Sold out of popcorn! And every customer got the right change.","Last thing: the scoreboard needs the game schedule."],()=>A.advance(C2+4));return true}return false};
/* what you can press E on */
const SPOTS=[
 {x:PPL.coach.x+1.2,z:PPL.coach.z,r:2.4,label:()=>"Press E — talk to Captain Rivera ⚾",fn:coachTalk},
 {x:PPL.grounds.x,z:PPL.grounds.z+1.4,r:2.4,label:()=>"Press E — talk to Jade from the field crew 📐",fn:groundsTalk},
 {x:-27,z:12.4,r:2.2,label:()=>"Press E — the ticket booth 🎟️",fn:tixTalk},
 {x:-20,z:-8.6,r:2.2,label:()=>A.unlocked("concession")?"Press E — work the snack stand 🌭":"🔒 Snack stand",fn:()=>A.startShift("concession")},
 {x:26,z:-24,r:3.2,label:()=>"Press E — the scoreboard ⏱️",fn:boardTalk},
 {x:BL.x,z:BL.z+2.2,r:3.2,label:()=>ST().m===C2+5?"Press E — take your seat for the big game! ⚾":"Press E — the bleachers 💺",fn:()=>ST().m===C2+5?bigGame():CITY.ask("up_rows_p","rows",{rows:6,thing:"seats",where:"bleacher section",title:"Bleacher math",icon:"💺"})},
 
 {x:-2.6,z:14.8,r:1.8,label:()=>"Press E — the team water cooler 💧",fn:()=>CITY.ask("up_cups","share",{thing:"cups of water",title:"Team water break",icon:"💧"})}];
const _int=interactions;interactions=function(){const L=_int();if(QG||CITY.ui)return L;const add=[];
  if(AREA==="market"&&Math.abs(P.z-MZ)<8)add.push({type:"city",x:MW/2-2.2,z:MZ,r:2.6,label:ST().done?"Press E — go through the gate to Uptown ⚾ →":"🔒 Uptown opens after the Block Party",fn:toUptown});
  if(AREA==="uptown")for(const s of SPOTS)add.push({type:"city",x:s.x,z:UZ+s.z,r:s.r,label:s.label(),fn:s.fn});
  if(!add.length)return L;const near=add.filter(d=>Math.hypot(d.x-P.x,d.z-P.z)<d.r);return near.concat(L,add.filter(d=>!near.includes(d)))};
const _try=tryDoor;tryDoor=function(){const d=nearDoor;if(d&&d.type==="city")return d.fn();return _try()};
/* a big sign in front of the old construction fence */
{const gate=new T.Group();gate.position.set(MW/2-1.6,0,MZ);S.add(gate);CITY.upSign=gate;
 const tx=A.ctex(1024,200,(c,w,h)=>{c.fillStyle="#1f7a72";c.fillRect(0,0,w,h);c.fillStyle="#fff";c.font="bold 76px Arial";c.textAlign="center";c.fillText("UPTOWN BALLFIELD  →",w/2,128)});
 const pl=new T.Mesh(new T.PlaneGeometry(6.4,1.25),new T.MeshBasicMaterial({map:tx,toneMapped:false}));pl.rotation.y=-Math.PI/2;pl.position.set(0,2.6,0);gate.add(pl)}
const _ug=updateGame;updateGame=function(dt,t){_ug(dt,t);
  if(CITY.upSign)CITY.upSign.visible=!!ST().done;
  if(AREA==="uptown"){loadPeople();
    if(ST().m===C2&&!CITY.ui&&!document.body.classList.contains("cnOn")&&Math.hypot(P.x-PPL.coach.x,P.z-UZ-PPL.coach.z)<4.2&&!CITY.coachSeen){CITY.coachSeen=1;coachTalk()}
    if(fwT&&now()-fwT<9000){const e=(now()-fwT)/1000;FW.forEach((f,i)=>{const burst=Math.floor(e*1.5+i/10)%4;const tt=(e*1.5+i/10)%1;if(tt<.05){f.v.set((Math.random()-.5)*8,6+Math.random()*4,(Math.random()-.5)*8);f.o=new V3(10+(burst-1.5)*8,14,-6)}if(f.o){f.m.visible=true;f.m.position.set(f.o.x+f.v.x*tt,f.o.y+f.v.y*tt-4.9*tt*tt,f.o.z+f.v.z*tt)}})}else if(fwT){FW.forEach(f=>f.m.visible=false);fwT=0}}};
CITY.UP={UZ,PPL,BL,toUptown,coachTalk,groundsTalk,tixTalk,boardTalk,bigGame,C2,solved,SPOTS};
})();
