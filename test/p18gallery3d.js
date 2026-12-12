// Gallery menu: every character is the same rigged 3D model the game uses (12 heroes + Theo, Miss Marcia, Ms. Okafor, Mr. Sal,
// Brock, Arcade Worker). Thumbnails are GLB portraits; tapping one opens a live Three.js view of that GLB (spin, walk, wave).
// Afterwards the character-select preview must still work (the live renderer moves back to its canvas).
// usage: URL=http://localhost:8765/index.html [W=390 H=844 TOUCH=1] [TAG=gallery3d] node test/p18gallery3d.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL = process.env.URL || 'http://localhost:8765/index.html'; const TAG = process.env.TAG || 'gallery3d';
const OUT = process.env.OUT_DIR || path.join(__dirname, '..', 'shots', TAG); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)); const touch = !!process.env.TOUCH;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: +(process.env.W || 1100), height: +(process.env.H || 700) }, hasTouch: touch, isMobile: touch });
  const pg = await ctx.newPage(); const A = []; const ok = (c, m) => { if (!c) { A.push(m); console.log('FAIL', m) } else console.log('ok  ', m) };
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text()) });
  await pg.goto(URL, { waitUntil: 'load', timeout: 120000 }); await pg.evaluate(() => localStorage.clear()); await pg.reload({ waitUntil: 'load' }); await sleep(800);
  const st = () => pg.evaluate(() => JSON.parse(JSON.stringify(CHARSEL3D.state)));
  const loaded = async (i, ms = 90000) => { await pg.waitForFunction(i => CHARSEL3D.state.hero === i && CHARSEL3D.state.loaded, i, { timeout: ms, polling: 250 }).catch(() => {}); return st() };
  const files = await pg.evaluate(() => CHARSEL3D.files);
  ok(files.length === 18, 'viewer knows 18 characters (' + files.length + ')');
  // 1. Gallery from the title screen: 18 3D thumbnails, no flat 2D turnaround buttons
  await pg.click('#s-title [data-act=gallery]'); await sleep(600);
  const th = await pg.$$eval('#g3dGrid button', bs => bs.map(x => ({ k: +x.dataset.k, l: x.dataset.l, src: x.querySelector('img').getAttribute('src') })));
  ok(th.length === 18, 'gallery shows 18 3D characters (' + th.length + ')');
  ok(th.every((t, i) => t.k === i && t.src === (i < 12 ? 'img/hero_portraits3d/' : 'img/cast_portraits3d/') + files[i] + '.webp'), 'every thumbnail is the GLB portrait of its own model');
  ok(th.slice(12).map(t => t.l).join() === 'Theo,Miss Marcia,Ms. Okafor,Mr. Sal,Brock,Arcade Worker', 'cast names: ' + th.slice(12).map(t => t.l).join(', '));
  await pg.evaluate(() => document.querySelectorAll('#g3dGrid img').forEach(i => { i.loading = 'eager' }));
  await pg.waitForFunction(() => [...document.querySelectorAll('#g3dGrid img')].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 30000 }).catch(() => {});
  const bad = await pg.$$eval('#g3dGrid img', is => is.filter(i => !i.naturalWidth).map(i => i.getAttribute('src')));
  ok(bad.length === 0, 'all 18 thumbnails load (' + (bad.join(' ') || 'none missing') + ')');
  ok(!(await pg.$('#modal [data-act=turn360]')), 'no flat 2D turnaround buttons left in the gallery');
  ok(await pg.$eval('#modal details.g2d', d => !d.open), '2D concept art is folded away under "Original 2D art"');
  await pg.screenshot({ path: OUT + '/01_gallery.png' });
  // 2. open each cast member: the live viewer loads the very GLB the game uses
  for (const k of [12, 13, 14, 15, 16, 17]) {
    await pg.click(`#g3dGrid button[data-k="${k}"]`); const s = await loaded(k);
    ok(s.mode === 'live' && s.loaded && s.url === 'models/characters/' + files[k] + '.glb', `${th[k].l} opens live 3D ${s.url} (${s.mode}${s.why ? ' ' + s.why : ''})`);
    if (k === 12) {
      const cv = await pg.$('#g3d'); ok(await cv.isVisible(), '3D viewer canvas visible');
      const a1 = await cv.screenshot(); await sleep(1200); const a2 = await cv.screenshot(); ok(!a1.equals(a2), 'viewer animates');
      await pg.click('#modal [data-act=c3walk]'); await sleep(300); ok((await st()).anim === 'walk', 'Walk button plays the walk clip');
      ok(await pg.$eval('#modal [data-act=c3walk]', e => e.getAttribute('aria-pressed') === 'true'), 'Walk button shows pressed');
      await pg.click('#modal [data-act=c3wave]'); await sleep(300); const an = (await st()).anim; ok(an === 'wave' || an === 'walk', 'Wave button works (' + an + ')');
      await pg.screenshot({ path: OUT + '/02_theo.png' });
    }
    if (k === 16) await pg.screenshot({ path: OUT + '/03_brock.png' });
    await pg.click('#modal [data-act=gallery]'); await sleep(400);
  }
  // a hero too
  await pg.click('#g3dGrid button[data-k="8"]'); let s = await loaded(8); ok(s.loaded && s.url === 'models/characters/hero08.glb' && s.hoodie === -1, 'hero 8 opens live with its own hoodie');
  // 3. close, start a new game: character select still shows the live 3D preview
  await pg.click('#modal [data-act=gallery]'); await sleep(300); await pg.click('#modal [data-act=closem]'); await sleep(300);
  await pg.click('#btnNew'); await sleep(600);
  for (let i = 0; i < 12; i++) { const n = await pg.$('#dlg.open [data-act=dnext]'); if (!n) break; await n.click().catch(() => {}); await sleep(250) }
  s = await loaded(0); ok(s.mode === 'live' && s.loaded && s.url === 'models/characters/hero00.glb', 'character select still live after the gallery (' + s.url + ')');
  const cv = await pg.$('#cPrev3d'); ok(await cv.isVisible(), 'character-select canvas visible');
  const c1 = await cv.screenshot(); await sleep(1200); const c2 = await cv.screenshot(); ok(!c1.equals(c2), 'character-select preview animates');
  await pg.click('#o-hero button[data-hero="4"]'); s = await loaded(4); ok(s.loaded && s.url === 'models/characters/hero04.glb', 'picking hero 4 still swaps the preview');
  await pg.screenshot({ path: OUT + '/04_select_after.png' });
  const e2 = errs.filter(e => !/favicon|net::ERR_|speechSynthesis/.test(e)); ok(e2.length === 0, 'no page errors (' + e2.slice(0, 3).join(' | ') + ')');
  await b.close(); console.log(A.length ? 'FAILED ' + A.length : 'ALL PASS'); process.exit(A.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
