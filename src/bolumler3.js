/* Mucit Feza — BÖLÜMLER 3 (bolum3 ajanı): 9 ve 10. Sözleşme: SPEC.md (2. TUR EKLERİ). */
(function (global) {
  'use strict';
  var L = global.BOLUMLER = global.BOLUMLER || [];
  // 9: SAĞDAN SOLA zincir (3 parça, iki fikir: üfleme + sekme). Top sağ üstteki rafta; pervane topu sola üfler →
  // top raftan düşer, huni yakalayıp dar ağzından bırakır → yerdeki yay topu sola-yukarı fırlatır → yüksek raftaki sepet.
  L.push({
    no: 9, ad: 'Üfle, Yakala, Zıplat', konu: 'üfleme + huni + sekme',
    gosterYuva: false, yapisma: 130, ipucuSonra: 1,
    sabit: [
      { tip: 'raf', x: 1330, y: 300, aci: 0, ozellik: { w: 300 } },
      { tip: 'top', x: 1300, y: 257 },
      { tip: 'raf', x: 600, y: 666, aci: 0, ozellik: { w: 220 } },
      { tip: 'sepet', x: 600, y: 600 },
      // yer işaretleri (6. tur): huninin oturacağı iki küçük tutamak, yayın oturacağı yerdeki tahta altlık
      { tip: 'raf', x: 895, y: 520, aci: 0, ozellik: { w: 44 } },
      { tip: 'raf', x: 1105, y: 520, aci: 0, ozellik: { w: 44 } },
      { tip: 'raf', x: 1000, y: 992, aci: 0, ozellik: { w: 150 } }
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'huni', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 1440, y: 214, aci: 0, ayna: -1 },
      { tip: 'huni', x: 1000, y: 500, aci: 0, ayna: 1 },
      { tip: 'yay', x: 1000, y: 965, aci: -0.2, ayna: 1 }
    ],
    sesler: { giris: 'b9_giris', ogret: 'b9_ogret', ipucu: 'b9_ipucu', bitis: 'b9_bitis' }
  });
  // FİNAL "büyük makine": pervane topu iter → rampa → (Feza'nın rampası) → top kovaya düşer → kova devrilir:
  // su çiçeğe akar (çiçek açar), top aşağı düşer → (Feza'nın yayı) → zile çarpar (zil çalar) → sepete düşer.
  // Feza'nın 3 parçası: pervane (makineyi başlatır), rampa (boşluğu kapatır), yay (topu zile fırlatır).
  // hedefHepsi: zil + çiçek + sepet HEPSİ gerekir (sıra: çiçek → zil → sepet; sepet hep en son).
  L.push({
    no: 10, ad: 'Büyük Makine', konu: 'zincirleme makine (final)',
    gosterYuva: false, yapisma: 130, ipucuSonra: 1, hedefHepsi: true, sure: 14,
    sabit: [
      { tip: 'raf', x: 170, y: 225, aci: 0, ozellik: { w: 260 } },
      { tip: 'top', x: 200, y: 182, ozellik: { renk: '#f2b52c' } }, // ara final: altın top
      { tip: 'rampa', x: 430, y: 270, aci: 0.32, ayna: 1 },
      { tip: 'raf', x: 830, y: 551, aci: 0, ozellik: { w: 90 } },
      { tip: 'kova', x: 905, y: 490, aci: 0, ayna: 1 },
      { tip: 'cicek', x: 1110, y: 900 },
      { tip: 'zil', x: 1320, y: 380, ozellik: { zincir: 240 } },
      { tip: 'sepet', x: 1380, y: 945 },
      { tip: 'raf', x: 990, y: 992, aci: 0, ozellik: { w: 150 } } // yer işareti (6. tur): yayın oturacağı yerdeki tahta altlık
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 90, y: 139, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 680, y: 420, aci: 0.32, ayna: 1 },
      { tip: 'yay', x: 990, y: 965, aci: 0.05, ayna: 1 }
    ],
    sesler: { giris: 'b10_giris', ogret: 'b10_ogret', ipucu: 'b10_ipucu', bitis: 'b10_bitis' }
  });
})(window);
