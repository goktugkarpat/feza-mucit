// 2. kapı, atölye 7 (Sirk Çadırı, 31–35) ve 8 (Dönen Köprüler, 36–40)
window.YENI2=window.YENI2||{};
(()=>{
'use strict';
const {sqrt,sign,min,max,ceil,PI}=Math,G=760,Y=window.YENI2;
const top3=(x,y=211)=>({x,y,r:32,vx:0,vy:0,angle:0});
const sepet=(x,y)=>({x,y,w:180,h:110});
// extras: [x,y,tür] — 0 ışık, 1 çark, 2 çan; hepsi topun gerçek yolunda
const can=a=>a.map(([x,y,k])=>({x,y,type:['light','wheel','bell'][k],r:[23,28,26][k]}));
const R=(x,y,w,a=0)=>({type:'ramp',x,y,w,h:30,angle:a});
const F=(x,y,d)=>({type:'fan',x,y,w:116,h:116,angle:d===1?0:PI,dir:d,range:375});
const M=(x,y,s)=>({type:'magnet',x,y,w:136,h:108,angle:0,speed:s,dir:sign(s)||1});
const D=x=>({type:'domino',x,y:357,w:38,h:116,angle:0,dir:1});

// ---- Sirk parçaları (middle.js ile aynı alanlar)
const pay={midJet:72,midBubble:66,midCannon:52,spring:66};
const J=(x,y,top)=>({type:'midJet',x,y,top,w:142,h:100,angle:0});
const B=(x,y,release,drift=0)=>({type:'midBubble',x,y,release,drift,w:138,h:104,angle:0});
const C=(x,y,top)=>({type:'midCannon',x,y,top,w:154,h:136,angle:0});
const T=(x,y,out=false)=>({type:'portal',x,y,out,key:41,w:124,h:136,angle:0,speed:0,dir:1});
// p'yi (hx,hy) noktasına ulaşacak hıza ayarla; hy = topun orada olacağı yükseklik
function at(p,hx,hy){
 const x=p.x+(p.drift||0),h=p.type==='midBubble'?p.release:p.y-(pay[p.type]||0);
 const lift=p.type==='portal'?-65:p.type==='midBubble'?38:sqrt(2*G*(h-p.top));
 p.lift=lift;p.speed=(hx-x)/((lift+sqrt(lift*lift+2*G*(hy-h)))/G);p.dir=sign(hx-x)||1;
 if(pay[p.type])p.bounds=[min(p.x,97+p.w/2),max(p.x,1439-p.w/2),186+pay[p.type],max(p.y,min(743,805-p.h/2))];
 return p
}
const kime=(p,q)=>at(p,q.x,q.y-(pay[q.type]||0));
// Çizgili sahne direği: üst ucu y0, alt ucu y1. Yük taşıyan görünür ayak olarak da kullanılır.
const direk=(x,y0,y1=760)=>[R(x,(y0+y1)/2,y1-y0,PI/2),{type:'midTrim',x,y:(y0+y1)/2,w:30,h:y1-y0,angle:0,theme:2}];
// Parçanın altındaki sahne tahtası
const raf=(p,w=164)=>R(p.x,p.y+p.h/2+17,w);
const taban=(x,y)=>R(x,y+117,160);

// ---- Köprü parçaları (late.js ile aynı alanlar; x,y = topu tuttuğu yer)
const K=(x,y,s,lift=158)=>({type:'lateBridge',x:x+104*sign(s),y:y+44,w:296,h:86,angle:0,bounds:[166,1370,max(328,223+ceil(lift*lift/1520)),730],lift,speed:s,dir:sign(s)});
const S=(x,y,s,lift)=>({type:'spring',x,y:y+66,w:144,h:68,angle:0,speed:s,lift,dir:sign(s)});
const P=(x,y,s=0)=>({type:'portal',x,y,w:124,h:136,angle:0,key:21,out:!!s,speed:s,dir:sign(s)||1});

// 31 — Top ortadan düşer, sola atılır, sonra bütün sahnenin üstünden uçar.
Y[31]=ESKI=>{
 const a=C(768,628,268),b=C(232,566,212),g=sepet(1312,650);
 kime(a,b);at(b,g.x,g.y);
 return {...ESKI[60],eski:60,name:'Palyaço Topu',giris:'Top, sirk sahnesinin üstünden uçmak istiyor!',
  start:top3(768,224),goal:g,slots:[a,b],fixed:[raf(a),raf(b),...direk(500,560),...direk(1060,470)],extras:can([[620,345,0],[323,372,1],[940,275,2],[1172,470,0]])}
};
// 32 — Top çembere girer, öbür uçtan çıkar, yüksek sepete atlar.
Y[32]=ESKI=>{
 const a=C(540,640,236),i=T(196,430),o=T(1322,240,true),b=C(1300,610,286),g=sepet(850,430);
 kime(a,i);kime(o,b);at(b,g.x,g.y);
 return {...ESKI[64],eski:64,name:'Sihirli Çember',giris:'Sihirli çember topu bekliyor. Bakalım top nereden çıkacak?',
  start:top3(540,224),goal:g,slots:[a,o],fixed:[i,b,raf(b),...direk(850,536),...direk(372,600)],extras:can([[480,425,0],[335,239,2],[1209,402,1],[1045,288,2]])}
};
// 33 — Direkten direğe yükselen top merdiveni.
Y[33]=ESKI=>{
 const a=C(1322,660,400),b=C(1010,560,290),c=C(650,452,205),g=sepet(250,372);
 kime(a,b);kime(b,c);at(c,g.x,g.y);
 return {...ESKI[67],eski:67,name:'Top Merdiveni',giris:'Top basamak basamak en yukarıdaki sepete tırmanacak!',
  start:top3(1322,224),goal:g,slots:[a,b,c],fixed:[raf(a),raf(b),...direk(1010,662),raf(c),...direk(650,556),...direk(250,478)],extras:can([[1322,420,0],[1149,402,2],[803,292,1],[429,213,2]])}
};
// 34 — Balon topu kaldırır, pervane uzağa üfler, top geri döner.
Y[34]=ESKI=>{
 const a=B(818,660,262,-105),f=F(985,262,-1),c=C(264,560,268),g=sepet(560,640);
 at(a,700,640);a.speed=-60;a.dir=-1;at(c,g.x,g.y);
 return {...ESKI[62],eski:62,name:'Baloncu Palyaço',giris:'Palyaço topu bekliyor. Top çadırda uzun bir tur atsın!',
  start:top3(1372),goal:g,slots:[a,f,c],fixed:[R(1235,392,330,-.3),raf(c),...direk(400,650)],extras:can([[1120,376,0],[808,485,1],[560,308,2],[385,268,0],[524,500,2]])}
};
// 35 — Büyük gösteri: gülle, çember, balon, fıskiye ve trapez.
Y[35]=ESKI=>{
 const a=C(190,640,270),i=T(505,425),o=T(1335,240,true),b=B(1322,645,275,-140),j=J(985,640,320),m=M(735,206,-18),g=sepet(735,600);
 kime(a,i);at(o,b.x,b.y-66);kime(b,j);at(j,735,380);
 return {...ESKI[69],eski:69,name:'Büyük Gösteri',giris:'Bütün sirk hazır! Top trapezden sepete insin!',
  start:top3(190,224),goal:g,slots:[a,b,j],fixed:[i,o,m,raf(a),...direk(345,600),...direk(1160,560)],extras:can([[305,315,2],[1328,392,0],[1205,345,1],[1085,330,2],[920,405,0]])}
};
// 36 — Kopuk yol: köprü, eğik yol ve zıplama.
Y[36]=ESKI=>({...ESKI[70],eski:70,name:'Kopuk Yol',giris:'Köprünün yolu kopmuş. Top yüksekteki sepete nasıl ulaşır?',
 start:top3(1376),goal:sepet(225,440),slots:[K(1125,430,-160),R(714,524,290,-.16),S(410,650,-133,680)],
 fixed:[R(1312,352,184,-.15),taban(410,650)],extras:can([[1150,352,0],[1004,322,1],[640,465,2],[483,538,0],[362,505,2]])});
// 37 — İki kayık köprü, aralarında gizli geçit.
Y[37]=ESKI=>({...ESKI[72],eski:72,name:'Ayrı Kayıklar',giris:'Top denize düşmeden karşıdaki sepete varmak istiyor.',
 start:top3(440),goal:sepet(1312,470),slots:[{...K(440,370,-40),show:'boat'},P(196,590),{...K(690,450,280),show:'boat'}],
 fixed:[P(640,236,80),S(1140,620,112,680),taban(1140,620)],extras:can([[340,268,1],[670,345,0],[800,352,2],[1005,446,0],[1205,385,2]])});
// 38 — Domino masası; top masanın altından geri döner.
Y[38]=ESKI=>({...ESKI[76],eski:76,name:'Domino Rıhtımı',giris:'Taşlar tıkır tıkır devrilsin, bekleyen top sepetine insin!',
 start:top3(212),start2:top3(950,383),goal:sepet(640,660),slots:[S(212,600,275,740),D(680),K(1150,530,-480,60)],
 fixed:[R(700,430,560),D(520),D(600),D(760),D(840),taban(212,600)],extras:can([[266,471,0],[430,240,2],[1055,408,2],[820,538,1]])});
// 39 — Rüzgâr iter, köprü çevirir, mıknatıs sepete bırakır.
Y[39]=ESKI=>({...ESKI[73],eski:73,name:'Rüzgârlı İskele',giris:'Top iskelenin üstünde geziyor. Sepetine dönebilir mi?',
 start:top3(790),goal:sepet(222,570),slots:[F(660,310,1),K(1160,500,-385),S(640,620,-260,600)],
 fixed:[M(345,210,-150),taban(640,620)],extras:can([[938,322,0],[1010,397,1],[800,495,2],[570,485,0],[266,415,2]])});
// 40 — Kaptanın büyük turu.
Y[40]=ESKI=>({...ESKI[79],eski:79,name:'Kaptanın Turu',giris:'Kaptan top bütün iskeleleri dolaşacak. Yolunu tamamlayalım!',
 start:top3(840),goal:sepet(1185,690),slots:[K(840,370,306),S(306,600,195,600),M(550,206,200),K(724,600,340)],
 fixed:[P(1310,470),P(196,240,120),taban(306,600)],extras:can([[945,266,1],[1127,356,2],[395,398,2],[645,390,1],[1045,590,0]])});
})();
