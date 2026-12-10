/* Mucit Feza — BÖLÜMLER 6–8 (bolum2 ajanı). Sözleşme: SPEC.md (2. TUR EKLERİ)
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş bırakılır.
   Orta-zor: yuva gösterilmez, her bölüm 2 tepsi parçası, iki fikir birleşir. */
(function (global) {
  'use strict';
  var B = global.BOLUMLER = global.BOLUMLER || [];
  var ORTAK = { gosterYuva: false, yapisma: 125, ipucuSonra: 2 };
  function bolum(o) { for (var k in ORTAK) if (!(k in o)) o[k] = ORTAK[k]; B.push(o); }

  // 6 — Rüzgâr: pervane topu boşluğun üstünden sepete üfler
  bolum({
    no: 6, ad: 'Rüzgâr', konu: 'rüzgâr ile itme',
    sabit: [
      { tip: 'raf', x: 470, y: 420, aci: 0, ozellik: { w: 360 } },
      { tip: 'top', x: 480, y: 377 },
      { tip: 'sepet', x: 1300, y: 945 },
      // boş yer işareti: rampanın oturacağı iki kısa ayak (rampanın altında kalır)
      { tip: 'raf', x: 780, y: 710, aci: 1.5708, ozellik: { w: 70 } },
      { tip: 'raf', x: 1020, y: 790, aci: 1.5708, ozellik: { w: 70 } }
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 370, y: 334, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 900, y: 700, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b6_giris', ogret: 'b6_ogret', ipucu: 'b6_ipucu', bitis: 'b6_bitis' }
  });

  // 7 — Huni ve hedef: top uçar, huni yakalar, rampa dominolara götürür → zil
  bolum({
    no: 7, ipucuSonra: 1, ad: 'Huni', konu: 'huni ile yönlendirme ve zincirleme', // 3 parça → ipucu 1 başarısızlıktan sonra
    sabit: [
      { tip: 'rampa', x: 1260, y: 190, aci: 0.6, ayna: -1, ozellik: { w: 340 } },
      { tip: 'top', x: 1385, y: 70 },
      { tip: 'raf', x: 1420, y: 740, aci: 0, ozellik: { w: 300 } },
      { tip: 'domino', x: 1400, y: 674 },
      { tip: 'domino', x: 1330, y: 674 },
      { tip: 'zil', x: 1545, y: 587, ozellik: { zincir: 300 } },
      // boş yer işareti: rampanın oturacağı iki kısa ayak
      { tip: 'raf', x: 1010, y: 629, aci: 1.5708, ozellik: { w: 70 } },
      { tip: 'raf', x: 1245, y: 728, aci: 1.5708, ozellik: { w: 70 } }
    ],
    tepsi: [{ tip: 'huni', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'domino', adet: 1 }],
    yuvalar: [
      { tip: 'huni', x: 1030, y: 400, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1128, y: 628, aci: 0.4, ayna: 1 },
      { tip: 'domino', x: 1470, y: 674, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b7_giris', ogret: 'b7_ogret', ipucu: 'b7_ipucu', bitis: 'b7_bitis' }
  });

  // 8 — Sandık: kutu rampadan kayar, domino sırasını devirir, son domino rafın ucundaki topu sepete düşürür
  bolum({
    no: 8, ad: 'Sandık', konu: 'ağırlık ve zincirleme devrilme',
    sabit: [
      { tip: 'raf', x: 772, y: 520, aci: 0, ozellik: { w: 385 } },
      { tip: 'domino', x: 605, y: 454 },
      { tip: 'domino', x: 675, y: 454 },
      { tip: 'domino', x: 745, y: 454 },
      { tip: 'domino', x: 815, y: 454 },
      { tip: 'domino', x: 885, y: 454 },
      { tip: 'top', x: 932, y: 477, ozellik: { renk: '#e2574c' } },
      { tip: 'sepet', x: 1005, y: 945 },
      // boş yer işareti: eğik rampanın oturacağı iki kısa ayak
      { tip: 'raf', x: 350, y: 310, aci: 1.5708, ozellik: { w: 70 } },
      { tip: 'raf', x: 510, y: 459, aci: 1.5708, ozellik: { w: 70 } }
    ],
    tepsi: [{ tip: 'kutu', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'kutu', x: 359, y: 186, aci: 0.75, ayna: 1 },
      { tip: 'rampa', x: 430, y: 330, aci: 0.75, ayna: 1 }
    ],
    sesler: { giris: 'b8_giris', ogret: 'b8_ogret', ipucu: 'b8_ipucu', bitis: 'b8_bitis' }
  });
})(window);
