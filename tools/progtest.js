// Stat points, difficulty and achievements: checks an old save, a new game on each difficulty, and takes screenshots.
// Serve the project folder on port 8790 first (python -m http.server 8790). Usage: node tools/progtest.js [outdir]
const { chromium } = require('playwright-core');
const OUT = process.argv[2] || '../shots_prog';
require('fs').mkdirSync(OUT, { recursive: true });
const URL = 'http://127.0.0.1:8790/assets/index.html?notrailer';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  for (const [tag, vp] of [['portrait', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()) });
    await p.goto(URL); await p.waitForTimeout(700);
    // 1. an old save: no stat points, no difficulty, a level 5 and a level 1 survivor
    await p.evaluate(() => {
      localStorage.clear(); newGame(); const s = S.surv[0]; s.xp = LVXP[4]; s.first = 'Mara';
      delete S.diff; for (const x of S.surv) { delete x.at; delete x.pts } S.day = 31; save(); S = null;
    });
    await p.reload(); await p.waitForTimeout(700);
    await p.evaluate(() => { localStorage.removeItem('ashfield-achievements'); ACH = {}; ACT.continue() });
    await p.waitForTimeout(300);
    const m = await p.evaluate(() => ({ diff: S.diff, pts: S.surv.map(s => s.pts), at: S.surv[0].at, lv: lvl(S.surv[0]) }));
    ok(m.diff === 'normal', 'old save gets Normal difficulty');
    ok(m.pts[0] === 4 && m.pts[1] === 0, 'old level 5 survivor gets 4 points, level 1 gets 0: ' + m.pts);
    ok(!!(await p.evaluate(() => ACH.day30)), 'day 30 achievement unlocks on load');
    await p.screenshot({ path: `${OUT}/${tag}_1_home_toast.png` });
    await p.evaluate(() => { UI.tab = 'crew'; render(); document.querySelector('.attrs').closest('.card').scrollIntoView() });
    await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/${tag}_2_crew_points.png` });
    const before = await p.evaluate(() => ({ m: meleeOf(S.surv[0]), hp: maxHp(S.surv[0]) }));
    await p.click('[data-a=statup][data-g$="|str"]'); await p.click('[data-a=statup][data-g$="|end"]');
    const after = await p.evaluate(() => ({ m: meleeOf(S.surv[0]), hp: maxHp(S.surv[0]), pts: S.surv[0].pts, at: S.surv[0].at }));
    ok(after.pts === 2 && after.at.str === 1 && after.at.end === 1, 'spending two points');
    ok(after.m > before.m * 1.07 && after.hp === before.hp + 8, `melee ${before.m.toFixed(1)}→${after.m.toFixed(1)}, health ${before.hp}→${after.hp}`);
    await p.evaluate(() => document.querySelector('.attrs').closest('.card').scrollIntoView());
    await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/${tag}_3_crew_spent.png` });
    // 2. menu, difficulty and achievements
    await p.evaluate(() => menuModal()); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/${tag}_4_menu.png` });
    await p.evaluate(() => { closeModalNow(); ACT.difficulty() }); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/${tag}_5_difficulty.png` });
    await p.evaluate(() => { closeModalNow(); S.stats.infested = 4; S.stats.kills = 140; achCheck(); achModal() }); await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/${tag}_6_achievements.png` });
    // 3. a run with stat points: stamina and stealth
    const run = await p.evaluate(async () => {
      closeModalNow(); const s = S.surv[0]; s.pts = 4; ['end', 'end', 'stl', 'aim'].forEach(k => statUp(s, k)); s.ran = false; s.fat = 0;
      startRun({ mode: 'quick', loc: Object.keys(LOCS).find(k => LOCS[k].r === 'valley'), who: s, van: false });
      await new Promise(r => setTimeout(r, 2500));
      const z = RUN.zs[0]; return { stMax: RUN.P.stMax, st: RUN.P.st, stealth: stealthMul(s), zdmg: z && z.dmg, acc: gunAcc() };
    });
    ok(run.stMax === 130, 'stamina max with 3 endurance: ' + run.stMax);
    ok(Math.abs(run.stealth - .92) < 1e-9, 'stealth sight multiplier ' + run.stealth);
    await p.screenshot({ path: `${OUT}/${tag}_7_run.png` });
    const zN = await p.evaluate(() => { const z = makeZ('hollow', 0, 0, 0); return z.dmg });
    const zH = await p.evaluate(() => { S.diff = 'hard'; const z = makeZ('hollow', 0, 0, 0); S.diff = 'normal'; return z.dmg });
    ok(Math.abs(zH / zN - 1.4) < .01, 'hard zombies hit 1.4x');
    await p.evaluate(() => endRun('home')); await p.waitForTimeout(300); await p.evaluate(() => closeModalNow());
    // 4. a new community: difficulty choice
    await p.evaluate(() => { ACT.quit() }); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${tag}_8_title.png` });
    await p.click('[data-a=newgame]'); await p.waitForTimeout(200);
    await p.click('#m-btns .btn.red'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${tag}_9_newgame_difficulty.png` });
    await p.click('#m-btns .btn:nth-child(3)'); await p.waitForTimeout(500);
    const nd = await p.evaluate(() => ({ diff: S.diff, rise: hordeRise(), day: S.day }));
    ok(nd.diff === 'hard' && nd.day === 1, 'new community on Hard, horde rise ' + nd.rise);
    ok(!!(await p.evaluate(() => ACH.day30)), 'achievements survive a new community');
    ok(!errs.length, 'no page errors ' + errs.join(' | '));
    await ctx.close();
  }
  await b.close();
})();
