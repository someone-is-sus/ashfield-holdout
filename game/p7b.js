/* ================= interior art: floors, walls, furniture ================= */
function drawRoomFloor(g,r,M){
  const x0=r.x*T,y0=r.y*T,w=r.w*T,h=r.h*T,f=r.floor;
  g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();
  if(f==='wood'){const base=['#d9a86a','#d39f60','#deb174'];
    for(let y=y0,row=0;y<y0+h;y+=10,row++){const off=(row*37)%64;for(let x=x0-off;x<x0+w;x+=64){g.fillStyle=base[Math.floor(hash(x,y)*3)];g.fillRect(x,y,64,10);g.fillStyle='rgba(120,70,30,.28)';g.fillRect(x,y,1.5,10)}
      g.fillStyle='rgba(120,70,30,.2)';g.fillRect(x0,y+9,w,1.2)}}
  else if(f==='check'||f==='bathtile'){const a=f==='check'?'#f4efe6':'#eef8fa',b=f==='check'?'#d9cfbf':'#bfe0e8',s=f==='check'?16:12;
    for(let y=y0;y<y0+h;y+=s)for(let x=x0;x<x0+w;x+=s){g.fillStyle=((x-x0)/s+(y-y0)/s)%2?b:a;g.fillRect(x,y,s,s)}
    if(f==='bathtile'){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1;g.beginPath();for(let y=y0;y<y0+h;y+=s){g.moveTo(x0,y);g.lineTo(x0+w,y)}for(let x=x0;x<x0+w;x+=s){g.moveTo(x,y0);g.lineTo(x,y0+h)}g.stroke()}}
  else if(f==='carpet'||f==='carpetg'){g.fillStyle=f==='carpet'?'#c7b8de':'#a9b8a8';g.fillRect(x0,y0,w,h);g.fillStyle='rgba(255,255,255,.12)';
    for(let n=0;n<r.w*r.h*6;n++){const px=x0+hash(n,r.x)*w,py=y0+hash(r.y,n)*h;g.fillRect(px,py,2,2)}}
  else if(f==='lino'){g.fillStyle='#ece5d3';g.fillRect(x0,y0,w,h);g.strokeStyle='rgba(120,100,70,.18)';g.lineWidth=1.2;g.beginPath();
    for(let y=y0;y<=y0+h;y+=T){g.moveTo(x0,y);g.lineTo(x0+w,y)}for(let x=x0;x<=x0+w;x+=T){g.moveTo(x,y0);g.lineTo(x,y0+h)}g.stroke();
    for(let j=r.y;j<r.y+r.h;j++)for(let i=r.x;i<r.x+r.w;i++)if(hash(i,j)<.15){g.fillStyle='rgba(150,190,200,.25)';g.fillRect(i*T+1,j*T+1,T-2,T-2)}}
  else{g.fillStyle='#c4bfb5';g.fillRect(x0,y0,w,h);for(let j=r.y;j<r.y+r.h;j++)for(let i=r.x;i<r.x+r.w;i++){const q=hash(i*3,j*7);
      if(q<.3){g.fillStyle='rgba(90,80,70,.12)';g.beginPath();g.ellipse(i*T+q*60,j*T+16,8+q*10,5,q*4,0,6.3);g.fill()}
      if(q>.85){g.strokeStyle='rgba(70,60,50,.3)';g.lineWidth=1.2;g.beginPath();g.moveTo(i*T+4,j*T+8);g.lineTo(i*T+14,j*T+15);g.lineTo(i*T+12,j*T+26);g.stroke()}}
    g.strokeStyle='rgba(70,60,50,.18)';g.lineWidth=1.2;g.beginPath();for(let x=x0+T*2;x<x0+w;x+=T*3){g.moveTo(x,y0);g.lineTo(x,y0+h)}g.stroke()}
  // soft shadow along the top and left walls
  const sg=g.createLinearGradient(0,y0,0,y0+12);sg.addColorStop(0,'rgba(40,25,15,.22)');sg.addColorStop(1,'rgba(40,25,15,0)');g.fillStyle=sg;g.fillRect(x0,y0,w,12);
  g.restore();
}
function drawInteriorWalls(g,M,B){
  const cap=shade(B.col,-.45),capHi=shade(B.col,-.3),W=M.w;
  const isW=(i,j)=>tget(M,i,j)===3&&i>=B.x&&j>=B.y&&i<B.x+B.w&&j<B.y+B.h;
  for(let j=B.y;j<B.y+B.h;j++)for(let i=B.x;i<B.x+B.w;i++){
    const v=tget(M,i,j),x=i*T,y=j*T;
    if(v===2&&B.gap&&B.gap.has(j*W+i)&&!roomAt(B,i,j)){// doorway between rooms
      const vert=isW(i,j-1)||isW(i,j+1);g.fillStyle='#c99a62';g.fillRect(x,y,T,T);g.fillStyle='rgba(120,70,30,.3)';
      if(vert){g.fillRect(x,y+6,T,1.5);g.fillRect(x,y+16,T,1.5);g.fillRect(x,y+26,T,1.5)}else{g.fillRect(x+6,y,1.5,T);g.fillRect(x+16,y,1.5,T);g.fillRect(x+26,y,1.5,T)}
      continue}
    if(v!==3)continue;
    g.fillStyle=cap;g.fillRect(x,y,T,T);g.fillStyle=capHi;g.fillRect(x+2,y+2,T-4,3);
    const bf=tget(M,i,j+1)===2&&j+1<B.y+B.h-1+1&&M.b[(j+1)*W+i]===B.id;
    if(bf&&j<B.y+B.h-1){const rm=roomAt(B,i,j+1),wc=rm?rm.wall:'#efe4d0';
      g.fillStyle=wc;g.fillRect(x,y+11,T,T-11);
      g.fillStyle=shade(wc,-.08);for(let k=4;k<T;k+=8)g.fillRect(x+k,y+13,2,T-18);
      g.fillStyle=shade(wc,-.35);g.fillRect(x,y+T-5,T,5);
      g.fillStyle=INK;g.fillRect(x,y+10,T,2);g.fillRect(x,y+T-1,T,1.5)}
    g.fillStyle=INK;
    if(!isW(i-1,j)&&i>B.x)g.fillRect(x,y,2,bf?11:T);
    if(!isW(i+1,j)&&i<B.x+B.w-1)g.fillRect(x+T-2,y,2,bf?11:T);
    if(!isW(i,j-1)&&j>B.y)g.fillRect(x,y,T,2);
  }
}
function drawFurn(c,f,t){
  const x=f.x,y=f.y,w=f.w,h=f.h,cx=x+w/2,cy=y+h/2,A=FURN_ART[f.k];if(A)A(c,f,x,y,w,h,cx,cy,t);
}
const WOOD='#b97f4b',WOOD2='#9a6538',STEEL='#aab3bc';
const FURN_ART={
  rug:(c,f,x,y,w,h)=>{c.save();c.globalAlpha=.9;rr(c,x+3,y+4,w-6,h-8,8);fs(c,f.c,2);c.setLineDash([4,4]);rr(c,x+8,y+9,w-16,h-18,5);c.lineWidth=2;c.strokeStyle='rgba(255,255,255,.6)';c.stroke();c.setLineDash([]);c.restore()},
  mat:(c,f,x,y,w,h)=>{c.save();c.globalAlpha=.9;rr(c,x+4,y+8,w-8,h-14,6);fs(c,f.c,1.8);c.restore()},
  sofa:(c,f,x,y,w)=>{const k=f.c;rr(c,x+2,y-6,w-4,16,6);fs(c,shade(k,-.18));rr(c,x+3,y+6,w-6,20,6);fs(c,k);c.strokeStyle=INK;c.lineWidth=1.6;c.beginPath();c.moveTo(x+w/2,y+8);c.lineTo(x+w/2,y+24);c.stroke();
    for(const a of [x,x+w-9]){rr(c,a,y,9,26,4);fs(c,shade(k,-.08))}c.fillStyle='rgba(255,255,255,.25)';c.fillRect(x+8,y+9,w/2-12,3)},
  armchair:(c,f,x,y)=>{const k=f.c||'#c8604c';rr(c,x+4,y+2,24,10,5);fs(c,shade(k,-.18));rr(c,x+5,y+8,22,18,5);fs(c,k);for(const a of [x+2,x+23]){rr(c,a,y+5,7,20,3);fs(c,shade(k,-.08),2)}},
  ctable:(c,f,x,y)=>{rr(c,x+5,y+9,22,15,4);fs(c,WOOD);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+8,y+12,8,2);circ(c,x+20,y+15,3.2,'#fff',1.5);c.fillStyle='#8a5a32';c.beginPath();c.arc(x+20,y+15,1.6,0,6.3);c.fill()},
  tv:(c,f,x,y)=>{rr(c,x+3,y+12,26,14,3);fs(c,WOOD2);rr(c,x+2,y-8,28,19,3);fs(c,'#2d3340');c.fillStyle='rgba(160,210,255,.35)';c.beginPath();c.moveTo(x+6,y-5);c.lineTo(x+14,y-5);c.lineTo(x+7,y+7);c.lineTo(x+5,y+7);c.fill();c.fillStyle=INK;c.fillRect(x+14,y+11,4,2)},
  bookshelf:(c,f,x,y)=>{rr(c,x+2,y-16,28,42,3);fs(c,WOOD2);const cols=['#e05a47','#4f8fd6','#f0c043','#6fbf6a','#8a6fd1','#f6f0e2'];
    for(let s=0;s<3;s++){const sy=y-12+s*12;c.fillStyle='#6b4426';c.fillRect(x+5,sy,22,10);let bx=x+6;while(bx<x+25){const bw=2+Math.floor(hash(bx,sy+f.x)*3);c.fillStyle=cols[Math.floor(hash(sy,bx+f.y)*6)];c.fillRect(bx,sy+1+(hash(bx,sy)<.2?3:0),bw,9-(hash(bx,sy)<.2?3:0));bx+=bw+.8}}},
  plant:(c,f,x,y)=>{rr(c,x+10,y+12,12,13,3);fs(c,'#c96f45',2);c.beginPath();for(const [a,b,r] of [[-6,6,6],[6,6,6],[0,0,7],[-3,-6,5],[4,-5,5]]){c.moveTo(x+16+a+r,y+6+b);c.arc(x+16+a,y+6+b,r,0,6.3)}c.lineWidth=4;c.strokeStyle=INK;c.stroke();c.fillStyle='#5daa4a';c.fill();c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.arc(x+13,y,2.4,0,6.3);c.fill()},
  lamp:(c,f,x,y,w,h,cx,cy,t)=>{ell(c,cx,y+24,7,3,'#6b4426',1.8);c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(cx,y+24);c.lineTo(cx,y-2);c.stroke();c.beginPath();c.moveTo(cx-8,y+2);c.lineTo(cx-5,y-10);c.lineTo(cx+5,y-10);c.lineTo(cx+8,y+2);c.closePath();fs(c,'#ffe08a',2)},
  counter:(c,f,x,y)=>{const top=f.v?'#d6dde2':'#ece4d4',fr=f.v?'#a9b2ba':'#c6915a';c.fillStyle=fr;c.fillRect(x,y+10,T,16);c.fillStyle=top;c.fillRect(x,y-2,T,13);c.strokeStyle=INK;c.lineWidth=2;c.strokeRect(x,y-2,T,28);c.beginPath();c.moveTo(x,y+11);c.lineTo(x+T,y+11);c.moveTo(x+16,y+11);c.lineTo(x+16,y+26);c.stroke();circ(c,x+12,y+16,1.5,INK,0);circ(c,x+20,y+16,1.5,INK,0);
    if(hash(f.x,f.y)<.35){rr(c,x+6,y,9,8,2);fs(c,pick2(f,['#e05a47','#f0c043','#6fb3e8']),1.5)}},
  stove:(c,f,x,y)=>{rr(c,x+1,y-3,30,29,3);fs(c,'#f3f1ec');for(const [a,b] of [[9,3],[23,3],[9,10],[23,10]]){circ(c,x+a,y+b-1,4,'#3c3f4a',1.5)}c.fillStyle=INK;c.fillRect(x+1,y+12,30,2);rr(c,x+6,y+16,20,8,2);fs(c,'#3a3a44',1.5);c.fillStyle='rgba(255,170,80,.4)';c.fillRect(x+8,y+18,16,4)},
  sink:(c,f,x,y)=>{FURN_ART.counter(c,{v:0,x:-1,y:-1,_c:'#fff'},x,y);rr(c,x+6,y,20,9,4);fs(c,'#cfe6ef',1.8);c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(x+16,y-3);c.lineTo(x+16,y+3);c.stroke()},
  kfridge:(c,f,x,y)=>{rr(c,x+3,y-16,26,42,5);fs(c,'#f4f8fa');c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(x+3,y-2);c.lineTo(x+29,y-2);c.stroke();c.fillStyle='#8a939c';c.fillRect(x+23,y-12,2.5,7);c.fillRect(x+23,y+2,2.5,10);for(const [a,b,k] of [[8,-10,'#e05a47'],[13,-7,'#f0c043'],[9,6,'#6fb3e8']]){c.fillStyle=k;c.fillRect(x+a,y+b,4,4)}},
  table:(c,f,x,y,w)=>{rr(c,x+3,y+3,w-6,24,6);fs(c,f.c||WOOD);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(x+8,y+7,w-24,3);for(let k=0;k<w/T;k++){circ(c,x+16+k*T,y+15,5,'#fff',1.6);c.strokeStyle='rgba(58,42,34,.3)';c.lineWidth=1;c.beginPath();c.arc(x+16+k*T,y+15,3,0,6.3);c.stroke()}
    if(w>T){circ(c,x+w/2,y+15,4,'#e8b23a',1.5);circ(c,x+w/2+3,y+13,2.5,'#e05a47',1.2)}},
  stable:(c,f,x,y)=>{circ(c,x+16,y+15,12,WOOD,2.2);circ(c,x+16,y+15,4,'#fff',1.4)},
  chair:(c,f,x,y)=>{const cx=x+16,cy=y+16;rr(c,cx-8,cy-7,16,15,4);fs(c,'#c9915a',2);c.fillStyle=WOOD2;c.strokeStyle=INK;c.lineWidth=2;
    if(f.v===0){rr(c,cx-9,cy+5,18,6,3)}else if(f.v===2){rr(c,cx-9,cy-10,18,6,3)}else if(f.v===1){rr(c,cx-11,cy-8,6,17,3)}else{rr(c,cx+5,cy-8,6,17,3)}c.fill();c.stroke()},
  bed:(c,f,x,y,w,h)=>{rr(c,x+2,y-6,w-4,12,4);fs(c,WOOD2);rr(c,x+3,y,w-6,h-3,5);fs(c,WOOD,2);rr(c,x+5,y+2,w-10,h-8,4);fs(c,'#fbf7ee',1.8);
    const pc=w>T?2:1;for(let k=0;k<pc;k++){rr(c,x+8+k*(w/2-2),y+4,w/pc-16+ (pc>1?4:0),10,4);fs(c,'#fff',1.8)}
    rr(c,x+5,y+20,w-10,h-26,4);fs(c,f.c||'#6f9fd8',1.8);c.fillStyle=shade(f.c||'#6f9fd8',.25);c.fillRect(x+6,y+21,w-12,5)},
  dbed:(c,f,x,y,w,h)=>FURN_ART.bed(c,f,x,y,w,h),
  nstand:(c,f,x,y)=>{rr(c,x+6,y+6,20,20,3);fs(c,WOOD);c.fillStyle=INK;c.fillRect(x+6,y+15,20,1.5);circ(c,x+16,y+20,1.6,INK,0);circ(c,x+12,y+9,4,'#ffe08a',1.5)},
  wardrobe:(c,f,x,y)=>{rr(c,x+2,y-20,28,46,3);fs(c,WOOD2);c.fillStyle='#b07a48';c.fillRect(x+5,y-16,10,38);c.fillRect(x+17,y-16,10,38);c.strokeStyle=INK;c.lineWidth=1.6;c.strokeRect(x+5,y-16,10,38);c.strokeRect(x+17,y-16,10,38);circ(c,x+13,y+2,1.6,'#f0c043',1);circ(c,x+19,y+2,1.6,'#f0c043',1)},
  dresser:(c,f,x,y)=>{rr(c,x+2,y-6,28,32,3);fs(c,WOOD);c.strokeStyle=INK;c.lineWidth=1.6;for(const k of [3,12,21]){c.strokeRect(x+5,y+k-4,22,7);circ(c,x+16,y+k-.5,1.5,INK,0)}rr(c,x+8,y-12,10,8,2);fs(c,'#cfe6ef',1.5)},
  tub:(c,f,x,y,w)=>{rr(c,x+3,y,w-6,27,11);fs(c,'#fff');rr(c,x+8,y+5,w-16,17,8);fs(c,'#9fd6f0',1.8);c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(x+20,y+10,3,0,6.3);c.arc(x+26,y+14,2,0,6.3);c.fill();rr(c,x+5,y+9,5,6,2);fs(c,STEEL,1.5)},
  toilet:(c,f,x,y)=>{rr(c,x+8,y-2,16,9,3);fs(c,'#fff',2);c.beginPath();c.ellipse(x+16,y+16,9,10,0,0,6.3);fs(c,'#fff',2);c.beginPath();c.ellipse(x+16,y+17,5,6,0,0,6.3);fs(c,'#cfe6ef',1.5)},
  bsink:(c,f,x,y)=>{rr(c,x+8,y-6,16,9,2);fs(c,'#bfe3f0',1.8);c.beginPath();c.ellipse(x+16,y+10,11,8,0,0,6.3);fs(c,'#fff',2);c.beginPath();c.ellipse(x+16,y+11,6,4,0,0,6.3);fs(c,'#cfe6ef',1.4)},
  sdesk:(c,f,x,y)=>{rr(c,x+5,y+5,22,16,3);fs(c,'#e2b06c');c.fillStyle=INK;c.fillRect(x+5,y+16,22,1.5);rr(c,x+9,y+7,9,7,1);fs(c,'#fff',1.2);c.strokeStyle='#e8573f';c.lineWidth=2;c.beginPath();c.moveTo(x+20,y+8);c.lineTo(x+24,y+13);c.stroke()},
  tdesk:(c,f,x,y,w)=>{rr(c,x+3,y+2,w-6,24,4);fs(c,WOOD);c.fillStyle=WOOD2;c.fillRect(x+4,y+16,w-8,9);c.strokeStyle=INK;c.lineWidth=1.6;c.strokeRect(x+4,y+16,w-8,9);circ(c,x+w-14,y+9,4,'#e05a47',1.5);c.fillStyle='#5daa4a';c.fillRect(x+w-14,y+3,2,3);rr(c,x+9,y+5,14,9,1);fs(c,'#4f8fd6',1.5)},
  cubby:(c,f,x,y)=>{rr(c,x+2,y-12,28,38,3);fs(c,'#f0c96a');const cl=['#e05a47','#4f8fd6','#6fbf6a','#8a6fd1','#f08a3a','#e58fb0'];for(let a=0;a<2;a++)for(let b=0;b<3;b++){rr(c,x+5+a*12,y-9+b*11,10,9,1.5);fs(c,cl[(a+b*2+Math.floor(f.x/T))%6],1.4)}},
  longtable:(c,f,x,y,w)=>{rr(c,x+3,y+5,w-6,20,6);fs(c,'#dcd6c8');for(let k=0;k<3;k++){rr(c,x+9+k*T,y+9,16,11,2);fs(c,'#8fb8d8',1.4);circ(c,x+14+k*T,y+14,2.5,'#f0c043',1)}},
  bench:(c,f,x,y,w)=>{rr(c,x+5,y+11,w-10,10,4);fs(c,'#8a6a44',2)},
  odesk:(c,f,x,y,w)=>{rr(c,x+2,y+2,w-4,24,4);fs(c,'#8b6a4a');c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x+6,y+5,w-12,3);
    rr(c,x+10,y-8,20,14,2);fs(c,'#2d3340',2);c.fillStyle='#8fd0ee';c.fillRect(x+13,y-5,14,8);c.fillStyle=INK;c.fillRect(x+18,y+6,4,3);rr(c,x+11,y+12,18,5,1.5);fs(c,'#e8e8e8',1.2);
    rr(c,x+38,y+7,12,9,1);fs(c,'#fff',1.2);c.save();c.translate(x+42,y+9);c.rotate(.25);rr(c,0,0,11,9,1);fs(c,'#fff6e6',1.2);c.restore();circ(c,x+w-8,y+18,3,'#e05a47',1.4)},
  filing:(c,f,x,y)=>{rr(c,x+5,y-14,22,40,3);fs(c,'#9aa3ad');for(const k of [-10,2,14]){c.strokeStyle=INK;c.lineWidth=1.5;c.strokeRect(x+8,y+k,16,10);rr(c,x+12,y+k+3,8,3,1.5);fs(c,'#dfe4e8',1)}},
  cooler:(c,f,x,y)=>{rr(c,x+8,y+2,16,24,3);fs(c,'#e8e8e8');c.fillStyle=INK;c.fillRect(x+12,y+10,3,3);rr(c,x+9,y-14,14,17,6);c.save();c.globalAlpha=.85;fs(c,'#8fd0f0',2);c.restore();c.fillStyle='rgba(255,255,255,.6)';c.fillRect(x+12,y-10,3,9)},
  copier:(c,f,x,y)=>{rr(c,x+2,y-4,28,30,3);fs(c,'#d8dde2');rr(c,x+2,y-8,28,9,3);fs(c,'#b9c1c8');c.fillStyle='#6fbf6a';c.fillRect(x+22,y+4,4,3);c.fillStyle=INK;c.fillRect(x+6,y+14,20,2);rr(c,x+8,y+18,16,4,1);fs(c,'#fff',1)},
  hbed:(c,f,x,y,w,h)=>{c.strokeStyle=INK;c.lineWidth=2;rr(c,x+3,y-4,w-6,8,3);fs(c,'#cfd6dc');rr(c,x+4,y+2,w-8,h-6,4);fs(c,'#e9eef1');rr(c,x+7,y+4,w-14,9,3);fs(c,'#fff',1.6);rr(c,x+6,y+18,w-12,h-26,3);fs(c,'#9fc8e8',1.6);c.fillStyle='#cfd6dc';c.fillRect(x+2,y+20,3,h-28);c.fillRect(x+w-5,y+20,3,h-28)},
  iv:(c,f,x,y)=>{c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(x+16,y+24);c.lineTo(x+16,y-14);c.moveTo(x+10,y+24);c.lineTo(x+22,y+24);c.stroke();rr(c,x+11,y-14,10,13,4);fs(c,'#d6efff',1.8);c.strokeStyle='#9fc8e8';c.lineWidth=1.2;c.beginPath();c.moveTo(x+16,y-1);c.quadraticCurveTo(x+6,y+10,x+4,y+20);c.stroke()},
  curtain:(c,f,x,y)=>{c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(x+2,y-16);c.lineTo(x+30,y-16);c.stroke();c.beginPath();c.moveTo(x+4,y-14);for(let k=0;k<=6;k++)c.lineTo(x+4+k*4,y+22+(k%2?3:0));c.lineTo(x+28,y-14);c.closePath();fs(c,'#a7d8d0',2);c.strokeStyle='rgba(58,42,34,.35)';c.lineWidth=1;c.beginPath();for(const k of [10,16,22]){c.moveTo(x+k,y-12);c.lineTo(x+k,y+20)}c.stroke()},
  rack:(c,f,x,y)=>{rr(c,x+1,y-10,30,36,3);fs(c,'#c8ccd2',2);const cl=['#e05a47','#4f8fd6','#f0c043','#6fbf6a','#f08a3a','#e58fb0','#fff6e6'];
    for(let s=0;s<3;s++){const sy=y-7+s*11;c.fillStyle='#8f97a0';c.fillRect(x+3,sy+9,26,2);for(let k=0;k<4;k++){const q=hash(f.x+k,sy);if(q<.15)continue;c.fillStyle=cl[Math.floor(q*7)];c.fillRect(x+4+k*6.5,sy+1+(q<.5?2:0),5,8-(q<.5?2:0))}}},
  fridgecase:(c,f,x,y)=>{rr(c,x+2,y-18,28,44,3);fs(c,'#dfe7ee');rr(c,x+5,y-14,22,34,2);fs(c,'#bfe6f5',1.6);const cl=['#e05a47','#6fbf6a','#f0c043','#4f8fd6'];for(let s=0;s<3;s++)for(let k=0;k<4;k++){c.fillStyle=cl[(k+s)%4];c.fillRect(x+7+k*5,y-11+s*11,3,8)}c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x+7,y-13,2,30)},
  checkout:(c,f,x,y,w)=>{rr(c,x+2,y+3,w-4,23,4);fs(c,'#e2dccd');c.fillStyle='#3c3f4a';c.fillRect(x+6,y+8,w-30,9);rr(c,x+w-22,y-4,16,14,2);fs(c,'#4a4f5c',2);c.fillStyle='#9ff0a0';c.fillRect(x+w-19,y-1,10,4)},
  cstack:(c,f,x,y)=>{const crate=(a,b,s,col)=>{rr(c,a,b,s,s*.85,2);fs(c,col,2);c.strokeStyle='rgba(58,42,34,.55)';c.lineWidth=1.4;c.beginPath();c.moveTo(a+2,b+s*.3);c.lineTo(a+s-2,b+s*.3);c.moveTo(a+2,b+s*.58);c.lineTo(a+s-2,b+s*.58);c.stroke()};
    crate(x+3,y+3,26,'#d9a86a');if(f.v<3)crate(x+7,y-14,19,f.v===1?'#c9a06a':'#e2b67a');if(f.v===0)crate(x+10,y-27,14,'#d9a86a')},
  palletf:(c,f,x,y)=>{for(const b of [6,13,20]){rr(c,x+3,y+b,26,5,1.5);fs(c,'#c49a66',1.6)}rr(c,x+7,y-2,18,16,2);fs(c,'#c9a06a',1.8);c.fillStyle='#e8d6a8';c.fillRect(x+14,y-2,4,16)},
  drum:(c,f,x,y)=>{const col=['#4f8fd6','#d9593f','#e8b23a','#5a9a5a'][f.v%4];rr(c,x+7,y-6,18,30,6);fs(c,col);c.strokeStyle=INK;c.lineWidth=1.6;c.beginPath();c.moveTo(x+7,y+3);c.lineTo(x+25,y+3);c.moveTo(x+7,y+14);c.lineTo(x+25,y+14);c.stroke();ell(c,x+16,y-4,8,3,shade(col,.25),1.4)},
  srack:(c,f,x,y)=>{c.strokeStyle='#3f5f86';c.lineWidth=3;c.strokeRect(x+3,y-14,26,40);c.fillStyle='#e8b23a';c.fillRect(x+3,y-2,26,3);c.fillRect(x+3,y+12,26,3);rr(c,x+6,y-12,10,10,1);fs(c,'#c9a06a',1.4);rr(c,x+17,y+3,9,9,1);fs(c,'#c9a06a',1.4);rr(c,x+6,y+16,18,8,1);fs(c,'#5a9a5a',1.4)},
  wrack:(c,f,x,y)=>{rr(c,x+2,y-16,28,42,3);fs(c,'#6b4a2e');c.strokeStyle='#2b2b33';c.lineWidth=3.2;c.lineCap='round';c.beginPath();if(f.v){c.moveTo(x+9,y-10);c.lineTo(x+9,y+18);c.moveTo(x+16,y-10);c.lineTo(x+16,y+18);c.moveTo(x+23,y-10);c.lineTo(x+23,y+18)}else{c.moveTo(x+10,y-10);c.lineTo(x+10,y+20);c.moveTo(x+22,y-10);c.lineTo(x+22,y+20)}c.stroke();c.fillStyle='#8a5a2e';if(!f.v){c.fillRect(x+8,y+12,4,8);c.fillRect(x+20,y+12,4,8)}},
  ammo:(c,f,x,y)=>{rr(c,x+5,y+7,22,17,3);fs(c,'#5a7a4a');c.fillStyle='#f0c043';c.fillRect(x+9,y+13,14,3);rr(c,x+12,y+4,8,5,2);fs(c,'#3c3f4a',1.5)},
  bunk:(c,f,x,y,w,h)=>{c.strokeStyle=INK;c.lineWidth=2;rr(c,x+3,y+2,w-6,h-6,3);fs(c,'#8f97a0');rr(c,x+5,y+6,w-10,h-12,3);fs(c,'#f2f2ee',1.6);rr(c,x+5,y+26,w-10,h-34,3);fs(c,f.c,1.6);
    rr(c,x+2,y-16,w-4,h-12,3);fs(c,'#a9b2ba');rr(c,x+5,y-13,w-10,10,3);fs(c,'#fff',1.6);rr(c,x+5,y+2,w-10,h-34,3);fs(c,shade(f.c,.2),1.6)},
  pew:(c,f,x,y,w)=>{rr(c,x+3,y+4,w-6,14,4);fs(c,WOOD);rr(c,x+2,y+16,w-4,9,3);fs(c,WOOD2)},
  altar:(c,f,x,y,w)=>{rr(c,x+3,y+2,w-6,24,3);fs(c,'#f4ecd8');c.fillStyle='#b8473a';c.fillRect(x+w/2-6,y+3,12,22);c.strokeStyle=INK;c.lineWidth=1.5;c.strokeRect(x+w/2-6,y+3,12,22);rr(c,x+10,y+6,10,8,1);fs(c,'#6b4426',1.4)},
  candle:(c,f,x,y,w,h,cx,cy,t)=>{c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(cx,y+24);c.lineTo(cx,y-2);c.moveTo(cx-6,y+24);c.lineTo(cx+6,y+24);c.stroke();rr(c,cx-3,y-10,6,9,1.5);fs(c,'#fff6e6',1.5);const p=Math.sin((t||0)*9+x)*1.2;c.fillStyle='#ffcf4a';c.beginPath();c.ellipse(cx,y-14+p*.3,2.5,4+p*.4,0,0,6.3);c.fill()},
  board:(c,f,x,y,w)=>{rr(c,x+4,y+12,w-8,T-17,2);fs(c,'#2f5a46',2.4);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.5;c.beginPath();c.moveTo(x+12,y+18);c.lineTo(x+36,y+18);c.moveTo(x+12,y+23);c.lineTo(x+28,y+23);c.moveTo(x+50,y+17);c.quadraticCurveTo(x+58,y+26,x+70,y+18);c.stroke();c.fillStyle='#fff';c.fillRect(x+w-20,y+T-8,6,2)},
  frame:(c,f,x,y)=>{rr(c,x+8,y+13,16,12,1);fs(c,'#fff6e6',2);c.fillStyle=f.c;c.fillRect(x+10,y+15,12,8);c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.moveTo(x+10,y+23);c.lineTo(x+15,y+17);c.lineTo(x+19,y+23);c.fill()},
  clock:(c,f,x,y)=>{circ(c,x+16,y+19,6,'#fff',2);c.strokeStyle=INK;c.lineWidth=1.4;c.beginPath();c.moveTo(x+16,y+19);c.lineTo(x+16,y+15);c.moveTo(x+16,y+19);c.lineTo(x+19,y+20);c.stroke()},
};

/* searchable containers: richer art (o = already searched and emptied) */
Object.assign(CONT_DRAW,{
  fridge:(c,o)=>{rr(c,-12,-28,24,36,5);fs(c,o?'#d7dee3':'#f4f8fa');c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(-12,-14);c.lineTo(12,-14);c.stroke();
    c.fillStyle='#8a939c';c.fillRect(7,-24,2.5,7);c.fillRect(7,-10,2.5,11);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(-9,-25,3,9);
    if(!o)for(const [a,b,k] of [[-7,-11,'#e05a47'],[-2,-7,'#f0c043'],[-8,-3,'#6fbf6a']]){c.fillStyle=k;c.fillRect(a,b,4,4)}else{rr(c,-10,-12,18,18,2);fs(c,'#cfd8de',1.5)}},
  medcab:(c,o)=>{rr(c,-13,-22,26,28,4);fs(c,o?'#e5e5e5':'#fff');c.strokeStyle=INK;c.lineWidth=1.6;c.beginPath();c.moveTo(0,-22);c.lineTo(0,6);c.stroke();
    c.fillStyle='#e8573f';c.fillRect(-9,-14,5,13);c.fillRect(-13+2.5,-10,10,5);c.fillRect(4,-14,5,13);c.fillRect(1.5,-10,10,5);
    rr(c,-14,6,28,5,2);fs(c,'#cfd6dc',1.6);if(!o){circ(c,-7,4,2.6,'#f3a43a',1.2);circ(c,6,4,2.6,'#6fb3e8',1.2)}},
  cabinet:(c,o)=>{rr(c,-14,-22,28,30,4);fs(c,o?'#a8794b':'#c9915a');rr(c,-14,-22,28,6,3);fs(c,o?'#b98a58':'#dba870',2);
    c.fillStyle=o?'#94673c':'#b07a48';c.fillRect(-11,-13,10,18);c.fillRect(1,-13,10,18);c.strokeStyle=INK;c.lineWidth=1.6;c.strokeRect(-11,-13,10,18);c.strokeRect(1,-13,10,18);
    circ(c,-3,-4,1.7,'#f0c043',1);circ(c,3,-4,1.7,'#f0c043',1);if(o){c.save();c.translate(-11,-13);c.rotate(-.5);c.fillStyle='#d9a86a';c.fillRect(-9,0,9,18);c.restore()}},
  desk:(c,o)=>{rr(c,-17,-12,34,14,4);fs(c,o?'#a9784a':'#d29a5e');rr(c,-17,0,34,9,2);fs(c,o?'#94673c':'#b07a48',2);c.fillStyle=INK;c.fillRect(-12,3,7,2);c.fillRect(5,3,7,2);
    rr(c,-12,-15,13,8,1);fs(c,'#f6f0e2',1.5);c.save();c.translate(-4,-14);c.rotate(.3);rr(c,0,0,11,8,1);fs(c,'#fff',1.3);c.restore();if(!o){circ(c,10,-8,4,'#ffe08a',1.5);c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(10,-4);c.lineTo(10,-1);c.stroke()}
    else{rr(c,-9,6,12,6,1.5);fs(c,'#c9a06a',1.5)}},
  locker:(c,o)=>{const col=o?'#6e86a0':'#86a3c4';for(const a of [-14,0]){rr(c,a,-32,14,40,3);fs(c,col,2.2);c.strokeStyle=INK;c.lineWidth=1.4;c.beginPath();for(const y of [-27,-24,-21]){c.moveTo(a+3,y);c.lineTo(a+11,y)}c.stroke();c.fillStyle=INK;c.fillRect(a+10,-12,2,6)}
    if(!o){rr(c,-2,-10,5,6,1.5);fs(c,'#ffcf4a',1.3)}else{c.save();c.translate(0,-32);c.fillStyle='#4a5f78';c.fillRect(1,1,12,38);c.restore()}},
  guncase:(c,o)=>{rr(c,-15,-32,30,40,4);fs(c,o?'#3f5a3a':'#55704a');rr(c,-11,-28,22,28,2);fs(c,o?'#6f8a8a':'#9fc8d8',1.8);
    if(!o){c.strokeStyle='#2b2b33';c.lineWidth=3;c.beginPath();c.moveTo(-5,-25);c.lineTo(-5,-3);c.moveTo(4,-25);c.lineTo(4,-3);c.stroke();c.fillStyle='#8a5a2e';c.fillRect(-7,-9,4,7);c.fillRect(2,-9,4,7)}
    c.fillStyle='rgba(255,255,255,.4)';c.fillRect(-9,-26,3,20);rr(c,-3,1,6,5,1.5);fs(c,'#ffcf4a',1.3)},
  crate:(c,o)=>{rr(c,-14,-18,28,26,3);fs(c,o?'#b08655':'#d9a86a');c.strokeStyle='rgba(58,42,34,.55)';c.lineWidth=1.5;c.beginPath();for(const y of [-11,-4,3]){c.moveTo(-12,y);c.lineTo(12,y)}c.stroke();
    c.fillStyle=INK;for(const [a,b] of [[-14,-18],[10,-18],[-14,4],[10,4]])c.fillRect(a,b,4,4);if(o){rr(c,-16,-24,22,6,2);c.save();c.rotate(-.2);fs(c,'#c9a06a',1.6);c.restore()}else{c.fillStyle='rgba(58,42,34,.6)';c.font='700 7px sans-serif';c.textAlign='center';c.fillText('SUPPLY',0,-6)}},
  pallet:(c,o)=>{for(const y of [0,6]){rr(c,-17,y,34,5,1.5);fs(c,o?'#ad8458':'#c49a66',1.6)}if(!o){rr(c,-14,-16,14,16,2);fs(c,'#c9a06a',1.8);rr(c,1,-12,13,12,2);fs(c,'#d9b07a',1.8);rr(c,-9,-26,13,11,2);fs(c,'#e2b67a',1.8);c.fillStyle='#e8d6a8';c.fillRect(-8,-16,3,16);c.fillRect(6,-12,3,12)}},
  toolbox:(c,o)=>{rr(c,-14,-10,28,16,3);fs(c,o?'#a83c30':'#e2513f');rr(c,-14,-10,28,5,2);fs(c,o?'#922f26':'#c0412c',1.8);c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(-6,-10);c.lineTo(-6,-15);c.lineTo(6,-15);c.lineTo(6,-10);c.stroke();
    rr(c,-10,-3,4,4,1);fs(c,'#cfd6dc',1.2);rr(c,6,-3,4,4,1);fs(c,'#cfd6dc',1.2);if(o){c.strokeStyle='#9aa3ad';c.lineWidth=3;c.beginPath();c.moveTo(-3,-10);c.lineTo(5,-19);c.stroke()}},
  shelf:(c,o)=>{rr(c,-15,-28,30,34,3);fs(c,'#b98a58');const cl=['#ef6f6c','#6fb3e8','#f2c443','#7cc35a','#e58fb0','#fff6e6'];for(let s=0;s<3;s++){const y=-25+s*10;c.fillStyle=INK;c.fillRect(-15,y+9,30,1.8);if(o&&s<2)continue;for(let k=0;k<4;k++){c.fillStyle=cl[(k+s*2)%6];c.fillRect(-12+k*6.5,y+1+(k%2?2:0),5,8-(k%2?2:0))}}},
});
