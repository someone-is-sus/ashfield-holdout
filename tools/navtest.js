const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  for (const [w, h, tag] of [[832, 384, 'op'], [384, 832, 'opp']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
    await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
    await p.waitForTimeout(400); await p.evaluate(() => { closeModalNow(); UI.tab = 'map'; UI.loc = 'site'; render(); });
    await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('#sheet .card:last-child').scrollIntoView());
    await p.screenshot({ path: `shots/nav_${tag}_1card.png` });
    await p.evaluate(() => document.querySelector('[data-a=goto][data-g=foot]').click());
    await p.waitForTimeout(2500); await p.screenshot({ path: `shots/nav_${tag}_2walk.png` });
    const st = await p.evaluate(() => ({ inVan: RUN.inVan, cap: RUN.cap, dest: RUN.dest, nav: document.querySelector('#nav').textContent }));
    await p.evaluate(() => { const d = navPoint(); RUN.P.x = d.x; RUN.P.y = d.y + d.r - 30; });
    await p.waitForTimeout(800); await p.screenshot({ path: `shots/nav_${tag}_3arrive.png` });
    const st2 = await p.evaluate(() => ({ arrived: RUN.arrived, nav: document.querySelector('#nav').textContent }));
    console.log(tag, st, st2, errs); await c.close();
  }
  await b.close();
})();
