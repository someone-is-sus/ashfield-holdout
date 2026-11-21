/* ================= open world travel: walk or drive to a chosen place ================= */
// RUN.dest = location key. Runs to a place now start at home in the open world; the HUD shows an arrow,
// the distance and the name, the minimap and screen-edge arrows mark the spot, and other regions route via the highway exits.
function navPoint(){
  const k=RUN&&RUN.dest;if(!k||!LOCS[k])return null;const L=LOCS[k],M=RUN.M;
  // after reaching the place, the arrow points the way home
  if(RUN.arrived&&RUN.time-(RUN.arrivedT||0)>6){if(M.home)return {x:M.home.x,y:M.home.y,r:60,label:'Home',home:true};if(M.gate)return {x:M.gate.x,y:M.gate.y,r:60,label:'Home (leave town)',home:true};return null}
  if(L.r===RUN.region){const B=M.bld.find(b=>b.loc===k&&b.label)||M.bld.find(b=>b.loc===k);if(!B)return null;
    return {x:(B.x+B.w/2)*T,y:(B.y+B.h/2)*T,r:Math.max(B.w,B.h)*T/2+40,label:L.n,here:true}}
  if(RUN.region==='valley'){const g=(M.gates||[]).find(q=>q.r===L.r);if(!g)return null;return {x:g.x,y:g.y,r:60,label:`${L.n} (${REGIONS[L.r].n} gate)`}}
  if(M.gate)return {x:M.gate.x,y:M.gate.y,r:60,label:`${L.n} (leave ${REGIONS[RUN.region].n})`};
  return null;
}
function navUpdate(){
  const el=$('#nav');if(!el)return;if(!RUN||!RUN.dest||RUN.done){el.hidden=true;$('#run').classList.remove('hasnav');return}
  const d=navPoint();if(!d){el.hidden=true;return}
  const o=RUN.inVan?RUN.car:RUN.P,dx=d.x-o.x,dy=d.y-o.y,dist=Math.hypot(dx,dy);
  $('#run').classList.add('hasnav');el.hidden=false;
  if(d.here&&dist<d.r){if(!RUN.arrived){RUN.arrived=1;RUN.arrivedT=RUN.time;msg(`You reached ${LOCS[RUN.dest].n}. Search the buildings, then head home.`,3.5);sfx('pick')}
    el.className='arrived';el.innerHTML=`${ic('flag')}<span>${esc(LOCS[RUN.dest].n)}</span><b>here</b>`;return}
  el.className='';
  const deg=Math.atan2(dy,dx)*180/Math.PI;
  el.innerHTML=`<i style="transform:rotate(${deg.toFixed(0)}deg)"><svg viewBox="0 0 24 24"><path d="M3 12h15M12 5l7 7-7 7"/></svg></i><span>${esc(d.label)}</span><b>${Math.max(1,Math.round(dist/16))} m</b>`;
}
setInterval(()=>{try{if(RUN&&!$('#run').hidden)navUpdate()}catch(e){}},150);
ACT.goto=g=>{
  const s=alive().find(x=>x.id===UI.runWho&&canGo(x))||alive().find(canGo);if(!s||!UI.loc)return;const L=LOCS[UI.loc],van=g==='van';
  if(van&&(S.res.fuel<1||S.van.hp<=0))return toast('The van needs fuel and repairs first.');
  startRun({mode:'explore',who:s,van,region:'valley',dest:UI.loc});
};
ACT.walk=()=>{const who=alive().filter(canGo);if(!who.length){toast('Everyone is out or too tired today.');return}
  modal({t:'Who goes on foot?',tapOut:true,h:'<p>Walk out from the base and explore the valley and its towns on foot. Quieter than the van and no fuel, but you carry less. The van stays parked at home.</p>',btns:[...who.map(s=>({t:`${esc(fullName(s))} · ${Math.round(s.hp)} hp · ${Math.round(s.fat||0)}% tired`,fn:()=>{setTimeout(()=>startRun({mode:'explore',who:s,van:false,region:'valley'}),0)}})),{t:'Cancel',cls:'ghost'}]})};
