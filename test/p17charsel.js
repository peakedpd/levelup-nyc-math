// Character select: the picker shows the 12 rigged 3D heroes (pre-rendered GLB portraits as thumbnails + a live Three.js preview of the
// selected GLB), and the hero you pick is the very same model that spawns in the 3D world.
// usage: URL=http://localhost:8765/index.html [W=390 H=844 TOUCH=1] [TAG=charsel] node test/p17charsel.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL = process.env.URL || 'http://localhost:8765/index.html'; const TAG = process.env.TAG || 'charsel';
const OUT = process.env.OUT_DIR || path.join(__dirname, '..', 'shots', TAG); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)); const touch = !!process.env.TOUCH;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: +(process.env.W || 1100), height: +(process.env.H || 700) }, hasTouch: touch, isMobile: touch });
  const pg = await ctx.newPage(); const A = []; const ok = (c, m) => { if (!c) { A.push(m); console.log('FAIL', m) } else console.log('ok  ', m) };
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text()) });
  const glbReq = new Set(); pg.on('request', r => { if (/models\/characters\/hero\d\d\.glb/.test(r.url())) glbReq.add(r.url().split('/').pop()) });
  await pg.goto(URL, { waitUntil: 'load', timeout: 120000 }); await pg.evaluate(() => localStorage.clear()); await pg.reload({ waitUntil: 'load' }); await sleep(800);
  await pg.click('#btnNew'); await sleep(600);
  for (let i = 0; i < 12; i++) { const n = await pg.$('#dlg.open [data-act=dnext]'); if (!n) break; await n.click().catch(() => {}); await sleep(250) }
  const hn = i => 'hero' + String(i).padStart(2, '0');
  const st = () => pg.evaluate(() => JSON.parse(JSON.stringify(CHARSEL3D.state)));
  const loaded = async (i, ms = 90000) => { await pg.waitForFunction(i => CHARSEL3D.state.hero === i && CHARSEL3D.state.loaded, i, { timeout: ms, polling: 250 }).catch(() => {}); return st() };
  // 1. thumbnails: 12 buttons, each a pre-rendered portrait of its own GLB hero
  const th = await pg.$$eval('#o-hero button', bs => bs.map(x => { const im = x.querySelector('img'); return { src: im && im.getAttribute('src'), w: im && im.naturalWidth } }));
  ok(th.length === 12, 'picker has 12 hero buttons (' + th.length + ')');
  await pg.waitForFunction(() => [...document.querySelectorAll('#o-hero img')].every(i => i.complete), null, { timeout: 30000 }).catch(() => {});
  const th2 = await pg.$$eval('#o-hero button', bs => bs.map(x => { const im = x.querySelector('img'); return { src: im.getAttribute('data-src'), w: im.naturalWidth } }));
  th2.forEach((t, i) => ok(t.src === `img/hero_portraits3d/${hn(i)}.webp` && t.w > 0, `thumb ${i} is the 3D portrait ${hn(i)} (w=${t.w})`));
  ok(!(await pg.$('#o-hero img[src*="characters_3d"]')), 'no old 2D art in the picker');
  // 1b. no backdrop row any more; hoodie color swatches instead
  ok(!(await pg.$('#o-bg')) && !/backdrop/i.test(await pg.$eval('#s-create', e => e.innerText)), 'no backdrop color row');
  const sw = await pg.$$eval('#o-hood button', bs => bs.map(x => ({ c: +x.dataset.hood, l: x.getAttribute('aria-label') })));
  ok(sw.length === 11 && sw[0].c === -1 && sw.filter(x => x.c >= 0).length === 10, 'hoodie row has Original + 10 color swatches (' + sw.length + ')');
  ok(await pg.$eval('#s-create', e => /Hoodie color/.test(e.innerText)), 'Hoodie color row is labelled');
  // 2. live preview loads the GLB of the selected hero
  let s = await loaded(0); ok(s.mode === 'live' && s.loaded && s.url === 'models/characters/hero00.glb', 'preview loaded hero00.glb live (' + JSON.stringify({ m: s.mode, u: s.url, l: s.loaded, why: s.why }) + ')');
  const cvEl = await pg.$('#cPrev3d'); ok(await cvEl.isVisible(), '3D preview canvas visible');
  await pg.screenshot({ path: OUT + '/01_select_default.png' });
  const a1 = await cvEl.screenshot(); await sleep(1500); const a2 = await cvEl.screenshot(); ok(!a1.equals(a2), 'preview is animating (turntable/idle)');
  const y1 = (await st()).yaw; await sleep(800); const y2 = (await st()).yaw; ok(y2 > y1, `turntable rotates (yaw ${y1.toFixed(2)} -> ${y2.toFixed(2)})`);
  // drag to spin turns the auto-spin off and rotates
  const bx = await cvEl.boundingBox(); const cx = bx.x + bx.width / 2, cy = bx.y + bx.height / 2; const yb = (await st()).yaw;
  if (touch) { const cdp = await ctx.newCDPSession(pg); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy }] }); for (let k = 1; k <= 8; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx + k * 14, y: cy }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
  else { await pg.mouse.move(cx, cy); await pg.mouse.down(); for (let k = 1; k <= 8; k++) await pg.mouse.move(cx + k * 14, cy); await pg.mouse.up() }
  await sleep(300); s = await st(); ok(s.spin === false && Math.abs(s.yaw - yb) > .5, `drag spins the model and stops auto-turn (yaw ${yb.toFixed(2)} -> ${s.yaw.toFixed(2)})`);
  // hoodie recolor: only hoodie pixels change in the live 3D preview, never face / jeans / shoes
  await pg.evaluate(() => { CHARSEL3D.useSpin(false); CHARSEL3D.setYaw(0); CHARSEL3D.freeze(true) }); await sleep(600);
  const shotA = (await cvEl.screenshot()).toString('base64');
  await pg.click('#o-hood button[data-hood="5"]'); await pg.waitForFunction(() => CHARSEL3D.state.hoodie === 5, null, { timeout: 20000 }).catch(() => {});
  await pg.evaluate(() => { CHARSEL3D.useSpin(false); CHARSEL3D.setYaw(0) }); await sleep(900);
  const shotB = (await cvEl.screenshot()).toString('base64'); await pg.screenshot({ path: OUT + '/01b_hoodie_blue.png' }); await pg.$eval('#o-hood', e => e.scrollIntoView({ block: 'center' })); await sleep(300); await pg.screenshot({ path: OUT + '/01c_hoodie_row.png' }); await pg.evaluate(() => scrollTo(0, 0)); await sleep(200);
  const regions = { hoodie: [.30, .40, .38, .46], hoodieSleeve: [.27, .44, .31, .50], face: [.45, .21, .49, .24], jeans: [.38, .66, .44, .72], shoes: [.35, .89, .43, .93] };
  const diff = async (a, b) => pg.evaluate(async ([a, b, R]) => { const dec = async s => { const bl = await (await fetch('data:image/png;base64,' + s)).blob(); const bm = await createImageBitmap(bl); const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const g = c.getContext('2d'); g.drawImage(bm, 0, 0); return { g, w: bm.width, h: bm.height } };
    const A = await dec(a), B = await dec(b), out = {}; for (const k in R) { const [x0, y0, x1, y1] = R[k]; const x = Math.round(x0 * A.w), y = Math.round(y0 * A.h), w = Math.max(1, Math.round((x1 - x0) * A.w)), h = Math.max(1, Math.round((y1 - y0) * A.h)); const da = A.g.getImageData(x, y, w, h).data, db = B.g.getImageData(x, y, w, h).data; let s = 0, n = 0, mb = [0, 0, 0]; for (let p = 0; p < da.length; p += 4) { s += Math.abs(da[p] - db[p]) + Math.abs(da[p + 1] - db[p + 1]) + Math.abs(da[p + 2] - db[p + 2]); n++; for (let q = 0; q < 3; q++) mb[q] += db[p + q] } out[k] = { d: +(s / n / 3).toFixed(1), rgb: mb.map(v => Math.round(v / n)) } } return out }, [a, b, regions]);
  let dd = await diff(shotA, shotB); console.log('     diffs', JSON.stringify(dd));
  ok(dd.hoodie.d > 35 && dd.hoodie.rgb[2] > dd.hoodie.rgb[0] + 20, 'picking Blue recolors the hoodie in the preview (change ' + dd.hoodie.d + ', rgb ' + dd.hoodie.rgb + ')');
  ok(dd.hoodieSleeve.d > 25, 'sleeve recolors too (' + dd.hoodieSleeve.d + ')');
  ok(dd.face.d < 6 && dd.jeans.d < 6 && dd.shoes.d < 6, `face (${dd.face.d}) / jeans (${dd.jeans.d}) / shoes (${dd.shoes.d}) unchanged`);
  ok(await pg.$eval('#o-hood button[data-hood="5"]', e => e.getAttribute('aria-pressed') === 'true'), 'Blue swatch marked selected');
  ok(await pg.$eval('#o-hero button[data-hero="3"] img', e => /^data:/.test(e.src)), 'picker thumbnails reflect the chosen hoodie color');
  await pg.click('#o-hood button[data-hood="-1"]'); await pg.waitForFunction(() => CHARSEL3D.state.hoodie === -1, null, { timeout: 20000 }).catch(() => {});
  await pg.evaluate(() => { CHARSEL3D.useSpin(false); CHARSEL3D.setYaw(0) }); await sleep(700); const shotC = (await cvEl.screenshot()).toString('base64'); dd = await diff(shotA, shotC);
  ok(dd.hoodie.d < 6, 'Original restores the original hoodie (' + dd.hoodie.d + ')');
  await pg.evaluate(() => { CHARSEL3D.freeze(false); CHARSEL3D.useSpin(!(window.__rm && __rm())) });
  // walk + wave buttons drive the rigged clips
  await pg.click('[data-act=c3walk]'); await sleep(500); s = await st(); ok(s.anim === 'walk', 'Walk button plays the walk clip');
  await pg.click('[data-act=c3walk]'); await pg.click('[data-act=c3wave]'); await sleep(400); s = await st(); ok(s.anim === 'wave', 'Wave button plays the wave clip');
  // 3. selecting each thumbnail loads that hero's own GLB
  for (let i = 0; i < 12; i++) {
    if (touch) await pg.tap(`#o-hero button[data-hero="${i}"]`); else await pg.click(`#o-hero button[data-hero="${i}"]`);
    s = await loaded(i); ok(s.hero === i && s.loaded && s.url === `models/characters/${hn(i)}.glb`, `select ${i}: preview shows ${hn(i)}.glb`);
    ok(await pg.$eval(`#o-hero button[data-hero="${i}"]`, e => e.getAttribute('aria-pressed') === 'true'), `thumb ${i} marked selected`);
    if (i === 3 || i === 7) await pg.screenshot({ path: `${OUT}/0${i === 3 ? 2 : 3}_select_${hn(i)}.png` });
  }
  ok(glbReq.size >= 12, 'every hero GLB was requested by the picker (' + glbReq.size + ')');
  // 4. the picked hero is the one that spawns in the world
  const PICK = 7, HC = 2; await pg.click(`#o-hero button[data-hero="${PICK}"]`); await loaded(PICK); await pg.click(`#o-hood button[data-hood="${HC}"]`); await pg.waitForFunction(c => CHARSEL3D.state.hoodie === c, HC, { timeout: 20000 }).catch(() => {});
  await pg.screenshot({ path: OUT + '/04_select_final.png' });
  await pg.fill('#nm', 'Nova7'); await pg.click('[data-act=startcreate]'); await sleep(1500);
  for (let i = 0; i < 12; i++) { const n = await pg.$('#dlg.open [data-act=dnext]'); if (!n) break; await n.click().catch(() => {}); await sleep(250) }
  ok(await pg.evaluate(() => S.avatar.hero) === PICK, 'saved avatar hero index = ' + PICK);
  ok(await pg.evaluate(() => S.avatar.hoodie) === HC && await pg.evaluate(() => S.avatar.bg === undefined), 'saved avatar hoodie color = ' + HC + ', no backdrop setting');
  const t2 = await pg.evaluate(async HC => { const cv = heroImgTinted(S.avatar.hero) || await new Promise(r => { let n = 0; const k = setInterval(() => { const c = heroImgTinted(S.avatar.hero); if (c || ++n > 50) { clearInterval(k); r(c) } }, 100) }); if (!cv) return null; const g = cv.getContext('2d'), d = g.getImageData(Math.round(.38 * cv.width), Math.round(.40 * cv.height), 1, 1).data; return [d[0], d[1], d[2]] }, HC);
  ok(t2 && t2[0] > 200 && t2[2] < 120, '2D portrait (HUD/profile) uses the yellow hoodie ' + JSON.stringify(t2));
  let f = null; for (let i = 0; i < 120 && !f; i++) { f = pg.frame({ url: /street3d\.html/ }); await sleep(250) }
  ok(!!f, '3D world frame present');
  if (f) {
    await f.waitForFunction(p => window.CHARS3D && CHARS3D.idx === p && window.ACT && ACT.hero && ACT.hero.clips, PICK, { timeout: 120000, polling: 500 }).catch(() => {});
    const w = await f.evaluate(async p => { const k = CHARS3D.FILES[p]; const m = await CHARS3D.heroes[k]; return { idx: CHARS3D.idx, file: k, same: m === ACT.hero, url: CHAR3D(k), clips: ACT.hero && ACT.hero.clips ? Object.keys(ACT.hero.clips) : [], vis: ACT.hero && ACT.hero.g.visible } }, PICK).catch(e => ({ err: String(e) }));
    ok(w.idx === PICK && w.same && w.url === `models/characters/${hn(PICK)}.glb` && w.clips.includes('idle') && w.vis, 'world spawned ' + JSON.stringify(w));
    ok(w.url === (await pg.evaluate(() => CHARSEL3D.urls[S.avatar.hero])), 'world GLB URL === picker GLB URL');
    await f.waitForFunction(c => CHARS3D.hoodie === c && ACT.hero.g.userData.hood && ACT.hero.g.userData.hood.color === c && ACT.hero.g.userData.hood.loaded, HC, { timeout: 60000, polling: 300 }).catch(() => {});
    const hw = await f.evaluate(() => { const h = ACT.hero.g.userData.hood; return h ? { color: h.color, on: h.U.uHoodOn.value, loaded: h.loaded, hex: '#' + h.U.uHoodColor.value.getHexString(), w: CHARS3D.hoodie } : null });
    ok(hw && hw.color === HC && hw.on === 1 && hw.loaded && hw.w === HC, 'world model wears the chosen hoodie ' + JSON.stringify(hw));
    await sleep(1500); await pg.screenshot({ path: OUT + '/05a_after_create.png' }); await pg.evaluate(() => { try { closeModal() } catch (_) {} }); for (let i = 0; i < 6; i++) { const n = await pg.$('#dlg.open [data-act=dnext]'); if (!n) break; await n.click().catch(() => {}); await sleep(250) } await sleep(1800); await pg.screenshot({ path: OUT + '/05_in_world.png' });
  }
  await pg.reload({ waitUntil: 'load' }); await sleep(1500); ok(await pg.evaluate(() => S.avatar.hoodie) === HC && await pg.evaluate(() => S.avatar.hero) === PICK, 'hoodie color + hero persist after reload');
  const bad = errs.filter(e => !/ERR_ABORTED/.test(e)); ok(bad.length === 0, 'no page errors ' + JSON.stringify(bad.slice(0, 3)));
  // 5. no-WebGL fallback still shows the same hero as a portrait
  await b.close(); fs.writeFileSync(OUT + '/result.json', JSON.stringify({ A }, null, 1));
  console.log(A.length ? 'FAILED ' + A.length : 'ALL PASSED'); process.exit(A.length ? 1 : 0);
})();
