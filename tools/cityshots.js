// Screenshots for review: the valley gate with its sign, entering town (district banner), downtown by van and on foot, plus render stats.
const { chromium } = require('playwright-core');
const PORT = process.env.PORT || 8777, town = process.argv[2] || 'ashfield', W = +(process.argv[3] || 832), H = +(process.argv[4] || 384);
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/G3|context|WebGL/i.test(m.text())) errs.push(m.text()) });
  await p.goto(`http://127.0.0.1:${PORT}/assets/index.html`); await p.waitForTimeout(1000);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(600);
  await p.evaluate(() => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); const st = startRun; startRun({ mode: 'explore', who: alive()[0], van: true, region: 'valley' }); });
  await p.waitForTimeout(2500);
  const vstats = await p.evaluate(() => { const df = drawFrame; drawFrame = () => { }; const t0 = performance.now(); for (let k = 0; k < 60; k++) tick(1 / 60, k / 60); drawFrame = df; return { valleyStep60: Math.round(performance.now() - t0), zs: RUN.zs.length } }); console.log('valley', JSON.stringify(vstats));
  await p.evaluate(() => { RUN.tod = 'midday'; RUN.night = false; RUN.rain = false; RUN.zs = []; });
  const tag = `${town}_${W}x${H}`;
  // valley: drive up to the town's gate
  await p.evaluate(t => { const g = RUN.M.gates.find(q => q.r === t); RUN.car.x = g.x - 40; RUN.car.y = g.y + 7 * 32; RUN.car.a = -Math.PI / 2; }, town);
  await p.waitForTimeout(1500); await p.screenshot({ path: `shots/cs_${tag}_1valleygate.png` });
  await p.evaluate(t => { RUN.zs = []; goArea(t) }, town); await p.waitForTimeout(2000);
  await p.evaluate(() => { RUN.zs.length = Math.min(RUN.zs.length, 8); });
  await p.waitForTimeout(300); await p.screenshot({ path: `shots/cs_${tag}_2entering.png` });
  // drive along the main avenue into downtown
  const down = await p.evaluate(() => { const M = RUN.M, b = M._blocks.filter(b => b.kind === 'down')[0]; return { x: (b.x0 + 9) * 32, y: (M.mainY + 1.5) * 32, bx: b.x0, by: b.y0 } });
  await p.evaluate(d => { RUN.car.x = d.x; RUN.car.y = (d.by - 1.5) * 32; RUN.car.a = 0; }, down);
  await p.waitForTimeout(1800); await p.screenshot({ path: `shots/cs_${tag}_3downtown_van.png` });
  await p.evaluate(() => getOut()); await p.waitForTimeout(400);
  await p.evaluate(d => { RUN.P.x = (d.bx + 9) * 32; RUN.P.y = (d.by - 1.5) * 32; }, down); await p.waitForTimeout(1500);
  await p.screenshot({ path: `shots/cs_${tag}_4downtown_foot.png` });
  const res = await p.evaluate(() => { const M = RUN.M, b = M._blocks.find(b => b.kind === 'res'); RUN.P.x = (b.x0 + 9) * 32; RUN.P.y = (b.y0 - 1.5) * 32; return 1 });
  await p.waitForTimeout(1500); await p.screenshot({ path: `shots/cs_${tag}_5residential.png` });
  const stats = await p.evaluate(() => { console.log('G3', G3FAIL, G3 && G3.on, PREFS.gfx, PREFS.quality); const i = G3.rd.info.render; let n = 0; G3.scene.traverse(o => { if (o.isMesh) n++ }); const df = drawFrame; drawFrame = () => { }; const t0 = performance.now(); for (let k = 0; k < 60; k++) tick(1 / 60, k / 60); drawFrame = df; return { calls: i.calls, tris: i.triangles, meshes: n, step30: Math.round(performance.now() - t0), zs: RUN.zs.length, bld: RUN.M.bld.length, shells: RUN.M.shells.length } });
  console.log(tag, JSON.stringify(stats), errs.slice(0, 5)); await b.close();
})();
