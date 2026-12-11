/* Mucit Feza — PARCA: parça tipleri (fizik gövdeleri + çizim). Sözleşme: SPEC.md
 *
 * BOYUT TABLOSU (sahne birimi; p.x,p.y = parçanın ORTASI, yer y=1000; yere oturan parça: y = 1000 - h/2)
 *   tip       boy w×h    gövde                                   notlar
 *   top       64×64      daire r=32 (ozellik.r ile değişir)       dinamik; ozellik.r (ör. 22 küçük, 44 büyük), ozellik.renk
 *   rampa     300×24     eğik tahta 300×24, statik                açı = aci*ayna; aci yoksa 0.32 (aci>0 → sağa doğru iner)
 *   domino    22×110     blok 22×110, dinamik                    yere: y=945; aralık önerisi 70–80
 *   raf       260×22     düz tahta 260×22, statik                 ozellik.w ile uzunluk değişir; aci olabilir
 *   yay       120×70     taban + üst plaka (plaka üstü y-35)      statik; değeni ozellik.guc (16) hızla aci yönünde fırlatır
 *   kaldirac  340×80     tahta 340×20, menteşe = (x, y)           ayak tabanı y+70 (yere: y=930); ±0.42 rad döner; aci*ayna ilk eğim
 *   kova      90×100     U kova; menteşe alt köşede (ayna yönü)    bir şey değince ayna yönüne devrilir, 12 damla döker
 *   sepet     150×110    U sepet (duvar 14)                       HEDEF: içine top girince; yere: y=945
 *   zil       100×130    çan (x, y+15) r≈44, kol üstte            HEDEF: çarpınca çalar
 *   cicek     110×200    saksı alt 80 birim (y+20..y+100)         HEDEF: ozellik.gerek (5) damla değince açar; yere: y=900
 *   pervane   120×150    kafa 54×96 (göbek x, y-20) + ayak 100×22  statik; yere: y=925; ayna=yön (1 sağa); aci eğim (-0.6 yukarı-öne)
 *                        rüzgâr alanı: ağızdan (göbek+40) ileri 300, en 140; hız hedefi ozellik.guc (9), ivme ozellik.ivme (0.22/adım)
 *   huni      240×150    iki tahta V; üst ağız 220, dar ağız 96     statik; dar ağız y+70 hizasında, topu x'ten bırakır; ozellik.ust/agiz
 *   kutu      90×90      kare sandık, dinamik, ağır (0.006)         yere: y=955; ozellik.w; itilince kayar/devrilir, dominoyu devirir
 *   --- 4. tur ---
 *   araba     140×80     gövde 130×28 + 2 tekerlek r=20 (±44,+22)   dinamik; tekerlekler gerçekten döner; yere: y=958; rampadan iner, düzde uzun gider,
 *                        önündekini (domino/top/kutu) iter; devrilmez. ozellik.yogunluk
 *   balon     90×150     daire r=40 (ozellik.r), ip aşağı ~90         dinamik, hafif; sabit yukarı süzülür (hız ozellik.guc 3.2); ağır şeyi kaldırmaz;
 *                        panonun üst kenarında (y=r+8, ya da ozellik.tavan+r+8) durur ve parlar; zile değince zil çalar; pervane üfler
 *   bant      320×40     sabit kayış ozellik.w (320) × 30; üst yüzey y-15   donebilir (ayna=yön, 1 sağa); üstündekini ozellik.hiz (4.5) hızla taşır;
 *                        yere: y=985 (ayaklar çizim); aci olabilir
 *   yildiz_kavanoz 140×160  U cam kavanoz, ağzı yukarı (iç 112)    HEDEF: içine dinamik bir şey (top/balon/araba…) girince yanar; yere: y=920;
 *                        ozellik.ters=true → ağzı AŞAĞI (yükselen balonu yakalar; ör. tavanda y=100)
 * donebilir: rampa, yay, kaldirac, kova, pervane, bant (dokununca ayna çevrilir).
 */
(function () {
  'use strict';
  var M = window.Matter;
  var PARCA = window.PARCA = window.PARCA || {};
  var MF = window.MF || { rnd: function (s) { s = s || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }, hata: function () {} };
  function hata(e) { try { MF.hata('parca', e); } catch (x) {} }
  function simdi() { return (window.performance ? performance.now() : Date.now()) / 1000; }
  // fizik mantığı saati: fizik adımlarıyla ilerler (?hiz=N ile de doğru); çizim/animasyon simdi() kullanır
  function fz() { try { if (window.OYUN && OYUN.simZaman) { var t = OYUN.simZaman(); if (typeof t === 'number' && isFinite(t)) return t; } } catch (e) {} return simdi(); }
  function ses(ad, guc) { try { window.SES && SES.cal && SES.cal(ad, guc); } catch (e) { hata(e); } }
  function efekt(t, x, y, v) { try { window.EFEKT && EFEKT.patlat && EFEKT.patlat(t, x, y, v); } catch (e) { hata(e); } }
  function hedef(p) {
    if (p.durum.tamam) return;
    p.durum.tamam = true; p.durum.tamamZ = simdi();
    try { window.OLAY && OLAY.emit('hedef', { p: p }); } catch (e) { hata(e); }
  }
  function hashId(id) { var s = String(id == null ? 'x' : id), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ayna(p) { return p.ayna === -1 ? -1 : 1; }

  // ---------- çizim yardımcıları ----------
  var KONTUR = '#3b2312';
  function yuvarlakDik(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function golge(c, x, y, rx, ry, a) {
    c.save(); c.fillStyle = 'rgba(45,22,6,' + (a || 0.22) + ')';
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.restore();
  }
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
  // ahşap tahta (yerel koordinat: ortada, w×h)
  function tahta(c, w, h, tohum, koyu, golgesiz) {
    var x = -w / 2, y = -h / 2, r = Math.min(10, h / 2);
    // gölge
    if (!golgesiz) { c.save(); c.translate(5, 7); c.fillStyle = 'rgba(45,22,6,0.22)'; yuvarlakDik(c, x, y, w, h, r); c.fill(); c.restore(); }
    yuvarlakDik(c, x, y, w, h, r); c.fillStyle = ahsapDolgu(c, y, h, koyu); c.fill();
    // damarlar
    c.save(); yuvarlakDik(c, x, y, w, h, r); c.clip();
    var R = MF.rnd(tohum); c.strokeStyle = koyu ? 'rgba(70,35,10,0.35)' : 'rgba(120,64,20,0.32)'; c.lineWidth = 1.6;
    var n = Math.max(2, Math.round(h / 7));
    for (var i = 0; i < n; i++) {
      var yy = y + h * (i + 0.5) / n + (R() - 0.5) * 3, a = 1 + R() * 2.5, f = 0.01 + R() * 0.02, ph = R() * 6;
      c.beginPath();
      for (var xx = x; xx <= x + w; xx += 12) { var v = yy + Math.sin(xx * f + ph) * a; if (xx === x) c.moveTo(xx, v); else c.lineTo(xx, v); }
      c.stroke();
    }
    // budak
    if (w > 120) { var bx = x + w * (0.2 + R() * 0.6); c.strokeStyle = 'rgba(100,50,15,0.4)'; c.beginPath(); c.ellipse(bx, y + h * 0.5, 7, Math.min(4, h * 0.22), 0, 0, Math.PI * 2); c.stroke(); }
    // üst parlaklık
    c.fillStyle = 'rgba(255,245,215,0.45)'; c.fillRect(x, y + 2, w, Math.max(2, h * 0.16));
    c.restore();
    c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; yuvarlakDik(c, x, y, w, h, r); c.stroke();
  }
  function vida(c, x, y, r) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, x - r, y - r, x + r, y + r); c.fill();
    c.lineWidth = 1.8; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.2); c.lineTo(x + r * 0.6, y + r * 0.2); c.lineWidth = 1.6; c.strokeStyle = 'rgba(70,40,10,0.8)'; c.stroke();
  }

  // ---------- fizik yardımcıları ----------
  var onbellek = { z: -1, dunya: null, liste: [] };
  function dinamikler(dunya) {
    var z = fz();
    if (onbellek.dunya === dunya && Math.abs(z - onbellek.z) < 0.003) return onbellek.liste;
    var l = [];
    try { var tum = M.Composite.allBodies(dunya); for (var i = 0; i < tum.length; i++) if (!tum[i].isStatic && !tum[i].isSensor) l.push(tum[i]); } catch (e) { hata(e); }
    onbellek = { z: z, dunya: dunya, liste: l };
    return l;
  }
  function govdeEkle(p, dunya, govdeler, kisitlar) {
    govdeler.forEach(function (g) { g.parca = p; if (g.parts) g.parts.forEach(function (q) { q.parca = p; }); });
    p.govdeler = (p.govdeler || []).concat(govdeler);
    p.kisitlar = (p.kisitlar || []).concat(kisitlar || []);
    if (dunya) M.Composite.add(dunya, govdeler.concat(kisitlar || []));
  }
  function parcaOf(x) {
    if (!x) return null; if (x.tip && x.durum) return x;
    if (x.parca) return x.parca; if (x.parent && x.parent.parca) return x.parent.parca; return null;
  }
  function govdeGoster(p) { return p.govdeler && p.govdeler[0]; }
  function konum(p) { var g = govdeGoster(p); return (g && !g.isStatic) ? { x: g.position.x, y: g.position.y, a: g.angle } : { x: p.x, y: p.y, a: p.aci || 0 }; }

  var T = PARCA.TIPLER = {};
  var toplar = []; // sepet içindeki topları yeniden çizmek için
  function topKaydet(p) { for (var i = toplar.length - 1; i >= 0; i--) if (!toplar[i].govdeler || !toplar[i].govdeler.length || toplar[i] === p) toplar.splice(i, 1); toplar.push(p); }

  // ======================= TOP =======================
  var TOP_RENK = ['#e8452c', '#2f86d6', '#f2b51f', '#3fae5a', '#9b59d0'];
  T.top = {
    ad: 'top', tepsi: true, donebilir: false, boy: { w: 64, h: 64 },
    olustur: function (p, dunya) {
      var r = (p.ozellik && p.ozellik.r) || 32;
      var g = M.Bodies.circle(p.x, p.y, r, { restitution: 0.32, friction: 0.05, frictionStatic: 0.2, frictionAir: 0.0003, density: 0.0022 * ((p.ozellik && p.ozellik.yogunluk) || 1), slop: 0.02, label: 'top' });
      govdeEkle(p, dunya, [g]);
      p.durum.dId = dunya && dunya.id;
      topKaydet(p);
    },
    ciz: function (c, p) {
      if (p.durum && p.durum.sepette && !c.__sepetCiz && simdi() - p.durum.sepette < 0.15) return; // sepetin içindeyken sepet çizer (ön duvarın arkasında)
      var k = konum(p), r = (p.ozellik && p.ozellik.r) || 32;
      var renk = (p.ozellik && p.ozellik.renk) || (r >= 30 ? TOP_RENK[0] : TOP_RENK[1 + hashId(p.id) % 2]);
      golge(c, k.x + 4, k.y + r * 0.95, r * 0.8, r * 0.2, 0.18);
      c.save(); c.translate(k.x, k.y);
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
      var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#fff4e0'); g.addColorStop(0.18, renk); g.addColorStop(1, 'rgba(60,20,10,1)');
      c.fillStyle = renk; c.fill(); c.fillStyle = g; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1;
      // dönen şerit (yuvarlandığı görülsün)
      c.save(); c.beginPath(); c.arc(0, 0, r - 1, 0, Math.PI * 2); c.clip(); c.rotate(k.a);
      c.fillStyle = 'rgba(255,250,235,0.92)'; c.fillRect(-r, -r * 0.17, r * 2, r * 0.34);
      c.beginPath(); c.arc(0, 0, r * 0.22, 0, Math.PI * 2); c.fillStyle = '#ffd34d'; c.fill(); c.lineWidth = 2; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
      c.beginPath(); c.ellipse(-r * 0.38, -r * 0.45, r * 0.26, r * 0.15, -0.6, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill();
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
    }
  };

  // ======================= RAMPA =======================
  function rampaAci(p) { var a = (p.aci == null) ? 0.32 : p.aci; return a * ayna(p); }
  T.rampa = {
    ad: 'rampa', tepsi: true, donebilir: true, boy: { w: 300, h: 24 },
    olustur: function (p, dunya) {
      var w = (p.ozellik && p.ozellik.w) || 300;
      var g = M.Bodies.rectangle(p.x, p.y, w, 24, { isStatic: true, angle: rampaAci(p), friction: 0.08, frictionStatic: 0.3, restitution: 0.05, chamfer: { radius: 8 }, label: 'rampa' });
      govdeEkle(p, dunya, [g]);
    },
    ciz: function (c, p) {
      var w = (p.ozellik && p.ozellik.w) || 300, a = rampaAci(p);
      c.save(); c.translate(p.x, p.y); c.rotate(a);
      tahta(c, w, 24, hashId(p.id) + 7);
      // kenar şeridi (yön oku hissi: küçük çizgiler)
      vida(c, -w / 2 + 16, 0, 4.5); vida(c, w / 2 - 16, 0, 4.5);
      c.restore();
    }
  };

  // ======================= RAF =======================
  T.raf = {
    ad: 'raf', tepsi: true, donebilir: false, boy: { w: 260, h: 22 },
    olustur: function (p, dunya) {
      var w = (p.ozellik && p.ozellik.w) || 260;
      var g = M.Bodies.rectangle(p.x, p.y, w, 22, { isStatic: true, angle: (p.aci || 0) * ayna(p), friction: 0.5, frictionStatic: 0.8, restitution: 0.05, chamfer: { radius: 6 }, label: 'raf' });
      govdeEkle(p, dunya, [g]);
    },
    ciz: function (c, p) {
      var w = (p.ozellik && p.ozellik.w) || 260;
      c.save(); c.translate(p.x, p.y); c.rotate((p.aci || 0) * ayna(p));
      // pirinç dirsekler
      [-w * 0.3, w * 0.3].forEach(function (dx) {
        c.beginPath(); c.moveTo(dx - 5, 10); c.lineTo(dx + 5, 10); c.lineTo(dx + 5, 44); c.quadraticCurveTo(dx + 5, 20, dx + 30, 12); c.lineTo(dx - 5, 12); c.closePath();
        c.beginPath(); c.moveTo(dx - 6, 10); c.lineTo(dx + 6, 10); c.lineTo(dx + 6, 40); c.lineTo(dx - 6, 40); c.closePath();
        c.fillStyle = 'rgba(45,22,6,0.2)'; c.fillRect(dx - 2, 14, 12, 30);
        c.fillStyle = pirincDolgu(c, dx - 6, 0, dx + 6, 0); c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke();
        vida(c, dx, 32, 3.5);
      });
      tahta(c, w, 22, hashId(p.id) + 3, true);
      c.restore();
    }
  };

  // ======================= DOMINO =======================
  var DOM_ATALET = 2, DOM_ITIS = 0.05;
  var DOM_RENK = [['#e8553a', '#b8321d'], ['#2f8fd8', '#1d5f9c'], ['#f4b62a', '#c4840f'], ['#45b36a', '#2b7f47'], ['#a465d6', '#7340a0']];
  T.domino = {
    ad: 'domino', tepsi: true, donebilir: false, boy: { w: 22, h: 110 },
    olustur: function (p, dunya) {
      var g = M.Bodies.rectangle(p.x, p.y, 22, 110, { angle: p.aci || 0, density: 0.0028, friction: 0.8, frictionStatic: 1, restitution: 0.02, frictionAir: 0.0006, slop: 0.02, label: 'domino' });
      if (DOM_ATALET !== 1) M.Body.setInertia(g, g.inertia / DOM_ATALET);
      govdeEkle(p, dunya, [g]);
    },
    // zincir kopmasın: dik duran dominoya devrilen domino ya da yandan gelen cisim değerse, o yöne devrilmeye başlat
    guncelle: function (p, dt, dunya) {
      var B = p.govdeler && p.govdeler[0]; if (!B || Math.abs(B.angle) > 0.5) return;
      var carp = M.Query.collides(B, dinamikler(dunya));
      for (var i = 0; i < carp.length; i++) {
        var A = carp[i].bodyA === B ? carp[i].bodyB : carp[i].bodyA; A = A.parent || A;
        if (A === B || A.isStatic || A.damla) continue;
        var yon = 0, dx = B.position.x - A.position.x;
        if (A.parca && A.parca.tip === 'domino') {
          if (Math.abs(A.angle) > 0.12 && A.angle * dx > 0) yon = A.angle > 0 ? 1 : -1;
        } else {
          var v = M.Body.getVelocity ? M.Body.getVelocity(A) : A.velocity;
          if (Math.abs(v.x) > 0.6 && v.x * dx > 0) yon = v.x > 0 ? 1 : -1;
        }
        if (!yon) continue;
        var w = M.Body.getAngularVelocity ? M.Body.getAngularVelocity(B) : B.angularVelocity;
        if (w * yon < DOM_ITIS) M.Body.setAngularVelocity(B, yon * DOM_ITIS);
        if (!p.durum.devrildi) { p.durum.devrildi = true; ses('domino', 0.7); }
        break;
      }
    },
    ciz: function (c, p) {
      var k = konum(p), rk = DOM_RENK[((p.ozellik && p.ozellik.renkNo != null) ? p.ozellik.renkNo : hashId(p.id)) % DOM_RENK.length];
      c.save(); c.translate(k.x, k.y); c.rotate(k.a);
      c.fillStyle = 'rgba(45,22,6,0.22)'; yuvarlakDik(c, -11 + 4, -55 + 6, 22, 110, 6); c.fill();
      var g = c.createLinearGradient(-11, 0, 11, 0); g.addColorStop(0, rk[0]); g.addColorStop(0.6, rk[0]); g.addColorStop(1, rk[1]);
      yuvarlakDik(c, -11, -55, 22, 110, 6); c.fillStyle = g; c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-7, -50, 4, 100);
      // beyaz noktalar
      c.fillStyle = '#fff6e6';
      [-30, 0, 30].forEach(function (dy, i) { if (i !== 1) { c.beginPath(); c.arc(0, dy, 4.5, 0, Math.PI * 2); c.fill(); } });
      c.fillRect(-7, -1.5, 14, 3);
      c.lineWidth = 3.5; c.strokeStyle = KONTUR; yuvarlakDik(c, -11, -55, 22, 110, 6); c.stroke();
      c.restore();
    }
  };

  // ======================= YAY =======================
  function yayAci(p) { return (p.aci || 0) * ayna(p); }
  function yayFirlat(p, b, z) {
    if (z - (p.durum.sonZf || -9) < 0.25) return false;
    var plaka = p.govdeler[1], a = yayAci(p), nx = Math.sin(a), ny = -Math.cos(a), guc = (p.ozellik && p.ozellik.guc) || 16;
    var v = M.Body.getVelocity ? M.Body.getVelocity(b) : b.velocity, vn = v.x * nx + v.y * ny;
    if (vn > 8) return false;
    var tv = v.x - vn * nx, ty = v.y - vn * ny; // teğet bileşen
    var hiz = guc; // sabit, öngörülebilir fırlatma (bölüm tasarımı için)
    M.Body.setVelocity(b, { x: tv * 0.9 + nx * hiz, y: ty * 0.9 + ny * hiz });
    p.durum.sik = 1; p.durum.sonZf = z; p.durum.sonZ = simdi();
    ses('yay', 1); efekt('yildiz', plaka.position.x, plaka.position.y - 10);
    return true;
  }
  T.yay = {
    ad: 'yay', tepsi: true, donebilir: true, boy: { w: 120, h: 70 },
    olustur: function (p, dunya) {
      var a = yayAci(p), ca = Math.cos(a), sa = Math.sin(a);
      function yer(dx, dy) { return { x: p.x + dx * ca - dy * sa, y: p.y + dx * sa + dy * ca }; }
      var t = yer(0, 26), u = yer(0, -27);
      var taban = M.Bodies.rectangle(t.x, t.y, 120, 18, { isStatic: true, angle: a, friction: 0.5, label: 'yayTaban' });
      var plaka = M.Bodies.rectangle(u.x, u.y, 120, 16, { isStatic: true, angle: a, friction: 0.3, restitution: 0.1, chamfer: { radius: 7 }, label: 'yayPlaka' });
      plaka.yayPlaka = true;
      govdeEkle(p, dunya, [taban, plaka]);
      p.durum.sik = 0; p.durum.sonZ = 0;
    },
    guncelle: function (p, dt, dunya) {
      var plaka = p.govdeler && p.govdeler[1]; if (!plaka) return;
      var z = fz(); if (z - (p.durum.sonZf || -9) < 0.25) return;
      var l = dinamikler(dunya);
      var a = yayAci(p), ca = Math.cos(a), sa = Math.sin(a), nx = sa, ny = -ca, guc = (p.ozellik && p.ozellik.guc) || 16;
      var px = plaka.position.x, py = plaka.position.y;
      for (var i = 0; i < l.length; i++) {
        var b = l[i]; if (b.damla || b.parent !== b) continue;
        // plakanın yerel koordinatında cismin yeri (geometrik yoklama: sekme anında temas kaçmasın)
        var dx = b.position.x - px, dy = b.position.y - py, lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        var e = b.circleRadius || Math.min(b.bounds.max.x - b.bounds.min.x, b.bounds.max.y - b.bounds.min.y) / 2;
        if (Math.abs(lx) > 60 + e * 0.35 || ly > 0 || ly < -(8 + e + 10)) continue;
        if (yayFirlat(p, b, z)) break;
      }
    },
    ciz: function (c, p) {
      var z = simdi(), dz = z - (p.durum.sonZ || -9);
      var sik = dz < 0.6 ? Math.sin(Math.min(1, dz / 0.6) * Math.PI * 3) * Math.exp(-dz * 5) : 0; // + sıkış, - uzama
      var ya = yayAci(p);
      var kamali = Math.abs(ya) > 0.05;
      if (kamali) { // eğik yay: taban yerine ahşap kama + yere düz basan ayak (bilerek eğik konduğu belli olsun)
        var cy = Math.cos(ya), sy = Math.sin(ya);
        var A = { x: p.x - 60 * cy - 17 * sy, y: p.y - 60 * sy + 17 * cy }, B = { x: p.x + 60 * cy - 17 * sy, y: p.y + 60 * sy + 17 * cy }; // kamanın eğik üst yüzü = helezonun oturduğu çizgi
        var tabY = Math.max(p.y - 60 * sy + 35 * cy, p.y + 60 * sy + 35 * cy); // fizik tabanının en alt köşesi
        var yb = Math.min(1000, Math.max(tabY + 4, Math.max(A.y, B.y) + 10)), ust = Math.min(A.y, B.y);
        var x0 = Math.min(A.x, B.x) - 14, x1 = Math.max(A.x, B.x) + 14, xm = (x0 + x1) / 2;
        var yuk = ya > 0 ? A : B, alc = ya > 0 ? B : A, sg = ya > 0 ? 1 : -1; // sg: yüksek köşeden alçağa yön
        golge(c, xm + 5, yb + 3, (x1 - x0) / 2 + 6, 9, 0.24);
        c.save(); c.beginPath(); c.rect(p.x - 300, -2000, 600, 3000); c.clip();
        // ayak: yatay koyu tahta (yere düz basar)
        c.save(); c.translate(xm, yb - 6); tahta(c, x1 - x0, 12, hashId(p.id) + 29, true); c.restore();
        // kama: açık renk ahşap, damar eğime paralel
        var kb = yb - 10;
        function kama() { c.beginPath(); c.moveTo(yuk.x, yuk.y); c.lineTo(alc.x, alc.y); c.lineTo(alc.x, Math.max(alc.y + 0.5, kb)); c.lineTo(yuk.x, kb); c.closePath(); }
        kama(); c.fillStyle = ahsapDolgu(c, ust, kb - ust, false); c.fill();
        c.save(); kama(); c.clip();
        c.strokeStyle = 'rgba(120,64,20,0.32)'; c.lineWidth = 1.6;
        for (var q = 1; q <= 6; q++) { var o = q * 9; c.beginPath(); c.moveTo(A.x, A.y + o); c.lineTo(B.x, B.y + o + Math.sin(q * 1.7) * 2); c.stroke(); }
        c.fillStyle = 'rgba(255,245,215,0.5)'; c.beginPath(); c.moveTo(yuk.x, yuk.y); c.lineTo(alc.x, alc.y); c.lineTo(alc.x, alc.y + 4); c.lineTo(yuk.x, yuk.y + 4); c.closePath(); c.fill(); // üst kenarda ışık
        c.fillStyle = 'rgba(60,30,8,0.16)'; c.fillRect(yuk.x - sg * 2 - 6, ust, 12, kb - ust); // yüksek uçta gölgeli dik yüz
        c.restore();
        kama(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
        // pirinç köşebent: kamayı ayağa bağlar
        var kx = yuk.x + sg * 5, kh = Math.min(22, kb - yuk.y - 4);
        if (kh > 6) { c.beginPath(); c.moveTo(kx, kb - kh); c.lineTo(kx, kb); c.lineTo(kx + sg * 18, kb); c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = pirincDolgu(c, kx - 9, kb - kh, kx + 9, kb); c.stroke(); }
        c.restore();
        vida(c, x0 + 9, yb - 6, 3); vida(c, x1 - 9, yb - 6, 3);
        vida(c, p.x - 46 * cy - 25 * sy, p.y - 46 * sy + 25 * cy, 3); vida(c, p.x + 46 * cy - 25 * sy, p.y + 46 * sy + 25 * cy, 3);
      }
      c.save(); c.translate(p.x, p.y); c.rotate(ya);
      if (Math.abs(ya) <= 0.05) golge(c, 4, 38, 66, 9, 0.2);
      // taban: ahşap kutu
      if (!kamali) { c.save(); c.translate(0, 26); tahta(c, 120, 18, hashId(p.id) + 11, true); c.restore();
      vida(c, -48, 26, 3.5); vida(c, 48, 26, 3.5); }
      // bakır yay helezonu
      var ust = -20 + sik * 9, alt = 17, n = 4;
      // bakır yay: arka yarım halkalar, sonra ön yarım halkalar (helezon görünsün)
      c.lineCap = 'round';
      var yk = function (k) { return alt + (ust - alt) * (k + 0.5) / n; };
      for (var k = 0; k < n; k++) { c.beginPath(); c.ellipse(0, yk(k), 34, 6, 0, Math.PI, Math.PI * 2); c.lineWidth = 7; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#9a4a1e'; c.stroke(); }
      for (var k2 = 0; k2 < n; k2++) {
        c.beginPath(); c.ellipse(0, yk(k2), 34, 6, 0, 0, Math.PI); c.lineWidth = 8; c.strokeStyle = KONTUR; c.stroke();
        c.lineWidth = 4.5; c.strokeStyle = bakirDolgu(c, -34, 0, 34, 0); c.stroke();
        c.beginPath(); c.ellipse(0, yk(k2), 34, 6, 0, 0.5, 1.2); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,235,200,0.9)'; c.stroke();
      }
      // üst plaka: kırmızı minder
      var py = -27 + sik * 9;
      var g = c.createLinearGradient(0, py - 9, 0, py + 9); g.addColorStop(0, '#ff8a6a'); g.addColorStop(0.5, '#e8452c'); g.addColorStop(1, '#a92a17');
      c.fillStyle = 'rgba(45,22,6,0.2)'; yuvarlakDik(c, -56, py - 4, 120, 16, 8); c.fill();
      yuvarlakDik(c, -60, py - 8, 120, 16, 8); c.fillStyle = g; c.fill();
      c.fillStyle = 'rgba(255,255,255,0.45)'; yuvarlakDik(c, -50, py - 6, 100, 4, 2); c.fill();
      c.lineWidth = 4; c.strokeStyle = KONTUR; yuvarlakDik(c, -60, py - 8, 120, 16, 8); c.stroke();
      c.restore();
    }
  };

  // ======================= KALDIRAÇ =======================
  var KLIM = 0.42;
  function kaldiracAci(p) { var a = (p.aci == null ? 0 : p.aci) * ayna(p); return Math.max(-KLIM, Math.min(KLIM, a)); }
  T.kaldirac = {
    ad: 'kaldirac', tepsi: true, donebilir: true, boy: { w: 340, h: 80 },
    olustur: function (p, dunya) {
      var g = M.Bodies.rectangle(p.x, p.y, (p.ozellik && p.ozellik.w) || 340, 20, { angle: kaldiracAci(p), density: 0.0012, friction: 0.7, frictionStatic: 0.9, restitution: 0, frictionAir: 0.002, chamfer: { radius: 6 }, label: 'kaldirac' });
      var k = M.Constraint.create({ pointA: { x: p.x, y: p.y }, bodyB: g, pointB: { x: 0, y: 0 }, stiffness: 1, length: 0, render: { visible: false } });
      govdeEkle(p, dunya, [g], [k]);
    },
    guncelle: function (p, dt, dunya) {
      var g = p.govdeler && p.govdeler[0]; if (!g) return;
      var w = g.angularVelocity;
      if (g.angle > KLIM) { M.Body.setAngle(g, KLIM); if (w > 0) { M.Body.setAngularVelocity(g, 0); vurus(w); } }
      else if (g.angle < -KLIM) { M.Body.setAngle(g, -KLIM); if (w < 0) { M.Body.setAngularVelocity(g, 0); vurus(w); } }
      M.Body.setPosition(g, { x: p.x, y: p.y });
      // tahta yere vurunca yükselen uçtaki cisimleri fırlat (mancınık hissi)
      function vurus(w) {
        var z = fz();
        if (z - (p.durum.vZ || -9) > 0.4 && Math.abs(w) > 0.004) { p.durum.vZ = z; ses('kaldirac', Math.min(1, Math.abs(w) * 30)); }
        if (Math.abs(w) < 0.006) return;
        var carp = M.Query.collides(g, dinamikler(dunya));
        var ca = Math.cos(g.angle), sa = Math.sin(g.angle), guc = (p.ozellik && p.ozellik.guc) || 1.5;
        for (var i = 0; i < carp.length; i++) {
          var b = carp[i].bodyA === g ? carp[i].bodyB : carp[i].bodyA; b = b.parent || b;
          if (b.isStatic || b.damla) continue;
          var dx = (b.position.x - p.x) * ca + (b.position.y - p.y) * sa; // tahta boyunca uzaklık
          if (dx * w > 0) continue; // inen uçtakiler değil, yükselen uçtakiler
          var vUc = Math.abs(w * dx) * (b.deltaTime ? 16.667 / b.deltaTime : 2) * guc; // baseDelta birimi
          vUc = Math.min(19, Math.max(6, vUc));
          var nx = sa, ny = -ca; // tahtanın üst normali
          if (ny > 0) { nx = -nx; ny = -ny; }
          var v = M.Body.getVelocity ? M.Body.getVelocity(b) : b.velocity;
          M.Body.setVelocity(b, { x: v.x * 0.5 + nx * vUc, y: Math.min(v.y, ny * vUc) });
          efekt('toz', b.position.x, b.position.y + 20, { guc: 0.6 });
        }
      }
    },
    ciz: function (c, p) {
      var g = govdeGoster(p), a = g ? g.angle : kaldiracAci(p);
      // ayak: pirinç üçgen
      c.save(); c.translate(p.x, p.y);
      golge(c, 4, 72, 60, 8, 0.2);
      c.beginPath(); c.moveTo(0, -4); c.lineTo(36, 70); c.lineTo(-36, 70); c.closePath();
      c.fillStyle = ahsapDolgu(c, 0, 70, true); c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
      c.fillStyle = 'rgba(255,240,210,0.3)'; c.beginPath(); c.moveTo(0, 6); c.lineTo(-8, 62); c.lineTo(-26, 62); c.closePath(); c.fill();
      var kw = (p.ozellik && p.ozellik.w) || 340;
      c.save(); c.rotate(a); tahta(c, kw, 20, hashId(p.id) + 5); vida(c, -kw / 2 + 20, 0, 4); vida(c, kw / 2 - 20, 0, 4); c.restore();
      // menteşe pimi
      c.beginPath(); c.arc(0, 0, 11, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, -11, -11, 11, 11); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      c.beginPath(); c.arc(-3, -3, 3.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,240,0.85)'; c.fill();
      c.restore();
    }
  };

  // ======================= KOVA =======================
  // Statik U kova; bir şey değince menteşesi (alt köşe) etrafında ayna yönüne devrilir ve su damlaları döker.
  var KW = 90, KH = 100;
  function kovaYerlestir(p) {
    var g = p.govdeler && p.govdeler[0]; if (!g) return;
    var s = ayna(p), a = (p.durum.devir || 0) * s;
    var hx = p.x + s * KW / 2, hy = p.y + KH / 2; // menteşe
    var ox = -s * KW / 2, oy = -KH / 2 + 2;        // menteşeden ağırlık merkezine (yaklaşık)
    var ca = Math.cos(a), sa = Math.sin(a);
    var cx = hx + ox * ca - oy * sa, cy = hy + ox * sa + oy * ca;
    M.Body.setAngle(g, a);
    M.Body.setPosition(g, { x: cx + (g.position.x - g.position.x), y: cy });
    p.durum.mx = hx; p.durum.my = hy;
  }
  T.kova = {
    ad: 'kova', tepsi: true, donebilir: true, boy: { w: 90, h: 100 },
    olustur: function (p, dunya) {
      var o = { isStatic: true, friction: 0.4, restitution: 0.05 };
      var alt = M.Bodies.rectangle(p.x, p.y + KH / 2 - 6, KW - 14, 12, o);
      var sol = M.Bodies.rectangle(p.x - KW / 2 + 6, p.y, 12, KH, o);
      var sag = M.Bodies.rectangle(p.x + KW / 2 - 6, p.y, 12, KH, o);
      var g = M.Body.create({ parts: [alt, sol, sag], isStatic: true, label: 'kova' });
      // ağırlık merkezini kutu ortasına sabitle (dönüş hesabı için)
      p.durum.devir = 0; p.durum.dokuldu = 0; p.durum.basZ = 0;
      govdeEkle(p, dunya, [g]);
      p.durum.ofs = { x: g.position.x - p.x, y: g.position.y - p.y };
    },
    guncelle: function (p, dt, dunya) {
      var g = p.govdeler && p.govdeler[0]; if (!g) return;
      var z = fz(), d = p.durum, s = ayna(p);
      if (!d.basZ) {
        var carp = M.Query.collides(g, dinamikler(dunya));
        for (var i = 0; i < carp.length; i++) {
          var b = carp[i].bodyA.parent === g || carp[i].bodyA === g ? carp[i].bodyB : carp[i].bodyA; b = b.parent || b;
          if (b.isStatic || b.damla || b === g) continue;
          d.basZ = z || 1e-6; ses('carp', 0.7); break;
        }
      }
      if (d.basZ) {
        var t = Math.min(1, (z - d.basZ) / 0.75), yeni = 1.95 * (t * t * (3 - 2 * t));
        if (yeni !== d.devir) {
          d.devir = yeni;
          var a = yeni * s, hx = p.x + s * KW / 2, hy = p.y + KH / 2, ox = d.ofs.x - s * KW / 2, oy = d.ofs.y - KH / 2;
          var ca = Math.cos(a), sa = Math.sin(a);
          M.Body.setAngle(g, a);
          M.Body.setPosition(g, { x: hx + ox * ca - oy * sa, y: hy + ox * sa + oy * ca });
        }
        // dök
        var N = (p.ozellik && p.ozellik.damla) || 12;
        if (d.devir > 0.85 && d.dokuldu < N && z - (d.sonDamlaF || -9) > 0.045) {
          d.sonDamlaF = z; d.sonDamla = simdi();
          var a2 = d.devir * s, ca2 = Math.cos(a2), sa2 = Math.sin(a2);
          var hx2 = p.x + s * KW / 2, hy2 = p.y + KH / 2;
          var lx = s * (KW / 2 - 8) - s * KW / 2, ly = -KH / 2 - KH / 2 + 4; // ağız köşesi (menteşeye göre)
          var R = MF.rnd(hashId('kova' + Math.round(p.x) + '_' + Math.round(p.y)) * 31 + d.dokuldu);
          var rx = hx2 + lx * ca2 - ly * sa2 + s * 6, ry = hy2 + lx * sa2 + ly * ca2;
          var dr = M.Bodies.circle(rx + (R() - 0.5) * 14, ry + (R() - 0.5) * 10, 7, { density: 0.0009, friction: 0.01, frictionAir: 0.008, restitution: 0.15, label: 'damla', collisionFilter: { group: -7 } });
          dr.damla = true;
          M.Body.setVelocity(dr, { x: s * (2.2 + R() * 1.8), y: 0.5 + R() * 1.5 });
          govdeEkle(p, dunya, [dr]);
          d.dokuldu++; d.agizX = rx; d.agizY = ry;
          if (d.dokuldu === 1 || d.dokuldu % 4 === 0) ses('su', 0.7);
          if (d.dokuldu % 3 === 1) efekt('su', rx, ry);
        }
      }
    },
    ciz: function (c, p) {
      var d = p.durum || {}, s = ayna(p), a = (d.devir || 0) * s;
      var hx = p.x + s * KW / 2, hy = p.y + KH / 2;
      golge(c, p.x + 4, p.y + KH / 2 + 4, 52, 8, 0.2);
      c.save(); c.translate(hx, hy); c.rotate(a); c.translate(-s * KW / 2, -KH / 2);
      // gövde (hafif konik metal kova: bakır)
      function yol() { c.beginPath(); c.moveTo(-45, -46); c.lineTo(45, -46); c.lineTo(37, 50); c.quadraticCurveTo(0, 56, -37, 50); c.closePath(); }
      c.save(); c.translate(4, 6); yol(); c.fillStyle = 'rgba(45,22,6,0.2)'; c.fill(); c.restore();
      yol(); c.fillStyle = bakirDolgu(c, -45, 0, 45, 0); c.fill();
      // su (kalan)
      var N = (p.ozellik && p.ozellik.damla) || 12, kalan = 1 - (d.dokuldu || 0) / N;
      if (kalan > 0.02) {
        c.save(); yol(); c.clip(); c.rotate(-a * 0.85);
        var sy = -36 + (1 - kalan) * 80;
        var gw = c.createLinearGradient(0, sy, 0, 60); gw.addColorStop(0, '#9fe0ff'); gw.addColorStop(1, '#2f8fd8');
        c.fillStyle = gw; c.fillRect(-90, sy, 180, 140);
        c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-90, sy, 180, 3);
        c.restore();
      }
      // çemberler
      c.lineWidth = 3; c.strokeStyle = 'rgba(90,40,12,0.55)';
      c.beginPath(); c.moveTo(-43, -26); c.lineTo(43, -26); c.moveTo(-39, 30); c.lineTo(39, 30); c.stroke();
      c.fillStyle = 'rgba(255,235,200,0.45)'; c.fillRect(-36, -40, 8, 82);
      yol(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
      // ağız kenarı
      c.beginPath(); c.ellipse(0, -46, 47, 7, 0, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, -47, -50, 47, -40); c.fill(); c.lineWidth = 3.5; c.stroke();
      // sap
      c.beginPath(); c.moveTo(-40, -44); c.bezierCurveTo(-40, -95, 40, -95, 40, -44); c.lineWidth = 7; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#d8a44a'; c.stroke();
      c.restore();
      // menteşe
      c.beginPath(); c.arc(hx, hy, 7, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, hx - 7, hy - 7, hx + 7, hy + 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke();
    }
  };

  // ======================= SEPET (HEDEF) =======================
  var SW = 150, SH = 110, SK = 14;
  T.sepet = {
    ad: 'sepet', tepsi: false, donebilir: false, boy: { w: 150, h: 110 }, hedef: true,
    olustur: function (p, dunya) {
      var o = { isStatic: true, friction: 0.8, restitution: 0.05 };
      var alt = M.Bodies.rectangle(p.x, p.y + SH / 2 - SK / 2, SW, SK, o);
      var sol = M.Bodies.rectangle(p.x - SW / 2 + SK / 2 + 4, p.y + 4, SK, SH - 8, o);
      var sag = M.Bodies.rectangle(p.x + SW / 2 - SK / 2 - 4, p.y + 4, SK, SH - 8, o);
      var g = M.Body.create({ parts: [alt, sol, sag], isStatic: true, label: 'sepet' });
      govdeEkle(p, dunya, [g]);
      p.durum.dId = dunya && dunya.id;
    },
    guncelle: function (p, dt, dunya) {
      if (p.durum.tamam) return;
      var l = dinamikler(dunya);
      for (var i = 0; i < l.length; i++) {
        var b = l[i], q = b.parca; if (!q || q.tip !== 'top') continue;
        var dx = b.position.x - p.x, dy = b.position.y - p.y;
        if (Math.abs(dx) < SW / 2 - SK && dy > -SH / 2 + 4 && dy < SH / 2) {
          hedef(p); ses('kazandi', 0.5); efekt('yildiz', p.x, p.y - 30); efekt('konfeti', p.x, p.y - 40); return;
        }
      }
    },
    ciz: function (c, p) {
      var z = simdi(), d = p.durum || {}, tm = d.tamam ? z - d.tamamZ : -1;
      var x0 = p.x - SW / 2, y0 = p.y - SH / 2;
      golge(c, p.x + 4, p.y + SH / 2 + 3, SW * 0.5, 9, 0.22);
      // parlama halesi
      if (tm >= 0) {
        var r = 110 + 10 * Math.sin(z * 3), al = Math.min(1, tm * 2) * 0.55;
        var gh = c.createRadialGradient(p.x, p.y, 20, p.x, p.y, r); gh.addColorStop(0, 'rgba(255,230,120,' + al + ')'); gh.addColorStop(1, 'rgba(255,230,120,0)');
        c.fillStyle = gh; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill();
      }
      c.save(); c.translate(p.x, p.y);
      if (tm >= 0 && tm < 0.8) { var sk = 1 + Math.sin(tm / 0.8 * Math.PI) * 0.08; c.scale(sk, 2 - sk); }
      c.translate(-p.x, -p.y);
      // 3/4 bakış: ağız bir elips; içi koyu, ön gövde elipsin alt yarısından aşağı (içindeki top görünür)
      var yc = y0 + 26, rx = SW / 2 + 2, ry = 20, alt = y0 + SH, inX = 12;
      function govde() { c.beginPath(); c.moveTo(p.x - rx, yc); c.ellipse(p.x, yc, rx, ry, 0, Math.PI, 0, true); c.lineTo(p.x + rx - inX, alt - 6); c.quadraticCurveTo(p.x + rx - inX, alt, p.x + rx - inX - 8, alt); c.lineTo(p.x - rx + inX + 8, alt); c.quadraticCurveTo(p.x - rx + inX, alt, p.x - rx + inX, alt - 6); c.closePath(); }
      function orgu(y1) {
        for (var j = 0; j < 6; j++) {
          var yy = y1 + j * 18; if (yy > alt + 8) break;
          for (var i2 = 0; i2 < 10; i2++) {
            var xx = x0 + i2 * 17 + (j % 2) * 8.5;
            c.beginPath(); c.ellipse(xx, yy, 7.5, 6, 0, 0, Math.PI * 2);
            c.fillStyle = (i2 + j) % 2 ? 'rgba(255,228,165,0.6)' : 'rgba(150,85,30,0.3)'; c.fill();
            c.lineWidth = 1.2; c.strokeStyle = 'rgba(90,45,12,0.45)'; c.stroke();
          }
        }
      }
      // iç (koyu elips)
      c.beginPath(); c.ellipse(p.x, yc, rx, ry, 0, 0, Math.PI * 2);
      var gi = c.createLinearGradient(0, yc - ry, 0, yc + ry); gi.addColorStop(0, '#4a2a10'); gi.addColorStop(1, '#7a4a20');
      c.fillStyle = gi; c.fill();
      // içindeki toplar (ön gövdenin arkasında)
      if (c.__sepetIc !== false) for (var ti = 0; ti < toplar.length; ti++) {
        var tp = toplar[ti], tg = tp.govdeler && tp.govdeler[0]; if (!tg || tp.durum.dId !== d.dId) continue;
        var tdx = tg.position.x - p.x, tdy = tg.position.y - p.y;
        if (Math.abs(tdx) < SW / 2 && tdy > -SH / 2 - 40 && tdy < SH / 2) { tp.durum.sepette = z; c.__sepetCiz = true; c.save(); T.top.ciz(c, tp); c.restore(); c.__sepetCiz = false; }
      }
      // ağzın arka kenarı
      c.beginPath(); c.ellipse(p.x, yc, rx, ry, 0, Math.PI, 0); c.lineWidth = 12; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#c98a45'; c.stroke();
      // ön gövde
      govde(); c.fillStyle = ahsapDolgu(c, yc, SH, false); c.fill();
      c.save(); govde(); c.clip(); orgu(yc + 6); 
      var gk = c.createLinearGradient(x0, 0, x0 + SW, 0); gk.addColorStop(0, 'rgba(70,35,10,0.25)'); gk.addColorStop(0.3, 'rgba(0,0,0,0)'); gk.addColorStop(0.75, 'rgba(0,0,0,0)'); gk.addColorStop(1, 'rgba(70,35,10,0.3)');
      c.fillStyle = gk; c.fillRect(x0, y0, SW, SH); c.restore();
      govde(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
      // ağzın ön kenarı (kalın hasır çember)
      c.beginPath(); c.ellipse(p.x, yc, rx, ry, 0, 0, Math.PI); c.lineWidth = 14; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#e0a85c'; c.stroke();
      c.beginPath(); c.ellipse(p.x, yc - 2, rx - 2, ry, 0, 0.25, Math.PI - 0.25); c.lineWidth = 2; c.strokeStyle = 'rgba(255,245,215,0.8)'; c.stroke();
      // kulplar
      [-1, 1].forEach(function (sg) { c.beginPath(); c.ellipse(p.x + sg * (rx + 2), yc + 18, 6, 11, 0, 0, Math.PI * 2); c.lineWidth = 7; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#c98a45'; c.stroke(); });
      // hedef işareti
      c.beginPath(); c.arc(p.x, y0 + 80, 14, 0, Math.PI * 2); c.fillStyle = d.tamam ? '#ffd34d' : '#e8452c'; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      c.beginPath(); c.arc(p.x, y0 + 80, 5.5, 0, Math.PI * 2); c.fillStyle = '#fff6e6'; c.fill();
      c.restore();
    }
  };

  // ======================= ZİL (HEDEF) =======================
  T.zil = {
    ad: 'zil', tepsi: false, donebilir: false, boy: { w: 100, h: 130 }, hedef: true,
    olustur: function (p, dunya) {
      var g = M.Bodies.polygon(p.x, p.y + 18, 8, 44, { isStatic: true, friction: 0.3, restitution: 0.3, label: 'zil' });
      govdeEkle(p, dunya, [g]);
    },
    guncelle: function (p, dt, dunya) {
      var g = p.govdeler && p.govdeler[0]; if (!g) return;
      var z = fz(); if (z - (p.durum.calZf || -9) < 0.35) return;
      var carp = M.Query.collides(g, dinamikler(dunya));
      for (var i = 0; i < carp.length; i++) {
        var b = carp[i].bodyA === g ? carp[i].bodyB : carp[i].bodyA; b = b.parent || b;
        if (b.isStatic) continue;
        var hz = Math.sqrt(b.velocity.x * b.velocity.x + b.velocity.y * b.velocity.y) + Math.abs(b.angularVelocity) * 40;
        if (b.damla && hz < 1.5) continue;
        if (hz < 0.25 && p.durum.tamam) continue;
        zilCal(p, b, z); break;
      }
    },
    ciz: function (c, p) {
      var z = simdi(), d = p.durum || {}, dz = z - (d.calZ || -9);
      var sal = dz < 2.5 ? Math.sin(dz * 11) * 0.42 * Math.exp(-dz * 1.6) * (d.yon || 1) : 0;
      // tavandan inen zincir + pirinç askı (asılı olduğu belli olsun)
      var zL = (p.ozellik && p.ozellik.zincir != null) ? p.ozellik.zincir : 110;
      if (zL > 0) {
        var ust = p.y - 62 - zL;
        c.save();
        yuvarlakDik(c, p.x - 22, ust - 10, 44, 12, 5); c.fillStyle = pirincDolgu(c, p.x - 22, ust - 10, p.x + 22, ust + 2); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
        for (var hz = 0; hz < zL; hz += 16) {
          var dik2 = (hz / 16) % 2 === 0;
          c.beginPath();
          if (dik2) c.ellipse(p.x, ust + hz + 8, 5, 9, 0, 0, Math.PI * 2); else c.ellipse(p.x, ust + hz + 8, 2.5, 9, 0, 0, Math.PI * 2);
          c.lineWidth = 5; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#d9a845'; c.stroke();
        }
        c.restore();
      }
      // kol
      c.save(); c.translate(p.x, p.y - 62);
      c.fillStyle = 'rgba(45,22,6,0.2)'; c.fillRect(-26, 6, 56, 14);
      yuvarlakDik(c, -30, 0, 60, 14, 5); c.fillStyle = ahsapDolgu(c, 0, 14, true); c.fill(); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
      vida(c, -20, 7, 3.5); vida(c, 20, 7, 3.5);
      c.rotate(sal);
      // asma halkası
      c.beginPath(); c.arc(0, 18, 8, 0, Math.PI * 2); c.lineWidth = 7; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#c99a3a'; c.stroke();
      // çan
      c.translate(0, 80);
      function yol() { c.beginPath(); c.moveTo(-50, 4); c.quadraticCurveTo(-46, -6, -36, -10); c.bezierCurveTo(-34, -60, -16, -58, -10, -54); c.quadraticCurveTo(0, -60, 10, -54); c.bezierCurveTo(16, -58, 34, -60, 36, -10); c.quadraticCurveTo(46, -6, 50, 4); c.closePath(); }
      c.save(); c.translate(5, 7); yol(); c.fillStyle = 'rgba(45,22,6,0.22)'; c.fill(); c.restore();
      yol(); c.fillStyle = pirincDolgu(c, -50, -50, 40, 10); c.fill();
      var gp = c.createLinearGradient(-40, 0, 40, 0); gp.addColorStop(0, 'rgba(255,255,230,0)'); gp.addColorStop(0.3, 'rgba(255,255,230,0.6)'); gp.addColorStop(0.42, 'rgba(255,255,230,0)'); gp.addColorStop(1, 'rgba(0,0,0,0)');
      yol(); c.fillStyle = gp; c.fill();
      c.lineWidth = 3; c.strokeStyle = 'rgba(120,70,15,0.5)'; c.beginPath(); c.moveTo(-42, -6); c.lineTo(42, -6); c.stroke();
      // tokmak
      c.beginPath(); c.arc(-sal * 30, 10, 10, 0, Math.PI * 2); c.fillStyle = bakirDolgu(c, -10, 0, 10, 20); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      yol(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
      // çalınca ses halkaları
      if (dz < 1.2) {
        c.save(); c.lineCap = 'round';
        for (var k = 0; k < 3; k++) {
          var t = dz * 1.3 - k * 0.18; if (t < 0 || t > 1) continue;
          c.globalAlpha = (1 - t) * 0.9; c.lineWidth = 5; c.strokeStyle = '#ffd34d';
          var rr = 60 + t * 50;
          c.beginPath(); c.arc(p.x, p.y + 10, rr, -0.5, 0.5); c.stroke();
          c.beginPath(); c.arc(p.x, p.y + 10, rr, Math.PI - 0.5, Math.PI + 0.5); c.stroke();
        }
        c.restore();
      }
      if (d.tamam) { // küçük yıldız
        var tt = z - d.tamamZ, ys = Math.min(1, tt * 3);
        c.save(); c.translate(p.x + 46, p.y - 50); c.scale(ys, ys); c.rotate(Math.sin(z * 2) * 0.2); yildiz(c, 0, 0, 14, 6); c.restore();
      }
    }
  };
  function zilCal(p, b, z) {
    p.durum.calZf = z; p.durum.calZ = simdi(); p.durum.yon = (b && b.position && b.position.x > p.x) ? -1 : 1;
    ses('zil', 1); efekt('kivilcim', p.x, p.y + 10);
    if (!p.durum.tamam) { hedef(p); efekt('yildiz', p.x, p.y - 20); }
  }
  function yildiz(c, x, y, r, i) {
    c.beginPath();
    for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = '#ffd34d'; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.lineJoin = 'round'; c.stroke();
  }

  // ======================= ÇİÇEK (HEDEF) =======================
  T.cicek = {
    ad: 'cicek', tepsi: false, donebilir: false, boy: { w: 110, h: 200 }, hedef: true,
    olustur: function (p, dunya) {
      var g = M.Bodies.rectangle(p.x, p.y + 60, 96, 80, { isStatic: true, friction: 0.6, label: 'saksi' });
      p.durum.damla = 0;
      govdeEkle(p, dunya, [g]);
    },
    guncelle: function (p, dt, dunya) {
      var l = dinamikler(dunya), gerek = (p.ozellik && p.ozellik.gerek) || 5;
      for (var i = 0; i < l.length; i++) {
        var b = l[i]; if (!b.damla || b.emildi) continue;
        var dx = b.position.x - p.x, dy = b.position.y - p.y;
        if (Math.abs(dx) < 80 && dy > -110 && dy < 30) {
          b.emildi = true;
          try { M.Composite.remove(dunya, b, true); } catch (e) { hata(e); }
          p.durum.damla = (p.durum.damla || 0) + 1; p.durum.icZ = simdi();
          if (p.durum.damla % 2 === 1) efekt('su', b.position.x, b.position.y);
          if (p.durum.damla >= gerek && !p.durum.tamam) { hedef(p); ses('kazandi', 0.6); efekt('yildiz', p.x, p.y - 80); efekt('konfeti', p.x, p.y - 90); }
        }
      }
    },
    ciz: function (c, p) {
      var z = simdi(), d = p.durum || {}, gerek = (p.ozellik && p.ozellik.gerek) || 5;
      var su = Math.min(1, (d.damla || 0) / gerek);
      var ac = d.tamam ? MF.ease((z - d.tamamZ) / 1.2) : 0;
      var dik = 0.35 * (1 - Math.max(su * 0.6, ac)); // susuzken boynu bükük
      var x = p.x, y = p.y;
      golge(c, x + 4, y + 100, 56, 8, 0.22);
      // sap
      var sx = x, sy = y + 22, L = 95 + ac * 12;
      var tx = sx + Math.sin(dik) * L * 0.9 + Math.sin(z * 1.3) * 2, ty = sy - Math.cos(dik) * L;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx - 6, sy - L * 0.55, tx, ty); c.lineWidth = 11; c.strokeStyle = KONTUR; c.stroke();
      c.lineWidth = 6; c.strokeStyle = '#4caf50'; c.stroke();
      // yapraklar
      function yaprak(bx, by, yon, s) {
        c.save(); c.translate(bx, by); c.rotate(yon * (0.9 - su * 0.3)); c.scale(s, s);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(18, -16, 40, 0); c.quadraticCurveTo(18, 14, 0, 0); c.closePath();
        c.fillStyle = '#5cc463'; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
        c.beginPath(); c.moveTo(4, 0); c.lineTo(32, 0); c.lineWidth = 1.5; c.strokeStyle = 'rgba(30,90,30,0.6)'; c.stroke();
        c.restore();
      }
      yaprak(sx - 2, sy - 30, -0.3 + Math.PI, 0.9); yaprak(sx - 3, sy - 50, -0.35, 0.8);
      // çiçek başı
      c.save(); c.translate(tx, ty); c.rotate(dik * 1.4);
      var yN = 7, yR = 34 * ac;
      // tomurcuk (açmadan önce): yeşil çanak içinde pembe uç; su aldıkça biraz şişer
      if (ac < 0.6) {
        var tb = 1.35 + su * 0.3, ta = 1 - ac / 0.6;
        c.save(); c.globalAlpha = ta; c.scale(tb, tb);
        c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-15, 0, -11, -22, 0, -30); c.bezierCurveTo(11, -22, 15, 0, 0, 6); c.closePath();
        c.fillStyle = '#f08ab0'; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
        c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-16, 4, -14, -10, -8, -14); c.lineTo(0, -4); c.lineTo(8, -14); c.bezierCurveTo(14, -10, 16, 4, 0, 8); c.closePath();
        c.fillStyle = '#5cc463'; c.fill(); c.stroke();
        c.beginPath(); c.ellipse(-4, -16, 2.5, 6, 0.2, 0, Math.PI * 2); c.fillStyle = 'rgba(255,240,245,0.7)'; c.fill();
        c.restore();
      }
      if (ac > 0) {
        for (var k = 0; k < yN; k++) {
          var a = k / yN * Math.PI * 2 + 0.3;
          c.save(); c.rotate(a + (1 - ac) * 0.6);
          var pr = yR;
          c.beginPath(); c.ellipse(0, -pr * 0.95, pr * 0.52, pr * 0.72, 0, 0, Math.PI * 2);
          c.fillStyle = '#ff7aa8'; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
          c.beginPath(); c.ellipse(-pr * 0.12, -pr * 1.15, pr * 0.12, pr * 0.28, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,240,245,0.6)'; c.fill();
          c.restore();
        }
      c.beginPath(); c.arc(0, 0, 15 * ac, 0, Math.PI * 2); c.fillStyle = '#ffc93c'; c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      if (ac > 0.6) { // gülen yüz
        c.fillStyle = KONTUR; c.beginPath(); c.arc(-4.5, -2, 1.8, 0, Math.PI * 2); c.arc(4.5, -2, 1.8, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(0, 2, 5, 0.2, Math.PI - 0.2); c.lineWidth = 2; c.stroke();
      }
      }
      c.restore();
      // saksı (pişmiş toprak)
      c.save(); c.translate(x, y + 60);
      function yol() { c.beginPath(); c.moveTo(-48, -30); c.lineTo(48, -30); c.lineTo(38, 40); c.lineTo(-38, 40); c.closePath(); }
      c.save(); c.translate(4, 6); yol(); c.fillStyle = 'rgba(45,22,6,0.22)'; c.fill(); c.restore();
      var gs = c.createLinearGradient(-48, 0, 48, 0); gs.addColorStop(0, '#f0a070'); gs.addColorStop(0.5, '#d06a3a'); gs.addColorStop(1, '#9c4521');
      yol(); c.fillStyle = gs; c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
      yuvarlakDik(c, -54, -42, 108, 18, 6); c.fillStyle = gs; c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,230,200,0.45)'; c.fillRect(-48, -38, 96, 3);
      // toprak / su seviyesi
      c.beginPath(); c.ellipse(0, -42, 46, 5, 0, Math.PI, 0); c.fillStyle = su > 0 ? '#5a3b22' : '#7a5232'; c.fill();
      // damla göstergesi: 5 küçük damla (rakam/yazı yok)
      for (var j = 0; j < gerek; j++) {
        var dx2 = (j - (gerek - 1) / 2) * 16, dolu = j < (d.damla || 0);
        c.beginPath(); c.moveTo(dx2, 2); c.quadraticCurveTo(dx2 + 6, 12, dx2, 16); c.quadraticCurveTo(dx2 - 6, 12, dx2, 2);
        c.fillStyle = dolu ? '#5bc0ff' : 'rgba(255,240,220,0.35)'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = 'rgba(59,35,18,0.8)'; c.stroke();
      }
      c.restore();
      // açınca parıltı
      if (d.tamam && z - d.tamamZ < 2) {
        var tt = (z - d.tamamZ) / 2;
        c.save(); c.globalAlpha = 1 - tt;
        for (var q = 0; q < 6; q++) { var aa = q / 6 * Math.PI * 2 + tt; c.save(); c.translate(tx + Math.cos(aa) * (40 + tt * 40), ty + Math.sin(aa) * (40 + tt * 40)); c.scale(0.5, 0.5); yildiz(c, 0, 0, 14); c.restore(); }
        c.restore();
      }
    }
  };

  // ======================= PERVANE (2. tur) =======================
  // Sabit masa vantilatörü. Göbek (p.x, p.y-20); ayak tabanı y+75 (yere: y=925). Yön = ayna (1 sağa, -1 sola);
  // aci ile eğilebilir (ör. aci=-0.6 → yukarı doğru). Önündeki ~300×140 alanda dinamik gövdelerin hızını
  // üfleme yönünde ozellik.guc (9) hedef hıza doğru, ozellik.ivme (0.22/adım) kadar artırır: sabit ve öngörülebilir.
  // Ağır kutu daha az etkilenir (×0.35), su damlaları etkilenmez.
  var PV_UZ = 300, PV_EN = 140;
  function pervaneYonV(p) { var a = (p.aci || 0) * ayna(p), s = ayna(p); return { x: Math.cos(a) * s, y: Math.sin(a) * s }; }
  T.pervane = {
    ad: 'pervane', tepsi: true, donebilir: true, boy: { w: 120, h: 150 },
    olustur: function (p, dunya) {
      var s = ayna(p), o = { isStatic: true, friction: 0.4, restitution: 0.1 };
      var kafa = M.Bodies.rectangle(p.x - s * 6, p.y - 20, 54, 96, Object.assign({ chamfer: { radius: 20 }, label: 'pervane' }, o));
      var ayak = M.Bodies.rectangle(p.x, p.y + 64, 100, 22, Object.assign({ chamfer: { radius: 8 }, label: 'pervaneAyak' }, o));
      govdeEkle(p, dunya, [kafa, ayak]);
      p.durum.donus = 0; p.durum.sonC = 0;
    },
    guncelle: function (p, dt, dunya) {
      var d = p.durum, z = simdi(); d.calisZ = z;
      var v = pervaneYonV(p), nx = -v.y, ny = v.x;
      var ox = p.x + v.x * 40, oy = p.y - 20 + v.y * 40; // ağız
      var guc = (p.ozellik && p.ozellik.guc) || 9, iv = (p.ozellik && p.ozellik.ivme) || 0.22;
      var l = dinamikler(dunya);
      for (var i = 0; i < l.length; i++) {
        var b = l[i]; if (b.damla || b.parent !== b) continue;
        var dx = b.position.x - ox, dy = b.position.y - oy, u = dx * v.x + dy * v.y, w = dx * nx + dy * ny;
        if (u < 0 || u > PV_UZ || Math.abs(w) > PV_EN / 2) continue;
        var k = (1 - 0.45 * u / PV_UZ) * (b.parca && b.parca.tip === 'kutu' ? 0.35 : 1);
        var bv = b.velocity, vn = bv.x * v.x + bv.y * v.y;
        if (vn >= guc * k) continue;
        var art = Math.min(iv * k, guc * k - vn);
        M.Body.setVelocity(b, { x: bv.x + v.x * art, y: bv.y + v.y * art });
      }
      // rüzgâr çizgileri (efekt kendi içinde seyreltir) + vızıltı (çağrı kesilince ses kendisi söner)
      if (z - (d.ruzZ || 0) > 1 / 60) { d.ruzZ = z; efekt('ruzgar', ox, oy, { yon: Math.atan2(v.y, v.x), w: PV_UZ, h: PV_EN }); }
      if (z - (d.sesZ || 0) > 0.1) { d.sesZ = z; ses('pervane', 0.6); }
    },
    ciz: function (c, p) {
      var z = simdi(), d = p.durum || {}, s = ayna(p), a = (p.aci || 0) * s;
      var calis = d.calisZ && z - d.calisZ < 0.3;
      var hz = calis ? 22 : 1.2, dt = Math.min(0.1, Math.max(0, z - (d.sonC || z)));
      d.sonC = z; d.donus = ((d.donus || 0) + hz * dt) % (Math.PI * 2);
      var x = p.x, y = p.y;
      golge(c, x + 4, y + 78, 58, 8, 0.22);
      // ayak (ahşap kaide) + pirinç boyun
      c.save(); c.translate(x, y + 64); tahta(c, 100, 22, hashId(p.id) + 21, true); c.restore();
      vida(c, x - 38, y + 64, 3.5); vida(c, x + 38, y + 64, 3.5);
      yuvarlakDik(c, x - 8, y + 4, 16, 52, 6); c.fillStyle = pirincDolgu(c, x - 8, 0, x + 8, 0); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      // kafa: yön/eğim ile dön
      c.save(); c.translate(x, y - 20); c.rotate(a); c.scale(s, 1);
      // motor gövdesi (arkada, bakır)
      c.save(); c.translate(4, 6); yuvarlakDik(c, -46, -24, 44, 48, 18); c.fillStyle = 'rgba(45,22,6,0.2)'; c.fill(); c.restore();
      yuvarlakDik(c, -46, -24, 44, 48, 18); c.fillStyle = bakirDolgu(c, -46, -24, -2, 24); c.fill(); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
      c.fillStyle = 'rgba(255,235,200,0.5)'; yuvarlakDik(c, -40, -18, 30, 6, 3); c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(70,30,10,0.5)'; for (var k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-38 + k * 10, -6); c.lineTo(-38 + k * 10, 12); c.stroke(); }
      // mil
      yuvarlakDik(c, -6, -6, 20, 12, 4); c.fillStyle = pirincDolgu(c, 0, -6, 0, 6); c.fill(); c.lineWidth = 2.5; c.stroke();
      // kafes + kanatlar (3/4 bakış: yatayda basık)
      var cx = 24, RX = 26, RY = 54;
      c.save(); c.translate(cx, 0);
      c.beginPath(); c.ellipse(0, 0, RX, RY, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(70,40,15,0.28)'; c.fill();
      // arka teller (ince)
      c.lineWidth = 1.5; c.strokeStyle = 'rgba(70,40,12,0.45)';
      for (var t2 = 1; t2 <= 2; t2++) { c.beginPath(); c.ellipse(0, 0, RX * (1 - t2 * 0.33), RY, 0, 0, Math.PI * 2); c.stroke(); }
      // kanatlar (bakır, belirgin)
      c.save(); c.scale(RX / RY, 1);
      if (calis) { c.beginPath(); c.arc(0, 0, 47, 0, Math.PI * 2); c.fillStyle = 'rgba(240,150,90,0.35)'; c.fill(); }
      for (var b2 = 0; b2 < 3; b2++) {
        var ka = d.donus + b2 * Math.PI * 2 / 3;
        c.save(); c.rotate(ka);
        c.beginPath(); c.moveTo(0, -7); c.bezierCurveTo(16, -18, 44, -20, 47, -2); c.bezierCurveTo(45, 12, 20, 12, 0, 7); c.closePath();
        c.fillStyle = bakirDolgu(c, 0, -18, 30, 14); c.fill(); c.lineWidth = 5; c.strokeStyle = KONTUR; c.stroke();
        c.beginPath(); c.moveTo(10, -8); c.quadraticCurveTo(26, -14, 38, -10); c.lineWidth = 3; c.strokeStyle = 'rgba(255,230,200,0.7)'; c.stroke();
        c.restore();
      }
      c.restore();
      // ön teller + çember
      c.lineWidth = 1.6; c.strokeStyle = 'rgba(60,35,10,0.5)';
      c.beginPath(); c.moveTo(-RX, 0); c.lineTo(RX, 0); c.moveTo(0, -RY); c.lineTo(0, RY); c.stroke();
      c.beginPath(); c.ellipse(0, 0, RX, RY, 0, 0, Math.PI * 2); c.lineWidth = 8; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#e8b54e'; c.stroke();
      c.beginPath(); c.ellipse(0, 0, RX - 1, RY - 1, 0, 3.6, 4.4); c.lineWidth = 2; c.strokeStyle = 'rgba(255,250,220,0.9)'; c.stroke();
      // göbek
      c.beginPath(); c.ellipse(0, 0, 7, 11, 0, 0, Math.PI * 2); c.fillStyle = '#e8452c'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
      // rüzgâr çizgileri (titremesiz, zamanla akan)
      var al = calis ? 1 : 0;
      if (al) {
        c.lineCap = 'round';
        for (var r = 0; r < 4; r++) {
          var faz = (z * 1.4 + r * 0.27) % 1, yy = (r - 1.5) * 30 + Math.sin(r * 2.1) * 6;
          var x0 = 60 + faz * (PV_UZ - 70), L = 50;
          c.globalAlpha = Math.sin(faz * Math.PI) * 0.8;
          c.beginPath(); c.moveTo(x0, yy); c.bezierCurveTo(x0 + L * 0.33, yy - 6, x0 + L * 0.66, yy + 6, x0 + L, yy);
          c.lineWidth = 7; c.strokeStyle = 'rgba(120,80,40,0.35)'; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#fffaf0'; c.stroke();
        }
        c.globalAlpha = 1;
      }
      c.restore();
    }
  };

  // ======================= HUNİ (2. tur) =======================
  // Sabit V huni: iki tahta. Üst ağız ozellik.ust (220), dar ağız ozellik.agiz (96; top r=32 geçer), yükseklik 140.
  // p.x,p.y ortası; dar ağız y+70 hizasında, topu tam x'ten aşağı bırakır.
  function huniOlc(p) { var o = p.ozellik || {}; return { ust: o.ust || 220, agiz: o.agiz || 96, h: 140, k: 18 }; }
  T.huni = {
    ad: 'huni', tepsi: true, donebilir: false, boy: { w: 240, h: 150 },
    olustur: function (p, dunya) {
      var m = huniOlc(p), gl = [];
      [-1, 1].forEach(function (sg) {
        // iç kenar çizgisi: üst (sg*ust/2, -h/2) → alt (sg*agiz/2, h/2); tahta merkezini dışa k/2 kaydır
        var x1 = sg * m.ust / 2, y1 = -m.h / 2, x2 = sg * m.agiz / 2, y2 = m.h / 2;
        var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L;
        if (nx * sg < 0) { nx = -nx; ny = -ny; }
        var mx = (x1 + x2) / 2 + nx * m.k / 2, my = (y1 + y2) / 2 + ny * m.k / 2;
        gl.push(M.Bodies.rectangle(p.x + mx, p.y + my, m.k, L + 8, { isStatic: true, angle: Math.atan2(dy, dx) - Math.PI / 2, friction: 0.02, frictionStatic: 0.05, restitution: 0.05, chamfer: { radius: 6 }, label: 'huni' }));
      });
      govdeEkle(p, dunya, gl);
    },
    // dar ağızdaki cismi ortaya çek, yan hızını sönümle: hep x'ten dik düşsün (öngörülebilir)
    guncelle: function (p, dt, dunya) {
      var m = huniOlc(p), l = dinamikler(dunya);
      for (var i = 0; i < l.length; i++) {
        var b = l[i]; if (b.damla || b.parent !== b) continue;
        var dx = b.position.x - p.x, dy = b.position.y - p.y, v = b.velocity;
        // üst kenarın ucunda dengede kalırsa içeri doğru kaydır (huni topu hep yutsun)
        if (dy > -m.h / 2 - 75 && dy < -m.h / 2 + 15 && Math.abs(dx) > m.ust / 2 - 30 && Math.abs(dx) < m.ust / 2 + 40 && (dx > 0 ? v.x > -2 : v.x < 2)) {
          M.Body.setVelocity(b, { x: v.x - (dx > 0 ? 1 : -1) * 0.3, y: v.y }); continue;
        }
        if (dy < m.h / 2 - 60 || dy > m.h / 2 + 30 || Math.abs(dx) > m.agiz / 2 + 10) continue;
        M.Body.setVelocity(b, { x: v.x * 0.5 - dx * 0.08, y: Math.max(v.y, 1.5) });
      }
    },
    ciz: function (c, p) {
      var m = huniOlc(p), x = p.x, y = p.y;
      golge(c, x + 4, y + m.h / 2 + 10, m.agiz * 0.6, 6, 0.16);
      // arka iç yüz (koyu)
      c.beginPath(); c.moveTo(x - m.ust / 2, y - m.h / 2); c.lineTo(x + m.ust / 2, y - m.h / 2); c.lineTo(x + m.agiz / 2, y + m.h / 2); c.lineTo(x - m.agiz / 2, y + m.h / 2); c.closePath();
      var gi = c.createLinearGradient(0, y - m.h / 2, 0, y + m.h / 2); gi.addColorStop(0, 'rgba(110,60,20,0.35)'); gi.addColorStop(1, 'rgba(60,30,10,0.5)'); c.fillStyle = gi; c.fill();
      [-1, 1].forEach(function (sg, i) {
        var x1 = sg * m.ust / 2, y1 = -m.h / 2, x2 = sg * m.agiz / 2, y2 = m.h / 2;
        var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L;
        if (nx * sg < 0) { nx = -nx; ny = -ny; }
        c.save(); c.translate(x + (x1 + x2) / 2 + nx * m.k / 2, y + (y1 + y2) / 2 + ny * m.k / 2); c.rotate(Math.atan2(dy, dx));
        tahta(c, L + 8, m.k, hashId(p.id) + 31 + i); vida(c, -L / 2 + 12, 0, 3.5); vida(c, L / 2 - 12, 0, 3.5);
        c.restore();
      });
      // pirinç ağız bilezikleri
      [[m.ust / 2 + 14, y - m.h / 2 - 2], [m.agiz / 2 + 14, y + m.h / 2]].forEach(function (q, i) {
        [-1, 1].forEach(function (sg) {
          c.beginPath(); c.arc(x + sg * q[0], q[1], i ? 8 : 9, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, x + sg * q[0] - 9, q[1] - 9, x + sg * q[0] + 9, q[1] + 9); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
        });
      });
      // aşağı ok gibi küçük işaret: dar ağzın altında iki nokta (yön hissi)
      c.fillStyle = 'rgba(255,235,190,0.8)';
      for (var j = 0; j < 3; j++) { c.beginPath(); c.arc(x, y + m.h / 2 + 14 + j * 12, 3.5 - j * 0.8, 0, Math.PI * 2); c.fill(); }
    }
  };

  // ======================= KUTU (2. tur) =======================
  // Dinamik ahşap sandık 90×90, ağır (yoğunluk 0.006), sürtünmeli; itilince kayar/devrilir, dominoları devirir.
  // Yere: y = 955. ozellik.w ile boyu değişir (kare).
  T.kutu = {
    ad: 'kutu', tepsi: true, donebilir: false, boy: { w: 90, h: 90 },
    olustur: function (p, dunya) {
      var w = (p.ozellik && p.ozellik.w) || 90;
      var g = M.Bodies.rectangle(p.x, p.y, w, w, { angle: p.aci || 0, density: 0.006 * ((p.ozellik && p.ozellik.yogunluk) || 1), friction: 0.45, frictionStatic: 0.7, restitution: 0.03, frictionAir: 0.002, chamfer: { radius: 6 }, slop: 0.02, label: 'kutu' });
      govdeEkle(p, dunya, [g]);
    },
    guncelle: function (p, dt, dunya) {
      var g = p.govdeler && p.govdeler[0]; if (!g) return;
      var d = p.durum, v = g.velocity, vv = v.x * v.x + v.y * v.y, z = simdi();
      // yere sert inince talaş tozu + tok ses
      if (d.vy0 > 6 && v.y < d.vy0 * 0.4 && z - (d.tozZ || 0) > 0.3) { d.tozZ = z; efekt('talas', g.position.x, g.position.y + 40, { guc: Math.min(1.5, d.vy0 / 10) }); ses('kutu', Math.min(1, d.vy0 / 14)); }
      d.vy0 = v.y;
      // kayarken ara sıra sürtünme sesi
      if (Math.abs(v.x) > 1.5 && Math.abs(v.y) < 0.5 && z - (d.surZ || 0) > 0.5) { d.surZ = z; ses('kutu', Math.min(0.5, Math.abs(v.x) / 14)); }
    },
    ciz: function (c, p) {
      var k = konum(p), w = (p.ozellik && p.ozellik.w) || 90, h2 = w / 2;
      c.save(); c.translate(k.x, k.y); c.rotate(k.a);
      c.fillStyle = 'rgba(45,22,6,0.22)'; yuvarlakDik(c, -h2 + 5, -h2 + 7, w, w, 7); c.fill();
      // gövde
      yuvarlakDik(c, -h2, -h2, w, w, 7); c.fillStyle = ahsapDolgu(c, -h2, w, false); c.fill();
      // yatay tahtalar
      c.save(); yuvarlakDik(c, -h2, -h2, w, w, 7); c.clip();
      var n = 3, R = MF.rnd(hashId(p.id) + 41);
      for (var i = 0; i < n; i++) {
        var yy = -h2 + w * i / n;
        c.fillStyle = i % 2 ? 'rgba(150,80,25,0.12)' : 'rgba(255,240,200,0.12)'; c.fillRect(-h2, yy, w, w / n);
        c.strokeStyle = 'rgba(110,55,15,0.3)'; c.lineWidth = 1.4;
        for (var j = 0; j < 2; j++) { var gy = yy + w / n * (0.3 + j * 0.4) + (R() - 0.5) * 3, ph = R() * 6; c.beginPath(); for (var xx = -h2; xx <= h2; xx += 10) { var vy = gy + Math.sin(xx * 0.05 + ph) * 1.5; if (xx === -h2) c.moveTo(xx, vy); else c.lineTo(xx, vy); } c.stroke(); }
        if (i) { c.beginPath(); c.moveTo(-h2, yy); c.lineTo(h2, yy); c.lineWidth = 2.5; c.strokeStyle = 'rgba(70,35,10,0.55)'; c.stroke(); }
      }
      c.restore();
      // çapraz destek + çerçeve
      var e = w * 0.14;
      c.save(); c.beginPath(); c.rect(-h2 + e, -h2 + e, w - 2 * e, w - 2 * e); c.clip();
      c.save(); c.rotate(Math.PI / 4); var dl = w * 1.5; c.fillStyle = ahsapDolgu(c, -e / 2, e, true); c.fillRect(-dl / 2, -e / 2, dl, e); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.strokeRect(-dl / 2, -e / 2, dl, e); c.restore();
      c.restore();
      c.lineWidth = 2.5; c.strokeStyle = KONTUR;
      [[-h2, -h2, w, e], [-h2, h2 - e, w, e], [-h2, -h2, e, w], [h2 - e, -h2, e, w]].forEach(function (r) { c.fillStyle = ahsapDolgu(c, r[1], r[3], true); c.fillRect(r[0], r[1], r[2], r[3]); });
      c.beginPath(); c.rect(-h2 + e, -h2 + e, w - 2 * e, w - 2 * e); c.stroke();
      c.fillStyle = 'rgba(255,240,210,0.35)'; c.fillRect(-h2 + 3, -h2 + 3, w - 6, 3);
      // köşe pirinç saç + çivi
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { var cx = q[0] * (h2 - e / 2), cy = q[1] * (h2 - e / 2); vida(c, cx, cy, 3.6); });
      yuvarlakDik(c, -h2, -h2, w, w, 7); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
    }
  };

  // ======================= ARABA (4. tur) =======================
  // Dinamik tahta araba: gövde 130×28 + iki tekerlek r=20 (pim kısıtıyla bağlı, gerçekten döner).
  // p.x,p.y = gövde ortası; tekerlek merkezleri (±44, +22); tekerlek altı y+42 → yere: y = 958.
  var AR_W = 130, AR_H = 28, AR_R = 20, AR_DX = 44, AR_DY = 22;
  T.araba = {
    ad: 'araba', tepsi: true, donebilir: false, boy: { w: 140, h: 80 },
    olustur: function (p, dunya) {
      var grp = M.Body.nextGroup(true), a = p.aci || 0, ca = Math.cos(a), sa = Math.sin(a);
      function yer(dx, dy) { return { x: p.x + dx * ca - dy * sa, y: p.y + dx * sa + dy * ca }; }
      var yog = (p.ozellik && p.ozellik.yogunluk) || 1;
      var g = M.Bodies.rectangle(p.x, p.y, AR_W, AR_H, { angle: a, density: 0.0026 * yog, friction: 0.3, frictionAir: 0.0008, restitution: 0.02, chamfer: { radius: 8 }, collisionFilter: { group: grp }, label: 'araba' });
      var tl = [], kl = [];
      [-1, 1].forEach(function (sg) {
        var q = yer(sg * AR_DX, AR_DY);
        var t = M.Bodies.circle(q.x, q.y, AR_R, { density: 0.003 * yog, friction: 0.95, frictionStatic: 1, frictionAir: 0.0002, restitution: 0.05, slop: 0.02, collisionFilter: { group: grp }, label: 'arabaTeker' });
        t.arabaTeker = true; tl.push(t);
        kl.push(M.Constraint.create({ bodyA: g, pointA: { x: sg * AR_DX * ca - AR_DY * sa, y: sg * AR_DX * sa + AR_DY * ca }, bodyB: t, pointB: { x: 0, y: 0 }, stiffness: 1, damping: 0.1, length: 0, render: { visible: false } }));
      });
      govdeEkle(p, dunya, [g].concat(tl), kl);
    },
    guncelle: function (p, dt, dunya) {
      var g = p.govdeler && p.govdeler[0]; if (!g) return;
      // devrilmesin: gövde çok eğilirse yumuşakça düzelt
      var a = g.angle, w = g.angularVelocity;
      if (Math.abs(a) > 0.55) {
        var hedefW = -a * 0.04;
        M.Body.setAngularVelocity(g, w + (hedefW - w) * 0.25);
        if (Math.abs(a) > 1.1) M.Body.setAngle(g, a > 0 ? 1.1 : -1.1);
      }
      var v = g.velocity, sp = Math.sqrt(v.x * v.x + v.y * v.y), z = fz(), d = p.durum;
      if (sp > 0.4) { if (z - (d.sesZf || -9) > 1 / 60) { d.sesZf = z; ses('araba', Math.min(1, sp / 10)); d.sesAcik = true; } }
      else if (d.sesAcik) { d.sesAcik = false; ses('araba', 0); }
    },
    ciz: function (c, p) {
      var g = p.govdeler && p.govdeler[0], dyn = g && !g.isStatic;
      var gx = dyn ? g.position.x : p.x, gy = dyn ? g.position.y : p.y, ga = dyn ? g.angle : (p.aci || 0);
      var ca = Math.cos(ga), sa = Math.sin(ga);
      golge(c, gx + 4, gy + AR_DY + AR_R + 2, 72, 8, 0.2);
      // gövde
      c.save(); c.translate(gx, gy); c.rotate(ga);
      // yan tahtalar (arka kenar) + kasa
      c.save(); c.translate(5, 7); yuvarlakDik(c, -AR_W / 2, -AR_H / 2 - 22, AR_W, AR_H + 22, 9); c.fillStyle = 'rgba(45,22,6,0.2)'; c.fill(); c.restore();
      yuvarlakDik(c, -AR_W / 2 + 6, -AR_H / 2 - 24, AR_W - 12, 30, 7);
      var gk = c.createLinearGradient(0, -AR_H / 2 - 24, 0, -AR_H / 2 + 6); gk.addColorStop(0, '#ff7a5c'); gk.addColorStop(1, '#c8361f');
      c.fillStyle = gk; c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
      c.fillStyle = 'rgba(255,240,220,0.5)'; yuvarlakDik(c, -AR_W / 2 + 14, -AR_H / 2 - 20, AR_W - 28, 4, 2); c.fill();
      // kasa çıtaları
      c.lineWidth = 2.5; c.strokeStyle = 'rgba(90,25,10,0.55)';
      for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 30, -AR_H / 2 - 20); c.lineTo(i * 30, -AR_H / 2 + 2); c.stroke(); }
      tahta(c, AR_W, AR_H, hashId(p.id) + 51);
      // tamponlar (pirinç)
      [-1, 1].forEach(function (sg) {
        yuvarlakDik(c, sg * AR_W / 2 - 7, -8, 14, 16, 6); c.fillStyle = pirincDolgu(c, sg * AR_W / 2 - 7, -8, sg * AR_W / 2 + 7, 8); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      });
      vida(c, -AR_DX, 0, 4); vida(c, AR_DX, 0, 4);
      c.restore();
      // tekerlekler
      for (var k = 0; k < 2; k++) {
        var sg = k ? 1 : -1, t = p.govdeler && p.govdeler[1 + k];
        var tx, ty, ta;
        if (t && dyn) { tx = t.position.x; ty = t.position.y; ta = t.angle; }
        else { tx = gx + sg * AR_DX * ca - AR_DY * sa; ty = gy + sg * AR_DX * sa + AR_DY * ca; ta = 0; }
        c.save(); c.translate(tx, ty);
        c.beginPath(); c.arc(0, 0, AR_R, 0, Math.PI * 2); c.fillStyle = '#4a2c16'; c.fill(); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
        c.beginPath(); c.arc(0, 0, AR_R - 5, 0, Math.PI * 2); c.fillStyle = ahsapDolgu(c, -AR_R, AR_R * 2, false); c.fill(); c.lineWidth = 2.5; c.stroke();
        c.rotate(ta);
        c.lineCap = 'round';
        for (var s2 = 0; s2 < 3; s2++) { c.save(); c.rotate(s2 * Math.PI / 3); c.beginPath(); c.moveTo(-AR_R + 6, 0); c.lineTo(AR_R - 6, 0); c.lineWidth = 4; c.strokeStyle = '#8a4f22'; c.stroke(); c.restore(); }
        c.beginPath(); c.arc(AR_R - 9, 0, 2.6, 0, Math.PI * 2); c.fillStyle = '#e8452c'; c.fill();
        c.rotate(-ta);
        c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, -6, -6, 6, 6); c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke();
        c.beginPath(); c.arc(-AR_R * 0.35, -AR_R * 0.45, AR_R * 0.3, 3.4, 4.6); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,240,210,0.55)'; c.stroke();
        c.restore();
      }
    }
  };

  // ======================= BALON (4. tur) =======================
  // Dinamik hafif balon r=40 (ozellik.r), ipli. Her fizik adımında yukarı doğru sınırlı ivme (sabit, ?hiz ile de aynı):
  // yükselme hızı hedefi ozellik.guc (3.2). Üstünde ağır şey varsa kaldıramaz. Pano üst kenarına (y = r+8) ya da
  // ozellik.tavan'a varınca durur. p.x,p.y = balon ortası; ip ~90 birim aşağı sarkar. Zile değince çalar.
  var BL_R = 40;
  // balon ipi için: ipin altındaki ilk sabit gövdenin üst yüzeyine kadar olan boy (önbellekli; yalnız çizim)
  var sonDunya = null;
  function ipSiniri(p, x, y0, L) {
    try {
      if (!sonDunya || L <= 0 || !p.govdeler || !p.govdeler.length) return L;
      var d = p.durum || (p.durum = {}), key = Math.round(x / 2) + ',' + Math.round(y0 / 2) + ',' + Math.round(L);
      if (d.ipKey === key && d.ipDunya === sonDunya) return d.ipVal;
      var tum = M.Composite.allBodies(sonDunya), sb = [];
      for (var i = 0; i < tum.length; i++) {
        var b = tum[i]; if (!b.isStatic || b.isSensor || b.parca === p) continue;
        var bb = b.bounds; if (bb.max.x < x - 2 || bb.min.x > x + 2 || bb.max.y < y0 || bb.min.y > y0 + L) continue;
        sb.push(b);
      }
      var s = L;
      if (sb.length) for (var t = 2; t <= L; t += 3) { if (M.Query.point(sb, { x: x, y: y0 + t }).length) { s = Math.max(0, t - 3); break; } }
      d.ipKey = key; d.ipDunya = sonDunya; d.ipVal = s;
      return s;
    } catch (e) { hata(e); return L; }
  }
  var BL_RENK = ['#e8452c', '#2f86d6', '#f2b51f', '#3fae5a', '#9b59d0'];
  T.balon = {
    ad: 'balon', tepsi: true, donebilir: false, boy: { w: 90, h: 150 },
    olustur: function (p, dunya) {
      var r = (p.ozellik && p.ozellik.r) || BL_R;
      var g = M.Bodies.circle(p.x, p.y, r, { density: 0.00035, friction: 0.02, frictionStatic: 0.05, frictionAir: 0.012, restitution: 0.35, slop: 0.02, label: 'balon' });
      g.balon = true;
      govdeEkle(p, dunya, [g]);
      if (dunya) sonDunya = dunya;
      p.durum.ip = 0;
    },
    guncelle: function (p, dt, dunya) {
      var g = p.govdeler && p.govdeler[0]; if (!g || g.isStatic) return;
      var o = p.ozellik || {}, r = o.r || BL_R, hiz = o.guc || 3.2, tavan = (o.tavan != null ? o.tavan : 0) + r + 8;
      var v = g.velocity, z = fz(), d = p.durum;
      // kaldırma KUVVETİ (hız ezilmez → eğik tahtanın altından kayarak yana gider): hedef hıza kadar 1.2g net yukarı, sonra nötr
      var tavanda = g.position.y <= tavan;
      if (!tavanda) M.Body.applyForce(g, g.position, { x: 0, y: -g.mass * 0.001 * (v.y > -hiz ? 2.2 : 1.0) });
      else {
        M.Body.applyForce(g, g.position, { x: 0, y: -g.mass * 0.001 });
        M.Body.setVelocity(g, { x: v.x * 0.97, y: Math.max(0, v.y) });
        if (g.position.y < tavan - 1) M.Body.setPosition(g, { x: g.position.x, y: tavan });
        if (!d.tavanda) { d.tavanda = simdi(); ses('balon_cin', 0.8); }
      }
      if (!tavanda && z - (d.sesZf || -9) > 0.6) { d.sesZf = z; ses('balon', 0.5); }
      // not: dönmesine izin ver (tahta altından yuvarlanarak kayar); çizim hep dik
    },
    ciz: function (c, p) {
      var k = konum(p), r = (p.ozellik && p.ozellik.r) || BL_R, z = simdi(), d = p.durum || {};
      var renk = (p.ozellik && p.ozellik.renk) || BL_RENK[hashId(p.id) % BL_RENK.length];
      var g = govdeGoster(p), vx = (g && !g.isStatic) ? g.velocity.x : 0, vy = (g && !g.isStatic) ? g.velocity.y : 0;
      var sal = Math.sin(z * 1.7 + hashId(p.id)) * 4 - vx * 5, ipL = r * 2.2;
      // ip (sallanan kıvrım)
      var x0 = k.x, y0 = k.y + r + 8;
      ipL = Math.min(ipL, Math.max(0, 998 - y0 - Math.min(0, vy) * 2)); // ip zeminin içine sarkmasın (zemin y=1000)
      var ipO = p.ozellik && p.ozellik.ip, bagli = false;
      if (ipO > 0) ipL = Math.min(ipL, ipO); // kısa ip (ör. rafa bağlı balon)
      var ipS = ipSiniri(p, x0, y0, ipO > 0 ? ipL + 8 : ipL), ipYat = 0; // ip, altındaki sabit tahtanın içinden geçmesin (yalnız çizim)
      if (ipO > 0) { if (ipS <= ipL + 8) { bagli = true; ipL = ipS; } sal *= Math.min(1, ipL / 60) * 0.5; }
      else if (ipS < ipL) { ipYat = Math.min(26, (ipL - ipS) * 0.6); ipL = ipS; sal *= Math.min(1, ipL / 60); }
      c.save(); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y0);
      if (ipYat > 0) { // kısa ip: tahtanın üstüne değip yana yatar
        var ys = y0 + ipL, yon = (hashId(p.id) % 2) ? 1 : -1;
        c.bezierCurveTo(x0 + sal, y0 + ipL * 0.4, x0 - sal * 0.5, ys - 4, x0 + yon * 6, ys);
        c.quadraticCurveTo(x0 + yon * (6 + ipYat * 0.5), ys + 1, x0 + yon * (6 + ipYat), ys - 3);
      } else c.bezierCurveTo(x0 + sal, y0 + ipL * 0.35, x0 - sal, y0 + ipL * 0.65, x0 + sal * 0.6 - vx * 3, y0 + ipL + Math.min(0, vy) * 2);
      c.lineWidth = 4.5; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#f6e7c8'; c.stroke();
      if (bagli) { // rafa bağlı: küçük pirinç halka + düğüm
        var yb = y0 + ipL;
        c.beginPath(); c.ellipse(x0, yb - 1, 7, 4, 0, 0, Math.PI * 2); c.lineWidth = 4.5; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = '#e2b04a'; c.stroke();
        c.beginPath(); c.arc(x0, yb - 5, 3.2, 0, Math.PI * 2); c.fillStyle = '#f6e7c8'; c.fill(); c.lineWidth = 2; c.strokeStyle = KONTUR; c.stroke();
      }
      c.restore();
      // parlama halesi (tavana ulaşınca)
      if (d.tavanda) { var tt = Math.min(1, (z - d.tavanda) * 2); var gh = c.createRadialGradient(k.x, k.y, r * 0.6, k.x, k.y, r * 2); gh.addColorStop(0, 'rgba(255,235,150,' + 0.45 * tt + ')'); gh.addColorStop(1, 'rgba(255,235,150,0)'); c.fillStyle = gh; c.beginPath(); c.arc(k.x, k.y, r * 2, 0, Math.PI * 2); c.fill(); }
      c.save(); c.translate(k.x, k.y); c.rotate(sal * 0.006);
      c.save(); c.translate(5, 7); c.beginPath(); c.ellipse(0, 0, r * 0.92, r * 1.08, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(45,22,6,0.18)'; c.fill(); c.restore();
      // düğüm
      c.beginPath(); c.moveTo(-7, r * 1.02 + 9); c.lineTo(7, r * 1.02 + 9); c.lineTo(0, r * 1.02 - 2); c.closePath(); c.fillStyle = renk; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
      // balon gövdesi (hafif armut)
      function yol() { c.beginPath(); c.moveTo(0, r * 1.05); c.bezierCurveTo(r * 0.75, r * 0.85, r * 1.0, r * 0.15, r * 0.95, -r * 0.35); c.bezierCurveTo(r * 0.9, -r * 0.95, r * 0.45, -r * 1.1, 0, -r * 1.1); c.bezierCurveTo(-r * 0.45, -r * 1.1, -r * 0.9, -r * 0.95, -r * 0.95, -r * 0.35); c.bezierCurveTo(-r * 1.0, r * 0.15, -r * 0.75, r * 0.85, 0, r * 1.05); c.closePath(); }
      yol(); c.fillStyle = renk; c.fill();
      var gr = c.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.15);
      gr.addColorStop(0, 'rgba(255,250,235,0.85)'); gr.addColorStop(0.25, 'rgba(255,250,235,0.1)'); gr.addColorStop(1, 'rgba(50,15,5,0.45)');
      yol(); c.fillStyle = gr; c.fill();
      c.beginPath(); c.ellipse(-r * 0.4, -r * 0.5, r * 0.16, r * 0.3, 0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
      c.beginPath(); c.arc(-r * 0.62, -r * 0.05, r * 0.06, 0, Math.PI * 2); c.fill();
      yol(); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
    }
  };

  // ======================= BANT (4. tur) =======================
  // Sabit yürüyen bant: gövde ozellik.w (320) × 30, p.x,p.y ortası; üst yüzey y-15. Yön = ayna (1 sağa).
  // Üstündeki dinamik gövdeleri bant yönünde ozellik.hiz (4.5) hedef hıza doğru taşır (adım başına 0.25).
  // Silindirler uçlarda (r 17). Ayaklar: kenarlarda pirinç dirsek. Yere oturtmak için y = 985.
  var BT_H = 30;
  T.bant = {
    ad: 'bant', tepsi: true, donebilir: true, boy: { w: 320, h: 40 },
    olustur: function (p, dunya) {
      var w = (p.ozellik && p.ozellik.w) || 320;
      var g = M.Bodies.rectangle(p.x, p.y, w, BT_H, { isStatic: true, angle: (p.aci || 0) * ayna(p), friction: 0.9, frictionStatic: 1, restitution: 0.02, chamfer: { radius: 14 }, label: 'bant' });
      govdeEkle(p, dunya, [g]);
      p.durum.faz = 0;
    },
    guncelle: function (p, dt, dunya) {
      var d = p.durum, s = ayna(p), w = (p.ozellik && p.ozellik.w) || 320, hiz = (p.ozellik && p.ozellik.hiz) || 4.5;
      d.calisZ = simdi(); d.faz = (d.faz || 0) + hiz * dt * 60;
      var a = (p.aci || 0) * s, ca = Math.cos(a), sa = Math.sin(a), l = dinamikler(dunya);
      for (var i = 0; i < l.length; i++) {
        var b = l[i]; if (b.damla || b.parent !== b) continue;
        var dx = b.position.x - p.x, dy = b.position.y - p.y, lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        var e = b.circleRadius || (b.bounds.max.y - b.bounds.min.y) / 2;
        if (Math.abs(lx) > w / 2 + 4 || ly > -BT_H / 2 || ly < -BT_H / 2 - e - (b.balon ? 16 : 8)) continue;
        var v = b.velocity, vt = v.x * ca + v.y * sa, hedefV = s * hiz;
        if (b.arabaTeker || b.parca && b.parca.tip === 'top') {
          // tekerlekli/yuvarlanan: yüzey teğet hızına çek (yuvarlanmayı da eşle)
          var r = b.circleRadius || 20;
          M.Body.setAngularVelocity(b, b.angularVelocity + (hedefV / r - b.angularVelocity) * 0.25);
        }
        var art = Math.max(-0.25, Math.min(0.25, hedefV - vt));
        M.Body.setVelocity(b, { x: v.x + ca * art, y: v.y + sa * art });
      }
      var zf = fz(); if (zf - (d.sesZf || -9) > 0.1) { d.sesZf = zf; ses('bant', 0.6); }
    },
    ciz: function (c, p) {
      var z = simdi(), d = p.durum || {}, s = ayna(p), w = (p.ozellik && p.ozellik.w) || 320;
      var calis = d.calisZ && z - d.calisZ < 0.3, hiz = (p.ozellik && p.ozellik.hiz) || 4.5;
      if (calis) { var dt = Math.min(0.1, Math.max(0, z - (d.sonC || z))); d.kay = ((d.kay || 0) + s * hiz * 60 * dt); }
      d.sonC = z;
      var kay = d.kay || 0, R = BT_H / 2 + 2, h = BT_H;
      c.save(); c.translate(p.x, p.y); c.rotate((p.aci || 0) * s);
      golge(c, 6, h / 2 + 12, w / 2, 9, 0.2);
      // dirsekler/ayaklar
      [-w * 0.32, w * 0.32].forEach(function (dx) {
        c.beginPath(); c.moveTo(dx - 7, 0); c.lineTo(dx + 7, 0); c.lineTo(dx + 12, h / 2 + 22); c.lineTo(dx - 12, h / 2 + 22); c.closePath();
        c.fillStyle = pirincDolgu(c, dx - 10, 0, dx + 10, 0); c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
        vida(c, dx, h / 2 + 12, 3.5);
      });
      // yan çerçeve (ahşap) arkada
      c.save(); c.translate(0, 3); tahta(c, w - 8, h - 4, hashId(p.id) + 61, true); c.restore();
      // bant kayışı
      function kayis() { yuvarlakDik(c, -w / 2, -h / 2, w, h, h / 2); }
      kayis(); var gb = c.createLinearGradient(0, -h / 2, 0, h / 2); gb.addColorStop(0, '#5a4636'); gb.addColorStop(0.3, '#3d2e24'); gb.addColorStop(1, '#2a1e16'); c.fillStyle = gb; c.fill();
      // kayan çizgiler (üstte yön boyunca, altta ters)
      c.save(); kayis(); c.clip();
      var ad = 26, of = ((kay % ad) + ad) % ad;
      c.lineWidth = 4; c.strokeStyle = 'rgba(240,200,120,0.75)'; c.lineCap = 'round';
      for (var x = -w / 2 - ad + of; x < w / 2 + ad; x += ad) {
        c.beginPath(); c.moveTo(x - 5 * s, -h / 2 + 3); c.lineTo(x + 5 * s, -h / 2 + 8); c.lineTo(x - 5 * s, -h / 2 + 13); c.stroke(); // ok başı biçimli çizgi
      }
      c.fillStyle = 'rgba(255,240,210,0.25)'; c.fillRect(-w / 2, -h / 2 + 1, w, 3);
      c.restore();
      // silindirler (uçlarda + ortada küçükler, dönen)
      var don = kay / R;
      var silX = [-w / 2 + R, w / 2 - R];
      for (var q = 1; q < Math.max(2, Math.round(w / 110)); q++) silX.push(-w / 2 + R + (w - 2 * R) * q / Math.max(2, Math.round(w / 110)));
      silX.forEach(function (sx, i) {
        var rr = i < 2 ? R - 3 : R - 7;
        c.save(); c.translate(sx, 0);
        c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, -rr, -rr, rr, rr); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
        c.rotate(don);
        c.lineWidth = 2.5; c.strokeStyle = 'rgba(90,55,12,0.8)';
        for (var j = 0; j < 3; j++) { c.save(); c.rotate(j * Math.PI * 2 / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(rr - 3, 0); c.stroke(); c.restore(); }
        c.beginPath(); c.arc(0, 0, 3.5, 0, Math.PI * 2); c.fillStyle = KONTUR; c.fill();
        c.restore();
      });
      kayis(); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
      // yön oku (pirinç levha üzerinde)
      c.save(); c.translate(0, 0); c.scale(s, 1);
      c.beginPath(); c.moveTo(-12, -6); c.lineTo(4, -6); c.lineTo(4, -11); c.lineTo(16, 0); c.lineTo(4, 11); c.lineTo(4, 6); c.lineTo(-12, 6); c.closePath();
      c.fillStyle = '#ffd34d'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
      c.restore();
    }
  };

  // ======================= YILDIZ KAVANOZ (HEDEF, 4. tur) =======================
  // Sabit cam kavanoz 140×160, ağzı yukarıda (iç 112 genişlik). İçine top/balon/araba (herhangi dinamik gövde, damla hariç)
  // girince ışıl ışıl yanar, OLAY 'hedef' bir kez. ozellik.ters = true → ağzı AŞAĞIDA (tavana asılı; yükselen balon için).
  // Yere: y = 920 (ters değilken). p.x,p.y ortası.
  var KV_W = 140, KV_H = 160, KV_K = 12;
  T.yildiz_kavanoz = {
    ad: 'yildiz_kavanoz', tepsi: false, donebilir: false, boy: { w: 140, h: 160 }, hedef: true,
    olustur: function (p, dunya) {
      var ters = !!(p.ozellik && p.ozellik.ters), sg = ters ? -1 : 1, o = { isStatic: true, friction: 0.6, restitution: 0.1 };
      var alt = M.Bodies.rectangle(p.x, p.y + sg * (KV_H / 2 - KV_K / 2), KV_W - 8, KV_K, o);
      var sol = M.Bodies.rectangle(p.x - KV_W / 2 + KV_K / 2, p.y + sg * 4, KV_K, KV_H - 8, o);
      var sag = M.Bodies.rectangle(p.x + KV_W / 2 - KV_K / 2, p.y + sg * 4, KV_K, KV_H - 8, o);
      var g = M.Body.create({ parts: [alt, sol, sag], isStatic: true, label: 'kavanoz' });
      govdeEkle(p, dunya, [g]);
    },
    guncelle: function (p, dt, dunya) {
      if (p.durum.tamam) return;
      var l = dinamikler(dunya), ters = !!(p.ozellik && p.ozellik.ters);
      for (var i = 0; i < l.length; i++) {
        var b = l[i]; if (b.damla || b.emildi) continue;
        var dx = b.position.x - p.x, dy = (b.position.y - p.y) * (ters ? -1 : 1);
        if (Math.abs(dx) < KV_W / 2 - KV_K + 4 && dy > -KV_H / 2 + 22 && dy < KV_H / 2) {
          hedef(p); ses('kavanoz', 0.8); efekt('yildiz', p.x, p.y - 20); efekt('konfeti', p.x, p.y - 40); return;
        }
      }
    },
    ciz: function (c, p) {
      var z = simdi(), d = p.durum || {}, ters = !!(p.ozellik && p.ozellik.ters), tm = d.tamam ? z - d.tamamZ : -1;
      var yan = tm >= 0 ? Math.min(1, tm * 1.5) : 0;
      // ters (tavana asılı): pano üst kenarından inen pirinç askı + iki kısa zincir (yalnız çizim)
      var kvUst = p.y - KV_H / 2;
      if (ters && kvUst > 6) {
        c.save();
        yuvarlakDik(c, p.x - 52, -4, 104, 12, 5); c.fillStyle = pirincDolgu(c, p.x - 52, -4, p.x + 52, 8); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
        vida(c, p.x - 40, 2, 3.2); vida(c, p.x + 40, 2, 3.2);
        [-1, 1].forEach(function (sg) {
          var zx = p.x + sg * 26;
          for (var hz = 6, n = 0; hz < kvUst + 4; hz += 12, n++) {
            c.beginPath();
            if (n % 2 === 0) c.ellipse(zx, hz + 6, 4, 7, 0, 0, Math.PI * 2); else c.ellipse(zx, hz + 6, 2, 7, 0, 0, Math.PI * 2);
            c.lineWidth = 4.5; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = '#d9a845'; c.stroke();
          }
        });
        c.restore();
      }
      c.save(); c.translate(p.x, p.y);
      if (ters) {
        c.scale(1, -1); // ağzı aşağıda
      } else golge(c, 4, KV_H / 2 + 4, KV_W * 0.5, 9, 0.22);
      if (yan > 0) {
        var r0 = 130 + 8 * Math.sin(z * 2.5);
        var gh = c.createRadialGradient(0, 10, 20, 0, 10, r0); gh.addColorStop(0, 'rgba(255,225,110,' + 0.6 * yan + ')'); gh.addColorStop(1, 'rgba(255,225,110,0)');
        c.fillStyle = gh; c.beginPath(); c.arc(0, 10, r0, 0, Math.PI * 2); c.fill();
      }
      var x0 = -KV_W / 2, y0 = -KV_H / 2 + 14, yb = KV_H / 2;
      function cam() { c.beginPath(); c.moveTo(x0 + 10, y0); c.lineTo(-x0 - 10, y0); c.quadraticCurveTo(-x0, y0 + 4, -x0, y0 + 22); c.lineTo(-x0, yb - 16); c.quadraticCurveTo(-x0, yb, -x0 - 16, yb); c.lineTo(x0 + 16, yb); c.quadraticCurveTo(x0, yb, x0, yb - 16); c.lineTo(x0, y0 + 22); c.quadraticCurveTo(x0, y0 + 4, x0 + 10, y0); c.closePath(); }
      // cam iç
      cam(); c.fillStyle = 'rgba(190,230,240,0.28)'; c.fill();
      // içteki yıldızlar (yanınca parlak, yoksa soluk)
      var R = MF.rnd(hashId(p.id) + 71);
      c.save(); cam(); c.clip();
      if (yan > 0) { var gi = c.createRadialGradient(0, 30, 5, 0, 30, 90); gi.addColorStop(0, 'rgba(255,245,180,' + 0.85 * yan + ')'); gi.addColorStop(1, 'rgba(255,200,80,' + 0.35 * yan + ')'); c.fillStyle = gi; c.fillRect(x0, y0, KV_W, KV_H); }
      for (var k = 0; k < 7; k++) {
        var sx = (R() - 0.5) * (KV_W - 40), sy = y0 + 40 + R() * (yb - y0 - 60), sr = 8 + R() * 6, ph = R() * 6;
        var parla = yan > 0 ? 0.75 + 0.25 * Math.sin(z * 4 + ph) : 0.35;
        c.save(); c.translate(sx, sy); c.rotate(ph + (yan > 0 ? Math.sin(z * 1.5 + ph) * 0.3 : 0)); c.globalAlpha = parla;
        var ss = yan > 0 ? 1 + 0.12 * Math.sin(z * 4 + ph) : 0.85; c.scale(ss, ss);
        yildiz(c, 0, 0, sr); c.restore();
      }
      c.restore();
      // cam parlaklıkları + kontur
      c.save(); cam(); c.clip();
      c.fillStyle = 'rgba(255,255,255,0.5)'; yuvarlakDik(c, x0 + 12, y0 + 26, 10, yb - y0 - 50, 5); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.3)'; yuvarlakDik(c, -x0 - 22, y0 + 34, 6, 50, 3); c.fill();
      c.restore();
      cam(); c.lineWidth = 4.5; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
      cam(); c.lineWidth = 1.8; c.strokeStyle = 'rgba(220,250,255,0.7)'; c.stroke();
      // ağız: pirinç vida halkası
      yuvarlakDik(c, x0 + 4, y0 - 12, KV_W - 8, 16, 6); c.fillStyle = pirincDolgu(c, x0, y0 - 12, -x0, y0 + 4); c.fill(); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
      c.lineWidth = 1.6; c.strokeStyle = 'rgba(110,70,15,0.6)';
      for (var j = 0; j < 9; j++) { var xx = x0 + 14 + j * (KV_W - 28) / 8; c.beginPath(); c.moveTo(xx, y0 - 9); c.lineTo(xx + 4, y0 + 1); c.stroke(); }
      // etiket: kâğıt üzerinde yıldız (yazı yok)
      c.save(); c.translate(0, yb - 34);
      yuvarlakDik(c, -30, -16, 60, 32, 6); c.fillStyle = '#fff1d2'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke();
      if (ters) c.scale(1, -1);
      yildiz(c, 0, 0, 11);
      c.restore();
      if (ters && kvUst > 6) { // tabana (yukarıda) pirinç kelepçe: zincirler buraya bağlı
        yuvarlakDik(c, x0 + 14, yb - 8, KV_W - 28, 12, 5); c.fillStyle = pirincDolgu(c, x0, yb - 8, -x0, yb + 4); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
        [-1, 1].forEach(function (sg) { c.beginPath(); c.arc(sg * 26, yb + 5, 5, 0, Math.PI * 2); c.lineWidth = 4.5; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = '#d9a845'; c.stroke(); });
      }
      c.restore();
      // yanınca etrafta yumuşak dönen ışıltılar
      if (yan > 0) {
        c.save(); c.globalAlpha = 0.85 * yan;
        for (var q2 = 0; q2 < 5; q2++) { var aa = q2 / 5 * Math.PI * 2 + z * 0.6; c.save(); c.translate(p.x + Math.cos(aa) * 95, p.y + Math.sin(aa) * 95 * 0.8); c.scale(0.45, 0.45); yildiz(c, 0, 0, 14); c.restore(); }
        c.restore();
      }
    }
  };

  // ---------- genel API ----------
  // her olustur: durum sıfırlanır (yeniden kurulunca hedefler/kova baştan), eski gövde listeleri temizlenir
  Object.keys(T).forEach(function (k) {
    var asil = T[k].olustur;
    T[k].olustur = function (p, dunya) {
      p.durum = {}; p.ozellik = p.ozellik || {}; p.govdeler = []; p.kisitlar = [];
      try { asil(p, dunya); } catch (e) { hata(e); }
    };
    if (!T[k].guncelle) T[k].guncelle = null;
  });

  PARCA.olustur = function (p, dunya) {
    try { var t = T[p.tip]; if (t) t.olustur(p, dunya); } catch (e) { hata(e); }
  };
  PARCA.kaldir = function (p, dunya) {
    try { (p.kisitlar || []).concat(p.govdeler || []).forEach(function (g) { M.Composite.remove(dunya, g, true); }); p.govdeler = []; p.kisitlar = []; } catch (e) { hata(e); }
  };
  // ---------- hedef işareti (5 yaş: "amaç burası" sözsüz anlaşılsın) ----------
  // Bekleyen hedefin arkasında sakin, sabit sıcak bir ışık + yavaşça dolaşan 3 küçük pırıltı (yanıp sönme yok).
  // Kazanınca: kısa bir sevinç zıplaması + dışa açılan altın ışınlar. Işık resmi bir kez önbellek tuvaline çizilir.
  var HALE = null;
  function haleResmi() {
    if (HALE) return HALE;
    try {
      var cv = document.createElement('canvas'); cv.width = cv.height = 128;
      var x = cv.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,240,170,1)'); g.addColorStop(0.5, 'rgba(255,205,90,0.55)'); g.addColorStop(1, 'rgba(255,190,70,0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128); HALE = cv;
    } catch (e) { HALE = false; }
    return HALE;
  }
  function hedefYer(p) { // ışığın merkezi ve yarıçapı (sahne birimi)
    switch (p.tip) {
      case 'sepet': return { x: p.x, y: p.y + 4, r: 118 };
      case 'zil': return { x: p.x, y: p.y + 6, r: 92 };
      case 'cicek': return { x: p.x, y: p.y + 4, r: 118 };
      case 'yildiz_kavanoz': return { x: p.x, y: p.y, r: 120 };
    }
    return { x: p.x, y: p.y, r: 100 };
  }
  function pirilti(c, x, y, r) {
    c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.closePath();
    c.fill(); c.stroke();
  }
  function hedefArka(c, p, z) {
    var d = p.durum || {}, tm = d.tamam ? z - d.tamamZ : -1;
    var a = tm < 0 ? 1 : Math.max(0, 1 - tm * 2); if (a <= 0) return;
    var h = hedefYer(p), img = haleResmi();
    c.save(); c.globalAlpha = 0.62 * a;
    if (img) c.drawImage(img, h.x - h.r, h.y - h.r, h.r * 2, h.r * 2);
    c.globalAlpha = 0.85 * a; c.fillStyle = '#ffd34d'; c.strokeStyle = 'rgba(120,70,15,0.55)'; c.lineWidth = 1.5;
    var f0 = (hashId(p.id) % 628) / 100;
    for (var i = 0; i < 3; i++) {
      var an = f0 + z * 0.35 + i * 2.094, rr = h.r * 0.78;
      pirilti(c, h.x + Math.cos(an) * rr, h.y + Math.sin(an) * rr * 0.85, 7 + (i % 2) * 2);
    }
    c.restore();
  }
  function hedefOn(c, p, z) { // kazanınca dışa açılan altın ışınlar (1.4 sn)
    var d = p.durum || {}; if (!d.tamam) return;
    var tm = z - d.tamamZ; if (tm < 0 || tm > 1.4) return;
    var h = hedefYer(p), t = tm / 1.4, e = 1 - (1 - t) * (1 - t);
    c.save(); c.globalAlpha = (1 - t) * 0.9; c.lineCap = 'round'; c.strokeStyle = '#ffd34d'; c.lineWidth = 7;
    for (var i = 0; i < 12; i++) {
      var an = i / 12 * Math.PI * 2 + 0.13, r0 = h.r * (0.55 + 0.5 * e), r1 = r0 + 26 * (1 - t) + 8;
      c.beginPath(); c.moveTo(h.x + Math.cos(an) * r0, h.y + Math.sin(an) * r0); c.lineTo(h.x + Math.cos(an) * r1, h.y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }
  // ======================= BORU (5. tur) =======================
  // Sabit bakır dirsek: çeyrek daire + iki kısa düz ağız. Varsayılan yön (aci 0, ayna 1): topu ÜSTTEN alır, SAĞDAN çıkarır
  // (aşağı akan top 90° dönüp sağa gider). ayna -1: üstten girer, SOLDAN çıkar. aci ile bütün boru döner (ayna önce, aci sonra; döndürülmüş ayna = gerçek ayna görüntüsü).
  // p.x,p.y = sınır kutusunun ORTASI (ayna çevirince yerinde kalır). ozellik.r = orta çizgi yarıçapı (150), ozellik.ic = iç boşluk genişliği (84; top r≤40 geçer).
  // Varsayılanda kutu 258×258. Yay merkezi O: giriş ağzı O+(-r,-50)…(-r,0) (aşağı bakar), çıkış O+(0,r)…(50,r) (sağa bakar); O = (p.x,p.y) + (cx,cy) kadar kayık (boruOlc).
  var BR_T = 16, BR_S = 50, BR_N = 18;
  function boruOlc(p) {
    var o = p.ozellik || {}, R = o.r || 150, ic = o.ic || 84, Ri = R - ic / 2, Ro = R + ic / 2;
    var x0 = -(Ro + BR_T), x1 = BR_S, y0 = -BR_S, y1 = Ro + BR_T;
    return { R: R, ic: ic, Ri: Ri, Ro: Ro, wi: Ri - BR_T / 2, wo: Ro + BR_T / 2, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  }
  // yay-merkezli yerel nokta → sahne (ayna önce, sonra aci*ayna dönüşü)
  function boruXf(p, m) {
    var s = ayna(p), a = (p.aci || 0) * s, ca = Math.cos(a), sa = Math.sin(a);
    return function (x, y) { var lx = (x - m.cx) * s, ly = y - m.cy; return { x: p.x + lx * ca - ly * sa, y: p.y + lx * sa + ly * ca }; };
  }
  function boruDuvar(xf, x1, y1, x2, y2) {
    var A = xf(x1, y1), B = xf(x2, y2), dx = B.x - A.x, dy = B.y - A.y, L = Math.sqrt(dx * dx + dy * dy) + 5;
    return M.Bodies.rectangle((A.x + B.x) / 2, (A.y + B.y) / 2, L, BR_T, { isStatic: true, angle: Math.atan2(dy, dx), friction: 0.03, frictionStatic: 0.05, restitution: 0.06, label: 'boru' });
  }
  T.boru = {
    ad: 'boru', tepsi: true, donebilir: true, boy: { w: 260, h: 260 },
    olustur: function (p, dunya) {
      var m = boruOlc(p), xf = boruXf(p, m), gl = [];
      [m.wi, m.wo].forEach(function (rw) {
        for (var k = 0; k < BR_N; k++) {
          var t1 = Math.PI / 2 + k / BR_N * Math.PI / 2, t2 = Math.PI / 2 + (k + 1) / BR_N * Math.PI / 2;
          gl.push(boruDuvar(xf, rw * Math.cos(t1), rw * Math.sin(t1), rw * Math.cos(t2), rw * Math.sin(t2)));
        }
        gl.push(boruDuvar(xf, -rw, -BR_S, -rw, 0));   // giriş ağzı (düz)
        gl.push(boruDuvar(xf, 0, rw, BR_S, rw));      // çıkış ağzı (düz)
      });
      govdeEkle(p, dunya, gl);
    },
    ciz: function (c, p) {
      var m = boruOlc(p), s = ayna(p), a = (p.aci || 0) * s, S = BR_S, T0 = BR_T;
      function xf(ox, oy) { c.translate(p.x + ox, p.y + oy); c.rotate(a); c.scale(s, 1); c.translate(-m.cx, -m.cy); }
      function kanal() { // iç boşluk: yay + iki düz ağız
        c.beginPath(); c.moveTo(-m.Ro, -S); c.lineTo(-m.Ro, 0); c.arc(0, 0, m.Ro, Math.PI, Math.PI / 2, true); c.lineTo(S, m.Ro); c.lineTo(S, m.Ri);
        c.lineTo(0, m.Ri); c.arc(0, 0, m.Ri, Math.PI / 2, Math.PI, false); c.lineTo(-m.Ri, -S); c.closePath();
      }
      function duvarYolu(rw) { c.beginPath(); c.moveTo(-rw, -S); c.lineTo(-rw, 0); c.arc(0, 0, rw, Math.PI, Math.PI / 2, true); c.lineTo(S, rw); }
      // gölge
      c.save(); xf(7, 10);
      c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = 'rgba(45,22,6,0.2)'; c.lineWidth = T0 + 6;
      duvarYolu(m.wi); c.stroke(); duvarYolu(m.wo); c.stroke();
      c.restore();
      c.save(); xf(0, 0);
      // iç boşluk (koyu, derin)
      kanal();
      var gr = c.createRadialGradient(0, 0, m.Ri, 0, 0, m.Ro);
      var ik = String(p.id).indexOf('ikon-') === 0;   // tepsi simgesi: koyu yeşil zeminde seçilsin diye iç boşluk daha açık
      if (ik) { gr.addColorStop(0, '#d9a066'); gr.addColorStop(0.5, '#a86a38'); gr.addColorStop(1, '#cf9158'); }
      else { gr.addColorStop(0, '#6a3a1e'); gr.addColorStop(0.5, '#2c150a'); gr.addColorStop(1, '#5e3219'); }
      c.fillStyle = gr; c.fill();
      c.save(); kanal(); c.clip(); // iç boşluğa hafif parlama (bakırın yansıması)
      c.globalAlpha = 0.5; c.strokeStyle = '#ff9a55'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.arc(0, 0, m.R + 6, Math.PI * 0.55, Math.PI * 0.95); c.stroke();
      c.restore();
      // duvarlar: kalın kontur + bakır + parlak çizgi
      var gb = c.createLinearGradient(-m.Ro, -S, S, m.Ro); gb.addColorStop(0, '#ffcf9f'); gb.addColorStop(0.3, '#e48a4e'); gb.addColorStop(0.7, '#b25a2a'); gb.addColorStop(1, '#7a3816');
      c.lineJoin = 'round'; c.lineCap = 'butt';
      [m.wi, m.wo].forEach(function (rw, i) {
        duvarYolu(rw); c.lineWidth = T0 + 6; c.strokeStyle = KONTUR; c.stroke();
        duvarYolu(rw); c.lineWidth = T0; c.strokeStyle = gb; c.stroke();
        duvarYolu(rw + (i ? -3 : 3) * -1); c.lineWidth = 3; c.strokeStyle = 'rgba(255,236,205,0.65)'; c.stroke();
      });
      // pirinç bilezikler: giriş, çıkış, ortada
      function bilezik(w, h, tohum) {
        yuvarlakDik(c, -w / 2, -h / 2, w, h, 5); c.fillStyle = pirincDolgu(c, -w / 2, -h / 2, w / 2, h / 2); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      }
      var mid = (m.wi + m.wo) / 2, gen = m.wo - m.wi + T0 + 10;
      c.save(); c.translate(-mid, -S + 7); bilezik(gen, 14); vida(c, -gen / 2 + 8, 0, 3); vida(c, gen / 2 - 8, 0, 3); c.restore();
      c.save(); c.translate(S - 7, mid); c.rotate(Math.PI / 2); bilezik(gen, 14); vida(c, -gen / 2 + 8, 0, 3); vida(c, gen / 2 - 8, 0, 3); c.restore();
      c.save(); c.rotate(Math.PI * 0.75); c.translate(mid, 0); c.rotate(Math.PI / 2); bilezik(gen, 14); vida(c, -gen / 2 + 8, 0, 3); vida(c, gen / 2 - 8, 0, 3); c.restore();
      c.restore();
    }
  };

  // ======================= SARKAÇ (5. tur) =======================
  // p.x,p.y = ASKI NOKTASI (pim). İpe asılı ağır demir top (r 36) pimden ozellik.ip (260) uzaklıkta durur. ozellik.bas = başlangıç açısı (radyan, dikeyden;
  // pozitif = sağa; ayna -1 → sola; YALNIZ sabit parçada, tepsiden gelende ozellik yoktur): top orada bekler, Çalıştır'a basınca bırakılıp sallanır. bas yoksa asılı durur, bir şey çarpınca sallanır.
  // Pim yere çok yakınsa ip kısaltılır (top zemine değmesin). boy 150×150 (pim çevresi); top da tutulabilir.
  function sarkacOlc(p) {
    var o = p.ozellik || {}, r = o.r || 36, ip = o.ip || 260, H = (window.MF && MF.H0) || 1000;
    ip = Math.max(70, Math.min(ip, H - 6 - r - p.y));
    var b = (o.bas || 0) * ayna(p);
    return { r: r, ip: ip, bas: b, bx: p.x + Math.sin(b) * ip, by: p.y + Math.cos(b) * ip };
  }
  T.sarkac = {
    ad: 'sarkac', tepsi: true, donebilir: false, boy: { w: 150, h: 150 },
    olustur: function (p, dunya) {
      var m = sarkacOlc(p);
      var g = M.Bodies.circle(m.bx, m.by, m.r, { density: 0.005, restitution: 0.25, friction: 0.15, frictionStatic: 0.3, frictionAir: 0.002, slop: 0.02, label: 'sarkac' });
      var k = M.Constraint.create({ pointA: { x: p.x, y: p.y }, bodyB: g, pointB: { x: 0, y: 0 }, length: m.ip, stiffness: 1, damping: 0.0005, render: { visible: false } });
      govdeEkle(p, dunya, [g], [k]);
    },
    ciz: function (c, p) {
      var m = sarkacOlc(p), g = govdeGoster(p), bx = g ? g.position.x : m.bx, by = g ? g.position.y : m.by, r = m.r;
      var dx = bx - p.x, dy = by - p.y, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
      // gölge (zemine değil duvara düşen yumuşak leke)
      golge(c, bx + 6, by + 9, r * 0.95, r * 0.95, 0.16);
      // ip: iki kat örgü
      c.save(); c.lineCap = 'round';
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(bx - ux * r, by - uy * r); c.lineWidth = 8; c.strokeStyle = KONTUR; c.stroke();
      c.lineWidth = 5; c.strokeStyle = '#d9b27a'; c.stroke();
      c.lineWidth = 5; c.strokeStyle = '#8b6428'; c.setLineDash([4, 7]); c.stroke(); c.setLineDash([]);
      c.restore();
      // aski plakası (pirinç) + halka
      c.save(); c.translate(p.x, p.y);
      golge(c, 3, 22, 40, 6, 0.14);
      yuvarlakDik(c, -40, -26, 80, 17, 6); c.fillStyle = pirincDolgu(c, -40, -26, 40, -9); c.fill(); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
      vida(c, -28, -17.5, 4); vida(c, 28, -17.5, 4);
      c.beginPath(); c.moveTo(-9, -10); c.lineTo(9, -10); c.lineTo(5, 4); c.lineTo(-5, 4); c.closePath(); c.fillStyle = pirincDolgu(c, -9, -10, 9, 4); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      c.beginPath(); c.arc(0, 5, 7.5, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, -8, -3, 8, 13); c.fill(); c.lineWidth = 3; c.stroke();
      c.beginPath(); c.arc(0, 5, 3, 0, Math.PI * 2); c.fillStyle = '#5a3a14'; c.fill();
      c.restore();
      // demir top
      c.save(); c.translate(bx, by);
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
      var gd = c.createRadialGradient(-r * 0.38, -r * 0.42, r * 0.1, 0, 0, r * 1.05);
      gd.addColorStop(0, '#eef2f6'); gd.addColorStop(0.25, '#a7b1bc'); gd.addColorStop(0.7, '#4a545f'); gd.addColorStop(1, '#232a31');
      c.fillStyle = gd; c.fill(); c.lineWidth = 4.5; c.strokeStyle = KONTUR; c.stroke();
      c.beginPath(); c.ellipse(-r * 0.36, -r * 0.4, r * 0.2, r * 0.12, -0.7, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill();
      // ipin bağlandığı pirinç halka (topun ip tarafında)
      var ex = -ux * (r - 2), ey = -uy * (r - 2);
      c.beginPath(); c.arc(ex, ey, 8, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, ex - 8, ey - 8, ex + 8, ey + 8); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      c.restore();
    }
  };

  // ======================= ÇARK (5. tur) =======================
  // p.x,p.y = MİL. Serbest dönen 6 kanatlı tahta çark (su değirmeni): kanat uzunluğu ozellik.r (110), uçlarında tahta kepçeler.
  // Üstüne düşen top/su çarkı döndürür; dönen kanat yanındaki domino/topu iter. Kanatlar aci (+ 0.18 rad) kadar kayık başlar (tam dengede kalmasın). boy 240×240.
  var CK_FAZ = 0.18, CK_N = 6;
  function carkR(p) { return (p.ozellik && p.ozellik.r) || 110; }
  T.cark = {
    ad: 'cark', tepsi: true, donebilir: false, boy: { w: 240, h: 240 },
    olustur: function (p, dunya) {
      var r = carkR(p), opt = { friction: 0.55, frictionStatic: 0.6, restitution: 0.05, density: 0.0016, slop: 0.02 }, parts = [];
      parts.push(M.Bodies.circle(p.x, p.y, 16, opt));
      for (var i = 0; i < CK_N; i++) {
        var th = (p.aci || 0) + CK_FAZ + i * Math.PI / CK_N * 2, ux = Math.sin(th), uy = -Math.cos(th), an = Math.atan2(uy, ux);
        parts.push(M.Bodies.rectangle(p.x + ux * (12 + r) / 2, p.y + uy * (12 + r) / 2, r - 12, 16, Object.assign({ angle: an }, opt)));
        parts.push(M.Bodies.rectangle(p.x + ux * (r - 7), p.y + uy * (r - 7), 16, 40, Object.assign({ angle: an }, opt)));
      }
      var g = M.Body.create({ parts: parts, frictionAir: 0.012, friction: 0.55, restitution: 0.05, label: 'cark' });
      var k = M.Constraint.create({ pointA: { x: p.x, y: p.y }, bodyB: g, pointB: { x: 0, y: 0 }, length: 0, stiffness: 1, render: { visible: false } });
      govdeEkle(p, dunya, [g], [k]);
      p.durum.tikI = 0;
    },
    guncelle: function (p, dt, dunya) {
      var g = p.govdeler && p.govdeler[0]; if (!g) return;
      var dx = g.position.x - p.x, dy = g.position.y - p.y;
      if (dx * dx + dy * dy > 0.25) M.Body.setPosition(g, { x: p.x, y: p.y });
      var w = g.angularVelocity, LIM = 0.09;
      if (w > LIM) M.Body.setAngularVelocity(g, LIM); else if (w < -LIM) M.Body.setAngularVelocity(g, -LIM);
      var idx = Math.floor(g.angle / (Math.PI * 2 / CK_N)), d = p.durum;
      if (d.tikI == null) d.tikI = idx;
      if (idx !== d.tikI) { d.tikI = idx; var z = fz(); if (Math.abs(w) > 0.008 && z - (d.tikZ || -9) > 0.09) { d.tikZ = z; ses('domino', Math.min(0.8, Math.abs(w) * 9)); } }
    },
    ciz: function (c, p, zaman) {
      var r = carkR(p), g = govdeGoster(p), a = g ? g.angle : 0;
      if (!g && String(p.id).indexOf('ikon-') === 0) a = simdi() * 0.5;   // tepsi simgesi hafif dönsün
      var bas = (p.aci || 0) + CK_FAZ, tohum = hashId(p.id);
      // duvardaki gölge + arka plaka (dönmez)
      golge(c, p.x + 7, p.y + 10, r + 6, r + 6, 0.13);
      c.save(); c.translate(p.x, p.y);
      c.beginPath(); c.arc(0, 0, 30, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, -30, -30, 30, 30); c.fill(); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
      c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.fillStyle = 'rgba(60,30,8,0.35)'; c.fill();
      // dönen çark
      c.rotate(a);
      // dış halka gibi dört kanat arası çapraz bağ yok: yalnız kanatlar, uçlarında kepçeler
      for (var i = 0; i < CK_N; i++) {
        c.save(); c.rotate(bas + i * Math.PI * 2 / CK_N - Math.PI / 2);
        c.save(); c.translate((12 + r) / 2, 0); tahta(c, r - 12, 16, tohum + 11 + i, false, true); vida(c, -(r - 12) / 2 + 14, 0, 3); c.restore();
        c.save(); c.translate(r - 7, 0); tahta(c, 16, 40, tohum + 41 + i, true, true); c.restore();
        c.restore();
      }
      // göbek (dönen): pirinç disk + çarpı vida
      c.beginPath(); c.arc(0, 0, 20, 0, Math.PI * 2); c.fillStyle = pirincDolgu(c, -20, -20, 20, 20); c.fill(); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
      c.lineWidth = 3; c.strokeStyle = 'rgba(90,55,12,0.75)'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(12, 0); c.moveTo(0, -12); c.lineTo(0, 12); c.stroke();
      c.restore();
      // mil başı (dönmez, parlak)
      c.save(); c.translate(p.x, p.y);
      c.beginPath(); c.arc(0, 0, 7.5, 0, Math.PI * 2); c.fillStyle = '#7a5a1c'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke();
      c.beginPath(); c.arc(-2.2, -2.2, 2.6, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,235,0.9)'; c.fill();
      c.restore();
    }
  };

  PARCA.ciz = function (c, p, zaman) {
    try {
      var t = T[p.tip]; if (!t) return;
      var hd = t.hedef && p.govdeler && p.govdeler.length, z = hd ? simdi() : 0, d = p.durum || {};
      if (hd) hedefArka(c, p, z);
      c.save();
      if (hd && d.tamam && p.tip !== 'sepet') { // sevinç zıplaması (0.7 sn)
        var tm = z - d.tamamZ;
        if (tm >= 0 && tm < 0.7) { var h = hedefYer(p), u = tm / 0.7, sk = 1 + Math.sin(u * Math.PI) * 0.1 * (1 - u * 0.5); c.translate(h.x, h.y); c.scale(sk, sk); c.translate(-h.x, -h.y); }
      }
      t.ciz(c, p, zaman);
      c.restore();
      if (hd) hedefOn(c, p, z);
    } catch (e) { hata(e); }
  };
  PARCA.cizDamlalar = function (c, p) {
    var l = p.govdeler || [], var0 = false;
    for (var i = 0; i < l.length; i++) {
      var b = l[i]; if (!b.damla || b.emildi) continue;
      var v = b.velocity, a = Math.atan2(v.y, v.x) - Math.PI / 2, uz = Math.min(1.8, 1 + Math.sqrt(v.x * v.x + v.y * v.y) * 0.08);
      c.save(); c.translate(b.position.x, b.position.y); c.rotate(a); c.scale(1, uz);
      c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fillStyle = '#4fb4f0'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = '#1d4f7a'; c.stroke();
      c.beginPath(); c.arc(-2.5, 2.5, 2.4, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill();
      c.restore();
    }
  };
  // kova damlalarını da çiz (kova.ciz'in sonunda)
  var kovaCiz = T.kova.ciz;
  T.kova.ciz = function (c, p, z) {
    kovaCiz(c, p, z);
    var d = p.durum || {}, s = ayna(p), t = simdi();
    // dökülen su şeridi (ağızdan aşağı kıvrılan yumuşak akıntı)
    if (d.agizX != null && t - (d.sonDamla || 0) < 0.2) {
      var x = d.agizX, y = d.agizY, uz = 70 + Math.min(1, (d.dokuldu || 0) / 4) * 60;
      c.save(); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + s * 34, y + 4, x + s * 46, y + uz * 0.5, x + s * 50, y + uz);
      c.lineWidth = 15; c.strokeStyle = 'rgba(29,79,122,0.55)'; c.stroke();
      c.lineWidth = 10; c.strokeStyle = 'rgba(95,190,245,0.9)'; c.stroke();
      c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.moveTo(x + s * 4, y - 2); c.bezierCurveTo(x + s * 30, y + 1, x + s * 40, y + uz * 0.4, x + s * 44, y + uz * 0.8); c.stroke();
      c.restore();
    }
    PARCA.cizDamlalar(c, p);
  };

  PARCA.guncelle = function (p, dt, dunya) {
    try { var t = T[p.tip]; if (t && t.guncelle && p.govdeler && p.govdeler.length) t.guncelle(p, dt, dunya); } catch (e) { hata(e); }
  };

  var sonCarp = {};
  // OYUN collisionStart'ta çağırır; true döner → OYUN ayrıca ses/toz çalmaz.
  PARCA.carpisma = function (a, b, hiz) {
    try {
      var pa = parcaOf(a), pb = parcaOf(b); hiz = hiz || 0;
      var ba = a && (a.parent || a), bb = b && (b.parent || b);
      if ((ba && ba.damla) || (bb && bb.damla)) return true;
      var z = simdi(), zf = fz();
      // zil: çarpma anında hemen çal (guncelle de yakalar)
      [[pa, bb], [pb, ba]].forEach(function (x) { if (x[0] && x[0].tip === 'zil' && x[1] && !x[1].isStatic && zf - (x[0].durum.calZf || -9) > 0.35 && hiz > 0.3) zilCal(x[0], x[1], zf); });
      var ta = pa && pa.tip, tb = pb && pb.tip, ad = 'carp';
      if (ta === 'zil' || tb === 'zil') return true;
      if (ta === 'yay' || tb === 'yay') { // yay: çarpma anında fırlat (guncelle'deki geometrik yoklama yedek)
        var py2 = ta === 'yay' ? pa : pb, ob = ta === 'yay' ? bb : ba;
        if (ob && !ob.isStatic && !ob.damla && py2.govdeler && py2.govdeler[1]) yayFirlat(py2, ob, zf);
        return true;
      }
      if (hiz < 2) return true;
      if (ta === 'domino' || tb === 'domino') ad = 'domino';
      else if (ta === 'kaldirac' || tb === 'kaldirac') ad = 'kaldirac';
      else if (ta === 'kutu' || tb === 'kutu') ad = 'kutu';
      else if (ta === 'boru' || tb === 'boru') ad = 'tik';
      var key = (ba ? ba.id : 0) + '|' + (bb ? bb.id : 0);
      if (z - (sonCarp[key] || 0) < 0.2 || z - (sonCarp._genel || 0) < 0.04) return true;
      sonCarp[key] = z; sonCarp._genel = z;
      ses(ad, Math.min(1, hiz / 16));
      if (hiz > 7 && ba && ba.position) {
        var x = ba.position.x, y = ba.position.y;
        if (bb && bb.position) { x = (x + bb.position.x) / 2; y = (y + bb.position.y) / 2; }
        if ((ta === 'top' || tb === 'top') && ad !== 'tik') efekt('toz', x, y, { guc: Math.min(1, hiz / 20) });
        if (ad === 'kutu') efekt('talas', x, y, { guc: Math.min(1.5, hiz / 12) });
      }
    } catch (e) { hata(e); }
    return true;
  };

  // ikon: tepsi için parçanın küçük, temiz çizimi (ekran uzayı, (x,y) merkez, r yarıçap)
  var ikonP = {};
  PARCA.ikon = function (c, tip, x, y, r, zaman) {
    var t = T[tip]; if (!t) return;
    try {
      var p = ikonP[tip] || (ikonP[tip] = { id: 'ikon-' + tip, tip: tip, x: 0, y: 0, aci: tip === 'rampa' ? 0.45 : (tip === 'kaldirac' ? 0.3 : 0), ayna: 1, ozellik: (tip === 'rampa' || tip === 'raf') ? { w: 170 } : tip === 'bant' ? { w: 190 } : (tip === 'kaldirac' ? { w: 200 } : (tip === 'zil' ? { zincir: 0 } : (tip === 'sarkac' ? { ip: 110, bas: 0.7, r: 40 } : {}))), govdeler: [], kisitlar: [], durum: {} });
      var w = t.boy.w, h = t.boy.h, cx = 0, cy = 0;
      if (tip === 'rampa') { w = 165; h = 110; }
      if (tip === 'raf') { w = 175; h = 80; cy = 12; }
      if (tip === 'kaldirac') { w = 205; h = 130; cy = 30; }
      if (tip === 'yay') { h = 100; }
      if (tip === 'kova') { h = 150; cy = -20; }
      if (tip === 'domino') { w = 110; }
      if (tip === 'balon') { h = 160; cy = 42; }
      if (tip === 'bant') { w = 200; h = 110; cy = 12; }
      if (tip === 'araba') { w = 150; h = 100; cy = 4; }
      if (tip === 'yildiz_kavanoz') { h = 175; }
      if (tip === 'sarkac') { w = 150; h = 150; cx = 34; cy = 47; }
      if (tip === 'cark') { w = 235; h = 235; }
      if (tip === 'boru') { w = 320; h = 320; }
      var s = (2 * r * (w > 150 ? 0.96 : 0.86)) / Math.max(w, h);
      c.save(); c.translate(x, y); c.scale(s, s); c.translate(-cx, -cy);
      if (tip === 'domino') { // iki domino: biri hafif eğik (devrilme fikri)
        var p2 = ikonP.domino2 || (ikonP.domino2 = { id: 'ikon-domino-b', tip: 'domino', x: 0, y: 0, aci: 0, ayna: 1, ozellik: { renkNo: 2 }, govdeler: [], kisitlar: [], durum: {} });
        p.ozellik.renkNo = 0; p.x = -16; p.y = 0; p.aci = 0; p2.x = 18; p2.y = 0; p2.aci = 0;
        c.save(); c.translate(-16, 55); c.rotate(-0.0); c.translate(16, -55); t.ciz(c, p, zaman || 0); c.restore();
        c.save(); c.translate(29, 55); c.rotate(0.3); c.translate(-29, -55); t.ciz(c, p2, zaman || 0); c.restore();
      } else t.ciz(c, p, zaman || 0);
      c.restore();
    } catch (e) { hata(e); }
  };
  Object.keys(T).forEach(function (k) { T[k].ikon = function (c, x, y, r, z) { PARCA.ikon(c, k, x, y, r, z); }; });
  PARCA.TIP_ADLARI = Object.keys(T);
})();
