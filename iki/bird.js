// Tiny winding-key companion. Feet stay planted as the brass shell bobs.
(function(){
 'use strict';
 const tau=Math.PI*2,{sin,cos}=Math,ink='#512609',light='#fff4bd';
 const shapes=new Map();
 window.songbird=function(c,x,y,scale=1,t=0,flap=false){
  const beat=sin(t*18),bob=flap?2.6*beat:1.25*sin(t*3),chirp=flap?(1+sin(t*16))*.5:0;
  function fill(p,f,s=ink,w=2.6){
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
  }
  function path(d,...a){
   if(!shapes.has(d))shapes.set(d,new Path2D(d));
   fill(shapes.get(d),...a)
  }
  function oval(x,y,w,h,...a){
   const p=new Path2D();p.ellipse(x,y,w,h,0,0,tau);fill(p,...a)
  }
  function disk(x,y,r,...a){oval(x,y,r,r,...a)}
  function grad(y,h,...a){
   const g=c.createLinearGradient(0,y,0,y+h);
   a.forEach((col,i)=>g.addColorStop(i/(a.length-1),col));return g
  }
  const brass=(y,h)=>grad(y,h,'#fff9a4','#ffbf36','#ad5013','#ffcf56');
  const blue=(y,h)=>grad(y,h,'#b4ffef','#27dfdf','#0297af','#035368');
  function rod(ax,ay,bx,by,w=4){
   c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);
   c.strokeStyle=ink;c.lineWidth=w+3;c.stroke();c.strokeStyle='#efa431';c.lineWidth=w;c.stroke()
  }
  function screw(x,y,r){
   disk(x,y,r,brass(y-r,2*r),ink,1.4);
   c.fillStyle='#883712';c.fillRect(x-r*.56,y-.75,r*1.12,1.5)
  }
  c.save();c.translate(x,y);c.scale(scale,Math.abs(scale));c.lineJoin=c.lineCap='round';
  for(const u of [-1,1]){
   const k=u*16;
   rod(k,29+bob,k+3,43,6);rod(k+3,43,k-1,54);
   screw(k+3,43,4);
   rod(k-5,56,k+10,56);rod(k+3,55,k+14,59,2.6)
  }
  c.translate(0,bob);
  c.save();c.translate(-29,10);c.rotate(-.24+.08*sin(6*t));
  path('M4 -7Q-28 -7 -44 13Q-27 18 0 8Z',blue(-6,22));
  path('M4 -8Q-26 -12 -46 3Q-25 11 0 2Z',blue(-10,16));
  c.restore();
  c.save();c.translate(-25,-9);c.rotate(-.78+.08*sin(t*2));
  rod(0,0,0,-41,7);
  for(const s of [-1,1]){
   disk(9*s,-39,11,brass(-50,22)); disk(9*s,-39,5,'#7c360b',ink,1.5)
  }
  c.restore();
  oval(0,3,45,38,blue(-36,78));
  path('M-19 -4Q12 -22 41 -12Q56 24 20 38Q-4 45 -21 35Q-9 25 -19 -4Z',grad(-14,58,'#eeb474','#fff9d6','#ffdb8e','#bb6a24'),ink,1.8);
  path('M10 10Q16 29 4 37',null,'#a5693166',1.6);
  // Exposed escapement and its revolving spokes.
  c.save();c.translate(-17,10);
  disk(0,0,26,brass(-26,52));disk(0,0,21,'#5c2d13',ink,2);
  c.rotate(t*.68);
  for(let j=0;j<8;j++){
   c.rotate(tau/8);c.fillStyle='#fea329';c.fillRect(-3,-19,6,7);
   if(j%2===0)rod(0,0,0,-14,3)
  }
  disk(0,0,13,null,'#ffd660',3);screw(0,0,6);c.restore();
  // Hinged feathers.
  c.save();c.translate(-13,1);c.rotate(flap?(.62+.66*beat):.07*sin(t*3));
  path('M5 -1Q-4 23 -52 20L-45 14Q-55 14 -57 10Q-40 -14 -17 -12Q-3 -13 5 -1Z',blue(-16,36));
  path('M0 -2Q-14 13 -48 13M-7 -6Q-22 3 -45 7',null,'#08485a',2);
  path('M4 -2Q-9 8 -40 0Q-17 -20 -2 -11Z',blue(-13,18),ink,1.7);
  path('M-30 -4Q-17 -12 -8 -9',null,'#b9fff7',2.4);
  screw(-6,-3,5);c.restore();
  c.save();c.translate(19,-20);c.rotate(-.05+.05*sin(3*t)-.16*chirp);
  oval(0,0,34,31,blue(-31,62));
  path('M-26 6Q-4 12 0 -3Q8 -21 25 -14Q40 -3 31 14Q21 34 0 31Q-21 29 -26 6Z',grad(-12,44,'#ffbf65','#fffef4','#ffdc98'),'#965223',1.6);
  path('M-32 -8Q-16 -34 14 -28L12 -23Q-15 -29 -30 -2Z',brass(-30,26),ink,2);
  screw(-17,-22,3.7);screw(8,-26,3);
  c.save();c.translate(30,5);c.rotate(.72*chirp);
  path('M-2 -4L20 -4Q13 7 1 8Z',grad(-4,12,'#ff6115','#b02a0a'),ink,2);c.restore();
  path('M27 2Q30 -11 40 -8L53 1L29 4Z',brass(-8,12),ink,2.4);
  if(t%4.2>4.04)path('M-4 -2Q6 -12 17 -3',null,'#1d1a19',4);
  else{
   disk(6,-5,14,'#fffbea','#733618',1.9);
   disk(9,-5,11,grad(-15,22,'#272626','#111522','#0a818a'),null);
   disk(9,-6,7,'#15141a',null);disk(13,-10,4,'#fff',null);disk(5,-2,1.8,light,null)
  }
  oval(-4,11,6,3,'#ff926a',null);
  c.restore();c.restore()
 }
})();
