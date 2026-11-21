
/* ================= the base yard: a living, tappable picture of home ================= */
const YW=800,YH=640;
const YARD={walk:{},hits:[],loop:0,t:0,birds:[]};
const PLOT_POS=[[30,250],[620,250],[30,430],[620,430],[205,250],[445,250],[205,430],[445,430]];
function plotLayout(){
  const n=plots(),built=Object.keys(FAC).filter(k=>k!=='beds'&&(S.fac[k]>0||(S.build&&S.build.k===k)));
  const out=[];for(let i=0;i<n;i++){const [x,y]=PLOT_POS[i];out.push({i,x,y,w:150,h:130,k:built[i]||null})}
  return out;
}
function tabHome(){
  const C=STORY[S.chapter];
  if(storyGated())return lockedCard()+`<div class="yard" style="position:relative;border:3px solid var(--ink);border-radius:20px;overflow:hidden;box-shadow:0 5px 0 rgba(58,42,34,.9);background:#9fd870;touch-action:manipulation"><canvas id="ycv" style="display:block;width:100%" aria-label="Your base. Tap a survivor or a building."></canvas></div>`;
  return `<div class="card story" style="padding:10px 13px"><div class="c-h"><div><div class="eyebrow">Chapter ${Math.min(7,S.chapter+1)} of 7${C?' · '+esc(C.t)+` · ${goalsDone(C)}/${C.goals.length} goals`:''}</div><b>${C?esc(C.goals.find(g=>{try{return !g[1]()}catch(e){return true}})?.[0]||'All goals done. End the day to continue.'):'The story is complete.'}</b></div><button class="btn sm" data-a="tab" data-g="crew">Goals</button></div></div>
  <div class="yard" style="position:relative;border:3px solid var(--ink);border-radius:20px;overflow:hidden;box-shadow:0 5px 0 rgba(58,42,34,.9);background:#9fd870;touch-action:manipulation"><canvas id="ycv" style="display:block;width:100%;aspect-ratio:${YW}/${YH}" aria-label="Your base. Tap a survivor or a building."></canvas></div>
  <p style="color:#fff8ea;font-weight:800;text-shadow:0 1px 0 #3a2a22;text-align:center">Tap a survivor, a building, or an empty plot.</p>
  <div class="row" style="justify-content:center"><span class="chip">${ic('shield')}Defense ${defense()} vs horde ${hordeStrength()}</span><span class="chip">${ic('bed')}${alive().length}/${beds()} beds</span><span class="chip">${ic('base')}${plotsUsed()}/${plots()} plots</span></div>`;
}
function yardStart(){cancelAnimationFrame(YARD.loop);let last=performance.now();
  const f=now=>{const cv=$('#ycv');if(!cv||UI.tab!=='home'||$('#base').hidden||!S)return;YARD.loop=requestAnimationFrame(f);const dt=Math.min(.05,(now-last)/1000);last=now;drawYard(cv,dt)};YARD.loop=requestAnimationFrame(f)}
function yardSpots(){return [[120,215],[680,215],[400,230],[360,420],[440,420],[330,590],[150,395],[650,395],[300,575],[520,575],[90,580],[710,580]]}
function updateWalkers(dt){
  const ids=new Set(alive().map(s=>s.id));for(const k in YARD.walk)if(!ids.has(k))delete YARD.walk[k];
  const sp=yardSpots();
  for(const s of alive()){let w=YARD.walk[s.id];if(!w){const p=pick(sp);w=YARD.walk[s.id]={x:p[0]+R(-30,30),y:p[1]+R(-15,15),tx:0,ty:0,wait:R(0,3),face:Math.PI/2,walk:0,moving:false}}
    const hurt=s.hp<maxHp(s)*.5;
    if(w.wait>0){w.wait-=dt;w.moving=false;if(w.wait<=0){let p=pick(sp);if(hurt&&S.fac.infirmary){const pl=plotLayout().find(q=>q.k==='infirmary');if(pl)p=[pl.x+75,pl.y+140]}w.tx=p[0]+R(-35,35);w.ty=p[1]+R(-12,12)}}
    else{const dx=w.tx-w.x,dy=w.ty-w.y,d=Math.hypot(dx,dy);if(d<4){w.wait=R(2,6);w.face=Math.PI/2}else{const v=(hurt?28:48)*dt;w.x+=dx/d*Math.min(v,d);w.y+=dy/d*Math.min(v,d);w.face=Math.atan2(dy,dx);w.walk+=dt*7;w.moving=true}}}
}
function drawYard(cv,dt){
  if(cv.clientWidth&&Math.abs(cv.clientHeight-cv.clientWidth*YH/YW)>1)cv.style.height=(cv.clientWidth*YH/YW)+'px';
  const d=Math.min(window.devicePixelRatio||1,2),cw=cv.clientWidth,ch=cv.clientHeight;if(!cw)return;
  if(cv.width!==Math.round(cw*d)){cv.width=Math.round(cw*d);cv.height=Math.round(ch*d)}
  const c=cv.getContext('2d'),k=cw/YW;c.setTransform(d*k,0,0,d*k,0,0);YARD.t+=dt;const t=YARD.t;YARD.hits=[];YARD.k=k;
  updateWalkers(dt);
  // ground
  c.fillStyle='#94d066';c.fillRect(0,0,YW,YH);
  for(let i=0;i<60;i++){c.fillStyle='#a3dc74';c.beginPath();c.ellipse(hash(i,1)*YW,hash(i,2)*YH,20+hash(i,3)*20,10+hash(i,4)*8,hash(i,5)*3,0,6.3);c.fill()}
  rr(c,24,205,752,410,40);fs(c,'#e0c48e',3);
  c.fillStyle='#d4b57c';for(let i=0;i<40;i++){c.beginPath();c.arc(40+hash(i,7)*720,220+hash(i,8)*380,2+hash(i,9)*3,0,6.3);c.fill()}
  rr(c,360,200,80,420,10);fs(c,'#cba774',0);
  // trees outside
  for(const [x,y,s] of [[30,120,1.1],[760,110,1.2],[110,60,.9],[690,40,.85],[40,620,1],[770,630,1.1]])drawTree(c,{x,y,kind:'oak',s},t);
  // horde shadows beyond the fence when pressure is high
  if(S.horde>=55){const n=Math.floor((S.horde-50)/10)+1;for(let i=0;i<n;i++){const x=60+((i*173+t*6)%680),y=632;c.save();c.globalAlpha=.55;drawZombie(c,{x,y,r:10,face:-Math.PI/2,bob:t*4+i,moving:true,type:'hollow',hp:1,max:1,st:'chase'},t);c.restore()}}
  const L=[];
  L.push([200,()=>drawMainHouse(c,t)]);
  for(const p of plotLayout())L.push([p.y+p.h,()=>drawPlot(c,p,t)]);
  L.push([548,()=>{drawVan(c,{x:400,y:530,a:-Math.PI/2,hp:S.van.hp,horn:0},t);if(S.van.hp<100){bubbleY(c,400,484,`Van ${Math.round(S.van.hp)}%`)}YARD.hits.push({x:370,y:495,w:60,h:70,f:()=>yardVan()})}]);
  // campfire
  L.push([418,()=>{for(const [a,b] of [[-14,4],[14,4],[0,-6],[0,12]])ell(c,400+a,405+b,10,5,'#8a8a90',2);c.fillStyle='#ffb347';c.beginPath();c.moveTo(388,405);c.quadraticCurveTo(400,370-Math.sin(t*8)*6,412,405);c.fill();c.fillStyle='#ffe28a';c.beginPath();c.moveTo(394,405);c.quadraticCurveTo(400,386-Math.sin(t*9)*4,406,405);c.fill()}]);
  for(const s of alive()){const w=YARD.walk[s.id];L.push([w.y,()=>{drawPerson(c,w.x,w.y,s.look,{face:w.face,walk:w.walk,moving:w.moving,weapon:s.gear.melee,len:20,armor:s.gear.armor,bag:s.gear.bag,spec:s.spec,s:1.15});
    const tag=s.first+(s.spec?' · '+SPECS[s.spec].n:'');c.font='700 13px Fredoka, sans-serif';c.textAlign='center';const tw=c.measureText(tag).width+12;rr(c,w.x-tw/2,w.y-62,tw,18,9);fs(c,S.leader===s.id?'#ffe17a':s.ran?'#e6dccb':'#fff6e6',2);c.fillStyle=INK;c.fillText(tag,w.x,w.y-49);
    if(s.bl>0){circ(c,w.x+tw/2+2,w.y-53,6,'#9fd24a',2)}if(s.hp<maxHp(s)*.5){circ(c,w.x-tw/2-2,w.y-53,6,'#ef6f6c',2)}
    YARD.hits.push({x:w.x-20,y:w.y-64,w:40,h:80,f:()=>yardPerson(s),top:1})}]);}
  L.sort((a,b)=>a[0]-b[0]);for(const e of L)e[1]();
  drawPerimeter(c,t);
  // gate
  rr(c,368,598,64,22,6);fs(c,S.fac.fence>=2?'#8a6a4a':'#c9a878',2.5);
  c.font='700 13px Fredoka, sans-serif';c.textAlign='center';bubbleY(c,400,592,'To the map');YARD.hits.push({x:360,y:578,w:80,h:44,f:()=>ACT.tab('map')});
  // birds and fireflies
  if(YARD.birds.length<3&&Math.random()<.005)YARD.birds.push({x:-20,y:R(30,150),v:R(40,70)});
  c.strokeStyle=INK;c.lineWidth=2;for(const b of YARD.birds){b.x+=b.v*dt;const f=Math.sin(t*10+b.y)*5;c.beginPath();c.moveTo(b.x-8,b.y-f);c.quadraticCurveTo(b.x-3,b.y-3,b.x,b.y);c.quadraticCurveTo(b.x+3,b.y-3,b.x+8,b.y-f);c.stroke()}YARD.birds=YARD.birds.filter(b=>b.x<YW+30);
  c.fillStyle='rgba(255,170,90,.08)';c.fillRect(0,0,YW,YH);
}
function bubbleY(c,x,y,txt,fill='#fff6e6'){c.font='700 13px Fredoka, sans-serif';c.textAlign='center';const w=c.measureText(txt).width+14;rr(c,x-w/2,y-12,w,20,10);fs(c,fill,2);c.fillStyle=INK;c.fillText(txt,x,y+3)}
function drawPerimeter(c,t){
  const l=S.fac.fence,col=l>=3?'#9aa3ad':l>=2?'#a0703f':'#f6ead2';
  c.strokeStyle=INK;c.lineWidth=2;
  const post=(x,y)=>{if(l>=2){rr(c,x-7,y-24,14,28,3);fs(c,col,2);if(l>=3){c.fillStyle='#6c7480';c.fillRect(x-7,y-24,14,5)}}else{rr(c,x-4,y-18,8,22,3);fs(c,col,2)}};
  for(let x=24;x<=776;x+=l>=2?16:28)if(x<350||x>450)post(x,628);
  if(l===1||l===0){c.fillStyle=col;c.fillRect(24,612,326,5);c.fillRect(450,612,326,5)}
  for(let y=230;y<=620;y+=l>=2?16:28){post(14,y);post(786,y)}
  if(S.fac.tower){for(const x of [40,760]){rr(c,x-16,190,32,10,2);fs(c,'#8a5a32',2);for(const s of [-1,1]){c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(x+s*12,200);c.lineTo(x+s*14,250);c.stroke();c.strokeStyle='#a5703e';c.lineWidth=3;c.stroke()}rr(c,x-20,160,40,30,4);fs(c,'#c9915a',2.4);c.beginPath();c.moveTo(x-24,162);c.lineTo(x,140);c.lineTo(x+24,162);c.closePath();fs(c,'#c8553d',2.4)}}
}
function drawMainHouse(c,t){
  const b=S.base,x=280,y=40,w=240,h=150;
  if(b==='farm'){
    rr(c,x,y+50,w,h-50,6);fs(c,'#f4a7a0',3);c.beginPath();c.moveTo(x-16,y+56);c.lineTo(x+w/2,y-10);c.lineTo(x+w+16,y+56);c.closePath();fs(c,'#c8553d',3);
    c.strokeStyle='rgba(58,42,34,.25)';c.lineWidth=2;c.beginPath();for(let i=1;i<5;i++){c.moveTo(x+w/2-i*30,y-10+i*14);c.lineTo(x+w/2+i*30,y-10+i*14)}c.stroke();
    rr(c,x+w-60,y-4,20,34,2);fs(c,'#b5654a',2.4);
    if(Math.random()<.05)YARD.smoke=(YARD.smoke||[]).concat([{x:x+w-50,y:y-8,t:0}]);
    for(const [wx,wy] of [[x+24,y+76],[x+w-64,y+76]]){rr(c,wx,wy,40,32,3);fs(c,'#ffe7a8',2.4);c.strokeStyle=INK;c.beginPath();c.moveTo(wx+20,wy);c.lineTo(wx+20,wy+32);c.moveTo(wx,wy+16);c.lineTo(wx+40,wy+16);c.stroke()}
    rr(c,x+w/2-22,y+86,44,64,4);fs(c,'#8a5a32',2.6);circ(c,x+w/2+12,y+120,3,'#ffcf4a',1.5);
    rr(c,x-6,y+h-8,w+12,14,4);fs(c,'#c9915a',2.4);
  }else if(b==='coop'){
    rr(c,x-30,y+30,w+20,h-30,6);fs(c,'#f7d58a',3);c.beginPath();c.moveTo(x-40,y+36);c.quadraticCurveTo(x+w/2-20,y-30,x+w,y+36);c.closePath();fs(c,'#3f7cac',3);
    rr(c,x+w-6,y-10,56,h+10,24);fs(c,'#c0c4c8',3);c.strokeStyle='rgba(58,42,34,.35)';c.lineWidth=2;for(let yy=y+10;yy<y+h;yy+=18){c.beginPath();c.moveTo(x+w-4,yy);c.lineTo(x+w+48,yy);c.stroke()}
    rr(c,x+w/2-50,y+70,80,80,4);fs(c,'#b5652a',2.6);c.strokeStyle=INK;c.lineWidth=2.4;c.beginPath();c.moveTo(x+w/2-50,y+70);c.lineTo(x+w/2+30,y+150);c.moveTo(x+w/2+30,y+70);c.lineTo(x+w/2-50,y+150);c.stroke();
  }else{
    rr(c,x-60,y+30,w+120,h-30,6);fs(c,'#a7e1d6',3);rr(c,x-70,y+20,w+140,22,6);fs(c,'#3a9a8a',3);
    for(let i=0;i<6;i++){const dx=x-46+i*58;rr(c,dx,y+80,26,70,3);fs(c,['#e8604c','#f2b33d','#4f9be0'][i%3],2.4);rr(c,dx+30,y+70,20,20,3);fs(c,'#ffe7a8',2)}
    rr(c,x+w/2-50,y-26,100,40,8);fs(c,'#fff6e6',3);c.fillStyle=INK;c.font='700 18px Fredoka, sans-serif';c.textAlign='center';c.fillText('MOTEL',x+w/2,y);
  }
  for(const s of YARD.smoke||[]){s.t+=.016;s.y-=.5;c.fillStyle=`rgba(230,230,230,${.6-s.t*.2})`;c.beginPath();c.arc(s.x+Math.sin(s.t*2)*6,s.y,5+s.t*4,0,6.3);c.fill()}YARD.smoke=(YARD.smoke||[]).filter(s=>s.t<3);
  const lv=S.fac.beds;bubbleY(c,x+w/2,y+h+24,`${BASES[b].n} · Bunks Lv ${lv}`,'#ffe17a');
  YARD.hits.push({x:x-20,y:y-20,w:w+40,h:h+50,f:()=>yardFac('beds')});
}
function drawPlot(c,p,t){
  const cx=p.x+p.w/2,by=p.y+p.h-10;
  if(!p.k){c.save();c.setLineDash([10,7]);rr(c,p.x+8,p.y+20,p.w-16,p.h-26,14);c.fillStyle='rgba(255,246,230,.35)';c.fill();c.lineWidth=3;c.strokeStyle='rgba(58,42,34,.6)';c.stroke();c.restore();
    const pulse=1+Math.sin(t*3+p.i)*.06;c.save();c.translate(cx,p.y+p.h/2+8);c.scale(pulse,pulse);circ(c,0,0,22,'#ffbe5c',3);c.fillStyle=INK;c.fillRect(-10,-3,20,6);c.fillRect(-3,-10,6,20);c.restore();
    bubbleY(c,cx,p.y+p.h-2,'Build here');YARD.hits.push({x:p.x,y:p.y,w:p.w,h:p.h,f:()=>yardEmpty()});return}
  const lv=S.fac[p.k],building=S.build&&S.build.k===p.k;
  c.save();c.translate(cx,by);(FAC_ART[p.k]||FAC_ART.storage)(c,Math.max(1,lv),t);c.restore();
  if(building){for(const sx of [-60,60]){c.strokeStyle='#a5703e';c.lineWidth=4;c.beginPath();c.moveTo(cx+sx,by);c.lineTo(cx+sx,by-100);c.stroke()}c.lineWidth=3;for(const yy of [by-30,by-65,by-95]){c.beginPath();c.moveTo(cx-62,yy);c.lineTo(cx+62,yy);c.stroke()}
    const hm=Math.sin(t*10)*.6;c.save();c.translate(cx+40,by-104);c.rotate(hm);rr(c,-2,-2,4,18,2);fs(c,'#8a5a32',1.5);rr(c,-7,-6,14,7,2);fs(c,'#9aa3ad',1.5);c.restore()}
  const lab=FAC[p.k].n+(building?` · ${plural(S.build.left,'day')} left`:` Lv ${lv}`);
  bubbleY(c,cx,p.y+p.h+8,lab,building?'#ffd27a':'#fff6e6');
  YARD.hits.push({x:p.x,y:p.y,w:p.w,h:p.h+16,f:()=>yardFac(p.k)});
}
const FAC_ART={
  garden:(c,l,t)=>{rr(c,-66,-62,132,62,8);fs(c,'#a8743f',2.6);for(let r=0;r<3;r++){c.fillStyle='#8a5a32';c.fillRect(-60,-52+r*18,120,6);for(let i=0;i<(2+l*2);i++){const x=-54+i*(108/(1+l*2)),y=-54+r*18,s=Math.sin(t*2+i+r)*1.5;c.fillStyle=r===1?'#e8604c':'#6dbb52';c.beginPath();c.arc(x+s,y,4+l,0,6.3);c.fill();c.strokeStyle=INK;c.lineWidth=1.4;c.stroke()}}
    rr(c,46,-86,22,26,3);fs(c,'#7aa0c4',2);c.fillStyle='#fff';c.fillRect(52,-80,10,3)},
  kitchen:(c,l,t)=>{rr(c,-55,-80,110,80,5);fs(c,'#f7d58a',2.6);c.beginPath();c.moveTo(-64,-76);c.lineTo(0,-110);c.lineTo(64,-76);c.closePath();fs(c,'#d9963a',2.6);rr(c,-44,-50,34,26,3);fs(c,'#ffe7a8',2);rr(c,10,-46,32,46,3);fs(c,'#8a5a32',2);
    rr(c,30,-122,12,22,2);fs(c,'#b5654a',2);c.fillStyle='rgba(230,230,230,.6)';c.beginPath();c.arc(36+Math.sin(t*2)*4,-132-(t*12%20),6,0,6.3);c.fill();if(l>=2){rr(c,-66,-18,26,18,3);fs(c,'#5a6b7a',2)}},
  infirmary:(c,l,t)=>{c.beginPath();c.moveTo(-66,0);c.lineTo(-50,-80);c.lineTo(50,-80);c.lineTo(66,0);c.closePath();fs(c,'#fff6e6',2.6);c.beginPath();c.moveTo(-50,-80);c.lineTo(0,-104);c.lineTo(50,-80);c.closePath();fs(c,'#f2ece0',2.6);
    c.fillStyle='#e8573f';c.fillRect(-7,-72,14,40);c.fillRect(-20,-59,40,14);c.beginPath();c.moveTo(-14,0);c.lineTo(0,-28);c.lineTo(14,0);c.closePath();fs(c,'#cfe4ff',2);if(l>=2){rr(c,40,-30,26,30,3);fs(c,'#ef6f6c',2)}},
  workshop:(c,l,t)=>{rr(c,-62,-78,124,78,5);fs(c,'#9fd0f0',2.6);c.beginPath();c.moveTo(-70,-74);c.lineTo(70,-90);c.lineTo(70,-74);c.closePath();fs(c,'#5d6e8a',2.6);rr(c,-62,-78,124,8,2);fs(c,'#5d6e8a',2);
    rr(c,-50,-52,56,52,3);fs(c,'#6b4a2a',2);c.strokeStyle=INK;c.lineWidth=1.5;for(let y=-46;y<0;y+=8){c.beginPath();c.moveTo(-50,y);c.lineTo(6,y);c.stroke()}
    c.save();c.translate(34,-50);c.rotate(t*.8);c.fillStyle='#ffcf4a';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4;c.lineTo(Math.cos(a)*14,Math.sin(a)*14);c.lineTo(Math.cos(a+.39)*10,Math.sin(a+.39)*10)}c.closePath();fs(c,'#ffcf4a',2);circ(c,0,0,4,'#fff6e6',1.5);c.restore();
    rr(c,14,-20,46,10,2);fs(c,'#c9915a',2)},
  storage:(c,l,t)=>{rr(c,-60,-82,120,82,5);fs(c,'#e8604c',2.6);c.beginPath();c.moveTo(-68,-78);c.lineTo(-40,-108);c.lineTo(40,-108);c.lineTo(68,-78);c.closePath();fs(c,'#8a3a2a',2.6);
    rr(c,-26,-56,52,56,3);fs(c,'#f6ead2',2.4);c.strokeStyle=INK;c.lineWidth=2.2;c.beginPath();c.moveTo(-26,-56);c.lineTo(26,0);c.moveTo(26,-56);c.lineTo(-26,0);c.stroke();
    for(let i=0;i<l;i++){rr(c,36,-22-i*20,22,20,2);fs(c,'#d9a86a',2)}},
  tower:(c,l,t)=>{for(const s of [-1,1]){c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.moveTo(s*40,0);c.lineTo(s*22,-90);c.stroke();c.strokeStyle='#a5703e';c.lineWidth=4;c.stroke()}
    c.strokeStyle='#a5703e';c.lineWidth=3;c.beginPath();c.moveTo(-34,-30);c.lineTo(30,-62);c.moveTo(34,-30);c.lineTo(-30,-62);c.stroke();
    rr(c,-34,-118,68,30,4);fs(c,'#c9915a',2.6);c.beginPath();c.moveTo(-42,-116);c.lineTo(0,-144);c.lineTo(42,-116);c.closePath();fs(c,'#c8553d',2.6);if(l>=2){rr(c,-10,-140,20,10,2);fs(c,'#ffcf4a',2)}},
  fence:(c,l,t)=>{rr(c,-62,-70,30,70,3);fs(c,l>=3?'#9aa3ad':'#a0703f',2.6);rr(c,32,-70,30,70,3);fs(c,l>=3?'#9aa3ad':'#a0703f',2.6);rr(c,-36,-52,72,52,3);fs(c,'#8a5a32',2.6);
    c.strokeStyle=INK;c.lineWidth=2;for(let x=-24;x<36;x+=12){c.beginPath();c.moveTo(x,-52);c.lineTo(x,0);c.stroke()}for(const x of [-47,47]){c.beginPath();c.moveTo(x-15,-70);for(let i=0;i<4;i++)c.lineTo(x-15+i*10+5,-78),c.lineTo(x-15+i*10+10,-70);c.stroke()}},
  radio:(c,l,t)=>{rr(c,-50,-60,80,60,5);fs(c,'#d4b5ef',2.6);c.beginPath();c.moveTo(-58,-56);c.lineTo(-10,-84);c.lineTo(38,-56);c.closePath();fs(c,'#8a63c9',2.6);rr(c,-36,-40,26,20,3);fs(c,'#ffe7a8',2);
    c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(50,0);c.lineTo(50,-130);c.moveTo(38,-100);c.lineTo(62,-100);c.moveTo(42,-118);c.lineTo(58,-118);c.stroke();circ(c,50,-134,5,Math.sin(t*4)>0?'#ff5a4a':'#7a2a2a',2);
    c.strokeStyle='rgba(255,90,74,.5)';c.lineWidth=2;for(let i=1;i<3;i++){const r=((t*30)%30)+i*14;c.globalAlpha=1-r/60;c.beginPath();c.arc(50,-134,r,-2.4,-.7);c.stroke()}c.globalAlpha=1},
  training:(c,l,t)=>{rr(c,-66,-50,132,50,8);fs(c,'#e8d6a8',2.4);for(const x of [-34,30]){rr(c,x-3,-62,6,52,2);fs(c,'#8a5a32',2);c.save();c.translate(x,-70);c.rotate(Math.sin(t*3+x)*.1);rr(c,-12,-14,24,30,8);fs(c,'#c9a878',2.4);circ(c,0,-22,10,'#c9a878',2.4);c.restore()}c.strokeStyle=INK;c.lineWidth=2.2;c.beginPath();c.arc(0,-22,12,0,6.3);c.moveTo(4,-22);c.arc(0,-22,4,0,6.3);c.stroke()},
  generator:(c,l,t)=>{const on=hasPower();rr(c,-54,-56,108,56,8);fs(c,'#ffcf4a',2.6);rr(c,-44,-46,48,36,4);fs(c,'#5a6b7a',2);c.strokeStyle='#ffcf4a';c.lineWidth=2;for(let y=-40;y<-14;y+=7){c.beginPath();c.moveTo(-40,y);c.lineTo(0,y);c.stroke()}
    c.beginPath();c.moveTo(28,-50);c.lineTo(16,-28);c.lineTo(26,-28);c.lineTo(18,-8);c.lineTo(38,-34);c.lineTo(28,-34);c.lineTo(36,-50);c.closePath();fs(c,on?'#fff6e6':'#c9b49a',2);
    rr(c,30,-78,12,24,2);fs(c,'#3c3f4a',2);if(on){c.fillStyle='rgba(120,120,120,.5)';c.beginPath();c.arc(36+Math.sin(t*3)*3,-86-(t*16%16),5,0,6.3);c.fill()}},
};
function yardHit(e){
  const cv=$('#ycv');if(!cv)return;const r=cv.getBoundingClientRect(),k=YARD.k||1,x=(e.clientX-r.left)/k,y=(e.clientY-r.top)/k;
  const hs=YARD.hits.filter(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);if(!hs.length)return;
  const h=hs.find(q=>q.top)||hs[hs.length-1];sfx('pick');h.f();
}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='ycv')yardHit(e)});
function yardPerson(s){modal({t:esc(fullName(s)),h:survCard(s).replace('<div class="card">','<div class="card" style="box-shadow:none">'),btns:[{t:'Close',cls:'ghost'}]})}
function facInfo(k){const F=FAC[k],l=S.fac[k],nl=l+1,blk=buildBlock(k),need=F.req&&F.req[nl];
  let h=`<div class="fac"><div class="fic ${l?'':'off'}">${ic(F.ic)}</div><div><h4>${F.n}</h4><div class="lv">${Array.from({length:F.max},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</div></div><span></span><p>${l?`Now: ${F.eff(l)}.`:'Not built yet.'}${nl<=F.max?` Next: ${F.eff(nl)}. <span class="cost">${costTxt(facCost(k,nl))}, ${plural(facDays(k),'day')}</span>${need?` · needs a ${SPECS[need].n}`:''}`:' Fully upgraded.'}</p></div>`;
  if(S.build&&S.build.k===k)h+=`<button class="btn pri" data-a="rush" ${S.infl<rushCost()?'disabled':''}>${ic('star')}Rush it (${rushCost()} influence)</button>`;
  else if(nl<=F.max)h+=`<button class="btn ${blk?'':'pri'}" data-a="build" data-g="${k}" ${blk?'disabled':''}>${l?'Upgrade':'Build'}${blk?' · '+blk:''}</button>`;
  return h}
function yardFac(k){
  let h=facInfo(k);
  if(k==='beds')h+=`<p class="muted">${alive().length} of ${beds()} beds used. ${BASES[S.base].n}, ${BASES[S.base].where}. You can move to a bigger base from the Build tab.</p>`;
  if(k==='workshop'&&S.fac.workshop)h+=`<div class="radio"><button class="btn" data-a="craft" data-g="ammo" ${S.res.mats<3?'disabled':''}>${ic('ammo')} Make ammo<small>3 mats</small></button><button class="btn" data-a="craft" data-g="molo" ${S.res.fuel<2||S.res.mats<1?'disabled':''}>${ic('fire')} Molotovs<small>2 fuel + 1 mats</small></button></div><button class="btn sm" data-a="tab" data-g="gear">${ic('gear')}Weapon upgrades on the Gear tab</button>`;
  if(k==='infirmary'&&S.fac.infirmary)h+=`<button class="btn" data-a="craft" data-g="pk" ${S.res.meds<2?'disabled':''}>${ic('pill')} Make 3 painkillers (2 meds)</button>`;
  if(k==='radio'&&S.fac.radio)h+=`<div class="radio">${RADIO_CALLS.map((c,i)=>`<button class="btn" data-a="radio" data-g="${i}" ${S.infl<c.cost?'disabled':''}>${esc(c.n)}<small>${c.cost} influence</small></button>`).join('')}</div>`;
  modal({t:FAC[k].n,h,btns:[{t:'Close',cls:'ghost'}]});
}
function yardEmpty(){
  const ks=Object.keys(FAC).filter(k=>k!=='beds'&&S.fac[k]===0&&!(S.build&&S.build.k===k));
  const h=(S.build?`<p class="note bad">${ic('flag')}Busy building ${FAC[S.build.k].n.toLowerCase()}. One build at a time.</p>`:'<p>Pick what to build on this plot.</p>')+ks.map(k=>{const F=FAC[k],blk=buildBlock(k),need=F.req&&F.req[1];
    return `<div class="item"><div><b>${ic(F.ic)} ${F.n}</b><br><small>${F.eff(1)}. ${costTxt(facCost(k,1))}, ${plural(facDays(k),'day')}${need?` · needs a ${SPECS[need].n}`:''}</small></div><button class="btn sm ${blk?'':'pri'}" data-a="build" data-g="${k}" ${blk?'disabled':''}>${blk&&blk!=='Not enough supplies'?'Locked':'Build'}</button></div>`}).join('');
  modal({t:'Build on this plot',h:h||'<p>Everything is built.</p>',btns:[{t:'Close',cls:'ghost'}]});
}
function yardVan(){modal({t:'The van',h:`<div class="meter hp"><span>Van</span>${bar(S.van.hp,100)}<span class="v">${Math.round(S.van.hp)}%</span></div><p>Take the van to explore the open world, or pick a place on the map for a quick run. Fuel: ${S.res.fuel}.</p>`,btns:[{t:`${ic('car')} Explore by van`,cls:'pri',dis:S.res.fuel<1||S.van.hp<=0,fn:()=>{setTimeout(()=>ACT.explore(),0)}},{t:'Open the map',fn:()=>{setTimeout(()=>ACT.tab('map'),0)}},{t:'Close',cls:'ghost'}]})}
