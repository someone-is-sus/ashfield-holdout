/* ================= stat points, difficulty, achievements ================= */
// Stat points: a survivor gets one point for every level past 1 and the player spends it on the Crew tab, up to 5 in each
// stat. Fighting, Shooting and Scavenging still grow by use. Survivors from older saves get points for the levels they have.
const ATTR={
  str:{n:'Strength',d:'Melee damage +8%',k:.08,ic:'strike'},
  end:{n:'Endurance',d:'+8 health, +10 stamina',hp:8,st:10,reg:.06,ic:'meds'},
  aim:{n:'Aim',d:'Gun damage +8%, steadier',k:.08,acc:.02,ic:'shoot'},
  stl:{n:'Stealth',d:'The dead notice you later',k:.08,ic:'search'}};
const ATTR_MAX=5;
function att(s,k){return (s&&s.at&&s.at[k])||0}
function stMax(s){return 100+ATTR.end.st*att(s,'end')}
function stealthMul(s){return 1-ATTR.stl.k*att(s,'stl')}
function attrBlock(s){
  const p=s.pts||0;
  return `<div class="attrs">${p>0?`<div class="anote">${ic('star')}${esc(s.first)} has ${plural(p,'stat point')} to spend</div>`:''}${Object.keys(ATTR).map(k=>{const A=ATTR[k],v=att(s,k),can=p>0&&v<ATTR_MAX;
    return `<div class="attr"><div class="an">${ic(A.ic)}<b>${A.n}</b></div><small>${A.d}</small>${pips(v)}${can?`<button class="btn sm grn aplus" data-a="statup" data-g="${s.id}|${k}" aria-label="Add a point to ${A.n}">+</button>`:''}</div>`}).join('')}</div>`;
}
function statUp(s,k){
  if(!s||!ATTR[k]||!(s.pts>0)||att(s,k)>=ATTR_MAX)return;
  s.at=s.at||{str:0,end:0,aim:0,stl:0};s.at[k]++;s.pts--;
  if(k==='end')s.hp=Math.min(maxHp(s),s.hp+ATTR.end.hp);
  log(`${s.first} put a point into ${ATTR[k].n.toLowerCase()} (${s.at[k]}/${ATTR_MAX}).`);sfx('pick');save();
}
ACT.statup=g=>{const [id,k]=String(g).split('|');statUp(alive().find(x=>x.id===id),k);render()};

/* ---- difficulty: picked for a new community, can be changed from the Menu ---- */
const DIFF={
  easy:{n:'Easy',d:'The dead hit softer and go down faster. The horde grows slowly and wounds heal quicker.',zhp:.8,zdmg:.65,sight:.85,horde:.6,heal:4},
  normal:{n:'Normal',d:'The valley as it was meant to be played.',zhp:1,zdmg:1,sight:1,horde:1,heal:0},
  hard:{n:'Hard',d:'The dead are tougher, hit harder and spot you sooner. The horde grows fast and wounds heal slowly.',zhp:1.3,zdmg:1.4,sight:1.15,horde:1.4,heal:-3}};
function dif(){return DIFF[S&&S.diff]||DIFF.normal}
function diffPick(cb,cur){
  modal({t:cur?'Difficulty':'Choose a difficulty',h:`<p>${cur?'The change starts right away. Your community and progress stay as they are.':'You can change it later from the Menu.'}</p>`,
    btns:[...Object.keys(DIFF).map(k=>({t:`${DIFF[k].n}${k===cur?' · current':''}<small class="dsub">${DIFF[k].d}</small>`,cls:'dbtn'+(k===(cur||'normal')?' pri':''),fn:()=>{setTimeout(()=>cb(k),0)}})),{t:'Cancel',cls:'ghost'}]});
}
ACT.difficulty=()=>diffPick(k=>{if(!S||k===S.diff)return;S.diff=k;log(`Difficulty set to ${DIFF[k].n}.`);save();toast(`Difficulty: ${DIFF[k].n}`);render()},S&&S.diff||'normal');

/* ---- achievements: kept on the device across communities, work offline ---- */
const ACH_KEY='ashfield-achievements';
let ACH={};try{ACH=JSON.parse(KV.get(ACH_KEY)||'{}')||{}}catch(e){ACH={}}
const stc=k=>(S&&S.stats&&S.stats[k])||0;
const facBuilt=()=>Object.keys(FAC).filter(k=>k!=='beds'&&S.fac[k]>0).length;
const topStat=()=>Math.max(0,...alive().map(s=>Math.max(0,...Object.values(s.at||{}))));
const ACHS=[
  ['nest1','Firestarter','Burn your first rot nest','fire',()=>[stc('nests'),1]],
  ['nest10','Scorched earth','Burn 10 rot nests','fire',()=>[stc('nests'),10]],
  ['inf1','Squatters out','Clear an infested building','rot',()=>[stc('infested'),1]],
  ['inf10','Clean sweep','Clear 10 infested buildings','rot',()=>[stc('infested'),10]],
  ['kill100','A hundred down','Kill 100 of the dead','skull',()=>[stc('kills'),100]],
  ['kill1000','A thousand down','Kill 1,000 of the dead','skull',()=>[stc('kills'),1000]],
  ['search200','Nothing left behind','Search 200 containers','search',()=>[stc('searches'),200]],
  ['craft10','Handy','Craft 10 pieces of gear','workshop',()=>[stc('crafted'),10]],
  ['scout5','Eyes on the city','Climb 5 lookouts','map',()=>[stc('scouts'),5]],
  ['day30','A month on Mill Road','Survive 30 days','home',()=>[S.day,30]],
  ['day100','The long haul','Survive 100 days','home',()=>[S.day,100]],
  ['crew8','Full table','Have 8 people in the community','crew',()=>[alive().length,8]],
  ['hero','Hero of the valley','Get a survivor to level 7','star',()=>[bestLvl(),7]],
  ['legend','Legend','Get a survivor to level 10','star',()=>[bestLvl(),10]],
  ['stat5','Specialist','Put 5 points into one stat','strike',()=>[topStat(),5]],
  ['build5','Builder','Have 5 facilities built','base',()=>[facBuilt(),5]],
  ['out3','Spreading out','Hold 3 outposts at once','flag',()=>[outpostCount(),3]],
  ['ch4','Halfway there','Reach chapter 4 of the story','log',()=>[S.chapter+1,4]],
  ['won','The valley is free','Burn every rot nest and finish the story','smile',()=>[S.won?1:0,1]],
  ['hard30','Hard as nails','Survive 30 days on Hard','shield',()=>[stc('hardDays'),30]]];
function achProg(a){try{const [v,n]=a[4]();return [Math.max(0,Math.min(v,n)),n]}catch(e){return [0,1]}}
function achCheck(){
  if(!S)return;const got=[];
  for(const a of ACHS){if(ACH[a[0]])continue;const [v,n]=achProg(a);if(v>=n){ACH[a[0]]=Date.now();got.push(a)}}
  if(!got.length)return;
  try{KV.set(ACH_KEY,JSON.stringify(ACH))}catch(e){}
  const t=got.length===1?`Achievement: ${got[0][1]}`:`${got.length} achievements unlocked`;
  if(window.RUN&&!$('#run').hidden)msg(`${ic('star')} ${esc(t)}`,3);else toast(t);
  sfx('pick');hap&&hap('light');
}
function achModal(){
  const n=ACHS.filter(a=>ACH[a[0]]).length;
  modal({t:'Achievements',tapOut:true,h:`<p class="muted">${n} of ${ACHS.length} unlocked. They stay on this device, even if you start a new community.</p><div class="achs">${ACHS.map(a=>{const ok=!!ACH[a[0]],[v,m]=S?achProg(a):[0,1];
    return `<div class="ach ${ok?'ok':''}"><span class="aic">${ic(a[3])}</span><div><b>${esc(a[1])}</b><small>${esc(a[2])}</small>${!ok&&S&&m>1?`<div class="ap">${bar(v,m)}<em>${v}/${m}</em></div>`:''}</div>${ok?'<span class="pill ok">Done</span>':''}</div>`}).join('')}</div>`,
    btns:[{t:'Close',cls:'pri'}]});
}
ACT.ach=()=>achModal();
setInterval(()=>{try{if(window.RUN&&!RUN.paused&&!$('#run').hidden)achCheck()}catch(e){}},2000);

(function(){const st=document.createElement('style');st.textContent=`
.attrs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:8px;border:2px dashed #d9c6a6;border-radius:12px}
.anote{grid-column:1/-1;display:flex;align-items:center;gap:6px;font-weight:800;font-size:13px;color:var(--ink);background:#ffe9a8;border-radius:9px;padding:4px 8px}
.anote svg{width:16px;height:16px}
.attr{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:6px;row-gap:2px}
.attr .an{display:flex;align-items:center;gap:4px;font-size:12.5px;color:var(--ink)}.attr .an svg{width:15px;height:15px}
.attr small{grid-column:1;font-size:11px;font-weight:700;color:var(--ink-2);line-height:1.2}
.attr .pips{grid-column:1}
.attr .aplus{grid-column:2;grid-row:1/4;min-height:36px;min-width:40px;padding:0;font-size:22px;line-height:1}
.tab{position:relative}.tdot{position:absolute;top:3px;right:calc(50% - 18px);width:11px;height:11px;border-radius:50%;background:#ff7a3c;border:2px solid var(--ink)}
.btn.dbtn{flex-direction:column;gap:2px;line-height:1.15;padding-top:8px;padding-bottom:8px}.dsub{display:block;font-family:var(--f-b);font-size:12px;font-weight:700;color:var(--ink-2)}
.achs{display:grid;gap:7px}
.ach{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:9px;padding:7px 9px;border:2px solid #d9c6a6;border-radius:12px;background:#fbf3e4}
.ach .aic{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#e4d6bd;color:#8a7a60}.ach .aic svg{width:19px;height:19px}
.ach.ok{border-color:var(--ink);background:#fff}.ach.ok .aic{background:#ffe17a;color:var(--ink)}
.ach b{display:block;font-size:14px}.ach small{display:block;font-size:12px;font-weight:700;color:var(--ink-2)}
.ach .ap{display:flex;align-items:center;gap:6px;margin-top:3px}.ach .ap .bar{flex:1}.ach .ap em{font-style:normal;font-size:11.5px;font-weight:800;color:var(--ink-2)}
#rmsg svg{width:18px;height:18px;vertical-align:-3px}`;document.head.appendChild(st)})();
