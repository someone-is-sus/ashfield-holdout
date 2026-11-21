const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 } })).newPage();
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(300); await p.evaluate(() => { closeModalNow(); UI.tab = 'crew'; render(); document.querySelector('.hstats').closest('.card').scrollIntoView(); });
  await p.waitForTimeout(300); await p.screenshot({ path: '../hero_stats.png' }); await b.close();
})();
