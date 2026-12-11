/* Mucit Feza — bölümler 61–65 (PLAN100.md, bolum61 ajanı). Sera odası. Sahne 1600×1000, sol alt köşe (x<270, y>690) boş.
   61 mıknatıs tanıtımı, 63 fırlatıcı tanıtımı. gosterYuva/yapisma/ipucuSonra YAZILMAZ (motor yok sayar). */
(function (global) {
  'use strict';
  var B = [];
  global.BOLUMLER = global.BOLUMLER || [];
  // Dikey destek direği ("buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // 61 — Mıknatıs (mıknatıs ilk kez): demir top eğik raftan yuvarlanıp düşer; boşlukta duran duvara mıknatıs asılırsa
  //      top yana çekilip kısa rafa geçer; raf biter → (rampa) → sepete iner. Şaşırtmaca yok.
  B.push({
    no: 61, sure: 14, ad: 'Mıknatıs', konu: 'mıknatıs demir topu yana çeker',
    sabit: [
      { tip: 'raf', x: 300, y: 300, aci: 0.15, ozellik: { w: 420 } },
      { tip: 'top', x: 200, y: 250, ozellik: { metal: true } },
      direk(852, 400, 560),
      { tip: 'raf', x: 930, y: 740, aci: 0, ozellik: { w: 300 } },
      direk(1130, 800, 960), direk(1370, 880, 960),
      { tip: 'sepet', x: 1470, y: 905 }
    ],
    tepsi: [{ tip: 'miknatis', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'miknatis', x: 790, y: 480, aci: 0, ayna: -1 },
      { tip: 'rampa', x: 1240, y: 790, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b61_giris', bitis: 'b61_bitis' }
  });

  // 62 — Demir ve Tahta (iki top): demir (mavi-gri) top önde, kırmızı tahta top arkada, aynı raftan yuvarlanır. Mıknatıs yalnız demir topu çeker:
  //      demir top yana uçup kısa rafa iner, raf biter → (rampa) → sepete girer. Tahta top dümdüz düşer → (rampa) sola yuvarlanır → zil çalar.
  //      İki hedef birlikte (hedefHepsi). Şaşırtmaca yok.
  B.push({
    no: 62, sure: 14, ad: 'Demir ve Tahta', konu: 'mıknatıs yalnız demir topu çeker, iki hedef', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 300, y: 300, aci: 0.15, ozellik: { w: 420 } },
      { tip: 'top', x: 330, y: 257, ozellik: { metal: true } },
      { tip: 'top', x: 200, y: 238 },
      direk(852, 400, 560),
      { tip: 'raf', x: 930, y: 740, aci: 0, ozellik: { w: 300 } },
      direk(1130, 800, 960), direk(1370, 880, 960),
      { tip: 'sepet', x: 1470, y: 905 },
      direk(404, 780, 880), direk(690, 690, 790),
      { tip: 'zil', x: 325, y: 720, ozellik: { zincir: 300 } }
    ],
    tepsi: [{ tip: 'miknatis', adet: 1 }, { tip: 'rampa', adet: 2 }],
    yuvalar: [
      { tip: 'miknatis', x: 790, y: 480, aci: 0, ayna: -1 },
      { tip: 'rampa', x: 540, y: 700, aci: 0.32, ayna: -1 },
      { tip: 'rampa', x: 1240, y: 790, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b62_giris', bitis: 'b62_bitis' }
  });

  // 63 — Fırlatıcı (fırlatıcı ilk kez): top yüksek raftan düşer → (rampa) sola yuvarlanıp huniye girer; huninin altı boş: → (fırlatıcı)
  //      topu kaşığa alıp çitin üstünden uçurur → sepete iner. Şaşırtmaca yok.
  B.push({
    no: 63, sure: 14, ad: 'Fırlatıcı', konu: 'fırlatıcı topu çitin üstünden uçurur',
    sabit: [
      { tip: 'raf', x: 420, y: 250, aci: 0.12, ozellik: { w: 380 } },
      { tip: 'top', x: 300, y: 200 },
      { tip: 'huni', x: 370, y: 650 },
      direk(780, 480, 580),
      direk(700, 790, 960),
      { tip: 'sepet', x: 990, y: 905 }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'firlatici', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 640, y: 480, aci: 0.32, ayna: -1 },
      { tip: 'firlatici', x: 405, y: 939, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b63_giris', bitis: 'b63_bitis' }
  });

  // 64 — Çan ve Sepet (fırlatıcı bu kez sağda, sola atar): top yüksek raftan düşer → (rampa) → (huni) topu ortalar → (fırlatıcı) sola uçurur;
  //      top havada zile çarpıp çalar, geri sekip sepete düşer. İki hedef birlikte (hedefHepsi). Şaşırtmaca yok.
  B.push({
    no: 64, sure: 14, ad: 'Çan ve Sepet', konu: 'fırlatılan top zili çalıp sepete düşer', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 1230, y: 250, aci: -0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 1330, y: 193 },
      direk(1095, 580, 680), direk(1392, 580, 680),
      { tip: 'zil', x: 720, y: 690, ozellik: { zincir: 300 } },
      { tip: 'sepet', x: 860, y: 905 }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'huni', adet: 1 }, { tip: 'firlatici', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 1040, y: 480, aci: 0.32, ayna: 1 },
      { tip: 'huni', x: 1242, y: 650, aci: 0, ayna: 1 },
      { tip: 'firlatici', x: 1195, y: 939, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b64_giris', bitis: 'b64_bitis' }
  });

  // 65 — Sera Sulama: demir top eğik raftan düşer → (mıknatıs) topu yana çeker → kısa rafa inip (kova)ya çarpar, kova devrilir, su dökülür →
  //      (rampa) suyu kaydırıp uzaktaki çiçeğe götürür. Şaşırtmaca: yay.
  B.push({
    no: 65, sure: 16, ad: 'Sera Sulama', konu: 'mıknatıs, kova ve rampa: su çiçeğe taşınır',
    sabit: [
      { tip: 'raf', x: 300, y: 300, aci: 0.15, ozellik: { w: 420 } },
      { tip: 'top', x: 200, y: 250, ozellik: { metal: true } },
      direk(852, 400, 560),
      { tip: 'raf', x: 930, y: 740, aci: 0, ozellik: { w: 300 } },
      direk(1100, 830, 960), direk(1370, 900, 960),
      { tip: 'cicek', x: 1450, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'miknatis', adet: 1 }, { tip: 'kova', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'miknatis', x: 790, y: 480, aci: 0, ayna: -1 },
      { tip: 'kova', x: 1020, y: 680, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1230, y: 800, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b65_giris', bitis: 'b65_bitis' }
  });

  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
