/* Mucit Feza — yeni parça tipleri (PLAN100.md §2, parca2 ajanı). PARCA.TIPLER'e ekler. parcalar.js'e DOKUNMAZ.
 *
 *   tip        boy w×h   gövde                                          notlar
 *   miknatis   110×110   at nalı: sırt + iki kol (statik)               donebilir; ağız yönü = pervane gibi: ayna 1 → sağa, -1 → sola, aci eğim (π/2 → aşağı)
 *                        çekim alanı: kutuptan ileri 260, yanlara 80+0.45·u  yalnız METAL (top + ozellik.metal:true, sarkaç topu) çekilir; kutu/ahşap top/araba etkilenmez
 *   firlatici  200×130   taban + direk + eğik kol (statik) + kaşık      donebilir; ayna 1 → sağa-yukarı 45° fırlatır; yere: y = 939; kaşığa düşen TOP tutulur, yay çarpar, aynı hızla fırlar
 *   asansor    220×60    ozellik.w (200) × 24 platform, kinematik       donebilir; dikey (vars.) ayna 1 yukarı / -1 aşağı; yatay (ozellik.yon ya da aci≈π/2) ayna 1 sağa / -1 sola
 *                        ozellik.yol (300), ozellik.hiz (85 birim/sn)    Çalıştır'la başlar: 0,5 sn bekler, gider, 0,5 sn bekler, geri gelir
 */
(function (global) {
  'use strict';
  var M = global.Matter, PARCA = global.PARCA = global.PARCA || {}, MF = global.MF || { rnd: function (s) { s = s || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }, hata: function () {} };
  if (!M) return;
  var T = PARCA.TIPLER = PARCA.TIPLER || {};
  function hata(e) { try { MF.hata('parca2', e); } catch (x) {} }
  function simdi() { return (global.performance ? performance.now() : Date.now()) / 1000; }
  function fz() { try { if (global.OYUN && OYUN.simZaman) { var t = OYUN.simZaman(); if (typeof t === 'number' && isFinite(t)) return t; } } catch (e) {} return simdi(); }
  function ses(ad, guc) { try { global.SES && SES.cal && SES.cal(ad, guc); } catch (e) { hata(e); } }
  function efekt(t, x, y, v) { try { global.EFEKT && EFEKT.patlat && EFEKT.patlat(t, x, y, v); } catch (e) { hata(e); } }
  function hashId(id) { var s = String(id == null ? 'x' : id), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ayna(p) { return p.ayna === -1 ? -1 : 1; }
  var PI = Math.PI;

  // ---------- çizim yardımcıları (parcalar.js'dekilerin kopyası; o dosya dışarı açmıyor) ----------
  var KONTUR = '#3b2312';
  function yuvarlakDik(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function golge(c, x, y, rx, ry, a) { c.save(); c.fillStyle = 'rgba(45,22,6,' + (a || 0.22) + ')'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, PI * 2); c.fill(); c.restore(); }
  function ahsapDolgu(c, y0, h, koyu) {
    var g = c.createLinearGradient(0, y0, 0, y0 + h);
    if (koyu) { g.addColorStop(0, '#c98b4a'); g.addColorStop(0.5, '#a96a32'); g.addColorStop(1, '#7f4a20'); }
    else { g.addColorStop(0, '#f6cf8a'); g.addColorStop(0.45, '#dea45a'); g.addColorStop(1, '#b8773a'); }
    return g;
  }
  function pirincDolgu(c, x0, y0, x1, y1) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#fff3be'); g.addColorStop(0.35, '#f0c35a'); g.addColorStop(0.7, '#c58f2c'); g.addColorStop(1, '#8a5d18');
    return g;
  }
  function bakirDolgu(c, x0, y0, x1, y1) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#ffd6b0'); g.addColorStop(0.35, '#e48a4e'); g.addColorStop(0.75, '#b25a2a'); g.addColorStop(1, '#7a3816');
    return g;
  }
  function celikDolgu(c, x0, y0, x1, y1) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#f4f7fa'); g.addColorStop(0.4, '#b9c3cd'); g.addColorStop(0.8, '#76818d'); g.addColorStop(1, '#4a545f');
    return g;
  }
  function tahta(c, w, h, tohum, koyu, golgesiz) {
    var x = -w / 2, y = -h / 2, r = Math.min(10, h / 2);
    if (!golgesiz) { c.save(); c.translate(5, 7); c.fillStyle = 'rgba(45,22,6,0.22)'; yuvarlakDik(c, x, y, w, h, r); c.fill(); c.restore(); }
    yuvarlakDik(c, x, y, w, h, r); c.fillStyle = ahsapDolgu(c, y, h, koyu); c.fill();
    c.save(); yuvarlakDik(c, x, y, w, h, r); c.clip();
    var R = MF.rnd(tohum); c.strokeStyle = koyu ? 'rgba(70,35,10,0.35)' : 'rgba(120,64,20,0.32)'; c.lineWidth = 1.6;
    var n = Math.max(2, Math.round(h / 7));
    for (var i = 0; i < n; i++) {
      var yy = y + h * (i + 0.5) / n + (R() - 0.5) * 3, a = 1 + R() * 2.5, f = 0.01 + R() * 0.02, ph = R() * 6;
      c.beginPath();
      for (var xx = x; xx <= x + w; xx += 12) { var v = yy + Math.sin(xx * f + ph) * a; if (xx === x) c.moveTo(xx, v); else c.lineTo(xx, v); }
      c.stroke();
    }
    c.fillStyle = 'rgba(255,245,215,0.45)'; c.fillRect(x, y + 2, w, Math.max(2, h * 0.16));
    c.restore();
    c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; yuvarlakDik(c, x, y, w, h, r); c.stroke();
  }
  function vida(c, x, y, r) {
    c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fillStyle = pirincDolgu(c, x - r, y - r, x + r, y + r); c.fill();
    c.lineWidth = 1.8; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.2); c.lineTo(x + r * 0.6, y + r * 0.2); c.lineWidth = 1.6; c.strokeStyle = 'rgba(70,40,10,0.8)'; c.stroke();
  }
  function disli(c, x, y, r, dis, aci) { // küçük pirinç dişli (asansör tekerleği)
    c.save(); c.translate(x, y); c.rotate(aci); c.beginPath();
    for (var i = 0; i < dis * 2; i++) { var a = i * PI / dis, rr = (i % 2) ? r * 0.74 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = pirincDolgu(c, -r, -r, r, r); c.fill(); c.lineWidth = 2.6; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.arc(0, 0, r * 0.3, 0, PI * 2); c.fillStyle = '#5a3a14'; c.fill(); c.stroke();
    c.restore();
  }

  // ---------- fizik yardımcıları ----------
  var onb = { z: -1, dunya: null, liste: [] };
  function dinamikler(dunya) {
    var z = fz();
    if (onb.dunya === dunya && Math.abs(z - onb.z) < 0.003) return onb.liste;
    var l = [];
    try { var tum = M.Composite.allBodies(dunya); for (var i = 0; i < tum.length; i++) if (!tum[i].isStatic && !tum[i].isSensor) l.push(tum[i]); } catch (e) { hata(e); }
    onb = { z: z, dunya: dunya, liste: l };
    return l;
  }
  function govdeEkle(p, dunya, govdeler, kisitlar) {
    govdeler.forEach(function (g) { g.parca = p; if (g.parts) g.parts.forEach(function (q) { q.parca = p; }); });
    p.govdeler = (p.govdeler || []).concat(govdeler);
    p.kisitlar = (p.kisitlar || []).concat(kisitlar || []);
    if (dunya) M.Composite.add(dunya, govdeler.concat(kisitlar || []));
  }
  function govdeGoster(p) { return p.govdeler && p.govdeler[0]; }
  // tutam: verilen yerel (tasarım) koordinatını sahneye çeviren işlev. Dönüşüm pervane ile aynı: önce ayna (x), sonra aci*ayna kadar dönüş.
  function xfYap(p, ox, oy) {
    var s = ayna(p), a = (p.aci || 0) * s, ca = Math.cos(a), sa = Math.sin(a);
    return {
      s: s, a: a,
      ileri: function (dx, dy) { var lx = (dx - ox) * s, ly = dy - oy; return { x: p.x + lx * ca - ly * sa, y: p.y + lx * sa + ly * ca }; },
      geri: function (x, y) { var rx = x - p.x, ry = y - p.y, lx = rx * ca + ry * sa, ly = -rx * sa + ry * ca; return { x: lx * s + ox, y: ly + oy }; },
      yon: function (dx, dy) { var lx = dx * s, ly = dy; return { x: lx * ca - ly * sa, y: lx * sa + ly * ca }; }
    };
  }
  function cubuk(xf, x1, y1, x2, y2, kalin, etiket, ek) {   // tasarım uzayında iki nokta arası statik çubuk
    var A = xf.ileri(x1, y1), B = xf.ileri(x2, y2), dx = B.x - A.x, dy = B.y - A.y, L = Math.sqrt(dx * dx + dy * dy) + 2;
    return M.Bodies.rectangle((A.x + B.x) / 2, (A.y + B.y) / 2, L, kalin, Object.assign({ isStatic: true, angle: Math.atan2(dy, dx), friction: 0.3, frictionStatic: 0.5, restitution: 0.08, label: etiket }, ek || {}));
  }
  function ikonCiz(tip, c, x, y, r, z, cfg) {
    try {
      var t = T[tip], p = ikonCiz[tip] || (ikonCiz[tip] = { id: 'ikon-' + tip, tip: tip, x: 0, y: 0, aci: cfg.aci || 0, ayna: 1, ozellik: cfg.oz || {}, govdeler: [], kisitlar: [], durum: {} });
      var s = (2 * r * (cfg.k || 0.92)) / Math.max(cfg.w, cfg.h);
      c.save(); c.translate(x, y); c.scale(s, s); c.translate(-(cfg.cx || 0), -(cfg.cy || 0)); t.ciz(c, p, z || 0); c.restore();
    } catch (e) { hata(e); }
  }

  // ======================= METAL TOP (çizim) =======================
  // top + ozellik.metal:true → çelik top gibi görünür (fizik aynı). parcalar.js dosyasına dokunmadan yalnız ciz sarmalanır.
  if (T.top && !T.top.__metalSarmal) {
    var topCiz = T.top.ciz;
    T.top.__metalSarmal = true;
    T.top.ciz = function (c, p, z) {
      var oz = p.ozellik;
      if (!(oz && oz.metal)) return topCiz.call(T.top, c, p, z);
      if (p.durum && p.durum.sepette && !c.__sepetCiz && simdi() - p.durum.sepette < 0.15) return;
      var g = govdeGoster(p), px = g ? g.position.x : p.x, py = g ? g.position.y : p.y, ac = g ? g.angle : (p.aci || 0), r = oz.r || 32;
      golge(c, px + 4, py + r * 0.95, r * 0.8, r * 0.2, 0.2);
      c.save(); c.translate(px, py);
      c.beginPath(); c.arc(0, 0, r, 0, PI * 2);
      var gd = c.createRadialGradient(-r * 0.38, -r * 0.42, r * 0.1, 0, 0, r * 1.05);
      gd.addColorStop(0, '#f6f9fc'); gd.addColorStop(0.25, '#b4c0cc'); gd.addColorStop(0.7, '#56626f'); gd.addColorStop(1, '#262d35');
      c.fillStyle = gd; c.fill();
      c.save(); c.beginPath(); c.arc(0, 0, r - 1, 0, PI * 2); c.clip(); c.rotate(ac);   // dönen mavi şerit (yuvarlandığı görülsün)
      c.fillStyle = 'rgba(70,130,210,0.85)'; c.fillRect(-r, -r * 0.15, r * 2, r * 0.3);
      c.beginPath(); c.arc(0, 0, r * 0.2, 0, PI * 2); c.fillStyle = '#d8e4f0'; c.fill(); c.lineWidth = 2; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
      c.beginPath(); c.ellipse(-r * 0.36, -r * 0.42, r * 0.22, r * 0.13, -0.7, 0, PI * 2); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
      c.beginPath(); c.arc(0, 0, r, 0, PI * 2); c.lineWidth = 4.5; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
    };
  }

  // ======================= MIKNATIS =======================
  // Tasarım uzayı: merkez (0,0), ağız +x. Sırt yayı yarıçap 34 (kalınlık 30), kollar x≤50. Kutup noktası (56, 0).
  var MK_KUTUP = 56, MK_L = 260, MK_A = 0.30;
  function metalMi(b) {
    var q = b.parca; if (!q) return false;
    if (q.tip === 'sarkac') return true;
    return q.tip === 'top' && !!(q.ozellik && q.ozellik.metal === true);
  }
  function mkYon(p) { var s = ayna(p), a = (p.aci || 0) * s; return { x: Math.cos(a) * s, y: Math.sin(a) * s }; }
  function mkProfil(d) {   // çekim şiddeti (0..1): çok yakında kesilir (tutup bırakmaz), orta menzilde en güçlü, uzakta söner
    if (d < 30) return 0; if (d < 80) return (d - 30) / 50; if (d < 140) return 1;
    return Math.max(0, 1 - (d - 140) / 170);
  }
  T.miknatis = {
    ad: 'miknatis', tepsi: true, donebilir: true, boy: { w: 110, h: 110 },
    olustur: function (p, dunya) {
      var xf = xfYap(p, 0, 0), o = { chamfer: { radius: 5 } };
      govdeEkle(p, dunya, [
        cubuk(xf, -34, -49, -34, 49, 30, 'miknatis', o),
        cubuk(xf, -22, -34, 50, -34, 30, 'miknatis', o),
        cubuk(xf, -22, 34, 50, 34, 30, 'miknatis', o)
      ]);
      // sırt çubuğu uzunluğu 98+2, kalınlık 30 (x −49…−19): kollar sırta kadar uzanır
    },
    guncelle: function (p, dt, dunya) {
      var d = p.durum, z = simdi(), v = mkYon(p), nx = -v.y, ny = v.x;
      var kx = p.x + v.x * MK_KUTUP, ky = p.y + v.y * MK_KUTUP, guc = (p.ozellik && p.ozellik.guc) || 1;
      var l = dinamikler(dunya), cekilen = 0;
      for (var i = 0; i < l.length; i++) {
        var b = l[i]; if (b.damla || b.parent !== b || !metalMi(b)) continue;
        var dx = b.position.x - kx, dy = b.position.y - ky, u = dx * v.x + dy * v.y, w = dx * nx + dy * ny;
        if (u < -60 || u > MK_L || Math.abs(w) > 80 + 0.45 * Math.max(u, 0)) continue;
        var dist = Math.sqrt(dx * dx + dy * dy); if (dist < 1) continue;
        var f = mkProfil(dist); if (f <= 0) continue;
        var bv = b.velocity, art = MK_A * guc * f, vx = bv.x - dx / dist * art, vy = bv.y - dy / dist * art;
        vx *= 0.995; vy *= 0.995;                                   // enerji kazanıp yörüngede dönmesin
        var sp = Math.sqrt(vx * vx + vy * vy); if (sp > 13) { vx *= 13 / sp; vy *= 13 / sp; }
        M.Body.setVelocity(b, { x: vx, y: vy }); cekilen++;
      }
      if (cekilen) {
        d.cekZ = z;
        if (!d.sesli) { d.sesli = true; ses('tik', 0.35); }
      }
    },
    ciz: function (c, p, zaman) {
      var d = p.durum || {}, z = simdi(), s = ayna(p), a = (p.aci || 0) * s;
      var cek = d.cekZ && z - d.cekZ < 0.25;
      golge(c, p.x + 4, p.y + 56, 52, 8, 0.2);   // dönmeyen yumuşak gölge
      c.save(); c.translate(p.x, p.y); c.rotate(a); c.scale(s, 1);
      // çekim halkaları: kutba doğru yavaşça daralan yumuşak yaylar (her zaman çok hafif, çekerken biraz belirgin)
      c.lineCap = 'round';
      for (var k = 0; k < (String(p.id).indexOf('ikon-') === 0 ? 0 : 3); k++) {
        var ph = (z * 0.32 + k / 3) % 1, rr = 36 + (1 - ph) * 190, al = Math.sin(ph * PI) * (cek ? 0.55 : 0.22);
        c.globalAlpha = al; c.beginPath(); c.arc(MK_KUTUP, 0, rr, -0.85, 0.85);
        c.lineWidth = 7; c.strokeStyle = 'rgba(150,50,40,0.5)'; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#fff4e6'; c.stroke();
      }
      c.globalAlpha = 1;
      // at nalı: dış kontur, kırmızı gövde, açık yansıma
      function yol() { c.beginPath(); c.moveTo(30, -34); c.lineTo(0, -34); c.arc(0, 0, 34, -PI / 2, PI / 2, true); c.lineTo(30, 34); }
      c.lineJoin = 'round';
      c.save(); c.translate(4, 6); yol(); c.lineWidth = 36; c.strokeStyle = 'rgba(45,22,6,0.22)'; c.stroke(); c.restore();
      yol(); c.lineWidth = 38; c.strokeStyle = KONTUR; c.lineCap = 'butt'; c.stroke();
      yol(); c.lineWidth = 30; c.strokeStyle = '#d8352a'; c.stroke();
      yol(); c.lineWidth = 8; c.strokeStyle = '#ee6a58'; c.save(); c.translate(-2, -2); c.stroke(); c.restore();
      c.save(); yol(); c.lineWidth = 30; c.clip();
      c.restore();
      // sırtta pirinç vida + kutup başlıkları (çelik)
      vida(c, -34, 0, 4); vida(c, -34, -26, 3); vida(c, -34, 26, 3);
      [-1, 1].forEach(function (sg) {
        var y0 = sg < 0 ? -49 : 19;
        yuvarlakDik(c, 30, y0, 20, 30, 4); c.fillStyle = celikDolgu(c, 30, y0, 50, y0 + 30); c.fill(); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(34, y0 + 4, 4, 22);
      });
      c.restore();
    },
    ikon: function (c, x, y, r, z) { ikonCiz('miknatis', c, x, y, r, z, { w: 150, h: 120, cx: 10, cy: 0, k: 0.9, aci: 0 }); }
  };

  // ======================= FIRLATICI =======================
  // Tasarım uzayı (mancınık, ağız/fırlatma yönü +x): mil (0,0); kol uzunluğu 80; dinlenme açısı a0 → kaşık (-72,+35) sol-altta.
  // Merkez (görünür kutunun ortası) tasarımda (-37, 25). Taban üstü y=62, alt y=86 (yere: p.y = 939).
  var FR_L = 80, FR_A0 = PI - 0.45, FR_A1 = 1.25 * PI, FR_DX = -37, FR_DY = 25, FR_BEKLE = 0.18, FR_SAVUR = 0.2, FR_GERI = 0.7, FR_GUC = 13;
  function frKasik(alfa) { return { x: FR_L * Math.cos(alfa), y: FR_L * Math.sin(alfa) }; }
  function frTopPos(alfa) { var k = frKasik(alfa), th = alfa - FR_A0, cs = Math.cos(th), sn = Math.sin(th); return { x: k.x - (-21) * sn, y: k.y + (-21) * cs }; }
  function frEase(u) { u = Math.max(0, Math.min(1, u)); return u * u * (0.35 + 0.65 * u); }
  T.firlatici = {
    ad: 'firlatici', tepsi: true, donebilir: true, boy: { w: 200, h: 130 },
    olustur: function (p, dunya) {
      var xf = xfYap(p, FR_DX, FR_DY), k = frKasik(FR_A0), g = [], o = { chamfer: { radius: 4 } };
      g.push(cubuk(xf, -110, 74, 55, 74, 24, 'firlatici', Object.assign({ friction: 0.5 }, o)));               // taban
      g.push(cubuk(xf, 0, 8, 0, 62, 22, 'firlatici', o));                                                       // direk
      g.push(cubuk(xf, 0, 0, k.x, k.y, 12, 'firlatici', Object.assign({ friction: 0.1 }, o)));                  // kol (üstüne düşen kaşığa kayar)
      // kaşık (dinlenme konumunda): zemin + iki eğik duvar
      g.push(cubuk(xf, k.x - 24, k.y + 16, k.x + 24, k.y + 16, 14, 'firlatici', { friction: 0.25 }));
      g.push(cubuk(xf, k.x - 24, k.y + 16, k.x - 58, k.y - 26, 12, 'firlatici', { friction: 0.25 }));
      g.push(cubuk(xf, k.x + 24, k.y + 16, k.x + 50, k.y - 22, 12, 'firlatici', { friction: 0.25 }));
      govdeEkle(p, dunya, g);
      p.durum.faz = 0; p.durum.t = 0; p.durum.alfa = FR_A0;
    },
    guncelle: function (p, dt, dunya) {
      var d = p.durum, xf = xfYap(p, FR_DX, FR_DY), guc = (p.ozellik && p.ozellik.guc) || FR_GUC;
      d.t += dt;
      if (d.faz === 0) {
        var l = dinamikler(dunya), kt = frTopPos(FR_A0);
        for (var i = 0; i < l.length; i++) {
          var b = l[i]; if (b.parent !== b || !b.parca || b.parca.tip !== 'top') continue;
          var q = xf.geri(b.position.x, b.position.y), bv = b.velocity;
          if (Math.abs(q.x - kt.x) < 40 && Math.abs(q.y - kt.y) < 36 && Math.sqrt(bv.x * bv.x + bv.y * bv.y) < 7) {
            d.ball = b; d.faz = 1; d.t = 0; ses('tik', 0.4); break;
          }
        }
      } else if (d.faz === 1) {
        if (d.t >= FR_BEKLE) {
          var b2 = d.ball; d.faz = 2; d.t = 0;
          if (b2 && b2.collisionFilter) { d.mask0 = b2.collisionFilter.mask; b2.collisionFilter.mask = 0; }
          var q2 = b2 ? xf.geri(b2.position.x, b2.position.y) : null, kt2 = frTopPos(FR_A0);
          d.off = q2 ? { x: q2.x - kt2.x, y: q2.y - kt2.y } : { x: 0, y: 0 };
        }
      }
      if (d.faz === 2) {
        var u = d.t / FR_SAVUR, al = FR_A0 + (FR_A1 - FR_A0) * frEase(u), bl = Math.max(0, 1 - u / 0.4);
        d.alfa = al;
        var b3 = d.ball;
        if (b3) {
          var tp = frTopPos(al), W = xf.ileri(tp.x + d.off.x * bl, tp.y + d.off.y * bl);
          M.Body.setPosition(b3, W, false); M.Body.setVelocity(b3, { x: 0, y: 0 }); M.Body.setAngularVelocity(b3, 0);
        }
        if (u >= 1) {   // bırak: sabit yön, sabit hız
          if (b3) {
            var tp2 = frTopPos(FR_A1), W2 = xf.ileri(tp2.x, tp2.y), dv = xf.yon(0.7071, -0.7071);
            if (d.mask0 != null) b3.collisionFilter.mask = d.mask0;
            M.Body.setPosition(b3, W2, false); M.Body.setVelocity(b3, { x: dv.x * guc, y: dv.y * guc });
            ses('yay', 1); efekt('yildiz', W2.x, W2.y);
          }
          d.ball = null; d.faz = 3; d.t = 0;
        }
      } else if (d.faz === 3) {
        var uu = d.t / FR_GERI, e2 = uu < 0.12 ? 0 : (uu - 0.12) / 0.88, a3 = FR_A1 + 0.25 * Math.sin(Math.min(1, uu / 0.12) * PI / 2);
        d.alfa = uu < 0.12 ? a3 : (FR_A1 + 0.25) + (FR_A0 - FR_A1 - 0.25) * (e2 * e2 * (3 - 2 * e2));
        if (d.t >= FR_GERI) { d.faz = 0; d.alfa = FR_A0; d.t = 0; }
      } else d.alfa = FR_A0;
    },
    ciz: function (c, p, zaman) {
      var d = p.durum || {}, alfa = d.alfa == null ? FR_A0 : d.alfa, s = ayna(p), a = (p.aci || 0) * s, tohum = hashId(p.id);
      c.save(); c.translate(p.x, p.y); c.rotate(a); c.scale(s, 1); c.translate(-FR_DX, -FR_DY);
      var ca = Math.cos(alfa), sa = Math.sin(alfa), k = frKasik(alfa), tl = { x: -ca * 30, y: -sa * 30 };
      golge(c, -27, 88, 96, 10, 0.24);
      // taban
      c.save(); c.translate(-27, 74); tahta(c, 165, 24, tohum + 5, true); c.restore();
      vida(c, -96, 74, 3.5); vida(c, 42, 74, 3.5); vida(c, -27, 74, 3);
      // yay (bakır helezon): kolun arka ucundan tabana
      var bx = 28, by = 62, ax = tl.x, ay = tl.y, dx = bx - ax, dy = by - ay, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(ax, ay);
      var n = 7;
      for (var i = 0; i < n; i++) { var t0 = (i + 0.5) / n, sg = (i % 2) ? -1 : 1; c.lineTo(ax + dx * t0 + px * 9 * sg, ay + dy * t0 + py * 9 * sg); }
      c.lineTo(bx, by); c.lineWidth = 8; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#d27a3c'; c.stroke();
      // direk
      c.beginPath(); c.moveTo(-14, 62); c.lineTo(-9, 4); c.lineTo(9, 4); c.lineTo(14, 62); c.closePath();
      c.fillStyle = ahsapDolgu(c, 0, 62, true); c.fill(); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
      vida(c, 0, 24, 3.2); vida(c, 0, 46, 3.2);
      // kol (arka uç dahil) + karşı ağırlık
      c.save(); c.translate(0, 0); c.rotate(alfa); c.translate((FR_L - 30) / 2, 0); tahta(c, FR_L + 30, 14, tohum + 9, false); c.restore();
      c.beginPath(); c.arc(tl.x, tl.y, 12, 0, PI * 2); c.fillStyle = bakirDolgu(c, tl.x - 12, tl.y - 12, tl.x + 12, tl.y + 12); c.fill(); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
      // kaşık
      c.save(); c.translate(k.x, k.y); c.rotate(alfa - FR_A0);
      c.beginPath(); c.moveTo(-58, -26); c.lineTo(-24, 16); c.lineTo(24, 16); c.lineTo(50, -22);
      c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 21; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 14; c.strokeStyle = pirincDolgu(c, -58, -26, 50, 16); c.stroke();
      c.beginPath(); c.moveTo(-52, -20); c.lineTo(-22, 11); c.lineWidth = 3; c.strokeStyle = 'rgba(255,250,215,0.8)'; c.stroke();
      c.restore();
      // mil göbeği (pirinç)
      c.beginPath(); c.arc(0, 0, 12, 0, PI * 2); c.fillStyle = pirincDolgu(c, -12, -12, 12, 12); c.fill(); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
      vida(c, 0, 0, 4.5);
      c.restore();
    },
    ikon: function (c, x, y, r, z) { ikonCiz('firlatici', c, x, y, r, z, { w: 200, h: 130, cx: FR_DX, cy: FR_DY, k: 0.95, aci: 0 }); }
  };

  // ======================= ASANSOR =======================
  // p.x,p.y = platformun başlangıç ortası. Dikey: ayna 1 yukarı, -1 aşağı. Yatay: ayna 1 sağa, -1 sola.
  // yön: ozellik.yon ('dikey'|'yatay'); yoksa aci ≈ π/2 ise yatay (tepsiden alınıp yuvaya oturunca).
  var AS_BEKLE = 0.5, AS_HIZ = 85;
  function asOlc(p) {
    var o = p.ozellik || {}, yon = o.yon || (Math.abs(Math.sin(p.aci || 0)) > 0.7 ? 'yatay' : 'dikey'), s = ayna(p);
    var yol = o.yol == null ? 300 : o.yol, hiz = o.hiz || AS_HIZ, w = o.w || 200;
    var dx = yon === 'yatay' ? s : 0, dy = yon === 'yatay' ? 0 : -s;
    return { yon: yon, yol: yol, hiz: hiz, w: w, dx: dx, dy: dy, T: Math.max(0.5, yol / hiz) };
  }
  function asFaz(m, t) {   // 0 başta … 1 sonda; bekleyerek yumuşak gider gelir
    var P = 2 * (m.T + AS_BEKLE), q = t % P;
    if (q < AS_BEKLE) return 0;
    q -= AS_BEKLE; if (q < m.T) { var u = q / m.T; return 0.5 - 0.5 * Math.cos(PI * u); }
    q -= m.T; if (q < AS_BEKLE) return 1;
    q -= AS_BEKLE; var u2 = q / m.T; return 0.5 + 0.5 * Math.cos(PI * u2);
  }
  T.asansor = {
    ad: 'asansor', tepsi: true, donebilir: true, boy: { w: 220, h: 60 },
    olustur: function (p, dunya) {
      var m = asOlc(p);
      var g = M.Bodies.rectangle(p.x, p.y, m.w, 24, { isStatic: true, friction: 1, frictionStatic: 1.2, restitution: 0.02, chamfer: { radius: 6 }, label: 'asansor' });
      govdeEkle(p, dunya, [g]);
      p.durum.t = 0; p.durum.f = 0; p.durum.ang = 0; p.durum.bitisZ = 0;
    },
    guncelle: function (p, dt, dunya) {
      var g = p.govdeler && p.govdeler[0]; if (!g) return;
      var d = p.durum, m = asOlc(p), f0 = d.f;
      d.t += dt; var f1 = asFaz(m, d.t), f2 = asFaz(m, d.t + dt);
      // gövdeyi bu adımın sonundaki yere koy; hızı bir sonraki adımın yer değişimi (üstündekini sürtünmeyle taşır)
      var x1 = p.x + m.dx * m.yol * f1, y1 = p.y + m.dy * m.yol * f1, x2 = p.x + m.dx * m.yol * f2, y2 = p.y + m.dy * m.yol * f2;
      M.Body.setPosition(g, { x: x1, y: y1 }, false);
      var k = 1 / (dt * 60);
      M.Body.setVelocity(g, { x: (x2 - x1) * k, y: (y2 - y1) * k });
      d.f = f1; d.ang += (m.yon === 'yatay' ? (x2 - x1) : (y2 - y1)) * 0.05;
      // isteğe bağlı eğim (ozellik.egim, radyan; + sağ taraf alçalır): uç noktaya varırken yavaşça yatar, üstündekini döker; geri dönerken düzelir
      var egim = (p.ozellik && p.ozellik.egim) || 0, tilt = 0;
      if (egim) { var q = Math.max(0, Math.min(1, (f1 - 0.8) / 0.2)); tilt = egim * q * q * (3 - 2 * q); }
      if (Math.abs(g.angle - tilt) > 1e-6) { M.Body.setAngle(g, tilt); M.Body.setAngularVelocity(g, 0); }
      // yatay giderken üstündeki gövdeler platformla birlikte gider (topun sürtünmesi çok az; yoksa kayıp geride kalır)
      if (m.yon === 'yatay' && !tilt) {
        var l = dinamikler(dunya), top = y1 - 12, vpx = (x2 - x1) * k;
        for (var i = 0; i < l.length; i++) {
          var b = l[i]; if (b.damla || b.parent !== b) continue;
          if (Math.abs(b.position.x - x1) > m.w / 2 + 4 || b.bounds.max.y < top - 6 || b.bounds.max.y > top + 10 || b.position.y > top) continue;
          M.Body.setVelocity(b, { x: b.velocity.x + (vpx - b.velocity.x) * 0.3, y: b.velocity.y });
        }
      }
      var uc = (f1 <= 0.0005 || f1 >= 0.9995);
      if (uc && !d.ucta && d.t > 0.2) { d.ucta = true; ses('tik', 0.3); } else if (!uc) d.ucta = false;
    },
    ciz: function (c, p, zaman) {
      var m = asOlc(p), g = govdeGoster(p), px = g ? g.position.x : p.x, py = g ? g.position.y : p.y, d = p.durum || {}, tohum = hashId(p.id);
      var ex = p.x + m.dx * m.yol, ey = p.y + m.dy * m.yol;
      // ray (platformun arkasında): iki uç arasında koyu ahşap kiriş + pirinç basamaklar
      var x0 = Math.min(p.x, ex), x1 = Math.max(p.x, ex), y0 = Math.min(p.y, ey), y1 = Math.max(p.y, ey);
      c.save();
      if (m.yon === 'dikey') {
        var rx = p.x - 11, rt = y0 - 14, rh = (y1 - y0) + 40;
        golge(c, p.x + 8, y1 + 22, 40, 7, 0.2);
        c.save(); c.translate(6, 4); yuvarlakDik(c, rx, rt, 22, rh, 6); c.fillStyle = 'rgba(45,22,6,0.2)'; c.fill(); c.restore();
        yuvarlakDik(c, rx, rt, 22, rh, 6); c.fillStyle = ahsapDolgu(c, rt, rh, true); c.fill(); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
        c.save(); yuvarlakDik(c, rx, rt, 22, rh, 6); c.clip();
        for (var yy = rt + 12; yy < rt + rh - 4; yy += 26) { c.fillStyle = pirincDolgu(c, rx, yy, rx + 22, yy + 6); c.fillRect(rx, yy, 22, 6); c.lineWidth = 1.5; c.strokeStyle = KONTUR; c.strokeRect(rx, yy, 22, 6); }
        c.restore();
        [rt - 4, rt + rh - 8].forEach(function (yy) { yuvarlakDik(c, p.x - 18, yy, 36, 12, 4); c.fillStyle = pirincDolgu(c, p.x - 18, yy, p.x + 18, yy + 12); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke(); });
      } else {
        var ry = p.y + 36, rl = (x1 - x0) + 40, rl0 = x0 - 20;
        golge(c, (x0 + x1) / 2 + 5, ry + 26, rl / 2, 7, 0.2);
        c.save(); c.translate(5, 6); yuvarlakDik(c, rl0, ry - 8, rl, 16, 5); c.fillStyle = 'rgba(45,22,6,0.2)'; c.fill(); c.restore();
        yuvarlakDik(c, rl0, ry - 8, rl, 16, 5); c.fillStyle = ahsapDolgu(c, ry - 8, 16, true); c.fill(); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
        c.save(); yuvarlakDik(c, rl0, ry - 8, rl, 16, 5); c.clip();
        for (var xx = rl0 + 12; xx < rl0 + rl - 4; xx += 26) { c.fillStyle = pirincDolgu(c, xx, ry - 8, xx + 6, ry + 8); c.fillRect(xx, ry - 8, 6, 16); c.lineWidth = 1.5; c.strokeStyle = KONTUR; c.strokeRect(xx, ry - 8, 6, 16); }
        c.restore();
        [rl0 - 6, rl0 + rl - 6].forEach(function (xx) { yuvarlakDik(c, xx, ry - 18, 12, 36, 4); c.fillStyle = pirincDolgu(c, xx, ry - 18, xx + 12, ry + 18); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke(); });
      }
      // platform: ahşap tahta + pirinç kenar + altta dönen dişli tekerlekler
      var rot = (d.ang || 0);
      c.save(); c.translate(px, py); if (g) c.rotate(g.angle);
      disli(c, -m.w / 2 + 28, 18, 11, 8, rot); disli(c, m.w / 2 - 28, 18, 11, 8, rot);
      tahta(c, m.w, 24, tohum + 13, false);
      c.fillStyle = pirincDolgu(c, 0, -12, 0, 12); c.save(); yuvarlakDik(c, -m.w / 2 - 2, -3, m.w + 4, 6, 3); c.globalAlpha = 0.9; c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke(); c.restore();
      vida(c, -m.w / 2 + 14, 0, 3.5); vida(c, m.w / 2 - 14, 0, 3.5);
      c.restore();
      c.restore();
    },
    ikon: function (c, x, y, r, z) { ikonCiz('asansor', c, x, y, r, z, { w: 200, h: 190, cx: 0, cy: -48, k: 0.95, aci: 0, oz: { yol: 100, w: 150 } }); }
  };

  // ---------- genel: parcalar.js ile aynı sarmal (durum sıfırlama, hata yakalama) ----------
  ['miknatis', 'firlatici', 'asansor'].forEach(function (k) {
    var asil = T[k].olustur;
    T[k].olustur = function (p, dunya) {
      p.durum = {}; p.ozellik = p.ozellik || {}; p.govdeler = []; p.kisitlar = [];
      try { asil(p, dunya); } catch (e) { hata(e); }
    };
  });
  if (PARCA.TIP_ADLARI) ['miknatis', 'firlatici', 'asansor'].forEach(function (k) { if (PARCA.TIP_ADLARI.indexOf(k) < 0) PARCA.TIP_ADLARI.push(k); });
})(window);
