/* Mucit Feza • Aynı oyun alanı, yeni ahşap atölye ve derin turkuaz pano. */
(function (global) {
  'use strict';
  var A = global.ATOLYE, MF = global.MF;
  if (!A || !MF || !global.Image || A.yeniPano) return;
  var eskiCiz = A.ciz, eskiOn = A.cizOn, eskiSifirla = A.sifirla;
  var resim = new Image(), hazir = false, anahtar = '', pano, etkin = false;
  resim.onload = function () { hazir = true; };
  resim.src = 'resim/board.webp';
  // Odanın ışığı yalnızca dekora düşer. Parçaların ve Feza'nın rengi sabit.
  var renkler = {
    bal:   ['rgba(255,203,95,.06)',  'rgba(4,28,47,.12)'],
    gece:  ['rgba(26,26,91,.51)',   'rgba(31,10,66,.35)'],
    sera:  ['rgba(154,224,84,.14)', 'rgba(6,48,24,.24)'],
    cati:  ['rgba(255,148,61,.19)', 'rgba(50,26,84,.27)'],
    kis:   ['rgba(133,204,255,.20)','rgba(4,43,105,.40)'],
    altin: ['rgba(255,195,41,.19)', 'rgba(77,38,3,.22)']
  };

  function boya(w, h, K, oda, zaman) {
    if (!pano) pano = document.createElement('canvas');
    pano.width = w; pano.height = h;
    var c = pano.getContext('2d');
    if (!c) throw new Error('Pano çizim yüzeyi açılamadı');
    var s = K.s, x = Math.round(K.ox), y = Math.round(K.oy);
    var bw = Math.round(MF.W0 * s), bh = Math.round(MF.H0 * s);
    var u = bw / 574, dis = Math.round(43 * u), ust = Math.round(53 * u);
    var alt = Math.round(87 * u), l = x - dis, r = x + bw + dis;
    var a = y - ust, b = y + bh + alt;
    // Çok geniş / dikey ekranlarda tablonun dışı özgün odadan devam eder.
    if (l > 0 || a > 0 || r < w || b < h) {
      eskiCiz.call(A, c, w, h, K, zaman);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = 'rgba(28,12,4,.22)';
      c.fillRect(0, 0, w, h);
    }
    // Dokuz dilim: orta dokunun boyu değişebilir, pirinç perçinler ve ahşap
    // köşeler orantılarını korur. Çerçevenin iç kenarı kameraya bağlıdır.
    var vx = [0,43,617,660], vy = [0,53,353,440];
    var xx = [l,x,x+bw,r], yy = [a,y,y+bh,b];
    var kx = resim.naturalWidth/660, ky = resim.naturalHeight/440;
    for (var i=0;i<3;i++) for (var j=0;j<3;j++) {
      c.drawImage(resim, vx[i]*kx, vy[j]*ky, (vx[i+1]-vx[i])*kx,
        (vy[j+1]-vy[j])*ky, xx[i], yy[j], xx[i+1]-xx[i], yy[j+1]-yy[j]);
    }
    var ton = renkler[oda] || renkler.bal;
    var g = c.createLinearGradient(x,y,x+bw*.4,y+bh);
    g.addColorStop(0,ton[0]); g.addColorStop(1,ton[1]);
    c.fillStyle = g; c.fillRect(l,a,r-l,b-a);
    // Birleşim çizgisindeki ahşap çıta.
    var d = Math.max(2,Math.round(3*u));
    function cita(px,py,pw,ph) {
      c.fillStyle='#502712'; c.fillRect(px,py,pw,ph);
      c.fillStyle='#c68138'; c.fillRect(px,py,pw>ph?pw:d*.4,pw>ph?d*.4:ph);
    }
    if (l>0) cita(l-d,a,d,b-a);
    if (r<w) cita(r,a,d,b-a);
    if (a>0) cita(l-d,a-d,r-l+2*d,d);
    if (b<h) cita(l-d,b,r-l+2*d,d);
  }

  A.ciz = function (c,w,h,K,t) {
    etkin = false;
    if (hazir && K && K.s>0 && w>0 && h>0) {
      try {
        if (window.OYUN && typeof OYUN.durum==='function' && OYUN.durum()==='baslik') {
          var olcek = Math.min(w*574/660/MF.W0,h*300/440/MF.H0);
          K=Object.assign({},K,{s:olcek,ox:(w-MF.W0*olcek)/2,oy:(h-MF.H0*olcek)/2});
        }
        var oda = A.oda(), key = [w,h,K.s,K.ox,K.oy,oda].join(':');
        if (key !== anahtar) { boya(w,h,K,oda,t); anahtar=key; }
        c.drawImage(pano,0,0);
        etkin = true;
        return;
      } catch (e) { hazir = false; pano = null; MF.hata('yeni pano',e); }
    }
    eskiCiz.apply(A,arguments);
  };
  A.cizOn = function (c,w,h,K,t) {
    if (!etkin) return eskiOn.apply(A,arguments);
    // Ampullerin yakınında birkaç küçük ahşap tozu. Oyun alanı boş kalır.
    if (!K || K.oy<22 || !t) return;
    c.save();
    c.fillStyle = '#fff7bc';
    for (var i=0;i<14;i++) {
      var px = K.ox+K.s*(50+(i*653)%1500+6*Math.sin(t*.35+i));
      var py = K.oy-(14+((t*6+i*83)%105))*K.s;
      c.globalAlpha = .22+.15*Math.cos(t*.75+i*7);
      c.beginPath(); c.arc(px,py,(1.8+i%3)*K.s,0,Math.PI*2); c.fill();
    }
    c.restore();
  };
  A.sifirla = function () {
    anahtar=''; pano=null; etkin=false;
    return eskiSifirla.apply(A,arguments);
  };
  A.yeniPano = true;
})(window);
