"use strict";
/* =====================================================================
   Ms. Okafor's Lesson TV (lessontv3d.js) — a real 3D wall TV in her classroom (back wall, right of the posters).
   Walk up and press E (or tap): pick any lesson and it plays ON the 3D screen, with the camera framing the TV like a
   seat in class. Controls at the bottom: play/pause, seek, ⛶ Big screen (the full-size player), ☰ Lessons, ✕ Stop.
   Esc stops, Space pauses, walking (WASD / arrows) stops the TV and lets you move. Leaving the classroom stops it too.
   When nothing is playing, the screen cycles the lesson title cards (attract mode, only while you are in the classroom).
   Needs lesson_list.js + lesson_player.js. Test hooks: window.LUTV {open(n), stop(), state()}.
   Also styles the 🎬 Lesson buttons that lesson_player.js puts on the 3D question cards (street3d has no .btn CSS).
   ===================================================================== */
(()=>{
if(typeof ROOMS==="undefined"||!ROOMS.school||!ROOMS.school.g||!window.LULESSON||!window.LUPLAYER||window.LUTV)return;
const LL=window.LULESSON,R0=ROOMS.school,g=R0.g,HD=RD/2-.2;
const css=document.createElement("style");css.textContent=`
#qcard .lu-lesson-btn,#uquiz .lu-lesson-btn,#bosscard .lu-lesson-btn,#vrreteach .lu-lesson-btn{font:800 13px 'Trebuchet MS',sans-serif;border:2px solid #14123a;border-radius:10px;background:#fff;color:#14123a;padding:.15rem .55rem;min-height:30px;cursor:pointer}
#uquiz .lu-lesson-btn{background:#2bd9ff;border-color:#2bd9ff;font-size:14px;padding:.4rem .8rem}
#vrreteach .lu-lesson-btn{font-size:15px;padding:.45rem .9rem;background:#2bd9ff}
#cabui .lu-lesson-btn{background:#2bd9ff;color:#14123a}
#lutvBar{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:2147483300;display:none;align-items:center;gap:.45rem;width:min(96vw,760px);box-sizing:border-box;background:rgba(20,18,58,.95);color:#fff;border:3px solid #ffd23f;border-radius:16px;padding:.4rem .55rem;font:700 15px 'Trebuchet MS',system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)}
#lutvBar b{flex:0 1 auto;max-width:34%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#ffd23f}
#lutvBar input{flex:1;min-width:60px;accent-color:#ffd23f}
#lutvBar .tm{font:700 12px system-ui;min-width:4.9rem;text-align:right}
#lutvBar button{min-height:42px;min-width:42px;border:2px solid #fff;border-radius:11px;background:#2a2468;color:#fff;font:800 14px 'Trebuchet MS',sans-serif;cursor:pointer;touch-action:manipulation;padding:.2rem .55rem}
#lutvBar button.gold{background:#ffd23f;color:#14123a;border-color:#ffd23f}
@media (max-width:560px){#lutvBar b{display:none}#lutvBar .tm{display:none}}`;document.head.appendChild(css);

/* ---- the TV: bezel, screen, wall bracket, sound bar, name plate. Back wall, x 5.15…7.85 (posters end at 4.9). ---- */
const TVX=6.5,TVY=2.6,TVW=2.7,TVH=TVW*9/16,Z=-HD+.03;
const tv=new T.Group();tv.position.set(TVX,TVY,Z);g.add(tv);
const blk=new T.MeshStandardMaterial({color:0x15151a,roughness:.35,metalness:.3});
const bez=new T.Mesh(new T.BoxGeometry(TVW+.12,TVH+.12,.07),blk);bez.position.z=.06;bez.castShadow=true;tv.add(bez);
const brk=new T.Mesh(new T.BoxGeometry(.5,.35,.05),blk);brk.position.z=.02;tv.add(brk);
const bar=new T.Mesh(new T.BoxGeometry(1.5,.11,.1),new T.MeshStandardMaterial({color:0x2a2a30,roughness:.6}));bar.position.set(0,-TVH/2-.2,.07);tv.add(bar);
const led=new T.Mesh(new T.BoxGeometry(.05,.02,.01),new T.MeshBasicMaterial({color:0x22ff88}));led.position.set(TVW/2-.08,-TVH/2-.035,.1);tv.add(led);
/* idle canvas: lesson title cards + "press E" */
const IC=document.createElement("canvas");IC.width=1024;IC.height=576;const ix=IC.getContext("2d");
const idleTex=new T.CanvasTexture(IC);if(T.SRGBColorSpace)idleTex.colorSpace=T.SRGBColorSpace;
const scrMat=new T.MeshBasicMaterial({map:idleTex,toneMapped:false});
const scr=new T.Mesh(new T.PlaneGeometry(TVW,TVH),scrMat);scr.position.z=.1;tv.add(scr);
/* name plate above the TV */
{const c=document.createElement("canvas");c.width=512;c.height=96;const x=c.getContext("2d");x.fillStyle="#14123a";x.beginPath();x.roundRect(4,4,504,88,26);x.fill();x.fillStyle="#ffd23f";x.font="900 44px Trebuchet MS,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("🎬 LESSON TV",256,50);
  const t=new T.CanvasTexture(c);if(T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1.3,.245),new T.MeshBasicMaterial({map:t,toneMapped:false,transparent:true}));m.position.set(0,TVH/2+.32,.05);tv.add(m)}
const posters={};const poster=n=>{if(posters[n])return posters[n];const im=new Image();im.src=LL.poster(n);posters[n]=im;return im};
let idleN=1,idleT=0;
function drawIdle(){const c=ix,W=1024,H=576,im=poster(idleN);c.fillStyle="#14123a";c.fillRect(0,0,W,H);
  if(im.complete&&im.naturalWidth){c.globalAlpha=.55;c.drawImage(im,0,0,W,H);c.globalAlpha=1}
  const gr=c.createLinearGradient(0,H*.45,0,H);gr.addColorStop(0,"rgba(20,18,58,0)");gr.addColorStop(1,"rgba(20,18,58,.95)");c.fillStyle=gr;c.fillRect(0,0,W,H);
  c.textAlign="center";c.fillStyle="#ffd23f";c.font="900 54px Trebuchet MS,sans-serif";c.fillText("Ms. Okafor's Video Lessons",W/2,92);
  const v=LL.V[idleN];c.fillStyle="#fff";c.font="800 40px Trebuchet MS,sans-serif";c.fillText(idleN+". "+v.t,W/2,H-118);
  c.font="700 28px Trebuchet MS,sans-serif";c.fillStyle="#cfe3ff";c.fillText(v.std+"  ·  "+LL.count+" lessons",W/2,H-74);
  c.fillStyle="#ffd23f";c.font="900 30px Trebuchet MS,sans-serif";c.fillText("Press E (or tap) to watch",W/2,H-28);idleTex.needsUpdate=true}
drawIdle();
/* ---- playback on the 3D screen ---- */
const S0={on:false,n:0,vd:null,tex:null};
const BAR=document.createElement("div");BAR.id="lutvBar";BAR.setAttribute("role","group");BAR.setAttribute("aria-label","Lesson TV controls");document.body.appendChild(BAR);
const ft=x=>{x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+":"+String(x%60).padStart(2,"0")};
function clearKeys(){if(typeof K!=="undefined")for(const k in K)K[k]=false}
function stop(){if(!S0.on)return;S0.on=false;const v=S0.vd;S0.vd=null;try{v.pause();v.removeAttribute("src");v.load()}catch(_){}
  if(S0.tex){S0.tex.dispose();S0.tex=null}scrMat.map=idleTex;scrMat.needsUpdate=true;BAR.style.display="none";BAR.innerHTML="";led.material.color.setHex(0x22ff88);clearKeys()}
function play(n,at){const v=LL.V[n];if(!v)return false;stop();clearKeys();try{document.exitPointerLock()}catch(_){}
  const vd=document.createElement("video");vd.src=LL.url(n);vd.playsInline=true;vd.setAttribute("playsinline","");vd.preload="auto";vd.crossOrigin="anonymous";
  S0.on=true;S0.n=n;S0.vd=vd;idleN=n;LUPLAYER.note(n,"open");
  const tex=new T.VideoTexture(vd);if(T.SRGBColorSpace)tex.colorSpace=T.SRGBColorSpace;S0.tex=tex;scrMat.map=tex;scrMat.needsUpdate=true;led.material.color.setHex(0xff3355);
  BAR.innerHTML=`<button data-t="pp" aria-label="Play or pause">❚❚</button><b>🎬 ${n}. ${v.t}</b><input type="range" min="0" max="1000" value="0" aria-label="Lesson position"><span class="tm">0:00 / 0:00</span><button data-t="big" aria-label="Watch on the big screen">⛶</button><button data-t="list" aria-label="All lessons">☰</button><button class="gold" data-t="x" aria-label="Stop the lesson">✕</button>`;
  BAR.style.display="flex";
  const pp=BAR.querySelector("[data-t=pp]"),sk=BAR.querySelector("input"),tm=BAR.querySelector(".tm");
  const tick=()=>{if(S0.vd!==vd)return;tm.textContent=ft(vd.currentTime)+" / "+ft(vd.duration);if(vd.duration&&!sk.matches(":active"))sk.value=Math.round(1000*vd.currentTime/vd.duration);pp.textContent=vd.paused?"▶":"❚❚"};
  ["timeupdate","play","pause","loadedmetadata"].forEach(e=>vd.addEventListener(e,tick));
  vd.addEventListener("ended",()=>{LUPLAYER.note(n,"done");tick()});
  vd.addEventListener("error",()=>{if(S0.vd===vd){stop();try{bub("📺","That lesson could not load. Try again in a moment.")}catch(_){}}});
  if(at)vd.addEventListener("loadedmetadata",()=>{try{vd.currentTime=at}catch(_){}},{once:true});
  pp.onclick=()=>toggle();sk.oninput=()=>{if(vd.duration)vd.currentTime=sk.value/1000*vd.duration};
  BAR.querySelector("[data-t=x]").onclick=stop;
  BAR.querySelector("[data-t=list]").onclick=()=>menu();
  BAR.querySelector("[data-t=big]").onclick=()=>{const t=vd.currentTime||0;vd.pause();S0.bigAt=null;LUPLAYER.open(n,{backLabel:"Back to class",from:"the classroom"});
    const bv=document.querySelector("#luPlayer video");if(bv)bv.addEventListener("loadedmetadata",()=>{try{bv.currentTime=t}catch(_){}},{once:true});
    /* when the big player closes, the TV picks up where it stopped */
    const keep=setInterval(()=>{const b2=document.querySelector("#luPlayer video");if(b2&&b2.currentTime>0)S0.bigAt=b2.currentTime;if(!LUPLAYER.isOpen()){clearInterval(keep);if(S0.vd===vd&&S0.bigAt!=null){try{vd.currentTime=S0.bigAt}catch(_){}}}},250)};
  const q=vd.play();if(q&&q.catch)q.catch(()=>{pp.textContent="▶"});return true}
function toggle(){const vd=S0.vd;if(!vd)return;if(vd.paused){const q=vd.play();if(q&&q.catch)q.catch(()=>{})}else vd.pause()}
/* lesson picker: the shared list; picking plays on this TV (the click is the user gesture, so sound starts) */
function menu(){LUPLAYER.pick({backLabel:"Back to class",from:"the classroom",onPick:n=>{play(n);LUPLAYER.close();return false}})}
/* ---- E / tap in front of the TV ---- */
mkTap("school",TVX-.3,Z+1.7,"Press E to watch Ms. Okafor's video lessons 🎬",()=>{if(S0.on)toggle();else menu()},1.9);
/* camera: a seat in class, framing the TV */
const _gc=gameCam;gameCam=function(dt){if(S0.on&&AREA==="school"&&!LUPLAYER.isOpen()){const wx=R0.cx+TVX-.25,wz=R0.cz+Z+3.6,want=new T.Vector3(wx,TVY-.05,wz),look=new T.Vector3(R0.cx+TVX,TVY-.05,R0.cz+Z);
  if(camSnap){cam.position.copy(want);camSnap=false}else cam.position.lerp(want,Math.min(1,dt*2.5));cam.lookAt(look);return true}return _gc(dt)};
/* no walking while watching; walking keys stop the TV instead */
{const _b=BLOCKIN;BLOCKIN=()=>_b()||(S0.on&&!LUPLAYER.isOpen())}
addEventListener("keydown",e=>{if(!S0.on||LUPLAYER.isOpen())return;const k=e.key.toLowerCase();
  if(k==="escape"){e.preventDefault();e.stopImmediatePropagation();stop();return}
  if(k===" "&&!(e.target&&e.target.tagName==="BUTTON")){e.preventDefault();e.stopImmediatePropagation();toggle();return}
  if(/^(w|a|s|d|arrowup|arrowdown|arrowleft|arrowright)$/.test(k)){stop();return}
  if(k==="tab"||k==="enter")return;
  e.stopImmediatePropagation()},true);
/* stop when you leave the room; attract mode while you are here */
{const _ug=updateGame;updateGame=function(dt,now){_ug(dt,now);if(S0.on){if(AREA!=="school")stop();return}if(AREA!=="school")return;idleT+=dt;if(idleT>6){idleT=0;idleN=idleN%LL.count+1;drawIdle()}else if(idleT<dt*2&&!poster(idleN).complete)setTimeout(drawIdle,400)}}
/* the shared full-size player: no walking or tapping behind it */
{const _b=BLOCKIN;BLOCKIN=()=>_b()||LUPLAYER.isOpen()}
window.LUTV={open:play,stop,menu,state:()=>({on:S0.on,n:S0.n,t:S0.vd?S0.vd.currentTime:0,paused:S0.vd?S0.vd.paused:null,tap:{x:R0.cx+TVX-.3,z:R0.cz+Z+1.7}})};
})();
