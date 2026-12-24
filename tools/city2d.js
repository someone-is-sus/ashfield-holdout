const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 }, deviceScaleFactor: 2 })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://127.0.0.1:8777/assets/index.html`); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); }); await p.waitForTimeout(600);
  await p.evaluate(() => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); PREFS.gfx = '2d'; startRun({ mode: 'explore', who: alive()[0], van: false, region: 'valley' }); });
  await p.waitForTimeout(2500);
  await p.evaluate(() => { RUN.tod = 'midday'; RUN.night = false; RUN.rain = false; RUN.zs = []; goArea('ashfield') }); await p.waitForTimeout(2000);
  await p.evaluate(() => { RUN.zs = []; const M = RUN.M, b = M._blocks.find(b => b.kind === 'down'); RUN.P.x = (b.x0 + 9) * 32; RUN.P.y = (b.y0 + 7.5) * 32; resolveCircle(RUN.P, 12, M) });
  await p.waitForTimeout(1200); await p.screenshot({ path: 'shots/city2d_down.png' });
  await p.evaluate(() => { const M = RUN.M, b = M._blocks.find(b => b.kind === 'ind'); RUN.P.x = (b.x0 + 9) * 32; RUN.P.y = (b.y0 - 1.5) * 32; });
  await p.waitForTimeout(1200); await p.screenshot({ path: 'shots/city2d_ind.png' });
  console.log(errs); await b.close();
})();
