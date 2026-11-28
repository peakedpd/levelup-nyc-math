import sys; sys.path.insert(0,'/workspace/levelup/tools')
from patch import patch
pairs=[]
pairs.append(('#s-map{overflow-y:auto}#s-map>*{flex-shrink:0}}</style>',
'''#s-map{overflow-y:auto}#s-map>*{flex-shrink:0}}
/* full-screen 3D play mode: the street fills the whole screen (phones, Chromebooks, laptops) */
body.play3d #mapwrap:not(.flat) #street3d{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;aspect-ratio:auto;border-radius:0;z-index:12}
body.play3d #hud{position:fixed;top:0;left:0;right:0;z-index:14;background:linear-gradient(rgba(20,25,70,.88),rgba(20,25,70,.55));min-height:0;padding:.3rem .5rem;pointer-events:none}
body.play3d #hud>*{pointer-events:auto}
body.play3d #hud .btn.sm{padding:.3rem .55rem;font-size:.85rem}
body.play3d #mapToggle{position:fixed;top:auto;bottom:10px;right:10px;z-index:14}
body.play3d #acts{position:fixed;left:0;right:0;bottom:0;z-index:16;max-height:60vh;transform:translateY(105%);transition:transform .25s;border-radius:18px 18px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.45)}
body.play3d.drawer #acts{transform:none}
body.play3d #evt{display:none}
#menuBtn{display:none}body.play3d #menuBtn{display:inline-flex}
@media (max-width:700px){body.play3d #hud .pill{font-size:.78rem;padding:.15rem .5rem}body.play3d #hud [data-act=goto],body.play3d #hud [data-act=today]{display:none}}
</style>'''))
pairs.append(('<button class="btn alt sm" data-act="settings">⚙️</button>`;\n}',
 '<button class="btn alt sm" data-act="settings">⚙️</button><button class="btn sm" id="menuBtn" data-act="drawer" aria-label="Places and activities">☰ Menu</button>`;\n}'))
pairs.append(('function closeModal(){if(typeof quizStop==="function")quizStop();$("#modal").classList.remove("open","arc-mode");$("#modal").innerHTML=""}',
 'function closeModal(){if(typeof quizStop==="function")quizStop();$("#modal").classList.remove("open","arc-mode");$("#modal").innerHTML="";focus3d()}\n/* give keyboard focus back to the 3D street after any 2D screen closes */\nfunction focus3d(){const f=document.getElementById("street3d");if(f&&$("#s-map").classList.contains("active")&&!$("#mapwrap").classList.contains("flat"))setTimeout(()=>{try{f.focus();f.contentWindow.focus()}catch(_){}},30)}'))
pairs.append(('function setScreen(n){$$(".screen").forEach(s=>s.classList.remove("active"));$("#s-"+n).classList.add("active");',
 'function setScreen(n){$$(".screen").forEach(s=>s.classList.remove("active"));$("#s-"+n).classList.add("active");document.body.classList.toggle("play3d",n==="map"&&!$("#mapwrap").classList.contains("flat"));document.body.classList.remove("drawer");'))
pairs.append(('b.setAttribute("aria-pressed",fl);b.textContent=fl?"🧊 3D street":"🗺️ 2D map"});',
 'b.setAttribute("aria-pressed",fl);b.textContent=fl?"🧊 3D street":"🗺️ 2D map";document.body.classList.toggle("play3d",!fl);document.body.classList.remove("drawer");if(!fl)focus3d()});\ndocument.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act=drawer]");if(b){document.body.classList.toggle("drawer");return}if(document.body.classList.contains("drawer")&&e.target.closest&&e.target.closest("#acts .act"))document.body.classList.remove("drawer")},true);'))
patch('/workspace/levelup/index.html',pairs)
