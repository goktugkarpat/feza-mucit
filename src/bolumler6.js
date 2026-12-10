/* Mucit Feza — BÖLÜMLER 15–16 (bolum6 ajanı). Sözleşme: SPEC.md (3. TUR EKLERİ)
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş bırakılır. */
(function (global) {
  'use strict';
  var B = global.BOLUMLER = global.BOLUMLER || [];
  var ORTAK = { gosterYuva: false, yapisma: 120, ipucuSonra: 2 };
  function bolum(o) { for (var k in ORTAK) if (!(k in o)) o[k] = ORTAK[k]; B.push(o); }

  // 15 — Merdiven: top sağ üstten basamak basamak SOLA iner; iki basamak eksik (raf + en altta yön değiştiren, SAĞA yürüyen bant).
  // Bant topu geri sağa taşır, ortadaki yıldız kavanozuna düşürür (Feza'nın köşesi boş).
  bolum({
    no: 15, ad: 'Merdiven', konu: 'basamak basamak inme',
    sabit: [
      { tip: 'raf', x: 1390, y: 200, aci: 0.2, ayna: -1, ozellik: { w: 240 } },
      { tip: 'top', x: 1470, y: 150 },
      { tip: 'raf', x: 890, y: 440, aci: 0.2, ayna: -1, ozellik: { w: 240 } },
      { tip: 'yildiz_kavanoz', x: 1030, y: 920 },
      // yuva işaretleri (yazısız): eksik rafın altında iki askı, bandın altında iki ayak
      { tip: 'raf', x: 1062, y: 368, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 1200, y: 340, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 590, y: 640, aci: 1.5708, ozellik: { w: 48 } },
      { tip: 'raf', x: 770, y: 640, aci: 1.5708, ozellik: { w: 48 } }
    ],
    tepsi: [{ tip: 'raf', adet: 1 }, { tip: 'bant', adet: 1 }],
    yuvalar: [
      { tip: 'raf', x: 1140, y: 320, aci: 0.2, ayna: -1 },
      { tip: 'bant', x: 680, y: 600, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b15_giris', ogret: 'b15_ogret', ipucu: 'b15_ipucu', bitis: 'b15_bitis' }
  });
  // 16 — Su Yolu (hedefHepsi): Feza'nın sandığı kaydıraktan kayar, topu raftan iter; top 1. kovaya düşer (devrilir → 1. çiçek),
  // kovadan dökülüp Feza'nın eğik yayından sekerek zile çarpar. Zil x ±20, yay açısı ±0.04 denendi: hep çözülüyor.
  bolum({
    no: 16, ad: 'Su Yolu', konu: 'su ve zil', hedefHepsi: true, sure: 14,
    sabit: [
      { tip: 'rampa', x: 420, y: 230, aci: 0.6, ayna: 1 },
      { tip: 'raf', x: 660, y: 345, aci: 0, ozellik: { w: 230 } },
      { tip: 'top', x: 640, y: 302 },
      { tip: 'raf', x: 830, y: 621, aci: 0, ozellik: { w: 110 } },
      { tip: 'kova', x: 830, y: 560, aci: 0, ayna: 1, ozellik: { damla: 40 } },
      { tip: 'cicek', x: 935, y: 900, ozellik: { gerek: 1 } },
      { tip: 'cicek', x: 1055, y: 900, ozellik: { gerek: 2 } },
      { tip: 'zil', x: 1450, y: 570, ozellik: { zincir: 480 } },
      // yuva işaretleri: rampanın tepesinde sandığın durağı, yayın iki yanında yerde takozlar
      { tip: 'raf', x: 314, y: 112, aci: 2.1708, ozellik: { w: 56 } },
      { tip: 'raf', x: 1153, y: 984, aci: 1.5708, ozellik: { w: 32 } },
      { tip: 'raf', x: 1297, y: 984, aci: 1.5708, ozellik: { w: 32 } }
    ],
    tepsi: [{ tip: 'kutu', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'kutu', x: 378, y: 132, aci: 0.6, ayna: 1 },
      { tip: 'yay', x: 1215, y: 965, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b16_giris', ogret: 'b16_ogret', ipucu: 'b16_ipucu', bitis: 'b16_bitis' }
  });
})(window);
