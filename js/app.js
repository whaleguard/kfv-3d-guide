(function(){
const W=WORLD,I=KFV_INFO,P=KFV_PLACES,T=I18N;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let L=(()=>{try{const s=localStorage.getItem('kfv-lang');if(s)return s}catch(e){}const n=(navigator.language||'ko').slice(0,2);return ['en','zh','ja'].includes(n)?n:'ko'})();
const li=()=>({en:0,zh:1,ja:2}[L]);
const u=k=>(T.ui[k]&&(T.ui[k][L]||T.ui[k].ko))||k;
const nm=t=>{if(L==='ko')return t;const n=T.names[t];if(n)return n[li()];const m=t.match(/^(화장실|흡연실|공중전화|물품보관함|수유실) \((.+)\)$/);if(m){const base={'화장실':['Restroom','洗手间','トイレ'],'흡연실':['Smoking area','吸烟室','喫煙所'],'공중전화':['Payphone','公用电话','公衆電話'],'물품보관함':['Lockers','储物柜','コインロッカー'],'수유실':['Nursing room','哺乳室','授乳室']}[m[1]][li()];return base+' ('+trSummary(m[2],L)+')'}return t};
const ds=(t,d)=>{if(L==='ko')return d;const x=T.desc[t];return x?x[li()]:''};
const won=n=>L==='ko'?n.toLocaleString('ko-KR')+'원':'₩'+n.toLocaleString('en-US');

/* ---------- 장소 목록 ---------- */
const places=P.map((p,i)=>{const [x,z]=W.toXZ(p[2],p[3]);return {i,type:p[0],t:p[1],x,z,sum:p[4],desc:p[5],open:!!p[6],img:p[7],slug:p[8]}});
I.booths.forEach((b,k)=>places.push({i:places.length,type:'AI_ZONE',t:b.ko,booth:k,x:0,z:0,sum:'',desc:'',open:true}));

/* ---------- 3D 초기화 ---------- */
const host=$('#view');host.appendChild(W.renderer.domElement);
const C=W.camera,O=new THREE.OrbitControls(C,W.renderer.domElement);O.enableDamping=true;O.dampingFactor=.08;O.maxPolarAngle=Math.PI*.47;O.minDistance=6;O.maxDistance=1400;O.screenSpacePanning=false;
W.resize();addEventListener('resize',()=>{W.resize();drawMini()});
function progress(p,t){$('#lbar').style.width=(p*100|0)+'%';if(t)$('#ltext').textContent=t}

async function boot(){
 applyLang();progress(.05,u('loading'));
 const osm=await fetch('data/osm.txt').then(r=>r.text());W.parseOSM(osm);progress(.15);
 try{await W.loadGround()}catch(e){console.warn(e)}progress(.45);
 W.buildBuildings();progress(.55);W.buildWater();W.buildEntrance();W.buildBooths(I.booths);
 places.filter(p=>p.type==='AI_ZONE').forEach((p,k)=>{const g=W.boothGroups[k];const v=new THREE.Vector3();g.getWorldPosition(v);p.x=v.x;p.z=v.z});
 progress(.65);W.buildRides(P);W.buildSigns(P,t=>t.replace(/ \(.+\)$/,''));W.buildLanterns();progress(.75);
 W.clear=places.filter(p=>p.type!=='CONVENIENCE_FACILITY'&&p.type!=='GROUP_EXPERIENCE').map(p=>[p.x,p.z]).concat([[0,0],[-15,-10],[10,5]]);W.buildTrees();progress(.88);W.buildCars();
 const spots=places.filter(p=>W.zoneOf(p.x,p.z)!=='out'&&p.type!=='GROUP_EXPERIENCE').map(p=>[p.x,p.z]);for(let i=0;i<20;i++)spots.push([20+i*4,-30+(i%5)*6]);W.buildPeople(spots);
 [[30,-30],[90,-50],[130,-70],[60,-10],[290,40],[400,-240],[700,-190],[-20,10]].forEach(([x,z])=>W.addNightLight(x,z));
 buildMarkers();buildMini();progress(1);
 go('all',true);setTimeout(()=>{$('#load').classList.add('done')},200);
 renderAll();requestAnimationFrame(loop);
 const h=location.hash.slice(1);if(h.startsWith('p'))select(+h.slice(1));
}

/* ---------- 마커 ---------- */
const icons={};
function iconTex(type,sub){const key=type+(sub||'');if(icons[key])return icons[key];const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');const col=(T.cats[type]||{c:'#555'}).c;
 g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(48,90,14,4,0,0,7);g.fill();
 g.fillStyle=col;g.beginPath();g.arc(48,40,32,0,7);g.fill();g.beginPath();g.moveTo(34,64);g.lineTo(48,86);g.lineTo(62,64);g.fill();
 g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.beginPath();g.arc(48,40,32,0,7);g.stroke();
 g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=4;g.lineCap='round';g.textAlign='center';g.textBaseline='middle';
 const txt=s=>{g.font='700 30px "Noto Sans KR",sans-serif';g.fillText(s,48,42)};
 switch(type){
  case 'PERFORMANCE':g.beginPath();g.arc(40,52,7,0,7);g.fill();g.fillRect(45,24,4,28);g.beginPath();g.moveTo(49,24);g.quadraticCurveTo(62,28,60,40);g.stroke();break;
  case 'ATTRACTION':g.beginPath();g.arc(48,40,16,0,7);g.stroke();for(let a=0;a<6;a++){g.beginPath();g.moveTo(48,40);g.lineTo(48+Math.cos(a)*16,40+Math.sin(a)*16);g.stroke()}break;
  case 'RESTAURANT':g.beginPath();g.moveTo(38,24);g.lineTo(38,58);g.moveTo(32,24);g.lineTo(32,34);g.quadraticCurveTo(38,40,44,34);g.lineTo(44,24);g.moveTo(58,24);g.quadraticCurveTo(66,36,58,44);g.lineTo(58,58);g.stroke();break;
  case 'GIFT_SHOP':g.strokeRect(34,32,28,24);g.beginPath();g.arc(48,32,7,Math.PI,0);g.stroke();break;
  case 'PHOTO_ZONE':g.strokeRect(30,30,36,24);g.beginPath();g.arc(48,42,7,0,7);g.stroke();g.fillRect(40,25,10,5);break;
  case 'EXPERIENCE_EXHIBITION':g.beginPath();for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5;g.lineTo(48+Math.cos(a)*15,41+Math.sin(a)*15);const b=a+Math.PI/5;g.lineTo(48+Math.cos(b)*6,41+Math.sin(b)*6)}g.closePath();g.fill();break;
  case 'GROUP_EXPERIENCE':g.beginPath();g.arc(40,34,6,0,7);g.arc(57,34,6,0,7);g.fill();g.beginPath();g.arc(40,54,10,Math.PI,0);g.arc(57,54,10,Math.PI,0);g.fill();break;
  case 'AI_ZONE':txt('AI');break;
  default:txt(sub||'i')}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;icons[key]=t;return t}
const markers=[];let filter='main';
function subOf(p){if(/^화장실/.test(p.t))return 'WC';if(/의무실|AED/.test(p.t))return '+';if(/흡연/.test(p.t))return 'S';if(/수유|유아/.test(p.t))return 'B';if(/보관/.test(p.t))return 'L';if(/대여/.test(p.t))return 'R';if(/현금/.test(p.t))return '₩';if(/전기차/.test(p.t))return 'EV';if(/전화/.test(p.t))return 'T';return 'i'}
function buildMarkers(){const seen={};places.forEach(p=>{const k=Math.round(p.x/3)+','+Math.round(p.z/3);seen[k]=(seen[k]||0)+1;const off=(seen[k]-1)*2.6;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex(p.type,p.type==='CONVENIENCE_FACILITY'?subOf(p):null),depthTest:false,sizeAttenuation:false,transparent:true}));
 const sc=p.type==='CONVENIENCE_FACILITY'?0.034:0.046;s.scale.set(sc,sc,1);s.center.set(.5,0);s.position.set(p.x+off,p.type==='AI_ZONE'?3.2:4.5,p.z);s.renderOrder=10;s.userData.p=p;W.scene.add(s);markers.push(s);p.m=s});applyFilter()}
function vis(p){if(filter==='all')return true;if(filter==='main')return !['CONVENIENCE_FACILITY','GROUP_EXPERIENCE'].includes(p.type)||p.t==='관광 안내소';return p.type===filter}
function applyFilter(){markers.forEach(m=>m.visible=vis(m.userData.p))}

/* ---------- 카메라 ---------- */
let mode='orbit',tw=null;const look={yaw:0,pitch:0};
const VIEWS={all:[[-160,300,320],[300,0,-120]],top:[[300,820,-119],[300,0,-120]],gate:[[-28,2.2,40],[30,3,-40]]};
function flyTo(pos,tgt,ms=1600){if(mode==='walk')setMode('orbit');tw={fp:C.position.clone(),ft:O.target.clone(),p:new THREE.Vector3(...pos),t:new THREE.Vector3(...tgt),t0:performance.now(),ms}}
function go(k,instant){const v=VIEWS[k];if(instant){C.position.set(...v[0]);O.target.set(...v[1]);O.update();return}flyTo(v[0],v[1])}
function goPlace(p){const d=p.type==='AI_ZONE'?9:(p.type==='ATTRACTION'?62:40),h=p.type==='AI_ZONE'?2.6:(p.type==='ATTRACTION'?38:24);
 let ang=Math.atan2(C.position.x-p.x,C.position.z-p.z);if(p.type==='AI_ZONE'&&W.boothFront)ang=Math.atan2(W.boothFront.x,W.boothFront.z);
 flyTo([p.x+Math.sin(ang)*d,h,p.z+Math.cos(ang)*d],[p.x,p.type==='AI_ZONE'?1.3:2,p.z])}
function setMode(m){mode=m;O.enabled=m!=='walk';$$('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===m||(m==='orbit'&&b.dataset.mode==='all'&&false)));document.body.classList.toggle('walking',m==='walk');
 if(m==='walk'){const d=new THREE.Vector3();C.getWorldDirection(d);look.yaw=Math.atan2(-d.x,-d.z);look.pitch=0;C.position.y=1.65}else{O.target.set(C.position.x-Math.sin(look.yaw)*10,0,C.position.z-Math.cos(look.yaw)*10);C.position.y=Math.max(C.position.y,25);O.update()}}
function walkAt(x,z,faceX,faceZ){tw=null;mode='orbit';C.position.set(x,1.65,z);setMode('walk');look.yaw=Math.atan2(-(faceX-x),-(faceZ-z));}
/* 걷기 입력 */
const keys={};addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=true});addEventListener('keyup',e=>keys[e.code]=false);
let drag=null;const cv=W.renderer.domElement;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY}});
addEventListener('pointermove',e=>{if(!drag||mode!=='walk')return;look.yaw-=(e.clientX-drag.x)*0.004;look.pitch=Math.max(-1.2,Math.min(1.2,look.pitch-(e.clientY-drag.y)*0.004));drag.x=e.clientX;drag.y=e.clientY});
addEventListener('pointerup',e=>{if(drag&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<6&&e.target===cv)pick(e);drag=null});
const joy={x:0,y:0};const jb=$('#joy'),jk=$('#joy i');let jid=null;
jb.addEventListener('pointerdown',e=>{jid=e.pointerId;jb.setPointerCapture(jid);jmove(e);e.stopPropagation()});
jb.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e)});
jb.addEventListener('pointerup',()=>{jid=null;joy.x=joy.y=0;jk.style.transform=''});
function jmove(e){const r=jb.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;jk.style.transform=`translate(${x*34}px,${y*34}px)`}
function blocked(x,z){for(const o of W.colliders){const dx=x-o.cx,dz=z-o.cz;if(Math.abs(dx)>50||Math.abs(dz)>50)continue;const c=Math.cos(o.a),s=Math.sin(o.a);if(Math.abs(dx*c+dz*s)<o.hu+.35&&Math.abs(-dx*s+dz*c)<o.hv+.35)return true}return false}
function walkStep(dt){let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
 if(keys.KeyQ)look.yaw+=dt*1.6;if(keys.KeyE)look.yaw-=dt*1.6;
 const sp=(keys.ShiftLeft||keys.ShiftRight?14:4.2)*dt;const sx=-Math.sin(look.yaw),sz=-Math.cos(look.yaw);const nx=C.position.x+(sx*f-sz*r)*sp,nz=C.position.z+(sz*f+sx*r)*sp;
 if(!blocked(nx,C.position.z))C.position.x=nx;if(!blocked(C.position.x,nz))C.position.z=nz;C.position.y=1.65+Math.sin(performance.now()/180)*(Math.abs(f)+Math.abs(r)>0?0.025:0);
 C.rotation.set(look.pitch,look.yaw,0,'YXZ')}

/* ---------- 선택 ---------- */
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
function pick(e){const r=cv.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mv,C);
 const hm=ray.intersectObjects(markers.filter(m=>m.visible))[0];if(hm){select(hm.object.userData.p.i);return}
 const hb=ray.intersectObjects(W.boothGroups,true)[0];if(hb){const k=hb.object.userData.booth;select(places.find(p=>p.booth===k).i)}}
let selI=null;
function select(i,fly=true){const p=places[i];if(!p)return;selI=i;renderCard(p);if(fly)goPlace(p);try{history.replaceState(null,'','#p'+i)}catch(e){}
 markers.forEach(m=>m.material.opacity=m.userData.p===p?1:.85)}
function renderCard(p){const c=$('#card');const cat=T.cats[p.type];
 if(p.type==='AI_ZONE'){const b=I.booths[p.booth];c.innerHTML=`<button class="x" aria-label="${u('close')}">×</button><div class="ph ai" style="--c:${b.col}"><b>AI</b><span>${esc(u('proposal'))}</span></div>
  <div class="cb"><div class="cat" style="--c:${cat.c}">${esc(cat[L])}</div><h2>${esc(L==='ko'?b.ko:b[L])}</h2><p class="meta">${esc(u('width'))} ${b.w}m × 1.6m · ${esc(L==='ko'?b.en:b.ko)}</p><p>${esc(b.d[L]||b.d.ko)}</p><p class="note">${esc(u('aiNote'))}</p>
  <div class="acts"><button class="btn" data-walk="${p.i}">${esc(u('walkHere'))}</button></div></div>`}
 else{const rows=(L==='ko'?p.sum:trSummary(p.sum,L)).split(' / ').filter(Boolean).map(r=>{const k=r.indexOf(':');return `<tr><th>${esc(r.slice(0,k))}</th><td>${esc(r.slice(k+1))}</td></tr>`}).join('');
  const menu=I.menus[p.t];const menuH=menu?`<h3>${esc(u('menu'))}</h3><table class="menu">${menu.map(m=>`<tr><td>${esc(m[0])}</td><td class="n">${won(m[1])}</td></tr>`).join('')}</table>`:'';
  const show=I.shows.find(s=>s.t===p.t);const showH=show?`<p class="meta">${esc(T.ui.weekday[L])}: ${show.d.join(' · ')||'—'} &nbsp; ${esc(T.ui.weekend[L])}: ${show.e.join(' · ')}</p>`:'';
  const book=p.type==='GROUP_EXPERIENCE'?`<a class="btn ghost" href="${I.links.group}" target="_blank" rel="noopener">${esc(u('book'))}</a>`:'';
  c.innerHTML=`<button class="x" aria-label="${u('close')}">×</button>${p.img?`<div class="ph"><img src="${I.links.img+esc(p.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('noimg')"><span class="st ${p.open?'o':'c'}">${esc(u(p.open?'open':'closed'))}</span></div>`:''}
  <div class="cb"><div class="cat" style="--c:${cat.c}">${esc(cat[L])}</div><h2>${esc(nm(p.t))}</h2>${L!=='ko'?`<p class="ko">${esc(p.t)}</p>`:''}${showH}${ds(p.t,p.desc)?`<p>${esc(ds(p.t,p.desc))}</p>`:''}<table class="sum">${rows}</table>${menuH}
  <div class="acts"><button class="btn" data-walk="${p.i}">${esc(u('walkHere'))}</button>${book}${p.slug?`<a class="btn ghost" href="${I.links.poi+encodeURI(p.slug)}" target="_blank" rel="noopener">${esc(u('official'))}</a>`:''}</div></div>`}
 c.classList.add('show');c.querySelector('.x').onclick=()=>{c.classList.remove('show');selI=null};
 c.querySelectorAll('[data-walk]').forEach(b=>b.onclick=()=>{const q=places[+b.dataset.walk];const ang=q.type==='AI_ZONE'&&W.boothFront?Math.atan2(W.boothFront.x,W.boothFront.z):Math.atan2(C.position.x-q.x,C.position.z-q.z);const d=q.type==='AI_ZONE'?6:10;walkAt(q.x+Math.sin(ang)*d,q.z+Math.cos(ang)*d,q.x,q.z);if(innerWidth<760)c.classList.remove('show')})}

/* ---------- 시간 ---------- */
const kst=()=>{const n=new Date(Date.now()+(new Date().getTimezoneOffset()+540)*60000);return n};
const isWeekend=d=>[0,5,6].includes(d.getDay());
function todayShows(){const d=kst(),we=isWeekend(d);const arr=[];I.shows.forEach(s=>(we?s.e:s.d).forEach(t=>arr.push({t,s})));return arr.sort((a,b)=>a.t.localeCompare(b.t))}

/* ---------- 패널 렌더 ---------- */
let tab='today';
function renderAll(){renderTabs();renderPanel();renderTop()}
function renderTop(){const d=kst();const ds=d.toLocaleDateString({ko:'ko-KR',en:'en-US',zh:'zh-CN',ja:'ja-JP'}[L],{month:'long',day:'numeric',weekday:'short'});
 $('#today').innerHTML=`<b>${esc(ds)}</b> ${esc(u('hoursToday'))} ${I.hours.default}`}
function renderTabs(){$('#tabs').innerHTML=['today','places','tickets','visit','ai'].map(k=>`<button role="tab" aria-selected="${tab===k}" data-tab="${k}">${esc(u(k))}</button>`).join('');
 $$('#tabs [data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;if(tab==='ai'){const p=places.find(q=>q.type==='AI_ZONE');goPlace(p)}document.body.classList.add('sheet-open');renderAll()})}
function renderPanel(){const el=$('#panel');
 if(tab==='today'){const now=kst(),hm=now.getHours()*60+now.getMinutes();const list=todayShows();const next=list.find(x=>{const [h,m]=x.t.split(':').map(Number);return h*60+m>=hm-5});
  let nx='';if(next){const [h,m]=next.t.split(':').map(Number);const dm=h*60+m-hm;const pl=places.find(p=>p.t===next.s.t);nx=`<div class="next" data-go="${pl?pl.i:''}"><span>${esc(u('nextShow'))}</span><b>${esc(nm(next.s.t))}</b><em>${next.t} · ${dm<=0?esc(u('now')):fmtMin(dm)}</em><small>${esc(L==='ko'?next.s.loc:trSummary(next.s.loc,L))}</small></div>`}else nx=`<div class="next"><b>${esc(u('ended'))}</b></div>`;
  const ev=I.events.filter(e=>{const t=now.toISOString().slice(0,10);return e.from<=t&&e.to>=t}).map(e=>`<article class="ev">${e.img?`<img src="${I.links.img+e.img}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div><b>${esc(e.t[L])}</b><span>${e.from.slice(5).replace('-','.')} – ${e.to.slice(2).replace(/-/g,'.')} ${esc(u('until'))}</span><p>${esc(e.d[L])}</p>${(e.prog||[]).map(x=>`<p class="prog">${esc(x[L])}</p>`).join('')}${e.note?`<p class="note">${esc(e.note[L])}</p>`:''}</div></article>`).join('');
  el.innerHTML=`${nx}<h3>${esc(u('schedule'))}</h3><ol class="tl">${list.map(x=>{const [h,m]=x.t.split(':').map(Number);const past=h*60+m<hm-30;const pl=places.find(p=>p.t===x.s.t);return `<li class="${past?'past':''}" data-go="${pl?pl.i:''}"><time>${x.t}</time><span>${esc(nm(x.s.t))}<small>${esc(L==='ko'?x.s.loc:trSummary(x.s.loc,L))}</small></span></li>`}).join('')}</ol>
  <h3>${esc(u('events'))}</h3>${ev}<p class="note">${esc(I.hours.note[L])}</p>`}
 if(tab==='places'){const cats=['main',...Object.keys(T.cats)];el.innerHTML=`<input id="q" type="search" placeholder="${esc(u('search'))}" autocomplete="off"><div class="chips">${cats.map(c=>`<button class="chip ${filter===c?'on':''}" data-f="${c}" style="--c:${c==='main'?'#2b2b2b':T.cats[c].c}">${esc(c==='main'?u('all'):T.cats[c][L])}</button>`).join('')}</div>
  ${filter==='ATTRACTION'?`<label class="kid">${esc(u('kidH'))}<span><input id="kh" type="range" min="70" max="160" step="5" value="${kidH}"><b>${kidH}cm</b></span></label>`:''}<ul id="plist" class="plist"></ul>`;
  $$('[data-f]').forEach(b=>b.onclick=()=>{filter=b.dataset.f;applyFilter();renderPanel()});$('#q').oninput=listPlaces;const kh=$('#kh');if(kh)kh.oninput=()=>{kidH=+kh.value;kh.nextElementSibling.textContent=kidH+'cm';listPlaces()};listPlaces()}
 if(tab==='tickets'){const tk=I.tickets;const dn={foreigner:['외국인 우대','Foreign visitors','外国游客优惠','外国人割引'],bday:['12월 생일','December birthdays','12月生日','12月誕生日'],kids:['꼬마정령단 키즈','Kids (Little Spirits)','小精灵儿童','キッズ'],transit:['대중교통 이용','Public transit users','公共交通出行','公共交通利用'],hanbok:['한복 착용','Wearing hanbok','穿韩服','韓服着用'],gyeonggi:['경기도 거주자','Gyeonggi residents','京畿道居民','京畿道在住'],hanbokpkg:['한복 패키지','Hanbok package','韩服套餐','韓服パッケージ'],arpkg:['도굴꾼 AR 게임 패키지','AR game package','AR游戏套餐','ARゲームパッケージ']};
  const dname=k=>dn[k][{ko:0,en:1,zh:2,ja:3}[L]];
  el.innerHTML=`<a class="btn big" href="${I.links.ticket}" target="_blank" rel="noopener">${esc(u('buy'))} ↗</a>
  <h3>${esc(u('dayTicket'))}</h3><table class="price"><tr><th></th><th>${esc(u('adult'))}</th><th>${esc(u('child'))}</th></tr>${tk.day.map(r=>`<tr><td>${esc(u(r.k))}</td><td class="n">${won(r.a)}</td><td class="n">${won(r.c)}</td></tr>`).join('')}</table>
  <h3>${esc(u('pmTicket'))}</h3><table class="price"><tr><th></th><th>${esc(u('adult'))}</th><th>${esc(u('child'))}</th></tr>${tk.pm.map(r=>`<tr${r.s.startsWith('12')?' class="hl"':''}><td>${r.s}${L==='ko'?'월':''} · ${esc(L==='ko'?r.time:r.time.replace(' (야간)',' (night)'))}</td><td class="n">${won(r.a)}</td><td class="n">${won(r.c)}</td></tr>`).join('')}</table>
  <p class="note">${esc(u('ageNote'))}</p>
  <h3>${esc(u('discounts'))}</h3><table class="price">${tk.disc.map(d=>`<tr${d[0]==='foreigner'?' class="hl"':''}><td>${esc(dname(d[0]))}</td><td class="n">${won(d[1])}</td><td class="n sm">~${d[2].slice(2).replace(/-/g,'.')}</td></tr>`).join('')}</table>
  <a class="btn ghost" href="${I.links.discount}" target="_blank" rel="noopener">${esc(u('discounts'))} ↗</a>
  <h3>${esc(u('annual'))}</h3><table class="price"><tr><th></th><th>${esc(u('adult'))}</th><th>${esc(u('child'))}</th><th>${esc(u('senior'))}</th></tr>${tk.annual.map(r=>`<tr><td>${esc(r.k==='all'?u('annual'):u('weekday'))}</td><td class="n">${won(r.a)}</td><td class="n">${won(r.c)}</td><td class="n">${won(r.o)}</td></tr>`).join('')}</table>
  <h3>${esc(u('book'))}</h3><div class="acts"><a class="btn ghost" href="${I.links.group}" target="_blank" rel="noopener">${esc(u('book'))} ↗</a><a class="btn ghost" href="${I.links.dining}" target="_blank" rel="noopener">${esc(nm('한국관'))} ↗</a></div>
  <p class="note">${esc(u('dataNote'))}</p>`}
 if(tab==='visit'){el.innerHTML=`<p class="addr"><b>${esc(u('address'))}</b><br>☎ ${I.links.tel}</p>
  <div class="acts"><a class="btn ghost" href="https://map.naver.com/p/search/%ED%95%9C%EA%B5%AD%EB%AF%BC%EC%86%8D%EC%B4%8C" target="_blank" rel="noopener">Naver Map ↗</a><a class="btn ghost" href="https://map.kakao.com/?q=%ED%95%9C%EA%B5%AD%EB%AF%BC%EC%86%8D%EC%B4%8C" target="_blank" rel="noopener">Kakao Map ↗</a><a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&destination=37.258115,127.116586" target="_blank" rel="noopener">Google Maps ↗</a></div>
  <h3>${esc(u('bus'))}</h3><table class="price">${I.transport.map(r=>`<tr><td>${esc(L==='ko'?r[0]:r[0].replace('상갈역 (수인분당선)','Sanggal Stn (Suin-Bundang)').replace('수원역','Suwon Stn').replace('강남역','Gangnam Stn').replace('신논현역','Sinnonhyeon Stn').replace('서울역','Seoul Stn').replace('인천공항','Incheon Airport').replace('죽전역','Jukjeon Stn').replace(/(\d)번 출구/,'Exit $1'))}</td><td class="n">${esc(r[1].replace('민속촌 입구',L==='ko'?'민속촌 입구':'KFV Entrance'))}</td></tr>`).join('')}</table>
  <h3>${esc(u('parking'))}</h3><table class="price"><tr><td>${esc(u('small'))}</td><td class="n">${won(I.tickets.parking.small)}</td></tr><tr><td>${esc(u('large'))}</td><td class="n">${won(I.tickets.parking.large)}</td></tr></table>
  <div class="acts"><button class="btn" id="toGate">${esc(u('walkHere'))} · ${esc(L==='ko'?'정문':nm('관광 안내소'))}</button><a class="btn ghost" href="${I.links.transport}" target="_blank" rel="noopener">${esc(u('official'))} ↗</a></div>`;
  $('#toGate').onclick=()=>walkAt(-30,30,0,-10)}
 if(tab==='ai'){el.innerHTML=`<h3 class="ait">${esc(u('aiTitle'))}</h3><p class="note">${esc(u('aiNote'))}</p><ul class="plist">${places.filter(p=>p.type==='AI_ZONE').map(p=>{const b=I.booths[p.booth];return `<li data-go="${p.i}"><i style="background:${b.col}"></i><span><b>${esc(L==='ko'?b.ko:b[L])}</b><small>${esc((b.d[L]||b.d.ko).slice(0,60))}…</small></span><em>${b.w}m</em></li>`}).join('')}</ul>`}
 el.querySelectorAll('[data-go]').forEach(n=>n.onclick=()=>{if(n.dataset.go!=='')select(+n.dataset.go)})}
let kidH=110;
function fmtMin(m){if(m<90)return m+u('inMin');const h=Math.floor(m/60),r=m%60;return ({ko:`${h}시간 ${r}분 후`,en:`in ${h}h ${r}m`,zh:`${h}小时${r}分钟后`,ja:`${h}時間${r}分後`})[L]}
function rideFit(p,h){const m=p.sum;let a=m.match(/신장 (\d+)cm 이상 (\d+)cm 미만 탑승 가능/);if(a)return h>=+a[1]&&h<+a[2]?'ok':'no';
 const alone=+(m.match(/신장 (\d+)cm 이상 단독/)||[])[1];const g=m.match(/신장 (\d+)cm 이상 (\d+)cm 미만 보호자 동승 시/);const gNo=/보호자 동승 시 이용 제한 없음|미만 보호자 동승 시 탑승 가능|보호자 동승 필요/.test(m);
 if(alone&&h>=alone)return 'ok';if(g&&h>=+g[1])return 'withG';if(gNo&&!g)return 'withG';return 'no'}
function listPlaces(){const q=($('#q')||{}).value||'';const ql=q.trim().toLowerCase();
 let arr=places.filter(vis);if(ql)arr=places.filter(p=>(p.t+' '+nm(p.t)+' '+p.sum+' '+(I.menus[p.t]||[]).map(m=>m[0]).join(' ')).toLowerCase().includes(ql));
 $('#plist').innerHTML=arr.map(p=>{const cat=T.cats[p.type];let tag='';if(p.type==='ATTRACTION'&&filter==='ATTRACTION'){const f=rideFit(p,kidH);tag=`<em class="fit ${f}">${esc(u(f))}</em>`}else tag=`<em class="${p.open?'o':'c'}">${esc(u(p.open?'open':'closed'))}</em>`;
  const loc=(p.sum.match(/위치:([^/]+)/)||[])[1]||'';return `<li data-go="${p.i}"><i style="background:${cat.c}"></i><span><b>${esc(p.type==='AI_ZONE'?(L==='ko'?I.booths[p.booth].ko:I.booths[p.booth][L]):nm(p.t))}</b><small>${esc(L==='ko'?loc:trSummary(loc,L))}</small></span>${tag}</li>`}).join('')||'<li class="empty">—</li>';
 $$('#plist [data-go]').forEach(n=>n.onclick=()=>select(+n.dataset.go))}

/* ---------- 언어 ---------- */
function applyLang(){document.documentElement.lang=L==='zh'?'zh-CN':L;document.title=u('title');$('#brand').textContent=u('title');
 $('#lang').innerHTML=T.langs.map(([k,n])=>`<option value="${k}" ${k===L?'selected':''}>${n}</option>`).join('');
 $$('[data-i]').forEach(e=>e.textContent=u(e.dataset.i));$('#credit').textContent=u('mapCredit')+' · '+u('dataNote');}
$('#lang').onchange=e=>{L=e.target.value;try{localStorage.setItem('kfv-lang',L)}catch(x){}applyLang();renderAll();if(selI!=null)renderCard(places[selI]);zoneLabels.forEach(z=>z.el.textContent=u(z.k))};

/* ---------- 툴바 ---------- */
$$('[data-mode]').forEach(b=>b.onclick=()=>{const m=b.dataset.mode;if(m==='walk'){const t=O.target;walkAt(mode==='walk'?C.position.x:t.x,mode==='walk'?C.position.z:t.z+8,t.x,t.z-10)}else go(m)});
$('#btnNight').onclick=()=>{W.setNight(!W.night);$('#btnNight').classList.toggle('on',W.night)};
$('#btnSnow').onclick=()=>{const v=!$('#btnSnow').classList.contains('on');W.setSnow(v);$('#btnSnow').classList.toggle('on',v)};
$('#sheetBtn').onclick=()=>document.body.classList.toggle('sheet-open');

/* ---------- 구역 라벨 ---------- */
const zoneLabels=[['zone_sang',90,-45],['zone_min',470,-230],['zone_nori',300,60],['zone_jang',705,-200],['zone_park',-190,150]].map(([k,x,z])=>{const el=document.createElement('div');el.className='zl';el.textContent=u(k);$('#labels').appendChild(el);return{k,el,v:new THREE.Vector3(x,12,z)}});
const tmp=new THREE.Vector3();
function updLabels(){const far=C.position.y>60;zoneLabels.forEach(z=>{tmp.copy(z.v).project(C);const off=tmp.z>1||Math.abs(tmp.x)>1.05||Math.abs(tmp.y)>1.05||!far;z.el.style.display=off?'none':'block';if(!off)z.el.style.transform=`translate(${(tmp.x+1)/2*innerWidth}px,${(1-tmp.y)/2*innerHeight}px) translate(-50%,-50%)`});
 const near=selI!=null?places[selI]:null;const sl=$('#selLabel');if(near&&near.m&&near.m.visible){tmp.set(near.m.position.x,near.m.position.y,near.m.position.z).project(C);if(tmp.z<1){sl.style.display='block';sl.textContent=near.type==='AI_ZONE'?(L==='ko'?I.booths[near.booth].ko:I.booths[near.booth][L]):nm(near.t);sl.style.transform=`translate(${(tmp.x+1)/2*innerWidth}px,${(1-tmp.y)/2*innerHeight}px) translate(-50%,-150%)`}else sl.style.display='none'}else sl.style.display='none'}

/* ---------- 미니맵 ---------- */
const mini=$('#mini'),mg=mini.getContext('2d');const MB={x0:-440,x1:800,z0:-520,z1:320};let miniBg=null;
function buildMini(){const s=W.sat;miniBg=document.createElement('canvas');miniBg.width=mini.width;miniBg.height=mini.height;const g=miniBg.getContext('2d');g.fillStyle='#6f6a5c';g.fillRect(0,0,mini.width,mini.height);
 if(s&&s.ok){const sx=(MB.x0-s.wx)/(s.ex-s.wx)*s.canvas.width,sy=(MB.z0-s.nz)/(s.sz-s.nz)*s.canvas.height,sw=(MB.x1-MB.x0)/(s.ex-s.wx)*s.canvas.width,sh=(MB.z1-MB.z0)/(s.sz-s.nz)*s.canvas.height;try{g.drawImage(s.canvas,sx,sy,sw,sh,0,0,mini.width,mini.height)}catch(e){}}
 drawMini()}
const m2=(x,z)=>[(x-MB.x0)/(MB.x1-MB.x0)*mini.width,(z-MB.z0)/(MB.z1-MB.z0)*mini.height];
function drawMini(){if(!miniBg)return;mg.drawImage(miniBg,0,0);places.forEach(p=>{if(!vis(p))return;const [x,y]=m2(p.x,p.z);mg.fillStyle=T.cats[p.type].c;mg.beginPath();mg.arc(x,y,2.6,0,7);mg.fill()});
 const [cx,cy]=m2(C.position.x,C.position.z);const d=new THREE.Vector3();C.getWorldDirection(d);const a=Math.atan2(d.z,d.x);mg.fillStyle='rgba(255,255,255,.22)';mg.beginPath();mg.moveTo(cx,cy);mg.arc(cx,cy,26,a-.5,a+.5);mg.fill();mg.fillStyle='#e23b2f';mg.strokeStyle='#fff';mg.lineWidth=2;mg.beginPath();mg.arc(cx,cy,5,0,7);mg.fill();mg.stroke()}
mini.onclick=e=>{const r=mini.getBoundingClientRect();const x=MB.x0+(e.clientX-r.left)/r.width*(MB.x1-MB.x0),z=MB.z0+(e.clientY-r.top)/r.height*(MB.z1-MB.z0);if(mode==='walk'){C.position.x=x;C.position.z=z}else flyTo([x-40,60,z+60],[x,0,z])};

/* ---------- 루프 ---------- */
let last=performance.now(),acc=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(tw){const k=Math.min(1,(now-tw.t0)/tw.ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;C.position.lerpVectors(tw.fp,tw.p,e);O.target.lerpVectors(tw.ft,tw.t,e);if(k>=1)tw=null}
 if(mode==='walk')walkStep(dt);else O.update();
 W.focus=mode==='walk'?C.position:O.target;W.update(now/1000,dt);W.renderer.render(W.scene,C);updLabels();
 acc+=dt;if(acc>.25){acc=0;drawMini()}}
setInterval(()=>{renderTop();if(tab==='today')renderPanel()},60000);
window.__app={go,select,places,setMode,walkAt,setTab:k=>{tab=k;renderAll()},W};
boot();
})();
