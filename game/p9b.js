/* ================= cut scenes: short animated scenes before each chapter's text ================= */
// A scene is a few shots. Each shot draws itself from (c, W, H, t = seconds into the shot, p = 0..1 progress) and has a caption
// that types out at the bottom. The camera drifts slowly (a gentle zoom and pan). Tap to skip a shot; "Skip" ends the scene.
const CUT={on:false,shots:null,i:0,t:0,raf:0,done:null,last:0,typed:0};
const LOOKS={
  okoro:{skin:'#6e432a',hair:'#2b1d16',hs:1,shirt:'#f4f4f0',pants:'#3d4f7a'},
  a:{skin:'#e0a476',hair:'#4d3020',hs:1,shirt:'#ef8a3a',pants:'#3d4f7a'},b:{skin:'#9a5f3c',hair:'#2b1d16',hs:2,shirt:'#4f9be0',pants:'#5a4636'},
  c:{skin:'#ffd9b8',hair:'#b9772f',hs:4,shirt:'#7cc35a',pants:'#33333d'},medic:{skin:'#c27e52',hair:'#3a2f6a',hs:2,shirt:'#ef6f6c',pants:'#3d4f7a'},
};
function crew(){const L=(S&&alive().length?alive():[]).slice(0,3).map(s=>s.look);while(L.length<3)L.push([LOOKS.a,LOOKS.b,LOOKS.c][L.length]);return L}

/* ---- set pieces ---- */
function cSky(c,W,H,tod,t){
  const P={night:['#1d1838','#3b2f5c','#5d4a7e'],dusk:['#2b2350','#7a4f73','#e98a5f'],dawn:['#3b4a7a','#e9a07a','#ffd9a0'],day:['#7fb8e8','#a9d4f2','#e6f3ff'],grey:['#5a5a66','#7d7a80','#a39d9a']}[tod];
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,P[0]);g.addColorStop(.55,P[1]);g.addColorStop(1,P[2]);c.fillStyle=g;c.fillRect(0,0,W,H);
  if(tod==='night'||tod==='dusk')for(let i=0;i<40;i++){c.fillStyle=`rgba(255,250,220,${.35+.35*Math.sin(t*2+i)})`;c.fillRect((i*137)%W,(i*71)%(H*.45),2,2)}
  if(tod==='night'){circ(c,W*.8,H*.2,Math.min(W,H)*.06,'#ffe9b0',0);c.fillStyle='rgba(255,233,176,.18)';c.beginPath();c.arc(W*.8,H*.2,Math.min(W,H)*.11,0,6.3);c.fill()}
  if(tod==='dawn'){circ(c,W*.7,H*.62,Math.min(W,H)*.09,'#ffe08a',0);c.fillStyle='rgba(255,224,138,.25)';c.beginPath();c.arc(W*.7,H*.62,Math.min(W,H)*.16,0,6.3);c.fill()}
}
function cHill(c,W,H,y,col,amp,f,o){c.beginPath();c.moveTo(-20,H+20);for(let x=-20;x<=W+20;x+=12)c.lineTo(x,y+Math.sin(x*f+o)*amp);c.lineTo(W+20,H+20);c.closePath();fs(c,col,3)}
function cFarm(c,x,y,s,t,lit=1){c.save();c.translate(x,y);c.scale(s,s);
  rr(c,-60,-70,120,80,6);fs(c,'#f4a7a0',3);c.beginPath();c.moveTo(-72,-66);c.lineTo(0,-118);c.lineTo(72,-66);c.closePath();fs(c,'#c8553d',3);
  rr(c,-14,-36,28,46,4);fs(c,'#8a5a32',2.5);for(const wx of [-44,24]){rr(c,wx,-52,22,20,3);fs(c,lit?`rgba(255,${200+Math.sin(t*3+wx)*30|0},120,1)`:'#6c7480',2.5)}
  rr(c,34,-112,14,30,2);fs(c,'#b5654a',2.5);for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;c.fillStyle=`rgba(230,230,235,${.5*(1-k)})`;c.beginPath();c.arc(41+Math.sin(k*6)*6,-118-k*50,6+k*10,0,6.3);c.fill()}
  c.restore()}
function cFire(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle='rgba(255,180,80,.18)';c.beginPath();c.arc(0,-10,70+Math.sin(t*9)*5,0,6.3);c.fill();
  for(const a of [-.5,.5]){c.save();c.rotate(a);rr(c,-26,-4,52,8,3);fs(c,'#8a5a32',2);c.restore()}
  for(let i=0;i<5;i++){const h=26+Math.sin(t*10+i*2)*8,w=10-i;c.fillStyle=['#ffdf6a','#ff9a3c','#e8573f','#ffbe5c','#ffdf6a'][i];c.beginPath();c.moveTo(-w+i*3-6,0);c.quadraticCurveTo(i*3-6,-h*1.4,w+i*3-6,0);c.fill()}
  for(let i=0;i<6;i++){const k=(t*.8+i/6)%1;c.fillStyle=`rgba(255,200,90,${1-k})`;c.fillRect(Math.sin(i*7+k*4)*14,-20-k*70,2.5,2.5)}c.restore()}
function cRadio(c,x,y,s,t,on=1){c.save();c.translate(x,y);c.scale(s,s);
  rr(c,-90,30,180,16,4);fs(c,'#8a5a32',2.5);rr(c,-60,-40,120,72,12);fs(c,'#c9a26b',3);rr(c,-48,-28,52,46,8);fs(c,'#6b5546',2.5);
  for(let j=-20;j<14;j+=7){c.strokeStyle='#3a2a22';c.lineWidth=1.6;c.beginPath();c.moveTo(-44,j);c.lineTo(0,j);c.stroke()}
  rr(c,12,-28,36,14,4);fs(c,on?'#ffdf6a':'#9a9a8a',2);c.fillStyle='#e8573f';c.fillRect(18+((t*20)%24),-26,2,10);circ(c,22,8,7,'#efe2cc',2);circ(c,40,8,7,'#efe2cc',2);
  c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(40,-40);c.lineTo(70,-90);c.stroke();circ(c,70,-90,3,'#e8573f',1.5);
  if(on)for(let i=0;i<3;i++){const k=(t*.7+i/3)%1;c.strokeStyle=`rgba(255,240,170,${1-k})`;c.lineWidth=3;c.beginPath();c.arc(70,-90,14+k*80,-1.2,-.1);c.stroke();c.beginPath();c.arc(70,-90,14+k*80,Math.PI+.1,Math.PI+1.2);c.stroke()}
  c.restore()}
function cTower(c,x,y,h,s,t,built){c.save();c.translate(x,y);c.scale(s,s);const top=-h*built;
  c.strokeStyle='#5a6b7a';c.lineWidth=4;c.beginPath();c.moveTo(-24,0);c.lineTo(-6,top);c.moveTo(24,0);c.lineTo(6,top);c.stroke();
  c.lineWidth=2.4;for(let yy=0;yy>top+14;yy-=22){const k=1+yy/h*.75;c.beginPath();c.moveTo(-24*k,yy);c.lineTo(24*k,yy-22);c.moveTo(24*k,yy);c.lineTo(-24*k,yy-22);c.stroke()}
  if(built>.95){circ(c,0,top-6,5,Math.sin(t*4)>0?'#ff5a4a':'#7a2a22',2);for(let i=0;i<2;i++){const k=(t*.6+i/2)%1;c.strokeStyle=`rgba(255,240,170,${1-k})`;c.lineWidth=2.5;c.beginPath();c.arc(0,top-6,10+k*70,-2.4,-.7);c.stroke()}}
  c.restore()}
function cClinic(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);
  rr(c,-110,-90,220,100,6);fs(c,'#e8edf1',3);rr(c,-110,-104,220,18,4);fs(c,'#6c7480',3);
  rr(c,-16,-118,32,32,4);fs(c,'#fff',2.5);c.fillStyle='#e8573f';c.fillRect(-4,-112,8,20);c.fillRect(-10,-106,20,8);
  for(const wx of [-90,-50,30,70]){rr(c,wx,-70,26,22,3);fs(c,'#3c3f4a',2.5);c.strokeStyle='#9fd6f0';c.lineWidth=1.5;c.beginPath();c.moveTo(wx+4,-66);c.lineTo(wx+14,-54);c.stroke()}
  rr(c,-16,-40,32,50,3);fs(c,'#6b5546',2.5);c.font='700 11px Fredoka,sans-serif';c.fillStyle=INK;c.textAlign='center';c.fillText('ST. BRIGID',0,-78);c.restore()}
function cZed(c,x,y,s,t,type='hollow',face=Math.PI){drawZombie(c,{x,y,r:(ZT[type]?ZT[type].r:12)*s,face,bob:t*5+x,moving:true,type,hp:1,max:1,st:'chase'},t)}
function cNest(c,x,y,s,t,col='#b24ad1',burn=0){c.save();c.translate(x,y);c.scale(s,s);const pu=1+Math.sin(t*3)*.06;
  c.fillStyle=burn?'rgba(255,140,60,.25)':'rgba(178,74,209,.22)';c.beginPath();c.arc(0,-20,90*pu,0,6.3);c.fill();
  for(let i=0;i<8;i++){const a=i/8*6.28+t*.2;c.strokeStyle=burn?'#5a3a2a':'#6b2d5c';c.lineWidth=5;c.beginPath();c.moveTo(0,-20);c.quadraticCurveTo(Math.cos(a)*50,-20+Math.sin(a)*30,Math.cos(a)*95,-10+Math.sin(a)*40);c.stroke()}
  c.beginPath();c.ellipse(0,-24,50*pu,38*pu,0,0,6.3);fs(c,burn?'#6a4a3a':col,3);for(const [a,b] of [[-18,-34],[14,-20],[-4,-8]])circ(c,a,b,7*pu,burn?'#3a2a22':'#e07ce0',2);
  if(burn)for(let i=0;i<10;i++){const k=(t*.9+i/10)%1,h=30+Math.sin(t*9+i)*12;c.fillStyle=['#ffdf6a','#ff9a3c','#e8573f'][i%3];c.beginPath();c.moveTo(-50+i*11-6,-10);c.quadraticCurveTo(-50+i*11,-10-h*(1.2-k*.4),-50+i*11+6,-10);c.fill()}
  c.restore()}
function cBoxcars(c,W,y,s){for(let i=0;i<4;i++){const x=W*.08+i*W*.24;c.save();c.translate(x,y);c.scale(s,s);rr(c,0,-60,150,56,4);fs(c,['#8a4a36','#3f7cac','#6b7046','#b5652a'][i],3);for(let j=10;j<140;j+=22){c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.beginPath();c.moveTo(j,-56);c.lineTo(j,-8);c.stroke()}circ(c,26,0,9,'#3c3f4a',2);circ(c,124,0,9,'#3c3f4a',2);c.restore()}}
function cVan(c,x,y,s,t,dir=1){c.save();c.translate(x,y);c.scale(s*dir,s);const b=Math.sin(t*14)*1.2;
  rr(c,-60,-44+b,120,40,8);fs(c,'#e8e0d0',3);rr(c,-60,-20+b,120,12,3);fs(c,'#4fb3a6',2);rr(c,22,-38+b,30,16,4);fs(c,'#9fd6f0',2.5);rr(c,-50,-38+b,60,14,3);fs(c,'#9fd6f0',2);
  for(const wx of [-36,36]){circ(c,wx,-2,11,'#3c3f4a',2.5);circ(c,wx,-2,4,'#c9c9c9',1.5)}
  c.fillStyle='rgba(255,240,170,.35)';c.beginPath();c.moveTo(60,-26+b);c.lineTo(180,-50);c.lineTo(180,6);c.closePath();c.fill();c.restore()}
function cRoad(c,W,H,y,t,spd){rr(c,-10,y,W+20,H*.16,0);fs(c,'#6d6878',0);c.fillStyle='#ffd85a';for(let x=-((t*spd)%80);x<W;x+=80)c.fillRect(x,y+H*.075,40,4)}
function cTrees(c,W,y,t,spd,kind,sc,seed){for(let i=0;i<14;i++){const x=((i*173+seed*61)%(W+200))-((t*spd)%(W+200)),xx=x<-100?x+W+200:x,s=sc*(.8+hash(i,seed)*.5);c.save();c.translate(xx,y);c.scale(s,s);
  rr(c,-4,-26,8,26,2);fs(c,'#8a5a32',2);if(kind==='pine'){for(let j=0;j<3;j++){c.beginPath();c.moveTo(-22+j*4,-20-j*16);c.lineTo(0,-50-j*16);c.lineTo(22-j*4,-20-j*16);c.closePath();fs(c,j%2?'#2f7a4f':'#3b8f5b',2)}}else circ(c,0,-40,22,kind==='autumn'?'#e8893a':'#5daa4a',2);c.restore()}}
function cDam(c,W,H,t,hive,burn){const y=H*.18;c.beginPath();c.moveTo(W*.08,y);c.lineTo(W*.92,y);c.lineTo(W*.86,H*.72);c.lineTo(W*.14,H*.72);c.closePath();fs(c,'#a39d9a',3);
  for(let i=1;i<6;i++){c.strokeStyle='rgba(58,42,34,.25)';c.lineWidth=2;c.beginPath();c.moveTo(W*.08+i*W*.14,y);c.lineTo(W*.14+i*W*.12,H*.72);c.stroke()}
  const wc=burn===2?'#69b7e8':burn===1?'#5a5a66':'#69b7e8';for(let i=0;i<5;i++){const x=W*.38+i*W*.06;c.fillStyle=wc;c.fillRect(x,H*.44,W*.035,H*.3);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x+4,H*.44+((t*120+i*30)%(H*.3)),3,14)}
  if(hive)cNest(c,W*.5,H*.4,Math.min(W,H)/520,t,'#9fd24a',burn===1?1:0)}
function cMicro(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);circ(c,0,0,120,'#16222b',4);c.save();c.beginPath();c.arc(0,0,116,0,6.3);c.clip();
  for(let i=0;i<14;i++){const a0=-.9+((i*.37)%1)*.5,len=40+((t*30+i*20)%120);c.strokeStyle=`rgba(159,210,74,${.5+.4*Math.sin(t*3+i)})`;c.lineWidth=3;c.beginPath();const sx=-90+i*8,sy=80-i*6;c.moveTo(sx,sy);c.quadraticCurveTo(sx+20,sy-30,sx+Math.cos(a0)*len,sy+Math.sin(a0)*len);c.stroke()}
  c.restore();c.fillStyle='#ffdf6a';c.font='700 18px Fredoka,sans-serif';c.textAlign='center';c.fillText('NE →',70,-80);c.restore()}
function cMapNests(c,W,H,t,p){c.fillStyle='#a8d77a';rr(c,W*.1,H*.1,W*.8,H*.62,16);fs(c,'#a8d77a',3);c.strokeStyle='#69b7e8';c.lineWidth=6;c.beginPath();c.moveTo(W*.55,H*.1);c.quadraticCurveTo(W*.5,H*.4,W*.56,H*.72);c.stroke();
  const ns=[[.25,.3],[.4,.55],[.7,.35],[.62,.6],[.3,.6]];ns.forEach(([nx,ny],i)=>{const lit=p>i/ns.length;circ(c,W*nx,H*ny,12+Math.sin(t*4+i)*2,lit?'#ff9a3c':'#b24ad1',2.5);if(lit){c.fillStyle='rgba(255,154,60,.3)';c.beginPath();c.arc(W*nx,H*ny,26,0,6.3);c.fill()}
    c.strokeStyle='rgba(107,45,92,.6)';c.lineWidth=2;c.setLineDash([5,4]);c.beginPath();c.moveTo(W*nx,H*ny);c.lineTo(W*.82,H*.2);c.stroke();c.setLineDash([])});cNest(c,W*.82,H*.24,.35,t)}
function cPaper(c,x,y,s,t,title,lines){c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.04);rr(c,-140,-100,280,200,6);fs(c,'#fff6e6',3);
  c.fillStyle=INK;c.font='700 20px Fredoka,sans-serif';c.textAlign='left';c.fillText(title,-120,-66);c.font='600 13px Nunito,sans-serif';lines.forEach((l,i)=>c.fillText(l,-120,-36+i*22));
  c.fillStyle='rgba(122,74,46,.25)';c.beginPath();c.arc(90,60,30,0,6.3);c.fill();c.restore()}
function cVignette(c,W,H,a=.55){const v=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,'rgba(20,12,24,0)');v.addColorStop(1,`rgba(20,12,24,${a})`);c.fillStyle=v;c.fillRect(0,0,W,H)}

/* ---- the scenes ---- */
const sh=(cap,draw,d=4.6)=>({cap,draw,d});
const farmNight=(c,W,H,t)=>{cSky(c,W,H,'night',t);cHill(c,W,H,H*.55,'#3f3560',16,.008,1);cHill(c,W,H,H*.64,'#3f5a4a',12,.011,2);cFarm(c,W*.3,H*.68,Math.min(1.5,W/560),t);cHill(c,W,H,H*.74,'#4f6e48',8,.015,3);cFire(c,W*.62,H*.8,.8,t)};
const SCENES={
  in0:[sh('Day 42 since the rot came. The farmhouse on Mill Road.',farmNight),
    sh('For the first time in weeks, nobody sleeps with a weapon in hand.',(c,W,H,t)=>{cSky(c,W,H,'night',t);cHill(c,W,H,H*.62,'#3f5a4a',10,.01,2);cFire(c,W*.5,H*.78,1.3,t);const L=crew();[[.3,.82,.2],[.7,.8,2.9],[.2,.9,-.4]].forEach(([x,y,f],i)=>drawPerson(c,W*x,H*y,L[i],{face:f,s:1.7}));cVignette(c,W,H)}),
    sh('Then, from the kitchen radio: "…anyone still out there… the rot can be stopped…"',(c,W,H,t)=>{c.fillStyle='#2a2238';c.fillRect(0,0,W,H);c.fillStyle='rgba(255,200,120,.12)';c.beginPath();c.arc(W*.5,H*.5,H*.6,0,6.3);c.fill();cRadio(c,W*.5,H*.6,Math.min(W,H)/260,t);cVignette(c,W,H,.7)})],
  out0:[sh('The voice comes back that night, clearer.',(c,W,H,t)=>{c.fillStyle='#2a2238';c.fillRect(0,0,W,H);cRadio(c,W*.42,H*.62,Math.min(W,H)/280,t*1.6);cVignette(c,W,H,.6)}),
    sh('"This is Dr. Imani Okoro at St. Brigid Clinic. Build a real transmitter. I need to talk to you."',(c,W,H,t)=>{cSky(c,W,H,'night',t);cHill(c,W,H,H*.7,'#3f5a4a',8,.012,2);cClinic(c,W*.5,H*.78,Math.min(1.6,W/520),t);drawPerson(c,W*.5,H*.86,LOOKS.okoro,{face:Math.PI/2,s:1.6});cVignette(c,W,H)})],
  in1:[sh('A radio station needs a proper aerial, a battery bank, and a lot of scrap.',(c,W,H,t,p)=>{cSky(c,W,H,'day',t);cHill(c,W,H,H*.7,'#6f9e58',10,.012,2);cTower(c,W*.55,H*.78,H*.55,1,t,Math.min(1,.2+p*.9));const L=crew();drawPerson(c,W*.38,H*.84,L[0],{face:0,weapon:'sledge',len:24,s:1.6});drawPerson(c,W*.72,H*.84,L[1],{face:Math.PI,s:1.6})}),
    sh("Dr. Okoro's research notes are still inside St. Brigid Clinic, and the dead got there first.",(c,W,H,t)=>{cSky(c,W,H,'dusk',t);cHill(c,W,H,H*.72,'#4f6e48',8,.012,2);cClinic(c,W*.5,H*.78,Math.min(1.6,W/520),t);for(let i=0;i<5;i++)cZed(c,W*(.2+i*.15)+Math.sin(t+i)*10,H*.88,1.4,t,i%3?'hollow':'runner',i%2?0:Math.PI);cVignette(c,W,H)})],
  out1:[sh('The notes are water-stained, but readable. The rot behaves like a fungus.',(c,W,H,t)=>{c.fillStyle='#4a3a32';c.fillRect(0,0,W,H);cPaper(c,W*.5,H*.48,Math.min(W,H)/240,t,'Okoro, field notes',['Not a virus. Fungal.','Nests = fruiting bodies.','Kill the right one,','the rest wither.']);cVignette(c,W,H)}),
    sh('She needs a tissue sample from one of the huge ones: a plague-carrier.',(c,W,H,t)=>{cSky(c,W,H,'grey',t);cHill(c,W,H,H*.74,'#5d6b4a',8,.012,2);cZed(c,W*.5+Math.sin(t*.6)*30,H*.78,Math.min(3.2,H/110),t,'plague',Math.PI*.6);c.fillStyle='rgba(180,200,150,.18)';c.fillRect(0,H*.55,W,H*.45);cVignette(c,W,H,.7)})],
  in2:[sh('Plague-carriers are slow, huge, and soaked in blight.',(c,W,H,t)=>{cSky(c,W,H,'grey',t);cHill(c,W,H,H*.72,'#5d6b4a',8,.012,2);cZed(c,W*.6,H*.8,Math.min(3.4,H/100),t,'plague',Math.PI);for(let i=0;i<14;i++){c.fillStyle=`rgba(159,210,74,${.3+.3*Math.sin(t*3+i)})`;c.beginPath();c.arc(W*.6+Math.sin(i*2+t)*80,H*.6-((t*30+i*20)%120),4,0,6.3);c.fill()}cVignette(c,W,H,.7)}),
    sh('Okoro wants a Medic to handle the sample, and a safe foothold out in the county.',(c,W,H,t)=>{cSky(c,W,H,'day',t);cHill(c,W,H,H*.74,'#6f9e58',8,.012,2);drawPerson(c,W*.45,H*.84,LOOKS.medic,{face:0,s:2,bag:'satchel'});rr(c,W*.55,H*.7,60,40,6);fs(c,'#fff',2.5);c.fillStyle='#e8573f';c.fillRect(W*.55+26,H*.7+8,8,24);c.fillRect(W*.55+18,H*.7+16,24,8)})],
  out2:[sh('Under the microscope, every strand points the same way: north-east.',(c,W,H,t)=>{c.fillStyle='#0f1820';c.fillRect(0,0,W,H);cMicro(c,W*.5,H*.5,Math.min(W,H)/280,t)}),
    sh('To the Ashfield Rail Yard. Something huge is growing there: the mother nest.',(c,W,H,t)=>{cSky(c,W,H,'dusk',t);cHill(c,W,H,H*.66,'#4a3a5a',10,.01,2);cBoxcars(c,W,H*.78,Math.min(1,W/700));cNest(c,W*.55,H*.72,Math.min(W,H)/360,t);cVignette(c,W,H,.65)})],
  in3:[sh('Every small nest in the county feeds the mother nest.',(c,W,H,t,p)=>{c.fillStyle='#4a3a32';c.fillRect(0,0,W,H);cMapNests(c,W,H,t,0)}),
    sh('They have to burn first. One by one.',(c,W,H,t,p)=>{c.fillStyle='#4a3a32';c.fillRect(0,0,W,H);cMapNests(c,W,H,t,p*1.1)})],
  out3:[sh('With the outer nests gone, the rail yard pulses like a heart.',(c,W,H,t)=>{cSky(c,W,H,'night',t);cBoxcars(c,W,H*.8,Math.min(1,W/700));cNest(c,W*.5,H*.72,Math.min(W,H)/280,t*1.8);cVignette(c,W,H,.7)}),
    sh('"Burn the mother nest, and the rot in this county dies with it. I believe that. I have to."',(c,W,H,t)=>{c.fillStyle='#2a2238';c.fillRect(0,0,W,H);rr(c,W*.5-24,H*.3,48,110,10);fs(c,'#cfe4ff',3);c.fillStyle=`rgba(255,154,60,${.7+.2*Math.sin(t*4)})`;c.fillRect(W*.5-18,H*.3+40,36,64);rr(c,W*.5-14,H*.3-18,28,22,4);fs(c,'#6b5546',2.5);drawPerson(c,W*.28,H*.8,LOOKS.okoro,{face:0,s:2.2});cVignette(c,W,H,.7)})],
  in4:[sh('The mother nest has swallowed the rail yard. Juggernauts guard it.',(c,W,H,t)=>{cSky(c,W,H,'grey',t);cBoxcars(c,W,H*.78,Math.min(1,W/700));cNest(c,W*.5,H*.7,Math.min(W,H)/300,t);cZed(c,W*.2,H*.86,Math.min(2.4,H/130),t,'juggernaut',0);cZed(c,W*.82,H*.86,Math.min(2.4,H/130),t,'juggernaut',Math.PI);cVignette(c,W,H,.7)}),
    sh('Whoever goes needs a leader behind them, and a community worth coming home to.',(c,W,H,t,p)=>{cSky(c,W,H,'dawn',t);cHill(c,W,H,H*.7,'#6f9e58',10,.012,2);const L=crew();L.forEach((lk,i)=>drawPerson(c,W*(.2+i*.12)+p*W*.25,H*.84,lk,{face:0,moving:true,walk:t*8+i,weapon:['axe','bat','sledge'][i],len:24,s:1.7}))})],
  out4:[sh('The mother nest burns for two days.',(c,W,H,t)=>{cSky(c,W,H,'night',t);cBoxcars(c,W,H*.8,Math.min(1,W/700));cNest(c,W*.5,H*.72,Math.min(W,H)/280,t,'#b24ad1',1);cVignette(c,W,H,.6)}),
    sh('On the third morning, Dr. Okoro walks up Mill Road. She keeps looking east.',(c,W,H,t,p)=>{cSky(c,W,H,'dawn',t);cHill(c,W,H,H*.66,'#6f9e58',12,.01,2);cFarm(c,W*.2,H*.74,Math.min(1.2,W/600),t,0);rr(c,-10,H*.8,W+20,H*.2,0);fs(c,'#c9a26b',0);drawPerson(c,W*(.85-p*.35),H*.86,LOOKS.okoro,{face:Math.PI,moving:p<.9,walk:t*8,s:1.8})})],
  in5:[sh('A second voice joins the frequency: Dr. Tomas Varga, Bramwell General. Then he goes silent.',(c,W,H,t)=>{c.fillStyle='#2a2238';c.fillRect(0,0,W,H);cRadio(c,W*.5,H*.6,Math.min(W,H)/260,t,Math.sin(t*2)>-.3?1:0);cVignette(c,W,H,.7)}),
    sh('Bramwell is a long drive east, down Route 9.',(c,W,H,t)=>{cSky(c,W,H,'day',t);cHill(c,W,H,H*.5,'#8fb46a',14,.008,1);cTrees(c,W,H*.6,t,60,'autumn',1.2,3);cRoad(c,W,H,H*.66,t,300);cVan(c,W*.45,H*.78,Math.min(1.4,W/600),t);cTrees(c,W,H*1.12,t,420,'autumn',1.3,7)})],
  out5:[sh("Varga's records: Larkspur Agritech tested a soil fungus at a station inside the Cedar Falls Dam.",(c,W,H,t)=>{c.fillStyle='#3a3238';c.fillRect(0,0,W,H);cPaper(c,W*.5,H*.48,Math.min(W,H)/240,t,'LARKSPUR AGRITECH',['Trial LX-7: crops grow','in poisoned ground.','Note: keeps growing in','anything that dies.']);cVignette(c,W,H,.6)}),
    sh('"Every nest we burned was a branch. The root is at that dam."',(c,W,H,t)=>{cSky(c,W,H,'grey',t);cDam(c,W,H,t,0,0);cVignette(c,W,H,.7)})],
  in6:[sh('Cedar Falls lies at the end of Pinecrest Pass.',(c,W,H,t)=>{cSky(c,W,H,'dusk',t);cHill(c,W,H,H*.48,'#3f5a4a',30,.006,1);cTrees(c,W,H*.6,t,60,'pine',1.3,5);cRoad(c,W,H,H*.66,t,260);cVan(c,W*.45,H*.78,Math.min(1.4,W/600),t);cTrees(c,W,H*1.14,t,380,'pine',1.4,9)}),
    sh('Inside the dam, the source hive feeds every nest in the valley.',(c,W,H,t)=>{cSky(c,W,H,'night',t);cDam(c,W,H,t,1,0);cVignette(c,W,H,.7)})],
  out6:[sh('The source hive burns for a week. The river runs black, then grey, then clear.',(c,W,H,t,p)=>{cSky(c,W,H,p<.5?'grey':'dawn',t);cDam(c,W,H,t,p<.6,p<.6?1:2);cVignette(c,W,H,.5)}),
    sh('The valley is yours.',(c,W,H,t)=>{cSky(c,W,H,'dawn',t);cHill(c,W,H,H*.6,'#8fb46a',14,.009,1);cFarm(c,W*.3,H*.72,Math.min(1.4,W/560),t);cHill(c,W,H,H*.78,'#7cb760',8,.015,3);const L=crew();L.forEach((lk,i)=>drawPerson(c,W*(.55+i*.1),H*.88,lk,{face:Math.PI/2,s:1.7}));drawPerson(c,W*.85,H*.88,LOOKS.okoro,{face:Math.PI/2,s:1.7})},5.5)],
};

/* ---- player ---- */
function playCut(id,done){
  const shots=SCENES[id];if(!shots||!PREFS||PREFS.cuts===false){done&&done();return}
  let el=$('#cut');if(!el){el=document.createElement('div');el.id='cut';el.innerHTML='<canvas></canvas><div class="cut-cap"></div><button class="cut-skip">Skip ›</button><div class="cut-dots"></div>';document.body.appendChild(el);
    el.addEventListener('click',e=>{if(e.target.classList.contains('cut-skip')){cutEnd();return}cutNext()})}
  Object.assign(CUT,{on:true,shots,i:0,t:0,done,last:performance.now(),typed:0});el.hidden=false;cutSize();
  el.querySelector('.cut-dots').innerHTML=shots.map(()=>'<i></i>').join('');
  cancelAnimationFrame(CUT.raf);const f=now=>{if(!CUT.on)return;CUT.raf=requestAnimationFrame(f);const dt=Math.min(.05,(now-CUT.last)/1000);CUT.last=now;cutFrame(dt)};CUT.raf=requestAnimationFrame(f);
}
function cutSize(){const el=$('#cut'),cv=el.querySelector('canvas'),d=Math.min(window.devicePixelRatio||1,2);cv.width=el.clientWidth*d;cv.height=el.clientHeight*d}
function cutNext(){const sh0=CUT.shots[CUT.i];if(CUT.typed<sh0.cap.length){CUT.typed=sh0.cap.length;return}CUT.i++;CUT.t=0;CUT.typed=0;if(CUT.i>=CUT.shots.length)cutEnd()}
function cutEnd(){CUT.on=false;cancelAnimationFrame(CUT.raf);const el=$('#cut');if(el)el.hidden=true;const d=CUT.done;CUT.done=null;d&&d()}
function cutFrame(dt){
  const el=$('#cut'),cv=el.querySelector('canvas'),c=cv.getContext('2d'),sh0=CUT.shots[CUT.i];if(!sh0)return cutEnd();
  const d=Math.min(window.devicePixelRatio||1,2),W=cv.width/d,H0=cv.height/d;if(Math.abs(cv.width-el.clientWidth*d)>2)cutSize();
  const band=Math.min(H0*.3,el.querySelector('.cut-cap').offsetHeight+26),H=H0-band;
  CUT.t+=dt;const p=Math.min(1,CUT.t/sh0.d);
  c.setTransform(d,0,0,d,0,0);c.save();const z=1.02+.06*p;c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2+(p-.5)*W*.02,-H/2);
  c.beginPath();c.rect(0,0,W,H);c.clip();try{sh0.draw(c,W,H,CUT.t,p)}catch(e){console.error(e)}c.restore();
  c.fillStyle='#140c18';c.fillRect(0,H,W,band+2);
  // fade between shots
  const fade=Math.max(0,1-CUT.t/.45);if(fade>0){c.fillStyle=`rgba(20,12,24,${fade})`;c.fillRect(0,0,W,H0)}
  CUT.typed=Math.min(sh0.cap.length,CUT.typed+dt*42);
  const cap=el.querySelector('.cut-cap'),txt=sh0.cap.slice(0,Math.floor(CUT.typed));if(cap.textContent!==txt)cap.textContent=txt;
  el.querySelectorAll('.cut-dots i').forEach((x,i)=>x.className=i<CUT.i?'on':i===CUT.i?'cur':'');
  if(CUT.t>=sh0.d+Math.max(0,sh0.cap.length/42-sh0.d+1.6)){CUT.i++;CUT.t=0;CUT.typed=0;if(CUT.i>=CUT.shots.length)cutEnd()}
}
addEventListener('resize',()=>{if(CUT.on)cutSize()});
