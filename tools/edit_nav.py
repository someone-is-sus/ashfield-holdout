import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def ed(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)


ed('game/p6.js', [
    ("cap:carryCap(s,o.mode==='quick'?o.van:true)", "cap:carryCap(s,!!o.van),dest:o.dest||null,arrived:0"),
    ("    if(o.mode==='quick')setupQuick(o.loc);else loadArea(RUN.region,'home');\n",
     "    if(o.mode==='quick')setupQuick(o.loc);else{loadArea(RUN.region,'home');if(!o.van){RUN.inVan=false;const h=RUN.M.home;RUN.P.x=h.x;RUN.P.y=h.y+40;resolveCircle(RUN.P,12,RUN.M)}}\n"),
    ("$('#ld-t').textContent=o.mode==='quick'?LOCS[o.loc].n:'Exploring '+REGIONS[RUN.region].n;",
     "$('#ld-t').textContent=o.mode==='quick'?LOCS[o.loc].n:o.dest?(o.van?'Driving to ':'Walking to ')+LOCS[o.dest].n:'Exploring '+REGIONS[RUN.region].n;"),
    ("msg(RUN.mode==='quick'?`${LOCS[RUN.loc].n}. ${TODS[RUN.tod].n}.`:`${REGIONS[RUN.region].n}. ${TODS[RUN.tod].n}.`,3)",
     "msg(RUN.mode==='quick'?`${LOCS[RUN.loc].n}. ${TODS[RUN.tod].n}.`:RUN.dest?`${TODS[RUN.tod].n}. Follow the arrow to ${LOCS[RUN.dest].n}.`:`${REGIONS[RUN.region].n}. ${TODS[RUN.tod].n}.`,3.5)"),
    ("RUN.cap=carryCap(s,RUN.mode==='quick'?RUN.van:true);", "RUN.cap=carryCap(s,RUN.van);"),
    ("    if(c.hp<=0&&RUN.M.home){const e=hyp(RUN.M.home.x-P.x,RUN.M.home.y-P.y);if(e<70)cand(e-30,{t:'Walk home',ic:'home',f:()=>endRun('home')})}}",
     "    if((c.hp<=0||!RUN.van)&&RUN.region==='ashfield'&&RUN.M.home){const e=hyp(RUN.M.home.x-P.x,RUN.M.home.y-P.y);if(e<70)cand(e-30,{t:'Walk home',ic:'home',f:()=>endRun('home')})}}"),
])
ed('game/p7.js', [
    ("  const o=tgt();for(const N of RUN.nests)",
     "  if(RUN.dest&&!RUN.arrived){const d=navPoint();if(d)marks.push([d.x,d.y,'#ff5fa2','flag'])}\n  if(!RUN.van&&!RUN.inVan&&RUN.M.home&&RUN.region==='ashfield')marks.push([RUN.M.home.x,RUN.M.home.y,'#ffcf4a','home']);\n  const o=tgt();for(const N of RUN.nests)"),
    ("  if(M.home)dot(M.home.x,M.home.y,'#ffcf4a',4);\n",
     "  if(M.home)dot(M.home.x,M.home.y,'#ffcf4a',4);\n  if(RUN.dest){const d=navPoint();if(d)dot(d.x,d.y,'#ff5fa2',5)}\n"),
])
ed('game/p4.js', [
    ("""<div class="row"><button class="btn pri" data-a="quick" data-g="van" ${S.res.fuel<fuel||S.van.hp<=0?'disabled':''}>${ic('car')}Drive (${fuel} fuel, carry ${carryCap(sel,true)})</button>${far?'':`<button class="btn" data-a="quick" data-g="foot">${ic('move')}On foot (carry ${carryCap(sel,false)})</button>`}</div>""",
     """<div class="row"><button class="btn pri" data-a="goto" data-g="van" ${S.res.fuel<1||S.van.hp<=0?'disabled':''}>${ic('car')}Drive there (carry ${carryCap(sel,true)} + trunk)</button>${far?'':`<button class="btn" data-a="goto" data-g="foot">${ic('move')}Walk there (carry ${carryCap(sel,false)})</button>`}</div><p class="muted" style="font-size:12.5px;font-weight:700">You leave from the base and follow the arrow. The van burns fuel as you drive${far?'. This place is in another town, so it means a highway trip':''}.</p>"""),
    ("""<button class="btn pri" data-a="explore" ${S.res.fuel<1||S.van.hp<=0?'disabled':''}>${ic('car')}Explore</button>""",
     """<div class="row"><button class="btn pri" data-a="explore" ${S.res.fuel<1||S.van.hp<=0?'disabled':''}>${ic('car')}Explore by van</button><button class="btn" data-a="walk">${ic('move')}Explore on foot</button></div><p class="muted" style="font-size:12.5px;font-weight:700">Or tap a place on the map below to pick a destination.</p>"""),
])
ed('game/p1.html', [
    ('<div id="rmsg" style="opacity:0"></div>', '<div id="nav" hidden></div><div id="rmsg" style="opacity:0"></div>'),
    ('.bdet{', """#nav{position:absolute;left:50%;top:calc(var(--st) + 62px);transform:translateX(-50%);display:flex;align-items:center;gap:7px;max-width:calc(100% - 32px);background:var(--paper);border:2.5px solid var(--ink);border-radius:20px;padding:3px 12px 3px 4px;font-weight:800;font-size:13.5px;box-shadow:0 3px 0 var(--ink);pointer-events:none;white-space:nowrap}
#nav i{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#ff5fa2;border:2px solid var(--ink);flex:none}#nav i svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
#nav span{overflow:hidden;text-overflow:ellipsis}#nav b{font-family:var(--f-d);color:#c2346f}#nav.arrived{padding-left:10px;background:#c7ef9e}#nav.arrived b{color:#3d8a22}
#run.hasnav #rmsg{top:calc(var(--st) + 104px)}
@media (min-width:640px){#nav{top:calc(var(--st) + 10px);max-width:42%}#run.hasnav #rmsg{top:calc(var(--st) + 54px)}}
.bdet{"""),
])
s = open('build.sh').read()
if 'p8d.js' not in s:
    s = s.replace('$G/p8c.js;', '$G/p8c.js $G/p8d.js;')
open('build.sh', 'w').write(s)
print('ok')
