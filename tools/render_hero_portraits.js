// Pre-renders the 12 player heroes (img/hero_portraits3d/) and the 6 cast members (img/cast_portraits3d/: Theo, Miss Marcia,
// Ms. Okafor, Mr. Sal, Brock, Arcade Worker) from their rigged GLBs (models/characters/*.glb) into transparent webp portraits,
// ONLY=heroes|cast renders just one group; using the same lights/camera as the live character-select preview (charsel3d.js).
// usage: (python3 -m http.server 8777 &) ; URL=http://localhost:8777/index.html node tools/render_hero_portraits.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const URL = process.env.URL || 'http://localhost:8777/index.html'; const OUT_H = path.join(__dirname, '..', 'img', 'hero_portraits3d'), OUT_C = path.join(__dirname, '..', 'img', 'cast_portraits3d'); [OUT_H, OUT_C].forEach(d => fs.mkdirSync(d, { recursive: true }));
const ONLY = process.env.ONLY || '';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await (await b.newContext({ viewport: { width: 800, height: 900 } })).newPage();
  pg.on('pageerror', e => console.log('pageerror', e.message));
  await pg.goto(URL, { waitUntil: 'load' });
  const files = await pg.evaluate(() => CHARSEL3D.files);
  for (let i = 0; i < files.length; i++) {
    if ((ONLY === 'cast' && i < 12) || (ONLY === 'heroes' && i >= 12)) continue;
    const OUT = i < 12 ? OUT_H : OUT_C;
    const u = await pg.evaluate(i => CHARSEL3D.snap(i, 320, 480), i);
    const n = files[i]; const png = path.join(OUT, n + '.png'); fs.writeFileSync(png, Buffer.from(u.split(',')[1], 'base64'));
    execFileSync('python3', ['-c', `from PIL import Image;Image.open(${JSON.stringify(png)}).save(${JSON.stringify(path.join(OUT, n + '.webp'))},'WEBP',quality=88,method=6)`]); fs.unlinkSync(png);
    if (process.env.MASKS && i < 12) { // hoodie mask in the same view (white = hoodie) for recoloring the 2D portraits
      const um = await pg.evaluate(i => CHARSEL3D.snap(i, 320, 480, { mask: true }), i); const mp = path.join(OUT, n + '_m.png'); fs.writeFileSync(mp, Buffer.from(um.split(',')[1], 'base64'));
      execFileSync('python3', ['-c', `from PIL import Image;Image.open(${JSON.stringify(mp)}).convert('L').save(${JSON.stringify(path.join(OUT, n + '_m.webp'))},'WEBP',lossless=True,method=6)`]); fs.unlinkSync(mp) }
    console.log(n);
  }
  await b.close();
})();
