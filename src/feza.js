/* FEZA — Feza'nın görüntüsü (SPEC.md › window.FEZA)
   Açılıştaki Feza ile aynı boyalı çizgi film karakteri (24 Aralık 2026): resim/feza_<poz>.webp, 2 kat çözünürlük.
   Hepsi aynı çerçeve ve aynı taban çizgisi (400 × 520 birim). Resim yoksa hiçbir şey çizilmez (elle çizilmiş Feza yok).
   FEZA.ciz(ctx, x, y, boy, poz, zaman[, ayna]) — (x, y) ayak ortası, ekran uzayı; boy = başın tepesinden ayağa yükseklik.
   ayna = -1 verilirse yatay çevrilir (ek; 'goster' resmi sağa işaret eder). */
(function (global) {
  'use strict';
  var POZLAR = ['bekle', 'dusun', 'goster', 'sevin', 'sasir'];
  // Resim ölçüleri (px): genişlik, yükseklik, başın tepesi, ayak tabanı, ayak ortası x
  var RW = 400, RH = 520, UST = 12, TABAN = 506, ORTA = 200;
  var GECIS = 0.22;   // poz değişiminde çapraz geçiş (sn)
  var resim = {}, yuklu = {};
  // Boyalı altın yıldız istenen renge boyanır (bir kez hazırlanır); resim gelene dek eski çizim.
  var YILDIZ_RENK = { turkuaz: '#3fcfc0', pembe: '#ff86b4', turuncu: '#ff9a45', mavi: '#5fa8ee' }, yildizlar = {};
  function yildiz(B, c, x, y, r, renk, aci) {
    var im = global.BT && BT.al('kp_yildiz'), v = yildizlar[renk];
    if (!im || !(r > 0)) return B.yildiz(c, x, y, r, renk, aci);
    if (!v) {
      v = yildizlar[renk] = document.createElement('canvas'); v.width = im.naturalWidth; v.height = im.naturalHeight;
      var g = v.getContext('2d'); g.drawImage(im, 0, 0);
      if (YILDIZ_RENK[renk]) { g.globalCompositeOperation = 'color'; g.fillStyle = YILDIZ_RENK[renk]; g.fillRect(0, 0, v.width, v.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); }
    }
    var w = r * 2.3; c.save(); c.translate(x, y); c.rotate(aci || 0); c.drawImage(v, -w / 2, -w / 2 * v.height / v.width, w, w * v.height / v.width); c.restore();
  }
  function hata(k, e) { try { if (global.MF && MF.hata) MF.hata(k, e); } catch (x) {} }

  POZLAR.forEach(function (p) {
    try {
      var im = new Image();
      im.onload = function () { yuklu[p] = true; };
      im.onerror = function () { yuklu[p] = false; };
      im.src = 'resim/feza_' + p + '.webp';
      resim[p] = im;
    } catch (e) { hata('FEZA yükle', e); }
  });

  function hazirMi(p) { var im = resim[p]; return !!(yuklu[p] && im && im.complete && im.naturalWidth > 0); }
  function saat() { try { return (global.performance && performance.now ? performance.now() : Date.now()) / 1000; } catch (e) { return 0; } }

  // Poz değişimini izle (çapraz geçiş için)
  var simdiki = null, onceki = null, degisim = -1, pozT = -9;

  // Pozun kendi küçük hareketi: { dy (yukarı px), sx, sy (ölçek), golge (0..1 gölge büyüklüğü) }
  function hareket(poz, t, boy) {
    var h = { dy: 0, sx: 1, sy: 1 };
    if (poz === 'bekle' || poz === 'dusun') {
      var n = Math.sin(t * 2 * Math.PI / 3.2);          // yavaş nefes
      h.sy = 1 + 0.012 * n; h.sx = 1 - 0.005 * n;
    } else if (poz === 'sevin') {
      var f = (t * 1.6) % 1;                              // saniyede 1,6 yumuşak zıplama
      var z = Math.sin(Math.PI * f); z = z * z;
      h.dy = 0.055 * boy * z;
      var e = f < 0.12 ? 1 - f / 0.12 : f > 0.88 ? (f - 0.88) / 0.12 : 0;   // yere değerken çok hafif basılma
      h.sy = 1 - 0.025 * e; h.sx = 1 + 0.018 * e;
    } else if (poz === 'goster' || poz === 'sasir') {
      var m = Math.sin(t * 2 * Math.PI / 2.4);
      h.sy = 1 + 0.006 * m;
    }
    return h;
  }

  // ---------- sahnede olup bitene tepki (24 Aralık 2026): küçük, kısa, hep sevecen ----------
  var olay = { ad: '', t: -9 };
  function oldu(ad) { olay.ad = ad; olay.t = saat(); }
  function dinle(ad, fn) { try { if (global.OLAY && OLAY.on) OLAY.on(ad, function (v) { try { fn(v); } catch (e) { hata('FEZA olay', e); } }); } catch (e) { hata('FEZA olay', e); } }
  dinle('bolumBasladi', function () { oldu('geldi'); });
  dinle('parcaAlindi', function () { oldu('aldi'); });
  dinle('parcaBirakildi', function (v) { oldu(v && v.yuva ? 'oturdu' : 'birakti'); });
  dinle('calisti', function () { oldu('basladi'); });
  dinle('hedef', function () { oldu('hedef'); });
  dinle('hoppala', function () { oldu('hoppala'); });
  // en hızlı topun sahnedeki yeri: Feza makineyi izlerken yavaşça ona doğru eğilir
  var bak = 0;
  function izlenen() {
    try {
      var L = global.OYUN && OYUN.parcalar && OYUN.parcalar(), en = 0.6, x = null; if (!L) return null;
      for (var i = 0; i < L.length; i++) { var g = L[i].govdeler && L[i].govdeler[0]; if (!g || g.isStatic || !g.velocity) continue; var h = Math.abs(g.velocity.x) + Math.abs(g.velocity.y); if (h > en) { en = h; x = g.position; } }
      return x;
    } catch (e) { return null; }
  }
  function tepki(h, poz, t, boy) { // h'ye anlık hareketi ekler: dy zıplama, r eğilme
    var u = saat() - olay.t, z;
    h.r = 0;
    if (olay.ad === 'geldi' && u < 0.9) { h.r = Math.sin(u / 0.9 * Math.PI * 2) * 0.05 * (1 - u / 0.9); h.dy += Math.sin(Math.min(1, u / 0.45) * Math.PI) * boy * 0.035; }
    else if (olay.ad === 'aldi' && u < 0.6) { h.r = Math.sin(u / 0.6 * Math.PI) * 0.045; }
    else if (olay.ad === 'oturdu' && u < 0.7) { z = Math.sin(u / 0.7 * Math.PI); h.dy += z * z * boy * 0.06; h.sy *= 1 + 0.02 * z; }
    else if (olay.ad === 'birakti' && u < 0.5) { h.sy *= 1 - 0.02 * Math.sin(u / 0.5 * Math.PI); }
    else if (olay.ad === 'basladi' && u < 0.8) { z = Math.sin(u / 0.8 * Math.PI); h.r = z * 0.055; h.dy += z * boy * 0.03; }
    else if (olay.ad === 'hedef' && u < 1) { z = Math.abs(Math.sin(u * Math.PI * 2)); h.dy += z * boy * 0.075 * (1 - u * 0.4); }
    if (poz === 'sevin') h.r += Math.sin(t * 1.6 * Math.PI) * 0.055;
    else if (poz === 'sasir') h.r += Math.sin(t * 5) * 0.02;
    else if (poz === 'dusun') h.r += Math.sin(t * 1.1) * 0.016;
    if (poz === 'goster') { var q = izlenen(), hd = q ? Math.max(-0.01, Math.min(0.06, (q.x - 160) / 1440 * 0.05 + (q.y - 500) / 500 * 0.018)) : 0; bak += (hd - bak) * 0.06; h.r += bak + Math.sin(t * 2.6) * 0.008; h.dy += Math.max(0, Math.sin(t * 5.2)) * boy * 0.008; } else bak *= 0.9;
    return h;
  }
  // çevresindeki küçük işaretler (PARCA.BOYA ile; yazı yok)
  function cevre(ctx, x, y, boy, poz, t, ayna) {
    var B = global.PARCA && PARCA.BOYA; if (!B) return;
    var s = ayna < 0 ? -1 : 1, bas = y - boy, u = saat() - olay.t, i, a, k = Math.min(1, Math.max(0, (saat() - pozT) / 0.35));
    ctx.save();
    if (poz === 'dusun') { // düşünce bulutu: içinde birbirini döndüren iki dişli
      var bx = x + s * boy * 0.4, by = bas - boy * 0.02 + Math.sin(t * 1.4) * boy * 0.01, r = boy * 0.15 * k;
      ctx.globalAlpha *= k;
      [[0.2, 0.14, 0.024], [0.27, 0.08, 0.036]].forEach(function (q) { ctx.beginPath(); ctx.arc(x + s * boy * q[0], bas + boy * q[1], boy * q[2] * k, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = boy * 0.011; ctx.strokeStyle = B.KONTUR; ctx.stroke(); });
      ctx.save(); ctx.translate(bx, by); ctx.scale(r / 40, r / 40);
      B.onb(ctx, 'fezaBulut', -64, -52, 64, 56, function (g) { function yol() { g.beginPath(); g.arc(-26, 6, 22, 1.6, 4.3); g.arc(-6, -18, 24, 3.5, 5.7); g.arc(24, -8, 22, 4.6, 0.9); g.arc(8, 16, 22, 0.4, 2.4); g.closePath(); } g.lineJoin = 'round'; yol(); g.fillStyle = '#fffaf0'; B.golgeli(g, 2, 4, 5, function () { g.fill(); }); B.kontur(g, 4.4); });
      B.disli(ctx, -11, -2, 17, 9, t * 0.9); B.disli(ctx, 16, 5, 12, 9, -t * 0.9 * 1.4 + 0.3, 'turkuaz');
      ctx.restore();
    } else if (poz === 'sevin') { // başının çevresinde yay çizen yıldızlar
      for (i = 0; i < 5; i++) { a = -Math.PI * (0.12 + i * 0.19) + Math.sin(t * 1.2 + i) * 0.06; var rr = boy * (0.34 + 0.03 * Math.sin(t * 2.4 + i * 1.3)) * k; yildiz(B, ctx, x + Math.cos(a) * rr * 1.15, bas + boy * 0.22 + Math.sin(a) * rr, boy * (i === 2 ? 0.062 : 0.046) * k + 0.01, ['turkuaz', 'pembe', 'sari', 'turuncu', 'mavi'][i], Math.sin(t * 1.7 + i) * 0.35); }
    } else if (poz === 'sasir') { // başının üstünde üç küçük yumuşak çizgi ("hop!")
      ctx.lineCap = 'round';
      for (i = -1; i <= 1; i++) { a = -Math.PI / 2 + i * 0.5; var r0 = boy * (0.3 + 0.012 * Math.sin(t * 3 + i)), r1 = r0 + boy * 0.075 * k, ox = x, oy = bas + boy * 0.24; ctx.beginPath(); ctx.moveTo(ox + Math.cos(a) * r0, oy + Math.sin(a) * r0); ctx.lineTo(ox + Math.cos(a) * r1, oy + Math.sin(a) * r1); ctx.lineWidth = boy * 0.036; ctx.strokeStyle = B.KONTUR; ctx.stroke(); ctx.lineWidth = boy * 0.02; ctx.strokeStyle = '#ffd34d'; ctx.stroke(); }
    }
    if ((olay.ad === 'oturdu' && u < 0.8) || (olay.ad === 'hedef' && u < 1.1 && poz !== 'sevin')) { // doğru yer / hedef: iki yanda birer yıldız
      var e = Math.sin(Math.min(1, u / 0.9) * Math.PI); for (i = -1; i <= 1; i += 2) yildiz(B, ctx, x + i * boy * (0.2 + 0.1 * u), bas + boy * (0.1 - 0.14 * u), boy * 0.05 * e + 0.01, i < 0 ? 'sari' : 'turkuaz', u * 3 * i);
    }
    ctx.restore();
  }

  function golge(ctx, x, y, boy, dy) {
    var k = 1 - Math.min(0.45, dy / (boy * 0.12) * 0.35);
    var rx = boy * 0.2 * k, ry = boy * 0.045 * k;
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, ry / rx);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, 'rgba(60,32,14,' + (0.34 * k).toFixed(3) + ')');
    g.addColorStop(0.6, 'rgba(60,32,14,' + (0.16 * k).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(60,32,14,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function resimCiz(ctx, poz, x, y, boy, h, alfa, ayna) {
    var im = resim[poz];
    var s = boy / (TABAN - UST);                     // px başına ölçek
    ctx.save();
    ctx.globalAlpha *= alfa;
    ctx.translate(x, y - h.dy);
    if (h.r) ctx.rotate(h.r * (ayna < 0 ? -1 : 1));
    ctx.scale(s * h.sx * (ayna < 0 ? -1 : 1), s * h.sy);
    ctx.drawImage(im, -ORTA, -TABAN, RW, RH);
    ctx.restore();
  }

  var FEZA = global.FEZA = global.FEZA || {};

  FEZA.POZLAR = POZLAR.slice();
  FEZA.hazir = function () { return hazirMi('bekle'); };

  FEZA.ciz = function (ctx, x, y, boy, poz, zaman, ayna) {
    try {
      if (!ctx || !(boy > 0)) return;
      if (POZLAR.indexOf(poz) < 0) poz = 'bekle';
      if (!hazirMi(poz)) { if (hazirMi('bekle')) poz = 'bekle'; else return; }
      var t = +zaman || 0, su = saat();
      if (poz === 'goster' && olay.ad === 'hedef' && su - olay.t < 1 && hazirMi('sevin')) poz = 'sevin';   // bir hedef gerçekleşti, ötekiler sürüyor: kısa sevinç
      if (poz !== simdiki) {
        onceki = simdiki; simdiki = poz; degisim = onceki ? su : -1; pozT = su;
      }
      var a = degisim < 0 ? 1 : Math.min(1, (su - degisim) / GECIS);
      if (a >= 1) onceki = null;
      var h = tepki(hareket(poz, t, boy), poz, t, boy);
      if (degisim >= 0 && su - degisim < 0.32) {          // poz değişince çok hafif "canlanma" esnemesi
        var u = Math.sin(Math.PI * (su - degisim) / 0.32);
        h.sy *= 1 + 0.025 * u; h.sx *= 1 - 0.012 * u;
      }
      var ho = onceki ? hareket(onceki, t, boy) : null; if (ho) ho.r = h.r;
      var dy = ho ? h.dy * a + ho.dy * (1 - a) : h.dy;
      golge(ctx, x, y, boy, dy);
      if (onceki && hazirMi(onceki)) {
        var yumusak = a * a * (3 - 2 * a);
        resimCiz(ctx, onceki, x, y, boy, ho, 1 - yumusak, ayna);
        resimCiz(ctx, poz, x, y, boy, h, yumusak, ayna);
      } else {
        resimCiz(ctx, poz, x, y, boy, h, 1, ayna);
      }
      cevre(ctx, x, y - h.dy, boy, poz, t, ayna || 1);
    } catch (e) { hata('FEZA.ciz', e); }
  };
})(window);
