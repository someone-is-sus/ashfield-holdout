// Pictures of the long hunts for review: the guarded find, the keeper with its name, the locked lockbox. Port 8795.
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8795/assets/index.html'); await p.waitForTimeout(1200);
  await p.evaluate(() => { localStorage.clear(); newGame('normal'); show('base'); closeModalNow(); PREFS.quality = 'full'; S.chapter = 1; S.hunts = { lawman: { st: 3, done: 1 }, tanker: { st: 3, done: 1 }, wren: { st: 3, done: 1 }, vault: { st: 2, seen: 1 } }; S.visited.cedar = 1; alive()[0].xp = LVXP[8]; S.res.fuel = 30;
    startRun({ mode: 'explore', who: alive()[0], van: true, region: 'valley' }) }); await p.waitForTimeout(2600);
  await p.evaluate(() => { RUN.tod = 'dusk'; RUN.night = false; RUN.rain = false; goArea('cedar') }); await p.waitForTimeout(3000);
  await p.evaluate(() => { const c = RUN.M.conts.find(c => c.hunt); const z = RUN.zs.find(z => z.keeper); RUN.inVan = false; RUN.P.hp = RUN.P.max = 9999;
    z.x = c.x + 30; z.y = c.y + 20; RUN.P.x = c.x + 40; RUN.P.y = c.y + 190; resolveCircle(RUN.P, 12, RUN.M); RUN.P.face = -Math.PI / 2;
    RUN.zs = RUN.zs.filter(q => q.guard || q.keeper || Math.hypot(q.x - c.x, q.y - c.y) > 700); RUN.zs.forEach(q => { q.st = 'idle'; q.spd = 0 }); window._C = c });
  await p.waitForTimeout(4500); await p.screenshot({ path: 'shots/huntpic_keeper.png' });
  await p.evaluate(() => { const c = window._C; RUN.P.x = c.x - 10; RUN.P.y = c.y + 45; startSearch(c) }); await p.waitForTimeout(600); await p.screenshot({ path: 'shots/huntpic_locked.png' });
  console.log(JSON.stringify(errs)); await b.close();
})();
