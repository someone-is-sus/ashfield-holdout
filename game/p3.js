
/* ================= state, survivors and community rules ================= */
// stat point and difficulty tables live here, ahead of migrate() and the title screen, which read them while the page
// is still loading (p9e.js has the rest of stat points, difficulty and achievements)
const ATTR={
  str:{n:'Strength',d:'Melee damage +8%',k:.08,ic:'strike'},
  end:{n:'Endurance',d:'+8 health, +10 stamina',hp:8,st:10,reg:.06,ic:'meds'},
  aim:{n:'Aim',d:'Gun damage +8%, steadier',k:.08,acc:.02,ic:'shoot'},
  stl:{n:'Stealth',d:'The dead notice you later',k:.08,ic:'search'}};
const ATTR_MAX=5;
const DIFF={
  easy:{n:'Easy',d:'The dead hit softer and go down faster. The horde grows slowly and wounds heal quicker.',zhp:.8,zdmg:.65,sight:.85,horde:.6,heal:4},
  normal:{n:'Normal',d:'The valley as it was meant to be played.',zhp:1,zdmg:1,sight:1,horde:1,heal:0},
  hard:{n:'Hard',d:'The dead are tougher, hit harder and spot you sooner. The horde grows fast and wounds heal slowly.',zhp:1.3,zdmg:1.4,sight:1.15,horde:1.4,heal:-3}};
const ACH_KEY='ashfield-achievements';
const SAVE_KEY='ashfield-scratch-v1',PREF_KEY='ashfield-scratch-prefs';
let S=null;
let PREFS={sound:true,quality:'full',haptics:true};
function loadPrefs(){try{Object.assign(PREFS,JSON.parse(KV.get(PREF_KEY)||'{}'))}catch(e){}}loadPrefs();
function savePrefs(){KV.set(PREF_KEY,JSON.stringify(PREFS))}

function genSurvivor(o={}){
  const t1=pick(GOOD);let t2;
  if(Math.random()<.45)t2=pick(BAD);else{do{t2=pick(GOOD)}while(t2===t1)}
  const s={id:uid(),first:pick(FIRST),last:pick(LAST),
    look:{skin:pick(SKIN),hair:pick(HAIR),hs:RI(0,4),shirt:pick(SHIRT),pants:pick(PANTS)},
    traits:[t1,t2],sk:{fight:RI(0,2),shoot:RI(0,2),scav:RI(0,2)},skx:{fight:0,shoot:0,scav:0},at:{str:0,end:0,aim:0,stl:0},pts:0,
    xp:0,hp:100,bl:0,spec:null,gear:{...STARTER},ran:false,kills:0};
  s.sk[pick(['fight','shoot','scav'])]++;
  if(o.lv){s.xp=LVXP[o.lv-1];s.pts=o.lv-1}
  s.hp=maxHp(s);
  if(o.bl)s.bl=o.bl;
  return s;
}
const fullName=s=>s.first+' '+s.last;
function lvl(s){let l=1;for(let i=0;i<LVXP.length;i++)if(s.xp>=LVXP[i])l=i+1;return l}
const rank=s=>RANKS[lvl(s)-1];
const hasT=(s,t)=>s.traits.includes(t);
function maxHp(s){return 100+(hasT(s,'firefighter')?20:0)-(hasT(s,'frail')?20:0)+6*(lvl(s)-1)+ATTR.end.hp*att(s,'end')}
/* hero stats: what level and skills add on top of gear */
function heroDR(s){return .015*(lvl(s)-1)+.012*s.sk.fight}
function totalDR(s){return Math.min(.6,ARMOR[s.gear.armor].dr+heroDR(s))}
function meleeOf(s,k=s.gear.melee){const g=MELEE[k];return (14+2.5*s.sk.fight+1.8*(lvl(s)-1))*g.dmg*upgMul(k)*(hasT(s,'bruiser')?1.25:1)*(s.spec==='brawler'?1.3:1)*(leaderType()==='fight'?1.1:1)*(1+ATTR.str.k*att(s,'str'))}
function gunOf(s,k=s.gear.gun){const g=GUNS[k];return (26+4*s.sk.shoot+2*(lvl(s)-1))*g.dmg*upgMul(k)*(s.spec==='marksman'?1.3:1)*(1+ATTR.aim.k*att(s,'aim'))}
/* the dead get a little tougher with the hero who meets them (sub-linear) */
function zLvlMul(L,k){return 1+k*Math.pow(Math.max(0,L-1),.85)}
const alive=()=>S?S.surv:[];
const hasSpec=k=>alive().some(s=>s.spec===k);
const countSpec=k=>alive().filter(s=>s.spec===k).length;
const leader=()=>alive().find(s=>s.id===S.leader)||null;
function leaderType(){const l=leader();if(!l)return null;const k=['fight','shoot','scav'].sort((a,b)=>l.sk[b]-l.sk[a])[0];return k}
const outposts=()=>Object.keys(S.locs).filter(k=>S.locs[k].outpost);
// outposts taken over in the field: any city building (towns are laid out the same way every run, from S.mapSeed)
const cityOutposts=()=>S.outB||(S.outB=[]);
const outpostCount=()=>outposts().length+cityOutposts().length;
const bestLvl=()=>Math.max(1,...alive().map(lvl));
function baseTier(){return Math.min(5,Math.max(Math.floor((bestLvl()-1)/2),S.chapter))}
function tierFor(region){return Math.min(5,baseTier()+(REGIONS[region]?.dg||0))}
function capOf(r){const c=30+25*S.fac.storage;return r==='ammo'?c*2:c}
function addRes(r,n){S.res[r]=clamp(S.res[r]+n,0,Math.max(capOf(r),S.res[r]));}  // a long-hunt haul may sit above the limit; it is never cut back
function beds(){return 2+2*S.fac.beds+BASES[S.base].beds}
function plots(){return BASES[S.base].plots}
function plotsUsed(){return Object.keys(FAC).filter(k=>k!=='beds'&&(S.fac[k]>0||(S.build&&S.build.k===k))).length}
function moraleLabel(m=S.morale){return m<20?'Despairing':m<40?'Low':m<60?'Steady':m<80?'Good':'Thriving'}
function addMorale(n){S.morale=clamp(S.morale+n,0,100)}
function addInfl(n){if(n>0&&leaderType()==='scav')n=Math.round(n*1.25);S.infl=Math.max(0,S.infl+n);return n}
function log(t){S.log.unshift({d:S.day,t});if(S.log.length>120)S.log.length=120}
function outpostSlots(){return 1+BASE_ORDER.indexOf(S.base)+(S.fac.radio?1:0)}
function activeNests(){let n=0;for(const k in S.locs){const L=S.locs[k];if(L.nest>0&&S.visited[LOCS[k].r])n+=L.nest}
  if(S.chapter>=4&&!S.story.mother)n++;if(S.chapter>=6&&!S.story.source&&S.visited.cedar)n++;return n}
function totalNests(){let n=0;for(const k in S.locs)n+=S.locs[k].nest;return n+(S.story.mother?0:(S.chapter>=4?1:0))+(S.story.source?0:(S.chapter>=6?1:0))}
function mainSup(k){const s=LOCS[k].sup;return Object.keys(s).sort((a,b)=>s[b]-s[a])[0]}
function fuelFor(k){const r=LOCS[k].r;return LOCS[k].fuel}
function regionLocs(r){return Object.keys(LOCS).filter(k=>LOCS[k].r===r)}

function newGame(diff){
  // the community being replaced is kept as a backup copy, so a save is never lost to a new game
  const old=KV.get(SAVE_KEY);if(old)KV.set(SAVE_KEY+'-prev',old);
  S={v:1,diff:DIFF[diff]?diff:'normal',day:1,res:{food:14,meds:5,ammo:24,mats:10,fuel:8},morale:55,infl:20,horde:10,base:'farm',
    fac:Object.fromEntries(Object.keys(FAC).map(k=>[k,0])),build:null,surv:[],dead:[],stash:{},pk:2,molo:1,
    upg:{},region:'valley',visited:{valley:1,ashfield:1},locs:{},reqs:[],chapter:0,story:{n0:0},nestsBurned:0,
    stats:{runs:0,kills:0,nests:0},log:[],journal:{radio:[],notes:[]},radioIdx:0,van:{hp:100},leader:null,
    recruits:[],pendingSpec:[],won:false,lastDeath:0,seenIntro:false,nextReq:2,hunts:{}};
  S.fac.beds=1;
  for(const k in LOCS)S.locs[k]={stock:100,nest:0,outpost:false,visits:0};
  seedNests('ashfield',2);
  for(let i=0;i<3;i++)S.surv.push(genSurvivor());
  log('The community settles into the farmhouse on Mill Road.');
  save();
}
function seedNests(r,n){
  const ks=shuffle(regionLocs(r).filter(k=>!S.locs[k].outpost&&k!=='grain'));
  for(let i=0;i<Math.min(n,ks.length);i++)S.locs[ks[i]].nest++;
}
function save(){if(!S)return;KV.set(SAVE_KEY,JSON.stringify(S))}
function load(){try{const t=KV.get(SAVE_KEY);if(!t)return null;const d=JSON.parse(t);return migrate(d)}catch(e){try{console.error('save could not be opened',e)}catch(x){}return null}}
function migrate(d){
  if(!d||!d.surv)return null;
  const fresh={stash:{},upg:{},recruits:[],pendingSpec:[],visited:{ashfield:1},journal:{radio:[],notes:[]},story:{n0:0},van:{hp:100},stats:{runs:0,kills:0,nests:0},hunts:{}};
  for(const k in fresh)if(d[k]==null)d[k]=fresh[k];
  for(const k in FAC)if(d.fac[k]==null)d.fac[k]=0;
  for(const k in LOCS)if(!d.locs[k])d.locs[k]={stock:100,nest:0,outpost:false,visits:0};
  d.visited.valley=1;if(d.visited.hwy1)d.visited.bramwell=d.visited.bramwell||0;
  d.surv.forEach(s=>{s.gear=s.gear||{...STARTER};s.skx=s.skx||{fight:0,shoot:0,scav:0};
    // stat points came in later: survivors who already have levels get a point for each one, to spend
    if(!s.at){s.at={str:0,end:0,aim:0,stl:0};s.pts=lvl(s)-1}if(s.pts==null)s.pts=0});
  for(const r of d.recruits||[])if(!r.at){r.at={str:0,end:0,aim:0,stl:0};r.pts=lvl(r)-1}
  if(!DIFF[d.diff])d.diff='normal';
  return d;
}

/* ---- xp ---- */
function giveXP(s,n){
  const before=lvl(s);s.xp+=n;const after=lvl(s);
  if(after>before){s.hp=Math.min(maxHp(s),s.hp+4*(after-before));s.pts=(s.pts||0)+(after-before);
    log(`${fullName(s)} reached level ${after} (${rank(s)}) and has ${plural(s.pts,'stat point')} to spend.`);
    if(after>=3&&!s.spec&&!S.pendingSpec.includes(s.id))S.pendingSpec.push(s.id);
    return after}
  return 0;
}
function skillXP(s,k,n){
  if(s.sk[k]>=5)return;s.skx[k]+=n;const need=14+12*s.sk[k];
  if(s.skx[k]>=need){s.skx[k]-=need;s.sk[k]++;log(`${s.first} got better at ${SKILLS[k].toLowerCase()} (${s.sk[k]}/5).`)}
}

/* ---- gear and stash ---- */
function stashAdd(k,n=1){if(STARTER[slotOf(k)]===k)return;S.stash[k]=(S.stash[k]||0)+n}
function stashTake(k){if(STARTER[slotOf(k)]===k)return true;if(!S.stash[k])return false;if(--S.stash[k]<=0)delete S.stash[k];return true}
function equip(s,k){const sl=slotOf(k);if(s.gear[sl]===k)return;if(!stashTake(k))return;stashAdd(s.gear[sl]);s.gear[sl]=k;save()}
function rollGear(kind){
  const tbl=kind==='melee'?MELEE:kind==='gun'?GUNS:kind==='armor'?ARMOR:BAGS;
  const w={};for(const k in tbl)if(tbl[k].rar)w[k]=tbl[k].rar;return weighted(w)}
function upgCost(k){const l=S.upg[k]||0;return l>=3?null:6*(l+1)}
function upgMul(k){return 1+.1*(S.upg[k]||0)}
function carryCap(s,van){return (van?8:5)+(hasT(s,'packrat')?3:0)+(s.spec==='scout'?2:0)+BAGS[s.gear.bag].cap}

/* ---- facilities ---- */
function facCost(k,l){const c={...FAC[k].cost(l)};if(hasSpec('engineer')&&c.mats)c.mats=Math.ceil(c.mats*.75);return c}
function facDays(k){return Math.max(1,FAC[k].days-(hasSpec('engineer')?1:0))}
function canPay(c){return Object.keys(c).every(r=>S.res[r]>=c[r])}
function pay(c){for(const r in c)S.res[r]-=c[r]}
function costTxt(c){const k=Object.keys(c);return k.length?k.map(r=>`${c[r]} ${RES_S[r].toLowerCase()}`).join(', '):'Free'}
function buildBlock(k){
  const l=S.fac[k]+1,F=FAC[k];
  if(l>F.max)return 'Fully built';
  if(S.build)return S.build.k===k?'Under construction':'Busy building '+FAC[S.build.k].n.toLowerCase();
  if(S.fac[k]===0&&k!=='beds'&&plotsUsed()>=plots())return 'No free plot';
  const need=F.req&&F.req[l];if(need&&!hasSpec(need))return 'Needs a '+SPECS[need].n;
  if(!canPay(facCost(k,l)))return 'Not enough supplies';
  return null;
}
function startBuild(k){if(buildBlock(k))return;const l=S.fac[k]+1;pay(facCost(k,l));S.build={k,l,left:facDays(k)};log(`Started building ${FAC[k].n.toLowerCase()} (level ${l}).`);save()}
function rushCost(){return S.build?15*S.build.left:0}
function rush(){if(!S.build||S.infl<rushCost())return;S.infl-=rushCost();finishBuild();save()}
function finishBuild(){const b=S.build;S.fac[b.k]=b.l;S.build=null;S.story.built=1;addMorale(3);log(`Finished: ${FAC[b.k].n} level ${b.l}.`);return b}
function hasPower(){return S.fac.generator>0&&S.res.fuel>0}
function craftAmmo(){if(!S.fac.workshop||S.res.mats<3)return 0;S.res.mats-=3;let n=8+(alive().some(s=>hasT(s,'tinkerer'))?3:0)+(hasPower()?4:0)+(hasSpec('mechanic')?4:0);addRes('ammo',n);save();return n}
function craftMolo(){if(!S.fac.workshop||S.res.fuel<2||S.res.mats<1)return 0;S.res.fuel-=2;S.res.mats-=1;S.molo+=2;save();return 2}
function craftPk(){if(!S.fac.infirmary||S.res.meds<2)return 0;S.res.meds-=2;S.pk+=3;save();return 3}
function doUpgrade(k){const c=upgCost(k);if(!S.fac.workshop||c==null||S.res.mats<c)return;S.res.mats-=c;S.upg[k]=(S.upg[k]||0)+1;log(`${GEAR(k).n} upgraded to +${S.upg[k]}.`);save()}
function treatCost(){return hasSpec('medic')?1:2}
function treat(s){if(s.bl<=0||S.res.meds<treatCost())return;S.res.meds-=treatCost();s.bl=Math.max(0,s.bl-50);log(`Treated ${s.first}'s blight.`);save()}

/* ---- influence spends ---- */
function radioCall(i){
  const c=RADIO_CALLS[i];if(!S.fac.radio||S.infl<c.cost)return;S.infl-=c.cost;
  if(i===0){const k=pick(Object.keys(LOCS).filter(k=>S.visited[LOCS[k].r]).sort((a,b)=>S.locs[a].stock-S.locs[b].stock).slice(0,4));S.locs[k].stock=100;log(`Radio: scouts report ${LOCS[k].n} is well stocked again.`);toast(`${LOCS[k].n} is restocked.`)}
  if(i===1){S.horde=Math.max(0,S.horde-20);log('Radio: a loud decoy drew the horde away.');toast('Horde pressure −20')}
  if(i===2){save();traderModal('A trader answers your call.');return}
  if(i===3){save();knockModal(genSurvivor({lv:RI(1,3)}),'A survivor answers your call on the radio.');return}
  save();render();
}
function moveBase(k){const B=BASES[k];if((B.ch&&!fullGame())||S.infl<B.cost||S.chapter<(B.ch||0)||BASE_ORDER.indexOf(k)<=BASE_ORDER.indexOf(S.base))return;S.infl-=B.cost;S.base=k;log(`The community moved to ${B.n}.`);addMorale(6);save()}
function claimOutpost(k){if(S.infl<60||S.locs[k].nest>0||outpostCount()>=outpostSlots()||S.locs[k].outpost)return;S.infl-=60;S.locs[k].outpost=true;log(`Claimed ${LOCS[k].n} as an outpost.`);save()}
function setLeader(s){if(lvl(s)<7)return;S.leader=s.id;log(`${fullName(s)} now leads the community as ${LEADERS[leaderType()].n}.`);save()}
function chooseSpec(s,k){s.spec=k;S.pendingSpec=S.pendingSpec.filter(i=>i!==s.id);log(`${fullName(s)} became the community's ${SPECS[k].n.toLowerCase()}.`);save()}

/* ---- requests ---- */
const NEED_WHY={meds:['an infected tooth that keeps them up at night','a cut that will not close','a fever that came on fast'],food:['skipping meals so the others could eat','not eating enough to keep going'],mats:['wanting to patch the leaking roof over the bunks','building a cot for the new arrivals'],ammo:['being nervous about the night watch','having only two rounds left in their pistol']};
function genRequest(){
  const t=weighted({need:5,bounty:alive().length>=2?2:0,stranded:2});
  const days=RI(3,4);
  if(t==='need'){const s=pick(alive());const r=pick(['meds','food','mats','ammo']);return {id:uid(),t,days,who:s.id,res:r,amt:r==='ammo'?RI(6,10):RI(3,5),why:pick(NEED_WHY[r])}}
  const locs=Object.keys(LOCS).filter(k=>S.visited[LOCS[k].r]&&k!=='rail'&&k!=='dam');
  return {id:uid(),t,days,loc:pick(locs)};
}
function reqText(q){
  if(q.t==='need'){const s=alive().find(x=>x.id===q.who);return {h:`${s?s.first:'Someone'} needs ${RES_N[q.res].toLowerCase()}`,d:`${s?s.first:'They'} keeps ${q.why}. Give ${q.amt} ${RES_S[q.res].toLowerCase()} from stores for +8 morale and +10 influence.`}}
  if(q.t==='bounty')return {h:q.story?'Sample: a plague-carrier':'Bounty: a plague-carrier',d:`A plague-carrier was seen at ${LOCS[q.loc].n}. Kill it${q.story?' and cut a sample for Dr. Okoro':''} for ${q.story?'the story':'50 influence'}.`};
  return {h:'Stranded survivor',d:`Someone is trapped at ${LOCS[q.loc].n}. Find and recruit them for +15 influence.`};
}
function fulfil(q){if(q.t!=='need'||S.res[q.res]<q.amt)return;S.res[q.res]-=q.amt;addMorale(8);addInfl(10);S.reqs=S.reqs.filter(x=>x!==q);log(`Helped with a request: ${reqText(q).h.toLowerCase()}.`);save()}
function reqAt(loc){return S.reqs.filter(q=>q.loc===loc)}

/* ---- defense and the horde ---- */
function defense(ammoSpend=Math.min(15,S.res.ammo)){
  let d=0;for(const s of alive()){let v=12+6*s.sk.fight+3*s.sk.shoot+(hasT(s,'lightsleeper')?10:0);d+=v*clamp(s.hp/maxHp(s),.2,1)}
  d+=20*S.fac.tower+15*S.fac.fence+BASES[S.base].def+5*outpostCount()+(leaderType()==='fight'?20:0)+2*ammoSpend;
  return Math.round(d);
}
function hordeStrength(){return 40+4*S.day+8*activeNests()}
function hordeRise(){return Math.max(1,Math.round(Math.max(2,5+5*activeNests()-S.fac.fence-outpostCount())*dif().horde))}

/* ---- end of day ---- */
function endDay(){
  const R=[];const res0={...S.res};
  // generator
  const power=hasPower();if(power){S.res.fuel--;R.push('The generator burned 1 fuel.')}
  // gardens and outposts
  if(S.fac.garden){let f=3*S.fac.garden;if(power)f+=Math.ceil(f/2);f+=2*alive().filter(s=>hasT(s,'greenthumb')).length;if(huntDone('vault'))f*=2;addRes('food',f)}
  for(const k of outposts())addRes(mainSup(k),2);
  for(const o of cityOutposts())addRes(o.sup,2);
  if(leaderType()==='shoot')addRes('ammo',2);
  // eat
  let need=alive().reduce((a,s)=>a+(hasT(s,'appetite')?2:1),0)-countSpec('cook')-(S.fac.kitchen>=2?1:0);need=Math.max(alive().length?1:0,need);
  const short=Math.max(0,need-S.res.food);S.res.food=Math.max(0,S.res.food-need);
  if(short>0){addMorale(-15);R.push(`<span class="bad-t">Not enough food: ${plural(short,'person')} went hungry.</span>`)}
  // heal, starve, blight
  const heal=dif().heal+8+8*S.fac.infirmary+6*countSpec('medic')+4*alive().filter(s=>hasT(s,'fieldmedic')).length+(power&&S.fac.infirmary?4:0)+(S.morale>65?4:0);
  const hungry=shuffle(alive().slice()).slice(0,short).map(s=>s.id);
  const gone=[];
  for(const s of alive()){
    if(hungry.includes(s.id)){s.hp-=15}else s.hp=Math.min(maxHp(s),s.hp+heal);
    if(s.hp<maxHp(s)*.4&&S.res.meds>0){S.res.meds--;s.hp=Math.min(maxHp(s),s.hp+20);R.push(`${s.first} used 1 meds on bad wounds.`)}
    if(s.bl>0){s.bl+=Math.max(1,4-2*S.fac.infirmary);if(s.bl>=100){gone.push([s,'turned from the blight'])}}
    if(s.hp<=0)gone.push([s,'starved']);
  }
  for(const [s,why] of gone)kill(s,why,R);
  // training yard
  if(S.fac.training)for(const s of alive())if(!s.ran){skillXP(s,'fight',3);skillXP(s,'shoot',3)}
  // construction
  if(S.build){S.build.left--;if(S.build.left<=0){const b=finishBuild();R.push(`<b>${FAC[b.k].n}</b> is finished (level ${b.l}).`)}}
  // van
  const fix=20+(hasSpec('mechanic')?40:0)+(S.fac.workshop>=2?30:0)+(huntDone('tanker')?30:0);S.van.hp=Math.min(100,S.van.hp+fix);
  // morale
  let dm=0;if(S.fac.kitchen)dm+=4*S.fac.kitchen;dm+=4*countSpec('cook');
  const over=alive().length-beds();if(over>0){dm-=5*over;R.push(`<span class="bad-t">Overcrowded: ${over} without a bed.</span>`)}
  dm+=S.morale<50?1:S.morale>60?-1:0;addMorale(dm);
  // requests
  for(const q of S.reqs.slice()){if(q.story)continue;q.days--;if(q.days<=0){S.reqs=S.reqs.filter(x=>x!==q);addMorale(-6);R.push(`<span class="bad-t">A request expired: ${reqText(q).h.toLowerCase()}.</span>`)}}
  if(S.reqs.filter(q=>!q.story).length<2&&--S.nextReq<=0&&alive().length){S.reqs.push(genRequest());S.nextReq=RI(1,3);R.push('Someone has a new request (Crew tab).')}
  // restock
  for(const k in S.locs)S.locs[k].stock=Math.min(100,S.locs[k].stock+4);
  huntsDaily(R);
  // horde
  const rise=hordeRise();S.horde=Math.min(100,S.horde+rise);
  if(S.diff==='hard'&&alive().length)S.stats.hardDays=(S.stats.hardDays||0)+1;
  // leaving at low morale
  if(S.morale<20&&alive().length>1&&Math.random()<.3){const s=pick(alive().filter(x=>x.id!==S.leader));if(s){kill(s,'left the community in the night',R)}}
  // new nests late game
  if(S.won&&Math.random()<.15)seedNests(pick(Object.keys(S.visited).filter(r=>REGIONS[r].type==='town')),1);
  S.day++;
  for(const s of alive()){s.fat=Math.max(0,(s.fat||0)-restOf(s));s.ran=false}
  // recruits who meet you at home
  for(const r of S.recruits.splice(0)){if(alive().length<beds()){S.surv.push(r);R.push(`${fullName(r)} joined the community.`);log(`${fullName(r)} joined.`)}else R.push(`${r.first} came to the gate, but there was no free bed.`)}
  const diff=RES.map(r=>{const d=S.res[r]-res0[r];return d?`<span class="chip" style="--c:${RES_C[r]}">${ic(r)}${d>0?'+':''}${d}</span>`:''}).join('');
  return {R,diff,rise};
}
function kill(s,why,R){
  S.surv=S.surv.filter(x=>x!==s);S.dead.unshift({n:fullName(s),why,d:S.day,lv:lvl(s),look:s.look,id:s.id});
  if(S.leader===s.id)S.leader=null;addMorale(-10);S.lastDeath=S.day;
  S.reqs=S.reqs.filter(q=>q.who!==s.id);
  log(`${fullName(s)} ${why}.`);if(R)R.push(`<span class="bad-t">${fullName(s)} ${why}.</span>`);
}

/* night: horde first, otherwise at most one of radio / campfire / event */
function nightResult(){
  if(S.horde>=100&&alive().length)return {horde:hordeAttack()};
  const canRadio=(S.fac.radio||S.chapter>=1)&&S.radioIdx<RADIO_LOGS.length&&RADIO_LOGS[S.radioIdx][0]<=S.chapter+1;
  if(canRadio&&Math.random()<.55){const L=RADIO_LOGS[S.radioIdx++];S.journal.radio.push(S.radioIdx-1);return {radio:L}}
  if(alive().length>=2&&Math.random()<.35)return {camp:true};
  if(Math.random()<(leaderType()==='scav'?.5:.4))return {event:true};
  return {};
}
function hordeAttack(){
  const spend=Math.min(15,S.res.ammo),def=defense(spend),str=hordeStrength();S.res.ammo-=spend;
  const out={def,str,spend,won:def>=str,lines:[]};
  if(out.won){for(const s of alive()){s.hp=Math.max(1,s.hp-RI(3,9));skillXP(s,'fight',4)}addMorale(6);log(`The horde hit the base and broke on the walls (defense ${def} vs ${str}).`)}
  else{const gap=str-def;const lf=Math.ceil(S.res.food*.3),lm=Math.ceil(S.res.mats*.3);S.res.food-=lf;S.res.mats-=lm;out.lines.push(`Lost ${lf} food and ${lm} materials.`);
    for(const s of alive().slice()){s.hp-=Math.round(gap*R(.3,.7)+R(5,12));if(s.hp<=0)kill(s,'died holding the gate against the horde',out.lines)}
    addMorale(-12);log(`The horde broke into the base (defense ${def} vs ${str}).`)}
  S.horde=20;return out;
}

/* ---- story ---- */
function chapterDone(){const C=STORY[S.chapter];return C&&C.goals.every(g=>{try{return g[1]()}catch(e){return false}})}
function storyTick(){
  const out=[];
  while(S.chapter<STORY.length&&!storyGated()&&chapterDone()){
    const C=STORY[S.chapter];addInfl(C.reward);addMorale(10);log(`Chapter ${S.chapter+1} complete: ${C.t}.`);
    out.push({cut:'out'+S.chapter,t:`Chapter ${S.chapter+1} complete`,h:C.outro+`<p class="muted">+${C.reward} influence, +10 morale.</p>`});
    S.chapter++;
    if(storyGated()){out.push({paywall:1});break}
    if(S.chapter<STORY.length){startChapter(S.chapter);const N=STORY[S.chapter];out.push({cut:'in'+S.chapter,t:`Chapter ${S.chapter+1}: ${N.t}`,h:N.intro})}
  }
  if(S.chapter>=STORY.length&&!S.won&&totalNests()===0){S.won=true;out.push({t:'The valley is free',h:'<p>Every rot nest in the valley is ash. You did it.</p><p class="muted">You can keep playing. New nests may take root over time.</p>',win:true})}
  return out;
}
function startChapter(c){
  S.story.c0={...S.stats};
  if(c===2&&!S.reqs.some(q=>q.story)){S.reqs.push({id:uid(),t:'bounty',story:1,days:99,loc:pick(['school','hardware','motel','houses','site'])})}
  if(c===3){S.story.n0=S.nestsBurned;seedNests('ashfield',3)}
}
