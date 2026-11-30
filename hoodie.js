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
const GLSL_DECL="uniform sampler2D uHoodMask;uniform vec3 uHoodColor;uniform float uHoodRefL;uniform float uHoodOn;uniform float uHoodOut;uniform vec3 uShoeColor;uniform float uShoeOn;varying float vShoe;\n";
/* shoes from the store (Timberland boots = XP upgrade, red sneakers): the low, unsaturated (white sneaker) texels of the feet are re-tinted.
   aShoe is a per-vertex flag (1 = at foot height in the bind pose), made once by HOODIE.shoes(). */
const SHOES={timbs:"#c98a3a",sneak:"#e8452c"};
/* attach(model,heroIndex): installs the recolor shader on every textured material of the model (cheap: one extra texture read) */
HD.attach=function(model,i){const T=THREE;if(model.userData.hood)return model.userData.hood;
 const dummy=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);dummy.needsUpdate=true;
 const U={uHoodMask:{value:dummy},uHoodColor:{value:new T.Color(1,1,1)},uHoodRefL:{value:REFL[i]||.2},uHoodOn:{value:0},uHoodOut:{value:0},uShoeColor:{value:new T.Color(SHOES.timbs)},uShoeOn:{value:0}};
 const st={i,U,color:-1,ready:null,loaded:false};
 st.ready=new Promise(res=>{new T.TextureLoader().load(HD.maskUrl(i),t=>{t.flipY=false;t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;U.uHoodMask.value=t;st.loaded=true;res(true)},undefined,()=>res(false))});
 model.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||!m.map||m.userData.hoodDone)return;m.userData.hoodDone=1;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader="attribute float aShoe;varying float vShoe;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvShoe=aShoe;");sh.fragmentShader=GLSL_DECL+sh.fragmentShader.replace("#include <map_fragment>",
   "#include <map_fragment>\nfloat hm=0.;\n#ifdef USE_MAP\nif(uHoodOn>.5||uHoodOut>.5){hm=texture2D(uHoodMask,vMapUv).r;}\nif(uHoodOn>.5&&hm>0.){float hL=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));float hk=clamp(pow(hL/uHoodRefL,.6),.4,1.7);diffuseColor.rgb=mix(diffuseColor.rgb,min(uHoodColor*hk,vec3(1.)),hm);}\n#endif\nif(uShoeOn>.5&&vShoe>.5){float sMx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),sMn=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));float sSat=sMx>0.?(sMx-sMn)/sMx:0.;float sW=(1.-smoothstep(.2,.38,sSat))*smoothstep(.5,1.,vShoe);float sL=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=mix(diffuseColor.rgb,uShoeColor*clamp(sL*1.5+.3,.4,1.35),sW);}\n")
   .replace("#include <dithering_fragment>","#include <dithering_fragment>\nif(uHoodOut>.5)gl_FragColor=vec4(vec3(hm),1.);");};
  m.customProgramCacheKey=()=>"hood2";m.needsUpdate=true})});
 model.userData.hood=st;return st};
/* set(model,c): c = palette index, or -1 / null for the original hoodie */
HD.set=function(model,c){const st=model&&model.userData&&model.userData.hood;if(!st)return;const on=HD.valid(c);st.color=on?c:-1;st.U.uHoodOn.value=on?1:0;if(on)st.U.uHoodColor.value.set(COLORS[c].hex)};
/* shoes(model,kind): kind = "timbs" | "sneak" | "" (original white sneakers). Flags the foot vertices once (bind pose, lowest 8.5% of the body). */
HD.shoes=function(model,kind){const st=model&&model.userData&&model.userData.hood;if(!st)return false;const on=!!SHOES[kind];
 if(on&&!st.shoeGeo){st.shoeGeo=1;try{const T=THREE,v=new T.Vector3(),ms=[];model.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position)ms.push(o)});
   /* measure in the bind pose, then put every bone back exactly as it was */const sv=[];ms.forEach(o=>{if(o.isSkinnedMesh&&o.skeleton){o.skeleton.bones.forEach(b=>sv.push([b,b.position.clone(),b.quaternion.clone(),b.scale.clone()]));o.skeleton.pose()}});model.updateMatrixWorld(true);let lo=1e9,hi=-1e9;
   const ys=ms.map(o=>{const n=o.geometry.attributes.position.count,a=new Float32Array(n);for(let i=0;i<n;i++){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld);a[i]=v.y;if(v.y<lo)lo=v.y;if(v.y>hi)hi=v.y}return a});
   sv.forEach(r=>{r[0].position.copy(r[1]);r[0].quaternion.copy(r[2]);r[0].scale.copy(r[3])});model.updateMatrixWorld(true);const thr=lo+(hi-lo)*.085;st.shoeVerts=0;ms.forEach((o,k)=>{const a=ys[k],f=new Float32Array(a.length);for(let i=0;i<a.length;i++)if(a[i]<thr){f[i]=1;st.shoeVerts++}o.geometry.setAttribute("aShoe",new T.BufferAttribute(f,1))})}catch(e){st.shoeErr=String(e)}}
 st.shoes=on?kind:"";st.U.uShoeOn.value=on?1:0;if(on)st.U.uShoeColor.value.set(SHOES[kind]);return on};
/* Hero 08 wears headphones around his neck in the original art; the 3D model lost them, so a small set is built here and pinned to the neck bone. */
HD.headphones=function(model){try{if(!model||model.userData.phones)return;const T=THREE;let neck=null,head=null,hips=null;model.traverse(o=>{if(o.isBone){if(o.name==="neck")neck=o;else if(o.name==="Head")head=o;else if(o.name==="Hips")hips=o}});if(!neck||!head||!hips)return;
  model.updateMatrixWorld(true);const pn=neck.getWorldPosition(new T.Vector3()),ph=head.getWorldPosition(new T.Vector3()),pp=hips.getWorldPosition(new T.Vector3()),u=ph.distanceTo(pp);if(!(u>0))return;
  const g=new T.Group(),R=u*HD.PH.r,dark=new T.MeshStandardMaterial({color:0x1b1b1f,roughness:.45,metalness:.3}),pad=new T.MeshStandardMaterial({color:0x34343c,roughness:.8});
  const band=new T.Mesh(new T.TorusGeometry(R,R*.11,10,28,Math.PI*1.25),dark);band.rotation.x=Math.PI/2;band.rotation.z=Math.PI/2+Math.PI*.375;g.add(band);
  [-1,1].forEach(sd=>{const a=sd*Math.PI*.375,c=new T.Mesh(new T.CylinderGeometry(R*.42,R*.42,R*.3,18),dark);c.rotation.z=Math.PI/2;c.rotation.y=-a*.6;c.position.set(Math.sin(a)*R,-R*.12,Math.cos(a)*R);g.add(c);
    const p2=new T.Mesh(new T.CylinderGeometry(R*.36,R*.36,R*.12,18),pad);p2.rotation.copy(c.rotation);p2.position.copy(c.position).add(new T.Vector3(-sd*R*.2,0,0));g.add(p2)});
  const q=model.getWorldQuaternion(new T.Quaternion());g.quaternion.copy(q);g.position.copy(pn).add(new T.Vector3(0,u*HD.PH.y,0)).add(new T.Vector3(0,0,u*HD.PH.z).applyQuaternion(q));g.rotateX(HD.PH.tilt);
  model.add(g);model.updateMatrixWorld(true);neck.attach(g);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});model.userData.phones=g}catch(e){model.userData.phonesErr=String(e)}};
HD.PH={r:.3,y:.05,z:.03,tilt:.25};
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
