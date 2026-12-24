// The water gardens, bubble island and travelling circus. Coordinates refer to
// the centre of each toy. The air time between two toys follows normal gravity.
(()=>{
'use strict';
const {min,max,sin,cos,abs,sqrt,PI}=Math, G=760;
const rise={midJet:72,midBubble:66,midCannon:52,spring:66,portal:0,goal:0};
const J=(x,y,top)=>({type:'midJet',x,y,top,w:142,h:100,angle:0});
const B=(x,y,release,drift=0)=>({type:'midBubble',x,y,release,drift,w:138,h:104,angle:0});
const C=(x,y,top)=>({type:'midCannon',x,y,top,w:154,h:136,angle:0});
const S=(x,y,top)=>({type:'spring',x,y,top,w:144,h:68,angle:0});
const P=(x,y,out=false)=>({type:'portal',x,y,out,key:41,w:124,h:136,angle:0});
const R=(x,y,w,angle)=>({type:'ramp',x,y,w,h:30,angle});
const W=(x,y=605,h=286)=>R(x,y,h,PI/2);
function launch(p,dest){
 const y=dest.y-rise[dest.type],x=p.x+(p.drift||0);
 p.dir=Math.sign(dest.x-x)||1;
 if(p.type==='portal'&&!p.out)return;
 const h=p.type==='midBubble'?p.release:p.y-rise[p.type];
 const lift=p.type==='portal'?-65:p.type==='midBubble'?38:sqrt(2*G*(h-p.top));
 const flight=(lift+sqrt(lift*lift+2*G*(y-h)))/G;
 p.lift=lift;p.speed=(dest.x-x)/flight
}
// Keep even an off-route launch beneath the header. The velocity cap only
// shortens arcs lacking headroom, so normal arcs and chime times do not move.
const ceiling=186;
function headroom(sim,b){
 if(b.vy<0)b.vy=max(b.vy,-sqrt(2*G*max(0,b.y-ceiling)))
}
function drive(sim,b,dt,event){
 let vehicle=sim.vehicle;
 if(!vehicle&&b.vy>=0){
  for(const p of sim.pieces){
   if(!p.type.startsWith('mid') || !rise[p.type] || p.spent)continue;
   const dy=b.y-p.y+rise[p.type];
   if(dy<0||dy>24||abs(b.x-p.x)>67)continue;
   p.spent=true;
   // Free placement can put the cup above the designed release point.
   // Never dip lower when lifting, or drift beyond the side of the board.
   const climb=p.type==='midBubble'?max(0,p.y-rise[p.type]-p.release):0;
   const drift=p.type==='midBubble'?max(58-p.x,min(1478-p.x,p.drift)):0;
   vehicle=sim.vehicle={p,x:b.x,y:b.y,start:sim.time,climb,drift};
   break
  }
 }
 if(!vehicle)return false;
 const {p,x,y,start,climb,drift}=vehicle,bubble=p.type==='midBubble',gun=p.type==='midCannon';
 const duration=bubble?max(.23+climb/402,.23+abs(drift)/356):gun ? .285 : .18;
 const u=min(1,(sim.time-start)/duration);
 p.charge=u;
 const align=min(1,u*duration/.15),ease=align*align*(3-2*align);
 b.x=x+(p.x-x)*ease;b.y=y+(p.y-rise[p.type]-y)*ease;
 if(bubble){
  const f=max(0,(u-.13)/.87),a=f*f*(3-2*f);
  b.y-=a*climb;
  b.x+=a*drift+min(16,climb*.08)*sin(2*PI*a);
  p.bx=b.x-p.x;p.by=b.y-p.y;
 }else if(gun){
  b.y+=37*sin(PI*u);
 }else b.y+=9*sin(PI*u);
 b.angle+=dt*(bubble?1.4:4)*p.dir;b.vx=0;b.vy=0;b.spin=0;
 if(u>=1){
  p.charge=0;
  b.vx=p.speed;b.vy=-p.lift;b.spin=b.vx/b.r;headroom(sim,b);
  event(p,bubble?'portal':gun?'hit':'spring',b.x,b.y);
  sim.vehicle=null
 }
 return true
}
const marble=(x,y)=>({x,y,r:32,vx:0,vy:0,angle:0});
let room=0;
function add(name,route,gx,gy,scenery=[],start,locked=[]){
 const goal={type:'goal',x:gx,y:gy,w:180,h:110};
 const slots=[],fixed=[...scenery];
 const theme=Math.floor(room++/10);
 // Draw beyond the timber only as a cap. The physical rail stays unchanged.
 for(const beam of scenery){
  if(beam.type!=='ramp'||beam.angle!==PI/2)continue;
  const {x,y,w}=beam;
  fixed.push({type:'midTrim',x,y,w:30,h:w,angle:0,theme})
 }
 route.forEach((p,i)=>{
  launch(p,route[i+1]||goal);
  (locked.includes(i)?fixed:slots).push(p)
 });
 slots.forEach((p,i)=>{
  p.id='s'+i;
  if(rise[p.type])p.bounds=[min(p.x,97+p.w/2),max(p.x,1439-p.w/2),
   ceiling+rise[p.type],max(p.y,min(743,805-p.h/2))]
 });
 fixed.forEach((p,i)=>p.id='f'+i);
 window.LEVELS.push({name,start:marble(...(start||[route[0].x,224])),goal,slots,fixed,drive,after:headroom,extras:[]})
}
// Fıskiye Bahçesi
add('Su Zambağı',[J(184,642,290),J(838,586,227)],1362,596,[W(527,617,258),W(1118,525,241)]);
add('Sıçrayan Damla',[J(1340,560,205),S(801,671,283)],198,545,[W(1060,547,305),R(440,708,388,.05)]);
add('Nilüfer Köprüsü',[S(231,571,250),J(710,640,206),J(1170,524,257)],1390,665,[W(501),W(940,508,245)]);
add('Bahçe Hortumu',[J(225,660,300),P(612,420),P(1070,217,true)],1320,629,[W(838,470,442),R(567,674,332,.03)],[225,222],[2]);
add('Gökkuşağı Suyu',[J(1242,660,264),J(512,545,193),S(851,492,334)],190,645,[W(1031,648,205)]);
add('Salyangozun Yolu',[J(563,640,269),S(853,564,218)],1359,601,[R(254,387,312,.36),W(704,672,145),W(1110,530,280)],[167,214]);
add('Lale Havuzu',[J(1363,658,284),S(924,540,228),P(562,383),P(267,232,true)],608,661,[W(730,597,261),R(1018,716,384,0)]);
add('Fıskiye Dansı',[J(164,648,280),J(819,566,190),J(418,509,292),S(1133,618,287)],1382,444,[W(647,678,136),W(959,692,96)]);
add('Yağmur Kapısı',[P(1298,550),P(296,232,true),J(568,562,202),J(1004,660,281)],799,483,[W(1148,579,285),W(404,620,243)]);
// The right pillar is a bumper. Send the water arc out to it and let
// the engine's side rebound carry the ball back into the spring.
add('Su Sarayı',[J(181,672,214),S(1117,586,356),J(762,642,322)],376,522,
 [W(1386,361,352),W(934,665,200),W(532,637,206)]);
window.LEVELS[window.LEVELS.length-1].slots[0].speed=880;
// Köpük Adası
add('Sabun Köpüğü',[B(194,646,209,145),B(861,589,241,92)],1366,639,[W(566,569,362),W(1166,641,228)]);
add('Pembe Bulut',[B(1348,670,266,-140),J(737,651,237)],202,504,[R(1230,757,348,-.07),W(931,677,144),W(448,521,301)]);
add('Köpük Yarışı',[S(202,596,203),B(724,656,232,197),S(1245,629,256)],1038,511,[W(458,579,302),W(896,675,175)]);
add('Deniz Kabuğu',[B(1297,662,272,-186),P(859,527),P(293,215,true),B(501,622,207,88)],951,658,[W(644,669,140),W(1114,609,275)],null,[2]);
add('Balon Postası',[B(193,673,268,149),B(800,588,211,-220),J(411,537,290)],1330,600,[W(1107,668,164)]);
add('Uçan İnci',[J(532,619,218),B(895,624,235,192),S(1342,654,214)],1089,493,[R(239,425,335,.33),W(703,614,262)],[150,206]);
add('Rüzgâr Gülü',[B(196,679,257,75),B(734,640,209,120)],1380,641,[{type:'fan',x:1047,y:351,w:116,h:116,angle:0,dir:1,range:375},W(509,638,196),W(1180,674,128)]);
add('Köpük Labirenti',[P(1349,619),P(333,236,true),B(566,638,229,138),J(1058,651,237)],804,528,[W(1195,499,437),W(418,657,151)]);
add('Süzülen Ada',[B(175,637,210,75),J(627,651,241),B(999,614,244,-208)],1372,505,[R(422,733,366,.02),W(1188,613,205)]);
// Two bubble lifts on opposite shores. A mounted fan takes over on the
// second release; the child chooses where the far portal opens.
add('Balon Şenliği',[B(1320,635,220,-112),P(1058,476),P(198,210,true),B(435,639,251,86)],864,388,
 [W(660,578,344),W(1218,625,224),{type:'fan',x:396,y:226,w:116,h:116,angle:0,dir:1,range:375}],null,[1]);
window.LEVELS[window.LEVELS.length-1].slots[2].speed=288;
// Sirk Çadırı
add('Gülle Ustası',[C(179,618,200),C(806,548,228)],1361,660,[W(499,556,370),W(1085,572,273)]);
add('Ters Takla',[C(1352,659,256),S(615,598,216),C(1010,519,262)],202,629,[W(386,657,183),W(1195,645,191)]);
add('Uçan Palyaço',[C(191,578,270),B(697,681,222,-105),C(1017,571,205)],1365,496,[W(434,603,243),R(1195,738,371,.02)]);
add('İp Cambazı',[C(977,619,220),J(472,667,204),C(190,498,308)],773,652,[R(1297,410,352,-.37),W(642,678,138)],[1384,211]);
add('Çember Atlayışı',[C(165,661,232),P(568,402),P(1320,218,true),C(1085,570,214)],376,598,[W(850,536,334),R(635,727,245,0)]);
add('Şapka Numarası',[B(1355,628,220,-186),C(792,602,225),P(331,406),P(169,229,true)],487,648,[W(638,614,249),W(1067,631,211)]);
add('Renkli Çadır',[S(171,560,276),C(506,511,270),C(849,574,302),B(1335,548,277,-105)],1086,534,[W(684,619,268)]);
add('Akrobat Kardeşler',[C(1384,526,318),C(813,521,276),C(1056,580,296),C(211,590,308)],516,528,[W(681,692,127),W(1218,635,209)]);
add('Gece Gösterisi',[J(178,558,277),C(706,507,260),B(426,672,225,144),C(1107,555,290)],1351,413,[R(905,741,353,-.01)]);
add('Büyük Alkış',[C(1362,555,277),B(984,558,220,-103),J(647,591,307),C(181,538,258)],1164,649,[W(805,672,139),W(413,653,176)]);

// Hand-inked brass, blown glass, enamel and striped circus paint.
const parts=window.PARTS=window.PARTS||{},ink='#48240f',cream='#fff7c7',cache=new Map();
let c;
function shape(p,f,s=ink,w=3.3){
 if(f){c.fillStyle=f;c.fill(p)}
 if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
}
function path(d,...a){
 if(!cache.has(d))cache.set(d,new Path2D(d));
 shape(cache.get(d),...a)
}
function box(x,y,w,h,r,...a){
 const p=new Path2D();p.roundRect(x,y,w,h,r);shape(p,...a)
}
function oval(x,y,w,h,...a){
 const p=new Path2D();p.ellipse(x,y,w,h,0,0,PI*2);shape(p,...a)
}
function dot(x,y,r,...a){oval(x,y,r,r,...a)}
function grad(y,h,...a){
 const g=c.createLinearGradient(0,y,0,y+h);
 a.forEach((k,i)=>g.addColorStop(i/(a.length-1),k));return g
}
const brass=(y,h)=>grad(y,h,'#fff6b0','#ffbf39','#984212','#ffc64d');
const aqua=(y,h)=>grad(y,h,'#d0ffff','#31dfdc','#0783a5','#174862');
function screw(x,y,r=6){
 dot(x,y,r,brass(y-r,r*2),ink,2);
 c.beginPath();c.moveTo(x-r*.5,y+r*.28);c.lineTo(x+r*.5,y-r*.28);c.lineWidth=2;c.strokeStyle='#7b3c12';c.stroke()
}
function arrow(x,y,a,s){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
 path('M-17 -6H-1V-16L19 0L-1 16V6H-17Z',cream,ink,3);c.restore()
}
function splash(t,y,a){
 for(let j=0;j<7;j++){
  const u=(t*1.4+j*.41)%1;
  const x=(j-3)*(8+16*u),v=y-40*sin(PI*u)+16*u;
  c.save();c.globalAlpha*=a*sin(PI*u);
  dot(x,v,3+j%4,'#70f9ff','#137aa7',1.8);dot(x-1,v-2,1.8,'#ffffff',null);c.restore()
 }
}
parts.midTrim=function(ctx,p,t){
 c=ctx;c.save();c.translate(0,p.h*.5-15);
 // Perch fittings in three finishes: carved leaves, scallop and circus stripes.
 if(p.theme===0){
  for(const j of [-1,1]){
   c.save();c.scale(j,1);c.rotate(.035*sin(t*3+j));
   path('M13 13Q13 -13 42 -21Q43 4 13 13Z',grad(-21,34,'#cce34a','#58ad43','#126045'),ink,2.5);
   path('M17 5L33 -10',null,'#b5ea62',2.4);
   c.restore()
  }
 }else if(p.theme===1){
  for(let i=-2;i<=2;i++){
   c.save();c.translate(0,9);c.rotate(i*.43);
   oval(0,-24,11,22,grad(-43,46,'#fff39f','#f77976','#ad3160'),ink,2);
   c.restore()
  }
 }else{
  box(-17,-p.h+42,34,p.h-60,4,grad(-p.h,100,'#d8381c','#ff6c28','#bd2123'),ink,2.8);
  c.save();c.clip(new Path2D('M-15 -'+(p.h-42)+'H15V-18H-15Z'));
  for(let h=-30;h>-p.h+23;h-=36){
   c.save();c.translate(0,h);c.rotate(.48);c.fillStyle=cream;c.fillRect(-25,-6,50,14);c.restore()
  }
  c.restore()
 }
 box(-25,-11,50,23,6,brass(-11,23),ink,3);
 box(-32,7,64,11,4,brass(7,11),ink,2.7);
 screw(0,-1,6);
 c.translate(0,-p.h+28);
 box(-22,-10,44,17,6,brass(-10,17),ink,2.7);
 const gem=['#6ace63','#ec6ca2','#1cb9d2'][p.theme];
 dot(0,-3,10,grad(-13,20,cream,gem,'#753328'),ink,2);
 dot(-2,-6,2.7,'white',null);c.restore()
};
parts.midJet=function(ctx,p,t,small){
 c=ctx;const q=p.pulse||0;
 c.save();c.scale(p.dir,1);
 if(!small){
  const charge=p.charge||0;
  const h=12*sin(PI*charge);
  // The stream only trails the marble, never drawing the path ahead of it.
  if(q>0){
   c.save();
   const age=(1-q)/2.6,sec=min(.245,age);
   const dx=abs(p.speed)*sec,dy=-72-p.lift*sec+.5*G*sec*sec;
   c.globalAlpha*=min(1,q*1.8);
   for(const [width,col,offset] of [[24,'#005579',0],[19,'#16bddf',0],[6,'#cffcff',-5]]){
    c.beginPath();c.moveTo(offset,-38);
    c.quadraticCurveTo(dx*.31+offset,-67-p.lift*sec*.54,dx+offset,dy);
    c.lineWidth=width*(.54+.46*q);c.strokeStyle=col;c.stroke()
   }
   c.translate(dx,dy);splash(t,0,1);c.restore()
  }
  c.save();c.translate(0,-29);c.rotate(.40);c.scale(1,.38+h*.011);
  path('M-13 2Q-21 -55 -37 -57Q-21 -66 -9 -44Q0 -90 14 -65Q32 -77 38 -52Q12 -53 14 1Z',aqua(-62,76),'#076092',2.2);
  path('M-5 -6Q-11 -53 -3 -60',null,'#ddffff',4);
  c.restore();
  if(!q&&!p.spent)splash(t,-53-h*.85,.54)
 }
 oval(0,43,65,8,'#63290442',null);
 // Ribbed shell on a pair of curved lily leaves.
 path('M0 24Q-65 -33 -68 -12Q-70 33 -12 38L0 24Q65 -33 68 -12Q70 33 12 38Z',
 grad(-20,58,'#c9f756','#3bb765','#0a614d'));
 path('M-60 -7L-35 19M60 -7L35 19',null,'#c0f974',3);
 path('M-29 -28Q-19 -4 -45 29H45Q19 -4 29 -28Z',aqua(-28,57));
 box(-50,24,100,20,8,brass(24,20));screw(-38,34,4);screw(38,34,4);
 box(-34,-42,68,19,8,brass(-42,19));oval(0,-40,28,7,'#124c65',ink,2.4);
 oval(0,-40,20,3,'#83fafa',null);
 dot(0,7,23,brass(-16,46));dot(0,7,18,'#057f99',ink,2);
 arrow(0,7,-.86,.73);c.restore()
};
function bubble(x,y,r,u){
 c.save();c.translate(x,y);c.rotate(u);
 const g=grad(-r,2*r,'#fcf2fdaf','#82ffff61','#a974ed74','#ffbaddda');
 dot(0,0,r,g,'#53559e',2.4);
 dot(0,0,r*.93,null,'#d5ffff',2);
 oval(-r*.34,-r*.55,r*.24,r*.12,'#fff',null);
 dot(-r*.62,-r*.25,r*.075,cream,null);
 c.beginPath();c.arc(0,0,r*.825,.24,1.45);c.strokeStyle='#ffdcf5';c.lineWidth=r*.08;c.stroke();
 c.restore()
}
parts.midBubble=function(ctx,p,t,small){
 c=ctx;c.save();c.scale(p.dir,1);
 const q=p.pulse||0;
 oval(3,47,66,8,'#44190844',null);
 box(-60,23,120,23,9,brass(23,23));screw(-46,34);screw(46,34);
 path('M-60 -18Q-58 34 0 34Q58 34 60 -18Z',grad(-16,52,'#ffd2d4','#ff6ca3','#ae3065','#651b53'));
 oval(0,-18,61,18,brass(-36,36));oval(0,-18,52,11,aqua(-29,22),ink,2.6);
 for(let i=0;i<4;i++)bubble(i*25-38,-22-4*sin(t*4+i),10+i%2*4,.21*i);
 dot(0,15,22,brass(-7,44));dot(0,15,17,'#882568',ink,2);
 arrow(0,15,-1,.74);
 if(!small&&p.charge){
  const fill=min(1,p.charge*8),x=p.bx*p.dir;
  const r=22+22*fill+1.8*sin(10*t);
  bubble(x,p.by,r,.32*sin(t*6));
  for(let i=0;i<3;i++){
   const phase=(p.charge*4+i/3)%1;
   c.save();c.globalAlpha*=sin(PI*phase);
   bubble(x+23*sin(t*4+i*2),p.by+39+phase*54,3+3*phase,i);
   c.restore()
  }
 }
 else if(!small&&q>0){
  c.save();c.globalAlpha*=q;
  for(let i=0;i<7;i++)bubble(p.bx*p.dir+(41+45*(1-q))*cos(i*.9),p.by+(41+29*(1-q))*sin(i*.9)-24*(1-q),4+7*q,i);
  c.restore()
 }else if(!p.spent){
  const f=small ? .7 : 1;
  bubble(16,-34-14*f+3*sin(3*t),24*f,.15);
  if(!small)bubble(39,-69-10*sin(3*t),9,-.31)
 }
 c.restore()
};
parts.midCannon=function(ctx,p,t,small){
 c=ctx;c.save();c.scale(p.dir,1);
 const q=p.pulse||0,fire=p.charge||0;
 oval(2,59,69,8,'#34100842',null);
 // A short curl of fuse burns down during the loading motion.
 if(!p.spent||fire){
  const f=1-fire;
  const fx=-31-26*f,fy=18-72*f+34*f*f;
  for(const [width,color] of [[8,ink],[3,'#e4a350']]){
   c.beginPath();c.moveTo(-31,18);
   c.quadraticCurveTo(-31-13*f,18-36*f,fx,fy);
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  if(fire){
   c.save();c.translate(fx,fy);c.rotate(11*t);
   path('M0 -16L5 -6L17 -6L9 2L12 12L1 8L-10 14L-9 1L-16 -7L-5 -6Z','#ff9e13','#c3411e',1.8);
   dot(0,0,7,cream,null);c.restore()
  }else dot(fx,fy,4.5,'#ed5134',ink,1.9)
 }
 // Swivel the barrel around its axle. The arrow follows the true muzzle direction.
 const angle=Math.atan2(-p.lift,abs(p.speed));
 c.save();c.translate(-11,6);c.rotate(angle+.08*sin(PI*fire));
 c.translate(-17*q*q+4*q*sin((1-q)*12),0);
 path('M-18 -26L47 -34V34L-18 26C-52 23 -52 -23 -18 -26Z',grad(-34,68,'#ffdb85','#ff4c2f','#bd1c22','#6c1725'));
 path('M7 -27L25 -29L-1 23L-19 20Z','#fff0c3',null);
 path('M-29 -15L39 -22',null,'#fff4b391',4);
 box(35,-37,16,74,6,brass(-37,74));
 oval(50,0,9,32,'#572227',ink,3);oval(50,0,5,24,fire?'#ffe97b':'#170b26',null);
 if(!small&&q){
  c.save();c.translate(55+54*(1-q),0);c.globalAlpha*=q;
  path('M0 -12L17 -19L13 -9L33 -3L16 5L24 16L-2 9Z',cream,'#ff902a',4);
  for(let i=-1;i<=1;i++)dot(i*4,i*22,10+10*(1-q),'#fff5d9','#8d4e2499',2);
  c.restore()
 }
 c.restore();
 box(-58,32,120,20,8,brass(32,20));
 for(const x of [-36,36]){
  dot(x,36,26,grad(10,52,'#7394e7','#20488a','#142a57'));
  dot(x,36,19,brass(17,38),ink,2);screw(x,36,9)
 }
 dot(-11,6,26,brass(-20,52));dot(-11,6,20,'#234d90',ink,2);
 arrow(-11,6,angle,.85);
 c.restore()
};

})();
