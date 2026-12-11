/* Mucit Feza — bölümler 76–80 (PLAN100.md, bolum76 ajanı). Çatı katı. Karışık: yeni + eski tiplerin birleşimleri; 80 = ara final.
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ. */
(function (global) {
  'use strict';
  var B = [];
  // Dikey destek direği ("buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // 76 — Demir mi, Tahta mı? İki top aynı anda yola çıkar: kırmızı tahta top (rampa → kova → çiçek), mavi demir top (mıknatıs onu zile çeker).
  B.push({
    no: 76, sure: 26, ad: 'Demir mi, Tahta mı?', konu: 'iki top: mıknatıs demir topu zile çeker, tahta top kovaya', hedefHepsi: true,
    sabit: [
      // sol: tahta top
      { tip: 'raf', x: 230, y: 250, aci: 0.12, ozellik: { w: 330 } },
      { tip: 'top', x: 110, y: 193 },
      { tip: 'raf', x: 415, y: 450, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 585, y: 506, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 700, y: 640, aci: 0, ozellik: { w: 160 } },
      direk(700, 650, 960),
      { tip: 'cicek', x: 880, y: 900, ozellik: { gerek: 3 } },
      // sağ: demir top
      { tip: 'raf', x: 1330, y: 300, aci: -0.15, ozellik: { w: 220 } },
      { tip: 'top', x: 1390, y: 248, ozellik: { metal: true } },
      { tip: 'zil', x: 1060, y: 560, ozellik: { zincir: 250 } },
      direk(910, 100, 480)
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'kova', adet: 1 }, { tip: 'miknatis', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 470, y: 470, aci: 0.32, ayna: 1 },
      { tip: 'kova', x: 700, y: 577, aci: 0, ayna: 1 },
      { tip: 'miknatis', x: 910, y: 540, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b76_giris', bitis: 'b76_bitis' }
  });

  // 77 — Kaybolan Top: top üst rafta sağa gider → (rampa) → (bant boşluğu kapatır) → raf ucunun altındaki (sihirli tüp, ağzı yukarı) topu yutar →
  //      sahnenin öbür ucunda, alt rafın altından asılı (ikinci tüp, ağzı aşağı) topu bırakır → sepet.
  B.push({
    no: 77, sure: 30, ad: 'Kaybolan Top', konu: 'rampa, bant, sihirli tüp çifti: top ışınlanır',
    sabit: [
      { tip: 'raf', x: 230, y: 200, aci: 0.2, ozellik: { w: 330 } },
      { tip: 'top', x: 130, y: 138 },
      { tip: 'raf', x: 415, y: 400, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 585, y: 456, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 745, y: 560, aci: 0, ozellik: { w: 210 } },
      direk(1010, 590, 960),
      { tip: 'raf', x: 1230, y: 560, aci: 0, ozellik: { w: 120 } },
      direk(1405, 740, 960),
      direk(710, 571, 700),
      { tip: 'sepet', x: 710, y: 945 }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'isinlayici', adet: 2 }],
    yuvalar: [
      { tip: 'rampa', x: 500, y: 400, aci: 0.32, ayna: 1 },
      { tip: 'bant', x: 1010, y: 560, aci: 0, ayna: 1 },
      { tip: 'isinlayici', x: 1405, y: 650, aci: 0, ayna: 1 },
      { tip: 'isinlayici', x: 710, y: 784, aci: 3.1416, ayna: 1 }
    ],
    sesler: { giris: 'b77_giris', bitis: 'b77_bitis' }
  });

  // 78 — Sırayla Yanan Işıklar (hedefHepsi: iki ampul): kırmızı top (rampa) yerdeki birinci ampulü yakar → ampul sağdaki kapıyı açar →
  //      kapıda bekleyen mavi top sola yuvarlanır → (bant boşluğu geçirir) → (huni) topu toplar, aşağı bırakır → ikinci (yerdeki) ampulün üstüne düşüp onu yakar.
  B.push({
    no: 78, sure: 34, ad: 'Sırayla Yanan Işıklar', konu: 'ampul kapıyı açar, ikinci top yola çıkar, huni, ikinci ampul', hedefHepsi: true,
    sabit: [
      // 1. aşama
      { tip: 'raf', x: 170, y: 230, aci: 0.18, ozellik: { w: 260 } },
      { tip: 'top', x: 100, y: 174 },
      { tip: 'raf', x: 415, y: 830, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 585, y: 886, aci: 1.5708, ozellik: { w: 44 } },
      direk(560, 925, 1000),
      { tip: 'ampul', x: 740, y: 908, ozellik: { acar: 1 } },
      // 2. aşama
      { tip: 'raf', x: 1050, y: 357, aci: 0, ozellik: { w: 100 } },
      direk(1260, 380, 960),
      { tip: 'raf', x: 1500, y: 298, aci: -0.25, ozellik: { w: 220 } },
      { tip: 'top', x: 1550, y: 241, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 1425, y: 226, ozellik: { kanal: 1, h: 160 } },
      direk(750, 560, 640),
      direk(965, 560, 640),
      { tip: 'ampul', x: 855, y: 780, ozellik: {} },
      direk(855, 872, 1000)
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'huni', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 500, y: 850, aci: 0.32, ayna: 1 },
      { tip: 'bant', x: 1260, y: 355, aci: 0, ayna: -1 },
      { tip: 'huni', x: 855, y: 520, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b78_giris', bitis: 'b78_bitis' }
  });

  // 79 — Balonlu Düğme: (pervane) balonu rafın altından yana üfler → balon yükselip tavandaki düğmeye basar → kapı açılır →
  //      kapıda bekleyen top kaşığa düşer → (fırlatıcı) topu uzağa atar → (kova) devrilir, su çiçeğe akar.
  B.push({
    no: 79, sure: 34, ad: 'Balonlu Düğme', konu: 'pervane, balon düğmeye basar, kapı açılır, fırlatıcı, kova',
    sabit: [
      { tip: 'raf', x: 200, y: 260, aci: 0.25, ozellik: { w: 250 } },
      { tip: 'top', x: 110, y: 193, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 310, y: 197, ozellik: { kanal: 1, h: 160 } },
      // balon düzeneği
      { tip: 'raf', x: 1330, y: 420, aci: 0, ozellik: { w: 200 } },
      { tip: 'balon', x: 1300, y: 500 },
      { tip: 'raf', x: 1120, y: 596, aci: 0, ozellik: { w: 130 } },
      { tip: 'dugme', x: 1480, y: 70, aci: 3.1416, ozellik: { kanal: 1 } },
      // kova + çiçek
      { tip: 'raf', x: 1060, y: 880, aci: 0, ozellik: { w: 150 } },
      direk(1060, 891, 960),
      { tip: 'cicek', x: 1210, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'firlatici', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 1120, y: 520, aci: 0, ayna: 1 },
      { tip: 'firlatici', x: 462, y: 939, aci: 0, ayna: 1 },
      { tip: 'kova', x: 1060, y: 819, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b79_giris', bitis: 'b79_bitis' }
  });

  // 80 — ARA FİNAL "Çatı Katı Gösterisi" (hedefHepsi: çiçek + zil + sepet). İki top, iki makine:
  //  SOL: kırmızı tahta top (rampa) → (kova) devrilir, su çiçeğe akar.
  //  SAĞ: mavi demir top yuvarlanır → (mıknatıs) onu zile çeker → zil çalar, top yere düşerken sabit sihirli tüpe girer →
  //       (öbür tüp) topu sahnenin sağ ucunda, rafın altından bırakır → sepet.
  B.push({
    no: 80, sure: 40, ad: 'Çatı Katı Gösterisi', konu: 'ara final: rampa+kova, mıknatıs+zil, sihirli tüp+sepet', hedefHepsi: true,
    sabit: [
      // sol: tahta top
      { tip: 'raf', x: 230, y: 250, aci: 0.12, ozellik: { w: 330 } },
      { tip: 'top', x: 110, y: 193 },
      { tip: 'raf', x: 415, y: 450, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 585, y: 506, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 700, y: 640, aci: 0, ozellik: { w: 160 } },
      direk(700, 650, 960),
      { tip: 'cicek', x: 880, y: 900, ozellik: { gerek: 3 } },
      // sağ: demir top
      { tip: 'raf', x: 1430, y: 300, aci: -0.15, ozellik: { w: 220 } },
      { tip: 'top', x: 1490, y: 248, ozellik: { metal: true } },
      { tip: 'zil', x: 1160, y: 560, ozellik: { zincir: 250 } },
      direk(1010, 100, 480),
      { tip: 'isinlayici', x: 1000, y: 916, aci: 0, ayna: 1 },
      // sağ uç: çıkış tüpü ve sepet
      { tip: 'raf', x: 1450, y: 640, aci: 0, ozellik: { w: 160 } },
      direk(1450, 651, 700),
      { tip: 'sepet', x: 1450, y: 945 }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'kova', adet: 1 }, { tip: 'miknatis', adet: 1 }, { tip: 'isinlayici', adet: 1 }, { tip: 'huni', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 470, y: 470, aci: 0.32, ayna: 1 },
      { tip: 'kova', x: 700, y: 577, aci: 0, ayna: 1 },
      { tip: 'miknatis', x: 1010, y: 540, aci: 0, ayna: 1 },
      { tip: 'isinlayici', x: 1450, y: 784, aci: 3.1416, ayna: 1 }
    ],
    sesler: { giris: 'b80_giris', bitis: 'b80_bitis' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
