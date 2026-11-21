const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const c = await b.newContext({ viewport: { width: 832, height: 384 } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(400);
  await p.evaluate(() => { closeModalNow(); S.fac.workshop = 1; S.res.mats = 30; UI.tab = 'base'; render(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('.radio.craft').scrollIntoView());
  await p.screenshot({ path: 'shots/craft1.png' });
  await p.evaluate(() => document.querySelector('[data-a=gcraft][data-g=bat]').click()); await p.waitForTimeout(300);
  console.log(await p.evaluate(() => ({ stash: S.stash, mats: S.res.mats, left: craftsLeft() })), errs);
  await p.evaluate(() => document.querySelector('.radio.craft').scrollIntoView()); await p.screenshot({ path: 'shots/craft2.png' });
  await b.close();
})();
