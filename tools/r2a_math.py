import sys; sys.path.insert(0,'/workspace/levelup/tools')
from patch import patch
P='/workspace/levelup/street3d.html'
pairs=[]
pairs.append(('function makeQ(npc,kinds,src){const pk=pickItem(src);if(!pk)return null;let it=pk.it;\n  const level=pk.review?Math.min(6,1+Math.floor(STREAK/2)):Math.min(6,1+Math.floor(pk.idx*6/pk.m.items.length));',
 'function makeQ(npc,kinds,src,opt){opt=opt||{};const pk=opt.pk||pickItem(src);if(!pk)return null;let it=pk.it;\n  const level=opt.level||(pk.review?Math.min(6,1+Math.floor(STREAK/2)):Math.min(6,1+Math.floor(pk.idx*6/pk.m.items.length)));'))
# distractors built from real misconceptions, each with its own coaching line
pairs.append(('let ans,ch;if(it.t==="mc"){ans=it.o[it.a];ch=it.o.slice()}else{ans=it.a;const set=new Set([ans]);[ans+(ans>20?10:2),Math.max(1,ans-(ans>20?10:3)),ans+(ans>100?100:1),ans+5,Math.max(1,ans-1),ans*2].forEach(v=>{if(set.size<4&&v>0&&v!==ans)set.add(v)});ch=[...set].sort(()=>Math.random()-.5)}',
 'let ans,ch,why={};if(it.t==="mc"){ans=it.o[it.a];ch=it.o.slice()}else{ans=it.a;const mis=misconceptions(it,ans);const set=new Set([ans]);mis.forEach(([v,w])=>{if(set.size<4&&Number.isInteger(v)&&v>0&&!set.has(v)){set.add(v);why[v]=w}});[ans+(ans>20?10:2),Math.max(1,ans-(ans>20?10:3)),ans+(ans>100?100:1),ans+5,Math.max(1,ans-1),ans*2].forEach(v=>{if(set.size<4&&v>0&&!set.has(v))set.add(v)});ch=[...set].sort(()=>Math.random()-.5)}'))
pairs.append(('return{level,text:it.q,ans,ch,hints:it.h||[],','return{level,why,text:it.q,ans,ch,hints:it.h||[],'))
pairs.append(('function pickItem(src){',
'''/* wrong answers that a real 4th grader would pick, so a wrong tap teaches something */
function misconceptions(it,ans){const out=[],txt=(it.e||"")+" "+(it.q||"");let m=txt.match(/(\\d+)\\s*[×x]\\s*(\\d+)\\s*=\\s*(?:[\\d\\s+]*=\\s*)?(\\d+)/);
  let f=null;if(m&&(+m[1])*(+m[2])===ans)f=[+m[1],+m[2]];
  if(!f){const ns=(it.q.match(/\\d+/g)||[]).map(Number);for(let i=0;i<ns.length&&!f;i++)for(let j=i+1;j<ns.length&&!f;j++)if(ns[i]*ns[j]===ans)f=[ns[i],ns[j]]}
  if(f){const[a,b]=f;out.push([a+b,`That's ${a} + ${b}. Equal groups put together means multiply, not add!`]);out.push([ans+b,`Close! That's one group of ${b} too many. Count the groups again: ${a}.`]);out.push([ans-b,`Close! That's one group short. There are ${a} groups, not ${a-1}.`]);
    if(b>=10&&a<10){const t=Math.floor(b/10)*10,o=b%10;if(o)out.push([a*t+o,`You did ${a} × ${t} but forgot to multiply the ${o} ones too: ${a} × ${o} = ${a*o}.`])}
    if(b>=10&&a>=10){const t=Math.floor(b/10)*10,o=b%10;out.push([a*t,`You only did ${a} × ${t}. Don't forget ${a} × ${o}!`])}}
  const d=txt.match(/(\\d+)\\s*÷\\s*(\\d+)\\s*=\\s*(\\d+)/);if(d&&(+d[1])/(+d[2])===ans){const tot=+d[1],k=+d[2];out.push([tot-k,`That's ${tot} − ${k}. Sharing equally is division: ${k} × ? = ${tot}.`]);out.push([ans+1,`Check it: ${k} × ${ans+1} = ${k*(ans+1)}, which is more than ${tot}.`]);if(ans>1)out.push([ans-1,`Check it: ${k} × ${ans-1} = ${k*(ans-1)}, which is less than ${tot}.`])}
  return out.sort(()=>Math.random()-.5)}
function pickItem(src){'''))
# wrong answer: coach the specific misconception first, then the mission hints
pairs.append(('const h="Try again! "+(QG.q.hints[Math.min(QG.tries-1,QG.q.hints.length-1)]||"Look at the groups closely.");',
 'const h="Try again! "+((QG.q.why&&QG.q.why[a.v])||QG.q.hints[Math.min(QG.tries-1,QG.q.hints.length-1)]||"Look at the groups closely.");'))
# scaling fixes: a "square" stays a square only if rows = columns; L6 division = 3-digit ÷ 1-digit
pairs.append(('const q=swapNums(it.q,k===n?[[k,k2],[n,n2]]:[[k,k2],[n,n2]]);if(!q)return null;',
 'let q=swapNums(it.q,[[k,k2],[n,n2]]);if(!q)return null;if(k2!==n2)q=q.replace(/is a square with/i,"is an array with");'))
pairs.append(('if(v.mode==="divide"){const k2=R_(3,9),n2=big?R_(105,999):R_(12,30),tot=k2*n2;',
 'if(v.mode==="divide"){const k2=R_(3,9),n2=big?R_(Math.max(12,Math.ceil(100/k2)),Math.floor(999/k2)):R_(12,30),tot=k2*n2;'))
patch(P,pairs)
