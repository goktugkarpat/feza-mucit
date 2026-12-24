// Standalone toy demonstrations. No current level coordinates or basket.
window.toyDemo=function(type){
 const page=1+window.TANITIM2.findIndex(l=>l.slots[0].type===type);
 if(!page)return null;
 const sample=window.TANITIM2[page-1],part=sample.slots[0];
 const sim=Machine({...sample,fixed:[],extras:[],goal:{x:1450,y:910}},[part]);
 const duration=[0,1.07,2.24,2.52,2.21,2.78,2.52,2.22,2.62,2.78][page];
 let time=0,tail=[];
 return {type:part.type,paint(c,t,dt){
   time+=dt;
   const seconds=[0,4.40,2.92,5.46,3.81,4.70,4.13,2.98,3.36,3.46][page];
   const rate=duration/(seconds-.25);
   if(time>.25)sim.step(dt*rate);
   const b=sim.ball, p=sim.pieces[0];
   c.save();c.beginPath();c.roundRect(390,247,756,525,49);c.clip();
   // Tiny constellations keep the inset readable, separate from the puzzle.
   for(let i=0;i<28;i++){
     const x=403+(i*217)%728,y=288+(73*i*i+19*i)%456;
     c.fillStyle=i%3?'#57ded1':'#ffda78';c.globalAlpha=.21+.14*Math.sin(t*3+i);c.beginPath();c.arc(x,y,1+i%4,0,7);c.fill()
   }
   c.globalAlpha=1;
   c.translate(596-part.x*.84,158);c.scale(.84,.84);
   if(page===1){
    c.fillStyle='#093343';c.strokeStyle='#d89347';c.lineWidth=9;c.lineCap='round';
    for(let x of [p.x-82,p.x+82]){
     c.beginPath();c.moveTo(x,p.y+17);c.lineTo(x,p.y+98);c.moveTo(x-22,p.y+98);c.lineTo(x+22,p.y+98);c.stroke()
    }
   }
   if(!tail.length||Math.hypot(tail[tail.length-1].x-b.x,tail[tail.length-1].y-b.y)>28)tail.push({x:b.x,y:b.y});
   if(tail.length>7)tail.shift();
   tail.forEach((q,i)=>{c.fillStyle='#fff5a5';c.globalAlpha=(i+1)*.1;c.beginPath();c.arc(q.x,q.y,3+i,0,7);c.fill()});
   c.globalAlpha=1;Toy.piece(c,p,t);Toy.ball(c,b,t);c.restore();
   return time<.25+duration/rate;
 }};
};
