/* ================= launch trailer: a short painted trailer over the title on the first start ================= */
// Drawn live with the cut-scene painter, so it fits any screen in portrait or landscape and needs no video file.
// "Skip" ends it at once. Music is made on the fly; phones keep sound off until the first tap, so a tap turns it on.
const TRL={on:false,t:0,raf:0,last:0,beat:-1,shot:-1,out:null,drone:null};
const TRL_BEAT=60/92;

/* ---- extra set pieces ---- */
function tCity(c,W,H,t,horde){
  const k=Math.min(1.3,Math.max(.75,H/520)),gy=H*.8;
  for(let layer=0;layer<2;layer++){let x=-20+layer*30,i=0;
    while(x<W+40){const w=(46+hash(i,layer+3)*60)*k,h=H*(layer?.22:.34)+hash(i,layer+9)*H*(layer?.28:.3),y=gy-h;
      rr(c,x,y,w,h+4,3);fs(c,layer?'#4a4060':'#5d5272',layer?2.5:2);
      if(!layer&&hash(i,5)>.6){rr(c,x+w*.3,y-14*k,w*.4,14*k,2);fs(c,'#4a4060',2)}
      const ww=7*k,wh=9*k;for(let wy=y+10*k;wy<gy-14*k;wy+=17*k)for(let wx=x+8*k;wx<x+w-10*k;wx+=15*k){const hv=hash(wx|0,wy|0);
        c.fillStyle=hv>.86?`rgba(255,${200+Math.sin(t*2+hv*30)*30|0},120,${layer?.9:.6})`:layer?'#2e2840':'#3e3654';c.fillRect(wx,wy,ww,wh)}
      if(layer&&i===2){const gl=c.createRadialGradient(x+w/2,y+20*k,0,x+w/2,y+20*k,70*k);gl.addColorStop(0,`rgba(255,150,70,${.4+.12*Math.sin(t*7)})`);gl.addColorStop(1,'rgba(255,150,70,0)');c.fillStyle=gl;c.fillRect(x+w/2-70*k,y-50*k,140*k,140*k);
        for(let j=0;j<7;j++){const q=(t*.25+j/7)%1;c.fillStyle=`rgba(60,50,70,${.55*(1-q)})`;c.beginPath();c.arc(x+w/2+Math.sin(q*5+j)*20*k,y-q*H*.5,(14+q*40)*k,0,6.3);c.fill()}}
      x+=w+(layer?10:4)*k;i++}
    if(!layer){const f=c.createLinearGradient(0,gy-H*.3,0,gy);f.addColorStop(0,'rgba(233,138,95,0)');f.addColorStop(1,'rgba(233,138,95,.28)');c.fillStyle=f;c.fillRect(0,gy-H*.3,W,H*.3)}}
  rr(c,-10,gy,W+20,H*.22,0);fs(c,'#5b5666',0);c.fillStyle='#8a8494';c.fillRect(0,gy,W,4*k);
  c.fillStyle='#e8d36a';for(let x=-((t*20)%90);x<W;x+=90)c.fillRect(x,gy+H*.1,44*k,4);
  if(horde){const zs=Math.min(1.9,H/360);for(let i=0;i<9;i++){const sp=12+hash(i,1)*10,xx=((W*1.2+i*W*.16-t*sp)%(W*1.3))-W*.1;
    cZed(c,xx,gy+H*(.05+.08*hash(i,2)),zs*(.85+hash(i,4)*.3),t+i,['hollow','runner','brute','hollow','swell','hollow'][i%6],Math.PI)}}
}
function tFence(c,x0,x1,y,s){for(let x=x0;x<x1;x+=16*s){rr(c,x,y-34*s,10*s,36*s,2);fs(c,'#a0703c',2)}rr(c,x0-4,y-26*s,x1-x0+4,6*s,2);fs(c,'#8a5a32',2);rr(c,x0-4,y-12*s,x1-x0+4,6*s,2);fs(c,'#8a5a32',2)}
function tFlash(c,x,y,r,a){if(a<=0)return;c.fillStyle=`rgba(255,236,150,${a})`;c.beginPath();for(let i=0;i<10;i++){const q=i/10*6.283,rr0=i%2?r*.45:r;c.lineTo(x+Math.cos(q)*rr0,y+Math.sin(q)*rr0)}c.closePath();c.fill()}
function tEmbers(c,W,H,t,n,col='255,190,90'){for(let i=0;i<n;i++){const q=(t*.35+hash(i,7))%1;c.fillStyle=`rgba(${col},${(1-q)*.9})`;c.fillRect((hash(i,8)*W+Math.sin(t+i)*20)%W,H*(1-q*.9),3,3)}}

/* ---- the shots: [headline, seconds, draw(c,W,H,t,p)] ---- */
const TRL_SHOTS=[
  ['Day 42 since the rot came.',3.6,(c,W,H,t)=>farmNight(c,W,H,t)],
  ['The towns went quiet.',3.4,(c,W,H,t)=>{cSky(c,W,H,'dusk',t);tCity(c,W,H,t,1);cVignette(c,W,H,.6)}],
  ['Scavenge what is left.',3.2,(c,W,H,t)=>{cSky(c,W,H,'day',t);cHill(c,W,H,H*.5,'#8fb46a',14,.008,1);cTrees(c,W,H*.6,t,70,'autumn',1.2,3);cRoad(c,W,H,H*.66,t,340);cVan(c,W*.45,H*.78,Math.min(1.5,W/560),t);cTrees(c,W,H*1.12,t,460,'autumn',1.3,7)}],
  ['Fight for every can of food.',3.4,(c,W,H,t)=>{cSky(c,W,H,'grey',t);cHill(c,W,H,H*.62,'#5d6b4a',10,.01,2);
    const s=Math.min(2.3,H/230),ph=(t%.8)/.8,L=crew(),gy=H*.84;
    for(let i=0;i<4;i++){const x=W*(.56+i*.12)-(t*14)%(W*.06)+(i===0&&ph>.45&&ph<.75?W*.02:0);cZed(c,x,gy+(i%2)*H*.03,s*.95,t+i,['hollow','runner','brute','hollow'][i],Math.PI)}
    drawPerson(c,W*.4,gy,L[0],{face:0,weapon:'axe',len:24,s,swing:Math.max(0,.22-ph*.5)});
    drawPerson(c,W*.22,gy-H*.02,L[1],{face:0,weapon:'shotgun',s:s*.95});tFlash(c,W*.22+30*s,gy-H*.02-4*s,16*s,ph>.15&&ph<.28?1:0);
    if(ph>.4&&ph<.6){c.fillStyle='rgba(255,246,230,.9)';for(let i=0;i<6;i++){const a=i*1.05+t;c.fillRect(W*.56+Math.cos(a)*14*s,gy-12*s+Math.sin(a)*14*s,4,4)}}
    cVignette(c,W,H,.55)}],
  ['Build a home worth defending.',3.4,(c,W,H,t,p)=>{cSky(c,W,H,'day',t);cHill(c,W,H,H*.62,'#6f9e58',10,.012,2);
    cFarm(c,W*.3,H*.76,Math.min(1.4,W/520),t);cTower(c,W*.74,H*.8,H*.5,1,t,Math.min(1,.15+p*1.15));tFence(c,W*.48,W*.62,H*.86,Math.min(1.3,H/400));
    const L=crew(),s=Math.min(1.9,H/300);drawPerson(c,W*.62,H*.9,L[2],{face:Math.PI,weapon:'sledge',len:24,s,swing:Math.max(0,.22-((t%.9)/.9)*.5)});drawPerson(c,W*.18,H*.9,L[0],{face:0,moving:true,walk:t*8,s,bag:'hiking'})}],
  ['Burn the rot nests.',3.2,(c,W,H,t,p)=>{cSky(c,W,H,'night',t);cHill(c,W,H,H*.6,'#3f3560',14,.008,1);cHill(c,W,H,H*.7,'#3f5a4a',10,.012,2);
    cNest(c,W*.58,H*.76,Math.min(W,H)/300,t,'#b24ad1',p>.25?1:0);if(p<.3){c.fillStyle=`rgba(255,200,90,${1-p/.3})`;c.beginPath();c.arc(W*(.3+p/.3*.26),H*(.7-Math.sin(p/.3*3.1)*.15),6,0,6.3);c.fill()}
    drawPerson(c,W*.22,H*.86,crew()[1],{face:0,s:Math.min(2,H/280)});tEmbers(c,W,H,t,p>.25?30:0);cVignette(c,W,H,.6)}],
  ['Hold off the horde.',3.8,(c,W,H,t)=>{cSky(c,W,H,'night',t);cHill(c,W,H,H*.6,'#3f3560',16,.008,1);cHill(c,W,H,H*.68,'#3f5a4a',12,.011,2);
    cFarm(c,W*.14,H*.74,Math.min(1.2,W/600),t);const s=Math.min(1.9,H/320),gy=H*.86;
    for(let i=0;i<16;i++){const d=hash(i,11),x=W*(.5+hash(i,12)*.55)-((t*(14+d*10))%(W*.12)),y=H*(.74+d*.2);cZed(c,x,y,s*(.7+d*.5),t+i,['hollow','runner','brute','howler','hollow','swell','plated','hollow'][i%8],Math.PI*(.9+hash(i,13)*.2))}
    cFire(c,W*.06,gy-H*.06,.7,t);tFence(c,W*.3,W*.36,gy,s*.8);const L=crew();
    [[.34,.8],[.3,.89]].forEach(([x,y],i)=>{drawPerson(c,W*x,H*y,L[i],{face:0,weapon:i?'rifle':'shotgun',s});tFlash(c,W*x+30*s,H*y-4*s,15*s,((t*1.7+i*.5)%1)<.12?1:0)});
    cVignette(c,W,H,.65)}],
  ['When someone dies, they stay dead.',3.8,(c,W,H,t,p)=>{cSky(c,W,H,'dawn',t);cHill(c,W,H,H*.66,'#6f8e58',12,.01,2);
    const s=Math.min(1.6,H/360),gx=W*.6,gy=H*.82;c.save();c.translate(gx,gy);c.scale(s,s);rr(c,-26,-64,52,66,22);fs(c,'#a39d9a',3);rr(c,-14,-42,28,5,2);fs(c,'#7d7a80',0);rr(c,-10,-30,20,4,2);fs(c,'#7d7a80',0);
    for(const fx of [-30,-22,24,32]){c.strokeStyle='#4f6e48';c.lineWidth=2;c.beginPath();c.moveTo(fx,2);c.lineTo(fx,-10);c.stroke();circ(c,fx,-12,4,fx<0?'#ffbe5c':'#ef6f6c',1.5)}c.restore();
    cHill(c,W,H,H*.86,'#7cb760',6,.015,3);drawPerson(c,W*.38,H*.9,crew()[0],{face:-.2,s:Math.min(2,H/280)});cVignette(c,W,H,.5)}],
  ['',4.4,(c,W,H,t,p)=>{cSky(c,W,H,'dusk',t);cHill(c,W,H,H*.66,'#5b4a7a',18,.008,1);cHill(c,W,H,H*.76,'#4f6e5a',14,.011,2);cFarm(c,W*.2,H*.76,Math.min(1.2,W/600),t);cHill(c,W,H,H*.86,'#6f9e58',8,.015,3);
    tEmbers(c,W,H,t,24,'255,240,140');cVignette(c,W,H,.6);
    const fz=Math.min(W*.17,H*.2,110),a=Math.min(1,p*3),y=H*.36;c.save();c.globalAlpha=a;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';
    c.font=`700 ${fz}px Fredoka,sans-serif`;const lines=[['Ashfield','#fff4dc'],['Holdout','#ffbe5c']];
    lines.forEach(([s0,col],i)=>{const yy=y+i*fz*.92+(1-a)*20;c.fillStyle=INK;c.fillText(s0,W/2,yy+6);c.lineWidth=Math.max(4,fz*.07);c.strokeStyle=INK;c.strokeText(s0,W/2,yy);c.fillStyle=col;c.fillText(s0,W/2,yy)});
    c.globalAlpha=Math.max(0,Math.min(1,(p-.35)*3));c.font=`600 ${Math.max(15,fz*.22)}px Fredoka,sans-serif`;c.fillStyle='#fff6e6';c.fillText('Lead. Scavenge. Survive.',W/2,y+fz*1.9);c.restore()}],
];
const TRL_LEN=TRL_SHOTS.reduce((a,s)=>a+s[1],0);
function trlShotAt(t){let a=0;for(let i=0;i<TRL_SHOTS.length;i++){if(t<a+TRL_SHOTS[i][1])return [i,t-a];a+=TRL_SHOTS[i][1]}return [TRL_SHOTS.length,0]}

/* ---- music: a drone, a heartbeat that turns into drums, and a hit on every cut ---- */
function trlAudio(){if(!PREFS.sound)return null;try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume().catch(()=>{});
  if(!TRL.out){TRL.out=AC.createGain();TRL.out.gain.value=.9;TRL.out.connect(AC.destination)}return AC.state==='running'?AC:null}catch(e){return null}}
function trlTone(f,d,type,v,f2,at=0){const A=AC,t=A.currentTime+at,s=A.createOscillator(),g=A.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(TRL.out);s.start(t);s.stop(t+d+.05)}
function trlNoise(d,v,f,type='lowpass',at=0){const A=AC,t=A.currentTime+at,b=A.createBuffer(1,A.sampleRate*d|0,A.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,2);
  const s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain();s.buffer=b;fl.type=type;fl.frequency.value=f;g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(TRL.out);s.start(t)}
function trlDrone(){if(TRL.drone||!AC)return;const t=AC.currentTime,g=AC.createGain(),fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(220,t);fl.Q.value=4;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.07,t+1.5);fl.connect(g);g.connect(TRL.out);
  const os=[55,55.6,82.4].map((f,i)=>{const o=AC.createOscillator();o.type=i<2?'sawtooth':'triangle';o.frequency.value=f;o.connect(fl);o.start(t);return o});TRL.drone={g,fl,os}}
function trlBeat(b,shot){if(!trlAudio())return;trlDrone();const D=TRL.drone;if(D)D.fl.frequency.setTargetAtTime(220+Math.min(shot,6)*110,AC.currentTime,.8);
  const kick=(v=.5,at=0)=>trlTone(130,.35,'sine',v,38,at);
  if(shot<=1){if(b%2===0){kick(.45);kick(.3,.22)}}
  else if(shot<=5){kick(.5);if(b%2)trlNoise(.18,.22,1800,'highpass');trlNoise(.05,.08,7000,'highpass',TRL_BEAT/2)}
  else if(shot===6){kick(.6);kick(.4,TRL_BEAT/2);if(b%2)trlNoise(.22,.32,1500);trlNoise(.04,.1,8000,'highpass',TRL_BEAT/4);trlNoise(.04,.1,8000,'highpass',TRL_BEAT*3/4)}
  else if(shot===7){if(b%2===0)trlTone([220,196,174.6,164.8][(b/2|0)%4],1.6,'triangle',.09)}
}
function trlCut(shot){if(!trlAudio())return;trlDrone();
  if(shot<TRL_SHOTS.length-1){trlTone(55,1.4,'sawtooth',.16,41);trlTone(82.4,1.2,'sawtooth',.1,62);trlNoise(.5,.18,600)}
  else{trlNoise(1.2,.4,400);trlTone(55,3,'sawtooth',.2,50);[220,261.6,329.6,440].forEach((f,i)=>trlTone(f,3.6,'triangle',.07,0,i*.04));
    if(TRL.drone)TRL.drone.g.gain.setTargetAtTime(.0001,AC.currentTime+.4,1)}}
function trlAudioOff(){const D=TRL.drone,O=TRL.out;TRL.drone=null;TRL.out=null;if(!AC||!O)return;const t=AC.currentTime;
  try{O.gain.cancelScheduledValues(t);O.gain.setValueAtTime(O.gain.value,t);O.gain.linearRampToValueAtTime(0,t+.5);setTimeout(()=>{try{D&&D.os.forEach(o=>o.stop());O.disconnect()}catch(e){}},700)}catch(e){}}

/* ---- player ---- */
function trlStart(){
  let el=$('#trl');if(!el){el=document.createElement('div');el.id='trl';
    el.innerHTML='<canvas></canvas><button class="trl-snd" hidden>🔈 Tap for sound</button><button class="trl-skip">Skip ›</button><div class="trl-bar"><i></i></div>';document.body.appendChild(el);
    el.addEventListener('pointerdown',()=>{trlAudio()});
    el.querySelector('.trl-skip').addEventListener('click',e=>{e.stopPropagation();trlEnd()})}
  Object.assign(TRL,{on:true,t:0,beat:-1,shot:-1,last:performance.now()});el.hidden=false;el.classList.remove('gone');trlAudio();
  if(document.fonts&&document.fonts.load)document.fonts.load('700 40px Fredoka').catch(()=>{});
  cancelAnimationFrame(TRL.raf);const f=now=>{if(!TRL.on)return;TRL.raf=requestAnimationFrame(f);const dt=Math.min(.05,(now-TRL.last)/1000);TRL.last=now;trlFrame(dt)};TRL.raf=requestAnimationFrame(f);
}
function trlEnd(){if(!TRL.on)return;TRL.on=false;cancelAnimationFrame(TRL.raf);trlAudioOff();const el=$('#trl');if(!el)return;el.classList.add('gone');setTimeout(()=>{if(!TRL.on)el.hidden=true},600)}
function trlFrame(dt){
  const el=$('#trl'),cv=el.querySelector('canvas'),d=Math.min(window.devicePixelRatio||1,2);
  if(Math.abs(cv.width-el.clientWidth*d)>2||Math.abs(cv.height-el.clientHeight*d)>2){cv.width=el.clientWidth*d;cv.height=el.clientHeight*d}
  const c=cv.getContext('2d'),W=cv.width/d,H=cv.height/d;if(!W||!H)return;
  TRL.t+=dt;if(TRL.t>=TRL_LEN)return trlEnd();
  const [i,st]=trlShotAt(TRL.t),S0=TRL_SHOTS[i],p=Math.min(1,st/S0[1]);
  if(i!==TRL.shot){TRL.shot=i;trlCut(i)}
  const b=Math.floor(TRL.t/TRL_BEAT);if(b!==TRL.beat){TRL.beat=b;trlBeat(b,i)}
  c.setTransform(d,0,0,d,0,0);c.save();const z=1.03+.08*p;c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2+(p-.5)*W*.03*(i%2?-1:1),-H/2);
  try{S0[2](c,W,H,st,p)}catch(e){console.error(e)}c.restore();
  const bar=Math.round(Math.min(H,W)*.05);c.fillStyle='#0c0810';c.fillRect(0,0,W,bar);c.fillRect(0,H-bar,W,bar);
  if(S0[0])trlText(c,W,H,S0[0],st,S0[1],bar);
  const fin=Math.max(0,1-st/.35),fout=i<TRL_SHOTS.length-1?Math.max(0,(st-S0[1]+.25)/.25):0,fa=Math.max(fin,fout);
  if(fa>0){c.fillStyle=`rgba(12,8,16,${fa})`;c.fillRect(0,0,W,H)}
  el.querySelector('.trl-bar i').style.width=(TRL.t/TRL_LEN*100).toFixed(1)+'%';
  const snd=el.querySelector('.trl-snd'),need=PREFS.sound&&AC&&AC.state!=='running';if(snd.hidden===!!need)snd.hidden=!need;
}
function trlText(c,W,H,s,st,dur,bar){
  const a=Math.min(1,Math.max(0,(st-.3)/.35))*Math.min(1,Math.max(0,(dur-st-.15)/.3));if(a<=0)return;
  let fz=Math.max(24,Math.min(58,Math.min(W,H)*.09));c.font=`700 ${fz}px Fredoka,sans-serif`;
  const words=s.split(' '),lines=[];let cur='';for(const w of words){const n=cur?cur+' '+w:w;if(c.measureText(n).width>W*.86&&cur){lines.push(cur);cur=w}else cur=n}lines.push(cur);
  const y0=bar+Math.max(fz*1.3,H*.1),lh=fz*1.08;
  const g=c.createLinearGradient(0,bar,0,y0+lines.length*lh+fz*.6);g.addColorStop(0,`rgba(12,8,16,${.55*a})`);g.addColorStop(1,'rgba(12,8,16,0)');c.fillStyle=g;c.fillRect(0,bar,W,y0+lines.length*lh+fz*.6-bar);
  c.save();c.globalAlpha=a;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';const rise=(1-Math.min(1,(st-.3)/.35))*10;
  lines.forEach((l,k)=>{const y=y0+k*lh+rise;c.fillStyle=INK;c.fillText(l,W/2,y+4);c.lineWidth=Math.max(4,fz*.12);c.strokeStyle=INK;c.strokeText(l,W/2,y);c.fillStyle='#fff6e6';c.fillText(l,W/2,y)});c.restore()}
addEventListener('keydown',e=>{if(TRL.on&&(e.key==='Escape'||e.key==='Enter'||e.key===' ')){e.preventDefault();trlEnd()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&TRL.on)trlEnd()});
// first start only (an existing install sees it once after the update); test scripts (automated browsers) skip it,
// and an address with ?trailer always plays it
if(/[?&]trailer/.test(location.search)||!/notrailer/.test(location.search)&&!navigator.webdriver&&!PREFS.trailerSeen){PREFS.trailerSeen=1;savePrefs();trlStart()}
