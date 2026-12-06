/* 운영·요금·행사·메뉴 정보
   출처: koreanfolk.co.kr 공식 페이지(2026-12-07 확인) + GPT 조사(공식 상세 페이지 기준). 변동 가능 */
window.KFV_INFO={
 asof:"2026-12-07",
 hours:{default:"10:00–19:00",note:{ko:"놀이시설은 개장 30분 후부터 · 퇴장 후 재입장 불가 · 반려동물 입장 불가(안내견 제외)",en:"Rides open 30 min after opening · No re-entry · No pets (guide dogs allowed)",zh:"游乐设施开园30分钟后开放 · 离场后不可再入场 · 宠物禁止入内（导盲犬除外）",ja:"アトラクションは開園30分後から · 再入場不可 · ペット入場不可（盲導犬を除く）"}},
 /* 공연: d=[월~목 시간], e=[금·토·일·공휴일 시간] */
 shows:[
  {t:"어서오시오",loc:"상가마을 1호",d:["10:00"],e:["10:00"]},
  {t:"우리가락 좋을씨고",loc:"상가마을 6호 (카페 다락방)",d:["11:30","14:30","16:30"],e:["11:30","14:30","16:30"]},
  {t:"풍물한가락",loc:"민속마을 37호 (공연장)",d:["11:30","16:00"],e:["16:00"]},
  {t:"삼도판굿",loc:"민속마을 37호 (공연장)",d:["12:30"],e:["12:00"]},
  {t:"소리한마당",loc:"상가마을 6호 (카페 다락방)",d:["13:00","15:30"],e:["15:30"]},
  {t:"백년가약",loc:"상가마을",d:["14:00"],e:["14:00"]},
  {t:"얼씨구 절씨구야",loc:"상가마을",d:[],e:["18:00"]}
 ],
 events:[
  {k:"winter",img:"landing-page/20261120_aznyb6_wondervillage_villagemorebanner_web.jpg",from:"2026-11-28",to:"2027-01-24",at:[540,-200],
   t:{ko:"설레는 신비마을 · 정령들의 초대",en:"Winter Wonder Village · The Spirits' Invitation",zh:"冬日奇幻村 · 精灵的邀请",ja:"ウィンターワンダービレッジ · 精霊たちの招待"},
   d:{ko:"조선에서 펼쳐지는 신비로운 겨울 판타지. 정령들과 함께하는 미션과 겨울 포토존.",en:"A mystical winter fantasy in Joseon, with spirit missions and winter photo spots.",zh:"在朝鲜时代展开的神秘冬日奇幻，与精灵一起完成任务、打卡冬季拍照点。",ja:"朝鮮で繰り広げられる神秘的な冬のファンタジー。精霊とのミッションや冬のフォトスポット。"},
   prog:[{ko:"정령 선물 미션 · 상설체험장 · 월~목 12:00–14:30 / 금~일 13:00–14:30, 17:20–18:50",en:"Spirit Gift Mission · Mon–Thu 12:00–14:30 / Fri–Sun 13:00–14:30, 17:20–18:50",zh:"精灵礼物任务 · 周一至周四 12:00–14:30 / 周五至周日 13:00–14:30, 17:20–18:50",ja:"精霊のプレゼントミッション · 月〜木 12:00–14:30 / 金〜日 13:00–14:30, 17:20–18:50"},
         {ko:"비밀 행차 준비단 · 민속마을 공연장 · 월~목 16:30 / 금~일 16:30, 19:00",en:"Secret Procession · Folk Village Stage · Mon–Thu 16:30 / Fri–Sun 16:30, 19:00",zh:"秘密出巡准备团 · 民俗村演出场 · 周一至周四 16:30 / 周五至周日 16:30, 19:00",ja:"秘密の行列準備団 · 民俗村公演場 · 月〜木 16:30 / 金〜日 16:30, 19:00"}],
   note:{ko:"세부 프로그램 시간은 외부 공개 자료 기준(잠정)",en:"Program times from public sources (provisional)",zh:"活动时间来自公开资料（暂定）",ja:"プログラム時間は公開資料による（暫定）"}},
  {k:"gift",from:"2026-11-19",to:"2026-12-24",t:{ko:"A GIFT FOR YOUR BEGINNING",en:"A Gift for Your Beginning",zh:"A Gift for Your Beginning",ja:"A Gift for Your Beginning"},d:{ko:"새로운 출발선에 선 당신에게 작은 선물을 드립니다 (스토어 이벤트)",en:"A small gift for your new beginning (store event)",zh:"为站在新起点的你送上小礼物（商店活动）",ja:"新しいスタートを切るあなたへ小さな贈り物（ストアイベント）"}},
  {k:"xmas",from:"2026-11-25",to:"2026-12-31",t:{ko:"A Korean Christmas",en:"A Korean Christmas",zh:"韩式圣诞",ja:"コリアン・クリスマス"},d:{ko:"전통의 색과 멋으로 나만의 크리스마스 오너먼트 (스토어 이벤트)",en:"Make your Christmas with traditional Korean colors and ornaments (store event)",zh:"用传统色彩与韵味打造专属圣诞装饰（商店活动）",ja:"伝統の色と趣で自分だけのクリスマスオーナメント（ストアイベント）"}}
 ],
 tickets:{
  day:[{k:"weekend",a:39000,c:32000},{k:"weekday",a:37000,c:30000}],
  pm:[{s:"12·1·2·3",time:"15:00",a:25000,c:23000},{s:"4·5·9·10·11",time:"14:00",a:35000,c:28000},{s:"4·5·9·10·11",time:"16:00",a:31000,c:25000},{s:"6·7·8",time:"16:00",a:31000,c:25000},{s:"6·7·8",time:"18:00 (야간)",a:28000,c:23000}],
  annual:[{k:"all",a:230000,c:150000,o:150000},{k:"weekday",a:180000,c:130000,o:130000}],
  disc:[["foreigner",22000,"2026-12-31"],["bday",13000,"2026-12-31"],["kids",15000,"2027-01-31"],["transit",17000,"2027-01-31"],["hanbok",19000,"2027-01-31"],["gyeonggi",20000,"2027-01-31"],["hanbokpkg",32000,"2027-01-31"],["arpkg",49000,"2026-12-31"]],
  parking:{small:2000,large:3000}
 },
 transport:[["상갈역 (수인분당선) 3번 출구","37, 10-5"],["수원역 4번 출구","37, 10-5"],["강남역","1560 (민속촌 입구)"],["신논현역","5001-1"],["서울역","4101"],["인천공항","A8877"],["죽전역","30"]],
 menus:{
  "길목집":[["산채비빔밥",10000],["한우차돌육개장칼국수",12000],["생면멸치국수",9500],["김치전",15000],["육전",23000]],
  "카페 다락방":[["아메리카노",5000],["카페라떼",5500],["바닐라라떼",6000]],
  "민속반점":[["옛날짜장면",8000],["민속짬뽕",9000],["꼬치어묵우동",9000],["새우튀김우동",9000],["유부우동",8000],["쟁반짜장",11000]],
  "장터":[["장터고기국수",9500],["산채비빔밥",10000],["한우차돌국수",11000],["뚝배기불고기",13000],["콩나물제육덮밥",11000],["육전",23000],["편육",23000]],
  "길목곳간":[["부산어묵",4000],["미니붕어빵",6500],["떡볶이",6500],["소떡소떡",5000],["토네이도핫도그",5500],["회오리감자",5000],["카라멜팝콘",7000]],
  "장터곳간":[["소떡소떡",5000],["미니붕어빵",6500],["떡볶이",7000],["김말이튀김",5000],["옛날핫도그",5000],["회오리감자",5000]],
  "한약방":[["십전대보탕",9000],["쌍화차",8000],["대추차",8000],["식혜",5000]]
 },
 links:{ticket:"https://www.koreanfolk.co.kr/ticket",fees:"https://www.koreanfolk.co.kr/ticket/admission-fees",discount:"https://www.koreanfolk.co.kr/discount",membership:"https://www.koreanfolk.co.kr/membership",group:"https://www.koreanfolk.co.kr/home/group",dining:"https://www.koreanfolk.co.kr/group/dining-hall",wedding:"https://www.koreanfolk.co.kr/group/wedding",transport:"https://www.koreanfolk.co.kr/operation/transportation",operation:"https://www.koreanfolk.co.kr/operation",events:"https://www.koreanfolk.co.kr/entertainment/special-events",poi:"https://m.koreanfolk.co.kr/map/poi/",img:"https://pub.koreanfolk.co.kr/uploads/",tel:"031-288-0000"},
 /* 고래등 AI 체험관 (입점 제안) */
 booths:[
  {k:"days",ko:"그시절 사진관",en:"Portraits Through Time",zh:"那时照相馆",ja:"あの頃写真館",w:2.1,col:"#8a5a3c",
   d:{ko:"AI가 조선·옛 시절 분위기의 가족사진으로 바꿔 바로 인화합니다. 사람이 들어가는 박스형 부스.",en:"AI turns your photo into a Joseon-era style family portrait, printed on the spot. Walk-in booth.",zh:"AI将照片变成朝鲜时代风格的全家福，现场冲印。可进入式照相亭。",ja:"AIが朝鮮時代風の家族写真に変換し、その場でプリント。入れるボックス型ブース。"}},
  {k:"face",ko:"사주·관상",en:"Saju & Face Reading",zh:"四柱·面相",ja:"四柱・観相",w:1.8,col:"#2d3a6b",
   d:{ko:"얼굴을 촬영하면 AI가 관상과 사주를 풀어 결과지를 출력합니다.",en:"Take a photo and AI reads your face and Korean fortune (saju), with a printout.",zh:"拍摄面部，AI解读面相与四柱命理并打印结果。",ja:"顔を撮影するとAIが観相と四柱推命を読み解き、結果をプリント。"}},
  {k:"palm",ko:"손금",en:"Palm Reading",zh:"手相",ja:"手相",w:1.5,col:"#9c2a2a",
   d:{ko:"손바닥을 스캔하면 AI가 손금을 풀이합니다. 아이와 부모가 함께 하기 좋은 짧은 체험.",en:"Scan your palm and AI reads it. A short experience great for families.",zh:"扫描手掌，AI解读手相。适合亲子的短时体验。",ja:"手のひらをスキャンしてAIが手相を鑑定。親子で楽しめる短い体験。"}},
  {k:"mirror",ko:"미러포토",en:"Mirror Photo",zh:"镜子照相",ja:"ミラーフォト",w:2.1,col:"#2f6b5a",
   d:{ko:"전신 거울형 포토부스. 한복 차림 전신 사진을 찍어 그 자리에서 인화합니다.",en:"Full-length mirror photo booth. Capture your hanbok look and print instantly.",zh:"全身镜照相亭。拍下穿韩服的全身照并现场冲印。",ja:"全身鏡型フォトブース。韓服姿の全身写真をその場でプリント。"}}
 ]
};
