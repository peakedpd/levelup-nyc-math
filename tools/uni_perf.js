// draw calls / triangles / fps at fixed street + room viewpoints. usage: URL=... node tools/uni_perf.js
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: +(process.env.W || 390), height: +(process.env.H || 844) } });
  await pg.goto(process.env.URL, { waitUntil: 'load' });
  for (let i = 0; i < 120; i++) { if (await pg.evaluate(() => !document.getElementById('load') && window.__dbg && !!window.__dbg.ACT.hero).catch(() => false)) break; await sleep(500) }
  await sleep(1500); const out = {};
  for (const [nm, room, x, z, yaw] of [['street_w', 'street', -40, 6, -Math.PI / 2], ['street_mid', 'street', 0, -6, Math.PI / 2], ...(process.env.ROOMS || '').split(',').filter(Boolean).map(r => [r, r, 0, 2, 0])]) {
    await pg.evaluate(([room, x, z, yaw]) => { if (room === 'street') { if (AREA !== 'street') leaveRoom(); P.x = x; P.z = z } else { if (AREA !== 'street') leaveRoom(); if (room === 'clothing' || room === 'apartment') enterRoom(room); else goRoom(room); P.x = ROOMS[room].cx + x; P.z = ROOMS[room].cz + z } camYaw = yaw; camPitch = .3; camDist = 7; camSnap = true }, [room, x, z, yaw]);
    await sleep(1200);
    out[nm] = await pg.evaluate(() => new Promise(r => { let n = 0; const s = performance.now(); (function k() { n++; if (performance.now() - s > 2000) r({ fps: n / 2, calls: R.info.render.calls, tris: R.info.render.triangles }); else requestAnimationFrame(k) })() }));
  }
  out.mem = await pg.evaluate(() => ({ geos: R.info.memory.geometries, tex: R.info.memory.textures, programs: R.info.programs.length }));
  console.log(JSON.stringify(out)); await b.close();
})();
