// Little clockwork bridges, planetary swings and rocket launchpads.
(()=>{
'use strict';
const {sin,cos,PI,abs,hypot}=Math,tau=2*PI;
const bridge='lateBridge',planet='latePlanet',rocket='lateRocket';
function toy(type,x,y,w,h,props){return {type,x,y,w,h,angle:0,...props}}
const B=(x,y,s=380,lift=158)=>toy(bridge,x+104*Math.sign(s),y+44,296,86,{bounds:[166,1370,Math.max(328,223+Math.ceil(lift*lift/1520)),730],lift,speed:s,dir:Math.sign(s)}),
 P=(x,y,s=440)=>toy(planet,x+90*Math.sign(s),y,162,162,{bounds:[135,1401,284,661],speed:s,dir:Math.sign(s)}),
 K=(x,y,s=430,rise=216)=>toy(rocket,x,y+53,120,130,{bounds:[106,1430,310,714],speed:s,dir:Math.sign(s),rise}),
 S=(x,y,s=352,lift=480)=>toy('spring',x,y+66,144,68,{speed:s,lift,dir:Math.sign(s)}),
 R=(x,y,w=290,a=.33)=>toy('ramp',x,y,w,30,{angle:a}),
 M=(x,y,s)=>toy('magnet',x,y,136,108,{speed:s,dir:Math.sign(s)}),
 D=x=>toy('domino',x,357,38,116,{dir:1}),
 F=(x,y,d=1)=>toy('fan',x,y,116,116,{angle:d===1?0:PI,dir:d,range:317}),
 T=(x,y,s=0)=>toy('portal',x,y,124,136,{key:21,out:!!s,speed:s,dir:Math.sign(s)||1});
function after(sim,b,dt,event){
 for(const p of sim.pieces){
  if(p.used)continue;
  let x=p.x,y=p.y,duration;
  if(p.type===bridge){x-=104*p.dir;y-=44;duration=.82}
  else if(p.type===planet){x-=90*p.dir;duration=1.13}
  else if(p.type===rocket){y-=53;duration=.94}
  else continue;
  if(p.type===planet?hypot(x-b.x,y-b.y)>60:abs(b.x-x)>68||b.y<y||b.y-y>20||b.vy<0)continue;
  p.used=true;
  sim.ride={p,x:b.x,y:b.y,duration,start:sim.time};
  event(p,p.type===planet?'portal':p.type===rocket?'fan':'domino',b.x,b.y);
  return
 }
 // Two fixed souvenirs from the earlier workshops. Reuse their surface
 // contact rule, only on descent and never while a vehicle has the ball.
 const deck=sim.pieces[0];
 if(b.vy<0||!deck||(deck.type!=='earlyDrum'&&deck.type!=='earlyBelt'))return;
 const y=deck.y-deck.h/2-b.r;
 if(b.y<y||b.y-y>b.vy*dt+.01||abs(b.x-deck.x)>deck.w/2+6)return;
 b.y=y;b.vx=deck.speed;b.spin=b.vx/b.r;
 if(deck.type==='earlyDrum'){b.vy=-deck.lift;event(deck,'spring')}
 else {b.vy=0;if(!deck.on){deck.on=true;event(deck,'hit')}}
}
function smooth(u){return u*u*(3-2*u)}
function drive(sim,b,dt,event){
 const a=sim.ride;
 if(!a)return;
 const {p,x,y,duration,start}=a;
 const t=Math.min(1,(sim.time-start)/duration),u=Math.max(0,(t-.13)/.87),q=smooth(Math.min(1,t/.13));
 let X=p.x,Y=p.y;
 p.travel=u;
 if(p.type===bridge){
  const angle=PI*smooth(u);X-=104*p.dir*cos(angle);Y-=44+104*sin(angle)
 }else if(p.type===planet){
  const angle=1.25*tau*u*(1.45-.45*u);
  X-=90*p.dir*cos(angle);Y-=90*sin(angle)
 }else{
  p.offset=Math.min(p.rise,Math.max(0,p.y-238))*smooth(u);Y-=53+p.offset
 }
 b.x=x+(X-x)*q;b.y=y+(Y-y)*q;b.angle+=dt*p.dir*6;
 if(t===1){
  b.vx=p.speed;b.vy=p.type===planet?-65:p.type===bridge?-Math.min(p.lift,Math.sqrt(1520*Math.max(0,p.y-222))):-118;b.spin=b.vx/b.r;
  // The special toys only wake after completing a ride. A second one
  // reacts to its partner only if that other ride was also completed.
  if(p.show){
   p.celebrate=true;
   for(const other of sim.pieces){
    if(other!==p&&other.show===p.show&&other.celebrate){
     p.duet=other.duet=true;other.pulse=1
    }
   }
  }
  sim.ride=null;event(p,p.type===planet?'magnet':'spring',b.x,b.y)
 }
 return true
}
function pair(show,a,b){return [{...a,show},{...b,show}]}
function L(name,x,g,slots,fixed=[],goalY=638,start2=null){
 let ids=id=>(p,i)=>({...p,id:id+i});
 window.LEVELS.push({name,start:{x,y:211,vx:0,vy:0,r:32,angle:0},goal:{x:g,y:goalY,w:180,h:110},
 slots:slots.map(ids('s')),fixed:fixed.map(ids('f')),extras:[],drive,after,start2})
}
// Dönen Köprüler
L('Köprü Açılıyor',160,1310,[B(160,410),S(694,565,300,466),R(1030,576,259,.24)])
L('Fındık İskelesi',1360,205,[R(1250,380,337,-.35),B(925,500,-430),M(463,212,-267)])
L('İki Kıyı',196,1350,[...pair('boat',B(196,392,371),B(719,548,386)),T(1157,579)],[T(1105,216,234)])
L('Rüzgâr Çarkı',1148,195,[F(1284,331,-1),B(853,453,-316),S(403,590,-166,435)])
L('Saklı Liman',180,360,[T(180,510),T(1320,223,-286),B(1142,420,-416),R(673,573,334,-.29)])
L('Kiraz Sepeti',170,1300,[S(170,559,389,470),B(603,496),T(1033,545),T(640,217,639)])
L('Kürek Yarışı',170,1365,[B(170,355,149),D(684),S(1170,538,148,455)],
 [R(708,430,558,0),D(524),D(604),D(764),D(844)],640,{x:952,y:383,r:32,vx:0,vy:0,angle:0})
L('Çarklı İskele',226,1360,[M(226,340,399),B(499,569,421),S(987,603,324,462)])
L('Deniz Feneri',1310,153,[B(1310,403,-221),T(903,559),R(692,391,323,-.34),S(381,486,-192,370)],[T(935,222,-243)])
L('Kaptanın Sürprizi',192,360,[B(192,370,385),S(769,552,327,476),M(1240,240,-218),B(1178,455,-590)])
// Gezegen Salıncağı
L('Ay Çöreği',203,1320,[P(203,449),R(634,570,300,.26),S(957,630,293,441)])
L('Yıldız Tozu',1340,155,[P(1340,437,-394),P(704,422,-309),S(368,555,-167,436)],
 [toy('earlyDrum',920,620,156,80,{speed:-252,lift:485,dir:-1})],640)
L('Kuyruklu Yıldız',173,1320,[S(173,600,405,513),P(655,514),M(1025,210,301)])
L('Satürn Halkası',1373,189,[R(1260,382,348,-.38),P(958,520,-426),T(604,577),T(466,228,-285)])
L('Meteor Yağmuru',220,794,[T(220,423),P(588,399),S(1035,560,296,510),P(1343,442,-477)],[T(404,222,224)])
L('Güneş Rüzgârı',1149,152,[F(1282,325,-1),P(815,466,-258),B(520,556,-237)])
L('Mor Uydu',168,1408,[B(168,395),...pair('meteor',P(719,540),P(1088,530,307))])
L('Yörünge Yarışı',1340,1238,[M(1340,341,-461),P(1069,565,-421),S(650,578,-325,500),B(345,501,394,535)])
L('Uçan Gezegen',187,1314,[P(187,487,340),T(524,542),T(715,224,248),B(910,450,186)])
L('Samanyolu',1334,660,[P(1334,453,-400),B(1039,401,-423),S(434,591,-270,449),P(170,518,481)])
// Roket Şenliği
L('Üç İki Bir',178,1347,[K(178,562,469),B(610,556,411),S(1105,598,188,458)])
L('Bulut Avcısı',1317,246,[K(1317,514,-427),P(953,512,-442),R(505,587,235,-.28)])
L('Çifte Fişek',190,1320,[R(270,361,290,.38),...pair('spark',K(600,547,374),K(948,538,380))])
L('Uzay Postası',1353,226,[B(1353,399,-388),K(829,559,-389),T(511,471),T(459,217,-234)])
L('Yıldız Motoru',175,1110,[P(175,424,378),K(587,580,407),M(939,218,438),S(1293,571,-148,430)])
L('Gökkuşağı Köprüsü',1357,170,[K(1357,569,-395),S(978,594,-364,505),B(582,510,-276)])
L('Yörünge Değişimi',189,375,[K(189,571,396),P(564,518,329),T(858,609),B(1265,466,-425,548)],[T(1353,224,-125)])
L('Yukarı ve Öteye',1339,167,[P(1339,466,-412),K(912,580,-400),M(386,228,-233)],
 [toy('earlyBelt',612,534,240,48,{speed:-134,dir:-1})],640)
L('Fırlatma Kulesi',230,343,[F(107,326),K(618,546,294),B(837,497,287),K(1244,585,-894)])
L('Çılgın Makineler',168,559,[B(168,390,365),P(672,536,363),K(1041,591,359),T(1314,458)],[T(810,220,-255)])

// Lacquered tin toys, dark outlines and a narrow reflected highlight.
const parts=window.PARTS=window.PARTS||{},ink='#412110',white='#fff8d0';
const paths=new Map();
function studio(c){
 function turn(x,y,fn,a=0,d=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(d,1);fn();c.restore()
 }
 function grad(y,h,a,b,z){
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(.42,b);g.addColorStop(1,z);return g
 }
 function paint(path,f,s,w){
  if(f){c.fillStyle=f;c.fill(path)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(path)}
 }
 function shape(d,f,s=ink,w=3){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  paint(paths.get(d),f,s,w)
 }
 function oval(x,y,r,h,f,s=ink,w=3){
  const p=new Path2D;p.ellipse(x,y,r,h,0,0,tau);paint(p,f,s,w)
 }
 const gold=(y,h)=>grad(y,h,'#fff2a2','#ffbd25','#d86c13'),
 teal=(y,h)=>grad(y,h,'#9bfff0','#21c4b5','#007d8f'),
 red=(y,h)=>grad(y,h,'#ffba74','#ff613b','#c92346');
 function bolt(x,y,r=7){
  oval(x,y,r,r,gold(y-r,r*2),ink,2.4);oval(x-r*.25,y-r*.29,r*.38,r*.28,white,null)
 }
 function dish(){
  shape('M-42 -9Q0 0 42 -9L35 9Q0 23 -35 9Z',teal(-9,24));
  shape('M-43 -12Q0 -3 43 -12L40 -3Q0 8 -40 -3Z',gold(-11,17));
  bolt(-27,6,4);bolt(27,6,4)
 }
 // Mint chevrons draw attention to the actual collecting side. Coral
 // arrows point outwards, never to a particular place on the board.
 function intakeToy(isPlanet,t,small){
  const x=isPlanet?(small?-73:-90):-104;
  const y=isPlanet?-23:-46;
  turn(x,y,()=>{
   const k=isPlanet?(small?.96:.98):(small?1.69:1.1);
   c.scale(k,k);
   const bob=2.4*sin(4*t);
   oval(0,0,25,26,'#fff8a436',null);
   turn(0,bob,()=>{
    shape('M-11 -20H11V-6H21L0 16L-21 -6H-11Z',teal(-20,38),ink,3.5);
    shape('M-5 -13H5V-2H11L0 9L-11 -2H-5Z','#fffdbd',null);
    shape('M-7 -17H7',null,'#e1fff3',2)
   });
   const h=isPlanet?21:26;
   turn(0,h,()=>{
    shape('M-23 -4Q0 5 23 -4L20 5Q0 14 -20 5Z',teal(-5,15),ink,2.8);
    shape('M-18 0Q0 7 18 0',null,white,2)
   })
  })
 }
 function inlet(x,y,t,small){
  turn(x,y+(small?0:2.3*sin(5*t)),()=>{
   shape('M-15 -8L0 -1L15 -8V2L0 10L-15 2Z',teal(-8,18),ink,2.8);
   shape('M-11 -4L0 2L11 -4',null,white,2)
  })
 }
 function outlet(x,y,angle,small){
  turn(x,y,()=>{
   if(small)c.scale(1.18,1.18);
   shape('M-16 -7H-3V-15L18 0L-3 15V7H-16Z',red(-14,28),ink,3);
   shape('M-11 -2H1V-8L11 0L1 8V2H-11Z',white,null)
  },angle)
 }
 function sparkle(p,x,y){
  if(!(p.pulse>0))return;
  const out=p.travel===1,z=1-p.pulse;
  for(let i=0;i<6;i++){
   const a=i*PI/3+.36*z,r=out?36+28*z:39+16*p.pulse;
   gleam(x+cos(a)*r,y+sin(a)*r,(out?.95:.7)*p.pulse)
  }
 }
 function trail(p,x,y){
  if(!(p.travel>0&&p.travel<1))return;
  for(let i=1;i<=6;i++){
   const u=p.travel-(p.type===planet?.028:.046)*i;
   if(u<0)break;
   const a=p.type===planet?1.25*tau*u*(1.45-.45*u):PI*smooth(u);
   const r=p.type===planet?90:104;
   oval(x-r*cos(a),y-r*sin(a),8-i,8-i,i%2?'#ffe074':white,'#ec9134',1.5)
  }
 }
 function showtime(p,t){
  if(!p.celebrate)return;
  const z=1-p.pulse;
  // Behind the moving ball, bounded to nearby machine space.
  if(p.show==='boat'&&p.y<690){
   turn(-74+148*z,54+2*sin(8*t),()=>{
    shape('M-31 0H31L20 14H-20Z',red(0,15));
    shape('M0 0V-28L22 -6H0',gold(-28,22));
    shape('M-34 14Q-24 22 -13 14Q0 22 13 14Q24 22 34 14',null,'#35cac0',4);
    if(p.duet)gleam(-20,-14,.8)
   },.06*sin(7*t));
   return
  }
  if(!(p.pulse>0))return;
  c.save();c.globalAlpha*=Math.min(1,p.pulse*1.55);
  if(p.show==='meteor'){
   for(let j=0;j<(p.duet?4:2);j++){
    const x=-68+41*j-39*z,y=-Math.min(p.y-210,145)+46*z-20*(j%2);
    turn(x,y,()=>{
     shape('M-3 -4L29 -21L4 4Z','#ffae4f',null);gleam(0,0,.76+.12*sin(5*t+j))
    })
   }
  }else if(p.show==='spark'){
   for(let side of (p.duet?[-1,1]:[-1])){
    if(p.x+side*p.dir*68<64||p.x+side*p.dir*68>1472)continue;
    const x=side*68;
    for(let j=0;j<8;j++){
     const a=PI*j/4,r=12+43*z;
     turn(x+cos(a)*r,-p.offset-9+r*sin(a)+13*z*z,()=>{
      oval(0,0,7,3.8,[white,'#ff8c6e','#3ee5d4','#ffd044'][j%4],ink,1.5)
     },a)
    }
   }
  }
  c.restore()
 }
 function smile(){
  for(const i of [-1,1]){
   oval(13*i,-2,4,6,ink,null);oval(13*i-1,-4,1.5,2,white,null);
   oval(21*i,6,5.5,3.5,'#ff7585',null)
  }
  shape('M-6 5Q0 14 6 5',null,ink,3)
 }
 function gleam(x,y,z){
  turn(x,y,()=>{c.scale(z,z);shape('M0 -13Q2 -2 10 0Q2 2 0 13Q-2 2 -10 0Q-2 -2 0 -13Z',white,'#ffc533',2)})
 }
 return {turn,grad,shape,oval,gold,teal,red,bolt,dish,inlet,intakeToy,outlet,sparkle,trail,showtime,smile,gleam}
}
parts[bridge]=(c,p,t,small)=>{
 const {turn,shape,oval,gold,teal,red,bolt,dish,inlet,intakeToy,outlet,sparkle,trail,showtime}=studio(c);
 const q=smooth(p.travel||0),a=PI*q;
 turn(0,0,()=>{
  if(!small){
   c.save();c.globalAlpha*=.65;c.setLineDash([6,11]);
   shape('M-103 -40A103 103 0 0 1 103 -40',null,'#fff8bd',5);c.restore()
  }
  shape('M-112 -10H112L98 22H-98Z',red(-11,35),ink,4);
  for(let i=-90;i<=90;i+=45)turn(i,3,()=>shape('M-15 -6H15L0 8Z','#8e2142',ink,2));
  shape('M-122 -14H122L118 -3H-118Z',gold(-13,12));
  for(const d of [-1,1])turn(104*d,0,()=>{
   shape('M-11 -28H11L16 33H-16Z',teal(-25,61));
   shape('M-16 26H16L21 38H-21Z',gold(24,17));bolt(0,1)
  });
  turn(0,-6,()=>{
   turn(0,0,()=>shape('M-108 -7L14 -13L10 13L-108 8Z',gold(-13,26),ink,3),a);
   turn(-104*cos(a),-104*sin(a),dish)
  });
  oval(0,-6,28,28,teal(-33,56),ink,4);
  turn(0,-6,()=>{
   for(let i=0;i<8;i++){c.rotate(PI/4);shape('M-4 -24H4L5 -16H-5Z',gold(-24,8),ink,1.8)}
   oval(0,0,18,18,gold(-18,36));bolt(0,0,9)
  },a);
  if(!p.used)intakeToy(false,t,small);
  outlet(58,-24,-.12,small);
  trail(p,0,-44);
  sparkle(p,-104*cos(a),-44-104*sin(a));
  showtime(p,t)
 },0,p.dir)
};
parts[planet]=(c,p,t,small)=>{
 const {turn,grad,shape,oval,gold,inlet,intakeToy,outlet,sparkle,trail,showtime,smile,gleam}=studio(c);
 turn(0,0,()=>{
  if(!small){
   c.save();c.globalAlpha*=.62;c.setLineDash([5,13]);
   oval(0,0,90,90,null,'#ffe590',4);c.restore()
  }
  turn(0,0,()=>oval(0,0,83,20,null,ink,13),-.32);
  turn(0,0,()=>oval(0,0,83,20,null,gold(-18,38),7),-.32);
  oval(0,0,55,55,grad(-55,110,'#ffc3ff','#c378ff','#6741be'),ink,4);
  shape('M-45 -22Q-26 -51 7 -43M19 -40L25 -37',null,'#ffecff',5);
  shape('M-42 24Q0 67 44 11Q35 47 0 51Q-29 52 -42 24Z','#553baa',null);
  turn(0,-9,smile);
  turn(0,0,()=>{
   shape('M-83 0C-83 30 83 30 83 0',null,ink,13);
   shape('M-83 0C-83 30 83 30 83 0',null,gold(1,20),7);
   shape('M-71 10Q-57 17 -23 19',null,white,2.3)
  },-.32);
  const theta=t*1.32;
  turn(68*cos(theta),68*sin(theta),()=>gleam(0,0,.9+.16*sin(t*4)));
  if(!p.used)intakeToy(true,t,small);
  outlet(40,-65,-.08,small);
  trail(p,0,0);
  sparkle(p,p.travel===1?0:-90,p.travel===1?-90:0);
  showtime(p,t)
 },0,p.dir)
};
parts[rocket]=(c,p,t,small)=>{
 const {turn,grad,shape,oval,gold,teal,red,bolt,dish,inlet,intakeToy,outlet,sparkle,trail,showtime,smile,gleam}=studio(c);
 const r=p.offset||0;
 turn(0,0,()=>{
  if(!small&&r>55){
    c.save();c.setLineDash([8,13]);c.strokeStyle='#fffbda';c.lineWidth=3;c.beginPath();
    for(const dx of [-24,24]){c.moveTo(dx,38);c.lineTo(dx,73-r)}
    c.stroke();c.restore()
  }
  shape('M-57 60L-45 39H45L57 60Z',teal(39,21),ink,4);
  shape('M-51 40H51V51H-51Z',gold(39,15));bolt(-40,46,4);bolt(40,46,4);
  turn(0,-r,()=>{
   if(r>9){
    turn(0,31,()=>{
     c.scale(1,.81+.17*sin(t*29));shape('M-16 0Q-28 31 0 65Q28 31 16 0Z',red(0,65));
     shape('M-10 1Q-14 23 0 47Q14 23 10 1Z','#ffea4c',null);
     shape('M-3 0L0 31L4 0Z',white,null)
    });
    gleam(-26,62,.6);gleam(21,73,.52)
   }
   for(const d of [-1,1])turn(0,0,()=>shape('M19 -17Q52 -4 47 38L19 21Z',red(-12,48)),0,d);
   shape('M-17 17H17L23 34H-23Z',gold(17,17));
   shape('M-28 -17Q-37 -5 -21 24H21Q37 -5 28 -17Z',grad(-43,67,'#fffdd6','#ffefcf','#d2af8d'),ink,4);
   turn(0,-15,dish);oval(0,2,22,21,gold(-19,42));oval(0,2,17,16,teal(-14,32),ink,2);
   turn(0,1,()=>{c.scale(.59,.63);smile()});
   if(!p.used)inlet(0,-46,t,small);
   outlet(46,-20,-.18,small)
  });
  sparkle(p,0,-53-r);
  showtime(p,t)
 },0,p.dir)
};
})();


