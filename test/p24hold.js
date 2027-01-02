// Held things are in the hand (hold3d.js): every carry item, cafeteria fruit, Ms. Okafor's desk items and Market Street litter
// rides on the hero's RightHand bone while standing, walking and turning; goes back to its own size when put down; nothing you can
// pick up is stuck inside another object; shoes stand on the Market Street sidewalk; Theo never ends up on a table.
module.exports = async ({ pg, f, OUT, res, sleep }) => {
  const A = res.assert = res.assert || []; const ok = (c, m) => { if (!c) A.push(m) }; const shot = n => pg.screenshot({ path: `${OUT}/${n}.png` });
  await f.evaluate(() => { CITY.noCine = true; CITY.reset(); const s = CITY.api.st(); s.done = true; s.m = 7; CITY.api.save();
    const old = updateGame; window.__h = null; updateGame = (d, n) => { old(d, n); const c = HOLD.cur(), H = __h; if (!H || !c || c.kind !== 'palm' || performance.now() - c.t0 < 700) return; const p = HOLD.palm(), b = new THREE.Box3().setFromObject(c.m); H.n++; const q = c.m.getWorldPosition(new THREE.Vector3()); H.far = Math.max(H.far, Math.hypot(q.x - p.x, q.z - p.z)); H.gap = Math.max(H.gap, b.min.y - p.y); H.sink = Math.min(H.sink, b.min.y - p.y) } });
  const out = res.hold = {};
  const measure = async name => { await f.evaluate(() => { window.__h = { n: 0, far: 0, gap: -9, sink: 9 }; K.w = true }); const frames = async n => { for (let i = 0; i < 100 && await f.evaluate(() => __h.n) < n; i++) await sleep(100) }; /* count drawn frames, not time: CI machines draw slowly */ await sleep(500); await frames(4); await f.evaluate(() => { K.w = false; P.yaw += 2 }); await sleep(300); await frames(8); const r = await f.evaluate(() => { const r = __h; __h = null; return r }); out[name] = r; ok(r.n >= 8, name + ': is held'); ok(r.far < .22 && r.gap < .06 && r.sink > -.06, name + ' stays in the palm: ' + JSON.stringify(r)) };
  const go = a => f.evaluate(a => { if (AREA !== 'street') leaveRoom(); if (a === 'market') CITY.api.toMarket(); else if (a !== 'street') goRoom(a) }, a);
  for (const [area, name] of [['street', 'snack wrapper'], ['street', 'soda can'], ['apartment', 'toy ball'], ['apartment', 'toy block']]) {
    await go(area); await sleep(900);
    await f.evaluate(([a, n]) => { const c = CARRY.find(c => c.area === a && c.name === n && c.state === 'home'); window.__c = c; c.s1 = c.m.scale.x; P.x = c.R.cx + c.m.position.x; P.z = c.R.cz + c.m.position.z + .7; nearDoor = { type: 'carry', c }; tryDoor() }, [area, name]); await sleep(900);
    await measure(name); if (name === 'snack wrapper') await shot('p24_wrapper');
    await f.evaluate(() => { nearDoor = { type: 'carry' }; tryDoor() }); await sleep(500);
    ok(await f.evaluate(() => __c.state === 'gone' || Math.abs(__c.m.scale.x - __c.s1) < .001), name + ' goes back to its own size when put down');
  }
  await go('cafeteria'); await sleep(900); await f.evaluate(() => { const q = FRUIT[0]; P.x = q.at.x; P.z = q.at.z + q.cz + .9; nearDoor = { type: 'fruit' }; tryDoor() }); await sleep(900); await measure('fruit');
  ok(await f.evaluate(() => TH.fy <= P.fy + .36), 'Theo is not standing on a table'); await f.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'f' })));
  await go('market'); await sleep(1500); ok(await f.evaluate(() => Math.abs(P.fy - .12) < .02), 'shoes stand on the Market Street sidewalk, not in it');
  const lit = n => f.evaluate(n => { const p = CITY.LIFE.PROPS.find(p => p.id === 'litter_' + n); P.x = p.x + .6; P.z = p.z; p.fn() }, n);
  await lit(1); await sleep(900); await measure('market litter'); await lit(0); await sleep(1900);
  ok(await f.evaluate(() => HOLD.cur() && HOLD.cur().kind === 'hang'), 'from the second piece on, litter goes in a bag in your hand'); await shot('p24_bag');
  const stuck = await f.evaluate(() => CARRY.map(c => { const x = c.R.cx + c.home.x, z = c.R.cz + c.home.z; return c.steal ? null : SOL.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.top > .3 && b.y0 < .3) ? c.name + '@' + x + ',' + z : null }).filter(Boolean)); ok(!stuck.length, 'nothing you can pick up is inside another object: ' + stuck);
  await f.evaluate(() => { leaveRoom(); window.__h = null }); await sleep(400);
};
