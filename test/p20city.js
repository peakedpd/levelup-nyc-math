// Open world (city3d.js): Market Street, side jobs with making change, Chapter 1 story, minimap/phone, crosswalk rules.
module.exports = async ({ pg, f, OUT, res, sleep }) => {
  const A = res.assert = res.assert || [];
  const ok = (c, m) => { if (!c) A.push(m) };
  const shot = n => pg.screenshot({ path: `${OUT}/${n}.png` });
  const xp = () => pg.evaluate(() => S.xp);
  await f.evaluate(() => { CITY.noCine = true; CITY.reset(); if (AREA !== 'street') leaveRoom(); });
  await sleep(400);
  ok(await f.evaluate(() => !!document.querySelector('#cityhud canvas') && getComputedStyle(document.querySelector('#cityhud')).display !== 'none'), 'minimap + HUD shown on the street');

  // Mission 1: Theo's news (E next to Theo)
  await f.evaluate(() => { P.x = TH.x + 1; P.z = TH.z; });
  await sleep(500);
  const p1 = await f.evaluate(() => interactions().find(d => d.type === 'city'));
  ok(p1 && /Theo has big news/.test(p1.label), 'Theo offers mission 1: ' + (p1 && p1.label));
  await f.evaluate(() => { nearDoor = interactions().find(d => d.type === 'city'); tryDoor(); });
  await sleep(400);
  ok(await f.evaluate(() => CITY.state().m === 1), 'mission 1 done -> walk to Market Street');

  // Walk off the east end of the block into Market Street (seamless edge)
  await f.evaluate(() => { P.x = 56.8; P.z = 0; P.fy = 0.12; K.d = true; });
  for (let i = 0; i < 20; i++) { if (await f.evaluate(() => AREA === 'market')) break; await sleep(250); }
  await f.evaluate(() => { K.d = false; });
  const arr = await f.evaluate(() => ({ AREA, x: P.x, z: P.z - CITY.MZ, blocked: blocked(P.x, P.z, P.fy), gnd: supportAt(P.x, P.z, P.fy) }));
  res.marketSpawn = arr;
  ok(arr.AREA === 'market', 'walked into Market Street: ' + arr.AREA);
  ok(!arr.blocked && arr.gnd < 1 && Math.abs(arr.z) > 4, 'Market Street spawn is on the sidewalk, not in a wall or the road');
  await sleep(2500); await shot('p20_market');

  // Marcia's beat when you walk up to the deli
  await f.evaluate(() => { P.x = -21; P.z = CITY.MZ - 5; });
  for (let i = 0; i < 20; i++) { if (await f.evaluate(() => CITY.state().m === 2)) break; await sleep(250); }
  ok(await f.evaluate(() => CITY.state().m === 2), 'meeting Ms. Marcia starts Lunch Rush');

  // A full deli shift: first customer gets a wrong total, then right answers
  const x0 = await xp();
  await f.evaluate(() => { nearDoor = interactions().find(d => d.type === 'city' && /deli counter/.test(d.label)); tryDoor(); });
  await sleep(600);
  ok(await f.evaluate(() => !!HUSTLEUI.state() && document.getElementById('hjob').style.display === 'flex'), 'deli shift panel opens');
  await shot('p20_deli_total');
  const serve = async (wrong) => {
    for (let i = 0; i < 5; i++) {
      const o = await f.evaluate(() => HUSTLEUI.state().o);
      if (wrong && i === 0) { await f.evaluate(t => { String(t).split('').forEach(k => HUSTLEUI.key(k)); HUSTLEUI.enterTotal() }, ((o.total + 100) / 100).toFixed(2)); }
      await f.evaluate(t => { t.split('').forEach(k => HUSTLEUI.key(k)); HUSTLEUI.enterTotal() }, (o.total / 100).toFixed(2));
      const st = await f.evaluate(() => HUSTLEUI.state().step); ok(st === 'change', 'right total moves to change, got ' + st);
      if (wrong && i === 0) { await f.evaluate(() => { HUSTLEUI.give(1); HUSTLEUI.giveChange() }); ok(await f.evaluate(() => /enough|too much/.test(HUSTLEUI.state().hint)), 'wrong change gets a hint'); await f.evaluate(() => { HUSTLEUI.state().hand.length = 0 }); await shot('p20_deli_change_hint'); }
      await f.evaluate(() => { const o = HUSTLEUI.state().o; HUSTLE.fewest(o.change).forEach(d => HUSTLEUI.give(d)); HUSTLEUI.giveChange() });
      ok(await f.evaluate(() => HUSTLEUI.state().step === 'thanks'), 'right change accepted');
      await f.evaluate(() => HUSTLEUI.next()); await sleep(80);
    }
  };
  await serve(true);
  ok(await f.evaluate(() => HUSTLEUI.state().step === 'done'), 'shift summary after 5 customers');
  await shot('p20_deli_done');
  await f.evaluate(() => HUSTLEUI.end()); await sleep(1500);
  const st1 = await f.evaluate(() => CITY.state());
  ok(st1.m === 3 && st1.cash > 0 && st1.jobs.deli.shifts === 1, 'deli shift pays Block Bucks and moves the story: ' + JSON.stringify({ m: st1.m, cash: st1.cash }));
  ok((await xp()) > x0, 'side job XP reaches the game');

  // Crosswalk rule: stepping into the road away from the crosswalk costs XP (cars stop for you)
  const x1 = await xp();
  await f.evaluate(() => { let x = 12; for (const t of [12, 25, 35, -30, -38]) if (CITY.api.CARS.every(c => Math.abs(c.x - t) > 8)) { x = t; break } P.x = x; P.z = CITY.MZ - 1.5; P.onG = true; });
  await sleep(1200);
  ok((await xp()) < x1, 'jaywalking costs XP');
  ok(await f.evaluate(() => CITY.api.CARS.every(c => Math.abs(c.x - P.x) > 2.2 || Math.abs(c.z - (P.z - CITY.MZ)) > 1.2)), 'no car drives through the player');
  await f.evaluate(() => { P.x = -20; P.z = CITY.MZ - 5.5; });

  // Food cart + Toy Town (levels 1 here, the deli is now level 2)
  for (const job of ['cart', 'toys']) {
    await f.evaluate(j => HUSTLEUI.start(j), job); await sleep(300);
    await serve(false); await f.evaluate(() => HUSTLEUI.end()); await sleep(400);
  }
  ok(await f.evaluate(() => CITY.state().m === 5), 'cart + Toy Town move the story to Sal\'s Big Sale');
  ok(await f.evaluate(() => HUSTLEUI.levelOf('deli') === 2), 'the deli is level 2 after one shift');

  // Touching a register that isn't yours
  const x2 = await xp();
  await f.evaluate(() => { const d = interactions().find(x => x.type === 'city' && /open the register/.test(x.label)); d.fn() });
  await sleep(300);
  ok((await xp()) < x2, 'opening someone else\'s register costs XP');

  // Back to the block, Mr. Sal's register with sale prices
  await f.evaluate(() => { P.x = -48.2; P.z = CITY.MZ - 6; });
  for (let i = 0; i < 12; i++) { if (await f.evaluate(() => AREA === 'street')) break; await sleep(250); }
  ok(await f.evaluate(() => AREA === 'street' && P.x > 50), 'walking west off Market Street goes back to the block');
  await f.evaluate(() => enterRoom('clothing')); await sleep(900);
  const sal = await f.evaluate(() => interactions().find(d => d.type === 'city'));
  ok(sal && /Mr. Sal/.test(sal.label), 'Mr. Sal\'s register job is offered in the clothing store');
  await f.evaluate(() => HUSTLEUI.start('clothes')); await sleep(500);
  ok(await f.evaluate(() => HUSTLEUI.state().lv >= 3 && HUSTLEUI.state().o.lines.some(l => /Sale/.test(l.t)) || HUSTLEUI.state().lv >= 3), 'Mr. Sal\'s shift starts at the sale levels');
  await shot('p20_sal');
  await serve(false); await f.evaluate(() => HUSTLEUI.end()); await sleep(400);
  ok(await f.evaluate(() => CITY.state().m === 6), 'all four jobs done -> Count the Jar');

  // Count the Jar + Block Party
  await f.evaluate(() => { leaveRoom(); CITY.toMarket(); }); await sleep(800);
  const jar = await f.evaluate(() => CITY.jar());
  res.jar = jar;
  ok(jar.qs[0].a === jar.amts.reduce((a, b) => a + b, 0), 'jar question 1 is the real sum of the four jobs');
  await f.evaluate(() => CITY.openJar()); await sleep(300);
  for (const q of jar.qs) await f.evaluate(a => { (a / 100).toFixed(2).split('').forEach(k => document.querySelector(`#hjob [data-k="${k}"]`).click()); document.querySelector('#hjob [data-a=ok]').click() }, q.a);
  await sleep(500);
  const fin = await f.evaluate(() => CITY.state());
  if (jar.tot >= jar.need) ok(fin.done && fin.m === 7, 'Block Party finale: Chapter 1 complete');
  else ok(!fin.done && fin.m === 6, 'not enough money yet: keep working');
  await f.evaluate(() => { P.x = 35; P.z = CITY.MZ + 10.5; P.yaw = 0; camYaw = Math.PI; camPitch = .25; camDist = 9; }); await sleep(2500); await shot('p20_party');

  // Spend Block Bucks: you are the customer and check your own total and change
  const cash0 = await f.evaluate(() => CITY.state().cash);
  await f.evaluate(() => { CITY.state().cash = Math.max(CITY.state().cash, 1000); CITY.openStore('bakery') }); await sleep(300);
  await f.evaluate(() => { document.querySelector('#hjob [data-i="0"]').click(); document.querySelector('#hjob [data-i="1"]').click(); document.querySelector('#hjob [data-a=pay]').click() });
  const typeIt = a => f.evaluate(v => { v.split('').forEach(k => document.querySelector(`#hjob [data-n="${k}"]`).click()); document.querySelector('#hjob [data-a=ok]').click() }, a);
  await typeIt('2.80'); await typeIt('2.20'); await sleep(300);
  const bought = await f.evaluate(() => ({ bag: CITY.state().bag, cash: CITY.state().cash, open: !!CITY.ui }));
  ok(bought.bag && bought.bag.Cupcake === 1 && bought.bag.Cookie === 1 && !bought.open, 'bakery purchase: total $2.80, change $2.20 from $5: ' + JSON.stringify(bought));
  // Phone
  await f.evaluate(() => document.querySelector('#cityhud .ph').click()); await sleep(300);
  ok(await f.evaluate(() => document.getElementById('cityphone').style.display === 'block' && /Block Party/.test(document.getElementById('cityphone').textContent)), 'phone shows the chapter and jobs');
  await shot('p20_phone');
  await f.evaluate(() => document.querySelector('#cityphone [data-a=x]').click());
  res.city = await f.evaluate(() => ({ state: CITY.state(), log: CITY.log.length }));
  await f.evaluate(() => { CITY.toBlock(); });
};
