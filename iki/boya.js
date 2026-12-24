// Boyalı parçalar: resimler ../resim/b/p3_*.webp. Çarpışma ölçüleri ve hareketler eski çizimdekiyle aynıdır.
// Bir parçanın resimleri gelmeden eski çizimi durur (bul() null döner).
(()=>{
'use strict';
const {PI,sin,cos,max,min,abs}=Math,tau=PI*2,G=760,ink='#3b1d10',ivory='#fff3cf';
const im={},once=new Map();
function yukle(...adlar){
 if(typeof Image==='undefined')return;
 for(const a of adlar){const i=new Image();i.onload=()=>{im[a]=i};i.src='../resim/b/p3_'+a+'.webp'}
}
let c;
// ---- ortak araçlar ----
function at(x,y,a,fn,sx=1,sy=sx){c.save();c.translate(x,y);if(a)c.rotate(a);if(sx!==1||sy!==1)c.scale(sx,sy);fn();c.restore()}
function koy(ad,x,y,w,h){c.drawImage(im[ad],x,y,w,h)}
function orta(ad,w,h=w){c.drawImage(im[ad],-w/2,-h/2,w,h)}
function soluk(k,fn){if(k<=.003)return;c.save();c.globalAlpha*=min(1,k);fn();c.restore()}
function hale(x,y,r,renk,rx=r){c.save();c.translate(x,y);c.scale(rx/r,1);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,renk);g.addColorStop(1,renk.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()}
function golge(x,y,w,h){hale(x,y,h,'#1a0a0670',w)}
// Bir kez hazırlanıp saklanan küçük tuvaller (piksel okunmaz).
function hazir(k,w,h,fn){
 let v=once.get(k);
 if(!v){
  if(once.size>150)once.clear();
  v=document.createElement('canvas');v.width=Math.ceil(w*2);v.height=Math.ceil(h*2);
  const eski=c;c=v.getContext('2d');c.scale(2,2);fn(w,h);c=eski;once.set(k,v)
 }
 return v
}
// Krem boyalı resmi istenen renge boyar; ışık ve gölgesi kalır.
function renkli(ad,renk,w,h){
 return hazir(ad+renk+w,w,h,()=>{
  koy(ad,0,0,w,h);c.globalCompositeOperation='multiply';c.fillStyle=renk;c.fillRect(0,0,w,h);
  c.globalCompositeOperation='destination-in';koy(ad,0,0,w,h);c.globalCompositeOperation='source-over'
 })
}
const oda=()=>window.TEMA2?.[window.ATOLYE]||{ton:'#ffc53a',ton2:'#e2442f'};
function ok(x,y,a=0,s=1){at(x,y,a,()=>orta('ok',39,35),s)}
function madalyon(x,y,r,renk,a,s=.75){
 const v=hazir('md'+renk+r,r*2,r*2,()=>{
  koy('madalyon',0,0,r*2,r*2);
  c.save();c.beginPath();c.arc(r,r,r*MI,0,tau);c.clip();c.globalCompositeOperation='multiply';c.fillStyle=renk;c.fillRect(0,0,2*r,2*r);c.restore()
 });
 c.drawImage(v,x-r,y-r,r*2,r*2);if(a!==null)ok(x,y,a,s*r/22)
}
const MI=.74; // madalyonun pirinç halkasının iç yarıçapı
function parilti(x,y,r){
 if(r<=0)return;
 hale(x,y,r*1.5,'#fff3b8a0');
 c.beginPath();for(let i=0;i<8;i++){const a=PI*i/4,u=i%2?r*.24:r;c.lineTo(x+u*cos(a),y+u*sin(a))}c.closePath();c.fillStyle='#fffbe2';c.fill()
}
const saatler=new WeakMap();
function saat(p,t){let q=saatler.get(p);if(!q||t<q.t){q={t,a:t*4};saatler.set(p,q)}const d=min(.08,t-q.t);q.t=t;return [q,d]}
// ---- raylar ve raflar: uçlar sabit, orta ahşap döşenir ----
function tahta(ad,w,h){
 const i=im[ad],sw=i.width,sh=i.height,k=h/sh,pay=sw*.07,boy=(sw-2*pay)*k;
 if(boy>=w){const u=w/k;c.drawImage(i,(sw-u)/2,0,u,sh,0,0,w,h);return}
 for(let x=0,j=0;x<w;x+=boy-.5,j++){
  const n=min(boy,w-x);
  c.save();c.translate(x,0);if(j%2){c.translate(n,0);c.scale(-1,1);c.drawImage(i,pay+(boy-n)/k,0,n/k,sh,0,0,n,h)}else c.drawImage(i,pay,0,n/k,sh,0,0,n,h);c.restore()
 }
}
const parca={};
parca.ramp=[['ramp','raf','kapak','vida'],(p,t)=>{
 const w=p.w||260,h=p.h||30,r=w/2,a=p.angle||0,raf=!a||abs(a)>1.5,ton=oda().ton2;
 if(raf&&!a&&w>320&&im.direk)for(const s of [-1,1])koy('direk',s*r*.53-9,4,18,38);
 const v=hazir('r'+raf+w+'x'+h+ton,w+8,h+8,()=>{
  c.translate(4,4);
  c.save();c.beginPath();c.roundRect(3,0,w-6,h,4);c.clip();tahta(raf?'raf':'ramp',w,h);c.restore();
  const kw=min(26,w*.4),kap=hazir('kp'+ton+kw,kw,h+4,()=>{koy('kapak',0,0,kw,h+4);c.beginPath();c.roundRect(1.4,1.4,kw-2.8,h+1.2,4);c.clip();c.globalCompositeOperation='multiply';c.fillStyle=ton;c.fillRect(0,0,kw,h+4);c.globalCompositeOperation='source-over';const g=c.createLinearGradient(0,0,kw*.6,h+4);g.addColorStop(0,'#ffffff80');g.addColorStop(.28,'#ffffff18');g.addColorStop(.6,'#3a0a0a00');g.addColorStop(1,'#3a0a0a70');c.fillStyle=g;c.fillRect(0,0,kw,h+4)});
  for(const x of [0,w-kw]){c.drawImage(kap,x,-2,kw,h+4);
   koy('vida',x+kw/2-5.6,h/2-5.6,11.2,11.2)}
 });
 c.fillStyle='#1a0a0638';c.beginPath();c.roundRect(-r+4*cos(a)+7*sin(a),-h/2+7*cos(a)-4*sin(a),w,h,8);c.fill();
 c.drawImage(v,-r-4,-h/2-4,w+8,h+8);
 if(!raf){
  const d=a<0?-1:1;
  for(let i=-1;i<=1;i++){
   const x=d*i*18,y=1;
   for(const [renk,n,dy] of [['#5a2a12cc',6.4,0],[sin(5*t-i)>0?'#fff1b0':'#f0bd62',3.2,-.6]]){
    c.beginPath();c.moveTo(x-4*d,y-6+dy);c.lineTo(x+3*d,y+dy);c.lineTo(x-4*d,y+6+dy);c.strokeStyle=renk;c.lineWidth=n;c.stroke()}
  }
 }
 if(p.pulse>0)soluk(p.pulse,()=>{for(let i=-1;i<=1;i++)parilti(i*w*.25,-24-(1-p.pulse)*26,7*p.pulse+3)})
}];
parca.spring=[['yaybas','yaysar','taban','madalyon','ok'],(p,t,small)=>{
 const d=p.dir||1,q=p.pulse||0,v=14*q*q*sin((1-q)*14+.16);
 if(q&&!small)soluk(q,()=>{for(const s of [-1,1])at(s*(70+18*(1-q)),-10-26*(1-q),.27*s,()=>{c.strokeStyle=ink;c.lineWidth=6;c.beginPath();c.moveTo(0,0);c.lineTo(0,-14);c.stroke();c.strokeStyle='#ffe9a6';c.lineWidth=3;c.stroke()})});
 golge(0,35,72,7);
 koy('yaysar',-40,-20+v,80,42-v);
 koy('taban',-67,12,134,23);
 at(0,v,0,()=>{koy('yaybas',-68,-34,136,24);madalyon(0,-19,20,'#e23a26',d>0?-.84:-2.3,.68+.09*q)})
}];
parca.fan=[['fangov','kanat','ok'],(p,t,small)=>{
 const f=p.pulse||0,don=abs(p.angle||0)>1.5?-1:1;
 if(!small)for(let i=0;i<3;i++){
  const y=(i-1)*28+4*sin(4*t+i),a=(t*1.36+i*.38)%1;
  soluk((.62+.3*f)*sin(a*PI),()=>at(56+a*112,y,0,()=>{
   for(const [r,n] of [['#0a6c8c88',7],['#dffcff',2.6+2*f]]){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(30,-5,63,12,80,0);c.bezierCurveTo(96,-12,75,-23,75,-12);c.strokeStyle=r;c.lineWidth=n;c.stroke()}
  },1,i===2?-1:1))
 }
 let don2=t*1.4;if(!small){const [q,dt]=saat(p,t);q.a+=dt*(4+5.4*f);don2=q.a}
 // Pervane sola üflerken parça ters döner; gövde ayakta, ışığı sol üstte kalsın.
 c.save();c.scale(don,don);
 golge(-3*don,54,60,8);
 at(-3*don,1,0,()=>orta('fangov',118,114));
 at(-3*don,1,0,()=>{c.save();c.rotate(don2*don);orta('kanat',74);c.restore();
  if(f)soluk(f*.7,()=>{for(let i=0;i<3;i++){const a=don2*don+i*tau/3;c.beginPath();c.arc(0,0,31,a,a+.68);c.strokeStyle='#fffddc';c.lineWidth=3;c.stroke()}})});
 c.restore();
 ok(49+f*(2+2*sin(t*15)),0,0,1)
}];
parca.portal=[['portal','girdap','ok'],(p,t,small)=>{
 const q=p.pulse||0;
 if(!small)hale(0,0,92,'#c07bff66',86);
 if(q&&!small){const d=(p.out?1-q:q)*23;soluk(sin(PI*q),()=>{c.beginPath();c.ellipse(0,0,60+d,66+d,0,0,tau);c.strokeStyle='#7a3aa6';c.lineWidth=8;c.stroke();c.strokeStyle='#ffd9ff';c.lineWidth=3;c.stroke()})}
 c.save();c.beginPath();c.ellipse(0,0,48,54,0,0,tau);c.clip();c.scale(.92,1);c.rotate((p.out?-1:1)*(t*1.7-2.1*q));orta('girdap',118);c.restore();
 orta('portal',122,134);
 const n=small?0:sin(t*4);
 if(p.out)ok(p.dir*4*n,0,p.dir<0?PI:0,1.3);else for(const s of [-1,1])ok(s*(20+3*n),0,s>0?PI:0,.88)
}];
parca.magnet=[['miknatis','madalyon','ok'],(p,t,small)=>{
 const q=p.pulse||0;
 if(!small){
  if(q)soluk(q,()=>{for(const s of [-1,1])hale(38*s,46,48,'#fff08ac8')});
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const k=(t*1.25+j/3)%1;
   soluk((.78+.22*q)*sin(PI*k),()=>at(s*38,62+64*(1-k),.1*s,()=>{for(const [r,n] of [[ink,8.5],[q?'#fffbc3':'#ffc25e',4.6]]){c.beginPath();c.moveTo(-11,0);c.lineTo(0,-8.5);c.lineTo(11,0);c.strokeStyle=r;c.lineWidth=n;c.stroke()}}))
  }
 }
 koy('miknatis',-63,-58,126,112);
 madalyon(0,-33,21,'#2f86c4',p.dir<0?PI:0,.74+.08*q);
 if(q)parilti(15*p.dir,-49,5+2*sin(13*t))
}];
parca.domino=[['domino0','domino1','domino2'],(p,t)=>{
 const w=p.w||32,h=p.h||106,k=(p.id||'f0').charCodeAt(1)%3||0,n0=k+1,q=p.pulse||0;
 const v=hazir('d'+k+w+'x'+h,w+4,h+4,()=>{
  koy('domino'+k,1,1,w+2,h+2);
  for(const s of [-1,1]){const n=s<0?n0:1,cy=h/2+2+s*h*.235;
   for(let i=0;i<n;i++){const o=i-(n-1)/2,x=w/2+2+o*w*.24,y=cy+o*h*.13,r=n===1?w*.17:w*.135;
    c.beginPath();c.arc(x,y+.9,r+1.3,0,tau);c.fillStyle='#3b1d10b0';c.fill();
    const g=c.createRadialGradient(x-r*.35,y-r*.4,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#fff3d2');g.addColorStop(1,'#d9b277');c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=g;c.fill()}}
 });
 c.fillStyle='#1a0a0638';c.beginPath();c.roundRect(-w/2+4,-h/2+5,w,h,6);c.fill();
 c.drawImage(v,-w/2-2,-h/2-2,w+4,h+4);
 if(q)soluk(q,()=>parilti(8,-h/2,11*q))
}];
parca.earlyBelt=[['bant','cark','ok'],(p,t)=>{
 c.scale(p.dir===-1?-1:1,1);
 golge(0,29,122,7);
 koy('bant',-123,-34,246,48);
 const dis=hazir('dis',8,7,()=>{const g=c.createLinearGradient(0,0,0,7);g.addColorStop(0,'#fff0ad');g.addColorStop(.5,'#d9942e');g.addColorStop(1,'#7a3d12');c.beginPath();c.roundRect(1,1,6,5,1.6);c.fillStyle=g;c.fill();c.strokeStyle=ink;c.lineWidth=1.2;c.stroke()});
 for(let i=0;i<16;i++){const dx=((i*11+t*(p.on?96:20))%176)-88;c.drawImage(dis,dx-4,1.5,8,7)}
 for(let j=-1;j<=1;j++){golge(75*j,24,17,5);at(75*j,9,t*(p.on?6:1.8),()=>orta('cark',34))};
 for(const x of [-46,46])ok(x,-12,0,.92)
}];
parca.earlyDrum=[['davul','madalyon','ok'],(p,t)=>{
 const q=p.pulse||0;
 c.scale(p.dir===-1?-1:1,1);golge(0,38,74,8);c.translate(0,q*8);c.scale(1+.045*q,1-.2*q);
 koy('davul',-79,-46,158,86);
 if(q)soluk(q,()=>{for(let i=0;i<2;i++){c.beginPath();c.ellipse(0,-33,28+38*(1-q)+i*12,6+6*(1-q)+i*2,0,0,tau);c.strokeStyle='#ffffffb0';c.lineWidth=2.4;c.stroke()}});
 madalyon(0,7,22,'#2f9c9c',-.92,.74)
}];
const ray=p=>max(0,min(p.rise,(p.base??p.y)-261));
parca.earlyLift=[['asansor','ray','cark','ok'],(p,t,small)=>{
 c.scale(p.dir===-1?-1:1,1);
 const r=ray(p);
 if(!small&&r>0){
  const up=(p.base??p.y)-p.y,y=up-r,i=im.ray,kes=min(i.height,r*i.width/12);
  for(const x of [-57,57]){
   c.drawImage(i,0,0,i.width,kes,x-6,y,12,r);
   for(const yy of [up,y])at(x,yy,(x<0?1:-1)*up*.07,()=>orta('cark',24))
  }
  if(up+55<r)soluk(.6,()=>{c.strokeStyle='#fff4c8';c.lineWidth=4;c.beginPath();c.moveTo(-32,y);c.lineTo(2,y);c.moveTo(17,y);c.lineTo(31,y);c.stroke()})
 }
 golge(0,27,74,6);
 koy('asansor',-79,-31,158,54);
 for(const x of [-46,46])at(x,17,-(p.y||0)*.07*(x<0?1:-1),()=>orta('cark',22));
 ok(-19,-7,-PI/2,.95);ok(20,-7,0,.95)
}];
function damla(x,y,r){c.beginPath();c.arc(x,y,r,0,tau);const g=c.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#a9f4ff');g.addColorStop(1,'#1f9fcc');c.fillStyle=g;c.fill();c.strokeStyle='#0f6b9688';c.lineWidth=1.2;c.stroke()}
function sicra(t,y,a){for(let j=0;j<8;j++){const u=(t*1.4+j*.41)%1,x=(j-3.5)*(8+15*u);soluk(a*sin(PI*u),()=>damla(x,y-40*sin(PI*u)+16*u,3+j%4))}}
function kopuk(x,y,r,a=0){if(r>0)at(x,y,a,()=>orta('baloncuk',r*2.06))}
parca.midJet=[['cesme','madalyon','ok'],(p,t,small)=>{
 const q=p.pulse||0;c.scale(p.dir,1);golge(0,47,68,8);
 if(!small){
  const h=12*sin(PI*(p.charge||0));
  if(q>0){
   c.save();
   const sec=min(.245,(1-q)/2.6),dx=abs(p.speed)*sec,dy=-72-p.lift*sec+.5*G*sec*sec;c.globalAlpha*=min(1,q*1.8);
   for(const [n,r,o] of [[25,'#0b6f9ccc',0],[20,'#3cc7e8',0],[9,'#a9f1ff',-3],[3.5,'#ffffff',-6]]){c.beginPath();c.moveTo(o,-38);c.quadraticCurveTo(dx*.31+o,-67-p.lift*sec*.54,dx+o,dy);c.lineWidth=n*(.54+.46*q);c.strokeStyle=r;c.stroke()}
   c.translate(dx,dy);sicra(t,0,1);c.restore()
  }
  // Ağızda kaynayan su; güç toplarken yükselir.
  at(4,-34,.3,()=>{
   for(const [k,r] of [[1,'#0b6f9cb0'],[.84,'#3cc7e8'],[.5,'#b9f5ff']]){c.beginPath();c.moveTo(-15*k,3);c.bezierCurveTo(-24*k,-34*k,-13*k,-50*k,-3*k,-58*k+3*sin(t*7));c.bezierCurveTo(4*k,-50*k,8*k,-60*k,13*k,-46*k+3*sin(t*6));c.bezierCurveTo(24*k,-32*k,16*k,-10*k,15*k,3);c.closePath();c.fillStyle=r;c.fill()}
  },1,.42+h*.011);
  if(!q&&!p.spent)sicra(t,-52-h*.85,.6)
 }
 koy('cesme',-68,-46,136,93);
 madalyon(0,12,19,'#1b8fb0',-.86,.78)
}];
parca.midBubble=[['kopuk','baloncuk','madalyon','ok'],(p,t,small)=>{
 c.scale(p.dir,1);const q=p.pulse||0;golge(0,48,66,8);
 koy('kopuk',-68,-36,136,83);
 for(let i=0;i<4;i++)kopuk(i*25-38,-24-4*sin(t*4+i),10+i%2*4,.21*i);
 madalyon(0,15,21,'#a03a86',-1,.74);
 if(!small&&p.charge){
  const d=min(1,p.charge*8),x=p.bx*p.dir;kopuk(x,p.by,22+22*d+1.8*sin(10*t),.32*sin(t*6));
  for(let i=0;i<3;i++){const u=(p.charge*4+i/3)%1;soluk(sin(PI*u),()=>kopuk(x+23*sin(t*4+i*2),p.by+39+u*54,4+3*u,i))}
 }else if(!small&&q>0)soluk(q,()=>{for(let i=0;i<7;i++)kopuk(p.bx*p.dir+(41+45*(1-q))*cos(i*.9),p.by+(41+29*(1-q))*sin(i*.9)-24*(1-q),4+7*q,i)});
 else if(!p.spent){const f=small?.7:1;kopuk(16,-34-14*f+3*sin(3*t),24*f,.15);if(!small)kopuk(39,-69-10*sin(3*t),9,-.31)}
}];
parca.midCannon=[['namlu','teker','taban','madalyon','ok'],(p,t,small)=>{
 c.scale(p.dir,1);const q=p.pulse||0,at0=p.charge||0;golge(2,61,72,8);
 if(!p.spent||at0){
  const f=1-at0,fx=-31-26*f,fy=18-72*f+34*f*f;
  for(const [n,r] of [[8,ink],[4.6,'#c98b45'],[1.6,'#ffe2a6']]){c.beginPath();c.moveTo(-31,18);c.quadraticCurveTo(-31-13*f,18-36*f,fx,fy);c.strokeStyle=r;c.lineWidth=n;c.stroke()}
  if(at0){hale(fx,fy,26,'#ffb52ed0');parilti(fx,fy,12+2*sin(t*9))}
  else{c.beginPath();c.arc(fx,fy,4.6,0,tau);c.fillStyle='#e8503a';c.fill();c.strokeStyle=ink;c.lineWidth=1.8;c.stroke()}
 }
 const a=Math.atan2(-p.lift,abs(p.speed));
 at(-11,6,a+.08*sin(PI*at0),()=>{
  c.translate(-17*q*q+4*q*sin((1-q)*12),0);
  koy('namlu',-52,-33,114,66);
  if(at0)hale(56,0,34,'#ffe06ab0',12);
  if(!small&&q)at(58+54*(1-q),0,0,()=>soluk(q,()=>{
   for(let i=-2;i<=2;i++){const r=13+13*(1-q),x=i*i*-3+6,y=i*15;const g=c.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);g.addColorStop(0,'#fffdf4');g.addColorStop(.7,'#f6dcb4e0');g.addColorStop(1,'#d9a87400');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
   parilti(14,0,16*q)}))
 });
 koy('taban',-60,31,124,21);
 for(const x of [-36,36])at(x,36,0,()=>orta('teker',52));
 madalyon(-11,6,25,'#2d62ad',a,.68)
}];
// ---- atölyenin taşıyıcı direği ----
parca.midTrim=[['yaprak','tarak','sutun','tepe'],(p,t)=>{
 c.translate(0,p.h*.5-15);
 if(p.theme===2){
  const h=p.h-34,v=hazir('st'+h,36,h,()=>{const i=im.sutun,k=36/i.width,boy=i.height*k;for(let y=0;y<h;y+=boy)c.drawImage(i,0,0,i.width,min(boy,h-y)/k,0,y,36,min(boy,h-y))});
  c.drawImage(v,-18,-p.h+30,36,h)
 }
 if(p.theme===0)at(0,-8,.03*sin(t*3),()=>orta('yaprak',100,40));
 else if(p.theme===1)koy('tarak',-30,-42,60,56);
 const renk=['#7fd06a','#f08ab8','#37c0dc'][p.theme];
 koy('tepe',-34,-14,68,33);koy('tepe',-28,-p.h+13,56,27);
 for(const [x,y,r] of [[0,-1.5,6.4],[0,-p.h+26,5]]){const g=c.createRadialGradient(x-r*.35,y-r*.4,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.4,renk);g.addColorStop(1,'#4a2433');c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=g;c.fill();c.strokeStyle=ink;c.lineWidth=1.4;c.stroke()}
}];
// ---- köprü, gezegen, roket ----
const yumusak=u=>{u=max(0,min(1,u));return u*u*(3-2*u)};
function giris(x,y,k,t){ // topun gireceği yer: nane rengi ok ve küçük tabak
 at(x,y,0,()=>{hale(0,0,34,'#fff8a466');at(0,2.4*sin(4*t),PI/2,()=>{const v=renkli('ok','#8ff0d4',39,35);c.drawImage(v,-19,-17,38,34)});koy('canak',-24,20,48,13)},k)
}
function cikis(x,y,a,k){at(x,y,a,()=>c.drawImage(renkli('ok','#ff8f6a',39,35),-19.5,-17.5,39,35),k)}
function kivilcim(p,x,y){
 if(!(p.pulse>0))return;const son=p.travel===1,z=1-p.pulse;
 for(let i=0;i<6;i++){const a=i*PI/3+.36*z,r=son?36+28*z:39+16*p.pulse;parilti(x+cos(a)*r,y+sin(a)*r,(son?12:9)*p.pulse)}
}
function kuyruk(p,x,y,gez){
 if(!(p.travel>0&&p.travel<1))return;
 for(let i=1;i<=6;i++){
  const u=p.travel-(gez?.028:.046)*i;if(u<0)break;
  const a=gez?1.25*tau*u*(1.45-.45*u):PI*yumusak(u),r=gez?90:104;
  hale(x-r*cos(a),y-r*sin(a),15-1.6*i,i%2?'#ffe074e0':'#fff8d0e0')
 }
}
function gosteri(p,t){
 if(!p.celebrate)return;const z=1-p.pulse;
 if(p.show==='boat'&&p.y<690){
  at(-74+148*z,54+2*sin(8*t),.06*sin(7*t),()=>{
   const g=c.createLinearGradient(0,0,0,16);g.addColorStop(0,'#ff8a5c');g.addColorStop(1,'#a82a24');
   c.strokeStyle=ink;c.lineWidth=2.4;c.beginPath();c.moveTo(-31,0);c.lineTo(31,0);c.quadraticCurveTo(26,15,16,15);c.lineTo(-18,15);c.quadraticCurveTo(-28,12,-31,0);c.closePath();c.fillStyle=g;c.fill();c.stroke();
   const s=c.createLinearGradient(0,-30,22,0);s.addColorStop(0,'#fffdf0');s.addColorStop(1,'#eec07a');
   c.beginPath();c.moveTo(1,-31);c.quadraticCurveTo(22,-20,23,-5);c.lineTo(1,-5);c.closePath();c.fillStyle=s;c.fill();c.stroke();
   for(let i=-2;i<=2;i++)damla(i*15,18+2*sin(t*6+i),4);if(p.duet)parilti(-20,-14,11)});
  return
 }
 if(!(p.pulse>0))return;
 soluk(min(1,p.pulse*1.55),()=>{
  if(p.show==='meteor')for(let j=0;j<(p.duet?4:2);j++){
   const x=-68+41*j-39*z,y=-min(p.y-210,145)+46*z-20*(j%2),g=c.createLinearGradient(x,y,x+34,y-24);g.addColorStop(0,'#ffd98ae0');g.addColorStop(1,'#ffae4f00');
   c.beginPath();c.moveTo(x-3,y-4);c.lineTo(x+34,y-24);c.lineTo(x+4,y+4);c.fillStyle=g;c.fill();parilti(x,y,10+1.5*sin(5*t+j))}
  else if(p.show==='spark')for(const s of (p.duet?[-1,1]:[-1])){
   if(p.x+s*p.dir*68<64||p.x+s*p.dir*68>1472)continue;
   for(let j=0;j<8;j++){const a=PI*j/4,r=12+43*z,x=s*68+cos(a)*r,y=-(p.offset||0)-9+r*sin(a)+13*z*z;hale(x,y,11,['#fff8d0ff','#ff8c6eff','#3ee5d4ff','#ffd044ff'][j%4])}}
 })
}
function yorunge(x,y,r,a0,a1,bos){c.save();c.globalAlpha*=.62;c.lineCap='round';c.setLineDash(bos);c.beginPath();c.arc(x,y,r,a0,a1);c.strokeStyle='#5a2a1266';c.lineWidth=7;c.stroke();c.strokeStyle='#fff0b8';c.lineWidth=4.4;c.stroke();c.restore()}
parca.lateBridge=[['kopru','kol','canak','direk','cark','madalyon','ok'],(p,t,small)=>{
 c.scale(p.dir,1);
 const a=PI*yumusak(p.travel||0);
 if(!small)yorunge(0,-40,103,PI,tau,[6,11]);
 golge(0,38,122,7);
 for(const d of [-1,1])koy('direk',104*d-23,-31,46,68);
 koy('kopru',-124,-16,248,44);
 at(0,-6,a,()=>koy('kol',-112,-7.5,126,15));
 at(-104*cos(a),-6-104*sin(a),0,()=>koy('canak',-46,-21,92,36));
 at(0,-6,a,()=>orta('cark',60));
 if(!p.used)giris(-104,-46,small?1.6:1.08,t);
 cikis(58,-26,-.12,small?1.18:1);
 kuyruk(p,0,-44,false);kivilcim(p,-104*cos(a),-44-104*sin(a));gosteri(p,t)
}];
function halka(on){ // gezegenin pirinç halkası: arkası gövdenin ardında, önü önünde
 const [a0,a1]=on?[.02,PI-.02]:[PI,tau];
 at(0,0,-.32,()=>{for(const [n,r] of [[14,ink],[9.5,'#b8701f'],[6.6,'#f0b445'],[2.2,'#fff3b8']]){c.beginPath();c.ellipse(0,n===2.2?-1.8:0,83,21,0,a0,a1);c.strokeStyle=r;c.lineWidth=n;c.stroke()}
  if(on){c.beginPath();c.ellipse(0,2.2,83,21,0,a0,a1);c.strokeStyle='#d2442fcc';c.lineWidth=1.8;c.stroke()}})
}
parca.latePlanet=[['gezegen','canak','ok'],(p,t,small)=>{
 c.scale(p.dir,1);
 if(!small){hale(0,0,88,'#c79bff55');yorunge(0,0,90,0,tau,[5,13])}
 halka(false);
 at(0,0,0,()=>orta('gezegen',113),p.dir,1); // yüz iki yönde de aynı ışıkta
 halka(true);
 const u=t*1.32;parilti(68*cos(u),68*sin(u),11+2*sin(t*4));
 if(!p.used)giris(small?-73:-90,-23,.98,t);
 cikis(40,-65,-.08,small?1.18:1);
 kuyruk(p,0,0,true);kivilcim(p,p.travel===1?0:-90,p.travel===1?-90:0);gosteri(p,t)
}];
parca.lateRocket=[['roket','taban','alev','ok','canak','madalyon'],(p,t,small)=>{
 c.scale(p.dir,1);const r=p.offset||0;
 if(!small&&r>55)soluk(.8,()=>{c.setLineDash([8,13]);c.strokeStyle='#fffbda';c.lineWidth=3;c.beginPath();for(const x of [-24,24]){c.moveTo(x,38);c.lineTo(x,73-r)}c.stroke()});
 golge(0,63,60,7);koy('taban',-58,39,116,23);
 at(0,-r,0,()=>{
  if(r>9){hale(0,56,46,'#ffb52e90',30);koy('alev',-18,26,36,62*(.85+.16*sin(t*29)));parilti(-26,62,7);parilti(21,73,6)}
  koy('roket',-40,-20,80,63);madalyon(0,4,17,'#5fc4cf',null);hale(-5,-1,7,'#ffffffb0');koy('canak',-36,-33,72,28);
  if(!p.used)at(0,-50+(small?0:2.3*sin(5*t)),PI/2,()=>c.drawImage(renkli('ok','#8ff0d4',39,35),-13,-14,26,28));
  cikis(48,-20,-.18,.92)
 });
 kivilcim(p,0,-53-r);gosteri(p,t)
}];
// ---- top, sepet, çıkış kapağı (toys.js çağırır) ----
const ek={};
ek.top=[['top'],(b)=>{
 golge(3,31,26,7);
 c.save();c.rotate(b.angle||0);orta('top',65);c.restore();
 // ışık ve gölge top dönse de yerinde durur
 const v=hazir('topisik',66,66,()=>{
  c.translate(33,33);c.beginPath();c.arc(0,0,32.4,0,tau);c.clip();
  let g=c.createRadialGradient(-9,-12,10,0,0,34);g.addColorStop(0,'#ffffff00');g.addColorStop(.62,'#5a0a1000');g.addColorStop(1,'#4a0612a8');c.fillStyle=g;c.fillRect(-33,-33,66,66);
  g=c.createRadialGradient(-12,-15,0,-12,-15,17);g.addColorStop(0,'#ffffffe6');g.addColorStop(.35,'#ffffff66');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(-33,-33,66,66);
  c.beginPath();c.arc(0,0,28,.35,1.5);c.strokeStyle='#ffb48a80';c.lineWidth=4;c.lineCap='round';c.stroke();
  c.beginPath();c.arc(0,0,31.6,0,tau);c.strokeStyle='#42140f';c.lineWidth=2.2;c.stroke()});
 c.drawImage(v,-33,-33,66,66)
}];
ek.sepet=[['sepet','fiyonk','madalyon','yildiz'],(g,t,won,geri)=>{
 golge(3,103,84,9);
 c.translate(0,102);c.scale(1+.064*geri,1-.14*geri);c.translate(0,-102);
 c.beginPath();c.ellipse(0,1,84,26,0,0,tau);c.fillStyle='#3a1a0a';c.fill();const S=SEPET;koy('sepet',S[0],S[1],S[2],S[3]);
 if(won){hale(0,60,62,'#ffe06ac0');at(0,58,.07*sin(3*t),()=>orta('yildiz',84,82));for(let j=0;j<5;j++)parilti(sin(j*4.5)*80,-10-46*((j*.2+t)%1),7+2*sin(t*5+j))}
 else{
  c.drawImage(renkli('fiyonk',oda().ton,88,62),-44,36,88,62);
  madalyon(0,60,21,'#ee4630',null);
  const r=7+sin(4*t)*1.4;hale(0,60,r*2.2,'#fff0b0b0');c.beginPath();c.arc(0,60,r,0,tau);c.fillStyle=ivory;c.fill();
  for(let j=0;j<3;j++)parilti((j-1)*52,-31-8*cos(4*t+j),6+3*sin(t*3+j))
 }
}];
let SEPET=[-96,-31,192,132];
ek.kapi=[['kapi','pence','madalyon','ok'],(s,t,running,acik)=>{
 for(const y of [-1,1])at(y*18,-52,-.75*y*acik,()=>koy('pence',-18,-3,40,59),y,1);
 koy('kapi',-47,-78,94,32);
 madalyon(0,-56,18,oda().ton2,PI/2,.8);
 if(!running)hale(0,-56+2*sin(t*4),9,'#fff6c84d')
}];
// ---- çan, çark, ışık ----
const eskiCan=window.drawChimes;
if(eskiCan)window.drawChimes=(ctx,extras,t,simT)=>{
 if(!['can','cark','ampul','ampulyan'].every(k=>im[k]))return eskiCan(ctx,extras,t,simT);
 const once0=c;c=ctx;
 for(const p of extras||[]){
  const on=p.lit,age=on?max(0,simT-p.at):99,u=min(1,age/.68);
  c.save();c.translate(p.x,p.y);c.scale(p.r/26,p.r/26);
  if(on)hale(0,0,46,'#ffe066c0');
  if(u<1)soluk(1-u,()=>{c.beginPath();c.arc(0,0,21+35*u,0,tau);c.strokeStyle='#ffe28a';c.lineWidth=2.6;c.stroke();for(let j=0;j<6;j++){const a=j*tau/6+u*.37,d=22+45*u;parilti(cos(a)*d,sin(a)*d,8*sin(PI*u))}});
  const k=1+.19*sin(u*PI*3)*(1-u);c.scale(k,k);
  if(p.type==='bell'){c.translate(0,-20);c.rotate(sin(age*30)*(1-u)*.53);koy('can',-23,-6,46,50)}
  else if(p.type==='wheel'){c.rotate(on?age*2+6*u*(2-u):sin(t*.9+p.x)*.1);orta(im.firildak?'firildak':'cark',54)}
  else if(on)koy('ampulyan',-20,-25,40,52);else c.drawImage(renkli('ampul','#a5def2',40,52),-20,-25,40,52);
  c.restore()
 }
 c=once0
};
// ---- kurmalı kuş ----
function kus(ctx,x,y,scale=1,t=0,flap=false){
 if(!im.kus||!im.kuskanat||!im.vida)return false;
 const eski=c;c=ctx;
 const vur=sin(t*18),bob=flap?2.6*vur:1.25*sin(t*3),otus=flap?(1+sin(t*16))*.5:0;
 c.save();c.translate(x,y);c.scale(scale,abs(scale));
 golge(0,59,40,6);
 at(0,58,flap?.02*vur:0,()=>{
  c.scale(1-bob*.006,1+bob*.012);
  if(im.anahtar)at(-24,-66,-.62+.08*sin(t*2),()=>{const s=abs(cos(t*(flap?5:1.1)));koy('anahtar',-17*max(.18,s),-44,34*max(.18,s),48)});
  const K=KUS;koy('kus',K[0],K[1],K[2],K[3]);
  if(otus>.05&&K[4])at(K[4],K[5],.5*otus,()=>{c.beginPath();c.moveTo(-3,-2);c.lineTo(17,0);c.quadraticCurveTo(9,9,-2,7);c.closePath();c.fillStyle='#d9581c';c.fill();c.strokeStyle=ink;c.lineWidth=1.8;c.stroke()});
  if(t%4.2>4.04&&K[6]){c.beginPath();c.arc(K[6],K[7],K[8],0,tau);c.fillStyle='#35b9c4';c.fill();c.beginPath();c.arc(K[6],K[7]-2,K[8]*.8,.35,PI-.35);c.strokeStyle='#143c48';c.lineWidth=2.6;c.lineCap='round';c.stroke()}
  at(KANAT[0],KANAT[1],flap?-.55+.55*vur:-.8+.05*sin(t*3),()=>{koy('kuskanat',-KANAT[2]*.95,-KANAT[3]*.8,KANAT[2],KANAT[3]);koy('vida',-7,-5,8,8)})
 });
 c.restore();c=eski;return true
}
// [x,y,en,boy, gaga x,y, göz x,y,r] ve [omuz x,y, en, boy] — ayaklar (0,0)'da
let KUS=[-52,-116,104,116,38,-81,22,-87.5,6],KANAT=[4,-56,54,38];
const eskiKus=window.songbird;
if(eskiKus)window.songbird=(...a)=>{if(!kus(...a))eskiKus(...a)};
// ---- bağlama ----
const tum=new Set(['can','ampul','ampulyan','kus','kuskanat','anahtar','vida','direk','firildak']);
for(const s of [parca,ek])for(const k in s)for(const a of s[k][0])tum.add(a);
yukle(...tum);
const tamam=e=>e&&e[0].every(k=>im[k]);
const ciz=f=>(ctx,...a)=>{const eski=c;c=ctx;c.save();c.lineJoin=c.lineCap='round';f(...a);c.restore();c=eski};
const cizer={};for(const s of [parca,ek])for(const k in s)cizer[k]=ciz(s[k][1]);
window.BOYA={
 bul:k=>tamam(parca[k])?cizer[k]:null,
 ek:k=>tamam(ek[k])?cizer[k]:null,
 adlar:[...tum],hazir:()=>[...tum].filter(k=>!im[k])
};
const P=window.PARTS||{};
for(const k in P)if(parca[k]){const eski=P[k];P[k]=(ctx,p,t,small)=>(tamam(parca[k])?cizer[k]:eski)(ctx,p,t,small)}
})();
