"use strict";
/* =====================================================================
   LevelUp teaching videos (videos.js, loaded by index.html after the learn_* scripts).
   Ms. Okafor's 10 video lessons live in "Level Up Videos/" (made by "Level Up Videos/tools/make_videos.py").
     - WATCH FIRST: the first time a student starts a skill lesson (My Path) or a story mission, its video plays first.
     - RETEACH: when a practice set shows the standard was missed (2 or fewer of 5), the skill is flagged; the video is offered
       on the results screen and plays again before the next try.
     - LIBRARY: every video, any time (My Path → "Video lessons").
   Students can always skip. What was watched is kept in S.learn.vid (per video: w = times opened, done = times finished, sk = times skipped).
   Automation (navigator.webdriver) never gets the auto-play steps unless window.__vidTest is set, the same convention as CINEMA.
   ===================================================================== */
(function(){
const DIR="Level Up Videos/";
const V=[null,
 {f:"01_times_as_many",t:"Times As Many",std:"4.OA.A.1–2"},
 {f:"02_equal_groups_and_arrays",t:"Equal Groups and Arrays",std:"4.OA.A.1"},
 {f:"03_place_value",t:"Place Value to One Million",std:"4.NBT.A.1–2"},
 {f:"04_rounding",t:"Rounding",std:"4.NBT.A.3"},
 {f:"05_add_and_subtract",t:"Adding and Subtracting Big Numbers",std:"4.NBT.B.4"},
 {f:"06_multi_digit_multiplication",t:"Multi-Digit Multiplication",std:"4.NBT.B.5"},
 {f:"07_division_and_remainders",t:"Division and Remainders",std:"4.NBT.B.6"},
 {f:"08_factors_and_multiples",t:"Factors and Multiples",std:"4.OA.B.4"},
 {f:"09_fractions_equivalent_and_comparing",t:"Fractions: Equivalent and Comparing",std:"4.NF.A.1–2"},
 {f:"10_multi_step_word_problems",t:"Multi-Step Word Problems",std:"4.OA.A.3"}];
/* skill (learn_core SKILLS id) -> videos, first one is the main lesson */
const BY_SKILL={groups:[2,1],placevalue:[3],rounding:[4],addsub:[5],mult:[6],divide:[7],factors:[8],fractions:[9],multistep:[10]};
/* story missions 1-5 (Equal Groups, Array Alley, School Supply Store, Fair Share, Operation Detective) */
const BY_MISSION={1:2,2:2,3:1,4:7,5:10};
const url=id=>encodeURI(DIR+V[id].f+".mp4");
function st(){if(!S.learn)S.learn={};const l=S.learn;if(!l.vid)l.vid={};if(!l.vidRe)l.vidRe={};return l}
const rec=id=>{const v=st().vid;return v[id]||(v[id]={w:0,done:0,sk:0})};
const auto=()=>!(navigator.webdriver&&!window.__vidTest);
const IC={play:'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>',pause:'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z" fill="currentColor"/></svg>'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* play(id,{reteach,goLabel,then}): the player. "then" runs once, after Start or Skip. */
function play(id,o){o=o||{};const v=V[id];if(!v){o.then&&o.then();return}const r=rec(id);r.w++;r.last=Date.now();try{save()}catch(_){}
  let fin=false;const done=how=>{if(fin)return;fin=true;if(how==="skip")r.sk++;try{save()}catch(_){}const vd=document.getElementById("luVid");try{vd&&vd.pause()}catch(_){}if(o.then)o.then();else closeModal()};
  openModal(`<div class="phead"><h2>🎬 ${o.reteach?"Let's review":o.library?"Video lesson":"Watch first"}: ${esc(v.t)}</h2><span class="small">${esc(v.std)}</span></div>
   <div class="small" style="margin:.2rem 0 .5rem">${o.reteach?"That one was tricky. Watch Ms. Okafor's lesson again, then try once more. You can pause any time.":`Ms. Okafor teaches this in <span id="luDur">a short video</span>. Pause at “Your turn” and try it!`}</div>
   <video id="luVid" src="${url(id)}" playsinline preload="metadata" style="width:100%;max-height:54vh;border-radius:14px 14px 0 0;background:#000;display:block;cursor:pointer"></video>
   <div class="lu-vbar" style="display:flex;align-items:center;gap:.5rem;background:#14123a;color:#fff;border-radius:0 0 14px 14px;padding:.35rem .6rem">
    <button class="btn sm" data-v="pp" aria-label="Play or pause" style="min-width:2.6rem">${IC.play}</button>
    <input type="range" data-v="seek" min="0" max="1000" value="0" aria-label="Video position" style="flex:1;accent-color:#ffd23f">
    <span data-v="t" class="small" style="color:#fff;min-width:5.5rem;text-align:right">0:00 / 0:00</span>
    <button class="btn sm" data-v="fs" aria-label="Full screen"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 6V1h5M10 1h5v5M15 10v5h-5M6 15H1v-5" stroke="currentColor" stroke-width="2" fill="none"/></svg></button></div>
   <div class="ans" style="margin-top:.6rem"><button class="btn good" data-x="go">${esc(o.goLabel||"▶ Start the mission")}</button><button class="btn alt sm" data-x="skip">Skip video</button></div>`,m=>{
     const vd=m.querySelector("#luVid"),pp=m.querySelector("[data-v=pp]"),sk=m.querySelector("[data-v=seek]"),tt=m.querySelector("[data-v=t]");
     /* own controls under the picture, so the browser's control bar never covers Ms. Okafor's captions */
     const ft=x=>{x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+":"+String(x%60).padStart(2,"0")};
     const tick=()=>{tt.textContent=ft(vd.currentTime)+" / "+ft(vd.duration);if(vd.duration&&!sk.matches(":active"))sk.value=Math.round(1000*vd.currentTime/vd.duration);pp.innerHTML=vd.paused?IC.play:IC.pause};
     const tog=()=>{if(vd.paused){const q=vd.play();if(q&&q.catch)q.catch(()=>{})}else vd.pause()};
     pp.onclick=tog;vd.onclick=tog;["timeupdate","play","pause","loadedmetadata"].forEach(e=>vd.addEventListener(e,tick));
     sk.oninput=()=>{if(vd.duration)vd.currentTime=sk.value/1000*vd.duration};
     m.querySelector("[data-v=fs]").onclick=()=>{try{(vd.requestFullscreen||vd.webkitEnterFullscreen||vd.webkitRequestFullscreen).call(vd)}catch(_){}};
     vd.addEventListener("loadedmetadata",()=>{const d=m.querySelector("#luDur");if(!d||!vd.duration)return;const h=Math.round(vd.duration/30)/2;d.textContent="about "+(h<=1?"1 minute":(h%1?Math.floor(h)+"½":h)+" minutes")});vd.addEventListener("ended",()=>{r.done++;try{save()}catch(_){}const b=m.querySelector("[data-x=skip]");if(b)b.remove()});
     vd.addEventListener("error",()=>{const d=document.createElement("div");d.className="small";d.textContent="The video could not load. You can start without it.";vd.replaceWith(d);const bar=m.querySelector(".lu-vbar");if(bar)bar.remove()});
     m.querySelector("[data-x=go]").onclick=()=>done("go");m.querySelector("[data-x=skip]").onclick=()=>done("skip");
     const p=vd.play&&vd.play();if(p&&p.catch)p.catch(()=>{})})}
/* first(skill,then): watch-first / reteach gate for a skill lesson. Returns true when a video opened (it will call then). */
function first(sk,then){if(!auto())return false;const ids=BY_SKILL[sk];if(!ids)return false;const l=st(),re=!!l.vidRe[sk];
  const id=re?ids[0]:ids.find(i=>!(l.vid[i]&&l.vid[i].w));if(!id)return false;if(re)delete l.vidRe[sk];
  play(id,{reteach:re,goLabel:"▶ Start the lesson",then});return true}
function mission(mid,then){if(!auto())return false;const id=BY_MISSION[mid];if(!id)return false;const l=st();if(l.vid[id]&&l.vid[id].w)return false;play(id,{then});return true}
/* flag(skill): the standard was missed; the lesson video plays before the next try */
function flag(sk){if(BY_SKILL[sk]){st().vidRe[sk]=1;try{save()}catch(_){}}}
function library(back){const l=st();openModal(`<div class="phead"><h2>🎬 Video lessons</h2><button class="btn alt sm" data-x="back">← Back</button></div>
  <div class="small">Ms. Okafor teaches every big idea. Watch any lesson, any time.</div>
  <div class="lu-path">${V.slice(1).map((v,i)=>{const r=l.vid[i+1]||{};return `<button class="lu-node" data-v="${i+1}"><span class="ic">${r.done?"✅":r.w?"▶️":"🎬"}</span><div style="flex:1"><b>${i+1}. ${esc(v.t)}</b><div class="small">${esc(v.std)}${r.done?" · watched":r.w?" · started":""}</div></div></button>`}).join("")}</div>`,m=>{
   m.querySelector("[data-x=back]").onclick=()=>back?back():closeModal();m.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>play(+b.dataset.v,{library:true,goLabel:"← All videos",then:()=>library(back)}))})}
window.LUVID={V,BY_SKILL,BY_MISSION,url,play,first,mission,flag,library,auto};
})();
