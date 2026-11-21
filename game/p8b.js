/* ================= backpack: pictogram grid ================= */
const PICC={};
function itemPic(it){
  const key=it.k==='gear'?'g:'+it.g:it.k==='res'?'r:'+it.r:it.k==='note'?'note':it.k==='story'?'s:'+it.s:it.k;
  if(PICC[key])return PICC[key];
  const S2=96,cv=document.createElement('canvas');cv.width=cv.height=S2;const c=cv.getContext('2d');c.scale(S2/48,S2/48);c.lineJoin='round';c.lineCap='round';
  if(it.k==='gear'){const sl=slotOf(it.g),g=it.g;
    if(sl==='melee'){c.save();c.translate(10,38);c.rotate(-Math.PI/4);weaponShape(c,g,34);c.restore()}
    else if(sl==='gun'){c.save();c.translate(24,24);c.rotate(-.2);gunPic(c,g);c.restore()}
    else if(sl==='armor'){const col=ARMOR[g].col||'#d8d2c4';c.beginPath();c.moveTo(14,9);c.lineTo(20,7);c.quadraticCurveTo(24,11,28,7);c.lineTo(34,9);c.lineTo(43,22);c.lineTo(37,26);c.lineTo(34,21);c.lineTo(34,41);c.lineTo(14,41);c.lineTo(14,21);c.lineTo(11,26);c.lineTo(5,22);c.closePath();fs(c,col,2.4);
      c.strokeStyle=INK;c.lineWidth=1.6;c.beginPath();c.moveTo(24,11);c.lineTo(24,41);c.stroke();if(g==='hazmat'){rr(c,17,13,14,8,3);fs(c,'#9fd6f0',1.6)}if(g==='moto'||g==='riot'){rr(c,15,24,18,6,2);fs(c,'#6c7480',1.4)}}
    else{const col=BAGS[g].col;rr(c,11,12,26,30,8);fs(c,col,2.4);rr(c,13,12,22,12,6);fs(c,shade(col,-.2),2);rr(c,17,29,14,9,3);fs(c,shade(col,.15),1.8);c.strokeStyle=INK;c.lineWidth=2.2;c.beginPath();c.arc(24,12,6,Math.PI,0);c.stroke();circ(c,24,24,1.8,'#ffcf4a',1)}}
  else if(it.k==='res'){const r=it.r;
    if(r==='food'){rr(c,12,12,24,28,4);fs(c,'#cfd6dc');rr(c,12,18,24,15,1);fs(c,'#f2c443',2);ell(c,24,12,12,3.5,'#e8edf1',2);c.fillStyle='#e05a47';c.beginPath();c.arc(24,25.5,4,0,6.3);c.fill()}
    else if(r==='meds'){rr(c,9,14,30,24,4);fs(c,'#fff');c.fillStyle='#e8573f';c.fillRect(21.5,18,5,16);c.fillRect(16,23.5,16,5);rr(c,18,9,12,6,2);fs(c,'#e8edf1',2)}
    else if(r==='ammo'){for(const x of [14,22,30]){rr(c,x-3,20,7,20,2);fs(c,'#e2a93a',2);c.beginPath();c.moveTo(x-3,21);c.quadraticCurveTo(x+.5,8,x+4,21);c.closePath();fs(c,'#c9832a',2)}}
    else if(r==='mats'){for(const [y,a] of [[30,-.12],[22,.1],[14,-.05]]){c.save();c.translate(24,y);c.rotate(a);rr(c,-17,-4,34,8,2);fs(c,'#c99561',2);c.fillStyle='#8a939c';c.fillRect(-12,-1,3,3);c.fillRect(9,-1,3,3);c.restore()}}
    else{rr(c,11,13,26,29,4);fs(c,'#e8573f');c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(15,18);c.lineTo(33,37);c.moveTo(33,18);c.lineTo(15,37);c.stroke();rr(c,28,7,7,8,2);fs(c,'#3c3f4a',2);rr(c,15,7,10,6,2);fs(c,'#c0412c',2)}}
  else if(it.k==='pk'){rr(c,15,15,18,26,4);fs(c,'#f3a43a');rr(c,13,8,22,8,3);fs(c,'#fff');rr(c,17,23,14,10,2);fs(c,'#fff',1.6)}
  else if(it.k==='molo'){rr(c,16,18,16,24,6);fs(c,'#7fc39a');rr(c,20,9,8,11,2);fs(c,'#7fc39a');c.fillStyle='#ff8c3a';c.beginPath();c.moveTo(24,1);c.quadraticCurveTo(31,6,26,11);c.lineTo(22,11);c.quadraticCurveTo(17,6,24,1);c.fill()}
  else if(it.k==='note'){c.save();c.translate(24,24);c.rotate(-.12);rr(c,-13,-16,26,32,2);fs(c,'#fff6e6');c.strokeStyle='rgba(58,42,34,.55)';c.lineWidth=1.6;c.beginPath();for(let y=-9;y<12;y+=5){c.moveTo(-8,y);c.lineTo(8,y)}c.stroke();c.restore()}
  else{rr(c,9,13,30,24,3);fs(c,'#cfe4ff');rr(c,9,10,13,6,2);fs(c,'#a7c8f0',2);c.fillStyle='#6b4fa8';c.fillRect(17,22,14,3)}
  return PICC[key]=cv.toDataURL();
}
function gunPic(c,g){const M='#3c3f4a',W='#8a5a2e';
  if(g==='pistol'||g==='revolver'){rr(c,-14,-9,26,9,2);fs(c,M,2.2);c.beginPath();c.moveTo(2,-1);c.lineTo(10,-1);c.lineTo(13,14);c.lineTo(4,14);c.closePath();fs(c,W,2.2);c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.arc(1,3,4,0,Math.PI);c.stroke();if(g==='revolver'){rr(c,-4,-12,10,12,3);fs(c,'#6c7480',2)}}
  else if(g==='smg'){rr(c,-18,-7,32,10,2);fs(c,M,2.2);rr(c,-4,2,7,15,2);fs(c,M,2);rr(c,8,1,7,10,2);fs(c,W,2);rr(c,14,-6,8,6,2);fs(c,'#6c7480',2)}
  else if(g==='crossbow'){rr(c,-18,-3,34,7,2);fs(c,W,2.2);c.strokeStyle=INK;c.lineWidth=3.5;c.beginPath();c.moveTo(-12,-17);c.quadraticCurveTo(-20,0,-12,17);c.stroke();c.strokeStyle='#8a939c';c.lineWidth=1.5;c.beginPath();c.moveTo(-12,-16);c.lineTo(6,0);c.lineTo(-12,16);c.stroke()}
  else{const L=g==='rifle'?40:36;rr(c,-L/2,-4,L*.72,7,2);fs(c,M,2.2);c.beginPath();c.moveTo(L*.12,-5);c.lineTo(L/2,-3);c.lineTo(L/2+1,9);c.lineTo(L*.32,4);c.lineTo(L*.12,5);c.closePath();fs(c,W,2.2);if(g==='rifle'){rr(c,-6,-11,14,5,2);fs(c,'#6c7480',2)}else{rr(c,-L/2+4,3,14,5,2);fs(c,W,2)}}}
let BSEL=null,BSWAP=false;
function bagSrcList(src){return src==='bag'?RUN.bag:src==='cont'?(BAGC&&BAGC.items)||[]:src==='van'?RUN.trunk:null}
function badge(it){if(it.k!=='gear')return '';const cur=RUN.who.gear[slotOf(it.g)];if(cur===it.g)return '';return isBetter(it.g)?'<span class="bd up">▲</span>':gearScore(it.g)<gearScore(cur)-1e-6?'<span class="bd dn">▼</span>':''}
function tile(it,src,ref,extra=''){
  const sel=BSEL&&BSEL.src===src&&BSEL.it===it,q=it.k==='res'?`<span class="q">${it.n}</span>`:it.k==='gear'&&S.upg[it.g]?`<span class="q">+${S.upg[it.g]}</span>`:'';
  return `<button class="bslot${sel?' sel':''}${extra}" data-a="bagop" data-g="sel:${src}:${ref}" style="--tc:${it.k==='res'?RES_C[it.r]+'33':it.k==='gear'?'#fff6e6':'#eef4ff'}"><img src="${itemPic(it)}" alt="${esc(itemName(it))}">${q}${badge(it)}</button>`;
}
function emptyTile(n=1,cls=''){return Array.from({length:n},()=>`<div class="bslot empty${cls}"></div>`).join('')}
function renderBag(){
  if(!RUN)return;const s=RUN.who,b=$('#m-body');let h='';
  // keep the selection valid
  if(BSEL){const L=BSEL.src==='ground'?null:BSEL.src==='eq'?null:bagSrcList(BSEL.src);
    if(BSEL.src==='ground'&&!RUN.drops.includes(BSEL.d))BSEL=null;else if(L&&!L.includes(BSEL.it))BSEL=null;else if(BSEL&&BSEL.src==='eq')BSEL.it={k:'gear',g:s.gear[BSEL.sl]}}
  if(!BSEL||BSEL.src==='bag'||BSEL.src==='eq')BSWAP=false;
  h+=`<div class="bsec"><div class="eyebrow">Equipped</div><div class="bgrid eqg" data-zone="eq">${SLOTS.map(([k,n])=>{const it={k:'gear',g:s.gear[k]};const sel=BSEL&&BSEL.src==='eq'&&BSEL.sl===k;return `<div class="eqc"><button class="bslot${sel?' sel':''}" data-a="bagop" data-g="sel:eq:${k}" style="--tc:#e9f3ff"><img src="${itemPic(it)}" alt="">${S.upg[it.g]?`<span class="q">+${S.upg[it.g]}</span>`:''}</button><small>${n}</small></div>`}).join('')}</div></div>`;
  const used=bagUsed(),free=Math.max(0,RUN.cap-used),sw=BSWAP?' swapt':'';
  h+=`<div class="bsec"><div class="eyebrow">Backpack ${used}/${RUN.cap}${BSWAP?' · <b style="color:#c0412c">tap an item to swap</b>':''}</div><div class="bgrid" data-zone="bag">${RUN.bag.map((it,i)=>itemSlot(it)?tile(it,'bag',i,sw):'').join('')}${emptyTile(free)}${RUN.bag.map((it,i)=>itemSlot(it)?'':tile(it,'bag',i)).join('')}</div></div>`;
  const near=[];
  if(BAGC&&BAGC.items&&BAGC.items.length&&hyp(BAGC.x-RUN.P.x,BAGC.y-RUN.P.y)<90)near.push(['In the '+CONT[BAGC.kind].n,BAGC.items.map((it,i)=>tile(it,'cont',i)).join(''),'takeall','cont']);
  const nd=nearDrops();if(nd.length)near.push(['On the ground',nd.map(d=>tile(d.it,'ground',RUN.drops.indexOf(d))).join(''),'pickall','ground']);
  if(nearVan())near.push([`Van trunk ${RUN.trunk.length}/12`,RUN.trunk.map((it,i)=>tile(it,'van',i)).join('')+emptyTile(Math.max(0,12-RUN.trunk.length)),null,'van']);
  for(const [t,g,all,z] of near)h+=`<div class="bsec"><div class="c-h"><div class="eyebrow">${t}</div>${all?`<button class="btn sm" data-a="bagop" data-g="${all}:0">Take all</button>`:''}</div><div class="bgrid" data-zone="${z}">${g}</div></div>`;
  // details of the selected item
  if(BSEL){const it=BSEL.it,src=BSEL.src,full=bagUsed()>=RUN.cap,btn=(t,g,cls='')=>`<button class="btn sm ${cls}" data-a="bagop" data-g="${g}">${t}</button>`;let bt='';
    if(src==='bag'){if(it.k==='gear')bt+=btn('Equip','eq',isBetter(it.g)?'pri':'');if(nearVan()&&itemSlot(it))bt+=btn('To van','tovan');if(itemSlot(it))bt+=btn('Drop','drop','ghost')}
    else if(src!=='eq'){if(it.k==='gear')bt+=btn(isBetter(it.g)?'Equip ▲':'Equip','eqx',isBetter(it.g)?'pri':'');
      if(!full||!itemSlot(it))bt+=btn('Take','take',it.k==='gear'&&isBetter(it.g)?'':'pri');
      if(itemSlot(it)&&RUN.bag.some(itemSlot))bt+=btn(BSWAP?'Cancel swap':'Swap with bag item','swap',full&&!BSWAP?'pri':'')}
    const where=src==='eq'?'Equipped':src==='bag'?'In your backpack':src==='ground'?'On the ground':src==='van'?'In the van':'In the '+CONT[BAGC.kind].n;
    h+=`<div class="bdet"><div class="bslot big" style="--tc:#fff6e6"><img src="${itemPic(it)}" alt=""></div><div class="bdi"><b>${esc(itemName(it))}</b> <small class="muted">${where}</small>${it.k==='gear'?`<div><small>${esc(GEAR(it.g).d)}</small></div>${statCmp(s,it.g)}`:''}${full&&src!=='bag'&&src!=='eq'&&itemSlot(it)&&!BSWAP?'<div><small style="color:#c0412c;font-weight:700">Backpack full: swap it for something.</small></div>':''}<div class="row" style="margin-top:6px;gap:6px">${bt}</div></div></div>`}
  else h+=`<p class="muted" style="margin:6px 0">Tap an item for its stats, or drag it: onto Equipped to wear it, into the backpack to take it, onto the van or the ground to leave it.</p>`;
  h+=`<div class="row" style="gap:6px;margin-top:4px"><span class="chip">${ic('pill')}Painkillers ×${RUN.pk}</span><button class="btn sm grn" data-a="bagop" data-g="pk:0" ${RUN.pk<=0||RUN.P.hp>=RUN.P.max?'disabled':''}>Use</button><span class="chip">${ic('fire')}Molotovs ×${RUN.molo}</span></div>`;
  h+=`<p class="muted" style="font-size:12px;margin:4px 0 0">Only what's in the backpack${RUN.mode==='explore'?' or the van':''} comes home.</p>`;
  b.innerHTML=h;
}
function openBagSel(sel){BSEL=sel;BSWAP=!!sel.swap;openBag(null,true);renderBag()}
function dropAt(it){const P=RUN.P;const d={x:P.x+R(-16,16),y:P.y+R(6,16),it,bob:R(0,6),noauto:1};RUN.drops.push(d);return d}
ACT.bagop=g=>{
  if(!RUN)return;const parts=g.split(':'),op=parts[0],s=RUN.who;
  if(op==='sel'){const src=parts[1],ref=parts[2];let nb=null;
    if(src==='eq')nb={src,sl:ref,it:{k:'gear',g:s.gear[ref]}};
    else if(src==='ground'){const d=RUN.drops[+ref];if(d)nb={src,d,it:d.it}}
    else{const L=bagSrcList(src),it=L&&L[+ref];if(it)nb={src,it}}
    // finishing a swap: the outside item goes into the bag, the bag item goes where it came from
    if(BSWAP&&BSEL&&nb&&nb.src==='bag'&&itemSlot(nb.it)){const out=BSEL,bi=RUN.bag.indexOf(nb.it);
      if(out.src==='ground'){RUN.drops=RUN.drops.filter(x=>x!==out.d);const d=dropAt(nb.it);d.x=out.d.x;d.y=out.d.y}
      else{const L=bagSrcList(out.src),oi=L.indexOf(out.it);if(oi<0){BSWAP=false;return renderBag()}L.splice(oi,1,nb.it)}
      RUN.bag.splice(bi,1,out.it);sfx('pick');BSWAP=false;BSEL={src:'bag',it:out.it};
      if(out.it.k==='gear'&&isBetter(out.it.g)){RUN.bag.splice(RUN.bag.indexOf(out.it),1);runEquip(out.it.g);BSEL=null}
      return renderBag()}
    BSEL=nb&&BSEL&&BSEL.it===nb.it&&BSEL.src===nb.src?null:nb;if(!BSEL||BSEL.src==='bag')BSWAP=false;return renderBag()}
  const it=BSEL&&BSEL.it,src=BSEL&&BSEL.src;
  const removeOut=()=>{if(src==='ground')RUN.drops=RUN.drops.filter(x=>x!==BSEL.d);else{const L=bagSrcList(src),i=L.indexOf(it);if(i>=0)L.splice(i,1)}};
  if(op==='eq'&&it&&src==='bag'){RUN.bag.splice(RUN.bag.indexOf(it),1);runEquip(it.g);BSEL=null}
  if(op==='eqx'&&it){removeOut();runEquip(it.g);msg(`Equipped ${GEAR(it.g).n}`,2);BSEL=null}
  if(op==='drop'&&it&&src==='bag'){RUN.bag.splice(RUN.bag.indexOf(it),1);dropAt(it);BSEL=null}
  if(op==='tovan'&&it&&src==='bag'){if(RUN.trunk.length>=12){msg('The trunk is full.');return}RUN.bag.splice(RUN.bag.indexOf(it),1);RUN.trunk.push(it);BSEL=null}
  if(op==='take'&&it){if(src==='ground'){if(takeItem(it,[it])){RUN.drops=RUN.drops.filter(x=>x!==BSEL.d);BSEL=null}}else{if(takeItem(it,bagSrcList(src)))BSEL=null}}
  if(op==='swap'){BSWAP=!BSWAP}
  if(op==='takeall'&&BAGC){for(const x of BAGC.items.slice())if(!takeItem(x,BAGC.items))break;BSEL=null}
  if(op==='pickall'){for(const d of nearDrops()){if(!takeItem(d.it,[d.it]))break;RUN.drops=RUN.drops.filter(x=>x!==d)}BSEL=null}
  if(op==='pk')usePk();
  renderBag();
};
