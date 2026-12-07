/* 실사 재질 · 바닥 · 조명 (GPT 생성 파사드/기와 + Poly Haven CC0 실사 스캔 텍스처) */
(function(){
const W=window.WORLD,S=W.scene,R=W.renderer;const TL=new THREE.TextureLoader();
const aniso=R.capabilities.getMaxAnisotropy();
function tex(n,rep,srgb=true){const t=TL.load('tex/'+n);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=aniso;return t}
const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.92,metalness:0},o));
W.real={tex,M};W.hasGiwa=true;W.hasPaver=true;
/* 재질 교체: buildBuildings 전에 호출 */
W.applyReal=function(){const m=W.mat;
 W.facadeMats=[1,2,3,4].map(i=>{const t=tex('facade'+i+'.jpg');t.wrapT=THREE.ClampToEdgeWrapping;const mm=M({map:t,roughness:.75,side:THREE.DoubleSide,emissive:0x2a1a08,emissiveMap:t,emissiveIntensity:.18});m['facade'+i]=mm;W.glow.push(mm);return mm});
 const roofT=tex(W.hasGiwa?'giwa.jpg':'roof_d.jpg');const roofN=tex('roof_n.jpg',null,false);
 m.tile=M({map:roofT,normalMap:W.hasGiwa?null:roofN,color:W.hasGiwa?0xffffff:0x9aa2a6,roughness:.82});
 m.thatch=M({map:tex('thatch_d.jpg'),normalMap:tex('thatch_n.jpg',null,false),color:0xd2b27c,roughness:1});
 m.stone=M({map:tex('stone_d.jpg',[.5,.5]),normalMap:tex('stone_n.jpg',[.5,.5],false),color:0xb8b2a6});
 m.ridge=M({color:0x2f3438,roughness:.7});
 if(W.houseTex){W.houseMats=W.houseTex.map((f,i)=>{const t=tex(f);t.wrapT=THREE.ClampToEdgeWrapping;const mm=M({map:t,roughness:.85});m['house'+(i+1)]=mm;return mm})}
 /* 흐린 12월 하늘 · 부드러운 빛 (사진 p01~p20) */
 R.toneMappingExposure=0.82;S.fog.color.set(0xc9ced2);S.fog.density=0.0007;
 S.children.forEach(o=>{if(o.isHemisphereLight){o.color.set(0xe9edf0);o.groundColor.set(0x7d7466);o.intensity=1.05}if(o.isDirectionalLight){o.intensity=1.05;o.color.set(0xf4f1ea);o.shadow.radius=4}})};
/* 보행 격자 기반 실사 바닥: 상가 광장=보도블록, 길=흙길, 녹지=낙엽 바닥 */
W.buildRealGround=function(){const RG=window.KFV_ROUTE;if(!RG)return;const KX=Math.cos(37.258115*Math.PI/180)*111320,KZ=110950,NT=2**RG.z;
 const COST=new Uint8Array(RG.w*RG.h);{const cm={a:1,b:2,c:3,e:6,d:8,'#':0};let k=0;RG.rle.replace(/([a-e#])(\d*)/g,(_,c,n)=>{n=n?+n:1;COST.fill(cm[c],k,k+n);k+=n})}
 const tx=l=>(l+180)/360*NT,ty=a=>{const r=a*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*NT};
 const cellAt=(x,z)=>{const la=37.258115-z/KZ,ln=127.116586+x/KX;const cx=Math.floor(((tx(ln)-RG.ix0)*256-RG.ox)/RG.cell),cy=Math.floor(((ty(la)-RG.iy0)*256-RG.oy)/RG.cell);if(cx<0||cy<0||cx>=RG.w||cy>=RG.h)return 0;return COST[cy*RG.w+cx]};
 const cls=(x,z)=>{const c=cellAt(x,z);if(c===1||c===2)return W.zoneOf(x,z)==='sang'||(x>-40&&x<40&&z>-40&&z<40)?'pave':'dirt';if(c===3||c===6||c===8)return 'leaf';return null};
 const X0=-70,X1=900,Z0=-560,Z1=200,st=1.9,buf={pave:[],dirt:[],leaf:[]};
 const push=(k,a,b,z)=>{const B=buf[k];B.push([a,b,z])};
 for(let z=Z0;z<Z1;z+=st){let cur=null,run=0;for(let x=X0;x<=X1;x+=st){const k=x<X1?cls(x+st/2,z+st/2):null;if(k!==cur){if(cur)push(cur,run,x,z);cur=k;run=x}}}
 const sc={pave:2.0,dirt:4,leaf:6},y={pave:.05,dirt:.04,leaf:.035};
 const mats={pave:M({map:tex(W.hasPaver?'paver.jpg':'pavers_d.jpg'),normalMap:W.hasPaver?null:tex('pavers_n.jpg',null,false),roughness:.95,color:W.hasPaver?0xffffff:0xb9b1a6}),
  dirt:M({map:tex('dirt_d.jpg'),normalMap:tex('dirt_n.jpg',null,false),color:0xc8b48e,roughness:1}),
  leaf:M({map:tex('dirt_d.jpg'),color:0xa39a78,roughness:1})};
 for(const k in buf){const pos=[],uv=[],idx=[];let vi=0;const s=sc[k];buf[k].forEach(([a,b,z])=>{const h=y[k];pos.push(a,h,z,b,h,z,b,h,z+st,a,h,z+st);uv.push(a/s,-z/s,b/s,-z/s,b/s,-(z+st)/s,a/s,-(z+st)/s);idx.push(vi,vi+2,vi+1,vi,vi+3,vi+2);vi+=4});
  if(!vi)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const mm=mats[k];mm.polygonOffset=true;mm.polygonOffsetFactor=k==='pave'?-3:-2;const me=new THREE.Mesh(g,mm);me.receiveShadow=true;S.add(me)}
 {const bt=tex('dirt_d.jpg',[(X1-X0)/5,(Z1-Z0)/5]);const bm=M({map:bt,color:0x9c9274,roughness:1});const bp=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0+60,Z1-Z0+60),bm);bp.rotation.x=-Math.PI/2;bp.position.set((X0+X1)/2,0.005,(Z0+Z1)/2);bp.receiveShadow=true;S.add(bp);if(W.anim)W.anim.push(()=>{bp.visible=W.camera.position.y<45})}
 W.cellAt=cellAt};

/* 나무: GPT 실사 컷아웃(소나무·느티·감·대나무·향나무)을 3면 교차 평면 인스턴스로 */
W.TREES={pine0:.657,pine1:.921,pine2:.744,zel0:.451,zel1:.587,persim:.786,bamboo:.748,juniper:.623};
W.treeSprites=function(pts){const T=W.TREES,planes=[];for(let i=0;i<3;i++){const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);g.rotateY(i*Math.PI/3);planes.push(g)}
 const G=THREE.BufferGeometryUtils.mergeBufferGeometries(planes);const groups={};
 let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const put=(n,x,z,h)=>{if(W.cellAt){const c=W.cellAt(x,z);if(c===1||c===2)return}(groups[n]=groups[n]||[]).push([x,z,h])};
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
 const mk=(it,x,z,h)=>{const sp=new THREE.Sprite(mat(it.f));const H=(h||it.h||1.7);sp.scale.set(H*it.ar,H,1);sp.center.set(.5,0);sp.position.set(x,0.05,z);S.add(sp);return sp};
 const okCell=(x,z)=>{const c=W.cellAt(x,z);return c===1||c===2};
 const pick=(zone,n,list,near)=>{let k=0,t=0;const out=[];while(k<n&&t<n*400){t++;let x,z;if(near){const q=near[(R()*near.length)|0];x=q[0]+(R()-.5)*24;z=q[1]+(R()-.5)*24}else{x=zone[0]+R()*(zone[1]-zone[0]);z=zone[2]+R()*(zone[3]-zone[2])}
   if(!okCell(x,z))continue;if(out.some(o=>Math.hypot(o[0]-x,o[1]-z)<2.2))continue;out.push([x,z]);k++}return out};
 const V=MF.visitors||[];let vi=0;const nextV=()=>V[(vi++)%V.length];
 /* 관람객 110명 내외: 상가 45 · 민속 40 · 놀이 25 */
 [[[-20,170,-120,40],70],[[200,780,-480,-30],55],[[180,430,-20,150],35]].forEach(([zn,n])=>pick(zn,n).forEach(([x,z])=>{const it=nextV();mk(it,x,z,it.h)}));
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

})();
