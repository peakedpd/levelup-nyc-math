// Ms. Okafor's live voice (okafor_voice.js): her lines that change every time (challenge problems, hints, "Yes! 12 is right!")
// are spoken with her own Kokoro voice made in the browser, never the computer's voice, while her fixed lines keep
// their recordings. Default run: a stub engine (no download). REALVOICE=1: loads the real model (about 90 MB from
// Hugging Face) and speaks one changing line, to prove the real library, model and af_heart voice work in Chrome.
module.exports = async ({ pg, f, OUT, res, sleep }) => {
  const A = res.assert = res.assert || []; const ok = (c, m) => { if (!c) A.push(m) };
  const real = !!process.env.REALVOICE;
  ok(await f.evaluate(() => !!window.OKVOICE && !!window.CINEMA), 'live voice module loaded in the 3D world');
  res.clean = await f.evaluate(() => OKVOICE.clean('3 tubs cost $1.25 each. 3/8 + 2/8 = ? Ms. Okafor 🎉'));
  ok(res.clean === '3 tubs cost 1 dollar and 25 cents each. three eighths plus two eighths equals ? Miz Okafor', 'reads money, fractions and signs aloud: ' + res.clean);
  await f.evaluate(r => {
    window.__sys = 0; const _s = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { window.__sys++; return _s(u) };
    if (r) window.OKVOICE_FORCE = true;
    else { window.__gen = []; OKVOICE._engine = { generate: async (s, o) => { __gen.push({ s, o }); const n = 7200, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = .2 * Math.sin(i / 9); return { audio: a, sampling_rate: 24000 } } } }
  }, real);
  // voices on (the cinema toggle) so voice() does not answer "muted"
  await f.evaluate(() => { const b = document.getElementById('cnVoice'); if (b && /off/i.test(b.textContent)) b.click() });
  await f.evaluate(() => { if (typeof QG !== 'undefined' && QG) try { endGame() } catch (_) {} if (AREA !== 'street') leaveRoom(); goRoom('school', 'door') }); await sleep(1500);
  if (real) {
    const t0 = Date.now(); await f.evaluate(() => OKVOICE.warm());
    for (let i = 0; i < 240 && (await f.evaluate(() => OKVOICE.state().st)) === 'loading'; i++) await sleep(1000);
    res.load = await f.evaluate(() => OKVOICE.state()); res.loadS = Math.round((Date.now() - t0) / 1000);
    ok(res.load.st === 'ready', 'her real voice model loaded: ' + JSON.stringify(res.load));
  }
  // a changing line in Ms. Okafor's mouth (what her challenge does: bubble, then speak)
  const line = 'There are 7 bags with 4 apples in each bag. How many apples are there in all?';
  const fire = t => f.evaluate(t => { say('Ms. Okafor', t, TCH.x, 2.5, TCH.z); speak(t) }, t);
  await fire(line);
  let how = '';
  for (let i = 0; i < (real ? 120 : 30); i++) { how = await f.evaluate(() => CINEMA.lastVoice && CINEMA.lastVoice.how); if (how && how !== 'pending') break; await sleep(500) }
  res.live = await f.evaluate(() => ({ lv: CINEMA.lastVoice, st: OKVOICE.state(), sys: __sys, gen: window.__gen ? __gen.length : null }));
  ok(res.live.lv && res.live.lv.key === 'okafor', 'the line is hers: ' + JSON.stringify(res.live.lv));
  ok(how === 'audio', 'she said it in her own voice: ' + how);
  ok(res.live.sys === 0, 'the computer voice was not used: ' + res.live.sys);
  if (!real) {
    ok(res.live.gen >= 2, 'each sentence was made in her voice: ' + res.live.gen);
    ok(await f.evaluate(() => __gen.every(g => g.o.voice === 'af_heart' && Math.abs(g.o.speed - .93 / .97) < 1e-6)), 'her casting: af_heart, speed .93 with pitch .97');
    // the same line again comes from the cache (no new generation)
    const n0 = await f.evaluate(() => __gen.length); await fire(line); await sleep(2500);
    ok(await f.evaluate(n => __gen.length === n, n0), 'a repeated line is not made twice');
    // stopping cuts her off
    await fire('Try again! Count the apples in one bag, then count the bags. Then multiply.'); await sleep(150);
    await f.evaluate(() => OKVOICE.stop()); await sleep(600);
    ok(await f.evaluate(() => CINEMA.lastVoice.how === 'stopped'), 'stopping her voice stops the live line: ' + await f.evaluate(() => CINEMA.lastVoice.how));
    // her fixed lines still play their recordings
    await f.evaluate(() => { const t = 'Good morning! Class is inside. Come on in!'; say('Ms. Okafor', t, TCH.x, 2.5, TCH.z); speak(t) }); await sleep(900);
    res.fixed = await f.evaluate(() => CINEMA.lastVoice);
    ok(res.fixed.key === 'okafor' && /^okafor\//.test(res.fixed.file || ''), 'her recorded greeting still plays its file: ' + JSON.stringify(res.fixed));
  }
  await pg.screenshot({ path: `${OUT}/p19_okvoice.png` });
};
