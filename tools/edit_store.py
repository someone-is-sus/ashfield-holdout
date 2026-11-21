import os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def ed(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:90])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)


# ---- storage through the platform layer
ed('game/p3.js', [
    ("let PREFS={sound:true,quality:'full'};\ntry{Object.assign(PREFS,JSON.parse(localStorage.getItem(PREF_KEY)||'{}'))}catch(e){}\nfunction savePrefs(){try{localStorage.setItem(PREF_KEY,JSON.stringify(PREFS))}catch(e){}}",
     "let PREFS={sound:true,quality:'full',haptics:true};\nfunction loadPrefs(){try{Object.assign(PREFS,JSON.parse(KV.get(PREF_KEY)||'{}'))}catch(e){}}loadPrefs();\nfunction savePrefs(){KV.set(PREF_KEY,JSON.stringify(PREFS))}"),
    ("function save(){if(!S)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}", "function save(){if(!S)return;KV.set(SAVE_KEY,JSON.stringify(S))}"),
    ("function load(){try{const t=localStorage.getItem(SAVE_KEY);", "function load(){try{const t=KV.get(SAVE_KEY);"),
    # chapter 1 ends in the paywall when the full game is not owned
    ("  while(S.chapter<STORY.length&&chapterDone()){", "  while(S.chapter<STORY.length&&!storyGated()&&chapterDone()){"),
    ("    if(S.chapter<STORY.length){startChapter(S.chapter);const N=STORY[S.chapter];out.push({cut:'in'+S.chapter,t:`Chapter ${S.chapter+1}: ${N.t}`,h:N.intro})}",
     "    if(storyGated()){out.push({paywall:1});break}\n    if(S.chapter<STORY.length){startChapter(S.chapter);const N=STORY[S.chapter];out.push({cut:'in'+S.chapter,t:`Chapter ${S.chapter+1}: ${N.t}`,h:N.intro})}"),
    ("function moveBase(k){const B=BASES[k];if(S.infl<B.cost||", "function moveBase(k){const B=BASES[k];if((B.ch&&!fullGame())||S.infl<B.cost||"),
])
ed('game/p4.js', [
    ("  for(const m of storyTick())modal({t:m.t,h:m.h,cut:m.cut});", "  for(const m of storyTick()){if(m.paywall){paywall();continue}modal({t:m.t,h:m.h,cut:m.cut})}"),
    ("function storyCard(){\n", "function storyCard(){\n  if(storyGated())return lockedCard();\n"),
    ("""`<button class="btn sm" data-a="move" data-g="${k}" ${S.infl<B.cost||S.chapter<(B.ch||0)?'disabled':''}>${B.cost} influence</button>`""",
     """(B.ch&&!fullGame()?`<button class="btn sm" data-a="paywall">${ic('star')}Full game</button>`:`<button class="btn sm" data-a="move" data-g="${k}" ${S.infl<B.cost||S.chapter<(B.ch||0)?'disabled':''}>${B.cost} influence</button>`)"""),
    ("""  h+=`<button class="btn ghost" style="color:#fff4dc" data-a="howto">How to play</button><button class="btn red" data-a="quit">Back to title</button>`;""",
     """  h+=`<button class="btn ghost" style="color:#fff4dc" data-a="howto">How to play</button><button class="btn" data-a="credits">Credits and support</button>${fullGame()?'':`<button class="btn" data-a="paywall">${ic('star')}Full game · ${esc(IAP.price)}</button><button class="btn sm" data-a="restore">Restore purchase</button>`}<button class="btn red" data-a="quit">Back to title</button>`;"""),
])
ed('game/p9.js', [
    ("  return `<div class=\"card story\" style=\"padding:10px 13px\">",
     "  if(storyGated())return lockedCard()+`<div class=\"yard\" style=\"position:relative;border:3px solid var(--ink);border-radius:20px;overflow:hidden;box-shadow:0 5px 0 rgba(58,42,34,.9);background:#9fd870;touch-action:manipulation\"><canvas id=\"ycv\" style=\"display:block;width:100%\" aria-label=\"Your base. Tap a survivor or a building.\"></canvas></div>`;\n  return `<div class=\"card story\" style=\"padding:10px 13px\">"),
])
# locked town gates
p = 'game/p6.js'
s = open(p, encoding='utf-8').read()
s = s.replace("    for(const g of M.gates||[])if(hyp(c.x-g.x,c.y-g.y)<3.2*T)return {t:'Enter '+REGIONS[g.r].n,ic:'map',f:()=>goArea(g.r)};",
              "    for(const g of M.gates||[])if(hyp(c.x-g.x,c.y-g.y)<3.2*T)return gateAct(g);", 1)
s = s.replace("    for(const g of M.gates||[]){const e=hyp(g.x-P.x,g.y-P.y);if(e<80)cand(e-30,{t:'Enter '+REGIONS[g.r].n,ic:'map',f:()=>goArea(g.r)})}",
              "    for(const g of M.gates||[]){const e=hyp(g.x-P.x,g.y-P.y);if(e<80)cand(e-30,gateAct(g))}", 1)
assert s.count('gateAct(g)') == 2
s = s.replace("/* ---- context action ---- */", "/* ---- context action ---- */\nfunction gateAct(g){if(g.r!=='ashfield'&&!fullGame())return {t:REGIONS[g.r].n+': full game',ic:'star',f:()=>{RUN.paused='modal';paywall()}};return {t:'Enter '+REGIONS[g.r].n,ic:'map',f:()=>goArea(g.r)}}", 1)
# haptics on hits
s = s.replace("  dmg*=1-totalDR(RUN.who);P.hp-=dmg;", "  dmg*=1-totalDR(RUN.who);P.hp-=dmg;hap(dmg>15?'heavy':'medium');", 1)
s = s.replace("kb:240*g.kb,stun:g.stun&&ZT[z.type].heavy?1.2:.22});hits++}", "kb:240*g.kb,stun:g.stun&&ZT[z.type].heavy?1.2:.22});hits++;hap('light')}", 1)
s = s.replace("    S.nestsBurned++;S.stats.nests++;sfx('boom');save()}", "    S.nestsBurned++;S.stats.nests++;sfx('boom');hap('heavy');save()}", 1)
assert "hap('heavy');save()}" in s and "hits++;hap('light')}" in s and "hap(dmg>15" in s
open(p, 'w', encoding='utf-8').write(s)
ed('game/p8.js', [
    ("{t:`Sound: ${PREFS.sound?'on':'off'}`,fn:()=>{PREFS.sound=!PREFS.sound;savePrefs();setTimeout(openPause,0)}},",
     "{t:`Sound: ${PREFS.sound?'on':'off'}`,fn:()=>{PREFS.sound=!PREFS.sound;savePrefs();setTimeout(openPause,0)}},{t:`Vibration: ${PREFS.haptics!==false?'on':'off'}`,fn:()=>{PREFS.haptics=PREFS.haptics===false;savePrefs();setTimeout(openPause,0)}},"),
    ("joyIdle();\ntitleRefresh();", "joyIdle();\ntitleRefresh();\n// native storage is the real copy: pull it in, and redraw the title if it differed (an older build's save is copied over)\nKV.sync([SAVE_KEY,PREF_KEY,FULL_KEY]).then(ch=>{if(ch.includes(PREF_KEY))loadPrefs();if(ch.length&&!$('#title').hidden)titleRefresh()});"),
])
ed('game/p1.html', [
    ('content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"', 'content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover,user-scalable=no"'),
    ("html,body{height:100%;margin:0}", "html,body{height:100%;margin:0;overscroll-behavior:none}\n*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}img,canvas{-webkit-user-drag:none}"),
    (".bdet{", """.pw{display:grid;gap:10px}.pw-lead{font-size:16px;font-weight:700}.pw-list{list-style:none;margin:0;padding:0;display:grid;gap:7px}.pw-list li{display:flex;gap:9px;align-items:center;font-weight:700;background:var(--cream-2);border-radius:12px;padding:7px 10px}.pw-list svg{width:20px;height:20px;flex:none;color:var(--orange)}.pw-note{font-size:13px}
.pwcard{background:linear-gradient(180deg,#fff2c4,#ffe1a8)}
.bdet{"""),
])
s = open('build.sh').read()
if 'p0.js' not in s:
    s = s.replace('cat $G/p2.js', 'cat $G/p0.js $G/p2.js')
if 'p9c.js' not in s:
    s = s.replace('$G/p9b.js', '$G/p9b.js $G/p9c.js')
open('build.sh', 'w').write(s)
print('ok')
