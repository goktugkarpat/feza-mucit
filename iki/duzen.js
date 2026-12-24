// 2. kapı: 10 atölye × 5 makine. YENI2[n] (n=1..50) = ESKI => level ; yoksa eski atölyenin seçilmiş makinesi durur.
// level.eski: ödül oyuncağı ile ezginin eski sırası (0 tabanlı). Her atölyede beş AYRI oyuncak olsun; 5. makine hep atölyenin gösteri oyuncağını verir.
(()=>{
 const ESKI=window.LEVELS,Y=window.YENI2||{},SEC=[0,1,3,4,9];
 ESKI.forEach((l,i)=>l.eski=i);
 window.ESKI_LEVELS=ESKI;
 // Oyuncak tanıtımı için ilk makineler (bölüm yazarları eskileri değiştirse de bozulmaz).
 window.TANITIM2=ESKI.filter((_,i)=>i&&i%10===0).map(l=>({...l,start:{...l.start},goal:{...l.goal},slots:[{...l.slots[0]}]}));
 window.LEVELS=Array.from({length:50},(_,i)=>{
  const p=Math.floor(i/5),f=Y[i+1];let l;
  try{l=f&&f(ESKI)}catch(e){console.error('Bölüm '+(i+1),e)}
  l={...(l||ESKI[p*10+SEC[i%5]])};
  l.fixed.forEach((q,k)=>q.id='f'+k);l.slots.forEach((q,k)=>q.id='s'+k);(l.extras||=[]).forEach((q,k)=>q.id='e'+k);
  return l
 });
 for(let p=0;p<10;p++){
  const oda=LEVELS.slice(p*5,p*5+5),dolu=new Set([p*10+9]);
  oda[4].eski=p*10+9;
  oda.slice(0,4).forEach((l,j)=>{
   const uygun=k=>Number.isInteger(k)&&Math.floor(k/10)===p&&!dolu.has(k);
   if(!uygun(l.eski))l.eski=[p*10+SEC[j],...Array.from({length:9},(_,k)=>p*10+k)].find(uygun);
   dolu.add(l.eski)
  })
 }
})();
