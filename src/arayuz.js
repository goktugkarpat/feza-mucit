/* Mucit Feza — ARAYUZ (arayuz ajanı). Sözleşme: SPEC.md
   Her şey tuvalde, ekran uzayında (ekran pikseli = CSS pikseli × DPR) çizilir. Yazı yok ("MUCİT FEZA" ve rakamlar hariç).
   Komutlar motora: OLAY.emit('arayuz', {komut, ...})  komut: 'basla','bolumSec'{no},'calistir','sifirla','ev','sonraki','tekrar','tepsidenAl'{tip,x,y,id}
   Çizim: ARAYUZ.ciz(ctx, ew, eh, d, zaman), ARAYUZ.baslik(ctx, ew, eh, d, zaman); d = {durum, bolum, tepsi:[{tip,kalan}], ipucu, K, kazanilan, surukTip}
   (d eksikse OYUN.bilgi(), OYUN.ipucu, OYUN.K ve BOLUMLER'den tamamlanır.) */
(function (global) {
  'use strict';
  var A = global.ARAYUZ = global.ARAYUZ || {};
  A.ipucuCizer = true; // hayaleti ben çizerim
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
  function odulYeri(ew, eh, L, o) {
    var K = o.K, dik = eh > ew * 1.1;
    if (K && K.s) {
      var sx1 = K.ox + MF0('W0', 1600) * K.s, sy0 = K.oy, sh = MF0('H0', 1000) * K.s;
      if (!dik && ew - sx1 > 60 * L.u) {
        var sw = ew - sx1, r = clamp(sw * 0.3, 26 * L.u, 62 * L.u);
        return { x: sx1 + sw / 2, y: Math.max(sy0 + r * 2.4, sy0 + sh * 0.2), r: r };
      }
      if (dik && sy0 > 120 * L.u) {
        var r2 = clamp(sy0 * 0.28, 30 * L.u, 70 * L.u);
        return { x: ew - Math.max(r2 * 2, ew * 0.14), y: sy0 * 0.58 + r2 * 0.3, r: r2 };
      }
    }
    return { x: ew - 70 * L.u, y: 120 * L.u, r: 40 * L.u };
  }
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

  // ---------- düzen ----------
  A.tepsiYuksekligi = function (ew, eh) {
    var u = dpr(ew);
    var dik = eh > ew;
    return Math.round(clamp(eh * (dik ? 0.12 : 0.15), 118 * u, 164 * u));
  };
  function duzen(ew, eh, n) {
    var u = dpr(ew), th = A.tepsiYuksekligi(ew, eh), ty = eh - th;
    var pad = 14 * u;
    var cr = th * 0.42;                       // Çalıştır yarıçapı
    var cx = ew - pad - cr - 22 * u, cy = ty + th * 0.53;
    var sr = Math.max(37 * u, th * 0.34);     // yuva yarıçapı (≥ 74 pt çap)
    var alanSag = cx - cr - 30 * u, alanSol = pad + 40 * u;
    var ara = sr * 2.7;
    if (n > 1 && (alanSag - alanSol - 2 * sr) / (n - 1) < ara) ara = Math.max(sr * 2.15, (alanSag - alanSol - 2 * sr) / (n - 1));
    var yuvalar = [];
    for (var i = 0; i < n; i++) yuvalar.push({ x: alanSol + sr + i * ara, y: ty + th * 0.55, r: sr });
    return { u: u, th: th, ty: ty, pad: pad, cx: cx, cy: cy, cr: cr, yuvalar: yuvalar, ev: { x: pad + 44 * u, y: pad + 44 * u, r: 44 * u } };
  }

  // ---------- önbellek: tepsi tahtası ----------
  var onb = { tepsi: null, tepsiKey: '' };
  function tepsiTuvali(ew, eh, L) {
    var key = ew + 'x' + eh + ':' + L.yuvalar.length;
    if (onb.tepsi && onb.tepsiKey === key) return onb.tepsi;
    var c = document.createElement('canvas'); c.width = ew; c.height = Math.ceil(L.th + 30 * L.u);
    var g = c.getContext('2d'), u = L.u, oy = c.height - L.th; // tepsinin üstü c içinde oy
    // gölge (tepsinin üstüne düşen)
    var sg = g.createLinearGradient(0, oy - 26 * u, 0, oy);
    sg.addColorStop(0, 'rgba(20,8,0,0)'); sg.addColorStop(1, 'rgba(20,8,0,0.45)');
    g.fillStyle = sg; g.fillRect(0, oy - 26 * u, ew, 26 * u);
    // gövde (koyu ahşap çekmece)
    tahta(g, 0, oy, ew, L.th, 0, 101, true);
    // ön kenar (açık bal rengi üst lata)
    tahta(g, 0, oy, ew, 16 * u, 0, 55, false);
    g.fillStyle = 'rgba(40,18,4,0.55)'; g.fillRect(0, oy + 16 * u, ew, 3 * u);
    // iç keçe zemin (yuvaların bölgesi)
    var ix = L.pad, iy = oy + 26 * u, iw = L.cx - L.cr - 18 * u - L.pad, ih = L.th - 36 * u;
    if (iw > 40) {
      g.save(); yd(g, ix, iy, iw, ih, 18 * u); g.clip();
      var fg = g.createLinearGradient(0, iy, 0, iy + ih);
      fg.addColorStop(0, '#3c5a3a'); fg.addColorStop(1, '#2c4630');
      g.fillStyle = fg; g.fillRect(ix, iy, iw, ih);
      // keçe dokusu
      var R = rnd(77);
      for (var i = 0; i < iw * ih / (90 * u * u); i++) { g.fillStyle = 'rgba(255,255,255,' + (R() * 0.035) + ')'; g.fillRect(ix + R() * iw, iy + R() * ih, 2 * u, 2 * u); }
      // iç gölge
      g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 14 * u; g.shadowOffsetY = 5 * u;
      g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 10 * u; yd(g, ix - 5 * u, iy - 5 * u, iw + 10 * u, ih + 10 * u, 22 * u); g.stroke();
      g.restore();
      g.strokeStyle = 'rgba(255,220,160,0.25)'; g.lineWidth = 2 * u; yd(g, ix, iy, iw, ih, 18 * u); g.stroke();
      // dikiş çizgisi
      g.save(); g.setLineDash([9 * u, 7 * u]); g.strokeStyle = 'rgba(235,215,160,0.35)'; g.lineWidth = 2 * u;
      yd(g, ix + 9 * u, iy + 9 * u, iw - 18 * u, ih - 18 * u, 12 * u); g.stroke(); g.restore();
    }
    // yuva çukurları
    L.yuvalar.forEach(function (y) {
      var yy = y.y - (eh - c.height);
      g.save();
      var rg = g.createRadialGradient(y.x, yy - y.r * 0.3, y.r * 0.2, y.x, yy, y.r * 1.05);
      rg.addColorStop(0, 'rgba(10,25,10,0.15)'); rg.addColorStop(1, 'rgba(5,15,5,0.55)');
      g.fillStyle = rg; g.beginPath(); g.arc(y.x, yy, y.r, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,230,170,0.22)'; g.lineWidth = 2 * u; g.beginPath(); g.arc(y.x, yy, y.r, 0.1 * PI, 0.9 * PI); g.stroke();
      g.restore();
    });
    // köşe vidaları
    vida(g, 10 * u, oy + 8 * u, 5 * u, 0.6); vida(g, ew - 10 * u, oy + 8 * u, 5 * u, 2.1);
    onb.tepsi = c; onb.tepsiKey = key;
    return c;
  }

  // ---------- etkileşim alanları ----------
  var hedefler = [], hedefZaman = 0, yutulan = {}, basili = { ad: '', t: 0 };
  function hedefEkle(ad, x, y, r, f, dik) { hedefler.push({ ad: ad, x: x, y: y, r: r, f: f, dik: dik }); }
  function icinde(h, x, y) {
    if (h.dik) return x >= h.dik.x && x <= h.dik.x + h.dik.w && y >= h.dik.y && y <= h.dik.y + h.dik.h;
    var dx = x - h.x, dy = y - h.y; return dx * dx + dy * dy <= h.r * h.r * 1.21;
  }
  function basma(ad, z) { // basıldıktan sonra kısa ezilme
    if (basili.ad !== ad) return 1;
    var t = z - basili.t; if (t < 0 || t > 0.5) return 1;
    if (t < 0.07) return 1 - 0.08 * ease(t / 0.07);
    if (t < 0.16) return 0.92;
    var q = (t - 0.16) / 0.34;   // yumuşak geri gelme, küçük yaylanma
    return 1 - 0.08 * (1 - geriEase(q));
  }
  function basmaP(ad, z) { // 0..1 mekanik çökme: hızlı iner, kısa bekler, yavaş kalkar
    if (basili.ad !== ad) return 0;
    var t = z - basili.t; if (t < 0 || t > 0.45) return 0;
    return t < 0.06 ? t / 0.06 : t < 0.2 ? 1 : 1 - ease((t - 0.2) / 0.25);
  }

  var ic = { ekran: 'baslik', onceki: '', kazT: 0, hopT: -9, bitT: 0, alanlar: null, tepsiAlan: null };
  if (global.MF && MF.bayrak && MF.bayrak.atla) ic.ekran = 'secim';
  try {
    if (global.OLAY) {
      OLAY.on('hoppala', function () { ic.hopT = simdi(); });
      OLAY.on('kazandi', function () { ic.kazT = simdi(); });
    }
  } catch (e) { hata('olay', e); }

  // ---------- ipucu hayaleti ----------
  function ipucuListesi(o) {
    var ip = o.ipucu; if (!ip) return [];
    if (Object.prototype.toString.call(ip) === '[object Array]') return ip;
    if (typeof ip === 'object') { if (ip.x != null && ip.tip) return [ip]; if (ip.yuvalar) return ip.yuvalar; if (ip.yuva) return [ip.yuva]; }
    var yv = (o.B && o.B.yuvalar) || [];
    // dolu yuvaları atla (OYUN.parcalar varsa)
    var P = global.OYUN && (OYUN.parcalar || OYUN.parcalarListe);
    if (P && P.length) {
      yv = yv.filter(function (y) {
        for (var i = 0; i < P.length; i++) { var p = P[i]; if (p && !p.sabit && p.tip === y.tip && Math.abs(p.x - y.x) < 45 && Math.abs(p.y - y.y) < 45) return false; }
        return true;
      });
    }
    return yv;
  }
  function hayalet(ctx, o, z) {
    var L = ipucuListesi(o); if (!L.length) return {};
    var K = o.K, tipler = {};
    L.forEach(function (y) { tipler[y.tip] = 1; });
    if (!K || !K.s) return tipler;
    var nefes = 0.5 + 0.5 * Math.sin(z * 3.2);
    L.forEach(function (y, i) {
      var T = global.PARCA && PARCA.TIPLER && PARCA.TIPLER[y.tip];
      ctx.save();
      ctx.translate(K.ox, K.oy); ctx.scale(K.s, K.s);
      // ışık halesi
      var hw = (T && T.boy ? Math.max(T.boy.w, T.boy.h) : 120) * 0.75 + 30;
      var g = ctx.createRadialGradient(y.x, y.y, 0, y.x, y.y, hw);
      g.addColorStop(0, 'rgba(255,240,170,' + (0.30 + 0.2 * nefes) + ')'); g.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(y.x, y.y, hw, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.35 + 0.25 * nefes;
      var cizildi = false;
      if (T && T.ciz) {
        try {
          var aci = y.aci || 0;
          var p = { id: 'ipucu' + i, tip: y.tip, x: y.x, y: y.y, aci: aci, ayna: y.ayna || 1, sabit: true, hayalet: true, ozellik: y.ozellik || {}, durum: {}, kisitlar: [],
            govdeler: [{ position: { x: y.x, y: y.y }, angle: aci, vertices: [], parca: null }] };
          p.govdeler[0].parca = p;
          T.ciz(ctx, p, z); cizildi = true;
        } catch (e) { cizildi = false; }
      }
      if (!cizildi) {
        ctx.translate(y.x, y.y); ctx.rotate(y.aci || 0);
        var w = T && T.boy ? T.boy.w : 140, h = T && T.boy ? T.boy.h : 40;
        ctx.fillStyle = 'rgba(255,250,220,0.8)'; yd(ctx, -w / 2, -h / 2, w, h, 10); ctx.fill();
      }
      ctx.restore();
      // kesik çizgili çerçeve
      ctx.save(); ctx.translate(K.ox, K.oy); ctx.scale(K.s, K.s); ctx.translate(y.x, y.y); ctx.rotate(y.aci || 0);
      var bw = (T && T.boy ? T.boy.w : 140) + 26, bh = (T && T.boy ? T.boy.h : 40) + 26;
      ctx.setLineDash([16, 12]); ctx.lineDashOffset = -z * 30;
      ctx.strokeStyle = 'rgba(255,245,200,' + (0.55 + 0.35 * nefes) + ')'; ctx.lineWidth = 5;
      yd(ctx, -bw / 2, -bh / 2, bw, bh, 16); ctx.stroke();
      ctx.restore();
    });
    return tipler;
  }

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
      ctx.save();
      var L = duzen(ew, eh, o.tepsi.length);
      ic.tepsiAlan = { y: L.ty };
      var ipTip = (o.durum === 'kur') ? hayalet(ctx, o, z) : {};
      tepsiCiz(ctx, ew, eh, L, o, z, ipTip);
      calistirCiz(ctx, L, o, z);
      // ev düğmesi
      var e = L.ev;
      evCiz(ctx, e, o, z);
      hoppalaCiz(ctx, ew, eh, L, z, o);
      if (o.durum === 'kazandi') kazanmaCiz(ctx, ew, eh, L, o, z);
      if (o.durum === 'bitti') bittiCiz(ctx, ew, eh, L, o, z);
      ctx.restore();
    } catch (e) { hata('ciz', e); try { ctx.restore(); } catch (x) { } }
  };

  // Ev: tepside kullanılmış parça varsa (emek) kısa basılı tutma ister; basınca pirinç halka dolar, dolunca eve döner.
  // Kısa dokunuşta halka biraz dolar ve geri iner (yazı yok). Emek yoksa tek dokunuş yeter.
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
    // basılı tutarken düğme hafif büyür (parmağın kenarından görünsün), bırakınca yumuşakça iner
    var buy = tut ? 1 + 0.12 * ease((z - tut.t0) / 0.15) : (ic.tutGeri ? 1 + 0.12 * (1 - ease((z - ic.tutGeri.t) / 0.25)) : 1);
    var er = e.r * buy;
    atolyeDugme(ctx, e.x, e.y, er, 'ahsap', p, gEv, 0.1);
    if (tut || dol > 0.001) {
      var rr = er * 1.3, a0 = -PI / 2;
      ctx.save(); ctx.lineCap = 'round';
      // sıcak hale: halka parmağın çevresinde de seçilsin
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

  function tepsiCiz(ctx, ew, eh, L, o, z, ipTip) {
    var c = tepsiTuvali(ew, eh, L);
    ctx.drawImage(c, 0, eh - c.height);
    var calis = o.durum === 'calis' || o.durum === 'kazandi' || o.durum === 'bitti';
    if (o.durum === 'bitti') return;
    o.tepsi.forEach(function (t, i) {
      var y = L.yuvalar[i]; if (!y) return;
      var var_ = t.kalan > 0;
      var ipucu = ipTip[t.tip] && var_ && !calis;
      if (ipucu) { // parıltı
        var n = 0.5 + 0.5 * Math.sin(z * 3.2);
        var g = ctx.createRadialGradient(y.x, y.y, y.r * 0.6, y.x, y.y, y.r * 1.6);
        g.addColorStop(0, 'rgba(255,235,140,' + (0.55 + 0.3 * n) + ')'); g.addColorStop(1, 'rgba(255,235,140,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(y.x, y.y, y.r * 1.6, 0, TAU); ctx.fill();
      }
      ctx.save();
      var kalk = var_ && !calis ? (o.surukTip === t.tip ? 0 : Math.sin(z * 2 + i * 1.3) * 0.03 * y.r) : 0;
      if (var_ && !calis && ic.tepsiZip != null) {   // boş keçeye dokununca bir kez hafif zıplama ("bunlar alınır")
        var zt = (z - ic.tepsiZip - i * 0.07) / 0.42;
        if (zt > 0 && zt < 1) kalk -= Math.sin(PI * zt) * 0.22 * y.r;
      }
      if (!var_ || calis) ctx.globalAlpha = calis && var_ ? 0.45 : 0.35;
      // pirinç halka
      ctx.strokeStyle = ipucu ? '#ffe9a0' : 'rgba(214,170,80,0.9)'; ctx.lineWidth = Math.max(3, y.r * 0.07);
      ctx.beginPath(); ctx.arc(y.x, y.y, y.r, 0, TAU); ctx.stroke();
      if (var_) golge(ctx, y.x, y.y + y.r * 0.55, y.r * 0.7, y.r * 0.18, 0.45);
      ikon(ctx, t.tip, y.x, y.y - y.r * 0.04 + kalk, y.r * 0.95, z);
      ctx.restore();
      // adet rozeti
      var bx = y.x + y.r * 0.74, by = y.y - y.r * 0.7, br = Math.max(17 * L.u, y.r * 0.36);
      if (var_) { // adet 0 iken rozet gizli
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

  function calistirCiz(ctx, L, o, z) {
    var x = L.cx, y = L.cy, r = L.cr;
    if (o.durum === 'kazandi' || o.durum === 'bitti') return;
    var calis = o.durum === 'calis';
    // kaide
    ctx.save();
    var kg = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.25);
    kg.addColorStop(0, 'rgba(20,8,0,0.5)'); kg.addColorStop(1, 'rgba(20,8,0,0)');
    ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(x, y, r * 1.25, 0, TAU); ctx.fill();
    ctx.restore();
    if (!calis) {
      // bütün parçalar konunca (tepsi boş, parmakta parça yok) düğme yavaşça nefes alır + sıcak hale; yanıp sönme yok
      var hazir = o.tepsi.length > 0 && !o.surukTip && o.tepsi.every(function (t) { return t.kalan <= 0; });
      if (hazir && !ic.hazirT) ic.hazirT = z; else if (!hazir) ic.hazirT = 0;
      var hg = hazir ? ease((z - ic.hazirT) / 0.8) : 0;
      var nf = 0.5 - 0.5 * Math.cos((z - (ic.hazirT || 0)) * 2.3);   // 0..1, ~2.7 sn
      var nab = 1 + hg * 0.075 * nf;
      if (hg > 0) {
        ctx.save();
        var hr = r * (1.5 + 0.14 * nf);
        var hl = ctx.createRadialGradient(x, y, r * 0.95, x, y, hr);
        hl.addColorStop(0, 'rgba(255,230,150,' + (hg * (0.5 + 0.3 * nf)) + ')'); hl.addColorStop(1, 'rgba(255,214,120,0)');
        ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(x, y, hr, 0, TAU); ctx.fill();
        ctx.restore();
      }
      disli(ctx, x - r * 0.8, y - r * 0.66, r * 0.4, 10, z * (0.4 + 0.6 * hg), '#c9962e');
      ctx.save(); ctx.translate(x, y); ctx.scale(nab, nab); ctx.translate(-x, -y);
      atolyeDugme(ctx, x, y, r, 'yesil', basmaP('calistir', z), gUcgen, -z * 0.8 * 10 / 18);
      ctx.restore();
      hedefEkle('calistir', x, y, r * 1.12, function () { ses('calistir'); komut('calistir'); });
    } else {
      disli(ctx, x - r * 0.8, y - r * 0.66, r * 0.4, 10, z * 3, '#c9962e');
      // Çalıştır'a iki kez basan parmak makineyi hemen durdurmasın: durdur düğmesi 1.2 sn sonra yavaşça belirir
      var ct = z - (ic.calisT || 0), gor = ease((ct - 0.5) / 0.7);
      ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * gor;
      atolyeDugme(ctx, x, y, r * 0.92, 'bakir', basmaP('sifirla', z), gDondur, -z * 3 * 10 / 18);
      ctx.restore();
      if (ct > 1.2) hedefEkle('sifirla', x, y, r * 1.1, function () { ses('tik'); komut('sifirla'); });
    }
  }

  // Hoppala: zıplayan yay + dönen küçük yıldızlar (komik, ceza yok)
  function hoppalaCiz(ctx, ew, eh, L, z, o) {
    var t = z - ic.hopT; if (t < 0 || t > 1.9) return;
    var a = t < 0.2 ? t / 0.2 : t > 1.5 ? 1 - (t - 1.5) / 0.4 : 1;
    var Y = odulYeri(ew, eh, L, o || {}), r = Y.r * 0.95;
    var x = Y.x, y0 = Y.y + r * 0.6; // sahnenin dışında (sağ şerit / üst bant)
    var zip = Math.abs(Math.sin(t * 7)) * Math.exp(-t * 1.6) * r * 1.2;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
    // yay
    var yy = y0 - zip, ezil = 1 + Math.cos(t * 14) * 0.18 * Math.exp(-t * 2);
    ctx.save(); ctx.translate(x, y0 + r * 1.1);
    ctx.strokeStyle = '#7d8696'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; ctx.beginPath();
    var yuk = (r * 1.1 + zip) * ezil * 0.9;
    for (var i = 0; i <= 8; i++) ctx.lineTo((i % 2 ? 1 : -1) * r * 0.42, -i * yuk / 8);
    ctx.stroke();
    ctx.strokeStyle = '#c7cdd8'; ctx.lineWidth = r * 0.06; ctx.stroke();
    ctx.restore();
    // gülen top yüz
    var g = ctx.createRadialGradient(x - r * 0.3, yy - r * 0.35, r * 0.1, x, yy, r);
    g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#f0a81c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yy, r * 0.8, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#7a4206'; ctx.lineWidth = r * 0.08; ctx.stroke();
    // gözler (sarmal = başı dönmüş)
    ctx.lineWidth = r * 0.06; ctx.lineCap = 'round';
    [-1, 1].forEach(function (k) {
      ctx.beginPath();
      for (var j = 0; j < 22; j++) { var aa = j * 0.55 + t * 6 * k, rr = j / 22 * r * 0.16; ctx.lineTo(x + k * r * 0.28 + Math.cos(aa) * rr, yy - r * 0.12 + Math.sin(aa) * rr); }
      ctx.stroke();
    });
    // gülümseme + dil
    ctx.beginPath(); ctx.arc(x, yy + r * 0.12, r * 0.3, 0.15 * PI, 0.85 * PI); ctx.stroke();
    ctx.fillStyle = '#ff7c8a'; ctx.beginPath(); ctx.ellipse(x + r * 0.08, yy + r * 0.44, r * 0.1, r * 0.08, 0.3, 0, TAU); ctx.fill();
    // dönen yıldızlar
    for (var k = 0; k < 3; k++) {
      var aa = t * 4 + k * TAU / 3;
      yildiz(ctx, x + Math.cos(aa) * r * 1.0, yy - r * 0.95 + Math.sin(aa) * r * 0.25, r * 0.2, aa);
    }
    ctx.restore();
  }

  // Kazanma: sahne ÖRTÜLMEZ. Madalya sahnenin dışında (sağ şerit / üst bant), tekrar + ileri tepsi çubuğunda (Çalıştır'ın yerinde).
  function kazanmaCiz(ctx, ew, eh, L, o, z) {
    var t = z - ic.kazT;
    var Y = odulYeri(ew, eh, L, o);
    // madalya: düşer, sallanır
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
    var nr = L.cr * 1.06, nx = L.cx, ny = L.cy;
    var tr = Math.max(37 * L.u, L.cr * 0.62), tx = nx - nr - tr - 30 * L.u, ty = ny + (nr - tr) * 0.3;
    var gorT = ease((t - 1.0) / 0.5);   // tekrar düğmesi biraz sonra, sakin gelir
    ctx.save(); ctx.globalAlpha = gor;
    // pirinç plaka (iki düğmenin oturduğu yuva)
    var px = tx - tr - 14 * L.u, pw = nx + nr + 14 * L.u - px, py = ny - nr - 6 * L.u, ph = nr * 2 + 12 * L.u;
    var plg = ctx.createLinearGradient(0, py, 0, py + ph); plg.addColorStop(0, 'rgba(60,32,12,0.55)'); plg.addColorStop(1, 'rgba(30,14,4,0.55)');
    ctx.fillStyle = plg; yd(ctx, px, py, pw, ph, ph * 0.5); ctx.fill();
    ctx.strokeStyle = 'rgba(214,170,80,0.7)'; ctx.lineWidth = 2 * L.u; ctx.stroke();
    // tekrar (bakır), ileri (yeşil, nefes alır)
    var dy = (1 - gor) * 30 * L.u;
    if (gorT > 0) {
      ctx.save(); ctx.globalAlpha = gor * gorT * 0.85;
      atolyeDugme(ctx, tx, ty + (1 - gorT) * 20 * L.u, tr, 'bakir', basmaP('tekrar', z), gDondur, 0.2);
      ctx.restore();
    }
    // ileri: büyük, yeşil, sıcak hale ile yavaşça nefes alır; ok hafifçe ileri dürter
    var nf = 0.5 - 0.5 * Math.cos(z * 2.6), nab = 1 + 0.07 * nf;
    var hr = nr * (1.55 + 0.15 * nf);
    var hl = ctx.createRadialGradient(nx, ny + dy, nr * 0.95, nx, ny + dy, hr);
    hl.addColorStop(0, 'rgba(255,234,155,' + (0.6 + 0.3 * nf) + ')'); hl.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(nx, ny + dy, hr, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(nx, ny + dy); ctx.scale(nab, nab); ctx.translate(-nx, -(ny + dy));
    var okF = sonMu ? gEv : function (c, x, y, k) { gOk(c, x + k * 0.1 * Math.max(0, Math.sin(z * 2.6 - 0.6)), y, k); };
    atolyeDugme(ctx, nx, ny + dy, nr, 'yesil', basmaP('sonraki', z), okF, z * 0.3);
    ctx.restore();
    ctx.restore();
    if (gor > 0.4 && gorT > 0.4) hedefEkle('tekrar', tx, ty, tr * 1.1, function () { ses('tik'); komut('tekrar'); });
    if (gor > 0.4) {
      hedefEkle('sonraki', nx, ny, nr * 1.12, function () { ses('tik'); if (sonMu) { ic.ekran = 'secim'; komut('ev'); } else komut('sonraki'); });
    }
  }
  // Bitti: tepsi çubuğunda kazanılan yıldızlar dizilir, sağda ev; büyük madalya sahne dışında
  function bittiCiz(ctx, ew, eh, L, o, z) {
    var t = z - ic.bitT;
    var Y = odulYeri(ew, eh, L, o);
    var s0 = geriEase(t / 0.8);
    if (s0 > 0) {
      ctx.save();
      var ig = ctx.createRadialGradient(Y.x, Y.y, Y.r * 0.4, Y.x, Y.y, Y.r * 1.6);
      ig.addColorStop(0, 'rgba(255,225,140,0.45)'); ig.addColorStop(1, 'rgba(255,215,110,0)');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(Y.x, Y.y, Y.r * 1.6, 0, TAU); ctx.fill();
      ctx.translate(Y.x, Y.y - Y.r * 1.85); ctx.rotate(Math.sin(z * 1.4) * 0.04); ctx.scale(s0 * 1.08, s0 * 1.08); ctx.translate(-Y.x, -(Y.y - Y.r * 1.85));
      madalya(ctx, Y.x, Y.y, Y.r, z, ['#3a7fc8', '#1f4f8a']);
      ctx.restore();
    }
    var B = global.BOLUMLER || [], n = B.length || 10, kaz = o.kazanilan || [];
    var x0 = L.pad + 30 * L.u, x1 = L.cx - L.cr - 40 * L.u;
    var sira = (n > 10 && (x1 - x0) / n < L.th * 0.42) ? 2 : 1, per = Math.ceil(n / sira);   // dar ekranda 20 yıldız iki sıra
    var ara = Math.min(L.th * (sira > 1 ? 0.4 : 0.62), (x1 - x0) / per);
    var sr = ara * 0.4, yy = L.ty + L.th * 0.55 - (sira - 1) * ara * 0.5, bas = x0 + ((x1 - x0) - ara * per) / 2 + ara / 2;
    // yıldız rafı: keçe yuvalarını örten koyu ahşap lata + pirinç kenar
    // raf tepsinin keçesini uçtan uca örter (kenarda yeşil şerit kalmaz); yıldızlar rafın ortasında
    var rx = L.pad, rw = Math.max((per - 1) * ara + ara * 1.5, (L.cx - L.cr - 10 * L.u) - rx), ry = yy - sr * 1.35, rh = sr * 2.7 + (sira - 1) * ara;
    bas = rx + rw / 2 - (per - 1) * ara / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10 * L.u; ctx.shadowOffsetY = 4 * L.u;
    ctx.fillStyle = '#4a2c14'; yd(ctx, rx, ry, rw, rh, rh * 0.3); ctx.fill();
    ctx.restore();
    tahta(ctx, rx, ry, rw, rh, rh * 0.3, 909, true);
    ctx.strokeStyle = '#c99a3c'; ctx.lineWidth = 3 * L.u; yd(ctx, rx, ry, rw, rh, rh * 0.3); ctx.stroke();
    vida(ctx, rx + ara * 0.2, ry + rh / 2, 5 * L.u, 0.4); vida(ctx, rx + rw - ara * 0.2, ry + rh / 2, 5 * L.u, 1.4);
    for (var i = 0; i < n; i++) {
      var no = B[i] ? B[i].no : i + 1, ss = geriEase((t - 0.3 - i * 0.12) / 0.45);
      if (ss <= 0) continue;
      var on = kaz.indexOf(no) >= 0 || !kaz.length;
      yildiz(ctx, bas + (i % per) * ara, yy + Math.floor(i / per) * ara + Math.sin(z * 2 + i) * sr * 0.06, sr * ss, Math.sin(z * 1.5 + i) * 0.08, !on);
    }
    if (t > 0.6) {
      var a = ease((t - 0.6) / 0.4), nab = 1 + 0.04 * Math.sin(z * 4.2);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(L.cx, L.cy); ctx.scale(nab, nab); ctx.translate(-L.cx, -L.cy);
      atolyeDugme(ctx, L.cx, L.cy, L.cr, 'yesil', basmaP('bittiEv', z), gEv, z * 0.3);
      ctx.restore();
      if (a > 0.4) hedefEkle('bittiEv', L.cx, L.cy, L.cr * 1.12, function () { ses('tik'); ic.ekran = 'secim'; komut('ev'); });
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

  function girisCiz(ctx, ew, eh, o, z, u, dik, m) {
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
    hedefEkle('oynat', px, py, pr * 1.15, function () {
      try { if (global.SES && SES.ac) SES.ac(); } catch (e) { }
      ses('tik'); ic.ekran = 'secim'; komut('basla');
    });
  }

  function hedefTipi(B) {
    var H = ['sepet', 'zil', 'cicek', 'yildiz_kavanoz'], T = (global.PARCA && PARCA.TIPLER) || {};
    if (B && B.sabit) for (var i = 0; i < B.sabit.length; i++) { var tp = B.sabit[i].tip; if (H.indexOf(tp) >= 0 || (T[tp] && T[tp].hedef)) return tp; }
    return 'yildiz';
  }
  function finalMi(B, no) { var n = (global.BOLUMLER && BOLUMLER.length) || 10; return no === n && n >= 6; }
  function araFinalMi(B, no) { var n = (global.BOLUMLER && BOLUMLER.length) || 10; return no === 10 && n > 10; }   // 10. bölüm: gümüş/bakır çerçeve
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
  function secimCiz(ctx, ew, eh, o, z, u, dik, m) {
    var B = global.BOLUMLER || [], n = B.length || 5;
    var kaz = o.kazanilan || [];
    var sut = n > 10 ? 5 : dik ? (n > 6 ? 4 : 3) : (n > 6 ? Math.ceil(n / 2) : n), sat = Math.ceil(n / sut);
    var pad = 24 * u, ust = (dik ? 120 : 112) * u, gap = (n > 10 ? (dik ? 18 : 14) : (dik ? 26 : 22)) * u;
    // kartlar sahnenin (panonun) içine sığsın; kenarlardaki atölye süsleri görünsün
    var AX = 0, AY = ust, AW = ew, AH = eh - ust - pad;
    try {
      var kd = global.OYUN && typeof OYUN.kamera === 'function' ? OYUN.kamera() : null;
      if (kd && kd.w > 0 && kd.h > 0 && isFinite(kd.w)) {
        var ip = 14 * u, ky = Math.max(kd.y + ip, dik ? ust : 96 * u), kb = kd.y + kd.h - ip;
        if (kb - ky > 200 * u && kd.w > 300 * u) { AX = kd.x + ip; AW = kd.w - ip * 2; AY = ky; AH = kb - ky; pad = 0; }
      }
    } catch (e) { hata('secimAlan', e); }
    var maxW = (AW - pad * 2 - gap * (sut - 1)) / sut;
    var maxH = (AH - gap * (sat - 1)) / sat;
    var cw, ch;
    if (n > 10) {   // 20 kart: kart oranı alana uyar (yatayda enine kart), dokunma alanı büyük kalır
      cw = Math.max(Math.min(maxW, 260 * u), 86 * u); ch = Math.max(Math.min(maxH * 0.96, cw * 1.3), 80 * u);
      if (ch < cw * 0.74) cw = ch / 0.74;
    } else { cw = Math.max(Math.min(maxW, maxH / 1.3, 300 * u), 86 * u); ch = cw * 1.3; }
    var topH = sat * ch + (sat - 1) * gap, y0 = AY + Math.max(0, (AH - topH) / 2);
    // sonraki oynanacak bölüm (nefes alır)
    var siradaki = 0;
    for (var q = 0; q < n; q++) { var no0 = B[q] ? B[q].no : q + 1; if (kaz.indexOf(no0) < 0) { siradaki = no0; break; } }
    // final kartı (altın) sıradaki değilse sakin durur; 19 çözülünce / sıra ona gelince parlar
    ic.finalSakin = siradaki !== n && kaz.indexOf(n - 1) < 0 && siradaki !== 0;
    var konum = [];
    for (var i0 = 0; i0 < n; i0++) {
      var r0 = Math.floor(i0 / sut), c0 = i0 % sut, sN0 = Math.min(sut, n - r0 * sut);
      konum.push({ x: AX + AW / 2 - (sN0 * cw + (sN0 - 1) * gap) / 2 + c0 * (cw + gap), y: y0 + r0 * (ch + gap) });
    }
    var sIdx = -1;
    for (var i1 = 0; i1 < n; i1++) if ((B[i1] ? B[i1].no : i1 + 1) === siradaki) sIdx = i1;
    var nefesS = 1 + 0.02 * (1 - Math.cos(z * 2.2));   // 1 → 1.04, yavaş nefes
    if (sIdx >= 0) {   // "buradan başla": kartın arkasında sıcak ışık (kartlardan önce çizilir)
      var kp = konum[sIdx], gx0 = kp.x + cw / 2, gy0 = kp.y + ch / 2, gR = Math.max(cw, ch) * 0.85;
      var ga = 0.42 + 0.12 * (1 - Math.cos(z * 2.2)) / 2;
      var sg = ctx.createRadialGradient(gx0, gy0, Math.min(cw, ch) * 0.3, gx0, gy0, gR);
      sg.addColorStop(0, 'rgba(255,214,120,' + ga.toFixed(3) + ')'); sg.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(gx0, gy0, gR, 0, TAU); ctx.fill();
    }
    for (var i = 0; i < n; i++) {
      var x0 = konum[i].x, yy = konum[i].y;
      var no = B[i] ? B[i].no : i + 1;
      var bob = no === siradaki ? nefesS : 1;
      var s = bob * basma('kart' + no, z);
      var cx = x0 + cw / 2, cy = yy + ch / 2;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(((i * 37) % 7 - 3) * (n > 10 ? 0.004 : 0.006));
      kartCiz(ctx, -cw / 2, -ch / 2, cw, ch, B[i], no, kaz.indexOf(no) >= 0, z, u, i);
      if (i === sIdx) {   // sıcak ışık kenarı (yavaş nefes, yanıp sönme yok)
        var kk = Math.min(cw, ch / 1.3), la = 0.6 + 0.25 * (1 - Math.cos(z * 2.2)) / 2;
        ctx.shadowColor = 'rgba(255,200,90,0.95)'; ctx.shadowBlur = 22 * u;
        ctx.strokeStyle = 'rgba(255,226,140,' + la.toFixed(3) + ')'; ctx.lineWidth = Math.max(4 * u, kk * 0.035);
        yd(ctx, -cw / 2 - 3 * u, -ch / 2 - 3 * u, cw + 6 * u, ch + 6 * u, kk * 0.11); ctx.stroke();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
      (function (no_, x_, y_) {
        hedefEkle('kart' + no_, 0, 0, 0, function () { ses('tik'); komut('bolumSec', { no: no_ }); }, { x: x_, y: y_, w: cw, h: ch });
      })(no, x0, yy);
    }
    if (sIdx >= 0) baslaOku(ctx, konum[sIdx].x, konum[sIdx].y, cw, ch, z, u);
    // geri (başlığa) — ev düğmesi
    var er = 44 * u, ex = 14 * u + er, ey = 14 * u + er;
    atolyeDugme(ctx, ex, ey, er, 'ahsap', basmaP('ev', z), gEv, 0.1);
    hedefEkle('ev', ex, ey, er * 1.15, function () { ses('tik'); ic.ekran = 'baslik'; });
  }
  // "buradan başla": kartın sol alt köşesinden karta doğru hafifçe dürten sıcak, yumuşak ok (yazı yok)
  function baslaOku(ctx, x, y, w, h, z, u) {
    var k = Math.min(w, h / 1.3), boy = Math.max(40 * u, k * 0.42);
    var it = Math.max(0, Math.sin(z * 2.2)) * boy * 0.18;   // yavaş dürtme
    var ax = x + k * 0.1 - it * 0.7, ay = y + h - k * 0.1 + it * 0.7;   // uç kart köşesinde
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(-PI / 4);   // sağ üste (karta) bakar
    function yol() {
      ctx.beginPath();
      ctx.moveTo(boy * 0.5, 0);
      ctx.lineTo(boy * 0.02, -boy * 0.42);
      ctx.lineTo(boy * 0.02, -boy * 0.17);
      ctx.lineTo(-boy * 0.55, -boy * 0.17);
      ctx.lineTo(-boy * 0.55, boy * 0.17);
      ctx.lineTo(boy * 0.02, boy * 0.17);
      ctx.lineTo(boy * 0.02, boy * 0.42);
      ctx.closePath();
    }
    ctx.translate(-boy * 0.5, 0);
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(255,200,90,0.85)'; ctx.shadowBlur = 14 * u;
    yol(); ctx.strokeStyle = '#6a3a10'; ctx.lineWidth = Math.max(5 * u, boy * 0.16); ctx.stroke();
    ctx.shadowBlur = 0;
    var og = ctx.createLinearGradient(0, -boy * 0.42, 0, boy * 0.42);
    og.addColorStop(0, '#fff6cc'); og.addColorStop(0.55, '#ffd463'); og.addColorStop(1, '#eea232');
    yol(); ctx.fillStyle = og; ctx.fill();
    ctx.restore();
  }
  var kartOnb = {};
  function kartCiz(ctx, x, y, w, h, B, no, kazandi, z, u, i) {
    var k = Math.min(w, h / 1.3);   // süs ölçüsü (enine kartta da orantılı)
    // kart gövdesi önbellekte (ikon PARCA'dan gelirse animasyonsuz kabul)
    var key = no + ':' + Math.round(w) + 'x' + Math.round(h) + ':' + (global.PARCA && PARCA.TIPLER ? 1 : 0);
    var c = kartOnb[key];
    if (!c) {
      var pad = 24 * u;
      c = document.createElement('canvas'); c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(h + pad * 2); c.pad = pad;
      var g = c.getContext('2d');
      g.save(); g.shadowColor = 'rgba(20,8,0,0.55)'; g.shadowBlur = 18 * u; g.shadowOffsetY = 9 * u;
      g.fillStyle = '#6a4020'; yd(g, pad, pad, w, h, k * 0.1); g.fill(); g.restore();
      tahta(g, pad, pad, w, h, k * 0.1, 300 + no * 17, false);
      g.strokeStyle = 'rgba(50,25,5,0.8)'; g.lineWidth = 2.5 * u; yd(g, pad, pad, w, h, k * 0.1); g.stroke();
      if (finalMi(B, no)) {   // final: pirinç/altın çerçeve + köşe vidaları
        var fg = g.createLinearGradient(pad, pad, pad + w, pad + h);
        fg.addColorStop(0, '#fff0a8'); fg.addColorStop(0.3, '#e0aa36'); fg.addColorStop(0.55, '#fbe08a'); fg.addColorStop(0.8, '#b97a16'); fg.addColorStop(1, '#f2cd60');
        g.strokeStyle = fg; g.lineWidth = k * 0.055; yd(g, pad + k * 0.03, pad + k * 0.03, w - k * 0.06, h - k * 0.06, k * 0.08); g.stroke();
        g.strokeStyle = 'rgba(90,50,5,0.7)'; g.lineWidth = 1.5 * u; yd(g, pad + k * 0.06, pad + k * 0.06, w - k * 0.12, h - k * 0.12, k * 0.06); g.stroke();
        var vk = [[0.07, 0.07], [0.93, 0.07], [0.07, 0.93], [0.93, 0.93]];
        for (var vi = 0; vi < 4; vi++) {
          var vx = pad + (vk[vi][0] < 0.5 ? k * 0.07 : w - k * 0.07), vy = pad + (vk[vi][1] < 0.5 ? k * 0.07 : h - k * 0.07), vr = k * 0.03;
          var vg2 = g.createRadialGradient(vx - vr * 0.3, vy - vr * 0.3, vr * 0.1, vx, vy, vr);
          vg2.addColorStop(0, '#fff6c8'); vg2.addColorStop(1, '#9a6210'); g.fillStyle = vg2;
          g.beginPath(); g.arc(vx, vy, vr, 0, 7); g.fill();
          g.strokeStyle = 'rgba(70,35,0,0.8)'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(vx - vr * 0.6, vy); g.lineTo(vx + vr * 0.6, vy); g.stroke();
        }
      }
      else if (araFinalMi(B, no)) {   // ara final (10): bakır çerçeve, sade
        var bg = g.createLinearGradient(pad, pad, pad + w, pad + h);
        bg.addColorStop(0, '#f6c9a0'); bg.addColorStop(0.35, '#b8683a'); bg.addColorStop(0.6, '#eab48a'); bg.addColorStop(1, '#8e4a24');
        g.strokeStyle = bg; g.lineWidth = k * 0.045; yd(g, pad + k * 0.03, pad + k * 0.03, w - k * 0.06, h - k * 0.06, k * 0.08); g.stroke();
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
      rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(1, 'rgba(150,100,40,0.18)'); g.fillStyle = rg; g.fillRect(px, py, pw, ph);
      g.restore();
      // bant parçaları
      g.fillStyle = 'rgba(240,220,150,0.75)';
      g.save(); g.translate(px + 6 * u, py + 4 * u); g.rotate(-0.6); g.fillRect(-k * 0.09, -k * 0.035, k * 0.18, k * 0.07); g.restore();
      g.save(); g.translate(px + pw - 6 * u, py + 4 * u); g.rotate(0.6); g.fillRect(-k * 0.09, -k * 0.035, k * 0.18, k * 0.07); g.restore();
      // hedef simgesi (+ bölümün imza parçası küçük rozet)
      if (finalMi(B, no) || (araFinalMi(B, no) && hedefTipleri(B).length >= 2)) finalSimge(g, px, py, pw, ph, u, B);
      else {
        var imzalar = imzaParca(B), imza = imzalar[0], iki = imzalar.length > 1;
        var ib = Math.min(pw, ph) * (pw > ph * 1.6 ? 1.3 : 1);   // enine kâğıtta simgeler biraz büyük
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
    }
    if (finalMi(B, no)) {   // yumuşak, yavaş parıltı (yanıp sönme yok)
      var pa = ic.finalSakin ? 0.12 + Math.sin(z * 1.2) * 0.03 : 0.32 + Math.sin(z * 1.6) * 0.1, cxg = x + w / 2, cyg = y + h / 2;
      var gl = ctx.createRadialGradient(cxg, cyg, Math.max(w, h) * 0.3, cxg, cyg, Math.max(w, h) * 0.8);
      gl.addColorStop(0, 'rgba(255,215,110,' + pa.toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,200,80,0)');
      ctx.fillStyle = gl; ctx.fillRect(x - k * 0.5, y - k * 0.5, w + k, h + k);
    }
    ctx.drawImage(c, x - c.pad, y - c.pad);
    if (finalMi(B, no)) {   // köşede yavaş dönen küçük ışıltı
      var sp = ic.finalSakin ? 0.25 + Math.sin(z * 1.2) * 0.1 : 0.5 + Math.sin(z * 1.2) * 0.25;
      ctx.save(); ctx.globalAlpha = sp; ctx.translate(x + w - k * 0.12, y + k * 0.1); ctx.rotate(z * 0.5);
      ctx.fillStyle = '#fff6c0'; ctx.beginPath();
      for (var j = 0; j < 8; j++) { var rr2 = j % 2 ? k * 0.025 : k * 0.08, aa = j * Math.PI / 4; ctx.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // yıldız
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
  A.dokun = function (tur, x, y, id) {
    try {
      var z = simdi();
      if (tur === 'bas') {
        if (z - hedefZaman > 0.5) return false;
        for (var i = hedefler.length - 1; i >= 0; i--) {
          var h = hedefler[i];
          if (icinde(h, x, y)) {
            basili.ad = h.ad; basili.t = z;
            var r = h.f(x, y, id);
            if (r !== 'birak') yutulan[id] = true;
            return true;
          }
        }
        // tepsinin boş yerine/baslık ekranına basış: yut
        var bi = null; try { bi = global.OYUN && OYUN.bilgi ? OYUN.bilgi() : null; } catch (e) { }
        if (bi && bi.durum === 'baslik') { yutulan[id] = true; return true; }
        if (ic.tepsiAlan && y >= ic.tepsiAlan.y) {
          if (bi && bi.durum === 'kur' && (ic.tepsiZip == null || z - ic.tepsiZip > 0.9)) ic.tepsiZip = z;
          yutulan[id] = true; return true;
        }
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
      var c = global.document && document.getElementById('tuval'); if (!c) return null;
      var o = oku(null), L = duzen(c.width, c.height, o.tepsi.length);
      for (var i = 0; i < o.tepsi.length; i++) if (o.tepsi[i].tip === tip && L.yuvalar[i]) return { x: L.yuvalar[i].x, y: L.yuvalar[i].y };
      return { x: L.yuvalar[0] ? L.yuvalar[0].x : c.width / 2, y: L.ty + L.th / 2 };
    } catch (e) { hata('tepsiNoktasi', e); return null; }
  };
  A.tepsideMi = function (x, y) { return !!(ic.tepsiAlan && y >= ic.tepsiAlan.y); };
  A.ekran = function (e) { if (e) ic.ekran = e; return ic.ekran; };
})(window);
