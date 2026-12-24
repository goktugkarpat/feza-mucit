// Each workshop prize is a self-contained miniature, drawn in world time.
(()=>{
'use strict';
const {PI,cos,sin,abs}=Math,tau=PI*2,shapeCache=new Map();
const ink='#482017',cream='#fff4ce',gold='#ffb31d',teal='#0fcbbc',red='#f53631',blue='#1a8ccf',rose='#ff78ac',leaf='#76c948',violet='#9d64e2';
let c,t,w;
function pose(x,y,a,draw,s=1,sy=s){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,sy);draw();c.restore()
}
function paint(q,f,s=ink,b=3.6){
 if(f){c.fillStyle=f;c.fill(q)}
 if(s){c.lineWidth=b;c.strokeStyle=s;c.stroke(q)}
}
function P(d,...args){
 if(!shapeCache.has(d))shapeCache.set(d,new Path2D(d));
 paint(shapeCache.get(d),...args)
}
function line(d,s=ink,width=3){P(d,null,s,width)}
function E(x,y,r,h,...args){
 const q=new Path2D();q.ellipse(x,y,r,h,0,0,tau);paint(q,...args)
}
function D(x,y,r,...args){E(x,y,r,r,...args)}
function enamel(f,y=0,h=40){
 const g=c.createLinearGradient(0,y-h,0,y+h);
 g.addColorStop(0,'#fff3c7');g.addColorStop(.23,f);g.addColorStop(.63,f);
 g.addColorStop(1,f===blue||f===teal?'#173e6f':f===leaf?'#177455':f===cream?'#e9af56':'#922c33');
 return g
}
function jewel(x,y,r,f=gold){
 D(x,y,r,enamel(f,y,r),ink,2.6);
 E(x-r*.29,y-r*.39,r*.32,r*.21,'#fff',null)
}
function R(x,y,b,h,r,f){
 const q=new Path2D();q.roundRect(x,y,b,h,r);paint(q,enamel(f,y+h*.5,h*.5))
}
function pair(fn){for(const s of [-1,1])fn(s)}
function face(x,y,r=.9){
 pose(x,y,0,()=>{
  pair(s=>{
   if(t%4.6>4.48)pose(13*s,0,0,()=>line('M-5 0Q0 -6 5 0',ink,3.5));
   else{E(s*13,0,5.3,7.4,'#301926',null);D(s*13+1.5,-2.5,2,'#fff',null)}
   E(s*19,9,5,3.2,'#ff7570',null)
  });
  line('M-6 8Q0 15 6 8')
 },r)
}
function star(x,y,r,f=gold,a=0){
 pose(x,y,a,()=>P('M0 -25L8 -10L25 -8L13 5L16 22L0 14L-16 22L-13 5L-25 -8L-8 -10Z',enamel(f,0,25),ink,3.3),r/25)
}
function heart(x,y,s=1){
 pose(x,y,0,()=>P('M0 13C-38 -10 -8 -25 0 -12C8 -25 38 -10 0 13Z',enamel(red,0,17)),s)
}
function bow(x,y,s=1,a=0){
 pose(x,y,a,()=>{
  P('M0 0Q-36 -28 -29 0Q-34 25 0 4Q37 27 29 0Q34 -26 0 0Z',enamel(red,0,17));
  jewel(0,1,8)
 },s)
}
function flower(x,y,r,a=0){
 pose(x,y,a,()=>{
  for(let i=0;i<5;i++){
   c.rotate(tau/5);E(0,-14,11,13,enamel(rose,-14,13),ink,2.5)
  }
  jewel(0,0,10)
 },r/27)
}
function bubble(x,y,r){
 D(x,y,r,enamel('#98efff',y,r),'#175170',2.3);
 E(x-r*.34,y-r*.41,r*.24,r*.15,'white',null);
 E(x+r*.27,y+r*.45,r*.21,r*.1,'#ffd8f8',null)
}
function crown(x,y,r=1){
 pose(x,y,0,()=>{
  P('M-20 10L-26 -12L-10 -5L0 -20L10 -5L26 -12L20 10Z',enamel(gold,0,18));
  jewel(0,0,5,red)
 },r)
}
function puff(x,y,s=1,f=cream){
 pose(x,y,0,()=>P('M-24 12C-46 8 -38 -19 -20 -14C-16 -38 15 -33 16 -14C40 -20 46 12 23 12Z',enamel(f,-7,22)),s)
}
function stripeBall(x,y,r,a=0){
 pose(x,y,a,()=>{
  D(0,0,24,enamel(red,0,24));
  P('M-24 0Q0 -18 24 0Q0 18 -24 0Z',cream,ink,2.4);
  D(0,0,7,blue,ink,2);E(-8,-14,6,3,'white',null)
 },r/24)
}
function rod(x,y,u,v,f=gold,b=4){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=ink;c.lineWidth=b+4;c.stroke();
 c.strokeStyle=f;c.lineWidth=b;c.stroke()
}
function leafPair(){
 pair(s=>pose(0,32,.15*s*w,()=>{
  P('M0 6Q10 -22 53 -24Q52 8 0 6Z',enamel(leaf,-9,17));
  line('M5 3L40 -15','#1d7b4b',2)
 },s,1))
}
const prizes=[
 // 41. A tiny crowned frog sitting on a water lily.
 ()=>{
  E(0,41,66,14,enamel(leaf,41,14));flower(-49,27,19,.25*w);
  pose(3,5*w,0,()=>{
   pair(s=>E(31*s,20,15,17,enamel(leaf,21,18)));
   E(0,9,30,34,enamel(leaf,9,34));E(0,18,19,19,cream,ink,2);
   pair(s=>D(s*21,-23,16,enamel(leaf,-23,16)));
   E(0,-9,40,23,enamel(leaf,-10,28));face(0,-17,1.31);
   crown(0,-36,.78)
  })
 },
 // 42. Splish, splash, brass boots.
 ()=>{
  pair(s=>pose(s*18,33+6*s*w,.21*s,()=>{
   R(-11,-8,22,21,5,red);E(s*5,8,18,8,enamel(gold,10,10))
  }));
  pose(0,4*w,.11*w,()=>{
   P('M0 -51C-4 -38 -44 -21 -39 9C-34 45 31 45 38 8C43 -16 12 -32 0 -51Z',enamel(teal,-8,46));
   line('M-25 -5Q-24 -14 -15 -19',cream,5);face(2,5,1.15)
  });
  bubble(48,-23+6*w,9);bubble(-52,-35-4*w,6)
 },
 // 43. Water lily turtle.
 ()=>{
  pair(s=>E(s*28,32+4*s*w,14,13,enamel(leaf,32,14)));
  pose(42,1+4*w,.08*w,()=>{D(0,0,25,enamel(leaf,0,25));face(6,-4,.74)});
  P('M-67 16Q-63 -41 -18 -37Q24 -39 27 16Z',enamel(teal,-8,32));
  line('M-45 -27L-34 -10L-46 16M8 -27L-3 -10L7 16M-34 -10H-3',ink,3.4);
  R(-69,11,100,16,8,gold);flower(-30,-36,18,.35*w)
 },
 // 44. Watering can.
 ()=>{
  pose(-7,4,.16*w,()=>{
   E(-39,6,22,26,null,ink,12);E(-39,6,22,26,null,gold,6);
   P('M14 14L59 -23L69 -17L21 33Z',enamel(teal));
   pose(62,-19,-.63,()=>R(-8,-19,16,38,5,gold));
   R(-39,-19,69,62,16,teal);R(-43,-28,77,15,7,gold);flower(-4,11,23,.2*w)
  });
  bubble(67,12+10*w,6)
 },
 // 45. Twin clouds.
 ()=>{
  for(const [k,color] of [red,gold,teal,blue].entries()){
   const r=53-10*k;c.beginPath();c.arc(0,15,r,PI,tau);
   c.strokeStyle=ink;c.lineWidth=14;c.stroke();c.lineWidth=10;c.strokeStyle=color;c.stroke()
  }
  pair(s=>{puff(40*s,29+s*4*w,.87);face(40*s,23+s*4*w,.65)});
  star(0,-43,14,gold,.3*w)
 },
 // 46. Clockwork snail.
 ()=>{
  pose(0,2*w,0,()=>{
   pair(s=>{rod(39+s*7,-12,39+s*13,-37+s*3*w);jewel(39+s*13,-38+s*3*w,6,teal)});
   P('M-66 30Q21 25 17 0C18 -26 69 -21 65 11Q61 44 18 43H-38Z',enamel(gold,10,34));
   face(42,2,.83);
   pose(-17,-6,.15*w,()=>{
    D(0,0,39,enamel(rose,0,39));
    line('M-17 31C-54 1 -12 -47 17 -20C43 6 5 36 -10 15Q-22 -4 1 -6',ink,9);
    line('M-17 31C-54 1 -12 -47 17 -20C43 6 5 36 -10 15Q-22 -4 1 -6',gold,4);
    jewel(0,0,9,teal)
   })
  })
 },
 // 47. Tulip music box.
 ()=>{
  rod(0,-4,0,46,leaf,7);leafPair();
  pose(0,-18+4*w,.12*w,()=>{
   P('M-36 -24L-15 -11L0 -36L14 -11L36 -25Q43 31 0 31Q-43 31 -36 -24Z',enamel(red,0,34));
   line('M-27 -8L-25 1',cream,4);face(0,3,.85)
  });
  R(-30,38,60,16,7,gold)
 },
 // 48. Flamingo.
 ()=>{
  rod(-10,17,-10,49,rose);rod(-11,49,6,49);
  rod(5,13,-23,29,rose);rod(-23,29,-49,20+5*w,rose);
  pose(0,0,.065*w,()=>{
   P('M-59 -4Q-25 -19 9 -2C35 -5 8 -39 36 -43L40 -25C36 -16 53 19 6 22Q-33 33 -59 -4Z',enamel(rose,-6,32));
   pose(-4,0,.28*w,()=>P('M14 0Q-8 -25 -53 -8Q-28 24 14 0Z',enamel('#d8225d',-1,18)));
   D(33,-33,18,enamel(rose,-33,18));D(38,-36,4,ink,null);
   P('M47 -32Q72 -31 61 -7L43 -21Z',enamel(gold,-19,14));
   P('M56 -17L61 -7L65 -19Z',ink)
  })
 },
 // 49. Umbrella duck.
 ()=>{
  pose(0,3*w,.09*w,()=>{
   rod(-31,-25,-31,28);
   P('M-67 -22Q-31 -76 11 -22L1 -17Q-12 -29 -26 -17Q-37 -26 -54 -18Z',enamel(blue,-32,20));
   line('M-32 -46Q-51 -39 -50 -22M-32 -46Q-15 -40 -15 -24',cream,3);
   P('M-54 2Q-31 14 4 0Q52 2 39 30Q25 53 -18 44Q-53 37 -54 2Z',enamel(gold,18,30));
   D(26,-5,26,enamel(gold,-5,26));E(54,1,15,8,enamel('#ff7a15',1,10));
   D(32,-10,6,ink,null);D(34,-12,2,'white',null);E(20,2,6,4,rose,null);
   E(-11,22+4*w,22,12,enamel('#ff8428',22,16))
  })
 },
 // 50. The fountain pavilion.
 ()=>{
  for(let i=-2;i<=2;i++){
   c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(i*18,-65,i*27,8);
   c.strokeStyle='#005a82';c.lineWidth=8;c.stroke();c.strokeStyle='#6ae6ef';c.lineWidth=4;c.stroke();
   bubble(i*29,-28-abs(16*sin(4*t+i)),5+1*(i%2))
  }
  R(-41,34,82,18,7,gold);R(-19,8,38,30,8,teal);
  P('M-67 -2H67Q56 24 0 24Q-56 24 -67 -2Z',enamel(blue,8,17));
  R(-69,-5,138,11,5,gold);star(0,12,19);crown(0,-32+5*w,.98)
 },
 // 51. A bubbly bath.
 ()=>{
  pair(s=>jewel(38*s,41,9));
  P('M-59 0L-51 24Q-46 40 -22 40H22Q48 40 51 23L59 0Z',enamel(teal,16,24));
  for(let j=0;j<5;j++)bubble((j-2)*20,-7+4*sin(5*t+j),16);
  bubble(31,-36+6*w,13);bubble(-41,-35-4*w,8);
  pose(-6,-19+2*w,.1*w,()=>{
   D(0,0,23,enamel(cream,0,23));pair(s=>E(s*18,-16,9,8,enamel(gold,-16,9)));
   face(0,-6,.84);E(0,7,8,5,'#f0af50',null);D(0,4,3,ink,null)
  });
  R(-65,-4,130,14,7,cream);heart(0,24,.7)
 },
 // 52. Candy-floss lamb.
 ()=>{
  pose(0,4*w,.09*w,()=>{
   pair(s=>{
    R(s*19-6,20,14,26,5,gold);E(s*19+2,44,10,6,ink,null)
   });
   for(let i=0;i<10;i++){
    const x=42*cos(i*tau/10),y=25*sin(i*tau/10)-8;
    D(x,y,18,enamel(rose,y,18))
   }
   E(0,-5,44,28,rose,null);
   pair(s=>pose(s*23,-9,s*(.38+.1*w),()=>E(8*s,1,16,10,enamel(cream))));
   E(0,-3,26,25,enamel(cream,0,23));face(0,-6,.92);
   puff(0,-24,.58,'#ffa6ba');bow(0,27,.57)
  })
 },
 // 53. Submarine with a turning propeller.
 ()=>{
  pose(0,5*w,.05*w,()=>{
   R(-19,-34,40,20,6,teal);R(-6,-47,12,19,5,gold);R(-10,-51,27,11,5,red);
   R(-65,0,20,12,5,gold);
   E(-65,6,7,9+14*abs(cos(t*11)),enamel(red));
   E(1,6,55,35,enamel(gold,6,35));
   for(let j=-1;j<=1;j++){
    const x=j*30;
    D(x,2,12,cream,ink,2.7);bubble(x,2,8)
   }
   R(-21,22,42,11,5,red);
  });bubble(65,-10+5*w,8);bubble(54,-33-6*w,5)
 },
 // 54. Scallop and the blushing pearl.
 ()=>{
  pose(0,22,0,()=>{
   for(let j=-3;j<=3;j++){
    pose(0,7,j*(.33+.021*w),()=>{
     E(0,-37,17,39-abs(j)*3,enamel(j%2?rose:'#ff9e86',-37,38),ink,2.8);
     line('M0 -62V-48','#fff4c89b',3.5)
    })
   }
  });
  D(0,8+4*w,26,enamel(cream,7,28));face(0,5+4*w,.94);
  P('M-57 18Q0 37 57 18Q45 51 0 51Q-44 51 -57 18Z',enamel(rose,34,18));
  jewel(0,38,7,teal)
 },
 // 55. Air mail with beating wings.
 ()=>{
  pose(0,5*w,.04*w,()=>{
   pair(s=>pose(s*32,2,-s*.36*sin(10*t),()=>{
    P('M0 -9Q16 -12 40 -31Q42 -15 33 -10Q48 -1 28 5Q30 16 8 16Z',enamel(cream));
    line('M31 -10L15 -5M25 5H13','#b25c21',2.5)
   },s*.8,1));
   R(-39,-23,78,57,6,cream);
   P('M-38 -22L0 8L38 -22Z',enamel(gold,-7,20));
   line('M-36 30L-12 2M36 30L12 2');heart(0,10,.89);
   bubble(-23,-39+2*w,11);bubble(1,-33-w*4,7)
  })
 },
 // 56. A pearl jellyfish.
 ()=>{
  pose(0,5*w,.08*w,()=>{
   for(let j=-2;j<=2;j++)pose(j*16,0,.20*sin(t*6+j),()=>{
    line('M0 0C-21 20 18 27 0 44',ink,11);
    line('M0 0C-21 20 18 27 0 44',j%2?rose:teal,5);
    jewel(0,44,5,cream)
   });
   P('M-48 7C-48 -66 48 -66 48 7Q38 17 24 7Q12 17 0 7Q-12 17 -24 7Q-38 17 -48 7Z',enamel(violet,-18,30));
   face(0,-13,1.12);E(-22,-27,8,4,cream,null);
   crown(6,-39,.69)
  });
  bubble(-58,-18+4*w,7);bubble(59,3-3*w,9)
 },
 // 57. The four-colour pinwheel.
 ()=>{
  rod(0,-9,0,48,gold,9);R(-23,41,46,14,6,teal);
  pose(0,-7,2.7*t,()=>{
   for(const f of [red,gold,teal,violet]){
    c.rotate(PI/2);
    P('M0 0L-20 -46Q35 -59 13 -12Z',enamel(f,-27,25));
    P('M0 0L-20 -46Q-3 -42 4 -21Z',cream,ink,2.5)
   }
   jewel(0,0,12)
  })
 },
 // 58. A small octopus and a key to the maze.
 ()=>{
  pose(-12,0,.07*w,()=>{
   for(let i=-2;i<=2;i++)pose(i*15,10,.33*sin(5*t+i),()=>{
    line('M0 0Q-13 29 5 31Q20 33 16 19',ink,16);
    line('M0 0Q-13 29 5 31Q20 33 16 19',rose,9)
   });
   E(0,-7,39,34,enamel(rose,-7,34));face(0,-6,1.3);
   P('M-29 -30Q-17 -55 8 -40L18 -34L-18 -26Z',enamel(blue,-39,12));
   line('M-23 -24L16 -32',ink,5);
   jewel(0,-33,5)
  });
  pose(49,0,.34*w,()=>{
   rod(0,-12,0,33,gold,7);rod(0,25,10,25);rod(0,33,10,33);
   D(0,-21,14,enamel(gold,-21,14));D(0,-21,6,'#ffedb8',ink,2)
  })
 },
 // 59. A floating palm island.
 ()=>{
  pose(0,4*w,.05*w,()=>{
   P('M-65 27Q0 -6 65 27Q39 49 0 49Q-39 49 -65 27Z',enamel(gold,25,24));
   P('M-24 21Q-2 -1 -11 -31L-1 -31Q8 -11 -8 23Z',enamel('#b66127',-4,28));
   pose(-5,-23,.11*w,()=>{
    pair(s=>pose(0,0,0,()=>{
     P('M0 0Q11 -41 47 -18Q31 -19 0 7Z',enamel(leaf,-15,15));
     P('M0 0Q44 -18 61 21Q30 4 0 7Z',enamel(teal,0,18));
     jewel(8,4,8,'#c36b27')
    },s,1))
   });
   flower(33,15,16,.42*w);
   line('M-63 35Q-51 44 -38 35Q-25 44 -13 35M24 40Q36 49 49 40Q61 49 71 40',blue,5)
  })
 },
 // 60. Striped bubble airship.
 ()=>{
  pose(0,2*w+2,.05*w,()=>{
   rod(-23,11,-18,37);rod(22,11,16,37);
   R(-23,30,45,19,7,red);pair(s=>jewel(s*11,39,5,cream));
   P('M-40 -20L-69 -38V15L-41 6Z',enamel(teal,-11,30));
   E(3,-11,59,36,enamel(red,-11,36));E(3,-11,37,36,enamel(cream,-11,36));
   E(3,-11,19,36,enamel(teal,-11,36));star(3,-11,19,gold,.14*w);
   bubble(59,-39+6*w,9)
  })
 },
 // 61. A confetti cannon.
 ()=>{
  pose(-9,12,-.6+.09*w,()=>{
   P('M-25 -17H37V20H-25Q-56 0 -25 -17Z',enamel(red,0,22));
   R(22,-24,16,52,6,gold);star(5,0,13)
  });
  pair(s=>{
   const x=24*s-9;
   D(x,30,22,enamel(blue,30,22));
   pose(x,30,t*2,()=>line('M-12 0H12M0 -12V12',cream,4));
   jewel(x,30,8)
  });
  const u=(t*.84)%1;
  stripeBall(31+29*u,-15-28*sin(PI*u),12,6*u);
  star(-46,-21+6*w,12,teal,w);star(7,-40,11,gold,-w)
 },
 // 62. The balancing seal.
 ()=>{
  pose(-6,5,.05*w,()=>{
   P('M-15 33Q6 21 -4 -4L25 -5Q55 57 -21 44Q-70 48 -62 18Q-52 8 -29 27L-28 15Z',enamel(blue,20,26));
   E(20,23,12,20,cream,ink,2);E(-3,30,10,18,enamel(blue,32,20));
   D(14,-6,24,enamel(blue,-8,25));D(9,-12,5,ink,null);
   E(32,-11,15,11,cream,ink,2);E(41,-21,7,5,ink);
   line('M37 -8L56 -9M37 -5L56 0',ink,2.3);
   bow(13,15,.61)
  });
  stripeBall(35+3*w,-36,19,t*2)
 },
 // 63. A spinning bow on a clown.
 ()=>{
  pose(0,2*w,.07*w,()=>{
   pair(s=>{
    E(41*s,8,20,22,enamel(red,8,23));
    D(45*s,-5,14,enamel(red,-5,14))
   });
   E(0,5,42,38,enamel(cream,5,40));
   pair(s=>{
    E(13*s,-3,5,8,ink,null);
    E(28*s,10,7,5,rose,null)
   });
   P('M-18 15Q0 23 18 15Q0 40 -18 15Z',red,ink,2.4);
   jewel(0,8,11,red);
   P('M-24 -23L-7 -50L23 -26Z',enamel(blue,-39,15));jewel(-7,-44,8,gold);
   bow(0,40,.76,w*.25)
  })
 },
 // 64. Rope-walking red panda.
 ()=>{
  line('M-70 42Q0 55 70 42',ink,6);line('M-70 42Q0 55 70 42',gold,3);
  pose(0,0,.07*w,()=>{
   pair(s=>{E(12*s,35,9,12,ink);D(23*s,-35,13,enamel(red,-35,12))});
   E(0,19,22,21,enamel(red,19,21));
   E(0,-10,36,32,enamel('#ed6926',-10,33));
   pair(s=>{E(14*s,-10,11,13,cream,null);E(s*14,-9,5,7,ink,null)});
   E(0,2,11,8,cream,null);E(0,-1,6,4,ink,null);
   bow(0,17,.53);
   pose(0,26,-.18*w,()=>{
    rod(-62,0,62,0,gold,4);pair(s=>{D(21*s,0,7,ink);jewel(61*s,0,8,teal)})
   })
  })
 },
 // 65. Dolphin leaping through a hoop.
 ()=>{
  E(0,1,37,52,null,ink,11);E(0,1,37,52,null,gold,6);
  pose(0,6*w,.20*w,()=>{
   P('M-43 9Q-69 -9 -71 11L-57 19L-65 36Q-44 33 -43 9Z',enamel(teal,14,19));
   P('M-53 18Q-41 -6 -19 -13L-24 -33Q-7 -33 3 -21C34 -38 50 -22 51 -12Q75 -14 69 -5Q69 13 30 16L-4 14L-11 25L-20 12Q-38 11 -53 18Z',enamel(blue,-1,28));
   P('M-34 10Q19 -2 59 4Q36 20 -3 12Z',cream,null);
   D(32,-13,5,ink,null);D(33,-15,2,cream,null);
   line('M42 -4Q48 3 60 -3',ink,2)
  });
  star(0,-45,12,red,t)
 },
 // 66. The magician's cat.
 ()=>{
  pose(0,-12+10*w,.09*w,()=>{
   P('M-28 -4L-33 -29L-15 -19Q0 -25 15 -19L33 -29L28 -4Q32 23 0 24Q-32 23 -28 -4Z',enamel('#734986',-3,26));
   pair(s=>{E(s*12,-5,7,8,cream,null);E(s*12,-4,3,6,ink,null)});
   E(0,4,5,3,rose,null);
   line('M-19 5L-39 1M-19 9L-38 13M19 5L39 1M19 9L38 13',ink,2.3)
  });
  P('M-41 9L-35 47Q-3 57 35 47L41 9Z',enamel('#454474',27,30));
  R(-53,6,106,13,6,gold);R(-40,19,80,13,4,red);star(0,29,13);
  star(53,-24+5*w,13,gold,w);star(-52,-11-5*w,9,rose,-w)
 },
 // 67. Opening striped tent.
 ()=>{
  rod(0,-29,0,-55);
  pose(1,-55,.11*w,()=>P('M0 0L32 6L0 14Z',enamel(red),ink,2.4));
  R(-54,1,108,48,5,cream);
  pair(s=>R(39*s-8,3,16,45,3,red));
  c.beginPath();c.moveTo(0,1);c.lineTo(18+6*w,48);c.lineTo(-18-6*w,48);c.closePath();
  c.fillStyle='#45203a';c.fill();
  P('M-65 0Q-22 -20 0 -38Q22 -20 65 0Q58 21 39 9Q18 22 0 9Q-18 22 -39 9Q-58 21 -65 0Z',enamel(red,-10,27));
  P('M-42 7L0 -37L42 7Q31 14 20 9L0 -30L-20 9Q-31 14 -42 7Z',cream,ink,2);
  star(0,-4,16,gold,.13*w)
 },
 // 68. Trapeze twins.
 ()=>{
  rod(-63,-48,63,-48);
  pair(s=>pose(32*s,-44,.18*w*s,()=>{
   rod(-19,-4,-19,61);rod(19,-4,19,61);rod(-25,60,25,60,red,6);
   E(0,71,17,17,enamel(s===1?blue:red,71,17));
   pair(j=>D(j*20,38,9,enamel(gold,38,9)));
   D(0,39,22,enamel('#bd6734',39,23));
   E(0,41,17,15,cream,null);face(0,38,.73);
   bow(0,62,.46)
  }))
 },
 // 69. Lantern gondolas.
 ()=>{
  pair(s=>rod(27*s,46,0,-3,teal,8));
  R(-43,42,86,13,6,gold);
  pose(0,-6,t,()=>{
   D(0,0,40,null,ink,10);D(0,0,40,null,red,5);
   for(let i=0;i<6;i++){
    const a=i*PI/3,x=40*cos(a),y=40*sin(a);
    rod(0,0,x,y,gold,3);
    pose(x,y,-t+.12*w,()=>{
     R(-12,-7,24,19,7,[teal,rose,blue][i%3]);D(0,-4,5,cream,ink,1.8)
    })
   }
   star(0,0,18)
  })
 },
 // 70. The royal ringmaster.
 ()=>{
  pose(0,-2,.09*w,()=>{
   for(let i=0;i<12;i++){
    let a=i*tau/12;D(41*cos(a),34*sin(a),16,enamel('#e85722',34*sin(a),17),ink,2.7)
   }
   E(0,0,40,34,enamel(gold,0,38));
   pair(j=>{D(j*28,-23,10,enamel(gold,-23,10));E(j*14,-4,5,8,ink,null);D(j*14+1,-7,2,'white',null)});
   E(0,15,20,13,cream,null);E(0,8,9,6,ink,null);
   line('M-10 17Q0 26 10 17',ink,2.6);
   crown(0,-36,.97);bow(0,41,.84,w*.09)
  });
  pair(j=>pose(j*(52-9*abs(sin(t*7))),34,-.3*j,()=>{
   E(0,0,13,16,enamel(gold,1,18));line('M-4 -12V-7M3 -12V-7',ink,2)
  }))
 }
];
window.midPrize=function(ctx,i,x,y,s,tick=0,on=true){
 const draw=prizes[i-40];if(!draw)return;
 if(BOYALI.ciz(ctx,i,x,y,s,tick,on))return;
 c=ctx;t=on?tick:0;w=sin(4*t);
 c.save();c.lineCap=c.lineJoin="round";pose(x,y,0,draw,s);c.restore()
}
})();
// Boyalı 40–69 (kazanılan 15 oyuncak).
(()=>{
 const {sin,cos,PI,abs,max}=Math,E=BOYALI.ekle;
 E(40,['oy40','oy_damla'],({g,w,es,uc})=>{g('oy40',114,{...es(3,.03),r:.03*w(1.5)});uc('oy_damla',-58,16,15,0,-4,-22);uc('oy_damla',60,20,13,.5,4,-22)});
 E(43,['oy43','oy_damla'],({p,w,uc,poz,a})=>{ // süzgeç
  for(let k=0;k<4;k++){const u=((a*.7+k/4)%1+1)%1;p('oy_damla',62+13*u+3*k%5,-18+62*u*u,13,{al:Math.min(1,3*sin(PI*u)),r:-.35*(1-u)})}
  p('oy43',-10,6,90,{r:.1+.07*w(2)})
 });
 E(44,['oy44r','oy44b','oy_yildiz'],({p,g,w,parla})=>{ // gökkuşağı ile bulutlar
  g('oy44r',88,{y:46});p('oy44b',-48,32+3*w(2.4),46,{r:.05*w(1.8)});p('oy44b',48,32-3*w(2.4),46,{r:-.05*w(1.8),sx:-1});parla(0,-50,22)
 });
 E(45,['oy45','oy_anahtar'],({g,a,kur})=>{const q=.045*sin(a*3);kur(-42,-26,38,-.5);g('oy45',104,{x:60*q,sx:1+q,sy:1-q*.6})}); // salyangoz
 E(49,['oy49','oy_damla'],({g,p,a})=>{ // çeşme
  g('oy49',118);for(let k=0;k<6;k++){const u=((a*.6+k/6)%1+1)%1,s=k%2?1:-1;p('oy_damla',s*(8+44*u),-34-36*u+86*u*u,11,{al:Math.min(1,3*sin(PI*u)),r:s*(PI*.25-1.1*u)})}
 });
 E(50,['oy50','oy_kabarcik'],({g,uc,es})=>{g('oy50',108,es(2.6,.02));for(let k=0;k<5;k++)uc('oy_kabarcik',[-46,-20,8,34,54][k],-16,[19,13,22,14,17][k],k*.37,k*4-8,-44,{hiz:.24})}); // köpüklü küvet
 E(53,['oy53b','oy_kabarcik'],({p,w,uc})=>{ // incili istiridye
  p('oy53b',0,54,112,{ay:1,sy:1+.03*w(1.9),r:.025*w(1.3)});uc('oy_kabarcik',-60,20,14,0,-4,-44,{hiz:.25});uc('oy_kabarcik',62,14,11,.5,3,-40,{hiz:.25})
 });
 E(55,['oy55','oy_kabarcik'],({p,w,uc})=>{const q=.055*w(2.6);p('oy55',0,-1+5*w(2.6,-1),116,{sx:1+q,sy:1-q,r:.04*w(1.3)});uc('oy_kabarcik',-60,34,14,0,3,-50,{hiz:.25});uc('oy_kabarcik',60,40,11,.5,-3,-50,{hiz:.25})}); // denizanası
 E(56,['oy56g','oy56r'],({p,g,a})=>{g('oy56g',116,{y:58});p('oy56r',0,-20,92,{r:a*1.5+.2})}); // rüzgârgülü
 E(59,['oy59','oy_pervane','oy_bulut'],({p,w,poz,a})=>{ // çizgili zeplin
  p('oy_bulut',44+5*w(1),42,28);poz(0,-2+4*w(1.8),.03*w(1.4),()=>{poz(-71,2,0,()=>p('oy_pervane',0,0,40,{r:a*4}),.32,1);p('oy59',4,0,88)})
 });
 E(60,['oy60','oy_bilye_k','oy_bilye_m','oy_bilye_s','oy_yildiz'],({g,p,a})=>{ // konfeti topu
  for(let k=0;k<7;k++){const u=((a*.45+k/7)%1+1)%1,q=.55+.13*(k%4);p(['oy_bilye_k','oy_yildiz','oy_bilye_m','oy_bilye_s'][k%4],38+44*u*q+4*(k%3),-30-44*sin(PI*u*.7)*q*1.2+52*u*u,k%4==1?16:10,{al:Math.min(1,4*u,3*(1-u)),r:u*4})}
  const d=max(0,sin(a*2.8));g('oy60',98,{x:-6-3*d,r:-.03*d})
 });
 E(62,['oy62','oy_papyon'],({g,p,w,poz})=>{poz(0,54,.05*w(2),()=>{p('oy62',0,0,120,{ay:1});p('oy_papyon',0,-37,20,{r:w(2.2)*.35})})}); // papyonlu ayı
 E(64,['oy64d','oy64h'],({p,w,a})=>{ // çemberden atlayan yunus
  p('oy64h',0,55,122,{ay:1});p('oy64d',4*w(1.6),-10+5*w(1.6,1),78,{r:.2*w(1.6)});
  p('oy64h',0,55,122,{ay:1,kirp:[[0,0],[.5,0],[.5,.8],[1,.8],[1,1],[0,1]]})
 });
 E(67,['oy67'],({p,w,c})=>{ // trapezci ikizler
  for(const s of [-1,1]){const r=s*.17*w(2.4);
   c.save();c.translate(s*36,-60);c.rotate(r);c.lineCap='round';for(const [b,f] of [[5,'#4a2416'],[2.4,'#ffcf5a']]){c.strokeStyle=f;c.lineWidth=b;c.beginPath();c.moveTo(-17,0);c.lineTo(-17,28);c.moveTo(17,0);c.lineTo(17,28);c.stroke()}c.restore();
   c.save();c.translate(s*36,-60);c.rotate(r);p('oy67',0,22,88,{ay:0,sx:s});c.restore()}
  c.lineCap='round';for(const [b,f] of [[9,'#4a2416'],[5,'#e0a63a'],[1.6,'#fff0b0']]){c.strokeStyle=f;c.lineWidth=b;c.beginPath();c.moveTo(-66,-60);c.lineTo(66,-60);c.stroke()}
 });
 E(69,['oy69','oy_yildiz','oy_anahtar'],({g,w,parla,es,kur})=>{kur(22,30,40,1.45);g('oy69',120,{r:.045*w(2),...es(4,.015)});parla(-58,-30,18);parla(58,-24,15,2)}); // aslan
})();
