
/* ================= runs: engine ================= */
const TODS={morning:{n:'Morning',w:3},midday:{n:'Midday',w:3},dusk:{n:'Dusk',w:2},night:{n:'Night',w:1.4}};
function itemName(it){return it.k==='res'?`${it.n} ${RES_N[it.r].toLowerCase()}`:it.k==='gear'?GEAR(it.g).n:it.k==='pk'?'Painkillers':it.k==='molo'?'Molotov':it.k==='note'?'Note: '+NOTES[it.i][0]:it.k==='hunt'?huntItemName(it):({notes:"Dr. Okoro's notes",records:"Dr. Varga's records",sample:'Tissue sample'})[it.s]}
const itemSlot=it=>it.k==='res'||it.k==='gear';
const itemIc=it=>it.k==='res'?it.r:it.k==='gear'?SLOTS.find(s=>s[0]===slotOf(it.g))[4]:it.k==='pk'?'pill':it.k==='molo'?'fire':it.k==='note'?'log':'flag';
const itemCol=it=>it.k==='res'?RES_C[it.r]:it.k==='gear'?'#ffcf4a':it.k==='pk'?'#ef6f6c':it.k==='molo'?'#ff8c3a':'#cfe4ff';

function startRun(o){
  const s=o.who;
  const tod=weighted(Object.fromEntries(Object.entries(TODS).map(([k,v])=>[k,v.w])));
  const pk=Math.min(S.pk,3),mo=Math.min(S.molo,3);S.pk-=pk;S.molo-=mo;
  const A=s.gear,ar=ARMOR[A.armor],bg=BAGS[A.bag];
  RUN={mode:o.mode,loc:o.loc||null,region:o.mode==='quick'?LOCS[o.loc].r:(o.region||'valley'),who:s,van:!!o.van,tod,night:tod==='night',rain:Math.random()<.22,
    zs:[],nests:[],drops:[],fires:[],gas:[],projs:[],parts:[],texts:[],tracers:[],rings:[],bag:[],trunk:[],cap:carryCap(s,!!o.van),dest:o.dest||null,arrived:0,pk,molo:mo,
    kills:0,searches:0,nestXP:0,bossXP:0,pendInfl:0,recruits:[],reqDone:[],time:0,paused:null,shake:0,flash:0,fuelAcc:0,act:null,searching:null,inVan:false,car:null,
    P:{x:0,y:0,face:0,hp:s.hp,max:maxHp(s),st:stMax(s),stMax:stMax(s),fat:s.fat||0,bl:s.bl,spd:128*(hasT(s,'marathoner')?1.15:1)*ar.spd*bg.spd,atkCd:0,shotCd:0,swing:0,swingA:0,hurt:0,pkCd:0,walk:0,moving:false},
    in:{mx:0,my:0,atk:false,shoot:false},flowT:0,flow:null,lvl0:lvl(s),startXP:s.xp,sk0:{...s.sk}};
  RUN.quiet=hasT(s,'lightfoot')||s.spec==='scout';
  show('run');$('#loading').hidden=false;$('#ld-k').textContent=TODS[tod].n+(RUN.rain?', raining':'');
  $('#ld-t').textContent=o.mode==='quick'?LOCS[o.loc].n:o.dest?(o.van?'Driving to ':'Walking to ')+LOCS[o.dest].n:'Exploring '+REGIONS[RUN.region].n;
  setTimeout(()=>{try{
    if(o.mode==='quick')setupQuick(o.loc);else loadArea('valley','home',!!o.van);
    runBegin();
  }catch(e){console.error(e);$('#loading').hidden=true;abortRun()}},60);
}
function abortRun(){if(RUN){S.pk+=RUN.pk;S.molo+=RUN.molo}RUN=null;show('base');render();toast('The run could not start.')}
function runBegin(){$("#loading").hidden=true;rendererInit();joyIdle();$("#h-face").src=face(RUN.who.look);$("#h-name").textContent=RUN.who.first;$("#b-bag").innerHTML=ic("bag");$("#b-pause").innerHTML=ic("pause");msg(RUN.mode==='quick'?`${LOCS[RUN.loc].n}. ${TODS[RUN.tod].n}.`:RUN.dest?`${TODS[RUN.tod].n}. Follow the arrow to ${LOCS[RUN.dest].n}.`:`${REGIONS[RUN.region].n}. ${TODS[RUN.tod].n}.`,3.5);startLoop()}

function setupQuick(k){
  RUN.tier=tierFor(LOCS[k].r);
  const {M,start,placed}=genQuick(k,RUN.van);RUN.M=M;
  const P=RUN.P;P.x=start.x+40;P.y=start.y;
  storyHooks(M,k,shuffle(placed.slice()));
  const L=LOCS[k];let n=Math.round((14+4*L.dg+3*RUN.tier)*1.7*(RUN.night?1.3:1)*(.6+.4*S.locs[k].stock/100+.2));
  populate(M,n,RUN.tier,P);
  if(Math.random()<.25)addNPC(M,randomOpen(M,P,10*T,true),k,null);
  buildSolidGrid(M);
}
/* nests, the boss, story items and strangers for a location's buildings */
function storyHooks(M,k,blds){
  const st=S.locs[k];let bi=0;const nextB=()=>blds[(bi++)%blds.length];
  for(let i=0;i<st.nest;i++)placeNest(M,nextB(),k);
  if(k==='rail'&&S.chapter>=4&&!S.story.mother){const B=blds.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0];const N=placeNest(M,B,k,{mother:'mother'});if(N)for(let i=0;i<2;i++)spawnZ('juggernaut',N.x+R(-60,60),N.y+R(40,70),{elite:false})}
  if(k==='dam'&&S.chapter>=6&&!S.story.source){const B=blds.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0];const N=placeNest(M,B,k,{mother:'source'});if(N)for(let i=0;i<3;i++)spawnZ(pick(['juggernaut','plague','stalker']),N.x+R(-60,60),N.y+R(40,70),{elite:false})}
  for(const q of S.reqs){if(q.loc!==k)continue;
    if(q.t==='bounty'){const p=randomOpen(M,RUN.P,8*T);if(p){const z=spawnZ('plague',p.x,p.y,{boss:true,elite:false});z.req=q.id}}
    if(q.t==='stranded'){addNPC(M,randomOpen(M,RUN.P,8*T,true),k,q.id)}}
  const special=k==='clinic'&&S.chapter===1&&!S.story.notes?'notes':k==='hospital'&&S.chapter===5&&!S.story.records?'records':null;
  if(special){const cs=M.conts.filter(c=>c.loc===k&&c.bid>=0&&c.kind!=='car');const c=cs.length?pick(cs):M.conts[0];if(c)c.story=special}
  huntHooks(M,k);
}
function addNPC(M,p,loc,req){if(!p)return;const s=genSurvivor({lv:RI(1,Math.min(5,1+RUN.tier))});RUN.npcs=RUN.npcs||[];RUN.npcs.push({x:p.x,y:p.y,s,loc,req,wave:R(0,6)})}

/* open world */
function loadArea(r,arrive,van){
  RUN.areas=RUN.areas||{};
  if(RUN.M&&RUN.region&&RUN.M.region===RUN.region){RUN.areas[RUN.region]={M:RUN.M,zs:RUN.zs,nests:RUN.nests,drops:RUN.drops,npcs:RUN.npcs||[]};
    if(!RUN.inVan&&RUN.carRegion===RUN.region&&!RUN.car.away)RUN.carPos={x:RUN.car.x,y:RUN.car.y,a:RUN.car.a}}
  RUN.region=r;RUN.tier=tierFor(r);S.visited[r]=1;RUN.fires=[];RUN.gas=[];RUN.projs=[];RUN.parts=[];
  const A=RUN.areas[r];let M;
  if(A){M=A.M;RUN.zs=A.zs;RUN.nests=A.nests;RUN.drops=A.drops;RUN.npcs=A.npcs}
  else{RUN.npcs=[];RUN.zs=[];RUN.nests=[];RUN.drops=[];
    const g=r==='valley'?genValley():genTown(r);M=g.M;M.region=r;
    if(r!=='valley'){M.gate={x:M.home.x,y:M.home.y};M.home=null;M.exits={};for(let j=M.mainY-1;j<=M.mainY+3;j++)tset(M,M.w-1,j,4)}
    RUN.M=M;for(const k in g.placedLoc)storyHooks(M,k,[g.placedLoc[k]]);
    if(r==='valley'){populateValley(M);for(let i=0;i<RI(1,3);i++)addNPC(M,randomOpen(M,M.home,20*T,true),pick(regionLocs('valley')),null)}
    else{populate(M,Math.round(M.w*M.h/165*(1+.08*RUN.tier)*(RUN.night?1.3:1)),RUN.tier,M.gate);for(let i=0;i<RI(1,2);i++)addNPC(M,randomOpen(M,M.gate,14*T,true),pick(regionLocs(r)),null);if(M.town)cityLife(M)}
    buildSolidGrid(M)}
  RUN.M=M;
  let cx,cy,ca=0;
  if(arrive==='home'){cx=M.home.x+40;cy=M.home.y;}
  else if(arrive.startsWith('gate:')){const gt=M.gates.find(q=>q.r===arrive.slice(5))||M.gates[0];cx=gt.x;cy=gt.y+1.5*T;ca=Math.PI/2}
  else{cx=M.gate.x+2.5*T;cy=M.gate.y}
  if(!RUN.car)RUN.car={x:cx,y:cy,a:ca,spd:0,hp:S.van.hp,horn:0};
  if(van&&RUN.car.hp>0){Object.assign(RUN.car,{x:cx,y:cy,a:ca,spd:0,away:false});RUN.carRegion=r;RUN.inVan=true;RUN.P.x=cx;RUN.P.y=cy+30}
  else{RUN.inVan=false;
    if(arrive==='home'){RUN.carRegion=r;RUN.carPos={x:M.home.x+70,y:M.home.y-50,a:0}}
    if(RUN.carRegion===r&&RUN.carPos&&RUN.car.hp>0)Object.assign(RUN.car,RUN.carPos,{spd:0,away:false});else Object.assign(RUN.car,{x:-1e5,y:-1e5,spd:0,away:true});
    RUN.P.x=cx;RUN.P.y=cy+(arrive==='home'?30:0);resolveCircle(RUN.P,12,M)}
  RUN.flow=null;
}
/* ---- helpers ---- */
function resolveCircle(o,r,M,skipSolid){
  const x0=Math.floor((o.x-r)/T),x1=Math.floor((o.x+r)/T),y0=Math.floor((o.y-r)/T),y1=Math.floor((o.y+r)/T);let hit=false;
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){if(!solidAt(M,i,j))continue;
    const cx=clamp(o.x,i*T,i*T+T),cy=clamp(o.y,j*T,j*T+T);let dx=o.x-cx,dy=o.y-cy,d=Math.hypot(dx,dy);
    if(d<r){hit=true;if(d>0.001){o.x+=dx/d*(r-d);o.y+=dy/d*(r-d)}else{const ex=o.x-(i+.5)*T,ey=o.y-(j+.5)*T;if(Math.abs(ex)>Math.abs(ey))o.x=ex>0?i*T+T+r:i*T-r;else o.y=ey>0?j*T+T+r:j*T-r}}}
  if(!skipSolid)for(const s of solidsNear(M,o.x,o.y)){const dx=o.x-s.x,dy=o.y-s.y,d=Math.hypot(dx,dy),m=r+s.r;if(d<m&&d>0.001){o.x+=dx/d*(m-d);o.y+=dy/d*(m-d);hit=s}}
  return hit;
}
function losF(M,x1,y1,x2,y2){const d=hyp(x2-x1,y2-y1),n=Math.ceil(d/12),F=M.fblk;for(let i=1;i<n;i++){const t=i/n,tx=Math.floor((x1+(x2-x1)*t)/T),ty=Math.floor((y1+(y2-y1)*t)/T);if(tget(M,tx,ty)===3||(F&&F[ty*M.w+tx]&&i<n-2))return false}return true}
function los(M,x1,y1,x2,y2){const d=hyp(x2-x1,y2-y1),n=Math.ceil(d/12);for(let i=1;i<n;i++){const t=i/n;if(tget(M,Math.floor((x1+(x2-x1)*t)/T),Math.floor((y1+(y2-y1)*t)/T))===3)return false}return true}
function noise(x,y,rad,alert){for(const z of RUN.zs){const d=hyp(z.x-x,z.y-y);if(d>rad)continue;z.sleep=false;if(z.st==='chase')continue;if(alert||d<rad*.45){z.st='chase';z.lose=0}else{z.st='inv';z.tx=x+R(-40,40);z.ty=y+R(-40,40)}}
  RUN.rings.push({x,y,r:0,max:Math.min(rad,420),t:.6})}
function msg(t,dur=2.4){const e=$('#rmsg');e.innerHTML=t;e.style.opacity=1;clearTimeout(msg.t);msg.t=setTimeout(()=>e.style.opacity=0,dur*1000)}
function part(x,y,c,n=6,o={}){const cap=PREFS.quality==='light'?150:400;for(let i=0;i<n;i++){if(RUN.parts.length>=cap)RUN.parts.shift();const a=R(0,6.28),v=R(o.v0||40,o.v1||160);RUN.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),t:0,max:R(.35,.8)*(o.life||1),c,s:R(2.5,5)*(o.size||1),k:o.k||'blob',g:o.g??260})}}
function ftext(x,y,t,c='#fff'){RUN.texts.push({x,y,t,c,life:0})}
const tgt=()=>RUN.inVan?RUN.car:RUN.P;

/* ---- flow field toward the player or van ---- */
function buildFlow(){
  const M=RUN.M,W=M.w,H=M.h,o=tgt();const N=W*H;
  if(!RUN.flow||RUN.flow.length!==N){RUN.flow=new Uint16Array(N);RUN.fq=new Int32Array(N)}
  const D=RUN.flow,Q=RUN.fq;D.fill(65535);
  // furniture and containers block tiles too, so the dead walk around them instead of pushing into them
  if(M._bs!==M.solids||!M.fblk){M._bs=M.solids;const F=M.fblk=new Uint8Array(N);for(const s of M.solids){if(!(s.furn||(s.cont&&s.cont.bid>=0)))continue;const i=Math.floor(s.x/T),j=Math.floor(s.y/T);if(i>=0&&j>=0&&i<W&&j<H)F[j*W+i]=1}}
  const F=M.fblk;
  const sx=clamp(Math.floor(o.x/T),0,W-1),sy=clamp(Math.floor(o.y/T),0,H-1);let h=0,t=0;D[sy*W+sx]=0;Q[t++]=sy*W+sx;
  while(h<t){const c=Q[h++],cx=c%W,cy=(c-cx)/W,dv=D[c]+1;if(dv>60)continue;
    if(cx>0){const n=c-1;if(D[n]===65535&&!isSolidT(M.t[n])&&!F[n]){D[n]=dv;Q[t++]=n}}
    if(cx<W-1){const n=c+1;if(D[n]===65535&&!isSolidT(M.t[n])&&!F[n]){D[n]=dv;Q[t++]=n}}
    if(cy>0){const n=c-W;if(D[n]===65535&&!isSolidT(M.t[n])&&!F[n]){D[n]=dv;Q[t++]=n}}
    if(cy<H-1){const n=c+W;if(D[n]===65535&&!isSolidT(M.t[n])&&!F[n]){D[n]=dv;Q[t++]=n}}}
}
function flowDir(z){
  const M=RUN.M,W=M.w,D=RUN.flow;if(!D)return null;const tx=Math.floor(z.x/T),ty=Math.floor(z.y/T);if(tx<0||ty<0||tx>=W||ty>=M.h)return null;
  let best=D[ty*W+tx],bx=0,by=0;
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=tx+a,ny=ty+b;if(nx<0||ny<0||nx>=W||ny>=M.h)continue;
    if(a&&b&&(isSolidT(M.t[ty*W+nx])||isSolidT(M.t[ny*W+tx])||(M.fblk&&(M.fblk[ty*W+nx]||M.fblk[ny*W+tx]))))continue;const v=D[ny*W+nx];if(v<best){best=v;bx=a;by=b}}
  if(!bx&&!by)return null;return Math.atan2((ty+by+.5)*T-z.y,(tx+bx+.5)*T-z.x);
}

/* ---- combat numbers ---- */
function meleeDmg(){return meleeOf(RUN.who)}
function gunDmg(){return gunOf(RUN.who)}
function gunAcc(){const s=RUN.who,g=GUNS[s.gear.gun];return Math.min(.95,.55+.07*s.sk.shoot+ATTR.aim.acc*att(s,'aim')+(hasT(s,'steady')?.12:0)+(leaderType()==='shoot'?.08:0)+(s.spec==='marksman'?.1:0)+g.acc)}
function frontHit(z,fx,fy){return z.type==='plated'&&Math.abs(angDiff(z.face,Math.atan2(fy-z.y,fx-z.x)))<1.25}
function hurtZ(z,dmg,o={}){
  if(z.dead)return;const P=RUN.P;
  if(z.type==='juggernaut'&&!o.ap&&z.stun<=0)dmg*=.5;
  if(o.front)dmg*=o.gun?.45:.35;
  z.hp-=dmg;z.ht=.14;z.sleep=false;if(z.st!=='chase'){z.st='chase';z.lose=0}
  ftext(z.x,z.y-z.r-10,Math.round(dmg),o.front?'#cfd6e0':z.elite?'#ffcf4a':'#fff');
  part(z.x,z.y,z.type==='rotten'||z.type==='plague'?'#9fd24a':'#7a3f5a',o.gun?4:6);
  if(o.kb){const a=Math.atan2(z.y-(o.fy??P.y),z.x-(o.fx??P.x)),f=o.kb*(ZT[z.type].heavy?.28:1);z.vx+=Math.cos(a)*f;z.vy+=Math.sin(a)*f;z.stun=Math.max(z.stun,o.stun||.18)}
  if(z.hp<=0)killZ(z);
}
function killZ(z){
  z.dead=true;RUN.zs=RUN.zs.filter(x=>x!==z);const k=z.elite?3:1;RUN.kills+=k;S.stats.kills+=k;RUN.who.kills=(RUN.who.kills||0)+k;
  part(z.x,z.y,'#5a2d48',14,{v1:200,size:1.2});decal(z.x,z.y,z.type==='rotten'||z.type==='swell'?'#7ea33a':'#5b2a3f',z.r*1.3);
  if(z.type==='swell'){RUN.gas.push({x:z.x,y:z.y,r:74,t:4});part(z.x,z.y,'#b6d957',20,{k:'smoke',g:-20,size:2.4,life:2})}
  if(z.keeper)huntKeeperDown(z);
  if(z.boss){RUN.bossXP+=30;const q=S.reqs.find(x=>x.id===z.req);if(q){RUN.reqDone.push(q.id);if(q.story)RUN.bag.push({k:'story',s:'sample'});else RUN.pendInfl+=50}msg('The plague-carrier is down!',3)}
  // drops
  const heavy=['brute','plated','juggernaut'].includes(z.type);
  const armorCh=z.boss?.6:z.elite?.25:z.type==='juggernaut'?.45:z.type==='plated'?.3:z.type==='brute'?.12:.025;
  const items=[];
  if(z.boss){items.push(randGearItem(),randDrop(),randDrop())}
  else if(z.elite){for(let i=0;i<RI(1,2);i++)items.push(randDrop())}
  else if(heavy?Math.random()<.35:Math.random()<.05)items.push(randDrop());
  if(Math.random()<armorCh)items.push({k:'gear',g:rollGear('armor')});
  items.forEach((it,i)=>RUN.drops.push({x:z.x+R(-14,14)+i*10,y:z.y+R(-10,10),it,bob:R(0,6)}));
  if(z.src&&z.src.kids)z.src.kids--;
}
function randGearItem(){return {k:'gear',g:rollGear(pick(['melee','gun','bag','armor']))}}
function randDrop(){const r=Math.random();if(r<.3)return randGearItem();if(r<.5)return {k:'pk'};if(r<.65)return {k:'molo'};const res=pick(RES);return {k:'res',r:res,n:RI(1,3)+(REGIONS[RUN.region].dg||0)}}
function hurtNest(N,dmg){
  if(N.dead)return;N.hp-=dmg;N.awake=true;N.hit=.15;ftext(N.x,N.y-30*N.s,Math.round(dmg),'#d6ff7a');part(N.x,N.y,'#b24ad1',6);
  if(!N.noised||RUN.time-N.noised>3){N.noised=RUN.time;noise(N.x,N.y,420,false)}
  if(N.hp<=0){N.dead=true;RUN.nests=RUN.nests.filter(x=>x!==N);RUN.M.solids=RUN.M.solids.filter(s=>s!==N.sol);buildSolidGrid(RUN.M);
    part(N.x,N.y,'#ff9a3c',30,{k:'fire',g:-60,size:1.6,life:1.5});part(N.x,N.y,'#6b2d5c',20,{v1:260});decal(N.x,N.y,'#3a1f33',40*N.s);
    if(N.mother==='mother'){S.story.mother=1;RUN.nestXP+=80;addMorale(15);addInfl(100);S.horde=Math.max(0,S.horde-40);msg('The mother nest is burning!',4);log('The mother nest at the rail yard was destroyed.')}
    else if(N.mother==='source'){S.story.source=1;RUN.nestXP+=80;addMorale(20);addInfl(150);S.horde=0;msg('The source hive is burning!',4);log('The source hive at Cedar Falls Dam was destroyed.')}
    else{S.locs[N.loc].nest=Math.max(0,S.locs[N.loc].nest-1);S.horde=Math.max(0,S.horde-25);addMorale(10);addInfl(40);RUN.nestXP+=20;msg('Rot nest destroyed! Horde −25, +40 influence',3);log(`Burned a rot nest at ${LOCS[N.loc].n}.`)}
    S.nestsBurned++;S.stats.nests++;sfx('boom');hap('heavy');save()}
}
function hurtP(dmg,blr,sx,sy){
  const P=RUN.P,ar=ARMOR[RUN.who.gear.armor];
  if(RUN.inVan){RUN.car.hp=Math.max(0,RUN.car.hp-dmg*.22*(huntDone('tanker')?.5:1));if(RUN.car.hp<=0)wreckVan();return}
  dmg*=1-totalDR(RUN.who);P.hp-=dmg;hap(dmg>15?'heavy':'medium');P.hurt=.3;RUN.shake=Math.max(RUN.shake,5);RUN.flash=.35;
  if(blr){P.bl=Math.min(100,P.bl+R(blr[0],blr[1])*(1-ar.bl))}
  part(P.x,P.y,'#c43b3b',6);sfx('hurt');
  if(sx!=null){const a=Math.atan2(P.y-sy,P.x-sx);P.x+=Math.cos(a)*6;P.y+=Math.sin(a)*6;resolveCircle(P,12,RUN.M)}
  if(P.hp<=0)die();
}
function wreckVan(){const c=RUN.car;RUN.inVan=false;RUN.P.x=c.x+Math.cos(c.a+1.57)*36;RUN.P.y=c.y+Math.sin(c.a+1.57)*36;resolveCircle(RUN.P,12,RUN.M);c.spd=0;
  part(c.x,c.y,'#555',30,{k:'smoke',g:-30,size:2,life:2});msg(RUN.region==='valley'?'The van is wrecked! Walk home to the farmhouse.':'The van is wrecked! Walk out through the town gate and home.',4);sfx('boom')}

/* ---- loot ---- */
function rollLoot(c){
  const L=c.loc?LOCS[c.loc]:null,C=CONT[c.kind],out=[];
  if(c.story){out.push({k:'story',s:c.story})}
  if(c.hunt){out.push({k:'hunt',h:c.hunt.h,st:c.hunt.st})}
  const mix={};if(L)for(const r in L.sup)mix[r]=(mix[r]||0)+L.sup[r]*(C.main?.3:1);
  if(C.main)for(const r in C.main)mix[r]=(mix[r]||0)+C.main[r]*.7;
  const stock=c.loc?S.locs[c.loc].stock:80;
  let n=weighted({0:3,1:6,2:2});n=+n;if(stock<35&&n>0&&Math.random()<.5)n--;
  const bonus=REGIONS[RUN.region].dg;
  for(let i=0;i<n;i++){const r=weighted(mix);out.push({k:'res',r,n:RI(1,3)+bonus+(c.kind==='pallet'&&r==='mats'?2:0)})}
  if(c.loc)S.locs[c.loc].stock=Math.max(0,S.locs[c.loc].stock-5);
  const ax=c.loc&&ARMOR_X2.includes(c.loc)?2:1;
  for(const k in C.sp){let p=C.sp[k]*.75;if(k==='armor')p*=ax;if(Math.random()>=p)continue;
    if(k==='pk')out.push({k:'pk'});else if(k==='molo')out.push({k:'molo'});else out.push({k:'gear',g:rollGear(k)})}
  if(Math.random()<.05){const left=NOTES.map((_,i)=>i).filter(i=>!S.journal.notes.includes(i)&&!RUN.bag.some(b=>b.k==='note'&&b.i===i));if(left.length)out.push({k:'note',i:pick(left)})}
  return out;
}
function bagUsed(){return RUN.bag.filter(itemSlot).length}
function isBetter(g){return gearScore(g)>gearScore(RUN.who.gear[slotOf(g)])+1e-6}
function runEquip(g){
  const s=RUN.who,P=RUN.P,sl=slotOf(g),old=s.gear[sl];s.gear[sl]=g;
  P.spd=128*(hasT(s,'marathoner')?1.15:1)*ARMOR[s.gear.armor].spd*BAGS[s.gear.bag].spd;RUN.cap=carryCap(s,RUN.van);
  if(STARTER[sl]!==old){const it={k:'gear',g:old};if(bagUsed()<RUN.cap)RUN.bag.push(it);else RUN.drops.push({x:P.x+R(-16,16),y:P.y+R(8,18),it,bob:R(0,6),noauto:1})}
  while(bagUsed()>RUN.cap){const j=RUN.bag.map(itemSlot).lastIndexOf(true);const x=RUN.bag.splice(j,1)[0];RUN.drops.push({x:P.x+R(-16,16),y:P.y+R(6,16),it:x,bob:R(0,6),noauto:1})}
  sfx('pick');return old;
}
function takeItem(it,from){
  if(it.k==='gear'&&isBetter(it.g)){const i=from.indexOf(it);if(i>=0)from.splice(i,1);const old=runEquip(it.g);msg(`Equipped ${GEAR(it.g).n} ▲ (better than ${GEAR(old).n})`,2.6);ftext(RUN.P.x,RUN.P.y-40,'▲ '+GEAR(it.g).n,'#ffcf4a');return true}
  if(itemSlot(it)&&bagUsed()>=RUN.cap){msg('Your backpack is full.');return false}
  if(it.k==='pk'){RUN.pk++}else if(it.k==='molo'){RUN.molo++}else RUN.bag.push(it);
  const i=from.indexOf(it);if(i>=0)from.splice(i,1);sfx('pick');
  if(it.k==='note'){msg('Found a note: '+NOTES[it.i][0])}
  if(it.k==='story'){msg('Found '+itemName(it)+'!',3)}
  if(it.k==='hunt')huntFound(it);
  return true;
}

/* ---- the player ---- */
function updatePlayer(dt){
  const P=RUN.P,I=RUN.in,M=RUN.M,s=RUN.who;
  const m=Math.min(1,hyp(I.mx,I.my));P.moving=m>.12;
  if(P.moving){const sp=P.spd*(RUN.searching?.0:1)*m*fatSpd();P.x+=I.mx/Math.max(1,hyp(I.mx,I.my))*sp*dt;P.y+=I.my/Math.max(1,hyp(I.mx,I.my))*sp*dt;P.walk+=dt*sp/22;if(RUN.searching&&m>.5)cancelSearch()}
  resolveCircle(P,12,M);
  P.x=clamp(P.x,14,M.w*T-14);P.y=clamp(P.y,14,M.h*T-14);
  const tz=nearestZ(P.x,P.y,9*T,true);
  if(tz&&(I.atk||I.shoot)&&hyp(tz.x-P.x,tz.y-P.y)<(I.shoot?GUNS[s.gear.gun].range*T:MELEE[s.gear.melee].reach+90))P.face=Math.atan2(tz.y-P.y,tz.x-P.x);
  else if(P.moving)P.face=Math.atan2(I.my,I.mx);
  P.st=Math.min(fatStCap(),P.st+(hasT(s,'asthmatic')?13:22)*(1+ATTR.end.reg*att(s,'end'))*dt*(1-.4*fatK()));
  P.atkCd-=dt;P.shotCd-=dt;P.swing=Math.max(0,P.swing-dt);P.hurt=Math.max(0,P.hurt-dt);P.pkCd-=dt;
  if(I.atk&&P.atkCd<=0)swing();
  if(I.shoot&&P.shotCd<=0)shoot();
  if(P.hp<P.max*.35&&RUN.pk>0&&P.pkCd<=0)usePk();
  if(RUN.searching)searchTick(dt);
  for(const d of RUN.drops){if(d.noauto||d.it.k!=='gear'||hyp(d.x-P.x,d.y-P.y)>30)continue;if(isBetter(d.it.g)){RUN.drops=RUN.drops.filter(x=>x!==d);takeItem(d.it,[d.it]);break}else d.noauto=1}
}
function usePk(){const P=RUN.P;if(RUN.pk<=0)return;RUN.pk--;P.hp=Math.min(P.max,P.hp+35);P.pkCd=5;ftext(P.x,P.y-30,'+35','#7cff8a');msg('Took painkillers (+35)');sfx('pick')}
function nearestZ(x,y,maxD,needLos){let b=null,bd=maxD;for(const z of RUN.zs){const d=hyp(z.x-x,z.y-y);if(d<bd&&(!needLos||los(RUN.M,x,y,z.x,z.y))){bd=d;b=z}}return b}
function swing(){
  const P=RUN.P,s=RUN.who,g=MELEE[s.gear.melee],cost=g.st*(s.spec==='brawler'?.75:1);
  if(P.st<cost*.5){if(!swing.w||RUN.time-swing.w>1){msg('Too tired to swing');swing.w=RUN.time}return}
  P.st-=cost;P.fat=Math.min(100,(P.fat||0)+.25);P.atkCd=g.cd;P.swing=.22;P.swingA=P.face;sfx('swing');
  const dmg=meleeDmg()*(P.st<0?.6:1),reach=g.reach;let hits=0;
  const zs=RUN.zs.slice().sort((a,b)=>hyp(a.x-P.x,a.y-P.y)-hyp(b.x-P.x,b.y-P.y));
  for(const z of zs){if(hits>=3)break;const d=hyp(z.x-P.x,z.y-P.y);if(d>reach+z.r)continue;if(d>z.r+6&&Math.abs(angDiff(Math.atan2(z.y-P.y,z.x-P.x),P.face))>1.05)continue;
    hurtZ(z,dmg*R(.9,1.1),{front:frontHit(z,P.x,P.y)&&!g.ap,ap:g.ap,kb:240*g.kb,stun:g.stun&&ZT[z.type].heavy?1.2:.22});hits++;hap('light')}
  for(const N of RUN.nests){if(hyp(N.x-P.x,N.y-P.y)<reach+18*N.s+6){hurtNest(N,dmg);hits++}}
  if(hits){skillXP(s,'fight',1);RUN.shake=Math.max(RUN.shake,2.5);noise(P.x,P.y,150,false);sfx('hit')}
}
function shoot(){
  const P=RUN.P,s=RUN.who,g=GUNS[s.gear.gun];
  if(S.res.ammo<g.am){if(!shoot.w||RUN.time-shoot.w>1.2){msg('Out of ammo');shoot.w=RUN.time}P.shotCd=.4;return}
  S.res.ammo-=g.am;P.shotCd=g.cd;sfx(g.noise<200?'bow':'shot');
  const range=g.range*T,acc=gunAcc(),dmg=gunDmg();
  let tz=nearestZ(P.x,P.y,range,true);let targets=tz?[tz]:[];
  const nest=!tz?RUN.nests.find(N=>hyp(N.x-P.x,N.y-P.y)<range&&los(RUN.M,P.x,P.y,N.x,N.y)):null;
  if(tz)P.face=Math.atan2(tz.y-P.y,tz.x-P.x);else if(nest)P.face=Math.atan2(nest.y-P.y,nest.x-P.x);
  if(g.pel&&tz){targets=RUN.zs.filter(z=>hyp(z.x-P.x,z.y-P.y)<range&&Math.abs(angDiff(Math.atan2(z.y-P.y,z.x-P.x),P.face))<.45&&los(RUN.M,P.x,P.y,z.x,z.y)).sort((a,b)=>hyp(a.x-P.x,a.y-P.y)-hyp(b.x-P.x,b.y-P.y)).slice(0,g.pel)}
  const mx=P.x+Math.cos(P.face)*18,my=P.y+Math.sin(P.face)*18;
  part(mx,my,'#ffe28a',4,{k:'spark',v0:60,v1:140,g:0});RUN.muzzle=.06;
  let hit=false;
  for(const z of targets){if(Math.random()<acc){hurtZ(z,dmg*R(.9,1.1),{gun:1,front:frontHit(z,P.x,P.y)&&!g.ap,ap:g.ap,kb:g.pel?120:70,fx:P.x,fy:P.y});RUN.tracers.push({x1:mx,y1:my,x2:z.x,y2:z.y,t:.08});hit=true}
    else{const a=P.face+R(-.25,.25);RUN.tracers.push({x1:mx,y1:my,x2:P.x+Math.cos(a)*range,y2:P.y+Math.sin(a)*range,t:.08});ftext(z.x,z.y-z.r-10,'miss','#cfd6e0')}}
  if(nest){hurtNest(nest,dmg);RUN.tracers.push({x1:mx,y1:my,x2:nest.x,y2:nest.y,t:.08})}
  if(!targets.length&&!nest)RUN.tracers.push({x1:mx,y1:my,x2:P.x+Math.cos(P.face)*range,y2:P.y+Math.sin(P.face)*range,t:.08});
  if(hit)skillXP(s,'shoot',1);
  noise(P.x,P.y,g.noise,false);RUN.shake=Math.max(RUN.shake,g.pel?5:2);
}
function throwMolo(){
  if(RUN.molo<=0||RUN.inVan)return;const P=RUN.P;RUN.molo--;
  const z=nearestZ(P.x,P.y,7*T,true)||RUN.nests.find(N=>hyp(N.x-P.x,N.y-P.y)<7*T);
  const tx=z?z.x:P.x+Math.cos(P.face)*4*T,ty=z?z.y:P.y+Math.sin(P.face)*4*T;
  RUN.projs.push({k:'molo',x:P.x,y:P.y,sx:P.x,sy:P.y,tx,ty,t:0,dur:.55});sfx('swing');
}

/* ---- searching ---- */
function startSearch(c){if(RUN.searching||!huntCanOpen(c))return;const s=RUN.who,g=MELEE[s.gear.melee];
  const dur=2.1*(1-.08*s.sk.scav)*(s.spec==='scout'?.6:1)*(g.pry||1)*(c.kind==='car'?1.2:1)*huntSearchMul(c);
  RUN.searching={c,t:0,dur,nt:0};msg(c.hunt&&c.hunt.fin?'Forcing it open. Every dead thing nearby can hear you':'Searching the '+CONT[c.kind].n+'…',dur)}
function cancelSearch(){RUN.searching=null;msg('Search stopped',1)}
function searchTick(dt){const S2=RUN.searching,P=RUN.P;if(hyp(S2.c.x-P.x,S2.c.y-P.y)>70){cancelSearch();return}
  S2.t+=dt;S2.nt-=dt;if(S2.nt<=0){S2.nt=.8;noise(S2.c.x,S2.c.y,S2.c.hunt&&S2.c.hunt.fin?520:hasT(RUN.who,'clumsy')?300:150,!!(S2.c.hunt&&S2.c.hunt.fin))}
  if(S2.t>=S2.dur){const c=S2.c;RUN.searching=null;$('#rmsg').style.opacity=0;c.searched=true;c.items=rollLoot(c);RUN.searches++;S.stats.searches=(S.stats.searches||0)+1;skillXP(RUN.who,'scav',2);sfx('open');
    for(const it of c.items.filter(x=>!itemSlot(x)))takeItem(it,c.items);
    if(!c.items.length)msg('Nothing useful in the '+CONT[c.kind].n+'.');else openBag(c)}
}

/* ---- the van ---- */
function updateCar(dt){
  const c=RUN.car,I=RUN.in,M=RUN.M;const m=Math.min(1,hyp(I.mx,I.my));
  const hasFuel=S.res.fuel>0;
  let target=0;
  if(m>.15){const want=Math.atan2(I.my,I.mx);let d=angDiff(want,c.a);
    if(Math.abs(d)>2.2&&Math.abs(c.spd)<60){target=-90*m;d=angDiff(want+Math.PI,c.a)}else target=270*m*(Math.abs(d)>1.2?.45:1);
    const turn=2.8*Math.min(1,.35+Math.abs(c.spd)/120)*(c.spd<0?-1:1);c.a+=clamp(d,-Math.abs(turn)*dt,Math.abs(turn)*dt)*Math.sign(turn)}
  if(!hasFuel){target=0;if(!updateCar.w||RUN.time-updateCar.w>3){msg('Out of fuel!');updateCar.w=RUN.time}}
  c.spd+=(target-c.spd)*Math.min(1,dt*(target===0?1.6:1.3));
  const px=c.x,py=c.y;c.x+=Math.cos(c.a)*c.spd*dt;c.y+=Math.sin(c.a)*c.spd*dt;
  const hit=resolveCircle(c,22,M);
  if(hit&&Math.abs(c.spd)>40){const v=Math.abs(c.spd);if(v>120){c.hp=Math.max(0,c.hp-(v-100)*.06);RUN.shake=6;part(c.x+Math.cos(c.a)*24,c.y+Math.sin(c.a)*24,'#ffe28a',8,{k:'spark'});sfx('crash')}c.spd*=-.25}
  c.x=clamp(c.x,24,M.w*T-24);c.y=clamp(c.y,24,M.h*T-24);
  const moved=hyp(c.x-px,c.y-py);RUN.fuelAcc+=moved;const per=T*(hasSpec('mechanic')?52:36)*(REGIONS[RUN.region].type==='hwy'?2:1)*(huntDone('tanker')?1.43:1);
  if(RUN.fuelAcc>=per){RUN.fuelAcc-=per;S.res.fuel=Math.max(0,S.res.fuel-1)}
  // run the dead down
  for(const z of RUN.zs){const d=hyp(z.x-c.x,z.y-c.y);if(d>z.r+24)continue;const v=Math.abs(c.spd);
    if(v>110){const hv=ZT[z.type].heavy;hurtZ(z,v*.6*(hv?.5:1),{kb:v*1.4,fx:c.x-Math.cos(c.a)*30,fy:c.y-Math.sin(c.a)*30,stun:.5});c.hp=Math.max(0,c.hp-(hv?6:1));c.spd*=hv?.6:.93;RUN.shake=3;sfx('hit')}
    else{const a=Math.atan2(z.y-c.y,z.x-c.x);z.x=c.x+Math.cos(a)*(z.r+24);z.y=c.y+Math.sin(a)*(z.r+24)}}
  c.horn=Math.max(0,c.horn-dt);
  if(c.hp<=0)wreckVan();
  RUN.P.x=c.x;RUN.P.y=c.y;
}
function horn(){const c=RUN.car;if(c.horn>0)return;c.horn=1.2;noise(c.x,c.y,900,true);sfx('horn');msg('HONK! Every zombie nearby is coming.')}

/* ---- infected ---- */
function updateZ(dt){
  const M=RUN.M,o=tgt(),P=RUN.P;
  RUN.frame=(RUN.frame||0)+1;
  const cs=64,grid=new Map();
  for(const z of RUN.zs){const k=((z.x/cs)|0)*4096+((z.y/cs)|0);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(z)}
  const sightMul=(RUN.quiet?.7:1)*(RUN.night?.85:1)*stealthMul(RUN.who)*dif().sight;
  for(const z of RUN.zs.slice()){
    if(z.dead)continue;const Z=ZT[z.type];
    const dx=o.x-z.x,dy=o.y-z.y,d=Math.hypot(dx,dy);
    if(d>34*T&&!z.horde&&(RUN.frame+z.id.charCodeAt(0))%8)continue;
    z.ht=Math.max(0,z.ht-dt);z.atk-=dt;z.cd-=dt;z.bob+=dt*(z.st==='chase'?9:4);
    z.x+=z.vx*dt;z.y+=z.vy*dt;z.vx*=Math.pow(.02,dt);z.vy*=Math.pow(.02,dt);
    if(z.stun>0){z.stun-=dt;resolveCircle(z,z.r*.8,M);continue}
    if(z.sleep){if(d<1.3*T){z.sleep=false;z.st='chase'}else continue}
    if(z.st!=='chase'){const sr=(z.type==='creeper'?1.3:5)*T*sightMul*(RUN.inVan?1.5:1);if(d<sr&&los(M,z.x,z.y,o.x,o.y)){z.st='chase';z.lose=0}}
    let ang=null,sp=0;
    if(z.st==='chase'){
      if(d>24*T){z.lose+=dt;if(z.lose>4){z.st='idle'}}else z.lose=0;
      if(d<7*T&&losF(M,z.x,z.y,o.x,o.y))ang=Math.atan2(dy,dx);else ang=flowDir(z)??Math.atan2(dy,dx);
      sp=z.spd;
      if(z.type==='howler'&&z.cd<=0&&d<10*T){z.cd=12;noise(z.x,z.y,560,true);RUN.rings.push({x:z.x,y:z.y,r:0,max:200,t:.8,c:'#ffd85a'});sfx('howl');
        if(RUN.zs.length<150)for(let i=0;i<RI(1,2);i++){const a=R(0,6.28);const nx=z.x+Math.cos(a)*120,ny=z.y+Math.sin(a)*120;if(!solidAt(M,Math.floor(nx/T),Math.floor(ny/T)))spawnZ('hollow',nx,ny,{st:'chase'})}}
      if(z.type==='stalker'&&z.cd<=0&&d>2.2*T&&d<5*T&&los(M,z.x,z.y,o.x,o.y)){z.dash=.35;z.cd=3.5;z.da=ang}
      if(z.dash>0){z.dash-=dt;ang=z.da;sp=400}
      if(z.type==='spitter'){if(d<4*T){ang=Math.atan2(-dy,-dx);sp=z.spd*.8}else if(d<8*T&&los(M,z.x,z.y,o.x,o.y)){sp=0;if(z.cd<=0){z.cd=2.4;const a=Math.atan2(dy,dx);RUN.projs.push({k:'spit',x:z.x,y:z.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,t:0,dmg:z.dmg})}}}
      if(d<z.r+(RUN.inVan?26:14)&&z.atk<=0){z.atk=1.1;z.lunge=.2;hurtP(z.dmg,Z.bl,z.x,z.y)}
    }else if(z.st==='inv'){const tx=z.tx-z.x,ty=z.ty-z.y,dd=hyp(tx,ty);if(dd<20){z.st='idle';z.wt=R(1,3)}else{ang=los(M,z.x,z.y,z.tx,z.ty)?Math.atan2(ty,tx):(flowDir(z)??Math.atan2(ty,tx));sp=z.spd*.6}}
    else{z.wt-=dt;if(z.wt<=0){z.wt=R(2,5);z.tx=z.x+R(-90,90);z.ty=z.y+R(-90,90);z.wander=Math.random()<.6}
      if(z.wander){const tx=z.tx-z.x,ty=z.ty-z.y;if(hyp(tx,ty)>8){ang=Math.atan2(ty,tx);sp=z.spd*.28}}}
    if(ang!=null&&sp>0){z.face+=clamp(angDiff(ang,z.face),-6*dt,6*dt);const k=(z.lunge>0?0:1);z.x+=Math.cos(ang)*sp*dt*k;z.y+=Math.sin(ang)*sp*dt*k;z.moving=true}else z.moving=false;
    if(z.lunge>0)z.lunge-=dt;
    // unstick: a chaser that has not moved for a while sidesteps
    if(z.st==='chase'&&sp>0){z.skT=(z.skT||0)+dt;if(z.skT>1){if(hyp(z.x-(z.skX??z.x),z.y-(z.skY??z.y))<8&&d>z.r+30){const a=(ang??0)+(Math.random()<.5?1.4:-1.4);z.vx+=Math.cos(a)*150;z.vy+=Math.sin(a)*150}z.skT=0;z.skX=z.x;z.skY=z.y}}
    // keep apart
    const gx=(z.x/cs)|0,gy=(z.y/cs)|0;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const arr=grid.get((gx+a)*4096+gy+b);if(!arr)continue;for(const w of arr){if(w===z)continue;const ex=z.x-w.x,ey=z.y-w.y,e=Math.hypot(ex,ey),m=(z.r+w.r)*.85;if(e<m&&e>.01){const p=(m-e)*.5;z.x+=ex/e*p;z.y+=ey/e*p}}}
    if(!RUN.inVan){const ex=z.x-P.x,ey=z.y-P.y,e=Math.hypot(ex,ey),m=z.r+11;if(e<m&&e>.01){z.x+=ex/e*(m-e);z.y+=ey/e*(m-e)}}
    resolveCircle(z,z.r*.8,M);
  }
}
function updateNests(dt){
  const o=tgt();
  for(const N of RUN.nests){N.pulse+=dt*(N.awake?5:2.2);N.hit=Math.max(0,(N.hit||0)-dt);
    const d=hyp(N.x-o.x,N.y-o.y);if(d>9*T*(N.mother?1.4:1))continue;
    N.t-=dt*(N.hp<N.max?2:1);
    if(N.t<=0&&N.kids<(N.mother?8:6)&&RUN.zs.length<150){N.t=N.mother?4:6;N.kids++;
      const tp=N.mother?pick(['brute','plated','stalker','rotten','hollow','runner']):weighted(zWeights(RUN.tier));
      const a=R(0,6.28),x=N.x+Math.cos(a)*(30*N.s),y=N.y+Math.sin(a)*(30*N.s);const z=spawnZ(tp,x,y,{st:'chase',src:N});part(x,y,'#b24ad1',8)}}
}
function updateFx(dt){
  const P=RUN.P,M=RUN.M;
  for(const p of RUN.projs.slice()){
    if(p.k==='spit'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t+=dt;if(Math.random()<.5)part(p.x,p.y,'#a9e04a',1,{v1:30,g:0});
      const o=tgt();if(hyp(o.x-p.x,o.y-p.y)<(RUN.inVan?24:14)){hurtP(p.dmg,[2,4],p.x,p.y);p.t=9}
      if(solidAt(M,Math.floor(p.x/T),Math.floor(p.y/T))||p.t>2.5){RUN.projs=RUN.projs.filter(x=>x!==p);part(p.x,p.y,'#a9e04a',5)}}
    else if(p.k==='molo'){p.t+=dt;const k=Math.min(1,p.t/p.dur);p.x=lerp(p.sx,p.tx,k);p.y=lerp(p.sy,p.ty,k);p.h=Math.sin(k*Math.PI)*60;
      if(k>=1){RUN.projs=RUN.projs.filter(x=>x!==p);RUN.fires.push({x:p.tx,y:p.ty,r:56,t:5,tick:0});noise(p.tx,p.ty,300,false);sfx('boom');part(p.tx,p.ty,'#ffb347',20,{k:'fire',g:-80,size:1.4})}}}
  for(const f of RUN.fires.slice()){f.t-=dt;f.tick-=dt;if(Math.random()<.7)part(f.x+R(-f.r,f.r)*.7,f.y+R(-f.r,f.r)*.7,pick(['#ffb347','#ff7a2f','#ffd36a']),1,{k:'fire',g:-90,v1:30});
    if(f.tick<=0){f.tick=.25;for(const z of RUN.zs.slice())if(hyp(z.x-f.x,z.y-f.y)<f.r+z.r*.5)hurtZ(z,z.type==='juggernaut'?24:12,{ap:1});for(const N of RUN.nests.slice())if(hyp(N.x-f.x,N.y-f.y)<f.r+18*N.s)hurtNest(N,32);
      if(!RUN.inVan&&hyp(P.x-f.x,P.y-f.y)<f.r)hurtP(6,null)}
    if(f.t<=0)RUN.fires=RUN.fires.filter(x=>x!==f)}
  for(const g of RUN.gas.slice()){g.t-=dt;if(Math.random()<.4)part(g.x+R(-g.r,g.r)*.6,g.y+R(-g.r,g.r)*.6,'#b6d957',1,{k:'smoke',g:-10,v1:20,size:2.2,life:1.6});
    if(!RUN.inVan&&hyp(P.x-g.x,P.y-g.y)<g.r){P.hp-=6*dt*(1-totalDR(RUN.who));P.bl=Math.min(100,P.bl+3*dt*(1-ARMOR[RUN.who.gear.armor].bl));if(P.hp<=0)die()}
    if(g.t<=0)RUN.gas=RUN.gas.filter(x=>x!==g)}
  for(const p of RUN.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.vx*=.96;if(p.k!=='fire'&&p.k!=='smoke')p.vy*=.96}
  RUN.parts=RUN.parts.filter(p=>p.t<p.max);
  for(const t of RUN.texts)t.life+=dt;RUN.texts=RUN.texts.filter(t=>t.life<.8);
  for(const t of RUN.tracers)t.t-=dt;RUN.tracers=RUN.tracers.filter(t=>t.t>0);
  for(const r of RUN.rings){r.t-=dt;r.r+=(r.max-r.r)*Math.min(1,dt*6)}RUN.rings=RUN.rings.filter(r=>r.t>0);
  RUN.shake=Math.max(0,RUN.shake-dt*20);RUN.flash=Math.max(0,RUN.flash-dt);RUN.muzzle=Math.max(0,(RUN.muzzle||0)-dt);
}

/* ---- context action ---- */
function gateAct(g){if(g.r!=='ashfield'&&!fullGame())return {t:REGIONS[g.r].n+': full game',ic:'star',f:()=>{RUN.paused='modal';paywall()}};return {t:'Enter '+REGIONS[g.r].n,ic:'map',f:()=>goArea(g.r)}}
function computeAct(){
  const P=RUN.P,o=tgt();let best=null,bd=1e9;const cand=(d,a)=>{if(d<bd){bd=d;best=a}};
  if(RUN.inVan){
    const M=RUN.M,c=RUN.car;
    for(const g of M.gates||[])if(hyp(c.x-g.x,c.y-g.y)<3.2*T)return gateAct(g);
    if(M.gate&&hyp(c.x-M.gate.x,c.y-M.gate.y)<3.5*T)return {t:'Leave '+REGIONS[RUN.region].n,ic:'map',f:()=>goArea('valley')};
    if(M.home&&hyp(c.x-M.home.x,c.y-M.home.y)<3*T)return {t:'Drive home',ic:'home',f:()=>endRun('home')};
    if(Math.abs(c.spd)<40)return {t:'Get out',ic:'move',f:()=>getOut()};
    return null;
  }
  if(RUN.searching)return {t:'Searching…',ic:'search',dis:1};
  for(const d of RUN.drops){const e=hyp(d.x-P.x,d.y-P.y);if(e<46&&itemSlot(d.it)&&bagUsed()>=RUN.cap&&!(d.it.k==='gear'&&isBetter(d.it.g))){cand(e-8,{t:'Swap for '+itemName(d.it),ic:itemIc(d.it),f:()=>openBagSel({src:'ground',d,it:d.it,swap:1})});continue}if(e<46)cand(e-8,{t:(d.it.k==='gear'&&isBetter(d.it.g)?'Equip ':'Pick up ')+itemName(d.it)+(d.it.k==='gear'&&isBetter(d.it.g)?' ▲':''),ic:itemIc(d.it),f:()=>{if(takeItem(d.it,[d.it]))RUN.drops=RUN.drops.filter(x=>x!==d)}})}
  for(const n of RUN.npcs||[]){const e=hyp(n.x-P.x,n.y-P.y);if(e<56)cand(e-10,{t:'Recruit '+n.s.first,ic:'crew',f:()=>recruit(n)})}
  for(const c of RUN.M.conts){const e=hyp(c.x-P.x,c.y-P.y)-(c.kind==='car'?16:0);if(e>48)continue;if(!c.searched)cand(e-(c.hunt?6:0),{t:c.hunt?huntVerb(c)+(c.hunt.fin&&keeperAlive(c)?' (guarded)':''):'Search '+CONT[c.kind].n,ic:c.hunt?'star':'search',f:()=>startSearch(c)});else if(c.items.length)cand(e+4,{t:'Take from '+CONT[c.kind].n,ic:'hand',f:()=>openBag(c)})}
  if(RUN.mode==='quick'){const x=RUN.M.exit;const e=hyp(x.x-P.x,x.y-P.y);if(e<60)cand(e-20,{t:x.van?'Drive home':'Walk home',ic:'home',f:()=>endRun('home')})}
  else{const c=RUN.car,M=RUN.M;if(c.hp>0&&!c.away){const e=hyp(c.x-P.x,c.y-P.y);if(e<62)cand(e-20,{t:'Get in',ic:'car',f:()=>getIn()})}
    for(const g of M.gates||[]){const e=hyp(g.x-P.x,g.y-P.y);if(e<80)cand(e-30,gateAct(g))}
    if(M.gate){const e=hyp(M.gate.x-P.x,M.gate.y-P.y);if(e<90)cand(e-30,{t:'Leave '+REGIONS[RUN.region].n,ic:'map',f:()=>goArea('valley')})}
    if(M.home){const e=hyp(M.home.x-P.x,M.home.y-P.y);if(e<70)cand(e-30,{t:'Walk home',ic:'home',f:()=>endRun('home')})}
    for(const L of M.lookouts||[]){const e=hyp(L.x-P.x,L.y-P.y);if(e<64)cand(e-12,scoutAct(L))}
    fieldActs(cand,P)}
  return best;
}
function getIn(){const c=RUN.car;RUN.inVan=true;let moved=0;for(const it of RUN.bag.slice()){if(RUN.trunk.length>=12)break;if(itemSlot(it)){RUN.trunk.push(it);RUN.bag.splice(RUN.bag.indexOf(it),1);moved++}}
  if(moved)msg(`Stashed ${plural(moved,'item')} in the trunk (${RUN.trunk.length}/12).`);sfx('door')}
function getOut(){const c=RUN.car;RUN.inVan=false;c.spd=0;
  for(const s of [1,-1]){const x=c.x+Math.cos(c.a+1.57*s)*36,y=c.y+Math.sin(c.a+1.57*s)*36;if(freeSpot(RUN.M,x,y,12)){RUN.P.x=x;RUN.P.y=y;break}}
  resolveCircle(RUN.P,12,RUN.M);sfx('door')}
function recruit(n){RUN.npcs=RUN.npcs.filter(x=>x!==n);RUN.recruits.push(n.s);if(n.req)RUN.reqDone.push(n.req);msg(`${n.s.first} will meet you at home.`,3);sfx('pick')}
function homeFromVan(){
  const cost=REGIONS[RUN.region].hf;
  if(!cost){endRun('home');return}
  RUN.paused='modal';
  modal({t:'Drive home?',h:`<p>The drive home from ${esc(REGIONS[RUN.region].n)} costs ${cost} fuel (you have ${S.res.fuel}).${S.res.fuel<cost?' <span class="bad-t">You are short, so the van will take damage.</span>':''}</p>`,
    btns:[{t:'Drive home',cls:'pri',fn:()=>{const pay=Math.min(cost,S.res.fuel);S.res.fuel-=pay;RUN.car.hp=Math.max(0,RUN.car.hp-20*(cost-pay));setTimeout(()=>endRun('home'),0)}},{t:'Keep exploring',cls:'ghost'}]});
}

/* ---- ending a run ---- */
function die(){if(RUN.ending)return;RUN.ending=true;RUN.P.hp=0;sfx('hurt');setTimeout(()=>endRun('dead'),900)}
function endRun(how){
  if(!RUN||RUN.done)return;RUN.done=true;stopLoop();
  const s=RUN.who,P=RUN.P,place=RUN.mode==='quick'?LOCS[RUN.loc].n:REGIONS[RUN.region].n;
  if(RUN.car)S.van.hp=Math.max(0,RUN.car.hp);
  S.stats.runs++;s.ran=true;s.fat=Math.round(P.fat||0);
  let h='';
  if(how==='dead'){kill(s,`was killed at ${place}`);h=`<p class="bad-t">${esc(fullName(s))} died at ${esc(place)}. Everything they carried is lost.</p>`;if(RUN.recruits.length)h+='<p>The people they found wait at the gate anyway.</p>';S.recruits.push(...RUN.recruits)}
  else{
    s.hp=Math.max(1,how==='abandon'?P.hp-10:P.hp);s.bl=P.bl;
    if(s.bl>=100){kill(s,'turned from the blight');h+=`<p class="bad-t">${esc(fullName(s))} came home and turned from the blight.</p>`}
    S.pk+=RUN.pk;S.molo+=RUN.molo;
    const got={},gear=[],hl=[];let hauled=0;
    if(how!=='abandon'){for(const it of RUN.bag.concat(RUN.trunk)){
      if(it.k==='res'){const before=S.res[it.r];addRes(it.r,it.n);got[it.r]=(got[it.r]||0)+(S.res[it.r]-before);hauled++}
      else if(it.k==='gear'){stashAdd(it.g);gear.push(GEAR(it.g).n);hauled++}
      else if(it.k==='note'){if(!S.journal.notes.includes(it.i))S.journal.notes.push(it.i)}
      else if(it.k==='story'){S.story[it.s]=1;log(`Brought home ${itemName(it)}.`)}
      else if(it.k==='hunt')hl.push(huntHome(it))}
      for(const id of RUN.reqDone){const q=S.reqs.find(x=>x.id===id);if(!q)continue;S.reqs=S.reqs.filter(x=>x!==q);if(q.t==='stranded')addInfl(15);addMorale(4)}
      if(RUN.pendInfl)addInfl(RUN.pendInfl)}
    const infl=addInfl(RUN.kills+hauled*3);
    const xp=(how==='abandon'?0:4)+Math.round(RUN.kills*.5)+Math.round(RUN.searches*.5)+RUN.nestXP+RUN.bossXP;
    if(alive().includes(s))giveXP(s,xp);
    for(const r of RUN.recruits){if(alive().length<beds()){S.surv.push(r);addInfl(5);log(`${fullName(r)} joined the community.`)}else S.recruits.push(r)}
    h+=how==='abandon'?'<p>You dropped everything and ran. −10 health.</p>':'';
    h+=`<div class="chips">${Object.keys(got).map(r=>`<span class="chip" style="--c:${RES_C[r]}">${ic(r)}+${got[r]} ${RES_S[r]}</span>`).join('')}</div>`;
    if(gear.length)h+=`<p><b>Gear to the stash:</b> ${esc(gear.join(', '))}</p>`;
    h+=hl.join('');
    h+=`<ul><li>${plural(RUN.kills,'kill')}, ${plural(RUN.searches,'search','searches')}</li><li>+${xp} XP for ${esc(s.first)}${lvl(s)>RUN.lvl0?` · <b>level ${lvl(s)}!</b> Spend the new stat point on the Crew tab.`:''}</li><li>+${infl} influence</li>${RUN.recruits.length?`<li>${RUN.recruits.map(r=>esc(r.first)).join(', ')} ${RUN.recruits.length>1?'are':'is'} coming to the base</li>`:''}</ul>`;
    log(`${s.first} came home from ${place} with ${plural(hauled,'item')} and ${plural(RUN.kills,'kill')}.`);
  }
  const t=how==='dead'?'Lost on the run':how==='abandon'?'Run abandoned':'Home safe';
  RUN=null;$('#modal').hidden=true;show('base');UI.tab='home';render();
  modal({t,h});afterChanges();save();
}
