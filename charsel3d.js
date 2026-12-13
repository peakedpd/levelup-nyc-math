/* ---------- Character-select 3D preview: the picked hero as the SAME rigged Meshy model that spawns in the world
   (models/characters/heroNN.glb). Live idle animation, slow turntable, drag to spin, Walk / Wave buttons.
   Falls back to the pre-rendered portrait (img/hero_portraits3d/heroNN.webp) when WebGL is not available. ---------- */
(()=>{
/* 0-11: the 12 player heroes; 12-17: the cast, the same GLBs the 3D street and rooms load (Gallery 3D viewer) */
const CAST=["theo","marcia","okafor","sal","brock","worker"];
const FILES=Array.from({length:12},(_,i)=>"hero"+String(i).padStart(2,"0")).concat(CAST);
const URLS=FILES.map(f=>"models/characters/"+f+".glb");
const H=2.0;
const ST=window.CHARSEL3D={state:{hero:-1,url:"",loaded:false,mode:"none",anim:"idle",spin:true,yaw:0,loads:0},urls:URLS,files:FILES,cast:CAST,fbId:"cPrevImg",labId:"cPrevLab"};
const PORT=i=>(i<12?"img/hero_portraits3d/":"img/cast_portraits3d/")+FILES[i]+".webp";ST.portrait=PORT;
let libP=null,R=null,scene=null,cam=null,cv=null,GL=null,shadow=null;const cache=new Map(),done=new Map();let frozen=false,cur=null,raf=0,last=0,spin=true,drag=null,want=-1;
const rm=()=>{try{return !!window.__rm&&__rm()}catch(_){return false}};
function lib(){if(window.THREE&&window.GLTFLoader)return Promise.resolve();if(libP)return libP;libP=new Promise((ok,no)=>{const s=document.createElement("script");s.src="three-lib.js";s.onload=()=>window.THREE&&window.GLTFLoader?ok():no(new Error("three-lib"));s.onerror=()=>no(new Error("three-lib load"));document.head.appendChild(s)});return libP}
function glOk(){try{const c=document.createElement("canvas");return !!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")))}catch(_){return false}}
function setup(canvas){const T=THREE;cv=canvas;cur=null;R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setClearColor(0x000000,0);R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
 const dpr=Math.min(2,window.devicePixelRatio||1);R.setPixelRatio(1);R.setSize(Math.round(300*dpr*1.25),Math.round(480*dpr*1.25),false);
 scene=new T.Scene();cam=new T.PerspectiveCamera(27,cv.width/cv.height,.1,50);cam.position.set(0,1.08,4.75);cam.lookAt(0,1.0,0);
 scene.add(new T.HemisphereLight(0xffffff,0xb9a98f,1.35));const k=new T.DirectionalLight(0xfff1dc,2.2);k.position.set(2.5,4,4);scene.add(k);const rim=new T.DirectionalLight(0x9fc4ff,1.1);rim.position.set(-3,2.5,-3);scene.add(rim);
 const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d"),gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,"rgba(20,18,58,.45)");gr.addColorStop(1,"rgba(20,18,58,0)");g.fillStyle=gr;g.fillRect(0,0,128,128);
 const t=new T.CanvasTexture(c);shadow=new T.Mesh(new T.PlaneGeometry(1.7,1.7),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.01;scene.add(shadow);
 GL=new GLTFLoader();
 if(!cv.dataset.c3){cv.dataset.c3="1";
 cv.addEventListener("pointerdown",e=>{drag={x:e.clientX};spin=false;ST.state.spin=false;sync();try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener("pointermove",e=>{if(!drag||!cur)return;cur.yaw+=(e.clientX-drag.x)*.014;drag.x=e.clientX});
 ["pointerup","pointercancel"].forEach(n=>cv.addEventListener(n,()=>{drag=null}))}
}
/* move the live preview to another canvas (character select <-> Gallery viewer); cached models are reused */
function retarget(canvas){if(raf){cancelAnimationFrame(raf);raf=0}try{R.dispose()}catch(_){}R=null;setup(canvas)}
function loadModel(i){if(cache.has(i))return cache.get(i);const T=THREE;
 const p=fetch(URLS[i]).then(r=>{if(!r.ok)throw new Error(URLS[i]+" "+r.status);return r.arrayBuffer()}).then(buf=>new Promise((ok,no)=>GL.parse(buf,"",gl=>{
  const m=gl.scene;m.traverse(o=>{if(o.isMesh)o.frustumCulled=false});
  const mix=new T.AnimationMixer(m),acts={};gl.animations.forEach(a=>{acts[a.name.toLowerCase()]={a:mix.clipAction(a),dur:a.duration}});
  const idle=acts.idle||acts[Object.keys(acts)[0]];if(idle){idle.a.play();mix.setTime(0)}m.updateMatrixWorld(true);
  const bb=new T.Box3().setFromObject(m,true),h=(bb.max.y-bb.min.y)||1.8,s=H/h;const wrap=new T.Group();m.scale.setScalar(s);m.position.y=-bb.min.y*s;wrap.add(m);
  ST.state.loads++;const o={i,g:wrap,mix,acts,idle,yaw:0,walk:false,wave:0,url:URLS[i]};if(window.HOODIE&&i<12){HOODIE.attach(wrap,i);HOODIE.set(wrap,ST.state.hoodie);if(i===8)HOODIE.headphones(wrap)}done.set(i,o);ok(o)},no))).catch(e=>{cache.delete(i);throw e});
 cache.set(i,p);return p}
function sync(){document.querySelectorAll('[data-act="c3spin"]').forEach(b=>b.setAttribute("aria-pressed",!!spin));document.querySelectorAll('[data-act="c3walk"]').forEach(b=>b.setAttribute("aria-pressed",!!(cur&&cur.walk)));const l=document.getElementById(ST.labId);if(l)l.textContent=(cur&&cur.walk?"Walking · ":"")+(spin?"Turning slowly · drag to spin":"Drag to spin")}
function crossTo(o,name){const to=o.acts[name]||o.idle;if(!to||o.now===to)return;const from=o.now||o.idle;to.a.reset().play();to.a.setEffectiveWeight(1);if(from&&from!==to){from.a.crossFadeTo(to.a,.25,false)}o.now=to;ST.state.anim=name}
function frame(now){raf=requestAnimationFrame(frame);if(!cv||!cv.isConnected||cv.offsetParent===null){cancelAnimationFrame(raf);raf=0;return}
 const dt=Math.min(.1,(now-last)/1000);last=now;if(!cur)return;
 if(spin&&!drag)cur.yaw+=dt*.55;cur.g.rotation.y=cur.yaw;ST.state.yaw=cur.yaw;
 if(cur.wave>0){cur.wave-=dt;if(cur.wave<=0)crossTo(cur,cur.walk?"walk":"idle")}
 if(!frozen)cur.mix.update(dt);R.render(scene,cam)}
function start(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function show(i){const fb=document.getElementById(ST.fbId),c3=cv||document.getElementById("cPrev3d");
 if(fb){fb.src=PORT(i);fb.alt=(window.HERO_NAMES&&HERO_NAMES[i])||(window.CAST_NAMES&&CAST_NAMES[i-12])||FILES[i]}
 ST.state.hero=i;ST.state.url=URLS[i];ST.state.loaded=false;want=i;
 if(ST.state.mode==="fallback"){if(fb)fb.hidden=false;if(c3)c3.hidden=true;return Promise.resolve(null)}
 return loadModel(i).then(o=>{if(want!==i)return o;if(cur&&cur!==o){scene.remove(cur.g)}if(cur!==o){cur=o;scene.add(o.g);o.yaw=0;o.walk=false;o.wave=0;crossTo(o,"idle")}ST.state.loaded=true;ST.state.anim="idle";sync();start();return o})}
/* mount(canvas,i,opt): start the live preview; any failure shows the portrait of the same character instead.
   opt.fb / opt.lab: ids of the fallback <img> and the status label (default: the character-select ones) */
ST.mount=function(canvas,i,opt){opt=opt||{};ST.fbId=opt.fb||"cPrevImg";ST.labId=opt.lab||"cPrevLab";const fb=document.getElementById(ST.fbId);
 const fallback=why=>{ST.state.mode="fallback";ST.state.why=String(why&&why.message||why||"");canvas.hidden=true;if(fb){fb.hidden=false;fb.src=PORT(want<0?i:want)}};
 if(ST.state.mode==="live"&&R&&R.domElement===canvas){canvas.hidden=false;if(fb)fb.hidden=true;return show(i)}
 if(!glOk()||/[?&]nogl=1/.test(location.search)){fallback("no webgl");return show(i)}
 want=i;ST.state.hero=i;
 return lib().then(()=>{if(!R)setup(canvas);else if(R.domElement!==canvas)retarget(canvas);ST.state.mode="live";canvas.hidden=false;if(fb)fb.hidden=true;return show(i)}).catch(e=>{fallback(e);return show(i)})};
ST.set=function(i){if(ST.state.mode==="live")return show(i);want=i;return show(i)};
ST.rotate=function(d){if(!cur)return;spin=false;ST.state.spin=false;cur.yaw+=d;sync()};
ST.toggleSpin=function(){spin=!spin;ST.state.spin=spin;sync()};
ST.toggleWalk=function(){if(!cur)return;cur.walk=!cur.walk;cur.wave=0;crossTo(cur,cur.walk?"walk":"idle");sync()};
ST.wave=function(){if(!cur||!cur.acts.wave)return;cur.wave=Math.max(1.4,cur.acts.wave.dur);crossTo(cur,"wave");sync()};
ST.setHoodie=function(c){c=window.HOODIE&&HOODIE.valid(c)?c:-1;ST.state.hoodie=c;done.forEach(o=>HOODIE.set(o.g,c))};
ST.setYaw=function(y){if(cur){cur.yaw=y;cur.g.rotation.y=y;ST.state.yaw=y}};
ST.freeze=v=>{frozen=!!v};
ST.useSpin=v=>{spin=v;ST.state.spin=v};
/* used by tools/render_hero_portraits.js: render hero i to a transparent PNG data URL */
ST.snap=async function(i,w,h,opt){opt=opt||{};await lib();if(!R){const c=document.createElement("canvas");setup(c)}const o=await loadModel(i);if(cur)scene.remove(cur.g);scene.add(o.g);cur=o;o.yaw=0;o.g.rotation.y=0;o.mix.setTime(.2);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(o.g.userData.hood)await o.g.userData.hood.ready;if(opt.mask){HOODIE.maskOut(o.g,true);shadow.visible=false}R.render(scene,cam);if(opt.mask){HOODIE.maskOut(o.g,false);shadow.visible=true}const u=R.domElement.toDataURL("image/png");scene.remove(o.g);cur=null;return u};
spin=!rm();ST.state.spin=spin;
})();
