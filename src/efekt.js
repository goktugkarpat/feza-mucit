/* Mucit Feza — EFEKT: parçacık efektleri ve kazanma kutlaması. Sözleşme: SPEC.md
   patlat(tur,x,y,veri) tur: 'toz','kivilcim','su','yapis','yildiz','konfeti','hoppala'
   guncelle(dt) · ciz(ctx) sahne uzayı · cizEkran(ctx,ew,eh,zaman) ekran uzayı · kutla() · sifirla() · iz(p) top izi
   Kurallar: ≤ 300 parçacık, titremesiz (tohumlu sayı, kare başına rastgele yok), yanıp sönme ve sarsıntı yok. */
(function (global) {
  'use strict';
  var MF = global.MF || { rnd: function (s) { s = s || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }, hata: function () {} };
  var SAHNE_SINIR = 190, EKRAN_SINIR = 110;          // toplam ≤ 300
  var TAU = Math.PI * 2;
  var parcaciklar = [];       // sahne uzayı
  var ekranP = [];            // kutlama konfetisi (ekran uzayı, 0..1 göreli koordinat)
  var tohum = 7;
  var izler = {};             // p.id → [{x,y}]
  var kutlaBas = -1, kutlaSon = 0, ekranSonZaman = 0;
  var KUTLA_SURE = 2.0;

  function hata(e) { try { MF.hata('efekt', e); } catch (x) {} }
  function simdi() { return (global.performance && performance.now) ? performance.now() / 1000 : Date.now() / 1000; }

  // ---------- önbellek resimleri (yumuşak daire, pırıltı) ----------
  var resimler = {};
  function tuval(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function yumusak(renk) {           // yumuşak kenarlı daire (toz, ışıltı)
    var k = 'y' + renk; if (resimler[k]) return resimler[k];
    var c = tuval(64, 64), g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, renk); gr.addColorStop(0.45, renk); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    // renk 'rgb(...)' olmalı; saydam son durak için aynı rengin saydamını kullan
    g.globalCompositeOperation = 'destination-in';
    var m = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.5, 'rgba(0,0,0,0.75)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = m; g.fillRect(0, 0, 64, 64);
    return (resimler[k] = c);
  }
  function piriltiResmi(renk) {      // 4 kollu yumuşak pırıltı
    var k = 'p' + renk; if (resimler[k]) return resimler[k];
    var c = tuval(64, 64), g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 20);
    gr.addColorStop(0, 'rgba(255,255,240,0.9)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.fillStyle = renk; g.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4, r = (i % 2 === 0) ? 30 : 6;
      g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
    }
    g.closePath(); g.fill();
    g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(32, 32, 5, 0, TAU); g.fill();
    return (resimler[k] = c);
  }

  // ---------- şekiller ----------
  function yildizYolu(ctx, r, ic) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 === 0) ? r : r * (ic || 0.48);
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
  }
  // ---------- boyalı kutlama takımı (resim/b/k_*.webp); resim gelmeden eski çizim durur ----------
  function kr(ad) { return global.BT ? BT.al(ad) : null; }
  function bas(ctx, ad, x, y, w, aci, a, sx, sy) {   // ortası (x,y), genişliği w
    var i = kr(ad); if (!i) return false; if (a <= 0.01 || w <= 0) return true;
    var h = w * i.naturalHeight / i.naturalWidth;
    ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.translate(x, y); if (aci) ctx.rotate(aci); if (sx || sy) ctx.scale(sx || 1, sy || 1);
    ctx.drawImage(i, -w / 2, -h / 2, w, h); ctx.restore(); return true;
  }
  var K_ON = ['loko', 'vagon1', 'vagon2', 'vagon3', 'teker', 'duman', 'kopru', 'yildiz', 'yildiz_p', 'yildiz_m', 'petek', 'ari', 'balik', 'balik_mavi', 'balik_pembe', 'balik_yesil', 'cicek', 'cicek_sari', 'cicek_mor', 'cicek_turuncu', 'cicek_mavi', 'cicek_krem',
    'kelebek', 'kelebek_sari', 'kelebek_mavi', 'kelebek_pembe', 'kelebek_mor', 'yaprak', 'yaprak_sari', 'yaprak_kirmizi', 'yaprak2', 'kabarcik', 'kar', 'bulut', 'tekne', 'ayibalon', 'ayibalon_t', 'ayibalon_y', 'kedibalon', 'kedibalon_m', 'ucurtma', 'havai', 'havai_m', 'havai_p', 'roket',
    'balon', 'balon_mavi', 'balon_sari', 'balon_yesil', 'balon_mor', 'balon_pembe', 'guguk', 'kusbas', 'kagitucak', 'robot', 'flama', 'flama_mavi', 'flama_sari', 'flama_yesil', 'ordek', 'yavru', 'kupa', 'madalya'];
  function onYukle() { if (onYukle.oldu || !global.BT) return; onYukle.oldu = 1; var i = 0; (function bir() { for (var j = 0; j < 4 && i < K_ON.length; j++) kr('k_' + K_ON[i++]); if (i < K_ON.length) setTimeout(bir, 120); })(); }   // azar azar, oyun başlarken takılmasın
  // eski çizim adı → [resim, genişlik / yarıçap, yön]
  var KRES = { petek: ['k_petek', 1.76], ari: ['k_ari', 2.5, -1], tekne: ['k_tekne', 2.2], kabarcik: ['k_kabarcik', 2], kar: ['k_kar', 2.1], bulut: ['k_bulut', 2.7], puf: ['k_duman', 2.2], teker: ['k_teker', 2],
    balikturuncu: ['k_balik', 2.4, -1], balikkirmizi: ['k_balik', 2.4, -1], balikturkuaz: ['k_balik_yesil', 2.4, -1], balikyesil: ['k_balik_yesil', 2.4, -1], balikmavi: ['k_balik_mavi', 2.4, -1], balikpembe: ['k_balik_pembe', 2.4, -1],
    cicekpembe: ['k_cicek', 2.1], ciceksari: ['k_cicek_sari', 2.1], cicekmor: ['k_cicek_mor', 2.1], cicekturuncu: ['k_cicek_turuncu', 2.1], cicekmavi: ['k_cicek_mavi', 2.1], cicekkrem: ['k_cicek_krem', 2.1],
    yaprakyesil: ['k_yaprak2', 2.2], yaprakturuncu: ['k_yaprak', 2.2], yapraksari: ['k_yaprak_sari', 2.2], yaprakkirmizi: ['k_yaprak_kirmizi', 2.2],
    ubalonkirmizikrem: ['k_ayibalon', 1.95], ubalonturkuazsari: ['k_ayibalon_t', 1.95], ubalonmorpembe: ['k_kedibalon', 1.95], ubalonturuncumavi: ['k_kedibalon_m', 1.95], ubalonyesilkrem: ['k_ayibalon_y', 1.95] };
  var KELEBEK = { sari: 'k_kelebek_sari', mavi: 'k_kelebek_mavi', pembe: 'k_kelebek_pembe', mor: 'k_kelebek_mor', turuncu: 'k_kelebek', krem: 'k_kelebek_sari' };

  // Konfeti: parlak folyo parçaları. tip 0 kâğıt, 1 pul, 2 kıvrık kurdele; dönerken arkası koyu görünür
  function konfetiCiz(ctx, x, y, r, aci, renk, tip, d, a) {
    var on = d >= 0, k = 'kf' + tip + renk + (on ? '' : 'a'), im = resimler[k];
    if (!im) {
      im = resimler[k] = tuval(72, 72); var g = im.getContext('2d'); g.translate(36, 36); g.lineCap = 'round'; g.lineJoin = 'round';
      if (tip === 2) {
        g.beginPath(); for (var i = 0; i <= 24; i++) { var u = i / 24; g.lineTo(-28 + u * 56, Math.sin(u * 9.4) * 9); }
        g.lineWidth = 11; g.strokeStyle = 'rgba(70,30,10,0.35)'; g.stroke(); g.lineWidth = 8.5; g.strokeStyle = renk; g.stroke();
        for (i = 0; i < 24; i++) { u = i / 24; var e = Math.cos(u * 9.4); g.beginPath(); g.moveTo(-28 + u * 56, Math.sin(u * 9.4) * 9); g.lineTo(-28 + (u + 1 / 24) * 56, Math.sin((u + 1 / 24) * 9.4) * 9); g.lineWidth = 8.5; g.strokeStyle = e > 0 ? 'rgba(255,255,255,' + (0.5 * e) + ')' : 'rgba(60,10,20,' + (-0.38 * e) + ')'; g.stroke(); }
      } else {
        g.beginPath(); if (tip === 1) g.arc(0, 0, 19, 0, TAU); else { g.moveTo(-21, -13); g.quadraticCurveTo(0, -18, 21, -12); g.lineTo(20, 13); g.quadraticCurveTo(0, 8, -21, 13); g.closePath(); }
        g.fillStyle = renk; g.fill(); var q = g.createLinearGradient(-18, -16, 18, 16);
        if (on) { q.addColorStop(0, 'rgba(255,255,255,0.75)'); q.addColorStop(0.35, 'rgba(255,255,255,0.06)'); q.addColorStop(0.55, 'rgba(255,255,255,0.4)'); q.addColorStop(1, 'rgba(70,15,10,0.38)'); } else { q.addColorStop(0, 'rgba(70,20,20,0.2)'); q.addColorStop(1, 'rgba(60,10,20,0.5)'); }
        g.fillStyle = q; g.fill(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(80,35,10,0.4)'; g.stroke();
      }
    }
    var w = r * (tip === 2 ? 2.5 : tip ? 1.35 : 1.75), s = tip === 2 ? 0.62 + 0.38 * Math.abs(d) : Math.max(0.1, Math.abs(d));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(aci); ctx.scale(tip === 2 ? 1 : s, tip === 2 ? s : 1); ctx.drawImage(im, -w / 2, -w / 2, w, w); ctx.restore();
  }
  // Saten kurdele: noktalar arasında ışık alıp gölgeye dönen şerit
  function saten(ctx, f, n, w, renk, a) {
    var i, p = [], o; for (i = 0; i <= n; i++) p.push(f(i / n));
    ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); for (i = 0; i <= n; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.lineWidth = w * 1.35; ctx.strokeStyle = 'rgba(60,20,20,0.35)'; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = renk; ctx.stroke();
    ctx.lineCap = 'butt';
    for (i = 0; i < n; i++) { o = Math.sin(Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]) * 2); if (Math.abs(o) < 0.05) continue; ctx.beginPath(); ctx.moveTo(p[i][0], p[i][1]); ctx.lineTo(p[i + 1][0], p[i + 1][1]); ctx.strokeStyle = o > 0 ? 'rgba(255,255,255,' + (0.5 * o).toFixed(2) + ')' : 'rgba(70,5,30,' + (-0.35 * o).toFixed(2) + ')'; ctx.stroke(); }
    ctx.restore();
  }
  function fiyonk(ctx, x, y, r, aci, renk, a) {
    var k = 'fy' + renk, im = resimler[k];
    if (!im) {
      im = resimler[k] = tuval(80, 80); var g = im.getContext('2d'); g.translate(40, 40); g.lineJoin = 'round';
      [-1, 1].forEach(function (d) { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(d * 12, -20, d * 34, -24, d * 34, -6); g.bezierCurveTo(d * 36, 14, d * 14, 18, 0, 0); g.closePath(); g.fillStyle = renk; g.fill(); var q = g.createLinearGradient(0, -20, d * 14, 18); q.addColorStop(0, 'rgba(255,255,255,0.6)'); q.addColorStop(0.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(60,5,20,0.45)'); g.fillStyle = q; g.fill(); g.lineWidth = 3; g.strokeStyle = '#4a2412'; g.stroke(); });
      g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fillStyle = renk; g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill(); g.stroke();
    }
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(aci); ctx.drawImage(im, -r, -r, r * 2, r * 2); ctx.restore();
  }
  // Boyalı oyuncak tren. x: lokomotifin ortası, yol(x): rayın üstü, b: lokomotif boyu, n: vagon, hiz: birim/sn, t: süre. Resimler hazır değilse false.
  var VAGON = [['k_vagon1', 833, 573, [240, 652], 480, 92], ['k_vagon2', 876, 605, [263, 690], 499, 103], ['k_vagon3', 853, 607, [243, 656], 512, 94]];
  function trenHazir() { return !!(kr('k_loko') && kr('k_teker') && kr('k_duman') && kr('k_kopru') && kr('k_vagon1') && kr('k_vagon2') && kr('k_vagon3')); }
  function trenCiz(c, x, yol, b, n, hiz, t, a) {
    if (!trenHazir()) return false;
    function arac(ad, W, H, w, cx, tek, ty, tr, no) {
      var k = w / W, y0 = yol(cx - w * 0.3), y1 = yol(cx + w * 0.3), sal = Math.sin(cx / b * 9 + no) * H * 0.004, j;
      c.save(); c.globalAlpha = a; c.translate(cx, (y0 + y1) / 2); c.rotate(Math.atan2(y1 - y0, w * 0.6)); c.scale(k, k); c.translate(-W / 2, -(ty + tr));
      c.drawImage(kr(ad), 0, sal, W, H);
      for (j = 0; j < tek.length; j++) { c.save(); c.translate(tek[j], ty); c.rotate(cx / (tr * k) + j * 0.4); c.drawImage(kr('k_teker'), -tr, -tr, tr * 2, tr * 2); c.restore(); }
      if (!no) {   // biyel kolu: tekerleklerle birlikte döner
        var q = cx / (tr * k), dx = Math.cos(q) * 40, dy = Math.sin(q) * 40, g = c.createLinearGradient(0, ty + dy - 13, 0, ty + dy + 13); g.addColorStop(0, '#fff0b4'); g.addColorStop(0.45, '#d9a23c'); g.addColorStop(1, '#7d4c14');
        c.lineCap = 'round'; c.beginPath(); c.moveTo(tek[0] + dx, ty + dy); c.lineTo(tek[2] + dx, ty + dy); c.lineWidth = 27; c.strokeStyle = '#43230f'; c.stroke(); c.lineWidth = 19; c.strokeStyle = g; c.stroke();
        tek.forEach(function (u) { c.beginPath(); c.arc(u + dx, ty + dy, 17, 0, TAU); c.fillStyle = '#43230f'; c.fill(); c.beginPath(); c.arc(u + dx, ty + dy, 12.5, 0, TAU); c.fillStyle = '#e9b84e'; c.fill(); c.beginPath(); c.arc(u + dx - 3.5, ty + dy - 4, 4.5, 0, TAU); c.fillStyle = '#fff6cf'; c.fill(); });
      }
      c.restore();
    }
    var w = b * 0.68, i, v;
    for (i = n; i >= 1; i--) { v = VAGON[(i - 1) % 3]; arac(v[0], v[1], v[2], w, x - b * 0.5 - w * (i - 0.5) + b * 0.025 * i, v[3], v[4], v[5], i); }
    var sn = 9, om = 2.1, j0 = Math.floor(t * sn);   // duman: çıktığı yerde kalır, büyüyerek yükselir
    for (i = Math.ceil(om * sn); i >= 0; i--) {
      var j = j0 - i, yas = t - j / sn; if (j < 0 || yas > om) continue; var u = yas / om, px = x - hiz * yas + b * 0.255, h = Math.sin(j * 12.9) * 0.5;
      bas(c, 'k_duman', px + b * 0.1 * h * u, yol(px) - b * (0.66 + 0.24 * easeOut(u * 0.8)), b * (0.16 + 0.32 * easeOut(u)), h * 0.5 + yas * 0.12, a * Math.min(1, yas * 9) * Math.pow(1 - u, 1.1) * 0.95, j % 2 ? 1 : -1, 0.86 + 0.14 * Math.cos(j * 5));
    }
    arac('k_loko', 903, 577, b, x, [182, 397, 596], 473, 98, 0);
    return true;
  }
  function kopruCiz(c, x0, x1, yol, kal, a) {   // kavisli yolda dilim dilim döşenen boyalı köprü; kal: köprü kalınlığı
    var im = kr('k_kopru'); if (!im) return false; var W = im.naturalWidth, H = im.naturalHeight, tw = Math.max(kal * W / H, (x1 - x0) * (kal * W / H > (x1 - x0) * 0.7 ? 1 : 0)), N = 60, d = tw / N, i = 0, x;
    c.save(); c.globalAlpha = a; c.beginPath(); c.rect(x0, -1e5, x1 - x0, 2e5); c.clip();
    for (x = x0; x < x1; x += d, i++) c.drawImage(im, (i % N) * W / N, 0, W / N, H, x, yol(x + d / 2) - kal * KOPRU_UST, d + 0.8, kal);
    c.restore(); return true;
  }
  var KOPRU_UST = 0.07;
  function yildizCiz(ctx, x, y, r, aci, renk, a) {
    if (r <= 0 || a <= 0) return;
    if (bas(ctx, renk === '#d6e8ff' ? 'k_yildiz_m' : renk === '#ffd8f0' ? 'k_yildiz_p' : 'k_yildiz', x, y, r * 2.3, aci, a)) return;
    var k = 'ys' + renk, im = resimler[k];
    if (!im) {                         // bir kez çizilir: koyu kontur, emaye parlaklık, iç ışık çizgisi
      im = resimler[k] = tuval(128, 128); var g = im.getContext('2d'); g.translate(64, 64); g.lineJoin = 'round';
      yildizYolu(g, 50, 0.52); g.lineWidth = 15; g.strokeStyle = '#6a3d10'; g.stroke(); g.fillStyle = renk; g.fill();
      var q = g.createLinearGradient(-20, -46, 22, 46); q.addColorStop(0, 'rgba(255,255,255,0.75)'); q.addColorStop(0.42, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(120,50,0,0.45)'); g.fillStyle = q; g.fill();
      yildizYolu(g, 39, 0.54); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.6)'; g.stroke();
      g.beginPath(); g.ellipse(-12, -15, 11, 6, -0.7, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.92)'; g.fill();
    }
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(aci); var b = r * 1.28; ctx.drawImage(im, -b, -b, b * 2, b * 2); ctx.restore();
  }

  var KONFETI_RENK = ['#e8574a', '#f2b33d', '#4fb06b', '#3f8fd9', '#b067c9', '#f07fae', '#3cc1c1'];

  // ---------- ekleme ----------
  function ekle(liste, sinir, o) {
    if (liste.length >= sinir) {      // en yaşlıyı çıkar (en çok yaşamış olanı)
      var en = 0, enDeger = -1;
      for (var i = 0; i < liste.length; i++) { var d = liste[i].t / liste[i].om; if (d > enDeger) { enDeger = d; en = i; } }
      liste.splice(en, 1);
    }
    liste.push(o);
  }
  function P(o) {                      // varsayılanlar
    o.t = 0; o.vx = o.vx || 0; o.vy = o.vy || 0; o.g = o.g || 0; o.surt = o.surt == null ? 1 : o.surt;
    o.aci = o.aci || 0; o.don = o.don || 0; o.om = o.om || 1; return o;
  }

  // ---------- rüzgâr ve talaş (seyreltmeli) ----------
  var efektZaman = 0;           // guncelle(dt) ile ilerleyen zaman (seyreltme bununla)
  var kaynaklar = {};          // anahtar → {son, cizgi, yaprak}
  var RUZGAR_SINIR = 40;       // sahnedeki rüzgâr parçacığı üst sınırı (SAHNE_SINIR içinde)
  function yonAci(veri) {
    if (veri.aci != null && isFinite(veri.aci)) return +veri.aci;
    var y = veri.yon;
    if (y == null || y === 1 || y === 'sag') return 0;
    if (y === -1 || y === 'sol') return Math.PI;
    if (y === 'yukari') return -Math.PI / 2;
    if (y === 'asagi') return Math.PI / 2;
    if (typeof y === 'object' && isFinite(y.x) && isFinite(y.y) && (y.x || y.y)) return Math.atan2(y.y, y.x);
    return isFinite(y) ? +y : 0;
  }
  function kaynakAl(onek, x, y, kare) {
    var k = onek + ((x / kare) | 0) + ',' + ((y / kare) | 0), t = efektZaman;
    var o = kaynaklar[k];
    if (!o) { o = kaynaklar[k] = { son: t - 0.1, cizgi: 0.6, yaprak: 0.5 }; }
    var dt = Math.min(0.12, Math.max(0, t - o.son)); o.son = t;
    return { o: o, dt: dt };
  }
  function turSay(a, b) { var n = 0; for (var i = 0; i < parcaciklar.length; i++) { var q = parcaciklar[i].tur; if (q === a || q === b) n++; } return n; }
  function ruzgar(x, y, veri) {
    var w = Math.max(80, +veri.w || 300), h = Math.max(40, +veri.h || 140);
    var aci = yonAci(veri), dx = Math.cos(aci), dy = Math.sin(aci), nx = -dy, ny = dx;
    var k = kaynakAl('r', x, y, 30), o = k.o;
    o.cizgi += k.dt * 12; o.yaprak += k.dt * 1.4;
    if (o.cizgi < 1 && o.yaprak < 1) return;
    var R = MF.rnd((tohum = (tohum * 31 + 11) >>> 0));
    var var_ = turSay('ruzgarCizgi', 'yaprak');
    while (o.cizgi >= 1) {
      o.cizgi -= 1; if (var_ >= RUZGAR_SINIR) continue; var_++;
      var uz = 45 + R() * 50, s0 = w * (0.1 + R() * 0.15) + uz, l = (R() - 0.5) * h * 0.8, hz = w * (0.9 + R() * 0.35);
      ekle(parcaciklar, SAHNE_SINIR, P({ tur: 'ruzgarCizgi', x: x + dx * s0 + nx * l, y: y + dy * s0 + ny * l, vx: dx * hz, vy: dy * hz,
        surt: 0, dx: dx, dy: dy, uz: uz, gen: 4 + R() * 6, faz: R() * TAU, kalin: 3 + R() * 2.5, om: 0.5 + R() * 0.2 }));
    }
    while (o.yaprak >= 1) {
      o.yaprak -= 1; if (var_ >= RUZGAR_SINIR) continue; var_++;
      var s1 = w * (0.05 + R() * 0.15), l1 = (R() - 0.5) * h * 0.6, hz1 = w * (0.75 + R() * 0.35);
      var sekil = R() < 0.5 ? 0 : 1;   // 0 yaprak, 1 talaş kıvrımı
      ekle(parcaciklar, SAHNE_SINIR, P({ tur: 'yaprak', x: x + dx * s1 + nx * l1, y: y + dy * s1 + ny * l1, vx: dx * hz1, vy: dy * hz1 - 10,
        g: 40, surt: 0.35, dx: dx, dy: dy, nx: nx, ny: ny, faz: R() * TAU, don: (R() < 0.5 ? -1 : 1) * (3 + R() * 3), aci: R() * TAU,
        r: 9 + R() * 5, sekil: sekil, renk: sekil ? (R() < 0.5 ? '#f0cf8f' : '#e2b56c') : (R() < 0.5 ? '#8fb04a' : '#d9973a'), om: 1.1 + R() * 0.4 }));
    }
  }
  function talas(x, y, veri, guc) {
    var k = kaynakAl('t', x, y, 50);
    if (k.o.sonPuf != null && efektZaman - k.o.sonPuf < 0.18) return;   // kayarken her kare çağrılırsa seyrelt
    k.o.sonPuf = efektZaman;
    var R = MF.rnd((tohum = (tohum * 31 + 5) >>> 0) + ((x * 7 + y * 3) | 0));
    var n = Math.round(4 + 4 * guc), i, a, h;
    for (i = 0; i < n; i++) {
      a = -Math.PI / 2 + (R() - 0.5) * 3.0; h = (60 + R() * 90) * guc;
      ekle(parcaciklar, SAHNE_SINIR, P({ tur: 'toz', x: x + (R() - 0.5) * 40, y: y + (R() - 0.5) * 6, vx: Math.cos(a) * h * 1.5, vy: Math.sin(a) * h * 0.5,
        surt: 2.8, g: -8, r: 9 + R() * 9 * guc, buyu: 1.9 + R(), om: 0.6 + R() * 0.5, renk: R() < 0.6 ? 'rgb(240,214,165)' : 'rgb(205,160,102)' }));
    }
    n = Math.round(3 + 3 * guc);
    for (i = 0; i < n; i++) {
      a = -Math.PI / 2 + (R() - 0.5) * 2.0; h = (200 + R() * 150) * guc;
      ekle(parcaciklar, SAHNE_SINIR, P({ tur: 'talasParca', x: x + (R() - 0.5) * 30, y: y - 6, vx: Math.cos(a) * h, vy: Math.sin(a) * h, g: 1100, surt: 1.4,
        r: 7 + R() * 5, don: (R() - 0.5) * 14, aci: R() * TAU, om: 0.5 + R() * 0.2, renk: R() < 0.5 ? '#f3d49a' : '#dcae68' }));
    }
  }

  function patlat(tur, x, y, veri) {
    try {
      veri = veri || {};
      if (!isFinite(x) || !isFinite(y)) return;
      var guc = veri.guc == null ? 1 : Math.max(0.3, Math.min(2, +veri.guc || 1));
      var R = MF.rnd((tohum = (tohum * 31 + 17) >>> 0) + ((x * 13 + y * 7) | 0));
      var i, a, h, n;
      var ekleS = function (o) { ekle(parcaciklar, SAHNE_SINIR, P(o)); };
      switch (tur) {
        case 'toz':   // ahşap tozu: yumuşak bal rengi bulutçuklar
          n = veri.adet || Math.round(7 + 5 * guc);
          for (i = 0; i < n; i++) {
            a = -Math.PI / 2 + (R() - 0.5) * 2.8; h = (70 + R() * 120) * guc;
            ekleS({ tur: 'toz', x: x + (R() - 0.5) * 16, y: y + (R() - 0.5) * 8, vx: Math.cos(a) * h * 1.3, vy: Math.sin(a) * h * 0.7,
              surt: 2.6, g: -10, r: 10 + R() * 10 * guc, buyu: 1.8 + R(), om: 0.65 + R() * 0.5,
              renk: R() < 0.5 ? 'rgb(236,204,150)' : 'rgb(186,140,88)' });
          }
          break;
        case 'kivilcim':   // pirinç/metal: sıcak altın çizgiler, yumuşak ışıma
          ekleS({ tur: 'isima', x: x, y: y, r: 26 * guc, om: 0.35, renk: 'rgb(255,214,120)' });
          n = veri.adet || Math.round(6 + 5 * guc);
          for (i = 0; i < n; i++) {
            a = R() * TAU; h = (220 + R() * 260) * guc;
            ekleS({ tur: 'kivilcim', x: x, y: y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 80, g: 900, surt: 1.5,
              r: 3 + R() * 2, om: 0.32 + R() * 0.25, renk: R() < 0.5 ? '#ffc23a' : '#ff9a26' });
          }
          break;
        case 'su':   // sıçrayan damlacıklar + küçük halka
          ekleS({ tur: 'halka', x: x, y: y, r: 6, r2: 34 * guc, om: 0.45, renk: '#9fd6f5', kalin: 4, yassi: 0.45 });
          n = veri.adet || Math.round(7 + 5 * guc);
          for (i = 0; i < n; i++) {
            a = -Math.PI / 2 + (R() - 0.5) * 2.2; h = (160 + R() * 220) * guc;
            ekleS({ tur: 'damla', x: x + (R() - 0.5) * 10, y: y, vx: Math.cos(a) * h, vy: Math.sin(a) * h, g: 1300, surt: 0.3,
              r: 4 + R() * 4, om: 0.55 + R() * 0.35 });
          }
          break;
        case 'yapis':   // yuvaya oturdu: genişleyen altın halka + pırıltılar
          var rr = veri.r || 60;
          ekleS({ tur: 'isima', x: x, y: y, r: rr * 1.1, om: 0.5, renk: 'rgb(255,226,150)' });
          ekleS({ tur: 'halka', x: x, y: y, r: rr * 0.5, r2: rr * 1.45, om: 0.55, renk: '#ffd25a', kalin: 7, yassi: 1 });
          ekleS({ tur: 'halka', x: x, y: y, r: rr * 0.3, r2: rr * 1.05, om: 0.45, renk: '#fff4c8', kalin: 4, yassi: 1, gecik: 0.08 });
          n = 7;
          for (i = 0; i < n; i++) {
            a = i / n * TAU + R() * 0.4; h = 120 + R() * 80;
            ekleS({ tur: 'pirilti', x: x + Math.cos(a) * rr * 0.5, y: y + Math.sin(a) * rr * 0.5, vx: Math.cos(a) * h, vy: Math.sin(a) * h,
              surt: 3.5, r: 12 + R() * 8, don: (R() - 0.5) * 3, om: 0.55 + R() * 0.3, renk: '#ffe07a' });
          }
          break;
        case 'yildiz':
          n = veri.adet || Math.round(5 + 3 * guc);
          for (i = 0; i < n; i++) {
            a = -Math.PI / 2 + (i / (n - 1 || 1) - 0.5) * 2.4 + (R() - 0.5) * 0.3; h = (260 + R() * 180) * guc;
            ekleS({ tur: 'yildiz', x: x, y: y, vx: Math.cos(a) * h, vy: Math.sin(a) * h, g: 700, surt: 0.8,
              r: 13 + R() * 9, don: (R() - 0.5) * 6, om: 0.9 + R() * 0.4, renk: R() < 0.7 ? '#ffd23f' : '#ffb63f' });
          }
          ekleS({ tur: 'isima', x: x, y: y, r: 44 * guc, om: 0.4, renk: 'rgb(255,230,140)' });
          break;
        case 'konfeti':
          n = veri.adet || Math.round(22 * guc);
          for (i = 0; i < n; i++) {
            a = -Math.PI / 2 + (R() - 0.5) * 1.9; h = (330 + R() * 330) * guc;
            ekleS({ tur: 'konfeti', x: x, y: y, vx: Math.cos(a) * h, vy: Math.sin(a) * h, g: 520, surt: 1.6,
              r: 11 + R() * 7, don: (R() - 0.5) * 10, faz: R() * TAU, om: 1.6 + R() * 0.8, renk: KONFETI_RENK[(R() * KONFETI_RENK.length) | 0] });
          }
          break;
        case 'hoppala':   // sevimli, yumuşak "hop!": pastel puf bulutçuğu + yavaşça yukarı süzülen pırıltılar (ceza/sersemlik hissi yok)
          var s = veri.r ? veri.r / 50 : 1;
          ekleS({ tur: 'isima', x: x, y: y, r: 34 * s, om: 1.0, renk: 'rgb(255,232,190)' });
          for (i = 0; i < 6; i++) {
            a = i / 6 * TAU + R() * 0.5; h = 30 + R() * 30;
            ekleS({ tur: 'puf', x: x + Math.cos(a) * 16 * s, y: y + Math.sin(a) * 10 * s, vx: Math.cos(a) * h * s, vy: Math.sin(a) * h * 0.5 * s - 25,
              surt: 2.4, r: (15 + R() * 10) * s, buyu: 0.9, om: 0.9 + R() * 0.25 });
          }
          var HOP_RENK = ['#fff2a0', '#ffd6f0', '#d6f1ff', '#e3fad6'];
          for (i = 0; i < 6; i++) {
            a = -Math.PI / 2 + (i - 2.5) * 0.42 + (R() - 0.5) * 0.2;
            ekleS({ tur: 'pirilti', x: x + Math.cos(a) * 26 * s, y: y - 10 * s + Math.sin(a) * 14 * s, vx: Math.cos(a) * 60 * s, vy: -80 - R() * 50,
              surt: 1.1, r: (15 + R() * 8) * s, don: (R() - 0.5) * 1.2, om: 1.0 + R() * 0.2, renk: HOP_RENK[i % HOP_RENK.length] });
          }
          break;
        case 'ruzgar':   // pervane önü: yumuşak rüzgâr çizgileri + uçuşan yaprak/talaş (her kare çağrılabilir; kendi içinde seyreltilir)
          ruzgar(x, y, veri);
          break;
        case 'talas':    // kutu düştü/çarptı: talaş tozu + kıvrık talaş parçaları
          talas(x, y, veri, guc);
          break;
        case 'parilti':   // balon/kavanoz hedefe ulaştı: yumuşak, yavaş ışık + yukarı süzülen pırıltılar (patlama yok)
          var pr = veri.r || 60;
          ekleS({ tur: 'isima', x: x, y: y, r: pr * 1.2, om: 1.2, renk: 'rgb(255,236,170)' });
          ekleS({ tur: 'halka', x: x, y: y, r: pr * 0.4, r2: pr * 1.3, om: 0.9, renk: '#fff0b0', kalin: 5, yassi: 1 });
          n = 6;
          for (i = 0; i < n; i++) {
            a = i / n * TAU + R() * 0.5; h = 40 + R() * 40;
            ekleS({ tur: 'pirilti', x: x + Math.cos(a) * pr * 0.6, y: y + Math.sin(a) * pr * 0.6, vx: Math.cos(a) * h * 0.5, vy: -30 - R() * 40,
              surt: 1.2, r: 10 + R() * 8, don: (R() - 0.5) * 1.5, om: 1.1 + R() * 0.5, renk: R() < 0.6 ? '#fff2a0' : '#ffd6f0' });
          }
          break;
        case 'tekerToz':   // araba tekerleği: küçük, seyrek toz bulutçuğu
          ekleS({ tur: 'toz', x: x, y: y, vx: (veri.vx || 0) * -0.25 + (R() - 0.5) * 20, vy: -20 - R() * 25, surt: 3, g: -10,
            r: 7 + R() * 5, buyu: 1.8, om: 0.5 + R() * 0.25, renk: R() < 0.5 ? 'rgb(236,214,170)' : 'rgb(200,165,120)' });
          break;
        case 'bantToz':   // yürüyen bantın üstünde yöne doğru süzülen tek toz zerresi
          ekleS({ tur: 'toz', x: x, y: y, vx: (veri.yon || 1) * (50 + R() * 30), vy: -6 - R() * 8, surt: 0.6, g: 0,
            r: 4 + R() * 3, buyu: 1.3, om: 0.9 + R() * 0.4, renk: 'rgb(240,222,180)' });
          break;
        default:
          return;
      }
    } catch (e) { hata(e); }
  }

  // ---------- yeni parçalar için kendiliğinden küçük efektler (seyrek, sınırlı) ----------
  var izleZ = 0;
  function parcaIzle(dt) {
    izleZ += dt; if (izleZ < 0.1) return;
    var adimZ = izleZ; izleZ = 0;
    var O = global.OYUN;
    if (!O || typeof O.durum !== 'function' || O.durum() !== 'calis' || typeof O.parcalar !== 'function') return;
    if (parcaciklar.length > SAHNE_SINIR * 0.7) return;
    var L = O.parcalar() || [];
    for (var i = 0; i < L.length; i++) {
      var p = L[i]; if (!p || !p.govdeler || !p.govdeler.length) continue;
      var d = p._ef || (p._ef = { t: 0 }); d.t += adimZ;
      if (p.tip === 'araba') {
        if (d.t < 0.22) continue;
        for (var k = 0; k < p.govdeler.length; k++) {
          var t = p.govdeler[k]; if (!t || !t.arabaTeker || !t.velocity) continue;
          var vx = t.velocity.x, vy = t.velocity.y;
          if (Math.abs(vx) > 3 && Math.abs(vy) < 1.2) { d.t = 0; patlat('tekerToz', t.position.x, t.position.y + (t.circleRadius || 20) - 2, { vx: vx * 60 }); break; }
        }
      } else if (p.tip === 'bant') {
        if (d.t < 0.45) continue; d.t = 0;
        var w = (p.ozellik && p.ozellik.w) || 320, yon = p.ayna === -1 ? -1 : 1, aci = (p.aci || 0) * yon;
        var u = ((d.n = (d.n || 0) + 1) * 0.37) % 1, ox = (u - 0.5) * w * 0.8;
        patlat('bantToz', p.x + Math.cos(aci) * ox + Math.sin(aci) * 24, p.y + Math.sin(aci) * ox - Math.cos(aci) * 24, { yon: yon });
      }
    }
  }
  function hedefParilti(veri) {
    try {
      var h = veri && veri.p; if (!h) return;
      var O = global.OYUN, L = O && typeof O.parcalar === 'function' ? O.parcalar() || [] : [];
      var balonVar = false;
      for (var i = 0; i < L.length; i++) {
        var b = L[i]; if (!b || b.tip !== 'balon' || !b.govdeler || !b.govdeler[0]) continue;
        var q = b.govdeler[0].position, dx = q.x - h.x, dy = q.y - h.y;
        if (dx * dx + dy * dy < 260 * 260) { balonVar = true; patlat('parilti', q.x, q.y, { r: 55 }); }
      }
      if (h.tip === 'yildiz_kavanoz' && !balonVar) patlat('parilti', h.x, h.y, { r: 70 });
    } catch (e) { hata(e); }
  }

  // ---------- güncelle ----------
  function adim(liste, dt) {
    for (var i = liste.length - 1; i >= 0; i--) {
      var o = liste[i];
      o.t += dt;
      if (o.t >= o.om) { liste.splice(i, 1); continue; }
      if (o.surt) { var k = Math.exp(-o.surt * dt); o.vx *= k; o.vy *= k; }
      o.vy += o.g * dt;
      o.x += o.vx * dt; o.y += o.vy * dt;
      o.aci += o.don * dt;
    }
  }
  function guncelle(dt) {
    try {
      dt = +dt || 0;
      if (dt > 0.5) dt = dt / 1000;      // ms gelirse saniyeye çevir
      if (dt <= 0) return;
      if (dt > 0.05) dt = 0.05;
      efektZaman += dt;
      adim(parcaciklar, dt);
      parcaIzle(dt);
    } catch (e) { hata(e); }
  }

  // ---------- sahne çizimi ----------
  function ciz(ctx) {
    try {
      if (!parcaciklar.length) return;
      ctx.save();
      for (var i = 0; i < parcaciklar.length; i++) {
        var o = parcaciklar[i], u = o.t / o.om, a, r, j;
        switch (o.tur) {
          case 'toz':
            a = (1 - u) * (1 - u) * 0.9 * Math.min(1, o.t * 12);
            r = o.r * (1 + (o.buyu - 1) * easeOut(u));
            ctx.globalAlpha = a; ctx.drawImage(yumusak(o.renk), o.x - r, o.y - r, r * 2, r * 2);
            break;
          case 'isima':
            a = (1 - u); a = a * a * 0.8; r = o.r * (0.8 + 0.5 * easeOut(u));
            ctx.globalAlpha = a; ctx.drawImage(yumusak(o.renk), o.x - r * 1.6, o.y - r * 1.6, r * 3.2, r * 3.2);
            break;
          case 'kivilcim':
            a = 1 - u; ctx.globalAlpha = a;
            var hz = Math.sqrt(o.vx * o.vx + o.vy * o.vy) || 1, uz = Math.min(22, hz * 0.04 + 3);
            ctx.strokeStyle = o.renk; ctx.lineCap = 'round'; ctx.lineWidth = o.r * (1 - u * 0.5) * 1.7;
            ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x - o.vx / hz * uz, o.y - o.vy / hz * uz); ctx.stroke();
            ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 0.6, 0, TAU); ctx.fill();
            break;
          case 'halka':
            var t2 = o.t - (o.gecik || 0); if (t2 < 0) break;
            var u2 = Math.min(1, t2 / (o.om - (o.gecik || 0)));
            r = o.r + (o.r2 - o.r) * easeOut(u2); a = (1 - u2) * 0.9;
            ctx.globalAlpha = a; ctx.strokeStyle = o.renk; ctx.lineWidth = o.kalin * (1 - u2 * 0.6);
            ctx.beginPath(); ctx.ellipse(o.x, o.y, r, r * o.yassi, 0, 0, TAU); ctx.stroke();
            break;
          case 'damla':
            a = u < 0.7 ? 1 : (1 - u) / 0.3; ctx.globalAlpha = a * 0.95;
            var va = Math.atan2(o.vy, o.vx), sp = Math.min(1.8, 1 + Math.sqrt(o.vx * o.vx + o.vy * o.vy) / 600);
            ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(va);
            ctx.fillStyle = '#4fa8e0'; ctx.strokeStyle = '#2a6f9e'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.ellipse(0, 0, o.r * sp, o.r, 0, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(o.r * 0.25 * sp, -o.r * 0.35, o.r * 0.32, 0, TAU); ctx.fill();
            ctx.restore();
            break;
          case 'pirilti':
            a = Math.sin(Math.min(1, u) * Math.PI); r = o.r * (0.6 + 0.6 * a);
            ctx.save(); ctx.globalAlpha = a; ctx.translate(o.x, o.y); ctx.rotate(o.aci);
            ctx.drawImage(piriltiResmi(o.renk), -r, -r, r * 2, r * 2); ctx.restore();
            break;
          case 'yildiz':
            a = u < 0.75 ? 1 : (1 - u) / 0.25; r = o.r * Math.min(1, 0.4 + o.t * 6);
            yildizCiz(ctx, o.x, o.y, r, o.aci, o.renk, a);
            break;
          case 'konfeti':
            a = u < 0.8 ? 1 : (1 - u) / 0.2; ctx.globalAlpha = a;
            var sal = Math.cos(o.faz + o.t * 9);           // dönerken genişlik değişir (kâğıt hissi)
            konfetiCiz(ctx, o.x + Math.sin(o.faz + o.t * 4) * 6, o.y, o.r, o.aci, o.renk, o.faz > 5 ? 2 : o.faz < 1.2 ? 1 : 0, sal, a);
            break;
          case 'puf':
            a = u < 0.15 ? u / 0.15 : (1 - u) / 0.85; a = a * 0.95;
            r = o.r * (0.7 + 0.6 * easeOut(Math.min(1, u * 1.6)));
            if (bas(ctx, 'k_duman', o.x, o.y, r * 2.3, o.aci || 0, a)) break;
            ctx.globalAlpha = a;
            ctx.fillStyle = '#ecd3b4'; ctx.beginPath(); ctx.arc(o.x, o.y + r * 0.12, r, 0, TAU); ctx.fill();
            ctx.fillStyle = '#fff6ea'; ctx.beginPath(); ctx.arc(o.x, o.y, r * 0.95, 0, TAU); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(o.x - r * 0.3, o.y - r * 0.3, r * 0.35, 0, TAU); ctx.fill();
            break;
          case 'ruzgarCizgi':   // akan yumuşak dalgalı çizgi
            a = Math.sin(Math.min(1, u) * Math.PI); a = a * 0.7;
            if (a < 0.01) break;
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath();
            for (j = 0; j <= 6; j++) {
              var sj = j / 6 * o.uz, dal = Math.sin(o.faz + o.t * 7 - j * 0.7) * o.gen * (0.4 + j / 10);
              var px_ = o.x - o.dx * sj - o.dy * dal, py_ = o.y - o.dy * sj + o.dx * dal;
              if (j === 0) ctx.moveTo(px_, py_); else ctx.lineTo(px_, py_);
            }
            ctx.globalAlpha = a * 0.45; ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = o.kalin + 2.5; ctx.stroke();   // ince koyu kenar: açık panoda da görünsün
            ctx.globalAlpha = a; ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = o.kalin; ctx.stroke();
            break;
          case 'yaprak':
            a = u < 0.15 ? u / 0.15 : (u > 0.75 ? (1 - u) / 0.25 : 1);
            var sal_ = Math.sin(o.faz + o.t * 5) * 10;
            ctx.save(); ctx.globalAlpha = a; ctx.translate(o.x + o.nx * sal_, o.y + o.ny * sal_); ctx.rotate(o.aci);
            ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(o.faz + o.t * 4)));
            if (o.sekil) {   // kıvrık talaş şeridi
              ctx.strokeStyle = '#a8763a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
              ctx.beginPath(); ctx.arc(0, 0, o.r * 0.7, 0.3, 4.6); ctx.stroke();
              ctx.strokeStyle = o.renk; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.arc(0, 0, o.r * 0.7, 0.3, 4.6); ctx.stroke();
            } else if (bas(ctx, 'k_yaprak2', 0, 0, o.r * 2.2, 0.8, a)) { /* boyalı yaprak */ } else {         // yaprak
              ctx.fillStyle = o.renk; ctx.strokeStyle = '#5a4a1e'; ctx.lineWidth = 1.6;
              ctx.beginPath(); ctx.moveTo(-o.r, 0); ctx.quadraticCurveTo(0, -o.r * 0.7, o.r, 0); ctx.quadraticCurveTo(0, o.r * 0.7, -o.r, 0);
              ctx.fill(); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(-o.r * 0.8, 0); ctx.lineTo(o.r * 0.8, 0); ctx.stroke();
            }
            ctx.restore();
            break;
          case 'talasParca':
            a = u < 0.45 ? 1 : (1 - u) / 0.55;
            ctx.save(); ctx.globalAlpha = a; ctx.translate(o.x, o.y); ctx.rotate(o.aci);
            ctx.lineCap = 'round';
            ctx.strokeStyle = '#9a6a32'; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.arc(0, 0, o.r, 0.2, 4.4); ctx.stroke();
            ctx.strokeStyle = o.renk; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.arc(0, 0, o.r, 0.2, 4.4); ctx.stroke();
            ctx.restore();
            break;
          case 'donenYildiz':
            a = u < 0.12 ? u / 0.12 : (u > 0.75 ? (1 - u) / 0.25 : 1);
            var gi = 0.6 + 0.4 * easeOut(Math.min(1, u * 4));
            for (j = 0; j < o.adet; j++) {
              var aj = o.faz + o.t * 4.2 + j * TAU / o.adet;
              var yx = o.x + Math.cos(aj) * o.r * gi, yy = o.y + Math.sin(aj) * o.r * 0.38 * gi;
              var on = Math.sin(aj) > 0 ? 1 : 0.8;   // önde olan biraz büyük
              yildizCiz(ctx, yx, yy, o.r * 0.38 * on, aj * 0.5, '#ffd23f', a);
            }
            break;
        }
      }
      ctx.restore();
    } catch (e) { hata(e); try { ctx.restore(); } catch (x) {} }
  }
  function easeOut(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - (1 - t) * (1 - t) * (1 - t); }

  // ---------- top izi ----------
  function iz(p) {
    try {
      if (!p) return;
      var g = (p.govdeler && p.govdeler[0]) || p.govde || null;
      var x = g ? g.position.x : p.x, y = g ? g.position.y : p.y;
      if (!isFinite(x) || !isFinite(y)) return;
      var anahtar = p.id != null ? p.id : 'tek';
      var l = izler[anahtar] || (izler[anahtar] = []);
      var son = l[l.length - 1];
      if (son && ((son.x - x) * (son.x - x) + (son.y - y) * (son.y - y)) > 250 * 250) l.length = 0;   // ışınlandı (sıfırlama)
      l.push({ x: x, y: y });
      if (l.length > 13) l.shift();
      var vx = g && g.velocity ? g.velocity.x : 0, vy = g && g.velocity ? g.velocity.y : 0;
      var hiz = Math.sqrt(vx * vx + vy * vy);           // Matter: birim / adım
      var r = (g && g.circleRadius) || (p.ozellik && p.ozellik.r) || 28;
      var kuvvet = Math.max(0, Math.min(1, (hiz - 4) / 8));
      if (kuvvet <= 0.02 || l.length < 3) return;
      var oz = p.ozellik || {};
      ctx_iz(p._efektCtx, l, r, kuvvet, oz.metal ? 'rgb(150,200,255)' : r < 30 ? 'rgb(255,226,140)' : 'rgb(255,176,120)');
      l.yol = (l.yol || 0) + (son ? Math.sqrt((son.x - x) * (son.x - x) + (son.y - y) * (son.y - y)) : 0);
      if (l.yol > 115 && parcaciklar.length < SAHNE_SINIR * 0.6) {   // hızlı giderken ardında minik pırıltılar kalır
        l.yol = 0; var nn = (l.no = (l.no || 0) + 1);
        ekle(parcaciklar, SAHNE_SINIR, P({ tur: 'pirilti', x: x + Math.sin(nn * 2.4) * r * 0.6, y: y + Math.cos(nn * 1.7) * r * 0.6, vx: vx * 6, vy: vy * 6 - 12, surt: 3, r: 9 + (nn % 3) * 3, don: nn % 2 ? 1 : -1, om: 0.75, renk: oz.metal ? '#d6ecff' : '#ffe48a' }));
      }
    } catch (e) { hata(e); }
  }
  // iz(p) çizim için tuvali bilmeli: motor EFEKT.iz(p, ctx) diye çağırabilir; yoksa son ciz tuvali kullanılır
  var sonCtx = null;
  function ctx_iz(ctx, l, r, kuvvet, renk) {
    ctx = ctx || sonCtx; if (!ctx) return;
    ctx.save();
    var n = l.length, im = yumusak(renk), ic = yumusak('rgb(255,248,220)');
    for (var i = 0; i < n - 1; i++) {
      var f = (i + 1) / n, rr = r * (0.22 + 0.72 * f), a = l[i], b = l[i + 1];
      for (var k = 0; k < 2; k++) {                     // ara nokta: kuyruk kopuk durmasın
        var x = a.x + (b.x - a.x) * k * 0.5, y = a.y + (b.y - a.y) * k * 0.5;
        ctx.globalAlpha = 0.24 * f * f * kuvvet; ctx.drawImage(im, x - rr * 1.25, y - rr * 1.25, rr * 2.5, rr * 2.5);
        ctx.globalAlpha = 0.17 * f * kuvvet; ctx.drawImage(ic, x - rr * 0.6, y - rr * 0.6, rr * 1.2, rr * 1.2);
      }
    }
    ctx.restore();
  }

  // =====================================================================================
  // Odaya göre kutlama renkleri ve oda sonu (5'in katı) kutlamaları: gece 'yildiz', çatı 'ucurtma' burada; ötekiler HAREKET/odaKur'da
  // =====================================================================================
  var KONFETI_ODA = {
    bal: ['#e8574a', '#f2b33d', '#4fb06b', '#3f8fd9', '#b067c9', '#f07fae', '#3cc1c1'],
    gece: ['#ffd86b', '#b8a8ff', '#8fd0ff', '#ffb6d9', '#fff2b0', '#9aa6ff', '#ffe9a8'],
    sera: ['#6fcf7a', '#ffd24a', '#ff8fb5', '#7ad7e8', '#c0ec7a', '#ffb36b', '#ffffff'],
    cati: ['#e8574a', '#f2b33d', '#e08a4a', '#3f8fd9', '#f5d58a', '#4fb06b', '#f07fae'],
    kis: ['#bfe4ff', '#ffffff', '#e8574a', '#7fb8f0', '#a8f0e8', '#f2b33d', '#d8c8ff'],
    altin: ['#ffd23f', '#ffe9a8', '#ffb63f', '#e8574a', '#f7f0d0', '#d9a02a', '#ffcf5a'],
    deniz: ['#4fb8ea', '#fff4dc', '#ff8a6a', '#2f86d6', '#8fe6ea', '#ffd24a', '#1fa899'],
    orman: ['#6fbf5a', '#e0903a', '#ffd24a', '#c9502e', '#a9d977', '#fff0c0', '#3f8f56'],
    gar: ['#e6432d', '#1fab9c', '#f6b926', '#fff3da', '#2f88da', '#f08431', '#9a5bd4'],
    gokyuzu: ['#8fd3ff', '#ffffff', '#ff8a6a', '#ffd24a', '#c79bff', '#7ae0d0', '#ffb3cf']
  };
  var ISIK_ODA = {
    bal: ['255,244,200', '255,214,120', '255,190,90', '255,240,190', '255,232,170', '255,220,140'],
    gece: ['235,240,255', '190,200,255', '150,160,240', '225,230,255', '195,205,255', '160,170,245'],
    sera: ['245,255,220', '190,240,150', '150,220,120', '235,255,205', '200,240,170', '160,225,130'],
    cati: ['255,240,205', '255,200,140', '240,160,100', '255,235,195', '255,215,160', '245,185,120'],
    kis: ['240,250,255', '190,225,255', '150,200,250', '235,248,255', '200,230,255', '165,205,250'],
    altin: ['255,248,210', '255,222,120', '255,196,60', '255,244,195', '255,230,150', '255,205,80'],
    deniz: ['235,252,255', '150,225,245', '90,190,235', '230,250,255', '170,230,250', '110,200,240'],
    orman: ['250,255,215', '215,240,130', '165,215,95', '245,255,205', '220,240,150', '180,220,110'],
    gar: ['255,246,215', '255,210,130', '250,170,90', '255,240,205', '255,222,155', '250,190,110'],
    gokyuzu: ['255,255,250', '200,235,255', '150,210,255', '250,253,255', '210,238,255', '165,215,255']
  };
  var kutlaOda = 'bal', ozelTur = '', ozelP = [], ozelPat = [];
  function bolumNoAl(no) { if (no) return no | 0; try { return (global.OYUN && OYUN.bilgi) ? (OYUN.bilgi().bolum | 0) : 0; } catch (e) { return 0; } }
  function odaAl(no) { try { return (global.ATOLYE && ATOLYE.oda) ? ATOLYE.oda(no) : 'bal'; } catch (e) { return 'bal'; } }
  function ozelKur(tur, R) {
    var i; ozelP.length = 0; ozelPat.length = 0;
    if (tur === 'yildiz') {                               // gece: kayan yıldızlar (üst bantta, sağdan sola)
      for (i = 0; i < 28; i++) ozelP.push({ t0: 0.05 + i * 0.14 + R() * 0.1, dur: 1.4 + R() * 0.7, x0: 0.4 + R() * 0.55, y0: 0.03 + (i % 5) * 0.11 + R() * 0.06, dx: -(0.34 + R() * 0.2), dy: 0.1 + R() * 0.1, r: 0.024 + R() * 0.022, renk: ['#fff3b0', '#d6e8ff', '#ffd8f0', '#ffe28a'][i % 4] });
    } else if (tur === 'ucurtma') {                       // çatı: uçurtmalar + renkli kurdeleler
      for (i = 0; i < 3; i++) ozelP.push({ k: 'ucurtma', t0: 0.1 + i * 0.3, x: 0.2 + i * 0.3 + (R() - 0.5) * 0.05, y: 0.1 + (i === 1 ? -0.02 : 0.05) + R() * 0.04, r: 0.05 + R() * 0.01, faz: R() * TAU });
      for (i = 0; i < 18; i++) ozelP.push({ k: 'kurdele', t0: R() * 1.5, x: 0.04 + R() * 0.92, vy: 0.2 + R() * 0.12, boy: 0.1 + R() * 0.07, faz: R() * TAU, w: 0.006 + R() * 0.004, renk: KONFETI_ODA.cati[i % 7] });
    }
  }
  function ozelCiz(ctx, ew, eh, m, T, SS) {
    var i, o, lh = ctx.globalAlpha, son = Math.max(0, Math.min(1, (SS + 0.1 - T) / 0.7));   // bitişte yumuşak sön
    ctx.save();
    for (i = 0; i < ozelP.length; i++) {
      o = ozelP[i];
      var u = T - o.t0; if (u < 0) continue;
      if (o.yeni) { ctx.save(); HAREKET[o.k](ctx, o, u, T, son, ew, eh, m); ctx.restore(); continue; }
      if (ozelTur === 'yildiz') {
        var p = u / o.dur; if (p > 1) continue;
        var hx = (o.x0 + o.dx * p) * ew, hy = (o.y0 + o.dy * p) * eh, al = Math.sin(p * Math.PI), tl = m * 0.22;
        var ang = Math.atan2(o.dy * eh, o.dx * ew), tx = hx - Math.cos(ang) * tl, ty = hy - Math.sin(ang) * tl;
        var gr = ctx.createLinearGradient(tx, ty, hx, hy); gr.addColorStop(0, 'rgba(255,240,190,0)'); gr.addColorStop(1, 'rgba(255,244,200,' + (0.85 * al * son).toFixed(3) + ')');
        ctx.globalAlpha = 1; ctx.strokeStyle = gr; ctx.lineWidth = Math.max(2, m * 0.008); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * al * son; var gg = o.r * m * 2.6; ctx.drawImage(yumusak('rgb(255,236,170)'), hx - gg, hy - gg, gg * 2, gg * 2);
        ctx.globalCompositeOperation = 'source-over'; yildizCiz(ctx, hx, hy, o.r * m, u * 2, o.renk, al * son);
      } else if (o.k === 'ucurtma') {
        var ke = easeOut(Math.min(1, u / 1.0)), ky = (o.y - 0.25 * (1 - ke)) * eh + Math.sin(T * 1.1 + o.faz) * m * 0.012, kx = o.x * ew + Math.sin(T * 0.8 + o.faz) * m * 0.02, kr = o.r * m, ka = Math.sin(T * 1.1 + o.faz) * 0.12;
        ctx.globalAlpha = Math.min(1, u / 0.3) * son; ctx.save(); ctx.translate(kx, ky); ctx.rotate(ka);
        if (global.BT && BT.al('k_ucurtma')) {
          var kr_ = kr * 1.25, kq = function (v) { return [Math.sin(T * 2.2 + v * 7 + o.faz) * kr_ * 0.5 * v, kr_ * 0.95 + v * kr_ * 2.7]; }, ko = ctx.globalAlpha;
          saten(ctx, kq, 16, kr_ * 0.055, '#c98a3a', ko);
          for (tj = 1; tj <= 4; tj++) { var kf = kq(tj / 4.2); fiyonk(ctx, kf[0], kf[1], kr_ * 0.3, Math.sin(T * 2.4 + tj) * 0.35, KONFETI_ODA.cati[(tj + i * 2) % 7], ko); }
          bas(ctx, 'k_ucurtma', 0, 0, kr_ * 1.75, 0, ko); ctx.restore(); continue;
        }
        ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = Math.max(1.5, kr * 0.05); ctx.beginPath(); ctx.moveTo(0, kr * 1.1);
        for (var tj = 1; tj <= 9; tj++) ctx.lineTo(Math.sin(T * 2.2 + tj * 0.9 + o.faz) * kr * 0.18 * tj / 3, kr * 1.1 + tj * kr * 0.3); ctx.stroke();
        for (tj = 2; tj <= 9; tj += 2) { var bx2 = Math.sin(T * 2.2 + tj * 0.9 + o.faz) * kr * 0.18 * tj / 3, by2 = kr * 1.1 + tj * kr * 0.3; ctx.fillStyle = KONFETI_ODA.cati[tj % 7]; ctx.beginPath(); ctx.moveTo(bx2, by2); ctx.lineTo(bx2 - kr * 0.2, by2 - kr * 0.1); ctx.lineTo(bx2 - kr * 0.2, by2 + kr * 0.1); ctx.closePath(); ctx.moveTo(bx2, by2); ctx.lineTo(bx2 + kr * 0.2, by2 - kr * 0.1); ctx.lineTo(bx2 + kr * 0.2, by2 + kr * 0.1); ctx.closePath(); ctx.fill(); }
        var kc = ['#e8574a', '#f2b33d', '#3f8fd9', '#4fb06b'], qq = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
        for (var q2 = 0; q2 < 4; q2++) { ctx.fillStyle = kc[q2]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, qq[q2][1] * (qq[q2][1] < 0 ? kr * 1.0 : kr * 1.1)); ctx.lineTo(qq[q2][0] * kr * 0.7, 0); ctx.closePath(); ctx.fill(); }
        ctx.strokeStyle = '#6a4a22'; ctx.lineWidth = Math.max(1.5, kr * 0.05); ctx.beginPath(); ctx.moveTo(0, -kr); ctx.lineTo(0, kr * 1.1); ctx.moveTo(-kr * 0.7, 0); ctx.lineTo(kr * 0.7, 0); ctx.stroke();
        ctx.restore();
      } else if (o.k === 'kurdele') {
        var ky2 = -o.boy * eh + u * o.vy * eh; if (ky2 > eh * 1.05) continue;
        var kx2 = o.x * ew + Math.sin(u * 1.3 + o.faz) * m * 0.03, kl = o.boy * eh;
        saten(ctx, function (v) { return [kx2 + Math.sin(u * 2 + v * 5 + o.faz) * m * 0.018, ky2 + v * kl]; }, 14, Math.max(4, o.w * m * 1.25), o.renk, 0.95 * son);
      }
    }
    // 50. makine: yumuşak ışık patlamaları (yükselip yavaşça söner; yanıp sönme yok)
    for (i = 0; i < ozelPat.length; i++) {
      o = ozelPat[i]; var pu = (T - o.t0) / o.dur; if (pu < 0 || pu > 1) continue;
      var pe = easeOut(Math.min(1, pu * 1.4)), pa = Math.sin(Math.min(1, pu) * Math.PI); pa = pa * pa * (3 - 2 * pa) * son;
      var px = o.x * ew, py = o.y * eh, pR = Math.min(o.r * m * 1.2, eh * 0.16) * (0.35 + 0.65 * pe);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 * pa; ctx.drawImage(yumusak('rgb(' + o.renk + ')'), px - pR, py - pR, pR * 2, pR * 2);
      ctx.globalAlpha = 0.14 * pa; ctx.drawImage(yumusak('rgb(255,250,225)'), px - pR * 0.4, py - pR * 0.4, pR * 0.8, pR * 0.8);
      ctx.globalCompositeOperation = 'source-over';
      if (bas(ctx, HAVAI_AD[i % 3], px, py + pR * 0.15 * pu, pR * 2.9 * (0.15 + 0.85 * pe), o.don, pa)) continue;
      for (var sk = 0; sk < o.n; sk++) {            // ışıktan saçılan minik yıldızlar
        var sa2 = o.don + sk * TAU / o.n, sd = pR * (0.55 + 0.7 * pe);
        yildizCiz(ctx, px + Math.cos(sa2) * sd, py + Math.sin(sa2) * sd + pR * 0.12 * pu, m * 0.011 * (1 - pu * 0.4), sa2 + T, sk % 2 ? '#fff0a8' : '#ffd23f', pa * 0.95);
      }
    }
    ctx.restore(); ctx.globalAlpha = lh;
  }
  function altinDisliler(ctx, ew, eh, m, T, SS) {   // 50: üst şeritte sıra sıra dönen altın dişliler
    var dg = T < 0.6 ? easeOut(T / 0.6) : (T > SS - 0.9 ? Math.max(0, (SS - T) / 0.9) : 1); if (dg <= 0.01) return;
    var xs = [0.22, 0.4, 0.6, 0.78];
    ctx.save();
    for (var i = 0; i < xs.length; i++) {
      var dr = m * (i % 2 ? 0.034 : 0.046) * dg, dy = Math.min(eh * 0.06, m * 0.06);
      ctx.globalAlpha = Math.min(1, dg * 1.2); ctx.save(); ctx.translate(xs[i] * ew, dy); ctx.rotate((i % 2 ? -1 : 1) * T * 1.3); ctx.drawImage(disli(), -dr, -dr, dr * 2, dr * 2); ctx.restore();
    }
    ctx.restore();
  }

  // ---------- 24 Aralık 2026: oda kutlamalarının yeni oyuncakları (önbellekten basılan çizimler; 100 birim = yarıçap) ----------
  function by() { return (global.PARCA && PARCA.BOYA) || null; }
  function oyuncak(ctx, ad, x, y, r, aci, a, fn, sx) {
    var K = KRES[ad]; if (a <= 0.01 || (K && bas(ctx, K[0], x, y, r * K[1], aci, a, (sx || 1) * (K[2] || 1), 1))) return;
    var B = by(); if (!B) return;
    ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.translate(x, y); if (aci) ctx.rotate(aci); ctx.scale(r / 50 * (sx || 1), r / 50);
    B.onb(ctx, 'ktl_' + ad, -64, -64, 64, 64, function (g) { g.lineJoin = 'round'; g.lineCap = 'round'; fn(g, B); });
    ctx.restore();
  }
  function belir(u, sure) { return easeOut(Math.min(1, u / (sure || 0.5))); }
  function petekCiz(g, B) {
    g.beginPath(); for (var i = 0; i < 6; i++) { var a = i * TAU / 6 + TAU / 12; g.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); } g.closePath();
    g.fillStyle = B.pirincDolgu(g, -30, -44, 30, 46); B.golgeli(g, 2, 4, 4, function () { g.fill(); }); B.kontur(g, 5);
    g.beginPath(); for (i = 0; i < 6; i++) { a = i * TAU / 6 + TAU / 12; g.lineTo(Math.cos(a) * 36, Math.sin(a) * 36); } g.closePath();
    var q = g.createRadialGradient(-10, -14, 4, 0, 0, 40); q.addColorStop(0, '#ffe680'); q.addColorStop(0.5, '#ffb321'); q.addColorStop(1, '#d07a08'); g.fillStyle = q; g.fill(); g.lineWidth = 2.4; g.strokeStyle = 'rgba(110,56,4,0.7)'; g.stroke();
    g.beginPath(); g.ellipse(-12, -16, 11, 5, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
  }
  function ariGovde(g, B) {
    g.beginPath(); g.ellipse(0, 4, 34, 24, 0, 0, TAU); g.fillStyle = B.emaye(g, 0, -20, 0, 28, 'sari'); g.fill(); g.save(); g.clip(); g.fillStyle = '#4a2c16'; [-14, 6, 24].forEach(function (x) { g.beginPath(); g.ellipse(x, 4, 5, 26, 0.08, 0, TAU); g.fill(); }); g.restore(); g.beginPath(); g.ellipse(0, 4, 34, 24, 0, 0, TAU); B.kontur(g, 5);
    g.beginPath(); g.moveTo(-26, -10); g.quadraticCurveTo(-34, -26, -44, -26); g.moveTo(-32, -6); g.quadraticCurveTo(-44, -16, -52, -14); g.lineWidth = 3.6; g.stroke(); B.parlak(g, -14, -14, 24, 5, 0.75);
  }
  function balikCiz(ad) { return function (g, B) { // tahta oyuncak balık: pirinç perçin
    g.beginPath(); g.moveTo(24, 0); g.lineTo(52, -22); g.quadraticCurveTo(44, 0, 52, 22); g.closePath(); g.fillStyle = B.emaye(g, 0, -20, 0, 22, 'sari'); g.fill(); B.kontur(g, 4.6);
    g.beginPath(); g.moveTo(-46, 2); g.bezierCurveTo(-34, -34, 12, -34, 32, 0); g.bezierCurveTo(12, 34, -34, 34, -46, 2); g.closePath(); g.fillStyle = B.emaye(g, 0, -28, 0, 28, ad); B.golgeli(g, 2, 4, 4, function () { g.fill(); });
    g.save(); g.clip(); g.fillStyle = 'rgba(255,248,228,0.9)'; [-8, 10].forEach(function (x) { g.beginPath(); g.ellipse(x, 0, 4.5, 34, 0.12, 0, TAU); g.fill(); }); g.restore();
    g.beginPath(); g.moveTo(-46, 2); g.bezierCurveTo(-34, -34, 12, -34, 32, 0); g.bezierCurveTo(12, 34, -34, 34, -46, 2); g.closePath(); B.kontur(g, 5); B.vida(g, -26, -4, 5); B.parlak(g, -20, -20, 26, 5, 0.65);
  }; }
  function tekneCiz(g, B) {
    g.beginPath(); g.moveTo(-2, 22); g.lineTo(-2, -52); g.lineWidth = 9; g.strokeStyle = B.KONTUR; g.stroke(); g.lineWidth = 4.4; g.strokeStyle = '#eebf4e'; g.stroke();
    g.beginPath(); g.moveTo(5, -48); g.quadraticCurveTo(44, -22, 40, 16); g.lineTo(5, 16); g.closePath(); g.fillStyle = '#fff6e2'; g.fill(); B.kontur(g, 4.4); g.beginPath(); g.moveTo(-8, -38); g.quadraticCurveTo(-34, -12, -34, 16); g.lineTo(-8, 16); g.closePath(); g.fillStyle = B.emaye(g, -34, 0, -8, 0, 'kirmizi'); g.fill(); B.kontur(g, 4.4);
    B.yildizYolu(g, 20, -4, 10, 0.5); g.fillStyle = '#f6b926'; g.fill();
    g.beginPath(); g.moveTo(-50, 22); g.lineTo(50, 22); g.quadraticCurveTo(42, 50, 22, 50); g.lineTo(-26, 50); g.quadraticCurveTo(-44, 48, -50, 22); g.closePath(); g.fillStyle = B.ahsapDolgu(g, 22, 28, false); g.fill(); B.kontur(g, 5); g.beginPath(); g.moveTo(-44, 33); g.lineTo(44, 33); g.lineWidth = 3; g.strokeStyle = '#1fa899'; g.stroke();
  }
  function yaprakCiz(ad) { return function (g, B) {
    g.beginPath(); g.moveTo(-48, 6); g.lineTo(-32, 3); g.lineWidth = 6; g.strokeStyle = B.KONTUR; g.stroke();
    g.beginPath(); g.moveTo(-34, 3); g.bezierCurveTo(-24, -34, 24, -34, 50, -4); g.bezierCurveTo(26, 30, -18, 32, -34, 3); g.closePath(); g.fillStyle = B.emaye(g, -10, -30, 10, 30, ad); g.fill(); B.kontur(g, 4.4);
    g.beginPath(); g.moveTo(-30, 2); g.quadraticCurveTo(8, -6, 38, -4); [[-10, 0], [8, -3], [24, -4]].forEach(function (q) { g.moveTo(q[0], q[1]); g.lineTo(q[0] + 10, q[1] - 13); g.moveTo(q[0], q[1]); g.lineTo(q[0] + 11, q[1] + 12); }); g.lineWidth = 2.4; g.strokeStyle = 'rgba(70,34,6,0.55)'; g.stroke(); B.parlak(g, -8, -21, 22, 4, 0.45);
  }; }
  function kabarcikCiz(g, B) {
    g.beginPath(); g.arc(0, 0, 46, 0, TAU); var q = g.createRadialGradient(-8, -10, 10, 0, 0, 46); q.addColorStop(0, 'rgba(220,248,255,0.12)'); q.addColorStop(0.75, 'rgba(150,220,255,0.28)'); q.addColorStop(1, 'rgba(120,200,250,0.75)'); g.fillStyle = q; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(235,252,255,0.95)'; g.stroke();
    g.beginPath(); g.arc(0, 0, 35, 3.5, 4.5); g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke(); g.beginPath(); g.arc(0, 0, 36, 0.4, 0.95); g.lineWidth = 3.6; g.strokeStyle = 'rgba(255,214,240,0.9)'; g.stroke();
  }
  function ucanBalonCiz(a1, a2) { return function (g, B) { // sıcak hava balonu
    g.beginPath(); g.moveTo(-14, 20); g.lineTo(-9, 38); g.moveTo(14, 20); g.lineTo(9, 38); g.lineWidth = 3; g.strokeStyle = B.KONTUR; g.stroke();
    B.yuvarlakDik(g, -12, 36, 24, 17, 5); g.fillStyle = B.ahsapDolgu(g, 36, 17, false); g.fill(); B.kontur(g, 3.6); g.beginPath(); g.moveTo(-10, 42); g.lineTo(10, 42); g.moveTo(-10, 47); g.lineTo(10, 47); g.lineWidth = 1.6; g.strokeStyle = 'rgba(90,44,10,0.7)'; g.stroke();
    function yol() { g.beginPath(); g.moveTo(-14, 24); g.bezierCurveTo(-24, 8, -42, 0, -42, -20); g.bezierCurveTo(-42, -46, -22, -58, 0, -58); g.bezierCurveTo(22, -58, 42, -46, 42, -20); g.bezierCurveTo(42, 0, 24, 8, 14, 24); g.closePath(); }
    yol(); g.fillStyle = B.EM[a1][1]; B.golgeli(g, 3, 5, 5, function () { g.fill(); });
    g.save(); yol(); g.clip(); g.fillStyle = B.EM[a2][1]; [[-1, -0.62], [-0.2, 0.2], [0.62, 1]].forEach(function (q) { g.beginPath(); g.moveTo(0, -60); g.bezierCurveTo(q[0] * 62, -50, q[0] * 56, 0, q[0] * 15, 26); g.lineTo(q[1] * 15, 26); g.bezierCurveTo(q[1] * 56, 0, q[1] * 62, -50, 0, -60); g.closePath(); g.fill(); });
    var q = g.createRadialGradient(-14, -34, 4, -4, -20, 56); q.addColorStop(0, 'rgba(255,255,255,0.65)'); q.addColorStop(0.35, 'rgba(255,255,255,0.05)'); q.addColorStop(1, 'rgba(60,20,5,0.5)'); g.fillStyle = q; g.fillRect(-60, -60, 120, 90); g.restore(); yol(); B.kontur(g, 4.6);
    B.levha(g, -17, 19, 34, 7, 3, false, 2.8);
  }; }
  function bulutCiz(g, B) { g.beginPath(); g.arc(-26, 8, 20, 0, TAU); g.arc(0, -6, 27, 0, TAU); g.arc(28, 6, 21, 0, TAU); g.rect(-28, 8, 58, 20); g.fillStyle = '#fffdf6'; B.golgeli(g, 0, 5, 6, function () { g.fill(); }); g.fillStyle = 'rgba(150,190,220,0.35)'; g.beginPath(); g.ellipse(0, 25, 38, 5, 0, 0, TAU); g.fill(); }
  function lokomotifCiz(g, B) { // sağa bakar; tekerlek altı y=40
    B.yuvarlakDik(g, -48, -40, 38, 62, 7); g.fillStyle = B.emaye(g, 0, -40, 0, 22, 'kirmizi'); B.golgeli(g, 2, 4, 4, function () { g.fill(); }); B.kontur(g, 4.4); B.yuvarlakDik(g, -40, -30, 22, 22, 5); g.fillStyle = '#fff2b8'; g.fill(); B.kontur(g, 3.2);
    B.levha(g, -54, -48, 50, 10, 4, false, 3.4);
    B.levha(g, 22, -40, 13, 26, 3, true, 3.2); B.yuvarlakDik(g, 18, -48, 21, 10, 4); g.fillStyle = B.emaye(g, 0, -48, 0, -38, 'turkuaz'); g.fill(); B.kontur(g, 3.2);
    B.yuvarlakDik(g, -14, -16, 62, 38, 14); g.fillStyle = B.emaye(g, 0, -16, 0, 22, 'turkuaz'); g.fill(); B.kontur(g, 4.4); B.parlak(g, -4, -10, 40, 5, 0.65); B.levha(g, 4, -17, 7, 40, 2, true, 2.6); B.levha(g, 26, -17, 7, 40, 2, true, 2.6);
    g.beginPath(); g.arc(48, 3, 8, 0, TAU); g.fillStyle = '#fff6c2'; g.fill(); B.kontur(g, 3.4); g.beginPath(); g.moveTo(44, 24); g.lineTo(60, 38); g.lineTo(38, 38); g.closePath(); g.fillStyle = B.pirincDolgu(g, 38, 24, 60, 38); g.fill(); B.kontur(g, 3.2);
    B.levha(g, -50, 18, 96, 9, 4, false, 3.2);
  }
  function vagonCiz(ad) { return function (g, B) {
    B.yuvarlakDik(g, -44, -12, 88, 34, 7); g.fillStyle = B.emaye(g, 0, -12, 0, 22, ad); B.golgeli(g, 2, 4, 4, function () { g.fill(); }); g.save(); g.clip(); g.fillStyle = '#fff3da'; g.fillRect(-50, 0, 100, 8); g.restore(); B.yuvarlakDik(g, -44, -12, 88, 34, 7); B.kontur(g, 4.4); B.parlak(g, -36, -8, 70, 4, 0.6); B.levha(g, -48, 18, 96, 9, 4, false, 3.2); B.levha(g, -60, 19, 14, 6, 3, false, 2.6);
  }; }
  function tekerCiz(g, B) { g.beginPath(); g.arc(0, 0, 46, 0, TAU); g.fillStyle = '#fff3da'; g.fill(); B.kontur(g, 13); g.beginPath(); for (var i = 0; i < 6; i++) { g.moveTo(0, 0); g.lineTo(Math.cos(i * TAU / 6) * 38, Math.sin(i * TAU / 6) * 38); } g.lineWidth = 10; g.strokeStyle = '#e6432d'; g.stroke(); g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fillStyle = '#f0c35a'; g.fill(); B.kontur(g, 6); }
  function karCiz(g) { g.beginPath(); for (var i = 0; i < 6; i++) { var a = i * TAU / 6, x = Math.cos(a), y = Math.sin(a); g.moveTo(0, 0); g.lineTo(x * 46, y * 46); [0.45, 0.72].forEach(function (q) { [-0.7, 0.7].forEach(function (d) { g.moveTo(x * 46 * q, y * 46 * q); g.lineTo(x * 46 * q + Math.cos(a + d) * 14, y * 46 * q + Math.sin(a + d) * 14); }); }); } g.lineWidth = 11; g.strokeStyle = 'rgba(70,130,200,0.75)'; g.stroke(); g.lineWidth = 5.6; g.strokeStyle = '#ffffff'; g.stroke(); }
  function cicekCiz(ad) { return function (g, B) { for (var i = 0; i < 7; i++) { g.save(); g.rotate(i * TAU / 7); g.beginPath(); g.ellipse(0, -30, 14, 21, 0, 0, TAU); g.fillStyle = B.emaye(g, 0, -50, 0, -10, ad); g.fill(); B.kontur(g, 3.8); g.restore(); } g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fillStyle = B.emaye(g, -10, -12, 10, 13, 'sari'); g.fill(); B.kontur(g, 4); g.beginPath(); g.ellipse(-5, -6, 4.6, 2.6, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill(); }; }
  function isikBas(ctx, x, y, r, renk, a) { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(yumusak(renk), x - r, y - r, r * 2, r * 2); ctx.restore(); }

  // her oyuncağın kendi hareketi: (ctx, o, u: kendi zamanı, T, son: bitiş sönmesi, ew, eh, m)
  var HAREKET = {
    petek: function (c, o, u, T, son, ew, eh, m) { var e = belir(u, 0.6); oyuncak(c, 'petek', o.x * ew + o.dx * m, o.y * eh + o.dy * m + Math.sin(T * 1.3 + o.faz) * m * 0.004, o.r * m * e * (1 + 0.16 * Math.sin(e * Math.PI)), (1 - e) * 1.4, son * Math.min(1, u * 5), petekCiz); },
    ari: function (c, o, u, T, son, ew, eh, m) {
      var a = u * o.hz + o.faz, X = (o.x + Math.cos(a) * o.gx) * ew, Y = (o.y + Math.sin(a * 2) * o.gy) * eh, yn = -Math.sin(a) >= 0 ? -1 : 1, r = o.r * m, al = son * Math.min(1, u * 2), B = by(); if (!B) return;
      for (var i = 1; i <= 6; i++) { var b = a - i * 0.09; c.globalAlpha = al * 0.55 * (1 - i / 7); c.fillStyle = '#fff3c0'; c.beginPath(); c.arc((o.x + Math.cos(b) * o.gx) * ew, (o.y + Math.sin(b * 2) * o.gy) * eh, m * 0.0045, 0, TAU); c.fill(); }
      if (kr('k_ari')) { oyuncak(c, 'ari', X, Y + Math.sin(u * 22) * r * 0.05, r, Math.sin(u * 3 + o.faz) * 0.12, al, ariGovde, yn); return; }
      c.globalAlpha = al; c.save(); c.translate(X, Y); c.scale(yn, 1); c.rotate(-0.12);
      var f = 0.35 + 0.65 * Math.abs(Math.sin(u * 13)); [-0.5, 0.35].forEach(function (d) { c.save(); c.translate(r * 0.05, -r * 0.3); c.rotate(d); c.beginPath(); c.ellipse(0, -r * 0.45 * f, r * 0.27, r * 0.52 * f, 0, 0, TAU); c.fillStyle = 'rgba(232,248,255,0.92)'; c.fill(); c.lineWidth = r * 0.08; c.strokeStyle = B.KONTUR; c.stroke(); c.restore(); });
      c.restore(); oyuncak(c, 'ari', X, Y, r, 0, al, ariGovde, yn);
    },
    cicek: function (c, o, u, T, son, ew, eh, m) { var e = belir(u, 0.8); oyuncak(c, 'cicek' + o.renk, o.x * ew, o.y * eh + Math.sin(T * 1.2 + o.faz) * m * 0.006, o.r * m * e * (1 + 0.18 * Math.sin(e * Math.PI)), (1 - e) * 1.6 + Math.sin(T * 0.7 + o.faz) * 0.2, son * Math.min(1, u * 4), cicekCiz(o.renk)); },
    kelebek: function (c, o, u, T, son, ew, eh, m) { var X = (o.x + o.vx * u) * ew, Y = (o.y + Math.sin(u * 1.5 + o.faz) * 0.07) * eh, B = by(); if (X < -0.08 * ew || X > 1.08 * ew) return; if (bas(c, KELEBEK[o.renk] || 'k_kelebek', X, Y, o.r * m * 2.7, (o.vx > 0 ? 1 : -1) * 0.75 + Math.sin(u * 1.5 + o.faz) * 0.25, son, 0.3 + 0.7 * Math.abs(Math.sin(u * 7 + o.faz)), 1)) return; if (!B) return; c.save(); c.globalAlpha = son; B.kelebek(c, X, Y, o.r * m, o.renk, u + o.faz, (o.vx > 0 ? 1 : -1) * 0.45 + Math.sin(u * 1.5 + o.faz) * 0.2); c.restore(); },
    su: function (c, o, u, T, son, ew, eh, m) { // tahtanın dibinden yükselip çekilen yumuşak su: üst üste üç saydam dalga, ince köpük ışıltısı
      var e = belir(u, 1.4) * son, k, x, y0 = eh * (0.9 - 0.075 * e), d = function (k, x) { return y0 + k * m * 0.02 + Math.sin(x / ew * (19 - k * 4) + T * (1.7 - k * 0.45) + k * 1.9) * m * (0.011 + k * 0.002); };
      if (e <= 0.01) return;
      c.save(); c.globalAlpha *= Math.min(1, e * 1.5);
      for (k = 0; k < 3; k++) {
        var g = c.createLinearGradient(0, y0, 0, eh * 0.92); g.addColorStop(0, ['rgba(150,226,240,.34)', 'rgba(70,172,214,.36)', 'rgba(34,120,186,.42)'][k]); g.addColorStop(1, 'rgba(24,92,160,0)');
        c.beginPath(); c.moveTo(0, eh * 0.92); for (x = 0; x <= ew + 24; x += 24) c.lineTo(x, d(k, x)); c.lineTo(ew, eh * 0.92); c.closePath(); c.fillStyle = g; c.fill();
      }
      c.lineCap = 'round'; // köpük: dalganın sırtında kesik kesik parlayan ince ışık
      for (x = 0; x < ew; x += 22) { var p = 0.5 + 0.5 * Math.sin(x * 0.021 + T * 0.9) * Math.sin(x * 0.0087 - T * 0.5); c.strokeStyle = 'rgba(240,253,255,' + (0.1 + 0.55 * p).toFixed(2) + ')'; c.lineWidth = m * (0.0015 + 0.0028 * p); c.beginPath(); c.moveTo(x, d(0, x)); c.lineTo(x + 11, d(0, x + 11)); c.lineTo(x + 22, d(0, x + 22)); c.stroke(); }
      c.restore();
    },
    tekne: function (c, o, u, T, son, ew, eh, m) { var e = belir(u, 1.4) * son, X = (o.x + o.vx * u) * ew, Y = eh * (0.9 - 0.075 * e) - o.r * m * 0.72 + Math.sin(X / ew * 19 + T * 1.7) * m * 0.011; oyuncak(c, 'tekne', X, Y, o.r * m, Math.sin(T * 1.6 + o.faz) * 0.07, Math.min(1, u) * son, tekneCiz); },
    balik: function (c, o, u, T, son, ew, eh, m) { var X = (o.x + o.vx * u) * ew, Y = (o.y + Math.sin(u * 1.8 + o.faz) * 0.035) * eh; if (X < -0.1 * ew || X > 1.1 * ew) return; oyuncak(c, 'balik' + o.renk, X, Y, o.r * m, Math.cos(u * 1.8 + o.faz) * 0.12, son, balikCiz(o.renk), o.vx > 0 ? -1 : 1); },
    kabarcik: function (c, o, u, T, son, ew, eh, m) { var y = 0.86 - u * o.vy; if (y < -0.05) return; oyuncak(c, 'kabarcik', o.x * ew + Math.sin(u * 1.7 + o.faz) * m * 0.022, y * eh, o.r * m * (1 + 0.05 * Math.sin(u * 4 + o.faz)), 0, son * Math.min(1, u * 3), kabarcikCiz); },
    karTane: function (c, o, u, T, son, ew, eh, m) { var y = -0.06 + u * o.vy; if (y > 0.9) return; oyuncak(c, 'kar', o.x * ew + Math.sin(u * 1.1 + o.faz) * m * 0.03, y * eh, o.r * m, u * o.don, 0.95 * son * Math.min(1, (0.9 - y) * 8), karCiz); },
    isik: function (c, o, u, T, son, ew, eh, m) { var p = u / o.dur; if (p > 1) return; var r = o.r * m; c.globalAlpha = Math.sin(p * Math.PI) * 0.62 * son; c.drawImage(yumusak('rgb(' + o.renk + ')'), o.x * ew - r, (o.y - p * 0.06) * eh - r, r * 2, r * 2); },
    yaprak: function (c, o, u, T, son, ew, eh, m) { var y = -0.06 + u * o.vy; if (y > 0.92) return; var s = Math.sin(u * 1.9 + o.faz); oyuncak(c, 'yaprak' + o.renk, (o.x + s * 0.035) * ew, y * eh, o.r * m, s * 0.7 + o.faz, son * Math.min(1, (0.92 - y) * 8), yaprakCiz(o.renk)); },
    bocek: function (c, o, u, T, son, ew, eh, m) { var X = (o.x + Math.sin(u * 0.7 + o.faz) * 0.06 + Math.sin(u * 1.3 + o.faz * 2) * 0.02) * ew, Y = (o.y + Math.cos(u * 0.9 + o.faz) * 0.06) * eh, a = son * Math.min(1, u * 1.5) * (0.65 + 0.35 * Math.sin(u * 1.6 + o.faz)); isikBas(c, X, Y, m * 0.05, 'rgb(214,255,120)', a * 0.75); c.globalAlpha = a; c.fillStyle = '#fbffd8'; c.beginPath(); c.arc(X, Y, m * 0.0065, 0, TAU); c.fill(); },
    bulut: function (c, o, u, T, son, ew, eh, m) { oyuncak(c, 'bulut', (o.x + o.vx * u) * ew, o.y * eh + Math.sin(u + o.faz) * m * 0.006, o.r * m * belir(u, 0.8), 0, 0.92 * son * Math.min(1, u * 2), bulutCiz); },
    balon: function (c, o, u, T, son, ew, eh, m) { var y = o.y0 - (o.y0 - o.y1) * (1 - Math.exp(-u * o.hz)); oyuncak(c, 'ubalon' + o.a1 + o.a2, o.x * ew + Math.sin(u * 0.9 + o.faz) * m * 0.02, y * eh, o.r * m, Math.sin(u * 0.9 + o.faz + 0.6) * 0.07, son * Math.min(1, u * 2.5), ucanBalonCiz(o.a1, o.a2)); },
    tren: function (c, o, u, T, son, ew, eh, m) { // kendi köprüsünden geçen oyuncak tren
      var B = by(), W = ew * o.w, r = o.r * m, e = belir(u, 0.7) * son;
      if (trenHazir()) {
        var b2 = m * 0.31, h2 = W * 0.36, y2 = function (x) { return eh * (o.y + 0.03) + Math.sin(x / W * Math.PI) * -eh * 0.035; };
        c.save(); c.beginPath(); c.rect(0, 0, W, eh); c.clip(); kopruCiz(c, 0, W, y2, b2 * 0.34, e); trenCiz(c, -b2 * 0.6 + Math.max(0, u - 0.3) * h2, y2, b2, 3, h2, Math.max(0, u - 0.3), e); c.restore(); return;
      }
      if (!B) return;
      function yol(x) { return eh * o.y + Math.sin(x / W * Math.PI) * -eh * 0.055; }
      function egim(x) { return (yol(x + 4) - yol(x - 4)) / 8; }
      c.save(); c.globalAlpha = e; c.lineCap = 'round';
      [[r * 0.36, B.KONTUR], [r * 0.2, '#c98a45']].forEach(function (q) { c.beginPath(); for (var i = 0; i <= 30; i++) { var x = W * i / 30, y = yol(x) + r * 0.98; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.lineWidth = q[0]; c.strokeStyle = q[1]; c.stroke(); });
      c.beginPath(); for (var i = 0; i <= 44; i++) { var x = W * i / 44, y = yol(x) + r * 0.86; c.moveTo(x, y); c.lineTo(x, y + r * 0.2); } c.lineWidth = r * 0.08; c.strokeStyle = 'rgba(80,40,10,0.7)'; c.stroke();
      c.beginPath(); for (i = 0; i <= 30; i++) { x = W * i / 30; y = yol(x) + r * 0.82; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.lineWidth = r * 0.09; c.strokeStyle = '#ffe08a'; c.stroke(); c.restore();
      var bas = -r * 1.5 + Math.max(0, u - 0.35) * W * o.hz, renk = ['kirmizi', 'sari', 'mor', 'yesil'], yuk = ['sari', 'pembe', 'mavi', 'turuncu'];
      for (var k = 4; k >= 0; k--) {
        var X = bas - k * r * 2.32; if (X < -r * 2 || X > W + r * 2) continue; var Y = yol(X), a = Math.atan(egim(X)), al = e;
        if (k) for (var q = -1; q <= 1; q++) { var sx = X + q * r * 0.5, sy = Y - r * 0.38 - (q ? 0 : r * 0.22) - Math.abs(Math.sin(T * 3 + q + k)) * r * 0.12; yildizCiz(c, sx, sy, r * 0.3, T * 0.8 + q, B.EM[yuk[(k + q + 4) % 4]][1], al); }
        oyuncak(c, k ? 'vagon' + renk[k - 1] : 'loko', X, Y, r, a, al, k ? vagonCiz(renk[k - 1]) : lokomotifCiz);
        (k ? [-0.52, 0.52] : [-0.6, 0.06, 0.62]).forEach(function (w) { oyuncak(c, 'teker', X + (Math.cos(a) * w - Math.sin(a) * 0.58) * r, Y + (Math.sin(a) * w + Math.cos(a) * 0.58) * r, r * 0.27, X / (r * 0.27), al, tekerCiz); });
      }
      for (var pf = 0; pf < 9; pf++) { // baca dumanı: yumuşak pufçuklar geride kalır
        var tp = ((u * 1.6 + pf / 9 * 2) % 2) / 2, dog = bas - tp * 1.25 * W * o.hz + r * 0.56; if (dog < 0 || dog > W || u < 0.6) continue;
        oyuncak(c, 'puf', dog, yol(dog) - r * (1.1 + tp * 1.5), r * (0.26 + tp * 0.5), pf, e * (1 - tp) * 0.95, function (g) { g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.fillStyle = '#fffdf6'; g.fill(); g.beginPath(); g.arc(5, 9, 35, 0.2, 2.6); g.lineWidth = 8; g.strokeStyle = 'rgba(170,196,216,0.55)'; g.stroke(); });
      }
    }
  };
  function koy(k, o) { o.k = k; o.yeni = 1; ozelP.push(o); }
  // oda → kutlama (5'in katı makineler; onuncu odanınki 50. makinenin büyük finalidir)
  var ODA_KUTLAMA = { bal: 'petek', sera: 'sera', deniz: 'deniz', kis: 'kis', gece: 'yildiz', orman: 'orman', cati: 'ucurtma', gar: 'gar', gokyuzu: 'gokyuzu', altin: 'altin50' };
  function odaKur(tur, R) {
    var i, j, A;
    function balonlar(n, t0) { var RR = [['kirmizi', 'krem'], ['turkuaz', 'sari'], ['mor', 'pembe'], ['turuncu', 'mavi'], ['yesil', 'krem']], X = [0.36, 0.62, 0.24, 0.76, 0.49], Y = [0.2, 0.26, 0.34, 0.17, 0.42]; for (i = 0; i < n; i++) koy('balon', { t0: t0 + i * 0.28, x: X[i], y0: 1.0, y1: Y[i], hz: 0.75 + R() * 0.2, r: 0.09 + (i % 3) * 0.018, faz: R() * TAU, a1: RR[i][0], a2: RR[i][1] }); }
    if (tur === 'petek') {
      [[0.27, 0.27], [0.62, 0.27]].forEach(function (q, s) { for (i = 0; i < 7; i++) { var a = i * TAU / 6, d = i === 6 ? 0 : 0.094; koy('petek', { t0: 0.1 + s * 0.25 + (i === 6 ? 0 : 0.18 + i * 0.12), x: q[0], y: q[1], dx: Math.cos(a) * d, dy: Math.sin(a) * d, r: 0.052, faz: i + s }); } });
      for (i = 0; i < 6; i++) koy('ari', { t0: 0.3 + i * 0.22, x: 0.16 + i * 0.12, y: 0.28 + (i % 2) * 0.16, gx: 0.1 + R() * 0.05, gy: 0.07, hz: (i % 2 ? 1 : -1) * (1.2 + R() * 0.4), faz: R() * TAU, r: 0.034 });
    } else if (tur === 'sera') {
      A = ['pembe', 'sari', 'mor', 'turuncu', 'krem', 'mavi'];
      for (i = 0; i < 16; i++) koy('cicek', { t0: 0.05 + i * 0.12, x: 0.06 + (i % 8) * 0.105 + (R() - 0.5) * 0.03, y: (i < 8 ? 0.16 : 0.36) + (i % 2) * 0.07 + (R() - 0.5) * 0.03, r: 0.036 + R() * 0.024, renk: A[i % 6], faz: R() * TAU });
      for (i = 0; i < 8; i++) koy('kelebek', { t0: 0.5 + i * 0.3, x: i % 2 ? 0.92 : -0.05, y: 0.16 + R() * 0.38, vx: (i % 2 ? -1 : 1) * (0.2 + R() * 0.08), faz: R() * TAU, r: 0.03 + R() * 0.012, renk: ['sari', 'mavi', 'pembe', 'turuncu', 'mor'][i % 5] });
    } else if (tur === 'deniz') {
      for (i = 0; i < 24; i++) koy('kabarcik', { t0: R() * 2.4, x: 0.03 + R() * 0.8, vy: 0.2 + R() * 0.16, r: 0.012 + R() * 0.026, faz: R() * TAU });
      for (i = 0; i < 6; i++) koy('balik', { t0: 0.2 + i * 0.35, x: i % 2 ? 0.95 : -0.08, y: 0.16 + (i * 0.37 % 1) * 0.4, vx: (i % 2 ? -1 : 1) * (0.2 + R() * 0.07), faz: R() * TAU, r: 0.042 + R() * 0.018, renk: ['turuncu', 'turkuaz', 'pembe', 'mavi', 'kirmizi', 'yesil'][i] });
      koy('tekne', { t0: 0.1, x: 0.3, vx: 0.045, r: 0.085, faz: 0 }); koy('tekne', { t0: 0.4, x: 0.62, vx: 0.03, r: 0.06, faz: 2 }); koy('su', { t0: 0 });
    } else if (tur === 'kis') {
      for (i = 0; i < 9; i++) koy('isik', { t0: 0.1 + i * 0.35, x: 0.06 + R() * 0.74, y: 0.12 + R() * 0.45, r: 0.09 + R() * 0.06, dur: 2.6 + R() * 0.6, renk: ['255,205,125', '255,185,110', '255,224,160'][i % 3] });
      for (i = 0; i < 34; i++) koy('karTane', { t0: R() * 2.4, x: R() * 0.85, vy: 0.15 + R() * 0.12, r: 0.012 + R() * 0.022, faz: R() * TAU, don: (R() - 0.5) * 1.4 });
    } else if (tur === 'orman') {
      for (i = 0; i < 30; i++) koy('yaprak', { t0: R() * 2.2, x: 0.02 + R() * 0.82, vy: 0.17 + R() * 0.11, r: 0.02 + R() * 0.018, faz: R() * TAU, renk: ['yesil', 'turuncu', 'sari', 'kirmizi'][i % 4] });
      for (i = 0; i < 20; i++) koy('bocek', { t0: 0.1 + R() * 1.2, x: 0.06 + R() * 0.74, y: 0.14 + R() * 0.6, faz: R() * TAU });
    } else if (tur === 'gar') {
      koy('tren', { t0: 0, y: 0.36, w: 0.86, r: 0.072, hz: 0.3 });
    } else if (tur === 'gokyuzu') {
      for (i = 0; i < 6; i++) koy('bulut', { t0: i * 0.15, x: 0.05 + i * 0.15, y: 0.13 + (i % 3) * 0.13, vx: (i % 2 ? -1 : 1) * 0.012, r: 0.06 + R() * 0.03, faz: R() * TAU });
      balonlar(5, 0.1);
    } else if (tur === 'altin50') { // büyük final: ışık çiçekleri + altın dişliler + kuşak kuşak tren, balonlar, kelebekler
      for (i = 0; i < 18; i++) ozelPat.push({ t0: 0.2 + i * 0.42 + R() * 0.12, x: 0.08 + R() * 0.7, y: 0.12 + R() * 0.34, r: 0.12 + R() * 0.08, dur: 1.9, renk: ['255,222,120', '255,170,130', '170,225,255', '190,245,160', '240,170,240', '255,244,190'][i % 6], n: 8 + (i % 4) * 2, don: R() * TAU });
      balonlar(4, 1.6);
      for (i = 0; i < 6; i++) koy('kelebek', { t0: 3 + i * 0.4, x: i % 2 ? 0.92 : -0.05, y: 0.2 + R() * 0.35, vx: (i % 2 ? -1 : 1) * (0.17 + R() * 0.05), faz: R() * TAU, r: 0.034, renk: ['sari', 'mavi', 'pembe', 'turuncu', 'mor', 'krem'][i] });
    }
  }
  // sıradan kazanışta konfeti arasına odanın küçük simgesi karışır
  var ODA_SIMGE = { bal: ['petek', petekCiz], sera: ['cicekpembe', cicekCiz('pembe')], deniz: ['kabarcik', kabarcikCiz], kis: ['kar', karCiz], orman: ['yaprakyesil', yaprakCiz('yesil')], cati: ['yaprakturuncu', yaprakCiz('turuncu')], gar: ['teker', tekerCiz], gokyuzu: ['bulut', bulutCiz] };

  // ---------- kazanma kutlaması (ekran uzayı) ----------
  var kutlaKes = -1, kutlaTur = '', FINAL_SURE = 5.0, ARA_SURE = 3.0, havai = [];
  function kutla(tur, noArg) {
    try {
      var t = simdi();
      var no = bolumNoAl(noArg), oda = odaAl(no), ozel = '';
      var sonNo = (global.BOLUMLER && BOLUMLER.length) || 50;
      if (no && no >= sonNo) { tur = 'final'; ozel = 'altin50'; }                    // 50: en büyük final
      else if (no && no % 5 === 0) { tur = 'ara'; ozel = ODA_KUTLAMA[oda] || 'petek'; if (ozel === 'altin50') ozel = 'gokyuzu'; }   // her odanın sonu: odaya özgü kutlama
      else if (tur === 'ara') tur = undefined;
      var final = tur === 'final', ara = !final && tur === 'ara';
      var yeniSira = final ? 2 : ara ? 1 : 0, eskiSira = kutlaTur === 'final' ? 2 : kutlaTur === 'ara' ? 1 : 0;
      if (kutlaBas >= 0 && t - kutlaBas < 0.6 && yeniSira <= eskiSira) return;   // iki kez çağrılırsa bir kez kutla (ara/finale yükseltme serbest)
      if (eskiSira > yeniSira && kutlaBas >= 0 && t - kutlaBas < (eskiSira === 2 ? FINAL_SURE : ARA_SURE)) return;
      kutlaBas = t; ekranSonZaman = t; kutlaTur = final ? 'final' : ara ? 'ara' : '';
      ekranP.length = 0; havai.length = 0; ozelP.length = 0; ozelPat.length = 0;
      kutlaOda = oda; ozelTur = ozel; KONFETI_RENK = KONFETI_ODA[oda] || KONFETI_ODA.bal;
      FINAL_SURE = ozel === 'altin50' ? 9.5 : 5.0; ARA_SURE = ozel ? 5.2 : 3.0; kutlaKes = -1;
      var R = MF.rnd(9001 + ((tohum = (tohum * 31 + 3) >>> 0) & 1023));
      if (ozel === 'yildiz' || ozel === 'ucurtma') ozelKur(ozel, MF.rnd(5100 + no)); else if (ozel) odaKur(ozel, MF.rnd(5100 + no * 7));
      var i;
      if (final) { finalKur(R); return; }
      if (ara && !ozel) {   // 10. bölüm ara final: normal konfeti + 4 küçük havai ışık (üst bant) + dişliler
        var ay = [[0.30, 0.12], [0.70, 0.12], [0.42, 0.08], [0.58, 0.09]];
        for (i = 0; i < ay.length; i++) { var ar = HAVAI_RENK[i % HAVAI_RENK.length];
          havai.push({ x: ay[i][0], y: ay[i][1], yan: false, bas: 0.25 + i * 0.4, r: 0.07 + R() * 0.03, n: 12 + ((R() * 4) | 0), don: R() * TAU, renk: ar[0], ic: ar[1] }); }
      }
      if (ara && !ozel) {   // ara final: dişlilerden de birkaç altın yıldız fışkırır
        for (i = 0; i < 16; i++) {
          var ks = i % 2 === 0, aa = -Math.PI / 2 + (ks ? 1 : -1) * (0.25 + R() * 0.75), hh = 0.7 + R() * 0.45;
          ekranP.push({ mod: 'yildiz', kose: ks ? 0 : 1, x: 0, y: 0, vx: Math.cos(aa) * hh, vy: Math.sin(aa) * hh, t: -(0.2 + (i / 16) * 1.4 + R() * 0.15), om: 1.3 + R() * 0.3,
            aci: R() * TAU, don: (R() - 0.5) * 5, r: 0.02 + R() * 0.01, renk: R() < 0.7 ? '#ffd23f' : '#ffb63f' });
        }
      }
      for (i = 0; i < EKRAN_SINIR; i++) {
        var sol = i % 2 === 0, gec = (i / EKRAN_SINIR) * 0.55;
        var a = sol ? (-Math.PI / 2 + 0.25 + R() * 0.75) : (-Math.PI / 2 - 0.25 - R() * 0.75);
        var h = 0.75 + R() * 0.75;                        // ekranın kısa kenarı / sn
        ekranP.push({ x: sol ? 0.08 + R() * 0.06 : 0.92 - R() * 0.06, y: 0.5, vx: Math.cos(a) * h, vy: Math.sin(a) * h,
          t: -gec, om: 1.9 - gec * 0.6, aci: R() * TAU, don: (R() - 0.5) * 12, faz: R() * TAU,
          r: 0.016 + R() * 0.014, renk: KONFETI_RENK[(R() * KONFETI_RENK.length) | 0], sekil: i % 9 === 4 ? 3 : R() < 0.2 ? 1 : R() < 0.2 ? 2 : 0 });
      }
    } catch (e) { hata(e); }
  }
  // FINAL: konfeti yağmuru (serbest) + üst şeritte havai fişek ışıkları + köşedeki pirinç dişlilerden fışkıran yıldızlar
  var HAVAI_RENK = [['255,214,110', '#ffe9a8'], ['255,150,120', '#ffd0bf'], ['130,210,255', '#d6f1ff'], ['170,235,140', '#e3fad6'], ['235,160,235', '#f8dcf8']];
  function finalKur(R) {
    var i, YAGMUR = 78, YILDIZ = EKRAN_SINIR - YAGMUR;
    for (i = 0; i < YAGMUR; i++) {     // yukarıdan yavaşça yağan konfeti; alttan çıkınca (süre bitene dek) tepeden yeniden düşer
      ekranP.push({ mod: 'yagmur', x: R(), y: -0.04 - R() * 0.5, vx: 0, vy: 0.16 + R() * 0.14, t: -R() * 1.2, om: 99,
        aci: R() * TAU, don: (R() - 0.5) * 8, faz: R() * TAU, r: 0.014 + R() * 0.012, renk: KONFETI_RENK[(R() * KONFETI_RENK.length) | 0], sekil: R() < 0.2 ? 1 : R() < 0.25 ? 2 : 0, tohum: (R() * 1e6) | 0 });
    }
    for (i = 0; i < YILDIZ; i++) {     // dişlilerden fışkıran yıldızlar (sırayla, 2 köşe)
      var sol = i % 2 === 0, a = -Math.PI / 2 + (sol ? 1 : -1) * (0.25 + R() * 0.75), h = 0.75 + R() * 0.5;
      ekranP.push({ mod: 'yildiz', kose: sol ? 0 : 1, x: 0, y: 0, vx: Math.cos(a) * h, vy: Math.sin(a) * h, t: -(0.3 + (i / YILDIZ) * 2.4 + R() * 0.15), om: 1.4 + R() * 0.4,
        aci: R() * TAU, don: (R() - 0.5) * 5, r: 0.022 + R() * 0.012, renk: R() < 0.7 ? '#ffd23f' : '#ffb63f' });
    }
    // havai fişek: 9 patlama; konumlar göreli: üst %35 bant ya da iki yan şerit (sahne ortası boş kalır)
    var yerler = [[0.30, 0.13], [0.70, 0.11], [0.50, 0.09], [0.055, 0.42], [0.20, 0.19], [0.82, 0.19], [0.945, 0.36], [0.40, 0.17], [0.62, 0.15]];
    for (i = 0; i < yerler.length; i++) {
      var rk = HAVAI_RENK[i % HAVAI_RENK.length];
      havai.push({ x: yerler[i][0], y: yerler[i][1], yan: yerler[i][0] < 0.1 || yerler[i][0] > 0.9, bas: 0.15 + i * 0.36 + R() * 0.1, r: 0.09 + R() * 0.04, n: 14 + ((R() * 5) | 0), don: R() * TAU, renk: rk[0], ic: rk[1] });
    }
  }
  var disliResim = null;
  function disli() {                   // pirinç dişli (önbellek)
    if (kr('kp_cark')) return kr('kp_cark');
    if (disliResim) return disliResim;
    var c = tuval(160, 160), g = c.getContext('2d'), i;
    g.translate(80, 80);
    g.beginPath();
    for (i = 0; i < 12; i++) {
      var a0 = i * TAU / 12;
      g.lineTo(Math.cos(a0 - 0.17) * 58, Math.sin(a0 - 0.17) * 58);
      g.lineTo(Math.cos(a0 - 0.11) * 74, Math.sin(a0 - 0.11) * 74);
      g.lineTo(Math.cos(a0 + 0.11) * 74, Math.sin(a0 + 0.11) * 74);
      g.lineTo(Math.cos(a0 + 0.17) * 58, Math.sin(a0 + 0.17) * 58);
      g.arc(0, 0, 58, a0 + 0.17, a0 + TAU / 12 - 0.17);
    }
    g.closePath();
    var gr = g.createRadialGradient(-20, -25, 5, 0, 0, 80);
    gr.addColorStop(0, '#fff0b0'); gr.addColorStop(0.45, '#e0b04a'); gr.addColorStop(1, '#a06a1c');
    g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = '#5e3a10'; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.lineWidth = 4; g.strokeStyle = 'rgba(94,58,16,0.55)'; g.stroke();
    for (i = 0; i < 5; i++) {         // kollar arası boşluklar
      var b = i * TAU / 5;
      g.beginPath(); g.arc(Math.cos(b) * 26, Math.sin(b) * 26, 9, 0, TAU); g.fillStyle = '#7a4d16'; g.fill();
    }
    g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fillStyle = '#f7dc8a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#5e3a10'; g.stroke();
    return (disliResim = c);
  }
  function disliYeri(kose, ew, eh, m) { var dk = eh > ew * 1.1; return { x: ew * (kose ? (dk ? 0.62 : 0.7) : (dk ? 0.24 : 0.3)), y: Math.min(eh * 0.1, m * 0.11) }; }   // üst şeritte, köşe düğmelerinden uzak
  var HAVAI_AD = ['k_havai', 'k_havai_p', 'k_havai_m'];
  function havaiCiz(ctx, ew, eh, m, T) {
    ctx.save();
    for (var i = 0; i < havai.length; i++) {
      var hv = havai[i], p = (T - hv.bas) / 1.7;
      if (p < 0 || p > 1) continue;
      if (hv.yan && eh > ew * 1.1) continue;   // dikeyde yan şerit yok: yalnız üst bant
      var cx = hv.x * ew, cy = hv.y * eh, R0 = Math.min(hv.r * m * 1.6, hv.yan ? ew * 0.05 : eh * 0.15), e = easeOut(Math.min(1, p * 1.6));
      var al = p < 0.08 ? p / 0.08 : Math.pow(1 - (p - 0.08) / 0.92, 1.5);
      // yumuşak merkez ışığı (yavaş yükselir, yavaş söner: yanıp sönme yok)
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 * al;
      ctx.drawImage(yumusak('rgb(' + hv.renk + ')'), cx - R0 * 0.9, cy - R0 * 0.9, R0 * 1.8, R0 * 1.8);
      ctx.globalCompositeOperation = 'source-over';
      if (bas(ctx, HAVAI_AD[i % 3], cx, cy + R0 * 0.2 * p * p, R0 * 2.7 * (0.12 + 0.88 * e), hv.don, Math.min(1, al * 1.15))) continue;
      ctx.lineCap = 'round';
      for (var k = 0; k < hv.n; k++) {
        var a = hv.don + k * TAU / hv.n, dx = Math.cos(a), dy = Math.sin(a);
        var dus = R0 * 0.18 * p * p;
        var x1 = cx + dx * R0 * e, y1 = cy + dy * R0 * e + dus;
        var e0 = easeOut(Math.max(0, Math.min(1, (p - 0.1) * 1.6)));
        var x0 = cx + dx * R0 * e0, y0 = cy + dy * R0 * e0 + R0 * 0.18 * Math.max(0, p - 0.1) * Math.max(0, p - 0.1);
        ctx.globalAlpha = 0.7 * al;
        ctx.strokeStyle = 'rgba(' + hv.renk + ',1)'; ctx.lineWidth = Math.max(2.5, m * 0.007);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        var rr = m * 0.016 * (1 - p * 0.5);
        ctx.globalAlpha = 0.85 * al;
        ctx.drawImage(yumusak('rgb(' + hv.renk + ')'), x1 - rr, y1 - rr, rr * 2, rr * 2);
        ctx.fillStyle = hv.ic; ctx.beginPath(); ctx.arc(x1, y1, rr * 0.28, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
  function yagmurCiz(ctx, o, dt, ew, eh, m, T) {
    o.y += o.vy * dt * m / eh;
    if (o.y > 1.05) {
      if (T > FINAL_SURE - 2.0) return;                 // son 2 sn: yeni konfeti düşmez, yağmur yavaşça biter
      var R = MF.rnd(o.tohum = (o.tohum * 7 + 13) >>> 0); o.x = R(); o.y = -0.04 - R() * 0.08;
    }
    if (o.y < -0.03) return;
    o.aci += o.don * dt;
    var son = Math.min(1, Math.max(0, (FINAL_SURE + 0.3 - T) / 0.6));
    var px = o.x * ew + Math.sin(o.faz + o.t * 2.2) * m * 0.025, py = o.y * eh, rr = o.r * m;
    ctx.globalAlpha = son;
    konfetiCiz(ctx, px, py, rr, o.aci, o.renk, o.sekil, Math.cos(o.faz + o.t * 4), son);
  }
  function yildizUcur(ctx, o, dt, ew, eh, m) {
    if (o.t > o.om) return;
    if (!o.cikti) { var dy = disliYeri(o.kose, ew, eh, m); o.x = dy.x / ew; o.y = dy.y / eh; o.cikti = 1; }
    var kk = Math.exp(-0.9 * dt); o.vx *= kk; o.vy *= kk; o.vy += 1.1 * dt;
    o.x += o.vx * dt * m / ew; o.y += o.vy * dt * m / eh; o.aci += o.don * dt;
    var uu = o.t / o.om, al = uu < 0.7 ? 1 : (1 - uu) / 0.3;
    if (o.y > 0.4) al *= Math.max(0, 1 - (o.y - 0.4) / 0.08);   // sahnenin ortasına inmeden söner
    if (al <= 0.01) return;
    var r = o.r * m * Math.min(1, 0.3 + o.t * 5);
    yildizCiz(ctx, o.x * ew, o.y * eh, r, o.aci, o.renk, al);
  }
  function cizEkran(ctx, ew, eh, zaman) {
    try {
      if (kutlaBas < 0) return;
      var t = simdi(), dt = Math.min(0.05, Math.max(0, t - ekranSonZaman)); ekranSonZaman = t;
      var T = t - kutlaBas, final = kutlaTur === 'final';
      if (T > (final ? FINAL_SURE : kutlaTur === 'ara' ? ARA_SURE : KUTLA_SURE) + 0.4) { kutlaBas = -1; kutlaTur = ''; ozelTur = ''; ozelP.length = 0; ozelPat.length = 0; ekranP.length = 0; havai.length = 0; return; }
      var m = Math.min(ew, eh), cx = ew / 2, cy = eh * 0.14;   // ışık yalnız üst %35'te: ortadaki sonucu örtmesin
      ctx.save();
      if (kutlaKes >= 0) { var kk0 = 1 - (t - kutlaKes) / 0.35; if (kk0 <= 0) { ctx.restore(); kutlaBas = -1; kutlaKes = -1; kutlaTur = ''; ozelTur = ''; ozelP.length = 0; ozelPat.length = 0; ekranP.length = 0; havai.length = 0; return; } ctx.translate(0, -(1 - kk0) * (1 - kk0) * eh); }
      if (ozelTur === 'altin50') {   // büyük finalde pano hafifçe akşam olur: ışıklar parlasın, makine geride kalsın; Feza'nın köşesi aydınlık
        var pk = Math.min(1, T / 0.8) * Math.min(1, Math.max(0, (FINAL_SURE + 0.2 - T) / 0.8)), pg = ctx.createRadialGradient(ew * 0.5, eh * 0.34, 0, ew * 0.5, eh * 0.34, Math.max(ew, eh) * 0.62);
        pg.addColorStop(0, 'rgba(38,22,74,' + (0.62 * pk) + ')'); pg.addColorStop(0.55, 'rgba(38,22,74,' + (0.5 * pk) + ')'); pg.addColorStop(1, 'rgba(38,22,74,0)'); ctx.fillStyle = pg; ctx.fillRect(0, 0, ew, eh);
      }
      // büyük ışık patlaması: yumuşak, yavaş dönen ışınlar (yanıp sönme yok: tek yükselip sönen eğri)
      var u = T / KUTLA_SURE;
      var aIs = u < 0.12 ? easeOut(u / 0.12) : Math.max(0, 1 - (u - 0.12) / 0.88); aIs = aIs * aIs * (3 - 2 * aIs);
      if (aIs > 0.01) {
        var R0 = Math.min(m * (0.2 + 0.18 * easeOut(Math.min(1, u * 1.5))), eh * 0.105 * (0.55 + 0.45 * easeOut(Math.min(1, u * 1.5))));
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, ew, eh * 0.35); ctx.clip();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.55 * aIs;
        var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, R0 * 1.6);
        var IS = ISIK_ODA[kutlaOda] || ISIK_ODA.bal; gr.addColorStop(0, 'rgba(' + IS[0] + ',1)'); gr.addColorStop(0.35, 'rgba(' + IS[1] + ',0.55)'); gr.addColorStop(1, 'rgba(' + IS[2] + ',0)');
        ctx.fillStyle = gr; ctx.fillRect(cx - R0 * 1.6, cy - R0 * 1.6, R0 * 3.2, R0 * 3.2);
        ctx.globalAlpha = 0.3 * aIs;
        ctx.translate(cx, cy); ctx.rotate(T * 0.25);
        var gr2 = ctx.createRadialGradient(0, 0, R0 * 0.1, 0, 0, R0 * 1.9);
        gr2.addColorStop(0, 'rgba(' + IS[3] + ',1)'); gr2.addColorStop(0.5, 'rgba(' + IS[4] + ',0.5)'); gr2.addColorStop(1, 'rgba(' + IS[5] + ',0)');
        ctx.fillStyle = gr2; ctx.beginPath();
        for (var k = 0; k < 14; k++) {
          var a0 = k * TAU / 14, w = TAU / 14 * 0.32;
          ctx.moveTo(0, 0); ctx.arc(0, 0, R0 * 1.9, a0 - w, a0 + w); ctx.closePath();
        }
        ctx.fill();
        ctx.restore();
        ctx.globalCompositeOperation = 'source-over';
        // birkaç büyük yıldız ışık halkası üzerinde
        for (k = 0; k < 5; k++) {
          var ak = -Math.PI / 2 + (k - 2) * 0.5, rk = R0 * (0.55 + 0.25 * easeOut(Math.min(1, u * 2)));
          var sk = m * 0.035 * (k === 2 ? 1.35 : 1) * easeOut(Math.min(1, u * 4));
          yildizCiz(ctx, cx + Math.cos(ak) * rk * 1.3, cy + Math.sin(ak) * rk * 0.6 + rk * 0.35, sk, T * 0.8 + k, '#ffd23f', aIs);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      if (ozelTur) ozelCiz(ctx, ew, eh, m, T, final ? FINAL_SURE : ARA_SURE);
      if (ozelTur === 'altin50') altinDisliler(ctx, ew, eh, m, T, FINAL_SURE);
      if (final || (kutlaTur === 'ara' && !ozelTur)) {
        havaiCiz(ctx, ew, eh, m, T);
        // köşelerde dönen pirinç dişliler (ölçek yumuşak girip çıkar)
        var SS = final ? FINAL_SURE : ARA_SURE, dg = T < 0.5 ? easeOut(T / 0.5) : (T > SS - 0.8 ? Math.max(0, (SS - T) / 0.8) : 1);
        if (dg > 0.01) {
          for (var d = 0; d < 2; d++) {
            var dy_ = disliYeri(d, ew, eh, m), dr = m * 0.068 * dg;
            ctx.save(); ctx.globalAlpha = Math.min(1, dg * 1.2); ctx.translate(dy_.x, dy_.y); ctx.rotate((d ? -1 : 1) * T * 1.6);
            ctx.drawImage(disli(), -dr, -dr, dr * 2, dr * 2); ctx.restore();
          }
        }
      }
      // konfeti (göreli koordinat → ekran; hız kısa kenar ölçeğinde)
      for (var i = 0; i < ekranP.length; i++) {
        var o = ekranP[i];
        o.t += dt; if (o.t < 0) continue;
        if (o.mod === 'yagmur') { yagmurCiz(ctx, o, dt, ew, eh, m, T); continue; }
        if (o.mod === 'yildiz') { yildizUcur(ctx, o, dt, ew, eh, m); continue; }
        if (o.t > o.om) continue;
        var kk = Math.exp(-1.7 * dt); o.vx *= kk; o.vy *= kk; o.vy += 0.9 * dt;
        o.x += o.vx * dt * m / ew; o.y += o.vy * dt * m / eh; o.aci += o.don * dt;
        var uu = o.t / o.om, al = uu < 0.75 ? 1 : (1 - uu) / 0.25;
        var px = o.x * ew + Math.sin(o.faz + o.t * 4) * m * 0.006, py = o.y * eh, rr = o.r * m;
        ctx.globalAlpha = al;
        if (o.sekil === 3) { var sm = ODA_SIMGE[kutlaOda]; if (sm) oyuncak(ctx, sm[0], px, py, rr * 1.35, o.aci * 0.4, al, sm[1]); else yildizCiz(ctx, px, py, rr, o.aci * 0.4, '#ffd23f', al); continue; }
        konfetiCiz(ctx, px, py, rr, o.aci, o.renk, o.sekil, Math.cos(o.faz + o.t * 5), al);
      }
      ctx.restore();
    } catch (e) { hata(e); try { ctx.restore(); } catch (x) {} }
  }

  function sifirla() { parcaciklar.length = 0; izler = {}; kaynaklar = {}; }
  function kutlaniyor() { return kutlaBas >= 0; }
  function sayi() { return parcaciklar.length + ekranP.length; }

  var EFEKT = global.EFEKT = global.EFEKT || {};
  EFEKT.patlat = patlat; EFEKT.guncelle = guncelle; EFEKT.kutla = kutla; EFEKT.cizEkran = cizEkran; EFEKT.sifirla = sifirla;
  EFEKT.ciz = function (ctx) { sonCtx = ctx; ciz(ctx); };
  // iz(p[, ctx]): sahne uzayında topun arkasına yumuşak iz; topu çizmeden ÖNCE çağır
  EFEKT.iz = function (p, ctx) { if (ctx) sonCtx = ctx; if (p) p._efektCtx = ctx || null; iz(p); };
  EFEKT.izSil = function (p) { if (p && p.id != null) delete izler[p.id]; else izler = {}; };
  EFEKT.tren = trenCiz; EFEKT.trenHazir = trenHazir; EFEKT.kopru = kopruCiz; EFEKT.saten = saten; EFEKT.bas = bas; EFEKT.konfeti = konfetiCiz;   // arayuz.js ödülleri de kullanır
  EFEKT.kutlaniyor = kutlaniyor; EFEKT.sayi = sayi;

  // kazanınca motor kutla() çağırmasa da kutlama olsun (iki kez çağrı tek kutlama sayılır)
  try { global.OLAY && OLAY.on && OLAY.on('kazandi', function (d) { var n = (global.BOLUMLER && BOLUMLER.length) || 10; kutla(d && d.no >= n ? 'final' : (d && d.no % 5 === 0 && d.no < n ? 'ara' : undefined), d && d.no); }); } catch (e) { hata(e); }
  try { global.OLAY && OLAY.on && OLAY.on('hedef', hedefParilti); } catch (e) { hata(e); }
  try { global.OLAY && OLAY.on && OLAY.on('sifirlandi', function () { izler = {}; }); } catch (e) { hata(e); }
  try { global.OLAY && OLAY.on && OLAY.on('bolumBasladi', function () { onYukle(); if (kutlaBas >= 0 && kutlaKes < 0) kutlaKes = simdi(); }); } catch (e) { hata(e); }
})(window);
