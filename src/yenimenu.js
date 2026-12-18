// Mucit Feza • resimli kapak ve atölye kaplamaları.
// Her kaplama, asıl arayüzdeki dokunma ve ilerleme akışını kullanır.
(function (global) {
  'use strict';
  const art = new Image();
  art.src = 'resim/cover.webp';
  const tau = 2 * Math.PI;

  function renk(c, y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y+h);
    colors.forEach((v,i) => g.addColorStop(i/(colors.length-1), v));
    return g;
  }
  function daire(c,x,y,r,f) {
    c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=f; c.fill();
  }
  function pirinc(c, y, h) {
    return renk(c,y,h,'#fff4be','#ed9924','#ffde71','#bc5a13','#ffe68b');
  }
  function oyna(c,x,y,r,z) {
    c.save();
    c.translate(x,y);
    const s = r*(1+.028*Math.sin(3*z))/100;
    c.scale(s,s);
    c.shadowColor='#431b04a0'; c.shadowBlur=13*s; c.shadowOffsetY=10*s;
    daire(c,0,6,103,'#58240d'); c.shadowColor='transparent';
    daire(c,0,0,102,renk(c,-100,200,'#fffcd2','#f4a725','#ffe682'));
    daire(c,0,0,92,'#883613');
    daire(c,0,0,87,renk(c,-87,174,'#d1ffa2','#22a363','#063c31'));
    daire(c,0,0,81,renk(c,-81,162,'#80df69','#12975f','#035248'));
    c.beginPath(); c.ellipse(-5,-46,52,19,-.16,0,tau);
    c.fillStyle='rgba(255,255,223,.16)'; c.fill();
    c.lineJoin='round'; c.lineWidth=13;
    c.beginPath(); c.moveTo(-22,-39); c.lineTo(44,0); c.lineTo(-22,39); c.closePath();
    c.shadowColor='#07351eb0'; c.shadowOffsetY=4*s;
    c.fillStyle=c.strokeStyle='#fff8d9'; c.stroke(); c.shadowColor='transparent'; c.fill();
    c.restore();
  }
  function isilti(c,x,y,r) {
    if (r < .25) return;
    c.save(); c.translate(x,y); c.beginPath();
    for(let i=0;i<8;i++){
      let a=i*tau/8, k=(i%2 ? .24 : 1)*r;
      c.lineTo(Math.sin(a)*k, Math.cos(a)*k*1.34);
    }
    c.closePath(); c.fillStyle='#fffbe6'; c.fill(); c.restore();
  }
  function cark(c,x,y,r,n,angle) {
    c.save(); c.translate(x,y); c.rotate(angle);
    c.lineJoin='round'; c.lineWidth=r*.024; c.strokeStyle='#9cf0dc48';
    c.beginPath();
    for(let i=0;i<n*4;i++){
      const a=i*tau/(4*n),k=r*(i%4<2?1:.86);
      c.lineTo(k*Math.cos(a),k*Math.sin(a));
    }
    c.closePath();
    for(const t of [.2,.72]){c.moveTo(t*r,0);c.arc(0,0,r*t,0,tau);}
    for(let i=0;i<6;i++) {
      const a=i*tau/6;
      c.moveTo(r*.46*Math.cos(a)+r*.135,r*.46*Math.sin(a));
      c.arc(r*.46*Math.cos(a),r*.46*Math.sin(a),r*.135,0,tau);
    }
    c.stroke(); c.restore();
  }
  function kapak(c,w,h,z,alt) {
    if (!art.complete || !art.naturalWidth) return null;
    c.save();
    // Odağı ve yazıyı koru. Çok uzun veya geniş ekranlarda mineli çerçeve.
    const aw=Math.min(1.77*h,Math.max(w,Math.min(w*1.105,1.5*h)));
    const ah=aw*art.naturalHeight/art.naturalWidth;
    const dx=(w-aw)/2, dy=Math.max(0,(h-ah)*.36);
    const r=Math.min(.094*h,.142*w);
    const x=w/2, y=Math.min(h-alt-r*1.17,h*.81);
    if (aw<w || ah<h) {
      c.fillStyle=renk(c,0,h,'#071b26','#17808a','#04374a','#041821');
      c.fillRect(0,0,w,h);
      const d=Math.min(w,h);
      cark(c,d*.08,d*.04,d*.20,18,-.35);
      cark(c,d*.334,d*.2,d*.12,11,.46);
      cark(c,w-d*.11,-.04*d,.235*d,20,.1);
      cark(c,.02*d,h-.13*d,d*.245,21,0);
      cark(c,w-d*.16,h-.084*d,d*.174,15,.2);
      cark(c,w,h-d*.296,d*.109,10,.3);
      const b=Math.min(w,h)*.014;
      c.fillStyle=pirinc(c,dy-b,ah+2*b);
      c.fillRect(dx-b,dy-b,aw+2*b,ah+2*b);
      c.fillStyle='#562411'; c.fillRect(dx-.28*b,dy-.28*b,aw+.56*b,ah+.56*b);
    }
    c.drawImage(art,dx,dy,aw,ah);
    [[.241,.168],[.507,.098],[.735,.29],[.833,.53],[.434,.64]].forEach(([u,v],i)=>{
      isilti(c,dx+aw*u,dy+ah*v,aw*.013*Math.max(0,Math.cos(2*z+i*2.42))**8);
    });
    oyna(c,x,y,r,z);
    c.restore();
    return {x,y,r};
  }
  function kart(c,p,w,h,k,no,yd,vida) {
    c.save(); c.translate(p,p);
    const ton = [
      ['#2cbbb1','#0c666c','#073442'],['#dd7832','#b33d17','#611e12'],
      ['#43a7cc','#195588','#092d4b'],['#d05b55','#a22130','#610d1c'],
      ['#499a82','#165655','#0b3234'],['#8472c0','#503a81','#2a1a46'],
      ['#8aba38','#248552','#07533f'],['#ff8047','#b9401e','#7a1b16'],
      ['#6bbacf','#39729d','#193962'],['#d89428','#ac540f','#6d280b']
    ][Math.floor((no-1)/10)%10];
    c.fillStyle=renk(c,0,h,...ton);
    c.globalAlpha=.9; yd(c,0,0,w,h,k*.1); c.fill(); c.globalAlpha=1;
    c.lineWidth=.02*k; c.strokeStyle=pirinc(c,0,h);
    yd(c,.032*k,.032*k,w-.064*k,h-.064*k,k*.08); c.stroke();
    c.lineWidth=.01*k; c.strokeStyle='#4219029a';
    yd(c,.051*k,.051*k,w-.102*k,h-.102*k,k*.065); c.stroke();
    if(no%10!==0) {
      for(const x of [.103*k,w-.103*k]) vida(c,x,.105*k,k*.032,x*.023);
      vida(c,k*.11,h-k*.115,k*.038,.8);
    }
    c.restore();
  }
  function kece(c,y,h) {
    return renk(c,y,h,'#097777','#0b6365','#0a414a');
  }
  global.YENIMENU={kapak,kart,kece};
})(window);
