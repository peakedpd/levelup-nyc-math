"use strict";
/* =====================================================================
   LevelUp life3d.js: makes the open map touchable (loaded after uptown3d.js).
   Market Street sidewalks, the Uptown ballfield, the rooftop and the walls of every shop: almost everything you can
   see answers the E key with something that moves, lights up or makes a sound, and many ask a short 4th-grade question
   (hustle_core.js HUSTLE.moment, checked by tools/verify_hustle.js) or teach a life skill (saving, recycling, crossing safely,
   reading a schedule, leaving on time).
   Also: batting practice (time your swing, then name the fraction), run the bases, pick up litter, 10 hidden Golden Tokens.
   All shapes are merged by material, and one shared pool of 36 small meshes does every particle effect.
   ===================================================================== */
(function(){
if(!window.CITY||!CITY.api||!window.HUSTLE||!CITY.UP)return;
const H=HUSTLE,A=CITY.api,MZ=CITY.MZ,UZ=CITY.UP.UZ,mt=A.mt,V3=T.Vector3,now=()=>performance.now(),ST=()=>A.st();
const MG=new T.Group();MG.position.set(0,0,MZ);S.add(MG);const UG=new T.Group();UG.position.set(0,0,UZ);S.add(UG);
const bx=(g,w,h,d,c,x,y,z,solid=1,o)=>box(g,w,h,d,typeof c==="number"?mt(c,o):c,x,y,z,solid);
const cyl=(g,r,h,c,x,y,z,o,seg=14)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,seg),typeof c==="number"?mt(c,o):c);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
const KEEP=new Set(),PROPS=[],TICKS=[];
/* one list for every spot: area, world x/z, radius, label (text or function), what it does */
const spot=(area,x,z,r,label,fn,id)=>PROPS.push({area,x,z:area==="market"?MZ+z:area==="uptown"?UZ+z:z,r,label,fn,id:id||area+"_"+PROPS.length});
const ask=(id,kind,opt)=>CITY.ask(id,kind,opt);
const today=()=>new Date().toDateString();
const daily=(k,max=1)=>{const s=ST();s.day=s.day&&s.day.d===today()?s.day:{d:today()};const n=s.day[k]||0;if(n>=max)return false;s.day[k]=n+1;A.save();return true};
/* ---------- shared particles ---------- */
const PT=[];for(let i=0;i<36;i++){const m=new T.Mesh(new T.SphereGeometry(.09,5,4),new T.MeshBasicMaterial({color:0xffffff}));m.visible=false;S.add(m);PT.push({m,v:new V3(),life:0,g:9})}
function burst(x,y,z,col,n=14,up=3,spread=2.4,g=9,life=1.1){let c=0;for(const p of PT){if(c>=n)break;if(p.life>0)continue;c++;p.m.visible=true;p.m.material.color.setHex(Array.isArray(col)?col[c%col.length]:col);p.m.position.set(x+(Math.random()-.5)*.5,y,z+(Math.random()-.5)*.5);p.v.set((Math.random()-.5)*spread,up*(.6+Math.random()*.6),(Math.random()-.5)*spread);p.g=g;p.life=life*(.7+Math.random()*.5)}}
/* ---------- tones (DJ booth, drums) ---------- */
let AC=null;function tone(f,at,len=.18,type="triangle",vol=.12){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+len)}catch(_){}}
/* ===== MARKET STREET ===== */
/* street lamps: a glow you can switch */
const glowM=new T.MeshBasicMaterial({color:0xffe6a0,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide}),glowG=new T.ConeGeometry(1.5,4.2,18,1,true);
for(let x=-44;x<=44;x+=12)[-4.6,4.6].forEach(z=>{let on=null;spot("market",x,z+(z<0?-.9:.9),.95,"Press E — switch the street lamp 💡",()=>{if(!on){on=new T.Mesh(glowG,glowM);on.position.set(x,2.5,z+(z<0?.3:-.3));MG.add(on)}else on.visible=!on.visible;A.sfx("ding")})});
/* trees: shake the leaves */
[[-35,-8.2],[-31,-8.2],[-13,-8.2],[-3,-8.2],[7,-8.2],[14,-8.2],[31,-8.2],[37,-8.2],[-35,8.2],[-25,8.2],[-14,8.2],[-6,8.2],[9,8.2],[16,8.2]].forEach(([x,z],i)=>spot("market",x,z+(z<0?1:-1),1,"Press E — shake the tree 🌳",()=>{burst(x,3.4,MZ+z,[0x3f8f3a,0x7bc043,0xe8a33d],16,.6,3,1.6,2.2);A.sfx("ding");if(i%3===0)ask("tree_"+i,"share",{thing:"leaves",title:"Leaf pile",icon:"🍂"})}));
/* benches: life-skill tips */
const TIPS=["Life skill: make a list before you shop. You buy what you need, not just what you see.","Life skill: save first, spend second. Even $1 a day is $30 in a 30-day month.","Life skill: count your change before you leave the counter. Everyone makes mistakes.","Life skill: to be on time, count back from when you have to be there.","Life skill: compare prices. 2 for $5 costs $2.50 each.","Life skill: a bargain is only a bargain if you needed it.","Life skill: if you find extra change, give it back. Trust is worth more than coins."];
let tipI=0;const tip=()=>{const t=TIPS[tipI++%TIPS.length];say("💡",t,P.x,2.6,P.z);BUBW.t=now()+3500;A.sfx("ding");CITY.log.push({ev:"tip",t})};
[[-15,-7.8],[14,7.8],[-34,7.8]].forEach(([x,z])=>spot("market",x,z+(z<0?.9:-.9),1.3,"Press E — rest on the bench 🪑",tip));
/* hydrants */
[[-25,-4.6],[16,4.6]].forEach(([x,z],i)=>spot("market",x+(i?1.1:-1),z+(z<0?-.9:.9),1.1,"Press E — open the fire hydrant 💦",()=>{burst(x,.7,MZ+z,0x7fd4ff,24,4.5,3.5,9,1.3);A.sfx("ding");ask("mk_hydrant"+i,"rate",{thing:"fire hydrant",unit:"gallons",per:"second",title:"Fire hydrant",icon:"💦"})}));
/* crosswalk buttons */
[[-8.4,-4.5],[-3.6,4.5]].forEach(([x,z])=>{bx(MG,.18,.26,.1,0xffd23f,x,1.15,z+(z<0?-.13:.13),0);spot("market",x,z+(z<0?-.9:.9),1.15,"Press E — push the crosswalk button 🚸",()=>{const c=A.SIG.t%16;if(A.SIG.walk){A.toast("🚶 It's WALK right now. Look both ways and cross!");return}if(c<7.5)A.SIG.t+=7.5-c;A.toast("✋ Button pushed. Wait for WALK, then look both ways.");A.sfx("ding");CITY.log.push({ev:"xbutton"})})});
/* trash + recycling cans */
const CANS=[["market",-27,-5],["market",12,-5],["market",-10,5],["market",22,5],["uptown",-31,5],["uptown",-14,-9]];
CANS.forEach(([a,x,z])=>{const g=a==="market"?MG:UG;cyl(g,.34,.9,0x1f5a8a,x,.57,z,{roughness:.6}).userData.solid=1;cyl(g,.37,.08,0xe9e0cf,x,1.05,z);
  const dz=a==="market"?(z<0?-1:1):1;spot(a,x,z+dz,1.25,()=>HAND?`Press E — recycle ${HAND} piece${HAND>1?"s":""} of litter ♻️`:"Press E — check the recycling can ♻️",()=>{if(HAND){HOLD.toss(HAND>1?BAG:heldM||BAG,x,1.05,(a==="market"?MZ:UZ)+z);if(heldM){S.remove(heldM);heldM=null}BAG.visible=false;const n=HAND;HAND=0;let xp=0;for(let i=0;i<n;i++)if(daily("lit",10))xp+=2;if(xp)A.giveXP(xp);A.toast(`♻️ You recycled ${n}! ${xp?"+"+xp+" XP · ":""}Thanks for keeping the block clean.`,"#6dff6b");if(LIT.every(l=>!l.m.visible))A.rep(1,"the whole block is clean");A.sfx("cash");CITY.log.push({ev:"recycle",n})}else A.toast("Bottles, cans and paper go in here. Look for litter on the ground!")})});
let HAND=0,held=null,heldM=null,heldT=0;const LIT=[];
/* the litter you picked up shows in your hand; from the second piece on, it goes in a litter bag that hangs from your fist and fills up */
const BAG=(()=>{const g=new T.Mesh(new T.LatheGeometry([[0,-.3],[.12,-.29],[.17,-.2],[.17,-.08],[.1,.05],[.035,.13],[.05,.17],[.06,.2]].map(q=>new T.Vector2(q[0],q[1])),16),new T.MeshStandardMaterial({color:0x2f9e6e,roughness:.45,side:T.DoubleSide,transparent:true,opacity:.92}));g.visible=false;S.add(g);return g})();
TICKS.push(t=>{const one=HAND&&heldM&&(HAND===1||t-heldT<900);if(heldM&&!one){S.remove(heldM);heldM=null}const bag=HAND>1&&!one;BAG.visible=bag;if(CITY.ui||document.body.classList.contains("cnOn")&&!HAND)return;if(one)HOLD.hand(heldM,"palm",LITTER_NAME(heldM));else if(bag)HOLD.hand(BAG,"hang","litter bag")});
const LITTER_NAME=m=>m.children.length?"soda can":"snack wrapper";
[["market",-38,-6.8],["market",-4,-6.9],["market",27,-6.6],["market",-20,6.9],["market",6,7.4],["market",33,9.5],["uptown",-30,-4],["uptown",-12,18],["uptown",22,20],["uptown",4,-18]].forEach(([a,x,z],i)=>{const g=a==="market"?MG:UG,m=i%2?LITTER3D.can(["#c0392b","#1f6fd0","#1d8a3a"][i%3]):LITTER3D.wrapper(),gy=a==="market"?.12:0;m.position.set(x,gy+(i%2?.068:.03),z);m.castShadow=true;g.add(m);if(i%2)m.rotation.z=Math.PI/2;m.rotation.y=i*.8;KEEP.add(m);m.children.forEach(k=>KEEP.add(k));LIT.push({m});
  PROPS.push({area:a,x,z:(a==="market"?MZ:UZ)+z,r:1.2,id:"litter_"+i,label:"Press E — pick up the litter 🥤",on:()=>m.visible,fn:()=>{m.updateWorldMatrix(true,false);held=m.clone();m.matrixWorld.decompose(held.position,held.quaternion,held.scale);held.visible=true;S.add(held);if(heldM)S.remove(heldM);heldM=held;heldT=now();m.visible=false;HAND++;A.sfx("ding");A.toast(`🥤 Litter: ${LIT.filter(l=>!l.m.visible).length} of ${LIT.length} picked up. Take it to a recycling can ♻️`)}})});
/* mailbox, newspaper box, bus stop, parking meters, savings machine */
{const g=MG;bx(g,.7,1,.6,0x1f4f9a,-36,.66,-5);const top=cyl(g,.35,.6,0x1f4f9a,-36,1.16,-5);top.rotation.x=Math.PI/2;spot("market",-36,-6,1.2,"Press E — mail a letter ✉️",()=>{A.sfx("ding");ask("mk_mail","price",{thing:"stamps",price:75,title:"Mailbox",icon:"✉️"})});
 bx(g,.6,1,.5,0xd93a3a,-12,.62,-5);bx(g,.46,.4,.02,0xf4f1ea,-12,.82,-5.26,0);spot("market",-12,-6,1.2,"Press E — read the news 📰",()=>ask("mk_news","round",{what:"fans came to the last Uptown Tigers game",title:"Today's news",icon:"📰"}));
 bx(g,.1,2.6,.1,0x3b3f47,9.5,1.4,5);sign(g,"🚌 BUS M4",9.5,2.5,5.07,1.3,.5,"#1f4f9a","#ffffff",0);sign(g,"🚌 BUS M4",9.5,2.5,4.93,1.3,.5,"#1f4f9a","#ffffff",Math.PI);spot("market",9.5,6,1.2,"Press E — read the bus schedule 🚌",()=>ask("mk_bus","elapsed",{what:"The bus ride",title:"Bus schedule",icon:"🚌"}));
 [[-24,5],[-1.5,-5],[10,-5],[34,-5]].forEach(([x,z],i)=>{bx(g,.08,1,.08,0x8a8f98,x,.62,z);bx(g,.24,.36,.18,0x3b3f47,x,1.28,z,0);spot("market",x,z+(z<0?-1:1),1.05,"Press E — feed the parking meter 🪙",()=>{A.sfx("cash");ask("mk_meter"+i,"rate",{thing:"parking meter",unit:"minutes",per:"quarter",title:"Parking meter",icon:"🪙"})})});
 bx(g,1.1,1.7,.5,0x1d8a3a,33.6,.97,-8.6);bx(g,.8,.5,.04,mt(0x17ff9a,{emissive:0x0a6a40,emissiveIntensity:.8}),33.6,1.35,-8.33,0);sign(g,"SAVINGS",33.6,2.05,-8.3,1.3,.36,"#1d8a3a","#ffffff",0);
 spot("market",33.6,-7.2,1.3,()=>`Press E — save $1.00 at the savings machine 🏦 (saved ${H.money(ST().saved||0)})`,()=>{const s=ST();if(s.cash<100){A.toast("You need $1.00 to save. Work a shift to earn some!");return}s.cash-=100;s.saved=(s.saved||0)+100;A.save();A.hud();A.sfx("cash");const d=s.saved/100;if(daily("save"))A.giveXP(5);A.toast(`🏦 You saved ${H.money(s.saved)}. Saving $1 every day for 4 weeks is $28!`,"#6dff6b");CITY.log.push({ev:"save",cents:s.saved});if(d%5===0)ask("mk_save","budget",{thing:"toy",title:"Savings goal",icon:"🏦"})})}
/* hopscotch: each hop skip-counts */
{const sq=[0xffffff,0xffd23f,0x2bd9ff,0xff8ad8];for(let i=0;i<8;i++){const m=new T.Mesh(new T.PlaneGeometry(.62,.62),mt(sq[i%4],{roughness:.9}));m.rotation.x=-Math.PI/2;m.position.set(-19.5+i*.72,.135,7.1);MG.add(m)}
 let hop=null;spot("market",-17,7.1,1.9,"Press E — play hopscotch (skip count!) 🦘",()=>{if(hop)return;const by=[3,4,6,7,8,9,12][Math.floor(Math.random()*7)];hop={by,i:0,t:now()-400};CITY.log.push({ev:"hop",by})});
 TICKS.push(t=>{if(!hop||t-hop.t<420)return;if(AREA!=="market"||hop.i>=8){if(hop.i>=8){A.toast(`🦘 You skip-counted by ${hop.by}s to ${hop.by*8}!`,"#ffd23f");if(daily("hop",3))A.giveXP(2)}hop=null;return}hop.i++;hop.t=t;say("🦘",String(hop.by*hop.i),-19.5+(hop.i-1)*.72,1.6,MZ+7.1);burst(-19.5+(hop.i-1)*.72,.3,MZ+7.1,sq[hop.i%4],4,1.6,1,6,.5);tone(260+hop.i*50,0,.14)})}
/* bucket drums + DJ booth */
{[[-28.4,.5],[-27.9,.42],[-27.5,.36]].forEach(([x,h],i)=>cyl(MG,.22,h,[0xffffff,0xff7a1a,0x2b6fd8][i],x,.12+h/2,5.3));
 spot("market",-28,6.1,1.25,"Press E — play the bucket drums 🥁",()=>{[0,.25,.5,.62,.75,1,1.25,1.5,1.62,1.75].forEach((t,i)=>tone([90,160,90,160,220][i%5],t,.12,"square",.1));burst(-28,1,MZ+5.3,[0xffd23f,0xff3bd4],8,2.4,1.5,6,.9);if(daily("drum"))ask("mk_drum","rate",{thing:"drum beat",unit:"taps",per:"measure",title:"Drum beat",icon:"🥁"})});
 spot("market",35+3.4,15-4,1.4,"Press E — mix a beat at the DJ booth 🎧",()=>{const n=[262,330,392,523,392,330,294,392];n.forEach((f,i)=>{tone(f,i*.2,.2);tone(f/2,i*.2,.1,"square",.05)});CITY.partyT=now();burst(35,2.5,MZ+13,[0xff3bd4,0x2bd9ff,0xffd23f],18,3,5,5,1.3)})}
/* apartment buzzers: neighbors answer */
const NB=[["Mrs. Chen","I'm making dumplings! 6 in each basket, 4 baskets. That's 24!"],["Mr. Diaz","Hola! Can you remind my son? Homework first, then the game."],["The Okoye twins","We split everything in half. Even the last cookie!"],["Ms. Rosen","I save all my quarters in a jar. 4 quarters, one dollar!"],["DJ Ray","Party's Saturday! I have 120 songs. At 3 minutes each, that's 6 hours!"],["Grandpa Lou","I've lived here 48 years. That's 4 dozen!"]];
[[-40,-1],[-10,-1],[30,-1],[-30,1],[0,1],[20,1]].forEach(([x,s],i)=>{bx(MG,.3,.45,.08,0xc9ced4,x+1.9,1.45,s*8.92,0);spot("market",x+1.9,s*8,1.05,"Press E — ring the apartment buzzer 🔔",()=>{tone(880,0,.15);tone(660,.18,.25);say(NB[i][0],NB[i][1],x+1.9,2.4,MZ+s*8.3);BUBW.t=now()+3500;CITY.log.push({ev:"buzz",i})})});
/* ===== UPTOWN BALLFIELD ===== */
{const g=UG;[[-30,-28],[32,-28],[32,26]].forEach(([x,z])=>{const c=new T.Mesh(new T.ConeGeometry(5,14,20,1,true),glowM);c.position.set(x,7.2,z+(z<0?3:-3));c.visible=false;g.add(c);KEEP.add(c);spot("uptown",x,z+(z<0?1.5:-1.5),1.6,"Press E — switch on the stadium lights 💡",()=>{c.visible=!c.visible;A.sfx("ding")})});
 /* bat rack, ball bucket, flagpole, popcorn machine, distance sign, team photo board, picnic table, water sprinkler */
 bx(g,2.2,1,.3,0x7a5236,7.6,.5,16.6);for(let i=0;i<6;i++)cyl(g,.05,1.05,[0xd9a560,0x2c2f33][i%2],6.8+i*.32,.75,16.35,{},8);spot("uptown",7.6,15.2,1.3,"Press E — check the bat rack 🏏",()=>ask("up_rack","rows",{thing:"bats",where:"bat rack",title:"Bat rack",icon:"🏏"}));
 cyl(g,.3,.5,0xffffff,4.6,.25,13.6).userData.solid=1;for(let i=0;i<7;i++){const b=new T.Mesh(new T.SphereGeometry(.09,8,6),mt(0xffffff));b.position.set(4.6+Math.cos(i)*.16,.54,13.6+Math.sin(i)*.16);g.add(b)}spot("uptown",4.6,12.6,1.2,"Press E — count the baseballs ⚾",()=>ask("up_balls","share",{thing:"baseballs",who:"teams",title:"Ball bucket",icon:"⚾"}));
 cyl(g,.06,8,0xdfe6ee,-33,4,-20).userData.solid=1;const fl=bx(g,1.8,1.1,.04,0x2b6fd8,-32.05,7.2,-20,0);KEEP.add(fl);let flUp=0;spot("uptown",-32,-19,1.5,"Press E — raise the team flag 🚩",()=>{flUp=now();A.sfx("cash")});TICKS.push(t=>{const e=flUp?(t-flUp)/2500:1;fl.position.y=e<1?1.6+5.6*e:7.2});
 bx(g,.9,1.3,.7,0xc8102e,-15,1.1,-12.4);bx(g,.7,.6,.5,mt(0xfff2c0,{emissive:0xffc66b,emissiveIntensity:.5}),-15,1.35,-12.03,0);spot("uptown",-15,-10.9,1.3,"Press E — pop some popcorn 🍿",()=>{burst(-15,1.8,UZ-12,[0xfff6dd,0xffe9a8],20,3.4,1.8,7,1.2);A.sfx("ding");ask("up_pop","price",{thing:"popcorns",price:275,title:"Popcorn machine",icon:"🍿"})});
 sign(g,"200 FT",10,1.1,-31.57,2.6,.8,"#1f5a35","#ffd23f",0);spot("uptown",10,-29.8,2,"Press E — read the distance sign 📏",()=>ask("up_dist","yards",{thing:"throw from the fence",title:"Outfield distance",icon:"📏"}));
 bx(g,3,.1,1.2,0x8a5a32,-14,.8,20);bx(g,3,.08,.4,0x8a5a32,-14,.45,19);bx(g,3,.08,.4,0x8a5a32,-14,.45,21);bx(g,.2,.8,.9,0x5a3d26,-14,.4,20);spot("uptown",-14,18.2,1.6,"Press E — share the team pizza 🍕",()=>ask("up_pizza","pizza",{title:"Picnic table",icon:"🍕"}));
 cyl(g,.12,.3,0x2c2f33,20,.15,14);spot("uptown",20,15.2,1.6,"Press E — turn on the sprinkler 💦",()=>{burst(20,.4,UZ+14,0x7fd4ff,30,4.5,6,9,1.4);ask("up_sprink","rate",{thing:"sprinkler",unit:"gallons",per:"minute",title:"Sprinkler",icon:"💦"})});
 spot("uptown",1,14.9,1.3,"Press E — rest on the team bench 🪑",tip);spot("uptown",-3,.9,1.5,"Press E — unroll the rain tarp 📐",()=>ask("up_tarp2","area",{thing:"rain tarp",title:"Rain tarp",icon:"📐"}))}
/* batting practice: pitch flies in, press E / Space / tap to swing, 5 pitches, then name the fraction */
const ball=new T.Mesh(new T.SphereGeometry(.14,10,8),new T.MeshBasicMaterial({color:0xffffff}));ball.visible=false;S.add(ball);
const bat=new T.Mesh(new T.CylinderGeometry(.06,.035,1.05,8),mt(0xd9a560));bat.visible=false;S.add(bat);
const BH=document.createElement("button");BH.id="batBtn";BH.style.cssText="position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:40;display:none;border:0;border-radius:18px;padding:16px 34px;font:900 24px 'Trebuchet MS',sans-serif;background:#ffd23f;color:#14123a;box-shadow:0 5px 0 #a9861a;cursor:pointer";document.body.appendChild(BH);
let BT=null;const PLATE=new V3(10,1.1,UZ+11.8),MOUND=new V3(10,1.5,UZ+4),FLY=1300,WIN=.17;
function batStart(){if(BT||CITY.ui)return;CITY.ui="bat";try{document.exitPointerLock()}catch(_){}BT={n:0,hits:0,t:now()+1100,sw:0,res:null};P.x=8.9;P.z=UZ+11.8;P.yaw=Math.PI/2;BH.style.display="block";BH.textContent="⚾ SWING! (E)";A.toast("⚾ 5 pitches. Swing when the ball reaches home plate!");CITY.log.push({ev:"bat"})}
function swing(){if(!BT||BT.sw||BT.res)return;const e=(now()-BT.t)/FLY;if(e<.25)return;BT.sw=now();if(Math.abs(e-1)<=WIN){BT.hits++;BT.res="hit";BT.r0=now();A.sfx("cash");burst(10,1.2,UZ+11.6,[0xffd23f,0xffffff],12,3,3,8,.8);A.toast(["💥 CRACK! Nice hit!","💥 Line drive!","💥 Over the infield!"][BT.hits%3],"#6dff6b")}else{BT.res="miss";BT.r0=now();A.sfx("buzz");A.toast(e<1?"Too early! Wait for the plate.":"Too late! Swing a little sooner.","#ff9a6b")}}
BH.onclick=swing;document.addEventListener("keydown",e=>{if(BT&&(e.key==="e"||e.key==="E"||e.key===" ")){swing();e.preventDefault();e.stopImmediatePropagation()}else if(BT&&e.key==="Escape")batEnd(true)},true);
function batEnd(quit){const b=BT;BT=null;ball.visible=bat.visible=false;BH.style.display="none";CITY.ui=null;if(quit)return;if(daily("bat",3))A.giveXP(b.hits*2);CITY.log.push({ev:"batDone",hits:b.hits});ask("up_bat","hits",{hits:b.hits,total:5,title:`You hit ${b.hits} of 5!`,icon:"⚾"})}
TICKS.push(t=>{if(!BT)return;if(AREA!=="uptown"){batEnd(true);return}try{PR.style.display="none"}catch(_){}const e=(t-BT.t)/FLY;bat.visible=true;const s=BT.sw?Math.min(1,(t-BT.sw)/180):0;if(!HOLD.bat(bat,s)){bat.position.set(9.35,1.15,UZ+11.7);bat.rotation.set(Math.PI/2*s,0,-.5-s*1.1)}
  if(BT.res==="hit"){const k=(t-BT.r0)/1000;ball.visible=k<1.3;ball.position.set(10+k*(BT.n%2?9:-7),1.1+k*9-k*k*5,UZ+11.8-k*24)}else if(e>=0&&e<1.35){ball.visible=true;ball.position.lerpVectors(MOUND,PLATE,e);ball.position.y+=Math.sin(Math.min(1,e)*Math.PI)*.5}else ball.visible=false;
  if(!BT.res&&e>1+WIN){BT.res="miss";BT.r0=t;A.toast("Strike! Swing when it reaches the plate.","#ff9a6b")}
  if(BT.res&&t-BT.r0>1400){BT.n++;if(BT.n>=5){batEnd();return}BT.res=null;BT.sw=0;BT.t=t+500}});
/* run the bases: home, 1st, 2nd, 3rd, home */
const BASES=[[10,11.8],[17.8,4],[10,-3.8],[2.2,4]];let RUN=null;
spot("uptown",13.4,13.6,1.5,"Press E — run the bases 🏃",()=>{RUN={i:0,t:now()};A.toast("🏃 Go! Touch 1st, 2nd and 3rd base, then come back to home plate.");CITY.log.push({ev:"bases"})},"uptown_bases");
TICKS.push(t=>{if(!RUN)return;if(AREA!=="uptown"||t-RUN.t>90000){RUN=null;return}const b=BASES[(RUN.i+1)%4];if(Math.hypot(P.x-b[0],P.z-UZ-b[1])<1.5){RUN.i++;burst(b[0],.4,UZ+b[1],0xffd23f,8,2.4,2,7,.7);tone(330+RUN.i*90,0,.2);if(RUN.i>=4){const s=Math.round((t-RUN.t)/1000);RUN=null;if(daily("run",3))A.giveXP(5);A.toast(`🏁 Home run in ${s} seconds!`,"#6dff6b");CITY.log.push({ev:"homerun",s});ask("up_bases","sides",{thing:"baseball diamond",title:"Around the bases",icon:"⚾"})}else A.toast(["","1st base! Keep going.","2nd base! Halfway there: 2/4 = 1/2.","3rd base! One more: 3/4 done."][RUN.i])}});
spot("uptown",10,13.2,1.5,"Press E — batting practice ⚾",batStart,"uptown_bat");
/* ===== SHOP WALLS: the clock and the posters in all six shops ===== */
for(const k in CITY.ROOMDEF){const R=CITY.ROOMDEF[k];PROPS.push({area:"shop_"+k,x:6.6,z:R.cz-3.8,r:1.5,id:"clock_"+k,label:"Press E — check the wall clock 🕒",fn:()=>ask("clock_"+k,"elapsed",{start:180,what:"Your shopping trip",title:"The clock says 3:00",icon:"🕒"})});
  PROPS.push({area:"shop_"+k,x:-6.6,z:R.cz+1.2,r:1.3,id:"poster_"+k,label:"Press E — read the poster 🗽",fn:tip})}
/* ===== ROOFTOP ===== */
if(ROOMS.rooftop){const R=ROOMS.rooftop,cx=R.cx||0;PROPS.push({area:"rooftop",x:cx-6,z:R.cz+6,r:2,id:"roof_view",label:"Press E — look out over the city 🌆",fn:()=>ask("roof_view","round",{what:"people live in this neighborhood",title:"City view",icon:"🌆"})});PROPS.push({area:"rooftop",x:cx+6,z:R.cz+6,r:2,id:"roof_bed",label:"Press E — plan a new garden bed 🌱",fn:()=>ask("roof_bed","perim",{thing:"garden bed",title:"Garden bed",icon:"🌱"})})}
/* ===== NEIGHBORS on Market Street: say hi ===== */
const HI=["Hi! I'm saving for sneakers. I have 3/4 of the money. Just 1/4 to go!","Did you try the bakery? 12 cupcakes in a box. That's a dozen.","I always wait for the WALK sign. My little brother is watching me!","I got $10 for chores. I saved $5, spent $3 and gave $2 away.","The bus takes 25 minutes, so I leave at 7:30 to get there by 7:55.","I checked my change at the deli. She gave me too much, so I gave it back.","Want to play ball Uptown? You need 9 players on a team.","I read 20 pages every night. That's 140 pages a week!"];let hiI=0;
/* ===== 10 GOLDEN TOKENS (hidden, one time each) ===== */
const tokG=new T.CylinderGeometry(.3,.3,.07,20),tokM=new T.MeshStandardMaterial({color:0xffd23f,metalness:.6,roughness:.3,emissive:0xb07a00,emissiveIntensity:.5}),TOK=[];
[["street",-57,6.6],["street",52,-6.6],["market",46.6,7.4],["market",28,11.5],["uptown",33.5,-25],["uptown",-33,28],["uptown",34,28.5],["shop_toys",5.8,3.8],["shop_laundromat",-5.6,4.2],["shop_bakery",5.8,4]].forEach(([a,x,z],i)=>{const wz=a==="market"?MZ+z:a==="uptown"?UZ+z:a==="street"?z:CITY.ROOMDEF[a.slice(5)].cz+z;const m=new T.Mesh(tokG,tokM);m.rotation.x=Math.PI/2;m.position.set(x,1,wz);S.add(m);TOK.push({a,x,z:wz,m,i})});
TICKS.push(t=>{const got=ST().tok||[];for(const k of TOK){const on=AREA===k.a&&!got.includes(k.i);k.m.visible=on;if(!on)continue;k.m.rotation.z=t/500;k.m.position.y=1+Math.sin(t/350+k.i)*.12;if(Math.hypot(P.x-k.x,P.z-k.z)<1){ST().tok=got.concat(k.i);A.save();const n=ST().tok.length;A.giveXP(n===TOK.length?60:10);burst(k.x,1.1,k.z,0xffd23f,16,3.2,2.6,7,1);A.sfx("cash");A.toast(n===TOK.length?"🏆 All 10 Golden Tokens! 10/10 = 1 whole. +60 XP":`🪙 Golden Token! ${n} of 10 found. That's ${n}/10. +10 XP`,"#ffd23f");CITY.log.push({ev:"token",i:k.i,n})}}});
/* ---------- finish: colliders, merge, hooks ---------- */
[MG,UG].forEach(g=>{g.updateMatrixWorld(true);solidsOf(g);try{A.mergeStatic(g,KEEP)}catch(e){console.error(e)}});
const _int=interactions;interactions=function(){const L=_int();if(QG||CITY.ui||document.body.classList.contains("cnOn"))return L;
  const near=[];for(const p of PROPS)if(p.area===AREA&&(!p.on||p.on())){const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<p.r)near.push([d,p])}
  if(AREA==="market")for(const c of A.CROWD){const d=Math.hypot(c.x-P.x,MZ+c.z-P.z);if(d<1.7&&!(c.busy&&!c.busy.party))near.push([d+.6,{x:c.x,z:MZ+c.z,r:1.7,label:"Press E — say hi to a neighbor 👋",fn:()=>{const t=HI[hiI++%HI.length];say("Neighbor",t,c.x,2.3,MZ+c.z);BUBW.t=now()+3800;try{charPose(c.a,"wave",1400)}catch(_){}CITY.log.push({ev:"hi"})}}])}
  if(!near.length)return L;near.sort((a,b)=>a[0]-b[0]);const mine=near.map(([,p])=>({type:"city",life:p.id,x:p.x,z:p.z,r:p.r,label:typeof p.label==="function"?p.label():p.label,fn:p.fn}));
  /* story people, doors and jobs keep the E key; "talk to Theo" (that's Q) never hides a prop */
  return L.filter(d=>d.type!=="talk").concat(mine,L.filter(d=>d.type==="talk"))};
const _ug=updateGame;updateGame=function(dt,t){_ug(dt,t);for(const p of PT)if(p.life>0){p.life-=dt;p.v.y-=p.g*dt;p.m.position.addScaledVector(p.v,dt);if(p.life<=0||p.m.position.y<0){p.life=0;p.m.visible=false}}for(const f of TICKS)f(t,dt)};
CITY.LIFE={PROPS,TOK,LIT,BASES,batStart,swing,batEnd,bt:()=>BT,hand:()=>HAND,FLY};
})();
