/* Mucit Feza — bölümler 26–30 (PLAN50.md; bolum26 ajanı). 26 Rüzgârlı Balon, 27 Yay Merdiveni, 28 Domino Yılanı, 29 Bahçe Arabası, 30 ara final Büyük Makine. */
(function (global) {
  'use strict';
  var B = global.BOLUMLER = global.BOLUMLER || [];
  var ORTAK = {};
  function bolum(o) { for (var k in ORTAK) if (!(k in o)) o[k] = ORTAK[k]; B.push(o); }

  bolum({
    no: 26, ad: 'Rüzgârlı Balon', konu: 'iki pervane ile balonu yönlendirme',
    sabit: [
      { tip: 'raf', x: 600, y: 520, aci: 0, ozellik: { w: 400 } },
      { tip: 'raf', x: 360, y: 677, aci: 0, ozellik: { w: 160 } },
      { tip: 'balon', x: 560, y: 850 },
      { tip: 'raf', x: 780, y: 330, aci: 0, ozellik: { w: 280 } },
      { tip: 'raf', x: 1000, y: 487, aci: 0, ozellik: { w: 160 } },
      { tip: 'raf', x: 540, y: 270, aci: 1.5708, ozellik: { w: 160 } },
      { tip: 'yildiz_kavanoz', x: 600, y: 100, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'pervane', adet: 2 }],
    yuvalar: [
      { tip: 'pervane', x: 360, y: 591, aci: 0, ayna: 1 },
      { tip: 'pervane', x: 1000, y: 401, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b26_giris', bitis: 'b26_bitis' }
  });

  // 27 Yay Merdiveni: top eğik rafın ucundan düşer → (yer: yay 1) zıplayıp sağ duvara çarpar, duvardan kayıp sağdaki rafa iner →
  // (raf: yay 2) sola zıplar, tavandan sarkan zile değer. İki yay, ikisi de boş yerde belli (zeminde takoz, rafın ucu boş).
  bolum({
    no: 27, ad: 'Yay Merdiveni', konu: 'yaylarla basamak basamak yükselme',
    sabit: [
      { tip: 'raf', x: 454, y: 200, aci: 1.5708, ozellik: { w: 400 } },
      { tip: 'raf', x: 936, y: 420, aci: 1.5708, ozellik: { w: 820 } },
      { tip: 'raf', x: 390, y: 560, aci: 0.12, ozellik: { w: 100 } },
      { tip: 'top', x: 375, y: 508 },
      { tip: 'raf', x: 525, y: 992, aci: 0, ozellik: { w: 170 } },
      { tip: 'raf', x: 845, y: 731, aci: 0, ozellik: { w: 160 } },
      { tip: 'zil', x: 535, y: 256, ozellik: { zincir: 190 } }
    ],
    tepsi: [{ tip: 'yay', adet: 2 }],
    yuvalar: [
      { tip: 'yay', x: 525, y: 965, aci: 0.3, ayna: 1 },
      { tip: 'yay', x: 865, y: 685, aci: 0.3, ayna: -1 }
    ],
    sesler: { giris: 'b27_giris', bitis: 'b27_bitis' }
  });

  // 28 Domino Yılanı: top rampadan inip dominoları devirir (eksik iki domino sende) → son domino topu raftan iter →
  // top (kopuk yolda senin rampanla) alt rafa iner → ikinci domino sırasını devirir → son domino altta asılı zile değer.
  bolum({
    no: 28, ad: 'Domino Yılanı', konu: 'iki sıra domino ve top',
    sure: 18,
    sabit: [
      { tip: 'rampa', x: 330, y: 300, aci: 0.32, ayna: 1, ozellik: { w: 220 } },
      { tip: 'top', x: 250, y: 246 },
      { tip: 'raf', x: 840, y: 430, aci: 0, ozellik: { w: 920 } },
      { tip: 'domino', x: 700, y: 364 },
      { tip: 'domino', x: 770, y: 364 },
      { tip: 'domino', x: 840, y: 364 },
      { tip: 'domino', x: 1050, y: 364 },
      { tip: 'domino', x: 1120, y: 364 },
      { tip: 'domino', x: 1190, y: 364 },
      { tip: 'top', x: 1290, y: 391, ozellik: { r: 28, renk: '#4f8fd6', yogunluk: 2.5 } },
      { tip: 'raf', x: 812, y: 637, aci: 0, ozellik: { w: 836 } },
      { tip: 'domino', x: 1140, y: 571 },
      { tip: 'domino', x: 1070, y: 571 },
      { tip: 'domino', x: 1000, y: 571 },
      { tip: 'domino', x: 930, y: 571 },
      { tip: 'zil', x: 815, y: 557, ozellik: { zincir: 44 } }
    ],
    tepsi: [{ tip: 'domino', adet: 2 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'domino', x: 910, y: 364, aci: 0, ayna: 1 },
      { tip: 'domino', x: 980, y: 364, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1340, y: 570, aci: 0.45, ayna: -1 }
    ],
    sesler: { giris: 'b28_giris', bitis: 'b28_bitis' }
  });

  // 29 Bahçe Arabası: araba eğik raftan iner → (kopuk yolda senin rampan) → alt rafta kovaya çarpar → kova devrilip iki çiçeği sular.
  bolum({
    no: 29, ad: 'Bahçe Arabası', konu: 'araba, kova ve iki çiçek',
    hedefHepsi: true, sure: 18,
    sabit: [
      { tip: 'raf', x: 330, y: 300, aci: 0.22, ozellik: { w: 360 } },
      { tip: 'araba', x: 250, y: 234 },
      { tip: 'raf', x: 942, y: 474, aci: 0, ozellik: { w: 525 } },
      { tip: 'cicek', x: 1335, y: 900, ozellik: { gerek: 1 } },
      { tip: 'cicek', x: 1495, y: 900, ozellik: { gerek: 1 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 641, y: 436, aci: 0.5, ayna: 1 },
      { tip: 'kova', x: 1150, y: 413, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b29_giris', bitis: 'b29_bitis' }
  });
  // 30 ARA FİNAL Büyük Makine (hedefHepsi: zil + çiçek + yıldız kavanozu). Üç parça: rampa, domino, pervane.
  // Sandık eğik raftan kayar → (rampa) → düz raf → (eksik domino) sıralı dominolar topu raftan iter → top düşerken zile çarpar,
  // rampadan inip kovaya vurur, kova suyu çiçeğe döker. Ayrı yol: alttaki balon pervane ile rafın altından çıkıp kavanoza süzülür.
  bolum({
    no: 30, ad: 'Büyük Makine', konu: 'ara final: sandık, domino, zil, su, balon',
    hedefHepsi: true, sure: 26,
    sabit: [
      { tip: 'yildiz_kavanoz', x: 840, y: 541, ozellik: { ters: true } },
      { tip: 'rampa', x: 200, y: 220, aci: 0.35, ayna: 1, ozellik: { w: 240 } },
      { tip: 'kutu', x: 165, y: 148, aci: 0.35 },
      { tip: 'rampa', x: 880, y: 450, aci: 0, ayna: 1, ozellik: { w: 440 } },
      { tip: 'domino', x: 804, y: 384 },
      { tip: 'domino', x: 874, y: 384 },
      { tip: 'domino', x: 1016, y: 384 },
      { tip: 'top', x: 1088, y: 411, ozellik: { r: 28, renk: '#4f8fd6', yogunluk: 2.5 } },
      { tip: 'zil', x: 1090, y: 560, ozellik: { zincir: 40 } },
      { tip: 'rampa', x: 1170, y: 700, aci: 0.32, ayna: 1, ozellik: { w: 300 } },
      { tip: 'raf', x: 1405, y: 761, aci: 0, ozellik: { w: 130 } },
      { tip: 'kova', x: 1370, y: 700, aci: 0, ayna: 1, ozellik: { damla: 30 } },
      { tip: 'cicek', x: 1500, y: 900, ozellik: { gerek: 3 } },
      { tip: 'raf', x: 580, y: 740, aci: 0, ozellik: { w: 360 } },
      { tip: 'raf', x: 360, y: 897, aci: 0, ozellik: { w: 140 } },
      { tip: 'balon', x: 560, y: 900 }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'domino', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 492, y: 362, aci: 0.35, ayna: 1 },
      { tip: 'domino', x: 944, y: 384, aci: 0, ayna: 1 },
      { tip: 'pervane', x: 360, y: 811, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b30_giris', bitis: 'b30_bitis' }
  });
})(window);
