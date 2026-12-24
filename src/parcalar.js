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

  // ---------- çizim yardımcıları (24 Aralık 2026 yenilemesi: emaye, pirinç, damarlı ahşap, yumuşak gölge) ----------
  // Ağır çizimler bir kez önbellek tuvaline (2 kat) çizilir; her karede yalnız resim basılır. parcalar2/3 bunları PARCA.BOYA'dan alır.
  var KONTUR = '#3b2312', TAU = Math.PI * 2;
  var OB = {}, OB_ALAN = 0, OB_SINIR = 11e6, OB_KAT = 2, obSay = 0;
  function onb(c, ad, x0, y0, x1, y1, fn) {
    if (c.__on || typeof document === 'undefined') { c.save(); fn(c); c.restore(); return; }
    var r = OB[ad];
    if (!r) {
      var w = Math.ceil((x1 - x0) * OB_KAT), h = Math.ceil((y1 - y0) * OB_KAT), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      var g = cv.getContext('2d'); g.__on = 1; g.scale(OB_KAT, OB_KAT); g.translate(-x0, -y0); fn(g);
      r = OB[ad] = { cv: cv, a: w * h, n: 0 }; OB_ALAN += r.a;
      if (OB_ALAN > OB_SINIR) { // en uzun süredir kullanılmayanları bırak
        var l = Object.keys(OB).sort(function (a, b) { return OB[a].n - OB[b].n; });
        for (var i = 0; i < l.length && OB_ALAN > OB_SINIR * 0.7; i++) if (l[i] !== ad) { OB_ALAN -= OB[l[i]].a; OB[l[i]].cv.width = 1; delete OB[l[i]]; }
      }
    }
    r.n = ++obSay;
    c.drawImage(r.cv, x0, y0, x1 - x0, y1 - y0);
  }
  function yuvarlakDik(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  // yumuşak kenarlı gölge / ışık (önbellek resmi, yalnız boyutlanır)
  function yumusak(c, x, y, rx, ry, renk, a) {
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(rx / 50, ry / 50);
    onb(c, 'yum' + renk, -50, -50, 50, 50, function (g) {
      var q = g.createRadialGradient(0, 0, 0, 0, 0, 50); q.addColorStop(0, 'rgba(' + renk + ',1)'); q.addColorStop(0.45, 'rgba(' + renk + ',0.62)'); q.addColorStop(0.75, 'rgba(' + renk + ',0.18)'); q.addColorStop(1, 'rgba(' + renk + ',0)');
      g.fillStyle = q; g.fillRect(-50, -50, 100, 100);
    });
    c.restore();
  }
  function golge(c, x, y, rx, ry, a) { yumusak(c, x, y, rx * 1.28, ry * 1.5, '38,18,4', Math.min(1, (a || 0.22) * 2)); }
  function golgeli(c, dx, dy, bulanik, fn) { // yalnız önbellek içinde: şeklin yumuşak düşen gölgesi
    c.save(); c.shadowColor = 'rgba(38,18,4,0.42)'; c.shadowBlur = bulanik * OB_KAT; c.shadowOffsetX = dx * OB_KAT; c.shadowOffsetY = dy * OB_KAT; fn(); c.restore();
  }
  function ahsapDolgu(c, y0, h, koyu) {
    var g = c.createLinearGradient(0, y0, 0, y0 + h);
    if (koyu) { g.addColorStop(0, '#d2914d'); g.addColorStop(0.45, '#ab6a31'); g.addColorStop(1, '#74411a'); }
    else { g.addColorStop(0, '#fbd896'); g.addColorStop(0.4, '#e6ad60'); g.addColorStop(1, '#b06c30'); }
    return g;
  }
  function pirincDolgu(c, x0, y0, x1, y1) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#ffe9a0'); g.addColorStop(0.18, '#fffbe0'); g.addColorStop(0.34, '#f5cb5c'); g.addColorStop(0.66, '#c88f2a'); g.addColorStop(0.9, '#8a5a16'); g.addColorStop(1, '#b98434');
    return g;
  }
  function bakirDolgu(c, x0, y0, x1, y1) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#f7b483'); g.addColorStop(0.16, '#ffe6cf'); g.addColorStop(0.34, '#eb9356'); g.addColorStop(0.72, '#b35827'); g.addColorStop(0.92, '#743413'); g.addColorStop(1, '#a3572c');
    return g;
  }
  function celikDolgu(c, x0, y0, x1, y1) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#d5dde4'); g.addColorStop(0.2, '#ffffff'); g.addColorStop(0.45, '#b9c3cd'); g.addColorStop(0.82, '#6c7884'); g.addColorStop(1, '#8f9aa5');
    return g;
  }
  var EM = { // emaye renkleri: ışık, ana, koyu
    kirmizi: ['#ff9d84', '#e6432d', '#99200f'], mavi: ['#92d4ff', '#2f88da', '#174b85'], turkuaz: ['#93f0e2', '#1fab9c', '#0c5b56'], sari: ['#fff0a6', '#f6b926', '#b0720b'],
    yesil: ['#b4ef9c', '#45b45c', '#1d6e37'], mor: ['#dcbcff', '#9a5bd4', '#57298c'], krem: ['#fffdf6', '#f8e8c6', '#cfa96c'], turuncu: ['#ffcf97', '#f08431', '#a34a0f'], pembe: ['#ffd3e2', '#f4719f', '#a63463']
  };
  function emaye(c, x0, y0, x1, y1, ad) {
    var e = EM[ad] || EM.kirmizi, g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, e[0]); g.addColorStop(0.3, e[1]); g.addColorStop(0.72, e[1]); g.addColorStop(1, e[2]); return g;
  }
  function kontur(c, k) { c.lineWidth = k || 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke(); }
  // damar: kırpılmış alanda akan ince çizgiler + budak
  function damar(c, x, y, w, h, tohum, koyu) {
    var R = MF.rnd(tohum), n = Math.max(3, Math.round(h / 3.6)), budak = w > 90 ? { x: x + w * (0.18 + R() * 0.64), y: y + h * (0.35 + R() * 0.3), g: 10 + R() * 5 } : null;
    c.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var yy = y + h * (i + 0.5) / n + (R() - 0.5) * 2, a = 0.6 + R() * 1.5, f = 0.012 + R() * 0.02, ph = R() * 6, bas = x + (R() < 0.35 ? R() * w * 0.35 : 0), son = x + w - (R() < 0.35 ? R() * w * 0.35 : 0);
      c.lineWidth = 0.7 + R() * 1.1; c.strokeStyle = (koyu ? 'rgba(62,28,6,' : 'rgba(128,66,18,') + (0.2 + R() * 0.26).toFixed(2) + ')';
      c.beginPath();
      for (var xx = bas; xx <= son; xx += 6) {
        var v = yy + Math.sin(xx * f + ph) * a;
        if (budak) { var q = (xx - budak.x) / budak.g, it = Math.exp(-q * q); v += (yy < budak.y ? -1 : 1) * it * 4.2; }
        if (xx === bas) c.moveTo(xx, v); else c.lineTo(xx, v);
      }
      c.stroke();
    }
    if (budak) {
      c.beginPath(); c.ellipse(budak.x, budak.y, 5.5, Math.min(3.4, h * 0.17), 0.1, 0, TAU); c.fillStyle = koyu ? 'rgba(70,32,8,0.6)' : 'rgba(142,78,28,0.62)'; c.fill();
      c.beginPath(); c.ellipse(budak.x, budak.y, 2.6, Math.min(1.7, h * 0.08), 0.1, 0, TAU); c.fillStyle = 'rgba(70,32,8,0.6)'; c.fill();
    }
  }
  // ahşap tahta (yerel koordinat: ortada, w×h)
  function tahta(c, w, h, tohum, koyu, golgesiz) {
    var t = (tohum >>> 0) % 5, x = -w / 2, y = -h / 2, r = Math.min(9, h / 2);
    onb(c, 'thta' + w.toFixed(1) + '_' + h + '_' + t + (koyu ? 'k' : 'a') + (golgesiz ? 'g' : ''), x - 16, y - 14, x + w + 22, y + h + 26, function (g) {
      yuvarlakDik(g, x, y, w, h, r); g.fillStyle = ahsapDolgu(g, y, h, koyu);
      if (golgesiz) g.fill(); else golgeli(g, 4, 7, 6, function () { g.fill(); });
      g.save(); yuvarlakDik(g, x, y, w, h, r); g.clip();
      damar(g, x, y, w, h, t * 97 + 13 + Math.round(w), koyu);
      // uçlarda hafif koyuluk, üstte ışık şeridi, altta gölge
      var u = g.createLinearGradient(x, 0, x + w, 0), kn = Math.min(0.2, 12 / w); u.addColorStop(0, 'rgba(70,32,8,0.4)'); u.addColorStop(kn, 'rgba(70,32,8,0)'); u.addColorStop(1 - kn, 'rgba(70,32,8,0)'); u.addColorStop(1, 'rgba(70,32,8,0.45)');
      g.fillStyle = u; g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(255,248,222,0.62)'; yuvarlakDik(g, x + 5, y + 2.6, w - 10, Math.max(1.8, h * 0.1), 2); g.fill();
      g.fillStyle = 'rgba(255,248,222,0.2)'; g.fillRect(x, y + 2, w, h * 0.3);
      g.fillStyle = 'rgba(60,26,6,0.22)'; g.fillRect(x, y + h * 0.8, w, h * 0.2);
      g.restore();
      yuvarlakDik(g, x, y, w, h, r); kontur(g, 4);
    });
  }
  function vida(c, x, y, r) {
    c.save(); c.translate(x, y);
    onb(c, 'vida' + r, -r - 3, -r - 3, r + 3, r + 3.5, function (g) {
      g.beginPath(); g.arc(0.4, 1, r + 1.2, 0, TAU); g.fillStyle = 'rgba(38,18,4,0.35)'; g.fill();
      g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = pirincDolgu(g, -r, -r, r, r); g.fill(); g.lineWidth = 1.7; g.strokeStyle = KONTUR; g.stroke();
      g.beginPath(); g.moveTo(-r * 0.58, r * 0.3); g.lineTo(r * 0.58, -r * 0.3); g.lineWidth = Math.max(1.1, r * 0.34); g.lineCap = 'round'; g.strokeStyle = 'rgba(82,46,8,0.9)'; g.stroke();
      g.beginPath(); g.arc(-r * 0.34, -r * 0.42, r * 0.2, 0, TAU); g.fillStyle = 'rgba(255,255,240,0.95)'; g.fill();
    });
    c.restore();
  }
  // pirinç levha: yuvarlak köşeli, konturlu, parlak üst çizgili
  function levha(c, x, y, w, h, r, dik, k) {
    yuvarlakDik(c, x, y, w, h, r); c.fillStyle = dik ? pirincDolgu(c, x, 0, x + w, 0) : pirincDolgu(c, 0, y, 0, y + h); c.fill(); kontur(c, k || 3);
  }
  function parlak(c, x, y, w, h, a) { c.fillStyle = 'rgba(255,255,255,' + (a || 0.55) + ')'; yuvarlakDik(c, x, y, w, h, Math.min(w, h) / 2); c.fill(); }
  function yildizYolu(c, x, y, r, ic, aci) {
    c.beginPath();
    for (var k = 0; k < 10; k++) { var a = (aci || 0) - Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * (ic || 0.5) : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  // cilalı küçük yıldız (önbellekten; renk: EM adı)
  function yildizR(c, x, y, r, renk, aci) {
    c.save(); c.translate(x, y); if (aci) c.rotate(aci); c.scale(r / 20, r / 20);
    onb(c, 'yldz' + renk, -26, -26, 26, 26, function (g) {
      var e = EM[renk] || EM.sari;
      yildizYolu(g, 0, 0, 20, 0.52); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.stroke();
      var q = g.createLinearGradient(-8, -18, 8, 18); q.addColorStop(0, e[0]); q.addColorStop(0.5, e[1]); q.addColorStop(1, e[2]);
      g.fillStyle = q; g.fill(); g.lineWidth = 1.4; g.strokeStyle = e[0]; yildizYolu(g, 0, -0.5, 15.5, 0.54); g.stroke();
      g.beginPath(); g.ellipse(-5, -6, 4.6, 2.4, -0.7, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
    });
    c.restore();
  }
  // emaye/çelik küre: yüzey deseni topla döner, ışık ve gölge yerinde kalır
  function kure(c, x, y, r, aci, renk, metal) {
    c.save(); c.translate(x, y);
    var ad = r + (metal ? 'metal' : renk), D = r + 5;
    c.save(); c.rotate(aci || 0);
    onb(c, 'kureA' + ad, -D, -D, D, D, function (g) {
      g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
      if (metal) {
        g.fillStyle = '#a4b1be'; g.fillRect(-r, -r, 2 * r, 2 * r);
        g.fillStyle = '#3f78c4'; g.fillRect(-r, -r * 0.2, 2 * r, r * 0.4); g.fillStyle = '#eaf2fa'; g.fillRect(-r, -r * 0.27, 2 * r, r * 0.07); g.fillRect(-r, r * 0.2, 2 * r, r * 0.07);
        g.beginPath(); g.arc(0, 0, r * 0.34, 0, TAU); g.fillStyle = '#eef4fa'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#33475c'; g.stroke();
        g.beginPath(); g.arc(0, 0, r * 0.19, 0, TAU); g.fillStyle = '#3f78c4'; g.fill();
        for (var k = 0; k < 6; k++) { var a = k * TAU / 6 + 0.52; g.beginPath(); g.arc(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.055, 0, TAU); g.fillStyle = '#5d6c7b'; g.fill(); }
      } else {
        g.fillStyle = renk; g.fillRect(-r, -r, 2 * r, 2 * r);
        // krem kuşak: ortada geniş, iki yanında ince altın şerit
        g.beginPath(); g.ellipse(0, 0, r * 1.02, r * 0.3, 0, 0, TAU); g.fillStyle = '#d39a2b'; g.fill();
        g.beginPath(); g.ellipse(0, 0, r * 1.02, r * 0.24, 0, 0, TAU); g.fillStyle = '#fff4dc'; g.fill();
        g.fillStyle = '#d39a2b'; [-1, 1].forEach(function (s) { g.beginPath(); g.arc(s * r * 0.66, 0, r * 0.06, 0, TAU); g.fill(); g.beginPath(); g.arc(0, s * r * 0.7, r * 0.09, 0, TAU); g.fill(); });
        g.beginPath(); g.arc(0, 0, r * 0.4, 0, TAU); g.fillStyle = '#fff4dc'; g.fill(); g.lineWidth = r * 0.06; g.strokeStyle = '#d39a2b'; g.stroke();
        yildizYolu(g, 0, 0, r * 0.3, 0.5); g.fillStyle = renk; g.fill();
      }
    });
    c.restore();
    onb(c, 'kureB' + r + (metal ? 'm' : ''), -D, -D, D, D, function (g) {
      g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
      var q = g.createRadialGradient(-r * 0.34, -r * 0.42, r * 0.12, -r * 0.08, -r * 0.1, r * 1.12), kk = metal ? '20,30,44' : '58,10,6';
      q.addColorStop(0, 'rgba(255,255,255,' + (metal ? 0.75 : 0.34) + ')'); q.addColorStop(0.32, 'rgba(255,255,255,0)'); q.addColorStop(0.62, 'rgba(' + kk + ',0.1)'); q.addColorStop(0.92, 'rgba(' + kk + ',0.6)'); q.addColorStop(1, 'rgba(' + kk + ',0.72)');
      g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r);
      // alttan yansıyan sıcak ışık
      g.beginPath(); g.arc(0, 0, r * 0.88, 0.35, 1.45); g.lineWidth = r * 0.09; g.lineCap = 'round'; g.strokeStyle = metal ? 'rgba(190,220,255,0.5)' : 'rgba(255,196,140,0.5)'; g.stroke();
      // cam gibi parıltı: büyük yumuşak + keskin küçük
      g.save(); g.translate(-r * 0.36, -r * 0.46); g.rotate(-0.62); var p = g.createLinearGradient(0, -r * 0.2, 0, r * 0.2); p.addColorStop(0, 'rgba(255,255,255,0.98)'); p.addColorStop(1, 'rgba(255,255,255,0.25)');
      g.beginPath(); g.ellipse(0, 0, r * 0.32, r * 0.17, 0, 0, TAU); g.fillStyle = p; g.fill(); g.restore();
      g.beginPath(); g.arc(-r * 0.7, -r * 0.06, r * 0.055, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
      g.restore();
      g.beginPath(); g.arc(0, 0, r, 0, TAU); kontur(g, Math.max(3, r * 0.125));
    });
    c.restore();
  }
  // küçük kelebek (zamanla kanat çırpar; yüz yok)
  function kelebek(c, x, y, r, renk, z, yon) {
    var e = EM[renk] || EM.pembe, f = 0.3 + 0.7 * Math.abs(Math.sin(z * 7));
    c.save(); c.translate(x, y); c.rotate(yon || 0); c.lineJoin = 'round';
    [-1, 1].forEach(function (s) {
      c.save(); c.scale(s * f, 1);
      c.beginPath(); c.moveTo(0, r * 0.05); c.bezierCurveTo(r * 0.2, -r * 1.0, r * 1.25, -r * 1.05, r * 1.05, -r * 0.3); c.bezierCurveTo(r * 0.95, 0, r * 0.5, r * 0.12, 0, r * 0.05); c.closePath(); c.fillStyle = e[1]; c.fill(); c.lineWidth = r * 0.14; c.strokeStyle = KONTUR; c.stroke();
      c.beginPath(); c.moveTo(0, r * 0.05); c.bezierCurveTo(r * 0.5, r * 0.1, r * 0.95, r * 0.3, r * 0.68, r * 0.74); c.bezierCurveTo(r * 0.45, r * 0.95, r * 0.12, r * 0.6, 0, r * 0.05); c.closePath(); c.fillStyle = e[0]; c.fill(); c.stroke();
      c.beginPath(); c.arc(r * 0.68, -r * 0.5, r * 0.15, 0, TAU); c.fillStyle = '#fffaf0'; c.fill();
      c.restore();
    });
    c.beginPath(); c.moveTo(0, -r * 0.5); c.lineTo(0, r * 0.55); c.lineCap = 'round'; c.lineWidth = r * 0.2; c.strokeStyle = KONTUR; c.stroke();
    c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(0, -r * 0.5); c.quadraticCurveTo(-r * 0.1, -r * 0.85, -r * 0.34, -r * 0.92); c.moveTo(0, -r * 0.5); c.quadraticCurveTo(r * 0.1, -r * 0.85, r * 0.34, -r * 0.92); c.stroke();
    c.restore();
  }
  function disli(c, x, y, r, dis, aci, renk) {
    c.save(); c.translate(x, y); c.rotate(aci || 0);
    onb(c, 'disli' + r + '_' + dis + (renk || ''), -r - 4, -r - 4, r + 4, r + 4, function (g) {
      g.beginPath();
      for (var i = 0; i < dis; i++) { var a = i * TAU / dis, b = TAU / dis; g.arc(0, 0, r * 0.76, a, a + b * 0.42); g.lineTo(Math.cos(a + b * 0.54) * r, Math.sin(a + b * 0.54) * r); g.lineTo(Math.cos(a + b * 0.88) * r, Math.sin(a + b * 0.88) * r); }
      g.closePath(); g.fillStyle = renk ? emaye(g, -r, -r, r, r, renk) : pirincDolgu(g, -r, -r, r, r); g.fill(); kontur(g, Math.max(2, r * 0.16));
      g.beginPath(); g.arc(0, 0, r * 0.52, 0, TAU); g.lineWidth = r * 0.08; g.strokeStyle = 'rgba(90,50,8,0.55)'; g.stroke();
      g.beginPath(); g.arc(0, 0, r * 0.26, 0, TAU); g.fillStyle = '#5a3a14'; g.fill(); g.lineWidth = r * 0.09; g.strokeStyle = '#ffe9a0'; g.stroke();
    });
    c.restore();
  }
  PARCA.BOYA = { KONTUR: KONTUR, onb: onb, yuvarlakDik: yuvarlakDik, golge: golge, golgeli: golgeli, yumusak: yumusak, ahsapDolgu: ahsapDolgu, pirincDolgu: pirincDolgu, bakirDolgu: bakirDolgu, celikDolgu: celikDolgu,
    emaye: emaye, EM: EM, kontur: kontur, damar: damar, tahta: tahta, vida: vida, levha: levha, parlak: parlak, yildiz: yildizR, yildizYolu: yildizYolu, kure: kure, kelebek: kelebek, disli: disli };
  function nota(c, renk) {
    onb(c, 'nota' + renk, -16, -26, 24, 18, function (g) {
      function yol() { g.beginPath(); g.ellipse(-3, 7, 7.5, 5.6, -0.35, 0, TAU); g.moveTo(4, 6); g.lineTo(4, -18); g.quadraticCurveTo(8, -9, 15, -7); }
      g.lineCap = 'round'; g.lineJoin = 'round'; yol(); g.lineWidth = 8; g.strokeStyle = KONTUR; g.stroke(); yol(); g.lineWidth = 3.4; g.strokeStyle = EM[renk][1]; g.stroke();
      g.beginPath(); g.ellipse(-3, 7, 7.5, 5.6, -0.35, 0, TAU); g.fillStyle = EM[renk][1]; g.fill(); g.beginPath(); g.ellipse(-5, 5, 2, 1.3, -0.35, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
    });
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
      golge(c, k.x + 4, k.y + r * 0.98, r * 0.86, r * 0.2, 0.24);
      kure(c, k.x, k.y, r, k.a, renk, false);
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
      var w = (p.ozellik && p.ozellik.w) || 300, a = rampaAci(p), t = (hashId(p.id) + 7) % 5, yn = a >= 0 ? 1 : -1;
      c.save(); c.translate(p.x, p.y); c.rotate(a);
      onb(c, 'rampa' + w + '_' + t + yn, -w / 2 - 14, -28, w / 2 + 20, 40, function (g) {
        tahta(g, w, 24, t);
        // yanık işlenmiş yön izleri (aşağı doğru)
        g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = 'rgba(110,52,12,0.55)';
        var n = Math.max(1, Math.round(w / 95));
        for (var i = 0; i < n; i++) { var xx = (i + 0.5) / n * (w - 90) - (w - 90) / 2; for (var j = 0; j < 2; j++) { var x2 = xx + (j * 9 - 4) * yn; g.beginPath(); g.moveTo(x2 - 4 * yn, -5); g.lineTo(x2 + 2 * yn, 0.5); g.lineTo(x2 - 4 * yn, 6); g.stroke(); } }
        // emaye uçluklar + pirinç bilezik
        [-1, 1].forEach(function (s) {
          g.save(); g.scale(s, 1);
          g.beginPath(); g.moveTo(w / 2 - 25, -12); g.lineTo(w / 2 - 8, -12); g.quadraticCurveTo(w / 2, -12, w / 2, -4); g.lineTo(w / 2, 4); g.quadraticCurveTo(w / 2, 12, w / 2 - 8, 12); g.lineTo(w / 2 - 25, 12); g.closePath();
          g.fillStyle = emaye(g, 0, -12, 0, 12, 'turkuaz'); g.fill(); kontur(g, 3.6); parlak(g, w / 2 - 22, -8.5, 16, 3, 0.7);
          levha(g, w / 2 - 31, -13, 8, 26, 3, true, 2.6); g.restore();
          vida(g, s * (w / 2 - 12), 1.5, 4);
        });
      });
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
      var w = (p.ozellik && p.ozellik.w) || 260, t = (hashId(p.id) + 3) % 5;
      var dk = Math.abs(Math.sin(p.aci || 0)) > 0.7, yer = dk ? [] : w < 130 ? [0] : [-w * 0.3, w * 0.3]; // dik duran raf (duvar) dirseksiz; kısa rafta tek dirsek
      c.save(); c.translate(p.x, p.y); c.rotate((p.aci || 0) * ayna(p));
      onb(c, 'raf' + w + '_' + t + (dk ? 'd' : ''), -w / 2 - 14, -26, w / 2 + 20, 60, function (g) {
        // kıvrımlı pirinç dirsekler
        yer.forEach(function (dx, i) {
          g.save(); g.translate(dx, 0); if (i) g.scale(-1, 1);
          golgeli(g, 3, 5, 4, function () { levha(g, -7, 8, 13, 36, 4, true, 2.8); });
          g.beginPath(); g.moveTo(4, 38); g.bezierCurveTo(24, 36, 34, 26, 31, 14); g.lineCap = 'round'; g.lineWidth = 8; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 3.8; g.strokeStyle = '#eebf4e'; g.stroke();
          g.beginPath(); g.arc(12, 24, 6, 0.3, 5.2); g.lineWidth = 6.5; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 2.8; g.strokeStyle = '#f7d77e'; g.stroke();
          g.restore(); vida(g, dx + (i ? 0.5 : -0.5), 36, 3.4);
        });
        tahta(g, w, 22, t, true);
        // ön yüzde ince pirinç çıta
        yuvarlakDik(g, -w / 2 + 14, 1.5, w - 28, 4.4, 2); g.fillStyle = pirincDolgu(g, 0, 1.5, 0, 6); g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(59,35,18,0.85)'; g.stroke();
        vida(g, -w / 2 + 9, 3.6, 3); vida(g, w / 2 - 9, 3.6, 3);
        if (dk) [-w / 2 + Math.min(26, w * 0.24), w / 2 - Math.min(26, w * 0.24)].forEach(function (x) { levha(g, x - 5, -12, 10, 24, 3, true, 2.8); });
      });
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
      var k = konum(p), no = ((p.ozellik && p.ozellik.renkNo != null) ? p.ozellik.renkNo : hashId(p.id)) % 5, rk = ['kirmizi', 'mavi', 'sari', 'yesil', 'mor'][no];
      c.save(); c.translate(k.x, k.y); c.rotate(k.a);
      onb(c, 'domino' + no, -22, -66, 28, 74, function (g) {
        yuvarlakDik(g, -11, -55, 22, 110, 6); g.fillStyle = emaye(g, -11, 0, 11, 0, rk); golgeli(g, 4, 5, 5, function () { g.fill(); });
        // krem kakma iki göz + pirinç çizgi
        [[-46, 38], [8, 38]].forEach(function (q) { yuvarlakDik(g, -6.5, q[0], 13, q[1], 4.5); g.fillStyle = '#fff6e2'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = EM[rk][2]; g.stroke(); });
        g.fillStyle = EM[rk][2];
        var ust = 1 + no % 3, alt = 3 - no % 3;
        function nokta(cy, n) { var d = n === 1 ? [0] : n === 2 ? [-8, 8] : [-11, 0, 11]; d.forEach(function (o) { g.beginPath(); g.arc(0, cy + o, 3.5, 0, TAU); g.fill(); }); }
        nokta(-27, ust); nokta(27, alt);
        g.fillStyle = pirincDolgu(g, -8, 0, 8, 0); g.fillRect(-9, -2.2, 18, 4.4); g.lineWidth = 1.2; g.strokeStyle = 'rgba(59,35,18,0.8)'; g.strokeRect(-9, -2.2, 18, 4.4);
        parlak(g, -9, -51, 2.6, 102, 0.75);
        yuvarlakDik(g, -11, -55, 22, 110, 6); kontur(g, 3.6);
      });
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
        c.lineWidth = 4.8; c.strokeStyle = bakirDolgu(c, -34, 0, 34, 0); c.stroke();
        c.beginPath(); c.ellipse(0, yk(k2) - 1, 34, 6, 0, 1.5, 2.5); c.lineWidth = 1.7; c.strokeStyle = 'rgba(255,248,230,0.95)'; c.stroke();
      }
      // üst plaka: kırmızı minder
      var py = -27 + sik * 9;
      c.translate(0, py);
      onb(c, 'yayMinder', -70, -18, 74, 24, function (g) {
        yuvarlakDik(g, -60, -8, 120, 16, 8); g.fillStyle = emaye(g, 0, -8, 0, 9, 'kirmizi'); golgeli(g, 2, 5, 4, function () { g.fill(); });
        g.save(); g.clip(); g.fillStyle = 'rgba(255,246,226,0.95)'; for (var q = -3; q <= 3; q++) { g.beginPath(); g.moveTo(q * 17 - 2, -9); g.lineTo(q * 17 + 5, -9); g.lineTo(q * 17 + 1, 9); g.lineTo(q * 17 - 6, 9); g.closePath(); g.fill(); } g.fillStyle = 'rgba(90,20,8,0.2)'; g.fillRect(-60, 3, 120, 6); g.restore();
        parlak(g, -50, -5.6, 100, 3, 0.7); yuvarlakDik(g, -60, -8, 120, 16, 8); kontur(g, 4);
        [-1, 1].forEach(function (s) { levha(g, s * 51 - 5, -9, 10, 18, 3, true, 2.6); });
      });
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
      var g0 = govdeGoster(p), a = g0 ? g0.angle : kaldiracAci(p), kw = (p.ozellik && p.ozellik.w) || 340, t = (hashId(p.id) + 5) % 5;
      c.save(); c.translate(p.x, p.y);
      golge(c, 4, 72, 60, 9, 0.26);
      onb(c, 'kalAyak', -52, -16, 56, 84, function (g) {
        g.beginPath(); g.moveTo(-7, -2); g.quadraticCurveTo(0, -10, 7, -2); g.lineTo(37, 62); g.quadraticCurveTo(39, 70, 31, 70); g.lineTo(-31, 70); g.quadraticCurveTo(-39, 70, -37, 62); g.closePath();
        g.fillStyle = emaye(g, -30, 10, 34, 60, 'turkuaz'); golgeli(g, 4, 4, 5, function () { g.fill(); }); kontur(g, 4);
        g.beginPath(); g.moveTo(-3, 12); g.lineTo(-24, 58); g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,0.45)'; g.stroke();
        levha(g, -37, 58, 74, 12, 4, false, 3); vida(g, -27, 64, 3); vida(g, 27, 64, 3);
      });
      disli(c, 0, 38, 14, 9, -a * 3);
      c.save(); c.rotate(a);
      onb(c, 'kalTahta' + kw + '_' + t, -kw / 2 - 14, -24, kw / 2 + 20, 36, function (g) {
        tahta(g, kw, 20, t);
        [-1, 1].forEach(function (s) { // boyalı uçlar: çocuğun gözü oturma yerlerini bulsun
          g.save(); g.scale(s, 1);
          g.beginPath(); g.moveTo(kw / 2 - 46, -10); g.lineTo(kw / 2 - 7, -10); g.quadraticCurveTo(kw / 2, -10, kw / 2, -3); g.lineTo(kw / 2, 3); g.quadraticCurveTo(kw / 2, 10, kw / 2 - 7, 10); g.lineTo(kw / 2 - 46, 10); g.closePath();
          g.fillStyle = emaye(g, 0, -10, 0, 10, 'kirmizi'); g.fill();
          g.save(); g.clip(); g.fillStyle = 'rgba(255,246,226,0.95)'; [16, 34].forEach(function (o) { g.beginPath(); g.moveTo(kw / 2 - o, -11); g.lineTo(kw / 2 - o - 7, -11); g.lineTo(kw / 2 - o - 12, 11); g.lineTo(kw / 2 - o - 5, 11); g.closePath(); g.fill(); }); g.restore();
          parlak(g, kw / 2 - 42, -7.4, 36, 2.6, 0.65); kontur(g, 0.01);
          g.beginPath(); g.moveTo(kw / 2 - 46, -10); g.lineTo(kw / 2 - 7, -10); g.quadraticCurveTo(kw / 2, -10, kw / 2, -3); g.lineTo(kw / 2, 3); g.quadraticCurveTo(kw / 2, 10, kw / 2 - 7, 10); g.lineTo(kw / 2 - 46, 10); g.closePath(); kontur(g, 3.6); g.restore();
        });
      });
      c.restore();
      onb(c, 'kalPim', -16, -16, 17, 18, function (g) {
        g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fillStyle = pirincDolgu(g, -11, -11, 11, 11); golgeli(g, 1, 2, 2, function () { g.fill(); }); kontur(g, 3);
        g.beginPath(); g.arc(0, 0, 6.4, 0, TAU); g.fillStyle = emaye(g, -5, -5, 6, 6, 'kirmizi'); g.fill(); g.lineWidth = 1.8; g.strokeStyle = KONTUR; g.stroke(); g.beginPath(); g.arc(-2, -2.4, 1.9, 0, TAU); g.fillStyle = '#fff'; g.fill();
      });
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
      var d = p.durum || {}, s = ayna(p), a = (d.devir || 0) * s, z = simdi();
      var hx = p.x + s * KW / 2, hy = p.y + KH / 2;
      golge(c, p.x + 4, p.y + KH / 2 + 4, 52, 9, 0.24 * (1 - Math.min(0.8, Math.abs(a) * 0.5)));
      c.save(); c.translate(hx, hy); c.rotate(a); c.translate(-s * KW / 2, -KH / 2);
      function yol(g) { g.beginPath(); g.moveTo(-45, -46); g.lineTo(45, -46); g.lineTo(37, 48); g.quadraticCurveTo(0, 56, -37, 48); g.closePath(); }
      // arka sap
      onb(c, 'kovaSap', -52, -96, 52, -30, function (g) {
        g.beginPath(); g.moveTo(-41, -40); g.bezierCurveTo(-41, -98, 41, -98, 41, -40); g.lineCap = 'round'; g.lineWidth = 8.5; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 4.4; g.strokeStyle = '#e2ad43'; g.stroke(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,250,215,0.9)'; g.stroke();
        yuvarlakDik(g, -15, -89, 30, 12, 6); g.fillStyle = emaye(g, 0, -89, 0, -77, 'kirmizi'); g.fill(); kontur(g, 3); parlak(g, -10, -86.6, 18, 2.6, 0.7);
      });
      onb(c, 'kovaGovde', -58, -60, 62, 66, function (g) {
        yol(g); g.fillStyle = emaye(g, -45, 0, 45, 0, 'mavi'); golgeli(g, 4, 5, 5, function () { g.fill(); });
        g.save(); yol(g); g.clip();
        g.fillStyle = 'rgba(255,255,255,0.96)'; g.beginPath(); g.moveTo(-50, 28); g.quadraticCurveTo(0, 37, 50, 28); g.lineTo(50, 35); g.quadraticCurveTo(0, 44, -50, 35); g.closePath(); g.fill();
        // su damlası resmi
        g.save(); g.translate(0, -3); g.beginPath(); g.moveTo(0, -23); g.bezierCurveTo(6, -10, 17, -2, 17, 8); g.bezierCurveTo(17, 24, -17, 24, -17, 8); g.bezierCurveTo(-17, -2, -6, -10, 0, -23); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(16,60,110,0.6)'; g.stroke();
        g.beginPath(); g.arc(-5, 9, 6.5, 1.7, 3.1); g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = '#7cc6f5'; g.stroke(); g.restore();
        parlak(g, -36, -36, 7, 72, 0.6); parlak(g, -26, -36, 3, 50, 0.35);
        g.fillStyle = 'rgba(8,30,64,0.2)'; g.fillRect(-50, -46, 100, 12);
        g.restore(); yol(g); kontur(g, 4);
      });
      // ağız: koyu iç, su yüzeyi, pirinç kenar
      var N = (p.ozellik && p.ozellik.damla) || 12, kalan = 1 - (d.dokuldu || 0) / N;
      c.beginPath(); c.ellipse(0, -46, 45, 9, 0, 0, TAU); c.fillStyle = '#143e6d'; c.fill();
      if (kalan > 0.02) {
        c.save(); c.beginPath(); c.ellipse(0, -46, 43, 8, 0, 0, TAU); c.clip();
        c.beginPath(); c.ellipse(0, -44 + (1 - kalan) * 10, 42, 7, 0, 0, TAU); c.fillStyle = '#6fd0ff'; c.fill();
        c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(Math.sin(z * 1.4) * 5 - 8, -45 + (1 - kalan) * 10, 16, 2.6, 0, 3.4, 5.9); c.stroke(); c.restore();
      }
      c.beginPath(); c.ellipse(0, -46, 46, 9.5, 0, 0, TAU); c.lineWidth = 7.5; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 3.8; c.strokeStyle = '#f0c35a'; c.stroke();
      c.beginPath(); c.ellipse(0, -46, 46, 9.5, 0, 0.6, 2.2); c.lineWidth = 1.6; c.strokeStyle = '#fffbe0'; c.stroke();
      vida(c, -43, -40, 4.2); vida(c, 43, -40, 4.2);
      c.restore();
      vida(c, hx, hy, 7);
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
      var rx = SW / 2 + 2, ry = 20, yc = -SH / 2 + 26, alt = SH / 2, inX = 12;
      golge(c, p.x + 4, p.y + SH / 2 + 3, SW * 0.52, 10, 0.28);
      if (tm >= 0) yumusak(c, p.x, p.y - 6, 150 + 6 * Math.sin(z * 2), 140, '255,222,110', Math.min(1, tm * 2) * 0.62);
      c.save(); c.translate(p.x, p.y);
      if (tm >= 0 && tm < 0.8) { var sk = 1 + Math.sin(tm / 0.8 * Math.PI) * 0.08; c.scale(sk, 2 - sk); }
      // 3/4 bakış: ağız bir elips; içi koyu, ön gövde elipsin alt yarısından aşağı (içindeki top görünür)
      onb(c, 'sepetIc', -96, -62, 96, 6, function (g) {
        g.beginPath(); g.ellipse(0, yc, rx, ry, 0, 0, TAU); var gi = g.createLinearGradient(0, yc - ry, 0, yc + ry); gi.addColorStop(0, '#3a1e0a'); gi.addColorStop(1, '#8a5424'); g.fillStyle = gi; g.fill();
        g.beginPath(); g.ellipse(0, yc, rx, ry, 0, Math.PI, 0); g.lineWidth = 13; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#c98a45'; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#8f5520'; g.setLineDash([3, 8]); g.stroke(); g.setLineDash([]);
      });
      c.translate(-p.x, -p.y);
      if (c.__sepetIc !== false) for (var ti = 0; ti < toplar.length; ti++) {
        var tp = toplar[ti], tg = tp.govdeler && tp.govdeler[0]; if (!tg || tp.durum.dId !== d.dId) continue;
        var tdx = tg.position.x - p.x, tdy = tg.position.y - p.y;
        if (Math.abs(tdx) < SW / 2 && tdy > -SH / 2 - 40 && tdy < SH / 2) { tp.durum.sepette = z; c.__sepetCiz = true; c.save(); T.top.ciz(c, tp); c.restore(); c.__sepetCiz = false; }
      }
      c.translate(p.x, p.y);
      onb(c, 'sepetOn', -104, -60, 108, 72, function (g) {
        function govde() { g.beginPath(); g.moveTo(-rx, yc); g.ellipse(0, yc, rx, ry, 0, Math.PI, 0, true); g.lineTo(rx - inX, alt - 8); g.quadraticCurveTo(rx - inX, alt, rx - inX - 10, alt); g.lineTo(-rx + inX + 10, alt); g.quadraticCurveTo(-rx + inX, alt, -rx + inX, alt - 8); g.closePath(); }
        govde(); g.fillStyle = '#8a5220'; golgeli(g, 4, 5, 5, function () { g.fill(); });
        g.save(); govde(); g.clip();
        // gerçek örgü: dikey çubukların önünden arkasından geçen bükümler
        for (var j = 0; j < 9; j++) {
          var y0 = yc + 4 + j * 11, dar = 1 - Math.max(0, (y0 - yc)) / 84 * 0.15;
          for (var i = -5; i <= 5; i++) {
            var on = (i + j) % 2 === 0, xx = i * 17 * dar, e = 17 * (1 - (xx / rx) * (xx / rx)) ; if (Math.abs(xx) > rx) continue;
            var kv = ry * Math.sqrt(Math.max(0, 1 - (xx / rx) * (xx / rx))) * (1 - j / 12);
            g.beginPath(); g.ellipse(xx, y0 + kv, on ? 10.5 * dar : 6, on ? 5.8 : 4.6, 0, 0, TAU);
            var q = g.createLinearGradient(0, y0 + kv - 6, 0, y0 + kv + 6); if (on) { q.addColorStop(0, '#ffe2a6'); q.addColorStop(0.5, '#e0a457'); q.addColorStop(1, '#a86427'); } else { q.addColorStop(0, '#b87434'); q.addColorStop(1, '#7c4517'); }
            g.fillStyle = q; g.fill(); g.lineWidth = 1.3; g.strokeStyle = 'rgba(82,38,8,0.65)'; g.stroke();
          }
        }
        var gk = g.createLinearGradient(-rx, 0, rx, 0); gk.addColorStop(0, 'rgba(60,26,6,0.5)'); gk.addColorStop(0.25, 'rgba(255,240,200,0.12)'); gk.addColorStop(0.7, 'rgba(60,26,6,0)'); gk.addColorStop(1, 'rgba(60,26,6,0.55)'); g.fillStyle = gk; g.fillRect(-rx, yc - 10, 2 * rx, SH);
        g.restore(); govde(); kontur(g, 4);
        // kareli örtü: ağızdan sarkan dilimli kenar
        function ortu() {
          g.beginPath(); g.moveTo(-rx - 3, yc); g.ellipse(0, yc, rx + 3, ry + 2, 0, Math.PI, 0, true);
          var n = 8; for (var q2 = n; q2 >= 1; q2--) { var a1 = q2 / n, a0 = (q2 - 1) / n, X1 = -Math.cos(a1 * Math.PI) * (rx + 3), X0 = -Math.cos(a0 * Math.PI) * (rx + 3), Y0 = yc + Math.sin(a0 * Math.PI) * (ry + 2) + 11, Y1 = yc + Math.sin(a1 * Math.PI) * (ry + 2) + 11; if (q2 === n) g.lineTo(X1, Y1); g.quadraticCurveTo((X0 + X1) / 2, (Y0 + Y1) / 2 + 15, X0, Y0); }
          g.closePath();
        }
        ortu(); g.fillStyle = '#fffaf0'; golgeli(g, 1, 4, 4, function () { g.fill(); });
        g.save(); ortu(); g.clip(); g.fillStyle = 'rgba(226,58,40,0.55)';
        for (var v = -84; v < 90; v += 16) g.fillRect(v, yc - 24, 8, 70);
        for (v = 0; v < 6; v++) { g.beginPath(); g.ellipse(0, yc + v * 16 - 14, rx + 6, ry + 4, 0, 0, Math.PI); g.lineWidth = 7; g.strokeStyle = 'rgba(226,58,40,0.5)'; g.stroke(); }
        g.restore(); ortu(); kontur(g, 3.4);
        // burgu kenar
        g.beginPath(); g.ellipse(0, yc, rx, ry, 0, 0, Math.PI); g.lineCap = 'butt'; g.lineWidth = 14; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#eab767'; g.stroke(); g.setLineDash([4, 8]); g.strokeStyle = '#b06c2c'; g.stroke(); g.setLineDash([]);
        g.beginPath(); g.ellipse(0, yc - 2.4, rx - 1, ry, 0, 0.25, Math.PI - 0.25); g.lineWidth = 1.8; g.strokeStyle = 'rgba(255,250,225,0.85)'; g.stroke();
        [-1, 1].forEach(function (sg) { g.beginPath(); g.ellipse(sg * (rx + 3), yc + 15, 7, 12, 0, 0, TAU); g.lineWidth = 7.5; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 3.8; g.strokeStyle = '#d99a4d'; g.stroke(); });
      });
      // pirinç madalyon: gerçekleşince yıldızı parlar
      c.save(); c.translate(0, alt - 25);
      onb(c, 'sepetMadalya', -24, -24, 26, 28, function (g) { g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fillStyle = pirincDolgu(g, -15, -15, 15, 15); golgeli(g, 1, 3, 3, function () { g.fill(); }); kontur(g, 3.2); g.beginPath(); g.arc(0, 0, 12.4, 0, TAU); g.fillStyle = emaye(g, -9, -10, 9, 12, 'kirmizi'); g.fill(); g.lineWidth = 1.6; g.strokeStyle = KONTUR; g.stroke(); });
      if (d.tamam) yumusak(c, 0, 0, 30, 30, '255,236,140', 0.8);
      yildizR(c, 0, 0, 9 + (d.tamam ? 1.6 : 0), d.tamam ? 'sari' : 'krem', d.tamam ? Math.sin(z * 1.6) * 0.2 : 0);
      c.restore();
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
      var sal = dz < 2.8 ? Math.sin(dz * 10) * 0.4 * Math.exp(-dz * 1.3) * (d.yon || 1) : Math.sin(z * 0.9 + p.x) * 0.012;
      // çalınca halka halka yayılan ışık (dört dalga; yumuşakça söner)
      if (dz < 2.6) {
        c.save();
        yumusak(c, p.x, p.y + 14, 130, 130, '255,224,120', 0.6 * Math.max(0, 1 - dz / 2.6));
        for (var k0 = 0; k0 < 4; k0++) {
          var t0 = (dz - k0 * 0.34) / 1.5; if (t0 <= 0 || t0 >= 1) continue;
          var r0 = 46 + (1 - Math.pow(1 - t0, 2)) * 125;
          c.globalAlpha = (1 - t0) * 0.85; c.beginPath(); c.arc(p.x, p.y + 14, r0, 0, TAU); c.lineWidth = 9 * (1 - t0) + 3; c.strokeStyle = 'rgba(196,130,24,0.5)'; c.stroke(); c.lineWidth = 5 * (1 - t0) + 1.6; c.strokeStyle = k0 % 2 ? '#fff4c0' : '#ffd34d'; c.stroke();
        }
        c.restore();
      }
      // tavandan inen zincir + pirinç askı (asılı olduğu belli olsun)
      var zL = (p.ozellik && p.ozellik.zincir != null) ? p.ozellik.zincir : 110;
      if (zL > 0) {
        var ust = p.y - 62 - zL;
        c.save(); c.translate(p.x, ust);
        onb(c, 'zilZincir' + zL, -32, -18, 34, zL + 14, function (g) {
          for (var hz = 0; hz < zL; hz += 16) {
            var dik2 = (hz / 16) % 2 === 0;
            g.beginPath(); g.ellipse(0, hz + 8, dik2 ? 5.4 : 2, 9.5, 0, 0, TAU);
            g.lineWidth = 5.4; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 2.6; g.strokeStyle = '#e8b84c'; g.stroke();
          }
          golgeli(g, 2, 3, 3, function () { levha(g, -23, -10, 46, 13, 5, false, 3); }); vida(g, -14, -3.5, 2.8); vida(g, 14, -3.5, 2.8);
        });
        c.restore();
      }
      c.save(); c.translate(p.x, p.y - 62);
      c.save(); c.translate(0, 7); tahta(c, 62, 15, 3, true); c.restore(); vida(c, -22, 7.5, 3.5); vida(c, 22, 7.5, 3.5);
      c.rotate(sal);
      // tokmak çanın arkasından sallanır
      c.save(); c.translate(-sal * 44, 90); onb(c, 'zilTokmak', -14, -14, 15, 16, function (g) { g.beginPath(); g.arc(0, 0, 10.5, 0, TAU); g.fillStyle = bakirDolgu(g, -9, -9, 9, 10); g.fill(); kontur(g, 3); }); c.restore();
      onb(c, 'zilCan', -66, 4, 70, 106, function (g) {
        g.beginPath(); g.arc(0, 18, 8, 0, TAU); g.lineWidth = 7.5; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 3.8; g.strokeStyle = '#eec055'; g.stroke();
        g.translate(0, 80);
        function yol() { g.beginPath(); g.moveTo(-51, 5); g.quadraticCurveTo(-50, -3, -40, -9); g.bezierCurveTo(-31, -20, -34, -56, -10, -57); g.lineTo(10, -57); g.bezierCurveTo(34, -56, 31, -20, 40, -9); g.quadraticCurveTo(50, -3, 51, 5); g.quadraticCurveTo(0, 14, -51, 5); g.closePath(); }
        yol(); var gp = g.createLinearGradient(-46, 0, 46, 0); gp.addColorStop(0, '#a86d16'); gp.addColorStop(0.2, '#f3c14a'); gp.addColorStop(0.33, '#fff8d2'); gp.addColorStop(0.46, '#ffd766'); gp.addColorStop(0.75, '#d0932a'); gp.addColorStop(1, '#7c4c0d');
        g.fillStyle = gp; golgeli(g, 4, 6, 6, function () { g.fill(); });
        g.save(); yol(); g.clip();
        g.fillStyle = 'rgba(120,66,8,0.25)'; g.fillRect(-60, -6, 120, 20);
        // kırmızı emaye kuşak + altın yıldızlar
        g.beginPath(); g.moveTo(-60, -30); g.quadraticCurveTo(0, -22, 60, -30); g.lineTo(60, -16); g.quadraticCurveTo(0, -8, -60, -16); g.closePath(); g.fillStyle = emaye(g, -36, 0, 36, 0, 'kirmizi'); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(90,46,6,0.85)'; g.stroke();
        [-20, 0, 20].forEach(function (x) { yildizYolu(g, x, -19.5 - Math.abs(x) * 0.08 + 0.4, 5.6, 0.48); g.fillStyle = '#ffe48a'; g.fill(); });
        g.lineWidth = 2; g.strokeStyle = 'rgba(110,62,8,0.5)'; g.beginPath(); g.moveTo(-50, -3); g.quadraticCurveTo(0, 5, 50, -3); g.stroke();
        g.restore(); yol(); kontur(g, 4);
        // kurdele fiyonk
        g.translate(0, -56);
        [-1, 1].forEach(function (s) {
          g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 10, -15, s * 27, -13, s * 25, -1); g.bezierCurveTo(s * 24, 9, s * 9, 7, 0, 0); g.closePath(); g.fillStyle = emaye(g, 0, -12, 0, 8, 'turkuaz'); g.fill(); kontur(g, 2.8);
          g.beginPath(); g.moveTo(s * 2, 1); g.quadraticCurveTo(s * 9, 9, s * 13, 18); g.lineTo(s * 6, 16); g.quadraticCurveTo(s * 2, 9, 0, 2); g.closePath(); g.fill(); g.stroke();
        });
        g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fillStyle = emaye(g, 0, -5, 0, 5, 'turkuaz'); g.fill(); kontur(g, 2.6);
      });
      c.restore();
      // melodi: çanın iki yanından süzülen küçük notalar
      if (dz < 2.6) for (var k = 0; k < 5; k++) {
        var t = (dz - k * 0.22) / 1.6; if (t <= 0 || t >= 1) continue;
        var yn = k % 2 ? 1 : -1, nx = p.x + yn * (58 + t * 34 + k * 5) + Math.sin(t * 7 + k) * 8, ny = p.y + 4 - t * 96;
        c.save(); c.globalAlpha = Math.sin(t * Math.PI); c.translate(nx, ny); c.rotate(Math.sin(t * 6 + k) * 0.25); c.scale(1.05, 1.05); nota(c, ['kirmizi', 'sari', 'turkuaz', 'pembe', 'mavi'][k]); c.restore();
      }
      if (d.tamam) { var ys = Math.min(1, (z - d.tamamZ) * 3); yildizR(c, p.x + 46, p.y - 48, 14 * ys + 0.01, 'sari', Math.sin(z * 2) * 0.2); }
    }
  };
  function zilCal(p, b, z) {
    p.durum.calZf = z; p.durum.calZ = simdi(); p.durum.yon = (b && b.position && b.position.x > p.x) ? -1 : 1;
    ses('zil', 1); efekt('kivilcim', p.x, p.y + 10);
    if (!p.durum.tamam) { hedef(p); efekt('yildiz', p.x, p.y - 20); }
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
      var su = Math.min(1, (d.damla || 0) / gerek), tm = d.tamam ? z - d.tamamZ : -1;
      var u0 = tm < 0 ? 0 : Math.min(1, tm / 1.3), ac = tm < 0 ? 0 : 1 + 2.7 * Math.pow(u0 - 1, 3) + 1.7 * Math.pow(u0 - 1, 2); // hafif esneyerek açılır
      if (u0 >= 1) ac = 1;
      var dik = 0.35 * (1 - Math.max(su * 0.6, Math.min(1, ac)));
      var x = p.x, y = p.y;
      golge(c, x + 4, y + 101, 58, 9, 0.28);
      if (tm >= 0) yumusak(c, x, y - 78, 120, 120, '255,206,225', 0.55 * Math.min(1, tm));
      var sx = x, sy = y + 22, L = 95 + ac * 12, tx = sx + Math.sin(dik) * L * 0.9 + Math.sin(z * 1.3) * 2.4, ty = sy - Math.cos(dik) * L;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx - 6, sy - L * 0.55, tx, ty); c.lineWidth = 12; c.strokeStyle = KONTUR; c.stroke();
      c.lineWidth = 6.6; c.strokeStyle = '#3f9f47'; c.stroke(); c.save(); c.translate(-1.4, 0); c.lineWidth = 2; c.strokeStyle = '#a5e58c'; c.stroke(); c.restore();
      function yaprak(bx, by, yon, s, ay) {
        c.save(); c.translate(bx, by); c.scale(ay, 1); c.rotate(yon + (1 - su) * 0.42 * (1 - ac) + Math.sin(z * 1.3 + ay) * 0.03); c.scale(s, s);
        onb(c, 'yaprak', -6, -24, 54, 20, function (g) {
          g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(10, -20, 34, -22, 48, -4); g.bezierCurveTo(34, 14, 12, 14, 0, 0); g.closePath(); g.fillStyle = emaye(g, 10, -18, 22, 14, 'yesil'); g.fill(); kontur(g, 3);
          g.beginPath(); g.moveTo(4, -1); g.quadraticCurveTo(24, -8, 42, -4); g.moveTo(16, -4); g.lineTo(22, -12); g.moveTo(26, -6); g.lineTo(33, -12); g.moveTo(20, -4); g.lineTo(28, 5); g.lineWidth = 1.5; g.strokeStyle = 'rgba(20,84,38,0.7)'; g.stroke();
        });
        c.restore();
      }
      yaprak(sx - 3, sy - 28, -0.35, 0.95, -1); yaprak(sx - 2, sy - 46, -0.45, 0.85, 1);
      c.save(); c.translate(tx, ty); c.rotate(dik * 1.4 + (tm >= 0 ? Math.sin(z * 1.1) * 0.05 : 0));
      if (ac < 0.6) { // tomurcuk: su aldıkça şişer
        var tb = 1.35 + su * 0.35; c.save(); c.globalAlpha = Math.max(0, 1 - ac / 0.6); c.scale(tb, tb);
        onb(c, 'tomurcuk', -22, -38, 22, 14, function (g) {
          g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-17, 0, -12, -23, 0, -32); g.bezierCurveTo(12, -23, 17, 0, 0, 6); g.closePath(); g.fillStyle = emaye(g, -10, -26, 10, 4, 'pembe'); g.fill(); kontur(g, 3);
          g.beginPath(); g.moveTo(1, -30); g.bezierCurveTo(-6, -20, 6, -14, 0, -2); g.lineWidth = 1.8; g.strokeStyle = 'rgba(140,34,80,0.6)'; g.stroke();
          g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-18, 5, -16, -11, -9, -16); g.lineTo(0, -5); g.lineTo(9, -16); g.bezierCurveTo(16, -11, 18, 5, 0, 9); g.closePath(); g.fillStyle = emaye(g, -10, -14, 8, 8, 'yesil'); g.fill(); kontur(g, 3);
          g.beginPath(); g.ellipse(-5, -18, 2, 6, 0.3, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill();
        });
        c.restore();
      }
      if (ac > 0.02) {
        [[9, 41, 'pembe', 0.2, 0], [7, 30, 'krem', 0.55, 0.12]].forEach(function (kt, ki) { // iki kat taç yaprağı: önce dış, sonra iç açar
          var a1 = Math.max(0.01, Math.min(1.08, (ac - kt[4]) / (1 - kt[4])));
          for (var k = 0; k < kt[0]; k++) {
            c.save(); c.rotate(k / kt[0] * TAU + kt[3] + (1 - a1) * 0.9); c.scale(a1, a1);
            onb(c, 'tac' + ki, -20, -54, 20, 4, function (g) {
              var h = kt[1] * 1.18, w = kt[1] * 0.4; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * 1.5, -h * 0.4, -w * 0.9, -h, 0, -h * 0.96); g.bezierCurveTo(w * 0.9, -h, w * 1.5, -h * 0.4, 0, 0); g.closePath();
              var q = g.createLinearGradient(0, 0, 0, -h); if (ki) { q.addColorStop(0, '#ff9dbf'); q.addColorStop(1, '#fff0f4'); } else { q.addColorStop(0, '#c93d74'); q.addColorStop(0.6, '#ff7fab'); q.addColorStop(1, '#ffb9d2'); }
              g.fillStyle = q; g.fill(); kontur(g, 2.8); g.beginPath(); g.moveTo(0, -h * 0.3); g.lineTo(0, -h * 0.74); g.lineWidth = 1.5; g.strokeStyle = 'rgba(160,40,90,0.45)'; g.stroke();
            });
            c.restore();
          }
        });
        c.save(); c.scale(Math.max(0.01, ac), Math.max(0.01, ac));
        onb(c, 'cicekOrta', -20, -20, 20, 21, function (g) {
          g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fillStyle = emaye(g, -9, -10, 9, 12, 'sari'); g.fill(); kontur(g, 3);
          for (var i = 0; i < 13; i++) { var a = i * 2.4, r = 2.9 * Math.sqrt(i); g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 1.5, 0, TAU); g.fillStyle = i % 2 ? '#fff6c0' : '#a8640a'; g.fill(); }
        });
        c.restore();
      }
      c.restore();
      // saksı: pişmiş toprak + krem boyalı kuşak
      c.save(); c.translate(x, y + 60);
      onb(c, 'saksi', -66, -56, 70, 58, function (g) {
        function yol() { g.beginPath(); g.moveTo(-48, -30); g.lineTo(48, -30); g.lineTo(38, 34); g.quadraticCurveTo(37, 40, 31, 40); g.lineTo(-31, 40); g.quadraticCurveTo(-37, 40, -38, 34); g.closePath(); }
        var gs = g.createLinearGradient(-48, 0, 48, 0); gs.addColorStop(0, '#d97b48'); gs.addColorStop(0.2, '#ffb98a'); gs.addColorStop(0.45, '#e0794a'); gs.addColorStop(1, '#8c3a18');
        yol(); g.fillStyle = gs; golgeli(g, 4, 5, 5, function () { g.fill(); });
        g.save(); yol(); g.clip(); g.fillStyle = '#fff1d6'; g.fillRect(-60, -3, 120, 23); g.fillStyle = 'rgba(90,40,14,0.16)'; g.fillRect(10, -3, 60, 23); g.fillStyle = '#1fa899'; g.fillRect(-60, -6, 120, 3.4); g.fillRect(-60, 20, 120, 3.4); parlak(g, -39, -16, 5, 48, 0.45); g.restore();
        yol(); kontur(g, 4); yuvarlakDik(g, -54, -42, 108, 18, 7); g.fillStyle = gs; golgeli(g, 0, 3, 3, function () { g.fill(); }); kontur(g, 4); parlak(g, -48, -39, 94, 3, 0.5);
        g.beginPath(); g.ellipse(0, -42, 45, 6, 0, Math.PI, 0); g.fillStyle = '#5a3519'; g.fill(); g.lineWidth = 2.6; g.strokeStyle = KONTUR; g.stroke();
      });
      for (var j = 0; j < gerek; j++) { // damla göstergesi (rakam/yazı yok)
        var dx2 = (j - (gerek - 1) / 2) * 15, dolu = j < (d.damla || 0);
        c.beginPath(); c.moveTo(dx2, 0); c.bezierCurveTo(dx2 + 2, 5, dx2 + 6, 8, dx2 + 6, 12); c.bezierCurveTo(dx2 + 6, 18, dx2 - 6, 18, dx2 - 6, 12); c.bezierCurveTo(dx2 - 6, 8, dx2 - 2, 5, dx2, 0); c.closePath();
        c.fillStyle = dolu ? '#3aa9f0' : 'rgba(190,150,100,0.35)'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = dolu ? '#17497f' : 'rgba(120,76,36,0.7)'; c.stroke();
        if (dolu) { c.beginPath(); c.arc(dx2 - 2, 11, 1.6, 0, TAU); c.fillStyle = '#fff'; c.fill(); }
      }
      c.restore();
      // açınca içinden kelebekler çıkar, çiçeğin çevresinde uçar
      if (tm > 0.7) for (var q3 = 0; q3 < 3; q3++) {
        var t3 = tm - 0.7 - q3 * 0.45; if (t3 <= 0) continue;
        var e3 = 1 - Math.exp(-t3 * 1.1), a3 = t3 * (0.75 + q3 * 0.13) * (q3 % 2 ? -1 : 1) + q3 * 2.1, R3 = (62 + q3 * 16) * e3;
        kelebek(c, tx + Math.cos(a3) * R3 * 1.1, ty - 8 + Math.sin(a3 * 1.3) * R3 * 0.62 - Math.sin(t3 * 2.1 + q3) * 7, (13 + q3) * Math.min(1, t3 * 2.5), ['sari', 'mavi', 'mor'][q3], z + q3 * 0.3, Math.cos(a3 * 1.1) * 0.35);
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
      d.sonC = z; d.donus = ((d.donus || 0) + hz * dt) % TAU;
      var x = p.x, y = p.y;
      golge(c, x + 4, y + 78, 58, 9, 0.28);
      c.save(); c.translate(x, y);
      onb(c, 'pervAyak', -66, -4, 72, 96, function (g) {
        levha(g, -8, 2, 16, 56, 6, true, 3);
        g.save(); g.translate(0, 64); tahta(g, 100, 22, 2, true); g.restore();
        yuvarlakDik(g, -20, 46, 40, 10, 5); g.fillStyle = emaye(g, 0, 46, 0, 56, 'turkuaz'); g.fill(); kontur(g, 3);
        vida(g, -38, 64, 3.6); vida(g, 38, 64, 3.6);
      });
      c.translate(0, -20); c.rotate(a); c.scale(s, 1);
      onb(c, 'pervMotor', -56, -34, 22, 42, function (g) {
        yuvarlakDik(g, -48, -25, 48, 50, 20); g.fillStyle = emaye(g, 0, -25, 0, 26, 'turkuaz'); golgeli(g, 4, 5, 5, function () { g.fill(); }); kontur(g, 4);
        parlak(g, -39, -19, 30, 6, 0.65);
        for (var k = 0; k < 3; k++) { yuvarlakDik(g, -38 + k * 9, -6, 4, 18, 2); g.fillStyle = 'rgba(8,52,50,0.75)'; g.fill(); }
        levha(g, -9, -23, 8, 46, 3, true, 2.4); levha(g, -4, -7, 20, 14, 4, false, 2.6);
      });
      // kafes + kanatlar (3/4 bakış: yatayda basık)
      var RX = 26, RY = 54;
      c.save(); c.translate(24, 0);
      onb(c, 'pervArka', -34, -62, 34, 62, function (g) {
        g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, TAU); g.fillStyle = 'rgba(48,26,8,0.42)'; g.fill();
        g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,226,150,0.4)'; for (var q = 1; q <= 3; q++) { g.beginPath(); g.ellipse(0, 0, RX * (1 - q * 0.24), RY * (1 - q * 0.24), 0, 0, TAU); g.stroke(); }
      });
      c.save(); c.scale(RX / RY, 1);
      if (calis) { c.beginPath(); c.arc(0, 0, 47, 0, TAU); c.fillStyle = 'rgba(255,120,90,0.42)'; c.fill(); }
      for (var b2 = 0; b2 < 4; b2++) {
        c.save(); c.rotate(d.donus + b2 * TAU / 4);
        onb(c, 'pervKanat', -4, -26, 54, 18, function (g) {
          g.beginPath(); g.moveTo(0, -6); g.bezierCurveTo(14, -22, 43, -23, 47, -4); g.bezierCurveTo(46, 11, 20, 12, 0, 6); g.closePath(); g.fillStyle = emaye(g, 10, -20, 24, 12, 'kirmizi'); g.fill(); kontur(g, 4.4);
          g.beginPath(); g.moveTo(12, -10); g.quadraticCurveTo(26, -17, 39, -11); g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,236,224,0.85)'; g.stroke();
        });
        c.restore();
      }
      c.restore();
      onb(c, 'pervOn', -36, -64, 36, 64, function (g) {
        g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,232,170,0.75)';
        for (var q = 0; q < 8; q++) { var an = q * TAU / 16; g.beginPath(); g.moveTo(-Math.cos(an) * RX, -Math.sin(an) * RY); g.lineTo(Math.cos(an) * RX, Math.sin(an) * RY); g.stroke(); }
        g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, TAU); g.lineWidth = 9; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 4.8; g.strokeStyle = pirincDolgu(g, -20, -50, 20, 50); g.stroke();
        g.beginPath(); g.ellipse(0, 0, RX - 1, RY - 1, 0, 3.5, 4.5); g.lineWidth = 1.8; g.strokeStyle = 'rgba(255,255,235,0.95)'; g.stroke();
        g.beginPath(); g.ellipse(0, 0, 8.5, 13, 0, 0, TAU); g.fillStyle = pirincDolgu(g, -6, -11, 6, 12); g.fill(); kontur(g, 2.8);
        g.beginPath(); g.ellipse(-2, -4, 2, 3.4, 0, 0, TAU); g.fillStyle = 'rgba(255,255,245,0.95)'; g.fill();
      });
      c.restore();
      // rüzgâr çizgileri (titremesiz, zamanla akan)
      if (calis) {
        c.lineCap = 'round';
        for (var r = 0; r < 5; r++) {
          var faz = (z * 1.3 + r * 0.23) % 1, yy = (r - 2) * 25 + Math.sin(r * 2.1) * 5, x0 = 60 + faz * (PV_UZ - 76), L = 46 + (r % 2) * 16;
          c.globalAlpha = Math.sin(faz * Math.PI) * 0.8;
          c.beginPath(); c.moveTo(x0, yy); c.bezierCurveTo(x0 + L * 0.33, yy - 7, x0 + L * 0.66, yy + 7, x0 + L, yy); if (r % 2 === 0) c.bezierCurveTo(x0 + L + 14, yy - 4, x0 + L + 12, yy - 17, x0 + L + 1, yy - 12);
          c.lineWidth = 6.5; c.strokeStyle = 'rgba(80,60,40,0.28)'; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#fffdf4'; c.stroke();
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
      var m = huniOlc(p), t = hashId(p.id) % 5, z = simdi();
      c.save(); c.translate(p.x, p.y);
      golge(c, 4, m.h / 2 + 10, m.agiz * 0.6, 7, 0.2);
      onb(c, 'huni' + m.ust + '_' + m.agiz + '_' + t, -m.ust / 2 - 44, -m.h / 2 - 28, m.ust / 2 + 50, m.h / 2 + 34, function (g) {
        // cam gibi yarı saydam gövde: içinden geçen top görünür
        g.beginPath(); g.moveTo(-m.ust / 2, -m.h / 2); g.lineTo(m.ust / 2, -m.h / 2); g.lineTo(m.agiz / 2, m.h / 2); g.lineTo(-m.agiz / 2, m.h / 2); g.closePath();
        var gi = g.createLinearGradient(-m.ust / 2, 0, m.ust / 2, 0); gi.addColorStop(0, 'rgba(20,110,104,0.42)'); gi.addColorStop(0.24, 'rgba(180,250,240,0.4)'); gi.addColorStop(0.5, 'rgba(60,170,160,0.22)'); gi.addColorStop(1, 'rgba(8,66,64,0.46)'); g.fillStyle = gi; g.fill();
        g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-m.ust * 0.31, -m.h * 0.34); g.lineTo(-m.agiz * 0.3, m.h * 0.28); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-m.ust * 0.24, -m.h * 0.34); g.lineTo(-m.agiz * 0.2, m.h * 0.1); g.stroke();
        [-1, 1].forEach(function (sg, i) {
          var x1 = sg * m.ust / 2, y1 = -m.h / 2, x2 = sg * m.agiz / 2, y2 = m.h / 2, dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L;
          if (nx * sg < 0) { nx = -nx; ny = -ny; }
          g.save(); g.translate((x1 + x2) / 2 + nx * m.k / 2, (y1 + y2) / 2 + ny * m.k / 2); g.rotate(Math.atan2(dy, dx));
          tahta(g, L + 8, m.k, t + i); levha(g, -L / 2 + 26, -m.k / 2 - 1, 8, m.k + 2, 2, true, 2.4); levha(g, L / 2 - 34, -m.k / 2 - 1, 8, m.k + 2, 2, true, 2.4); vida(g, 0, 0, 3.4); g.restore();
        });
        [[m.ust / 2 + 14, -m.h / 2 - 2, 10], [m.agiz / 2 + 14, m.h / 2, 8.5]].forEach(function (q) { [-1, 1].forEach(function (sg) { g.beginPath(); g.arc(sg * q[0], q[1], q[2], 0, TAU); g.fillStyle = emaye(g, sg * q[0] - 7, q[1] - 8, sg * q[0] + 7, q[1] + 8, 'kirmizi'); golgeli(g, 1, 3, 3, function () { g.fill(); }); kontur(g, 3); g.beginPath(); g.arc(sg * q[0] - 3, q[1] - 3.4, 2.1, 0, TAU); g.fillStyle = '#fff'; g.fill(); }); });
      });
      // dar ağızdan aşağı süzülen üç nokta (yön hissi)
      c.fillStyle = '#ffe9a8';
      for (var j = 0; j < 3; j++) { var f = (z * 0.5 + j / 3) % 1; c.globalAlpha = Math.sin(f * Math.PI) * 0.8; c.beginPath(); c.arc(0, m.h / 2 + 8 + f * 34, 3.6 - f * 1.2, 0, TAU); c.fill(); }
      c.restore();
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
      var k = konum(p), w = (p.ozellik && p.ozellik.w) || 90, h2 = w / 2, t = hashId(p.id) % 4;
      c.save(); c.translate(k.x, k.y); c.rotate(k.a);
      onb(c, 'kutu' + w + '_' + t, -h2 - 12, -h2 - 12, h2 + 18, h2 + 22, function (g) {
        var e = w * 0.15, n = 4;
        yuvarlakDik(g, -h2, -h2, w, w, 7); g.fillStyle = '#7a451c'; golgeli(g, 4, 6, 6, function () { g.fill(); });
        g.save(); yuvarlakDik(g, -h2, -h2, w, w, 7); g.clip();
        for (var i = 0; i < n; i++) { var yy = -h2 + e * 0.6 + (w - e * 1.2) * i / n, hh = (w - e * 1.2) / n - 1.6; g.fillStyle = ahsapDolgu(g, yy, hh, false); g.fillRect(-h2, yy, w, hh); damar(g, -h2, yy, w, hh, t * 31 + i * 7 + 5, false); }
        // ara tahta gölgeleri
        g.fillStyle = 'rgba(50,22,4,0.28)'; g.fillRect(-h2 + e, -h2 + e, w - 2 * e, 5); g.fillRect(-h2 + e, -h2 + e, 4, w - 2 * e);
        g.save(); g.beginPath(); g.rect(-h2 + e, -h2 + e, w - 2 * e, w - 2 * e); g.clip();
        g.rotate(Math.PI / 4 * (t % 2 ? -1 : 1)); g.fillStyle = 'rgba(50,22,4,0.3)'; g.fillRect(-w, -e / 2 + 4, 2 * w, e); g.fillStyle = ahsapDolgu(g, -e / 2, e, true); g.fillRect(-w, -e / 2, 2 * w, e); damar(g, -w * 0.7, -e / 2, w * 1.4, e, t + 3, true); g.lineWidth = 2.4; g.strokeStyle = KONTUR; g.strokeRect(-w, -e / 2, 2 * w, e);
        g.restore();
        [[-h2, -h2, w, e], [-h2, h2 - e, w, e]].forEach(function (r, i) { g.fillStyle = ahsapDolgu(g, r[1], r[3], true); g.fillRect(r[0], r[1], r[2], r[3]); damar(g, r[0], r[1], r[2], r[3], t + i * 5 + 1, true); g.lineWidth = 2.4; g.strokeStyle = KONTUR; g.strokeRect(r[0], r[1], r[2], r[3]); });
        [-1, 1].forEach(function (s) { var q = g.createLinearGradient(s < 0 ? -h2 : h2 - e, 0, s < 0 ? -h2 + e : h2, 0); q.addColorStop(0, '#d2914d'); q.addColorStop(1, '#7f4a20'); g.fillStyle = q; g.fillRect(s < 0 ? -h2 : h2 - e, -h2 + e, e, w - 2 * e); g.strokeRect(s < 0 ? -h2 : h2 - e, -h2 + e, e, w - 2 * e); });
        g.restore();
        // pirinç köşebentler
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { g.save(); g.scale(q[0], q[1]); g.beginPath(); g.moveTo(h2, h2 - 7); g.quadraticCurveTo(h2, h2, h2 - 7, h2); g.lineTo(h2 - e * 1.9, h2); g.quadraticCurveTo(h2 - e * 0.9, h2 - e * 0.9, h2, h2 - e * 1.9); g.closePath(); g.fillStyle = pirincDolgu(g, h2 - e * 1.6, h2 - e * 1.6, h2, h2); g.fill(); g.lineWidth = 2.4; g.strokeStyle = KONTUR; g.stroke(); g.restore(); vida(g, q[0] * (h2 - e * 0.5), q[1] * (h2 - e * 0.5), 3.2); });
        parlak(g, -h2 + e * 1.9, -h2 + 3, w - e * 3.8, 2.6, 0.5);
        // ortada emaye madalyon
        g.beginPath(); g.arc(0, 0, w * 0.17, 0, TAU); g.fillStyle = emaye(g, -10, -12, 10, 12, ['turkuaz', 'kirmizi', 'mavi', 'sari'][t]); golgeli(g, 1, 3, 3, function () { g.fill(); }); kontur(g, 3);
        yildizYolu(g, 0, 0.5, w * 0.1, 0.5); g.fillStyle = '#fff6e2'; g.fill(); g.beginPath(); g.arc(-w * 0.07, -w * 0.09, w * 0.022, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
        yuvarlakDik(g, -h2, -h2, w, w, 7); kontur(g, 4);
      });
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
      var g0 = p.govdeler && p.govdeler[0], dyn = g0 && !g0.isStatic, t0 = hashId(p.id) % 5;
      var gx = dyn ? g0.position.x : p.x, gy = dyn ? g0.position.y : p.y, ga = dyn ? g0.angle : (p.aci || 0), ca = Math.cos(ga), sa = Math.sin(ga);
      golge(c, gx + 4, gy + AR_DY + AR_R + 2, 72, 9, 0.26);
      c.save(); c.translate(gx, gy); c.rotate(ga);
      onb(c, 'arabaKasa' + t0, -88, -58, 90, 40, function (g) {
        // kasa: kırmızı emaye, krem kuşak, pirinç korkuluk
        [-1, 1].forEach(function (s) { levha(g, s * 52 - 3.5, -47, 7, 16, 3, true, 2.4); g.beginPath(); g.arc(s * 52, -48, 5, 0, TAU); g.fillStyle = pirincDolgu(g, s * 52 - 4, -52, s * 52 + 4, -44); g.fill(); kontur(g, 2.4); });
        yuvarlakDik(g, -AR_W / 2 + 4, -AR_H / 2 - 24, AR_W - 8, 32, 8); g.fillStyle = emaye(g, 0, -38, 0, -6, 'kirmizi'); golgeli(g, 4, 5, 5, function () { g.fill(); });
        g.save(); g.clip(); g.fillStyle = '#fff3da'; g.fillRect(-70, -25, 140, 8); g.fillStyle = 'rgba(120,40,10,0.18)'; g.fillRect(-70, -19, 140, 2); g.restore();
        yuvarlakDik(g, -AR_W / 2 + 4, -AR_H / 2 - 24, AR_W - 8, 32, 8); kontur(g, 4); parlak(g, -AR_W / 2 + 13, -34.5, AR_W - 26, 3.6, 0.72);
        tahta(g, AR_W, AR_H, t0);
        g.beginPath(); g.arc(0, -20, 11, 0, TAU); g.fillStyle = pirincDolgu(g, -9, -29, 9, -11); golgeli(g, 1, 2, 2, function () { g.fill(); }); kontur(g, 2.8); yildizYolu(g, 0, -19.6, 6.6, 0.5); g.fillStyle = '#c8361f'; g.fill();
        [-1, 1].forEach(function (s) { // fener gibi tamponlar
          levha(g, s * AR_W / 2 - 7, -8.5, 14, 17, 6, true, 3); g.beginPath(); g.arc(s * (AR_W / 2 + 1), 0, 4, 0, TAU); g.fillStyle = '#fff6c2'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = KONTUR; g.stroke();
          g.beginPath(); g.arc(s * AR_DX, 7, 24, Math.PI * 1.02, Math.PI * 1.98); g.lineWidth = 9; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 4.6; g.strokeStyle = '#e6432d'; g.stroke();
        });
      });
      c.restore();
      for (var k = 0; k < 2; k++) {
        var sg = k ? 1 : -1, t = p.govdeler && p.govdeler[1 + k], tx, ty, ta;
        if (t && dyn) { tx = t.position.x; ty = t.position.y; ta = t.angle; }
        else { tx = gx + sg * AR_DX * ca - AR_DY * sa; ty = gy + sg * AR_DX * sa + AR_DY * ca; ta = 0; }
        c.save(); c.translate(tx, ty); c.save(); c.rotate(ta);
        onb(c, 'arabaTeker', -24, -24, 24, 24, function (g) {
          g.beginPath(); g.arc(0, 0, AR_R, 0, TAU); g.fillStyle = '#40322a'; g.fill(); kontur(g, 3.6);
          g.setLineDash([3, 3.6]); g.beginPath(); g.arc(0, 0, AR_R - 2.4, 0, TAU); g.lineWidth = 2; g.strokeStyle = 'rgba(255,235,205,0.3)'; g.stroke(); g.setLineDash([]);
          g.beginPath(); g.arc(0, 0, AR_R - 5, 0, TAU); g.fillStyle = '#fff3da'; g.fill(); g.lineWidth = 2.4; g.strokeStyle = KONTUR; g.stroke();
          g.lineCap = 'round'; for (var q = 0; q < 5; q++) { g.save(); g.rotate(q * TAU / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(AR_R - 8, 0); g.lineWidth = 5.6; g.strokeStyle = '#99200f'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#f0573f'; g.stroke(); g.restore(); }
        });
        c.restore();
        onb(c, 'arabaGobek', -22, -22, 22, 22, function (g) { g.beginPath(); g.arc(0, 0, 6.2, 0, TAU); g.fillStyle = pirincDolgu(g, -5, -5, 5, 6); g.fill(); kontur(g, 2.4); g.beginPath(); g.arc(-1.8, -2, 1.5, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(0, 0, AR_R - 2.6, 3.6, 4.7); g.lineWidth = 2; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.stroke(); });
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
      onb(c, 'balon' + r + renk, -r - 12, -r * 1.1 - 12, r + 20, r * 1.1 + 34, function (c) {
      // kurdeleli düğüm
      [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(0, r * 1.05 + 5); c.bezierCurveTo(s * 7, r * 1.05 - 5, s * 17, r * 1.05 - 2, s * 15, r * 1.05 + 7); c.bezierCurveTo(s * 13, r * 1.05 + 14, s * 5, r * 1.05 + 11, 0, r * 1.05 + 5); c.closePath(); c.fillStyle = emaye(c, 0, r * 1.05 - 4, 0, r * 1.05 + 13, 'krem'); c.fill(); kontur(c, 2.6); });
      c.beginPath(); c.moveTo(-6, r * 1.02 + 9); c.lineTo(6, r * 1.02 + 9); c.lineTo(0, r * 1.02 - 2); c.closePath(); c.fillStyle = renk; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
      // balon gövdesi (hafif armut)
      function yol() { c.beginPath(); c.moveTo(0, r * 1.05); c.bezierCurveTo(r * 0.75, r * 0.85, r * 1.0, r * 0.15, r * 0.95, -r * 0.35); c.bezierCurveTo(r * 0.9, -r * 0.95, r * 0.45, -r * 1.1, 0, -r * 1.1); c.bezierCurveTo(-r * 0.45, -r * 1.1, -r * 0.9, -r * 0.95, -r * 0.95, -r * 0.35); c.bezierCurveTo(-r * 1.0, r * 0.15, -r * 0.75, r * 0.85, 0, r * 1.05); c.closePath(); }
      yol(); c.fillStyle = renk; golgeli(c, 4, 6, 6, function () { c.fill(); });
      c.save(); yol(); c.clip(); // dilimli balon: açık renk boyuna şeritler
      c.fillStyle = 'rgba(255,246,226,0.42)'; [[0.1, 0.42], [-0.72, -0.4]].forEach(function (q) { c.beginPath(); c.moveTo(0, -r * 1.12); c.bezierCurveTo(r * q[0] * 1.5, -r * 0.6, r * q[0] * 1.5, r * 0.5, 0, r * 1.05); c.bezierCurveTo(r * q[1] * 1.5, r * 0.5, r * q[1] * 1.5, -r * 0.6, 0, -r * 1.12); c.closePath(); c.fill(); });
      var gr = c.createRadialGradient(-r * 0.32, -r * 0.45, r * 0.1, -r * 0.05, -r * 0.1, r * 1.22);
      gr.addColorStop(0, 'rgba(255,255,255,0.6)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.05)'); gr.addColorStop(0.65, 'rgba(60,15,5,0.08)'); gr.addColorStop(1, 'rgba(60,15,5,0.6)'); c.fillStyle = gr; c.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
      c.beginPath(); c.arc(0, -r * 0.08, r * 0.84, 0.3, 1.25); c.lineWidth = r * 0.08; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,220,180,0.55)'; c.stroke();
      c.restore();
      c.save(); c.translate(-r * 0.42, -r * 0.54); c.rotate(0.55); c.beginPath(); c.ellipse(0, 0, r * 0.15, r * 0.31, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.92)'; c.fill(); c.restore();
      c.beginPath(); c.arc(-r * 0.68, -r * 0.06, r * 0.06, 0, TAU); c.fill();
      yol(); c.lineWidth = 4; c.strokeStyle = KONTUR; c.stroke();
      });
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
      var kay = d.kay || 0, h = BT_H, R = h / 2 + 2;
      c.save(); c.translate(p.x, p.y); c.rotate((p.aci || 0) * s);
      golge(c, 6, h / 2 + 14, w / 2, 9, 0.24);
      onb(c, 'bantAlt' + w, -w / 2 - 14, -30, w / 2 + 20, 60, function (g) {
        [-w * 0.32, w * 0.32].forEach(function (dx) {
          g.beginPath(); g.moveTo(dx - 7, 0); g.lineTo(dx + 7, 0); g.lineTo(dx + 13, h / 2 + 18); g.lineTo(dx - 13, h / 2 + 18); g.closePath(); g.fillStyle = emaye(g, dx - 12, 0, dx + 12, 0, 'turkuaz'); golgeli(g, 3, 4, 4, function () { g.fill(); }); kontur(g, 3);
          levha(g, dx - 17, h / 2 + 15, 34, 8, 3, false, 2.8); vida(g, dx, h / 2 + 8, 3.2);
        });
        yuvarlakDik(g, -w / 2, -h / 2, w, h, h / 2); var gb = g.createLinearGradient(0, -h / 2, 0, h / 2); gb.addColorStop(0, '#8a5c3c'); gb.addColorStop(0.22, '#5c3a26'); gb.addColorStop(0.75, '#3c2417'); gb.addColorStop(1, '#5c3a26'); g.fillStyle = gb; golgeli(g, 4, 6, 5, function () { g.fill(); });
        yuvarlakDik(g, -w / 2 + 9, -h / 2 + 8, w - 18, h - 16, (h - 16) / 2); g.fillStyle = '#24140b'; g.fill();
      });
      // kayan pirinç perçinler ve oklar
      c.save(); yuvarlakDik(c, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, h / 2 - 2); c.clip();
      var ad = 26, of = ((kay % ad) + ad) % ad; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); for (var x = -w / 2 - ad + of; x < w / 2 + ad; x += ad) { c.moveTo(x - 4 * s, -h / 2 + 2.5); c.lineTo(x + 3 * s, -h / 2 + 5.5); c.lineTo(x - 4 * s, -h / 2 + 8.5); } c.lineWidth = 3; c.strokeStyle = '#ffd98a'; c.stroke();
      c.beginPath(); for (x = -w / 2 - ad + (ad - of); x < w / 2 + ad; x += ad) { c.moveTo(x - 3, h / 2 - 5); c.lineTo(x + 3, h / 2 - 5); } c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,217,138,0.5)'; c.stroke();
      c.restore();
      var don = kay / R, n = Math.max(2, Math.round(w / 90));
      for (var q = 0; q <= n; q++) disli(c, -w / 2 + R + (w - 2 * R) * q / n, 0, q === 0 || q === n ? 13 : 9.5, q === 0 || q === n ? 9 : 8, don * (q % 2 && q !== n ? -1.3 : 1));
      onb(c, 'bantUst' + w, -w / 2 - 6, -h / 2 - 6, w / 2 + 6, h / 2 + 6, function (g) { yuvarlakDik(g, -w / 2, -h / 2, w, h, h / 2); kontur(g, 4); parlak(g, -w / 2 + 16, -h / 2 + 1.5, w - 32, 1.8, 0.5); });
      // yön levhası (emaye + ok)
      c.save(); c.scale(s, 1);
      onb(c, 'bantOk', -26, -18, 28, 20, function (g) { yuvarlakDik(g, -20, -11.5, 40, 23, 9); g.fillStyle = emaye(g, 0, -11, 0, 12, 'yesil'); golgeli(g, 1, 3, 3, function () { g.fill(); }); kontur(g, 3); g.beginPath(); g.moveTo(-11, -3); g.lineTo(1, -3); g.lineTo(1, -8); g.lineTo(13, 0); g.lineTo(1, 8); g.lineTo(1, 3); g.lineTo(-11, 3); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#1d6e37'; g.lineJoin = 'round'; g.stroke(); parlak(g, -14, -9.4, 28, 2.2, 0.5); });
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
      var z = simdi(), d = p.durum || {}, ters = !!(p.ozellik && p.ozellik.ters), tm = d.tamam ? z - d.tamamZ : -1, yan = tm >= 0 ? Math.min(1, tm * 1.3) : 0, kvUst = p.y - KV_H / 2;
      if (ters && kvUst > 6) { // tavana asılı: pirinç askı + iki kısa zincir (yalnız çizim)
        c.save(); c.translate(p.x, 0);
        onb(c, 'kvAski' + Math.round(kvUst), -60, -8, 62, kvUst + 20, function (g) {
          [-1, 1].forEach(function (sg) { for (var hz = 6, n = 0; hz < kvUst + 4; hz += 12, n++) { g.beginPath(); g.ellipse(sg * 26, hz + 6, n % 2 ? 1.8 : 4.4, 7.4, 0, 0, TAU); g.lineWidth = 4.6; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 2.2; g.strokeStyle = '#e8b84c'; g.stroke(); } });
          golgeli(g, 2, 3, 3, function () { levha(g, -52, -4, 104, 13, 5, false, 3); }); vida(g, -40, 2.5, 3.2); vida(g, 40, 2.5, 3.2);
        });
        c.restore();
      }
      c.save(); c.translate(p.x, p.y);
      if (ters) c.scale(1, -1); else golge(c, 4, KV_H / 2 + 4, KV_W * 0.52, 10, 0.26);
      if (yan > 0) yumusak(c, 0, 6, 190 + 7 * Math.sin(z * 1.8), 180, '255,226,120', 0.75 * yan);
      var x0 = -KV_W / 2, y0 = -KV_H / 2 + 14, yb = KV_H / 2;
      function cam(g) { g.beginPath(); g.moveTo(x0 + 12, y0); g.lineTo(-x0 - 12, y0); g.quadraticCurveTo(-x0, y0 + 6, -x0, y0 + 26); g.lineTo(-x0, yb - 20); g.quadraticCurveTo(-x0, yb, -x0 - 20, yb); g.lineTo(x0 + 20, yb); g.quadraticCurveTo(x0, yb, x0, yb - 20); g.lineTo(x0, y0 + 26); g.quadraticCurveTo(x0, y0 + 6, x0 + 12, y0); g.closePath(); }
      onb(c, 'kvCam', x0 - 10, y0 - 10, -x0 + 14, yb + 14, function (g) { cam(g); var q = g.createLinearGradient(x0, 0, -x0, 0); q.addColorStop(0, 'rgba(150,214,226,0.55)'); q.addColorStop(0.2, 'rgba(230,250,252,0.3)'); q.addColorStop(0.7, 'rgba(200,236,242,0.24)'); q.addColorStop(1, 'rgba(120,186,204,0.55)'); g.fillStyle = q; g.fill(); });
      c.save(); cam(c); c.clip();
      if (yan > 0) yumusak(c, 0, 26, 110, 110, '255,240,160', 0.95 * yan);
      // içte asılı yıldızlar: gerçekleşince sırayla uyanır, yavaşça süzülür
      var RN = ['sari', 'pembe', 'mavi', 'yesil', 'turuncu', 'mor', 'krem'];
      for (var k = 0; k < 7; k++) {
        var u = tm < 0 ? 0 : Math.max(0, Math.min(1, (tm - k * 0.13) / 0.5)), sx = ((k * 37) % 96) - 46, sy = y0 + 36 + ((k * 53) % 62) + Math.sin(z * (0.7 + u * 0.7) + k * 1.7) * (1.5 + 4 * u);
        c.globalAlpha = 0.5 + 0.5 * u; if (u > 0) yumusak(c, sx, sy, 24 * u, 24 * u, '255,250,200', 0.9);
        yildizR(c, sx, sy, (9 + (k % 3) * 2.2) * (1 + 0.35 * Math.sin(u * Math.PI) + 0.12 * u), u > 0.3 ? RN[k] : 'krem', Math.sin(z * 0.8 + k) * 0.25);
      }
      c.globalAlpha = 1; c.restore();
      onb(c, 'kvOn', x0 - 12, y0 - 24, -x0 + 16, yb + 16, function (g) {
        g.save(); cam(g); g.clip(); parlak(g, x0 + 11, y0 + 24, 11, yb - y0 - 58, 0.62); parlak(g, x0 + 27, y0 + 24, 4, 46, 0.42); parlak(g, -x0 - 18, y0 + 40, 6, 62, 0.36); g.fillStyle = 'rgba(30,90,110,0.2)'; g.fillRect(x0, yb - 9, KV_W, 9); g.restore();
        cam(g); kontur(g, 4.6); g.lineWidth = 1.8; g.strokeStyle = 'rgba(232,252,255,0.8)'; g.stroke();
        golgeli(g, 1, 3, 3, function () { levha(g, x0 + 3, y0 - 13, KV_W - 6, 18, 6, false, 3.6); });
        g.lineWidth = 1.5; g.strokeStyle = 'rgba(100,58,8,0.55)'; for (var j = 0; j < 13; j++) { var xx = x0 + 13 + j * (KV_W - 26) / 12; g.beginPath(); g.moveTo(xx, y0 - 9); g.lineTo(xx, y0 + 1); g.stroke(); }
        yuvarlakDik(g, -31, yb - 47, 62, 32, 7); g.fillStyle = '#fff4d8'; golgeli(g, 1, 3, 3, function () { g.fill(); }); kontur(g, 2.8); yuvarlakDik(g, -27, yb - 43, 54, 24, 5); g.lineWidth = 1.4; g.strokeStyle = '#1fa899'; g.stroke();
      });
      c.save(); c.translate(0, yb - 31); if (ters) c.scale(1, -1); yildizR(c, 0, 0, 11, 'sari', 0); c.restore();
      if (ters && kvUst > 6) onb(c, 'kvKelepce', x0, yb - 14, -x0, yb + 16, function (g) { levha(g, x0 + 14, yb - 8, KV_W - 28, 12, 5, false, 3); [-1, 1].forEach(function (sg) { g.beginPath(); g.arc(sg * 26, yb + 5, 5, 0, TAU); g.lineWidth = 4.6; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 2.2; g.strokeStyle = '#e8b84c'; g.stroke(); }); });
      c.restore();
      if (yan > 0) { // ateşböceği gibi süzülen ışıklar
        c.save();
        for (var q2 = 0; q2 < 8; q2++) { var aa = q2 / 8 * TAU + z * 0.45, ry2 = 84 + 14 * Math.sin(z * 0.9 + q2 * 2), fx = p.x + Math.cos(aa) * (100 + 10 * Math.sin(z + q2)) * yan, fy = p.y + Math.sin(aa) * ry2 * yan; yumusak(c, fx, fy, 15, 15, '255,238,130', (0.55 + 0.3 * Math.sin(z * 1.5 + q2)) * yan); c.globalAlpha = yan; c.beginPath(); c.arc(fx, fy, 2.6, 0, TAU); c.fillStyle = '#fffde6'; c.fill(); }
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
    c.save(); c.translate(x, y); c.scale(r / 10, r / 10);
    onb(c, 'pirilti', -15, -15, 15, 15, function (g) {
      yumusak(g, 0, 0, 13, 13, '255,232,140', 0.75);
      g.beginPath(); g.moveTo(0, -11); g.quadraticCurveTo(1.4, -1.4, 11, 0); g.quadraticCurveTo(1.4, 1.4, 0, 11); g.quadraticCurveTo(-1.4, 1.4, -11, 0); g.quadraticCurveTo(-1.4, -1.4, 0, -11); g.closePath();
      g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = 'rgba(140,82,12,0.75)'; g.stroke(); g.fillStyle = '#ffe26a'; g.fill(); g.beginPath(); g.arc(0, 0, 2.2, 0, TAU); g.fillStyle = '#fffdf0'; g.fill();
    });
    c.restore();
  }
  function hedefArka(c, p, z) {
    var d = p.durum || {}, tm = d.tamam ? z - d.tamamZ : -1;
    var a = tm < 0 ? 1 : Math.max(0, 1 - tm * 2); if (a <= 0) return;
    var h = hedefYer(p), img = haleResmi();
    c.save(); c.globalAlpha = 0.62 * a;
    if (img) c.drawImage(img, h.x - h.r, h.y - h.r, h.r * 2, h.r * 2);
    c.globalAlpha = 0.85 * a; c.fillStyle = '#ffd34d'; c.strokeStyle = 'rgba(120,70,15,0.55)'; c.lineWidth = 1.5;
    var f0 = (hashId(p.id) % 628) / 100;
    for (var i = 0; i < 4; i++) {
      var an = f0 + z * 0.35 + i * 1.571, rr = h.r * (0.8 + 0.05 * Math.sin(z * 0.8 + i * 2));
      pirilti(c, h.x + Math.cos(an) * rr, h.y + Math.sin(an) * rr * 0.85, (9 + (i % 2) * 3) * (1 + 0.14 * Math.sin(z * 1.3 + i * 1.9)));
    }
    c.restore();
  }
  function hedefOn(c, p, z) { // gerçekleşince: sepetten yıldızlar fışkırır; ötekilerde dışa açılan altın ışınlar (1.4 sn)
    var d = p.durum || {}; if (!d.tamam) return;
    var tm = z - d.tamamZ; if (tm < 0) return;
    if (p.tip === 'sepet') {
      var RK = ['sari', 'kirmizi', 'turkuaz', 'pembe', 'mavi', 'yesil', 'turuncu'];
      for (var q = 0; q < 14; q++) {
        var bs = Math.floor(q / 7) * 0.55 + (q % 7) * 0.07, tq = (tm - bs) / 1.75; if (tq <= 0 || tq >= 1) continue;
        var yn = ((q % 7) - 3) / 3, X = p.x + yn * 150 * tq + (q > 6 ? 14 : 0), Y = p.y - 36 - (4 * tq * (1 - tq)) * (190 - Math.abs(yn) * 60 + (q % 3) * 22) + tq * tq * 26;
        c.save(); c.globalAlpha = tq < 0.8 ? 1 : (1 - tq) / 0.2; yumusak(c, X, Y, 26, 26, '255,236,150', 0.55); yildizR(c, X, Y, (13 + (q % 3) * 4) * Math.min(1, tq * 6), RK[q % 7], tq * 5 * (yn < 0 ? -1 : 1)); c.restore();
      }
      if (tm > 1.2) for (q = 0; q < 3; q++) { // sonra üç yıldız sepetin üstünde sakin sakin süzülür
        var g1 = Math.min(1, (tm - 1.2 - q * 0.18) * 2); if (g1 <= 0) continue;
        yildizR(c, p.x + (q - 1) * 50, p.y - 104 - (q === 1 ? 20 : 0) + Math.sin(z * 1.5 + q * 1.4) * 6, (q === 1 ? 19 : 14) * g1, ['pembe', 'sari', 'turkuaz'][q], Math.sin(z * 0.9 + q) * 0.2);
      }
      return;
    }
    if (tm > 1.4) return;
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
      // perçinler: dış ve iç duvar boyunca
      [m.wi, m.wo].forEach(function (rw) { for (var q = 1; q <= 5; q++) { var an = Math.PI / 2 + q / 6 * Math.PI / 2; c.beginPath(); c.arc(Math.cos(an) * rw, Math.sin(an) * rw, 2.6, 0, TAU); c.fillStyle = '#ffe3c2'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(90,36,10,0.8)'; c.stroke(); } });
      c.beginPath(); c.arc(0, 0, m.wo - 1.5, Math.PI * 0.62, Math.PI * 0.86); c.lineCap = 'round'; c.lineWidth = 3.4; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.stroke(); c.lineCap = 'butt';
      // pirinç bilezikler: giriş, çıkış, ortada
      function bilezik(w, h, tohum) {
        yuvarlakDik(c, -w / 2, -h / 2, w, h, 5); c.fillStyle = pirincDolgu(c, -w / 2, -h / 2, w / 2, h / 2); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      }
      var mid = (m.wi + m.wo) / 2, gen = m.wo - m.wi + T0 + 10;
      function halka() { bilezik(gen, 14); c.fillStyle = '#1fa899'; yuvarlakDik(c, -gen / 2 + 16, -2.4, gen - 32, 4.8, 2.4); c.fill(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(12,70,66,0.9)'; c.stroke(); }
      c.save(); c.translate(-mid, -S + 7); halka(); vida(c, -gen / 2 + 8, 0, 3); vida(c, gen / 2 - 8, 0, 3); c.restore();
      c.save(); c.translate(S - 7, mid); c.rotate(Math.PI / 2); halka(); vida(c, -gen / 2 + 8, 0, 3); vida(c, gen / 2 - 8, 0, 3); c.restore();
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
      var m = sarkacOlc(p), g0 = govdeGoster(p), bx = g0 ? g0.position.x : m.bx, by = g0 ? g0.position.y : m.by, r = m.r;
      var dx = bx - p.x, dy = by - p.y, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
      golge(c, bx + 8, by + 13, r * 0.95, r * 0.8, 0.16);
      c.save(); c.lineCap = 'round';
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(bx - ux * r, by - uy * r); c.lineWidth = 8.6; c.strokeStyle = KONTUR; c.stroke();
      c.lineWidth = 5.4; c.strokeStyle = '#efcf96'; c.stroke(); c.lineCap = 'butt'; c.strokeStyle = '#a4712f'; c.setLineDash([3.5, 6]); c.stroke(); c.setLineDash([]);
      c.restore();
      c.save(); c.translate(p.x, p.y);
      onb(c, 'sarkacAski', -52, -38, 56, 24, function (g) {
        golgeli(g, 3, 5, 4, function () { levha(g, -42, -28, 84, 19, 7, false, 3.6); }); vida(g, -30, -18.5, 4.2); vida(g, 30, -18.5, 4.2);
        g.beginPath(); g.moveTo(-11, -11); g.lineTo(11, -11); g.lineTo(6, 5); g.lineTo(-6, 5); g.closePath(); g.fillStyle = emaye(g, -8, 0, 9, 0, 'kirmizi'); g.fill(); kontur(g, 3); g.beginPath(); g.arc(0, 4, 8, 0, TAU); g.fillStyle = pirincDolgu(g, -7, -3, 7, 12); g.fill(); kontur(g, 3); g.beginPath(); g.arc(0, 4, 3, 0, TAU); g.fillStyle = '#5a3a14'; g.fill();
      });
      c.restore();
      c.save(); c.translate(bx, by); c.rotate(Math.atan2(-ux, uy));
      onb(c, 'sarkacTop' + r, -r - 8, -r - 16, r + 8, r + 8, function (g) {
        g.beginPath(); g.arc(0, 0, r, 0, TAU); var gd = g.createRadialGradient(-r * 0.36, -r * 0.42, r * 0.08, 0, 0, r * 1.05); gd.addColorStop(0, '#f6fafd'); gd.addColorStop(0.25, '#a9b6c3'); gd.addColorStop(0.7, '#4c5966'); gd.addColorStop(1, '#1f272f'); g.fillStyle = gd; g.fill();
        g.save(); g.clip(); g.beginPath(); g.ellipse(0, r * 0.12, r * 1.02, r * 0.26, 0, 0, Math.PI); g.lineWidth = 9; g.strokeStyle = 'rgba(40,24,8,0.8)'; g.stroke(); g.lineWidth = 6; g.strokeStyle = pirincDolgu(g, -r, 0, r, 0); g.stroke(); g.restore();
        for (var i = -1; i <= 1; i++) { g.beginPath(); g.arc(i * r * 0.55, r * (0.37 - Math.abs(i) * 0.05), 2.3, 0, TAU); g.fillStyle = '#6a430e'; g.fill(); }
        g.beginPath(); g.arc(0, 0, r * 0.88, 0.5, 1.4); g.lineWidth = 2.6; g.lineCap = 'round'; g.strokeStyle = 'rgba(190,220,250,0.5)'; g.stroke();
        g.beginPath(); g.ellipse(-r * 0.36, -r * 0.44, r * 0.25, r * 0.13, -0.65, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
        g.beginPath(); g.arc(0, 0, r, 0, TAU); kontur(g, 4.4); g.beginPath(); g.arc(0, -r + 1, 8, 0, TAU); g.fillStyle = pirincDolgu(g, -7, -r - 6, 7, -r + 8); g.fill(); kontur(g, 3);
      });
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
      var r = carkR(p), g0 = govdeGoster(p), a = g0 ? g0.angle : 0;
      if (!g0 && String(p.id).indexOf('ikon-') === 0) a = simdi() * 0.5;   // tepsi simgesi hafif dönsün
      var bas = (p.aci || 0) + CK_FAZ, w = g0 ? Math.abs(g0.angularVelocity) : 0;
      golge(c, p.x + 7, p.y + 10, r * 0.92, r * 0.8, 0.13);
      c.save(); c.translate(p.x, p.y); c.rotate(a + bas);
      onb(c, 'cark' + r, -r - 24, -r - 24, r + 24, r + 24, function (g) {
        // bağlayan pirinç çember (arkada)
        g.beginPath(); g.arc(0, 0, r * 0.6, 0, TAU); g.lineWidth = 8.5; g.strokeStyle = KONTUR; g.stroke(); g.lineWidth = 4.4; g.strokeStyle = pirincDolgu(g, -r * 0.5, -r * 0.5, r * 0.5, r * 0.5); g.stroke();
        for (var i = 0; i < CK_N; i++) {
          g.save(); g.rotate(i * TAU / CK_N - Math.PI / 2);
          g.save(); g.translate((12 + r) / 2, 0); tahta(g, r - 12, 16, 11 + i, false, true); g.restore();
          yuvarlakDik(g, r - 15, -20, 16, 40, 5); g.fillStyle = emaye(g, r - 15, -20, r + 1, 20, ['kirmizi', 'sari', 'turkuaz'][i % 3]); golgeli(g, 1, 3, 3, function () { g.fill(); }); kontur(g, 3.6); parlak(g, r - 11.5, -16, 3, 30, 0.7);
          vida(g, r - 7, 0, 3); vida(g, r * 0.6, 0, 3.6); g.restore();
        }
        g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fillStyle = pirincDolgu(g, -20, -20, 20, 22); golgeli(g, 1, 3, 4, function () { g.fill(); }); kontur(g, 4);
        for (i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6 + 0.52); g.beginPath(); g.arc(18, 0, 2.2, 0, TAU); g.fillStyle = '#7a4d12'; g.fill(); g.restore(); }
        g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fillStyle = emaye(g, -9, -10, 9, 11, 'kirmizi'); g.fill(); kontur(g, 2.8);
      });
      c.restore();
      c.save(); c.translate(p.x, p.y); vida(c, 0, 0, 6);
      if (w > 0.02) { c.globalAlpha = Math.min(0.5, w * 7); c.lineCap = 'round'; c.strokeStyle = '#fff4d8'; c.lineWidth = 4; for (var q = 0; q < 3; q++) { var b0 = a + q * TAU / 3; c.beginPath(); c.arc(0, 0, r + 16, b0, b0 + 0.55); c.stroke(); } }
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
      onb(c, 'damla', -12, -12, 12, 12, function (g) { g.beginPath(); g.moveTo(0, -9.5); g.bezierCurveTo(4, -6, 8, -2, 8, 1.5); g.bezierCurveTo(8, 11, -8, 11, -8, 1.5); g.bezierCurveTo(-8, -2, -4, -6, 0, -9.5); g.closePath(); g.fillStyle = emaye(g, -5, -8, 5, 9, 'mavi'); g.fill(); g.lineWidth = 2.1; g.strokeStyle = '#17497f'; g.stroke(); g.beginPath(); g.ellipse(-3, 2.6, 1.7, 3, 0.3, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.92)'; g.fill(); });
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
