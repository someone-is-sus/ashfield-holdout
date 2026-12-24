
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
  const B={id,x,y,w,h,col:o.col||BCOL[ci],roof:o.roof||ROOFC[ci],label:o.label||'',loc:o.loc||null,doors:[],big:o.big,theme:o.theme||null,sign:o.sign||null,fl:o.fl||1};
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

/* ---- open world: towns ----
   A town is a grid of city blocks inside a ring of countryside; the main avenue runs in from the valley gate on the west edge.
   Every block gets one use: downtown (two rows of shops and tall buildings back to back with an alley between), residential
   (houses with back-yard fences, now and then an apartment block), industrial (a fenced yard with a warehouse, shipping containers
   and tanks), a park, or a story location with its parking lot. Tall buildings and containers are solid shells (M.shells): they make
   the skyline but can't be entered. M.zones names the district under each block, for the banner shown when you walk into it. */
const CITY={
  ashfield:{ind:[66,0,100,34],c:[.5,.5],names:{down:'Main Street',res:['Millbrook','Orchard Hill'],ind:'Rail District',park:'Town Green',out:'Ashfield outskirts'}},
  bramwell:{ind:[62,44,100,80],c:[.45,.38],names:{down:'Downtown Bramwell',res:['Elm Street','Northside'],ind:'Freight Yards',park:'Riverside',out:'Bramwell outskirts'}},
  cedar:{ind:[0,0,36,40],c:[.55,.55],names:{down:'Old Town',res:['Hillside','Creekside'],ind:'Mill Row',park:'Falls Park',out:'Cedar Falls outskirts'}},
};
// shop name, containers, room theme (default Shop)
const SHOPS=[['Diner',['fridge','shelf'],'Diner'],['Bakery',['fridge','shelf']],['Laundromat',['cabinet','shelf']],['Barber',['cabinet','shelf']],['Bookstore',['shelf','desk']],
  ['Bar',['fridge','shelf'],'Diner'],['Pawn shop',['locker','shelf','desk']],['Florist',['shelf','cabinet']],['Dentist',['medcab','desk'],'Office'],['Bank',['desk','locker'],'Office'],
  ['Post office',['desk','crate'],'Office'],['Thrift store',['shelf','crate']],['Video rental',['shelf','desk']],['Pizza',['fridge','shelf'],'Diner'],['Cafe',['fridge','shelf'],'Diner'],
  ['Gym',['locker','shelf']],['Pet store',['shelf','crate']],['Toy store',['shelf','crate']],['Liquor store',['shelf','fridge']],['Insurance',['desk','cabinet'],'Office'],
  ['Shoe repair',['toolbox','shelf']],['Bike shop',['toolbox','shelf']],['Grocer',['fridge','shelf','crate']],['Arcade',['cabinet','shelf']],['Hardware',['toolbox','shelf']],['Drugstore',['medcab','shelf']]];
const SHELLC=[['#c0705a','#8a4a38'],['#d2c3aa','#a0907a'],['#9fb2c6','#6a7e92'],['#e0c987','#ad9660'],['#b3c1a4','#7f8d70'],['#d8a688','#a2735a'],['#c9a9c9','#937393']];
const BOXC=['#d9593f','#3f7cac','#5f9e4c','#e8a03a','#8a63c9','#3a9a8a'];
function addShell(M,x,y,w,h,fl,o={}){const [col,dk]=o.col||pick(SHELLC);const s={id:M.shells.length,x,y,w,h,fl,col,dk,kind:o.kind||'tower',shop:o.shop||0};rectFill(M,x,y,w,h,3);M.shells.push(s);return s}
function areaFree(M,x,y,w,h,ok=[0,6,7,8]){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(i<1||j<1||i>=M.w-1||j>=M.h-1)return false;if(!ok.includes(tget(M,i,j))||M.b[j*M.w+i]>=0)return false}return true}
function genTown(r){
  // the same town every run for this save: swap in a seeded random while the town is laid out
  if(!S.mapSeed)S.mapSeed=1+Math.floor(Math.random()*1e9);
  let q=(S.mapSeed^(r.charCodeAt(0)*7919+r.length*104729))>>>0;const mr=Math.random;
  Math.random=()=>{q=(q+0x6D2B79F5)>>>0;let t=q;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  try{return genTown0(r)}finally{Math.random=mr}
}
function genTown0(r){
  const RG=REGIONS[r],CT=CITY[r],N=CT.names,W=RG.w,H=RG.h,M=newMap(W,H,0);M.shells=[];M.zones=[];M.zoneDef=N.out;M.town=1;
  const BW=18,BH=15,SX=BW+3,SY=BH+3,nc=Math.floor((W-27)/SX),nr=Math.floor((H-19)/SY);
  const gx0=W-(nc*SX+3)-9,gy0=Math.floor((H-(nr*SY+3))/2),gx1=gx0+nc*SX+3,gy1=gy0+nr*SY+3;
  const vx=[],hy=[];for(let i=0;i<=nc;i++)vx.push(gx0+i*SX);for(let j=0;j<=nr;j++)hy.push(gy0+j*SY);
  const mainY=hy.reduce((a,b)=>Math.abs(b-H/2)<Math.abs(a-H/2)?b:a);
  const inGrid=(x,y)=>x>gx0-3&&x<gx1+2&&y>gy0-3&&y<gy1+2;
  const gp=(u,v)=>[gx0+u/100*(gx1-gx0),gy0+v/80*(gy1-gy0)];
  // countryside: fields and dirt outside the grid
  for(let n=0;n<W*H/80;n++){const x=RI(0,W-3),y=RI(0,H-3);if(inGrid(x,y))continue;rectFill(M,x,y,RI(2,6),RI(1,3),6)}
  // river: south of Ashfield, north of Cedar Falls, through the middle of Bramwell
  const riverY=r==='ashfield'?gy1+Math.floor((H-gy1)/2)-1:r==='cedar'?Math.max(3,Math.floor(gy0/2)-1):hy[Math.floor(nr/2)]+3+Math.floor(BH/2)-1;
  for(let x=0;x<W;x++){const y=Math.round(riverY+Math.sin(x/9)*2.2);for(let d=0;d<3;d++)tset(M,x,y+d,5)}
  // streets
  for(const x of vx)rectFill(M,x,gy0,3,gy1-gy0,1);
  for(const y of hy)rectFill(M,y===mainY?0:gx0,y,y===mainY?W:gx1-gx0,3,1);
  // edge: fence everywhere except the main road
  for(let i=0;i<W;i++){tset(M,i,0,4);tset(M,i,H-1,4)}
  for(let j=0;j<H;j++){if(j<mainY||j>mainY+2){tset(M,0,j,4);tset(M,W-1,j,4)}}
  // blocks and what each one is for
  const blocks=[];
  for(let i=0;i<nc;i++)for(let j=0;j<nr;j++){const x0=vx[i]+3,y0=hy[j]+3,b={i,j,x0,y0,cx:x0+BW/2,cy:y0+BH/2,kind:null,base:null};
    let wet=false;for(let y=y0;y<y0+BH&&!wet;y++)for(let x=x0;x<x0+BW;x++)if(tget(M,x,y)===5){wet=true;break}
    if(wet)b.kind=b.base='river';blocks.push(b)}
  const [ia,ib]=gp(CT.ind[0],CT.ind[1]),[ic2,id2]=gp(CT.ind[2],CT.ind[3]),[ccx,ccy]=[CT.c[0]*W,CT.c[1]*H];
  for(const b of blocks)if(!b.base&&b.cx>=ia&&b.cx<=ic2&&b.cy>=ib&&b.cy<=id2)b.base='ind';
  const dry=blocks.filter(b=>!b.base).sort((a,b)=>hyp(a.cx-ccx,a.cy-ccy)-hyp(b.cx-ccx,b.cy-ccy));
  const nDown=Math.max(3,Math.round(blocks.length*.24));dry.forEach((b,n)=>b.base=n<nDown?'down':'res');
  const midX=(gx0+gx1)/2;
  for(const b of blocks){const n=b.base==='down'?N.down:b.base==='ind'?N.ind:b.base==='river'?N.park:N.res[b.cx<midX?0:1];b.zone=n;
    M.zones.push({x0:b.x0-1.5,y0:b.y0-1.5,x1:b.x0+BW+1.5,y1:b.y0+BH+1.5,n})}
  // sidewalks round every dry block
  for(const b of blocks){if(b.kind==='river')continue;for(let x=b.x0;x<b.x0+BW;x++){tset(M,x,b.y0,7);tset(M,x,b.y0+BH-1,7)}for(let y=b.y0;y<b.y0+BH;y++){tset(M,b.x0,y,7);tset(M,b.x0+BW-1,y,7)}}
  // story locations: a big building and its parking lot
  const locs=regionLocs(r),placedLoc={};
  for(const k of locs){const L=LOCS[k],[px,py]=gp(L.x,L.y);let best=null,bd=1e9;for(const b of blocks){if(b.kind)continue;const d=hyp(b.cx-px,b.cy-py);if(d<bd){bd=d;best=b}}if(!best)continue;
    best.kind='loc';best.loc=k;const bw=RI(14,16),bh=RI(9,10),bx=best.x0+1+Math.floor((BW-2-bw)/2),top=hash(best.i,best.j)<.5,by=top?best.y0+1:best.y0+BH-1-bh;
    const py0=top?by+bh:best.y0+1,ph=BH-2-bh;rectFill(M,best.x0+1,py0,BW-2,ph,8);
    const conts=[];const n=L.dg+3;for(let i=0;i<n;i++)conts.push(L.in[i%L.in.length]);
    placedLoc[k]=addBuilding(M,bx,by,bw,bh,{doors:['s','n'],conts,loc:k,label:L.n,big:1});
    for(let i=0;i<4;i++){const x=(best.x0+2.5+i*4)*T,y=(py0+ph/2)*T;if(Math.random()<.6&&freeSpot(M,x,y,26))addCar(M,x,y,Math.PI/2+(Math.random()<.5?0:Math.PI),k,Math.random()<.5)}}
  const lp=Object.entries(placedLoc).map(([k,B])=>[k,B.x+B.w/2,B.y+B.h/2]);
  const nearLoc=(x,y)=>{let bk=locs[0],bd=1e9;for(const [k,a,b] of lp){const d=hyp(a-x,b-y);if(d<bd){bd=d;bk=k}}return bk};
  // one park next to downtown
  const park=blocks.filter(b=>!b.kind&&b.base==='res').sort((a,b)=>hyp(a.cx-ccx,a.cy-ccy)-hyp(b.cx-ccx,b.cy-ccy))[0];if(park){park.kind='park';park.zone=N.park;M.zones.find(z=>z.x0===park.x0-1.5&&z.y0===park.y0-1.5).n=N.park}
  for(const b of blocks)if(!b.kind)b.kind=b.base;
  const X0=b=>b.x0+1,Y0=b=>b.y0+1,IW=BW-2,IH=BH-2;// inner area 16×13
  const shop=(x,y,w,h,north,loc)=>{const S0=pick(SHOPS),ci=RI(0,ROOFC.length-1);return addBuilding(M,x,y,w,h,{doors:[north?'n':'s'],conts:shuffle(S0[1].slice()).slice(0,RI(1,S0[1].length)),loc,big:1,theme:S0[2]||'Shop',sign:S0[0],col:pick(['#f4e3c3','#e8d2b0','#f0d6c8','#dfe6ea','#efe2b8',BCOL[ci]]),roof:ROOFC[ci]})};
  for(const b of blocks){const loc=nearLoc(b.cx,b.cy);
    if(b.kind==='down'){
      // a tower can take both rows; the rest is shops and shorter blocks
      const taken=[];if(Math.random()<.55){const w=RI(8,9),x=X0(b)+(Math.random()<.5?0:IW-w),apt=Math.random()<.45,S0=apt?null:pick([['Offices'],['Bank'],['Hotel'],['Newspaper'],['Law offices'],['Telephone co.']]);
        addBuilding(M,x,Y0(b),w,IH,{doors:['n','s'],conts:apt?['fridge','cabinet','desk','medcab']:['desk','cabinet','locker','desk'],loc,big:1,theme:apt?'Apartments':'Office',sign:apt?'Apartments':S0[0],fl:RI(3,5),col:pick(SHELLC)[0],roof:pick(ROOFC)});taken.push([x,x+w])}
      rectFill(M,X0(b),Y0(b)+6,IW,1,8);
      const segs=[];let a=X0(b);for(const [s,e] of taken.sort((p,q)=>p[0]-q[0])){if(s>a)segs.push([a,s]);a=e}if(a<X0(b)+IW)segs.push([a,X0(b)+IW]);
      for(const north of [true,false]){const y=north?Y0(b):Y0(b)+7;
        for(const [s,e] of segs){let x=s;while(e-x>=5){let w=Math.min(e-x,RI(5,8));if(e-x-w>0&&e-x-w<5)w=e-x-w>=0&&e-x<=10?e-x:w;
            if(Math.random()<.12)addShell(M,x,y,w,6,RI(2,3),{shop:1});else{const B=shop(x,y,w,6,north,loc);if(Math.random()<.45)B.fl=2}x+=w}
          if(e>x)rectFill(M,x,y,e-x,6,7)}}
      for(let n=0;n<RI(1,2);n++){const x=(X0(b)+RI(1,IW-2)+.5)*T,y=(Y0(b)+6.5)*T;if(freeSpot(M,x,y,20))addCont(M,x,y,'dumpster',loc)}}
    else if(b.kind==='res'||b.kind==='river'){const wet=b.kind==='river';
      if(!wet&&Math.random()<.18){addBuilding(M,X0(b)+1,Y0(b),IW-2,6,{doors:['n'],conts:['fridge','cabinet','desk'],loc,big:1,theme:'Apartments',label:''});
        for(let x=X0(b);x<X0(b)+IW;x++)tset(M,x,Y0(b)+6,4)}
      for(const north of [true,false]){if(north&&M.b[Y0(b)*W+X0(b)+1]>=0)continue;
        for(let l=0;l<2;l++){const lx=X0(b)+l*8;if(Math.random()<.12)continue;const w=RI(6,7),h=RI(5,6),x=lx+RI(0,7-w),y=north?Y0(b):Y0(b)+IH-h;if(wet&&!areaFree(M,x-1,y-1,w+2,h+2,[0,6,7]))continue;
          addBuilding(M,x,y,w,h,{doors:[north?'n':'s'],conts:Array.from({length:RI(1,2)},()=>pick(['fridge','cabinet','desk','shelf','toolbox'])),loc})}}
      if(!wet)for(let x=X0(b);x<X0(b)+IW;x++)if(tget(M,x,Y0(b)+6)===0)tset(M,x,Y0(b)+6,4)}
    else if(b.kind==='ind'){
      rectFill(M,X0(b),Y0(b),IW,IH,8);
      for(let x=b.x0;x<b.x0+BW;x++)for(const y of [b.y0,b.y0+BH-1])if(Math.abs(x-b.cx+.5)>2.5)tset(M,x,y,4);
      for(let y=b.y0;y<b.y0+BH;y++)for(const x of [b.x0,b.x0+BW-1])tset(M,x,y,4);
      const left=Math.random()<.5,ww=RI(9,10),wh=RI(7,8),wx=left?X0(b)+1:X0(b)+IW-1-ww,wy=Y0(b)+RI(1,IH-1-wh);
      addBuilding(M,wx,wy,ww,wh,{doors:[wy<b.cy?'s':'n'],conts:['crate','pallet','toolbox'].slice(0,RI(2,3)),loc,big:1,theme:'Warehouse',col:pick(['#c9c2b0','#b9c4cc','#d8cfb8']),roof:pick(['#6f7f8f','#8a6a4a','#5f7a6a'])});
      const ox=left?wx+ww+1:X0(b)+1,ow=IW-ww-2;
      for(let n=0;n<4;n++){const vert=Math.random()<.4,w=vert?2:4,h=vert?4:2,x=ox+RI(0,Math.max(0,ow-w)),y=Y0(b)+RI(0,IH-h);if(areaFree(M,x-1,y-1,w+2,h+2,[8,7,4])){const c=pick(BOXC);addShell(M,x,y,w,h,1,{kind:'box',col:[c,shade(c,-.25)]})}}
      for(let n=0;n<2;n++){const x=(ox+RI(1,Math.max(1,ow-2))+.5)*T,y=(Y0(b)+RI(1,IH-2)+.5)*T;if(freeSpot(M,x,y,40)&&tget(M,Math.floor(x/T),Math.floor(y/T))===8)addSolid(M,x,y,26,{k:'tank'})}
      for(let n=0;n<3;n++){const x=(ox+RI(0,Math.max(0,ow-1))+.5)*T,y=(Y0(b)+RI(0,IH-1)+.5)*T;if(freeSpot(M,x,y,20)&&tget(M,Math.floor(x/T),Math.floor(y/T))===8)addCont(M,x,y,pick(['pallet','crate']),loc)}}
    else if(b.kind==='park'){
      rectFill(M,X0(b),Math.floor(b.cy),IW,1,6);rectFill(M,Math.floor(b.cx),Y0(b),1,IH,6);
      addSolid(M,(Math.floor(b.cx)+.5)*T,(Math.floor(b.cy)+.5)*T,30,{k:'fountain'});
      for(let n=0;n<26;n++){const x=(X0(b)+R(.5,IW-.5))*T,y=(Y0(b)+R(.5,IH-.5))*T;if(tget(M,Math.floor(x/T),Math.floor(y/T))===0&&freeSpot(M,x,y,24))addSolid(M,x,y,13,{k:'tree',kind:r==='cedar'?'pine':'oak',s:R(.9,1.3)})}}
  }
  // farms and houses out in the countryside round the town
  for(let n=0,t=0;n<9&&t<300;t++){const w=RI(7,9),h=RI(6,7),x=RI(3,W-w-3),y=RI(3,H-h-3);if(inGrid(x,y)||inGrid(x+w,y+h)||inGrid(x+w,y)||inGrid(x,y+h))continue;if(!areaFree(M,x-2,y-2,w+4,h+4,[0,6]))continue;
    rectFill(M,x-2,y-2,w+4,h+4,6);addBuilding(M,x,y,w,h,{doors:[y<mainY?'s':'n'],conts:Array.from({length:RI(2,3)},()=>pick(['fridge','cabinet','toolbox','crate','shelf'])),loc:nearLoc(x,y)});n++}
  // the town sign on the way in
  const sx=gx0-6,sy=mainY-1;rectFill(M,sx-2,sy-1,5,2,0);const sg={x:(sx+.5)*T,y:(sy+.3)*T,t:RG.n,s:'city limits'};M.signs=[sg];addSolid(M,sg.x,sg.y,12,{k:'sign',sign:sg});
  // parked and wrecked cars along the streets, fire barrels downtown
  for(let n=0;n<W*H/200;n++){const onV=Math.random()<.5;let x,y,a;if(onV){const sx2=pick(vx);x=(sx2+(Math.random()<.5?.55:2.45))*T;y=RI(gy0+3,gy1-3)*T;a=Math.PI/2+(Math.random()<.5?0:Math.PI)+R(-.15,.15)}else{const sy2=pick(hy);x=RI(sy2===mainY?3:gx0+3,sy2===mainY?W-3:gx1-3)*T;y=(sy2+(Math.random()<.5?.55:2.45))*T;a=(Math.random()<.5?0:Math.PI)+R(-.15,.15)}
    if(Math.random()<.15)a+=R(-1,1);if(tget(M,Math.floor(x/T),Math.floor(y/T))===1&&freeSpot(M,x,y,40))addCar(M,x,y,a,nearLoc(x/T,y/T),Math.random()<.45)}
  for(const b of blocks){if(b.base!=='down')continue;for(let n=0;n<2;n++){const x=(b.x0+(Math.random()<.5?0:BW-1)+.5)*T,y=(b.y0+RI(2,BH-3)+.5)*T;if(tget(M,Math.floor(x/T),Math.floor(y/T))===7&&freeSpot(M,x,y,26)){addSolid(M,x,y,11,{k:'barrel'});M.lights.push({x,y,r:150,fire:1})}}}
  // street detail: lamp posts on the sidewalks, police barricades and pile-ups at a few crossings, trash bags
  for(const b of blocks){if(b.kind==='river'||b.kind==='ind')continue;for(const [i,j] of [[0,0],[BW-1,0],[0,BH-1],[BW-1,BH-1],[Math.floor(BW/2),0],[Math.floor(BW/2),BH-1]]){const x=(b.x0+i+.5)*T,y=(b.y0+j+.5)*T;if(tget(M,b.x0+i,b.y0+j)===7&&freeSpot(M,x,y,14))addSolid(M,x,y,5,{k:'lamp'})}
    for(let n=0;n<RI(1,4);n++){const tx=b.x0+RI(0,BW-1),ty=pick([b.y0,b.y0+BH-1]);if(tget(M,tx,ty)===7)M.deco.push({k:'trash',x:(tx+R(.2,.8))*T,y:(ty+R(.2,.8))*T,s:R(.8,1.2),c:pick(['#3a3a44','#4a5a3a','#2f3f5a'])})}}
  const xs2=[];for(const x of vx)for(const y of hy)xs2.push([x,y]);
  for(const [x,y] of shuffle(xs2).slice(0,Math.max(2,Math.round(xs2.length*.12)))){const cx=(x+1.5)*T,cy=(y+1.5)*T;
    if(Math.random()<.5){for(let k=0;k<RI(3,5);k++){const px=cx+R(-50,50),py=cy+R(-50,50);if(freeSpot(M,px,py,34))addCar(M,px,py,R(0,6.28),nearLoc(x,y),Math.random()<.3)}}
    else{const vert=Math.random()<.5;for(const k of [-1,0,1]){if(k===0&&Math.random()<.6)continue;const px=vert?cx+k*T*2.2+T*1.5:cx,py=vert?cy:cy+k*T*2.2+T*1.5;if(freeSpot(M,px,py,22))addSolid(M,px,py,14,{k:'barricade',a:vert?0:Math.PI/2})}}}
  // lookouts: a water tower in the park, a radio mast in the industrial yards, a fire tower on the outskirts
  M.lookouts=[];const look=(x,y,kind)=>{if(!freeSpot(M,x,y,34))return;addSolid(M,x,y,22,{k:kind});M.lookouts.push({x,y,kind,used:false})};
  const pk=blocks.find(b=>b.kind==='park');if(pk)look((pk.x0+4.5)*T,(pk.y0+3.5)*T,'wtower');
  const yb=blocks.find(b=>b.kind==='ind');if(yb)look((yb.x0+BW-3.5)*T,(yb.y0+BH-3.5)*T,'mast');
  for(let t=0;t<60&&M.lookouts.length<3;t++){const x=RI(4,gx0-4),y=RI(6,H-6);if(areaFree(M,x-1,y-1,3,3,[0,6]))look((x+.5)*T,(y+.5)*T,'ftower')}
  scatterNature(M,Math.floor(W*H/12),r==='cedar'?'pine':'oak');
  M.grid={vx,hy};
  const home={x:2*T,y:(mainY+1.5)*T};
  M.home=home;M.exits={w:RG.prev?{x:.5*T,y:(mainY+1.5)*T}:null,e:RG.next?{x:(W-.5)*T,y:(mainY+1.5)*T}:null};M.mainY=mainY;M._blocks=blocks;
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
