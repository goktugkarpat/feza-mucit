/* Mucit Feza — BÖLÜMLER 17–18 (bolum7 ajanı). Sözleşme: SPEC.md (3. TUR EKLERİ). */
(function (global) {
  'use strict';
  var B = global.BOLUMLER = global.BOLUMLER || [];
  var ORTAK = { gosterYuva: false, yapisma: 120, ipucuSonra: 2 };
  function bolum(o) { for (var k in ORTAK) if (!(k in o)) o[k] = ORTAK[k]; B.push(o); }

  // 17 — Rüzgâr Arabası (SAĞDAN SOLA): pervane arabayı üfler → araba yürüyen bantla boşluğu geçer →
  // sol raftaki topu iter → top yıldız kavanozuna düşer. Feza: pervane (arabanın arkası) + bant (raflar arasındaki boşluk).
  bolum({
    no: 17, ad: 'Rüzgâr Arabası', konu: 'rüzgâr + yürüyen bant ile taşıma',
    sabit: [
      { tip: 'raf', x: 1350, y: 500, aci: 0, ozellik: { w: 400 } },
      { tip: 'araba', x: 1330, y: 447 },
      { tip: 'raf', x: 790, y: 500, aci: 0, ozellik: { w: 100 } },
      { tip: 'raf', x: 625, y: 500, aci: 0, ozellik: { w: 90 } }, // deliğin sol kenarı (kavanozun tam üstü): top delikten düşer, araba delikte takılıp durur
      { tip: 'top', x: 790, y: 457, ozellik: { renk: '#3f8fd8' } },
      { tip: 'yildiz_kavanoz', x: 705, y: 920 }
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'bant', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 1495, y: 414, aci: 0, ayna: -1 },
      { tip: 'bant', x: 995, y: 504, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b17_giris', ogret: 'b17_ogret', ipucu: 'b17_ipucu', bitis: 'b17_bitis' }
  });

  // 18 — Zil Konseri: top sırayla üç zili çalar (hedefHepsi). 1. zil → Feza'nın rampası → 2. zil → alttaki sabit rampa →
  // Feza'nın yayı (yerde, alt rampanın ucunda) → 3. zil. Yuvalar node benzetiminde ±20–40 kaydırmaya dayanıklı.
  bolum({
    no: 18, ad: 'Zil Konseri', konu: 'sekme ve yönlendirme ile sıralı ziller',
    hedefHepsi: true, sure: 10,
    sabit: [
      { tip: 'rampa', x: 330, y: 200, aci: 0.32, ayna: 1 },
      { tip: 'top', x: 230, y: 120 },
      { tip: 'zil', x: 600, y: 240, ozellik: { zincir: 200 } },
      { tip: 'zil', x: 870, y: 650, ozellik: { zincir: 610 } },
      { tip: 'zil', x: 1170, y: 540, ozellik: { zincir: 500 } },
      { tip: 'rampa', x: 640, y: 800, aci: 0.32, ayna: 1 }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 575, y: 520, aci: 0.32, ayna: 1 },
      { tip: 'yay', x: 865, y: 945, aci: 0.35, ayna: 1 }
    ],
    sesler: { giris: 'b18_giris', ogret: 'b18_ogret', ipucu: 'b18_ipucu', bitis: 'b18_bitis' }
  });
})(window);
