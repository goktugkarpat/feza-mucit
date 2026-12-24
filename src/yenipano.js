/* Mucit Feza — 1. kapının on boyalı odası (resim/b/o1_<oda>.webp, 1536×1024) ve her odanın küçük boyalı canlıları (resim/b/c1_*.webp).
   Resimde panonun içi (216,200)–(1320,890): oyunun sahne dikdörtgenine (1600×1000 birim) tam oturur. Aşağıdaki bütün sayılar bu resmin birimidir.
   Ekranın resimden taşan yerleri: yanlar aynadan, üst ve alt boyalı tahtadan devam eder. Canlılar yalnız üst pencerede ve alt tezgâhta gezer; pano boş kalır.
   Odaları boyayan araç: atölyedeki odagen/boyaoda.py + paketle.py. */
(function (global) {
  'use strict';
  var A = global.ATOLYE, MF = global.MF;
  if (!A || !MF || !global.Image || A.yeniPano) return;
  var eskiCiz = A.ciz, eskiOn = A.cizOn, eskiSifirla = A.sifirla, TAU = Math.PI * 2;
  var RW = 1536, RH = 1024, PX = 216, PY = 200, PW = 1104, PH = 690;
  var YOL = 'resim/b/', resimler = {}, anahtar = '', pano, panoOda = '', yer = null, etkin = false;

  // ---------- resimler: yalnız bulunulan oda ile sıradaki bellekte durur ----------
  function getir(ad) {
    var r = new Image();
    r.onload = function () { r.hazir = r.naturalWidth > 0; };
    r.src = YOL + ad + '.webp';
    return r;
  }
  function yukle(oda) { return resimler[oda] || (resimler[oda] = getir('o1_' + oda)); }
  function komsu(oda) {
    var L = A.odalar || ['bal'], i = L.indexOf(oda), tut = {};
    tut[oda] = 1; if (L[i + 1]) { tut[L[i + 1]] = 1; yukle(L[i + 1]); }
    for (var k in resimler) if (!tut[k]) delete resimler[k];
  }
  yukle('bal');
  var canlilar = {};
  function R(ad) { var r = canlilar[ad] || (canlilar[ad] = getir('c1_' + ad)); return r.hazir ? r : null; }
  var tahta = getir('o1_tahta');

  // odanın duvar rengi: dikey ekranda resmin üstünde ve altında kalan boyalı tahtanın boyası
  var DUVAR = { bal: '#b0713a', sera: '#8fae7c', deniz: '#6f9db4', kis: '#9a6e4d', gece: '#57468e', orman: '#7d6a3c', cati: '#b5684a', gar: '#5b8a76', gokyuzu: '#8db6d2', altin: '#a14642' };

  function kaplama(c, x, y, w, h, oda, u) {   // boyalı tahta duvar
    if (w <= 0 || h <= 0) return;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = DUVAR[oda] || DUVAR.bal; c.fillRect(x, y, w, h);
    if (tahta.hazir) {
      c.globalCompositeOperation = 'multiply';
      var tw = Math.max(200, 900 * u), th = tw * tahta.naturalHeight / tahta.naturalWidth;
      for (var i = 0, a = x; a < x + w; a += tw, i++) for (var j = 0, b = y; b < y + h; b += th, j++) {
        c.save(); c.translate(a + (i % 2 ? tw : 0), b + (j % 2 ? th : 0)); c.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1); c.drawImage(tahta, 0, 0, tw + 1, th + 1); c.restore();
      }
    }
    c.restore();
  }
  function kiris(c, w, y, h, asagi) {   // resimle tahtanın birleştiği pirinç kenarlı kiriş
    var g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#3b1f10'); g.addColorStop(.1, '#e0a562'); g.addColorStop(.22, '#a9672f'); g.addColorStop(.7, '#7d4520'); g.addColorStop(.8, '#4a2610');
    g.addColorStop(.82, '#ffe9a6'); g.addColorStop(.88, '#d9a33c'); g.addColorStop(.97, '#7a4d14'); g.addColorStop(1, '#3b1f10');
    c.fillStyle = g; c.fillRect(0, y, w, h);
    var s = c.createLinearGradient(0, y + h, 0, y + h * 2); s.addColorStop(0, 'rgba(25,10,2,.5)'); s.addColorStop(1, 'rgba(25,10,2,0)');
    c.fillStyle = s; c.fillRect(0, y + h, w, h);
  }

  function boya(w, h, K, resim, oda) {
    if (!pano) pano = document.createElement('canvas');
    pano.width = w; pano.height = h;
    var c = pano.getContext('2d');
    if (!c) throw new Error('Pano çizim yüzeyi açılamadı');
    c.imageSmoothingQuality = 'high';
    var u = MF.W0 * K.s / PW, l = K.ox - PX * u, a = K.oy - PY * u, gw = RW * u, gh = RH * u, r = l + gw, b = a + gh;
    // yanlar: çerçevenin dışındaki duvar aynadan devam eder (dikiş görünmez)
    var SER = 164, k, x, n;
    for (k = 0, x = l; x > 0 && k < 40; k++, x -= SER * u) ayna(c, resim, 0, SER, x - SER * u, a, u, gh, k % 2 === 0);
    for (k = 0, x = r; x < w && k < 40; k++, x += SER * u) ayna(c, resim, RW - SER, SER, x, a, u, gh, k % 2 === 0);
    c.drawImage(resim, l, a, gw, gh);
    // üst ve alt (dikey ekran): boyalı tahta + kiriş
    n = Math.max(6, 26 * u);
    if (a > 0) { kaplama(c, 0, 0, w, a + 1, oda, u); kiris(c, w, a - n * .5, n); }
    if (b < h) { kaplama(c, 0, b - 1, w, h - b + 1, oda, u); kiris(c, w, b - n * .5, n); }
    yer = { l: l, a: a, u: u, w: w };
  }
  function ayna(c, resim, sx, sw, x, y, u, gh, ters) {
    c.save(); c.translate(ters ? x + sw * u : x, y); c.scale(ters ? -1 : 1, 1);
    c.drawImage(resim, sx * resim.naturalWidth / RW, 0, sw * resim.naturalWidth / RW, resim.naturalHeight, -.5, 0, sw * u + 1, gh); c.restore();
  }

  // ---------- canlılar ----------
  function koy(c, ad, x, y, boy, aci, ex, ey) {   // boy: resmin genişliği (birim); ex<0 → sola bakar
    var r = R(ad); if (!r) return 0;
    var yk = boy * r.naturalHeight / r.naturalWidth;
    c.save(); c.translate(x, y); if (aci) c.rotate(aci); if (ex != null) c.scale(ex, ey == null ? 1 : ey);
    c.drawImage(r, -boy / 2, -yk / 2, boy, yk); c.restore(); return yk;
  }
  function yerde(c, ad, x, y, boy, aci, ex, ey) {   // y: ayak bastığı çizgi; altında yumuşak gölge
    var r = R(ad); if (!r) return 0;
    var yk = boy * r.naturalHeight / r.naturalWidth;
    golge(c, x, y, boy * .46);
    c.save(); c.translate(x, y); if (aci) c.rotate(aci); c.scale(ex == null ? 1 : ex, ey == null ? 1 : ey);
    c.drawImage(r, -boy / 2, -yk, boy, yk); c.restore(); return yk;
  }
  var isikR = {};
  function isikResmi(rgb) {
    var t = isikR[rgb]; if (t) return t;
    t = isikR[rgb] = document.createElement('canvas'); t.width = t.height = 64; var c = t.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(' + rgb + ',1)'); g.addColorStop(.25, 'rgba(' + rgb + ',.55)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return t;
  }
  function isik(c, rgb, x, y, rx, al, ry) { if (al <= .01) return; ry = ry || rx; c.globalAlpha = Math.min(1, al); c.drawImage(isikResmi(rgb), x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1; }
  function golge(c, x, y, r) { isik(c, '30,12,4', x, y, r * 1.25, .5, r * .2); }
  function dolas(t, sure, faz, x0, x1) { var k = ((t / sure + faz) % 1 + 1) % 1; return x0 + (x1 - x0) * k; }
  function gidip(t, sure, faz) { return Math.sin(t / sure * TAU + (faz || 0)); }
  function kelebek(c, ad, x, y, boy, t) {   // üstten bakış: iki kanat ortadan katlanır
    var r = R(ad); if (!r) return;
    var W = r.naturalWidth, H = r.naturalHeight, yk = boy * H / W, k = .35 + .65 * Math.abs(Math.sin(t * 2.6));
    c.save(); c.translate(x, y); c.rotate(.3 + .12 * Math.sin(t * .9));
    c.save(); c.scale(k, 1); c.drawImage(r, 0, 0, W / 2, H, -boy / 2, -yk / 2, boy / 2 + .4, yk); c.drawImage(r, W / 2, 0, W / 2, H, -.4, -yk / 2, boy / 2 + .4, yk); c.restore(); c.restore();
  }
  function ari(c, x, y, boy, t, yon) { koy(c, 'ari', x, y + 2.5 * Math.sin(t * 3.1), boy, yon * .07 * Math.sin(t * 2.3), yon); }
  function parla(c, x, y, r, al) {   // dört köşeli yumuşak ışıltı
    if (al <= .02) return; isik(c, '255,246,205', x, y, r * .8, al * .8); isik(c, '255,252,230', x, y, r * 1.5, al, r * .12); isik(c, '255,252,230', x, y, r * .12, al, r * 1.5);
  }

  // ust(c,t): üst pencere (y 56–156 her ekranda görünür); tez(c,t): alt tezgâh (y 912–985). x 210–1326 her ekranda görünür.
  var CANLI = {
    bal: {
      ust: function (c, t) { for (var i = 0; i < 3; i++) { var x = dolas(t, 58 + i * 9, i * .31 + .2, 60, 1476); ari(c, i % 2 ? RW - x : x, 98 + i * 12 + 14 * Math.sin(t * .7 + i * 2), 46 - i * 4, t + i * 2, i % 2 ? -1 : 1); } },
      tez: function (c, t) { ari(c, 500 + 60 * gidip(t, 15), 925 + 5 * gidip(t, 4.1), 38, t, Math.cos(t / 15 * TAU) >= 0 ? 1 : -1); }
    },
    sera: {
      ust: function (c, t) { kelebek(c, 'kelebek', dolas(t, 66, .3, 60, 1476), 98 + 20 * Math.sin(t * .6), 56, t); kelebek(c, 'kelebek2', RW - dolas(t, 79, .15, 60, 1476), 112 + 16 * Math.sin(t * .7 + 2), 48, t + 1.3); },
      tez: function (c, t) { kelebek(c, 'kelebek2', 980 + 120 * gidip(t, 27), 926 + 6 * gidip(t, 6), 42, t + .6); }
    },
    deniz: {
      ust: function (c, t) { koy(c, 'marti', dolas(t, 60, .4, 40, 1496), 92 + 8 * Math.sin(t * .5), 78, .06 * Math.sin(t * .8)); koy(c, 'marti', RW - dolas(t, 82, .55, 40, 1496), 118 + 7 * Math.sin(t * .45 + 2), 56, -.06 * Math.sin(t * .7), -1); },
      tez: function (c, t) { yerde(c, 'yengec', 760 + 150 * gidip(t, 44), 974 - 2 * Math.abs(Math.sin(t * 3)), 74, .05 * Math.sin(t * 3)); }
    },
    kis: {
      ust: function (c, t) { for (var i = 0; i < 46; i++) { var x = 190 + (i * 233.7 + 20 * Math.sin(t * .5 + i)) % 1156, y = (t * (8 + i % 4 * 2) + i * 37.7) % 180 - 14; isik(c, '255,255,255', x, y, 4 + (i % 3) * 2, 1); } },
      tez: function (c, t) { for (var i = 0; i < 4; i++) parla(c, 330 + i * 290, 930 + (i * 17) % 30, 12, Math.max(0, Math.sin(t * .7 + i * 1.8)) * .7); }
    },
    gece: {
      ust: function (c, t) {
        for (var i = 0; i < 12; i++) parla(c, 230 + i * 96 + (i * 37) % 40, 62 + (i * 53) % 56, 6 + i % 3 * 2, .25 + .5 * Math.max(0, Math.sin(t * .8 + i * 1.9)));
        var k = (t % 17) / 3.4; if (k < 1) { var x = 420 + 460 * k, y = 40 + 62 * k; c.save(); c.globalAlpha = Math.sin(k * Math.PI) * .95; c.translate(x, y); c.rotate(.134); var g = c.createLinearGradient(-110, 0, 0, 0); g.addColorStop(0, 'rgba(255,244,200,0)'); g.addColorStop(1, 'rgba(255,248,215,1)'); c.fillStyle = g; c.beginPath(); c.moveTo(-110, 0); c.lineTo(0, -2.6); c.lineTo(0, 2.6); c.closePath(); c.fill(); c.restore(); parla(c, x, y, 13, Math.sin(k * Math.PI)); }
      },
      tez: function (c, t) { for (var i = 0; i < 7; i++) isik(c, '255,232,120', 290 + i * 160 + 34 * Math.sin(t * .3 + i * 2), 936 + 14 * Math.sin(t * .4 + i), 13, .35 + .4 * Math.sin(t * .8 + i * 2.1)); }
    },
    orman: {
      ust: function (c, t) {
        yerde(c, 'baykus', 1130, 160, 78, .035 * gidip(t, 7), 1, 1 + .018 * gidip(t, 3.4)); for (var i = 0; i < 6; i++) { var k = (t / (19 + i * 2) + i * .37) % 1; koy(c, 'yaprak', 270 + i * 200 + 40 * Math.sin(t * .8 + i), -20 + k * 200, 26 + i % 3 * 4, Math.sin(t * .8 + i) * .9 + i, .55 + .45 * Math.abs(Math.sin(t * .9 + i))); } },
      tez: function (c, t) { yerde(c, 'kirpi', dolas(t, 88, .42, 40, 1496), 976 - 1.6 * Math.abs(Math.sin(t * 4)), 80, .035 * Math.sin(t * 4)); }
    },
    cati: {
      ust: function (c, t) { ucurtma(c, 610 + 26 * gidip(t, 13), 92 + 9 * gidip(t, 7), 60, t, 1); ucurtma(c, 905 + 26 * gidip(t, 15, 1), 84 + 9 * gidip(t, 8, 2), 48, t + 2, -1); },
      tez: function (c, t) { yerde(c, 'kedi', 1010, 978, 128, 0, 1, 1 + .025 * gidip(t, 3.8)); }
    },
    gar: { tez: function (c, t) { tren(c, dolas(t, 52, .5, 20, 1900), 970, t); } },
    gokyuzu: {
      ust: function (c, t) { koy(c, 'balon2', RW - dolas(t, 150, .25, 60, 1476), 88 + 6 * gidip(t, 8, 2), 52, .03 * gidip(t, 9)); koy(c, 'balon', dolas(t, 120, .22, 60, 1476), 104 + 7 * gidip(t, 7), 70, .03 * gidip(t, 8)); },
      tez: function (c, t) { koy(c, 'balon2', 760 + 50 * gidip(t, 37), 938 + 6 * gidip(t, 8), 34, .04 * gidip(t, 6)); }
    },
    altin: {
      ust: function (c, t) { for (var i = 0; i < 8; i++) parla(c, 260 + i * 145, 70 + (i * 41) % 70, 13, Math.max(0, Math.sin(t * .7 + i * 1.7)) * .85); },
      tez: function (c, t) {
        golge(c, 850, 977, 60); koy(c, 'disli', 826, 944, 66, t * .22); koy(c, 'disli', 876, 957, 42, -t * .345 + .13);
        for (var i = 0; i < 6; i++) parla(c, 280 + i * 190, 928 + (i * 23) % 34, 14, Math.max(0, Math.sin(t * .75 + i * 1.7)) * .9);
      }
    }
  };
  function ucurtma(c, x, y, boy, t, yon) {
    c.save(); c.strokeStyle = '#fff3d8'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + boy * .4);
    c.bezierCurveTo(x + yon * (14 + 7 * Math.sin(t)), y + boy * .75, x - yon * (16 + 7 * Math.sin(t * .9)), y + boy * 1.05, x + yon * 6, y + boy * 1.6); c.stroke(); c.restore();
    koy(c, 'ucurtma', x, y, boy, yon * .3 + .14 * gidip(t, 6, x), yon);
  }
  // Boyalı oyuncak tren: gövde tek resim, tekerlekler ayrı resim (döner), lokomotifin iki tekerini bağlayan kol onlarla birlikte iner çıkar
  var TRW = 1378, TRH = 346, TREN_BOY = 330, TEKER = [[92, 300, 42], [254, 300, 42], [470, 301, 42], [634, 302, 42], [916, 292, 52], [1225, 294, 51]];
  function tren(c, x, y, t) {
    var r = R('tren'), w = R('teker'), k = TREN_BOY / TRW, i, q, a; if (!r) return;
    golge(c, x, y, TREN_BOY * .46);
    c.save(); c.translate(x - TREN_BOY / 2, y - TRH * k); c.scale(k, k); c.drawImage(r, 0, 0, TRW, TRH);
    if (w) for (i = 0; i < TEKER.length; i++) { q = TEKER[i]; c.save(); c.translate(q[0], q[1]); c.rotate(x / (q[2] * k)); c.drawImage(w, -q[2], -q[2], q[2] * 2, q[2] * 2); c.restore(); }
    a = x / (52 * k); var dx = Math.cos(a) * 27, dy = Math.sin(a) * 27;
    c.lineCap = 'round'; [['#3b1f10', 22], ['#c9c4bb', 14], ['#f4f0e6', 5]].forEach(function (z, n) { c.strokeStyle = z[0]; c.lineWidth = z[1]; c.beginPath(); c.moveTo(916 + dx, 292 + dy - (n > 1 ? 3 : 0)); c.lineTo(1225 + dx, 294 + dy - (n > 1 ? 3 : 0)); c.stroke(); });
    c.restore();
    for (i = 0; i < 5; i++) { var p = (t * .28 + i / 5) % 1; isik(c, '255,250,240', x + TREN_BOY * .4 - p * 90, y - TRH * k - 2 - p * 34, 8 + p * 16, .7 * (1 - p)); }
  }

  function canli(c, t) {
    var C = CANLI[panoOda], Y = yer; if (!C || !Y) return;
    c.save(); c.translate(Y.l, Y.a); c.scale(Y.u, Y.u);
    if (C.ust) { c.save(); c.beginPath(); c.rect(-RW, 0, RW * 3, 161); c.clip(); C.ust(c, t); c.restore(); }
    if (C.tez) { c.save(); c.beginPath(); c.rect(-RW, 893, RW * 3, RH - 893); c.clip(); C.tez(c, t); c.restore(); }
    c.restore();
  }

  A.ciz = function (c, w, h, K, t) {
    etkin = false; t = t || 0;
    if (K && K.s > 0 && w > 0 && h > 0) {
      try {
        if (global.OYUN && typeof OYUN.durum === 'function' && OYUN.durum() === 'baslik') {   // açılışta oda bütün ekranı kaplar
          var o = Math.max(w / RW, h / RH);
          K = Object.assign({}, K, { s: o * PW / MF.W0, ox: (w - RW * o) / 2 + PX * o, oy: (h - RH * o) / 2 + PY * o });
        }
        var oda = A.oda(), r = yukle(oda), key = [w, h, K.s, K.ox, K.oy, oda, tahta.hazir ? 1 : 0].join(':');
        if (r.hazir && key !== anahtar) { panoOda = oda; boya(w, h, K, r, oda); anahtar = key; komsu(oda); }
        // yeni odanın resmi gelene kadar (bir an) önceki oda durur
        if (pano && anahtar && pano.width === w && pano.height === h) {
          c.drawImage(pano, 0, 0);
          canli(c, t);
          etkin = true;
          return;
        }
      } catch (e) { pano = null; anahtar = ''; MF.hata('yeni pano', e); }
    }
    eskiCiz.apply(A, arguments);
  };
  A.cizOn = function () { if (!etkin) return eskiOn.apply(A, arguments); };
  A.sifirla = function () {
    anahtar = ''; pano = null; etkin = false;
    return eskiSifirla.apply(A, arguments);
  };
  A.yeniPano = true;
})(window);
