// On atölyenin odası: her biri tek boyalı resim (oda + çerçeve + pano manzarası + tezgâh).
// Resim gelene kadar eski tahta oda, atölyenin rengindeki sade panoyla durur.
(()=>{
'use strict';
const ink='#46251a';
// ton, ton2: atölyenin iki rengi (parçalar ve final de kullanır) · yuz: resim gelene kadar panonun rengi
const TEMA=[
 {yuz:['#1c4f7c','#2f86ab','#1b5279'],ton:'#ffc53a',ton2:'#e2442f'},
 {yuz:['#14594f','#2f9a7c','#17604f'],ton:'#e8432f',ton2:'#2f77c4'},
 {yuz:['#5a2a7c','#a14fa0','#6a2c74'],ton:'#ff7fb0',ton2:'#43c9b6'},
 {yuz:['#1f6fb8','#58b4dd','#3f93c9'],ton:'#ffffff',ton2:'#ff8a3c'},
 {yuz:['#0d5f6e','#1f9f97','#0c6470'],ton:'#4fd6b4',ton2:'#ffb93e'},
 {yuz:['#7a4fb4','#d777a4','#a65a9c'],ton:'#ff9ec0',ton2:'#7fe3ea'},
 {yuz:['#3a1b45','#7c2c4c','#4a1b3f'],ton:'#e6392f',ton2:'#ffc93a'},
 {yuz:['#27566f','#5f97a0','#3c6f83'],ton:'#d98a54',ton2:'#2f9c93'},
 {yuz:['#241a5c','#4a3f9c','#2b2068'],ton:'#8f63e0',ton2:'#ffd257'},
 {yuz:['#0f1f4e','#1f5a8c','#16305f'],ton:'#ffb52e',ton2:'#1fb8c9'}
];
window.TEMA2=TEMA;
// Pano X0..X1 × Y0..Y1; boyalı resimlerdeki çerçevenin içi tam buraya oturur.
const X0=99,Y0=123,X1=1437,Y1=816,K=32;
const tahta=new Image();tahta.src='board.webp';
const hazir=im=>im.complete&&im.naturalWidth>0;
const oda=TEMA.map(()=>null);
function yukle(i,sonra){
 if(oda[i])return;
 const im=oda[i]=new Image();let yine=1;
 im.onload=()=>sonra?.();
 im.onerror=()=>{if(yine--)im.src=im.src+'?retry=1';else sonra?.()};
 im.src=`../resim/b/atolye${i+1}.webp`
}
// Önce ilk atölye, sonra sırayla hepsi: sayfa değişince beklenmesin.
(function sirayla(i){if(i<10)yukle(i,()=>sirayla(i+1))})(0);
let layer,p,id=-1,boyali=false;
function sade(i){
 const q=TEMA[i],d=p.createLinearGradient(0,Y0,0,Y1);
 if(hazir(tahta))p.drawImage(tahta,0,0,1536,1024);
 q.yuz.forEach((r,k)=>d.addColorStop(k/2,r));
 p.beginPath();p.roundRect(X0-K,Y0-K,X1-X0+2*K,Y1-Y0+2*K,34);p.fillStyle='#b9772f';p.fill();p.strokeStyle=ink;p.lineWidth=6;p.stroke();
 p.beginPath();p.roundRect(X0,Y0,X1-X0,Y1-Y0,20);p.fillStyle=d;p.fill();p.stroke()
}
window.workshopArt=(c,page)=>{
 if(!(page>=0&&page<10))return;
 window.ATOLYE=page;yukle(page);
 const geldi=hazir(oda[page]);
 if(id!==page||boyali!==geldi||(!geldi&&!sade.tahta&&hazir(tahta))){
  if(!layer){layer=document.createElement('canvas');layer.width=1536;layer.height=1024;p=layer.getContext('2d',{alpha:false})}
  if(geldi)p.drawImage(oda[page],0,0,1536,1024);else{sade(page);sade.tahta=hazir(tahta)}
  id=page;boyali=geldi
 }
 c.save();c.setTransform(1,0,0,c.canvas.height/1024,0,0);c.globalAlpha=1;c.drawImage(layer,0,0);c.restore()
}
})();
