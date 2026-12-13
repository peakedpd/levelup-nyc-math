"use strict";
/* =====================================================================
   Ms. Okafor's lesson player (lesson_player.js). Needs lesson_list.js. Loaded by index.html and street3d.html.
   A full-screen overlay that sits ABOVE whatever is open (a question card, a cabinet, the My Path modal), so a student can
   watch the lesson for the problem in front of them and come straight back to it.
     LUPLAYER.open(n,{onClose,from})    play lesson n
     LUPLAYER.pick({onPick,onClose})    the lesson list (all lessons, watched marks)
     LUPLAYER.button(o,label)           HTML for a "🎬 Lesson" button for problem o ({sk,kind,id,mid,std,text}), "" if none
     LUPLAYER.wire(root,o,onClose)      hook up those buttons inside root
     LUPLAYER.onWatch(fn)               fn(n,"open"|"done"|"skip") — index.html keeps S.learn.vid in step
   Watched marks live in localStorage "lu_lessons_seen" (shared by both pages; same origin).
   While open it swallows the keyboard (capture phase), so nothing walks or answers behind it: Esc closes, Space pauses.
   ===================================================================== */
(function(){
if(window.LUPLAYER)return;
const LL=window.LULESSON;if(!LL)return;
const KEY="lu_lessons_seen",hooks=[];
const seen=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch(_){return{}}};
const mark=(n,how)=>{try{const s=seen(),r=s[n]||(s[n]={w:0,done:0});if(how==="open")r.w++;if(how==="done")r.done++;localStorage.setItem(KEY,JSON.stringify(s))}catch(_){}hooks.forEach(f=>{try{f(n,how)}catch(_){}})};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const css=document.createElement("style");css.textContent=`
#luPlayer{position:fixed;inset:0;z-index:2147483600;display:none;align-items:center;justify-content:center;background:rgba(8,6,28,.88);font:700 16px 'Trebuchet MS',system-ui,sans-serif;color:#fff;padding:10px;box-sizing:border-box}
#luPlayer.open{display:flex}
#luPlayer .lp{width:min(96vw,980px);max-height:96vh;display:flex;flex-direction:column;background:#14123a;border:3px solid #ffd23f;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.5);overflow:hidden}
#luPlayer .hd{display:flex;align-items:center;gap:.6rem;padding:.45rem .7rem}
#luPlayer .hd h2{margin:0;font:900 19px 'Trebuchet MS',sans-serif;color:#ffd23f;flex:1;line-height:1.2}
#luPlayer .hd .std{font:700 12px system-ui;background:#fff;color:#14123a;border-radius:999px;padding:.1rem .5rem;white-space:nowrap}
#luPlayer button{min-height:44px;min-width:44px;border:2px solid #fff;border-radius:12px;background:#2a2468;color:#fff;font:800 15px 'Trebuchet MS',sans-serif;padding:.25rem .8rem;cursor:pointer;touch-action:manipulation}
#luPlayer button.gold{background:#ffd23f;color:#14123a;border-color:#ffd23f}
#luPlayer video{width:100%;max-height:72vh;background:#000;display:block;cursor:pointer}
#luPlayer .bar{display:flex;align-items:center;gap:.5rem;padding:.4rem .6rem}
#luPlayer .bar input{flex:1;accent-color:#ffd23f;min-height:30px}
#luPlayer .bar .tm{font:700 13px system-ui;min-width:5.6rem;text-align:right}
#luPlayer .tip{font:600 13px system-ui;opacity:.85;padding:0 .7rem .5rem}
#luPlayer .list{overflow:auto;padding:.3rem .7rem .8rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:.55rem}
#luPlayer .card{display:flex;flex-direction:column;align-items:stretch;text-align:left;padding:0;border-radius:14px;overflow:hidden;background:#221d5a;border:2px solid #4a43a8;min-height:0}
#luPlayer .card img{width:100%;aspect-ratio:16/9;object-fit:cover;background:#0d0b2a;display:block}
#luPlayer .card span{padding:.35rem .5rem .45rem;font:800 14px 'Trebuchet MS',sans-serif;line-height:1.25}
#luPlayer .card small{display:block;font:600 12px system-ui;opacity:.8;margin-top:.1rem}
#luPlayer .card:hover,#luPlayer .card:focus{border-color:#ffd23f;outline:none}
.lu-lesson-btn{cursor:pointer}
@media (max-width:520px){#luPlayer .hd h2{font-size:16px}#luPlayer .list{grid-template-columns:1fr 1fr}}`;
document.head.appendChild(css);
const EL=document.createElement("div");EL.id="luPlayer";EL.setAttribute("role","dialog");EL.setAttribute("aria-modal","true");EL.setAttribute("aria-label","Ms. Okafor's video lessons");
/* ghost-tap guard: on phones the tap that opens the player (E button, a 🎬 button) is followed by a click on whatever now sits
   under the finger, which picked a random lesson. Ignore pointer clicks whose press started before the player opened. */
let openAt=0,downAt=0;EL.addEventListener("pointerdown",()=>{downAt=performance.now()},true);
EL.addEventListener("click",e=>{if(e.detail!==0&&downAt<openAt){e.stopPropagation();e.preventDefault()}},true);
const mount=()=>{if(!EL.parentNode)document.body.appendChild(EL)};if(document.body)mount();else addEventListener("DOMContentLoaded",mount);
const st={open:false,n:0,o:null,vd:null};
const ft=x=>{x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+":"+String(x%60).padStart(2,"0")};
function stopVid(){const v=st.vd;if(v){try{v.pause();v.removeAttribute("src");v.load()}catch(_){}}st.vd=null}
function close(){if(!st.open)return;stopVid();st.open=false;EL.classList.remove("open");EL.innerHTML="";const o=st.o;st.o=null;if(o&&o.onClose)try{o.onClose()}catch(_){}}
function open(n,o){const v=LL.V[n];if(!v)return false;mount();stopVid();o=o||{};st.open=true;st.n=n;st.o=o;mark(n,"open");
  EL.innerHTML=`<div class="lp"><div class="hd"><h2>🎬 Ms. Okafor: ${esc(v.t)}</h2><span class="std">${esc(v.std)}</span><button data-p="list" aria-label="All lessons">☰ All</button><button class="gold" data-p="x" aria-label="Close the lesson">✕ ${esc(o.backLabel||"Back")}</button></div>
   <video playsinline preload="auto" src="${LL.url(n)}" poster="${LL.poster(n)}"></video>
   <div class="bar"><button data-p="pp" aria-label="Play or pause">▶</button><input type="range" min="0" max="1000" value="0" aria-label="Video position"><span class="tm">0:00 / 0:00</span><button data-p="fs" aria-label="Full screen">⛶</button></div>
   <div class="tip">Pause at “Your turn” and try it, then press ✕ to go back${o.from?" to "+esc(o.from):""}.</div></div>`;
  EL.classList.add("open");openAt=performance.now();
  const vd=EL.querySelector("video"),pp=EL.querySelector("[data-p=pp]"),sk=EL.querySelector("input"),tt=EL.querySelector(".tm");st.vd=vd;
  const tick=()=>{tt.textContent=ft(vd.currentTime)+" / "+ft(vd.duration);if(vd.duration&&!sk.matches(":active"))sk.value=Math.round(1000*vd.currentTime/vd.duration);pp.textContent=vd.paused?"▶":"❚❚"};
  ["timeupdate","play","pause","loadedmetadata"].forEach(e=>vd.addEventListener(e,tick));
  const tog=()=>{if(vd.paused){const q=vd.play();if(q&&q.catch)q.catch(()=>{})}else vd.pause()};pp.onclick=tog;vd.onclick=tog;
  sk.oninput=()=>{if(vd.duration)vd.currentTime=sk.value/1000*vd.duration};
  vd.addEventListener("ended",()=>mark(n,"done"));
  vd.addEventListener("error",()=>{if(!st.vd)return;const d=document.createElement("div");d.style.cssText="padding:2rem 1rem;text-align:center";d.textContent="This lesson could not load. Check your connection and try again.";vd.replaceWith(d)});
  EL.querySelector("[data-p=fs]").onclick=()=>{try{(vd.requestFullscreen||vd.webkitEnterFullscreen||vd.webkitRequestFullscreen).call(vd)}catch(_){}};
  EL.querySelector("[data-p=x]").onclick=close;EL.querySelector("[data-p=list]").onclick=()=>pick({onClose:o.onClose,backLabel:o.backLabel,from:o.from});
  if(!o.noAuto){const q=vd.play&&vd.play();if(q&&q.catch)q.catch(()=>{})}
  setTimeout(()=>{try{EL.querySelector("[data-p=x]").focus()}catch(_){}},30);return true}
function pick(o){mount();stopVid();o=o||{};st.open=true;st.o=o;const s=seen();
  EL.innerHTML=`<div class="lp"><div class="hd"><h2>🎬 Ms. Okafor's video lessons</h2><button class="gold" data-p="x" aria-label="Close the lesson list">✕ ${esc(o.backLabel||"Back")}</button></div>
   <div class="tip">${LL.count} lessons, one for every kind of problem in LevelUp. Tap one to watch.</div>
   <div class="list">${LL.V.slice(1).map((v,i)=>{const n=i+1,r=s[n]||{};return `<button class="card" data-n="${n}"><img src="${LL.poster(n)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${r.done?"✅ ":r.w?"▶️ ":""}${n}. ${esc(v.t)}<small>${esc(v.std)}${r.done?" · watched":r.w?" · started":""}</small></span></button>`}).join("")}</div></div>`;
  EL.classList.add("open");openAt=performance.now();EL.querySelector("[data-p=x]").onclick=close;
  EL.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{const n=+b.dataset.n;if(o.onPick){const keep=o.onPick(n);if(keep===false)return}open(n,{onClose:o.onClose,backLabel:o.backLabel,from:o.from})});
  setTimeout(()=>{try{EL.querySelector("[data-n]").focus()}catch(_){}},30);return true}
/* keyboard: swallow everything while open so the game behind does not move or answer */
addEventListener("keydown",e=>{if(!st.open)return;e.stopImmediatePropagation();const k=e.key,tg=(e.target&&e.target.tagName)||"";
  if(k==="Escape"){e.preventDefault();close();return}
  if(k===" "&&tg!=="BUTTON"&&st.vd){e.preventDefault();if(st.vd.paused){const q=st.vd.play();if(q&&q.catch)q.catch(()=>{})}else st.vd.pause();return}
  if(k==="Tab"||k==="Enter"||(k===" "&&tg==="BUTTON")||(tg==="INPUT"&&/^Arrow/.test(k)))return;
  e.preventDefault()},true);
addEventListener("keyup",e=>{if(st.open)e.stopImmediatePropagation()},true);
function button(o,label){const n=LL.find(o);if(!n)return "";return `<button type="button" class="btn alt sm lu-lesson-btn" data-lesson="${n}" aria-label="Watch Ms. Okafor's lesson: ${esc(LL.V[n].t)}">${label||"🎬 Lesson"}</button>`}
function wire(root,o,onClose){if(!root)return;root.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=e=>{e.stopPropagation();e.preventDefault();open(+b.dataset.lesson,Object.assign({backLabel:"Back to the problem",from:"the problem"},o||{},{onClose}))})}
window.LUPLAYER={open,pick,close,button,wire,seen,note:(n,how)=>{try{const s=seen(),r=s[n]||(s[n]={w:0,done:0});if(how==="open")r.w++;if(how==="done")r.done++;localStorage.setItem(KEY,JSON.stringify(s))}catch(_){}},onWatch:f=>hooks.push(f),isOpen:()=>st.open,get n(){return st.n}};
})();
