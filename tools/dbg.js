const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext()).newPage(); const errs=[];p.on('console', m => errs.push(m.text()+' '+JSON.stringify(m.location())));
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
  console.log(await p.evaluate(() => { const ns = []; for (let i = 0; i < 10; i++) ns.push(vnoise(i * 7, i * 3, 11, 3).toFixed(2)); RUN = { P: { x: 0, y: 0 }, zs: [], nests: [], night: false }; const M = genValley().M; let c = { g: 0, d: 0, cl: 0 }; const d = roadDist(M); for (let k = 0; k < M.w * M.h; k++) { if (M.t[k] === 0 || M.t[k] === 6) c.g++; if (d[k] < 3) c.d++ } RUN = null; return { ns, c, trees: M.solids.filter(o => o.k === 'tree').length, solids: M.solids.length } }));
  console.log(errs.slice(0,5)); await b.close();
})();
