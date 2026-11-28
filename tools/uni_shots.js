// screenshots of every non-arcade, non-classroom area (before/after for the Universe detail pass)
// usage: URL=http://localhost:8791/street3d.html OUT=shots/x PFX=before node tools/uni_shots.js [areaFilter]
const { chromium } = require('playwright'); const fs = require('fs');
const URL = process.env.URL || 'http://localhost:8791/street3d.html', OUT = process.env.OUT || 'shots/live_universe', PFX = process.env.PFX || 'after';
fs.mkdirSync(OUT, { recursive: true }); const sleep = ms => new Promise(r => setTimeout(r, ms));
// [area, room, name, targetX, targetZ (room-relative), approach angle (deg, 0 = from +z), player distance, camera distance, pitch]
const V = (process.env.VIEWS ? JSON.parse(process.env.VIEWS) : [
  ['street', 'street', 'trash', -12, 6.4, 180, 2.1, .6, .5], ['street', 'street', 'trashopen', -12, 6.4, 200, 1.5, .6, .75], ['street', 'street', 'block', -24, 6, 230, 7, .6, .12], ['street', 'street', 'storefront', -35, -9, 0, 2.8, .6, .12],
  ['street', 'street', 'hydrant', 8.5, 4.95, 200, 1.9, .6, .45], ['street', 'street', 'newsstand', 0, 7.65, 180, 3.2, .6, .12], ['street', 'street', 'subway', -30, 7.2, 175, 3, .6, .55], ['street', 'street', 'fruit', 19.5, 7.75, 190, 2.6, .6, .35], ['street', 'street', 'lamp_tree', 6, 8.2, 150, 4.5, .6, -.1], ['street', 'street', 'mailbox', -26, 6.6, 200, 2.2, .6, .3], ['street', 'street', 'school', -55, 9.5, 200, 6.5, .6, .05],
  ['lobby', 'lobby', 'front', 0, -8, 0, 7, 5.5, .25], ['lobby', 'lobby', 'left', -9, 0, 90, 5, 5, .2],
  ['hallway', 'hallway', 'end', 0, -15, 0, 6, 5, .2], ['hallway', 'hallway', 'lockers', 3, 10, 0, 4, 3, .2],
  ['gym', 'gym', 'hoop', 0, -10, 0, 7, 6, .2], ['gym', 'gym', 'bleachers', -11, 1, 90, 6, 5, .25],
  ['cafeteria', 'cafeteria', 'line', 0, -10, 0, 5, 5, .25], ['cafeteria', 'cafeteria', 'tables', 0, 1, 180, 6, 6, .35],
  ['rooftop', 'rooftop', 'garden', 0, 6.8, 180, 4, 6, .35], ['rooftop', 'rooftop', 'telescope', -9, -6, 45, 3, 4, .25], ['rooftop', 'rooftop', 'plants', 6, 6.8, 210, 3, 4, .3],
  ['clothing', 'clothing', 'back', 0, -8, 0, 6, 5, .2], ['clothing', 'clothing', 'racks', -2, -1, 120, 4, 5, .3],
  ['apartment', 'apartment', 'back', 0, -8, 0, 6, 5, .2], ['apartment', 'apartment', 'kitchen', 6, 2.5, 270, 4, 4.5, .3],
]);
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: +(process.env.W || 1100), height: +(process.env.H || 700) } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await pg.goto(URL, { waitUntil: 'load' });
  for (let i = 0; i < 120; i++) { if (await pg.evaluate(() => !document.getElementById('load') && window.__dbg && !!window.__dbg.ACT.hero).catch(() => false)) break; await sleep(500) }
  await sleep(1500); const only = process.argv[2];
  for (const [area, room, nm, tx, tz, ang, pd, cd, pitch] of V) {
    if (only && !only.split(',').includes(area)) continue;
    await pg.evaluate(([room, nm, tx, tz, ang, pd, cd, pitch]) => {
      for (const k in K) K[k] = false;
      if (room === 'street') { if (AREA !== 'street') leaveRoom(); }
      else if (AREA !== room) { if (AREA !== 'street') leaveRoom(); if (room === 'clothing' || room === 'apartment') enterRoom(room); else goRoom(room, null); }
      const R = room === 'street' ? { cx: 0, cz: 0 } : ROOMS[room]; const a = ang * Math.PI / 180, dx = Math.sin(a), dz = Math.cos(a);
      P.x = (R.cx || 0) + tx + dx * pd; P.z = R.cz + tz + dz * pd; P.fy = room === 'street' ? .12 : 0; P.vy = 0; P.yaw = a + Math.PI;
      camYaw = a; camPitch = pitch; camDist = cd; camSnap = true; TH.x = P.x + dz * 1.5; TH.z = P.z - dx * 1.5;
      if (nm === 'trashopen' && U.street) { const c = U.street.cans.find(c => Math.abs(c.x - tx) < .1); if (c && !c.open) c.tap.fn(); }
    }, [room, nm, tx, tz, ang, pd, cd, pitch]);
    await sleep(1600); await pg.evaluate(() => { try { uclose() } catch (_) { } });
    await pg.screenshot({ path: `${OUT}/${area}_${PFX}_${nm}.png` });
  }
  const fps = await pg.evaluate(() => new Promise(r => { let n = 0; const s = performance.now(); (function k() { n++; if (performance.now() - s > 2000) r(n / 2); else requestAnimationFrame(k) })() }));
  const info = await pg.evaluate(() => ({ calls: R.info.render.calls, tris: R.info.render.triangles, geos: R.info.memory.geometries, tex: R.info.memory.textures }));
  console.log(JSON.stringify({ errs: errs.slice(0, 8), fps, info }));
  await b.close();
})();
