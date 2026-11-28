/* ---------- Hoodie color: kids pick the hoodie color of their 3D hero. Meshy GLBs are single-texture meshes, so each hero has a baked
   mask (img/hero_masks/heroNN.webp, in the texture's UV space; made from the skin weights + colours, see tools/bake_hoodie_masks.py) and the
   base-color shader re-tints ONLY masked texels, keeping the baked folds/shading through luminance. The same math recolors the 2D portraits
   (img/hero_portraits3d/heroNN_m.webp is the hoodie mask rendered in the portrait view). Shared by the picker (index.html) and the world (street3d.html). ---------- */
(()=>{
const COLORS=[["Red","#e03131"],["Orange","#f76707"],["Yellow","#fcc419"],["Green","#37b24d"],["Teal","#12b8a6"],["Blue","#1c7ed6"],["Purple","#7048e8"],["Pink","#f06595"],["Black","#2b2b33"],["Gray","#868e96"]].map(([n,hex])=>({n,hex}));
const REFL=[0.0789, 0.1299, 0.0264, 0.2041, 0.2038, 0.2593, 0.0441, 0.1869, 0.2429, 0.5607, 0.0062, 0.5476];
const pad=i=>String(i).padStart(2,"0");
const HD=window.HOODIE={colors:COLORS,refL:REFL,maskUrl:i=>"img/hero_masks/hero"+pad(i)+".webp",portraitMaskUrl:i=>"img/hero_portraits3d/hero"+pad(i)+"_m.webp",
 valid:c=>Number.isInteger(c)&&c>=0&&c<COLORS.length};
const GLSL_DECL="uniform sampler2D uHoodMask;uniform vec3 uHoodColor;uniform float uHoodRefL;uniform float uHoodOn;uniform float uHoodOut;\n";
/* attach(model,heroIndex): installs the recolor shader on every textured material of the model (cheap: one extra texture read) */
HD.attach=function(model,i){const T=THREE;if(model.userData.hood)return model.userData.hood;
 const dummy=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);dummy.needsUpdate=true;
 const U={uHoodMask:{value:dummy},uHoodColor:{value:new T.Color(1,1,1)},uHoodRefL:{value:REFL[i]||.2},uHoodOn:{value:0},uHoodOut:{value:0}};
 const st={i,U,color:-1,ready:null,loaded:false};
 st.ready=new Promise(res=>{new T.TextureLoader().load(HD.maskUrl(i),t=>{t.flipY=false;t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;U.uHoodMask.value=t;st.loaded=true;res(true)},undefined,()=>res(false))});
 model.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||!m.map||m.userData.hoodDone)return;m.userData.hoodDone=1;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.fragmentShader=GLSL_DECL+sh.fragmentShader.replace("#include <map_fragment>",
   "#include <map_fragment>\nfloat hm=0.;\n#ifdef USE_MAP\nif(uHoodOn>.5||uHoodOut>.5){hm=texture2D(uHoodMask,vMapUv).r;}\nif(uHoodOn>.5&&hm>0.){float hL=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));float hk=clamp(pow(hL/uHoodRefL,.6),.4,1.7);diffuseColor.rgb=mix(diffuseColor.rgb,min(uHoodColor*hk,vec3(1.)),hm);}\n#endif\n")
   .replace("#include <dithering_fragment>","#include <dithering_fragment>\nif(uHoodOut>.5)gl_FragColor=vec4(vec3(hm),1.);");};
  m.customProgramCacheKey=()=>"hood1";m.needsUpdate=true})});
 model.userData.hood=st;return st};
/* set(model,c): c = palette index, or -1 / null for the original hoodie */
HD.set=function(model,c){const st=model&&model.userData&&model.userData.hood;if(!st)return;const on=HD.valid(c);st.color=on?c:-1;st.U.uHoodOn.value=on?1:0;if(on)st.U.uHoodColor.value.set(COLORS[c].hex)};
HD.maskOut=function(model,v){const st=model&&model.userData&&model.userData.hood;if(st)st.U.uHoodOut.value=v?1:0};
/* ---- 2D: recolor a portrait canvas/image with its portrait mask (same formula as the shader, in linear light) ---- */
const S2L=new Float32Array(256);for(let k=0;k<256;k++){const c=k/255;S2L[k]=c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
const l2s=v=>{v=v<=0?0:v>=1?1:v;return Math.round(255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055))};
function hexLin(hex){const n=parseInt(hex.slice(1),16);return[S2L[n>>16&255],S2L[n>>8&255],S2L[n&255]]}
const imgs={};function img(u){let m=imgs[u];if(!m){m=imgs[u]=new Image();m.cbs=[];m.onload=()=>{m.ok=true;m.cbs.splice(0).forEach(f=>f())};m.onerror=()=>{m.bad=true};m.src=u}return m}
const cache={};
/* tinted(i,c,cb): canvas (portrait size) of hero i with hoodie c, or null while the portrait/mask load (cb fires when ready) */
HD.tinted=function(i,c,cb){if(!HD.valid(c))return null;const k=i+"_"+c;if(cache[k])return cache[k];
 const a=img("img/hero_portraits3d/hero"+pad(i)+".webp"),m=img(HD.portraitMaskUrl(i));
 if(!a.ok||!m.ok){if(cb)[a,m].forEach(x=>{if(!x.ok&&!x.cbs.includes(cb))x.cbs.push(cb)});return null}
 const w=a.naturalWidth,h=a.naturalHeight,cv=document.createElement("canvas");cv.width=w;cv.height=h;const g=cv.getContext("2d",{willReadFrequently:true});g.drawImage(a,0,0);
 const mc=document.createElement("canvas");mc.width=w;mc.height=h;const mg=mc.getContext("2d",{willReadFrequently:true});mg.drawImage(m,0,0,w,h);
 const D=g.getImageData(0,0,w,h),M=mg.getImageData(0,0,w,h).data,d=D.data,t=hexLin(COLORS[c].hex),rl=REFL[i]||.2;
 for(let p=0;p<d.length;p+=4){const mv=M[p]/255;if(mv<.02||d[p+3]===0)continue;const r=S2L[d[p]],gg=S2L[d[p+1]],b=S2L[d[p+2]];const L=.2126*r+.7152*gg+.0722*b;
  const k2=Math.min(1.7,Math.max(.4,Math.pow(L/rl,.6)));d[p]=l2s(r+(Math.min(1,t[0]*k2)-r)*mv);d[p+1]=l2s(gg+(Math.min(1,t[1]*k2)-gg)*mv);d[p+2]=l2s(b+(Math.min(1,t[2]*k2)-b)*mv)}
 g.putImageData(D,0,0);cache[k]=cv;return cv};
HD.preload=function(i){img("img/hero_portraits3d/hero"+pad(i)+".webp");img(HD.portraitMaskUrl(i))};
})();
