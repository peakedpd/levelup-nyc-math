"use strict";
/* =====================================================================
   Ms. Okafor's live voice (okafor_voice.js, loaded after cine3d.js in street3d.html).
   Her fixed lines are pre-recorded (voice/okafor/*.mp3, Kokoro af_heart). Lines that change every time, like the
   problems, hints and "Yes! 12 is right!" in her classroom challenges, are made here, in the browser, with the same
   Kokoro-82M model and the same casting as tools/voice_render.py (af_heart, speed .93, pitch .97), so she never
   switches to the computer's own voice.
   - Library: vendor/kokoro.web.js (kokoro-js 1.2.1, Apache-2.0). Model: onnx-community/Kokoro-82M-v1.0-ONNX, q8
     (about 90 MB), downloaded once from Hugging Face and kept in the browser cache.
   - The download starts the first time the player is in the school or she needs a live line.
   - While it is still loading, a line waits up to WAIT_MS; if her voice is not ready by then the line is shown
     without sound (never in another voice). If her voice cannot load at all (old browser, offline), the
     computer's voice is used as before, so read-aloud still works.
   - cine3d.js calls OKVOICE.say() from its tts() for key "okafor" and OKVOICE.stop() from stopVoice().
   Test hooks: window.OKVOICE {state(), warm(), say(text), stop(), clean(text), _engine (stub for tests)}. In an automated
   browser (navigator.webdriver) it stays off unless OKVOICE._engine or window.OKVOICE_FORCE is set (test/p19okvoice.js).
   ===================================================================== */
(function(){
const MODEL="onnx-community/Kokoro-82M-v1.0-ONNX",VOICE="af_heart",SPEED=.93,PITCH=.97,WAIT_MS=10000,TARGET_RMS=.09;
let st="idle",err="",ready=null,tts=null,ctx=null,cur=null,tok=0;const cache=new Map();
/* same reading rules as tools/voice_render.py clean(), plus money, times of day and big numbers */
const DEN={2:"half",3:"third",4:"fourth",5:"fifth",6:"sixth",8:"eighth",10:"tenth",12:"twelfth",100:"hundredth"},
  NUM="zero one two three four five six seven eight nine ten eleven twelve".split(" ");
function clean(t){t=String(t||"");
  t=t.replace(/[\u{1F000}-\u{1FFFF}☀-➿️]/gu,"").replace(/[“”"]/g,"");
  t=t.replace(/\$(\d+)\.(\d\d)\b/g,(m,d,c)=>(+d?d+(d==="1"?" dollar":" dollars")+(+c?" and ":""):"")+(+c?(+c)+((+c)===1?" cent":" cents"):(+d?"":"zero dollars")));
  t=t.replace(/\$(\d+)\b/g,(m,d)=>d+(d==="1"?" dollar":" dollars"));
  t=t.replace(/\b(\d{1,2}):(\d\d)\b/g,(m,h,mm)=>h+" "+(mm==="00"?"o'clock":mm[0]==="0"?"oh "+mm[1]:mm));
  t=t.replace(/(\d),(?=\d{3}\b)/g,"$1");
  t=t.replace(/\b(\d+)\/(\d+)\b/g,(m,n,d)=>{n=+n;d=+d;return DEN[d]&&n<NUM.length?NUM[n]+" "+DEN[d]+(n!==1?"s":""):n+" over "+d});
  t=t.replace(/\+/g," plus ").replace(/×/g," times ").replace(/÷/g," divided by ").replace(/−/g," minus ").replace(/=/g," equals ").replace(/…/g,"...").replace(/—/g,", ");
  t=t.replace(/\bMs\./g,"Miz").replace(/\bMr\./g,"Mister").replace(/\b2-step\b/g,"two step").replace(/\bXP\b/g,"X P");
  return t.replace(/\s+/g," ").trim()}
function warm(){if(ready)return ready;if(!window.WebAssembly){st="failed";err="no WebAssembly";return ready=Promise.resolve(false)}
  /* automated test browsers keep the old behaviour (no 90 MB download, no CPU load) unless a test asks for her live voice */
  if(navigator.webdriver&&!OKVOICE._engine&&!window.OKVOICE_FORCE){st="off";err="test browser";return Promise.resolve(false)}/* not kept: a test can still turn it on later */
  st="loading";
  ready=(OKVOICE._engine?Promise.resolve(OKVOICE._engine):import(new URL("vendor/kokoro.web.js",location.href).href).then(m=>m.KokoroTTS.from_pretrained(MODEL,{dtype:"q8",device:"wasm"})))
    .then(e=>{tts=e;st="ready";return true}).catch(e=>{st="failed";err=String(e&&e.message||e);return false});
  return ready}
function audioCtx(){if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C()}if(ctx.state==="suspended")ctx.resume().catch(()=>{});return ctx}
/* one sentence -> AudioBuffer, loudness matched to her recorded lines; the pitch drop is done at playback (rate .97),
   so it is generated a little faster to keep her pace at .93, like the ffmpeg asetrate/atempo in voice_render.py */
async function make(s){if(cache.has(s))return cache.get(s);const a=await tts.generate(s,{voice:VOICE,speed:SPEED/PITCH});
  const x=a.audio,sr=a.sampling_rate||24000;let ss=0,pk=0;for(let i=0;i<x.length;i++){const v=x[i];ss+=v*v;if(Math.abs(v)>pk)pk=Math.abs(v)}
  const rms=Math.sqrt(ss/Math.max(1,x.length)),g=Math.min(rms>0?TARGET_RMS/rms:1,pk>0?.95/pk:1);
  const c=audioCtx();if(!c)throw new Error("no audio");const b=c.createBuffer(1,x.length,sr),d=b.getChannelData(0);for(let i=0;i<x.length;i++)d[i]=x[i]*g;
  if(cache.size>80)cache.delete(cache.keys().next().value);cache.set(s,b);return b}
function playBuf(b,my){return new Promise(res=>{const c=audioCtx();if(!c||my!==tok)return res(false);const src=c.createBufferSource();src.buffer=b;src.playbackRate.value=PITCH;
  const gn=c.createGain();gn.gain.value=.92;src.connect(gn).connect(c.destination);cur=src;let done=false;const fin=v=>{if(done)return;done=true;if(cur===src)cur=null;res(v)};
  src.onended=()=>fin(my===tok);setTimeout(()=>fin(my===tok),b.duration/PITCH*1000+1500);try{src.start()}catch(_){fin(false)}})}
const sentences=t=>(t.match(/[^.!?]+[.!?]*/g)||[t]).map(s=>s.trim()).filter(Boolean);
/* "audio" when she said it, "stopped" when cut off, "none" when her voice was not ready in time (show the text only),
   "fail" when her voice cannot load here (cine3d then uses the computer's voice) */
async function say(text){const my=++tok;const t=clean(text);if(!t)return "none";
  if(st==="idle"||st==="off")warm();if(st==="failed"||st==="off")return "fail";
  if(st!=="ready"){const ok=await Promise.race([ready,new Promise(r=>setTimeout(()=>r("wait"),WAIT_MS))]);if(my!==tok)return "stopped";if(ok===false)return "fail";if(ok==="wait")return "none"}
  try{const parts=sentences(t);let next=make(parts[0]);
    for(let i=0;i<parts.length;i++){const b=await next;if(my!==tok)return "stopped";if(i+1<parts.length)next=make(parts[i+1]);if(!(await playBuf(b,my)))return "stopped"}
    return "audio"}catch(e){err=String(e&&e.message||e);return my===tok?"fail":"stopped"}}
function stop(){tok++;if(cur){try{cur.stop()}catch(_){}cur=null}}
/* start the download while the player is in the school, so it is ready before her challenges */
if(typeof updateGame==="function"){const _ug=updateGame;updateGame=function(dt,now){_ug(dt,now);if(st==="idle"&&typeof AREA!=="undefined"&&AREA==="school")warm()}}
/* browsers only allow sound after a tap or key: unlock the audio context on the first one */
["pointerdown","keydown","touchstart"].forEach(e=>addEventListener(e,()=>{try{audioCtx()}catch(_){}},{once:true,passive:true,capture:true}));
const OKVOICE={state:()=>({st,err,cached:cache.size}),warm,say,stop,clean,_engine:null};
window.OKVOICE=OKVOICE;
})();
