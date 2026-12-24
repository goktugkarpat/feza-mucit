// 2. kapı, atölye 1 (Çılgın Makineler) ve atölye 2 (Paket Atölyesi)
window.YENI2=window.YENI2||{};
(()=>{
'use strict';
const G=760,PI=Math.PI,{sqrt,sign,min,max}=Math;
// Yol düğümleri: x,y = topun merkezinin parçaya değdiği yer; f=1 sahneye çakılı, yoksa tepside.
const B=(x,y,f,o)=>({type:'earlyBelt',x,y,f,o}),
 S=(x,y,peak,f,o)=>({type:'spring',x,y,peak,f,o}),
 P=(x,y,out,top,f,o)=>({type:'portal',x,y,out,top,f,o}), // f: 1 giriş, 2 çıkış, 3 ikisi çakılı
 M=(x,top,f,o)=>({type:'magnet',x,top,f,o}),
 N=(x,y)=>({x,y}), // yalnız nişan noktası (rampa başı gibi)
 R=(x,y,w,angle=0)=>({type:'ramp',x,y,w,h:30,angle}),
 W=(x,y,w)=>R(x,y,w,PI/2),
 D=x=>({type:'domino',x,y:357,w:38,h:116,angle:0,dir:1}),
 F=(x,y,dir)=>({type:'fan',x,y,w:116,h:116,angle:dir===1?0:PI,dir,range:375});
const bell=(x,y)=>({type:'bell',x,y,r:26}),wheel=(x,y)=>({type:'wheel',x,y,r:29}),light=(x,y)=>({type:'light',x,y,r:23});
const top=(x,y)=>({x,y,r:32,vx:0,vy:0,angle:0});
// Her fırlatıcının hızını bir sonraki düğüme göre hesaplar (parça taşınınca hızı değişmez).
function kur(gx,gy,yol,raylar=[],tepsi=[]){
 const fixed=raylar.map(p=>({...p})),slots=tepsi.map(p=>({...p}));
 const koy=(p,f)=>(f?fixed:slots).push({angle:0,...p});
 yol.forEach((d,i)=>{
  if(!d.type)return;
  const {type,x,y,f,peak,out,o}=d,q=yol[i+1]||{x:gx,y:gy},qx=q.x,qy=q.type==='magnet'?q.top+120:q.y;
  const bx=out||x,by=d.top||y,dir=sign(qx-bx),lift=peak?sqrt(2*G*(y-peak)):0;
  const vy=out?-65:type==='magnet'?-22:lift,sure=(vy+sqrt(max(0,vy*vy+2*G*(qy-by))))/G;
  const speed=(qx-bx-(type==='earlyBelt'?dir*126:0))/sure,b={type,x,dir,speed};
  if(out){
   koy({type,x,y,w:124,h:136,key:1,out:false,speed:0,dir:1},f===1||f===3);
   koy({...b,x:out,y:d.top,w:124,h:136,key:1,out:true,...o},f===2||f===3)
  }else if(type==='magnet')koy({...b,y:d.top-86,w:136,h:108,...o},f);
  else if(type==='earlyBelt')koy({...b,y:y+56,w:240,h:48,...o},f);
  else koy({...b,y:y+66,w:144,h:68,lift,bounds:[min(x,169),max(x,1367),250,743],...o},f)
 });
 return {goal:{x:gx,y:gy,w:180,h:110},fixed,slots,start2:null}
}
const Y=window.YENI2,yeni=(n,i,name,giris,start,k,extras,ek)=>{Y[n]=ESKI=>({...ESKI[i],eski:i,name,giris,start:top(...start),...k,extras,...ek})};

// ---- 1. atölye: Çılgın Makineler (tek parça) ----
yeni(1,0,'Kıvrım Yolu','Yolun bir parçası kopmuş. Top sepete nasıl iner?',[1215,190],
 kur(1110,650,[],[R(840,325,900,-.17),W(170,440,300),R(385,535,320,.2)],[R(748,600,330,.13)]),[light(990,215),bell(690,250),wheel(262,362),light(640,490),bell(905,525)]);
yeni(2,1,'Üç Zıplayış','Yolda direkler var. Top onları nasıl aşacak?',[1310,195],
 kur(230,560,[S(1310,560,340,1),S(950,560,340),S(590,560,340,1)],[W(1130,640,240),W(770,640,240),W(410,640,240)]),[light(1130,345),wheel(775,345),bell(415,345)]);
yeni(3,2,'Rüzgâr Atlayışı','Top rafta uyuyakalmış. Onu yukarıdaki sepete uçuralım.',[330,250],
 kur(962,430,[S(1235,610,300,1)],[R(420,430,460,0),R(745,400,230,-.27)],[F(215,350,1)]),[light(620,335),bell(1056,352),wheel(1190,505),light(1130,308)]);
yeni(4,3,'Uyuyan Top','Taşlar sırayla devrilsin, uyuyan topu uyandırsın.',[195,190],
 kur(640,640,[S(195,600,270,1),N(410,383),S(1215,610,500,1)],[R(700,430,680,0),D(490),D(570),D(730),D(810),D(890)],[D(650)]),[light(195,430),bell(330,272),wheel(1115,430),light(992,505),bell(790,540)],{start2:top(990,383)});
yeni(5,9,'Çukurdan Yıldıza','Top çukura düştü. Onu çukurdan kim kaldıracak?',[190,190],
 kur(1315,500,[M(565,390),P(880,570,1290,240,3),S(1110,600,380,1)],[R(318,447,366,.25),R(560,665,190,0),W(660,577,186),W(455,590,130)]),[light(190,305),bell(345,352),bell(748,452),wheel(1170,420),light(1250,384)]);

// ---- 2. atölye: Paket Atölyesi ----
yeni(6,10,'Zikzak Kayışlar','Paket bir sağa bir sola gitsin, sepete insin.',[300,190],
 kur(860,655,[B(300,300,1),B(880,410),B(430,540,1)]),[light(480,300),bell(700,345),wheel(640,428),light(530,475)]);
yeni(7,12,'Yüksek Raf','Sepet bu kez yukarıda. Paket oraya nasıl çıkar?',[1290,195],
 kur(224,520,[B(1290,350),S(820,600,230),B(460,340,1)],[W(1040,610,270),W(640,600,300)]),[light(1130,352),wheel(930,468),bell(620,238),light(300,360)]);
yeni(8,14,'Kapı Arkası Kapı','Paket duvarın öbür yanına nasıl geçer?',[256,195],
 kur(850,640,[B(256,330,1),P(560,560,1330,230,2),B(1090,400)],[W(690,610,300)]),[light(425,340),wheel(505,430),bell(1175,310),light(925,430)]);
yeni(9,16,'Dominolu Kurye','Taşlar devrilince ikinci paket yola çıkar.',[250,190],
 kur(310,665,[B(250,300,1,{speed:270}),M(1010,520),B(640,590,1)],[R(610,430,420,0),D(475),D(555),D(715),R(1030,740,240,0),W(1165,650,210),W(895,690,130)],[D(635)]),[light(360,264),bell(880,398),wheel(880,543),bell(455,600)],{start2:top(785,383)});
yeni(10,19,'Büyük Posta Turu','Paket bütün atölyeyi dolaşsın, sepete varsın.',[560,190],
 kur(1320,590,[B(560,300,1),P(875,570,195,250,3),B(385,440),S(680,610,330),B(1095,450,1)]),[light(740,325),bell(335,355),wheel(585,478),light(818,425),bell(925,334)]);
})();
