// Ms. Okafor's video lessons in the school + a lesson button on every kind of problem.
// Classroom: the 3D Lesson TV is on the back wall, E in front of it opens the lesson list, picking one plays it ON the 3D
// screen (video texture, camera frames the TV, controls bar), walking stops it. Problems: the 🎬 Lesson button shows on
// an arcade cabinet, a math moment and a My Path question, opens the right lesson above the problem, and ✕ comes back.
module.exports = async ({ pg, f, OUT, res, sleep }) => {
  const A = res.assert = res.assert || []; const ok = (c, m) => { if (!c) A.push(m) };
  const shot = n => pg.screenshot({ path: `${OUT}/${n}.png` });
  const touch = await pg.evaluate(() => matchMedia('(pointer:coarse)').matches);
  const until = async (fr, fn, arg, ms = 10000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fr.evaluate(fn, arg).catch(() => false)) return true; await sleep(200) } return false };
  const click = async (fr, sel) => { const el = await fr.$(sel); if (!el) return false; if (touch) await el.tap(); else await el.click(); return true };
  ok(await f.evaluate(() => !!window.LULESSON && !!window.LUPLAYER && !!window.LUTV), 'lesson list, player and classroom TV loaded in the 3D world');
  res.lessons = await f.evaluate(() => LULESSON.count);
  ok(res.lessons >= 15, 'at least 15 lessons: ' + res.lessons);
  // ---- 1. the classroom TV ----
  await f.evaluate(() => { if (QG) try { endGame() } catch (_) {} if (AREA !== 'street') leaveRoom(); goRoom('school', 'door') }); await sleep(2500);
  ok(await f.evaluate(() => AREA === 'school'), 'entered the classroom');
  const tap = await f.evaluate(() => LUTV.state().tap);
  await f.evaluate(t => { P.x = t.x; P.z = t.z + .2; P.yaw = Math.PI; camYaw = 0; camPitch = .3; camDist = 5; camSnap = true }, tap); await sleep(1200);
  const near = await f.evaluate(() => { const t = nearTap(); return t ? t.label : '' });
  ok(/video lessons/.test(near), 'standing at the TV offers the lessons: ' + near);
  await shot('p18_tv_idle');
  if (touch) await f.tap('#tE').catch(() => f.evaluate(() => document.getElementById('tE').click())); else { await pg.$('#street3d').then(e => e.focus()); await pg.keyboard.press('e') }
  ok(await until(f, () => LUPLAYER.isOpen() && document.querySelectorAll('#luPlayer [data-n]').length >= 15, null, 5000), 'E opens the list of all lessons');
  await shot('p18_tv_list');
  await click(f, '#luPlayer [data-n="3"]'); await sleep(400);
  ok(await f.evaluate(() => !LUPLAYER.isOpen() && LUTV.state().on && LUTV.state().n === 3), 'picking a lesson plays it on the classroom TV');
  ok(await f.evaluate(() => document.getElementById('lutvBar').style.display === 'flex'), 'TV controls show');
  const moved = await until(f, () => LUTV.state().t > 1.5, null, 15000);
  res.tvTime = await f.evaluate(() => LUTV.state());
  ok(moved, 'the lesson video plays on the TV (time advances): ' + JSON.stringify(res.tvTime));
  await sleep(2500); await shot('p18_tv_playing');
  const p0 = await f.evaluate(() => ({ x: P.x, z: P.z }));
  if (!touch) { await pg.keyboard.down('w'); await sleep(200); await pg.keyboard.up('w') } else await f.evaluate(() => LUTV.stop());
  await sleep(300);
  ok(await f.evaluate(() => !LUTV.state().on && document.getElementById('lutvBar').style.display === 'none'), 'walking (or ✕) stops the TV');
  // ---- 2. 🎬 on an arcade cabinet ----
  await f.evaluate(() => { leaveRoom(); enterRoom('arcade') }); await sleep(800);
  for (let i = 0; i < 40 && !(await f.evaluate(() => !!window.CABQ && !!window.CABG)); i++) await sleep(250);
  await f.evaluate(() => CABG.open('hoop')); await sleep(400);
  const cb = await f.evaluate(() => { const b = document.querySelector('#cabui [data-lesson]'); return b ? +b.dataset.lesson : 0 });
  ok(cb === 11, 'Hoop Shot (measurement) offers the measurement lesson: ' + cb);
  await click(f, '#cabui [data-lesson]'); await sleep(500);
  ok(await f.evaluate(() => LUPLAYER.isOpen() && LUPLAYER.n === 11 && CABG.st.open), 'lesson opens above the cabinet game');
  await shot('p18_cab_lesson');
  await click(f, '#luPlayer [data-p=x]'); await sleep(300);
  ok(await f.evaluate(() => !LUPLAYER.isOpen() && CABG.st.open && CABG.st.phase === 'ask'), '✕ goes back to the same question');
  await f.evaluate(() => { try { CABG.close() } catch (_) { document.querySelector('#cabui [data-x]').click() } }); await sleep(200);
  // ---- 3. 🎬 on a math moment ----
  await f.evaluate(() => { uclose(); uquiz('clock', 'p18', '🕒') }); await sleep(200);
  ok(await f.evaluate(() => { const b = document.querySelector('#uquiz [data-lesson]'); return b && +b.dataset.lesson === 13 }), 'clock math moment offers the time lesson');
  await f.evaluate(() => uclose());
  // ---- 4. 🎬 on a My Path question (index page) ----
    res.mypath = await pg.evaluate(() => { try { const box = document.createElement('div'); document.body.appendChild(box); const it = LEARN.item('fractions', 2, LEARN.rng(7)); LUI._.runItem(box, it, { done() {} }); const b = box.querySelector('[data-lesson]'); const n = b ? +b.dataset.lesson : 0; box.remove(); return n } catch (e) { return 'ERR ' + e.message } });
  ok(res.mypath === 9, 'My Path fraction question offers the fractions lesson: ' + res.mypath);
};
