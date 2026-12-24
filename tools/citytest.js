// Loads each town, saves a gameplay screenshot and a top-down map of the whole town (tiles + buildings), and reports counts/fps.
const { chromium } = require('playwright-core');
const PORT = process.env.PORT || 8777;
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 }, deviceScaleFactor: 2 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${PORT}/assets/index.html`); await p.waitForTimeout(1000);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(600); await p.evaluate(() => { try{ if (CUT.on) cutEnd() }catch(e){} closeModalNow(); startRun({ mode: 'explore', who: alive()[0], van: false, region: 'valley' }); });
  await p.waitForTimeout(2500);
  const fps = () => p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(Math.round(n / 2)) }; requestAnimationFrame(f) }));
  const out = {};
  const towns = (process.argv[2] || 'ashfield,bramwell,cedar').split(',');
  for (const r of towns) {
    const t0 = Date.now();
    await p.evaluate(r => { RUN.tod='midday'; RUN.night=false; RUN.rain=false; RUN.zs = []; goArea(r) }, r); await p.waitForTimeout(2500);
    out[r] = await p.evaluate(() => { const M = RUN.M; return { w: M.w, h: M.h, bld: M.bld.length, labeled: M.bld.filter(b => b.label).length, conts: M.conts.length, solids: M.solids.length, zs: RUN.zs.length } });
    out[r].load = Date.now() - t0;
    await p.evaluate(() => { RUN.zs = []; });
    out[r].fps = await fps();
    await p.screenshot({ path: `shots/city_${r}_gate.png` });
    // walk into the middle of town
    await p.evaluate(() => { const M = RUN.M; const B = M.bld.find(b => b.label) || M.bld[0]; RUN.P.x = (B.x + B.w / 2) * 32; RUN.P.y = (B.y + B.h + 2) * 32; resolveCircle(RUN.P, 12, M) });
    await p.waitForTimeout(1200); await p.screenshot({ path: `shots/city_${r}_center.png` });
    out[r].fpsC = await fps();
    // a downtown street, a residential street, an industrial yard
    for (const kind of ['down', 'res', 'ind', 'park']) {
      const ok = await p.evaluate(kind => { const M = RUN.M; const b = (M._blocks || []).find(b => b.kind === kind); if (!b) return false; RUN.P.x = (b.x0 + 9) * 32; RUN.P.y = (b.y0 + 7.5) * 32; if (kind !== 'park') RUN.P.y = (b.y0 + (kind==='down'?7.5:-1.5)) * 32; resolveCircle(RUN.P, 12, M); return true }, kind);
      if (ok) { await p.waitForTimeout(900); await p.screenshot({ path: `shots/city_${r}_${kind}.png` }); }
    }
    // overview picture of the tile map
    const png = await p.evaluate(() => { const M = RUN.M, s = 4, c = document.createElement('canvas'); c.width = M.w * s; c.height = M.h * s; const g = c.getContext('2d');
      const col = { 0: '#7fb069', 1: '#555', 2: '#d9c8a8', 3: '#6b4a3a', 4: '#333', 5: '#4a7fc0', 6: '#b0a070', 7: '#999', 8: '#c9c2b0', 9: '#8a8a8a' };
      for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { g.fillStyle = col[M.t[y * M.w + x]] || '#f0f'; g.fillRect(x * s, y * s, s, s) }
      for (const o of M.solids) { if (o.k === 'tree') { g.fillStyle = '#2d5a27'; g.fillRect(o.x / 32 * s - 1, o.y / 32 * s - 1, 3, 3) } }
      g.font = '10px sans-serif'; g.fillStyle = '#000'; for (const B of M.bld) if (B.label) g.fillText(B.label, B.x * s, B.y * s - 2);
      return c.toDataURL('image/png') });
    require('fs').writeFileSync(`shots/city_${r}_map.png`, Buffer.from(png.split(',')[1], 'base64'));
  }
  console.log(JSON.stringify(out), errs.slice(0, 5)); await b.close();
})();
