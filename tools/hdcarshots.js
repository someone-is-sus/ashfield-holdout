// close-up shots of HD cars in the town: node tools/hdcarshots.js <tag>  (writes shots/_car_<tag>N.png)
const { chromium } = require('playwright-core');
const tag = process.argv[2] || 'c';
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 }, deviceScaleFactor: 3 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await p.goto('http://127.0.0.1:8791/assets/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => setInterval(() => { slowT = -99; if (window.RUN && RUN.P) { RUN.P.hp = 1e9; RUN.flash = 0; RUN.zs = [] } }, 100));
  await p.evaluate(() => { localStorage.clear(); PREFS.trailer = 1; document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(400); await p.evaluate(() => { const k = document.querySelector('#m-btns .btn:nth-child(2)'); if (k) k.click() }); await p.waitForTimeout(800);
  await p.evaluate(() => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); startRun({ mode: 'explore', who: alive()[0], van: true, region: 'valley' }); RUN.tod = 'midday'; RUN.night = false; RUN.rain = false });
  await p.waitForTimeout(1500); await p.evaluate(() => { if (RUN.inVan) getOut(); RUN.zs = []; goArea('ashfield') }); await p.waitForTimeout(6000);
  await p.evaluate(() => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); RUN.tod = 'midday'; RUN.night = false; RUN.rain = false; init3D(); document.querySelectorAll('#hud,#zone,.btn,#joy,#mm').forEach(e => e.style.visibility = 'hidden') });
  const M = await p.evaluate(() => ({ c: RUN.M.conts.filter(c => c.kind === 'car').slice(0, 3).map(c => [c.x, c.y]), w: RUN.M.solids.filter(o => o.k === 'car').slice(0, 3).map(o => [o.x, o.y]) }));
  let i = 0;
  for (const [x, y] of [...M.c.slice(0, 2), ...M.w.slice(0, 2)]) {
    await p.evaluate(([x, y]) => { RUN.P.x = x - 70; RUN.P.y = y + 40; CAM.x = x; CAM.y = y + 20 }, [x, y]); await p.waitForTimeout(1500);
    const pos = await p.evaluate(([x, y]) => { const r = P3(x, y, 10); return [r[0]*innerWidth/VW, r[1]*innerHeight/VH] }, [x, y]); console.log(pos);
    await p.screenshot({ path: `shots/_car_${tag}${i++}.png`, clip: { x: Math.min(612,Math.max(0, pos[0] - 110)), y: Math.min(244,Math.max(0, pos[1] - 70)), width: 220, height: 140 } });
  }
  console.log(JSON.stringify(M), errs.slice(0, 3));
  await b.close();
})();
