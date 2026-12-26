// Çılgın Makineler • fixed-step, screen coordinates, seconds.
// Positions of rolling tracks refer to the timber centre, sockets to the device centre.
(function(){
'use strict';
const G=760,R=32,dt=1/180,PI=Math.PI;
function part(type,x,y,w,h,angle=0,extra={}){return {type,x,y,w,h,angle,...extra}}
const ramp=(x,y,w,a=0)=>part('ramp',x,y,w,30,a),
      wall=(x,y,w)=>ramp(x,y,w,PI/2),
      spring=(x,y,speed,lift)=>part('spring',x,y,144,68,0,{speed,lift,dir:Math.sign(speed)}),
      fan=(x,y,dir=1)=>part('fan',x,y,116,116,dir===1?0:PI,{dir,range:375}),
      portal=(x,y,speed=0)=>part('portal',x,y,124,136,0,{key:1,out:!!speed,speed,dir:Math.sign(speed)||1}),
      magnet=(x,y,speed)=>part('magnet',x,y,136,108,0,{speed,dir:Math.sign(speed)}),
      domino=x=>part('domino',x,357,38,116,0,{dir:1});
const ball=(x,y)=>({x,y,r:R,vx:0,vy:0,angle:0});
function level(name,start,goal,fixed,slots,start2){
 return {name,start:ball(...start),goal:{x:goal[0],y:goal[1],w:180,h:110},
 fixed:fixed.map((p,i)=>({...p,id:'f'+i})),slots:slots.map((p,i)=>({...p,id:'s'+i})),
 start2:start2?ball(...start2):null}
}
const row=()=>Array.from({length:7},(_,i)=>domino(430+80*i));
const desk=()=>[ramp(687,430,615),ramp(1087,461,245,.25)];
window.LEVELS=[
 level('Altın Yol',[231,208],[1360,650],[ramp(845,520,423,.13)],
  [ramp(405,398,426,.36)]),
 level('Bulut Zıplaması',[203,204],[1230,632],[ramp(353,408,410,.32),wall(904,579,260)],
  [spring(693,552,357,513)]),
 level('Rüzgâr Treni',[1240,197],[241,631],[ramp(1035,473,392),wall(647,690,130)],
  [fan(1353,340,-1),ramp(623,536,389,-.24)]),
 level('Domino Şenliği',[149,191],[1395,640],
  [ramp(239,368,321,.30),...desk(),...row().filter((p,i)=>i!==2&&i!==5)],
  [domino(590),domino(830)],[1018,395]),
 level('Işın Tüneli',[215,198],[550,638],[wall(385,477,414),ramp(1006,468,438,-.28)],
  [portal(215,514),portal(1309,250,-305)]),
 level('Zıp Zıp',[210,210],[1333,635],[wall(471,622,190),wall(1010,592,247)],
  [spring(210,590,390,537),spring(742,552,366,557)]),
 level('Mıknatıs Balığı',[217,195],[1377,632],[ramp(351,426,410,.36)],
  [magnet(708,249,306),ramp(1036,535,370,.27)]),
 level('Ters Rüzgâr',[1262,197],[201,617],[wall(437,569,272)],
  [fan(1376,338,-1),ramp(1046,466,413,-.21),spring(727,579,-308,546)]),
 level('Sihirli Orman',[185,202],[1395,640],[...desk(),...row().filter((p,i)=>i!==3),wall(299,620,174)],
  [portal(185,595),portal(331,238,115),domino(670)],[1018,395]),
 level('Yıldız Fabrikası',[171,198],[1397,620],[portal(553,455),ramp(1159,392,182,.055)],
  [ramp(269,346,308,.31),portal(675,228,120),spring(765,626,245,514),magnet(1031,198,155)])
];

// Clockwork ornaments are light touch sensors. They react to the marble
// without steering it, so clever shortcuts still count as valid solutions.
// Entries follow the intended musical order, including the second marble.
const bell=(x,y)=>({type:'bell',x,y,r:26}),
      wheel=(x,y)=>({type:'wheel',x,y,r:29}),
      light=(x,y)=>({type:'light',x,y,r:23});
const melodies=[
 [light(495,351),bell(963,459)],
 [light(546,392),bell(906,303),light(1160,487)],
 [wheel(1080,356),wheel(755,406),bell(390,519)],
 [bell(309,310),light(1130,390),bell(1323,486)],
 [light(215,323),light(1121,356),wheel(831,439),bell(621,534)],
 [bell(427,342),light(674,396),bell(964,314),light(1232,404)],
 [wheel(432,375),light(648,443),light(888,412),bell(1205,503)],
 [wheel(1099,356),wheel(878,424),light(622,363),bell(446,293),light(274,441)],
 [light(191,418),bell(362,358),wheel(1127,389),light(1320,483)],
 [light(350,292),wheel(776,439),light(969,354),bell(1147,315),bell(1336,375)]
];
window.LEVELS.forEach((level,n)=>{
 level.extras=melodies[n].map((p,i)=>({...p,id:'e'+i}))
});

// Small substeps prevent fast balls skipping a 30px rail. Ball angular
// travel is integrated from tangential motion, including flight spin.
window.Machine=function Machine(level,placed=[]){
 const pieces=[...level.fixed,...placed].map(p=>({...p,pulse:0}));
 const extras=(level.extras||[]).map(p=>({...p,lit:false,at:null}));
 const sim={pieces,extras,ball:{...level.start},ball2:level.start2?{...level.start2}:null,
  status:'running',time:0,events:[],step};
 const {goal}=level;
 let accumulator=0,grab=null,second=false,relay=null,still=0,sink=null,stuckAt=0,probeX=NaN,probeY=NaN;
 const {sin,cos,hypot,abs,max,min}=Math;
 function event(p,type,x=p.x,y=p.y){
  // Resting contacts can be reported by every physics substep.
  if(type==='hit'||type==='spring'){
   if(sim.time-(p.lastImpact??-1)<.12)return;
   p.lastImpact=sim.time
  }
  p.pulse=1;
  sim.events.push({type,x,y,id:p.id})
 }
 function chimes(b){
  for(let index=0;index<extras.length;index++){
   const p=extras[index];
   if(p.lit||(p.x-b.x)**2+(p.y-b.y)**2>(p.r+b.r)**2)continue;
   p.lit=true;p.at=sim.time;
   sim.events.push({type:'chime',x:p.x,y:p.y,id:p.id,index})
  }
 }
 function advanceDominoes(b){
  for(const d of pieces){
   if(d.type!=='domino')continue;
   if(!d.falling){
    if(!relay&&!second&&abs(b.y-d.y)<d.h*.5+R-5 && b.x<=d.x && b.x>=d.x-d.w*.5-R && b.vx>0){
      d.falling=true;
      relay={x:b.x,y:b.y,t:sim.time};b.vx=0;b.vy=0;
    }else continue;
   }
   if(!d.pivot){
    d.pivot={x:d.x,y:d.y+d.h/2};d.rate=2.3;event(d,'domino')
   }
   if(d.angle>=1.46)continue;
   d.rate+=dt*max(4,20*sin(d.angle));
   d.angle=min(1.46,d.angle+d.rate*dt);
   const sx=sin(d.angle),sy=cos(d.angle);
   d.x=d.pivot.x+d.h*.5*sx;d.y=d.pivot.y-d.h*.5*sy;
   const tx=d.x+d.h*.5*sx,ty=d.y-d.h*.5*sy;
   for(const next of pieces){
    if(next.type==='domino'&&!next.falling&&next.x>d.pivot.x&&next.x-tx<next.w*.65&&abs(ty-next.y)<next.h/2)next.falling=true;
   }
   if(!second&&sim.ball2&&hypot(tx-sim.ball2.x,ty-sim.ball2.y)<R+9){
    second=true;
    sim.ball=sim.ball2;sim.ball2=b;
    sim.ball.vx=247;sim.ball.vy=-105;event(d,'hit',tx,ty)
   }
  }
 }
 function collide(b,p){
  const cs=cos(p.angle),sn=sin(p.angle);
  const along=(b.x-p.x)*cs+(b.y-p.y)*sn;
  if(abs(along)>p.w*.5+R)return;
  const across=(b.y-p.y)*cs-(b.x-p.x)*sn;
  if(abs(across)>p.h*.5+R)return;
  const a=max(-p.w*.5,min(p.w*.5,along)),n=max(-p.h*.5,min(p.h*.5,across));
  const dist=hypot(along-a,across-n);
  if(dist>=R||dist<1e-5)return;
  const nx=((along-a)*cs-(across-n)*sn)/dist,ny=((along-a)*sn+(across-n)*cs)/dist;
  b.x+=(R-dist)*nx;b.y+=(R-dist)*ny;
  const speed=b.vx*nx+b.vy*ny;
  if(speed>=0)return;
  if(p.type==='spring'&&ny<-.52&&b.vy>0){
   b.vx=p.speed;b.vy=-min(p.lift,Math.sqrt(2*G*max(0,b.y-171)));
   b.spin=b.vx/R;event(p,'spring');return
  }
  if(speed< -135)event(p,'hit',b.x-R*nx,b.y-R*ny);
  const restitution=abs(nx)>.8?.37:0;
  b.vx-=(1+restitution)*nx*speed;b.vy-=(1+restitution)*ny*speed;
  if(ny<-.5)b.spin=(b.vy*nx-b.vx*ny)/R;
 }
 function tick(){
  sim.time+=dt;
  for(const p of pieces)p.pulse=max(0,p.pulse-dt*2.6);
  const b=sim.ball;
  // Carry the ball over the lip without snapping sideways on off-centre shots.
  if(sink){
   const q=min(1,(sim.time-sink.t)/.48);
   b.x=goal.x+(sink.x-goal.x)*(1-q)**2;
   // Rebound just inside the mouth, then fall behind the basket front.
   b.y=goal.y+sink.y*(1-q)+67*q*q-10*sin(PI*q);
   b.angle+=sink.spin*dt*(1-q);
   if(q===1){
    sim.status='won';sim.events.push({type:'goal',x:sink.x,y:goal.y})
   }
   return
  }
  chimes(b);
  advanceDominoes(b);
  if(b!==sim.ball)return;
  if(relay&&!second){
   const age=sim.time-relay.t;
   b.x=relay.x-9*min(1,age*4);
   b.y=relay.y+(383-relay.y)*min(1,age*5)-12*sin(PI*min(1,age*5));
   if(age>3||!pieces.some(p=>p.type==='domino'&&p.falling&&p.angle<1.46))miss(b);
   return
  }
  if(grab){
   const m=grab.m;
   let t=min(1,(sim.time-grab.t)/.48);
   const ease=t*(2-t);
   b.x=grab.x+(m.x-grab.x)*ease;
   b.y=grab.y+(m.y+m.h*.5+R-grab.y)*ease;
   m.pulse=1;
   if(sim.time-grab.t>.76){
    grab=null;b.vx=m.speed;b.vy=22;event(m,'magnet')
   }
   return;
  }
  if(level.drive?.(sim,b,dt,event))return;
  b.vy+=G*dt;
  for(const p of pieces){
   const dx=b.x-p.x,dy=b.y-p.y;
   if(p.type==='fan'&&dx*p.dir>0&&dx*p.dir<p.range&&abs(dy)<112){
    if(!p.on){p.on=true;event(p,'fan')}
    b.vx=p.dir*min(542,b.vx*p.dir+dt*2010);b.spin=b.vx/R;p.pulse=1
   }
   if(p.type==='magnet'&&!p.used&&abs(dx)<104&&dy>0&&dy<339){
    p.used=true;grab={m:p,t:sim.time,x:b.x,y:b.y};event(p,'magnet');return
   }
   if(p.type==='portal'&&!p.out&&!p.used&&hypot(dx,dy)<55){
    const out=pieces.find(q=>q.type==='portal'&&q.out&&q.key===p.key);
    if(out){
     p.used=true;event(p,'portal');
     b.x=out.x;b.y=out.y;b.vx=out.speed;b.vy=65;b.spin=b.vx/R;event(out,'portal')
    }
   }
  }
  const prevY=b.y;
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.angle+=(b.spin||0)*dt;
  for(const p of pieces)if(p.type==='spring'||p.type==='ramp')collide(b,p);
  level.after?.(sim,b,dt,event);
  // Catch on the first descending step if a lob just crests inside the oval lip.
  const grazedRim=b.vy<=G*dt&&b.y<=goal.y+12;
  if(b.vy>0&&b.y>=goal.y&&(prevY<goal.y||grazedRim)&&abs(b.x-goal.x)<goal.w/2-7){
    sink={x:b.x,y:b.y-goal.y,t:sim.time,spin:max(-7,min(7,b.spin||0))};sim.caught=true;b.vx=0;b.vy=0;return
  }
  const cycling=!second&&pieces.some(p=>p.type==='domino'&&p.falling&&p.angle<1.46);
  still=hypot(b.vx,b.vy)<6?still+dt:0;
  if(cycling||!Number.isFinite(probeX)||hypot(b.x-probeX,b.y-probeY)>10){
   probeX=b.x;probeY=b.y;stuckAt=sim.time
  }
  if(sim.time>9||(!cycling&&(sim.time-stuckAt>1.15||still>1.05||b.y>838||b.x<0||b.x>1536)))miss(b)
 }
 function miss(b){
   sim.status='lost';sim.events.push({type:'miss',x:max(48,min(1488,b.x)),y:min(756,b.y)})
 }
 function step(seconds){
  if(!Number.isFinite(seconds)||seconds<=0)return;
  accumulator+=seconds;
  while(accumulator+1e-10>=dt&&sim.status==='running'){tick();accumulator-=dt}
  return sim.status
 }
 return sim
}
})();

window.Machine.supportsWorkshops=true;
