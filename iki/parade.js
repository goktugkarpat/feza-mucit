// Nine miniature curtain calls. They share a clock with the keyboard.
// Side-only. Uses board coordinates, no events, timeouts or new images.
(()=>{
 'use strict';
 const {sin,cos,PI,max,min}=Math;
 const paths=new Map(),ink='#512214',cream='#fff4c7',gold='#ffbe30',red='#ff4e3e',
   rose='#ff628a',aqua='#1acdc0',blue='#158cca',navy='#234765',violet='#9656d3';
 const sat=x=>max(0,min(1,x)),step=x=>sat(x)**2*(3-2*sat(x));
 const spots=[];
 let lastPage=0,lastAge=-1,lastEcho=0;
 window.paradeTap=function(page,x,y){
  const hit=spots.find(a=>a.page===page&&((x-a.x)/a.w)**2+((y-a.y)/a.h)**2<=1);
  if(hit)return hit.index;
  if(y>240&&y<620&&page>=0&&page<=8){if(x>165&&x<445)return 0;if(x>1090&&x<1440)return 6}
  return -1
 };
 window.parade=function(c,page,t,age,key=-1,elapsed=Infinity){
  spots.length=0;
  if(page<0||page>8||age<.7)return;
  const struck=key>=0&&key<7&&elapsed>=0&&elapsed<1.95;
  if(age>5.34&&!struck){lastEcho=0;return}
  const voice=['#ff614a','#ffa625','#ffd533','#98ea60','#48ece5','#68bfff','#d698ff'][key]||gold;
  let response=0;

  c.save();c.lineJoin='round';c.lineCap='round';
  function at(x,y,r,fn,s=1,h=s){
   c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||h!==1)c.scale(s,h);
   fn();c.restore()
  }
  function paint(f,b=ink,w=3.3,p){
   if(f){c.fillStyle=f;if(p)c.fill(p);else c.fill()}
   if(b){c.strokeStyle=b;c.lineWidth=w;if(p)c.stroke(p);else c.stroke()}
  }
  function P(d,...a){
   let p=paths.get(d);
   if(!p){p=new Path2D(d);paths.set(d,p)}
   paint(a[0],a[1],a[2],p)
  }
  function E(x,y,w,h,...a){c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);paint(...a)}
  function R(x,y,w,h,r,...a){c.beginPath();c.roundRect(x,y,w,h,r);paint(...a)}
  function L(x,y,a,b,col=ink,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);paint(null,col,w)}
  function enamel(color,y,h,dark='#813026'){
   const g=c.createLinearGradient(0,y,0,y+h);
   g.addColorStop(0,cream);g.addColorStop(.24,color);g.addColorStop(.75,color);g.addColorStop(1,dark);return g
  }
  const brass=(y,h)=>enamel(gold,y,h,'#ab510f');
  function bolt(x,y,r=6){E(x,y,r,r,brass(y-r,2*r),ink,2.5);E(x-r*.25,y-r*.3,r*.32,r*.23,cream,null)}
  function halo(){
   const g=c.createRadialGradient(0,0,0,0,0,163);
   g.addColorStop(0,'#ffda65b7');g.addColorStop(1,'#ffc65100');
   c.fillStyle=g;c.fillRect(-163,-163,326,326)
  }
  function sparkle(x,y,size,r=0){
   if(size<.02)return;
   at(x,y,r,()=>P('M0 -17Q2 -1 11 0Q1 2 0 17Q-2 1 -11 0Q-1 -1 0 -17Z',cream,'#e39023',1.6),size)
  }
  function heart(x,y,r){
   at(x,y,0,()=>P('M0 12C-31 -5 -8 -23 0 -9C8 -23 31 -5 0 12Z',red,ink,2.5),r)
  }
  function letter(x,y,s,r){
   at(x,y,r,()=>{
    R(-41,-27,82,54,6,enamel('#ffdf8e',-28,56,'#ee9758'));
    P('M-40 24L-7 -4H7L40 24','#fff1b7',ink,2);
    P('M-39 -24L-6 3Q0 8 6 3L39 -24',cream,ink,2.4);
    heart(0,1,.82)
   },s)
  }
  function mailPlane(){
   halo();
   // Streamers flutter from the tail of the mail plane.
   at(-63,9,0,()=>{
    for(let k of [-1,1]){
     let x=0,y=k*7;
     for(let j=1;j<23;j++){
      const z=k*7+sin(j*.30-16*t)*j*.52;
      L(x,y,x-3,z,k===1?gold:aqua,6);x-=3;y=z
     }
    }
   });
   P('M-84 -9L-115 -45Q-85 -55 -56 -19L-35 0Z',enamel(red,-47,44));
   P('M-46 -15Q-63 -39 -39 -57Q-4 -57 28 -14',enamel(gold,-55,44));
   R(-57,-33,107,41,19,brass(-33,41));
   letter(2,-41,1.02,.05*sin(8*t));
   P('M-95 -19L80 -14L85 24C39 52 -42 42 -95 -19Z',enamel(blue,-18,64,navy));
   P('M-80 -7L73 -6V5L-54 11Z',cream,null);
   P('M-39 57L-3 4L37 4L5 52Q-5 66 -39 57Z',enamel(red,3,53));
   P('M-25 40L13 40L7 47H-30Z',cream,null);
   R(57,-21,25,55,8,brass(-21,55));
   at(91,3,0,()=>{
    E(1,0,8,10+44*Math.abs(sin(23*t+3*response)),enamel(gold,-48,95),ink,2.6);bolt(1,0,12)
   });
   sparkle(66,-19,.75+.25*sin(t*4));
  }
  function mailbox(u){
   halo();
   R(-11,0,22,77,7,brass(0,77));R(-47,63,94,15,6,brass(63,15));
   R(-68,-59,136,105,26,enamel(red,-57,102));
   R(-77,28,154,18,8,brass(28,18));
   for(let k of [-1,1])bolt(k*59,37);
   R(-52,-37,104,17,8,'#451929');R(-52,-38,104,6,3,'#ffdb77');
   letter(0,5,.54,0);
   at(58,3,1.1+.46*response-1.1*step((u-.82)/.29),()=>{
    R(-5,-79,10,81,5,brass(-78,81));P('M0 -82H43L31 -65L43 -49H0Z',enamel(aqua,-81,30,navy));bolt(0,0,10)
   });
   const v=step((u-.28)/.72);
   if(v<1)letter(-68*(1-v),-26-103*(1-v),.85*(1-v**6),-.43*(1-v));
   if(u>.92){
    const r=step((u-.92)/.33);
    heart(-6,-66-37*r,(1+.34*response+.10*sin(8*t))*r*1.62);
    sparkle(-43,-74,.78*r);sparkle(30,-100,r*.7)
   }
  }
  function bird(x,y,d,col,h,m,u){
   const q=max(response,.72*max(0,sin((u-m)*7.1)));
   at(x,y-h-11*q,.065*sin(7*u+m),()=>{
    for(let k of [-1,1]){L(k*11,25,k*11,h+11*q);L(k*11-6,h+11*q,k*11+6,h+11*q,gold,6)}
    P('M-28 11L-61 -1L-45 19L-58 18L-19 28Z',enamel(col,-1,32,navy));
    P('M-11 -25Q-27 -52 -17 -50Q-10 -51 -3 -29Q-1 -56 8 -52Q15 -47 6 -30',col);
    E(0,0,38,36,enamel(col,-35,75,navy));E(7,17,22,16,cream,null);
    at(-16,5,-q*.53,()=>P('M7 5Q-4 27 -35 12Q-16 -21 7 -5Z',enamel(col,-8,27,navy)));
    E(16,-9,13,15,cream);E(20,-8,7,10,'#32202a',null);E(23,-13,3,3,'white',null);
    E(4,5,6,4,rose,null);
    at(32,3,.65*q,()=>P('M0 0L21 0L1 9Z',gold,ink,2.5));
    at(32,3,-.44*q,()=>P('M0 0L22 0L2 -10Z',gold,ink,2.5))
   },d,1);
   if(q>.11){
    const z=46+23*q;
    at(x+23*d,y-h-z,d*.19,()=>{
     P('M-1 1V-21L14 -16',null,ink,8);P('M-1 1V-21L14 -16',null,gold,4.5);
     E(-7,1,8,6,response>.04?voice:gold,ink,2.5)
    },q)
   }
  }
  function choir(u,d){
   halo();
   P('M-94 42L-37 88H37L94 42',enamel(aqua,40,50,navy));
   P('M-79 55Q-53 92 -37 59Q0 118 37 59Q56 91 79 55',null,gold,5);
   R(-114,32,228,17,8,brass(32,17));bolt(-101,41);bolt(101,41);
   bird(-51,31,d,d===1?rose:blue,d===1?42:57,.2,u);
   bird(51,31,d,d===1?blue:gold,d===1?57:42,2.31,u)
  }
  function balloon(u,d){
   halo();
   for(const k of [-1,1]){
    L(k*49,3,k*44,104,ink,5);L(k*49,3,k*44,104,gold,2)
   }
   const col=d===1?red:violet;
   P('M-27 31C-122 -55 -73 -113 0 -113C73 -113 122 -55 27 31Z',enamel(col,-113,146));
   P('M0 -113C-73 -110 -58 -28 -21 30H-9C-32 -39 -26 -102 0 -113Z',cream,ink,2.4);
   P('M0 -113C73 -110 58 -28 21 30H9C32 -39 26 -102 0 -113Z',cream,ink,2.4);
   P('M-80 -43Q-59 -19 -40 -31Q0 4 40 -31Q59 -19 80 -43',null,ink,8);
   P('M-80 -43Q-59 -19 -40 -31Q0 4 40 -31Q59 -19 80 -43',null,gold,4);
   bolt(0,-15,10);bolt(-40,-31,6);bolt(40,-31,6);
   R(-30,21,60,14,7,brass(21,14));
   at(0,78+3*sin(6*t)-6*response,.13*sin(3*t),()=>{
    if(d===1){
     E(0,0,33,29,brass(-30,62));
     P('M-30 -10Q-31 -29 -4 -29L-6 -39L12 -28Q25 -26 30 -10L13 -17L9 -8L0 -16L-13 -11L-18 -17Z',cream);
     P('M-11 4L0 -1L11 4L0 13Z','#ff8036')
    }else{
     P('M-32 -8L-32 -35L-12 -24H12L32 -35L32 -8C43 31 -43 31 -32 -8Z',enamel('#ffab67',-35,70));
     E(0,8,16,11,cream,null);
     P('M-7 3Q0 -1 7 3L0 9Z',ink);P('M-10 9Q-5 15 0 9Q5 15 10 9',null,ink,2.4)
    }
    for(const k of [-1,1]){
     E(k*14,-3,5,7,ink,null);
     E(k*14-1,-6,2,2,cream,null);
     E(k*23,5,5,3,rose,null);
    }
   });
   P('M-51 94H51L39 132H-39Z',enamel(aqua,94,37,navy));
   R(-55,92,110,11,5,brass(92,11));bolt(0,114,8);for(let s of [-1,1])E(22*s,94,8,6,cream);
   sparkle(-41,-79,.8+.18*sin(t*4));
  }
  function eyes(x,y,s=1){
   at(x,y,0,()=>{
    for(const d of [-1,1]){
     E(d*17,0,5,8,ink,null);E(d*17+1,-4,2,2,'#fff',null);
     E(26*d,8,6,3,'#ff7782',null)
    }
    P('M-7 5Q0 16 7 5',null,ink,3)
   },s)
  }
  function surface(y,u){
   E(0,y,99,11,'#3cd6ea99',cream,2);
   E(0,y-2,54+7*sin(5*u),7,null,blue,3)
  }
  function garden(u,d){
   halo();surface(65,u);
   if(d===1){
    const hop=max(response,.83*max(0,sin(u*PI)));
    for(let j=0;j<5;j++){
     const x=(j-2)*35;
     E(x,54-hop*(j%2?45:20),4,5+hop*4,aqua,cream,1.8)
    }
    at(0,19-63*hop,-.34-.2*cos(PI*u),()=>{
     at(-51,-1,.31*sin(8*t),()=>{
      P('M8 0Q-9 -37 -50 -42Q-52 -9 -31 1Q-53 21 -47 38Q-16 41 8 0Z',enamel(red,-41,80));
      P('M-15 -5L-38 -28M-15 6L-38 24',null,cream,3)
     });
     P('M-25 -21L-39 -56Q13 -51 14 -32',enamel(red,-57,36));
     E(0,0,60,39,brass(-37,74));P('M-36 -29Q-56 8 -21 36L-6 38Q-34 4 -14 -36Z',cream);
     E(29,-5,14,17,cream);E(32,-4,9,12,ink,null);E(34,-9,4,4,'white',null);
     E(17,12,8,4,rose,null);P('M43 7Q51 16 58 7',null,ink,3);
     at(-10,8,.28*cos(t*8),()=>P('M9 -5Q-3 -13 -29 6Q-13 26 9 8Z',red))
    });
   }else{
    E(0,49,84,20,'#84d75b');P('M-66 43L-17 48M-43 59L-22 53M43 61L16 54',null,'#2c7e5d',3);
    for(const k of [-1,1]){
     at(20*k,40,.68*k+.24*k*response,()=>P('M0 0Q-44 -43 0 -91Q38 -25 0 0Z',enamel(rose,-90,91)));
     at(30*k,36,1.24*k,()=>P('M0 0Q-33 -25 0 -68Q27 -50 0 0Z',enamel('#ff9fa5',-70,69)))
    }
    at(0,0-12*response,.07*sin(u*4),()=>{
     P('M0 52Q-75 11 0 -73Q75 11 0 52Z',enamel('#ffbbe5',-90,131));
     eyes(0,1,.93)
    });
    E(0,38,24,10,brass(28,20));sparkle(-46,-60,.7+.25*sin(t*5))
   }
  }
  function soap(u,d){
   halo();
   const r=96+4*sin(t*3)+6*response;
   for(let j=0;j<3;j++){
    const a=u*1.6+j*2.1;
    const x=cos(a)*124,y=sin(a)*110;
    E(x,y,11,11,'#42edffd5',cream,2);E(x-3,y-4,3,3,cream,null)
   }
   E(0,0,r,r,enamel('#71eaf077',-98,196,'#cf78f0cb'),navy,5);
   E(0,0,r-4,r-4,null,'#adffff',4);
   P('M-72 -38Q-59 -69 -18 -72',null,'#ffffffde',9);E(-76,-25,4,5,cream,null);
   at(0,4*sin(t*3),.12*sin(t*2),()=>{
    if(d===1){
     for(let k of [-2,-1,0,1,2]){
      const x=k*19;
      at(x,3,.27*sin(6*t+k),()=>{
       P('M0 -1Q-15 20 1 30Q10 38 0 49',null,ink,13);
       P('M0 -1Q-15 20 1 30Q10 38 0 49',null,'#eaa9ed',7)
      })
     }
     P('M-53 8C-53 -80 53 -80 53 8Q42 19 26 10Q13 23 0 10Q-15 22 -26 10Q-42 19 -53 8Z',enamel(violet,-60,87,navy));eyes(0,-15)
    }else{
     at(43,14,.21*sin(8*t),()=>P('M-18 5Q0 -31 32 -33Q37 -12 23 0Q38 12 37 27Q6 25 -18 5Z',aqua));
     E(-9,5,53,39,enamel(aqua,-35,87,navy));E(-11,23,42,17,cream,null);eyes(-19,-3,.92);
     P('M-11 -37Q-29 -63 -39 -48M-8 -37Q3 -64 24 -49',null,blue,5);
     E(3,14,10,7,blue)
    }
   });
   sparkle(60,58,.81+.18*sin(4*t))
  }
  function stripeBall(x,y,rad,a){
   at(x,y,a,()=>{
    E(0,0,32,32,cream);
    P('M-28 -14Q-9 5 15 28Q-8 39 -28 -14ZM-7 -31Q13 -7 31 8Q37 -12 13 -29Z',red);
    E(-8,-12,6,4,'white',null)
   },rad/32)
  }
  function circus(u,d){
   halo();
   if(d===1){
    const h=18*max(response,max(0,sin(5*u)));
    P('M-50 80Q-44 45 -29 -9L22 -4Q19 68 62 66Q88 65 76 87Q0 107 -50 80Z',enamel(blue,-9,112,navy));
    E(-4,45,20,39,cream);
    for(const s of [-1,1])at(s*33,47,s*.54+.4*sin(6*t),()=>E(0,0,14,35,blue));
    E(-9,-15,43,39,enamel(blue,-56,87,navy));
    E(-9,-22,19,26,cream,null);
    for(let k of [-1,1]){
     E(-9+24*k,-23,6,9,ink,null);E(-8+24*k,-27,2.4,2.4,'#fff',null);
     for(let j=0;j<2;j++)L(-9+18*k,-8+j*5,-9+47*k,-6+j*9,ink,2.1)
    }
    E(-9,-48,11,8,ink,null);E(-11,-50,4,2,'#fff',null);
    P('M-17 -26Q-9 -15 -1 -26',null,ink,3);
    stripeBall(-8,-84-h,29,t*2)
   }else{
    const hop=7*sin(6*t)+16*response;
    at(0,4-hop,.09*sin(5*t),()=>{
     for(const s of [-1,1]){
      at(17*s,-50,.26*s,()=>{E(0,0,16,42,cream);E(0,0,7,29,'#f77899',null)})
     }
     E(0,16,34,43,cream);
     E(0,-11,48,39,cream);eyes(0,-8,1.25)
    });
    P('M-59 35H59L51 85Q0 106 -51 85Z',enamel(violet,35,64,navy));
    R(-59,39,118,19,6,brass(39,19));R(-80,26,160,14,7,navy);
    for(let k of [-1,1])E(k*33,31,13,10,cream);
    sparkle(69,-49,.83+.22*sin(t*6));sparkle(-69,-3,.74)
   }
  }
  function port(u,d){
   halo();surface(69,u);
   if(d===1){
    at(0,6*sin(u*6),.075*sin(t*4),()=>{
     for(let j=0;j<3;j++){
      const q=(j/3+t*.9)%1;
      E(-40-63*q,-65-37*q,7+10*q,6+8*q,'#fff3cca5',null)
     }
     R(-48,-62,23,60,3,red);R(-54,-66,35,10,3,brass(-66,10));
     R(-3,-48,55,65,8,cream);R(-12,-51,74,14,6,red);
     E(23,-17,15,15,enamel(aqua,-32,31,navy));E(18,-22,5,4,cream,null);
     P('M-93 5L86 -6Q76 57 18 59H-61Z',enamel(red,4,57));
     P('M-92 5L86 -6L85 9L-83 20Z',cream);
     for(let x of [-46,-7,32]){E(x,32,12,12,brass(20,23));E(x,32,6,6,navy,null)}
    })
   }else{
    P('M-54 59L-30 -54H30L54 59Z',cream);
    P('M-46 25L38 -10L46 18L-50 51Z M-32 -45L-38 -15L30 -44L30 -53Z',red);
    R(-54,-54,108,16,8,brass(-53,16));R(-36,-99,72,48,7,navy);
    const glow=14*response;
    P('M0 -86L-121 -113L-121 -41L0 -66Z','#fff58a5c',null);
    E(15*sin(t*4),-76,18+glow,18+glow,cream,gold,3);
    P('M-48 -99L0 -129L48 -99Z',red);bolt(0,-130);
    R(-70,47,140,15,6,brass(47,15))
   }
  }
  function starship(u,d){
   halo();
   if(d===1){
    at(0,8*sin(t*5),-.11+.08*cos(t*4),()=>{
     E(0,-11,58,65,enamel('#72f6ff',-70,118,navy));
     for(let k of [-1,1]){L(k*12,-38,k*28,-66);bolt(k*28,-66,7)}
     E(0,-12,41,34,enamel('#b5ef4d',-48,70,'#487625'));eyes(0,-13,1.16);
     E(0,28,101,31,enamel(violet,-4,74,navy));
     E(0,16,97,14,brass(2,29));
     for(let j=0;j<5;j++)E(j*30-60,39-5*cos(j*PI*.5),8,7,sin(t*6+j)>0?cream:aqua)
    })
   }else{
    at(17,-4,.16*sin(t*4),()=>{
     P('M-2 -8Q61 -28 102 -91Q96 -27 28 31Z',brass(-82,122));P('M2 17Q66 18 113 -28Q94 46 28 57Z',enamel(red,-6,59));
     P('M0 -95L26 -38L93 -30L46 17L59 84L0 49L-59 84L-46 17L-93 -30L-26 -38Z',enamel(gold,-95,182,'#f27610'));
     eyes(0,0,1.42);sparkle(-42,-16,1.31)
    })
   }
   for(let j=0;j<3;j++)sparkle(118*cos(u+j*2),104*sin(u+j*2),.78+.2*sin(t*7+j))
  }
  // İlk atölye: kurmalı robot ile kutudan çıkan palyaço.
  function toybox(u,d){
   halo();
   const q=max(response,.5+.5*sin(u*5));
   if(d===1){
    const s=sin(t*7),k=5*Math.abs(s);
    at(0,-k,.05*s,()=>{
     at(-58,8,t*2.4,()=>{for(const j of [-1,1]){E(0,13*j,8,13,brass(0,26))}bolt(0,0,6)});
     for(const j of [-1,1]){
      at(j*21,60,.24*s*j,()=>{R(-11,-6,22,34,6,enamel(blue,-6,34,navy));R(-17,24,34,14,7,enamel(red,24,14))});
      at(j*46,-2,j*(.25+.95*q),()=>{R(-9,-4,18,46,9,enamel(gold,-4,46,'#ab510f'));P('M-13 40Q-15 60 0 62Q15 60 13 40L6 40Q6 51 0 51Q-6 51 -6 40Z',aqua)})
     }
     R(-44,-18,88,78,16,enamel(aqua,-18,78,navy));
     R(-28,-4,56,44,10,cream);E(0,18,15,15,brass(3,30));heart(0,18,.62);
     R(-8,-30,16,14,4,brass(-30,14));
     R(-42,-88,84,60,20,enamel(blue,-88,60,navy));R(-32,-78,64,38,14,'#fff6d6');
     eyes(0,-62,.92);
     L(0,-88,0,-106,ink,6);E(0,-110,9,9,sin(t*6)>0?red:gold);
     for(const j of [-1,1])bolt(j*44,-58,8)
    })
   }else{
    const h=26+58*q,a=.13*sin(t*4);
    for(let i=0;i<7;i++){const y=22-i*h/7;E(a*30*i/7,y,25-i,8,null,ink,9);E(a*30*i/7,y,25-i,8,null,i%2?gold:aqua,5)}
    at(a*34,14-h,a,()=>{
     P('M-44 24L-30 6L-14 20L0 4L14 20L30 6L44 24Q0 44 -44 24Z',enamel(gold,4,34));
     E(0,-20,36,34,'#ffe2c0');for(const j of [-1,1])E(j*36,-20,14,17,enamel('#ff8a3c',-37,34));
     eyes(0,-24,.9);E(0,-14,9,8,red);
     P('M-26 -44Q-6 -58 26 -44L8 -96Z',enamel(violet,-96,54,navy));E(8,-98,9,9,cream)
    });
    R(-58,20,116,82,9,enamel(red,20,82));R(-46,32,92,58,6,cream);
    P('M0 36L8 53L27 55L13 68L17 86L0 77L-17 86L-13 68L-27 55L-8 53Z',gold);
    at(64,60,t*3,()=>{L(0,0,20,0,ink,9);L(0,0,20,0,gold,5);E(22,0,7,7,red)});
    P('M-58 20L-84 -8L-74 -16L-50 14Z',enamel(red,-16,36))
   }
   sparkle(d*78,-66,.8+.2*sin(t*5))
  }
  // ---- boyalı oyuncular: resimleri hazırsa yukarıdaki çizimlerin yerine sahneye bunlar çıkar ----
  function boyali(p,d,u){
   const K=window.KT;if(!K)return false;
   const B=(ad,x,y,w,r=0,a=1,sx=1,sy=1)=>K.bas(c,ad,x,y,w,r,a,sx,sy);
   const boy=(ad,w)=>{const i=K.al(ad);return w*i.naturalHeight/i.naturalWidth};
   // ayakları yerde duran oyuncak: esneme tabandan olur
   const dur=(ad,w,taban,r=0,sx=1,sy=1)=>at(0,taban,r,()=>{const h=boy(ad,w);B(ad,0,-h/2,w)},sx,sy);
   const golge=(y,w)=>at(0,y,0,()=>{const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#1d0a0466');g.addColorStop(1,'#1d0a0400');c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w)},1,.2);
   const su=(y,w=118)=>{at(0,y,0,()=>{const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#c9fbffd0');g.addColorStop(.6,'#35b9dcb8');g.addColorStop(1,'#1478b000');c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w)},1,.2);
    for(let j=0;j<3;j++){const q=(t*.45+j/3)%1;c.save();c.globalAlpha*=.75*(1-q);c.beginPath();c.ellipse(0,y,26+w*.72*q,(26+w*.72*q)*.17,0,0,2*PI);c.strokeStyle='#f2feff';c.lineWidth=3;c.stroke();c.restore()}};
   const serit=(f,n,w,renk)=>{const q=[];for(let i=0;i<=n;i++)q.push(f(i/n));
    c.beginPath();q.forEach(z=>c.lineTo(z[0],z[1]));c.lineWidth=w*1.35;c.strokeStyle='#4614145a';c.stroke();c.lineWidth=w;c.strokeStyle=renk;c.stroke();c.lineCap='butt';
    for(let i=0;i<n;i++){const o=sin(2*Math.atan2(q[i+1][1]-q[i][1],q[i+1][0]-q[i][0]));c.beginPath();c.moveTo(...q[i]);c.lineTo(...q[i+1]);c.strokeStyle=o>0?`rgba(255,255,255,${.5*o})`:`rgba(70,5,30,${-.35*o})`;c.stroke()}c.lineCap='round'};
   const ip=(x,y,r,a=1)=>K.parilti(c,x,y,r*(1+.18*sin(t*4+x)),'#ffe9a0',a);
   const G=[['robot','palyaco'],['ucak','posta','zarf','kalp'],['kus1','kus2','nota'],['ayibalon','kedibalon'],['balik','nilufer','damla'],['kabarcik','ahtapot','kaplumbaga'],['fok','tavsan'],['gemi','fener','duman'],['ufo','kuyruklu']][p];
   if(!K.hepsi(G))return false;
   halo();
   const q=max(response,.5+.5*sin(u*5)),s=sin(t*7);
   if(p===0){
    golge(110,96);
    if(d===1){at(0,-7*Math.abs(s),0,()=>dur('robot',196,110,.055*s,1+.02*response,1-.03*response))}
    else dur('palyaco',176,112,.05*sin(t*4),1-.045*q,.93+.13*q);
   }else if(p===1&&d===1){
    for(const k of[-1,1])serit(z=>[-86-z*105,4+k*(6+z*12)+sin(z*7-t*9+k)*z*17],14,8,k>0?'#ffbe30':'#1fb7a8');
    B('ucak',0,0,238);
    c.save();c.globalAlpha*=.3;c.beginPath();c.ellipse(113,8,9,50+4*sin(t*31),0,0,2*PI);c.fillStyle='#fff3cd';c.fill();c.restore();
   }else if(p===1){
    golge(112,70);dur('posta',150,114,.02*s,1+.04*response,1-.05*response);
    const v=step((u-.28)/.72);
    if(v<1)B('zarf',-112*(1-v),-20-112*(1-v),94*(1-.45*v**4),-.5*(1-v)+.12*sin(u*9)*(1-v),1-v**9);
    if(u>.92){const r=step((u-.92)/.33);B('kalp',-6,-104-40*r-6*sin(t*3),(62+22*response+5*sin(8*t))*r,.1*sin(t*3),r)}
   }else if(p===2){
    for(const k of[-1,1]){
     const h=Math.abs(sin(t*4.4+k*.8))*9+11*response;
     at(k*50,16-h,.06*sin(7*u+k),()=>B(k*d>0?'kus1':'kus2',0,0,136),d,1);
     const z=(u*.62+(k>0?.5:0))%1;B('nota',k*50+d*(58+34*z),-30-86*z,34+10*response,.25*sin(z*9),sin(PI*z));
    }
   }else if(p===3){at(0,0,.03*sin(t*2),()=>B(d===1?'ayibalon':'kedibalon',0,6,186));ip(-54,-86,17)}
   else if(p===4){
    su(72);
    if(d===1){
     const hop=max(response,max(0,sin(u*PI))),v=cos(PI*u);
     for(let j=0;j<6;j++){const x=(j-2.5)*30;B('damla',x*(1+.3*hop),58-hop*(j%2?62:34),15,-x*.012,hop)}
     at(0,30-92*hop,-.45*v*(hop>.02?1:.2),()=>B('balik',0,0,172,0,1,1,1+.05*sin(t*9)))
    }else at(0,82-5*q,.035*sin(u*3),()=>{const h=boy('nilufer',206);B('nilufer',0,-h/2,206)},.95+.07*q,.93+.1*q);
   }else if(p===5){
    for(let j=0;j<4;j++){const a=u*1.2+j*1.57;B('kabarcik',cos(a)*126,sin(a)*112,30+8*(j%3))}
    at(0,5*sin(t*3),.1*sin(t*2),()=>B(d===1?'ahtapot':'kaplumbaga',0,4,d===1?140:158,0,1,1,1+.035*sin(t*5)));
    B('kabarcik',0,0,224,.06*sin(t),1,1+.02*sin(t*4),1-.02*sin(t*4));
   }else if(p===6){
    golge(110,100);
    if(d===1)dur('fok',178,112,.045*sin(t*4),1-.03*q,.97+.06*q);
    else dur('tavsan',176,112,.05*sin(t*5),1-.04*q,.93+.12*q);
   }else if(p===7){
    if(d===1){
     su(74,140);
     for(let j=0;j<4;j++){const z=(j/4+t*.42)%1;B('duman',-14-74*z,-84-58*z,30+48*z,j+z,min(1,z*6)*(1-z)*.95)}
     at(0,5*sin(u*5),.06*sin(t*3),()=>B('gemi',0,6,214))
    }else{
     for(const k of[-1,1]){   // ağır ağır süpüren yumuşak ışık
      at(0,-72,k>0?.1*sin(t*1.3):PI+.1*sin(t*1.3),()=>{const g=c.createLinearGradient(0,0,176,0);g.addColorStop(0,'#fff3b0c8');g.addColorStop(1,'#fff3b000');c.beginPath();c.moveTo(0,-7);c.lineTo(176,-46-12*response);c.lineTo(176,46+12*response);c.lineTo(0,7);c.closePath();c.fillStyle=g;c.fill()})
     }
     dur('fener',128,116);K.parilti(c,0,-72,42+10*response,'#fff0a0',.85)
    }
   }else if(d===1){at(0,8*sin(t*3),-.06+.08*cos(t*2.4),()=>B('ufo',0,0,226));for(let j=0;j<3;j++)ip(104*cos(u+j*2.1),92*sin(u+j*2.1),12)}
   else{at(0,4*sin(t*3),.1*sin(t*2.4),()=>B('kuyruklu',0,0,228));for(let j=0;j<4;j++)ip(104*cos(u*.8+j*1.6),96*sin(u*.8+j*1.6),11+3*(j%2))}
   if(p===0||p===6)for(let j=0;j<3;j++)ip(d*(88-j*14),-92+j*70,13+2*j,.9);
   return true
  }
  // Once the first performance is over, the keyboard can wake the toys again.
  // Repeated notes keep the performers on stage rather than blinking them off.
  const connected=lastPage===page&&age>=lastAge&&age-lastAge<.15;
  const sustain=connected?lastEcho:0;
  const echo=struck?max(sustain,step(elapsed/.28))*(1-step((elapsed-1.14)/.79)):0;
  lastEcho=echo;lastPage=page;lastAge=age;
  const calls=[toybox,null,choir,balloon,garden,soap,circus,port,starship];
  for(let d of [1,-1]){
   const u=age-(d<0?1.01:.7),index=d===1?0:6;
   const appear=step(u/.67),leave=step((u-3.3)/.94);
   const show=max(appear*(1-leave),echo);
   if(show<=0)continue;
   const offset=struck?elapsed-.095*Math.abs(key-index)/6:0;
   response=struck?sin(PI*sat(offset/.55))*(1-.59*Math.abs(key-index)/6):0;
   const x=768-d*464;
   const intro=1-max(appear,echo);
   let px=x,y=430+62*intro,rot=.03*sin(5*t+d),s=1,act=calls[page];
   if(page===1){
    if(d===1){
     px-=154*intro;y=318+135*intro+9*sin(t*4);rot=.069*sin(5*t)-.15;act=mailPlane
    }else{
     y=466+97*intro-9*sin(PI*sat((u-1.0)/.48));rot=0;act=mailbox
    }
   }else if(page===2){
    px-=86*d*intro
   }else if(page===3){
    px+=30*d*sin(u*2);
    y=430+83*intro-91*step(u/4)+44*(d<0);
    rot=.062*sin(3*t+d);s=d===1?1.09:.93
   }else if(page===4){y=373+58*intro+36*(d<0)}
   else if(page===5){px+=27*sin(t*2.7+d);y+=14*sin(t*2.1+d)}
   else if(page===6)y=421+49*intro;
   else if(page===7){px+=d===1?42:78;y=d===1?333+42*intro:550-41*intro;act=()=>port(u,-d)}
   else if(page===8){y=327+41*intro+8*sin(t*2+d);s=.91}
   y-=response*19;
   s*=.8+.20*show+.06*response;
   if(show>.20)spots.push({page,index,x:px,y,w:142,h:page===3?160:130});
   c.save();c.globalAlpha*=show;
   at(px,y,rot,()=>{
    if(!boyali(page,page===7?-d:d,u))act(u,d);
    if(response>.01){
     for(let j of [-1,1]){
      const h=24*response;
      if(window.KT)KT.parilti(c,106*j,-64-h,30*response,voice.length===7?voice:'#ffbe30');
      else at(106*j,-64-h,.16*j,()=>P('M0 -19Q3 -2 14 0Q3 3 0 19Q-2 3 -14 0Q-2 -3 0 -19Z',voice,cream,2),response)
     }
    }
   },s);
   c.restore()
  }
  c.restore()
 }
})();
