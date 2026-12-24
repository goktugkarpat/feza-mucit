// 2. kapı, atölye 9 ve 10: Gezegen Salıncağı (41–45) ve Roket Şenliği (46–50).
// Konumlar topun oyuncağa girdiği noktadır; hızlar bir sonraki durağa göre hesaplanır.
window.YENI2=window.YENI2||{};
(()=>{
'use strict';
const {sqrt,max,min,sign,PI}=Math,G=760,Y=window.YENI2;
const oyuncak=(type,x,y,w,h,ek)=>({type,x,y,w,h,angle:0,...ek});
const kopru=(x,y,dir,lift=158)=>oyuncak('lateBridge',x+104*dir,y+44,296,86,{bounds:[166,1370,max(328,223+Math.ceil(lift*lift/1520)),730],lift,speed:dir,dir}),
 gezegen=(x,y,dir)=>oyuncak('latePlanet',x+90*dir,y,162,162,{bounds:[135,1401,284,661],speed:dir,dir}),
 roket=(x,y,dir,rise=216)=>oyuncak('lateRocket',x,y+53,120,130,{bounds:[106,1430,310,714],speed:dir,dir,rise}),
 yay=(x,y,dir,lift=480)=>oyuncak('spring',x,y+66,144,68,{speed:dir,lift,dir}),
 miknatis=(x,y,dir)=>oyuncak('magnet',x,y,136,108,{speed:dir,dir}),
 giris=(x,y)=>oyuncak('portal',x,y,124,136,{key:21,out:false,speed:0,dir:1}),
 cikis=(x,y,dir)=>oyuncak('portal',x,y,124,136,{key:21,out:true,speed:dir,dir}),
 raf=(x,y,w,angle)=>oyuncak('ramp',x,y,w,30,{angle}),
 ruzgar=(x,y,dir)=>oyuncak('fan',x,y,116,116,{angle:dir===1?0:PI,dir,range:317}),
 davul=(x,y,dir,lift)=>oyuncak('earlyDrum',x,y+72,156,80,{speed:dir,lift,dir}),
 bant=(x,y,speed)=>oyuncak('earlyBelt',x,y+56,240,48,{speed,dir:sign(speed)}),
 sepet=(x,y)=>({x,y,w:180,h:110});
// Topun oyuncaktan ayrıldığı yer ve dikey hızı.
function ayrilis(p){
 switch(p.type){
  case 'lateBridge':return [p.x+104*p.dir,p.y-44,-min(p.lift,sqrt(2*G*max(0,p.y-222)))];
  case 'latePlanet':return [p.x,p.y-90,-65];
  case 'lateRocket':return [p.x,p.y-53-min(p.rise,max(0,p.y-238)),-118];
  case 'spring':return [p.x,p.y-66,-min(p.lift,sqrt(2*G*max(0,p.y-237)))];
  case 'earlyDrum':return [p.x,p.y-72,-p.lift];
  case 'magnet':return [p.x,p.y+86,22];
  case 'portal':return [p.x,p.y,65]
 }
}
function varis(p){
 switch(p.type){
  case 'lateBridge':return [p.x-104*p.dir,p.y-44];
  case 'latePlanet':return [p.x-90*p.dir,p.y];
  case 'lateRocket':return [p.x,p.y-53];
  case 'spring':return [p.x,p.y-66];
  case 'earlyDrum':return [p.x,p.y-72];
  case 'earlyBelt':return [p.x-50*p.dir,p.y-56];
  case 'magnet':return [p.x,p.y+120];
  case 'ramp':return [p.x,p.y-47];
 }
 return [p.x,p.y]
}
// bagla(a,b, c,d …): a oyuncağı topu b'ye, c de d'ye atacak hızı alır.
function bagla(...cift){
 for(let i=0;i<cift.length;i+=2){
  const p=cift[i],[x,y,v]=ayrilis(p),[X,Z]=varis(cift[i+1]);
  p.speed=Math.round((X-x)*G/(sqrt(max(0,v*v+2*G*(Z-y)))-v));p.dir=sign(p.speed)||p.dir
 }
}
const cift=(show,...l)=>l.forEach(p=>p.show=show);
const tur=['light','wheel','bell'],cap=[23,29,26];
function kur(n,eski,name,soz,x,y,goal,slots,fixed,canlar){
 Y[n]=ESKI=>({...ESKI[eski],eski,name,giris:soz,start:{x,y,vx:0,vy:0,r:32,angle:0},goal,slots,fixed,start2:null,
  extras:canlar.map(([x,y,k])=>({x,y,type:tur[k],r:cap[k]}))})
}

{ // 41: gezegen topu yaya, yay da üstteki yokuşa uçurur; davul sepete sektirir.
 const g=gezegen(1330,430,-1),s=yay(1010,610,-1,560),r=raf(725,535,290,-.3),d=davul(400,660,-1,390),h=sepet(195,665);
 bagla(g,s,s,{type:'ramp',x:700,y:540},d,h);
 kur(41,80,'Ay Salıncağı','Ay bebek topu sallamak istiyor. Haydi sepete ulaştıralım!',1330,205,h,[g,s,r],[d],[[1130,387,0],[1021,580,1],[868,417,2],[520,560,1],[347,587,0]])
}
{ // 42: ortadan sola, sihirli kapıdan sağdaki gezegene.
 const r=raf(690,365,330,-.36),g=gezegen(405,500,-1),i=giris(165,612),o=cikis(960,240,1),g2=gezegen(1100,470,1),h=sepet(1330,655);
 bagla(g,i,o,g2,g2,h);
 kur(42,83,"Satürn'ün Kapısı",'Top halkalı gezegenin yanından sihirli kapıya gitmek istiyor.',760,205,h,[r,g,i],[o,g2],[[500,387,1],[205,509,0],[1042,330,2],[1299,538,0]])
}
{ // 43: sahnedeki roket topu yukarı çıkarır; iki uydu elden ele verir.
 const k=roket(1330,600,-1,320),a=gezegen(1080,430,-1),b=gezegen(780,500,-1),c=kopru(510,540,-1),h=sepet(190,660);
 cift('meteor',a,b);bagla(k,a,a,b,b,c,c,h);
 kur(43,86,'İkiz Uydular','Roket hazır! İkiz uydular topu birbirine atmak istiyor.',1330,400,h,[a,b,c],[k],[[1330,463,0],[1234,280,2],[879,373,1],[469,457,0],[229,562,2]])
}
{ // 44: ortadaki gezegenden sağdaki kapıya, soldaki kapıdan ikinci gezegene.
 const a=gezegen(850,390,1),i=giris(1280,540),o=cikis(200,235,1),b=gezegen(340,480,1),s=yay(690,610,1,370),h=sepet(1020,665);
 cift('meteor',a,b);bagla(a,i,o,b,b,s,s,h);
 kur(44,84,'Kayan Yıldızlar','Yıldızlar kayıyor! Top iki gezegende de sallanmak istiyor.',850,200,h,[a,i,b,s],[o],[[1050,313,2],[279,325,0],[540,416,1],[677,588,0],[860,517,2]])
}
{ // 45: küçük kutlama; köprüden dönüp gezegenler arasında uzun bir tur.
 const a=gezegen(860,385,-1),c=kopru(550,440,-1),s=yay(200,630,1,520),b=gezegen(640,590,1),i=giris(985,620),o=cikis(1120,240,1),h=sepet(1310,650);
 bagla(a,c,c,s,s,b,b,i,o,h);
 kur(45,89,'Samanyolu Turu','Samanyolu ışıl ışıl! Topu uzun bir uzay turuna çıkaralım.',860,200,h,[a,c,s,b],[i,o],[[659,320,0],[374,364,1],[223,553,2],[840,512,0],[1246,432,2]])
}
{ // 46: köprü, yay ve yukarıdaki sepete çıkan roket.
 const c=kopru(1340,400,-1),s=yay(950,620,-1,430),k=roket(620,640,-1,330),h=sepet(270,410);
 bagla(c,s,s,k,k,h);
 kur(46,90,'Üç, İki, Bir!','Sepet yukarıda bekliyor. Üç, iki, bir, uçuşa hazır mıyız?',1340,205,h,[c,s,k],[],[[1229,296,1],[1041,415,0],[770,501,2],[620,466,0],[411,326,2]])
}
{ // 47: iki roket karşılıklı; ikincisi topu ortadaki sepete bırakır.
 const r=raf(560,470,300,-.36),a=roket(260,640,1,400),b=roket(1290,640,-1,360),h=sepet(960,600);
 cift('spark',a,b);bagla(a,b,b,h);
 kur(47,92,'Karşılıklı Fişekler','Gökyüzü şenliği başlıyor! Topu yıldızların arasında uçuralım.',610,205,h,[r,a,b],[],[[385,486,1],[260,403,0],[720,286,2],[1204,568,1],[1171,292,0]])
}
{ // 48: roket, mıknatıs, gezegen ve yürüyen bant.
 const k=roket(190,600,1,330),m=miknatis(540,224,1),g=gezegen(800,415,1),t=bant(1080,560,275),h=sepet(1330,665);
 bagla(k,m,m,g,g,t);
 kur(48,97,'Mıknatıslı Mekik','Top çok yükseğe çıkacak. Orada onu kim yakalasın?',190,205,h,[k,m,g],[t],[[190,403,0],[341,265,1],[655,333,2],[1001,466,0],[1200,560,1]])
}
{ // 49: rüzgâr topu kuleye üfler; iki roket ortadaki sepetin iki yanında.
 const f=ruzgar(1370,440,-1),a=roket(1035,610,-1,350),c=kopru(610,430,-1),b=roket(190,640,1,390),h=sepet(810,520);
 bagla(a,c,c,b,b,h);
 kur(49,98,'Uzay Kuleleri','Uzay kuleleri hazır. Topu yıldızlara gönderelim!',1240,200,h,[f,a,c,b],[],[[1170,469,1],[1035,420,0],[774,301,2],[332,419,1],[500,289,0]])
}
{ // 50: büyük final; köprü, gezegen, sihirli kapı, roket ve davul.
 const c=kopru(1340,370,-1),g=gezegen(865,490,-1),i=giris(545,605),o=cikis(185,235,1),k=roket(330,620,1,370),d=davul(930,650,1,390),h=sepet(1212,665);
 bagla(c,g,g,i,o,k,k,d,d,h);
 kur(50,99,'Büyük Uzay Şenliği','Bütün oyuncaklar sahnede! Büyük uzay şenliğini başlatalım.',1340,200,h,[c,g,i,k],[d,o],[[1139,332,0],[664,434,1],[287,436,2],[547,271,0],[1056,552,2]])
}
})();
