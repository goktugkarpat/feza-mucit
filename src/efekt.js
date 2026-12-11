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
  function yildizCiz(ctx, x, y, r, aci, renk, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(aci);
    yildizYolu(ctx, r, 0.5);
    ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, r * 0.22); ctx.strokeStyle = '#7a4a12'; ctx.stroke();
    ctx.fillStyle = renk; ctx.fill();
    ctx.globalAlpha = a * 0.75; ctx.fillStyle = '#fff6c8';
    ctx.beginPath(); ctx.ellipse(-r * 0.18, -r * 0.22, r * 0.22, r * 0.13, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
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
            ctx.save(); ctx.translate(o.x + Math.sin(o.faz + o.t * 4) * 6, o.y); ctx.rotate(o.aci);
            ctx.fillStyle = o.renk; ctx.fillRect(-o.r * 0.5 * Math.abs(sal) - 0.5, -o.r * 0.3, o.r * Math.abs(sal) + 1, o.r * 0.6);
            ctx.restore();
            break;
          case 'puf':
            a = u < 0.15 ? u / 0.15 : (1 - u) / 0.85; a = a * 0.95;
            r = o.r * (0.7 + 0.6 * easeOut(Math.min(1, u * 1.6)));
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
            } else {         // yaprak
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
      if (l.length > 9) l.shift();
      var vx = g && g.velocity ? g.velocity.x : 0, vy = g && g.velocity ? g.velocity.y : 0;
      var hiz = Math.sqrt(vx * vx + vy * vy);           // Matter: birim / adım
      var r = (g && g.circleRadius) || (p.ozellik && p.ozellik.r) || 28;
      var kuvvet = Math.max(0, Math.min(1, (hiz - 4) / 8));
      if (kuvvet <= 0.02 || l.length < 3) return;
      ctx_iz(p._efektCtx, l, r, kuvvet);
    } catch (e) { hata(e); }
  }
  // iz(p) çizim için tuvali bilmeli: motor EFEKT.iz(p, ctx) diye çağırabilir; yoksa son ciz tuvali kullanılır
  var sonCtx = null;
  function ctx_iz(ctx, l, r, kuvvet) {
    ctx = ctx || sonCtx; if (!ctx) return;
    ctx.save();
    var n = l.length;
    for (var i = 0; i < n - 1; i++) {
      var f = (i + 1) / n;                              // 0 (eski) → 1 (yeni)
      ctx.globalAlpha = 0.28 * f * f * kuvvet;
      var rr = r * (0.35 + 0.6 * f);
      ctx.drawImage(yumusak('rgb(255,236,190)'), l[i].x - rr * 1.3, l[i].y - rr * 1.3, rr * 2.6, rr * 2.6);
    }
    ctx.restore();
  }

  // =====================================================================================
  // 5. TUR: odaya göre kutlama renkleri + 60/70/80/90 farklı ara finaller + 100. bölüm büyük final
  //   60 kayan yıldızlar · 70 açan çiçekler ve kelebekler · 80 uçurtmalar ve renkli kurdeleler · 90 kar taneleri ve sıcak ışıklar
  //   100: yumuşak ışık patlamaları + altın konfeti + dönen altın dişliler (sessiz-yumuşak; yanıp sönme ve sarsıntı yok)
  // =====================================================================================
  var KONFETI_ODA = {
    bal: ['#e8574a', '#f2b33d', '#4fb06b', '#3f8fd9', '#b067c9', '#f07fae', '#3cc1c1'],
    gece: ['#ffd86b', '#b8a8ff', '#8fd0ff', '#ffb6d9', '#fff2b0', '#9aa6ff', '#ffe9a8'],
    sera: ['#6fcf7a', '#ffd24a', '#ff8fb5', '#7ad7e8', '#c0ec7a', '#ffb36b', '#ffffff'],
    cati: ['#e8574a', '#f2b33d', '#e08a4a', '#3f8fd9', '#f5d58a', '#4fb06b', '#f07fae'],
    kis: ['#bfe4ff', '#ffffff', '#e8574a', '#7fb8f0', '#a8f0e8', '#f2b33d', '#d8c8ff'],
    altin: ['#ffd23f', '#ffe9a8', '#ffb63f', '#e8574a', '#f7f0d0', '#d9a02a', '#ffcf5a']
  };
  var ISIK_ODA = {
    bal: ['255,244,200', '255,214,120', '255,190,90', '255,240,190', '255,232,170', '255,220,140'],
    gece: ['235,240,255', '190,200,255', '150,160,240', '225,230,255', '195,205,255', '160,170,245'],
    sera: ['245,255,220', '190,240,150', '150,220,120', '235,255,205', '200,240,170', '160,225,130'],
    cati: ['255,240,205', '255,200,140', '240,160,100', '255,235,195', '255,215,160', '245,185,120'],
    kis: ['240,250,255', '190,225,255', '150,200,250', '235,248,255', '200,230,255', '165,205,250'],
    altin: ['255,248,210', '255,222,120', '255,196,60', '255,244,195', '255,230,150', '255,205,80']
  };
  var kutlaOda = 'bal', ozelTur = '', ozelP = [], ozelPat = [];
  function bolumNoAl(no) { if (no) return no | 0; try { return (global.OYUN && OYUN.bilgi) ? (OYUN.bilgi().bolum | 0) : 0; } catch (e) { return 0; } }
  function odaAl(no) { try { return (global.ATOLYE && ATOLYE.oda) ? ATOLYE.oda(no) : 'bal'; } catch (e) { return 'bal'; } }
  var ICERIK_RENK = ['#ff8fb5', '#ffd24a', '#ff9a5a', '#c79bff', '#8fd8ff', '#ff6f8f'];
  function ozelKur(tur, R) {
    var i; ozelP.length = 0; ozelPat.length = 0;
    if (tur === 'yildiz') {                               // 60: kayan yıldızlar (üst bantta, sağdan sola)
      for (i = 0; i < 16; i++) ozelP.push({ t0: 0.1 + i * 0.22 + R() * 0.1, dur: 1.2 + R() * 0.6, x0: 0.55 + R() * 0.5, y0: 0.01 + R() * 0.16, dx: -(0.38 + R() * 0.2), dy: 0.08 + R() * 0.1, r: 0.016 + R() * 0.012, renk: ['#fff3b0', '#d6e8ff', '#ffd8f0', '#ffe28a'][i % 4] });
    } else if (tur === 'cicek') {                         // 70: açan çiçekler + kelebekler
      for (i = 0; i < 13; i++) ozelP.push({ k: 'cicek', t0: 0.1 + i * 0.16 + R() * 0.1, x: 0.06 + R() * 0.88, y: 0.04 + R() * 0.24, r: 0.026 + R() * 0.026, renk: ICERIK_RENK[i % ICERIK_RENK.length], faz: R() * TAU, n: 5 + (i % 3) });
      for (i = 0; i < 6; i++) ozelP.push({ k: 'kelebek', t0: 0.2 + i * 0.35, x: i % 2 ? 1.05 : -0.05, y: 0.08 + R() * 0.2, vx: (i % 2 ? -1 : 1) * (0.2 + R() * 0.08), faz: R() * TAU, r: 0.028 + R() * 0.01, renk: ICERIK_RENK[(i + 2) % ICERIK_RENK.length] });
    } else if (tur === 'ucurtma') {                       // 80: uçurtmalar + renkli kurdeleler
      for (i = 0; i < 3; i++) ozelP.push({ k: 'ucurtma', t0: 0.1 + i * 0.3, x: 0.2 + i * 0.3 + (R() - 0.5) * 0.05, y: 0.1 + (i === 1 ? -0.02 : 0.05) + R() * 0.04, r: 0.05 + R() * 0.01, faz: R() * TAU });
      for (i = 0; i < 18; i++) ozelP.push({ k: 'kurdele', t0: R() * 1.5, x: 0.04 + R() * 0.92, vy: 0.2 + R() * 0.12, boy: 0.1 + R() * 0.07, faz: R() * TAU, w: 0.006 + R() * 0.004, renk: KONFETI_ODA.cati[i % 7] });
    } else if (tur === 'kar') {                           // 90: kar taneleri + sıcak ışıklar
      for (i = 0; i < 28; i++) ozelP.push({ k: 'kar', t0: R() * 2.2, x: R(), vy: 0.12 + R() * 0.1, r: 0.009 + R() * 0.011, faz: R() * TAU, don: (R() - 0.5) * 1.4 });
      for (i = 0; i < 9; i++) ozelP.push({ k: 'isik', t0: 0.1 + i * 0.35, x: 0.08 + R() * 0.84, y: 0.06 + R() * 0.32, r: 0.05 + R() * 0.04, dur: 2.4 + R() * 0.6, renk: ['255,205,125', '255,185,110', '255,224,160'][i % 3] });
    } else if (tur === 'altin100') {                      // 100: yumuşak ışık patlamaları (sessiz) + dönen altın dişliler
      for (i = 0; i < 16; i++) ozelPat.push({ t0: 0.2 + i * 0.37 + R() * 0.12, x: 0.1 + R() * 0.8, y: 0.07 + R() * 0.3, r: 0.12 + R() * 0.08, dur: 1.7, renk: ['255,222,120', '255,170,130', '170,225,255', '190,245,160', '240,170,240', '255,244,190'][i % 6], n: 8 + (i % 4) * 2, don: R() * TAU });
    }
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ozelCiz(ctx, ew, eh, m, T, SS) {
    var i, o, lh = ctx.globalAlpha, son = Math.max(0, Math.min(1, (SS + 0.1 - T) / 0.7));   // bitişte yumuşak sön
    ctx.save();
    for (i = 0; i < ozelP.length; i++) {
      o = ozelP[i];
      var u = T - o.t0; if (u < 0) continue;
      if (ozelTur === 'yildiz') {
        var p = u / o.dur; if (p > 1) continue;
        var hx = (o.x0 + o.dx * p) * ew, hy = (o.y0 + o.dy * p) * eh, al = Math.sin(p * Math.PI), tl = m * 0.22;
        var ang = Math.atan2(o.dy * eh, o.dx * ew), tx = hx - Math.cos(ang) * tl, ty = hy - Math.sin(ang) * tl;
        var gr = ctx.createLinearGradient(tx, ty, hx, hy); gr.addColorStop(0, 'rgba(255,240,190,0)'); gr.addColorStop(1, 'rgba(255,244,200,' + (0.85 * al * son).toFixed(3) + ')');
        ctx.globalAlpha = 1; ctx.strokeStyle = gr; ctx.lineWidth = Math.max(2, m * 0.008); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * al * son; var gg = o.r * m * 2.6; ctx.drawImage(yumusak('rgb(255,236,170)'), hx - gg, hy - gg, gg * 2, gg * 2);
        ctx.globalCompositeOperation = 'source-over'; yildizCiz(ctx, hx, hy, o.r * m, u * 2, o.renk, al * son);
      } else if (o.k === 'cicek') {
        var e = easeOut(Math.min(1, u / 0.9)), fa = Math.min(1, (SS - T) / 0.8) * Math.min(1, u / 0.25); if (fa <= 0.01) continue;
        var cx = o.x * ew, cy = o.y * eh + Math.sin(T * 1.2 + o.faz) * m * 0.004, rr = o.r * m * e;
        ctx.globalAlpha = fa; ctx.save(); ctx.translate(cx, cy); ctx.rotate((1 - e) * 0.9 + o.faz * 0.1);
        ctx.fillStyle = o.renk; ctx.strokeStyle = 'rgba(120,50,70,0.55)'; ctx.lineWidth = Math.max(1, rr * 0.07);
        for (var pi_ = 0; pi_ < o.n; pi_++) { ctx.save(); ctx.rotate(pi_ * TAU / o.n); ctx.beginPath(); ctx.ellipse(rr * 0.62, 0, rr * 0.5, rr * 0.3, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
        ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(0, 0, rr * 0.34, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(-rr * 0.1, -rr * 0.1, rr * 0.1, 0, TAU); ctx.fill();
        ctx.restore();
      } else if (o.k === 'kelebek') {
        var bx = (o.x + o.vx * u) * ew, by = (o.y + Math.sin(u * 1.4 + o.faz) * 0.06) * eh, ba = (o.vx > 0 ? 1 : -1);
        if (bx < -0.06 * ew || bx > 1.06 * ew) continue;
        var fl = 0.35 + 0.65 * Math.abs(Math.sin(u * 5.5 + o.faz)), rb = o.r * m;
        ctx.globalAlpha = son; ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(u * 1.4 + o.faz) * 0.25 * ba);
        ctx.fillStyle = o.renk; ctx.strokeStyle = 'rgba(90,40,70,0.6)'; ctx.lineWidth = Math.max(1, rb * 0.08);
        [-1, 1].forEach(function (s) { ctx.save(); ctx.scale(s * fl, 1); ctx.beginPath(); ctx.ellipse(rb * 0.55, -rb * 0.3, rb * 0.6, rb * 0.42, -0.4, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(rb * 0.4, rb * 0.35, rb * 0.4, rb * 0.3, 0.5, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); });
        ctx.fillStyle = '#5a3a4a'; ctx.beginPath(); ctx.ellipse(0, 0, rb * 0.09, rb * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore();
      } else if (o.k === 'ucurtma') {
        var ke = easeOut(Math.min(1, u / 1.0)), ky = (o.y - 0.25 * (1 - ke)) * eh + Math.sin(T * 1.1 + o.faz) * m * 0.012, kx = o.x * ew + Math.sin(T * 0.8 + o.faz) * m * 0.02, kr = o.r * m, ka = Math.sin(T * 1.1 + o.faz) * 0.12;
        ctx.globalAlpha = Math.min(1, u / 0.3) * son; ctx.save(); ctx.translate(kx, ky); ctx.rotate(ka);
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
        ctx.globalAlpha = 0.92 * son; ctx.strokeStyle = o.renk; ctx.lineWidth = Math.max(3, o.w * m); ctx.lineCap = 'round'; ctx.beginPath();
        for (var kj = 0; kj <= 8; kj++) { var kt = kj / 8; var px2 = kx2 + Math.sin(u * 2 + kt * 5 + o.faz) * m * 0.018, py2 = ky2 + kt * kl; if (kj) ctx.lineTo(px2, py2); else ctx.moveTo(px2, py2); }
        ctx.stroke();
      } else if (o.k === 'kar') {
        var sy = (-0.05 + u * o.vy), sya = sy * eh; if (sya > eh * 1.05) { sy = sy % 1.1 - 0.05; sya = sy * eh; }
        var sx = o.x * ew + Math.sin(u * 1.1 + o.faz) * m * 0.025, sr = o.r * m;
        ctx.globalAlpha = 0.95 * son * Math.min(1, u / 0.4); ctx.save(); ctx.translate(sx, sya); ctx.rotate(u * o.don + o.faz);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.5, sr * 0.2); ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(120,170,230,0.9)'; ctx.shadowBlur = Math.max(2, sr * 0.5);
        ctx.beginPath(); for (var ai = 0; ai < 6; ai++) { var aa = ai * Math.PI / 3, ca = Math.cos(aa), sa = Math.sin(aa); ctx.moveTo(0, 0); ctx.lineTo(ca * sr, sa * sr); ctx.moveTo(ca * sr * 0.55, sa * sr * 0.55); ctx.lineTo(Math.cos(aa + 0.6) * sr * 0.8, Math.sin(aa + 0.6) * sr * 0.8); ctx.moveTo(ca * sr * 0.55, sa * sr * 0.55); ctx.lineTo(Math.cos(aa - 0.6) * sr * 0.8, Math.sin(aa - 0.6) * sr * 0.8); }
        ctx.stroke(); ctx.restore();
      } else if (o.k === 'isik') {
        var ip = u / o.dur; if (ip > 1) continue;
        var ia = Math.sin(ip * Math.PI); ia = ia * ia * (3 - 2 * ia) * 0.55 * son; var ir = o.r * m * (0.8 + 0.4 * ip), iy = (o.y - ip * 0.06) * eh;
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ia; ctx.drawImage(yumusak('rgb(' + o.renk + ')'), o.x * ew - ir, iy - ir, ir * 2, ir * 2); ctx.globalCompositeOperation = 'source-over';
      }
    }
    // 100. bölüm: yumuşak ışık patlamaları (yükselip yavaşça söner; yanıp sönme yok)
    for (i = 0; i < ozelPat.length; i++) {
      o = ozelPat[i]; var pu = (T - o.t0) / o.dur; if (pu < 0 || pu > 1) continue;
      var pe = easeOut(Math.min(1, pu * 1.4)), pa = Math.sin(Math.min(1, pu) * Math.PI); pa = pa * pa * (3 - 2 * pa) * son;
      var px = o.x * ew, py = o.y * eh, pR = Math.min(o.r * m * 1.2, eh * 0.16) * (0.35 + 0.65 * pe);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 * pa; ctx.drawImage(yumusak('rgb(' + o.renk + ')'), px - pR, py - pR, pR * 2, pR * 2);
      ctx.globalAlpha = 0.14 * pa; ctx.drawImage(yumusak('rgb(255,250,225)'), px - pR * 0.4, py - pR * 0.4, pR * 0.8, pR * 0.8);
      ctx.globalCompositeOperation = 'source-over';
      for (var sk = 0; sk < o.n; sk++) {            // ışıktan saçılan minik yıldızlar
        var sa2 = o.don + sk * TAU / o.n, sd = pR * (0.55 + 0.7 * pe);
        yildizCiz(ctx, px + Math.cos(sa2) * sd, py + Math.sin(sa2) * sd + pR * 0.12 * pu, m * 0.011 * (1 - pu * 0.4), sa2 + T, sk % 2 ? '#fff0a8' : '#ffd23f', pa * 0.95);
      }
    }
    ctx.restore(); ctx.globalAlpha = lh;
  }
  function altinDisliler(ctx, ew, eh, m, T, SS) {   // 100: üst şeritte sıra sıra dönen altın dişliler
    var dg = T < 0.6 ? easeOut(T / 0.6) : (T > SS - 0.9 ? Math.max(0, (SS - T) / 0.9) : 1); if (dg <= 0.01) return;
    var xs = [0.22, 0.4, 0.6, 0.78];
    ctx.save();
    for (var i = 0; i < xs.length; i++) {
      var dr = m * (i % 2 ? 0.034 : 0.046) * dg, dy = Math.min(eh * 0.06, m * 0.06);
      ctx.globalAlpha = Math.min(1, dg * 1.2); ctx.save(); ctx.translate(xs[i] * ew, dy); ctx.rotate((i % 2 ? -1 : 1) * T * 1.3); ctx.drawImage(disli(), -dr, -dr, dr * 2, dr * 2); ctx.restore();
    }
    ctx.restore();
  }

  // ---------- kazanma kutlaması (ekran uzayı) ----------
  var kutlaTur = '', FINAL_SURE = 5.0, ARA_SURE = 3.0, havai = [];
  function kutla(tur, noArg) {
    try {
      var t = simdi();
      var no = bolumNoAl(noArg), oda = odaAl(no), ozel = '';
      if (no >= 100) { tur = 'final'; ozel = 'altin100'; }                                                  // 100: en büyük final
      else if (no >= 60 && no <= 90 && no % 10 === 0) { tur = 'ara'; ozel = { 60: 'yildiz', 70: 'cicek', 80: 'ucurtma', 90: 'kar' }[no]; }   // oda finalleri
      var final = tur === 'final', ara = !final && tur === 'ara';
      var yeniSira = final ? 2 : ara ? 1 : 0, eskiSira = kutlaTur === 'final' ? 2 : kutlaTur === 'ara' ? 1 : 0;
      if (kutlaBas >= 0 && t - kutlaBas < 0.6 && yeniSira <= eskiSira) return;   // iki kez çağrılırsa bir kez kutla (ara/finale yükseltme serbest)
      if (eskiSira > yeniSira && kutlaBas >= 0 && t - kutlaBas < (eskiSira === 2 ? FINAL_SURE : ARA_SURE)) return;
      kutlaBas = t; ekranSonZaman = t; kutlaTur = final ? 'final' : ara ? 'ara' : '';
      ekranP.length = 0; havai.length = 0; ozelP.length = 0; ozelPat.length = 0;
      kutlaOda = oda; ozelTur = ozel; KONFETI_RENK = KONFETI_ODA[oda] || KONFETI_ODA.bal;
      FINAL_SURE = ozel === 'altin100' ? 7.5 : 5.0; ARA_SURE = ozel ? 4.5 : 3.0;
      var R = MF.rnd(9001 + ((tohum = (tohum * 31 + 3) >>> 0) & 1023));
      if (ozel) ozelKur(ozel, MF.rnd(5100 + no));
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
          r: 0.016 + R() * 0.014, renk: KONFETI_RENK[(R() * KONFETI_RENK.length) | 0], sekil: R() < 0.2 ? 1 : R() < 0.2 ? 2 : 0 });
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
    ctx.save(); ctx.translate(px, py); ctx.rotate(o.aci); ctx.fillStyle = o.renk;
    if (o.sekil === 2) { var sg = 0.5 + 0.5 * Math.abs(Math.cos(o.faz + o.t * 3)); ctx.fillRect(-rr * 1.3, -rr * 0.12 * sg - 0.5, rr * 2.6, rr * 0.24 * sg + 1); }
    else if (o.sekil) { ctx.beginPath(); ctx.arc(0, 0, rr * 0.45, 0, TAU); ctx.fill(); }
    else { var s = Math.abs(Math.cos(o.faz + o.t * 6)); ctx.fillRect(-rr * 0.5 * s - 0.5, -rr * 0.3, rr * s + 1, rr * 0.6); }
    ctx.restore();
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
      if (ozelTur === 'altin100') altinDisliler(ctx, ew, eh, m, T, FINAL_SURE);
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
        ctx.save(); ctx.translate(px, py); ctx.rotate(o.aci); ctx.fillStyle = o.renk;
        if (o.sekil === 2) { var sg2 = 0.5 + 0.5 * Math.abs(Math.cos(o.faz + o.t * 3)); ctx.fillRect(-rr * 1.3, -rr * 0.12 * sg2 - 0.5, rr * 2.6, rr * 0.24 * sg2 + 1); }
        else if (o.sekil) { ctx.beginPath(); ctx.arc(0, 0, rr * 0.45, 0, TAU); ctx.fill(); }
        else { var s = Math.abs(Math.cos(o.faz + o.t * 8)); ctx.fillRect(-rr * 0.5 * s - 0.5, -rr * 0.3, rr * s + 1, rr * 0.6); }
        ctx.restore();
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
  EFEKT.kutlaniyor = kutlaniyor; EFEKT.sayi = sayi;

  // kazanınca motor kutla() çağırmasa da kutlama olsun (iki kez çağrı tek kutlama sayılır)
  try { global.OLAY && OLAY.on && OLAY.on('kazandi', function (d) { var n = (global.BOLUMLER && BOLUMLER.length) || 10; kutla(d && d.no >= n ? 'final' : (d && d.no % 10 === 0 && d.no < n ? 'ara' : undefined), d && d.no); }); } catch (e) { hata(e); }
  try { global.OLAY && OLAY.on && OLAY.on('hedef', hedefParilti); } catch (e) { hata(e); }
  try { global.OLAY && OLAY.on && OLAY.on('sifirlandi', function () { izler = {}; }); } catch (e) { hata(e); }
})(window);
