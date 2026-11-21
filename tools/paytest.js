const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(300); await p.evaluate(() => { if (CUT.on) cutEnd(); closeModalNow(); });
  // finish chapter 1
  await p.evaluate(() => { S.stats.runs = 3; S.stats.searches = 10; S.stats.kills = 15; S.story.built = 1; S.fac.garden = 1; S.res.food = 30; while (alive().length < 4) S.surv.push(genSurvivor()); afterChanges(); });
  await p.waitForTimeout(400); const c1 = await p.evaluate(() => ({ cut: CUT.on, id: CUT.shots && Object.keys(SCENES).find(k => SCENES[k] === CUT.shots) }));
  await p.evaluate(() => { if (CUT.on) cutEnd() }); await p.waitForTimeout(300);
  const m1 = await p.evaluate(() => document.querySelector('#m-title').textContent); await p.evaluate(() => document.querySelector('#m-btns button').click()); await p.waitForTimeout(300);
  const m2 = await p.evaluate(() => document.querySelector('#m-title').textContent); await p.screenshot({ path: 'shots/pay_modal.png' });
  await p.evaluate(() => [...document.querySelectorAll('#m-btns button')].pop().click()); await p.waitForTimeout(300);
  await p.evaluate(() => { UI.tab = 'crew'; render(); }); await p.waitForTimeout(200); await p.screenshot({ path: 'shots/pay_locked.png' });
  const st = await p.evaluate(() => ({ chapter: S.chapter, gated: storyGated(), ticks: storyTick().length }));
  // the Bramwell gate is locked
  await p.evaluate(() => startRun({ mode: 'explore', who: alive().find(canGo), van: true, region: 'valley' })); await p.waitForTimeout(2500);
  const gate = await p.evaluate(() => { const g = RUN.M.gates.find(q => q.r === 'bramwell'); RUN.car.x = g.x; RUN.car.y = g.y + 20; return computeAct().t });
  await p.evaluate(() => { endRun('abandon'); closeModalNow(); }); await p.waitForTimeout(300);
  // buy (test unlock)
  await p.evaluate(() => { paywall(); document.querySelector('#m-btns button').click(); }); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#m-btns button').click()); await p.waitForTimeout(600);
  const after = await p.evaluate(() => ({ full: fullGame(), gated: storyGated(), cut: CUT.on, cutId: CUT.shots && Object.keys(SCENES).find(k => SCENES[k] === CUT.shots), saveKey: !!localStorage.getItem(SAVE_KEY) }));
  await p.evaluate(() => { if (CUT.on) cutEnd() }); await p.waitForTimeout(300); const m3 = await p.evaluate(() => document.querySelector('#m-title').textContent);
  await p.evaluate(() => { closeModalNow(); UI.tab = 'log'; render(); document.querySelector('[data-a=credits]').click() }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/pay_credits.png' });
  console.log({ c1, m1, m2, st, gate, after, m3 }, errs); await b.close();
})();
