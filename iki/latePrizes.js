// The keepsakes from the harbour, observatory and rocket festival.
// Each toy swings, flies or winds up inside the same 150 × 120 showcase.
(()=>{
'use strict';
const ink='#432218',gold='#ffb316',coral='#f74734',rose='#ff6693',mint='#15c7be',
blue='#1898db',navy='#27559f',purple='#9954dd',ivory='#fff6c8',peach='#ff9350',oak='#c46628',leaf='#64c03a';
const {sin,cos,abs,PI}=Math,tau=2*PI;
const paths=new Map();
window.latePrize=function(c,i,x,y,s,t,on=true){
 if(BOYALI.ciz(c,i,x,y,s,t,on))return;
 const a=on?t:0,w=sin(4*a),w2=sin(a*6);
 c.save();c.translate(x,y);const fit=(i===76||i===99)?.948*s:s;c.scale(fit,fit);c.lineJoin=c.lineCap='round';
 function at(x,y,r,fn,k=1,f=1){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(k*f,k);fn();c.restore()}
 function enamel(f,y,h){
  let g=c.createLinearGradient(0,y-h,0,y+h);
  g.addColorStop(0,'#fff8df');g.addColorStop(.29,f);g.addColorStop(.75,f);g.addColorStop(1,'#a34a30');return g
 }
 function paint(p,f,b=ink,l=3.8){
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke(p)}
 }
 function P(d,...args){
  let p=paths.get(d);
  if(!p){p=new Path2D(d);paths.set(d,p)}
  paint(p,...args)
 }
 function line(d,b=ink,l=3){P(d,null,b,l)}
 function E(x,y,r,h,f,b,l){
  const p=new Path2D();p.ellipse(x,y,r,h,0,0,tau);paint(p,f,b,l)
 }
 function B(x,y,r,f=gold,b,l){E(x,y,r,r,enamel(f,y,r),b,l)}
 function R(x,y,w,h,f,r=5,b=ink,l=3.5){
  let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,enamel(f,y+h*.5,h*.65),b,l)
 }
 function eye(x,y){E(x,y,5.2,7.3,ink,null);E(x+1.3,y-3,2,2.3,'white',null)}
 function grin(x=0,y=0,k=1){
  at(x,y,0,()=>{
   for(let d of [-1,1]){eye(13*d,-3);E(20*d,6,5,3.5,rose,null)}
   line('M-6 4Q0 12 6 4')
  },k)
 }
 function star(x,y,k,r=.14*w,f=gold){
  at(x,y,r,()=>P('M0 -30L9 -10L30 -8L15 7L18 28L0 18L-19 28L-16 7L-30 -8L-9 -10Z',enamel(f,0,30),ink,3.2/k**.34),k)
 }
 function glint(x,y,k=.65){
  at(x,y,.1*w,()=>P('M0 -17Q2 -3 14 0Q2 3 0 17Q-2 3 -14 0Q-2 -3 0 -17Z',ivory,'#bf6a22',2.4),k*(1+.18*w2))
 }
 function wheel(x,y,k,r,f=gold){
  at(x,y,r,()=>{
   B(0,0,22,f);
   for(let j=0;j<6;j++){c.rotate(PI/3);line('M0 -6V-17',ink,3.4)}
   B(0,0,7,ivory)
  },k)
 }
 function cloud(x,y,k=1){
  at(x,y,0,()=>P('M-43 14C-67 12 -64 -17 -41 -16C-40 -38 -13 -35 -10 -23C5 -49 36 -31 32 -12C57 -26 69 12 39 14Z',enamel('#b2eeff',-10,30)),k)
 }
 function wing(x,y,k,r,d){
  at(x,y,r,()=>P('M0 0Q20 -3 45 -24Q54 -10 39 -4Q53 -4 47 6Q44 12 32 11Q37 23 21 19Q6 15 0 0Z',enamel(ivory,0,24)),k,d)
 }
 function hull(x,y,k,f){
  at(x,y,0,()=>{
   P('M-62 -10Q-56 9 -37 19H34Q53 14 62 -10Z',enamel(f,3,18));
   R(-66,-15,132,11,gold,5);
   for(let j=-1;j<=1;j++)B(j*26,6,6,ivory,ink,2.8)
  },k)
 }
 function waves(){
  for(let j=-1;j<=1;j++)at(j*39+5*w,46,0,()=>line('M-20 0Q-8 8 0 -2Q9 8 20 0',blue,5))
 }
 function plume(x,y,k){
  at(x,y,0,()=>{
   c.scale(1,.93+.13*sin(18*a));
   P('M-14 0Q-22 15 0 41Q22 15 14 0Z',enamel(peach,21,25));
   P('M-8 1L0 26L8 1Z',ivory,null)
  },k)
 }
 function booster(x,y,k,f,r=0){
  at(x,y,r,()=>{
   plume(0,25,.8);
   P('M-12 -6Q-42 4 -35 31L0 18L35 31Q42 4 12 -6Z',enamel(f,12,18));
   P('M0 -54Q-31 -27 -18 23H18Q31 -27 0 -54Z',enamel(ivory,-15,43));
   P('M0 -54Q-12 -45 -17 -30H17Q10 -47 0 -54Z',f);
   R(-20,17,40,10,f);B(0,-9,15,gold);B(0,-9,10,blue,ink,2.7)
  },k)
 }
 switch(i){
 case 70: // A double drawbridge
  waves();hull(0,27,.46,coral);
  for(let d of [-1,1])at(50*d,0,0,()=>{
   R(-13,-36,26,71,coral);R(-17,-44,34,13,gold);R(-5,-23,10,19,ivory);
   at(-8,8,.57+.41*w,()=>{
    R(-43,-7,45,15,mint,3);line('M-35 0H-11',ivory,2.8)
   });
   B(-8,8,7)
  },1,d);break;
 case 71: // A squirrel with its prize
  at(4,2*w,.04*w,()=>{
   at(-19,15,.17*w2,()=>P('M9 22C-55 48 -65 -30 -41 -51C-19 -69 8 -44 -12 -26Q-28 -16 -34 -33Q-41 -7 8 -9Z',enamel(peach,-10,47)));
   E(-4,12,29,33,enamel(oak,12,40));E(7,19,18,22,ivory);
   for(let d of [-1,1])at(4+22*d,-32,.18*d,()=>{E(0,-4,10,18,enamel(peach,-5,17));E(0,-6,5,10,rose,null)});
   E(6,-15,34,26,enamel(peach,-15,28));eye(-5,-16);eye(17,-16);E(7,-6,6,4,ink,null);
   at(33,22+3*w,.25,()=>{
    P('M-18 -11Q-20 15 0 23Q20 15 18 -11Z',enamel(gold,5,23));
    line('M0 -12L3 -23',leaf,6);R(-22,-16,44,14,oak);B(-16,4,7,peach)
   })
  });break;
 case 72: // Twin sails
  waves();at(0,3*w,.074*w2,()=>{
   line('M0 26V-51',ink,5);P('M1 -51L35 -44L1 -36Z',gold);
   P('M-7 -43L-55 8H-7Z',enamel(coral,-17,30));
   P('M7 -31Q42 -20 50 8H7Z',enamel(mint,-11,22));
   star(-23,-4,.37);hull(0,25,1,blue)
  });break;
 case 73:
  P('M-21 -23L-37 48H37L20 -23Z',enamel(ivory,13,40));R(-10,20,20,27,coral,8);
  P('M-33 -21L0 -53L33 -21Z',enamel(coral,-37,18));
  at(0,-11,a*2.4,()=>{
   for(let j=0;j<4;j++){
    c.rotate(PI/2);P('M0 0L-20 -27Q-17 -47 4 -46L5 -4Z',enamel(j%2?mint:gold,-24,28))
   }
  });B(0,-11,12,coral);B(0,-11,5);break;
 case 74: // A tiny sailboat drifting through a secret archway
  P('M-58 36V-3A58 50 0 0 1 58 -3V36Z',enamel(navy,-6,63));
  P('M-58 34V-3A58 50 0 0 1 58 -3V34H37V-2A37 30 0 0 0 -37 -2V34Z',enamel(peach,-5,56));
  line('M-56 -9L-38 -5M-40 -38L-25 -25M56 -9L38 -5M40 -38L25 -25',ink,3);
  for(let d of [-1,1])at(48*d,16,0,()=>{
   R(-15,-20,30,10,gold);R(-15,10,30,12,mint);B(0,0,4,ivory,ink,2)
  });
  P('M-13 -54H13L9 -28H-9Z',enamel(coral,-42,18));B(0,-42,6,gold,ink,2);
  glint(-16,-16,.46);glint(23,-8,.32);
  at(6*w,27+2*w2,.09*w,()=>{
   line('M-2 3V-35',ink,4);P('M-2 -35L17 -29L-2 -24Z',coral,ink,2.5);
   P('M-5 -22L-21 0H-5ZM1 -19Q13 -17 16 0H1Z',ivory,ink,2.4);
   hull(0,8,.44,coral)
  });waves();break;
 case 75:
  at(0,-48,.10*w,()=>{
   P('M0 0Q8 34 -21 65M0 0Q34 10 28 59',null,ink,6);
   P('M0 0Q-31 -16 -52 10Q-24 28 0 0Z',enamel(leaf,4,17));
   for(let d of [-1,1])at(d*30,66-d*6,.1*d*w,()=>{
    B(0,0,28,d===1?rose:coral);grin(0,3,.9);E(-9,-15,7,4,ivory,null)
   })
  });break;
 case 76:
  waves();at(0,w*3,.05*w,()=>{
   P('M-31 14Q-51 14 -47 -16Q-21 9 14 -11L32 17Z',gold);
   B(10,-18,25,gold);P('M28 -21Q65 -24 38 -9L28 -10Z',peach);eye(17,-21);R(-8,-44,35,9,blue);R(-3,-55,25,14,blue);
   hull(0,22,.94,mint);
   at(-17,6,.62+.33*w,()=>{line('M0 -28V45',ink,8);line('M0 -28V45',gold,4);R(-8,21,16,30,peach,7)})
  });break;
 case 77:
  waves();at(0,2*w,.045*w2,()=>{
   for(let j=0;j<3;j++)B(25+j*12,-39-3*j+3*sin(5*a+j),5+j,ivory,ink,2);
   R(-37,-26,45,44,coral);R(-44,-32,61,11,gold);R(-28,-14,26,14,ivory);R(19,-31,18,48,mint);R(14,-34,28,10,coral);
   hull(0,23,1,blue);wheel(-4,19,1.1,a*4)
  });break;
 case 78:
  at(0,0,0,()=>{
   const d=cos(a*3);
   P('M-20 -13L-31 45H31L20 -13Z',enamel(ivory,16,34));
   P('M-22 0L22 -9L24 6L-25 16ZM-27 28L26 17L28 32L-30 44Z',coral,ink,2.6);
   R(-37,39,74,13,mint);R(-19,-40,38,29,blue);
   P('M-26 -38L0 -55L26 -38Z',coral);R(-27,-18,54,9,gold);
   c.save();c.globalAlpha*=.7; c.scale(d,1);P('M0 -26L68 -49V-7Z','#fff296',null);c.restore();
   B(9*d,-28,9,gold);glint(61*d,-28,.72)
  });break;
 case 79:
  for(let d of [-1,1])for(let j=0;j<3;j++)at((12+j*8)*d,10,.25*j+.16*sin(6*a+j),()=>{
   P('M-9 0Q-8 54 23 28Q27 12 14 19Q8 24 9 0Z',enamel(rose,15,25));B(18,25,4,ivory,ink,2)
  },1,d);
  B(0,-4,36,rose);grin(0,1,1.22);at(0,-32,.09*w,()=>{
   P('M-28 0Q-52 -27 -14 -23Q11 -29 33 -20Q42 -12 24 0Z',enamel(blue,-14,16));
   R(-26,-5,52,11,gold);star(0,-12,.44)
  });break;
 case 80: // Croissant moon
  at(-8,3*w,.11*w,()=>{
   P('M27 -47C-72 -62 -64 64 27 46C49 39 67 15 38 24Q-7 37 8 -21Q14 -31 27 -47Z',enamel(gold,0,51));
   line('M-7 -39Q-10 -32 -1 -24M-39 -13L-31 -10M-26 33L-19 27',oak,4);
   grin(-18,4,.77);E(-19,-24,7,5,ivory,null)
  });star(40,-12+4*w,.67);glint(54,-46);glint(-61,26);break;
 case 81: // Stardust in a bottle
  at(0,0,.095*w,()=>{
   P('M-20 -34V-16C-64 -2 -52 55 0 52C52 55 64 -2 20 -16V-34Z',enamel(navy,8,51));
   P('M-43 11Q-15 1 0 12T43 8Q46 47 0 48Q-38 47 -43 11Z',enamel(purple,26,20),null);
   R(-17,-54,34,23,oak,4);R(-26,-39,52,13,mint);
   line('M-30 5Q-41 20 -22 33',ivory,4);
   star(0,15+4*w,.7);glint(23,-4);glint(26,26,.55);glint(-15,-7,.56)
  });glint(48,-31);break;
 case 82:
  at(0,5*w,-.3+.05*w,()=>{
   P('M-3 -7Q-31 -28 -70 -18Q-63 12 -8 24Z',enamel(coral,1,27));
   line('M-54 -9L1 8M-38 4L-9 13',gold,5);
   star(22,0,1.26,.15+w*.085);grin(22,3,1.1)
  });glint(-55,36);glint(-17,-32,.4);break;
 case 83:
  at(0,4*w,-.23,()=>{
   E(0,0,67,18,null,ink,16);E(0,0,67,18,null,peach,9);
   B(0,0,43,mint);line('M-31 -22Q-23 -31 -13 -32',ivory,5);grin(0,-5,1.14);
   line('M-67 0C-67 26 67 26 67 0',ink,16);line('M-67 0C-67 26 67 26 67 0',gold,10);
   B(62*cos(3*a),18*sin(3*a),8,rose)
  });glint(-57,-32);glint(55,34);break;
 case 84:
  for(let j=-1;j<=1;j++)at(j*45,abs(j)*17+4*sin(5*a+j*2),.55,()=>{
   P('M-17 0Q-27 -20 0 -54Q28 -21 17 0Z',enamel([peach,coral,mint][j+1],-22,31));
   line('M0 -34L-2 -14M8 -24V-10',ivory,3.5);B(0,4,22,[purple,gold,blue][j+1]);
   if(j===0)grin(0,5,.75);
   else {B(-7,1,7,navy,ink,2);B(6,9,4,navy,ink,2)}
  },j===0?1.04:.75);glint(-43,-36);glint(19,42);break;
 case 85:
  at(0,0,a*.75,()=>{
   for(let j=0;j<10;j++){
    c.rotate(PI/5);P('M-10 -32L0 -53L10 -32Z',enamel(peach,-42,15),ink,3)
   }
  });
  B(0,0,36,gold);grin(0,0,1.31);
  for(let d of [-1,1])at(45*d,-3+3*w,0,()=>{
   line('M0 -5H17Q27 -5 22 -15M6 7H14Q24 7 19 16',blue,4)
  },1,d);break;
 case 86:
  at(0,4*w,.09*w,()=>{
   for(let d of [-1,1]){
    at(18*d,-17,.26*d*w,()=>{line('M0 0V-27',ink,5);B(0,-28,8,gold)});
    at(35*d,5,0,()=>E(0,0,25,13,enamel(mint,0,15)));
    at(15*d,31,0,()=>E(0,0,12,14,enamel(mint,0,16)))
   }
   E(0,0,44,37,enamel(purple,0,40));E(0,0,36,25,enamel('#c6fdff',0,30));grin(0,0,1.18);star(0,30,.4)
  });break;
 case 87: // Racing rover
  R(-56,3,109,30,mint,13);R(-65,17,129,11,gold,5);
  at(-30,0,.1*w,()=>{line('M0 8V-37',ink,5);P('M-20 -45Q-2 -13 20 -45Z',enamel(coral,-37,14));B(0,-46,7)});
  at(18,-12+2*w,0,()=>{B(0,0,32,ivory);E(0,-3,24,18,enamel(blue,-5,23));grin(0,-4,.85)});
  for(let j=-1;j<=1;j++)wheel(42*j,31,.83,a*4,j===0?coral:gold);break;
 case 88:
  at(0,w*5,-.12,()=>{
   for(let d of [-1,1])wing(23*d,4,.92,d*.22*w2,d);
   B(0,0,38,rose);line('M-27 -15Q-20 -30 -5 -29',ivory,5);
   grin(0,0,1.13);star(0,32,.5)
  });glint(53,32,.56);glint(-46,-38,.7);break;
 case 89:
  at(0,0,a*.71,()=>{
   for(let j=0;j<6;j++){c.rotate(PI/3);
    line('M-10 -10Q-40 -56 30 -39',ink,14);line('M-10 -10Q-40 -56 30 -39',j%2?mint:purple,8);
    B(30,-39,8,j%2?rose:gold)
   }
  });star(0,0,1.02,.03*w);grin(0,0,.61);break;
 case 90: // Count-down robot
  for(let d of [-1,1]){
   at(30*d,24,d*(.34*w-.47),()=>{R(-8,-4,16,29,blue);B(0,21,12,coral)});
   R(14*d-11,34,22,18,mint);B(40*d,-12,10,gold)
  }
  R(-28,4,56,39,coral,12);R(-20,22,40,13,ivory,5);
  for(let j=-1;j<=1;j++)B(j*11,29,4.2,sin(a*6-j*1.2)>0?mint:gold,ink,1.6);
  at(0,-12+3*w,.04*w,()=>{
   line('M0 -18V-34',ink,5);B(0,-34,8,coral);R(-39,-25,78,51,mint,16);
   R(-31,-17,62,34,ivory,12);grin(0,0,1.18)
  });break;
 case 91:
  cloud(-18,37,.85);cloud(24,32,.8);
  at(0,-8+4*w,-.08,()=>{
   P('M-64 -1L-44 23L-30 10L-42 -15Z',coral);
   E(0,-7,53,31,enamel(gold,-7,37));E(0,-7,52,16,enamel(rose,-7,22));
   R(-19,16,38,24,mint,8);B(0,27,8,blue);grin(11,-7,1.11);
   E(-54,-4,6,10+16*abs(sin(11*a)),ivory);B(-52,-4,6,gold)
  });break;
 case 92:
  for(let d of [-1,1])at(32*d,3+5*sin(6*a+d),.29*d,()=>{
   P('M-12 6Q-19 30 -31 37L0 24L31 37Q18 28 12 6Z',enamel(peach,19,23));
   R(-16,-30,32,59,d===1?mint:coral);
   P('M-23 -24L0 -53L23 -24Z',enamel(d===1?rose:gold,-37,20));
   star(0,1,.43);plume(0,24,.69)
  },.91);
  glint(0,-32);glint(0,5,.55);break;
 case 93: // The enamel envelope rides a miniature mail rocket
  at(2,3*w,-.27+.06*w,()=>{
   at(-49,0,PI/2,()=>plume(0,0,.58+.06*w2));
   R(-51,-14,15,28,gold,4);
   for(let d of [-1,1])at(-24,d*20,0,()=>{c.scale(1,d);
    P('M0 0L-14 -16L-27 -20L-19 0Z',enamel(coral,-10,17))
   });
   R(-43,-25,79,50,mint,10);
   P('M29 -24Q51 -20 66 0Q51 20 29 24Z',enamel(coral,0,25));
   line('M39 -15L50 -10',ivory,3);
   R(-36,-19,56,38,ivory,4,ink,3);
   P('M-34 -18L-8 4L18 -18Z',enamel(gold,-8,16),ink,2.6);
   line('M-34 17L-18 -3M18 17L2 -3',ink,2.5);star(-8,2,.42,0,coral)
  });glint(16,-43);glint(-8,39,.49);break;
 case 94:
  at(0,0,a*2.5,()=>{
   for(let j=0;j<6;j++){
    c.rotate(PI/3);P('M-11 -25Q-6 -63 13 -49Q24 -33 10 -22Z',enamel(j%2?blue:mint,-35,23))
   }
  });B(0,0,35,coral);star(0,0,.98);grin(0,2,.8);break;
 case 95: { // A star car follows the curve of a rainbow viaduct
  for(const d of [-1,1])at(d*45,23,0,()=>{
   R(-11,-12,22,30,blue);R(-17,13,34,12,gold,4);
   R(-5,-5,10,13,ivory,5,ink,2.5)
  });
  const road='M-59 14 Q0 -37 59 14';
  line(road,ink,32);line(road,rose,25);line(road,gold,16);line(road,mint,7);
  const u=.5+.31*sin(a*2.1);
  at(118*u-59,14-102*u*(1-u),Math.atan((204*u-102)/118),()=>{
   R(-20,-11,40,10,coral,5,ink,3);
   for(let d of [-1,1])wheel(12*d,-5,.26,8*u,gold);
   star(0,-27,.66,0,gold);grin(0,-26,.44)
  });
  glint(0,31,.66);glint(-14,39,.35);break
 }
 case 96:
  at(0,0,-.29+.1*w,()=>{
   for(let d of [-1,1])at(d*46,0,0,()=>{
    R(-24,-20,48,40,blue);line('M-8 -18V18M8 -18V18M-21 0H21',ivory,2.4)
   });
   at(0,-19,.28*w,()=>{
    line('M0 7V-14',ink,6);P('M-20 -24Q0 4 20 -24Z',enamel(mint,-18,12));B(0,-26,6,gold)
   });
   R(-22,-20,44,45,ivory,8);B(0,1,15,blue);B(0,1,9,mint);
   plume(0,24,.61)
  });glint(-38,-39);break;
 case 97:
  at(0,5*w,.06*w,()=>{
   at(-30,-1,.15*w2,()=>P('M0 0Q-29 -9 -35 -39Q-4 -40 0 -21Q14 -44 30 -29Q6 -27 9 13Z',enamel(mint,-21,21)));
   E(9,7,51,33,enamel(blue,6,35));
   P('M-26 13Q24 29 57 7Q54 37 14 41Q-14 44 -26 13Z',enamel(ivory,26,17));
   eye(33,2);E(20,8,6,4,rose,null);wing(-4,10,.72,.21*w2,-1);
   line('M7 -30Q-4 -51 -14 -40M8 -29Q10 -52 21 -49',blue,4);
   star(50,-29,.46)
  });break;
 case 98:
  R(-56,34,112,16,blue);R(-48,-48,19,88,mint);
  for(let j=0;j<3;j++)at(-39,-36+j*27,0,()=>line('M-8 -9L8 0L-8 9',ivory,3));
  R(-49,-31,49,10,gold);R(-49,6,40,10,gold);
  booster(15,-5+5*w,.86,coral);
  glint(52,-30);glint(47,7,.51);break;
 case 99: // Clockwork phoenix, keeper of all one hundred stars
  for(let j=0;j<7;j++)at(0,-2,j*tau/7+a*.64,()=>glint(0,-49,.40+.13*sin(a*5+j)));
  at(0,1+2*w,.04*w,()=>{
   for(let d of [-1,1]){
    at(0,28,.43*d,()=>P('M-6 -15Q-15 -1 0 24Q15 -1 6 -15Z',enamel(coral,4,21)));
    wing(21*d,3,.99,d*(.27*w2-.21),d)
   }
   wheel(0,14,1.34,a*2.4,gold);
   B(0,-8,31,mint);E(0,-5,26,21,enamel(ivory,-5,23));
   eye(-11,-8);eye(11,-8);
   P('M-7 -1L0 7L7 -1L0 -5Z',gold);
   P('M-19 -30L-25 -49L-9 -42L0 -54L9 -42L25 -49L19 -30Z',enamel(gold,-42,20));
   R(-22,-35,44,9,gold);B(0,-34,7,rose);star(0,27,.65,.15*w,coral)
  });break;
 }
 c.restore()
};
})();
// Boyalı 70–99 (kazanılan 15 oyuncak).
(()=>{
 const {sin,cos,PI,abs,max}=Math,E=BOYALI.ekle,TAU=PI*2;
 // Gezegenin halkası: arka ve ön yarısı ayrı çizilir.
 const renk=c=>{const g=c.createLinearGradient(-66,0,66,0);['#f2a23c','#ffd36e','#e98a2e','#f6b04a','#b9601f'].forEach((q,k)=>g.addColorStop(k/4,q));return g};
 const halka=(c,b,s)=>{for(const [k,f,y] of [[14,'#4a2010',0],[10.5,'#a8501f',0],[8,renk(c),-.6],[2.2,'#ffdf9a',-2.4]]){c.beginPath();c.ellipse(0,3+y,66,17,0,b,s);c.lineWidth=k;c.strokeStyle=f;c.stroke()}};
 const sular=(p,w,y=54,h=19)=>{for(const k of [-1,1])p('oy_dalga',k*36+4*w(1.6),y+1.5*w(2.2,k),h,{ay:1})};
 E(70,['oy70k','oy70y','oy_dalga'],({p,g,w})=>{ // iki kanatlı köprü
  for(const s of [-1,1])p('oy70y',s*34,16,10,{ax:.02,sx:-s*.56,sy:1.25,r:s*(.4+.38*w(1.7))});
  for(const s of [-1,1])p('oy70k',s*52,50,106,{ay:1,sx:s});sular(p,w)
 });
 E(72,['oy72','oy_dalga'],({p,w})=>{p('oy72',2*w(1.1),46+2*w(2.2),112,{ay:1,r:.07*w(1.7)});sular(p,w)}); // çift yelken
 E(73,['oy73g','oy73y','oy_bilye_k'],({p,g,a})=>{g('oy73g',116,{y:56});for(let k=0;k<4;k++)p('oy73y',0,-18,46,{ay:1,r:a*1.1+.4+k*PI/2});p('oy_bilye_k',0,-18,11)}); // yel değirmeni
 E(76,['oy76','oy_dalga'],({p,w})=>{ // kürekçi pelikan
  const r=.05*w(1.8);p('oy76',2*w(1.8),50+2*w(2),110,{ay:1,r});sular(p,w)
 });
 E(79,['oy79'],({g,w})=>{const q=.04*w(2.8);g('oy79',116,{sx:1+q,sy:1-q,r:.035*w(1.4)})}); // ahtapot
 E(80,['oy80','oy_yildiz'],({g,w,parla})=>{g('oy80',116,{r:.06*w(1.8)});parla(54,-34,20);parla(-56,-30,14,2);parla(58,6,12,4)}); // çörek ay
 E(83,['oy83p','oy_bilye_k','oy_yildiz'],({p,w,a,poz,parla,c})=>{ // halkalı gezegen
  parla(-56,-40,16);parla(56,36,13,2);
  poz(0,3*w(1.8),-.16+.03*w(1.3),()=>{const x=cos(a*1.3)*66,y=sin(a*1.3)*17,ay=()=>p('oy_bilye_k',x,y+3,17);
   if(y<0)ay();halka(c,PI,TAU);p('oy83p',0,0,86);halka(c,0,PI);if(y>=0)ay()})
 });
 E(84,['oy84a','oy84b','oy_yildiz'],({p,w,parla})=>{ // kuyruklu yıldızlar
  p('oy84b',-50,16+4*w(2.2,1),72,{r:.42+.05*w(1.6,1)});p('oy84b',50,22+4*w(2.2,2),62,{r:.42+.05*w(1.6,2)});p('oy84a',2,-3+4*w(2.2),104,{r:.42+.05*w(1.6)});parla(-56,-42,15);parla(60,-28,12,2)
 });
 E(86,['oy86u','oy_yildiz'],({p,w,parla})=>{p('oy86u',0,-3+5*w(2.4),112,{r:.07*w(1.7)});parla(-60,20,15);parla(60,-26,17,2)}); // uzaylı
 E(89,['oy89y','oy89h'],({p,w,a})=>{p('oy89h',0,-2,118,{r:a*.7});p('oy89y',0,-2,74,{r:.13*w(2)})}); // halkalı yıldız
 E(90,['oy90','oy_anahtar'],({g,w,es,kur})=>{ // robot
  kur(24,24,42,1.4);g('oy90',118,{r:.06*w(3),...es(6,.02)})
 });
 E(92,['oy92','oy_alev','oy_yildiz'],({p,w,poz,parla})=>{ // ikiz roketler
  for(const s of [-1,1])poz(s*32,-4+4*w(2.6,s),s*.17,()=>{p('oy_alev',0,34,27+3*w(7,s),{ay:.94,sy:-1});p('oy92',0,-8,96)});parla(0,-42,18);parla(0,36,13,2)
 });
 E(97,['oy97','oy_yildiz'],({p,w,uc,a})=>{ // uzay balinası
  for(let k=0;k<3;k++)uc('oy_yildiz',22,-34,15,k/3,(k-1)*16,-26,{don:1});p('oy97',0,8+4*w(2),98,{r:.06*w(1.6)})
 });
 E(98,['oy98k','oy92','oy_alev','oy_duman'],({p,g,w,poz})=>{ // roket kulesi
  g('oy98k',118);poz(24,-2+6*w(1.8),0,()=>{p('oy_alev',0,26,22+2*w(7),{ay:.94,sy:-1});p('oy92',0,-8,80)});
  p('oy_duman',12,50,15,{sx:1+.08*w(3)});p('oy_duman',38,50,18,{sx:1-.08*w(3)})
 });
 E(99,['oy99','oy99c'],({p,w,a,poz})=>{ // kurmalı anka
  p('oy99c',0,-2,122,{r:a*.35});
  poz(0,1+3*w(2.4),.03*w(1.6),()=>{p('oy99',0,2,106)})
 });
})();
