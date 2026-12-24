// The same toys as the board, moving in miniature inside their own tiles.
// These idle cycles don't use the destination, puzzle state or player input.
(()=>{
 'use strict';
 const {PI,cos,sin,min,max}=Math;
 const ease=x=>.5-.5*cos(PI*min(1,max(0,x)));
 const pulse=(q,a,b,c)=>ease((q-a)/(b-a))-ease((q-b)/(c-b));
 window.trayToy=function(c,p,x,y,size,t,selected=false){
  const paint=window.PARTS?.[p.type];
  if(!paint)return window.Toy.icon(c,p,x,y,size,t);
  const phase=(t*.337+x*.0007)%1;
  const beat=pulse(phase,.18,.44,.8);
  c.save();
  c.translate(x,y);
  c.scale(size/134,size/134);
  c.lineJoin=c.lineCap='round';
  switch(p.type){
   case 'earlyBelt':
    // Preserve the rollers' direction; give the narrow belt enough height.
    c.scale(.573,.82);
    paint(c,{...p,on:true},t*.8,true);
    break;
   case 'earlyDrum':
    c.scale(.84,.84);
    paint(c,{...p,pulse:pulse(phase,.19,.245,.34)*.77},t,true);
    break;
   case 'earlyLift':{
    const rise=67,up=rise*beat;
    c.scale(.86,.86);c.translate(0,rise/2-up);
    paint(c,{...p,base:400,y:400-up,rise},t,false);
    break
   }
   case 'midJet':
    c.translate(0,16);c.scale(.802,.802);
    paint(c,{...p,charge:.39*beat},t,false);
    break;
   case 'midBubble':
    c.translate(0,12);c.scale(.826,.826);
    paint(c,p,t,false);
    break;
   case 'midCannon':
    c.scale(.853,.853);
    paint(c,{...p,charge:.24*beat},t,true);
    break;
   case 'lateBridge':{
    const travel=selected?0:pulse(phase,.04,.45,.89);
    c.translate(0,19);c.scale(.496,.496);
    paint(c,{...p,used:travel>.09,travel},t,true);
    break
   }
   case 'latePlanet':
    c.scale(.764,.764);
    paint(c,p,t,true);
    break;
   case 'lateRocket':
    c.translate(0,3);c.scale(.69,.69);
    paint(c,{...p,offset:31*beat},t,true);
    break;
   default:window.Toy.icon(c,p,0,0,134,t)
  }
  c.restore()
 }
})();
