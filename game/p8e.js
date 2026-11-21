/* ================= base crafting: weapons, armour, bags ================= */
// ws = workshop level needed; pw = needs a running generator. Crafted gear goes to the stash.
// The bench makes one piece of gear a day (two with a Mechanic). Top-tier gear (rifle, SMG, plate, hazmat...) stays loot-only.
const RECIPES=[
  {g:'bat',ws:1,c:{mats:6}},{g:'crowbar',ws:1,c:{mats:8}},{g:'hoodie',ws:1,c:{mats:5,food:2}},{g:'school',ws:1,c:{mats:6}},
  {g:'machete',ws:2,c:{mats:12}},{g:'axe',ws:2,c:{mats:16,fuel:1}},{g:'leather',ws:2,c:{mats:12,food:3}},{g:'moto',ws:2,c:{mats:18}},
  {g:'hiking',ws:2,c:{mats:14}},{g:'revolver',ws:2,c:{mats:20,ammo:6}},{g:'shotgun',ws:2,c:{mats:24,ammo:8}},{g:'crossbow',ws:2,c:{mats:18}},
  {g:'sledge',ws:2,pw:1,c:{mats:22}},{g:'firecoat',ws:2,pw:1,c:{mats:20,meds:2}},{g:'riot',ws:2,pw:1,c:{mats:28}},{g:'duffel',ws:2,pw:1,c:{mats:20}},
];
function craftCost(R){const c={...R.c};if(hasSpec('mechanic')&&c.mats)c.mats=Math.ceil(c.mats*.8);return c}
function craftPerDay(){return hasSpec('mechanic')?2:1}
function craftsLeft(){if(S.craftDay!==S.day){S.craftDay=S.day;S.crafted=0}return craftPerDay()-(S.crafted||0)}
function craftBlock(R){
  if((S.fac.workshop||0)<R.ws)return R.ws>1?'Needs workshop level 2':'Needs a workshop';
  if(R.pw&&!hasPower())return 'Needs a running generator';
  if(craftsLeft()<=0)return 'Bench busy until tomorrow';
  if(!canPay(craftCost(R)))return 'Not enough supplies';
  return null;
}
function craftCard(){
  const left=craftsLeft();
  let h=`<div class="sec"><h3>Craft gear</h3><span>${S.fac.workshop?`${left>0?plural(left,'craft'):'no crafts'} left today`:'needs a workshop'}</span></div><div class="card"><div class="radio craft">`;
  for(const R of RECIPES){const G=GEAR(R.g),sl=slotOf(R.g),blk=craftBlock(R),have=S.stash[R.g]||0;
    h+=`<button class="btn" data-a="gcraft" data-g="${R.g}" ${blk?'disabled':''}><span class="cr-h"><img src="${itemPic({k:'gear',g:R.g})}" alt=""><span>${esc(G.n)}<small>${SLOT_N[sl]}${have?` · have ${have}`:''}</small></span></span><small>${costTxt(craftCost(R))}${blk&&blk!=='Not enough supplies'?` · ${blk}`:''}</small></button>`}
  return h+`</div><p class="muted" style="font-size:12.5px;font-weight:700">Crafted gear goes to the stash. Equip it on the Gear tab. ${hasSpec('mechanic')?'Your Mechanic saves materials and doubles the bench.':'A Mechanic makes crafting cheaper and faster.'}</p></div>`;
}
ACT.gcraft=g=>{const R=RECIPES.find(r=>r.g===g);if(!R||craftBlock(R))return;const c=craftCost(R);for(const r in c)S.res[r]-=c[r];
  S.crafted=(S.crafted||0)+1;stashAdd(g);S.stats.crafted=(S.stats.crafted||0)+1;log(`Crafted a ${GEAR(g).n.toLowerCase()} at the workshop.`);sfx('pick');toast(`${GEAR(g).n} is in the stash`);save();afterChanges();render()};

/* ---- story helpers: progress counted since the current chapter began ---- */
function cs(k){return (S.stats[k]||0)-((S.story.c0&&S.story.c0[k])||0)}
function goalsDone(C){return C.goals.filter(g=>{try{return g[1]()}catch(e){return false}}).length}
