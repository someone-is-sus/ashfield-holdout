/* ================= interiors: rooms, floors, furniture ================= */
const ROOM_THEME={School:['classroom','cafeteria','office','classroom'],Clinic:['ward','office','store'],Hospital:['ward','office','ward','store'],Pharmacy:['store','office','storage'],
  Police:['office','armory','bunks','office'],'Hardware store':['store','storage','office'],'Gas station':['store','storage','bath'],'Truck stop':['store','cafeteria','bath','storage'],
  Mall:['store','store','cafeteria','storage'],'Farm supply':['storage','store','office'],Warehouse:['storage','storage','office'],'Construction site':['storage','office'],
  'Rail yard':['storage','office','bunks'],Dam:['office','storage','armory'],Motel:['bedroom','bath','bedroom','bath','living'],Apartments:['living','kitchen','bedroom','bath'],
  Church:['hall','office','kitchen'],Neighborhood:['living','kitchen','bedroom','bath'],
  Shop:['store','storage'],Diner:['cafeteria','kitchen'],Office:['office','office','storage']};
const WOODC='#c9915a';
const HOUSE_ROOMS=['living','kitchen','bedroom','bath','bedroom'];
const ROOM_LOOK={living:['wood','#f3e3c3'],kitchen:['check','#dff0e4'],bedroom:['carpet','#dfe2f6'],bath:['bathtile','#d4eef2'],studio:['wood','#f1e6cf'],
  classroom:['lino','#f6ecce'],cafeteria:['check','#f7e5cc'],office:['carpetg','#e8e3d8'],ward:['lino','#e3f2f4'],store:['lino','#f2eee4'],storage:['concrete','#d6d1c8'],
  armory:['concrete','#d3d9cc'],bunks:['concrete','#dcd8d0'],hall:['wood','#efe0cd']};
const CPREF={fridge:['kitchen','cafeteria','studio','store','ward'],medcab:['bath','ward','office'],cabinet:['kitchen','living','office','bedroom','studio'],
  desk:['office','classroom','bedroom','living','studio'],locker:['office','armory','classroom','bunks','storage'],guncase:['armory','office','bedroom','living'],
  crate:['storage','store'],pallet:['storage'],toolbox:['storage','kitchen','store'],shelf:['store','living','storage','office']};

/* split the inside of a building into rooms with doorways */
function planRooms(M,B){
  const key=(i,j)=>j*M.w+i,hard=new Set(),gap=new Set();B.hard=hard;B.gap=gap;
  // keep the approach to every outside door clear
  for(let j=B.y;j<B.y+B.h;j++)for(let i=B.x;i<B.x+B.w;i++){const edge=i===B.x||j===B.y||i===B.x+B.w-1||j===B.y+B.h-1;if(!edge||tget(M,i,j)!==2)continue;
    for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(Math.abs(a)+Math.abs(b)<=2)hard.add(key(i+a,j+b))}
  const rooms=[],maxD=B.big?2:2;
  const split=(r,d)=>{
    const canV=r.w>=9,canH=r.h>=7,small=r.w*r.h<(B.big?60:30);
    if(d>=maxD||(!canV&&!canH)||(d>0&&small)||(d>0&&Math.random()<.2)){rooms.push(r);return}
    const vert=canV&&(!canH||r.w/r.h>1.25||(r.w/r.h>.8&&Math.random()<.5));
    for(let t=0;t<20;t++){
      if(vert){const lo=r.x+3,hi=r.x+r.w-4;const c=B.big&&d===0&&t<4?(Math.random()<.5?r.x+Math.round(r.w*.62):r.x+Math.round(r.w*.38)):RI(lo,hi);if(c<lo||c>hi)continue;
        if(tget(M,c,r.y-1)!==3||tget(M,c,r.y+r.h)!==3)continue;let bad=false;for(let j=r.y;j<r.y+r.h;j++)if(hard.has(key(c,j)))bad=true;if(bad)continue;
        const g=RI(r.y,r.y+r.h-2);for(let j=r.y;j<r.y+r.h;j++)tset(M,c,j,j===g||j===g+1?2:3);
        for(const j of [g,g+1])for(const a of [-1,0,1])gap.add(key(c+a,j));
        split({x:r.x,y:r.y,w:c-r.x,h:r.h},d+1);split({x:c+1,y:r.y,w:r.x+r.w-c-1,h:r.h},d+1);return}
      else{const lo=r.y+3,hi=r.y+r.h-4;const c=RI(lo,hi);if(c<lo||c>hi)continue;
        if(tget(M,r.x-1,c)!==3||tget(M,r.x+r.w,c)!==3)continue;let bad=false;for(let i=r.x;i<r.x+r.w;i++)if(hard.has(key(i,c)))bad=true;if(bad)continue;
        const g=RI(r.x,r.x+r.w-2);for(let i=r.x;i<r.x+r.w;i++)tset(M,i,c,i===g||i===g+1?2:3);
        for(const i of [g,g+1])for(const b of [-1,0,1])gap.add(key(i,c+b));
        split({x:r.x,y:r.y,w:r.w,h:c-r.y},d+1);split({x:r.x,y:c+1,w:r.w,h:r.y+r.h-c-1},d+1);return}
    }
    rooms.push(r);
  };
  split({x:B.x+1,y:B.y+1,w:B.w-2,h:B.h-2},0);
  const L=B.loc&&LOCS[B.loc],theme=B.theme&&ROOM_THEME[B.theme]?ROOM_THEME[B.theme]:B.big&&L&&ROOM_THEME[L.k]?ROOM_THEME[L.k]:HOUSE_ROOMS;
  const order=rooms.slice().sort((a,b)=>b.w*b.h-a.w*a.h);
  if(rooms.length===1)rooms[0].type=B.big?theme[0]:'studio';
  else order.forEach((r,n)=>r.type=theme[n]||(B.big?'storage':'bedroom'));
  for(const r of rooms){const lk=ROOM_LOOK[r.type]||ROOM_LOOK.living;r.floor=lk[0];r.wall=lk[1]}
  B.rooms=rooms;B.occ=new Set();B.used=new Set();
}
function roomAt(B,i,j){if(!B.rooms)return null;for(const r of B.rooms)if(i>=r.x&&j>=r.y&&i<r.x+r.w&&j<r.y+r.h)return r;return null}

/* every free floor tile stays reachable, and every container keeps an open side */
function interiorOK(M,B){
  const free=[],key=(i,j)=>j*M.w+i,occ=B.occ;let start=-1;
  for(let j=B.y;j<B.y+B.h;j++)for(let i=B.x;i<B.x+B.w;i++){if(tget(M,i,j)!==2)continue;const k=key(i,j);if(occ.has(k))continue;free.push(k);
    if(start<0&&(i===B.x||j===B.y||i===B.x+B.w-1||j===B.y+B.h-1))start=k}
  if(start<0)return true;
  const fs2=new Set(free),seen=new Set([start]),q=[start];
  while(q.length){const k=q.pop(),i=k%M.w,j=(k-i)/M.w;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=key(i+a,j+b);if(fs2.has(n)&&!seen.has(n)){seen.add(n);q.push(n)}}}
  if(seen.size!==fs2.size)return false;
  for(const k of B.contT||[]){const i=k%M.w,j=(k-i)/M.w;if(![[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>seen.has(key(i+a,j+b))))return false}
  return true;
}

/* containers go into the rooms they belong in, against a wall */
function placeConts(M,B,kinds,loc){
  const key=(i,j)=>j*M.w+i;B.contT=[];
  for(const kind of kinds){
    const pref=CPREF[kind]||[],cands=[];
    for(const r of B.rooms)for(let j=r.y;j<r.y+r.h;j++)for(let i=r.x;i<r.x+r.w;i++){
      const k=key(i,j);if(tget(M,i,j)!==2||B.hard.has(k)||B.gap.has(k)||B.used.has(k))continue;
      const wallN=[[0,-1],[-1,0],[1,0],[0,1]].filter(([a,b])=>tget(M,i+a,j+b)===3);if(!wallN.length)continue;
      const p=pref.indexOf(r.type);cands.push({i,j,k,w:wallN[0],s:(p<0?9:p)+Math.random()*1.5+(wallN[0][1]===-1?0:.6)})}
    cands.sort((a,b)=>a.s-b.s);
    for(const c of cands){B.occ.add(c.k);B.contT.push(c.k);if(!interiorOK(M,B)){B.occ.delete(c.k);B.contT.pop();continue}
      B.used.add(c.k);const [a,b]=c.w,cx=(c.i+.5)*T+a*7,cy=(c.j+.5)*T+b*7;addCont(M,cx,cy,kind,loc,{bid:B.id,face:Math.atan2(-b,-a)});break}
  }
}

/* furniture: w,h in tiles; solid blocks movement; tall draws y-sorted over people */
const FURN={
  sofa:{w:2,h:1,solid:1},armchair:{w:1,h:1,solid:1},ctable:{w:1,h:1,solid:1},tv:{w:1,h:1,solid:1,tall:1},bookshelf:{w:1,h:1,solid:1,tall:1},plant:{w:1,h:1,solid:1,tall:1,r:9},lamp:{w:1,h:1,solid:1,tall:1,r:7},
  counter:{w:1,h:1,solid:1},stove:{w:1,h:1,solid:1},sink:{w:1,h:1,solid:1},kfridge:{w:1,h:1,solid:1,tall:1},table:{w:2,h:1,solid:1},stable:{w:1,h:1,solid:1},chair:{w:1,h:1},
  bed:{w:1,h:2,solid:1},dbed:{w:2,h:2,solid:1},nstand:{w:1,h:1,solid:1},wardrobe:{w:1,h:1,solid:1,tall:1},dresser:{w:1,h:1,solid:1,tall:1},
  tub:{w:2,h:1,solid:1},toilet:{w:1,h:1,solid:1},bsink:{w:1,h:1,solid:1},
  sdesk:{w:1,h:1,solid:1,r:11},tdesk:{w:2,h:1,solid:1},cubby:{w:1,h:1,solid:1,tall:1},longtable:{w:3,h:1,solid:1},bench:{w:3,h:1},
  odesk:{w:2,h:1,solid:1},filing:{w:1,h:1,solid:1,tall:1},cooler:{w:1,h:1,solid:1,tall:1,r:9},copier:{w:1,h:1,solid:1,tall:1},
  hbed:{w:1,h:2,solid:1},iv:{w:1,h:1,tall:1},curtain:{w:1,h:1,tall:1},
  rack:{w:1,h:1,solid:1,tall:1},fridgecase:{w:1,h:1,solid:1,tall:1},checkout:{w:2,h:1,solid:1},
  cstack:{w:1,h:1,solid:1,tall:1},palletf:{w:1,h:1,solid:1},drum:{w:1,h:1,solid:1,tall:1,r:10},srack:{w:1,h:1,solid:1,tall:1},
  wrack:{w:1,h:1,solid:1,tall:1},ammo:{w:1,h:1,solid:1},bunk:{w:1,h:2,solid:1,tall:1},
  pew:{w:3,h:1,solid:1},altar:{w:2,h:1,solid:1},candle:{w:1,h:1,tall:1},
  rug:{w:2,h:2,flat:1},mat:{w:1,h:1,flat:1},board:{w:3,h:1,wall:1},frame:{w:1,h:1,wall:1},clock:{w:1,h:1,wall:1},window:{w:2,h:1,wall:1},
};
function furnish(M,B){
  if(!M.furn)M.furn=[];
  const key=(i,j)=>j*M.w+i,RUGC=['#d8746a','#6f9fd8','#e2b44f','#7fbf7a','#b58fd6','#e58fb0'];
  for(const r of B.rooms){
    const inR=(i,j)=>i>=r.x&&j>=r.y&&i<r.x+r.w&&j<r.y+r.h;
    const put=(k,i,j,o={})=>{const D=FURN[k],w=o.w||D.w,h=o.h||D.h,tiles=[];
      for(let b=0;b<h;b++)for(let a=0;a<w;a++){const x=i+a,y=j+b,kk=key(x,y);if(!inR(x,y)||tget(M,x,y)!==2)return false;
        if(!D.flat&&(B.hard.has(kk)||B.gap.has(kk)||B.used.has(kk)))return false;tiles.push([x,y,kk])}
      if(D.solid){for(const t of tiles)B.occ.add(t[2]);if(!interiorOK(M,B)){for(const t of tiles)B.occ.delete(t[2]);return false}}
      const f={k,x:i*T,y:j*T,w:w*T,h:h*T,bid:B.id,v:o.v||0,c:o.c||null,tall:D.tall,flat:D.flat};M.furn.push(f);
      if(!D.flat)for(const t of tiles)B.used.add(t[2]);
      if(D.solid)for(const t of tiles)addSolid(M,(t[0]+.5)*T,(t[1]+.5)*T+(o.dy||0),D.r||13,{furn:f});
      return f};
    const wallOn=(i,j,a,b)=>tget(M,i+a,j+b)===3;
    const nRow=w=>{const a=[];for(let i=r.x;i<=r.x+r.w-w;i++){let ok=true;for(let q=0;q<w;q++)if(!wallOn(i+q,r.y,0,-1))ok=false;if(ok)a.push([i,r.y])}return a};
    const sRow=(w,h=1)=>{const a=[];const j=r.y+r.h-h;for(let i=r.x;i<=r.x+r.w-w;i++){let ok=true;for(let q=0;q<w;q++)if(!wallOn(i+q,r.y+r.h-1,0,1))ok=false;if(ok)a.push([i,j])}return a};
    const wCol=(h=1)=>{const a=[];for(let j=r.y;j<=r.y+r.h-h;j++){let ok=true;for(let q=0;q<h;q++)if(!wallOn(r.x,j+q,-1,0))ok=false;if(ok)a.push([r.x,j])}return a};
    const eCol=(h=1,w=1)=>{const a=[];for(let j=r.y;j<=r.y+r.h-h;j++){let ok=true;for(let q=0;q<h;q++)if(!wallOn(r.x+r.w-1,j+q,1,0))ok=false;if(ok)a.push([r.x+r.w-w,j])}return a};
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const mid=a=>a.slice().sort((p,q)=>Math.abs(p[0]-r.x-r.w/2)-Math.abs(q[0]-r.x-r.w/2));
    const tryP=(k,list,o)=>{for(const [i,j] of list){const f=put(k,i,j,o);if(f)return f}return null};
    const side=()=>shuf(wCol().concat(eCol()));
    const wallDeco=(k,w)=>{// pictures, clocks, boards hung on the wall face above the room's top row
      const opts=[];for(let i=r.x;i<=r.x+r.w-w;i++){let ok=true;for(let q=0;q<w;q++){const t=tget(M,i+q,r.y-1);if(t!==3||M.b[(r.y-1)*M.w+i+q]!==B.id)ok=false}if(ok)opts.push(i)}
      if(!opts.length)return;const i=k==='board'?mid(opts.map(x=>[x,0]))[0][0]:pick(opts);M.furn.push({k,x:i*T,y:(r.y-1)*T,w:w*T,h:T,bid:B.id,wall:1,c:pick(RUGC),v:RI(0,3)})};
    const t=r.type,area=r.w*r.h;
    if(t==='living'||t==='studio'){
      const s=tryP('sofa',mid(nRow(2)),{c:pick(['#c8604c','#5f8fc4','#7aa65c','#9a6fc4','#d39b45'])});
      if(s){const si=s.x/T,sj=s.y/T;put('rug',si,sj+1,{w:2,h:Math.min(2,r.h-1),c:pick(RUGC)});put('ctable',si+(Math.random()<.5?0:1),sj+2)||put('ctable',si,sj+1);put('armchair',si+2,sj+1,{c:s.c})||put('armchair',si-1,sj+1,{c:s.c})}
      tryP('tv',side());tryP('bookshelf',shuf(nRow(1)));tryP('plant',shuf(nRow(1).concat(sRow(1))));tryP('lamp',shuf(nRow(1)));
      wallDeco('frame',1);if(Math.random()<.6)wallDeco('clock',1);
      if(t==='studio'){tryP('bed',shuf(nRow(1)),{c:pick(RUGC)});const run=shuf(nRow(1));tryP('stove',run);tryP('counter',run);tryP('counter',run);
        const tb=tryP('stable',shuf(sRow(1)));if(tb){put('chair',tb.x/T-1,tb.y/T,{v:1})||put('chair',tb.x/T+1,tb.y/T,{v:3})}}
    }else if(t==='kitchen'){
      const n=nRow(1);let start=n.length?n[0][0]:r.x;const run=n.filter(([i])=>i<start+Math.min(6,r.w));
      const spots=run.slice();const st=Math.floor(spots.length/2);
      spots.forEach(([i,j],q)=>{const k=q===0?'kfridge':q===st?'stove':q===st+1||q===st-1&&spots.length<4?'sink':'counter';put(k,i,j)});
      const ti=r.x+Math.floor(r.w/2)-1,tj=r.y+Math.max(2,Math.floor(r.h/2));
      const tb=put('table',ti,tj,{c:'#c9915a'})||put('stable',ti,tj);
      if(tb){const tw=tb.w/T;for(let a=0;a<tw;a++){put('chair',ti+a,tj-1,{v:2});put('chair',ti+a,tj+1,{v:0})}put('chair',ti-1,tj,{v:1});put('chair',ti+tw,tj,{v:3})}
      tryP('plant',shuf(sRow(1)));wallDeco('clock',1);put('mat',r.x+st,r.y+1,{c:'#7fbf7a'});
    }else if(t==='bedroom'){
      const big=r.w>=4&&Math.random()<.6,bed=tryP(big?'dbed':'bed',mid(nRow(big?2:1)),{c:pick(RUGC)})||tryP('bed',shuf(nRow(1)),{c:pick(RUGC)});
      if(bed){const bi=bed.x/T,bj=bed.y/T;put('nstand',bi+bed.w/T,bj)||put('nstand',bi-1,bj);put('rug',bi+bed.w/T,bj+1,{w:Math.min(2,r.x+r.w-bi-bed.w/T)||1,h:1,c:pick(RUGC)})}
      tryP('wardrobe',shuf(nRow(1)));tryP('dresser',side());tryP('plant',shuf(sRow(1)));wallDeco('frame',1);
    }else if(t==='bath'){
      tryP('tub',shuf(nRow(2)));tryP('toilet',shuf(nRow(1).concat(side())));tryP('bsink',shuf(nRow(1).concat(side())));
      put('mat',r.x+Math.floor(r.w/2),r.y+Math.floor(r.h/2),{c:'#8fc8e8'});
    }else if(t==='classroom'){
      wallDeco('board',3);
      const td=tryP('tdesk',mid(nRow(2).map(([i,j])=>[i,j+1])));
      for(let j=r.y+3;j<=r.y+r.h-2;j+=2)for(let i=r.x+1;i<=r.x+r.w-2;i+=2){if(put('sdesk',i,j))put('chair',i,j+1,{v:0})}
      tryP('cubby',shuf(nRow(1)));tryP('cubby',shuf(nRow(1)));tryP('bookshelf',side());tryP('plant',shuf(sRow(1)));wallDeco('clock',1);
    }else if(t==='cafeteria'){
      const n=mid(nRow(1)).slice(0,Math.min(4,r.w-2));for(const [i,j] of n)put('counter',i,j,{v:1});
      for(let j=r.y+3;j<=r.y+r.h-2;j+=3)for(let i=r.x+1;i+2<=r.x+r.w-2;i+=4){if(put('longtable',i,j)){put('bench',i,j-1,{v:2});put('bench',i,j+1,{v:0})}}
      tryP('plant',shuf(sRow(1)));wallDeco('clock',1);
    }else if(t==='office'){
      const ci=r.x+Math.floor(r.w/2)-1,cj=r.y+Math.min(2,Math.max(1,r.h-3));
      const d=put('odesk',ci,cj)||tryP('odesk',shuf(sRow(2).concat(nRow(2))));if(d)put('chair',d.x/T+(Math.random()<.5?0:1),d.y/T+1,{v:2})||put('chair',d.x/T,d.y/T-1,{v:0});
      if(area>=20){const d2=tryP('odesk',shuf(wCol().concat(eCol(1,2)).filter(([i,j])=>j>r.y+1)));if(d2)put('chair',d2.x/T,d2.y/T+1,{v:2})}
      tryP('filing',shuf(nRow(1)));tryP('filing',shuf(nRow(1)));tryP('cooler',shuf(nRow(1).concat(side())));tryP('plant',shuf(sRow(1)));if(area>=16)tryP('copier',side());
      wallDeco('frame',1);wallDeco('clock',1);
    }else if(t==='ward'){
      const n=nRow(1);for(let q=0;q<n.length;q+=2){const [i,j]=n[q];if(put('hbed',i,j)){put('iv',i+1,j)||put('curtain',i+1,j)}}
      tryP('cooler',side());tryP('plant',shuf(sRow(1)));wallDeco('clock',1);
    }else if(t==='store'){
      tryP('fridgecase',nRow(1).slice(0,3));tryP('fridgecase',nRow(1).slice(0,4));tryP('fridgecase',nRow(1).slice(0,5));
      for(let j=r.y+2;j<=r.y+r.h-3;j+=2)for(let i=r.x+1;i<=r.x+r.w-2;i++)put('rack',i,j,{v:(i+j)%4});
      tryP('checkout',sRow(2).filter(([i])=>i>r.x));tryP('plant',shuf(sRow(1)));
    }else if(t==='storage'){
      const edge=shuf(nRow(1).concat(side()));for(let q=0;q<Math.min(edge.length,Math.floor(area/4));q++){const [i,j]=edge[q];put(pick(['cstack','cstack','srack','drum','palletf']),i,j,{v:RI(0,3)})}
      for(let n=0;n<Math.floor(area/14);n++)put(pick(['cstack','palletf','drum']),RI(r.x+1,r.x+r.w-2),RI(r.y+2,r.y+r.h-2),{v:RI(0,3)});
    }else if(t==='armory'){
      for(const [i,j] of nRow(1).slice(0,5))put('wrack',i,j,{v:RI(0,1)});
      put('table',r.x+Math.floor(r.w/2)-1,r.y+Math.floor(r.h/2),{c:'#7d8a6a'});for(const [i,j] of shuf(side()).slice(0,2))put('ammo',i,j);
    }else if(t==='bunks'){
      const n=nRow(1);for(let q=0;q<n.length;q+=2)put('bunk',n[q][0],n[q][1],{c:pick(['#7f93b0','#8a9a6a','#b07a6a'])});tryP('toilet',side());tryP('wardrobe',side());
    }else if(t==='hall'){
      const al=tryP('altar',mid(nRow(2).map(([i,j])=>[i,j+1])));if(al){put('candle',al.x/T-1,al.y/T);put('candle',al.x/T+2,al.y/T)}
      for(let j=r.y+3;j<=r.y+r.h-2;j+=2){put('pew',r.x+1,j);put('pew',r.x+r.w-4,j)}
      put('rug',r.x+Math.floor(r.w/2)-1,r.y+2,{w:2,h:Math.max(1,r.h-3),c:'#b8473a'});
    }
    // fill bare walls so big rooms do not feel empty
    const EX={living:['bookshelf','plant','lamp','armchair','dresser'],kitchen:['counter','plant','counter'],bedroom:['dresser','plant','lamp','bookshelf'],classroom:['cubby','bookshelf','plant'],
      office:['filing','plant','bookshelf','cooler'],store:['fridgecase','plant'],storage:['cstack','drum','srack','palletf'],cafeteria:['plant','cooler','counter'],ward:['iv','cooler','plant'],
      armory:['wrack','ammo'],bunks:['wardrobe','ammo'],hall:['candle','plant'],studio:['plant','bookshelf','lamp'],bath:['plant']}[t]||['plant'];
    if((t==='living')&&area>=36){const ti=r.x+Math.floor(r.w/2),tj=r.y+r.h-3;const tb=put('table',ti,tj,{c:WOODC});if(tb){put('chair',ti,tj-1,{v:2});put('chair',ti+1,tj-1,{v:2});put('chair',ti,tj+1,{v:0});put('chair',ti+1,tj+1,{v:0})}}
    for(let n=0;n<Math.floor(area/9);n++)tryP(pick(EX),shuf(nRow(1).concat(side(),sRow(1))),{v:RI(0,3),c:pick(RUGC)});
  }
}

/* nests need open floor: if furniture is in the way, it gets knocked aside */
function clearForNest(M,x,y,rad){
  const gone=new Set();M.solids=M.solids.filter(s=>{if(s.furn&&hyp(s.x-x,s.y-y)<s.r+rad){gone.add(s.furn);return false}return true});
  if(gone.size){M.furn=M.furn.filter(f=>!gone.has(f));M.solids=M.solids.filter(s=>!(s.furn&&gone.has(s.furn)));buildSolidGrid(M)}
}
