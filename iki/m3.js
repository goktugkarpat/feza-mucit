// 2. kapı, atölye 5 (Fıskiye Bahçesi) ve atölye 6 (Köpük Adası)
window.YENI2=window.YENI2||{};
(()=>{
'use strict';
const {min,max,sign,sqrt,PI}=Math,G=760,TAVAN=186;
// Topun parçaya oturduğu yükseklik (middle.js ile aynı).
const rise={midJet:72,midBubble:66,spring:66,portal:0,goal:0};
const J=(x,y,top,o)=>({type:'midJet',x,y,top,w:142,h:100,angle:0,...o}),
 B=(x,y,release,drift=0,o)=>({type:'midBubble',x,y,release,drift,w:138,h:104,angle:0,...o}),
 S=(x,y,top,o)=>({type:'spring',x,y,top,w:144,h:68,angle:0,...o}),
 P=(x,y,out=false,o)=>({type:'portal',x,y,out,key:41,w:124,h:136,angle:0,...o}),
 M=(x,y,speed,o)=>({type:'magnet',x,y,w:136,h:108,angle:0,speed,dir:sign(speed)||1,...o}),
 F=(x,y,dir)=>({type:'fan',x,y,w:116,h:116,angle:dir===1?0:PI,dir,range:375}),
 R=(x,y,w,angle=0)=>({type:'ramp',x,y,w,h:30,angle}),
 W=(x,y,h)=>R(x,y,h,PI/2),
 N=(x,y)=>({type:'nokta',x,y}); // yalnız nişan noktası; sahnede görünmez
// Parçanın atış hızı, bir sonraki durağa normal yerçekimiyle varacak kadar.
function launch(p,d){
 if(p.type==='magnet'||p.type==='nokta')return;
 const y=d.y-(rise[d.type]||0),x=p.x+(p.drift||0);
 p.dir=sign(d.x-x)||1;
 if(p.type==='portal'&&!p.out)return;
 const h=p.type==='midBubble'?p.release:p.y-rise[p.type];
 const lift=p.type==='portal'?-65:p.type==='midBubble'?38:sqrt(2*G*(h-p.top));
 const t=(lift+sqrt(lift*lift+2*G*(y-h)))/G;
 p.lift=lift;p.speed=p.hiz??(d.x-x)/t;p.dir=sign(p.speed)||1
}
// yol: topun durakları (sabit:1 olan sahneye takılı, kalanı tepside); canlar: [x,y,tür] 0 ışık, 1 çark, 2 çan
function kur(n,i,name,giris,start,yol,hedef,sahne,canlar){
 window.YENI2[n]=ESKI=>{
  const theme=n<=25?0:1,goal={type:'goal',x:hedef[0],y:hedef[1],w:180,h:110},slots=[],fixed=sahne.map(p=>({...p}));
  for(const r of sahne)if(r.type==='ramp'&&r.angle===PI/2)fixed.push({type:'midTrim',x:r.x,y:r.y,w:30,h:r.w,angle:0,theme});
  const d=yol.map(p=>({...p}));
  d.forEach((p,k)=>{
   launch(p,d[k+1]||goal);
   if(p.type==='nokta')return;
   if(p.sabit){fixed.push(p);return}
   if(rise[p.type])p.bounds=[min(p.x,97+p.w/2),max(p.x,1439-p.w/2),TAVAN+rise[p.type],max(p.y,min(743,805-p.h/2))];
   slots.push(p)
  });
  return {...ESKI[i],eski:i,name,giris,soz:{giris},start:{x:start[0],y:start[1],r:32,vx:0,vy:0,angle:0},start2:null,goal,fixed,slots,
   extras:canlar.map(([x,y,k])=>({type:['light','wheel','bell'][k],x,y,r:[23,28,26][k]}))}
 }
}
const T={sabit:1};
// ---- Fıskiye Bahçesi ----
kur(21,40,'Kurbağa Merdiveni','Havuz çok geniş! Top karşı kıyıya nasıl geçer?',[1325,215],
 [J(1325,665,330),J(800,560,215)],[250,430],[W(1060,640,240),W(520,625,290)],[[1212,432,1],[916,371,0],[575,230,2]]);
kur(22,45,'Salyangoz Kaydırağı','Top salyangozun kaydırağından iniyor. Onu sepete ulaştıralım!',[1370,205],
 [J(930,660,300),S(560,520,215)],[230,610],[R(1290,365,300,-.34),W(745,640,250),W(395,560,200)],[[1095,385,0],[751,309,2],[530,372,1],[338,288,2]]);
kur(23,43,'Hortumun Öbür Ucu','Bahçede sihirli bir halka parlıyor. Top oraya nasıl ulaşır?',[700,215],
 [J(700,650,250),P(1290,340,false,T),P(225,245,true),J(420,610,300,T)],[1030,650],[W(560,650,220),W(860,670,190)],[[792,443,0],[1080,260,1],[354,384,2],[608,325,0],[908,442,2]]);
kur(24,44,'Gökkuşağı Köprüsü','Karşıdaki mıknatıs topu bekliyor. Top oraya nasıl varır?',[215,215],
 [J(215,560,205),S(590,660,290),J(920,570,290),N(1270,400),M(1300,230,-175,T)],[1140,655],[W(405,640,240),W(755,640,230)],[[275,326,0],[475,280,2],[676,374,1],[844,344,2],[1040,325,0]]);
kur(25,49,'Su Sarayının Kulesi','Top sarayın sepetine gitmek istiyor. Yolu biraz uzun!',[1335,215],
 [J(1335,660,214,{hiz:-880}),S(420,590,385),J(690,660,390),J(930,570,310,T)],[1150,655],[W(160,370,352),W(555,680,170),W(812,680,170)],[[1185,470,0],[1015,313,2],[607,226,1],[505,392,2],[784,416,1]]);
// ---- Köpük Adası ----
kur(26,50,'Köpük Asansörü','Kaydırak çok yukarıda kalmış. Topu oraya kim taşıyacak?',[590,215],
 [B(590,670,300,-110),B(235,610,205,110),N(840,385)],[1295,565],[R(850,440,320,.28),W(410,680,170),W(770,660,230)],[[600,235,2],[481,345,0],[291,354,1],[1125,470,2]]);
kur(27,56,'Üfleyen Pervane','Pervane dönüyor! Top onun rüzgârına nasıl ulaşır?',[780,215],
 [B(780,660,390,110),B(1190,610,220,-70),S(590,600,330,T)],[250,520],[F(1310,235,-1),W(1010,670,190),W(430,660,200)],[[834,307,2],[845,440,1],[1050,428,0],[1165,400,1],[426,332,2]]);
kur(28,53,'Midyenin Kapısı','Top denizin öbür yanındaki sepete gitmek istiyor.',[780,215],
 [B(780,660,250,-160),P(235,520,false,T),P(1330,250,true),B(1120,640,270,-110)],[485,650],[W(635,680,170),W(950,650,220)],[[802,321,2],[660,362,1],[443,299,0],[1230,336,2],[1035,372,1]]);
kur(29,55,'İnci Avı','Top inci gibi kayacak. Denizi dolaşıp sepetine dönsün!',[165,205],
 [B(655,650,280,130),S(1010,610,330),J(1310,640,235)],[405,665],[R(265,350,310,.34),W(850,660,210),W(1160,680,160)],[[540,435,0],[732,367,1],[900,348,2],[1135,336,1],[971,250,0]]);
kur(30,59,'Baloncuk Şenliği','Deniz şenliği başlasın! Bütün oyuncaklar topu bekliyor.',[1340,215],
 [B(1340,660,280,-110),P(1065,465),P(215,410,true,T),B(430,660,225,-60),J(900,650,290,T)],[650,480],[F(230,235,1),W(1130,660,220),W(770,690,150)],[[1254,387,1],[333,475,0],[376,345,1],[584,270,2],[817,337,2]]);
})();
