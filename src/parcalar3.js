/* Mucit Feza — yeni parça tipleri (PLAN100.md §2, parca3 ajanı). PARCA.TIPLER'e ekler.
 *
 *   tip          boy w×h     gövde                                          notlar
 *   dugme        176×18      alçak eğimli yamuk taban + basma plakası (aci ile döner)  sabit; üstüne bir şey basınca YANAR (kalıcı) ve ozellik.kanal (1) açılır
 *   kapi         70×260      sürgülü tahta 30×h (ozellik.h, 220) + başlık kutusu 68×28   sabit; kanal açılınca yukarı kayıp başlığa girer (ozellik.yol, vars. h)
 *   isinlayici   140×90      sihirli tüp: 100 iç genişlik, 70 derin, ağız yukarı bakar    sabit; ozellik.cift (1) aynı olan iki tüp birbirine ışınlar
 *   ampul        100×140     cam r=42 + boyun + taban                        HEDEF: bir şey çarpınca ya da ozellik.kanal açılınca yanar;
 *                                                                            ozellik.acar = N → yanınca N. kanalı açar (ampul → kapı)
 * Kanal: dugme basılınca (kalıcı) ya da ozellik.acar'lı ampul yanınca açılır. Rakam/yazı yok: kanal rengi + simge (daire, kare, üçgen, elmas, artı).
 */
(function (global) {
  'use strict';
  var M = global.Matter, PARCA = global.PARCA;
  if (!M || !PARCA || !PARCA.TIPLER) return;
  var T = PARCA.TIPLER;
  var MF = global.MF || { rnd: function (s) { s = s || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }, hata: function () {} };
  var TAU = Math.PI * 2;
  function hata(e) { try { MF.hata('parca3', e); } catch (x) {} }
  function simdi() { return (global.performance ? performance.now() : Date.now()) / 1000; }
  function fz() { try { if (global.OYUN && OYUN.simZaman) { var t = OYUN.simZaman(); if (typeof t === 'number' && isFinite(t)) return t; } } catch (e) {} return simdi(); }
  function ses(ad, guc) { try { global.SES && SES.cal && SES.cal(ad, guc); } catch (e) { hata(e); } }
  function efekt(t, x, y, v) { try { global.EFEKT && EFEKT.patlat && EFEKT.patlat(t, x, y, v); } catch (e) { hata(e); } }
  function hedef(p) {
    if (p.durum.tamam) return;
    p.durum.tamam = true; p.durum.tamamZ = simdi();
    try { global.OLAY && OLAY.emit('hedef', { p: p }); } catch (e) { hata(e); }
  }
  function hashId(id) { var s = String(id == null ? 'x' : id), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ayna(p) { return p.ayna === -1 ? -1 : 1; }
  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function liste() { try { return (global.OYUN && OYUN.parcalar && OYUN.parcalar()) || []; } catch (e) { return []; } }
  function numOzellik(p, ad, vars) { var v = p && p.ozellik && +p.ozellik[ad]; return v > 0 ? Math.round(v) : vars; }
  function kanalOf(p) { return numOzellik(p, 'kanal', 1); }
  function ciftOf(p) { return numOzellik(p, 'cift', 1); }

  // ---------- çizim yardımcıları: parcalar.js'teki ortak boya takımı (PARCA.BOYA) ----------
  var BY = PARCA.BOYA, KONTUR = BY.KONTUR, onb = BY.onb, yuvarlakDik = BY.yuvarlakDik, golge = BY.golge, golgeli = BY.golgeli, yumusak = BY.yumusak, ahsapDolgu = BY.ahsapDolgu, pirincDolgu = BY.pirincDolgu,
    bakirDolgu = BY.bakirDolgu, celikDolgu = BY.celikDolgu, emaye = BY.emaye, kontur = BY.kontur, tahta = BY.tahta, vida = BY.vida, levha = BY.levha, parlak = BY.parlak, yildizYolu = BY.yildizYolu, disli = BY.disli;
  var PI = Math.PI;
  function yildizYol(c, x, y, r, i) {
    c.beginPath();
    for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * (i || 0.45) : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }

  // ---------- kanal rengi + simgesi (yazı yok: renk ve biçim) ----------
  var KR = ['#e8452c', '#2f86d6', '#3fae5a', '#f2b51f', '#9b59d0', '#ff7ab0'];
  function kanalRenk(k) { return KR[(k - 1 + KR.length * 4) % KR.length]; }
  function simge(c, k, r) {
    c.save(); c.fillStyle = '#fff6e6'; c.beginPath();
    switch ((k - 1 + 50) % 5) {
      case 0: c.arc(0, 0, r * 0.5, 0, TAU); break;                                                  // daire
      case 1: c.rect(-r * 0.42, -r * 0.42, r * 0.84, r * 0.84); break;                               // kare
      case 2: c.moveTo(0, -r * 0.55); c.lineTo(r * 0.52, r * 0.4); c.lineTo(-r * 0.52, r * 0.4); c.closePath(); break; // üçgen
      case 3: c.moveTo(0, -r * 0.6); c.lineTo(r * 0.5, 0); c.lineTo(0, r * 0.6); c.lineTo(-r * 0.5, 0); c.closePath(); break; // elmas
      default: c.rect(-r * 0.18, -r * 0.55, r * 0.36, r * 1.1); c.rect(-r * 0.55, -r * 0.18, r * 1.1, r * 0.36); break;     // artı
    }
    c.fill(); c.restore();
  }
  function mucevher(c, k, r, parla) {
    c.beginPath(); c.arc(0, 0, r + 3.4, 0, TAU); c.fillStyle = pirincDolgu(c, -r, -r, r, r); c.fill(); c.lineWidth = 2.6; c.strokeStyle = KONTUR; c.stroke();
    var rk = kanalRenk(k); if (parla) yumusak(c, 0, 0, r * 2.4, r * 2.4, '255,255,220', 0.5);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = rk; c.fill();
    var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r * 1.05); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.35, 'rgba(255,255,255,0.05)'); g.addColorStop(1, parla ? 'rgba(60,20,5,0.25)' : 'rgba(50,15,5,0.62)'); c.fillStyle = g; c.fill();
    c.lineWidth = 1.7; c.strokeStyle = KONTUR; c.stroke();
    simge(c, k, r * 0.9);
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
    govdeler.forEach(function (g) { g.parca = p; });
    p.govdeler = (p.govdeler || []).concat(govdeler);
    p.kisitlar = (p.kisitlar || []).concat(kisitlar || []);
    if (dunya) M.Composite.add(dunya, govdeler.concat(kisitlar || []));
  }
  function getV(b) { return M.Body.getVelocity ? M.Body.getVelocity(b) : b.velocity; }
  // yerel (lx, ly) noktasını dünyaya çevirir (p.x,p.y merkezli, a kadar dönük)
  function dnk(p, a, lx, ly) { var ca = Math.cos(a), sa = Math.sin(a); return { x: p.x + lx * ca - ly * sa, y: p.y + lx * sa + ly * ca }; }
  function kutuGovde(p, a, lx, ly, w, h, ek) {
    var q = dnk(p, a, lx, ly);
    return M.Bodies.rectangle(q.x, q.y, w, h, Object.assign({ isStatic: true, angle: a, friction: 0.5, frictionStatic: 0.6, restitution: 0.05 }, ek || {}));
  }

  // ---------- kanallar ----------
  // Kanal AÇIK: o kanala bağlı bir düğme basılmış (kalıcı) ya da acar'ı o kanal olan bir ampul yanmış.
  function kanalAcik(k) {
    var l = liste();
    for (var i = 0; i < l.length; i++) {
      var q = l[i], d = q.durum;
      if (!d || !q.govdeler || !q.govdeler.length) continue;
      if (q.tip === 'dugme' && d.basili && kanalOf(q) === k) return true;
      if (q.tip === 'ampul' && d.tamam && q.ozellik && +q.ozellik.acar === k) return true;
    }
    return false;
  }

  // ======================= DÜĞME =======================
  // p.x,p.y = kutunun ortası (176×18). Alçak, eğimli basma tablası: taban yamuğu y∈[3,12] (alt 176 / üst 132 geniş), plaka yamuğu y∈[-6,3] (alt 112 / üst 88):
  // yavaş yuvarlanan top bile tırmanıp üstüne çıkar. aci ile döner. Yere: y = 988. Üstüne bir dinamik gövde değince YANAR ve KALICI açık kalır (top gitse de kapı kapanmaz).
  var DG_TABAN = [{ x: -66, y: 3 }, { x: 66, y: 3 }, { x: 88, y: 12 }, { x: -88, y: 12 }];
  var DG_PLAKA = [{ x: -44, y: -6 }, { x: 44, y: -6 }, { x: 56, y: 3 }, { x: -56, y: 3 }];
  function cokgenGovde(p, a, pts, ek) {
    var cx = 0, cy = 0, n = pts.length, ar = 0, i;
    for (i = 0; i < n; i++) { var q = pts[i], r = pts[(i + 1) % n], cr = q.x * r.y - r.x * q.y; ar += cr; cx += (q.x + r.x) * cr; cy += (q.y + r.y) * cr; }
    cx /= 3 * ar; cy /= 3 * ar;   // ağırlık merkezi (Matter köşeleri merkeze göre yeniden kurar)
    var w = dnk(p, a, cx, cy);
    return M.Body.create(Object.assign({ position: { x: w.x, y: w.y }, vertices: pts.map(function (q) { return { x: q.x, y: q.y }; }), isStatic: true, angle: a, friction: 0.5, restitution: 0.05 }, ek || {}));
  }
  T.dugme = {
    ad: 'dugme', tepsi: true, donebilir: false, boy: { w: 176, h: 30 },
    olustur: function (p, dunya) {
      var a = p.aci || 0;
      var taban = cokgenGovde(p, a, DG_TABAN, { label: 'dugmeTaban' });
      var plaka = cokgenGovde(p, a, DG_PLAKA, { label: 'dugmePlaka', friction: 0.4, restitution: 0 });
      govdeEkle(p, dunya, [taban, plaka]);
    },
    guncelle: function (p, dt, dunya) {
      var d = p.durum, plaka = p.govdeler && p.govdeler[1]; if (!plaka || d.basili) return;
      var a = p.aci || 0, ux = Math.sin(a), uy = -Math.cos(a), tx = Math.cos(a), ty = Math.sin(a);
      var l = dinamikler(dunya), pb = plaka.bounds;
      for (var i = 0; i < l.length; i++) {
        var b = l[i]; if (b.damla || b.parent !== b) continue;
        var bb = b.bounds;
        if (bb.max.x < pb.min.x - 12 || bb.min.x > pb.max.x + 12 || bb.max.y < pb.min.y - 12 || bb.min.y > pb.max.y + 12) continue;
        var dx = b.position.x - plaka.position.x, dy = b.position.y - plaka.position.y, lu = dx * ux + dy * uy, lt = dx * tx + dy * ty, bas = false;
        if (b.circleRadius) {
          var r = b.circleRadius;
          bas = lu >= 3 && lu <= 5 + r + 5 && Math.abs(lt) <= 44 + r * 0.6;
        } else if (lu >= 5) {
          try { bas = M.Query.collides(plaka, [b]).length > 0; } catch (e) { hata(e); }
        }
        if (bas) { dugmeBas(p, plaka); break; }
      }
    },
    ciz: function (c, p) {
      var d = p.durum || {}, z = simdi(), a = p.aci || 0, k = kanalOf(p);
      var ine = d.basili ? 3 * ease((z - (d.basZ || 0)) / 0.12) : 0, yan = d.basili ? ease((z - (d.basZ || 0)) / 0.35) : 0;
      c.save(); c.translate(p.x, p.y); c.rotate(a);
      if (Math.abs(a) < 0.05) golge(c, 5, 13, 92, 7, 0.26);
      if (yan > 0) { // yanınca kanal ışıltısı + bir kez yayılan yay
        yumusak(c, 0, -10, 130, 90, '130,255,160', 0.75 * yan);
        var t = (z - d.basZ) / 0.9; if (t < 1) { c.globalAlpha = 1 - t; c.beginPath(); c.arc(0, 0, 50 + t * 90, PI, TAU); c.lineWidth = 6 * (1 - t) + 2; c.strokeStyle = '#d8ffd8'; c.stroke(); c.globalAlpha = 1; }
      }
      function yol(g, P) { g.beginPath(); g.moveTo(P[0].x, P[0].y); for (var i = 1; i < P.length; i++) g.lineTo(P[i].x, P[i].y); g.closePath(); }
      onb(c, 'dugmeTaban', -100, -4, 104, 30, function (g) {
        yol(g, DG_TABAN); g.fillStyle = pirincDolgu(g, 0, 2, 0, 13); golgeli(g, 3, 4, 4, function () { g.fill(); }); kontur(g, 4);
        [-50, -25, 0, 25, 50].forEach(function (x) { g.beginPath(); g.arc(x, 8.2, 1.7, 0, TAU); g.fillStyle = '#7a4d12'; g.fill(); });
      });
      c.save(); c.translate(0, ine);
      onb(c, 'dugmePlaka' + (d.basili ? 'y' : 'k'), -62, -12, 62, 9, function (g) { yol(g, DG_PLAKA); g.fillStyle = emaye(g, 0, -6.5, 0, 3.5, d.basili ? 'yesil' : 'kirmizi'); g.fill(); kontur(g, 4); parlak(g, -36, -4.4, 72, 2.2, 0.85); });
      c.restore();
      [-73, 73].forEach(function (x) { c.save(); c.translate(x, 7); c.scale(0.58, 0.58); mucevher(c, k, 9, d.basili); c.restore(); });
      c.restore();
    }
  };
  function dugmeBas(p, plaka) {
    var d = p.durum; if (d.basili) return;
    d.basili = true; d.basZ = simdi();
    try { // plaka fiziksel olarak da 6 birim iner (üstündeki top yüzeye otursun)
      var a = p.aci || 0; M.Body.setPosition(plaka, { x: plaka.position.x - Math.sin(a) * 3, y: plaka.position.y + Math.cos(a) * 3 });
    } catch (e) { hata(e); }
    ses('yapis', 0.8); ses('tik', 0.5); efekt('yapis', plaka.position.x, plaka.position.y - 12);
  }

  // ======================= KAPI =======================
  // p.x,p.y = kapı tahtasının (kapalıyken) ortası; tahta 30 × ozellik.h (220). Başlık kutusu (68×28, sabit) tahtanın hemen ÜSTÜNDE.
  // Kanal açılınca tahta ozellik.yol (vars. h) kadar YUKARI kayıp başlığa girer (0,9 sn); yol tamamen boşalır. Yere oturan kapı için y = 1000 - h/2.
  function kapiH(p) { var h = p.ozellik && +p.ozellik.h; return h > 0 ? Math.max(100, Math.min(420, h)) : 220; }
  function kapiYol(p) { var y = p.ozellik && +p.ozellik.yol; return y > 0 ? y : kapiH(p); }
  function kapiKonum(p, e) { var a = p.aci || 0, y = kapiYol(p) * e; return { x: p.x + Math.sin(a) * y, y: p.y - Math.cos(a) * y }; }
  T.kapi = {
    ad: 'kapi', tepsi: true, donebilir: false, boy: { w: 70, h: 260 },
    olustur: function (p, dunya) {
      var a = p.aci || 0, H = kapiH(p);
      var tahtaG = kutuGovde(p, a, 0, 0, 30, H, { friction: 0.3, chamfer: { radius: 4 }, label: 'kapi' });
      var baslik = kutuGovde(p, a, 0, -H / 2 - 14, 68, 28, { friction: 0.4, label: 'kapiBaslik' });
      govdeEkle(p, dunya, [tahtaG, baslik]);
      p.durum.ac = 0;
    },
    guncelle: function (p, dt, dunya) {
      var d = p.durum, g = p.govdeler && p.govdeler[0]; if (!g) return;
      if (!d.acan) {
        if (!kanalAcik(kanalOf(p))) return;
        d.acan = true; d.acZ = simdi();
        ses('kaldirac', 0.5); efekt('toz', p.x, p.y + kapiH(p) / 2 - 10, { guc: 0.6 });
      }
      if (d.ac >= 1) return;
      d.ac = Math.min(1, (d.ac || 0) + (dt || 1 / 120) / 0.9);
      var q = kapiKonum(p, ease(d.ac));
      M.Body.setPosition(g, q);
    },
    ciz: function (c, p) {
      var d = p.durum || {}, a = p.aci || 0, H = kapiH(p), k = kanalOf(p), t0 = hashId(p.id) % 5, yol = kapiYol(p), z = simdi();
      var dyn = p.govdeler && p.govdeler.length ? (d.ac || 0) : 0, e = ease(dyn);
      c.save(); c.translate(p.x, p.y); c.rotate(a);
      if (Math.abs(a) < 0.05) golge(c, 6, H / 2 + 2, 34, 8, 0.24);
      if (e > 0 && e < 1) yumusak(c, 0, H / 2 - H * e / 2, 60, H * e / 2 + 20, '255,240,190', 0.35);
      c.save(); c.beginPath(); c.rect(-120, -H / 2, 240, H * 4); c.clip(); c.translate(0, -yol * e);
      onb(c, 'kapi' + H + '_' + t0, -32, -H / 2 - 16, 36, H / 2 + 24, function (g) {
        g.save(); g.rotate(PI / 2); tahta(g, H, 30, t0, false); g.restore();
        g.beginPath(); g.moveTo(0, -H / 2 + 6); g.lineTo(0, H / 2 - 6); g.lineWidth = 2; g.strokeStyle = 'rgba(90,42,10,0.65)'; g.stroke();
        [-0.32, 0.32].forEach(function (f) { var yy = f * H; yuvarlakDik(g, -18, yy - 8, 36, 16, 5); g.fillStyle = emaye(g, 0, yy - 8, 0, yy + 8, 'turkuaz'); golgeli(g, 1, 3, 3, function () { g.fill(); }); kontur(g, 3); parlak(g, -13, yy - 5.6, 26, 2.6, 0.6); vida(g, -10, yy + 1, 3); vida(g, 10, yy + 1, 3); });
        levha(g, -17, H / 2 - 12, 34, 12, 4, false, 3);
      });
      c.save(); c.scale(1.15, 1.15); mucevher(c, k, 10, e > 0); c.restore();
      c.restore();
      c.save(); c.translate(0, -H / 2 - 14);
      onb(c, 'kapiBaslik', -50, -28, 54, 34, function (g) {
        tahta(g, 68, 28, 3, true); yuvarlakDik(g, -28, 7, 56, 6.5, 3); g.fillStyle = '#24120a'; g.fill();
        yuvarlakDik(g, -37, -17, 74, 11, 5); g.fillStyle = pirincDolgu(g, 0, -17, 0, -6); golgeli(g, 1, 3, 3, function () { g.fill(); }); kontur(g, 3);
        [-1, 1].forEach(function (s) { g.beginPath(); g.arc(s * 30, -20, 5, 0, TAU); g.fillStyle = emaye(g, s * 30 - 4, -24, s * 30 + 4, -15, 'kirmizi'); g.fill(); kontur(g, 2.6); });
      });
      if (e > 0) yumusak(c, 0, 1, 34, 30, '180,255,190', 0.7 * e);
      c.save(); c.translate(0, 0); c.scale(0.75, 0.75); mucevher(c, k, 9, e > 0); c.restore();
      c.restore();
      c.restore();
    }
  };

  // ======================= IŞINLAYICI (sihirli tüp) =======================
  // p.x,p.y = AĞIZ ORTASI. aci*ayna = ağzın baktığı yön: 0 → YUKARI, π/2 → SAĞA, π → AŞAĞI, −π/2 → SOLA. Tüp ağızdan geriye 70 birim derin (iç genişlik 100),
  // arkası kapalı. Gövdenin ORTASI (araba/top) ağız düzlemini geçince aynı cift numaralı öteki ağızdan, o ağzın baktığı yönde, aynı hızla (en az 4) çıkar.
  var IS_IC = 100, IS_L = 70, IS_DUV = 14;
  var IS_IZIN = { top: 1, balon: 1, araba: 1, kutu: 1, domino: 1 };
  var CIFT_PAL = [
    { a: '#d9bcff', b: '#7a45c8', c: '#2a1250', halka: '#b98cff' },   // mor
    { a: '#bfe3ff', b: '#3f86e0', c: '#0f2a5a', halka: '#7cc0ff' },   // mavi
    { a: '#bff5ec', b: '#2db8a8', c: '#0b3a40', halka: '#6fe3d2' },   // turkuaz
    { a: '#ffc6e2', b: '#d84a98', c: '#4a0f33', halka: '#ff8cc8' }    // pembe
  ];
  function cPal(k) { return CIFT_PAL[(k - 1 + 40) % CIFT_PAL.length]; }
  function tupYon(p) { var A = (p.aci || 0) * ayna(p); return { A: A, tx: Math.cos(A), ty: Math.sin(A), nx: Math.sin(A), ny: -Math.cos(A) }; }
  function tupYer(p, G, u, v) { return { x: p.x + u * G.tx + v * G.nx, y: p.y + u * G.ty + v * G.ny }; }
  function ortagi(p) {
    var c = ciftOf(p), l = liste(), ilk = null, sonra = null, gordum = false;
    for (var i = 0; i < l.length; i++) {
      var q = l[i]; if (q.tip !== 'isinlayici' || !q.govdeler || !q.govdeler.length || ciftOf(q) !== c) continue;
      if (q === p) { gordum = true; continue; }
      if (!ilk) ilk = q;
      if (gordum && !sonra) sonra = q;
    }
    return sonra || ilk;
  }
  T.isinlayici = {
    ad: 'isinlayici', tepsi: true, donebilir: true, boy: { w: 140, h: 100 },
    olustur: function (p, dunya) {
      var G = tupYon(p), gl = [];
      function duv(u, v, w, h) { var q = tupYer(p, G, u, v); return M.Bodies.rectangle(q.x, q.y, w, h, { isStatic: true, angle: G.A, friction: 0.12, frictionStatic: 0.2, restitution: 0.08, label: 'isinlayici' }); }
      gl.push(duv(-(IS_IC / 2 + IS_DUV / 2), -IS_L / 2, IS_DUV, IS_L));
      gl.push(duv(IS_IC / 2 + IS_DUV / 2, -IS_L / 2, IS_DUV, IS_L));
      gl.push(duv(0, -(IS_L + IS_DUV / 2), IS_IC + 2 * IS_DUV, IS_DUV));
      govdeEkle(p, dunya, gl);
    },
    guncelle: function (p, dt, dunya) {
      var o = ortagi(p); if (!o) return;
      var z = fz(), G = tupYon(p), l = liste();
      for (var i = 0; i < l.length; i++) {
        var q = l[i]; if (!IS_IZIN[q.tip]) continue;
        var g = q.govdeler && q.govdeler[0]; if (!g || g.isStatic) continue;
        if (z - (g.isinZ == null ? -9 : g.isinZ) < 0.6) continue;
        var dx = g.position.x - p.x, dy = g.position.y - p.y, u = dx * G.tx + dy * G.ty, v = dx * G.nx + dy * G.ny;
        if (Math.abs(u) > IS_IC / 2 - 2 || v > 4 || v < -(IS_L - 14)) continue;
        isinla(q, g, p, G, o, z); break;
      }
    },
    ciz: function (c, p) {
      var d = p.durum || {}, z = simdi(), G = tupYon(p), pal = cPal(ciftOf(p)), tohum = hashId(p.id);
      yumusak(c, p.x + G.nx * 6, p.y + G.ny * 6, 120, 120, '190,160,255', 0.28);
      var par = d.parlaZ != null ? Math.max(0, 1 - (z - d.parlaZ) / 0.7) : 0;   // ışınlanınca ağız yumuşakça parlar
      var W = IS_IC + 2 * IS_DUV, D = IS_L + IS_DUV;
      function kabuk() { yuvarlakDik(c, -W / 2, 0, W, D, 9); }
      c.save(); c.translate(p.x, p.y); c.rotate(G.A);
      // dışa taşan mor-mavi ışıltı
      var gr = 74 + 10 * par;
      var gh = c.createRadialGradient(0, -6, 10, 0, -6, gr); gh.addColorStop(0, pal.halka + (par > 0 ? 'cc' : '88')); gh.addColorStop(1, 'rgba(120,80,220,0)');
      c.globalAlpha = 0.55 + 0.4 * par; c.fillStyle = gh; c.beginPath(); c.arc(0, -6, gr, 0, TAU); c.fill(); c.globalAlpha = 1;
      // gölge + bakır kabuk
      onb(c, 'isinKabuk', -W / 2 - 14, -14, W / 2 + 20, D + 22, function (g) {
        yuvarlakDik(g, -W / 2, 0, W, D, 13); g.fillStyle = bakirDolgu(g, -W / 2, 0, W / 2, 0); golgeli(g, 5, 7, 6, function () { g.fill(); }); kontur(g, 4);
        [-1, 1].forEach(function (s) { for (var q = 0; q < 3; q++) { g.beginPath(); g.arc(s * (W / 2 - 7), 18 + q * 19, 2.4, 0, TAU); g.fillStyle = '#ffe9cf'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(90,36,10,0.85)'; g.stroke(); } });
      });
      // iç boşluk: parıltılı mor-mavi derinlik
      yuvarlakDik(c, -IS_IC / 2, 0, IS_IC, IS_L, 6);
      var gi = c.createLinearGradient(0, 0, 0, IS_L); gi.addColorStop(0, pal.a); gi.addColorStop(0.3, pal.b); gi.addColorStop(1, pal.c);
      c.fillStyle = gi; c.fill();
      c.save(); yuvarlakDik(c, -IS_IC / 2, 0, IS_IC, IS_L, 6); c.clip();
      // derine doğru akan ışık halkaları (yavaş, sakin)
      c.lineWidth = 3; c.strokeStyle = pal.a;
      for (var hq = 0; hq < 4; hq++) { var fh = (z * 0.22 + hq / 4) % 1; c.globalAlpha = Math.sin(fh * PI) * 0.6; c.beginPath(); c.ellipse(0, 4 + fh * IS_L * 0.85, 48 * (1 - fh * 0.62), 13 * (1 - fh * 0.5), 0, 0, TAU); c.stroke(); }
      c.globalAlpha = 1;
      // yavaş süzülen pırıltılar (zamanla; rastgele yok)
      for (var i = 0; i < 6; i++) {
        var yy = ((z * 14 + i * 13) % IS_L), xx = Math.sin(z * 0.6 + i * 1.7 + tohum % 7) * 32, al = Math.sin(yy / IS_L * Math.PI) * (0.85 + 0.15 * par);
        c.globalAlpha = al; c.fillStyle = '#fff'; yildizYol(c, xx, yy, 3.5 + (i % 3) * 1.4, 0.4); c.fill();
      }
      c.globalAlpha = 1;
      // sihirli zar: ağız düzleminde parlak elips
      var zr = c.createRadialGradient(0, 4, 4, 0, 4, 54); zr.addColorStop(0, 'rgba(255,255,255,' + (0.55 + 0.35 * par) + ')'); zr.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = zr; c.beginPath(); c.ellipse(0, 4, 54, 15, 0, 0, TAU); c.fill();
      c.restore();
      // ağız halkası: pirinç bilezik + parlak iç çizgi + vidalar
      yuvarlakDik(c, -W / 2 - 8, -9, W + 16, 17, 7); c.fillStyle = pirincDolgu(c, -W / 2, -9, W / 2, 8); c.fill(); c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.stroke();
      c.beginPath(); c.moveTo(-IS_IC / 2 + 4, -1); c.lineTo(IS_IC / 2 - 4, -1); c.lineWidth = 2.5; c.strokeStyle = pal.halka; c.globalAlpha = 0.8 + 0.2 * par; c.stroke(); c.globalAlpha = 1;
      vida(c, -W / 2 - 1, -0.5, 3.2); vida(c, W / 2 + 1, -0.5, 3.2);
      // arka bilezik
      yuvarlakDik(c, -W / 2 - 3, D - 18, W + 6, 11, 5); c.fillStyle = pirincDolgu(c, -W / 2, D - 18, W / 2, D - 7); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke();
      // çift işareti: küçük renkli mücevher arka yüzde
      c.save(); c.translate(0, D - 12); c.beginPath(); c.arc(0, 0, 10.5, 0, TAU); c.fillStyle = pirincDolgu(c, -8, -8, 8, 9); c.fill(); c.lineWidth = 2.6; c.strokeStyle = KONTUR; c.stroke(); c.beginPath(); c.arc(0, 0, 7.4, 0, TAU); c.fillStyle = pal.b; c.fill(); c.lineWidth = 1.4; c.stroke(); simge(c, ciftOf(p), 9); c.beginPath(); c.arc(-3, -3.4, 1.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fill(); c.restore();
      c.restore();
    }
  };
  function isinla(q, g, p, G, o, z) {
    try {
      var G2 = tupYon(o), gv = (q.govdeler || []).filter(function (b) { return !b.isStatic; });
      var v = getV(g), s = Math.max(4, Math.sqrt(v.x * v.x + v.y * v.y));
      var mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity;
      gv.forEach(function (b) { mnx = Math.min(mnx, b.bounds.min.x); mxx = Math.max(mxx, b.bounds.max.x); mny = Math.min(mny, b.bounds.min.y); mxy = Math.max(mxy, b.bounds.max.y); });
      var ext = Math.abs(G2.nx) * (G2.nx > 0 ? mxx - g.position.x : g.position.x - mnx) + Math.abs(G2.ny) * (G2.ny > 0 ? mxy - g.position.y : g.position.y - mny);
      var hx = o.x + G2.nx * (ext + 6), hy = o.y + G2.ny * (ext + 6), dx = hx - g.position.x, dy = hy - g.position.y;
      var ox = g.position.x, oy = g.position.y;
      gv.forEach(function (b) {
        M.Body.setPosition(b, { x: b.position.x + dx, y: b.position.y + dy });
        M.Body.setVelocity(b, { x: G2.nx * s, y: G2.ny * s });
        b.isinZ = z;
      });
      p.durum.parlaZ = simdi(); if (o.durum) o.durum.parlaZ = simdi();
      ses('yapis', 0.55);
      efekt('yildiz', p.x + G.nx * 8, p.y + G.ny * 8, { adet: 4, guc: 0.6 });
      efekt('yildiz', o.x + G2.nx * 8, o.y + G2.ny * 8, { adet: 4, guc: 0.6 });
      efekt('parilti', o.x + G2.nx * 30, o.y + G2.ny * 30, { r: 45 });
    } catch (e) { hata(e); }
  }

  // ======================= AMPUL (HEDEF) =======================
  // p.x,p.y = CAMIN merkezi (r=42). Varsayılan: boyun + taban altta (yere: y = 908). ozellik.asili:true → boyun üstte, tavandan tel iner (cam y ≥ ~110 olsun).
  // Bir dinamik gövde cama değince YA DA ozellik.kanal açılınca yanar, hedef olur. ozellik.acar = N → yanınca N. kanalı açar (ampul → kapı).
  var AM_R = 42;
  function amAsili(p) { return !!(p.ozellik && p.ozellik.asili); }
  T.ampul = {
    ad: 'ampul', tepsi: false, donebilir: false, boy: { w: 100, h: 140 }, hedef: true,
    olustur: function (p, dunya) {
      var s = amAsili(p) ? -1 : 1, o = { isStatic: true, friction: 0.4, restitution: 0.35 };
      var cam = M.Bodies.circle(p.x, p.y, AM_R, Object.assign({ label: 'ampul' }, o), 22);
      var boyun = M.Bodies.rectangle(p.x, p.y + s * 58, 34, 40, { isStatic: true, friction: 0.4, label: 'ampulBoyun' });
      var gl = [cam, boyun];
      if (s === 1) gl.push(M.Bodies.rectangle(p.x, p.y + 85, 96, 14, { isStatic: true, friction: 0.6, label: 'ampulTaban', chamfer: { radius: 4 } }));
      govdeEkle(p, dunya, gl);
    },
    guncelle: function (p, dt, dunya) {
      var d = p.durum; if (d.tamam) return;
      var o = p.ozellik || {}, cam = p.govdeler && p.govdeler[0]; if (!cam) return;
      if (o.kanal > 0 && kanalAcik(Math.round(+o.kanal))) { amYak(p); return; }
      var l = dinamikler(dunya);
      for (var i = 0; i < l.length; i++) {
        var b = l[i]; if (b.damla || b.parent !== b) continue;
        var dx = b.position.x - p.x, dy = b.position.y - p.y;
        if (Math.abs(dx) > 160 || Math.abs(dy) > 160) continue;
        var vur = false;
        if (b.circleRadius) vur = dx * dx + dy * dy < Math.pow(AM_R + b.circleRadius + 3, 2);
        else { try { vur = M.Query.collides(cam, [b]).length > 0; } catch (e) { hata(e); } }
        if (vur) { amYak(p); return; }
      }
    },
    ciz: function (c, p) {
      var d = p.durum || {}, z = simdi(), ik = String(p.id).indexOf('ikon-') === 0, tm = d.tamam ? z - d.tamamZ : -1;
      var yan = d.tamam ? ease(tm / 0.6) : 0, as = amAsili(p), s = as ? -1 : 1;
      c.save(); c.translate(p.x, p.y);
      // yanınca ışık odaya yayılır: iki yavaş dalga, sonra sakin sıcak hale
      if (yan > 0) {
        for (var w = 0; w < 2; w++) { var tw = (tm - w * 0.45) / 2.2; if (tw > 0 && tw < 1) { var rw = 60 + (1 - Math.pow(1 - tw, 3)) * 470; yumusak(c, 0, 0, rw, rw, '255,226,130', 0.6 * (1 - tw)); } }
        yumusak(c, 0, 0, 250 + 8 * Math.sin(z * 1.4), 250 + 8 * Math.sin(z * 1.4), '255,216,110', 0.72 * yan);
        c.save(); c.rotate(z * 0.07); // yumuşak ışık huzmeleri
        c.globalAlpha = 0.5 * yan;
        onb(c, 'amHuzme', -210, -210, 210, 210, function (g) { var q = g.createRadialGradient(0, 0, 40, 0, 0, 205); q.addColorStop(0, 'rgba(255,248,200,0.85)'); q.addColorStop(1, 'rgba(255,226,130,0)'); g.fillStyle = q; for (var i = 0; i < 12; i++) { var an = i * TAU / 12, g2 = 0.075 + (i % 2) * 0.05; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 205, an - g2, an + g2); g.closePath(); g.fill(); } });
        c.restore();
      }
      if (as && !ik) {
        var ust = -p.y;
        c.beginPath(); c.moveTo(0, ust + 6); c.lineTo(0, -80); c.lineCap = 'round'; c.lineWidth = 8; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 4.6; c.strokeStyle = '#8f5a2a'; c.stroke(); c.setLineDash([4, 6]); c.lineCap = 'butt'; c.strokeStyle = '#d8a35c'; c.stroke(); c.setLineDash([]);
        c.save(); c.translate(0, ust + 2); levha(c, -28, -6, 56, 15, 6, false, 3); vida(c, -18, 1.5, 3); vida(c, 18, 1.5, 3); c.restore();
      }
      c.save(); c.scale(1, s);
      if (s === 1) golge(c, 4, 95, 52, 7, 0.26);
      onb(c, 'amBoyun' + s, -60, 30, 64, 108, function (g) {
        if (s === 1) { g.save(); g.translate(0, 85); tahta(g, 96, 14, 4, true); vida(g, -38, 0, 3); vida(g, 38, 0, 3); g.restore(); }
        yuvarlakDik(g, -17, 38, 34, 40, 5); g.fillStyle = pirincDolgu(g, -17, 0, 17, 0); golgeli(g, 2, 3, 3, function () { g.fill(); });
        g.lineWidth = 2.2; g.strokeStyle = 'rgba(100,58,8,0.7)'; for (var h = 46; h <= 72; h += 7) { g.beginPath(); g.moveTo(-17, h); g.quadraticCurveTo(0, h + 5, 17, h + 1); g.stroke(); }
        yuvarlakDik(g, -17, 38, 34, 40, 5); kontur(g, 4);
        yuvarlakDik(g, -22, 72, 44, 9, 4); g.fillStyle = emaye(g, 0, 72, 0, 81, 'kirmizi'); g.fill(); kontur(g, 3);
      });
      c.restore();
      function cam(g) { g.beginPath(); g.moveTo(-17, s * 43); g.bezierCurveTo(-18, s * 34, -26, s * 34, -32, s * 27); g.arc(0, 0, AM_R, s > 0 ? PI - 0.7 : PI + 0.7, s > 0 ? 0.7 : -0.7, s < 0); g.bezierCurveTo(26, s * 34, 18, s * 34, 17, s * 43); g.closePath(); }
      onb(c, 'amCam' + s, -50, -50, 50, 50, function (g) { cam(g); var q = g.createRadialGradient(-10, -12, 4, 0, 0, AM_R + 4); q.addColorStop(0, 'rgba(244,252,254,0.85)'); q.addColorStop(0.65, 'rgba(192,224,236,0.55)'); q.addColorStop(1, 'rgba(120,172,196,0.72)'); g.fillStyle = q; g.fill(); });
      if (yan > 0) { c.save(); c.globalAlpha = yan; onb(c, 'amYanik' + s, -50, -50, 50, 50, function (g) { cam(g); var q = g.createRadialGradient(0, -4, 3, 0, 0, AM_R + 4); q.addColorStop(0, '#ffffff'); q.addColorStop(0.35, '#fff5b8'); q.addColorStop(0.75, '#ffdb62'); q.addColorStop(1, '#ffb02a'); g.fillStyle = q; g.fill(); }); c.restore(); }
      // telin iki desteği ve kalp gibi kıvrılan tel
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; var ty = -6 * s;
      [-8, 8].forEach(function (sx) { c.beginPath(); c.moveTo(sx, s * 36); c.lineTo(sx * 1.3, ty + s * 6); c.lineWidth = 2.6; c.strokeStyle = yan > 0 ? '#c9892a' : '#6c7a83'; c.stroke(); });
      c.beginPath(); for (var t = 0; t <= 4 * PI + 0.01; t += 0.3) { var xx = -11 + t / (4 * PI) * 22, yy = ty + Math.sin(t) * 6 * s; if (t === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy); }
      if (yan > 0) { c.lineWidth = 10; c.strokeStyle = 'rgba(255,150,30,' + (0.45 * yan) + ')'; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = '#fffbe0'; c.stroke(); } else { c.lineWidth = 3; c.strokeStyle = '#c0702a'; c.stroke(); }
      c.restore();
      onb(c, 'amParlak' + s, -50, -50, 50, 50, function (g) { g.save(); g.translate(-20, -19); g.rotate(0.72); g.beginPath(); g.ellipse(0, 0, 7, 14, 0, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); g.restore(); g.beginPath(); g.arc(-31, -1, 2.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill(); g.beginPath(); g.arc(0, 0, AM_R - 7, 0.05, 0.62); g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.6)'; g.stroke(); cam(g); kontur(g, 4.4); });
      if (yan > 0) for (var i = 0; i < 9; i++) { // sıcak ışık zerreleri yavaşça yükselir
        var u = (z * 0.16 + i * 0.111) % 1, mx = Math.sin(i * 2.3 + z * 0.5) * (50 + i * 9), my = 50 - u * 190; yumusak(c, mx, my, 9, 9, '255,240,160', Math.sin(u * PI) * 0.9 * yan);
      }
      c.restore();
    }
  };
  function amYak(p) {
    var d = p.durum; if (d.tamam) return;
    hedef(p); ses('kavanoz', 0.9); ses('yapis', 0.4);
    efekt('parilti', p.x, p.y, { r: 80 }); efekt('yildiz', p.x, p.y - 30, { adet: 5 });
  }

  // ---------- olustur sarmalayıcı (parcalar.js'dekiyle aynı: durum her kurulumda sıfırlanır) + ikonlar ----------
  var YENI = ['dugme', 'kapi', 'isinlayici', 'ampul'];
  YENI.forEach(function (k) {
    var asil = T[k].olustur;
    T[k].olustur = function (p, dunya) {
      p.durum = {}; p.ozellik = p.ozellik || {}; p.govdeler = []; p.kisitlar = [];
      try { asil(p, dunya); } catch (e) { hata(e); }
    };
    if (!T[k].guncelle) T[k].guncelle = null;
  });
  // tepsi simgesi: parçanın temiz, küçük çizimi (ekran uzayı, (x,y) merkez, r yarıçap)
  var IKON = {
    dugme:      { cx: 0, cy: 3, max: 180, oz: {}, ky: 2.7 },   // tepsi simgesinde yükseklik büyütülür (yoksa çok ince kalır)
    kapi:       { cx: 0, cy: -14, max: 190, oz: { h: 150 } },
    isinlayici: { cx: 0, cy: 38, max: 160, oz: {} },
    ampul:      { cx: 0, cy: 22, max: 140, oz: {} }
  };
  var ikonP = {};
  YENI.forEach(function (k) {
    T[k].ikon = function (c, x, y, r, z) {
      try {
        var a = IKON[k], p = ikonP[k] || (ikonP[k] = { id: 'ikon-' + k, tip: k, x: 0, y: 0, aci: 0, ayna: 1, ozellik: a.oz, govdeler: [], kisitlar: [], durum: {} });
        var s = (2 * r * 0.92) / a.max;
        c.save(); c.translate(x, y); c.scale(s, s * (a.ky || 1)); c.translate(-a.cx, -a.cy);
        T[k].ciz(c, p, z || 0);
        c.restore();
      } catch (e) { hata(e); }
    };
  });
  PARCA.TIP_ADLARI = Object.keys(T);
})(window);
