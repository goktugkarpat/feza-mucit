// Çılgın Makineler • minik pirinç çalgılar
(function(){
'use strict';
const tau=Math.PI*2;
window.drawChimes=function(c,extras,t,simTime){
 function dot(x,y,r,color,edge){
  c.beginPath(); c.arc(x,y,r,0,tau); paint(color,edge)
 }
 function paint(color,edge){
  if(color){c.fillStyle=color;c.fill()}
  if(edge){c.strokeStyle=edge;c.stroke()}
 }
 function grad(a,b,...colors){
  const g=c.createLinearGradient(a,-12,b,16);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function glint(x,y,s){
  c.beginPath();c.moveTo(x,y-s);c.quadraticCurveTo(x+1,y-1,x+s*.72,y);
  c.quadraticCurveTo(x+1,y+1,x,y+s);c.quadraticCurveTo(x-1,y+1,x-s*.72,y);
  c.quadraticCurveTo(x-1,y-1,x,y-s);paint('#fff9c2')
 }
 for(const p of extras||[]){
  const on=p.lit,age=on?Math.max(0,simTime-p.at):99,u=Math.min(1,age/.68);
  const stroke='#56270f',hot='#ffdf75';
  c.save();
  c.translate(p.x,p.y);
  const r=p.r/26;
  c.scale(r,r);c.lineJoin='round';c.lineCap='round';c.lineWidth=2;
  if(on){
   const flare=c.createRadialGradient(0,0,4,0,0,43);
   flare.addColorStop(0,'#fff378');flare.addColorStop(.6,'#ffce3c59');flare.addColorStop(1,'#f7c94300');
   dot(0,0,43,flare)
  }
  if(u<1){
   c.save();c.globalAlpha=1-u;
   dot(0,0,21+35*u,null,hot);
   for(let j=0;j<6;j++){
    const a=j*tau/6+u*.37,dist=22+45*u;
    glint(Math.cos(a)*dist,Math.sin(a)*dist,8*Math.sin(Math.PI*u))
   }
   c.restore()
  }
  const kick=1+.19*Math.sin(u*Math.PI*3)*(1-u);
  c.scale(kick,kick);
  const metal=grad(-20,18,'#bd6624','#fff6aa','#ffb631','#a74a17','#ffcd52');
  const jewel=grad(-9,8,on?'#fffde0':'#91fcff',on?'#ffeb32':'#31c8db',on?'#ff8e12':'#065587');
  dot(0,3,16,'#08251d55');dot(0,0,14,metal,stroke);
  if(p.type==='bell'){
   c.translate(0,-18);c.rotate(Math.sin(age*30)*(1-u)*.53);c.translate(0,18);
   dot(0,-17,5,metal,stroke);dot(0,17,5.5,jewel,stroke);
   c.beginPath();c.moveTo(-20,12);c.bezierCurveTo(-10,1,-19,-15,0,-15);
   c.bezierCurveTo(19,-15,10,1,20,12);c.closePath();paint(metal,stroke);
   c.beginPath();c.moveTo(-16,8);c.lineTo(16,8);paint(null,stroke);
   c.beginPath();c.moveTo(-18,10);c.lineTo(18,10);c.arc(18,13,3,-tau/4,tau/4);c.lineTo(-18,16);c.arc(-18,13,3,tau/4,tau*.75);c.closePath();paint(metal,stroke);
   glint(-6,-5,6)
  }else if(p.type==='wheel'){
   c.rotate(on?age*2+6*u*(2-u):Math.sin(t*.9+p.x)*.1);
   for(let i=0;i<4;i++){
    c.rotate(tau/4);c.beginPath();c.moveTo(0,0);c.lineTo(-6,-21);
    c.quadraticCurveTo(16,-23,11,-10);c.closePath();
    paint(i%2?jewel:grad(-3,9,'#ffdb74','#f67536','#bc362c'),stroke);
    c.lineWidth=1.35;c.beginPath();c.moveTo(-4,-19);c.lineTo(8,-12);paint(null,'#fff2b0')
   }
   c.lineWidth=2;dot(0,0,7,metal,stroke);dot(0,0,3,'#763e22');dot(-1,-1,1.4,'#ffffce')
  }else{
   dot(0,0,21,metal,stroke);dot(0,0,16,jewel,stroke);
   glint(0,0,11);dot(-7,-8,2.6,'#ffffff');
   dot(7,9,1.5,hot)
  }
  c.restore()
 }
}
})();

