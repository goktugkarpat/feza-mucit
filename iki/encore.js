// Wind-up souvenir keyboard for the workshop finales (every fifth machine except the last).
// The tappable range stays below the prize circle and inside the two controls.
(()=>{
'use strict';
const ink='#432016',cream='#fff8d2',gold='#ffb627',mint='#31ccbd';
const colors=[
 ['#ff967a','#ff4f39','#a42a22'],['#ffd764','#ff9522','#ce5016'],
 ['#fff583','#ffcf29','#c4880f'],['#aaf685','#59c854','#198d4a'],
 ['#91fff9','#20cdcc','#027285'],['#88ddff','#4e94ff','#3441ad'],['#edb3ff','#b675fb','#7425aa']
];
const trims=['#8f3a1c','#155577','#74255d','#066ba2','#007a6f','#643898','#ae3632','#855227','#233784'];
const paths=new Map();
const spacing=86,left=768-3.5*spacing;
window.encoreHit=function(x,y){
 return y>=692&&y<805&&x>=left&&x<left+7*spacing?Math.floor((x-left)/spacing):-1
};
// ---- boyalı piyano: tahta kasa, pirinç çerçeve, emaye tuşlar (resim/b/k_tus). Resim gelmeden alttaki çizim durur. ----
const RENK=['#f4452f','#ff9420','#ffd02e','#58c34e','#1fc6c8','#4a8dfa','#a968f0'],SUS=['yildiz','zarf','davul','kagitucak','damla','kabarcik','yildiz','gemi','gezegen'];
const tuslar=new Map();let davul=null;
function boyaTus(j,sus){
 const key=j+sus;if(tuslar.has(key))return tuslar.get(key);
 const T=window.KT?.al('tus'),M=sus==='davul'?davul:window.KT?.al(sus);if(!T||!M||!M.naturalWidth)return null;
 const b=document.createElement('canvas');b.width=192;b.height=185;const g=b.getContext('2d');g.drawImage(T,0,0,192,185);
 g.save();g.beginPath();g.roundRect(17,14,158,151,24);g.clip();g.globalCompositeOperation='multiply';g.fillStyle=RENK[j];g.fillRect(0,0,192,185);
 g.globalCompositeOperation='source-over';const q=g.createRadialGradient(62,44,4,80,70,120);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(.45,'rgba(255,255,255,.1)');q.addColorStop(1,'rgba(40,0,20,.2)');g.fillStyle=q;g.fillRect(0,0,192,185);g.restore();
 const k=Math.min(108/M.naturalWidth,108/M.naturalHeight),w=M.naturalWidth*k,h=M.naturalHeight*k;
 g.save();g.shadowColor='rgba(40,12,0,.7)';g.shadowBlur=7;g.shadowOffsetY=5;g.drawImage(M,96-w/2,90-h/2,w,h);g.restore();
 tuslar.set(key,b);return b
}
function boyaliPiyano(c,page,t,last,elapsed){
 if(!window.BLEVHA||!window.KT)return false;
 const kasa=window.BLEVHA(728,124,trims[page],'enc'+page);
 if(page===2&&!davul){davul=new Image();davul.src='../resim/b/p3_davul.webp'}
 const dizi=[];for(let j=0;j<7;j++)dizi.push(boyaTus(j,j%2?SUS[page]:'nota'));
 if(!kasa||dizi.includes(null))return false;
 const life=last>=0&&last<7&&elapsed>=0&&elapsed<.64?1-elapsed/.64:0;
 c.save();c.drawImage(kasa,392,672,752,148);
 for(let j=0;j<7;j++){
  const x=768+(j-3)*spacing,down=j===last?life:0,dalga=Math.max(0,Math.cos(3.2*t-j*.78))**8;
  c.save();c.translate(x,746+5*down*down);c.scale(1-.06*down,1-.06*down);c.drawImage(dizi[j],-42,-40.5,84,81);
  if(down){c.globalAlpha*=down*.5;c.globalCompositeOperation='lighter';c.drawImage(dizi[j],-42,-40.5,84,81)}
  c.restore();
  if(dalga>.05)window.KT.parilti(c,x-24,720,15*dalga,'#fff3c4',.8*dalga);
  if(down)for(const d of [-1,1])window.KT.parilti(c,x+d*(20+22*(1-down)),702-18*(1-down),18*down,'#ffe08a',down)
 }
 c.restore();return true
}
window.encoreKeys=function(c,page,t,last=-1,elapsed=1){
 if(!Number.isInteger(page)||page<0||page>8)return;
 if(boyaliPiyano(c,page,t,last,elapsed))return;
 const {sin,cos,PI}=Math;
 c.save();c.lineCap='round';c.lineJoin='round';
 function at(x,y,r,fn){c.save();c.translate(x,y);if(r)c.rotate(r);fn();c.restore()}
 function paint(p,f,s=ink,w=3){
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
 }
 function path(d,f,b,w){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  paint(paths.get(d),f,b,w)
 }
 function oval(x,y,w,h,f,b,l){
  const p=new Path2D();p.ellipse(x,y,w,h,0,0,PI*2);paint(p,f,b,l)
 }
 function box(x,y,w,h,r,f,b,l){
  const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,b,l)
 }
 function enamel(y,h,a,b,z){
  const g=c.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,a);g.addColorStop(.38,b);g.addColorStop(1,z);return g
 }
 function brass(y,h){return enamel(y,h,cream,gold,'#b9541e')}
 function stud(x,y){
  oval(x,y,5,5,brass(y-5,10),ink,1.7);
  oval(x-1.2,y-1.9,1.5,1.4,cream,null)
 }
 function gear(x,d,u){
  at(x,746,d*(.39*t+u*.53),()=>{
   for(let j=0;j<8;j++){
    c.rotate(PI/4);box(-4,-21,8,9,2,gold,ink,2)
   }
   oval(0,0,16,16,brass(-16,32));
   for(let i=0;i<5;i++){
    c.rotate(2*PI/5);oval(0,-10,2.6,2.6,ink,null)
   }
   stud(0,0)
  })
 }
 function note(){
  path('M3 8V-22Q9 -17 21 -16L18 -5L9 -9V10Z',cream,ink,2.5);
  at(-3,9,-.31,()=>oval(0,0,12,9,cream,ink,2.7))
 }
 // Motifs alternate with eighth notes so the instrument remains recognizable.
 function emblem(){
  switch(page){
   case 0:
    for(let j=0;j<8;j++){c.rotate(PI/4);box(-4,-21,8,10,2,cream,ink,2)}
    oval(0,0,15,15,cream);oval(0,0,6,6,'#e2442f',ink,2);break;
   case 1:
    box(-20,-13,40,27,5,cream);path('M-18 -11L0 3L18 -11',null,ink,2.5);
    oval(0,4,5,5,'#ef4d35',ink,1.8);break;
   case 2:
    box(-17,-8,34,20,5,cream);path('M-16 -5L-8 10L0 -5L8 10L16 -5',null,ink,2.3);
    path('M-14 -20L8 -9M14 -20L-8 -9',null,ink,3.5);
    oval(-14,-20,4,4,gold,ink,2);oval(14,-20,4,4,gold,ink,2);break;
   case 3:
    path('M-21 -1L21 -16L8 15L0 6L-8 13L-8 4Z',cream);
    path('M-8 11L-6 3L17 -13L0 6',null,ink,2);break;
   case 4:
    path('M0 -20Q27 9 0 17Q-27 9 0 -20Z',cream);
    path('M-7 0Q-10 8 -3 10',null,'#038eaa',4);break;
   case 5:
    oval(-5,4,13,13,cream);oval(11,-11,8,8,'#bcffff');oval(-10,-1,4,3,mint,null);break;
   case 6:
    path('M0 -21L6 -6L21 -5L10 4L13 19L0 11L-13 19L-10 4L-21 -5L-6 -6Z',cream);
    oval(0,0,4,4,gold,ink,1.5);break;
   case 7:
    path('M-19 5H19L12 15H-12Z',cream);
    path('M-2 -19V0H-15ZM3 -14L15 0H3Z',cream,ink,2.6);break;
   case 8:
    at(0,0,-.45,()=>{
     oval(0,0,14,14,cream);
     path('M-14 -5C-55 7 55 7 14 -5',null,ink,7);
     path('M-14 -5C-55 7 55 7 14 -5',null,gold,3.3)
    });break
  }
 }
 const active=Number.isInteger(last)&&last>=0&&last<7&&elapsed>=0&&elapsed<.64;
 const life=active?1-elapsed/.64:0;
 box(404,692,728,123,36,'#70381e',ink,4);
 box(404,684,728,124,36,brass(684,124),ink,4);
 box(415,693,706,108,27,enamel(693,108,'#713719',trims[page],'#391f24'));
 for(const d of [-1,1]){
  const x=768+d*330;gear(x,d,life);
  stud(x,709);stud(x,783)
 }
 for(let j=0;j<7;j++){
  const x=768+(j-3)*spacing,down=j===last?life:0;
  const lift=down?7*down*down:0;
  const [glow,tint,shadow]=colors[j];
  at(x,0,0,()=>{
   box(-38,724,76,75,13,shadow,ink,4);
   box(-16,699,32,35,8,brass(699,35));
   const wave=Math.max(0,cos(3.2*t-j*.78))**8;
   oval(0,705,11,10,down||wave>.72?cream:glow,ink,2.6);
   oval(0,705,5,5,tint,null);
   at(0,717+lift,0,()=>{
    box(-38,0,76,71,13,enamel(0,71,down?cream:glow,tint,shadow),ink,4);
    path('M-30 14Q-29 7 -21 7H20',null,cream,3.4);
    at(0,37,down*.13,()=>{
     if(j%2===1)emblem();else note()
    });
    path('M-18 62H18',null,glow,3);
    if(down){
     c.globalAlpha*=down;
     box(-33,5,66,61,10,null,cream,3.4)
    }
   });
   if(down){
    c.globalAlpha*=down;
    for(const d of [-1,1]){
     at(d*(15+19*(1-down)),706-16*(1-down),.3*d,()=>{
      path('M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z',cream,gold,1.5)
     })
    }
   }
  })
 }
 c.restore()
};
})();

