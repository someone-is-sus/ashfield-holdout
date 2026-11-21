import os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def ed(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)


# goals: [text, done(), progress()->[cur,max] optional]. cs(k) counts a stat since the chapter began.
G = {
0: """[['Complete 3 runs',()=>S.stats.runs>=3,()=>[S.stats.runs,3]],['Search 10 containers',()=>cs('searches')>=10,()=>[cs('searches'),10]],['Kill 15 of the dead',()=>cs('kills')>=15,()=>[cs('kills'),15]],['Finish building any facility',()=>!!S.story.built],['Grow food: build a garden or a kitchen',()=>S.fac.garden>0||S.fac.kitchen>0],['Stock up 25 food',()=>S.res.food>=25,()=>[S.res.food,25]],['Have 4 survivors',()=>alive().length>=4,()=>[alive().length,4]]]""",
1: """[['Build a workshop',()=>S.fac.workshop>0],['Craft a piece of gear at the workshop',()=>cs('crafted')>=1],['Build a radio station',()=>S.fac.radio>0],["Find Dr. Okoro's notes at St. Brigid Clinic",()=>!!S.story.notes],['Find 2 notes other survivors left behind',()=>S.journal.notes.length>=2,()=>[S.journal.notes.length,2]],['Promote someone to Citizen (level 3)',()=>alive().some(s=>lvl(s)>=3)],['Move the community to the grain warehouse',()=>BASE_ORDER.indexOf(S.base)>=1]]""",
2: """[['Kill a plague-carrier and bring back a sample',()=>!!S.story.sample],['Have a Medic in the community',()=>hasSpec('medic')],['Build an infirmary',()=>S.fac.infirmary>0],['Claim an outpost',()=>outposts().length>0],['Kill 40 of the dead this chapter',()=>cs('kills')>=40,()=>[cs('kills'),40]],['Keep 40 ammo in stock',()=>S.res.ammo>=40,()=>[S.res.ammo,40]],['Have 5 survivors',()=>alive().length>=5,()=>[alive().length,5]]]""",
3: """[['Burn 3 rot nests this chapter',()=>S.nestsBurned-S.story.n0>=3,()=>[S.nestsBurned-S.story.n0,3]],['Build a watchtower or a fortified fence',()=>S.fac.tower>0||S.fac.fence>0],['Craft 3 pieces of gear this chapter',()=>cs('crafted')>=3,()=>[cs('crafted'),3]],['Promote someone to Veteran (level 5)',()=>alive().some(s=>lvl(s)>=5)],['Have 3 different specialists',()=>new Set(alive().map(s=>s.spec).filter(Boolean)).size>=3,()=>[new Set(alive().map(s=>s.spec).filter(Boolean)).size,3]],['Raise morale to 65',()=>S.morale>=65,()=>[S.morale,65]]]""",
4: """[['Build a generator',()=>S.fac.generator>0],['Bring the fence or the watchtower to level 2',()=>S.fac.fence>=2||S.fac.tower>=2],['Hold 2 outposts',()=>outposts().length>=2,()=>[outposts().length,2]],['Move the community to Pine Ridge Motel',()=>BASE_ORDER.indexOf(S.base)>=2],['Choose a leader',()=>!!leader()],['Destroy the mother nest at Ashfield Rail Yard',()=>!!S.story.mother]]""",
5: """[['Drive the Route 9 highway to Bramwell',()=>!!S.visited.bramwell],["Recover Varga's lab records at Bramwell General Hospital",()=>!!S.story.records],['Search 25 containers this chapter',()=>cs('searches')>=25,()=>[cs('searches'),25]],['Kill 60 of the dead this chapter',()=>cs('kills')>=60,()=>[cs('kills'),60]],['Hold 3 outposts',()=>outposts().length>=3,()=>[outposts().length,3]],['Grow the community to 6 survivors',()=>alive().length>=6,()=>[alive().length,6]]]""",
6: """[['Reach Cedar Falls through Pinecrest Pass',()=>!!S.visited.cedar],['Outfit someone in a riot vest or better',()=>alive().some(s=>['riot','tactical','plate'].includes(s.gear.armor))],['Have 6 molotovs ready',()=>S.molo>=6,()=>[S.molo,6]],['Kill 100 of the dead this chapter',()=>cs('kills')>=100,()=>[cs('kills'),100]],['Have a Legend (level 9) in the community',()=>alive().some(s=>lvl(s)>=9)],['Destroy the source hive at Cedar Falls Dam',()=>!!S.story.source]]""",
}
p = 'game/p2.js'
s = open(p, encoding='utf-8').read()
start = s.index('const STORY=[')
end = s.index('const RADIO_LOGS')
body = s[start:end]
parts = re.split(r'(goals:\[)', body)
# parts: [pre, 'goals:[', rest0, 'goals:[', rest1, ...]
out = parts[0]
for i in range(7):
    rest = parts[2 + 2 * i]
    # rest begins right after 'goals:[' ; find the matching end of the goals array: '],reward:'
    j = rest.index('],reward:')
    out += 'goals:' + G[i] + rest[j + 1:]
s = s[:start] + out + s[end:]
s = s.replace("farm:{n:'The farmhouse',where:'on Mill Road',plots:4,", "farm:{n:'The farmhouse',where:'on Mill Road',plots:3,")
s = s.replace("coop:{n:'The grain warehouse',where:'by the Grain Co-op',plots:6,beds:2,def:15,cost:120,", "coop:{n:'The grain warehouse',where:'by the Grain Co-op',plots:5,beds:2,def:15,cost:80,ch:1,")
s = s.replace("motel:{n:'Pine Ridge Motel',where:'out on the ridge',plots:8,beds:4,def:30,cost:260,", "motel:{n:'Pine Ridge Motel',where:'out on the ridge',plots:8,beds:4,def:30,cost:180,ch:4,")
open(p, 'w', encoding='utf-8').write(s)

ed('game/p3.js', [
    ("function moveBase(k){const B=BASES[k];if(S.infl<B.cost||", "function moveBase(k){const B=BASES[k];if(S.infl<B.cost||S.chapter<(B.ch||0)||"),
    ("function startChapter(c){\n", "function startChapter(c){\n  S.story.c0={...S.stats};\n"),
])
ed('game/p6.js', [
    ("c.searched=true;c.items=rollLoot(c);RUN.searches++;", "c.searched=true;c.items=rollLoot(c);RUN.searches++;S.stats.searches=(S.stats.searches||0)+1;"),
])
ed('game/p4.js', [
    ("""<ul class="goals">${C.goals.map(g=>{let ok=false;try{ok=g[1]()}catch(e){}return `<li class="${ok?'ok':''}">${esc(g[0])}${g[0].startsWith('Burn 3')?` (${Math.max(0,S.nestsBurned-S.story.n0)}/3)`:''}</li>`}).join('')}</ul>""",
     """<div class="gprog"><i style="width:${Math.round(goalsDone(C)/C.goals.length*100)}%"></i><span>${goalsDone(C)} of ${C.goals.length} goals</span></div><ul class="goals">${C.goals.map(g=>{let ok=false;try{ok=g[1]()}catch(e){}let pr='';if(!ok&&g[2]){try{const [a,b]=g[2]();pr=` <span class="gp">${Math.max(0,Math.min(a,b))}/${b}</span>`}catch(e){}}return `<li class="${ok?'ok':''}">${esc(g[0])}${pr}</li>`}).join('')}</ul>"""),
    ("""return `<div class="item"><div><b>${B.n}</b> <small>${B.where}</small><br><small>${B.plots} plots, +${B.beds} beds, +${B.def} defense</small></div>${k===S.base?'<span class="pill ok">Home</span>':i<cur?'<span class="pill">Left behind</span>':`<button class="btn sm" data-a="move" data-g="${k}" ${S.infl<B.cost?'disabled':''}>${B.cost} influence</button>`}</div>`}""",
     """return `<div class="item"><div><b>${B.n}</b> <small>${B.where}</small><br><small>${B.plots} building plots, +${B.beds} beds, +${B.def} defense${B.ch&&S.chapter<B.ch?` · <b>opens in chapter ${B.ch+1}</b>`:''}</small></div>${k===S.base?'<span class="pill ok">Home</span>':i<cur?'<span class="pill">Left behind</span>':`<button class="btn sm" data-a="move" data-g="${k}" ${S.infl<B.cost||S.chapter<(B.ch||0)?'disabled':''}>${B.cost} influence</button>`}</div>`}"""),
])
ed('game/p9.js', [
    ("""<div class="eyebrow">Chapter ${Math.min(7,S.chapter+1)} of 7${C?' · '+esc(C.t):''}</div>""",
     """<div class="eyebrow">Chapter ${Math.min(7,S.chapter+1)} of 7${C?' · '+esc(C.t)+` · ${goalsDone(C)}/${C.goals.length} goals`:''}</div>"""),
])
ed('game/p1.html', [
    ('.bdet{', '.gprog{position:relative;height:18px;border:2px solid var(--ink);border-radius:9px;background:#fff;overflow:hidden}.gprog i{position:absolute;inset:0 auto 0 0;background:var(--green)}.gprog span{position:relative;display:block;text-align:center;font-size:11.5px;font-weight:800;line-height:14px}\n.goals .gp{font-family:var(--f-d);font-weight:600;color:var(--ink-2);margin-left:4px}\n.bdet{'),
])
print('ok')
