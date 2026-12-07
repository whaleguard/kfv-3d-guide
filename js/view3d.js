/* 3D 모드 (world.js 위에서 동작) */
window.V3D=(function(){
const V={};let W,C,O,host,labels,ctx,places,running=false,mode='orbit',tw=null,inited=false;
const look={yaw:0,pitch:0},keys={},joy={x:0,y:0};
const GATE={x:-3.7,z:-3.8,ry:-Math.atan2(4,7)};
const gN=()=>({x:Math.sin(GATE.ry),z:Math.cos(GATE.ry)});
function views(){const n=gN(),px=-n.z,pz=n.x;return{
 all:[[-160,300,320],[300,0,-120]],start:[[-95,62,118],[40,0,-45]],start_m:[[-70,92,150],[25,0,-35]],
 gate:[[GATE.x+n.x*24+px*4,4.2,GATE.z+n.z*24+pz*4],[GATE.x,3.2,GATE.z]],
 sang:[[20,26,40],[70,0,-40]],
 min:[[400,45,-150],[470,0,-235]],
 nori:[[250,40,130],[300,0,55]],
 jang:[[640,40,-120],[705,0,-200]],
 booth:null}}
function size(){const r=host.getBoundingClientRect();return [Math.max(1,r.width),Math.max(1,r.height)]}
function resize(){const [w,h]=size();W.renderer.setSize(w,h,false);W.renderer.domElement.style.width=w+'px';W.renderer.domElement.style.height=h+'px';C.aspect=w/h;C.updateProjectionMatrix()}
V.init=async function(o){ctx=o;host=o.host;labels=o.labels;places=o.places;W=window.WORLD;C=W.camera;
 host.appendChild(W.renderer.domElement);O=new THREE.OrbitControls(C,W.renderer.domElement);O.enableDamping=true;O.dampingFactor=.08;O.maxPolarAngle=Math.PI*.48;O.minDistance=4;O.maxDistance=1400;O.screenSpacePanning=false;
 resize();addEventListener('resize',()=>{if(running)resize()});
 W.toXZ=W.toXZ||((la,ln)=>[(ln-127.116586)*Math.cos(37.258115*Math.PI/180)*111320,(37.258115-la)*110950]);
 const osm=await fetch('data/osm.txt').then(r=>r.text());W.parseOSM(osm);
 try{await W.loadGround()}catch(e){console.warn(e)}
 if(W.applyReal)W.applyReal();if(W.buildRealGround)try{W.buildRealGround()}catch(e){console.warn('ground',e)}
 W.buildBuildings();W.buildWater();W.buildEntrance();W.buildBooths(o.I.booths);
 W.buildRides(KFV_PLACES);W.buildSigns(KFV_PLACES,t=>t.replace(/ \(.+\)$/,''));W.buildLanterns();
 const pts=places.filter(p=>p.type!=='CONVENIENCE_FACILITY'&&p.type!=='GROUP_EXPERIENCE').map(p=>W.toXZ(p.lat,p.lng));
 const n=gN();for(let k=-2;k<=34;k+=2)pts.push([GATE.x+n.x*k,GATE.z+n.z*k]);[[0,0],[-15,-10],[10,5]].forEach(q=>pts.push(q));
 W.clear=pts;W.parkTreeSpots=[];W.buildTrees();try{addPlaza()}catch(e){console.warn('plaza',e)}W.buildCars&&W.buildCars();
 const spots=pts.filter(q=>W.zoneOf(q[0],q[1])!=='out');for(let i=0;i<20;i++)spots.push([20+i*4,-30+(i%5)*6]);if(!(W.buildPeopleReal&&W.buildPeopleReal()))W.buildPeople(spots);
 [[30,-30],[90,-50],[130,-70],[60,-10],[290,40],[400,-240],[700,-190],[-20,10]].forEach(([x,z])=>W.addNightLight(x,z));
 buildLabels();bindInput();inited=true;go('all',true)};
/* 상가마을 광장: 실제 보행면(네이버 지도 바탕 격자)에만 보도블록 · 고목 · 원형 화단 · 색동 천등 (현장 사진 p01~p20, GPT 분석 사양) */
function addPlaza(){const RG=window.KFV_ROUTE;if(!RG)return;const S=W.scene;const KX=Math.cos(37.258115*Math.PI/180)*111320,KZ=110950,NT=2**RG.z;
 const COST=new Uint8Array(RG.w*RG.h);{const cm={a:1,b:2,c:3,e:6,d:8,'#':0};let k=0;RG.rle.replace(/([a-e#])(\d*)/g,(_,c,n)=>{n=n?+n:1;COST.fill(cm[c],k,k+n);k+=n})}
 const tx=l=>(l+180)/360*NT,ty=a=>{const r=a*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*NT};
 const cellAt=(x,z)=>{const la=37.258115-z/KZ,ln=127.116586+x/KX;const cx=Math.floor(((tx(ln)-RG.ix0)*256-RG.ox)/RG.cell),cy=Math.floor(((ty(la)-RG.iy0)*256-RG.oy)/RG.cell);if(cx<0||cy<0||cx>=RG.w||cy>=RG.h)return 0;return COST[cy*RG.w+cx]};
 /* 보도블록 텍스처 (2m 반복, 블록 약 22cm, 줄눈) */
 const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d');const n=9,bs=512/n;const base=[[0x68,0x64,0x60],[0x77,0x71,0x6a],[0x50,0x4d,0x49],[0x6e,0x69,0x63]];
 g.fillStyle='#3e3b37';g.fillRect(0,0,512,512);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const c=base[(Math.random()*base.length)|0],v=1+(Math.random()-.5)*.16;g.fillStyle=`rgb(${c[0]*v|0},${c[1]*v|0},${c[2]*v|0})`;g.fillRect(i*bs+2,j*bs+2,bs-4,bs-4);
  for(let k=0;k<14;k++){g.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},0,.035)`;g.fillRect(i*bs+2+Math.random()*(bs-8),j*bs+2+Math.random()*(bs-8),3,3)}}
 const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.encoding=THREE.sRGBEncoding;tex.anisotropy=8;
 const X0=-30,X1=200,Z0=-130,Z1=30,st=1.9;const pos=[],uv=[],idx=[];let vi=0;const walk=[];
 for(let z=Z0;z<Z1;z+=st){let run=null;for(let x=X0;x<=X1;x+=st){const ok=x<X1&&cellAt(x+st/2,z+st/2)===1;if(ok){walk.push([x+st/2,z+st/2]);if(!run)run=x}else if(run!==null){const a=run,b=x;pos.push(a,0.04,z,b,0.04,z,b,0.04,z+st,a,0.04,z+st);uv.push(a/2,-z/2,b/2,-z/2,b/2,-(z+st)/2,a/2,-(z+st)/2);idx.push(vi,vi+2,vi+1,vi,vi+3,vi+2);vi+=4;run=null}}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 /* 바닥은 real.js(buildRealGround)에서 */
 /* 고목: 광장 보행면 위 건물에서 떨어진 자리 */
 const blockedB=(x,z,m)=>W.colliders.some(o=>{const dx=x-o.cx,dz=z-o.cz;if(Math.abs(dx)>40||Math.abs(dz)>40)return false;const c=Math.cos(o.a),s=Math.sin(o.a);return Math.abs(dx*c+dz*s)<o.hu+m&&Math.abs(-dx*s+dz*c)<o.hv+m});
 let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const spots=[];walk.filter(([x,z])=>x>2&&x<130&&z>-95&&z<12).forEach(([x,z])=>{if(R()>.18)return;if(blockedB(x,z,5))return;if(Math.hypot(x+3.7,z+3.8)<16)return;if(spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<17))return;spots.push([x,z])});
 const bark=W.real?W.real.M({map:W.real.tex('bark_d.jpg',[1,3]),normalMap:W.real.tex('bark_n.jpg',[1,3],false),color:0x8a8076,roughness:1}):new THREE.MeshStandardMaterial({color:0x3b342d,roughness:1});const twig=new THREE.MeshStandardMaterial({color:0x2e2924,roughness:1});
 function treeGeo(sd,maxD=5){let s2=sd;const r=()=>(s2=(s2*48271)%2147483647)/2147483647;const parts=[],thin=[];
  function br(p,dir,len,rad,d){const end=p.clone().add(dir.clone().multiplyScalar(len));const c=new THREE.CylinderGeometry(rad*.72,rad,len,d<2?7:5,1,true);c.translate(0,len/2,0);const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize());c.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));c.translate(p.x,p.y,p.z);(d<3?parts:thin).push(c);
   if(d>=maxD||rad<.025)return;const k=d===0?4:3;for(let i=0;i<k;i++){const a=r()*Math.PI*2,t=.35+r()*.5;const nd=new THREE.Vector3(dir.x+Math.cos(a)*t*1.4,dir.y*.75+.25,dir.z+Math.sin(a)*t*1.4).normalize();br(end,nd,len*(.62+r()*.18),rad*.62,d+1)}}
  br(new THREE.Vector3(0,0,0),new THREE.Vector3((r()-.5)*.15,1,(r()-.5)*.15).normalize(),5.2,.42,0);
  return [THREE.BufferGeometryUtils.mergeBufferGeometries(parts),THREE.BufferGeometryUtils.mergeBufferGeometries(thin)]}
 const variants=[treeGeo(11),treeGeo(29),treeGeo(53)];const dummy=new THREE.Object3D();
 const lite=[treeGeo(17,4),treeGeo(41,4)];const park=(W.parkTreeSpots||[]).filter((_,i)=>i%2===0);
 if(W.treeSprites){const allS=spots.map(q=>[q[0],q[1],1.0+R()*.35]);W.treeSprites({pine:[],leaf:[],bare:park.map(([x,z,h])=>[x,z,h])});W.treeSprites({pine:allS.filter((_,i)=>i%4===0).map(([x,z])=>[x,z,8.5]),leaf:[],bare:allS.filter((_,i)=>i%4!==0).map(([x,z,k])=>[x,z,11*k])},true)}
 if(!W.treeSprites)lite.forEach((v,vi)=>{const mine=park.filter((_,i)=>i%2===vi);if(!mine.length)return;const a=new THREE.InstancedMesh(v[0],bark,mine.length),b=new THREE.InstancedMesh(v[1],twig,mine.length);
  mine.forEach(([x,z,h],i)=>{const s=h/13;dummy.position.set(x,0,z);dummy.rotation.set(0,R()*6.28,0);dummy.scale.set(s,s,s);dummy.updateMatrix();a.setMatrixAt(i,dummy.matrix);b.setMatrixAt(i,dummy.matrix)});S.add(a,b)});
 const allT=spots.map(q=>[q[0],q[1],1.0+R()*.35]);
 if(!W.treeSprites)variants.forEach((v,vi)=>{const mine=allT.filter((_,i)=>i%3===vi);if(!mine.length)return;const a=new THREE.InstancedMesh(v[0],bark,mine.length),b=new THREE.InstancedMesh(v[1],twig,mine.length);
  mine.forEach(([x,z,s],i)=>{dummy.position.set(x,0,z);dummy.rotation.set(0,R()*6.28,0);dummy.scale.set(s,s,s);dummy.updateMatrix();a.setMatrixAt(i,dummy.matrix);b.setMatrixAt(i,dummy.matrix)});a.castShadow=b.castShadow=true;S.add(a,b)});
 /* 원형 화단 */
 const ring=new THREE.InstancedMesh(new THREE.TorusGeometry(.95,.09,6,24).rotateX(Math.PI/2).translate(0,.08,0),new THREE.MeshStandardMaterial({color:0x816455,roughness:.9}),spots.length);
 const soil=new THREE.InstancedMesh(new THREE.CircleGeometry(.92,20).rotateX(-Math.PI/2).translate(0,.06,0),new THREE.MeshStandardMaterial({color:0x8f826c,roughness:1}),spots.length);
 spots.forEach(([x,z],i)=>{dummy.position.set(x,0,z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();ring.setMatrixAt(i,dummy.matrix);soil.setMatrixAt(i,dummy.matrix)});S.add(ring,soil);
 /* 색동 천등: 나무 사이에 걸린 세로 직사각형 천 */
 const cols=[0xf1ead8,0xe7a1b8,0x5fb3ad,0x6fae6a,0xc8574d,0xe8c75a];const lg=new THREE.PlaneGeometry(.32,.85);lg.translate(0,-.42,0);
 const cnt=spots.length*7;const lm=new THREE.InstancedMesh(lg,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.9,emissive:0x221a10}),cnt);let li=0;const col=new THREE.Color();
 spots.forEach(([x,z])=>{for(let k=0;k<7;k++){const a=R()*6.28,d=1.5+R()*3.5;dummy.position.set(x+Math.cos(a)*d,4+R()*2.2,z+Math.sin(a)*d);dummy.rotation.set((R()-.5)*.1,R()*6.28,(R()-.5)*.12);dummy.scale.set(1,1,1);dummy.updateMatrix();lm.setMatrixAt(li,dummy.matrix);
  const c1=cols[(R()*cols.length)|0];lm.setColorAt(li,col.setHex(c1));li++}});lm.count=li;S.add(lm);
 W.plazaTrees=spots}
function buildLabels(){labels.innerHTML='';labs=[];
 const zones=[['zone_sang',90,-45],['zone_min',470,-230],['zone_nori',300,60],['zone_jang',705,-200]];
 const zk={zone_sang:'sang',zone_min:'min',zone_nori:'nori',zone_jang:'jang'};zones.forEach(([k,x,z])=>{const el=document.createElement('div');el.className='zl';el.style.pointerEvents='auto';el.style.cursor='pointer';el.onclick=()=>go(zk[k]);labels.appendChild(el);labs.push({el,k,v:new THREE.Vector3(x,14,z),far:true})});
 const pick=places.filter(p=>p.type==='PERFORMANCE'||p.type==='AI_ZONE'||p.t==='관광 안내소'||p.type==='EVENT');const seen={};
 pick.forEach(p=>{const [x,z]=p.type==='AI_ZONE'&&W.boothGroups&&W.boothGroups[1]?(()=>{const v=new THREE.Vector3();W.boothGroups[1].getWorldPosition(v);return [v.x,v.z]})():W.toXZ(p.lat,p.lng);const key=Math.round(x/4)+','+Math.round(z/4);if(seen[key])return;seen[key]=1;
  const el=document.createElement('div');el.className='lm'+(p.type==='AI_ZONE'?' dark':p.type==='EVENT'?' ev':'');el.style.pointerEvents='auto';el.style.cursor='pointer';el.onclick=()=>ctx.onPick(p);labels.appendChild(el);labs.push({el,p,v:new THREE.Vector3(x,p.type==='AI_ZONE'?3.4:7,z)})});
 V.lang()}
V.lang=function(){labs.forEach(l=>{l.el.textContent=l.k?ctx.g(l.k):(l.p.type==='AI_ZONE'?ctx.g('aiTitle').replace(/ \(.*\)|（.*）/,''):l.p.type==='EVENT'?ctx.evLabel(l.p):ctx.nm(l.p.t))})};
const tmp=new THREE.Vector3();
function updLabels(){const [w,h]=size();const high=C.position.y>50;labs.forEach(l=>{tmp.copy(l.v).project(C);const d=C.position.distanceTo(l.v);const off=tmp.z>1||Math.abs(tmp.x)>1.05||Math.abs(tmp.y)>1.05||(l.far&&!high)||(!l.far&&d>(l.p.type==='AI_ZONE'?700:l.p.type==='EVENT'?(mode==='walk'?60:170):(mode==='walk'?45:420)));l.el.style.display=off?'none':'';if(!off)l.el.style.transform=`translate(${(tmp.x+1)/2*w}px,${(1-tmp.y)/2*h}px) ${l.far?'translate(-50%,-50%)':'translate(-50%,calc(-100% - 8px))'}`})}
/* 카메라 */
function flyTo(pos,tgt,ms=1500){if(mode==='walk')setWalk(false);tw={fp:C.position.clone(),ft:O.target.clone(),p:new THREE.Vector3(...pos),t:new THREE.Vector3(...tgt),t0:performance.now(),ms}}
function go(k,instant){let v=views()[k];if(['all','gate','sang','min','nori','jang','start','start_m'].includes(k)){V.zone=['sang','min','nori','jang'].includes(k)?k:'gate';if(ctx&&ctx.onZone)ctx.onZone(V.zone)}if(k==='booth'){const g=W.boothGroups&&W.boothGroups[1];const c=new THREE.Vector3();if(g)g.getWorldPosition(c);const f=W.boothFront||{x:-.5,z:.8};v=[[c.x+f.x*9,2.4,c.z+f.z*9],[c.x,1.4,c.z]]}
 if(!v)return;if(instant){C.position.set(...v[0]);O.target.set(...v[1]);O.update();return}flyTo(v[0],v[1])}
function setWalk(on){mode=on?'walk':'orbit';O.enabled=!on;document.body.classList.toggle('walking',on);
 if(on){const d=new THREE.Vector3();C.getWorldDirection(d);look.yaw=Math.atan2(-d.x,-d.z);look.pitch=0;C.position.y=1.65}else{O.target.set(C.position.x-Math.sin(look.yaw)*10,0,C.position.z-Math.cos(look.yaw)*10);C.position.y=Math.max(C.position.y,20);O.update()}
 document.querySelectorAll('#t3d [data-v="walk"]').forEach(b=>b.classList.toggle('on',on))}
function walkAt(x,z,fx,fz){tw=null;C.position.set(x,1.65,z);setWalk(true);look.yaw=Math.atan2(-(fx-x),-(fz-z))}
V.view=function(k,btn){if(k==='night'){W.setNight(!W.night);btn.classList.toggle('on',W.night);return}if(k==='snow'){const on=!btn.classList.contains('on');W.setSnow(on);btn.classList.toggle('on',on);return}
 if(k==='walk'){if(mode==='walk'){setWalk(false);return}const n=gN();if(C.position.y>60){walkAt(GATE.x+n.x*14,GATE.z+n.z*14,GATE.x-n.x*20,GATE.z-n.z*20)}else{const t=O.target;walkAt(t.x+(C.position.x-t.x)*.15,t.z+(C.position.z-t.z)*.15,t.x,t.z)}return}
 go(k)};
/* 입력 */
function bindInput(){const cv=W.renderer.domElement;let drag=null;
 addEventListener('keydown',e=>{if(!running||e.target.tagName==='INPUT')return;keys[e.code]=true});addEventListener('keyup',e=>keys[e.code]=false);
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY}});
 addEventListener('pointermove',e=>{if(!drag||mode!=='walk')return;look.yaw-=(e.clientX-drag.x)*.004;look.pitch=Math.max(-1.2,Math.min(1.2,look.pitch-(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY});
 addEventListener('pointerup',()=>{drag=null});
 const jb=document.getElementById('joy'),jk=jb.querySelector('i');let jid=null;
 const jm=e=>{const r=jb.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;jk.style.transform=`translate(${x*34}px,${y*34}px)`};
 jb.addEventListener('pointerdown',e=>{jid=e.pointerId;jb.setPointerCapture(jid);jm(e);e.stopPropagation()});jb.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});jb.addEventListener('pointerup',()=>{jid=null;joy.x=joy.y=0;jk.style.transform=''})}
function blocked(x,z){for(const o of W.colliders){const dx=x-o.cx,dz=z-o.cz;if(Math.abs(dx)>50||Math.abs(dz)>50)continue;const c=Math.cos(o.a),s=Math.sin(o.a);if(Math.abs(dx*c+dz*s)<o.hu+.35&&Math.abs(-dx*s+dz*c)<o.hv+.35)return true}return false}
function walkStep(dt){const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
 if(keys.KeyQ)look.yaw+=dt*1.6;if(keys.KeyE)look.yaw-=dt*1.6;const sp=(keys.ShiftLeft?12:(Math.abs(joy.x)+Math.abs(joy.y)>0?5:4))*dt;const sx=-Math.sin(look.yaw),sz=-Math.cos(look.yaw);
 const nx=C.position.x+(sx*f-sz*r)*sp,nz=C.position.z+(sz*f+sx*r)*sp;if(!blocked(nx,C.position.z))C.position.x=nx;if(!blocked(C.position.x,nz))C.position.z=nz;C.position.y=1.65;C.rotation.set(look.pitch,look.yaw,0,'YXZ')}
/* 루프 */
let last=performance.now();
function loop(now){if(!running)return;requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;
 if(tw){const k=Math.min(1,(now-tw.t0)/tw.ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;C.position.lerpVectors(tw.fp,tw.p,e);O.target.lerpVectors(tw.ft,tw.t,e);if(k>=1)tw=null}
 if(mode==='walk')walkStep(dt);else O.update();W.focus=mode==='walk'?C.position:O.target;W.update(now/1000,dt);W.renderer.render(W.scene,C);updLabels()}
V.resume=function(arg){if(!inited)return;running=true;resize();last=performance.now();requestAnimationFrame(loop);if(arg==='booth')go('booth');else if(arg==='start')go(innerWidth<innerHeight?'start_m':'start',true);else if(arg)go(arg)};
V.pause=function(){running=false;if(mode==='walk')setWalk(false)};
V.go=go;V.walkAt=walkAt;
V.enter=function(k){k=k||V.zone||'gate';if(k==='gate'||!views()[k]){const n=gN();walkAt(GATE.x+n.x*16,GATE.z+n.z*16,GATE.x-n.x*20,GATE.z-n.z*20);return}
 const v=views()[k];const t={x:v[1][0],z:v[1][2]};let dx=v[1][0]-v[0][0],dz=v[1][2]-v[0][2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
 /* 구역 중심 근처의 실제 보행로 칸을 찾아 그 위에 선다 */
 let best=null,bd=1e9;for(let r=0;r<70;r+=2)for(let a=0;a<6.28;a+=.3){const x=t.x-dx*12+Math.cos(a)*r,z=t.z-dz*12+Math.sin(a)*r;const c=W.cellAt?W.cellAt(x,z):1;if((c===1||c===2)&&!blocked(x,z)){const d=r;if(d<bd){bd=d;best={x,z}}}if(best&&r>bd+4)break}
 if(!best)best={x:t.x-dx*12,z:t.z-dz*12};walkAt(best.x,best.z,best.x+dx*20,best.z+dz*20)};
V.exitWalk=function(){setWalk(false);go(innerWidth<innerHeight?'start_m':'start')};
/* 장소 포커스 · 3D 길안내 */
V.focus=function(lat,lng){const [x,z]=W.toXZ(lat,lng);flyTo([x-28,34,z+40],[x,0,z])};
let routeObj=null;
V.clearRoute=function(){if(routeObj){W.scene.remove(routeObj);routeObj.traverse(o=>{if(o.geometry)o.geometry.dispose()});routeObj=null}};
V.showRoute=function(ll){V.clearRoute();const pts=ll.map(([la,ln])=>{const [x,z]=W.toXZ(la,ln);return new THREE.Vector3(x,.6,z)});if(pts.length<2)return;
 const g=new THREE.Group();const curve=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.2);const n=Math.max(60,pts.length*8);
 const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,n,1.3,8,false),new THREE.MeshBasicMaterial({color:0x1fbf6f,transparent:true,opacity:.92,depthTest:true}));g.add(tube);
 const glow=new THREE.Mesh(new THREE.TubeGeometry(curve,n,2.4,8,false),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false}));g.add(glow);
 const pin=(v,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,7,16),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85}));m.position.set(v.x,3.5,v.z);g.add(m);const b=new THREE.Mesh(new THREE.SphereGeometry(1.6,16,12),new THREE.MeshBasicMaterial({color:c}));b.position.set(v.x,7.6,v.z);g.add(b)};
 pin(pts[0],0x2f6bff);pin(pts[pts.length-1],0xd9483b);W.scene.add(g);routeObj=g;
 const box=new THREE.Box3().setFromPoints(pts);const c=box.getCenter(new THREE.Vector3());const sz=box.getSize(new THREE.Vector3());const d=Math.max(60,Math.max(sz.x,sz.z)*1.1);
 flyTo([c.x-d*.35,d*.75,c.z+d*.55],[c.x,0,c.z],1800)};

return V})();
