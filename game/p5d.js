/* ================= city life: roaming hordes, infested buildings, lookouts ================= */
// Called once when a town is first loaded in a run. Hordes are packs of the dead that walk the street grid from crossing to
// crossing; when one of them spots you the whole pack comes. Infested buildings are packed with the dead and marked with rot by
// the doors; clearing one pays influence and XP. Lookouts (water tower, radio mast, fire tower) can be climbed once per run to
// scout: the camera pulls back and the loot, the dead and the infestations around it go on the minimap.
function cityLife(M){
  RUN.hordes=RUN.hordes||{};RUN.scouts=RUN.scouts||{};
  const tier=RUN.tier,gate=M.gate||M.home,G=M.grid;
  // infested buildings
  const cands=shuffle(M.bld.filter(B=>!B.label&&B.w*B.h>=30&&B.rooms&&hyp((B.x+B.w/2)*T-gate.x,(B.y+B.h/2)*T-gate.y)>18*T));
  const nInf=Math.min(cands.length,2+Math.min(2,tier));M.inf=[];
  for(const B of cands.slice(0,nInf)){const n=RI(5,7)+tier;let made=0;
    for(let t=0;t<120&&made<n;t++){const i=RI(B.x+1,B.x+B.w-2),j=RI(B.y+1,B.y+B.h-2);if(tget(M,i,j)!==2)continue;const x=(i+.5)*T,y=(j+.5)*T;if(!freeSpot(M,x,y,13))continue;
      const z=spawnZ(weighted({hollow:6,runner:2,brute:1.5,swell:1,creeper:1,plated:tier>=1?1:0}),x,y);if(z){z.inf=B.id;made++}}
    if(!made)continue;B.inf={n:made,clear:false,known:false};M.inf.push(B);
    placeConts(M,B,['locker','crate'],B.loc);
    for(const [dx,dy] of B.doors)for(let k=0;k<6;k++)M.deco.push({k:'rot',x:(dx+R(-1.6,.6))*T,y:(dy+R(-.4,.9))*T,s:R(.6,1.3)})}
  // hordes on the street grid
  if(G){const nH=Math.min(3,1+(tier>=1?1:0)+(RUN.night?1:0)),hs=[];
    for(let h=0;h<nH;h++){let ix=0,iy=0;for(let t=0;t<30;t++){ix=RI(1,G.vx.length-1);iy=RI(0,G.hy.length-1);if(hyp((G.vx[ix]+1.5)*T-gate.x,(G.hy[iy]+1.5)*T-gate.y)>26*T)break}
      const cx=(G.vx[ix]+1.5)*T,cy=(G.hy[iy]+1.5)*T,zs=[];
      for(let k=0;k<RI(8,11)+tier;k++){const a=R(0,6.28),d=R(10,60),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(!freeSpot(M,x,y,13))continue;const z=spawnZ(weighted({hollow:8,runner:2+tier,brute:1}),x,y);if(z){z.horde=1;z.ho=[R(-40,40),R(-40,40)];zs.push(z)}}
      hs.push({zs,ix,iy,px:-1,py:-1})}
    RUN.hordes[RUN.region]=hs}
}
function hordeTick(){
  const hs=RUN.hordes&&RUN.hordes[RUN.region],G=RUN.M.grid;if(!hs||!G)return;
  for(const H of hs){const live=H.zs.filter(z=>!z.dead&&RUN.zs.includes(z));H.zs=live;if(!live.length)continue;
    // one sees you, the pack comes
    if(live.some(z=>z.st==='chase'))for(const z of live)if(z.st!=='chase'){z.st='chase';z.lose=0;z.sleep=false}
    const walk=live.filter(z=>z.st!=='chase');if(!walk.length)continue;
    const tx=(G.vx[H.ix]+1.5)*T,ty=(G.hy[H.iy]+1.5)*T;let mx=0,my=0;for(const z of walk){mx+=z.x;my+=z.y}mx/=walk.length;my/=walk.length;
    if(hyp(mx-tx,my-ty)<2.5*T){const opts=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[H.ix+a,H.iy+b]).filter(([a,b])=>a>=0&&b>=0&&a<G.vx.length&&b<G.hy.length&&!(a===H.px&&b===H.py));
      const nx=pick(opts.length?opts:[[H.px,H.py]]);H.px=H.ix;H.py=H.iy;H.ix=nx[0];H.iy=nx[1]}
    const gx=(G.vx[H.ix]+1.5)*T,gy=(G.hy[H.iy]+1.5)*T;
    for(const z of walk){z.st='inv';z.tx=gx+z.ho[0];z.ty=gy+z.ho[1];z.sleep=false}}
}
function infTick(){
  const M=RUN.M,P=RUN.inVan?RUN.car:RUN.P;
  for(const B of M.inf||[]){if(B.inf.clear)continue;const cx=(B.x+B.w/2)*T,cy=(B.y+B.h/2)*T;
    if(!B.inf.known&&hyp(cx-P.x,cy-P.y)<Math.max(B.w,B.h)*T/2+5*T){B.inf.known=true;msg('Infested building: the dead have packed in here. Clear it out.',3.5)}
    if(RUN.zs.some(z=>z.inf===B.id&&!z.dead))continue;
    B.inf.clear=true;B.inf.known=true;const g=20+10*RUN.tier;RUN.nestXP+=g;RUN.pendInfl=(RUN.pendInfl||0)+g;M.deco=M.deco.filter(d=>!(d.k==='rot'&&Math.abs(d.x-cx)<B.w*T&&Math.abs(d.y-cy)<B.h*T));
    msg(`Infestation cleared! +${g} influence`,3.5);sfx('pick');if(typeof log==='function')log(`Cleared an infested building in ${REGIONS[RUN.region].n}.`)}
}
function scoutAct(L){return {t:L.used?'Already scouted':'Climb and scout',ic:'map',dis:L.used?1:0,f:()=>{
  L.used=true;(RUN.scouts[RUN.region]=RUN.scouts[RUN.region]||[]).push({x:L.x,y:L.y,r:30*T,t:performance.now()});
  for(const B of RUN.M.inf||[])if(hyp((B.x+B.w/2)*T-L.x,(B.y+B.h/2)*T-L.y)<30*T)B.inf.known=true;
  RUN.scoutT=performance.now()+4500;RUN.who.xp=(RUN.who.xp||0)+15;sfx('pick');
  msg('From up here you can see the whole district. Loot, the dead and infestations are now on your map.',4.5)}}}
function scoutedAt(x,y){const L=RUN.scouts&&RUN.scouts[RUN.region];if(!L)return null;for(const s of L)if(hyp(s.x-x,s.y-y)<s.r)return s;return null}
setInterval(()=>{try{if(RUN&&RUN.M&&RUN.M.town&&!RUN.paused&&!$('#run').hidden){hordeTick();infTick()}}catch(e){console.error(e)}},300);
