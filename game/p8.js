
/* ================= input, loop, backpack, sound, boot ================= */
let AC=null;
function sfx(k){
  if(!PREFS.sound)return;try{
  if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)()}if(AC.state==='suspended')AC.resume();
  const t=AC.currentTime,o=AC.createGain();o.connect(AC.destination);
  const tone=(f,d,type='sine',v=.12,f2)=>{const s=AC.createOscillator();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(g);g.connect(o);s.start(t);s.stop(t+d)};
  const nz=(d,v=.2,f=1200)=>{const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource();s.buffer=b;const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f;const g=AC.createGain();g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(o);s.start(t)};
  ({swing:()=>nz(.12,.08,2500),hit:()=>tone(140,.12,'triangle',.2,60),shot:()=>{nz(.18,.3,1800);tone(200,.1,'square',.06,80)},bow:()=>tone(600,.08,'triangle',.08,300),hurt:()=>tone(220,.2,'sawtooth',.08,110),
    pick:()=>{tone(660,.08,'sine',.1,990)},open:()=>{tone(440,.06);tone(660,.1,'sine',.08)},boom:()=>nz(.6,.35,500),horn:()=>{tone(330,.5,'square',.06);tone(415,.5,'square',.05)},howl:()=>tone(300,.7,'sawtooth',.05,700),crash:()=>nz(.3,.3,900),door:()=>tone(180,.08,'square',.05)})[k]?.()}catch(e){}
}

/* ---- loop ---- */
let LOOP=0,last=0,fpsAcc=0,fpsN=0,slowT=0;
function startLoop(){cancelAnimationFrame(LOOP);last=performance.now();const f=now=>{if(!RUN){return}LOOP=requestAnimationFrame(f);let dt=Math.min(.05,(now-last)/1000);last=now;tick(dt,now/1000)};LOOP=requestAnimationFrame(f)}
function stopLoop(){cancelAnimationFrame(LOOP)}
function tick(dt,t){
  if(!RUN.paused&&$('#modal').hidden){
    RUN.time+=dt;
    if(RUN.inVan)updateCar(dt);else if(!RUN.ending)updatePlayer(dt);fatTick(dt);
    RUN.flowT-=dt;if(RUN.flowT<=0){RUN.flowT=.25;buildFlow()}
    updateZ(dt);updateNests(dt);updateFx(dt);
  }
  drawFrame(t,dt);
  hud(dt);
  fpsAcc+=dt;fpsN++;if(fpsAcc>=1){const fps=fpsN/fpsAcc;fpsAcc=0;fpsN=0;if(fps<38&&PREFS.quality==='full'){slowT++;if(slowT>=3){PREFS.quality='light';savePrefs();rendererInit();msg('Switched to light graphics for speed')}}else slowT=0}
}
let hudT=0,lastActT='';
function hud(dt){
  hudT-=dt;if(hudT>0)return;hudT=.08;
  const P=RUN.P,s=RUN.who;
  $('#m-hp i').style.width=clamp(P.hp/P.max*100,0,100)+'%';$('#m-st i').style.width=clamp(P.st/(P.stMax||100)*100,0,100)+'%';$('#m-bl i').style.width=clamp(P.bl,0,100)+'%';$('#m-ft i').style.width=clamp(P.fat||0,0,100)+'%';$('#m-ft').classList.toggle('hot',(P.fat||0)>=70);
  $('#h-ammo').innerHTML=RUN.inVan?`${ic('fuel')}${S.res.fuel} · ${Math.round(RUN.car.hp)}%`:`${ic('ammo')}${S.res.ammo}`;
  $('#h-bag').innerHTML=`${ic('bag')}${bagUsed()}/${RUN.cap}${RUN.mode==='explore'&&RUN.van?` · ${RUN.trunk.length}/12`:''}`;
  const a=computeAct();RUN.act=a;const B=$('#b-act');
  if(a){const k=a.t+(a.dis?1:0);if(k!==lastActT){B.innerHTML=ic(a.ic)+esc(a.t);lastActT=k}B.hidden=false;B.disabled=!!a.dis}else{B.hidden=true;lastActT=''}
  const M=$('#b-molo');M.hidden=RUN.inVan||RUN.molo<=0;M.innerHTML=ic('fire')+RUN.molo;
  const atk=$('#b-atk'),sh=$('#b-shoot');
  const mode=RUN.inVan?'van':'foot';if(atk.dataset.m!==mode){atk.dataset.m=mode;atk.innerHTML=RUN.inVan?ic('horn')+'Horn':ic('strike')+'Strike';sh.hidden=RUN.inVan;sh.innerHTML=ic('shoot')+'Shoot'}
}

/* ---- touch and mouse ---- */
const JOY={id:null,ox:0,oy:0};
function joySet(x,y){const j=$('#joy');j.style.left=x+'px';j.style.top=y+'px'}
function joyIdle(){const r=$('#run').getBoundingClientRect();joySet(Math.max(90,r.width*.18),r.height-140);$('#joy').classList.add('idle');$('#joy i').style.transform='';}
$('#run').addEventListener('pointerdown',e=>{
  if(!RUN||e.target.closest('button,.hbtn,.hchip'))return;
  if(e.clientX>window.innerWidth*.6&&e.pointerType!=='mouse')return;
  JOY.id=e.pointerId;JOY.ox=e.clientX;JOY.oy=e.clientY;joySet(e.clientX,e.clientY);$('#joy').classList.remove('idle');
  try{$('#run').setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();
});
$('#run').addEventListener('pointermove',e=>{if(e.pointerId!==JOY.id||!RUN)return;let dx=e.clientX-JOY.ox,dy=e.clientY-JOY.oy;const d=Math.hypot(dx,dy),m=52;
  if(d>m){JOY.ox+=dx/d*(d-m);JOY.oy+=dy/d*(d-m);joySet(JOY.ox,JOY.oy);dx=e.clientX-JOY.ox;dy=e.clientY-JOY.oy}
  $('#joy i').style.transform=`translate(${dx}px,${dy}px)`;RUN.in.mx=dx/m;RUN.in.my=dy/m});
const joyEnd=e=>{if(e.pointerId!==JOY.id)return;JOY.id=null;if(RUN){RUN.in.mx=KEYV().x;RUN.in.my=KEYV().y}joyIdle()};
$('#run').addEventListener('pointerup',joyEnd);$('#run').addEventListener('pointercancel',joyEnd);
function holdBtn(id,on,off){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();b.classList.add('held');on()});
  const up=e=>{b.classList.remove('held');off&&off()};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);b.addEventListener('contextmenu',e=>e.preventDefault())}
holdBtn('#b-atk',()=>{if(!RUN)return;if(RUN.inVan)horn();else RUN.in.atk=true},()=>{if(RUN)RUN.in.atk=false});
holdBtn('#b-shoot',()=>{if(!RUN||RUN.inVan)return;RUN.in.shoot=true},()=>{if(RUN)RUN.in.shoot=false});
holdBtn('#b-molo',()=>{if(RUN)throwMolo()});
holdBtn('#b-act',()=>{if(RUN&&RUN.act&&!RUN.act.dis&&RUN.act.f){RUN.act.f();hudT=0}});

/* ---- keyboard ---- */
const KEYS=new Set();
function KEYV(){let x=0,y=0;if(KEYS.has('a')||KEYS.has('arrowleft'))x--;if(KEYS.has('d')||KEYS.has('arrowright'))x++;if(KEYS.has('w')||KEYS.has('arrowup'))y--;if(KEYS.has('s')||KEYS.has('arrowdown'))y++;const d=Math.hypot(x,y)||1;return {x:x/d,y:y/d}}
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(!RUN||$('#run').hidden){if(k==='escape'&&!$('#modal').hidden&&mOpen&&!mOpen.locked)nextModal();return}
  if(!$('#modal').hidden){if(k==='escape'||k==='i'||k==='tab'){e.preventDefault();closeModalNow()}return}
  if(['tab',' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
  if(e.repeat&&!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','j',' ','k'].includes(k))return;
  KEYS.add(k);if(JOY.id==null){const v=KEYV();RUN.in.mx=v.x;RUN.in.my=v.y}
  if(k==='j'||k===' '){if(RUN.inVan){if(!e.repeat)horn()}else RUN.in.atk=true}
  if(k==='h'&&RUN.inVan)horn();
  if(k==='k'){if(!RUN.inVan)RUN.in.shoot=true}
  if(k==='q')throwMolo();
  if(k==='e'&&RUN.act&&!RUN.act.dis&&RUN.act.f){RUN.act.f();hudT=0}
  if(k==='i'||k==='tab')openBag();
  if(k==='escape')openPause();
});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();KEYS.delete(k);if(!RUN)return;if(JOY.id==null){const v=KEYV();RUN.in.mx=v.x;RUN.in.my=v.y}
  if(k==='j'||k===' ')RUN.in.atk=false;if(k==='k')RUN.in.shoot=false});
addEventListener('blur',()=>{KEYS.clear();if(RUN){RUN.in={mx:0,my:0,atk:false,shoot:false}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&RUN&&!RUN.done&&$('#modal').hidden)openPause();if(document.hidden&&S)save()});

/* ---- backpack ---- */
let BAGC=null;
function openBag(cont,keep){
  if(!RUN||RUN.done)return;if(!keep&&$('#modal').hidden){BSEL=null;BSWAP=false}BAGC=cont||BAGC;RUN.in.atk=RUN.in.shoot=false;RUN.paused='modal';
  if(!$('#modal').hidden)return renderBag();
  modal({t:`${ic('bag')} Backpack`,h:'',tapOut:true,btns:[{t:'Back to the run',cls:'pri',fn:()=>{BAGC=null}}],onshow:renderBag});
}
function nearVan(){return RUN.mode==='explore'&&RUN.car.hp>0&&(RUN.inVan||hyp(RUN.car.x-RUN.P.x,RUN.car.y-RUN.P.y)<90)}
function nearDrops(){return RUN.drops.filter(d=>hyp(d.x-RUN.P.x,d.y-RUN.P.y)<90)}
function itemRow(it,btns,cur){
  let extra='',tag='';if(it.k==='gear'){const sl=slotOf(it.g);tag=`<span class="tagx">${SLOT_N[sl]}</span>`;extra=cmp(it.g,RUN.who.gear[sl])}
  return `<div class="item"><div><b style="color:${it.k==='res'?'inherit':'inherit'}">${ic(itemIc(it))} ${esc(itemName(it))}</b>${tag} ${extra}${it.k==='gear'?`<br><small>${esc(GEAR(it.g).d)}</small>${statCmp(RUN.who,it.g)}`:''}</div><div class="ibtns">${btns}</div></div>`;
}
/* ---- pause ---- */
function openPause(){
  if(!RUN||RUN.done)return;RUN.in.atk=RUN.in.shoot=false;RUN.paused='modal';
  modal({t:'Paused',tapOut:true,h:`<p>${esc(fullName(RUN.who))} at ${esc(RUN.mode==='quick'?LOCS[RUN.loc].n:REGIONS[RUN.region].n)}. ${TODS[RUN.tod].n}${RUN.rain?', raining':''}. Threat: ${TIERN[RUN.tier]}.</p><p class="muted">${plural(RUN.kills,'kill')}, ${plural(RUN.searches,'search','searches')} so far.</p>`,
    btns:[{t:'Resume',cls:'pri'},{t:`Sound: ${PREFS.sound?'on':'off'}`,fn:()=>{PREFS.sound=!PREFS.sound;savePrefs();setTimeout(openPause,0)}},{t:`Vibration: ${PREFS.haptics!==false?'on':'off'}`,fn:()=>{PREFS.haptics=PREFS.haptics===false;savePrefs();setTimeout(openPause,0)}},
      {t:`View: ${gfx3()?'3D':'2D'}`,fn:()=>{PREFS.gfx=gfx3()?'2d':'3d';G3FAIL=false;savePrefs();resize();rendererInit();setTimeout(openPause,0)}},
      ...(gfx3()?[{t:`Camera: ${PREFS.cam==='classic'?'classic':'tilted'}`,fn:()=>{PREFS.cam=PREFS.cam==='classic'?'tilted':'classic';savePrefs();setTimeout(openPause,0)}}]:[]),
      {t:`Graphics: ${PREFS.quality}`,fn:()=>{PREFS.quality=PREFS.quality==='full'?'light':'full';savePrefs();slowT=-30;resize();rendererInit();setTimeout(openPause,0)}},
      {t:'How to play',fn:()=>{setTimeout(()=>{RUN.paused='modal';modal({t:'How to play',h:HOWTO})},0)}},
      {t:'Abandon the run',cls:'red',fn:()=>{setTimeout(()=>{RUN.paused='modal';modal({t:'Abandon the run?',h:'<p>You drop everything you found and run home. You lose 10 health.</p>',btns:[{t:'Abandon',cls:'red',fn:()=>{setTimeout(()=>endRun('abandon'),0)}},{t:'Keep going',cls:'ghost'}]})},0)}}]});
}

/* ---- title and boot ---- */
let TLOOP=0;
function titleRefresh(){
  const d=load();const b=$('#b-cont');
  if(d){b.hidden=false;b.innerHTML=`Continue <small style="font-family:var(--f-b);font-weight:700;font-size:13px;opacity:.8">· Day ${d.day}, ${plural(d.surv.length,'survivor')}</small>`}else b.hidden=true;
  titleResize();cancelAnimationFrame(TLOOP);const f=n=>{if($('#title').hidden)return;drawTitle(n/1000);TLOOP=requestAnimationFrame(f)};TLOOP=requestAnimationFrame(f);
}
joyIdle();
titleRefresh();
// the title is drawn again once the whole page script has run, so a save is offered even if something it needs is defined
// further down the page (that is how the Continue button went missing in 1.1)
setTimeout(()=>{if(!$('#title').hidden)titleRefresh()},0);
// native storage is the real copy: pull it in, and redraw the title if it differed (an older build's save is copied over)
KV.sync([SAVE_KEY,PREF_KEY,FULL_KEY,ACH_KEY]).then(ch=>{if(ch.includes(PREF_KEY))loadPrefs();
  if(ch.includes(ACH_KEY)&&typeof achReload==='function')achReload();if(ch.length&&!$('#title').hidden)titleRefresh()});
