/* Mucit Feza — BÖLÜMLER (bolum ajanı). Sözleşme: SPEC.md
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş bırakılır.
   Her bölüm TEK bir fizik fikri öğretir; tepsideki 1–3 parça ile çözülür.
   aci: radyan (Matter gibi), ayna: 1 | -1. Sabit parçaların x,y'si gövde ortasıdır. */
(function (global) {
  'use strict';
  var B = [
    {
      no: 1, gosterYuva: true, yapisma: 150, ipucuSonra: 1, ad: 'Yuvarlan', konu: 'aşağı yuvarlanma',
      sabit: [
        { tip: 'rampa', x: 400, y: 330, aci: 0.32, ayna: 1 },
        { tip: 'top', x: 300, y: 250 },
        { tip: 'raf', x: 1050, y: 560, aci: 0.08, ozellik: { w: 380 } },
        { tip: 'sepet', x: 1420, y: 945 }
      ],
      tepsi: [{ tip: 'rampa', adet: 1 }],
      yuvalar: [{ tip: 'rampa', x: 662, y: 470, aci: 0.32, ayna: 1 }],
      sesler: { giris: 'b1_giris', ogret: 'b1_ogret', ipucu: 'b1_ipucu', bitis: 'b1_bitis' }
    },
    {
      no: 2, gosterYuva: true, yapisma: 150, ipucuSonra: 2, ad: 'Domino', konu: 'itme ve zincirleme',
      sabit: [
        { tip: 'rampa', x: 430, y: 520, aci: 0.5, ayna: 1 },
        { tip: 'top', x: 315, y: 410 },
        { tip: 'raf', x: 900, y: 700, aci: 0, ozellik: { w: 700 } },
        { tip: 'zil', x: 899, y: 547, ozellik: { zincir: 460 } }
      ],
      tepsi: [{ tip: 'domino', adet: 3 }],
      yuvalar: [
        { tip: 'domino', x: 680, y: 634, aci: 0, ayna: 1 },
        { tip: 'domino', x: 752, y: 634, aci: 0, ayna: 1 },
        { tip: 'domino', x: 824, y: 634, aci: 0, ayna: 1 }
      ],
      sesler: { giris: 'b2_giris', ogret: 'b2_ogret', ipucu: 'b2_ipucu', bitis: 'b2_bitis' }
    },
    {
      no: 3, gosterYuva: true, yapisma: 150, ipucuSonra: 2, ad: 'Zıpla', konu: 'sekme',
      sabit: [
        { tip: 'rampa', x: 420, y: 260, aci: 0.32, ayna: 1 },
        { tip: 'top', x: 300, y: 172 },
        { tip: 'raf', x: 1060, y: 716, aci: 0, ozellik: { w: 260 } },
        { tip: 'sepet', x: 1060, y: 650 }
      ],
      tepsi: [{ tip: 'yay', adet: 1 }],
      yuvalar: [{ tip: 'yay', x: 790, y: 965, aci: 0, ayna: 1 }],
      sesler: { giris: 'b3_giris', ogret: 'b3_ogret', ipucu: 'b3_ipucu', bitis: 'b3_bitis' }
    },
    {
      no: 4, gosterYuva: false, yapisma: 130, ipucuSonra: 2, ad: 'Tahterevalli', konu: 'kaldıraç',
      // 2 parça, yer gösterilmez: ağır top kısa rampadan düşer; ortadaki boşluğa rampa konunca top sağa uçar,
      // duvara çarpıp tahterevallinin sol ucuna iner; sağ uçtaki küçük top fırlar, zili çalar.
      sabit: [
        { tip: 'rampa', x: 330, y: 250, aci: 0.32, ayna: 1, ozellik: { w: 200 } },
        { tip: 'top', x: 268, y: 175, ozellik: { r: 44, yogunluk: 3 } },
        { tip: 'top', x: 1235, y: 950, ozellik: { r: 24, yogunluk: 0.6 } },
        { tip: 'raf', x: 1268, y: 965, aci: 1.5708, ozellik: { w: 70 } },
        { tip: 'raf', x: 1050, y: 720, aci: 1.5708, ozellik: { w: 220 } },
        { tip: 'zil', x: 1235, y: 520, ozellik: { zincir: 433 } },
        // yuva işaretleri (yazısız): rampanın gideceği yerde iki askı, tahterevallinin ayağının iki yanında yerde takoz
        { tip: 'raf', x: 484, y: 493, aci: 1.5708, ozellik: { w: 44 } },
        { tip: 'raf', x: 630, y: 545, aci: 1.5708, ozellik: { w: 44 } },
        { tip: 'raf', x: 1044, y: 988, aci: 1.5708, ozellik: { w: 24 } },
        { tip: 'raf', x: 1136, y: 988, aci: 1.5708, ozellik: { w: 24 } }
      ],
      tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'kaldirac', adet: 1 }],
      yuvalar: [
        { tip: 'rampa', x: 530, y: 475, aci: 0.32, ayna: 1 },
        { tip: 'kaldirac', x: 1090, y: 930, aci: 0.42, ayna: 1 }
      ],
      sesler: { giris: 'b4_giris', ogret: 'b4_ogret', ipucu: 'b4_ipucu', bitis: 'b4_bitis' }
    },
    {
      no: 5, gosterYuva: false, yapisma: 130, ipucuSonra: 2, ad: 'Su', konu: 'devrilme ve su',
      sabit: [
        { tip: 'rampa', x: 400, y: 300, aci: 0.32, ayna: 1 },
        { tip: 'top', x: 300, y: 215 },
        { tip: 'raf', x: 900, y: 560, aci: 0, ozellik: { w: 150 } },
        { tip: 'cicek', x: 1160, y: 900 },
        // yuva işareti: kopuk yolda rampanın iki askısı
        { tip: 'raf', x: 600, y: 451, aci: 1.5708, ozellik: { w: 44 } },
        { tip: 'raf', x: 752, y: 501, aci: 1.5708, ozellik: { w: 44 } }
      ],
      tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'kova', adet: 1 }],
      yuvalar: [
        { tip: 'rampa', x: 662, y: 440, aci: 0.32, ayna: 1 },
        { tip: 'kova', x: 905, y: 499, aci: 0, ayna: 1 }
      ],
      sesler: { giris: 'b5_giris', ogret: 'b5_ogret', ipucu: 'b5_ipucu', bitis: 'b5_bitis' }
    }
  ];
  global.BOLUMLER = B;
})(window);
