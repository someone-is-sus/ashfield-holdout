/* ================= the valley: one big countryside map around the base ================= */
// The base sits in the west. Roads run through fields and forest to the town gates (Ashfield, Bramwell, Cedar Falls),
// past the truck stop on Route 9 and the motor lodge in Pinecrest Pass. Walking or driving through a gate loads that town;
// leaving through the town's gate puts you back on the valley road. Positions use the 100×80 Map-tab grid (VSX, VSY scale them to tiles).
const VW_T=190,VH_T=100,VSX=VW_T/100,VSY=VH_T/80;
const VALLEY={home:{x:8,y:50},gates:{ashfield:{x:31,y:27},bramwell:{x:68,y:60},cedar:{x:95,y:13}},
  roads:[[[11,50],[20,49],[30,51],[44,52],[56,55],[66,60]],[[20,49],[25,40],[31,29]],[[66,60],[74,52],[80,40],[86,28],[92,18],[95,14]],[[50,53],[51,48]],[[80,40],[76,41]]],
  river:[[58,0],[60,20],[57,40],[59,60],[57,80]]};
const vt=(p)=>[Math.round(p[0]*VSX),Math.round(p[1]*VSY)];
function vnoise(x,y,s,seed){const fx=x/s,fy=y/s,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,u=tx*tx*(3-2*tx),v=ty*ty*(3-2*ty);
  const h=(a,b)=>{let q=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(seed,1442695041);q=Math.imul(q^(q>>>13),1274126177);q^=q>>>16;return (q>>>0)/4294967295};return (h(ix,iy)*(1-u)+h(ix+1,iy)*u)*(1-v)+(h(ix,iy+1)*(1-u)+h(ix+1,iy+1)*u)*v}
function roadLine(M,pts,wd,v){
  for(let k=0;k<pts.length-1;k++){const [x0,y0]=vt(pts[k]),[x1,y1]=vt(pts[k+1]),n=Math.ceil(hyp(x1-x0,y1-y0)*2);
    for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);
      for(let a=0;a<wd;a++)for(let b=0;b<wd;b++){const tx=x+a-(wd>>1),ty=y+b-(wd>>1);const cur=tget(M,tx,ty);if(cur!==3&&cur!==4)tset(M,tx,ty,v)}}}
}
function genValley(){
  const W=VW_T,H=VH_T,M=newMap(W,H,0);M.valley=1;
  // fields and dirt
  for(let n=0;n<W*H/60;n++)rectFill(M,RI(0,W-6),RI(0,H-4),RI(3,8),RI(2,4),6);
  // river with bridges
  for(let k=0;k<VALLEY.river.length-1;k++){const [x0,y0]=vt(VALLEY.river[k]),[x1,y1]=vt(VALLEY.river[k+1]);for(let y=y0;y<=y1;y++){const x=Math.round(x0+(x1-x0)*(y-y0)/Math.max(1,y1-y0)+Math.sin(y/5)*1.5);for(let d=0;d<4;d++)tset(M,x+d,y,5)}}
  for(const R0 of VALLEY.roads)roadLine(M,R0,4,1);
  // map edge
  for(let i=0;i<W;i++){tset(M,i,0,4);tset(M,i,H-1,4)}for(let j=0;j<H;j++){tset(M,0,j,4);tset(M,W-1,j,4)}
  const clear=[];
  // the base: farmhouse and a fenced yard that opens to the road
  const [hx,hy]=vt([VALLEY.home.x,VALLEY.home.y]);
  rectFill(M,hx-12,hy-11,26,22,6);
  for(let i=hx-12;i<=hx+13;i++){tset(M,i,hy-11,4);tset(M,i,hy+10,4)}for(let j=hy-11;j<=hy+10;j++){tset(M,hx-12,j,4);if(Math.abs(j-hy)>3)tset(M,hx+13,j,4)}
  addBuilding(M,hx-9,hy-8,11,7,{doors:['s'],conts:[],label:'Your farmhouse',col:'#f4a7a0',roof:'#c8553d'});
  M.home={x:(hx+4)*T,y:(hy+2)*T};clear.push([hx,hy,16]);
  // town gates: a gap in a fence line with fire barrels, and a sign
  M.gates=[];M.signs=[];
  for(const r in VALLEY.gates){const [gx,gy]=vt([VALLEY.gates[r].x,VALLEY.gates[r].y]);rectFill(M,gx-3,gy-3,7,7,1);
    for(const s of [-1,1]){const x=(gx+s*4.5)*T,y=(gy+.5)*T;addSolid(M,x,y,11,{k:'barrel'});M.lights.push({x,y,r:150,fire:1})}
    for(let i=gx-12;i<=gx+12;i++)if(Math.abs(i-gx)>4){const t0=tget(M,i,gy-4);if(t0!==5)tset(M,i,gy-4,4)}
    // a city-limits sign on the road in, so you know a town starts past the gate
    for(const [ox,oy] of [[-6,5],[6,5],[-6,-1],[6,-1]]){const tx=gx+ox,ty=gy+oy;if(!areaFree(M,tx-2,ty-1,5,2,[0,6]))continue;const sg={x:(tx+.5)*T,y:(ty+.3)*T,t:REGIONS[r].n,s:'city limits'};M.signs.push(sg);addSolid(M,sg.x,sg.y,12,{k:'sign',sign:sg});break}
    M.gates.push({r,x:(gx+.5)*T,y:(gy+.5)*T});clear.push([gx,gy,12])}
  // roadside places from the story: the truck stop and the motor lodge
  const placedLoc={};
  for(const k of regionLocs('valley')){const L=LOCS[k],[lx,ly]=vt([L.x,L.y]),bw=16,bh=10;
    rectFill(M,lx-3,ly-2,bw+6,bh+7,6);
    placedLoc[k]=addBuilding(M,lx,ly,bw,bh,{doors:['s','n'],conts:L.in.concat(L.in).slice(0,5),loc:k,label:L.n,big:1});
    for(let i=0;i<3;i++){const x=(lx+3+i*5)*T,y=(ly+bh+2)*T;if(freeSpot(M,x,y,26))addCar(M,x,y,0,k,Math.random()<.6)}
    clear.push([lx+8,ly+5,14])}
  // farms and cabins along the roads
  const stops=[];for(const R0 of VALLEY.roads)for(let k=0;k<R0.length-1;k++)for(const f of [.3,.7])stops.push([R0[k][0]+(R0[k+1][0]-R0[k][0])*f,R0[k][1]+(R0[k+1][1]-R0[k][1])*f]);
  let farms=0;for(const p of shuffle(stops)){if(farms>=12)break;const [sx,sy]=vt(p),side=Math.random()<.5?-1:1,w=RI(7,10),h=RI(6,8),x=sx+side*RI(5,8)-(side<0?w:0),y=sy-RI(2,h);
    if(x<3||y<3||x+w>W-3||y+h>H-3)continue;let ok=true;for(let j=y-2;j<y+h+2&&ok;j++)for(let i=x-2;i<x+w+2;i++){const v=tget(M,i,j);if(v!==0&&v!==6){ok=false;break}}if(!ok)continue;
    if(clear.some(([cx,cy,r])=>hyp(cx-x-w/2,cy-y-h/2)<r))continue;
    rectFill(M,x-2,y-2,w+4,h+4,6);const near=pick(regionLocs('valley'));
    addBuilding(M,x,y,w,h,{doors:[side<0?'e':'w'],conts:Array.from({length:RI(2,3)},()=>pick(['fridge','cabinet','toolbox','crate','shelf'])),loc:near});
    if(Math.random()<.5){const cx=(x+w/2)*T,cy=(y+h+2)*T;if(freeSpot(M,cx,cy,26))addCar(M,cx,cy,R(-.3,.3),near,true)}
    clear.push([x+w/2,y+h/2,7]);farms++}
  // wrecks on the roads
  for(let n=0;n<26;n++){const R0=pick(VALLEY.roads),k=RI(0,R0.length-2),f=Math.random(),[x,y]=vt([R0[k][0]+(R0[k+1][0]-R0[k][0])*f,R0[k][1]+(R0[k+1][1]-R0[k][1])*f]);
    const px=(x+R(-1,1))*T,py=(y+R(-1,1))*T;if(!clear.some(([cx,cy,r])=>hyp(cx-x,cy-y)<r*.7)&&freeSpot(M,px,py,40))addCar(M,px,py,R(0,6.28),pick(regionLocs('valley')),Math.random()<.35)}
  // forest: denser and darker the further east you go
  const dist=roadDist(M);let trees=0;
  for(let j=2;j<H-2;j++)for(let i=2;i<W-2;i++){const v=tget(M,i,j);if(v!==0&&v!==6)continue;if(dist[j*W+i]<3)continue;if(clear.some(([cx,cy,r])=>hyp(cx-i,cy-j)<r))continue;
    const ex=i/W,n=vnoise(i,j,11,3)*.7+vnoise(i,j,4,8)*.3,th=.52-.12*ex;if(n<th)continue;if(Math.random()>(.22+.25*ex)||trees>2600)continue;
    const x=(i+R(.2,.8))*T,y=(j+R(.2,.8))*T,kind=ex>.68?'pine':ex>.4&&vnoise(i,j,20,5)>.55?'autumn':'oak';
    if(freeSpot(M,x,y,22)){addSolid(M,x,y,13,{k:'tree',kind,s:R(.9,1.35)});trees++}}
  for(let n=0;n<W*H/16;n++){const tx=RI(1,W-2),ty=RI(1,H-2);if(tget(M,tx,ty)===0&&M.b[ty*W+tx]<0)M.deco.push(Math.random()<.35?{k:'bush',x:(tx+Math.random())*T,y:(ty+Math.random())*T,s:R(.7,1.2)}:{k:'flower',x:(tx+Math.random())*T,y:(ty+Math.random())*T,c:pick(['#fff3a8','#ffb1c9','#ffffff','#b8d8ff'])})}
  M.zones=[{x0:hx-14,y0:hy-13,x1:hx+16,y1:hy+13,n:'Home farm'}];
  for(const g of M.gates){const tx=g.x/T,ty=g.y/T;M.zones.push({x0:tx-13,y0:ty-11,x1:tx+13,y1:ty+13,n:REGIONS[g.r].n+' city limits'})}
  M.zones.push({x0:0,y0:0,x1:W*.42,y1:H,n:'Ashfield Valley'},{x0:W*.42,y0:0,x1:W*.68,y1:H,n:'Route 9'},{x0:W*.68,y0:0,x1:W,y1:H,n:'Pinecrest Pass'});
  M.mainY=Math.round(hy);M.exits={};
  buildSolidGrid(M);
  return {M,placedLoc};
}
function roadDist(M){const W=M.w,H=M.h,d=new Uint8Array(W*H).fill(9),q=[];for(let k=0;k<W*H;k++)if(M.t[k]===1){d[k]=0;q.push(k)}
  for(let h=0;h<q.length;h++){const k=q[h],x=k%W,y=(k/W)|0,nd=d[k]+1;if(nd>4)continue;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const nk=ny*W+nx;if(d[nk]>nd){d[nk]=nd;q.push(nk)}}}
  return d}
/* the dead in the valley: few near home, more and tougher toward the east */
function populateValley(M){
  const P=RUN.P,base=baseTier();
  for(const [x0,x1,dt,n] of [[0,.33,0,40],[.33,.66,1,55],[.66,1,2,60]]){const t=Math.min(5,base+dt),w=zWeights(t);
    for(let i=0;i<Math.round(n*(RUN.night?1.3:1));i++){for(let tr=0;tr<30;tr++){const tx=RI(Math.max(2,Math.floor(x0*M.w)),Math.floor(x1*M.w)-2),ty=RI(2,M.h-3);if(isSolidT(tget(M,tx,ty)))continue;
      const x=(tx+.5)*T,y=(ty+.5)*T;if(hyp(x-M.home.x,y-M.home.y)<16*T||!freeSpot(M,x,y,14))continue;const z=makeZ(weighted(w),x,y,t);RUN.zs.push(z);break}}}
}
/* moving between the valley and the towns, keeping each area as you left it during this run */
function areaGate(r){return RUN.areas&&RUN.areas.valley&&RUN.areas.valley.M.gates?RUN.areas.valley.M.gates.find(g=>g.r===r):null}
function goArea(r){
  if(RUN.paused==='travel')return;const from=RUN.region,van=RUN.inVan;
  RUN.paused='travel';$('#loading').hidden=false;$('#ld-k').textContent=r==='valley'?'Leaving '+REGIONS[from].n:'Entering';$('#ld-t').textContent=REGIONS[r].n;
  setTimeout(()=>{loadArea(r,r==='valley'?'gate:'+from:'gate',van);rendererInit();$('#loading').hidden=true;RUN.paused=null;
    msg(r==='valley'?`Back on the valley road. ${van?'Drive':'Walk'} home to end the run.`:`${REGIONS[r].n}. ${REGIONS[r].d}.`,3.5)},400);
}
