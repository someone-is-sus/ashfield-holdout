import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def ed(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:90])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)


ed('game/p2.js', [
    # steeper, non-linear level curve
    ("const LVXP=[0,15,40,80,130,190,260,340,430,530];", "const LVXP=[0,20,55,110,190,300,440,620,850,1150];"),
    # melee: per-hit damage climbs with rarity, damage per second stays in a narrow band (2.4 to 3.2)
    ("bat:{n:'Baseball bat',dmg:1.1,cd:.46,", "bat:{n:'Baseball bat',dmg:1.2,cd:.46,"),
    ("crowbar:{n:'Crowbar',dmg:1.15,cd:.4,", "crowbar:{n:'Crowbar',dmg:1.05,cd:.4,"),
    ("machete:{n:'Machete',dmg:1.3,cd:.34,", "machete:{n:'Machete',dmg:1.05,cd:.35,"),
    ("axe:{n:'Fire axe',dmg:1.75,cd:.6,", "axe:{n:'Fire axe',dmg:1.85,cd:.6,"),
    ("sledge:{n:'Sledgehammer',dmg:2.3,cd:.86,", "sledge:{n:'Sledgehammer',dmg:2.5,cd:.86,"),
    # guns
    ("revolver:{n:'Revolver',dmg:1.75,cd:.7,", "revolver:{n:'Revolver',dmg:1.85,cd:.7,"),
    ("rifle:{n:'Hunting rifle',dmg:2.8,cd:1.15,", "rifle:{n:'Hunting rifle',dmg:2.6,cd:1.15,"),
    ("crossbow:{n:'Crossbow',dmg:1.6,cd:1,", "crossbow:{n:'Crossbow',dmg:1.8,cd:1,"),
    # armour: smaller steps, because the hero's own defence now adds on top
    ("hoodie:{n:'Padded hoodie',dr:.07,", "hoodie:{n:'Padded hoodie',dr:.06,"),
    ("leather:{n:'Leather jacket',dr:.12,", "leather:{n:'Leather jacket',dr:.1,"),
    ("moto:{n:'Motorcycle jacket',dr:.17,", "moto:{n:'Motorcycle jacket',dr:.15,"),
    ("hazmat:{n:'Hazmat suit',dr:.1,", "hazmat:{n:'Hazmat suit',dr:.08,"),
    ("firecoat:{n:'Firefighter coat',dr:.18,", "firecoat:{n:'Firefighter coat',dr:.16,"),
    ("riot:{n:'Riot vest',dr:.28,", "riot:{n:'Riot vest',dr:.22,"),
    ("tactical:{n:'Tactical armor',dr:.33,", "tactical:{n:'Tactical armor',dr:.27,"),
    ("plate:{n:'Army plate carrier',dr:.38,", "plate:{n:'Army plate carrier',dr:.32,"),
])
ed('game/p3.js', [
    ("function maxHp(s){return 100+(hasT(s,'firefighter')?20:0)-(hasT(s,'frail')?20:0)+4*(lvl(s)-1)}",
     "function maxHp(s){return 100+(hasT(s,'firefighter')?20:0)-(hasT(s,'frail')?20:0)+6*(lvl(s)-1)}\n"
     "/* hero stats: what level and skills add on top of gear */\n"
     "function heroDR(s){return .015*(lvl(s)-1)+.012*s.sk.fight}\n"
     "function totalDR(s){return Math.min(.6,ARMOR[s.gear.armor].dr+heroDR(s))}\n"
     "function meleeOf(s){const g=MELEE[s.gear.melee];return (14+2.5*s.sk.fight+1.8*(lvl(s)-1))*g.dmg*upgMul(s.gear.melee)*(hasT(s,'bruiser')?1.25:1)*(s.spec==='brawler'?1.3:1)*(leaderType()==='fight'?1.1:1)}\n"
     "function gunOf(s){const g=GUNS[s.gear.gun];return (26+4*s.sk.shoot+2*(lvl(s)-1))*g.dmg*upgMul(s.gear.gun)*(s.spec==='marksman'?1.3:1)}\n"
     "/* the dead get a little tougher with the hero who meets them (sub-linear) */\n"
     "function zLvlMul(L,k){return 1+k*Math.pow(Math.max(0,L-1),.85)}"),
    ("if(s.sk[k]>=5)return;s.skx[k]+=n;const need=10+8*s.sk[k];", "if(s.sk[k]>=5)return;s.skx[k]+=n;const need=14+12*s.sk[k];"),
    ("function upgMul(k){return 1+.15*(S.upg[k]||0)}", "function upgMul(k){return 1+.1*(S.upg[k]||0)}"),
])
ed('game/p5.js', [
    ("  const hp=Z.hp*(1+.15*tier)*(elite?1.8:1)*(o.hpMul||1);\n",
     "  const L=RUN&&RUN.who?lvl(RUN.who):1;\n  const hp=Z.hp*(1+.15*tier)*zLvlMul(L,.08)*(elite?1.8:1)*(o.hpMul||1);\n"),
    ("dmg:Z.dmg*(1+.1*tier)*(elite?1.3:1),", "dmg:Z.dmg*(1+.1*tier)*zLvlMul(L,.05)*(elite?1.3:1),"),
])
ed('game/p6.js', [
    ("function meleeDmg(){const s=RUN.who,g=MELEE[s.gear.melee];return (16+4*s.sk.fight+1.5*(lvl(s)-1))*g.dmg*upgMul(s.gear.melee)*(hasT(s,'bruiser')?1.25:1)*(s.spec==='brawler'?1.35:1)*(leaderType()==='fight'?1.1:1)}",
     "function meleeDmg(){return meleeOf(RUN.who)}"),
    ("function gunDmg(){const s=RUN.who,g=GUNS[s.gear.gun];return (28+6*s.sk.shoot+2*(lvl(s)-1))*g.dmg*upgMul(s.gear.gun)*(s.spec==='marksman'?1.35:1)}",
     "function gunDmg(){return gunOf(RUN.who)}"),
    ("  dmg*=1-ar.dr;P.hp-=dmg;", "  dmg*=1-totalDR(RUN.who);P.hp-=dmg;"),
    ("P.hp-=6*dt*(1-ARMOR[RUN.who.gear.armor].dr);", "P.hp-=6*dt*(1-totalDR(RUN.who));"),
    # fewer, smaller finds
    ("let n=weighted({0:2,1:5,2:3});n=+n;", "let n=weighted({0:3,1:6,2:2});n=+n;"),
    ("for(let i=0;i<n;i++){const r=weighted(mix);out.push({k:'res',r,n:RI(2,4)+bonus+", "for(let i=0;i<n;i++){const r=weighted(mix);out.push({k:'res',r,n:RI(1,3)+bonus+"),
    ("  for(const k in C.sp){let p=C.sp[k];if(k==='armor')p*=ax;", "  for(const k in C.sp){let p=C.sp[k]*.75;if(k==='armor')p*=ax;"),
    ("else if(heavy?Math.random()<.45:Math.random()<.08)items.push(randDrop());", "else if(heavy?Math.random()<.35:Math.random()<.05)items.push(randDrop());"),
    ("return {k:'res',r:res,n:RI(2,4)+(REGIONS[RUN.region].dg||0)}", "return {k:'res',r:res,n:RI(1,3)+(REGIONS[RUN.region].dg||0)}"),
    # slower XP: half a point per kill and per search
    ("const xp=(how==='abandon'?0:6)+RUN.kills+RUN.searches+RUN.nestXP+RUN.bossXP;",
     "const xp=(how==='abandon'?0:4)+Math.round(RUN.kills*.5)+Math.round(RUN.searches*.5)+RUN.nestXP+RUN.bossXP;"),
])
# hero card: show what the stats add up to
ed('game/p4.js', [
    ("  <div class=\"skills\">${Object.keys(SKILLS).map(",
     "  <div class=\"hstats\"><span>${ic('strike')}Melee <b>${Math.round(meleeOf(s))}</b></span><span>${ic('shoot')}Gun <b>${Math.round(gunOf(s))}</b></span><span>${ic('shield')}Defence <b>${Math.round(totalDR(s)*100)}%</b></span><span>${ic('meds')}Health <b>${mh}</b></span></div>\n  <div class=\"skills\">${Object.keys(SKILLS).map("),
])
ed('game/p1.html', [
    ('.bdet{', '.hstats{display:flex;flex-wrap:wrap;gap:5px}.hstats span{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:800;padding:2px 8px;border-radius:10px;background:var(--cream-2);color:var(--ink-2)}.hstats svg{width:14px;height:14px}.hstats b{font-family:var(--f-d);color:var(--ink);font-size:14px}\n.bdet{'),
])
print('ok')
