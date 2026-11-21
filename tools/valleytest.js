const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(300); await p.evaluate(() => { closeModalNow(); UI.tab = 'map'; render(); document.querySelector('.map').scrollIntoView(); });
  await p.waitForTimeout(300); await p.screenshot({ path: 'shots/v_map.png' });
  const t0 = Date.now();
  await p.evaluate(() => { UI.loc = 'pharm'; startRun({ mode: 'explore', who: alive()[0], van: true, region: 'valley', dest: 'pharm' }); });
  await p.waitForTimeout(3000); const tl = Date.now() - t0;
  await p.screenshot({ path: 'shots/v_start.png' });
  const info = await p.evaluate(() => ({ region: RUN.region, inVan: RUN.inVan, trees: RUN.M.solids.filter(o => o.k === 'tree').length, zs: RUN.zs.length, gates: RUN.M.gates.map(g => g.r), nav: document.querySelector('#nav').textContent, act: RUN.act && RUN.act.t }));
  // drive to the Ashfield gate
  await p.evaluate(() => { const g = RUN.M.gates.find(q => q.r === 'ashfield'); RUN.car.x = g.x; RUN.car.y = g.y + 20; });
  await p.waitForTimeout(600); await p.screenshot({ path: 'shots/v_gate.png' });
  const act = await p.evaluate(() => RUN.act && RUN.act.t);
  await p.evaluate(() => RUN.act.f()); await p.waitForTimeout(1500);
  const town = await p.evaluate(() => ({ region: RUN.region, inVan: RUN.inVan, nav: document.querySelector('#nav').textContent, gate: !!RUN.M.gate }));
  await p.screenshot({ path: 'shots/v_town.png' });
  await p.evaluate(() => { RUN.car.x = RUN.M.gate.x + 20; RUN.car.y = RUN.M.gate.y; }); await p.waitForTimeout(500);
  const act2 = await p.evaluate(() => RUN.act && RUN.act.t); await p.evaluate(() => RUN.act.f()); await p.waitForTimeout(1500);
  const back = await p.evaluate(() => ({ region: RUN.region, x: Math.round(RUN.car.x / 32), y: Math.round(RUN.car.y / 32) }));
  await p.screenshot({ path: 'shots/v_back.png' });
  await p.evaluate(() => { getOut(); }); await p.waitForTimeout(200);
  await p.evaluate(() => { RUN.P.x = RUN.M.home.x; RUN.P.y = RUN.M.home.y + 20; }); await p.waitForTimeout(400);
  const act3 = await p.evaluate(() => RUN.act && RUN.act.t);
  console.log({ tl, info, act, town, act2, back, act3 }, errs); await b.close();
})();
