/* Mucit Feza — ARAYUZ (arayuz ajanı). Sözleşme: SPEC.md
   Her şey tuvalde, ekran uzayında (ekran pikseli = CSS pikseli × DPR) çizilir. Yazı yok ("MUCİT FEZA" ve rakamlar hariç).
   Komutlar motora: OLAY.emit('arayuz', {komut, ...})  komut: 'basla','bolumSec'{no},'calistir','sifirla','ev','sonraki','tekrar','tepsidenAl'{tip,x,y,id}
   Çizim: ARAYUZ.ciz(ctx, ew, eh, d, zaman), ARAYUZ.baslik(ctx, ew, eh, d, zaman); d = {durum, bolum, tepsi:[{tip,kalan}], ipucu, K, kazanilan, surukTip}
   (d eksikse OYUN.bilgi(), OYUN.ipucu, OYUN.K ve BOLUMLER'den tamamlanır.) */
(function (global) {
  'use strict';
  var A = global.ARAYUZ = global.ARAYUZ || {};
  A.ipucuCizer = true; // 5. tur: yardım YOK — ipucu hayaleti/parıltı çizilmez (bayrak uyumluluk için kalır)
  var PI = Math.PI, TAU = PI * 2;

  function simdi() { return (global.performance && performance.now ? performance.now() : Date.now()) / 1000; }
  function hata(k, e) { if (global.MF && MF.hata) MF.hata('ARAYUZ.' + k, e); }
  function rnd(s) { return global.MF && MF.rnd ? MF.rnd(s) : (function () { var x = s >>> 0 || 1; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; })(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function geriEase(t) { t = clamp(t, 0, 1); var c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function dpr(ew) { var w = global.innerWidth || ew; return Math.max(1, ew / Math.max(1, w)); }
  function ses(ad, g) { try { if (global.SES && SES.cal) SES.cal(ad, g); } catch (e) { } }
  function komut(ad, veri) {
    var o = veri || {}; o.komut = ad;
    A.sonKomut = o;
    try { if (global.OLAY) OLAY.emit('arayuz', o); } catch (e) { hata('komut', e); }
  }

  // ---------- çizim yardımcıları ----------
  function yd(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  // bal rengi ahşap (tohumlu damar)
  function tahta(ctx, x, y, w, h, r, tohum, koyu) {
    ctx.save();
    yd(ctx, x, y, w, h, r); ctx.clip();
    var g = ctx.createLinearGradient(x, y, x, y + h);
    if (koyu) { g.addColorStop(0, '#8a5a2e'); g.addColorStop(1, '#5e3a1c'); }
    else { g.addColorStop(0, '#e0a35a'); g.addColorStop(0.5, '#c9843f'); g.addColorStop(1, '#a96a2f'); }
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    var R = rnd(tohum || 7), n = Math.max(6, Math.round(h / 9));
    ctx.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var yy = y + R() * h, a = 2 + R() * 5, f = 0.004 + R() * 0.01, ph = R() * 9;
      ctx.strokeStyle = koyu ? 'rgba(40,20,5,' + (0.10 + R() * 0.15) + ')' : 'rgba(120,60,15,' + (0.10 + R() * 0.18) + ')';
      ctx.lineWidth = 1 + R() * 2.2;
      ctx.beginPath();
      for (var xx = x - 10; xx <= x + w + 10; xx += 14) {
        var yv = yy + Math.sin(xx * f + ph) * a + Math.sin(xx * f * 3.1 + ph) * a * 0.3;
        if (xx === x - 10) ctx.moveTo(xx, yv); else ctx.lineTo(xx, yv);
      }
      ctx.stroke();
    }
    // budak
    for (var k = 0; k < Math.max(1, Math.round(w / 700)); k++) {
      var bx = x + R() * w, by = y + R() * h, br = 6 + R() * 10;
      ctx.strokeStyle = koyu ? 'rgba(30,15,5,0.25)' : 'rgba(110,55,15,0.3)'; ctx.lineWidth = 2;
      for (var j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(bx, by, br * (1 + j * 0.7) * 1.8, br * (1 + j * 0.7) * 0.6, 0, 0, TAU); ctx.stroke(); }
    }
    // üst parlaklık
    var p = ctx.createLinearGradient(x, y, x, y + h * 0.5);
    p.addColorStop(0, 'rgba(255,235,190,0.35)'); p.addColorStop(1, 'rgba(255,235,190,0)');
    ctx.fillStyle = p; ctx.fillRect(x, y, w, h * 0.5);
    ctx.restore();
  }
  function vida(ctx, x, y, r, a) {
    ctx.save();
    var g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#fff2c0'); g.addColorStop(0.45, '#d6a843'); g.addColorStop(1, '#7a5413');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,5,0.8)'; ctx.lineWidth = Math.max(1, r * 0.22);
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); ctx.lineTo(x - Math.cos(a) * r * 0.7, y - Math.sin(a) * r * 0.7); ctx.stroke();
    ctx.restore();
  }
  function disli(ctx, x, y, r, n, a, renk, kontur) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath();
    var ic = r * 0.78;
    for (var i = 0; i < n; i++) {
      var a0 = i / n * TAU, d = TAU / n;
      ctx.lineTo(Math.cos(a0) * ic, Math.sin(a0) * ic);
      ctx.lineTo(Math.cos(a0 + d * 0.12) * r, Math.sin(a0 + d * 0.12) * r);
      ctx.lineTo(Math.cos(a0 + d * 0.45) * r, Math.sin(a0 + d * 0.45) * r);
      ctx.lineTo(Math.cos(a0 + d * 0.57) * ic, Math.sin(a0 + d * 0.57) * ic);
    }
    ctx.closePath();
    ctx.moveTo(r * 0.3, 0); ctx.arc(0, 0, r * 0.3, 0, TAU, true);
    var g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#ffe7a3'); g.addColorStop(0.5, renk || '#c9962e'); g.addColorStop(1, '#6e4a10');
    ctx.fillStyle = g; ctx.fill('evenodd');
    ctx.strokeStyle = kontur || 'rgba(60,35,5,0.85)'; ctx.lineWidth = Math.max(1.5, r * 0.07); ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }
  function yildizYol(ctx, x, y, r, ic, a) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 ? r * (ic || 0.48) : r, aa = (a || 0) - PI / 2 + i * PI / 5;
      ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr);
    }
    ctx.closePath();
  }
  function yildiz(ctx, x, y, r, a, bos) {
    ctx.save();
    ctx.lineJoin = 'round';
    if (bos) {
      yildizYol(ctx, x, y, r, 0.5, a);
      ctx.fillStyle = 'rgba(70,40,15,0.25)'; ctx.fill();
      ctx.strokeStyle = 'rgba(70,40,15,0.45)'; ctx.lineWidth = r * 0.1; ctx.stroke();
      ctx.restore(); return;
    }
    ctx.shadowColor = 'rgba(80,40,0,0.35)'; ctx.shadowBlur = r * 0.25; ctx.shadowOffsetY = r * 0.08;
    yildizYol(ctx, x, y, r, 0.5, a);
    var g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.1);
    g.addColorStop(0, '#fff7b8'); g.addColorStop(0.5, '#ffcf2e'); g.addColorStop(1, '#e08a00');
    ctx.fillStyle = g; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#8a4a00'; ctx.lineWidth = Math.max(2, r * 0.09); ctx.stroke();
    // parıltı
    yildizYol(ctx, x - r * 0.08, y - r * 0.1, r * 0.55, 0.5, a);
    ctx.fillStyle = 'rgba(255,255,235,0.35)'; ctx.fill();
    ctx.restore();
  }
  // parlak yuvarlak düğme (gölge + çerçeve + cam parlaklığı)
  function dugme(ctx, x, y, r, r1, r2, kenar) {
    ctx.save();
    ctx.fillStyle = 'rgba(30,15,5,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.14, r * 1.02, r * 0.98, 0, 0, TAU); ctx.fill();
    // pirinç çerçeve
    var gc = ctx.createLinearGradient(x, y - r, x, y + r);
    gc.addColorStop(0, '#ffe39a'); gc.addColorStop(0.5, '#c8902a'); gc.addColorStop(1, '#7a4f10');
    ctx.fillStyle = gc; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    var ri = r * 0.86;
    var g = ctx.createRadialGradient(x - ri * 0.3, y - ri * 0.45, ri * 0.1, x, y, ri);
    g.addColorStop(0, r1); g.addColorStop(1, r2);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, ri, 0, TAU); ctx.fill();
    ctx.strokeStyle = kenar || 'rgba(40,25,5,0.7)'; ctx.lineWidth = Math.max(2, r * 0.05);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    // cam parlaklığı
    var p = ctx.createLinearGradient(x, y - ri, x, y);
    p.addColorStop(0, 'rgba(255,255,255,0.55)'); p.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = p; ctx.beginPath(); ctx.ellipse(x, y - ri * 0.45, ri * 0.72, ri * 0.42, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // ---------- ATÖLYE DÜĞMESİ: dişli pirinç çerçeve + perçinler + emaye/ahşap kapak + gravürlü pirinç simge ----------
  // tur: 'yesil' (yeşil emaye), 'bakir' (bakır-kiremit emaye), 'ahsap' (bal rengi ahşap). p: 0..1 basılma (kapak çöker)
  var EMAYE = {
    yesil: ['#7fd38a', '#2f8a46', '#1d5a2c', '#16401f'],
    bakir: ['#f3a77a', '#c4532e', '#8a3418', '#5c220e'],
    ahsap: ['#f0bd78', '#c9843f', '#8a5426', '#5e3a1c']
  };
  function disliYol(ctx, x, y, r, ic, n, a) {
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var a0 = a + i / n * TAU, d = TAU / n;
      ctx.lineTo(x + Math.cos(a0) * ic, y + Math.sin(a0) * ic);
      ctx.lineTo(x + Math.cos(a0 + d * 0.14) * r, y + Math.sin(a0 + d * 0.14) * r);
      ctx.lineTo(x + Math.cos(a0 + d * 0.46) * r, y + Math.sin(a0 + d * 0.46) * r);
      ctx.lineTo(x + Math.cos(a0 + d * 0.6) * ic, y + Math.sin(a0 + d * 0.6) * ic);
    }
    ctx.closePath();
  }
  function atolyeDugme(ctx, x, y, r, tur, p, ikonF, aci) {
    var E = EMAYE[tur] || EMAYE.ahsap;
    p = clamp(p || 0, 0, 1);
    ctx.save(); ctx.lineJoin = 'round';
    // gölge
    ctx.fillStyle = 'rgba(25,10,0,0.38)'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.13, r * 1.03, r * 0.99, 0, 0, TAU); ctx.fill();
    // dişli pirinç çerçeve
    var gc = ctx.createLinearGradient(x, y - r, x, y + r);
    gc.addColorStop(0, '#ffe7a6'); gc.addColorStop(0.45, '#d29c38'); gc.addColorStop(1, '#7a4c12');
    disliYol(ctx, x, y, r, r * 0.9, 18, aci || 0);
    ctx.fillStyle = gc; ctx.fill();
    ctx.strokeStyle = 'rgba(55,30,5,0.9)'; ctx.lineWidth = Math.max(1.5, r * 0.035); ctx.stroke();
    // düz pirinç halka
    var hg = ctx.createLinearGradient(x, y - r * 0.86, x, y + r * 0.86);
    hg.addColorStop(0, '#fff0bc'); hg.addColorStop(0.5, '#d8a645'); hg.addColorStop(1, '#8e5c18');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y, r * 0.86, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(70,40,8,0.7)'; ctx.lineWidth = Math.max(1, r * 0.025); ctx.stroke();
    // perçinler
    for (var i = 0; i < 8; i++) {
      var ra = i / 8 * TAU + PI / 8, px = x + Math.cos(ra) * r * 0.79, py = y + Math.sin(ra) * r * 0.79, pr = Math.max(1.5, r * 0.045);
      var rg = ctx.createRadialGradient(px - pr * 0.4, py - pr * 0.4, pr * 0.1, px, py, pr);
      rg.addColorStop(0, '#fffbe0'); rg.addColorStop(0.6, '#c89a3c'); rg.addColorStop(1, '#5a3a0a');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill();
    }
    // çukur
    var rc = r * 0.7;
    ctx.fillStyle = '#24120a'; ctx.beginPath(); ctx.arc(x, y, rc, 0, TAU); ctx.fill();
    // kapak: yan yüz (derinlik) + üst yüz; basınca çöker
    var kr = r * 0.64, der = r * (0.09 * (1 - p) + 0.015), ky = y - r * 0.05 * (1 - p) + r * 0.03 * p;
    ctx.fillStyle = E[3]; ctx.beginPath(); ctx.arc(x, ky + der, kr, 0, TAU); ctx.fill();
    ctx.fillStyle = E[2]; ctx.fillRect(x - kr, ky, kr * 2, der);
    if (tur === 'ahsap') {
      tahta(ctx, x - kr, ky - kr, kr * 2, kr * 2, kr, 431, false);
    } else {
      var eg = ctx.createRadialGradient(x - kr * 0.35, ky - kr * 0.45, kr * 0.08, x, ky, kr * 1.05);
      eg.addColorStop(0, E[0]); eg.addColorStop(0.55, E[1]); eg.addColorStop(1, E[2]);
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(x, ky, kr, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(30,12,2,0.75)'; ctx.lineWidth = Math.max(1.5, r * 0.03); ctx.beginPath(); ctx.arc(x, ky, kr, 0, TAU); ctx.stroke();
    // ince pirinç iç kenar
    ctx.strokeStyle = 'rgba(255,215,130,0.55)'; ctx.lineWidth = Math.max(1, r * 0.02); ctx.beginPath(); ctx.arc(x, ky, kr * 0.9, 0, TAU); ctx.stroke();
    // simge
    if (ikonF) { ctx.save(); ikonF(ctx, x, ky, kr); ctx.restore(); }
    // emaye parlaklığı
    var pg = ctx.createLinearGradient(x, ky - kr, x, ky);
    pg.addColorStop(0, 'rgba(255,255,255,' + (tur === 'ahsap' ? 0.28 : 0.42) + ')'); pg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(x - kr * 0.08, ky - kr * 0.48, kr * 0.66, kr * 0.36, -0.15, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // gravürlü pirinç dolgu: önce açık kenar (alt), sonra koyu oyuk, sonra pirinç yüz
  function gravur(ctx, kr, yolF, cizgi) {
    var lw = kr * 0.07;
    function boya(dy, renk, ek) {
      ctx.save(); ctx.translate(0, dy); yolF();
      if (cizgi) { ctx.strokeStyle = renk; ctx.lineWidth = cizgi + ek; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
      else { ctx.fillStyle = renk; ctx.fill(); if (ek) { ctx.strokeStyle = renk; ctx.lineWidth = ek; ctx.lineJoin = 'round'; ctx.stroke(); } }
      ctx.restore();
    }
    boya(kr * 0.05, 'rgba(255,240,200,0.55)', lw);
    boya(-kr * 0.02, 'rgba(35,15,3,0.85)', lw);
    var g = ctx.createLinearGradient(0, -kr * 0.6, 0, kr * 0.6);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(0.5, '#e5b650'); g.addColorStop(1, '#a8701c');
    ctx.save(); yolF();
    if (cizgi) { ctx.strokeStyle = g; ctx.lineWidth = cizgi; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
    else { ctx.fillStyle = g; ctx.fill(); }
    ctx.restore();
  }
  function gUcgen(ctx, x, y, kr) {
    gravur(ctx, kr, function () { ctx.beginPath(); ctx.moveTo(x - kr * 0.36, y - kr * 0.52); ctx.lineTo(x + kr * 0.58, y); ctx.lineTo(x - kr * 0.36, y + kr * 0.52); ctx.closePath(); });
  }
  function gOk(ctx, x, y, kr) {
    gravur(ctx, kr, function () {
      ctx.beginPath();
      ctx.moveTo(x - kr * 0.52, y - kr * 0.16); ctx.lineTo(x + kr * 0.04, y - kr * 0.16); ctx.lineTo(x + kr * 0.04, y - kr * 0.44);
      ctx.lineTo(x + kr * 0.58, y); ctx.lineTo(x + kr * 0.04, y + kr * 0.44); ctx.lineTo(x + kr * 0.04, y + kr * 0.16);
      ctx.lineTo(x - kr * 0.52, y + kr * 0.16); ctx.closePath();
    });
  }
  function gEv(ctx, x, y, kr) {
    gravur(ctx, kr, function () {
      ctx.beginPath();
      ctx.moveTo(x, y - kr * 0.56); ctx.lineTo(x + kr * 0.58, y - kr * 0.02); ctx.lineTo(x + kr * 0.4, y - kr * 0.02);
      ctx.lineTo(x + kr * 0.4, y + kr * 0.5); ctx.lineTo(x + kr * 0.12, y + kr * 0.5); ctx.lineTo(x + kr * 0.12, y + kr * 0.16);
      ctx.lineTo(x - kr * 0.12, y + kr * 0.16); ctx.lineTo(x - kr * 0.12, y + kr * 0.5); ctx.lineTo(x - kr * 0.4, y + kr * 0.5);
      ctx.lineTo(x - kr * 0.4, y - kr * 0.02); ctx.lineTo(x - kr * 0.58, y - kr * 0.02); ctx.closePath();
    });
  }
  function gDondur(ctx, x, y, kr) {
    var a0 = -PI * 0.3, a1 = PI * 1.3, rr = kr * 0.4;
    gravur(ctx, kr, function () { ctx.beginPath(); ctx.arc(x, y, rr, a0, a1); }, kr * 0.15);
    var ux = x + Math.cos(a1) * rr, uy = y + Math.sin(a1) * rr, t = a1 + PI / 2;
    gravur(ctx, kr, function () {
      ctx.beginPath();
      ctx.moveTo(ux + Math.cos(t) * kr * 0.26, uy + Math.sin(t) * kr * 0.26);
      ctx.lineTo(ux + Math.cos(t + 2.3) * kr * 0.27, uy + Math.sin(t + 2.3) * kr * 0.27);
      ctx.lineTo(ux + Math.cos(t - 2.3) * kr * 0.27, uy + Math.sin(t - 2.3) * kr * 0.27);
      ctx.closePath();
    });
  }
  // pirinç madalya (kurdele + dişli kenarlı disk + kabartma yıldız)
  function madalya(ctx, x, y, r, z, renk) {
    ctx.save(); ctx.lineJoin = 'round';
    var kur = renk || ['#c8423a', '#8e2420'];
    [-1, 1].forEach(function (k) {
      ctx.save(); ctx.translate(x, y - r * 0.3); ctx.rotate(k * 0.32);
      ctx.beginPath(); ctx.moveTo(-r * 0.28, -r * 1.55); ctx.lineTo(r * 0.28, -r * 1.55); ctx.lineTo(r * 0.28, 0); ctx.lineTo(-r * 0.28, 0); ctx.closePath();
      var kg = ctx.createLinearGradient(-r * 0.28, 0, r * 0.28, 0); kg.addColorStop(0, kur[1]); kg.addColorStop(0.5, kur[0]); kg.addColorStop(1, kur[1]);
      ctx.fillStyle = kg; ctx.fill(); ctx.strokeStyle = 'rgba(50,10,5,0.7)'; ctx.lineWidth = Math.max(1, r * 0.04); ctx.stroke();
      ctx.fillStyle = 'rgba(255,230,160,0.8)'; ctx.fillRect(-r * 0.06, -r * 1.55, r * 0.12, r * 1.55);
      ctx.restore();
    });
    ctx.fillStyle = 'rgba(25,10,0,0.35)'; ctx.beginPath(); ctx.arc(x, y + r * 0.1, r, 0, TAU); ctx.fill();
    var gc = ctx.createLinearGradient(x, y - r, x, y + r);
    gc.addColorStop(0, '#fff0b0'); gc.addColorStop(0.5, '#dca33a'); gc.addColorStop(1, '#85520f');
    disliYol(ctx, x, y, r, r * 0.9, 20, z * 0.15);
    ctx.fillStyle = gc; ctx.fill(); ctx.strokeStyle = 'rgba(60,32,4,0.9)'; ctx.lineWidth = Math.max(1.5, r * 0.04); ctx.stroke();
    var ig = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r * 0.8);
    ig.addColorStop(0, '#fff6cc'); ig.addColorStop(0.6, '#e6b348'); ig.addColorStop(1, '#a8701c');
    ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(x, y, r * 0.74, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(90,55,10,0.7)'; ctx.lineWidth = Math.max(1, r * 0.03); ctx.stroke();
    // kabartma yıldız
    ctx.save(); ctx.translate(0, r * 0.04); yildizYol(ctx, x, y, r * 0.5, 0.48, 0); ctx.fillStyle = 'rgba(90,50,5,0.6)'; ctx.fill(); ctx.restore();
    yildizYol(ctx, x, y - r * 0.01, r * 0.5, 0.48, 0);
    var yg = ctx.createLinearGradient(x, y - r * 0.5, x, y + r * 0.5); yg.addColorStop(0, '#fffbe2'); yg.addColorStop(1, '#f0b830');
    ctx.fillStyle = yg; ctx.fill();
    // parıltı süpürmesi
    var sw = ((z * 0.45) % 1.6) - 0.3;
    if (sw > 0 && sw < 1) {
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * 0.74, 0, TAU); ctx.clip();
      ctx.translate(x - r + sw * r * 2, y); ctx.rotate(0.5);
      ctx.fillStyle = 'rgba(255,255,240,0.35)'; ctx.fillRect(-r * 0.12, -r * 1.2, r * 0.24, r * 2.4); ctx.restore();
    }
    ctx.restore();
  }
  // sahne dışı ödül yeri: yatayda sahnenin sağındaki şerit, dikeyde sahnenin üstündeki bant (Feza sol altta, ev sol üstte)
  function MF0(k, v) { return global.MF && MF[k] ? MF[k] : v; }
  function beyazKontur(ctx, w) { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(30,40,10,0.55)'; ctx.lineWidth = w; }
  function ucgen(ctx, x, y, r) { // oynat
    ctx.save();
    ctx.beginPath(); ctx.moveTo(x - r * 0.42, y - r * 0.55); ctx.lineTo(x + r * 0.62, y); ctx.lineTo(x - r * 0.42, y + r * 0.55); ctx.closePath();
    beyazKontur(ctx, r * 0.16); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
  }
  function daireselOk(ctx, x, y, r, renk) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var a0 = -PI * 0.35, a1 = PI * 1.35;
    function yol() {
      ctx.beginPath(); ctx.arc(x, y, r * 0.5, a0, a1); ctx.stroke();
      var ux = x + Math.cos(a1) * r * 0.5, uy = y + Math.sin(a1) * r * 0.5, t = a1 + PI / 2;
      ctx.beginPath();
      ctx.moveTo(ux + Math.cos(t) * r * 0.26, uy + Math.sin(t) * r * 0.26);
      ctx.lineTo(ux + Math.cos(t + 2.3) * r * 0.27, uy + Math.sin(t + 2.3) * r * 0.27);
      ctx.lineTo(ux + Math.cos(t - 2.3) * r * 0.27, uy + Math.sin(t - 2.3) * r * 0.27);
      ctx.closePath();
    }
    ctx.strokeStyle = 'rgba(30,20,5,0.5)'; ctx.lineWidth = r * 0.3; yol(); ctx.stroke(); ctx.fillStyle = 'rgba(30,20,5,0.5)'; ctx.fill();
    ctx.strokeStyle = renk || '#fff'; ctx.lineWidth = r * 0.17; yol(); ctx.fillStyle = renk || '#fff'; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function evIkon(ctx, x, y, r) {
    ctx.save(); ctx.lineJoin = 'round';
    function yol() {
      ctx.beginPath();
      ctx.moveTo(x, y - r * 0.55); ctx.lineTo(x + r * 0.55, y - r * 0.02); ctx.lineTo(x + r * 0.38, y - r * 0.02);
      ctx.lineTo(x + r * 0.38, y + r * 0.48); ctx.lineTo(x - r * 0.38, y + r * 0.48); ctx.lineTo(x - r * 0.38, y - r * 0.02);
      ctx.lineTo(x - r * 0.55, y - r * 0.02); ctx.closePath();
    }
    yol(); ctx.strokeStyle = 'rgba(40,20,5,0.6)'; ctx.lineWidth = r * 0.18; ctx.stroke();
    ctx.fillStyle = '#fff6e0'; ctx.fill();
    ctx.fillStyle = '#b45a2a'; yd(ctx, x - r * 0.12, y + r * 0.12, r * 0.24, r * 0.36, r * 0.05); ctx.fill();
    ctx.restore();
  }
  function okIkon(ctx, x, y, r) {
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.5, y - r * 0.17); ctx.lineTo(x + r * 0.05, y - r * 0.17); ctx.lineTo(x + r * 0.05, y - r * 0.45);
    ctx.lineTo(x + r * 0.58, y); ctx.lineTo(x + r * 0.05, y + r * 0.45); ctx.lineTo(x + r * 0.05, y + r * 0.17);
    ctx.lineTo(x - r * 0.5, y + r * 0.17); ctx.closePath();
    beyazKontur(ctx, r * 0.14); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.restore();
  }
  function golge(ctx, x, y, rx, ry, a) {
    ctx.save(); var g = ctx.createRadialGradient(x, y, 0, x, y, rx);
    g.addColorStop(0, 'rgba(30,12,0,' + (a || 0.35) + ')'); g.addColorStop(1, 'rgba(30,12,0,0)');
    ctx.fillStyle = g; ctx.scale(1, ry / rx); ctx.beginPath(); ctx.arc(x, y * rx / ry, rx, 0, TAU); ctx.fill(); ctx.restore();
  }
  function rakam(ctx, n, x, y, boy, renk) {
    ctx.save();
    ctx.font = '900 ' + Math.round(boy) + 'px "Arial Rounded MT Bold","Trebuchet MS","Segoe UI",Arial,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,245,215,0.9)'; ctx.lineWidth = boy * 0.16;
    ctx.strokeText(String(n), x, y + boy * 0.04);
    ctx.fillStyle = renk || '#4a2a10'; ctx.fillText(String(n), x, y + boy * 0.04);
    ctx.restore();
  }

  // ---------- parça ikonları (PARCA'dan; yoksa yedek) ----------
  function ikon(ctx, tip, x, y, r, z) {
    var T = global.PARCA && PARCA.TIPLER && PARCA.TIPLER[tip];
    if (T && T.ikon) {
      try { ctx.save(); T.ikon(ctx, x, y, r, z); ctx.restore(); return; } catch (e) { ctx.restore(); hata('ikon ' + tip, e); }
    }
    yedekIkon(ctx, tip, x, y, r);
  }
  function yedekIkon(ctx, tip, x, y, r) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#3a2010'; ctx.lineWidth = Math.max(2, r * 0.08);
    if (tip === 'top') {
      var g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, r * 0.05, x, y, r * 0.55);
      g.addColorStop(0, '#ff9b8a'); g.addColorStop(1, '#d0302a'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, TAU); ctx.fill(); ctx.stroke();
    } else if (tip === 'rampa' || tip === 'raf') {
      ctx.translate(x, y); if (tip === 'rampa') ctx.rotate(0.4);
      tahta(ctx, -r * 0.8, -r * 0.13, r * 1.6, r * 0.26, r * 0.08, 3); yd(ctx, -r * 0.8, -r * 0.13, r * 1.6, r * 0.26, r * 0.08); ctx.stroke();
    } else if (tip === 'domino') {
      tahta(ctx, x - r * 0.18, y - r * 0.6, r * 0.36, r * 1.2, r * 0.08, 5); yd(ctx, x - r * 0.18, y - r * 0.6, r * 0.36, r * 1.2, r * 0.08); ctx.stroke();
    } else if (tip === 'yay') {
      ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = r * 0.12; ctx.beginPath();
      for (var i = 0; i <= 6; i++) ctx.lineTo(x + (i % 2 ? r * 0.4 : -r * 0.4), y + r * 0.45 - i * r * 0.15);
      ctx.stroke(); ctx.fillStyle = '#d04030'; yd(ctx, x - r * 0.6, y - r * 0.6, r * 1.2, r * 0.2, r * 0.08); ctx.fill();
    } else if (tip === 'kaldirac') {
      ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r * 0.3, y + r * 0.45); ctx.lineTo(x - r * 0.3, y + r * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.translate(x, y); ctx.rotate(-0.25); tahta(ctx, -r * 0.85, -r * 0.12, r * 1.7, r * 0.2, r * 0.06, 9); yd(ctx, -r * 0.85, -r * 0.12, r * 1.7, r * 0.2, r * 0.06); ctx.stroke();
    } else if (tip === 'sepet') {
      ctx.fillStyle = '#c98a3e'; ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.2); ctx.lineTo(x + r * 0.6, y - r * 0.2); ctx.lineTo(x + r * 0.42, y + r * 0.5); ctx.lineTo(x - r * 0.42, y + r * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(90,45,10,0.6)'; for (var s = -2; s <= 2; s++) { ctx.beginPath(); ctx.moveTo(x + s * r * 0.22, y - r * 0.2); ctx.lineTo(x + s * r * 0.16, y + r * 0.5); ctx.stroke(); }
      ctx.strokeStyle = '#3a2010'; ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 0.45, PI, TAU); ctx.stroke();
    } else if (tip === 'zil') {
      var gz = ctx.createLinearGradient(x - r * 0.5, 0, x + r * 0.5, 0); gz.addColorStop(0, '#b07810'); gz.addColorStop(0.4, '#ffe07a'); gz.addColorStop(1, '#a06a08');
      ctx.fillStyle = gz; ctx.beginPath(); ctx.moveTo(x - r * 0.55, y + r * 0.35);
      ctx.quadraticCurveTo(x - r * 0.45, y - r * 0.55, x, y - r * 0.55); ctx.quadraticCurveTo(x + r * 0.45, y - r * 0.55, x + r * 0.55, y + r * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6a4008'; ctx.beginPath(); ctx.arc(x, y + r * 0.45, r * 0.12, 0, TAU); ctx.fill();
    } else if (tip === 'cicek') {
      ctx.strokeStyle = '#3c8a2a'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.moveTo(x, y + r * 0.55); ctx.lineTo(x, y - r * 0.05); ctx.stroke();
      ctx.fillStyle = '#ff7fb0'; for (var k = 0; k < 6; k++) { var a = k / 6 * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.25, y - r * 0.2 + Math.sin(a) * r * 0.25, r * 0.17, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 0.15, 0, TAU); ctx.fill();
    } else if (tip === 'kova') {
      ctx.fillStyle = '#5b8fc9'; ctx.beginPath(); ctx.moveTo(x - r * 0.45, y - r * 0.35); ctx.lineTo(x + r * 0.45, y - r * 0.35); ctx.lineTo(x + r * 0.33, y + r * 0.45); ctx.lineTo(x - r * 0.33, y + r * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (tip === 'araba') {   // tahta araba: kasa + iki tekerlek
      tahta(ctx, x - r * 0.62, y - r * 0.3, r * 1.24, r * 0.42, r * 0.08, 11); yd(ctx, x - r * 0.62, y - r * 0.3, r * 1.24, r * 0.42, r * 0.08); ctx.stroke();
      [-0.36, 0.36].forEach(function (k) {
        ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.arc(x + k * r, y + r * 0.2, r * 0.22, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e8c060'; ctx.beginPath(); ctx.arc(x + k * r, y + r * 0.2, r * 0.08, 0, TAU); ctx.fill();
      });
    } else if (tip === 'balon') {   // kırmızı balon + ip
      ctx.strokeStyle = '#6a5040'; ctx.lineWidth = Math.max(1, r * 0.04); ctx.beginPath(); ctx.moveTo(x, y + r * 0.22); ctx.quadraticCurveTo(x + r * 0.12, y + r * 0.42, x - r * 0.02, y + r * 0.62); ctx.stroke();
      var gb = ctx.createRadialGradient(x - r * 0.14, y - r * 0.3, r * 0.04, x, y - r * 0.12, r * 0.45);
      gb.addColorStop(0, '#ffb0b0'); gb.addColorStop(1, '#d8343a'); ctx.fillStyle = gb;
      ctx.strokeStyle = '#3a2010'; ctx.lineWidth = Math.max(2, r * 0.08);
      ctx.beginPath(); ctx.ellipse(x, y - r * 0.15, r * 0.34, r * 0.4, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(x - r * 0.12, y - r * 0.3, r * 0.06, r * 0.11, -0.4, 0, TAU); ctx.fill();
    } else if (tip === 'bant') {   // yürüyen bant: kayış + silindirler
      ctx.fillStyle = '#4a4440'; yd(ctx, x - r * 0.7, y - r * 0.2, r * 1.4, r * 0.4, r * 0.2); ctx.fill(); ctx.stroke();
      for (var bi = -2; bi <= 2; bi++) { ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.arc(x + bi * r * 0.25, y, r * 0.1, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#ffd870'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(x - r * 0.2, y - r * 0.42); ctx.lineTo(x + r * 0.2, y - r * 0.42); ctx.lineTo(x + r * 0.1, y - r * 0.52); ctx.stroke();
    } else if (tip === 'yildiz_kavanoz') {   // cam kavanoz içinde yıldız
      ctx.fillStyle = 'rgba(200,230,240,0.55)'; yd(ctx, x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.95, r * 0.16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c99a3c'; yd(ctx, x - r * 0.44, y - r * 0.56, r * 0.88, r * 0.2, r * 0.06); ctx.fill(); ctx.stroke();
      yildiz(ctx, x, y + r * 0.08, r * 0.3, 0);
    } else {
      yildiz(ctx, x, y, r * 0.5, 0);
    }
    ctx.restore();
  }

  // ---------- durum okuma ----------
  function bolumBul(no) {
    var B = global.BOLUMLER; if (!B || !B.length) return null;
    for (var i = 0; i < B.length; i++) if (B[i] && B[i].no === no) return B[i];
    return B[no - 1] || null;
  }
  function oku(d) {
    var o = {}, b = null, k;
    try { b = global.OYUN && OYUN.bilgi ? OYUN.bilgi() : null; } catch (e) { b = null; }
    if (typeof d === 'string') o.durum = d;
    else if (d && typeof d === 'object') for (k in d) o[k] = d[k];
    if (!o.durum && b) o.durum = b.durum;
    if (o.bolum && typeof o.bolum === 'object') { o.B = o.bolum; o.bolum = o.bolum.no; }
    if (o.bolum == null && b) o.bolum = b.bolum;
    if (o.bolum && typeof o.bolum === 'object') { o.B = o.bolum; o.bolum = o.bolum.no; }
    o.B = o.B || bolumBul(o.bolum);
    if (!o.kazanilan) o.kazanilan = (b && b.kazanilan) || [];
    if (o.ipucu === undefined && global.OYUN) o.ipucu = OYUN.ipucu;
    if (!o.K && global.OYUN) o.K = OYUN.K || (OYUN.kamera);
    var t = o.tepsi || (global.OYUN && OYUN.tepsi) || (o.B && o.B.tepsi) || [];
    var ts = [];
    for (var i = 0; i < t.length; i++) if (t[i] && t[i].tip) ts.push({ tip: t[i].tip, kalan: t[i].kalan != null ? t[i].kalan : (t[i].adet != null ? t[i].adet : 1), toplam: t[i].adet != null ? t[i].adet : t[i].toplam });
    o.tepsi = ts;
    if (o.surukTip === undefined && global.OYUN) o.surukTip = OYUN.surukTip || null;
    return o;
  }


  // ---------- alt kenar güvenliği (5. tur) ----------
  // iPad'de ekranın en alt kenarından yukarı kaydırma "ana ekrana dön" hareketidir. Alttan max(safe-area + 48, 64) CSS pikseli
  // içinde dokunulacak HİÇBİR şey yok: orası yalnız dekor (tezgâh kenarı). Ölçü CSS değişkeninden (--alt) okunur.
  var guv = { alt: 0, t: -9, el: null };
  function guvAlt() {   // CSS piksel cinsinden safe-area-inset-bottom
    var z = simdi();
    if (z - guv.t < 0.5) return guv.alt;
    guv.t = z;
    try {
      if (!guv.el && global.document && document.body) {
        var e = document.createElement('div');
        e.setAttribute('aria-hidden', 'true');
        e.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:env(safe-area-inset-bottom,0px);height:var(--alt,0px);visibility:hidden;pointer-events:none;';
        document.body.appendChild(e); guv.el = e;
      }
      if (guv.el) guv.alt = guv.el.offsetHeight || 0;
    } catch (e) { guv.alt = 0; }
    return guv.alt;
  }
  function altYasak(u) { return Math.max(guvAlt() + 48, 64) * u; }   // ekran pikseli

  // ---------- düzen ----------
  // Yatay: sağda dikey tepsi şeridi (üstte ev, altında Çalıştır, onun altında yuvalar); sahne solda, tam yükseklikte (alttan alt-yasak bölge hariç).
  // Dikey: tepsi bandı alt kenardan yukarı kaldırılır (altında ≥ 64 px dekor); ev sol üstte.
  var sonN = 1, Lc = { key: '', L: null };
  function duzen(ew, eh, n) {
    var u = dpr(ew), alt = altYasak(u), dik = eh > ew * 1.1;
    var key = ew + 'x' + eh + ':' + n + ':' + Math.round(alt);
    if (Lc.key === key) return Lc.L;
    var L = { u: u, dik: dik, alt: alt, n: n, ew: ew, eh: eh, yuvalar: [] }, i;
    if (!dik) {
      var sw = clamp(ew * 0.15, 150 * u, 205 * u), tx = ew - sw, cxs = tx + sw / 2, top = 10 * u;
      var er = clamp(sw * 0.2, 35 * u, 42 * u), cr = clamp(sw * 0.34, 46 * u, 66 * u);
      L.panel = { x: tx, y: 0, w: sw, h: eh };
      L.ev = { x: cxs, y: top + er, r: er };
      L.cal = { x: cxs, y: top + 2 * er + 24 * u + cr, r: cr };
      var fy0 = L.cal.y + cr + 18 * u, fy1 = eh - alt - 8 * u;
      L.felt = { x: tx + 14 * u, y: fy0, w: sw - 22 * u, h: Math.max(60 * u, fy1 - fy0) };
      var pad = 8 * u, avail = L.felt.h - 2 * pad;
      var sr = clamp(sw * 0.25, 37 * u, 50 * u), ara = sr * 2.3;
      if (n * ara > avail) { ara = avail / Math.max(1, n); if (ara < sr * 2.1) sr = Math.max(34 * u, ara / 2.1); }
      if (n <= 5) for (i = 0; i < n; i++) L.yuvalar.push({ x: cxs, y: L.felt.y + pad + ara / 2 + i * ara, r: sr });
      else {   // 6+ çeşit: iki sütun (yuvalar küçülmeden, alt kenar kuralı korunur)
        var rows = Math.ceil(n / 2), ara2 = Math.min(sr * 2.3, avail / rows), sr3 = Math.min(sr, Math.max(30 * u, ara2 / 2.05, 0), (L.felt.w - 2 * pad) / 4.3);
        for (i = 0; i < n; i++) L.yuvalar.push({ x: cxs + (i % 2 ? 1 : -1) * L.felt.w * 0.24, y: L.felt.y + pad + ara2 / 2 + Math.floor(i / 2) * ara2, r: sr3 });
      }
      L.tek = { x: cxs, y: L.felt.y + L.felt.h * 0.8, r: clamp(sw * 0.24, 38 * u, 52 * u) };
      L.odul = { x: cxs, y: L.felt.y + L.felt.h * 0.38, r: Math.min(sw * 0.3, L.felt.h * 0.17) };
      L.sahne = { x: 10 * u, y: top, w: Math.max(100, tx - 20 * u), h: Math.max(100, eh - alt - top) };
      L.th = alt;
    } else {
      var th = clamp(eh * 0.125, 124 * u, 190 * u), bb = eh - alt, bt = bb - th, pd = 14 * u;
      L.panel = { x: 0, y: bt, w: ew, h: eh - bt };
      var cr2 = th * 0.38;
      L.cal = { x: ew - pd - cr2 - 20 * u, y: bt + th * 0.5, r: cr2 };
      var er2 = 40 * u;
      L.ev = { x: 14 * u + er2, y: 14 * u + er2, r: er2 };
      L.felt = { x: pd, y: bt + 24 * u, w: Math.max(80 * u, L.cal.x - cr2 - 20 * u - pd), h: th - 34 * u };
      var pd2 = 10 * u, aw = L.felt.w - 2 * pd2, sr2 = clamp(th * 0.33, 37 * u, 56 * u), ara2 = sr2 * 2.6;
      if (n > 1 && (aw - 2 * sr2) / (n - 1) < ara2) { ara2 = (aw - 2 * sr2) / (n - 1); if (ara2 < sr2 * 2.1) sr2 = Math.max(34 * u, ara2 / 2.1); }
      for (i = 0; i < n; i++) L.yuvalar.push({ x: L.felt.x + pd2 + sr2 + i * ara2, y: L.felt.y + L.felt.h / 2, r: sr2 });
      var trr = Math.max(37 * u, cr2 * 0.62);
      L.tek = { x: L.cal.x - cr2 - trr - 40 * u, y: L.cal.y, r: trr };
      var ytop = 14 * u + 2 * er2 + 10 * u, ybot = bt - 14 * u;
      var sw0 = ew * 0.97, sh0 = sw0 / 1600 * 1000;
      if (sh0 > ybot - ytop) { sh0 = Math.max(100, ybot - ytop); sw0 = sh0 * 1.6; }
      var free = Math.max(0, ybot - ytop - sh0);
      L.sahne = { x: (ew - sw0) / 2, y: ytop + free * 0.55, w: sw0, h: sh0 };
      var orr = clamp(L.sahne.y * 0.22, 30 * u, 64 * u);
      L.odul = { x: ew * 0.5, y: Math.max(L.sahne.y * 0.55, orr * 2.1 + 8 * u), r: orr };
      L.th = th + alt;
    }
    Lc.key = key; Lc.L = L;
    return L;
  }
  A.tepsiYuksekligi = function (ew, eh) { try { return Math.round(duzen(ew, eh, sonN).th); } catch (e) { return Math.round(eh * 0.15); } };
  A.sahneAlani = function (ew, eh) {
    try { var s = duzen(ew, eh, sonN).sahne; return { x: s.x, y: s.y, w: s.w, h: s.h }; } catch (e) { hata('sahneAlani', e); return null; }
  };
  function tuvalBoyu() { var c = global.document && document.getElementById('tuval'); return c ? { w: c.width, h: c.height } : null; }

  // ---------- tepsi tahtası (önbellek) ----------
  function tahtaDik(g, x, y, w, h, r, tohum, koyu) {   // damarları dikey giden tahta
    g.save(); g.translate(x, y + h); g.rotate(-PI / 2); tahta(g, 0, 0, h, w, r, tohum, koyu); g.restore();
  }
  function pirincSerit(g, x, y, w, h, dikey, u) {
    var gr = dikey ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#fff0b0'); gr.addColorStop(0.25, '#e3ae45'); gr.addColorStop(0.65, '#b8801f'); gr.addColorStop(1, '#6e460e');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(45,24,4,0.85)'; g.lineWidth = 1.5 * u; g.strokeRect(x, y, w, h);
    var step = 84 * u, len = dikey ? h : w, nn = Math.max(1, Math.floor(len / step));
    for (var i = 0; i < nn; i++) {
      var p = (i + 0.5) * len / nn;
      vida(g, dikey ? x + w / 2 : x + p, dikey ? y + p : y + h / 2, Math.min(w, h) * 0.26, i * 1.7);
    }
  }
  function kece(g, ix, iy, iw, ih, u, rad, tohum) {
    g.save(); yd(g, ix, iy, iw, ih, rad); g.clip();
    var fg = g.createLinearGradient(0, iy, 0, iy + ih);
    fg.addColorStop(0, '#42643f'); fg.addColorStop(1, '#2b4630');
    if (global.YENIMENU) fg = global.YENIMENU.kece(g, iy, ih);
    g.fillStyle = fg; g.fillRect(ix, iy, iw, ih);
    var R = rnd(tohum || 77), nn = Math.min(9000, Math.round(iw * ih / (55 * u * u)));
    for (var i = 0; i < nn; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,' + (R() * 0.04) + ')' : 'rgba(0,0,0,' + (R() * 0.07) + ')';
      g.fillRect(ix + R() * iw, iy + R() * ih, 2 * u, 2 * u);
    }
    g.shadowColor = 'rgba(0,0,0,0.65)'; g.shadowBlur = 16 * u; g.shadowOffsetY = 5 * u;
    g.strokeStyle = 'rgba(0,0,0,0.65)'; g.lineWidth = 12 * u; yd(g, ix - 6 * u, iy - 6 * u, iw + 12 * u, ih + 12 * u, rad + 4 * u); g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(255,220,160,0.3)'; g.lineWidth = 2 * u; yd(g, ix, iy, iw, ih, rad); g.stroke();
    g.save(); g.setLineDash([9 * u, 7 * u]); g.strokeStyle = 'rgba(235,215,160,0.38)'; g.lineWidth = 2 * u;
    yd(g, ix + 10 * u, iy + 10 * u, iw - 20 * u, ih - 20 * u, Math.max(2, rad * 0.7)); g.stroke(); g.restore();
  }
  function oturak(g, x, y, r, u) {   // düğme oturağı: koyu çukur + pirinç halka
    var rg = g.createRadialGradient(x, y - r * 0.25, r * 0.3, x, y, r);
    rg.addColorStop(0, 'rgba(14,6,0,0.6)'); rg.addColorStop(1, 'rgba(48,22,6,0.92)');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(30,14,2,0.8)'; g.lineWidth = 3 * u; g.beginPath(); g.arc(x, y, r + 1.5 * u, 0, TAU); g.stroke();
    g.strokeStyle = '#c99a3c'; g.lineWidth = 3.5 * u; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,235,170,0.45)'; g.lineWidth = 1.5 * u; g.beginPath(); g.arc(x, y, r - 3 * u, PI * 1.05, PI * 1.75); g.stroke();
    for (var i = 0; i < 4; i++) { var a = PI / 4 + i * PI / 2; vida(g, x + Math.cos(a) * (r + 7 * u), y + Math.sin(a) * (r + 7 * u), 3.4 * u, a); }
  }
  function altKosk(g, x, y, w, h, u) {   // en alttaki "dokunma yok" bölgesi: tezgâh ayağı + pirinç tekme plakası (yalnız süs)
    var sg = g.createLinearGradient(0, y, 0, y + h);
    sg.addColorStop(0, 'rgba(20,8,0,0)'); sg.addColorStop(1, 'rgba(20,8,0,0.42)');
    g.fillStyle = sg; g.fillRect(x, y, w, h);
    var ph = Math.min(h * 0.34, 30 * u), py = y + h * 0.42;
    pirincSerit(g, x + 14 * u, py, w - 28 * u, ph, false, u);
    var cxm = x + w / 2, r = Math.min(h * 0.18, 16 * u);
    g.save(); g.globalAlpha = 0.35; disli(g, cxm, py + ph / 2, Math.min(ph * 0.46, r), 8, 0.3, '#8a6a30'); g.restore();
  }
  var onb = { tepsi: [null, null], tepsiKey: ['', ''] };
  function tepsiTuvali(ew, eh, L, bos) {   // bos: yuva çukurları çizilmez (kazanınca madalya için temiz keçe)
    var key = ew + 'x' + eh + ':' + L.yuvalar.length + ':' + Math.round(L.alt), bi = bos ? 1 : 0;
    if (onb.tepsi[bi] && onb.tepsiKey[bi] === key) return onb.tepsi[bi];
    var u = L.u, c = document.createElement('canvas'), g, i;
    if (!L.dik) {
      var X0 = 34 * u, pw = L.panel.w, px = L.panel.x;
      c.width = Math.ceil(pw + X0); c.height = eh; g = c.getContext('2d'); c.ox = px - X0; c.oy = 0;
      var sg = g.createLinearGradient(0, 0, X0, 0);   // sahneye düşen gölge
      sg.addColorStop(0, 'rgba(20,8,0,0)'); sg.addColorStop(1, 'rgba(20,8,0,0.5)');
      g.fillStyle = sg; g.fillRect(0, 0, X0, eh);
      tahtaDik(g, X0, 0, pw, eh, 0, 101, true);
      var ov = g.createLinearGradient(X0, 0, X0 + pw, 0);   // sağa doğru hafif koyulaşma
      ov.addColorStop(0, 'rgba(255,200,120,0.07)'); ov.addColorStop(1, 'rgba(30,10,0,0.22)');
      g.fillStyle = ov; g.fillRect(X0, 0, pw, eh);
      pirincSerit(g, X0, 0, 13 * u, eh, true, u);
      // ev oturağı (küçük) ve Çalıştır oturağı
      oturak(g, L.ev.x - px + X0, L.ev.y, L.ev.r * 1.16, u);
      oturak(g, L.cal.x - px + X0, L.cal.y, L.cal.r * 1.17, u);
      // keçe
      kece(g, L.felt.x - px + X0, L.felt.y, L.felt.w, L.felt.h, u, 18 * u, 77);
      // yuva çukurları
      if (!bos) L.yuvalar.forEach(function (y) { yuvaCukuru(g, y.x - px + X0, y.y, y.r, u); });
      // keçenin boş kalan alt kısmı: soluk dişli süsü
      var son = L.yuvalar.length ? L.yuvalar[L.yuvalar.length - 1] : null, bos = L.felt.y + L.felt.h - (son ? son.y + son.r : L.felt.y);
      if (bos > L.felt.w * 0.9) {
        g.save(); g.globalAlpha = 0.14; var gx = L.cal.x - px + X0, gy = L.felt.y + L.felt.h - L.felt.w * 0.42;
        disli(g, gx, gy, L.felt.w * 0.3, 12, 0.2, '#c9a24a'); disli(g, gx + L.felt.w * 0.28, gy - L.felt.w * 0.3, L.felt.w * 0.17, 9, 0.5, '#c9a24a'); g.restore();
      }
      altKosk(g, X0, eh - L.alt, pw, L.alt, u);
      vida(g, X0 + pw - 10 * u, 10 * u, 5 * u, 0.6); vida(g, X0 + pw - 10 * u, eh - L.alt - 8 * u, 5 * u, 2.1);
    } else {
      var oy = L.panel.y - 30 * u, ph2 = eh - oy;
      c.width = ew; c.height = Math.ceil(ph2); g = c.getContext('2d'); c.ox = 0; c.oy = oy;
      var sg2 = g.createLinearGradient(0, 0, 0, 30 * u);
      sg2.addColorStop(0, 'rgba(20,8,0,0)'); sg2.addColorStop(1, 'rgba(20,8,0,0.45)');
      g.fillStyle = sg2; g.fillRect(0, 0, ew, 30 * u);
      tahta(g, 0, 30 * u, ew, L.panel.h, 0, 101, true);
      tahta(g, 0, 30 * u, ew, 16 * u, 0, 55, false);
      g.fillStyle = 'rgba(40,18,4,0.55)'; g.fillRect(0, 46 * u, ew, 3 * u);
      oturak(g, L.cal.x, L.cal.y - oy, L.cal.r * 1.17, u);
      kece(g, L.felt.x, L.felt.y - oy, L.felt.w, L.felt.h, u, 18 * u, 77);
      if (!bos) L.yuvalar.forEach(function (y) { yuvaCukuru(g, y.x, y.y - oy, y.r, u); });
      altKosk(g, 0, ph2 - L.alt, ew, L.alt, u);
      vida(g, 10 * u, 40 * u, 5 * u, 0.6); vida(g, ew - 10 * u, 40 * u, 5 * u, 2.1);
    }
    onb.tepsi[bi] = c; onb.tepsiKey[bi] = key;
    return c;
  }
  function yuvaCukuru(g, x, y, r, u) {
    g.save();
    var rg = g.createRadialGradient(x, y - r * 0.3, r * 0.2, x, y, r * 1.05);
    rg.addColorStop(0, 'rgba(10,25,10,0.15)'); rg.addColorStop(1, 'rgba(5,15,5,0.6)');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,230,170,0.24)'; g.lineWidth = 2 * u; g.beginPath(); g.arc(x, y, r, 0.1 * PI, 0.9 * PI); g.stroke();
    g.restore();
  }

  // ---------- etkileşim alanları ----------
  var hedefler = [], hedefZaman = 0, yutulan = {}, basili = { ad: '', t: 0 };
  function hedefEkle(ad, x, y, r, f, dik, kay) { hedefler.push({ ad: ad, x: x, y: y, r: r, f: f, dik: dik, kay: kay }); }
  function icinde(h, x, y) {
    if (h.dik) return x >= h.dik.x && x <= h.dik.x + h.dik.w && y >= h.dik.y && y <= h.dik.y + h.dik.h;
    var dx = x - h.x, dy = y - h.y; return dx * dx + dy * dy <= h.r * h.r * 1.21;
  }
  function basma(ad, z) { // basıldıktan sonra kısa ezilme
    if (basili.ad !== ad) return 1;
    var t = z - basili.t; if (t < 0 || t > 0.5) return 1;
    if (t < 0.07) return 1 - 0.08 * ease(t / 0.07);
    if (t < 0.16) return 0.92;
    var q = (t - 0.16) / 0.34;
    return 1 - 0.08 * (1 - geriEase(q));
  }
  function basmaP(ad, z) { // 0..1 mekanik çökme: hızlı iner, kısa bekler, yavaş kalkar
    if (basili.ad !== ad) return 0;
    var t = z - basili.t; if (t < 0 || t > 0.45) return 0;
    return t < 0.06 ? t / 0.06 : t < 0.2 ? 1 : 1 - ease((t - 0.2) / 0.25);
  }

  var ic = { ekran: 'baslik', onceki: '', kazT: 0, hopT: -9, bitT: 0, calisT: 0, tepsiAlan: null, sayfa: 0, pos: 0, kay: null, secimSon: -9, kilitT: {}, zSon: 0 };
  if (global.MF && MF.bayrak && MF.bayrak.atla) ic.ekran = 'secim';
  try {
    if (global.OLAY) {
      OLAY.on('hoppala', function () { ic.hopT = simdi(); });
      OLAY.on('kazandi', function () { ic.kazT = simdi(); });
    }
  } catch (e) { hata('olay', e); }

  // ---------- oyun içi arayüz ----------
  A.ciz = function (ctx, ew, eh, d, zaman) {
    try {
      var o = oku(d), z = simdi();
      if (o.durum === 'baslik') return A.baslik(ctx, ew, eh, o, zaman);
      if (o.durum !== ic.onceki) {
        if (o.durum === 'kazandi' && z - ic.kazT > 3) ic.kazT = z;
        if (o.durum === 'bitti') ic.bitT = z;
        if (o.durum === 'calis') ic.calisT = z;
        if (o.durum !== 'kur' && o.durum !== 'calis') ic.tut = null;
        ic.onceki = o.durum;
      }
      hedefler = []; hedefZaman = z;
      sonN = Math.max(1, o.tepsi.length);
      ctx.save();
      var L = duzen(ew, eh, o.tepsi.length);
      ic.tepsiAlan = L.panel; ic.altYasak = L.alt;
      tepsiCiz(ctx, ew, eh, L, o, z);
      calistirCiz(ctx, L, o, z);
      evCiz(ctx, L.ev, o, z);
      hoppalaCiz(ctx, L, z, o);
      if (o.durum === 'kazandi') kazanmaCiz(ctx, ew, eh, L, o, z);
      if (o.durum === 'bitti') bittiCiz(ctx, ew, eh, L, o, z);
      ctx.restore();
    } catch (e) { hata('ciz', e); try { ctx.restore(); } catch (x) { } }
  };

  // Ev: tepside kullanılmış parça varsa (emek) kısa basılı tutma ister; basınca pirinç halka dolar, dolunca eve döner.
  // Emek yoksa tek dokunuş yeter.
  var TUT_SN = 0.6;
  function emekVar(o) {
    if (o.durum !== 'kur' && o.durum !== 'calis') return false;
    for (var i = 0; i < o.tepsi.length; i++) { var t = o.tepsi[i]; if (t.toplam != null && t.kalan < t.toplam) return true; }
    return false;
  }
  function evCiz(ctx, e, o, z) {
    var tut = ic.tut && ic.tut.ad === 'ev' ? ic.tut : null, dol = 0;
    if (tut) {
      dol = clamp((z - tut.t0) / TUT_SN, 0, 1);
      if (dol >= 1) { ic.tut = null; ic.tutGeri = null; ses('tik'); ic.ekran = 'secim'; komut('ev'); return; }
    } else if (ic.tutGeri) {
      var gt = z - ic.tutGeri.t; dol = ic.tutGeri.p * (1 - ease(gt / 0.3));
      if (gt > 0.3) { ic.tutGeri = null; dol = 0; }
    }
    var p = tut ? 1 : basmaP('ev', z);
    var buy = tut ? 1 + 0.12 * ease((z - tut.t0) / 0.15) : (ic.tutGeri ? 1 + 0.12 * (1 - ease((z - ic.tutGeri.t) / 0.25)) : 1);
    var er = e.r * buy;
    atolyeDugme(ctx, e.x, e.y, er, 'ahsap', p, gEv, 0.1);
    if (tut || dol > 0.001) {
      var rr = er * 1.3, a0 = -PI / 2;
      ctx.save(); ctx.lineCap = 'round';
      var hl = ctx.createRadialGradient(e.x, e.y, rr * 0.8, e.x, e.y, rr * 1.35);
      hl.addColorStop(0, 'rgba(255,220,120,' + (0.10 + 0.35 * dol).toFixed(3) + ')'); hl.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(e.x, e.y, rr * 1.35, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(40,18,2,0.6)'; ctx.lineWidth = er * 0.34;
      ctx.beginPath(); ctx.arc(e.x, e.y, rr, 0, TAU); ctx.stroke();
      if (dol > 0.001) {
        var hg = ctx.createLinearGradient(e.x, e.y - rr, e.x, e.y + rr);
        hg.addColorStop(0, '#fffbe0'); hg.addColorStop(0.5, '#ffd95a'); hg.addColorStop(1, '#f0a828');
        ctx.shadowColor = 'rgba(255,210,90,0.9)'; ctx.shadowBlur = er * 0.35;
        ctx.strokeStyle = hg; ctx.lineWidth = er * 0.26;
        ctx.beginPath(); ctx.arc(e.x, e.y, rr, a0, a0 + TAU * dol); ctx.stroke();
      }
      ctx.restore();
    }
    var korumali = emekVar(o);
    hedefEkle('ev', e.x, e.y, e.r * 1.15, function (x, y, id) {
      if (!korumali) { ic.ekran = 'secim'; komut('ev'); return; }
      ic.tut = { ad: 'ev', id: id, t0: simdi(), x: x, y: y, r: e.r }; ic.tutGeri = null; ses('tik');
    });
  }
  function tutBirak(id) {
    var t = ic.tut; if (!t || t.id !== id) return;
    ic.tutGeri = { t: simdi(), p: clamp((simdi() - t.t0) / TUT_SN, 0, 1) }; ic.tut = null;
  }

  function tepsiCiz(ctx, ew, eh, L, o, z) {
    var c = tepsiTuvali(ew, eh, L, o.durum === 'kazandi' || o.durum === 'bitti');
    ctx.drawImage(c, c.ox, c.oy);
    var calis = o.durum === 'calis' || o.durum === 'kazandi' || o.durum === 'bitti';
    if (o.durum === 'bitti' || o.durum === 'kazandi') return;   // kazanınca yuvalar boşalır; madalya + düğmeler gelir
    o.tepsi.forEach(function (t, i) {
      var y = L.yuvalar[i]; if (!y) return;
      var var_ = t.kalan > 0;
      ctx.save();
      if (!var_ || calis) ctx.globalAlpha = calis && var_ ? 0.45 : 0.35;
      // pirinç halka
      ctx.strokeStyle = 'rgba(214,170,80,0.9)'; ctx.lineWidth = Math.max(3, y.r * 0.07);
      ctx.beginPath(); ctx.arc(y.x, y.y, y.r, 0, TAU); ctx.stroke();
      if (var_) golge(ctx, y.x, y.y + y.r * 0.55, y.r * 0.7, y.r * 0.18, 0.45);
      ikon(ctx, t.tip, y.x, y.y - y.r * 0.04, y.r * 0.95, z);
      ctx.restore();
      // adet rozeti
      var bx = y.x + y.r * 0.74, by = y.y - y.r * 0.7, br = Math.max(17 * L.u, y.r * 0.36);
      if (var_) {
        ctx.save(); if (calis) ctx.globalAlpha = 0.55;
        vidaRozet(ctx, bx, by, br);
        rakam(ctx, t.kalan, bx, by, br * 1.35, '#4a2408');
        ctx.restore();
      }
      if (var_ && !calis) hedefEkle('tepsi' + i, y.x, y.y, y.r * 1.1, function (x, yy, id) {
        ses('al'); komut('tepsidenAl', { tip: t.tip, x: x, y: yy, id: id, sira: i });
        return 'birak'; // sürükleme motora
      });
    });
  }
  function vidaRozet(ctx, x, y, r) {
    ctx.save();
    ctx.fillStyle = 'rgba(20,8,0,0.35)'; ctx.beginPath(); ctx.arc(x, y + r * 0.12, r, 0, TAU); ctx.fill();
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#fff6cf'); g.addColorStop(0.55, '#e9bf55'); g.addColorStop(1, '#a8741c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6a430c'; ctx.lineWidth = Math.max(1.5, r * 0.1); ctx.stroke();
    ctx.restore();
  }

  // Çalıştır: yardım YOK (dikkat halkası, nefes alma, parıltı yok). Çalışırken kırmızı durdur düğmesi hemen belirir.
  function calistirCiz(ctx, L, o, z) {
    var x = L.cal.x, y = L.cal.y, r = L.cal.r;
    if (o.durum === 'kazandi' || o.durum === 'bitti') return;
    var calis = o.durum === 'calis';
    if (!calis) {
      disli(ctx, x - r * 0.84, y - r * 0.78, r * 0.3, 10, 0.3, '#c9962e');
      atolyeDugme(ctx, x, y, r, 'yesil', basmaP('calistir', z), gUcgen, 0.2);
      hedefEkle('calistir', x, y, r * 1.12, function () { ses('calistir'); komut('calistir'); });
    } else {
      disli(ctx, x - r * 0.84, y - r * 0.78, r * 0.3, 10, z * 3, '#c9962e');
      var ct = z - (ic.calisT || 0), gor = ease(ct / 0.18);
      ctx.save(); ctx.globalAlpha = 0.3 + 0.7 * gor;
      atolyeDugme(ctx, x, y, r * 0.92, 'bakir', basmaP('sifirla', z), gDondur, -z * 3 * 10 / 18);
      ctx.restore();
      if (ct > 0.3) hedefEkle('sifirla', x, y, r * 1.1, function () { ses('tik'); komut('sifirla'); });   // çift dokunuşla yanlışlıkla durmasın (0.3 sn)
    }
  }

  // Ödül yeri (hoppala / madalya): yatayda şeridin keçe bölgesi, dikeyde sahnenin üstündeki boşluk
  function odulYeri(L) { return L.odul; }

  // Hoppala: zıplayan yay + dönen küçük yıldızlar (komik, ceza yok)
  function hoppalaCiz(ctx, L, z, o) {
    var t = z - ic.hopT; if (t < 0 || t > 2.6) return;
    var a = t < 0.2 ? t / 0.2 : t > 2.2 ? 1 - (t - 2.2) / 0.4 : 1;
    var Y = odulYeri(L), r = Y.r * 0.95;
    var x = Y.x, y0 = Y.y + r * 0.6;
    var zip = Math.abs(Math.sin(t * 7)) * Math.exp(-t * 1.6) * r * 1.2;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
    if (!L.dik) {   // yuvaların üstüne binen yer için keçe renginde bir zemin (ikonlar karışmaz); yalnız şeridin içinde, sahneye taşmaz
      ctx.save(); yd(ctx, L.felt.x, L.felt.y, L.felt.w, L.felt.h, 18 * L.u); ctx.clip();
      var kg = ctx.createRadialGradient(x, Y.y + r * 0.5, r * 0.4, x, Y.y + r * 0.5, r * 2.6);
      kg.addColorStop(0, 'rgba(34,56,36,0.96)'); kg.addColorStop(0.75, 'rgba(34,56,36,0.88)'); kg.addColorStop(1, 'rgba(34,56,36,0)');
      ctx.fillStyle = kg; ctx.fillRect(L.felt.x, L.felt.y, L.felt.w, L.felt.h);
      ctx.restore();
    }
    var yy = y0 - zip, ezil = 1 + Math.cos(t * 14) * 0.18 * Math.exp(-t * 2);
    ctx.save(); ctx.translate(x, y0 + r * 1.1);
    ctx.strokeStyle = '#7d8696'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; ctx.beginPath();
    var yuk = (r * 1.1 + zip) * ezil * 0.9;
    for (var i = 0; i <= 8; i++) ctx.lineTo((i % 2 ? 1 : -1) * r * 0.42, -i * yuk / 8);
    ctx.stroke();
    ctx.strokeStyle = '#c7cdd8'; ctx.lineWidth = r * 0.06; ctx.stroke();
    ctx.restore();
    var g = ctx.createRadialGradient(x - r * 0.3, yy - r * 0.35, r * 0.1, x, yy, r);
    g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#f0a81c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yy, r * 0.8, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#7a4206'; ctx.lineWidth = r * 0.08; ctx.stroke();
    ctx.lineWidth = r * 0.06; ctx.lineCap = 'round';
    [-1, 1].forEach(function (k) {
      ctx.beginPath();
      for (var j = 0; j < 22; j++) { var aa = j * 0.55 + t * 6 * k, rr = j / 22 * r * 0.16; ctx.lineTo(x + k * r * 0.28 + Math.cos(aa) * rr, yy - r * 0.12 + Math.sin(aa) * rr); }
      ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(x, yy + r * 0.12, r * 0.3, 0.15 * PI, 0.85 * PI); ctx.stroke();
    ctx.fillStyle = '#ff7c8a'; ctx.beginPath(); ctx.ellipse(x + r * 0.08, yy + r * 0.44, r * 0.1, r * 0.08, 0.3, 0, TAU); ctx.fill();
    for (var k = 0; k < 3; k++) {
      var aa2 = t * 4 + k * TAU / 3;
      yildiz(ctx, x + Math.cos(aa2) * r * 1.0, yy - r * 0.95 + Math.sin(aa2) * r * 0.25, r * 0.2, aa2);
    }
    ctx.restore();
  }

  // Kazanma: sahne ÖRTÜLMEZ. Yatayda şeritte (Çalıştır'ın yerinde ileri, altında madalya, onun altında tekrar); dikeyde madalya sahnenin üstünde,
  // tekrar + ileri tepsi bandında. Hepsi alt yasak bölgenin üstünde.
  function kazanmaCiz(ctx, ew, eh, L, o, z) {
    var t = z - ic.kazT;
    var Y = odulYeri(L);
    var s = geriEase(t / 0.7);
    if (s > 0) {
      var sal = Math.sin(z * 2.2) * 0.06 * Math.exp(-Math.max(0, t - 0.7) * 0.6) + Math.sin(z * 1.3) * 0.02;
      var isik = ease(t / 0.5) * (0.55 + 0.15 * Math.sin(z * 2));
      ctx.save();
      var ig = ctx.createRadialGradient(Y.x, Y.y, Y.r * 0.4, Y.x, Y.y, Y.r * 1.5);
      ig.addColorStop(0, 'rgba(255,225,140,' + (0.5 * isik) + ')'); ig.addColorStop(1, 'rgba(255,215,110,0)');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(Y.x, Y.y, Y.r * 1.5, 0, TAU); ctx.fill();
      ctx.translate(Y.x, Y.y - Y.r * 1.85); ctx.rotate(sal); ctx.scale(s, s); ctx.translate(-Y.x, -(Y.y - Y.r * 1.85));
      madalya(ctx, Y.x, Y.y, Y.r, z);
      ctx.restore();
    }
    var gor = ease((t - 0.35) / 0.4);
    if (gor <= 0) return;
    var B = global.BOLUMLER, sonMu = !(B && o.bolum < B.length);
    var nr = L.cal.r * 1.06, nx = L.cal.x, ny = L.cal.y;
    var tr = L.tek.r, tx = L.tek.x, ty = L.tek.y;
    var gorT = ease((t - 1.0) / 0.5);
    ctx.save(); ctx.globalAlpha = gor;
    if (L.dik) {   // pirinç plaka (iki düğmenin oturduğu yuva)
      var px = tx - tr - 14 * L.u, pw = nx + nr + 14 * L.u - px, py = ny - nr - 6 * L.u, ph = nr * 2 + 12 * L.u;
      var plg = ctx.createLinearGradient(0, py, 0, py + ph); plg.addColorStop(0, 'rgba(60,32,12,0.55)'); plg.addColorStop(1, 'rgba(30,14,4,0.55)');
      ctx.fillStyle = plg; yd(ctx, px, py, pw, ph, ph * 0.5); ctx.fill();
      ctx.strokeStyle = 'rgba(214,170,80,0.7)'; ctx.lineWidth = 2 * L.u; ctx.stroke();
    }
    var dy = (1 - gor) * 30 * L.u;
    if (gorT > 0) {
      ctx.save(); ctx.globalAlpha = gor * gorT * 0.9;
      atolyeDugme(ctx, tx, ty + (1 - gorT) * 20 * L.u, tr, 'bakir', basmaP('tekrar', z), gDondur, 0.2);
      ctx.restore();
    }
    var nf = 0.5 - 0.5 * Math.cos(z * 2.6), nab = 1 + 0.05 * nf;   // ileri: sakin nefes (kazanma ekranı, oyun yardımı değil)
    ctx.save(); ctx.translate(nx, ny + dy); ctx.scale(nab, nab); ctx.translate(-nx, -(ny + dy));
    var okF = sonMu ? gEv : function (c, x, y, k) { gOk(c, x + k * 0.08 * Math.max(0, Math.sin(z * 2.6 - 0.6)), y, k); };
    atolyeDugme(ctx, nx, ny + dy, nr, 'yesil', basmaP('sonraki', z), okF, z * 0.3);
    ctx.restore();
    ctx.restore();
    if (gor > 0.4 && gorT > 0.4) hedefEkle('tekrar', tx, ty, tr * 1.1, function () { ses('tik'); komut('tekrar'); });
    if (gor > 0.4) {
      hedefEkle('sonraki', nx, ny, nr * 1.12, function () { ses('tik'); if (sonMu) { ic.ekran = 'secim'; komut('ev'); } else komut('sonraki'); });
    }
  }
  // Bitti (nadir): büyük madalya + 5 yıldız (her sayfa için bir), Çalıştır yerinde ev
  function bittiCiz(ctx, ew, eh, L, o, z) {
    var t = z - ic.bitT;
    var Y = odulYeri(L);
    var s0 = geriEase(t / 0.8);
    if (s0 > 0) {
      ctx.save();
      var ig = ctx.createRadialGradient(Y.x, Y.y, Y.r * 0.4, Y.x, Y.y, Y.r * 1.6);
      ig.addColorStop(0, 'rgba(255,225,140,0.45)'); ig.addColorStop(1, 'rgba(255,215,110,0)');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(Y.x, Y.y, Y.r * 1.6, 0, TAU); ctx.fill();
      ctx.translate(Y.x, Y.y - Y.r * 1.85); ctx.rotate(Math.sin(z * 1.4) * 0.04); ctx.scale(s0 * 1.08, s0 * 1.08); ctx.translate(-Y.x, -(Y.y - Y.r * 1.85));
      madalya(ctx, Y.x, Y.y, Y.r, z, ['#e0a82e', '#8a5a10']);
      ctx.restore();
    }
    var sr = L.tek.r * 0.34, kx = L.dik ? ew * 0.5 : L.tek.x, ky = L.tek.y;
    for (var i = 0; i < 5; i++) {
      var ss = geriEase((t - 0.3 - i * 0.12) / 0.45); if (ss <= 0) continue;
      var xx = kx + (i - 2) * sr * 2.15 * (L.dik ? 1.3 : 0.9), yy = ky + Math.abs(i - 2) * sr * 0.45 + Math.sin(z * 2 + i) * sr * 0.05;
      if (!L.dik && L.felt.w < sr * 2.15 * 5) { xx = kx + (i - 2) * (L.felt.w * 0.84 / 4); }
      yildiz(ctx, xx, yy, sr * ss, Math.sin(z * 1.5 + i) * 0.08);
    }
    {   // ev düğmesi baştan görünür (kazanma ekranındaki ileri/ev düğmesinin devamı): Çalıştır yuvası hiç boş kalmasın
      var a = 1, nab = 1 + 0.04 * Math.sin(z * 4.2);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(L.cal.x, L.cal.y); ctx.scale(nab, nab); ctx.translate(-L.cal.x, -L.cal.y);
      atolyeDugme(ctx, L.cal.x, L.cal.y, L.cal.r, 'yesil', basmaP('bittiEv', z), gEv, z * 0.3);
      ctx.restore();
      if (a > 0.4) hedefEkle('bittiEv', L.cal.x, L.cal.y, L.cal.r * 1.12, function () { ses('tik'); ic.ekran = 'secim'; komut('ev'); });
    }
  }

  // ---------- başlık + bölüm seçimi ----------
  var tabelaOnb = { c: null, key: '' };
  function tabela(ew, eh, w, h, u) {
    var key = Math.round(w) + 'x' + Math.round(h);
    if (tabelaOnb.c && tabelaOnb.key === key) return tabelaOnb.c;
    var pad = 30 * u, c = document.createElement('canvas'); c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(h + pad * 2);
    var g = c.getContext('2d');
    g.save(); g.shadowColor = 'rgba(20,8,0,0.55)'; g.shadowBlur = 22 * u; g.shadowOffsetY = 10 * u;
    g.fillStyle = '#6a4020'; yd(g, pad, pad, w, h, h * 0.16); g.fill(); g.restore();
    tahta(g, pad, pad, w, h, h * 0.16, 2024, false);
    // pirinç çerçeve
    g.lineWidth = Math.max(4, h * 0.05);
    var cg = g.createLinearGradient(0, pad, 0, pad + h); cg.addColorStop(0, '#ffe39a'); cg.addColorStop(0.5, '#c8902a'); cg.addColorStop(1, '#7a4f10');
    g.strokeStyle = cg; yd(g, pad + g.lineWidth / 2, pad + g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth, h * 0.14); g.stroke();
    g.strokeStyle = 'rgba(50,25,5,0.8)'; g.lineWidth = 2 * u; yd(g, pad, pad, w, h, h * 0.16); g.stroke();
    // vidalar
    var vr = h * 0.055, vi = h * 0.14;
    vida(g, pad + vi, pad + vi, vr, 0.4); vida(g, pad + w - vi, pad + vi, vr, 1.3); vida(g, pad + vi, pad + h - vi, vr, 2.2); vida(g, pad + w - vi, pad + h - vi, vr, 0.9);
    // yazı: oyulmuş + pirinç dolgu
    var fs = h * 0.5, yazi = 'MUCİT FEZA';
    g.font = '900 ' + Math.round(fs) + 'px "Arial Rounded MT Bold","Trebuchet MS","Segoe UI",Arial,sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    var mw = g.measureText(yazi).width, maxw = w * 0.84;
    if (mw > maxw) { fs *= maxw / mw; g.font = '900 ' + Math.round(fs) + 'px "Arial Rounded MT Bold","Trebuchet MS","Segoe UI",Arial,sans-serif'; }
    var tx = pad + w / 2, ty = pad + h * 0.53;
    g.lineJoin = 'round';
    g.fillStyle = 'rgba(255,230,180,0.5)'; g.fillText(yazi, tx, ty + fs * 0.05);
    g.fillStyle = 'rgba(50,22,4,0.85)'; g.fillText(yazi, tx, ty - fs * 0.03);
    var yg = g.createLinearGradient(0, ty - fs * 0.5, 0, ty + fs * 0.5);
    yg.addColorStop(0, '#fff4c2'); yg.addColorStop(0.45, '#f2c24a'); yg.addColorStop(0.55, '#d79a22'); yg.addColorStop(1, '#a86a10');
    g.strokeStyle = '#5a3008'; g.lineWidth = fs * 0.1; g.strokeText(yazi, tx, ty);
    g.fillStyle = yg; g.fillText(yazi, tx, ty);
    // dişli süsleri
    tabelaOnb.c = c; tabelaOnb.key = key; tabelaOnb.pad = pad;
    return c;
  }

  A.baslik = function (ctx, ew, eh, d, zaman) {
    try {
      var o = (d && d.tepsi !== undefined && d.kazanilan) ? d : oku(d), z = simdi(), u = dpr(ew), dik = eh > ew, m = Math.min(ew, eh);
      hedefler = []; hedefZaman = z;
      ic.onceki = 'baslik';
      ctx.save();
      // sıcak vinyet (arka plan ATOLYE'den)
      var vg = ctx.createRadialGradient(ew / 2, eh * 0.45, m * 0.3, ew / 2, eh * 0.5, Math.max(ew, eh) * 0.75);
      vg.addColorStop(0, 'rgba(255,200,120,0.08)'); vg.addColorStop(1, 'rgba(30,12,0,0.5)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, ew, eh);
      if (ic.ekran === 'secim') secimCiz(ctx, ew, eh, o, z, u, dik, m);
      else girisCiz(ctx, ew, eh, o, z, u, dik, m);
      ctx.restore();
    } catch (e) { hata('baslik', e); try { ctx.restore(); } catch (x) { } }
  };

  function oynat() {
    try { if (global.SES && SES.ac) SES.ac(); } catch (e) { }
    ses('tik'); ic.ekran = 'secim'; komut('basla');
  }
  function girisCiz(ctx, ew, eh, o, z, u, dik, m) {
    var b = global.YENIMENU && global.YENIMENU.kapak(ctx, ew, eh, z, altYasak(u));
    if (b) return hedefEkle('oynat', b.x, b.y, b.r * 1.15, oynat);
    // tabela (iplerle asılı, çok hafif salınım)
    var tw = dik ? ew * 0.86 : Math.min(ew * 0.62, eh * 1.05), th = tw * 0.27;
    var tx = ew / 2, ty = dik ? eh * 0.07 : eh * 0.06;
    var c = tabela(ew, eh, tw, th, u), pad = tabelaOnb.pad;
    // dönen dişliler tabelanın arkasından taşar
    var gr = th * 0.36;
    disli(ctx, tx - tw / 2 + gr * 0.1, ty + th * 0.62, gr, 12, z * 0.5);
    disli(ctx, tx + tw / 2 + gr * 0.55, ty + th * 0.78, gr * 0.5, 9, z * 0.6 * 10 / 9 + 0.2); // küçük dişli sağda: Feza'nın saçından uzak
    disli(ctx, tx + tw / 2 - gr * 0.1, ty + th * 0.2, gr * 0.8, 10, -z * 0.6);
    var sal = Math.sin(z * 0.9) * 0.012;
    ctx.save(); ctx.translate(tx, 0); ctx.rotate(sal);
    // ipler
    ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 5 * u; ctx.lineCap = 'round';
    [-1, 1].forEach(function (k) { ctx.beginPath(); ctx.moveTo(k * tw * 0.3, -10); ctx.lineTo(k * tw * 0.36, ty + th * 0.15); ctx.stroke(); });
    ctx.strokeStyle = '#8a6438'; ctx.lineWidth = 2 * u;
    [-1, 1].forEach(function (k) { ctx.beginPath(); ctx.moveTo(k * tw * 0.3, -10); ctx.lineTo(k * tw * 0.36, ty + th * 0.15); ctx.stroke(); });
    ctx.drawImage(c, -tw / 2 - pad, ty - pad);
    ctx.restore();
    // Feza
    var fx, fy, fb, px, py, pr;
    if (dik) { fx = ew * 0.5; fy = eh * 0.74; fb = eh * 0.42; px = ew * 0.5; py = eh * 0.85; pr = Math.max(60 * u, ew * 0.13); }
    else { fx = ew * 0.3; fy = eh * 0.97; fb = eh * 0.62; px = ew * 0.68; py = eh * 0.62; pr = Math.max(60 * u, m * 0.15); }
    py = Math.min(py, eh - altYasak(u) - pr * 1.3);   // alt kenar kuralı: oynat düğmesi alt yasak bölgeye girmesin
    golge(ctx, fx, fy, fb * 0.25, fb * 0.05, 0.4);
    try { if (global.FEZA && FEZA.ciz && (!FEZA.hazir || FEZA.hazir())) FEZA.ciz(ctx, fx, fy, fb, 'sevin', z); } catch (e) { hata('feza', e); }
    // oynat düğmesi
    var f = (z * 0.7) % 1;
    ctx.save(); ctx.strokeStyle = 'rgba(255,214,120,' + (0.5 * (1 - f)) + ')'; ctx.lineWidth = pr * 0.1 * (1 - f) + 1;
    ctx.beginPath(); ctx.arc(px, py, pr * (1 + f * 0.35), 0, TAU); ctx.stroke(); ctx.restore();
    var s = 1 + 0.045 * Math.sin(z * 4.2);
    disli(ctx, px - pr * 0.82, py - pr * 0.68, pr * 0.4, 10, z * 0.6, '#c9962e');
    ctx.save(); ctx.translate(px, py); ctx.scale(s, s); ctx.translate(-px, -py);
    atolyeDugme(ctx, px, py, pr, 'yesil', basmaP('oynat', z), gUcgen, -z * 0.6 * 10 / 18);
    ctx.restore();
    hedefEkle('oynat', px, py, pr * 1.15, oynat);
  }

  function hedefTipi(B) {
    var H = ['sepet', 'zil', 'cicek', 'yildiz_kavanoz'], T = (global.PARCA && PARCA.TIPLER) || {};
    if (B && B.sabit) for (var i = 0; i < B.sabit.length; i++) { var tp = B.sabit[i].tip; if (H.indexOf(tp) >= 0 || (T[tp] && T[tp].hedef)) return tp; }
    return 'yildiz';
  }
  // 5. tur: odaya göre ince renk tonu (51-60 gece, 61-70 sera, 71-80 çatı, 81-90 kış, 91-100 altın; 1-50 bal rengi = ton yok)
  function odaTon(no) {
    if (no <= 50) return null;
    if (no <= 60) return { rgb: '56,46,150', sayfa: 0.42, kart: 0.34 };
    if (no <= 70) return { rgb: '36,166,74', sayfa: 0.36, kart: 0.32 };
    if (no <= 80) return { rgb: '214,82,38', sayfa: 0.34, kart: 0.32 };
    if (no <= 90) return { rgb: '120,190,255', sayfa: 0.48, kart: 0.46 };
    return { rgb: '255,205,60', sayfa: 0.36, kart: 0.34 };
  }
  function finalMi(B, no) { var n = (global.BOLUMLER && BOLUMLER.length) || 10; return no === n && n >= 6; }   // son bölüm (50): altın kart
  function araFinalMi(B, no) { var n = (global.BOLUMLER && BOLUMLER.length) || 10; return no % 10 === 0 && no < n; }   // 10/20/30/40: bakır çerçeve
  function imzaParca(B) {
    // rampa dışındaki parçalar (3 parçalı bölümde en çok 2 rozet); yalnız rampa varsa o
    var t = (B && B.tepsi) || [], ilk = null, r = [];
    for (var i = 0; i < t.length; i++) if (t[i] && t[i].tip) { if (!ilk) ilk = t[i].tip; if (t[i].tip !== 'rampa' && r.indexOf(t[i].tip) < 0) r.push(t[i].tip); }
    if (!r.length && ilk) r.push(ilk);
    return r.slice(0, t.length >= 3 ? 2 : 1);
  }
  function hedefTipleri(B) {
    var H = ['sepet', 'zil', 'cicek', 'yildiz_kavanoz'], T = (global.PARCA && PARCA.TIPLER) || {}, r = [];
    if (B && B.sabit) for (var i = 0; i < B.sabit.length; i++) { var tp = B.sabit[i].tip; if ((H.indexOf(tp) >= 0 || (T[tp] && T[tp].hedef)) && r.indexOf(tp) < 0) r.push(tp); }
    return r;
  }
  function finalSimge(g, px, py, pw, ph, u, B) {
    // bölümün GERÇEK hedefleri birlikte (final 20: çiçek + zil + yıldız kavanozu); ortada küçük dişli
    var m = Math.min(pw, ph), H = hedefTipleri(B);
    function ikonK(g2, tip, x, y, r, z) {   // yıldız kavanozunun arkasında sıcak ışık (ışıl ışıl)
      if (tip === 'yildiz_kavanoz') {
        var hg = g2.createRadialGradient(x, y, r * 0.1, x, y, r * 1.25);
        hg.addColorStop(0, 'rgba(255,224,120,0.55)'); hg.addColorStop(1, 'rgba(255,214,100,0)');
        g2.fillStyle = hg; g2.beginPath(); g2.arc(x, y, r * 1.25, 0, TAU); g2.fill();
      }
      ikon(g2, tip, x, y, r, z);
    }
    if (H.length < 2) H = ['cicek', 'zil', 'sepet'];
    H = H.slice(0, 3);
    var enine = pw > ph * 1.5;
    if (H.length === 2) {
      try { disliMini(g, px + pw * 0.5, py + ph * 0.62, m * 0.15); } catch (e) { }
      ikonK(g, H[0], px + pw * 0.28, py + ph * 0.52, m * 0.32, 0);
      ikonK(g, H[1], px + pw * 0.72, py + ph * 0.52, m * 0.32, 0);
      return;
    }
    // zil yukarıda asılı dursun; diğer ikisi aşağıda yan yana
    var ust = H.indexOf('zil') >= 0 ? 'zil' : H[0], alt = H.filter(function (h) { return h !== ust; });
    if (enine) {   // enine kâğıt: üçü yan yana, ortadaki hafif yukarıda
      try { disliMini(g, px + pw * 0.5, py + ph * 0.76, m * 0.17); } catch (e) { }
      ikonK(g, alt[0], px + pw * 0.2, py + ph * 0.55, m * 0.44, 0);
      ikonK(g, ust, px + pw * 0.5, py + ph * 0.38, m * 0.4, 0);
      ikonK(g, alt[1], px + pw * 0.8, py + ph * 0.55, m * 0.44, 0);
    } else {
      try { disliMini(g, px + pw * 0.5, py + ph * 0.62, m * 0.15); } catch (e) { }
      ikonK(g, ust, px + pw * 0.5, py + ph * 0.28, m * 0.24, 0);
      ikonK(g, alt[0], px + pw * 0.24, py + ph * 0.68, m * 0.26, 0);
      ikonK(g, alt[1], px + pw * 0.76, py + ph * 0.68, m * 0.26, 0);
    }
  }
  function disliMini(g, x, y, r) {
    g.save(); g.translate(x, y);
    var dg = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    dg.addColorStop(0, '#f6d77a'); dg.addColorStop(1, '#a8701a'); g.fillStyle = dg;
    g.beginPath();
    for (var k = 0; k < 20; k++) { var a = k * Math.PI / 10, rr = (k % 2 ? r * 0.78 : r); g.lineTo(Math.cos(a - 0.08) * rr, Math.sin(a - 0.08) * rr); g.lineTo(Math.cos(a + 0.08) * rr, Math.sin(a + 0.08) * rr); }
    g.closePath(); g.fill(); g.strokeStyle = 'rgba(80,40,0,0.6)'; g.lineWidth = r * 0.06; g.stroke();
    g.fillStyle = '#6a4010'; g.beginPath(); g.arc(0, 0, r * 0.25, 0, 7); g.fill();
    g.restore();
  }

  // ---------- 50 bölüm menüsü: 5 sayfa × 10 kart ----------
  var SAYFA = 10;
  function acikMi(no, kaz) {
    try { if (global.OYUN && typeof OYUN.acikMi === 'function') return !!OYUN.acikMi(no); } catch (e) { }
    var b = (global.MF && MF.bayrak) || {};
    if (b.hepsiAcik || b.oto || (b.atla && b.bolum)) return true;
    return no === 1 || (kaz || []).indexOf(no - 1) >= 0;
  }
  var Sc = { key: '', S: null };
  function secimDuzeni(ew, eh, n) {
    var u = dpr(ew), alt = altYasak(u), dik = eh > ew * 1.1;
    var key = ew + 'x' + eh + ':' + n + ':' + Math.round(alt);
    if (Sc.key === key) return Sc.S;
    var S = { u: u, dik: dik, n: n, alt: alt, ew: ew, eh: eh }, er = 44 * u;
    S.ev = { x: 14 * u + er, y: 14 * u + er, r: er };
    S.sayfaN = Math.max(1, Math.ceil(n / SAYFA));
    var py = 110 * u, pb, navY;
    if (!dik) { navY = 14 * u + er; pb = eh - alt - 8 * u; }          // yatay: oklar + noktalar üstte
    else { navY = eh - alt - 54 * u; pb = navY - 62 * u; }               // dikey: oklar + noktalar panelin altında (alt yasağın üstünde)
    S.navY = navY;
    S.panel = { x: 14 * u, y: py, w: ew - 28 * u, h: Math.max(200 * u, pb - py) };
    var cols = dik ? 2 : 5, rows = dik ? 5 : 2, p = 18 * u, g = 14 * u;
    var cellW = (S.panel.w - 2 * p - g * (cols - 1)) / cols, cellH = (S.panel.h - 2 * p - g * (rows - 1)) / rows;
    var cw = Math.min(cellW, cellH * 1.9), ch = Math.min(cellH, cw * 1.32);
    cw = Math.min(cw, ch * 1.9);
    S.cw = cw; S.ch = ch; S.kx = []; S.ky = [];
    for (var li = 0; li < SAYFA; li++) {
      var r = Math.floor(li / cols), c = li % cols;
      S.kx.push(S.panel.x + p + c * (cellW + g) + (cellW - cw) / 2);
      S.ky.push(S.panel.y + p + r * (cellH + g) + (cellH - ch) / 2);
    }
    S.satirlar = []; for (var rr = 0; rr < rows; rr++) S.satirlar.push(S.ky[rr * cols] + ch);
    var cx = ew / 2, kucuk = S.sayfaN > 6, ara = (kucuk ? 52 : 72) * u, yar = (S.sayfaN - 1) / 2 * ara;
    S.noktalar = []; for (var i = 0; i < S.sayfaN; i++) S.noktalar.push({ x: cx + (i - yar / ara) * ara, y: navY, r: (kucuk ? 22 : 27) * u, hit: ara * 0.5 });
    var okx = yar + (kucuk ? 30 : 44) * u + 54 * u;
    S.oksol = { x: cx - okx, y: navY, r: 40 * u }; S.oksag = { x: cx + okx, y: navY, r: 40 * u };
    Sc.key = key; Sc.S = S;
    return S;
  }
  var panelOnb = { c: null, key: '' };
  function panelTuvali(S) {
    var key = Sc.key + ':p';
    if (panelOnb.c && panelOnb.key === key) return panelOnb.c;
    var u = S.u, P = S.panel, pad = 30 * u, c = document.createElement('canvas');
    c.width = Math.ceil(P.w + pad * 2); c.height = Math.ceil(P.h + pad * 2); c.pad = pad;
    var g = c.getContext('2d'), rad = 22 * u;
    g.save(); g.shadowColor = 'rgba(15,6,0,0.6)'; g.shadowBlur = 26 * u; g.shadowOffsetY = 10 * u;
    g.fillStyle = '#3a2210'; yd(g, pad, pad, P.w, P.h, rad); g.fill(); g.restore();
    tahta(g, pad, pad, P.w, P.h, rad, 1177, true);
    var vg = g.createRadialGradient(pad + P.w / 2, pad + P.h / 2, Math.min(P.w, P.h) * 0.25, pad + P.w / 2, pad + P.h / 2, Math.max(P.w, P.h) * 0.62);
    vg.addColorStop(0, 'rgba(255,190,110,0.10)'); vg.addColorStop(1, 'rgba(20,6,0,0.34)');
    g.save(); yd(g, pad, pad, P.w, P.h, rad); g.clip(); g.fillStyle = vg; g.fillRect(pad, pad, P.w, P.h); g.restore();
    // raf tahtaları: her kart satırının altında bir lata
    S.satirlar.forEach(function (sy) {
      var ly = pad + (sy - P.y) + 5 * u, lh = 13 * u, lx = pad + 10 * u, lw = P.w - 20 * u;
      g.save(); g.shadowColor = 'rgba(10,4,0,0.55)'; g.shadowBlur = 10 * u; g.shadowOffsetY = 5 * u;
      g.fillStyle = '#7a4c24'; yd(g, lx, ly, lw, lh, 4 * u); g.fill(); g.restore();
      tahta(g, lx, ly, lw, lh, 4 * u, 88, false);
      g.strokeStyle = 'rgba(255,230,180,0.5)'; g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(lx + 4 * u, ly + 1.5 * u); g.lineTo(lx + lw - 4 * u, ly + 1.5 * u); g.stroke();
      g.strokeStyle = 'rgba(40,18,4,0.7)'; g.lineWidth = 1.5 * u; yd(g, lx, ly, lw, lh, 4 * u); g.stroke();
    });
    // pirinç çerçeve + köşe plakaları
    var cg = g.createLinearGradient(0, pad, 0, pad + P.h); cg.addColorStop(0, '#ffe39a'); cg.addColorStop(0.5, '#c8902a'); cg.addColorStop(1, '#7a4f10');
    g.strokeStyle = cg; g.lineWidth = 7 * u; yd(g, pad + 3.5 * u, pad + 3.5 * u, P.w - 7 * u, P.h - 7 * u, rad - 2 * u); g.stroke();
    g.strokeStyle = 'rgba(45,22,3,0.85)'; g.lineWidth = 1.8 * u; yd(g, pad, pad, P.w, P.h, rad); g.stroke();
    yd(g, pad + 7 * u, pad + 7 * u, P.w - 14 * u, P.h - 14 * u, rad - 6 * u); g.stroke();
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (k) {
      vida(g, pad + 16 * u + k[0] * (P.w - 32 * u), pad + 16 * u + k[1] * (P.h - 32 * u), 6 * u, k[0] * 1.3 + k[1] * 2.1);
    });
    panelOnb.c = c; panelOnb.key = key;
    return c;
  }
  function sayfaDolu(B, kaz, pg) {
    var s = 0, t = 0;
    for (var i = pg * SAYFA; i < Math.min(B.length, (pg + 1) * SAYFA); i++) { t++; if (kaz.indexOf(B[i] ? B[i].no : i + 1) >= 0) s++; }
    return t > 0 && s === t;
  }
  function sayfaGit(p) {
    var S = Sc.S; if (!S) return;
    p = clamp(p, 0, S.sayfaN - 1);
    if (p !== ic.sayfa) { ic.sayfa = p; ses('tik', 0.5); }
  }
  function gSol(c, x, y, k) { c.save(); c.translate(x, y); c.scale(-1, 1); gOk(c, 0, 0, k); c.restore(); }

  function secimCiz(ctx, ew, eh, o, z, u, dik, m) {
    var B = global.BOLUMLER || [], n = B.length || 50, kaz = o.kazanilan || [];
    var S = secimDuzeni(ew, eh, n), P = S.panel;
    var dt = clamp(z - ic.zSon, 0, 0.1); ic.zSon = z;
    // sıradaki: ilk çözülmemiş açık bölüm
    var siradaki = 0, q;
    for (q = 0; q < n; q++) { var no0 = B[q] ? B[q].no : q + 1; if (kaz.indexOf(no0) < 0 && acikMi(no0, kaz)) { siradaki = no0; break; } }
    if (z - ic.secimSon > 0.4) {   // menüye yeni girildi: sıradaki bölümün sayfası açılır
      var sidx = n - 1;
      for (q = 0; q < n; q++) if ((B[q] ? B[q].no : q + 1) === (siradaki || (B[n - 1] ? B[n - 1].no : n))) { sidx = q; break; }
      ic.sayfa = Math.floor(sidx / SAYFA); ic.pos = ic.sayfa; ic.kay = null;
    }
    ic.secimSon = z;
    if (!ic.kay) {
      ic.pos += (ic.sayfa - ic.pos) * (1 - Math.exp(-dt * 11));
      if (Math.abs(ic.sayfa - ic.pos) < 0.002) ic.pos = ic.sayfa;
    }
    hedefler = []; hedefZaman = z;
    // panel (pano + raflar)
    var pc = panelTuvali(S);
    ctx.drawImage(pc, P.x - pc.pad, P.y - pc.pad);
    hedefEkle('panel', 0, 0, 0, null, P, true);
    ctx.save();
    yd(ctx, P.x + 8 * u, P.y + 8 * u, P.w - 16 * u, P.h - 16 * u, 16 * u); ctx.clip();
    var pg0 = Math.max(0, Math.floor(ic.pos)), pg1 = Math.min(S.sayfaN - 1, Math.ceil(ic.pos));
    var nefesS = 1 + 0.02 * (1 - Math.cos(z * 2.2));
    for (var pg = pg0; pg <= pg1; pg++) {
      var offx = (pg - ic.pos) * P.w;
      var pton = odaTon(pg * SAYFA + 1);
      if (pton) { ctx.fillStyle = 'rgba(' + pton.rgb + ',' + pton.sayfa + ')'; ctx.fillRect(P.x + offx, P.y, P.w, P.h); }
      for (var li = 0; li < SAYFA; li++) {
        var idx = pg * SAYFA + li; if (idx >= n) break;
        var kx = S.kx[li] + offx, ky = S.ky[li];
        if (kx + S.cw < P.x || kx > P.x + P.w) continue;
        var Bk = B[idx], no = Bk ? Bk.no : idx + 1, acik = acikMi(no, kaz), coz = kaz.indexOf(no) >= 0;
        var sira = no === siradaki, bs = (sira ? nefesS : 1) * basma('kart' + no, z);
        var cx = kx + S.cw / 2, cy = ky + S.ch / 2;
        if (sira) {   // sıradaki bölüm: arkasında sıcak ışık (yardım değil, menü işareti; tek vurgu)
          var gR = Math.max(S.cw, S.ch) * 0.8, ga = 0.40 + 0.12 * (1 - Math.cos(z * 2.2)) / 2;
          var sg = ctx.createRadialGradient(cx, cy, Math.min(S.cw, S.ch) * 0.3, cx, cy, gR);
          sg.addColorStop(0, 'rgba(255,214,120,' + ga.toFixed(3) + ')'); sg.addColorStop(1, 'rgba(255,190,80,0)');
          ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, gR, 0, TAU); ctx.fill();
        }
        var kt = ic.kilitT[no], sal = 0;
        if (kt != null) { var kk = z - kt; if (kk < 0.7) sal = Math.sin(kk * 40) * 0.32 * Math.exp(-kk * 5); }
        ctx.save(); ctx.translate(cx, cy); ctx.scale(bs, bs);
        ctx.rotate((((idx * 37) % 7) - 3) * 0.004);
        kartCiz(ctx, -S.cw / 2, -S.ch / 2, S.cw, S.ch, Bk, no, coz, !acik, z, u, idx, n, sal);
        if (sira) {
          var kmin = Math.min(S.cw, S.ch / 1.3), la = 0.6 + 0.25 * (1 - Math.cos(z * 2.2)) / 2;
          ctx.shadowColor = 'rgba(255,200,90,0.95)'; ctx.shadowBlur = 22 * u;
          ctx.strokeStyle = 'rgba(255,226,140,' + la.toFixed(3) + ')'; ctx.lineWidth = Math.max(4 * u, kmin * 0.035);
          yd(ctx, -S.cw / 2 - 3 * u, -S.ch / 2 - 3 * u, S.cw + 6 * u, S.ch + 6 * u, kmin * 0.11); ctx.stroke();
          ctx.shadowBlur = 0;
        }
        ctx.restore();
        (function (no_, acik_, x_, y_) {
          var rx = Math.max(x_, P.x), rw = Math.min(x_ + S.cw, P.x + P.w) - rx;
          if (rw > 20 * u) hedefEkle('kart' + no_, 0, 0, 0, function () {
            if (acik_) { ses('tik'); komut('bolumSec', { no: no_ }); }
            else { ic.kilitT[no_] = simdi(); ses('tik', 0.4); }
          }, { x: rx, y: y_, w: rw, h: S.ch }, true);
        })(no, acik, kx, ky);
      }
    }
    ctx.restore();
    // oklar
    [[S.oksol, -1, 'oksol', gSol], [S.oksag, 1, 'oksag', gOk]].forEach(function (k) {
      var b = k[0], on = k[1] < 0 ? ic.sayfa > 0 : ic.sayfa < S.sayfaN - 1;
      ctx.save(); ctx.globalAlpha = on ? 1 : 0.32;
      atolyeDugme(ctx, b.x, b.y, b.r, 'ahsap', on ? basmaP(k[2], z) : 0, k[3], 0.1);
      ctx.restore();
      if (on) hedefEkle(k[2], b.x, b.y, b.r * 1.15, function () { sayfaGit(ic.sayfa + k[1]); });
    });
    // sayfa noktaları (rakamlı pirinç yuvarlak; tamamı çözülen sayfada altın yıldız)
    S.noktalar.forEach(function (d, i) {
      var sel = i === ic.sayfa, r = d.r * (sel ? 1.08 : 0.9);
      ctx.save();
      ctx.fillStyle = 'rgba(20,8,0,0.4)'; ctx.beginPath(); ctx.arc(d.x, d.y + r * 0.14, r * 1.02, 0, TAU); ctx.fill();
      var gc = ctx.createLinearGradient(d.x, d.y - r, d.x, d.y + r);
      gc.addColorStop(0, '#ffe7a6'); gc.addColorStop(0.5, '#d29c38'); gc.addColorStop(1, '#7a4c12');
      ctx.fillStyle = gc; ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(55,30,5,0.9)'; ctx.lineWidth = Math.max(1.5, r * 0.07); ctx.stroke();
      var ig = ctx.createRadialGradient(d.x - r * 0.3, d.y - r * 0.35, r * 0.1, d.x, d.y, r * 0.8);
      if (sel) { ig.addColorStop(0, '#8fe09a'); ig.addColorStop(1, '#2a7a3c'); } else { ig.addColorStop(0, '#9a6a3a'); ig.addColorStop(1, '#4e2e14'); }
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(d.x, d.y, r * 0.74, 0, TAU); ctx.fill();
      rakam(ctx, i + 1, d.x, d.y, r * 0.95, sel ? '#14441e' : '#4a2408');
      if (sayfaDolu(B, kaz, i)) yildiz(ctx, d.x + r * 0.78, d.y - r * 0.8, r * 0.36, 0);
      ctx.restore();
      hedefEkle('nokta' + i, d.x, d.y, Math.min(36 * u, d.hit), function () { sayfaGit(i); });
    });
    // geri (başlığa) — ev düğmesi
    var e = S.ev;
    atolyeDugme(ctx, e.x, e.y, e.r, 'ahsap', basmaP('ev', z), gEv, 0.1);
    hedefEkle('ev', e.x, e.y, e.r * 1.15, function () { ses('tik'); ic.ekran = 'baslik'; });
  }

  // ---------- kilit simgesi ----------
  function kilitCiz(ctx, x, y, r, aci) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(aci || 0); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(15,6,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, r * 0.92, r * 0.7, r * 0.14, 0, 0, TAU); ctx.fill();
    function kement() { ctx.beginPath(); ctx.moveTo(-r * 0.42, r * 0.06); ctx.lineTo(-r * 0.42, -r * 0.2); ctx.arc(0, -r * 0.2, r * 0.42, PI, 0); ctx.lineTo(r * 0.42, r * 0.06); }
    kement(); ctx.strokeStyle = 'rgba(30,20,10,0.9)'; ctx.lineWidth = r * 0.3; ctx.stroke();
    kement(); ctx.strokeStyle = '#b9bec8'; ctx.lineWidth = r * 0.18; ctx.stroke();
    kement(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = r * 0.05; ctx.stroke();
    var bg = ctx.createLinearGradient(0, -r * 0.05, 0, r * 0.9);
    bg.addColorStop(0, '#ffe7a0'); bg.addColorStop(0.5, '#d9a43a'); bg.addColorStop(1, '#8a5a14');
    ctx.fillStyle = bg; yd(ctx, -r * 0.62, -r * 0.05, r * 1.24, r * 0.95, r * 0.16); ctx.fill();
    ctx.strokeStyle = 'rgba(45,24,3,0.9)'; ctx.lineWidth = r * 0.07; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,230,0.35)'; yd(ctx, -r * 0.54, 0, r * 1.08, r * 0.22, r * 0.1); ctx.fill();
    ctx.fillStyle = '#3a2208'; ctx.beginPath(); ctx.arc(0, r * 0.4, r * 0.14, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-r * 0.07, r * 0.45); ctx.lineTo(r * 0.07, r * 0.45); ctx.lineTo(r * 0.1, r * 0.72); ctx.lineTo(-r * 0.1, r * 0.72); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ---------- kart ----------
  var kartOnb = {};
  function kartTuvali(B, no, w, h, u, n) {
    var key = no + ':' + Math.round(w) + 'x' + Math.round(h) + ':' + (global.PARCA && PARCA.TIPLER ? 1 : 0);
    var c = kartOnb[key];
    if (c) { c.son = simdi(); return c; }
    var ks = Object.keys(kartOnb);
    if (ks.length > 28) { ks.sort(function (a, b2) { return kartOnb[a].son - kartOnb[b2].son; }); for (var di = 0; di < ks.length - 20; di++) delete kartOnb[ks[di]]; }
    var k = Math.min(w, h / 1.3), pad = 24 * u;
    c = document.createElement('canvas'); c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(h + pad * 2); c.pad = pad; c.son = simdi();
    var g = c.getContext('2d');
    var fin = finalMi(B, no), ara = araFinalMi(B, no);
    g.save(); g.shadowColor = 'rgba(20,8,0,0.55)'; g.shadowBlur = 16 * u; g.shadowOffsetY = 8 * u;
    g.fillStyle = '#6a4020'; yd(g, pad, pad, w, h, k * 0.1); g.fill(); g.restore();
    tahta(g, pad, pad, w, h, k * 0.1, 300 + no * 17, false);
    var ton = odaTon(no);
    if (ton) { g.fillStyle = 'rgba(' + ton.rgb + ',' + ton.kart + ')'; yd(g, pad, pad, w, h, k * 0.1); g.fill(); }
    if (global.YENIMENU) global.YENIMENU.kart(g, pad, w, h, k, no, yd, vida);
    var bv = g.createLinearGradient(0, pad, 0, pad + h);   // üst kenar ışığı, alt kenar gölgesi (kabartma)
    bv.addColorStop(0, 'rgba(255,240,200,0.28)'); bv.addColorStop(0.12, 'rgba(255,240,200,0)'); bv.addColorStop(0.88, 'rgba(40,15,0,0)'); bv.addColorStop(1, 'rgba(40,15,0,0.3)');
    g.fillStyle = bv; yd(g, pad, pad, w, h, k * 0.1); g.fill();
    g.strokeStyle = 'rgba(50,25,5,0.8)'; g.lineWidth = 2.5 * u; yd(g, pad, pad, w, h, k * 0.1); g.stroke();
    if (fin) {   // büyük final (50): altın çerçeve + köşe vidaları
      var fg = g.createLinearGradient(pad, pad, pad + w, pad + h);
      fg.addColorStop(0, '#fff0a8'); fg.addColorStop(0.3, '#e0aa36'); fg.addColorStop(0.55, '#fbe08a'); fg.addColorStop(0.8, '#b97a16'); fg.addColorStop(1, '#f2cd60');
      g.strokeStyle = fg; g.lineWidth = k * 0.06; yd(g, pad + k * 0.03, pad + k * 0.03, w - k * 0.06, h - k * 0.06, k * 0.08); g.stroke();
      g.strokeStyle = 'rgba(90,50,5,0.7)'; g.lineWidth = 1.5 * u; yd(g, pad + k * 0.065, pad + k * 0.065, w - k * 0.13, h - k * 0.13, k * 0.06); g.stroke();
      [[0.07, 0.07], [0.93, 0.07], [0.07, 0.93], [0.93, 0.93]].forEach(function (v) {
        var vx = pad + (v[0] < 0.5 ? k * 0.075 : w - k * 0.075), vy = pad + (v[1] < 0.5 ? k * 0.075 : h - k * 0.075);
        vida(g, vx, vy, k * 0.032, v[0] * 3 + v[1]);
      });
    } else if (ara) {   // ara final (10/20/30/40): bakır çerçeve
      var bg = g.createLinearGradient(pad, pad, pad + w, pad + h);
      bg.addColorStop(0, '#f4a56a'); bg.addColorStop(0.3, '#b9561f'); bg.addColorStop(0.6, '#f0a670'); bg.addColorStop(1, '#7e3410');
      g.strokeStyle = bg; g.lineWidth = k * 0.07; yd(g, pad + k * 0.03, pad + k * 0.03, w - k * 0.06, h - k * 0.06, k * 0.08); g.stroke();
      [[0.075, 0.075], [0.925, 0.075], [0.075, 0.925], [0.925, 0.925]].forEach(function (v, vi2) {
        vida(g, pad + (v[0] < 0.5 ? k * 0.075 : w - k * 0.075), pad + (v[1] < 0.5 ? k * 0.075 : h - k * 0.075), k * 0.026, vi2);
      });
    }
    // kâğıt (mucit çizim kâğıdı)
    var px = pad + k * 0.1, py = pad + k * 0.1, pw = w - k * 0.2, ph = h - k * 0.2 - k * 0.36;
    g.save(); g.shadowColor = 'rgba(30,10,0,0.35)'; g.shadowBlur = 6 * u; g.shadowOffsetY = 3 * u;
    g.fillStyle = '#fbf0d6'; yd(g, px, py, pw, ph, k * 0.05); g.fill(); g.restore();
    g.save(); yd(g, px, py, pw, ph, k * 0.05); g.clip();
    g.strokeStyle = 'rgba(90,140,190,0.22)'; g.lineWidth = 1.2 * u;
    for (var gx = px + 8 * u; gx < px + pw; gx += k * 0.09) { g.beginPath(); g.moveTo(gx, py); g.lineTo(gx, py + ph); g.stroke(); }
    for (var gy = py + 8 * u; gy < py + ph; gy += k * 0.09) { g.beginPath(); g.moveTo(px, gy); g.lineTo(px + pw, gy); g.stroke(); }
    var rg = g.createRadialGradient(px + pw / 2, py + ph / 2, pw * 0.2, px + pw / 2, py + ph / 2, pw * 0.8);
    rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(1, 'rgba(150,100,40,0.2)'); g.fillStyle = rg; g.fillRect(px, py, pw, ph);
    g.restore();
    g.fillStyle = 'rgba(240,220,150,0.75)';
    g.save(); g.translate(px + 6 * u, py + 4 * u); g.rotate(-0.6); g.fillRect(-k * 0.09, -k * 0.035, k * 0.18, k * 0.07); g.restore();
    g.save(); g.translate(px + pw - 6 * u, py + 4 * u); g.rotate(0.6); g.fillRect(-k * 0.09, -k * 0.035, k * 0.18, k * 0.07); g.restore();
    // hedef simgesi (+ bölümün imza parçası küçük rozet)
    if (fin || (ara && hedefTipleri(B).length >= 2)) finalSimge(g, px, py, pw, ph, u, B);
    else {
      var imzalar = imzaParca(B), imza = imzalar[0], iki = imzalar.length > 1;
      var ib = Math.min(pw, ph) * (pw > ph * 1.6 ? 1.3 : 1);
      if (!imza) ikon(g, hedefTipi(B), px + pw * 0.5, py + ph * 0.52, ib * 0.42, 0);
      else if (!iki) ikon(g, hedefTipi(B), px + pw * 0.56, py + ph * 0.46, ib * 0.36, 0);
      else ikon(g, hedefTipi(B), px + pw * 0.64, py + ph * 0.44, ib * 0.3, 0);
      for (var ii = 0; ii < imzalar.length; ii++) {
        imza = imzalar[ii];
        var rx = px + pw * (iki ? (ii ? 0.47 : 0.2) : 0.25), ry = py + ph * (iki ? (ii ? 0.76 : 0.68) : 0.73), rr = ib * (iki ? 0.165 : 0.2);
        g.save(); g.shadowColor = 'rgba(40,15,0,0.35)'; g.shadowBlur = 4 * u; g.shadowOffsetY = 2 * u;
        g.fillStyle = '#efe0bc'; g.beginPath(); g.arc(rx, ry, rr, 0, 7); g.fill(); g.restore();
        g.strokeStyle = 'rgba(120,80,30,0.55)'; g.lineWidth = 2 * u; g.setLineDash([4 * u, 3 * u]);
        g.beginPath(); g.arc(rx, ry, rr, 0, 7); g.stroke(); g.setLineDash([]);
        ikon(g, imza, rx, ry, rr * 0.78, 0);
      }
    }
    // rakam: pirinç plaka
    var ny = pad + h - k * 0.22, nr = k * 0.15;
    vidaRozet(g, pad + w / 2, ny, nr);
    rakam(g, no, pad + w / 2, ny, nr * 1.45, '#4a2408');
    kartOnb[key] = c;
    return c;
  }
  function kartCiz(ctx, x, y, w, h, B, no, kazandi, kilitli, z, u, i, n, sal) {
    var k = Math.min(w, h / 1.3);
    var c = kartTuvali(B, no, w, h, u, n), fin = finalMi(B, no);
    if (fin && !kilitli) {   // yumuşak, yavaş parıltı (yanıp sönme yok)
      var pa = 0.28 + Math.sin(z * 1.6) * 0.1, cxg = x + w / 2, cyg = y + h / 2;
      var gl = ctx.createRadialGradient(cxg, cyg, Math.max(w, h) * 0.3, cxg, cyg, Math.max(w, h) * 0.8);
      gl.addColorStop(0, 'rgba(255,215,110,' + pa.toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,200,80,0)');
      ctx.fillStyle = gl; ctx.fillRect(x - k * 0.5, y - k * 0.5, w + k, h + k);
    }
    ctx.drawImage(c, x - c.pad, y - c.pad);
    if (kilitli) {
      ctx.save(); ctx.fillStyle = 'rgba(38,22,8,0.52)'; yd(ctx, x, y, w, h, k * 0.1); ctx.fill(); ctx.restore();
      kilitCiz(ctx, x + w / 2, y + h * 0.36, Math.min(k * 0.3, h * 0.2), sal || 0);
      return;
    }
    if (fin) {   // köşede yavaş dönen küçük ışıltı
      ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(z * 1.2) * 0.25; ctx.translate(x + w - k * 0.12, y + k * 0.1); ctx.rotate(z * 0.5);
      ctx.fillStyle = '#fff6c0'; ctx.beginPath();
      for (var j = 0; j < 8; j++) { var rr2 = j % 2 ? k * 0.025 : k * 0.08, aa = j * Math.PI / 4; ctx.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    var sx = x + w - k * 0.15, sy = y + h - k * 0.21;
    if (kazandi) {
      var hr = k * 0.26, hg = ctx.createRadialGradient(sx, sy, hr * 0.15, sx, sy, hr);
      hg.addColorStop(0, 'rgba(255,236,150,0.75)'); hg.addColorStop(1, 'rgba(255,214,90,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(sx, sy, hr, 0, TAU); ctx.fill();
      yildiz(ctx, sx, sy, k * 0.165, Math.sin(z * 1.6 + i) * 0.08);
    }
    else yildiz(ctx, sx, sy, k * 0.09, 0, true);
  }

  // ---------- dokunma ----------
  function kaydirOlay(tur, x, y, id, z) {
    var k = ic.kay, S = Sc.S;
    if (tur === 'surukle') {
      var dx = x - k.x0;
      k.iz.push({ x: x, t: z }); if (k.iz.length > 5) k.iz.shift();
      if (!k.moved && Math.abs(dx) > 14 * (S ? S.u : 1)) { k.moved = true; basili.ad = ''; }
      if (k.moved && S) {
        var p = k.pos0 - dx / S.panel.w, son = S.sayfaN - 1;
        if (p < 0) p *= 0.4; else if (p > son) p = son + (p - son) * 0.4;
        ic.pos = p;
      }
    } else if (tur === 'birak') {
      ic.kay = null;
      if (!k.moved) { if (k.f && k.h && icinde(k.h, x, y)) k.f(x, y, id); }
      else if (S) {
        var d2 = x - k.x0, iz = k.iz, v = 0;
        if (iz.length > 1) { var a = iz[0], b = iz[iz.length - 1]; v = (b.x - a.x) / Math.max(0.03, b.t - a.t); }
        var hedef = ic.sayfa;
        if (Math.abs(d2) > S.panel.w * 0.18 || Math.abs(v) > S.panel.w * 0.6) hedef = ic.sayfa + (d2 + v * 0.1 < 0 ? 1 : -1);
        hedef = clamp(hedef, 0, S.sayfaN - 1);
        if (hedef !== ic.sayfa) ses('tik', 0.5);
        ic.sayfa = hedef;
      }
    }
    return true;
  }
  A.dokun = function (tur, x, y, id) {
    try {
      var z = simdi();
      if (ic.kay && ic.kay.id === id) return kaydirOlay(tur, x, y, id, z);
      if (tur === 'bas') {
        if (z - hedefZaman > 0.5) return false;
        var tb = tuvalBoyu();
        // ALT YASAK BÖLGE: ekranın en altı yalnız dekor; dokunuş yutulur, hiçbir şey olmaz
        if (tb && y >= tb.h - altYasak(dpr(tb.w))) { yutulan[id] = true; return true; }
        for (var i = hedefler.length - 1; i >= 0; i--) {
          var h = hedefler[i];
          if (icinde(h, x, y)) {
            basili.ad = h.ad; basili.t = z;
            if (h.kay) { ic.kay = { id: id, x0: x, y0: y, pos0: ic.pos, moved: false, f: h.f, h: h, iz: [{ x: x, t: z }] }; yutulan[id] = true; return true; }
            var r = h.f(x, y, id);
            if (r !== 'birak') yutulan[id] = true;
            return true;
          }
        }
        var bi = null; try { bi = global.OYUN && OYUN.bilgi ? OYUN.bilgi() : null; } catch (e) { }
        if (bi && bi.durum === 'baslik') { yutulan[id] = true; return true; }
        if (ic.tepsiAlan && x >= ic.tepsiAlan.x && y >= ic.tepsiAlan.y) { yutulan[id] = true; return true; }   // tepsinin boş yeri: yut
        if (bi && (bi.durum === 'kazandi' || bi.durum === 'bitti')) { yutulan[id] = true; return true; }
        return false;
      }
      if (ic.tut && ic.tut.id === id) {
        if (tur === 'birak') tutBirak(id);
        else if (tur === 'surukle') { var dx = x - ic.tut.x, dy = y - ic.tut.y; if (dx * dx + dy * dy > ic.tut.r * ic.tut.r * 2.6) tutBirak(id); }
      }
      if (yutulan[id]) { if (tur === 'birak') delete yutulan[id]; return true; }
      return false;
    } catch (e) { hata('dokun', e); return false; }
  };

  A.tepsiNoktasi = function (tip) {
    try {
      var b = tuvalBoyu(); if (!b) return null;
      var o = oku(null), L = duzen(b.w, b.h, o.tepsi.length);
      for (var i = 0; i < o.tepsi.length; i++) if (o.tepsi[i].tip === tip && L.yuvalar[i]) return { x: L.yuvalar[i].x, y: L.yuvalar[i].y };
      return { x: L.felt.x + L.felt.w / 2, y: L.felt.y + L.felt.h / 2 };
    } catch (e) { hata('tepsiNoktasi', e); return null; }
  };
  A.calistirNoktasi = function () {
    try { var b = tuvalBoyu(); if (!b) return null; var L = duzen(b.w, b.h, sonN); return { x: L.cal.x, y: L.cal.y, r: L.cal.r }; } catch (e) { hata('calistirNoktasi', e); return null; }
  };
  A.tepsideMi = function (x, y) {
    try { var b = tuvalBoyu(); if (!b) return false; var L = duzen(b.w, b.h, sonN); return (x >= L.panel.x && y >= L.panel.y) || y >= b.h - L.alt; } catch (e) { return false; }
  };
  A.ekran = function (e) { if (e) ic.ekran = e; return ic.ekran; };
  // test/ölçüm: o an dokunulabilir her şeyin ekran konumu (alt kenar kuralını denetlemek için)
  A.hedefler = function () {
    return hedefler.map(function (h) { return { ad: h.ad, x: h.x, y: h.y, r: h.r, dik: h.dik ? { x: h.dik.x, y: h.dik.y, w: h.dik.w, h: h.dik.h } : null }; });
  };
  A.sayfaBilgi = function () { return { sayfa: ic.sayfa, pos: ic.pos, ekran: ic.ekran }; };
  A.altYasakPx = function () { var b = tuvalBoyu(); return b ? altYasak(dpr(b.w)) : 0; };
  // klavye yedeği: menüde sol/sağ ok sayfa çevirir
  try {
    global.addEventListener('keydown', function (e) {
      if (ic.ekran === 'secim' && ic.onceki === 'baslik') { if (e.key === 'ArrowRight') sayfaGit(ic.sayfa + 1); else if (e.key === 'ArrowLeft') sayfaGit(ic.sayfa - 1); }
    });
  } catch (e) { }
})(window);
