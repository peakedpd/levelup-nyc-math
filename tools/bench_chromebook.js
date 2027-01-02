// Chromebook stand-in benchmark: CPU throttled (default 6x, like a low-end school Chromebook), 1366x768 screen.
// Reports frames per second, draw calls and triangles in each open-world area.
// Honest limits: this runs software WebGL (SwiftShader) on a cloud machine. It is NOT a real Chromebook test;
// the numbers are for comparing versions of the game against each other. The real-device test is still needed.
// usage: URL=http://localhost:8790/street3d.html CHROME=... THROTTLE=6 node tools/bench_chromebook.js
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const cdp = await pg.context().newCDPSession(pg);
  await pg.goto(process.env.URL || 'http://localhost:8790/street3d.html', { waitUntil: 'load' });
  await sleep(9000);
  const rate = +(process.env.THROTTLE || 6), out = { throttle: rate + 'x CPU', screen: '1366x768', gl: 'SwiftShader (software)', areas: {} };
  const measure = () => pg.evaluate(() => new Promise(r => { let n = 0; const s = performance.now(); (function k() { n++; if (performance.now() - s > 4000) r({ fps: +(n / 4).toFixed(1), calls: R.info.render.calls, tris: R.info.render.triangles }); else requestAnimationFrame(k) })() }));
  const AREAS = [
    ['street', () => { if (AREA !== 'street') leaveRoom(); P.x = 0; P.z = -6 }],
    ['market', () => { CITY.toMarket(); P.x = 0; P.z = CITY.MZ - 6.4 }],
    ['deli_inside', () => { const d = CITY.SHOPDOORS.find(x => x.kind === 'deli'); CITY.enterShop(d) }],
    ['uptown', () => { const s = CITY.api.st(); s.done = true; if (AREA !== 'market') CITY.toMarket(); CITY.toUptown() }]];
  for (const [nm, fn] of AREAS) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await pg.evaluate(`(${fn.toString()})()`).catch(e => out.areas[nm] = { error: String(e).slice(0, 200) });
    await sleep(3500);
    const fast = await measure();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await sleep(1000);
    const slow = await measure();
    out.areas[nm] = { fps_normal: fast.fps, fps_throttled: slow.fps, drawCalls: slow.calls, triangles: slow.tris };
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  out.memory = await pg.evaluate(() => ({ geometries: R.info.memory.geometries, textures: R.info.memory.textures, jsHeapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }));
  console.log(JSON.stringify(out, null, 1)); await b.close();
})();
