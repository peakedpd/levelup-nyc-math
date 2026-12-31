"use strict";
/* =====================================================================
   LevelUp hustle_core.js: the math behind the side jobs (Hustles) in Market Street and the shops.
   Every job is "run the register": ring up an order (add, multiply, take a fraction off) and count back
   the change with real bills and coins.  All money is whole cents, so there is no floating-point error.
   Standards: 4.MD.A.2 (money word problems, decimals to hundredths), 4.NBT.B.4 (add/subtract),
   4.NBT.B.5 (multiply), 4.NF.B.4 (a fraction of a whole number), 4.OA.A.3 (multi-step).
   Used by city3d.js in the browser and by tools/verify_hustle.js in Node (independent answer key).
   ===================================================================== */
(function(root){
const DENOMS=[2000,1000,500,100,25,10,5,1];
const DNAME={2000:"$20 bill",1000:"$10 bill",500:"$5 bill",100:"$1 bill",25:"quarter",10:"dime",5:"nickel",1:"penny"};
const money=c=>{c=Math.round(c);const s=c<0?"-":"";c=Math.abs(c);return s+"$"+Math.floor(c/100)+"."+String(c%100).padStart(2,"0")};
/* the four jobs: who you work for, where, and the menu (price in cents) */
const JOBS={
 deli:{id:"deli",name:"Marcia's Deli",boss:"Ms. Marcia",where:"market",verb:"Deli counter",icon:"🥪",wage:200,
  menu:[["Bagel",150,"🥯"],["Egg sandwich",375,"🍳"],["Turkey hero",625,"🥪"],["Chips",125,"🥔"],["Orange juice",200,"🧃"],["Banana",50,"🍌"],["Muffin",225,"🧁"],["Milk",175,"🥛"],["Grilled cheese",400,"🧀"],["Apple",75,"🍎"],["Coffee",135,"☕"],["Gum",85,"🍬"]]},
 cart:{id:"cart",name:"Theo's Family Food Cart",boss:"Theo",where:"market",verb:"Food cart",icon:"🌭",wage:200,
  menu:[["Hot dog",250,"🌭"],["Pretzel",300,"🥨"],["Water",100,"💧"],["Lemonade",150,"🍋"],["Knish",275,"🥟"],["Ice pop",125,"🍧"],["Roasted nuts",350,"🥜"],["Chicken over rice",700,"🍗"],["Iced tea",165,"🧋"]]},
 clothes:{id:"clothes",name:"Mr. Sal's Clothing Store",boss:"Mr. Sal",where:"clothing",verb:"Clothing register",icon:"👕",wage:300,
  menu:[["T-shirt",1200,"👕"],["Hoodie",2800,"🧥"],["Cap",1600,"🧢"],["Socks",400,"🧦"],["Jeans",3200,"👖"],["Jacket",4800,"🧥"],["Scarf",800,"🧣"],["Backpack",2400,"🎒"]]},
 toys:{id:"toys",name:"Toy Town",boss:"the Arcade Worker",where:"market",verb:"Toy Town register",icon:"🧸",wage:250,
  menu:[["Yo-yo",325,"🪀"],["Bouncy ball",75,"🔴"],["Puzzle",850,"🧩"],["Toy robot",1400,"🤖"],["Trading cards",425,"🃏"],["Teddy bear",975,"🧸"],["Kite",650,"🪁"],["Chalk set",250,"🖍️"],["Sticker",65,"⭐"],["Bubbles",190,"🫧"],["Jump rope",300,"➰"],["Sticker book",500,"📒"]]}
};
/* seeded random so a shift can be replayed and the verifier can cover every case */
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
/* what each level asks for */
const LEVELS={
 1:{desc:"One item, whole dollars",items:1,qty:false,cents:"dollars"},
 2:{desc:"One item with quarters",items:1,qty:false,cents:"quarters"},
 3:{desc:"Two items",items:2,qty:false,cents:"any"},
 4:{desc:"Two of the same item, plus one more",items:2,qty:true,cents:"any"},
 5:{desc:"Three items",items:3,qty:true,cents:"any"},
 6:{desc:"Three items, paying with extra coins",items:3,qty:true,cents:"any",oddPay:true}
};
function priceFits(p,mode){return mode==="dollars"?p%100===0:mode==="quarters"?p%25===0:true}
/* sale on clothes (levels 3+): a unit fraction off, chosen so the discount is whole cents */
const SALES=[[1,2],[1,4],[1,5],[1,10]];
/* customer pays: the smallest bill amount that covers the total, or (odd pay) a bill plus coins so the change is simpler */
function payFor(total,r,odd){const bills=[100,500,1000,2000,5000];let b=bills.find(x=>x>total)||Math.ceil((total+1)/1000)*1000;
  /* odd pay: hand over the cents too so the change comes out in whole dollars, the way real customers do (total $7.85, pay $10.85, change $3.00) */
  if(odd&&total%100&&r()<.75)return b+total%100;
  return b}
/* make one customer order: {items:[{name,icon,unit,qty}], sale, subtotal, discount, total, paid, change, steps} */
function makeOrder(jobId,level,seed){const J=JOBS[jobId],L=LEVELS[Math.max(1,Math.min(6,level|0))],r=rng(seed*7919+level*131+jobId.length*17);
  let pool=J.menu.filter(m=>priceFits(m[1],L.cents));if(!pool.length)pool=J.menu;
  const used=new Set(),items=[];
  for(let i=0;i<L.items;i++){let m,k=0;do{m=pick(r,pool);k++}while(used.has(m[0])&&k<20);used.add(m[0]);
    const unit=m[1];
    const qty=L.qty&&i===0?2+Math.floor(r()*2):1;items.push({name:m[0],icon:m[2],unit,qty})}
  const subtotal=items.reduce((s,it)=>s+it.unit*it.qty,0);
  let sale=null,discount=0;
  if(jobId==="clothes"&&level>=3){const ok=SALES.filter(([n,d])=>subtotal%(d*100)===0);if(ok.length){const [n,d]=pick(r,ok);sale={n,d,label:n+"/"+d+" off"};discount=subtotal*n/d}}
  const total=subtotal-discount,paid=payFor(total,r,!!L.oddPay),change=paid-total;
  return{job:jobId,level,seed,items,sale,subtotal,discount,total,paid,change,lines:receiptLines(items,sale,subtotal,discount,total)}}
function receiptLines(items,sale,sub,disc,total){const L=items.map(it=>({t:(it.qty>1?it.qty+" × ":"")+it.name,p:it.unit*it.qty,math:it.qty>1?it.qty+" × "+money(it.unit)+" = "+money(it.unit*it.qty):""}));
  if(sale){L.push({t:"Subtotal",p:sub});L.push({t:"Sale: "+sale.label,p:-disc,math:sale.label+" of "+money(sub)+" = "+money(sub)+" ÷ "+sale.d+" = "+money(disc)})}return L}
/* fewest bills and coins for an amount (US coins make the greedy method exact) */
function fewest(c){const out=[];for(const d of DENOMS){while(c>=d){out.push(d);c-=d}}return out}
const sum=a=>a.reduce((s,x)=>s+x,0);
/* the "count up" way to make change, the way a cashier says it: start at the total, add coins up to the next round number */
function countUp(total,paid){const steps=[];let at=total;const add=(d)=>{at+=d;steps.push({d,at,say:"+ "+(DNAME[d]||money(d))+" → "+money(at)})};
  const rest=()=>paid-at;
  /* coins first: biggest coin that fits until the cents match the money paid (fewest coins), then bills up to round numbers */
  const tc=paid%100;while(at%100!==tc){const need=(tc-at%100+100)%100;add([25,10,5,1].find(d=>d<=need))}
  while(at%500&&rest()>=100)add(100);
  while(at%1000&&rest()>=500)add(500);
  while(at%2000&&rest()>=1000)add(1000);
  while(rest()>0){const d=DENOMS.find(x=>x<=rest());add(d)}
  return steps}
/* check a typed total; return {ok, why} with a kid-friendly hint naming the slip */
function checkTotal(o,typedCents){if(typedCents===o.total)return{ok:true};
  const sumNoQty=o.items.reduce((s,it)=>s+it.unit,0)-(o.sale?o.discount:0);
  let why="Add the prices one place at a time: dollars with dollars, cents with cents.";
  if(o.items.some(it=>it.qty>1)&&typedCents===sumNoQty)why="Look again: "+o.items.filter(it=>it.qty>1).map(it=>it.qty+" "+it.name+"s cost "+it.qty+" × "+money(it.unit)).join(", ")+". Multiply first.";
  else if(o.sale&&typedCents===o.subtotal)why="Don't forget the sale! Take "+o.sale.label+" of "+money(o.subtotal)+": divide by "+o.sale.d+", then subtract.";
  else if(o.sale&&typedCents===o.discount)why="That's how much the sale takes off. The customer pays what's left: "+money(o.subtotal)+" − "+money(o.discount)+".";
  else if(o.total%100&&Math.abs(typedCents-o.total)%100===0)why="The cents are right. Check the dollars: did you carry when the cents went past 100?";
  else if(typedCents*10===o.total||typedCents===o.total*10||typedCents*100===o.total)why="Line up the decimal points. $"+(o.total/100).toFixed(2)+" has "+(o.total%100)+" cents.";
  return{ok:false,why}}
/* check the change handed over: any mix of bills/coins that adds up is right; fewest coins earns a Pro star */
function checkChange(o,given){const g=sum(given);if(g===o.change)return{ok:true,pro:given.length<=fewest(o.change).length};
  let why;if(g===o.paid+o.total)why="Change is what's left over, so subtract: "+money(o.paid)+" − "+money(o.total)+".";
  else if(g>o.change)why="That's too much by "+money(g-o.change)+". Count up from "+money(o.total)+" to "+money(o.paid)+".";
  else why="That's not enough. You still owe "+money(o.change-g)+". Count up from "+money(o.total)+" to "+money(o.paid)+".";
  return{ok:false,why,diff:g-o.change}}
/* pay and XP for a finished customer: wage share + tip when both steps were right the first time */
function reward(job,first){const J=JOBS[job];return{cents:Math.round(J.wage/1)+(first.total&&first.change?50:0)+(first.pro?25:0),xp:(first.total?6:2)+(first.change?6:2)+(first.pro?3:0)}}
/* parse "$7.85", "7.85", "785" (cents only if no point and the job prices need cents? no: plain number means dollars) */
function parseMoney(s){s=String(s).replace(/[$\s,]/g,"");if(!/^\d*(\.\d{0,2})?$/.test(s)||s===""||s===".")return null;const [d,c=""]=s.split(".");return (parseInt(d||"0",10)*100)+parseInt((c+"00").slice(0,2),10)}


/* ---------- math moments inside the Market Street shops (one question per prop) ----------
   moment(kind, seed, opt) -> {q, a, ch:[4 choices as text], ans (text), hint, std}. Kinds:
   rows (r x c on a shelf), share (n shared equally), price (q at a unit price), quarters ($ to quarters),
   pizza (fraction left), time (start + minutes), mm (cm to mm), feet (feet to inches) */
const pad=n=>String(n).padStart(2,"0");
const clock=m=>{m=((m%720)+720)%720;let h=Math.floor(m/60);if(h===0)h=12;return h+":"+pad(m%60)};
function choices(r,a,wrong,fmt){const out=[a];for(const w of wrong){if(out.length>=4)break;if(w!==a&&!out.includes(w)&&(typeof w!=="number"||w>0))out.push(w)}
  let k=1;while(out.length<4){const w=typeof a==="number"?a+k*(k%2?1:-1)*(1+Math.floor(r()*3)):a+"?"+k;if(!out.includes(w)&&(typeof w!=="number"||w>0))out.push(w);k++}
  for(let i=out.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out.map(fmt||String)}
function moment(kind,seed,o){o=o||{};const r=rng(seed*104729+kind.length*7);const R=(a,b)=>a+Math.floor(r()*(b-a+1));const thing=o.thing||"items";let q,a,wr,fmt,hint,std;
  if(kind==="rows"){const x=R(3,8),y=R(4,12);q=`This ${o.where||"shelf"} has ${x} rows with ${y} ${thing} in each row. How many ${thing} in all?`;a=x*y;wr=[x+y,a+x,a-y,(x+1)*y];hint=`${x} rows of ${y} is ${x} × ${y}.`;std="4.NBT.B.5"}
  else if(kind==="share"){const k=R(3,8),e=R(3,9);a=e;const n=k*e;q=`${n} ${thing} are shared equally by ${k} friends. How many does each friend get?`;wr=[n-k,e+1,e-1,k];hint=`Divide: ${n} ÷ ${k}. Think: ${k} × ? = ${n}.`;std="4.NBT.B.6"}
  else if(kind==="price"){const n=R(2,4),u=o.price||[125,175,225,135,85][R(0,4)];a=n*u;q=`${n} ${thing} cost ${money(u)} each. How much for all ${n}?`;wr=[n+u,a+100,a-u,u*(n+1)];fmt=money;hint=`Multiply ${money(u)} × ${n}, or add ${money(u)} ${n} times.`;std="4.MD.A.2"}
  else if(kind==="quarters"){const d=R(2,10);a=d*4;q=`The change machine turns dollar bills into quarters. How many quarters do you get for $${d}?`;wr=[d*2,d*10,d+4,a-4];hint=`Each dollar is 4 quarters: ${d} × 4.`;std="4.MD.A.2"}
  else if(kind==="pizza"){const n=[6,8,10,12][R(0,3)],k=R(1,n-2);a=(n-k)+"/"+n;q=`A pizza is cut into ${n} equal slices. ${k} slices are eaten. What fraction of the pizza is left?`;wr=[k+"/"+n,(n-k)+"/"+k,"1/"+(n-k),(n-k+1)+"/"+n];hint=`${n} slices make the whole. ${n} − ${k} = ${n-k} are left, out of ${n}.`;std="4.NF.B.3"}
  else if(kind==="time"){const st=R(9,16)*60+[0,5,10,15,20,25,30,35,40,45,50][R(0,10)],d=[25,30,35,40,45,50,55,65,75][R(0,8)];a=clock(st+d);q=`${o.what||"The washer"} starts at ${clock(st)} and runs for ${d} minutes. What time is it done?`;wr=[clock(st+d-10),clock(st+d+10),clock(st+100*Math.floor(d/60)+d%60+(d>=60?0:40)),clock(st+60)];hint=`Count on from ${clock(st)}: first to the next hour, then the minutes that are left.`;std="4.MD.A.2"}
  else if(kind==="mm"){const c=R(12,38);a=c*10;q=`This ${thing} is ${c} centimeters long. How many millimeters is that?`;wr=[c*100,c+10,c,c*10+10];hint=`1 cm = 10 mm, so multiply by 10.`;std="4.MD.A.1"}
  else if(kind==="feet"){const f=R(2,9);a=f*12;q=`The ${thing} is ${f} feet long. How many inches is that?`;wr=[f*10,f+12,a-12,f*3];hint=`1 foot = 12 inches: ${f} × 12.`;std="4.MD.A.1"}
  else throw new Error("unknown moment "+kind);
  const ch=choices(r,a,wr,fmt);return{kind,q,a,ans:fmt?fmt(a):String(a),ch,hint,std}}

const API={clock,moment,DENOMS,DNAME,JOBS,LEVELS,SALES,money,rng,makeOrder,fewest,countUp,checkTotal,checkChange,reward,parseMoney,sum};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else root.HUSTLE=API;
})(typeof window!=="undefined"?window:globalThis);
