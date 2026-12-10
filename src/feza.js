/* FEZA — Feza'nın görüntüsü (SPEC.md › window.FEZA)
   Resimler onaylı 3B Feza modelinden (../feza-kayip-isiklar) çıkarılmış saydam PNG'lerdir: resim/feza_<poz>.png.
   Hepsi aynı çerçeve ve aynı taban çizgisi (305 × 520 px). Resim yoksa hiçbir şey çizilmez (elle çizilmiş Feza yok).
   FEZA.ciz(ctx, x, y, boy, poz, zaman[, ayna]) — (x, y) ayak ortası, ekran uzayı; boy = başın tepesinden ayağa yükseklik.
   ayna = -1 verilirse yatay çevrilir (ek; 'goster' resmi sağa işaret eder). */
(function (global) {
  'use strict';
  var POZLAR = ['bekle', 'dusun', 'goster', 'sevin', 'sasir'];
  // Resim ölçüleri (px): genişlik, yükseklik, başın tepesi, ayak tabanı, ayak ortası x
  var RW = 305, RH = 520, UST = 12, TABAN = 506, ORTA = 155;
  var GECIS = 0.22;   // poz değişiminde çapraz geçiş (sn)
  var resim = {}, yuklu = {};
  function hata(k, e) { try { if (global.MF && MF.hata) MF.hata(k, e); } catch (x) {} }

  POZLAR.forEach(function (p) {
    try {
      var im = new Image();
      im.onload = function () { yuklu[p] = true; };
      im.onerror = function () { yuklu[p] = false; };
      im.src = 'resim/feza_' + p + '.png';
      resim[p] = im;
    } catch (e) { hata('FEZA yükle', e); }
  });

  function hazirMi(p) { var im = resim[p]; return !!(yuklu[p] && im && im.complete && im.naturalWidth > 0); }
  function saat() { try { return (global.performance && performance.now ? performance.now() : Date.now()) / 1000; } catch (e) { return 0; } }

  // Poz değişimini izle (çapraz geçiş için)
  var simdiki = null, onceki = null, degisim = -1;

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
      if (poz !== simdiki) {
        onceki = simdiki; simdiki = poz; degisim = onceki ? su : -1;
      }
      var a = degisim < 0 ? 1 : Math.min(1, (su - degisim) / GECIS);
      if (a >= 1) onceki = null;
      var h = hareket(poz, t, boy);
      if (degisim >= 0 && su - degisim < 0.32) {          // poz değişince çok hafif "canlanma" esnemesi
        var u = Math.sin(Math.PI * (su - degisim) / 0.32);
        h.sy *= 1 + 0.025 * u; h.sx *= 1 - 0.012 * u;
      }
      var ho = onceki ? hareket(onceki, t, boy) : null;
      var dy = ho ? h.dy * a + ho.dy * (1 - a) : h.dy;
      golge(ctx, x, y, boy, dy);
      if (onceki && hazirMi(onceki)) {
        var yumusak = a * a * (3 - 2 * a);
        resimCiz(ctx, onceki, x, y, boy, ho, 1 - yumusak, ayna);
        resimCiz(ctx, poz, x, y, boy, h, yumusak, ayna);
      } else {
        resimCiz(ctx, poz, x, y, boy, h, 1, ayna);
      }
    } catch (e) { hata('FEZA.ciz', e); }
  };
})(window);
