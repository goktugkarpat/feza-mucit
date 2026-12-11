/* Mucit Feza — bölümler 96–100 (PLAN100.md, bolum96 ajanı). Altın mucit salonu. 96–99: 4 parça + 1 şaşırtmaca; 100 = EN BÜYÜK FİNAL.
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ. */
(function (global) {
  'use strict';
  var B = [];
  // Dikey destek direği ("buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // 96 — Işıklı Kapı: kırmızı top (bant, rampa) sola yuvarlanıp ampule vurur → ampul yanınca kırmızı daireli kapı açılır →
  //      kapının ardında bekleyen mavi top yuvarlanır (rampa) → kova devrilir, su çiçeğe akar. Şaşırtmaca: kutu.
  B.push({
    no: 96, sure: 26, ad: 'Işıklı Kapı', konu: 'ampul kapıyı açar: iki top, iki hedef', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 230, y: 250, aci: 0.18, ozellik: { w: 330 } },
      { tip: 'top', x: 130, y: 188 },
      direk(560, 314, 440),
      { tip: 'raf', x: 810, y: 287, aci: 0.06, ozellik: { w: 220 } },
      direk(1040, 425, 520),
      { tip: 'raf', x: 760, y: 700, aci: -0.05, ozellik: { w: 300 } },
      { tip: 'ampul', x: 680, y: 604, ozellik: { acar: 1 } },
      { tip: 'raf', x: 1380, y: 560, aci: -0.12, ozellik: { w: 360 } },
      { tip: 'top', x: 1450, y: 509, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 1215, y: 459, ozellik: { kanal: 1, h: 220 } },
      direk(1060, 770, 960),
      { tip: 'raf', x: 860, y: 870, aci: -0.1, ozellik: { w: 320 } },
      { tip: 'cicek', x: 640, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 2 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 560, y: 289, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1040, y: 400, aci: 0.32, ayna: -1 },
      { tip: 'rampa', x: 1060, y: 740, aci: 0.32, ayna: -1 },
      { tip: 'kova', x: 770, y: 818, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b96_giris', bitis: 'b96_bitis' }
  });

  // 97 — Yukarı Çıkan Top: top asansörde yukarı çıkar, eğilince rafa yuvarlanır → (sihirli tüp) ışınlanır, sahnenin öbür ucundan çıkar →
  //      (yürüyen bant) → (rampa) → sepet. İki sihirli tüp (aynı çift). Şaşırtmaca: kaldıraç.
  B.push({
    no: 97, sure: 34, ad: 'Sihirli Tüp', konu: 'asansör topu çıkarır, sihirli tüp uzağa ışınlar',
    sabit: [
      { tip: 'asansor', x: 400, y: 830, ozellik: { yol: 470, w: 200, egim: 0.45 } },
      { tip: 'top', x: 400, y: 786 },
      { tip: 'raf', x: 710, y: 419, aci: 0.08, ozellik: { w: 430 } },
      { tip: 'raf', x: 945, y: 390, aci: 1.5708, ozellik: { w: 130 } },
      direk(860, 470, 540),
      { tip: 'raf', x: 1330, y: 745, aci: -0.08, ozellik: { w: 260 } },
      direk(1510, 790, 960),
      direk(1060, 785, 960),
      direk(770, 830, 960),
      { tip: 'sepet', x: 490, y: 945 }
    ],
    tepsi: [{ tip: 'isinlayici', adet: 2 }, { tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'isinlayici', x: 820, y: 385, aci: -1.5708, ayna: 1 },
      { tip: 'isinlayici', x: 1470, y: 692, aci: -1.5708, ayna: 1 },
      { tip: 'bant', x: 1060, y: 763, aci: 0, ayna: -1 },
      { tip: 'rampa', x: 770, y: 800, aci: 0.32, ayna: -1 }
    ],
    sesler: { giris: 'b97_giris', bitis: 'b97_bitis' }
  });

  // 98 — Mıknatıs ve Yay: İki top. Kırmızı top (bant, rampa) geri yuvarlanıp yaya düşer, yay zıplatıp zile çarptırır.
  //      Mavi DEMİR top düz rafta durur: mıknatıs onu çeker, boşluktan geçip asılı ampule değer. Şaşırtmaca: kutu.
  B.push({
    no: 98, sure: 26, ad: 'Mıknatıs', konu: 'mıknatıs demir topu çeker; yay zili çaldırır', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 230, y: 250, aci: 0.18, ozellik: { w: 330 } },
      { tip: 'top', x: 130, y: 188 },
      direk(560, 314, 440),
      { tip: 'raf', x: 810, y: 287, aci: 0.06, ozellik: { w: 220 } },
      direk(1040, 425, 520),
      { tip: 'raf', x: 745, y: 790, aci: 0, ozellik: { w: 150 } },
      { tip: 'zil', x: 745, y: 440, ozellik: { zincir: 30 } },
      { tip: 'raf', x: 1050, y: 820, aci: 0, ozellik: { w: 340 } },
      { tip: 'top', x: 1180, y: 777, ozellik: { metal: true, renk: '#7aa3c8' } },
      { tip: 'raf', x: 1440, y: 820, aci: 0, ozellik: { w: 240 } },
      { tip: 'ampul', x: 1320, y: 770, ozellik: { asili: true } },
      direk(1440, 850, 960)
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'yay', adet: 1 }, { tip: 'miknatis', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 560, y: 289, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1040, y: 400, aci: 0.32, ayna: -1 },
      { tip: 'yay', x: 745, y: 744, aci: 0, ayna: 1 },
      { tip: 'miknatis', x: 1480, y: 770, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b98_giris', bitis: 'b98_bitis' }
  });

  // 99 — Balon Düğmesi: sağ altta balon rafın altında sıkışmış → (pervane) balonu yana üfler → balon yükselip tavandaki düğmeye basar →
  //      kırmızı daireli kapı açılır → kapıda bekleyen top (bant) → (rampa) → (fırlatıcı) topu sahnenin öbür ucuna fırlatır → sepet. Şaşırtmaca: kaldıraç.
  B.push({
    no: 99, sure: 36, ad: 'Düğmeye Basan Balon', konu: 'balon düğmeye basar, kapı açılır, fırlatıcı topu uçurur',
    sabit: [
      { tip: 'raf', x: 180, y: 250, aci: 0.18, ozellik: { w: 230 } },
      { tip: 'top', x: 130, y: 198 },
      direk(450, 305, 440),
      { tip: 'raf', x: 690, y: 279, aci: 0.1, ozellik: { w: 160 } },
      { tip: 'kapi', x: 757, y: 165, ozellik: { kanal: 1, h: 220 } },
      direk(900, 505, 700),
      { tip: 'raf', x: 1180, y: 693, aci: 0, ozellik: { w: 210 } },
      { tip: 'raf', x: 510, y: 586, aci: 0, ozellik: { w: 200 } },
      { tip: 'sepet', x: 510, y: 520 },
      { tip: 'raf', x: 520, y: 830, aci: 0, ozellik: { w: 240 } },
      { tip: 'balon', x: 520, y: 925 },
      { tip: 'raf', x: 290, y: 700, aci: 1.5708, ozellik: { w: 520 } },
      { tip: 'raf', x: 350, y: 395, aci: 0, ozellik: { w: 170 } },
      { tip: 'dugme', x: 350, y: 418, aci: 3.1416, ozellik: { kanal: 1 } },
      direk(770, 940, 960)
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'firlatici', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 770, y: 910, aci: 0, ayna: -1 },
      { tip: 'bant', x: 450, y: 280, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 900, y: 480, aci: 0.32, ayna: 1 },
      { tip: 'firlatici', x: 1180, y: 621, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b99_giris', bitis: 'b99_bitis' }
  });

  // 100 — EN BÜYÜK FİNAL "Altın Salon" (hedefHepsi: zil + ampul + yıldız kavanozu + sepet). Dört makine, altı parça:
  //  SOL ÜST (kırmızı top): kırmızı daireli kapıda bekler → ampul yanınca açılır → (bant) → (rampa) → fırlatıcı topu sola uçurur → asılı zil.
  //  SAĞ ALT (demir top): düz rafta durur → (mıknatıs) çeker, boşluktan geçip asılı ampule değer (ampul KIRMIZI kapıyı açar), sonra kavanoza düşer.
  //  SOL ALT: balon rafın altında sıkışmış → (pervane) yana üfler → balon yükselip düğmeye basar → mavi kare kapı açılır.
  //  ORTA (mavi top): mavi kapıda bekler → açılınca (sihirli tüp) ışınlanır, sağ üstten çıkıp düşer → sepet. Şaşırtmaca: kutu.
  B.push({
    no: 100, sure: 40, ad: 'Altın Salon', konu: 'büyük final: dört makine, altı parça, dört hedef', hedefHepsi: true,
    sabit: [
      // sol üst: kırmızı top, kapı 1
      { tip: 'raf', x: 180, y: 250, aci: 0.18, ozellik: { w: 230 } },
      { tip: 'top', x: 130, y: 198 },
      direk(450, 305, 440),
      { tip: 'raf', x: 690, y: 279, aci: 0.1, ozellik: { w: 160 } },
      { tip: 'kapi', x: 757, y: 165, ozellik: { kanal: 1, h: 220 } },
      direk(900, 505, 560),
      { tip: 'raf', x: 1180, y: 693, aci: 0, ozellik: { w: 210 } },
      { tip: 'firlatici', x: 1180, y: 621, aci: 0, ayna: -1 },
      { tip: 'zil', x: 655, y: 395, ozellik: { zincir: 30 } },
      // sağ alt: demir top, ampul, kavanoz
      { tip: 'raf', x: 1050, y: 820, aci: 0, ozellik: { w: 340 } },
      { tip: 'top', x: 1180, y: 777, ozellik: { metal: true, renk: '#7aa3c8' } },
      { tip: 'raf', x: 1440, y: 820, aci: 0, ozellik: { w: 240 } },
      { tip: 'ampul', x: 1320, y: 770, ozellik: { asili: true, acar: 1 } },
      { tip: 'yildiz_kavanoz', x: 1290, y: 920 },
      direk(1440, 850, 960),
      // sol alt: balon, düğme
      { tip: 'raf', x: 290, y: 700, aci: 1.5708, ozellik: { w: 520 } },
      { tip: 'raf', x: 520, y: 830, aci: 0, ozellik: { w: 240 } },
      { tip: 'balon', x: 520, y: 925 },
      { tip: 'raf', x: 350, y: 395, aci: 0, ozellik: { w: 170 } },
      { tip: 'dugme', x: 350, y: 418, aci: 3.1416, ozellik: { kanal: 2 } },
      direk(770, 940, 960),
      // orta: mavi top, kapı 2, sihirli tüp → sepet
      { tip: 'raf', x: 690, y: 650, aci: 0.14, ozellik: { w: 260 } },
      { tip: 'top', x: 600, y: 594, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 805, y: 605, ozellik: { kanal: 2, h: 100 } },
      { tip: 'raf', x: 1450, y: 611, aci: 0, ozellik: { w: 200 } },
      { tip: 'sepet', x: 1450, y: 545 }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'miknatis', adet: 1 }, { tip: 'pervane', adet: 1 }, { tip: 'isinlayici', adet: 2 }, { tip: 'kutu', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 450, y: 280, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 900, y: 480, aci: 0.32, ayna: 1 },
      { tip: 'miknatis', x: 1480, y: 770, aci: 0, ayna: -1 },
      { tip: 'pervane', x: 770, y: 910, aci: 0, ayna: -1 },
      { tip: 'isinlayici', x: 835, y: 625, aci: -1.5708, ayna: 1 },
      { tip: 'isinlayici', x: 1450, y: 150, aci: 3.1416, ayna: 1 }
    ],
    sesler: { giris: 'b100_giris', bitis: 'b100_bitis' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
