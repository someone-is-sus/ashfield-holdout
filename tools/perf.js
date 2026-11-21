const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 } })).newPage();
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(300); await p.evaluate(() => { closeModalNow(); startRun({ mode: 'explore', who: alive()[0], van: true, region: 'valley' }); });
  await p.waitForTimeout(3000);
  const fps = () => p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(Math.round(n / 3)) }; requestAnimationFrame(f) }));
  const pos = async (x, y) => p.evaluate(([x, y]) => { RUN.car.x = x * 32; RUN.car.y = y * 32 }, [x, y]);
  const out = {}; out.valleyHome = await fps(); await pos(150, 40); await p.waitForTimeout(500); out.valleyForest = await fps();
  await p.evaluate(() => goArea('ashfield')); await p.waitForTimeout(2000); out.town = await fps();
  console.log(out); await b.close();
})();
