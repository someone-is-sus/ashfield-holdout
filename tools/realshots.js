// Screenshots of the realistic-look sample street: node tools/realshots.js [page] (serve .wt-real on 8792)
const { chromium } = require('playwright-core');
const page = process.argv[2] || 'real.html';
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 }, deviceScaleFactor: 2 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  for (const [q, n] of [['', 'day'], ['?night=1', 'night'], ['?q=light', 'daylight']]) {
    await p.goto(`http://127.0.0.1:8792/sample/${page}${q}`); await p.waitForFunction(() => window.READY, null, { timeout: 120000 }); await p.waitForTimeout(4000);
    await p.screenshot({ path: `shots/real_${n}.png` }); console.log(n, await p.evaluate(() => document.getElementById('fps').textContent));
  }
  console.log(errs.slice(0, 5)); await b.close();
})();
