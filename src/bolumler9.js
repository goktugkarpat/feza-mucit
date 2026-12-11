/* Mucit Feza — bölümler 21–25 (PLAN50.md, bolum21 ajanı). Sahne 1600×1000, sol alt köşe (x<270, y>690) boş. */
(function (global) {
  'use strict';
  var B = global.BOLUMLER = global.BOLUMLER || [];
  function bolum(o) { B.push(o); }

  // 21 — Araba Dominosu: araba kendiliğinden iner → (rampa) → yoldaki dominolara çarpar → (iki domino eksik) →
  // son domino rafın ucundan devrilip asılı zili çalar.
  bolum({
    no: 21, ad: 'Araba Dominosu', konu: 'araba + domino dizisi + zil',
    sabit: [
      { tip: 'raf', x: 210, y: 450, aci: 0.22, ozellik: { w: 300 } },
      { tip: 'araba', x: 130, y: 382, aci: 0.22 },
      { tip: 'raf', x: 850, y: 620, aci: 0, ozellik: { w: 420 } },
      { tip: 'domino', x: 680, y: 554 },
      { tip: 'domino', x: 960, y: 554 },
      { tip: 'domino', x: 1030, y: 554 },
      { tip: 'raf', x: 945, y: 430, aci: 0, ozellik: { w: 530 } }, // tavan kirişi: yukarıdan bir şey düşüp dominoya/zile değmesin
      { tip: 'zil', x: 1125, y: 540, ozellik: { zincir: 37 } },
      // yuva işaretleri: rampanın iki askısı
      { tip: 'raf', x: 420, y: 530, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 590, y: 580, aci: 1.5708, ozellik: { w: 44 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'domino', adet: 2 }],
    yuvalar: [
      { tip: 'rampa', x: 500, y: 545, aci: 0.32, ayna: 1 },
      { tip: 'domino', x: 800, y: 554, aci: 0, ayna: 1 },
      { tip: 'domino', x: 880, y: 554, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b21_giris', bitis: 'b21_bitis' }
  });

  // 22 — Çukur: top eğik tahtadan iner, kısa rafa geçer; rafların arasında derin bir çukur var →
  // (sandık çukuru doldurur, köprü olur) → top ikinci rafın ucundan düşer → (rampa) → sepete kayar.
  bolum({
    no: 22, ad: 'Çukur', konu: 'sandıkla köprü kurma', sure: 14,
    sabit: [
      { tip: 'rampa', x: 330, y: 280, aci: 0.32, ayna: 1, ozellik: { w: 420 } },
      { tip: 'top', x: 192, y: 187 },
      { tip: 'raf', x: 612, y: 361, aci: 0, ozellik: { w: 175 } },
      { tip: 'raf', x: 895, y: 361, aci: 0, ozellik: { w: 150 } },
      // çukurun iki duvarı ve tabanı
      { tip: 'raf', x: 689, y: 395, aci: 1.5708, ozellik: { w: 90 } },
      { tip: 'raf', x: 831, y: 395, aci: 1.5708, ozellik: { w: 90 } },
      { tip: 'raf', x: 760, y: 451, aci: 0, ozellik: { w: 150 } },
      { tip: 'raf', x: 1520, y: 700, aci: 1.5708, ozellik: { w: 520 } }, // arka duvar
      { tip: 'sepet', x: 1390, y: 945 },
      // yuva işareti: rampanın iki askısı (ikinci rafın ucunun altında)
      { tip: 'raf', x: 945, y: 548, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 1175, y: 632, aci: 1.5708, ozellik: { w: 44 } }
    ],
    tepsi: [{ tip: 'kutu', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'kutu', x: 760, y: 395, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1060, y: 560, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b22_giris', bitis: 'b22_bitis' }
  });

  // 23 — Balon ve Kova: balon yukarı süzülür, tavandan sarkan askıdaki kovaya çarpar → (kova) → kova devrilir,
  // su (rampa) → rampadan kayıp çiçeğe akar.
  bolum({
    no: 23, ad: 'Balon ve Kova', konu: 'balon kovayı devirir, su çiçeğe akar', sure: 10,
    sabit: [
      { tip: 'balon', x: 500, y: 890, ozellik: { renk: '#3f8fd8', ip: 16 } },
      { tip: 'raf', x: 500, y: 210, aci: 1.5708, ozellik: { w: 420 } },
      { tip: 'cicek', x: 1010, y: 900, ozellik: { gerek: 3 } },
      // rampanın askıları
      { tip: 'raf', x: 640, y: 691, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 900, y: 777, aci: 1.5708, ozellik: { w: 44 } }
    ],
    tepsi: [{ tip: 'kova', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'kova', x: 500, y: 520, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 770, y: 700, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b23_giris', bitis: 'b23_bitis' }
  });

  // 24 — Yıldız Yolu: top sağ üstteki rampadan iner → (yürüyen bant sola taşır) → bandın ucundan düşer →
  // (yay topu yukarı fırlatır) → tavandaki ters yıldız kavanozuna girer.
  bolum({
    no: 24, ad: 'Yıldız Yolu', konu: 'bant + yay ile yukarı fırlatma', sure: 12,
    sabit: [
      { tip: 'rampa', x: 1400, y: 230, aci: 0.32, ayna: -1 },
      { tip: 'top', x: 1481, y: 157 },
      { tip: 'yildiz_kavanoz', x: 584, y: 430, ozellik: { ters: true } },
      // askılar: bandın iki ayağı, yayın altlığı
      { tip: 'raf', x: 920, y: 575, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 1160, y: 575, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 460, y: 992, aci: 0, ozellik: { w: 150 } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 1040, y: 520, aci: 0, ayna: -1 },
      { tip: 'yay', x: 460, y: 965, aci: 0.3, ayna: 1 }
    ],
    sesler: { giris: 'b24_giris', bitis: 'b24_bitis' }
  });

  // 25 — Mancınık: ağır top sağ üstteki rampadan iner → (rampa) → tahterevallinin yüksek ucuna düşer →
  // öbür uçtaki sandık yukarı fırlar → asılı zile çarpar.
  bolum({
    no: 25, ad: 'Mancınık', konu: 'tahterevalli ile sandık fırlatma', sure: 12,
    sabit: [
      { tip: 'rampa', x: 1400, y: 200, aci: 0.32, ayna: -1 },
      { tip: 'top', x: 1477, y: 115, ozellik: { r: 44, yogunluk: 6 } },
      { tip: 'raf', x: 370, y: 880, aci: 1.5708, ozellik: { w: 240 } },
      { tip: 'kutu', x: 425, y: 924, aci: -0.4, ozellik: { w: 80, yogunluk: 0.5 } },
      { tip: 'zil', x: 470, y: 680, ozellik: { zincir: 600 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'kaldirac', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 1170, y: 480, aci: 0.32, ayna: -1 },
      { tip: 'kaldirac', x: 560, y: 930, aci: -0.42, ayna: 1 }
    ],
    sesler: { giris: 'b25_giris', bitis: 'b25_bitis' }
  });
})(window);
