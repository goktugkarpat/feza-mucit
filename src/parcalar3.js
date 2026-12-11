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

  // ---------- çizim yardımcıları (parcalar.js'dekilerin kopyası: o dosyaya dokunulmaz) ----------
  var KONTUR = '#3b2312';
  function yuvarlakDik(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function golge(c, x, y, rx, ry, a) {
    c.save(); c.fillStyle = 'rgba(45,22,6,' + (a || 0.22) + ')';
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.restore();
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
    if (w > 120) { var bx = x + w * (0.2 + R() * 0.6); c.strokeStyle = 'rgba(100,50,15,0.4)'; c.beginPath(); c.ellipse(bx, y + h * 0.5, 7, Math.min(4, h * 0.22), 0, 0, TAU); c.stroke(); }
    c.fillStyle = 'rgba(255,245,215,0.45)'; c.fillRect(x, y + 2, w, Math.max(2, h * 0.16));
    c.restore();
    c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; yuvarlakDik(c, x, y, w, h, r); c.stroke();
  }
  function vida(c, x, y, r) {
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = pirincDolgu(c, x - r, y - r, x + r, y + r); c.fill();
    c.lineWidth = 1.8; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.2); c.lineTo(x + r * 0.6, y + r * 0.2); c.lineWidth = 1.6; c.strokeStyle = 'rgba(70,40,10,0.8)'; c.stroke();
  }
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
    var rk = kanalRenk(k);
    c.beginPath(); c.arc(0, 0, r + 3, 0, TAU); c.fillStyle = pirincDolgu(c, -r, -r, r, r); c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke();
    c.beginPath(); c.arc(0, 0, r, 0, TAU);
    var g = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, rk); g.addColorStop(1, 'rgba(40,15,5,0.9)');
    c.fillStyle = rk; c.fill(); c.globalAlpha = parla ? 0.45 : 0.7; c.fillStyle = g; c.fill(); c.globalAlpha = 1;
    c.lineWidth = 1.6; c.strokeStyle = KONTUR; c.stroke();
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
      var d = p.durum || {}, z = simdi(), a = p.aci || 0, k = kanalOf(p), tohum = hashId(p.id);
      var ine = d.basili ? 3 * ease((z - (d.basZ || 0)) / 0.12) : 0, yan = d.basili ? ease((z - (d.basZ || 0)) / 0.35) : 0;
      c.save(); c.translate(p.x, p.y); c.rotate(a);
      if (Math.abs(a) < 0.05) golge(c, 5, 13, 92, 6, 0.22);
      // yanınca yeşil ışıltı
      if (yan > 0) {
        var gh = c.createRadialGradient(0, -6, 8, 0, -6, 110); gh.addColorStop(0, 'rgba(120,255,150,' + (0.55 * yan) + ')'); gh.addColorStop(1, 'rgba(120,255,150,0)');
        c.fillStyle = gh; c.beginPath(); c.arc(0, -6, 110, 0, TAU); c.fill();
      }
      function yol(P) { c.beginPath(); c.moveTo(P[0].x, P[0].y); for (var i = 1; i < P.length; i++) c.lineTo(P[i].x, P[i].y); c.closePath(); }
      // taban: koyu ahşap yamuk + pirinç şerit + iki kanal mücevheri
      c.save(); c.translate(5, 5); yol(DG_TABAN); c.fillStyle = 'rgba(45,22,6,0.22)'; c.fill(); c.restore();
      yol(DG_TABAN); c.fillStyle = ahsapDolgu(c, 3, 9, true); c.fill();
      c.save(); yol(DG_TABAN); c.clip();
      c.fillStyle = 'rgba(255,245,215,0.4)'; c.fillRect(-90, 3, 180, 2);
      c.restore();
      c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; yol(DG_TABAN); c.stroke();
      c.save(); c.translate(-74, 7.5); c.scale(0.5, 0.5); mucevher(c, k, 9, d.basili); c.restore();
      c.save(); c.translate(74, 7.5); c.scale(0.5, 0.5); mucevher(c, k, 9, d.basili); c.restore();
      // plaka (basınca iner, yeşile döner)
      c.save(); c.translate(0, ine);
      yol(DG_PLAKA);
      var gp = c.createLinearGradient(0, -6, 0, 3);
      if (d.basili) { gp.addColorStop(0, '#b6ffc2'); gp.addColorStop(0.5, '#3fd16a'); gp.addColorStop(1, '#1d8a42'); }
      else { gp.addColorStop(0, '#ff9a80'); gp.addColorStop(0.5, '#e24a30'); gp.addColorStop(1, '#a52a17'); }
      c.fillStyle = gp; c.fill();
      c.fillStyle = 'rgba(255,255,255,0.5)'; yuvarlakDik(c, -34, -4.5, 68, 2.4, 1.2); c.fill();
      c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; yol(DG_PLAKA); c.stroke();
      c.restore();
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
      var d = p.durum || {}, a = p.aci || 0, H = kapiH(p), k = kanalOf(p), tohum = hashId(p.id), yol = kapiYol(p);
      var dyn = p.govdeler && p.govdeler.length ? (d.ac || 0) : 0, e = ease(dyn);
      c.save(); c.translate(p.x, p.y); c.rotate(a);
      if (Math.abs(a) < 0.05) golge(c, 6, H / 2 + 2, 34, 7, 0.2);
      // tahta: başlığın alt kenarının üstü görünmez (kapı başlığa girer)
      c.save(); c.beginPath(); c.rect(-120, -H / 2, 240, H * 4); c.clip();
      c.translate(0, -yol * e);
      c.save(); c.rotate(Math.PI / 2); tahta(c, H, 30, tohum + 5, false); c.restore();
      [-0.3, 0.3].forEach(function (f) {
        var yy = f * H; yuvarlakDik(c, -17, yy - 7, 34, 14, 4); c.fillStyle = pirincDolgu(c, -17, yy - 7, 17, yy + 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = KONTUR; c.stroke();
        vida(c, -9, yy, 2.6); vida(c, 9, yy, 2.6);
      });
      c.save(); c.translate(0, -H * 0.02); mucevher(c, k, 10, e > 0); c.restore();
      c.restore();
      // başlık kutusu (sabit): koyu ahşap + pirinç kenar, altında dar yarık
      c.save(); c.translate(0, -H / 2 - 14);
      tahta(c, 68, 28, tohum + 9, true);
      yuvarlakDik(c, -30, 6, 60, 7, 3); c.fillStyle = '#2a1608'; c.fill();
      yuvarlakDik(c, -34, -13, 68, 7, 3); c.fillStyle = pirincDolgu(c, -34, -13, 34, -6); c.fill(); c.lineWidth = 2.2; c.strokeStyle = KONTUR; c.stroke();
      vida(c, -24, -9.5, 2.4); vida(c, 24, -9.5, 2.4);
      c.save(); c.translate(0, -1); c.scale(0.55, 0.55); mucevher(c, k, 9, e > 0); c.restore();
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
      var par = d.parlaZ != null ? Math.max(0, 1 - (z - d.parlaZ) / 0.7) : 0;   // ışınlanınca ağız yumuşakça parlar
      var W = IS_IC + 2 * IS_DUV, D = IS_L + IS_DUV;
      function kabuk() { yuvarlakDik(c, -W / 2, 0, W, D, 9); }
      c.save(); c.translate(p.x, p.y); c.rotate(G.A);
      // dışa taşan mor-mavi ışıltı
      var gr = 74 + 10 * par;
      var gh = c.createRadialGradient(0, -6, 10, 0, -6, gr); gh.addColorStop(0, pal.halka + (par > 0 ? 'cc' : '88')); gh.addColorStop(1, 'rgba(120,80,220,0)');
      c.globalAlpha = 0.55 + 0.4 * par; c.fillStyle = gh; c.beginPath(); c.arc(0, -6, gr, 0, TAU); c.fill(); c.globalAlpha = 1;
      // gölge + bakır kabuk
      c.save(); c.translate(6, 8); kabuk(); c.fillStyle = 'rgba(45,22,6,0.22)'; c.fill(); c.restore();
      kabuk(); c.fillStyle = bakirDolgu(c, -W / 2, 0, W / 2, D); c.fill();
      c.save(); kabuk(); c.clip(); // yan duvarlara ince parlak çizgi
      c.fillStyle = 'rgba(255,236,205,0.45)'; c.fillRect(-W / 2 + 4, 0, 4, D); c.fillStyle = 'rgba(70,30,10,0.25)'; c.fillRect(W / 2 - 9, 0, 6, D);
      c.restore();
      c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; kabuk(); c.stroke();
      // iç boşluk: parıltılı mor-mavi derinlik
      yuvarlakDik(c, -IS_IC / 2, 0, IS_IC, IS_L, 6);
      var gi = c.createLinearGradient(0, 0, 0, IS_L); gi.addColorStop(0, pal.a); gi.addColorStop(0.3, pal.b); gi.addColorStop(1, pal.c);
      c.fillStyle = gi; c.fill();
      c.save(); yuvarlakDik(c, -IS_IC / 2, 0, IS_IC, IS_L, 6); c.clip();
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
      c.save(); c.translate(0, D - 12.5); c.scale(0.55, 0.55); c.fillStyle = pal.b; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke(); simge(c, ciftOf(p), 14); c.restore();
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
      var d = p.durum || {}, z = simdi(), ik = String(p.id).indexOf('ikon-') === 0, tohum = hashId(p.id);
      var yan = d.tamam ? ease((z - d.tamamZ) / 0.6) : 0, as = amAsili(p), s = as ? -1 : 1;
      c.save(); c.translate(p.x, p.y);
      // tavan teli ve tavan kapağı
      if (as && !ik) {
        var ust = -p.y;
        c.beginPath(); c.moveTo(0, ust + 6); c.lineTo(0, -80); c.lineCap = 'round'; c.lineWidth = 8; c.strokeStyle = KONTUR; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#5a3a1a'; c.stroke();
        c.save(); c.translate(0, ust + 2); yuvarlakDik(c, -26, -6, 52, 14, 5); c.fillStyle = pirincDolgu(c, -26, -6, 26, 8); c.fill(); c.lineWidth = 3; c.strokeStyle = KONTUR; c.stroke(); vida(c, -16, 1, 2.8); vida(c, 16, 1, 2.8); c.restore();
      }
      // sıcak ışık (yanınca; yavaş, çok hafif nefes — yanıp sönme yok)
      if (yan > 0) {
        var r0 = 175 + 6 * Math.sin(z * 1.6), gl = c.createRadialGradient(0, 0, 20, 0, 0, r0);
        gl.addColorStop(0, 'rgba(255,230,120,' + (0.62 * yan) + ')'); gl.addColorStop(0.5, 'rgba(255,200,90,' + (0.24 * yan) + ')'); gl.addColorStop(1, 'rgba(255,190,70,0)');
        c.fillStyle = gl; c.beginPath(); c.arc(0, 0, r0, 0, TAU); c.fill();
      }
      // boyun (pirinç vida dişli) + taban
      c.save(); c.scale(1, s);
      c.save(); c.translate(0, 58);
      c.fillStyle = 'rgba(45,22,6,0.2)'; yuvarlakDik(c, -17 + 4, -20 + 5, 34, 40, 5); c.fill();
      yuvarlakDik(c, -17, -20, 34, 40, 5);
      var gb = c.createLinearGradient(-17, 0, 17, 0); gb.addColorStop(0, '#8a5d18'); gb.addColorStop(0.3, '#fff0b0'); gb.addColorStop(0.6, '#d9a53a'); gb.addColorStop(1, '#7a4f12');
      c.fillStyle = gb; c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(90,55,12,0.65)';
      for (var h = -12; h <= 14; h += 8) { c.beginPath(); c.moveTo(-17, h); c.lineTo(17, h + 3); c.stroke(); }
      c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = KONTUR; yuvarlakDik(c, -17, -20, 34, 40, 5); c.stroke();
      c.restore();
      if (s === 1) { c.save(); c.translate(0, 85); golge(c, 4, 12, 50, 6, 0.2); tahta(c, 96, 14, tohum + 4, true); vida(c, -38, 0, 2.8); vida(c, 38, 0, 2.8); c.restore(); }
      c.restore();
      // cam balon (boyunla birleşen yumuşak şekil)
      function cam() {
        c.beginPath(); c.arc(0, 0, AM_R, 0, TAU);
        c.moveTo(-17, s * 30); c.lineTo(17, s * 30); c.lineTo(17, s * 42); c.lineTo(-17, s * 42); c.closePath();
      }
      // yanınca ışın demeti (kısa, yumuşak; yavaş döner)
      if (yan > 0) {
        c.save(); c.globalAlpha = 0.75 * yan; c.lineCap = 'round'; c.strokeStyle = '#ffd34d'; c.lineWidth = 5;
        for (var i = 0; i < 10; i++) {
          var an = i / 10 * TAU + z * 0.12, r1 = AM_R + 14, r2 = AM_R + 26 + (i % 2) * 6;
          if (Math.sin(an) * s > 0.55) continue;   // boyun tarafındaki ışınları atla
          c.beginPath(); c.moveTo(Math.cos(an) * r1, Math.sin(an) * r1); c.lineTo(Math.cos(an) * r2, Math.sin(an) * r2); c.stroke();
        }
        c.restore();
      }
      c.save(); cam();
      var gc = c.createRadialGradient(-12, -14, 4, 0, 0, AM_R + 4);
      if (yan > 0) { gc.addColorStop(0, '#fffde0'); gc.addColorStop(0.45, '#ffe27a'); gc.addColorStop(1, '#ffb52e'); }
      else { gc.addColorStop(0, 'rgba(235,248,252,0.85)'); gc.addColorStop(0.6, 'rgba(186,218,232,0.62)'); gc.addColorStop(1, 'rgba(140,184,206,0.6)'); }
      c.fillStyle = gc; c.fill(); c.restore();
      // telin iki desteği ve spiral tel
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      var ty = -6 * s;
      [-8, 8].forEach(function (sx) { c.beginPath(); c.moveTo(sx, s * 34); c.lineTo(sx * 1.25, ty + s * 6); c.lineWidth = 2.4; c.strokeStyle = yan > 0 ? '#c9892a' : '#7c8a92'; c.stroke(); });
      function tel() { c.beginPath(); for (var t = 0; t <= 4 * Math.PI + 0.01; t += 0.3) { var xx = -10 + t / (4 * Math.PI) * 20, yy = ty + Math.sin(t) * 5.5 * s; if (t === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy); } }
      if (yan > 0) { tel(); c.lineWidth = 9; c.strokeStyle = 'rgba(255,170,40,' + (0.45 * yan) + ')'; c.stroke(); tel(); c.lineWidth = 3.4; c.strokeStyle = '#fff6c8'; c.stroke(); }
      else { tel(); c.lineWidth = 2.8; c.strokeStyle = '#4a4f55'; c.stroke(); }
      c.restore();
      // cam parlaklığı + kontur
      c.save(); cam(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.55)';
      c.beginPath(); c.ellipse(-18, -18 * s, 7, 14, -0.7 * s, 0, TAU); c.fill(); c.restore();
      cam(); c.lineWidth = 4.5; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.stroke();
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
