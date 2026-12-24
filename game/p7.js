
/* ================= cartoon renderer ================= */
const INK='#3a2a22';
let CV,CX,GC=null,LC=null,MM=null,DPR=1,VW=0,VH=0;const CAM={x:0,y:0,z:1};
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fs(c,fill,lw=2.4){c.fillStyle=fill;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=INK;c.stroke()}}
function circ(c,x,y,r,fill,lw=2.4){c.beginPath();c.arc(x,y,r,0,Math.PI*2);fs(c,fill,lw)}
function ell(c,x,y,rx,ry,fill,lw=0){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);fs(c,fill,lw)}
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return `rgb(${r|0},${g|0},${b|0})`}
function hash(x,y){let h=x*374761393+y*668265263;h=(h^(h>>13))*1274126177;return ((h^(h>>16))>>>0)/4294967295}

/* ---- ground cache ---- */
const GS=()=>PREFS.quality==='light'?.5:1;
function rendererInit(){
  CV=$('#cv');CX=CV.getContext('2d');resize();
  const M=RUN.M,s=GS();GC=document.createElement('canvas');GC.width=Math.ceil(M.w*T*s);GC.height=Math.ceil(M.h*T*s);
  const g=GC.getContext('2d');g.scale(s,s);drawGround(g,M);
  RUN.tufts=[];if(PREFS.quality!=='light')for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++)if(M.t[j*M.w+i]===0&&hash(i,j)<.35)RUN.tufts.push({x:(i+hash(j,i))*T,y:(j+hash(i+7,j))*T,s:.7+hash(i+3,j)*.6,p:hash(i,j+5)*6});
  RUN.drops2=[];buildMinimap();
  LC=document.createElement('canvas');
  const o=tgt();CAM.x=o.x;CAM.y=o.y;
}
function resize(){if(!CV)return;DPR=Math.min(window.devicePixelRatio||1,PREFS.quality==='light'?1:2);VW=CV.clientWidth;VH=CV.clientHeight;CV.width=Math.round(VW*DPR);CV.height=Math.round(VH*DPR)}
window.addEventListener('resize',()=>{resize();if($('#title')&&!$('#title').hidden)titleResize()});
function drawGround(g,M){
  const W=M.w,H=M.h,RG=REGIONS[RUN.region];
  const grassA=RG.trees==='autumn'?'#b5c66a':RG.trees==='pine'?'#7fb768':'#94d066',grassB=RG.trees==='autumn'?'#c4cf72':RG.trees==='pine'?'#89c06f':'#9fd870';
  g.fillStyle=grassA;g.fillRect(0,0,W*T,H*T);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=M.t[j*W+i],x=i*T,y=j*T,h=hash(i,j);
    if(v===0){if(h<.5){g.fillStyle=grassB;g.beginPath();g.ellipse(x+16+h*10,y+16,14+h*8,9+h*5,h*3,0,6.3);g.fill()}}
    else if(v===6){g.fillStyle='#cfa874';g.fillRect(x,y,T,T);g.fillStyle='#b98f5c';g.fillRect(x+3,y+8+h*6,T-6,3);g.fillRect(x+3,y+22,T-6,3)}
    else if(v===1){g.fillStyle='#6f6a7c';g.fillRect(x,y,T,T);g.fillStyle='rgba(255,255,255,.05)';if(h<.3)g.fillRect(x+h*20,y+h*30,6,3)}
    else if(v===5){g.fillStyle='#5fb0e6';g.fillRect(x,y,T,T)}
    else if(v===3&&M.b[j*W+i]<0){g.fillStyle='#9a948a';g.fillRect(x,y,T,T)}
    else if(v===7){g.fillStyle='#d9d2c4';g.fillRect(x,y,T,T);g.fillStyle='#c4bcac';g.fillRect(x,y,T,1.5);g.fillRect(x,y,1.5,T);if(h<.12){g.fillStyle='rgba(90,80,70,.15)';g.fillRect(x+h*120,y+10,5,3)}}
    else if(v===8){g.fillStyle='#837f90';g.fillRect(x,y,T,T);g.fillStyle='rgba(255,255,255,.55)';if(i%4===0)g.fillRect(x,y+4,2,T-8);if(h<.2){g.fillStyle='rgba(40,35,50,.18)';g.beginPath();g.ellipse(x+16,y+16,8,5,h*9,0,6.3);g.fill()}}
    else if(v===2){const B=M.bld[M.b[j*W+i]];g.fillStyle=B&&B.big?'#e8dcc4':'#e6c999';g.fillRect(x,y,T,T);g.strokeStyle='rgba(120,80,40,.18)';g.lineWidth=1.5;g.beginPath();for(let k=0;k<4;k++){g.moveTo(x,y+k*8+4);g.lineTo(x+T,y+k*8+4)}g.stroke()}
  }
  // soft edges: grass bulging over roads and dirt, ink outlines on water and roads
  g.lineWidth=3;g.strokeStyle='rgba(58,42,34,.55)';g.lineCap='round';
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=M.t[j*W+i];if(v!==1&&v!==5)continue;const x=i*T,y=j*T;
    const edge=(a,b)=>{const u=tget(M,i+a,j+b);return u!==v&&u!==3&&!(v===1&&u===5)&&!(v===5&&u===1)&&!(v===1&&u===2)};
    g.beginPath();if(edge(0,-1)){g.moveTo(x,y);g.lineTo(x+T,y)}if(edge(0,1)){g.moveTo(x,y+T);g.lineTo(x+T,y+T)}if(edge(-1,0)){g.moveTo(x,y);g.lineTo(x,y+T)}if(edge(1,0)){g.moveTo(x+T,y);g.lineTo(x+T,y+T)}g.stroke();
    if(v===5&&hash(i,j)<.3){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.beginPath();g.moveTo(x+6,y+12);g.quadraticCurveTo(x+12,y+8,x+18,y+12);g.stroke();g.strokeStyle='rgba(58,42,34,.55)';g.lineWidth=3}
  }
  // road lines: dashes down the middle of 3- and 5-wide roads
  g.fillStyle='#f4d35e';
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){if(M.t[j*W+i]!==1)continue;
    const hv=tget(M,i,j-1)===1&&tget(M,i,j+1)===1&&tget(M,i,j-2)!==1&&tget(M,i,j+2)!==1&&tget(M,i-1,j)===1&&tget(M,i+1,j)===1;
    const vv=tget(M,i-1,j)===1&&tget(M,i+1,j)===1&&tget(M,i-2,j)!==1&&tget(M,i+2,j)!==1&&tget(M,i,j-1)===1&&tget(M,i,j+1)===1;
    if(hv&&!vv&&i%2===0)rr(g,i*T+4,j*T+14,22,4,2),g.fill();
    if(vv&&!hv&&j%2===0)rr(g,i*T+14,j*T+4,4,22,2),g.fill();
    if(REGIONS[RUN.region].type==='hwy'&&j===M.mainY+1&&i%2===0){rr(g,i*T+4,j*T+14,22,4,2);g.fill()}}
  // room floors, then walls with a painted face toward each room
  for(const B of M.bld){if(B.rooms)for(const r of B.rooms)drawRoomFloor(g,r,M);if(G3SKIP)continue;drawInteriorWalls(g,M,B);
    g.lineWidth=3;g.strokeStyle=INK;g.strokeRect(B.x*T+1.5,B.y*T+1.5,B.w*T-3,B.h*T-3);
    for(const [dx,dy] of B.doors){g.fillStyle='#9a6a3a';g.fillRect((dx-1)*T+4,(dy)*T-4,T*2-8,8)}}
  // fences
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(M.t[j*W+i]!==4||G3SKIP)continue;const x=i*T,y=j*T;
    g.fillStyle='#f6ead2';g.strokeStyle=INK;g.lineWidth=2;
    const hz=tget(M,i-1,j)===4||tget(M,i+1,j)===4;
    if(hz){rr(g,x,y+12,T,6,2);g.fill();g.stroke();for(const k of [6,22]){rr(g,x+k-3,y+4,7,22,3);g.fill();g.stroke()}}
    else{rr(g,x+13,y,6,T,2);g.fill();g.stroke();for(const k of [6,22]){rr(g,x+5,y+k-3,22,7,3);g.fill();g.stroke()}}}
  // decorations painted into the ground
  for(const d of M.deco){if(d.k==='flower'){g.fillStyle=d.c;g.beginPath();g.arc(d.x,d.y,2.2,0,6.3);g.fill()}
    else if(d.k==='rot'){g.fillStyle='rgba(150,60,150,.55)';g.beginPath();g.ellipse(d.x,d.y,14*d.s,9*d.s,d.x%3,0,6.3);g.fill();g.fillStyle='rgba(190,240,110,.7)';g.beginPath();g.arc(d.x+4,d.y-2,2.5*d.s,0,6.3);g.fill()}
    else if(d.k==='trash'&&G3SKIP===false){g.fillStyle=d.c;g.beginPath();g.ellipse(d.x,d.y,8*d.s,6*d.s,0,0,6.3);g.fill()}
    else if(d.k==='rug'){g.save();g.globalAlpha=.75;rr(g,d.x-20,d.y-13,40,26,8);fs(g,d.c,2);g.restore()}}
  if(M.home){const h=M.home;g.fillStyle='rgba(255,207,74,.35)';g.beginPath();g.arc(h.x,h.y,46,0,6.3);g.fill();g.setLineDash([8,6]);g.lineWidth=3;g.strokeStyle=INK;g.stroke();g.setLineDash([])}
}
function decal(x,y,c,r){if(!GC)return;const g=GC.getContext('2d');const s=GS();g.save();g.scale(s,s);g.globalAlpha=.55;g.fillStyle=c;for(let i=0;i<5;i++){g.beginPath();g.ellipse(x+R(-r,r)*.6,y+R(-r,r)*.4,R(r*.3,r*.7),R(r*.2,r*.45),R(0,3),0,6.3);g.fill()}g.restore()}
function buildMinimap(){
  const M=RUN.M,s=Math.min(2,160/M.w);MM=document.createElement('canvas');MM.width=Math.ceil(M.w*s);MM.height=Math.ceil(M.h*s);const g=MM.getContext('2d');
  const C={0:'#8fca62',1:'#5e5a6a',2:'#e8d6b4',3:'#c06a52',4:'#e8dcc0',5:'#5fb0e6',6:'#c9a26b',7:'#cfc7b8',8:'#8a8696'};
  for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++){g.fillStyle=C[M.t[j*M.w+i]];g.fillRect(i*s,j*s,s+.5,s+.5)}if(M.valley){g.fillStyle='#4c8f45';for(const o of M.solids)if(o.k==='tree')g.fillRect(o.x/T*s-.6,o.y/T*s-.6,1.6,1.6)}MM.s=s;
}

/* ---- people ---- */
function hairShape(c,x,y,r,look,back){
  c.fillStyle=look.hair;c.strokeStyle=INK;c.lineWidth=2.2;
  const hs=look.hs;
  if(back){if(hs===1){c.beginPath();c.ellipse(x,y+r*.05,r*1.16,r*.82,0,0,6.3);c.fill();c.stroke()}return}
  c.beginPath();
  if(hs===0){c.arc(x,y-r*.1,r*1.02,Math.PI*1.02,Math.PI*1.98);c.quadraticCurveTo(x+r*.3,y-r*.25,x-r*.9,y-r*.05)}
  else if(hs===1){c.arc(x,y-r*.05,r*1.05,Math.PI*.95,Math.PI*2.05);c.quadraticCurveTo(x,y-r*.5,x-r,y)}
  else if(hs===2){c.arc(x,y-r*.2,r*.98,Math.PI*1.08,Math.PI*1.92);c.closePath()}
  else if(hs===3){for(let k=0;k<6;k++){const a=Math.PI*(1.0+k*.2);c.moveTo(x+Math.cos(a)*r*.85+r*.32,y+Math.sin(a)*r*.85-r*.1);c.arc(x+Math.cos(a)*r*.85,y+Math.sin(a)*r*.85-r*.1,r*.36,0,6.3)}}
  else{c.arc(x,y-r*.05,r*1.02,Math.PI*1.0,Math.PI*2.0);c.closePath();c.moveTo(x+r*.35,y-r*1.15);c.arc(x,y-r*1.15,r*.38,0,6.3)}
  c.fill();c.stroke();
}
function drawHead(c,x,y,r,look,face,o={}){
  hairShape(c,x,y,r,look,true);
  circ(c,x,y,r,o.skin||look.skin,2.6);
  const fx=Math.cos(face),fy=Math.sin(face),up=fy<-.6;
  if(!up){const ox=fx*r*.3,oy=Math.max(0,fy)*r*.18+r*.12;
    if(o.zombie){c.fillStyle=o.eye||'#ff5a4a';for(const s of [-1,1]){c.beginPath();c.arc(x+ox+s*r*.34,y+oy-r*.05,r*.17,0,6.3);c.fill()}
      c.strokeStyle=INK;c.lineWidth=1.8;c.beginPath();c.moveTo(x+ox-r*.3,y+oy+r*.38);for(let k=0;k<4;k++)c.lineTo(x+ox-r*.3+k*r*.2,y+oy+r*(k%2?.3:.45));c.stroke();
      if(o.mouth){c.fillStyle='#4a1530';c.beginPath();c.ellipse(x+ox,y+oy+r*.42,r*.3,r*.26,0,0,6.3);c.fill()}}
    else{c.fillStyle=INK;for(const s of [-1,1]){c.beginPath();c.ellipse(x+ox+s*r*.33,y+oy-r*.05,r*.11,r*.16,0,0,6.3);c.fill()}
      c.fillStyle='#fff';for(const s of [-1,1]){c.beginPath();c.arc(x+ox+s*r*.33+r*.04,y+oy-r*.11,r*.045,0,6.3);c.fill()}
      c.fillStyle='rgba(240,110,110,.35)';for(const s of [-1,1]){c.beginPath();c.ellipse(x+ox+s*r*.55,y+oy+r*.2,r*.15,r*.09,0,0,6.3);c.fill()}
      c.strokeStyle=INK;c.lineWidth=1.6;c.beginPath();c.arc(x+ox,y+oy+r*.18,r*.18,.3,Math.PI-.3);c.stroke()}}
  if(!o.zombie)hairShape(c,x,y,r,look,false);
  else if(o.tuft){c.fillStyle=look.hair;c.beginPath();c.arc(x-r*.3,y-r*.8,r*.3,0,6.3);c.arc(x+r*.25,y-r*.85,r*.25,0,6.3);c.fill()}
  if(o.hat==='hard'){c.beginPath();c.arc(x,y-r*.25,r*1.02,Math.PI,0);c.lineTo(x+r*1.25,y-r*.2);c.lineTo(x-r*1.25,y-r*.2);c.closePath();fs(c,'#ffcf3a',2.2)}
  if(o.hat==='hood'){c.beginPath();c.arc(x,y,r*1.18,Math.PI*.85,Math.PI*2.15);c.arc(x,y,r*.92,Math.PI*2.1,Math.PI*.9,true);c.closePath();fs(c,'#4f8a48',2.2)}
}
function weaponShape(c,k,len){
  c.lineCap='round';
  if(GUNS[k]){const L=k==='rifle'||k==='shotgun'?26:k==='smg'?18:k==='crossbow'?20:14;rr(c,0,-3,L,6,2);fs(c,'#3c3f4a',2);if(k==='crossbow'){c.beginPath();c.moveTo(L-4,-10);c.quadraticCurveTo(L+2,0,L-4,10);c.lineWidth=2.5;c.strokeStyle='#7a4a26';c.stroke()}if(k==='rifle'||k==='shotgun'){rr(c,-6,-3.5,10,7,2);fs(c,'#8a5a2e',2)}return}
  const col={pipe:'#9aa3ad',bat:'#c98a4a',crowbar:'#c0392b',machete:'#d5dde3',axe:'#8a5a2e',sledge:'#7a5a3a'}[k]||'#999';
  c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.moveTo(0,0);c.lineTo(len,0);c.stroke();c.strokeStyle=col;c.lineWidth=4;c.stroke();
  if(k==='axe'){c.beginPath();c.moveTo(len-8,0);c.lineTo(len-2,-11);c.lineTo(len+5,-9);c.lineTo(len+2,2);c.closePath();fs(c,'#d64a3a',2)}
  if(k==='sledge'){rr(c,len-6,-8,14,16,3);fs(c,'#6c7480',2)}
  if(k==='bat'){c.beginPath();c.ellipse(len-6,0,9,4.5,0,0,6.3);fs(c,'#c98a4a',2)}
  if(k==='machete'){c.beginPath();c.moveTo(6,-2);c.lineTo(len+4,-5);c.lineTo(len,3);c.lineTo(6,3);c.closePath();fs(c,'#e3e9ee',2)}
}
function drawPerson(c,x,y,look,o={}){
  const face=o.face??Math.PI/2,s=o.s||1,walk=o.walk||0,fx=Math.cos(face),fy=Math.sin(face);
  c.save();c.translate(x,y);c.scale(s,s);
  ell(c,0,12,13,5,'rgba(0,0,0,.22)');
  const lg=o.moving?Math.sin(walk)*4:0;
  rr(c,-7,2+lg*.4,6,11-lg*.5,3);fs(c,look.pants,2);rr(c,1,2-lg*.4,6,11+lg*.5,3);fs(c,look.pants,2);
  const bagC=o.bag&&BAGS[o.bag]?BAGS[o.bag].col:'#8a6a44',bagS=o.bag?4+BAGS[o.bag].cap:4;
  const back=fy>-.3;
  const drawBag=()=>{rr(c,-bagS*.9-fx*2,-10-bagS*.3,bagS*1.8,bagS*1.5+6,4);fs(c,bagC,2)};
  if(back&&!o.nobag)drawBag();
  if(o.spec==='marksman'||o.spec==='brawler'){c.save();c.rotate(-.7);rr(c,-2,-22,4,26,2);fs(c,o.spec==='marksman'?'#4a3a2e':'#c98a4a',1.8);c.restore()}
  rr(c,-10,-12,20,17,7);fs(c,look.shirt,2.4);
  if(o.armor&&o.armor!=='clothes'){rr(c,-8,-11,16,14,5);fs(c,ARMOR[o.armor].col,2);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(-6,-9,5,3)}
  if(o.spec==='cook'){rr(c,-6,-6,12,12,3);fs(c,'#fff',1.8)}
  if(o.spec==='mechanic'){c.fillStyle='#6b4a2a';c.fillRect(-10,1,20,4);c.fillStyle='#c0c4c8';c.fillRect(4,0,3,7)}
  if(o.spec==='medic'){c.fillStyle='#fff';c.fillRect(-12,-9,5,6);c.fillStyle='#e8573f';c.fillRect(-10.5,-8.5,2,5);c.fillRect(-12,-7,5,2)}
  if(!back&&!o.nobag)drawBag();
  // arms and weapon
  const wa=o.swing>0?face-1.4+(1-o.swing/.22)*2.8:face;
  if(o.weapon){c.save();c.translate(fx*4,-4+fy*2);c.rotate(wa);weaponShape(c,o.weapon,o.len||22);circ(c,0,0,4,look.skin,2);c.restore()}
  else if(o.wave){c.save();c.translate(8,-8);c.rotate(-1.2+Math.sin(o.wave)*.5);rr(c,-2,-12,5,13,2.5);fs(c,look.skin,2);c.restore()}
  circ(c,-9,-2,3.6,look.skin,2);if(!o.weapon)circ(c,9,-2,3.6,look.skin,2);
  drawHead(c,0,-22,12,look,face,{hat:o.spec==='engineer'?'hard':o.spec==='scout'?'hood':null});
  if(o.hurt>0){c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(255,60,60,${o.hurt*1.6})`;c.fillRect(-20,-40,40,56);c.globalCompositeOperation='source-over'}
  c.restore();
}
const ZLOOK={hollow:['#9fb58a','#6c6f8a','#4e4a5c'],runner:['#a9b98f','#b45e4a','#4d4a3c'],brute:['#8fa47e','#5d6e8a','#3c3a44'],howler:['#b3b88f','#8a5d9a','#4b3b4c'],swell:['#a8c27a','#b8a46a','#57503a'],creeper:['#8a9e7f','#55604a','#3d4436'],plated:['#93a088','#7a8290','#3c3f48'],stalker:['#8e9c86','#2f3340','#2a2a32'],rotten:['#8fb35a','#6a7a3a','#3e4a2a'],plague:['#9fc25a','#5e7a3a','#3e4a2a'],spitter:['#a6c084','#7a8a3a','#45503a'],juggernaut:['#8c9a80','#3a4a5a','#2a3038']};
function drawZombie(c,z,t){
  const Z=ZLOOK[z.type],s=z.r/12,face=z.face,fx=Math.cos(face),fy=Math.sin(face),walk=z.bob;
  c.save();c.translate(z.x,z.y);
  if(z.elite){const g=c.createRadialGradient(0,-8,4,0,-8,z.r*2.4);g.addColorStop(0,'rgba(255,207,74,.45)');g.addColorStop(1,'rgba(255,207,74,0)');c.fillStyle=g;c.beginPath();c.arc(0,-8,z.r*2.4,0,6.3);c.fill()}
  if(z.boss){const g=c.createRadialGradient(0,-8,4,0,-8,z.r*2.6);g.addColorStop(0,'rgba(160,230,70,.45)');g.addColorStop(1,'rgba(160,230,70,0)');c.fillStyle=g;c.beginPath();c.arc(0,-8,z.r*2.6,0,6.3);c.fill()}
  if(z.sleep||z.type==='creeper'&&!z.moving&&z.st!=='chase'){c.scale(s,s);ell(c,0,4,16,6,'rgba(0,0,0,.2)');rr(c,-14,-4,26,11,5);fs(c,Z[1],2.2);drawHead(c,13,0,9,{skin:Z[0],hair:Z[2],hs:2},face,{zombie:1,skin:Z[0]});c.restore();return}
  const lean=z.type==='runner'||z.type==='stalker'?.18:0;c.scale(s,s);
  ell(c,0,12,13,5,'rgba(0,0,0,.22)');
  const lg=z.moving?Math.sin(walk)*4:0;
  rr(c,-7,2+lg*.4,6,11-lg*.5,3);fs(c,Z[2],2);rr(c,1,2-lg*.4,6,11+lg*.5,3);fs(c,Z[2],2);
  c.rotate(lean*Math.sign(fx||1));
  const bw=z.type==='swell'?26:z.type==='brute'||z.type==='juggernaut'?22:20;
  if(z.type==='swell'){c.beginPath();c.ellipse(0,-4,14,13,0,0,6.3);fs(c,'#b9cf78',2.4);c.fillStyle='#d8e89a';for(const [a,b] of [[-5,-8],[6,-2],[-2,4]]){c.beginPath();c.arc(a,b,2.6,0,6.3);c.fill()}}
  else{rr(c,-bw/2,-12,bw,17,7);fs(c,Z[1],2.4);c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.moveTo(-bw/2+3,4);c.lineTo(-2,-2);c.lineTo(3,5);c.fill()}
  if(z.type==='plated'||z.type==='juggernaut'){rr(c,-9,-11,18,14,4);fs(c,'#9aa4b0',2);c.strokeStyle=INK;c.lineWidth=1.5;c.beginPath();c.moveTo(-9,-4);c.lineTo(9,-4);c.stroke()}
  if(z.type==='rotten'||z.type==='plague'){c.fillStyle='#9fd24a';for(let k=0;k<3;k++){c.beginPath();c.arc(-6+k*6,-2+((k*7)%5),2.4,0,6.3);c.fill()}}
  if(z.type==='spitter'){c.beginPath();c.ellipse(0,-12,7,5,0,0,6.3);fs(c,'#b7e05a',2)}
  // arms reaching forward
  const reach=z.lunge>0?10:6,ax=fx*reach,ay=fy*reach*.6;
  c.strokeStyle=INK;c.lineWidth=7;c.lineCap='round';
  for(const sd of [-1,1]){c.beginPath();c.moveTo(sd*8,-6);c.lineTo(sd*8+ax+sd*2,-6+ay+Math.sin(walk+sd)*2);c.stroke()}
  c.strokeStyle=Z[0];c.lineWidth=4;for(const sd of [-1,1]){c.beginPath();c.moveTo(sd*8,-6);c.lineTo(sd*8+ax+sd*2,-6+ay+Math.sin(walk+sd)*2);c.stroke()}
  const hr=z.type==='brute'||z.type==='juggernaut'||z.type==='plague'?10:11;
  drawHead(c,fx*1.5,-22,hr,{skin:Z[0],hair:Z[2]},face,{zombie:1,skin:Z[0],eye:z.elite?'#ffcf4a':z.type==='howler'?'#fff27a':'#ff5a4a',mouth:z.type==='howler'||z.type==='spitter',tuft:1});
  if(z.type==='juggernaut'){c.beginPath();c.arc(fx*1.5,-25,hr*1.05,Math.PI,0);fs(c,'#4a5868',2)}
  if(z.ht>0){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,255,255,.7)';c.fillRect(-30,-45,60,62);c.globalCompositeOperation='source-over'}
  c.restore();
  if(z.hp<z.max||z.boss){const w=z.r*2.4;rr(c,z.x-w/2,z.y-z.r*3.2,w,5,2.5);fs(c,'#3a2a22',0);c.fillStyle=z.boss?'#9fd24a':z.elite?'#ffcf4a':'#ef6f6c';c.fillRect(z.x-w/2+1,z.y-z.r*3.2+1,(w-2)*Math.max(0,z.hp/z.max),3)}
}
function drawVan(c,v,t){
  c.save();c.translate(v.x,v.y);ell(c,0,8,34,16,'rgba(0,0,0,.25)');c.rotate(v.a);
  const wreck=v.hp<=0;
  for(const [a,b] of [[-17,-17],[14,-17],[-17,17],[14,17]]){rr(c,a-6,b-4,12,8,3);fs(c,'#2b2b33',2)}
  rr(c,-30,-17,60,34,10);fs(c,wreck?'#7d7a74':'#f2e7cf',2.8);
  rr(c,-28,-15,40,30,8);fs(c,wreck?'#6a6a68':'#4fb3a6',0);
  rr(c,12,-14,13,28,5);fs(c,'#9fd6f0',2.2);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(15,-11,3,10);
  c.strokeStyle=INK;c.lineWidth=2;for(const y of [-8,0,8]){c.beginPath();c.moveTo(-24,y);c.lineTo(4,y);c.stroke()}
  rr(c,-22,-11,18,22,3);c.strokeStyle='rgba(58,42,34,.6)';c.stroke();
  c.fillStyle='#ffe28a';c.fillRect(28,-14,4,6);c.fillRect(28,8,4,6);
  if(v.horn>.8){c.strokeStyle='#ffcf4a';c.lineWidth=3;for(let k=1;k<4;k++){c.beginPath();c.arc(30,0,k*9,-.7,.7);c.stroke()}}
  c.restore();
}
function drawCar(c,s){
  c.save();c.translate(s.x,s.y);ell(c,0,7,30,14,'rgba(0,0,0,.22)');c.rotate(s.a||0);
  const col=s.col||'#888',dull=s.wreck||(s.cont&&s.cont.searched);
  for(const [a,b] of [[-15,-15],[12,-15],[-15,15],[12,15]]){rr(c,a-5,b-4,10,8,3);fs(c,'#2b2b33',2)}
  rr(c,-27,-15,54,30,9);fs(c,dull?shade(col,-.35):col,2.6);
  rr(c,-12,-12,22,24,6);fs(c,dull?'#4b5560':'#9fd6f0',2);
  c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-20,-12,6,4);
  if(s.wreck){c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(-6,-10);c.lineTo(0,0);c.lineTo(-4,8);c.stroke()}
  c.restore();
}
const CONT_DRAW={
  fridge:(c,o)=>{rr(c,-11,-24,22,32,4);fs(c,o?'#d7dee3':'#f4f8fa');c.fillStyle=INK;c.fillRect(6,-18,2.5,8);c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(-11,-10);c.lineTo(11,-10);c.stroke()},
  medcab:(c,o)=>{rr(c,-12,-18,24,24,4);fs(c,o?'#e5e5e5':'#fff');c.fillStyle='#e8573f';c.fillRect(-2.5,-13,5,14);c.fillRect(-7,-8.5,14,5)},
  cabinet:(c,o)=>{rr(c,-13,-18,26,24,4);fs(c,o?'#a8794b':'#c9915a');c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(0,-18);c.lineTo(0,6);c.stroke();circ(c,-3,-6,1.6,INK,0);circ(c,3,-6,1.6,INK,0)},
  desk:(c,o)=>{rr(c,-16,-12,32,18,4);fs(c,o?'#a9784a':'#d29a5e');rr(c,-10,-16,12,7,2);fs(c,'#f6f0e2',1.8)},
  locker:(c,o)=>{rr(c,-12,-26,24,32,4);fs(c,o?'#6e86a0':'#86a3c4');c.strokeStyle=INK;c.lineWidth=1.8;for(const y of [-21,-17,-13]){c.beginPath();c.moveTo(-6,y);c.lineTo(6,y);c.stroke()}},
  guncase:(c,o)=>{rr(c,-16,-12,32,18,4);fs(c,o?'#3f5a3a':'#567a4a');rr(c,-3,-6,6,6,1.5);fs(c,'#ffcf4a',1.5)},
  crate:(c,o)=>{rr(c,-13,-16,26,24,3);fs(c,o?'#b08655':'#d9a86a');c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(-13,-16);c.lineTo(13,8);c.moveTo(13,-16);c.lineTo(-13,8);c.stroke()},
  pallet:(c,o)=>{for(const y of [-10,-3,4]){rr(c,-16,y,32,5,2);fs(c,o?'#ad8458':'#d6aa72',1.8)}if(!o){rr(c,-10,-18,20,9,2);fs(c,'#9aa3ad',1.8)}},
  toolbox:(c,o)=>{rr(c,-13,-10,26,15,3);fs(c,o?'#a83c30':'#e2513f');c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(-6,-10);c.lineTo(-6,-15);c.lineTo(6,-15);c.lineTo(6,-10);c.stroke()},
  dumpster:(c,o)=>{rr(c,-20,-18,40,26,4);fs(c,o?'#3c6b4c':'#4f8f62');rr(c,-21,-21,42,7,3);fs(c,'#3e7350',2)},
  shelf:(c,o)=>{rr(c,-15,-24,30,30,3);fs(c,'#b98a58');for(const y of [-16,-6]){c.fillStyle=INK;c.fillRect(-15,y,30,2)}if(!o){c.fillStyle='#ef6f6c';c.fillRect(-11,-22,6,6);c.fillStyle='#6fb3e8';c.fillRect(-2,-22,5,6);c.fillStyle='#f2c443';c.fillRect(5,-12,7,6);c.fillStyle='#7cc35a';c.fillRect(-10,-12,6,6)}},
};
function contGlint(k){const C=CONT[k];if(k==='guncase'||k==='locker')return '#ffcf4a';if(!C.main)return '#fff';let b=null,v=-1;for(const r in C.main)if(C.main[r]>v){v=C.main[r];b=r}return RES_C[b]}
function drawCont(c,o,t){
  if(o.kind==='car'){drawCar(c,{x:o.x,y:o.y,a:o.a,col:o.col,cont:o})}
  else{c.save();c.translate(o.x,o.y);ell(c,0,8,15,5,'rgba(0,0,0,.2)');CONT_DRAW[o.kind](c,o.searched&&!(o.items&&o.items.length));c.restore()}
  const live=!o.searched||(o.items&&o.items.length);
  if(live){const g=o.story?'#cfe4ff':o.searched?'#fff':contGlint(o.kind),p=(Math.sin(t*4+o.x)+1)/2;c.save();c.translate(o.x+10,o.y-26);c.rotate(t*1.5);c.globalAlpha=.55+p*.45;c.fillStyle=g;c.strokeStyle=INK;c.lineWidth=1.5;c.beginPath();for(let k=0;k<8;k++){const r=k%2?2.2:6+p*2;c.lineTo(Math.cos(k*Math.PI/4)*r,Math.sin(k*Math.PI/4)*r)}c.closePath();c.fill();c.stroke();c.restore()}
}
function drawTree(c,s,t){
  const k=s.kind,sc=s.s||1,sway=Math.sin(t*1.3+s.x*.01)*1.5;
  c.save();c.translate(s.x,s.y);c.scale(sc,sc);ell(c,4,6,20,8,'rgba(0,0,0,.22)');
  rr(c,-4,-14,8,20,3);fs(c,'#8a5a32',2.2);
  if(k==='pine'){for(let i=0;i<3;i++){const y=-16-i*12,w=20-i*5;c.beginPath();c.moveTo(-w+sway*.5,y+8);c.lineTo(sway,y-14);c.lineTo(w+sway*.5,y+8);c.closePath();fs(c,i%2?'#2f7a4f':'#3b8f5b',2.4)}}
  else{const col=k==='autumn'?pick2(s,['#e8893a','#d9592f','#f0b23e']):pick2(s,['#5daa4a','#4f9a44','#6dbb52']);
    c.beginPath();c.moveTo(3+sway,-26);c.arc(-10+sway,-26,13,0,6.3);c.moveTo(23+sway,-26);c.arc(10+sway,-26,13,0,6.3);c.moveTo(15+sway,-38);c.arc(sway,-38,15,0,6.3);c.lineWidth=5.5;c.strokeStyle=INK;c.stroke();c.fillStyle=col;c.fill();
    c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.arc(-4+sway,-42,5,0,6.3);c.fill()}
  c.restore();
}
function pick2(o,a){if(o._c==null)o._c=a[Math.floor(hash(o.x|0,o.y|0)*a.length)];return o._c}
function drawNest(c,N,t){
  const s=N.s,p=Math.sin(N.pulse)*.06+1;
  c.save();c.translate(N.x,N.y);c.scale(s*p,s*p);
  ell(c,0,8,26,10,'rgba(40,0,30,.3)');
  c.strokeStyle='#5a2a4a';c.lineWidth=4;for(let k=0;k<6;k++){const a=k*1.05+.3;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(Math.cos(a)*18,Math.sin(a)*10+6,Math.cos(a)*30,Math.sin(a)*14+4);c.stroke()}
  c.beginPath();c.moveTo(5,-6);c.arc(-8,-6,13,0,6.3);c.moveTo(21,-5);c.arc(9,-5,12,0,6.3);c.moveTo(14,-16);c.arc(0,-16,14,0,6.3);c.lineWidth=5.6;c.strokeStyle=INK;c.stroke();c.fillStyle=N.mother?'#8a3a8a':'#a04a7a';c.fill();
  c.fillStyle=N.mother?'#b8f05a':'#d6ff7a';for(const [a,b,r] of [[-8,-10,3.5],[6,-4,3],[2,-20,4],[-2,-2,2.4]]){c.globalAlpha=.6+Math.sin(N.pulse*2+a)*.4;c.beginPath();c.arc(a,b,r,0,6.3);c.fill()}c.globalAlpha=1;
  if(N.hit>0){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,255,255,.6)';c.fillRect(-30,-35,60,50);c.globalCompositeOperation='source-over'}
  c.restore();
  const w=50*s;rr(c,N.x-w/2,N.y-44*s,w,6,3);fs(c,INK,0);c.fillStyle='#b24ad1';c.fillRect(N.x-w/2+1,N.y-44*s+1,(w-2)*N.hp/N.max,4);
}
function drawDrop(c,d,t){const y=d.y-6+Math.sin(t*3+d.bob)*3,col=itemCol(d.it);
  const g=c.createRadialGradient(d.x,y,2,d.x,y,22);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.arc(d.x,y,22,0,6.3);c.fill();
  ell(c,d.x,d.y+6,8,3,'rgba(0,0,0,.25)');rr(c,d.x-8,y-8,16,14,3);fs(c,col,2.2);c.fillStyle=INK;c.fillRect(d.x-8,y-3,16,2);
  if(d.it.k==='gear'&&RUN.who){const b=isBetter(d.it.g),w2=gearScore(d.it.g)<gearScore(RUN.who.gear[slotOf(d.it.g)])-1e-6;c.font='700 12px Fredoka, sans-serif';c.textAlign='center';const txt=GEAR(d.it.g).n+(b?' ▲':w2?' ▼':' =');const tw=c.measureText(txt).width+12;rr(c,d.x-tw/2,y-34,tw,18,9);fs(c,b?'#c7ef9e':w2?'#ffd0c6':'#fff6e6',2);c.fillStyle=INK;c.fillText(txt,d.x,y-21)}}
function drawFlare(c,x,y,t){circ(c,x,y+4,5,'#c0392b',2);for(let i=0;i<2;i++){c.fillStyle=pick(['#ffdf6a','#ff7a3a','#fff']);c.beginPath();c.arc(x+R(-3,3),y-2+R(-4,2),R(2,4),0,6.3);c.fill()}
  if(Math.random()<.3&&RUN)part(x,y-4,'#ff7a3a',1,{k:'spark',v0:20,v1:60,g:-40})}

/* ---- the frame ---- */
const TINT={morning:'rgba(255,190,150,.13)',midday:null,dusk:'rgba(140,70,120,.28)',night:'rgba(30,40,90,.25)'};
function drawFrame(t,dt){
  const c=CX,M=RUN.M,P=RUN.P,o=tgt();
  const zoom=clamp(Math.min(VW,VH)/380,.88,1.6)*(RUN.inVan?.82:1);CAM.z+=(zoom-CAM.z)*Math.min(1,dt*3);
  const lead=RUN.inVan?RUN.car.spd*.35:0;
  const tx=o.x+(RUN.inVan?Math.cos(RUN.car.a)*lead:0),ty=o.y+(RUN.inVan?Math.sin(RUN.car.a)*lead:0);
  CAM.x+=(tx-CAM.x)*Math.min(1,dt*6);CAM.y+=(ty-CAM.y)*Math.min(1,dt*6);
  const z=CAM.z,hw=VW/2/z,hh=VH/2/z;
  CAM.x=clamp(CAM.x,Math.min(hw,M.w*T/2),Math.max(M.w*T-hw,M.w*T/2));CAM.y=clamp(CAM.y,Math.min(hh,M.h*T/2),Math.max(M.h*T-hh,M.h*T/2));
  const sx=RUN.shake?R(-RUN.shake,RUN.shake):0,sy=RUN.shake?R(-RUN.shake,RUN.shake):0;
  c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#2a3a2a';c.fillRect(0,0,VW,VH);
  c.setTransform(DPR*z,0,0,DPR*z,DPR*(VW/2-(CAM.x+sx)*z),DPR*(VH/2-(CAM.y+sy)*z));
  const x0=CAM.x-hw-64,x1=CAM.x+hw+64,y0=CAM.y-hh-80,y1=CAM.y+hh+80,inV=(x,y)=>x>x0&&x<x1&&y>y0&&y<y1;
  const gs=GS(),gx=Math.max(0,x0),gy=Math.max(0,y0),gw=Math.min(M.w*T,x1)-gx,gh=Math.min(M.h*T,y1)-gy;
  if(gw>0&&gh>0)c.drawImage(GC,gx*gs,gy*gs,gw*gs,gh*gs,gx,gy,gw,gh);
  // which building is the player in
  const ptx=Math.floor(P.x/T),pty=Math.floor(P.y/T),pb=RUN.inVan?-1:M.b[pty*M.w+ptx];RUN.inB=pb;
  // water shimmer and grass tufts
  if(RUN.tufts){c.strokeStyle='#6fb34c';c.lineWidth=2;c.lineCap='round';c.beginPath();for(const u of RUN.tufts){if(!inV(u.x,u.y))continue;const w=Math.sin(t*2+u.p+u.x*.02)*3*u.s;for(const k of [-4,0,4]){c.moveTo(u.x+k,u.y);c.lineTo(u.x+k*1.3+w,u.y-8*u.s)}}c.stroke()}
  for(const d of M.deco){if(!inV(d.x,d.y))continue;if(d.k==='bush'){c.beginPath();c.moveTo(d.x+2*d.s,d.y);c.arc(d.x-6*d.s,d.y,8*d.s,0,6.3);c.moveTo(d.x+14*d.s,d.y);c.arc(d.x+6*d.s,d.y,8*d.s,0,6.3);c.moveTo(d.x+9*d.s,d.y-6*d.s);c.arc(d.x,d.y-6*d.s,9*d.s,0,6.3);c.lineWidth=4.4;c.strokeStyle=INK;c.stroke();c.fillStyle='#5aa648';c.fill()}
    else if(d.k==='table'){rr(c,d.x-12,d.y-8,24,16,4);fs(c,'#c9915a',2)}else if(d.k==='plant'){circ(c,d.x,d.y,5,'#b06a3a',1.8);circ(c,d.x,d.y-7,7,'#5daa4a',1.8)}}
  // fire and gas on the ground
  for(const f of RUN.fires){const g=c.createRadialGradient(f.x,f.y,4,f.x,f.y,f.r);g.addColorStop(0,'rgba(255,190,80,.6)');g.addColorStop(1,'rgba(255,90,30,0)');c.fillStyle=g;c.beginPath();c.arc(f.x,f.y,f.r,0,6.3);c.fill()}
  for(const g2 of RUN.gas){c.fillStyle=`rgba(170,210,80,${.25*Math.min(1,g2.t)})`;c.beginPath();c.arc(g2.x,g2.y,g2.r,0,6.3);c.fill()}
  for(const r of RUN.rings){c.strokeStyle=r.c||'rgba(255,255,255,.5)';c.globalAlpha=Math.min(1,r.t*1.5)*.6;c.lineWidth=3;c.beginPath();c.arc(r.x,r.y,r.r,0,6.3);c.stroke();c.globalAlpha=1}
  // low furniture: rugs first, then everything flat
  if(M.furn){if(M._fv!==M.furn){M._fv=M.furn;M.fLow=M.furn.filter(f=>!f.tall).sort((a,b)=>(b.flat?1:0)-(a.flat?1:0)||a.y-b.y);M.fTall=M.furn.filter(f=>f.tall)}
    for(const f of M.fLow)if(f.x+f.w>x0&&f.x<x1&&f.y+f.h>y0&&f.y<y1)drawFurn(c,f,t)}
  // y-sorted world
  const L=[];const hiddenIn=()=>false;
  if(M.fTall)for(const f of M.fTall)if(f.x+f.w>x0&&f.x<x1&&f.y+f.h>y0&&f.y-40<y1)L.push([f.y+f.h-2,()=>drawFurn(c,f,t)]);
  for(const s of M.solids){if(!inV(s.x,s.y))continue;if(s.cont||s.nest||s.furn)continue;L.push([s.y,s.k==='tree'?()=>drawTree(c,s,t):s.k==='car'?()=>drawCar(c,s):s.k==='sign'?()=>drawSign(c,s):s.k==='lamp'?()=>{rr(c,s.x-2,s.y-56,4,58,2);fs(c,'#4a4f5c',1.5);circ(c,s.x,s.y-58,5,'#ffe9a8',1.5)}:s.k==='barricade'?()=>{rr(c,s.x-20,s.y-14,40,8,2);fs(c,'#f2f2ee',2);c.fillStyle='#e8573f';c.fillRect(s.x-5,s.y-13,10,6)}:(s.k==='wtower'||s.k==='mast'||s.k==='ftower')?()=>{c.strokeStyle='#6a707a';c.lineWidth=3;c.beginPath();c.moveTo(s.x-14,s.y);c.lineTo(s.x-8,s.y-90);c.moveTo(s.x+14,s.y);c.lineTo(s.x+8,s.y-90);c.stroke();rr(c,s.x-20,s.y-120,40,32,6);fs(c,s.k==='wtower'?'#9fb2c6':s.k==='ftower'?'#c9a06a':'#e8573f',2.5)}:s.k==='tank'?()=>{ell(c,s.x,s.y+4,s.r,s.r*.45,'rgba(0,0,0,.2)');rr(c,s.x-s.r,s.y-46,s.r*2,48,6);fs(c,'#c9cfd4',2.5);ell(c,s.x,s.y-46,s.r,s.r*.4,'#e2e6ea');c.strokeStyle=INK;c.lineWidth=2;c.stroke()}:s.k==='fountain'?()=>{ell(c,s.x,s.y,s.r,s.r*.6,'#c9c2b0');c.strokeStyle=INK;c.lineWidth=2.5;c.stroke();ell(c,s.x,s.y-2,s.r-6,(s.r-6)*.6,'#5fb0e6');rr(c,s.x-4,s.y-22,8,20,3);fs(c,'#c9c2b0',2)}:s.k==='barrel'?()=>{rr(c,s.x-10,s.y-18,20,24,4);fs(c,'#5a6b7a');for(let i=0;i<3;i++){c.fillStyle=pick(['#ffdf6a','#ff7a3a','#ffb347']);c.beginPath();c.arc(s.x+R(-5,5),s.y-20-R(0,8),R(3,6),0,6.3);c.fill()}}:null])}
  for(const sh of M.shells||[]){const bx=sh.x*T,by=sh.y*T,bw=sh.w*T,bh=sh.h*T;if(bx>x1||bx+bw<x0||by-140>y1||by+bh<y0)continue;L.push([by+bh-2,()=>drawShell(c,sh,t)])}
  for(const k of M.conts){if(!inV(k.x,k.y)||hiddenIn(k.bid))continue;L.push([k.y,()=>drawCont(c,k,t)])}
  for(const N of RUN.nests){if(!inV(N.x,N.y)||hiddenIn(bAt(N.x,N.y)))continue;L.push([N.y,()=>drawNest(c,N,t)])}
  for(const d of RUN.drops){if(!inV(d.x,d.y)||hiddenIn(bAt(d.x,d.y)))continue;L.push([d.y,()=>drawDrop(c,d,t)])}
  for(const n of RUN.npcs||[]){if(!inV(n.x,n.y)||hiddenIn(bAt(n.x,n.y)))continue;n.wave+=dt*4;L.push([n.y,()=>{drawPerson(c,n.x,n.y,n.s.look,{face:Math.atan2(P.y-n.y,P.x-n.x),wave:n.wave,bag:n.s.gear.bag});bubble(c,n.x,n.y-48,n.req?'Help!':'Hey!',t)}])}
  for(const zz of RUN.zs){if(!inV(zz.x,zz.y)||hiddenIn(bAt(zz.x,zz.y)))continue;L.push([zz.y,()=>drawZombie(c,zz,t)])}
  if(RUN.mode==='quick'){const e=M.exit;L.push([e.y,()=>e.van?drawVan(c,{x:e.x,y:e.y,a:0,hp:100,horn:0},t):drawFlare(c,e.x,e.y,t)])}
  if(RUN.car){const v=RUN.car;L.push([v.y,()=>drawVan(c,v,t)])}
  if(!RUN.inVan){const s=RUN.who;L.push([P.y,()=>{if(P.hp<=0){c.save();c.globalAlpha=.6}drawPerson(c,P.x,P.y,s.look,{face:P.face,walk:P.walk,moving:P.moving,weapon:P.shotCd>GUNS[s.gear.gun].cd-.25&&P.swing<=0?s.gear.gun:s.gear.melee,len:MELEE[s.gear.melee].reach*.42,swing:P.swing,armor:s.gear.armor,bag:s.gear.bag,spec:s.spec,hurt:P.hurt});if(P.hp<=0)c.restore()}])}
  for(const B of M.bld){const bx=B.x*T,by=B.y*T,bw=B.w*T,bh=B.h*T;if(bx>x1||bx+bw<x0||by-60>y1||by+bh<y0)continue;
    const inside=B.id===pb,ex=Math.max(bx-o.x,0,o.x-bx-bw),ey=Math.max(by-o.y,0,o.y-by-bh),near=inside||(M.town?Math.hypot(ex,ey)<1.2*T||(!RUN.inVan&&ex<=8&&o.y<by+8&&o.y>by-2.2*T):Math.hypot(ex,ey)<3.5*T);B.near=near;B.fade=lerp(B.fade??1,near?.15:1,Math.min(1,dt*8));L.push([by+bh-2,()=>drawBuilding(c,B,t,inside)])}
  L.sort((a,b)=>a[0]-b[0]);for(const e of L)if(e[1])e[1]();
  // swing arc
  if(P.swing>0&&!RUN.inVan){const g=MELEE[RUN.who.gear.melee];c.strokeStyle=`rgba(255,255,255,${P.swing*3})`;c.lineWidth=6;c.lineCap='round';c.beginPath();c.arc(P.x,P.y-8,g.reach*.9,P.swingA-1,P.swingA+1);c.stroke()}
  // x-ray: the dead inside buildings stay visible through the roof
  for(const zz of RUN.zs){if(!inV(zz.x,zz.y))continue;const b=bAt(zz.x,zz.y);if(b<0||M.bld[b].fade<.5)continue;c.save();c.globalAlpha=.6*M.bld[b].fade;drawZombie(c,zz,t);c.restore()}
  for(const N of RUN.nests){if(!inV(N.x,N.y))continue;const b=bAt(N.x,N.y);if(b<0||M.bld[b].fade<.5)continue;c.save();c.globalAlpha=.5*M.bld[b].fade;drawNest(c,N,t);c.restore()}
  // labels over the roofs
  for(const B of M.bld){if(!B.label||(B.fade??1)<.5)continue;const bx=B.x*T,by=B.y*T,bw=B.w*T,bh=B.h*T;if(bx>x1||bx+bw<x0||by>y1||by+bh<y0)continue;
    c.save();c.font='700 14px Fredoka, sans-serif';c.textAlign='center';const w=c.measureText(B.label).width+16,ly=by+(bh-T)/2-8;rr(c,bx+bw/2-w/2,ly-14,w,22,11);fs(c,'rgba(255,246,230,.92)',2);c.fillStyle=INK;c.fillText(B.label,bx+bw/2,ly+2);c.restore()}
  // projectiles, tracers, particles, texts
  for(const p of RUN.projs){if(p.k==='spit')circ(c,p.x,p.y,5,'#a9e04a',2);else{ell(c,p.x,p.y+8,5,2,'rgba(0,0,0,.25)');c.save();c.translate(p.x,p.y-p.h);c.rotate(p.t*12);rr(c,-3,-7,6,12,2);fs(c,'#6fb3a0',1.8);circ(c,0,-8,2.5,'#ffb347',0);c.restore()}}
  c.lineCap='round';for(const tr of RUN.tracers){c.strokeStyle=`rgba(255,240,170,${tr.t*10})`;c.lineWidth=2.5;c.beginPath();c.moveTo(tr.x1,tr.y1);c.lineTo(tr.x2,tr.y2);c.stroke()}
  for(const p of RUN.parts){const a=1-p.t/p.max;c.globalAlpha=a;c.fillStyle=p.c;if(p.k==='smoke'){c.beginPath();c.arc(p.x,p.y,p.s*(1+p.t*2),0,6.3);c.fill()}else if(p.k==='spark'){c.fillRect(p.x-1.5,p.y-1.5,3,3)}else{c.beginPath();c.arc(p.x,p.y,p.s*(p.k==='fire'?a:1),0,6.3);c.fill()}}c.globalAlpha=1;
  c.font='700 15px Fredoka, sans-serif';c.textAlign='center';c.lineWidth=3.5;c.strokeStyle=INK;
  for(const tx2 of RUN.texts){const y=tx2.y-tx2.life*40;c.globalAlpha=1-tx2.life/.8;c.strokeText(tx2.t,tx2.x,y);c.fillStyle=tx2.c;c.fillText(tx2.t,tx2.x,y)}c.globalAlpha=1;
  // search ring
  if(RUN.searching){const S2=RUN.searching;c.lineWidth=5;c.strokeStyle='rgba(58,42,34,.5)';c.beginPath();c.arc(S2.c.x,S2.c.y-10,22,0,6.3);c.stroke();c.strokeStyle='#ffcf4a';c.beginPath();c.arc(S2.c.x,S2.c.y-10,22,-Math.PI/2,-Math.PI/2+S2.t/S2.dur*6.283);c.stroke()}
  // home marker label
  if(M.home&&RUN.mode!=='quick'&&inV(M.home.x,M.home.y)){bubble(c,M.home.x,M.home.y-50,'Home',t,'#ffcf4a')}
  for(const g of M.gates||[])if(inV(g.x,g.y))bubble(c,g.x,g.y-60,REGIONS[g.r].n,t,'#cfe4ff');
  if(M.gate&&inV(M.gate.x,M.gate.y))bubble(c,M.gate.x+40,M.gate.y-50,'To the valley',t,'#cfe4ff');
  // weather and light
  c.setTransform(DPR,0,0,DPR,0,0);
  if(TINT[RUN.tod]){c.fillStyle=TINT[RUN.tod];c.fillRect(0,0,VW,VH)}
  if(RUN.night||RUN.tod==='dusk'){drawLight(c,t,z);
    for(const zz of RUN.zs){const [sx,sy]=w2s(zz.x,zz.y-22*zz.r/12);if(sx<-10||sy<-10||sx>VW+10||sy>VH+10)continue;const col=zz.elite?'#ffcf4a':'#ff4a3a';c.fillStyle=col;c.shadowColor=col;c.shadowBlur=6;for(const s of [-1,1]){c.beginPath();c.arc(sx+s*3.4*z,sy,1.9*z,0,6.3);c.fill()}c.shadowBlur=0}}
  if(RUN.rain)drawRain(c,t,dt);
  if(RUN.flash>0){c.fillStyle=`rgba(200,30,30,${RUN.flash*.6})`;c.fillRect(0,0,VW,VH)}
  const hpLow=!RUN.inVan&&P.hp<P.max*.3;if(hpLow){const g=c.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.3,VW/2,VH/2,Math.max(VW,VH)*.7);g.addColorStop(0,'rgba(180,0,0,0)');g.addColorStop(1,`rgba(180,0,0,${.35+Math.sin(t*6)*.12})`);c.fillStyle=g;c.fillRect(0,0,VW,VH)}
  drawIndicators(c,t,z);
  drawMinimap(c);
}
function drawShell(c,S,t){
  const bx=S.x*T,by=S.y*T,bw=S.w*T,bh=S.h*T,box=S.kind==='box',ht=box?6:Math.min(S.fl,4)*16,fy=by+bh-T,dark=RUN.night||RUN.tod==='dusk';
  c.fillStyle=S.col;c.fillRect(bx,fy-ht,bw,T+ht);c.lineWidth=2.6;c.strokeStyle=INK;c.strokeRect(bx,fy-ht,bw,T+ht);
  if(!box)for(let r=0;r<Math.min(S.fl,4);r++)for(let x=bx+8;x<bx+bw-14;x+=20){c.fillStyle=dark&&hash(S.id*9+r,x|0)<.3?'#ffd36a':'#8fd0ee';c.fillRect(x,fy-ht+6+r*16,12,9)}
  rr(c,bx-3,by-18-ht,bw+6,fy-ht-by+18+2,4);fs(c,box?shade(S.col,.12):S.dk,3);
  if(!box){rr(c,bx+6,by-12-ht,bw-12,fy-ht-by+6,3);fs(c,shade(S.dk,.25),1.5);rr(c,bx+bw*.25,by-ht,18,12,2);fs(c,'#aab3bc',1.5)}
}
function drawSign(c,s){const g=s.sign;rr(c,s.x-24,s.y-30,4,32,1);fs(c,'#6b4a2e',1.5);rr(c,s.x+20,s.y-30,4,32,1);fs(c,'#6b4a2e',1.5);rr(c,s.x-40,s.y-56,80,30,5);fs(c,'#3f7a4a',2.5);
  c.fillStyle='#fff';c.textAlign='center';c.font='700 12px Fredoka, sans-serif';c.fillText(g.t.toUpperCase(),s.x,s.y-42);c.font='600 9px Fredoka, sans-serif';c.fillText(g.s,s.x,s.y-31)}
function drawBuilding(c,B,t,inside){
  const bx=B.x*T,by=B.y*T,bw=B.w*T,bh=B.h*T,fy=by+bh-T,dark=RUN.night||RUN.tod==='dusk';
  // front wall: siding, windows, doors
  c.save();c.globalAlpha=inside?.55:1;
  c.fillStyle=B.col;c.fillRect(bx,fy-4,bw,T+4);
  c.strokeStyle=shade(B.col,-.12);c.lineWidth=1.5;c.beginPath();for(let y=fy+4;y<fy+T;y+=7){c.moveTo(bx+2,y);c.lineTo(bx+bw-2,y)}c.stroke();
  c.fillStyle=shade(B.col,-.3);c.fillRect(bx,fy+T-5,bw,5);
  const doors=B.doors.filter(([dx,dy])=>dy===B.y+B.h).map(([dx])=>dx);
  const busy=x=>doors.some(dx=>x>(dx-1.4)*T&&x<(dx+1.4)*T);
  const step=B.big?T*1.6:T*1.5;
  for(let x=bx+T*.75;x<bx+bw-T*.6;x+=step){if(busy(x+10))continue;const ww=B.big?T*1.05:20,wh=B.big?18:16,wy=fy+3;
    rr(c,x-2,wy-2,ww+4,wh+4,3);fs(c,'#fff6e6',2);c.fillStyle=dark&&hash(B.id,x|0)<.45?'#ffd36a':'#8fd0ee';c.fillRect(x,wy,ww,wh);
    c.strokeStyle=INK;c.lineWidth=1.5;c.beginPath();c.moveTo(x+ww/2,wy);c.lineTo(x+ww/2,wy+wh);if(!B.big){c.moveTo(x,wy+wh/2);c.lineTo(x+ww,wy+wh/2)}c.stroke();
    if(!dark){c.fillStyle='rgba(255,255,255,.6)';c.fillRect(x+2,wy+2,4,5)}
    if(!B.big){c.fillStyle=shade(B.roof,-.1);c.fillRect(x-7,wy-2,5,wh+4);c.fillRect(x+ww+2,wy-2,5,wh+4)}}
  for(const dx of doors){const x=(dx-1)*T+5,w=T*2-10;rr(c,x-3,fy-2,w+6,T+2,4);fs(c,'#fff6e6',2);c.fillStyle='#4a2f22';c.fillRect(x,fy+1,w,T-3);
    c.fillStyle='#8a5a32';c.fillRect(x,fy+1,6,T-3);rr(c,x-4,fy+T-4,w+8,5,2);fs(c,'#c9b49a',1.5)}
  c.lineWidth=2.6;c.strokeStyle=INK;c.strokeRect(bx,fy-4,bw,T+4);
  c.restore();
  // roof
  c.save();c.globalAlpha=B.fade;
  const rx=bx-6,ry=by-18,rw=bw+12,rh=fy-ry+2;
  if(B.big){
    rr(c,rx,ry,rw,rh,5);fs(c,shade(B.roof,-.25),3);
    rr(c,rx+7,ry+7,rw-14,rh-14,3);fs(c,'#d8d2c6',2);
    c.fillStyle='rgba(58,42,34,.08)';for(let x=rx+14;x<rx+rw-10;x+=22)c.fillRect(x,ry+9,2,rh-18);
    for(const [ax,ay] of [[.22,.3],[.7,.55]]){const x=rx+rw*ax,y=ry+rh*ay;rr(c,x-12,y-9,24,18,3);fs(c,'#aab3bc',2);c.strokeStyle=INK;c.lineWidth=1.4;c.beginPath();c.arc(x,y,5.5,0,6.3);c.stroke()}
    rr(c,rx+rw*.45,ry+rh*.22,26,16,2);fs(c,'#9fd6f0',2);
    // awning over the doors
    for(const dx of doors){const x=(dx-1)*T-6,w=T*2+12;for(let i=0;i<6;i++){c.fillStyle=i%2?'#fff6e6':B.roof;c.fillRect(x+i*w/6,fy-8,w/6,12)}c.lineWidth=2.2;c.strokeStyle=INK;c.strokeRect(x,fy-8,w,12)}
  }else{
    const half=Math.min(rh,rw)/2,midY=ry+rh/2;
    const top=shade(B.roof,.12),bot=shade(B.roof,-.12),side=shade(B.roof,-.25);
    const pathPoly=(pts,col)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const q of pts.slice(1))c.lineTo(q[0],q[1]);c.closePath();c.fillStyle=col;c.fill()};
    let ra,rb;
    if(rw>=rh){ra=[rx+half,midY];rb=[rx+rw-half,midY];
      pathPoly([[rx,ry],[rx+rw,ry],rb,ra],top);pathPoly([[rx,ry+rh],[rx+rw,ry+rh],rb,ra],bot);
      pathPoly([[rx,ry],ra,[rx,ry+rh]],side);pathPoly([[rx+rw,ry],rb,[rx+rw,ry+rh]],side);
      c.save();c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+rw,ry);c.lineTo(rb[0],rb[1]);c.lineTo(ra[0],ra[1]);c.closePath();c.moveTo(rx,ry+rh);c.lineTo(rx+rw,ry+rh);c.lineTo(rb[0],rb[1]);c.lineTo(ra[0],ra[1]);c.closePath();c.clip();
      c.strokeStyle='rgba(58,42,34,.28)';c.lineWidth=2;c.beginPath();for(let y=ry+8;y<ry+rh;y+=9){if(Math.abs(y-midY)<4)continue;c.moveTo(rx,y);c.lineTo(rx+rw,y)}c.stroke();
      c.beginPath();for(let y=ry;y<ry+rh;y+=9){const o=((y-ry)/9|0)%2?8:0;for(let x=rx+o;x<rx+rw;x+=16){c.moveTo(x,y);c.lineTo(x,y+9)}}c.lineWidth=1.2;c.stroke();c.restore();
    }else{ra=[rx+rw/2,ry+half];rb=[rx+rw/2,ry+rh-half];
      pathPoly([[rx,ry],[rx,ry+rh],rb,ra],side);pathPoly([[rx+rw,ry],[rx+rw,ry+rh],rb,ra],top);
      pathPoly([[rx,ry],[rx+rw,ry],ra],top);pathPoly([[rx,ry+rh],[rx+rw,ry+rh],rb],bot)}
    c.strokeStyle=INK;c.lineWidth=2.4;c.lineJoin='round';c.beginPath();c.moveTo(rx,ry);c.lineTo(ra[0],ra[1]);c.lineTo(rb[0],rb[1]);c.lineTo(rx+rw,ry);c.moveTo(rx,ry+rh);c.lineTo(ra[0],ra[1]);c.moveTo(rb[0],rb[1]);c.lineTo(rx+rw,ry+rh);c.stroke();
    c.lineWidth=3;c.strokeRect(rx,ry,rw,rh);
    // chimney
    const cx=rx+rw*(hash(B.id,3)<.5?.25:.72),cy=ry+rh*.28;rr(c,cx-7,cy-14,14,18,2);fs(c,'#b5654a',2.2);rr(c,cx-9,cy-16,18,5,2);fs(c,'#8a4a36',2);
    if(!inside&&hash(B.id,9)<.5&&Math.random()<.04&&RUN.parts.length<300)part(cx,cy-18,'rgba(220,220,220,.7)',1,{k:'smoke',g:-30,v0:5,v1:15,size:1.8,life:2.5});
  }
  if(RUN.nests.some(N=>bAt(N.x,N.y)===B.id)){c.fillStyle='rgba(160,74,122,.7)';c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.arc(rx+rw*.3,ry+rh*.6,12,0,6.3);c.arc(rx+rw*.3+14,ry+rh*.6+4,9,0,6.3);c.fill()}
  c.restore();
}
function bAt(x,y){const M=RUN.M,i=Math.floor(x/T),j=Math.floor(y/T);if(i<0||j<0||i>=M.w||j>=M.h)return -1;return M.b[j*M.w+i]}
function bubble(c,x,y,txt,t,fill='#fff6e6'){c.save();c.font='700 13px Fredoka, sans-serif';c.textAlign='center';const w=c.measureText(txt).width+14;const yy=y+Math.sin(t*3)*2;rr(c,x-w/2,yy-11,w,20,10);fs(c,fill,2);c.fillStyle=INK;c.fillText(txt,x,yy+4);c.restore()}
function w2s(x,y){return [VW/2+(x-CAM.x)*CAM.z,VH/2+(y-CAM.y)*CAM.z]}
function drawLight(c,t,z){
  const q=4,lw=Math.ceil(VW/q),lh=Math.ceil(VH/q);if(LC.width!==lw||LC.height!==lh){LC.width=lw;LC.height=lh}
  const g=LC.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,lw,lh);g.fillStyle=RUN.night?'rgba(8,10,32,.86)':'rgba(40,20,50,.32)';g.fillRect(0,0,lw,lh);
  g.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a=1)=>{const [sx,sy]=w2s(x,y);const gr=g.createRadialGradient(sx/q,sy/q,0,sx/q,sy/q,r*z/q);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(sx/q,sy/q,r*z/q,0,6.3);g.fill()};
  const P=RUN.P;
  if(RUN.inVan){const v=RUN.car;hole(v.x,v.y,90,.9);const [sx,sy]=w2s(v.x,v.y);g.save();g.translate(sx/q,sy/q);g.scale(1,LKY);g.rotate(v.a);const gr=g.createLinearGradient(0,0,300*z/q,0);gr.addColorStop(0,'rgba(0,0,0,.95)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.moveTo(8*z/q,0);g.lineTo(300*z/q,-110*z/q);g.lineTo(300*z/q,110*z/q);g.closePath();g.fill();g.restore()}
  else{hole(P.x,P.y,80,.95);const [sx,sy]=w2s(P.x,P.y);g.save();g.translate(sx/q,sy/q);g.scale(1,LKY);g.rotate(P.face);const len=280*z/q;const gr=g.createLinearGradient(0,0,len,0);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.8,'rgba(0,0,0,.7)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.lineTo(len,-len*.45);g.quadraticCurveTo(len*1.1,0,len,len*.45);g.closePath();g.fill();g.restore()}
  for(const l of RUN.M.lights)hole(l.x,l.y,l.r*(.95+Math.sin(t*9+l.x)*.05),.9);
  for(const f of RUN.fires)hole(f.x,f.y,150,.95);
  if(RUN.muzzle>0)hole(P.x,P.y,180,.8);
  if(RUN.mode==='quick'&&!RUN.M.exit.van)hole(RUN.M.exit.x,RUN.M.exit.y,120,.9);
  for(const N of RUN.nests)hole(N.x,N.y,70*N.s,.5);
  c.imageSmoothingEnabled=true;c.drawImage(LC,0,0,VW,VH);
}
let RAIN=[];
function drawRain(c,t,dt){const n=PREFS.quality==='light'?50:130;while(RAIN.length<n)RAIN.push({x:Math.random()*VW,y:Math.random()*VH,s:R(.7,1.2)});
  c.fillStyle='rgba(60,70,110,.12)';c.fillRect(0,0,VW,VH);c.strokeStyle='rgba(210,225,255,.55)';c.lineWidth=1.5;c.beginPath();
  for(const r of RAIN){r.y+=700*r.s*dt;r.x-=160*r.s*dt;if(r.y>VH){r.y=-10;r.x=Math.random()*(VW+100)}if(r.x<-10)r.x+=VW+20;c.moveTo(r.x,r.y);c.lineTo(r.x+5*r.s,r.y-18*r.s)}c.stroke()}
function drawIndicators(c,t,z){
  const marks=[];
  if(RUN.mode==='quick')marks.push([RUN.M.exit.x,RUN.M.exit.y,RUN.M.exit.van?'#4fb3a6':'#e8573f',RUN.M.exit.van?'car':'flag']);
  else{if(!RUN.inVan&&RUN.car.hp>0&&!RUN.car.away)marks.push([RUN.car.x,RUN.car.y,'#4fb3a6','car']);if(RUN.car.hp<=0&&RUN.M.home)marks.push([RUN.M.home.x,RUN.M.home.y,'#ffcf4a','home'])}
  if(RUN.dest&&!RUN.arrived){const d=navPoint();if(d)marks.push([d.x,d.y,'#ff5fa2','flag'])}
  const o=tgt();for(const N of RUN.nests)if(hyp(N.x-o.x,N.y-o.y)<22*T)marks.push([N.x,N.y,'#b24ad1','rot']);
  for(const [x,y,col] of marks){const [sx,sy]=w2s(x,y);if(sx>20&&sx<VW-20&&sy>70&&sy<VH-20)continue;
    const a=Math.atan2(sy-VH/2,sx-VW/2),m=34;const ex=clamp(VW/2+Math.cos(a)*VW,m,VW-m),ey=clamp(VH/2+Math.sin(a)*VH,m+70,VH-m);
    c.save();c.translate(ex,ey);c.rotate(a);c.beginPath();c.moveTo(14,0);c.lineTo(-8,-10);c.lineTo(-4,0);c.lineTo(-8,10);c.closePath();fs(c,col,2.5);c.restore()}
}
function drawMinimap(c){
  if(!MM)return;const M=RUN.M,s=MM.s,w=Math.min(MM.width,VW<500?110:150),h=w*MM.height/MM.width>100?100:w*MM.height/MM.width;
  const x=VW-w-16,y=($('#b-pause').getBoundingClientRect().bottom||60)+12;
  const o=tgt();const vw=w/s,vh=h/s;const cx=clamp(o.x/T-vw/2,0,Math.max(0,M.w-vw)),cy=clamp(o.y/T-vh/2,0,Math.max(0,M.h-vh));
  c.save();rr(c,x-3,y-3,w+6,h+6,10);fs(c,'#fff6e6',2.5);c.beginPath();c.rect(x,y,w,h);c.clip();
  c.drawImage(MM,cx*s,cy*s,Math.min(w,MM.width),Math.min(h,MM.height),x,y,Math.min(w,MM.width),Math.min(h,MM.height));
  const dot=(px,py,col,r=3)=>{const dx=x+(px/T-cx)*s,dy=y+(py/T-cy)*s;c.fillStyle=col;c.beginPath();c.arc(dx,dy,r,0,6.3);c.fill();c.strokeStyle=INK;c.lineWidth=1.2;c.stroke()};
  for(const N of RUN.nests)dot(N.x,N.y,'#b24ad1',3.5);
  for(const zz of RUN.zs)if(zz.boss)dot(zz.x,zz.y,'#9fd24a',4);
  for(const n of RUN.npcs||[])dot(n.x,n.y,'#5aa8e6',3);
  for(const k of outposts())if(LOCS[k].r===RUN.region){const B=RUN.M.bld.find(b=>b.loc===k&&b.label);if(B)dot((B.x+B.w/2)*T,(B.y+B.h/2)*T,'#7cc35a',3.5)}
  for(const B of M.bld)if(B.out)dot((B.x+B.w/2)*T,(B.y+B.h/2)*T,'#7cc35a',3.5);
  for(const B of M.inf||[])if(B.inf.known&&!B.inf.clear){const dx=x+(B.x-cx)*s,dy=y+(B.y-cy)*s;c.fillStyle='rgba(178,74,209,.55)';c.fillRect(dx,dy,B.w*s,B.h*s);c.strokeStyle='#b24ad1';c.lineWidth=1.5;c.strokeRect(dx,dy,B.w*s,B.h*s)}
  if(RUN.scouts&&RUN.scouts[RUN.region]){for(const k2 of M.conts)if(!k2.searched&&scoutedAt(k2.x,k2.y))dot(k2.x,k2.y,'#fff6e6',1.6);for(const zz of RUN.zs){const sc=scoutedAt(zz.x,zz.y);if(sc&&performance.now()-sc.t<90000)dot(zz.x,zz.y,'#ef4a3a',1.4)}}
  if(M.home)dot(M.home.x,M.home.y,'#ffcf4a',4);
  if(RUN.dest){const d=navPoint();if(d)dot(d.x,d.y,'#ff5fa2',5)}
  for(const g of M.gates||[])dot(g.x,g.y,'#cfe4ff',4);if(M.gate)dot(M.gate.x+8,M.gate.y,'#cfe4ff',4);
  if(RUN.car&&!RUN.car.away)dot(RUN.car.x,RUN.car.y,'#4fb3a6',3.5);else if(M.exit)dot(M.exit.x,M.exit.y,M.exit.van?'#4fb3a6':'#e8573f',4);
  for(const k2 of M.conts)if(!k2.searched&&hyp(k2.x-o.x,k2.y-o.y)<18*T)dot(k2.x,k2.y,'#fff6e6',1.6);if(!RUN.inVan)dot(RUN.P.x,RUN.P.y,'#ff9a3c',3.5);
  c.restore();
}

/* ---- portraits ---- */
function portrait(look){
  const k=document.createElement('canvas');k.width=k.height=128;const c=k.getContext('2d');
  const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#cfe4ff');g.addColorStop(1,'#ffe1c4');c.fillStyle=g;c.fillRect(0,0,128,128);
  c.save();c.translate(64,70);c.scale(3,3);
  rr(c,-14,8,28,20,9);fs(c,look.shirt,1.4);
  c.fillStyle=look.skin;c.fillRect(-3,4,6,6);
  drawHead(c,0,-4,13,look,Math.PI/2);c.restore();
  return k.toDataURL();
}

/* ---- title diorama ---- */
let TCX=null,TZ=[];
function titleResize(){const k=$('#tcv');if(!k)return;const d=Math.min(window.devicePixelRatio||1,2);k.width=k.clientWidth*d;k.height=k.clientHeight*d;TCX=k.getContext('2d');TCX.setTransform(d,0,0,d,0,0)}
function drawTitle(t){
  if(!TCX)titleResize();const c=TCX,k=$('#tcv'),W=k.clientWidth,H=k.clientHeight;if(!W)return;
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2b2350');g.addColorStop(.45,'#7a4f73');g.addColorStop(.75,'#e98a5f');g.addColorStop(1,'#f5b77a');c.fillStyle=g;c.fillRect(0,0,W,H);
  circ(c,W*.74,H*.3,Math.min(W,H)*.09,'#ffd98a',0);c.fillStyle='rgba(255,217,138,.25)';c.beginPath();c.arc(W*.74,H*.3,Math.min(W,H)*.14,0,6.3);c.fill();
  for(let i=0;i<30;i++){c.fillStyle=`rgba(255,250,220,${.4+.4*Math.sin(t*2+i)})`;c.fillRect((i*137)%W,(i*71)%(H*.35),2,2)}
  const hill=(y,col,amp,f,o)=>{c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=12)c.lineTo(x,y+Math.sin(x*f+o)*amp);c.lineTo(W,H);c.closePath();fs(c,col,3)};
  hill(H*.52,'#5b4a7a',18,.008,1);hill(H*.6,'#4f6e5a',14,.011,2);
  // farmhouse
  const fx=W*.18,fy=H*.6;c.save();c.translate(fx,fy);const s=Math.min(1.4,W/600);c.scale(s,s);
  rr(c,-60,-70,120,80,6);fs(c,'#f4a7a0',3);c.beginPath();c.moveTo(-72,-66);c.lineTo(0,-118);c.lineTo(72,-66);c.closePath();fs(c,'#c8553d',3);
  rr(c,-14,-36,28,46,4);fs(c,'#8a5a32',2.5);for(const x of [-44,24]){rr(c,x,-52,22,20,3);fs(c,`rgba(255,${200+Math.sin(t*3+x)*30|0},120,1)`,2.5)}c.restore();
  hill(H*.7,'#6f9e58',10,.015,3);
  // shamblers on the ridge
  if(!TZ.length)for(let i=0;i<5;i++)TZ.push({x:W*(.45+i*.13),sp:R(8,16),ph:R(0,6),type:pick(['hollow','runner','brute','hollow','swell'])});
  for(const z of TZ){z.x-=z.sp*.016;if(z.x<W*.36)z.x=W+40;const y=H*.7+Math.sin(z.x*.015+3)*10;drawZombie(c,{x:z.x,y:y-2,r:ZT[z.type].r*.9,face:Math.PI*.9,bob:t*5+z.ph,moving:true,type:z.type,hp:1,max:1,st:'chase'},t)}
  hill(H*.8,'#7cb760',8,.02,4);
  // survivor on the porch with a lantern
  drawPerson(c,W*.3,H*.79,{skin:'#e0a476',hair:'#4d3020',hs:1,shirt:'#ef8a3a',pants:'#3d4f7a'},{face:0.1,weapon:'bat',len:24,bag:'hiking',s:1.6});
  c.fillStyle='rgba(255,220,140,.25)';c.beginPath();c.arc(W*.3,H*.74,60+Math.sin(t*5)*4,0,6.3);c.fill();
  for(let i=0;i<14;i++){const x=(i*97+t*14*(i%3+1))%W,y=H*.62+Math.sin(t+i)*H*.12;c.fillStyle=`rgba(255,240,140,${.5+.5*Math.sin(t*4+i)})`;c.beginPath();c.arc(x,y,2,0,6.3);c.fill()}
  const v=c.createLinearGradient(0,H*.5,0,H);v.addColorStop(0,'rgba(30,20,40,0)');v.addColorStop(1,'rgba(30,20,40,.7)');c.fillStyle=v;c.fillRect(0,H*.5,W,H*.5);
}
