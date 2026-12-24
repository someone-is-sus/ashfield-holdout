const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT||8777}/assets/index.html`); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); }); await p.waitForTimeout(600);
  await p.evaluate(() => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); startRun({ mode: 'explore', who: alive()[0], van: false, region: 'valley' }); });
  await p.waitForTimeout(2500);
  const out = {};
  for (const r of ['valley', 'ashfield', 'bramwell', 'cedar']) {
    const g = await p.evaluate(r => { const t0 = performance.now(); const g = r === 'valley' ? genValley() : genTown(r); return { gen: Math.round(performance.now() - t0), bld: g.M.bld.length, shells: (g.M.shells || []).length, conts: g.M.conts.length, furn: (g.M.furn || []).length } }, r);
    if (r !== 'valley') { await p.evaluate(r => goArea(r), r); await p.waitForTimeout(2500); }
    g.step60 = await p.evaluate(() => { const df = drawFrame; drawFrame = () => { }; const t0 = performance.now(); for (let k = 0; k < 60; k++) tick(1 / 60, k / 60); drawFrame = df; return Math.round(performance.now() - t0) });
    g.zs = await p.evaluate(() => RUN.zs.length);
    g.draw = await p.evaluate(() => { const t0 = performance.now(); for (let k = 0; k < 20; k++) drawFrame(k / 20, 1 / 60); return Math.round((performance.now() - t0) / 20 * 10) / 10 });
    out[r] = g;
  }
  console.log(JSON.stringify(out, null, 0), errs.slice(0, 3)); await b.close();
})();
