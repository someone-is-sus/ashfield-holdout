
/* ================= base screens ================= */
const UI={tab:'home',sel:null,loc:null,mapR:'valley',runWho:null};
const faceCache={};
function face(look,dead){const k=JSON.stringify(look);if(!faceCache[k])faceCache[k]=portrait(look);return faceCache[k]}
const faceImg=(s,cls='face')=>`<img class="${cls}" src="${face(s.look)}" alt="">`;
const bar=(v,max,cls='')=>`<div class="bar ${cls}"><i style="width:${clamp(v/max*100,0,100)}%"></i></div>`;
const pips=n=>`<div class="pips">${[0,1,2,3,4].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
const dots=n=>'●'.repeat(n)+'○'.repeat(3-n);
function show(id){for(const s of ['title','base','run'])$('#'+s).hidden=s!==id}

/* ---- modal queue ---- */
const MQ=[];let mOpen=null;
function modal(o){MQ.push(o);if(!mOpen)nextModal()}
function nextModal(){
  const o=MQ.shift();
  if(o&&o.cut&&!o.cutDone&&typeof playCut==='function'){o.cutDone=1;mOpen=o;$('#modal').hidden=true;playCut(o.cut,()=>{MQ.unshift(o);mOpen=null;nextModal()});return}
  mOpen=o||null;const M=$('#modal');
  if(!o){M.hidden=true;if(window.RUN&&RUN.paused==='modal'){RUN.paused=null}render();return}
  $('#m-title').innerHTML=o.t;$('#m-body').innerHTML=o.h||'';
  const B=$('#m-btns');B.innerHTML='';
  (o.btns||[{t:'OK',cls:'pri'}]).forEach(b=>{const e=document.createElement('button');e.className='btn full '+(b.cls||'');e.innerHTML=b.t;if(b.dis)e.disabled=true;
    e.onclick=()=>{let keep=false;if(b.fn)keep=b.fn()===false;if(!keep){save();nextModal()}};B.appendChild(e)});
  M.hidden=false;M.querySelector('.sheet').scrollTop=0;
  if(o.onshow)o.onshow();
}
function closeModalNow(){MQ.length=0;nextModal()}
let toastT=0;
function toast(t){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.style.cssText='position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:70;background:var(--paper);border:2.5px solid var(--ink);border-radius:18px;padding:7px 15px;font-weight:800;box-shadow:0 3px 0 var(--ink);transition:opacity .3s;max-width:calc(100% - 32px);text-align:center;pointer-events:none';document.body.appendChild(e)}
  e.innerHTML=t;e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,2200)}

/* ---- header ---- */
function renderHeader(){
  const h=S.horde;
  $('#hdr').innerHTML=`<div class="h-in">
  <div class="h-top"><div><div class="h-where">${esc(BASES[S.base].n)} · ${moraleLabel()}</div><div class="h-day">Day ${S.day}<small>${alive().length}/${beds()} people</small></div></div>
  <div class="h-btns"><button class="btn sm" data-a="menu" aria-label="Menu"><svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menu</button><button class="btn pri sm" data-a="endday">${ic('bed')}End day</button></div></div>
  <div class="chips"><span class="chip">${ic('smile')}Morale ${S.morale}</span><span class="chip">${ic('star')}Influence ${S.infl}</span><span class="chip">${ic('rot')}${TIERN[baseTier()]}</span></div>
  <div class="hp-row"><span>Horde</span>${bar(h,100,h>=75?'hot':'')}<span>${h}% <span class="muted">+${hordeRise()}/day</span></span></div>
  <div class="res">${RES.map(r=>`<div class="r ${S.res[r]<=(r==='food'?alive().length:2)?'low':''}" style="--c:${RES_C[r]}"><span class="l">${ic(r)}${RES_S[r]}</span><b>${S.res[r]}</b></div>`).join('')}</div></div>`;
}
const TABS=[['home','Home','home'],['crew','Crew','crew'],['gear','Gear','gear'],['base','Build','base'],['map','Map','map'],['log','Log','log']];
function render(){
  if(!S||$('#base').hidden)return;
  renderHeader();
  $('#tabs').innerHTML=TABS.map(([k,n,i])=>`<button class="tab ${UI.tab===k?'on':''}" data-a="tab" data-g="${k}">${ic(i)}${n}${k==='crew'&&alive().some(s=>s.pts>0)?'<b class="tdot" aria-label="stat points to spend"></b>':''}</button>`).join('');
  achCheck();
  const f={home:tabHome,crew:tabCrew,gear:tabGear,base:tabBase,map:tabMap,log:tabLog}[UI.tab];
  const sc=$('#sheet').scrollTop;$('#sheet').innerHTML=`<div class="s-in${UI.tab==='home'?' home':''}">${f()}</div>`;$('#sheet').scrollTop=sc;
  document.querySelectorAll('#sheet .s-in>.card').forEach(c=>{if(c.querySelector('.slots,.fac,.radio,.log'))c.classList.add('wide')});
  if(UI.tab==='home')yardStart();
}

/* ---- crew ---- */
function storyCard(){
  if(storyGated())return lockedCard();
  if(S.chapter>=STORY.length)return `<div class="card story"><div class="eyebrow">Story complete</div><div class="c-t">The valley is ${S.won?'free':'almost free'}</div><p>${S.won?'Every nest is ash. Keep going as long as you like.':`Burn the last ${plural(totalNests(),'rot nest')} in the valley to free it.`}</p></div>`;
  const C=STORY[S.chapter];
  return `<div class="card story"><div class="c-h"><div><div class="eyebrow">Chapter ${S.chapter+1} of 7</div><div class="c-t">${esc(C.t)}</div></div><button class="btn sm" data-a="intro">Story</button></div>
  <div class="gprog"><i style="width:${Math.round(goalsDone(C)/C.goals.length*100)}%"></i><span>${goalsDone(C)} of ${C.goals.length} goals</span></div><ul class="goals">${C.goals.map(g=>{let ok=false;try{ok=g[1]()}catch(e){}let pr='';if(!ok&&g[2]){try{const [a,b]=g[2]();pr=` <span class="gp">${Math.max(0,Math.min(a,b))}/${b}</span>`}catch(e){}}return `<li class="${ok?'ok':''}">${esc(g[0])}${pr}</li>`}).join('')}</ul><div class="muted" style="font-weight:700">Reward: ${C.reward} influence</div></div>`;
}
function survCard(s){
  const mh=maxHp(s),L=lvl(s),nx=LVXP[L]||LVXP[LVXP.length-1],pv=LVXP[L-1];
  return `<div class="card"><div class="s-top">${faceImg(s)}<div><div class="name">${esc(fullName(s))}</div><div class="sub"><span class="pill gold">Lv ${L} ${rank(s)}</span>${s.spec?`<span class="pill blue">${SPECS[s.spec].n}</span>`:''}${S.leader===s.id?`<span class="pill ok">${LEADERS[leaderType()].n}</span>`:''}${s.ran?'<span class="pill">Went out today</span>':''}${s.pts>0?`<span class="pill warn">${plural(s.pts,'point')} to spend</span>`:''}</div></div></div>
  <div class="meter hp"><span>Health</span>${bar(s.hp,mh)}<span class="v">${Math.round(s.hp)}/${mh}</span></div>
  ${s.bl>0?`<div class="meter bl"><span>Blight</span>${bar(s.bl,100,s.bl>=60?'hot':'')}<span class="v">${Math.round(s.bl)}%</span></div>`:''}
  <div class="meter ft"><span>Tired</span>${bar(s.fat||0,100,(s.fat||0)>=FAT_GO?'hot':'')}<span class="v">${Math.round(s.fat||0)}%</span></div>
  <div class="meter xp"><span>Level</span>${bar(L>=10?1:s.xp-pv,L>=10?1:nx-pv)}<span class="v">${L>=10?'Max':`${s.xp}/${nx}`}</span></div>
  <div class="hstats"><span>${ic('strike')}Melee <b>${Math.round(meleeOf(s))}</b></span><span>${ic('shoot')}Gun <b>${Math.round(gunOf(s))}</b></span><span>${ic('shield')}Defence <b>${Math.round(totalDR(s)*100)}%</b></span><span>${ic('meds')}Health <b>${mh}</b></span></div>
  <div class="skills">${Object.keys(SKILLS).map(k=>`<div class="skill">${SKILLS[k]}${pips(s.sk[k])}</div>`).join('')}</div>
  ${attrBlock(s)}
  <div class="traits">${s.traits.map(t=>`<span class="trait ${TRAITS[t].bad?'bad':''}">${TRAITS[t].n} <small>${TRAITS[t].d}</small></span>`).join('')}</div>
  <div class="gearline">${SLOTS.map(([k,,,,i])=>`<span>${ic(i)}${esc(GEAR(s.gear[k]).n)}${S.upg[s.gear[k]]?' +'+S.upg[s.gear[k]]:''}</span>`).join('')}</div>
  <div class="row"><button class="btn sm pri" data-a="sendrun" data-g="${s.id}" ${canGo(s)?'':'disabled'}>${ic('map')}${!s.ran&&(s.fat||0)>=FAT_GO?'Too tired, needs rest':'Send on a run'}</button>
  <button class="btn sm" data-a="gearof" data-g="${s.id}">${ic('gear')}Gear</button>
  ${s.bl>0?`<button class="btn sm grn" data-a="treat" data-g="${s.id}" ${S.res.meds<treatCost()?'disabled':''}>${ic('meds')}Treat blight (${treatCost()} meds)</button>`:''}
  ${!s.spec&&L>=3?`<button class="btn sm" data-a="spec" data-g="${s.id}">${ic('star')}Pick specialty</button>`:''}</div></div>`;
}
function tabCrew(){
  let h=storyCard();
  const ld=leader(),heroes=alive().filter(s=>lvl(s)>=7);
  if(ld)h+=`<div class="card lead"><div class="eyebrow">Leader</div><div class="s-top">${faceImg(ld)}<div><div class="name">${esc(fullName(ld))}</div><div class="sub"><span class="pill ok">${LEADERS[leaderType()].n}</span></div></div></div><p>${LEADERS[leaderType()].d}</p>${heroes.length>1?`<button class="btn sm" data-a="leaderpick">Change leader</button>`:''}</div>`;
  else if(heroes.length)h+=`<div class="card lead"><div class="eyebrow">Leader</div><div class="c-t">Choose a leader</div><p>A Hero (level 7+) can lead. Their best skill decides the kind of leader.</p><button class="btn sm pri" data-a="leaderpick">Choose</button></div>`;
  for(const q of S.reqs){const T=reqText(q);h+=`<div class="card warnc"><div class="c-h"><div class="c-t">${esc(T.h)}</div><span class="pill ${q.days<=1?'bad':'warn'}">${q.story?'Story':plural(q.days,'day')+' left'}</span></div><p>${esc(T.d)}</p>${q.t==='need'?`<button class="btn sm pri" data-a="fulfil" data-g="${q.id}" ${S.res[q.res]<q.amt?'disabled':''}>Give ${q.amt} ${RES_S[q.res].toLowerCase()}</button>`:`<button class="btn sm" data-a="showloc" data-g="${q.loc}">${ic('map')}Show on map</button>`}</div>`}
  h+=huntsSection();
  h+=`<div class="sec"><h2>The crew</h2><span>${alive().length} of ${beds()} beds · defense ${defense()}</span></div>`;
  h+=alive().map(survCard).join('');
  if(S.dead.length)h+=`<div class="sec"><h3>Remembered</h3></div><div class="card">${S.dead.map(d=>`<div class="s-top"><img class="face dead" src="${face(d.look)}" alt=""><div><b>${esc(d.n)}</b><div class="muted" style="font-weight:700">Level ${d.lv}. ${esc(d.why)} on day ${d.d}.</div></div></div>`).join('')}</div>`;
  return h;
}

/* ---- gear ---- */
function statRows(k){
  const g=GEAR(k),sl=slotOf(k),u=upgMul(k),r=[];
  const st=(n,v,max,txt)=>`<div class="st">${n}<em>${txt}</em><i><b style="width:${clamp(v/max*100,4,100)}%"></b></i></div>`;
  if(sl==='melee'){r.push(st('Damage',g.dmg*u,2.6,'×'+(g.dmg*u).toFixed(2)),st('Speed',1/g.cd,3,g.cd+'s'),st('Knockback',g.kb,2.6,'×'+g.kb),st('Stamina',30-g.st,25,g.st+' a swing'))}
  if(sl==='gun'){r.push(st('Damage',g.dmg*u*(g.pel||1),3.5,'×'+(g.dmg*u).toFixed(2)+(g.pel?' ×'+g.pel:'')),st('Fire rate',1/g.cd,8,g.cd+'s'),st('Range',g.range,18,g.range+' m'),st('Noise',g.noise,820,g.noise<200?'quiet':g.noise>700?'loud':'normal'))}
  if(sl==='armor'){r.push(st('Protection',g.dr,.4,Math.round(g.dr*100)+'%'),st('Blight shield',g.bl,.6,Math.round(g.bl*100)+'%'),st('Mobility',g.spd-.8,.2,g.spd>=1?'full':'−'+Math.round((1-g.spd)*100)+'%'))}
  if(sl==='bag'){r.push(st('Capacity',g.cap,6,'+'+g.cap),st('Mobility',g.spd-.8,.2,g.spd>=1?'full':'−'+Math.round((1-g.spd)*100)+'%'))}
  return r.join('');
}
function gearScore(k){const g=GEAR(k),sl=slotOf(k);return sl==='melee'?g.dmg/g.cd*upgMul(k):sl==='gun'?g.dmg*(g.pel||1)/g.cd*upgMul(k)+g.range*.05:sl==='armor'?g.dr+g.bl*.5-(1-g.spd):g.cap-(1-g.spd)*20}
function cmp(k,cur){const a=gearScore(k),b=gearScore(cur);return a>b+1e-6?'<span class="up">▲</span>':a<b-1e-6?'<span class="down">▼</span>':''}
function accOf(s,k){return Math.min(.95,.55+.07*s.sk.shoot+ATTR.aim.acc*att(s,'aim')+(hasT(s,'steady')?.12:0)+(leaderType()==='shoot'?.08:0)+(s.spec==='marksman'?.1:0)+GUNS[k].acc)}
/* stat chips with ▲/▼ against what the survivor wears now */
function gearStats(s,k){const g=GEAR(k),sl=slotOf(k),pc=v=>Math.round(v*100)+'%';
  if(sl==='melee')return [['Damage',meleeOf(s,k),1,v=>Math.round(v)],['Swing',g.cd,-1,v=>v+'s'],['Stamina',g.st*(s.spec==='brawler'?.75:1),-1,v=>Math.round(v)],['Knockback',g.kb,1,v=>'×'+v],['Reach',g.reach,1,v=>v],['Armor-piercing',g.ap?1:0,1,v=>v?'yes':'no']];
  if(sl==='gun')return [['Damage',gunOf(s,k)*(g.pel||1),1,v=>Math.round(v)+(g.pel?` (${g.pel}×${Math.round(v/g.pel)})`:'')],['Accuracy',accOf(s,k),1,pc],['Fire delay',g.cd,-1,v=>v+'s'],['Range',g.range,1,v=>v+' m'],['Ammo/shot',g.am,-1,v=>v],['Noise',g.noise,-1,v=>v<200?'silent':v>700?'loud':'normal'],['Armor-piercing',g.ap?1:0,1,v=>v?'yes':'no']];
  if(sl==='armor')return [['Protection',g.dr,1,pc],['Blight shield',g.bl,1,pc],['Speed',g.spd,1,v=>v>=1?'full':'−'+Math.round((1-v)*100)+'%']];
  return [['Extra slots',g.cap,1,v=>'+'+v],['Speed',g.spd,1,v=>v>=1?'full':'−'+Math.round((1-v)*100)+'%']];
}
function statCmp(s,k){const cur=s.gear[slotOf(k)],A=gearStats(s,k),B=cur!==k?gearStats(s,cur):null;
  return `<div class="stc">${A.map(([n,v,dir,f],i)=>{if(n==='Armor-piercing'&&!v&&!(B&&B[i][1]))return '';let cl='';if(B){const d=(v-B[i][1])*dir;cl=d>1e-6?'up':d<-1e-6?'down':''}return `<span class="${cl}">${n} <b>${f(v)}</b>${cl==='up'?' ▲':cl==='down'?' ▼':''}</span>`}).join('')}</div>`}
function tabGear(){
  if(!alive().length)return '<div class="card">No one left to equip.</div>';
  const s=alive().find(x=>x.id===UI.sel)||alive()[0];UI.sel=s.id;
  let h=`<div class="sec"><h2>Gear</h2><span>Starter gear is unlimited</span></div><div class="picks">${alive().map(x=>`<button class="pick ${x===s?'on':''}" data-a="selsurv" data-g="${x.id}"><img src="${face(x.look)}" alt="">${esc(x.first)}</button>`).join('')}</div>`;
  h+=`<div class="card"><div class="c-h"><div class="c-t">${esc(fullName(s))}</div><span class="pill">Carry ${carryCap(s,false)} on foot · ${carryCap(s,true)} by van</span></div><div class="slots">${SLOTS.map(([k,n,,,i])=>{const g=s.gear[k];const up=(k==='melee'||k==='gun');const c=upgCost(g);
    return `<div class="slot"><span class="eyebrow">${ic(i)}${n}</span><b>${esc(GEAR(g).n)}${S.upg[g]?' +'+S.upg[g]:''}</b>${statRows(g)}${up?`<button class="btn sm" data-a="upg" data-g="${g}" ${!S.fac.workshop||c==null||S.res.mats<c?'disabled':''}>${c==null?'Max upgrade':S.fac.workshop?`Upgrade (${c} mats)`:'Upgrade needs a workshop'}</button>`:''}</div>`}).join('')}</div></div>`;
  h+=`<div class="sec"><h3>Stash</h3><span>${Object.values(S.stash).reduce((a,b)=>a+b,0)} spare items</span></div>`;
  for(const [sl,n] of SLOTS){
    const keys=[STARTER[sl],...Object.keys(S.stash).filter(k=>slotOf(k)===sl)].filter(k=>k!==s.gear[sl]);
    h+=`<div class="card"><div class="eyebrow">${n}</div>${keys.length?keys.map(k=>`<div class="item"><div><b>${esc(GEAR(k).n)}</b>${S.upg[k]?' +'+S.upg[k]:''} ${cmp(k,s.gear[sl])} <small>${STARTER[sl]===k?'unlimited':'×'+S.stash[k]}</small><br><small>${esc(GEAR(k).d)}</small></div><button class="btn sm pri" data-a="equip" data-g="${k}">Equip</button><div class="stats">${statCmp(s,k)}</div></div>`).join(''):'<p class="muted">Nothing spare.</p>'}</div>`;
  }
  h+=`<div class="card"><div class="eyebrow">Supplies</div><div class="row"><span class="chip">${ic('pill')}Painkillers ×${S.pk}</span><span class="chip">${ic('fire')}Molotovs ×${S.molo}</span></div></div>`;
  return h;
}

/* ---- base ---- */
function tabBase(){
  let h=`<div class="sec"><h2>${esc(BASES[S.base].n)}</h2><span>${plotsUsed()}/${plots()} plots · defense ${defense()} vs horde ${hordeStrength()}</span></div>`;
  if(S.build){const b=S.build;h+=`<div class="card lead"><div class="c-h"><div><div class="eyebrow">Under construction</div><div class="c-t">${FAC[b.k].n} level ${b.l}</div></div><span class="pill warn">${plural(b.left,'day')} left</span></div><button class="btn sm" data-a="rush" ${S.infl<rushCost()?'disabled':''}>${ic('star')}Rush it (${rushCost()} influence)</button></div>`}
  h+='<div class="card">';
  for(const k in FAC){const F=FAC[k],l=S.fac[k],nl=l+1,blk=buildBlock(k);
    const need=F.req&&F.req[nl];
    h+=`<div class="fac"><div class="fic ${l?'':'off'}">${ic(F.ic)}</div><div><h4>${F.n}</h4><div class="lv">${Array.from({length:F.max},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</div></div>
    ${nl<=F.max?`<button class="btn sm ${blk?'':'pri'}" data-a="build" data-g="${k}" ${blk?'disabled':''}>${l?'Upgrade':'Build'}</button>`:'<span class="pill ok">Max</span>'}
    <p>${l?`Now: ${F.eff(l)}. `:''}${nl<=F.max?`Next: ${F.eff(nl)}. <span class="cost">${costTxt(facCost(k,nl))}, ${plural(facDays(k),'day')}</span>${need?` · needs a ${SPECS[need].n}`:''}${blk&&blk!=='Not enough supplies'?` · <i>${blk}</i>`:''}`:''}</p></div>`}
  h+='</div>';
  h+=`<div class="sec"><h3>Workshop bench</h3></div><div class="card"><div class="radio">
  <button class="btn" data-a="craft" data-g="ammo" ${!S.fac.workshop||S.res.mats<3?'disabled':''}>${ic('ammo')} Make ammo<small>3 mats → ${8+(alive().some(s=>hasT(s,'tinkerer'))?3:0)+(hasPower()?4:0)+(hasSpec('mechanic')?4:0)} ammo</small></button>
  <button class="btn" data-a="craft" data-g="molo" ${!S.fac.workshop||S.res.fuel<2||S.res.mats<1?'disabled':''}>${ic('fire')} Molotovs<small>2 fuel + 1 mats → 2</small></button>
  <button class="btn" data-a="craft" data-g="pk" ${!S.fac.infirmary||S.res.meds<2?'disabled':''}>${ic('pill')} Painkillers<small>2 meds → 3${S.fac.infirmary?'':' (infirmary)'}</small></button></div>
  ${S.fac.workshop?'':'<p class="muted">Build a workshop to craft and upgrade weapons.</p>'}</div>`;
  h+=craftCard();
  h+=`<div class="sec"><h3>Radio</h3><span>${S.infl} influence</span></div><div class="card">${S.fac.radio?`<div class="radio">${RADIO_CALLS.map((c,i)=>`<button class="btn" data-a="radio" data-g="${i}" ${S.infl<c.cost?'disabled':''}>${esc(c.n)}<small>${c.cost} influence · ${esc(c.d)}</small></button>`).join('')}</div>`:'<p class="muted">Build a radio station to spend influence on calls.</p>'}</div>`;
  h+=`<div class="sec"><h3>The van and outposts</h3></div><div class="card"><div class="meter hp"><span>Van</span>${bar(S.van.hp,100)}<span class="v">${Math.round(S.van.hp)}%</span></div>
  <p class="muted" style="font-weight:700">Outposts ${outpostCount()}/${outpostSlots()}: ${outposts().map(k=>esc(LOCS[k].n)).concat(cityOutposts().map(o=>esc(o.n))).join(', ')||'none yet. Claim a cleared place from the Map tab for 60 influence.'}</p></div>`;
  h+=`<div class="sec"><h3>Move base</h3></div><div class="card">${BASE_ORDER.map(k=>{const B=BASES[k],i=BASE_ORDER.indexOf(k),cur=BASE_ORDER.indexOf(S.base);
    return `<div class="item"><div><b>${B.n}</b> <small>${B.where}</small><br><small>${B.plots} building plots, +${B.beds} beds, +${B.def} defense${B.ch&&S.chapter<B.ch?` · <b>opens in chapter ${B.ch+1}</b>`:''}</small></div>${k===S.base?'<span class="pill ok">Home</span>':i<cur?'<span class="pill">Left behind</span>':(B.ch&&!fullGame()?`<button class="btn sm" data-a="paywall">${ic('star')}Full game</button>`:`<button class="btn sm" data-a="move" data-g="${k}" ${S.infl<B.cost||S.chapter<(B.ch||0)?'disabled':''}>${B.cost} influence</button>`)}</div>`}).join('')}</div>`;
  return h;
}

/* ---- map ---- */
function regionOpen(r){return !!S.visited[r]}
function tabMap(){
  let h=`<div class="card"><div class="c-h"><div><div class="eyebrow">Open world</div><div class="c-t">Head out into the valley</div></div>${ic('car')}</div><p>Leave the base by van or on foot. Roads run through fields and forest to the town gates: Ashfield is close, Bramwell is down Route 9, Cedar Falls is past the mountain pass. The further east, the worse the dead. Come back to the base to end the run. The van burns fuel as you drive (you have ${S.res.fuel}).</p>
  <div class="row"><button class="btn pri" data-a="explore" ${S.res.fuel<1||S.van.hp<=0?'disabled':''}>${ic('car')}Explore by van</button><button class="btn" data-a="walk">${ic('move')}Explore on foot</button></div><p class="muted" style="font-size:12.5px;font-weight:700">Or tap a place on the map below to pick a destination.</p>${S.van.hp<=0?'<p class="note bad">The van is wrecked. It will be repaired overnight.</p>':''}</div>`;
  h+=`<div class="sec"><h3>The valley</h3><span>West to east</span></div><div class="picks">${REGION_ORDER.map(r=>`<button class="pick ${UI.mapR===r?'on':''}" data-a="mapr" data-g="${r}" ${regionOpen(r)?'':'disabled style="opacity:.5"'} style="padding-left:12px">${regionOpen(r)?esc(REGIONS[r].sn||REGIONS[r].n):'??? '+esc(REGIONS[r].sn||REGIONS[r].n)}</button>`).join('')}</div>`;
  const r=UI.mapR;h+=`<div class="map">${r==='valley'?valleySvg():mapSvg(r)}</div><p style="color:#fff8ea;font-weight:700;text-shadow:0 1px 0 #3a2a22">${esc(REGIONS[r].d)}.</p>`;
  if(UI.loc&&LOCS[UI.loc]&&LOCS[UI.loc].r===r)h+=locCard(UI.loc);
  return h;
}
function valleySvg(){
  const P=a=>a.map(p=>p.join(' ')).join(' L ');
  let s=`<svg viewBox="0 0 100 80" role="img" aria-label="Map of the valley"><rect width="100" height="80" fill="#a8d77a"/>`;
  for(let i=0;i<90;i++){const x=hash(i,11)*100,y=hash(i,12)*80;if(x<16&&Math.abs(y-50)<12)continue;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2+hash(i,13)*3).toFixed(1)}" fill="${x>66?'#2f6b48':x>40&&hash(i,14)>.5?'#d9822f':'#5d9e4c'}" opacity=".8"/>`}
  s+=`<path d="M ${P(VALLEY.river)}" fill="none" stroke="#69b7e8" stroke-width="3"/>`;
  for(const R0 of VALLEY.roads)s+=`<path d="M ${P(R0)}" fill="none" stroke="#6d6878" stroke-width="2.2" stroke-linejoin="round"/>`;
  const h=VALLEY.home;s+=`<g class="pin"><rect x="${h.x-4}" y="${h.y-4}" width="8" height="8" rx="2" fill="#ffbe5c" stroke="#3a2a22" stroke-width="1"/><text x="${h.x}" y="${h.y+8}" font-size="3.6" text-anchor="middle" font-weight="800" fill="#3a2a22" stroke="#fff6e6" stroke-width=".8" paint-order="stroke">Home</text></g>`;
  for(const r in VALLEY.gates){const g={x:Math.min(90,VALLEY.gates[r].x),y:Math.max(5,VALLEY.gates[r].y)},open=regionOpen(r),n=[...regionLocs(r)].reduce((a,k)=>a+S.locs[k].nest,0);
    s+=`<g class="pin" data-a="mapr" data-g="${r}"><rect x="${g.x-9}" y="${g.y-4}" width="18" height="8" rx="2" fill="${open?'#cfe4ff':'#e0d8c8'}" stroke="#3a2a22" stroke-width="1.1"/>${n?`<circle cx="${g.x+9}" cy="${g.y-4}" r="2" fill="#9fd24a" stroke="#3a2a22" stroke-width=".6"/>`:''}<text x="${g.x}" y="${g.y+1.2}" font-size="3.2" text-anchor="middle" font-weight="800" fill="#3a2a22">${open?esc(REGIONS[r].n):'???'}</text></g>`}
  for(const k of regionLocs('valley')){const L=LOCS[k],st=S.locs[k],sel=UI.loc===k,x=L.x+4,y=L.y+3,col=st.outpost?'#7cc35a':st.nest?'#9fd24a':'#fff6e6';
    s+=`<g class="pin" data-a="loc" data-g="${k}"><circle cx="${x}" cy="${y}" r="${sel?5:4}" fill="${col}" stroke="#3a2a22" stroke-width="${sel?1.6:1.1}"/>${huntAt(k).length?huntPin(x,y):''}<text x="${x}" y="${y+8}" font-size="3.4" text-anchor="middle" font-weight="800" fill="#3a2a22" stroke="#fff6e6" stroke-width=".8" paint-order="stroke">${esc(L.k)}</text></g>`}
  return s+'</svg>';
}
function mapSvg(r){
  const ks=regionLocs(r),hwy=REGIONS[r].type==='hwy';
  let s=`<svg viewBox="0 0 100 80" role="img" aria-label="Map of ${esc(REGIONS[r].n)}">`;
  s+=`<rect width="100" height="80" fill="${hwy?(REGIONS[r].trees==='pine'?'#6fa36a':'#c9b36a'):'#9ccf6e'}"/>`;
  if(hwy){s+=`<rect x="0" y="34" width="100" height="12" fill="#6d6878"/><line x1="0" y1="40" x2="100" y2="40" stroke="#ffd85a" stroke-width=".8" stroke-dasharray="3 3"/>`;for(let i=0;i<26;i++){const x=(i*37)%100,y=(i*53)%80;if(y>30&&y<50)continue;s+=`<circle cx="${x}" cy="${y}" r="3" fill="${REGIONS[r].trees==='pine'?'#2f6b48':'#d9822f'}" stroke="#3a2a22" stroke-width=".5"/>`}}
  else{s+=`<path d="M0 ${r==='ashfield'?70:44} C 30 ${r==='ashfield'?60:50}, 60 ${r==='ashfield'?80:38}, 100 ${r==='ashfield'?66:46}" fill="none" stroke="#69b7e8" stroke-width="5"/>`;
    s+=`<g stroke="#e8dcc0" stroke-width="2.4">${[12,40,68].map(y=>`<line x1="0" y1="${y}" x2="100" y2="${y}"/>`).join('')}${[22,50,78].map(x=>`<line x1="${x}" y1="0" x2="${x}" y2="80"/>`).join('')}</g>`;
    s+=`<g class="pin" data-a="mapr" data-g="valley"><rect x="0" y="36" width="9" height="8" rx="2" fill="#cfe4ff" stroke="#3a2a22" stroke-width="1"/><text x="10.5" y="42" font-size="3.6" font-weight="800" fill="#3a2a22" stroke="#fff6e6" stroke-width=".8" paint-order="stroke">Gate to the valley</text></g>`}
  for(const k of ks){const L=LOCS[k],st=S.locs[k],sel=UI.loc===k;const col=st.outpost?'#7cc35a':st.nest?'#9fd24a':'#fff6e6';
    s+=`<g class="pin" data-a="loc" data-g="${k}"><circle cx="${L.x}" cy="${L.y}" r="${sel?6:4.6}" fill="${col}" stroke="#3a2a22" stroke-width="${sel?1.6:1.1}"/>${st.nest?`<circle cx="${L.x}" cy="${L.y}" r="1.8" fill="#6b2d5c"/>`:''}${reqAt(k).length?`<circle cx="${L.x+4}" cy="${L.y-4}" r="2" fill="#e8573f" stroke="#3a2a22" stroke-width=".6"/>`:''}${huntAt(k).length?huntPin(L.x,L.y):''}
    <text x="${L.x}" y="${L.y+9}" font-size="3.6" text-anchor="middle" font-weight="800" fill="#3a2a22" stroke="#fff6e6" stroke-width=".8" paint-order="stroke">${esc(L.k)}</text></g>`}
  if(r==='ashfield'&&S.chapter>=4&&!S.story.mother){const L=LOCS.rail;s+=`<circle cx="${L.x}" cy="${L.y}" r="8" fill="none" stroke="#b24ad1" stroke-width="1.2" stroke-dasharray="2 1.5"/>`}
  return s+'</svg>';
}
function locCard(k){
  const L=LOCS[k],st=S.locs[k],who=alive().filter(canGo),sel=who.find(s=>s.id===UI.runWho)||who[0];if(sel)UI.runWho=sel.id;
  const far=L.r==='bramwell'||L.r==='cedar',fuel=L.fuel;
  const finds=L.in.map(c=>CONT[c].n).join(', ');
  const spec=k==='clinic'&&S.chapter===1&&!S.story.notes?'Dr. Okoro\'s notes are somewhere inside.':k==='hospital'&&S.chapter===5&&!S.story.records?'Dr. Varga\'s records are in the lab safe.':k==='rail'&&S.chapter>=4&&!S.story.mother?'The mother nest has swallowed the yard.':k==='dam'&&S.chapter>=6&&!S.story.source?'The source hive is inside the dam.':'';
  return `<div class="card"><div class="c-h"><div><div class="eyebrow">${esc(L.k)} · ${esc(REGIONS[L.r].sn||REGIONS[L.r].n)}</div><div class="c-t">${esc(L.n)}</div></div>${st.outpost?'<span class="pill ok">Outpost</span>':st.nest?`<span class="pill bad">${plural(st.nest,'nest')}</span>`:''}</div>
  <dl class="meta"><div><dt>Danger</dt><dd>${dots(L.dg)}</dd></div><div><dt>Stock</dt><dd>${st.stock}%</dd></div><div><dt>Supplies</dt><dd>${Object.keys(L.sup).map(r=>RES_S[r]).join(', ')}</dd></div><div><dt>Containers</dt><dd>${esc(finds)}</dd></div></dl>
  ${spec?`<div class="note">${ic('flag')}${spec}</div>`:''}${huntNotes(k)}${reqAt(k).map(q=>`<div class="note bad">${ic('flag')}${esc(reqText(q).h)}</div>`).join('')}
  ${who.length?`<div class="eyebrow">Who goes</div><div class="picks">${who.map(s=>`<button class="pick ${s===sel?'on':''}" data-a="runwho" data-g="${s.id}"><img src="${face(s.look)}" alt="">${esc(s.first)} <small>${Math.round(s.hp)}hp</small></button>`).join('')}</div>
  <div class="row"><button class="btn pri" data-a="goto" data-g="van" ${S.res.fuel<1||S.van.hp<=0?'disabled':''}>${ic('car')}Drive there (carry ${carryCap(sel,true)} + trunk)</button>${far?'':`<button class="btn" data-a="goto" data-g="foot">${ic('move')}Walk there (carry ${carryCap(sel,false)})</button>`}</div><p class="muted" style="font-size:12.5px;font-weight:700">You leave from the base and follow the arrow. The van burns fuel as you drive${far?'. It is a long way east, so the van is the safer choice':''}.</p>`:'<p class="note bad">Everyone has already been out today. End the day first.</p>'}
  ${!st.outpost&&!st.nest?`<button class="btn sm" data-a="outpost" data-g="${k}" ${S.infl<60||outpostCount()>=outpostSlots()?'disabled':''}>${ic('flag')}Claim as outpost (60 influence, ${outpostCount()}/${outpostSlots()} used)</button>`:''}</div>`;
}

/* ---- log ---- */
function tabLog(){
  let h=`<div class="sec"><h2>Journal</h2><span>${S.journal.radio.length}/12 calls · ${S.journal.notes.length}/12 notes</span></div><div class="card"><div class="eyebrow">Radio calls</div>`;
  h+=S.journal.radio.length?S.journal.radio.map(i=>`<details class="j"><summary>${ic('radio')}${esc(RADIO_LOGS[i][1])}</summary><p>${esc(RADIO_LOGS[i][2])}</p></details>`).join(''):'<p class="muted">Nothing heard yet.</p>';
  h+=`<div class="eyebrow">Notes found</div>`+(S.journal.notes.length?S.journal.notes.map(i=>`<details class="j"><summary>${ic('log')}${esc(NOTES[i][0])}</summary><p>${esc(NOTES[i][1])}</p></details>`).join(''):'<p class="muted">Search containers to find notes people left behind.</p>')+'</div>';
  h+=`<div class="sec"><h3>Community log</h3><span>${S.stats.kills} kills · ${S.stats.nests} nests · ${S.stats.runs} runs</span></div><div class="card"><ul class="log">${S.log.slice(0,60).map(l=>`<li><b>Day ${l.d}</b><span>${esc(l.t)}</span></li>`).join('')}</ul></div>`;
  h+=`<button class="btn ghost" style="color:#fff4dc" data-a="howto">How to play</button><button class="btn" data-a="credits">Credits and support</button>${fullGame()?'':`<button class="btn" data-a="paywall">${ic('star')}Full game · ${esc(IAP.price)}</button><button class="btn sm" data-a="restore">Restore purchase</button>`}<button class="btn red" data-a="quit">Back to title</button>`;
  return h;
}

/* ---- nights: campfire scenes and events ---- */
function two(){const a=shuffle(alive().slice());return [a[0],a[1]||a[0]]}
const CAMP=[
  {t:'Old photographs',h:(a,b)=>`${a.first} passes around a creased photo of a lake house. ${b.first} goes quiet, then asks who everyone in it is.`,o:[['Listen to the stories',()=>{addMorale(4);return '+4 morale'}],['Change the subject',()=>{addMorale(1);return '+1 morale'}]]},
  {t:'Who keeps watch',h:(a,b)=>`Nobody slept well last night. ${a.first} offers to take extra watches so ${b.first} can rest.`,o:[[a=>`Let ${a.first} do it`,(a)=>{a.hp=Math.max(1,a.hp-8);S.horde=Math.max(0,S.horde-4);return `${a.first} −8 health, −4 horde pressure`}],['Draw straws',()=>{addMorale(2);return '+2 morale'}]]},
  {t:'The last chocolate bar',h:(a,b)=>`${a.first} found a chocolate bar at the bottom of a bag. ${b.first} is staring at it.`,o:[['Share it',()=>{addMorale(5);return '+5 morale'}],['Save it for a bad day',()=>{addMorale(1);return '+1 morale'}]]},
  {t:'Shooting lessons',h:(a,b)=>`${a.first} wants to show ${b.first} how to hold a pistol properly. It would cost some ammo.`,o:[['Spend 4 ammo',(a,b)=>{if(S.res.ammo<4)return 'Not enough ammo.';S.res.ammo-=4;skillXP(b,'shoot',6);return `${b.first} +6 shooting XP`}],['Not with our ammo',()=>'']]},
  {t:'Bad dream',h:(a)=>`${a.first} wakes up shouting. Everyone pretends not to have heard.`,o:[['Sit with them',(a)=>{a.hp=Math.min(maxHp(a),a.hp+6);addMorale(2);return `${a.first} +6 health, +2 morale`}],['Give them space',()=>'']]},
  {t:'A song by the fire',h:(a)=>`${a.first} starts humming an old song. It's catchy, and it's loud.`,o:[['Sing along',()=>{addMorale(5);S.horde=Math.min(99,S.horde+4);return '+5 morale, +4 horde pressure'}],['Play it quietly',()=>{addMorale(2);return '+2 morale'}]]},
  {t:'Names on the wall',need:()=>S.lastDeath&&S.day-S.lastDeath<6,h:(a)=>`${a.first} carved the names of the fallen into the barn wall.`,o:[['Hold a vigil',()=>{addMorale(6);return '+6 morale'}],['Keep busy',()=>{addRes('mats',1);return '+1 materials'}]]},
  {t:'After all this',h:(a,b)=>`${a.first} sketches a plan for after: a market, a school, a real wall. ${b.first} laughs, then adds a clinic.`,o:[['Pin up the plan',()=>{const n=addInfl(10);addMorale(2);return `+${n} influence, +2 morale`}],['Survive first',()=>'']]},
  {t:'A stash on the map',h:(a)=>`${a.first} remembers a stash someone mentioned before the outbreak.`,o:[['Mark it',()=>{const k=pick(Object.keys(LOCS).filter(k=>S.visited[LOCS[k].r]));S.locs[k].stock=Math.min(110,S.locs[k].stock+10);return `${LOCS[k].n} +10 supplies`}],['Probably nothing',()=>'']]},
  {t:'A scratch',h:(a)=>`${a.first} has a scratch on the arm and swears it was a nail.`,o:[['Clean it properly',(a)=>{if(S.res.meds>0){S.res.meds--;return '−1 meds'}a.bl+=10;return `No meds. ${a.first} +10 blight`}],['Trust them',(a)=>{if(Math.random()<.3){a.bl+=20;return `It wasn't a nail. ${a.first} +20 blight`}addMorale(2);return '+2 morale'}]]},
];
function campModal(){
  const pool=CAMP.filter(c=>!c.need||c.need());const c=pick(pool);const [a,b]=two();
  modal({t:`${ic('fire')} ${c.t}`,h:`<div style="display:flex;gap:8px">${faceImg(a)}${b!==a?faceImg(b):''}</div><p>${esc(c.h(a,b))}</p>`,
    btns:c.o.map(([t,fn])=>({t:typeof t==='function'?t(a):t,fn:()=>{const r=fn(a,b);if(r)toast(r);log(`${c.t}: ${r||'nothing came of it'}.`);}}))});
}
function traderModal(intro){
  const T=[['4 food','food',4,'2 meds','meds',2],['4 mats','mats',4,'8 ammo','ammo',8],['6 ammo','ammo',6,'2 fuel','fuel',2]];
  modal({t:'A trader passes through',h:`<p>${esc(intro||'A trader with a handcart stops at the gate. They want one swap.')}</p>`,
    btns:[...T.map(([a,ra,na,b,rb,nb])=>({t:`Swap ${a} for ${b}`,dis:S.res[ra]<na,fn:()=>{S.res[ra]-=na;addRes(rb,nb);log(`Traded ${a} for ${b}.`)}})),{t:'No deal',cls:'ghost'}]});
}
function knockModal(s,intro){
  const room=alive().length<beds();
  modal({t:'Someone at the gate',h:`<p>${esc(intro)}</p><div class="s-top">${faceImg(s)}<div><div class="name">${esc(fullName(s))}</div><div class="sub">Level ${lvl(s)}${s.bl?` · <span class="bad-t">bitten, ${s.bl}% blight</span>`:''}</div></div></div><div class="traits">${s.traits.map(t=>`<span class="trait ${TRAITS[t].bad?'bad':''}">${TRAITS[t].n} <small>${TRAITS[t].d}</small></span>`).join('')}</div>${room?'':'<p class="note bad">There is no free bed. Taking them in will crowd the bunks.</p>'}`,
    btns:[{t:'Let them in',cls:'pri',fn:()=>{S.surv.push(s);addInfl(5);log(`${fullName(s)} joined the community.`)}},{t:'Turn them away',cls:'ghost'}]});
}
function eventModal(){
  const E=[];
  E.push(['knock',3],['trader',3],['rats',2],['chatter',2],['fever',2],['hay',3],['bitten',1]);
  if(S.morale<35&&alive().length>=2)E.push(['tempers',3]);
  if(S.morale>65)E.push(['movie',3]);
  const k=weighted(Object.fromEntries(E));
  if(k==='knock')return knockModal(genSurvivor({lv:RI(1,2)}),'A stranger knocks at the gate at dusk and asks to join.');
  if(k==='bitten')return knockModal(genSurvivor({lv:RI(1,3),bl:RI(30,60)}),'A stranger with a bandaged arm asks to join. They admit they were bitten.');
  if(k==='trader')return traderModal();
  let t,h;
  if(k==='rats'){const n=Math.min(S.res.food,RI(2,4));S.res.food-=n;t='Rats in the pantry';h=`Rats chewed through a sack. Lost ${n} food.`}
  if(k==='chatter'){const L=pick(Object.keys(LOCS).filter(k=>S.visited[LOCS[k].r]));S.locs[L].stock=Math.min(110,S.locs[L].stock+10);t='Radio chatter';h=`Someone on the radio mentions supplies at ${LOCS[L].n}. It gets +10 supplies.`}
  if(k==='fever'){const s=pick(alive());const n=RI(8,15);s.hp=Math.max(1,s.hp-n);t='Fever';h=`${s.first} came down with a fever and lost ${n} health.`}
  if(k==='hay'){const r=pick(['mats','food','fuel']);const n=RI(2,4);addRes(r,n);t='Behind the hay bales';h=`Someone found ${n} ${RES_N[r].toLowerCase()} stashed behind the hay bales.`}
  if(k==='tempers'){const [a,b]=two();a.hp=Math.max(1,a.hp-6);b.hp=Math.max(1,b.hp-6);addMorale(-4);t='Tempers flare';h=`${a.first} and ${b.first} got into a fight. Both −6 health, −4 morale.`}
  if(k==='movie'){addMorale(3);for(const s of alive())skillXP(s,pick(['fight','shoot','scav']),3);t='Movie night';h='Someone rigged a laptop to the generator battery. Everyone watched an old action movie and argued about the stunts. +3 morale and a little skill XP.'}
  log(`${t}: ${h}`);modal({t,h:`<p>${esc(h)}</p>`});
}

/* ---- end day flow ---- */
function doEndDay(){
  const {R,diff,rise}=endDay();
  modal({t:`Night falls on day ${S.day-1}`,h:`<div class="chips">${diff||'<span class="muted">No change to supplies.</span>'}</div>${R.length?'<ul>'+R.map(x=>`<li>${x}</li>`).join('')+'</ul>':''}<p class="muted">Horde pressure +${rise}% (now ${S.horde}%).</p>`});
  const n=nightResult();
  if(n.horde){const o=n.horde;modal({t:o.won?'The horde broke on the walls':'The horde broke in',h:`<p>The dead came in the dark. Defense <b>${o.def}</b> against horde <b>${o.str}</b> (spent ${o.spend} ammo).</p>${o.won?'<p>Everyone is bruised, but the community held. +6 morale and fighting practice.</p>':'<ul>'+o.lines.map(x=>`<li>${x}</li>`).join('')+'</ul>'}`})}
  else if(n.radio)modal({t:`${ic('radio')} On the radio`,h:`<div class="eyebrow">${esc(n.radio[1])}</div><p class="quote">${esc(n.radio[2])}</p>`});
  else if(n.camp)campModal();
  else if(n.event)eventModal();
  afterChanges();
  save();render();
}
function afterChanges(){
  for(const m of storyTick()){if(m.paywall){paywall();continue}modal({t:m.t,h:m.h,cut:m.cut})}
  for(const id of S.pendingSpec.slice()){const s=alive().find(x=>x.id===id);if(!s){S.pendingSpec=S.pendingSpec.filter(x=>x!==id);continue}specModal(s);break}
  if(!alive().length)modal({t:'The community is gone',h:`<p>Everyone is dead. The farmhouse on Mill Road stands empty.</p><ul><li>Days survived: ${S.day}</li><li>Kills: ${S.stats.kills}</li><li>Nests burned: ${S.stats.nests}</li></ul><ul>${S.dead.map(d=>`<li><b>${esc(d.n)}</b>: ${esc(d.why)} on day ${d.d}</li>`).join('')}</ul>`,btns:[{t:'Start a new community',cls:'pri',fn:()=>{newGame(S.diff);UI.tab='crew';intro()}}]});
}
function specModal(s){
  modal({t:`${esc(s.first)} can specialize`,h:`<p>${esc(fullName(s))} reached Citizen rank. Pick a specialty. It is permanent.</p>`,
    btns:[...Object.keys(SPECS).map(k=>({t:`${SPECS[k].n}<small style="display:block;font-family:var(--f-b);font-size:12px;font-weight:700;color:var(--ink-2)">${SPECS[k].d}</small>`,fn:()=>{chooseSpec(s,k)}})),{t:'Decide later',cls:'ghost',fn:()=>{S.pendingSpec=S.pendingSpec.filter(i=>i!==s.id)}}]});
}
function intro(){const C=STORY[S.chapter];if(C)modal({cut:'in'+S.chapter,t:`Chapter ${S.chapter+1}: ${C.t}`,h:C.intro})}

/* ---- actions ---- */
const ACT={
  continue(){S=load();if(!S)return;UI.tab='home';show('base');render()},
  newgame(){const go=()=>diffPick(d=>{newGame(d);show('base');UI.tab='home';render();intro()});
    if(load()||KV.get(SAVE_KEY))modal({t:'Start over?',h:'<p>This replaces your current community. They will be gone for good.</p>',btns:[{t:'Start a new community',cls:'red',fn:go},{t:'Keep my community',cls:'ghost'}]});else go()},
  howto(){modal({t:'How to play',h:HOWTO})},
  quit(){save();show('title');titleRefresh()},
  tab(g){UI.tab=g;$('#sheet').scrollTop=0;render()},
  endday(){const idle=alive().filter(s=>!s.ran).length;if(idle===alive().length&&alive().length)modal({t:'End the day?',h:'<p>Nobody went out today. End it anyway?</p>',btns:[{t:'End day',cls:'pri',fn:()=>setTimeout(doEndDay,0)},{t:'Not yet',cls:'ghost'}]});else doEndDay()},
  intro,
  sendrun(g){UI.runWho=g;UI.tab='map';render()},
  gearof(g){UI.sel=g;UI.tab='gear';render()},
  selsurv(g){UI.sel=g;render()},
  treat(g){const s=alive().find(x=>x.id===g);if(s)treat(s);render()},
  spec(g){const s=alive().find(x=>x.id===g);if(s)specModal(s)},
  leaderpick(){const hs=alive().filter(s=>lvl(s)>=7);modal({t:'Choose a leader',h:'<p>Their best skill decides the kind of leader.</p>',btns:[...hs.map(s=>{const b=['fight','shoot','scav'].sort((x,y)=>s.sk[y]-s.sk[x])[0];return {t:`${esc(fullName(s))} (${LEADERS[b].n})`,fn:()=>{setLeader(s);afterChanges()}}}),{t:'Cancel',cls:'ghost'}]})},
  fulfil(g){const q=S.reqs.find(x=>x.id===g);if(q){fulfil(q);toast('+8 morale, +10 influence')}render()},
  showloc(g){UI.tab='map';UI.mapR=LOCS[g].r;UI.loc=g;render()},
  equip(g){const s=alive().find(x=>x.id===UI.sel);if(s)equip(s,g);render()},
  upg(g){doUpgrade(g);render()},
  build(g){startBuild(g);render()},
  rush(){rush();afterChanges();render()},
  craft(g){const n=g==='ammo'?craftAmmo():g==='molo'?craftMolo():craftPk();if(n)toast(`+${n} ${g==='ammo'?'ammo':g==='molo'?'molotovs':'painkillers'}`);render()},
  radio(g){radioCall(+g)},
  move(g){const B=BASES[g];modal({t:`Move to ${B.n}?`,h:`<p>Costs ${B.cost} influence. Your facilities come with you, and you get ${B.plots} plots, +${B.beds} beds and +${B.def} defense.</p>`,btns:[{t:'Move',cls:'pri',fn:()=>moveBase(g)},{t:'Cancel',cls:'ghost'}]})},
  mapr(g){UI.mapR=g;UI.loc=null;render()},
  loc(g){UI.loc=UI.loc===g?null:g;render();setTimeout(()=>{const c=$('#sheet .card:last-child');if(c&&UI.loc)c.scrollIntoView({behavior:'smooth',block:'nearest'})},30)},
  runwho(g){UI.runWho=g;render()},
  outpost(g){claimOutpost(g);afterChanges();render()},
  quick(g){const s=alive().find(x=>x.id===UI.runWho);if(!s||s.ran)return;const L=LOCS[UI.loc];if(g==='van'){if(S.res.fuel<L.fuel)return;S.res.fuel-=L.fuel}startRun({mode:'quick',loc:UI.loc,who:s,van:g==='van'})},
  explore(){const who=alive().filter(canGo);if(!who.length){toast('Everyone is out or too tired today.');return}
    modal({t:'Who drives?',h:`<p>The van has ${Math.round(S.van.hp)}% health and you have ${S.res.fuel} fuel. Carry ${'capacity depends on the driver'}; the trunk holds 12 more.</p>`,btns:[...who.map(s=>({t:`${esc(fullName(s))} · ${Math.round(s.hp)} hp · ${Math.round(s.fat||0)}% tired`,fn:()=>{setTimeout(()=>startRun({mode:'explore',who:s,van:true,region:'valley'}),0)}})),{t:'Cancel',cls:'ghost'}]})},
  bag(){if(window.RUN)openBag()},
  pause(){if(window.RUN)openPause()},
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const f=ACT[el.dataset.a];if(f){e.preventDefault();if(el.closest('#m-body')&&el.dataset.a!=='bagop')closeModalNow();f(el.dataset.g,el)}});
