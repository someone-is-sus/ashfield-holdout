const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const c = await b.newContext({ viewport: { width: 832, height: 384 } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(400);
  const res = await p.evaluate(() => { closeModalNow(); const bad = []; STORY.forEach((C, i) => C.goals.forEach(g => { try { g[1](); if (g[2]) g[2]() } catch (e) { bad.push(i + ':' + g[0] + ':' + e.message) } })); return { bad, n: STORY.map(C => C.goals.length), plots: plots() } });
  await p.evaluate(() => { UI.tab = 'crew'; render(); }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/story_crew.png' });
  await p.evaluate(() => { UI.tab = 'base'; render(); document.querySelectorAll('#sheet .sec h3')[3]?.scrollIntoView(); }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/story_base.png' });
  await p.evaluate(() => { UI.tab = 'home'; render(); }); await p.waitForTimeout(500); await p.screenshot({ path: 'shots/story_home.png' });
  console.log(res, errs); await b.close();
})();
