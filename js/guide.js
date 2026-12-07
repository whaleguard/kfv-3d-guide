/* 한국민속촌 고객 안내 — 지도 · 공연 · 길찾기 · 시설 · 거리뷰 · 3D */
(function(){
'use strict';
const LF=window.L;
const I=KFV_INFO,P=KFV_PLACES,T=I18N,M=KFV_MEDIA,RG=KFV_ROUTE;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico=(n,c='')=>`<svg class="ico ${c}"><use href="#i-${n}"/></svg>`;
const MOB=()=>innerWidth<=820;

/* ---------- 문구 ---------- */
const G={
 kfv:['한국민속촌','Korean Folk Village','韩国民俗村','韓国民俗村'],
 tShows:['공연','Shows','演出','公演'],tShows2:['공연·행사','Shows','演出·活动','公演・行事'],tPlaces:['시설','Places','设施','施設'],tFood:['먹거리','Food','美食','グルメ'],tExplore:['둘러보기','Explore','游览','見どころ'],tInfo:['이용안내','Visitor info','游客须知','ご利用案内'],
 mMap:['지도','Map','地图','地図'],mSv:['거리뷰','Street view','街景','ストリート'],
 todayHours:['오늘 운영','Open today','今日开放','本日の営業'],hoursCheck:['운영시간 공식 확인','Check hours','请确认开放时间','営業時間を確認'],
 nextShow:['다음 공연','Next show','下一场演出','次の公演'],left:['분 남음',' min left','分钟后','分後'],live:['공연 중','On now','演出中','公演中'],
 venue:['공연장','Venue','演出场地','会場'],alarm:['알림 받기','Remind me','提醒我','通知'],alarmOn:['알림 설정됨','Reminder on','已设提醒','通知オン'],alarm10:['알림 받기(10분 전)','Remind me (10 min before)','提前10分钟提醒','10分前に通知'],
 route:['길찾기','Directions','路线','道案内'],pastVideo:['지난 공연 영상','Past performance','往期演出视频','過去の公演映像'],
 todaySched:['오늘 공연 시간표','Today\'s shows','今日演出时间表','本日の公演スケジュール'],noMore:['오늘 공연이 모두 끝났습니다','No more shows today','今日演出已全部结束','本日の公演は終了しました'],
 todayTimes:['오늘 회차','Today\'s times','今日场次','本日の回'],sameVenue:['이 공연장의 다른 공연','More at this venue','该场地的其他演出','この会場の他の公演'],dur:['소요시간','Duration','时长','所要時間'],about:['약','approx.','约','約'],min:['분',' min','分钟','分'],
 walkMin:['도보','Walk','步行','徒歩'],endRoute:['안내 종료','End','结束导航','案内終了'],via:['지나','via','经过','経由'],to:['까지','to','前往','まで'],straight:['직진','','',''],
 from:['출발','From','出发','出発'],fromGate:['정문(대관문)에서','from the Main Gate','从正门出发','正門から'],fromHere:['내 위치에서','from your location','从您的位置','現在地から'],
 search:['공연·시설·먹거리 검색','Search shows, places, food','搜索演出、设施、美食','公演・施設・グルメを検索'],
 aiBooth:['AI 부스','AI booths','AI体验亭','AIブース'],nearby:['근처','Nearby','附近','近く'],enterGate:['정문으로 입장하기','Enter through the main gate','从正门入场','正門から入場'],exitWalk:['나가기','Exit','退出','終了'],walkHintM:['화면을 끌어 둘러보고, 왼쪽 원을 밀어 걸어가세요','Drag to look around, push the left circle to walk','拖动屏幕环顾四周，推动左侧圆圈行走','画面をドラッグして見回し、左の円で歩きます'],walkHintPC:['마우스로 끌어 둘러보고, W A S D 또는 방향키로 걸어가세요 (Shift 빠르게)','Drag to look, walk with W A S D / arrow keys (Shift = faster)','拖动鼠标环顾，用 W A S D 或方向键行走（Shift 加速）','ドラッグで見回し、W A S D / 矢印キーで歩行（Shift で速く）'],cEvent:['겨울 행사','Winter event','冬季活动','冬イベント'],evFee:['요금','Fee','费用','料金'],evFree:['무료','Free','免费','無料'],evWd:['월~목','Mon–Thu','周一至周四','月〜木'],evWe:['금·토·일·공휴일','Fri–Sun & holidays','周五至周日及节假日','金土日・祝日'],evApprox:['행사 안내도 기준 대략 위치','Approximate spot (from the event map)','按活动导览图的大致位置','案内図に基づくおおよその位置'],evImg:['이미지는 연출 예시(AI 생성)입니다','Illustrative image (AI-generated)','图片为示意（AI生成）','画像はイメージ（AI生成）です'],evToday:['오늘 운영','Today','今日时间','本日の時間'],evSame:['같은 장소 다른 행사','More at this spot','同地点其他活动','同じ場所の他のイベント'],evIncl:['입장권 외 별도 요금 없음','No extra charge','无额外费用','追加料金なし'],evNote:['안내','Note','提示','ご案内'],evPeriod:['기간','Period','时间','期間'],evPlace:['장소','Place','地点','場所'],evMap:['행사 위치 지도에서 보기','Show event spots on map','在地图上查看活动地点','地図でイベント会場を見る'],evDone:['오늘 운영 종료','Finished for today','今日已结束','本日終了'],evSoon:['곧 시작','Starts later','稍后开始','このあと'],evNow:['운영 중','On now','进行中','開催中'],cShow:['공연','Shows','演出','公演'],cExp:['체험','Experiences','体验','体験'],cFood:['먹거리','Food','美食','グルメ'],cShop:['상점','Shops','商店','ショップ'],cFac:['편의','Amenities','便民','便利施設'],cRide:['놀이','Rides','游乐','アトラクション'],cPhoto:['포토존','Photo spots','拍照点','フォトスポット'],cAll:['전체','All','全部','すべて'],
 back:['뒤로','Back','返回','戻る'],more:['자세히 보기','Details','查看详情','詳しく見る'],
 official:['공식 안내','Official page','官方页面','公式ページ'],menu:['메뉴·가격','Menu & prices','菜单·价格','メニュー・価格'],
 showOnMap:['지도에서 보기','View on map','在地图上查看','地図で見る'],nearest:['가장 가까운','Nearest','最近的','最寄りの'],
 qWC:['화장실','Restroom','洗手间','トイレ'],qAid:['의무실·AED','First aid · AED','医务室·AED','救護室・AED'],qNurse:['수유실','Nursing room','哺乳室','授乳室'],qInfo:['안내소','Info center','咨询处','案内所'],qFood:['식당','Food','餐厅','食堂'],
 svTitle:['실제 현장 사진으로 둘러보기','Walk through real photos','实景照片游览','実写真で見て回る'],svNote:['2026년 12월 현장 촬영 사진입니다. 지도에 표시된 위치는 사진 내용으로 정한 대략 위치입니다.','Photos taken on site, Dec 2026. Map positions are approximate.','2026年12月实地拍摄，地图位置为大致位置。','2026年12月の現地写真。地図上の位置はおおよそです。'],
 v3dTitle:['3D로 둘러보기','Explore in 3D','3D游览','3Dで見る'],v3dNote:['위성사진과 지도 데이터로 다시 만든 3D입니다. 건물은 실제와 다를 수 있습니다.','A 3D reconstruction from satellite and map data. Buildings may differ from reality.','根据卫星图和地图数据重建的3D，建筑可能与实际不同。','衛星写真と地図データから再構成した3Dです。建物は実際と異なる場合があります。'],
 courses:['추천 코스','Suggested routes','推荐路线','おすすめコース'],events:['진행 중인 행사','Current events','正在进行的活动','開催中のイベント'],
 aiTitle:['AI 체험관 (입점 제안)','AI Heritage Zone (proposal)','AI体验馆（入驻提案）','AI体験館（出店提案）'],aiNote:['(주)고래등 제안 · 관광안내소 옆 차양 아래 7.5m × 2.4m · 운영시간·요금은 확정 후 안내','Proposed by Goraedeung · next to the Tourist Info Center, 7.5 m × 2.4 m under the awning · hours & prices after confirmation','高来登公司提案 · 旅游咨询处旁遮阳棚下 7.5m×2.4m · 时间与价格确认后公布','（株）コレドゥン提案・観光案内所横の庇の下 7.5m×2.4m・時間と料金は確定後に案内'],
 tickets:['이용권','Tickets','门票','チケット'],buy:['이용권 구매','Buy tickets','购买门票','チケット購入'],gettingHere:['오시는 길','Getting here','交通','アクセス'],
 loading3d:['3D 불러오는 중…','Loading 3D…','正在加载3D…','3D読み込み中…'],overview:['전체 보기','Overview','全景','全体'],gate:['정문','Main gate','正门','正門'],walk:['걸어보기','Walk','漫游','散策'],night:['밤','Night','夜晚','夜'],snow:['눈','Snow','雪','雪'],
 notifTitle:['곧 공연이 시작됩니다','A show is about to start','演出即将开始','まもなく公演が始まります'],notifSet:['공연 10분 전에 알려드립니다','We\'ll remind you 10 minutes before','将在演出前10分钟提醒您','公演10分前にお知らせします'],notifOff:['알림을 껐습니다','Reminder removed','已取消提醒','通知をオフにしました'],notifBlocked:['브라우저 알림이 꺼져 있어 화면 안내로만 알려드립니다','Browser notifications are off; we\'ll alert you on screen','浏览器通知已关闭，将在页面内提醒','ブラウザ通知がオフのため画面内でお知らせします'],
 gpsOut:['민속촌 밖이라 정문에서 출발하는 길로 안내합니다','You\'re outside the village; showing the route from the Main Gate','您不在园内，将从正门开始导航','園外のため正門からの経路を表示します'],gpsNo:['위치를 확인할 수 없어 정문에서 출발합니다','Location unavailable; starting from the Main Gate','无法获取位置，从正门出发','位置情報が取得できないため正門から出発します'],
 vidNote:['관람객이 촬영해 유튜브에 공개한 참고 영상입니다','Reference video uploaded by a visitor on YouTube','观众拍摄并公开在YouTube的参考视频','観客が撮影しYouTubeで公開した参考映像です'],
 credit:['지도 사진 © Esri · 길 데이터: 네이버 지도 바탕 분석 · 시설·공연: 한국민속촌 공식 정보(2026-12-07 기준) · 변경될 수 있음','Imagery © Esri · Paths derived from Naver Map base · Facilities & shows: official KFV data (as of 2026-12-07) · subject to change','影像 © Esri · 路线基于Naver地图 · 设施与演出：韩国民俗村官方信息（截至2026-12-07）','画像 © Esri・経路はNaver地図をもとに解析・施設と公演：韓国民俗村公式情報（2026-12-07時点）'],
 open:['운영 중','Open','运营中','営業中'],beforeOpen:['개장 전','Before opening','开园前','開園前'],afterClose:['운영 종료','Closed today','今日已闭园','本日終了'],closed:['현재 미운영','Unavailable','暂停开放','休止中'],planned:['입점 예정(제안)','Proposed','拟入驻','出店予定'],unknown:['현장 확인','Check on site','请现场确认','現地確認'],
 adult:['어른','Adult','成人','大人'],child:['어린이','Child','儿童','子ども'],address:['경기도 용인시 기흥구 민속촌로 90','90 Minsokchon-ro, Giheung-gu, Yongin-si, Gyeonggi-do','京畿道龙仁市器兴区民俗村路90','京畿道龍仁市器興区民俗村路90'],
 bus:['대중교통','Public transport','公共交通','公共交通'],parking:['주차','Parking','停车','駐車'],small:['소형','Car','小型车','小型車'],large:['대형','Bus','大型车','大型車'],disabled:['장애인 차량','Disabled','残疾人车辆','障がい者車両'],
 dayTicket:['종일권','Day ticket','全天票','1日券'],pmTicket:['오후·야간권','Afternoon / night ticket','下午·夜间票','午後・夜間券'],discounts:['할인','Discounts','优惠','割引'],annual:['연간회원','Annual pass','年卡','年間パス'],group:['단체 예약','Group booking','团体预约','団体予約'],
 hoursT:['운영시간','Hours','开放时间','営業時間'],photoBy:['사진: 한국민속촌','Photo: Korean Folk Village','图片：韩国民俗村','写真：韓国民俗村'],
 rideFor:['키 기준','Height rule','身高要求','身長制限'],nearbyFac:['주변 편의시설','Nearby amenities','附近便民设施','周辺の便利施設']
};
const LI={ko:0,en:1,zh:2,ja:3};
let L=(()=>{try{const s=localStorage.getItem('kfv-lang');if(s)return s}catch(e){}const n=(navigator.language||'ko').slice(0,2);return ['en','zh','ja'].includes(n)?n:'ko'})();
const g=k=>G[k]?(G[k][LI[L]]||G[k][0]):((T.ui[k]&&(T.ui[k][L]||T.ui[k].ko))||k);
const li=()=>({en:0,zh:1,ja:2}[L]);
const nm=t=>{if(L==='ko')return t;const n=T.names[t];if(n)return n[li()];const m=t.match(/^(화장실|흡연실|공중전화|물품보관함|수유실) \((.+)\)$/);if(m){const base={'화장실':['Restroom','洗手间','トイレ'],'흡연실':['Smoking area','吸烟室','喫煙所'],'공중전화':['Public telephone','公用电话','公衆電話'],'물품보관함':['Lockers','储物柜','コインロッカー'],'수유실':['Nursing room','哺乳室','授乳室']}[m[1]][li()];return base+' ('+trSummary(m[2],L)+')'}return trSummary(t,L)};
const ds=(t,d)=>{if(L==='ko')return d;const x=T.desc[t];return x?x[li()]:''};
const won=n=>L==='ko'?n.toLocaleString('ko-KR')+'원':'₩'+n.toLocaleString('en-US');
const trL=s=>L==='ko'?s:trSummary(s,L);

/* ---------- 시간 (항상 한국 시간) ---------- */
const kst=()=>new Date(Date.now()+(new Date().getTimezoneOffset()+540)*60000);
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hmOf=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const nowM=()=>{const d=kst();return d.getHours()*60+d.getMinutes()+d.getSeconds()/60};
const isWeekend=()=>{const d=kst();return [0,5,6].includes(d.getDay())||I.holidays.includes(ymd(d))};
const parkHours=()=>I.hours.byDate[ymd(kst())]||null;
function parkPhase(){const h=parkHours();if(!h)return null;const [a,b]=h.split('–');const m=nowM();return m<hmOf(a)?'beforeOpen':m>=hmOf(b)?'afterClose':'in'}
function todayShows(){const we=isWeekend();const arr=[];I.shows.forEach(s=>(we?s.e:s.d).forEach(t=>arr.push({t,s})));return arr.sort((a,b)=>a.t.localeCompare(b.t))}
function fmtLeft(dm){dm=Math.round(dm);if(dm<=0)return g('live');if(dm<60)return L==='ko'?dm+'분 남음':L==='en'?dm+' min left':L==='zh'?dm+'分钟后':dm+'分後';const h=Math.floor(dm/60),r=dm%60;return ({ko:`${h}시간 ${r}분 남음`,en:`in ${h}h ${r}m`,zh:`${h}小时${r}分钟后`,ja:`${h}時間${r}分後`})[L]}

/* ---------- 장소 ---------- */
const CAT={PERFORMANCE:['show','#92545A','cShow'],ATTRACTION:['ride','#4E8571','cRide'],EXPERIENCE_EXHIBITION:['exp','#9A7646','cExp'],GROUP_EXPERIENCE:['exp','#9A7646','cExp'],PHOTO_ZONE:['photo','#8a6a8f','cPhoto'],RESTAURANT:['food','#AE7547','cFood'],GIFT_SHOP:['shop','#70628D','cShop'],CONVENIENCE_FACILITY:['fac','#60849A','cFac'],AI_ZONE:['ai','#7a1f1f','aiTitle'],EVENT:['event','#5B3FA0','cEvent']};
const places=P.map((p,i)=>({i,type:p[0],t:p[1],lat:p[2],lng:p[3],sum:p[4],desc:p[5],open:!!p[6],img:p[7],slug:p[8]}));
const AIZ={i:places.length,type:'AI_ZONE',t:'AI 체험관',lat:37.258214,lng:127.116372,sum:'',desc:'',open:false,planned:true};places.push(AIZ);
const EV=window.KFV_EVENTS;const evOn=()=>{const n=ymd(kst());return !!EV&&EV.from<=n&&EV.to>=n};
if(EV&&evOn())EV.items.forEach(it=>{const vn=EV.venues[it.v];places.push({i:places.length,type:'EVENT',t:it.t.ko,lat:vn[0],lng:vn[1],sum:'위치:'+vn[2].ko,desc:it.d.ko,open:true,ev:it,vn,img:'',own:'img/ev/'+it.k+'.jpg'})});
const evTimes=it=>(isWeekend()?it.we:it.wd);
function evPhase(it){const m=nowM();const rs=evTimes(it).split(',').map(x=>x.trim()).map(r=>{const [a,b]=r.split('–');return [hmOf(a),b?hmOf(b):hmOf(a)+40]});if(rs.some(([a,b])=>m>=a&&m<b))return 'evNow';if(rs.some(([a])=>m<a))return 'evSoon';return 'evDone'}
const evLabel=p=>'❄ '+p.vn[2][L];
const byT=t=>places.find(p=>p.t===t);
const imgURL=p=>p.own?p.own:(p.img?I.links.img+p.img:'');
function status(p){if(p.planned)return ['planned','w'];if(p.ev){const ph=evPhase(p.ev);return [ph,ph==='evNow'?'o':ph==='evSoon'?'w':'c']}if(!p.open)return ['closed','c'];const ph=parkPhase();if(ph==='beforeOpen')return ['beforeOpen','w'];if(ph==='afterClose')return ['afterClose','w'];if(ph===null)return ['unknown','w'];return ['open','o']}
const pname=p=>p.ev?p.ev.t[L]:p.type==='AI_ZONE'?g('aiTitle').replace(/ \(.*\)|（.*）/,''):nm(p.t);
const locOf=p=>((p.sum.match(/위치:([^/]+)/)||[])[1]||'').trim();
const facSub=p=>/^화장실/.test(p.t)?'wc':/의무실|AED/.test(p.t)?'aid':/수유|유아/.test(p.t)?'baby':/안내소/.test(p.t)?'info':/보관/.test(p.t)?'lock':/흡연/.test(p.t)?'smoke':'fac';

/* 아이콘(마커 안) */
const PATH={event:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',show:'<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',ride:'<circle cx="12" cy="11" r="7"/><path d="M12 4v14M5 11h14M7 6l10 10M17 6L7 16"/><path d="M8 21h8"/>',exp:'<path d="M12 3l2.6 5.6 6 .7-4.5 4 1.2 6L12 16.4 6.7 19.3l1.2-6-4.5-4 6-.7z"/>',photo:'<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l2-3h4l2 3"/>',food:'<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>',shop:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',wc:'<circle cx="8" cy="5" r="1.6"/><circle cx="16" cy="5" r="1.6"/><path d="M8 8v12M6 10h4M16 8l-2 7h4l-2-7M16 15v5"/>',aid:'<path d="M12 5v14M5 12h14"/>',baby:'<circle cx="12" cy="7" r="3"/><path d="M7 21v-5a5 5 0 0 1 10 0v5"/>',info:'<path d="M12 10v8M12 6v.5"/>',lock:'<rect x="5" y="10" width="14" height="10" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',smoke:'<path d="M3 15h14v3H3zM19 15v3M21 15v3M18 12c0-2 2-2 2-4"/>',fac:'<circle cx="12" cy="12" r="3"/>',ai:'<path d="M5 18L10 6l5 12M7 14h6M18 6v12"/>'};
const keyOf=p=>{const c=CAT[p.type][0];return c==='fac'?facSub(p):c};

/* ---------- 지도 ---------- */
const map=LF.map('map',{zoomControl:false,attributionControl:false,minZoom:15,maxZoom:20,zoomSnap:.25,wheelPxPerZoomLevel:90,maxBounds:[[37.2500,127.1060],[37.2680,127.1320]],maxBoundsViscosity:.8,tap:true});
LF.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:19,maxZoom:20,crossOrigin:true}).addTo(map);
const HOME=[[37.2566,127.1150],[37.2618,127.1255]];
if(MOB())map.setView([37.25800,127.12030],15.5);else map.fitBounds(HOME,{paddingTopLeft:[360,20],paddingBottomRight:[0,0]});
$('#zin').onclick=()=>map.zoomIn();$('#zout').onclick=()=>map.zoomOut();
const zonesDef=[['zone_sang',37.258560,127.117420],['zone_min',37.260188,127.121891],['zone_nori',37.257574,127.119972],['zone_jang',37.259918,127.124543],['zone_park',37.256763,127.114442]];
const lmDef=[['gate',37.258115,127.116586,'gate',1],['공연장',37.260286,127.120884,'gate',1],['AI',AIZ.lat,AIZ.lng,'cube',0],['전통민속관',37.259077,127.122235,'pin',0],['양반가',37.261032,127.122543,'pin',0]];
const zoneM=zonesDef.map(([k,la,ln])=>{const m=LF.marker([la,ln],{icon:LF.divIcon({className:'',html:`<div class="zl">${esc(g(k))}</div>`,iconSize:[0,0]}),interactive:true,keyboard:false,zIndexOffset:-100}).addTo(map);m.on('click',()=>map.flyTo([la,ln],18,{duration:.8}));m.k=k;return m});
const lmM=lmDef.map(([k,la,ln,ic,dark])=>{const m=LF.marker([la,ln],{icon:LF.divIcon({className:'',iconSize:[0,0]}),zIndexOffset:500}).addTo(map);m.k=k;m.ic=ic;m.dark=dark;m.on('click',()=>{if(k==='AI')openDetail(AIZ);else if(k==='gate')openDetail(byT('관광 안내소'),true);else if(k==='공연장')openDetail(byT('풍물한가락'));else{const p=places.find(q=>q.t===k);if(p)openDetail(p);else map.flyTo([la,ln],18.5)}});return m});
function lmLabel(m){if(m.k==='gate')return L==='ko'?'대관문':g('gate');if(m.k==='AI')return g('aiTitle').replace(/ \(.*\)|（.*）/,'');if(m.k==='공연장')return g('venue');return nm(m.k)}
function drawLm(){lmM.forEach(m=>m.setIcon(LF.divIcon({className:'',iconSize:[0,0],html:`<div class="lm ${m.dark?'dark':''}">${ico(m.ic)}${esc(lmLabel(m))}</div>`})));zoneM.forEach(m=>m.setIcon(LF.divIcon({className:'',iconSize:[0,0],html:`<div class="zl">${esc(g(m.k))}</div>`})))}
/* 시설 마커 */
const pmk=places.map(p=>{if(p.type==='AI_ZONE')return null;const k=keyOf(p);const sm=p.type==='CONVENIENCE_FACILITY'||p.type==='GROUP_EXPERIENCE';
 const m=LF.marker([p.lat,p.lng],{icon:LF.divIcon({className:'',iconSize:[0,0],html:`<div class="pm ${sm?'sm':''}" style="--c:${CAT[p.type][1]}"><svg viewBox="0 0 24 24">${PATH[k]||PATH.fac}</svg></div>`}),riseOnHover:true});m.p=p;m.on('click',()=>openDetail(p));return m});
let chip='';
function prio(p){if(p.type==='EVENT')return p.ev.cat==='photo'||p.ev.cat==='make'?6:8;if(p.type==='PERFORMANCE')return 9;if(p.type==='AI_ZONE')return 9;if(p.t==='관광 안내소')return 8;if(p.type==='ATTRACTION')return 6;if(p.type==='RESTAURANT')return p.open?7:3;if(p.type==='EXPERIENCE_EXHIBITION')return 6;if(p.type==='PHOTO_ZONE')return 5;if(p.type==='GIFT_SHOP')return 5;if(/^화장실/.test(p.t))return 6;if(p.type==='GROUP_EXPERIENCE')return 1;return 3}
function chipMatch(p){if(!chip)return true;const c=CAT[p.type][0];return chip===c||(chip==='exp'&&c==='exp')}
let selP=null,routeDest=null;
function refreshMarkers(){const z=map.getZoom();const placed=[];const sz=map.getSize();
 /* 라벨(대관문·공연장 > 구역 > 기타) 겹침 정리 */
 const boxes=[];const fits=(pt,w,h,dy)=>{const b={x0:pt.x-w/2,x1:pt.x+w/2,y0:pt.y-h/2+dy,y1:pt.y+h/2+dy};if(boxes.some(o=>b.x0<o.x1&&b.x1>o.x0&&b.y0<o.y1&&b.y1>o.y0))return false;boxes.push(b);return true};
 const lab=[...lmM.filter(m=>m.dark).map(m=>[m,'lm']),...zoneM.map(m=>[m,'zl']),...lmM.filter(m=>!m.dark).map(m=>[m,'lm'])];
 lab.forEach(([m,t])=>{let show;if(t==='zl')show=z<18.25&&!chip;else show=(m.dark?z>=15.5:z>=17.25)&&(!chip||(m.k==='AI'&&chip==='exp'));
  if(show){const pt=map.latLngToContainerPoint(m.getLatLng());const txt=t==='zl'?g(m.k):lmLabel(m);const w=txt.length*(t==='zl'?17:14)+(t==='zl'?30:44),h=t==='zl'?36:32;show=fits(pt,w,h,t==='zl'?0:-24);if(show&&t==='lm')placed.push(pt)}
  show?m.addTo(map):m.remove()});
 const minP=chip?0:(z<16.75?99:z<17.5?8:z<18.25?6:z<19?4:1);
 const cand=pmk.filter(Boolean).filter(m=>{const p=m.p;if(p===selP||p===routeDest)return true;if(!chipMatch(p))return false;if(chip)return true;return prio(p)>=minP}).sort((a,b)=>(b.p===selP)-(a.p===selP)||prio(b.p)-prio(a.p));
 const gap=z>=19?18:26;const shown=new Set();
 cand.forEach(m=>{const pt=map.latLngToContainerPoint(m.getLatLng());if(pt.x<-40||pt.y<-40||pt.x>sz.x+40||pt.y>sz.y+40)return;if(m.p!==selP&&m.p!==routeDest&&placed.some(q=>Math.abs(q.x-pt.x)<gap&&Math.abs(q.y-pt.y)<gap))return;placed.push(pt);shown.add(m)});
 pmk.forEach(m=>{if(!m)return;if(shown.has(m)){if(!map.hasLayer(m))m.addTo(map);const el=m.getElement();if(el){const d=el.firstChild;d.classList.toggle('sel',m.p===selP);d.classList.toggle('soon',soonSet.has(m.p.t))}}else if(map.hasLayer(m))m.remove()})}
map.on('zoomend moveend',refreshMarkers);

/* ---------- 내 위치 ---------- */
let me=null,meM=null;const IN_BOUNDS=LF.latLngBounds([37.2552,127.1120],[37.2630,127.1270]);
function locate(cb){if(!navigator.geolocation){cb&&cb(null);return}navigator.geolocation.getCurrentPosition(pos=>{me=[pos.coords.latitude,pos.coords.longitude];if(!meM)meM=LF.marker(me,{icon:LF.divIcon({className:'',html:'<div class="me"></div>',iconSize:[0,0]}),zIndexOffset:900}).addTo(map);else meM.setLatLng(me);cb&&cb(me)},()=>cb&&cb(null),{enableHighAccuracy:true,timeout:7000,maximumAge:30000})}
$('#locate').onclick=()=>locate(p=>{if(p&&IN_BOUNDS.contains(p))map.flyTo(p,18.5);else{toast(p?g('gpsOut'):g('gpsNo'));map.flyTo([37.25822,127.11672],18.5)}});

/* ---------- 길찾기 (보행 격자 A*) ---------- */
const GW=RG.w,GH=RG.h,COST=new Uint8Array(GW*GH);
(()=>{const cm={a:1,b:2,c:3,e:6,d:8,'#':0};let k=0;RG.rle.replace(/([a-e#])(\d*)/g,(_,c,n)=>{n=n?+n:1;COST.fill(cm[c],k,k+n);k+=n})})();
const NT=2**RG.z;const txf=l=>(l+180)/360*NT,tyf=a=>{const r=a*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*NT};
const ll2c=(la,ln)=>[((txf(ln)-RG.ix0)*256-RG.ox)/RG.cell,((tyf(la)-RG.iy0)*256-RG.oy)/RG.cell];
const c2ll=(cx,cy)=>{const X=(cx*RG.cell+RG.ox)/256+RG.ix0,Y=(cy*RG.cell+RG.oy)/256+RG.iy0;const lng=X/NT*360-180,n=Math.PI-2*Math.PI*Y/NT;return [Math.atan(Math.sinh(n))*180/Math.PI,lng]};
const CELLM=RG.cell*40075016.686*Math.cos(37.259*Math.PI/180)/NT/256;
function snap(cx,cy){cx=Math.round(cx);cy=Math.round(cy);for(let r=0;r<25;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=GW||y>=GH)continue;const c=COST[y*GW+x];if(c>0&&c<=3)return [x,y]}return null}
function astar(s,e){const N=GW*GH,gS=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),closed=new Uint8Array(N);const si=s[1]*GW+s[0],ei=e[1]*GW+e[0];gS[si]=0;
 const heap=[[0,si]];const push=(f,i)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return top};
 const ex=e[0],ey=e[1];const D=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];let it=0;
 while(heap.length&&it++<400000){const [,i]=pop();if(closed[i])continue;closed[i]=1;if(i===ei)break;const x=i%GW,y=(i/GW)|0;
  for(const [dx,dy,dd] of D){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const ni=ny*GW+nx;const c=COST[ni];if(!c||closed[ni])continue;if(dx&&dy&&(!COST[y*GW+nx]||!COST[ny*GW+x]))continue;const ng=gS[i]+dd*c;if(ng<gS[ni]){gS[ni]=ng;from[ni]=i;push(ng+Math.hypot(nx-ex,ny-ey),ni)}}}
 if(from[ei]<0&&si!==ei)return null;const path=[];for(let i=ei;i!==-1;i=from[i])path.push([i%GW,(i/GW)|0]);return path.reverse()}
function los(a,b){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);const ca=Math.max(COST[a[1]*GW+a[0]],COST[b[1]*GW+b[0]]);for(let k=1;k<n;k++){const x=Math.round(a[0]+(b[0]-a[0])*k/n),y=Math.round(a[1]+(b[1]-a[1])*k/n);const c=COST[y*GW+x];if(!c||c>ca)return false}return true}
function simplify(p){if(p.length<3)return p;const o=[p[0]];let i=0;while(i<p.length-1){let j=Math.min(p.length-1,i+60);while(j>i+1&&!los(p[i],p[j]))j--;o.push(p[j]);i=j}return o}
function chaikin(pts,n=2){for(let k=0;k<n;k++){const o=[pts[0]];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(pts[pts.length-1]);pts=o}return pts}
let routeLayer=null,routeLab=null,routeStart=null;
const GATE_IN=[37.25822,127.11672];
function startRoute(p){const go=st=>{routeStart=st;const s=snap(...ll2c(...st.ll)),e=snap(...ll2c(p.lat,p.lng));if(!s||!e){toast('—');return}
  const raw=astar(s,e);if(!raw){toast('—');return}const cells=chaikin(simplify(raw));const ll=cells.map(c=>c2ll(c[0]+.5,c[1]+.5));ll.unshift(st.ll);ll.push([p.lat,p.lng]);
  let dist=0;for(let i=1;i<ll.length;i++)dist+=map.distance(ll[i-1],ll[i]);clearRoute(true);routeDest=p;
  routeLayer=LF.layerGroup([LF.polyline(ll,{color:'#fff',weight:9,opacity:.9,lineCap:'round',lineJoin:'round'}),LF.polyline(ll,{color:'#2c6e4f',weight:5,opacity:1,dashArray:'1 10',lineCap:'round'}),LF.circleMarker(st.ll,{radius:7,color:'#fff',weight:3,fillColor:'#2f6bff',fillOpacity:1}),LF.circleMarker([p.lat,p.lng],{radius:7,color:'#2c6e4f',weight:3,fillColor:'#fff',fillOpacity:1})]).addTo(map);
  const mins=Math.max(1,Math.round(dist/62));const mid=ll[Math.floor(ll.length/2)];
  routeLab=LF.marker(mid,{icon:LF.divIcon({className:'',iconSize:[0,0],html:`<div class="rlab">${ico('walk')}${esc(g('walkMin'))} ${mins}${L==='en'?' min':g('min')} · ${Math.round(dist/10)*10}m</div>`}),interactive:false,zIndexOffset:800}).addTo(map);
  const via=viaName(ll,p);const dn=pname(p);
  $('#rbt').textContent=L==='ko'?(via?`${via} 지나 ${dn}까지`:`${dn}까지`):L==='en'?(via?`To ${dn} via ${via}`:`To ${dn}`):L==='zh'?(via?`经过${via}前往${dn}`:`前往${dn}`):(via?`${via}を通って${dn}まで`:`${dn}まで`);
  $('#rbs').textContent=`${g('walkMin')} ${mins}${L==='en'?' min':g('min')} · ${Math.round(dist/10)*10}m · ${st.here?g('fromHere'):g('fromGate')}`;
  $('#rban').classList.add('show');document.body.classList.add('routing');if(mode==='3d'){const sr=()=>{if(window.V3D&&V3D.showRoute)V3D.showRoute(ll);else setTimeout(sr,500)};sr()}map.fitBounds(LF.latLngBounds(ll),{paddingTopLeft:[MOB()?30:380,MOB()?110:90],paddingBottomRight:[MOB()?30:60,MOB()?140:60],maxZoom:19});refreshMarkers();if(MOB())setSheet(false)};
 locate(pos=>{if(pos&&IN_BOUNDS.contains(pos))go({ll:pos,here:true});else{if(pos)toast(g('gpsOut'));go({ll:GATE_IN,here:false})}})}
function viaName(ll,dest){const named=[...zonesDef.map(z=>({n:g(z[0]),la:z[1],ln:z[2]})),...[['내삼문',37.258931,127.118342],['장터',37.259667,127.124547],['전통민속관',37.259077,127.122235],['공연장',37.260286,127.120894],['회전목마',37.25766,127.1194]].map(x=>({n:x[0]==='공연장'?g('venue'):nm(x[0]),la:x[1],ln:x[2]}))];
 const mid=ll.slice(Math.floor(ll.length*.3),Math.floor(ll.length*.75));let best=null,bd=45;named.forEach(o=>{if(map.distance([o.la,o.ln],[dest.lat,dest.lng])<60)return;mid.forEach(q=>{const d=map.distance(q,[o.la,o.ln]);if(d<bd){bd=d;best=o.n}})});return best}
function clearRoute(keep){if(window.V3D&&V3D.clearRoute)V3D.clearRoute();if(routeLayer){map.removeLayer(routeLayer);routeLayer=null}if(routeLab){map.removeLayer(routeLab);routeLab=null}routeDest=null;if(!keep){$('#rban').classList.remove('show');document.body.classList.remove('routing');refreshMarkers()}}
$('#rbx').onclick=()=>clearRoute();

/* ---------- 알림 ---------- */
const ALK='kfv-alarms';let alarms=(()=>{try{return JSON.parse(localStorage.getItem(ALK)||'[]')}catch(e){return []}})();
const alarmKey=(t,time)=>ymd(kst())+'|'+t+'|'+time;
const hasAlarm=(t,time)=>alarms.some(a=>a.k===alarmKey(t,time));
function saveAl(){try{localStorage.setItem(ALK,JSON.stringify(alarms))}catch(e){}}
async function toggleAlarm(t,time){const k=alarmKey(t,time);if(hasAlarm(t,time)){alarms=alarms.filter(a=>a.k!==k);saveAl();toast(g('notifOff'));render();return}
 alarms.push({k,t,time,fired:false});saveAl();let ok=false;try{if('Notification' in window){if(Notification.permission==='default')await Notification.requestPermission();ok=Notification.permission==='granted'}}catch(e){}toast(ok?g('notifSet'):g('notifSet')+' · '+g('notifBlocked'));render()}
function checkAlarms(){const today=ymd(kst());const m=nowM();let ch=false;alarms=alarms.filter(a=>a.k.startsWith(today));alarms.forEach(a=>{if(a.fired)return;const dm=hmOf(a.time)-m;if(dm<=10&&dm>-5){a.fired=true;ch=true;const p=byT(a.t);const msg=`${nm(a.t)} ${a.time} · ${p?trL(locOf(p)):''}`;toast('🔔 '+g('notifTitle')+' — '+msg,8000);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}try{if('Notification' in window&&Notification.permission==='granted')new Notification(g('notifTitle'),{body:msg,tag:a.k})}catch(e){}}});if(ch)saveAl()}

/* ---------- 토스트 ---------- */
let tT=0;function toast(s,ms=3200){const t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('show'),ms)}

/* ---------- 영상 ---------- */
const vidOf=t=>M.videos[t];
const ythumb=id=>`https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const yembed=id=>`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
function showMini(t,play){const v=vidOf(t);if(!v){$('#vmini').classList.remove('show');return}const b=$('#vmb');
 b.innerHTML=play?`<iframe src="${yembed(v.id)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(nm(t))}"></iframe>`:`<img src="${ythumb(v.id)}" alt="" referrerpolicy="no-referrer"><button class="play" aria-label="play">${ico('play')}</button>`;
 $('#vmf').textContent=`${nm(t)} · ${v.date} · ${g('vidNote')}`;$('#vmini').classList.add('show');const pb=b.querySelector('.play');if(pb)pb.onclick=()=>showMini(t,true)}
$('#vmx').onclick=()=>{$('#vmini').classList.remove('show');$('#vmb').innerHTML=''};

/* ---------- 패널 ---------- */
let tab='shows',detail=null,listQ='',sheetFull=false;
const TABS=['shows','places','food','explore','info'];
const TABN={shows:'tShows',places:'tPlaces',food:'tFood',explore:'tExplore',info:'tInfo'};
function render(){renderTabs();renderPanel();renderTop();refreshMarkers()}
function renderTop(){const h=parkHours();$('#hours span').textContent=h?`${g('todayHours')} ${h.replace('–','~')}`:g('hoursCheck');$('#buy').href=I.links.ticket;$('#credit').textContent=g('credit')}
function renderTabs(){$('#tabs').innerHTML=TABS.map(k=>`<button role="tab" class="${tab===k?'on':''}" data-t="${k}">${esc(g(TABN[k]))}</button>`).join('');$$('#tabs [data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;detail=null;render();$('#panel').scrollTop=0})}
function nextShow(){const m=nowM();const list=todayShows();return {list,next:list.find(x=>hmOf(x.t)+((M.dur[x.s.t]||30))>m)}}
function showCard(x,compact){const p=byT(x.s.t);const dm=hmOf(x.t)-nowM();const v=vidOf(x.s.t);const al=hasAlarm(x.s.t,x.t);
 return `<div class="nx"><div class="ph" ${p?`data-open="${p.i}"`:''}>${p&&p.img?`<img src="${imgURL(p)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:''}${v?`<span class="play">${ico('play')}</span>`:''}</div>
 <div class="bd"><div class="kicker">${esc(g('nextShow'))}</div><h2>${esc(nm(x.s.t))}</h2><div class="pills"><span class="pill">${ico('clock')}${x.t}</span><span class="pill ${dm<=0?'live':'soft'}">${esc(fmtLeft(dm))}</span></div>
 <div class="loc">${ico('pin')}${esc(g('venue'))}: ${esc(trL(x.s.loc))}</div>
 <div class="acts3"><button class="btn ${al?'on':'pri'}" data-al="${esc(x.s.t)}|${x.t}">${ico('bell')}${esc(al?g('alarmOn'):g('alarm'))}</button><button class="btn" data-rt="${p?p.i:''}">${ico('nav')}${esc(g('route'))}</button>${v?`<button class="btn" data-vid="${esc(x.s.t)}">${ico('video')}${esc(g('pastVideo'))}</button>`:''}</div>
 <button class="btn pri full more" data-open="${p?p.i:''}">${esc(g('more'))} ›</button></div></div>`}
function timeline(list,cur){const m=nowM();return `<ol class="tl">${list.map(x=>{const past=hmOf(x.t)+(M.dur[x.s.t]||30)<m;const on=cur&&x===cur;const p=byT(x.s.t);return `<li class="${past?'past':''} ${on?'on':''}" data-open="${p?p.i:''}" data-time="${x.t}"><time>${x.t}</time><span>${esc(nm(x.s.t))}<small>${esc(trL(x.s.loc))}</small></span>${hasAlarm(x.s.t,x.t)?`<span class="bell">${ico('bell')}</span>`:''}${on?'›':''}</li>`}).join('')}</ol>`}
function evFee(it){return it.fee===null||it.fee===undefined?'':it.fee===0?g('evFree'):won(it.fee)}
function evRow(p){const it=p.ev,c=EV.cats[it.cat].c,ph=evPhase(it);const fee=evFee(it);return `<li data-open="${p.i}"><img class="th" src="${p.own}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div class="tx"><b>${esc(it.t[L])}</b><small>${ico('clock')} ${esc(evTimes(it))}${fee?' · '+esc(fee):''}</small><small>${ico('pin')} ${esc(p.vn[2][L])}</small></div><span class="tag ${ph==='evNow'?'o':ph==='evSoon'?'w':'c'}">${esc(g(ph))}</span></li>`}
function evSection(){if(!EV||!evOn())return '';const evs=places.filter(p=>p.type==='EVENT');
 const groups=Object.keys(EV.cats).map(k=>{const arr=evs.filter(p=>p.ev.cat===k);if(!arr.length)return '';return `<div class="evg"><div class="evh" style="--c:${EV.cats[k].c}"><i></i>${esc(EV.cats[k].t[L])}<small>${arr.length}</small></div><ul class="plist">${arr.map(evRow).join('')}</ul></div>`}).join('');
 return `<div class="nx evhero"><div class="ph"><img src="${EV.img}" alt="" onerror="this.remove()"></div><div class="bd"><div class="kicker">${EV.from.slice(2).replace(/-/g,'.')} – ${EV.to.slice(2).replace(/-/g,'.')}</div><h2 style="font-size:20px">${esc(EV.t[L])}</h2><p class="note" style="font-size:13px;color:var(--text)">${esc(EV.d[L])}</p><div class="acts2"><button class="btn pri" data-evmap>${ico('pin')}${esc(g('evMap'))}</button><a class="btn" href="${EV.url}" target="_blank" rel="noopener">${ico('ext')}${esc(g('official'))}</a></div></div></div>${groups}<p class="note">${esc(g('evImg'))}</p>`}
function evDetail(p,back){const it=p.ev,cat=EV.cats[it.cat],ph=evPhase(it),fee=evFee(it);const same=places.filter(q=>q.type==='EVENT'&&q!==p&&q.ev.v===it.v);
 return `${back}<div class="hero"><img src="${p.own}" alt="" onerror="this.parentNode.remove()"></div><div style="margin-top:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="cat" style="--c:${cat.c}">${esc(cat.t[L])}</span><span class="tag ${ph==='evNow'?'o':ph==='evSoon'?'w':'c'}">${esc(g(ph))}</span></div><h2>${esc(it.t[L])}</h2>${L!=='ko'?`<div class="ko">${esc(it.t.ko)}</div>`:''}<p class="desc">${esc(it.d[L])}</p>
 <table class="kv"><tr><th>${esc(g('evPlace'))}</th><td>${esc(p.vn[2][L])}${p.vn[3]?`<br><small class="note">${esc(g('evApprox'))}</small>`:''}</td></tr><tr><th>${esc(g('evWd'))}</th><td>${esc(it.wd)}</td></tr><tr><th>${esc(g('evWe'))}</th><td>${esc(it.we)}</td></tr>${fee?`<tr><th>${esc(g('evFee'))}</th><td>${esc(fee)}</td></tr>`:''}<tr><th>${esc(g('evPeriod'))}</th><td>${EV.from.replace(/-/g,'.')} – ${EV.to.replace(/-/g,'.')}</td></tr>${it.n?`<tr><th>${esc(g('evNote'))}</th><td>${esc(it.n[L])}</td></tr>`:''}</table>
 <div class="acts2"><button class="btn pri" data-rt="${p.i}">${ico('nav')}${esc(g('route'))}</button><button class="btn" data-fly="${p.i}">${ico('pin')}${esc(g('showOnMap'))}</button></div>
 ${same.length?`<h3 class="sec">${ico('layers')}${esc(g('evSame'))}</h3><ul class="plist">${same.map(evRow).join('')}</ul>`:''}
 <a class="btn full" href="${EV.url}" target="_blank" rel="noopener">${ico('ext')}${esc(g('official'))}</a><p class="note">${esc(g('evImg'))}</p>`}
function panelShows(){const {list,next}=nextShow();const now=ymd(kst());
 const ev=evSection();
 return `${next?showCard(next):`<div class="nx"><div class="bd"><h2 style="font-size:20px">${esc(g('noMore'))}</h2></div></div>`}<div class="rest"><h3 class="sec">${ico('cal')}${esc(g('todaySched'))}</h3>${timeline(list,next)}${ev?`<h3 class="sec">${ico('layers')}${esc(g('events'))}</h3>${ev}`:''}<p class="note">${esc(I.hours.note[L])}</p></div>`}
const chipDefs=[...(EV&&evOn()?[['event','cEvent']]:[]),['show','cShow'],['exp','cExp'],['food','cFood'],['shop','cShop'],['fac','cFac'],['ride','cRide'],['photo','cPhoto']];
function chipsHTML(){return chipDefs.map(([c,k])=>`<button class="chip ${chip===c?'on':''}" data-c="${c}" style="--c:${({event:'#5B3FA0',show:'#92545A',exp:'#9A7646',food:'#AE7547',shop:'#70628D',fac:'#60849A',ride:'#4E8571',photo:'#8a6a8f'})[c]}"><i></i>${esc(g(k))}</button>`).join('')}
function matchQ(p,q){if(!q)return true;q=q.toLowerCase();return (p.t+' '+(p.ev?Object.values(p.ev.t).join(' ')+' '+Object.values(p.vn[2]).join(' '):nm(p.t))+' '+p.sum+' '+(I.menus[p.t]||[]).map(m=>m[0]+' '+(T.menu[m[0]]||[]).join(' ')).join(' ')).toLowerCase().includes(q)}
function listHTML(arr){return `<ul class="plist">${arr.map(p=>{const [s,c]=status(p);return `<li data-open="${p.i}">${(p.img||p.own)?`<img class="th" src="${imgURL(p)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">`:`<span class="th" style="display:grid;place-items:center;color:#fff;background:${CAT[p.type][1]}"><svg viewBox="0 0 24 24" style="width:22px;height:22px;stroke:#fff;fill:none;stroke-width:1.8">${PATH[keyOf(p)]}</svg></span>`}<div class="tx"><b>${esc(pname(p))}</b><small>${p.ev?esc(p.vn[2][L])+' · '+esc(evTimes(p.ev)):esc(trL(locOf(p)))||esc(g(CAT[p.type][2]))}</small></div><span class="tag ${c}">${esc(g(s))}</span></li>`}).join('')||`<li class="empty">—</li>`}</ul>`}
function panelPlaces(food){const arr=places.filter(p=>food?p.type==='RESTAURANT':(chip==='food'||p.type!=='RESTAURANT')).filter(p=>food||chipMatch(p)).filter(p=>matchQ(p,listQ)).sort((a,b)=>(b.open-a.open)||prio(b)-prio(a));
 const quick=food?'':`<div class="chips">${[['qWC',p=>/^화장실/.test(p.t)],['qAid',p=>/의무실|AED/.test(p.t)],['qNurse',p=>/수유실|유아 휴게실/.test(p.t)],['qInfo',p=>p.t==='관광 안내소']].map((q,k)=>`<button class="chip" data-near="${k}">${esc(g('nearest'))} ${esc(g(q[0]))}</button>`).join('')}</div>`;
 return `<label class="search">${ico('search')}<input id="q" type="search" value="${esc(listQ)}" placeholder="${esc(g('search'))}" autocomplete="off"></label>${food?'':`<div class="chips">${chipsHTML()}</div>`}${quick}<div id="plw">${listHTML(arr)}</div>`}
const NEARF=[p=>/^화장실/.test(p.t),p=>/의무실|AED/.test(p.t),p=>/수유실|유아 휴게실/.test(p.t),p=>p.t==='관광 안내소'];
function panelExplore(){const sv=M.street;return `<h3 class="sec" style="margin-top:4px">${ico('photo')}${esc(g('svTitle'))}</h3><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">${sv.slice(0,8).map((s,k)=>`<img src="img/street/t_${s.f}.jpg" data-sv="${k}" alt="" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px;cursor:pointer">`).join('')}</div><button class="btn pri full" data-sv="0">${ico('walk')}${esc(g('mSv'))} · ${sv.length}</button><p class="note">${esc(g('svNote'))}</p>
 <h3 class="sec">${ico('cube')}${esc(g('v3dTitle'))}</h3><button class="btn full" data-3d="1">${ico('cube')}3D</button><p class="note">${esc(g('v3dNote'))}</p>
 <h3 class="sec">${ico('nav')}${esc(g('courses'))}</h3><ul class="plist">${I.courses.map((c,k)=>`<li data-course="${k}"><div class="tx"><b>${esc(c.t[L])}</b><small>${c.stops.map(n=>esc(nm(n))).join(' → ')}</small></div></li>`).join('')}</ul>
 <h3 class="sec">${ico('cube')}${esc(g('aiTitle'))}</h3>${window.BOOTH_IMG?`<img src="${window.BOOTH_IMG}" alt="" style="border-radius:10px;width:100%">`:`<button class="btn full" data-open="${AIZ.i}">${esc(g('more'))}</button>`}<div class="booths">${I.booths.map(b=>`<div><img class="bimg" src="tex/rides/booth_${b.k}.webp" alt="" loading="lazy"><b>${esc(L==='ko'?b.ko:b[L])}</b><small>${b.w}m</small></div>`).join('')}</div><p class="note">${esc(g('aiNote'))}</p>`}
function panelInfo(){const tk=I.tickets;return `<a class="btn pri big" href="${I.links.ticket}" target="_blank" rel="noopener">${ico('ticket')}${esc(g('buy'))}</a>
 <h3 class="sec">${ico('clock')}${esc(g('hoursT'))}</h3><table class="price">${Object.entries(I.hours.byDate).map(([d,h])=>`<tr><td>${d.slice(5).replace('-','.')}</td><td class="n">${h.replace('–','~')}</td></tr>`).join('')}</table><p class="note">${esc(I.hours.note[L])}</p>
 <h3 class="sec">${ico('ticket')}${esc(g('dayTicket'))}</h3><table class="price"><tr><th></th><th>${esc(g('adult'))}</th><th>${esc(g('child'))}</th></tr>${tk.day.map(r=>`<tr><td>${esc(g(r.k))}</td><td class="n">${won(r.a)}</td><td class="n">${won(r.c)}</td></tr>`).join('')}</table>
 <h3 class="sec">${ico('ticket')}${esc(g('pmTicket'))}</h3><table class="price"><tr><th></th><th>${esc(g('adult'))}</th><th>${esc(g('child'))}</th></tr>${tk.pm.map(r=>`<tr${r.s.startsWith('12')?' class="hl"':''}><td>${r.s}${L==='ko'?'월':''} · ${esc(L==='ko'?r.time:r.time.replace('야간',g('nightT')))}</td><td class="n">${won(r.a)}</td><td class="n">${won(r.c)}</td></tr>`).join('')}</table>
 <div class="acts2"><a class="btn" href="${I.links.discount}" target="_blank" rel="noopener">${esc(g('discounts'))}</a><a class="btn" href="${I.links.membership}" target="_blank" rel="noopener">${esc(g('annual'))}</a><a class="btn" href="${I.links.group}" target="_blank" rel="noopener">${esc(g('group'))}</a><a class="btn" href="${I.links.fees}" target="_blank" rel="noopener">${esc(g('official'))}</a></div>
 <h3 class="sec">${ico('pin')}${esc(g('gettingHere'))}</h3><p style="font-size:14px">${esc(g('address'))}<br><span class="note">☎ ${I.links.tel}</span></p>
 <div class="acts2"><a class="btn" href="https://map.naver.com/p/search/%ED%95%9C%EA%B5%AD%EB%AF%BC%EC%86%8D%EC%B4%8C" target="_blank" rel="noopener">Naver Map</a><a class="btn" href="https://map.kakao.com/?q=%ED%95%9C%EA%B5%AD%EB%AF%BC%EC%86%8D%EC%B4%8C" target="_blank" rel="noopener">Kakao Map</a><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=37.258115,127.116586" target="_blank" rel="noopener">Google Maps</a><a class="btn" href="${I.links.transport}" target="_blank" rel="noopener">${esc(g('official'))}</a></div>
 <h3 class="sec">${ico('walk')}${esc(g('bus'))}</h3><table class="price">${I.transport.map(r=>`<tr><td>${esc(L==='ko'?r[0]:r[0].replace('상갈역 (수인분당선)','Sanggal Stn (Suin-Bundang)').replace('수원역','Suwon Stn').replace('강남역','Gangnam Stn').replace('신논현역','Sinnonhyeon Stn').replace('서울역','Seoul Stn').replace('인천공항','Incheon Airport').replace('죽전역','Jukjeon Stn').replace(/(\d)번 출구/,'Exit $1'))}</td><td class="n">${esc(L==='ko'?r[1]:r[1].replace('민속촌 입구','KFV Entrance'))}</td></tr>`).join('')}</table>
 <h3 class="sec">${ico('pin')}${esc(g('parking'))}</h3><table class="price"><tr><td>${esc(g('small'))}</td><td class="n">${won(tk.parking.small)}</td></tr><tr><td>${esc(g('large'))}</td><td class="n">${won(tk.parking.large)}</td></tr><tr><td>${esc(g('disabled'))}</td><td class="n">50%</td></tr></table>`}

/* 상세 */
function detailHTML(p){const back=`<button class="back" data-back>${ico('back')}${esc(g('back'))}</button>`;
 if(p.type==='EVENT')return evDetail(p,back);
 if(p.type==='AI_ZONE')return `${back}<div class="hero">${window.BOOTH_IMG?`<img src="${window.BOOTH_IMG}" alt="">`:''}</div><div class="cat" style="--c:#7a1f1f;margin-top:12px">${esc(g('planned'))}</div><h2>${esc(g('aiTitle'))}</h2><div class="booths">${I.booths.map(b=>`<div><img class="bimg" src="tex/rides/booth_${b.k}.webp" alt="" loading="lazy"><b>${esc(L==='ko'?b.ko:b[L])}</b><small>${b.w}m · ${esc((b.d[L]||b.d.ko))}</small></div>`).join('')}</div><p class="note">${esc(g('aiNote'))}</p><div class="acts2"><button class="btn pri" data-rt="${p.i}">${ico('nav')}${esc(g('route'))}</button><button class="btn" data-3dp="${p.i}">${ico('cube')}3D</button></div>`;
 const isShow=p.type==='PERFORMANCE';const v=vidOf(p.t);const cat=CAT[p.type];const [st,sc]=status(p);
 let hero;if(isShow&&v)hero=`<div class="hero" id="hero"><img src="${imgURL(p)||ythumb(v.id)}" alt="" referrerpolicy="no-referrer" onerror="this.src='${ythumb(v.id)}'"><button class="play" data-play="${esc(p.t)}" aria-label="play">${ico('play')}</button></div><div class="vcap">${esc(g('pastVideo'))} · ${v.date} · ${esc(g('vidNote'))}</div>`;else hero=p.img?`<div class="hero"><img src="${imgURL(p)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></div>`:'';
 let showH='';if(isShow){const s=I.shows.find(x=>x.t===p.t);const times=s?(isWeekend()?s.e:s.d):[];const m=nowM();
  const others=I.shows.filter(x=>x.loc===s.loc&&x.t!==p.t);
  showH=`<div class="meta"><span>${ico('pin')}${esc(g('venue'))} ${esc(trL(s?s.loc:locOf(p)))}</span>${M.dur[p.t]?`<span>${ico('clock')}${esc(g('dur'))} ${esc(g('about'))} ${M.dur[p.t]}${L==='en'?' min':g('min')}</span>`:''}</div>
  <h3 class="sec">${ico('cal')}${esc(g('todayTimes'))}</h3><div class="times">${times.length?times.map(t=>`<button class="${hmOf(t)+(M.dur[p.t]||30)<m?'past':''} ${hasAlarm(p.t,t)?'on':''}" data-al="${esc(p.t)}|${t}">${hasAlarm(p.t,t)?ico('bell'):''}${t}</button>`).join(''):'<span class="note">—</span>'}</div>
  <div class="acts2"><button class="btn pri" data-al="${esc(p.t)}|${times.find(t=>hmOf(t)>m)||times[times.length-1]||''}">${ico('bell')}${esc(g('alarm10'))}</button><button class="btn" data-rt="${p.i}">${ico('nav')}${esc(g('route'))}</button></div>
  ${others.length?`<h3 class="sec">${ico('layers')}${esc(g('sameVenue'))}</h3><ul class="plist">${others.map(o=>{const op=byT(o.t);const ot=isWeekend()?o.e:o.d;return `<li data-open="${op?op.i:''}">${op&&op.img?`<img class="th" src="${imgURL(op)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}<div class="tx"><b>${esc(nm(o.t))}</b><small>${ico('clock')} ${ot.join(' · ')||'—'}</small></div>›</li>`}).join('')}</ul>`:''}`}
 const rows=(isShow?'':trL(p.sum)).split(' / ').filter(Boolean).map(r=>{const k=r.indexOf(':');return k<0?'':`<tr><th>${esc(r.slice(0,k))}</th><td>${esc(r.slice(k+1))}</td></tr>`}).join('');
 const menu=I.menus[p.t];const menuH=menu?`<h3 class="sec">${ico('layers')}${esc(g('menu'))}</h3><table class="menu">${menu.map(m=>`<tr><td>${esc(L!=='ko'&&T.menu[m[0]]?T.menu[m[0]][li()]:m[0])}${L!=='ko'?`<small>${esc(m[0])}</small>`:''}</td><td class="n">${won(m[1])}</td></tr>`).join('')}</table>`:'';
 return `${back}${hero}<div style="margin-top:12px;display:flex;gap:8px;align-items:center"><span class="cat" style="--c:${cat[1]}">${esc(g(cat[2]))}</span><span class="tag ${sc}">${esc(g(st))}</span></div><h2>${esc(nm(p.t))}</h2>${L!=='ko'?`<div class="ko">${esc(p.t)}</div>`:''}${ds(p.t,p.desc)?`<p class="desc">${esc(ds(p.t,p.desc))}</p>`:''}${showH}${rows?`<table class="kv">${rows}</table>`:''}${menuH}
 ${isShow?'':`<div class="acts2"><button class="btn pri" data-rt="${p.i}">${ico('nav')}${esc(g('route'))}</button>${p.slug?`<a class="btn" href="${I.links.poi+encodeURI(p.slug)}" target="_blank" rel="noopener">${ico('ext')}${esc(g('official'))}</a>`:`<button class="btn" data-fly="${p.i}">${ico('pin')}${esc(g('showOnMap'))}</button>`}</div>`}
 ${isShow&&p.slug?`<a class="btn full" href="${I.links.poi+encodeURI(p.slug)}" target="_blank" rel="noopener">${ico('ext')}${esc(g('official'))}</a>`:''}${p.img?`<p class="note">${esc(g('photoBy'))}</p>`:''}`}
function openDetail(p,noFly){if(!p)return;detail=p;selP=p;if(!MOB()&&!['shows','places','food'].includes(tab))tab=p.type==='RESTAURANT'?'food':(p.type==='PERFORMANCE'||p.type==='EVENT')?'shows':'places';renderPanel();refreshMarkers();
 {const z=Math.max(map.getZoom(),18.25);const pt=map.project([p.lat,p.lng],z);const c=MOB()?pt.add(LF.point(0,innerHeight*.2)):pt.subtract(LF.point(175,0));map.flyTo(map.unproject(c,z),z,{duration:.7})}
 if(window.V3D&&V3D.focus&&mode==='3d'&&!noFly){if(p.type==='AI_ZONE')V3D.go('booth');else V3D.focus(p.lat,p.lng)}
 if(!MOB()){if(p.type==='PERFORMANCE')showMini(p.t,false);else{$('#vmini').classList.remove('show');$('#vmb').innerHTML=''}}if(MOB())setSheet(true);$('#panel').scrollTop=0;try{history.replaceState(null,'','#p'+p.i)}catch(e){}}
function renderPanel(){const el=$('#panel');
 if(detail)el.innerHTML=`<div class="dt">${detailHTML(detail)}</div>`;
 else if(tab==='shows')el.innerHTML=panelShows();
 else if(tab==='places')el.innerHTML=panelPlaces(false);
 else if(tab==='food')el.innerHTML=panelPlaces(true);
 else if(tab==='explore')el.innerHTML=panelExplore();
 else el.innerHTML=panelInfo();
 bindPanel(el)}
function bindPanel(el){
 el.querySelectorAll('[data-open]').forEach(n=>n.onclick=e=>{if(e.target.closest('[data-al],[data-rt],[data-vid]'))return;const i=n.dataset.open;if(i!=='')openDetail(places[+i])});
 el.querySelectorAll('[data-al]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [t,time]=b.dataset.al.split('|');if(time)toggleAlarm(t,time)});
 el.querySelectorAll('[data-rt]').forEach(b=>b.onclick=e=>{e.stopPropagation();const i=b.dataset.rt;if(i!=='')startRoute(places[+i])});
 el.querySelectorAll('[data-vid]').forEach(b=>b.onclick=e=>{e.stopPropagation();const t=b.dataset.vid;if(MOB()){openDetail(byT(t));setTimeout(()=>playHero(t),80)}else showMini(t,true)});
 el.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>playHero(b.dataset.play));
 el.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{detail=null;selP=null;renderPanel();refreshMarkers();try{history.replaceState(null,'','#')}catch(e){}});
 el.querySelectorAll('[data-evmap]').forEach(b=>b.onclick=()=>{chip='event';syncChips();const ps=places.filter(q=>q.type==='EVENT');if(MOB()){setSheet(false)}map.fitBounds(ps.map(q=>[q.lat,q.lng]),{padding:[60,60],paddingTopLeft:MOB()?[30,80]:[380,60],maxZoom:18.5});refreshMarkers()});
 el.querySelectorAll('[data-fly]').forEach(b=>b.onclick=()=>{const p=places[+b.dataset.fly];map.flyTo([p.lat,p.lng],19);if(window.V3D&&V3D.focus)V3D.focus(p.lat,p.lng);if(MOB())setSheet(false)});
 el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{chip=chip===b.dataset.c?'':b.dataset.c;syncChips();renderPanel();refreshMarkers()});
 el.querySelectorAll('[data-near]').forEach(b=>b.onclick=()=>{const f=NEARF[+b.dataset.near];const o=me&&IN_BOUNDS.contains(me)?LF.latLng(me):map.getCenter();let best=null,bd=1e9;places.forEach(p=>{if(!f(p))return;const d=o.distanceTo([p.lat,p.lng]);if(d<bd){bd=d;best=p}});if(best)openDetail(best)});
 el.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>openSV(+b.dataset.sv));
 el.querySelectorAll('[data-3d]').forEach(b=>b.onclick=()=>setMode('3d'));
 el.querySelectorAll('[data-3dp]').forEach(b=>b.onclick=()=>{setMode('3d','booth')});
 el.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>showCourse(+b.dataset.course));
 const q=el.querySelector('#q');if(q)q.oninput=()=>{listQ=q.value;const food=tab==='food';const arr=places.filter(p=>food?p.type==='RESTAURANT':(chip==='food'||p.type!=='RESTAURANT')).filter(p=>food||chipMatch(p)).filter(p=>matchQ(p,listQ)).sort((a,b)=>(b.open-a.open)||prio(b)-prio(a));$('#plw').innerHTML=listHTML(arr);bindPanel($('#plw'))}}
function playHero(t){const v=vidOf(t);const h=$('#hero');if(!v||!h)return;h.innerHTML=`<iframe src="${yembed(v.id)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(nm(t))}"></iframe>`}
let courseLayer=null;
function showCourse(k){const c=I.courses[k];const pts=c.stops.map(byT).filter(Boolean);if(courseLayer)map.removeLayer(courseLayer);
 const segs=[];for(let i=1;i<pts.length;i++){const s=snap(...ll2c(pts[i-1].lat,pts[i-1].lng)),e=snap(...ll2c(pts[i].lat,pts[i].lng));const r=s&&e&&astar(s,e);segs.push(r?chaikin(simplify(r)).map(q=>c2ll(q[0]+.5,q[1]+.5)):[[pts[i-1].lat,pts[i-1].lng],[pts[i].lat,pts[i].lng]])}
 const ll=[].concat(...segs);courseLayer=LF.layerGroup([LF.polyline(ll,{color:'#fff',weight:8,opacity:.85}),LF.polyline(ll,{color:'#A58150',weight:4.5,dashArray:'1 9',lineCap:'round'}),...pts.map((p,i)=>LF.marker([p.lat,p.lng],{icon:LF.divIcon({className:'',iconSize:[0,0],html:`<div class="lm">${i+1}. ${esc(nm(p.t))}</div>`}),zIndexOffset:700}))]).addTo(map);
 map.fitBounds(LF.latLngBounds(ll),{paddingTopLeft:[MOB()?20:380,90],paddingBottomRight:[40,MOB()?220:40]});if(MOB())setSheet(false);toast(c.t[L])}

/* ---------- 모바일 시트 · 하단 탭 ---------- */
function setSheet(full){sheetFull=full;document.body.classList.toggle('sheet-full',full)}
$('#sheetH').onclick=()=>setSheet(!sheetFull);
$('#side').addEventListener('click',e=>{if(MOB()&&!sheetFull&&!e.target.closest('#sheetH'))setSheet(true)},true);
(()=>{let y0=null;const h=$('#sheetH');h.addEventListener('pointerdown',e=>{y0=e.clientY});addEventListener('pointerup',e=>{if(y0==null)return;const dy=e.clientY-y0;if(dy<-30)setSheet(true);else if(dy>30)setSheet(false);y0=null})})();
$$('#bnav [data-b]').forEach(b=>b.onclick=()=>{const k=b.dataset.b;$$('#bnav [data-b]').forEach(x=>x.classList.toggle('on',x===b));detail=null;if(k==='map'){tab='shows';setSheet(false);if(mode!=='3d')setMode('3d')}else{tab={shows:'shows',explore:'explore',info:'info'}[k];setSheet(true)}renderPanel();$('#panel').scrollTop=0});
function syncChips(){$('#mchips').innerHTML=chipsHTML();$$('#mchips [data-c]').forEach(b=>b.onclick=()=>{chip=chip===b.dataset.c?'':b.dataset.c;syncChips();refreshMarkers();if(chip){tab='places';detail=null;renderPanel()}})}
$('#mq').addEventListener('input',e=>{listQ=e.target.value;tab='places';detail=null;setSheet(true);renderPanel();const q=$('#q');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}});

/* ---------- 거리뷰 ---------- */
let svI=0,svMap=null,svMk=null;
function openSV(k){svI=(k+M.street.length)%M.street.length;$('#sview').classList.add('show');
 $('#svstrip').innerHTML=M.street.map((s,j)=>`<img src="img/street/t_${s.f}.jpg" data-j="${j}" alt="">`).join('');$$('#svstrip img').forEach(im=>im.onclick=()=>showSV(+im.dataset.j));
 if(!svMap){svMap=LF.map('svmap',{zoomControl:false,attributionControl:false,dragging:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,keyboard:false,touchZoom:false});LF.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:19,maxZoom:20}).addTo(svMap);M.street.forEach(s=>LF.circleMarker([s.lat,s.lng],{radius:3,color:'#fff',weight:1,fillColor:'#C9A46A',fillOpacity:1}).addTo(svMap));svMk=LF.circleMarker([0,0],{radius:7,color:'#fff',weight:3,fillColor:'#2f6bff',fillOpacity:1}).addTo(svMap)}
 setTimeout(()=>svMap.invalidateSize(),50);showSV(svI)}
function showSV(k){svI=(k+M.street.length)%M.street.length;const s=M.street[svI];$('#svimg').src=`img/street/${s.f}.jpg`;$('#svt').textContent=s[L]||s.ko;$('#svs').textContent=`${svI+1} / ${M.street.length} · ${g('svNote').split('.')[0]}`;
 $$('#svstrip img').forEach((im,j)=>im.classList.toggle('on',j===svI));const on=$('#svstrip img.on');if(on)on.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
 if(svMap){svMap.setView([s.lat,s.lng],19,{animate:false});svMk.setLatLng([s.lat,s.lng])}
 const n=M.street[(svI+1)%M.street.length];const pre=new Image();pre.src=`img/street/${n.f}.jpg`}
$('#svx').onclick=()=>{$('#sview').classList.remove('show');if(mode==='sv')setMode('map')};$('#svp').onclick=()=>showSV(svI-1);$('#svn').onclick=()=>showSV(svI+1);
addEventListener('keydown',e=>{if(!$('#sview').classList.contains('show'))return;if(e.key==='ArrowLeft')showSV(svI-1);if(e.key==='ArrowRight')showSV(svI+1);if(e.key==='Escape')$('#svx').click()});
(()=>{let x0=null;const v=$('#sview .img');v.addEventListener('pointerdown',e=>x0=e.clientX);v.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0;if(dx>50)showSV(svI-1);else if(dx<-50)showSV(svI+1);x0=null})})();
/* 지도 위 사진 위치 (확대 시) */
const svM=M.street.map((s,k)=>{const m=LF.marker([s.lat,s.lng],{icon:LF.divIcon({className:'',iconSize:[0,0],html:`<div class="sv" style="background-image:url(img/street/t_${s.f}.jpg)"></div>`}),zIndexOffset:300});m.on('click',()=>openSV(k));return m});
function refreshSV(){const show=mode==='sv'||map.getZoom()>=19.25;svM.forEach(m=>show?m.addTo(map):m.remove())}
map.on('zoomend',refreshSV);

/* ---------- 모드 ---------- */
let mode='map';
function setMode(m,arg){if(m==='map')m='3d';if(MOB()&&m!=='map')setSheet(false);if(m==='sv'){openSV(0);mode='sv';refreshSV()}else if(m==='3d'){mode='3d';document.body.classList.add('m3d');load3D(arg)}else{mode='map';document.body.classList.remove('m3d');if(window.V3D)V3D.pause();setTimeout(()=>map.invalidateSize(),30);refreshSV()}
 $$('#mtog [data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===(m==='sv'?'map':m)||b.dataset.m===m))}
$$('#mtog [data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
let loading3D=null;
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
async function load3D(arg){if(window.V3D){V3D.resume(arg);return}if(loading3D)return;$('#load3d').classList.add('show');
 loading3D=(async()=>{const B='https://cdn.jsdelivr.net/npm/three@0.128.0/';await loadScript(B+'build/three.min.js');await Promise.all([loadScript(B+'examples/js/controls/OrbitControls.js'),loadScript(B+'examples/js/objects/Sky.js'),loadScript(B+'examples/js/utils/BufferGeometryUtils.js')]);
  if(!window.BOOTH_IMG)loadScript('data/booth-img.js').catch(()=>{});await loadScript('data/people.js?v=6').catch(()=>{});await loadScript('data/water.js?v=1').catch(()=>{});await loadScript('data/rides.js?v=1').catch(()=>{});await loadScript('js/world.js?v=9');await loadScript('js/real.js?v=10');await loadScript('js/view3d.js?v=11');
  await V3D.init({host:$('#v3d'),labels:$('#labels3d'),places,I,g,nm,evLabel,onPick:p=>openDetail(p),onZone:z=>setEnterLabel(z),ico});$('#load3d').classList.remove('show');V3D.resume(arg)})();
 loading3D.catch(e=>{console.error(e);$('#load3d').textContent='3D error';})}
$$('#t3d [data-v]').forEach(b=>b.onclick=()=>window.V3D&&V3D.view(b.dataset.v,b));

/* ---------- 언어 ---------- */
const LN=[['ko','KO','한국어'],['en','EN','English'],['zh','中文','中文'],['ja','日本語','日本語']];
function applyLang(){document.documentElement.lang=L==='zh'?'zh-CN':L;document.title=g('kfv')+' · '+({ko:'안내 지도',en:'Visitor Guide',zh:'游览指南',ja:'ガイドマップ'})[L];
 $('#langs').innerHTML=LN.map(([k,s])=>`<button data-l="${k}" class="${k===L?'on':''}">${s}</button>`).join('');$('#langSel').innerHTML=LN.map(([k,,n])=>`<option value="${k}" ${k===L?'selected':''}>${n}</option>`).join('');
 $$('#langs [data-l]').forEach(b=>b.onclick=()=>setLang(b.dataset.l));$$('[data-i]').forEach(e=>e.textContent=g(e.dataset.i));$('#mq').placeholder=g('search');syncChips();drawLm();if(window.V3D)V3D.lang()}
function setLang(k){L=k;try{localStorage.setItem('kfv-lang',L)}catch(e){}applyLang();render();if(routeDest){const d=routeDest;startRoute(d)}}
$('#langSel').onchange=e=>setLang(e.target.value);

/* ---------- 주기 ---------- */
let soonSet=new Set();
function updSoon(){const m=nowM();soonSet=new Set(todayShows().filter(x=>{const dm=hmOf(x.t)-m;return dm>-10&&dm<30}).map(x=>x.s.t))}
setInterval(()=>{updSoon();checkAlarms();renderTop();if(!detail&&tab==='shows'){const sc=$('#panel').scrollTop;renderPanel();$('#panel').scrollTop=sc}refreshMarkers()},30000);
addEventListener('resize',()=>{map.invalidateSize();refreshMarkers()});

/* ---------- 시작 ---------- */
applyLang();updSoon();render();checkAlarms();
setTimeout(()=>{map.invalidateSize();if(MOB())map.setView([37.25800,127.12030],15.5,{animate:false});else map.fitBounds(HOME,{paddingTopLeft:[360,20],animate:false});refreshMarkers()},250);
{const {next}=nextShow();if(next&&!MOB())showMini(next.s.t,false)}
const h=location.hash.slice(1);if(h.startsWith('p')&&places[+h.slice(1)])setTimeout(()=>openDetail(places[+h.slice(1)]),300);
setMode('3d','start');
function setEnterLabel(z){const nmz={gate:g('enterGate'),sang:g('zone_sang'),min:g('zone_min'),nori:g('zone_nori'),jang:g('zone_jang')};const t=z==='gate'?g('enterGate'):(L==='ko'?nmz[z]+' 입장하기':L==='en'?'Enter '+nmz[z]:L==='zh'?'进入'+nmz[z]:nmz[z]+'に入場');const sp=$('#enter span');if(sp)sp.textContent=t;$('#enter').dataset.z=z}
$('#enter').onclick=()=>{if(MOB())setSheet(false);const go=()=>{if(window.V3D&&V3D.enter){V3D.enter($('#enter').dataset.z||'gate');const h=$('#whint');h.textContent=g(MOB()?'walkHintM':'walkHintPC');h.classList.add('show');clearTimeout(h._t);h._t=setTimeout(()=>h.classList.remove('show'),6000)}else setTimeout(go,400)};go()};
$('#wexit').onclick=()=>{if(window.V3D&&V3D.exitWalk)V3D.exitWalk()};

/* 걷기 모드: 주변 50m 즐길거리 카드 */
setInterval(()=>{const box=$('#wnear');if(!document.body.classList.contains('walking')||!window.WORLD||!WORLD.camera){box.classList.remove('show');return}
 const c=WORLD.camera.position;const near=places.filter(p=>p.type!=='GROUP_EXPERIENCE'&&!(p.type==='CONVENIENCE_FACILITY'&&!/화장실|안내소/.test(p.t))).map(p=>{const [x,z]=WORLD.toXZ(p.lat,p.lng);return [p,Math.hypot(x-c.x,z-c.z)]}).filter(a=>a[1]<50).sort((a,b)=>a[1]-b[1]);
 const seen=new Set();const top=near.filter(([p])=>{const k=pname(p);if(seen.has(k))return false;seen.add(k);return true}).slice(0,3);
 if(!top.length){box.classList.remove('show');return}
 box.innerHTML=`<b>${esc(g('nearby'))}</b>`+top.map(([p,d])=>`<button data-np="${p.i}"><i style="background:${CAT[p.type][1]}"></i>${esc(pname(p))}<small>${Math.round(d)}m</small></button>`).join('');box.classList.add('show');
 box.querySelectorAll('[data-np]').forEach(b=>b.onclick=()=>{const p=places[+b.dataset.np];if(window.V3D&&V3D.exitWalk)V3D.exitWalk();setTimeout(()=>openDetail(p),600)})},800);

/* 걷기 모드 미니맵: 보행 격자(흰 길) + 물 + 내 위치·방향, 주변 공연·행사 점 */
const MM=(()=>{const c=document.createElement('canvas');c.width=GW;c.height=GH;const x=c.getContext('2d');const im=x.createImageData(GW,GH);
 for(let i=0;i<GW*GH;i++){const v=COST[i];let r=0,g=0,b=0,a=0;if(v===1||v===2){r=246;g=240;b=226;a=255}else if(v===3){r=168;g=172;b=130;a=200}else if(v===6||v===8){r=120;g=128;b=96;a=170}else{r=70;g=78;b=62;a=150}im.data[i*4]=r;im.data[i*4+1]=g;im.data[i*4+2]=b;im.data[i*4+3]=a}
 x.putImageData(im,0,0);return c})();
setInterval(()=>{const cv=$('#wmap');if(!document.body.classList.contains('walking')||!window.WORLD||!WORLD.camera)return;const g2=cv.getContext('2d'),S=cv.width;
 const C=WORLD.camera.position;const KX=Math.cos(37.258115*Math.PI/180)*111320;const la=37.258115-C.z/110950,ln=127.116586+C.x/KX;const [cx,cy]=ll2c(la,ln);
 const span=90/CELLM;g2.clearRect(0,0,S,S);g2.save();g2.beginPath();g2.arc(S/2,S/2,S/2-2,0,7);g2.clip();g2.fillStyle='#4a5440';g2.fillRect(0,0,S,S);
 g2.imageSmoothingEnabled=false;g2.drawImage(MM,cx-span/2,cy-span/2,span,span,0,0,S,S);
 places.filter(p=>p.type==='PERFORMANCE'||p.type==='EVENT'||p.type==='AI_ZONE'||/화장실/.test(p.t)).forEach(p=>{const [px,py]=ll2c(p.lat,p.lng);const u=(px-cx)/span*S+S/2,v=(py-cy)/span*S+S/2;if(u<0||v<0||u>S||v>S)return;g2.fillStyle=CAT[p.type][1];g2.beginPath();g2.arc(u,v,7,0,7);g2.fill();g2.strokeStyle='#fff';g2.lineWidth=2;g2.stroke()});
 const d=new THREE.Vector3();WORLD.camera.getWorldDirection(d);const ang=Math.atan2(d.x,-d.z);g2.translate(S/2,S/2);g2.rotate(ang);g2.fillStyle='#2f6bff';g2.strokeStyle='#fff';g2.lineWidth=3;g2.beginPath();g2.moveTo(0,-18);g2.lineTo(12,12);g2.lineTo(0,5);g2.lineTo(-12,12);g2.closePath();g2.fill();g2.stroke();g2.restore();
 g2.strokeStyle='rgba(255,255,255,.9)';g2.lineWidth=4;g2.beginPath();g2.arc(S/2,S/2,S/2-2,0,7);g2.stroke();g2.fillStyle='#fff';g2.font='bold 22px sans-serif';g2.textAlign='center';g2.fillText('N',S/2,26)},250);
window.__g={map,places,openDetail,startRoute,setMode,toggleAlarm,openSV,refreshMarkers,setLang,get mode(){return mode}};
})();
