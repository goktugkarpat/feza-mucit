(()=>{
'use strict';
function intakeCue(c,p,x,y,t,tray=false){
  if(['earlyDrum','earlyLift','midBubble','spring','midJet','midCannon'].includes(p.type)){
  c.save();
  const h=p.type==='earlyLift',k=tray?1:1.26,phase=.5+.5*Math.sin(t*6);
  c.translate(x+p.dir*(tray?54+3*phase:90+5*phase),y-(tray?42:66));c.scale(k*p.dir,k); c.rotate(h?0:p.type!=='midBubble'&&p.lift>0&&p.speed?Math.atan2(-p.lift,Math.abs(p.speed)):-.65);
  c.lineCap=c.lineJoin='round';
  c.beginPath();c.moveTo(-14,-5);c.lineTo(0,-5);c.lineTo(0,-12);c.lineTo(15,0);c.lineTo(0,12);c.lineTo(0,5);c.lineTo(-14,5);c.closePath();
  c.fillStyle='#ff6034';c.strokeStyle='#401608';c.lineWidth=3;c.stroke();c.fill();
  c.beginPath();c.moveTo(-9,0);c.lineTo(5,0);c.moveTo(2,-4);c.lineTo(7,0);c.lineTo(2,4);c.lineWidth=3.7;c.strokeStyle='#fff7bd';c.stroke();c.restore();return
 }

 const gate=p.type==='portal',bridge=p.type==='lateBridge',planet=p.type==='latePlanet';
 if(!gate&&!bridge&&!planet)return;
 const beat=(t*.84)%1,h=.5-.5*Math.cos(beat*Math.PI*2);
 const ink='#4b1726',gold='#ffe377',red='#29d3cc',white='#fffcd3';
 c.save();c.translate(x,y);c.lineJoin=c.lineCap='round';
 function oval(x,y,w,h,f,b,n){
  c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI)
  if(f){c.fillStyle=f;c.fill()}
  if(b){c.lineWidth=n;c.strokeStyle=b;c.stroke()}
 }
 function spark(x,y,r){
  c.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4,k=i%2?.33*r:r;c.lineTo(x+k*Math.cos(a),y+k*Math.sin(a))}
  c.closePath();c.strokeStyle=ink;c.lineWidth=2;c.stroke();c.fillStyle=white;c.fill()
 }
 function bead(x,y,k){
  oval(x,y,k*1.35,k*1.35,gold,ink,2.5);oval(x,y,k,k,red,ink,1.2);
  oval(x-k*.22,y-k*.36,k*.34,k*.22,white);
 }
 if(gate){
   // A pair of dots approaches an inlet; a single dot leaves the outlet.
   const flight=beat*beat*(3-2*beat),u=p.out?flight:1-flight;
   const floor=tray?.14:.58;
   c.globalAlpha*=floor+(1-floor)*Math.min(1,Math.sin(Math.PI*beat)*2.3);
   if(p.out)bead((40+22*u)*p.dir,0,8+1.5*u)
   else for(let side of [-1,1])bead(side*(41+20*u),0,6.4+1.3*(1-u));
   if(h>.33)spark(0,-50,6*h)
 }else{
  const side=-p.dir;
  if(tray){
    const cx=side*(bridge?51.6:55.8);
    c.translate(cx,bridge?-5:-17);
    // Selected bridge icon must be stationary with cup on its loading side.
    const d=bridge?22:23;
    bead(0,-d-12*(1-h),6);
    if(h>.35)spark(-side*16,-d+2,h*6)
  }else{
    const cx=side*(bridge?104:90),cy=bridge?-46:-23;
    c.translate(cx,cy);
    bead(0,-35-24*(1-h),9);
    if(h>.35)for(let s of [-1,1])spark(s*28,17-h*9,h*8)
  }
 }
 c.restore()
}


const cv=document.querySelector('canvas'),c=cv.getContext('2d',{alpha:false}),TAU=2*Math.PI,{sin,cos,hypot}=Math,ink='#4a2417',cream='#fff3c7';
let W,H,t=0,last=0,mode='map',age=0;
function fit(){let r=cv.getBoundingClientRect();H=cv.height=Math.round(1536*r.height/r.width);W=cv.width=1536}
fit();
let owner=null,dragBounds,advanceTap=null;
const abortGesture=()=>{owner=null;drag=null;sel=-1;swipe=null};
let fitPending=false;
new ResizeObserver(()=>{abortGesture();fitPending=true}).observe(cv);
window.addEventListener('blur',abortGesture);
window.addEventListener('orientationchange',abortGesture);
const board=new Image();board.src='board.webp';
function disk(x,y,r,f){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()}
function grad(y,h,...colors){const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
// ---------- ortak boyalı takım (../resim/b, 1. kapıyla aynı resimler); resim gelene dek eski çizim durur ----------
const BT={surum:0,r:{},
 al(ad){let i=BT.r[ad];if(!i){i=BT.r[ad]=new Image;i.onload=()=>{i.ok=true;BT.surum++;dugmeler.clear();kucukKart.clear()};i.src='../resim/b/'+ad+'.webp'}return i.ok?i:null},
 koy(g,ad,x,y,w,h){const i=BT.al(ad);if(!i)return false;h=h||w*i.naturalHeight/i.naturalWidth;g.drawImage(i,x-w/2,y-h/2,w,h);return true},
 dokuz(g,ad,x,y,w,h,k,d){const i=BT.al(ad);if(!i)return false;const A=i.naturalWidth,B=i.naturalHeight,a=[0,k,A-k,A],b=[0,k,B-k,B];d=Math.min(d,w/2,h/2);const u=[x,x+d,x+w-d,x+w],v=[y,y+d,y+h-d,y+h];
  for(let m=0;m<3;m++)for(let q=0;q<3;q++)if((m!==1||q!==1)&&u[m+1]-u[m]>.2&&v[q+1]-v[q]>.2)g.drawImage(i,a[m],b[q],a[m+1]-a[m],b[q+1]-b[q],u[m]-(m?.3:0),v[q]-(q?.3:0),u[m+1]-u[m]+(m?.3:0),v[q+1]-v[q]+(q?.3:0));return true},
 uc(g,ad,x,y,w,h,k){const i=BT.al(ad);if(!i)return false;const A=i.naturalWidth,B=i.naturalHeight,d=Math.min(k*h/B,w/2);g.drawImage(i,0,0,k,B,x,y,d,h);g.drawImage(i,k,0,A-2*k,B,x+d-.3,y,w-2*d+.6,h);g.drawImage(i,A-k,0,k,B,x+w-d,y,d,h);return true}
};
const kucukKart=new Map();
// Cilalı tahta zemin + pirinç çerçeve: kart ve levhalar için bir kez hazırlanır.
function boyaliLevha(w,h,renk,ad){
 const an=w+'x'+h+ad;if(kucukKart.has(an))return kucukKart.get(an);
 const im=BT.al('kp_ahsap');if(!im||!BT.al('kp_plaka'))return null;
 const b=document.createElement('canvas');b.width=(w+24)*1.5;b.height=(h+24)*1.5;const g=b.getContext('2d');g.scale(1.5,1.5);g.translate(12,12);
 g.save();g.beginPath();g.roundRect(0,0,w,h,28);g.clip();const u=.62*im.naturalWidth;for(let y=0;y<h;y+=u)for(let x=0;x<w;x+=u)g.drawImage(im,x,y,u+1,u+1);
 if(renk){g.globalCompositeOperation='color';g.globalAlpha=.86;g.fillStyle=renk;g.fillRect(0,0,w,h);g.globalCompositeOperation='soft-light';g.globalAlpha=.5;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'rgba(255,240,200,.3)');l.addColorStop(.35,'rgba(255,240,200,0)');l.addColorStop(1,'rgba(24,6,0,.36)');g.fillStyle=l;g.fillRect(0,0,w,h);g.restore();
 BT.dokuz(g,'kp_plaka',-5,-5,w+10,h+10,110,56);
 kucukKart.set(an,b);return b
}
window.BLEVHA=boyaliLevha; // encore.js (kurmalı piyano) aynı tahtayı kullanır
// Tepsi yuvası: koyu turkuaz kadife + pirinç çerçeve (1. kapının tepsisiyle aynı kumaş).
function boyaliYuva(w,h){
 const an='yuva'+w;if(kucukKart.has(an))return kucukKart.get(an);
 const im=BT.al('kp_kece');if(!im||!BT.al('kp_plaka'))return null;
 const b=document.createElement('canvas');b.width=(w+20)*1.5;b.height=(h+20)*1.5;const g=b.getContext('2d');g.scale(1.5,1.5);g.translate(10,10);
 g.save();g.beginPath();g.roundRect(0,0,w,h,22);g.clip();g.drawImage(im,0,0,w,w);
 const q=g.createRadialGradient(w/2,h*.45,10,w/2,h/2,w*.62);q.addColorStop(0,'rgba(190,255,240,.42)');q.addColorStop(.6,'rgba(120,230,215,.10)');q.addColorStop(1,'rgba(0,16,22,.55)');g.fillStyle=q;g.fillRect(0,0,w,h);g.restore();
 BT.dokuz(g,'kp_plaka',-4,-4,w+8,h+8,110,40);kucukKart.set(an,b);return b
}
// Parça tanıtımının penceresi: ışıklı kadife + pirinç çerçeve (bir kez hazırlanır).
function tanitimZemini(){
 if(kucukKart.has('tanitim'))return kucukKart.get('tanitim');
 const im=BT.al('kp_kece');if(!im||!BT.al('kp_plaka'))return null;
 const b=document.createElement('canvas');b.width=1230;b.height=881;const g=b.getContext('2d');g.scale(1.5,1.5);g.translate(11,11);
 g.save();g.shadowColor='rgba(0,8,16,.75)';g.shadowBlur=26;g.shadowOffsetY=10;g.fillStyle='#06303c';g.beginPath();g.roundRect(6,6,786,553,26);g.fill();g.restore();
 g.save();g.beginPath();g.roundRect(6,6,786,553,26);g.clip();g.drawImage(im,0,-116,798,798);
 const q=g.createRadialGradient(360,230,20,399,282,480);q.addColorStop(0,'rgba(150,250,235,.38)');q.addColorStop(.55,'rgba(20,110,120,.12)');q.addColorStop(1,'rgba(0,14,24,.66)');g.fillStyle=q;g.fillRect(0,0,798,565);g.restore();
 BT.dokuz(g,'kp_plaka',0,0,798,565,110,72);kucukKart.set('tanitim',b);return b
}
function golge(g,x,y,a,b,k){g.save();g.translate(x,y);g.scale(1,b/a);const q=g.createRadialGradient(0,0,0,0,0,a);q.addColorStop(0,'rgba(30,10,0,'+k+')');q.addColorStop(1,'rgba(30,10,0,0)');g.fillStyle=q;g.fillRect(-a,-a,2*a,2*a);g.restore()}
const BSIM={basla:'basla',ileri:'ileri',sonra:'ileri',geri:'ileri',dur:'dur',home:'ev',evyesil:'ev',reset:'tekrar',kapat:'kapat',sesac:'sesac',seskapali:'seskapali',undo:'geral',hint:'ipucu'};
const EMB=['makine','paket','ritim','iskele','fiskiye','kopuk','sirk','kopru','gezegen','roket'];
for(const k of ['kece','halka','kap_yesil','kap_kirmizi','kap_bal','plaka','ahsap','raf','yuva','pul','kilit','yildiz','yildiz_bos','cark','vida',...new Set(Object.values(BSIM).map(q=>'s_'+q))])BT.al('kp_'+k);
for(const k of EMB)BT.al('km_'+k);
// ---------- ATÖLYE DÜĞMESİ (1. kapıyla aynı): dişli pirinç çerçeve, perçinler, emaye kapak, gravürlü pirinç simge.
// Her düğme bir kez çizilip saklanır; karede yalnız resim basılır.
const EMAYE={yesil:['#7fd38a','#2f8a46','#1d5a2c','#16401f'],kirmizi:['#ff9d80','#cf3a2a','#8a1f18','#5a120e'],ahsap:['#f3c684','#c9843f','#8a5426','#5e3a1c']};
const YUZ={basla:'yesil',ileri:'yesil',evyesil:'yesil',bos:'yesil',dur:'kirmizi',kapat:'kirmizi'};
const SIMGE={
 basla:'M-23 -33L37 0L-23 33Z',ileri:'M-33 -10H3V-28L37 0L3 28V10H-33Z',dur:'M-24 -24H24V24H-24Z',
 home:'M0 -36L37 -1H26V32H8V10H-8V32H-26V-1H-37Z',undo:'M-37 -7L-7 -34V-17Q38 -18 31 31Q21 3 -7 3V20Z'
};SIMGE.evyesil=SIMGE.home;SIMGE.sonra=SIMGE.ileri;SIMGE.geri='M33 -10H-3V-28L-37 0L-3 28V10H33Z';
const CIZGI={
 reset:['M15 -21A26 26 0 1 1 -15 -21',10],kapat:['M-21 -21L21 21M21 -21L-21 21',13],
 sesac:['M11 -13Q22 0 11 13M23 -24Q43 0 23 24',7],seskapali:['M13 -12L35 12M35 -12L13 12',8]
};
const dugmeler=new Map();
function dugmeResmi(k){
 if(dugmeler.has(k))return dugmeler.get(k);
 const b=document.createElement('canvas');b.width=b.height=256;const g=b.getContext('2d'),E=EMAYE[YUZ[k]||'ahsap'];
 if(k==='bosahsap'||k==='bos'){const h=BT.al('kp_halka'),q=BT.al('kp_kap_'+(k==='bos'?'yesil':'bal'));if(h&&q){g.translate(128,122);g.fillStyle='rgba(25,10,0,.34)';g.beginPath();g.ellipse(0,11,101,98,0,0,TAU);g.fill();g.drawImage(h,-103,-103,206,206);g.drawImage(q,-79,-79,158,158);dugmeler.set(k,b);return b}}
 const bh=BT.al('kp_halka'),bk=BT.al('kp_kap_'+({yesil:'yesil',kirmizi:'kirmizi'}[YUZ[k]]||'bal')),bs=BSIM[k]&&BT.al('kp_s_'+BSIM[k]);
 if(bh&&bk&&bs){
  g.translate(128,122);g.fillStyle='rgba(25,10,0,.34)';g.beginPath();g.ellipse(0,11,101,98,0,0,TAU);g.fill();
  g.drawImage(bh,-103,-103,206,206);g.drawImage(bk,-79,-79,158,158);if(k==='geri')g.scale(-1,1);g.drawImage(bs,-58,-58,116,116);
  dugmeler.set(k,b);return b
 }
 g.translate(128,122);g.lineJoin=g.lineCap='round';
 const lin=(r,...q)=>{const a=g.createLinearGradient(0,-r,0,r);q.forEach((x,i)=>a.addColorStop(i/(q.length-1),x));return a};
 const yuvar=(x,y,r,f,s,w)=>{g.beginPath();g.arc(x,y,r,0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}};
 g.fillStyle='rgba(25,10,0,.38)';g.beginPath();g.ellipse(0,13,103,99,0,0,TAU);g.fill();
 g.beginPath();
 for(let i=0;i<18;i++){const d=TAU/18,a=.2+i*d;for(const [u,r] of [[0,90],[.14,100],[.46,100],[.6,90]])g.lineTo(cos(a+d*u)*r,sin(a+d*u)*r)}
 g.closePath();g.fillStyle=lin(100,'#ffe7a6','#d29c38','#7a4c12');g.fill();g.strokeStyle='#371e05';g.lineWidth=4;g.stroke();
 yuvar(0,0,86,lin(86,'#fff0bc','#d8a645','#8e5c18'),'rgba(70,40,8,.7)',2.5);
 for(let i=0;i<8;i++){const a=(i+.5)*TAU/8,x=cos(a)*79,y=sin(a)*79;yuvar(x,y,4.6,'#c89a3c','#5a3a0a',1.2);yuvar(x-1.3,y-1.4,1.7,'#fffbe0')}
 yuvar(0,0,71,'#24120a');yuvar(0,4,64,E[3]);
 const e=g.createRadialGradient(-22,-34,5,0,-5,67);e.addColorStop(0,E[0]);e.addColorStop(.55,E[1]);e.addColorStop(1,E[2]);
 yuvar(0,-5,64,e,'rgba(30,12,2,.75)',3);yuvar(0,-5,57.6,null,'rgba(255,215,130,.55)',1.6);
 g.translate(0,-5);
 const altin=lin(38,'#fff8d8','#f3cb69','#c08a2c');
 const dolgu=d=>{const p=new Path2D(d);for(const [dy,f,w] of [[3.4,'rgba(255,240,200,.5)',4],[-1,'rgba(35,15,3,.88)',7]]){g.save();g.translate(0,dy);g.strokeStyle=g.fillStyle=f;g.lineWidth=w;g.stroke(p);g.fill(p);g.restore()}g.fillStyle=altin;g.fill(p)};
 const cizgi=([d,w])=>{const p=new Path2D(d);for(const [dy,f,u] of [[3.2,'rgba(255,240,200,.5)',4],[-1,'rgba(35,15,3,.88)',7],[0,altin,0]]){g.save();g.translate(0,dy);g.strokeStyle=f;g.lineWidth=w+u;g.stroke(p);g.restore()}};
 if(SIMGE[k])dolgu(SIMGE[k]);
 if(CIZGI[k])cizgi(CIZGI[k]);
 if(k==='reset')dolgu('M0 -33L-15 -3L-34 -26Z');
 if(k==='sesac'||k==='seskapali')dolgu('M-37 -11H-23L-3 -28V28L-23 11H-37Z');
 if(k==='hint'){dolgu('M-10 18C-10 8 -23 3 -23 -13C-23 -44 23 -44 23 -13C23 3 10 8 10 18Z');dolgu('M-9 25H9V30L4 35H-4L-9 30Z')}
 const pg=g.createLinearGradient(0,-64,0,0);pg.addColorStop(0,'rgba(255,255,255,.4)');pg.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=pg;g.beginPath();g.ellipse(-5,-31,42,23,-.15,0,TAU);g.fill();
 dugmeler.set(k,b);return b
}
function btn(x,y,k,r=54){if(k==='audio')k=mute?'seskapali':'sesac';const u=r/100;c.drawImage(dugmeResmi(k),x-128*u,y-122*u,256*u,256*u)}
// Atölye amblemi: seçim ekranında, bölüm levhasında ve sepet mühründe aynı resim.
const AMBLEM=['','M-12 -8H12V9H-12ZM-12 -8L0 2L12 -8','M-8 5V-8L9 -12V2','M-10 8C-17 8 -18 -4 -9 -4C-8 -15 8 -15 8 -5C19 -7 18 8 9 8Z','M0 -13Q-19 11 0 12Q19 11 0 -13Z','','M-10 10L-11 -2L0 -8L11 -2L10 10H4L0 2L-4 10ZM-10 -2H10M0 -7V-13H5','M0 -8V12M-7 -4H7M-12 1Q0 21 12 1','','M-6 5V-4L0 -12L6 -4V5ZM0 8V13M-6 1L-10 6M6 1L10 6'];
function amblem(p){
 c.save();c.lineWidth=3.6;c.lineJoin=c.lineCap='round';c.strokeStyle=cream;
 if(AMBLEM[p])c.stroke(new Path2D(AMBLEM[p]));
 if(p===0){disk(0,0,11,cream);disk(0,0,8.4,'#ed4225');disk(-3,-3.4,2.4,'#ffd2ba')}
 if(p===2){disk(-11,6,4.5,cream);disk(6,3,4.5,cream)}
 if(p===5)for(const [x,y,r] of [[-4,3,7],[6,-7,4]]){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
 if(p===7){c.beginPath();c.arc(0,-9,4,0,TAU);c.stroke()}
 if(p===8){disk(0,0,9,cream);c.beginPath();c.ellipse(0,0,15,5,-.45,0,TAU);c.stroke()}
 c.restore()
}
const TON2=['#c2452a','#c8701f','#c4366a','#1f86c4','#0f9a9c','#7a55c0','#c02a3e','#1f6f98','#6a3cb8','#2a72a8'];
const TON=['#a8351d','#a64712','#b71f50','#086aa5','#007b81','#6240a1','#ad1c32','#045273','#542a91','#165587'];
function rozet(p,x,y,r){if(BT.al('km_'+EMB[p])){golge(c,x,y+r*.16,r*1.6,r*1.55,.55);BT.koy(c,'km_'+EMB[p],x,y,r*2.55);return}c.save();c.translate(x,y);c.scale(r/25,r/25);gear(0,0,33,t*.12);disk(0,0,25,ink);disk(0,0,22,brass(0,22));disk(0,0,19.4,grad(-20,40,TON[p],TON[p],'#2d1820'));amblem(p);c.restore()}
function sayi(k,x,y,r){if(BT.al('kp_pul')){golge(c,x,y+r*.18,r*1.25,r*1.2,.55);BT.koy(c,'kp_pul',x,y,r*2.1);txt(k,x,y+r*.05,r*(k>9?.98:1.2),'#4a2408','#fff3cf');return}disk(x,y+4,r,ink);disk(x,y,r,brass(y,r));disk(x,y,r*.84,ink);disk(x,y,r*.78,grad(y-r,2*r,'#1aa59c','#07606b'));txt(k,x,y+r*.05,r*(k>9?.98:1.2))}

const F=['bekle','dusun','goster','sasir','sevin'].map(k=>{let im=new Image;im.src='resim/feza_'+k+'.webp';return im});
function person(i,x,y,h){let w=h*F[i].width/F[i].height;c.save();c.translate(x,y);c.fillStyle='#4d210a55';c.beginPath();c.ellipse(0,-h*.045,w*.34,h*.04,0,0,TAU);c.fill();c.rotate(.016*sin(3*t));c.drawImage(F[i],-w/2,-h,w,h);c.restore()}
function rect(x,y,w,h,r,f,b=ink,l=5){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}}
function txt(s,x,y,px,f=cream,b=ink,max=1300){c.font='1000 '+px+'px "Trebuchet MS",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(b){c.strokeStyle=b;c.lineWidth=px*.105;c.strokeText(s,x,y,max)}c.fillStyle=f;c.fillText(s,x,y,max)}
function brass(y,r){return grad(y-r,r*2,'#fff9be','#ffce61','#b6601d','#ffdc72')}
function gear(x,y,r,a){
 if(BT.al('kp_cark')){c.save();c.translate(x,y);c.rotate(a);BT.koy(c,'kp_cark',0,0,r*2.05);c.restore();return}
 c.save();c.translate(x,y);c.rotate(a);c.beginPath();
 for(let i=0;i<56;i++){let d=r*(i%4<2?1:.84),q=i*TAU/56;c.lineTo(d*cos(q),d*sin(q))}
 c.closePath();c.lineWidth=5;c.strokeStyle=ink;c.fillStyle=brass(0,r);c.fill();c.stroke();disk(0,0,r*.68,ink);disk(0,0,r*.64,'#aa5722');disk(0,0,r*.55,brass(0,r));for(let j=0;j<6;j++){c.rotate(TAU/6);disk(.38*r,0,r*.112,'#71360f')}disk(0,0,r*.2,ink);disk(0,0,r*.15,brass(0,r*.17));c.restore()
}
function plaque(x,y,w,h){
 const lv=boyaliLevha(w,h,'#1f7d74','p');if(lv){golge(c,x,y+h*.5,w*.56,h*.3,.55);c.drawImage(lv,x-w/2-12,y-h/2-12,w+24,h+24);return}
 rect(x-w/2,y-h/2+10,w,h,30,'#613113');
 rect(x-w/2,y-h/2,w,h,30,grad(y-h/2,h,'#fff0ac','#dd9042','#ac5b23','#803715'),'#5d321d',6);
 rect(x-w/2+9,y-h/2+9,w-18,h-18,22,'#d2772822','#ffc664',3);
 for(let j of [-1,1])for(let k of [-1,1]){let u=x+j*(w/2-29),v=y+k*(h/2-29);disk(u,v,12,ink);disk(u,v,10,brass(v,10));rect(u-6,v-1,12,3,1,ink,null)}
}
let S,X,Y;
// Düğmeler ekranın alt 64 px'ine (iPad ana ekran çizgisi) ve en üst 24 px'e inmesin: içerik 31..966 arasında durur.
function yerles(){
 const oran=W/(cv.clientWidth||W),boy=cv.clientHeight||H/oran,alt=Math.min(66,.085*boy)*oran,ust=Math.min(24,.03*boy)*oran;
 S=Math.min(W/1536,H/1024,(H-alt-ust)/940);X=(W-1536*S)/2;
 Y=Math.max(ust-26*S,Math.min(H-alt-966*S,(H-1024*S)/2))
}

function frame(now){
 if(document.hidden){last=now;requestAnimationFrame(frame);return}
 if(fitPending){fitPending=false;fit()}
 const dt=Math.max(0,Math.min(.06,(now-last)/1000));last=now;age+=dt;t=now/1000;
 if((mode==='map'&&page===9&&won===50)||(n===49&&mode==='build'))window.primeTrain?.();
 c.setTransform(1,0,0,1,0,0);c.drawImage(board,0,0,W,H);
 yerles();c.setTransform(S,0,0,S,X,Y);show(dt);
 music?.tick(mode==='won'&&n===49?'final':mode,mode==='map'?page*10:n===49?99:E(n),!!speech);
 requestAnimationFrame(frame)
}
function decoded(im){
 if(im.decode)return im.decode();
 return new Promise((resolve,reject)=>{
  if(im.complete){im.naturalWidth?resolve():reject();return}
  im.onload=resolve;im.onerror=reject
 })
}
async function loadPainting(im){
 try{await decoded(im)}catch{
  const url=new URL(im.src);
  url.searchParams.set('retry','1');im.src=url.href;
  await decoded(im)
 }
}
Promise.all([board,...F].map(loadPainting)).then(()=>{
 window.VOICE||={};
 if(!window.Machine||window.LEVELS?.length!==50){window.failedBoot?.();return}
 if(window.beginWorkshop&&!window.beginWorkshop())return;
 window.mucitReady=true;cv.dataset.scene=mode;requestAnimationFrame(frame)
}).catch(()=>window.failedBoot?.())

let slow=false;
let keyIndex=-1,keyTime=-50,demo=null;
const E=i=>LEVELS[i].eski; // oyuncak, ezgi ve konser çizimlerinin eski sırası
function concert(){return n>=5&&n<49&&n%5===4}
let runHeard=false,n=0,level,placed=[],sel=-1,drag,sim,won=0,stars=[],hint=-20,wait=0,fx=[],track=[],audio,speech,music,serial=0;
const key='mucit3-iki',quiet=location.search.includes('sessiz');let mute=quiet;
const progressKey=key+'-completed',muteKey=key+'-mute';
function progress(){
 try{
   const count=k=>{const s=localStorage.getItem(k);return /^[0-9]{1,3}$/.test(s)&&+s<=50?+s:0};
   won=Math.max(won,count(key),count(progressKey));
   // If storage is full, updating an existing save can still succeed.
   for(const k of [progressKey,key])try{if(count(k)<won)localStorage.setItem(k,String(won))}catch{}
 }catch{}
}
function soundPreference(){
 try{mute=quiet||localStorage.getItem(muteKey)==='1'}catch{}
 if(mute)stop();music?.mute(mute)
}
let pendingSpeech=0;
progress();soundPreference();
// Keep a toy in hand from being dropped on a different screen after an app switch.
document.addEventListener('visibilitychange',()=>{
 last=performance.now();
 if(document.hidden){
  abortGesture();
  if(audio?.state==='running')audio.suspend().catch(()=>{});
 }else if(audio&&!mute&&audio.state!=='closed'){
  audio.resume().catch(()=>{});
 }
});

function stop(){serial++;pendingSpeech=0;speech?.stop();speech=null}
// Keep a small working set of decoded speech even on a long tablet session.
const clips=new Map();
function spoken(k){
 let sound=clips.get(k);
 if(sound)clips.delete(k);
 else sound=fetch(VOICE[k]).then(x=>x.arrayBuffer()).then(x=>audio.decodeAudioData(x))
   .catch(err=>{if(clips.get(k)===sound)clips.delete(k);throw err});
 clips.set(k,sound);
 if(clips.size>12)clips.delete(clips.keys().next().value);
 return sound;
}
async function say(k){
 if(mute||!audio)return;stop();let token=serial;pendingSpeech=token;
 try{
 if(!VOICE[k]||token!==serial||mute)return;
 let buf=await spoken(k);if(token!==serial)return;
 let a=speech=audio.createBufferSource();a.buffer=buf;a.connect(audio.destination);a.onended=()=>{if(speech===a)speech=null};a.start()}catch{}finally{if(token===pendingSpeech)pendingSpeech=0}
}
// Altın yıldız resmini istenen renge boyar (ışığı ve gölgesi kalır), bir kez hazırlanır.
const renkliYildiz=new Map();
function boyaYildiz(renk){
 let v=renkliYildiz.get(renk);if(v)return v;
 const im=BT.al('kp_yildiz');if(!im)return null;
 v=document.createElement('canvas');v.width=im.naturalWidth;v.height=im.naturalHeight;const g=v.getContext('2d');
 g.drawImage(im,0,0);g.globalCompositeOperation='color';g.fillStyle=renk;g.fillRect(0,0,v.width,v.height);
 g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);renkliYildiz.set(renk,v);return v
}
let kartDaire=null;
function odulDaire(r){   // ödülün arkasındaki yuvarlak keçe
 const k=BT.al('kp_kece');if(!k)return null;if(kartDaire)return kartDaire;
 const v=document.createElement('canvas'),R=2*r;v.width=v.height=2*R;const g=v.getContext('2d');
 g.beginPath();g.arc(R,R,R,0,TAU);g.clip();g.drawImage(k,0,0,2*R,2*R);
 let a=g.createRadialGradient(R*.75,R*.62,R*.1,R,R,R);a.addColorStop(0,'rgba(150,245,225,.42)');a.addColorStop(.6,'rgba(10,80,90,.05)');a.addColorStop(.88,'rgba(3,24,32,.42)');a.addColorStop(1,'rgba(2,12,18,.85)');
 g.fillStyle=a;g.fillRect(0,0,2*R,2*R);return kartDaire=v
}
function star(x,y,r,color='#ffcc33'){
 // boyalı: altın yıldız, kazanılmamışlar için koyu tahta yıldız; renkli konfeti çizimle kalır
 const ad=color==='#7d3f1c'||color==='#a8672f'||color==='#8e4824'?'kp_yildiz_bos':/^#(ff|fd)/.test(color)&&color!=='#ff8169'?'kp_yildiz':'';if(ad&&BT.koy(c,ad,x,y,r*2.15))return;
 const bz=ad?null:boyaYildiz(color);if(bz){const w=r*2.15,h=w*bz.height/bz.width;c.drawImage(bz,x-w/2,y-h/2,w,h);return}
 c.beginPath();for(let i=0;i<10;i++){let a=i*TAU/10-Math.PI/2,d=r*(i%2?.54:1);c.lineTo(x+cos(a)*d,y+sin(a)*d)}
 c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#8c420f';c.lineWidth=3;c.stroke()
}
const card=j=>j<3?[330+j*438,326]:[549+(j-3)*438,622],raf=j=>768+(j-2)*196;
// A tune is a souvenir, never a condition for unlocking the next machine.
const tuneKey=key+'-notes';
function savedTunes(){
 try{const a=JSON.parse(localStorage.getItem(tuneKey));if(Array.isArray(a))return a.slice(0,50).map(x=>Number.isInteger(x)&&x>=0&&x<=5?x:0)}catch{}
 return []
}
let tunes=savedTunes();
function restoreProgress(){
 progress();
 const data=savedTunes();
 tunes=LEVELS.map((l,i)=>Math.min(l.extras.length,Math.max(tunes[i]||0,data[i]||0)))
}
window.addEventListener('storage',e=>{
 if(e.key===key||e.key===progressKey||e.key===tuneKey)restoreProgress();
 if(e.key===muteKey)soundPreference()
});
window.addEventListener('pageshow',()=>{restoreProgress();soundPreference()});
function saveWin(){
 won=Math.max(won,n+1);
 progress();
 const fresh=savedTunes();
 tunes=LEVELS.map((_,i)=>Math.max(tunes[i]||0,fresh[i]||0,i===n?sim.extras.filter(e=>e.lit).length:0));
 try{localStorage.setItem(tuneKey,JSON.stringify(tunes))}catch{}
}
function tuneBadge(i,x,y,r,amount=tunes[i]||0){
 const count=LEVELS[i].extras.length;
 c.save();c.translate(x,y);
 for(let j=0;j<count;j++){
  const a=(j-(count-1)/2)*r*2.35;
  if(j<amount&&BT.al('kp_altintop')){disk(a,r*.12,r*1.08,'rgba(20,8,0,.5)');BT.koy(c,'kp_altintop',a,0,r*2.2);continue}
  disk(a,0,r,ink);disk(a,0,r*.82,j<amount?'#ffd45e':grad(-r,2*r,'#26343b','#5b6a70'));
  if(j<amount){disk(a-.2*r,-.33*r,r*.25,'#fffed1')}
 }
 c.restore()
}
let picked=-1,plucked=-10,bursts=[],reminded=false;
function burst(x,y,i){bursts.push({x,y,i,time:t});if(bursts.length>8)bursts.shift()}
function bubbles(){
 bursts=bursts.filter(b=>t-b.time<1.27);
 for(const b of bursts){
 const u=(t-b.time)/1.27;
 for(let k=0;k<7;k++){
 const theta=TAU*k/7+b.i*.7,dx=sin(theta)*(50+100*u),dy=-55-126*u+cos(theta)*49+31*u*u;
 c.save();c.translate(b.x+dx*(1-(1-u)**4),b.y+dy*(1-(1-u)**3));c.rotate(.44*sin(theta+t*4));let size=Math.min(1,u*9)*(1-u**3);c.scale(size,size);c.globalAlpha=1-u**3;
 if(b.i>=5)workshopSpark(c,b.i,k,u,t);else if(KT.bas(c,['cicek','kabarcik','bulut','nota','yildiz'][b.i],0,0,b.i===2?40:34));else switch(E(b.i)%10){
 case 0:for(let q=0;q<6;q++){c.rotate(TAU/6);disk(0,9,6,'#fffce2')}disk(0,0,7,'#ffa932');break;
 case 1:case 6:disk(0,0,15,'#7fefff6a');c.strokeStyle='#bcffff';c.lineWidth=2;c.stroke();disk(-5,-7,3,cream);break;
 case 2:disk(0,0,14,'#fff6d9be');disk(-10,4,9,'#fff6d9be');disk(8,6,11,'#fff6d9be');break;
 case 3:case 5:c.fillStyle=k%2?'#ffac71':'#fff497';c.fill(new Path2D('M0 9V-14L13 -10V-4L4 -7V9Z'));disk(-4,9,7,c.fillStyle);break;
 case 4:c.rotate(t*4);c.strokeStyle=k%2?'#ddafff':'#85f9ff';c.lineWidth=4;c.beginPath();c.arc(0,0,13,0,5);c.stroke();break;
 case 7:case 8:c.rotate(theta+u*5);c.fillStyle=b.i===7?'#a4efff':k%2?'#ffbc46':'#b2f36b';c.fill(new Path2D('M-15 0Q0 -19 15 0Q0 19 -15 0Z'));c.fillStyle='#336245';c.fillRect(-11,-1,19,2);break;
 default:star(0,0,17,k%2?'#fff3a4':'#ffbe31')
 }
 c.restore()
 }
 }
}
function prize(i,...args){const art=i<10?null:i<40?window.earlyPrize:i<70?window.midPrize:window.latePrize;if(art)art(c,i,...args);else treasure(c,i%10,...args)}
const toy=(i,...a)=>prize(E(i),...a);
function sing(i){picked=i;plucked=t;burst(mode==='map'?raf(i%5):768,mode==='map'?870:431,i);music?.play(['chime','spring','fan','domino','portal','spring','magnet','fan','chime','star'][E(i)%10]||'tap',i%5)}
let page=Math.min(9,Math.floor(won/5));
const workshops=['Çılgın Makineler','Paket Atölyesi','Ritim Bahçesi','Gökyüzü İskelesi','Fıskiye Bahçesi','Köpük Adası','Sirk Çadırı','Dönen Köprüler','Gezegen Salıncağı','Roket Şenliği'];
let exhibit=-1,swipe=null;
let souvenirAt=0,konustu=false;
let duet=null;
function ringGift(i,count=tunes[i]||0){
 if(!count||i%5===4)return;
 if(duet&&duet.i===i&&t-duet.start<Math.max(.29,duet.count*.205))return;
 duet={i,start:t,count,next:0}
}
// Every chime won in this puzzle adds a note to the toy's reply.
const musicNote=new Path2D('M-6 3V-20L15 -13V-4L1 -9V8C1 19 -19 21 -19 11Q-18 3 -6 3Z');
function toySong(reward=false){
 if(!duet||duet.i!==(reward?n:exhibit))return false;
 // Advance by at most one note per frame after a stall.
 if(duet.next<duet.count&&t-duet.start>duet.next*.205+.09)duet.start=t-duet.next*.205-.001;
 const u=t-duet.start,j=Math.floor(u/.205);
 if(u>duet.count*.205+.9){duet=null;return false}
 if(j>=duet.next&&j<duet.count){duet.next=j+1;music?.play('chime',j)}
 for(let k=0;k<duet.count;k++){
  const q=(u-k*.205)/.9;
  if(q<0||q>1)continue;
  const x=(reward?0:768)+(k-(LEVELS[duet.i].extras.length-1)/2)*(reward?39.95:49.35);
  const dotY=reward?159:617;
  if(q<.26){
   const glow=sin(Math.PI*q/.26);
   c.save();c.globalAlpha=.9*glow;
   disk(x,dotY,(reward?17:20)+6*glow,'#ffdc684f');disk(x,dotY,reward?14:17,'#fffacb');
   c.translate(x,dotY);c.rotate(-.31+.62*glow);c.fillStyle='#db6e10';
   c.fill(new Path2D('M0 -13Q2 -2 12 0Q2 2 0 13Q-2 2 -12 0Q-2 -2 0 -13Z'));
   c.restore()
  }
  const s=q+.45*q*(1-q);
  c.save();c.translate(x*(1-s)+(reward?154:555)*s,dotY-1+(reward?44:49)*Math.pow(sin(Math.PI*q),.64)-(reward?62:48)*q**4);
  c.rotate(sin(q*5)*.24);const a=Math.min(1,q*7,(1-q)*5);
  c.scale(a,a);c.fillStyle=['#ffce47','#8ef6ed','#ff9365','#ffe586','#c9c0ff'][k];
  c.strokeStyle=ink;c.lineWidth=6;c.lineJoin='round';
  c.stroke(musicNote);c.fill(musicNote);c.restore()
 }
 return u<duet.count*.205+.65
}
function partyItem(){return exhibit>=5&&exhibit%5===4}
function showcase(){
 if(exhibit<0)return;
 const u=Math.min(1,(t-plucked)*5),pop=1-(1-u)**3;
 c.save();c.fillStyle='rgba(4,25,36,.73)';c.fillRect(-400,-450,2350,2000);
 for(let k=0;k<24;k++){
 const a=k*2.4+t*.09,d=285+(k*143)%260;
 star(768+cos(a)*d,465+sin(a)*d*.60,10+5*sin(k+t*3),k%2?'#ffcd49':'#82e6dc')
 }
 if(exhibit===49){
   grandFinale(c,t,t-souvenirAt,prize,t-plucked)
 }else{
 gear(768,437,278,t*.08);disk(768,437,227,ink);const oz=odulDaire(145);if(oz)c.drawImage(oz,548,217,440,440);else disk(768,437,220,grad(217,440,'#15a6a3','#06566a','#042c40'));
 toy(exhibit,768,437,2.47+.24*(1-pop)*sin(12*u),t,true);
 if(LEVELS[exhibit].extras.length&&!partyItem()){const yl=boyaliLevha(288,66,'#0f6f78','cs');if(yl)c.drawImage(yl,612,572,312,90);else rect(624,584,288,66,31,'#06394a','#dfaa49',4);tuneBadge(exhibit,768,617,21)}
 const singing=toySong();
 if(!singing&&exhibit%5!==4&&tunes[exhibit]){
  c.save();c.translate(570,509+5*sin(t*3));c.rotate(.2);
  c.strokeStyle=ink;c.lineWidth=5;c.lineJoin='round';c.fillStyle='#ffd65a';
  c.stroke(musicNote);c.fill(musicNote);c.restore()
 }
 songbird(c,485,585-(singing?10*Math.abs(sin((t-duet.start)*15.3)):0),1.12,t,u<1||singing);star(984,315,42);
 if(partyItem()){
   parade(c,page,t,.77+t-souvenirAt,keyIndex,t-keyTime);
   encoreKeys(c,page,t,keyIndex,t-keyTime)
 }
 }
 btn(1410,223,'kapat',58);
 c.restore()
}
let narrateAt=-50;
function speechChip(x,y,scale,live,flip=false){
 c.save();c.translate(x,y);c.scale(flip?-scale:scale,scale);
 const breath=live ? .07*sin(9*t):.03*sin(3*t);
 c.scale(1+breath,1+breath);
 const p=new Path2D('M19 14L30 23L12 19H-7C-37 19 -38 -22 -9 -22H8C31 -22 37 2 19 14Z');
 c.lineJoin='round';c.lineWidth=5;c.strokeStyle=ink;c.stroke(p);const bg=c.createLinearGradient(0,-22,0,20);bg.addColorStop(0,'#ffffff');bg.addColorStop(.55,live?'#fff07a':'#fff3cf');bg.addColorStop(1,live?'#f0a93a':'#dcb67c');c.fillStyle=bg;c.fill(p);
 c.lineCap='round';c.lineWidth=4.6;c.strokeStyle=live?'#963215':'#066372';
 for(let i=-2;i<=2;i++){
   const a=live?6+5*sin(16*t+i*2):10-3*Math.abs(i);
   c.beginPath();c.moveTo(6*i,-a-1);c.lineTo(6*i,a-1);c.stroke()
 }
 c.restore()
}
function hop(u){return u<0||u>.66?0:Math.abs(sin(Math.PI*u*3.03))*(1-u/.66)}
function helper(){
 const u=t-narrateAt,respond=u<1.6,live=respond||!!speech;
 person(respond?2:sel>=0?2:1,142,968-7*hop(u),200);
 if(!mute)speechChip(53,812,1.02,live);
 if(!respond)return;
 const g=level.goal,k=Math.sqrt(1-u/1.6);
 c.save();c.translate(g.x,g.y);
 c.lineCap='round';c.globalAlpha=.87*k;
 c.lineWidth=4.6;c.strokeStyle=cream;c.beginPath();c.ellipse(0,5,85,21,0,0,Math.PI);
 c.stroke();
 for(const d of [-1,1]){
  const a=u*3.12%1;
  c.globalAlpha=k*sin(a*Math.PI);star(d*(73+14*a),22-35*a,13,'#fff375')
 }
 c.restore()
}
function helperBird(x,y,s){
 const u=t-narrateAt;
 songbird(c,x,y-21*hop(u),s,t,!!speech||u<1.4||t-plucked<1);
 if(!mute)speechChip(x+Math.sign(s)*58,y-59-13*hop(u),.73,!!speech||u<1.4,s>0)
}

function turnPage(delta){
 const dest=page+delta;if(dest<0||dest>9)return;
 page=dest;narrateAt=-50;age=0;bursts=[];music?.play('tap');say('page'+page)
}
// Kart resmi: makinenin küçük hâli (parçaların yeri boş). Bir kez çizilir; yalnız gezilen sayfa saklanır.
const kucuk=new Map();let taslak=null,kilit={i:-1,t:-9};
function kartResmi(i,izin){
 if(kucuk.has(i)||!izin)return kucuk.get(i);
 taslakHak--;
 taslak??=document.createElement('canvas');taslak.width=1536;taslak.height=1024;
 const g=taslak.getContext('2d',{alpha:false}),l=LEVELS[i],p=Math.floor(i/5),b=document.createElement('canvas');b.width=432;b.height=224;
 try{
  g.drawImage(board,0,0,1536,1024);window.workshopArt?.(g,p,0,'map');window.scenery?.(g,p,0,'map',i);
  window.drawChimes?.(g,l.extras,0,0);Toy.start(g,l.start,0,false);
  for(const q of l.fixed)Toy.piece(g,q,0);
  Toy.goal(g,l.goal,0,false);Toy.ball(g,l.start,0);if(l.start2)Toy.ball(g,l.start2,0)
 }catch(e){console.error('Kart '+(i+1),e)}
 const h=b.getContext('2d');h.imageSmoothingQuality='high';
 // Makineye yaklaş: parçalar, top ve sepet kareye sığsın.
 let x0=l.goal.x-110,x1=l.goal.x+110,y0=l.goal.y-90,y1=l.goal.y+85;
 for(const q of [l.start,l.start2,...l.fixed])if(q){const a=q.angle||0,w=(q.w||150)/2,v=(q.h||130)/2,dx=Math.abs(cos(a))*w+Math.abs(sin(a))*v,dy=Math.abs(sin(a))*w+Math.abs(cos(a))*v;x0=Math.min(x0,q.x-dx);x1=Math.max(x1,q.x+dx);y0=Math.min(y0,q.y-dy-12);y1=Math.max(y1,q.y+dy+12)}
 const en=Math.min(1342,Math.max(x1-x0+40,(y1-y0+30)*1.928)),bo=en/1.928,kx=Math.max(97,Math.min(1439-en,(x0+x1-en)/2)),ky=Math.max(118,Math.min(814-bo,(y0+y1-bo)/2));
 h.drawImage(taslak,kx,ky,en,bo,0,0,432,224);
 if(kucuk.size>14)kucuk.delete(kucuk.keys().next().value);
 kucuk.set(i,b);return b
}
function kart(i,j){
 const [x,y]=card(j),locked=i>won,now=i===won,sal=t-kilit.t<.5&&kilit.i===i?7*sin((t-kilit.t)*25)*(1-(t-kilit.t)*2):0;
 const gir=Math.min(1,Math.max(0,age*3.2-j*.18)),u=1-(1-gir)**3;
 c.save();c.translate(x+sal,y+(now?5*sin(3*t):0)+26*(1-u));c.globalAlpha=u;
 const lv=boyaliLevha(412,276,locked?'#8a7a68':TON2[page],'k'+(locked?'x':page));
 if(lv){golge(c,0,138,230,34,.6);c.drawImage(lv,-218,-152,436,300)}else{
 rect(-206,-132,412,276,30,ink);
 rect(-206,-140,412,276,30,locked?grad(-140,276,'#b39476','#7b6049'):brass(0,138),ink)}
 if(now){c.strokeStyle='#31fcbd';c.lineWidth=8;c.globalAlpha=u*(.72+.28*sin(4*t));c.beginPath();c.roundRect(-206,-140,412,276,30);c.stroke();c.globalAlpha=u}
 c.save();c.beginPath();c.roundRect(-190,-124,380,197,18);c.clip();
 const im=kartResmi(i,taslakHak>0);
 if(im)c.drawImage(im,-190,-124,380,197);else{c.fillStyle='#0b4a52';c.fillRect(-190,-124,380,197)}
 if(locked){c.fillStyle='rgba(52,34,24,.6)';c.fillRect(-190,-124,380,197)}
 c.restore();
 if(!(lv&&BT.dokuz(c,'kp_plaka',-196,-130,392,209,110,34))){c.beginPath();c.roundRect(-190,-124,380,197,18);c.strokeStyle=ink;c.lineWidth=5;c.stroke()}
 sayi(i+1,-160,-102,38);
 // Alt şerit: solda çanlar, ortada yıldız ya da kilit, sıradakinde başlat.
 if(locked&&BT.al('kp_kilit')){golge(c,0,131,34,9,.6);BT.koy(c,'kp_kilit',0,103,48)}
 else if(locked){c.save();c.translate(0,102);c.scale(1.15,1.15);c.strokeStyle=ink;c.lineWidth=13;c.beginPath();c.arc(0,-9,13,Math.PI,TAU);c.stroke();c.strokeStyle='#e9d7b4';c.lineWidth=5;c.stroke();rect(-21,-8,42,31,8,'#faba43',ink,4);disk(0,6,5,ink);c.restore()}
 else if(i<won){star(0,104,30);if(LEVELS[i].extras.length)tuneBadge(i,110,104,9)}
 else btn(140,93,'basla',52);
 c.restore()
}
let taslakHak=0;
function menu(){
 taslakHak=1;
 // başlık: atölye amblemi + adı (süs) + beş yıldız
 plaque(768,94,700,126);rozet(page,482,94,43);rozet(page,1054,94,43);
 txt(workshops[page],768,72,42,cream,ink,470);
 for(let j=0;j<5;j++)star(768+(j-2)*52,122,20,page*5+j<won?'#ffcc33':'#7d3f1c');
 for(let j=0;j<10;j++){const a=j===page;disk(768+(j-4.5)*36,172,a?10:7,ink);disk(768+(j-4.5)*36,172,a?7.5:4.5,a?'#ffd84d':'#a8d7c9')}
 if(page>0)btn(304,94,'geri',58);if(page<9)btn(1232,94,'sonra',58);
 btn(126,94,'home',58);btn(1410,94,'audio',58);
 for(let j=0;j<5;j++)kart(page*5+j,j);
 // Feza ile kuş: dokununca atölyeyi anlatırlar
 const u=t-narrateAt,live=!!speech||u<1.4;
 person(2,176,966-9*hop(u),330);if(!mute)speechChip(292,664,1.05,live);
 songbird(c,1392,905-16*hop(u),-1.15,t,live||t-plucked<1);
 showcase();
 // oyuncak rafı
 if(BT.al('kp_raf')){golge(c,768,956,520,20,.6);BT.uc(c,'kp_raf',270,914,996,42,40)}else{rect(270,925,996,38,12,'#4a2417');rect(270,916,996,36,12,grad(916,36,'#f0b765','#b46a2c','#7d3f1c'),ink,5);
 rect(284,922,968,7,4,'#ffe3a066',null);
 for(const k of [-1,1]){disk(768+k*468,935,8,ink);disk(768+k*468,935,6,brass(935,6))}}
 for(let j=0;j<5;j++){
  const x=raf(j),i=page*5+j,var_=i<won;
  if(BT.al('kp_yuva')){golge(c,x,866,84,82,.55);BT.koy(c,'kp_yuva',x,857,140)}else{disk(x,861,70,ink);disk(x,857,68,brass(857,68));disk(x,857,59,ink);disk(x,857,56,var_?grad(800,114,'#15a6a3','#06566a','#042c40'):grad(800,114,'#8f5426','#6d3a18'))}
  if(var_){const z=picked===i?Math.max(0,1-(t-plucked)):0;toy(i,x,857-55*Math.abs(sin(z*6.28))*z,.78+.27*z,t,true)}
  else star(x,857,30,'#a8672f')
 }
}
// Bölüm levhası: rakam + atölye amblemi; ad yalnız süs.
function levha(){
 plaque(690,82,640,104);sayi(n+1,428,82,43);rozet(page,952,82,36);
 txt(level.name,690,84,38,cream,ink,390)
}
// İpucu düğmesi topun askısıyla üst üste binmesin.
function ipucuX(){return level.start.x>1130&&level.start.x<1392&&level.start.y<290?262:1262}
function show(dt){window.workshopArt?.(c,page,t,mode);window.scenery?.(c,page,t,mode,n);if(mode==='map')menu();else puzzle(dt);bubbles()}
function scene(m){duet=null;narrateAt=-50;swipe=null;demo=null;mode=m;bursts=[];reminded=false;cv.dataset.scene=m;age=0;drag=null;sel=-1;stop();if(mode==='map'){exhibit=-1;say('map')}}
function enter(i){history=[];page=Math.floor(i/5);n=i;level=LEVELS[i];placed=level.slots.map(()=>null);hint=-20;sim=null;track=[];fx=[];scene('build');cv.dataset.level=n+1;cv.setAttribute('aria-label','Makine '+(n+1)+': '+level.name);say('n'+(n+1))}
function point(e){let a=cv.getBoundingClientRect();return [(e.clientX-a.x)*W/a.width,(e.clientY-a.y)*H/a.height]}
cv.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||!S||owner!==null)return;cv.setPointerCapture(e.pointerId);owner=e.pointerId;dragBounds=cv.getBoundingClientRect();
 if(!quiet)try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});if(!music&&window.musicBox){music=musicBox(audio);if(mute)music.mute(true)}}catch{}
 let [u,v]=point(e),x=(u-X)/S,y=(v-Y)/S;
 if(advanceTap){
  const prior=advanceTap;
  if(performance.now()-prior.when<300&&hypot(x-prior.x,y-prior.y)<99)return;
  advanceTap=null;
 }
 if(mode==='map'&&exhibit>=0&&y<=790){
 if(hypot(x-1410,y-223)<76){exhibit=-1;music?.play('tap');return}
 if(exhibit===49&&x>92&&x<1444&&y>150&&y<806){plucked=t;music?.play('whistle');return}
 if(partyItem()&&exhibit!==49&&useNote(x,y))return;
 if(hypot(x-485,y-585)<92||(!partyItem()&&tunes[exhibit]&&hypot(x-570,y-509)<48)||hypot(x-768,y-437)<269){if(exhibit%5!==4&&tunes[exhibit]){ringGift(exhibit);plucked=t}else sing(exhibit);burst(768,430,exhibit)}else{exhibit=-1;music?.play('tap')}return
 }
 if(demo&&y>155){demo=null;stop();return}
 if(mode==='build'&&!demo&&y<=805&&hypot(x-121,y-80)>62&&hypot(x-1410,y-80)>62&&hypot(x-ipucuX(),y-80)>62&&placed.some(p=>hit(p,x,y)))return pickToy(x,y);
 if(x>1340&&y<172){if(!quiet){mute=!mute;try{localStorage.setItem(muteKey,mute?'1':'0')}catch{}music?.mute(mute);stop();if(!mute)say(mode==='map'?'page'+page:mode==='won'?(n===49?'allDone':n%5===4?'final':'praise'+(1+n%3)):demo?.type||'n'+(n+1))}return}
 if(x<208&&y<158){if(mode==='map'){music?.play('tap');stop();location.href='../index.html'+location.search}else scene('map');return}
 if(mode==='map'){
 if(y>790){
  const j=Math.round((x-768)/196)+2,i=page*5+j;
  if(Math.abs(x-768)<490){if(i<won){duet=null;exhibit=i;souvenirAt=t;sing(exhibit);if(exhibit===49)say('express')}else{exhibit=-1;music?.play('tap')}return}
 }
 if(x<300&&y>650||x>1290&&y>790){narrateAt=t;say('page'+page);return}
 if(y<178&&x<400){if(page)turnPage(-1);else{narrateAt=t;say('map')}return}
 if(y<178&&x>1130){if(page<9)turnPage(1);else{narrateAt=t;say('page9')}return}
 if(y<168){narrateAt=t;say('page'+page);return}
 swipe={x,y,id:e.pointerId,page};return}
 down(x,y)
}
function pickCard(x,y){
 for(let j=0;j<5;j++){const [a,b]=card(j),i=page*5+j;if(Math.abs(x-a)<212&&Math.abs(y-b)<142){if(i<=won)enter(i);else{kilit={i,t};music?.play('tap');say('locked')}return}}
}
cv.oncontextmenu=e=>e.preventDefault();

const tray=i=>768+(i-(placed.length-1)/2)*195;
const snapRadius=60;
const retryHeard=new Set();
let history=[],settledAt=-10,settledPiece=null;
function remember(){
 history.push(placed.slice());
 if(history.length>24)history.shift()
}
function undo(){
 if(!history.length)return;
 placed=history.pop();drag=null;sel=-1;track=[];sim=null;music?.play('undo');
}
function leaveTrail(b){
 const end=track[track.length-1];
 if(!end||hypot(end[0]-b.x,end[1]-b.y)>25)track.push([b.x,b.y,sim.time]);
 if(track.length>158)track.shift()
}
function trail(){
 if(!track.length)return;
 const since=mode==='build'?0:sim.time;
 c.save();c.beginPath();c.rect(90,125,1356,707);c.clip();
 // Follow only the visible part of the last trial, never the intended path.
 if(mode==='build'){
  const visible=track.filter(([x,y])=>x>=90&&x<1446&&y>=125&&y<=832);
  const span=Math.max(1,visible.length-1),period=Math.max(1.8,Math.min(4.4,span*.047));
  const phase=(age%period)/period*1.4-.16;
  for(let j=0;j<visible.length;j++){
   const [x,y]=visible[j],u=j/span,wave=Math.max(0,1-Math.abs(phase-u)/Math.max(.13,1.45/span));
   const glow=wave*wave;
   c.globalAlpha=.52+.32*glow;
   disk(x,y,6+3*glow,'#703117');
   disk(x,y,4.7+3*glow,'#ffe279');
   if(glow>.08){c.globalAlpha=glow;disk(x,y,4+glow,'#fffadc')}
  }
  c.restore();return
 }
 for(const [x,y,stamp] of track){
 const strength=mode==='build'?.48:mode==='won'?.24:Math.max(.06,.76-(since-stamp)*.51);
 disk(x,y,3.8+strength*2,'rgba(255,246,176,'+strength+')');
 }
 c.restore()
}
function place(i,x,y){
 remember();
 let p=level.slots[i];
 if(p.type==='spring'||p.type==='domino'||window.PARTS?.[p.type]){
   let near=null,best=Infinity;
   for(const q of level.slots){if(p.type!==q.type||p.dir!==q.dir)continue;const dist=hypot(x-q.x,y-q.y);if(dist<best){near=q;best=dist}}
   if(near)p={...near,id:p.id}
 }
 let d=hypot(x-p.x,y-p.y);
 const cs=Math.abs(cos(p.angle||0)),sn=Math.abs(sin(p.angle||0));
 const hx=(cs*p.w+sn*p.h)*.5,hy=(sn*p.w+cs*p.h)*.5;
 const [x0,x1,y0,y1]=p.bounds||[Math.min(p.x,97+hx),Math.max(p.x,1439-hx),Math.min(p.y,Math.max(182,132+hy)),Math.max(p.y,Math.min(743,805-hy))];
 if(p.type==='spring')y=Math.max(239,y);
 if(p.type==='magnet')y=Math.min(684,y);
 placed[i]=d<snapRadius?{...p}:{...p,x:Math.min(x1,Math.max(x0,x)),y:Math.min(y1,Math.max(y0,y))};
 settledAt=t;settledPiece=placed[i];
 // İlk makine: bütün parçalar konunca yeşil düğmeyi bir kez söyle.
 if(!won&&!runHeard&&placed.every(Boolean)){runHeard=true;setTimeout(()=>{if(mode==='build'&&!drag&&placed.every(Boolean))say('run')},900)}
 music?.play('snap');sel=-1;sim=null;track=[]
}
function hit(p,x,y){
 if(!p)return false;
 const dx=x-p.x,dy=y-p.y,a=p.angle||0;
 if(p.type==='lateBridge'&&hypot(dx+104*p.dir,dy+46)<38)return true;
 if(p.type==='latePlanet'&&hypot(dx+90*p.dir,dy+23)<38)return true;
 return Math.abs(dx*cos(a)+dy*sin(a))<=Math.max(53,p.w/2+14)&&Math.abs(dy*cos(a)-dx*sin(a))<=Math.max(53,p.h/2+13)
}
function useNote(x,y){
 let k=encoreHit(x,y);const actor=k<0;if(actor)k=paradeTap(page,x,y);
 if(k<0)return false;
 keyIndex=k;keyTime=t;reminded=true;stop();music?.tick(mode,mode==='map'?page*10:E(n),false);music?.play(actor?'chorus':'key',k);return true
}
function down(x,y){
 if(mode==='won'){
 if(concert()&&age>=.7&&useNote(x,y))return
 if(n===49&&age<5.6&&y>798&&x>1070){
  if(age<2.5)age=2.5;
  plucked=t;music?.play('whistle');return
 }
 if(n===49&&age>=2.5&&y>145&&y<812){plucked=t;music?.play('whistle');return}if(hypot(x-768,y-446)<270){
  const count=sim.extras.filter(e=>e.lit).length;
  if(n%5!==4&&count){ringGift(n,count);plucked=t;burst(768,431,n)}
  else sing(n);
  return
 }if(y>798){if(x<455)enter(n);else if(x>1070){advanceTap={x,y,when:performance.now()};n===49?scene('map'):enter(n+1)}}return}
 if(mode==='build'&&history.length&&hypot(x-1201,y-893)<62){undo();return}
 if(mode==='run'&&hypot(x-1177,y-888)<80){slow=!slow;music?.play(slow?'slow':'normal');return}
 if(x>1230&&y>808){
 if(mode==='run'){sim=null;fx=[];scene('build');return}

 slow=false;sim=Machine(level,placed.filter(Boolean));sim.noteCount=0;track=[];fx=[];hint=-20;scene('run');music?.play('run');return
 }
 if(mode==='run'){if(x<400&&y>805)enter(n);return}
 if(sel<0&&y<782){let j=level.extras.findIndex(p=>hypot(p.x-x,p.y-y)<42);if(j>=0&&!placed.some(p=>hit(p,x,y))){music?.play('chime',j);burst(level.extras[j].x,level.extras[j].y,n);return}}
 if(hypot(x-ipucuX(),y-80)<72){const eksik=level.slots.filter((_,i)=>!placed[i]);demo=null;for(const p of [...eksik,...level.slots])if(demo=toyDemo(p.type))break;if(demo){reminded=true;music?.play('discovery',undefined,demo.type);say(demo.type)}else{hint=t;say('n'+(n+1))}return}
 if(y>813&&x<415&&x>=221){enter(n);return}
 if(x<221&&y>779){narrateAt=t;reminded=true;say('n'+(n+1));return}
 pickToy(x,y)
}
function pickToy(x,y){
 let i=-1;
 if(y>805)i=placed.findIndex((_,j)=>Math.abs(x-tray(j))<93);
 else{
  let closest=Infinity;
  for(const [j,p] of placed.entries()){
   if(!hit(p,x,y))continue;
   const dx=x-p.x,dy=y-p.y;
   const lip=p.type==='lateBridge'?hypot(dx+104*p.dir,dy+46):p.type==='latePlanet'?hypot(dx+90*p.dir,dy+23):Infinity;
   const distance=lip<=27?0:hypot(dx,dy);
   if(distance<=closest){i=j;closest=distance}
  }
 }
 if(i>=0&&y>805&&placed[i]){sel=i;drag={i,x,y,a:x,b:y,started:false,fromOccupied:true};music?.play('pick');return}
 if(i>=0){sel=i;drag={i,x,y,a:x,b:y,started:y<=805,ox:y<=805?placed[i].x-x:0,oy:y<=805?placed[i].y-y:0};music?.play('pick');return}
 if(sel>=0&&y<805&&y>150)place(sel,x,y);
 else if(y>800)say('hint')
}
cv.onpointermove=e=>{
 if(owner!==e.pointerId)return;
 if(!drag||!e.isPrimary)return;
 let [u,v]=point(e);drag.x=(u-X)/S;drag.y=(v-Y)/S;
 if(hypot(drag.x-drag.a,drag.y-drag.b)>(drag.started?10:19))drag.moved=true;
}
cv.onpointerup=e=>{
 if(owner!==e.pointerId)return;
 const rectNow=cv.getBoundingClientRect();
 if(drag&&(e.clientX<rectNow.left||e.clientX>=rectNow.right||e.clientY<rectNow.top||e.clientY>=rectNow.bottom)){abortGesture();return}
 if(['left','top','width','height'].some(k=>Math.abs(dragBounds[k]-rectNow[k])>.5)){abortGesture();return}
 owner=null;
 if(swipe&&e.pointerId===swipe.id){
  const a=swipe;swipe=null;if(mode!=='map'||a.page!==page)return;
  let [u,v]=point(e),dx=(u-X)/S-a.x,dy=(v-Y)/S-a.y;
  if(Math.abs(dx)>94&&Math.abs(dx)>1.3*Math.abs(dy))turnPage(dx<0?1:-1);
  else if(hypot(dx,dy)<57)pickCard(a.x,a.y);
  return
 }
 if(!drag||!e.isPrimary)return;
 let {i,a,b,started,fromOccupied,moved,ox=0,oy=0}=drag,[u,v]=point(e),x=(u-X)/S,y=(v-Y)/S;drag=null;
 // Returning to the pick-up point after a drag is not a tap to remove.
 if(moved&&hypot(x-a,y-b)<=(started?10:19)){sel=-1;return}
 if(hypot(x-a,y-b)>(started?10:19)&&y<810&&y>142)place(i,x+ox,y+oy);
 else if(fromOccupied){if(hypot(x-a,y-b)<20){remember();placed[i]=null;track=[];sel=i}else sel=-1}
 else if(y<=142){sel=-1;return}
 else if(started||placed[i]){remember();placed[i]=null;track=[];sel=-1}
}
cv.onpointercancel=cv.onlostpointercapture=e=>{if(owner===e.pointerId)abortGesture()};
function advance(dt){
 sim.step(dt);
 for(let e of sim.events.splice(0)){
 if(e.type==='chime')burst(e.x,e.y,n);
 if(e.type==='goal')music?.play('victory',n===49?99:E(n));else music?.play(e.type,e.type==='chime'?sim.noteCount++:e.index,e.id&&sim.pieces.find(p=>p.id===e.id)?.type);
 for(let j=0;j<9;j++)fx.push({x:e.x,y:e.y,a:Math.random()*TAU,v:60+Math.random()*190,t})
 }
 if(!sim.caught)leaveTrail(sim.ball);
 if(sim.status==='won'){
 saveWin();
 scene('won');if(n===49)say('allDone');else if(n%5===4)say('final');else if(n%5===1||n%5===3)say('praise'+(1+n%3));
 }else if(sim.status==='lost'){scene('build');sim=null;if(placed.some(Boolean)&&!retryHeard.has(n)){retryHeard.add(n);say(placed.every(Boolean)?'tryagain':'retry')}}
}
// Cap the catch while the marble sinks over the 0.48s simulated settling interval.
function catchSeal(g,u){
 const k=Math.min(1,u),flash=sin(Math.PI*k);
 if(k<=0||k>=1)return;
 c.save();c.translate(g.x,g.y);c.lineJoin=c.lineCap='round';
 // Trace the lower edge of the lip, never the opening.
 c.save();c.globalAlpha*=Math.min(1,flash*1.23);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  const a=Math.min(1,k*2.14);
  c.beginPath();c.ellipse(0,5,85,21,0,(1-a)*Math.PI/2,Math.PI/2);
  c.lineWidth=4.2;c.strokeStyle='#fffab0';c.stroke();
  const x=85*sin(a*Math.PI/2), y=5+21*cos(a*Math.PI/2);
  disk(x,y,8,'#ffffb264');disk(x,y,4.5,'#fffde3');
  c.restore()
 }
 c.restore();
 if(k<.1){c.restore();return}
 const wind=Math.min(1,(k-.1)*3.45);
 const pop=1-Math.pow(1-wind,3)+.11*sin(Math.PI*wind);
 c.translate(0,63+2*sin(k*TAU));c.scale(pop,pop);
 c.save();c.rotate(wind*.7+.32*k);c.beginPath();
 for(let j=0;j<40;j++){let a=j*TAU/40,r=j%4<2?33:27;c.lineTo(r*cos(a),r*sin(a))}
 c.closePath();c.fillStyle=brass(0,33);c.fill();c.lineWidth=2.7;c.strokeStyle=ink;c.stroke();c.restore();
 if(BT.koy(c,'km_'+EMB[page],0,0,60)){c.restore();return}
 disk(0,0,25,ink);disk(0,0,22,brass(0,22));
 const tone=['#a8351d','#a64712','#b71f50','#086aa5','#007b81','#6240a1','#ad1c32','#045273','#542a91','#165587'][page];
 disk(0,0,19,grad(-21,42,tone,tone,'#2d1820'));
 amblem(page);
 c.restore()
}

function goalPointer(g){
 // Keep the target in view even when a chime hangs above the basket.
 for(const a of [0,-.6,.6,-.25,.25,-1.14,1.14,-1.51,1.51]){
   const d=Math.abs(a)>1.4&&g.x>250&&g.x<1286?134:108,x=g.x+sin(a)*d,y=g.y-cos(a)*d;
   if(x<97||x>1439||y<177||level.extras.some(p=>hypot(p.x-x,p.y-y)<77))continue;
   if(level.fixed.some(p=>hit(p,x,y))||placed.some(p=>hit(p,x,y))||hypot(x-level.start.x,y-level.start.y)<88)continue;
   return {x,y,a}
 }
}
function watchButton(x,y){
 c.save();c.translate(x,y);
 btn(0,0,slow?'bos':'bosahsap',76);
 const hayvan=BT.al(slow?'kp_s_tav':'kp_s_kap');if(hayvan){c.drawImage(hayvan,-46,-50,92,92);c.restore();return}
 c.scale(.8,.8);
 const oval=(x,y,a,b,f,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fillStyle=f;c.fill();c.strokeStyle='#37221e';c.lineWidth=3;c.stroke()};
 if(!slow){
  const lime='#bbec6c';
  for(let i of [-1,1])oval(-6+i*20,20,7,9,lime,.32*i);
  oval(29,1,14,15,lime);disk(34,0,3,ink);disk(35,-1,1,cream);
  oval(-7,1,30,23,'#379c5b');
  oval(-7,-3,13,13,'#83cd4b');oval(-25,0,5,9,'#a9dd50',.32);oval(11,0,5,9,'#a9dd50',-.32);
  oval(-6,14,34,6,lime);
 }else{
  oval(-9,-21,8,21,cream,-.5);oval(9,-23,8,20,cream,.24);
  oval(-9,-21,3,13,'#ff928b',-.5);oval(9,-23,3,13,'#ff928b',.24);
  oval(2,10,27,23,cream);
  for(let j of [-1,1]){disk(2+j*12,7,3,ink);disk(2+j*15,15,4,'#ffaca3')}
  disk(2,13,4,'#ba544b')
 }
 c.restore()
}
function puzzle(dt){
 if(mode==='run')advance(slow?dt*.48:dt);
 const win=mode==='won',run=mode==='run';
 levha();
 btn(121,80,'home',54);btn(1410,80,'audio',54);if(!run&&!win)btn(ipucuX(),80,'hint',54);
 trail();
 window.drawChimes?.(c,sim?.extras||level.extras,t,sim?.time||0);
 const g=level.goal;
 const pointer=!sim&&goalPointer(g);
 if(pointer){c.save();c.translate(pointer.x,pointer.y);c.rotate(pointer.a);c.translate(0,7*sin(t*4));if(t-hint<3){const zoom=1.45+.17*sin(t*7);c.scale(zoom,zoom)}const ok=c.createLinearGradient(-14,-16,14,24);ok.addColorStop(0,'#fff2b0');ok.addColorStop(.35,'#ffd04a');ok.addColorStop(.72,'#e08a1c');ok.addColorStop(1,'#a8540f');c.fillStyle=ok;c.strokeStyle=ink;c.lineWidth=5;c.lineJoin='round';let arrow=new Path2D('M-10 -15H10V0H27L0 24L-27 0H-10Z');c.save();c.translate(3,5);c.fillStyle='rgba(30,10,0,.28)';c.fill(arrow);c.restore();c.stroke(arrow);c.fill(arrow);c.strokeStyle='rgba(255,250,214,.85)';c.lineWidth=2;c.stroke(new Path2D('M-7 3V-12H6M-20 3H-9'));c.restore()}
 if(!sim)Toy.goal(c,g,t,win);
 Toy.start(c,level.start,t,!!sim);
 for(let p of sim?.pieces||[...level.fixed,...placed.filter(Boolean)])if(!drag||drag.y>=810||hypot(drag.a-drag.x,drag.b-drag.y)<=10||p!==placed[drag.i]){
  if(!sim&&p===settledPiece&&t-settledAt<.24){
   const k=(t-settledAt)/.24;
   c.save();c.translate(0,4*sin(k*TAU)*(1-k));Toy.piece(c,p,t);c.restore();
   c.save();c.globalAlpha=.72*(1-k);
   for(let j of [-1,1])for(let h=0;h<3;h++){
    const u=p.x+j*(Math.min(95,p.w*.42)+12+k*(22+h*11));
    disk(u,p.y+10-Math.sin(k*2.2)*(13+11*h),7-h,'#fff3d4')
   }
   c.restore()
  }else Toy.piece(c,p,t)
 }
 // The basket is always in front of stray toys during a test.
 if(sim)Toy.goal(c,g,t,win);
 else if(placed.some(p=>p&&[0,-66,66].some(dx=>hit(p,g.x+dx,g.y+6)))){
   c.save();c.beginPath();c.ellipse(g.x,g.y+5,89,25,0,0,TAU);c.strokeStyle=ink;c.lineWidth=6;c.stroke();
   c.strokeStyle='#ffdd76';c.lineWidth=3;c.stroke();c.restore()
 }
 if(sim?.caught&&!win){sim.sealAt??=sim.time;catchSeal(g,(sim.time-sim.sealAt)/.48)}
 if(sim?.caught){
   // Only the interior and the air above it can show the falling ball.
   c.save();c.beginPath();c.moveTo(g.x-122,g.y-112);c.lineTo(g.x+122,g.y-112);
   c.lineTo(g.x+122,g.y-5);c.lineTo(g.x+80,g.y+1);
   c.ellipse(g.x,g.y+1,80,15,0,0,Math.PI);c.lineTo(g.x-122,g.y-5);c.closePath();c.clip();
   Toy.ball(c,sim.ball,t);c.restore()
 }else Toy.ball(c,sim?.ball||level.start,t);
 if(level.start2)Toy.ball(c,sim?.ball2||level.start2,t);
 fx=fx.filter(q=>t-q.t<.5);
 for(let q of fx){let d=t-q.t;disk(q.x+q.v*d*cos(q.a),q.y+q.v*d*sin(q.a)+260*d*d,7*(1-2*d),'#ffdf66')}
 if(!run&&!win)helper();else person(win?4:2,142,968,200);
 btn(312,893,'reset',54);
 if(win){
 if(n!==49||age<3){
 workshopFinish(c,n,age);
 let show=Math.max(0,Math.min(1,(age-.24)*2.2)),jump=Math.max(0,1-(t-plucked));
 if(show>0){
 c.save();c.translate(768,454);c.scale(show,show);
 let halo=c.createRadialGradient(0,0,34,0,0,321);halo.addColorStop(0,'#ffdf9ddd');halo.addColorStop(.62,'#ffc947ae');halo.addColorStop(1,'#ffad1800');disk(0,0,321,halo);
 const isin=c.createRadialGradient(0,0,150,0,0,300);isin.addColorStop(0,'#fff8c8a0');isin.addColorStop(.45,'#fff0a050');isin.addColorStop(1,'#ffe88000');c.save();c.rotate(t*.29);c.fillStyle=isin;for(let j=0;j<16;j++){c.rotate(TAU/16);c.fill(new Path2D(j%2?'M0 0L-34 300L34 300Z':'M0 0L-17 270L17 270Z'))}c.restore();
 gear(0,0,188,t*.19);disk(0,0,151,ink);const od=odulDaire(145);if(od)c.drawImage(od,-145,-145,290,290);else disk(0,0,145,grad(-145,290,'#049597','#034052'));
 toy(n,0,-8-45*jump*Math.abs(sin(jump*7)),1.65+jump*.38,t,true);
 songbird(c,203,94+7*sin(t*6),-1.08,t,true);star(-137,-118,46);
 if(sim.extras.length){{const yl=boyaliLevha(238,62,'#0f6f78','cb');if(yl)c.drawImage(yl,-131,117,262,86);else rect(-119,129,238,61,28,'#073a43','#ecae44',4)}const amount=sim.extras.filter(e=>e.lit).length;
  tuneBadge(n,0,159,17,amount);
  if(n%5!==4&&amount&&!toySong(true)){
   c.save();c.translate(166,39+4*sin(t*3));c.rotate(-.16);c.scale(.83,.83);
   c.strokeStyle=ink;c.lineWidth=5;c.lineJoin='round';c.fillStyle='#ffd65a';
   c.stroke(musicNote);c.fill(musicNote);c.restore()
  }
 }
 c.restore()}
 for(let j=0;j<52;j++)star(90+(j*379)%1356,(j*83+age*(150+j*5))%1080-35,8+j%13,['#fd5','#ff8169','#5cf3ce'][j%3]);
 }
 if(n===49&&age>=2.5){
   if(!pendingSpeech&&!reminded&&age>=4.5&&!speech){reminded=true;say('express')}
   c.save();
   grandFinale(c,t,age-2.5,prize,t-plucked);c.restore()
 }
 plaque(768,892,620,118);
 // Yazı yerine yıldızlar: atölyenin beş yıldızından kaçı toplandı.
 for(let j=0;j<5;j++){
  const yeni=j===n%5,dolu=j<=n%5,k=yeni?Math.max(0,Math.min(1,(age-.35)*3)):1,b=yeni?1+.55*(1-k)+.08*sin(t*5):1;
  star(768+(j-2)*98,890,39,'#7d3f1c');
  if(dolu&&k>0){c.save();c.globalAlpha=k;star(768+(j-2)*98,890-(yeni?0:2*Math.abs(sin(t*3+j))),39*b);c.restore()}
 }
 if(concert()&&age>=.7){
   if(!pendingSpeech&&!speech&&!reminded&&age>3&&n===9){reminded=true;say('encore')}
   parade(c,page,t,age,keyIndex,t-keyTime);
   encoreKeys(c,page,t,keyIndex,t-keyTime)
 }
 if(n===49){
  if(age<5.6){btn(1360,878,'bos',86);trainKey(c,1360,874,t)}else btn(1360,878,'evyesil',86)
 }else btn(1360,878,'ileri',86+4*sin(5*t));return
 }
 if(run){
 
 const len=sim.extras.length;
 if(len)plaque(768,892,570,113);
 sim.extras.forEach((p,j)=>star(768+(j-(len-1)/2)*86,892,p.lit?37:31,p.lit?'#ffe254':'#8e4824'));
 songbird(c,418,890-12*Math.abs(sin(6*t)),.85,t,true);
 watchButton(1177,888);btn(1360,878,'dur',84);return
 }
 level.slots.forEach((p,i)=>{
 let x=tray(i);c.save();c.translate(0,-13);const yv=boyaliYuva(168,138);if(yv)golge(c,x,972,100,20,.6);else rect(x-84,843,168,138,27,'#824117');const chosen=sel===i;
 if(chosen){
  rect(x-38,952,76,40,14,'#05404d',ink,4);
  rect(x-26,978,52,8,4,'#ffda74',ink,2);
  c.translate(0,-7);
  rect(x-84,834,168,138,27,ink,ink,18);
 }
 if(yv){c.globalAlpha=1;c.drawImage(yv,x-94,824,188,158);if(chosen){c.strokeStyle='#61ffee';c.lineWidth=9;c.beginPath();c.roundRect(x-88,830,176,146,28);c.stroke()}}
 else rect(x-84,834,168,138,27,placed[i]?'#237878':grad(834,138,'#fffde0','#ffcc73'),chosen?'#61ffee':ink,chosen?10:5);
 if(chosen&&!yv){c.beginPath();c.roundRect(x-78,840,156,126,21);c.lineWidth=3;c.strokeStyle='#094c58';c.stroke()}
 if(placed[i]){c.save();c.globalAlpha=.42;Toy.icon(c,p,x,905,124,t);c.restore();}else{trayToy(c,p,x,905,134,t,sel===i);if(sel===i)intakeCue(c,p,x,905,t,true)}c.restore()
 });
 if(history.length)btn(1201,893,'undo',54);
 btn(1360,878,'basla',84+(placed.every(Boolean)?4*sin(5*t):0));
 if(demo){
   c.save();const kg=c.createLinearGradient(0,96,0,230);kg.addColorStop(0,'#071b2d00');kg.addColorStop(1,'#071b2db0');c.fillStyle=kg;c.fillRect(-400,96,2350,1500);
   const dz=tanitimZemini();if(dz)c.drawImage(dz,358,216,820,587);else{rect(375,233,786,553,62,brass(512,277));rect(390,247,756,525,49,grad(247,525,'#043754','#056d70','#033947'))}
   btn(1134,252,'kapat',54);
   if(!demo.paint(c,t,dt))demo=null;
   c.restore()
 }
 if(drag&&drag.y<810&&hypot(drag.a-drag.x,drag.b-drag.y)>10){const carried={...level.slots[drag.i],x:drag.x+(drag.ox||0),y:drag.y+(drag.oy||0)};Toy.piece(c,carried,t);intakeCue(c,carried,carried.x,carried.y,t)}
}
// Test kancası (bölüm yazarları): TEST2(n) bölüme girer, parçaları çözüm yerine koyar; TEST2run() başlatır.
window.TEST2=k=>{if(!k)return true;won=Math.max(won,k-1);enter(k-1);placed=level.slots.map(p=>({...p}));return level.name};
window.TEST2run=()=>{slow=false;sel=-1;sim=Machine(level,placed.filter(Boolean));sim.noteCount=0;track=[];fx=[];scene('run')};
window.TEST2durum=()=>({mode,n:n+1,page,won,status:sim?.status});
if(quiet)window.TEST2sayfa=p=>{scene('map');page=p};
})();
