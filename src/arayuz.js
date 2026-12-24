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
  // ---------- ortak boyalı takım (resim/b): resim gelene dek eski çizim durur ----------
  var BT = global.BT = (function () {
    var R = {}, o = { surum: 0 };
    o.al = function (ad) {
      var i = R[ad];
      if (!i) { i = R[ad] = new Image(); i.onload = function () { i.ok = true; o.surum++; }; i.src = 'resim/b/' + ad + '.webp'; }
      return i.ok ? i : null;
    };
    o.koy = function (c, ad, x, y, w, h, a) {   // ortası (x,y); h verilmezse resmin oranı
      var i = o.al(ad); if (!i) return false; if (!h) h = w * i.naturalHeight / i.naturalWidth;
      if (a) { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(i, -w / 2, -h / 2, w, h); c.restore(); } else c.drawImage(i, x - w / 2, y - h / 2, w, h);
      return true;
    };
    o.dokuz = function (c, ad, x, y, w, h, k, d) {   // dokuz parça: köşeler bozulmaz (k: resimdeki köşe, d: ekrandaki köşe)
      var i = o.al(ad); if (!i) return false; var W = i.naturalWidth, H = i.naturalHeight, a = [0, k, W - k, W], b = [0, k, H - k, H]; d = Math.min(d, w / 2, h / 2);
      var u = [x, x + d, x + w - d, x + w], v = [y, y + d, y + h - d, y + h];
      for (var m = 0; m < 3; m++) for (var n = 0; n < 3; n++) if ((m !== 1 || n !== 1) && u[m + 1] - u[m] > 0.2 && v[n + 1] - v[n] > 0.2) c.drawImage(i, a[m], b[n], a[m + 1] - a[m], b[n + 1] - b[n], u[m] - (m ? 0.3 : 0), v[n] - (n ? 0.3 : 0), u[m + 1] - u[m] + (m ? 0.3 : 0), v[n + 1] - v[n] + (n ? 0.3 : 0));
      return true;
    };
    o.uc = function (c, ad, x, y, w, h, k) {   // üç parça: uçlar bozulmaz, orta uzar (k: resimdeki uç genişliği)
      var i = o.al(ad); if (!i) return false; var W = i.naturalWidth, H = i.naturalHeight, d = Math.min(k * h / H, w / 2);
      c.drawImage(i, 0, 0, k, H, x, y, d, h); c.drawImage(i, k, 0, W - 2 * k, H, x + d - 0.3, y, w - 2 * d + 0.6, h); c.drawImage(i, W - k, 0, k, H, x + w - d, y, d, h); return true;
    };
    o.doku = function (c, ad, x, y, w, h, ol, renk, koyu) {   // döşenen doku; renk verilirse o renge boyanır
      var i = o.al(ad); if (!i) return false; var b = i.naturalWidth * ol, m = i.naturalHeight * ol, yy, xx, s = 0;
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      for (yy = y; yy < y + h; yy += m) { for (xx = x - (s % 2) * b * 0.37; xx < x + w; xx += b) c.drawImage(i, xx, yy, b + 0.6, m + 0.6); s++; }
      if (renk) { c.globalCompositeOperation = 'color'; c.globalAlpha = 0.86; c.fillStyle = renk; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
      if (koyu) { c.globalCompositeOperation = 'multiply'; c.fillStyle = koyu; c.fillRect(x, y, w, h); }
      c.restore(); return true;
    };
    ['kp_halka', 'kp_kap_yesil', 'kp_kap_kirmizi', 'kp_kap_bal', 'kp_kap_bakir', 'kp_s_basla', 'kp_s_dur', 'kp_s_ev', 'kp_s_ileri', 'kp_s_tekrar', 'kp_s_kap', 'kp_s_tav', 'kp_cark', 'kp_yildiz', 'kp_yildiz_bos', 'kp_kilit', 'kp_yuva', 'kp_pul', 'kp_plaka', 'kp_raf', 'kp_ahsap', 'kp_kece', 'kp_vida', 'kp_hoppa', 'kp_yay',
      'km_bal', 'km_sera', 'km_deniz', 'km_kis', 'km_gece', 'km_orman', 'km_cati', 'km_gar', 'km_gokyuzu', 'km_altin'].forEach(o.al);
    return o;
  })();
  function yd(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  // bal rengi ahşap (tohumlu damar)
  function tahta(ctx, x, y, w, h, r, tohum, koyu) {
    ctx.save();
    yd(ctx, x, y, w, h, r); ctx.clip();
    if (BT.doku(ctx, 'kp_ahsap', x, y, w, h, Math.max(0.35, Math.min(1, Math.max(w, h) / 900)), null, koyu ? '#a8826a' : null)) {
      if (!koyu) { ctx.fillStyle = 'rgba(255,196,110,0.30)'; ctx.fillRect(x, y, w, h); }
      var bp = ctx.createLinearGradient(x, y, x, y + h); bp.addColorStop(0, 'rgba(255,232,180,0.28)'); bp.addColorStop(0.35, 'rgba(255,232,180,0)'); bp.addColorStop(1, 'rgba(30,10,0,0.22)');
      ctx.fillStyle = bp; ctx.fillRect(x, y, w, h); ctx.restore(); return;
    }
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
    if (BT.koy(ctx, 'kp_vida', x, y, r * 2.2)) return;
    ctx.save();
    var g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#fff2c0'); g.addColorStop(0.45, '#d6a843'); g.addColorStop(1, '#7a5413');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,5,0.8)'; ctx.lineWidth = Math.max(1, r * 0.22);
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); ctx.lineTo(x - Math.cos(a) * r * 0.7, y - Math.sin(a) * r * 0.7); ctx.stroke();
    ctx.restore();
  }
  function disli(ctx, x, y, r, n, a, renk, kontur) {
    if (BT.koy(ctx, 'kp_cark', x, y, r * 2.06, 0, a)) return;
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
    if (BT.koy(ctx, bos ? 'kp_yildiz_bos' : 'kp_yildiz', x, y, r * 2.12, 0, a)) return;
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
    kirmizi: ['#ff9a86', '#d8392c', '#97201a', '#5e0f0c'],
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
  // boyalı düğme: pirinç dişli halka sabit, kapak basınca içeri çöker. Simge, ikonF.s adından gelir.
  var KAPAK = { yesil: 'kp_kap_yesil', kirmizi: 'kp_kap_kirmizi', ahsap: 'kp_kap_bal', bakir: 'kp_kap_bakir' }, kapOnb = {};
  function boyaliDugme(ctx, x, y, r, tur, p, s) {
    var h = BT.al('kp_halka'), k = BT.al(KAPAK[tur] || KAPAK.ahsap), g = BT.al('kp_s_' + (s === 'geri' ? 'ileri' : s)); if (!h || !k || !g) return false;
    var ad = tur + s, t = kapOnb[ad];
    if (!t) { t = kapOnb[ad] = document.createElement('canvas'); t.width = t.height = 200; var q = t.getContext('2d'); q.drawImage(k, 0, 0, 200, 200); q.translate(100, 100); if (s === 'geri') q.scale(-1, 1); q.drawImage(g, -74, -74, 148, 148); }
    p = clamp(p || 0, 0, 1);
    ctx.fillStyle = 'rgba(25,10,0,0.34)'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.11, r * 1.01, r * 0.98, 0, 0, TAU); ctx.fill();
    ctx.drawImage(h, x - r * 1.03, y - r * 1.03, r * 2.06, r * 2.06);
    var kr = r * KAP_R * (1 - 0.05 * p); ctx.drawImage(t, x - kr, y - kr + r * 0.03 * p, kr * 2, kr * 2);
    if (p > 0.01) { ctx.fillStyle = 'rgba(30,8,0,' + (0.22 * p).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(x, y + r * 0.03 * p, kr, 0, TAU); ctx.fill(); }
    return true;
  }
  BT.dugme = boyaliDugme;   // (ctx, x, y, r, 'yesil'|'kirmizi'|'ahsap'|'bakir', basma 0..1, simge) → çizildiyse true
  var KAP_R = 0.79;   // kapağın yarıçapı / düğmenin yarıçapı (../boya/b_kapi_hazirla.py ile aynı)
  function atolyeDugme(ctx, x, y, r, tur, p, ikonF, aci) {
    if (ikonF && ikonF.s && boyaliDugme(ctx, x, y, r, tur, p, ikonF.s)) return;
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
  function gKare(ctx, x, y, kr) {
    gravur(ctx, kr, function () { yd(ctx, x - kr * 0.4, y - kr * 0.4, kr * 0.8, kr * 0.8, kr * 0.1); });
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
  function gKap() {} function gTav() {}
  gKap.s = 'kap'; gTav.s = 'tav'; gUcgen.s = 'basla'; gKare.s = 'dur'; gOk.s = 'ileri'; gEv.s = 'ev'; gDondur.s = 'tekrar';
  // pirinç madalya (kurdele + dişli kenarlı disk + kabartma yıldız)
  var MAD = [0.49, 0.671, 0.485];   // boyalı madalyada diskin ortası ve yarıçapı (resme göre)
  function madalya(ctx, x, y, r, z, renk) {
    if (BT.al('k_madalya')) {   // boyalı kurdeleli madalya; diskin ortası (x,y), yarıçapı r
      var mi = BT.al('k_madalya'), mk = r / (mi.naturalWidth * MAD[2]), mw = mi.naturalWidth * mk, mh = mi.naturalHeight * mk, sv = ((z * 0.45) % 1.6) - 0.3;
      ctx.drawImage(mi, x - mw * MAD[0], y - mh * MAD[1], mw, mh);
      if (sv > 0 && sv < 1) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, TAU); ctx.clip(); ctx.translate(x - r + sv * r * 2, y); ctx.rotate(0.5); var sg = ctx.createLinearGradient(-r * 0.2, 0, r * 0.2, 0); sg.addColorStop(0, 'rgba(255,255,235,0)'); sg.addColorStop(0.5, 'rgba(255,255,235,0.6)'); sg.addColorStop(1, 'rgba(255,255,235,0)'); ctx.fillStyle = sg; ctx.fillRect(-r * 0.2, -r * 1.2, r * 0.4, r * 2.4); ctx.restore(); }
      return;
    }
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
      var sw = clamp(ew * 0.15, 150 * u, 205 * u), tx = ew - sw, cxs = tx + sw / 2 + 5 * u;
      var er = 38 * u, cr = clamp(sw * 0.345, 50 * u, 66 * u);
      L.panel = { x: tx, y: 0, w: sw, h: eh };
      L.ev = { x: 14 * u + er, y: 30 * u + er, r: er };                       // ev: sol üst
      L.cal = { x: cxs, y: eh - alt - 12 * u - cr * 1.17, r: cr };            // Başlat: sağ alt köşe, tepsinin altı
      L.felt = { x: tx + 21 * u, y: 26 * u, w: sw - 30 * u, h: Math.max(60 * u, L.cal.y - cr * 1.17 - 40 * u) };
      var pad = 8 * u, avail = L.felt.h - 2 * pad;
      var sr = clamp(sw * 0.28, 40 * u, 54 * u), ara = sr * 2.3;
      if (n * ara > avail) { ara = avail / Math.max(1, n); if (ara < sr * 2.1) sr = Math.max(34 * u, ara / 2.1); }
      if (n <= 5) for (i = 0; i < n; i++) L.yuvalar.push({ x: cxs, y: L.felt.y + pad + ara / 2 + i * ara, r: sr });
      else {   // 6+ çeşit: iki sütun (yuvalar küçülmeden, alt kenar kuralı korunur)
        var rows = Math.ceil(n / 2), ara2 = Math.min(sr * 2.3, avail / rows), sr3 = Math.min(sr, Math.max(30 * u, ara2 / 2.05, 0), (L.felt.w - 2 * pad) / 4.3);
        for (i = 0; i < n; i++) L.yuvalar.push({ x: cxs + (i % 2 ? 1 : -1) * L.felt.w * 0.24, y: L.felt.y + pad + ara2 / 2 + Math.floor(i / 2) * ara2, r: sr3 });
      }
      L.tek = { x: cxs, y: L.felt.y + L.felt.h * 0.8, r: clamp(sw * 0.24, 38 * u, 52 * u) };
      L.odul = { x: cxs, y: L.felt.y + L.felt.h * 0.38, r: Math.min(sw * 0.3, L.felt.h * 0.17) };
      // sahne: ev düğmesinin altına ya da (geniş ekranda) sağına; hangisi daha büyük sığarsa
      var ust = L.ev.y + er + 8 * u, yan = L.ev.x + er + 14 * u;
      var s1 = { x: 10 * u, y: ust, w: tx - 20 * u, h: eh - alt - ust }, s2 = { x: yan, y: 26 * u, w: tx - yan - 12 * u, h: eh - alt - 26 * u };
      L.sahne = Math.min(s1.w / 1.6, s1.h) >= Math.min(s2.w / 1.6, s2.h) ? s1 : s2;
      L.hop = L.sahne === s1 ? { x: L.ev.x + er * 3, y: L.ev.y + 8 * u, r: 25 * u } : { x: L.ev.x, y: L.ev.y + er * 3.4, r: 25 * u };
      L.th = alt;
    } else {
      var th = clamp(eh * 0.125, 124 * u, 190 * u), bb = eh - alt, bt = bb - th, pd = 14 * u;
      L.panel = { x: 0, y: bt, w: ew, h: eh - bt };
      var cr2 = th * 0.38;
      L.cal = { x: ew - pd - cr2 - 20 * u, y: bt + th * 0.5, r: cr2 };
      var er2 = 40 * u;
      L.ev = { x: 14 * u + er2, y: 30 * u + er2, r: er2 };
      L.felt = { x: pd, y: bt + 24 * u, w: Math.max(80 * u, L.cal.x - cr2 - 20 * u - pd), h: th - 34 * u };
      var pd2 = 10 * u, aw = L.felt.w - 2 * pd2, sr2 = clamp(th * 0.33, 37 * u, 56 * u), ara2 = sr2 * 2.6;
      if (n > 1 && (aw - 2 * sr2) / (n - 1) < ara2) { ara2 = (aw - 2 * sr2) / (n - 1); if (ara2 < sr2 * 2.1) sr2 = Math.max(34 * u, ara2 / 2.1); }
      for (i = 0; i < n; i++) L.yuvalar.push({ x: L.felt.x + pd2 + sr2 + i * ara2, y: L.felt.y + L.felt.h / 2, r: sr2 });
      var trr = Math.max(37 * u, cr2 * 0.62);
      L.tek = { x: L.cal.x - cr2 - trr - 40 * u, y: L.cal.y, r: trr };
      var ytop = 30 * u + 2 * er2 + 10 * u;
      L.hop = { x: L.ev.x + er2 * 3, y: L.ev.y + 8 * u, r: 27 * u };
      var ybot = bt - 14 * u;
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
    var pi = BT.al('kp_plaka');
    if (pi) {   // boyalı çerçevenin düz kenarı uzatılır
      g.save(); g.shadowColor = 'rgba(15,5,0,0.6)'; g.shadowBlur = 8 * u; g.shadowOffsetX = dikey ? -2 * u : 0; g.shadowOffsetY = dikey ? 0 : 3 * u;
      if (dikey) g.drawImage(pi, 0, 112, 34, pi.naturalHeight - 224, x, y, w, h); else g.drawImage(pi, 112, 0, pi.naturalWidth - 224, 34, x, y, w, h); g.restore();
      var ln = dikey ? h : w, sn = Math.max(1, Math.floor(ln / (120 * u)));
      for (var si = 0; si < sn; si++) { var sp = (si + 0.5) * ln / sn; vida(g, dikey ? x + w / 2 : x + sp, dikey ? y + sp : y + h / 2, Math.min(w, h) * 0.3, 0); }
      return;
    }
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
    g.fillStyle = fg; g.fillRect(ix, iy, iw, ih); BT.doku(g, 'kp_kece', ix, iy, iw, ih, 0.8 * u);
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
    if (BT.al('kp_yuva')) { golge(g, x, y + r * 0.1, r * 1.25, r * 1.25, 0.6); BT.koy(g, 'kp_yuva', x, y, r * 2.12); return; }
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
    var key = ew + 'x' + eh + ':' + L.yuvalar.length + ':' + Math.round(L.alt) + ':' + BT.surum, bi = bos ? 1 : 0;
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
      // Başlat oturağı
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
    if (BT.al('kp_yuva')) { golge(g, x, y + r * 0.12, r * 1.3, r * 1.3, 0.5); BT.koy(g, 'kp_yuva', x, y, r * 2.16); return; }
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
      OLAY.on('kazandi', function (v) { ic.kazT = simdi(); odulBasla(v && v.no || 1); });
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
      if (o.durum === 'kazandi' || o.durum === 'bitti') odulCiz(ctx, o.K, z);
      tepsiCiz(ctx, ew, eh, L, o, z);
      calistirCiz(ctx, L, o, z);
      evCiz(ctx, L.ev, o, z);
      hoppalaCiz(ctx, L, z, o);
      if (o.durum === 'kazandi') kazanmaCiz(ctx, ew, eh, L, o, z);
      if (o.durum === 'bitti') bittiCiz(ctx, ew, eh, L, o, z);
      gecisCiz(ctx, ew, eh, z);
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
    var olmadi = o.durum === 'calis' && o.hoppala && z - ic.hopT > 0.5;   // olmayan denemeden hemen sonra tepsiden parça alınabilir
    var calis = (o.durum === 'calis' && !olmadi) || o.durum === 'kazandi' || o.durum === 'bitti';
    if (o.durum === 'bitti' || o.durum === 'kazandi') return;   // kazanınca yuvalar boşalır; madalya + düğmeler gelir
    o.tepsi.forEach(function (t, i) {
      var y = L.yuvalar[i]; if (!y) return;
      var var_ = t.kalan > 0;
      ctx.save();
      if (!var_ || calis) ctx.globalAlpha = calis && var_ ? 0.45 : 0.35;
      // pirinç halka
      var byv = BT.al('kp_yuva');
      if (!byv) { ctx.strokeStyle = 'rgba(214,170,80,0.9)'; ctx.lineWidth = Math.max(3, y.r * 0.07); ctx.beginPath(); ctx.arc(y.x, y.y, y.r, 0, TAU); ctx.stroke(); }
      if (var_) golge(ctx, y.x, y.y + y.r * 0.55, y.r * 0.7, y.r * 0.18, 0.45);
      ikon(ctx, t.tip, y.x, y.y - y.r * 0.04, y.r * (byv ? 0.86 : 0.95), z);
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
        if (olmadi) komut('sifirla');
        ses('al'); komut('tepsidenAl', { tip: t.tip, x: x, y: yy, id: id, sira: i });
        return 'birak'; // sürükleme motora
      });
    });
  }
  function vidaRozet(ctx, x, y, r) {
    if (BT.al('kp_pul')) { golge(ctx, x, y + r * 0.18, r * 1.25, r * 1.2, 0.5); BT.koy(ctx, 'kp_pul', x, y, r * 2.12); return; }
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
      atolyeDugme(ctx, x, y, r, 'kirmizi', basmaP('sifirla', z), gKare, -z * 3 * 10 / 18);
      // kaplumbağa: yavaş izle; yavaşken tavşan görünür, dokununca normal hıza döner
      var yr = clamp(r * 0.72, 40 * L.u, 48 * L.u), yx = L.dik ? L.tek.x : x, yy = L.dik ? y : L.felt.y + L.felt.h - yr - 8 * L.u, yv = !!(global.OYUN && OYUN.yavasMi && OYUN.yavasMi());
      atolyeDugme(ctx, yx, yy, yr, 'ahsap', basmaP('yavas', z), yv ? gTav : gKap, 0);
      ctx.restore();
      if (ct > 0.3) hedefEkle('yavas', yx, yy, yr * 1.15, function () { ses('tik'); komut('yavas'); });
      if (ct > 0.3) hedefEkle('sifirla', x, y, r * 1.1, function () { ses('tik'); komut('sifirla'); });   // çift dokunuşla yanlışlıkla durmasın (0.3 sn)
    }
  }

  // Ödül yeri (hoppala / madalya): yatayda şeridin keçe bölgesi, dikeyde sahnenin üstündeki boşluk
  function odulYeri(L) { return L.odul; }

  // Hoppala: zıplayan yay + dönen küçük yıldızlar (komik, ceza yok)
  function hoppalaCiz(ctx, L, z, o) {
    var t = z - ic.hopT; if (t < 0 || t > 2.6 || o.durum === 'kazandi') return;
    var a = t < 0.2 ? t / 0.2 : t > 2.2 ? 1 - (t - 2.2) / 0.4 : 1;
    var Y = L.hop, r = Y.r;
    var x = Y.x, y0 = Y.y + r * 0.6;
    var zip = Math.abs(Math.sin(t * 7)) * Math.exp(-t * 1.6) * r * 1.2;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
    var yy = y0 - zip, ezil = 1 + Math.cos(t * 14) * 0.18 * Math.exp(-t * 2);
    if (BT.al('kp_hoppa') && BT.al('kp_yay')) {   // boyalı yay + sersemlemiş top yüz
      var yb = y0 + r * 1.25, yu = Math.max(r * 0.5, yb - yy - r * 0.55) ;
      ctx.drawImage(BT.al('kp_yay'), x - r * 0.62, yb - yu, r * 1.24, yu);
      ctx.save(); ctx.translate(x, yy); ctx.rotate(Math.sin(t * 9) * 0.16 * Math.exp(-t)); ctx.scale(2 - ezil, ezil); BT.koy(ctx, 'kp_hoppa', 0, 0, r * 1.9); ctx.restore();
      for (var yk = 0; yk < 3; yk++) { var ya = t * 4 + yk * TAU / 3; yildiz(ctx, x + Math.cos(ya) * r * 1.05, yy - r * 1.0 + Math.sin(ya) * r * 0.25, r * 0.24, ya); }
      ctx.restore(); return;
    }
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
      if (odaSonuMu(o.bolum)) odaRozet(ctx, odaAd(o.bolum), Y.x, Y.y, Y.r * 1.12, z * 0.2); else madalya(ctx, Y.x, Y.y, Y.r, z);
      ctx.restore();
    }
    var gor = ease((t - 0.35) / 0.4);
    if (gor <= 0) return;
    var B = global.BOLUMLER, sonMu = !(B && o.bolum < B.length);
    var nr = L.cal.r * 1.06, nx = L.cal.x, ny = L.cal.y;
    var tr = L.tek.r, tx = L.tek.x, ty = L.tek.y;
    var gorT = ease((t - 1.0) / 0.5);
    ctx.save(); ctx.globalAlpha = gor;
    if (L.dik && gorT > 0) {   // pirinç plaka (iki düğmenin oturduğu yuva); tekrar düğmesiyle birlikte belirir
      ctx.globalAlpha = gor * gorT;
      var px = tx - tr - 14 * L.u, pw = nx + nr + 14 * L.u - px, py = ny - nr - 6 * L.u, ph = nr * 2 + 12 * L.u;
      var plg = ctx.createLinearGradient(0, py, 0, py + ph); plg.addColorStop(0, 'rgba(60,32,12,0.55)'); plg.addColorStop(1, 'rgba(30,14,4,0.55)');
      ctx.fillStyle = plg; yd(ctx, px, py, pw, ph, ph * 0.5); ctx.fill();
      ctx.strokeStyle = 'rgba(214,170,80,0.7)'; ctx.lineWidth = 2 * L.u; ctx.stroke(); ctx.globalAlpha = gor;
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
    if (!sonMu) okF.s = 'ileri';
    atolyeDugme(ctx, nx, ny + dy, nr, 'yesil', basmaP('sonraki', z), okF, z * 0.3);
    ctx.restore();
    ctx.restore();
    if (gor > 0.4 && gorT > 0.4) hedefEkle('tekrar', tx, ty, tr * 1.1, function () { ses('tik'); komut('tekrar'); });
    if (gor > 0.4) {
      hedefEkle('sonraki', nx, ny, nr * 1.12, function () { ses('tik'); if (sonMu) { ic.ekran = 'secim'; komut('ev'); } else gecisle(o.bolum + 1, function () { komut('sonraki'); }); });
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
      if (ic.ekran === 'raf' && !rafVar()) ic.ekran = 'baslik';
      if (ic.ekran === 'raf') RAF.ciz(ctx, ew, eh, z);
      else if (ic.ekran === 'secim') secimCiz(ctx, ew, eh, o, z, u, dik, m);
      else girisCiz(ctx, ew, eh, o, z, u, dik, m);
      gecisCiz(ctx, ew, eh, z);
      ctx.restore();
    } catch (e) { hata('baslik', e); try { ctx.restore(); } catch (x) { } }
  };

  function oynat() {
    try { if (global.SES && SES.ac) SES.ac(); } catch (e) { }
    ses('tik'); ic.ekran = 'secim'; komut('basla');
  }
  // İki kapılı açılış (window.KAPILAR, src/kapilar.js): 'bir' → bu oyunun menüsü, 'iki' → kendisi iki/index.html'e gider, 'raf' → ödül rafı (window.RAF)
  function kapilarVar() { var Kp = global.KAPILAR; return !!(Kp && typeof Kp.ciz === 'function' && typeof Kp.dokun === 'function'); }
  function kapilarCiz(ctx, ew, eh, z) {
    if (!kapilarVar()) return false;
    KAPILAR.ciz(ctx, ew, eh, z); return true;
  }
  function rafVar() { return !!(global.RAF && typeof RAF.ciz === 'function' && typeof RAF.dokun === 'function'); }
  function rafDokun(tur, x, y, id) {
    if (tur === 'bas') { if (ic.kapiId != null) return true; ic.kapiId = id; } else if (ic.kapiId !== id) return true;
    var r = RAF.dokun(tur, x, y); if (tur === 'birak') ic.kapiId = null;
    if (r === 'kapat') ic.ekran = 'baslik';
    return true;
  }
  function kapilarDokun(tur, x, y, id) {   // açılışta bütün dokunuşlar kapılara gider
    if (tur === 'bas') { if (ic.kapiId != null) return true; ic.kapiId = id; } else if (ic.kapiId !== id) return true;
    var r = KAPILAR.dokun(tur, x, y); if (tur === 'birak') ic.kapiId = null;
    if (r === 'bir') oynat(); else if (r === 'raf' && rafVar()) { ic.ekran = 'raf'; if (!ic.rafSoz) { ic.rafSoz = true; try { if (global.SES && SES.konus) SES.konus('raf'); } catch (e) { } } }
    return true;
  }
  function girisCiz(ctx, ew, eh, o, z, u, dik, m) {
    if (kapilarCiz(ctx, ew, eh, z)) return;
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

  // ---------- 10 oda: ad, emaye renkleri, resimli rozet ----------
  var ODA_N = 5, ODALAR = ['bal', 'sera', 'deniz', 'kis', 'gece', 'orman', 'cati', 'gar', 'gokyuzu', 'altin'];
  var ODA_RENK = {   // açık, orta, koyu, kurdele
    bal: ['#ffc861', '#d28a26', '#6e3f10'], sera: ['#a5dd62', '#4a9c40', '#1a4d25'], deniz: ['#6fd3e8', '#2089b4', '#0c4263'],
    kis: ['#e4f6ff', '#8cc0e2', '#3d7098'], gece: ['#9a8be0', '#5344a4', '#251b56'], orman: ['#a9b860', '#64803a', '#2d3f1a'],
    cati: ['#ffb07c', '#dd6236', '#7a2a12'], gar: ['#f0766a', '#b02c36', '#5c121f'], gokyuzu: ['#bfe6ff', '#62a8ea', '#2a5ea6'], altin: ['#ffe98c', '#eab02e', '#8c560a']
  };
  var PANO_RENK = {   // odanın panosunun ortası ve kenarı (resim/board_<oda>.webp ile aynı)
    bal: ['#306e92', '#1c3b56'], sera: ['#5da04f', '#2a6738'], deniz: ['#2ea4aa', '#08586f'], kis: ['#b8dced', '#8fbad6'], gece: ['#433d92', '#1c1c57'],
    orman: ['#527054', '#19332b'], cati: ['#8c5e8d', '#51315c'], gar: ['#5d6e7b', '#323e49'], gokyuzu: ['#7ebce6', '#3e83bc'], altin: ['#23745a', '#154135']
  };
  function odaSira(no) { return clamp(Math.floor((no - 1) / ODA_N), 0, ODALAR.length - 1); }
  function odaAd(no) {
    try { var a = global.ATOLYE && ATOLYE.oda && ATOLYE.oda(no); if (a && ODA_RENK[a] && ATOLYE.oda(6) !== ATOLYE.oda(1)) return a; } catch (e) { }
    return ODALAR[odaSira(no)];
  }
  function odaRenk(no) { return ODA_RENK[odaAd(no)] || ODA_RENK.bal; }
  function dolgu(c, renk, kontur, lw) { c.fillStyle = renk; c.fill(); if (lw) { c.strokeStyle = kontur; c.lineWidth = lw; c.stroke(); } }
  // Oda simgesi: birim kare -1..1 içinde elle çizilmiş küçük resim (koyu kahve kontur)
  function odaSimge(c, ad, x, y, r) {
    var K1 = '#4a2408', L = 0.075, i;
    function yol(n) { c.beginPath(); for (var j = 0; j < n.length; j += 2) c.lineTo(n[j], n[j + 1]); c.closePath(); }
    function kutu(a, b, w, h, rr) { yd(c, a, b, w, h, rr || 0.04); }
    function d(a, b, q) { c.beginPath(); c.arc(a, b, q, 0, TAU); }
    c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = 'round'; c.lineCap = 'round';
    switch (ad) {
      case 'bal':       // bal küpü + akan bal + kepçe
        c.strokeStyle = K1; c.lineWidth = 0.2; c.beginPath(); c.moveTo(0.1, -0.35); c.lineTo(0.5, -0.92); c.stroke();
        c.strokeStyle = '#d99a4a'; c.lineWidth = 0.1; c.stroke();
        c.beginPath(); c.moveTo(-0.5, -0.36); c.bezierCurveTo(-0.95, 0.05, -0.75, 0.82, -0.36, 0.82); c.lineTo(0.36, 0.82); c.bezierCurveTo(0.75, 0.82, 0.95, 0.05, 0.5, -0.36); c.closePath(); dolgu(c, '#e98a3a', K1, L);
        c.beginPath(); c.moveTo(-0.56, -0.28); c.lineTo(0.56, -0.28); c.lineTo(0.62, 0); c.bezierCurveTo(0.6, 0.35, 0.36, 0.3, 0.34, 0.06); c.bezierCurveTo(0.3, -0.06, 0.12, 0, 0.1, 0.22); c.bezierCurveTo(0.08, 0.6, -0.2, 0.56, -0.22, 0.2); c.bezierCurveTo(-0.26, 0, -0.62, 0.2, -0.64, 0); c.closePath(); dolgu(c, '#ffd24a', K1, L * 0.7);
        kutu(-0.6, -0.5, 1.2, 0.24, 0.1); dolgu(c, '#ffe9b0', K1, L);
        c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-0.5, 0.3, 0.07, 0.22, 0.15, 0, TAU); c.fill(); break;
      case 'sera':      // saksıda çiçek
        c.strokeStyle = K1; c.lineWidth = 0.19; c.beginPath(); c.moveTo(0, 0.3); c.lineTo(0, -0.3); c.stroke(); c.strokeStyle = '#3f8f3c'; c.lineWidth = 0.1; c.stroke();
        [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(0, 0.22); c.quadraticCurveTo(k * 0.2, -0.16, k * 0.68, -0.06); c.quadraticCurveTo(k * 0.5, 0.3, 0, 0.22); dolgu(c, '#7cc84e', K1, L * 0.8); });
        for (i = 0; i < 6; i++) { d(Math.cos(i * TAU / 6) * 0.27, -0.46 + Math.sin(i * TAU / 6) * 0.27, 0.2); dolgu(c, i % 2 ? '#ff9fbe' : '#ff86ac', K1, L * 0.7); }
        d(0, -0.46, 0.19); dolgu(c, '#ffd84a', K1, L * 0.7);
        yol([-0.42, 0.4, 0.42, 0.4, 0.3, 0.88, -0.3, 0.88]); dolgu(c, '#d9663a', K1, L); kutu(-0.5, 0.26, 1, 0.2, 0.06); dolgu(c, '#ee8450', K1, L); break;
      case 'deniz':     // deniz feneri
        c.fillStyle = 'rgba(255,240,150,.75)'; yol([0.1, -0.52, 0.98, -0.82, 0.98, -0.2]); c.fill(); yol([-0.1, -0.52, -0.98, -0.82, -0.98, -0.2]); c.fill();
        yol([-0.24, -0.3, 0.24, -0.3, 0.42, 0.66, -0.42, 0.66]); dolgu(c, '#fff6e6', K1, L);
        c.save(); c.clip(); c.fillStyle = '#e04a3a'; c.fillRect(-1, -0.08, 2, 0.24); c.fillRect(-1, 0.38, 2, 0.3); c.restore(); c.strokeStyle = K1; c.lineWidth = L; c.stroke();
        kutu(-0.2, -0.66, 0.4, 0.34, 0.04); dolgu(c, '#ffe25a', K1, L); yol([-0.32, -0.64, 0, -0.96, 0.32, -0.64]); dolgu(c, '#e04a3a', K1, L);
        c.beginPath(); c.moveTo(-0.86, 0.68); for (i = 0; i < 4; i++) c.quadraticCurveTo(-0.65 + i * 0.43, 0.46, -0.43 + i * 0.43, 0.68); c.lineTo(0.7, 0.9); c.lineTo(-0.7, 0.9); c.closePath(); dolgu(c, '#39a9d8', K1, L * 0.8); break;
      case 'kis':       // kardan adam
        d(0, 0.42, 0.46); dolgu(c, '#ffffff', K1, L); d(0, -0.22, 0.34); dolgu(c, '#ffffff', K1, L);
        c.strokeStyle = K1; c.lineWidth = 0.24; c.beginPath(); c.moveTo(-0.27, 0.05); c.quadraticCurveTo(0, 0.17, 0.27, 0.05); c.moveTo(0.2, 0.1); c.lineTo(0.3, 0.42); c.stroke(); c.strokeStyle = '#e8503c'; c.lineWidth = 0.14; c.stroke();
        kutu(-0.26, -0.96, 0.52, 0.42, 0.06); dolgu(c, '#3a5a86', K1, L); kutu(-0.42, -0.6, 0.84, 0.13, 0.06); dolgu(c, '#4a70a2', K1, L);
        d(-0.12, -0.28, 0.045); dolgu(c, K1); d(0.12, -0.28, 0.045); dolgu(c, K1); yol([-0.03, -0.2, 0.3, -0.12, -0.03, -0.08]); dolgu(c, '#ff9a3c', K1, L * 0.5);
        d(0, 0.4, 0.05); dolgu(c, K1); d(0, 0.62, 0.05); dolgu(c, K1); break;
      case 'gece':      // hilal + yıldız
        c.beginPath(); c.arc(-0.08, 0, 0.8, 0.28 * PI, 1.62 * PI); c.bezierCurveTo(-0.5, -0.5, -0.42, 0.52, 0.42, 0.64); c.closePath(); dolgu(c, '#ffe27a', K1, L);
        yildizYol(c, 0.42, -0.18, 0.4, 0.5, 0.15); dolgu(c, '#fff6c8', K1, L); yildizYol(c, 0.3, 0.42, 0.18, 0.5, -0.2); dolgu(c, '#fff6c8', K1, L * 0.7); break;
      case 'orman':     // kırmızı mantar + çam
        kutu(0.36, 0.5, 0.18, 0.34, 0.03); dolgu(c, '#8a5426', K1, L * 0.8); yol([0.45, -0.94, 0.78, -0.4, 0.1, -0.4]); dolgu(c, '#5aa648', K1, L); yol([0.45, -0.6, 0.9, 0.08, 0, 0.08]); dolgu(c, '#4a963e', K1, L); yol([0.45, -0.2, 0.96, 0.56, -0.08, 0.56]); dolgu(c, '#3b8434', K1, L);
        c.beginPath(); c.moveTo(-0.52, 0.2); c.quadraticCurveTo(-0.44, 0.6, -0.6, 0.86); c.lineTo(-0.02, 0.86); c.quadraticCurveTo(-0.2, 0.6, -0.12, 0.2); c.closePath(); dolgu(c, '#fff0d8', K1, L);
        c.beginPath(); c.moveTo(-0.94, 0.3); c.bezierCurveTo(-0.9, -0.5, 0.24, -0.5, 0.28, 0.3); c.closePath(); dolgu(c, '#e4432e', K1, L); [[-0.6, 0.08, 0.1], [-0.28, -0.1, 0.12], [0.02, 0.14, 0.08]].forEach(function (q) { d(q[0], q[1], q[2]); dolgu(c, '#fff4e0'); }); break;
      case 'cati':      // uçurtma
        c.strokeStyle = K1; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.14, 0.4); c.bezierCurveTo(0.1, 0.66, -0.5, 0.6, -0.5, 0.92); c.stroke();
        yol([0.1, -0.94, 0.66, -0.3, -0.16, 0.46, -0.5, -0.42]); dolgu(c, '#ffd24a', K1, L); yol([0.1, -0.94, 0.66, -0.3, 0.06, -0.36]); dolgu(c, '#f0643c'); yol([-0.16, 0.46, -0.5, -0.42, 0.06, -0.36]); dolgu(c, '#3fa7d6');
        c.beginPath(); c.moveTo(0.1, -0.94); c.lineTo(-0.16, 0.46); c.moveTo(-0.5, -0.42); c.lineTo(0.66, -0.3); c.lineWidth = L * 0.6; c.stroke(); yol([0.1, -0.94, 0.66, -0.3, -0.16, 0.46, -0.5, -0.42]); c.lineWidth = L; c.stroke();
        yol([-0.38, 0.52, -0.1, 0.72, -0.12, 0.5, -0.38, 0.74]); dolgu(c, '#f0643c', K1, L * 0.7); break;
      case 'gar':       // oyuncak lokomotif
        kutu(-0.34, -0.2, 0.98, 0.56, 0.16); dolgu(c, '#3fa06a', K1, L); kutu(-0.84, -0.62, 0.56, 0.98, 0.06); dolgu(c, '#e4503c', K1, L); kutu(-0.72, -0.46, 0.32, 0.3, 0.04); dolgu(c, '#bfe8ff', K1, L * 0.8);
        kutu(-0.94, -0.78, 0.76, 0.18, 0.06); dolgu(c, '#ffc83c', K1, L); yol([0.26, -0.2, 0.18, -0.62, 0.58, -0.62, 0.5, -0.2]); dolgu(c, '#ffc83c', K1, L); d(0.02, -0.22, 0.13); dolgu(c, '#ffc83c', K1, L * 0.8);
        yol([0.6, 0.22, 0.94, 0.6, 0.6, 0.6]); dolgu(c, '#ffc83c', K1, L); [[-0.56, 0.24], [0.02, 0.2], [0.46, 0.2]].forEach(function (q) { d(q[0], 0.52, q[1]); dolgu(c, '#6a4a86', K1, L); d(q[0], 0.52, 0.07); dolgu(c, '#ffe08a'); });
        d(0.5, -0.82, 0.12); dolgu(c, '#fff', K1, L * 0.6); d(0.74, -0.92, 0.08); dolgu(c, '#fff', K1, L * 0.6); break;
      case 'gokyuzu':   // sıcak hava balonu
        c.strokeStyle = K1; c.lineWidth = 0.06; c.beginPath(); c.moveTo(-0.3, 0.2); c.lineTo(-0.16, 0.56); c.moveTo(0.3, 0.2); c.lineTo(0.16, 0.56); c.stroke();
        c.beginPath(); c.moveTo(-0.24, 0.34); c.bezierCurveTo(-1.1, -0.3, -0.62, -0.96, 0, -0.96); c.bezierCurveTo(0.62, -0.96, 1.1, -0.3, 0.24, 0.34); c.closePath(); dolgu(c, '#ff7a5a');
        c.save(); c.clip(); c.fillStyle = '#ffe27a'; c.beginPath(); c.ellipse(0, -0.3, 0.46, 1, 0, 0, TAU); c.fill(); c.fillStyle = '#ff7a5a'; c.beginPath(); c.ellipse(0, -0.3, 0.18, 1, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-0.42, -0.58, 0.12, 0.24, 0.5, 0, TAU); c.fill(); c.restore();
        c.beginPath(); c.moveTo(-0.24, 0.34); c.bezierCurveTo(-1.1, -0.3, -0.62, -0.96, 0, -0.96); c.bezierCurveTo(0.62, -0.96, 1.1, -0.3, 0.24, 0.34); c.closePath(); c.lineWidth = L; c.stroke();
        kutu(-0.2, 0.54, 0.4, 0.36, 0.07); dolgu(c, '#b87436', K1, L); c.beginPath(); c.moveTo(-0.18, 0.7); c.lineTo(0.18, 0.7); c.lineWidth = L * 0.5; c.stroke(); break;
      default:          // altın kupa
        c.strokeStyle = K1; c.lineWidth = 0.24; c.beginPath(); c.arc(-0.5, -0.38, 0.24, 0.4 * PI, 1.6 * PI); c.moveTo(0.58, -0.61); c.arc(0.5, -0.38, 0.24, 1.4 * PI, 0.6 * PI); c.stroke(); c.strokeStyle = '#ffd24a'; c.lineWidth = 0.12; c.stroke();
        yol([-0.12, 0.2, 0.12, 0.2, 0.16, 0.6, -0.16, 0.6]); dolgu(c, '#e0a42c', K1, L); c.beginPath(); c.moveTo(-0.52, -0.8); c.lineTo(0.52, -0.8); c.bezierCurveTo(0.52, 0, 0.3, 0.3, 0, 0.32); c.bezierCurveTo(-0.3, 0.3, -0.52, 0, -0.52, -0.8); dolgu(c, '#ffcf3e', K1, L);
        kutu(-0.6, -0.9, 1.2, 0.18, 0.07); dolgu(c, '#ffe68c', K1, L); kutu(-0.42, 0.58, 0.84, 0.28, 0.05); dolgu(c, '#a8432c', K1, L); yildizYol(c, 0, -0.3, 0.24, 0.5, 0); dolgu(c, '#fff8d8', K1, L * 0.6);
    }
    c.restore();
  }
  // Oda rozeti: dişli pirinç çerçeveli emaye madalyon; soluk: henüz kazanılmamış
  function odaRozet(c, ad, x, y, r, aci, soluk) {
    var E = ODA_RENK[ad] || ODA_RENK.bal;
    if (BT.al('km_' + ad)) {   // boyalı madalyon (soluk: daha kazanılmadı)
      golge(c, x, y + r * 0.12, r * 1.22, r * 1.2, 0.55); BT.koy(c, 'km_' + ad, x, y, r * 2.04);
      if (soluk) { c.fillStyle = 'rgba(44,24,10,0.52)'; c.beginPath(); c.arc(x, y, r * 1.0, 0, TAU); c.fill(); }
      return;
    }
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(20,8,0,0.38)'; c.beginPath(); c.arc(x, y + r * 0.1, r * 1.01, 0, TAU); c.fill();
    var gc = c.createLinearGradient(x, y - r, x, y + r);
    if (soluk) { gc.addColorStop(0, '#d8c29a'); gc.addColorStop(0.5, '#9c7c4c'); gc.addColorStop(1, '#5a4224'); } else { gc.addColorStop(0, '#fff0b0'); gc.addColorStop(0.5, '#dca33a'); gc.addColorStop(1, '#85520f'); }
    disliYol(c, x, y, r, r * 0.9, 18, aci || 0); c.fillStyle = gc; c.fill(); c.strokeStyle = 'rgba(60,32,4,0.9)'; c.lineWidth = Math.max(1.5, r * 0.04); c.stroke();
    var ig = c.createRadialGradient(x - r * 0.25, y - r * 0.35, r * 0.05, x, y, r * 0.8);
    ig.addColorStop(0, E[0]); ig.addColorStop(0.6, E[1]); ig.addColorStop(1, E[2]);
    c.fillStyle = ig; c.beginPath(); c.arc(x, y, r * 0.78, 0, TAU); c.fill(); c.stroke();
    odaSimge(c, ad, x, y, r * 0.56);
    if (soluk) { c.fillStyle = 'rgba(48,30,14,0.42)'; c.beginPath(); c.arc(x, y, r * 0.78, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.ellipse(x - r * 0.1, y - r * 0.46, r * 0.5, r * 0.22, -0.15, 0, TAU); c.fill();
    c.restore();
  }
  var rozetOnb = {};
  function rozetResmi(c, ad, x, y, r, soluk) {   // hazır resim: sayfa noktalarında ve levhada her karede yeniden çizilmesin
    var R = Math.ceil(r), key = ad + R + (soluk ? 's' : '') + (BT.al('km_' + ad) ? 'b' : ''), t = rozetOnb[key];
    if (!t) { t = document.createElement('canvas'); t.width = t.height = Math.ceil(R * 2.4); odaRozet(t.getContext('2d'), ad, R * 1.2, R * 1.2, R, 0, soluk); rozetOnb[key] = t; }
    c.drawImage(t, x - R * 1.2, y - R * 1.2);
  }

  // ---------- oda geçişi: renkli atölye kapıları kapanır, odanın rozeti görünür, kapılar yeni odaya açılır ----------
  var KAPAN = 0.45, BEKLE = 1.15, ACIL = 0.75, sonOda = null, sozOda = null;
  function gecisle(no, f) {
    var b = (global.MF && MF.bayrak) || {}, ad = odaAd(no);
    if (b.oto || ic.gec || ad === sonOda || !acikMi(no, (global.OYUN && OYUN.bilgi && OYUN.bilgi().kazanilan) || [])) { if (!ic.gec) f(); return; }
    ic.gec = { t0: simdi(), f: f, ad: ad }; sozOda = ad; ses('kaldirac', 0.5);
  }
  A.odaSozu = function (no) { var ad = odaAd(no); if (sozOda === ad) { sozOda = null; return 'oda_' + ad; } return null; };
  function kapiKanadi(ew, eh, ad) {
    var key = ew + 'x' + eh + ad + BT.surum; if (onb.kapi && onb.kapiKey === key) return onb.kapi;
    var w = Math.ceil(ew / 2), u = dpr(ew), E = ODA_RENK[ad] || ODA_RENK.bal, c = document.createElement('canvas'), g; c.width = w; c.height = eh; g = c.getContext('2d');
    tahtaDik(g, 0, 0, w, eh, 0, 901, true);
    if (BT.al('kp_ahsap')) { g.globalCompositeOperation = 'color'; g.globalAlpha = 0.85; g.fillStyle = E[1]; g.fillRect(0, 0, w, eh); g.globalCompositeOperation = 'soft-light'; g.fillRect(0, 0, w, eh); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    else { g.globalAlpha = 0.72; g.fillStyle = E[1]; g.fillRect(0, 0, w, eh); g.globalAlpha = 1; }
    var pay = 34 * u, ph = (eh - pay * 3) / 2;
    for (var i = 0; i < 2; i++) {
      var y = pay + i * (ph + pay), lg = g.createLinearGradient(0, y, 0, y + ph); lg.addColorStop(0, E[2]); lg.addColorStop(0.12, E[1]); lg.addColorStop(1, E[1]);
      if (BT.al('kp_plaka')) {   // boyalı pano: pirinç çerçeve + odanın madalyonu
        yd(g, pay, y, w - pay * 2, ph, 22 * u); g.save(); g.globalAlpha = 0.5; g.fillStyle = lg; g.fill(); g.restore();
        BT.dokuz(g, 'kp_plaka', pay, y, w - pay * 2, ph, 110, 60 * u); odaRozet(g, ad, w * 0.5, y + ph / 2, Math.min(w, ph) * 0.27);
        vida(g, pay * 0.5, y + ph * 0.2, 9 * u, 0.5); vida(g, pay * 0.5, y + ph * 0.8, 9 * u, 1.9); continue;
      }
      yd(g, pay, y, w - pay * 2, ph, 22 * u); g.fillStyle = lg; g.fill(); g.strokeStyle = '#4a2408'; g.lineWidth = 7 * u; g.stroke();
      yd(g, pay + 7 * u, y + 7 * u, w - pay * 2 - 14 * u, ph - 14 * u, 17 * u); g.strokeStyle = 'rgba(255,236,180,.45)'; g.lineWidth = 3 * u; g.stroke();
      var sr = Math.min(w, ph) * 0.3, sc = document.createElement('canvas'); sc.width = sc.height = Math.ceil(sr * 2.4); odaSimge(sc.getContext('2d'), ad, sr * 1.2, sr * 1.2, sr);
      g.save(); g.globalAlpha = 0.42; g.drawImage(sc, w * 0.42 - sr * 1.2, y + ph / 2 - sr * 1.2); g.restore();
      vida(g, pay * 0.5, y + ph * 0.2, 9 * u, 0.5); vida(g, pay * 0.5, y + ph * 0.8, 9 * u, 1.9);
    }
    pirincSerit(g, w - 16 * u, 0, 16 * u, eh, true, u);
    onb.kapi = c; onb.kapiKey = key; return c;
  }
  function gecisCiz(ctx, ew, eh, z) {
    var G = ic.gec; if (!G) return;
    var t = z - G.t0, k;   // k: 0 açık, 1 kapalı
    if (t < KAPAN) k = ease(t / KAPAN);
    else {
      if (G.f) { var f = G.f; G.f = null; G.t0 = z - KAPAN; t = KAPAN; f(); }
      k = t < KAPAN + BEKLE ? 1 : 1 - ease((t - KAPAN - BEKLE) / ACIL);
      if (t > KAPAN + BEKLE + ACIL) { ic.gec = null; onb.kapi = null; return; }
    }
    var c = kapiKanadi(ew, eh, G.ad), w = c.width, dx = (1 - k) * (w + 40);
    ctx.save();
    ctx.fillStyle = 'rgba(20,8,0,' + (0.45 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, ew, eh);
    ctx.drawImage(c, -dx, 0);
    ctx.save(); ctx.translate(ew + dx, 0); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0); ctx.restore();
    var a = geriEase((t - KAPAN * 0.7) / 0.5), b = ease((t - KAPAN - BEKLE) / (ACIL * 0.8)), r = Math.min(ew, eh) * 0.24 * a * (1 - b);
    if (a > 0 && r > 2) odaRozet(ctx, G.ad, ew / 2, eh * 0.48 + Math.sin(z * 2) * 4, r, z * 0.5);
    ctx.restore();
  }
  try {
    if (global.OLAY) OLAY.on('bolumBasladi', function (v) { sonOda = odaAd(v && v.no || 1); ic.odul = null; });
  } catch (e) { hata('olay2', e); }

  // ---------- kazanma ödülü: her bölümde başka, kısa bir sürpriz (sahnenin içinde, ~3,4 sn; dokunmayı engellemez) ----------
  var ODUL_SN = 3.4, odulSay = 0;
  var KK = '#4a2408', RK = ['#ff6a5a', '#ffc83c', '#5cc46a', '#4fb4ea', '#c58af0', '#ff9ac0'];
  function sekil(c, n, renk, lw) { c.beginPath(); for (var i = 0; i < n.length; i += 2) c.lineTo(n[i], n[i + 1]); c.closePath(); dolgu(c, renk, KK, lw == null ? 6 : lw); }
  function yuv(c, x, y, r, renk, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); dolgu(c, renk, KK, lw == null ? 6 : lw); }
  function oval(c, x, y, a, b, don, renk, lw) { c.beginPath(); c.ellipse(x, y, a, b, don, 0, TAU); dolgu(c, renk, KK, lw == null ? 6 : lw); }
  var ODULLER = [
    function balonlar(c, t) {
      for (var i = 0; i < 9; i++) {
        var y = 1150 - (t - (i % 3) * 0.22) * (430 + i % 4 * 40), x = 170 + i * 158 + Math.sin(t * 1.8 + i) * 22, r = 46 + i % 3 * 8;
        c.strokeStyle = KK; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + Math.sin(t * 4 + i) * 16, y + r + 60, x, y + r + 110); c.stroke();
        sekil(c, [x - 10, y + r * 1.18 + 10, x + 10, y + r * 1.18 + 10, x, y + r], RK[i % 6], 4); oval(c, x, y, r, r * 1.18, 0, RK[i % 6]); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.45, r * 0.14, r * 0.28, 0.5, 0, TAU); c.fill();
      }
    },
    function guguk(c, t) {   // tavandan inen kuş yuvası: kapağı açılır, kuş üç kez selam verir
      var in_ = geriEase(t / 0.5) * (1 - ease((t - 2.9) / 0.5)), y = -330 + in_ * 340, x = 800, k = t > 0.6 && t < 2.8 ? Math.abs(Math.sin((t - 0.6) / 2.2 * PI * 3)) : 0;
      c.save(); c.translate(x, y + 90 * in_); c.scale(1.35, 1.35); c.strokeStyle = KK; c.lineWidth = 8; c.beginPath(); c.moveTo(-60, -20); c.lineTo(-60, -300); c.moveTo(60, -20); c.lineTo(60, -300); c.stroke();
      yd(c, -120, 0, 240, 220, 16); dolgu(c, '#d98f45', KK, 8); sekil(c, [-165, 20, 0, -110, 165, 20], '#e4503c', 8); yuv(c, 0, 110, 72, '#3a2010', 8);
      if (k > 0.03) { c.save(); c.translate(0, 112 + k * 16); c.scale(0.55 + k * 0.6, 0.55 + k * 0.6); oval(c, 0, 0, 62, 56, 0, '#4fb4ea'); oval(c, 0, 20, 36, 30, 0, '#fff0c8', 0); sekil(c, [-18, -4, 18, -4, 0, 24], '#ffb02e', 5); yuv(c, -24, -18, 9, '#2a1406', 0); yuv(c, 24, -18, 9, '#2a1406', 0); sekil(c, [-12, -54, 0, -84, 12, -54], '#ff6a5a', 5); [-1, 1].forEach(function (s) { oval(c, s * 62, 4 - k * 16, 14, 34, s * (0.5 + k * 0.7), '#2f8fc8', 5); }); c.restore(); }
      c.restore();
    },
    function ucaklar(c, t) {   // kâğıt uçaklar takla atar
      for (var i = 0; i < 4; i++) {
        var q = clamp((t - i * 0.25) / 2.5, 0, 1), y0 = 250 + i * 130;
        function yer(p) { var l = clamp((p - 0.35) / 0.3, 0, 1) * TAU; return [-140 + p * 1880 + Math.sin(l) * 130, y0 - 130 * (1 - Math.cos(l))]; }
        if (q <= 0 || q >= 1) continue; var a = yer(q), b = yer(q + 0.01), an = Math.atan2(b[1] - a[1], b[0] - a[0]);
        for (var j = 1; j < 9; j++) { var o = yer(Math.max(0, q - j * 0.022)); c.fillStyle = 'rgba(255,248,220,' + (0.7 - j * 0.07) + ')'; c.beginPath(); c.arc(o[0], o[1], 6, 0, TAU); c.fill(); }
        c.save(); c.translate(a[0], a[1]); c.rotate(an); sekil(c, [70, 0, -56, -46, -30, 0], '#fffaf0'); sekil(c, [70, 0, -30, 0, -48, 40], RK[i], 6); c.restore();
      }
    },
    function tren(c, t) {   // oyuncak tren hediye taşır
      var x = -200 + t / ODUL_SN * 2650, y = 930, i;
      for (i = 3; i > 0; i--) { var vx = x - 210 - (i - 1) * 190; c.save(); c.translate(vx, y); c.strokeStyle = KK; c.lineWidth = 12; c.beginPath(); c.moveTo(70, 20); c.lineTo(125, 20); c.stroke(); var r = RK[(i + 2) % 6]; if (i === 1) yildiz(c, 0, -80, 60, 0.1); else if (i === 2) { yd(c, -46, -104, 92, 80, 8); dolgu(c, '#c58af0', KK, 6); c.fillStyle = '#ffe27a'; c.fillRect(-9, -104, 18, 80); oval(c, -20, -114, 22, 12, 0.4, '#ffe27a', 5); oval(c, 20, -114, 22, 12, -0.4, '#ffe27a', 5); } else yuv(c, 0, -66, 48, '#ff6a5a'); yd(c, -80, -36, 160, 76, 12); dolgu(c, r, KK, 7); [-46, 46].forEach(function (k) { yuv(c, k, 46, 24, '#6a4a86'); yuv(c, k, 46, 7, '#ffe08a', 0); }); c.restore(); }
      for (i = 0; i < 5; i++) { var f = (t * 1.6 + i / 5) % 1; c.globalAlpha = 0.85 * (1 - f); yuv(c, x + 52 - f * 190, y - 150 - f * 170, 16 + f * 32, '#fff8ea', 4); c.globalAlpha = 1; }
      odaSimge(c, 'gar', x, y - 32, 128);
    },
    function kelebekler(c, t) {
      for (var i = 0; i < 11; i++) {
        var q = t - i * 0.09; if (q < 0) continue; var x = 800 + Math.cos(i * 2.4) * (90 + q * 215) + Math.sin(q * 3 + i) * 34, y = 720 - q * (150 + i % 4 * 45) + Math.sin(q * 5 + i * 2) * 28, k = 0.35 + 0.65 * Math.abs(Math.sin(q * 9 + i));
        c.save(); c.translate(x, y); c.rotate(Math.sin(q * 2 + i) * 0.4); [-1, 1].forEach(function (s) { c.save(); c.scale(s * k, 1); oval(c, 34, -18, 32, 26, -0.5, RK[i % 6], 5); oval(c, 26, 20, 22, 18, 0.5, RK[(i + 1) % 6], 5); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(38, -20, 9, 0, TAU); c.fill(); c.restore(); }); oval(c, 0, 0, 7, 30, 0, '#5a3418', 3); c.restore();
      }
    },
    function kopukler(c, t) {
      for (var i = 0; i < 16; i++) {
        var q = t - (i % 5) * 0.16, om = 1.9 + (i * 7 % 5) * 0.28, r = 34 + (i * 13 % 7) * 7, x = 110 + i * 92 + Math.sin(q * 2 + i) * 30, y = 1060 - q * (300 + (i * 7 % 16) * 21); if (q < 0) continue;
        if (q > om) { var s = (q - om) / 0.35; if (s < 1) for (var j = 0; j < 6; j++) { var a = j * TAU / 6; c.globalAlpha = 1 - s; yildizYol(c, x + Math.cos(a) * r * (0.6 + s), 1060 - om * (300 + (i * 7 % 16) * 21) + Math.sin(a) * r * (0.6 + s), 11, 0.4, a); c.fillStyle = '#fff3b8'; c.fill(); c.globalAlpha = 1; } continue; }
        c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = 'rgba(190,235,255,.28)'; c.fill(); c.strokeStyle = i % 2 ? 'rgba(255,190,225,.95)' : 'rgba(170,240,255,.95)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r * 0.7, 1.08 * PI, 1.42 * PI); c.stroke();
      }
    },
    function robot(c, t) {   // kurmalı robot gelir, zıplar, el sallar
      var g = ease(t / 0.8) - ease((t - 2.6) / 0.8), x = 1760 - g * 520, zp = t > 0.9 && t < 2.5 ? Math.abs(Math.sin((t - 0.9) * PI * 1.9)) * 46 : 0, ad = Math.sin(t * 13) * (zp ? 0 : 1);
      c.save(); c.translate(x, 860 - zp); [-1, 1].forEach(function (s) { yd(c, s * 34 - 20, 74 + s * ad * 7, 40, 56, 8); dolgu(c, '#7a8a9a', KK, 6); });
      c.save(); c.translate(92, 10); c.rotate(t * 5); yd(c, -8, -34, 16, 68, 7); dolgu(c, '#ffc83c', KK, 5); c.restore();
      yd(c, -78, -50, 156, 136, 20); dolgu(c, '#e4503c', KK, 8); yuv(c, 0, 16, 34, '#ffe27a'); disli(c, 0, 16, 26, 9, t * 2, '#c9962e'); yd(c, -64, -166, 128, 108, 24); dolgu(c, '#8fd0ea', KK, 8);
      c.strokeStyle = KK; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -166); c.lineTo(0, -196); c.stroke(); yuv(c, 0, -204, 14, '#ff6a5a'); [-26, 26].forEach(function (k) { yuv(c, k, -118, 16, '#fff8e0', 5); yuv(c, k - 3, -116, 7, '#2a1406', 0); }); c.beginPath(); c.arc(0, -98, 24, 0.2 * PI, 0.8 * PI); c.stroke();
      [-1, 1].forEach(function (s) { c.save(); c.translate(s * 80, -26); c.rotate(s < 0 ? 2.5 + Math.sin(t * 11) * 0.4 : 0.2); yd(c, -12, 0, 24, 82, 11); dolgu(c, '#7a8a9a', KK, 6); yuv(c, 0, 86, 17, '#ffc83c'); c.restore(); }); c.restore();
    },
    function flamalar(c, t) {   // renkli flamalar ve ışıklı yıldızlar tavandan iner
      var k = geriEase(t / 0.7) * (1 - ease((t - 2.8) / 0.6)), i, s;
      for (s = 0; s < 2; s++) { var yb = -170 + k * (170 + s * 110), sar = 70 + s * 26; c.strokeStyle = KK; c.lineWidth = 7; c.beginPath(); for (i = 0; i <= 32; i++) c.lineTo(i * 50, yb + Math.sin(i / 32 * PI * 4) * -Math.abs(1) * 0 + Math.abs(Math.sin(i / 8 * PI)) * sar); c.stroke();
        for (i = 0; i < 16; i++) { if (i % 4 === 0) continue; var x = i * 100, y = yb + Math.abs(Math.sin(i / 4 * PI)) * sar; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3.4 + i + s) * 0.16); if (s) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 26); c.stroke(); yildiz(c, 0, 56, 32, 0); } else sekil(c, [-38, 0, 38, 0, 0, 78], RK[i % 6], 6); c.restore(); } }
    },
    function roket(c, t) {
      var q = ease(t / 2.9), x = 120 + q * 1440, y = 1080 - Math.pow(q, 1.25) * 1330, an = -0.72 + PI / 2, i;
      for (i = 0; i < 22; i++) { var e = q - i * 0.022; if (e < 0) break; var sx = 120 + e * 1440, sy = 1080 - Math.pow(e, 1.25) * 1330 + i * 3; c.globalAlpha = 1 - i / 23; yildiz(c, sx + Math.sin(i * 4) * i * 2, sy + 40, 24 - i * 0.7, i + t); } c.globalAlpha = 1;
      c.save(); c.translate(x, y); c.rotate(an - 0.02); sekil(c, [-20, 90, 20, 90, 0, 140 + Math.sin(t * 20) * 12], '#ffb02e', 5); [-1, 1].forEach(function (s) { sekil(c, [s * 38, 30, s * 82, 96, s * 34, 82], '#ff6a5a', 7); });
      c.beginPath(); c.moveTo(0, -120); c.bezierCurveTo(66, -50, 54, 50, 36, 92); c.lineTo(-36, 92); c.bezierCurveTo(-54, 50, -66, -50, 0, -120); dolgu(c, '#fff6e2', KK, 8); c.save(); c.clip(); c.fillStyle = '#ff6a5a'; c.fillRect(-90, -130, 180, 66); c.restore(); yuv(c, 0, -18, 24, '#6cc6f0', 7); c.restore();
    },
    function ordekler(c, t) {   // anne ördek ve yavruları geçer
      for (var i = 4; i >= 0; i--) { var b = i ? 0.55 : 1, x = 1750 - t / ODUL_SN * 2450 + (i ? 120 + i * 118 : 0), zp = Math.abs(Math.sin(t * 9 + i * 0.8)) * 14 * b; c.save(); c.translate(x, 930 - zp); c.scale(b, b); c.rotate(Math.sin(t * 9 + i * 0.8) * 0.06);
        [-24, 24].forEach(function (k, j) { sekil(c, [k - 22, 72, k + 12, 72, k + 2, 46], '#ff9a2e', 5); }); c.beginPath(); c.moveTo(-86, -10); c.bezierCurveTo(-70, 76, 70, 82, 108, -34); c.bezierCurveTo(60, -14, 20, -30, -20, -26); c.closePath(); dolgu(c, i ? '#ffdf5a' : '#fffaf0', KK, 8); yuv(c, -58, -64, 46, i ? '#ffdf5a' : '#fffaf0', 8);
        sekil(c, [-96, -76, -140, -56, -94, -44], '#ff9a2e', 6); yuv(c, -72, -74, 8, '#2a1406', 0); oval(c, 26, 8, 40, 22, -0.2, i ? '#ffc93a' : '#e6f0f6', 6); if (!i) sekil(c, [-90, -104, -26, -104, -36, -134, -78, -134], '#e4503c', 6); c.restore(); }
    }
  ];
  // 24 Aralık 2026: boyalı ödüller. r: gereken resimler, sn: süre. Resimler gelmediyse yukarıdaki eski çizim oynar.
  var YB = ['k_balon', 'k_balon_mavi', 'k_balon_sari', 'k_balon_yesil', 'k_balon_mor', 'k_balon_pembe'], YK = ['k_kelebek', 'k_kelebek_mavi', 'k_kelebek_pembe', 'k_kelebek_sari', 'k_kelebek_mor'], YF = ['k_flama', 'k_flama_sari', 'k_flama_yesil', 'k_flama_mavi'];
  var DELIK = [0.546, 0.493, 0.108];   // guguk evinin deliği: orta (en, boy) ve yarıçap (ene göre)
  function ipCiz(c, n, w) { c.beginPath(); c.moveTo(n[0], n[1]); if (n.length > 4) c.quadraticCurveTo(n[2], n[3], n[4], n[5]); else c.lineTo(n[2], n[3]); c.lineWidth = w * 1.9; c.strokeStyle = 'rgba(60,30,10,0.75)'; c.stroke(); c.lineWidth = w; c.strokeStyle = '#e2b566'; c.stroke(); }
  function yumusakGolge(c, x, y, w) { var g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, 'rgba(15,8,2,0.42)'); g.addColorStop(1, 'rgba(15,8,2,0)'); c.save(); c.translate(x, y); c.scale(1, 0.18); c.fillStyle = g; c.fillRect(-w, -w, 2 * w, 2 * w); c.restore(); }
  function isinlar(c, x, y, r, a, d) {   // kupanın arkasında ağır ağır dönen yumuşak ışık
    if (a <= 0.01) return; c.save(); c.globalAlpha = a; c.translate(x, y); var g = c.createRadialGradient(0, 0, r * 0.05, 0, 0, r); g.addColorStop(0, 'rgba(255,240,180,0.95)'); g.addColorStop(0.4, 'rgba(255,210,110,0.4)'); g.addColorStop(1, 'rgba(255,190,80,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.rotate(d); c.beginPath(); for (var i = 0; i < 16; i++) { c.moveTo(0, 0); c.arc(0, 0, r, i * TAU / 16 - 0.08, i * TAU / 16 + 0.08); c.closePath(); } c.fill(); c.restore();
  }
  function ODUL_YOL(x) { return 548 - Math.sin(clamp(x / 1600, 0, 1) * PI) * 26; }   // tren köprüsü: Feza'nın başının üstünden geçer
  function trenGecisi(c, t, sn, vagon) {
    var b = 460, k = ease(t / 0.5) * (1 - ease((t - sn + 0.45) / 0.45)), hiz = (1600 + b * (1.1 + vagon * 0.68)) / (sn - 0.75);
    EFEKT.kopru(c, 0, 1600, function (x) { return ODUL_YOL(x) + (1 - k) * 60; }, 132, k);
    EFEKT.tren(c, -b * 0.55 + Math.max(0, t - 0.35) * hiz, ODUL_YOL, b, vagon, hiz, Math.max(0, t - 0.35), k);
  }
  var YENI = [
    { r: YB, sn: 3.6, f: function (c, t) {
      for (var j = 0; j < 11; j++) {
        var i = (j * 5) % 11, d = 0.75 + (i % 3) * 0.19, q = t - (i % 4) * 0.2, y = 1180 - q * (400 + i % 4 * 45) * d, x = 200 + i * 128 + Math.sin(t * 1.7 + i) * 24, w = 158 * d, e = Math.sin(t * 1.7 + i + 1) * 0.09; if (q < 0) continue;
        c.save(); c.translate(x, y); c.rotate(e); ipCiz(c, [0, w * 0.6, Math.sin(t * 4 + i) * 22, w * 1.1, Math.sin(t * 3 + i) * 10, w * 1.6], 3); BT.koy(c, YB[i % 6], 0, 0, w); c.restore();
      }
    } },
    { r: ['k_guguk', 'k_kusbas'], sn: 3.6, f: function (c, t) {
      var g = geriEase(t / 0.6) * (1 - ease((t - 3.0) / 0.55)), W = 400, im = BT.al('k_guguk'), H = W * im.naturalHeight / im.naturalWidth, y = -H + g * (H + 60), k = t > 0.7 && t < 3 ? Math.pow(Math.abs(Math.sin((t - 0.7) / 2.3 * PI * 3)), 0.6) : 0, hx, hy;
      c.save(); c.translate(800, y); c.rotate(Math.sin(t * 2.6) * 0.03); ipCiz(c, [-90, -500, -90, H * 0.24], 9); ipCiz(c, [90, -500, 90, H * 0.24], 9); BT.koy(c, 'k_guguk', 0, H / 2, W);
      hx = (DELIK[0] - 0.5) * W; hy = DELIK[1] * H; if (k > 0.04) { c.save(); if (k < 0.55) { c.beginPath(); c.arc(hx, hy, DELIK[2] * W, 0, TAU); c.clip(); } BT.koy(c, 'k_kusbas', hx, hy + k * 26 + (1 - k) * 60, W * (0.34 + 0.36 * k)); c.restore(); }
      c.restore();
    } },
    { r: ['k_kagitucak'], sn: 3.4, f: function (c, t) {
      for (var i = 0; i < 4; i++) {
        var q = clamp((t - i * 0.25) / 2.6, 0, 1), y0 = 230 + i * 120; if (q <= 0 || q >= 1) continue;
        var yer = function (p) { var l = clamp((p - 0.35) / 0.3, 0, 1) * TAU; return [-160 + p * 1920 + Math.sin(l) * 130, y0 - 130 * (1 - Math.cos(l))]; }, a = yer(q), b = yer(q + 0.01), g;
        for (var j = 1; j < 12; j++) { var o = yer(Math.max(0, q - j * 0.02)); g = 16 - j; c.globalAlpha = 0.5 - j * 0.04; EFEKT.bas(c, 'k_duman', o[0], o[1], g * 2.6, j, 0.7 - j * 0.055); } c.globalAlpha = 1;
        BT.koy(c, 'k_kagitucak', a[0], a[1], 190 - i * 14, 0, Math.atan2(b[1] - a[1], b[0] - a[0]));
      }
    } },
    { r: [], tren: 1, sn: 4.6, f: function (c, t) { trenGecisi(c, t, 4.6, 3); } },
    { r: YK, sn: 3.4, f: function (c, t) {
      for (var i = 0; i < 13; i++) {
        var q = t - i * 0.08; if (q < 0) continue; var x = 800 + Math.cos(i * 2.4) * (90 + q * 215) + Math.sin(q * 3 + i) * 34, y = 720 - q * (150 + i % 4 * 45) + Math.sin(q * 5 + i * 2) * 28, k = 0.28 + 0.72 * Math.abs(Math.sin(q * 8 + i));
        c.save(); c.globalAlpha = Math.min(1, q * 5); c.translate(x, y); c.rotate(Math.cos(i * 2.4) * 0.6 + Math.sin(q * 2 + i) * 0.35); c.scale(k, 1); BT.koy(c, YK[i % 5], 0, 0, 128 + (i % 3) * 22); c.restore();
      }
    } },
    { r: ['k_kabarcik', 'k_yildiz'], sn: 3.6, f: function (c, t) {
      for (var i = 0; i < 18; i++) {
        var q = t - (i % 5) * 0.16, om = 1.9 + (i * 7 % 5) * 0.28, r = 34 + (i * 13 % 7) * 9, x = 190 + i * 78 + Math.sin(q * 2 + i) * 30, hz = 300 + (i * 7 % 16) * 21; if (q < 0) continue;
        if (q > om) { var s = (q - om) / 0.45; if (s < 1) for (var j = 0; j < 6; j++) { var a = j * TAU / 6 + i; EFEKT.bas(c, 'k_yildiz', x + Math.cos(a) * r * (0.5 + s), 1060 - om * hz + Math.sin(a) * r * (0.5 + s), 26 * (1 - s * 0.5), a + s, 1 - s); } continue; }
        c.save(); c.translate(x, 1060 - q * hz); c.scale(1 + 0.04 * Math.sin(q * 7 + i), 1 - 0.04 * Math.sin(q * 7 + i)); BT.koy(c, 'k_kabarcik', 0, 0, r * 2.1); c.restore();
      }
    } },
    { r: ['k_robot'], sn: 3.6, f: function (c, t) {
      var g = ease(t / 0.9) - ease((t - 2.7) / 0.85), x = 1790 - g * 510, yur = (t < 0.9 || t > 2.7) ? 1 : 0, zp = yur ? Math.abs(Math.sin(t * 10)) * 12 : Math.abs(Math.sin((t - 0.9) * PI * 1.7)) * 70, e = yur ? 0 : clamp(1 - zp / 18, 0, 1) * 0.05, im = BT.al('k_robot'), W = 330, H = W * im.naturalHeight / im.naturalWidth;
      yumusakGolge(c, x, 985, 150 - zp * 0.6); c.save(); c.translate(x, 985 - zp); c.rotate(yur ? Math.sin(t * 10) * 0.07 : Math.sin(t * 5) * 0.04); c.scale(1 + e, 1 - e); BT.koy(c, 'k_robot', 0, -H / 2, W); c.restore();
    } },
    { r: YF.concat('k_yildiz'), sn: 3.6, f: function (c, t) {
      var k = geriEase(t / 0.8) * (1 - ease((t - 3) / 0.55)), i, s;
      for (s = 0; s < 2; s++) { var yb = -200 + k * (190 + s * 120), sar = 74 + s * 26, u = function (i) { return yb + Math.abs(Math.sin(i / 4 * PI)) * sar; };
        for (i = 0; i < 2; i++) { c.beginPath(); for (var j = 0; j <= 64; j++) c.lineTo(j * 25, u(j / 4)); c.lineWidth = i ? 5 : 10; c.strokeStyle = i ? '#e2b566' : 'rgba(60,30,10,0.8)'; c.stroke(); }
        for (i = 0; i < 17; i++) { if (i % 4 === 0) continue; var y = u(i), d = Math.sin(t * 3.2 + i + s) * 0.15; c.save(); c.translate(i * 100, y); c.rotate(d); if (s) { ipCiz(c, [0, 0, 0, 30], 3); BT.koy(c, 'k_yildiz', 0, 62, 82); } else { var f = BT.al(YF[i % 4]), fh = 88 * f.naturalHeight / f.naturalWidth; BT.koy(c, YF[i % 4], 0, fh / 2 - 4, 88); } c.restore(); } }
    } },
    { r: ['k_roket', 'k_duman', 'k_yildiz'], sn: 3.6, f: function (c, t) {
      var q = ease(t / 3.1), yer = function (e) { return [300 + e * 1300, 1130 - Math.pow(e, 1.25) * 1420]; }, a = yer(q), b = yer(q + 0.01), an = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2, i, im = BT.al('k_roket'), W = 170, H = W * im.naturalHeight / im.naturalWidth;
      for (i = 26; i > 0; i--) { var e = q - i * 0.02; if (e < 0) continue; var p = yer(e), v = i / 26; if (i % 3) EFEKT.bas(c, 'k_duman', p[0] + Math.sin(i * 4) * 26 * v, p[1] + 50 + v * 30, 70 + v * 120, i * 2, 0.85 * (1 - v)); else EFEKT.bas(c, 'k_yildiz', p[0] + Math.sin(i * 7) * 60 * v, p[1] + 40 + Math.cos(i * 5) * 50 * v, 58 - v * 30, i + t * 2, 1 - v); }
      c.save(); c.translate(a[0], a[1]); c.rotate(an); for (i = 0; i < 3; i++) { var fw = 46 - i * 13, fh = 120 - i * 32 + Math.sin(t * 24 + i) * 9, fg = c.createRadialGradient(0, 0, 0, 0, 0, 1); fg.addColorStop(0, ['rgba(255,120,40,0.95)', 'rgba(255,196,60,1)', 'rgba(255,252,220,1)'][i]); fg.addColorStop(0.55, ['rgba(255,110,40,0.7)', 'rgba(255,190,60,0.8)', 'rgba(255,248,200,0.9)'][i]); fg.addColorStop(1, 'rgba(255,150,40,0)'); c.save(); c.translate(0, H * 0.42 + fh * 0.4); c.scale(fw, fh); c.fillStyle = fg; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); }
      BT.koy(c, 'k_roket', 0, 0, W); c.restore();
    } },
    { r: ['k_ordek', 'k_yavru'], sn: 5.2, f: function (c, t) {   // anne ördek ve yavruları gelir, Feza'ya varmadan döner, sırayla geri gider
      for (var i = 4; i >= 0; i--) {
        var u = t - i * 0.3 * (i ? 1.12 : 1), s = u * 760, L = 1290, x = s < L ? 1760 - s : 1760 - 2 * L + s, dn = clamp((s - L) / 90, -1, 1), w = i ? 150 : 270, im = BT.al(i ? 'k_yavru' : 'k_ordek'), h = w * im.naturalHeight / im.naturalWidth, z = Math.abs(Math.sin(u * 8)) * (i ? 9 : 6);
        if (u < 0 || x > 1800) continue; yumusakGolge(c, x, 984, w * 0.6); c.save(); c.translate(x, 986 - z); c.rotate(Math.sin(u * 8) * 0.045); c.scale(dn < 0 ? Math.min(-0.12, dn) * -1 : Math.max(0.12, dn) * -1, 1); BT.koy(c, i ? 'k_yavru' : 'k_ordek', 0, -h / 2, w); c.restore();
      }
    } }
  ];
  function yeniOdul(i) { var y = YENI[i], k = true; if (!y || !global.EFEKT || !EFEKT.tren) return null; y.r.forEach(function (a) { if (!BT.al(a)) k = false; }); if (y.tren && !EFEKT.trenHazir()) k = false; return k ? y : null; }
  function odulOyna(i, c, t) { var y = yeniOdul(i); if (y) { if (t < y.sn) y.f(c, t); } else if (t < ODUL_SN) ODULLER[i](c, t); }
  function odulBasla(no) { var i = ((no * 3) + Math.floor(no / 10) + (odulSay++ % 3 === 2 ? 5 : 0)) % ODULLER.length; if (ic.odulSon === i) i = (i + 1) % ODULLER.length; ic.odulSon = i; ic.odul = { t0: simdi() + 0.25, i: i, no: no }; }
  A.odulDene = function (i) { ic.odul = { t0: simdi(), i: i, no: 1 }; };
  function odulCiz(ctx, K, z) {
    var o = ic.odul; if (!o || !K || !K.s) return; var t = z - o.t0; if (t < 0) return;
    var son = o.no >= sonNo(), sn = son ? 9.4 : (yeniOdul(o.i) || { sn: ODUL_SN }).sn; if (t > sn) { ic.odul = null; return; }
    ctx.save(); ctx.translate(K.ox, K.oy); ctx.scale(K.s, K.s); ctx.beginPath(); ctx.rect(0, -900, 1600, 2300); ctx.clip(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';   // yalnız yanlar kesilir: balonlar üstte ve altta düz çizgiyle bitmesin
    if (son) buyukSon(ctx, t, sn); else odulOyna(o.i, ctx, t);
    ctx.restore();
  }
  function sonNo() { var B = global.BOLUMLER; return (B && B.length && B[B.length - 1].no) || 50; }
  function odaSonuMu(no) { return no % ODA_N === 0; }
  function buyukSon(c, t, sn) {   // 50: on odanın rozeti kupanın çevresinde döner, sonra tren ve balonlar geçer
    if (BT.al('k_kupa') && global.EFEKT && EFEKT.trenHazir && EFEKT.trenHazir()) {
      var gg = ease(t / 0.6) * (1 - ease((t - sn + 0.7) / 0.7)), v = ease((t - 3.4) / 1.1), kim = BT.al('k_kupa'), j;
      isinlar(c, 800, 450 - v * 210, 560 - v * 130, gg * 0.85, t * 0.18);
      if (t > 1.2) odulOyna(0, c, t - 1.2); if (t > 5.6) odulOyna(0, c, t - 5.6);
      for (j = 0; j < 10; j++) {   // on oda madalyası önce kupanın çevresinde döner, sonra tepede yay olur, tren altlarından geçer
        var ss = geriEase((t - 0.4 - j * 0.15) / 0.5) * gg; if (ss <= 0.02) continue;
        var aa = j * TAU / 10 - PI / 2 + t * 0.35 - v * ((t * 0.35)), hx = 800 + Math.cos(aa) * 450, hy = 450 + Math.sin(aa) * 330, w2 = (j + 0.5) / 10, tx = 800 + (w2 - 0.5) * 1440 + (w2 < 0.5 ? -60 : 60) * (1 - Math.abs(w2 - 0.5) * 2), ty = 170 + Math.pow(Math.abs(w2 - 0.5) * 2, 2) * 130 + Math.sin(t * 2.4 + j) * 9;
        odaRozet(c, ODALAR[j], hx + (tx - hx) * v, hy + (ty - hy) * v, (92 - v * 22) * ss, 0);
      }
      if (t > 3.9) trenGecisi(c, t - 3.9, sn - 4.2, 3);
      var kw = (330 - v * 130) * geriEase((t - 0.1) / 0.7) * gg; if (kw > 2) { c.save(); c.translate(800, 450 - v * 262); c.rotate(Math.sin(t * 1.6) * 0.035); BT.koy(c, 'k_kupa', 0, 0, kw, kw * kim.naturalHeight / kim.naturalWidth); c.restore(); }
      return;
    }
    if (t > 0.6 && t < 4) ODULLER[0](c, t - 0.6); if (t > 3.8) ODULLER[3](c, t - 3.8);
    var g = ease(t / 0.8) * (1 - ease((t - sn + 0.7) / 0.7));
    for (var i = 0; i < 10; i++) { var s = geriEase((t - 0.3 - i * 0.14) / 0.5) * g, a = i * TAU / 10 - PI / 2 + t * 0.35; if (s > 0.02) odaRozet(c, ODALAR[i], 800 + Math.cos(a) * 430, 440 + Math.sin(a) * 320, 88 * s, 0); }
    if (g > 0.02) odaSimge(c, 'altin', 800, 450, 190 * geriEase(t / 0.7) * g);
  }

  // ---------- 50 bölüm menüsü: 10 oda sayfası × 5 büyük kart + odanın madalyası ----------
  var SAYFA = ODA_N;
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
    var S = { u: u, dik: dik, n: n, alt: alt, ew: ew, eh: eh, noktalar: [] }, er = 38 * u, i;
    S.ev = { x: 14 * u + er, y: 30 * u + er, r: er };
    S.sayfaN = Math.max(1, Math.ceil(n / SAYFA));
    var py = 116 * u, pb;
    if (!dik) {   // yatay: ev solda, oklar + on oda rozeti üstte
      pb = eh - alt - 4 * u;
      var x0 = S.ev.x + er + 20 * u, x1 = ew - 14 * u, okr = 38 * u, y = S.ev.y;
      var ara = Math.min(84 * u, (x1 - x0 - 4 * okr - 16 * u) / S.sayfaN), top = ara * S.sayfaN, mx = (x0 + x1) / 2;
      for (i = 0; i < S.sayfaN; i++) S.noktalar.push({ x: mx - top / 2 + (i + 0.5) * ara, y: y, r: Math.min(33 * u, ara * 0.44), hw: ara / 2, hh: 40 * u });
      S.oksol = { x: mx - top / 2 - 8 * u - okr, y: y, r: okr }; S.oksag = { x: mx + top / 2 + 8 * u + okr, y: y, r: okr };
    } else {      // dikey: rozetler panelin altında iki sıra, oklar yanlarda
      var sat = Math.ceil(S.sayfaN / 5), h = 78 * u, by = eh - alt - 8 * u - sat * h, w5 = Math.min(104 * u, (ew - 210 * u) / 5);
      pb = by - 16 * u;
      for (i = 0; i < S.sayfaN; i++) S.noktalar.push({ x: ew / 2 + (i % 5 - 2) * w5, y: by + (Math.floor(i / 5) + 0.5) * h, r: 33 * u, hw: w5 / 2, hh: h / 2 });
      S.oksol = { x: 14 * u + 42 * u, y: by + sat * h / 2, r: 40 * u }; S.oksag = { x: ew - 56 * u, y: by + sat * h / 2, r: 40 * u };
    }
    S.panel = { x: 14 * u, y: py, w: ew - 28 * u, h: Math.max(200 * u, pb - py) };
    var cols = dik ? 2 : 3, rows = dik ? 3 : 2, p = 20 * u, g = 18 * u;
    var cellW = (S.panel.w - 2 * p - g * (cols - 1)) / cols, cellH = (S.panel.h - 2 * p - g * (rows - 1)) / rows;
    var ch = Math.min(cellH, cellW * 0.86), cw = Math.min(cellW, ch * 1.6);
    S.cw = cw; S.ch = ch; S.kx = []; S.ky = [];
    var gx = g + Math.min(26 * u, (cellW - cw) * 0.5), bas = S.panel.x + (S.panel.w - cols * cw - (cols - 1) * gx) / 2;
    for (var li = 0; li <= SAYFA; li++) {
      S.kx.push(bas + (li % cols) * (cw + gx));
      S.ky.push(S.panel.y + p + Math.floor(li / cols) * (cellH + g) + (cellH - ch) / 2);
    }
    S.satirlar = []; for (var rr = 0; rr < rows; rr++) S.satirlar.push(S.ky[rr * cols] + ch);
    Sc.key = key; Sc.S = S;
    return S;
  }
  var panelOnb = { c: null, key: '' };
  function panelTuvali(S) {
    var key = Sc.key + ':p' + BT.surum;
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
      if (BT.al('kp_raf')) { g.save(); g.shadowColor = 'rgba(10,4,0,0.6)'; g.shadowBlur = 10 * u; g.shadowOffsetY = 6 * u; BT.uc(g, 'kp_raf', lx, ly - 3 * u, lw, lh + 5 * u, 40); g.restore(); return; }
      g.save(); g.shadowColor = 'rgba(10,4,0,0.55)'; g.shadowBlur = 10 * u; g.shadowOffsetY = 5 * u;
      g.fillStyle = '#7a4c24'; yd(g, lx, ly, lw, lh, 4 * u); g.fill(); g.restore();
      tahta(g, lx, ly, lw, lh, 4 * u, 88, false);
      g.strokeStyle = 'rgba(255,230,180,0.5)'; g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(lx + 4 * u, ly + 1.5 * u); g.lineTo(lx + lw - 4 * u, ly + 1.5 * u); g.stroke();
      g.strokeStyle = 'rgba(40,18,4,0.7)'; g.lineWidth = 1.5 * u; yd(g, lx, ly, lw, lh, 4 * u); g.stroke();
    });
    if (BT.dokuz(g, 'kp_plaka', pad - 6 * u, pad - 6 * u, P.w + 12 * u, P.h + 12 * u, 110, 54 * u)) { panelOnb.c = c; panelOnb.key = key; return c; }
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
  gSol.s = 'geri';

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
    kartHak = 1;
    var pg0 = Math.max(0, Math.floor(ic.pos)), pg1 = Math.min(S.sayfaN - 1, Math.ceil(ic.pos));
    var nefesS = 1 + 0.02 * (1 - Math.cos(z * 2.2));
    for (var pg = pg0; pg <= pg1; pg++) {
      var offx = (pg - ic.pos) * P.w;
      var pton = odaRenk(pg * SAYFA + 1), pgr = ctx.createLinearGradient(0, P.y, 0, P.y + P.h);
      pgr.addColorStop(0, pton[1]); pgr.addColorStop(1, pton[2]);
      ctx.globalAlpha = BT.al('kp_ahsap') ? 0.4 : 0.62; ctx.fillStyle = pgr; ctx.fillRect(P.x + offx, P.y, P.w, P.h); ctx.globalAlpha = 1;
      var lx = S.kx[SAYFA] + offx, ly = S.ky[SAYFA];
      if (lx + S.cw > P.x && lx < P.x + P.w) {
        odaLevhasi(ctx, lx, ly, S.cw, S.ch, pg, B, kaz, z, u);
        if (pg === ic.sayfa) (function (pg_) { hedefEkle('levha' + pg_, 0, 0, 0, function () { ses('yapis', 0.4); try { if (global.SES && SES.konus) SES.konus('oda_' + odaAd(pg_ * SAYFA + 1)); } catch (e) { } }, { x: lx, y: ly, w: S.cw, h: S.ch }, true); })(pg);
      }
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
        
        kartCiz(ctx, -S.cw / 2, -S.ch / 2, S.cw, S.ch, Bk, no, coz, !acik, z, u, idx, sal);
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
            if (acik_) { ses('tik'); gecisle(no_, function () { komut('bolumSec', { no: no_ }); }); }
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
    // sayfa noktaları: odaların küçük rozetleri (seçili olan büyük ve ışıklı; tamamı çözülen odada altın yıldız)
    S.noktalar.forEach(function (d, i) {
      var sel = i === ic.sayfa, r = d.r * (sel ? 1.12 : 0.84) * basma('nokta' + i, z), acikO = acikMi(i * SAYFA + 1, kaz);
      if (sel) { var ng = ctx.createRadialGradient(d.x, d.y, r * 0.7, d.x, d.y, r * 1.5); ng.addColorStop(0, 'rgba(255,232,150,.95)'); ng.addColorStop(1, 'rgba(255,214,110,0)'); ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(d.x, d.y, r * 1.5, 0, TAU); ctx.fill(); }
      rozetResmi(ctx, odaAd(i * SAYFA + 1), d.x, d.y, r, !acikO);
      if (sayfaDolu(B, kaz, i)) yildiz(ctx, d.x + r * 0.72, d.y - r * 0.7, r * 0.42, 0);
      hedefEkle('nokta' + i, 0, 0, 0, function () { sayfaGit(i); }, { x: d.x - d.hw, y: d.y - d.hh, w: d.hw * 2, h: d.hh * 2 });
    });
    // boş karede komşu sayfaların kartlarını hazırla: kaydırınca beklemesin
    if (kartHak > 0 && !ic.kay && ic.pos === ic.sayfa) for (var kq = 0; kq < SAYFA * 2 && kartHak > 0; kq++) {
      var ki = (ic.sayfa + (kq < SAYFA ? 1 : -1)) * SAYFA + kq % SAYFA; if (B[ki]) kartTuvali(B[ki], B[ki].no, S.cw, S.ch, u);
    }
    // geri (başlığa) — ev düğmesi
    var e = S.ev;
    atolyeDugme(ctx, e.x, e.y, e.r, 'ahsap', basmaP('ev', z), gEv, 0.1);
    hedefEkle('ev', e.x, e.y, e.r * 1.15, function () { ses('tik'); ic.ekran = 'baslik'; });
  }

  // ---------- kilit simgesi ----------
  function kilitCiz(ctx, x, y, r, aci) {
    if (BT.al('kp_kilit')) { golge(ctx, x, y + r * 1.0, r * 1.1, r * 0.3, 0.6); BT.koy(ctx, 'kp_kilit', x, y + r * 0.1, r * 1.75, 0, aci || 0); return; }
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

  // ---------- kart: oda renginde emaye çerçeve, içinde makinenin gerçek küçük resmi ----------
  var kartOnb = {}, kartHak = 0;
  function kartTuvali(B, no, w, h, u) {
    var key = no + ':' + Math.round(w) + 'x' + Math.round(h) + ':' + BT.surum, c = kartOnb[key];
    if (c) { c.son = simdi(); return c; }
    if (kartHak <= 0) return null;   // bir karede en çok bir kart hazırlanır: menü takılmaz
    kartHak--;
    var ks = Object.keys(kartOnb);
    if (ks.length > 22) { ks.sort(function (a, b2) { return kartOnb[a].son - kartOnb[b2].son; }); for (var di = 0; di < ks.length - 16; di++) delete kartOnb[ks[di]]; }
    var pad = 22 * u, E = odaRenk(no), Y = kartOlcu(w, h), k = Y.k;
    c = document.createElement('canvas'); c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(h + pad * 2); c.pad = pad; c.son = simdi();
    var g = c.getContext('2d'), son = no === sonNo();
    g.save(); g.shadowColor = 'rgba(20,8,0,0.6)'; g.shadowBlur = 16 * u; g.shadowOffsetY = 8 * u; g.fillStyle = E[2]; yd(g, pad, pad, w, h, k * 0.09); g.fill(); g.restore();
    if (global.YENIMENU && YENIMENU.kart) YENIMENU.kart(g, pad, w, h, k, no, yd, vida, E, odaSonuMu(no));
    g.save(); g.translate(pad, pad);
    // resim: pano rengi + makine
    yd(g, Y.rx, Y.ry, Y.rw, Y.rh, k * 0.045); g.fillStyle = '#2a1406'; g.fill();
    g.save(); yd(g, Y.rx, Y.ry, Y.rw, Y.rh, k * 0.045); g.clip();
    var pg = g.createRadialGradient(Y.rx + Y.rw / 2, Y.ry + Y.rh * 0.35, Y.rh * 0.1, Y.rx + Y.rw / 2, Y.ry + Y.rh / 2, Y.rw * 0.75);
    var PR = PANO_RENK[odaAd(no)] || PANO_RENK.bal; pg.addColorStop(0, PR[0]); pg.addColorStop(1, PR[1]); g.fillStyle = pg; g.fillRect(Y.rx, Y.ry, Y.rw, Y.rh);
    try { if (global.OYUN && OYUN.minik) OYUN.minik(g, no, Y.rx, Y.ry, Y.rw, Y.rh); } catch (e) { hata('minik', e); }
    var gl = g.createLinearGradient(0, Y.ry, 0, Y.ry + Y.rh * 0.18); gl.addColorStop(0, 'rgba(0,10,16,.5)'); gl.addColorStop(1, 'rgba(0,10,16,0)'); g.fillStyle = gl; g.fillRect(Y.rx, Y.ry, Y.rw, Y.rh * 0.18);
    g.restore();
    if (!BT.dokuz(g, 'kp_plaka', Y.rx - k * 0.022, Y.ry - k * 0.022, Y.rw + k * 0.044, Y.rh + k * 0.044, 110, k * 0.13)) { yd(g, Y.rx, Y.ry, Y.rw, Y.rh, k * 0.045); g.strokeStyle = '#3a1c08'; g.lineWidth = 3 * u; g.stroke(); }
    // numara
    vidaRozet(g, Y.nx, Y.ay, Y.ar); rakam(g, no, Y.nx, Y.ay, Y.ar * 1.35, '#4a2408');
    // tepsideki oyuncaklar
    var t = [], T = (B && B.tepsi) || []; T.forEach(function (q) { if (q && q.tip) t.push(q.tip); }); t = t.slice(0, 4);
    var ir = Math.min(Y.ar * 0.92, (Y.sx - Y.nx - Y.ar * 2.2) / Math.max(1, t.length) / 2.15), ox = (Y.nx + Y.sx) / 2 - (t.length - 1) * ir * 1.1;
    t.forEach(function (tip, i) {
      var x = ox + i * ir * 2.2; g.fillStyle = 'rgba(255,244,214,.93)'; g.beginPath(); g.arc(x, Y.ay, ir, 0, TAU); g.fill(); g.strokeStyle = 'rgba(70,36,8,.7)'; g.lineWidth = 2 * u; g.stroke();
      ikon(g, tip, x, Y.ay, ir * 0.76, 0);
    });
    if (son) odaRozet(g, 'altin', Y.rx + Y.rw - k * 0.13, Y.ry + k * 0.14, k * 0.12);
    g.restore();
    kartOnb[key] = c;
    return c;
  }
  function kartOlcu(w, h) {   // resim ve alt şeridin yerleri (kartın sol üstüne göre)
    var k = Math.min(w / 1.35, h), m = k * 0.075, alt = Math.max(k * 0.2, h - m * 2.4 - (w - 2 * m) * 0.625), o = { k: k, rx: m, ry: m, rw: w - 2 * m };
    alt = Math.min(alt, k * 0.27); o.rh = h - m * 2 - alt; o.ar = Math.min(alt * 0.46, k * 0.115); o.ay = m + o.rh + (h - m - o.rh) / 2 - m * 0.22; o.nx = m * 1.15 + o.ar; o.sx = w - m * 1.15 - o.ar; return o;
  }
  function kartCiz(ctx, x, y, w, h, B, no, kazandi, kilitli, z, u, i, sal) {
    var c = kartTuvali(B, no, w, h, u), Y = kartOlcu(w, h), k = Y.k;
    if (c) ctx.drawImage(c, x - c.pad, y - c.pad);
    else { ctx.fillStyle = odaRenk(no)[2]; yd(ctx, x, y, w, h, k * 0.09); ctx.fill(); }
    if (kilitli) {
      ctx.fillStyle = 'rgba(30,16,6,0.62)'; yd(ctx, x, y, w, h, k * 0.09); ctx.fill();
      kilitCiz(ctx, x + w / 2, y + Y.ry + Y.rh * 0.46, k * 0.155, sal || 0);
      return;
    }
    var sx = x + Y.sx, sy = y + Y.ay;
    if (kazandi) {
      var hr = Y.ar * 1.9, hg = ctx.createRadialGradient(sx, sy, hr * 0.15, sx, sy, hr);
      hg.addColorStop(0, 'rgba(255,236,150,0.7)'); hg.addColorStop(1, 'rgba(255,214,90,0)'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(sx, sy, hr, 0, TAU); ctx.fill();
      yildiz(ctx, sx, sy, Y.ar * 1.22, Math.sin(z * 1.6 + i) * 0.08);
    } else yildiz(ctx, sx, sy, Y.ar * 0.95, 0, true);
  }
  // altıncı göz: odanın madalyası; beş yıldız dolunca parlar
  function odaLevhasi(ctx, x, y, w, h, pg, B, kaz, z, u) {
    var ad = odaAd(pg * SAYFA + 1), n = 0, i, k = Math.min(w / 1.35, h), r = h * 0.33, cx = x + w / 2, cy = y + h * 0.4, bs = basma('levha' + pg, z);
    for (i = 0; i < SAYFA; i++) if (kaz.indexOf(pg * SAYFA + i + 1) >= 0) n++;
    var dolu = n === SAYFA;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(bs, bs); ctx.translate(-cx, -cy);
    if (dolu) { var g = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 1.7); g.addColorStop(0, 'rgba(255,228,130,' + (0.6 + 0.1 * Math.sin(z * 1.6)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,210,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 1.7, 0, TAU); ctx.fill(); }
    ctx.rotate(0); rozetResmi(ctx, ad, cx, cy, r, !dolu);
    ctx.restore();
    for (i = 0; i < SAYFA; i++) { var a = PI / 2 + (2 - i) * 0.4, R = r * 1.42; yildiz(ctx, cx + Math.cos(a) * R, cy + Math.sin(a) * R * 1.02, k * (i < n ? 0.085 : 0.07), 0, i >= n); }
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
      if (ic.ekran === 'raf' && ic.onceki === 'baslik' && rafVar()) return rafDokun(tur, x, y, id);
      if (kapilarVar() && ic.onceki === 'baslik' && ((ic.ekran === 'baslik' && !ic.gec && z - hedefZaman < 0.5) || ic.kapiId === id)) return kapilarDokun(tur, x, y, id);
      if (ic.kay && ic.kay.id === id) return kaydirOlay(tur, x, y, id, z);
      if (tur === 'bas') {
        var tb = tuvalBoyu();
        if (ic.gec || (tb && y < 24 * dpr(tb.w))) { yutulan[id] = true; return true; }   // oda kapısı açılırken ve ekranın en üst şeridinde dokunuş yok
        if (z - hedefZaman > 0.5) return false;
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
  A.odaRozet = odaRozet; A.odaAd = odaAd;   // ortak kullanım: (ctx, oda, x, y, r, aci, soluk)
  A.menuBolum = function () { return ic.ekran === 'secim' ? ic.sayfa * SAYFA + 1 : 0; };   // menüde açık olan odanın ilk bölümü (arka plan ona uyar)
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
