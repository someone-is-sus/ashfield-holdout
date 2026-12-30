// Screenshots of the 3D run view for comparing graphics changes: valley home, forest, town street, dusk and night, plus fps.
//   node tools/gfxshots.js <tag> [quality: full|light]   (GPU=1 uses the real graphics card, for fps and context-loss checks)
const { chromium } = require('playwright-core');
const PORT = process.env.PORT || 8791, tag = process.argv[2] || 'now', Q = process.argv[3] || 'full';
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: process.env.GPU ? ['--headless=new', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  await p.addInitScript(() => { let a = 1234567; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await p.goto(`http://127.0.0.1:${PORT}/assets/${process.env.PAGE || "index"}.html`); await p.waitForTimeout(1000);
  await p.evaluate(() => setInterval(() => { slowT = -99; if (window.RUN && RUN.P) { RUN.P.hp = RUN.P.max; RUN.flash = 0 } }, 100));
  await p.evaluate(q => { localStorage.clear(); PREFS.quality = q; PREFS.trailer = 1; document.querySelector('[data-a=newgame]').click(); }, Q);
  await p.waitForTimeout(400); await p.evaluate(() => { const k = document.querySelector('#m-btns .btn:nth-child(2)'); if (k) k.click() }); await p.waitForTimeout(800);
  const start = (tod, region) => p.evaluate(([tod, region]) => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); startRun({ mode: 'explore', who: alive()[0], van: true, region }); RUN.tod = tod; RUN.night = tod === 'night'; RUN.rain = false; }, [tod, region]);
  const crowd = () => p.evaluate(() => { RUN.zs = RUN.zs.filter(z => Math.hypot(z.x - RUN.P.x, z.y - RUN.P.y) > 900); const P = RUN.P;
    for (const [dx, dy, ty] of [[90, -40, 'hollow'], [130, 30, 'hollow'], [-110, 60, 'brute'], [60, 110, 'runner'], [-60, -100, 'hollow']]) { const z = spawnZ(ty, P.x + dx, P.y + dy); if (z) { z.st = 'idle'; z.face = Math.atan2(-dy, -dx) } }
    for (const z of RUN.zs) { z.spd = 0; z.dmg = 0; z.stun = 1e9 } });
  const foot = () => p.evaluate(() => { if (RUN.inVan) getOut(); });
  const shot = async n => { await p.evaluate(() => { for (const s of ['#zone']) document.querySelectorAll(s).forEach(e => e.style.display = 'none'); for (const e of document.querySelectorAll('#run div')) if (!e.children.length && /Home town|Fields, forest/.test(e.textContent)) e.style.visibility = 'hidden' }); await p.waitForTimeout(3500); await p.screenshot({ path: `shots/gfx_${tag}_${n}.png` }); };
  const fps = () => p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(Math.round(n / 2)) }; requestAnimationFrame(f) }));
  const out = {};
  await start('midday', 'valley'); await p.waitForTimeout(1500); await foot(); await p.evaluate(() => { RUN.tod = 'midday'; RUN.night = false; init3D() });
  await p.evaluate(() => { RUN.P.x = RUN.M.home.x + 120; RUN.P.y = RUN.M.home.y + 90 }); await crowd(); await shot('1home'); out.home = await fps();
  await p.evaluate(() => { RUN.P.x = 150 * 32; RUN.P.y = 40 * 32 }); await crowd(); await shot('2forest'); out.forest = await fps();
  await p.evaluate(() => { RUN.zs = []; goArea('ashfield') }); await p.waitForTimeout(6000); await p.evaluate(() => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); RUN.tod = 'midday'; RUN.night = false; init3D() }); await p.waitForTimeout(500); console.log(await p.evaluate(() => [typeof CUT !== 'undefined' && CUT.on, [...document.querySelectorAll('body > *')].filter(e => !e.hidden && getComputedStyle(e).display !== 'none').map(e => e.id || e.className).join(',')])); await foot();
  await p.evaluate(() => { const M = RUN.M; let best = null; for (const B of M.bld) { const d = Math.hypot(B.x - M.w / 2, B.y - M.h / 2); if (B.sign && (!best || d < best.d)) best = { B, d } } const B = best ? best.B : M.bld[0]; RUN.P.x = (B.x + B.w / 2) * 32; RUN.P.y = (B.y + B.h + 1.5) * 32 }); await crowd(); await shot('3town'); out.town = await fps(); out.townInfo = await p.evaluate(() => { const i = G3.rd.info.render; return { calls: i.calls, tris: i.triangles, shadow: G3.sun.castShadow } });
  await p.evaluate(() => { RUN.tod = 'dusk'; init3D() }); await shot('4dusk');
  await p.evaluate(() => { RUN.tod = 'night'; RUN.night = true; init3D() }); await shot('5night'); out.night = await fps();
  console.log(JSON.stringify(out), errs.slice(0, 5));
  await b.close();
})();
