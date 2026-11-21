const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ headless: false, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--headless=new'] });
  const p = await (await b.newContext({ viewport: { width: 832, height: 384 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/assets/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); document.querySelector('[data-a=newgame]').click(); });
  await p.waitForTimeout(300);
  const rows = await p.evaluate(() => {
    closeModalNow(); const out = [];
    const cases = [[1, 0, 'pipe', 'clothes', 0, 0], [3, 1, 'bat', 'hoodie', 1, 1], [5, 2, 'machete', 'leather', 1, 2], [7, 3, 'axe', 'moto', 2, 3], [10, 5, 'axe', 'tactical', 3, 5], [10, 5, 'sledge', 'plate', 3, 5]];
    for (const [L, sk, mel, arm, up, tier] of cases) {
      const s = genSurvivor({ lv: L }); s.traits = []; s.spec = null; s.sk = { fight: sk, shoot: sk, scav: sk }; s.gear = { melee: mel, gun: 'pistol', armor: arm, bag: 'satchel' }; S.upg = { [mel]: up };
      RUN = { who: s, tier }; const z = n => makeZ(n, 0, 0, tier, { elite: false });
      const md = meleeOf(s), h = z('hollow'), br = z('brute'), dr = totalDR(s);
      out.push({ L, weapon: mel + '+' + up, armor: arm, tier, melee: Math.round(md), gun: Math.round(gunOf(s)), def: Math.round(dr * 100) + '%', hp: maxHp(s),
        hollowHits: Math.ceil(h.hp / md), bruteHits: Math.ceil(br.hp / md), hollowBitesToDie: Math.ceil(maxHp(s) / (h.dmg * (1 - dr))), bruteHitsToDie: Math.ceil(maxHp(s) / (br.dmg * (1 - dr))) });
    }
    RUN = null; return out;
  });
  console.table(rows); console.log(errs); await b.close();
})();
