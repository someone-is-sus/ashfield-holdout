const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 420, height: 300 } })).newPage();
  const arms = process.argv.slice(2);
  for (const [i, a] of arms.entries()) {
    await p.goto(`http://127.0.0.1:8792/sample/real.html?q=light&zoom=5&cx=-110&cz=70&arm=${a}`); await p.waitForFunction(() => window.READY, null, { timeout: 120000 }); await p.waitForTimeout(1500);
    await p.screenshot({ path: `shots/arm_${i}.png` });
  }
  await b.close();
})();
