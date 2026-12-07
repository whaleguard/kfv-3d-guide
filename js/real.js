/* 실사 재질 · 바닥 · 조명 (GPT 생성 파사드/기와 + Poly Haven CC0 실사 스캔 텍스처) */
(function(){
const W=window.WORLD,S=W.scene,R=W.renderer;const TL=new THREE.TextureLoader();
const aniso=R.capabilities.getMaxAnisotropy();
function tex(n,rep,srgb=true){const t=TL.load('tex/'+n);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=aniso;return t}
const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.92,metalness:0},o));
W.real={tex,M};W.hasGiwa=true;W.hasPaver=true;
/* 재질 교체: buildBuildings 전에 호출 */
W.applyReal=function(){const m=W.mat;
 /* 실사 점포 파사드: 실제 공식 매장이 있는 건물에만 업종에 맞춰 적용 (world.js) */ W.facadeMats=[1,2,3,4].map(i=>{const t=tex('facade'+i+'.jpg');t.wrapT=THREE.ClampToEdgeWrapping;const mm=M({map:t,roughness:.75,side:THREE.DoubleSide,emissive:0x2a1a08,emissiveMap:t,emissiveIntensity:.18});m['facade'+i]=mm;W.glow.push(mm);return mm});
 const roofT=tex(W.hasGiwa?'giwa.jpg':'roof_d.jpg');const roofN=tex('roof_n.jpg',null,false);
 m.tile=M({map:roofT,normalMap:W.hasGiwa?null:roofN,color:W.hasGiwa?0xffffff:0x9aa2a6,roughness:.82});
 m.thatch=M({map:tex('thatch_d.jpg'),normalMap:tex('thatch_n.jpg',null,false),color:0xd2b27c,roughness:1});
 m.stone=M({map:tex('stone_d.jpg',[.5,.5]),normalMap:tex('stone_n.jpg',[.5,.5],false),color:0xb8b2a6});
 m.ridge=M({color:0x2f3438,roughness:.7});
 if(W.houseTex){W.houseMats=W.houseTex.map((f,i)=>{const t=tex(f);t.wrapT=THREE.ClampToEdgeWrapping;const mm=M({map:t,roughness:.85});m['house'+(i+1)]=mm;return mm})}
 /* 흐린 12월 하늘 · 부드러운 빛 (사진 p01~p20) */
 R.toneMappingExposure=1.0;S.fog.color.set(0xd3d8dc);S.fog.density=0.00045;
 S.children.forEach(o=>{if(o.isHemisphereLight){o.color.set(0xe9edf0);o.groundColor.set(0x7d7466);o.intensity=1.05}if(o.isDirectionalLight){o.intensity=1.05;o.color.set(0xf4f1ea);o.shadow.radius=4}})};
/* 보행 격자 기반 실사 바닥: 상가 광장=보도블록, 길=흙길, 녹지=낙엽 바닥 */
W.buildRealGround=function(){const RG=window.KFV_ROUTE;if(!RG)return;const KX=Math.cos(37.258115*Math.PI/180)*111320,KZ=110950,NT=2**RG.z;
 const COST=new Uint8Array(RG.w*RG.h);{const cm={a:1,b:2,c:3,e:6,d:8,'#':0};let k=0;RG.rle.replace(/([a-e#])(\d*)/g,(_,c,n)=>{n=n?+n:1;COST.fill(cm[c],k,k+n);k+=n})}
 const tx=l=>(l+180)/360*NT,ty=a=>{const r=a*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*NT};
 const cellAt=(x,z)=>{const la=37.258115-z/KZ,ln=127.116586+x/KX;const cx=Math.floor(((tx(ln)-RG.ix0)*256-RG.ox)/RG.cell),cy=Math.floor(((ty(la)-RG.iy0)*256-RG.oy)/RG.cell);if(cx<0||cy<0||cx>=RG.w||cy>=RG.h)return -1;return COST[cy*RG.w+cx]};
 const cls=(x,z)=>{const c=cellAt(x,z);if(c===1||c===2)return W.zoneOf(x,z)==='sang'||(x>-40&&x<40&&z>-40&&z<40)?'pave':'dirt';if(c===3||c===6||c===8)return 'leaf';return null};
 const X0=-70,X1=900,Z0=-560,Z1=200,st=1.9,buf={pave:[],dirt:[],leaf:[]};
 const push=(k,a,b,z)=>{const B=buf[k];B.push([a,b,z])};
 for(let z=Z0;z<Z1;z+=st){let cur=null,run=0;for(let x=X0;x<=X1;x+=st){const k=x<X1?cls(x+st/2,z+st/2):null;if(k!==cur){if(cur)push(cur,run,x,z);cur=k;run=x}}}
 const sc={pave:2.0,dirt:4,leaf:6},y={pave:.05,dirt:.04,leaf:.035};
 const mats={pave:M({map:tex(W.hasPaver?'paver.jpg':'pavers_d.jpg'),normalMap:W.hasPaver?null:tex('pavers_n.jpg',null,false),roughness:.95,color:W.hasPaver?0xffffff:0xb9b1a6}),
  dirt:M({map:tex('dirt_d.jpg'),normalMap:tex('dirt_n.jpg',null,false),color:0xd8cfb9,roughness:1}),
  leaf:M({map:tex('grass_d.jpg'),color:0x76724f,roughness:1})};
 for(const k in buf){const pos=[],uv=[],idx=[];let vi=0;const s=sc[k];buf[k].forEach(([a,b,z])=>{const h=y[k];pos.push(a,h,z,b,h,z,b,h,z+st,a,h,z+st);uv.push(a/s,-z/s,b/s,-z/s,b/s,-(z+st)/s,a/s,-(z+st)/s);idx.push(vi,vi+2,vi+1,vi,vi+3,vi+2);vi+=4});
  if(!vi)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const mm=mats[k];mm.polygonOffset=true;mm.polygonOffsetFactor=k==='pave'?-3:-2;const me=new THREE.Mesh(g,mm);me.receiveShadow=true;S.add(me)}
 {const bt=tex('grass_d.jpg',[(X1-X0)/6,(Z1-Z0)/6]);const bm=M({map:bt,color:0x6d6b4b,roughness:1});const bp=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0+60,Z1-Z0+60),bm);bp.rotation.x=-Math.PI/2;bp.position.set((X0+X1)/2,0.005,(Z0+Z1)/2);bp.receiveShadow=true;S.add(bp);if(W.anim)W.anim.push(()=>{bp.visible=W.camera.position.y<45})}
 W.cellAt=cellAt};


/* 지곡천(네이버 지도 수계 추출) + 돌 제방 + 돌다리 */
W.buildWater=function(){const D=window.KFV_WATER;if(!D)return;
 const wm=new THREE.MeshStandardMaterial({color:0x0b1716,roughness:.35,metalness:0,transparent:true,opacity:.97});
 const shapes=D.polys.map(P=>{const sh=new THREE.Shape();P.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));return sh});
 const g=new THREE.ShapeGeometry(shapes);g.rotateX(-Math.PI/2);const wmesh=new THREE.Mesh(g,wm);wmesh.position.y=.09;wmesh.receiveShadow=true;S.add(wmesh);W.waterMesh=wmesh;
 /* 바닥(물속) 어두운 면 */
 const g2=g.clone();const bed=new THREE.Mesh(g2,new THREE.MeshStandardMaterial({color:0x2c3a34,roughness:1}));bed.position.y=.02;S.add(bed);
 /* 제방 돌 */
 const st=[];D.polys.forEach(P=>{for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const n=Math.max(1,Math.round(L/1.3));for(let k=0;k<n;k++){const t=k/n;st.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}});
 if(st.length){const sg=new THREE.DodecahedronGeometry(.55,0);const sm=new THREE.InstancedMesh(sg,M({normalMap:tex('stone_n.jpg',[1,1],false),color:0x46443f,roughness:1}),st.length);const d=new THREE.Object3D();let sd=3;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  st.forEach(([x,z],i)=>{d.position.set(x,.18,z);d.rotation.set(R()*3,R()*3,R()*3);const s=.7+R()*.7;d.scale.set(s,s*.7,s);d.updateMatrix();sm.setMatrixAt(i,d.matrix)});sm.castShadow=sm.receiveShadow=true;S.add(sm)}
 /* 돌다리 */
 const smat=M({normalMap:tex('stone_n.jpg',[2,1],false),color:0x5a5751,roughness:1});
 W.bridges=[];D.bridges.forEach(b=>{const dx=b.b[0]-b.a[0],dz=b.b[1]-b.a[1];const L=Math.hypot(dx,dz)+4,w=Math.max(3,b.w);const grp=new THREE.Group();grp.position.set(b.c[0],0,b.c[1]);grp.rotation.y=-Math.atan2(dz,dx);S.add(grp);
  const deck=new THREE.Mesh(new THREE.BoxGeometry(L,.32,w),smat);deck.position.y=.42;deck.castShadow=deck.receiveShadow=true;grp.add(deck);
  for(let x=-L/2+1;x<=L/2-1;x+=Math.max(2.4,L/8)){const pier=new THREE.Mesh(new THREE.BoxGeometry(.7,.45,w*.9),smat);pier.position.set(x,.2,0);grp.add(pier)}
  [-1,1].forEach(sd=>{const n=Math.max(3,Math.round(L/1.6));for(let k=0;k<=n;k++){const post=new THREE.Mesh(new THREE.BoxGeometry(.24,.62,.24),smat);post.position.set(-L/2+.4+(L-.8)*k/n,.89,sd*(w/2-.15));post.castShadow=true;grp.add(post)}
   const rail=new THREE.Mesh(new THREE.BoxGeometry(L-.6,.14,.2),smat);rail.position.set(0,1.1,sd*(w/2-.15));grp.add(rail)});
  W.bridges.push(grp)});
};

/* 놀이기구: GPT 실사 컷아웃 스프라이트(실제 위치·실제 크기 비율) — 기존 단순 도형 대체 */
W.RIDES={'회전목마':['carousel',9,1.042],'바이킹':['viking',15,.948],'범퍼카':['bumper',8,1.509],'크레이지스윙':['swing',13,1.016],'드롭앤트위스트':['drop',22,.367],'매직티컵':['teacup',6.5,1.069],'바운스스핀':['bounce',6.5,1.406],
 '미니바이킹':['miniviking',7,1],'드롭앤트위스트 미니':['dropmini',9,.5],'패밀리코스터':['coaster',8,1.6],'순환열차':['train',4.2,1.8],'보트라이드':['boat',4.5,1.6],'귀신전':['ghost',9,1.2],'전설의고향':['legend',9,1.2]};
W.buildRides=function(P){const AR=window.KFV_RIDE_AR||{};
 for(const p of P){if(p[0]!=='ATTRACTION')continue;const r=W.RIDES[p[1]];if(!r)continue;const [k,h]=r;const ar=AR[k];if(!ar)continue;
  const [x,z]=W.toXZ(p[2],p[3]);const t=TL.load('tex/rides/'+k+'.webp');t.encoding=THREE.sRGBEncoding;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,alphaTest:.5,transparent:false,fog:true}));sp.center.set(.5,0);sp.scale.set(h*ar,h,1);sp.position.set(x,.05,z);S.add(sp)}
};

/* AI 체험 부스: GPT 실사 부스 정면 이미지로 교체 (그시절 사진관·사주관상·손금·미러포토) */
(function(){const ob=W.buildBooths;W.buildBooths=function(B){ob(B);const keys={days:'booth_days',face:'booth_face',palm:'booth_palm',mirror:'booth_mirror'};const H=2.4;
 const side=M({color:0x3b2a1e,roughness:.8});
 (W.boothGroups||[]).forEach((g,i)=>{const b=B[i];const k=keys[b.k];if(!k)return;const w=b.w;
  g.children.slice().forEach(c=>{if(c.isMesh&&c.position.y>.1)c.visible=false});
  const t=TL.load('tex/rides/'+k+'.webp');t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
  const fm=new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.7,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.12,side:THREE.DoubleSide});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w,H),fm);f.position.set(0,H/2+.05,.8);g.add(f);
  [-1,1].forEach(sd=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.08,H*.82,1.5),side);p.position.set(sd*(w/2-.06),H*.41+.05,.05);p.castShadow=true;g.add(p)});
  const back=new THREE.Mesh(new THREE.BoxGeometry(w,H*.82,.08),side);back.position.set(0,H*.41+.05,-.7);g.add(back);
  const top=new THREE.Mesh(new THREE.BoxGeometry(w,.08,1.5),side);top.position.set(0,H*.82+.05,.05);g.add(top);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(w*.46,H*.085),new THREE.MeshStandardMaterial({map:W.signTex(b.ko,null,'#5a3a22','#f6e7c4',512,112),emissive:0xffffff,emissiveIntensity:.08}));sg.position.set(0,H*.835+.05,.81);g.add(sg);
 })}})();
/* 주차장 상자 차량 제거(비현실적) */
W.buildCars=function(){};
W.buildLanterns=function(){};
/* 걸을 때 카메라 바로 앞 사람 숨김 */
(function nearHide(){requestAnimationFrame(nearHide);const c=W.camera,P=W.ppl;if(!c||!P)return;const walk=c.position.y<6;for(const sp of P){const d=(sp.position.x-c.position.x)**2+(sp.position.z-c.position.z)**2;sp.visible=!walk||d>12}})();
/* 나무: GPT 실사 컷아웃(소나무·느티·감·대나무·향나무)을 3면 교차 평면 인스턴스로 */
W.TREES={pine0:.657,pine1:.921,pine2:.744,zel0:.451,zel1:.587,persim:.786,bamboo:.748,juniper:.623};
W.treeSprites=function(pts,keepWalk){const T=W.TREES,planes=[];for(let i=0;i<3;i++){const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);g.rotateY(i*Math.PI/3);planes.push(g)}
 const G=THREE.BufferGeometryUtils.mergeBufferGeometries(planes);const groups={};
 let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const put=(n,x,z,h)=>{if(W.cellAt&&!keepWalk){const c=W.cellAt(x,z);if(c===1||c===2||c===0)return}(groups[n]=groups[n]||[]).push([x,z,h])};
 pts.pine.forEach(([x,z,h])=>{const r=R();put(r<.45?'pine0':r<.85?'pine2':'juniper',x,z,h*1.15)});
 pts.bare.forEach(([x,z,h])=>{const r=R();put(r<.45?'zel0':r<.85?'zel1':'persim',x,z,h)});
 pts.leaf.forEach(([x,z,h])=>{const r=R();put(r<.4?'bamboo':'juniper',x,z,h*.7)});
 const d=new THREE.Object3D();
 for(const n in groups){const arr=groups[n],ar=T[n];const t=TL.load('tex/trees/'+n+'.webp');t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
  const m=new THREE.MeshLambertMaterial({map:t,alphaTest:.45,side:THREE.DoubleSide,color:0xe8e8e8,emissive:0x333333,emissiveMap:t});
  const im=new THREE.InstancedMesh(G,m,arr.length);arr.forEach(([x,z,h],i)=>{d.position.set(x,0,z);d.rotation.y=R()*6.28;d.scale.set(h*ar,h,h*ar);d.updateMatrix();im.setMatrixAt(i,d.matrix)});
  im.castShadow=true;S.add(im)}
 return true};
/* 사람: GPT 실사 컷아웃 스프라이트 (관람객·귀신·행상·퍼레이드) */
W.buildPeopleReal=function(){const MF=window.KFV_PEOPLE;if(!MF||!W.cellAt)return false;const cache={};
 const mat=f=>{if(!cache[f]){const t=TL.load('tex/people/'+f);t.encoding=THREE.sRGBEncoding;cache[f]=new THREE.SpriteMaterial({map:t,alphaTest:.5,transparent:false,fog:true})}return cache[f]};
 let seed=99;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const mk=(it,x,z,h)=>{const sp=new THREE.Sprite(mat(it.f));const H=(h||it.h||1.7);sp.scale.set(H*it.ar,H,1);sp.center.set(.5,0);sp.position.set(x,0.05,z);S.add(sp);(W.ppl=W.ppl||[]).push(sp);return sp};
 const okCell=(x,z)=>{const c=W.cellAt(x,z);return c===1||c===2};
 const pick=(zone,n,list,near)=>{let k=0,t=0;const out=[];while(k<n&&t<n*400){t++;let x,z;if(near){const q=near[(R()*near.length)|0];x=q[0]+(R()-.5)*24;z=q[1]+(R()-.5)*24}else{x=zone[0]+R()*(zone[1]-zone[0]);z=zone[2]+R()*(zone[3]-zone[2])}
   if(!okCell(x,z))continue;if(out.some(o=>Math.hypot(o[0]-x,o[1]-z)<2.2))continue;out.push([x,z]);k++}return out};
 const V=MF.visitors||[];let vi=0;const nextV=()=>V[(vi++)%V.length];
 /* 관람객 110명 내외: 상가 45 · 민속 40 · 놀이 25 */
 [[[-20,170,-120,40],70],[[200,780,-480,-30],55],[[180,430,-20,150],35]].forEach(([zn,n])=>pick(zn,n).forEach(([x,z],i)=>{const it=nextV();const sp=mk(it,x,z,it.h);if(i%3===0){const a=R()*6.28,dx=Math.cos(a),dz=Math.sin(a),L=4+R()*6;if(okCell(x+dx*L,z+dz*L)&&okCell(x-dx*L,z-dz*L)){const ph=R()*6.28,spd=.08+R()*.06;W.anim.push(t=>{const k=Math.sin(t*spd+ph);sp.position.x=x+dx*L*k;sp.position.z=z+dz*L*k})}}}));
 /* 정문 광장·매표소 앞 */
 pick(null,30,null,[[-4,-4],[-10,6],[4,-14],[-16,-8]]).forEach(([x,z])=>{const it=nextV();mk(it,x,z,it.h)});
 /* 귀신·조선 캐릭터: 귀신전·전설의고향 주변 + 관아 */
 const ghostNear=(window.KFV_PLACES||[]).filter(p=>/귀신전|전설의고향|관아|저승/.test(p[1])).map(p=>W.toXZ(p[2],p[3]));
 [0,1].forEach(()=>(MF.ghosts||[]).forEach((it,i)=>pick(null,1,null,ghostNear.length?ghostNear:[[300,0]]).forEach(([x,z])=>mk(it,x,z,it.h))));
 /* 행상: 장터·상가 */
 const market=[[705,-200],[60,-40],[100,-60]];[0,1].forEach(()=>(MF.peddlers||[]).forEach(it=>pick(null,1,null,market).forEach(([x,z])=>mk(it,x,z,it.h))));
 /* 퍼레이드(농악): 상가 큰길을 천천히 행진 */
 const PR=MF.parade||[];if(PR.length){const path=[[0,-6],[30,-20],[60,-35],[95,-50],[130,-62],[160,-70]];const L=[];for(let i=1;i<path.length;i++)L.push(Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));const tot=L.reduce((a,b)=>a+b,0);
  const at=d=>{d=((d%tot)+tot)%tot;for(let i=0;i<L.length;i++){if(d<=L[i]){const t=d/L[i];return [path[i][0]+(path[i+1][0]-path[i][0])*t,path[i][1]+(path[i+1][1]-path[i][1])*t]}d-=L[i]}return path[path.length-1]};
  const troupe=[];for(let k=0;k<Math.max(10,PR.length);k++){const it=PR[k%PR.length];troupe.push({sp:mk(it,0,0,it.h),off:k*2.6,side:(k%2?1.1:-1.1)})}
  W.anim.push((t)=>{troupe.forEach(o=>{const d=t*0.9-o.off;const [x,z]=at(d);const [x2,z2]=at(d+.5);const nx=-(z2-z),nz=x2-x,l=Math.hypot(nx,nz)||1;o.sp.position.set(x+nx/l*o.side,0.05+Math.abs(Math.sin(t*5+o.off))*0.05,z+nz/l*o.side)})})}
 return true};


/* ---------- 민속 소품 (GPT 시트) ---------- */
W.PROPS={jars:[1.387,1.0],jige:[.671,1.6],cart:[1.724,1.4],straw:[1.299,1.2],wood:[.941,1.3],well:[.887,2.4],sotdae:[.232,3.5],jangseung:[.602,2.6]};
W.buildProps=function(){if(!W.cellAt||W._props)return;W._props=1;const cache={};
 const mat=n=>{if(!cache[n]){const t=TL.load('tex/props/'+n+'.webp');t.encoding=THREE.sRGBEncoding;cache[n]=new THREE.SpriteMaterial({map:t,alphaTest:.5,transparent:false,fog:true})}return cache[n]};
 let seed=4242;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const walk=(x,z)=>{const c=W.cellAt(x,z);return c===1||c===2};
 const edge=(x,z)=>{const c=W.cellAt(x,z);if(!(c===3||c===6||c===8))return false;for(const[dx,dz]of[[2,0],[-2,0],[0,2],[0,-2]])if(walk(x+dx,z+dz))return true;return false};
 const used=[];const far=(x,z,d)=>used.every(u=>(u[0]-x)**2+(u[1]-z)**2>d*d);
 const put=(n,x,z)=>{const[ar,h0]=W.PROPS[n];const h=h0*(.9+R()*.2);const sp=new THREE.Sprite(mat(n));sp.center.set(.5,0);sp.scale.set(h*ar,h,1);sp.position.set(x,.03,z);S.add(sp);used.push([x,z])};
 const cand=[];for(let x=175;x<=775;x+=3)for(let z=-495;z<-28;z+=3){const jx=x+R()*2-1,jz=z+R()*2-1;if(edge(jx,jz))cand.push([jx,jz])}
 for(let i=cand.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]]}
 const bag=['jars','jars','jars','straw','straw','wood','wood','jige','cart','well','sotdae','jangseung'];let n=0;
 for(const[x,z]of cand){if(n>=140)break;const k=bag[n%bag.length];const gap=(k==='well'||k==='jangseung'||k==='sotdae')?25:7;if(!far(x,z,gap))continue;
  if(k==='jangseung'){put(k,x,z);put(k,x+1.1,z+.2)}else put(k,x,z);n++}
 /* 상가·광장 쪽 장독 몇 개 */
 let m=0;for(let x=-40;x<=170&&m<12;x+=4)for(let z=-120;z<=75&&m<12;z+=4){if(R()<.15&&edge(x,z)&&far(x,z,14)){put(R()<.6?'jars':'straw',x,z);m++}}
 W.propCount=used.length};
(function(){const ob=W.buildPeopleReal;W.buildPeopleReal=function(){try{W.buildProps()}catch(e){console.warn('props',e)}return ob.apply(this,arguments)}})();

})();
