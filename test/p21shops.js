// Market Street shop interiors (shops3d.js): every storefront door leads inside, every room has props you can use,
// math moments answer-checked, the counters sell with Block Bucks, the door leads back out to the same storefront.
module.exports = async ({ pg, f, OUT, res, sleep }) => {
  const A = res.assert = res.assert || [];
  const ok = (c, m) => { if (!c) A.push(m) };
  await f.evaluate(() => { CITY.noCine = true; CITY.toMarket(); });
  await sleep(1500);
  const doors = await f.evaluate(() => CITY.SHOPDOORS.map(d => d.kind));
  for (const k of ['deli', 'toys', 'pizza', 'bakery', 'laundromat', 'sneakers']) ok(doors.includes(k), 'a storefront door leads into ' + k);
  res.shops = {};
  for (const k of ['deli', 'toys', 'pizza', 'bakery', 'laundromat', 'sneakers']) {
    // walk up to the door and press E
    await f.evaluate(k => { const d = CITY.SHOPDOORS.find(x => x.kind === k); P.x = d.x; P.z = d.z; nearDoor = interactions().find(x => x.type === 'city' && /go inside/.test(x.label)); tryDoor() }, k);
    await sleep(900);
    const inside = await f.evaluate(() => ({ AREA, blocked: blocked(P.x, P.z, P.fy) }));
    ok(inside.AREA === 'shop_' + k && !inside.blocked, `entered ${k}: ${JSON.stringify(inside)}`);
    await f.evaluate(k => { const R = CITY.ROOMDEF[k]; CHARS3D.camOv = { x: 6.5, y: 3.6, z: R.cz + 5.3, lx: -1.5, ly: 1, lz: R.cz - 2.5 } }, k);
    await sleep(1500); await pg.screenshot({ path: `${OUT}/p21_${k}.png` });
    await f.evaluate(() => { CHARS3D.camOv = null });
    // use every prop; answer math moments right on the first try
    const props = await f.evaluate(k => CITY.shops.PROPS[k].map(p => p.label), k);
    let asked = 0, shops = 0, xp0 = await pg.evaluate(() => S.xp);
    for (let i = 0; i < props.length; i++) {
      const r = await f.evaluate(([k, i]) => { const R = CITY.ROOMDEF[k], p = CITY.shops.PROPS[k][i]; P.x = p.x; P.z = R.cz + p.z;
        const d = interactions().find(x => x.label === p.label); if (!d) return 'no prompt'; nearDoor = d; tryDoor();
        if (CITY.ui === 'moment') { const m = CITY.lastMoment; const b = [...document.querySelectorAll('#hjob [data-c]')].find(b => b.dataset.c === m.ans); b.click(); const fin = /✔/.test(document.querySelector('#hjob h3').textContent); document.querySelector('#hjob [data-a=x]').click(); return fin ? 'moment' : 'moment-wrong' }
        if (CITY.ui === 'store') { document.querySelector('#hjob [data-a=x]').click(); return 'store' }
        return 'action' }, [k, i]);
      if (r === 'moment') asked++; if (r === 'store') shops++;
      ok(r !== 'no prompt' && r !== 'moment-wrong', `${k} prop "${props[i]}": ${r}`);
      await sleep(150);
    }
    res.shops[k] = { props: props.length, asked, shops };
    ok(props.length >= 4, `${k} has at least 4 interactive things (${props.length})`);
    ok(asked >= 3, `${k} asks at least 3 math questions (${asked})`);
    if (k !== 'laundromat') ok(shops === 1, `${k} sells with Block Bucks`);
    ok((await pg.evaluate(() => S.xp)) > xp0, `${k}: right answers give XP`);
    // back out through the door: you land in front of the same storefront
    await f.evaluate(() => { const d = interactions().find(x => x.type === 'exit2'); P.x = d.x; P.z = d.z; nearDoor = d; tryDoor() });
    await sleep(900);
    const out = await f.evaluate(k => ({ AREA, x: P.x, door: CITY.lastDoor && CITY.lastDoor.x, kind: CITY.lastDoor && CITY.lastDoor.kind, blocked: blocked(P.x, P.z, P.fy) }), k);
    ok(out.AREA === 'market' && Math.abs(out.x - out.door) < .5 && !out.blocked, `left ${k} onto Market Street at its door: ${JSON.stringify(out)}`);
  }
  // wrong answer gets a hint, not XP
  await f.evaluate(() => CITY.enterShop(CITY.SHOPDOORS.find(d => d.kind === 'bakery'))); await sleep(800);
  const w = await f.evaluate(() => { CITY.ask('test_wrong', 'rows', { thing: 'cupcakes' }); const m = CITY.lastMoment; const b = [...document.querySelectorAll('#hjob [data-c]')].find(b => b.dataset.c !== m.ans); b.click(); const h = document.querySelector('#hjob .hint'); const t = h && h.textContent; document.querySelector('#hjob [data-a=x]').click(); return t });
  ok(w && /rows|×/.test(w), 'a wrong answer shows a hint: ' + w);
  await f.evaluate(() => { const d = interactions().find(x => x.type === 'exit2'); nearDoor = d; tryDoor() }); await sleep(600);
  await f.evaluate(() => CITY.toBlock()); await sleep(500);
  // every first-try answer inside the shops reaches the learning record, and the Teacher Hub shows it
  await sleep(500);
  const ev = await pg.evaluate(() => { const lg = (S.learn && S.learn.log || []).filter(e => e.src === 'city'); return { n: lg.length, wrong: lg.filter(e => !e.ok).length, ctx: lg.slice(-1)[0] && lg.slice(-1)[0].ctx } });
  res.cityEvidence = ev;
  ok(ev.n >= 10, 'shop math moments are recorded as city evidence: ' + JSON.stringify(ev));
  ok(ev.wrong >= 1, 'a wrong first try is recorded as a miss');
  const hub = await pg.evaluate(() => { try { CLASSUI.openHub() } catch (e) { } const t = document.getElementById('clCity'); return t ? t.textContent.slice(0, 200) : null });
  res.hubCity = hub;
  ok(hub && /Deli|Toy Town|Bakery/.test(hub), 'Teacher Hub lists city jobs & shop answers: ' + hub);
};
