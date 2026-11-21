// Renders the app icon (1024x1024) and a foreground layer for Android adaptive icons, using the game's own drawing code.
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 })).newPage();
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(1000);
  for (const [name, fg] of [['icon', false], ['icon_fg', true]]) {
    await p.evaluate((fg) => {
      cancelAnimationFrame(TLOOP); window.onerror = null; document.body.innerHTML = ''; document.body.style.background = 'transparent'; const cv = document.createElement('canvas'); cv.width = cv.height = 1024; cv.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(cv);
      const c = cv.getContext('2d'), W = 1024, H = 1024, t = 1.3;
      if (!fg) { cSky(c, W, H, 'dusk', t); c.fillStyle = 'rgba(255,217,138,.25)'; c.beginPath(); c.arc(W * .72, H * .3, 150, 0, 6.3); c.fill(); circ(c, W * .72, H * .3, 92, '#ffd98a', 0); cHill(c, W, H, H * .62, '#4f6e5a', 26, .008, 2); cHill(c, W, H, H * .76, '#6f9e58', 16, .012, 3) }
      // the farmhouse and a survivor with a lantern, centred in the safe zone
      cFarm(c, W * .44, H * .7, 3.1, t);
      c.fillStyle = 'rgba(255,220,140,.3)'; c.beginPath(); c.arc(W * .72, H * .72, 90, 0, 6.3); c.fill();
      drawPerson(c, W * .72, H * .78, { skin: '#e0a476', hair: '#4d3020', hs: 1, shirt: '#ef8a3a', pants: '#3d4f7a' }, { face: 2.6, weapon: 'bat', len: 24, bag: 'hiking', s: 5.2 });
    }, fg);
    await p.waitForTimeout(200); await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.remove() });
    await p.locator('canvas').screenshot({ path: `../art/${name}.png`, omitBackground: fg });
  }
  await b.close();
})();
