// Walks through the game's screens at phone/tablet sizes and saves screenshots to tools/shots.
const { chromium } = require('playwright-core');
const sizes = { op: [832, 384, 3.75], tab: [1152, 720, 2.5], opp: [384, 832, 3.75] };
const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(sizes);
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const k of only) {
    const [w, h, d] = sizes[k];
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(1500);
    let n = 0; const shot = async (name) => { await p.screenshot({ path: `shots/${k}_${String(++n).padStart(2, '0')}_${name}.png` }); };
    const click = async (sel) => { await p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); }, sel); await p.waitForTimeout(500); };
    const modalOpen = () => p.evaluate(() => !document.querySelector('#modal').hidden);
    await shot('title');
    await click('[data-a=howto]'); await shot('howto'); await click('#m-btns button');
    await click('[data-a=newgame]'); await p.evaluate(() => { if (CUT.on) cutEnd() }); await p.waitForTimeout(300);
    for (let i = 0; i < 6 && await modalOpen(); i++) { await shot('modal' + i); await click('#m-btns button'); }
    for (const t of ['home', 'crew', 'gear', 'base', 'map', 'log']) { await click(`[data-a=tab][data-g=${t}]`); await shot('tab_' + t); }
    await click('[data-a=tab][data-g=crew]'); await click('[data-a=sendrun]'); await shot('sendrun'); await click('[data-a=explore]'); await shot('drive');
    for (let i = 0; i < 4 && await modalOpen(); i++) { await click('#m-btns button.pri, #m-btns button'); await p.waitForTimeout(800); await shot('after' + i); }
    await p.waitForTimeout(2500); await shot('run');
    await click('#b-bag'); await p.waitForTimeout(600); await shot('bag');
    await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(1200); await click('#b-cont');
    await p.evaluate(() => { const L = Object.keys(LOCS).find(k => LOCS[k].r === 'ashfield'); startRun({ mode: 'quick', loc: L, who: alive().find(s => !s.ran), van: false }); });
    await p.waitForTimeout(2500); for (let i = 0; i < 3 && await modalOpen(); i++) await click('#m-btns button'); await p.waitForTimeout(800); await shot('foot');
    await click('#b-pause'); await shot('pause');
    await c.close();
    console.log(k, 'shots', n, 'errors', errs.slice(0, 5));
  }
  await b.close();
})();
