// 2. kapı, atölye 3 (Ritim Bahçesi, 11–15) ve atölye 4 (Gökyüzü İskelesi, 16–20)
// Yol düğümleri topun değdiği yerin merkezidir; motor hızları eski early.js yapıcısındaki atış denklemiyle bir kez hesaplanır.
window.YENI2=window.YENI2||{};
(()=>{
'use strict';
const G=760,{sqrt,sign,min,max,PI}=Math;
// Son alan sabit:1 → parça sahnede hazır durur; kapıda 1 giriş, 2 çıkış, 3 ikisi hazır.
const B=(x,y,f)=>({kind:'earlyBelt',x,y,f}),
 D=(x,y,peak,f)=>({kind:'earlyDrum',x,y,peak,f}),
 L=(x,y,top,f)=>({kind:'earlyLift',x,y,top,f}),
 P=(x,y,out,top,f=0)=>({kind:'portal',x,y,out,top,f}),
 duvar=(x,y,w,a=PI/2)=>({type:'ramp',x,y,w,h:30,angle:a}),
 tas=x=>({type:'domino',x,y:357,w:38,h:116,dir:1,angle:0}),
 isik=(x,y)=>({type:'light',x,y,r:23}),cark=(x,y)=>({type:'wheel',x,y,r:28}),can=(x,y)=>({type:'bell',x,y,r:26});
function kur(ESKI,eski,name,giris,startY,gx,gy,yol,sabit,extras,son){
 const slots=[],fixed=sabit.slice();
 const koy=(p,f)=>(f?fixed:slots).push({angle:0,...p});
 yol.forEach((d,i)=>{
  const {kind:type,x,y,f,peak,top,out}=d,q=d.hedef||yol[i+1]||{x:gx,y:gy};
  const dir=sign(q.x-(out||x)),lift=peak?sqrt(2*G*(y-peak)):0,vy=out?-65:lift;
  const sure=(vy+sqrt(vy*vy+2*G*(q.y-(top||y))))/G;
  const speed=(q.x-(out||x)-(type==='earlyBelt'?dir*126:0))/sure,o={type,x,dir,speed};
  if(out){
   koy({type,x,y,w:124,h:136,key:1,out:false,speed:0,dir:1},f===1||f===3);
   koy({...o,x:out,y:top,w:124,h:136,key:1,out:true},f===2||f===3)
  }else if(type==='earlyBelt')koy({...o,y:y+56,w:240,h:48},f);
  else if(type==='earlyLift')koy({...o,y:y+56,w:152,h:48,rise:y-top},f);
  else koy({...o,y:y+72,w:156,h:80,lift},f)
 });
 for(const p of slots){
  const en=p.type==='earlyLift'?315:p.type==='earlyDrum'?255:0;
  if(en)p.bounds=[min(p.x,97+p.w/2),max(p.x,1439-p.w/2),en,743]
 }
 const l={...ESKI[eski],eski,name,giris,start:{x:yol[0].x,y:startY,vx:0,vy:0,r:32,angle:0},start2:null,
  goal:{x:gx,y:gy,w:180,h:110},fixed,slots,extras};
 son?.(l);return l
}
const Y=window.YENI2;
// —— Ritim Bahçesi ——
Y[11]=E=>kur(E,20,'İlk Vuruş','Top güm diye zıplamak istiyor. Haydi ona yardım edelim!',190,1215,625,
 [D(768,585,300),D(310,540,330,1)],[],[isik(768,350),can(538,301),cark(387,405),can(883,363),isik(1107,511)]);
Y[12]=E=>kur(E,22,'Yüksek Perde','Bu kez sepet çok yukarıda. Top oraya nasıl çıkar?',190,300,385,
 [B(1270,340),D(805,600,185)],[],[cark(1010,380),isik(723,395),can(579,214),isik(394,249)]);
Y[13]=E=>kur(E,25,'Yankı Kapısı','Bahçenin öbür ucunda bir davul bekliyor. Top oraya gitsin!',190,1105,640,
 [P(1300,545,195,235,2),D(490,580,230,1),D(815,545,250)],[],[isik(1300,380),cark(370,369),can(655,232),isik(760,361),can(920,268)]);
Y[14]=E=>kur(E,27,'Düşen Taşlar','Taşlar sırayla devrilecek, ikinci top uyanacak. Bakalım nereye gidecek?',190,800,655,
 [Object.assign(D(210,590,235),{hedef:{x:445,y:383}}),D(1135,570,505)],
 [duvar(671,430,514,0),...[500,580,660,740,820].map(tas)],[cark(254,368),can(333,240),isik(1041,415),cark(960,514)],l=>{l.start2={...l.start,x:928,y:383}});
Y[15]=E=>kur(E,29,'Davul Şöleni','Bütün davullar sırayla çalacak. Büyük şölen başlasın!',190,790,655,
 [D(1290,580,300),D(965,520,270,1),D(598,585,310),D(245,520,275,1)],[],[can(1118,302),isik(895,355),cark(800,272),can(430,314),isik(602,329)]);
// —— Gökyüzü İskelesi ——
Y[16]=E=>kur(E,30,'Asansör Geldi','Yüksek duvarın arkasında bir davul var. Top nasıl aşar?',190,1150,455,
 [L(230,600,262),D(725,595,265,1)],[duvar(470,612,256)],[cark(406,305),isik(620,468),can(882,312),isik(1062,318)]);
Y[17]=E=>kur(E,33,'Hop Yukarı','Sepet duvarın öbür yanında. Top bulutların üstünden geçsin!',190,224,640,
 [D(1310,590,270),L(930,605,240),B(560,425,1)],[duvar(735,610,250)],[can(1130,272),isik(1030,353),cark(756,282),can(640,353),isik(347,460)]);
Y[18]=E=>kur(E,34,'İki Asansör','Top bir yukarı, bir aşağı gezmek istiyor. Ona yol açalım!',190,462,655,
 [L(1300,600,330),D(1000,575,375,1),L(655,600,225),B(252,440,1)],[],[cark(1154,373),can(838,337),isik(439,273),can(305,372),cark(432,505)]);
Y[19]=E=>kur(E,36,'Ay Işığı Kapısı','Gizemli kapı topu nereye götürecek? Birlikte bakalım!',190,800,420,
 [D(212,585,245,1),P(560,540,1330,400,2),L(1080,640,255)],[],[isik(295,327),can(384,248),cark(1211,465),can(959,286),isik(874,345)]);
Y[20]=E=>kur(E,39,'Bulutların Üstü','İskelenin en uzun yolculuğu bu. Hazırsan başlayalım!',185,715,650,
 [B(1282,315,1),L(930,610,235),P(545,470,195,235,3),D(355,590,260)],[],[cark(1045,393),can(760,282),isik(261,334),can(512,265),cark(650,428)])
})();
