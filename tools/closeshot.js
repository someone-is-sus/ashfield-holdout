const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 }, deviceScaleFactor: 2 })).newPage();
  for (const [q, n] of [['', 'day'], ['&night=1', 'night']]) {
    await p.goto(`http://127.0.0.1:8792/sample/real.html?zoom=3.2&cx=60&cz=0${q}`); await p.waitForFunction(() => window.READY, null, { timeout: 120000 }); await p.waitForTimeout(3000);
    await p.screenshot({ path: `shots/real_close_${n}.png` });
  }
  await b.close();
})();
