import os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def ed(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:90])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)


# ---------- data: regions, places ----------
p = 'game/p2.js'
s = open(p, encoding='utf-8').read()
a = s.index('const REGIONS={')
b = s.index('/* x,y are positions')
s = s[:a] + """const REGIONS={
  valley:{n:'Ashfield Valley',sn:'The valley',type:'wild',dg:0,d:'Fields, forest and back roads between home and the towns'},
  ashfield:{n:'Ashfield',type:'town',w:96,h:74,dg:0,d:'Home town: farms, a river, houses and the rail yard'},
  bramwell:{n:'Bramwell',type:'town',w:82,h:62,dg:1,d:'A river town down Route 9, bigger and much more dangerous'},
  cedar:{n:'Cedar Falls',type:'town',w:82,h:62,dg:2,d:'A logging town past Pinecrest Pass, under the dam where the rot began'},
};
const REGION_ORDER=['valley','ashfield','bramwell','cedar'];
""" + s[b:]
s = s.replace("truckstop:{r:'hwy1',", "truckstop:{r:'valley',").replace("in:['fridge','shelf','toolbox'],x:50,y:30},", "in:['fridge','shelf','toolbox'],x:44,y:42},", 1)
s = s.replace("lodge:{r:'hwy2',", "lodge:{r:'valley',")
s = s.replace("in:['cabinet','desk','fridge','locker'],x:50,y:30},\n  dam:", "in:['cabinet','desk','fridge','locker'],x:68,y:31},\n  dam:")
open(p, 'w', encoding='utf-8').write(s)
assert "x:44,y:42" in s and "x:68,y:31" in s

ed('game/p5c.js', [("[[66,60],[74,52],[80,40],[86,28],[92,18],[95,14]]],", "[[66,60],[74,52],[80,40],[86,28],[92,18],[95,14]],[[50,53],[51,48]],[[80,40],[76,41]]],"),
                   ("||trees>3400)continue;", "||trees>2600)continue;")])

# ---------- runs: the area loader ----------
p = 'game/p6.js'
s = open(p, encoding='utf-8').read()
a = s.index('function loadArea(r,arrive){')
b = s.index('/* ---- helpers ---- */')
s = s[:a] + r"""function loadArea(r,arrive,van){
  RUN.areas=RUN.areas||{};
  if(RUN.M&&RUN.region&&RUN.M.region===RUN.region){RUN.areas[RUN.region]={M:RUN.M,zs:RUN.zs,nests:RUN.nests,drops:RUN.drops,npcs:RUN.npcs||[]};
    if(!RUN.inVan&&RUN.carRegion===RUN.region&&!RUN.car.away)RUN.carPos={x:RUN.car.x,y:RUN.car.y,a:RUN.car.a}}
  RUN.region=r;RUN.tier=tierFor(r);S.visited[r]=1;RUN.fires=[];RUN.gas=[];RUN.projs=[];RUN.parts=[];
  const A=RUN.areas[r];let M;
  if(A){M=A.M;RUN.zs=A.zs;RUN.nests=A.nests;RUN.drops=A.drops;RUN.npcs=A.npcs}
  else{RUN.npcs=[];RUN.zs=[];RUN.nests=[];RUN.drops=[];
    const g=r==='valley'?genValley():genTown(r);M=g.M;M.region=r;
    if(r!=='valley'){M.gate={x:M.home.x,y:M.home.y};M.home=null;M.exits={};for(let j=M.mainY-1;j<=M.mainY+3;j++)tset(M,M.w-1,j,4)}
    RUN.M=M;for(const k in g.placedLoc)storyHooks(M,k,[g.placedLoc[k]]);
    if(r==='valley'){populateValley(M);for(let i=0;i<RI(1,3);i++)addNPC(M,randomOpen(M,M.home,20*T,true),pick(regionLocs('valley')),null)}
    else{populate(M,Math.round(M.w*M.h/105*(1+.08*RUN.tier)*(RUN.night?1.3:1)),RUN.tier,M.gate);for(let i=0;i<RI(1,2);i++)addNPC(M,randomOpen(M,M.gate,14*T,true),pick(regionLocs(r)),null)}
    buildSolidGrid(M)}
  RUN.M=M;
  let cx,cy,ca=0;
  if(arrive==='home'){cx=M.home.x+40;cy=M.home.y;}
  else if(arrive.startsWith('gate:')){const gt=M.gates.find(q=>q.r===arrive.slice(5))||M.gates[0];cx=gt.x;cy=gt.y+1.5*T;ca=Math.PI/2}
  else{cx=M.gate.x+2.5*T;cy=M.gate.y}
  if(!RUN.car)RUN.car={x:cx,y:cy,a:ca,spd:0,hp:S.van.hp,horn:0};
  if(van&&RUN.car.hp>0){Object.assign(RUN.car,{x:cx,y:cy,a:ca,spd:0,away:false});RUN.carRegion=r;RUN.inVan=true;RUN.P.x=cx;RUN.P.y=cy+30}
  else{RUN.inVan=false;
    if(arrive==='home'){RUN.carRegion=r;RUN.carPos={x:M.home.x+70,y:M.home.y-50,a:0}}
    if(RUN.carRegion===r&&RUN.carPos&&RUN.car.hp>0)Object.assign(RUN.car,RUN.carPos,{spd:0,away:false});else Object.assign(RUN.car,{x:-1e5,y:-1e5,spd:0,away:true});
    RUN.P.x=cx;RUN.P.y=cy+(arrive==='home'?30:0);resolveCircle(RUN.P,12,M)}
  RUN.flow=null;
}
""" + s[b:]
s = s.replace("region:o.mode==='quick'?LOCS[o.loc].r:(o.region||'ashfield')", "region:o.mode==='quick'?LOCS[o.loc].r:(o.region||'valley')")
s = s.replace("else{loadArea(RUN.region,'home');if(!o.van){RUN.inVan=false;const h=RUN.M.home;RUN.P.x=h.x;RUN.P.y=h.y+40;resolveCircle(RUN.P,12,RUN.M)}}", "else loadArea('valley','home',!!o.van);")
assert "else loadArea('valley','home',!!o.van);" in s
# context actions: gates, leaving town, getting home. No more van teleports.
s = s.replace("""    if(M.exits&&M.exits.e&&REGIONS[RUN.region].next&&c.x>(M.w-3)*T)return {t:'To '+(REGIONS[REGIONS[RUN.region].next].sn||REGIONS[REGIONS[RUN.region].next].n),ic:'car',f:()=>travel('e')};
    if(M.exits&&M.exits.w&&REGIONS[RUN.region].prev&&c.x<3*T)return {t:'To '+(REGIONS[REGIONS[RUN.region].prev].sn||REGIONS[REGIONS[RUN.region].prev].n),ic:'car',f:()=>travel('w')};
    if(RUN.region==='ashfield'&&hyp(c.x-RUN.M.home.x,c.y-RUN.M.home.y)<3*T)return {t:'Drive home',ic:'home',f:()=>endRun('home')};""",
"""    for(const g of M.gates||[])if(hyp(c.x-g.x,c.y-g.y)<3.2*T)return {t:'Enter '+REGIONS[g.r].n,ic:'map',f:()=>goArea(g.r)};
    if(M.gate&&hyp(c.x-M.gate.x,c.y-M.gate.y)<3.5*T)return {t:'Leave '+REGIONS[RUN.region].n,ic:'map',f:()=>goArea('valley')};
    if(M.home&&hyp(c.x-M.home.x,c.y-M.home.y)<3*T)return {t:'Drive home',ic:'home',f:()=>endRun('home')};""")
s = s.replace("""  else{const c=RUN.car;if(c.hp>0){const e=hyp(c.x-P.x,c.y-P.y);if(e<62)cand(e-20,{t:'Get in',ic:'car',f:()=>getIn()})}
    if((c.hp<=0||!RUN.van)&&RUN.region==='ashfield'&&RUN.M.home){const e=hyp(RUN.M.home.x-P.x,RUN.M.home.y-P.y);if(e<70)cand(e-30,{t:'Walk home',ic:'home',f:()=>endRun('home')})}}""",
"""  else{const c=RUN.car,M=RUN.M;if(c.hp>0&&!c.away){const e=hyp(c.x-P.x,c.y-P.y);if(e<62)cand(e-20,{t:'Get in',ic:'car',f:()=>getIn()})}
    for(const g of M.gates||[]){const e=hyp(g.x-P.x,g.y-P.y);if(e<80)cand(e-30,{t:'Enter '+REGIONS[g.r].n,ic:'map',f:()=>goArea(g.r)})}
    if(M.gate){const e=hyp(M.gate.x-P.x,M.gate.y-P.y);if(e<90)cand(e-30,{t:'Leave '+REGIONS[RUN.region].n,ic:'map',f:()=>goArea('valley')})}
    if(M.home){const e=hyp(M.home.x-P.x,M.home.y-P.y);if(e<70)cand(e-30,{t:'Walk home',ic:'home',f:()=>endRun('home')})}}""")
assert "goArea('valley')" in s and "t:'Walk home'" in s
s = s.replace("msg('The van is wrecked! Walk to the home marker in the west.',4)", "msg(RUN.region==='valley'?'The van is wrecked! Walk home to the farmhouse.':'The van is wrecked! Walk out through the town gate and home.',4)")
open(p, 'w', encoding='utf-8').write(s)

# ---------- HUD: the van no longer has a 'drive home' jump ----------
ed('game/p8.js', [
    ("holdBtn('#b-shoot',()=>{if(!RUN)return;if(RUN.inVan)homeFromVan();else RUN.in.shoot=true}", "holdBtn('#b-shoot',()=>{if(!RUN||RUN.inVan)return;RUN.in.shoot=true}"),
    ("if(k==='k'){if(RUN.inVan){if(!e.repeat)homeFromVan()}else RUN.in.shoot=true}", "if(k==='k'){if(!RUN.inVan)RUN.in.shoot=true}"),
    ("sh.innerHTML=RUN.inVan?ic('home')+'Home':ic('shoot')+", "sh.hidden=RUN.inVan;sh.innerHTML=ic('shoot')+"),
])

# ---------- drawing: labels, markers, minimap ----------
ed('game/p7.js', [
    ("  if(M.home&&RUN.mode!=='quick'&&inV(M.home.x,M.home.y)){bubble(c,M.home.x,M.home.y-50,'Home',t,'#ffcf4a')}",
     "  if(M.home&&RUN.mode!=='quick'&&inV(M.home.x,M.home.y)){bubble(c,M.home.x,M.home.y-50,'Home',t,'#ffcf4a')}\n  for(const g of M.gates||[])if(inV(g.x,g.y))bubble(c,g.x,g.y-60,REGIONS[g.r].n,t,'#cfe4ff');\n  if(M.gate&&inV(M.gate.x,M.gate.y))bubble(c,M.gate.x+40,M.gate.y-50,'To the valley',t,'#cfe4ff');"),
    ("else{if(!RUN.inVan&&RUN.car.hp>0)marks.push(", "else{if(!RUN.inVan&&RUN.car.hp>0&&!RUN.car.away)marks.push("),
    ("  if(!RUN.van&&!RUN.inVan&&RUN.M.home&&RUN.region==='ashfield')marks.push([RUN.M.home.x,RUN.M.home.y,'#ffcf4a','home']);\n", ""),
    ("  if(M.exits&&M.exits.e&&REGIONS[RUN.region].next)dot(M.exits.e.x-8,M.exits.e.y,'#fff',3.5);\n  if(M.exits&&M.exits.w&&REGIONS[RUN.region].prev)dot(M.exits.w.x+8,M.exits.w.y,'#fff',3.5);\n",
     "  for(const g of M.gates||[])dot(g.x,g.y,'#cfe4ff',4);if(M.gate)dot(M.gate.x+8,M.gate.y,'#cfe4ff',4);\n"),
    ("  if(RUN.car)dot(RUN.car.x,RUN.car.y,'#4fb3a6',3.5);", "  if(RUN.car&&!RUN.car.away)dot(RUN.car.x,RUN.car.y,'#4fb3a6',3.5);"),
    ("for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++){g.fillStyle=C[M.t[j*M.w+i]];g.fillRect(i*s,j*s,s+.5,s+.5)}MM.s=s;",
     "for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++){g.fillStyle=C[M.t[j*M.w+i]];g.fillRect(i*s,j*s,s+.5,s+.5)}if(M.valley){g.fillStyle='#4c8f45';for(const o of M.solids)if(o.k==='tree')g.fillRect(o.x/T*s-.6,o.y/T*s-.6,1.6,1.6)}MM.s=s;"),
])
ed('game/p7c.js', [
    ("  if(M.home&&RUN.mode!=='quick'){const [a,b]=P3(M.home.x,M.home.y,40);if(on(a,b))bubble(c,a,b,'Home',t,'#ffcf4a')}",
     "  if(M.home&&RUN.mode!=='quick'){const [a,b]=P3(M.home.x,M.home.y,40);if(on(a,b))bubble(c,a,b,'Home',t,'#ffcf4a')}\n  for(const g of M.gates||[]){const [a,b]=P3(g.x,g.y,60);if(on(a,b))bubble(c,a,b,REGIONS[g.r].n,t,'#cfe4ff')}\n  if(M.gate){const [a,b]=P3(M.gate.x+40,M.gate.y,50);if(on(a,b))bubble(c,a,b,'To the valley',t,'#cfe4ff')}"),
])
print('ok')
