// Mucit Feza • atölye kaplamaları.
// Her kaplama, asıl arayüzdeki dokunma ve ilerleme akışını kullanır.
(function (global) {
  'use strict';

  function renk(c, y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y+h);
    colors.forEach((v,i) => g.addColorStop(i/(colors.length-1), v));
    return g;
  }
  function pirinc(c, y, h) {
    return renk(c,y,h,'#fff4be','#ed9924','#ffde71','#bc5a13','#ffe68b');
  }
  // Açılış artık iki kapılı sahnedir (kapilar.js). Eski çağrı için: ilk kapının yeri döner.
  function kapak(c,w,h,z) {
    const k=global.KAPILAR;
    if(!k) return null;
    k.ciz(c,w,h,z);
    const L=k.yer(w,h);
    return {x:L.bir.x,y:L.yer-220*L.k,r:170*L.k};
  }
  function kart(c,p,w,h,k,no,yd,vida,ton,son) {
    ton = ton || ['#2cbbb1','#0c666c','#073442'];
    const BT=global.BT;
    if(BT&&BT.al('kp_plaka')&&BT.al('kp_ahsap')){   // boyalı kart: odanın renginde cilalı tahta + pirinç çerçeve
      c.save(); c.translate(p,p);
      c.save(); yd(c,0,0,w,h,k*.09); c.clip();
      BT.doku(c,'kp_ahsap',0,0,w,h,k/900,ton[1]);
      c.globalCompositeOperation='soft-light'; c.fillStyle=ton[0]; c.globalAlpha=.75; c.fillRect(0,0,w,h);
      c.globalCompositeOperation='source-over'; c.globalAlpha=1;
      const g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'rgba(255,246,214,.30)'); g.addColorStop(.3,'rgba(255,246,214,0)'); g.addColorStop(1,'rgba(24,6,0,.34)');
      c.fillStyle=g; c.fillRect(0,0,w,h); c.restore();
      const t=k*(son?.03:.012); BT.dokuz(c,'kp_plaka',-t,-t,w+2*t,h+2*t,110,k*(son?.24:.17));
      c.restore(); return;
    }
    c.save(); c.translate(p,p);
    yd(c,0,0,w,h,k*.09); c.fillStyle=renk(c,0,h,...ton); c.fill();
    c.save(); c.clip(); c.globalAlpha=.3; c.fillStyle='#fffbe0';
    c.beginPath(); c.ellipse(w*.4,-h*.06,w*.7,h*.17,0,0,Math.PI*2); c.fill(); c.restore();
    c.lineWidth=(son?.05:.024)*k; c.strokeStyle=pirinc(c,0,h);
    const d=(son?.026:.03)*k;
    yd(c,d,d,w-2*d,h-2*d,k*.075); c.stroke();
    c.lineWidth=.012*k; c.strokeStyle='#4a2408';
    yd(c,0,0,w,h,k*.09); c.stroke();
    if(son) for(const x of [.05*k,w-.05*k]) for(const y of [.05*k,h-.05*k]) vida(c,x,y,k*.024,x*.03+y);
    c.restore();
  }
  function kece(c,y,h) {
    return renk(c,y,h,'#097777','#0b6365','#0a414a');
  }
  global.YENIMENU={kapak,kart,kece};
})(window);
