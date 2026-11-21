const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  for (const [w, h, t] of [[832, 384, 'op'], [384, 832, 'opp']]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
    await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
    await p.waitForTimeout(300); await p.evaluate(() => { if (CUT.on) cutEnd(); closeModalNow(); document.querySelector('[data-a=menu]').click(); });
    await p.waitForTimeout(400); await p.screenshot({ path: `shots/menu_${t}.png` }); console.log(t, errs);
  }
  await b.close();
})();
