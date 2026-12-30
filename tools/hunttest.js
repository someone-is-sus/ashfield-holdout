// Plays the Ashfield long hunt (The sheriff's last case) through the open world, checks the other hunts get placed,
// the perks, the rewards and an old save without hunts. Serve the worktree on port 8795 first:
//   python -m http.server 8795     then     node tools/hunttest.js
const { chromium } = require('playwright-core');
const shot = (p, n) => p.screenshot({ path: `shots/hunt_${n}.png` });
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  const r = {};
  await p.goto('http://127.0.0.1:8795/assets/index.html'); await p.waitForTimeout(1200);
  // 1. an old save from before the hunts: it must open, and get an empty S.hunts
  r.old = await p.evaluate(() => {
    localStorage.clear(); newGame('normal'); const d = JSON.parse(JSON.stringify(S)); delete d.hunts; S = null;
    KV.set(SAVE_KEY, JSON.stringify(d)); const L = load(); return { opened: !!L, hunts: L && JSON.stringify(L.hunts) };
  });
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ashfield-trailer-seen', '1'); document.querySelector('[data-a=newgame]').click() }); await p.waitForTimeout(700);
  await p.evaluate(() => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); const b = [...document.querySelectorAll('#modal button')].find(x => /Normal/.test(x.textContent)); b && b.click() }); await p.waitForTimeout(500);
  await p.evaluate(() => { try { if (CUT.on) cutEnd() } catch (e) { } closeModalNow(); PREFS.quality = 'light'; S.chapter = 1; UI.tab = 'crew'; render() }); await p.waitForTimeout(300);
  // Crew tab: hunts list
  r.crew = await p.evaluate(() => { const c = [...document.querySelectorAll('.card.hunt')]; c[0] && c[0].scrollIntoView({ block: 'start' }); return c.map(x => x.querySelector('.c-t').textContent + ' | ' + x.querySelector('.eyebrow').textContent) });
  await p.waitForTimeout(300); await shot(p, '1_crew');
  // map: the pin and the note on the Sheriff Substation
  await p.evaluate(() => { ACT.showloc('sheriff') }); await p.waitForTimeout(300);
  r.note = await p.evaluate(() => { const n = document.querySelector('.note.hunt'); n && n.scrollIntoView({ block: 'center' }); return n && n.textContent });
  await p.evaluate(() => document.querySelector('.map').scrollIntoView({ block: 'start' })); await p.waitForTimeout(200); await shot(p, '2_map');

  // 2. landscape for the runs
  await p.setViewportSize({ width: 932, height: 430 });
  const step = async (loc, n, final) => {
    await p.evaluate(() => { closeModalNow(); S.pendingSpec = []; S.res.fuel = 30; alive()[0].ran = false; startRun({ mode: 'explore', who: alive()[0], van: true, region: 'valley' }) }); await p.waitForTimeout(2600);
    await p.evaluate(() => { RUN.tod = 'midday'; RUN.night = false; RUN.rain = false; goArea('ashfield') }); await p.waitForTimeout(3200);
    const o = await p.evaluate(([loc]) => {
      const c = RUN.M.conts.find(c => c.hunt && c.loc === loc); if (!c) return { found: false, conts: RUN.M.conts.filter(c => c.loc === loc).length };
      RUN.inVan = false; RUN.who.hp = 999; RUN.P.max = 9999; RUN.P.hp = 9999; RUN.P.x = c.x + 30; RUN.P.y = c.y + 150; resolveCircle(RUN.P, 12, RUN.M);
      const near = RUN.zs.filter(z => Math.hypot(z.x - c.x, z.y - c.y) < 170);
      // keep the guards and the keeper, clear the rest of the street so the picture shows the find
      RUN.zs = RUN.zs.filter(z => z.guard || z.keeper || Math.hypot(z.x - c.x, z.y - c.y) > 700);
      RUN.zs.forEach(z => { z.st = 'idle'; z.sleep = false });
      window._C = c; return { found: true, kind: c.kind, fin: c.hunt.fin, guards: near.filter(z => z.guard).length, elites: near.filter(z => z.elite).length, keeper: near.filter(z => z.keeper).map(z => z.kn + ' ' + z.type + ' hp ' + Math.round(z.hp))[0] || null };
    }, [loc]);
    await p.waitForTimeout(900); await shot(p, `3_${loc}_guarded`);
    await p.evaluate(() => { const c = window._C; RUN.P.x = c.x; RUN.P.y = c.y + 40; RUN.zs.forEach(z => { z.st = 'idle' }) }); await p.waitForTimeout(500);
    o.act = await p.evaluate(() => { const a = computeAct(); return a && a.t });
    if (final) {
      o.blocked = await p.evaluate(() => { const c = window._C; startSearch(c); return !RUN.searching });
      await p.waitForTimeout(300); await shot(p, `4_${loc}_blocked`);
      o.keeperDown = await p.evaluate(() => { const z = RUN.zs.find(z => z.keeper); hurtZ(z, 1e6, { ap: 1 }); return !RUN.zs.includes(z) && RUN.drops.length });
      await p.waitForTimeout(500); await shot(p, `5_${loc}_keeperdown`);
    }
    // the guards still there, kill them, then open it
    o.search = await p.evaluate(() => { RUN.zs.filter(z => z.guard).forEach(z => hurtZ(z, 1e6, { ap: 1 })); const c = window._C; startSearch(c); return RUN.searching ? +RUN.searching.dur.toFixed(1) : null });
    await p.waitForTimeout(400); if (final) await shot(p, `6_${loc}_forcing`);
    await p.evaluate(() => { if (RUN.searching) RUN.searching.t = RUN.searching.dur }); await p.waitForTimeout(500);
    o.bag = await p.evaluate(() => RUN.bag.filter(x => x.k === 'hunt').map(x => itemName(x)));
    await p.evaluate(() => { closeModalNow(); RUN.paused = null }); await p.waitForTimeout(300); await shot(p, `7_${loc}_found`);
    await p.evaluate(() => { closeModalNow(); endRun('home') }); await p.waitForTimeout(600);
    o.home = await p.evaluate(() => document.querySelector('#modal') && !document.querySelector('#modal').hidden ? document.querySelector('#m-body').innerText.slice(0, 300) : null);
    o.st = await p.evaluate(() => JSON.stringify(S.hunts.lawman));
    return o;
  };
  r.s1 = await step('sheriff', 0);
  // dying with a find loses it: carry the key, die, and the step stays
  r.dieTest = await p.evaluate(() => { const before = S.hunts.lawman.st; return before });
  r.s2 = await step('rail', 1);
  r.s3 = await step('site', 2, true);
  await p.waitForTimeout(400);
  r.reward = await p.evaluate(() => ({ stash: S.stash.lawkeeper || 0, ammo: S.res.ammo, done: huntDone('lawman'), modals: MQ.length }));
  await p.setViewportSize({ width: 430, height: 932 }); await p.waitForTimeout(300);
  // show the "Long hunt complete" window (may be queued behind the run summary)
  for (let i = 0; i < 4; i++) { const done = await p.evaluate(() => /Long hunt complete/.test(document.querySelector('#modal').innerText)); if (done) break; await p.evaluate(() => { const b = [...document.querySelectorAll('#modal .btn')].pop(); b && b.click() }); await p.waitForTimeout(500) }
  await shot(p, '8_complete');
  r.completeText = await p.evaluate(() => document.querySelector('#modal').innerText.slice(0, 400));
  await p.evaluate(() => { closeModalNow(); UI.tab = 'crew'; render(); const c = document.querySelector('.card.hunt'); c && c.scrollIntoView({ block: 'start' }) }); await p.waitForTimeout(300); await shot(p, '9_crew_done');
  // Lawkeeper equips and shows in the gear list
  r.equip = await p.evaluate(() => { const s = alive()[0]; equip(s, 'lawkeeper'); return s.gear.gun + ' score ' + gearScore('lawkeeper').toFixed(2) + ' vs revolver ' + gearScore('revolver').toFixed(2) });

  // 3. the other hunts are placed in their towns and the valley
  r.others = await p.evaluate(async () => {
    S.visited.bramwell = 1; S.visited.cedar = 1; S.fac.radio = 1; const out = {};
    for (const [k, loc] of [['tanker', 'warehouse'], ['wren', 'church'], ['vault', 'ranger']]) out[k] = huntAt(loc).includes(k);
    return out;
  });
  for (const [h, loc, reg, st] of [['tanker', 'mall', 'bramwell', 2], ['wren', 'lodge', 'valley', 2], ['vault', 'lumber', 'cedar', 2]]) {
    await p.setViewportSize({ width: 932, height: 430 });
    await p.evaluate(([h, st]) => { closeModalNow(); S.hunts[h] = { st, seen: 1 }; S.res.fuel = 30; alive()[0].ran = false; startRun({ mode: 'explore', who: alive()[0], van: true, region: 'valley' }) }, [h, st]); await p.waitForTimeout(2600);
    if (reg !== 'valley') { await p.evaluate(g => { RUN.tod = 'midday'; RUN.night = false; goArea(g) }, reg); await p.waitForTimeout(3500) }
    r['place_' + h] = await p.evaluate(([loc]) => { const c = RUN.M.conts.find(c => c.hunt && c.loc === loc); if (!c) return 'missing';
      RUN.inVan = false; RUN.P.hp = 9999; RUN.P.max = 9999; RUN.P.x = c.x + 30; RUN.P.y = c.y + 170; resolveCircle(RUN.P, 12, RUN.M); RUN.zs = RUN.zs.filter(z => z.guard || z.keeper || Math.hypot(z.x - c.x, z.y - c.y) > 700); RUN.zs.forEach(z => { z.st = 'idle' });
      const k = RUN.zs.find(z => z.keeper); return { kind: c.kind, fin: c.hunt.fin, keeper: k && (k.kn + ' ' + k.type), guards: RUN.zs.filter(z => z.guard).length } }, [loc]);
    await p.waitForTimeout(900); await shot(p, `10_${h}_keeper`);
    await p.evaluate(() => { closeModalNow(); endRun('abandon') }); await p.waitForTimeout(500);
  }
  // 4. rewards and perks
  r.perks = await p.evaluate(() => {
    closeModalNow(); const n0 = alive().length; S.fac.beds = 3; huntReward('wren'); const w = alive().find(s => s.first === 'Wren');
    S.fac.garden = 1; const f0 = S.res.food; S.res.food = 5; const day = endDay(); const fNo = S.res.food;
    huntReward('vault'); S.res.food = 5; endDay(); const fYes = S.res.food;
    huntReward('tanker');
    return { wren: w ? `lv ${lvl(w)} ${w.spec} ${w.gear.gun}` : 'not joined (bed?) recruits=' + S.recruits.length, crew: n0 + '->' + alive().length, foodNoPerk: fNo, foodWithPerk: fYes, stash: JSON.stringify(S.stash), done: huntsDone(), ach: (achCheck(), ['hunt1', 'hunt4'].map(k => !!ACH[k])) };
  });
  // 5. save and reload: the hunts survive, Continue works
  await p.evaluate(() => { save() }); await p.reload(); await p.waitForTimeout(1500);
  r.reload = await p.evaluate(() => { const c = document.querySelector('[data-a=continue]'); const vis = !!c && !c.hidden && c.offsetParent !== null; c && c.click(); return vis });
  await p.waitForTimeout(700);
  r.after = await p.evaluate(() => { closeModalNow(); return S && JSON.stringify(Object.fromEntries(Object.entries(S.hunts).map(([k, v]) => [k, v.done ? 'done' : v.st]))) });
  r.errs = errs.filter(e => !/font|woff|404|favicon/i.test(e));
  console.log(JSON.stringify(r, null, 1)); await b.close();
})();
