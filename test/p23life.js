// Touchable map (life3d.js): every prop on Market Street, Uptown, the rooftop and the shop walls can be reached on foot,
// wins the E key from at least one open spot, and does something; batting practice, run the bases, litter + recycling,
// the savings machine, and the 10 Golden Tokens.
module.exports = async ({ pg, f, OUT, res, sleep }) => {
  const A = res.assert = res.assert || []; const ok = (c, m) => { if (!c) A.push(m) }; const shot = n => pg.screenshot({ path: `${OUT}/${n}.png` });
  await f.evaluate(() => { CITY.noCine = true; CITY.reset(); const s = CITY.api.st(); s.done = true; s.m = 7; s.cash = 1000; CITY.api.save() });
  const areas = ['market', 'uptown', 'rooftop', 'shop_deli', 'shop_toys', 'shop_pizza', 'shop_bakery', 'shop_laundromat', 'shop_sneakers'];
  res.life = {};
  const go = a => f.evaluate(a => { if (a === 'market') { if (AREA !== 'market') { if (AREA !== 'street') leaveRoom(); CITY.api.toMarket() } } else if (a === 'uptown') CITY.toUptown(); else if (a === 'street') { if (AREA !== 'street') leaveRoom() } else if (/^shop_/.test(a)) CITY.enterShop(CITY.SHOPDOORS.find(d => 'shop_' + d.kind === a)); else goRoom(a) }, a);
  for (const a of areas) {
    await go(a); await sleep(700);
    const r = await f.evaluate(a => {
      const out = { n: 0, unreachable: [], hidden: [], dead: [], math: 0 };
      const crowd = CITY.api.CROWD.map(c => [c, c.x]); crowd.forEach(([c]) => c.x = 999);
      for (const p of CITY.LIFE.PROPS.filter(p => p.area === a)) {
        out.n++; let open = null, win = false;
        for (let k = 0; k < 90 && !win; k++) { const an = k * 2.4, d = p.r * .95 * Math.sqrt(k / 90), x = p.x + Math.cos(an) * d, z = p.z + Math.sin(an) * d; if (blocked(x, z, a === 'market' ? .12 : 0)) continue; open = [x, z]; P.x = x; P.z = z; TH.x = x + 30; const n = interactions().find(q => Math.hypot(q.x - x, q.z - z) < q.r); if (n && n.life === p.id) { win = true; const l0 = CITY.log.length, u0 = document.body.innerHTML.length; nearDoor = n; try { tryDoor() } catch (e) { out.dead.push(p.id + ': ' + e.message) } if (CITY.ui === 'moment') { out.math++; document.querySelector('#hjob [data-a=x]').click() } if (CITY.ui === 'bat') CITY.LIFE.batEnd(true) } }
        if (!open) out.unreachable.push(p.id); else if (!win) out.hidden.push(p.id + ' ' + (typeof p.label === 'function' ? p.label() : p.label));
      }
      crowd.forEach(([c, x]) => c.x = x); return out }, a);
    res.life[a] = { props: r.n, math: r.math }; ok(!r.unreachable.length, a + ' unreachable: ' + r.unreachable); ok(!r.hidden.length, a + ' never wins E: ' + r.hidden.join(' | ')); ok(!r.dead.length, a + ' errors: ' + r.dead);
  }
  // neighbors
  await go('market'); await sleep(2500); await f.evaluate(() => { P.x = -20; P.z = CITY.MZ + 7.4; camYaw = Math.PI; }); await sleep(700); await shot('p23_market');
  // savings machine moves real Block Bucks
  const sv = await f.evaluate(() => { const s = CITY.api.st(), c0 = s.cash, s0 = s.saved || 0; CITY.LIFE.PROPS.find(p => /savings/.test(typeof p.label === 'function' ? p.label() : p.label)).fn(); if (CITY.ui === 'moment') document.querySelector('#hjob [data-a=x]').click(); return [c0 - s.cash, s.saved - s0] }); ok(sv[0] === 100 && sv[1] === 100, 'savings machine moves $1.00: ' + sv);
  // litter goes to the can
  ok(await f.evaluate(() => { const l = CITY.LIFE; const can = l.PROPS.find(p => typeof p.label === 'function' && /recycl/.test(p.label())); const held = l.hand(); can.fn(); return l.hand() === 0 && l.LIT.every(x => !x.m.visible) }), 'all litter picked up and recycled');
  // batting practice: swing on time 3 times, late never
  await go('uptown'); await sleep(1500); await f.evaluate(() => { CITY.LIFE.batStart() }); await sleep(900); await shot('p23_batting');
  const hits = await f.evaluate(() => new Promise(r => { let done = 0; const iv = setInterval(() => { const b = CITY.LIFE.bt(); if (!b) { clearInterval(iv); const e = CITY.log.filter(x => x.ev === 'batDone').pop(); r({ hits: e && e.hits, q: CITY.lastMoment && CITY.lastMoment.q, ans: CITY.lastMoment && CITY.lastMoment.ans }); return } const e = (performance.now() - b.t) / CITY.LIFE.FLY; if (!b.res && e > .92 && b.n < 3 && b.n >= done) { done = b.n + 1; CITY.LIFE.swing() } }, 10) }));
  res.batting = hits; ok(hits.hits >= 1 && hits.hits <= 3, 'batting: on-time swings hit, no swing is a strike: ' + JSON.stringify(hits)); ok(hits.ans === (5 - hits.hits) + '/5', 'the fraction question uses your real hits');
  await f.evaluate(() => document.querySelector('#hjob [data-a=x]').click());
  // bases
  await f.evaluate(() => CITY.LIFE.PROPS.find(p => p.id === 'uptown_bases').fn()); for (const i of [1, 2, 3, 0]) { await f.evaluate(i => { const b = CITY.LIFE.BASES[i]; P.x = b[0]; P.z = CITY.UP.UZ + b[1] }, i); await sleep(900) }
  ok(await f.evaluate(() => CITY.log.some(e => e.ev === 'homerun')), 'touching the bases in order is a home run'); await f.evaluate(() => { const x = document.querySelector('#hjob [data-a=x]'); if (CITY.ui && x) x.click() });
  // golden tokens: each on open ground, all collectable
  const toks = await f.evaluate(() => CITY.LIFE.TOK.map(k => ({ a: k.a, x: k.x, z: k.z, i: k.i })));
  for (const k of toks) { await go(k.a); await sleep(300); ok(await f.evaluate(k => !blocked(k.x, k.z, k.a === 'street' || k.a === 'market' ? .12 : 0), k), 'token ' + k.i + ' is on open ground in ' + k.a); await f.evaluate(k => { P.x = k.x; P.z = k.z }, k); await sleep(700) }
  ok(await f.evaluate(() => (CITY.api.st().tok || []).length) === 10, 'all 10 Golden Tokens collected: ' + await f.evaluate(() => JSON.stringify(CITY.api.st().tok)));
  await go('street'); await sleep(400);
};
