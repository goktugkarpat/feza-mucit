// Some portals are built into the scene: learn how to reach a fixed door,
// or decide where the exit should be. All loose toys remain freely placeable.
// Every route that reaches the basket wins, including creative alternatives.
(function(){
 'use strict';
 const level=n=>window.LEVELS[n-1];
 function bolt(l,p){
  const index=l.slots.indexOf(p);
  if(index<0)return;
  l.slots.splice(index,1);
  l.fixed.push(p)
 }
 function tunnel(n,mode){
  const l=level(n),doors=[...l.fixed,...l.slots].filter(p=>p.type==='portal');
  const inlet=doors.find(p=>!p.out),outlet=doors.find(p=>p.out);
  if(mode==='both'){bolt(l,inlet);return}
  if(mode==='exit'){bolt(l,outlet);return}
  // Exchange a loose input for the output at the same tray index.
  const socket=l.fixed.indexOf(outlet);
  if(socket>=0){
   l.fixed[socket]=inlet;
   l.slots[l.slots.indexOf(inlet)]=outlet
  }else bolt(l,inlet)
 }
 for(const n of [44,47,65,66,73,76,84,89,94,100])tunnel(n,'entry');
 for(const n of [49,58,75])tunnel(n,'exit');
 tunnel(85,'both');
 level(85).fixed.find(p=>p.type==='portal'&&!p.out).y=345;
 // A mounted cannon, magnet and bridge make natural landmarks in these
 // otherwise open rooms. Each leaves three placements to try.
 bolt(level(68),level(68).slots[2]);
 bolt(level(88),level(88).slots[0]);
 bolt(level(90),level(90).slots[1]);
 // Re-aim the final throw of the concert, water show and space machines.
 // These are initial motor speeds, independent of the player's placement.
 function finish(n,x,y,v){
  const l=level(n),p=l.slots[l.slots.length-1];
  l.goal.x=x;l.goal.y=y;p.speed=v;p.dir=Math.sign(v)
 }
 // The return belt used to fling the parcel across the table. Spread the
 // changes in height so a slightly misplaced spring still meets the belt.
 {
  const l=level(16),[out,spring,back]=l.slots;
  l.start.x=332;l.goal.y=676;
  Object.assign(out,{x:332,y:331,speed:685});
  Object.assign(spring,{x:750,y:410,speed:248,lift:465});
  Object.assign(l.fixed[0],{x:1110,y:526,speed:-833});
  Object.assign(back,{x:528,y:640,speed:-461})
 }
 finish(30,1342,645,510);
 level(40).fixed.find(p=>p.type==='portal'&&!p.out).x=929;
 level(40).slots.find(p=>p.type==='earlyLift').speed=572;
 // Keep the exit clear of the crossing belt and slow down for the drum.
 Object.assign(level(40).fixed.find(p=>p.out),{x:395,y:461,speed:706});
 // The return bridge now receives the magnetic release in the middle
 // of the cup instead of grazing one lip.
 Object.assign(level(80).slots[2],{x:1220,y:264,speed:-92});
 level(80).slots[3].speed=-654;
 finish(45,678,678,-111);
 level(45).slots[2].lift=438;
 // Clear the bridge supports and planet faces on the way up.
 for(const [n,speed,lift] of [[80,368,603],[85,234,581],[90,-234,533]])
  Object.assign(level(n).slots.find(p=>p.type==='spring'),{speed,lift});
 finish(64,805,485,479);
 finish(50,376,610,-230);
 finish(55,1241,659,499);
 finish(90,636,625,471);
 level(99).slots[2].speed=332;level(99).slots[3].x=1288;
 finish(99,1127,638,-157);
 Object.assign(level(20).slots[2],{speed:390,lift:407});
 // Start underneath the magnetic poles so the pull is visible.
 Object.assign(level(78).start,{x:184,y:544,angle:-Math.PI/2});
 Object.assign(level(88).start,{x:1352,y:535,angle:2.62});
 finish(100,1300,676,481);
{
 const l=level(64),p=l.slots;
 // Keep the turning throw separate from the jet's air lane.
 Object.assign(l.goal,{x:379,y:454});p[0].speed=-222;
 Object.assign(p[1],{x:542,speed:-188});p[2].speed=155;
 l.fixed[1].x=l.fixed[2].x=729;
}
{
 const l=level(85);
 // Keep both planets moving. Mount the spring and let the child place the intake.
 [l.fixed[1],l.slots[1]]=[l.slots[1],l.fixed[1]];
}
{
 const l=level(97),p=l.slots;
 // Sail back high over the first planet. The entrance is built in.
 [l.fixed[0],p[2]]=[p[2],l.fixed[0]];
 Object.assign(l.goal,{x:660,y:286});p[1].y=547;
 Object.assign(p[3],{speed:-357,lift:585});
}
{
 const l=level(99),p=l.slots;
 // Finish above the bridge on the returning rocket.
 Object.assign(l.goal,{x:1144,y:344});p[1].speed=250;
 Object.assign(p[2],{x:900,speed:457});
 Object.assign(p[3],{x:1320,y:567,rise:275,speed:-245});
}
{
 const l=level(100),p=l.slots;
 // A low intake and a high basket leave room for both arcs.
 Object.assign(l.goal,{x:1350,y:365});
 Object.assign(p[3],{x:1040,speed:573});
 Object.assign(l.fixed[0],{x:1250,y:590});
 Object.assign(p[2],{rise:160,speed:260});
}


// Centre the falling marble on the machine's rim, not an edge.
Object.assign(level(46).slots[0],{x:607,speed:147});
Object.assign(level(56).slots[0],{x:561,speed:178});
Object.assign(level(64).slots[0],{x:944,speed:-208});
{
 const p=level(88).slots;
 p[1].x=700;Object.assign(p[2],{x:459,speed:414});
}
Object.assign(level(92).slots[2],{x:557,y:572,w:320});
{
 const p=level(99).slots;
 p[0].y=270;Object.assign(p[1],{x:667,speed:194});
 Object.assign(p[2],{x:934,speed:411});
 Object.assign(p[3],{y:620,speed:-320});
}

 for(let n=11;n<=100;n++){
  const l=level(n);
  l.fixed.forEach((p,i)=>p.id='f'+i);
  l.slots.forEach((p,i)=>p.id='s'+i)
 }
})();
