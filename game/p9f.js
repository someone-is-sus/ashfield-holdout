/* ================= long hunts: hard "find something" quests with a big reward ================= */
// Each hunt (HUNTS in p2.js) is three finds in a row. A find sits in one glowing gold container at a named place, with
// elite dead around it. The last one is held by a keeper, a boss with a name, and opening it is slow and loud.
// A find only counts once it is carried home alive: die or drop everything and it stays out there for the next try.
// State lives in S.hunts {key:{st,seen,done}}; old saves get an empty one in migrate().
function hst(k){if(!S.hunts)S.hunts={};return S.hunts[k]||(S.hunts[k]={st:0})}
function huntDone(k){return !!(S&&S.hunts&&S.hunts[k]&&S.hunts[k].done)}
function huntsDone(){return S&&S.hunts?Object.keys(HUNTS).filter(huntDone).length:0}
function huntOpen(k){try{return !!HUNTS[k].need()}catch(e){return false}}
function huntStep(k){if(!huntOpen(k)||huntDone(k))return null;return HUNTS[k].steps[hst(k).st]||null}
function huntAt(loc){return Object.keys(HUNTS).filter(k=>{const s=huntStep(k);return s&&s.loc===loc})}
function huntItemName(it){const H=HUNTS[it.h];return H&&H.steps[it.st]?H.steps[it.st].it:'A find'}

/* ---- out on a run ---- */
// called from storyHooks for every place on the map that is being built
function huntHooks(M,k){
  for(const h of huntAt(k)){
    const H=HUNTS[h],n=hst(h).st,fin=n===H.steps.length-1;
    if(RUN.bag.some(b=>b.k==='hunt'&&b.h===h&&b.st===n))continue;
    const cs=M.conts.filter(c=>c.loc===k&&c.bid>=0&&c.kind!=='car'&&!c.story&&!c.hunt);
    const c=cs.length?pick(cs):M.conts.find(c=>c.loc===k&&!c.story&&!c.hunt);if(!c)continue;
    c.hunt={h,st:n,fin};
    const guards=[['runner','hollow','runner'],['stalker','brute','runner','plated'],['plated','stalker','brute','runner','stalker']][Math.min(2,n)].concat(H.hard?['juggernaut','stalker','plated']:[]);
    const at=(d)=>{const a=R(0,6.28),r=R(d*.5,d);return {x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r}};
    for(const t of guards){const p=at(110);const z=spawnZ(t,p.x,p.y,{elite:true});if(z){z.guard=1;resolveCircle(z,z.r,M)}}
    if(fin){const p=at(60);const z=spawnZ(H.keeper.type,p.x,p.y,{elite:true,hpMul:(H.hard?3.6:2.6)*(H.keeper.hp||1)});
      if(z){z.keeper=h;z.kn=H.keeper.n;z.r*=1.2;z.dmg*=1.15;resolveCircle(z,z.r,M);c.kid=z.id}}
  }
}
function keeperAlive(c){return !!(c.kid&&RUN.zs.some(z=>z.id===c.kid&&!z.dead))}
function huntVerb(c){const s=HUNTS[c.hunt.h].steps[c.hunt.st];return s.verb||'Search for '+s.it.replace(/^The /,'the ')}
// false while the keeper still stands guard
function huntCanOpen(c){
  if(!c.hunt||!c.hunt.fin||!keeperAlive(c))return true;
  msg(`${esc(HUNTS[c.hunt.h].keeper.n)} is still guarding the ${esc(HUNTS[c.hunt.h].steps[c.hunt.st].cache||'place')}. Kill it first.`,3);sfx('hurt');return false;
}
function huntSearchMul(c){return c.hunt?(c.hunt.fin?4:1.6):1}
function huntFound(it){const H=HUNTS[it.h];msg(`${ic('star')} Found ${esc(huntItemName(it))}! Get it home alive.`,4);ftext(RUN.P.x,RUN.P.y-44,'★ '+huntItemName(it),'#ffcf4a');sfx('pick');hap&&hap('medium')}
function huntKeeperDown(z){
  const H=HUNTS[z.keeper];RUN.bossXP+=60;S.stats.keepers=(S.stats.keepers||0)+1;
  msg(`${ic('star')} ${esc(z.kn)} is down! Now open the ${esc(H.steps[H.steps.length-1].cache||'cache')}.`,4);RUN.shake=Math.max(RUN.shake,10);sfx('boom');hap&&hap('heavy');
  [randGearItem(),{k:'gear',g:rollGear('armor')},randDrop(),randDrop()].forEach((it,i)=>RUN.drops.push({x:z.x+R(-16,16)+i*10,y:z.y+R(-12,12),it,bob:R(0,6)}));
}
// the keeper's name over its health bar (2D and 3D views)
function keeperTag(c,n,x,y){c.save();c.font='700 13px Fredoka, sans-serif';c.textAlign='center';c.textBaseline='bottom';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#3a2a22';c.strokeText('★ '+n,x,y);c.fillStyle='#ffcf4a';c.fillText('★ '+n,x,y);c.restore()}
// names the keeper the first time you get close
setInterval(()=>{try{if(!window.RUN||!RUN.zs||RUN.paused||$('#run').hidden)return;const P=RUN.P;
  for(const z of RUN.zs)if(z.keeper&&!z.ann&&hyp(z.x-P.x,z.y-P.y)<340){z.ann=1;msg(`${ic('skull')} <b>${esc(z.kn)}</b> guards this place.`,3.5);break}}catch(e){}},400);

/* ---- home ---- */
// a find carried home; returns a line for the run summary
function huntHome(it){
  const H=HUNTS[it.h];if(!H||huntDone(it.h))return '';
  const st=hst(it.h);if(st.st!==it.st)return '';
  st.st++;log(`Long hunt, ${H.n}: brought home ${huntItemName(it).replace(/^The /,'the ')}.`);
  if(st.st<H.steps.length)return `<p class="note hunt">${ic('star')}<span><b>${esc(H.n)}</b>: ${esc(huntItemName(it))} is safe at home. Next: ${esc(H.steps[st.st].t)}.</span></p>`;
  huntReward(it.h);
  setTimeout(()=>modal({t:`${ic('star')} Long hunt complete`,h:`<div class="eyebrow">${esc(H.n)}</div>${H.outro}<div class="hunt-win">${ic('star')}<span>${esc(H.rd)}.</span></div>`}),0);
  return `<p class="note hunt">${ic('star')}<span><b>${esc(H.n)}</b> is complete!</span></p>`;
}
function huntReward(k){
  const H=HUNTS[k],W=H.reward,st=hst(k);st.done=1;st.day=S.day;
  if(W.gear)stashAdd(W.gear);
  // the haul is allowed past the storage limit, so none of it goes to waste
  for(const r in W.res||{})S.res[r]=(S.res[r]||0)+W.res[r];
  if(W.infl)addInfl(W.infl);addMorale(15);
  if(W.wren){const s=genSurvivor({lv:8});Object.assign(s,{first:'Wren',last:'Halvorsen',spec:'scout',traits:['lightfoot','steady']});s.gear.gun='whisper';s.hp=maxHp(s);
    if(alive().length<beds()){S.surv.push(s);log('Wren Halvorsen joined the community.')}else{S.recruits.push(s);log('Wren Halvorsen waits at the gate for a free bed.')}}
  S.stats.hunts=(S.stats.hunts||0)+1;log(`Long hunt complete: ${H.n}.`);save();
}
// end of day: tell the player when a new hunt opens up
function huntsDaily(R){for(const k in HUNTS){if(!huntOpen(k)||huntDone(k))continue;const st=hst(k);if(st.seen)continue;st.seen=1;R.push(`<b>A lead:</b> ${esc(HUNTS[k].n)}. See Long hunts on the Crew tab.`)}}

/* ---- the Crew tab and the map ---- */
function huntsSection(){
  let h=`<div class="sec"><h2>Long hunts</h2><span>${huntsDone()} of ${Object.keys(HUNTS).length} done · very hard</span></div>`;
  for(const k in HUNTS){const H=HUNTS[k],open=huntOpen(k),done=huntDone(k),n=done?H.steps.length:hst(k).st;
    const steps=H.steps.map((s,i)=>i<n?`<li class="ok">${esc(s.t)}</li>`:i===n&&open?`<li class="cur">${esc(s.t)}</li>`:`<li class="unk">???</li>`).join('');
    h+=`<div class="card hunt${done?' done':''}${open?'':' locked'}"><div class="c-h"><div><div class="eyebrow">${ic('star')}${esc(H.where)} · ${done?'Complete':open?`Find ${Math.min(n+1,H.steps.length)} of ${H.steps.length}`:'Locked'}</div><div class="c-t">${esc(H.n)}</div></div>${done?'<span class="pill ok">Done</span>':H.final?'<span class="pill bad">Final · hardest</span>':open?'<span class="pill bad">Very hard</span>':''}</div>
    <p>${esc(open||done?H.lead:H.lock+(H.reqs?':':'.'))}</p>${open||done?`<ul class="goals hsteps">${steps}</ul>`:H.reqs?huntReqs(H):''}
    <div class="hunt-rw">${ic('star')}<span><b>Reward:</b> ${esc(H.rd)}</span></div>
    ${open&&!done?`<div class="row"><button class="btn sm" data-a="showloc" data-g="${H.steps[n].loc}">${ic('map')}Show on map</button>${n===H.steps.length-1?`<span class="muted hk">${ic('skull')}Held by ${esc(H.keeper.n)}</span>`:''}</div>`:''}</div>`}
  return h;
}
function huntReqs(H){return `<ul class="goals hreqs">${H.reqs.map(r=>{let ok=false,pr='';try{ok=!!r[1]()}catch(e){}if(!ok&&r[2]){try{const [a,b]=r[2]();pr=` <span class="gp">${Math.max(0,Math.min(a,b))}/${b}</span>`}catch(e){}}return `<li class="${ok?'ok':''}">${esc(r[0])}${pr}</li>`}).join('')}</ul>`}
function huntPin(x,y){return `<g class="hpin"><circle cx="${x+5}" cy="${y-5}" r="3.4" fill="#ffcf4a" stroke="#3a2a22" stroke-width=".8"/><path d="M${x+5} ${y-7.4} l.75 1.6 1.7 .2 -1.25 1.15 .35 1.7 -1.55 -.85 -1.55 .85 .35 -1.7 -1.25 -1.15 1.7 -.2z" fill="#3a2a22"/></g>`}
function huntNotes(k){return huntAt(k).map(h=>{const s=huntStep(h),fin=s===HUNTS[h].steps[HUNTS[h].steps.length-1];return `<div class="note hunt">${ic('star')}<span><b>${esc(HUNTS[h].n)}:</b> ${esc(s.t)}.${fin?` ${esc(HUNTS[h].keeper.n)} and its pack are waiting.`:' Elite dead guard it.'}</span></div>`}).join('')}

(function(){const st=document.createElement('style');st.textContent=`
.card.hunt{border-color:#3a2a22;background:linear-gradient(180deg,#fff4d6,#fffaf0 60%)}
.card.hunt .eyebrow{display:flex;align-items:center;gap:4px;color:#9a6a12}.card.hunt .eyebrow svg{width:13px;height:13px}
.card.hunt.locked{background:#efe6d6;opacity:.85}.card.hunt.locked .c-t{color:#7a6a58}
.card.hunt.done{background:linear-gradient(180deg,#e6f6d8,#fbfff4 60%)}
.hsteps li.cur{font-weight:800}.hsteps li.unk{color:#a8977e;font-style:italic}
.hunt-rw,.hunt-win{display:flex;gap:7px;align-items:flex-start;margin:8px 0 2px;padding:7px 9px;border-radius:11px;background:#ffe9a8;border:2px solid #e0b64a;font-weight:700;font-size:13px;line-height:1.3}
.hunt-rw svg,.hunt-win svg{flex:none;width:17px;height:17px;color:#9a6a12}
.hunt-win{font-size:14.5px;background:#ffe17a;border-color:#3a2a22}
.hk{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:800}.hk svg{width:15px;height:15px}
.note.hunt{display:flex;gap:6px;align-items:flex-start;background:#fff1c4;border-color:#e0b64a}.note.hunt svg{flex:none;color:#9a6a12}
#rmsg b{color:#ffcf4a}`;document.head.appendChild(st)})();
