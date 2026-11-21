const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { closeModalNow(); alive()[0].traits = []; startRun({ mode: 'explore', who: alive()[0], van: false, region: 'valley' }); });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const o = []; RUN.P.moving = true; for (let t = 0; t <= 600; t += 1) { fatTick(1); if (t % 120 === 0) o.push([t, Math.round(RUN.P.fat), fatSpd().toFixed(2), Math.round(fatStCap())]) } return o });
  await p.waitForTimeout(500); await p.screenshot({ path: 'shots/fat_hud.png' });
  const after = await p.evaluate(() => { endRun('home'); closeModalNow(); const s = alive()[0]; const a = s.fat; endDay(); closeModalNow(); return { afterRun: a, nextDay: s.fat, canGo: canGo(s) } });
  await p.evaluate(() => { UI.tab = 'crew'; render(); document.querySelector('.meter.ft').scrollIntoView({ block: 'center' }) }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/fat_card.png' });
  console.log(r, after, errs); await b.close();
})();
