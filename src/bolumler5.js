/* Mucit Feza — BÖLÜMLER 13–14 (bolum5 ajanı). Sözleşme: SPEC.md (3. TUR EKLERİ).
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. */
(function (global) {
  'use strict';
  var L = global.BOLUMLER = global.BOLUMLER || [];
  var T = (global.PARCA && global.PARCA.TIPLER) || {};
  var KAVANOZ = T.yildiz_kavanoz ? 'yildiz_kavanoz' : 'sepet';

  // 13 — Balon: makine YUKARI çalışır. Balon yerden süzülür; tahtaların ALTINDAN kayarak sağa-yukarı
  // ilerler ve tavandaki zili çalar. Ters merdivenin iki basamağı kopuk: Feza iki rampayı koyar.
  L.push({
    no: 13, ad: 'Balon', konu: 'yukarı süzülme',
    gosterYuva: false, yapisma: 120, ipucuSonra: 2, sure: 10,
    sabit: [
      { tip: 'balon', x: 440, y: 900, ozellik: { renk: '#e8452c' } },
      { tip: 'rampa', x: 400, y: 765, aci: 0.5, ayna: -1 }, // ilk basamak: balonun yolu buradan başlar, merdiven gözle belli
      { tip: 'rampa', x: 920, y: 440, aci: 0.5, ayna: -1 },
      { tip: 'zil', x: 1450, y: 50, ozellik: { zincir: 0 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 2 }],
    yuvalar: [
      { tip: 'rampa', x: 670, y: 620, aci: 0.5, ayna: -1 },
      { tip: 'rampa', x: 1200, y: 270, aci: 0.5, ayna: -1 }
    ],
    sesler: { giris: 'b13_giris', ogret: 'b13_ogret', ipucu: 'b13_ipucu', bitis: 'b13_bitis' }
  });

  // 14 — İki Yol: iki top aynı anda iki ayrı yoldan iki hedefe. Soldaki yolun kopuk yerine rampa,
  // sağdaki topun düştüğü yere huni. hedefHepsi: sepet + yıldız kavanozu.
  L.push({
    no: 14, ad: 'İki Yol', konu: 'iki yol aynı anda',
    gosterYuva: false, yapisma: 120, ipucuSonra: 2, hedefHepsi: true, sure: 10,
    sabit: [
      { tip: 'rampa', x: 340, y: 320, aci: 0.32, ayna: 1, ozellik: { w: 200 } },
      { tip: 'top', x: 270, y: 265, ozellik: { renk: '#e2574c' } },
      { tip: 'raf', x: 830, y: 716, aci: 0, ozellik: { w: 220 } },
      { tip: 'sepet', x: 830, y: 650 },
      { tip: 'rampa', x: 1300, y: 320, aci: 0.32, ayna: -1, ozellik: { w: 200 } },
      { tip: 'top', x: 1370, y: 265, ozellik: { renk: '#4f8fd6' } },
      { tip: KAVANOZ, x: 1200, y: KAVANOZ === 'sepet' ? 945 : 920 }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'huni', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 575, y: 450, aci: 0.32, ayna: 1 },
      { tip: 'huni', x: 1200, y: 600, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b14_giris', ogret: 'b14_ogret', ipucu: 'b14_ipucu', bitis: 'b14_bitis' }
  });
})(window);
