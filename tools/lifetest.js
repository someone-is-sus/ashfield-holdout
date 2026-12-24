// City life: hordes walk the grid, infested buildings clear, lookouts scout. Saves screenshots.
const { chromium } = require('playwright-core');
const town = process.argv[2] || 'ashfield';
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await p.goto('http://127.0.0.1:8777/assets/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); }); await p.waitForTimeout(600);
  await p.evaluate(() => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); PREFS.quality = 'light'; startRun({ mode: 'explore', who: alive()[0], van: false, region: 'valley' }); });
  await p.waitForTimeout(2500);
  await p.evaluate(t => { RUN.tod = 'midday'; RUN.night = false; RUN.rain = false; RUN.who.hp = 999; RUN.P.hp = 9999; RUN.P.max = 9999; goArea(t) }, town); await p.waitForTimeout(2500);
  const r = {};
  r.start = await p.evaluate(() => ({ hordes: RUN.hordes[RUN.region].map(h => h.zs.length), inf: RUN.M.inf.length, look: RUN.M.lookouts.map(l => l.kind), tall: RUN.M.bld.filter(B => B.fl > 1).length, zs: RUN.zs.length }));
  const hpos = () => p.evaluate(() => RUN.hordes[RUN.region].map(h => { const z = h.zs[0]; return z ? [Math.round(z.x / 32), Math.round(z.y / 32), z.st] : null }));
  // park the player out of the way (at the gate) and let hordes walk
  r.h0 = await hpos(); await p.waitForTimeout(8000); r.h1 = await hpos();
  // screenshot a horde
  await p.evaluate(() => { const z = RUN.hordes[RUN.region][0].zs[0]; RUN.P.x = z.x; RUN.P.y = z.y + 3 * 32; RUN.zs.forEach(q => q.st === 'chase' && (q.st = 'idle')); });
  await p.waitForTimeout(700); await p.screenshot({ path: `shots/life_${town}_horde.png` });
  // tall downtown buildings
  await p.evaluate(() => { const B = RUN.M.bld.filter(B => B.fl >= 3)[0] || RUN.M.bld[0]; RUN.P.x = (B.x + B.w / 2) * 32; RUN.P.y = (B.y + B.h + 6) * 32; RUN.zs = RUN.zs.filter(z => Math.hypot(z.x - RUN.P.x, z.y - RUN.P.y) > 400) });
  await p.waitForTimeout(900); await p.screenshot({ path: `shots/life_${town}_tall.png` });
  // infested building
  await p.evaluate(() => { const B = RUN.M.inf[0]; const [dx, dy] = B.doors[0]; RUN.P.x = dx * 32; RUN.P.y = (dy + (dy === B.y ? -3 : 3)) * 32; });
  await p.waitForTimeout(1200); await p.screenshot({ path: `shots/life_${town}_infested.png` });
  r.infClear = await p.evaluate(async () => { const B = RUN.M.inf[0]; for (const z of RUN.zs) if (z.inf === B.id) { z.hp = 0; z.dead = true } RUN.zs = RUN.zs.filter(z => !z.dead); await new Promise(r => setTimeout(r, 700)); return { clear: B.inf.clear, xp: RUN.nestXP, infl: RUN.pendInfl } });
  // lookout
  await p.evaluate(() => { const L = RUN.M.lookouts[0]; RUN.P.x = L.x + 30; RUN.P.y = L.y + 30; });
  await p.waitForTimeout(800); r.act = await p.evaluate(() => RUN.act && RUN.act.t); await p.screenshot({ path: `shots/life_${town}_lookout.png` });
  await p.evaluate(() => RUN.act.f()); await p.waitForTimeout(2500); await p.screenshot({ path: `shots/life_${town}_scout.png` });
  r.after = await p.evaluate(() => ({ act: RUN.act && RUN.act.t, scouts: RUN.scouts[RUN.region].length, known: RUN.M.inf.filter(B => B.inf.known).length }));
  console.log(JSON.stringify(r), errs.slice(0, 5)); await b.close();
})();
