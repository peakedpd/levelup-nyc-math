// Chapter 2 "The Big Game" (uptown3d.js): the Market Street gate opens after the Block Party, Uptown ballfield,
// Captain Rivera's story missions (area/perimeter, seats and a ticket budget, a snack-stand shift, elapsed time),
// the big-game finale, and every first-try answer in the Teacher Hub evidence.
module.exports = async ({ pg, f, OUT, res, sleep }) => {
  const A = res.assert = res.assert || [];
  const ok = (c, m) => { if (!c) A.push(m) };
  const shot = n => pg.screenshot({ path: `${OUT}/${n}.png` });
  const C2 = 8;
  await f.evaluate(() => { CITY.noCine = true; CITY.reset(); });
  await sleep(300);
  // locked before the Block Party
  await f.evaluate(() => { CITY.toMarket() }); await sleep(900);
  await f.evaluate(MW => { P.x = MW / 2 - 2.4; P.z = CITY.MZ; }, 98);
  const lockLbl = await f.evaluate(() => { const d = interactions().find(x => x.type === 'city' && /Uptown/.test(x.label)); return d && d.label });
  ok(/🔒/.test(lockLbl || ''), 'the gate is locked before Chapter 1 ends: ' + lockLbl);
  await f.evaluate(() => { nearDoor = interactions().find(x => x.type === 'city' && /Uptown/.test(x.label)); tryDoor() }); await sleep(300);
  ok(await f.evaluate(() => AREA === 'market'), 'locked gate keeps you on Market Street');
  // finish Chapter 1 and walk through the gate
  await f.evaluate(() => { const s = CITY.api.st(); s.done = true; s.m = 7; CITY.api.save() });
  await f.evaluate(() => { nearDoor = interactions().find(x => x.type === 'city' && /gate to Uptown/.test(x.label)); tryDoor() }); await sleep(1200);
  const a1 = await f.evaluate(() => ({ AREA, m: CITY.state().m, title: CITY.api.cur().title }));
  ok(a1.AREA === 'uptown' && a1.m === C2, 'the gate opens onto Uptown and Chapter 2 starts: ' + JSON.stringify(a1));
  await sleep(2500); await shot('p22_uptown');
  // the field is really laid out: things you can bump into are where they should be, and every spot can be reached
  const lay = await f.evaluate(() => { const U = CITY.UP.UZ, b = (x, z) => blocked(x, U + z, 0); return { bleachers: b(-6, -26), booth: b(-27, 10), counter: b(-20, -10.2), fence: b(0, -32), center: b(0, 4), mound: b(10, 4), work: b(CITY.LAYOUT.concession().me.x, CITY.LAYOUT.concession().me.z - U), stuck: CITY.UP.SPOTS.filter(s => b(s.x, s.z)).map(s => s.label()) } });
  res.layout = lay;
  ok(lay.bleachers && lay.booth && lay.counter && lay.fence, 'bleachers, booth, counter and fence are solid: ' + JSON.stringify(lay));
  ok(!lay.center && !lay.mound && !lay.work && !lay.stuck.length, 'open field, the work spot and every Press E spot can be stood on: ' + JSON.stringify(lay));
  const spot = re => f.evaluate(src => { const r = new RegExp(src); const d = interactions().find(x => x.type === 'city' && r.test(x.label)); if (!d) return null; P.x = d.x; P.z = d.z; nearDoor = d; tryDoor(); return d.label }, re);
  const answer = () => f.evaluate(() => { const m = CITY.lastMoment; const b = [...document.querySelectorAll('#hjob [data-c]')].find(b => b.dataset.c === m.ans); b.click(); document.querySelector('#hjob [data-a=x]').click(); return m.q });
  const wrongOnce = () => f.evaluate(() => { const m = CITY.lastMoment; const b = [...document.querySelectorAll('#hjob [data-c]')].find(b => b.dataset.c !== m.ans); b.click(); const h = document.querySelector('#hjob .hint'); return h && h.textContent });
  // 8 -> 9: Captain Rivera
  ok(await spot('Captain Rivera'), 'Captain Rivera is at the gate'); await sleep(300);
  ok(await f.evaluate(() => CITY.state().m) === C2 + 1, 'talking to Coach starts Fix the Field');
  // 9 -> 10: area then perimeter (a wrong first try shows a hint and does not move on)
  await spot('field crew'); await sleep(300);
  const q1 = await f.evaluate(() => CITY.lastMoment && CITY.lastMoment.q);
  ok(/area/.test(q1 || ''), 'the groundskeeper asks for the tarp area: ' + q1);
  const h1 = await wrongOnce(); ok(/length × width/.test(h1 || ''), 'a wrong area answer explains length × width: ' + h1);
  await answer(); await sleep(200);
  const q2 = await f.evaluate(() => CITY.lastMoment.q); ok(/fence/.test(q2), 'then the bullpen perimeter: ' + q2);
  await answer(); await sleep(300);
  ok(await f.evaluate(() => CITY.state().m) === C2 + 2, 'field fixed -> Ticket Booth');
  // 10 -> 11: seats and a budget with a remainder
  await spot('ticket booth'); await sleep(300);
  ok(/rows/.test(await f.evaluate(() => CITY.lastMoment.q)), 'the booth asks rows × seats'); await answer(); await sleep(200);
  const bq = await f.evaluate(() => CITY.lastMoment.q); ok(/How many can you buy/.test(bq), 'then a ticket budget: ' + bq); await answer(); await sleep(300);
  ok(await f.evaluate(() => CITY.state().m) === C2 + 3, 'booth open -> Snack Stand');
  await shot('p22_tickets');
  // 11 -> 12: a full snack-stand shift
  await spot('snack stand'); await sleep(600);
  ok(await f.evaluate(() => HUSTLEUI.state() && HUSTLEUI.state().job === 'concession'), 'the snack stand shift opens');
  await sleep(1800); await shot('p22_snack');
  for (let i = 0; i < 5; i++) {
    await f.evaluate(() => { const o = HUSTLEUI.state().o; (o.total / 100).toFixed(2).split('').forEach(k => HUSTLEUI.key(k)); HUSTLEUI.enterTotal() });
    await f.evaluate(() => { const o = HUSTLEUI.state().o; HUSTLE.fewest(o.change).forEach(d => HUSTLEUI.give(d)); HUSTLEUI.giveChange() });
    ok(await f.evaluate(() => HUSTLEUI.state().step === 'thanks'), 'snack stand customer ' + (i + 1) + ' served');
    await f.evaluate(() => HUSTLEUI.next()); await sleep(80);
  }
  await f.evaluate(() => HUSTLEUI.end()); await sleep(800);
  ok(await f.evaluate(() => CITY.state().m) === C2 + 4, 'snack shift -> Game Time');
  // 12 -> 13: elapsed time on the scoreboard
  await spot('scoreboard'); await sleep(300);
  ok(/minutes long/.test(await f.evaluate(() => CITY.lastMoment.q)), 'the scoreboard asks elapsed time'); await answer(); await sleep(300);
  ok(await f.evaluate(() => CITY.state().m) === C2 + 5, 'schedule posted -> Play Ball');
  // 13 -> 14: the big game
  const x0 = await pg.evaluate(() => S.xp);
  await spot('big game'); await sleep(1200);
  const fin = await f.evaluate(() => ({ m: CITY.state().m, c2: CITY.state().c2, title: CITY.api.cur().title }));
  ok(fin.m === C2 + 6 && fin.c2 === 1 && /complete/.test(fin.title), 'the big game finishes Chapter 2: ' + JSON.stringify(fin));
  await sleep(800); ok(await pg.evaluate(() => S.xp) > x0, 'the finale gives XP');
  await shot('p22_biggame');
  // evidence reaches the learning record
  const ev = await pg.evaluate(() => (S.learn.log || []).filter(e => e.src === 'city' && /Uptown|concession/i.test((e.ctx || '') + (e.cq || ''))).length);
  ok(ev >= 6, 'Chapter 2 answers are recorded for the Teacher Hub: ' + ev);
  res.uptown = { a1, fin, ev };
  // back to Market Street through the west gate
  await f.evaluate(() => { const d = interactions().find(x => x.type === 'exit2'); nearDoor = d; tryDoor() }); await sleep(500);
  ok(await f.evaluate(() => AREA === 'market' && P.x > 40), 'the west gate leads back to the east end of Market Street');
  await f.evaluate(() => CITY.toBlock()); await sleep(400);
};
