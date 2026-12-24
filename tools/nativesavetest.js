// The save as the iPhone app keeps it: Capacitor Preferences (native storage) is faked with its own store that survives
// reloads and a cleared WebView. An older build makes the save, then the new build must offer Continue on the title, after
// a reopen, and after the WebView storage is wiped; a new community keeps the old one as a backup.
// Serve the project folder on port 8791 first. Put the older build at assets/_old.html (git show <rev>:assets/index.html).
// Usage: node tools/nativesavetest.js [page under test, default index.html]
const { chromium } = require('playwright-core');
const PAGE = process.argv[2] || 'index.html';
const BASE = 'http://127.0.0.1:8791/assets/';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const FAKE = () => {
  const P = 'NATIVE:'; // the fake native store sits in localStorage under its own prefix; wiping the WebView skips it
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {
    Haptics: { impact() {} },
    Preferences: {
      get: async ({ key }) => ({ value: localStorage.getItem(P + key) }),
      set: async ({ key, value }) => { localStorage.setItem(P + key, value) },
      remove: async ({ key }) => { localStorage.removeItem(P + key) } } } };
};
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(FAKE);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()) });
  const cont = async () => { await p.waitForTimeout(900); return p.evaluate(() => { const b = document.querySelector('#b-cont'); return b && !b.hidden ? b.textContent.trim() : null }) };
  // 1. the older build makes a day 42 save with a level 6 survivor, written to both stores
  await p.goto(BASE + '_old.html?notrailer'); await p.waitForTimeout(700);
  await p.evaluate(() => { localStorage.clear(); newGame(); S.day = 42; S.surv[0].xp = LVXP[5]; S.surv[0].first = 'Mara'; save() });
  await p.waitForTimeout(300);
  const nat = await p.evaluate(() => !!localStorage.getItem('NATIVE:ashfield-scratch-v1'));
  ok(nat, 'older build wrote the save to native storage');
  // 2. the update: the new build opens on the same storage
  await p.goto(BASE + PAGE + '?notrailer');
  let c = await cont(); ok(!!c && /Day 42/.test(c), 'after the update the title offers ' + c);
  // 3. close and reopen
  await p.reload(); c = await cont(); ok(!!c && /Day 42/.test(c), 'after reopening: ' + c);
  // 4. the WebView storage is wiped, only native storage is left
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (!k.startsWith('NATIVE:')) localStorage.removeItem(k) });
  await p.reload(); c = await cont(); ok(!!c && /Day 42/.test(c), 'after a wiped WebView: ' + c);
  // 5. continue loads the community with points for Mara's levels
  await p.click('#b-cont'); await p.waitForTimeout(400);
  const m = await p.evaluate(() => S && { day: S.day, pts: S.surv[0].pts, diff: S.diff });
  ok(m && m.day === 42 && m.pts === 5 && m.diff === 'normal', 'continue loads day 42, 5 points to spend, Normal: ' + JSON.stringify(m));
  // 6. starting a new community keeps the old one as a backup, in native storage too
  await p.evaluate(() => newGame('easy')); await p.waitForTimeout(300);
  const bk = await p.evaluate(() => { const t = localStorage.getItem('NATIVE:ashfield-scratch-v1-prev'); return t && JSON.parse(t).day });
  ok(bk === 42, 'the replaced day 42 community is kept as a backup (day ' + bk + ')');
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
})();
