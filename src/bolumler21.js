/* Mucit Feza — bölümler 81–85 (PLAN100.md, bolum81 ajanı). Kış atölyesi. Yeni tipler birleşimi: düğme+kapı, fırlatıcı+asansör+ampul, tüp+mıknatıs...
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ. */
(function (global) {
  'use strict';
  var B = [];
  global.BOLUMLER = global.BOLUMLER || [];
  // Dikey destek direği ("buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // 81 — Düğme ve Kapı: kırmızı top yamaçtan iner → (rampa) → kopuk yerdeki boşluğa (düğme) basar, kapı açılır →
  //      kapının ardında bekleyen mavi top yuvarlanır → rafın ucunda (rampa) → sepete. İki top, bir düğme.
  B.push({
    no: 81, sure: 26, ad: 'Düğme ve Kapı', konu: 'kırmızı top düğmeye basar, mavi topun kapısı açılır',
    sabit: [
      { tip: 'raf', x: 330, y: 160, aci: 0.18, ozellik: { w: 360 } },
      { tip: 'top', x: 210, y: 70 },
      { tip: 'raf', x: 790, y: 372, aci: 0.18, ozellik: { w: 180 } },
      { tip: 'raf', x: 1146, y: 372, aci: -0.18, ozellik: { w: 180 } },
      direk(1245, 290, 360),
      { tip: 'raf', x: 1260, y: 514, aci: 0.2, ozellik: { w: 480 } },
      direk(1572, 480, 760),
      { tip: 'top', x: 1150, y: 440, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 1300, y: 451, ozellik: { h: 120, kanal: 1 } },
      { tip: 'sepet', x: 1190, y: 905 }
    ],
    tepsi: [{ tip: 'dugme', adet: 1 }, { tip: 'rampa', adet: 2 }],
    yuvalar: [
      { tip: 'rampa', x: 643, y: 280, aci: 0.32, ayna: 1 },
      { tip: 'dugme', x: 968, y: 392, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1440, y: 700, aci: 0.22, ayna: -1 }
    ],
    sesler: { giris: 'b81_giris', bitis: 'b81_bitis' }
  });

  // 82 — Asansör ve Mancınık: top asansörün üstünde bekler; asansör aşağı iner, uçta yatar ve topu döker → (rampa) → (fırlatıcı) topu
  //      yüksek duvarın ÜSTÜNDEN aşırır → ötedeki ampule çarpar, ampul yanar.
  B.push({
    no: 82, sure: 30, ad: 'Asansör ve Mancınık', konu: 'asansör topu indirir, fırlatıcı ampule vurur, ampul kapıyı açar, araba zili çalar', hedefHepsi: true,
    sabit: [
      { tip: 'asansor', x: 400, y: 300, ayna: -1, ozellik: { yon: 'dikey', yol: 340, egim: 0.4 } },
      { tip: 'top', x: 360, y: 256 },
      direk(1140, 840, 1000),
      { tip: 'ampul', x: 1450, y: 790, ozellik: { asili: true, acar: 1 } },
      { tip: 'raf', x: 1180, y: 340, aci: -0.2, ozellik: { w: 440 } },
      { tip: 'kapi', x: 1230, y: 254, ozellik: { h: 130, kanal: 1 } },
      { tip: 'araba', x: 1330, y: 235 },
      { tip: 'raf', x: 640, y: 430, aci: 0, ozellik: { w: 160 } },
      { tip: 'zil', x: 640, y: 520, ozellik: { zincir: 0 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 2 }, { tip: 'firlatici', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 620, y: 850, aci: 0.3, ayna: 1 },
      { tip: 'firlatici', x: 875, y: 939, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 860, y: 540, aci: 0.3, ayna: -1 }
    ],
    sesler: { giris: 'b82_giris', bitis: 'b82_bitis' }
  });

  // 83 — Sihirli Tüp: top yamaçtan iner → (rampa) → kısa rafta kayar → (ikinci rampa) → huniden sağdaki tüpe girer →
  //      (ikinci tüp) sol altta YUKARI fırlar → asılı ampule çarpar, ampul yanar.
  B.push({
    no: 83, sure: 26, ad: 'Sihirli Tüp', konu: 'tüp topu sağdan sola ışınlar, aşağıdan yukarı fırlatır, ampul yanar',
    sabit: [
      { tip: 'raf', x: 230, y: 160, aci: 0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 130, y: 80 },
      { tip: 'raf', x: 790, y: 430, aci: 0.15, ozellik: { w: 240 } },
      { tip: 'raf', x: 1320, y: 870, aci: 0, ozellik: { w: 200 } },
      { tip: 'isinlayici', x: 1320, y: 775, aci: 0, ozellik: { cift: 1 } },
      { tip: 'huni', x: 1320, y: 700 },
      { tip: 'raf', x: 700, y: 900, aci: 0, ozellik: { w: 200 } },
      { tip: 'ampul', x: 790, y: 650, ozellik: { asili: true } }
    ],
    tepsi: [{ tip: 'rampa', adet: 2 }, { tip: 'isinlayici', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 520, y: 290, aci: 0.32, ayna: 1 },
      { tip: 'rampa', x: 1040, y: 560, aci: 0.32, ayna: 1 },
      { tip: 'isinlayici', x: 700, y: 805, aci: 0.25, ayna: 1 }
    ],
    sesler: { giris: 'b83_giris', bitis: 'b83_bitis' }
  });

  // 84 — Balonlu Düğme: balon üstündeki rafın altına sıkışmış → (pervane) balonu yana üfler → balon rafın ucundan çıkıp tavandaki düğmeye basar →
  //      kapı açılır → mavi top yamaçtan iner → (rampa) → (rampa) kayarak sepete.
  B.push({
    no: 84, sure: 30, ad: 'Balonlu Düğme', konu: 'pervane balonu düğmenin altına taşır, kapı açılır',
    sabit: [
      { tip: 'raf', x: 1180, y: 300, aci: 0, ozellik: { w: 240 } },
      { tip: 'balon', x: 1110, y: 420 },
      { tip: 'raf', x: 950, y: 440, aci: 0, ozellik: { w: 130 } },
      { tip: 'dugme', x: 1420, y: 40, aci: 3.1416, ozellik: { kanal: 1 } },
      direk(1530, 10, 260),
      { tip: 'raf', x: 300, y: 300, aci: 0.15, ozellik: { w: 440 } },
      { tip: 'top', x: 190, y: 220, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 330, y: 238, ozellik: { h: 110, kanal: 1 } },
      { tip: 'sepet', x: 690, y: 905 }
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'rampa', adet: 2 }],
    yuvalar: [
      { tip: 'pervane', x: 950, y: 365, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 650, y: 440, aci: 0.32, ayna: 1 },
      { tip: 'rampa', x: 900, y: 650, aci: 0.4, ayna: -1 }
    ],
    sesler: { giris: 'b84_giris', bitis: 'b84_bitis' }
  });

  // 85 — Işık Zinciri: kırmızı top yamaçtan iner → (rampa) → (yay) topu zıplatır → asılı ampule çarpar, ampul yanar → kapı açılır →
  //      mavi top yuvarlanıp üstteki tüpe girer → (sihirli tüp) alttaki ağızdan çıkıp sepete düşer. Ampul ve sepet birlikte.
  B.push({
    no: 85, sure: 34, ad: 'Işık Zinciri', konu: 'ampul kapıyı açar, tüp mavi topu aşağı ışınlar', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 260, y: 200, aci: 0.15, ozellik: { w: 340 } },
      { tip: 'top', x: 140, y: 130 },
      { tip: 'ampul', x: 1000, y: 500, ozellik: { asili: true, acar: 1 } },
      { tip: 'raf', x: 1415, y: 260, aci: -0.15, ozellik: { w: 330 } },
      { tip: 'top', x: 1500, y: 190, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 1400, y: 196, ozellik: { h: 110, kanal: 1 } },
      { tip: 'raf', x: 1190, y: 485, aci: 0, ozellik: { w: 200 } },
      { tip: 'isinlayici', x: 1190, y: 400, aci: 0, ozellik: { cift: 1 } },
      { tip: 'raf', x: 400, y: 600, aci: 0, ozellik: { w: 200 } },
      { tip: 'sepet', x: 400, y: 905 }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'yay', adet: 1 }, { tip: 'isinlayici', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 580, y: 330, aci: 0.32, ayna: 1 },
      { tip: 'yay', x: 990, y: 965, aci: -0.1, ayna: 1 },
      { tip: 'isinlayici', x: 400, y: 700, aci: 3.1416, ayna: 1 }
    ],
    sesler: { giris: 'b85_giris', bitis: 'b85_bitis' }
  });

  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
