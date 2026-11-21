import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def ed(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:90])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)


ed('game/p4.js', [
    ("""<div class="c-t">Explore ${esc(REGIONS.ashfield.n)} by van</div></div>${ic('car')}</div><p>Drive anywhere, search any building, burn nests and recruit strangers. Head east to reach the highway and other towns. Fuel burns as you drive (you have ${S.res.fuel}).</p>""",
     """<div class="c-t">Head out into the valley</div></div>${ic('car')}</div><p>Leave the base by van or on foot. Roads run through fields and forest to the town gates: Ashfield is close, Bramwell is down Route 9, Cedar Falls is past the mountain pass. The further east, the worse the dead. Come back to the base to end the run. The van burns fuel as you drive (you have ${S.res.fuel}).</p>"""),
    ("""  const r=UI.mapR;h+=`<div class="map">${mapSvg(r)}</div>""", """  const r=UI.mapR;h+=`<div class="map">${r==='valley'?valleySvg():mapSvg(r)}</div>"""),
    ("""    if(r==='ashfield')s+=`<g class="pin"><rect x="${HOME_PIN.x-5}" y="${HOME_PIN.y-5}" width="10" height="10" rx="2" fill="#ffbe5c" stroke="#3a2a22" stroke-width="1"/><text x="${HOME_PIN.x}" y="${HOME_PIN.y+11}" font-size="4" text-anchor="middle" font-weight="800" fill="#3a2a22">Home</text></g>`}""",
     """    s+=`<g class="pin" data-a="mapr" data-g="valley"><rect x="0" y="36" width="9" height="8" rx="2" fill="#cfe4ff" stroke="#3a2a22" stroke-width="1"/><text x="10.5" y="42" font-size="3.6" font-weight="800" fill="#3a2a22" stroke="#fff6e6" stroke-width=".8" paint-order="stroke">Gate to the valley</text></g>`}"""),
    ("  const far=L.r!=='ashfield',fuel=L.fuel;", "  const far=L.r==='bramwell'||L.r==='cedar',fuel=L.fuel;"),
    ("The van burns fuel as you drive${far?'. This place is in another town, so it means a highway trip':''}.", "The van burns fuel as you drive${far?'. It is a long way east, so the van is the safer choice':''}."),
])
ed('game/p3.js', [
    ("upg:{},region:'ashfield',visited:{ashfield:1},", "upg:{},region:'valley',visited:{valley:1,ashfield:1},"),
    ("  for(const k in LOCS)if(!d.locs[k])d.locs[k]={stock:100,nest:0,outpost:false,visits:0};",
     "  for(const k in LOCS)if(!d.locs[k])d.locs[k]={stock:100,nest:0,outpost:false,visits:0};\n  d.visited.valley=1;if(d.visited.hwy1)d.visited.bramwell=d.visited.bramwell||0;"),
])
# the valley overview on the Map tab, drawn from the same layout the run uses
s = open('game/p4.js', encoding='utf-8').read()
s = s.replace("function mapSvg(r){", r"""function valleySvg(){
  const P=a=>a.map(p=>p.join(' ')).join(' L ');
  let s=`<svg viewBox="0 0 100 80" role="img" aria-label="Map of the valley"><rect width="100" height="80" fill="#a8d77a"/>`;
  for(let i=0;i<90;i++){const x=hash(i,11)*100,y=hash(i,12)*80;if(x<16&&Math.abs(y-50)<12)continue;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2+hash(i,13)*3).toFixed(1)}" fill="${x>66?'#2f6b48':x>40&&hash(i,14)>.5?'#d9822f':'#5d9e4c'}" opacity=".8"/>`}
  s+=`<path d="M ${P(VALLEY.river)}" fill="none" stroke="#69b7e8" stroke-width="3"/>`;
  for(const R0 of VALLEY.roads)s+=`<path d="M ${P(R0)}" fill="none" stroke="#6d6878" stroke-width="2.2" stroke-linejoin="round"/>`;
  const h=VALLEY.home;s+=`<g class="pin"><rect x="${h.x-4}" y="${h.y-4}" width="8" height="8" rx="2" fill="#ffbe5c" stroke="#3a2a22" stroke-width="1"/><text x="${h.x}" y="${h.y+8}" font-size="3.6" text-anchor="middle" font-weight="800" fill="#3a2a22" stroke="#fff6e6" stroke-width=".8" paint-order="stroke">Home</text></g>`;
  for(const r in VALLEY.gates){const g=VALLEY.gates[r],open=regionOpen(r),n=[...regionLocs(r)].reduce((a,k)=>a+S.locs[k].nest,0);
    s+=`<g class="pin" data-a="mapr" data-g="${r}"><rect x="${g.x-6}" y="${g.y-4}" width="12" height="8" rx="2" fill="${open?'#cfe4ff':'#e0d8c8'}" stroke="#3a2a22" stroke-width="1.1"/>${n?`<circle cx="${g.x+6}" cy="${g.y-4}" r="2" fill="#9fd24a" stroke="#3a2a22" stroke-width=".6"/>`:''}<text x="${g.x}" y="${g.y+1.4}" font-size="3.4" text-anchor="middle" font-weight="800" fill="#3a2a22">${open?esc(REGIONS[r].n):'???'}</text></g>`}
  for(const k of regionLocs('valley')){const L=LOCS[k],st=S.locs[k],sel=UI.loc===k,x=L.x+4,y=L.y+3,col=st.outpost?'#7cc35a':st.nest?'#9fd24a':'#fff6e6';
    s+=`<g class="pin" data-a="loc" data-g="${k}"><circle cx="${x}" cy="${y}" r="${sel?5:4}" fill="${col}" stroke="#3a2a22" stroke-width="${sel?1.6:1.1}"/><text x="${x}" y="${y+8}" font-size="3.4" text-anchor="middle" font-weight="800" fill="#3a2a22" stroke="#fff6e6" stroke-width=".8" paint-order="stroke">${esc(L.k)}</text></g>`}
  return s+'</svg>';
}
function mapSvg(r){""", 1)
open('game/p4.js', 'w', encoding='utf-8').write(s)
print('ok')
