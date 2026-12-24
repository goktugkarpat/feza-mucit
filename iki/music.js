// Çılgın Makineler · tahta tuşlar, cam çanlar ve oyuncak yaylar
(function(){
'use strict';
const freq=m=>440*Math.pow(2,(m-69)/12);
const rests={
 cover:[0,3,5,-1,7,5,3,-1,0,3,5,8,7,-1,5,-1],
 map:[7,5,3,0,2,-1,3,-1,5,7,8,10,8,-1,5,-1],
 build:[3,-1,5,7,-1,5,-1,-1,8,-1,7,5,3,-1,-1,-1],
 run:[0,2,3,5,7,5,8,7,5,3,7,5,8,7,5,-1],
 won:[7,8,10,-1,12,10,8,-1,7,5,7,8,5,-1,3,-1],
 final:[0,3,5,7,8,10,12,-1,12,10,8,7,5,7,3,-1]
};
// Relative notes in the major scale. Each bar keeps one harmony.
const chords=[[0,2,4],[3,5,7],[5,7,9],[4,6,8],[0,2,4],[3,5,7],[4,6,8],[0,2,4]];
const scale=[0,2,4,5,7,9,11], keys=[0,5,2,-2,3,5,-2,2,3,0];
const note=(root,n)=>freq(root+scale[n%7]+12*Math.floor(n/7));
const tempos={cover:98,map:101,build:91,run:126,won:110,final:114};
// Each machine has a tuneful two-bar question/answer. In the workshop
// the shorter offbeats rest; the machine plays the complete figure in motion.
// tempo offset, instrument, scale degrees, victory semitones, cadence step
const tunes=[
 [  0,'wood', [2,4,5,4,2,-1,0,-1,3,5,7,8,7,5,3,-1], [0,4,7,12],.116],
 [  6,'glass',[4,7,4,7,9,-1,7,-1,5,8,5,8,10,8,7,-1],[7,12,7,16,12],.102],
 [ -3,'flute',[7,6,4,-1,2,4,2,0,3,5,7,-1,8,7,5,-1],[12,11,9,7,12],.094],
 [  9,'pluck',[0,0,2,2,4,4,7,-1,3,3,5,5,7,7,10,-1],[0,2,4,5,7,12],.078],
 [ -7,'glass',[7,-1,9,4,2,-1,4,7,8,-1,10,7,5,3,5,-1],[16,7,14,7,12],.11],
 [  8,'pluck',[0,4,7,-1,0,4,9,-1,3,5,7,-1,5,7,10,-1],[0,12,4,16,19],.105],
 [ -5,'flute',[2,1,0,-1,4,3,2,-1,5,4,3,5,7,-1,5,-1],[7,5,4,7,12],.116],
 [  2,'wood', [9,7,4,2,1,2,4,-1,10,8,5,3,5,7,8,-1],[14,12,7,4,7,12],.09],
 [ -8,'flute',[4,-1,2,4,7,-1,9,7,5,-1,3,5,8,7,5,-1],[4,7,11,12,19],.123],
 [  5,'glass',[0,2,4,7,9,7,4,7,3,5,7,8,10,8,5,-1],[0,4,7,12,16,19,24],.089]
];

// Workshops II–X. One digit is an eighth-note attack in a major scale,
// dot holds the preceding sound. A=10, B=11, C=12. The ten short calls
// give each contraption its own opening before the workshop answers.
const rooms=[null,
 // The little parcel line • clipped two-beat, ticking wood
 [60,94,127,.083,'block','pizz','03405340',
  '0.24 535. 4.61 20.. 5752 353. 1646 70..',
  '024. 42.0 2274 0.07 74.2 4.44 07.4 2742 2.10 0247','0247',.105],
 // The drum circle • interlocking mallets on a tumbling backbeat
 [62,89,117,.104,'marimba','reed','00533440',
  '4.24.207 4.5.74.. 5.7.975. 3.53.537 8.57.535 4.64.168 8.6.461. 2.4.70..',
  '0.04.240 4.42.207 7.97.424 024.024. 4.7.497. 72.472.4 0.247.42 4.24.527 27.427.4 074.27.4','407497',.087],
 // The cloud pier • a waltz for whistle and harp
 [58,99,136,.008,'whistle','harp','05340340',
  '2..457 5.27.. 3.57.5 46.1.. 7..942 3.578. 8.6.41 2.70..',
  '2..457 012.47 4.2.74 7..497 2.44.2 4..247 7.9.74 0247.9 9.7.42 247.97','24797',.126],
 // Lily garden • glass droplets in two groups of three
 [65,102,132,0,'drop','harp','03140540',
  '024742 357A75 135853 4.61.. 47.924 527975 4.6816 720...',
  '024742 427924 2474.2 420247 027927 202424 474927 247247 792474 047947','0479747',.084],
 // Bubble island • muted ukulele offbeats and kalimba echoes
 [60,82,107,.127,'kalimba','uke','03540340',
  '2..4.702 3.53.57. 57..5.92 4..6.18. 9.74.24. 5..3.57. 6.46.81. 2.0..4..',
  '2..4.702 4.24.72. 0.27.4.2 72..4.02 0..4.94. 4.7.2.74 7.94.72. 2.42.07. 7..2.40. 4.97.27.','47247',.117],
 // Big top • a tiny reed band with buoyant bass
 [63,105,138,.043,'reed','brass','04033540',
  '0247 6864 7.42 3.5. 7A75 9.75 4686 70..',
  '0.42 42.4 7.74 2742 0747 2447 4.79 9724 7472 0249','024747',.089],
 // Sailing across the harbour • lilting compound time
 [59,98,130,0,'concertina','pizz','00345140',
  '0.24.7 9.742. 3.57A5 4.681. 5.2797 8.531. 4.68.6 7.20..',
  '0.24.7 4.20.2 7.2472 2.47.9 7.494. 4.2420 0.4742 2.07.4 7.420. 4.7974','02497',.12],
 // Planet swing • slow, transparent music box over warm bowed tones
 [57,80,108,0,'celesta','veil','05143040',
  '7..429 5.7.9. 8..531 4.68.. A..753 9.74.. 8.64.1 7..0..',
  '7..429 2.4.97 4..279 9.74.. 7.9.42 0..724 4.7.92 7..247 9.47.. 2.497.','79427',.135],
 // Rocket festival • a rising figure passed between two toy synths
 [62,98,134,.023,'spark','brass','05340340',
  '024.427. 527.579. 357.57A. 4.684.61 7.947.42 357.8A75 468.8641 7.427...',
  '024.427. 2.479.47 427.427. 742.024. 0.247.97 4.792.47 974.724. 2.742.79 0.407.42 024.79B.','0249B7',.084]
].map(a=>{
 if(!a)return null;
 const [root,calm,run,swing,voice,partner,harmony,melody,calls,finish,gap]=a;
 const rows=melody.split(' ');
 return {root,calm,run,swing,voice,partner,harmony,rows,calls:calls.split(' '),finish,gap,meter:rows[0].length}
});
// Match the average energy of the denser reed and synth arrangements.
const trim=[1,1.03,.99,.94,.94,1.03,.81,.84,.89,.64];
const shifts=[0,2,-2,0,3,-2,2,0,3,0],pace=[0,-3,4,1,5,-5,-1,3,-2,6];
const pitch=i=>i<10?60+keys[i]:rooms[Math.floor(i/10)].root+shifts[i%10];
const digit=c=>c==='.'?-1:parseInt(c,16);
const colors={
 pizz:[1,.25,.1,.12],uke:[1,.44,.06,.18,.06],
 whistle:[1,.12,.028],reed:[1,.064,.28,.043,.09],
 concertina:[1,.28,.19,.056,.08,.033],brass:[1,.56,.19,.12,.074],
 spark:[1,.16,.22,.082,.041],veil:[1,.32,.07,.026]
};
window.musicBox=function(ctx){
 const gain=(to,amount)=>{const g=ctx.createGain();g.gain.value=amount;g.connect(to);return g};
 const master=gain(ctx.destination,.85),fx=gain(master,.78),music=gain(master,.53);
 // A single shared, very quiet room response for the wooden instruments.
 const space=ctx.createDelay(1),tone=ctx.createBiquadFilter();
 space.delayTime.value=.172;tone.frequency.value=2300;
 music.connect(space);space.connect(tone);gain(tone,.115).connect(master);
 const air=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.66),ctx.sampleRate);
 const data=air.getChannelData(0);
 let seed=37;
 for(let j=0;j<data.length;j++){seed=seed*16807%2147483647;data[j]=seed/1073741824-1}
 let muted=false,duck=false,mode='',level=0,next=0,step=0;
 let ringAt=0,lastRing=-1;
 const last=Object.create(null),count=Object.create(null);
 function env(bus,t,d,v,a){
  const g=gain(bus,0),p=g.gain;
  p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);
  p.exponentialRampToValueAtTime(.00008,t+d);p.linearRampToValueAtTime(0,t+d+.008);
  return g
 }
 function synth(bus,t,hz,d,v,type='sine',end=hz,a=.008){
  const o=ctx.createOscillator(),g=env(bus,t,d,v,a);
  o.type=type;o.frequency.setValueAtTime(hz,t);
  if(end!==hz)o.frequency.exponentialRampToValueAtTime(end,t+d*.83);
  o.connect(g);o.start(t);o.stop(t+d+.012)
 }
 function rush(bus,t,lo,hi,d,v,q=1,a=.012){
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=env(bus,t,d,v,a);
  s.buffer=air;f.type='bandpass';f.frequency.setValueAtTime(lo,t);
  f.frequency.exponentialRampToValueAtTime(hi,t+d*.81);f.Q.value=q;
  s.connect(f);f.connect(g);s.start(t);s.stop(t+d+.012)
 }
 function key(bus,t,hz,v,d=.55,bright=false){
  synth(bus,t,hz,d,v);
  synth(bus,t,hz*2.001,d*.41,v*.25);
  synth(bus,t,hz*(bright?3.01:3.88),d*.23,v*.104,'sine',hz*(bright?3.01:3.9),.003)
 }
 function chime(t,notes,pace,v){
  notes.forEach((n,i)=>key(fx,t+i*pace,freq(n),v*(1-.055*i),.64,true))
 }
 function lead(bus,t,hz,v,d,style){
  if(style==='flute'){
   synth(bus,t,hz,d,v*.95,'sine',hz*1.005,.028);
   synth(bus,t,hz*2,d*.74,v*.114,'sine',hz*2,.034)
  }else if(style==='pluck'){
   synth(bus,t,hz,d*.7,v*.83,'triangle',hz*.997,.006);
   synth(bus,t,hz*2,d*.28,v*.17)
  }else key(bus,t,hz,v,style==='glass'?d*1.18:d,style==='glass')
 }
 // Reuse the same band-limited instrument waveforms across all voices.
 const waves=new Map();
 function pipe(bus,t,hz,v,d,style){
  const plucked=style==='pizz'||style==='uke';
  const soft=style==='veil',a=plucked?.007:soft?.11:style==='spark'?.012:.031;
  const o=ctx.createOscillator();
  if(o.setPeriodicWave&&ctx.createPeriodicWave){
   if(!waves.has(style)){
    const harmonics=colors[style];
    waves.set(style,ctx.createPeriodicWave(new Float32Array(harmonics.length+1),Float32Array.of(0,...harmonics)))
   }
   o.setPeriodicWave(waves.get(style))
  }else o.type=plucked?'triangle':'sine';
  const g=gain(bus,0),end=t+d;
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(v,t+a);
  g.gain.linearRampToValueAtTime(v*(soft?.83:plucked?.29:.59),t+d*(soft?.57:plucked?.22:.32));
  g.gain.exponentialRampToValueAtTime(.00009,end);
  g.gain.linearRampToValueAtTime(0,end+.01);
  o.frequency.setValueAtTime(hz*(plucked?1.011:soft?1: .988),t);
  o.frequency.exponentialRampToValueAtTime(hz,t+a*1.6);
  o.connect(g);o.start(t);o.stop(end+.014)
 }
 function toy(bus,t,f,v,d,style){
  if(colors[style]){
   pipe(bus,t,f,v,d,style);
   if(style==='concertina'||style==='veil')pipe(bus,t+.008,f*1.008,v*.24,d,style);
   return
  }
  if(style==='drop'){
   synth(bus,t,f*.86,.067,v*.42,'sine',f,.007);
   synth(bus,t+.012,f,d,v,'sine',f*1.006,.01);
   synth(bus,t+.014,f*2.001,d*.44,v*.21);return
  }
  const glass=style==='celesta',harp=style==='harp',wood=style==='block';
  const ratio=glass?2.74:harp?2.007:wood?3.83:style==='kalimba'?3.03:4.01;
  synth(bus,t,f,d,v,'sine',f,wood?.004:.009);
  synth(bus,t,Math.min(4800,f*ratio),d*(glass?.54:harp?.45:.19),v*(glass?.19:wood?.31:.23),'sine',Math.min(4800,f*ratio),.004);
  if(wood||style==='marimba')synth(bus,t,f*.5,d*.42,v*.37,'sine',f*.495,.006)
 }
 function drum(bus,t,hz,v,wide=false){
  synth(bus,t,hz*(wide?1.52:1.23),wide?.34:.19,v,'sine',hz,.005);
  rush(bus,t,wide?640:1800,wide?290:1020,.093,v*.76,1.3,.006)
 }
 // The left hand has a different pulse in each workshop. Harmony is held
 // for one whole bar, leaving rests for the marble's own sound effects.
 function workshopBeat(t,n,span){
  const room=Math.floor(level/10),j=level%10,r=rooms[room];
  const root=pitch(level),b=n%r.meter,bar=Math.floor(n/r.meter),k=bar%8,cycle=Math.floor(bar/8);
  const run=mode==='run',build=mode==='build',fest=mode==='won'||mode==='final';
  const volume=(run?.84:build?.82:fest?.89:1)*trim[room];
  const group=+r.harmony[k],deg=[group,group+2,group+4];
  // A quieter low register avoids competing with the Turkish narration.
  const playNote=(style,base,n,g,d,delay=0)=>toy(music,t+delay,note(base,n),g*volume,d,style);
  const bass=(fifth=false,g=.095)=>{
   const f=note(root-24,deg[fifth?2:0]);
   if(room===6)pipe(music,t,f,g*volume,.40,'brass');
   else {synth(music,t,f,.81,g*volume,'triangle',f,.014);synth(music,t,f*2,.43,g*.33*volume)}
  };
  const strum=(style,g=.039,d=.39)=>{
   playNote(style,root-12,deg[1],g,d);playNote(style,root-12,deg[2],g*.81,d,.017)
  };
  if(!b)bass(false,room===8?.079:.103);
  switch(room){
   case 1:
    if(b===2)strum('pizz',.064);
    if(b%2&&(!build||k%2))synth(music,t,b===1?804:662,.071,.043*volume,'triangle',309,.005);
    break;
   case 2:
    if(b===4)bass(true);
    if(!b||b===3||b===6)drum(music,t,b===3?225:148,.076*volume,!b);
    if(!build&&(b===2||b===5||b===7))rush(music,t,2450,1570,.11,.073);
    if(b===2||b===6)playNote('reed',root-12,deg[b===2?1:2],.045,.34);
    break;
   case 3:
    if(b===2||b===4)strum('harp',b===2?.066:.047,.65);
    if(b===5&&k%2===1)playNote('harp',root,group,.056,.78);
    break;
   case 4:
    if(b===3)bass(true,.077);
    if(b%3)playNote('harp',root-12,deg[b%3],b===2?.071:.055,.74);
    if(!build&&b===5&&k%2===0)rush(music,t,1840,3600,.22,.047,1,.04);
    break;
   case 5:
    if(b===5)bass(true);
    if(b===1||b===4||b===7)strum('uke',.055,.34);
    if(!build&&(b===3||b===6))drum(music,t,367,.045*volume);
    break;
   case 6:
    if(b===2)bass(true,.085);
    if(b%2)strum('brass',.034,.24);
    if(b===3&&!build)rush(music,t,2050,837,.12,.101,1,.006);
    break;
   case 7:
    if(b===3)bass(true,.085);
    if(b%3)playNote('pizz',root-12,deg[b%3],.073,.48);
    if(b===4&&!build)rush(music,t,610,1380,.24,.063,1,.055);
    break;
   case 8:
    if(!b)strum('veil',.029,4.6*span);
    if(b===3)playNote('celesta',root-12,deg[2],.078,1.23);
    if(b===5&&k%2===0)playNote('harp',root,deg[1],.052,.94);
    break;
   case 9:
    if(b===4)bass(true);
    if(b%2)playNote('spark',root-12,deg[(b+1)%3],.049,.32);
    if(!build&&(b===2||b===6))strum('brass',.037,.26);
    if(!build&&!(b%4))drum(music,t,118,.079*volume,true);
    break
  }
  let row=r.rows[k];
  if(k===0&&mode!=='map')row=r.calls[j];
  // In a longer puzzle the answer moves to the partner instrument,
  // then returns after a single, sparse music-box variation.
  const echo=cycle===1&&k%2===1;
  let degree=digit(row[b]);
  if(degree<0){
   if(!build&&b===r.meter-1&&(j+k)%3===1)playNote(r.partner,root-12,deg[2],.051,.42);
   return
  }
  if(build&&((b>0&&b%2&&((b+1+j+k)%4===0))||(cycle===2&&b%2)))return;
  if(cycle===2&&k!==7)degree=deg[(b+j)%3];
  let hold=1;
  while(row[b+hold]==='.')hold++;
  const style=echo?r.partner:r.voice;
  const breath=style==='whistle'||style==='reed'||style==='concertina'||style==='veil';
  const duration=breath?Math.min(1.25,span*(hold+.67)):(.55+hold*.17)*(style==='celesta'?1.45:style==='block'?.62:1);
  playNote(style,echo?root-12:root,degree,(breath?.067:.096)*(b?.92:1),duration);
  if(fest&&b===0&&k%2===1)playNote('celesta',root,group+7,.046,.72,span*.55)
 }
 function endTune(index,start){
  const r=rooms[Math.floor(index/10)],j=index%10,base=pitch(index),big=j===9,final=index===99;
  const cadence=r.finish,stepTime=r.gap*(1-pace[j]/126);
  // An opening pickup from this specific machine leads to the workshop seal.
  if(j!==0)toy(fx,start,note(base-12,digit(r.calls[j][0])),.082,.37,r.partner);
  const first=start+(j===0?0:stepTime*.72);
  for(let z=0;z<cadence.length;z++){
   const last=z===cadence.length-1;
   toy(fx,first+z*stepTime,note(base,digit(cadence[z])),last?.133:.101,last?.75:.31,r.voice)
  }
  const land=first+(cadence.length-1)*stepTime;
  toy(fx,land,note(base-12,0),.09,.81,'pizz');
  toy(fx,land+.016,note(base,2),.059,.58,r.partner);
  if(big){
   // The tenth seal in each room is answered by the companion
   // instrument, including a longer high-register finale on room X.
   const finalNotes=final?'479B947':'497';
   for(let i=0;i<finalNotes.length;i++){
    toy(fx,land+.15+i*.089,note(base,digit(finalNotes[i])),.076,.55,i===0?r.partner:'celesta')
   }
   if(final)strikingChord(land+.72,base)
  }
 }
 function strikingChord(t,base){
  for(let j=0;j<3;j++)toy(fx,t+j*.021,note(base,[0,4,7][j]),.071,.79,'harp')
 }
 function beat(t,n){
  const b=n%8,bar=Math.floor(n/8)%8,group=chords[bar];
  const root=60+keys[level],moving=mode==='run',quiet=mode==='build';
  const alt=bar>=4;
  if(!b||(!quiet&&b===4)){
   const bass=note(root-24,b===4&&bar!==7?group[2]:group[0]);
   synth(music,t,bass,.89,.112,'triangle',bass,.023);
   synth(music,t,bass*2,.52,.041)
  }
  if(b===2||b===6){
   for(let j=0;j<2;j++){
    const f=note(root-12,group[1+j]);
    synth(music,t+j*.018,f,quiet?.58:.38,.044,'triangle',f,.016)
   }
   if(!quiet)rush(music,t,2400,1050,.099,.055)
  }
  const motif=(quiet||moving)?tunes[level][2]:rests[mode]||rests.build;
  let degree=quiet&&b%2===1&&b!==3?-1:motif[n%16];
  if(alt&&degree>=0&&b>=4)degree=group[(b+1)%3];
  if(bar===7&&b>=4)degree=b===4?7:-1;
  if(degree>=0){
   const f=note(root,degree);
   if(quiet||moving)lead(music,t,f,quiet?.08:.094,moving?.38:.78,tunes[level][1]);
   else key(music,t,f,b===0?.116:.096,.74,mode==='final')
  }
  if(moving&&b%2)synth(music,t,270,.076,.039,'triangle',138);
  if(mode==='final'&&b===7&&bar!==7)key(music,t,note(root+12,group[1]),.046,.5,true)
 }
 function tick(scene,i,voicing){
  const t=ctx.currentTime;
  if(duck!==!!voicing){
   duck=!!voicing;
   music.gain.setTargetAtTime(duck?.145:.53,t,duck?.023:.17);
   fx.gain.setTargetAtTime(duck?.43:.78,t,duck?.016:.12)
  }
  const newMode=typeof tempos[scene]==='number'?scene:'build';
  const newLevel=newMode!=='cover'&&Number.isInteger(i)&&i>=0&&i<100?i:0;
  if(mode!==newMode||newLevel!==level){
   ringAt=0;lastRing=-1;
   const fresh=mode!==newMode||newMode==='build'||Math.floor(level/10)!==Math.floor(newLevel/10);
   mode=newMode;level=newLevel;
   if(fresh){
    step=0;
    const wait=mode==='final'&&level===99?1.6:mode==='won'&&level>9&&level%10===9?1.09:
     mode==='won'||mode==='final'?.76:.19;
    next=t+wait
   }
  }
  if(muted||ctx.state==='suspended'||ctx.state==='closed')return;
  if(next<t)next=t+.016; // resume without a burst after a hidden tab
  if(level>=10&&mode!=='cover'){
   const r=rooms[Math.floor(level/10)];
   const span=30/((mode==='run'?r.run:mode==='won'||mode==='final'?r.calm+16:r.calm)+pace[level%10]);
   while(next<t+.095){
    workshopBeat(next,step,span);
    next+=span*(1+(step%2?-r.swing:r.swing));step=(step+1)%(r.meter*8*3)
   }
   return
  }
  const span=30/(tempos[mode]+((mode==='build'||mode==='run')?tunes[level][0]:0));
  while(next<t+.095){
   beat(next,step);
   next+=span*(step%2?.933:1.067);step=(step+1)%64
  }
 }
 function mute(flag){
  flag=!!flag;if(muted===flag)return;
  muted=flag;const t=ctx.currentTime;
  ringAt=0;lastRing=-1;
  master.gain.setTargetAtTime(muted?0:.85,t,muted?.005:.035);
  next=t+.13
 }
 // A toy's own material provides audible feedback separately from
 // the optional bells. Multi-stage toys have a catch and release sound.
 function mechanism(type,kind,t,root,i){
  const f=note(root,0);
  switch(type){
   case 'earlyBelt':
    for(let j=0;j<4;j++){
     const u=t+j*.082,hz=note(root-12,j%2?4:0);
     toy(fx,u,hz,.111-j*.014,.18,'block');rush(fx,u,1230,460,.058,.088,1,.004)
    }
    break;
   case 'earlyDrum':
    drum(fx,t,[141,164,193][i%3],.135,true);
    toy(fx,t+.023,note(root,[0,2,4][i%3]),.102,.42,'marimba');break;
   case 'earlyLift':
    if(kind==='magnet'){
     synth(fx,t,f*.62,.61,.106,'triangle',f*1.53,.053);
     rush(fx,t,405,1190,.54,.078,1.8,.07)
    }else{
     toy(fx,t,note(root,4),.112,.49,'celesta');
     toy(fx,t+.105,note(root,7),.096,.56,'celesta')
    }break;
   case 'midJet':
    rush(fx,t,627,2600,.49,.194,1.4,.046);
    synth(fx,t,248,.26,.07,'sine',590,.021);
    for(let k=0;k<3;k++)toy(fx,t+.091+k*.062,note(root,[2,4,7][k]),.083-k*.01,.27,'drop');
    break;
   case 'midBubble':
    synth(fx,t,225,.154,.128,'sine',779,.011);
    synth(fx,t+.075,343,.217,.112,'sine',827,.012);
    toy(fx,t+.169,note(root,7),.068,.33,'kalimba');break;
   case 'midCannon':
    drum(fx,t,92,.136,true);rush(fx,t,1260,204,.34,.17,.84);
    synth(fx,t+.054,348,.37,.073,'triangle',707,.016);break;
   case 'lateBridge':
    if(kind==='domino'){
     toy(fx,t,f*.65,.125,.235,'block');
     for(let j=0;j<5;j++){
      const q=(j-2)*.135;
      synth(fx,t+.368+q+q*q*.28,389+34*j,.088,.048,'triangle',219,.005)
     }
    }else{
     toy(fx,t,note(root,2),.111,.33,'pizz');
     toy(fx,t+.061,note(root,4),.082,.38,'block')
    }break;
   case 'latePlanet':
    if(kind==='portal'){
     synth(fx,t,f*2,.44,.075,'sine',f*.77,.014);
     toy(fx,t+.19,note(root,2),.091,.94,'celesta');
     toy(fx,t+.43,note(root,4),.074,.8,'celesta');
     toy(fx,t+.75,note(root,7),.057,.69,'celesta')
    }else{
     synth(fx,t,f,.24,.077,'sine',f*2,.017);
     toy(fx,t+.052,note(root,7),.097,.53,'harp')
    }break;
   case 'lateRocket':
    if(kind==='fan'){
     rush(fx,t,220,1780,.62,.17,.74,.18);
     synth(fx,t,f*.38,.77,.089,'triangle',f*1.3,.125);
     synth(fx,t+.23,f*.64,.55,.045,'sine',f*1.85,.09)
    }else{
     rush(fx,t,2040,690,.24,.121,.78);
     toy(fx,t,note(root,4),.098,.26,'spark');
     toy(fx,t+.085,note(root,7),.086,.43,'spark')
    }break;
   default:return false
  }
  return true
 }
 // A steam whistle articulated as two warm breaths. The little pressure
 // sag at the end keeps it from sounding like an electronic alert.
 function whistle(t,root){
  const f=note(root,0);
  for(const [dt,d] of [[0,.244],[.315,.475]]){
   const a=t+dt;
   rush(fx,a,900,1770,d,.113,.8,.04);
   for(const [ratio,v] of [[1,.076],[1.5,.056],[2.008,.025]]){
    const o=ctx.createOscillator(),g=gain(fx,0),h=f*ratio;
    o.frequency.setValueAtTime(h*.89,a);
    o.frequency.exponentialRampToValueAtTime(h,a+.054);
    o.frequency.exponentialRampToValueAtTime(h*(dt?1.017:.988),a+d*.68);
    o.frequency.exponentialRampToValueAtTime(h*.923,a+d);
    g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.048);
    g.gain.linearRampToValueAtTime(v*.82,a+d*.62);
    g.gain.exponentialRampToValueAtTime(.00008,a+d);
    o.connect(g);o.start(a);o.stop(a+d+.008)
   }
  }
 }
 function discover(device,t,root){
  const show={
   earlyBelt:'hit',earlyDrum:'spring',earlyLift:'magnet',midJet:'spring',
   midBubble:'portal',midCannon:'hit',lateBridge:'domino',latePlanet:'portal',lateRocket:'fan'
  };
  const first=show[device];
  if(first){
   mechanism(device,first,t,root,1);
   if(device==='earlyLift')mechanism(device,'hit',t+.52,root,1);
   if(device==='lateBridge')mechanism(device,'spring',t+.72,root,1);
   return
  }
  if(['fan','portal','spring','magnet','domino'].includes(device))play(device);
  else {toy(fx,t,note(root,0),.111,.39,'block');toy(fx,t+.149,note(root,4),.108,.39,'marimba')}
 }
 // Five ascending scale steps per room. All melodies land on a chord tone.
 const bells=[null,[0,2,4,5,7],[0,1,2,4,7],[2,4,5,7,9],[0,2,3,4,7],
  [0,1,4,5,7],[0,2,4,7,9],[1,2,4,5,7],[0,1,2,5,7],[0,2,5,7,9]];
 function pickup(room,j,t){
  const f=note(pitch(level)+12,bells[room][j]),voice=rooms[room].voice;
  const pluck=voice==='block'||voice==='marimba';
  // A clear struck bell plus its workshop's softer answering instrument.
  synth(fx,t,f,.43,.097+j*.004,'sine',f,.009);
  synth(fx,t,f*2.002,.154,.021);
  toy(fx,t+.014,f*.5,pluck?.057:.049,.32,voice);
  if(j===4)toy(fx,t+.069,note(pitch(level),4),.062,.42,'harp')
 }
 function answer(t,j){
  const room=Math.floor(level/10);
  if(room<1||room>8||duck||t-last.reply<.29)return;
  last.reply=t;
  // Two performers with the same pitch as their respective keys. The right
  // performer replies lower, the left sings up. Keep the actual key distinct.
  const f=note(pitch(level),j),up=!j;
  const chirp=(at,hz,ratio,v,d)=>synth(fx,t+at,hz*ratio,d,v,'sine',hz,.021);
  if(room===2){
   chirp(.062,f*2,.82,.063,.112);
   chirp(.151,f*(up?3:1.5),up?.86:1.16,.047,.14)
  }else if(room===4&&up){
   pipe(fx,t+.071,f*.5,.062,.196,'reed');
   chirp(.085,f,.74,.066,.14);chirp(.17,f*.75,1.26,.045,.122)
  }else if(room===5||room===4){
   toy(fx,t+.073,f,.059,.23,'drop');chirp(.132,2*f,.73,.046,.144)
  }else if(room===6||room===7){
   pipe(fx,t+.066,f*.75,.063,.201,room===6?'brass':'concertina');
   chirp(.126,f*1.5,.88,.041,.185)
  }else if(room===8){
   chirp(.052,2*f,.51,.05,.17);toy(fx,t+.141,f*1.5,.05,.33,'celesta')
  }else{
   chirp(.061,f*1.5,up?.76:1.23,.051,.179);
   pipe(fx,t+.112,f,.054,.196,room===1?'pizz':'whistle')
  }
 }
 function play(kind,index,deviceType){
  if(muted||ctx.state==='closed')return;
  const t=ctx.currentTime+.004;
  if(kind==='slow'||kind==='normal'){
   if(t-last.speed<.135)return;
   last.speed=t;
   const root=pitch(level),slow=kind==='slow';
   toy(fx,t,note(root,slow?4:0),.092,.19,'marimba');
   toy(fx,t+(slow?.124:.076),note(root,slow?2:4),.086,slow?.356:.255,'harp');
   return
  }
  if(kind==='key'||kind==='chorus'){
   const j=Math.max(0,Math.min(6,index|0));
   if(t-last.key<.028)return;
   last.key=t;
   key(fx,t,note(pitch(level),j),.119,.62,true);
   if(kind==='chorus')answer(t,j);
   return
  }
  if(kind==='chime'){
   const j=Math.max(0,Math.min(4,index|0));
   // Five different stars can light on the same frame. Reserve five
   // beats, but don't build a long tail if a child drums on one bell.
   if((lastRing===j&&t-last.chime<.072)||ringAt>t+.31)return;
   lastRing=j;last.chime=t;
   const when=Math.max(t,ringAt),f=freq(12+pitch(level)+[0,2,4,7,12][j]);
   if(level>=10)pickup(Math.floor(level/10),j,when);
   else {
    key(fx,when,f,.115+j*.005,.46,true);
    if(j===4)key(fx,when+.066,f*.75,.066,.48,true)
   }
   ringAt=when+.076;return
  }
  if(kind==='goal'&&t-last.victory<.85)return;
  const wait=kind==='whistle'?.75:kind==='discovery'?.69:kind==='domino'?.038:kind==='hit'?.083:.064;
  const id=deviceType&&/^(early|mid|late)/.test(deviceType)?deviceType+kind:kind;
  if(last[id]!==undefined&&t-last[id]<wait)return;
  last[id]=t;const i=count[id]=(count[id]||0)+1;
  const osc=(...args)=>synth(fx,...args);
  const root=pitch(level);
  if(kind==='whistle'){whistle(t,root);return}
  if(kind==='discovery'){discover(deviceType,t,root);return}
  if(deviceType&&mechanism(deviceType,kind,t,root,i))return;
  switch(kind){
   case 'undo':
    toy(fx,t,note(root,4),.126,.20,'pizz');
    toy(fx,t+.079,note(root,0),.117,.33,'block');break;
   case 'tap':osc(t,520,.107,.135,'sine',315);break;
   case 'pick':osc(t,338,.18,.125,'sine',673);break;
   case 'snap':
    osc(t,258,.137,.143,'triangle',114);rush(fx,t,1270,667,.115,.24);
    key(fx,t+.034,note(root,4),.145,.29);break;
   case 'run':chime(t,[root,root+7,root+12],.063,.122);break;
   case 'hit':{
    const f=235+31*(i%3);osc(t,f,.116,.143,'sine',f*.45);rush(fx,t,1710,650,.083,.135);break
   }
   case 'spring':{
    const o=ctx.createOscillator(),g=env(fx,t,.56,.143,.009);o.type='triangle';
    [163,670,351,619,472,609].forEach((f,j)=>{if(!j)o.frequency.setValueAtTime(f,t);else o.frequency.exponentialRampToValueAtTime(f,t+j*.063)});
    o.connect(g);o.start(t);o.stop(t+.59);break
   }
   case 'fan':rush(fx,t,420,1740,.64,.255,1.8,.13);osc(t,156,.43,.052,'sine',339,.091);break;
   case 'domino':{
    const f=note(root,(i-1)%7);osc(t,f,.135,.133,'triangle',f*.86,.003);
    rush(fx,t,2200,1170,.059,.25,1,.003);break
   }
   case 'portal':osc(t,760,.28,.097,'sine',181);osc(t+.085,216,.48,.11,'sine',1190);rush(fx,t,1840,387,.385,.13);break;
   case 'magnet':osc(t,168,.47,.108,'triangle',537,.04);osc(t+.021,189,.42,.056,'sine',527,.05);key(fx,t+.231,note(root,7),.11,.29,true);break;
   case 'victory':{
    const j=Number.isInteger(index)&&index>=0&&index<100?index:level;
    if(j>=10){
     endTune(j,Math.max(t+.025,Math.min(t+.31,ringAt+.035),t-last.goal<.4?last.goal+.4:0));break
    }
    const [,style,,cadence,spacing]=tunes[j],base=60+keys[j];
    const start=Math.max(t+.025,Math.min(t+.31,ringAt+.035),t-last.goal<.4?last.goal+.4:0);
    const finish=start+(cadence.length-1)*spacing;
    cadence.forEach((m,k)=>{
     const end=k===cadence.length-1;
     lead(fx,start+spacing*k,freq(base+m),end?.158:.122,end?.86:.38,style)
    });
    synth(fx,finish,freq(base-12),.62,.106,'triangle');
    key(fx,finish+.014,freq(base+4),.072,.61,true);
    if(j===9)chime(finish+.13,[base+19,base+24],.087,.074);
    break
   }
   case 'goal':chime(t,[root,root+4,root+7,root+12,root+16],.108,.179);rush(fx,t,660,3300,.57,.099,1.7,.1);break;
   case 'miss':osc(t,399,.18,.103,'sine',315);osc(t+.15,321,.32,.094,'sine',272);break;
   case 'star':chime(t,[root+12,root+19,root+24],.072,.119);break
  }
 }
 return {tick,play,mute}
}
})();




