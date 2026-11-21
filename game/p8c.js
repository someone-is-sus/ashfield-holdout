/* ================= backpack: drag and drop, tap outside to close ================= */
// Drag any tile onto another section: Equipped (wear it), Backpack (take it, or swap onto a bag item when full),
// Van trunk (stow it) or On the ground (drop it). Touch: hold briefly, then drag, so the sheet still scrolls.
const DRAG={on:false,pend:null,src:null,ghost:null,timer:0,x0:0,y0:0,used:false};
function dragZoneAt(x,y){const el=document.elementFromPoint(x,y);if(!el)return null;const z=el.closest('[data-zone]');const t=el.closest('.bslot[data-g^="sel:"]');return z?{zone:z.dataset.zone,tile:t,el:z}:null}
function dragStart(){
  const d=DRAG.pend;if(!d)return;DRAG.on=true;DRAG.src=d.btn.dataset.g.slice(4);const r=d.btn.getBoundingClientRect();
  const g=document.createElement('div');g.className='bdrag';g.innerHTML=d.btn.innerHTML;g.style.width=r.width+'px';g.style.height=r.height+'px';document.body.appendChild(g);DRAG.ghost=g;
  d.btn.classList.add('dragging');dragMove(DRAG.x0,DRAG.y0);if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}
}
function dragMove(x,y){const g=DRAG.ghost;if(!g)return;g.style.transform=`translate(${x-g.offsetWidth/2}px,${y-g.offsetHeight*.75}px)`;
  document.querySelectorAll('.bgrid.dz').forEach(e=>e.classList.remove('dz'));const z=dragZoneAt(x,y);if(z)z.el.classList.add('dz')}
function dragEnd(x,y,cancel){
  clearTimeout(DRAG.timer);const was=DRAG.on;DRAG.pend=null;
  if(DRAG.ghost){DRAG.ghost.remove();DRAG.ghost=null}document.querySelectorAll('.dragging').forEach(e=>e.classList.remove('dragging'));document.querySelectorAll('.bgrid.dz').forEach(e=>e.classList.remove('dz'));
  DRAG.on=false;if(!was)return;DRAG.used=true;setTimeout(()=>DRAG.used=false,60);if(cancel||!RUN)return;
  const z=dragZoneAt(x,y);if(!z)return;bagDrop(DRAG.src,z)
}
function bagDrop(srcRef,z){
  const [src,ref]=srcRef.split(':');if(src===z.zone)return;
  // pick up the dragged item exactly like a tap would
  BSEL=null;BSWAP=false;ACT.bagop('sel:'+srcRef);if(!BSEL)return;const it=BSEL.it;
  if(z.zone==='eq'){if(it.k!=='gear'){msg('Only gear can be equipped.');BSEL=null;return renderBag()}return ACT.bagop(src==='bag'?'eq':'eqx')}
  if(z.zone==='bag'){
    if(src==='eq'){BSEL=null;return renderBag()}
    const target=z.tile&&z.tile.dataset.g.startsWith('sel:bag:')?z.tile.dataset.g:null;
    if(itemSlot(it)&&bagUsed()>=RUN.cap&&target){BSWAP=true;return ACT.bagop(target)}
    return ACT.bagop('take')}
  if(src!=='bag'){BSEL=null;return renderBag()}
  if(z.zone==='van')return ACT.bagop('tovan');
  if(z.zone==='ground'||z.zone==='cont')return ACT.bagop('drop');
  BSEL=null;renderBag();
}
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest&&e.target.closest('#m-body .bslot[data-g^="sel:"]');if(!b||!RUN||e.button>0)return;
  DRAG.pend={btn:b,id:e.pointerId,type:e.pointerType};DRAG.x0=e.clientX;DRAG.y0=e.clientY;clearTimeout(DRAG.timer);
  if(e.pointerType!=='mouse')DRAG.timer=setTimeout(()=>{if(DRAG.pend)dragStart()},230);
});
document.addEventListener('pointermove',e=>{
  if(DRAG.on){dragMove(e.clientX,e.clientY);return}
  const d=DRAG.pend;if(!d||d.id!==e.pointerId)return;const m=Math.hypot(e.clientX-DRAG.x0,e.clientY-DRAG.y0);
  if(m>8){if(d.type==='mouse'){DRAG.x0=e.clientX;DRAG.y0=e.clientY;dragStart()}else{clearTimeout(DRAG.timer);DRAG.pend=null}}
});
document.addEventListener('touchmove',e=>{if(DRAG.on)e.preventDefault()},{passive:false});
document.addEventListener('pointerup',e=>{if(DRAG.on||DRAG.pend)dragEnd(e.clientX,e.clientY,false)});
document.addEventListener('pointercancel',e=>{if(DRAG.on||DRAG.pend)dragEnd(e.clientX,e.clientY,true)});
document.addEventListener('contextmenu',e=>{if(DRAG.on||DRAG.pend)e.preventDefault()});
// a finished drag must not also count as a tap
document.addEventListener('click',e=>{if(DRAG.used){e.stopPropagation();e.preventDefault()}},true);
// tap on the dimmed area outside a dialog that allows it (backpack, pause) closes it
let MDOWN=null;
document.addEventListener('pointerdown',e=>{MDOWN=e.target},true);
document.addEventListener('click',e=>{const M=$('#modal');if(e.target!==M||MDOWN!==M||!mOpen||!mOpen.tapOut)return;const b=$('#m-btns button');if(b)b.click()});
