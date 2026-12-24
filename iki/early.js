// A delivery line, a percussion garden and a sky harbour. All coordinates
// below describe the nominal path, not checkpoints: the ball is never steered.
(function(){
'use strict';
const {abs,sqrt,sign,cos,sin,PI}=Math, G=760;
const B=(x,y,f)=>({kind:'earlyBelt',x,y,f}),
 D=(x,y,peak,f)=>({kind:'earlyDrum',x,y,peak,f}),
 S=(x,y,peak,f)=>({kind:'spring',x,y,peak,f}),
 L=(x,y,top,f)=>({kind:'earlyLift',x,y,top,f}),
 P=(x,y,out,top,f=0)=>({kind:'portal',x,y,out,top,f}),
 M=(x,y,top,f)=>({kind:'magnet',x,y,top,f}),
 W=(x,y,w,a=PI/2)=>({type:'ramp',x,y,w,h:30,angle:a});
// While aboard an elevator the carriage and marble share a smooth acceleration.
function travel(p){return Math.max(0,Math.min(p.rise,(p.base??p.y)-261))}
function drive(sim,b,dt,event){
 const p=sim.carriage;
 if(!p)return;
 const u=Math.min(1,(sim.time-p.at)/(.38+p.rise/450));
 p.y=p.base-p.rise*u*u*(3-2*u);b.y=p.y-32-p.h/2;
 if(u===1){
  sim.carriage=null;b.vx=p.speed;b.vy=0;b.spin=b.vx/32;event(p,'hit')
 }
 return true
}
// Misplaced launchers still bounce, but the marble never needs to leave the view.
function kick(y,strength){
 return -Math.min(strength,sqrt(2*G*Math.max(0,y-171)))
}
function after(sim,b,dt,event){
 if(b.vy<0){b.vy=kick(b.y,-b.vy);return}
 for(const p of sim.pieces){
  if(p.used||!p.type.startsWith('early'))continue;
  const surface=p.y-p.h/2-32;
  if(b.y<surface||b.y-surface>b.vy*dt+.01||abs(b.x-p.x)>p.w/2+6)continue;
  b.y=surface;
  if(p.type==='earlyLift'){
   p.rise=travel(p);
   // Keep the carriage underneath any fixed barrier spanning its path.
   for(const q of sim.pieces)if(q.type==='ramp'){
    const dx=q.angle?q.h:q.w,dy=q.angle?q.w:q.h;
    if(abs(q.x-p.x)<(p.w+dx)*.5){
     const bottom=q.y+dy*.5;
     if(bottom<b.y) p.rise=Math.min(p.rise,Math.max(0,b.y-bottom-b.r))
    }
   }
   p.base=p.y;p.used=true;p.at=sim.time;sim.carriage=p;
   b.vx=b.vy=b.spin=0;event(p,'magnet')
  }else{
   b.vx=p.speed;b.spin=b.vx/32;
   if(p.type==='earlyDrum'){
    b.vy=kick(b.y,p.lift);event(p,'spring')
   }else{
    b.vy=0;
    if(!p.on){p.on=true;event(p,'hit')}
   }
  }
  return
 }
}
// Pick *constant* motor settings from the ballistic equation at construction.
// They travel with the piece when a child moves it. No target tracking.
function make(name,startY,gx,gy,path,rails=[]){
 const slots=[],fixed=rails.slice();
 function put(p,f){(f?fixed:slots).push({angle:0,...p})}
 path.forEach((node,i)=>{
  const {kind:type,x,y,f,peak,top,out}=node;
  const q=path[i+1]||{x:gx,y:gy};
  const dir=sign(q.x-(out||x)),lift=peak?sqrt(2*G*(y-peak)):0;
  const vy=out?-65:type==='magnet'?-22:lift;
  const duration=(vy+sqrt(vy*vy+2*G*(q.y-(top||y))))/G;
  const w=240;
  const speed=(q.x-(out||x)-(type==='earlyBelt'?dir*(w/2+6):0))/duration;
  const base={type,x,dir,speed};
  if(out){
   put({type,x,y,w:124,h:136,key:1,out:false,speed:0,dir:1},f===1||f===3);
   put({...base,x:out,y:top,w:124,h:136,key:1,out:true},f===2||f===3)
  }else if(type==='magnet')put({...base,y:top-86,w:136,h:108},f);
  else if(type==='earlyBelt')put({...base,y:y+56,w,h:48},f);
  else if(type==='earlyLift')put({...base,y:y+56,w:152,h:48,rise:y-top},f);
  else if(type==='earlyDrum')put({...base,y:y+72,w:156,h:80,lift},f);
  else put({...base,y:y+66,w:144,h:68,lift},f)
 });
 const ids=(a,k)=>a.map((o,i)=>({...o,id:k+i}));
 const l={name,start:{x:path[0].x,y:startY,vx:0,vy:0,r:32,angle:0},
 goal:{x:gx,y:gy,w:180,h:110},slots:ids(slots,'s'),fixed:ids(fixed,'f'),extras:[],drive,after};
 for(const p of l.slots){
  const minY=p.type==='earlyLift'?315:p.type==='earlyDrum'?255:p.type==='spring'?250:0;
  if(minY)p.bounds=[Math.min(p.x,97+p.w/2),Math.max(p.x,1439-p.w/2),minY,743]
 }
 window.LEVELS.push(l);return l
}
// 11–20 • Paket Atölyesi
make('İlk Teslimat',200,1290,646,[B(257,335),B(754,467)]);
make('Ters Posta',190,193,618,[B(1280,305),B(858,415,1),B(513,530)]);
make('Hoplayan Paket',205,1282,596,[B(225,340),S(748,528,224)],[W(1000,552,240)]);
make('Uzun Bant',205,1324,624,[S(174,533,232,1),B(592,390),B(954,474)],[W(384,522,260)]);
make('Gizli Kargo',193,1051,618,[B(1238,380),P(852,553,208,220,2),B(606,423)]);
make('Çifte Kurdele',190,175,645,[B(378,284),S(778,371,208),B(1295,511,1),B(641,608)]);
// The first parcel stops at the dominoes. Their last tile releases a second
// parcel at the lip of the shelf; the magnet takes it to the delivery belt.
{
 const notes=Array.from({length:4},(_,j)=>({type:'domino',x:505+j*80,y:357,w:38,h:116,dir:1,angle:0}));
 const l=make('Uçan Kutu',188,1390,645,[B(207,300),M(1020,480,280),B(1140,475)],[W(644,430,418,0),...notes]);
 l.start2={...l.start,x:853,y:383};
 l.slots[0].speed=270
}
make('Dönüş Bileti',196,1080,635,[B(1256,345),B(829,453,1),P(345,607,384,220,1),B(657,330)]);
make('Kayıp Anahtar',194,139,636,[S(1331,524,219),B(904,347),S(583,561,289,1),B(320,435)]);
make('Posta Şenliği',195,1180,642,[B(245,336),P(477,488,1354,229,2),B(957,346,1),S(738,598,409)]);
// 21–30 • Ritim Bahçesi
make('Gümbür Gümbür',201,1308,625,[D(231,559,245),D(766,520,208)],[W(485,590,222),W(1040,527,260)]);
make('Davul Dersi',202,184,613,[D(979,508,238),D(531,555,187)],
 [{type:'fan',x:1410,y:338,w:116,h:116,dir:-1,angle:PI,range:375},W(750,543,234),W(355,525,220)]).start.x=1260;
make('İnce Nota',188,1322,634,[B(245,316),D(722,565,174),B(1049,386,1)]);
make('Çift Vuruş',203,825,650,[D(1349,503,177),D(239,549,367)],[W(551,576,208),W(1075,581,213)]);
make('Zilli Köprü',198,1332,641,[D(176,590,213),B(589,349),D(963,558,224)],[W(373,530,282),W(1140,510,225)]);
make('Yankı Oyunu',209,545,612,[D(195,555,190),P(798,472,1329,234,2),D(987,545,275)]);
// Play the right-hand wall like a percussion instrument before returning.
{
 const l=make('Konser Yolu',200,169,640,[D(928,480,195),D(1180,575,315),M(666,500,292,1),D(425,542,330)],[W(1390,377,395),W(553,598,170)]);
 l.slots[0].speed=480
}
// A drum starts a four-note domino relay. The second marble rests at the
// end of the shelf, ready to take over when the last tile leans forward.
{
 const notes=Array.from({length:4},(_,j)=>({type:'domino',x:485+j*80,y:357,w:38,h:116,dir:1,angle:0}));
 const l=make('Zıpır Notalar',195,1398,628,[D(172,562,240),D(1006,496,328),D(1190,535,300)],
  [W(624,430,418,0),...notes]);
 const d=l.slots[0];
 l.start2={...l.start,x:833,y:383};
 d.speed=(434-d.x)*G/(d.lift+sqrt(d.lift*d.lift-2*G*(562-383)))
}
make('Çınlayan Tünel',192,1391,628,[D(222,441,255),P(607,576,450,213,1),B(846,348,1),D(1119,554,332)]);
make('Büyük Konser',194,746,645,[D(178,583,208),P(859,493,1316,211,3),D(1102,551,185),D(521,479,309)]);
// 31–40 • Gökyüzü İskelesi
make('İlk Uçuş',187,1327,616,[L(276,587,292),B(807,447)],[W(554,557,246)]);
make('Yukarı Çık',201,210,615,[B(1268,346),L(778,582,221)],[W(544,501,253)]);
make('Bulut Postası',195,1345,630,[B(260,326),L(673,552,261),B(1008,423)]);
make('Kuş Yuvası',193,222,615,[L(1240,596,324),D(765,539,201)],[W(1020,564,177),W(512,538,253)]);
make('İkiz İskele',192,1364,627,[L(205,575,302),L(725,507,217),D(1105,564,319,1)],[W(485,579,165)]);
make('Gökyüzü Treni',202,233,637,[D(1344,519,225),L(980,547,239),B(641,371)],[W(1145,562,198)]);
make('Ay Balonu',199,570,625,[L(200,548,230),P(790,541,1339,239,1),L(991,592,291)]);
make('Uçan Orkestra',197,1357,632,[D(164,570,231),L(540,489,216),D(899,556,219),B(1120,425,1)]);
make('Yıldız Hattı',199,1380,637,[L(210,592,213),D(1025,640,217),L(577,599,229)],[W(725,614,174)]);
make('Gökyüzü Geçidi',185,1350,650,[B(224,302),L(601,588,232),P(1167,357,243,517,3),D(804,626,365)]);

// Miniature brass toys. The arrow always marks the launch direction.
const parts=window.PARTS=window.PARTS||{};
function paint(c,p,t,small){
 c.save();
 const ink='#542718',cream='#fff4b7',gold='#ffbd34';
 c.lineJoin=c.lineCap='round';
 function fill(color,border=ink,n=3){
  if(color){c.fillStyle=color;c.fill()}
  if(border){c.strokeStyle=border;c.lineWidth=n;c.stroke()}
 }
 function shade(y,h,...palette){
  const g=c.createLinearGradient(0,y,0,y+h);
  palette.forEach((v,i)=>g.addColorStop(i/(palette.length-1),v));return g
 }
 function plate(x,y,w,h,r,color,border,n){
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
  fill(color,border,n)
 }
 function orb(x,y,rx,ry,color,border,n){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);fill(color,border,n)
 }
 function line(color,n,...a){
  c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);fill(null,color,n)
 }
 function rivet(x,y){
  orb(x,y,5,5,gold,ink,2);line('#975319',2,x-2,y+1,x+2,y-1)
 }
 function arrow(x,y,a=0,z=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);
  for(const [color,n] of [[ink,10],[cream,6]]) {
   line(color,n,-14,0,10,0);line(color,n,2,-9,13,0,2,9)
  }
  c.restore()
 }
 const brass=shade(-24,48,'#ffeda1','#ffcd45','#e4860f','#9e430e');
 const blue=shade(-20,45,'#5df1ed','#0aa6ba','#0c516d');
 const pulse=p.pulse||0;
 c.scale(p.dir===-1?-1:1,1);
 if(p.type==='earlyBelt'){
  plate(-120,-24,240,48,24,brass);
  plate(-116,-20,232,38,19,shade(-20,40,'#233848','#12677b','#1e3747'));
  for(let j=-1;j<=1;j++){
   const x=92*j;
   orb(x,0,15,15,brass);orb(x,0,10,10,blue,ink,2);
   const a=t*(p.on?6:1.8);
   for(let i=0;i<3;i++){
    const q=a+i*2.094;
    line(cream,3,x+4*cos(q),4*sin(q),x+8*cos(q),8*sin(q))
   }
   orb(x,0,4,4,gold,ink,1.5)
  }
  for(const x of [-47,47])arrow(x,0);
  for(let i=0;i<16;i++){
   const dx=((i*11+t*(p.on?96:20))%176)-88;
   line('#9f541f',2,dx,-22,dx+1,-18);
   line('#703811',2,-dx,19,-dx-1,22)
  }
 }else if(p.type==='earlyDrum'){
  c.translate(0,pulse*8);c.scale(1+.045*pulse,1-.2*pulse);
  orb(0,26,71,15,brass);
  plate(-70,-22,140,51,10,shade(-23,56,'#f67774','#d33950','#81274a'));
  for(let x=-57;x<64;x+=30){
   line(ink,7,x-12,-13,x,23,x+12,-13);
   line('#ffe08a',4,x-12,-13,x,23,x+12,-13);
   rivet(x,23)
  }
  plate(-74,24,148,11,5,brass);
  plate(-76,-26,152,15,7,brass);
  orb(0,-25,76,16,shade(-40,30,'#e49431','#fff4c2','#fcd375'));
  orb(0,-25,63,11,null,'#b87537',1.5);
  orb(0,6,23,21,brass);orb(0,6,18,17,blue,ink,2);arrow(0,6,-.92,.79)
 }else{
  if(!small&&travel(p)>0){
   const up=(p.base??p.y)-p.y,rise=travel(p);
   for(const x of [-57,57]){
    const y=up-rise;
    line('#532c14',10,x,y,x,up);
    line('#bc7626',6,x,y,x,up);
    line('#ffe497',2,x-1,y,x-1,up);
    for(let j=up-25;j>y+12;j-=31)line(ink,3,x-3,j,x+3,j);
    for(const yy of [up,y]){orb(x,yy,10,10,brass);rivet(x,yy)}
   }
   if(up+55<rise){
    c.save();c.globalAlpha=.63;line(cream,4,-32,up-rise,2,up-rise);
    line(cream,4,17,up-rise,31,up-rise);c.restore()
   }
  }
  plate(-76,-23,152,46,12,brass);
  plate(-72,-16,144,34,10,shade(-16,35,'#b79cff','#7949b9','#4e3176'));
  for(const x of [-58,58]){orb(x,1,10,10,brass);rivet(x,1)}
  line(cream,3,-63,-20,61,-20);
  arrow(-17,1,-PI/2,.94);arrow(18,1,0,.9)
 }
 c.restore()
}
parts.earlyBelt=parts.earlyDrum=parts.earlyLift=paint;
})();







