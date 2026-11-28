// Pre-renders the 12 player heroes from their rigged GLBs (models/characters/heroNN.glb) into transparent webp portraits
// in img/hero_portraits3d/, using the same lights/camera as the live character-select preview (charsel3d.js).
// usage: (python3 -m http.server 8777 &) ; URL=http://localhost:8777/index.html node tools/render_hero_portraits.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const URL = process.env.URL || 'http://localhost:8777/index.html'; const OUT = path.join(__dirname, '..', 'img', 'hero_portraits3d'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await (await b.newContext({ viewport: { width: 800, height: 900 } })).newPage();
  pg.on('pageerror', e => console.log('pageerror', e.message));
  await pg.goto(URL, { waitUntil: 'load' });
  for (let i = 0; i < 12; i++) {
    const u = await pg.evaluate(i => CHARSEL3D.snap(i, 320, 480), i);
    const n = 'hero' + String(i).padStart(2, '0'); const png = path.join(OUT, n + '.png'); fs.writeFileSync(png, Buffer.from(u.split(',')[1], 'base64'));
    execFileSync('python3', ['-c', `from PIL import Image;Image.open(${JSON.stringify(png)}).save(${JSON.stringify(path.join(OUT, n + '.webp'))},'WEBP',quality=88,method=6)`]); fs.unlinkSync(png);
    if (process.env.MASKS) { // hoodie mask in the same view (white = hoodie) for recoloring the 2D portraits
      const um = await pg.evaluate(i => CHARSEL3D.snap(i, 320, 480, { mask: true }), i); const mp = path.join(OUT, n + '_m.png'); fs.writeFileSync(mp, Buffer.from(um.split(',')[1], 'base64'));
      execFileSync('python3', ['-c', `from PIL import Image;Image.open(${JSON.stringify(mp)}).convert('L').save(${JSON.stringify(path.join(OUT, n + '_m.webp'))},'WEBP',lossless=True,method=6)`]); fs.unlinkSync(mp) }
    console.log(n);
  }
  await b.close();
})();
