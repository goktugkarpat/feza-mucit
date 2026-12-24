/* Boyalı ödül oyuncakları (50 tane): resimler resim/b/oy*.webp, hareket burada.
   BOYALI.ekle(eskiSıra, resimAdları, çiz)   BOYALI.ciz(c, eskiSıra, x, y, ölçek, zaman) → çizdi mi
   Resimler ilk istendiğinde yüklenir; hepsi gelene kadar eski çizim durur. PRIZE_SURUM: yeni resimler gelince artar (raf kendini yeniler).
   Yerel alan ~160×130, ortası (0,0), taban y=54. */
window.BOYALI=(()=>{
 'use strict';
 const {sin,cos,PI,max,abs}=Math;
 const yol=((document.currentScript&&document.currentScript.src)||'').replace(/iki\/[^\/]*$/,'')+'resim/b/';
 const R={},T={},B={surum:0};let c,a=0,bekleyen=0;
 // Küçük rafta pürüzsüz dursun diye yarım ve çeyrek boy kopya (yalnız çizim; piksel okunmaz).
 function kucult(k){
  const t=document.createElement('canvas');t.width=max(1,Math.round((k.naturalWidth||k.width)/2));t.height=max(1,Math.round((k.naturalHeight||k.height)/2));
  const g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(k,0,0,t.width,t.height);return t
 }
 function iste(ad){
  if(R[ad])return R[ad];
  const r=R[ad]={ok:0,kat:null,w:1,h:1},m=new Image();bekleyen++;
  const son=ok=>{
   if(ok){r.w=m.naturalWidth;r.h=m.naturalHeight;const y=kucult(m);r.kat=[m,y,kucult(y)];r.ok=1}
   if(!--bekleyen)window.PRIZE_SURUM=++B.surum
  };
  m.onload=()=>son(m.naturalWidth>0);m.onerror=()=>son(0);m.src=yol+ad+'.webp';return r
 }
 // Resmi yükseklik h ile koyar. ax,ay: (x,y) noktasına gelen yer (0–1). kirp: [[u,v]…] yalnız bu çokgenin içi.
 function p(ad,x,y,h,o={}){
  const r=R[ad];if(!r||!r.ok)return;
  const w=h*r.w/r.h,ax=o.ax??.5,ay=o.ay??.5;
  c.save();c.translate(x,y);if(o.r)c.rotate(o.r);if(o.sx!=null||o.sy!=null)c.scale(o.sx??1,o.sy??1);
  if(o.al!=null)c.globalAlpha*=max(0,o.al);
  if(o.kirp){c.beginPath();for(const [u,v] of o.kirp)c.lineTo((u-ax)*w,(v-ay)*h);c.closePath();c.clip()}
  let k=1;if(c.getTransform){const q=c.getTransform();k=h*Math.hypot(q.c,q.d)/(o.sy||1)/r.h}
  c.drawImage(r.kat[k>.5?0:k>.25?1:2],-ax*w,-ay*h,w,h);c.restore()
 }
 // Yere basan gövde: tabanından sallanır, esner.
 const g=(ad,h,o={})=>p(ad,o.x||0,o.y??54,h,{ay:1,...o});
 const w=(f,z=0)=>sin(a*f+z);
 function poz(x,y,r,fn,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore()}
 // Yaylanma: hacmi korunan yumuşak esneme.
 const es=(f,m=.04,z=0)=>{const q=m*w(f,z);return{sx:1-q,sy:1+q}};
 // Yukarı süzülüp kaybolan parça (nota, köpük, duman).
 function uc(ad,x,y,h,z,dx,dy,o={}){
  const u=((a*(o.hiz||.35)+z)%1+1)%1;p(ad,x+dx*u+4*sin(u*7+z*9),y+dy*u,h*(.6+.5*u),{al:Math.min(1,2.6*sin(PI*u)),r:o.don?.3*sin(u*6+z*5):0})
 }
 const parla=(x,y,h,z=0,ad='oy_yildiz')=>p(ad,x,y,h*(.82+.18*w(2.6,z)),{r:.22*w(1.7,z)});
 // Kurma anahtarı: gövdenin arkasında, kendi ekseninde döner.
 const kur=(x,y,h,r=0)=>p('oy_anahtar',x,y,h,{ay:1,r,sx:(q=>abs(q)<.16?.16:q)(cos(a*2.2))});
 const K={p,g,w,poz,es,uc,parla,kur,get a(){return a},get c(){return c}};
 B.ekle=(i,adlar,ciz)=>T[i]={adlar,ciz};
 B.var=i=>!!T[i];
 B.hazir=i=>!!T[i]&&T[i].adlar.map(iste).every(r=>r.ok);
 B.ciz=(ctx,i,x,y,s,t,on=true)=>{
  if(!B.hazir(i))return false;
  const c0=c,a0=a;c=ctx;a=on?t:0;c.save();c.translate(x,y);c.scale(s,s);c.imageSmoothingQuality='high';
  try{T[i].ciz(K)}finally{c.restore();c=c0;a=a0}return true
 };
 return B
})();
// Boyalı 0–9: arı, balon, lokomotif, domino, roket.
(()=>{
 const {sin,PI,abs,max}=Math,E=BOYALI.ekle;
 E(0,['oy0','oy_yildiz'],({p,w,parla})=>{
  p('oy0',0,-2+5*w(3),112,{r:.09*w(2.2),sx:1+.02*w(9)});parla(-60,-38+3*w(2),17);parla(62,30,14,2)
 });
 E(1,['oy1','oy_bulut'],({p,w})=>{
  p('oy_bulut',-48+5*w(1.1),34,26);p('oy1',0,-56+3*w(2),114,{ay:.02,r:.07*w(1.7)});p('oy_bulut',46-5*w(1.3),42,30)
 });
 E(2,['oy2','oy_duman','oy_anahtar'],({g,w,uc,kur})=>{
  for(let k=0;k<3;k++)uc('oy_duman',45,-42,20,k/3,-46,-22);
  kur(-40,-18,40);
  g('oy2',94,{x:-2+4*w(1.6),y:52-1.5*abs(w(7)),r:.012*w(7)})
 });
 E(3,['oy_domino_k','oy_domino_s','oy_domino_m'],({p,w})=>{
  ['oy_domino_k','oy_domino_s','oy_domino_m'].forEach((d,k)=>p(d,(k-1)*51,54-5*max(0,w(3,-k*.9)),84,{ay:1,r:.12*w(3,-k*.9)}))
 });
 E(9,['oy9','oy_alev','oy_yildiz'],({p,w,poz,parla})=>{
  parla(-50,-32,20);parla(50,16,16,2);
  poz(0,-2+4*w(2.4),.16+.05*w(1.6),()=>{p('oy_alev',0,38,30+3*w(7),{ay:.94,sy:-1});p('oy9',0,-8,106)})
 });
})();
// Enamel wind-up treasures. Local coordinates span ~160 by 130.
window.treasure=function(c,i,x,y,s,t,on=true){
 if(BOYALI.ciz(c,i,x,y,s,t,on))return;
 const {sin,cos,PI}=Math,ink='#43231c',gold='#ffa824',cream='#fff4bf',red='#e74835',mint='#0ac0b4',blue='#1881b3',pink='#fd7386';
 const a=on?t:0,w=sin(6*a);
 c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';c.lineJoin='round';
 function pose(x,y,r,fn){c.save();c.translate(x,y);c.rotate(r);fn();c.restore()}
 function enamel(f,y=0,r=40){let g=c.createLinearGradient(0,y-r,0,y+r);g.addColorStop(0,cream);g.addColorStop(.29,f);g.addColorStop(.78,f);g.addColorStop(1,'#953c22');return g}
 function paint(f,b=ink,l=4,p){if(f){c.fillStyle=f;p?c.fill(p):c.fill()}if(b){c.lineWidth=l;c.strokeStyle=b;p?c.stroke(p):c.stroke()}}
 function E(x,y,r,h,f,b,l){c.beginPath();c.ellipse(x,y,r,h,0,0,PI*2);paint(f,b,l)}
 function P(d,f,b,l){paint(f,b,l,new Path2D(d))}
 function R(x,y,b,h,r,f){c.beginPath();c.roundRect(x,y,b,h,r);paint(enamel(f,y+h/2,h*.69))}
 function eye(x,y){E(x,y,7,10,ink,null);E(x+2,y-4,2.5,3,'white',null)}
 function wheel(x,y,r){pose(x,y,a*4,()=>{E(0,0,r,r,enamel(gold,0,r));E(0,0,r*.64,r*.64,red);P('M-9 0H9M0 -9V9',null,cream,3);E(0,0,4,4,gold)})}
 function spark(x,y,s){pose(x,y,.18*w,()=>{c.scale(s,s);P('M0 -36L10 -13L36 -10L18 7L22 32L0 20L-22 32L-18 7L-36 -10L-10 -13Z',enamel('#ffbf11'),ink,3)})}
 function cloud(x,y){pose(x,y,0,()=>P('M-50 13C-72 10 -67 -26 -39 -20C-28 -55 16 -45 21 -24C59 -37 73 8 43 14Z',enamel('#afe7ff',-15,36)))}
 if(i===0){ // honey bee
 pose(0,5*w,.09*w,()=>{
 P('M-53 -4L-78 7L-52 19Z',ink);
 for(let j of [-1,1])pose(-12,-15,j*(.69+.35*sin(17*a)),()=>E(0,-20,17,28,enamel('#acffff',-23,28)));
 E(-13,8,48,32,enamel(gold,8,34));P('M-33 -19Q-46 7 -33 35M-10 -21Q-19 10 -9 38',null,ink,11);
 P('M30 -22Q3 -56 17 -52M44 -20Q49 -50 64 -45',null,ink,4);E(17,-52,6,6,gold);E(64,-45,6,6,gold);
 E(32,2,33,33,enamel('#ffbd26'));eye(38,-5);E(20,8,8,5,pink,null);P('M40 12Q49 18 56 9',null,ink,3)})
 }else if(i===1){ // balloon
 cloud(-8,40);pose(12,-15+7*w,.11*w,()=>{P('M-27 10L-13 41H12L28 10',null,ink);R(-17,34,34,21,6,gold);E(0,-11,42,39,enamel(red,-10,41));E(0,-11,21,39,enamel(gold,-10,44));spark(0,-9,.4)})
 }else if(i===2){
 for(let k=0;k<3;k++)E(33-15*k, -45-k*10+3*sin(a*6+k),6+2*k,6+2*k,cream,ink,2);
 R(-65,-39,63,64,9,mint);R(-53,-27,35,27,5,blue);R(-16,-14,76,42,12,red);R(24,-33,21,23,4,gold);R(16,-40,36,13,4,red);R(-72,-48,76,14,6,red);R(-72,17,145,17,5,gold);E(56,0,11,13,cream);wheel(-39,30,23);wheel(9,32,18);wheel(48,32,18)
 }else if(i===3){
 for(let k=-1;k<=1;k++)pose(k*49,42,.18*sin(6*a+k),()=>{R(-23,-91,46,92,8,[red,gold,mint][k+1]);P('M-19 -45H19',null,cream,3);for(let j of [-1,1]){E(j*8,-68+j*8,5,5,cream,ink,1);E(-j*8,-23+j*8,5,5,cream,ink,1)}})
 }else if(i===4){
 pose(0,5*w,-.09,()=>{E(0,-7,40,42,enamel('#99fdff'));E(0,-11,24,22,mint);eye(-10,-15);eye(10,-15);P('M-9 -1Q0 7 9 -1',null,ink,3);E(0,12,75,22,enamel('#955adb',14,23));for(let k=-2;k<=2;k++)E(k*27,15-k*k,7,7,sin(k+8*a)>0?gold:cream,ink,2)});spark(53,-31,.33)
 }else if(i===5){
 R(-42,36,84,19,8,red);let h=10*w-6;
 for(let j=0;j<4;j++)E(0,37-(j+1)*(37-h)/4,24,7,null,ink,7);
 for(let j=0;j<4;j++)E(0,37-(j+1)*(37-h)/4,24,7,null,gold,3);
 pose(0,h,0,()=>{for(let j of [-1,1])pose(17*j,-33,.33*j,()=>{E(0,-11,11,22,cream);E(0,-12,5,14,pink,null)});E(0,-15,36,29,enamel(cream,-13,29));eye(-14,-19);eye(14,-19);E(0,-7,6,5,pink)})
 }else if(i===6){
 pose(0,4*w,.11*w,()=>{pose(-45,0,.38*sin(a*11),()=>P('M13 0Q-37 -55 -28 -1Q-34 46 13 0Z',enamel(red)));P('M-26 -20Q-21 -65 22 -25Z',gold);E(3,0,53,33,enamel(mint,0,34));E(-14,7,21,12,enamel(gold));eye(31,-6);P('M34 9Q42 16 51 8',null,ink,3)});E(65,-24-9*w,8,8,'#dfffff',blue,2);E(49,-49+w*5,6,6,cream,blue,2)
 }else if(i===7){
 pose(0,4*w,-.15,()=>{P('M-21 0L-55 -36L-72 -34L-56 8Z',red);E(1,3,62,19,enamel(gold));P('M-4 0L-32 46L-8 46L31 5Z',enamel(red));P('M-2 -14L-20 -45H1L35 -11Z',enamel(red));E(10,-12,17,12,enamel(blue));E(60,2,8,9,red);E(66,2,6,10+28*Math.abs(cos(a*13)),cream)})
 }else if(i===8){
 R(-19,-3,38,53,13,gold);for(let j=0;j<3;j++)pose(0,17-28*j,0,()=>{let k=58-j*11;P('M0 -32L'+k+' 12Q0 32 '+(-k)+' 12Z',enamel(j===1?mint:'#36ad56'))});for(let k=0;k<5;k++)E((k%2?1:-1)*(14+k*5),-31+k*14,7,7,[gold,red,pink,cream,red][k]);spark(0,-55,.46+.06*w)
 }else{
 pose(0,-3+6*w,.55,()=>{P('M-13 21Q-24 40 0 '+(64+5*w)+'Q23 40 12 21Z',enamel(gold));P('M-18 -8Q-49 4 -43 38L0 20L43 38Q49 4 18 -8Z',enamel(red));P('M0 -63Q-33 -39 -21 26H21Q34 -39 0 -63Z',enamel(cream));P('M0 -63Q-14 -51 -18 -35H18Q13 -53 0 -63Z',red);E(0,-10,16,16,gold);E(0,-10,11,11,blue);E(-3,-13,4,4,cream,null)});spark(-49,-27,.4);spark(49,22,.5)
 }
 c.restore()
}
