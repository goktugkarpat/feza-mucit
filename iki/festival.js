// Workshop confetti and the shared painted party props. Icons are decorative; none are placement targets.
(()=>{
const {sin,cos,PI,min,max,abs}=Math,TAU=2*PI;
// ---- boyalı kutlama resimleri (../resim/b/k_*.webp); resim gelmeden eski çizim durur ----
const im={};
const al=ad=>{
 if(typeof Image==='undefined')return null;
 let i=im[ad];
 if(!i){i=im[ad]=new Image();i.onload=()=>{i.ok=true};i.src='../resim/b/k_'+ad+'.webp'}
 return i.ok?i:null
};
const hepsi=a=>{let ok=true;for(const q of a)if(!al(q))ok=false;return ok};
// Ortası (x,y), genişliği w. Saydamlık çağıranınkiyle çarpılır.
function bas(c,ad,x,y,w,rot=0,a=1,sx=1,sy=1){
 const i=al(ad);if(!i)return false;if(a<=.01||w<=0)return true;
 const h=w*i.naturalHeight/i.naturalWidth;
 c.save();c.globalAlpha*=min(1,a);c.translate(x,y);if(rot)c.rotate(rot);if(sx!==1||sy!==1)c.scale(sx,sy);
 c.drawImage(i,-w/2,-h/2,w,h);c.restore();return true
}
const ON=['kabarcik','duman','yildiz','havai','havai_m','havai_p','balon','balon_mavi','balon_sari','balon_yesil','balon_mor','balon_pembe','zarf','kalp','bulut','kagitucak','damla','nota','gemi','balik','hilal','gezegen',
 'robot','palyaco','ucak','posta','kus1','kus2','ayibalon','kedibalon','nilufer','tus','ahtapot','kaplumbaga','fok','tavsan','fener','ufo','kuyruklu'];
if(typeof window.addEventListener==='function'&&typeof Image!=='undefined'){
 let k=0;const bir=()=>{for(let j=0;j<3&&k<ON.length;j++)al(ON[k++]);if(k<ON.length)setTimeout(bir,150)};
 window.addEventListener('load',()=>setTimeout(bir,2500))
}
// Işıklı küçük parıltı: yumuşak hale + ince yıldız (bir kez çizilir)
const hazir=new Map();
function parilti(c,x,y,r,renk='#fff0b0',a=1){
 if(r<.6||a<=.01)return;
 let v=hazir.get(renk);
 if(!v){
  v=document.createElement('canvas');v.width=v.height=96;const g=v.getContext('2d');g.translate(48,48);
  let q=g.createRadialGradient(0,0,0,0,0,46);q.addColorStop(0,renk);q.addColorStop(.3,renk+'88');q.addColorStop(1,renk+'00');g.fillStyle=q;g.globalAlpha=.65;g.fillRect(-48,-48,96,96);g.globalAlpha=1;
  g.beginPath();for(let i=0;i<8;i++){const u=i*PI/4,l=i%2?6:44;g.lineTo(l*sin(u),-l*cos(u))}g.closePath();q=g.createRadialGradient(0,0,0,0,0,44);q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#fffbe0');q.addColorStop(1,renk+'00');g.fillStyle=q;g.fill();hazir.set(renk,v)
 }
 c.save();c.globalAlpha*=min(1,a);c.drawImage(v,x-r*1.4,y-r*1.4,r*2.8,r*2.8);c.restore()
}
// Folyo konfeti: parlak ön yüz, koyu arka yüz; tip 0 kâğıt, 1 pul, 2 kıvrık kurdele
function konfeti(c,x,y,r,rot,renk,tip,d,a=1){
 const on=d>=0,key='k'+tip+renk+on;let v=hazir.get(key);
 if(!v){
  v=document.createElement('canvas');v.width=v.height=72;const g=v.getContext('2d');g.translate(36,36);g.lineCap=g.lineJoin='round';
  if(tip===2){
   const f=u=>[-28+u*56,sin(u*9.4)*9];g.beginPath();for(let i=0;i<=24;i++)g.lineTo(...f(i/24));
   g.lineWidth=11;g.strokeStyle='#461e0a59';g.stroke();g.lineWidth=8.5;g.strokeStyle=renk;g.stroke();
   for(let i=0;i<24;i++){const e=cos(i/24*9.4);g.beginPath();g.moveTo(...f(i/24));g.lineTo(...f((i+1)/24));g.strokeStyle=e>0?`rgba(255,255,255,${.5*e})`:`rgba(60,10,20,${-.38*e})`;g.stroke()}
  }else{
   g.beginPath();if(tip===1)g.arc(0,0,19,0,TAU);else{g.moveTo(-21,-13);g.quadraticCurveTo(0,-18,21,-12);g.lineTo(20,13);g.quadraticCurveTo(0,8,-21,13);g.closePath()}
   g.fillStyle=renk;g.fill();const q=g.createLinearGradient(-18,-16,18,16);
   if(on){q.addColorStop(0,'#ffffffbf');q.addColorStop(.35,'#ffffff10');q.addColorStop(.55,'#ffffff66');q.addColorStop(1,'#460f0a60')}else{q.addColorStop(0,'#46141433');q.addColorStop(1,'#3c0a1480')}
   g.fillStyle=q;g.fill();g.lineWidth=1.6;g.strokeStyle='#50230a66';g.stroke()
  }
  hazir.set(key,v)
 }
 const w=r*(tip===2?2.5:tip?1.35:1.75),s=tip===2?.62+.38*abs(d):max(.1,abs(d));
 c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(rot);c.scale(tip===2?1:s,tip===2?s:1);c.drawImage(v,-w/2,-w/2,w,w);c.restore()
}
window.KT={al,hepsi,bas,parilti,konfeti};

const paths={
 mail:'M-16 -10H16V11H-16Z',flap:'M-16 -10L0 2L16 -10',
 heart:'M0 11C-29 -6 -9 -20 0 -9C9 -20 29 -6 0 11Z',
 fish:'M-9 0L-19 -8V8ZM-9 0Q-1 -16 16 0Q-1 16 -9 0',
 plane:'M-18 0L18 -13L6 12L-2 4L-9 10L-7 1Z',fold:'M-7 1L18 -13L-2 4',
 cloud:'M-10 7C-23 8 -20 -6 -13 -4C-10 -16 5 -15 8 -6C20 -8 21 6 13 7Z',
 note:'M0 8V-13L12 -9V-3L4 -6V8Z',
 drop:'M0 -16C-4 -8 -13 -2 -10 6C-7 16 7 16 10 6C13 -2 4 -8 0 -16Z',
 stripe:'M-8 -13Q14 -12 0 1T10 12',
 crown:'M-13 9L-17 -9L-5 -1L0 -14L6 -1L16 -9L13 9Z',
 boat:'M-18 1H17L10 10H-9Z',sail:'M-1 -18V-2H-13ZM2 -16L15 -2H2Z',
 crescent:'M5 -15C-6 0 4 10 16 6C1 26 -27 -4 5 -15Z',
 spark:'M0 -18L4 -5L16 0L4 5L0 18L-4 5L-16 0L-4 -5Z'
};for(let k in paths)paths[k]=new Path2D(paths[k]);
const colors=['#ffb82f','#fff4cf','#68f0eb','#ff8d99','#cfa3ff'];
// Atölyenin boyalı küçük simgeleri: [resim, genişlik]
const SIMGE={1:[['zarf',44],['kalp',38],['zarf',38]],2:[['nota',34],['yildiz',36],['nota',40]],3:[['kagitucak',50],['bulut',52],['kagitucak',44]],4:[['damla',28],['damla',24],['kabarcik',34]],5:[['kabarcik',42],['kabarcik',34],['yildiz',30]],
 6:[['yildiz',36],['balon',26],['balon_mavi',26]],7:[['gemi',52],['balik',44],['balik',40]],8:[['gezegen',50],['hilal',38],['gezegen',42]],9:[['yildiz',40],['yildiz',32],['yildiz',36]]};
window.workshopSpark=(c,i,j,u,t)=>{
 const page=Math.floor(i/5),kind=(i+j)%3,col=colors[(j+i)%5];
 const q=SIMGE[page]?.[kind];
 if(q&&bas(c,q[0],0,0,q[1]*1.12,sin(u*6+j)*(page===7||page===3?.16:.4),1,page===7&&j%2?-1:1,1))return;
 c.lineCap='round';c.lineJoin='round';
 function path(name,f,b='#40201c',l=1.6){let p=paths[name];if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke(p)}}
 function dot(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
 switch(page){
 case 1:c.rotate(.42*sin(u*6+j));if(kind===1){path('heart','#ff7a6d');break}path('mail','#ffedbb');path('flap',null,'#98501f');dot(0,2,4,'#d73937');break;
 case 2:if(kind===1){path('spark','#ffe290',null);break}path('note',col,null);dot(-3,8,7,col);break;
 case 3:if(kind===1){path('cloud','#ebffffdd','#74bcdf');break}c.rotate(-.22);path('plane',kind?'#ffcc4e':'#f9ffec');path('fold',null,'#b36721');break;
 case 4:c.rotate(j*.84);path('drop',kind?'#80eaffcf':'#86ffb9de','#defeff');dot(-4,2,3,'#fff');break;
 case 5:dot(0,0,13,'#a0faff51');c.strokeStyle=col;c.lineWidth=2;c.stroke();dot(-5,-5,3.4,'white');dot(6,6,2,'#ffeabc');break;
 case 6:c.rotate(u*8);if(kind){path('stripe',null,col,6)}else path('crown','#ffe366');break;
 case 7:if(kind===0){path('boat','#ff7051');path('sail','#fff4c0')}else{c.scale(j%2?1:-1,1);path('fish',col);dot(7,-1,2.4,'#432323')}break;
 case 8:if(kind===1){path('crescent','#ffe587');break}c.rotate(-.46);dot(0,0,10,col);c.beginPath();c.ellipse(0,0,17,5,0,0,2*PI);c.strokeStyle='#fff2c3';c.lineWidth=2;c.stroke();break;
 case 9:c.rotate(.6*sin(t*4+j));path('spark',col,null);dot(0,0,3.8,'white');break
 }
};
const FOLYO=['#e8574a','#f2b33d','#2fa890','#3f8fd9','#b067c9','#f07fae'],BALON=['balon','balon_sari','balon_mavi','balon_pembe','balon_yesil','balon_mor'];
// Her beşinci makine: boyalı havai fişekler, iki yandan yükselen balonlar, süzülen folyo konfeti.
window.workshopFinish=(c,n,age)=>{
 if(n%5!==4||age<.32)return;
 const last=n===49;
 c.save();
 if(hepsi(['havai','havai_m','havai_p',...BALON])){
  const tur=['havai','havai_p','havai_m'];
  for(let j=0;j<(last?9:8);j++){   // yumuşakça açılıp süzülerek söner
   const v=(age-.32-j*.42)/2.1;if(v<=0||v>=1)continue;
   const cx=768+(j%2===0?-1:1)*(330+133*(j%3)),cy=226+((j*161)%330),q=1-(1-min(1,v*1.25))**3;
   bas(c,tur[j%3],cx,cy+46*v*v,(330+60*(j%3))*(.12+.88*q),j*.7,min(1,v*9)*(1-v)**.9)
  }
  for(let j=0;j<12;j++){   // balonlar iki yanda yükselir; ortadaki ödülü örtmez
   const u=(age-.5-(j*.47+(j>5?1.1:0))%2.6)/5.2;if(u<=0||u>=1)continue;
   const s=j%2?1:-1,d=.72+(j%3)*.17,x=768+s*(420+((j*97+(j>5?145:0))%290))+20*sin(age*1.6+j),y=1130-u*1330,w=104*d,e=.1*sin(age*1.6+j+1);
   c.save();c.translate(x,y);c.rotate(e);
   for(const[r,l]of[['#3c1e0abf',4.6],['#e8c27a',2.2]]){c.beginPath();c.moveTo(0,w*.58);c.quadraticCurveTo(14*sin(age*4+j),w*1.05,7*sin(age*3+j),w*1.55);c.strokeStyle=r;c.lineWidth=l;c.lineCap='round';c.stroke()}
   bas(c,BALON[(j+(j>5?2:0))%6],0,0,w);c.restore()
  }
 }else for(let j=0;j<(last?8:4);j++){
 const v=(age-.32-j*.27)/1.5;if(v<0||v>1)continue;
 const cx=768+(j%2===0?-1:1)*(340+133*(j%3)),cy=226+((j*161)%370);
 const q=1-(1-v)**3;
 for(let k=0;k<15;k++){
 const a=PI*2*k/15+j,r=(k%2===0?122:87)*q;
 c.save();c.translate(cx+r*cos(a),cy+r*sin(a)+90*v*v);
 c.rotate(a);c.globalAlpha=1-v*v;c.fillStyle=colors[(j+k)%5];c.scale(.24+.58*(1-v),.18+.19*(1-v));c.fill(paths.spark);c.restore()
 }
 }
 const son=min(1,max(0,(6.4-age)/.8));
 if(son>0)for(let j=0;j<46;j++){   // zarif folyo yağmuru
  const h=120+(j*37)%90,y=-60-(j*71)%520+(age-.32)*h;if(y<-40||y>1100)continue;
  konfeti(c,(j*379)%1536+26*sin(age*1.7+j),y,10+j%4*2.4,j+age*(j%2?1.3:-1.1),FOLYO[j%6],j%7===3?2:j%4===1?1:0,cos(age*4.2+j*1.7),son)
 }
 c.restore()
};
})();
