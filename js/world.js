/* 한국민속촌 실측 3D 월드
   좌표계: x = 동쪽(m), z = 남쪽(m), 원점 = 정문(37.258115, 127.116586) */
(function(){
const W=window.WORLD={};
const L0=37.258115,G0=127.116586,KX=Math.cos(L0*Math.PI/180)*111320,KZ=110950;
const toXZ=W.toXZ=(lat,lng)=>[(lng-G0)*KX,-(lat-L0)*KZ];
let rs=12345;const rnd=W.rnd=()=>((rs=(rs*16807)%2147483647)/2147483647);

/* ---------- 렌더러 · 씬 ---------- */
const R=W.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=0.7;
const S=W.scene=new THREE.Scene();
const C=W.camera=new THREE.PerspectiveCamera(50,1,0.3,6000);
S.fog=new THREE.FogExp2(0xc4ccd1,0.00085);

const sky=new THREE.Sky();sky.scale.setScalar(10000);S.add(sky);
const su=sky.material.uniforms;su.turbidity.value=7;su.rayleigh.value=1.6;su.mieCoefficient.value=0.006;su.mieDirectionalG.value=0.8;
const sunDir=new THREE.Vector3();
const hemi=new THREE.HemisphereLight(0xe6eef5,0x8a7a64,0.8);S.add(hemi);
const sun=W.sun=new THREE.DirectionalLight(0xfff1dc,2.1);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-110,right:110,top:110,bottom:-110,near:1,far:600});
sun.shadow.bias=-0.00025;sun.shadow.normalBias=0.04;S.add(sun,sun.target);
function setSun(elev,azim){const phi=THREE.MathUtils.degToRad(90-elev),th=THREE.MathUtils.degToRad(azim);sunDir.setFromSphericalCoords(1,phi,th);su.sunPosition.value.copy(sunDir)}
setSun(24,200);

/* ---------- 텍스처 ---------- */
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=R.capabilities.getMaxAnisotropy();if(rep)t.repeat.set(rep[0],rep[1]);return t}
function noise(g,w,h,a,n=4000){for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},${Math.random()<.5?0:255},${a*Math.random()})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}}
/* 기와: 암키와·수키와 골 */
const tileTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#3d4246';g.fillRect(0,0,w,h);
 for(let i=0;i<8;i++){const x=i*32;const gr=g.createLinearGradient(x,0,x+32,0);gr.addColorStop(0,'#24282b');gr.addColorStop(.25,'#4f565b');gr.addColorStop(.5,'#6c7378');gr.addColorStop(.75,'#4a5156');gr.addColorStop(1,'#202326');g.fillStyle=gr;g.fillRect(x+7,0,18,h);}
 for(let j=0;j<8;j++){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,j*32,w,3);g.fillStyle='rgba(255,255,255,.05)';g.fillRect(0,j*32+3,w,2)}noise(g,w,h,.08,6000)});
/* 초가: 볏짚 */
const thatchTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8c7550';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){const x=Math.random()*w,y=Math.random()*h,l=6+Math.random()*12;const v=110+Math.random()*80;g.strokeStyle=`rgba(${v},${v*.82},${v*.52},.55)`;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*3,y+l);g.stroke()}
 g.strokeStyle='rgba(60,45,25,.45)';g.lineWidth=2;for(let i=-w;i<w*2;i+=22){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i+h,0);g.lineTo(i,h);g.stroke()}});
/* 한옥 벽: 회벽 + 기둥 + 하방 + 창살 */
function wallTexture(post,panel,base,win){return canvasTex(256,256,(g,w,h)=>{
 g.fillStyle=panel;g.fillRect(0,0,w,h);noise(g,w,h,.05,3000);
 g.fillStyle=base;g.fillRect(0,h*0.84,w,h*0.16);g.fillStyle='rgba(0,0,0,.18)';for(let x=0;x<w;x+=22)g.fillRect(x,h*0.84,2,h*0.16);
 g.fillStyle=post;g.fillRect(0,0,22,h*0.84);g.fillRect(w-6,0,6,h*0.84);g.fillRect(0,h*0.08,w,10);g.fillRect(0,h*0.80,w,8);
 if(win){g.fillStyle='#3a2a1c';g.fillRect(70,h*0.26,120,h*0.42);g.fillStyle=win;g.fillRect(76,h*0.28,108,h*0.38);g.strokeStyle='#4a3524';g.lineWidth=3;for(let x=76;x<184;x+=12){g.beginPath();g.moveTo(x,h*0.28);g.lineTo(x,h*0.66);g.stroke()}for(let y=h*0.28;y<h*0.66;y+=12){g.beginPath();g.moveTo(76,y);g.lineTo(184,y);g.stroke()}}
},[1/2.6,1/3.2])}
const wallT={
 plain:wallTexture('#5a3d29','#e7dcc4','#8f8a80','#efe4c8'),
 shop:wallTexture('#6a2a20','#e2c27c','#7f7a70','#f6dc9a'),
 mud:wallTexture('#4e3726','#c7a77a','#857a68',null),
 modern:canvasTex(128,128,(g,w,h)=>{g.fillStyle='#cfc8bb';g.fillRect(0,0,w,h);g.fillStyle='#55606a';for(let y=10;y<h;y+=32)for(let x=8;x<w;x+=32)g.fillRect(x,y,18,16);noise(g,w,h,.05,800)},[1/6,1/3.4]),
 apt:canvasTex(128,256,(g,w,h)=>{g.fillStyle='#e6e3dc';g.fillRect(0,0,w,h);for(let y=6;y<h;y+=16){g.fillStyle='#7d8a94';g.fillRect(6,y,50,8);g.fillRect(70,y,50,8);g.fillStyle='#cfcac0';g.fillRect(0,y+10,w,2)}},[1/12,1/48])
};
const groundFallback=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#7d7465';g.fillRect(0,0,w,h);noise(g,w,h,.12,9000)},[200,200]);

/* ---------- 재질 ---------- */
const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},o));
const mat=W.mat={
 tile:M({map:tileTex,roughness:.7}),thatch:M({map:thatchTex,roughness:1}),
 wPlain:M({map:wallT.plain}),wShop:M({map:wallT.shop}),wMud:M({map:wallT.mud}),wModern:M({map:wallT.modern}),wApt:M({map:wallT.apt}),
 roofFlat:M({color:0x8d8f8c}),wNori:M({color:0xe9e0cf}),roofRed:M({color:0x9c4a3a}),roofBlue:M({color:0x3e6c8f}),
 ridge:M({color:0x2a2d30,roughness:.6}),wood:M({color:0x5a3a26}),woodL:M({color:0x8a6040}),stone:M({color:0x9a958b}),
 red:M({color:0x9e2f25}),gold:M({color:0xd6a740,metalness:.3,roughness:.5}),dark:M({color:0x1f2225}),metal:M({color:0x5c6670,metalness:.6,roughness:.4}),
 white:M({color:0xeeeeee}),plaster:M({color:0xe8dfca}),
 water:new THREE.MeshStandardMaterial({color:0x3f5a5f,roughness:.08,metalness:.35,transparent:true,opacity:.92}),
 glowWin:M({color:0xf2cf86,emissive:0xf0a640,emissiveIntensity:0})
};
W.glow=[];

/* ---------- 지면: 위성사진 ---------- */
const big=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),M({map:groundFallback,color:0x7d7a68}));big.rotation.x=-Math.PI/2;big.position.y=-0.15;big.receiveShadow=true;S.add(big);
function lon2t(l,z){return (l+180)/360*2**z}function lat2t(a,z){const r=a*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**z}
function t2lon(x,z){return x/2**z*360-180}function t2lat(y,z){const n=Math.PI-2*Math.PI*y/2**z;return 180/Math.PI*Math.atan(.5*(Math.exp(n)-Math.exp(-n)))}
W.satCanvas=null;
function loadTiles(z,lo0,lo1,la0,la1,y0off){return new Promise(res=>{
 const x0=Math.floor(lon2t(lo0,z)),x1=Math.floor(lon2t(lo1,z)),yA=Math.floor(lat2t(la1,z)),yB=Math.floor(lat2t(la0,z));
 const nx=x1-x0+1,ny=yB-yA+1,c=document.createElement('canvas');c.width=nx*256;c.height=ny*256;const g=c.getContext('2d');g.fillStyle='#857c6c';g.fillRect(0,0,c.width,c.height);
 let left=nx*ny,okN=0;const done=()=>{if(--left>0)return;
  const [wx,nz]=toXZ(t2lat(yA,z),t2lon(x0,z)),[ex,sz]=toXZ(t2lat(yB+1,z),t2lon(x1+1,z));
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();
  const m=new THREE.Mesh(new THREE.PlaneGeometry(ex-wx,sz-nz),new THREE.MeshStandardMaterial({map:t,roughness:1,metalness:0,color:0xffffff}));
  m.rotation.x=-Math.PI/2;m.position.set((wx+ex)/2,y0off,(nz+sz)/2);m.receiveShadow=true;S.add(m);
  res({canvas:c,wx,ex,nz,sz,ok:okN})};
 for(let y=yA;y<=yB;y++)for(let x=x0;x<=x1;x++){const im=new Image();im.crossOrigin='anonymous';
  im.onload=()=>{g.drawImage(im,(x-x0)*256,(y-yA)*256);okN++;done()};im.onerror=done;
  im.src=`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`}
})}
W.loadGround=async(onp)=>{
 const wide=loadTiles(15,127.060,127.175,37.215,37.300,-0.08);
 const core=await loadTiles(18,127.1125,127.1268,37.2550,37.2630,-0.02);
 W.sat=core;await wide;return core};
/* 위성사진에서 식생(녹지) 판정 */
W.isGreen=(x,z)=>{const s=W.sat;if(!s||!s.ok)return null;const u=(x-s.wx)/(s.ex-s.wx)*s.canvas.width,v=(z-s.nz)/(s.sz-s.nz)*s.canvas.height;
 if(u<0||v<0||u>=s.canvas.width||v>=s.canvas.height)return null;if(!s.ctx){s.ctx=s.canvas.getContext('2d');s.data=s.ctx.getImageData(0,0,s.canvas.width,s.canvas.height).data}
 const i=((v|0)*s.canvas.width+(u|0))*4,r=s.data[i],gg=s.data[i+1],b=s.data[i+2];return gg>r*1.04&&gg>b*1.02&&gg<170};

/* ---------- OSM 파싱 ---------- */
W.osm={b:[],water:[],wood:[],park:[],road:[],res:[]};
W.parseOSM=(txt)=>{for(const ln of txt.trim().split('\n')){const [k,nm,pts]=ln.split('|');const P=pts.trim().split(' ').map(s=>s.split(',').map(Number));
 if(k==='B')W.osm.b.push({nm,P});else if(k.startsWith('W:'))W.osm.water.push({nm,P,line:true});else if(k==='N:water')W.osm.water.push({nm,P});else if(k==='N:wood')W.osm.wood.push(P);
 else if(k==='A:parking')W.osm.park.push(P);else if(k.startsWith('H:'))W.osm.road.push({t:k.slice(2),P,nm});else if(k==='L:residential')W.osm.res.push(P)}};
const inPoly=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if(((zi>z)!==(zj>z))&&(x<(xj-xi)*(z-zi)/(zj-zi)+xi))c=!c}return c};
W.inPoly=inPoly;
/* 최소 면적 회전 사각형 */
function obb(P){let best=null;for(let i=0;i<P.length-1;i++){const dx=P[i+1][0]-P[i][0],dz=P[i+1][1]-P[i][1];const a=Math.atan2(dz,dx),c=Math.cos(a),s=Math.sin(a);
 let mnu=1e9,mxu=-1e9,mnv=1e9,mxv=-1e9;for(const [x,z] of P){const u=x*c+z*s,v=-x*s+z*c;mnu=Math.min(mnu,u);mxu=Math.max(mxu,u);mnv=Math.min(mnv,v);mxv=Math.max(mxv,v)}
 const ar=(mxu-mnu)*(mxv-mnv);if(!best||ar<best.ar){const cu=(mnu+mxu)/2,cv=(mnv+mxv)/2;best={ar,a,hu:(mxu-mnu)/2,hv:(mxv-mnv)/2,cx:cu*c-cv*s,cz:cu*s+cv*c}}}
 if(best.hv>best.hu){best={...best,a:best.a+Math.PI/2,hu:best.hv,hv:best.hu}}return best}
W.colliders=[];

/* ---------- 지붕 지오메트리 (한옥 팔작/우진각 근사, 처마 곡선·추녀 들림) ---------- */
function hipRoof(o,h0,rh,eave,style){
 const A=o.hu+eave,B=o.hv+eave,rl=Math.max(0.3,A-B*(style==='thatch'?0.95:0.75));
 const pos=[],uv=[],idx=[];const NS=8,NT=5,lift=style==='thatch'?0:Math.min(0.9,B*0.16);
 const prof=t=>style==='thatch'?Math.pow(t,0.62):(t<0.5?Math.pow(t,1.55)*1.0:t);
 function face(p0,p1,r0,r1){ // eave edge p0→p1, ridge edge r0→r1
  const base=pos.length/3;const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);
  for(let j=0;j<=NT;j++){const t=j/NT;for(let i=0;i<=NS;i++){const s=i/NS;
   const ex=p0[0]+(p1[0]-p0[0])*s,ez=p0[1]+(p1[1]-p0[1])*s,rx=r0[0]+(r1[0]-r0[0])*s,rz=r0[1]+(r1[1]-r0[1])*s;
   const x=ex+(rx-ex)*t,z=ez+(rz-ez)*t;const edge=Math.pow(Math.abs(s-.5)*2,3);const y=h0+rh*prof(t)+lift*edge*(1-t)*(1-t);
   pos.push(x,y,z);uv.push(s*L/2.2,t*Math.hypot(rx-ex,rz-ez)/1.4)}}
  for(let j=0;j<NT;j++)for(let i=0;i<NS;i++){const a=base+j*(NS+1)+i,b=a+1,c=a+NS+1,d=c+1;idx.push(a,c,b,b,c,d)}}
 const E=[[-A,-B],[A,-B],[A,B],[-A,B]],Rr=[[-rl,0],[rl,0]];
 face(E[0],E[1],Rr[0],Rr[1]);face(E[2],E[3],Rr[1],Rr[0]);face(E[1],E[2],Rr[1],Rr[1]);face(E[3],E[0],Rr[0],Rr[0]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const c=Math.cos(o.a),s=Math.sin(o.a);const m=new THREE.Matrix4().set(c,0,-s,o.cx, 0,1,0,0, s,0,c,o.cz, 0,0,0,1);
 g.applyMatrix4(m);g.computeVertexNormals();
 const ridge=style==='thatch'?null:(()=>{const rg=new THREE.BoxGeometry(rl*2+0.6,0.32,0.42);rg.translate(0,h0+rh+0.1,0);rg.applyMatrix4(m);return rg})();
 return {g,ridge}}

/* ---------- 건물 생성 ---------- */
const buckets={};function push(mt,g){(buckets[mt]=buckets[mt]||[]).push(g)}
function extrude(P,h,y0=0){const sh=new THREE.Shape(P.map(([x,z])=>new THREE.Vector2(x,-z)));const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y0,0);return g}
function zoneOf(x,z){if(x>=-45&&x<=175&&z>=-125&&z<=80)return 'sang';if(x>=180&&x<=430&&z>=-25&&z<=150)return 'nori';if(x>=170&&x<=780&&z>=-500&&z<-25)return 'min';if(x>=-50&&x<=780&&z>=-500&&z<=160)return 'park';return 'out'}
W.zoneOf=zoneOf;
function facadeWalls(o,H,key){const c=Math.cos(o.a),s=Math.sin(o.a);const L=(x,z)=>[c*x-s*z+o.cx,s*x+c*z+o.cz];
 const P=[L(-o.hu,-o.hv),L(o.hu,-o.hv),L(o.hu,o.hv),L(-o.hu,o.hv)];const pos=[],uv=[],idx=[];
 for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4];const len=Math.hypot(b[0]-a[0],b[1]-a[1]);const n=Math.max(1,Math.round(len/(H*2.24)));const k=pos.length/3;
  pos.push(a[0],0,a[1],b[0],0,b[1],b[0],H,b[1],a[0],H,a[1]);uv.push(0,0,n,0,n,1,0,1);idx.push(k,k+2,k+1,k,k+3,k+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();push(key,g)}
W.buildBuildings=()=>{
 for(const b of W.osm.b){const P=b.P;if(P.length<4)continue;const o=obb(P);const area=o.hu*o.hv*4;const cx=o.cx,cz=o.cz;const zn=zoneOf(cx,cz);
  if(b.nm!=='입구')W.colliders.push(o);
  if(b.nm==='입구'||b.nm==='매표소')continue; // 별도 상세 모델
  if(zn==='out'&&area>350&&!/국악당|문화의전당/.test(b.nm)){const h=8+Math.min(18,area/90);push('wModern',extrude(P,h));push('roofFlat',extrude(P,0.4,h));continue}
  /* 놀이마을: 놀이기구 위치에 걸친 OSM 도형은 기구 자체이므로 건물로 만들지 않음(실사 기구 스프라이트로 대체) */
  if(zn==='nori'){const rides=(window.KFV_PLACES||[]).filter(q=>q[0]==='ATTRACTION'&&!/귀신전|전설의고향/.test(q[1])).map(q=>toXZ(q[2],q[3]));if(rides.some(([rx,rz])=>inPoly(rx,rz,P)||Math.hypot(rx-cx,rz-cz)<Math.max(o.hu,o.hv)+3)){W.colliders.pop();continue}}
  if(b.nm==='컨벤션센터'){push('wModern',extrude(P,9));push('roofFlat',extrude(P,0.6,9));continue}
  const thatch=zn==='min'&&area<140&&rnd()<0.55;const wallH=thatch?2.5:(area>500?4.6:3.3);const base=0.45;
  const shop=W.facadeMats?(window.KFV_PLACES||[]).find(q=>(q[0]==='RESTAURANT'||q[0]==='GIFT_SHOP')&&(()=>{const [qx,qz]=toXZ(q[2],q[3]);if(inPoly(qx,qz,P))return true;const c=Math.cos(o.a),sn=Math.sin(o.a),dx=qx-o.cx,dz=qz-o.cz;return Math.abs(dx*c+dz*sn)<o.hu+3&&Math.abs(-dx*sn+dz*c)<o.hv+3})()):null;
  if(shop){const fk=/편의점/.test(shop[1])?4:/한복/.test(shop[1])?3:shop[0]==='RESTAURANT'?1:2;facadeWalls(o,base+wallH,'facade'+fk)}else{push('stone',extrude(P,base));push(zn==='sang'?'wShop':(thatch?'wMud':(W.houseMats?'house'+(1+((rnd()*W.houseMats.length)|0)):'wPlain')),extrude(P,wallH,base))}
  const rh=thatch?Math.min(2.6,o.hv*0.9+0.8):Math.min(4.2,o.hv*0.75+1.1);
  const r=hipRoof(o,base+wallH-0.15,rh,thatch?0.7:1.15,thatch?'thatch':'tile');push(thatch?'thatch':'tile',r.g);if(r.ridge)push('ridge',r.ridge);
 }
 /* 아파트 단지 (현장 사진 배경의 고층 아파트) */
 for(const P of W.osm.res){let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9;P.forEach(([x,z])=>{mnx=Math.min(mnx,x);mxx=Math.max(mxx,x);mnz=Math.min(mnz,z);mxz=Math.max(mxz,z)});
  let n=0;for(let t=0;t<400&&n<16;t++){const x=mnx+rnd()*(mxx-mnx),z=mnz+rnd()*(mxz-mnz);if(!inPoly(x,z,P))continue;
   const h=45+rnd()*25,a=rnd()<.5?0.3:-0.4;const g=new THREE.BoxGeometry(36,h,14);g.rotateY(a);g.translate(x,h/2,z);push('wApt',g);const r=new THREE.BoxGeometry(36,1.2,14);r.rotateY(a);r.translate(x,h+0.6,z);push('roofFlat',r);n++}}
 for(const k in buckets){const g=THREE.BufferGeometryUtils.mergeBufferGeometries(buckets[k].map(x=>x.index?x.toNonIndexed():x));const m=new THREE.Mesh(g,mat[k]);m.castShadow=k!=='wApt';m.receiveShadow=true;S.add(m)}
};

/* ---------- 물 ---------- */
W.buildWater=()=>{
 for(const w of W.osm.water){if(w.line){const P=w.P.filter(([x,z])=>x>-460&&x<1000&&z<620);if(P.length<2)continue;
   const curve=new THREE.CatmullRomCurve3(P.map(([x,z])=>new THREE.Vector3(x,0,z)));const pts=curve.getSpacedPoints(Math.max(40,P.length*6));const pos=[],idx=[];const wd=w.nm?7:5;
   pts.forEach((p,i)=>{const q=pts[Math.min(i+1,pts.length-1)],r=pts[Math.max(i-1,0)];const dx=q.x-r.x,dz=q.z-r.z,l=Math.hypot(dx,dz)||1;const nx=-dz/l*wd,nz=dx/l*wd;pos.push(p.x+nx,0.05,p.z+nz,p.x-nx,0.05,p.z-nz);if(i>0){const a=i*2;idx.push(a-2,a,a-1,a-1,a,a+1)}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mat.water);m.receiveShadow=true;S.add(m);
   /* 돌 제방 */
   const bank=[];pts.forEach((p,i)=>{if(i%3)return;[-1,1].forEach(sd=>{const q=pts[Math.min(i+1,pts.length-1)],r=pts[Math.max(i-1,0)];const dx=q.x-r.x,dz=q.z-r.z,l=Math.hypot(dx,dz)||1;const bx=new THREE.DodecahedronGeometry(0.7+rnd()*0.5,0);bx.translate(p.x-dz/l*(wd+.4)*sd,0.2,p.z+dx/l*(wd+.4)*sd);bank.push(bx)})});
   if(bank.length){const m2=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(bank),mat.stone);m2.castShadow=m2.receiveShadow=true;S.add(m2)}
  }else{const g=extrude(w.P,0.06);const m=new THREE.Mesh(g,mat.water);S.add(m)}}
};

/* ---------- 나무 (위성사진 녹지 + OSM 숲) ---------- */
function treeTexture(kind){return canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);
 const col=kind==='leaf'?'#5b5048':'#57504a';
 function br(x,y,a,l,wd,d){if(d===0||l<4)return;const x2=x+Math.cos(a)*l,y2=y-Math.sin(a)*l;g.strokeStyle=col;g.lineWidth=wd;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();
  const n=d>3?3:2;for(let i=0;i<n;i++)br(x2,y2,a+(Math.random()-.5)*1.3,l*(0.62+Math.random()*.18),wd*0.66,d-1)}
 br(w/2,h,Math.PI/2,h*0.3,10,7);
 if(kind==='leaf'){for(let i=0;i<900;i++){const a=Math.random()*Math.PI,r=Math.random()*w*0.42;const x=w/2+Math.cos(a)*r*1.1,y=h*0.42-Math.sin(a)*r*0.75+h*0.15;g.fillStyle=`rgba(${105+Math.random()*45|0},${62+Math.random()*28|0},${40+Math.random()*20|0},.7)`;g.fillRect(x,y,3,3)}}
})}
W.buildTrees=()=>{
 const bare=treeTexture('bare'),leaf=treeTexture('leaf');
 const mk=(t)=>new THREE.MeshStandardMaterial({map:t,alphaTest:0.35,side:THREE.DoubleSide,roughness:1});
 const cross=new THREE.PlaneGeometry(1,1);cross.translate(0,0.5,0);const c2=cross.clone().rotateY(Math.PI/2);const crossG=THREE.BufferGeometryUtils.mergeBufferGeometries([cross,c2]);
 const pineG=(()=>{const a=new THREE.ConeGeometry(0.42,0.55,7);a.translate(0,0.55,0);const b=new THREE.ConeGeometry(0.34,0.45,7);b.translate(0,0.8,0);const c=new THREE.ConeGeometry(0.22,0.35,7);c.translate(0,1.0,0);const t=new THREE.CylinderGeometry(0.04,0.06,0.35,5);t.translate(0,0.17,0);return THREE.BufferGeometryUtils.mergeBufferGeometries([a,b,c,t])})();
 const pts={bare:[],leaf:[],pine:[]};
 const blocked=(x,z)=>{for(const o of W.colliders){const dx=x-o.cx,dz=z-o.cz;if(Math.abs(dx)>40||Math.abs(dz)>40)continue;const c=Math.cos(o.a),s=Math.sin(o.a);const u=dx*c+dz*s,v=-dx*s+dz*c;if(Math.abs(u)<o.hu+2.2&&Math.abs(v)<o.hv+2.2)return true}return false};
 for(let x=-480;x<=980;x+=8.5)for(let z=-560;z<=620;z+=8.5){const jx=x+(rnd()-.5)*6,jz=z+(rnd()-.5)*6;if(W.clear&&W.clear.some(([cx,cz])=>Math.hypot(jx-cx,jz-cz)<11))continue;
  let g=W.isGreen(jx,jz);const inWood=W.osm.wood.some(P=>inPoly(jx,jz,P));if(g===null)g=inWood&&rnd()<.6;if(!g&&!inWood)continue;if(!g&&inWood&&rnd()<.5)continue;
  const zn=zoneOf(jx,jz);if(zn==='nori'&&rnd()<.6)continue;if(W.osm.park.some(P=>inPoly(jx,jz,P)))continue;if(blocked(jx,jz))continue;
  const r=rnd();const k=r<0.32?'pine':r<0.44?'leaf':'bare';if(k==='pine'&&zn==='sang')continue;if(k!=='pine'&&zn!=='out'&&W.parkTreeSpots){W.parkTreeSpots.push([jx,jz,8+rnd()*8]);continue}pts[k].push([jx,jz,k==='pine'?6+rnd()*6:8+rnd()*8])}
 if(W.treeSprites&&W.treeSprites(pts)){W.treeCount=pts.bare.length+pts.leaf.length+pts.pine.length;return}
 const dummy=new THREE.Object3D();
 for(const k of ['bare','leaf','pine']){const arr=pts[k];if(!arr.length)continue;const im=new THREE.InstancedMesh(k==='pine'?pineG:crossG,k==='pine'?M({color:0x34492f,roughness:1}):mk(k==='leaf'?leaf:bare),arr.length);
  arr.forEach(([x,z,h],i)=>{const s=k==='pine'?h*0.9:h;dummy.position.set(x,0,z);dummy.rotation.y=rnd()*6.28;dummy.scale.set(k==='pine'?s*0.8:s*0.9,s,k==='pine'?s*0.8:s*0.9);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix)});
  im.castShadow=true;im.receiveShadow=k==='pine';S.add(im)}
 W.treeCount=pts.bare.length+pts.leaf.length+pts.pine.length;
};

/* ---------- 텍스트 간판 ---------- */
W.signTex=(text,sub,bg='#3a2416',fg='#f4e7c8',w=512,h=128)=>canvasTex(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='#c9a35a';g.lineWidth=6;g.strokeRect(6,6,w-12,h-12);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 let fs=sub?52:60;g.font=`700 ${fs}px "Gowun Batang","Noto Serif KR",serif`;while(g.measureText(text).width>w-40&&fs>20){fs-=4;g.font=`700 ${fs}px "Gowun Batang",serif`}g.fillText(text,w/2,sub?h*0.42:h/2);
 if(sub){g.font='500 22px "Noto Sans KR",sans-serif';g.fillText(sub,w/2,h*0.8)}});
function box(w,h,d,m,x,y,z,p){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(p||S).add(o);return o}
function cyl(r1,r2,h,m,x,y,z,p,seg=12){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.castShadow=true;(p||S).add(o);return o}
W.box=box;W.cyl=cyl;
function lantern(x,y,z,p,s=1){const g=new THREE.Group();const a=M({color:0xd8392b,emissive:0xff4a20,emissiveIntensity:0}),b=M({color:0x2a4aa0,emissive:0x3a5cff,emissiveIntensity:0});W.glow.push(a,b);
 cyl(.17*s,.17*s,.24*s,a,0,.12*s,0,g,10);cyl(.17*s,.17*s,.24*s,b,0,-.12*s,0,g,10);g.position.set(x,y,z);(p||S).add(g);return g}
W.lantern=lantern;
/* 한옥 지붕 소형 (부스·게이트 등) */
function smallRoof(w,d,h,m,p,y,noRidge){const o={cx:0,cz:0,a:0,hu:w/2,hv:d/2};const r=hipRoof(o,y,h,0.35,'tile');const mm=new THREE.Mesh(r.g,m);mm.castShadow=true;p.add(mm);if(r.ridge&&!noRidge){const rr=new THREE.Mesh(r.ridge,mat.ridge);p.add(rr)}return mm}
W.smallRoof=smallRoof;

/* ---------- 정문(대관문)·매표소·안내판 — 현장 사진 기준 ---------- */
W.buildEntrance=()=>{
 /* 입구 footprint (-9,-3)(-2,1)(2,-4)(-6,-9) → 중심 (-3.75,-3.75), 방향 */
 const g=new THREE.Group();g.position.set(-3.7,0,-3.8);g.rotation.y=-Math.atan2(4,7);S.add(g);
 const Wd=19,D=4.6,H=4.3;
 box(Wd+2,.3,D+3,mat.stone,0,.15,0,g);
 [-Wd/2+.4,-4.3,-2.3,2.3,4.3,Wd/2-.4].forEach(x=>[-D/2+.3,D/2-.3].forEach(z=>box(.46,H,.46,mat.wood,x,H/2+.3,z,g)));
 box(Wd,1.0,D,mat.wood,0,H-.2,0,g);
 [-7.1,7.1].forEach(x=>{box(4.6,H-1.3,D-1.2,M({color:0x3d2a1d}),x,(H-1.3)/2+.3,0,g)});
 const r=hipRoof({cx:0,cz:0,a:0,hu:Wd/2,hv:D/2},H+.3,2.7,1.5,'tile');const rm=new THREE.Mesh(r.g,mat.tile);rm.castShadow=true;g.add(rm);g.add(new THREE.Mesh(r.ridge,mat.ridge));
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.0),new THREE.MeshStandardMaterial({map:W.signTex('大觀門',null,'#efe6d2','#1d1a16'),roughness:.8}));sg.position.set(0,H-.3,D/2+.02);g.add(sg);
 const sg2=sg.clone();sg2.position.z=-D/2-.02;sg2.rotation.y=Math.PI;g.add(sg2);
 const vt=canvasTex(64,320,(c,w,h)=>{c.fillStyle='#1d1a16';c.fillRect(0,0,w,h);c.fillStyle='#f3ead6';c.font='700 48px "Gowun Batang",serif';c.textAlign='center';['韓','國','民','俗','村'].forEach((t,i)=>c.fillText(t,w/2,56+i*58))});
 const vs=new THREE.Mesh(new THREE.PlaneGeometry(.55,2.6),new THREE.MeshStandardMaterial({map:vt}));vs.position.set(2.55,2.3,D/2+.26);g.add(vs);
 [-Wd/2+.4,Wd/2-.4].forEach(x=>{cyl(.36,.36,1.5,M({color:0xe2b23a}),x,2.6,D/2-.3,g);cyl(.36,.36,1.3,M({color:0xd3324a}),x,1.2,D/2-.3,g)});
 /* 지붕 위 철제 장식 프레임 (겨울 시즌) */
 const wire=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(4.6,7.4,2.2,4,3,true)),new THREE.LineBasicMaterial({color:0xe8dcb8}));wire.rotation.y=Math.PI/4;wire.scale.set(1.25,1,.42);wire.position.set(0,H+4.2,0);g.add(wire);
 /* 눈꽃 장식 */
 for(let i=0;i<22;i++){const f=new THREE.Mesh(new THREE.CircleGeometry(.22,6),M({color:0xf0f2f5,emissive:0xffffff,emissiveIntensity:0,side:THREE.DoubleSide}));W.glow.push(f.material);f.position.set(-Wd/2+1+i*(Wd-2)/21,H-.9,D/2+.6);g.add(f)}
 /* 온라인 예매 QR 입간판 · 차단봉 */
 [-3.3,3.3].forEach(x=>{box(.7,1.2,.05,M({color:0xffffff}),x,1.05,D/2+1.6,g)});
 for(let i=0;i<5;i++)cyl(.04,.04,1,mat.metal,5+i*1.2,.8,D/2+2.4,g,6);
 W.gate=g;
 /* 매표소: footprint (3,-3)(-1,2)(18,17)(22,12) */
 const t=new THREE.Group();t.position.set(10.5,0,7);t.rotation.y=-Math.atan2(15,15);S.add(t);
 box(21,3.2,5,mat.wShop,0,1.9,0,t);box(21,.4,5.6,mat.stone,0,.2,0,t);smallRoof(21,5,1.8,mat.tile,t,3.4);
 const ts=new THREE.Mesh(new THREE.PlaneGeometry(4,.8),new THREE.MeshStandardMaterial({map:W.signTex('매표소','TICKET',)}));ts.position.set(0,2.9,2.53);t.add(ts);
 for(let i=0;i<5;i++){const wm=mat.glowWin.clone();W.glow.push(wm);box(2.2,1.2,.05,wm,-8+i*4,1.8,2.52,t)}
};

/* ---------- 고래등 AI 체험관: 관광안내소(상가마을 4호) 옆 차양 아래 7.5m × 2.4m ---------- */
W.boothGroups=[];
W.buildBooths=(B)=>{
 /* 안내소 건물 OSM: (-28,-14)(-11,-4)(-8,-9)(-26,-19) — 남동쪽 긴 면을 따라 배치 */
 const p0=[-28,-14],p1=[-11,-4],ctr=[-18,-11.5];const mid=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2];let ox=mid[0]-ctr[0],oz=mid[1]-ctr[1];const ol=Math.hypot(ox,oz);ox/=ol;oz/=ol;
 const zone=new THREE.Group();zone.position.set(mid[0]+ox*1.6,0,mid[1]+oz*1.6);zone.rotation.y=Math.atan2(ox,oz);S.add(zone);W.boothZone=zone;
 /* zone 로컬: x=길이방향, z=+ 바깥쪽(정면) */
 const aw=M({color:0xe9e1cf,transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false});
 const a=box(7.5,.05,2.4,aw,0,2.475,0,zone);a.castShadow=false;
 [-3.72,3.72].forEach(x=>cyl(.05,.05,2.45,mat.metal,x,1.225,1.17,zone,8));box(7.5,.1,.04,M({color:0x233a6b}),0,2.42,1.2,zone);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(7.5,2.4),M({color:0xefe6d4,transparent:true,opacity:.35}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.03,0);zone.add(fl);
 let x0=-3.75;B.forEach((b,i)=>{const w=b.w,cx=x0+w/2;x0+=w;const g=new THREE.Group();g.position.set(cx,0,-0.2);zone.add(g);const acc=M({color:b.col});
  const side=new THREE.MeshStandardMaterial({map:minhwa(i,b.col),roughness:.8});
  box(w-.04,.08,1.6,mat.woodL,0,.04,0,g);
  [-1,1].forEach(sd=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.05,2.05,1.5),[side,side,mat.plaster,mat.plaster,mat.plaster,mat.plaster]);p.position.set(sd*(w/2-.05),1.1,-.05);p.castShadow=p.receiveShadow=true;g.add(p)});
  box(w-.1,2.05,.05,side,0,1.1,-.78,g);box(w,.06,1.6,mat.plaster,0,2.15,0,g);
  [-1,1].forEach(sd=>{box(.12,2.25,.12,mat.wood,sd*(w/2-.06),1.12,.8,g);box(.12,2.25,.12,mat.wood,sd*(w/2-.06),1.12,-.74,g)});
  box(w,.32,.14,acc,0,2.04,.8,g);smallRoof(w-.2,1.5,.16,mat.tile,g,2.18,true);
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w-.2,1.75),.3),new THREE.MeshStandardMaterial({map:W.signTex(b.ko,b.en,b.col),emissive:0xffffff,emissiveIntensity:0}));W.glow.push(sm.material);sm.position.set(0,2.08,.88);g.add(sm);
  const cur=M({color:b.col,side:THREE.DoubleSide,transparent:true,opacity:.92});if(w>=2){[-1,1].forEach(sd=>box(w/2-.25,1.15,.03,cur,sd*(w/4+.05),1.38,.78,g))}else box(w-.3,.55,.03,cur,0,1.65,.78,g);
  const scr=M({color:0x111111,emissive:0x7ec8ff,emissiveIntensity:.25});W.glow.push(scr);box(.5,1.5,.4,mat.dark,0,.8,-.35,g);box(.36,.55,.02,scr,0,1.15,-.14,g);
  const L=new THREE.PointLight(0xffd9a0,0,3.4,2);L.position.set(0,1.9,.2);g.add(L);g.userData={booth:i,light:L};g.traverse(m=>{if(m.isMesh)m.userData.booth=i});W.boothGroups.push(g)});
 const wp=new THREE.Vector3();zone.getWorldPosition(wp);W.boothPos=wp;W.boothFront=new THREE.Vector3(ox,0,oz);
};
function minhwa(seed,accent){return canvasTex(256,512,(g,w,h)=>{g.fillStyle='#efe3c6';g.fillRect(0,0,w,h);g.fillStyle=accent;g.fillRect(0,0,w,14);g.fillRect(0,h-14,w,14);
 g.fillStyle='#c6372b';g.beginPath();g.arc(seed%2?70:186,120,26,0,7);g.fill();
 ['#7aa39a','#3f7a72','#24504d'].forEach((c,k)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=8)g.lineTo(x,h*0.42+k*70+Math.sin(x/38+seed+k*2)*40-Math.abs(Math.sin(x/90+k))*60);g.lineTo(w,h);g.fill()});
 g.strokeStyle='#efe3c6';g.lineWidth=3;for(let i=0;i<5;i++){g.beginPath();for(let x=0;x<=w;x+=6)g.lineTo(x,h-60+i*9+Math.sin(x/14+i)*4);g.stroke()}
 g.strokeStyle=accent;g.lineWidth=6;g.strokeRect(9,9,w-18,h-18)})}

/* ---------- 놀이기구 (공식 좌표 · 동작) ---------- */
W.anim=[];
W.buildRides=(P)=>{
 const at=(name)=>{const p=P.find(q=>q[1]===name);return p?toXZ(p[2],p[3]):null};
 const paint=(c)=>M({color:c,roughness:.55,metalness:.15});
 /* 바이킹 */
 let p=at('바이킹');if(p){const g=new THREE.Group();g.position.set(p[0],0,p[1]);S.add(g);
  [-1,1].forEach(s=>{const a=box(.5,14,.5,paint(0x2d4f8e),s*5,6.8,2.2,g);a.rotation.z=s*0.33;const b=box(.5,14,.5,paint(0x2d4f8e),s*5,6.8,-2.2,g);b.rotation.z=s*0.33});
  box(1,1,6,mat.metal,0,13.4,0,g);const piv=new THREE.Group();piv.position.y=13.4;g.add(piv);
  const hull=new THREE.Group();hull.position.y=-10;piv.add(hull);const sh=new THREE.Shape();sh.moveTo(-8,0);sh.quadraticCurveTo(0,-4.5,8,0);sh.lineTo(8.6,2.2);sh.lineTo(-8.6,2.2);sh.closePath();
  const hg=new THREE.ExtrudeGeometry(sh,{depth:3.6,bevelEnabled:false});hg.translate(0,0,-1.8);const hm=new THREE.Mesh(hg,paint(0x8a3b22));hm.castShadow=true;hull.add(hm);
  [-1,1].forEach(s=>{const arm=box(.35,10,.35,mat.metal,s*1.5,5,0,hull)});box(2,6,.2,paint(0xe0b04a),8.2,3.6,0,hull);
  W.anim.push(t=>{piv.rotation.z=Math.sin(t*0.9)*0.95})}
 /* 회전목마 */
 p=at('회전목마');if(p){const g=new THREE.Group();g.position.set(p[0],0,p[1]);S.add(g);cyl(7,7,.5,paint(0xd9c7a0),0,.25,0,g,32);cyl(.5,.5,6,mat.gold,0,3,0,g);
  const top=new THREE.Mesh(new THREE.ConeGeometry(7.6,2.6,24),paint(0xb43b3b));top.position.y=6.6;top.castShadow=true;g.add(top);const rot=new THREE.Group();g.add(rot);
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;const pole=cyl(.05,.05,5,mat.gold,Math.cos(a)*5.2,3,Math.sin(a)*5.2,rot,6);const horse=box(.35,.8,1.3,paint(i%2?0xffffff:0xe8c9a6),Math.cos(a)*5.2,1.8,Math.sin(a)*5.2,rot);horse.rotation.y=-a;horse.userData.ph=i}
  W.anim.push(t=>{rot.rotation.y=t*0.45;rot.children.forEach((c,i)=>{if(c.geometry.type==='BoxGeometry')c.position.y=1.8+Math.sin(t*2+i)*0.3})})}
 /* 드롭앤트위스트 17m */
 p=at('드롭앤트위스트');if(p){const g=new THREE.Group();g.position.set(p[0],0,p[1]);S.add(g);cyl(.8,1,19,paint(0xe7e3db),0,9.5,0,g,16);cyl(1.6,1.6,.6,paint(0xd94b2b),0,19.2,0,g,16);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.2,.45,10,24),paint(0xe0a92a));ring.rotation.x=Math.PI/2;g.add(ring);
  W.anim.push(t=>{const c=(t*0.18)%1;ring.position.y=c<0.55?1.5+c/0.55*15:c<0.65?16.5:16.5-(c-0.65)/0.1*15;if(ring.position.y<1.5)ring.position.y=1.5;ring.rotation.z=t*0.6})}
 /* 드롭앤트위스트 미니 */
 p=at('드롭앤트위스트 미니');if(p){const g=new THREE.Group();g.position.set(p[0],0,p[1]);S.add(g);cyl(.35,.45,8,paint(0x63a6d9),0,4,0,g,12);const r=new THREE.Mesh(new THREE.TorusGeometry(1.2,.3,8,18),paint(0xf2c84b));r.rotation.x=Math.PI/2;g.add(r);W.anim.push(t=>{r.position.y=1.2+Math.abs(Math.sin(t*0.7))*5.5})}
 /* 매직티컵 */
 p=at('매직티컵');if(p){const g=new THREE.Group();g.position.set(p[0],0,p[1]);S.add(g);cyl(7,7,.3,paint(0xc9b28d),0,.15,0,g,32);const rot=new THREE.Group();g.add(rot);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const cup=new THREE.Mesh(new THREE.CylinderGeometry(1.1,.8,1,16,1,true),new THREE.MeshStandardMaterial({color:[0xe76f8a,0x7cc4e8,0xf2c84b,0x8fd18a,0xc69be8,0xf29a5c][i],side:THREE.DoubleSide,roughness:.5}));cup.position.set(Math.cos(a)*4.3,.85,Math.sin(a)*4.3);cup.castShadow=true;rot.add(cup)}
  W.anim.push(t=>{rot.rotation.y=t*0.5;rot.children.forEach((c,i)=>c.rotation.y=t*(1+i*.2))})}
 /* 범퍼카 */
 p=at('범퍼카');if(p){const g=new THREE.Group();g.position.set(p[0],0,p[1]);S.add(g);box(18,.25,12,paint(0x55595e),0,.12,0,g);for(let i=0;i<6;i++)cyl(.15,.15,4.6,mat.metal,-8.6+i*3.44,2.4,-5.8,g,6);box(18.6,.4,12.6,paint(0xd94b2b),0,4.8,0,g).material.transparent=false;
  const cars=[];for(let i=0;i<7;i++){const c=box(1.4,.6,1,paint([0xe23b3b,0x2f7de2,0xf2c84b,0x35b36a,0xe27b2f,0x9b59b6,0x1abc9c][i]),0,.55,0,g);cars.push(c)}
  W.anim.push(t=>cars.forEach((c,i)=>{c.position.x=Math.sin(t*0.6+i*1.7)*6.5;c.position.z=Math.cos(t*0.45+i*2.3)*4;c.rotation.y=t*0.6+i}))}
 /* 크레이지스윙 */
 p=at('크레이지스윙');if(p){const g=new THREE.Group();g.position.set(p[0],0,p[1]);S.add(g);cyl(.6,.9,14,paint(0x7a4fb3),0,7,0,g,12);const hub=new THREE.Group();hub.position.y=13;g.add(hub);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const arm=new THREE.Group();arm.rotation.y=a;hub.add(arm);const ch=new THREE.Group();ch.position.x=3;arm.add(ch);const rope=cyl(.03,.03,6,mat.metal,0,-3,0,ch,4);box(.5,.1,.5,paint(0xf2c84b),0,-6,0,ch);arm.userData.ch=ch}
  W.anim.push(t=>{hub.rotation.y=t*0.9;hub.children.forEach(a=>a.userData.ch.rotation.z=0.55+Math.sin(t*0.3)*0.1)})}
 /* 바운스스핀 */
 p=at('바운스스핀');if(p){const g=new THREE.Group();g.position.set(p[0],0,p[1]);S.add(g);cyl(4.5,4.5,.3,paint(0xb5d36a),0,.15,0,g,24);const rot=new THREE.Group();g.add(rot);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;box(1.1,.6,.8,paint(0xe26a3b),Math.cos(a)*3.2,.6,Math.sin(a)*3.2,rot)}W.anim.push(t=>{rot.rotation.y=t*0.8;rot.position.y=Math.abs(Math.sin(t*3))*0.3})}
 /* 미니바이킹 */
 p=at('미니바이킹');if(p){const g=new THREE.Group();g.position.set(p[0],0,p[1]);S.add(g);[-1,1].forEach(s=>box(.25,6,.25,paint(0x2d8e6e),s*2.2,3,0,g));const piv=new THREE.Group();piv.position.y=5.8;g.add(piv);box(4,1.2,1.6,paint(0xd9a03a),0,-4.3,0,piv);W.anim.push(t=>piv.rotation.z=Math.sin(t*1.2)*0.7)}
 /* 패밀리코스터 (동계운휴: 정지) */
 p=at('패밀리코스터');if(p){const pts=[];for(let i=0;i<=60;i++){const a=i/60*Math.PI*2;pts.push(new THREE.Vector3(p[0]+Math.cos(a)*22,3+Math.sin(a*2)*2.5+(Math.cos(a)>0.6?3:0),p[1]+Math.sin(a)*12))}
  const cv=new THREE.CatmullRomCurve3(pts,true);const tube=new THREE.Mesh(new THREE.TubeGeometry(cv,240,.25,6,true),paint(0xd9442b));tube.castShadow=true;S.add(tube);
  for(let i=0;i<30;i++){const q=cv.getPoint(i/30);cyl(.12,.12,q.y,mat.metal,q.x,q.y/2,q.z,S,5)}}
 /* 순환열차 (동계운휴) */
 p=at('순환열차');if(p){const g=new THREE.Group();g.position.set(p[0],0,p[1]);S.add(g);const tr=new THREE.Mesh(new THREE.TorusGeometry(10,.12,4,60),mat.metal);tr.rotation.x=Math.PI/2;tr.position.y=.15;g.add(tr);for(let i=0;i<4;i++){const a=i*0.16;box(2,1.4,1.2,paint(i?0x2f7de2:0xd23b3b),Math.cos(a)*10,.8,Math.sin(a)*10,g).rotation.y=-a}}
 /* 보트라이드 연못 */
 p=at('보트라이드');if(p){const m=new THREE.Mesh(new THREE.CircleGeometry(9,32),mat.water);m.rotation.x=-Math.PI/2;m.position.set(p[0],.06,p[1]);S.add(m)}
 /* 귀신전·전설의고향: 으스스한 한옥 */
 ['귀신전','전설의고향'].forEach((n,k)=>{const q=at(n);if(!q)return;const g=new THREE.Group();g.position.set(q[0]+(k?6:-6),0,q[1]);S.add(g);box(10,4,7,M({color:0x3b2f2a}),0,2,0,g);smallRoof(10,7,2.2,mat.tile,g,4);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.8),new THREE.MeshStandardMaterial({map:W.signTex(n,null,'#160d0d','#e8d2c4')}));s.position.set(0,3.4,3.52);g.add(s)});
};

/* ---------- 장소별 간판·초롱 (공식 좌표) ---------- */
W.buildSigns=(P,name)=>{
 for(const p of P){if(!['RESTAURANT','GIFT_SHOP','EXPERIENCE_EXHIBITION','PERFORMANCE','PHOTO_ZONE'].includes(p[0]))continue;const [x,z]=toXZ(p[2],p[3]);const g=new THREE.Group();g.position.set(x+1.2,0,z+1.2);g.rotation.y=rnd()*Math.PI*2;S.add(g);
  cyl(.06,.08,2.4,mat.wood,-.9,1.2,0,g,6);cyl(.06,.08,2.4,mat.wood,.9,1.2,0,g,6);const sm=new THREE.Mesh(new THREE.PlaneGeometry(2,.5),new THREE.MeshStandardMaterial({map:W.signTex(name(p[1]),null),side:THREE.DoubleSide}));sm.position.y=2.15;g.add(sm);
  lantern(-1.05,1.95,0,g,.9);lantern(1.05,1.95,0,g,.9)}
};

/* ---------- 오색 종이등 · 청사초롱 (상가마을, 현장 사진 기준) ---------- */
W.buildLanterns=()=>{const cols=[[0xf2f2f2,0xd23a8a],[0xf2f2f2,0x1f8f9a],[0xe85a4f,0x4caf6a],[0xf2d34a,0x2c8cd1],[0xf2f2f2,0x7a7fd6]];
 for(let i=0;i<70;i++){const x=10+rnd()*150,z=-110+rnd()*120;if(W.colliders.some(o=>Math.abs(x-o.cx)<o.hu+1&&Math.abs(z-o.cz)<o.hv+1))continue;const c=cols[i%5];const g=new THREE.Group();g.position.set(x,4+rnd()*2,z);g.rotation.set(0,rnd()*6,(rnd()-.5)*.3);S.add(g);
  box(.4,.5,.4,M({color:c[0]}),0,.25,0,g);box(.4,.5,.4,M({color:c[1]}),0,-.25,0,g)}};

/* ---------- 방문객 (겨울 옷차림) ---------- */
W.buildPeople=(spots)=>{const N=160;const body=new THREE.CylinderGeometry(.21,.24,1.15,8);body.translate(0,.95,0);const head=new THREE.SphereGeometry(.13,10,8);head.translate(0,1.68,0);const leg=new THREE.CylinderGeometry(.16,.14,.45,6);leg.translate(0,.22,0);
 const g=THREE.BufferGeometryUtils.mergeBufferGeometries([body,head,leg]);const cols=[0x1d2330,0x2b2f38,0xd8d2c6,0x7a2f2f,0x3d4d63,0x111111,0x5b4a3c,0xe6e2da,0x2f5b4a];
 const im=new THREE.InstancedMesh(g,M({roughness:.85}),N);im.castShadow=true;const col=new THREE.Color();const st=[];
 for(let i=0;i<N;i++){const s=spots[(rnd()*spots.length)|0];const p={x:s[0]+(rnd()-.5)*12,z:s[1]+(rnd()-.5)*12,t:null,sp:.9+rnd()*.6,wait:rnd()*5};st.push(p);col.setHex(cols[i%cols.length]);im.setColorAt(i,col)}
 S.add(im);const d=new THREE.Object3D();
 W.anim.push((t,dt)=>{for(let i=0;i<N;i++){const p=st[i];if(p.wait>0){p.wait-=dt}else{if(!p.t){const s=spots[(rnd()*spots.length)|0];const near=Math.hypot(s[0]-p.x,s[1]-p.z)<90;p.t=near?[s[0]+(rnd()-.5)*10,s[1]+(rnd()-.5)*10]:[p.x+(rnd()-.5)*30,p.z+(rnd()-.5)*30]}
  const dx=p.t[0]-p.x,dz=p.t[1]-p.z,l=Math.hypot(dx,dz);if(l<.5){p.t=null;p.wait=2+rnd()*8}else{p.x+=dx/l*p.sp*dt;p.z+=dz/l*p.sp*dt;p.r=Math.atan2(dx,dz)}}
  d.position.set(p.x,0,p.z);d.rotation.y=p.r||0;d.updateMatrix();im.setMatrixAt(i,d.matrix)}im.instanceMatrix.needsUpdate=true})};

/* ---------- 주차장 차량 ---------- */
W.buildCars=()=>{const g=new THREE.BoxGeometry(1.8,1.4,4.4);g.translate(0,.75,0);const pts=[];for(const P of W.osm.park){let n=0;for(let t=0;t<1600&&n<220;t++){const x=-430+rnd()*520,z=-80+rnd()*390;if(inPoly(x,z,P)&&rnd()<.55){pts.push([x,z]);n++}}}
 const im=new THREE.InstancedMesh(g,M({roughness:.4,metalness:.3}),pts.length);const d=new THREE.Object3D(),c=new THREE.Color();const cs=[0xffffff,0x222222,0x9aa0a6,0x2c3e50,0xc0392b,0xe5e5e5];
 pts.forEach(([x,z],i)=>{d.position.set(x,0,z);d.rotation.y=0.45+(rnd()<.5?0:Math.PI);d.updateMatrix();im.setMatrixAt(i,d.matrix);c.setHex(cs[i%6]);im.setColorAt(i,c)});im.castShadow=true;S.add(im)};

/* ---------- 눈 ---------- */
const snowN=5000,sg=new THREE.BufferGeometry(),sp=new Float32Array(snowN*3);for(let i=0;i<snowN;i++){sp[i*3]=(Math.random()-.5)*160;sp[i*3+1]=Math.random()*60;sp[i*3+2]=(Math.random()-.5)*160}
sg.setAttribute('position',new THREE.BufferAttribute(sp,3));const snow=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.18,transparent:true,opacity:.9,depthWrite:false}));snow.visible=false;S.add(snow);
W.setSnow=v=>{snow.visible=v};

/* ---------- 낮 / 밤 ---------- */
W.night=false;const starG=new THREE.BufferGeometry(),stp=[];for(let i=0;i<1500;i++){const v=new THREE.Vector3().setFromSphericalCoords(3000,Math.random()*1.4,Math.random()*6.28);stp.push(v.x,Math.abs(v.y),v.z)}starG.setAttribute('position',new THREE.Float32BufferAttribute(stp,3));
const stars=new THREE.Points(starG,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false}));stars.visible=false;S.add(stars);
const nightLights=[];
W.setNight=n=>{W.night=n;sky.visible=!n;stars.visible=n;S.background=n?new THREE.Color(0x0b1222):null;S.fog.color.set(n?0x0b1222:0xb9c3c9);
 hemi.intensity=n?0.08:0.55;sun.intensity=n?0.12:2.1;sun.color.set(n?0x8fa6ff:0xfff1dc);R.toneMappingExposure=n?0.9:0.62;
 W.glow.forEach(m=>m.emissiveIntensity=n?1.4:(m.emissiveMap?0.2:0));mat.glowWin.emissiveIntensity=n?1.2:0;
 W.boothGroups.forEach(g=>g.userData.light.intensity=n?2.4:0);nightLights.forEach(l=>l.intensity=n?1.6:0)};
W.addNightLight=(x,z)=>{const L=new THREE.PointLight(0xffc070,0,26,2);L.position.set(x,5,z);S.add(L);nightLights.push(L)};

/* ---------- 프레임 ---------- */
W.update=(t,dt)=>{W.anim.forEach(f=>f(t,dt));
 const tg=W.focus||C.position;sun.position.set(tg.x+sunDir.x*300,sunDir.y*300,tg.z+sunDir.z*300);sun.target.position.set(tg.x,0,tg.z);
 if(snow.visible){const a=sg.attributes.position.array;for(let i=0;i<snowN;i++){a[i*3+1]-=dt*(1.5+(i%7)*.2);a[i*3]+=Math.sin(t+i)*dt*.3;if(a[i*3+1]<0)a[i*3+1]=60}sg.attributes.position.needsUpdate=true;snow.position.set(C.position.x,0,C.position.z)}};
W.resize=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()};
})();
