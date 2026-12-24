// Miniature enamel and brass machines. Logical units follow the simulation.
(()=>{
'use strict';
const {PI,sin,cos,max,min,abs}=Math, tau=PI*2, ink='#412110',gold='#e5ab45',ivory='#fff7ca';
let c;
function at(x,y,a,fn,sx=1,sy=sx){
 c.save();c.translate(x,y);if(a)c.rotate(a);if(sx!==1||sy!==1)c.scale(sx,sy);fn();c.restore()
}
function paint(fill,line=ink,w=3,p){
 if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
 if(line){c.lineWidth=w;c.strokeStyle=line;p?c.stroke(p):c.stroke()}
}
const paths=new Map();
// Animation clocks stay out of the machine state (including saved tray pieces).
const clocks=new WeakMap();
function motion(obj,t,state){
 let q=clocks.get(obj);
 if(!q||t<q.time){
  q={time:t,since:t,state,rotation:t*4};
  clocks.set(obj,q)
 }
 q.dt=min(.08,t-q.time);q.time=t;
 if(q.state!==state){q.since=t;q.state=state}
 q.age=t-q.since;
 return q
}
function path(d,...args){
 if(!paths.has(d))paths.set(d,new Path2D(d));paint(...args,paths.get(d))
}
function box(x,y,w,h,r,...args){c.beginPath();c.roundRect(x,y,w,h,r);paint(...args)}
function oval(x,y,w,h,...args){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);paint(...args)}
function dot(x,y,r,...args){oval(x,y,r,r,...args)}
function stroke(points,color,w=2){
 c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);paint(null,color,w)
}
function grad(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
const brass=(y,h)=>grad(y,h,'#fff4b9','#e7b45e','#a06629','#d69838','#844816');
const steel=(y,h)=>grad(y,h,'#fffef5','#bed9dd','#729cad','#f3ffff','#7196aa');
const oak=(y,h)=>grad(y,h,'#ffe4a9','#d4995a','#8f5127');
const mint=(y,h)=>grad(y,h,'#a3e1b0','#35977b','#176458','#123e3c');
const ruby=(y,h)=>grad(y,h,'#ff9b64','#ff5532','#d72529','#942026');
function bolt(x,y,r=6){
 dot(x,y+1,r+1,'#633017',null);dot(x,y,r,brass(y-r,2*r),ink,1.6);
 stroke([x-r*.45,y+r*.34,x+r*.45,y-r*.34],'#884011',max(1.3,r*.29))
}
function star(x,y,r,color=ivory,line=ink,a=0){
 c.beginPath();for(let i=0;i<10;i++){const l=i%2?r*.53:r,b=i*PI/5+a;c.lineTo(x+sin(b)*l,y-cos(b)*l)}
 c.closePath();paint(color,line,2.4)
}
// Parçalar bulundukları atölyenin boyasını taşır (world.js TEMA2).
const sade={ton:'#ffc53a',ton2:'#e2442f',isik:'#9fe6ff'};
const oda=()=>window.TEMA2?.[window.ATOLYE]||sade;
const koyu=['#a86416','#8f2119','#a8386c','#5b93b8','#1b7a68','#b34d78','#8e1d1d','#8a4a2c','#4b2c99','#b86a12'];
const golge=()=>koyu[window.ATOLYE]||koyu[0];
function gleam(x,y,r){
 c.beginPath();for(let i=0;i<8;i++){let a=PI*i*.25,u=i%2?r*.27:r;c.lineTo(x+u*cos(a),y+u*sin(a))}c.closePath();paint('#fffddc',null)
}
function arrow(x,y,a=0,s=1){
 at(x,y,a,()=>path('M-18 -6H-1V-16L19 0L-1 16V6H-18Z',ivory,'#6b361b',2.8),s)
}
function eyes(x,y,w,t,smile=false){
 const blink=t%4.4<.12;
 for(const s of [-1,1]){
  if(blink||smile)at(x+w*s,y,0,()=>path('M-5 1Q0 -8 5 1',null,'#351b24',3.5));
  else{oval(x+s*w,y,4.5,6.5,'#351b24',null);dot(x+s*w+1,y-2.8,1.7,'white',null)}
  oval(x+s*w*1.47,y+6,4.5,2.6,'#f97641',null)
 }
 at(x,y+5,0,()=>path('M-5 0Q0 7 5 0',null,'#351b24',2.8))
}
function ramp(p,t){
 const w=p.w||260,h=p.h||30,r=w/2,top=-h/2,wall=abs(p.angle)>1.5;
 const shelf=!p.angle||wall;
 if(shelf&&w>320)for(const s of [-1,1]){
  box(s*r*.53-7,4,14,36,3,brass(4,36),ink,3);
  bolt(s*r*.53,33,4)
 }
 const a=p.angle||0;
 box(-r+5*cos(a)+7*sin(a),top+7*cos(a)-5*sin(a),w,h,10,'#3014053c',null);
 box(-r,top,w,h,10,shelf?grad(top,h,'#dfab70','#9c5c36','#733916'):grad(top,h,'#ffe8b8','#f1ba79','#b06b3a'),ink,4);
 c.save();c.clip();
 for(let j=0;j<4;j++){
  const y=(j-1.5)*6;
  c.beginPath();
  for(let x=-r;x<=r+14;x+=14)c.lineTo(x,y+1.4*sin(x*.047+2*j)+sin(x*.012+j));
  paint(null,j===1?'#fff8b466':'#74331052',1.7)
 }
 c.restore();
 if(w>70){
  box(-r+22,top+h-9,w-44,7,3,oda().ton,null);stroke([-r+25,top+h-8,r-25,top+h-8],'#ffffff8c',1.6);
  stroke([-r+22,top+h-10,r-22,top+h-10],'#4a241466',1.4)
 }
 stroke([-r+6,top+3,r-6,top+3],shelf?'#ffe3ac9c':'#fff6d0',2.8);
 for(const s of [-1,1]){
  at(s*(r-15),0,0,()=>{
   box(-11,top+1,22,h-2,6,grad(top,h,'#fff3d0',oda().ton2,oda().ton2,'#4a1f24'),ink,2.2);
   stroke([-7,top+4,6,top+4],'#ffffffcc',2.2);
   at(0,0,.58*(p.pulse||0),()=>bolt(0,0,6.8))
  })
 }
 if(!shelf){
  const d=p.angle<0?-1:1;
  for(let i=-1;i<=1;i++){
   const x=d*i*17;
   stroke([x-4*d,-5,x+3*d,0,x-4*d,5],'#924510bb',5);
   stroke([x-4*d,-6,x+3*d,-1,x-4*d,4],sin(5*t-i)>0?'#fff2bb':'#fed998',3)
  }
 }
 if(p.pulse>0){
  c.save();c.globalAlpha*=p.pulse;
  for(let i=-1;i<=1;i++)gleam(i*w*.25,-24-(1-p.pulse)*26,7*p.pulse+3);
  c.restore()
 }
}
function spring(p,t,small){
 const d=p.dir||1,q=p.pulse||0;
 // First compress, then overshoot, with two damped recoil cycles.
 const v=14*q*q*sin((1-q)*14+.16);
 if(q&&!small)for(const sign of [-1,1]){
  c.save();c.globalAlpha*=q;
  at(sign*(69+18*(1-q)),-10-26*(1-q),.27*sign,()=>{
   stroke([0,0,0,-14],ink,5);stroke([0,0,0,-14],ivory,2.4)
  });c.restore()
 }
 box(-65,14,130,19,7,mint(14,19),ink,4);
 for(let j=-1;j<=1;j+=2)bolt(j*52,23);
 box(-18,-20+v,36,39-v,5,steel(-20+v,39-v));
 for(let j=0;j<3;j++){
  let y=-9+j*11+v*(1-j/3),h=7-v*.18;
  stroke([-36,y-h,36,y+1],'#462431',10);stroke([-36,y-h,36,y+1],'#a66a21',5);
  stroke([36,y-h,-36,y+1],ink,11);stroke([36,y-h,-36,y+1],gold,6);
  stroke([34,y-h-1,-34,y],ivory,2)
 }
 at(0,v,0,()=>{
  box(-66,-32,132,20,8,ruby(-32,20),ink,4);
  stroke([-58,-28,55,-28],'#ffce95',3.5);
  for(let j of [-1,1])bolt(j*52,-21,5);
  dot(0,-19,19,brass(-37,37));dot(0,-19,15,'#e43628',ink,2);
  arrow(0,-19,d>0?-.84:-2.3,.65+.09*q)
 })
}
function fan(p,t,small){
 const force=p.pulse||0;
 if(!small){
  c.save();c.globalAlpha*=.8;
  for(let i=0;i<3;i++){
   const y=(i-1)*28+4*sin(4*t+i),a=(t*1.36+i*.38)%1;
   c.save();c.globalAlpha*=(.84+.16*force)*sin(a*PI);
   at(54+a*112,y,0,()=>{
    path('M0 0C30 -5 63 12 80 0C96 -12 75 -23 75 -12',null,'#067e9a',6);
    path('M0 0C30 -5 63 12 80 0C96 -12 75 -23 75 -12',null,'#abfeff',3+2*force);
   },1,i===2?-1:1);c.restore()
  }
  c.restore()
 }
 box(-55,-47,104,97,24,oak(-47,97),ink,4);
 for(const j of [-1,1])for(const i of [-1,1])bolt(37*i-4,35*j,5);
 dot(0,0,51,brass(-51,102),ink,4);dot(0,0,45,'#102b33');
 let turn=t*1.4;
 if(!small){
  const q=motion(p,t,!!force);
  q.rotation+=q.dt*(4+5.4*force);turn=q.rotation
 }
 at(0,0,turn,()=>{
  for(let i=0;i<5;i++){
   c.rotate(tau/5);
   path('M0 -5Q-17 -27 1 -40Q12 -45 21 -33Q33 -20 5 -5Z',mint(-41,38),'#02283e',2.2);
   path('M-5 -25Q0 -42 14 -34',null,'#b7fff4',3)
  }
 });
 dot(0,0,14,brass(-14,28),ink,2.7);at(0,0,turn,()=>bolt(0,0));
 if(force){
  c.save();c.globalAlpha*=force;
  for(let i=0;i<3;i++){
   const a=turn+i*tau/3;
   c.beginPath();c.arc(0,0,47,a,a+.68);paint(null,'#fffddc',3)
  }
  c.restore()
 }
 arrow(45+force*(2+2*sin(t*15)),0,0,.9)
}
function portal(p,t,small){
 const q=p.pulse||0;
 if(q&&!small){
  const d=(p.out?1-q:q)*23;
  c.save();c.globalAlpha*=sin(PI*q);
  oval(0,0,59+d,65+d,null,'#532459',6);
  oval(0,0,59+d,65+d,null,'#ffcdff',3);c.restore()
 }
 oval(0,0,59,65,grad(-65,130,'#ffc2ff','#ae52ce','#5c207a'),ink,4);
 oval(0,0,48,54,brass(-54,108));oval(0,0,42,48,grad(-48,96,'#271250','#6735ae','#1695e9'),'#481a57',3);
 c.save();c.scale(.9,1);c.rotate((p.out?-1:1)*(t*1.7-2.1*q));
 for(let i=0;i<6;i++){
  c.rotate(PI/3);
  c.beginPath();c.moveTo(0,-44);c.quadraticCurveTo(-26,-21,-5,-4);c.quadraticCurveTo(-18,-27,0,-44);paint(i%2?'#72eaff':'#d9a9ff',null);
  gleam(0,-42,3.8+sin(i+4*t))
 }
 c.restore();
 for(let j of [-1,1])for(let i of [-1,1])bolt(40*j,39*i,5);
 const breathe=small?0:sin(t*4);
 if(p.out)arrow(p.dir*4*breathe,0,p.dir<0?PI:0,1.26);
 else for(let s of [-1,1])arrow(s*(20+3*breathe),0,s>0?PI:0,.83)
}
function magnet(p,t,small){
 const q=p.pulse||0;
 if(!small&&q)for(const s of [-1,1]){
  c.save();c.globalAlpha*=q;
  at(40*s,44,0,()=>{
   const g=c.createRadialGradient(0,0,5,0,0,46);
   g.addColorStop(0,'#fffcbd');g.addColorStop(1,'#fff62a00');
   dot(0,0,46,g,null)
  });
  c.restore()
 }
 if(!small)for(let s of [-1,1])for(let j=0;j<3;j++){
  const k=(t*1.25+j/3)%1;
  c.save();c.globalAlpha*=(.78+.22*(p.pulse||0))*sin(PI*k);
  at(s*43,58+66*(1-k),.1*s,()=>{path('M-10 0L0 -8L10 0',null,ink,8);path('M-10 0L0 -8L10 0',null,p.pulse?'#fffbc3':'#ffac4c',4.8)});
  c.restore()
 }
 path('M-60 46V-2C-60 -74 60 -74 60 -2V46H20V-2C20 -26 -20 -26 -20 -2V46Z',ruby(-56,95),ink,4);
 path('M-52 9V0Q-52 -42 -5 -47',null,'#ffc681',5);
 for(let s of [-1,1]){
  box(40*s-22,20,44,32,5,steel(20,32),ink,3.5);
  if(q)stroke([40*s-16,48,40*s+16,48],ivory,2+q*(2+sin(t*12)));
  stroke([40*s-9,35,40*s+9,35],'#103c68',5);
  if(s<0)stroke([40*s,26,40*s,44],'#103c68',5)
 }
 dot(0,-34,22,brass(-56,44));dot(0,-34,17,'#0470ac',ink,2);
 arrow(0,-34,p.dir<0?PI:0,.76+.08*q);
 if(q)gleam(14*p.dir,-48,5+2*sin(13*t))
}
function domino(p,t){
 const w=p.w||32,h=p.h||106,k=(p.id||'f0').charCodeAt(1)%3;
 const colors=[['#fd9876','#e2442b','#a62b23'],['#fff193','#efaa27','#a65e16'],['#8fd5c0','#338c7d','#15564e']];
 box(-w/2+4,-h/2+5,w,h,6,'#321c1144',null);
 box(-w/2,-h/2,w,h,6,grad(-h/2,h,...(colors[k]||colors[0])),ink,3);
 stroke([-w/2+4,-h/2+6,-w/2+4,h/2-7],'#fff5c077',2.5);
 stroke([-w/2+2,0,w/2-2,0],'#522615a6',3);
 const q=p.pulse||0;
 for(const y of [-24,24]){
  const n=y<0?k+1:1;
  for(let i=0;i<n;i++){
   const offset=i-(n-1)/2,x=offset*6,yy=y+offset*12;
   dot(x,yy,(n===1?6.2:4.6)+q,ivory,'#62271099',1.8)
  }
 }
 if(q){
  c.save();c.globalAlpha*=q;
  stroke([-10,-h/2+5,10,-h/2+5],ivory,3);
  gleam(8,-h/2,10*q);c.restore()
 }
}
// Küçük atölye simgeleri: topun izi ve sepet kutlaması aynı takımdan.
// Boyalı simgeler (../resim/b/k_*, kp_cark): resim gelmeden alttaki çizim durur.
const SEKIL=[['+kp_cark','yildiz','+kp_cark'],['zarf','kalp','zarf'],['nota','cicek','cicek_sari'],['bulut','kagitucak','yildiz'],['damla','damla','kabarcik'],['kabarcik'],['yildiz','yildiz_m','yildiz_p'],['balik','balik_mavi','balik'],['gezegen','yildiz','hilal'],['yildiz','yildiz_p','yildiz']],ekR={};
function boyaliSekil(ad,w){
 let im;if(ad[0]==='+'){im=ekR[ad];if(!im&&typeof Image!=='undefined'){im=ekR[ad]=new Image();im.src='../resim/b/'+ad.slice(1)+'.webp'}}else im=window.KT?.al(ad);
 if(!im?.naturalWidth)return false;const k=w/Math.max(im.naturalWidth,im.naturalHeight),a=im.naturalWidth*k,b=im.naturalHeight*k;c.drawImage(im,-a/2,-b/2,a,b);return true
}
function simge(p,k,r,f){{const S=SEKIL[p]||SEKIL[0];if(boyaliSekil(S[k%S.length],r*2.5))return}
 const g=r/16;
 c.save();c.scale(g,g);
 if(p===0){for(let i=0;i<8;i++){c.rotate(PI/4);box(-3.4,-17,6.8,9,2,f,null)}dot(0,0,11,f,null);dot(0,0,4.4,'#5a2a18',null)}
 else if(p===1&&k%3){box(-16,-11,32,23,3,'#fff4d2','#7a3a1c',2.2);path('M-15 -9L0 4L15 -9',null,k%2?'#e8432f':'#2f77c4',3)}
 else if(p===2){path('M-5 9V-15L13 -19V4',null,f,4.6);oval(-10,10,7,5.4,f,null);oval(8,5,7,5.4,f,null)}
 else if(p===3){path('M-12 9C-24 8 -20 -8 -11 -6C-9 -19 9 -18 10 -6C22 -7 22 9 12 9Z',k%3?'#ffffff':f,'#4a94c4',1.6)}
 else if(p===4){path('M0 -18C4 -7 13 -2 10 8C7 17 -7 17 -10 8C-13 -2 -4 -7 0 -18Z',k%3?'#aef4ff':f,'#ffffffb0',1.8);path('M-5 5Q-4 10 1 11',null,'#ffffffd0',2.6)}
 else if(p===5){dot(0,0,14,'#c8fbff66','#ffffffe0',2.2);path('M-8 -3Q-7 -9 -1 -10',null,'#fff',3)}
 else if(p===6){if(k%3===0)star(0,0,16,f,null);else path('M-15 5Q-8 -12 0 0Q8 12 15 -5',null,f,6)}
 else if(p===7){if(k%2)path('M-17 0Q-9 -12 0 0Q9 -12 17 0',null,'#fff6e0',4.4);else{path('M-15 3H15L9 12H-9Z',f,'#5a2a18',2);path('M0 -16V0H-12ZM3 -13L13 0H3Z','#fff6e0','#5a2a18',1.8)}}
 else if(p===8){if(k%3===1){dot(0,0,9,f,null);c.rotate(-.4);oval(0,0,17,5,null,'#fff0c4',2.6)}else star(0,0,15,f,null)}
 else gleam(0,0,17);
 c.restore()
}
const renkler=[['#ffc53a','#fff3c8','#ff8a5a'],['#e8432f','#fff4d2','#2f77c4'],['#ffd34a','#ffb0d2','#7ff0dc'],['#ffd257','#ffffff','#ff9a5c'],['#8ff0d8','#ffcf57','#e8fffb'],['#ffd0e6','#c8fbff','#fff0c0'],['#ffd257','#ff6a55','#6fdcf0'],['#ff8a5c','#6fd0c4','#ffe0a0'],['#ffd75c','#d8b4ff','#8ff0ff'],['#ffcf5c','#7af0f0','#ff9a6a']];
// Topun arkasında kısa, incelen bir kurdele ve seyrek simgeler.
const izler=new WeakMap();
function iz(b,t){
 let q=izler.get(b);if(!q){q={p:[],n:0};izler.set(b,q)}
 const a=q.p,son=a[a.length-1];
 if(son&&(t<son.t||Math.hypot(son.x-b.x,son.y-b.y)>130))a.length=0;
 if(!a.length||Math.hypot(a[a.length-1].x-b.x,a[a.length-1].y-b.y)>9)a.push({x:b.x,y:b.y,t,k:q.n++});
 while(a.length&&(t-a[0].t>.46||a.length>26))a.shift();
 if(a.length<2)return;
 const pg=window.ATOLYE||0,rk=renkler[pg]||renkler[0],w=b.r||32;
 c.save();c.lineCap='round';
 for(let j=0;j<2;j++)for(let i=1;i<a.length;i++){
  const u=1-(t-a[i].t)/.46;if(u<=0)continue;
  c.globalAlpha=(j?.5:.34)*u;c.beginPath();c.moveTo(a[i-1].x-b.x,a[i-1].y-b.y);c.lineTo(a[i].x-b.x,a[i].y-b.y);
  c.lineWidth=w*(j?.62:1.34)*u;c.strokeStyle=j?'#fff8dc':rk[0];c.stroke()
 }
 for(const s of a){if(s.k%5)continue;const u=(t-s.t)/.46;if(u<.12||u>1)continue;
  c.globalAlpha=.95*(1-u);at(s.x-b.x+sin(s.k*2.3)*15*u,s.y-b.y+cos(s.k*1.7)*13*u-9*u,sin(s.k)*.5,()=>simge(pg,s.k,10+3*sin(PI*u),rk[(s.k/5|0)%3]))}
 c.restore()
}
let sepet=null;const kutlama=new WeakMap();
function ball(b,t){
 const speed=Math.hypot(b.vx||0,b.vy||0);
 if(speed>70)iz(b,t);
 // Sepete girdiği an: motor hızı sıfırlar, top ağzın içinde süzülür.
 if(sepet&&b.vx===0&&b.vy===0&&abs(b.x-sepet.x)<84&&b.y>=sepet.y-13&&b.y<=sepet.y+80&&kutlama.get(sepet)?.b!==b)kutlama.set(sepet,{b,t});
 const boyali=window.BOYA?.ek('top');
 if(boyali){at(0,0,0,()=>boyali(c,b),(b.r||32)/32);return}
 at(0,0,0,()=>{
  oval(4,30,26,6,'#2a0d0a40',null);
  const g=c.createRadialGradient(-10,-13,2,2,3,34);
  ['#ffc08a','#ff5a36','#e02f1f','#a8191b','#6f0f1a'].forEach((k,i)=>g.addColorStop([0,.2,.55,.84,1][i],k));
  dot(0,0,32,g,null);
  c.save();c.clip();
  c.save();c.rotate(b.angle||0);
  path('M-34 -7Q0 -11 34 -7V7Q0 11 -34 7Z','#fff8e6','#a82a1c',1.6);
  for(let s of [-1,1]){dot(s*21,0,3.4,'#ffb52e','#8a3a12',1.2)}
  dot(0,0,11.5,brass(-12,24),ink,2.2);dot(0,0,8,'#fff4c4',null);star(0,.4,7.4,'#ee4a2c',null);
  c.restore();
  // alttan yansıyan ışık ve üst cila yerinde durur, top dönse de
  c.beginPath();c.arc(0,0,27.6,.35,1.5);paint(null,'#ffb08a9c',4);
  const v=c.createLinearGradient(0,-32,0,2);v.addColorStop(0,'#ffffffa6');v.addColorStop(1,'#ffffff00');
  oval(-3,-16,22,13,v,null);
  c.restore();
  at(-13,-16,-.6,()=>oval(0,0,7.5,4.2,'#ffffffe8',null));dot(-3,-23,2,'#ffffffcc',null);
  dot(0,0,32,null,ink,4)
 },(b.r||32)/32)
}
// Sepet kutlaması: her atölyenin kendi fıskiyesi (1,5 sn, yumuşak).
function patla(g,t){
 const q=kutlama.get(g);if(!q)return;
 const u=(t-q.t)/1.5;if(u<0||u>=1)return;
 const pg=window.ATOLYE||0,rk=renkler[pg]||renkler[0],o=1-(1-u)**3,yuzer=pg===5||pg===3||pg===2;
 c.save();
 if(u<.6){const k=u/.6,gr=c.createRadialGradient(0,-20,8,0,-20,150);gr.addColorStop(0,rk[1]+'b0');gr.addColorStop(1,rk[1].slice(0,7)+'00');c.globalAlpha=sin(PI*k);dot(0,-20,150,gr,null);
  c.globalAlpha=1-k;oval(0,4,90+70*k,24+22*k,null,rk[0],7*(1-k)+1)}
 c.globalAlpha=1;
 if(pg===4)for(let i=-3;i<=3;i++){const h=(118-14*abs(i))*sin(PI*min(1,u*1.25));if(h<4)continue;c.globalAlpha=.8*(1-u);c.beginPath();c.moveTo(i*14,0);c.quadraticCurveTo(i*26,-h*1.5,i*46,-h*.25);paint(null,i%2?'#8fe8ff':'#e8fffb',7)}
 if(pg===8){c.globalAlpha=(1-u)*.9;for(let j=0;j<2;j++){oval(0,-46,(70+50*j)*o,(20+14*j)*o,null,rk[j],4)}}
 if(pg===9){const y=-190*u*u-10;c.globalAlpha=1-u**4;at(0,y-34,0,()=>{if(boyaliSekil('roket',96))return;path('M-9 30Q0 66 9 30Z','#ffcf5c',null,1);path('M-14 8L-26 32L-11 26H11L26 32L14 8Z','#ee4a2c',ink,3);path('M0 -46Q-22 -18 -15 28H15Q22 -18 0 -46Z','#fff4d2',ink,3);dot(0,-10,7.5,'#5fd8f0',ink,2.4)});
  for(let i=0;i<7;i++){const s=(i-3)/3;c.globalAlpha=.62*(1-u);dot(s*95*o,-6-14*cos(i*2),(12+16*o)*(1-u*.5),'#ffe2b8',null)}}
 if(pg===0){c.globalAlpha=1-u;for(const s of [-1,1])at(s*64*o,-58*o,s*t*3,()=>simge(0,0,30*sin(PI*min(1,u*1.4+.15)),rk[s>0?0:2]))}
 for(let i=0;i<18;i++){
  const a=-PI/2+(i-8.5)*.155+sin(i*7)*.08,v=95+165*((i*.618)%1),x=cos(a)*v*o*1.05,y=yuzer?sin(a)*v*o*.8-60*u*u+8*sin(t*5+i):sin(a)*v*o*1.12+210*u*u;
  const b=min(1,u*7)*(1-u**4);c.globalAlpha=b;
  at(x,y,yuzer?.25*sin(t*3+i):i+u*4*(i%2?1:-1)*(pg===4?0:1),()=>simge(pg,i,(11+5*abs(sin(i*1.9)))*(yuzer?1+.35*u:1),rk[i%3]))
 }
 c.restore()
}
function goal(g,t,won){
 sepet=g;patla(g,t);
 const age=motion(g,t,won).age;
 const recoil=won?Math.exp(-age*5)*sin(age*20):0;
 const boyali=window.BOYA?.ek('sepet');
 if(boyali){boyali(c,g,t,won,recoil);return}
 oval(3,104,78,9,'#2b120a4c',null);
 c.translate(0,102);c.scale(1+.064*recoil,1-.14*recoil);c.translate(0,-102);
 path('M-82 0L-66 90Q-64 101 -53 102H53Q64 101 66 90L82 0Z',grad(0,102,'#b26a32','#e0ad64','#a86d36'),ink,4);
 c.save();
 c.clip(new Path2D('M-80 2L-64 90Q-62 99 -53 100H53Q62 99 64 90L80 2Z'));
 for(let j=0;j<4;j++){
  for(let i=-5;i<=5;i++){
   const x=18*i+(j%2?9:0),y=39+j*18;
   oval(x,y,7.8,6.5,(i+j)%2?'#ffe39e91':'#ab632667','#813f1740',1.6)
  }
 }
 const glint=c.createLinearGradient(-75,0,75,0);
 glint.addColorStop(0,'#6c300782');glint.addColorStop(.24,'#fffcbb3a');glint.addColorStop(.59,'#ffec9b18');glint.addColorStop(1,'#6c300784');
 c.fillStyle=glint;c.fillRect(-81,0,162,104);c.restore();
  // atölyenin renginde kurdele
 path('M-79 26Q0 58 79 26L76.5 42Q0 74 -76.5 42Z',grad(26,40,'#fff6dc',oda().ton,golge()),ink,2.6);
 path('M-73 34Q0 63 73 34',null,'#ffffff70',2.4);
 oval(0,5,89,25,brass(-18,46),ink,4);
 oval(0,1,81,17,grad(-16,34,'#341604','#704222'),ink,3);
 path('M-80 6Q0 35 80 6',null,'#ffe2a3',3);
 for(const s of [-1,1]){
  at(s*85,7,-s*.58*recoil,()=>{
   oval(0,14,9,17,brass(-4,36),ink,3);
   oval(0,14,4,9,'#95521b',ink,2)
  })
 }
 if(won){
  star(0,62,38,grad(21,73,'#fff689','#ffd227','#ff890b'),ink,.07*sin(3*t));
  eyes(0,59,10,t,true);
  for(let j=0;j<5;j++)gleam(sin(j*4.5)*80,-10-46*((j*.2+t)%1),6+2*sin(t*5+j))
 }else{
  path('M0 63C-46 34 -52 88 0 63C46 34 52 88 0 63Z',grad(44,40,'#fff6dc',oda().ton,golge()),ink,2.8);
  dot(0,63,25,brass(37,50),ink,3);
  dot(0,63,20,ruby(43,40),'#8b2814',2);
  dot(0,63,9+sin(4*t)*1.4,ivory,null);
  for(let j=0;j<3;j++)gleam((j-1)*52,-31-8*cos(4*t+j),5+3*sin(t*3+j))
 }
}
function start(s,t,running){
 // Leave breathing room under the brass name plate.
 const head=(s.x>420&&s.x<1110)||Math.abs(s.x-1410)<95?146:
    (Math.abs(s.x-121)<95||Math.abs(s.x-1192)<95?140:0);
 if(head&&s.y<head+75)c.scale(1,Math.max(.68,(s.y-head)/75));
 const age=motion(s,t,running).age;
 const open=running?1-Math.exp(-age*22)*cos(age*24):0;
 const boyali=window.BOYA?.ek('kapi');
 if(boyali){boyali(c,s,t,running,open);return}
 box(-42,-76,84,30,10,grad(-76,30,'#fff3d6',oda().ton2,oda().ton2,'#4a1f24'),ink,3.2);stroke([-33,-71,33,-71],'#ffffff9c',2.6);
 bolt(-27,-62);bolt(27,-62);
 for(const side of [-1,1])at(side*18,-50,-.75*side*open,()=>{
  path('M0 0Q35 16 17 53L10 49Q23 19 -6 9Z',brass(0,53),ink,3);
  dot(0,4,9,mint(-5,18));bolt(0,4,4)
 },side,1);
 dot(0,-55,17,brass(-72,34));arrow(0,-55+(running?0:2*sin(t*4)),PI/2,.72)
}
const pieces={ramp,spring,fan,portal,magnet,domino};
// Boyalı resim hazırsa o, değilse elle çizilmiş eski hâli (boya.js).
function bul(type){const b=window.BOYA?.bul(type);return b?(p,t,small)=>b(c,p,t,small):pieces[type]||custom(type)}
function custom(type){const f=window.PARTS?.[type];return f&&((p,t,small)=>f(c,p,t,small))}
function draw(ctx,p,t,fn,x=p.x,y=p.y,s=1,small=false,won=false){
 if(!fn)return;
 c=ctx;c.save();c.translate(x,y);c.scale(s,s);c.rotate(fn===ball?0:p.angle||0);c.lineJoin=c.lineCap='round';
 if(fn!==ball&&fn!==start&&p.pulse>0){const r=max(p.w||90,p.h||90)*.77;const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#fffaa5a6');g.addColorStop(1,'#ffdf5200');c.save();c.globalAlpha*=p.pulse;dot(0,0,r,g,null);c.restore()}
 fn(p,t,small||won);
 c.restore()
}
window.Toy={
 piece(c,p,t=0){draw(c,p,t,bul(p.type))},
 ball(c,b,t=0){draw(c,b,t,ball)},
 start(c,s,t=0,running=false){draw(c,s,t,start,s.x,s.y,1,false,running)},
 goal(c,g,t=0,won=false){draw(c,g,t,goal,g.x,g.y,1,false,won)},
 icon(c,p,x,y,size,t=0){
  const a=p.angle||0,u=abs(cos(a)),v=abs(sin(a)),w=p.w||120,h=p.h||110;
  draw(c,p,t,bul(p.type),x,y,size/max(w*u+h*v,w*v+h*u),true)
 }
};
})();

