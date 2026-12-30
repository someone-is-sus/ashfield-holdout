/* ================= HD look for the 3D view =================
   Photo textures (Poly Haven, CC0) on the ground and on everything built from boxes, light from a painted sky,
   the scene drawn in HDR and finished in our own passes: soft shadowing in corners (AO), glow around bright lights,
   tone mapping and colour grading, vignette, film grain and edge smoothing. Night is lit in 3D: a flashlight,
   a small light around the survivor, street lamps and fires.
   Pause > Look: HD / Classic switches it off; the light graphics setting keeps HD but drops the costly passes. */
const HDM=(function(){
  const on=()=>PREFS.look!=='classic'&&typeof THREE!=='undefined'&&!(typeof G3!=='undefined'&&G3&&G3.rd&&!G3.rd.capabilities.isWebGL2);
  let TX=null;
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
    const tm=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);tm.minFilter=tm.magFilter=THREE.NearestFilter;tm.needsUpdate=true;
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
  function build(S,_,full){const sc=S.scene,key=RUN.night?'night':RUN.tod,L=LT[key]||LT.midday,cl=h=>new THREE.Color(h).convertSRGBToLinear();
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
  function frame(S,cam,t){const rd=S.rd,full=S.hd.full;lights(S,t);
    rd.setRenderTarget(RT);rd.clear();rd.render(S.scene,cam);
    const useAO=full;if(useAO){AO.uniforms.tD.value=RT.depthTexture;AO.uniforms.P.value.copy(cam.projectionMatrix);AO.uniforms.Pi.value.copy(cam.projectionMatrixInverse);pass(AO,RTA)}
    BRIGHT.uniforms.tC.value=RT.texture;BRIGHT.uniforms.thr.value=FL?(RUN.night?1.6:1.8):.9;pass(BRIGHT,RTB1);
    BLUR.uniforms.tC.value=RTB1.texture;BLUR.uniforms.dir.value.set(1.6/RTB1.width,0);pass(BLUR,RTB2);BLUR.uniforms.tC.value=RTB2.texture;BLUR.uniforms.dir.value.set(0,1.6/RTB1.height);pass(BLUR,RTB1);
    const U2=COMP.uniforms;U2.tC.value=RT.texture;U2.tA.value=RTA.texture;U2.tD.value=RT.depthTexture;U2.tB.value=RTB1.texture;U2.ex.value=S.hd.ex;U2.night.value=RUN.night?1:0;U2.ao.value=useAO?1:0;U2.bl.value=1;U2.hdr.value=FL?1:0;pass(COMP,RTL);
    FXAA.uniforms.tC.value=RTL.texture;FXAA.uniforms.t.value=t%100;FXAA.uniforms.gr.value=RUN.night?.045:.03;pass(FXAA,null)}
  if(typeof window!=='undefined')setTimeout(()=>{try{if(on())tex()}catch(e){}},0);
  return {on,worldMat,groundMat,build,frame,resize,_d:()=>({RT,RTA,RTB1,RTL,FL,TX})}})();
/* which photo the walls of a building get */
function wallMid(B){return B.big?7:RUN.M.town?(hash(B.id,11)<.75?1:7):(hash(B.id,5)<.5?2:0)}
