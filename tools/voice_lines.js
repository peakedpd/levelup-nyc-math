// Harvests every static line a character says (talk lines, cinematic lines, game intros, Brock's tricks) -> tools/voice_lines.json
const fs = require('fs'), path = require('path'); const R = p => path.join(__dirname, '..', p);
const { CINE_LINES, voiceKey, voiceNorm } = require('../cine_lines.js');
const CH = require('../src_learn/challenge.js');
const out = new Map(); const add = (c, t) => { t = String(t).replace(/^["“\s]+|["”\s]+$/g, ''); if (!t || /\$\{|\+/.test(t) && false) return; const k = c + '|' + voiceNorm(t); if (voiceNorm(t).split(' ').length >= 2 && !out.has(k)) out.set(k, { c, t }) };
for (const c in CINE_LINES) for (const k in CINE_LINES[c]) add(c, CINE_LINES[c][k]);
// TALK lines: plain string literals only (lines built with + are dynamic -> browser voice fallback)
const w2c = fs.readFileSync(R('src_parts/w2c.js'), 'utf8'); const tb = w2c.slice(w2c.indexOf('const TALK={'), w2c.indexOf('W2.talkI={}'));
for (const ln of tb.split('\n')) { const m = ln.match(/^\s*"([^"]+)":/); if (!m) continue; const c = voiceKey(m[1]);
  const re = /"((?:[^"\\]|\\.)*)"/g; let x; while ((x = re.exec(ln))) { if (x.index === m.index + ln.indexOf('"')) continue; const before = ln.slice(0, x.index).trimEnd(), after = ln.slice(x.index + x[0].length).trimStart(); if (before.endsWith('+') || after.startsWith('+') || before.endsWith('?') || before.endsWith(':') && !before.endsWith('":()=>[') ) continue; if (x[1] === m[1]) continue; add(c, x[1]) } }
// say("Who","literal") and theoSays/okaforSays("literal") everywhere
const srcs = [...fs.readdirSync(R('src_parts')).map(f => 'src_parts/' + f), 'street3d.html'];
for (const f of srcs) { const s = fs.readFileSync(R(f), 'utf8');
  for (const m of s.matchAll(/say\("([^"]+)","((?:[^"\\]|\\.)*)"\s*[,)]/g)) if (voiceKey(m[1]) !== 'narrator') add(voiceKey(m[1]), m[2]);
  for (const m of s.matchAll(/(theo|okafor)Says\("((?:[^"\\]|\\.)*)"\s*[,)]/g)) add(m[1], m[2]); }
// Game-start intros (any of the three mission-givers can say them)
const st = fs.readFileSync(R('street3d.html'), 'utf8'); const im = st.match(/opt\.intro\|\|\[(.*?)\]\[q\.level\]/);
if (im) for (const m of im[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) if (m[1]) for (const c of ['okafor', 'marcia', 'theo']) add(c, m[1]);
// Brock: every trick taunt + redemption line
for (const k in CH.TRICK) add('brock', CH.TRICK[k]); for (const t of CH.REDEEM) add('brock', t);
// Ms. Okafor's "next mission" talk line, one per story mission (titles from index.html MISSIONS)
{ const ix = fs.readFileSync(R('index.html'), 'utf8'); for (const m of ix.matchAll(/\{id:\d+,title:"([^"]+)",loc:/g)) add('okafor', 'Your next mission is ' + m[1] + '. You can do it!'); }
const list = [...out.values()]; fs.writeFileSync(R('tools/voice_lines.json'), JSON.stringify(list, null, 1));
const by = {}; list.forEach(l => by[l.c] = (by[l.c] || 0) + 1); console.log(JSON.stringify({ lines: list.length, by }));
