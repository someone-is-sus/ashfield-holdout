const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const c = await b.newContext({ viewport: { width: 832, height: 384 } });
  const p = await c.newPage(); const ext = [];
  await p.route('**/*', r => { const u = r.request().url(); if (!u.startsWith('http://127.0.0.1')) { ext.push(u); return r.abort(); } r.continue(); });
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(1500);
  console.log('external:', ext, 'fredoka:', await p.evaluate(() => document.fonts.check('700 20px Fredoka')));
  await p.screenshot({ path: 'shots/offline_title.png' }); await b.close();
})();
