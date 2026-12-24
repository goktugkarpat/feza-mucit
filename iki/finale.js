// Yıldız Ekspresi · ten workshops, one last whistle.
// All clocks come from the game. No requests, timers, physics or pointer listeners.
(()=>{
 'use strict';
 const {PI,sin,cos,abs,min,max}=Math,TAU=2*PI;
 const ink='#441c24',navy='#151c47',cream='#fff4bb',gold='#ffbd27',red='#e13636',mint='#20d2c0',sky='#58dfff';
 const sat=x=>min(1,max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
 const swatches=[mint,'#ef566e',gold,sky,'#ee82bb','#ff9350','#a0e254','#987eff'];
 const library=new Map();
 let c,art;
 function stage(x,y,rot,paint,s=1,sy=s){
  c.save();c.translate(x,y);if(rot)c.rotate(rot);
  if(s!==1||sy!==1)c.scale(s,sy);paint();c.restore()
 }
 function opacity(a,paint){
  if(!(a>0))return;
  c.save();c.globalAlpha*=sat(a);paint();c.restore()
 }
 function P(d,f,s,w){
  let p=library.get(d);
  if(!p){p=new Path2D(d);library.set(d,p)}
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.lineWidth=w||3;c.strokeStyle=s;c.stroke(p)}
 }
 function line(d,s,w){P(d,null,s,w)}
 function paint(f,s,w){
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w||3;c.stroke()}
 }
 function E(x,y,w,h,...a){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);paint(...a)}
 function D(x,y,r,...a){E(x,y,r,r,...a)}
 function R(x,y,w,h,r,...a){c.beginPath();c.roundRect(x,y,w,h,r);paint(...a)}
 function L(x,y,a,b,s,w){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);paint(null,s,w)}
 function grad(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((u,i)=>g.addColorStop(i/(colors.length-1),u));return g
 }
 const brass=(y,h)=>grad(y,h,'#fffab7','#ffd353','#c15b12','#ffb330','#8d360e');
 const enamel=(color,y,h)=>grad(y,h,'#ffebac',color,color,'#52243a');
 const cherry=(y,h)=>grad(y,h,'#ffce72','#ff5842','#d91826','#741131');
 const lagoon=(y,h)=>grad(y,h,'#a4ffec','#20ccc7','#078790','#043854');
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,1,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function bolt(x,y,r=5){
  D(x,y,r,brass(y-r,2*r),ink,2);L(x-r*.43,y+r*.25,x+r*.43,y-r*.25,'#804119',1.6)
 }
 function star(x,y,r,f=gold,s=ink,rot=0){
  c.beginPath();
  for(let i=0;i<10;i++){
   const l=i%2?r*.525:r,a=PI*i/5+rot;c.lineTo(x+sin(a)*l,y-cos(a)*l)
  }
  c.closePath();paint(f,s,min(4,r*.13))
 }
 function glint(x,y,r,f=cream){
  if(r<.6)return;
  c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.22,y-r*.2);
  c.lineTo(x+r*.72,y);c.lineTo(x+r*.2,y+r*.2);c.lineTo(x,y+r);
  c.lineTo(x-r*.2,y+r*.2);c.lineTo(x-r*.72,y);c.lineTo(x-r*.2,y-r*.2);
  c.closePath();paint(f)
 }
 function sheet(w,h,fn){
  const img=document.createElement('canvas');img.width=w;img.height=h;
  const prev=c;
  c=img.getContext('2d',{willReadFrequently:true});c.lineCap=c.lineJoin='round';
  fn();c=prev;return img
 }
 function skyPaint(){
  c.fillStyle=grad(0,396,'#132752','#383572','#884082','#ee7867','#ffca75','#ffedad');
  c.fillRect(0,0,1536,417);
  glow(716,347,533,'#ffe85ac9');
  glow(260,83,207,'#309bb562');
  glow(1240,48,222,'#851c7580');
  // Yıldız haritası.
  for(let i=0;i<100;i++){
   const x=54+((19217*i)%1421),y=13+((77*i+i*i*41)%251);
   const r=.7+1.1*(1+sin(4.7*i));
   D(x,y,r,i%4?'#fff6c989':'#ffffef');
   if(i%13===0)glint(x,y,r*3.6)
  }
  glow(232,117,94,'#ffc4486b');
  stage(232,117,-.47,()=>{
   P('M-14 -46C-42 -4 -6 34 42 21C20 65 -55 55 -49 -6Q-44 -39 -14 -46Z',
    grad(-46,92,'#fffcd0','#ffe476','#fa9138'),'#fed783',2);
   star(17,-12,11,cream,null,.3)
  });
  for(let i=0;i<13;i++){
   const x=(1439*i)%1536,y=172+75*sin(31*i)+37*cos(i);
   stage(x,y,0,()=>{
    P('M-141 10Q-139 -3 -87 -5Q-52 -24 -26 -13Q-1 -48 35 -18Q61 -20 70 -6Q116 -8 142 7Z',grad(-35,45,'#a64e915a','#ffaf856e'));
    pathBrush()
   },.41+.18*(i%5),.46+.28*cos(i*.8))
  }
  // Warm mountain rims give way to cooler ridges as they approach the window.
  for(let layer=0;layer<3;layer++){
   c.beginPath();c.moveTo(-20,452);
   for(let x=-20;x<1581;x+=27){
    const z=x*.013+layer*2;
    const y=289+layer*35+44*cos(z)+13*cos(2.3*z)+8*sin(x*2.1)-68*abs(x-768)/766;
    c.lineTo(x,y)
   }
   c.lineTo(1581,452);c.closePath();
   paint(['#b8687f','#705083','#3d346a'][layer],'#fec4935c',3)
  }
  for(let j=0;j<5;j++){
   const x=70+j*365;
   glow(x,361,127,'#ff996b63')
  }
 }
 function pathBrush(){
  P('M-142 9L-36 5L110 7L3 11Z','#ffdb9c9f');
  P('M-100 17L22 14L-67 18Z','#ffdb9c6f')
 }
 function poleFlag(x,y,color){
  L(x,y+19,x,y-40,navy,3);
  stage(x,y-40,0,()=>P('M0 0Q13 11 38 1L32 14L36 23Q13 29 0 18Z',color,navy,1.8))
 }
 function windows(x,y,num,w=11,h=19,space=17){
  for(let j=0;j<num;j++){
   const u=x+j*space;
   R(u,y,w,h,w*.48,navy);
   R(u+2,y+2,w-4,h-4,w*.4,j%3===1?'#ffad45':'#ffe3a1')
  }
 }
 function town(){
  // Clockmakers, orchards, the big top and the observatory share the lakefront.
  for(let i=0;i<37;i++){
   const x=i*43,h=54+29*sin(3*i)+16*cos(i);
   stage(x,393-h,0,()=>{
    R(0,0,49,h+40,3,i%2?'#554366':'#6e455d');
    P('M-6 2L14 -17H36L53 2Z','#392952');
    windows(8,7,3,7,13,13)
   })
  }
  stage(143,343,0,()=>{
   for(const x of [-74,49]){
    R(x,-86,28,148,3,'#734150',navy);
    R(x-4,-92,36,11,2,copperRoof(),navy);
    for(let j=0;j<3;j++)E(x+19+j*5,-110-j*9,11+j*6,11+j*3,'#e8d5d958')
   }
   P('M-106 56V-28L-40 -55V-31L27 -62V-23L94 -52V56Z','#6a3d5a',navy);
   windows(-90,-15,10)
  });
  stage(349,318,0,()=>{
   R(-37,-63,74,151,4,'#bf6240',navy);
   P('M-48 -62Q-23 -94 0 -141Q27 -93 47 -62Z',grad(-139,80,'#309b95','#254066'),navy);
   D(0,-138,6,gold);
   R(-40,-66,80,10,3,brass(-66,10),navy);
   D(0,-22,33,navy);D(0,-22,29,brass(-51,58));D(0,-22,23,cream);
   for(let k=0;k<12;k++)D(19*sin(k*PI/6),-22+19*cos(k*PI/6),1.6,ink);
   line('M0 -38V-22L13 -17',navy,4);windows(-25,19,3,11,29,19)
  });
  stage(556,352,0,()=>{
   poleFlag(0,-81,red);
   R(-84,9,168,58,3,'#c52335',navy);
   P('M-104 11Q-35 -32 0 -87Q35 -32 104 11Z',cherry(-92,103),navy);
   P('M-78 10Q-28 -34 0 -86L-29 10ZM78 10Q28 -34 0 -86L29 10Z',cream);
   R(-20,10,40,49,19,navy);
   for(let k=0;k<16;k++)D(-90+k*12,11,3.4,cream)
  });
  stage(882,353,0,()=>{
   R(-75,0,150,58,5,'#845983',navy);windows(-57,7,6,12,22,20);
   P('M-68 -4C-58 -122 58 -119 68 -4Z',lagoon(-92,92),navy);
   P('M-18 -2Q-14 -85 4 -87Q19 -62 19 -2Z','#113958');
   stage(0,-59,-.46,()=>{
    R(-9,-14,99,30,6,brass(-14,30),ink);
    R(69,-21,29,43,6,lagoon(-21,43),ink)
   });
   R(-77,-7,154,13,5,brass(-7,13),navy)
  });
  stage(1093,337,0,()=>{
   for(const s of [-1,1]){
    R(s*53-26,-55,52,125,3,'#804466',navy);
    R(s*53-29,-62,58,12,1,'#f09c39',navy);
    poleFlag(s*53,-87,tealFlag());
    P(s===1?'M23 -60L53 -110L84 -60Z':'M-23 -60L-53 -110L-84 -60Z',cherry(-110,50),navy);
    windows(s*53-17,-40,2)
   }
   R(-31,-13,62,81,2,'#87576a',navy);R(-20,8,40,62,20,navy)
  });
  stage(1282,303,0,()=>{
   R(-73,-113,29,194,4,'#50456a',navy);R(-73,-120,90,12,4,'#ca7441',navy);
   for(let i=0;i<6;i++)L(-71,22*i-105,-47,22*i-87,gold,3);
   R(-43,8,89,56,5,'#a04741',navy)
  });
  for(let i=0;i<81;i++){
   const x=i*20,y=392+10*sin(i*8);
   E(x,y,27,24+18*sin(i*1.8),'#152e49');
   if(i%4===0){glow(x,y,30,'#ffa04a70');D(x,y,4,cream)}
  }
  c.fillStyle=grad(397,280,'#df7770','#653e73','#15426c','#0a2349');
  c.fillRect(0,397,1536,300);
  for(let k=0;k<460;k++){
   const x=(k*811)%1536,y=401+(k*433)%273;
   L(x,y,x+4+34*abs(sin(k*4)),y,k%7?'#ffc9a352':'#ffe7a1b6',1.7)
  }
  for(let k=0;k<17;k++){
   const x=63+89*k;
   L(x,385,x,414,navy,5);D(x,383,6,cream);glow(x,384,17,'#ffda6898');
   L(x,396,x,426,'#ffe18c80',3)
  }
 }
 function copperRoof(){return '#e19747'}
 function tealFlag(){return '#04d0b5'}
 function rails(){
  for(let h=0;h<10;h++){
   stage(36+h*166,586,0,()=>{
    P('M-84 -43H84V92H59V32C59 -43 -59 -43 -59 32V92H-84Z',grad(-43,140,'#bb6142','#713451','#291e44'),navy,3);
    line('M-65 82V28C-65 -52 65 -52 65 28V82','#da803f',5);
    line('M-56 82V29C-56 -37 56 -37 56 29V82','#321934',5);
    R(-97,-25,30,63,5,'#8b4b4c',navy);
    R(-104,20,43,16,2,brass(20,16),navy);D(-83,3,9,cream);
    glow(-83,4,38,'#ffb844b3');
    P('M-15 -31H15L11 -8H-11Z',brass(-33,25),navy);
    bolt(0,-21)
   })
  }
  R(-4,547,1544,20,4,'#6b3125',ink);
  for(let x=0;x<1537;x+=38){
   R(x,544,33,15,2,grad(544,15,'#e29141','#a94220'),ink);bolt(x+14,552,3)
  }
  R(-8,534,1556,12,3,brass(534,12),ink);
  R(-8,562,1556,8,3,'#764051',ink);
  L(0,564,1536,564,'#f3ae4f',2)
 }
 function wheel(){
  c.translate(36,36);
  D(0,0,33,grad(-34,69,'#f2ddc1','#63304a','#1a1733'),ink);
  D(0,0,27,cherry(-28,56),ink);D(0,0,20,'#562033',ink,1.5);
  for(let j=0;j<8;j++){
   c.rotate(PI/4);L(0,3,0,20,'#f6832d',5);D(0,24,1.8,cream)
  }
  bolt(0,0,10)
 }
 function locomotive(){
  c.translate(-1120,-298);
  // Coal tender and illuminated engineer cab.
  R(1139,371,135,105,8,'#5a1c23',ink);
  R(1150,331,144,134,10,lagoon(330,134),ink,5);
  R(1165,340,115,114,17,brass(340,114),ink,4);
  R(1171,346,103,104,13,'#4d2020',ink);
  glow(1223,390,80,'#ffb432d4');
  P('M1138 343Q1153 308 1218 309Q1275 309 1306 343Z',cherry(308,36),ink,4);
  R(1137,337,170,14,7,brass(337,14),ink);
  for(let k=0;k<5;k++)bolt(1151+35*k,344,3.7);
  // Steam dome, flared smokestack, skirt and nose.
  R(1291,353,41,49,19,brass(353,49),ink);
  D(1311,350,9,red,ink);
  P('M1351 319H1413L1400 348V389H1367V348Z',grad(319,68,'#cb4531','#913729','#482d36'),ink,4);
  R(1342,311,81,17,8,brass(311,17),ink);
  R(1358,344,50,11,5,brass(344,11),ink);
  R(1261,375,166,97,34,lagoon(375,97),ink,5);
  R(1297,390,110,9,4,'#9bfff576');
  for(const x of [1301,1355,1398])R(x,373,12,99,4,brass(373,99),ink,2.2);
  E(1420,423,22,49,brass(375,96),ink);
  E(1423,423,17,39,'#862d24',ink);
  R(1408,363,34,28,11,brass(362,27),ink);
  D(1438,376,14,cream,ink);glow(1439,376,36,'#ffec56a8');
  R(1139,448,290,46,11,cherry(448,46),ink,4);
  R(1135,470,313,17,7,brass(470,17),ink);
  P('M1409 488H1444L1471 523H1419Z',cherry(489,37),ink);
  line('M1434 495L1450 516M1423 495L1434 516',cream,4);
  for(let i=0;i<13;i++)bolt(1150+i*23,478,3.5);
  R(1150,442,141,18,7,brass(442,21),ink);
  D(1220,463,25,brass(438,50),ink);D(1220,463,19,'#007580',ink);
  star(1220,462,14)
 }
 function wagonBed(){
  c.translate(-74,-428);
  R(114,476,1056,14,7,'#682637',ink);
  for(let k=0;k<10;k++){
   const x=155+103*k;
   const q=window.TEMA2?.[k],col=q?(k===3||k===8?q.ton2:q.ton):[red,'#10839e',copper(),mint,'#9a64e5'][k%5];
   R(x-47,445,94,56,11,enamel(col,445,56),ink,4);
   R(x-49,442,98,11,4,brass(442,11),ink,2.7);
   R(x-44,486,88,9,3,brass(486,9),ink,2.3);
   R(x-39,458,78,24,8,'#50221a7a',ink,2);
   L(x-30,467,x+30,467,'#ffc95d',3);
   L(x-30,473,x+30,473,'#ffc95d',3);
   D(x,470,17,brass(453,34),ink);
   D(x,470,13,'#7a2823',ink,2);
   star(x,470,11.5,cream,null);
   for(const j of [-1,1])bolt(x+j*32,470,4.3)
  }
 }
 function copper(){return '#e3862e'}
 function launch(age){
  const flight=sat((age-3.56)/1.78);
  if(flight===1)return;
  if(flight>0||art.flight!==0){
   // Keep the plume together with the rocket as it crosses the top clip.
   const stage=c;
   c=art.rocket.getContext('2d');
   c.save();c.clearRect(0,0,112,272);c.translate(56,136);
   if(flight>0){
    const len=41+8*cos(62*age);
    E(0,13+len/2,16,len/2,gold);
    E(0,13+len/4,10,len/4,cream);
    glow(0,18,49,'#ffdf839c');
    for(let i=0;i<4;i++) {
     const f=(age*2.7+i/4)%1;
     opacity(.6*(1-f),()=>E(8*sin(i*4),33+72*f,5+21*f,7+9*f,'#ffdfae'))
    }
   }
   P('M-24 -15L-37 13V-23L-18 -44M24 -15L37 13V-23L18 -44',red,navy);
   P('M-25 13V-55Q-19 -105 0 -128Q19 -105 25 -55V13Z',cream,navy);
   P('M-21 -82Q-10 -115 0 -128Q10 -115 21 -82Z',red,navy);
   D(0,-52,15,sky,navy);D(-5,-57,4,cream);
   R(-25,4,50,9,2,red,navy);
   c.restore();c=stage;
   art.flight=flight
  }
  c.drawImage(art.rocket,1226,167-390*flight**2)
 }
 function rim(){
  c.translate(256,0);
  // Continue the velvet folds past the wings on wide screens.
  for(const s of [1,-1]){
   stage(s>0?0:1536,0,0,()=>{
    for(let x=-280;x<0;x+=70){
     const g=c.createLinearGradient(x,0,x+70,0);
     g.addColorStop(0,'#580e2b');g.addColorStop(.4,'#aa192a');g.addColorStop(1,'#580e2b');
     R(x,0,71,672,0,g)
    }
    L(-255,419,0,419,ink,24);L(-255,419,0,419,brass(409,20),18)
   },s,1)
  }
  const fabric=grad(0,666,'#821435','#ef482f','#761535','#331038');
  for(const s of [1,-1]){
   stage(s>0?0:1536,0,0,()=>{
    P('M-4 -4H172Q131 106 64 139Q103 237 28 426L57 670H-3Z',fabric,ink);
    line('M18 412Q85 181 10 50M13 19Q67 71 148 3M19 436L31 662','#590d30',14);
    line('M28 426Q107 222 61 134Q121 113 167 -3M27 431L56 670',gold,5);
    R(-15,407,54,24,6,brass(407,24),ink);
    D(40,419,10,brass(409,20),ink);line('M42 427Q62 435 48 465',gold,4);D(48,470,9,gold,ink);
    pathRope()
   },s,1)
  }
  R(-260,0,2056,15,5,brass(0,15),ink);
  R(-260,655,2056,17,6,brass(655,17),ink);
  for(let x=-201;x<1792;x+=121){bolt(x,8,4);bolt(x,663,4)}
 }
 function pathRope(){
  line('M64 0Q220 117 469 1',navy,5);line('M64 0Q220 117 469 1','#ffcd59',2);
  for(let i=0;i<11;i++){
   const u=(i+1)/12,x=64*(1-u)**2+440*(1-u)*u+469*u*u,y=234*(1-u)*u+u*u;
   D(x,y+7,7,swatches[i%4],ink,1.5);D(x-2,y+5,2.5,cream);glow(x,y+9,19,'#ffcd5885')
  }
 }
 function emblem(){
  c.translate(312,181);
  glow(0,0,207,'#ffbb41ba');
  for(const d of [-1,1]){
   stage(0,0,0,()=>{
    for(let j=0;j<4;j++){
     stage(79,10+j*19,-.03-.06*j,()=>{
      P('M0 -34Q104 -34 182 -92Q151 -14 81 -11Q43 11 0 9Z',brass(-82,101),ink,4);
      line('M27 -19Q97 -23 150 -60','#ffed91',4)
     },1-.093*j)
    }
   },d,1)
  }
  D(0,0,131,ink);D(0,0,126,brass(-126,252),ink);D(0,0,111,navy,ink);
  D(0,0,106,grad(-110,218,'#07caad','#107392','#17224e'),ink);
  star(0,-4,102,'#4bebd230','#f9f9b547');
  for(let i=0;i<30;i++){
   const u=i*TAU/30;
   D(118*sin(u),118*cos(u),4,i%3?'#ffd970':'#fffcdd','#8a3614',1.6)
  }
  // Ten jewels across the ribbon, one for each workshop.
  for(let s of [-1,1]){
   stage(0,0,0,()=>{
    P('M94 86L221 61L194 106L224 132L103 146Z',cherry(67,86),ink,4);
    P('M156 114L107 145L115 100Z','#9a2237',ink);
   },s,1)
  }
  P('M-157 69Q0 105 157 69L160 128Q0 170 -160 128Z',cherry(76,80),ink,5);
  line('M-151 78Q0 113 151 78M-153 119Q0 160 153 119',gold,3);
  for(let i=0;i<10;i++){
   const q=i%5,x=(i<5?-1:1)*(62+20*q),y=117-2.7*q;
   star(x,y,9.3,cream,null)
  }
  // Number hand-lettered so it reads the same on every device.
  for(const [f,d] of [[ink,16],[cream,10]]){
   line('M-7 105H-25L-27 118Q-7 113 -7 125Q-8 138 -29 133',f,d);
   E(17,120,11,16,null,f,d)
  }
 }
 const parts=[
  ['back',1536,672,()=>{skyPaint();town();rails()}],
  ['rim',2048,672,rim],
  ['loco',368,242,locomotive],
  ['cars',1110,95,wagonBed],
  ['wheel',72,72,wheel],
  ['rocket',112,272,()=>{}],
  ['seat',72,72,()=>star(36,36,31,brass(5,62),ink)],
  ['medallion',624,362,emblem]
 ];
 function buildPart(){
  if(!art)art={};
  const [key,w,h,draw]=parts.shift();
  art[key]=sheet(w,h,draw);
 }
 // ---- boyalı Yıldız Ekspresi: resimler hazırsa bütün sahne onlarla kurulur, değilse eski çizim oynar ----
 const RES=['sahne','kopru','perde','vagonbos','amblem','loko','teker','duman','roket','yildiz','havai','havai_m','havai_p','flama','flama_sari','flama_yesil','flama_mavi','balon','balon_sari','balon_mavi','balon_pembe'];
 const boyali=()=>!!window.KT&&KT.hepsi(RES);
 const TREN=['loko','teker','duman'],trenVar=()=>!!window.KT&&KT.hepsi(TREN);
 const B=(ad,x,y,w,r=0,a=1,sx=1,sy=1)=>KT.bas(c,ad,x,y,w,r,a,sx,sy);
 const VB={W:925,H:501,x:[257,735],y:405,r:95};   // boş vagon resminde tekerlekler
 const AM=[.502,.494];                              // amblemde boş göbeğin ortası
 // Lokomotif: sol üst köşesi (x,y), genişliği w; tekerlekler ve biyel kolu aci kadar döner.
 function lokomotif2(x,y,w,aci){
  const k=w/903,ty=473,tr=98,tek=[182,397,596];
  c.save();c.translate(x,y);c.scale(k,k);c.drawImage(KT.al('loko'),0,0,903,577);
  tek.forEach((u,j)=>stage(u,ty,aci+j*.4,()=>c.drawImage(KT.al('teker'),-tr,-tr,2*tr,2*tr)));
  const dx=40*cos(aci),dy=ty+40*sin(aci);
  L(tek[0]+dx,dy,tek[2]+dx,dy,'#43230f',27);L(tek[0]+dx,dy,tek[2]+dx,dy,brass2(dy-10,20),19);
  for(const u of tek){D(u+dx,dy,17,'#43230f');D(u+dx,dy,12.5,'#e9b84e');D(u+dx-3.5,dy-4,4.5,'#fff6cf')}
  c.restore()
 }
 const brass2=(y,h)=>grad(y,h,'#fff0b4','#d9a23c','#7d4c14');
 // Duman çıktığı yerde kalır, büyüyerek yükselir. yer(yaş): bacanın o andaki yeri
 function duman2(t,yer,b,om=1.9,sn=13){
  const j0=Math.floor(t*sn);
  for(let i=Math.ceil(om*sn);i>=0;i--){
   const j=j0-i,yas=t-j/sn;if(j<0||yas>om)continue;
   const u=yas/om,q=1-(1-u)**3,[x,y]=yer(yas);
   B('duman',x+b*.2*sin(j*12.9)*u-14*u,y-b*1.15*q,b*(.34+.85*q),sin(j*12.9)*.25+yas*.1,min(1,yas*9)*(1-u)**1.1*.95,j%2?1:-1,.86+.14*cos(j*5))
  }
 }
 function perde2(t,acik){   // acik 0: kadife bütün sahneyi örter, 1: iki yana toplanmış
  const im=KT.al('perde'),h=692,w=196+660*(1-acik);
  for(const s of[1,-1])stage(s>0?-82:1618,0,0,()=>{
   for(let j=3;j>0;j--)c.drawImage(im,-j*122,-2,196,h);   // geniş ekranda kenar da kadife kalsın
   c.save();c.transform(1,0,.012*sin(t*1.1),1,0,0);c.drawImage(im,0,-2,w,h);c.restore()
  },s,1);
  // tepeden sarkan flamalar ve ışıklar
  const F=['flama','flama_sari','flama_yesil','flama_mavi'],yy=x=>14+46*abs(sin(x/256*PI));
  c.beginPath();for(let x=-448;x<=1984;x+=16)c.lineTo(x,yy(x));paint(null,'#3c1e0acc',8);c.beginPath();for(let x=-448;x<=1984;x+=16)c.lineTo(x,yy(x));paint(null,'#e2b566',4);
  for(let i=0;i<38;i++){const x=-416+i*64;if(i%4===3)KT.parilti(c,x,yy(x)+4,26+4*sin(t*2.4+i),'#ffe08a',.95);
   else{const im2=KT.al(F[i%4]),fw=50;stage(x,yy(x),.13*sin(t*2.6+i),()=>c.drawImage(im2,-fw/2,-3,fw,fw*im2.naturalHeight/im2.naturalWidth))}}
  R(-460,-6,2456,18,5,brass(-6,18),ink,3);R(-460,656,2456,18,6,brass(656,18),ink,3);
  for(let x=-443;x<1984;x+=121){bolt(x,3,4);bolt(x,665,4)}
 }
 function boyaliSahne(t,age,prize,tapped,distance,lift,jump){
  distance-=36;
  c.drawImage(KT.al('sahne'),-60,-44,1656,725);
  for(let i=0;i<9;i++)KT.parilti(c,150+i*157+30*sin(i*9),34+((i*71)%120),8+5*sin(t*1.6+i*2),'#fff3c4',.8);
  // roket
  const fl=sat((age-1.35)/1.75); // tren yetişmeden kalkar; bacadan çıkıyor gibi durmaz
  if(fl<1){
   const rx=1262,ry=360-560*fl**2;
   if(fl>0){for(let j=9;j>=0;j--){const u=j/10;B('duman',rx+20*sin(j*4)*u,ry+92+u*190,44+86*u,j,(1-u)*.9)}
    for(const[w,h,col]of[[24,64,'#ff7828'],[16,46,'#ffc43c'],[9,28,'#fffbd8']])stage(rx,ry+88+h*.45,0,()=>{const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(.5,col+'cc');g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,TAU);c.fill()},w,h*(1+.08*sin(t*26)))}
   B('roket',rx,ry,112)
  }
  skyShow(age,tapped);
  // balonlar gölün üstünde süzülür
  if(age>4.4)for(let j=0;j<9;j++){const u=((age-4.4-j*.62)/7.5);if(u<0)continue;const v=u%1,x=130+((j*367)%1280)+22*sin(t*1.3+j),y=640-v*760,w=58+j%3*12;
   stage(x,y,.09*sin(t*1.3+j+1),()=>{c.beginPath();c.moveTo(0,w*.58);c.quadraticCurveTo(8*sin(t*3+j),w,4*sin(t*2+j),w*1.5);paint(null,'#e8c27a',2);B(['balon','balon_sari','balon_mavi','balon_pembe'][j%4],0,0,w)})}
  // köprü
  {const im=KT.al('kopru'),h=158,w=h*im.naturalWidth/im.naturalHeight;for(let x=-70,j=0;x<1610;x+=w-2,j++)stage(x+w/2,526,0,()=>c.drawImage(im,-w/2,0,w,h),j%2?-1:1,1)}
  // tren
  stage(distance,0,0,()=>{
   duman2(t,yas=>{const a=age-yas,p=sat(a/3.95);return[1390+(-1477*(1-p)**1.74-36-distance),306]},64+20*jump);
   const vb=KT.al('vagonbos'),vw=112,k=vw/VB.W;
   for(let i=0;i<10;i++){
    const px=155+103*i;if(px+distance<-95)continue;
    const slot=px+distance,beat=sin(t*3+.61*i),u=sat((age-3.7-i*.075)/.56),v=sat((tapped-.049*(9-i))/.53),bump=max(sin(PI*u),sin(PI*v));
    const sy=446+1.8*beat-34*bump;
    if(i!==9||!lift)stage(px,sy,.05*beat+.12*bump,()=>prize(passenger(i),0,0,.78,t,true));
    else B('yildiz',px,452,66*min(1,lift*2),.12*beat);
    if(bump>.01)for(let j=0;j<3;j++)KT.parilti(c,px+(j-1)*40,sy-34-10*(j%2),16*bump);
    stage(px,537,0,()=>{c.scale(k,k);c.translate(-VB.W/2,-(VB.y+VB.r));c.drawImage(vb,0,0,VB.W,VB.H);
     for(const q of VB.x)stage(q,VB.y,slot/(VB.r*k)+q,()=>c.drawImage(KT.al('teker'),-VB.r,-VB.r,2*VB.r,2*VB.r))})
   }
   const speed=1-smooth((age-2.8)/1.1),bob=1.6*sin(t*14)*speed-6*jump;
   opacity(.5+.2*jump,()=>{const g=c.createLinearGradient(1420,0,1560,0);g.addColorStop(0,'#fff2a0');g.addColorStop(1,'#fff2a000');P('M1424 344L1560 306V424L1424 362Z',g)});
   lokomotif2(1112,304+bob,368,(distance+4)/40);
   KT.parilti(c,1424,352+bob,26,'#fff0a0',.9);
   if(window.songbird)window.songbird(c,1178,300+bob-14*jump,.7,t,jump>.05||speed>.5);
   if(age>5.25){const q=((age-5.25)*.5)%1;if(!KT.bas(c,'nota',1212+52*q,286-60*q,34,-.18+.2*sin(q*9),jump>.05?1:sin(PI*q))&&jump<=.05)glint(1212+52*q,286-60*q,12*sin(PI*q))}
  });
  // kanatlı amblem ve ortasına uçan onuncu ödül
  const enter=smooth((age-4.27)/.58),tj=sin(PI*sat(tapped/.64));
  if(enter>0){
   const im=KT.al('amblem'),w=580*enter*(1+.05*sin(PI*enter)+.045*tj),h=w*im.naturalHeight/im.naturalWidth;
   glow(768,170,300*enter,'#ffcf60c8');
   c.drawImage(im,768-w*AM[0],186-h*AM[1],w,h);
   for(let i=0;i<10;i++){const a=TAU*i/10+t*.2;KT.parilti(c,768+w*.195*sin(a),186-w*.195*cos(a),(10+7*sin(3*t+i*1.7))*enter)}
  }
  if(lift>0){
   const u=smooth(lift),from=1.8*sin(t*3+5.49)-30*sin(PI*sat(tapped/.53));
   const x=1046-278*u,y=446-266*u-106*sin(PI*u)-14*tj*u+from*(1-u);
   if(lift<1)for(let i=0;i<11;i++){const q=smooth(lift-i*.029);KT.parilti(c,1046-278*q+21*sin(3*i),446-266*q-106*sin(PI*q),18*(1-i/11))}
   prize(passenger(9),x,y,.78+u*(.55+.10*tj),t,true)
  }
  if(age>4.3)for(let j=0;j<34;j++){const h=80+(j*37)%70,y=((age-4.3)*h+(j*71)%700)%760-60,on=min(1,(age-4.3)*.8);if((age-4.3)*h<(j*71)%700-640)continue;
   KT.konfeti(c,(j*379)%1536+22*sin(t*1.6+j),y,8+j%3*2,j+t*(j%2?1.2:-1),swatches[j%8],j%7===3?2:j%4===1?1:0,cos(t*4+j*1.7),on*.95)}
  perde2(t,smooth((age-.4)/1.15))
 }
 window.primeTrain=function(){
  if(boyali())return;
  if(parts.length)buildPart()
 };
 function spin(x,y,r,a){
  stage(x,y,a,()=>c.drawImage(art.wheel,-r,-r,2*r,2*r))
 }
 function steam(t,power){
  for(let j=0;j<6;j++){
   const f=(t*1.06+j/6)%1,x=1380-109*f+12*sin(t*3+f*9)*f,y=312-132*f;
   opacity(.73*(1-f)**1.4,()=>D(x,y,8+32*f,'#ffeab8'))
  }
  if(power>0)for(let j=0;j<5;j++){
   const y=306-(53+9*j)*power,x=1375+31*sin(j*1.21)*power;
   opacity(power*.68,()=>D(x,y,9+11*power,cream))
  }
 }
 // Yolcular: on atölyenin beşinci makinelerinin oyuncakları (çizimler eski sıraya bağlı).
 const passenger=k=>window.LEVELS?.[k*5+4]?.eski??[9,19,29,39,49,59,69,79,89,99][k];
 function train(x,time,age,jump,tap,prize,takeoff){
  stage(x,0,0,()=>{
   steam(time,jump);
   c.drawImage(art.cars,74,428);
   for(let k=0;k<10;k++){
    const px=155+103*k;
    if(px+x<-95)continue;
    const slot=px+x;
    const beat=sin(time*3+.61*k);
    const u=sat((age-3.7-k*.075)/.56),v=sat((tap-.049*(9-k))/.53);
    const bump=max(sin(PI*u),sin(PI*v));
    if(bump>.01)glint(px,470,21*bump);
    const tilt=.05*beat+.12*bump;
    const sy=409+1.8*beat-30*bump;
    if(k!==9||!takeoff){
     stage(px,sy,tilt,()=>prize(passenger(k),0,0,.69,time,true))
    }else{
     stage(px,409,.12*beat,()=>c.drawImage(art.seat,-36,-36),min(1,takeoff*2))
    }
    for(const s of [-1,1])spin(px+27*s,514,22,slot/21)
   }
   const speed=1-smooth((age-2.8)/1.1),bob=2*sin(time*14)*speed-6*jump;
   c.drawImage(art.loco,1120,298+bob);
   for(const px of [1176,1257,1342,1410])spin(px,506,31,(x+4)/29);
   const dx=10*sin((x+4)/29),dy=10*cos((x+4)/29);
   L(1176+dx,506-dy,1342+dx,506-dy,ink,12);
   L(1176+dx,506-dy,1342+dx,506-dy,gold,6);
   for(const px of [1176,1257,1342])bolt(px+dx,506-dy,6);
   const y=399+bob-15*jump;
   if(age>3.3){
    const a=(age*.61)%1;
    opacity(.58*sin(PI*a),()=>D(1221,y,45+23*a,null,cream,3));
    glint(1270,y-37,6+5*sin(time*5))
   }
   if(window.songbird)window.songbird(c,1220,y,.78,time,jump>.05||speed>.5);
   if(age>5.25){
    const pulse=((age-5.25)*.5)%1;
    const note=(x,y,s)=>stage(x,y,-.18,()=>{
     line('M9 1V-34L30 -27',navy,10);line('M9 1V-34L30 -27',gold,6);
     E(0,0,11,9,cream,navy,3)
    },s);
    if(jump>.05)note(1284,324-28*jump,1);
    else opacity(sin(PI*pulse),()=>note(1245+52*pulse,315-50*pulse,.80));
   }
   opacity(.32+.19*jump,()=>P('M1443 366L1536 327V413L1443 382Z','#ffef7d'))
  })
 }
 function fireworks(x,y,r,u,col,variant){
  if(!(u>0&&u<1))return;
  if(window.KT&&KT.hepsi(['havai','havai_m','havai_p'])){
   if(u<.16){const h=(1-u/.16)*147;L(x,y+h,x,y+h+29,'#ffe9a866',3);KT.parilti(c,x,y+h,14);return}
   const v=(u-.16)/.84;KT.bas(c,['havai','havai_p','havai_m'][variant%3],x,y+30*v*v,r*2.9*(.12+.88*(1-(1-min(1,v*1.3))**3)),variant,min(1,v*9)*(1-v)**.9);return
  }
  const burn=sat((u-.16)/.84);
  if(u<.16){
   const h=(1-u/.16)*147;
   L(x,y+h,x,y+h+29,col,2);D(x,y+h,4,cream);return
  }
  const size=r*(1-(1-burn)**3);
  opacity((1-burn)**.8,()=>{
   glint(x,y,36*(1-burn)**4);
   for(let j=0;j<26;j++){
    const a=j/26*TAU+variant*.22;
    const amp=j%2?1:.61;
    const dx=cos(a)*size*amp,dy=sin(a)*size*amp;
    const h=burn*burn*56;
    const len=.60+burn*.37;
    const tone=j%3?col:cream;
    L(x+dx*len,y+dy*len+h,x+dx,y+dy+h,tone,j%2?3:2);
    D(x+dx,y+dy+h,2.2,tone)
   }
  })
 }
 function skyShow(age,tap){
  for(let i=0;i<5;i++){
   const starts=[.18,1.8,3.38,4.55,5.61],u=((age-starts[i])%7.8)/1.82;
   fireworks([1136,437,917,289,1258][i],[140,131,172,135,126][i],
    [88,100,81,96,94][i],u,[sky,'#ffcf3e','#ff7f9a','#fdb4ff',mint][i],i)
  }
  if(tap<2.2){
   fireworks(448,188,96,tap/1.45,gold,2);
   fireworks(1060,145,82,(tap-.32)/1.45,sky,7)
  }
 }
 function crown(time,age,lift,tap,prize){
  const enter=smooth((age-4.27)/.58),jump=sin(PI*sat(tap/.64));
  if(enter>0){
   const pop=.932*enter*(1+.05*sin(PI*enter)+.045*jump);
   stage(768,157,0,()=>{
    c.drawImage(art.medallion,-312,-181);
    for(let i=0;i<10;i++){
     const a=TAU*i/10,q=sin(3*time+i*1.7);
     glint(118*sin(a),-118*cos(a),9+8*q)
    }
   },pop)
  }
  if(lift>0){
   const u=smooth(lift);
   const from=1.8*sin(time*3+.61*9)-30*sin(PI*sat(tap/.53));
   const x=1082-314*u,y=409-258*u-106*sin(PI*u)-14*jump*u+from*(1-u);
   if(lift<1)for(let i=0;i<11;i++){
    const s=smooth(lift-i*.029);
    glint(1082-314*s+21*sin(3*i),409-258*s-106*sin(PI*s),8*(1-i/11))
   }
   prize(passenger(9),x,y,.69+u*(.70+.10*jump),time,true)
  }
 }
 // The early finale button carries the engine's red roof, brass stack and pistons.
 // It can appear before the stage exists, so the key never prepares the scenery.
 window.trainKey=function(ctx,x,y,t=0){
  const prev=c;c=ctx;
  c.save();c.translate(x,y);c.lineJoin=c.lineCap='round';
  if(trenVar()){
   duman2(t,yas=>[24-20*yas,-26],24,1.3,3.4);
   lokomotif2(-54,-31+.8*sin(t*12),108,t*3);
   c.restore();c=prev;return
  }
  const drive=t*6,bob=sin(drive)*1.2;
  for(let j=0;j<3;j++){
   const u=(t*.82+j/3)%1;
   opacity(.94*(1-smooth((u-.48)/.52)),()=>{
    D(24-29*u,-25-21*u+1.7*sin(TAU*u),3.1+4*u,cream)
   })
  }
  stage(0,bob,0,()=>{
   R(-39,-23,34,42,4,lagoon(-23,42),ink,3.4);
   R(-33,-19,22,20,4,grad(-19,20,cream,'#ffdf67'),ink,3);
   P('M-43 -23Q-39 -34 -21 -34Q-5 -34 1 -23Z',cherry(-34,12),ink,3.5);
   L(-41,-23,-1,-23,cream,3);
   R(0,-18,13,16,6,brass(-18,16),ink,3);
   P('M16 -22H34L30 -13V0H20V-13Z',red,ink,3);
   R(14,-27,22,7,3,brass(-27,7),ink,2.8);
   R(-9,-10,46,27,9,lagoon(-10,27),ink,3.5);
   R(18,-10,7,26,3,brass(-10,26),ink,2.3);
   D(37,1,7,gold,ink,3);D(38,0,3.4,cream);
   R(-42,11,84,10,4,brass(11,10),ink,3.4)
  });
  const dx=3.5*cos(drive),dy=3.5*sin(drive);
  for(let i=-1;i<=1;i++){
   const u=i*28;
   D(u,24,12,ink);D(u,24,8.6,cherry(15,18));
   D(u,24,4,gold)
  }
  L(-28+dx,24+dy,28+dx,24+dy,ink,6);
  L(-28+dx,24+dy,28+dx,24+dy,cream,3);
  c.restore();c=prev
 };
 window.grandFinale=function(ctx,t,age,treasureFn,tapped=Infinity){
  const yeni=boyali();if(!art)art={};
  if(!yeni)while(parts.length)buildPart();
  const fade=smooth(age/.48);
  c=ctx;
  if(yeni){   // tiyatro: perdeler kapalı gelir, sonra iki yana açılır; altta Feza'ya yer kalır
   const progress=sat(age/3.95),k=.92;
   c.save();c.lineJoin=c.lineCap='round';c.globalAlpha*=sat(age/.22);
   c.translate(768,148);c.scale(k,k);c.translate(-768,0);
   c.beginPath();c.rect(-450,-6,2436,680);c.clip();c.fillStyle=navy;c.fillRect(-450,0,2436,672);
   boyaliSahne(t,age,treasureFn,tapped,-1477*(1-progress)**1.74,sat((age-4.12)/1.13),max(sin(PI*sat(tapped/.75)),sin(PI*sat((age-3.79)/.72))));
   c.restore();return
  }
  if(fade===1)art.lead=null;
  if(fade<1){
   // Fade the entrance as one self-contained layer. No passengers are in view yet.
   if(!art.lead){
    const b=document.createElement('canvas');b.width=2048;b.height=672;
    art.lead=b.getContext('2d',{willReadFrequently:true})
   }
   c=art.lead;
   c.clearRect(0,0,2048,672)
  }
  c.save();
  if(c===ctx)c.translate(0,148);
  else c.translate(256,0);
  c.lineJoin=c.lineCap='round';
  c.beginPath();c.rect(-256,0,2048,672);c.clip();
  c.globalAlpha*=fade;
  c.fillStyle=navy;c.fillRect(-256,0,2048,672);
  c.drawImage(art.back,0,0);
  launch(age);
  skyShow(age,tapped);
  const progress=sat(age/3.95),distance=-1477*(1-progress)**1.74;
  const lift=sat((age-4.12)/1.13);
  const jump=max(sin(PI*sat(tapped/.75)),sin(PI*sat((age-3.79)/.72)));
  train(distance,t,age,jump,tapped,treasureFn,lift);
  crown(t,age,lift,tapped,treasureFn);
  c.drawImage(art.rim,-256,0);
  c.restore();
  if(c!==ctx){ctx.drawImage(c.canvas,-256,148);c=ctx}

 }
})();

