// Atölye panosunun üstündeki küçük canlılık: boyalı uçak, zarf, kelebek, balık… Az, yavaş ve oyun parçalarından soluk.
// Durağan manzaranın tamamı boyalı atölye resminin içindedir (world.js).
(()=>{
'use strict';
const {PI,sin,cos,abs}=Math;
let c;
const resim={};
const yukle=ad=>{const im=new Image();im.src=`../resim/b/a2_${ad}.webp`;return resim[ad]=im};
const sar=(x,w)=>((x%w)+w)%w;
// Resim gelmeden hiçbir şey çizilmez: arka plan zaten tam.
function s(ad,x,y,w,saydam=1,aci=0,ex=1,ey=1){
 const im=resim[ad]||yukle(ad);if(!im.complete||!im.naturalWidth||saydam<=0)return;
 const h=w*im.naturalHeight/im.naturalWidth;
 c.save();c.globalAlpha*=saydam;c.translate(x,y);if(aci)c.rotate(aci);c.scale(ex,ey);c.drawImage(im,-w/2,-h/2,w,h);c.restore()
}
// Yumuşak ışık lekesi: bir kez çizilir, sonra resim gibi basılır.
const leke={};
function isik(x,y,r,renk,saydam=1,ry=r){
 let q=leke[renk];
 if(!q){q=leke[renk]=document.createElement('canvas');q.width=q.height=64;const g=q.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,renk);d.addColorStop(.45,renk+'88');d.addColorStop(1,renk+'00');g.fillStyle=d;g.fillRect(0,0,64,64)}
 if(saydam<=0)return;c.save();c.globalAlpha*=saydam;c.drawImage(q,x-r,y-ry,2*r,2*ry);c.restore()
}
// Panoyu boydan boya geçen yol: kenarların dışında başlar, dışında biter.
const gez=x=>20+sar(x,1500);
// Suda gidip gelen: iki uçta yavaşlar, yumuşakça döner.
const git=(ad,a,orta,en,y,w,saydam,aci)=>{const k=cos(a)*7;s(ad,orta+en*sin(a),y,w,saydam,aci,Math.max(-1,Math.min(1,k)))};
const canli=[
 t=>{ // ilk atölye: oyuncak uçak
  s('ucak',gez(t*17+300),262+13*sin(t*.7),128,.72,.05*sin(t*.7+1))},
 t=>{ // paket atölyesi: kanatlı mektuplar
  for(let j=0;j<3;j++){const k=sin(t*4.2+j*2);s('zarf',gez(t*21+j*500),[392,480,300][j]+16*sin(t*.9+j*2),74-j*8,.7,.07*sin(t*.8+j),1,1+.07*k)}},
 t=>{ // ritim bahçesi: çiçekler süzülür, kelebekler dolaşır
  for(let j=0;j<6;j++){const u=sar(t*.034+j*.171,1);s('cicek',160+j*236+42*sin(t*.5+j*2),170+u*590,22+j%3*5,.62*sin(PI*u),t*.3+j)}
  for(let j=0;j<2;j++)s('kelebek',gez(t*(13+j*5)+j*760+120),430+j*170+48*sin(t*.55+j*3),54,.8,.3*sin(t*.5+j),.62+.38*cos(t*5+j))},
 t=>{ // gökyüzü iskelesi: zeplin ve martılar
  s('zeplin',gez(-t*13+500),610+8*sin(t*.8),124,.8,.03*sin(t*.6));
  for(let j=0;j<3;j++)s('marti',gez(-t*22+j*520),[270,350,440][j]+10*sin(t*.9+j),58-j*7,.75,.06*sin(t*.9+j),1,1+.1*sin(t*2.6+j))},
 t=>{ // fıskiye bahçesi: süs havuzunda balıklar
  for(let j=0;j<3;j++)git('balik',t*(.05-j*.008)+j*2.1,800,440-j*60,786+j*8+3*sin(t*2+j),40,.85,.05*sin(t*3+j))
  s('kelebek',gez(t*15+200),500+44*sin(t*.6),44,.7,.3*sin(t*.5),.62+.38*cos(t*5))},
 t=>{ // köpük adası: baloncuklar ve yelkenli
  git('yelkenli',t*.028+.6,690,340,683+2*sin(t*1.6),44,.9,.03*sin(t*1.2));
  for(let j=0;j<8;j++){const u=sar(t*.06+j*.217,1);s('baloncuk',150+j*176+20*sin(t*.8+j),770-u*560,20+(j%4)*11,.6*sin(PI*u))}},
 t=>{ // sirk çadırı: süzülen balonlar
  for(let j=0;j<3;j++){const u=sar(t*.024+j*.34,1);s('sbalon',[210,1330,770][j]+16*sin(t*.7+j*2),790-u*640,42,.62*Math.min(1,4*sin(PI*u)),.07*sin(t*.9+j))}
  for(const [x,k] of [[300,0],[1236,2]])isik(x+120*sin(t*.3+k),742,190,'#ffdf9a',.26,44)},
 t=>{ // liman: yelkenliler ve martılar
  git('yelkenli2',t*.024+2.4,860,420,703+2*sin(t*1.4+2),44,.9,.03*sin(t*1.1+2));
  git('yelkenli',t*.026+.4,860,470,731+3*sin(t*1.5),70,.92,.03*sin(t*1.2));
  for(let j=0;j<3;j++)s('marti',gez(-t*19+j*500),330+50*sin(j*2)+9*sin(t*.8+j),56-j*6,.72,.05*sin(t*.8+j),1,1+.1*sin(t*2.5+j))},
 t=>{ // gezegenler: küçük ay, göz kırpan yıldızlar, ara sıra kayan yıldız
  for(let j=0;j<9;j++)isik(180+j*147,220+130*abs(sin(j*2.4)),9,'#fff3c4',.3+.28*sin(t*1.1+j*2));
  s('uydu',768+560*cos(t*.05+2),420+170*sin(t*.05+2),46,.72,t*.05);
  const u=sar(t*.07,1);if(u<.12){const k=u/.12,x=360+430*k,y=210+130*k;for(let i=0;i<9;i++)isik(x-i*11,y-i*3.4,10-i,'#fff3c4',.8*sin(PI*k)*(1-i/9))}},
 t=>{ // roket üssü: uzakta yükselen roket ve yerdeki buhar
  const u=sar(t*.034+.1,1),x=590+26*sin(u*4),y=800-u*700,a=Math.min(1,4*sin(PI*u))*.72;
  isik(x,y+40,13,'#ffc765',a*(.8+.1*sin(t*3)),30);s('roket',x,y,38,a,.04*cos(u*4));
  for(let j=0;j<8;j++){const k=sar(j*.281+t*.09,1);isik(160+j*172+12*sin(t*.6+j),800-k*48,22+34*k,'#ffe2c0',.34*sin(PI*k))}}
];
window.scenery=function(ctx,page,t,mode){
 if(!canli[page]||mode==='map')return;
 c=ctx;c.save();
 if(c.canvas.width===1536)c.setTransform(1,0,0,c.canvas.height/1024,0,0);
 c.beginPath();c.rect(101,125,1334,689);c.clip();
 c.globalAlpha*=[.66,.7,.95,.72,.95,.95,.85,.9,.72,.62][page]*(mode==='build'?1:.85); // parçaya benzeyenler (uçak, roket, ay) geride kalsın
 canli[page](t);c.restore()
};
})();
