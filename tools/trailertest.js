// Screenshots of the launch trailer, one per shot, in portrait and landscape: node tools/trailertest.js (serve the repo on :8765 first)
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--autoplay-policy=no-user-gesture-required'] });
  for (const [name, w, h] of [['portrait', 390, 844], ['landscape', 844, 390]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
    await p.goto('http://127.0.0.1:8765/assets/index.html?trailer'); await p.waitForTimeout(1200);
    const marks = await p.evaluate(() => { let a = 0; return TRL_SHOTS.map(s => { const m = a + s[1] * .62; a += s[1]; return m }) });
    for (let i = 0; i < marks.length; i++) {
      await p.evaluate(t => { TRL.t = t }, marks[i]); await p.waitForTimeout(220);
      await p.screenshot({ path: `tools/shots/trl_${name}_${i}.png` });
    }
    const st = await p.evaluate(() => ({ on: TRL.on, audio: AC && AC.state }));
    await p.click('.trl-skip'); await p.waitForTimeout(900);
    const after = await p.evaluate(() => ({ on: TRL.on, hidden: document.querySelector('#trl').hidden, title: !document.querySelector('#title').hidden }));
    await p.screenshot({ path: `tools/shots/trl_${name}_after.png` });
    console.log(name, JSON.stringify(st), JSON.stringify(after), errs.slice(0, 5));
  }
  await b.close();
})();
