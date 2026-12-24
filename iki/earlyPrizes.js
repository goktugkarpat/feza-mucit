// Mucit Feza • Ganimet rafı 11–40: kargolar, müzik kutuları, uçan oyuncaklar.
// All movement is driven by the supplied clock, including the miniature mechanisms.
(function(){
'use strict';
const names=[
 'Fındık Postası','Ters Paten','Sürpriz Kurbağa','Şeker Bandı','Hazine Sandığı',
 'İpek Fiyonk','Kanatlı Paket','Posta Vapuru','Altın Anahtar','Postacı Sincap',
 'Davulcuk','Dans Eden Marakaslar','Kuşlu Düdük','Zilci Ayı','Çanlı Kemer',
 'Güneş Gramofonu','Akordeon','Gökkuşağı Ksilofonu','Balerin Kutusu','Şef Penguen',
 'Pervaneli Ördek','Bulut Teleferiği','Posta Zeplini','Yumurtadan Çıkan Civciv','İkiz Kanatlar',
 'Bulut Ekspresi','Uykucu Ay','Kanatlı Lir','Mini Gökevi','Gökkuşağı Sarayı'
];
const {PI,sin,cos,abs}=Math, tau=2*PI;
const ink='#492019',cream='#fff6d1',gold='#ffb92a',sky='#46bff1',red='#ed4736',leaf='#66bd54',
 mint='#18b8aa',blue='#107ebc',pink='#f36586',wood='#b05c33',violet='#9757c9',night='#234468';
const shapes=new Map();
function vector(d){
 let p=shapes.get(d);
 if(!p){p=new Path2D(d);shapes.set(d,p)}
 return p
}
function earlyPrize(c,i,x,y,s,t,on=true){
 if(i<10||i>39)return false;
 if(BOYALI.ciz(c,i,x,y,s,t,on))return true;
 const a=on?t:0,beat=sin(5*a),bob=sin(3*a),quick=sin(9*a);
 function pose(x,y,r,fn,sx=1,sy=sx){
  c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore()
 }
 function both(fn){for(const side of [-1,1])pose(0,0,0,()=>fn(side),side,1)}
 function paint(f,b=ink,w=3.6,p){
  if(f){c.fillStyle=f;if(p)c.fill(p);else c.fill()}
  if(b){c.strokeStyle=b;c.lineWidth=w;if(p)c.stroke(p);else c.stroke()}
 }
 function P(d,f,b,w){paint(f,b,w,vector(d))}
 function stroke(d,b=ink,w=3){P(d,null,b,w)}
 function E(x,y,r,h,f,b,w){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);paint(f,b,w)}
 function R(x,y,w,h,r,f,b,n){
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();paint(f,b,n)
 }
 function coat(f,y=0,h=70){
  const g=c.createLinearGradient(0,y-h*.5,0,y+h*.5);
  g.addColorStop(0,cream);g.addColorStop(.26,f);g.addColorStop(.75,f);
  g.addColorStop(1,f===mint||f===sky||f===blue||f===violet?night:'#ad4929');return g
 }
 function pearl(x,y,r,f=gold){
  E(x,y,r,r,coat(f,y,r*2),ink,Math.min(3,r*.44));
  E(x-r*.28,y-r*.27,r*.26,r*.2,'#fffce1',null)
 }
 function eye(x,y,r=5){
  E(x,y,r,r*1.24,ink,null);E(x+r*.22,y-r*.47,r*.38,r*.38,'white',null)
 }
 function smile(x,y,k=1){
  pose(x,y,0,()=>{both(()=>{eye(13,-4);E(22,5,5,3,pink,null)});stroke('M-6 4Q0 13 6 4',ink,3)},k)
 }
 function star(x,y,r,f=gold,turn=0){
  pose(x,y,turn,()=>{P('M0 -20L6 -7L20 -6L10 4L13 19L0 12L-13 19L-10 4L-20 -6L-6 -7Z',coat(f,0,43),ink,Math.min(7,53/r));stroke('M-9 -3L-4 -4L0 -12',cream,3)},r/20)
 }
 function wheel(x,y,r,f=red){
  pose(x,y,4*a,()=>{
   E(0,0,20,20,night);E(0,0,15,15,coat(f,0,30),ink,2);
   stroke('M0 -13V13M-13 0H13',cream,3);pearl(0,0,6)
  },r/20)
 }
 function key(x,y,size,angle=0){
  pose(x,y,angle,()=>{
   R(-4,-22,8,24,3,gold,ink,3);
   pose(0,-21,0,()=>both(()=>{E(9,0,10,9,coat(gold,0,18),ink,3);E(9,0,3,3,ink,null)}),.64+.36*cos(4*a),1)
  },size)
 }
 function wing(x,y,r,k=1){
  pose(x,y,r,()=>{
   P('M0 0Q6 -17 39 -24Q45 -13 34 -7Q39 1 25 4Q25 15 2 13Z',coat(cream,-5,40));
   stroke('M13 -1L31 -11M11 6L24 2','#d78733',2.8)
  },k)
 }
 function note(x,y,r,k=1,f=mint){
  pose(x,y,r,()=>{P('M-2 8V-20Q2 -23 16 -13L16 -5L3 -11V9Z',f,ink,3);E(-4,10,8,6,coat(f,10,13),ink,3)},k)
 }
 function envelope(x,y,r,k){
  pose(x,y,r,()=>{
   R(-24,-14,48,29,4,coat(cream,0,34),ink,3);
   stroke('M-22 -10L0 5L22 -10M-21 12L-8 1M21 12L8 1','#aa622b',2.5);
   pearl(0,3,5,red)
  },k)
 }
 function cloud(x,y,k,f=cream){
  pose(x,y,0,()=>P('M-36 9C-58 9 -55 -17 -36 -14Q-22 -42 -3 -21C4 -37 31 -37 31 -13C56 -17 56 9 35 9Z',coat(f,-6,39)),k)
 }
 function pane(x,y,w,h){
  R(x,y,w,h,6,coat(sky,y+h/2,h));strokeWindow(x,y,w,h)
 }
 function strokeWindow(x,y,w,h){
  c.beginPath();c.moveTo(x+w*.16,y+h*.58);c.lineTo(x+w*.4,y+h*.2);paint(null,cream,2.6)
 }
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round';
 switch(i){
 // Paket Atölyesi
 case 10: // Mail van with a bouncing suspension and a tiny horn.
  pose(0,1.8*quick,0,()=>{
   key(-30,-27,.76);R(-65,-31,70,59,8,coat(red,-2,63));envelope(-30,-3,-.12,.97);
   P('M6 28V-25Q6 -30 13 -30H33Q45 -30 51 -1L64 4Q71 7 70 28Z',coat(mint,0,64));
   pane(14,-23,27,23);pearl(61,11,7);R(-69,21,140,12,5,coat(gold,27,13));
   stroke('M-54 -24H-13',cream,3)
  });
  wheel(-37,35,19);wheel(42,35,19);break;
 case 11: // A skate that rolls backwards.
  pose(0,0,.09*bob,()=>{
   wing(21,-17,-.3+.16*beat,.95);
   P('M-61 25Q-73 -8 -42 -11Q-20 -14 -16 -40H25L36 25Z',coat(mint,-6,74));
   R(-22,-44,53,14,6,coat(pink,-37,14));
   stroke('M-27 -23L-11 -15M-35 -14L-20 -6M-44 -6L-30 2',cream,5);star(12,-4,14);
   R(-64,16,111,14,6,coat(gold,23,15));wheel(-40,35,17,pink);wheel(20,35,17,pink);
   stroke('M44 9H66M52 -2H72',cream,4)
  });break;
 case 12:{
  const h=5*beat-8;
  pose(0,-10+h,.07*beat,()=>{
   both(()=>E(19,-19,14,15,coat(leaf,-19,32)));
   E(0,1,37,21,coat(leaf,0,46));both(()=>{E(19,-19,10,10,cream,ink,2);eye(19,-19)});E(0,7,25,11,'#edee94',null);
   stroke('M-17 1Q0 19 17 1',ink,3)
  });
  R(-39,7,78,44,7,coat(violet,29,46));R(-9,7,18,44,3,gold,ink,2);star(0,26,13,pink);
  pose(42,4,-.22+.11*beat,()=>{R(-5,-8,20,54,4,coat(red,12,51));R(-5,9,20,13,2,gold,ink,2)});
  both(()=>E(27,9,9,6,leaf));break}
 case 13: // Candy factory.
  R(-70,10,140,39,19,coat(mint,30,42));wheel(-49,29,15,gold);wheel(49,29,15,gold);
  stroke('M-22 21H22M-22 37H22',cream,3);
  pose(13*bob,-16,.07*quick,()=>{
   both(()=>P('M18 0L42 -19L49 -6L45 2L49 16L22 11Z',coat(gold,0,38)));
   E(0,0,27,27,coat(red,0,55));
   pose(0,0,-a*1.9,()=>{for(let j=0;j<5;j++){c.rotate(tau/5);P('M0 0Q-11 -8 -6 -24L4 -24Q-4 -10 0 0',cream,null)}});pearl(0,0,6,pink)
  });break;
 case 14:{
  const bounce=5*bob;
  pose(0,bounce,.08*beat,()=>{
   P('M-47 2V-17Q-46 -48 0 -48Q46 -48 47 -17V2Z',coat(wood,-22,57));
   both(()=>R(21,-41,11,39,4,gold,ink,2.5));R(-50,-13,100,14,5,coat(gold,-6,17))
  });
  E(0,8,52,14,ink);
  for(let j=-2;j<=2;j++)pearl(j*18,-4+3*cos(4*a+j),11,j%2?gold:mint);
  R(-50,7,100,42,7,coat(red,28,52));
  both(()=>R(31,6,13,43,5,coat(gold,28,47),ink,2.6));R(-14,9,28,29,5,coat(gold,23,32));
  stroke('M0 22V29',ink,6);E(0,20,5,5,ink,null);
  star(8,-23+bounce,16,sky,.24*bob);break}
 case 15:
  both(()=>pose(0,-6,.14*beat,()=>{
   P('M6 4Q11 27 48 43L29 45L25 58Q-1 36 -4 16Z',coat(red,26,55));
   P('M0 -4Q45 -54 58 -25Q74 18 38 20Q19 20 0 8Z',coat(pink,-8,55));
   P('M12 3Q59 -14 57 7Q47 28 12 3Z',coat(red,2,24));
   stroke('M22 -13Q37 -25 46 -24',cream,3)
  }));
  star(0,-5,23,gold,.09*bob);pearl(0,-5,7,mint);break;
 case 16:
  pose(0,6*bob,.07*beat,()=>{
   both(()=>wing(27,-1,-.18+.46*quick,.98));
   R(-32,-17,64,56,8,coat(mint,11,62));R(-37,-24,74,17,6,coat(gold,-16,19));R(-8,-24,16,63,4,red);
   both(()=>P('M0 -27Q24 -56 28 -38Q32 -23 0 -24Z',coat(red,-34,27)));
   star(0,4,17)
  });break;
 case 17:
  for(let j=0;j<3;j++)E(14-15*j,-35-5*j+2*sin(a*6+j),5+2*j,5+2*j,cream,ink,2.5);
  pose(0,3*bob,.08*beat,()=>{
   R(2,-35,23,27,4,coat(red,-21,28));R(-3,-38,33,10,3,night);
   R(-43,-16,79,29,5,coat(cream,-1,32));for(let j=-1;j<=1;j++)pane(j*23-11,-11,15,15);
   P('M-64 6H16L66 -3Q55 23 33 37H-40Z',coat(blue,14,46));
   stroke('M-53 15H12L53 7',cream,4);envelope(-11,22,-.08,.68);pearl(39,16,7)
  });
  stroke('M-64 39Q-51 27 -38 39T-12 39T14 39T40 39T66 39',night,10);
  stroke('M-64 39Q-51 27 -38 39T-12 39T14 39T40 39T66 39',sky,6);break;
 case 18:
  pose(0,1,-.54+.1*beat,()=>{
   P('M-28 -10H62V18H51V7H41V18H29V5H-28Z',coat(gold,2,33));
   stroke('M-10 -4H55',cream,3);
   E(-32,0,33,33,coat(gold,0,67));E(-32,0,23,23,coat(mint,0,49));
   star(-32,0,16,gold,.26*beat);
   R(5,-14,10,26,4,gold,ink,3)
  });break;
 case 19:
  R(-10,6,20,47,5,coat(wood,27,48));R(-34,43,68,12,5,gold);
  P('M-46 26V-9Q-46 -44 -13 -44H15Q47 -44 47 -10V26Z',coat(red,-7,78));
  R(-38,-23,76,42,16,night);
  pose(0,-8+5*bob,beat*.08,()=>{
   both(()=>{E(19,-20,11,14,wood);E(18,-19,6,8,pink,null)});
   E(0,-2,27,21,coat('#ee8e37',-2,45));E(0,6,19,11,cream,null);
   both(()=>eye(12,-7,4));E(0,1,5,3.5,ink,null)
  });
  R(-51,12,102,16,6,coat(gold,20,19));envelope(0,14,.09*bob,.96);
  pose(43,-2,.11*bob,()=>{stroke('M0 0V-45',ink,6);P('M0 -46H25L17 -36L25 -26H0Z',coat(mint,-36,20));pearl(0,0,6)});break;


 // Ritim Bahçesi
 case 20:
  pose(0,2*quick,0,()=>{
   E(0,37,48,15,coat(gold,37,33));
   R(-48,-12,96,51,8,coat(red,11,54));R(-51,32,102,11,4,coat(gold,38,13));
   both(()=>{stroke('M19 -5L30 30L44 -5',ink,7);stroke('M19 -5L30 30L44 -5',cream,3);pearl(30,29,4)});
   R(-50,-14,100,13,5,coat(gold,-8,14));E(0,-14,50,13,coat(cream,-14,29));
   E(0,17,23,19,coat(mint,18,39));smile(0,16,.72)
  });
  both(j=>pose(58,-45,.78+.4*quick*j,()=>{stroke('M0 -6V45',ink,10);stroke('M0 -6V45',gold,5);pearl(0,45,12,mint)}));break;
 case 21:
  both(j=>pose(13,43,.33+.19*sin(6*a+j),()=>{
   R(-7,-52,14,62,7,coat(gold,-19,65));pearl(0,5,8,j>0?red:mint);
   E(0,-65,25,32,coat(j>0?red:mint,-65,65));
   P('M-23 -79Q0 -66 23 -79L24 -61Q0 -46 -24 -61Z',coat(gold,-66,27));
   for(let k=-1;k<=1;k++)pearl(14*k,-63-k*k*5,4,cream);
   stroke('M-14 -85Q-7 -92 3 -91',cream,3)
  }));
  star(0,-44,11,gold,.2*beat);break;
 case 22:
  pose(-8,7*bob,.06*bob,()=>{
   P('M-32 -6L-61 -22L-52 0L-64 7Q-46 16 -26 13Z',coat(mint,0,40));
   P('M9 6L70 9V28L2 32Z',coat(gold,20,32));
   E(-5,5,40,31,coat(mint,6,62));
   pose(-11,3,.34*quick,()=>P('M11 -3Q-1 -22 -32 -9Q-17 18 10 12Z',coat(sky,0,34)));
   E(17,-13,24,23,coat(leaf,-12,50));eye(23,-17);
   P('M35 -16L55 -6L36 -2Z',coat(gold,-6,20));
   for(let k=0;k<3;k++)E(9+17*k,19,4.5,5,night,ink,2);
   R(58,6,14,24,4,coat(red,17,25))
  });
  note(-43,-35-4*bob,.15,.87,pink);note(-15,-38+3*beat,.2,.72,gold);break;
 case 23:
  both(()=>{E(22,-36,13,13,coat(wood,-37,27));E(22,-36,7,7,pink,null)});
  E(0,19,33,32,coat(blue,16,72));
  E(0,-14,32,29,coat('#f19943',-13,56));
  both(()=>eye(13,-19));
  E(0,-5,14,10,cream,null);E(0,-8,6,4,ink,null);
  both(()=>E(20,44,15,10,coat(wood,43,19)));
  star(0,16,10);
  both(()=>pose(23+14*beat,20,.18*beat,()=>{
   E(10,0,13,13,coat('#e58232',0,26));E(3,0,12,19,coat(gold,0,37));
   E(-5,0,6,31,coat(gold,0,64));stroke('M-6 -16V3',cream,2.5)
  }));break;
 case 24:
  P('M-61 42V-2Q-61 -47 0 -47Q61 -47 61 -2V42H48V-1Q48 -33 0 -33Q-48 -33 -48 -1V42Z',coat(mint,0,90));
  star(0,-41,14);
  both(j=>{
   R(39,37,32,14,5,coat(gold,43,16));
   pose(24,-29,.35*sin(5*a+j),()=>{
    R(-3,-9,6,28,3,gold);
    pearl(0,51,7,j>0?red:mint);
    P('M-20 46Q-13 38 -13 24Q-11 13 0 13Q11 13 13 24Q13 38 20 46Z',coat(gold,27,42));
    R(-21,40,42,8,3,j>0?red:mint,ink,3);stroke('M-7 32L-6 24',cream,3.3)
   })
  });break;
 case 25:
  pose(0,0,.055*beat,()=>{
   stroke('M-35 24C-66 14 -53 -22 -17 -12',ink,19);stroke('M-35 24C-66 14 -53 -22 -17 -12',gold,11);
   P('M-40 -16Q-20 -11 4 -41L47 5Q12 -2 -22 8Z',coat(gold,-11,58));
   pose(27,-19,-.65,()=>{
    E(0,0,30,43,coat(gold,-4,90));E(0,0,22,34,coat(red,0,75));E(-5,1,10,17,ink,null);
    stroke('M6 -22Q13 -14 13 -4',cream,3.5)
   })
  });
  note(-49,-36+3*bob,-.2,.89,sky);note(61,-33+3*beat,.18,.74,mint);
  R(-43,24,86,28,5,coat(wood,36,30));R(-49,20,98,12,5,coat(gold,24,16));
  E(0,18,37,7,night);E(15*sin(5*a),17,10,4,pink,null);
  both(()=>pearl(31,41,5));R(-14,36,28,10,4,gold,ink,2);break;
 case 26:{
  const dx=38+9*beat;
  R(-dx,-30,2*dx,61,4,coat(violet,0,65));
  for(let j=-3;j<=3;j++){
   const px=dx*j/4;c.beginPath();c.moveTo(px,-26);c.lineTo(px,27);
   paint(null,ink,7);paint(null,gold,3)
  }
  both(j=>pose(dx,0,.075*beat,()=>{
   R(-8,-42,31,84,9,coat(j>0?mint:red,0,90));
   R(-3,-35,21,70,4,cream);
   if(j>0){
    for(let k=-2;k<=2;k++)R(-2,-3+k*12,13,6,1,night,ink,1.5)
   }else{
    for(let k=-2;k<=2;k++)pearl(k%2===0?5:11,k*12,5,red)
   }
  }));
  note(-16,-40+.8*beat,-.15,.72,red);note(14,-40+2*beat,.18,.8,sky);break}
 case 27:
  both(j=>R(-62,j*13-4,124,8,4,wood));
  for(let j=0;j<6;j++){
   const h=86-7*j;
   pose(j*21-52,3+3*sin(6*a+j),.035*sin(6*a+j),()=>{
    R(-10,-h/2,20,h,6,coat([red,gold,leaf,mint,blue,violet][j],0,h));
    both(k=>pearl(0,k*14,3,cream))
   })
  }
  pose(60,-32,-1.47+.18*beat,()=>{stroke('M0 0V-52',ink,9);stroke('M0 0V-52',gold,4);pearl(0,-52,11,red)});
  wheel(-44,43,10);wheel(42,35,10);break;
 case 28:
  key(50,36,.77,PI/2);
  R(-49,16,98,35,8,coat(mint,34,38));R(-54,11,108,14,5,coat(gold,17,15));
  star(0,36,13,pink);both(()=>pearl(32,36,5));
  pose(0,12,.1*bob,()=>{
   stroke('M-4 -6L-10 1M0 -5L11 -12L20 -6',ink,9);stroke('M-4 -6L-10 1M0 -5L11 -12L20 -6',cream,4);
   both(()=>stroke('M6 -34Q21 -21 35 -44',ink,7));both(()=>stroke('M6 -34Q21 -21 35 -44',cream,3));
   P('M-10 -35H10L9 -25Q33 -16 30 -9Q21 -2 12 -10Q3 -2 -5 -9Q-19 -3 -27 -12Q-27 -18 -9 -25Z',coat(pink,-19,38));
   E(0,-47,16,15,coat(cream,-47,31));
   both(()=>eye(6,-47,2.8));
   P('M-16 -49Q-13 -69 8 -61Q20 -56 16 -44Q5 -57 -16 -49Z',coat(wood,-55,19));
   star(-12,-57,8)
  });note(48,-27+4*bob,.18,.82);note(-50,-13-4*bob,-.28,.88,violet);break;
 case 29:
  both(()=>E(16,44,17,8,coat(gold,43,16)));
  E(0,11,36,37,coat(night,5,83));
  E(0,15,25,29,coat(cream,15,59));
  E(0,-14,32,27,coat(night,-13,59));both(()=>E(10,-12,15,17,cream,null));
  both(()=>eye(12,-15));P('M-8 -6Q0 -12 8 -6L0 2Z',gold,ink,3);
  both(()=>P('M0 12Q-20 -3 -15 20Q-12 27 0 12Z',red,ink,3));pearl(0,12,5);
  pose(-28,9,.33*beat,()=>P('M4 2Q-20 -16 -36 -4Q-22 19 0 14Z',coat(night,2,32)));
  pose(28,10,-.47+.34*beat,()=>{
   stroke('M13 8L44 -21',ink,8);stroke('M13 8L44 -21',cream,3);
   P('M-2 -2Q22 -8 30 2Q18 21 -5 16Z',coat(night,4,28))
  });
  R(-15,-55,30,20,5,coat(night,-44,25));R(-24,-41,48,9,4,gold);note(-51,-27+5*beat,.18,.88,pink);break;

 // Gökyüzü İskelesi
 case 30:
  pose(0,4*bob,.055*beat,()=>{
   P('M-29 -4Q-43 0 -61 -18Q-65 13 -41 22Z',coat(gold,0,45));
   E(-7,16,43,26,coat(gold,13,57));E(16,-8,29,26,coat(gold,-8,55));
   P('M39 -7Q50 -3 62 -8Q62 9 38 6Z',coat(red,0,20));
   eye(25,-8);E(11,2,6,4,pink,null);
   pose(-8,14,.3*quick,()=>P('M10 -3Q-6 -19 -33 -10Q-30 16 -5 11Q7 11 10 -3Z',coat(cream,2,25)));
   P('M-11 -22Q-9 -39 14 -39Q38 -38 40 -22Z',coat(mint,-31,23));
   R(-14,-25,63,9,4,red,ink,3);
   pose(13,-42,.09*beat,()=>{
    stroke('M0 -4V6',ink,5);
    pose(0,0,0,()=>both(()=>E(17,0,19,5,coat(sky,0,13),ink,3)),.24+.76*abs(cos(10*a)),1);
    pearl(0,0,7)
   })
  });
  both(()=>pearl(46,39+beat*2,6,sky));break;
 case 31:
  stroke('M-68 -28L68 -47',ink,8);stroke('M-68 -28L68 -47',gold,3);
  pose(13*bob,-38-1.8*bob,.09*beat,()=>{
   R(-6,-2,12,31,5,gold);wheel(-13,1,11,blue);wheel(13,-3,11,blue);
   R(-42,17,84,68,17,coat(red,50,75));R(-46,13,92,13,6,coat(gold,19,14));
   both(()=>pane(4,31,30,24));
   both(()=>R(21,64,13,7,3,cream,ink,2));
   star(0,71,12)
  });
  cloud(-43,47,.52,sky);break;
 case 32:
  pose(1,1+4*bob,.05*beat,()=>{
   P('M-33 -24L-65 -43H-71L-60 -11L-71 12H-62L-32 1Z',coat(red,-14,62));
   stroke('M-27 5L-13 35M28 5L18 33',ink,5);
   E(6,-11,58,32,coat(mint,-11,66));
   P('M-51 -13Q-12 -45 47 -28Q63 -19 64 -10Q16 -33 -51 -13Z',coat(cream,-23,30),ink,2);
   P('M-51 -11Q-14 -2 63 -8Q54 7 39 14Q-8 7 -51 -11Z',coat(gold,-2,33),ink,2);
   envelope(3,-11,0,.99);pearl(64,-10,7,red);
   R(-24,26,51,20,8,coat(wood,34,24));both(()=>pane(3,28,16,13));
   E(-27,34,5,5+9*abs(quick),cream)
  });break;
 case 33:
  both(()=>P('M20 36Q22 0 64 1Q61 34 20 36Z',coat(leaf,20,43)));
  pose(0,-2+5*beat,.1*bob,()=>{
   both(()=>wing(17,4,.08+.39*quick,.63));
   E(0,1,29,26,coat(gold,0,53));both(()=>{eye(12,-3,4);E(18,5,4,3,pink,null)});
   P('M-8 4L0 0L8 4L0 11Z',red,ink,2.5);
   pose(0,-21-5*bob,.09*beat,()=>P('M-25 4Q-22 -24 0 -24Q23 -24 25 5L14 -3L4 4L-6 -4L-15 3Z',coat(cream,-10,31)))
  });
  P('M-36 18L-25 9L-12 20L0 10L11 20L22 9L35 17Q36 45 0 44Q-35 45 -36 18Z',coat(cream,25,40));
  R(-48,28,96,17,8,coat(wood,36,20));R(-41,39,82,12,5,coat(gold,43,15));
  for(let j=-2;j<=2;j++)pose(j*17,36,-.34,()=>R(-3,-7,6,14,3,'#f3b05e',ink,2));break;
 case 34:
  pose(-1,4*bob,.12*bob,()=>{
   stroke('M-23 4L-14 39L12 5',ink,5);wheel(-14,36,13);
   P('M-58 8L-69 -25Q-49 -32 -34 2Z',coat(mint,-8,38));
   E(-1,8,61,16,coat(red,6,35));R(-71,-1,32,10,5,gold);
   E(6,-8,14,13,coat(sky,-9,27));star(-21,6,10);
   for(const px of [-25,29]){
    pose(px,0,.01,()=>{stroke('M0 -31V19',ink,7);stroke('M0 -31V19',gold,3)})
   }
   R(-44,-37,94,13,6,coat(mint,-30,16));R(-37,15,85,12,5,coat(mint,20,13));
   pearl(56,7,10,gold);E(63,7,5,8+23*abs(cos(12*a)),cream)
  });break;
 case 35:
  cloud(-27,38,.85,sky);cloud(33,39,.78);
  pose(0,4*bob,0,()=>{
   P('M-64 18V-13Q-64 -26 -50 -26H27Q52 -25 67 13Q70 26 44 26H-55Z',coat(violet,1,59));
   R(-41,-35,44,11,4,gold);
   for(let j=0;j<3;j++)pane(-55+24*j,-18,17,21);
   P('M22 -18Q45 -20 52 2H22Z',coat(sky,-8,24));
   stroke('M-61 12H50',gold,5);star(0,15,13);pearl(56,15,6,cream);
   wheel(-42,26,11,red);wheel(33,26,11,red)
  });star(49,-29+4*beat,12,gold,.2*bob);star(19,-44+4*bob,7);break;
 case 36:
  pose(-6,-5+4*bob,.09*bob,()=>{
   P('M23 -42C-28 -40 -20 25 36 9C16 60 -58 32 -50 -10Q-42 -59 23 -42Z',coat(gold,-4,91));
   stroke('M-42 -12Q-38 -27 -26 -32',cream,4);
   stroke('M-32 -8Q-27 -1 -21 -8',ink,3.4);E(-33,3,6,4,pink,null);
   stroke('M-24 7Q-19 13 -12 9',ink,2.6)
  });
  pose(29,-17,.23*beat,()=>{
   stroke('M0 -24V-1',ink,3);
   star(0,1,15,gold)
  });
  cloud(-4,39,.94);cloud(39,38,.52,sky);
  star(59,-31+5*bob,9,cream);break;
 case 37:
  pose(0,3*bob,0,()=>{
   both(()=>wing(30,-8,-.19+.22*beat,.97));
   for(let j=-2;j<=2;j++){
    const px=j*9;
    c.beginPath();c.moveTo(px,-27-abs(j)*3);c.quadraticCurveTo(px+2*sin(a*13+j*2),0,px*.76,24);
    paint(null,ink,5);paint(null,j===0?cream:gold,2.3)
   }
   stroke('M-26 -36Q0 -24 26 -36',ink,10);stroke('M-26 -36Q0 -24 26 -36',gold,5);
   both(()=>{
    P('M8 35Q45 18 35 -13Q29 -31 38 -39Q24 -48 21 -33C18 -11 45 13 0 21L-2 36Z',coat(gold,-5,81));
    pearl(31,-37,9,pink)
   });
   R(-27,33,54,13,5,coat(mint,40,17));star(0,26,15,mint)
  });break;
 case 38:{
  const orbit=1.9*a-.4;
  R(-8,-4,16,49,6,gold);R(-38,35,76,16,7,coat(violet,44,20));
  both(()=>pearl(25,43,4));
  pose(0,-9,-.31,()=>{
   E(0,0,63,24,null,ink,7);E(0,0,63,24,null,gold,3);
   const planet=(k,shade,r)=>pearl(61*cos(orbit+k),23*sin(orbit+k),r,shade);
   if(sin(orbit)<0)planet(0,sky,12);else planet(PI,red,9);
   E(0,0,33,33,coat(mint,0,67));
   P('M-28 -15L-20 -26L-8 -23L-13 -10L-3 -2L-10 8L-9 18L-19 13L-21 2L-30 -5Z M12 -23L26 -12L29 3L21 4L11 21L4 17L8 9L1 -2Z',leaf,ink,2);
   stroke('M-60 6Q-44 29 22 22Q50 20 60 7',ink,7);
   stroke('M-60 6Q-44 29 22 22Q50 20 60 7',gold,3);
   if(sin(orbit)>=0)planet(0,sky,12);else planet(PI,red,9)
  });star(-45,-38+2*bob,10);break}
 case 39:
  pose(0,2*bob,0,()=>{
   for(const [r,f] of [[59,red],[51,gold],[43,mint]]){
    c.beginPath();c.arc(0,14,r,PI,2*PI);paint(null,ink,12);paint(null,f,8)
   }
   both(()=>{
    R(26,-1,27,40,4,coat(cream,17,45));
    P('M20 0L39 -25L58 0Z',coat(violet,-9,30));pane(34,8,12,17)
   });
   R(-26,-12,52,55,4,coat(mint,13,59));P('M-30 -12L0 -45L30 -12Z',coat(red,-29,34));
   R(-12,11,24,34,11,coat(wood,28,37));pearl(4,27,3);
   star(0,-42,13,gold,.2*beat);star(0,0,8);
   both(()=>cloud(39,42+2*bob,.66));R(-29,39,58,10,4,coat(gold,44,13))
  });break;

 }
 c.restore();return true
}
earlyPrize.names=names;
window.earlyPrize=earlyPrize;
})();
// Boyalı 10–39 (kazanılan 15 oyuncak).
(()=>{
 const {sin,PI,abs,max}=Math,E=BOYALI.ekle;
 E(10,['oy10','oy_duman','oy_anahtar'],({g,w,uc,kur})=>{ // posta arabası
  uc('oy_duman',-58,44,15,0,-16,-14);uc('oy_duman',-58,44,15,.5,-16,-14);
  kur(-34,-30,34);
  g('oy10',92,{x:3*w(1.5),y:54-2*abs(w(6)),r:.015*w(6)})
 });
 E(12,['oy12k','oy12f'],({p,w,es,poz})=>{ // sürpriz kurbağa
  p('oy12k',0,54,116,{ay:1});
  p('oy12f',-6,30-9*max(0,w(3.2)),76,{ay:1,r:.06*w(2.1),...es(3.2,.07)});
  p('oy12k',0,54,116,{ay:1,kirp:[[0,.57],[.7,.68],[1,.53],[1,1],[0,1]]})
 });
 E(14,['oy14','oy_yildiz'],({g,es,parla})=>{ // hazine sandığı
  g('oy14',116,es(2.6,.025));parla(-52,-34,19);parla(56,-6,15,2);parla(-58,18,12,4)
 });
 E(16,['oy16','oy_kanat'],({p,w,poz})=>{ // kanatlı paket
  poz(0,5*w(2.4),.05*w(1.7),()=>{
   for(const s of [-1,1])poz(s*24,4,s*(-.12+.3*w(5)),()=>p('oy_kanat',0,0,46,{ax:.04,ay:.75}),s,1);
   p('oy16',0,-2,98)
  })
 });
 E(19,['oy19','oy_yildiz'],({g,w,parla})=>{g('oy19',118,{r:.04*w(2.4)});parla(56,-28,16);parla(-54,-34,13,2)}); // postacı sincap
 E(20,['oy20','oy_tokmak'],({g,w,p,es})=>{ // davulcuk
  g('oy20',90,{y:54,...es(6,.02)});
  for(const s of [-1,1])p('oy_tokmak',s*56,-2,66,{ay:.95,r:-s*(.62+.26*w(6,s*1.57))})
 });
 E(22,['oy22','oy_nota'],({p,w,uc})=>{ // kuşlu düdük
  for(let k=0;k<3;k++)uc('oy_nota',44,-18,25,k/3,20,-36,{don:1});
  p('oy22',-6,8+3*w(3),92,{r:.06*w(3)})
 });
 E(25,['oy25','oy_nota'],({g,uc,es})=>{ // güneş gramofonu
  g('oy25',116,es(4,.022));for(let k=0;k<3;k++)uc('oy_nota',[-54,56,48][k],[4,-6,20][k],24,k/3,k?12:-10,-40,{don:1})
 });
 E(27,['oy27','oy_tokmak','oy_nota'],({p,w,uc,a})=>{ // gökkuşağı ksilofonu
  p('oy27',0,14,84);const u=sin(a*1.5),v=abs(sin(a*6));
  p('oy_tokmak',34*u+34,-6-12*v,58,{ay:.1,r:PI+.75+.3*v,sy:-1});
  uc('oy_nota',-46,-26,22,0,-8,-26,{don:1});uc('oy_nota',-14,-30,20,.5,8,-24,{don:1})
 });
 E(29,['oy29','oy_nota','oy_anahtar'],({g,w,uc,kur})=>{ // şef penguen
  uc('oy_nota',-54,8,24,0,-6,-44,{don:1});uc('oy_nota',56,12,22,.5,8,-46,{don:1});
  kur(20,18,42,1.35);
  g('oy29',116,{r:.07*w(3),x:3*w(3)})
 });
 E(30,['oy30','oy_pervane','oy_anahtar'],({p,w,poz,a,kur})=>{ // pervaneli ördek
  poz(0,4+5*w(2.2),.05*w(1.6),()=>{kur(-36,24,36,-1.1);p('oy30',0,4,98);poz(-3,-47,0,()=>p('oy_pervane',0,0,44,{r:a*4}),1,.34)})
 });
 E(33,['oy33c','oy33k'],({p,w,es})=>{ // yumurtadan çıkan civciv
  p('oy33k',0,56,118,{ay:1});p('oy33c',1,27-7*max(0,w(3)),84,{ay:1,r:.07*w(1.9),...es(3,.04)});
  p('oy33k',0,56,118,{ay:1,kirp:[[0,.4],[.13,.4],[.2,.47],[.35,.52],[.5,.53],[.66,.51],[.8,.45],[.87,.38],[1,.38],[1,1],[0,1]]})
 });
 E(34,['oy34','oy_bulut'],({p,w,poz,a,c})=>{ // ikiz kanatlı uçak
  p('oy_bulut',-40-6*w(1),40,28);
  poz(-2,5*w(2.2),-.06+.06*w(1.5),()=>{p('oy34',-2,0,88);
   // dönen pervanenin ince parıltısı
   poz(62.6,-.5,.33,()=>{c.beginPath();c.arc(0,0,26,0,PI*2);c.fillStyle='rgba(255,240,196,.26)';c.fill();c.lineWidth=2;c.strokeStyle='rgba(255,246,214,.55)';c.stroke();
    for(const k of [0,PI]){c.beginPath();c.moveTo(0,0);c.arc(0,0,25,a*4+k,a*4+k+.7);c.closePath();c.fillStyle='rgba(255,250,226,.4)';c.fill()}},.4,1)})
 });
 E(36,['oy36b','oy_yildiz'],({g,w,parla})=>{g('oy36b',118,{r:.045*w(1.5)});parla(40,-34,21);parla(58,-4,14,2);parla(26,-2,11,4)}); // uykucu ay
 E(39,['oy39','oy_yildiz'],({g,es,parla})=>{g('oy39',120,es(2,.015));parla(-60,-34,17);parla(60,-34,17,2);parla(0,-60,14,1)}); // gökkuşağı sarayı
})();
