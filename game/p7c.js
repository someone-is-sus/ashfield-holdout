/* ================= 3D renderer (three.js) =================
   World x → three x, world y → three z, up is three y. Units are the same pixels the 2D game uses.
   The 3D scene holds the world and the characters; effects, labels and the minimap are drawn on the 2D canvas on top. */
let G3=null,G3FAIL=false,G3SKIP=false,LKY=1;
const WH=34,HS=.74;let PITCH=.82,FOV=40,CLEAD=.12;
/* camera: 'tilted' (default) looks lower across the street with the hero a little below centre; 'classic' is the older steep view */
function camPreset(){const t=PREFS.cam!=='classic';PITCH=t?.82:1.02;FOV=t?40:32;CLEAD=t?.12:0}
const gfx3=()=>!G3FAIL&&PREFS.gfx!=='2d'&&typeof THREE!=='undefined';
const _c3=new Map(),_c3L=new Map();
function col3(h){if(!h)h='#b9b2a6';const lin=HDM.on();let v=(lin?_c3L:_c3).get(h);if(v)return v;
  if(h[0]==='#'){if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1,7),16);v=[(n>>16)/255,(n>>8&255)/255,(n&255)/255]}
  else{const m=h.match(/[\d.]+/g)||[180,180,180];v=[m[0]/255,m[1]/255,m[2]/255]}
  if(lin){v=v.map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));_c3L.set(h,v)}else _c3.set(h,v);return v}
/* a growing list of triangles with per-vertex colour, turned into one mesh */
function Batch(){this.p=[];this.n=[];this.c=[];this.m=[];this.mid=0}
/* surface kind for the HD look (see p7h.js): a few colours always mean the same thing, the rest follow b.mid */
const MIDC={'#9fd6f0':9,'#bfe3f2':9,'#9fb2c6':9,'#4b5560':9,'#59626b':9,'#cfe6ef':9,'#8fd0ee':9,'#ffd36a':8,'#ffe9a8':8,'#ff9a3c':8,'#ffdf6a':8,'#ffe28a':8,'#ffcf4a':8,'#2b2b33':10,'#8a5a32':4};
const midOf=(b,col)=>{const k=MIDC[col];return k!==undefined?k:b.mid||0};
Batch.prototype.box=function(cx,y0,cz,sx,sy,sz,col,rot,top){
  const hx=sx/2,hz=sz/2,y1=y0+sy,P=this.p,N=this.n,C=this.c,k=col3(col),kt=top?col3(top):k,MM=this.m,md=midOf(this,col);
  const cs=rot?Math.cos(rot):1,sn=rot?Math.sin(rot):0;
  const pt=(lx,y,lz)=>[cx+lx*cs-lz*sn,y,cz+lx*sn+lz*cs];
  const face=(a,b,c2,d,nx,ny,nz,kk)=>{const wnx=nx*cs-nz*sn,wnz=nx*sn+nz*cs;for(const v of [a,b,c2,a,c2,d]){P.push(v[0],v[1],v[2]);N.push(wnx,ny,wnz);C.push(kk[0],kk[1],kk[2]);MM.push(md)}};
  const a=pt(-hx,y0,-hz),b=pt(hx,y0,-hz),c2=pt(hx,y0,hz),d=pt(-hx,y0,hz),e=pt(-hx,y1,-hz),f=pt(hx,y1,-hz),g=pt(hx,y1,hz),h=pt(-hx,y1,hz);
  face(h,g,f,e,0,1,0,kt);face(d,c2,g,h,0,0,1,k);face(b,a,e,f,0,0,-1,k);face(c2,b,f,g,1,0,0,k);face(a,d,h,e,-1,0,0,k);
};
Batch.prototype.geo=function(geo,x,y,z,sx,sy,sz,col){
  const g=geo.index?geo.toNonIndexed():geo,pa=g.attributes.position.array,na=g.attributes.normal.array,k=col3(col),P=this.p,N=this.n,C=this.c,md=midOf(this,col);
  for(let i=0;i<pa.length;i+=3){P.push(x+pa[i]*sx,y+pa[i+1]*sy,z+pa[i+2]*sz);N.push(na[i],na[i+1],na[i+2]);C.push(k[0],k[1],k[2]);this.m.push(md)}
};
Batch.prototype.mesh=function(mat){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));while(this.m.length<this.p.length/3)this.m.push(this.mid||0);g.setAttribute('mid',new THREE.Float32BufferAttribute(this.m,1));
  g.computeBoundingSphere();return new THREE.Mesh(g,mat);
};
const W3='#b97f4b',W32='#9a6538',ST3='#aab3bc';
/* furniture as boxes: q(x,z,w,d,y,h,colour) with x,z measured from the item's top-left corner */
const F3={
  rug:(q,f,w,d)=>q(3,4,w-6,d-8,.3,.9/HS,f.c),mat:(q,f,w,d)=>q(4,8,w-8,d-14,.3,.9/HS,f.c),
  sofa:(q,f,w)=>{const k=f.c,dk=shade(k,-.18);q(3,8,w-6,20,0,11,k);q(2,2,w-4,8,0,24,dk);q(0,6,7,22,0,16,dk);q(w-7,6,7,22,0,16,dk)},
  armchair:(q,f)=>{const k=f.c||'#c8604c',dk=shade(k,-.18);q(5,8,22,18,0,11,k);q(4,2,24,8,0,24,dk);q(2,6,6,20,0,16,dk);q(24,6,6,20,0,16,dk)},
  ctable:q=>{q(5,9,22,15,9,3,W3);q(8,12,16,9,0,9,W32);q(18,12,5,5,12,4,'#fff')},
  tv:q=>{q(3,10,26,14,0,11,W32);q(2,15,28,3,11,20,'#2d3340');q(4,18,24,.6,13,16,'#5a7a9a')},
  bookshelf:q=>{q(2,2,28,12,0,46,W32);['#e05a47','#4f8fd6','#f0c043'].forEach((k,i)=>q(4,14,24,1.5,5+i*14,10,k))},
  plant:(q,f,w,d,B,x,z)=>{q(10,10,12,12,0,11,'#c96f45');B.geo(G3.ico,x+16,24*HS,z+16,11,11,11,'#5daa4a');B.geo(G3.ico,x+12,32*HS,z+18,7,7,7,'#6dbb52')},
  lamp:q=>{q(12,12,8,8,0,2,W32);q(15,15,2,2,2,30,'#3a2a22');q(10,10,12,12,30,11,'#ffe08a')},
  counter:(q,f)=>{q(0,2,32,24,0,20,f.v?'#a9b2ba':'#c6915a');q(0,1,32,26,20,3,f.v?'#d6dde2':'#ece4d4')},
  stove:q=>{q(1,2,30,25,0,22,'#f3f1ec');for(const [a,b] of [[6,5],[19,5],[6,15],[19,15]])q(a,b,7,7,22,1,'#3c3f4a');q(6,27,20,.6,6,10,'#3a3a44')},
  sink:(q,f)=>{F3.counter(q,{v:0});q(7,6,18,12,23,.8,'#9fd6f0');q(15,3,2,2,23,7,ST3)},
  kfridge:q=>{q(3,2,26,22,0,54,'#f4f8fa');q(24,24,2,1,10,30,'#8a939c')},
  table:(q,f,w)=>{q(3,3,w-6,24,15,3,f.c||W3);for(const a of [5,w-9])for(const b of [5,21])q(a,b,4,4,0,15,W32);for(let k=0;k<w/T;k++)q(12+k*T,11,8,8,18,1,'#fff')},
  stable:q=>{q(5,4,22,22,15,3,W3);q(14,13,4,4,0,15,W32)},
  chair:(q,f)=>{q(8,9,16,15,0,11,'#c9915a');if(f.v===0)q(7,21,18,4,0,26,W32);else if(f.v===2)q(7,6,18,4,0,26,W32);else if(f.v===1)q(5,8,4,17,0,26,W32);else q(23,8,4,17,0,26,W32)},
  bed:(q,f,w,d)=>{q(3,0,w-6,d-3,0,9,W3);q(5,2,w-10,d-8,9,6,'#fbf7ee');q(2,-2,w-4,5,0,26,W32);q(8,4,w-16,10,15,3,'#fff');q(5,20,w-10,d-26,15,2,f.c||'#6f9fd8')},
  nstand:q=>{q(6,6,20,20,0,17,W3);q(12,10,8,8,17,8,'#ffe08a')},
  wardrobe:q=>{q(2,2,28,20,0,56,W32);q(4,22,11,1,3,50,'#b07a48');q(17,22,11,1,3,50,'#b07a48')},
  dresser:q=>{q(2,4,28,20,0,27,W3);for(let k=0;k<3;k++)q(4,24,24,.8,4+k*8,5,W32);q(8,4,10,2,27,12,'#cfe6ef')},
  tub:(q,f,w)=>{q(3,1,w-6,26,0,17,'#fff');q(7,5,w-14,18,15,3,'#9fd6f0')},
  toilet:q=>{q(8,0,16,8,0,27,'#fff');q(9,8,14,18,0,14,'#fff');q(11,10,10,13,14,1,'#cfe6ef')},
  bsink:q=>{q(13,6,6,8,0,19,'#fff');q(6,2,20,16,19,6,'#fff');q(9,5,14,10,25,.6,'#cfe6ef')},
  sdesk:q=>{q(5,5,22,16,15,2,'#e2b06c');q(6,6,2,14,0,15,ST3);q(24,6,2,14,0,15,ST3);q(9,7,9,7,17,.5,'#fff')},
  tdesk:(q,f,w)=>{q(3,2,w-6,24,0,18,W3);q(2,1,w-4,26,18,2,'#d29a5e');q(w-16,7,5,5,20,5,'#e05a47');q(9,6,14,9,20,2,'#4f8fd6')},
  cubby:q=>{q(2,2,28,14,0,44,'#f0c96a');const cl=['#e05a47','#4f8fd6','#6fbf6a','#8a6fd1','#f08a3a','#e58fb0'];for(let a=0;a<2;a++)for(let b=0;b<3;b++)q(5+a*12,16,10,1,4+b*13,10,cl[a+b*2])},
  longtable:(q,f,w)=>{q(3,5,w-6,20,15,3,'#dcd6c8');q(8,10,3,10,0,15,ST3);q(w-11,10,3,10,0,15,ST3);for(let k=0;k<3;k++)q(9+k*T,9,16,11,18,1,'#8fb8d8')},
  bench:(q,f,w)=>q(5,11,w-10,10,0,10,'#8a6a44'),
  odesk:(q,f,w)=>{q(2,2,w-4,24,0,18,'#8b6a4a');q(1,1,w-2,26,18,2,'#a8845e');q(10,5,20,2,23,16,'#2d3340');q(18,6,4,3,20,3,'#3a2a22');q(12,7.1,16,.5,25,12,'#8fd0ee');q(11,14,18,5,20,1,'#e8e8e8');q(38,8,12,9,20,.6,'#fff');q(w-11,16,5,5,20,6,'#e05a47')},
  filing:q=>{q(5,2,22,20,0,46,'#9aa3ad');for(let k=0;k<3;k++)q(12,22,8,1,7+k*14,3,'#dfe4e8')},
  cooler:q=>{q(8,8,16,16,0,30,'#e8e8e8');q(10,10,12,12,30,18,'#8fd0f0')},
  copier:q=>{q(2,4,28,22,0,32,'#d8dde2');q(2,4,28,22,32,4,'#b9c1c8')},
  hbed:(q,f,w,d)=>{q(3,0,w-6,d-4,9,3,'#cfd6dc');for(const a of [3,w-6])for(const b of [0,d-7])q(a,b,3,3,0,9,'#8f97a0');q(4,2,w-8,d-8,12,6,'#e9eef1');q(7,4,w-14,9,18,3,'#fff');q(5,18,w-10,d-26,18,2,'#9fc8e8');q(3,-1,w-6,2,0,30,'#cfd6dc')},
  iv:q=>{q(15,15,2,2,0,54,ST3);q(10,14,12,4,0,2,ST3);q(12,13,8,5,42,12,'#d6efff')},
  curtain:q=>q(3,14,26,3,0,54,'#a7d8d0'),
  rack:(q,f)=>{q(1,6,30,20,0,6,'#8f97a0');q(1,15,30,2,6,40,'#c8ccd2');q(1,6,30,20,20,1.5,'#8f97a0');q(1,6,30,20,34,1.5,'#8f97a0');const cl=['#e05a47','#4f8fd6','#f0c043','#6fbf6a','#f08a3a','#e58fb0','#fff6e6'];
    for(let s=0;s<3;s++)for(let k=0;k<4;k++){const h=hash(f.x+k,f.y+s);if(h<.15)continue;q(3.5+k*6.6,7,5,7,6+s*14+(s?1.5:0),8,cl[Math.floor(h*7)]);q(3.5+k*6.6,18,5,7,6+s*14+(s?1.5:0),8,cl[Math.floor(h*97)%7])}},
  fridgecase:q=>{q(2,2,28,22,0,54,'#dfe7ee');q(5,24,22,1,6,42,'#bfe6f5');['#e05a47','#6fbf6a','#f0c043'].forEach((k,i)=>q(7,25,18,.5,9+i*13,7,k))},
  checkout:(q,f,w)=>{q(2,4,w-4,22,0,20,'#e2dccd');q(6,8,w-30,9,20,.8,'#3c3f4a');q(w-22,6,16,12,20,13,'#4a4f5c')},
  cstack:(q,f)=>{q(3,3,26,26,0,26,'#d9a86a');q(2.5,2.5,27,27,10,3,'#b08655');if(f.v<3)q(7,7,19,19,26,19,f.v===1?'#c9a06a':'#e2b67a');if(f.v===0)q(10,10,14,14,45,14,'#d9a86a')},
  palletf:q=>{q(3,6,26,20,0,5,'#c49a66');q(7,9,18,14,5,16,'#c9a06a');q(14,9,4,14,21,.4,'#e8d6a8')},
  drum:(q,f,w,d,B,x,z)=>{B.geo(G3.cyl,x+16,17*HS,z+16,9,34*HS,9,['#4f8fd6','#d9593f','#e8b23a','#5a9a5a'][f.v%4])},
  srack:q=>{for(const a of [3,27])for(const b of [4,22])q(a,b,2,2,0,54,'#3f5f86');q(3,4,26,20,16,2,'#e8b23a');q(3,4,26,20,36,2,'#e8b23a');q(6,7,10,10,18,10,'#c9a06a');q(17,9,9,9,38,9,'#c9a06a');q(6,8,18,12,0,9,'#5a9a5a')},
  wrack:(q,f)=>{q(2,2,28,4,0,54,'#6b4a2e');for(const a of f.v?[8,15,22]:[9,21])q(a,6,3,3,8,38,'#2b2b33')},
  ammo:q=>{q(5,8,22,16,0,14,'#5a7a4a');q(5,24.2,22,.5,6,3,'#f0c043')},
  bunk:(q,f,w,d)=>{for(const a of [3,w-6])for(const b of [2,d-7])q(a,b,3,3,0,50,'#8f97a0');q(4,3,w-8,d-8,9,6,'#f2f2ee');q(4,20,w-8,d-26,15,2,f.c);q(4,3,w-8,d-8,34,6,'#f2f2ee');q(4,20,w-8,d-26,40,2,shade(f.c,.2))},
  pew:(q,f,w)=>{q(3,4,w-6,14,0,11,W3);q(2,17,w-4,5,0,25,W32)},
  altar:(q,f,w)=>{q(3,2,w-6,24,0,22,'#f4ecd8');q(w/2-6,1.5,12,25,22,.6,'#b8473a');q(10,6,10,8,22.6,2,'#6b4426')},
  candle:q=>{q(15,15,2,2,0,36,'#3a2a22');q(13.5,13.5,5,5,36,9,'#fff6e6');q(15,15,2,2,45,5,'#ffcf4a')},
  board:(q,f,w)=>{q(3,T,w-6,.8,11,24,W32);q(5,T+.8,w-10,.6,13,20,'#2f5a46')},
  frame:(q,f)=>{q(8,T,16,1,16,16,'#fff6e6');q(10,T+1,12,.5,18,12,f.c)},
  clock:q=>{q(11,T,10,1,20,12,'#fff');q(15,T+1,2,.5,25,5,'#3a2a22')},
};
F3.dbed=F3.bed;
/* searchable containers: qc(x,z,w,d,y,h,colour) measured from the container's centre */
const C3={
  fridge:q=>{q(-11,-9,22,18,0,54,'#f4f8fa');q(7,9,2,1,10,34,'#8a939c');q(-11,9,22,.5,34,1.2,'#b9c4cc')},
  medcab:q=>{q(-12,-8,24,14,12,32,'#fff');q(-2,6,4,.6,19,18,'#e8573f');q(-8,6,16,.6,25,5,'#e8573f')},
  cabinet:q=>{q(-13,-9,26,18,0,36,'#c9915a');q(-14,-10,28,20,36,2.5,'#dba870');q(-3,9,2,.8,18,3,'#f0c043');q(2,9,2,.8,18,3,'#f0c043')},
  desk:q=>{q(-16,-9,32,18,0,18,'#b07a48');q(-17,-10,34,20,18,2.5,'#d29a5e');q(-10,-6,10,8,20.5,.6,'#fff');q(8,-5,5,5,20.5,9,'#ffe08a')},
  locker:q=>{q(-13,-8,12.6,16,0,56,'#86a3c4');q(.4,-8,12.6,16,0,56,'#7b98ba');q(-2,8,4,.8,22,5,'#ffcf4a')},
  guncase:q=>{q(-14,-8,28,16,0,56,'#55704a');q(-10,8,20,.6,14,36,'#9fc8d8');q(-5,8.6,2.5,.5,16,30,'#2b2b33');q(3,8.6,2.5,.5,16,30,'#2b2b33')},
  crate:q=>{q(-13,-12,26,24,0,28,'#d9a86a');q(-13.5,-12.5,27,25,11,4,'#b08655')},
  pallet:q=>{q(-16,-12,32,24,0,5,'#c49a66');q(-13,-9,14,14,5,16,'#c9a06a');q(2,-7,12,14,5,13,'#d9b07a');q(-8,-6,12,11,21,11,'#e2b67a')},
  toolbox:q=>{q(-13,-7,26,14,0,15,'#e2513f');q(-13,-7,26,14,15,2,'#c0412c');q(-6,-1,12,2,17,5,'#3a2a22')},
  shelf:q=>{q(-15,-8,30,3,0,54,'#b98a58');for(let k=0;k<3;k++){q(-15,-8,30,14,3+k*17,2,'#b98a58');['#ef6f6c','#6fb3e8','#f2c443','#7cc35a'].forEach((c,i)=>q(-12+i*6.5,-3,5,7,5+k*17,9,c))}},
  dumpster:q=>{q(-20,-13,40,26,0,30,'#4f8f62');q(-21,-14,42,28,30,4,'#3e7350')},
};
function car3(B,x,z,a,col,dull){const cs=Math.cos(a),sn=Math.sin(a),b=(lx,lz,sx,sz,y,h,k)=>B.box(x+lx*cs-lz*sn,y,z+lx*sn+lz*cs,sx,h,sz,k,a);
  col=col||'#d8d2c4';const k=dull?shade(col,-.35):col;b(0,0,54,30,5,11,k);b(-1,0,26,25,16,9,dull?'#4b5560':'#9fd6f0');b(-1,0,24,26,25,2,k);for(const [p,q] of [[-16,-14],[14,-14],[-16,14],[14,14]])b(p,q,11,5,0,10,'#2b2b33');b(26,0,2,22,9,4,'#ffe28a')}
function van3(B,wreck){const b=(lx,lz,sx,sz,y,h,k)=>B.box(lx,y,lz,sx,h,sz,k);const body=wreck?'#7d7a74':'#f2e7cf',trim=wreck?'#6a6a68':'#4fb3a6',glass=wreck?'#59626b':'#9fd6f0';
  b(-9,0,42,34,6,26,body);b(-9,0,42.6,34.6,10,7,trim);b(21,0,20,33,6,16,body);b(17,0,10,30,22,9,glass);b(26,0,9,29,20,2.5,trim);b(-9,0,34,26,32,2.5,wreck?'#6a6a68':'#d9cdb2');
  for(const sd of [-1,1]){b(-10,sd*17.3,22,.6,20,8,glass);b(31,sd*10,1.5,6,10,4,'#ffe28a');b(-30,sd*11,1.5,6,12,4,'#e05a47')}
  for(const [p,q] of [[-20,-16],[18,-16],[-20,16],[18,16]])b(p,q,13,6,0,12,'#2b2b33')}
function init3D(){
  try{
    if(!G3){const cv=document.createElement('canvas');cv.id='cv3';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';$('#run').insertBefore(cv,$('#cv'));
      const rd=new THREE.WebGLRenderer({canvas:cv,antialias:(window.devicePixelRatio||1)<2.5,powerPreference:'high-performance'});
      G3={rd,cv,box:new THREE.BoxGeometry(1,1,1),ico:new THREE.IcosahedronGeometry(1,1),cyl:new THREE.CylinderGeometry(1,1,1,10),cone:new THREE.ConeGeometry(1,1,7),sph:new THREE.SphereGeometry(1,12,9),mats:new Map(),v:new THREE.Vector3()};
      G3.ico=G3.ico.toNonIndexed();G3.ico.computeVertexNormals();G3.cyl=G3.cyl.toNonIndexed();G3.cone=G3.cone.toNonIndexed();
      cv.addEventListener('webglcontextlost',e=>{e.preventDefault();G3FAIL=true;G3.on=false;cv.style.display='none'});}
    if(G3.scene)dispose3D();
    build3D();G3.on=true;G3.cv.style.display='block';resize();
  }catch(e){console.error(e);G3FAIL=true;if(G3){G3.on=false;G3.cv.style.display='none'}}
}
function dispose3D(){G3.scene.traverse(o=>{if(o.geometry&&!o.geometry.keep)o.geometry.dispose();if(o.material){const m=o.material;if(m.map&&!m.map.keepTex)m.map.dispose();if(!m.keep)m.dispose()}});G3.scene=null}
function mat3(col){col=(HDM.on()?'L':'')+col;let m=G3.mats.get(col);if(!m){m=new THREE.MeshLambertMaterial({color:new THREE.Color(...col3(col.replace(/^L/,'')))});m.keep=true;G3.mats.set(col,m)}return m}
const shellH=s=>s.kind==='box'?30:s.fl*WH*.95;
function shell3(b,s){const x0=s.x*T,z0=s.y*T,w=s.w*T,d=s.h*T,cx=x0+w/2,cz=z0+d/2;
  if(s.kind==='box'){const h=30,along=w>d;b.box(cx,0,cz,w-4,h,d-4,s.col,0,shade(s.col,.12));const n=Math.floor((along?w:d)/12);for(let k=1;k<n;k++){if(along)b.box(x0+2+k*12,2,cz,1.6,h-4,d-3,s.dk);else b.box(cx,2,z0+2+k*12,w-3,h-4,1.6,s.dk)}return}
  const FH=WH*.95,h=s.fl*FH,lit=RUN.night||RUN.tod==='dusk';b.box(cx,0,cz,w,h,d,s.col,0,shade(s.dk,-.05));
  for(let f=1;f<s.fl;f++)b.box(cx,f*FH-2,cz,w+2,3,d+2,s.dk);
  const win=(f,x)=>lit&&hash(s.id*7+f,x|0)<.3?'#ffd36a':'#9fd6f0';
  for(let f=0;f<s.fl;f++){const y=f*FH+9,wh=FH-17;
    if(f===0&&s.shop){b.box(cx,4,z0+d+.8,w-16,FH-12,1.4,'#bfe3f2');b.box(cx,4,z0-.8,w-16,FH-12,1.4,'#bfe3f2');b.box(cx,FH-8,z0+d+5,w-8,3,10,s.dk);b.box(cx,FH-8,z0-5,w-8,3,10,s.dk);continue}
    for(let x=x0+14;x<=x0+w-14;x+=22){b.box(x,y,z0+d+.7,13,wh,1.4,win(f,x));b.box(x,y,z0-.7,13,wh,1.4,win(f+50,x))}
    for(let z=z0+14;z<=z0+d-14;z+=22){b.box(x0-.7,y,z,1.4,wh,13,win(f+90,z));b.box(x0+w+.7,y,z,1.4,wh,13,win(f+130,z))}}
  b.box(cx,h,z0+2,w,4,4,s.dk);b.box(cx,h,z0+d-2,w,4,4,s.dk);b.box(x0+2,h,cz,4,4,d,s.dk);b.box(x0+w-2,h,cz,4,4,d,s.dk);
  b.box(x0+w*.3,h,z0+d*.4,18,9,14,'#aab3bc');if(s.fl>=4)b.geo(G3.cyl,x0+w*.68,h+12,z0+d*.55,10,24,10,'#8a6a4a');
}
function build3D(){
  const M=RUN.M,W=M.w,H=M.h,full=PREFS.quality!=='light',S=G3;
  for(const k of ['box','ico','cyl','cone','sph'])S[k].keep=true;
  const L=LIGHT3[RUN.night?'night':RUN.tod]||LIGHT3.midday;
  const sc=S.scene=new THREE.Scene();sc.background=new THREE.Color(L.bg);
  sc.add(S.hemi=new THREE.HemisphereLight(L.sky,L.gnd,L.h));
  const sun=S.sun=new THREE.DirectionalLight(L.sun,L.s);S.sunDir=L.dir;sc.add(sun);sc.add(sun.target);
  S.rd.shadowMap.enabled=full;S.rd.shadowMap.type=THREE.PCFSoftShadowMap;S.shR=0;
  if(full){sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc2=sun.shadow.camera;sc2.left=-460;sc2.right=460;sc2.top=460;sc2.bottom=-460;sc2.near=50;sc2.far=1800;sun.shadow.bias=-.0012;sun.shadow.normalBias=.6}
  S.cam=new THREE.PerspectiveCamera(FOV,VW/Math.max(1,VH),20,6000);
  // ground: the painted 2D ground (without walls and fences) laid flat as one texture
  const s=Math.min(full?1:.5,4096/(W*T),4096/(H*T),Math.sqrt(6e6/(W*T*H*T)));
  const gc=document.createElement('canvas');gc.width=Math.ceil(W*T*s);gc.height=Math.ceil(H*T*s);const g=gc.getContext('2d');g.scale(s,s);G3SKIP=true;try{drawGround(g,M)}finally{G3SKIP=false}groundAO(g,M,s);
  const tex=new THREE.CanvasTexture(gc);tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;tex.anisotropy=Math.min(4,S.rd.capabilities.getMaxAnisotropy());
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(W*T,H*T),HDM.on()?HDM.groundMat(tex,M):new THREE.MeshLambertMaterial({map:tex}));gm.rotation.x=-Math.PI/2;gm.position.set(W*T/2,0,H*T/2);gm.receiveShadow=true;sc.add(gm);
  // static world in chunks so off-screen parts are skipped
  const chunks=new Map(),CS=16*T,cb=(x,z)=>{const k=Math.floor(x/CS)+','+Math.floor(z/CS);let b=chunks.get(k);if(!b)chunks.set(k,b=new Batch());b.mid=0;return b};
  for(const B of M.bld){const cap=shade(B.col,-.45),wc=shade(B.col,-.06);
    for(let j=B.y;j<B.y+B.h;j++)for(let i=B.x;i<B.x+B.w;i++){const v=tget(M,i,j),x=(i+.5)*T,z=(j+.5)*T,b=cb(x,z);b.mid=wallMid(B);
      const ex=i===B.x||i===B.x+B.w-1,ez=j===B.y||j===B.y+B.h-1;
      if(v===3){b.box(x,0,z,T,WH,T,ex||ez?B.col:wc,0,cap);
        if((ex!==ez)&&(i+j)%2===0){// a window on the outside face
          if(ez){const zz=j===B.y?z-T/2-.5:z+T/2+.5;b.box(x,13,zz,20,15,1.4,'#fff6e6');b.box(x,15,zz+(j===B.y?-.5:.5),16,11,1.4,'#9fd6f0')}
          else{const xx=i===B.x?x-T/2-.5:x+T/2+.5;b.box(xx,13,z,1.4,15,20,'#fff6e6');b.box(xx+(i===B.x?-.5:.5),15,z,1.4,11,16,'#9fd6f0')}}}
      else if(v===2&&(ex||ez)){b.box(x,WH-7,z,ez?T:T*.6,7,ez?T*.6:T,'#fff6e6',0,cap)}// lintel over an outside door
      else if(v===2&&B.gap&&B.gap.has(j*W+i)&&!roomAt(B,i,j)){const vert=tget(M,i,j-1)===3||tget(M,i,j+1)===3;b.box(x,WH-6,z,vert?T*.5:T,6,vert?T:T*.5,wc,0,cap)}}}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(M.t[j*W+i]!==4)continue;const x=(i+.5)*T,z=(j+.5)*T,b=cb(x,z),hz=(b.mid=2,tget(M,i-1,j)===4)||tget(M,i+1,j)===4;
    if(hz){b.box(x,8,z,T,3,2,'#f6ead2');b.box(x,15,z,T,3,2,'#f6ead2');for(const k of [-8,8])b.box(x+k,0,z,4,22,4,'#efe0c2')}
    else{b.box(x,8,z,2,3,T,'#f6ead2');b.box(x,15,z,2,3,T,'#f6ead2');for(const k of [-8,8])b.box(x,0,z+k,4,22,4,'#efe0c2')}}
  for(const f of M.furn||[]){const A=F3[f.k];if(!A)continue;const b=cb(f.x+f.w/2,f.y+f.h/2);A((x,z,w,d,y,h,col)=>b.box(f.x+x+w/2,y*HS,f.y+z+d/2,w,h*HS,d,col),f,f.w,f.h,b,f.x,f.y)}
  const hdv=HDM.on();if(hdv)HDV.reset();
  for(const c of M.conts){const b=cb(c.x,c.y);if(c.kind==='car'){if(hdv)HDV.car(c.x,c.y,c.a,c.col,0);else{b.mid=11;car3(b,c.x,c.y,c.a,c.col,false)}}else{const A=C3[c.kind];if(A)A((x,z,w,d,y,h,col)=>b.box(c.x+x+w/2,y*HS,c.y+z+d/2,w,h*HS,d,col))}}
  for(const o of M.solids){if(o.cont||o.nest||o.furn)continue;const b=cb(o.x,o.y);
    if(o.k==='tree'&&hdv){const k=o.s||1,pn=o.kind==='pine';HDV.tree(o);b.mid=4;b.geo(S.cyl,o.x,(pn?44:16)*k,o.y,(pn?3.4:4)*k,(pn?88:32)*k,(pn?3.4:4)*k,'#8a5a32')}
    else if(o.k==='tree'){const k=o.s||1;b.mid=5;b.box(o.x,0,o.y,7*k,22*k,7*k,'#8a5a32');
      if(o.kind==='pine'){for(let i=0;i<3;i++)b.geo(S.cone,o.x,(24+i*15)*k,o.y,(21-i*5)*k,24*k,(21-i*5)*k,i%2?'#2f7a4f':'#3b8f5b')}
      else{const col=o.kind==='autumn'?pick2(o,['#e8893a','#d9592f','#f0b23e']):pick2(o,['#5daa4a','#4f9a44','#6dbb52']);b.geo(S.ico,o.x,34*k,o.y,20*k,17*k,20*k,col);b.geo(S.ico,o.x+9*k,46*k,o.y-3*k,13*k,12*k,13*k,shade(col,.12));b.geo(S.ico,o.x-10*k,43*k,o.y+4*k,12*k,10*k,12*k,shade(col,-.08))}}
    else if(o.k==='car'){if(hdv)HDV.car(o.x,o.y,o.a||0,o.col||'#888',1);else{b.mid=6;car3(b,o.x,o.y,o.a||0,o.col||'#888',true)}}
    else if(o.k==='tank'){b.geo(S.cyl,o.x,24,o.y,o.r,48,o.r,'#c9cfd4');b.geo(S.cyl,o.x,49,o.y,o.r*.92,3,o.r*.92,'#aab3bc');b.box(o.x+o.r-2,0,o.y,4,48,4,'#8f97a0')}
    else if(o.k==='fountain'){b.geo(S.cyl,o.x,5,o.y,o.r,10,o.r,'#c9c2b0');b.geo(S.cyl,o.x,5.5,o.y,o.r-5,10,o.r-5,'#5fb0e6');b.geo(S.cyl,o.x,14,o.y,5,28,5,'#d8d2c6');b.geo(S.cyl,o.x,28,o.y,11,4,11,'#c9c2b0')}
    else if(o.k==='lamp'){b.box(o.x,0,o.y,3,60,3,'#4a4f5c');b.box(o.x,58,o.y+5,4,3,12,'#4a4f5c');b.box(o.x,55,o.y+10,7,4,7,'#ffe9a8')}
    else if(o.k==='barricade'){const a=o.a||0;b.box(o.x,10,o.y,40,6,4,'#f2f2ee',a);b.box(o.x,10,o.y,10,6.4,4.4,'#e8573f',a);b.box(o.x+(a?0:-16),0,o.y+(a?-16:0),3,14,6,'#5a5f6a',a);b.box(o.x+(a?0:16),0,o.y+(a?16:0),3,14,6,'#5a5f6a',a)}
    else if(o.k==='wtower'||o.k==='mast'||o.k==='ftower'){const H2=o.k==='mast'?150:110,col=o.k==='ftower'?'#8a6a4a':'#8f97a0';for(const [p,q] of [[-12,-12],[12,-12],[-12,12],[12,12]])b.box(o.x+p,0,o.y+q,3,H2,3,col);for(let y=20;y<H2;y+=28){b.box(o.x,y,o.y-12,26,2,2,col);b.box(o.x,y,o.y+12,26,2,2,col)}b.box(o.x+16,0,o.y,3,H2,8,'#c9b49a');
      if(o.k==='wtower')b.geo(S.cyl,o.x,H2+18,o.y,22,36,22,'#9fb2c6');else if(o.k==='ftower'){b.box(o.x,H2,o.y,34,4,34,col);b.box(o.x,H2+4,o.y,30,18,30,'#c9a06a');b.geo(S.cone,o.x,H2+30,o.y,24,14,24,'#7d4433')}else{b.box(o.x,H2,o.y,4,30,4,'#e8573f');b.box(o.x,H2+30,o.y,6,4,6,'#ffd36a')}}
    else if(o.k==='sign'){for(const k of [-22,22])b.box(o.x+k,0,o.y,4,34,4,'#6b4a2e');b.box(o.x,20,o.y,78,26,3,'#3f7a4a');b.box(o.x,19,o.y,82,2,4,'#fff6e6')}
    else if(o.k==='barrel'){b.geo(S.cyl,o.x,12,o.y,10,24,10,'#5a6b7a');b.geo(S.cone,o.x,30,o.y,6,12,6,'#ff9a3c');b.geo(S.cone,o.x+2,28,o.y+1,3.5,8,3.5,'#ffdf6a')}}
  for(const d of M.deco)if(d.k==='trash'){const b=cb(d.x,d.y);b.geo(S.ico,d.x,5*d.s,d.y,7*d.s,6*d.s,7*d.s,d.c);b.geo(S.ico,d.x+6,4*d.s,d.y+3,5*d.s,5*d.s,5*d.s,d.c)}else if(d.k==='bush'&&hdv)HDV.bush(d);else if(d.k==='bush'){const b=cb(d.x,d.y);b.mid=5;b.geo(S.ico,d.x,7*d.s,d.y,13*d.s,9*d.s,11*d.s,'#5aa648');b.geo(S.ico,d.x+7*d.s,6*d.s,d.y+3,8*d.s,7*d.s,8*d.s,'#69b356')}
  const sm=S.smat=HDM.on()?HDM.worldMat({side:THREE.DoubleSide}):new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  for(const b of chunks.values()){if(!b.p.length)continue;const m=b.mesh(sm);m.castShadow=full;m.receiveShadow=HDM.on();sc.add(m)}
  // roofs: one mesh each so they can fade
  S.roofs=[];
  for(const B of M.bld){const b=new Batch(),bx=B.x*T-5,bz=B.y*T-5,bw=B.w*T+10,bd=B.h*T+10;
    const up=B.fl>1?(B.fl-1)*WH*.95:0;b.mid=wallMid(B);
    if(up){const cx=bx+bw/2,cz=bz+bd/2,lit=RUN.night||RUN.tod==='dusk',win=(f,q)=>lit&&hash(B.id*7+f,q|0)<.3?'#ffd36a':'#9fd6f0';b.box(cx,WH,cz,bw-10,up,bd-10,B.col,0,B.col);
      for(let f=0;f<B.fl-1;f++){const y=WH+f*WH*.95+8,wh=WH*.95-16;b.box(cx,WH+(f+1)*WH*.95-2,cz,bw-8,3,bd-8,shade(B.col,-.2));
        for(let x=bx+18;x<=bx+bw-18;x+=22){b.box(x,y,bz+bd-4.3,13,wh,1.4,win(f,x));b.box(x,y,bz+4.3,13,wh,1.4,win(f+40,x))}
        for(let z=bz+18;z<=bz+bd-18;z+=22){b.box(bx+4.3,y,z,1.4,wh,13,win(f+80,z));b.box(bx+bw-4.3,y,z,1.4,wh,13,win(f+120,z))}}}
    if(B.big){b.mid=7;b.box(bx+bw/2,WH+up,bz+bd/2,bw-(up?10:0),6,bd-(up?10:0),shade(B.roof,-.25));b.box(bx+bw/2,WH+up+6,bz+bd/2,bw-14-(up?10:0),1.5,bd-14-(up?10:0),'#d8d2c6');
      for(const [ax,az] of [[.22,.3],[.7,.6]])b.box(bx+bw*ax,WH+up+7,bz+bd*az,24,9,18,'#aab3bc');b.box(bx+bw*.48,WH+up+7,bz+bd*.25,26,3,16,'#9fd6f0');
      for(const [dx,dy] of B.doors)if(dy===B.y+B.h)b.box((dx)*T,WH-6,bz+bd+6,T*2+12,3,16,B.roof)}
    else{b.mid=3;const RH=24,half=Math.min(bw,bd)/2,top=shade(B.roof,.1),bot=shade(B.roof,-.1),side=shade(B.roof,-.22),y0=WH,y1=WH+RH;
      const tri=(a,c,d,col)=>{const k=col3(col),u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);if(n[1]<0)n=n.map(q=>-q);for(const p of [a,c,d]){b.p.push(...p);b.n.push(...n);b.c.push(...k);b.m.push(3)}};
      const A=[bx,y0,bz],Bq=[bx+bw,y0,bz],Cq=[bx+bw,y0,bz+bd],D=[bx,y0,bz+bd];let ra,rb;
      if(bw>=bd){ra=[bx+half,y1,bz+bd/2];rb=[bx+bw-half,y1,bz+bd/2];tri(A,Bq,rb,top);tri(A,rb,ra,top);tri(D,Cq,rb,bot);tri(D,rb,ra,bot);tri(A,ra,D,side);tri(Bq,rb,Cq,side)}
      else{ra=[bx+bw/2,y1,bz+half];rb=[bx+bw/2,y1,bz+bd-half];tri(A,D,rb,side);tri(A,rb,ra,side);tri(Bq,Cq,rb,top);tri(Bq,rb,ra,top);tri(A,Bq,ra,top);tri(D,Cq,rb,bot)}
      b.box(bx+bw*(hash(B.id,3)<.5?.28:.7),WH+6,bz+bd*.35,12,RH+4,12,'#b5654a',0,'#8a4a36')}
    const m=b.mesh(HDM.on()?HDM.worldMat({side:THREE.DoubleSide,transparent:true}):new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true}));m.castShadow=HDM.on()&&full;m.renderOrder=2;sc.add(m);S.roofs.push([B,m])}
  // tall buildings and containers: one mesh each so the ones in front of the player can fade
  S.shells=[];for(const sh of M.shells||[]){const b=new Batch();b.mid=sh.kind==='box'?6:7;shell3(b,sh);const m=b.mesh(HDM.on()?HDM.worldMat({transparent:true}):new THREE.MeshLambertMaterial({vertexColors:true,transparent:true}));m.castShadow=full;m.receiveShadow=HDM.on();sc.add(m);S.shells.push([sh,m,shellH(sh)])}
  // the dead: a few instanced meshes for all of them
  const NZ=220,im=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.setColorAt(0,new THREE.Color(1,1,1));m.count=0;m.castShadow=full;sc.add(m);return m};
  S.zT=im(S.box,new THREE.MeshLambertMaterial(),NZ);S.zH=im(S.sph,new THREE.MeshLambertMaterial(),NZ);S.zL=im(S.box,new THREE.MeshLambertMaterial(),NZ*4);
  S.zE=im(S.box,new THREE.MeshBasicMaterial(),NZ*2);S.zE.castShadow=false;
  S.zO=[];if(!HDM.on())for(const z of [S.zT,S.zH,S.zL]){const o=new THREE.InstancedMesh(z.geometry,outMat3(),z.instanceMatrix.count);o.instanceMatrix=z.instanceMatrix;o.frustumCulled=false;o.count=0;sc.add(o);S.zO.push([z,o])}
  S.bl=im(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:blobTex3(),transparent:true,depthWrite:false,color:0x000000,opacity:full?.34:.42}),NZ+40);S.bl.castShadow=false;S.bl.renderOrder=1;
  S.dr=im(S.box,new THREE.MeshLambertMaterial(),80);
  S.dc=im(new THREE.CircleGeometry(1,10),new THREE.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false}),160);S.dc.castShadow=false;S.decals=[];S.dcDirty=false;
  S.people=new Map();S.nests=new Map();S.vans=new Map();S.vig=null;
  if(RUN.mode==='quick'){const e=M.exit;if(e.van){const b=new Batch();van3(b,false);const m=b.mesh(sm);m.position.set(e.x,0,e.y);m.castShadow=full;sc.add(m)}
    else{const b=new Batch();b.box(e.x,0,e.y,4,14,4,'#c0392b');b.box(e.x,14,e.y,5,5,5,'#ffdf6a');const m=b.mesh(sm);sc.add(m)}}
  S.mB=new THREE.Matrix4();S.mA=new THREE.Matrix4();S.mC=new THREE.Matrix4();S.col=new THREE.Color();
  if(HDM.on()){HDV.build(S,full);HDM.build(S,L,full)}
}
/* a chunky cartoon person built from boxes and a round head */
function person3(look,o={}){
  const g=new THREE.Group(),mk=(geo,col,sx,sy,sz,x,y,z,par)=>{const m=new THREE.Mesh(geo,mat3(col));m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.castShadow=PREFS.quality!=='light';(par||g).add(m);return m};
  const piv=(x,y,z)=>{const p=new THREE.Group();p.position.set(x,y,z);g.add(p);return p};
  const shirt=o.armor&&o.armor!=='clothes'&&ARMOR[o.armor].col?ARMOR[o.armor].col:look.shirt;
  const lL=piv(-3.6,11,0),lR=piv(3.6,11,0);mk(G3.box,look.pants,5.6,11,6,0,-5.5,0,lL);mk(G3.box,look.pants,5.6,11,6,0,-5.5,0,lR);
  for(const l of [lL,lR])mk(G3.box,'#4a3a32',6.2,3.2,8,0,-9.6,1,l);
  mk(G3.box,shirt,15,13,9,0,17,0);mk(G3.box,shade(look.pants,-.15),15.4,2.2,9.4,0,11.4,0);
  const aL=piv(-9.6,22,0),aR=piv(9.6,22,0);mk(G3.box,shirt,4.4,7,5,0,-3,0,aL);mk(G3.box,look.skin,4,5,4.4,0,-8.5,0,aL);mk(G3.box,shirt,4.4,7,5,0,-3,0,aR);mk(G3.box,look.skin,4,5,4.4,0,-8.5,0,aR);
  mk(G3.sph,look.skin,9.4,9,9,0,32,0);mk(G3.sph,look.hair,9.9,7.2,9.7,0,35.4,-1.3);
  if(look.hs===1)mk(G3.box,look.hair,16,10,4,0,29,-7);if(look.hs===4)mk(G3.sph,look.hair,4,4,4,0,42.5,-2);
  for(const s of [-1,1]){mk(G3.box,'#ffffff',2.6,3,1,s*3.4,32,8.2);mk(G3.box,'#2a1d18',1.5,2.2,1,s*3.4,32.2,8.9)}
  if(o.spec==='builder'||o.hat==='hard')mk(G3.sph,'#ffcf3a',10.2,5.4,10.2,0,37.5,0);
  if(o.bag&&BAGS[o.bag])mk(G3.box,BAGS[o.bag].col,11,10+BAGS[o.bag].cap,5+BAGS[o.bag].cap*.5,0,18,-7-BAGS[o.bag].cap*.25);
  const wp=new THREE.Group();wp.position.set(0,-10,0);aR.add(wp);
  outline3(g);g.userData={lL,lR,aL,aR,wp,key:''};return g;
}
function weapon3(g,k,len){
  const u=g.userData;if(u.key===k)return;u.key=k;k=lookOf(k);while(u.wp.children.length)u.wp.remove(u.wp.children[0]);
  const mk=(col,sx,sy,sz,x,y,z)=>{const m=new THREE.Mesh(G3.box,mat3(col));m.scale.set(sx,sy,sz);m.position.set(x,y,z);if(!HDM.on())m.add(new THREE.Mesh(G3.box,outMat3()));u.wp.add(m)};
  if(GUNS[k]){const L=k==='rifle'||k==='shotgun'?24:k==='smg'?16:k==='crossbow'?18:11;mk('#3c3f4a',3,3.4,L,0,0,L/2);if(k==='rifle'||k==='shotgun')mk('#8a5a2e',3.2,4.4,8,0,-1,-2);if(k==='crossbow')mk('#7a4a26',18,2,2,0,0,L-3);return}
  const col={pipe:'#9aa3ad',bat:'#c98a4a',crowbar:'#c0392b',machete:'#d5dde3',axe:'#8a5a2e',sledge:'#7a5a3a'}[k]||'#999',L=Math.max(18,len||22);
  mk(col,2.6,2.6,L,0,0,L/2);if(k==='axe')mk('#d64a3a',2,9,7,0,3,L-3);if(k==='sledge')mk('#6c7480',7,8,9,0,0,L-3);if(k==='bat')mk(col,4,4,9,0,0,L-4);if(k==='machete')mk('#e3e9ee',1.2,5,L-6,0,1,L/2+3);
}
/* project a world point (x, ground y, height) to the screen: [sx, sy, pixels per unit] */
function P3(x,y,h){const v=G3.v.set(x,h||0,y).applyMatrix4(G3.cam.matrixWorldInverse),k=G3.F/Math.max(1,-v.z);return [VW/2+v.x*k,VH/2-v.y*k,k]}
function decal3(x,y,c,r){const D=G3.decals;for(let i=0;i<3;i++){D.push({x:x+R(-r,r)*.6,y:y+R(-r,r)*.5,r:R(r*.35,r*.75),c});if(D.length>160)D.shift()}G3.dcDirty=true}
function draw3D(t,dt){
  const S=G3,c=CX,M=RUN.M,P=RUN.P,o=tgt(),cam=S.cam;camPreset();cam.fov=FOV;
  const zoom=clamp(Math.min(VW,VH)/380,.88,1.6)*(RUN.inVan?(M.town?.8:.9):(M.town?1.02:1.14))*(RUN.scoutT>performance.now()?.45:1);CAM.z+=(zoom-CAM.z)*Math.min(1,dt*3);
  const lead=RUN.inVan?RUN.car.spd*.35:0,tx=o.x+(RUN.inVan?Math.cos(RUN.car.a)*lead:0),ty=o.y+(RUN.inVan?Math.sin(RUN.car.a)*lead:0);
  CAM.x+=(tx-CAM.x)*Math.min(1,dt*6);CAM.y+=(ty-CAM.y)*Math.min(1,dt*6);
  const hw=VW/2/CAM.z,hh=VH/2/CAM.z/Math.sin(PITCH);
  CAM.x=clamp(CAM.x,Math.min(hw,M.w*T/2),Math.max(M.w*T-hw,M.w*T/2));CAM.y=clamp(CAM.y,Math.min(hh*.8,M.h*T/2),Math.max(M.h*T-hh*.6,M.h*T/2));
  const sx=RUN.shake?R(-RUN.shake,RUN.shake):0,sy=RUN.shake?R(-RUN.shake,RUN.shake):0;
  const th=Math.tan(FOV*Math.PI/360),D=(VH/CAM.z)/(2*th);S.F=(VH/2)/th;
  cam.aspect=VW/Math.max(1,VH);const ly=CAM.y+sy-CLEAD*hh;cam.position.set(CAM.x+sx,D*Math.sin(PITCH),ly+D*Math.cos(PITCH));cam.lookAt(CAM.x+sx,0,ly);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  const sd=S.sunDir;S.sun.position.set(CAM.x+sd[0],sd[1],CAM.y+sd[2]);S.sun.target.position.set(CAM.x,0,CAM.y);
  if(S.sun.castShadow){const r=Math.ceil((Math.max(hw,hh)+120)/40)*40;if(r!==S.shR){S.shR=r;const q=S.sun.shadow.camera;q.left=q.bottom=-r;q.right=q.top=r;q.updateProjectionMatrix()}}
  // which building is the player in; roofs near the player fade away
  const ptx=Math.floor(P.x/T),pty=Math.floor(P.y/T),pb=RUN.inVan?-1:M.b[pty*M.w+ptx];RUN.inB=pb;
  for(const [B,m] of S.roofs){const bx=B.x*T,by=B.y*T,bw=B.w*T,bh=B.h*T,ex=Math.max(bx-o.x,0,o.x-bx-bw),ey=Math.max(by-o.y,0,o.y-by-bh),near=B.id===pb||(M.town?Math.hypot(ex,ey)<1.2*T||(!RUN.inVan&&ex<=8&&o.y<by+8&&o.y>by-Math.max(2.2*T,(B.fl-1)*WH*1.16/Math.tan(PITCH)+70)):Math.hypot(ex,ey)<3.5*T);
    B.near=near;B.fade=lerp(B.fade??1,near?0:1,Math.min(1,dt*8));m.material.opacity=B.fade;m.visible=B.fade>.03;m.material.depthWrite=B.fade>.9}
  for(const [sh,m,h] of S.shells||[]){const bx=sh.x*T,by=sh.y*T,hide=!RUN.inVan&&o.x>bx-20&&o.x<bx+sh.w*T+20&&o.y<by+16&&o.y>by-h*1.2/Math.tan(PITCH)-30;
    sh.fade=lerp(sh.fade??1,hide?.28:1,Math.min(1,dt*8));m.material.opacity=sh.fade;m.material.depthWrite=sh.fade>.9}
  const near2=(x,y)=>Math.abs(x-CAM.x)<hw+90&&y>CAM.y-hh*(1.5+(1.02-PITCH)*5)-120&&y<CAM.y+hh+120;
  // the player and other survivors
  const seen=new Set();
  const person=(key,look,opt,x,y,face)=>{let g=S.people.get(key);if(!g){g=person3(look,opt);S.scene.add(g);S.people.set(key,g)}seen.add(key);g.position.set(x,0,y);g.rotation.y=Math.PI/2-face;return g};
  const hdp=HDP.on();
  if(!RUN.inVan&&hdp)HDP.player(S,RUN.who,P,dt);
  else if(!RUN.inVan){const s=RUN.who,g=person('P:'+s.id+':'+s.gear.armor+':'+s.gear.bag,s.look,{armor:s.gear.armor,bag:s.gear.bag,spec:s.spec},P.x,P.y,P.face),u=g.userData;
    const shooting=P.shotCd>GUNS[s.gear.gun].cd-.25&&P.swing<=0;weapon3(g,shooting?s.gear.gun:s.gear.melee,MELEE[s.gear.melee].reach*.42);
    const w=P.moving?Math.sin(P.walk):0;u.lL.rotation.x=w*.8;u.lR.rotation.x=-w*.8;u.aL.rotation.x=-w*.6;
    if(P.swing>0){const q=clamp(P.swing*4,0,1);u.aR.rotation.x=-1.5;u.aR.rotation.y=(q-.5)*2.4}else{u.aR.rotation.y=0;u.aR.rotation.x=shooting?-1.5:-.55+w*.3}
    u.wp.rotation.x=P.swing>0||shooting?0:.9;g.rotation.x=P.hp<=0?-1.5:0;g.position.y=P.hp<=0?4:P.moving?Math.abs(w)*1.2:0;g.visible=true}
  for(const n of RUN.npcs||[]){if(!near2(n.x,n.y))continue;n.wave+=dt*4;if(hdp){HDP.npc(S,n,Math.atan2(P.y-n.y,P.x-n.x));continue}const g=person('N:'+n.s.id,n.s.look,{bag:n.s.gear.bag},n.x,n.y,Math.atan2(P.y-n.y,P.x-n.x));g.userData.aL.rotation.z=-2.5+Math.sin(n.wave)*.4}
  for(const [k,g] of S.people)if(!seen.has(k)){S.scene.remove(g);S.people.delete(k)}
  // the van
  if(RUN.car){const v=RUN.car,key=v.hp<=0?'w':'ok';let g=S.vans.get('car');if(!g||g.userData.k!==key){if(g)S.scene.remove(g);const b=new Batch();van3(b,v.hp<=0);g=b.mesh(S.smat);g.userData.k=key;g.castShadow=PREFS.quality!=='light';S.scene.add(g);S.vans.set('car',g)}
    g.position.set(v.x,0,v.y);g.rotation.y=-v.a}
  // nests
  for(const N of RUN.nests){let g=S.nests.get(N);if(!g){g=new THREE.Group();const col=N.mother?'#8a3a8a':'#a04a7a';for(const [a,b,c2,r] of [[-8,9,0,13],[9,8,2,12],[0,17,-3,14]]){const m=new THREE.Mesh(S.ico,mat3(col));m.position.set(a,b,c2);m.scale.set(r,r*.9,r);g.add(m)}
      const gm=new THREE.MeshBasicMaterial({color:N.mother?0xb8f05a:0xd6ff7a});for(const [a,b,c2] of [[-8,16,9],[6,12,10],[2,27,4],[12,18,-2]]){const m=new THREE.Mesh(S.sph,gm);m.position.set(a,b,c2);m.scale.setScalar(3);g.add(m)}
      g.position.set(N.x,0,N.y);S.scene.add(g);S.nests.set(N,g)}
    const p=(Math.sin(N.pulse)*.06+1)*N.s*(N.hit>0?1.08:1);g.scale.set(p,p,p)}
  for(const [N,g] of S.nests)if(!RUN.nests.includes(N)){S.scene.remove(g);S.nests.delete(N)}
  // the dead
  let nz=0,ne=0;const mB=S.mB,mA=S.mA,mC=S.mC,col=S.col,ghosts=[];
  const setP=(im,idx,px,py,pz,sx2,sy2,sz2,rx,k)=>{mA.makeTranslation(px,py,pz);if(rx){mC.makeRotationX(rx);mA.multiply(mC)}mC.makeScale(sx2,sy2,sz2);mA.multiply(mC);mA.premultiply(mB);im.setMatrixAt(idx,mA);im.setColorAt(idx,k)};
  for(const z of RUN.zs){if(z.dead||!near2(z.x,z.y)||nz>=220)continue;
    const b=M.b[Math.floor(z.y/T)*M.w+Math.floor(z.x/T)];if(b>=0&&M.bld[b]&&M.bld[b].fade>.5)ghosts.push(z);
    if(hdp&&HDP.zombie(S,z,HDP.cap()))continue;
    const Z=ZLOOK[z.type],s=z.r/12*(z.elite?1.08:1),lying=z.sleep||(z.type==='creeper'&&!z.moving&&z.st!=='chase'),w=z.moving?Math.sin(z.bob):0,hit=z.ht>0;
    mB.makeRotationY(Math.PI/2-z.face);if(lying){mC.makeRotationX(Math.PI/2);mB.multiply(mC)}mC.makeScale(s,s,s);mB.multiply(mC);mB.setPosition(z.x,lying?5*s:(z.moving?Math.abs(w)*1.2:0),z.y);
    const fat=z.type==='swell'?1.5:z.type==='brute'||z.type==='juggernaut'||z.type==='plague'?1.2:1,armored=z.type==='plated'||z.type==='juggernaut';
    const kS=hit?'#ffffff':Z[0],kB=hit?'#ffffff':z.type==='swell'?'#b9cf78':armored?'#9aa4b0':Z[1],kP=hit?'#ffffff':Z[2];
    col.setRGB(...col3(kB));setP(S.zT,nz,0,17,0,15*fat,13,9*fat,0,col);
    col.setRGB(...col3(z.type==='juggernaut'&&!hit?'#4a5868':kS));setP(S.zH,nz,0,31,1,8.4,8,8,0,col);
    col.setRGB(...col3(kP));setP(S.zL,nz*4,-3.6,5.5+0,0,5.6,11,6,0,col);setP(S.zL,nz*4+1,3.6,5.5,0,5.6,11,6,0,col);
    S.zL.setMatrixAt(nz*4,legM(mA,mB,mC,-3.6,w*.8));S.zL.setMatrixAt(nz*4+1,legM(mA,mB,mC,3.6,-w*.8));
    col.setRGB(...col3(kS));const reach=z.lunge>0?-1.75:-1.35;
    S.zL.setMatrixAt(nz*4+2,armM(mA,mB,mC,-9.4*fat,reach+w*.15));S.zL.setColorAt(nz*4+2,col);S.zL.setMatrixAt(nz*4+3,armM(mA,mB,mC,9.4*fat,reach-w*.15));S.zL.setColorAt(nz*4+3,col);
    col.setRGB(...col3(z.elite?'#ffcf4a':z.type==='howler'?'#fff27a':'#ff4a3a'));for(const sd of [-1,1]){setP(S.zE,ne++,sd*3.2,31.5,8.2,2.2,2.2,1,0,col)}
    nz++}
  if(hdp)HDP.end(S,dt);
  S.zT.count=S.zH.count=nz;S.zL.count=nz*4;S.zE.count=ne;for(const [z,o] of S.zO)o.count=z.count;
  for(const m of [S.zT,S.zH,S.zL,S.zE]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  // soft round shadows under everyone that moves, so they sit on the ground (also with shadows off)
  let nb=0;const blob=(x,y,rx,ry,a)=>{if(nb>=S.bl.instanceMatrix.count)return;mB.makeRotationX(-Math.PI/2);if(a){mC.makeRotationZ(-a);mB.multiply(mC)}mC.makeScale(rx,ry,1);mB.multiply(mC);mB.setPosition(x,.9,y);S.bl.setMatrixAt(nb++,mB)};
  if(!RUN.inVan&&P.hp>0)blob(P.x+2,P.y+2,26,22);
  for(const n of RUN.npcs||[])if(near2(n.x,n.y))blob(n.x+2,n.y+2,26,22);
  for(const z of RUN.zs){if(z.dead||!near2(z.x,z.y))continue;const k=z.r/12*(z.type==='swell'?1.4:1);blob(z.x+2,z.y+2,26*k,22*k)}
  if(RUN.car)blob(RUN.car.x,RUN.car.y,98,58,RUN.car.a);
  S.bl.count=nb;S.bl.instanceMatrix.needsUpdate=true;
  // loot on the ground
  let nd=0;for(const d of RUN.drops){if(nd>=80||!near2(d.x,d.y))continue;mB.makeRotationY(t*1.5+d.bob);mB.setPosition(d.x,9+Math.sin(t*3+d.bob)*3,d.y);mC.makeScale(9,9,9);mB.multiply(mC);S.dr.setMatrixAt(nd,mB);col.setRGB(...col3(itemCol(d.it)));S.dr.setColorAt(nd,col);nd++}
  S.dr.count=nd;S.dr.instanceMatrix.needsUpdate=true;if(S.dr.instanceColor)S.dr.instanceColor.needsUpdate=true;
  if(S.dcDirty){S.dcDirty=false;let i=0;for(const d of S.decals){mB.makeRotationX(-Math.PI/2);mC.makeScale(d.r,d.r*.7,1);mB.multiply(mC);mB.setPosition(d.x,.6+i*.002,d.y);S.dc.setMatrixAt(i,mB);col.setRGB(...col3(d.c));S.dc.setColorAt(i,col);i++}S.dc.count=i;S.dc.instanceMatrix.needsUpdate=true;if(S.dc.instanceColor)S.dc.instanceColor.needsUpdate=true}
  if(HDM.on())HDM.frame(S,cam,t,dt);else S.rd.render(S.scene,cam);
  // ---- everything flat goes on the 2D canvas above the scene ----
  c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,VW,VH);
  const KY=Math.sin(PITCH),on=(a,b)=>a>-60&&a<VW+60&&b>-60&&b<VH+60;
  const disc=(x,y,r,fill)=>{const [a,b,k]=P3(x,y,0);if(!on(a,b))return;c.save();c.translate(a,b);c.scale(k,k*KY);fill(r);c.restore()};
  for(const f of RUN.fires)disc(f.x,f.y,f.r,r=>{const g=c.createRadialGradient(0,0,4,0,0,r);g.addColorStop(0,'rgba(255,190,80,.6)');g.addColorStop(1,'rgba(255,90,30,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,6.3);c.fill()});
  for(const g2 of RUN.gas)disc(g2.x,g2.y,g2.r,r=>{c.fillStyle=`rgba(170,210,80,${.25*Math.min(1,g2.t)})`;c.beginPath();c.arc(0,0,r,0,6.3);c.fill()});
  for(const r2 of RUN.rings)disc(r2.x,r2.y,r2.r,r=>{c.strokeStyle=r2.c||'rgba(255,255,255,.5)';c.globalAlpha=Math.min(1,r2.t*1.5)*.6;c.lineWidth=3;c.beginPath();c.arc(0,0,r,0,6.3);c.stroke()});
  if(M.home&&RUN.mode!=='quick'){const [a,b]=P3(M.home.x,M.home.y,40);if(on(a,b))bubble(c,a,b,'Home',t,'#ffcf4a')}
  for(const g of M.gates||[]){const [a,b]=P3(g.x,g.y,60);if(on(a,b))bubble(c,a,b,REGIONS[g.r].n,t,'#cfe4ff')}
  if(M.gate){const [a,b]=P3(M.gate.x+40,M.gate.y,50);if(on(a,b))bubble(c,a,b,'To the valley',t,'#cfe4ff')}
  if(P.swing>0&&!RUN.inVan){const g=MELEE[RUN.who.gear.melee],[a,b,k]=P3(P.x,P.y,14);c.save();c.translate(a,b);c.scale(k,k*KY);c.strokeStyle=`rgba(255,255,255,${P.swing*3})`;c.lineWidth=6;c.lineCap='round';c.beginPath();c.arc(0,0,g.reach*.9,P.swingA-1,P.swingA+1);c.stroke();c.restore()}
  // the dead under a roof show through it
  for(const z of ghosts){const [a,b,k]=P3(z.x,z.y,16),f=M.bld[M.b[Math.floor(z.y/T)*M.w+Math.floor(z.x/T)]].fade,r=z.r*k;if(!on(a,b))continue;c.globalAlpha=.55*f;c.fillStyle='#6f8a5c';c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.ellipse(a,b+r*.5,r*.8,r,0,0,6.3);c.fill();c.stroke();c.beginPath();c.arc(a,b-r*.9,r*.75,0,6.3);c.fill();c.stroke();c.fillStyle=z.elite?'#ffcf4a':'#ff4a3a';for(const sd of [-1,1]){c.beginPath();c.arc(a+sd*r*.28,b-r*.9,r*.14,0,6.3);c.fill()}c.globalAlpha=1}
  for(const N of RUN.nests){const [a,b,k]=P3(N.x,N.y,40*N.s);if(!on(a,b))continue;const bi=M.b[Math.floor(N.y/T)*M.w+Math.floor(N.x/T)],f=bi>=0?M.bld[bi].fade:0;
    if(f>.5){c.globalAlpha=.6*f;circ(c,a,b+26*k,16*N.s*k,'#a04a7a',2);c.globalAlpha=1}
    const w=50*N.s*k;rr(c,a-w/2,b,w,6,3);fs(c,INK,0);c.fillStyle='#b24ad1';c.fillRect(a-w/2+1,b+1,(w-2)*N.hp/N.max,4)}
  for(const z of RUN.zs){if(z.dead||!(z.hp<z.max||z.boss||z.keeper)||!near2(z.x,z.y))continue;const [a,b,k]=P3(z.x,z.y,44*z.r/12);const w=z.r*2.4*k;rr(c,a-w/2,b,w,5,2.5);fs(c,INK,0);c.fillStyle=z.keeper?'#ff8a3a':z.boss?'#9fd24a':z.elite?'#ffcf4a':'#ef6f6c';c.fillRect(a-w/2+1,b+1,(w-2)*Math.max(0,z.hp/z.max),3);if(z.keeper)keeperTag(c,z.kn,a,b-5)}
  // sparkles on containers that still hold something, labels on gear
  for(const k2 of M.conts){if(!near2(k2.x,k2.y))continue;const live=!k2.searched||(k2.items&&k2.items.length);if(!live)continue;const bi=k2.bid;if(bi>=0&&M.bld[bi].fade>.5)continue;
    const [a,b,k]=P3(k2.x,k2.y,(k2.kind==='car'?30:46)*HS+6);if(!on(a,b))continue;const g=k2.hunt&&!k2.searched?'#ffb21e':k2.story?'#cfe4ff':k2.searched?'#fff':contGlint(k2.kind),p=(Math.sin(t*4+k2.x)+1)/2;
    const hs=k2.hunt&&!k2.searched?1.8:1;if(hs>1){c.save();c.globalAlpha=.25+p*.25;c.fillStyle='#ffcf4a';c.beginPath();c.arc(a,b,(15+p*7)*k,0,6.3);c.fill();c.restore()}
    c.save();c.translate(a,b);c.rotate(t*1.5);c.globalAlpha=.6+p*.4;c.fillStyle=g;c.strokeStyle=INK;c.lineWidth=1.5;c.beginPath();for(let q=0;q<8;q++){const r=(q%2?2.4:7+p*2)*k*hs;c.lineTo(Math.cos(q*Math.PI/4)*r,Math.sin(q*Math.PI/4)*r)}c.closePath();c.fill();c.stroke();c.restore()}
  for(const d of RUN.drops){if(d.it.k!=='gear'||!RUN.who||!near2(d.x,d.y))continue;const [a,b]=P3(d.x,d.y,26);const bt=isBetter(d.it.g),w2=gearScore(d.it.g)<gearScore(RUN.who.gear[slotOf(d.it.g)])-1e-6;c.font='700 12px Fredoka, sans-serif';c.textAlign='center';const txt=GEAR(d.it.g).n+(bt?' ▲':w2?' ▼':' =');const tw=c.measureText(txt).width+12;rr(c,a-tw/2,b-13,tw,18,9);fs(c,bt?'#c7ef9e':w2?'#ffd0c6':'#fff6e6',2);c.fillStyle=INK;c.fillText(txt,a,b)}
  for(const n of RUN.npcs||[]){if(!near2(n.x,n.y))continue;const [a,b]=P3(n.x,n.y,52);bubble(c,a,b,n.req?'Help!':'Hey!',t)}
  c.font='700 11px Fredoka, sans-serif';c.textAlign='center';
  for(const B of M.bld){if(!B.sign||(B.fade??1)<.5)continue;const dn=B.doors.length&&B.doors[0][1]===B.y,sx=(B.x+B.w/2)*T,sy=dn?B.y*T:(B.y+B.h)*T;if(Math.abs(sx-o.x)>11*T||Math.abs(sy-o.y)>9*T)continue;
    const [a,b]=P3(sx,sy,WH+2);if(!on(a,b))continue;const w=c.measureText(B.sign).width+10;rr(c,a-w/2,b-9,w,15,4);fs(c,B.roof,1.5);c.fillStyle='#fff';c.fillText(B.sign,a,b+2)}
  for(const g of M.signs||[]){const [a,b]=P3(g.x,g.y,32);if(on(a,b)){c.fillStyle='#fff';c.font='700 12px Fredoka, sans-serif';c.fillText(g.t.toUpperCase(),a,b-2);c.font='600 8px Fredoka, sans-serif';c.fillText(g.s,a,b+8)}}
  for(const B of M.bld){if(!B.label||(B.fade??1)<.5)continue;const [a,b]=P3((B.x+B.w/2)*T,(B.y+B.h/2)*T,WH+12);if(!on(a,b))continue;c.save();c.globalAlpha=B.fade;c.font='700 14px Fredoka, sans-serif';c.textAlign='center';const w=c.measureText(B.label).width+16;rr(c,a-w/2,b-14,w,22,11);fs(c,'rgba(255,246,230,.92)',2);c.fillStyle=INK;c.fillText(B.label,a,b+2);c.restore()}
  if(RUN.mode==='quick'&&!M.exit.van){const [a,b,k]=P3(M.exit.x,M.exit.y,20);const g=c.createRadialGradient(a,b,2,a,b,26*k);g.addColorStop(0,'rgba(255,170,80,.8)');g.addColorStop(1,'rgba(255,90,30,0)');c.fillStyle=g;c.beginPath();c.arc(a,b,26*k,0,6.3);c.fill();if(Math.random()<.3)part(M.exit.x,M.exit.y-4,'#ff7a3a',1,{k:'spark',v0:20,v1:60,g:-40})}
  // shots, sparks, numbers
  for(const p of RUN.projs){if(p.k==='spit'){const [a,b,k]=P3(p.x,p.y,16);circ(c,a,b,5*k,'#a9e04a',2)}else{const [a,b,k]=P3(p.x,p.y,p.h||10);c.save();c.translate(a,b);c.rotate(p.t*12);rr(c,-3*k,-7*k,6*k,12*k,2);fs(c,'#6fb3a0',1.8);circ(c,0,-8*k,2.5*k,'#ffb347',0);c.restore()}}
  c.lineCap='round';for(const tr of RUN.tracers){const [a,b]=P3(tr.x1,tr.y1,20),[a2,b2]=P3(tr.x2,tr.y2,18);c.strokeStyle=`rgba(255,240,170,${tr.t*10})`;c.lineWidth=2.5;c.beginPath();c.moveTo(a,b);c.lineTo(a2,b2);c.stroke()}
  for(const p of RUN.parts){const [a,b,k]=P3(p.x,p.y,p.k==='smoke'?30+p.t*30:12);if(!on(a,b))continue;const al=1-p.t/p.max;c.globalAlpha=al;c.fillStyle=p.c;if(p.k==='spark'){c.fillRect(a-1.5,b-1.5,3,3)}else{c.beginPath();c.arc(a,b,p.s*k*(p.k==='smoke'?1+p.t*2:p.k==='fire'?al:1),0,6.3);c.fill()}}c.globalAlpha=1;
  c.font='700 15px Fredoka, sans-serif';c.textAlign='center';c.lineWidth=3.5;c.strokeStyle=INK;
  for(const tx2 of RUN.texts){const [a,b]=P3(tx2.x,tx2.y,36+tx2.life*40);c.globalAlpha=1-tx2.life/.8;c.strokeText(tx2.t,a,b);c.fillStyle=tx2.c;c.fillText(tx2.t,a,b)}c.globalAlpha=1;
  if(RUN.searching){const S2=RUN.searching,[a,b,k]=P3(S2.c.x,S2.c.y,30);c.lineWidth=5;c.strokeStyle='rgba(58,42,34,.5)';c.beginPath();c.arc(a,b,22*k,0,6.3);c.stroke();c.strokeStyle='#ffcf4a';c.beginPath();c.arc(a,b,22*k,-Math.PI/2,-Math.PI/2+S2.t/S2.dur*6.283);c.stroke()}
  // weather, light and the HUD pieces shared with the 2D view
  const k0=S.F/D;
  if(TINT3[RUN.tod]&&!HDM.on()){c.fillStyle=TINT3[RUN.tod];c.fillRect(0,0,VW,VH)}
  if(RUN.night||RUN.tod==='dusk'){if(!HDM.on()){LKY=KY;drawLight(c,t,k0);LKY=1}
    for(const zz of RUN.zs){if(!near2(zz.x,zz.y))continue;const [a,b,k]=P3(zz.x,zz.y,31*zz.r/12);const cl=zz.elite?'#ffcf4a':'#ff4a3a';c.fillStyle=cl;c.shadowColor=cl;c.shadowBlur=6;for(const sd of [-1,1]){c.beginPath();c.arc(a+sd*3.4*k,b,1.9*k,0,6.3);c.fill()}c.shadowBlur=0}}
  if(RUN.rain)drawRain(c,t,dt);
  if(RUN.flash>0){c.fillStyle=`rgba(200,30,30,${RUN.flash*.6})`;c.fillRect(0,0,VW,VH)}
  if(!RUN.inVan&&P.hp<P.max*.3){const g=c.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.3,VW/2,VH/2,Math.max(VW,VH)*.7);g.addColorStop(0,'rgba(180,0,0,0)');g.addColorStop(1,`rgba(180,0,0,${.35+Math.sin(t*6)*.12})`);c.fillStyle=g;c.fillRect(0,0,VW,VH)}
  if(!RUN.night&&!HDM.on())c.drawImage(vig3(),0,0,VW,VH);
  drawIndicators(c,t,k0);drawMinimap(c);
}
/* light for each time of day: sky and ground colour of the soft fill light, and the sun (colour, strength, where it shines from) */
const LIGHT3={
  morning:{bg:0x3a3a34,sky:0xfff0dc,gnd:0x80705c,h:.64,sun:0xffd2a0,s:.52,dir:[-440,380,40]},
  midday:{bg:0x2a3a2a,sky:0xfff6ea,gnd:0x8c7c62,h:.62,sun:0xfff0d8,s:.55,dir:[-330,560,110]},
  dusk:{bg:0x2e2434,sky:0xe6c0d4,gnd:0x6e5260,h:.64,sun:0xffb07a,s:.6,dir:[420,330,60]},
  night:{bg:0x141826,sky:0xdfe6ff,gnd:0x8a8aa0,h:.68,sun:0xd8e0ff,s:.4,dir:[-260,560,90]}};
const TINT3={morning:'rgba(255,190,150,.06)',midday:null,dusk:'rgba(140,70,120,.13)',night:'rgba(30,40,90,.22)'};
/* cartoon ink outline: the back faces of a slightly larger copy, the way the 2D art is drawn with a dark line */
function outMat3(){if(G3.om)return G3.om;const m=G3.om=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{w:{value:1.6},k:{value:new THREE.Color(0x2b1f19)}},
  vertexShader:`uniform float w;void main(){
    #ifdef USE_INSTANCING
    mat4 M=modelMatrix*instanceMatrix;
    #else
    mat4 M=modelMatrix;
    #endif
    vec4 p=M*vec4(position,1.);vec3 d=mat3(M)*position;float l=length(d);if(l>1e-4)p.xyz+=d/l*w;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform vec3 k;void main(){gl_FragColor=vec4(k,1.);}`});m.keep=true;return m}
function outline3(g){if(HDM.on())return;const ms=[];g.traverse(o=>{if(o.isMesh&&!o.userData.ol&&Math.max(o.scale.x,o.scale.y,o.scale.z)>3.5)ms.push(o)});for(const m of ms){const o=new THREE.Mesh(m.geometry,outMat3());o.userData.ol=1;o.castShadow=false;m.add(o)}}
function blobTex3(){if(G3.blt)return G3.blt;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const t=G3.blt=new THREE.CanvasTexture(c);t.keepTex=true;return t}
function vig3(){const S=G3;if(S.vig)return S.vig;const c=S.vig=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,36,64,64,92);
  gr.addColorStop(0,'rgba(30,18,40,0)');gr.addColorStop(1,'rgba(30,18,40,.3)');g.fillStyle=gr;g.fillRect(0,0,128,128);return c}
/* soft darkening on the ground where it meets walls, trees and parked things (ambient occlusion painted once into the ground texture) */
function groundAO(g,M,s){const OFF=1e5;g.save();g.shadowOffsetX=OFF;g.shadowOffsetY=0;
  g.shadowColor='rgba(26,18,10,.42)';g.shadowBlur=Math.max(4,13*s);g.fillStyle='#000';g.beginPath();const W=M.w,dx=OFF/s;
  for(let j=0;j<M.h;j++)for(let i=0;i<W;i++){const v=M.t[j*W+i];if(v===3||v===4)g.rect(i*T-dx-(v===3?2:-11),j*T-(v===3?2:-11),v===3?T+4:T-22,v===3?T+4:T-22)}
  g.fill();g.shadowColor='rgba(26,18,10,.32)';g.shadowBlur=Math.max(4,16*s);g.beginPath();
  for(const o of M.solids){if(o.cont||o.nest||o.furn)continue;const r=o.k==='tree'?14*(o.s||1):o.k==='car'?20:o.r?o.r*.8:0;if(r)g.moveTo(o.x-dx+r,o.y),g.arc(o.x-dx,o.y,r,0,6.3)}
  for(const c of M.conts)if(c.kind==='car'&&c.bid<0){g.moveTo(c.x-dx+22,c.y);g.arc(c.x-dx,c.y,22,0,6.3)}
  g.fill();g.restore()}
function legM(mA,mB,mC,x,rx){mA.makeTranslation(x,11,0);mC.makeRotationX(rx);mA.multiply(mC);mC.makeTranslation(0,-5.5,0);mA.multiply(mC);mC.makeScale(5.6,11,6);mA.multiply(mC);return mA.premultiply(mB)}
function armM(mA,mB,mC,x,rx){mA.makeTranslation(x,22,0);mC.makeRotationX(rx);mA.multiply(mC);mC.makeTranslation(0,-6,0);mA.multiply(mC);mC.makeScale(4.4,12,4.6);mA.multiply(mC);return mA.premultiply(mB)}
/* ---- switch between the 3D and the 2D view ---- */
const rendererInit2D=rendererInit,drawFrame2D=drawFrame,resize2D=resize,decal2D=decal,w2s2D=w2s;
rendererInit=function(){
  if(gfx3()){CV=$('#cv');CX=CV.getContext('2d');GC=null;RUN.tufts=[];buildMinimap();LC=document.createElement('canvas');const o=tgt();CAM.x=o.x;CAM.y=o.y;resize();init3D();if(G3&&G3.on)return}
  if(G3){G3.on=false;G3.cv.style.display='none'}
  rendererInit2D();
};
drawFrame=function(t,dt){if(G3&&G3.on){try{draw3D(t,dt)}catch(e){console.error(e);G3FAIL=true;G3.on=false;G3.cv.style.display='none';rendererInit2D()}}else drawFrame2D(t,dt)};
resize=function(){resize2D();if(G3&&G3.rd&&VW&&VH){G3.rd.setPixelRatio(Math.min(window.devicePixelRatio||1,PREFS.quality==='light'?1.35:2));G3.rd.setSize(VW,VH,false);if(HDM.on())HDM.resize(G3)}};
// On iPhone the web view can send 'resize' before it has its new size after a rotation, so the game kept the old
// width and height and the picture was only stretched. Re-measure on every size signal, again a little later,
// and as a safety net whenever a canvas on screen no longer matches the size it was drawn for.
(function(){
  let tm=[];
  const fix=()=>{resize();const tt=$('#title');if(tt&&!tt.hidden)titleResize();if(typeof CUT!=='undefined'&&CUT.on)cutSize()};
  const kick=()=>{tm.forEach(clearTimeout);tm=[0,120,350,800].map(d=>setTimeout(fix,d))};
  addEventListener('resize',kick);addEventListener('orientationchange',kick);
  if(window.visualViewport)visualViewport.addEventListener('resize',kick);
  const off=(k,d)=>k&&k.clientWidth>0&&Math.abs(k.width-Math.round(k.clientWidth*d))>2;
  setInterval(()=>{
    const d=Math.min(window.devicePixelRatio||1,2);
    if((CV&&(CV.clientWidth!==VW||CV.clientHeight!==VH))||off($('#tcv'),d))fix();
  },400);
})();
decal=function(x,y,c,r){if(G3&&G3.on)decal3(x,y,c,r);else decal2D(x,y,c,r)};
w2s=function(x,y){if(G3&&G3.on&&G3.cam){const p=P3(x,y,0);return [p[0],p[1]]}return w2s2D(x,y)};
