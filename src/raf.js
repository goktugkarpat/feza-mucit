/* Mucit Feza • ortak ödül rafı: üstte 1. kapının 10 madalyası (her odaya bir), altta 2. kapının 50 oyuncağı.
   RAF.ciz(ctx, ew, eh, zaman)      RAF.dokun(tur, x, y) → 'kapat' | null   (sonuç 'birak' anında döner)
   Oyuncakların çizimleri iki/prizes.js, earlyPrizes.js, midPrizes.js, latePrizes.js dosyalarındandır (eski sıra numarasıyla).
   Kazanılmayanlar soluk oyma siluet olarak durur. Dokununca oyuncak büyüyüp öne çıkar ve oynar.
   Deneme: ?raf=hepsi → hepsi dolu görünür (kayda dokunmaz). */
(function (global) {
  'use strict';
  var A = global.KAPILAR && KAPILAR.a, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  if (!A) { global.RAF = { ciz: function () { }, dokun: function () { return 'kapat'; } }; return; }
  var BT = global.BT || { surum: 0, al: function () { return null; } }, ODA = ['bal', 'sera', 'deniz', 'kis', 'gece', 'orman', 'cati', 'gar', 'gokyuzu', 'altin'], kurde = {};
  var KOYU = A.KOYU, 
    ESKI = [0, 1, 2, 3, 9, 10, 12, 14, 16, 19, 20, 22, 25, 27, 29, 30, 33, 34, 36, 39, 40, 45, 43, 44, 49, 50, 56, 53, 55, 59, 60, 64, 67, 62, 69, 70, 72, 76, 73, 79, 80, 83, 86, 84, 89, 90, 92, 97, 98, 99];
  // ESKI: 2. kapının n. makinesi (0 tabanlı) → oyuncağın eski sırası; iki/m1–m5.js'teki 'eski' değerleriyle AYNI olmalı.
  // Denetim: node ../test/kapi_eski.js
  function eskiNo(n) { return ESKI[n]; }
  // 89: özgün çizimin dört kıvrık kollu gölgesi uygunsuz bir işareti andırıyor; boyalı resmi gelene kadar rafta halkalı yıldız çizilir.
  function halkaliYildiz(c, x, y, s, t) {
    A.poz(c, x, y, 0, s, function () {
      c.lineJoin = 'round'; A.D(c, 0, 0, 48, null, 17); A.D(c, 0, 0, 48, null, 9, '#16c7bd');
      for (var k = 0; k < 6; k++) { var a = k * TAU / 6 + t * 1.2, bx = cos(a) * 48, by = sin(a) * 48; A.D(c, bx, by, 10, k % 2 ? '#ffb41f' : '#ff6695', 4); A.D(c, bx - 3, by - 3, 2.6, '#fff'); }
      A.yildiz(c, 0, 0, 40, .12 * sin(t * 3), null, 3);
      [-1, 1].forEach(function (d) { A.E(c, d * 9, -1, 4, 5.4, KOYU); A.D(c, d * 9 + 1.4, -3, 1.6, '#fff'); A.E(c, d * 15, 6, 4, 2.6, '#ff7f95'); });
      c.lineCap = 'round'; A.P(c, 'M-5 7Q0 12 5 7', null, 2.6);
    });
  }
  function oyuncak(c, i, x, y, s, t) {
    if (i === 89 && !(global.BOYALI && BOYALI.hazir(89))) return halkaliYildiz(c, x, y, s, t);
    var f = i < 10 ? global.treasure : i < 40 ? global.earlyPrize : i < 70 ? global.midPrize : global.latePrize;
    if (f) f(c, i < 10 ? i % 10 : i, x, y, s, t, true); else A.yildiz(c, x, y, 40 * s, 0);
  }

  // ---------- madalyalar ----------
  var KUR = [['#ffb52a', '#b8660c'], ['#5fc95a', '#1f7a3c'], ['#35a8e0', '#145a94'], ['#9fdcf5', '#3f86b8'], ['#7d6be0', '#3b2c8c'], ['#c98a45', '#7a4620'], ['#f2654a', '#9e2618'], ['#e8433a', '#8c1b1b'], ['#5cc8f0', '#2270a8'], ['#ffd84a', '#c07a10']];
  var ZEM = [['#fff0a8', '#ffb01f'], ['#d8ffb0', '#4fb14a'], ['#b8f0ff', '#1f8fd0'], ['#eefaff', '#6bb8e8'], ['#8f86f0', '#2c2574'], ['#d9f0a0', '#4d8f3a'], ['#ffd9a0', '#ec6a3a'], ['#ffe9c0', '#e0983a'], ['#c8f2ff', '#48aee8'], ['#fff6c0', '#f0a818']];
  function simge(c, i, z) {   // 100×100 alan, ortası (0,0)
    var P = A.P, D = A.D, E = A.E, K = A.K, k;
    if (i === 0) { P(c, 'M-27 -12C-36 12 -28 32 0 32C28 32 36 12 27 -12Z', A.dik(c, -12, 32, ['#ffd45a', '#f0921a', '#b85a10']), 5); K(c, -29, -24, 58, 14, 6, '#fff0b8', 5); P(c, 'M-20 -10C-20 4 -12 6 -10 -2C-6 14 4 10 4 0C8 6 16 4 16 -10Z', '#fff2a0', 3.5); }
    else if (i === 1) { P(c, 'M0 34V2', null, 11); P(c, 'M0 34V2', null, 4.5, '#5cc04a'); P(c, 'M0 8C-34 10 -38 -20 -34 -32C-8 -32 4 -16 0 8Z', '#7fdc58', 5); P(c, 'M0 14C28 16 36 -4 34 -20C10 -20 -2 -8 0 14Z', '#4fb84a', 5); }
    else if (i === 2) { P(c, 'M-15 32L-10 -12H10L15 32Z', '#fff6e4', 5); P(c, 'M-13 16H13L11 2H-11Z', '#e8433a', 0, 0); P(c, 'M-15 32L-10 -12H10L15 32Z', null, 5); P(c, 'M-14 -14V-26L0 -37L14 -26V-14Z', '#ffd84a', 5); c.save(); c.globalAlpha = .6 + .3 * sin(z * 2); P(c, 'M16 -22L40 -32V-10Z', '#fff6b0', 0, 0); P(c, 'M-16 -22L-40 -32V-10Z', '#fff6b0', 0, 0); c.restore(); }
    else if (i === 3) { c.lineCap = 'round';[[11, KOYU], [5.5, '#ffffff']].forEach(function (q) { for (k = 0; k < 6; k++) { c.save(); c.rotate(k * TAU / 6 + z * .1); P(c, 'M0 0V-34M0 -22L-9 -31M0 -22L9 -31', null, q[0], q[1]); c.restore(); } }); }
    else if (i === 4) { P(c, 'M8 -34C-26 -30 -34 8 -8 28C6 38 26 32 33 18C6 22 -8 -8 8 -34Z', A.dik(c, -34, 34, ['#fff8c0', '#ffc93f']), 5); A.yildiz(c, 20, -14, 11, z * .2, '#fff6c0', 3.5); }
    else if (i === 5) { K(c, -7, 14, 14, 22, 3, '#a9652c', 5); P(c, 'M0 -38L24 -8H14L32 18H-32L-14 -8H-24Z', A.dik(c, -38, 18, ['#9ae05c', '#2f8f45']), 5); }
    else if (i === 6) { K(c, -22, -4, 44, 36, 3, '#fff0d0', 5); P(c, 'M-34 0L0 -32L34 0Z', '#e8433a', 5); K(c, -8, 10, 16, 22, 2, '#1f8fd0', 4.5); }
    else if (i === 7) { K(c, -30, -8, 40, 26, 5, '#e8433a', 5); K(c, 2, -28, 28, 46, 4, '#1f8fd0', 5); K(c, 9, -20, 14, 14, 2, '#fff6c8', 4); K(c, -24, -26, 12, 20, 2, '#ffc93f', 4.5);[-18, 16].forEach(function (x) { D(c, x, 24, 11, '#ffc93f', 5); D(c, x, 24, 3.5, KOYU); }); }
    else if (i === 8) { P(c, 'M-9 12L-7 24M9 12L7 24', null, 3.5); K(c, -10, 23, 20, 14, 3, '#b8702e', 4.5); P(c, 'M0 -38C-34 -38 -34 -2 -9 13H9C34 -2 34 -38 0 -38Z', '#ff5a3c', 5); P(c, 'M0 -38C-14 -34 -14 -4 -4 13H4C14 -4 14 -34 0 -38Z', '#ffd84a', 4); }
    else { P(c, 'M-30 24L-36 -18L-15 0L0 -30L15 0L36 -18L30 24Z', A.dik(c, -30, 24, ['#fff6b0', '#ffc021', '#d9780f']), 5);[[-15, 12, '#e8433a'], [0, 10, '#1f8fd0'], [15, 12, '#3fb050']].forEach(function (q) { D(c, q[0], q[1], 5, q[2], 3); }); }
  }
  function kurdele(i) {   // beyaz ipek kurdele resmi, odanın rengine boyanır
    var t = kurde[i], m = BT.al('kp_kurdele'); if (t || !m) return t; t = kurde[i] = A.tuval(m.naturalWidth, m.naturalHeight); var c = t.getContext('2d');
    c.drawImage(m, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = KUR[i][0]; c.fillRect(0, 0, t.width, t.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(m, 0, 0); return t;
  }
  function madalya(c, x, y, r, i, z) {   // (x,y) diskin ortası
    var km = BT.al('km_' + ODA[i]), kr = kurdele(i);
    if (km && kr) { var kw = r * 1.75; c.drawImage(kr, x - kw / 2, y + r * .35, kw, r * 1.6); BT.koy(c, 'km_' + ODA[i], x, y, r * 2.04); return; }
    c.save(); c.translate(x, y); c.scale(r / 50, r / 50); c.lineJoin = 'round';
    [-1, 1].forEach(function (s) { c.save(); c.scale(s, 1); A.P(c, 'M-2 26L-14 92L-28 78L-46 84L-32 16Z', A.yan(c, -46, 0, [KUR[i][1], KUR[i][0], KUR[i][1]]), 5); c.restore(); });
    c.beginPath(); for (var k = 0; k < 28; k++) { var a = k * TAU / 28, q = k % 2 ? 50 : 45; c.lineTo(cos(a) * q, sin(a) * q); } c.closePath(); c.fillStyle = A.dik(c, -50, 50, A.PIRINC); c.fill(); c.lineWidth = 5; c.strokeStyle = KOYU; c.stroke();
    A.D(c, 0, 0, 37, A.dik(c, -37, 37, ZEM[i]), 4); c.save(); c.scale(.72, .72); simge(c, i, z || 0); c.restore();
    c.beginPath(); c.arc(0, 0, 32, Math.PI * 1.08, Math.PI * 1.5); c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke();
    c.restore();
  }

  // ---------- kazanılanlar ----------
  var oku0 = -9, durum = { oda: [], oyun: 0 };
  function oku(z) {
    if (abs(z - oku0) < 1) return; oku0 = z; var l = [], n = 0;
    try { l = JSON.parse(localStorage.getItem('mucit3-bir') || '[]') || []; } catch (e) { l = []; }
    try { n = max(+localStorage.getItem('mucit3-iki') || 0, +localStorage.getItem('mucit3-iki-completed') || 0); } catch (e) { }
    if (!Array.isArray(l)) l = []; if (/[?&]raf=hepsi/.test(location.search)) { n = 50; l = []; for (var i = 1; i <= 50; i++) l.push(i); }
    var s = {}; l.forEach(function (x) { s[+x] = 1; }); var o = [];
    for (i = 0; i < 10; i++) { var t = 0; for (var j = 1; j <= 5; j++) if (s[i * 5 + j]) t++; o.push(t === 5); }
    durum = { oda: o, oyun: min(50, n) };
  }
  function var_(i) { return i < 10 ? !!durum.oda[i] : i - 10 < durum.oyun; }

  // ---------- yerleşim: 0–9 madalya, 10–59 oyuncak ----------
  function yer(ew, eh) {
    var d = eh > ew, dpr = max(1, min(3, global.devicePixelRatio || 1)), L = { dik: d, dpr: dpr, g: [] }, i;
    var ust = max(26 * dpr, eh * .03), alt = eh - max(66 * dpr, eh * .08), ev = 40 * dpr, sut = d ? 7 : 10, sat = d ? 8 : 5, kol = d ? 5 : 10;
    var sx = d ? ew * .03 : max(ev * 2 + 30 * dpr, ew * .09), w = d ? ew * .94 : ew - sx - max(16 * dpr, ew * .018), by = d ? ust + ev * 2 + 16 * dpr : ust;
    var pay = 20 * dpr, mh, th; L.x = sx; L.y = by; L.w = w; L.h = alt - by;
    var iw = w - pay * 2, ih = L.h - pay * 1.7;
    if (d) { mh = ih * .11; th = (ih - mh * 2) / sat; } else { th = ih / 6.25; mh = th * 1.25; }
    L.sira = []; var y = by + pay * .85;
    for (i = 0; i < 10; i++) { var s = Math.floor(i / kol), k = i % kol; L.g[i] = { x: sx + pay + iw * (k + .5) / kol, y: y + mh * (s + .43), r: min(mh * .31, iw / kol * .36), w: iw / kol, h: mh }; }
    for (i = 0; i < 10 / kol; i++) { y += mh; L.sira.push({ y: y, m: 1 }); }
    for (i = 0; i < 50; i++) { s = Math.floor(i / sut); k = i % sut; var bu = min(sut, 50 - s * sut); L.g[10 + i] = { x: sx + pay + iw * (k + .5 + (sut - bu) / 2) / sut, y: y + th * (s + .5), s: min(iw / sut * .98 / 160, th * .82 / 130), w: iw / sut, h: th }; }
    for (i = 0; i < sat; i++) { y += th; L.sira.push({ y: y }); }
    L.ev = { x: d ? sx + ev : (sx) / 2, y: ust + ev, r: ev };
    return L;
  }
  function esyaCiz(c, L, i, z, x, y, b) {
    var q = L.g[i]; if (x == null) { x = q.x; y = q.y; } b = b || 1;
    if (i < 10) madalya(c, x, y - (b > 1 ? 0 : 0), q.r * b, i, z); else oyuncak(c, eskiNo(i - 10), x, y, q.s * b, z);
  }
  function siluet(L, i, ew) {
    var q = L.g[i], w = q.w * 1.1, h = q.h * 1.1, t = A.tuval(w, h), c = t.getContext('2d');
    c.translate(w / 2 - q.x, h / 2 - q.y); esyaCiz(c, L, i, 0); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    function boya(r) { var u = A.tuval(w, h), g = u.getContext('2d'); g.drawImage(t, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = r; g.fillRect(0, 0, w, h); return u; }
    return { a: boya('#ffcf8e'), k: boya('#3a180b'), x: q.x - w / 2, y: q.y - h / 2 };
  }
  var statik = null;
  function statikCiz(ew, eh, imza) {
    var t = A.tuval(ew, eh), c = t.getContext('2d'), L = yer(ew, eh), i, p = L.dpr, R = A.R; t.L = L; t.ew = ew; t.eh = eh; t.imza = imza; c.lineJoin = 'round';
    var boyali = BT.al('kp_plaka') && BT.al('kp_ahsap') && BT.al('kp_raf') && BT.al('kp_kece'); if (BT.al('kp_arka')) R.arka = BT.al('kp_arka');
    c.fillStyle = '#4a2416'; c.fillRect(0, 0, ew, eh);
    if (A.hazir(R.arka)) { var s = max(ew / R.arka.naturalWidth, eh / R.arka.naturalHeight); c.drawImage(R.arka, (ew - R.arka.naturalWidth * s) / 2, 0, R.arka.naturalWidth * s, R.arka.naturalHeight * s); }
    A.isik(c, ew / 2, eh * .3, max(ew, eh) * .6, '255,190,95', .4);
    // dolap gövdesi
    var x = L.x, y = L.y, w = L.w, h = L.h, o = 8 * p;
    c.save(); c.shadowColor = 'rgba(20,5,0,.65)'; c.shadowBlur = 26 * p; c.shadowOffsetY = 10 * p; A.K(c, x, y, w, h, 22 * p, KOYU); c.restore();
    var son = L.sira.filter(function (q) { return q.m; }).pop().y;
    if (boyali) {
      var ce = 13 * p; c.save(); A.yk(c, x, y, w, h, 24 * p); c.clip(); BT.doku(c, 'kp_ahsap', x, y, w, h, .62 * p, null, '#b08466'); BT.doku(c, 'kp_kece', x, y, w, son - y, 1.1 * p);
      L.sira.forEach(function (q, j) {   // her rafın üstünde gölge, ortasında sıcak lamba ışığı
        var uy = j ? L.sira[j - 1].y : y, g = c.createLinearGradient(0, uy, 0, q.y); g.addColorStop(0, 'rgba(22,6,0,.62)'); g.addColorStop(.42, 'rgba(22,6,0,.08)'); g.addColorStop(1, 'rgba(22,6,0,.22)'); c.fillStyle = g; c.fillRect(x, uy, w, q.y - uy);
        for (var b = 0; b < 3; b++) A.isik(c, x + w * (b + .5) / 3, uy + (q.y - uy) * .45, w * .2, '255,206,120', q.m ? .22 : .2);
      });
      L.sira.forEach(function (q, j) { if (j === L.sira.length - 1) return; c.save(); c.shadowColor = 'rgba(15,4,0,.7)'; c.shadowBlur = 9 * p; c.shadowOffsetY = 5 * p; BT.uc(c, 'kp_raf', x, q.y - 8 * p, w, 15 * p, 40); c.restore(); });
      c.restore(); BT.dokuz(c, 'kp_plaka', x - 7 * p, y - 7 * p, w + 14 * p, h + 14 * p, 110, 62 * p);
    } else {
    A.K(c, x, y, w, h, 22 * p, A.dik(c, y, y + h, ['#ffd08a', '#d98a3e', '#a45a24']), 3.5 * p); A.K(c, x + o, y + o, w - 2 * o, h - 2 * o, 15 * p, A.dik(c, y, y + h, A.PIRINC), 2 * p);
    A.K(c, x + o + 4 * p, y + o + 4 * p, w - 2 * o - 8 * p, h - 2 * o - 8 * p, 12 * p, A.dik(c, y, y + h, ['#7a3b1e', '#8d4824', '#6b3119']), 2.5 * p);
    c.save(); A.yk(c, x + o + 5 * p, y + o + 5 * p, w - 2 * o - 10 * p, h - 2 * o - 10 * p, 11 * p); c.clip();
    c.strokeStyle = 'rgba(45,16,5,.35)'; c.lineWidth = 2 * p; var n = L.dik ? 9 : 14; for (i = 1; i < n; i++) { c.beginPath(); c.moveTo(x + w * i / n, y); c.lineTo(x + w * i / n, y + h); c.stroke(); }
    // madalya bölümünün kadifesi
    c.fillStyle = A.dik(c, y, son, ['#0a4f58', '#12808a', '#0b5a63']); c.fillRect(x, y, w, son - y);
    L.sira.forEach(function (q, j) {
      var uy = j ? L.sira[j - 1].y : y; var g = c.createLinearGradient(0, uy, 0, uy + (q.y - uy) * .5); g.addColorStop(0, 'rgba(25,6,0,.5)'); g.addColorStop(1, 'rgba(25,6,0,0)'); c.fillStyle = g; c.fillRect(x, uy, w, (q.y - uy) * .5);
      for (var b = 0; b < 3; b++) A.isik(c, x + w * (b + .5) / 3, uy, w * .22, '255,214,130', .22);
    });
    L.sira.forEach(function (q, j) { if (j === L.sira.length - 1) return; var kh = 9 * p; c.fillStyle = A.dik(c, q.y - kh / 2, q.y + kh / 2, q.m ? A.PIRINC : ['#ffd79a', '#dc9246', '#93501f']); c.fillRect(x, q.y - kh / 2, w, kh); c.fillStyle = KOYU; c.fillRect(x, q.y - kh / 2 - 1.5 * p, w, 1.5 * p); c.fillRect(x, q.y + kh / 2, w, 2 * p); });
    c.restore();
    [[x + 17 * p, y + 17 * p], [x + w - 17 * p, y + 17 * p], [x + 17 * p, y + h - 17 * p], [x + w - 17 * p, y + h - 17 * p]].forEach(function (q) { A.D(c, q[0], q[1], 7 * p, A.top(c, q[0], q[1], 7 * p, A.PIRINC), 2 * p); });
    }
    // eşyalar
    for (i = 0; i < 60; i++) {
      var g2 = L.g[i];
      if (var_(i)) { if (i > 9) { c.fillStyle = 'rgba(25,6,0,.35)'; c.beginPath(); c.ellipse(g2.x, g2.y + g2.h * .4, g2.w * .32, g2.h * .05, 0, 0, TAU); c.fill(); } esyaCiz(c, L, i, 0); }
      else { var u = siluet(L, i); c.globalAlpha = .20; c.drawImage(u.a, u.x, u.y + 1.5 * p); c.globalAlpha = i < 10 ? .42 : .50; c.drawImage(u.k, u.x, u.y); c.globalAlpha = 1; }
    }
    c.lineWidth = 1; return t;
  }

  // ---------- canlı ----------
  var secili = -1, secT = -99, cikT = -99, zSon = 0, basili = null, sonDokunus = -99;
  function evDugme(c, q, bas) {
    if (BT.dugme && BT.dugme(c, q.x, q.y, q.r * .98, 'ahsap', bas ? 1 : 0, 'ev')) return;
    c.save(); c.translate(q.x, q.y); c.scale(bas ? .93 : 1, bas ? .93 : 1); var r = q.r / 40;
    c.scale(r, r); c.lineJoin = 'round'; A.D(c, 0, 4, 40, 'rgba(20,5,0,.45)'); A.D(c, 0, 0, 39, A.dik(c, -39, 39, A.PIRINC), 3.5); A.D(c, 0, 0, 31, A.dik(c, -31, 31, ['#ff9a6a', '#d9532a', '#8c2a14']), 3);
    A.P(c, 'M0 -21L22 -1H15V18H-15V-1H-22Z', '#fff6e0', 4); A.P(c, 'M-5 18V5H5V18Z', '#b45a2a', 2.5); c.restore();
  }
  global.RAF = {
    madalya: madalya, eskiNo: eskiNo, yer: yer, ESKI: ESKI,
    ciz: function (c, ew, eh, z) {
      try {
        zSon = z = z || 0; oku(z); var im = durum.oda.join() + durum.oyun + (A.hazir(A.R.arka) ? 1 : 0) + ':' + BT.surum + ':' + (global.PRIZE_SURUM || 0);
        if (!statik || statik.ew !== ew || statik.eh !== eh || statik.imza !== im) statik = statikCiz(ew, eh, im);
        var L = statik.L, p = L.dpr, i; c.save(); c.drawImage(statik, 0, 0); c.lineJoin = 'round';
        // sırayla bir oyuncak yerinde kıpırdar
        var say = []; for (i = 0; i < 60; i++) if (var_(i)) say.push(i);
        for (i = 0; i < min(5, say.length); i++) { var g = L.g[say[(i * 13 + Math.floor(z / 3 + i * .6)) % say.length]], q = (z / 3 + i * .6) % 1; A.pirilti(c, g.x + g.w * .24, g.y - g.h * .26, 13 * p * Math.pow(sin(q * Math.PI), 4)); }
        evDugme(c, L.ev, basili === 'ev');
        if (secili >= 0) {
          var t = z - secT, k = t < .45 ? 1 - Math.pow(1 - t / .45, 3) * cos(t * 7) : 1, don = cikT > secT ? A.ara(z, cikT, cikT + .3) : 0; if (t > 6 && don === 0 && cikT < secT) cikT = z;
          var o = k * (1 - don), s = L.g[secili], bx = s.x + (ew / 2 - s.x) * o, by = s.y + (eh * .47 - s.y) * o, var1 = var_(secili), M = min(ew, eh), b = secili < 10 ? M * .23 / s.r : M * .62 / 150 / s.s;
          b = 1 + (b - 1) * max(0, o); var ka = A.kis(o, 0, 1);
          c.fillStyle = 'rgba(24,6,16,' + .62 * ka + ')'; c.fillRect(0, 0, ew, eh);
          c.save(); c.translate(ew / 2, eh * .47); c.rotate(z * .12); c.globalAlpha = .42 * ka; var ig = c.createRadialGradient(0, 0, 0, 0, 0, M * .54); ig.addColorStop(0, '#ffe08a'); ig.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = ig; for (i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-M * .075, -M * .56); c.lineTo(M * .075, -M * .56); c.fill(); } c.restore();
          A.isik(c, bx, by, M * .5 * ka + 1, '255,226,130', .8 * ka);
          var hop = var1 ? abs(sin(t * 4.2)) * M * .03 * Math.exp(-t * .35) * ka : 0;
          c.save(); c.translate(bx, by - hop); if (secili < 10) c.scale(cos(min(t, 1.2) / 1.2 * TAU) * ka + 1 - ka || .01, 1); esyaCiz(c, L, secili, t, 0, 0, b); c.restore();
          for (i = 0; i < 9; i++) { q = (t * .55 + i / 9) % 1; var a = i * 2.4; A.pirilti(c, bx + cos(a) * M * (.2 + .2 * q), by + sin(a) * M * (.2 + .18 * q), M * .022 * sin(q * Math.PI) * ka); }
          if (don >= 1) secili = -1;
        }
        c.restore();
      } catch (e) { A.hata('RAF.ciz', e); try { c.restore(); } catch (x) { } }
    },
    dokun: function (tur, x, y) {
      if (!statik) return null; var L = statik.L, ev = Math.hypot(x - L.ev.x, y - L.ev.y) < L.ev.r + 8 * L.dpr;
      if (tur === 'bas') {
        if (ev) { basili = 'ev'; A.cal('tik', .5); return null; } basili = null;
        if (secili >= 0 && cikT < secT) { if (zSon - secT > .35) { cikT = zSon; A.cal('birak', .5); } return null; }
        for (var i = 0; i < 60; i++) { var g = L.g[i]; if (abs(x - g.x) < g.w / 2 && abs(y - g.y) < g.h / 2) { if (var_(i)) { secili = i; secT = zSon; cikT = -99; A.cal(i < 10 ? 'zil' : ['yay', 'al', 'kutu', 'balon_cin', 'kavanoz'][i % 5], .7); } else A.cal('raf', .3); break; } }
        return null;
      }
      if (tur === 'surukle') { if (basili === 'ev' && !ev) basili = null; return null; }
      var r = basili === 'ev' && ev; basili = null; if (r) { secili = -1; return 'kapat'; } return null;
    }
  };
})(window);
