/* ================= open world travel: walk or drive to a chosen place ================= */
// RUN.dest = location key. Runs to a place now start at home in the open world; the HUD shows an arrow,
// the distance and the name, the minimap and screen-edge arrows mark the spot, and other regions route via the highway exits.
function navPoint(){
  const k=RUN&&RUN.dest;if(!k||!LOCS[k])return null;const L=LOCS[k],M=RUN.M;
  if(L.r===RUN.region){const B=M.bld.find(b=>b.loc===k&&b.label)||M.bld.find(b=>b.loc===k);if(!B)return null;
    return {x:(B.x+B.w/2)*T,y:(B.y+B.h/2)*T,r:Math.max(B.w,B.h)*T/2+40,label:L.n,here:true}}
  const east=REGION_ORDER.indexOf(L.r)>REGION_ORDER.indexOf(RUN.region),ex=M.exits&&M.exits[east?'e':'w'];if(!ex)return null;
  const nx=REGIONS[RUN.region][east?'next':'prev'];
  return {x:ex.x+(east?-8:8),y:ex.y,r:3*T,label:`${L.n} (via ${REGIONS[nx].sn||REGIONS[nx].n})`,here:false};
}
function navUpdate(){
  const el=$('#nav');if(!el)return;if(!RUN||!RUN.dest||RUN.done){el.hidden=true;$('#run').classList.remove('hasnav');return}
  const d=navPoint();if(!d){el.hidden=true;return}
  const o=RUN.inVan?RUN.car:RUN.P,dx=d.x-o.x,dy=d.y-o.y,dist=Math.hypot(dx,dy);
  $('#run').classList.add('hasnav');el.hidden=false;
  if(d.here&&dist<d.r){if(!RUN.arrived){RUN.arrived=1;msg(`You reached ${LOCS[RUN.dest].n}. Search the buildings, then head home.`,3.5);sfx('pick')}
    el.className='arrived';el.innerHTML=`${ic('flag')}<span>${esc(LOCS[RUN.dest].n)}</span><b>here</b>`;return}
  el.className='';
  const deg=Math.atan2(dy,dx)*180/Math.PI;
  el.innerHTML=`<i style="transform:rotate(${deg.toFixed(0)}deg)"><svg viewBox="0 0 24 24"><path d="M3 12h15M12 5l7 7-7 7"/></svg></i><span>${esc(d.label)}</span><b>${Math.max(1,Math.round(dist/16))} m</b>`;
}
setInterval(()=>{try{if(RUN&&!$('#run').hidden)navUpdate()}catch(e){}},150);
ACT.goto=g=>{
  const s=alive().find(x=>x.id===UI.runWho&&!x.ran)||alive().find(x=>!x.ran);if(!s||!UI.loc)return;const L=LOCS[UI.loc],van=g==='van';
  if(van&&(S.res.fuel<1||S.van.hp<=0))return toast('The van needs fuel and repairs first.');
  if(!van&&L.r!=='ashfield')return toast('Too far to walk. Take the van.');
  startRun({mode:'explore',who:s,van,region:'ashfield',dest:UI.loc});
};
ACT.walk=()=>{const who=alive().filter(s=>!s.ran);if(!who.length){toast('Everyone has been out today.');return}
  modal({t:'Who goes on foot?',tapOut:true,h:'<p>Walk out from the base and explore Ashfield on foot. Quieter than the van and no fuel, but you carry less. The van stays parked at home.</p>',btns:[...who.map(s=>({t:`${esc(fullName(s))} · ${Math.round(s.hp)} hp`,fn:()=>{setTimeout(()=>startRun({mode:'explore',who:s,van:false,region:'ashfield'}),0)}})),{t:'Cancel',cls:'ghost'}]})};
