/* Mucit Feza — BOYALI PARÇALAR (b_parca2): balon, bant, yıldız kavanozu, boru, sarkaç, çark, mıknatıs, fırlatıcı, asansör, düğme, kapı, ışınlayıcı, ampul.
   Yalnız ÇİZİM: PARCA.TIPLER[tip].ciz sarmalanır (ikonlar da aynı ciz'i kullanır). Fizik, boyut, dokunma alanı değişmez.
   Resimler resim/b/b2_*.webp; her birinin sahnedeki dikdörtgeni aşağıda (../boya/b_parca2_hazirla.py aynı tabloyla üretir).
   Bir tipin resimleri yüklenene kadar (ya da yüklenemezse) eski çizim görünür. */
(function (global) {
  'use strict';
  var PARCA = global.PARCA, M = global.Matter;
  if (!PARCA || !PARCA.TIPLER || !PARCA.BOYA || !M) return;
  var T = PARCA.TIPLER, BY = PARCA.BOYA, KONTUR = BY.KONTUR, golge = BY.golge, yumusak = BY.yumusak, onb = BY.onb, golgeli = BY.golgeli, PI = Math.PI, TAU = PI * 2;
  function hata(e) { try { global.MF.hata('boya_b', e); } catch (x) {} }
  function simdi() { return (global.performance ? performance.now() : Date.now()) / 1000; }
  function hashId(id) { var s = String(id == null ? 'x' : id), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ayna(p) { return p.ayna === -1 ? -1 : 1; }
  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function ikonMu(p) { return String(p.id).indexOf('ikon-') === 0; }
  function govde(p) { return p.govdeler && p.govdeler[0]; }

  // ---------- resimler: ad → sahne dikdörtgeni [x0, y0, x1, y1] ----------
  var K = {
    balon_0: [-46, -50, 46, 60], balon_1: [-46, -50, 46, 60], balon_2: [-46, -50, 46, 60], balon_3: [-46, -50, 46, 60], balon_4: [-46, -50, 46, 60],
    kavanoz: [-76, -86, 76, 86],
    yildiz_0: [-13, -13, 13, 13], yildiz_1: [-13, -13, 13, 13], yildiz_2: [-13, -13, 13, 13], yildiz_3: [-13, -13, 13, 13], yildiz_4: [-13, -13, 13, 13], yildiz_5: [-13, -13, 13, 13], yildiz_6: [-13, -13, 13, 13],
    halat: [-6, 0, 6, 60], levha: [-52, -10, 52, 10], halka: [-9, -9, 9, 9],
    aski: [-46, -32, 46, 18], gulle: [-42, -56, 42, 42],
    cark: [-116, -116, 116, 116], carkgobek: [-27, -27, 27, 27], disli: [-14, -14, 14, 14],
    miknatis: [-54, -54, 56, 54],
    boru: [-140, -140, 140, 140],
    bant_govde: [-164, -19, 164, 19], bant_ayak: [-20, -4, 20, 28], bant_ok: [-24, -15, 24, 15], cevron: [-5, -5, 5, 5],
    fir_taban: [-116, 58, 60, 90], fir_direk: [-20, -16, 20, 66], fir_kol: [-18, -10, 92, 10], fir_kasik: [-70, -38, 62, 26], fir_top: [-16, -16, 16, 16], yaylik: [0, -13, 60, 13],
    as_ray: [-15, 0, 15, 80], as_baslik: [-23, -10, 23, 10], as_plat: [-103, -15, 103, 15],
    dugme_taban: [-91, 0, 91, 15], dugme_k: [-59, -9, 59, 6], dugme_y: [-59, -9, 59, 6],
    kapi_tahta: [-17, 0, 17, 150], kapi_kusak: [-20, -10, 20, 10], kapi_ayak: [-19, -8, 19, 8], kapi_baslik: [-42, -28, 42, 17], yuva: [-13, -13, 13, 13],
    isin_0: [-76, -14, 76, 90], isin_1: [-76, -14, 76, 90], isin_2: [-76, -14, 76, 90], isin_3: [-76, -14, 76, 90],
    amp_sonuk: [-46, -46, 46, 82], amp_yanik: [-46, -46, 46, 82], amp_taban: [-52, 70, 52, 95]
  };
  var R = {}, kaynak = 'resim/b/b2_';
  Object.keys(K).forEach(function (ad) {
    var i = new Image(); i.decoding = 'async';
    i.onload = function () { R[ad] = i; }; i.onerror = function () { hata('resim yok: ' + ad); };
    i.src = kaynak + ad + '.webp';
  });
  function im(c, ad) { var k = K[ad]; c.drawImage(R[ad], k[0], k[1], k[2] - k[0], k[3] - k[1]); }
  function imYer(c, ad, x, y, olcek, aci) { c.save(); c.translate(x, y); if (aci) c.rotate(aci); if (olcek != null && olcek !== 1) c.scale(olcek, olcek); im(c, ad); c.restore(); }
  // levha gibi düz parçalar: sahnedeki w × h ölçüsüne gerilir, iki ucu (uc: birim) bozulmaz
  function uclu(c, ad, x0, y0, w, h, uc) {
    var r = R[ad], k = K[ad], sx = r.width / (k[2] - k[0]), u = uc * sx, uh = uc * h / (k[3] - k[1]);
    uh = Math.min(uh, w / 2);
    c.drawImage(r, 0, 0, u, r.height, x0, y0, uh, h);
    c.drawImage(r, u, 0, r.width - 2 * u, r.height, x0 + uh - 0.3, y0, w - 2 * uh + 0.6, h);
    c.drawImage(r, r.width - u, 0, u, r.height, x0 + w - uh, y0, uh, h);
  }
  // dikey döşeme: resmin tamamı y0'dan başlayarak L boyunca yinelenir (son parça kırpılır)
  function doseDik(c, ad, x, y0, L, gen) {
    var r = R[ad], k = K[ad], w = k[2] - k[0], b = k[3] - k[1], s = gen ? gen / w : 1; b *= s; w *= s;
    for (var y = 0; y < L - 0.01; y += b) { var h = Math.min(b, L - y); c.drawImage(r, 0, 0, r.width, r.height * h / b, x - w / 2, y0 + y, w, h + (h === b ? 0.4 : 0)); }
  }
  function halat(c, x0, y0, x1, y1, gen) { // iki nokta arası boyalı ip
    var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy); if (L < 1) return;
    c.save(); c.translate(x0, y0); c.rotate(Math.atan2(-dx, dy)); doseDik(c, 'halat', 0, 0, L, gen || 9); c.restore();
  }
  // resim + yumuşak düşen gölge (bir kez önbelleğe)
  function gim(c, ad) { var k = K[ad]; onb(c, 'bb_' + ad, k[0] - 8, k[1] - 8, k[2] + 18, k[3] + 22, function (g) { golgeli(g, 4, 6, 5, function () { im(g, ad); }); }); }
  function guclu(c, ad, w, h, uc) { // gölgeli uçlu parça, ortası (0,0)
    onb(c, 'bbu_' + ad + Math.round(w), -w / 2 - 8, -h / 2 - 8, w / 2 + 18, h / 2 + 22, function (g) {
      var cv = document.createElement('canvas'); cv.width = Math.ceil(w * 2); cv.height = Math.ceil(h * 2); var q = cv.getContext('2d'); q.scale(2, 2); uclu(q, ad, 0, 0, w, h, uc);
      golgeli(g, 4, 6, 5, function () { g.drawImage(cv, -w / 2, -h / 2, w, h); });
    });
  }
  function yuvarlakDik(c, x, y, w, h, r) { BY.yuvarlakDik(c, x, y, w, h, r); }

  // tip çizimini değiştir: gereken resimler hazır değilse ya da hata olursa eski çizim
  function boya(tip, gerek, fn, kosul) {
    var t = T[tip]; if (!t || !t.ciz) return;
    var eski = t.ciz, bozuk = false;
    t.ciz = function (c, p, z) {
      var i, tamam = !bozuk && (!kosul || kosul(p));
      if (tamam) for (i = 0; i < gerek.length; i++) if (!R[gerek[i]]) { tamam = false; break; }
      if (!tamam) return eski.call(t, c, p, z);
      c.save();
      try { fn(c, p, z); } catch (e) { bozuk = true; hata(e); }
      c.restore();
    };
  }

  // ---------- kanal işareti: boyalı pirinç yuva içinde renkli taş + biçim (daire, kare, üçgen, elmas, artı) ----------
  var KR = ['#e8452c', '#2f86d6', '#3fae5a', '#f2b51f', '#9b59d0', '#ff7ab0'];
  function simgeYol(c, k, r) {
    c.beginPath();
    switch ((k - 1 + 50) % 5) {
      case 0: c.arc(0, 0, r * 0.5, 0, TAU); break;
      case 1: c.rect(-r * 0.42, -r * 0.42, r * 0.84, r * 0.84); break;
      case 2: c.moveTo(0, -r * 0.55); c.lineTo(r * 0.52, r * 0.4); c.lineTo(-r * 0.52, r * 0.4); c.closePath(); break;
      case 3: c.moveTo(0, -r * 0.6); c.lineTo(r * 0.5, 0); c.lineTo(0, r * 0.6); c.lineTo(-r * 0.5, 0); c.closePath(); break;
      default: c.rect(-r * 0.18, -r * 0.55, r * 0.36, r * 1.1); c.rect(-r * 0.55, -r * 0.18, r * 1.1, r * 0.36);
    }
  }
  function tas(c, x, y, k, r, parla) { // r: dış yarıçap
    var rk = typeof k === 'string' ? k : KR[(k - 1 + 24) % 6];
    c.save(); c.translate(x, y); c.scale(r / 13, r / 13);
    if (parla) yumusak(c, 0, 0, 26, 26, '255,255,215', 0.7);
    onb(c, 'bbTas' + rk + (typeof k === 'string' ? 'x' : k) + (parla ? 'p' : ''), -14, -14, 14, 14, function (g) {
      im(g, 'yuva');
      g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fillStyle = rk; g.fill();
      var q = g.createRadialGradient(-3, -4, 0.5, 0, 0, 9.4); q.addColorStop(0, 'rgba(255,255,255,0.75)'); q.addColorStop(0.4, 'rgba(255,255,255,0.05)'); q.addColorStop(1, parla ? 'rgba(80,30,5,0.2)' : 'rgba(40,12,5,0.6)'); g.fillStyle = q; g.fill();
      g.lineWidth = 1.5; g.strokeStyle = KONTUR; g.stroke();
      if (typeof k !== 'string') { simgeYol(g, k, 8.6); g.fillStyle = 'rgba(50,20,5,0.35)'; g.save(); g.translate(0.5, 0.9); g.fill(); g.restore(); simgeYol(g, k, 8.6); g.fillStyle = '#fff6e2'; g.fill(); }
      g.beginPath(); g.ellipse(-3.2, -5.2, 2.6, 1.3, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
    });
    c.restore();
  }

  // ======================= BALON =======================
  var BL_R = 40, BL_RENK = ['#e8452c', '#2f86d6', '#f2b51f', '#3fae5a', '#9b59d0'], sonDunya = null, renkOnb = {};
  function renkNo(h) {
    if (renkOnb[h] != null) return renkOnb[h];
    function oku(s) { var n = parseInt(String(s).replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    var a = oku(h), en = 1e9, no = 0;
    BL_RENK.forEach(function (r, i) { var b = oku(r), f = Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2); if (f < en) { en = f; no = i; } });
    return (renkOnb[h] = no);
  }
  if (T.balon) { var balonKur = T.balon.olustur; T.balon.olustur = function (p, dunya) { if (dunya) sonDunya = dunya; return balonKur.call(T.balon, p, dunya); }; }
  function ipSiniri(p, x, y0, L) { // ipin altındaki ilk sabit gövdeye kadar olan boy (önbellekli; yalnız çizim)
    if (!sonDunya || L <= 0 || !p.govdeler || !p.govdeler.length) return L;
    var d = p.durum || (p.durum = {}), key = Math.round(x / 2) + ',' + Math.round(y0 / 2) + ',' + Math.round(L);
    if (d.ipKey === key && d.ipDunya === sonDunya) return d.ipVal;
    var tum = M.Composite.allBodies(sonDunya), sb = [], s = L;
    for (var i = 0; i < tum.length; i++) {
      var b = tum[i]; if (!b.isStatic || b.isSensor || b.parca === p) continue;
      var bb = b.bounds; if (bb.max.x < x - 2 || bb.min.x > x + 2 || bb.max.y < y0 || bb.min.y > y0 + L) continue;
      sb.push(b);
    }
    if (sb.length) for (var t = 2; t <= L; t += 3) if (M.Query.point(sb, { x: x, y: y0 + t }).length) { s = Math.max(0, t - 3); break; }
    d.ipKey = key; d.ipDunya = sonDunya; d.ipVal = s;
    return s;
  }
  boya('balon', ['balon_0', 'balon_1', 'balon_2', 'balon_3', 'balon_4', 'halka'], function (c, p) {
    var g = govde(p), din = g && !g.isStatic, kx = din ? g.position.x : p.x, ky = din ? g.position.y : p.y, o = p.ozellik || {}, r = o.r || BL_R, z = simdi(), d = p.durum || {};
    var renk = o.renk || BL_RENK[hashId(p.id) % 5], vx = din ? g.velocity.x : 0, vy = din ? g.velocity.y : 0;
    var sal = Math.sin(z * 1.7 + hashId(p.id)) * 4 - vx * 5, ipL = r * 2.2, x0 = kx, y0 = ky + r * 1.36;
    ipL = Math.min(ipL, Math.max(0, 998 - y0 - Math.min(0, vy) * 2));
    var ipO = o.ip, bagli = false; if (ipO > 0) ipL = Math.min(ipL, ipO);
    var ipS = ipSiniri(p, x0, y0, ipO > 0 ? ipL + 8 : ipL), ipYat = 0;
    if (ipO > 0) { if (ipS <= ipL + 8) { bagli = true; ipL = ipS; } sal *= Math.min(1, ipL / 60) * 0.5; }
    else if (ipS < ipL) { ipYat = Math.min(26, (ipL - ipS) * 0.6); ipL = ipS; sal *= Math.min(1, ipL / 60); }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x0, y0 - 4);
    if (ipYat > 0) {
      var ys = y0 + ipL, yon = (hashId(p.id) % 2) ? 1 : -1;
      c.bezierCurveTo(x0 + sal, y0 + ipL * 0.4, x0 - sal * 0.5, ys - 4, x0 + yon * 6, ys);
      c.quadraticCurveTo(x0 + yon * (6 + ipYat * 0.5), ys + 1, x0 + yon * (6 + ipYat), ys - 3);
    } else c.bezierCurveTo(x0 + sal, y0 + ipL * 0.35, x0 - sal, y0 + ipL * 0.65, x0 + sal * 0.6 - vx * 3, y0 + ipL + Math.min(0, vy) * 2);
    c.lineWidth = 4.2; c.strokeStyle = '#4a2c16'; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#c99e5e'; c.stroke(); c.lineWidth = 1; c.strokeStyle = '#fff0cd'; c.stroke();
    c.restore();
    if (bagli) imYer(c, 'halka', x0, y0 + ipL - 3, 0.9);
    if (d.tavanda) yumusak(c, kx, ky, r * 2.1, r * 2.1, '255,235,150', 0.5 * Math.min(1, (z - d.tavanda) * 2));
    imYer(c, 'balon_' + renkNo(renk), kx, ky, r / 40, sal * 0.006);
  });

  // ======================= BANT =======================
  boya('bant', ['bant_govde', 'bant_ayak', 'bant_ok', 'cevron', 'disli'], function (c, p) {
    var z = simdi(), d = p.durum || {}, s = ayna(p), o = p.ozellik || {}, w = o.w || 320, hiz = o.hiz || 4.5, h = 30, Rr = h / 2 - 2.4, i;
    if (d.calisZ && z - d.calisZ < 0.3) d.kay = (d.kay || 0) + s * hiz * 60 * Math.min(0.1, Math.max(0, z - (d.sonC || z)));
    d.sonC = z;
    var kay = d.kay || 0;
    c.translate(p.x, p.y); c.rotate((p.aci || 0) * s);
    golge(c, 6, h / 2 + 14, w / 2, 9, 0.26);
    imYer(c, 'bant_ayak', -w * 0.32, h / 2 - 2); imYer(c, 'bant_ayak', w * 0.32, h / 2 - 2);
    guclu(c, 'bant_govde', w + 8, 38, 26);
    // içte dönen pirinç dişliler
    var don = kay / (h / 2), n = Math.max(2, Math.round(w / 64));
    for (i = 0; i <= n; i++) if (Math.abs(-w / 2 + 16 + (w - 32) * i / n) > 26) imYer(c, 'disli', -w / 2 + 16 + (w - 32) * i / n, 0, 0.66, don + i * 0.3);
    // kayışla birlikte dolaşan pirinç ok başları (yön her zaman okunur)
    var duz = w - h, tur = 2 * duz + TAU * Rr, ad = Math.max(12, Math.round(tur / 26)), ara = tur / ad;
    for (i = 0; i < ad; i++) {
      var u = (((i * ara + kay) % tur) + tur) % tur, x, y, a;
      if (u < duz) { x = -duz / 2 + u; y = -Rr; a = 0; }
      else if (u < duz + PI * Rr) { a = (u - duz) / Rr; x = duz / 2 + Math.sin(a) * Rr; y = -Math.cos(a) * Rr; }
      else if (u < 2 * duz + PI * Rr) { x = duz / 2 - (u - duz - PI * Rr); y = Rr; a = PI; }
      else { a = PI + (u - 2 * duz - PI * Rr) / Rr; x = -duz / 2 + Math.sin(a) * Rr; y = -Math.cos(a) * Rr; }
      c.save(); c.translate(x, y); c.rotate(a); c.scale(s, 1); im(c, 'cevron'); c.restore();
    }
    c.scale(s, 1); im(c, 'bant_ok');
  });

  // ======================= YILDIZ KAVANOZU =======================
  boya('yildiz_kavanoz', ['kavanoz', 'yildiz_0', 'yildiz_1', 'yildiz_2', 'yildiz_3', 'yildiz_4', 'yildiz_5', 'yildiz_6', 'levha', 'halat', 'halka'], function (c, p) {
    var z = simdi(), d = p.durum || {}, ters = !!(p.ozellik && p.ozellik.ters), tm = d.tamam ? z - d.tamamZ : -1, yan = tm >= 0 ? Math.min(1, tm * 1.3) : 0, ust = p.y - 80, k;
    var tav = p.ozellik && p.ozellik.ip ? ust - p.ozellik.ip : 0; // ozellik.ip: tavana kadar değil, bu boyda ipin ucundaki levhaya asılı
    if (ters && ust > 6) { halat(c, p.x - 34, tav + 4, p.x - 34, ust + 4, 8); halat(c, p.x + 34, tav + 4, p.x + 34, ust + 4, 8); uclu(c, 'levha', p.x - 54, tav - 5, 108, 17, 14); }
    c.save(); c.translate(p.x, p.y);
    if (ters) c.scale(1, -1); else golge(c, 4, 84, 73, 10, 0.28);
    if (yan > 0) yumusak(c, 0, 6, 190 + 7 * Math.sin(z * 1.8), 180, '255,226,120', 0.75 * yan);
    onb(c, 'bbKvIc', -70, -70, 70, 82, function (g) { yuvarlakDik(g, -66, -64, 132, 142, 18); var q = g.createLinearGradient(-66, 0, 66, 0); q.addColorStop(0, 'rgba(150,214,226,0.42)'); q.addColorStop(0.25, 'rgba(226,248,252,0.2)'); q.addColorStop(0.75, 'rgba(200,236,242,0.16)'); q.addColorStop(1, 'rgba(120,186,204,0.42)'); g.fillStyle = q; g.fill(); });
    if (yan > 0) yumusak(c, 0, 26, 78, 78, '255,240,160', 0.95 * yan);
    function yildizlar(on) { // içte süzülen yıldızlar: gerçekleşince sırayla uyanır, camın önünde parlar
      for (var k = 0; k < 7; k++) {
        var u = tm < 0 ? 0 : Math.max(0, Math.min(1, (tm - k * 0.13) / 0.5)), sx = ((k * 37) % 96) - 46, sy = -30 + ((k * 53) % 62) + Math.sin(z * (0.7 + u * 0.7) + k * 1.7) * (1.5 + 4 * u);
        if (on && u <= 0.3) continue;
        if (u > 0) yumusak(c, sx, sy, 24 * u, 24 * u, '255,250,200', on ? 0.4 : 0.9);
        c.save(); c.globalAlpha *= on ? (u - 0.3) / 0.7 : 0.8; c.translate(sx, sy); c.rotate(Math.sin(z * 0.8 + k) * 0.25); if (ters) c.scale(1, -1);
        var b = (10 + (k % 3) * 2.2) * (1 + 0.35 * Math.sin(u * PI) + 0.12 * u) / 12; c.scale(b, b); im(c, 'yildiz_' + (u > 0.3 ? k : 6)); c.restore();
      }
    }
    yildizlar(false);
    im(c, 'kavanoz'); if (yan > 0) yildizlar(true);
    c.save(); c.translate(0, 52); if (ters) c.scale(1, -1); im(c, 'yildiz_0'); c.restore();
    if (ters && ust > 6) { uclu(c, 'levha', -46, 76, 92, 13, 14); imYer(c, 'halka', -34, 86, 0.75); imYer(c, 'halka', 34, 86, 0.75); }
    c.restore();
    if (yan > 0) for (k = 0; k < 8; k++) { // ateşböceği gibi süzülen ışıklar
      var aa = k / 8 * TAU + z * 0.45, fx = p.x + Math.cos(aa) * (100 + 10 * Math.sin(z + k)) * yan, fy = p.y + Math.sin(aa) * (84 + 14 * Math.sin(z * 0.9 + k * 2)) * yan;
      yumusak(c, fx, fy, 15, 15, '255,238,130', (0.55 + 0.3 * Math.sin(z * 1.5 + k)) * yan); yumusak(c, fx, fy, 5, 5, '255,253,230', yan);
    }
  });

  // ======================= BORU =======================
  boya('boru', ['boru'], function (c, p) {
    var s = ayna(p), a = (p.aci || 0) * s;
    c.save(); c.translate(p.x + 7, p.y + 10); c.rotate(a); c.scale(s, 1);
    onb(c, 'bbBoruGolge', -140, -140, 140, 140, function (g) { // yumuşak gölge (yayın biçiminde)
      g.beginPath(); g.moveTo(-71, -129); g.lineTo(-71, -79); g.arc(79, -79, 150, PI, PI / 2, true); g.lineTo(129, 71);
      g.lineCap = 'butt'; [128, 122, 114].forEach(function (w) { g.lineWidth = w; g.strokeStyle = 'rgba(38,18,4,0.1)'; g.stroke(); });
    });
    c.restore();
    c.translate(p.x, p.y); c.rotate(a); c.scale(s, 1); im(c, 'boru');
  }, function (p) { var o = p.ozellik || {}; return (!o.r || o.r === 150) && (!o.ic || o.ic === 84); });

  // ======================= SARKAÇ =======================
  boya('sarkac', ['aski', 'gulle', 'halat'], function (c, p) {
    var o = p.ozellik || {}, r = o.r || 36, g0 = govde(p), bx, by;
    if (g0) { bx = g0.position.x; by = g0.position.y; }
    else { var ip = Math.max(70, Math.min(o.ip || 260, ((global.MF && MF.H0) || 1000) - 6 - r - p.y)), b = (o.bas || 0) * ayna(p); bx = p.x + Math.sin(b) * ip; by = p.y + Math.cos(b) * ip; }
    var dx = bx - p.x, dy = by - p.y, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, k = r / 36;
    golge(c, bx + 8, by + 13, r * 0.95, r * 0.8, 0.18);
    c.save(); c.translate(p.x, p.y); gim(c, 'aski'); c.restore();
    halat(c, p.x + ux * 5, p.y + uy * 5, bx - ux * 50 * k, by - uy * 50 * k, 9.5);
    imYer(c, 'gulle', bx, by, k, Math.atan2(-ux, uy));
  });

  // ======================= ÇARK =======================
  boya('cark', ['cark', 'carkgobek'], function (c, p) {
    var r = (p.ozellik && p.ozellik.r) || 110, g0 = govde(p), a = g0 ? g0.angle : 0, w = g0 ? Math.abs(g0.angularVelocity) : 0;
    if (!g0 && ikonMu(p)) a = simdi() * 0.5;
    golge(c, p.x + 7, p.y + 10, r * 0.92, r * 0.8, 0.14);
    imYer(c, 'cark', p.x, p.y, r / 110, a + (p.aci || 0) + 0.18);
    imYer(c, 'carkgobek', p.x, p.y);   // göbek dönmez: ışığı hep sol üstten kalır
    if (w > 0.02) { c.translate(p.x, p.y); c.globalAlpha *= Math.min(0.5, w * 7); c.lineCap = 'round'; c.strokeStyle = '#fff4d8'; c.lineWidth = 4; for (var q = 0; q < 3; q++) { var b0 = a + q * TAU / 3; c.beginPath(); c.arc(0, 0, r + 16, b0, b0 + 0.55); c.stroke(); } }
  });

  // ======================= MIKNATIS =======================
  boya('miknatis', ['miknatis'], function (c, p) {
    var d = p.durum || {}, z = simdi(), s = ayna(p), ik = ikonMu(p), cek = d.cekZ && z - d.cekZ < 0.25, k;
    golge(c, p.x + 4, p.y + 56, 52, 8, 0.26);
    c.translate(p.x, p.y); c.rotate((p.aci || 0) * s); c.scale(s, 1);
    c.lineCap = 'round';
    var ga = c.globalAlpha;
    if (!ik) for (k = 0; k < 4; k++) { // kutba doğru yavaşça daralan yumuşak çekim yayları
      var ph = (z * 0.32 + k / 4) % 1, rr = 34 + (1 - ph) * 190; c.globalAlpha = ga * Math.sin(ph * PI) * (cek ? 0.7 : 0.26);
      c.beginPath(); c.arc(56, 0, rr, -0.75, 0.75); c.lineWidth = 10; c.strokeStyle = 'rgba(214,70,48,0.3)'; c.stroke(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,214,160,0.75)'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#fffaf0'; c.stroke();
    }
    c.globalAlpha = ga;
    if (cek) { yumusak(c, 50, -34, 36, 36, '255,190,150', 0.7); yumusak(c, 50, 34, 36, 36, '255,190,150', 0.7); }
    gim(c, 'miknatis');
    if (!ik) for (k = 0; k < 2; k++) { var pr = 11 + 4 * Math.sin(z * 1.4 + k * 2); yumusak(c, 48, k ? 32 : -36, pr, pr, '255,255,240', cek ? 0.85 : 0.4); }
  });

  // ======================= FIRLATICI =======================
  var FR_A0 = PI - 0.45;
  boya('firlatici', ['fir_taban', 'fir_direk', 'fir_kol', 'fir_kasik', 'fir_top', 'yaylik', 'disli'], function (c, p) {
    var d = p.durum || {}, alfa = d.alfa == null ? FR_A0 : d.alfa, s = ayna(p), ca = Math.cos(alfa), sa = Math.sin(alfa);
    c.translate(p.x, p.y); c.rotate((p.aci || 0) * s); c.scale(s, 1); c.translate(37, -25);
    golge(c, -27, 88, 96, 11, 0.28);
    // bakır yay: kolun arka ucundan tabana
    var ax = -ca * 30, ay = -sa * 30, dx = 28 - ax, dy = 64 - ay, L = Math.sqrt(dx * dx + dy * dy), k = K.yaylik;
    c.save(); c.translate(ax, ay); c.rotate(Math.atan2(dy, dx)); c.drawImage(R.yaylik, 0, k[1], L, k[3] - k[1]); c.restore();
    gim(c, 'fir_taban'); gim(c, 'fir_direk');
    c.save(); c.rotate(alfa); c.scale(1, -1); im(c, 'fir_kol'); c.restore();   // kol sola uzanır: ışık üstte kalsın
    imYer(c, 'fir_top', ax, ay);
    c.save(); c.translate(80 * ca, 80 * sa); c.rotate(alfa - FR_A0); im(c, 'fir_kasik'); c.restore();
    imYer(c, 'disli', 0, 0, 1.25, alfa);
  });

  // ======================= ASANSÖR =======================
  function asOlc(p) {
    var o = p.ozellik || {}, yon = o.yon || (Math.abs(Math.sin(p.aci || 0)) > 0.7 ? 'yatay' : 'dikey'), s = ayna(p);
    return { dik: yon !== 'yatay', yol: o.yol == null ? 300 : o.yol, w: o.w || 200, dx: yon === 'yatay' ? s : 0, dy: yon === 'yatay' ? 0 : -s };
  }
  boya('asansor', ['as_ray', 'as_baslik', 'as_plat', 'disli'], function (c, p) {
    var m = asOlc(p), g0 = govde(p), px = g0 ? g0.position.x : p.x, py = g0 ? g0.position.y : p.y, rot = (p.durum && p.durum.ang) || 0;
    var ex = p.x + m.dx * m.yol, ey = p.y + m.dy * m.yol, x0 = Math.min(p.x, ex), x1 = Math.max(p.x, ex), y0 = Math.min(p.y, ey), y1 = Math.max(p.y, ey), L = m.dik ? (y1 - y0) + 40 : (x1 - x0) + 40;
    c.save();
    if (m.dik) { golge(c, p.x + 6, y1 + 27, 42, 8, 0.26); c.translate(p.x, y0 - 14); } else { golge(c, (x0 + x1) / 2 + 5, p.y + 58, L / 2, 8, 0.24); c.translate(x0 - 20, p.y + 36); c.rotate(-PI / 2); }
    doseDik(c, 'as_ray', 0, 0, L); imYer(c, 'as_baslik', 0, 2); imYer(c, 'as_baslik', 0, L - 2);
    c.restore();
    if (m.dik) imYer(c, 'disli', p.x, y0 - 24, 1, rot * 0.9); else imYer(c, 'disli', x1 + 26, p.y + 36, 0.95, rot * 0.9);
    c.translate(px, py); if (g0) c.rotate(g0.angle);
    imYer(c, 'disli', -m.w / 2 + 30, 18, 1, rot); imYer(c, 'disli', m.w / 2 - 30, 18, 1, rot);
    guclu(c, 'as_plat', m.w + 6, 30, 26);
  });

  // ======================= DÜĞME =======================
  boya('dugme', ['dugme_taban', 'dugme_k', 'dugme_y', 'yuva'], function (c, p) {
    var d = p.durum || {}, z = simdi(), a = p.aci || 0, k = (p.ozellik && Math.round(+p.ozellik.kanal)) || 1, t = d.basili ? z - (d.basZ || 0) : 0;
    var ine = d.basili ? 3 * ease(t / 0.12) : 0, yan = d.basili ? ease(t / 0.35) : 0;
    c.translate(p.x, p.y); c.rotate(a);
    if (Math.abs(a) < 0.05) golge(c, 5, 13, 92, 7, 0.28);
    if (yan > 0) {
      yumusak(c, 0, -10, 130, 90, '130,255,160', 0.75 * yan);
      if (t < 0.9) { c.save(); c.globalAlpha *= 1 - t / 0.9; c.beginPath(); c.arc(0, 0, 50 + t * 100, PI, TAU); c.lineWidth = 6 * (1 - t / 0.9) + 2; c.strokeStyle = '#d8ffd8'; c.stroke(); c.restore(); }
    }
    c.save(); c.translate(0, ine); im(c, 'dugme_k'); if (yan > 0) { c.globalAlpha *= yan; im(c, 'dugme_y'); } c.restore();
    gim(c, 'dugme_taban');
    tas(c, -71, 7.4, k, 6.4, d.basili); tas(c, 71, 7.4, k, 6.4, d.basili);
  });

  // ======================= KAPI =======================
  boya('kapi', ['kapi_tahta', 'kapi_kusak', 'kapi_ayak', 'kapi_baslik', 'yuva'], function (c, p) {
    var d = p.durum || {}, o = p.ozellik || {}, a = p.aci || 0, H = o.h > 0 ? Math.max(100, Math.min(420, +o.h)) : 220, yol = o.yol > 0 ? +o.yol : H, k = Math.round(+o.kanal) || 1;
    var e = ease(p.govdeler && p.govdeler.length ? (d.ac || 0) : 0);
    c.translate(p.x, p.y); c.rotate(a);
    if (Math.abs(a) < 0.05) golge(c, 6, H / 2 + 2, 34, 8, 0.26);
    if (e > 0 && e < 1) yumusak(c, 0, H / 2 - H * e / 2, 60, H * e / 2 + 20, '255,240,190', 0.35);
    c.save(); c.beginPath(); c.rect(-120, -H / 2, 240, H * 4); c.clip(); c.translate(0, -yol * e);
    var kr = R.kapi_tahta, kb = K.kapi_tahta;   // tahta: tek parça, boyu H (damar yalnız uzar)
    c.drawImage(kr, kb[0], -H / 2, kb[2] - kb[0], H);
    var kf = H < 130 ? 0.3 : 0.32; imYer(c, 'kapi_kusak', 0, -kf * H); imYer(c, 'kapi_kusak', 0, kf * H - (H < 130 ? 4 : 0)); imYer(c, 'kapi_ayak', 0, H / 2 - 7);
    tas(c, 0, 0, k, 15, e > 0);
    c.restore();
    c.translate(0, -H / 2 - 14); gim(c, 'kapi_baslik');
    if (e > 0) yumusak(c, 0, 1, 34, 30, '180,255,190', 0.7 * e);
    tas(c, 0, 0.5, k, 10.5, e > 0);
  });

  // ======================= IŞINLAYICI =======================
  var IS_HALKA = ['#b98cff', '#7cc0ff', '#6fe3d2', '#ff8cc8'], IS_KOYU = ['#7a45c8', '#3f86e0', '#2db8a8', '#d84a98'], IS_ISIK = ['190,150,255', '140,200,255', '130,240,220', '255,160,210'];
  boya('isinlayici', ['isin_0', 'isin_1', 'isin_2', 'isin_3', 'yildiz_6', 'yuva'], function (c, p) {
    var d = p.durum || {}, z = simdi(), A = (p.aci || 0) * ayna(p), n = p.ozellik && +p.ozellik.cift > 0 ? Math.round(+p.ozellik.cift) : 1, j = (n - 1 + 40) % 4, i;
    var par = d.parlaZ != null ? Math.max(0, 1 - (z - d.parlaZ) / 0.7) : 0, L = 70;
    c.translate(p.x, p.y); c.rotate(A);
    yumusak(c, 0, -6, 112 + 14 * par, 112 + 14 * par, IS_ISIK[j], 0.4 + 0.35 * par);
    gim(c, 'isin_' + j);
    // penceredeki derinlik: içe akan ışık halkaları ve süzülen yıldızlar (yavaş, sakin)
    c.save(); c.beginPath(); c.moveTo(-41, 8); c.lineTo(41, 8); c.lineTo(35, 51); c.lineTo(-35, 51); c.closePath(); c.clip();
    var ga = c.globalAlpha; c.lineWidth = 2.6; c.strokeStyle = IS_HALKA[j];
    for (i = 0; i < 4; i++) { var f = (z * 0.22 + i / 4) % 1; c.globalAlpha = ga * Math.sin(f * PI) * 0.65; c.beginPath(); c.ellipse(0, 10 + f * 40, 40 * (1 - f * 0.62), 12 * (1 - f * 0.5), 0, 0, TAU); c.stroke(); }
    for (i = 0; i < 6; i++) { var yy = (z * 10 + i * 8.5) % 50, xx = Math.sin(z * 0.6 + i * 1.7 + hashId(p.id) % 7) * 28; c.globalAlpha = ga * Math.sin(yy / 50 * PI) * 0.95; imYer(c, 'yildiz_6', xx, yy + 4, 0.3 + (i % 3) * 0.12); }
    c.globalAlpha = ga; yumusak(c, 0, 8, 54, 16, '255,255,255', 0.5 + 0.4 * par);
    c.restore();
// ağız: pirinç bileziğin içinde ışıldayan açıklık
    c.beginPath(); c.moveTo(-45, -1); c.lineTo(45, -1); c.lineCap = 'round'; c.lineWidth = 11; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 8.4; c.strokeStyle = IS_KOYU[j]; c.stroke();
    c.lineWidth = 5; c.strokeStyle = IS_HALKA[j]; c.stroke(); c.globalAlpha = ga * (0.75 + 0.25 * par); c.lineWidth = 2; c.strokeStyle = '#ffffff'; c.stroke(); c.globalAlpha = ga; yumusak(c, 0, -3, 50, 15, '255,255,255', 0.35 + 0.4 * par);
    // çift işareti: aynı renk ve biçim = birbirine bağlı iki ağız
    c.save(); c.translate(0, 72); c.scale(13 / 13, 1);
    onb(c, 'bbCift' + n, -14, -14, 14, 14, function (g) { im(g, 'yuva'); g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fillStyle = IS_KOYU[j]; g.fill(); g.lineWidth = 1.5; g.strokeStyle = KONTUR; g.stroke(); simgeYol(g, n, 9); g.fillStyle = '#fff6e2'; g.fill(); g.beginPath(); g.ellipse(-3.4, -5, 2.4, 1.2, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); });
    c.restore();
  });

  // ======================= AMPUL =======================
  boya('ampul', ['amp_sonuk', 'amp_yanik', 'amp_taban', 'halat', 'levha'], function (c, p) {
    var d = p.durum || {}, z = simdi(), ik = ikonMu(p), tm = d.tamam ? z - d.tamamZ : -1, yan = d.tamam ? ease(tm / 0.6) : 0, as = !!(p.ozellik && p.ozellik.asili), i;
    c.translate(p.x, p.y);
    if (yan > 0) { // ışık odaya yayılır: iki yavaş dalga, sonra sakin sıcak hale
      for (i = 0; i < 2; i++) { var tw = (tm - i * 0.45) / 2.2; if (tw > 0 && tw < 1) { var rw = 60 + (1 - Math.pow(1 - tw, 3)) * 470; yumusak(c, 0, 0, rw, rw, '255,226,130', 0.6 * (1 - tw)); } }
      var ha = 250 + 8 * Math.sin(z * 1.4); yumusak(c, 0, 0, ha, ha, '255,216,110', 0.72 * yan);
      c.save(); c.rotate(z * 0.07); c.globalAlpha *= 0.5 * yan;
      onb(c, 'bbHuzme', -210, -210, 210, 210, function (g) { var q = g.createRadialGradient(0, 0, 40, 0, 0, 205); q.addColorStop(0, 'rgba(255,248,200,0.85)'); q.addColorStop(1, 'rgba(255,226,130,0)'); g.fillStyle = q; for (var i = 0; i < 12; i++) { var an = i * TAU / 12, g2 = 0.075 + (i % 2) * 0.05; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 205, an - g2, an + g2); g.closePath(); g.fill(); } });
      c.restore();
    }
    if (as && !ik) { var ust = p.ozellik.ip ? -76 - p.ozellik.ip : -p.y; halat(c, 0, ust + 6, 0, -72, 8); uclu(c, 'levha', -32, ust - 4, 64, 17, 14); }
    c.save(); if (as) c.scale(1, -1); else { golge(c, 4, 95, 52, 7, 0.28); gim(c, 'amp_taban'); }
    im(c, 'amp_sonuk'); if (yan > 0) { c.save(); c.globalAlpha *= yan; im(c, 'amp_yanik'); c.restore(); }
    c.restore();
    if (yan > 0) for (i = 0; i < 9; i++) { var u = (z * 0.16 + i * 0.111) % 1; yumusak(c, Math.sin(i * 2.3 + z * 0.5) * (50 + i * 9), 50 - u * 190, 9, 9, '255,240,160', Math.sin(u * PI) * 0.9 * yan); }
  });

  PARCA.BOYA_B = { K: K, R: R };
})(window);
