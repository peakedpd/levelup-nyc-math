// Every kind of math problem in LevelUp has a Ms. Okafor lesson video, and every lesson's .mp4 + poster exists.
// Reads the generators straight from the shipped files (no browser): learn_core SKILLS, learn_cabinets KINDS,
// world2.js UQ.G (street math moments), env3d_props.js G (prop math moments), story missions 1-5.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = global; global.localStorage = { getItem() { return null }, setItem() {} };
require(path.join(ROOT, 'lesson_list.js'));
const LL = global.LULESSON;
const fails = [], ok = (c, m) => { if (!c) fails.push(m) };
// 1. files
for (let n = 1; n <= LL.count; n++) {
  const v = LL.V[n];
  const mp4 = path.join(ROOT, LL.DIR, v.f + '.mp4'), po = path.join(ROOT, LL.DIR, 'posters', v.f + '.webp');
  ok(fs.existsSync(mp4) && fs.statSync(mp4).size > 200000, `lesson ${n} video missing or tiny: ${v.f}.mp4`);
  ok(fs.existsSync(po), `lesson ${n} poster missing: posters/${v.f}.webp`);
}
const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const lesson = o => LL.find(o);
// 2. My Path skills
const skills = [...src('learn_core.js').matchAll(/\{id:"([a-z]+)",name:/g)].map(m => m[1]);
ok(skills.length === 9, 'found the 9 My Path skills, got ' + skills.length);
skills.forEach(s => ok(lesson({ sk: s }), 'skill without a lesson: ' + s));
// 3. arcade cabinets
const kinds = [...src('learn_cabinets.js').match(/const KINDS=\{([\s\S]*?)\}\};/)[1].matchAll(/(?:^|,|\n)\s*([a-z]+):\{std:/g)].map(m => m[1]);
ok(kinds.length === 9, 'found the 9 cabinet kinds, got ' + kinds.length);
kinds.forEach(k => ok(lesson({ kind: k }), 'cabinet kind without a lesson: ' + k));
// 4. math moments (street UQ + props)
const uq = src('world2.js').match(/\/\*UQ-BEGIN[\s\S]*?\/\*UQ-END\*\//)[0];
const uqIds = [...uq.matchAll(/\n\s{4}([a-z]+)\(s\)\{/g)].map(m => m[1]);
const prIds = [...src('env3d_props.js').match(/const G=\{([\s\S]*?)\n\};|const G=\{([\s\S]*?)\}\};/)[0].matchAll(/\n\s{2}([a-z]+)\(s\)\{/g)].map(m => m[1]);
ok(uqIds.length >= 13, 'found the street math moments, got ' + uqIds.length);
ok(prIds.length >= 15, 'found the prop math moments, got ' + prIds.length);
[...uqIds, ...prIds].forEach(id => ok(LL.BY_Q[id], 'math moment without its own lesson mapping: ' + id));
// 5. story missions + boss + VR
[1, 2, 3, 4, 5].forEach(m => ok(lesson({ mid: m }), 'mission without a lesson: ' + m));
ok(lesson({ sk: 'multistep' }) === 10, 'Number Muncher boss -> multi-step lesson');
ok(lesson({ std: '4.NF.A.1' }) === 9, 'Ticket Blaster VR -> fractions lesson');
// 6. the right lesson for tricky cases (text decides inside a standard)
const expect = [
  [{ kind: 'frac', text: '3/8 + 2/8 = ?' }, 14], [{ kind: 'frac', text: 'Which fraction is the GREATEST?' }, 9],
  [{ kind: 'meas', text: 'How many inches are in 4 feet?' }, 11], [{ kind: 'money', text: '3 slime tubs cost $1.25 each.' }, 12],
  [{ id: 'clock' }, 13], [{ id: 'jukebox' }, 13], [{ id: 'meter' }, 13], [{ id: 'fruit' }, 12], [{ id: 'change' }, 12], [{ id: 'lockers' }, 15], [{ id: 'gumball' }, 14],
  [{ std: '4.MD.A.2', text: 'The clock says 3:20. Recess starts in 15 minutes.' }, 13], [{ std: '4.MD.A.2', text: 'Hot dogs cost $3 each.' }, 12],
  [{ std: '4.MD.A.1' }, 11], [{ std: '4.OA.C.5' }, 15], [{ std: '4.NF.B.3' }, 14], [{ sk: 'rem' }, 7], [{ sk: 'money' }, 12], [{ sk: 'groups' }, 2]];
expect.forEach(([o, n]) => ok(lesson(o) === n, `${JSON.stringify(o)} -> lesson ${lesson(o)}, want ${n}`));
// 7. lesson numbers in the README table match the list
const rd = src(LL.DIR + 'README.md');
for (let n = 1; n <= LL.count; n++) ok(rd.includes('`' + LL.V[n].f + '.mp4`'), `README lists lesson ${n}`);
console.log(JSON.stringify({ lessons: LL.count, skills: skills.length, cabinets: kinds.length, mathMoments: uqIds.length + prIds.length, fails: fails.length }));
if (fails.length) { console.log(fails.join('\n')); process.exit(1); }
