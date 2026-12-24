/* Mucit Feza • ortak açılış: iki canlı, resimli kapı + küçük ödül rafı düğmesi.
   KAPILAR.ciz(ctx, ew, eh, zaman)
   KAPILAR.dokun(tur, x, y) → 'bir' | 'iki' | 'raf' | null   (tur: bas / surukle / birak; sonuç 'birak' anında döner)
   Kapının açılıp içine girilmesi KENDİ üst katmanında oynar (altındaki ekran o sırada değişebilir).
   'iki' dönünce hiçbir şey yapmak gerekmez: geçiş bitince iki/index.html'e buradan gidilir. */
(function (global) {
  'use strict';
  var TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  var KOYU = '#46200f', KREM = '#fff4d2', PIR = '#f4b02c', KIR = '#ee3d28', YES = '#23a86c', MAVI = '#1c93d6', CAM = '#12b3ac';
  function hata(k, e) { try { global.MF && MF.hata && MF.hata(k, e); } catch (x) { } }
  function resim(ad) { var i = new Image(); i.onload = function () { statik = null; }; i.src = 'resim/' + ad; return i; }
  function hazir(i) { return i.complete && i.naturalWidth > 0; }
  var statik = null, R = { arka: resim('kapi_arka.webp'), feza: resim('kapi_feza.webp'), logo: resim('kapi_logo.webp'), pano: resim('board.webp') };
  function kis(v, a, b) { return v < a ? a : v > b ? b : v; }
  function yum(t) { t = kis(t, 0, 1); return t * t * (3 - 2 * t); }
  function ara(t, a, b) { return yum((t - a) / (b - a)); }
  function tuval(w, h) { var c = document.createElement('canvas'); c.width = max(1, Math.ceil(w)); c.height = max(1, Math.ceil(h)); return c; }

  // ---------- boyalı resimler (arayuz.js'teki ortak takım; resim gelene dek eski çizim durur) ----------
  var BT = global.BT || { surum: 0, al: function () { return null; }, koy: function () { return false; }, uc: function () { return false; }, dokuz: function () { return false; }, doku: function () { return false; } };
  ['kp_arka', 'kp_masa', 'kp_cerc1', 'kp_cerc2', 'kp_kanat1', 'kp_kanat2', 'kp_dunya1', 'kp_dunya2', 'kp_zil', 'kp_ampul', 'kp_ampul_yanik', 'kp_saksi', 'kp_cicek', 'kp_tahta', 'kp_altintop', 'kp_kirmizitop', 'kp_buton', 'kp_roket', 'kp_pota', 'kp_alev', 'kp_parasut', 'kp_tr_kapak', 'kp_tr_taban', 'kp_vitrin', 'kp_isik', 'oy30', 'oy34'].forEach(function (a) { BT.al(a); });
  function dunyaVar(bir) { return (bir ? ['kp_cerc1', 'kp_kanat1', 'kp_dunya1', 'kp_zil', 'kp_ampul', 'kp_ampul_yanik', 'kp_saksi', 'kp_cicek', 'kp_tahta', 'kp_altintop', 'kp_buton'] : ['kp_cerc2', 'kp_kanat2', 'kp_dunya2', 'kp_roket', 'kp_pota', 'kp_alev', 'kp_parasut', 'kp_tr_kapak', 'kp_tr_taban', 'kp_yay', 'kp_kirmizitop', 'kp_tahta']).every(function (a) { return BT.al(a); }); }
  function alttan(c, ad, x, y, w, h) { var i = BT.al(ad); h = h || w * i.naturalHeight / i.naturalWidth; c.drawImage(i, x - w / 2, y - h, w, h); return h; }   // alt ortası (x,y)
  function ustten(c, ad, x, y, w, a) { var i = BT.al(ad), h = w * i.naturalHeight / i.naturalWidth; c.save(); c.translate(x, y); if (a) c.rotate(a); c.drawImage(i, -w / 2, 0, w, h); c.restore(); return h; }   // üst ortası (x,y)
  function golge(c, x, y, a, b, k) { c.save(); c.translate(x, y); c.scale(1, b / a); var g = c.createRadialGradient(0, 0, 0, 0, 0, a); g.addColorStop(0, 'rgba(40,14,0,' + k + ')'); g.addColorStop(1, 'rgba(40,14,0,0)'); c.fillStyle = g; c.fillRect(-a, -a, 2 * a, 2 * a); c.restore(); }

  // ---------- çizim yardımcıları ----------
  var yollar = {};
  function yol(d) { return yollar[d] || (yollar[d] = new Path2D(d)); }
  function P(c, d, f, k, b) { var p = yol(d); if (f) { c.fillStyle = f; c.fill(p); } if (b !== 0) { c.strokeStyle = b || KOYU; c.lineWidth = k || 5; c.stroke(p); } }
  function D(c, x, y, r, f, k, b) { c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (k) { c.strokeStyle = b || KOYU; c.lineWidth = k; c.stroke(); } }
  function E(c, x, y, a, b, f, k, r) { c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (k) { c.strokeStyle = KOYU; c.lineWidth = k; c.stroke(); } }
  function yk(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function K(c, x, y, w, h, r, f, k) { yk(c, x, y, w, h, r); c.fillStyle = f; c.fill(); if (k) { c.strokeStyle = KOYU; c.lineWidth = k; c.stroke(); } }
  function dik(c, y0, y1, a) { var g = c.createLinearGradient(0, y0, 0, y1); for (var i = 0; i < a.length; i++) g.addColorStop(i / (a.length - 1), a[i]); return g; }
  function yan(c, x0, x1, a) { var g = c.createLinearGradient(x0, 0, x1, 0); for (var i = 0; i < a.length; i++) g.addColorStop(i / (a.length - 1), a[i]); return g; }
  function top(c, x, y, r, a) { var g = c.createRadialGradient(x - r * .35, y - r * .42, r * .08, x, y, r * 1.05); for (var i = 0; i < a.length; i++) g.addColorStop(i / (a.length - 1), a[i]); return g; }
  function isik(c, x, y, r, rgb, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(.4, 'rgba(' + rgb + ',' + a * .42 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  function poz(c, x, y, a, s, f) { c.save(); c.translate(x, y); if (a) c.rotate(a); if (s !== 1) c.scale(s, s); f(); c.restore(); }
  var PIRINC = ['#fff6c4', '#ffc93f', '#e08a17', '#9a4d0c'];
  function yildiz(c, x, y, r, a, f, k) { poz(c, x, y, a || 0, r / 25, function () { P(c, 'M0 -25L8 -9L25 -7L12 5L16 22L0 14L-16 22L-12 5L-25 -7L-8 -9Z', f || dik(c, -25, 22, ['#fff6b8', '#ffc21f', '#ef8d10']), k == null ? 4 : k, k === 0 ? 0 : KOYU); }); }
  function pirilti(c, x, y, r) { if (r < .4) return; c.save(); c.translate(x, y); c.beginPath(); for (var i = 0; i < 8; i++) { var a = i * TAU / 8, q = (i % 2 ? .22 : 1) * r; c.lineTo(sin(a) * q, cos(a) * q * 1.25); } c.closePath(); c.fillStyle = '#fffce8'; c.fill(); c.restore(); }
  function carkYol(c, r, n) { c.beginPath(); for (var i = 0; i < n * 4; i++) { var a = i * TAU / (4 * n) - TAU / (8 * n) * 3, q = r * (i % 4 === 1 || i % 4 === 2 ? 1 : .82); c.lineTo(q * cos(a), q * sin(a)); } c.closePath(); }
  var cark0 = {};
  function carkTuval(r, n, ince) {   // önbellekli pirinç dişli
    r = Math.round(r); var a = r + ':' + n + ':' + (ince || 0); if (cark0[a]) return cark0[a];
    var t = tuval(r * 2.2, r * 2.2), c = t.getContext('2d'); c.translate(t.width / 2, t.height / 2); c.lineJoin = 'round';
    carkYol(c, r, n); c.moveTo(r * (ince ? .62 : .3), 0); c.arc(0, 0, r * (ince ? .62 : .3), 0, TAU, true);
    if (!ince) for (var i = 0; i < 5; i++) { var q = i * TAU / 5, x = cos(q) * r * .55, y = sin(q) * r * .55; c.moveTo(x + r * .15, y); c.arc(x, y, r * .15, 0, TAU, true); }
    c.fillStyle = dik(c, -r, r, PIRINC); c.fill('evenodd'); c.lineWidth = max(1.5, r * .055); c.strokeStyle = KOYU; c.stroke();
    c.beginPath(); c.arc(0, 0, r * .71, 0, TAU); c.lineWidth = r * .035; c.strokeStyle = 'rgba(255,250,210,.7)'; c.stroke();
    return (cark0[a] = t);
  }
  function cark(c, x, y, r, n, a, ince) { if (BT.koy(c, 'kp_cark', x, y, r * 2.05, 0, a)) return; var t = carkTuval(r * olcek(c), n, ince), s = r / Math.round(r * olcek(c)); c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.drawImage(t, -t.width / 2, -t.height / 2); c.restore(); }
  function olcek(c) { return c._ol || 1; }

  function zilCiz(c, x, y, r, a) {   // (x,y) = asma noktası
    poz(c, x, y, a, r / 50, function () {
      D(c, 0, 4, 11, null, 6); D(c, 0, 4, 11, null, 2.5, '#ffd45e');
      D(c, sin(-a * 5) * 9, 112, 13, top(c, 0, 112, 13, PIRINC), 4.5);
      P(c, 'M0 12C-33 14 -31 52 -40 74C-45 88 -56 91 -56 101C-56 109 56 109 56 101C56 91 45 88 40 74C31 52 33 14 0 12Z', yan(c, -52, 52, ['#f39a1c', '#ffe27a', '#fffbd8', '#ffc63a', '#d9780f']), 5);
      P(c, 'M-43 80Q0 92 43 80', null, 3.5, 'rgba(150,72,8,.7)'); P(c, 'M-25 36C-31 52 -31 62 -35 72', null, 6, 'rgba(255,255,235,.85)');
    });
  }
  function kirmiziTop(c, x, y, r, a) {
    D(c, x, y, r, top(c, x, y, r, ['#ffb49a', '#ff4b32', '#d81f17', '#8d0d10']), r * .16);
    c.save(); c.translate(x, y); c.rotate(a || 0); yildiz(c, 0, 0, r * .52, 0, '#ffe07a', 0); c.restore();
    E(c, x - r * .36, y - r * .46, r * .26, r * .14, 'rgba(255,255,255,.85)', 0, -.6);
  }
  function altinTop(c, x, y, r) { D(c, x, y, r, top(c, x, y, r, ['#fffce0', '#ffd64a', '#e08b12', '#8c470a']), r * .2); E(c, x - r * .34, y - r * .44, r * .26, r * .15, 'rgba(255,255,255,.9)', 0, -.6); }
  function bulut(c, x, y, s, f) { poz(c, x, y, 0, s, function () { P(c, 'M-50 13C-72 10 -67 -24 -39 -20C-30 -52 14 -45 21 -24C54 -34 72 8 43 14Z', f || dik(c, -40, 14, ['#ffffff', '#ffffff', '#cdeafc']), 0, 0); }); }

  // ---------- 1. kapının dünyası: altın top → zil → ampul → çiçek ----------
  function dunyaBirZemin(c) {
    c.fillStyle = dik(c, -450, 0, ['#fff0a4', '#ffe79a', '#d9f0a0', '#a8dd86']); c.fillRect(-160, -450, 320, 460);
    isik(c, -60, -330, 230, '255,255,235', .95);
    c.save(); c.globalAlpha = .5; c.strokeStyle = '#fffdf0'; c.lineWidth = 6;   // sera camları
    for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 78, 0); c.lineTo(i * 78, -445); c.stroke(); }
    for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-160, -130 - i * 105); c.quadraticCurveTo(0, -165 - i * 105, 160, -130 - i * 105); c.stroke(); }
    c.restore();
    P(c, 'M-160 -128C-110 -170 -60 -160 -10 -128C40 -165 100 -170 160 -120V10H-160Z', dik(c, -165, -20, ['#a5da6b', '#62b554']), 0, 0);
    P(c, 'M-160 -78C-80 -112 40 -92 160 -84V10H-160Z', dik(c, -105, 0, ['#8bcf4a', '#3f9a44', '#2c7a3b']), 0, 0);
    // küçük papatyalar
    [[-118, -62], [-88, -36], [122, -40], [60, -22], [-52, -70], [28, -78]].forEach(function (q, k) { for (var j = 0; j < 6; j++) { var a = j * TAU / 6; E(c, q[0] + cos(a) * 5, q[1] + sin(a) * 4, 4, 3.4, k % 2 ? '#fff' : '#ffd1e0', 0); } D(c, q[0], q[1], 3.2, '#ffb81f'); });
    // asma dalı (üst) ve yapraklar
    c.lineCap = 'round'; P(c, 'M-150 -330C-90 -420 90 -440 150 -330', null, 12, '#7b4a1f'); P(c, 'M-150 -330C-90 -420 90 -440 150 -330', null, 5, '#a96a2f');
    // rampalar
    function rampa(x0, y0, x1, y1) { c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); var L = Math.hypot(x1 - x0, y1 - y0); K(c, -8, 0, L + 16, 15, 6, dik(c, 0, 15, ['#ffd58a', '#d98a3a', '#9c5520']), 4.5); D(c, 8, 7.5, 3, '#ffe9a8', 2); D(c, L - 8, 7.5, 3, '#ffe9a8', 2); c.restore(); }
    rampa(-150, -292, -62, -262); rampa(-96, -196, 52, -168);
    c.lineCap = 'butt';
    // düğme kaidesi
    K(c, 66, -62, 56, 30, 8, dik(c, -62, -32, ['#ffe08a', '#d98f22', '#93500f']), 4.5); K(c, 58, -34, 72, 15, 6, dik(c, -34, -19, ['#e0964a', '#8d4a1e']), 4.5);
    // saksı
    P(c, 'M-66 -58H16L6 -8H-56Z', yan(c, -66, 16, ['#0f8f93', '#3fd0c4', '#11989a', '#0b5f6e']), 5); K(c, -72, -68, 94, 18, 7, yan(c, -72, 22, ['#0f8f93', '#57ddd0', '#0d7480']), 5);
  }
  function dunyaBir(c, z) {
    var t = (z % 9), vur = 1.5, bas = 3.7;
    // top yolu
    var x, y, r = 15, gorun = true;
    if (t < vur) { var a = t / vur; a *= a; x = -146 + a * 84; y = -293 + a * 29 - r; }
    else if (t < 1.95) { a = (t - vur) / .45; x = -62 - a * 22; y = -279 + (a * a * 1.25 - a * .25) * 68; }
    else if (t < 3.15) { a = (t - 1.95) / 1.2; a = a * a * .7 + a * .3; x = -84 + a * 138; y = -211 + a * 28; }
    else if (t < bas) { a = (t - 3.15) / .55; x = 54 + a * 40; y = -183 + (a * a) * 94; }
    else if (t < 4.6) { a = (t - bas) / .9; x = 94 + a * 80; y = -89 - sin(a * Math.PI) * 26 + a * 40; }
    else gorun = false;
    // zil
    var dt = t - vur, sal = dt > 0 ? .34 * sin(dt * 8.5) * Math.exp(-dt * .75) : .02 * sin(z * 2);
    P(c, 'M6 -404V-384', null, 7, '#7b4a1f');
    zilCiz(c, 6, -388, 45, sal);
    if (dt > 0 && dt < 1.6) { c.strokeStyle = '#fffbe0'; c.lineCap = 'round'; for (var i = 0; i < 3; i++) { var q = dt * 1.1 - i * .22; if (q > 0 && q < 1) { c.globalAlpha = 1 - q; c.lineWidth = 6; [-1, 1].forEach(function (s) { c.beginPath(); c.arc(6, -340, 62 + q * 46, s < 0 ? Math.PI - .42 : -.42, s < 0 ? Math.PI + .42 : .42); c.stroke(); }); } } c.globalAlpha = 1; c.lineCap = 'butt'; }
    // ampul
    var yan1 = ara(t, bas, bas + .35) * (1 - ara(t, 8, 8.7));
    P(c, 'M92 -372V-300', null, 7, KOYU); P(c, 'M92 -372V-300', null, 3, '#7fd6d0');
    if (yan1 > 0) isik(c, 92, -240, 130, '255,232,120', .95 * yan1);
    K(c, 76, -304, 32, 26, 6, yan(c, 76, 108, ['#c8761a', '#ffe28a', '#a85f12']), 4.5);
    P(c, 'M78 -280C78 -262 58 -258 58 -232C58 -211 74 -198 92 -198C110 -198 126 -211 126 -232C126 -258 106 -262 106 -280Z', yan1 > .02 ? 'rgba(255,' + Math.round(236 - 10 * yan1) + ',' + Math.round(200 - 90 * yan1) + ',.97)' : 'rgba(228,246,246,.85)', 5);
    P(c, 'M82 -268V-246C82 -228 94 -228 92 -242C90 -228 102 -228 102 -246V-268', null, 3.6, yan1 > .3 ? '#ff8a00' : '#8b6a4a'); E(c, 76, -240, 5, 11, 'rgba(255,255,255,.9)', 0, .4);
    // düğme
    var bs = ara(t, bas - .05, bas + .05) * (1 - ara(t, 8, 8.4)); K(c, 74, -74 + bs * 9, 40, 14, 6, dik(c, -76, -58, ['#ff9a80', '#e8301f', '#9e1512']), 4.5);
    if (gorun) altinTop(c, x, y, r);
    // çiçek
    var ac = ara(t, bas + .5, bas + 1.7) * (1 - ara(t, 8.1, 8.9)), eg = .1 * sin(z * 1.6) * (.4 + ac), by = -112 - 34 * ac;
    c.lineCap = 'round'; c.strokeStyle = KOYU; c.lineWidth = 14; c.beginPath(); c.moveTo(-25, -62); c.quadraticCurveTo(-34, -92, -25 + eg * 60, by); c.stroke(); c.strokeStyle = '#4db54a'; c.lineWidth = 7; c.stroke(); c.lineCap = 'butt';
    [-1, 1].forEach(function (s) { c.save(); c.translate(-28, -70); c.scale(s, 1); c.rotate(-.25 - .2 * ac); P(c, 'M0 0C12 -26 40 -30 54 -20C44 0 20 8 0 0Z', dik(c, -28, 4, ['#a8e05c', '#3d9f45']), 4.5); c.restore(); });
    poz(c, -25 + eg * 60, by, eg, .42 + .6 * ac, function () {
      for (var i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); E(c, 0, -20 - 15 * ac, 12 + 5 * ac, 22, i % 2 ? '#ff7f9f' : '#ff9ab2', 4.5); c.restore(); }
      D(c, 0, 0, 25, top(c, 0, 0, 25, ['#fff3a8', '#ffc62e', '#f0951a']), 4.5);
      if (ac > .25) { D(c, -8, -4, 3.6, KOYU); D(c, 8, -4, 3.6, KOYU); c.lineCap = 'round'; P(c, 'M-8 5Q0 14 8 5', null, 3.4); c.lineCap = 'butt'; }
    });
    if (ac > .5) for (i = 0; i < 5; i++) { q = (z * .5 + i * .2) % 1; pirilti(c, -25 + cos(i * 2.4) * 62, by - 14 + sin(i * 2.4) * 54, 11 * sin(q * Math.PI) * ac); }
  }

  // boyalı sürüm: aynı zincir, aynı süreler
  function tahtaKoy(c, x0, y0, x1, y1, k) { c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); BT.uc(c, 'kp_tahta', -8, 0, Math.hypot(x1 - x0, y1 - y0) + 16, k || 17, 60); c.restore(); }
  function boyaBirZemin(c) {
    c.drawImage(BT.al('kp_dunya1'), -158, -448, 316, 460);
    golge(c, 94, -24, 46, 10, .5); golge(c, -25, -14, 62, 13, .55);
    c.save(); c.shadowColor = 'rgba(60,30,0,.4)'; c.shadowBlur = 8 * olcek(c); c.shadowOffsetY = 6 * olcek(c); tahtaKoy(c, -150, -292, -62, -262); tahtaKoy(c, -96, -196, 52, -168); c.restore();
  }
  function boyaBir(c, z) {
    var t = (z % 9), vur = 1.5, bas = 3.7, x, y, r = 16, gorun = true, a, i, q;
    if (t < vur) { a = t / vur; a *= a; x = -146 + a * 84; y = -293 + a * 29 - r; }
    else if (t < 1.95) { a = (t - vur) / .45; x = -62 - a * 22; y = -279 + (a * a * 1.25 - a * .25) * 68; }
    else if (t < 3.15) { a = (t - 1.95) / 1.2; a = a * a * .7 + a * .3; x = -84 + a * 138; y = -211 + a * 28; }
    else if (t < bas) { a = (t - 3.15) / .55; x = 54 + a * 40; y = -183 + (a * a) * 94; }
    else if (t < 4.6) { a = (t - bas) / .9; x = 94 + a * 80; y = -89 - sin(a * Math.PI) * 26 + a * 40; }
    else gorun = false;
    var dt = t - vur, sal = dt > 0 ? .34 * sin(dt * 8.5) * Math.exp(-dt * .75) : .02 * sin(z * 2);
    c.strokeStyle = '#5b3413'; c.lineWidth = 4; c.beginPath(); c.moveTo(6, -450); c.lineTo(6, -384); c.stroke();
    ustten(c, 'kp_zil', 6, -392, 88, sal);
    if (dt > 0 && dt < 1.6) { c.lineCap = 'round'; for (i = 0; i < 3; i++) { q = dt * 1.1 - i * .22; if (q > 0 && q < 1) { c.strokeStyle = 'rgba(255,250,215,' + (.85 * (1 - q)).toFixed(3) + ')'; c.lineWidth = 5; [0, Math.PI].forEach(function (s) { c.beginPath(); c.arc(6, -336, 62 + q * 46, s - .4, s + .4); c.stroke(); }); } } c.lineCap = 'butt'; }
    var yan1 = ara(t, bas, bas + .35) * (1 - ara(t, 8, 8.7));
    c.strokeStyle = '#4a2c16'; c.lineWidth = 4; c.beginPath(); c.moveTo(94, -450); c.lineTo(94, -308); c.stroke();
    if (yan1 > 0) isik(c, 94, -236, 150, '255,226,110', .95 * yan1);
    ustten(c, 'kp_ampul', 94, -316, 76); if (yan1 > 0) { c.save(); c.globalAlpha = yan1; ustten(c, 'kp_ampul_yanik', 94, -316, 76); c.restore(); isik(c, 94, -236, 70, '255,244,170', .55 * yan1); }
    var bs = ara(t, bas - .05, bas + .05) * (1 - ara(t, 8, 8.4)), bi = BT.al('kp_buton'), bh = 74 * bi.naturalHeight / bi.naturalWidth; alttan(c, 'kp_buton', 94, -20, 74, bh * (1 - .1 * bs));
    if (gorun) BT.koy(c, 'kp_altintop', x, y, r * 2.05);
    var ac = ara(t, bas + .5, bas + 1.7) * (1 - ara(t, 8.1, 8.9)), eg = .1 * sin(z * 1.6) * (.4 + ac), by = -118 - 40 * ac, bx = -25 + eg * 60;
    alttan(c, 'kp_saksi', -25, -8, 112);
    c.lineCap = 'round';[[11, '#2f5a1e'], [7.5, '#5fae3c'], [2.4, '#b4e07a']].forEach(function (k, j) { c.strokeStyle = k[1]; c.lineWidth = k[0]; c.beginPath(); c.moveTo(-25 - (j === 2 ? 1.6 : 0), -84); c.quadraticCurveTo(-31, -100, bx - (j === 2 ? 1.6 : 0), by + 8); c.stroke(); }); c.lineCap = 'butt';
    BT.koy(c, 'kp_cicek', bx, by, 40 + 66 * ac, 0, eg);
    if (ac > .5) for (i = 0; i < 5; i++) { q = (z * .5 + i * .2) % 1; pirilti(c, bx + cos(i * 2.4) * 64, by - 6 + sin(i * 2.4) * 56, 11 * sin(q * Math.PI) * ac); }
  }

  // ---------- 2. kapının dünyası: kırmızı top → sepet → roket ----------
  function dunyaIkiZemin(c) {
    c.fillStyle = dik(c, -450, 0, ['#3a53c8', '#2f8fe6', '#6fd0f8', '#d9f6ff']); c.fillRect(-160, -450, 320, 460);
    [[-96, -372, 7], [58, -396, 9], [112, -330, 6], [-30, -418, 6], [-126, -300, 5], [96, -262, 5]].forEach(function (q, i) { yildiz(c, q[0], q[1], q[2], i, '#fff6c0', 0); });
    // halkalı gezegen
    poz(c, -70, -334, -.35, 1, function () { E(c, 0, 0, 42, 11, null, 7); D(c, 0, 0, 24, top(c, 0, 0, 24, ['#ffe0c0', '#ff9a5a', '#d9562c']), 4); c.beginPath(); c.ellipse(0, 0, 42, 11, 0, .1, Math.PI - .1); c.strokeStyle = KOYU; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#ffe08a'; c.lineWidth = 4; c.stroke(); });
    bulut(c, -84, -196, .9); bulut(c, 98, -178, .95); bulut(c, 10, -128, 1.1, 'rgba(255,255,255,.75)');
    P(c, 'M-160 -84C-90 -108 90 -108 160 -84V10H-160Z', dik(c, -105, 0, ['#ffcf6e', '#f1923a', '#b5521f']), 5);
    c.save(); c.globalAlpha = .55; for (var i = -3; i <= 3; i++) P(c, 'M' + (i * 26) + ' -101L' + (i * 60) + ' 10', null, 3, '#a44a1c'); c.restore();
    // fırlatma halkası
    E(c, 2, -62, 62, 17, dik(c, -80, -44, ['#fff0a8', '#e39a22', '#8f4d10']), 5); E(c, 2, -66, 42, 9, '#4b2a44', 4);
    // sepet direği
    K(c, 84, -186, 13, 140, 5, yan(c, 84, 97, ['#c23a22', '#ff8a60', '#8e1f14']), 4.5); K(c, 62, -50, 56, 15, 6, dik(c, -50, -35, ['#ffe08a', '#a9611a']), 4.5);
  }
  function sepetArka(c) { E(c, 74, -190, 37, 9, '#5a2412', 5); }
  function sepetOn(c, s) {
    P(c, 'M37 -190C40 -160 46 -146 50 -134H98C102 -146 108 -160 111 -190C100 -180 48 -180 37 -190Z', dik(c, -190, -134, ['#ffcf7a', '#e8933a', '#b45f22']), 5);
    c.save(); c.globalAlpha = .75; [-24, -8, 8, 24].forEach(function (q) { P(c, 'M' + (74 + q * 1.3) + ' -182L' + (74 + q * .8) + ' -137', null, 3.4, '#8a4215'); }); P(c, 'M42 -167Q74 -158 106 -167M46 -150Q74 -143 102 -150', null, 3.4, '#8a4215'); c.restore();
    c.beginPath(); c.ellipse(74, -190, 37, 9, 0, 0, Math.PI); c.strokeStyle = KOYU; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#ff5c3c'; c.lineWidth = 5; c.stroke();
  }
  function roket(c, x, y, a, ates, s) {
    poz(c, x, y, a, s || 1, function () {   // (0,0) = kuyruk ortası
      if (ates > 0) { var u = 44 + 16 * ates; c.save(); c.scale(1, ates); P(c, 'M-17 0C-22 24 -10 ' + 40 + ' 0 ' + 62 + 'C10 ' + 40 + ' 22 24 17 0Z', dik(c, 0, u, ['#fff6b0', '#ffb01f', '#ff4a1f']), 0, 0); P(c, 'M-8 0C-10 16 -4 24 0 34C4 24 10 16 8 0Z', '#fffbe0', 0, 0); c.restore(); }
      P(c, 'M-24 -46C-52 -34 -52 -10 -48 8L-20 -8ZM24 -46C52 -34 52 -10 48 8L20 -8Z', dik(c, -46, 8, ['#ff8a66', '#e8301f', '#97120f']), 5);
      K(c, -17, -8, 34, 12, 4, dik(c, -8, 4, ['#ffe08a', '#a9611a']), 4.5);
      P(c, 'M0 -148C-40 -112 -36 -48 -24 -6H24C36 -48 40 -112 0 -148Z', yan(c, -36, 36, ['#d9c39c', '#fffdf2', '#fff7dc', '#d2a877']), 5);
      P(c, 'M0 -148C-19 -131 -28 -112 -31 -98Q0 -88 31 -98C28 -112 19 -131 0 -148Z', yan(c, -30, 30, ['#c4201a', '#ff7a5a', '#b51814']), 5);
      D(c, 0, -66, 17, top(c, 0, -66, 17, ['#e8ffff', '#4cc3f0', '#1670b8']), 0); D(c, 0, -66, 17, null, 10); D(c, 0, -66, 17, null, 4.5, '#ffc93f'); E(c, -5, -72, 5, 3.4, '#fff', 0, -.5);
      P(c, 'M-27 -24Q0 -16 27 -24', null, 5, '#ffb52a');
    });
  }
  function dunyaIki(c, z) {
    var t = z % 9, ZX = -84, i, q;
    // roket
    var kalk = 2.75, ry = -64, rx = 2, ra = 0, at = 0, par = 0;
    if (t < kalk) { at = ara(t, 2.1, kalk) * .7; rx += at * sin(z * 40) * .8; }
    else if (t < 4.9) { q = (t - kalk) / 2.15; ry = -64 - q * q * 470; at = 1; ra = .03 * sin(z * 5); }
    else if (t < 5.6) { ry = -999; }
    else if (t < 8.3) { q = (t - 5.6) / 2.7; ry = -500 + yum(q) * 436; par = 1; ra = .09 * sin(z * 2.2) * (1 - q); }
    if (par) { poz(c, rx, ry - 146, ra, 1, function () { c.globalAlpha = 1 - ara(t, 8, 8.3); c.strokeStyle = '#7b4a1f'; c.lineWidth = 3; [-44, -15, 15, 44].forEach(function (k) { c.beginPath(); c.moveTo(0, 0); c.lineTo(k, -56); c.stroke(); }); P(c, 'M-52 -52C-52 -112 52 -112 52 -52Q39 -62 26 -52Q13 -62 0 -52Q-13 -62 -26 -52Q-39 -62 -52 -52Z', dik(c, -100, -50, ['#ffef9c', '#ffb62a', '#ef7f1a']), 5); P(c, 'M-26 -52C-26 -80 -12 -96 0 -97C12 -96 26 -80 26 -52Q13 -62 0 -52Q-13 -62 -26 -52Z', '#ff5a3c', 4); c.globalAlpha = 1; }); }
    if (t > 2.3 && t < 5) for (i = 0; i < 7; i++) { q = (t - 2.3) * .8 - i * .07; if (q > 0 && q < 1.4) { c.globalAlpha = kis(1.1 - q * .8, 0, .9); D(c, (i - 3) * 13 * (1 + q * 1.7), -58 - (i % 3) * 5, 9 + q * 15, '#fff8ee'); } } c.globalAlpha = 1;
    if (ry > -640) roket(c, rx, ry, ra, at * (.9 + .1 * sin(z * 17)), .92);
    // yay + tramplen, top
    var bx, by, r = 21, vur = 1.9, sik = 0;
    sepetArka(c);
    if (t < .5) { bx = ZX; sik = ara(t, 0, .4); by = -100 + sik * 14; }
    else if (t < vur) { q = (t - .5) / (vur - .5); bx = ZX + q * 158; by = -100 - 4 * 252 * q * (1 - q) - q * 98; }
    else if (t < 2.25) { q = (t - vur) / .35; bx = 74; by = -198 + q * 40; }
    else if (t < 5.4) { bx = 74; by = -158 - 5 * abs(sin((t - 2.25) * 6)) * Math.exp(-(t - 2.25) * 2); }
    else if (t < 6) { q = (t - 5.4) / .6; bx = 74; by = -158 + q * q * 118; }
    else if (t < 7.6) { q = yum((t - 6) / 1.6); bx = 74 - q * 158; by = -40; }
    else if (t < 8.2) { q = (t - 7.6) / .6; bx = ZX; by = -40 - q * 60; } else { bx = ZX; by = -100; }
    var ust = -78 + sik * 14 - (t > .5 && t < 1.4 ? 9 * sin((t - .5) * 22) * Math.exp(-(t - .5) * 5) : 0);
    c.strokeStyle = KOYU; c.lineWidth = 9; c.lineJoin = 'round'; for (var g = 0; g < 2; g++) { c.beginPath(); for (i = 0; i <= 6; i++) c.lineTo(ZX + (i % 2 ? 19 : -19), -32 + (ust + 6 + 32) * i / 6); c.stroke(); c.strokeStyle = '#d8e6ee'; c.lineWidth = 4; }
    K(c, ZX - 30, -36, 60, 14, 6, dik(c, -36, -22, ['#ffe08a', '#a9611a']), 4.5); K(c, ZX - 34, ust, 68, 13, 6, dik(c, ust, ust + 13, ['#ff9a80', '#e8301f', '#9e1512']), 4.5);
    kirmiziTop(c, bx, by, r, bx * .04 + (t < vur ? t * 3 : 0));
    if (t < 5.4 || t > 5.75) sepetOn(c); else sepetOn(c);
    if (t > vur && t < vur + 1.1) for (i = 0; i < 6; i++) { q = (t - vur) / 1.1; var a = -Math.PI / 2 + (i - 2.5) * .45; yildiz(c, 74 + cos(a) * 85 * q, -200 + sin(a) * 85 * q + 40 * q * q, 11 * (1 - q), q * 4 + i, null, 3); }
  }

  // boyalı sürüm
  var POTA = { x: 76, y: -196, w: 92, agiz: .3 };   // agiz: sepet ağzının orta çizgisi (resim yüksekliğine oran)
  function boyaIkiZemin(c) {
    c.drawImage(BT.al('kp_dunya2'), -158, -448, 316, 460);
    golge(c, 90, -26, 34, 8, .5); golge(c, -84, -20, 44, 9, .5); golge(c, 2, -30, 52, 11, .5);
    c.save(); c.translate(90, -28); c.rotate(-Math.PI / 2); BT.uc(c, 'kp_tahta', 0, -8, 124, 16, 60); c.restore();
  }
  function boyaIki(c, z) {
    var t = z % 9, ZX = -84, i, q, kalk = 2.75, ry = -34, rx = 2, ra = 0, at = 0, par = 0;
    if (t < kalk) { at = ara(t, 2.1, kalk) * .7; }
    else if (t < 4.9) { q = (t - kalk) / 2.15; ry = -34 - q * q * 500; at = 1; ra = .03 * sin(z * 5); }
    else if (t < 5.6) { ry = -999; }
    else if (t < 8.3) { q = (t - 5.6) / 2.7; ry = -500 + yum(q) * 466; par = 1; ra = .09 * sin(z * 2.2) * (1 - q); }
    if (t > 2.3 && t < 5) for (i = 0; i < 7; i++) { q = (t - 2.3) * .8 - i * .07; if (q > 0 && q < 1.4) isik(c, (i - 3) * 15 * (1 + q * 1.7), -30 - (i % 3) * 6, 20 + q * 24, '255,250,240', kis(1.1 - q * .8, 0, .95)); }
    if (par) { c.save(); c.globalAlpha = 1 - ara(t, 8, 8.3); c.translate(rx, ry); c.rotate(ra); alttan(c, 'kp_parasut', 0, -136, 124); c.restore(); }
    if (ry > -640) {
      c.save(); c.translate(rx, ry); c.rotate(ra);
      if (at > 0) { isik(c, 0, 14, 60, '255,190,80', .6 * at); var al = BT.al('kp_alev'), ah = 62 * at * (.92 + .08 * sin(z * 17)); c.drawImage(al, -16, -8, 32, ah); }
      var ro = BT.al('kp_roket'); alttan(c, 'kp_roket', 0, 0, 150 * ro.naturalWidth / ro.naturalHeight); c.restore();
    }
    var bx, by, r = 21, vur = 1.9, sik = 0;
    if (t < .5) { bx = ZX; sik = ara(t, 0, .4); by = -100 + sik * 14; }
    else if (t < vur) { q = (t - .5) / (vur - .5); bx = ZX + q * 160; by = -100 - 4 * 252 * q * (1 - q) - q * 98; }
    else if (t < 2.25) { q = (t - vur) / .35; bx = 76; by = -198 + q * 34; }
    else if (t < 5.4) { bx = 76; by = -164 - 5 * abs(sin((t - 2.25) * 6)) * Math.exp(-(t - 2.25) * 2); }
    else if (t < 6) { q = (t - 5.4) / .6; bx = 76; by = -164 + q * q * 124; }
    else if (t < 7.6) { q = yum((t - 6) / 1.6); bx = 76 - q * 160; by = -40; }
    else if (t < 8.2) { q = (t - 7.6) / .6; bx = ZX; by = -40 - q * 60; } else { bx = ZX; by = -100; }
    var ust = -80 + sik * 14 - (t > .5 && t < 1.4 ? 9 * sin((t - .5) * 22) * Math.exp(-(t - .5) * 5) : 0), y = BT.al('kp_yay'), P0 = BT.al('kp_pota'), ph = POTA.w * P0.naturalHeight / P0.naturalWidth, py = POTA.y - ph * POTA.agiz;
    c.drawImage(y, ZX - 24, ust + 8, 48, -26 - ust - 8 + 4);
    BT.koy(c, 'kp_tr_taban', ZX, -26, 66); 
    c.drawImage(P0, POTA.x - POTA.w / 2, py, POTA.w, ph);
    BT.koy(c, 'kp_kirmizitop', bx, by, r * 2.05, 0, .5 * sin(bx * .03));
    if (t > vur - .1 && t < 5.75) {   // top sepetin içindeyken ön yüz öne gelir
      c.save(); c.beginPath(); c.moveTo(POTA.x - POTA.w * .47, POTA.y); c.ellipse(POTA.x, POTA.y, POTA.w * .47, ph * POTA.agiz * .9, 0, Math.PI, 0, true); c.lineTo(POTA.x + POTA.w * .6, POTA.y); c.lineTo(POTA.x + POTA.w * .6, 0); c.lineTo(POTA.x - POTA.w * .6, 0); c.lineTo(POTA.x - POTA.w * .6, POTA.y); c.closePath(); c.clip();
      c.drawImage(P0, POTA.x - POTA.w / 2, py, POTA.w, ph); c.restore();
    }
    BT.koy(c, 'kp_tr_kapak', ZX, ust + 6, 72);
    if (t > vur && t < vur + 1.1) for (i = 0; i < 6; i++) { q = (t - vur) / 1.1; var a = -Math.PI / 2 + (i - 2.5) * .45; BT.koy(c, 'kp_yildiz', 76 + cos(a) * 85 * q, -200 + sin(a) * 85 * q + 40 * q * q, 26 * (1 - q) + .1, 0, q * 4 + i); }
  }

  // ---------- kapı çerçevesi ve kanatları (birim: açıklık 300 geniş, 440 yüksek, taban y=0) ----------
  var KEMER = 'M-150 0V-290A150 150 0 0 1 150 -290V0Z';
  function halka(c, d, i) { c.beginPath(); c.moveTo(-150 - d, 0); c.lineTo(-150 - d, -290); c.arc(0, -290, 150 + d, Math.PI, 0); c.lineTo(150 + d, 0); if (i != null) { c.lineTo(150 + i, 0); c.lineTo(150 + i, -290); c.arc(0, -290, 150 + i, 0, Math.PI, true); c.lineTo(-150 - i, 0); } c.closePath(); }
  function yaprak(c, x, y, s, a) { poz(c, x, y, a, s, function () { P(c, 'M0 0C-20 -12 -18 -34 0 -46C18 -34 20 -12 0 0Z', dik(c, -46, 0, ['#c5ec62', '#5cb441', '#2f8a3c']), 4); P(c, 'M0 -4V-34', null, 2.5, 'rgba(240,255,190,.8)'); }); }
  function cicekcik(c, x, y, r, f) { for (var j = 0; j < 5; j++) { var a = j * TAU / 5 - .3; D(c, x + cos(a) * r * .62, y + sin(a) * r * .62, r * .5, f, 3); } for (j = 0; j < 5; j++) { a = j * TAU / 5 - .3; D(c, x + cos(a) * r * .5, y + sin(a) * r * .5, r * .42, f); } D(c, x, y, r * .34, '#ffd23f', 2.5); }
  function cerceve(c, bir) {
    c.lineJoin = 'round';
    if (dunyaVar(bir)) {   // boyalı çerçeve: resim -245..245 × -530..30 birimi kaplar, açıklığı KEMER ile aynı
      var ci = BT.al(bir ? 'kp_cerc1' : 'kp_cerc2'); c.save(); c.translate(0, 0); c.beginPath(); c.moveTo(-154, 4); c.lineTo(-154, -290); c.arc(0, -290, 154, Math.PI, 0); c.lineTo(154, 4); c.closePath(); c.clip();
      if (bir) boyaBirZemin(c); else boyaIkiZemin(c); c.restore();
      c.save(); c.shadowColor = 'rgba(25,6,0,.6)'; c.shadowBlur = 26 * olcek(c); c.shadowOffsetY = 9 * olcek(c); c.drawImage(ci, -245, -530, 490, 560); c.restore(); return true;
    }
    // gölge + basamak
    c.save(); c.shadowColor = 'rgba(25,6,0,.6)'; c.shadowBlur = 26 * olcek(c); c.shadowOffsetY = 10 * olcek(c); halka(c, 36); c.fillStyle = KOYU; c.fill(); c.restore();
    halka(c, 34, 0); c.fillStyle = bir ? yan(c, -184, 184, ['#0e6b4e', '#46cf90', '#1f9c6a', '#1f9c6a', '#46cf90', '#0b5a44']) : yan(c, -184, 184, ['#981a15', '#ff7050', '#e23a25', '#e23a25', '#ff7050', '#86130f']); c.fill('evenodd'); c.lineWidth = 6; c.strokeStyle = KOYU; c.stroke();
    halka(c, 34, 0); c.save(); c.clip(); c.fillStyle = dik(c, -475, 0, ['rgba(255,255,235,.55)', 'rgba(255,255,235,.06)', 'rgba(255,255,235,0)', 'rgba(20,4,10,.3)']); c.fillRect(-190, -480, 380, 480); c.restore();
    // pirinç iç ve dış pervaz
    halka(c, 8, 0); c.fillStyle = dik(c, -450, 0, PIRINC.concat(['#ffd45e', '#b36a14'])); c.fill(); c.lineWidth = 4.5; c.stroke();
    halka(c, 30, 26); c.fillStyle = 'rgba(255,236,160,.75)'; c.fill();
    var i, a;
    for (i = 0; i < 4; i++) [-1, 1].forEach(function (s) { D(c, s * 167, -40 - i * 78, 6.5, top(c, s * 167, -40 - i * 78, 6.5, PIRINC), 3); });
    if (bir) {   // sarmaşık ve çiçekler
      [[-172, -60, 1], [-170, -120, -.8], [-174, -182, .9], [-168, -246, -.7], [-166, -318, .5], [-150, -372, 1.4], [-116, -420, 1.1], [172, -92, -1], [170, -160, .8], [174, -226, -.9], [168, -300, .7], [150, -372, -1.2], [114, -420, -1.1]].forEach(function (q, k) { yaprak(c, q[0], q[1], .72 + .12 * (k % 3), q[2]); yaprak(c, q[0] + 4, q[1] + 6, .55, q[2] - 1.5); });
      cicekcik(c, -166, -152, 21, '#ff86ab'); cicekcik(c, 168, -128, 19, '#fff1f1'); cicekcik(c, -146, -396, 20, '#ffb14a'); cicekcik(c, 158, -340, 22, '#ff86ab'); cicekcik(c, -174, -30, 18, '#fff1f1'); cicekcik(c, 174, -28, 20, '#ffb14a');
    } else for (i = 0; i < 9; i++) if (i !== 4) { a = Math.PI + (i + .0) * Math.PI / 8; yildiz(c, cos(a) * 167, -290 + sin(a) * 167, 14, a + Math.PI / 2, null, 3.5); }
    if (!bir) [-1, 1].forEach(function (s) { [-79, -157, -235].forEach(function (y) { yildiz(c, s * 167, y, 13, 0, null, 3.5); }); });
    // basamak
    K(c, -200, -6, 400, 32, 9, dik(c, -6, 26, ['#ffd08a', '#d98a3e', '#9a5220']), 6); K(c, -190, -1, 380, 7, 3, 'rgba(255,245,205,.55)');
    [-176, 176].forEach(function (x) { D(c, x, 12, 6, top(c, x, 12, 6, PIRINC), 3); });
  }
  function rozet(c, bir, z) {   // kemerin tepesindeki resimli rozet
    var s = 1 + .035 * sin(z * 2.4 + (bir ? 0 : 1.6));
    if (dunyaVar(bir) && BT.al('kp_yuva')) { c.save(); c.translate(0, -483); c.scale(s, s); golge(c, 0, 7, 58, 56, .6); BT.koy(c, 'kp_yuva', 0, 0, 98); if (bir) ustten(c, 'kp_zil', 0, -31, 50, .2 * sin(z * 3.2)); else BT.koy(c, 'kp_kirmizitop', 0, 1 - 3 * abs(sin(z * 3)), 50, 0, .3 * sin(z * 1.4)); c.restore(); return; }
    poz(c, 0, -462, 0, s, function () {
      D(c, 0, 5, 45, 'rgba(30,8,0,.45)'); D(c, 0, 0, 44, dik(c, -44, 44, PIRINC), 5.5); D(c, 0, 0, 33, bir ? dik(c, -33, 33, ['#8af0d0', '#12a58c', '#0a5c5e']) : dik(c, -33, 33, ['#9be4ff', '#2a93e0', '#1a4fa0']), 4);
      if (bir) zilCiz(c, 0, -25, 21, .2 * sin(z * 3.2)); else kirmiziTop(c, 0, -3 * abs(sin(z * 3)) + 1, 20, z * .8);
    });
  }
  var kanat = {};
  function kanatTuval(bir, k) {   // sol kanat; sağ için ayna. Soldaki kenar menteşe.
    var bo = BT.al(bir ? 'kp_kanat1' : 'kp_kanat2'), a = (bir ? 'b' : 'i') + Math.round(k * 100) + (bo ? 'r' : ''); if (kanat[a]) return kanat[a];
    var t = tuval(160 * k, 450 * k), c = t.getContext('2d'); t.k = k; c._ol = k; c.scale(k, k); c.translate(5, 445); c.lineJoin = 'round';
    var Y = 'M0 0V-290A150 150 0 0 1 150 -440V0Z'; c.save(); c.clip(yol(Y));
    if (bo) { c.drawImage(bo, 0, -441, 151, 442); c.fillStyle = dik(c, -440, 0, ['rgba(255,240,200,.18)', 'rgba(255,240,200,0)', 'rgba(30,6,0,.25)']); c.fillRect(0, -445, 151, 446); c.restore(); P(c, Y, null, 6, bir ? '#5a2c0e' : '#0d3357'); return (kanat[a] = t); }
    c.fillStyle = bir ? yan(c, 0, 150, ['#c9772c', '#f0a850', '#d98a38', '#f4b562', '#b8661f']) : yan(c, 0, 150, ['#1668ae', '#49b6ee', '#2388d2', '#5cc3f4', '#1562a6']); c.fillRect(0, -445, 150, 445);
    c.strokeStyle = bir ? 'rgba(110,48,10,.6)' : 'rgba(6,40,90,.5)'; c.lineWidth = 4; [38, 76, 114].forEach(function (x) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -445); c.stroke(); });
    c.fillStyle = dik(c, -440, 0, ['rgba(255,255,240,.35)', 'rgba(255,255,240,0)', 'rgba(20,0,10,.3)']); c.fillRect(0, -445, 150, 445);
    [-68, -258].forEach(function (y) { K(c, -10, y, 132, 22, 9, dik(c, y, y + 22, PIRINC), 4.5); [14, 58, 102].forEach(function (x) { D(c, x, y + 11, 4.5, '#fff0b0', 2.5); }); });
    c.restore(); P(c, Y, null, 7);
    D(c, 82, -322, 38, dik(c, -360, -284, PIRINC), 5); D(c, 82, -322, 26, top(c, 82, -322, 26, ['#f4ffff', '#a8ecff', '#4fb9e6']), 4); P(c, 'M66 -330Q72 -342 84 -343', null, 5, '#fff');
    if (bir) cicekcik(c, 78, -160, 34, '#ff86ab'); else yildiz(c, 78, -160, 36, 0);
    D(c, 128, -148, 14, top(c, 128, -148, 14, PIRINC), 4.5);
    return (kanat[a] = t);
  }
  function kanatlar(c, bir, aci) {
    var t = kanatTuval(bir, max(.5, min(2.6, olcek(c)))), k = t.k, n = Math.ceil(kis(abs(cos(aci)) * 150 * olcek(c) / 1.6, 24, 90)), U = 1150, dY = -205, i, yo;
    for (yo = -1; yo <= 1; yo += 2) {
      var ca = cos(aci), sa = sin(aci), kal = 9 * sa;
      for (var j = 0; j < n; j++) {
        i = ca >= 0 ? j : j;   // menteşeden uca
        var s0 = i * 152 / n, s1 = (i + 1) * 152 / n, p0 = 1 / (1 - s0 * sa / U), p1 = 1 / (1 - s1 * sa / U), x0 = s0 * ca * p0, x1 = s1 * ca * p1, p = (p0 + p1) / 2;
        var gen = abs(x1 - x0) + 1.2 / olcek(c) + .5, sol = min(x0, x1);
        c.save(); c.translate(yo * 150, dY); c.scale(-yo, 1); c.translate(sol, 0);
        if (ca < 0) { c.translate(gen, 0); c.scale(-1, 1); }
        c.scale(1, p); c.drawImage(t, (3 + s0) * k, 0, (s1 - s0) * k, t.height, 0, -445 - dY, gen, 450); c.restore();
      }
      // uç kenarının kalınlığı
      p = 1 / (1 - 150 * sa / U); c.save(); c.translate(yo * 150, dY); c.scale(-yo, 1); c.translate(150 * ca * p, 0); c.scale(1, p); K(c, -1, -440 - dY, kal, 440, 2, bir ? yan(c, 0, kal + 1, ['#ffdc9a', '#a9601f']) : yan(c, 0, kal + 1, ['#a8e4ff', '#1c5f9c']), 3.5); c.restore();
    }
  }

  // ---------- yerleşim ----------
  function yer(ew, eh) {
    var d = eh > ew, dpr = max(1, min(3, global.devicePixelRatio || 1)), L = { dik: d, alt: 64 * dpr, dpr: dpr }, kw;
    if (d) {
      kw = min(ew * .47, eh * .36); L.k = kw / 470; L.yer = eh * .655; L.bir = { x: ew * .255 }; L.iki = { x: ew * .745 }; L.masa = eh * .845;
      L.lw = min(ew * .84, eh * .62); L.ly = eh * .055 + L.lw * .135; L.fw = min(ew * .5, eh * .36);
    } else {
      kw = min(ew * .335, eh * .475); var ac = min(ew * .316, eh * .56); L.k = kw / 452; L.yer = eh * .85; L.bir = { x: ew / 2 - ac }; L.iki = { x: ew / 2 + ac }; L.masa = eh * .775;
      L.lw = min(ew * .53, eh * .8); L.ly = max(28 * dpr, eh * .035) + L.lw * .135; L.fw = min(2 * ac - kw * .99, eh * .47);
    }
    var rw = max(176 * dpr, min(ew * .19, eh * .27)), rh = max(84 * dpr, rw * .5);
    L.raf = { x: ew / 2, w: rw, h: rh, y: min(eh - L.alt - rh / 2 - 4 * dpr, (L.masa + eh - L.alt) / 2 + rh * .05) };
    return L;
  }
  function masaCiz(c, ew, eh, L) {
    if (BT.al('kp_masa')) { var m = BT.al('kp_masa'), mo = max(ew / m.naturalWidth, (eh - L.masa) / m.naturalHeight), mw = m.naturalWidth * mo; c.drawImage(m, (ew - mw) / 2, L.masa, mw, max(m.naturalHeight * mo, eh - L.masa)); }
    else if (hazir(R.pano)) { var p = R.pano, o = p.naturalWidth / 1536; c.drawImage(p, 0, 849 * o, 1536 * o, 175 * o, 0, L.masa, ew, eh - L.masa); }
    else { c.fillStyle = dik(c, L.masa, eh, ['#d98a3e', '#8a4a1c']); c.fillRect(0, L.masa, ew, eh - L.masa); }
    var g = c.createLinearGradient(0, L.masa, 0, eh); g.addColorStop(0, 'rgba(60,20,10,.42)'); g.addColorStop(.25, 'rgba(60,20,10,.05)'); g.addColorStop(1, 'rgba(40,10,10,.35)'); c.fillStyle = g; c.fillRect(0, L.masa, ew, eh - L.masa);
    c.fillStyle = 'rgba(255,226,150,.65)'; c.fillRect(0, L.masa, ew, max(2, eh * .003));
  }
  function telIsik(ew, eh, L) {   // ışık dizisi: [x, y, renk]
    var r = [], n = 9, i, s; for (s = 0; s < 2; s++) for (i = 1; i < n; i++) { var u = i / n, x = s ? ew - u * ew * .5 : u * ew * .5, y = (L.dik ? .02 : .012) * eh + sin(u * Math.PI) * eh * (L.dik ? .035 : .1) + (1 - u) * eh * (L.dik ? .02 : .06); r.push([x, y, (i + s) % 4]); } return r;
  }
  var TEL = ['255,210,90', '255,120,90', '110,230,190', '130,200,255'];
  function statikCiz(ew, eh) {
    var t = tuval(ew, eh), c = t.getContext('2d'), L = yer(ew, eh), i; t.L = L; t.ew = ew; t.eh = eh;
    t.surum = BT.surum;
    if (BT.al('kp_arka')) R.arka = BT.al('kp_arka');
    if (hazir(R.arka)) { var iw = R.arka.naturalWidth, ih = R.arka.naturalHeight, s = max(ew / iw, L.masa * 1.16 / ih); c.drawImage(R.arka, (ew - iw * s) / 2, 0, iw * s, ih * s); }
    else { c.fillStyle = dik(c, 0, eh, ['#5a2f22', '#8a4a24']); c.fillRect(0, 0, ew, eh); }
    isik(c, ew / 2, L.masa - eh * .2, max(ew, eh) * .42, '255,190,95', .5);
    isik(c, L.bir.x, L.yer - 240 * L.k, 420 * L.k, '190,255,170', .34); isik(c, L.iki.x, L.yer - 240 * L.k, 420 * L.k, '140,210,255', .38);
    var tel = telIsik(ew, eh, L); c.strokeStyle = 'rgba(40,16,10,.9)'; c.lineWidth = 2.2 * L.dpr; for (i = 0; i < 2; i++) { c.beginPath(); tel.slice(i * 8, i * 8 + 8).forEach(function (q, j) { if (!j) c.moveTo(i ? ew : 0, q[1] * .7); c.lineTo(q[0], q[1]); }); c.lineTo(ew / 2, tel[7][1] * .7); c.stroke(); }
    var br = 7 * L.dpr * (L.dik ? 1 : 1.1); tel.forEach(function (q) { isik(c, q[0], q[1] + br, br * 5, TEL[BT.al('kp_isik') ? 0 : q[2]], .55); if (BT.al('kp_isik')) { ustten(c, 'kp_isik', q[0], q[1] - br * .8, br * 2.6); return; } c.fillStyle = KOYU; c.fillRect(q[0] - br * .4, q[1] - br * .4, br * .8, br * .8); D(c, q[0], q[1] + br, br, 'rgb(' + TEL[q[2]] + ')', 1.5 * L.dpr); D(c, q[0] - br * .3, q[1] + br * .7, br * .3, '#fff'); });
    masaCiz(c, ew, eh, L);
    if (L.dik) { c.save(); c._ol = 1; K(c, ew * .012, L.yer + 14 * L.k, ew * .976, 34 * L.k, 9 * L.k, dik(c, L.yer + 14 * L.k, L.yer + 48 * L.k, ['#f0a95a', '#b5662a', '#6f3614']), 5 * L.k); c.restore(); }
    [1, 0].forEach(function (b) {
      var q = b ? L.bir : L.iki;
      if (!L.dik) { c.save(); c.translate(q.x, L.yer + 22 * L.k); c.scale(1, .16); isik(c, 0, 0, 300 * L.k, b ? '225,255,170' : '170,225,255', .75); c.restore(); }
      c.save(); c.translate(q.x, L.yer); c.scale(L.k, L.k); c._ol = L.k; if (cerceve(c, b)) {   // boyalı: açıklığın kenarına derinlik gölgesi
        c.clip(yol(KEMER)); c.strokeStyle = 'rgba(40,14,4,.30)'; c.lineWidth = 14; c.stroke(yol(KEMER)); c.strokeStyle = 'rgba(40,14,4,.22)'; c.lineWidth = 34; c.stroke(yol(KEMER)); c.restore(); return;
      }
      c.clip(yol(KEMER)); if (b) dunyaBirZemin(c); else dunyaIkiZemin(c);
      c.strokeStyle = 'rgba(40,14,4,.38)'; c.lineWidth = 16; c.stroke(yol(KEMER)); c.restore();
    });
    c._ol = 1; return t;
  }
  function rafDugme(c, L, z, bas) {
    var q = L.raf, w = q.w, h = q.h, o = w / 200;
    c.save(); c.translate(q.x, q.y); c.scale(bas, bas); c.lineJoin = 'round';
    if (BT.al('kp_vitrin')) {   // boyalı küçük vitrin
      golge(c, 0, h * .46, w * .62, h * .16, .6); c.drawImage(BT.al('kp_vitrin'), -w / 2, -h / 2, w, h);
      var yb = h * .33, zp = abs(sin(z * 2.6)) * h * .05;
      c.save(); c.translate(-w * .27, yb - h * .27); c.rotate(.1 * sin(z * 2.2)); if (global.RAF && RAF.madalya) RAF.madalya(c, 0, -h * .03, h * .23, 9, z); c.restore();
      var o30 = BT.al('oy30'), o34 = BT.al('oy34'), oh = h * .46;
      if (o30 && o34) {   // boyalı ördek ve uçak
        var ow = oh * o30.width / o30.height, uw = w * .33, uh = uw * o34.height / o34.width;
        c.drawImage(o30, -ow / 2 - w * .01, yb - oh, ow, oh); c.drawImage(o34, w * .27 - uw / 2, yb - uh - zp * .5, uw, uh);
      } else if (global.treasure) { try { treasure(c, 5, 0, yb - h * .29, h * .0054, z * .5, true); treasure(c, 7, w * .28, yb - h * .3 - zp, h * .005, z * .7, true); } catch (e) { } }
      c.restore(); return;
    }
    K(c, -w / 2 - 4 * o, -h / 2 + 4 * o, w + 8 * o, h + 6 * o, 17 * o, 'rgba(30,8,0,.22)'); K(c, -w / 2 - 1 * o, -h / 2 + 4 * o, w + 2 * o, h + 2 * o, 15 * o, 'rgba(30,8,0,.4)');
    K(c, -w / 2, -h / 2, w, h, 14 * o, dik(c, -h / 2, h / 2, PIRINC), 4 * o); K(c, -w / 2 + 9 * o, -h / 2 + 9 * o, w - 18 * o, h - 18 * o, 8 * o, dik(c, -h / 2, h / 2, ['#5b2a16', '#8c4622', '#a65a2c']), 3 * o);
    var ty = h / 2 - 20 * o; K(c, -w / 2 + 9 * o, ty, w - 18 * o, 11 * o, 3 * o, dik(c, ty, ty + 11 * o, ['#ffd08a', '#b5662a']), 3 * o);
    c.save(); c.translate(-w * .29, ty - 26 * o); c.rotate(.12 * sin(z * 2.2)); (global.RAF && RAF.madalya ? RAF.madalya(c, 0, 0, 21 * o, 9, z) : yildiz(c, 0, 0, 22 * o, 0)); c.restore();
    var zi = abs(sin(z * 2.6)) * 5 * o, var2 = !!global.treasure;
    if (var2) { try { treasure(c, 5, 0, ty - 27 * o, .56 * o, z * .5, true); treasure(c, 7, w * .29, ty - 30 * o - zi * .5, .5 * o, z * .7, true); } catch (e) { } }
    else { yildiz(c, 0, ty - 26 * o - zi, 22 * o, 0); kirmiziTop(c, w * .29, ty - 20 * o - zi, 18 * o, z); }
    c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.moveTo(-w * .36, -h / 2 + 11 * o); c.lineTo(-w * .16, -h / 2 + 11 * o); c.lineTo(-w * .3, h / 2 - 22 * o); c.lineTo(-w * .46, h / 2 - 22 * o); c.closePath(); c.fill();
    c.restore();
  }
  var logo0 = null;
  function logoTuval(w, h, p) {   // gölgeli başlık bir kez hazırlanır (her karede bulanıklık hesaplanmasın)
    if (logo0 && logo0.w === w) return logo0; var t = tuval(w + 60 * p, h + 60 * p), c = t.getContext('2d'); t.w = w;
    c.shadowColor = 'rgba(25,6,0,.55)'; c.shadowBlur = 14 * p; c.shadowOffsetY = 7 * p; c.drawImage(R.logo, (t.width - w) / 2, (t.height - h) / 2, w, h); return (logo0 = t);
  }
  var basili = null, gecis = null;
  function aciNe(bir, z, g) {   // kanat açısı: hep aralık, sırayla biraz daha açılır (merak ettirir)
    // İlk açılışta kanatlar bir kez açılır ve pervazın içine girer; sonra içerideki makineyi hiç örtmezler.
    var a = 1.55, q = ilk ? z - ilk - (bir ? .25 : .55) : 9; if (q < 1.3) a = .12 + (a - .12) * ara(q, 0, 1.2);

    return a;
  }
  function sahne(c, ew, eh, z, g) {
    if (!statik || statik.ew !== ew || statik.eh !== eh || statik.surum !== BT.surum) statik = statikCiz(ew, eh);
    var L = statik.L; c.drawImage(statik, 0, 0);
    // ışık dizisinin yavaş kırpışması
    telIsik(ew, eh, L).forEach(function (q, i) { var a = .5 + .5 * sin(z * 1.1 + i * 1.7); if (a > .55) isik(c, q[0], q[1] + 7 * L.dpr, 30 * L.dpr, TEL[BT.al('kp_isik') ? 0 : q[2]], .5 * (a - .55)); });
    [1, 0].forEach(function (b) {
      var q = b ? L.bir : L.iki, bas = basili === (b ? 'bir' : 'iki') ? 1.025 : 1;
      c.save(); c.translate(q.x, L.yer); c.scale(L.k, L.k); c._ol = L.k; c.lineJoin = 'round'; if (bas > 1) isik(c, 0, -220, 330, '255,236,170', .5);
      c.save(); c.clip(yol(KEMER)); var bv = dunyaVar(b); if (b) (bv ? boyaBir : dunyaBir)(c, z + 1.2); else (bv ? boyaIki : dunyaIki)(c, z); c.restore();
      var ka = aciNe(b, z, g); if (!bv) kanatlar(c, b, ka < 1.5 ? ka : 1.93); else if (ka < 1.54) { c.save(); c.globalAlpha = 1 - ara(ka, 1.3, 1.53); kanatlar(c, b, ka); c.restore(); } rozet(c, b, z); c._ol = 1; c.restore();
    });
    // Feza: masanın arkasında; nefes alır, arada hafifçe zıplar
    if (hazir(R.feza)) {
      var fw = L.fw, o = fw / 496, fh = 467 * o, q = z % 6.5, zip = q < .7 ? sin(q / .7 * Math.PI) * 15 * o : 0, n = 1 + .009 * sin(z * 2);
      c.save(); c.beginPath(); c.rect(0, 0, ew, L.masa + 1); c.clip(); c.translate(ew / 2 + fw * .0, L.masa + 40 * o - zip); c.rotate(.012 * sin(z * 1.1)); c.scale(1, n); c.drawImage(R.feza, -fw / 2, -fh, fw, fh); c.restore();
    }
    // başlık: arkasında ağır dönen dişliler
    if (hazir(R.logo)) {
      var lw = L.lw, lh = lw * R.logo.naturalHeight / R.logo.naturalWidth, ly = L.ly;
      cark(c, ew / 2, ly, lw * .175, 12, z * .22, true); cark(c, ew / 2 - lw * .47, ly + lh * .2, lw * .07, 9, -z * .4); cark(c, ew / 2 + lw * .47, ly - lh * .16, lw * .065, 9, -z * .4);
      c.save(); c.translate(ew / 2, ly); c.rotate(.008 * sin(z * .9)); var lt = logoTuval(lw, lh, L.dpr); c.drawImage(lt, -lt.width / 2, -lt.height / 2); c.restore();
      [[-.4, -.3], [-.07, -.36], [.2, -.4], [.43, -.12], [-.22, .25]].forEach(function (p, i) { pirilti(c, ew / 2 + p[0] * lw, ly + p[1] * lh, lw * .02 * Math.pow(max(0, sin(z * 1.5 + i * 2.3)), 8)); });
    }
    rafDugme(c, L, z, basili === 'raf' ? .95 : 1);
  }

  // ---------- geçiş: ayrı üst katman ----------
  function sorgu() {
    var s = (location.search || '').replace(/^\?/, '').split('&').filter(function (p) { return p && !/^(bolum|oto|atla|eksik|kay|raf|kapi|mfRetry)(=|$)/.test(p); });
    return s.length ? '?' + s.join('&') : '';
  }
  function gecisSil() { if (gecis) { cancelAnimationFrame(gecis.id); gecis.el.remove(); gecis = null; } }
  function gecisBasla(ad, ew, eh) {
    if (gecis) return;
    var el = tuval(ew, eh), c = el.getContext('2d'), b = ad === 'bir', L = statik.L, q = b ? L.bir : L.iki, t0 = performance.now(), sure = b ? 1.15 : 1.35;
    el.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:50;touch-action:none'; el.setAttribute('data-kapi', ad); document.body.appendChild(el);
    ['pointerdown', 'touchstart'].forEach(function (o) { el.addEventListener(o, function (e) { e.preventDefault(); e.stopPropagation(); }, { passive: false }); });
    var sus = false, cx = q.x, cy = L.yer - 215 * L.k, Z = max(ew / (250 * L.k), eh / (380 * L.k)), kal = zamanSon;
    gecis = { el: el, id: 0, ad: ad };
    function kare(simdi) {
      try {
        var t = (simdi - t0) / 1000, p = kis((t - .3) / (sure - .3), 0, 1), e = p * p * (3 - 2 * p), s = Math.pow(Z, e);
        if (t < sure + .05) {
          c.setTransform(1, 0, 0, 1, 0, 0); c.translate(cx + (ew / 2 - cx) * e, cy + (eh / 2 - cy) * e); c.scale(s, s); c.translate(-cx, -cy); sahne(c, ew, eh, kal + t, { ad: ad, t: t });
          c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ara(t, sure * .62, sure); c.fillStyle = b ? '#fff3bd' : '#d5f2ff'; c.fillRect(0, 0, ew, eh); c.globalAlpha = 1;
        }
        if (b) { el.style.opacity = 1 - ara(t, sure, sure + .35); if (t > sure + .4) return gecisSil(); }
        else if (t > sure && !sus && (t > 3.4 || !(global.SES && SES.konusuyor && SES.konusuyor()))) { sus = true; location.href = 'iki/index.html' + sorgu(); setTimeout(gecisSil, 6000); return; }
      } catch (x) { hata('KAPILAR.gecis', x); gecisSil(); if (!b) location.href = 'iki/index.html' + sorgu(); return; }
      if (gecis) gecis.id = requestAnimationFrame(kare);
    }
    gecis.id = requestAnimationFrame(kare);
  }
  global.addEventListener('pageshow', function (e) { if (e.persisted) { gecisSil(); basili = null; } });   // iPad geri dönüşünde takılı kalmasın

  var zamanSon = 0, son = null, ilk = 0, soylendi = false;
  function konus(a) { try { return global.SES && SES.konus && SES.konus(a); } catch (e) { return false; } }
  function cal(a, g) { try { global.SES && SES.cal && SES.cal(a, g); } catch (e) { } }
  function vur(x, y) {
    if (!son) return null; var L = son.L, k = L.k;
    if (abs(x - L.raf.x) < L.raf.w / 2 + 8 * L.dpr && abs(y - L.raf.y) < L.raf.h / 2 + 8 * L.dpr) return 'raf';
    if (y < L.yer + 30 * k && y > L.yer - 535 * k) { if (abs(x - L.bir.x) < 235 * k) return 'bir'; if (abs(x - L.iki.x) < 235 * k) return 'iki'; }
    return null;
  }
  global.KAPILAR = {
    ciz: function (ctx, ew, eh, zaman) {
      try {
        zamanSon = zaman || 0; ctx.save(); sahne(ctx, ew, eh, zamanSon); ctx.restore(); son = { L: statik.L, ew: ew, eh: eh };
        if (!ilk) ilk = zamanSon || .001;
        if (!soylendi && zamanSon - ilk > .8) { soylendi = true; konus('kapi_acilis'); }
      } catch (e) { hata('KAPILAR.ciz', e); try { ctx.restore(); } catch (x) { } }
    },
    dokun: function (tur, x, y) {
      if (gecis) return null; var v = vur(x, y);
      if (tur === 'bas') { basili = v; if (v) cal('tik', .5); else if (son && y > son.L.masa * .5 && konus('kapi_acilis')) soylendi = true; return null; }
      if (tur === 'surukle') { if (basili && basili !== v) basili = null; return null; }
      var r = basili && basili === v ? v : null; basili = null;
      if (r === 'bir' || r === 'iki') { soylendi = true; cal(r === 'bir' ? 'zil' : 'yay', .7); konus('kapi_' + r); gecisBasla(r, son.ew, son.eh); }
      else if (r === 'raf') cal('raf', .6);
      return r;
    },
    yer: yer, sorgu: sorgu, gecisVar: function () { return !!gecis; },
    // raf.js ile paylaşılan çizim araçları
    a: { P: P, D: D, E: E, K: K, yk: yk, dik: dik, yan: yan, top: top, isik: isik, poz: poz, yildiz: yildiz, pirilti: pirilti, cark: cark, tuval: tuval, ara: ara, kis: kis, hata: hata, konus: konus, cal: cal, masa: masaCiz, R: R, hazir: hazir, PIRINC: PIRINC, KOYU: KOYU, zil: zilCiz, cicek: cicekcik, golge: golge }
  };
})(window);
