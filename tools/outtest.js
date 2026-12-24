// Claim a city building as an outpost, re-enter the town, siphon a wreck, strip parts. Saves screenshots.
const { chromium } = require('playwright-core');
const town = process.argv[2] || 'ashfield';
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await p.goto('http://127.0.0.1:8777/assets/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); }); await p.waitForTimeout(600);
  await p.evaluate(() => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); PREFS.quality = 'light'; S.infl = 200; startRun({ mode: 'explore', who: alive()[0], van: true, region: 'valley' }); });
  await p.waitForTimeout(2500);
  await p.evaluate(t => { RUN.tod = 'midday'; RUN.night = false; RUN.who.hp = 999; RUN.P.hp = 9999; RUN.P.max = 9999; goArea(t) }, town); await p.waitForTimeout(3000);
  const r = {};
  r.seed = await p.evaluate(() => S.mapSeed);
  // go into a signed shop
  r.pick = await p.evaluate(() => { const M = RUN.M; const B = M.bld.find(B => !B.label && B.sign && B.rooms && !B.inf && B.fl === 1) || M.bld.find(B => !B.label && !B.inf);
    RUN.inVan = false; RUN.P.x = (B.x + B.w / 2) * 32; RUN.P.y = (B.y + B.h / 2) * 32; RUN.zs = RUN.zs.filter(z => Math.hypot(z.x - RUN.P.x, z.y - RUN.P.y) > 500); window._B = B.id; return { id: B.id, sign: B.sign, x: B.x, y: B.y } });
  await p.waitForTimeout(900); r.act1 = await p.evaluate(() => { const M = RUN.M, P = RUN.P; const bi = M.b[Math.floor(P.y / 32) * M.w + Math.floor(P.x / 32)]; let a = null; try { a = computeAct() } catch (e) { a = e.message } return { act: RUN.act && RUN.act.t, bi, town: M.town, inVan: RUN.inVan, ca: a && (a.t || a), inB: RUN.inB } });
  await p.screenshot({ path: `shots/out_${town}_claim.png` });
  r.claim = await p.evaluate(() => { computeAct().f(); return { outB: S.outB, infl: S.infl, count: outpostCount(), slots: outpostSlots() } });
  await p.waitForTimeout(900); await p.screenshot({ path: `shots/out_${town}_claimed.png` });
  // re-enter town: same building should be flagged, empty of zombies
  await p.evaluate(() => goArea('valley')); await p.waitForTimeout(3000);
  await p.evaluate(t => goArea(t), town); await p.waitForTimeout(3000);
  r.again = await p.evaluate(() => { const B = RUN.M.bld[window._B]; const inside = RUN.zs.filter(z => RUN.M.b[Math.floor(z.y / 32) * RUN.M.w + Math.floor(z.x / 32)] === B.id).length; return { out: !!B.out, sign: B.sign, x: B.x, y: B.y, inside } });
  // wreck: siphon and strip
  r.wreck = await p.evaluate(() => { const M = RUN.M; const o = M.solids.find(s => s.k === 'car' && s.wreck); RUN.inVan = false; RUN.car.hp = 60; RUN.P.x = o.x; RUN.P.y = o.y + 34; RUN.zs = RUN.zs.filter(z => Math.hypot(z.x - RUN.P.x, z.y - RUN.P.y) > 500); window._W = o; return { x: o.x, y: o.y, fuel: S.res.fuel } });
  await p.waitForTimeout(700); r.act2 = await p.evaluate(() => (computeAct()||{}).t); await p.screenshot({ path: `shots/out_${town}_wreck.png` });
  r.siph = await p.evaluate(() => { computeAct().f(); return S.res.fuel });
  await p.waitForTimeout(700); r.act3 = await p.evaluate(() => (computeAct()||{}).t);
  r.strip = await p.evaluate(() => { computeAct().f(); return RUN.car.hp });
  await p.waitForTimeout(700); r.act4 = await p.evaluate(() => (computeAct()||{}).t);
  r.errs = errs.filter(e => !/font|woff|404/i.test(e));
  console.log(JSON.stringify(r, null, 1)); await b.close();
})();
