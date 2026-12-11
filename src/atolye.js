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

  // ---------- önbellek: tüm durağan resim ----------
  function kur(ew, eh, K) {
    var Y = yerlesim(ew, eh, K), O = konumlar(Y), U = Y.U;
    var cv = tuval(ew, eh), c = cv.getContext('2d');
    // 1) arka katman yarım çözünürlükte (yumuşak bulanıklık), sonra büyütülür
    var yk = 0.75, b = tuval(ew * yk, eh * yk), bc = b.getContext('2d');
    bc.scale(yk, yk);
    kalasDuvar(bc, 0, 0, ew, eh, Math.max(60 * U, 70 * Y.s), ['#c98a42', '#bf803b', '#cf9249', '#c48540', '#cc8d46'], 11, false);
    // tavan kirişleri
    var k = Y.kiris;
    bc.fillStyle = '#7a4520'; bc.fillRect(0, 0, ew, k * 1.5);
    kalasDuvar(bc, 0, 0, ew, k * 1.5, k * 0.75, ['#8a522a', '#7d4824', '#94592e'], 5, true);
    bc.fillStyle = 'rgba(40,18,5,0.45)'; bc.fillRect(0, k * 1.5, ew, 6 * U);
    // kiriş başları (ahşap uç kesitleri)
    for (var kx = 60 * U; kx < ew; kx += 220 * U) {
      bc.fillStyle = '#6a3a18'; rr(bc, kx, k * 0.2, 44 * U, k * 1.45, 4 * U); bc.fill();
      bc.fillStyle = '#a86b36'; rr(bc, kx + 4 * U, k * 1.1, 36 * U, k * 0.5, 4 * U); bc.fill();
      bc.strokeStyle = 'rgba(90,45,15,0.6)'; bc.lineWidth = 1.5 * U;
      bc.beginPath(); bc.ellipse(kx + 22 * U, k * 1.35, 10 * U, k * 0.14, 0, 0, TAU); bc.stroke();
    }
    // dikey direkler
    [Y.sx - 46 * U, Y.sx + Y.sw + 14 * U].forEach(function (dx) {
      if (dx < -30 * U || dx > ew) return;
      bc.fillStyle = '#9b5f2e'; bc.fillRect(dx, 0, 32 * U, eh);
      bc.fillStyle = 'rgba(255,220,160,0.25)'; bc.fillRect(dx + 3 * U, 0, 5 * U, eh);
      bc.fillStyle = 'rgba(60,30,10,0.3)'; bc.fillRect(dx + 26 * U, 0, 6 * U, eh);
    });
    bc.save(); bc.shadowColor = 'rgba(40,16,2,0.38)'; bc.shadowBlur = 9 * U; bc.shadowOffsetX = 4 * U; bc.shadowOffsetY = 6 * U;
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
    lg.addColorStop(0, 'rgba(255,236,170,0.26)'); lg.addColorStop(1, 'rgba(255,236,170,0)');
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

    bc.fillStyle = 'rgba(95,45,12,0.14)'; bc.fillRect(0, 0, ew, eh);  // duvar bir ton loş → parçalar öne çıksın
    // loşluk: kenarlar karanlık, sahne çevresi aydınlık
    var vg = bc.createRadialGradient(ew / 2, Y.sy + Y.sh * 0.45, Math.min(ew, eh) * 0.25, ew / 2, Y.sy + Y.sh * 0.45, Math.max(ew, eh) * 0.8);
    vg.addColorStop(0, 'rgba(60,25,5,0)'); vg.addColorStop(1, 'rgba(60,25,5,0.45)');
    bc.fillStyle = vg; bc.fillRect(0, 0, ew, eh);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(b, 0, 0, ew, eh);

    // 3) orta delikli pano (net, sakin, düşük kontrast)
    var P = O.pano;
    if (P.w > 60 * U && P.h > 60 * U) {
      c.fillStyle = 'rgba(55,25,5,0.32)'; rr(c, P.x + 8 * U, P.y + 10 * U, P.w, P.h, 10 * U); c.fill();
      var pg = c.createLinearGradient(0, P.y, 0, P.y + P.h);
      pg.addColorStop(0, '#ecc994'); pg.addColorStop(1, '#ddb27a');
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
      ig.addColorStop(0, 'rgba(255,246,215,0.35)'); ig.addColorStop(1, 'rgba(255,246,215,0)');
      c.fillStyle = ig; c.fillRect(P.x, P.y, P.w, P.h);
      // iç gölge (pano çerçevenin içine gömülü görünsün) + tezgâha yakın hafif koyuluk
      c.lineWidth = 26 * U; c.strokeStyle = 'rgba(120,70,25,0.12)'; rr(c, P.x, P.y, P.w, P.h, 10 * U); c.stroke();
      var ag = c.createLinearGradient(0, P.y + P.h * 0.7, 0, P.y + P.h);
      ag.addColorStop(0, 'rgba(120,70,25,0)'); ag.addColorStop(1, 'rgba(120,70,25,0.16)');
      c.fillStyle = ag; c.fillRect(P.x, P.y + P.h * 0.7, P.w, P.h * 0.3);
      c.restore();
      c.strokeStyle = '#9a5f2c'; c.lineWidth = 12 * U; rr(c, P.x - 6 * U, P.y - 6 * U, P.w + 12 * U, P.h + 6 * U, 12 * U); c.stroke();
      c.strokeStyle = '#c2843f'; c.lineWidth = 5 * U; rr(c, P.x - 13 * U, P.y - 13 * U, P.w + 26 * U, P.h + 13 * U, 14 * U); c.stroke();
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
    tg.addColorStop(0, '#e8b268'); tg.addColorStop(1, '#d69a4c');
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
      kalasDuvar(c, 0, fy, ew, eh - fy, Math.max(30 * U, (eh - fy) / 3.2), ['#cf8b44', '#c5823e', '#d4914a'], 19, true);
      var og = c.createLinearGradient(0, fy, 0, eh);
      og.addColorStop(0, 'rgba(70,30,5,0)'); og.addColorStop(1, 'rgba(60,25,5,0.3)');
      c.fillStyle = og; c.fillRect(0, fy, ew, eh - fy);
      c.fillStyle = 'rgba(80,35,8,0.55)'; c.fillRect(0, fy, ew, Math.max(2, 4 * U));
      c.fillStyle = 'rgba(255,220,160,0.35)'; c.fillRect(0, fy + 4 * U, ew, Math.max(1, 2 * U));
      // tezgâh çekmeceleri (pirinç kulplu) — yalnız geniş ön yüzde (dikey); Feza'nın durduğu sol kısım boş kalır
      var tepsiH = 0;
      try { if (global.ARAYUZ && ARAYUZ.tepsiYuksekligi) tepsiH = +ARAYUZ.tepsiYuksekligi(ew, eh) || 0; } catch (e) { tepsiH = 0; }
      var cy0 = fy + 14 * U, cy1 = eh - tepsiH - 14 * U, chh = cy1 - cy0;
      if (chh > 90 * U) cekmeceler(c, ew * 0.3, cy0, ew * 0.67, chh, U);
    }
    // gün ışığının tezgâha düştüğü sıcak leke
    if (p) {
      var lx = p.x + p.w * 3.3, lw = p.w * 2.4;
      var sg = c.createRadialGradient(lx, tz - ust * 0.3, 0, lx, tz - ust * 0.3, lw);
      sg.addColorStop(0, 'rgba(255,240,190,0.30)'); sg.addColorStop(1, 'rgba(255,240,190,0)');
      c.save(); c.beginPath(); c.rect(0, tz - ust, ew, ust * 1.4); c.clip();
      c.fillStyle = sg; c.fillRect(lx - lw, tz - ust, lw * 2, ust * 1.4); c.restore();
    }
    return { anahtar: anahtar(ew, eh, K), tuval: cv, Y: Y, O: O };
  }

  function cekmeceler(c, x, y, w, h, U) {
    var n = 3, ara = 12 * U, cw = (w - ara * (n - 1)) / n;
    for (var i = 0; i < n; i++) {
      var dx = x + i * (cw + ara);
      c.fillStyle = 'rgba(70,30,6,0.35)'; rr(c, dx - 2 * U, y - 2 * U, cw + 4 * U, h + 4 * U, 8 * U); c.fill();
      var g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#d9994f'); g.addColorStop(1, '#c4823d');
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
        var a = anahtar(ew, eh, K);
        // kamera kayarsa (aynı ekran boyu) en çok 0.3 sn'de bir yeniden kur: her karede ağır çizim olmasın
        if (!onb || (onb.anahtar !== a && (onb.ew !== ew || onb.eh !== eh || Math.abs(zaman - onb.t) > 0.3))) {
          onb = kur(ew, eh, K); onb.ew = ew; onb.eh = eh; onb.t = zaman;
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
        lg.addColorStop(0, 'rgba(255,220,150,0.035)'); lg.addColorStop(0.5, 'rgba(255,220,150,0.02)'); lg.addColorStop(1, 'rgba(255,220,150,0)');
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
    sifirla: function () { onb = null; }
  };
  global.ATOLYE = ATOLYE;
})(window);
