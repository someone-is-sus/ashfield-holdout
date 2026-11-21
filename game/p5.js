
/* ================= runs: maps ================= */
const T=32;
var RUN=null;
const BCOL=['#f4a7a0','#9fd0f0','#f7d58a','#b9e3a0','#d4b5ef','#f6c1d9','#a7e1d6','#f3c08a'];
const ROOFC=['#c8553d','#3f7cac','#d9963a','#5f9e4c','#8a63c9','#c25b85','#3a9a8a','#b5652a'];
function newMap(w,h,fill=0){return {w,h,t:new Uint8Array(w*h).fill(fill),b:new Int16Array(w*h).fill(-1),bld:[],solids:[],conts:[],deco:[],labels:[],lights:[],sg:null}}
const tget=(M,x,y)=>x<0||y<0||x>=M.w||y>=M.h?3:M.t[y*M.w+x];
const tset=(M,x,y,v)=>{if(x>=0&&y>=0&&x<M.w&&y<M.h)M.t[y*M.w+x]=v};
const isSolidT=v=>v===3||v===4||v===5;
const solidAt=(M,tx,ty)=>isSolidT(tget(M,tx,ty));
function rectFill(M,x,y,w,h,v){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)tset(M,i,j,v)}
function addSolid(M,x,y,r,o={}){const s={x,y,r,...o};M.solids.push(s);return s}
function freeSpot(M,x,y,r){if(solidAt(M,Math.floor(x/T),Math.floor(y/T)))return false;for(const s of M.solids)if(hyp(s.x-x,s.y-y)<s.r+r)return false;return true}

/* a building: walls, floor, doors, containers along the walls */
function addBuilding(M,x,y,w,h,o={}){
  const id=M.bld.length,ci=RI(0,BCOL.length-1);
  const B={id,x,y,w,h,col:o.col||BCOL[ci],roof:o.roof||ROOFC[ci],label:o.label||'',loc:o.loc||null,doors:[],big:o.big};
  M.bld.push(B);
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const edge=i===x||j===y||i===x+w-1||j===y+h-1;tset(M,i,j,edge?3:2);if(i>=0&&j>=0&&i<M.w&&j<M.h)M.b[j*M.w+i]=id}
  const sides=o.doors||['s'];
  for(const sd of sides){let dx,dy;
    if(sd==='s'){dx=x+Math.floor(w/2)-1;dy=y+h-1;tset(M,dx,dy,2);tset(M,dx+1,dy,2);B.doors.push([dx+1,dy+1])}
    if(sd==='n'){dx=x+Math.floor(w/2)-1;dy=y;tset(M,dx,dy,2);tset(M,dx+1,dy,2);B.doors.push([dx+1,dy])}
    if(sd==='w'){dx=x;dy=y+Math.floor(h/2)-1;tset(M,dx,dy,2);tset(M,dx,dy+1,2);B.doors.push([dx,dy+1])}
    if(sd==='e'){dx=x+w-1;dy=y+Math.floor(h/2)-1;tset(M,dx,dy,2);tset(M,dx,dy+1,2);B.doors.push([dx+1,dy+1])}}
  planRooms(M,B);placeConts(M,B,o.conts||[],o.loc);furnish(M,B);
  return B;
}
function addCont(M,x,y,kind,loc,o={}){const c={x,y,kind,loc,searched:false,items:null,prog:0,bid:o.bid??-1,face:o.face||0,story:o.story||null,a:o.a||0,col:o.col};M.conts.push(c);addSolid(M,x,y,kind==='car'?24:13,{cont:c});return c}
function addCar(M,x,y,a,loc,searchable=true){
  const col=pick(['#e05a47','#4f8fd6','#f0c043','#6fbf6a','#d8d2c4','#8a6fd1','#3d4b5c']);
  if(searchable)return addCont(M,x,y,'car',loc,{a,col});
  const s=addSolid(M,x,y,24,{k:'car',a,col,wreck:1});return s;
}
function buildSolidGrid(M){
  const cs=4*T,gw=Math.ceil(M.w*T/cs)+1,gh=Math.ceil(M.h*T/cs)+1,g=Array.from({length:gw*gh},()=>[]);
  for(const s of M.solids){const x0=Math.floor((s.x-s.r)/cs),x1=Math.floor((s.x+s.r)/cs),y0=Math.floor((s.y-s.r)/cs),y1=Math.floor((s.y+s.r)/cs);
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(i>=0&&j>=0&&i<gw&&j<gh)g[j*gw+i].push(s)}
  M.sg={cs,gw,gh,g};
}
function solidsNear(M,x,y){const G=M.sg;if(!G)return M.solids;const i=Math.floor(x/G.cs),j=Math.floor(y/G.cs);return i>=0&&j>=0&&i<G.gw&&j<G.gh?G.g[j*G.gw+i]:[]}

/* ---- quick run: an 84×60 block with a main street and a side street ---- */
function genQuick(k,byVan){
  const W=84,H=60,L=LOCS[k],M=newMap(W,H,0);
  const ry=28,sx=RI(34,48);
  for(let n=0;n<80;n++)rectFill(M,RI(0,W-2),RI(0,H-2),RI(1,3),RI(1,2),6);
  for(let n=0;n<RI(1,3);n++){const x=RI(4,W-8),y=pick([RI(2,ry-6),RI(ry+8,H-6)]);rectFill(M,x,y,RI(2,4),RI(2,3),5)}
  rectFill(M,0,ry,W,4,1);rectFill(M,sx,1,3,H-2,1);
  for(let i=0;i<W;i++){tset(M,i,0,4);tset(M,i,H-1,4)}for(let j=0;j<H;j++){if(j<ry||j>ry+3){tset(M,0,j,4);tset(M,W-1,j,4)}}
  const placed=[],inside=L.in;let tries=0;const nB=RI(10,14);
  const fits=(x,y,w,h)=>x>=2&&y>=2&&x+w<=W-2&&y+h<=H-2&&!(y<ry+6&&y+h>ry-2)&&!(x<sx+5&&x+w>sx-2)&&!placed.some(b=>x<b.x+b.w+2&&x+w+2>b.x&&y<b.y+b.h+2&&y+h+2>b.y);
  while(placed.length<nB&&tries++<600){
    const main=placed.length===0,w=main?RI(15,19):RI(8,14),h=main?RI(10,12):RI(7,10),north=Math.random()<.5;
    const x=RI(4,W-w-3),y=north?RI(2,ry-h-3):RI(ry+6,H-h-3);
    if(!fits(x,y,w,h))continue;
    const nC=main?RI(5,7):RI(2,4),conts=Array.from({length:nC},()=>pick(inside));
    placed.push(addBuilding(M,x,y,w,h,{doors:[north?'s':'n',Math.random()<.4?(Math.random()<.5?'w':'e'):null].filter(Boolean),conts,loc:k,label:main?L.n:'',big:main?1:0}));
  }
  for(const B of placed)for(const [dx,dy] of B.doors){if(dy===B.y||dy===B.y+B.h){const s=dy<ry?dy:ry+4,e=dy<ry?ry:dy;for(let j=s;j<e;j++){for(const xx of [dx-1,dx]){const v=tget(M,xx,j);if(v===0||v===6)tset(M,xx,j,1)}}}}
  for(let n=0;n<RI(5,8);n++){const x=RI(10,W-6)*T,y=(ry+RI(1,3))*T;if(freeSpot(M,x,y,30))addCar(M,x,y,R(-.4,.4)+(Math.random()<.5?0:Math.PI),k,Math.random()<.7)}
  for(let n=0;n<RI(1,3);n++){const x=(sx+R(.8,2.2))*T,y=RI(4,H-4)*T;if(Math.abs(y/T-ry-2)>4&&freeSpot(M,x,y,30))addCar(M,x,y,Math.PI/2+R(-.3,.3),k,Math.random()<.7)}
  for(let n=0;n<RI(3,6);n++){const x=RI(4,W-6)*T+16,y=pick([ry-1,ry+4])*T+16;if(freeSpot(M,x,y,22)&&tget(M,Math.floor(x/T),Math.floor(y/T))!==3)addCont(M,x,y,'dumpster',k)}
  for(let n=0;n<RI(3,5);n++){const x=RI(4,W-6)*T+16,y=pick([ry-1,ry+4])*T+16;if(freeSpot(M,x,y,16)&&M.b[Math.floor(y/T)*M.w+Math.floor(x/T)]<0){addSolid(M,x,y,11,{k:'barrel'});M.lights.push({x,y,r:150,fire:1})}}
  scatterNature(M,90,'oak');
  const start={x:2.4*T,y:(ry+2)*T};
  M.exit={x:start.x,y:start.y,van:byVan,a:0};
  buildSolidGrid(M);
  return {M,start,placed};
}
function scatterNature(M,n,kind){
  for(let i=0;i<n;i++){const tx=RI(1,M.w-2),ty=RI(1,M.h-2),v=tget(M,tx,ty);if(v!==0&&v!==6)continue;if(M.b[ty*M.w+tx]>=0)continue;
    const x=(tx+R(.2,.8))*T,y=(ty+R(.2,.8))*T;
    if(Math.random()<.55){if(freeSpot(M,x,y,26))addSolid(M,x,y,13,{k:'tree',kind,s:R(.85,1.25)})}else M.deco.push({k:'bush',x,y,s:R(.7,1.2)})}
  for(let i=0;i<n*3;i++){const tx=RI(0,M.w-1),ty=RI(0,M.h-1);if(tget(M,tx,ty)===0)M.deco.push({k:'flower',x:(tx+Math.random())*T,y:(ty+Math.random())*T,c:pick(['#fff3a8','#ffb1c9','#ffffff','#b8d8ff'])})}
}

/* ---- open world: towns ---- */
function genTown(r){
  const RG=REGIONS[r],W=RG.w,H=RG.h,M=newMap(W,H,0);
  const vx=[],hy=[];for(let x=6;x<W-3;x+=22)vx.push(x);for(let y=6;y<H-3;y+=17)hy.push(y);
  const mainY=hy.reduce((a,b)=>Math.abs(b-H/2)<Math.abs(a-H/2)?b:a);
  // farmland and dirt patches
  for(let n=0;n<W*H/90;n++)rectFill(M,RI(0,W-3),RI(0,H-3),RI(2,5),RI(1,3),6);
  // river
  const riverY=r==='ashfield'?Math.floor(H*.86):Math.floor(H*.5)+8;
  for(let x=0;x<W;x++){const y=Math.round(riverY+Math.sin(x/9)*2.2);for(let d=0;d<3;d++)tset(M,x,y+d,5)}
  for(const x of vx)rectFill(M,x,0,3,H,1);
  for(const y of hy)rectFill(M,y===mainY?0:vx[0],y,y===mainY?W:vx[vx.length-1]-vx[0]+3,3,1);
  // edge: fence everywhere except the main road
  for(let i=0;i<W;i++){tset(M,i,0,4);tset(M,i,H-1,4)}
  for(let j=0;j<H;j++){if(j<mainY||j>mainY+2){tset(M,0,j,4);tset(M,W-1,j,4)}}
  for(const x of vx){tset(M,x,0,4);tset(M,x+1,0,4);tset(M,x+2,0,4);tset(M,x,H-1,4);tset(M,x+1,H-1,4);tset(M,x+2,H-1,4)}
  // blocks
  const xs=[0,...vx.map(x=>x+3)],xe=[...vx,W],ys=[0,...hy.map(y=>y+3)],ye=[...hy,H];
  const blocks=[];for(let i=0;i<xs.length;i++)for(let j=0;j<ys.length;j++){const x0=xs[i]+1,x1=xe[i]-1,y0=ys[j]+1,y1=ye[j]-1;if(x1-x0>=8&&y1-y0>=7)blocks.push({x0,y0,x1,y1,cx:(x0+x1)/2,cy:(y0+y1)/2,used:false})}
  const locs=regionLocs(r);const placedLoc={};
  for(const k of locs){const L=LOCS[k],px=L.x/100*W,py=L.y/80*H;
    let best=null,bd=1e9;for(const b of blocks){if(b.used)continue;const d=hyp(b.cx-px,b.cy-py);if(d<bd){bd=d;best=b}}if(!best)continue;best.used=true;
    const bw=Math.min(best.x1-best.x0-1,RI(15,19)),bh=Math.min(best.y1-best.y0-1,RI(10,13));
    const bx=Math.floor(best.cx-bw/2),by=Math.floor(best.cy-bh/2);
    if(riverCross(M,bx,by,bw,bh))continue;
    const conts=[];const n=L.dg+3;for(let i=0;i<n;i++)conts.push(L.in[i%L.in.length]);
    placedLoc[k]=addBuilding(M,bx,by,bw,bh,{doors:['s','n'],conts,loc:k,label:L.n,big:1});
    if(k==='gas'||k==='gasgo'||k==='truckstop'){for(let i=0;i<2;i++){const x=(bx+2+i*5)*T,y=(by+bh+1.5)*T;if(freeSpot(M,x,y,26))addCar(M,x,y,0,k)}}
  }
  // filler houses, parks
  for(const b of blocks){if(b.used)continue;const bw=b.x1-b.x0,bh=b.y1-b.y0;
    if(Math.random()<.25){continue}
    const n=bw>=16?2:1;
    for(let i=0;i<n;i++){const w=RI(6,Math.min(9,Math.floor(bw/n)-1)),h=RI(5,Math.min(8,bh-1));const x=b.x0+i*Math.floor(bw/n)+RI(0,Math.max(0,Math.floor(bw/n)-w-1)),y=b.y0+RI(0,Math.max(0,bh-h-1));
      if(riverCross(M,x,y,w,h))continue;
      addBuilding(M,x,y,w,h,{doors:[Math.random()<.5?'s':'n'],conts:Array.from({length:RI(1,3)},()=>pick(['fridge','cabinet','desk','shelf','toolbox','crate'])),loc:pick(locs)})}}
  // cars on roads
  for(let n=0;n<W*H/220;n++){const onV=Math.random()<.5;let x,y,a;if(onV){x=(pick(vx)+R(.6,2.4))*T;y=RI(3,H-3)*T;a=Math.PI/2+(Math.random()<.5?0:Math.PI)+R(-.3,.3)}else{x=RI(3,W-3)*T;y=(pick(hy)+R(.6,2.4))*T;a=(Math.random()<.5?0:Math.PI)+R(-.3,.3)}
    if(tget(M,Math.floor(x/T),Math.floor(y/T))===1&&freeSpot(M,x,y,44))addCar(M,x,y,a,pick(locs),Math.random()<.5)}
  for(let n=0;n<W*H/400;n++){const x=RI(2,W-2)*T+16,y=RI(2,H-2)*T+16;const tx=Math.floor(x/T),ty=Math.floor(y/T);if(tget(M,tx,ty)===0&&M.b[ty*W+tx]<0&&freeSpot(M,x,y,30)){if(Math.random()<.5)addCont(M,x,y,'dumpster',pick(locs));else{addSolid(M,x,y,11,{k:'barrel'});M.lights.push({x,y,r:150,fire:1})}}}
  scatterNature(M,Math.floor(W*H/22),r==='cedar'?'pine':'oak');
  const home={x:2*T,y:(mainY+1.5)*T};
  M.home=home;M.exits={w:RG.prev?{x:.5*T,y:(mainY+1.5)*T}:null,e:RG.next?{x:(W-.5)*T,y:(mainY+1.5)*T}:null};M.mainY=mainY;
  buildSolidGrid(M);
  return {M,placedLoc,blocks};
}
function riverCross(M,x,y,w,h){for(let j=y-1;j<=y+h;j++)for(let i=x-1;i<=x+w;i++){const v=tget(M,i,j);if(v===5||v===1||v===3)return true}return false}

/* ---- open world: highways ---- */
function genHwy(r){
  const RG=REGIONS[r],W=RG.w,H=RG.h,M=newMap(W,H,0);const ry=13;
  for(let n=0;n<W*H/50;n++)rectFill(M,RI(0,W-4),RI(0,H-3),RI(3,7),RI(1,3),6);
  rectFill(M,0,ry,W,5,1);
  for(let i=0;i<W;i++){tset(M,i,0,4);tset(M,i,H-1,4)}
  for(let j=0;j<H;j++)if(j<ry||j>ry+4){tset(M,0,j,4);tset(M,W-1,j,4)}
  // wreck roadblocks across the lanes, each leaving a gap
  for(const bx of [30,66,102,138]){const gapTop=Math.random()<.5;
    for(let j=0;j<5;j++){const lane=ry+j;if(gapTop?j<2:j>2)continue;addCar(M,(bx+R(-.3,.3))*T,(lane+.5)*T,Math.PI/2+R(-.5,.5),null,Math.random()<.4)}
    // shoulder escape through the grass beside the gap
  }
  const locK=regionLocs(r)[0],placedLoc={};
  const lx=88,lw=16,lh=9;
  placedLoc[locK]=addBuilding(M,lx,ry-lh-1,lw,lh,{doors:['s'],conts:LOCS[locK].in.concat(LOCS[locK].in).slice(0,5),loc:locK,label:LOCS[locK].n,big:1});
  for(let j=ry-1;j<ry;j++)rectFill(M,lx+6,j,4,1,1);
  // farmhouses
  for(const fx of [16,48,122,160]){const top=Math.random()<.5;const w=RI(7,9),h=RI(6,7);const y=top?RI(2,ry-h-1):RI(ry+6,H-h-2);addBuilding(M,fx,y,w,h,{doors:[top?'s':'n'],conts:['fridge','cabinet','crate'].slice(0,RI(2,3)),loc:locK})}
  for(let n=0;n<10;n++){const x=RI(6,W-6)*T,y=(ry+R(.6,4.4))*T;if(freeSpot(M,x,y,40))addCar(M,x,y,R(-.3,.3)+(Math.random()<.5?0:Math.PI),locK,Math.random()<.6)}
  // blue diesel barrels at the truck stop, if Duke said so
  scatterNature(M,Math.floor(W*H/(RG.trees==='pine'?10:18)),RG.trees==='pine'?'pine':'autumn');
  M.home={x:2*T,y:(ry+2.5)*T};M.mainY=ry+1;
  M.exits={w:{x:.5*T,y:(ry+2.5)*T},e:{x:(W-.5)*T,y:(ry+2.5)*T}};
  buildSolidGrid(M);
  return {M,placedLoc,blocks:[]};
}

/* ---- infected ---- */
function zWeights(tier){
  return {hollow:10,runner:2+tier,brute:1+tier*.6,howler:1,swell:1.2,creeper:1.2,plated:tier>=1?1+tier*.4:0,stalker:tier>=1?.8+.3*tier:0,spitter:tier>=2?1+.3*tier:0,juggernaut:tier>=2?.3+.2*tier:0,rotten:tier>=3?1.5:0};
}
function makeZ(type,x,y,tier,o={}){
  const Z=ZT[type],elite=o.elite??(tier>=2&&type!=='plague'&&Math.random()<.06+.03*tier);
  const L=RUN&&RUN.who?lvl(RUN.who):1;
  const hp=Z.hp*(1+.15*tier)*zLvlMul(L,.12)*(elite?1.8:1)*(o.hpMul||1);
  return {type,x,y,vx:0,vy:0,hp,max:hp,r:Z.r*(o.boss?1.15:1),spd:Z.spd*R(.9,1.1),dmg:Z.dmg*(1+.1*tier)*zLvlMul(L,.05)*(elite?1.3:1),elite,boss:!!o.boss,
    st:o.st||'idle',tx:x,ty:y,wt:R(0,3),atk:0,ht:0,stun:0,face:R(0,6.28),cd:R(1,3),lose:0,spec:0,dash:0,src:o.src||null,id:uid(),sleep:type==='creeper'&&Math.random()<.6,bob:R(0,6)};
}
function spawnZ(type,x,y,o){if(!RUN)return null;const z=makeZ(type,x,y,RUN.tier,o);RUN.zs.push(z);return z}
function randomOpen(M,avoid,minD,inside){
  for(let i=0;i<300;i++){const tx=RI(1,M.w-2),ty=RI(1,M.h-2);const v=tget(M,tx,ty);if(isSolidT(v))continue;
    const inB=M.b[ty*M.w+tx]>=0;if(inside===true&&!inB)continue;if(inside===false&&inB)continue;
    const x=(tx+.5)*T,y=(ty+.5)*T;if(avoid&&hyp(x-avoid.x,y-avoid.y)<minD)continue;if(!freeSpot(M,x,y,14))continue;return {x,y}}
  return null;
}
function populate(M,count,tier,start,opts={}){
  const w=zWeights(tier);
  for(let i=0;i<count;i++){const p=randomOpen(M,start,9*T,Math.random()<.35);if(!p)continue;spawnZ(weighted(w),p.x,p.y)}
}
function placeNest(M,B,loc,o={}){
  if(!B)return null;let p=null;
  for(let t=0;t<80&&!p;t++){const i=RI(B.x+2,B.x+B.w-3),j=RI(B.y+2,B.y+B.h-3);if(tget(M,i,j)===2&&!(B.gap&&B.gap.has(j*M.w+i))&&!(B.hard&&B.hard.has(j*M.w+i))){const x=(i+.5)*T,y=(j+.5)*T;if(freeSpot(M,x,y,o.mother?40:24))p={x,y}}}
  const rad=o.mother?40:24;
  for(let t=0;t<80&&!p;t++){const i=RI(B.x+2,B.x+B.w-3),j=RI(B.y+2,B.y+B.h-3);if(tget(M,i,j)!==2||(B.gap&&B.gap.has(j*M.w+i))||(B.hard&&B.hard.has(j*M.w+i)))continue;const x=(i+.5)*T,y=(j+.5)*T;if(M.solids.some(s=>!s.furn&&hyp(s.x-x,s.y-y)<s.r+rad))continue;p={x,y};clearForNest(M,x,y,rad)}
  if(!p)return null;
  const hp=o.mother?1400:320;
  const N={x:p.x,y:p.y,hp,max:hp,loc,awake:false,t:R(2,5),kids:0,mother:o.mother||null,s:o.mother?1.8:1,pulse:R(0,6)};
  N.sol=addSolid(M,p.x,p.y,18*N.s,{nest:N});RUN.nests.push(N);return N;
}
