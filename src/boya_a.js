/* Mucit Feza — BOYALI PARÇALAR (b_parca1): top, rampa, raf, domino, yay, kaldıraç, kova+su, sepet, zil, çiçek, pervane, huni, kutu, araba.
   Yalnız ÇİZİM: PARCA.TIPLER[tip].ciz değişir (ikonlar aynı ciz'i kullanır). Fizik, boyut, dokunma alanı aynı.
   Resimler resim/b/p1_*.webp, 1 sahne birimi = 2 px (../boya/b_parca1_koy.py üretir). Resimler gelene kadar eski çizim görünür. */
(function (global) {
  'use strict';
  var PARCA = global.PARCA;
  if (!PARCA || !PARCA.TIPLER || !PARCA.BOYA) return;
  var T = PARCA.TIPLER, BY = PARCA.BOYA, KONTUR = BY.KONTUR, onb = BY.onb, golge = BY.golge, golgeli = BY.golgeli, yumusak = BY.yumusak, TAU = Math.PI * 2;
  function hata(e) { try { global.MF.hata('boya_a', e); } catch (x) {} }
  function simdi() { return (global.performance ? performance.now() : Date.now()) / 1000; }
  function hashId(id) { var s = String(id == null ? 'x' : id), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ayna(p) { return p.ayna === -1 ? -1 : 1; }
  function oz(p) { return p.ozellik || {}; }
  function konum(p) { var g = p.govdeler && p.govdeler[0]; return (g && !g.isStatic) ? { x: g.position.x, y: g.position.y, a: g.angle } : { x: p.x, y: p.y, a: p.aci || 0 }; }

  // ---------- resimler (ölçü: resmin kendi pikseli / 2) ----------
  var R = {}, U = 2, kok = 'resim/b/p1_';
  try { var ben = global.document.currentScript; if (ben && ben.src) kok = ben.src.replace(/src\/[^\/]*$/, '') + kok; } catch (e) {}
  ('top_kirmizi top_mavi top_sari top_yesil top_mor top_beyaz top_metal isik isik_metal rampa raf dirsek kaltahta ayak pim ahsap ' +
   'domino_0 domino_1 domino_2 domino_3 domino_4 minder helezon kova damla sepet sepet_on zil zincir nota_0 nota_1 nota_2 nota_3 nota_4 ' +
   'saksi sap tomurcuk cicek kelebek_0 kelebek_1 kelebek_2 pay motor kanat kafes kutu_0 kutu_1 kutu_2 kutu_3 kasa teker').split(' ').forEach(function (ad) {
    var i = new Image(); i.decoding = 'async';
    i.onload = function () { i.w = i.naturalWidth / U; i.h = i.naturalHeight / U; R[ad] = i; };
    i.onerror = function () { hata('resim yok: ' + ad); };
    i.src = kok + ad + '.webp';
  });
  function im(c, ad, x, y, w, h) { var r = R[ad]; c.drawImage(r, x, y, w || r.w, h || r.h); }
  // resim + yumuşak düşen gölge, bir kez önbelleğe
  function golgeliIm(c, ad, x, y, w, h, dx, dy, b) {
    onb(c, 'b1' + ad + '_' + Math.round(w) + '_' + Math.round(h), x - 14, y - 12, x + w + 22, y + h + 24, function (g) { golgeli(g, dx == null ? 4 : dx, dy == null ? 6 : dy, b == null ? 5 : b, function () { im(g, ad, x, y, w, h); }); });
  }
  // uzunluğu değişen tahta: uçlar (uc birim) hiç gerilmez, orta kısım aynalı döşenir (ek yeri görünmez). Ortası (0,0).
  function serit(g, ad, w, h, uc) {
    var r = R[ad], s = h / r.h, k = r.width / r.w, u = Math.min(uc, w / 2 / s), W = r.w - 2 * uc, x0 = -w / 2 + u * s, x1 = w / 2 - u * s;
    if (x1 > x0) {
      g.save(); g.beginPath(); g.rect(x0 - 0.3, -h, x1 - x0 + 0.6, 2 * h); g.clip();
      for (var x = x0, i = 0; x < x1; x += W * s, i++) {
        g.save(); g.translate(x, 0); if (i % 2) { g.translate(W * s, 0); g.scale(-1, 1); }
        g.drawImage(r, uc * k, 0, W * k, r.height, -0.3, -h / 2, W * s + 0.6, h); g.restore();
      }
      g.restore();
    }
    g.drawImage(r, 0, 0, u * k, r.height, -w / 2, -h / 2, u * s, h);
    g.drawImage(r, r.width - u * k, 0, u * k, r.height, x1, -h / 2, u * s, h);
  }
  function tahta(c, ad, w, h, uc) { // gölgeli, önbellekli
    onb(c, 'b1s' + ad + w.toFixed(0) + '_' + h, -w / 2 - 14, -h / 2 - 12, w / 2 + 22, h / 2 + 24, function (g) { golgeli(g, 4, 6, 5, function () { seritTek(g, ad, w, h, uc); }); });
  }
  function seritTek(g, ad, w, h, uc) { // gölge tek parça düşsün diye şerit önce kendi tuvaline
    var cv = document.createElement('canvas'), k = 2; cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
    var q = cv.getContext('2d'); q.scale(k, k); q.translate(w / 2, h / 2); serit(q, ad, w, h, uc);
    g.drawImage(cv, -w / 2, -h / 2, w, h);
  }

  // çizimi değiştir: gereken resimler hazır değilse ya da hata olursa eski çizim
  function boya(tip, gerek, fn) {
    var t = T[tip]; if (!t || !t.ciz) return;
    var eski = t.ciz, bozuk = false; gerek = gerek.split(' ');
    t.ciz = function (c, p, z) {
      if (!bozuk) {
        for (var i = 0; i < gerek.length && R[gerek[i]]; i++);
        if (i === gerek.length) { c.save(); try { fn(c, p, z); } catch (e) { bozuk = true; hata(e); } c.restore(); if (!bozuk) return; }
      }
      return eski.call(t, c, p, z);
    };
  }

  // ======================= TOP =======================
  var TR = { kirmizi: [232, 69, 44], mavi: [47, 134, 214], sari: [242, 181, 31], yesil: [63, 174, 90], mor: [155, 89, 208], beyaz: [238, 246, 255] }, trB = {};
  function topAd(p, r) {
    var renk = oz(p).renk; if (!renk) return r >= 30 ? 'kirmizi' : ['mavi', 'sari'][hashId(p.id) % 2];
    if (trB[renk]) return trB[renk];
    var m = /^#(..)(..)(..)$/.exec(renk), en = 1e9, ad = 'kirmizi';
    if (m) Object.keys(TR).forEach(function (k) { var d = 0; for (var i = 0; i < 3; i++) d += Math.pow(TR[k][i] - parseInt(m[i + 1], 16), 2); if (d < en) { en = d; ad = k; } });
    return (trB[renk] = ad);
  }
  var toplar = [];
  function topYaz(p) { if (toplar.indexOf(p) >= 0) return; for (var i = toplar.length - 1; i >= 0; i--) if (!toplar[i].govdeler || !toplar[i].govdeler.length) toplar.splice(i, 1); toplar.push(p); }
  var topKur = T.top.olustur;
  T.top.olustur = function (p, dunya) { topKur.call(T.top, p, dunya); topYaz(p); }; // yalnız kayıt: sepet içindeki topu ön duvarın arkasında çizebilsin
  function kure(c, x, y, r, a, ad, metal) { // desen topla döner, ışık yerinde kalır
    c.save(); c.translate(x, y); c.save(); c.rotate(a || 0); im(c, ad, -r, -r, 2 * r, 2 * r); c.restore(); im(c, metal ? 'isik_metal' : 'isik', -r - 0.6, -r - 0.6, 2 * r + 1.2, 2 * r + 1.2); c.restore();
  }
  boya('top', 'top_kirmizi top_mavi top_sari top_yesil top_mor top_beyaz top_metal isik isik_metal', function (c, p) {
    if (p.durum && p.durum.sepette && !c.__sepetCiz && simdi() - p.durum.sepette < 0.15) return; // sepetin içindeyken sepet çizer
    var k = konum(p), r = oz(p).r || 32, metal = !!oz(p).metal;
    golge(c, k.x + 4, k.y + r * 0.98, r * 0.86, r * 0.2, 0.26);
    kure(c, k.x, k.y, r, k.a, 'top_' + (metal ? 'metal' : topAd(p, r)), metal);
  });

  // ======================= RAMPA =======================
  function rampaAci(p) { return (p.aci == null ? 0.32 : p.aci) * ayna(p); }
  boya('rampa', 'rampa', function (c, p) {
    var w = oz(p).w || 300, a = rampaAci(p), yn = a >= 0 ? 1 : -1;
    c.translate(p.x, p.y); c.rotate(a);
    onb(c, 'b1rampa' + w + '_' + yn, -w / 2 - 14, -26, w / 2 + 22, 38, function (g) {
      golgeli(g, 4, 6, 5, function () { seritTek(g, 'rampa', w, 24, 42); });
      // ahşaba yanık işlenmiş yön izleri (aşağı doğru)
      g.lineCap = 'round'; g.lineJoin = 'round'; var n = Math.max(1, Math.round(w / 95));
      for (var i = 0; i < n; i++) for (var j = 0; j < 2; j++) {
        var x = (i + 0.5) / n * (w - 96) - (w - 96) / 2 + (j * 9 - 4) * yn;
        [[0.9, 0.9, 'rgba(255,236,190,0.75)', 2.4], [0, 0, 'rgba(98,44,12,0.78)', 2.8]].forEach(function (q) { g.beginPath(); g.moveTo(x - 4 * yn + q[0], -5.4 + q[1]); g.lineTo(x + 2 * yn + q[0], q[1]); g.lineTo(x - 4 * yn + q[0], 5.4 + q[1]); g.lineWidth = q[3]; g.strokeStyle = q[2]; g.stroke(); });
      }
    });
  });

  // ======================= RAF =======================
  boya('raf', 'raf dirsek', function (c, p) {
    var w = oz(p).w || 260, dk = Math.abs(Math.sin(p.aci || 0)) > 0.7, yer = dk || w < 60 ? [] : w < 130 ? [0] : [-w * 0.3, w * 0.3];
    c.translate(p.x, p.y); c.rotate((p.aci || 0) * ayna(p));
    onb(c, 'b1raf' + w + (dk ? 'd' : ''), -w / 2 - 14, -24, w / 2 + 22, 62, function (g) {
      yer.forEach(function (dx, i) { g.save(); g.translate(dx, 9); if (i) g.scale(-1, 1); golgeli(g, 3, 5, 4, function () { im(g, 'dirsek', -9, 0); }); g.restore(); });
      golgeli(g, 4, 6, 5, function () { seritTek(g, 'raf', w, 22, 23.5); });
    });
  });

  // ======================= DOMINO =======================
  boya('domino', 'domino_0 domino_1 domino_2 domino_3 domino_4', function (c, p) {
    var k = konum(p), no = (oz(p).renkNo != null ? oz(p).renkNo : hashId(p.id)) % 5;
    c.translate(k.x, k.y); c.rotate(k.a); golgeliIm(c, 'domino_' + no, -11, -55, 22, 110, 4, 5, 5);
  });

  // ======================= YAY =======================
  boya('yay', 'raf minder helezon ahsap', function (c, p) {
    var z = simdi(), dz = z - (p.durum.sonZ || -9), sik = dz < 0.6 ? Math.sin(Math.min(1, dz / 0.6) * Math.PI * 3) * Math.exp(-dz * 5) : 0; // + sıkış, − uzama
    var ya = (p.aci || 0) * ayna(p), kamali = Math.abs(ya) > 0.05;
    c.translate(p.x, p.y);
    if (kamali) { // eğik yay: ahşap kama + yere düz basan ayak
      var cy = Math.cos(ya), sy = Math.sin(ya), A = { x: -60 * cy - 17 * sy, y: -60 * sy + 17 * cy }, B = { x: 60 * cy - 17 * sy, y: 60 * sy + 17 * cy };
      var yb = Math.min(1000 - p.y, Math.max(Math.max(-60 * sy, 60 * sy) + 35 * cy + 4, Math.max(A.y, B.y) + 10)), ust = Math.min(A.y, B.y);
      var x0 = Math.min(A.x, B.x) - 14, x1 = Math.max(A.x, B.x) + 14, xm = (x0 + x1) / 2;
      golge(c, xm + 5, yb + 3, (x1 - x0) / 2 + 6, 9, 0.26);
      onb(c, 'b1kama' + ya.toFixed(2) + '_' + Math.round(yb), x0 - 14, ust - 12, x1 + 22, yb + 22, function (g) {
        var kb = yb - 9, r = R.ahsap;
        function kama() { g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.lineTo(B.x, Math.max(B.y + 0.5, kb)); g.lineTo(A.x, Math.max(A.y + 0.5, kb)); g.closePath(); }
        kama(); g.fillStyle = '#c98a48'; golgeli(g, 3, 5, 5, function () { g.fill(); });
        g.save(); kama(); g.clip();
        g.save(); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2); g.rotate(ya);
        for (var i = 0; i < 4; i++) { g.save(); g.translate(0, i * r.h + (i % 2 ? r.h : 0)); if (i % 2) g.scale(1, -1); g.drawImage(r, -r.w / 2, 0, r.w, r.h + 0.4); g.restore(); }
        g.fillStyle = 'rgba(255,246,214,0.6)'; g.fillRect(-90, 0, 180, 3.6); g.restore();
        var q = g.createLinearGradient(0, ust, 0, kb); q.addColorStop(0, 'rgba(70,30,6,0)'); q.addColorStop(1, 'rgba(70,30,6,0.38)'); g.fillStyle = q; g.fillRect(x0, ust, x1 - x0, kb - ust);
        g.restore(); kama(); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.stroke();
        g.save(); g.translate(xm, yb - 6); golgeli(g, 3, 4, 4, function () { seritTek(g, 'raf', x1 - x0, 13, 23.5); }); g.restore();
      });
    } else golge(c, 4, 38, 66, 9, 0.22);
    c.rotate(ya);
    if (!kamali) { c.save(); c.translate(0, 26); tahta(c, 'raf', 120, 18, 23.5); c.restore(); }
    var py = -27 + sik * 9, h = 24 - (py + 3); im(c, 'helezon', -36, py + 3, 72, h - 4);
    c.save(); c.translate(0, py); golgeliIm(c, 'minder', -60, -8.5, 120, 17, 2, 4, 4); c.restore();
  });

  // ======================= KALDIRAÇ =======================
  boya('kaldirac', 'ayak kaltahta pim', function (c, p) {
    var g0 = p.govdeler && p.govdeler[0], a = g0 && !g0.isStatic ? g0.angle : Math.max(-0.42, Math.min(0.42, (p.aci || 0) * ayna(p))), w = oz(p).w || 340, r = R.ayak;
    c.translate(p.x, p.y); golge(c, 4, 72, 60, 9, 0.28);
    golgeliIm(c, 'ayak', -r.w / 2, 72 - r.h, r.w, r.h);
    c.save(); c.rotate(a); tahta(c, 'kaltahta', w, 20, 46); c.restore();
    golgeliIm(c, 'pim', -12, -12, 24, 24, 1, 3, 3);
  });

  // ======================= KOVA + SU =======================
  // damlalar: boyalı su damlası, hızına göre uzar
  var eskiDamla = PARCA.cizDamlalar;
  PARCA.cizDamlalar = function (c, p) {
    if (!R.damla) return eskiDamla(c, p);
    for (var i = 0, l = p.govdeler || []; i < l.length; i++) {
      var b = l[i]; if (!b.damla || b.emildi) continue;
      var v = b.velocity, a = Math.atan2(v.y, v.x) - Math.PI / 2, uz = Math.min(1.7, 1 + Math.sqrt(v.x * v.x + v.y * v.y) * 0.08);
      c.save(); c.translate(b.position.x, b.position.y); c.rotate(a); c.scale(1, uz); im(c, 'damla', -8.5, -13, 17, 24); c.restore();
    }
  };
  function suDolgu(c, x0, x1) { var q = c.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, '#2f8ddb'); q.addColorStop(0.3, '#7fd2ff'); q.addColorStop(0.55, '#49aef0'); q.addColorStop(1, '#2273bd'); return q; }
  var KV = { ust: -97, ax: -1, ay: -37, rx: 42, ry: 13.5 }; // kova resminin üst kenarı; ağız elipsi
  boya('kova', 'kova damla', function (c, p) {
    var d = p.durum || {}, s = ayna(p), a = (d.devir || 0) * s, z = simdi(), r = R.kova;
    golge(c, p.x + 4, p.y + 54, 50, 9, 0.26 * (1 - Math.min(0.8, Math.abs(a) * 0.5)));
    c.save(); c.translate(p.x + s * 45, p.y + 50); c.rotate(a); c.translate(-s * 45, -50);
    golgeliIm(c, 'kova', -r.w / 2, KV.ust, r.w, r.h);
    var kalan = 1 - (d.dokuldu || 0) / (oz(p).damla || 12);
    if (kalan > 0.02) { // su yüzeyi: boşaldıkça iner
      var in1 = 3.5 + (1 - kalan) * 24;
      c.save(); c.beginPath(); c.ellipse(KV.ax, KV.ay, KV.rx, KV.ry, 0, 0, TAU); c.clip();
      c.beginPath(); c.ellipse(KV.ax, KV.ay + in1, KV.rx - 1, KV.ry, 0, 0, TAU); c.fillStyle = suDolgu(c, -42, 42); c.fill(); c.lineWidth = 1.8; c.strokeStyle = 'rgba(214,244,255,0.9)'; c.stroke();
      c.lineCap = 'round'; c.lineWidth = 2.2; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(KV.ax - 8 + Math.sin(z * 1.4) * 4, KV.ay + in1 + 1, 20, 6, 0, 3.5, 4.9); c.stroke();
      c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(KV.ax + 10 + Math.sin(z * 1.1 + 2) * 4, KV.ay + in1 + 2, 16, 5, 0, 0.5, 2); c.stroke(); c.restore();
    }
    c.restore();
    if (d.agizX != null && z - (d.sonDamla || 0) < 0.2) { // dökülen su şeridi
      var x = d.agizX, y = d.agizY, uz = 70 + Math.min(1, (d.dokuldu || 0) / 4) * 60;
      var akis = function (rk, al) { var q = c.createLinearGradient(0, y, 0, y + uz); q.addColorStop(0, 'rgba(' + rk + ',' + al + ')'); q.addColorStop(0.55, 'rgba(' + rk + ',' + al + ')'); q.addColorStop(1, 'rgba(' + rk + ',0)'); return q; }; // ucu yumuşakça damlalara karışır
      c.save(); c.lineCap = 'round';
      [[16, akis('23,73,127', 0.6), 0], [11.5, akis('86,184,244', 0.95), 0], [3, akis('255,255,255', 0.85), -3]].forEach(function (q) { c.beginPath(); c.moveTo(x, y + q[2]); c.bezierCurveTo(x + s * 34, y + 4 + q[2], x + s * 46 + q[2] * s, y + uz * 0.5, x + s * 50 + q[2] * s, y + uz * (q[2] ? 0.8 : 1)); c.lineWidth = q[0]; c.strokeStyle = q[1]; c.stroke(); });
      c.restore();
    }
    PARCA.cizDamlalar(c, p);
  });

  // ======================= SEPET =======================
  var SP = { ust: -57, mx: 0, my: 30 }; // sepet resminin üst kenarı; madalyonun yeri
  boya('sepet', 'sepet sepet_on', function (c, p) {
    var z = simdi(), d = p.durum || {}, tm = d.tamam ? z - d.tamamZ : -1, r = R.sepet;
    golge(c, p.x + 4, p.y + 57, 80, 10, 0.3);
    if (tm >= 0) yumusak(c, p.x, p.y - 6, 150 + 6 * Math.sin(z * 2), 140, '255,222,110', Math.min(1, tm * 2) * 0.62);
    c.translate(p.x, p.y);
    if (tm >= 0 && tm < 0.8) { var sk = 1 + Math.sin(tm / 0.8 * Math.PI) * 0.08; c.scale(sk, 2 - sk); }
    golgeliIm(c, 'sepet', -r.w / 2, SP.ust, r.w, r.h);
    if (c.__sepetIc !== false) { // içindeki toplar: arka duvarın önünde, ön duvarın arkasında
      c.save(); c.translate(-p.x, -p.y);
      for (var i = 0; i < toplar.length; i++) {
        var tp = toplar[i], tg = tp.govdeler && tp.govdeler[0]; if (!tg || tp.durum.dId !== d.dId) continue;
        var dx = tg.position.x - p.x, dy = tg.position.y - p.y;
        if (Math.abs(dx) < 75 && dy > -95 && dy < 55) { tp.durum.sepette = z; c.__sepetCiz = true; c.save(); T.top.ciz(c, tp); c.restore(); c.__sepetCiz = false; }
      }
      c.restore();
    }
    im(c, 'sepet_on', -r.w / 2, SP.ust, r.w, r.h);
    if (d.tamam) { yumusak(c, SP.mx, SP.my, 34, 34, '255,236,140', 0.8); BY.yildiz(c, SP.mx, SP.my, 11, 'sari', Math.sin(z * 1.6) * 0.2); }
  });

  // ======================= ZİL =======================
  boya('zil', 'raf zil zincir nota_0 nota_1 nota_2 nota_3 nota_4', function (c, p) {
    var z = simdi(), d = p.durum || {}, dz = z - (d.calZ || -9), r = R.zil;
    var sal = dz < 2.8 ? Math.sin(dz * 10) * 0.4 * Math.exp(-dz * 1.3) * (d.yon || 1) : Math.sin(z * 0.9 + p.x) * 0.012;
    if (dz < 2.6) { // çalınca yayılan yumuşak ışık halkaları
      c.save(); yumusak(c, p.x, p.y + 14, 130, 130, '255,224,120', 0.6 * Math.max(0, 1 - dz / 2.6));
      for (var k0 = 0; k0 < 4; k0++) {
        var t0 = (dz - k0 * 0.34) / 1.5; if (t0 <= 0 || t0 >= 1) continue;
        c.globalAlpha = (1 - t0) * 0.85; c.beginPath(); c.arc(p.x, p.y + 14, 46 + (1 - Math.pow(1 - t0, 2)) * 125, 0, TAU);
        c.lineWidth = 9 * (1 - t0) + 3; c.strokeStyle = 'rgba(196,130,24,0.5)'; c.stroke(); c.lineWidth = 5 * (1 - t0) + 1.6; c.strokeStyle = k0 % 2 ? '#fff4c0' : '#ffd34d'; c.stroke();
      }
      c.restore();
    }
    var zL = oz(p).zincir != null ? oz(p).zincir : 110;
    c.save(); c.translate(p.x, p.y - 62);
    if (zL > 0) onb(c, 'b1zinc' + zL, -34, -zL - 24, 40, 14, function (g) {
      var q = R.zincir, y = 0; g.save(); g.beginPath(); g.rect(-20, -zL, 40, zL + 4); g.clip();
      for (; y < zL + 4; y += q.h) im(g, 'zincir', -q.w / 2, 4 - y - q.h, q.w, q.h + 0.4); g.restore();
      g.translate(0, -zL - 3); golgeli(g, 2, 3, 3, function () { seritTek(g, 'raf', 50, 14, 23.5); });
    });
    c.save(); c.translate(0, 5); tahta(c, 'raf', 64, 16, 23.5); c.restore();
    c.rotate(sal);
    golgeliIm(c, 'zil', -r.w / 2, 6, r.w, r.h);
    c.restore();
    if (dz < 2.6) for (var k = 0; k < 5; k++) { // süzülen notalar
      var t = (dz - k * 0.22) / 1.6; if (t <= 0 || t >= 1) continue;
      var yn = k % 2 ? 1 : -1;
      c.save(); c.globalAlpha = Math.sin(t * Math.PI); c.translate(p.x + yn * (58 + t * 34 + k * 5) + Math.sin(t * 7 + k) * 8, p.y + 4 - t * 96); c.rotate(Math.sin(t * 6 + k) * 0.25);
      var n = R['nota_' + k]; im(c, 'nota_' + k, -n.w * 0.42, -n.h * 0.42, n.w * 0.84, n.h * 0.84); c.restore();
    }
    if (d.tamam) BY.yildiz(c, p.x + 46, p.y - 48, 14 * Math.min(1, (z - d.tamamZ) * 3) + 0.01, 'sari', Math.sin(z * 2) * 0.2);
  });

  // ======================= ÇİÇEK =======================
  boya('cicek', 'saksi sap tomurcuk cicek damla kelebek_0 kelebek_1 kelebek_2', function (c, p) {
    var z = simdi(), d = p.durum || {}, gerek = oz(p).gerek || 5, su = Math.min(1, (d.damla || 0) / gerek), tm = d.tamam ? z - d.tamamZ : -1;
    var u0 = tm < 0 ? 0 : Math.min(1, tm / 1.3), ac = tm < 0 ? 0 : u0 >= 1 ? 1 : 1 + 2.7 * Math.pow(u0 - 1, 3) + 1.7 * Math.pow(u0 - 1, 2); // hafif esneyerek açılır
    var dik = 0.35 * (1 - Math.max(su * 0.6, Math.min(1, ac))), x = p.x, y = p.y, S = R.saksi;
    golge(c, x + 4, y + 101, 58, 9, 0.3);
    if (tm >= 0) yumusak(c, x, y - 78, 120, 120, '255,206,225', 0.55 * Math.min(1, tm));
    c.save(); c.translate(x, y); golgeliIm(c, 'saksi', -S.w / 2, 101 - S.h, S.w, S.h);
    onb(c, 'b1toprak', -44, 14, 44, 44, function (g) { var q = g.createLinearGradient(0, 18, 0, 40); q.addColorStop(0, '#3a2110'); q.addColorStop(1, '#7a4a26'); g.beginPath(); g.ellipse(0, 30, 31, 8, 0, 0, TAU); g.fillStyle = q; g.fill(); });
    c.restore();
    var sy = y + 31, L = 104 + ac * 12, an = dik * 0.92 + Math.sin(z * 1.3) * 0.022, tx = x + Math.sin(an) * L, ty = sy - Math.cos(an) * L;
    c.save(); c.translate(x, sy); c.rotate(an); im(c, 'sap', -R.sap.w / 2, -L - 4, R.sap.w, L + 6); c.restore();
    c.save(); c.translate(x, y); // sapın dibindeki toprak tümseği
    onb(c, 'b1tumsek', -20, 22, 20, 42, function (g) { var q = g.createLinearGradient(0, 26, 0, 38); q.addColorStop(0, '#8a5a30'); q.addColorStop(1, '#4a2a14'); g.beginPath(); g.moveTo(-15, 36); g.bezierCurveTo(-11, 27, -5, 29, 0, 27.5); g.bezierCurveTo(6, 28, 12, 28, 15, 36); g.quadraticCurveTo(0, 40, -15, 36); g.closePath(); g.fillStyle = q; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(45,22,8,0.7)'; g.stroke(); });
    c.restore();
    c.save(); c.translate(tx, ty); c.rotate(dik * 1.4 + (tm >= 0 ? Math.sin(z * 1.1) * 0.05 : 0));
    if (ac < 0.6) { // tomurcuk: su aldıkça şişer
      var tb = 1 + su * 0.28, B = R.tomurcuk; c.save(); c.globalAlpha *= Math.max(0, 1 - ac / 0.6); c.scale(tb, tb); im(c, 'tomurcuk', -B.w / 2, 9 - B.h); c.restore();
    }
    if (ac > 0.02) { var Ç = R.cicek, o = Math.max(0.01, ac); c.save(); c.rotate((1 - o) * -1.1); c.scale(o, o); golgeliIm(c, 'cicek', -Ç.w / 2, -Ç.h / 2, Ç.w, Ç.h, 2, 4, 5); c.restore(); }
    c.restore();
    c.save(); c.translate(x, y);
    for (var j = 0; j < gerek; j++) { // su göstergesi: kuşakta sırayla dolan damlalar
      var dx = (j - (gerek - 1) / 2) * Math.min(15, 66 / gerek), dy = 62.5;
      if (j < (d.damla || 0)) im(c, 'damla', dx - 6.5, dy - 1, 13, 18.5);
      else { c.beginPath(); c.moveTo(dx, dy + 0.5); c.bezierCurveTo(dx + 2, dy + 5.5, dx + 5.6, dy + 8, dx + 5.6, dy + 11.5); c.bezierCurveTo(dx + 5.6, dy + 17.6, dx - 5.6, dy + 17.6, dx - 5.6, dy + 11.5); c.bezierCurveTo(dx - 5.6, dy + 8, dx - 2, dy + 5.5, dx, dy + 0.5); c.closePath(); c.fillStyle = 'rgba(150,98,48,0.3)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(112,66,28,0.75)'; c.stroke(); }
    }
    c.restore();
    if (tm > 0.7) for (var q = 0; q < 3; q++) { // açınca kelebekler gelir
      var t3 = tm - 0.7 - q * 0.45; if (t3 <= 0) continue;
      var e3 = 1 - Math.exp(-t3 * 1.1), a3 = t3 * (0.75 + q * 0.13) * (q % 2 ? -1 : 1) + q * 2.1, R3 = (62 + q * 16) * e3, K = R['kelebek_' + q], ks = Math.min(1, t3 * 2.5) * (0.85 + q * 0.1);
      c.save(); c.translate(tx + Math.cos(a3) * R3 * 1.1, ty - 8 + Math.sin(a3 * 1.3) * R3 * 0.62 - Math.sin(t3 * 2.1 + q) * 7); c.rotate(Math.cos(a3 * 1.1) * 0.35); c.scale(ks * (0.35 + 0.65 * Math.abs(Math.sin(z * 7 + q))), ks); im(c, 'kelebek_' + q, -K.w / 2, -K.h / 2); c.restore();
    }
  });

  // ======================= PERVANE =======================
  boya('pervane', 'pay motor kanat kafes', function (c, p) {
    var z = simdi(), d = p.durum || {}, s = ayna(p), a = (p.aci || 0) * s, calis = d.calisZ && z - d.calisZ < 0.3, Y = R.pay, Mt = R.motor, RX = 28, RY = 55;
    var dt = Math.min(0.1, Math.max(0, z - (d.sonC || z))); d.sonC = z; d.donus = ((d.donus || 0) + (calis ? 22 : 1.2) * dt) % TAU;
    golge(c, p.x + 4, p.y + 78, 58, 9, 0.3);
    c.translate(p.x, p.y); golgeliIm(c, 'pay', -Y.w / 2, 76 - Y.h, Y.w, Y.h);
    c.translate(0, -20); c.rotate(a); c.scale(s, 1);
    golgeliIm(c, 'motor', 14 - Mt.w, -Mt.h / 2, Mt.w, Mt.h, 3 * s, 5, 5);
    c.save(); c.translate(24, 0); c.scale(RX / RY, 1); // kafes + kanatlar yandan-önden bakış: yatayda basık
    c.beginPath(); c.arc(0, 0, RY - 3, 0, TAU); c.fillStyle = 'rgba(44,24,8,0.4)'; c.fill();
    if (calis) { c.beginPath(); c.arc(0, 0, 47, 0, TAU); c.fillStyle = 'rgba(232,82,54,0.42)'; c.fill(); }
    c.save(); c.rotate(d.donus); im(c, 'kanat', -49, -49, 98, 98); c.restore();
    im(c, 'kafes', -RY, -RY, 2 * RY, 2 * RY);
    c.restore();
    if (calis) { // rüzgâr çizgileri (titremesiz akar)
      c.lineCap = 'round';
      for (var r = 0; r < 5; r++) {
        var faz = (z * 1.3 + r * 0.23) % 1, yy = (r - 2) * 25 + Math.sin(r * 2.1) * 5, x0 = 60 + faz * 224, L = 46 + (r % 2) * 16;
        c.globalAlpha = Math.sin(faz * Math.PI) * 0.8;
        c.beginPath(); c.moveTo(x0, yy); c.bezierCurveTo(x0 + L * 0.33, yy - 7, x0 + L * 0.66, yy + 7, x0 + L, yy); if (r % 2 === 0) c.bezierCurveTo(x0 + L + 14, yy - 4, x0 + L + 12, yy - 17, x0 + L + 1, yy - 12);
        c.lineWidth = 6.5; c.strokeStyle = 'rgba(80,60,40,0.25)'; c.stroke(); c.lineWidth = 3.2; c.strokeStyle = '#fffdf4'; c.stroke();
      }
    }
  });

  // ======================= HUNİ =======================
  boya('huni', 'rampa', function (c, p) {
    var o = oz(p), U0 = o.ust || 220, A0 = o.agiz || 96, h = 140, k = 18, z = simdi();
    c.translate(p.x, p.y); golge(c, 4, h / 2 + 10, A0 * 0.6, 7, 0.2);
    onb(c, 'b1huni' + U0 + '_' + A0, -U0 / 2 - 44, -h / 2 - 28, U0 / 2 + 50, h / 2 + 34, function (g) {
      function cam() { g.beginPath(); g.moveTo(-U0 / 2, -h / 2); g.lineTo(U0 / 2, -h / 2); g.lineTo(A0 / 2, h / 2); g.lineTo(-A0 / 2, h / 2); g.closePath(); }
      // cam gövde: kenarlarda koyu, ortada saydam; içinden geçen top görünür
      cam(); var q = g.createLinearGradient(-U0 / 2, 0, U0 / 2, 0); q.addColorStop(0, 'rgba(16,96,98,0.62)'); q.addColorStop(0.2, 'rgba(150,232,226,0.42)'); q.addColorStop(0.36, 'rgba(210,255,250,0.34)'); q.addColorStop(0.6, 'rgba(70,170,166,0.2)'); q.addColorStop(0.85, 'rgba(24,116,116,0.42)'); q.addColorStop(1, 'rgba(8,62,66,0.66)'); g.fillStyle = q; g.fill();
      g.save(); cam(); g.clip();
      var u = g.createLinearGradient(0, -h / 2, 0, h / 2); u.addColorStop(0, 'rgba(255,255,255,0.42)'); u.addColorStop(0.12, 'rgba(255,255,255,0.06)'); u.addColorStop(0.75, 'rgba(6,50,54,0)'); u.addColorStop(1, 'rgba(6,50,54,0.4)'); g.fillStyle = u; g.fillRect(-U0, -h, 2 * U0, 2 * h);
      [[0.62, 0.5, 0.5], [0.44, 0.4, 0.28]].forEach(function (e) { g.beginPath(); g.moveTo(-U0 / 2 * e[0], -h / 2 + 12); g.lineTo(-U0 / 2 * e[1], -h / 2 + 12); g.lineTo(-A0 / 2 * e[1], h / 2 - 22); g.lineTo(-A0 / 2 * e[0], h / 2 - 22); g.closePath(); g.fillStyle = 'rgba(255,255,255,' + e[2] + ')'; g.fill(); });
      g.beginPath(); g.moveTo(U0 / 2 * 0.72, -h / 2 + 14); g.lineTo(A0 / 2 * 0.74, h / 2 - 34); g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = 'rgba(214,255,250,0.5)'; g.stroke();
      g.restore();
      g.beginPath(); g.moveTo(-U0 / 2, -h / 2); g.lineTo(U0 / 2, -h / 2); g.lineWidth = 3.4; g.strokeStyle = 'rgba(20,74,74,0.7)'; g.stroke(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(236,255,252,0.95)'; g.stroke();
      [-1, 1].forEach(function (sg) {
        var x1 = sg * U0 / 2, x2 = sg * A0 / 2, dx = x2 - x1, L = Math.sqrt(dx * dx + h * h), nx = -h / L, ny = dx / L; if (nx * sg < 0) { nx = -nx; ny = -ny; }
        g.save(); g.translate((x1 + x2) / 2 + nx * k / 2, ny * k / 2); g.rotate(Math.atan2(h, dx)); golgeli(g, 4, 5, 5, function () { seritTek(g, 'rampa', L + 8, k, 42); }); g.restore();
      });
    });
    for (var j = 0; j < 3; j++) { var f = (z * 0.5 + j / 3) % 1; c.globalAlpha = Math.sin(f * Math.PI) * 0.8; c.beginPath(); c.arc(0, h / 2 + 8 + f * 34, 3.6 - f * 1.2, 0, TAU); c.fillStyle = '#ffe9a8'; c.fill(); }
  });

  // ======================= KUTU =======================
  boya('kutu', 'kutu_0 kutu_1 kutu_2 kutu_3', function (c, p) {
    var k = konum(p), w = oz(p).w || 90; c.translate(k.x, k.y); c.rotate(k.a); golgeliIm(c, 'kutu_' + hashId(p.id) % 4, -w / 2, -w / 2, w, w);
  });

  // ======================= ARABA =======================
  boya('araba', 'kasa teker', function (c, p) {
    var g0 = p.govdeler && p.govdeler[0], dyn = g0 && !g0.isStatic, gx = dyn ? g0.position.x : p.x, gy = dyn ? g0.position.y : p.y, ga = dyn ? g0.angle : (p.aci || 0), ca = Math.cos(ga), sa = Math.sin(ga), r = R.kasa;
    golge(c, gx + 4, gy + 44, 72, 9, 0.28);
    c.save(); c.translate(gx, gy); c.rotate(ga); golgeliIm(c, 'kasa', -r.w / 2, -20.5, r.w, r.h); c.restore();
    for (var k = 0; k < 2; k++) {
      var sg = k ? 1 : -1, t = p.govdeler && p.govdeler[1 + k], tx = gx + sg * 44 * ca - 22 * sa, ty = gy + sg * 44 * sa + 22 * ca, ta = 0;
      if (t && dyn) { tx = t.position.x; ty = t.position.y; ta = t.angle; }
      c.save(); c.translate(tx, ty); c.rotate(ta); im(c, 'teker', -20.5, -20.5, 41, 41); c.restore();
    }
  });
})(window);
