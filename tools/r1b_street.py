import sys; sys.path.insert(0,'/workspace/levelup/tools')
from patch import patch
P='/workspace/levelup/street3d.html'
pairs=[]
# snap the camera when changing areas (no 300 m fly-through)
pairs.append(('let AREA="street",RET=null;','let AREA="street",RET=null,camSnap=false;'))
pairs.append(('P.yaw=Math.PI;TH.x=P.x+1.2;TH.z=P.z+.6;camYaw=0;camPitch=.32;camDist=5.2;','P.yaw=Math.PI;TH.x=P.x+1.2;TH.z=P.z+.6;camYaw=0;camPitch=.32;camDist=5.2;camSnap=true;'))
pairs.append(('camYaw=P.yaw+Math.PI;TH.x=P.x+1;TH.z=P.z;camDist=8.5;','camYaw=P.yaw+Math.PI;TH.x=P.x+1;TH.z=P.z;camDist=8.5;camSnap=true;'))
pairs.append(('if(want.y<ground+.3)want.y=ground+.3;cam.position.lerp(want,Math.min(1,dt*10));','if(want.y<ground+.3)want.y=ground+.3;if(camSnap){cam.position.copy(want);camSnap=false}else cam.position.lerp(want,Math.min(1,dt*10));'))
# replace the giant floating header sprite with a clean on-screen question card (+ tappable answers for touch screens)
pairs.append(('  {const hd=labelSprite((q.review?"Review":"Mission "+q.mid+" · "+(q.idx+1)+"/"+q.count)+" · "+LVN[q.level],2.8);hd.position.set(ax,baseY+(indoor?1.75:1.6),az);g.add(hd)}\n','  showCard(q);\n'))
pairs.append(('let QG=null;',
'''let QG=null;
/* ---- on-screen question card: mission + level badge + question + big tappable answers ---- */
const LVCOL=["","#2fbf71","#27a3d9","#7b5cff","#ff9f1c","#ff5d8f","#e63946"];
const QC=document.createElement("div");QC.id="qcard";QC.style.cssText="position:fixed;left:50%;top:8px;transform:translateX(-50%);width:min(94vw,640px);background:rgba(255,255,255,.96);color:#14123a;border:4px solid #14123a;border-radius:18px;padding:.5rem .8rem .6rem;font:700 17px 'Trebuchet MS',sans-serif;z-index:11;display:none;box-shadow:0 8px 24px rgba(0,0,0,.35)";
document.body.appendChild(QC);if(/embed/.test(location.search))QC.style.top="58px";
function showCard(q){QC.innerHTML=`<div style="display:flex;gap:.4rem;align-items:center;flex-wrap:wrap;font-size:13px"><span style="background:${LVCOL[q.level]};color:#fff;border-radius:999px;padding:.1rem .55rem">${LVN[q.level]}</span><span>${q.review?"⭐ Review round":"Mission "+q.mid+" · "+q.title+" · "+(q.idx+1)+"/"+q.count}</span><span style="flex:1"></span><span id="qcStreak">${STREAK>=2?"🔥 Streak "+STREAK:""}</span><button id="qcRead" style="font:700 13px inherit;border:2px solid #14123a;border-radius:10px;background:#ffd23f;cursor:pointer">🔊</button></div><div id="qcText" style="margin:.35rem 0 .45rem;line-height:1.3">${q.text}</div><div id="qcAns" style="display:none;gap:.45rem;flex-wrap:wrap"></div><div id="qcMsg" style="font-size:14px;color:#b3261e;min-height:0"></div>`;
  QC.style.display="block";QC.querySelector("#qcRead").onclick=()=>speak(q.text)}
function cardAnswers(){const w=QC.querySelector("#qcAns");if(!w||!QG)return;w.style.display="flex";w.innerHTML="";QG.ans.forEach((a,i)=>{const b=document.createElement("button");b.textContent=(i+1)+")  "+a.v;b.style.cssText="flex:1 1 40%;min-height:46px;font:900 19px 'Trebuchet MS',sans-serif;border:3px solid #14123a;border-radius:14px;background:"+(QG.indoor?"#ffd23f":"#2bd9ff")+";color:#14123a;cursor:pointer;touch-action:manipulation";b.onclick=e=>{e.stopPropagation();if(!a.used&&QG&&QG.phase==="ask")answer(a)};a.btn=b;w.appendChild(b)})}
function hideCard(){QC.style.display="none"}'''))
pairs.append(('QG.ans.forEach(a=>a.m.visible=true);speak(QG.q.text);','QG.ans.forEach(a=>a.m.visible=true);cardAnswers();speak(QG.q.text);'))
pairs.append(('const h="Try again! "+(QG.q.hints[Math.min(QG.tries-1,QG.q.hints.length-1)]||"Look at the groups closely.");QG.msg=h;speak(h)}}',
 'const h="Try again! "+(QG.q.hints[Math.min(QG.tries-1,QG.q.hints.length-1)]||"Look at the groups closely.");QG.msg=h;speak(h);if(a.btn){a.btn.style.background="#ff8a8a";a.btn.style.textDecoration="line-through";a.btn.disabled=true}const mm=QC.querySelector("#qcMsg");if(mm)mm.textContent="💡 "+h}}'))
pairs.append(('if(a.v===QG.q.ans){a.m.material.emissive.setHex(0x22ff66);','if(a.v===QG.q.ans){if(a.btn)a.btn.style.background="#6dff6b";a.m.material.emissive.setHex(0x22ff66);'))
pairs.append(('if(t>3.6){POP.style.opacity=0;POP.style.transform="translate(-50%,-50%) scale(.6)";S.remove(QG.g);QG=null}}}',
 'if(t>3.6){POP.style.opacity=0;POP.style.transform="translate(-50%,-50%) scale(.6)";S.remove(QG.g);QG=null;hideCard()}}}'))
# Theo only offers a challenge when you stop next to him (no constant prompt while walking)
pairs.append(('if(AREA==="street"&&Math.hypot(P.x-TH.x,P.z-TH.z)<2.6)npcI.push','if(AREA==="street"&&IDLE>1.2&&Math.hypot(P.x-TH.x,P.z-TH.z)<2.6)npcI.push'))
pairs.append(('const m=Math.hypot(mvx,mvz),moving=m>0;','const m=Math.hypot(mvx,mvz),moving=m>0;IDLE=moving?0:IDLE+dt;'))
pairs.append(('let camYaw=0,camPitch=.38,camDist=8.5,drag=null,target=null;','let camYaw=0,camPitch=.38,camDist=8.5,drag=null,target=null,IDLE=0;'))
# controls help collapses to a chip after a few seconds; lock hint fades
pairs.append(('<div class="hud"><b>Walk:</b>','<div class="hud" id="help"><b>Walk:</b>'))
pairs.append(('window.__dbg={P,ACT,K};','''window.__dbg={P,ACT,K};
{const hp=document.getElementById("help"),full=hp.innerHTML;let open=true;const close=()=>{open=false;hp.innerHTML="❓ <b>Controls</b>";hp.style.cursor="pointer"};hp.onclick=()=>{if(open)close();else{open=true;hp.innerHTML=full;setTimeout(()=>{if(open)close()},9000)}};setTimeout(close,12000);
 setTimeout(()=>{if(!locked)LK.style.opacity=".0";LK.style.transition="opacity 1s"},9000)}'''))
patch(P,pairs)
