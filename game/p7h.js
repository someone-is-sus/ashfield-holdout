/* ================= HD look for the 3D view =================
   Photo textures (Poly Haven, CC0) on the ground and on everything built from boxes, light from a painted sky,
   the scene drawn in HDR and finished in our own passes: soft shadowing in corners (AO), glow around bright lights,
   tone mapping and colour grading, vignette, film grain and edge smoothing. Night is lit in 3D: a flashlight,
   a small light around the survivor, street lamps and fires.
   Pause > Look: HD / Classic switches it off; the light graphics setting keeps HD but drops the costly passes. */
const HDM=(function(){
  const on=()=>PREFS.look!=='classic'&&typeof THREE!=='undefined'&&!(typeof G3!=='undefined'&&G3&&G3.rd&&!G3.rd.capabilities.isWebGL2);
  let TX=null,TM=null;
  const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  // a tile of an atlas, repeated; gradients come from the unwrapped coordinates so mip levels stay right
  const ATL=`vec4 atl(sampler2D t,vec2 uv,float slot,vec2 g){vec2 cell=vec2(mod(slot,g.x),g.y-1.-floor(slot/g.x));vec2 f=fract(uv);
    vec2 a=(cell+.008+f*.984)/g;return textureGrad(t,a,dFdx(uv)*.984/g,dFdy(uv)*.984/g);}
  vec3 atlAvg(sampler2D t,float slot,vec2 g,float lod){vec2 cell=vec2(mod(slot,g.x),g.y-1.-floor(slot/g.x));return max(textureLod(t,(cell+.5)/g,lod).rgb,vec3(.02));}
  vec3 lin(vec3 c){return pow(c,vec3(2.2));}`;
  function tex(){if(TX)return TX;const L=new THREE.TextureLoader(),ld=f=>{const t=L.load('hd/'+f,()=>{TX.n++;if(TX.n===4)U.rdy.value=1},undefined,()=>{console.warn('hd texture missing',f)});t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.keepTex=true;return t};
    TX={n:0,gc:ld('ground_c.jpg'),gn:ld('ground_n.jpg'),wc:ld('world_c.jpg'),wn:ld('world_n.jpg')};return TX}
  /* ---- everything built from boxes: colour from the game, surface from a photo chosen by kind ---- */
  // kinds: 0 plaster, 1 brick, 2 wood siding, 3 roof tiles, 4 bark, 5 leaves, 6 rusty metal, 7 concrete, 8 glowing, 9 glass, 10 rubber, 11 car paint
  function worldMat(o){const t=tex(),m=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:1,metalness:0},o||{}));
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{tWC:{value:t.wc},tWN:{value:t.wn},uGlow:U.glow,uRdy:U.rdy});
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float mid;varying float vMid;varying vec3 vWP,vWN;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvMid=mid;vWP=(modelMatrix*vec4(position,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vMid;varying vec3 vWP,vWN;uniform sampler2D tWC,tWN;uniform float uGlow,uRdy;vec3 hdN;float hdR,hdM,hdE;\n'+ATL)
        .replace('#include <color_fragment>',`#include <color_fragment>
          {float k=floor(vMid+.5);vec3 an=abs(vWN);vec2 uv;vec3 Tw,Bw;
           float fT=step(max(an.x,an.z),an.y),fX=(1.-fT)*step(an.z,an.x),fZ=1.-fT-fX;float sx=vWN.x<0.?-1.:1.,sz=vWN.z<0.?-1.:1.;uv=vWP.xz*fT+vec2(vWP.z*sx,vWP.y)*fX+vec2(-vWP.x*sz,vWP.y)*fZ;Tw=vec3(1,0,0)*fT+vec3(0,0,sx)*fX+vec3(-sz,0,0)*fZ;Bw=vec3(0,0,1)*fT+vec3(0,1,0)*(fX+fZ);
           vec3 base=diffuseColor.rgb;hdN=vWN;hdR=.85;hdM=0.;hdE=0.;
           float ks=min(k,7.);float sc=ks<.5?90.:ks<1.5?64.:ks<2.5?80.:ks<3.5?72.:ks<4.5?36.:ks<5.5?44.:ks<6.5?60.:110.;
           vec3 ph=lin(atl(tWC,uv/sc,ks,vec2(4,2)).rgb),av=max(lin(atlAvg(tWC,ks,vec2(4,2),9.)),vec3(.01));vec4 nm=atl(tWN,uv/sc,ks,vec2(4,2));
           if(k<7.5&&uRdy>.5){
             float w=k<.5?.12:k<1.5?.7:k<2.5?.45:k<3.5?.5:k<4.5?.75:k<5.5?.35:k<6.5?.3:.5;
             vec3 tint=base*ph/max(av,vec3(.02));diffuseColor.rgb=mix(tint,ph*mix(vec3(1.),base/max(dot(base,vec3(.333)),.05),.35),w);
             vec2 nxy=(nm.xy*2.-1.)*(k>4.5&&k<5.5?1.4:1.);hdN=normalize(Tw*nxy.x+Bw*nxy.y+vWN*max(.2,sqrt(max(0.,1.-dot(nxy,nxy)))));diffuseColor.rgb*=k>6.5?.62:k<.5?.85:1.;hdR=nm.b;hdM=k>5.5&&k<6.5?.25:0.;}
           else if(k<7.5){}else if(k<8.5){hdE=uGlow;hdR=.5;}
           else if(k<9.5){diffuseColor.rgb=base*.12;hdR=.06;}
           else if(k<10.5){diffuseColor.rgb=base*.6;hdR=.9;}
           else{hdR=.38;hdM=.35;}}`)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=hdR;')
        .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=hdM;')
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(hdN,0.)).xyz);')
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*hdE;')};
    m.customProgramCacheKey=()=>'hdw';return m}
  /* ---- the ground: the painted 2D ground gives colour and detail, a photo per tile type gives the surface ---- */
  function groundMat(paint,M){const t=tex(),W=M.w,H=M.h,RG=REGIONS[RUN.region];paint.encoding=THREE.sRGBEncoding;
    const d=new Uint8Array(W*H*4);for(let i=0;i<W*H;i++){const v=M.t[i];d[i*4]=v===3&&M.b[i]>=0?2:v;}
    const tm=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);tm.minFilter=tm.magFilter=THREE.NearestFilter;tm.needsUpdate=true;TM=tm;
    const grassA=RG.trees==='autumn'?'#b5c66a':RG.trees==='pine'?'#7fb768':'#94d066',L=h=>{const c=col3(h);return new THREE.Vector3(c[0],c[1],c[2])};
    const base=[L(grassA),L('#6f6a7c'),L('#e6c999'),L('#9a948a'),L('#9a948a'),L('#5fb0e6'),L('#cfa874'),L('#d9d2c4'),L('#837f90')];
    const m=new THREE.MeshStandardMaterial({map:paint,roughness:1,metalness:0});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{tGC:{value:t.gc},tGN:{value:t.gn},tTile:{value:tm},uMap:{value:new THREE.Vector2(W,H)},uBase:{value:base},uPine:{value:RG.trees==='pine'?1:0},uWet:U.wet,uRdy:U.rdy});
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform sampler2D tGC,tGN,tTile;uniform vec2 uMap;uniform vec3 uBase[9];uniform float uPine,uWet,uRdy;vec3 hdN;float hdR,hdW;\n'+NOISE+ATL)
        .replace('#include <map_fragment>',`#include <map_fragment>
          {vec2 tp=vWP.xz/32.;float id=floor(texture2D(tTile,(floor(tp)+.5)/uMap).r*255.+.5);
           float slot=id<.5?(uPine>.5?5.:0.):id<1.5||id>7.5?1.:id<2.5?4.:id<4.5?3.:id<5.5?-1.:id<6.5?2.:3.;
           float sc=slot<.5?120.:slot<1.5?140.:slot<2.5?110.:slot<3.5?96.:slot<4.5?100.:120.;
           vec3 b=id<.5?uBase[0]:id<1.5?uBase[1]:id<2.5?uBase[2]:id<3.5?uBase[3]:id<4.5?uBase[4]:id<5.5?uBase[5]:id<6.5?uBase[6]:id<7.5?uBase[7]:uBase[8];
           hdN=vec3(0,1,0);hdR=.9;
           float nA=vn(vec3(vWP.xz*.011,1.7))*.75+vn(vec3(vWP.xz*.044,5.1))*.25;hdW=smoothstep(.6,.65,nA)*uWet*(id>.5&&id<1.5||id>5.5?1.:.35);
           vec2 uv=vWP.xz/sc;float ss=max(slot,0.);vec3 ph=lin(atl(tGC,uv,ss,vec2(4,2)).rgb),av=max(lin(atlAvg(tGC,ss,vec2(4,2),9.)),vec3(.01));vec4 nm=atl(tGN,uv,ss,vec2(4,2));
           if(slot>-.5&&uRdy>.5){
             vec3 tint=clamp(diffuseColor.rgb/max(b,vec3(.01)),.2,4.);vec3 hue=clamp((b/max(dot(b,vec3(.333)),.01))/(av/max(dot(av,vec3(.333)),.01)),.2,4.);
             diffuseColor.rgb=ph*tint*mix(vec3(1.),hue,id<.5?.55:.3);
             vec2 nxy=nm.xy*2.-1.;hdN=normalize(vec3(nxy.x,max(.25,sqrt(max(0.,1.-dot(nxy,nxy)))),-nxy.y));hdR=nm.b;}
           else if(slot<-.5){hdR=.05;diffuseColor.rgb*=.5;}
           diffuseColor.rgb*=mix(1.,.55,uWet*.7);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.35,hdW);
           hdR=mix(hdR,hdR*.5,uWet);hdR=mix(hdR,.04,hdW);hdN=normalize(mix(hdN,vec3(0,1,0),hdW));}`)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=hdR;')
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(hdN,0.)).xyz);')};
    m.customProgramCacheKey=()=>'hdg';return m}
  /* ---- light ---- */
  const U={glow:{value:0},wet:{value:0},rdy:{value:0}};
  const LT={// sun colour and strength, where it shines from, sky/ground fill, sky light (reflections) strength, exposure
    morning:{sun:0xffd2a8,s:2.5,dir:[-700,420,160],sky:0xcfd8e4,gnd:0x5a4c3c,h:.32,env:.55,ex:1.0,top:0x8fa6c4,hor:0xe8c8a8},
    midday:{sun:0xfff2e0,s:2.9,dir:[-420,700,200],sky:0xd8e2ee,gnd:0x5c5446,h:.34,env:.6,ex:.95,top:0x7c9cc8,hor:0xd8dce0},
    dusk:{sun:0xffa060,s:2.6,dir:[760,330,140],sky:0x9a8aa8,gnd:0x4a3a40,h:.26,env:.45,ex:1.05,top:0x4a5a8a,hor:0xf0a070},
    night:{sun:0x8ea4ff,s:.22,dir:[-300,700,160],sky:0x4a5a8a,gnd:0x101018,h:.07,env:.12,ex:1.45,top:0x0a1020,hor:0x1a2030}};
  // sky light: a painted panorama (gradient sky, bright sun patch, dark ground) turned into blurred reflections
  function skyEnv(S,L){try{const W=256,H=128,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),hx=h=>'#'+h.toString(16).padStart(6,'0');
      const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,hx(L.top));gr.addColorStop(.5,hx(L.hor));gr.addColorStop(.52,hx(L.gnd));gr.addColorStop(1,hx(L.gnd));g.fillStyle=gr;g.fillRect(0,0,W,H);
      const d=L.dir,az=Math.atan2(d[2],d[0]),el=Math.atan2(d[1],Math.hypot(d[0],d[2])),sx=((az/(2*Math.PI))+.5)*W,sy=(.5-el/Math.PI)*H,sg=g.createRadialGradient(sx,sy,0,sx,sy,26);
      sg.addColorStop(0,'rgba(255,250,235,.95)');sg.addColorStop(1,'rgba(255,240,220,0)');g.fillStyle=sg;g.fillRect(0,0,W,H);
      const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.mapping=THREE.EquirectangularReflectionMapping;
      const pm=new THREE.PMREMGenerator(S.rd);const rt=pm.fromEquirectangular(t);pm.dispose();t.dispose();return rt.texture}catch(e){console.warn(e);return null}}
  function build(S,_,full){HDP.reset();const sc=S.scene,key=RUN.night?'night':RUN.tod,L=LT[key]||LT.midday,cl=h=>new THREE.Color(h).convertSRGBToLinear();
    S.hd={L,full,ex:L.ex};
    sc.background=cl(L.hor).multiplyScalar(.6);
    sc.remove(S.hemi);sc.add(S.hemi=new THREE.HemisphereLight(cl(L.sky),cl(L.gnd),L.h));
    S.sun.color=cl(L.sun);S.sun.intensity=L.s;S.sunDir=L.dir;if(S.sun.castShadow){S.sun.shadow.bias=-.0005;S.sun.shadow.normalBias=.8;S.sun.shadow.camera.far=2600}
    if(S.envT)S.envT.dispose();S.envT=skyEnv(S,L);sc.environment=S.envT;
    const dark=RUN.night||RUN.tod==='dusk';U.glow.value=RUN.night?1.1:RUN.tod==='dusk'?.6:0;U.wet.value=RUN.rain?1:RUN.night?.35:0;
    sc.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial)m.envMapIntensity=L.env});
    // night lights: a flashlight and a glow round the survivor, and a fixed pool for lamps and fires (a fixed count keeps shaders from rebuilding)
    S.hdL=[];if(dark){const fl=S.fl=new THREE.SpotLight(0xfff0d8,0,640,.42,.5,1.1);fl.castShadow=full;fl.shadow.mapSize.set(1024,1024);fl.shadow.bias=-.0006;fl.shadow.camera.near=20;sc.add(fl);sc.add(fl.target);
      const pl=S.pl=new THREE.PointLight(0xffe2b8,0,260,1.4);sc.add(pl);
      for(let i=0;i<(full?6:3);i++){const l=new THREE.PointLight(0xffb060,0,300,1.5);sc.add(l);S.hdL.push(l)}}
    else S.fl=S.pl=null;
    // the dead and loot glow a little less flat: a touch of sky light on their plain materials
    S.bl.material.opacity=.22;
    resize(S)}
  /* ---- passes ---- */
  let RT,RTA,RTB1,RTB2,RTL,FL=false;const FS=new THREE.OrthographicCamera(-1,1,1,-1,0,1),FQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),FSS=new THREE.Scene();FSS.add(FQ);FQ.frustumCulled=false;
  const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const AO=new THREE.ShaderMaterial({uniforms:{tD:{value:null},Pi:{value:new THREE.Matrix4()},P:{value:new THREE.Matrix4()},rad:{value:30}},vertexShader:VS,
    fragmentShader:`uniform sampler2D tD;uniform mat4 Pi,P;uniform float rad;varying vec2 vUv;
    vec3 vp(vec2 uv){float d=textureLod(tD,uv,0.).x;vec4 v=Pi*vec4(uv*2.-1.,d*2.-1.,1.);return v.xyz/v.w;}
    void main(){float d0=texture2D(tD,vUv).x;if(d0>=1.){gl_FragColor=vec4(1.);return;}vec3 p=vp(vUv);vec3 n=normalize(cross(dFdx(p),dFdy(p)));
      float rn=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);float ao=0.;
      for(int i=0;i<12;i++){float fi=(float(i)+rn)/12.;float a=fi*29.+rn*6.283;float zc=1.-fi;float rr=sqrt(1.-zc*zc);vec3 d=vec3(cos(a)*rr,sin(a)*rr,zc);
        vec3 up=abs(n.y)<.99?vec3(0,1,0):vec3(1,0,0);vec3 tx=normalize(cross(up,n)),ty=cross(n,tx);d=tx*d.x+ty*d.y+n*d.z;
        float s=rad*mix(.12,1.,fi*fi);vec3 q=p+d*s;vec4 c=P*vec4(q,1.);vec2 su=c.xy/c.w*.5+.5;float sd=vp(su).z;
        ao+=(sd>=q.z+1.2?1.:0.)*smoothstep(0.,1.,rad/abs(p.z-sd));}
      gl_FragColor=vec4(vec3(1.-ao/12.),1.);}`});
  const BRIGHT=new THREE.ShaderMaterial({uniforms:{tC:{value:null},thr:{value:1}},vertexShader:VS,fragmentShader:`uniform sampler2D tC;uniform float thr;varying vec2 vUv;void main(){vec3 c=texture2D(tC,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*max(l-thr,0.)/max(l,1e-3),1.);}`});
  const BLUR=new THREE.ShaderMaterial({uniforms:{tC:{value:null},dir:{value:new THREE.Vector2()}},vertexShader:VS,fragmentShader:`uniform sampler2D tC;uniform vec2 dir;varying vec2 vUv;void main(){vec3 c=texture2D(tC,vUv).rgb*.227;
    c+=(texture2D(tC,vUv+dir*1.384).rgb+texture2D(tC,vUv-dir*1.384).rgb)*.316;c+=(texture2D(tC,vUv+dir*3.231).rgb+texture2D(tC,vUv-dir*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}`});
  const COMP=new THREE.ShaderMaterial({uniforms:{tC:{value:null},tA:{value:null},tD:{value:null},tB:{value:null},px:{value:new THREE.Vector2()},ex:{value:1},night:{value:0},ao:{value:1},bl:{value:1},hdr:{value:1}},vertexShader:VS,
    fragmentShader:`uniform sampler2D tC,tA,tD,tB;uniform vec2 px;uniform float ex,night,ao,bl,hdr;varying vec2 vUv;
    vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.432951)+.238081;return a/b;}
    vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.076,.0284),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));return clamp(O*fit(I*(c/.6)),0.,1.);}
    void main(){vec2 uv=vUv,d=uv-.5;float r2=dot(d,d);vec3 c=texture2D(tC,uv).rgb;
      if(ao>.5){float z0=texture2D(tD,uv).x,a=0.,wt=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y))*px*2.;float w=1./(1.+abs(textureLod(tD,uv+o,0.).x-z0)*3000.);a+=textureLod(tA,uv+o,0.).r*w;wt+=w;}c*=mix(1.,a/wt,.8);}
      if(bl>.5)c+=texture2D(tB,uv).rgb*(night>.5?.9:.5);
      if(hdr>.5){c*=ex;c=aces(c);c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308)));}
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,night>.5?.86:.92);
      c+=mix(vec3(-.018,.004,.026),vec3(.026,.008,-.02),smoothstep(.1,.7,l))*(night>.5?1.2:1.);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.25);
      c*=1.-smoothstep(.2,.65,r2*1.1)*(night>.5?.55:.38);
      gl_FragColor=vec4(c,dot(c,vec3(.299,.587,.114)));}`});
  const FXAA=new THREE.ShaderMaterial({uniforms:{tC:{value:null},px:{value:new THREE.Vector2()},t:{value:0},gr:{value:.03}},vertexShader:VS,
    fragmentShader:`uniform sampler2D tC;uniform vec2 px;uniform float t,gr;varying vec2 vUv;
    void main(){float nw=texture2D(tC,vUv+vec2(-1,-1)*px).a,ne=texture2D(tC,vUv+vec2(1,-1)*px).a,sw=texture2D(tC,vUv+vec2(-1,1)*px).a,se=texture2D(tC,vUv+vec2(1,1)*px).a;vec4 m=texture2D(tC,vUv);
      float lmin=min(m.a,min(min(nw,ne),min(sw,se))),lmax=max(m.a,max(max(nw,ne),max(sw,se)));vec2 dir=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));
      float rd=max((nw+ne+sw+se)*.03125,1./128.);dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+rd),-8.,8.)*px;
      vec3 A=.5*(texture2D(tC,vUv+dir*(-1./6.)).rgb+texture2D(tC,vUv+dir*(1./6.)).rgb),B=A*.5+.25*(texture2D(tC,vUv-dir*.5).rgb+texture2D(tC,vUv+dir*.5).rgb);
      float lb=dot(B,vec3(.299,.587,.114));vec3 c=(lb<lmin||lb>lmax)?A:B;
      c+=(fract(sin(dot(vUv*1000.+t,vec2(12.9898,78.233)))*43758.5453)-.5)*gr;gl_FragColor=vec4(c,1.);}`});
  function resize(S){if(!S||!S.hd)return;const rd=S.rd,sz=rd.getDrawingBufferSize(new THREE.Vector2()),w=Math.max(1,sz.x),h=Math.max(1,sz.y);
    if(RT&&RT.width===w&&RT.height===h)return;for(const r of [RT,RTA,RTB1,RTB2,RTL])if(r)r.dispose();
    const gl=rd.getContext();FL=rd.capabilities.isWebGL2&&!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
    RT=new THREE.WebGLRenderTarget(w,h,{type:FL?THREE.HalfFloatType:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});if(!FL)RT.texture.encoding=THREE.sRGBEncoding;
    RT.depthTexture=new THREE.DepthTexture(w,h);RT.depthTexture.type=THREE.UnsignedIntType;
    RTA=new THREE.WebGLRenderTarget(w>>1,h>>1);RTB1=new THREE.WebGLRenderTarget(w>>2,h>>2,{type:FL?THREE.HalfFloatType:THREE.UnsignedByteType});RTB2=RTB1.clone();RTL=new THREE.WebGLRenderTarget(w,h);
    COMP.uniforms.px.value.set(1/w,1/h);FXAA.uniforms.px.value.set(1/w,1/h)}
  const pass=(mat,rt)=>{FQ.material=mat;G3.rd.setRenderTarget(rt);G3.rd.render(FSS,FS)};
  const near=[];
  function lights(S,t){const P=RUN.P;if(!S.fl)return;const v=RUN.inVan?RUN.car:null,x=v?v.x:P.x,y=v?v.y:P.y,a=v?v.a:P.face;
    S.fl.intensity=RUN.night?(v?9:7.5):3;S.fl.angle=v?.55:.42;S.fl.position.set(x+Math.cos(a)*8,v?26:40,y+Math.sin(a)*8);S.fl.target.position.set(x+Math.cos(a)*240,0,y+Math.sin(a)*240);
    S.pl.position.set(x,46,y);S.pl.intensity=(RUN.night?1.1:.5)+(RUN.muzzle>0?3:0);
    near.length=0;const o=tgt();for(const l of RUN.M.lights)near.push([Math.hypot(l.x-o.x,l.y-o.y),l.x,l.y,l.r,l.fire?1:0]);for(const f of RUN.fires)near.push([Math.hypot(f.x-o.x,f.y-o.y),f.x,f.y,180,1]);
    near.sort((p,q)=>p[0]-q[0]);S.hdL.forEach((L,i)=>{const n=near[i];if(!n||n[0]>1400){L.intensity=0;return}L.position.set(n[1],n[4]?34:58,n[2]);L.distance=n[3]*2.2;L.color.setHex(n[4]?0xff8a3a:0xffb060);L.intensity=(n[4]?2.6:2.2)*(1+Math.sin(t*9+n[1])*.06*n[4])*(RUN.night?1:.5)})}
  function frame(S,cam,t){const rd=S.rd,full=S.hd.full;lights(S,t);if(typeof HDV!=='undefined')HDV.frame(t);
    rd.setRenderTarget(RT);rd.clear();rd.render(S.scene,cam);
    const useAO=full;if(useAO){AO.uniforms.tD.value=RT.depthTexture;AO.uniforms.P.value.copy(cam.projectionMatrix);AO.uniforms.Pi.value.copy(cam.projectionMatrixInverse);pass(AO,RTA)}
    BRIGHT.uniforms.tC.value=RT.texture;BRIGHT.uniforms.thr.value=FL?(RUN.night?1.6:1.8):.9;pass(BRIGHT,RTB1);
    BLUR.uniforms.tC.value=RTB1.texture;BLUR.uniforms.dir.value.set(1.6/RTB1.width,0);pass(BLUR,RTB2);BLUR.uniforms.tC.value=RTB2.texture;BLUR.uniforms.dir.value.set(0,1.6/RTB1.height);pass(BLUR,RTB1);
    const U2=COMP.uniforms;U2.tC.value=RT.texture;U2.tA.value=RTA.texture;U2.tD.value=RT.depthTexture;U2.tB.value=RTB1.texture;U2.ex.value=S.hd.ex;U2.night.value=RUN.night?1:0;U2.ao.value=useAO?1:0;U2.bl.value=1;U2.hdr.value=FL?1:0;pass(COMP,RTL);
    FXAA.uniforms.tC.value=RTL.texture;FXAA.uniforms.t.value=t%100;FXAA.uniforms.gr.value=RUN.night?.045:.03;pass(FXAA,null)}
  if(typeof window!=='undefined')setTimeout(()=>{try{if(on())tex()}catch(e){}},0);
  return {on,worldMat,groundMat,build,frame,resize,tile:()=>TM,U,NOISE,_d:()=>({RT,RTA,RTB1,RTL,FL,TX})}})();
/* which photo the walls of a building get */
function wallMid(B){return B.big?7:RUN.M.town?(hash(B.id,11)<.75?1:7):(hash(B.id,5)<.5?2:0)}
/* ================= HD people =================
   Survivors and the dead as one rigged, animated body (Quaternius Universal Base Characters with clips from the
   Universal Animation Library, both CC0; packed by tools/hdpeople.py). Clothes, hair and rotting skin are painted by
   the shader from the same colours the classic look uses. Rigs are pooled: the nearest dead get one, the rest keep
   the classic instanced bodies. */
const HDP=(function(){
  let base=null,clips=null,loading=false;const pool=[],used=new Map();let frameT=0;
  const SC=28;
  function load(){if(loading||typeof THREE.GLTFLoader==='undefined')return;loading=true;
    new THREE.GLTFLoader().load('hd/people.glb',g=>{base=g.scene;clips={};for(const a of g.animations)clips[a.name]=a;
      base.traverse(o=>{if(o.isMesh){o.material.normalMap&&(o.material.normalMap.encoding=THREE.LinearEncoding)}})},undefined,e=>console.warn('hd people missing',e))}
  const on=()=>HDM.on()&&!!base&&!!THREE.SkeletonUtils;
  const NOISE=`float h3p(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vnp(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3p(i),h3p(i+vec3(1,0,0)),f.x),mix(h3p(i+vec3(0,1,0)),h3p(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3p(i+vec3(0,0,1)),h3p(i+vec3(1,0,1)),f.x),mix(h3p(i+vec3(0,1,1)),h3p(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  function dress(src){const m=src.clone(),U={uShirt:{value:new THREE.Color()},uPants:{value:new THREE.Color()},uShoe:{value:new THREE.Color()},uSkin:{value:new THREE.Color()},uHair:{value:new THREE.Color()},uZ:{value:0},uSl:{value:.68},uSeed:{value:0},uHit:{value:0},uHs:{value:0},uEye:{value:0}};
    m.roughness=.85;m.metalness=0;m.color.setRGB(1,1,1);m.map=null;m.userData.U=U;
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;uniform vec3 uShirt,uPants,uShoe,uSkin,uHair;uniform float uZ,uSl,uSeed,uHit,uHs,uEye;\n'+NOISE)
       .replace('#include <map_fragment>',`#include <map_fragment>
        float h=vB.y/1.81,ax=abs(vB.x),n=vnp(vB*28.+uSeed),n2=vnp(vB*7.+uSeed*1.7);
        vec3 sk=uSkin*(.9+.15*n2);
        float zr=step(.5,uZ),rot1=smoothstep(.55,.75,vnp(vB*5.+uSeed)),bl=smoothstep(.8,.92,vnp(vB*11.+uSeed));
        vec3 zs=sk*(.62+.4*n2);zs=mix(zs,vec3(.2,.18,.22)*dot(sk,vec3(.33)),rot1*.6);zs=mix(zs,vec3(.09,.015,.01),bl*.85);
        sk=mix(sk,zs,zr);
        vec3 col=sk;float cloth=0.;
        float shoe=step(h,.075),pants=(1.-shoe)*step(h,.535),top=(1.-shoe)*(1.-pants)*step(h,ax>.07?.86:.815)*step(ax,uSl)*(1.-step(.8,h)*step(ax,.05)*step(0.,vB.z));
        col=mix(col,uShoe*(.8+.3*n),shoe);col=mix(col,uPants*(.78+.32*n)*(.9+.2*n2),pants);col=mix(col,uShirt*(.78+.3*n)*(.85+.25*n2),top);cloth=max(shoe,max(pants,top));
        float hair=step(.955-uHs*.03,h)*step(vB.z,.09)*(1.-zr);col=mix(col,uHair*(.7+.5*n),hair);
        float tear=zr*cloth*step(.8,vnp(vB*9.+uSeed*3.))*step(.3,h);vec3 dirty=col*mix(vec3(1),vec3(.5,.42,.32),.6*n2);dirty=mix(dirty,vec3(.1,.015,.01),smoothstep(.72,.86,vnp(vB*6.+uSeed+4.))*.9);
        col=mix(col,mix(dirty,sk,tear),zr*cloth);
        float lm=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(lm),col,mix(.68,.5,zr));
        diffuseColor.rgb=mix(col,vec3(1.),uHit);`)
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.55,.95,step(vB.y/1.81,.86));')
       .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        {float eh=vB.y/1.81;float e=uEye*zr*step(.925,eh)*step(eh,.94)*step(.07,vB.z)*smoothstep(.045,.02,abs(abs(vB.x)-.032));totalEmissiveRadiance+=vec3(2.6,.25,.12)*e;}`)};
    m.customProgramCacheKey=()=>'hdp';return m}
  function rig(){let r=pool.pop();if(r)return r;
    const g=THREE.SkeletonUtils.clone(base),bones={};let mesh=null;
    g.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh){mesh=o;o.frustumCulled=false;o.material=dress(o.material);o.material.keep=true;o.geometry.keep=true}});
    g.scale.setScalar(SC);const mx=new THREE.AnimationMixer(g),acts={};for(const k in clips)acts[k]=mx.clipAction(clips[k]);
    for(const k of ['Sword_Attack','Pistol_Shoot','Punch_Cross','Hit_Chest','Death01']){acts[k].setLoop(THREE.LoopOnce);acts[k].clampWhenFinished=true}
    const wp=new THREE.Group();wp.scale.setScalar(1/SC);wp.rotation.set(0,0,-Math.PI/2);if(bones.hand_r)bones.hand_r.add(wp);
    const hold=new THREE.Group();hold.scale.setScalar(.6);wp.add(hold);g.userData={wp:hold,key:''};
    r={g,mx,acts,bones,mesh,U:mesh.material.userData.U,cur:null,key:null};return r}
  function clearW(r){const u=r.g.userData;if(u.key==='-')return;u.key='-';while(u.wp.children.length)u.wp.remove(u.wp.children[0])}
  function play(r,name,ts,fade){const a=r.acts[name];if(!a)return;if(r.cur!==name){const old=r.cur&&r.acts[r.cur];a.reset();a.play();if(old)a.crossFadeFrom(old,fade??.18,false);r.cur=name}a.timeScale=ts||1}
  function get(key,S){let r=used.get(key);if(!r){r=rig();used.set(key,r);S.scene.add(r.g);r.g.visible=true;r.cur=null;const sh=PREFS.quality!=='light';r.mesh.castShadow=sh;r.mesh.receiveShadow=true}r.seen=frameT;return r}
  const C=(c,h)=>{const v=col3(h);c.setRGB(v[0],v[1],v[2])};
  function dressAs(r,look,opt,zomb,seed){const U=r.U,k=JSON.stringify([look,opt&&opt.armor,zomb]);if(r.key===k)return;r.key=k;
    if(zomb){const Z=ZLOOK[zomb]||ZLOOK.hollow;C(U.uSkin.value,Z[0]);C(U.uShirt.value,Z[1]);C(U.uPants.value,Z[2]);C(U.uShoe.value,'#2a2420');U.uZ.value=1;U.uSl.value=seed%2?.36:.68;U.uSeed.value=seed;U.uHs.value=0}
    else{const shirt=opt&&opt.armor&&opt.armor!=='clothes'&&ARMOR[opt.armor].col?ARMOR[opt.armor].col:look.shirt;C(U.uSkin.value,look.skin);C(U.uShirt.value,shirt);C(U.uPants.value,look.pants);C(U.uShoe.value,'#4a3a32');C(U.uHair.value,look.hair);U.uZ.value=0;U.uSl.value=.68;U.uHs.value=look.hs===1?2:look.hs===4?1:0;U.uSeed.value=seed||0}}
  // the survivor you play
  function player(S,s,P,dt){const r=get('P',S);dressAs(r,s.look,{armor:s.gear.armor},null,0);
    const shooting=P.shotCd>GUNS[s.gear.gun].cd-.25&&P.swing<=0;weapon3(r.g,shooting?s.gear.gun:s.gear.melee,MELEE[s.gear.melee].reach*.42);
    r.g.position.set(P.x,0,P.y);r.g.rotation.y=Math.PI/2-P.face;
    if(P.hp<=0)play(r,'Death01',1,.1);
    else if(P.swing>0){if(r.cur!=='Sword_Attack'||(r.swPrev||0)<P.swing)r.cur=null;play(r,'Sword_Attack',1.7,.06)}
    else if(shooting){if(r.cur!=='Pistol_Shoot'||P.shotCd>(r.shPrev||0)+.05)r.cur=null;play(r,'Pistol_Shoot',1.6,.05)}
    else if(P.moving)play(r,'Jog_Fwd_Loop',P.spd/150);else play(r,P.shotCd>0?'Pistol_Idle_Loop':'Idle_Loop',1);
    r.swPrev=P.swing;r.shPrev=P.shotCd;r.U.uHit.value=P.hurt>0?.35:0;return r}
  function npc(S,n,face){const r=get('N:'+n.s.id,S);dressAs(r,n.s.look,{},null,n.s.id||0);r.g.position.set(n.x,0,n.y);r.g.rotation.y=Math.PI/2-face;play(r,n.moving?'Walk_Loop':'Idle_Loop',1);clearW(r);return r}
  const _q=new THREE.Quaternion(),_e=new THREE.Euler();
  function rot(b,x,y,z){if(!b)return;_q.setFromEuler(_e.set(x,y,z));b.quaternion.multiply(_q)}
  // one of the dead: returns false when no rig is free (the classic body draws it then)
  function zombie(S,z,cap){const key='Z',r0=used.get(z);if(!r0&&used.size>=cap)return false;let r=r0;
    if(!r){r=rig();used.set(z,r);S.scene.add(r.g);r.cur=null;r.mesh.castShadow=PREFS.quality!=='light';r.mesh.receiveShadow=true;r.g.visible=true;clearW(r);z._hs=z._hs||Math.floor(Math.random()*997)}
    r.seen=frameT;r.zb=true;r.zi=z._hs;dressAs(r,null,null,z.type,z._hs);
    const s=z.r/12*(z.elite?1.08:1)*SC,fat=z.type==='swell'?1.45:z.type==='brute'||z.type==='juggernaut'||z.type==='plague'?1.2:1;
    r.g.scale.set(s*fat,s,s*fat);r.g.position.set(z.x,0,z.y);r.g.rotation.y=Math.PI/2-z.face;
    const lying=z.sleep||(z.type==='creeper'&&!z.moving&&z.st!=='chase');r.lying=lying;
    if(lying){play(r,'Death01',1,.3)}
    else if(z.lunge>0)play(r,'Punch_Cross',1.6,.08);
    else if(z.ht>0&&r.cur!=='Punch_Cross')play(r,'Hit_Chest',1.4,.05);
    else if(z.moving){const sp=(ZT[z.type]||ZT.hollow).spd;play(r,sp>100&&z.st==='chase'?'Jog_Fwd_Loop':'Walk_Loop',(sp>100&&z.st==='chase'?sp/150:sp/70*.55)*(z.st==='chase'?1.25:.8))}
    else play(r,'Idle_Loop',.6);
    r.U.uHit.value=z.ht>0?.6:0;r.U.uEye.value=RUN.night||RUN.tod==='dusk'?1:.25;return true}
  function end(S,dt){for(const [k,r] of used)if(r.seen!==frameT){S.scene.remove(r.g);used.delete(k);r.key=null;r.zb=false;pool.push(r)}
    for(const r of used.values()){r.mx.update(dt);
      if(r.zb&&!r.lying&&r.cur!=='Death01'){const B=r.bones,i=r.zi||0;rot(B.spine_01,.25,0,0);rot(B.spine_03,.2,0,.06);rot(B.neck_01,.35,0,.3*(i%2?1:-1));
        if(r.cur!=='Punch_Cross'&&r.cur!=='Hit_Chest'){rot(B.upperarm_l,0,0,1.05);rot(B.upperarm_r,0,0,1.05);rot(B.lowerarm_l,0,0,-.3);rot(B.lowerarm_r,0,0,.3)}}}
    frameT++}
  function reset(){for(const [k,r] of used){r.g.parent&&r.g.parent.remove(r.g);r.key=null;pool.push(r)}used.clear()}
  if(typeof window!=='undefined')setTimeout(()=>{try{if(HDM.on())load()}catch(e){}},0);
  return {on,load,player,npc,zombie,end,reset,cap:()=>PREFS.quality==='light'?14:32}})();
/* ================= HD look, stage 3: trees, bushes, grass and cars =================
   Trees and bushes are crowns of leaf cards (single leaves and blades photographed by ambientCG, CC0, composed by
   tools/hdfoliage.py) that sway in the wind. The grass is a field of tufts that follows the camera and grows only on
   grass tiles. Cars are smooth bodies with glass, tyres and lamps; parked cars have shiny paint that mirrors the sky,
   wrecks are faded, dusty and rusty with broken windows. */
const HDV=(function(){
  let TF=null,trees=[],bushes=[],cars=[],gm=null;const UT={value:0},UC={value:null};
  function ftex(){if(TF)return TF;TF=new THREE.TextureLoader().load('hd/foliage.png',undefined,undefined,()=>console.warn('hd foliage missing'));TF.encoding=THREE.sRGBEncoding;TF.anisotropy=4;TF.keepTex=true;return TF}
  const reset=()=>{trees=[];bushes=[];cars=[];gm=null};
  /* ---- leaf cards ---- */
  function Cards(){this.p=[];this.n=[];this.c=[];this.uv=[];this.sw=[]}
  // a quad: centre c, half axes ax (across) and ay (up the picture), atlas tile, colour, sway at the bottom and top edge, normal from nf(corner)
  Cards.prototype.q=function(c,ax,ay,tile,col,s0,s1,nf){const u0=(tile%2)*.5+.004,v1=1-Math.floor(tile/2)*.5-.004,u1=u0+.492,v0=v1-.492;
    const P=[[c[0]-ax[0]-ay[0],c[1]-ax[1]-ay[1],c[2]-ax[2]-ay[2],u0,v0,s0],[c[0]+ax[0]-ay[0],c[1]+ax[1]-ay[1],c[2]+ax[2]-ay[2],u1,v0,s0],[c[0]+ax[0]+ay[0],c[1]+ax[1]+ay[1],c[2]+ax[2]+ay[2],u1,v1,s1],[c[0]-ax[0]+ay[0],c[1]-ax[1]+ay[1],c[2]-ax[2]+ay[2],u0,v1,s1]];
    for(const i of [0,1,2,0,2,3]){const v=P[i];this.p.push(v[0],v[1],v[2]);const n=nf(v);this.n.push(n[0],n[1],n[2]);this.c.push(col[0],col[1],col[2]);this.uv.push(v[3],v[4]);this.sw.push(v[5])}};
  Cards.prototype.mesh=function(mat,dm){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));g.setAttribute('sw',new THREE.Float32BufferAttribute(this.sw,1));
    const m=new THREE.Mesh(g,mat);m.customDepthMaterial=dm;return m};
  const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const rng=s=>{let r=(Math.floor(Math.abs(s))%2147483646)+1;return ()=>(r=r*16807%2147483647)/2147483647};
  // a round crown: cards on an ellipsoid, facing out and up, darker inside and underneath; normals point away from the middle so it shades like a ball
  function crown(G,x,y,z,rx,ry,n,size,tile,tint,seed){const rn=rng(seed),C=[x,y,z];
    for(let i=0;i<n;i++){const dy=rn()*1.35-.4,a=rn()*6.283,h=Math.sqrt(Math.max(0,1-dy*dy)),dx=Math.cos(a)*h,dz=Math.sin(a)*h,f=.4+.6*Math.sqrt(rn());
      const c=[x+dx*rx*f,y+dy*ry*f,z+dz*rx*f],nn=nrm([dx*.7,dy*.5+.85,dz*.7]),t0=nrm(cross(nn,Math.abs(nn[1])>.95?[1,0,0]:[0,1,0])),t1=cross(nn,t0),sp=rn()*6.283,cs=Math.cos(sp),sn=Math.sin(sp);
      const s=size*(.8+rn()*.45),ax=sc([t0[0]*cs+t1[0]*sn,t0[1]*cs+t1[1]*sn,t0[2]*cs+t1[2]*sn],s),ay=sc([t1[0]*cs-t0[0]*sn,t1[1]*cs-t0[1]*sn,t1[2]*cs-t0[2]*sn],s);
      const sh=Math.min(1.15,.5+.35*f+.3*(dy+.4)/1.35)*(.92+rn()*.16),col=[tint[0]*sh,tint[1]*sh,tint[2]*sh],sw=.35+.65*f;
      G.q(c,ax,ay,tile,col,sw,sw,v=>nrm([v[0]-C[0],(v[1]-C[1])*1.3+ry*.6,v[2]-C[2]]))}}
  // a pine: rings of drooping branch cards round the trunk, shorter towards the top
  function pine(G,x,z,k,tint,seed){const rn=rng(seed),NL=6;
    for(let l=0;l<NL;l++){const f=l/(NL-1),y=(22+f*62)*k,R=(27-f*19)*k,m=Math.round(9-f*4);
      for(let j=0;j<m;j++){const a=j/m*6.283+rn()*.6+l*.9,dx=Math.cos(a),dz=Math.sin(a),dr=-.3-rn()*.2,L=R*(.85+rn()*.3);
        const b=[x+dx*1.2*k,y,z+dz*1.2*k],tp=[x+dx*L,y+dr*L,z+dz*L],c=[(b[0]+tp[0])/2,(b[1]+tp[1])/2,(b[2]+tp[2])/2],ay=[(tp[0]-b[0])/2,(tp[1]-b[1])/2,(tp[2]-b[2])/2];
        const tl=(rn()-.5)*.5,ax=sc([-dz,tl,dx],L*.5),sh=(.55+.45*f)*(.9+rn()*.2),col=[tint[0]*sh,tint[1]*sh,tint[2]*sh];
        G.q(c,ax,ay,2,col,.1,.8,v=>nrm([v[0]-x,(v[1]-y)+10*k,v[2]-z]))}}
    for(const a of [0,1.571])G.q([x,92*k,z],[Math.cos(a)*7*k,0,Math.sin(a)*7*k],[0,12*k,0],2,[tint[0],tint[1],tint[2]],.3,.9,()=>[0,1,0])}
  function leafMat(){const m=new THREE.MeshStandardMaterial({map:ftex(),alphaTest:.42,side:THREE.DoubleSide,vertexColors:true,roughness:.78,metalness:0});
    m.onBeforeCompile=sh=>{sh.uniforms.uT=UT;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float sw;uniform float uT;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\n{float ph=position.x*.013+position.z*.011;transformed.x+=sw*(sin(uT*1.3+ph)*1.5+sin(uT*3.3+ph*2.7)*.45);transformed.z+=sw*sin(uT*1.1+ph*1.3)*1.1;}');
      sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.05;')};
    m.customProgramCacheKey=()=>'hdleaf';m.keep=true;return m}
  const depthMat=()=>{const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:ftex(),alphaTest:.42,side:THREE.DoubleSide});d.keep=true;return d};
  /* ---- grass: one tuft per cell of a grid round the camera, placed and hidden in the vertex shader ---- */
  function grass(S,M,full){const N=full?84:44,SP=full?10.5:17,H=13,Wd=17,p=[],uv=[],cl=[];
    for(let j=0;j<N;j++)for(let i=0;i<N;i++)for(let q=0;q<3;q++){const a=q*1.047+.3,ax=Math.cos(a)*Wd/2,az=Math.sin(a)*Wd/2,C=[[-ax,0,-az,.504,.504],[ax,0,az,.996,.504],[ax,H,az,.996,.996],[-ax,H,-az,.504,.996]];
      for(const k of [0,1,2,0,2,3]){const v=C[k];p.push(v[0],v[1],v[2]);uv.push(v[3],v[4]-.5);cl.push(i,j)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('cell',new THREE.Float32BufferAttribute(cl,2));
    const RG=REGIONS[RUN.region],gc=col3(RG.trees==='autumn'?'#b5c66a':RG.trees==='pine'?'#6f9a58':'#94d066'),av=(gc[0]+gc[1]+gc[2])/3||1;
    const m=new THREE.MeshStandardMaterial({map:ftex(),alphaTest:.4,side:THREE.DoubleSide,roughness:.9,metalness:0});m.keep=true;
    UC.value=new THREE.Vector2();
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uT:UT,uCam:UC,uN:{value:N},uSP:{value:SP},uT32:{value:T},tTile:{value:HDM.tile()},uMap:{value:new THREE.Vector2(M.w,M.h)},uTint:{value:new THREE.Vector3(gc[0]/av,gc[1]/av,gc[2]/av)}});
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 cell;uniform float uT,uN,uSP,uT32;uniform vec2 uCam,uMap;uniform sampler2D tTile;varying float vGr;')
        .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
        .replace('#include <begin_vertex>',`vec3 transformed=position;
          {vec2 ci=floor(uCam/uSP)-floor(uN*.5)+cell;float h1=fract(sin(dot(ci,vec2(12.9898,78.233)))*43758.5453),h2=fract(sin(dot(ci,vec2(39.346,11.135)))*24634.634);
           vec2 wp=(ci+vec2(h1,h2))*uSP;vec2 jt=(vec2(fract(h1*91.7),fract(h2*53.3))-.5)*uT32*.7;float id=floor(textureLod(tTile,(floor((wp+jt)/uT32)+.5)/uMap,0.).r*255.+.5);
           vec2 dd=abs(wp-uCam)/(uN*.5*uSP);float e=max(dd.x,dd.y);float s=(id<.5?1.:0.)*(1.-smoothstep(.72,.98,e))*(.65+h1*.7);
           float ra=h2*6.283,c=cos(ra),sn=sin(ra);transformed.xz=mat2(c,-sn,sn,c)*transformed.xz;transformed*=s;vGr=position.y/13.;
           transformed.x+=vGr*s*(sin(uT*1.7+wp.x*.021+wp.y*.013)*2.2+sin(uT*4.1+wp.x*.05)*.5);transformed.z+=vGr*s*sin(uT*1.3+wp.y*.02)*1.4;transformed.xz+=wp;}`);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uTint;varying float vGr;')
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),uTint,.55)*mix(.6,1.1,vGr);')};
    m.customProgramCacheKey=()=>'hdgrass';
    const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.castShadow=false;o.renderOrder=0;S.scene.add(o);gm=o}
  /* ---- cars: a height field over the car's footprint gives a rounded body with a cabin; parts: 0 paint 1 glass 2 tyre 3 head lamp 4 tail lamp 5 trim ---- */
  const BODY={sedan:[[-1,13,13],[-.86,15.5,15.5],[-.56,16.5,16.5],[-.4,16.5,23],[-.22,16.5,25.5],[.1,16.5,25.5],[.42,16,16.6],[.88,14.5,14.5],[1,11.5,11.5]],
    hatch:[[-1,14,19],[-.9,15.5,24],[-.74,16,25.5],[.16,16,25.5],[.45,15.5,16.2],[.88,14,14],[1,11.5,11.5]],
    pickup:[[-1,15,15],[-.14,15.5,15.5],[-.11,16.5,26.5],[.26,16.5,26.5],[.43,16.5,17],[.9,16,16],[1,12.5,12.5]]};
  const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  function prof(P,u){for(let i=1;i<P.length;i++)if(u<=P[i][0]){const a=P[i-1],b=P[i],t=ss(a[0],b[0],u);return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}const l=P[P.length-1];return [l[1],l[2]]}
  const CG={};
  function carGeo(type){if(CG[type])return CG[type];const P=BODY[type],L=27,W=15,Y0=3.2,NU=34,NV=18,pos=[],cp=[],idx=[];
    for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=-Math.cos(i/NU*Math.PI),v=-Math.cos(j/NV*Math.PI),au=Math.abs(u),av=Math.abs(v),[belt,top]=prof(P,u);
      const ar=Math.sqrt(Math.max(0,1-Math.pow((au-.61)/.25,2))),y0=Y0+ar*9.5,rr=Math.max(0,1-Math.pow(au,10)-Math.pow(av,8)),yb=y0+(belt-y0)*Math.pow(rr,.3),g=ss(.95,.58,av),h=top-belt;let y=yb+h*g;
      const bed=type==='pickup'&&u<-.16,gb=bed?ss(.86,.76,av)*ss(-.985,-.93,u):0;y-=gb*6;
      pos.push(u*L*(1-.1*Math.pow(av,6)),y,v*W*(1-.14*Math.pow(au,6)));
      const [,t1]=prof(P,Math.min(1,u+.03)),[,t0]=prof(P,Math.max(-1,u-.03)),slope=Math.abs(t1-t0)/(.06*L);
      const hc=ss(.8,2.2,h),side=ss(.03,.1,g)*(1-ss(.9,.95,g)),wind=ss(.18,.34,slope)*ss(.5,.85,g);
      const hy=ss(belt-5.5,belt-4,y)*(1-ss(belt-.6,belt+.2,y)),gy=ss(Y0+2.5,Y0+4,y)*(1-ss(belt-5,belt-4,y));
      cp.push(Math.max(side,wind)*hc,ss(.9,.94,u)*ss(.5,.56,av)*(1-ss(.8,.86,av))*hy,(1-ss(-.96,-.92,u))*ss(.55,.6,av)*(1-ss(.86,.92,av))*hy,Math.max(ss(.93,.965,u)*(1-ss(.4,.46,av))*gy,gb))}
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,b=a+1,c=a+NU+1,d=c+1;idx.push(a,c,b,b,c,d)}
    let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('cp',new THREE.Float32BufferAttribute(cp,4));g.setIndex(idx);g.computeVertexNormals();
    g=g.toNonIndexed();const P2=Array.from(g.attributes.position.array),N2=Array.from(g.attributes.normal.array),C2=Array.from(g.attributes.cp.array),pa=new Array(P2.length/3).fill(0);
    for(const [wx,wz] of [[-16.5,-1],[16.5,-1],[-16.5,1],[16.5,1]]){const w=new THREE.CylinderGeometry(6,6,4.6,14).toNonIndexed();w.rotateX(Math.PI/2);w.translate(wx,6,wz*(W-2.1));
      const wp=w.attributes.position.array,wn=w.attributes.normal.array;for(let i=0;i<wp.length;i+=3){P2.push(wp[i],wp[i+1],wp[i+2]);N2.push(wn[i],wn[i+1],wn[i+2]);pa.push(Math.abs(wn[i+2])>.9?5:2);C2.push(0,0,0,0)}w.dispose()}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N2,3));o.setAttribute('part',new THREE.Float32BufferAttribute(pa,1));o.setAttribute('cp',new THREE.Float32BufferAttribute(C2,4));
    return CG[type]=o}
  function carMat(){const m=new THREE.MeshStandardMaterial({roughness:.4,metalness:0});m.keep=true;
    m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float part;attribute vec2 iw;attribute vec4 cp;varying float vPart;varying vec2 vIW;varying vec3 vOP;varying vec4 vCp;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvPart=part;vIW=iw;vOP=position;vCp=cp;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vPart;varying vec2 vIW;varying vec3 vOP;varying vec4 vCp;float hdR,hdM;\n'+HDM.NOISE)
        .replace('#include <color_fragment>',`#include <color_fragment>
          {float p=floor(vPart+.5),wr=vIW.x;if(p<.5)p=vCp.x>.5?1.:vCp.y>.5?3.:vCp.z>.5?4.:vCp.w>.5?5.:0.;vec3 base=diffuseColor.rgb;hdR=.3;hdM=0.;
           float n1=vn(vOP*.13+vIW.y*37.),n2=vn(vOP*.42+vIW.y*11.)*.6+vn(vOP*1.3)*.4,dust=smoothstep(.25,.9,n2)*(.4+.6*smoothstep(4.,16.,vOP.y));float rust=smoothstep(.6,.8,n1*.65+n2*.35)*wr*(.55+.45*smoothstep(8.,3.,vOP.y)+.3);
           if(p<.5){vec3 c=base;if(wr>.5){c=mix(vec3(dot(c,vec3(.333))),c,.42)*.62;c=mix(c,vec3(.16,.14,.11),.2+dust*.25);c=mix(c,vec3(.13,.06,.025)*(.7+n2*.5),rust);}
             diffuseColor.rgb=c;hdR=wr>.5?mix(.5,.95,max(rust,dust*.6)):.22;hdM=wr>.5?.1*(1.-rust):.3;}
           else if(p<1.5){diffuseColor.rgb=vec3(.012,.014,.018);hdR=.03;if(wr>.5){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.12,.1),dust*.7);hdR=mix(.04,.7,dust);if(n1>.58){diffuseColor.rgb=vec3(.004);hdR=1.;}}}
           else if(p<2.5){diffuseColor.rgb=vec3(.018);hdR=.92;}
           else if(p<3.5){diffuseColor.rgb=wr>.5?vec3(.25,.24,.22):vec3(.85,.85,.8);hdR=.08;}
           else if(p<4.5){diffuseColor.rgb=vec3(.4,.02,.015)*(wr>.5?.5:1.);hdR=.12;}
           else{diffuseColor.rgb=vec3(.03);hdR=.6;hdM=.5;}}`)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=hdR;')
        .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=hdM;')};
    m.customProgramCacheKey=()=>'hdcar';return m}
  const PAINT=['#dcdcd8','#e9e6df','#202125','#2a2b30','#8c8f94','#5d6166','#6b1118','#8a1d1d','#1f3552','#2c4f7c','#3f4c3c','#b7ae98','#c8c3b6','#4a3a2c'];
  function buildCars(S,full){const by={sedan:[],hatch:[],pickup:[]};for(const c of cars){const h=hash(Math.round(c.x),Math.round(c.z));by[h<.45?'sedan':h<.78?'hatch':'pickup'].push(c)}
    const mat=carMat(),mA=new THREE.Matrix4(),mR=new THREE.Matrix4(),col=new THREE.Color();
    for(const t in by){const L=by[t];if(!L.length)continue;const g=carGeo(t).clone(),iw=new Float32Array(L.length*2),im=new THREE.InstancedMesh(g,mat,L.length);
      L.forEach((c,i)=>{const h=hash(Math.round(c.z),Math.round(c.x));mA.makeRotationY(-c.a);if(c.w){mR.makeRotationX((h-.5)*.06);mA.multiply(mR);mR.makeRotationZ((hash(i,7)-.5)*.05);mA.multiply(mR)}
        mR.makeScale(1.2,1.2,1.2);mA.multiply(mR);mA.setPosition(c.x,c.w?-.6:0,c.z);im.setMatrixAt(i,mA);col.fromArray(col3(PAINT[Math.floor(hash(Math.round(c.x*.37)+i*17,Math.round(c.z*.53)+101)*PAINT.length)%PAINT.length]));im.setColorAt(i,col);iw[i*2]=c.w;iw[i*2+1]=h});
      g.setAttribute('iw',new THREE.InstancedBufferAttribute(iw,2));im.castShadow=full;im.receiveShadow=true;im.frustumCulled=false;S.scene.add(im)}}
  /* ---- build ---- */
  function build(S,full){const M=RUN.M,RG=REGIONS[RUN.region],lm=leafMat(),dm=depthMat(),CS=16*T,ch=new Map(),at=(x,z)=>{const k=Math.floor(x/CS)+','+Math.floor(z/CS);let g=ch.get(k);if(!g)ch.set(k,g=new Cards());return g};
    const L=h=>{const c=col3(h);return [c[0],c[1],c[2]]},GR=[L('#7fae5a'),L('#6e9f4c'),L('#8fb860')],AU=[L('#ffd0a0'),L('#f0b890'),L('#ffe0a8')],PI=L('#5f8a58');
    for(const o of trees){const k=o.s||1,G=at(o.x,o.y),sd=o.x*7.13+o.y*3.7;
      if(o.kind==='pine')pine(G,o.x,o.y,k,PI,sd);
      else{const au=o.kind==='autumn',tint=au?AU[Math.floor(hash(o.x|0,o.y|0)*3)%3]:GR[Math.floor(hash(o.x|0,o.y|0)*3)%3];
        crown(G,o.x,36*k,o.y,23*k,15*k,full?30:22,15*k,au?1:0,tint,sd)}}
    for(const d of bushes){const s=d.s||1;crown(at(d.x,d.y),d.x,8*s,d.y,15*s,7*s,full?12:8,10*s,RG.trees==='autumn'&&hash(d.x|0,d.y|0)<.4?1:0,GR[1],d.x*3.1+d.y)}
    for(const G of ch.values()){if(!G.p.length)continue;const m=G.mesh(lm,dm);m.castShadow=full;m.receiveShadow=true;S.scene.add(m)}
    if(PREFS.quality!=='light'||true)grass(S,M,full);
    if(cars.length)buildCars(S,full)}
  function frame(t){UT.value=t;if(UC.value)UC.value.set(CAM.x,CAM.y)}
  if(typeof window!=='undefined')setTimeout(()=>{try{if(HDM.on())ftex()}catch(e){}},0);
  return {reset,build,frame,tree:o=>trees.push(o),bush:d=>bushes.push(d),car:(x,z,a,col,w)=>cars.push({x,z,a,col:col||'#d8d2c4',w:w?1:0})}})();
