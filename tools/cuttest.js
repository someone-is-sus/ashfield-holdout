const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(500);
  const ids = await p.evaluate(() => Object.keys(SCENES));
  for (const id of ids) {
    const n = await p.evaluate(id => SCENES[id].length, id);
    for (let i = 0; i < n; i++) {
      await p.evaluate(([id, i]) => { CUT.on = false; playCut(id, () => { }); CUT.i = i; CUT.t = 2.6; CUT.typed = 999; }, [id, i]);
      await p.waitForTimeout(250); await p.screenshot({ path: `shots/cut_${id}_${i}.png` });
    }
  }
  console.log(ids.length, errs.slice(0, 8)); await b.close();
})();
