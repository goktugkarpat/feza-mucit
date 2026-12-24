/* ATOLYE — sıcak mucit atölyesi arka planı (SPEC.md: window.ATOLYE)
   ciz(ctx, ew, eh, K, zaman): tüm ekran; pahalı kısımlar önbellek tuvalinde, her karede yalnız dişli, lamba nefesi.
   cizOn(ctx, ew, eh, K, zaman): çok hafif gün ışığı huzmesi + süzülen toz. */
(function (global) {
  'use strict';
  var MF = global.MF || { W0: 1600, H0: 1000, rnd: function (s) { s = s || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }, hata: function () {} };
  var PI = Math.PI, TAU = PI * 2;

  var onb = null;        // { anahtar, tuval, yer: yerleşim }
  var disliSpr = {};     // dişli resimleri (boyut+renk anahtarlı)
  var parlakSpr = null;  // lamba ışık halkası resmi

  function tuval(w, h) {
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c;
  }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  // ---------- yerleşim: her şey ekran pikseli ----------
  function yerlesim(ew, eh, K) {
    var s = K && K.s ? K.s : Math.min(ew / MF.W0, eh / MF.H0);
    var sx = K && K.ox != null ? K.ox : (ew - MF.W0 * s) / 2;
    var sy = K && K.oy != null ? K.oy : (eh - MF.H0 * s) / 2;
    var sw = MF.W0 * s, sh = MF.H0 * s;
    var tez = sy + sh;                       // tezgâh üst yüzü = sahne tabanı
    var U = Math.max(0.35, Math.min(ew, eh) / 1000);  // genel süs ölçeği
    var dikey = eh > ew * 1.05;
    return { s: s, sx: sx, sy: sy, sw: sw, sh: sh, tez: tez, U: U, ew: ew, eh: eh, dikey: dikey,
      kiris: Math.max(18 * U, 0.035 * eh) };
  }

  // ---------- ahşap kalas duvar ----------
  function kalasDuvar(c, x0, y0, w, h, kalasG, renkler, tohum, yatay) {
    var R = MF.rnd(tohum);
    var n = Math.ceil((yatay ? h : w) / kalasG) + 1;
    for (var i = 0; i < n; i++) {
      var a = (yatay ? y0 : x0) + i * kalasG;
      var col = renkler[Math.floor(R() * renkler.length)];
      c.fillStyle = col;
      if (yatay) c.fillRect(x0, a, w, kalasG); else c.fillRect(a, y0, kalasG, h);
      // kalas yuvarlaklığı: ortası aydınlık, kenarları loş (derinlik)
      var kg0 = yatay ? c.createLinearGradient(0, a, 0, a + kalasG) : c.createLinearGradient(a, 0, a + kalasG, 0);
      kg0.addColorStop(0, 'rgba(60,28,6,0.20)'); kg0.addColorStop(0.35, 'rgba(255,225,160,0.10)'); kg0.addColorStop(0.7, 'rgba(255,225,160,0.03)'); kg0.addColorStop(1, 'rgba(60,28,6,0.24)');
      c.fillStyle = kg0; if (yatay) c.fillRect(x0, a, w, kalasG); else c.fillRect(a, y0, kalasG, h);
      // damar çizgileri
      c.save();
      c.beginPath(); if (yatay) c.rect(x0, a, w, kalasG); else c.rect(a, y0, kalasG, h); c.clip();
      c.strokeStyle = 'rgba(110,60,20,0.16)'; c.lineWidth = Math.max(1, kalasG * 0.025);
      for (var g = 0; g < 7; g++) {
        var off = R() * kalasG, faz = R() * 10, gen = 0.6 + R() * 1.6;
        c.beginPath();
        var L = yatay ? w : h;
        for (var t = 0; t <= L; t += kalasG * 0.5) {
          var d = off + Math.sin(t / (kalasG * 3.2) + faz) * kalasG * 0.08 * gen;
          if (yatay) { if (t === 0) c.moveTo(x0 + t, a + d); else c.lineTo(x0 + t, a + d); }
          else { if (t === 0) c.moveTo(a + d, y0 + t); else c.lineTo(a + d, y0 + t); }
        }
        c.stroke();
      }
      // budak
      if (R() < 0.55) {
        var kg = Math.min(kalasG, 70);
        var bx = yatay ? x0 + R() * w : a + kalasG * (0.3 + R() * 0.4);
        var by = yatay ? a + kalasG * (0.3 + R() * 0.4) : y0 + R() * h;
        c.fillStyle = 'rgba(120,65,25,0.22)';
        c.beginPath(); c.ellipse(bx, by, kg * (yatay ? 0.22 : 0.12), kg * (yatay ? 0.12 : 0.22), 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(120,65,25,0.18)'; c.lineWidth = Math.max(1, kg * 0.03);
        c.beginPath(); c.ellipse(bx, by, kg * (yatay ? 0.34 : 0.19), kg * (yatay ? 0.2 : 0.34), 0, 0, TAU); c.stroke();
      }
      c.restore();
      // ek yeri: koyu çizgi + ışık kenarı
      c.fillStyle = 'rgba(70,35,12,0.45)';
      if (yatay) c.fillRect(x0, a, w, Math.max(1, kalasG * 0.045)); else c.fillRect(a, y0, Math.max(1, kalasG * 0.045), h);
      c.fillStyle = 'rgba(255,225,170,0.22)';
      if (yatay) c.fillRect(x0, a + kalasG * 0.045, w, Math.max(1, kalasG * 0.03)); else c.fillRect(a + kalasG * 0.045, y0, Math.max(1, kalasG * 0.03), h);
    }
  }

  // ---------- süsler (arka katman) ----------
  function pencere(c, x, y, w, h, U) {
    // çerçeve gölgesi
    c.fillStyle = 'rgba(60,30,10,0.35)'; rr(c, x + 6 * U, y + 8 * U, w, h, 10 * U); c.fill();
    // dış manzara: sıcak gökyüzü, uzak tepeler
    var g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#ffd98a'); g.addColorStop(0.55, '#ffe9b8'); g.addColorStop(1, '#f7cf86');
    c.fillStyle = g; rr(c, x, y, w, h, 10 * U); c.fill();
    c.save(); rr(c, x, y, w, h, 10 * U); c.clip();
    // güneş
    var gr = c.createRadialGradient(x + w * 0.7, y + h * 0.3, 0, x + w * 0.7, y + h * 0.3, w * 0.6);
    gr.addColorStop(0, 'rgba(255,255,235,1)'); gr.addColorStop(0.18, 'rgba(255,246,200,0.9)'); gr.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = gr; c.fillRect(x, y, w, h);
    c.fillStyle = '#e9b86e'; c.beginPath(); c.moveTo(x, y + h * 0.78);
    c.quadraticCurveTo(x + w * 0.3, y + h * 0.6, x + w * 0.6, y + h * 0.74); c.quadraticCurveTo(x + w * 0.85, y + h * 0.66, x + w, y + h * 0.72);
    c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill();
    c.fillStyle = '#c9944f'; c.beginPath(); c.moveTo(x, y + h * 0.9);
    c.quadraticCurveTo(x + w * 0.5, y + h * 0.76, x + w, y + h * 0.88); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill();
    c.restore();
    // kayıtlar (pencere kanatları)
    c.strokeStyle = '#7a4a22'; c.lineWidth = 9 * U; c.lineJoin = 'round';
    rr(c, x, y, w, h, 10 * U); c.stroke();
    c.lineWidth = 6 * U;
    c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * 0.45); c.lineTo(x + w, y + h * 0.45); c.stroke();
    c.strokeStyle = 'rgba(255,230,180,0.5)'; c.lineWidth = 2 * U;
    rr(c, x + 5 * U, y + 5 * U, w - 10 * U, h - 10 * U, 7 * U); c.stroke();
    // pervaz
    c.fillStyle = '#9a6332'; rr(c, x - 14 * U, y + h - 2 * U, w + 28 * U, 16 * U, 5 * U); c.fill();
    c.fillStyle = 'rgba(255,220,160,0.45)'; c.fillRect(x - 12 * U, y + h - 1 * U, w + 24 * U, 3 * U);
    // pervazda saksı (küçük yeşil bitki)
    var px = x + w * 0.78, py = y + h - 2 * U;
    c.fillStyle = '#5f9a4a';
    for (var i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(px + i * 7 * U, py - 22 * U - Math.abs(i) * -3 * U, 6 * U, 14 * U, i * 0.35, 0, TAU); c.fill(); }
    c.fillStyle = '#c8643a'; c.beginPath(); c.moveTo(px - 14 * U, py - 16 * U); c.lineTo(px + 14 * U, py - 16 * U); c.lineTo(px + 10 * U, py); c.lineTo(px - 10 * U, py); c.fill();
  }

  function raf(c, x, y, w, U) {
    // konsol destekleri
    c.fillStyle = '#6e4220';
    [x + w * 0.12, x + w * 0.88].forEach(function (bx) {
      c.beginPath(); c.moveTo(bx - 4 * U, y); c.lineTo(bx + 4 * U, y); c.lineTo(bx + 4 * U, y + 26 * U); c.lineTo(bx - 4 * U, y + 8 * U); c.fill();
    });
    c.fillStyle = 'rgba(50,25,8,0.3)'; c.fillRect(x + 4 * U, y + 12 * U, w, 8 * U);
    c.fillStyle = '#a8703a'; rr(c, x, y, w, 12 * U, 3 * U); c.fill();
    c.fillStyle = '#c98c4e'; c.fillRect(x + 2 * U, y + 1 * U, w - 4 * U, 3 * U);
  }

  function kavanoz(c, x, y, w, h, U, icerik, R) {
    // y = taban; içerik: 'vida','yay','somun','bilye'
    var top = y - h;
    c.save();
    rr(c, x, top + h * 0.12, w, h * 0.88, w * 0.18); c.clip();
    c.fillStyle = 'rgba(220,240,235,0.35)'; c.fillRect(x, top, w, h);
    var dolu = 0.45 + R() * 0.3, iy = y - h * dolu;
    if (icerik === 'bilye') {
      var renk = ['#e2574c', '#4a90d9', '#f2c14e', '#6cbf5b', '#b067c9'];
      for (var k = 0; k < 14; k++) {
        c.fillStyle = renk[k % renk.length]; c.beginPath();
        c.arc(x + w * (0.15 + R() * 0.7), y - 4 * U - R() * (h * dolu - 6 * U), w * 0.12, 0, TAU); c.fill();
      }
    } else {
      c.fillStyle = icerik === 'yay' ? '#8e9aa0' : icerik === 'somun' ? '#b08d4a' : '#a7a9a3';
      c.fillRect(x, iy, w, h);
      c.strokeStyle = icerik === 'somun' ? '#7d5f2a' : '#6a7074'; c.lineWidth = 2 * U;
      for (var j = 0; j < 12; j++) {
        var ax = x + R() * w, ay = iy + R() * (y - iy), an = R() * PI;
        c.beginPath();
        if (icerik === 'yay') { for (var q = 0; q < 5; q++) c.ellipse(ax + q * 3 * U * Math.cos(an), ay + q * 3 * U * Math.sin(an), 3 * U, 1.5 * U, an + PI / 2, 0, TAU); }
        else if (icerik === 'somun') { c.arc(ax, ay, 3 * U, 0, TAU); }
        else { c.moveTo(ax, ay); c.lineTo(ax + Math.cos(an) * 9 * U, ay + Math.sin(an) * 9 * U); }
        c.stroke();
      }
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x, iy, w, 2 * U);
    }
    c.restore();
    // cam kontur + parlaklık
    c.strokeStyle = 'rgba(90,70,50,0.55)'; c.lineWidth = 2.5 * U;
    rr(c, x, top + h * 0.12, w, h * 0.88, w * 0.18); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; rr(c, x + w * 0.14, top + h * 0.24, w * 0.1, h * 0.55, w * 0.05); c.fill();
    // kapak
    c.fillStyle = ['#c0392b', '#d98e2b', '#3f7fbf', '#4f9a4a'][Math.floor(R() * 4)];
    rr(c, x - w * 0.04, top, w * 1.08, h * 0.15, 3 * U); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x, top + h * 0.03, w, h * 0.03);
  }

  function kitaplar(c, x, y, w, U, R) {
    // raf üstünde yan yana/üst üste kitap yığını (y = raf yüzü)
    var renk = ['#b8453a', '#3f6fa8', '#5d8f4a', '#d49a2e', '#7b4f9a'];
    var kx = x, n = 3 + (R() * 1.5 | 0), i;
    for (i = 0; i < n; i++) {
      var bw = Math.max(3, w / (n + 0.6)) * (0.8 + R() * 0.35), bh = w * (0.8 + R() * 0.5), cl = renk[(R() * renk.length) | 0];
      var g = c.createLinearGradient(kx, 0, kx + bw, 0); g.addColorStop(0, cl); g.addColorStop(0.5, cl); g.addColorStop(1, 'rgba(0,0,0,0.35)');
      c.fillStyle = cl; rr(c, kx, y - bh, bw, bh, 1.5 * U); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(kx + bw * 0.12, y - bh + bh * 0.12, bw * 0.12, bh * 0.76);
      c.fillStyle = 'rgba(255,235,180,0.6)'; c.fillRect(kx, y - bh * 0.78, bw, Math.max(1, 2 * U)); c.fillRect(kx, y - bh * 0.22, bw, Math.max(1, 2 * U));
      c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(kx + bw * 0.8, y - bh, bw * 0.2, bh);
      kx += bw + 0.6 * U;
    }
  }
  function saksi(c, x, y, w, U, R) {
    // x = orta, y = raf yüzü; küçük kil saksıda yaprak ve çiçek
    c.fillStyle = '#c8643a'; c.beginPath(); c.moveTo(x - w * 0.5, y - w * 0.62); c.lineTo(x + w * 0.5, y - w * 0.62); c.lineTo(x + w * 0.36, y); c.lineTo(x - w * 0.36, y); c.closePath(); c.fill();
    c.fillStyle = '#e07a48'; c.fillRect(x - w * 0.54, y - w * 0.72, w * 1.08, w * 0.16);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x - w * 0.46, y - w * 0.68, w * 0.4, w * 0.04);
    c.fillStyle = '#4e9a46';
    for (var i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(x + i * w * 0.2, y - w * 0.72 - w * (0.38 - Math.abs(i) * 0.06), w * 0.1, w * 0.34, i * 0.4, 0, TAU); c.fill(); }
    c.fillStyle = '#e8566a'; c.beginPath(); c.arc(x + w * 0.05, y - w * 1.28, w * 0.16, 0, TAU); c.fill();
    c.fillStyle = '#ffd86a'; c.beginPath(); c.arc(x + w * 0.05, y - w * 1.28, w * 0.07, 0, TAU); c.fill();
  }
  function fincan(c, x, y, w, U) {
    // x = orta; emaye bardak
    c.fillStyle = '#3f7fbf'; rr(c, x - w * 0.4, y - w * 0.8, w * 0.8, w * 0.8, w * 0.1); c.fill();
    c.strokeStyle = '#3f7fbf'; c.lineWidth = w * 0.12; c.beginPath(); c.arc(x + w * 0.42, y - w * 0.42, w * 0.2, -1.4, 1.4); c.stroke();
    c.fillStyle = '#f5f0e0'; c.fillRect(x - w * 0.4, y - w * 0.8, w * 0.8, w * 0.1);
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x - w * 0.3, y - w * 0.66, w * 0.1, w * 0.5);
    c.fillStyle = 'rgba(120,70,30,0.9)'; c.beginPath(); c.ellipse(x, y - w * 0.8, w * 0.36, w * 0.06, 0, 0, TAU); c.fill();
  }
  function sise(c, x, y, w, U) {
    // x = orta; yeşil cam şişe (mantar tıpalı)
    var h = w * 1.9;
    c.fillStyle = 'rgba(70,150,110,0.85)'; rr(c, x - w * 0.5, y - h * 0.62, w, h * 0.62, w * 0.22); c.fill();
    c.fillRect(x - w * 0.18, y - h, w * 0.36, h * 0.42);
    c.fillStyle = '#c99a62'; c.fillRect(x - w * 0.2, y - h * 1.07, w * 0.4, h * 0.09);
    c.fillStyle = 'rgba(255,255,255,0.4)'; rr(c, x - w * 0.34, y - h * 0.55, w * 0.12, h * 0.4, w * 0.05); c.fill();
    c.fillStyle = 'rgba(255,240,200,0.8)'; c.fillRect(x - w * 0.5, y - h * 0.32, w, h * 0.16);
  }

  function saat(c, x, y, r, U) {
    // çalar saat: iki zil, ayaklar
    c.fillStyle = '#b8862e';
    [-1, 1].forEach(function (k) {
      c.beginPath(); c.arc(x + k * r * 0.62, y - r * 0.86, r * 0.34, PI, 0); c.fill();
      c.fillRect(x + k * r * 0.62 - r * 0.05, y - r * 0.9, r * 0.1, r * 0.2);
    });
    c.fillStyle = '#8a5a22'; c.fillRect(x - r * 0.06, y - r * 1.2, r * 0.12, r * 0.25);
    c.strokeStyle = '#7a4a22'; c.lineWidth = r * 0.1; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - r * 0.55, y + r * 0.75); c.lineTo(x - r * 0.75, y + r * 1.05); c.moveTo(x + r * 0.55, y + r * 0.75); c.lineTo(x + r * 0.75, y + r * 1.05); c.stroke();
    var g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#f2c25a'); g.addColorStop(1, '#b77d22');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(x, y, r * 0.8, 0, TAU); c.fill();
    c.fillStyle = '#7a4a22';
    for (var i = 0; i < 12; i++) { var a = i / 12 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66, r * (i % 3 === 0 ? 0.07 : 0.04), 0, TAU); c.fill(); }
  }

  function aletPanosu(c, x, y, w, h, U) {
    // küçük delikli pano + asılı aletler (çekiç, anahtar, pense)
    c.fillStyle = 'rgba(50,25,8,0.3)'; rr(c, x + 6 * U, y + 8 * U, w, h, 8 * U); c.fill();
    c.fillStyle = '#c99a62'; rr(c, x, y, w, h, 8 * U); c.fill();
    c.strokeStyle = '#8a5a2c'; c.lineWidth = 5 * U; rr(c, x, y, w, h, 8 * U); c.stroke();
    c.fillStyle = 'rgba(90,50,20,0.35)';
    var ad = 16 * U;
    for (var yy = y + ad; yy < y + h - 4 * U; yy += ad) for (var xx = x + ad; xx < x + w - 4 * U; xx += ad) { c.beginPath(); c.arc(xx, yy, 1.8 * U, 0, TAU); c.fill(); }
    var koyu = '#5b3a22', metal = '#8f9aa1', metalA = '#c3ccd1', tahta = '#b5763a';
    c.lineCap = 'round'; c.lineJoin = 'round';
    // çekiç
    var cx = x + w * 0.2, cy = y + h * 0.18;
    c.fillStyle = tahta; rr(c, cx - 5 * U, cy, 10 * U, h * 0.62, 4 * U); c.fill();
    c.fillStyle = metal; rr(c, cx - 22 * U, cy - 8 * U, 44 * U, 18 * U, 4 * U); c.fill();
    c.fillStyle = metalA; c.fillRect(cx - 20 * U, cy - 6 * U, 40 * U, 4 * U);
    // anahtar (İngiliz anahtarı)
    var ax = x + w * 0.5, ay = y + h * 0.14, L = h * 0.7;
    c.strokeStyle = metal; c.lineWidth = 11 * U; c.beginPath(); c.moveTo(ax, ay + 14 * U); c.lineTo(ax, ay + L - 14 * U); c.stroke();
    c.fillStyle = metal;
    c.beginPath(); c.arc(ax, ay + 10 * U, 15 * U, 0, TAU); c.fill();
    c.beginPath(); c.arc(ax, ay + L - 12 * U, 13 * U, 0, TAU); c.fill();
    c.fillStyle = '#c99a62'; c.fillRect(ax - 6 * U, ay - 8 * U, 12 * U, 18 * U);
    c.beginPath(); c.arc(ax, ay + L - 12 * U, 6 * U, 0, TAU); c.fill();
    c.strokeStyle = metalA; c.lineWidth = 3 * U; c.beginPath(); c.moveTo(ax - 3 * U, ay + 20 * U); c.lineTo(ax - 3 * U, ay + L - 26 * U); c.stroke();
    // pense
    var px = x + w * 0.8, py = y + h * 0.16;
    c.fillStyle = '#d0533e';
    c.save(); c.translate(px, py + h * 0.3);
    [-1, 1].forEach(function (k) {
      c.save(); c.rotate(k * 0.12);
      rr(c, -5 * U + k * 6 * U, 0, 10 * U, h * 0.42, 5 * U); c.fill();
      c.restore();
    });
    c.fillStyle = metal;
    c.beginPath(); c.moveTo(-9 * U, 2 * U); c.lineTo(-3 * U, -h * 0.26); c.lineTo(3 * U, -h * 0.26); c.lineTo(9 * U, 2 * U); c.fill();
    c.fillStyle = koyu; c.beginPath(); c.arc(0, 0, 4 * U, 0, TAU); c.fill();
    c.restore();
  }

  function planlar(c, x, y, w, h, U) {
    // köşede iğneli mavi plan kâğıtları
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-0.06);
    c.fillStyle = 'rgba(50,25,8,0.3)'; c.fillRect(-w / 2 + 6 * U, -h / 2 + 8 * U, w, h);
    c.fillStyle = '#f3e6c8'; c.fillRect(-w / 2 - 10 * U, -h / 2 + 12 * U, w, h);
    c.fillStyle = '#4d79a8'; c.fillRect(-w / 2, -h / 2, w, h);
    c.strokeStyle = 'rgba(230,240,255,0.25)'; c.lineWidth = 1 * U;
    for (var gx = -w / 2; gx <= w / 2; gx += 14 * U) { c.beginPath(); c.moveTo(gx, -h / 2); c.lineTo(gx, h / 2); c.stroke(); }
    for (var gy = -h / 2; gy <= h / 2; gy += 14 * U) { c.beginPath(); c.moveTo(-w / 2, gy); c.lineTo(w / 2, gy); c.stroke(); }
    c.strokeStyle = 'rgba(240,248,255,0.85)'; c.lineWidth = 2.5 * U;
    // basit makine çizimi: rampa, top, dişli
    c.beginPath(); c.moveTo(-w * 0.38, -h * 0.2); c.lineTo(w * 0.05, h * 0.2); c.lineTo(w * 0.38, h * 0.2); c.stroke();
    c.beginPath(); c.arc(-w * 0.3, -h * 0.3, h * 0.08, 0, TAU); c.stroke();
    c.beginPath(); c.arc(w * 0.22, -h * 0.15, h * 0.15, 0, TAU); c.stroke();
    for (var i = 0; i < 8; i++) { var a = i / 8 * TAU; c.beginPath(); c.moveTo(w * 0.22 + Math.cos(a) * h * 0.15, -h * 0.15 + Math.sin(a) * h * 0.15); c.lineTo(w * 0.22 + Math.cos(a) * h * 0.2, -h * 0.15 + Math.sin(a) * h * 0.2); c.stroke(); }
    c.fillStyle = '#d94a3a'; c.beginPath(); c.arc(0, -h / 2 + 6 * U, 5 * U, 0, TAU); c.fill();
    c.restore();
  }

  // ---------- 3. tur: şerit süsleri (genişliğe göre ölçekli) ----------
  function aletPano2(c, x, y, w, h, U) {
    var f = w / 100;
    c.fillStyle = 'rgba(50,25,8,0.32)'; rr(c, x + 4 * f, y + 6 * f, w, h, 6 * f); c.fill();
    var bg = c.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, '#d2a36a'); bg.addColorStop(1, '#bf8d55');
    c.fillStyle = bg; rr(c, x, y, w, h, 6 * f); c.fill();
    c.strokeStyle = '#7e4f26'; c.lineWidth = 4 * f; rr(c, x, y, w, h, 6 * f); c.stroke();
    c.fillStyle = 'rgba(90,50,20,0.38)';
    var ad = 11 * f;
    for (var yy = y + ad * 0.8; yy < y + h - 3 * f; yy += ad) for (var xx = x + ad * 0.8; xx < x + w - 3 * f; xx += ad) { c.beginPath(); c.arc(xx, yy, 1.3 * f, 0, TAU); c.fill(); }
    var metal = '#8f9aa1', metalA = '#d3dade', koyu = '#4a2f1a';
    c.lineCap = 'round'; c.lineJoin = 'round';
    function civi(px, py) { c.fillStyle = koyu; c.beginPath(); c.arc(px, py, 2.2 * f, 0, TAU); c.fill(); }
    // çekiç
    var cx = x + w * 0.2, cy = y + h * 0.17;
    c.fillStyle = 'rgba(40,20,5,0.25)'; rr(c, cx - 3 * f, cy + 3 * f, 9 * f, h * 0.62, 4 * f); c.fill();
    var hg = c.createLinearGradient(cx - 4 * f, 0, cx + 4 * f, 0); hg.addColorStop(0, '#c2843f'); hg.addColorStop(1, '#8e5a26');
    c.fillStyle = hg; rr(c, cx - 4 * f, cy, 8 * f, h * 0.62, 4 * f); c.fill();
    c.fillStyle = metal; rr(c, cx - 14 * f, cy - 6 * f, 28 * f, 12 * f, 3 * f); c.fill();
    c.fillStyle = metalA; c.fillRect(cx - 12 * f, cy - 5 * f, 24 * f, 3 * f);
    civi(cx, cy + 9 * f);
    // İngiliz anahtarı
    var ax = x + w * 0.5, ay = y + h * 0.14, L = h * 0.72;
    c.strokeStyle = 'rgba(40,20,5,0.25)'; c.lineWidth = 7 * f; c.beginPath(); c.moveTo(ax + 3 * f, ay + 13 * f); c.lineTo(ax + 3 * f, ay + L - 9 * f); c.stroke();
    c.strokeStyle = metal; c.lineWidth = 7 * f; c.beginPath(); c.moveTo(ax, ay + 10 * f); c.lineTo(ax, ay + L - 12 * f); c.stroke();
    c.fillStyle = metal; c.beginPath(); c.arc(ax, ay + 7 * f, 10 * f, 0, TAU); c.fill();
    c.beginPath(); c.arc(ax, ay + L - 9 * f, 8 * f, 0, TAU); c.fill();
    c.fillStyle = '#c99c64'; c.fillRect(ax - 4 * f, ay - 4 * f, 8 * f, 12 * f);
    c.beginPath(); c.arc(ax, ay + L - 9 * f, 3.5 * f, 0, TAU); c.fill();
    c.strokeStyle = metalA; c.lineWidth = 2 * f; c.beginPath(); c.moveTo(ax - 2 * f, ay + 18 * f); c.lineTo(ax - 2 * f, ay + L - 20 * f); c.stroke();
    // tornavida
    var tx = x + w * 0.8, ty = y + h * 0.15;
    civi(tx, ty - 3 * f);
    c.fillStyle = '#d0533e'; rr(c, tx - 5.5 * f, ty, 11 * f, h * 0.3, 5 * f); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, tx - 3.5 * f, ty + 3 * f, 2.5 * f, h * 0.24, 1.2 * f); c.fill();
    c.strokeStyle = metal; c.lineWidth = 3.2 * f; c.beginPath(); c.moveTo(tx, ty + h * 0.3); c.lineTo(tx, ty + h * 0.72); c.stroke();
    c.fillStyle = metal; c.fillRect(tx - 2.6 * f, ty + h * 0.72 - 1 * f, 5.2 * f, 4 * f);
  }

  function gosterge(c, x, y, r) {
    c.fillStyle = 'rgba(40,20,5,0.3)'; c.beginPath(); c.arc(x + r * 0.12, y + r * 0.16, r * 1.05, 0, TAU); c.fill();
    var g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#f6d27a'); g.addColorStop(1, '#9a6a1e');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = '#fbf1d8'; c.beginPath(); c.arc(x, y, r * 0.78, 0, TAU); c.fill();
    c.strokeStyle = '#7a4a22'; c.lineWidth = Math.max(1, r * 0.06);
    for (var i = 0; i <= 8; i++) { var a = PI * 0.75 + i / 8 * PI * 1.5; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); c.lineTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); c.stroke(); }
    c.strokeStyle = '#6cbf5b'; c.lineWidth = r * 0.1; c.beginPath(); c.arc(x, y, r * 0.66, PI * 1.9, PI * 2.25); c.stroke();
    c.strokeStyle = '#c0392b'; c.lineWidth = Math.max(1.5, r * 0.09); c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(-0.5) * r * 0.58, y + Math.sin(-0.5) * r * 0.58); c.stroke();
    c.fillStyle = '#5a3812'; c.beginPath(); c.arc(x, y, r * 0.1, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.35, r * 0.25, r * 0.12, -0.6, 0, TAU); c.fill();
  }

  function boru(c, x0, x1, y, d, U) {
    // pirinç boru, kelepçeler ve ek yerleri
    c.fillStyle = 'rgba(40,20,5,0.3)'; c.fillRect(x0, y + d * 0.35, x1 - x0, d * 0.7);
    var g = c.createLinearGradient(0, y - d / 2, 0, y + d / 2);
    g.addColorStop(0, '#f5d488'); g.addColorStop(0.35, '#d9a648'); g.addColorStop(1, '#8a5c1c');
    c.fillStyle = g; c.fillRect(x0, y - d / 2, x1 - x0, d);
    for (var x = x0 + 90 * U; x < x1 - 20 * U; x += 190 * U) {
      c.fillStyle = '#6e4a1c'; c.fillRect(x - 3 * U, y - d * 0.5 - 9 * U, 6 * U, 10 * U);
      var g2 = c.createLinearGradient(0, y - d * 0.7, 0, y + d * 0.7);
      g2.addColorStop(0, '#f8dc96'); g2.addColorStop(1, '#93621f');
      c.fillStyle = g2; rr(c, x - 6 * U, y - d * 0.68, 12 * U, d * 1.36, 3 * U); c.fill();
      c.fillStyle = '#5a3812'; c.beginPath(); c.arc(x, y - d * 0.42, 1.6 * U, 0, TAU); c.arc(x, y + d * 0.42, 1.6 * U, 0, TAU); c.fill();
    }
  }

  function ucak(c, x, y, s, ipY) {
    // tavandan iple asılı tahta çift kanatlı model uçak (sağa bakar)
    c.strokeStyle = 'rgba(70,40,15,0.7)'; c.lineWidth = Math.max(1, s * 0.03);
    c.beginPath(); c.moveTo(x - s * 0.3, ipY); c.lineTo(x - s * 0.1, y - s * 0.22); c.moveTo(x + s * 0.3, ipY); c.lineTo(x + s * 0.1, y - s * 0.22); c.stroke();
    c.save(); c.translate(x, y); c.rotate(-0.06);
    c.fillStyle = 'rgba(40,20,5,0.18)'; c.beginPath(); c.ellipse(s * 0.06, s * 0.5, s * 0.5, s * 0.06, 0, 0, TAU); c.fill();
    // arka kanat (koyu), kuyruk
    c.fillStyle = '#b0402f'; rr(c, -s * 0.42, -s * 0.2, s * 0.6, s * 0.07, s * 0.03); c.fill();
    c.fillStyle = '#c8553e'; c.beginPath(); c.moveTo(-s * 0.5, -s * 0.02); c.lineTo(-s * 0.58, -s * 0.24); c.lineTo(-s * 0.46, -s * 0.22); c.lineTo(-s * 0.36, -s * 0.03); c.fill();
    // gövde
    var g = c.createLinearGradient(0, -s * 0.12, 0, s * 0.1); g.addColorStop(0, '#f0c27a'); g.addColorStop(1, '#b97a36');
    c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.55, -s * 0.03); c.quadraticCurveTo(-s * 0.1, -s * 0.16, s * 0.36, -s * 0.09);
    c.lineTo(s * 0.38, s * 0.07); c.quadraticCurveTo(-s * 0.1, s * 0.1, -s * 0.55, s * 0.01); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(90,45,15,0.6)'; c.lineWidth = Math.max(1, s * 0.02); c.stroke();
    // pilot yeri
    c.fillStyle = '#6b3d1c'; c.beginPath(); c.ellipse(-s * 0.02, -s * 0.11, s * 0.08, s * 0.035, 0, PI, 0); c.fill();
    // dikmeler + kanatlar
    c.strokeStyle = '#7a4a22'; c.lineWidth = Math.max(1, s * 0.025);
    c.beginPath(); c.moveTo(-s * 0.1, -s * 0.2); c.lineTo(-s * 0.1, s * 0.12); c.moveTo(s * 0.16, -s * 0.2); c.lineTo(s * 0.16, s * 0.12); c.stroke();
    c.fillStyle = '#e2574c'; rr(c, -s * 0.24, -s * 0.25, s * 0.56, s * 0.07, s * 0.035); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-s * 0.2, -s * 0.245, s * 0.48, s * 0.015);
    c.fillStyle = '#e2574c'; rr(c, -s * 0.24, s * 0.1, s * 0.56, s * 0.07, s * 0.035); c.fill();
    // tekerler
    c.strokeStyle = '#7a4a22'; c.beginPath(); c.moveTo(s * 0.1, s * 0.07); c.lineTo(s * 0.12, s * 0.22); c.stroke();
    c.fillStyle = '#3d2a1c'; c.beginPath(); c.arc(s * 0.12, s * 0.24, s * 0.05, 0, TAU); c.fill();
    c.fillStyle = '#c3ccd1'; c.beginPath(); c.arc(s * 0.12, s * 0.24, s * 0.02, 0, TAU); c.fill();
    // pervane
    c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(s * 0.4, -s * 0.01, s * 0.04, 0, TAU); c.fill();
    c.fillStyle = 'rgba(120,70,30,0.85)'; rr(c, s * 0.42, -s * 0.2, s * 0.03, s * 0.38, s * 0.015); c.fill();
    c.restore();
  }

  // ---------- dişli resmi ----------
  function disliResim(r, dis, renk1, renk2) {
    var k = Math.round(r) + '_' + dis + renk1;
    if (disliSpr[k]) return disliSpr[k];
    var m = Math.ceil(r * 1.25), cv = tuval(m * 2, m * 2), c = cv.getContext('2d');
    c.translate(m, m);
    var ri = r * 0.86, ro = r * 1.12;
    c.beginPath();
    for (var i = 0; i < dis; i++) {
      var a0 = i / dis * TAU, d = TAU / dis;
      c.lineTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
      c.lineTo(Math.cos(a0 + d * 0.18) * ro, Math.sin(a0 + d * 0.18) * ro);
      c.lineTo(Math.cos(a0 + d * 0.48) * ro, Math.sin(a0 + d * 0.48) * ro);
      c.lineTo(Math.cos(a0 + d * 0.62) * ri, Math.sin(a0 + d * 0.62) * ri);
    }
    c.closePath();
    var g = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, ro);
    g.addColorStop(0, renk1); g.addColorStop(1, renk2);
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(80,45,10,0.7)'; c.lineWidth = Math.max(1.5, r * 0.06); c.lineJoin = 'round'; c.stroke();
    // kollar ve göbek
    c.globalCompositeOperation = 'destination-out';
    for (var j = 0; j < 4; j++) {
      c.beginPath(); c.arc(Math.cos(j * PI / 2 + PI / 4) * r * 0.48, Math.sin(j * PI / 2 + PI / 4) * r * 0.48, r * 0.2, 0, TAU); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = 'rgba(255,240,190,0.55)'; c.lineWidth = Math.max(1, r * 0.05);
    c.beginPath(); c.arc(0, 0, r * 0.74, PI * 1.05, PI * 1.6); c.stroke();
    c.fillStyle = renk2; c.beginPath(); c.arc(0, 0, r * 0.2, 0, TAU); c.fill();
    c.fillStyle = '#5a3812'; c.beginPath(); c.arc(0, 0, r * 0.08, 0, TAU); c.fill();
    return (disliSpr[k] = cv);
  }

  function parlakResim() {
    if (parlakSpr) return parlakSpr;
    var n = 256, cv = tuval(n, n), c = cv.getContext('2d');
    var g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(255,232,160,0.85)'); g.addColorStop(0.25, 'rgba(255,210,120,0.38)'); g.addColorStop(0.6, 'rgba(255,195,100,0.1)'); g.addColorStop(1, 'rgba(255,190,100,0)');
    c.fillStyle = g; c.fillRect(0, 0, n, n);
    return (parlakSpr = cv);
  }

  // ---------- lamba ışık konisi (önbellek resmi; yukarıda dar, aşağıda geniş, yumuşak kenar) ----------
  var koniSpr = null;
  function koniResim() {
    if (koniSpr) return koniSpr;
    var w = 200, h = 300, cv = tuval(w, h), c = cv.getContext('2d');
    for (var k = 0; k < 6; k++) {               // iç içe daralan koniler → kenarlar yumuşak
      var f = 1 - k * 0.14;
      var g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(255,214,140,0.22)'); g.addColorStop(0.35, 'rgba(255,205,130,0.09)'); g.addColorStop(1, 'rgba(255,200,120,0)');
      c.fillStyle = g; c.beginPath();
      c.moveTo(w / 2 - 14 * f, 0); c.lineTo(w / 2 + 14 * f, 0); c.lineTo(w / 2 + w / 2 * f, h); c.lineTo(w / 2 - w / 2 * f, h); c.closePath(); c.fill();
    }
    return (koniSpr = cv);
  }

  // ---------- konumlar ----------
  function konumlar(Y) {
    var ew = Y.ew, U = Y.U, tez = Y.tez, k = Y.kiris;
    var duvarUst = k * 1.5;
    var o = {};
    // pano = sahne dikdörtgeninin TAMAMI (ekranda)
    o.pano = { x: Math.max(0, Y.sx), y: Math.max(0, Y.sy), r: Math.min(ew, Y.sx + Y.sw) };
    o.pano.w = o.pano.r - o.pano.x; o.pano.h = tez - o.pano.y;
    var P = o.pano, kenar = 16 * U;                 // pano çerçevesi + boşluk
    var solW = P.x - 48 * U, sagX = P.r + 48 * U, sagW = ew - sagX, ustY = duvarUst + 8 * U, ustH = P.y - kenar - ustY;
    o.pencere = null; o.plan = null; o.alet = null; o.raflar = []; o.saat = null; o.disliler = []; o.lambalar = [];
    o.boru = null; o.gostergeler = []; o.ucak = null;
    var altH = tez - ustY;
    if (solW >= 56 * U) {                           // sol şerit: pencere (gün ışığı), mavi plan, alet panosu, dişliler
      var w = Math.min(solW * 0.84, 230 * U), cx = solW / 2 + 2 * U;
      var y0 = ustY + Math.max(46 * U, altH * 0.07), dr = Math.min(24 * U, w * 0.24), dis = tez - dr * 1.7;
      var bos = dis - dr * 1.5 - y0;                // dişlilere kadar kullanılabilir yükseklik
      var ph = Math.min(w * 1.45, bos * 0.36), plh = w * 0.68, ah = w * 1.12, ara = 0;
      var top = ph + plh + ah;
      if (top > bos * 0.9) { ah = 0; top = ph + plh; }
      ara = Math.max(10 * U, (bos - top) / (ah ? 3.2 : 2.4));
      o.pencere = { x: cx - w / 2, y: y0, w: w, h: ph };
      var py = y0 + ph + ara * 1.1;
      o.plan = { x: cx - w * 0.47, y: py, w: w * 0.94, h: plh };
      if (ah) o.alet = { x: cx - w / 2, y: py + plh + ara, w: w, h: ah };
      o.disliler.push({ x: cx - dr * 0.9, y: dis, r: dr, dis: 10, hiz: -0.18 });
      o.disliler.push({ x: cx - dr * 0.9 + dr * 1.95, y: dis - dr * 0.4, r: dr * 0.75, dis: 8, hiz: 0.18 * 10 / 8 });
    }
    if (sagW >= 56 * U) {                           // sağ şerit: üstte dişliler, saat ve kavanoz rafları; orta-alt SAKİN (düğmeler orada)
      var rw = Math.min(sagW * 0.86, 240 * U), rx = sagX + (sagW - rw) / 2, rcx = rx + rw / 2;
      // dişliler tavan şeridine (sağ uca) taşındı; raflar şeridin ÜST çeyreğinde kalır (ödül madalyası ve düğmeler altta okunsun)
      var sr0 = Math.min(rw * 0.2, 26 * U);
      var tavanYok = (P.y - kenar - k) <= 22 * U * 1.4;   // tavan şeridi yoksa lamba bu şeritte asılı: raflar lambanın altına
      var r1 = ustY + Math.max(sr0 * 2.6 + 18 * U, altH * 0.07) + (tavanYok ? 44 * U : 0), r2 = r1 + Math.max(60 * U, rw * 0.72);
      if (r2 > ustY + altH * 0.27) r2 = null;       // yer yoksa ikinci raf yok
      var sr = Math.min(rw * 0.2, 26 * U);
      o.raflar.push({ x: rx, y: r1, w: rw, esya: [{ t: 'saat', f: 0.3, r: sr }, { t: 'kitap', f: 0.53 }, { t: 'kavanoz', f: 0.78, ic: 'bilye' }] });
      if (r2) o.raflar.push({ x: rx, y: r2, w: rw, esya: [{ t: 'kavanoz', f: 0.2, ic: 'vida' }, { t: 'saksi', f: 0.5 }, { t: 'kavanoz', f: 0.8, ic: 'somun' }] });
    }
    if (ustH >= 120 * U && !o.pencere) {            // üst şerit (dikey): pencere, alet panosu, saat, raf, dişliler
      var th = Math.min(ustH - 20 * U, 260 * U), ty = ustY + (ustH - th) / 2;
      var w2 = Math.min(th / 1.25, ew * 0.2);
      o.pencere = { x: ew * 0.1, y: ty, w: w2, h: Math.min(th, w2 * 1.25) };
      var aw = Math.min(ew * 0.16, th * 0.78);
      o.alet = { x: ew * 0.33 - aw / 2, y: ty + (th - aw * 1.05) * 0.4, w: aw, h: aw * 1.05 };
      var rw2 = Math.min(ew * 0.34, 340 * U), rfy = ty + th * 0.82;
      var sr2 = Math.min(34 * U, th * 0.2);
      o.raflar.push({ x: ew * 0.95 - rw2, y: rfy, w: rw2, esya: [{ t: 'kavanoz', f: 0.14, ic: 'vida' }, { t: 'kavanoz', f: 0.38, ic: 'bilye' }, { t: 'kavanoz', f: 0.62, ic: 'somun' }, { t: 'kavanoz', f: 0.86, ic: 'yay' }] });
      o.raflar.push({ x: ew * 0.52 - sr2 * 1.7, y: rfy, w: sr2 * 3.4, esya: [{ t: 'saat', f: 0.5, r: sr2 }] });
      var r3 = Math.min(24 * U, th * 0.13);
      o.disliler.push({ x: ew * 0.95 - rw2 * 0.75, y: ty + r3 * 1.4, r: r3, dis: 10, hiz: 0.2 });
      o.disliler.push({ x: ew * 0.95 - rw2 * 0.75 + r3 * 1.95, y: ty + r3 * 1.4 + r3 * 0.45, r: r3 * 0.72, dis: 7, hiz: -0.2 * 10 / 7 });
      o.disliler.push({ x: ew * 0.95 - rw2 * 0.75 - r3 * 1.75, y: ty + r3 * 1.4 + r3 * 0.6, r: r3 * 0.62, dis: 6, hiz: -0.2 * 10 / 6 });
    }
    // lambalar yalnız pano dışında: üstte yer varsa üstte, yoksa yan şeritlerde
    var lr = 22 * U;
    if (P.y - kenar - k > lr * 1.4) {
      [0.2, 0.5, 0.8].forEach(function (f, i) { o.lambalar.push({ x: ew * f, y: Math.min(k + (i === 1 ? 60 : 40) * U, P.y - kenar - lr * 0.6), r: lr }); });
      // yatay: tavan şeridinde pirinç boru + göstergeler + asılı model uçak
      if (!Y.dikey && ustH >= 70 * U) {
        var bd = Math.min(12 * U, ustH * 0.1), by = P.y - kenar - Math.max(bd * 2.2, 22 * U);
        o.boru = { x0: Math.max(0, solW + 10 * U), x1: Math.min(ew, sagX - 10 * U), y: by, d: bd };
        var gr2 = Math.min(18 * U, ustH * 0.18);
        o.gostergeler.push({ x: ew * 0.64, y: by - bd * 0.5 - gr2 * 0.95, r: gr2 });
        o.gostergeler.push({ x: ew * 0.27, y: by - bd * 0.5 - gr2 * 0.95, r: gr2 * 0.8 });
        var tg = Math.min(20 * U, ustH * 0.16), tgx = Math.min(sagX - 40 * U, ew * 0.87);
        if (tgx - tg * 2.5 > ew * 0.82) {
          o.disliler.push({ x: tgx - tg * 1.1, y: by - bd * 0.5 - tg * 1.5, r: tg, dis: 10, hiz: 0.16 });
          o.disliler.push({ x: tgx - tg * 1.1 + tg * 1.95, y: by - bd * 0.5 - tg * 1.5 + tg * 0.45, r: tg * 0.72, dis: 7, hiz: -0.16 * 10 / 7 });
        }
        if (ustH >= 100 * U) {
          var us = Math.min(100 * U, ustH * 0.8);
          o.ucak = { x: ew * 0.385, y: Math.max(k * 1.5 + us * 0.4, (k * 1.5 + by - bd) / 2), s: us, ip: k * 1.5 };
        }
      }
    } else {
      // sol üstte ev düğmesi var: lamba yalnız sağ şeritte
      if (sagW >= 60 * U) o.lambalar.push({ x: sagX + sagW / 2, y: k + 40 * U, r: Math.min(lr, sagW * 0.35) });
    }
    // ışık konisi panoya yalnız biraz taşsın (oyun alanı sade kalsın)
    o.lambalar.forEach(function (l) { l.koniBoy = Math.max(4, Math.min(9, (P.y - l.y) / l.r + 2.5)); });
    return o;
  }

  // =====================================================================================
  // ATÖLYE ODALARI: fizik/sahne aynı; yalnız arka plan, ışık, dekor, süs. Oda sırası: ODALAR.
  // =====================================================================================
  // 24 Aralık: 50 bölüm, her 5 bölümde bir oda. Asıl tablolar yenipano.js'te; buradaki eski çizim yalnız tablonun dışını (dikey ekran) ve ilk anı doldurur.
  var ODALAR = ['bal', 'sera', 'deniz', 'kis', 'gece', 'orman', 'cati', 'gar', 'gokyuzu', 'altin'];
  var BENZER = { deniz: 'kis', orman: 'sera', gar: 'cati', gokyuzu: 'kis' };
  function odaNo(no) { no = Math.floor(+no) || 1; return ODALAR[Math.max(0, Math.min(ODALAR.length - 1, Math.floor((no - 1) / 5)))]; }
  var zorlaOda = null, odaSon = { ad: 'bal', t: -9 };
  function odaAdi(zaman) {
    if (zorlaOda) return zorlaOda;
    zaman = zaman || 0;
    if (zaman >= odaSon.t && zaman - odaSon.t < 0.25) return odaSon.ad;
    odaSon.t = zaman; var ad = 'bal';
    try { var mb = global.ARAYUZ && ARAYUZ.menuBolum && OYUN.durum() === 'baslik' ? ARAYUZ.menuBolum() : 0; if (mb) ad = odaNo(mb); else if (global.OYUN && OYUN.bilgi) ad = odaNo(OYUN.bilgi().bolum); } catch (e) {}
    return (odaSon.ad = ad);
  }
  // renk paletleri (bal = bugünkü değerler, AYNEN)
  var PAL = {
    bal: { duvar: ['#c98a42', '#bf803b', '#cf9249', '#c48540', '#cc8d46'], kiris: ['#8a522a', '#7d4824', '#94592e'], kirisFill: '#7a4520', uc1: '#6a3a18', uc2: '#a86b36', direk: '#9b5f2e',
      tint: 'rgba(95,45,12,0.14)', vin0: 'rgba(60,25,5,0)', vin1: 'rgba(60,25,5,0.45)', huzme: '255,236,170', huzmeOn: '255,220,150',
      panoA: '#ecc994', panoB: '#ddb27a', panoK1: '#9a5f2c', panoK2: '#c2843f', tezA: '#e8b268', tezB: '#d69a4c', on: ['#cf8b44', '#c5823e', '#d4914a'], cek: null, serit: null },
    gece: { duvar: ['#6a5c9a', '#62558f', '#7061a2', '#675a96', '#6d5f9d'], kiris: ['#4a3d78', '#43376f', '#514481'], kirisFill: '#3f336a', uc1: '#352b5c', uc2: '#7a68b4', direk: '#7867ac',
      tint: 'rgba(60,40,120,0.10)', vin0: 'rgba(30,20,80,0)', vin1: 'rgba(25,15,70,0.42)', huzme: '200,214,255', huzmeOn: '190,205,255',
      panoA: '#b9b1e2', panoB: '#9e97cf', panoK1: '#4a3a86', panoK2: '#8a76cc', glow: '255,226,150', tezA: '#9a6a46', tezB: '#7c5236', on: ['#6e4630', '#64402a', '#785038'], cek: ['#8a5e40', '#764c32'], serit: '#8c78cc' },
    sera: { duvar: ['#8fbb8c', '#86b283', '#97c293', '#8bb788', '#93be8f'], kiris: ['#5f9166', '#56885d', '#68996f'], kirisFill: '#4f8458', uc1: '#3f6f48', uc2: '#9cc89b', direk: '#6ea074',
      tint: 'rgba(255,255,200,0.04)', vin0: 'rgba(20,70,30,0)', vin1: 'rgba(15,60,30,0.38)', huzme: '255,250,205', huzmeOn: '255,248,200',
      panoA: '#d3eab8', panoB: '#b9d9a0', panoK1: '#4a8a58', panoK2: '#8cc88c', glow: '255,252,210', tezA: '#cfcab4', tezB: '#b4af9a', on: ['#a8a490', '#9d9985', '#b3af9b'], cek: ['#bdb8a2', '#a8a38e'], serit: '#6cb870' },
    cati: { duvar: ['#c07a50', '#b87148', '#c98557', '#bc7650', '#c4804f'], kiris: ['#6b3b21', '#613319', '#744429'], kirisFill: '#5a2f16', uc1: '#4a2410', uc2: '#a2683a', direk: '#8f5530',
      tint: 'rgba(150,60,20,0.10)', vin0: 'rgba(70,25,5,0)', vin1: 'rgba(70,25,5,0.44)', huzme: '255,226,170', huzmeOn: '255,215,150',
      panoA: '#f0b690', panoB: '#dd9870', panoK1: '#8a3e22', panoK2: '#c8683c', glow: '255,214,160', tezA: '#b49670', tezB: '#98795a', on: ['#8e7458', '#846a50', '#987e62'], cek: ['#aa8c68', '#957758'], serit: '#d0553a' },
    kis: { duvar: ['#adc8e0', '#a4bfd9', '#b6cfe6', '#a9c4dd', '#b0cae2'], kiris: ['#7e9aba', '#7692b2', '#869fc0'], kirisFill: '#6f8bac', uc1: '#5c7799', uc2: '#c0d6ec', direk: '#8aa7c8',
      tint: 'rgba(200,225,255,0.07)', vin0: 'rgba(30,60,110,0)', vin1: 'rgba(30,60,110,0.36)', huzme: '235,245,255', huzmeOn: '230,242,255',
      panoA: '#d4e7f8', panoB: '#b4d0ea', panoK1: '#6a8cb4', panoK2: '#bcd8f2', glow: '255,240,225', tezA: '#f1f5f9', tezB: '#d4e0ec', on: ['#aebfd0', '#a3b5c8', '#b8c9da'], cek: ['#c0d0e0', '#a9bccf'], serit: '#ffffff' },
    altin: { duvar: ['#dcb862', '#d3ae58', '#e3c06c', '#d8b35c', '#dfbb66'], kiris: ['#8a2430', '#7c1e2a', '#962c38'], kirisFill: '#74202a', uc1: '#5e1620', uc2: '#e0b64a', direk: '#b8862f',
      tint: 'rgba(255,215,120,0.06)', vin0: 'rgba(90,50,5,0)', vin1: 'rgba(90,40,5,0.42)', huzme: '255,236,170', huzmeOn: '255,225,150',
      panoA: '#f8e49a', panoB: '#ecca62', panoK1: '#8a5a10', panoK2: '#e8b83c', glow: '255,244,190', tezA: '#f4d070', tezB: '#e0b04a', on: ['#d8a83c', '#cc9c34', '#e2b448'], cek: ['#f0c868', '#dcac40'], serit: '#f4cf58' }
  };

  var isikSpr = {};
  function isikResmi(rgb) {   // yumuşak parıltı resmi (önbellek)
    if (isikSpr[rgb]) return isikSpr[rgb];
    var n = 64, cv = tuval(n, n), c = cv.getContext('2d'), g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(' + rgb + ',1)'); g.addColorStop(0.3, 'rgba(' + rgb + ',0.5)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.fillRect(0, 0, n, n); return (isikSpr[rgb] = cv);
  }
  function isik(c, x, y, r, rgb, a) { c.save(); c.globalAlpha = a; c.drawImage(isikResmi(rgb), x - r, y - r, r * 2, r * 2); c.restore(); }
  function yaprak(c, x, y, boy, aci, renk) {
    c.save(); c.translate(x, y); c.rotate(aci); c.fillStyle = renk;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(boy * 0.35, -boy * 0.32, boy, 0); c.quadraticCurveTo(boy * 0.35, boy * 0.32, 0, 0); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = Math.max(1, boy * 0.04); c.beginPath(); c.moveTo(0, 0); c.lineTo(boy * 0.85, 0); c.stroke();
    c.restore();
  }
  function yildizSekli(c, x, y, r, ic, renk) {
    c.fillStyle = renk; c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, r2 = i % 2 ? r * (ic || 0.45) : r; c.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); }
    c.closePath(); c.fill();
  }
  function bitki(c, x, y, w, U, R, tur) {   // x orta, y taban: saksı + yeşillik
    var yesil = ['#4e9a46', '#5fae52', '#3f8a40', '#6dba5c'], i;
    if (tur === 1) {                                  // kaktüs
      c.fillStyle = '#5aa04e'; rr(c, x - w * 0.16, y - w * 1.2, w * 0.32, w * 0.8, w * 0.16); c.fill();
      rr(c, x - w * 0.42, y - w * 0.95, w * 0.2, w * 0.4, w * 0.1); c.fill(); rr(c, x + w * 0.22, y - w * 0.85, w * 0.2, w * 0.36, w * 0.1); c.fill();
      c.fillStyle = '#ff8fb0'; c.beginPath(); c.arc(x, y - w * 1.22, w * 0.09, 0, TAU); c.fill();
    } else {
      for (i = -3; i <= 3; i++) yaprak(c, x + i * w * 0.07, y - w * 0.66, w * (0.62 + R() * 0.3), -PI / 2 + i * 0.34, yesil[(R() * 4) | 0]);
      if (tur === 2) { c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(x - w * 0.18, y - w * 1.18, w * 0.1, 0, TAU); c.fill(); c.fillStyle = '#ff8fb0'; c.beginPath(); c.arc(x + w * 0.22, y - w * 1.0, w * 0.09, 0, TAU); c.fill(); }
    }
    c.fillStyle = '#c8643a'; c.beginPath(); c.moveTo(x - w * 0.46, y - w * 0.62); c.lineTo(x + w * 0.46, y - w * 0.62); c.lineTo(x + w * 0.34, y); c.lineTo(x - w * 0.34, y); c.closePath(); c.fill();
    c.fillStyle = '#e07a48'; c.fillRect(x - w * 0.5, y - w * 0.72, w, w * 0.15);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x - w * 0.42, y - w * 0.68, w * 0.36, w * 0.04);
  }
  function sandik(c, x, y, w, U) {   // x orta, y taban: eski ahşap sandık, pirinç kuşaklı
    var h = w * 0.62;
    c.fillStyle = '#7a4524'; rr(c, x - w / 2, y - h, w, h, 3 * U); c.fill();
    c.fillStyle = '#8e5630'; c.beginPath(); c.moveTo(x - w / 2, y - h * 0.62); c.quadraticCurveTo(x, y - h * 1.5, x + w / 2, y - h * 0.62); c.lineTo(x + w / 2, y - h * 0.5); c.lineTo(x - w / 2, y - h * 0.5); c.fill();
    c.strokeStyle = 'rgba(40,18,6,0.7)'; c.lineWidth = Math.max(1, 1.5 * U); c.stroke();
    c.fillStyle = '#d7a640';
    [-0.33, 0.33].forEach(function (f) { c.fillRect(x + w * f - 2.5 * U, y - h * 1.02, 5 * U, h * 1.02); });
    c.fillRect(x - w / 2, y - h * 0.52, w, 3 * U);
    c.fillStyle = '#f2cf6a'; rr(c, x - 4 * U, y - h * 0.62, 8 * U, 10 * U, 2 * U); c.fill();
    c.fillStyle = '#3a2008'; c.beginPath(); c.arc(x, y - h * 0.56, 1.6 * U, 0, TAU); c.fill();
  }
  function kupa(c, x, y, w, U) {     // altın kupa; x orta, y taban
    var g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#9c6a22'); g.addColorStop(0.4, '#ffe08a'); g.addColorStop(1, '#8a5a1a');
    c.fillStyle = g; rr(c, x - w * 0.34, y - w * 0.16, w * 0.68, w * 0.16, 2 * U); c.fill();
    c.fillRect(x - w * 0.07, y - w * 0.5, w * 0.14, w * 0.36);
    c.beginPath(); c.moveTo(x - w * 0.4, y - w * 1.08); c.lineTo(x + w * 0.4, y - w * 1.08); c.quadraticCurveTo(x + w * 0.4, y - w * 0.5, x, y - w * 0.46); c.quadraticCurveTo(x - w * 0.4, y - w * 0.5, x - w * 0.4, y - w * 1.08); c.fill();
    c.strokeStyle = '#d9a63c'; c.lineWidth = w * 0.07;
    c.beginPath(); c.arc(x - w * 0.4, y - w * 0.85, w * 0.17, PI * 0.5, PI * 1.5); c.stroke(); c.beginPath(); c.arc(x + w * 0.4, y - w * 0.85, w * 0.17, -PI * 0.5, PI * 0.5); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(x - w * 0.27, y - w * 1.02, w * 0.07, w * 0.4);
    yildizSekli(c, x, y - w * 0.8, w * 0.13, 0.45, '#fff3b8');
  }
  function madalya(c, x, y, r, renk1, renk2, kurdele, U) {   // y = üst (kurdele başı)
    c.fillStyle = kurdele; c.beginPath(); c.moveTo(x - r * 0.7, y); c.lineTo(x - r * 0.05, y); c.lineTo(x + r * 0.55, y + r * 1.5); c.lineTo(x - r * 0.15, y + r * 1.5); c.fill();
    c.beginPath(); c.moveTo(x + r * 0.7, y); c.lineTo(x + r * 0.05, y); c.lineTo(x - r * 0.55, y + r * 1.5); c.lineTo(x + r * 0.15, y + r * 1.5); c.fill();
    var cy = y + r * 1.9, g = c.createRadialGradient(x - r * 0.3, cy - r * 0.3, r * 0.1, x, cy, r * 1.1); g.addColorStop(0, renk1); g.addColorStop(1, renk2);
    c.fillStyle = g; c.beginPath(); c.arc(x, cy, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(100,60,10,0.8)'; c.lineWidth = Math.max(1, r * 0.1); c.stroke();
    c.strokeStyle = 'rgba(255,245,200,0.7)'; c.lineWidth = Math.max(1, r * 0.07); c.beginPath(); c.arc(x, cy, r * 0.72, 0, TAU); c.stroke();
    yildizSekli(c, x, cy, r * 0.5, 0.45, 'rgba(255,248,210,0.95)');
  }

  // ---------- tavan şeridi süsleri (yatayda görünen tek dekor: oda kimliği burada) ----------
  function bandOda(oda, c, ew, vh, U, Y) {
    var R = MF.rnd(321), x, i, t;
    if (oda === 'gece') {            // yumuşak ışık zinciri (sallanan teller, sıcak ampuller; hepsi sabit)
      var renk = ['255,226,140', '255,190,160', '255,244,200', '170,214,255'], hh = vh;
      for (x = -20 * U; x < ew; x += 150 * U) {
        var w = 150 * U; c.strokeStyle = 'rgba(25,15,50,0.85)'; c.lineWidth = Math.max(1, 1.6 * U); c.beginPath();
        for (i = 0; i <= 20; i++) { t = i / 20; var yy = hh * 0.22 + Math.sin(t * PI) * hh * 0.5; if (i) c.lineTo(x + w * t, yy); else c.moveTo(x, yy); }
        c.stroke();
        for (i = 1; i < 6; i++) {
          t = i / 6; var bx = x + w * t, by = hh * 0.22 + Math.sin(t * PI) * hh * 0.5 + 3 * U, rg = renk[(R() * 4) | 0];
          isik(c, bx, by + 2 * U, 9 * U, rg, 0.55); c.fillStyle = 'rgba(' + rg + ',1)'; c.beginPath(); c.arc(bx, by + 2.5 * U, 2.6 * U, 0, TAU); c.fill();
        }
      }
      for (i = 0; i < 18; i++) yildizSekli(c, R() * ew, hh * (0.12 + R() * 0.2), (2.2 + R() * 2) * U, 0.45, 'rgba(255,240,190,0.55)');
    } else if (oda === 'sera') {      // cam tavan + sarkan sarmaşık
      var gg = c.createLinearGradient(0, 0, 0, vh * 1.5); gg.addColorStop(0, '#a9dcec'); gg.addColorStop(1, '#e3f5e8');
      c.fillStyle = gg; c.fillRect(0, 0, ew, vh * 1.5);
      var pw = 110 * U;
      for (x = 0; x < ew + pw; x += pw) {
        c.fillStyle = 'rgba(255,255,255,0.32)'; c.beginPath(); c.moveTo(x + pw * 0.15, 0); c.lineTo(x + pw * 0.4, 0); c.lineTo(x + pw * 0.1, vh * 1.5); c.lineTo(x - pw * 0.15, vh * 1.5); c.fill();
        c.fillStyle = '#f2faee'; c.fillRect(x - 1.8 * U, 0, 3.6 * U, vh * 1.5);
        c.fillStyle = 'rgba(70,120,80,0.35)'; c.fillRect(x + 1.8 * U, 0, 1.4 * U, vh * 1.5);
      }
      c.fillStyle = '#f2faee'; c.fillRect(0, vh * 0.55, ew, 3.4 * U); c.fillStyle = '#4f8a5a'; c.fillRect(0, vh * 1.5 - 5 * U, ew, 5 * U);
      for (x = 30 * U; x < ew; x += (150 + R() * 120) * U) {
        var L = vh * (0.55 + R() * 0.5), sx = x, k2;
        c.strokeStyle = '#3f8a48'; c.lineWidth = Math.max(1.2, 2 * U); c.beginPath(); c.moveTo(sx, vh * 0.5);
        for (k2 = 1; k2 <= 8; k2++) c.lineTo(sx + Math.sin(k2 * 0.9 + x) * 4 * U, vh * 0.5 + L * k2 / 8);
        c.stroke();
        for (k2 = 1; k2 <= 6; k2++) { var ly = vh * 0.5 + L * k2 / 6; yaprak(c, sx + Math.sin(k2 * 1.1 + x) * 3 * U, ly, 10 * U, (k2 % 2 ? 0.5 : PI - 0.5) + 0.7, ['#4fae52', '#6cc45c', '#3f9a48'][k2 % 3]); }
      }
    } else if (oda === 'cati') {      // kafes kirişler + renkli bayrak girlandı
      c.strokeStyle = '#4a2610'; c.lineWidth = Math.max(2, 5 * U); c.lineJoin = 'round';
      for (x = -40 * U; x < ew; x += 240 * U) { c.beginPath(); c.moveTo(x, vh * 1.4); c.lineTo(x + 120 * U, vh * 0.1); c.lineTo(x + 240 * U, vh * 1.4); c.stroke(); }
      c.strokeStyle = 'rgba(255,214,160,0.25)'; c.lineWidth = Math.max(1, 1.5 * U);
      for (x = -40 * U; x < ew; x += 240 * U) { c.beginPath(); c.moveTo(x + 2 * U, vh * 1.38); c.lineTo(x + 120 * U, vh * 0.14); c.stroke(); }
      var bay = ['#e8574a', '#f2b33d', '#4fb06b', '#3f8fd9', '#f07fae'];
      c.strokeStyle = '#3a2210'; c.lineWidth = Math.max(1, 1.4 * U); c.beginPath();
      for (i = 0; i <= 40; i++) { t = i / 40; var gx = ew * t, gy = vh * 0.5 + Math.sin(t * ew / (200 * U) * PI) * vh * 0.12; if (i) c.lineTo(gx, gy); else c.moveTo(gx, gy); }
      c.stroke();
      for (x = 16 * U, i = 0; x < ew; x += 30 * U, i++) {
        t = x / ew; var fy = vh * 0.5 + Math.sin(t * ew / (200 * U) * PI) * vh * 0.12;
        c.fillStyle = bay[i % 5]; c.beginPath(); c.moveTo(x - 11 * U, fy); c.lineTo(x + 11 * U, fy); c.lineTo(x, fy + vh * 0.42); c.closePath(); c.fill();
      }
    } else if (oda === 'kis') {       // karlı kirişler + buz sarkıtları
      c.fillStyle = 'rgba(255,255,255,0.9)';
      for (x = 0; x < ew; x += 60 * U) { var sh = (4 + R() * 5) * U; c.beginPath(); c.ellipse(x + 30 * U, vh * 0.12, 40 * U, sh, 0, PI, 0); c.fill(); }
      for (x = 8 * U; x < ew; x += (13 + R() * 12) * U) {
        var il = (6 + R() * 15) * U, iw = (2.2 + R() * 1.6) * U, yb = vh * 0.82;
        var ig = c.createLinearGradient(0, yb, 0, yb + il); ig.addColorStop(0, 'rgba(235,248,255,0.95)'); ig.addColorStop(1, 'rgba(170,215,245,0.7)');
        c.fillStyle = ig; c.beginPath(); c.moveTo(x - iw, yb); c.lineTo(x + iw, yb); c.lineTo(x, yb + il); c.closePath(); c.fill();
      }
      for (x = 70 * U; x < ew; x += 190 * U) { isik(c, x, vh * 0.5, 8 * U, '255,150,120', 0.45); c.fillStyle = '#ff8a70'; c.beginPath(); c.arc(x, vh * 0.5, 2.6 * U, 0, TAU); c.fill(); isik(c, x + 95 * U, vh * 0.5, 8 * U, '170,230,255', 0.45); c.fillStyle = '#9ad8ff'; c.beginPath(); c.arc(x + 95 * U, vh * 0.5, 2.6 * U, 0, TAU); c.fill(); }
    } else if (oda === 'altin') {     // pirinç boru + kırmızı kadife perde saçağı
      var bg = c.createLinearGradient(0, 0, 0, vh * 0.4); bg.addColorStop(0, '#f8dc96'); bg.addColorStop(0.5, '#d9a648'); bg.addColorStop(1, '#8a5c1c');
      c.fillStyle = bg; c.fillRect(0, vh * 0.04, ew, vh * 0.26);
      for (x = 60 * U; x < ew; x += 200 * U) { c.fillStyle = '#7a4e14'; c.fillRect(x - 3 * U, vh * 0.0, 6 * U, vh * 0.36); }
      var sw = 70 * U;
      for (x = 0; x < ew; x += sw) {
        var sg = c.createLinearGradient(0, vh * 0.3, 0, vh * 1.05); sg.addColorStop(0, '#c8323f'); sg.addColorStop(1, '#8a1824');
        c.fillStyle = sg; c.beginPath(); c.moveTo(x, vh * 0.3); c.lineTo(x + sw, vh * 0.3); c.quadraticCurveTo(x + sw * 0.5, vh * 1.35, x, vh * 0.3); c.fill();
        c.strokeStyle = '#f0c84e'; c.lineWidth = Math.max(1, 1.8 * U); c.beginPath(); c.moveTo(x + sw, vh * 0.3); c.quadraticCurveTo(x + sw * 0.5, vh * 1.35, x, vh * 0.3); c.stroke();
        c.fillStyle = '#f0c84e'; c.beginPath(); c.arc(x, vh * 0.34, 2.4 * U, 0, TAU); c.fill();
      }
    }
  }

  // ---------- pencereler ----------
  function pencereOda(oda, c, x, y, w, h, U, R) {
    var i, cx = x + w / 2, cy = y + h / 2, rad = Math.min(w, h) / 2;
    c.fillStyle = 'rgba(30,20,50,0.33)'; rr(c, x + 6 * U, y + 8 * U, w, h, 10 * U); c.fill();
    function yol() {
      if (oda === 'cati') { c.beginPath(); c.arc(cx, cy, rad, 0, TAU); }
      else if (oda === 'sera') { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(cx, y + w / 2, w / 2, PI, 0); c.lineTo(x + w, y + h); c.closePath(); }
      else rr(c, x, y, w, h, 10 * U);
    }
    var sg = c.createLinearGradient(0, y, 0, y + h);
    if (oda === 'gece') { sg.addColorStop(0, '#26306e'); sg.addColorStop(1, '#5a58a8'); }
    else if (oda === 'sera') { sg.addColorStop(0, '#9fd8f0'); sg.addColorStop(1, '#e6f6ea'); }
    else if (oda === 'cati') { sg.addColorStop(0, '#79c0ee'); sg.addColorStop(1, '#d8efff'); }
    else if (oda === 'kis') { sg.addColorStop(0, '#9fbcd8'); sg.addColorStop(1, '#e8f1fa'); }
    else { sg.addColorStop(0, '#ffd88a'); sg.addColorStop(1, '#fff0c8'); }
    yol(); c.fillStyle = sg; c.fill();
    c.save(); yol(); c.clip();
    if (oda === 'gece') {
      for (i = 0; i < 26; i++) yildizSekli(c, x + R() * w, y + R() * h * 0.7, (1.5 + R() * 2.6) * U, 0.45, 'rgba(255,248,205,' + (0.55 + R() * 0.4).toFixed(2) + ')');
      var mx = x + w * 0.66, my = y + h * 0.28, mr = w * 0.2;
      isik(c, mx, my, mr * 3, '255,240,190', 0.55);
      c.fillStyle = '#fff2c4'; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
      c.fillStyle = '#35408a'; c.beginPath(); c.arc(mx + mr * 0.42, my - mr * 0.1, mr * 0.88, 0, TAU); c.fill();    // hilal
      c.fillStyle = '#2c2f6a'; c.beginPath(); c.moveTo(x, y + h * 0.8); c.quadraticCurveTo(x + w * 0.35, y + h * 0.6, x + w * 0.7, y + h * 0.78); c.quadraticCurveTo(x + w * 0.9, y + h * 0.72, x + w, y + h * 0.8); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill();
    } else if (oda === 'sera') {
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(x + w * 0.3, y + h * 0.3, w * 0.22, h * 0.07, 0, 0, TAU); c.ellipse(x + w * 0.42, y + h * 0.27, w * 0.15, h * 0.06, 0, 0, TAU); c.fill();
      c.fillStyle = '#7fc46c'; c.beginPath(); c.moveTo(x, y + h * 0.8); c.quadraticCurveTo(x + w * 0.4, y + h * 0.6, x + w, y + h * 0.78); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill();
      for (i = 0; i < 7; i++) yaprak(c, x + (i % 2 ? w * 0.95 : w * 0.05), y + h * (0.2 + i * 0.1), w * 0.38, (i % 2 ? PI - 0.4 : 0.4) + (R() - 0.5) * 0.5, ['#3f9a48', '#58b050', '#2f8a40'][i % 3]);
    } else if (oda === 'cati') {
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(cx - rad * 0.35, cy - rad * 0.2, rad * 0.45, rad * 0.16, 0, 0, TAU); c.ellipse(cx - rad * 0.1, cy - rad * 0.3, rad * 0.3, rad * 0.14, 0, 0, TAU); c.ellipse(cx + rad * 0.4, cy + rad * 0.15, rad * 0.35, rad * 0.12, 0, 0, TAU); c.fill();
      c.fillStyle = '#a5d17a'; c.beginPath(); c.moveTo(cx - rad, cy + rad * 0.5); c.quadraticCurveTo(cx - rad * 0.2, cy + rad * 0.2, cx + rad, cy + rad * 0.45); c.lineTo(cx + rad, cy + rad); c.lineTo(cx - rad, cy + rad); c.fill();
      c.fillStyle = '#7a6a5a'; c.fillRect(cx + rad * 0.3, cy + rad * 0.02, rad * 0.05, rad * 0.45);          // rüzgâr gülü direği
    } else if (oda === 'kis') {
      c.fillStyle = '#f7fbff'; c.beginPath(); c.moveTo(x, y + h * 0.78); c.quadraticCurveTo(x + w * 0.4, y + h * 0.62, x + w, y + h * 0.8); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill();
      for (i = 0; i < 2; i++) {      // karlı çam
        var tx = x + w * (0.28 + i * 0.4), ty = y + h * 0.78, tw = w * (0.2 - i * 0.04);
        c.fillStyle = '#3f7f5a'; for (var k3 = 0; k3 < 3; k3++) { c.beginPath(); c.moveTo(tx, ty - tw * (1.3 + k3 * 0.9)); c.lineTo(tx + tw * (1 - k3 * 0.18), ty - tw * k3 * 0.8); c.lineTo(tx - tw * (1 - k3 * 0.18), ty - tw * k3 * 0.8); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.moveTo(tx, ty - tw * 3.1); c.lineTo(tx + tw * 0.36, ty - tw * 2.2); c.lineTo(tx - tw * 0.36, ty - tw * 2.2); c.fill();
      }
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x, y, w, h);      // buğulu cam
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = Math.max(1.5, 3 * U); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + w * 0.2, y + h * 0.88); c.quadraticCurveTo(x + w * 0.3, y + h * 0.8, x + w * 0.4, y + h * 0.9); c.stroke();   // parmakla çizilmiş kıvrım
    } else {
      isik(c, cx, y + h * 0.35, w * 0.9, '255,244,200', 0.6);
    }
    c.restore();
    // çerçeve
    var fr = { gece: '#4a3d78', sera: '#eef6e8', cati: '#8a5a2a', kis: '#f4f8fc', altin: '#c9962e' }[oda] || '#7a4a22';
    c.strokeStyle = fr; c.lineWidth = 9 * U; c.lineJoin = 'round'; yol(); c.stroke();
    c.lineWidth = 5 * U; c.beginPath();
    if (oda === 'cati') { c.moveTo(cx, cy - rad); c.lineTo(cx, cy + rad); c.moveTo(cx - rad, cy); c.lineTo(cx + rad, cy); }
    else { c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * 0.45); c.lineTo(x + w, y + h * 0.45); }
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2 * U; yol(); c.stroke();
    if (oda === 'cati') {             // perçinli halka
      for (i = 0; i < 12; i++) { var aa = i * TAU / 12; c.fillStyle = '#d7a640'; c.beginPath(); c.arc(cx + Math.cos(aa) * (rad + 1 * U), cy + Math.sin(aa) * (rad + 1 * U), 2.4 * U, 0, TAU); c.fill(); }
    }
    if (oda === 'altin') {            // kırmızı kadife perdeler + altın kordon
      [0, 1].forEach(function (s) {
        var px = s ? x + w + 8 * U : x - 8 * U, dir = s ? -1 : 1;
        var pg = c.createLinearGradient(px, 0, px + dir * w * 0.4, 0); pg.addColorStop(0, '#7d1622'); pg.addColorStop(0.5, '#c8323f'); pg.addColorStop(1, '#8a1a26');
        c.fillStyle = pg; c.beginPath(); c.moveTo(px, y - 10 * U); c.lineTo(px + dir * w * 0.42, y - 10 * U); c.quadraticCurveTo(px + dir * w * 0.1, y + h * 0.55, px + dir * w * 0.3, y + h + 6 * U); c.lineTo(px - dir * 4 * U, y + h + 6 * U); c.closePath(); c.fill();
        c.fillStyle = '#f0c84e'; c.beginPath(); c.arc(px + dir * w * 0.15, y + h * 0.5, 4 * U, 0, TAU); c.fill();
        c.fillRect(px + dir * w * 0.15 - 1.4 * U, y + h * 0.5, 2.8 * U, 14 * U); c.beginPath(); c.arc(px + dir * w * 0.15, y + h * 0.5 + 18 * U, 5 * U, 0, TAU); c.fill();
      });
      c.fillStyle = '#d9a63c'; c.fillRect(x - w * 0.12, y - 14 * U, w * 1.24, 7 * U);
      for (i = 0; i < 2; i++) { c.beginPath(); c.arc(i ? x + w * 1.12 : x - w * 0.12, y - 10 * U, 6 * U, 0, TAU); c.fill(); }
    }
    // pervaz
    c.fillStyle = { gece: '#5a4a90', sera: '#cfe3c8', cati: '#9a6332', kis: '#dce9f5', altin: '#b8862f' }[oda] || '#9a6332';
    rr(c, x - 14 * U, y + h - 2 * U, w + 28 * U, 16 * U, 5 * U); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(x - 12 * U, y + h - 1 * U, w + 24 * U, 3 * U);
    if (oda === 'gece') { isik(c, x + w * 0.2, y + h - 8 * U, 22 * U, '255,214,120', 0.5); c.fillStyle = '#fff4d0'; c.fillRect(x + w * 0.2 - 3 * U, y + h - 18 * U, 6 * U, 16 * U); c.fillStyle = '#ffc850'; c.beginPath(); c.ellipse(x + w * 0.2, y + h - 22 * U, 2.6 * U, 5 * U, 0, 0, TAU); c.fill(); }   // pervazda mum
    if (oda === 'sera') bitki(c, x + w * 0.2, y + h - 2 * U, 24 * U, U, R, 2);
    if (oda === 'kis') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + w * 0.5, y + h - 2 * U, w * 0.5, 5 * U, 0, PI, 0); c.fill(); }
  }

  // ---------- pano dışı süs panoları ----------
  function planOda(oda, c, x, y, w, h, U, R) {
    var i;
    c.fillStyle = { gece: '#2c2f6a', sera: '#f2ecd2', cati: '#e8cf9a', kis: '#6f9ccb', altin: '#f6e9c0' }[oda] || '#335';
    var fr = { gece: '#caa84a', sera: '#6a9a6a', cati: '#7a4a22', kis: '#e8f2fa', altin: '#d9a63c' }[oda] || '#999';
    rr(c, x, y, w, h, 5 * U); c.fill(); c.strokeStyle = fr; c.lineWidth = 5 * U; c.stroke();
    c.save(); rr(c, x, y, w, h, 5 * U); c.clip();
    if (oda === 'gece') {                                   // takımyıldızı: noktalar ve ince çizgiler
      var pts = [[0.15, 0.7], [0.32, 0.4], [0.5, 0.55], [0.7, 0.25], [0.86, 0.45]];
      c.strokeStyle = 'rgba(255,240,180,0.6)'; c.lineWidth = Math.max(1, 1.4 * U); c.beginPath();
      pts.forEach(function (p, k) { var px = x + p[0] * w, py = y + p[1] * h; if (k) c.lineTo(px, py); else c.moveTo(px, py); }); c.stroke();
      pts.forEach(function (p) { yildizSekli(c, x + p[0] * w, y + p[1] * h, 5 * U, 0.45, '#ffe58a'); });
    } else if (oda === 'sera') {                            // tohum → fidan → çiçek resmi
      for (i = 0; i < 3; i++) {
        var fx = x + w * (0.2 + i * 0.3), fy = y + h * 0.82; c.strokeStyle = '#4e9a46'; c.lineWidth = Math.max(1.4, 2.4 * U);
        c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy - h * (0.15 + i * 0.22)); c.stroke();
        if (i > 0) yaprak(c, fx, fy - h * (0.1 + i * 0.1), 12 * U, -0.6, '#58b050');
        if (i > 1) { c.fillStyle = '#ff8fb0'; c.beginPath(); c.arc(fx, fy - h * 0.5, 6 * U, 0, TAU); c.fill(); c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(fx, fy - h * 0.5, 2.6 * U, 0, TAU); c.fill(); }
      }
      c.fillStyle = '#9a6a3a'; c.fillRect(x, y + h * 0.82, w, h * 0.18);
    } else if (oda === 'cati') {                            // define haritası: kesik çizgili yol ve X
      c.strokeStyle = 'rgba(140,60,30,0.8)'; c.lineWidth = Math.max(1.4, 2.2 * U); c.setLineDash([6 * U, 5 * U]); c.beginPath();
      c.moveTo(x + w * 0.12, y + h * 0.75); c.quadraticCurveTo(x + w * 0.35, y + h * 0.2, x + w * 0.55, y + h * 0.55); c.quadraticCurveTo(x + w * 0.7, y + h * 0.8, x + w * 0.85, y + h * 0.3); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#c0392b'; c.lineWidth = Math.max(2, 3.4 * U); c.beginPath(); c.moveTo(x + w * 0.8, y + h * 0.22); c.lineTo(x + w * 0.9, y + h * 0.38); c.moveTo(x + w * 0.9, y + h * 0.22); c.lineTo(x + w * 0.8, y + h * 0.38); c.stroke();
      c.fillStyle = 'rgba(120,80,30,0.2)'; c.beginPath(); c.arc(x + w * 0.25, y + h * 0.3, 14 * U, 0, TAU); c.fill();
    } else if (oda === 'kis') {                             // kar tanesi
      c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1.6, 3 * U); c.lineCap = 'round';
      var qx = x + w / 2, qy = y + h / 2, qr = h * 0.36;
      for (i = 0; i < 6; i++) { var qa = i * PI / 3; c.beginPath(); c.moveTo(qx, qy); c.lineTo(qx + Math.cos(qa) * qr, qy + Math.sin(qa) * qr);
        c.moveTo(qx + Math.cos(qa) * qr * 0.6, qy + Math.sin(qa) * qr * 0.6); c.lineTo(qx + Math.cos(qa + 0.6) * qr * 0.85, qy + Math.sin(qa + 0.6) * qr * 0.85);
        c.moveTo(qx + Math.cos(qa) * qr * 0.6, qy + Math.sin(qa) * qr * 0.6); c.lineTo(qx + Math.cos(qa - 0.6) * qr * 0.85, qy + Math.sin(qa - 0.6) * qr * 0.85); c.stroke(); }
    } else {                                                // altın: mavi kopya çizim, dişli
      c.strokeStyle = 'rgba(60,90,150,0.55)'; c.lineWidth = Math.max(1, 1.4 * U);
      for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x, y + h * i / 5); c.lineTo(x + w, y + h * i / 5); c.stroke(); }
      c.strokeStyle = '#3d5f9f'; c.lineWidth = Math.max(1.6, 2.6 * U); c.beginPath(); c.arc(x + w * 0.4, y + h * 0.5, h * 0.28, 0, TAU); c.stroke();
      for (i = 0; i < 8; i++) { var da = i * PI / 4; c.beginPath(); c.moveTo(x + w * 0.4 + Math.cos(da) * h * 0.28, y + h * 0.5 + Math.sin(da) * h * 0.28); c.lineTo(x + w * 0.4 + Math.cos(da) * h * 0.38, y + h * 0.5 + Math.sin(da) * h * 0.38); c.stroke(); }
      c.beginPath(); c.arc(x + w * 0.76, y + h * 0.58, h * 0.16, 0, TAU); c.stroke();
    }
    c.restore();
  }

  function aletOda(oda, c, x, y, w, h, U, R) {
    var i, cx = x + w / 2;
    if (oda === 'gece') {            // ay-yıldız mobili
      c.fillStyle = '#3f3566'; rr(c, x, y, w, h, 6 * U); c.fill(); c.strokeStyle = '#8a76c8'; c.lineWidth = 4 * U; c.stroke();
      c.strokeStyle = '#d9c070'; c.lineWidth = Math.max(1.2, 1.8 * U);
      var hs = [[0.3, 0.45], [0.5, 0.72], [0.72, 0.4]];
      c.beginPath(); c.moveTo(x + w * 0.1, y + h * 0.1); c.lineTo(x + w * 0.9, y + h * 0.1); c.stroke();
      hs.forEach(function (p) { c.beginPath(); c.moveTo(x + w * p[0], y + h * 0.1); c.lineTo(x + w * p[0], y + h * p[1]); c.stroke(); });
      c.fillStyle = '#ffe58a'; c.beginPath(); c.arc(x + w * 0.3, y + h * 0.5, w * 0.12, 0, TAU); c.fill(); c.fillStyle = '#3f3566'; c.beginPath(); c.arc(x + w * 0.35, y + h * 0.48, w * 0.1, 0, TAU); c.fill();
      yildizSekli(c, x + w * 0.5, y + h * 0.78, w * 0.12, 0.45, '#ffe58a'); yildizSekli(c, x + w * 0.72, y + h * 0.46, w * 0.09, 0.45, '#ffd0e8');
    } else if (oda === 'sera') {     // bahçe aletleri tahtası
      c.fillStyle = '#a77a4a'; rr(c, x, y, w, h, 6 * U); c.fill(); c.strokeStyle = '#6e4e2a'; c.lineWidth = 4 * U; c.stroke();
      c.fillStyle = '#5aa0c8'; rr(c, x + w * 0.1, y + h * 0.4, w * 0.4, w * 0.3, 3 * U); c.fill(); c.strokeStyle = '#5aa0c8'; c.lineWidth = 4 * U;      // sulama kabı
      c.beginPath(); c.moveTo(x + w * 0.5, y + h * 0.5); c.lineTo(x + w * 0.74, y + h * 0.36); c.stroke(); c.fillStyle = '#4a8ab0'; c.beginPath(); c.arc(x + w * 0.76, y + h * 0.35, w * 0.06, 0, TAU); c.fill();
      c.beginPath(); c.arc(x + w * 0.3, y + h * 0.38, w * 0.16, PI, 0); c.stroke();
      c.fillStyle = '#8d8a84'; c.beginPath(); c.moveTo(x + w * 0.68, y + h * 0.62); c.quadraticCurveTo(x + w * 0.8, y + h * 0.6, x + w * 0.85, y + h * 0.72); c.lineTo(x + w * 0.72, y + h * 0.82); c.quadraticCurveTo(x + w * 0.62, y + h * 0.74, x + w * 0.68, y + h * 0.62); c.fill();
      c.fillStyle = '#7a4a22'; rr(c, x + w * 0.66, y + h * 0.5, w * 0.06, h * 0.16, 3 * U); c.fill();
      c.fillStyle = '#555'; c.beginPath(); c.arc(x + w * 0.15, y + h * 0.12, 2.4 * U, 0, TAU); c.arc(x + w * 0.85, y + h * 0.12, 2.4 * U, 0, TAU); c.fill();
    } else if (oda === 'cati') {     // uçurtma (duvara asılı)
      var ky = y + h * 0.46, kw = w * 0.34, kh = h * 0.42;
      c.strokeStyle = '#7a5a30'; c.lineWidth = Math.max(1, 1.6 * U); c.beginPath(); c.moveTo(cx, y); c.lineTo(cx, ky - kh); c.stroke();
      var kc = ['#e8574a', '#f2b33d', '#3f8fd9', '#4fb06b'], q = [[0, -1, -1, 0], [0, -1, 1, 0], [0, 1, -1, 0], [0, 1, 1, 0]];
      q.forEach(function (v, k) { c.fillStyle = kc[k]; c.beginPath(); c.moveTo(cx, ky); c.lineTo(cx, ky + v[1] * kh); c.lineTo(cx + v[2] * kw, ky); c.closePath(); c.fill(); });
      c.strokeStyle = '#6a4a22'; c.lineWidth = Math.max(1.2, 2 * U); c.beginPath(); c.moveTo(cx, ky - kh); c.lineTo(cx, ky + kh); c.moveTo(cx - kw, ky); c.lineTo(cx + kw, ky); c.stroke();
      c.strokeStyle = '#7a5a30'; c.lineWidth = Math.max(1, 1.6 * U); c.beginPath(); c.moveTo(cx, ky + kh);
      for (i = 1; i <= 8; i++) c.lineTo(cx + Math.sin(i * 1.1) * 6 * U, ky + kh + i * h * 0.05); c.stroke();
      for (i = 2; i <= 8; i += 2) { var by2 = ky + kh + i * h * 0.05, bx2 = cx + Math.sin(i * 1.1) * 6 * U; c.fillStyle = kc[(i / 2) % 4]; c.beginPath(); c.moveTo(bx2, by2); c.lineTo(bx2 - 7 * U, by2 - 4 * U); c.lineTo(bx2 - 7 * U, by2 + 4 * U); c.closePath(); c.moveTo(bx2, by2); c.lineTo(bx2 + 7 * U, by2 - 4 * U); c.lineTo(bx2 + 7 * U, by2 + 4 * U); c.closePath(); c.fill(); }
    } else if (oda === 'kis') {      // örgü atkı + eldiven asılı
      c.fillStyle = '#8aa6c6'; rr(c, x, y, w, h, 6 * U); c.fill(); c.strokeStyle = '#f0f6fc'; c.lineWidth = 4 * U; c.stroke();
      c.fillStyle = '#6a4a22'; c.beginPath(); c.arc(x + w * 0.25, y + h * 0.12, 4 * U, 0, TAU); c.arc(x + w * 0.75, y + h * 0.12, 4 * U, 0, TAU); c.fill();
      var sc = ['#e8574a', '#fff6e8', '#4f9fd8', '#fff6e8'];
      c.strokeStyle = '#6a4a22'; c.lineWidth = Math.max(1.2, 2 * U); c.beginPath(); c.moveTo(x + w * 0.25, y + h * 0.12); c.quadraticCurveTo(cx, y + h * 0.3, x + w * 0.75, y + h * 0.12); c.stroke();
      for (i = 0; i < 8; i++) { c.fillStyle = sc[i % 4]; var sx2 = x + w * (0.25 + i * 0.0625); c.fillRect(sx2, y + h * 0.12 + Math.sin((i + 0.5) / 8 * PI) * h * 0.08, w * 0.06, h * 0.55); }
      c.fillStyle = '#e8574a'; rr(c, x + w * 0.22, y + h * 0.7, w * 0.2, h * 0.2, 6 * U); c.fill(); c.fillStyle = '#fff6e8'; c.fillRect(x + w * 0.22, y + h * 0.7, w * 0.2, h * 0.04);
      c.fillStyle = '#4f9fd8'; rr(c, x + w * 0.58, y + h * 0.7, w * 0.2, h * 0.2, 6 * U); c.fill(); c.fillStyle = '#fff6e8'; c.fillRect(x + w * 0.58, y + h * 0.7, w * 0.2, h * 0.04);
    } else {                         // altın: madalyalar, kırmızı kadife pano
      c.fillStyle = '#9a1c2a'; rr(c, x, y, w, h, 6 * U); c.fill(); c.strokeStyle = '#e6b84a'; c.lineWidth = 5 * U; c.stroke();
      madalya(c, x + w * 0.27, y + h * 0.12, w * 0.12, '#fff0a8', '#d9a63c', '#2f6fb8', U);
      madalya(c, x + w * 0.62, y + h * 0.16, w * 0.14, '#fff6c0', '#e0b040', '#4fb06b', U);
      madalya(c, x + w * 0.44, y + h * 0.5, w * 0.12, '#f4f4f4', '#a8a8b0', '#e8574a', U);
    }
  }

  // ---------- oda dekoru: ön plan eşyaları ----------
  function kavanozYerine(oda, c, ex, y, jw, U, R, idx) {
    if (oda === 'gece') {            // ateşböceği kavanozu
      kavanoz(c, ex - jw / 2, y, jw, jw * 1.25, U, 'bilye', R);
      for (var i = 0; i < 4; i++) isik(c, ex + (R() - 0.5) * jw * 0.6, y - jw * (0.25 + R() * 0.7), 6 * U, '255,235,120', 0.85);
    } else if (oda === 'sera') bitki(c, ex, y, jw * 0.85, U, R, idx % 3);
    else if (oda === 'cati') sandik(c, ex, y, jw * 1.15, U);
    else if (oda === 'kis') {
      if (idx % 2) { fincan(c, ex, y, jw * 0.85, U); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = Math.max(1, 1.8 * U); c.lineCap = 'round';
        [-0.12, 0.12].forEach(function (f) { c.beginPath(); c.moveTo(ex + jw * f, y - jw * 0.9); c.quadraticCurveTo(ex + jw * (f + 0.12), y - jw * 1.05, ex + jw * f, y - jw * 1.22); c.stroke(); }); }
      else { c.fillStyle = '#35506e'; c.fillRect(ex - jw * 0.3, y - jw * 0.12, jw * 0.6, jw * 0.12); c.fillRect(ex - jw * 0.3, y - jw * 0.95, jw * 0.6, jw * 0.1);
        isik(c, ex, y - jw * 0.5, jw * 0.9, '255,200,120', 0.5); c.fillStyle = 'rgba(255,240,200,0.9)'; rr(c, ex - jw * 0.24, y - jw * 0.85, jw * 0.48, jw * 0.73, 3 * U); c.fill();
        c.fillStyle = '#ffb84a'; c.beginPath(); c.ellipse(ex, y - jw * 0.5, jw * 0.07, jw * 0.14, 0, 0, TAU); c.fill(); c.strokeStyle = '#35506e'; c.lineWidth = Math.max(1, 1.6 * U); rr(c, ex - jw * 0.24, y - jw * 0.85, jw * 0.48, jw * 0.73, 3 * U); c.stroke(); }
    } else kupa(c, ex, y, jw * 1.0, U);
  }
  function raflarOda(oda, c, O, U, R) {
    O.raflar.forEach(function (r) {
      if (!r || r.w < 40 * U) return;
      raf(c, r.x, r.y, r.w, U);
      var jw = Math.min(46 * U, r.w * (r.esya.length > 3 ? 0.17 : r.esya.length > 2 ? 0.2 : 0.3)), idx = 0;
      r.esya.forEach(function (e) {
        var ex = r.x + r.w * e.f;
        if (e.t === 'saat') saat(c, ex, r.y - e.r * 1.08, e.r, U);
        else if (e.t === 'kitap') kitaplar(c, ex - Math.min(34 * U, r.w * 0.13), r.y, Math.min(32 * U, r.w * 0.13), U, R);
        else if (e.t === 'saksi') { if (oda === 'sera') bitki(c, ex, r.y, Math.min(26 * U, r.w * 0.1), U, R, 1); else saksi(c, ex, r.y, Math.min(22 * U, r.w * 0.09), U, R); }
        else if (e.t === 'fincan') fincan(c, ex, r.y, Math.min(22 * U, r.w * 0.09), U);
        else if (e.t === 'sise') sise(c, ex, r.y, Math.min(14 * U, r.w * 0.06), U);
        else kavanozYerine(oda, c, ex, r.y, jw, U, R, idx++);
      });
    });
  }
  function odaDekor(oda, bc, O, Y, U, Pl) {
    var R = MF.rnd(1000 + oda.length * 37 + oda.charCodeAt(0));
    if (O.pencere) {
      var pw = O.pencere, wg = bc.createRadialGradient(pw.x + pw.w / 2, pw.y + pw.h / 2, Math.min(pw.w, pw.h) * 0.3, pw.x + pw.w / 2, pw.y + pw.h / 2, Math.max(pw.w, pw.h) * 1.3);
      wg.addColorStop(0, 'rgba(' + Pl.huzme + ',0.34)'); wg.addColorStop(1, 'rgba(' + Pl.huzme + ',0)');
      bc.fillStyle = wg; bc.fillRect(pw.x - pw.w * 1.5, pw.y - pw.h, pw.w * 4, pw.h * 3);
      pencereOda(oda, bc, pw.x, pw.y, pw.w, pw.h, U, R);
    }
    if (O.plan) planOda(oda, bc, O.plan.x, O.plan.y, O.plan.w, O.plan.h, U, R);
    if (O.alet) aletOda(oda, bc, O.alet.x, O.alet.y, O.alet.w, O.alet.h, U, R);
    if (O.boru && (oda === 'altin' || oda === 'cati')) boru(bc, O.boru.x0, O.boru.x1, O.boru.y, O.boru.d, U);
    O.gostergeler.forEach(function (g) { if (oda === 'altin') gosterge(bc, g.x, g.y, g.r); });
    raflarOda(oda, bc, O, U, R);
    if (O.ucak && oda !== 'altin') ucak(bc, O.ucak.x, O.ucak.y, O.ucak.s, O.ucak.ip);
  }

  // ---------- her karede: odaya özgü yumuşak hareket (hepsi pano DIŞINDA kırpılır) ----------
  function animKur(oda, O, Y, U) {
    var A = { oda: oda, n: [] }, R = MF.rnd(4000 + oda.charCodeAt(0)), P = O.pano, say = { gece: 14, sera: 8, cati: 0, kis: 16, altin: 12 }[oda] || 0, tries = 0;
    var pv = O.pencere;
    while (A.n.length < say && tries++ < 600) {
      var x = R() * Y.ew, y = R() * (Y.tez - 6 * U);
      if (oda !== 'kis' && x > P.x - 10 * U && x < P.r + 10 * U && y > P.y - 14 * U) continue;     // pano içi/çerçevesi: yok
      if (oda === 'sera') y = (4 + R() * 10) * U;                                                  // damlalar tavandan düşer
      A.n.push({ x: x, y: y, ph: R() * TAU, hz: 0.6 + R() * 0.8, hiz: (16 + R() * 18) * U, r: (1.6 + R() * 2.2) * U, boy: (40 + R() * 90) * U });
    }
    A.pen = pv ? { x: pv.x, y: pv.y, w: pv.w, h: pv.h } : null;
    if (oda === 'kis' && pv) { A.pencKar = []; for (var i = 0; i < 20; i++) A.pencKar.push({ x: R(), y: R(), ph: R() * TAU, hiz: 0.05 + R() * 0.07, r: (1.4 + R() * 2) * U }); }
    return A;
  }
  function odaAnim(ctx, A, O, Y, U, t) {
    var oda = A.oda, i, n, P = O.pano;
    if (oda === 'bal') return;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, Y.ew, Y.tez - 2 * U); ctx.rect(P.x - 8 * U, P.y - 15 * U, P.w + 16 * U, P.h + 15 * U); ctx.clip('evenodd');   // panonun içine girmez
    if (oda === 'gece') {                    // ateşböcekleri: yavaş gezinir, yumuşakça parlar (yanıp sönmez)
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < A.n.length; i++) { n = A.n[i];
        var fx = n.x + Math.sin(t * 0.3 * n.hz + n.ph) * 22 * U, fy = n.y + Math.cos(t * 0.23 * n.hz + n.ph * 1.3) * 14 * U, fa = 0.5 + 0.28 * Math.sin(t * 0.55 * n.hz + n.ph);
        var fr = 9 * U; ctx.globalAlpha = fa; ctx.drawImage(isikResmi('255,236,120'), fx - fr, fy - fr, fr * 2, fr * 2);
        ctx.globalAlpha = Math.min(1, fa + 0.2); var f2 = 2.6 * U; ctx.drawImage(isikResmi('255,252,200'), fx - f2, fy - f2, f2 * 2, f2 * 2);
      }
    } else if (oda === 'sera') {             // tavandan düşen su damlaları
      for (i = 0; i < A.n.length; i++) { n = A.n[i];
        var u = ((t * 0.16 * n.hz + n.ph / TAU) % 1), dy = n.y + u * n.boy * 1.3, al = u < 0.1 ? u / 0.1 : (u > 0.8 ? (1 - u) / 0.2 : 1);
        if (al <= 0.02) continue;
        var dx = n.x; ctx.globalAlpha = 0.85 * al; ctx.fillStyle = '#bfe9ff';
        ctx.beginPath(); ctx.arc(dx, dy, 2.8 * U, 0, PI); ctx.lineTo(dx, dy - 7 * U); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(dx - 0.9 * U, dy + 0.4 * U, 0.9 * U, 0, TAU); ctx.fill();
      }
    } else if (oda === 'kis') {              // yağan kar: duvarın boşluklarında
      ctx.fillStyle = '#fff';
      for (i = 0; i < A.n.length; i++) { n = A.n[i];
        var sx = (n.x + Math.sin(t * 0.5 * n.hz + n.ph) * 14 * U + Y.ew * 4) % Y.ew, sy = (n.y + t * n.hiz * 0.7) % (Y.tez - 4 * U);
        ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(sx, sy, n.r, 0, TAU); ctx.fill();
      }
    } else if (oda === 'altin') {            // süzülen altın ışıltılar (ışık huzmesinde toz gibi, çok yavaş)
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < A.n.length; i++) { n = A.n[i];
        var gy = (n.y - t * n.hiz * 0.35 + Y.tez * 8) % (Y.tez - 4 * U), gx = n.x + Math.sin(t * 0.4 * n.hz + n.ph) * 10 * U, ga = 0.4 + 0.2 * Math.sin(t * 0.5 * n.hz + n.ph);
        var gr = 5 * U; ctx.globalAlpha = ga; ctx.drawImage(isikResmi('255,226,140'), gx - gr, gy - gr, gr * 2, gr * 2);
      }
    }
    ctx.restore();
    if (oda === 'kis' && A.pen) {            // pencerenin içi: kar yağıyor
      var p = A.pen; ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip(); ctx.fillStyle = '#fff';
      for (i = 0; i < A.pencKar.length; i++) { n = A.pencKar[i];
        var wx = p.x + ((n.x + Math.sin(t * 0.6 + n.ph) * 0.05 + 1) % 1) * p.w, wy = p.y + ((n.y + t * n.hiz) % 1) * p.h;
        ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.arc(wx, wy, n.r, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    if (oda === 'cati' && A.pen) {           // pencere kenarında dönen rüzgâr gülü
      var q = A.pen, px = q.x + q.w * 0.5 + Math.min(q.w, q.h) * 0.32, py = q.y + q.h * 0.5 + Math.min(q.w, q.h) * 0.05, pr = Math.min(q.w, q.h) * 0.12;
      ctx.save(); ctx.beginPath(); ctx.arc(q.x + q.w / 2, q.y + q.h / 2, Math.min(q.w, q.h) / 2 - 3 * U, 0, TAU); ctx.clip();
      ctx.translate(px, py); ctx.rotate(t * 0.9);
      var rk = ['#e8574a', '#f2b33d', '#3f8fd9', '#4fb06b'];
      for (i = 0; i < 4; i++) { ctx.fillStyle = rk[i]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(pr, 0); ctx.quadraticCurveTo(pr, -pr * 0.9, 0, -pr * 0.9); ctx.closePath(); ctx.fill(); ctx.rotate(PI / 2); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, pr * 0.14, 0, TAU); ctx.fill(); ctx.restore();
    }
  }

  // ---------- önbellek: tüm durağan resim ----------
  function kur(ew, eh, K, oda) {
    oda = oda || 'bal'; var Pl = PAL[oda] || PAL.bal;
    var Y = yerlesim(ew, eh, K), O = konumlar(Y), U = Y.U;
    if (oda === 'altin') {            // büyük pirinç dişliler (tavan şeridinde, yavaş döner)
      var gr0 = Math.max(10 * U, Y.kiris * 0.62), gx0 = Y.ew * 0.44;
      O.disliler.push({ x: gx0, y: Y.kiris * 0.78, r: gr0, dis: 12, hiz: 0.22 }); O.disliler.push({ x: gx0 + gr0 * 1.95, y: Y.kiris * 0.78, r: gr0 * 0.75, dis: 9, hiz: -0.22 * 12 / 9 });
    }
    var cv = tuval(ew, eh), c = cv.getContext('2d');
    // 1) arka katman yarım çözünürlükte (yumuşak bulanıklık), sonra büyütülür
    var yk = 0.75, b = tuval(ew * yk, eh * yk), bc = b.getContext('2d');
    bc.scale(yk, yk);
    kalasDuvar(bc, 0, 0, ew, eh, Math.max(60 * U, 70 * Y.s), Pl.duvar, 11, false);
    // tavan kirişleri
    var k = Y.kiris;
    bc.fillStyle = Pl.kirisFill; bc.fillRect(0, 0, ew, k * 1.5);
    kalasDuvar(bc, 0, 0, ew, k * 1.5, k * 0.75, Pl.kiris, 5, true);
    bc.fillStyle = 'rgba(40,18,5,0.45)'; bc.fillRect(0, k * 1.5, ew, 6 * U);
    // kiriş başları (ahşap uç kesitleri)
    for (var kx = 60 * U; kx < ew; kx += 220 * U) {
      bc.fillStyle = Pl.uc1; rr(bc, kx, k * 0.2, 44 * U, k * 1.45, 4 * U); bc.fill();
      bc.fillStyle = Pl.uc2; rr(bc, kx + 4 * U, k * 1.1, 36 * U, k * 0.5, 4 * U); bc.fill();
      bc.strokeStyle = 'rgba(90,45,15,0.6)'; bc.lineWidth = 1.5 * U;
      bc.beginPath(); bc.ellipse(kx + 22 * U, k * 1.35, 10 * U, k * 0.14, 0, 0, TAU); bc.stroke();
    }
    // dikey direkler
    [Y.sx - 46 * U, Y.sx + Y.sw + 14 * U].forEach(function (dx) {
      if (dx < -30 * U || dx > ew) return;
      bc.fillStyle = Pl.direk; bc.fillRect(dx, 0, 32 * U, eh);
      bc.fillStyle = 'rgba(255,220,160,0.25)'; bc.fillRect(dx + 3 * U, 0, 5 * U, eh);
      bc.fillStyle = 'rgba(60,30,10,0.3)'; bc.fillRect(dx + 26 * U, 0, 6 * U, eh);
    });
    if (oda !== 'bal') bandOda(oda, bc, ew, Math.max(10, Math.min(k * 1.5, O.pano.y - 15 * U)), U, Y);
    bc.save(); bc.shadowColor = 'rgba(40,16,2,0.38)'; bc.shadowBlur = 9 * U; bc.shadowOffsetX = 4 * U; bc.shadowOffsetY = 6 * U;
    if (oda !== 'bal') { odaDekor(oda, bc, O, Y, U, Pl); } else {
    if (O.pencere) {
      var pw = O.pencere, wg = bc.createRadialGradient(pw.x + pw.w / 2, pw.y + pw.h / 2, Math.min(pw.w, pw.h) * 0.3, pw.x + pw.w / 2, pw.y + pw.h / 2, Math.max(pw.w, pw.h) * 1.3);
      wg.addColorStop(0, 'rgba(255,225,150,0.38)'); wg.addColorStop(1, 'rgba(255,225,150,0)');
      bc.fillStyle = wg; bc.fillRect(pw.x - pw.w * 1.5, pw.y - pw.h, pw.w * 4, pw.h * 3);
      pencere(bc, pw.x, pw.y, pw.w, pw.h, U);
    }
    if (O.plan) planlar(bc, O.plan.x, O.plan.y, O.plan.w, O.plan.h, U);
    if (O.alet) aletPano2(bc, O.alet.x, O.alet.y, O.alet.w, O.alet.h, U);
    if (O.boru) boru(bc, O.boru.x0, O.boru.x1, O.boru.y, O.boru.d, U);
    O.gostergeler.forEach(function (g) { gosterge(bc, g.x, g.y, g.r); });
    // raflar + kavanozlar + saat
    var R = MF.rnd(77);
    O.raflar.forEach(function (r) {
      if (!r || r.w < 40 * U) return;
      raf(bc, r.x, r.y, r.w, U);
      var jw = Math.min(46 * U, r.w * (r.esya.length > 3 ? 0.17 : r.esya.length > 2 ? 0.2 : 0.3));
      r.esya.forEach(function (e) {
        var ex = r.x + r.w * e.f;
        if (e.t === 'saat') saat(bc, ex, r.y - e.r * 1.08, e.r, U);
        else if (e.t === 'kitap') kitaplar(bc, ex - Math.min(34 * U, r.w * 0.13), r.y, Math.min(32 * U, r.w * 0.13), U, R);
        else if (e.t === 'saksi') saksi(bc, ex, r.y, Math.min(22 * U, r.w * 0.09), U, R);
        else if (e.t === 'fincan') fincan(bc, ex, r.y, Math.min(22 * U, r.w * 0.09), U);
        else if (e.t === 'sise') sise(bc, ex, r.y, Math.min(14 * U, r.w * 0.06), U);
        else kavanoz(bc, ex - jw / 2, r.y, jw, jw * (1.15 + R() * 0.3), U, e.ic, R);
      });
    });
    if (O.saat) saat(bc, O.saat.x, O.saat.y, O.saat.r, U);
    if (O.ucak) ucak(bc, O.ucak.x, O.ucak.y, O.ucak.s, O.ucak.ip);
    }
    bc.restore();
    // lamba kabloları ve başlıkları
    // (lamba kabloları her karede çizilir: lamba çok yavaş sallanır)
    // lambaların duvara düşen sıcak ışık havuzu (durağan, yumuşak)
    O.lambalar.forEach(function (l) {
      var hg = bc.createRadialGradient(l.x, l.y + l.r * 2, 0, l.x, l.y + l.r * 2, l.r * 7);
      hg.addColorStop(0, 'rgba(255,215,140,0.20)'); hg.addColorStop(1, 'rgba(255,215,140,0)');
      bc.fillStyle = hg; bc.fillRect(l.x - l.r * 7, l.y - l.r * 5, l.r * 14, l.r * 14);
    });
    // 2) gün ışığı huzmesi (duvar üzerinde)
    var p = O.pencere;
    if (p) {
    bc.save();
    var lg = bc.createLinearGradient(p.x, p.y, p.x + p.w * 3, p.y + p.h * 3.2);
    lg.addColorStop(0, 'rgba(' + Pl.huzme + ',0.26)'); lg.addColorStop(1, 'rgba(' + Pl.huzme + ',0)');
    bc.fillStyle = lg; bc.beginPath();
    bc.moveTo(p.x + p.w, p.y); bc.lineTo(p.x, p.y + p.h);
    bc.lineTo(p.x + p.w * 2.2, Y.tez); bc.lineTo(p.x + p.w * 4.6, Y.tez); bc.closePath(); bc.fill();
    // pencere kayıtlarının huzme üstündeki gölgesi: ince koyu dilimler (yumuşak, sabit)
    bc.fillStyle = 'rgba(95,45,12,0.10)';
    for (var hi = 0; hi < 2; hi++) {
      var t0 = 0.46 + hi * 0.0, ww = p.w * 0.05;
      bc.beginPath();
      bc.moveTo(p.x + p.w * (0.5 + 0.0) - ww, p.y + p.h * 0.5); bc.lineTo(p.x + p.w * 0.5 + ww, p.y + p.h * 0.5);
      bc.lineTo(p.x + p.w * (3.2 + hi * 0.0) + ww * 3, Y.tez); bc.lineTo(p.x + p.w * 3.2 - ww * 3, Y.tez); bc.closePath(); bc.fill();
      break;
    }
    bc.restore();
    }

    bc.fillStyle = Pl.tint; bc.fillRect(0, 0, ew, eh);  // duvar bir ton loş → parçalar öne çıksın
    // loşluk: kenarlar karanlık, sahne çevresi aydınlık
    var vg = bc.createRadialGradient(ew / 2, Y.sy + Y.sh * 0.45, Math.min(ew, eh) * 0.25, ew / 2, Y.sy + Y.sh * 0.45, Math.max(ew, eh) * 0.8);
    vg.addColorStop(0, Pl.vin0); vg.addColorStop(1, Pl.vin1);
    bc.fillStyle = vg; bc.fillRect(0, 0, ew, eh);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(b, 0, 0, ew, eh);

    // 3) orta delikli pano (net, sakin, düşük kontrast)
    var P = O.pano;
    if (P.w > 60 * U && P.h > 60 * U) {
      c.fillStyle = 'rgba(55,25,5,0.32)'; rr(c, P.x + 8 * U, P.y + 10 * U, P.w, P.h, 10 * U); c.fill();
      var pg = c.createLinearGradient(0, P.y, 0, P.y + P.h);
      pg.addColorStop(0, Pl.panoA); pg.addColorStop(1, Pl.panoB);
      c.fillStyle = pg; rr(c, P.x, P.y, P.w, P.h, 10 * U); c.fill();
      c.save(); rr(c, P.x, P.y, P.w, P.h, 10 * U); c.clip();
      var ad = Math.max(16 * U, 24 * Y.s);
      for (var yy = P.y + ad * 0.8; yy < P.y + P.h; yy += ad) for (var xx = P.x + ad * 0.8; xx < P.x + P.w; xx += ad) {
        c.fillStyle = 'rgba(140,90,40,0.22)'; c.beginPath(); c.arc(xx, yy, 2.4 * U, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,250,230,0.35)'; c.beginPath(); c.arc(xx + 0.8 * U, yy + 1.2 * U, 1.6 * U, 0, PI); c.fill();
      }
      // pano dokusu: sabit, çok soluk kâğıt/mantar lekeleri (önbellekte)
      var RP = MF.rnd(555);
      for (var ni = 0; ni < 220; ni++) {
        var nx = P.x + RP() * P.w, ny = P.y + RP() * P.h, nr = (6 + RP() * 22) * U;
        var ng = c.createRadialGradient(nx, ny, 0, nx, ny, nr);
        var kl = RP() < 0.5;
        ng.addColorStop(0, kl ? 'rgba(150,95,40,0.05)' : 'rgba(255,248,225,0.07)'); ng.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = ng; c.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
      }
      // panoya hafif ışık
      var ig = c.createRadialGradient(P.x + P.w * 0.5, P.y, 0, P.x + P.w * 0.5, P.y, P.w * 0.7);
      var gl = Pl.glow || '255,246,215'; ig.addColorStop(0, 'rgba(' + gl + ',0.35)'); ig.addColorStop(1, 'rgba(' + gl + ',0)');
      c.fillStyle = ig; c.fillRect(P.x, P.y, P.w, P.h);
      // iç gölge (pano çerçevenin içine gömülü görünsün) + tezgâha yakın hafif koyuluk
      c.lineWidth = 26 * U; c.strokeStyle = 'rgba(120,70,25,0.12)'; rr(c, P.x, P.y, P.w, P.h, 10 * U); c.stroke();
      var ag = c.createLinearGradient(0, P.y + P.h * 0.7, 0, P.y + P.h);
      ag.addColorStop(0, 'rgba(120,70,25,0)'); ag.addColorStop(1, 'rgba(120,70,25,0.16)');
      c.fillStyle = ag; c.fillRect(P.x, P.y + P.h * 0.7, P.w, P.h * 0.3);
      if (oda !== 'bal') panoSusu(oda, c, P, U, Pl);
      c.restore();
      c.strokeStyle = Pl.panoK1; c.lineWidth = 12 * U; rr(c, P.x - 6 * U, P.y - 6 * U, P.w + 12 * U, P.h + 6 * U, 12 * U); c.stroke();
      c.strokeStyle = Pl.panoK2; c.lineWidth = 5 * U; rr(c, P.x - 13 * U, P.y - 13 * U, P.w + 26 * U, P.h + 13 * U, 14 * U); c.stroke();
      [[P.x + 18 * U, P.y + 18 * U], [P.x + P.w - 18 * U, P.y + 18 * U], [P.x + 18 * U, P.y + P.h - 18 * U], [P.x + P.w - 18 * U, P.y + P.h - 18 * U]].forEach(function (v) {
        c.fillStyle = 'rgba(60,30,8,0.3)'; c.beginPath(); c.arc(v[0] + 1.5 * U, v[1] + 2 * U, 6 * U, 0, TAU); c.fill();
        var vgd = c.createRadialGradient(v[0] - 2 * U, v[1] - 2 * U, 0, v[0], v[1], 6 * U); vgd.addColorStop(0, '#f6d98a'); vgd.addColorStop(1, '#8a5a1c');
        c.fillStyle = vgd; c.beginPath(); c.arc(v[0], v[1], 6 * U, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(70,40,10,0.8)'; c.lineWidth = 1.4 * U; c.beginPath(); c.moveTo(v[0] - 3.5 * U, v[1] - 1 * U); c.lineTo(v[0] + 3.5 * U, v[1] + 1 * U); c.stroke();
      });
      [].forEach(function (v) { c.fillStyle = '#6b6f70'; c.beginPath(); c.arc(v[0] + (v[0] > P.x ? -12 : 12) * U, v[1] + 12 * U, 4 * U, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(v[0] + (v[0] > P.x ? -13 : 11) * U, v[1] + 11 * U, 1.5 * U, 0, TAU); c.fill(); });
      c.strokeStyle = 'rgba(255,225,170,0.45)'; c.lineWidth = 2 * U; rr(c, P.x + 4 * U, P.y + 4 * U, P.w - 8 * U, P.h - 8 * U, 7 * U); c.stroke();
      // panoda soluk asılı aletler (üst köşelerde, sakin)
      // (yönetici: kaldırıldı — zil ve raflar bu köşeye geldiğinde aletlerle karışıyordu; pano sade kalsın)
    }

    // 4) tezgâh: kalın bal rengi ahşap (sahnenin tabanı)
    var tz = Y.tez, ust = Math.max(12 * U, 22 * Y.s), on = Math.max(eh - tz - ust, 0);
    c.fillStyle = 'rgba(50,22,5,0.35)'; c.fillRect(0, tz - ust - 8 * U, ew, 8 * U);  // duvara gölge
    var tg = c.createLinearGradient(0, tz - ust, 0, tz + ust * 0.4);
    tg.addColorStop(0, Pl.tezA); tg.addColorStop(1, Pl.tezB);
    c.fillStyle = tg; c.fillRect(0, tz - ust, ew, ust * 1.4);
    // üst yüz damarı (yatay, uzun)
    var R2 = MF.rnd(31);
    c.strokeStyle = 'rgba(140,80,30,0.25)'; c.lineWidth = Math.max(1, 1.5 * U);
    for (var gi = 0; gi < 4; gi++) {
      var gy0 = tz - ust + ust * 1.4 * (0.15 + gi * 0.22);
      c.beginPath(); c.moveTo(0, gy0);
      for (var gx = 0; gx <= ew; gx += 40 * U) c.lineTo(gx, gy0 + Math.sin(gx / (90 * U) + R2() * 0.3 + gi) * 1.5 * U);
      c.stroke();
    }
    c.fillStyle = 'rgba(255,240,200,0.55)'; c.fillRect(0, tz - ust, ew, Math.max(1, 2 * U));
    // ön yüz
    var fy = tz + ust * 0.4;
    if (on > 0) {
      kalasDuvar(c, 0, fy, ew, eh - fy, Math.max(30 * U, (eh - fy) / 3.2), Pl.on, 19, true);
      var og = c.createLinearGradient(0, fy, 0, eh);
      og.addColorStop(0, 'rgba(70,30,5,0)'); og.addColorStop(1, 'rgba(60,25,5,0.3)');
      c.fillStyle = og; c.fillRect(0, fy, ew, eh - fy);
      c.fillStyle = 'rgba(80,35,8,0.55)'; c.fillRect(0, fy, ew, Math.max(2, 4 * U));
      c.fillStyle = 'rgba(255,220,160,0.35)'; c.fillRect(0, fy + 4 * U, ew, Math.max(1, 2 * U));
      // tezgâh çekmeceleri (pirinç kulplu) — yalnız geniş ön yüzde (dikey); Feza'nın durduğu sol kısım boş kalır
      var tepsiH = 0;
      try { if (global.ARAYUZ && ARAYUZ.tepsiYuksekligi) tepsiH = +ARAYUZ.tepsiYuksekligi(ew, eh) || 0; } catch (e) { tepsiH = 0; }
      var cy0 = fy + 14 * U, cy1 = eh - tepsiH - 14 * U, chh = cy1 - cy0;
      if (chh > 90 * U) cekmeceler(c, ew * 0.3, cy0, ew * 0.67, chh, U, Pl.cek);
    }
    if (oda !== 'bal') tezOda(oda, c, ew, eh, tz, ust, fy, U);
    if (Pl.serit) { c.fillStyle = Pl.serit; c.fillRect(0, tz + ust * 0.4 - Math.max(1.5, 3 * U), ew, Math.max(2, 4 * U)); }
    // gün ışığının tezgâha düştüğü sıcak leke
    if (p) {
      var lx = p.x + p.w * 3.3, lw = p.w * 2.4;
      var sg = c.createRadialGradient(lx, tz - ust * 0.3, 0, lx, tz - ust * 0.3, lw);
      sg.addColorStop(0, 'rgba(255,240,190,0.30)'); sg.addColorStop(1, 'rgba(255,240,190,0)');
      c.save(); c.beginPath(); c.rect(0, tz - ust, ew, ust * 1.4); c.clip();
      c.fillStyle = sg; c.fillRect(lx - lw, tz - ust, lw * 2, ust * 1.4); c.restore();
    }
    return { anahtar: anahtar(ew, eh, K), tuval: cv, Y: Y, O: O, oda: oda, Pl: Pl, A: animKur(oda, O, Y, U) };
  }


  // ---------- pano süsü: oda tonlu iç bant + köşe/kenar süsleri (hepsi pano kenarında, oyun alanı sade) ----------
  function panoSusu(oda, c, P, U, Pl) {
    var R = MF.rnd(7000 + oda.charCodeAt(0) * 13), bw = 15 * U, i, x, y, S = Math.min(P.w, P.h);
    // iç bant: odanın rengi, belirgin ama içeri taşmaz
    c.lineWidth = bw * 2; c.strokeStyle = Pl.panoK2; c.globalAlpha = 0.55; rr(c, P.x, P.y, P.w, P.h, 10 * U); c.stroke();
    c.lineWidth = bw * 0.7; c.strokeStyle = Pl.panoK1; c.globalAlpha = 0.5; rr(c, P.x + bw * 0.5, P.y + bw * 0.5, P.w - bw, P.h - bw, 8 * U); c.stroke();
    c.globalAlpha = 1;
    var cs = Math.max(40 * U, Math.min(S * 0.1, 78 * U));        // köşe süsü boyu
    var ust = P.y + bw, sol = P.x + bw, sag = P.x + P.w - bw, alt = P.y + P.h - bw;
    if (oda === 'gece') {
      // sol üst: hilal ay, sağ üst: yıldız öbeği; kenarlarda küçük yıldızlar; ateşböcekleri
      isik(c, sol + cs * 0.55, ust + cs * 0.55, cs * 0.95, '255,226,150', 0.55);
      c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(sol + cs * 0.55, ust + cs * 0.55, cs * 0.38, 0, TAU); c.fill();
      c.fillStyle = Pl.panoA; c.beginPath(); c.arc(sol + cs * 0.72, ust + cs * 0.46, cs * 0.34, 0, TAU); c.fill();
      yildizSekli(c, sag - cs * 0.5, ust + cs * 0.5, cs * 0.32, 0.45, '#ffe9a8'); yildizSekli(c, sag - cs * 1.15, ust + cs * 0.3, cs * 0.17, 0.45, '#fff3c8'); yildizSekli(c, sag - cs * 0.3, ust + cs * 1.15, cs * 0.15, 0.45, '#fff3c8');
      for (i = 0; i < 14; i++) { x = P.x + (0.16 + R() * 0.68) * P.w; y = (i % 2 ? ust + 4 * U : alt - 4 * U); if (i % 2 === 0 && x < P.x + P.w * 0.2) continue; yildizSekli(c, x, y, (3 + R() * 3) * U, 0.45, 'rgba(255,240,190,0.9)'); }
      for (i = 0; i < 12; i++) { var side = i % 2 ? sag - 8 * U : sol + 8 * U; y = P.y + (0.18 + R() * 0.55) * P.h; isik(c, side, y, 10 * U, '255,236,150', 0.75); c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(side, y, 1.8 * U, 0, TAU); c.fill(); }
    } else if (oda === 'sera') {
      // kenarlarda sarmaşık, köşelerde büyük yapraklar, küçük çiçekler
      var yes = ['#3f8a40', '#4e9a46', '#5fae52', '#2f7a3c'];
      [[sol, ust, 0.7], [sag, ust, PI - 0.7], [sol, alt, -0.7], [sag, alt, PI + 0.7]].forEach(function (k) {
        for (i = 0; i < 6; i++) yaprak(c, k[0], k[1], cs * (0.7 + R() * 0.45), k[2] + (i - 2.5) * 0.28, yes[(R() * 4) | 0]);
      });
      for (i = 0; i < 26; i++) {
        var t = (i + 0.5) / 26, tx = i % 2 ? P.x + P.w * t : P.x + P.w * (1 - t);
        yaprak(c, P.x + 2 * U, P.y + cs + (P.h - cs * 2) * t, (11 + R() * 9) * U, (R() - 0.5) * 1.2 - 0.2, yes[(R() * 4) | 0]);
        yaprak(c, P.x + P.w - 2 * U, P.y + cs + (P.h - cs * 2) * t, (11 + R() * 9) * U, PI + (R() - 0.5) * 1.2 + 0.2, yes[(R() * 4) | 0]);
        if (tx > P.x + cs * 1.4 && tx < P.x + P.w - cs * 1.4) yaprak(c, tx, P.y + 1 * U, (10 + R() * 8) * U, PI / 2 + (R() - 0.5) * 1.1, yes[(R() * 4) | 0]);
      }
      var fl = ['#ffd24a', '#ff9fc0', '#ffffff', '#ffb070'];
      for (i = 0; i < 12; i++) { x = i % 2 ? sol + 5 * U : sag - 5 * U; y = P.y + cs * 1.3 + R() * (P.h - cs * 2.6); c.fillStyle = fl[i % 4]; c.beginPath(); c.arc(x, y, 3.6 * U, 0, TAU); c.fill(); c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(x, y, 1.3 * U, 0, TAU); c.fill(); }
    } else if (oda === 'cati') {
      // kiriş gölgesi (üstte kalın), köşelerde ahşap kama, sol üstte uçurtma, kenarlarda kiremit rengi çıtalar
      var kg = c.createLinearGradient(0, P.y, 0, P.y + cs * 1.4); kg.addColorStop(0, 'rgba(80,28,8,0.5)'); kg.addColorStop(1, 'rgba(80,28,8,0)');
      c.fillStyle = kg; c.fillRect(P.x, P.y, P.w, cs * 1.4);
      c.fillStyle = 'rgba(90,40,14,0.55)'; c.fillRect(P.x, P.y + bw * 0.3, P.w, 7 * U);
      [[P.x, 1], [P.x + P.w, -1]].forEach(function (k) {
        c.fillStyle = 'rgba(110,52,20,0.7)'; c.beginPath(); c.moveTo(k[0], P.y); c.lineTo(k[0] + k[1] * cs * 1.25, P.y); c.lineTo(k[0], P.y + cs * 1.25); c.closePath(); c.fill();
        c.fillStyle = '#d7a640'; c.beginPath(); c.arc(k[0] + k[1] * cs * 0.4, P.y + cs * 0.4, 3.4 * U, 0, TAU); c.fill();
      });
      var ux = sag - cs * 1.0, uy = ust + cs * 1.05, ur = cs * 0.42;          // uçurtma
      c.strokeStyle = 'rgba(90,40,14,0.7)'; c.lineWidth = 1.4 * U; c.beginPath(); c.moveTo(ux, uy + ur * 1.2); c.quadraticCurveTo(ux + ur * 0.6, uy + ur * 2.2, ux - ur * 0.2, uy + ur * 3.2); c.stroke();
      c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(ux, uy - ur * 1.2); c.lineTo(ux + ur * 0.85, uy); c.lineTo(ux, uy + ur * 1.2); c.lineTo(ux - ur * 0.85, uy); c.closePath(); c.fill();
      c.fillStyle = '#e8574a'; c.beginPath(); c.moveTo(ux, uy - ur * 1.2); c.lineTo(ux + ur * 0.85, uy); c.lineTo(ux, uy); c.closePath(); c.fill();
      c.fillStyle = '#3f8fd9'; c.beginPath(); c.moveTo(ux, uy); c.lineTo(ux - ur * 0.85, uy); c.lineTo(ux, uy + ur * 1.2); c.closePath(); c.fill();
      var rk = ['#e8574a', '#3f8fd9', '#4fb06b']; for (i = 0; i < 3; i++) { c.fillStyle = rk[i]; c.beginPath(); c.arc(ux + Math.sin(i * 1.6) * ur * 0.4, uy + ur * (1.6 + i * 0.55), ur * 0.14, 0, TAU); c.fill(); }
      for (i = 0; i < 9; i++) { y = P.y + cs * 1.5 + R() * (P.h - cs * 3); c.fillStyle = 'rgba(100,44,18,0.35)'; c.fillRect(i % 2 ? P.x : P.x + P.w - 7 * U, y, 7 * U, 22 * U); }
    } else if (oda === 'kis') {
      // köşelerde kar birikintisi, kenarlarda buz/kar, buğulu köşeler
      [[P.x, P.y], [P.x + P.w, P.y]].forEach(function (k, ki) {
        var bg = c.createRadialGradient(k[0], k[1], 0, k[0], k[1], cs * 2.3); bg.addColorStop(0, 'rgba(255,255,255,0.75)'); bg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = bg; c.fillRect(k[0] - cs * 2.3, k[1] - cs * 2.3, cs * 4.6, cs * 4.6);
      });
      c.fillStyle = '#ffffff';
      [[P.x, P.y, 1], [P.x + P.w, P.y, -1]].forEach(function (k) {
        c.beginPath(); c.moveTo(k[0], k[1]); c.lineTo(k[0] + k[2] * cs * 1.5, k[1]); c.quadraticCurveTo(k[0] + k[2] * cs * 0.6, k[1] + cs * 0.35, k[0] + k[2] * cs * 0.2, k[1] + cs * 1.5); c.lineTo(k[0], k[1] + cs * 1.5); c.fill();
      });
      for (i = 0; i < 18; i++) { x = P.x + cs * 1.4 + R() * (P.w - cs * 2.8); c.beginPath(); c.moveTo(x, P.y); c.lineTo(x + (3 + R() * 3) * U, P.y); c.lineTo(x + 1.5 * U, P.y + (8 + R() * 18) * U); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fill(); }
      for (i = 0; i < 4; i++) {
        var bx = i % 2 ? sag - cs * 0.3 : sol + cs * 0.3, by = i < 2 ? alt - cs * 0.3 : ust + cs * 2, bgl = c.createRadialGradient(bx, by, 0, bx, by, cs * 1.1);
        bgl.addColorStop(0, 'rgba(255,255,255,0.45)'); bgl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = bgl; c.fillRect(bx - cs * 1.1, by - cs * 1.1, cs * 2.2, cs * 2.2);
      }
      for (i = 0; i < 12; i++) { x = i % 2 ? sag - 8 * U : sol + 8 * U; y = P.y + cs * 1.7 + R() * (P.h - cs * 3.4); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, (2 + R() * 3) * U, 0, TAU); c.fill(); }
    } else if (oda === 'altin') {
      // pirinç köşelikler (kıvrımlı), kenarlarda altın perçin dizisi, kenar parıltısı
      var pg2 = '#a8761c', pg3 = '#ffe08a';
      [[P.x, P.y, 1, 1], [P.x + P.w, P.y, -1, 1], [P.x, P.y + P.h, 1, -1], [P.x + P.w, P.y + P.h, -1, -1]].forEach(function (k) {
        var s = cs * (k[3] > 0 ? 1.15 : 0.7);
        c.fillStyle = pg2; c.beginPath(); c.moveTo(k[0], k[1]); c.lineTo(k[0] + k[2] * s * 1.25, k[1]); c.quadraticCurveTo(k[0] + k[2] * s * 0.4, k[1] + k[3] * s * 0.4, k[0] + k[2] * 0, k[1] + k[3] * s * 1.25); c.closePath(); c.fill();
        c.strokeStyle = pg3; c.lineWidth = 2.2 * U; c.beginPath(); c.moveTo(k[0] + k[2] * s * 0.12, k[1] + k[3] * s * 1.0); c.quadraticCurveTo(k[0] + k[2] * s * 0.4, k[1] + k[3] * s * 0.4, k[0] + k[2] * s * 1.0, k[1] + k[3] * s * 0.12); c.stroke();
        c.fillStyle = pg3; c.beginPath(); c.arc(k[0] + k[2] * s * 0.34, k[1] + k[3] * s * 0.34, 4.4 * U, 0, TAU); c.fill();
      });
      for (i = 1; i < 30; i++) { x = P.x + P.w * i / 30; if (x < P.x + cs * 1.4 || x > P.x + P.w - cs * 1.4) continue; c.fillStyle = pg3; c.beginPath(); c.arc(x, P.y + 7 * U, 2.6 * U, 0, TAU); c.fill(); }
      for (i = 1; i < 14; i++) { y = P.y + P.h * i / 14; if (y < P.y + cs * 1.4 || y > P.y + P.h - cs * 0.9) continue; c.fillStyle = pg3; c.beginPath(); c.arc(P.x + 7 * U, y, 2.6 * U, 0, TAU); c.arc(P.x + P.w - 7 * U, y, 2.6 * U, 0, TAU); c.fill(); }
    }
  }
  // ---------- tezgâh/zemin: odaya göre doku ----------
  function tezOda(oda, c, ew, eh, tz, ust, fy, U) {
    var R = MF.rnd(8000 + oda.charCodeAt(0)), x, i, ty = tz - ust;
    if (oda === 'gece') {            // koyu ceviz: ince parlak damar + sıcak lamba yansıması
      c.fillStyle = 'rgba(30,14,40,0.18)'; c.fillRect(0, ty, ew, ust * 1.4);
      c.fillStyle = 'rgba(255,214,120,0.18)'; c.fillRect(0, ty, ew, Math.max(1, 2 * U));
      for (i = 0; i < 16; i++) { x = (i + R() * 0.8) * ew / 16; isik(c, x, ty + ust * 0.5, 14 * U, '255,226,150', 0.35); }
    } else if (oda === 'sera') {     // taş döşeme: derzler + küçük saksı sırası
      c.strokeStyle = 'rgba(90,86,70,0.5)'; c.lineWidth = Math.max(1, 1.6 * U);
      for (x = 0; x < ew; x += 90 * U) { c.beginPath(); c.moveTo(x, ty); c.lineTo(x - 8 * U, fy); c.stroke(); }
      for (x = 40 * U; x < ew; x += 190 * U) { if (x > ew * 0.1 && x < ew * 0.78 && R() < 0.95) bitki(c, x, ty + 3 * U, 20 * U, U, R, (x / U | 0) % 3); }
    } else if (oda === 'cati') {     // eski tahta: koyu çivi dizileri, aşınma
      c.strokeStyle = 'rgba(70,40,18,0.45)'; c.lineWidth = Math.max(1, 1.6 * U);
      for (x = 70 * U; x < ew; x += 120 * U) { c.beginPath(); c.moveTo(x, ty); c.lineTo(x + 3 * U, fy); c.stroke(); c.fillStyle = 'rgba(50,28,10,0.6)'; c.beginPath(); c.arc(x + 10 * U, ty + ust * 0.6, 2.2 * U, 0, TAU); c.fill(); }
    } else if (oda === 'kis') {      // karlı: üst yüzde kar örtüsü, kabarık birikintiler
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, ty + ust * 0.7);
      for (x = 0; x <= ew; x += 30 * U) c.lineTo(x, ty + ust * 0.2 - Math.abs(Math.sin(x / (70 * U) + 1)) * ust * 0.28);
      c.lineTo(ew, ty + ust * 0.7); c.closePath(); c.fill();
      c.fillStyle = 'rgba(160,190,225,0.45)'; c.fillRect(0, ty + ust * 0.62, ew, Math.max(1, 3 * U));
    } else if (oda === 'altin') {    // cilalı: parlak vurgu + yansıma
      var cg = c.createLinearGradient(0, ty, ew, ty); cg.addColorStop(0, 'rgba(255,250,200,0)'); cg.addColorStop(0.3, 'rgba(255,250,200,0.55)'); cg.addColorStop(0.5, 'rgba(255,250,200,0)'); cg.addColorStop(0.8, 'rgba(255,250,200,0.45)'); cg.addColorStop(1, 'rgba(255,250,200,0)');
      c.fillStyle = cg; c.fillRect(0, ty, ew, ust * 1.4);
      c.fillStyle = 'rgba(120,70,10,0.5)'; c.fillRect(0, ty + ust * 1.15, ew, Math.max(1, 2.5 * U));
    }
  }

  function cekmeceler(c, x, y, w, h, U, ck) {
    ck = ck || ['#d9994f', '#c4823d'];
    var n = 3, ara = 12 * U, cw = (w - ara * (n - 1)) / n;
    for (var i = 0; i < n; i++) {
      var dx = x + i * (cw + ara);
      c.fillStyle = 'rgba(70,30,6,0.35)'; rr(c, dx - 2 * U, y - 2 * U, cw + 4 * U, h + 4 * U, 8 * U); c.fill();
      var g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, ck[0]); g.addColorStop(1, ck[1]);
      c.fillStyle = g; rr(c, dx, y, cw, h, 7 * U); c.fill();
      c.strokeStyle = 'rgba(255,225,170,0.4)'; c.lineWidth = 2 * U; rr(c, dx + 3 * U, y + 3 * U, cw - 6 * U, h - 6 * U, 5 * U); c.stroke();
      c.strokeStyle = 'rgba(110,55,15,0.18)'; c.lineWidth = 1.5 * U;   // ahşap damarı
      for (var g2 = 1; g2 < 4; g2++) { var gy = y + h * g2 / 4; c.beginPath(); c.moveTo(dx + 8 * U, gy); c.quadraticCurveTo(dx + cw / 2, gy + (g2 % 2 ? 4 : -4) * U, dx + cw - 8 * U, gy); c.stroke(); }
      // pirinç kulp (yarım ay)
      var kx = dx + cw / 2, ky = y + h * 0.42, kr = Math.min(cw * 0.16, 26 * U);
      c.fillStyle = 'rgba(60,25,5,0.35)'; c.beginPath(); c.ellipse(kx, ky + 4 * U, kr * 1.05, kr * 0.55, 0, 0, PI); c.fill();
      var bg = c.createLinearGradient(kx - kr, 0, kx + kr, 0);
      bg.addColorStop(0, '#9c6a22'); bg.addColorStop(0.45, '#f6d27a'); bg.addColorStop(1, '#8a5a1a');
      c.fillStyle = bg; c.beginPath(); c.moveTo(kx - kr, ky); c.lineTo(kx + kr, ky);
      c.ellipse(kx, ky, kr, kr * 0.5, 0, 0, PI); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(80,45,10,0.7)'; c.lineWidth = 1.5 * U; c.stroke();
      [-1, 1].forEach(function (k) { c.fillStyle = '#6b4512'; c.beginPath(); c.arc(kx + k * kr * 0.8, ky - 1 * U, 2.5 * U, 0, TAU); c.fill(); });
      // küçük etiket çerçevesi (boş, yazı yok)
      c.fillStyle = 'rgba(240,215,160,0.85)'; rr(c, kx - kr * 0.7, y + h * 0.12, kr * 1.4, kr * 0.6, 3 * U); c.fill();
      c.strokeStyle = '#b08030'; c.lineWidth = 2 * U; c.stroke();
    }
  }

  function aletPanosuSade(c, x, y, w, h, U) {
    // panonun kendisi zaten var: yalnız aletler
    var metal = '#8d8a84', tahta = '#a7743f';
    var cx = x + w * 0.2, cy = y + h * 0.12;
    c.fillStyle = tahta; rr(c, cx - 5 * U, cy, 10 * U, h * 0.8, 4 * U); c.fill();
    c.fillStyle = metal; rr(c, cx - 22 * U, cy - 8 * U, 44 * U, 18 * U, 4 * U); c.fill();
    var ax = x + w * 0.52, ay = y + h * 0.08, L = h * 0.88;
    c.strokeStyle = metal; c.lineWidth = 11 * U; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay + 14 * U); c.lineTo(ax, ay + L - 14 * U); c.stroke();
    c.fillStyle = metal; c.beginPath(); c.arc(ax, ay + 10 * U, 15 * U, 0, TAU); c.fill();
    c.beginPath(); c.arc(ax, ay + L - 12 * U, 13 * U, 0, TAU); c.fill();
    c.fillStyle = '#ead0a0'; c.fillRect(ax - 6 * U, ay - 8 * U, 12 * U, 18 * U);
    c.beginPath(); c.arc(ax, ay + L - 12 * U, 6 * U, 0, TAU); c.fill();
    var px = x + w * 0.82, py = y + h * 0.4;
    c.save(); c.translate(px, py);
    c.fillStyle = '#c0705a';
    [-1, 1].forEach(function (k) { c.save(); c.rotate(k * 0.12); rr(c, -5 * U + k * 6 * U, 0, 10 * U, h * 0.56, 5 * U); c.fill(); c.restore(); });
    c.fillStyle = metal; c.beginPath(); c.moveTo(-9 * U, 2 * U); c.lineTo(-3 * U, -h * 0.32); c.lineTo(3 * U, -h * 0.32); c.lineTo(9 * U, 2 * U); c.fill();
    c.restore();
  }

  function anahtar(ew, eh, K) { return ew + 'x' + eh + ':' + (K ? [K.s.toFixed(4), Math.round(K.ox), Math.round(K.oy)].join(',') : '-'); }

  // ---------- her kare ----------
  function lambaCiz(ctx, l0, U, zaman, i) {
    // çok yavaş, küçük sallanma (tavandaki askı noktası etrafında); ışık sabit parlaklıkta kalır
    var aci = 0.022 * Math.sin(zaman * 0.55 + i * 1.9);
    ctx.save(); ctx.translate(l0.x, 0); ctx.rotate(aci);
    var l = { x: 0, y: l0.y, r: l0.r };
    ctx.strokeStyle = '#3d2412'; ctx.lineWidth = 3 * U; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, l.y - l.r * 0.7); ctx.stroke();
    // ışık konisi (aşağı doğru, hızla sönümlenir: panonun yalnız üst kenarını ısıtır)
    var ks = koniResim(), kw = l.r * 9, kh = l.r * (l0.koniBoy || 11);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.42;
    ctx.drawImage(ks, -kw / 2, l.y + l.r * 0.15, kw, kh); ctx.restore();
    lambaGovde(ctx, l, U, zaman, i);
    ctx.restore();
  }
  function lambaGovde(ctx, l, U, zaman, i) {
    var nefes = 0.92 + 0.08 * Math.sin(zaman * 0.8 + i * 2.1);
    var sp = parlakResim(), R = l.r * 9 * (0.95 + 0.05 * nefes);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * nefes;
    ctx.drawImage(sp, l.x - R / 2, l.y + l.r * 0.2 - R / 2, R, R);
    ctx.globalAlpha = 0.35 * nefes; var R2 = R * 0.45;
    ctx.drawImage(sp, l.x - R2 / 2, l.y + l.r * 0.3 - R2 / 2, R2, R2);
    ctx.restore();
    // başlık (pirinç kubbe)
    var r = l.r;
    var g = ctx.createLinearGradient(l.x - r, 0, l.x + r, 0);
    g.addColorStop(0, '#9c6a22'); g.addColorStop(0.4, '#f0c062'); g.addColorStop(1, '#8a5a1a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(l.x - r * 0.25, l.y - r * 0.75); ctx.lineTo(l.x + r * 0.25, l.y - r * 0.75);
    ctx.quadraticCurveTo(l.x + r * 1.05, l.y - r * 0.3, l.x + r * 1.1, l.y + r * 0.2); ctx.lineTo(l.x - r * 1.1, l.y + r * 0.2);
    ctx.quadraticCurveTo(l.x - r * 1.05, l.y - r * 0.3, l.x - r * 0.25, l.y - r * 0.75); ctx.fill();
    ctx.strokeStyle = 'rgba(80,45,10,0.8)'; ctx.lineWidth = 2 * U; ctx.stroke();
    // ampul
    ctx.fillStyle = 'rgba(255,248,215,' + (0.85 + 0.15 * nefes) + ')';
    ctx.beginPath(); ctx.arc(l.x, l.y + r * 0.28, r * 0.38, 0, PI); ctx.fill();
  }

  var ATOLYE = {
    ciz: function (ctx, ew, eh, K, zaman) {
      try {
        zaman = zaman || 0;
        var a = anahtar(ew, eh, K), oda = odaAdi(zaman); oda = BENZER[oda] || oda;
        // kamera kayarsa (aynı ekran boyu) en çok 0.3 sn'de bir yeniden kur: her karede ağır çizim olmasın; oda değişince hemen yenile
        if (!onb || onb.oda !== oda || (onb.anahtar !== a && (onb.ew !== ew || onb.eh !== eh || Math.abs(zaman - onb.t) > 0.3))) {
          onb = kur(ew, eh, K, oda); onb.ew = ew; onb.eh = eh; onb.t = zaman;
        }
        ctx.drawImage(onb.tuval, 0, 0);
        var O = onb.O, U = onb.Y.U;
        for (var i = 0; i < O.disliler.length; i++) {
          var d = O.disliler[i], sp = disliResim(d.r, d.dis, i % 2 ? '#f6d27a' : '#e8b44c', i % 2 ? '#b07a26' : '#a06818');
          ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(zaman * d.hiz + (i % 2 ? PI / d.dis : 0));
          ctx.globalAlpha = 0.9; ctx.drawImage(sp, -sp.width / 2, -sp.height / 2); ctx.restore();
        }
        ctx.globalAlpha = 1;
        for (var j = 0; j < O.lambalar.length; j++) lambaCiz(ctx, O.lambalar[j], U, zaman, j);
        if (onb.oda !== 'bal') odaAnim(ctx, onb.A, O, onb.Y, U, zaman);
      } catch (e) { MF.hata('atolye', e); }
    },
    cizOn: function (ctx, ew, eh, K, zaman) {
      try {
        if (!onb) return;
        zaman = zaman || 0;
        var O = onb.O, Y = onb.Y, U = Y.U, p = O.pencere;
        if (!p) return;
        // çok hafif huzme
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var lg = ctx.createLinearGradient(p.x, p.y, p.x + p.w * 3, p.y + p.h * 3);
        var hr = onb.Pl.huzmeOn; lg.addColorStop(0, 'rgba(' + hr + ',0.035)'); lg.addColorStop(0.5, 'rgba(' + hr + ',0.02)'); lg.addColorStop(1, 'rgba(' + hr + ',0)');
        ctx.fillStyle = lg;
        for (var h = 0; h < 3; h++) {  // üst üste daralan huzmeler → yumuşak kenar
          var d = (2 - h) * 0.25;
          ctx.beginPath();
          ctx.moveTo(p.x + p.w * (0.85 - d * 0.3), p.y + p.h * d * 0.3); ctx.lineTo(p.x + p.w * d * 0.4, p.y + p.h * (0.9 - d * 0.2));
          ctx.lineTo(p.x + p.w * (2.4 + d), Y.tez); ctx.lineTo(p.x + p.w * (4.3 - d), Y.tez); ctx.closePath(); ctx.fill();
        }
        // toz zerreleri: yalnız huzmenin İÇİNDE, çok seyrek ve soluk; huzme boyunca dağınık (çizgi gibi dizilmez)
        var R = MF.rnd(4242);
        var ax = p.x + p.w * 0.6, ay = p.y + p.h * 0.5, bx0 = p.x + p.w * 2.6, bx1 = p.x + p.w * 4.1;
        for (var i = 0; i < 14; i++) {
          var v = 0.15 + R() * 0.75, u = R(), hz = 0.004 + R() * 0.006, faz = R() * TAU, boy = (1 + R() * 1.2) * U;
          var t = (v + Math.sin(zaman * hz * 6 + faz) * 0.04);
          var ux = ax + ((bx0 + (bx1 - bx0) * u) - ax) * t + Math.sin(zaman * 0.3 + faz) * 6 * U;
          var uy = ay + (Y.tez - ay) * t - ((zaman * 4 * U + faz * 40 * U) % (60 * U));
          var al = 0.08 + 0.07 * Math.sin(zaman * 0.9 + faz);
          if (al <= 0.02) continue;
          ctx.fillStyle = 'rgba(255,240,200,' + al.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(ux, uy, boy, 0, TAU); ctx.fill();
        }
        ctx.restore();
      } catch (e) { MF.hata('atolye on', e); }
    },
    sifirla: function () { onb = null; },
    // oda adı (ODALAR); no verilmezse şu anki bölümün odası
    oda: function (no) { return no == null ? odaAdi(0.0001 + (global.performance ? performance.now() / 1000 : 0)) : odaNo(no); },
    odaZorla: function (ad) { zorlaOda = ODALAR.indexOf(ad) >= 0 ? ad : null; onb = null; },
    odalar: ODALAR.slice()
  };
  global.ATOLYE = ATOLYE;
})(window);
