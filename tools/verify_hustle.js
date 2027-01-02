// Side jobs (Hustles): every order a student can get is checked against an independent answer key.
// For each job x level x 3000 seeds: the receipt adds up, the sale is a whole-cent unit fraction, the customer pays enough,
// change = paid - total, the fewest-coins answer is optimal (checked by dynamic programming), the "count up" hint ends at the
// money paid and uses real bills and coins, hints name the right numbers, and the checkers accept every right answer.
const H = require('../hustle_core.js');
const fails = []; const bad = m => { if (fails.length < 40) fails.push(m) };
const D = [2000, 1000, 500, 100, 25, 10, 5, 1];
// independent minimum-count change by DP (not the greedy method the game uses)
const MAXC = 10000, best = new Array(MAXC + 1).fill(Infinity); best[0] = 0;
for (let c = 1; c <= MAXC; c++) for (const d of D) if (d <= c && best[c - d] + 1 < best[c]) best[c] = best[c - d] + 1;
const money = c => '$' + Math.floor(c / 100) + '.' + String(c % 100).padStart(2, '0');
let n = 0; const seen = { sale: 0, qty: 0, odd: 0 };
for (const job of Object.keys(H.JOBS)) for (let lv = 1; lv <= 6; lv++) for (let seed = 1; seed <= 3000; seed++) {
  const o = H.makeOrder(job, lv, seed); n++;
  const tag = `${job} L${lv} seed ${seed}`;
  const menu = new Map(H.JOBS[job].menu.map(m => [m[0], m[1]]));
  // items come from the menu at menu price
  for (const it of o.items) { if (menu.get(it.name) !== it.unit) bad(`${tag}: ${it.name} price ${it.unit} not the menu price`); if (!(it.qty >= 1 && it.qty <= 3)) bad(`${tag}: qty ${it.qty}`) }
  if (new Set(o.items.map(i => i.name)).size !== o.items.length) bad(`${tag}: same item twice on a receipt`);
  const L = H.LEVELS[lv];
  if (o.items.length !== L.items) bad(`${tag}: ${o.items.length} items, level wants ${L.items}`);
  if (lv === 1 && job !== 'clothes' && o.items.some(i => i.unit % 100)) bad(`${tag}: level 1 must be whole dollars`);
  if (lv === 2 && o.items.some(i => i.unit % 25)) bad(`${tag}: level 2 must be quarters`);
  if (o.items.some(i => i.qty > 1)) seen.qty++;
  // independent totals
  const sub = o.items.reduce((s, i) => s + i.unit * i.qty, 0);
  if (sub !== o.subtotal) bad(`${tag}: subtotal ${o.subtotal} vs ${sub}`);
  let disc = 0;
  if (o.sale) { seen.sale++; if (job !== 'clothes' || lv < 3) bad(`${tag}: sale outside Mr. Sal's levels 3+`); if (o.sale.n !== 1) bad(`${tag}: not a unit fraction`);
    if ((sub * o.sale.n) % o.sale.d) bad(`${tag}: discount not whole cents`); disc = sub * o.sale.n / o.sale.d;
    if (disc % 100) bad(`${tag}: discount ${disc} should be whole dollars for grade 4`);
    if (o.sale.label !== `${o.sale.n}/${o.sale.d} off`) bad(`${tag}: sale label`) }
  if (disc !== o.discount) bad(`${tag}: discount ${o.discount} vs ${disc}`);
  const total = sub - disc; if (total !== o.total || total <= 0) bad(`${tag}: total ${o.total} vs ${total}`);
  // receipt lines add up to the total and each multiplication line is right
  const rsum = o.lines.filter(l => l.t !== 'Subtotal').reduce((s, l) => s + l.p, 0); if (rsum !== total) bad(`${tag}: receipt lines add to ${rsum}, total ${total}`);
  for (const l of o.lines) { const m = /^(\d+) × \$(\d+)\.(\d\d) = \$(\d+)\.(\d\d)$/.exec(l.math || ''); if (l.math && !l.t.startsWith('Sale')) { if (!m) bad(`${tag}: math line format ${l.math}`); else if (+m[1] * (+m[2] * 100 + +m[3]) !== +m[4] * 100 + +m[5]) bad(`${tag}: wrong math line ${l.math}`) } }
  // payment and change
  if (o.paid <= total) bad(`${tag}: pays ${o.paid} for ${total}`); if (o.change !== o.paid - total) bad(`${tag}: change ${o.change}`);
  if (o.paid % 5) bad(`${tag}: payment with pennies is not realistic`);
  if (o.paid - total >= 5000) bad(`${tag}: change of $50 or more`);
  if (o.paid % 100) seen.odd++;
  // fewest coins is optimal
  const f = H.fewest(o.change); if (f.reduce((a, b) => a + b, 0) !== o.change) bad(`${tag}: fewest() wrong sum`); if (f.length !== best[o.change]) bad(`${tag}: fewest ${f.length} vs optimal ${best[o.change]}`);
  // count-up hint: starts at the total, ends at the paid amount, only real denominations, never goes past
  const st = H.countUp(total, o.paid); let at = total;
  for (const s of st) { if (!D.includes(s.d)) bad(`${tag}: count-up uses ${s.d}`); at += s.d; if (at !== s.at) bad(`${tag}: count-up running total`); if (at > o.paid) bad(`${tag}: count-up overshoots`); if (!s.say.includes(money(at))) bad(`${tag}: count-up text ${s.say}`) }
  if (at !== o.paid) bad(`${tag}: count-up ends at ${at}, paid ${o.paid}`);
  // checkers: right answers accepted (any combination), wrong ones rejected with a hint
  if (!H.checkTotal(o, total).ok) bad(`${tag}: right total rejected`);
  for (const w of [total + 100, total - 5, total * 10, o.subtotal === total ? total + 25 : o.subtotal]) if (w !== total && w > 0 && H.checkTotal(o, w).ok) bad(`${tag}: wrong total ${w} accepted`);
  const c1 = H.checkChange(o, f); if (!c1.ok || !c1.pro) bad(`${tag}: fewest change not accepted as pro`);
  const pennies = new Array(Math.min(o.change, 400)).fill(1); if (o.change <= 400 && !H.checkChange(o, pennies).ok) bad(`${tag}: all-pennies change rejected`);
  if (H.checkChange(o, f.concat([1])).ok) bad(`${tag}: one cent too much accepted`);
  if (o.change > 1 && H.checkChange(o, f.slice(1)).ok) bad(`${tag}: short change accepted`);
  const hint = H.checkChange(o, []).why; if (!hint.includes(money(total)) || !hint.includes(money(o.paid))) bad(`${tag}: short-change hint lacks numbers: ${hint}`);
  if (o.items.some(i => i.qty > 1)) { const noQty = o.items.reduce((s, i) => s + i.unit, 0) - disc; if (noQty !== total) { const w = H.checkTotal(o, noQty); if (w.ok || !/Multiply first/.test(w.why)) bad(`${tag}: forgot-quantity slip not named`) } }
  if (o.sale && H.checkTotal(o, o.subtotal).why.indexOf('sale') < 0) bad(`${tag}: forgot-sale slip not named`);
  // same seed gives the same order (shifts can be replayed)
  if (seed % 500 === 0 && JSON.stringify(H.makeOrder(job, lv, seed)) !== JSON.stringify(o)) bad(`${tag}: not repeatable`);
}
// math moments in the shops: recompute each answer from the numbers in the question
let mom = 0;
const mins = t => { const [h, m] = t.split(':').map(Number); return (h % 12) * 60 + m };
for (const kind of ['rows', 'share', 'price', 'quarters', 'pizza', 'time', 'mm', 'feet', 'area', 'perim', 'elapsed', 'budget', 'rate', 'round', 'hits', 'sides', 'yards']) for (let seed = 1; seed <= 3000; seed++) {
  const m = H.moment(kind, seed, { thing: 'things' }); mom++; const tag = `moment ${kind} seed ${seed}`;
  const n = (m.q.match(/\d+(\.\d+)?/g) || []).map(Number);
  let want;
  if (kind === 'rows') want = String(n[0] * n[1]);
  else if (kind === 'share') { if (n[0] % n[1]) bad(`${tag}: ${n[0]} does not share equally by ${n[1]}`); want = String(n[0] / n[1]) }
  else if (kind === 'price') { const c = Math.round(n[1] * 100); want = money(n[0] * c) }
  else if (kind === 'quarters') want = String(n[n.length - 1] * 4);
  else if (kind === 'pizza') want = (n[0] - n[1]) + '/' + n[0];
  else if (kind === 'time') { const t = /starts at (\d+:\d\d) and runs for (\d+) minutes/.exec(m.q); const e = (mins(t[1]) + +t[2]) % 720; const h = Math.floor(e / 60) || 12; want = h + ':' + String(e % 60).padStart(2, '0') }
  else if (kind === 'mm') want = String(n[0] * 10);
  else if (kind === 'feet') want = String(n[0] * 12);
  else if (kind === 'rate') want = String(n[0] * n[1]);
  else if (kind === 'round') { const v = +m.q.split(' ')[0].replace(/,/g, ''); want = (Math.floor((v + 500) / 1000) * 1000).toLocaleString('en-US') }
  else if (kind === 'hits') want = (n[0] - n[1]) + '/' + n[0];
  else if (kind === 'sides') want = String(n[0] + n[0] + n[0] + n[0]);
  else if (kind === 'yards') want = String(n[0] * 3);
  else if (kind === 'area') want = String(n[0] * n[1]);
  else if (kind === 'perim') want = String(2 * (n[0] + n[1]));
  else if (kind === 'elapsed') { const t = /starts at (\d+:\d\d) and ends at (\d+:\d\d)/.exec(m.q); want = String((mins(t[2]) - mins(t[1]) + 720) % 720) }
  else if (kind === 'budget') { const b = n[0], p = n[1], k = Math.floor(b / p); want = k + (k === 1 ? ' ticket' : ' tickets') + ', $' + (b - k * p) + ' left' }
  if (m.ans !== want) bad(`${tag}: answer ${m.ans}, key ${want} (${m.q})`);
  if (m.ch.length !== 4 || new Set(m.ch).size !== 4 || m.ch.filter(c => c === m.ans).length !== 1) bad(`${tag}: choices ${m.ch}`);
  if (m.ch.some(c => /\?|NaN|undefined/.test(c))) bad(`${tag}: junk choice ${m.ch}`);
  { const val = c => { const f = /^(\d+)\/(\d+)$/.exec(c); return f ? f[1] / f[2] : null }; const v = val(m.ans); if (v !== null && m.ch.some(c => c !== m.ans && val(c) !== null && Math.abs(val(c) - v) < 1e-9)) bad(`${tag}: a wrong choice equals the answer ${m.ch}`) }
  if (!m.hint || !m.std) bad(`${tag}: no hint or standard`);
}
// money parsing
for (const [s, c] of [['7.85', 785], ['$12', 1200], ['0.5', 50], ['.25', 25], ['3.', 300], ['10.10', 1010]]) if (H.parseMoney(s) !== c) bad(`parseMoney(${s}) = ${H.parseMoney(s)}, want ${c}`);
for (const s of ['', '.', '1.234', 'abc', '1..2']) if (H.parseMoney(s) !== null) bad(`parseMoney(${s}) should be null`);
if (!seen.sale || !seen.qty || !seen.odd) bad('coverage: sales ' + seen.sale + ', quantities ' + seen.qty + ', odd payments ' + seen.odd);
console.log(JSON.stringify({ check: 'hustle', orders: n, moments: mom, sales: seen.sale, quantity: seen.qty, oddPay: seen.odd, fails }, null, 1));
process.exit(fails.length ? 1 : 0);
