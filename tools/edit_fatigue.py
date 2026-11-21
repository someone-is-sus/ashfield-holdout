import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def ed(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:90])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)


ed('game/p6.js', [
    ("P:{x:0,y:0,face:0,hp:s.hp,max:maxHp(s),st:100,", "P:{x:0,y:0,face:0,hp:s.hp,max:maxHp(s),st:100,fat:s.fat||0,"),
    ("if(P.moving){const sp=P.spd*(RUN.searching?.0:1)*m;", "if(P.moving){const sp=P.spd*(RUN.searching?.0:1)*m*fatSpd();"),
    ("P.st=Math.min(100,P.st+(hasT(s,'asthmatic')?13:22)*dt);", "P.st=Math.min(fatStCap(),P.st+(hasT(s,'asthmatic')?13:22)*dt*(1-.4*fatK()));"),
    ("  P.st-=cost;P.atkCd=g.cd;", "  P.st-=cost;P.fat=Math.min(100,(P.fat||0)+.25);P.atkCd=g.cd;"),
    ("  S.stats.runs++;s.ran=true;", "  S.stats.runs++;s.ran=true;s.fat=Math.round(P.fat||0);"),
])
ed('game/p8.js', [
    ("if(RUN.inVan)updateCar(dt);else if(!RUN.ending)updatePlayer(dt);", "if(RUN.inVan)updateCar(dt);else if(!RUN.ending)updatePlayer(dt);fatTick(dt);"),
    ("$('#m-bl i').style.width=clamp(P.bl,0,100)+'%';", "$('#m-bl i').style.width=clamp(P.bl,0,100)+'%';$('#m-ft i').style.width=clamp(P.fat||0,0,100)+'%';$('#m-ft').classList.toggle('hot',(P.fat||0)>=70);"),
])
ed('game/p3.js', [
    ("  S.day++;\n  for(const s of alive())s.ran=false;", "  S.day++;\n  for(const s of alive()){s.fat=Math.max(0,(s.fat||0)-restOf(s));s.ran=false}"),
])
ed('game/p4.js', [
    ("""  <div class="meter xp"><span>Level</span>""",
     """  <div class="meter ft"><span>Tired</span>${bar(s.fat||0,100,(s.fat||0)>=FAT_GO?'hot':'')}<span class="v">${Math.round(s.fat||0)}%</span></div>
  <div class="meter xp"><span>Level</span>"""),
    ("""data-a="sendrun" data-g="${s.id}" ${s.ran?'disabled':''}>${ic('map')}Send on a run</button>""",
     """data-a="sendrun" data-g="${s.id}" ${canGo(s)?'':'disabled'}>${ic('map')}${!s.ran&&(s.fat||0)>=FAT_GO?'Too tired, needs rest':'Send on a run'}</button>"""),
    ("who=alive().filter(s=>!s.ran),sel=who.find(", "who=alive().filter(canGo),sel=who.find("),
    ("explore(){const who=alive().filter(s=>!s.ran);if(!who.length){toast('Everyone has been out today.');return}", "explore(){const who=alive().filter(canGo);if(!who.length){toast('Everyone is out or too tired today.');return}"),
    ("btns:[...who.map(s=>({t:`${esc(fullName(s))} · ${Math.round(s.hp)} hp`,fn:()=>{setTimeout(()=>startRun({mode:'explore',who:s,van:true,region:'valley'}),0)}}))",
     "btns:[...who.map(s=>({t:`${esc(fullName(s))} · ${Math.round(s.hp)} hp · ${Math.round(s.fat||0)}% tired`,fn:()=>{setTimeout(()=>startRun({mode:'explore',who:s,van:true,region:'valley'}),0)}}))"),
])
ed('game/p8d.js', [
    ("const s=alive().find(x=>x.id===UI.runWho&&!x.ran)||alive().find(x=>!x.ran);", "const s=alive().find(x=>x.id===UI.runWho&&canGo(x))||alive().find(canGo);"),
    ("ACT.walk=()=>{const who=alive().filter(s=>!s.ran);if(!who.length){toast('Everyone has been out today.');return}", "ACT.walk=()=>{const who=alive().filter(canGo);if(!who.length){toast('Everyone is out or too tired today.');return}"),
    ("btns:[...who.map(s=>({t:`${esc(fullName(s))} · ${Math.round(s.hp)} hp`,fn:()=>{setTimeout(()=>startRun({mode:'explore',who:s,van:false,region:'valley'}),0)}}))",
     "btns:[...who.map(s=>({t:`${esc(fullName(s))} · ${Math.round(s.hp)} hp · ${Math.round(s.fat||0)}% tired`,fn:()=>{setTimeout(()=>startRun({mode:'explore',who:s,van:false,region:'valley'}),0)}}))"),
])
ed('game/p1.html', [
    ('<div id="m-bl"><i></i></div></div>', '<div id="m-bl"><i></i></div><div id="m-ft"><i></i></div></div>'),
    ("#m-hp i{background:var(--red)}#m-st i{background:#fff0a8}#m-bl i{background:var(--rot)}", "#m-hp i{background:var(--red)}#m-st i{background:#fff0a8}#m-bl i{background:var(--rot)}#m-ft i{background:#9b8cf0}#m-ft.hot i{background:#6d4fd8;animation:pulse 1s infinite}"),
    (".meter.hp .bar i{background:var(--red)}", ".meter.hp .bar i{background:var(--red)}.meter.ft .bar i{background:#9b8cf0}.meter.ft .bar.hot i{background:#6d4fd8}"),
])
s = open('build.sh').read()
if 'p8f.js' not in s:
    s = s.replace('$G/p8e.js;', '$G/p8e.js $G/p8f.js;')
open('build.sh', 'w').write(s)
print('ok')
