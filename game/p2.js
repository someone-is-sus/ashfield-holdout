'use strict';
/* ================= utilities ================= */
const $=s=>document.querySelector(s);
const R=(a,b)=>a+Math.random()*(b-a);
const RI=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hyp=Math.hypot;
const lerp=(a,b,t)=>a+(b-a)*t;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
function weighted(w){let t=0;for(const k in w)t+=w[k];let r=Math.random()*t;for(const k in w){r-=w[k];if(r<=0)return k}return Object.keys(w)[0]}
function angDiff(a,b){let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d}
const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;

/* ================= icons ================= */
const IC={
  food:'<path d="M6 10h12l-1 10H7z"/><path d="M8 10c0-3 2-5 4-5s4 2 4 5"/>',
  meds:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 10v7M8.5 13.5h7M9 7V5h6v2"/>',
  ammo:'<path d="M7 20V10c0-3 1-5 2-6 1 1 2 3 2 6v10z"/><path d="M13 20V10c0-3 1-5 2-6 1 1 2 3 2 6v10z"/>',
  mats:'<path d="M3 9l9-5 9 5-9 5z"/><path d="M3 9v7l9 5 9-5V9"/><path d="M12 14v7"/>',
  fuel:'<path d="M5 7h9l4 4v9H5z"/><path d="M14 7V4h-4v3"/><path d="M9 12h5"/>',
  crew:'<circle cx="9" cy="8" r="3.4"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14c3 0 5 2 5 5"/>',
  gear:'<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 016 0v2"/><path d="M9 13h6"/>',
  base:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  log:'<path d="M5 4h14v16H5z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  strike:'<path d="M5 19L16 8"/><path d="M14 4l6 6-3 3-6-6z"/><path d="M4 16l4 4"/>',
  shoot:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  bag:'<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
  search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  hand:'<path d="M8 13V6a1.5 1.5 0 013 0v5M11 11V4.5a1.5 1.5 0 013 0V11M14 11V6a1.5 1.5 0 013 0v7c0 4-3 7-6 7-2.5 0-4-1-5.5-3L3 13.5a1.5 1.5 0 012.3-1.9L8 14"/>',
  home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  car:'<path d="M3 16v-4l2-5h10l3 5h3v4z"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  horn:'<path d="M3 10v4h4l6 4V6l-6 4z"/><path d="M16 9a4 4 0 010 6M18.5 7a7 7 0 010 10"/>',
  pause:'<path d="M9 5v14M15 5v14"/>',
  fire:'<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-3 2-4 2-7 1 1 2 2 3 4 0-3 0-5 0-7z"/>',
  move:'<path d="M3 12h14"/><path d="M13 7l5 5-5 5"/>',
  bed:'<path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5"/><circle cx="7" cy="11" r="1.8"/>',
  garden:'<path d="M12 21V10"/><path d="M12 13c-4 0-6-3-6-6 4 0 6 2 6 6z"/><path d="M12 10c0-4 2-6 6-6 0 4-2 6-6 6z"/>',
  kitchen:'<path d="M4 11h16v3a6 6 0 01-6 6h-4a6 6 0 01-6-6z"/><path d="M9 4c-1 1.5 1 2.5 0 4M13 4c-1 1.5 1 2.5 0 4"/>',
  infirmary:'<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M12 9v8M8 13h8"/>',
  workshop:'<path d="M14 6a4 4 0 015 5l-9 9-3-3 9-9"/><path d="M5 5l4 4"/>',
  storage:'<path d="M3 8l9-4 9 4v12H3z"/><path d="M7 20v-8h10v8M7 16h10"/>',
  tower:'<path d="M8 21l2-12h4l2 12"/><path d="M6 9h12l-1-5H7z"/>',
  wall:'<path d="M3 6h18v14H3z"/><path d="M3 10h18M3 15h18M9 6v4M15 6v4M6 10v5M12 10v5M18 10v5M9 15v5M15 15v5"/>',
  radio:'<rect x="4" y="9" width="16" height="11" rx="2"/><circle cx="9" cy="14.5" r="2.5"/><path d="M14 13h3M14 16h3M7 9l9-5"/>',
  training:'<path d="M3 12h18"/><path d="M5 8v8M8 6v12M16 6v12M19 8v8"/>',
  power:'<path d="M13 2L5 13h6l-1 9 8-11h-6z"/>',
  star:'<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.8 6.7 19.6l1.1-6L3.4 9.4l6-.8z"/>',
  smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4M9 9.5h.01M15 9.5h.01"/>',
  flag:'<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
  rot:'<circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  skull:'<path d="M5 11a7 7 0 0114 0v4h-3v4H8v-4H5z"/><circle cx="9.5" cy="11.5" r="1.5"/><circle cx="14.5" cy="11.5" r="1.5"/>',
  pill:'<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12.5)"/><path d="M9.5 8.5l5 7"/>',
};
const ic=(k,c='i')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]||''}</svg>`;

/* ================= data from the design document ================= */
const RES=['food','meds','ammo','mats','fuel'];
const RES_N={food:'Food',meds:'Meds',ammo:'Ammo',mats:'Materials',fuel:'Fuel'};
const RES_S={food:'Food',meds:'Meds',ammo:'Ammo',mats:'Mats',fuel:'Fuel'};
const RES_C={food:'#f2c443',meds:'#ef6f6c',ammo:'#6fb3e8',mats:'#c99561',fuel:'#ff8c3a'};

const TRAITS={
  firefighter:{n:'Ex-firefighter',d:'+20 max health'},
  marathoner:{n:'Marathoner',d:'Moves 15% faster'},
  packrat:{n:'Packrat',d:'+3 rucksack slots'},
  fieldmedic:{n:'Field medic',d:'Everyone heals more each day'},
  greenthumb:{n:'Green thumb',d:'+2 food a day with a garden'},
  lightsleeper:{n:'Light sleeper',d:'Stronger when the horde comes'},
  steady:{n:'Steady hands',d:'Better aim with guns'},
  tinkerer:{n:'Tinkerer',d:'Workshop makes 3 extra ammo'},
  bruiser:{n:'Bruiser',d:'Melee hits 25% harder'},
  lightfoot:{n:'Light-footed',d:'The dead notice you later'},
  clumsy:{n:'Clumsy',d:'Searching is louder',bad:1},
  appetite:{n:'Big appetite',d:'Eats 2 food a day',bad:1},
  asthmatic:{n:'Asthmatic',d:'Stamina recovers slower',bad:1},
  frail:{n:'Frail',d:'−20 max health',bad:1},
};
const GOOD=Object.keys(TRAITS).filter(k=>!TRAITS[k].bad),BAD=Object.keys(TRAITS).filter(k=>TRAITS[k].bad);
const SKILLS={fight:'Fighting',shoot:'Shooting',scav:'Scavenging'};
const LVXP=[0,20,55,110,190,300,440,620,850,1150];
const RANKS=['Recruit','Recruit','Citizen','Citizen','Veteran','Veteran','Hero','Hero','Legend','Legend'];
const SPECS={
  medic:{n:'Medic',ic:'meds',d:'Heals everyone +6 a day. Treating blight costs 1 meds. Needed for a level 2 infirmary.'},
  mechanic:{n:'Mechanic',ic:'workshop',d:'Fixes the van +40 a night, +4 ammo per craft, and the van burns less fuel. Needed for a level 2 workshop.'},
  engineer:{n:'Engineer',ic:'storage',d:'Builds finish a day sooner and cost 25% less materials. Needed for the generator and a level 3 fence.'},
  marksman:{n:'Marksman',ic:'shoot',d:'+35% gun damage and steadier aim on runs.'},
  brawler:{n:'Brawler',ic:'strike',d:'+35% melee damage, and swings cost less stamina.'},
  scout:{n:'Scout',ic:'search',d:'Searches 40% faster, +2 rucksack slots, and the dead notice them later.'},
  cook:{n:'Cook',ic:'kitchen',d:'+4 morale a day, and the community eats 1 less food.'},
};
const LEADERS={fight:{n:'Warlord',d:'+20 defense against hordes. Everyone hits a little harder.'},shoot:{n:'Sheriff',d:'Everyone aims better, and the community makes 2 ammo a day.'},scav:{n:'Trader',d:'+25% influence, and traders come by more often.'}};

const FAC={
  beds:{n:'Bunk room',ic:'bed',max:3,days:1,free:1,cost:l=>l<=1?{}:{mats:l===2?6:12},eff:l=>`Sleeps ${2+l*2}`},
  garden:{n:'Garden',ic:'garden',max:3,days:1,cost:l=>({mats:6*l}),eff:l=>`+${3*l} food a day`},
  kitchen:{n:'Kitchen',ic:'kitchen',max:2,days:1,cost:l=>({mats:l===1?6:10,food:2}),eff:l=>l===1?'+4 morale a day':'+8 morale a day, and food goes further'},
  infirmary:{n:'Infirmary',ic:'infirmary',max:2,days:2,req:{2:'medic'},cost:l=>({mats:l===1?8:13,meds:2}),eff:l=>`Heals +${8*l} a day and slows blight`},
  workshop:{n:'Workshop',ic:'workshop',max:2,days:1,req:{2:'mechanic'},cost:l=>({mats:l===1?8:12}),eff:l=>l===1?'Turn materials into ammo':'Make ammo, and repair the van overnight'},
  storage:{n:'Storage room',ic:'storage',max:2,days:1,cost:l=>({mats:6*l}),eff:l=>`Holds ${30+25*l} of each supply`},
  tower:{n:'Watchtower',ic:'tower',max:2,days:1,cost:l=>({mats:8*l}),eff:l=>`+${20*l} defense against hordes`},
  fence:{n:'Fortified fence',ic:'wall',max:3,days:2,req:{3:'engineer'},cost:l=>({mats:[10,16,22][l-1]}),eff:l=>`+${15*l} defense, horde builds ${l} slower a day`},
  radio:{n:'Radio station',ic:'radio',max:1,days:2,cost:()=>({mats:12,fuel:2}),eff:()=>'Spend influence on radio calls'},
  training:{n:'Training yard',ic:'training',max:1,days:1,cost:()=>({mats:10}),eff:()=>'Survivors who stay home get better at fighting and shooting'},
  generator:{n:'Generator',ic:'power',max:1,days:2,req:{1:'engineer'},cost:()=>({mats:14,fuel:3}),eff:()=>'Burns 1 fuel a day to boost the garden, infirmary and workshop'},
};
const BASES={
  farm:{n:'The farmhouse',where:'on Mill Road',plots:3,beds:0,def:0,cost:0},
  coop:{n:'The grain warehouse',where:'by the Grain Co-op',plots:5,beds:2,def:15,cost:80,ch:1,loc:'grain'},
  motel:{n:'Pine Ridge Motel',where:'out on the ridge',plots:8,beds:4,def:30,cost:180,ch:4,loc:'motel'},
};
const BASE_ORDER=['farm','coop','motel'];
const RADIO_CALLS=[
  {n:'Scout for supplies',cost:15,d:'restocks a place'},
  {n:'Lure the horde away',cost:35,d:'−20 horde pressure'},
  {n:'Call a trader',cost:20,d:'a trader visits'},
  {n:'Look for survivors',cost:40,d:'someone asks to join'},
];

/* regions run west to east */
const REGIONS={
  valley:{n:'Ashfield Valley',sn:'The valley',type:'wild',dg:0,d:'Fields, forest and back roads between home and the towns'},
  ashfield:{n:'Ashfield',type:'town',w:156,h:112,dg:0,d:'Home town: farms, a river, houses and the rail yard'},
  bramwell:{n:'Bramwell',type:'town',w:170,h:120,dg:1,d:'A river town down Route 9, bigger and much more dangerous'},
  cedar:{n:'Cedar Falls',type:'town',w:140,h:104,dg:2,d:'A logging town past Pinecrest Pass, under the dam where the rot began'},
};
const REGION_ORDER=['valley','ashfield','bramwell','cedar'];
/* x,y are positions on a 100×80 region map (my own layout) */
const LOCS={
  site:{r:'ashfield',n:'Delgado Construction Site',k:'Construction site',dg:2,fuel:1,sup:{mats:80,fuel:10,ammo:10},in:['crate','pallet','toolbox'],x:38,y:14},
  pharm:{r:'ashfield',n:'Kessler Pharmacy',k:'Pharmacy',dg:2,fuel:1,sup:{meds:75,food:12,mats:12},in:['medcab','shelf'],x:44,y:40},
  gas:{r:'ashfield',n:'Route 9 Gas Stop',k:'Gas station',dg:1,fuel:1,sup:{fuel:56,food:33,mats:11},in:['car','fridge','shelf'],x:26,y:22},
  school:{r:'ashfield',n:'Ashfield Elementary',k:'School',dg:2,fuel:1,sup:{food:50,mats:38,meds:12},in:['cabinet','desk','fridge','locker'],x:58,y:60},
  hardware:{r:'ashfield',n:'Harlan Hardware',k:'Hardware store',dg:2,fuel:2,sup:{mats:75,fuel:12,ammo:12},in:['pallet','shelf','toolbox'],x:66,y:30},
  sheriff:{r:'ashfield',n:'Sheriff Substation',k:'Police',dg:3,fuel:2,sup:{ammo:75,meds:12,mats:12},in:['desk','guncase','locker','medcab'],x:86,y:48},
  houses:{r:'ashfield',n:'Millbrook Houses',k:'Neighborhood',dg:1,fuel:1,sup:{food:38,mats:25,meds:12,ammo:12,fuel:12},in:['cabinet','desk','fridge','toolbox'],x:28,y:64},
  grain:{r:'ashfield',n:'Grain Co-op',k:'Farm supply',dg:1,fuel:1,sup:{food:86,mats:14},in:['crate','fridge','pallet'],x:10,y:30},
  rail:{r:'ashfield',n:'Ashfield Rail Yard',k:'Rail yard',dg:3,fuel:2,sup:{mats:57,fuel:43},in:['crate','locker','pallet','toolbox'],x:86,y:14},
  clinic:{r:'ashfield',n:'St. Brigid Clinic',k:'Clinic',dg:3,fuel:2,sup:{meds:86,food:14},in:['cabinet','desk','medcab'],x:72,y:70},
  motel:{r:'ashfield',n:'Pine Ridge Motel',k:'Motel',dg:2,fuel:2,sup:{food:25,meds:25,ammo:25,mats:12,fuel:12},in:['cabinet','desk','fridge'],x:56,y:10},
  truckstop:{r:'valley',n:'Halfway Truck Stop',k:'Truck stop',dg:2,fuel:3,sup:{fuel:57,food:43},in:['fridge','shelf','toolbox'],x:44,y:42},
  hospital:{r:'bramwell',n:'Bramwell General Hospital',k:'Hospital',dg:3,fuel:4,sup:{meds:88,food:12},in:['cabinet','desk','fridge','medcab'],x:50,y:20},
  mall:{r:'bramwell',n:'Riverside Mall',k:'Mall',dg:2,fuel:4,sup:{food:50,mats:25,meds:12,ammo:12},in:['crate','desk','fridge','shelf'],x:20,y:60},
  policehq:{r:'bramwell',n:'Bramwell Police HQ',k:'Police',dg:3,fuel:4,sup:{ammo:88,meds:12},in:['desk','guncase','locker'],x:82,y:22},
  warehouse:{r:'bramwell',n:'Kovac Freight Warehouse',k:'Warehouse',dg:2,fuel:4,sup:{mats:60,fuel:20,food:20},in:['crate','pallet','toolbox'],x:82,y:60},
  apts:{r:'bramwell',n:'Elm Street Apartments',k:'Apartments',dg:2,fuel:4,sup:{food:43,meds:29,ammo:14,mats:14},in:['cabinet','desk','fridge'],x:20,y:22},
  church:{r:'bramwell',n:'St. Anselm Church',k:'Church',dg:1,fuel:4,sup:{food:67,meds:33},in:['cabinet','crate','shelf'],x:50,y:62},
  lodge:{r:'valley',n:'Pinecrest Motor Lodge',k:'Motel',dg:2,fuel:5,sup:{food:50,meds:33,ammo:17},in:['cabinet','desk','fridge','locker'],x:68,y:31},
  dam:{r:'cedar',n:'Cedar Falls Dam',k:'Dam',dg:3,fuel:6,sup:{fuel:62,mats:38},in:['crate','locker','toolbox'],x:82,y:16},
  lumber:{r:'cedar',n:'Hollis Lumber Mill',k:'Lumber mill',dg:2,fuel:6,sup:{mats:89,fuel:11},in:['pallet','toolbox'],x:18,y:22},
  checkpoint:{r:'cedar',n:'Army Checkpoint',k:'Military',dg:3,fuel:6,sup:{ammo:78,meds:22},in:['guncase','locker','medcab'],x:50,y:60},
  diner:{r:'cedar',n:'Pine Cone Diner',k:'Diner',dg:1,fuel:6,sup:{food:100},in:['fridge','shelf'],x:18,y:60},
  ranger:{r:'cedar',n:'Ranger Station',k:'Ranger post',dg:2,fuel:6,sup:{ammo:38,meds:38,food:25},in:['desk','locker','medcab'],x:50,y:22},
  gasgo:{r:'cedar',n:'Falls Gas & Go',k:'Gas station',dg:1,fuel:6,sup:{fuel:75,food:25},in:['car','fridge','shelf'],x:82,y:60},
};
const HOME_PIN={x:12,y:52};
const ARMOR_X2=['sheriff','policehq','checkpoint','dam'];

const CONT={
  fridge:{n:'fridge',main:{food:100},sp:{armor:.02}},
  medcab:{n:'med cabinet',main:{meds:100},sp:{pk:.45,armor:.06}},
  cabinet:{n:'cabinet',main:{meds:67,mats:17,ammo:17},sp:{pk:.12,armor:.08}},
  desk:{n:'desk',main:{mats:40,ammo:20,meds:20,food:20},sp:{pk:.05,bag:.06,armor:.04}},
  locker:{n:'locker',main:{ammo:75,meds:12,mats:12},sp:{gun:.1,melee:.06,armor:.25,bag:.08}},
  guncase:{n:'gun case',main:{ammo:100},sp:{gun:.5,armor:.3}},
  crate:{n:'crate',main:{mats:62,food:38},sp:{melee:.05,bag:.05,armor:.05}},
  pallet:{n:'pallet',main:{mats:100},sp:{melee:.05}},
  toolbox:{n:'toolbox',main:{mats:88,fuel:12},sp:{melee:.3,armor:.04}},
  car:{n:'car',main:{fuel:75,mats:25},sp:{molo:.12,bag:.06,armor:.06}},
  dumpster:{n:'dumpster',main:{mats:67,food:33},sp:{molo:.05,bag:.04,armor:.04}},
  shelf:{n:'shelf',main:null,sp:{pk:.06,bag:.05,armor:.04}},
};

const MELEE={
  pipe:{n:'Lead pipe',dmg:1,cd:.42,st:14,kb:1,reach:56,d:'Reliable and light.'},
  bat:{n:'Baseball bat',dmg:1.2,cd:.46,st:13,kb:1.5,reach:60,rar:5,d:'Knocks the dead back further.'},
  crowbar:{n:'Crowbar',dmg:1.05,cd:.4,st:12,kb:1.1,reach:56,rar:5,pry:.75,d:'Pries containers open 25% faster.'},
  machete:{n:'Machete',dmg:1.05,cd:.35,st:11,kb:.6,reach:54,rar:4,d:'Fast, cheap swings.'},
  axe:{n:'Fire axe',dmg:1.85,cd:.6,st:19,kb:1.4,reach:60,rar:3,ap:1,d:'Heavy hits that cut through armor. Armor-piercing.'},
  sledge:{n:'Sledgehammer',dmg:2.2,cd:.86,st:27,kb:2.6,reach:66,rar:2,ap:1,stun:1,d:'Huge knockback, flattens brutes. Armor-piercing.'},
};
const GUNS={
  pistol:{n:'Pistol',dmg:1,cd:.4,am:1,range:11,noise:560,acc:0,d:'Standard sidearm.'},
  revolver:{n:'Revolver',dmg:1.85,cd:.7,am:1,range:12,noise:620,acc:.05,rar:4,d:'Slow, but hits hard.'},
  shotgun:{n:'Shotgun',dmg:.8,cd:.9,am:2,range:7,noise:720,acc:.15,pel:4,rar:3,d:'Hits up to 4 close targets. Uses 2 ammo.'},
  smg:{n:'SMG',dmg:.55,cd:.13,am:1,range:9,noise:600,acc:-.08,rar:2,d:'Hold to spray. Eats ammo.'},
  rifle:{n:'Hunting rifle',dmg:2.6,cd:1.15,am:1,range:18,noise:820,acc:.15,ap:1,rar:2,d:'Long range, punches through armor.'},
  crossbow:{n:'Crossbow',dmg:1.8,cd:1,am:1,range:11,noise:70,acc:.05,rar:2,d:'Almost silent. The dead nearby will not hear it.'},
  // one of a kind: only from the long hunts (no rar, so they never drop or get crafted); look = the model they borrow
  lawkeeper:{n:'Lawkeeper',look:'revolver',dmg:1.9,cd:.62,am:1,range:12,noise:600,acc:.1,ap:1,u:1,d:"Sheriff Pruitt's own revolver. A better revolver that also punches through armor. One of a kind."},
  whisper:{n:"Wren's Whisper",look:'crossbow',dmg:2.1,cd:.9,am:1,range:12,noise:40,acc:.08,ap:1,u:1,d:'A hand-tuned crossbow. Quieter and quicker than any other, and armor-piercing. One of a kind.'},
};
const ARMOR={
  clothes:{n:'Street clothes',dr:0,bl:0,spd:1,d:'No protection at all.'},
  hoodie:{n:'Padded hoodie',dr:.06,bl:.05,spd:1,rar:7,col:'#7f93b0',d:'Thick cotton. Better than a T-shirt.'},
  leather:{n:'Leather jacket',dr:.1,bl:.1,spd:1,rar:6,col:'#7a4a2e',d:'Light. Turns aside the odd scratch.'},
  moto:{n:'Motorcycle jacket',dr:.15,bl:.1,spd:1,rar:4,col:'#2c2c34',d:'Armored elbows and shoulders, no weight penalty.'},
  hazmat:{n:'Hazmat suit',dr:.08,bl:.6,spd:.94,rar:2,col:'#f2d33a',d:'Thin, but the blight barely gets through.'},
  firecoat:{n:'Firefighter coat',dr:.16,bl:.35,spd:.96,rar:3,col:'#d9a531',d:'Thick and sealed. Very good against the blight.'},
  riot:{n:'Riot vest',dr:.22,bl:.1,spd:.93,rar:3,col:'#33404f',d:'Stops bites cold, but it is heavy.'},
  tactical:{n:'Tactical armor',dr:.27,bl:.2,spd:.91,rar:2,col:'#2a3140',d:'Police-grade plates and a sealed collar.'},
  plate:{n:'Army plate carrier',dr:.32,bl:.15,spd:.88,rar:1,col:'#5d6b3e',d:'The best protection there is. You will feel the weight.'},
  warden:{n:'Warden plate',dr:.38,bl:.45,spd:.95,u:1,col:'#2f5a4c',d:'Sealed army armor from the cold vault, the best in the valley: light, nearly bite-proof, keeps the blight out. One of a kind.'},
};
const BAGS={
  satchel:{n:'Old satchel',cap:0,spd:1,col:'#8a6a44',d:'Better than nothing.'},
  school:{n:'School backpack',cap:2,spd:1,rar:5,col:'#3f86d8',d:'Two more things on every run.'},
  hiking:{n:'Hiking pack',cap:4,spd:.97,rar:3,col:'#d8562e',d:'Lots of room, barely slows you.'},
  duffel:{n:'Duffel bag',cap:6,spd:.91,rar:2,col:'#355a46',d:'Huge, but awkward to run with.'},
  military:{n:'Military rucksack',cap:6,spd:.97,rar:1,col:'#6b7046',d:'Huge and built for running.'},
  courier:{n:'Kovac courier pack',cap:5,spd:1,u:1,col:'#c0412c',d:'The tanker driver\'s pack. Five more slots and it never slows you down. One of a kind.'},
};
const SLOTS=[['melee','Melee',MELEE,'pipe','strike'],['gun','Gun',GUNS,'pistol','shoot'],['armor','Armor',ARMOR,'clothes','shield'],['bag','Bag',BAGS,'satchel','bag']];
const STARTER={melee:'pipe',gun:'pistol',armor:'clothes',bag:'satchel'};
const GEAR=k=>MELEE[k]||GUNS[k]||ARMOR[k]||BAGS[k];
const lookOf=k=>(GEAR(k)&&GEAR(k).look)||k;
const slotOf=k=>MELEE[k]?'melee':GUNS[k]?'gun':ARMOR[k]?'armor':'bag';
const SLOT_N={melee:'Melee',gun:'Gun',armor:'Armor',bag:'Bag'};

const ZT={
  hollow:{n:'Hollow',hp:40,spd:70,dmg:8,bl:[2,5],r:12},
  runner:{n:'Runner',hp:28,spd:122,dmg:6,bl:[2,4],r:11},
  brute:{n:'Brute',hp:170,spd:56,dmg:20,bl:[0,1],r:18,heavy:1},
  howler:{n:'Howler',hp:34,spd:78,dmg:6,bl:[2,4],r:12},
  swell:{n:'Swell',hp:30,spd:44,dmg:5,bl:[2,4],r:15},
  creeper:{n:'Creeper',hp:24,spd:66,dmg:7,bl:[5,8],r:11},
  plated:{n:'Plated',hp:110,spd:60,dmg:12,bl:[1,3],r:14,heavy:1},
  stalker:{n:'Stalker',hp:70,spd:136,dmg:13,bl:[2,5],r:12},
  rotten:{n:'Rotten',hp:55,spd:74,dmg:10,bl:[8,14],r:12},
  plague:{n:'Plague-carrier',hp:420,spd:58,dmg:26,bl:[10,16],r:22,heavy:1},
  spitter:{n:'Spitter',hp:40,spd:54,dmg:5,bl:[2,4],r:12},
  juggernaut:{n:'Juggernaut',hp:380,spd:52,dmg:24,bl:[1,3],r:21,heavy:1},
};
const TIERN=['Shamblers','Restless','Hungry','Evolving','Apex','Nightmare'];

const FIRST=['Ada','Bram','Cass','Dario','Edie','Finn','Gwen','Hollis','Iris','Jonas','Kit','Lark','Milo','Nell','Otis','Pia','Quill','Rosa','Sol','Tamsin','Ulla','Vance','Wes','Yara','Zeke','Bea','Cole','Dot','Ezra','Fay','Gil','Hana','Ike','June','Kai','Lou','Mae','Nico','Ora','Pax'];
const LAST=['Ashby','Bellamy','Carrow','Dunmore','Ellery','Fairweather','Greaves','Hartigan','Ingram','Jessop','Kettle','Lowry','Marsh','Nygaard','Okafor','Pruitt','Quarry','Rainer','Stroud','Tolliver','Underhill','Vance','Whitby','Yardley','Zamora','Abara','Coyle','Dacosta','Halvorsen','Mbeki'];
const SKIN=['#ffd9b8','#f5c299','#e0a476','#c27e52','#9a5f3c','#6e432a'];
const HAIR=['#2b1d16','#4d3020','#7a4a26','#b9772f','#e7c16a','#9a9aa0','#c2462a','#3a2f6a'];
const SHIRT=['#e8604c','#4f9be0','#7cc35a','#f2b33d','#a77bd8','#3fb3a3','#f07fa8','#ef8a3a','#6c7bd1','#d6d0c0'];
const PANTS=['#3d4f7a','#5a4636','#33333d','#6b6247','#41604a','#7a3f3f'];

/* ================= story ================= */
const STORY=[
  {t:'Holdout',intro:`<p>Forty-two days since the outbreak. The farmhouse on Mill Road is the first place in weeks where nobody has had to sleep with a weapon in hand.</p><p>The radio in the kitchen only hisses. But last night, for half a minute, a woman's voice came through: <i>"…anyone still out there… the rot can be stopped…"</i></p><p>First, keep everyone alive.</p>`,
    goals:[['Complete 3 runs',()=>S.stats.runs>=3,()=>[S.stats.runs,3]],['Search 10 containers',()=>cs('searches')>=10,()=>[cs('searches'),10]],['Kill 15 of the dead',()=>cs('kills')>=15,()=>[cs('kills'),15]],['Finish building any facility',()=>!!S.story.built],['Grow food: build a garden or a kitchen',()=>S.fac.garden>0||S.fac.kitchen>0],['Stock up 25 food',()=>S.res.food>=25,()=>[S.res.food,25]],['Have 4 survivors',()=>alive().length>=4,()=>[alive().length,4]]],reward:40,
    outro:`<p>The farmhouse feels like a home now. That night the voice comes back, clearer: <i>"This is Dr. Imani Okoro at St. Brigid Clinic. If you can hear me, build a real transmitter. I need to talk to you."</i></p>`},
  {t:'The voice on the radio',intro:`<p>A radio station needs a proper aerial, a battery bank and a lot of scrap. Dr. Okoro said she left her research notes at St. Brigid Clinic before the dead overran it.</p>`,
    goals:[['Build a workshop',()=>S.fac.workshop>0],['Craft a piece of gear at the workshop',()=>cs('crafted')>=1],['Build a radio station',()=>S.fac.radio>0],["Find Dr. Okoro's notes at St. Brigid Clinic",()=>!!S.story.notes],['Find 2 notes other survivors left behind',()=>S.journal.notes.length>=2,()=>[S.journal.notes.length,2]],['Promote someone to Citizen (level 3)',()=>alive().some(s=>lvl(s)>=3)],['Move the community to the grain warehouse',()=>BASE_ORDER.indexOf(S.base)>=1]],reward:60,
    outro:`<p>The notes are water-stained but readable. Okoro believes the rot isn't just a virus. It behaves like a fungus, and the nests are fruiting bodies. Kill the right one and the rest wither.</p><p>She needs a tissue sample from one of the big infected, the ones the survivors call <b>plague-carriers</b>.</p>`},
  {t:'Samples',intro:`<p>Plague-carriers are slow, huge, and soaked in blight. Okoro wants a sample cut from one, and she wants a Medic to handle it. She also asks for a foothold out in the county, so supplies can move safely.</p>`,
    goals:[['Kill a plague-carrier and bring back a sample',()=>!!S.story.sample],['Have a Medic in the community',()=>hasSpec('medic')],['Build an infirmary',()=>S.fac.infirmary>0],['Claim an outpost',()=>outpostCount()>0],['Kill 40 of the dead this chapter',()=>cs('kills')>=40,()=>[cs('kills'),40]],['Keep 40 ammo in stock',()=>S.res.ammo>=40,()=>[S.res.ammo,40]],['Have 5 survivors',()=>alive().length>=5,()=>[alive().length,5]]],reward:80,
    outro:`<p>Under Okoro's microscope the sample glows faintly. Every strand points the same way: north-east, to the <b>Ashfield Rail Yard</b>. Something huge is growing there. She calls it the <b>mother nest</b>.</p><p class="bad-t">The dead are changing too. They're getting faster and meaner the stronger your people become.</p>`},
  {t:'Where the rot begins',intro:`<p>Before anyone gets near the rail yard, the smaller nests have to burn. Each one feeds the mother nest. And the community needs people who have seen enough to lead the assault.</p>`,
    goals:[['Burn 3 rot nests this chapter',()=>S.nestsBurned-S.story.n0>=3,()=>[S.nestsBurned-S.story.n0,3]],['Build a watchtower or a fortified fence',()=>S.fac.tower>0||S.fac.fence>0],['Craft 3 pieces of gear this chapter',()=>cs('crafted')>=3,()=>[cs('crafted'),3]],['Promote someone to Veteran (level 5)',()=>alive().some(s=>lvl(s)>=5)],['Have 3 different specialists',()=>new Set(alive().map(s=>s.spec).filter(Boolean)).size>=3,()=>[new Set(alive().map(s=>s.spec).filter(Boolean)).size,3]],['Raise morale to 65',()=>S.morale>=65,()=>[S.morale,65]]],reward:100,
    outro:`<p>With the outer nests gone, the rail yard pulses like a heart. Okoro has mixed a fire accelerant from her research. <i>"Burn the mother nest and the rot in this county dies with it. I believe that. I have to."</i></p>`},
  {t:'The mother nest',intro:`<p>The mother nest has swallowed the rail yard: rusted boxcars wrapped in breathing flesh, guarded by juggernauts. Whoever goes needs a leader behind them and a community worth coming home to.</p>`,
    goals:[['Build a generator',()=>S.fac.generator>0],['Bring the fence or the watchtower to level 2',()=>S.fac.fence>=2||S.fac.tower>=2],['Hold 2 outposts',()=>outpostCount()>=2,()=>[outpostCount(),2]],['Move the community to Pine Ridge Motel',()=>BASE_ORDER.indexOf(S.base)>=2],['Choose a leader',()=>!!leader()],['Destroy the mother nest at Ashfield Rail Yard',()=>!!S.story.mother]],reward:200,
    outro:`<p>The mother nest burns for two days. When the smoke clears, the nests across the county have gone grey and brittle. The dead still walk, but slower, and fewer.</p><p>Dr. Okoro walks up Mill Road on the third morning to shake every hand in the community. She is smiling, but she keeps looking east.</p><p><i>"The mother nest was big. Too big to have started here. Something fed it from further down the valley."</i></p>`},
  {t:'Beyond the county line',intro:`<p>A second voice has joined Okoro's frequency: <b>Dr. Tomas Varga</b>, her old colleague, broadcasting from a generator-powered lab at <b>Bramwell General Hospital</b>. Then, three nights ago, he went silent.</p><p>Bramwell is a long drive east on Route 9. Take the van to the edge of Ashfield and follow the highway.</p>`,
    goals:[['Drive the Route 9 highway to Bramwell',()=>!!S.visited.bramwell],["Recover Varga's lab records at Bramwell General Hospital",()=>!!S.story.records],['Search 25 containers this chapter',()=>cs('searches')>=25,()=>[cs('searches'),25]],['Kill 60 of the dead this chapter',()=>cs('kills')>=60,()=>[cs('kills'),60]],['Hold 3 outposts',()=>outpostCount()>=3,()=>[outpostCount(),3]],['Grow the community to 6 survivors',()=>alive().length>=6,()=>[alive().length,6]]],reward:120,
    outro:`<p>Varga's records end mid-sentence. Before the outbreak, a company called <b>Larkspur Agritech</b> tested a soil fungus at a field station inside the <b>Cedar Falls Dam</b>. It made crops grow in poisoned ground. It also kept growing in anything that died.</p><p>Okoro reads the last page twice. <i>"Every nest we burned was a branch. The root is at that dam."</i></p>`},
  {t:'The source',intro:`<p>Cedar Falls sits at the end of Pinecrest Pass, a mountain road east of Bramwell. Okoro's tests say the <b>source hive</b> inside the dam feeds every nest in the valley. The dead around it are the worst anyone has seen.</p><p>This needs your best people and your best gear.</p>`,
    goals:[['Reach Cedar Falls through Pinecrest Pass',()=>!!S.visited.cedar],['Outfit someone in a riot vest or better',()=>alive().some(s=>['riot','tactical','plate'].includes(s.gear.armor))],['Have 6 molotovs ready',()=>S.molo>=6,()=>[S.molo,6]],['Kill 100 of the dead this chapter',()=>cs('kills')>=100,()=>[cs('kills'),100]],['Have a Legend (level 9) in the community',()=>alive().some(s=>lvl(s)>=9)],['Destroy the source hive at Cedar Falls Dam',()=>!!S.story.source]],reward:300,
    outro:`<p>The source hive burns inside the dam for a week, and the river runs black, then grey, then clear. Across the valley the nests shrivel. The dead slow down and start to fall, one by one, in fields and parking lots.</p><p>Okoro writes the last entry in her notebook and hands it to you: <i>"For whoever rebuilds. Don't let anyone plant it again."</i></p><p><b>The valley is yours.</b> The story is over, but the dead that remain still need clearing. Keep playing as long as you like.</p>`},
];
const RADIO_LOGS=[
  [1,'Dr. Imani Okoro',"…if anyone hears this, burn your dead. Don't bury them. When the bodies split, the rot spreads like dust. I have watched it happen in my own waiting room. Burn them, and keep your water boiled."],
  [1,'A trucker, Route 9',"Anybody on this channel? Name's Duke. I'm holed up east on Route 9, at the Halfway Truck Stop. There's diesel here if you can get to it. Don't come at night. Don't ever come at night."],
  [2,'Dr. Imani Okoro','I had a team of six at St. Brigid. A nurse, two orderlies, a volunteer, my lab tech, and me. The tech, Jonah, was bitten on the fourth day. He asked us to finish the work. I am the only one left to finish it.'],
  [2,'Dr. Imani Okoro','Before the outbreak I tested soil for the county. Last spring, crops near Cedar Falls started growing in ground that should have been dead. Everyone called it a miracle. I sent samples to a company lab. They never sent results back.'],
  [3,'Unknown, Bramwell','…Bramwell General, Bramwell General… this is Dr. Tomas Varga… generator holding… I have test results… Imani, if you are out there, it is not a virus… it is a fungus, and it is not natural…'],
  [3,'Dr. Imani Okoro','Tomas is alive. We studied together. He was always the careful one. If he says the rot was made, I believe him. I just need to know who made it, and where.'],
  [4,'A child, Bramwell','Hi, this is Lily and this is the weather. Today it is cloudy. There are lots of the sick people on Elm Street. Mom says to say if anyone has medicine please come to the church. Okay. That is the weather.'],
  [5,'Dr. Tomas Varga','Imani, they are inside the building. I have locked the lab. The records are in the lab safe on the third floor. If someone finds them, get them to you. The source is not in Ashfield. It was never in Ashfield.'],
  [5,'Dr. Imani Okoro',"My daughter lives in Cedar Falls. Lived. I don't know which. I haven't said that out loud before. Thank you for listening, whoever you are."],
  [6,'Automated loop, Cedar Falls','This is the Cedar Falls checkpoint. The valley is under quarantine. Do not approach the dam. Repeat, do not approach the dam. This message will repeat.'],
  [6,'Duke, the trucker','Saw your van go past the truck stop. You folks are crazy, heading east. Crazy brave, maybe. I left some diesel in the blue barrels for you. Good luck.'],
  [7,'Dr. Imani Okoro','Whatever happens at the dam, I want you to know this community is the reason I kept going. I used to think the cure would be a medicine. It turns out it was people who refused to quit.'],
];
const NOTES=[
  ['Shopping list','Milk, bread, batteries (D size!), dog food. Ask Pete about the noise from the Hollis place. Do NOT go near the ditch by the co-op, something is lying in it and it moved.'],
  ["Deputy's notebook",'Day 3. Fourth call about "sleepwalkers" on Route 9. Sheriff says it is a bad batch of something. Day 5. Bit on the hand by Mrs. Albright. She was dead. I know she was dead. Day 6. Fever. Locking the substation from the outside so nobody comes in after me.'],
  ['Larkspur memo, page 2','…field trial LX-7 continues to outperform in depleted soil. Note: decomposition in trial plots is abnormal. Small mammals found in plots show fungal growth in nervous tissue. Recommend we do not mention this in the quarterly report.'],
  ["Child's drawing",'A house, a dog, four stick people and a sun. Someone has written underneath, in an adult hand: "We went to Grandma\'s in Cedar Falls. Will be back when the roads are open. Love, the Brennans."'],
  ['Radio log, Bramwell FM','Emergency notice repeated every hour: Bramwell General is accepting the injured. Do not bring the dead. Do not bring anyone who has been bitten more than a day ago. The National Guard will be at the Cedar Falls checkpoint by Friday.'],
  ["Trucker's logbook",'Pulled into the Halfway Truck Stop on fumes. Forty rigs in the lot, every cab empty. Diesel in the underground tank still. Something in the walk-in freezer keeps knocking. I am not opening it.'],
  ['Dam maintenance report','Unusual white growth in spillway tunnel B. Smells sweet. Two of the night crew reported feeling "calm" after inspecting it. Larkspur contractors have asked us to stay out of tunnel B "for liability reasons".'],
  ['Letter never sent','Imani, if this reaches you: they knew. Larkspur knew in March. I tried to get the samples to the state lab and the courier never arrived. I am taking what I have to Bramwell. Burn this. Tomas.'],
  ['Church bulletin','St. Anselm will remain open as a shelter. We have food for sixty. Please leave weapons at the door. Please check each other for bites. Please be kind. We are all frightened.'],
  ['Army checkpoint orders','Hold the line at the Cedar Falls bridge. No civilians out of the valley. If the line breaks, fall back to the dam and seal the access tunnels. Command will not be sending relief.'],
  ["Mill worker's diary",'The fog came off the dam again this morning. Everyone who was on the early shift is sick now. Hollis says keep cutting, the orders are already paid for. I am taking the truck and my kids tonight.'],
  ['Field notes, unsigned','They are not mindless. They follow noise and they follow the nests. The nests follow something else. Every one I have found grows toward the east, like plants grow toward light.'],
];
const HOWTO=`<p><b>At the base.</b> Each survivor can make one run a day. Pick a place on the Map tab and who goes, or drive the van around the whole town. When you're done, tap End day: everyone eats, heals, and the night brings news.</p>
<p><b>On a run.</b> Drag anywhere on the left side to move. <b>Strike</b> swings your melee weapon (hold to keep swinging, it costs stamina). <b>Shoot</b> uses ammo and is loud. The fire button throws a molotov. The yellow button searches, picks up, recruits, and gets you home.</p>
<p><b>The backpack.</b> Tap the bag to see what you carry, swap gear, drop things or take single items. Only what's in the backpack or the van comes home.</p>
<p><b>Getting stronger.</b> Fighting, Shooting and Scavenging grow as you use them. Every new level also gives a stat point: spend it on the Crew tab on Strength (melee damage), Endurance (health and stamina), Aim (gun damage) or Stealth (the dead notice you later).</p>
<p><b>Death is permanent.</b> If a survivor dies out there, they and everything they carried are gone. Blight from bites grows every day. Treat it with meds before it reaches 100%.</p>
<p><b>Long hunts.</b> Hard side quests on the Crew tab. Each one is three finds in a row, guarded by elite dead, and the last is held by a boss. Carry each find home alive and the reward is big: gear that exists nowhere else and lasting upgrades for the community.</p>
<p><b>The horde.</b> Horde pressure rises every day, faster for each rot nest. At 100% the horde hits the base. Build defenses, keep ammo, and burn the nests.</p>
<p class="muted">Keyboard: WASD or arrows to move, J or Space to strike, K to shoot, Q for a molotov, E for the yellow button, I or Tab for the backpack, Esc to pause.</p>`;

/* long hunts: hard, optional "find something" quests with a big reward (rules in p9f.js, state in S.hunts).
   Three finds in a row at named places. The last one is guarded by a keeper (a boss). Only finds carried home count. */
const HUNTS={
  lawman:{n:"The sheriff's last case",where:'Ashfield',keeper:{type:'juggernaut',n:'The Foreman'},
    lead:"Sheriff Dale Pruitt locked something away the week Ashfield fell, and people still argue about what. His deputies never came back for it.",
    lock:'Opens after chapter 1',need:()=>S.chapter>=1,
    steps:[{loc:'sheriff',it:"Pruitt's case file",t:"Find Sheriff Pruitt's case file at the Sheriff Substation"},
      {loc:'rail',it:'The evidence key',t:'Take the evidence key from a locker at the Ashfield Rail Yard'},
      {loc:'site',it:"Pruitt's lockbox",t:"Kill the Foreman and break open Pruitt's lockbox at the Delgado Construction Site",cache:'lockbox',verb:'Break open the lockbox'}],
    reward:{gear:'lawkeeper',res:{ammo:50},infl:150},rd:"Lawkeeper, Pruitt's own revolver (one of a kind), 50 ammo and 150 influence",
    outro:"<p>Under the oilcloth is the sheriff's revolver, cleaned and loaded, and every box of rounds he could find. A note in his hand: <i>For whoever is still standing.</i></p>"},
  tanker:{n:'The last full tanker',where:'Bramwell',keeper:{type:'plague',n:'The Driver'},
    lead:'A fuel tanker left the Kovac depot the day the roads closed and never made its delivery. Somewhere in Bramwell it is still full.',
    lock:'Opens when you reach Bramwell',need:()=>!!S.visited.bramwell,
    steps:[{loc:'warehouse',it:'The dispatch log',t:'Find the dispatch log at Kovac Freight Warehouse'},
      {loc:'policehq',it:'The tanker keys',t:'Find the tanker keys in the impound lockers at Bramwell Police HQ'},
      {loc:'mall',it:'The tanker',t:"Kill the Driver and get into the tanker's cab at Riverside Mall",cache:'tanker cab',verb:"Get into the tanker's cab"}],
    reward:{gear:'courier',res:{fuel:60},infl:120,perk:'Armored van: the van takes half damage and burns 30% less fuel'},rd:"60 fuel, the driver's courier pack (one of a kind, never slows you), armor plates for the van for good, and 120 influence",
    outro:"<p>The tanker crawls home behind the van, its tank still sloshing. You bolt its cab plates onto the van. From now on it takes half the damage and burns less fuel.</p>"},
  wren:{n:'Missing: Wren Halvorsen',where:'Bramwell and the valley',keeper:{type:'stalker',n:'The Watcher',hp:2.5},
    lead:'Every night at nine the same tired voice comes over the radio: "This is Wren. I am still here." Then static.',
    lock:'Opens with a radio station and a trip to Bramwell',need:()=>S.fac.radio>0&&!!S.visited.bramwell,
    steps:[{loc:'church',it:"Wren's letter",t:'Find the letter Wren left at St. Anselm Church'},
      {loc:'apts',it:"Wren's map",t:"Find the map in Wren's flat at Elm Street Apartments"},
      {loc:'lodge',it:'Wren Halvorsen',t:"Kill the Watcher and open Wren's barricade at Pinecrest Motor Lodge",cache:'barricade',verb:'Open the barricade'}],
    reward:{wren:1,infl:100},rd:"Wren joins you: a level 8 scout with Wren's Whisper, a silent crossbow (one of a kind), and 100 influence",
    outro:'<p>Behind the barricade, Wren has been living on rainwater and radio batteries for weeks. She shoulders her crossbow and walks out with you without a word. At the farmhouse she finally sleeps.</p>'},
  vault:{n:"The army's cold vault",where:'Cedar Falls',keeper:{type:'juggernaut',n:'The Colonel'},
    lead:'Before the army pulled out of Cedar Falls they sealed a supply vault. The rangers knew where. The soldiers had the codes.',
    // the final hunt: only for a community that finished the other three and has a Legend to send
    final:1,hard:1,lock:'The final hunt. It opens only when all of this is true',
    reqs:[['Finish the other three long hunts',()=>['lawman','tanker','wren'].every(huntDone),()=>[['lawman','tanker','wren'].filter(huntDone).length,3]],
      ['Have a Legend (level 9 or higher) in the community',()=>bestLvl()>=9,()=>[bestLvl(),9]],
      ['Reach Cedar Falls',()=>!!S.visited.cedar]],
    need:()=>HUNTS.vault.reqs.every(r=>r[1]()),
    steps:[{loc:'ranger',it:'The patrol logbook',t:'Find the patrol logbook at the Ranger Station'},
      {loc:'checkpoint',it:'The vault codes',t:'Find the vault codes at the Army Checkpoint'},
      {loc:'lumber',it:'The vault manifest',t:'Kill the Colonel and open the vault under Hollis Lumber Mill',cache:'vault door',verb:'Open the vault door'}],
    reward:{gear:'warden',res:{meds:40,food:40},infl:200,perk:'Seed stock: gardens grow double food'},rd:'Warden plate, the best armor in the game (one of a kind), 40 meds, 40 food, seed stock that doubles your gardens for good, and 200 influence',
    outro:'<p>Cold air, crates stencilled in green, and racks of sealed seed trays. You take the best armor in the valley and enough seed stock to double every garden you will ever plant.</p>'},
};
