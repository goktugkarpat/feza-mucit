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

  // ---------- çizim yardımcıları: parcalar.js'teki ortak boya takımı (PARCA.BOYA) ----------
  var BY = PARCA.BOYA, KONTUR = BY.KONTUR, onb = BY.onb, yuvarlakDik = BY.yuvarlakDik, golge = BY.golge, golgeli = BY.golgeli, yumusak = BY.yumusak, ahsapDolgu = BY.ahsapDolgu, pirincDolgu = BY.pirincDolgu,
    bakirDolgu = BY.bakirDolgu, celikDolgu = BY.celikDolgu, emaye = BY.emaye, kontur = BY.kontur, tahta = BY.tahta, vida = BY.vida, levha = BY.levha, parlak = BY.parlak, yildizYolu = BY.yildizYolu, disli = BY.disli;
  function pirilti(c, x, y, r, a) { c.save(); c.globalAlpha *= a; c.fillStyle = '#fffdf0'; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); c.restore(); }

  // ---------- fizik yardımcıları ----------
  var dOnb = { z: -1, dunya: null, liste: [] };
  function dinamikler(dunya) {
    var z = fz();
    if (dOnb.dunya === dunya && Math.abs(z - dOnb.z) < 0.003) return dOnb.liste;
    var l = [];
    try { var tum = M.Composite.allBodies(dunya); for (var i = 0; i < tum.length; i++) if (!tum[i].isStatic && !tum[i].isSensor) l.push(tum[i]); } catch (e) { hata(e); }
    dOnb = { z: z, dunya: dunya, liste: l };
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
      golge(c, px + 4, py + r * 0.98, r * 0.86, r * 0.2, 0.26);
      BY.kure(c, px, py, r, ac, '', true);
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
      var d = p.durum || {}, z = simdi(), s = ayna(p), a = (p.aci || 0) * s, ik = String(p.id).indexOf('ikon-') === 0;
      var cek = d.cekZ && z - d.cekZ < 0.25;
      golge(c, p.x + 4, p.y + 56, 52, 8, 0.24);   // dönmeyen yumuşak gölge
      c.save(); c.translate(p.x, p.y); c.rotate(a); c.scale(s, 1);
      // çekim halkaları: kutba doğru yavaşça daralan yumuşak yaylar (her zaman çok hafif, çekerken belirgin)
      c.lineCap = 'round';
      for (var k = 0; k < (ik ? 0 : 4); k++) {
        var ph = (z * 0.32 + k / 4) % 1, rr = 34 + (1 - ph) * 190, al = Math.sin(ph * PI) * (cek ? 0.7 : 0.26);
        c.globalAlpha = al; c.beginPath(); c.arc(MK_KUTUP, 0, rr, -0.75, 0.75);
        c.lineWidth = 7.5; c.strokeStyle = 'rgba(190,50,40,0.42)'; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#fff6ea'; c.stroke();
      }
      c.globalAlpha = 1;
      if (cek) { yumusak(c, 52, -34, 34, 34, '255,190,150', 0.7); yumusak(c, 52, 34, 34, 34, '255,190,150', 0.7); }
      onb(c, 'miknatis', -64, -64, 68, 72, function (g) {
        function yol() { g.beginPath(); g.moveTo(32, -34); g.lineTo(0, -34); g.arc(0, 0, 34, -PI / 2, PI / 2, true); g.lineTo(32, 34); }
        g.lineJoin = 'round'; g.lineCap = 'butt';
        yol(); g.lineWidth = 38; g.strokeStyle = KONTUR; golgeli(g, 4, 6, 6, function () { g.stroke(); });
        var q = g.createLinearGradient(-40, -50, 30, 50); q.addColorStop(0, '#ff8a70'); q.addColorStop(0.3, '#e6432d'); q.addColorStop(0.7, '#d5301d'); q.addColorStop(1, '#8f1c0d');
        yol(); g.lineWidth = 30; g.strokeStyle = q; g.stroke();
        g.lineCap = 'round'; g.beginPath(); g.moveTo(24, -43); g.lineTo(0, -43); g.arc(0, 0, 43, -PI / 2, -PI * 0.93, true); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,0.72)'; g.stroke();
        g.beginPath(); g.moveTo(26, 23.5); g.lineTo(0, 23.5); g.arc(0, 0, 23.5, PI / 2, PI * 0.85); g.lineWidth = 3; g.strokeStyle = 'rgba(255,190,160,0.6)'; g.stroke();
        [-1, 1].forEach(function (sg) {
          var y0 = sg < 0 ? -50 : 18;
          yuvarlakDik(g, 28, y0, 23, 32, 4); g.fillStyle = celikDolgu(g, 0, y0, 0, y0 + 32); g.fill(); kontur(g, 3.6); parlak(g, 32, y0 + 5, 15, 3.4, 0.9); levha(g, 23, y0 - 1, 7, 34, 2.5, false, 2.4);
        });
        g.beginPath(); g.arc(-34, 0, 11, 0, PI * 2); g.fillStyle = pirincDolgu(g, -43, -9, -25, 10); golgeli(g, 1, 2, 2, function () { g.fill(); }); kontur(g, 2.8); yildizYolu(g, -34, 0.4, 6.4, 0.5); g.fillStyle = '#b52a17'; g.fill();
      });
      if (!ik) for (var j = 0; j < 2; j++) pirilti(c, 53, j ? 34 : -34, 7 + 3 * Math.sin(z * 1.4 + j * 2), cek ? 0.95 : 0.6);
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
      var d = p.durum || {}, alfa = d.alfa == null ? FR_A0 : d.alfa, s = ayna(p), a = (p.aci || 0) * s, t0 = hashId(p.id) % 5;
      c.save(); c.translate(p.x, p.y); c.rotate(a); c.scale(s, 1); c.translate(-FR_DX, -FR_DY);
      var ca = Math.cos(alfa), sa = Math.sin(alfa), k = frKasik(alfa), tl = { x: -ca * 30, y: -sa * 30 };
      golge(c, -27, 88, 96, 11, 0.28);
      onb(c, 'firTaban' + t0, -126, 48, 74, 106, function (g) {
        g.save(); g.translate(-27, 74); tahta(g, 165, 24, t0, true); g.restore();
        [[-102, 26], [30, 24]].forEach(function (q) { yuvarlakDik(g, q[0], 62, q[1], 24, 5); g.fillStyle = emaye(g, 0, 62, 0, 86, 'turkuaz'); g.fill(); kontur(g, 3.2); vida(g, q[0] + q[1] / 2, 74, 3.8); });
        g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = '#ffe2a0'; [-60, -46, -32].forEach(function (x) { g.beginPath(); g.moveTo(x - 4, 69); g.lineTo(x + 3, 74); g.lineTo(x - 4, 79); g.stroke(); });
      });
      // yay (bakır helezon): kolun arka ucundan tabana
      var bx = 28, by = 62, ax = tl.x, ay = tl.y, dx = bx - ax, dy = by - ay, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(ax, ay);
      var n = 8;
      for (var i = 0; i < n; i++) { var t1 = (i + 0.5) / n, sg = (i % 2) ? -1 : 1; c.lineTo(ax + dx * t1 + px * 10 * sg, ay + dy * t1 + py * 10 * sg); }
      c.lineTo(bx, by); c.lineWidth = 8.4; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 4.6; c.strokeStyle = '#d97b3e'; c.stroke(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,232,206,0.9)'; c.stroke();
      onb(c, 'firDirek', -26, -6, 28, 74, function (g) { g.beginPath(); g.moveTo(-16, 62); g.lineTo(-9, 2); g.lineTo(9, 2); g.lineTo(16, 62); g.closePath(); g.fillStyle = emaye(g, -14, 0, 14, 0, 'turkuaz'); golgeli(g, 3, 3, 4, function () { g.fill(); }); kontur(g, 4); parlak(g, -8, 14, 4, 40, 0.5); vida(g, 1, 30, 3.4); vida(g, 1, 49, 3.4); });
      c.save(); c.rotate(alfa); c.translate((FR_L - 30) / 2, 0); tahta(c, FR_L + 30, 14, t0, false); c.restore();
      c.save(); c.translate(tl.x, tl.y); onb(c, 'firAgirlik', -18, -18, 19, 21, function (g) { g.beginPath(); g.arc(0, 0, 13.5, 0, PI * 2); g.fillStyle = emaye(g, -10, -11, 10, 12, 'kirmizi'); golgeli(g, 1, 3, 3, function () { g.fill(); }); kontur(g, 3.5); g.beginPath(); g.ellipse(-4.6, -5.6, 3.8, 2, -0.6, 0, PI * 2); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill(); }); c.restore();
      c.save(); c.translate(k.x, k.y); c.rotate(alfa - FR_A0);
      onb(c, 'firKasik', -76, -44, 70, 36, function (g) {
        function yol() { g.beginPath(); g.moveTo(-58, -26); g.lineTo(-24, 16); g.lineTo(24, 16); g.lineTo(50, -22); }
        g.lineJoin = 'round'; g.lineCap = 'round'; yol(); g.lineWidth = 21; g.strokeStyle = KONTUR; golgeli(g, 2, 4, 4, function () { g.stroke(); }); yol(); g.lineWidth = 14; g.strokeStyle = pirincDolgu(g, 0, -30, 0, 26); g.stroke();
        g.beginPath(); g.moveTo(-54, -24); g.lineTo(-21, 12); g.lineTo(21, 12); g.lineTo(46, -21); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,240,0.9)'; g.stroke();
        g.beginPath(); g.moveTo(-15, 18); g.lineTo(15, 18); g.lineWidth = 4; g.strokeStyle = '#e6432d'; g.stroke();
      });
      c.restore();
      disli(c, 0, 0, 16, 10, alfa); vida(c, 0, 0, 5);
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
      var m = asOlc(p), g0 = govdeGoster(p), px = g0 ? g0.position.x : p.x, py = g0 ? g0.position.y : p.y, d = p.durum || {}, t0 = hashId(p.id) % 5, rot = d.ang || 0;
      var ex = p.x + m.dx * m.yol, ey = p.y + m.dy * m.yol, dik = m.yon === 'dikey';
      var x0 = Math.min(p.x, ex), x1 = Math.max(p.x, ex), y0 = Math.min(p.y, ey), y1 = Math.max(p.y, ey), L = dik ? (y1 - y0) + 40 : (x1 - x0) + 40;
      // ray (platformun arkasında): ahşap kiriş, pirinç dişli çubuk, emaye başlıklar
      c.save();
      if (dik) { golge(c, p.x + 6, y1 + 27, 42, 8, 0.24); c.translate(p.x, y0 - 14); } else { golge(c, (x0 + x1) / 2 + 5, p.y + 58, L / 2, 8, 0.22); c.translate(x0 - 20, p.y + 36); c.rotate(-PI / 2); }
      onb(c, 'asRay' + L.toFixed(0), -34, -22, 38, L + 26, function (g) {
        g.save(); g.translate(0, L / 2); g.rotate(PI / 2); tahta(g, L, 24, 1, true); g.restore();
        yuvarlakDik(g, -5, 4, 10, L - 8, 3); g.fillStyle = pirincDolgu(g, -5, 0, 5, 0); g.fill(); g.lineWidth = 2.2; g.strokeStyle = KONTUR; g.stroke();
        g.beginPath(); for (var yy = 14; yy < L - 12; yy += 10) { g.moveTo(-3.6, yy); g.lineTo(3.6, yy); } g.lineWidth = 2.6; g.strokeStyle = 'rgba(94,54,8,0.8)'; g.stroke();
        [-5, L - 9].forEach(function (yy) { yuvarlakDik(g, -20, yy, 40, 14, 5); g.fillStyle = emaye(g, 0, yy, 0, yy + 14, 'turkuaz'); golgeli(g, 2, 3, 3, function () { g.fill(); }); kontur(g, 3.2); parlak(g, -15, yy + 2.4, 30, 2.6, 0.6); vida(g, 0, yy + 7.4, 3.2); });
      });
      c.restore();
      // başlıkta dönen makara
      if (dik) disli(c, p.x, y0 - 24, 13, 9, rot * 0.9); else disli(c, x1 + 26, p.y + 36, 12, 9, rot * 0.9);
      c.save(); c.translate(px, py); if (g0) c.rotate(g0.angle);
      disli(c, -m.w / 2 + 30, 19, 13, 9, rot); disli(c, m.w / 2 - 30, 19, 13, 9, rot);
      onb(c, 'asPlat' + m.w + '_' + t0, -m.w / 2 - 16, -26, m.w / 2 + 22, 40, function (g) {
        tahta(g, m.w, 24, t0, false);
        yuvarlakDik(g, -m.w / 2 + 20, -0.5, m.w - 40, 8.5, 3); g.fillStyle = emaye(g, 0, -1, 0, 9, 'kirmizi'); g.fill(); g.lineWidth = 2; g.strokeStyle = KONTUR; g.stroke(); parlak(g, -m.w / 2 + 25, 0.8, m.w - 50, 1.8, 0.6);
        [-1, 1].forEach(function (s) { levha(g, s * (m.w / 2 - 9) - 9, -12, 18, 24, 5, true, 3); vida(g, s * (m.w / 2 - 9), 0, 3.8); });
      });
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
