/* Mucit Feza — bölümler 86–90 (PLAN100.md, bolum86 ajanı). Kış atölyesi. 3–4 parça + tepside 1 şaşırtmaca; 90 = ara final.
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ. */
(function (global) {
  'use strict';
  var B = [];
  // Dikey destek direği ("buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // 86 — Kar Tüneli: top sol üstten iner → (bant boşluğu geçirir) → sabit sihirli tüpe girer, ışınlanır →
  //      (öteki tüp) sağ altta aşağı doğru çıkar → (rampa) sepete. Şaşırtmaca: yay.
  B.push({
    no: 86, sure: 22, ad: 'Kar Tüneli', konu: 'sihirli tüp topu sahnenin öbür ucuna ışınlar',
    sabit: [
      { tip: 'raf', x: 200, y: 250, aci: 0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 100, y: 195 },
      direk(520, 330, 560),
      { tip: 'isinlayici', x: 690, y: 253, aci: -1.5708, ozellik: { cift: 1 } },
      direk(740, 330, 600),
      direk(1150, 40, 516),
      { tip: 'sepet', x: 1420, y: 945 }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'isinlayici', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 520, y: 300, aci: 0, ayna: 1 },
      { tip: 'isinlayici', x: 1150, y: 600, aci: 3.1416, ayna: 1 },
      { tip: 'rampa', x: 1150, y: 820, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b86_giris', bitis: 'b86_bitis' }
  });

  // 87 — Buz Kapısı: kırmızı top soldan iner, çukura düşer → (düğme) basılır → buz kapı açılır → mavi top sağ rafta serbest kalır,
  //      sola yuvarlanır → (rampa) → (ikinci rampa) zikzak → sepet. Şaşırtmaca: yay. (düğmeye basan top, öteki topu salıverir)
  B.push({
    no: 87, sure: 40, ad: 'Buz Kapısı', konu: 'düğme kapıyı açar, mavi top serbest kalır',
    sabit: [
      { tip: 'raf', x: 200, y: 250, aci: 0.2, ozellik: { w: 300 } },
      { tip: 'top', x: 100, y: 195 },
      direk(340, 800, 1000),
      direk(620, 800, 1000),
      { tip: 'raf', x: 1300, y: 380, aci: -0.14, ozellik: { w: 400 } },
      { tip: 'top', x: 1290, y: 330, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 1185, y: 270, ozellik: { kanal: 1 } },
      { tip: 'sepet', x: 925, y: 945 }
    ],
    tepsi: [{ tip: 'dugme', adet: 1 }, { tip: 'rampa', adet: 2 }],
    yuvalar: [
      { tip: 'dugme', x: 480, y: 988, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1010, y: 600, aci: 0.32, ayna: -1 },
      { tip: 'rampa', x: 760, y: 790, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b87_giris', bitis: 'b87_bitis' }
  });

  // 88 — Kar Asansörü: asansör topu yukarı taşır, tepede yatıp topu rafa döker → (bant boşluğu geçirir) → (rampa) →
  //      raftaki (kova) devrilir, su akar, çiçek açar. Şaşırtmaca: yay.
  B.push({
    no: 88, sure: 40, ad: 'Kar Asansörü', konu: 'asansör topu yukarı taşır; bant, rampa, kova',
    sabit: [
      { tip: 'asansor', x: 300, y: 720, ayna: 1, ozellik: { yol: 350, egim: 0.4 } },
      { tip: 'top', x: 300, y: 676 },
      { tip: 'raf', x: 520, y: 450, aci: 0.06, ozellik: { w: 200 } },
      { tip: 'raf', x: 1250, y: 706, aci: 0, ozellik: { w: 200 } },
      { tip: 'cicek', x: 1450, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 780, y: 480, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1007, y: 644, aci: 0.32, ayna: 1 },
      { tip: 'kova', x: 1250, y: 645, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b88_giris', bitis: 'b88_bitis' }
  });

  // 89 — Mıknatıs Köprüsü: çelik top soldan iner, çukura düşecekti → (mıknatıs) topu çekip karşı rafa taşır → raf biter →
  //      (bant boşluğu geçirir) → (yay) topu yukarı fırlatır → yüksekteki yıldız kavanozuna girer. Şaşırtmaca: fırlatıcı.
  B.push({
    no: 89, sure: 40, ad: 'Mıknatıs', konu: 'mıknatıs topu çeker; bant, yay',
    sabit: [
      { tip: 'raf', x: 200, y: 250, aci: 0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 100, y: 195, ozellik: { metal: true } },
      direk(760, 330, 600),
      { tip: 'raf', x: 720, y: 840, aci: 0.1, ozellik: { w: 320 } },
      direk(1288, 30, 345),
      { tip: 'yildiz_kavanoz', x: 1288, y: 425, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'miknatis', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'miknatis', x: 660, y: 600, aci: 0, ayna: -1 },
      { tip: 'bant', x: 1040, y: 880, aci: 0, ayna: 1 },
      { tip: 'yay', x: 1330, y: 965, aci: -0.18, ayna: 1 }
    ],
    sesler: { giris: 'b89_giris', bitis: 'b89_bitis' }
  });

  // 90 — ARA FİNAL "Kış Şenliği" (hedefHepsi: ampul + zil + sepet). İki makine:
  //  SOL: kırmızı top soldan iner → (bant boşluğu geçirir) → (rampa) → asılı AMPULE çarpar, ampul yanar ve 2. kanalı açar.
  //  SAĞ: mavi top sağ rafta KAPININ arkasında bekler; ampul yanınca kapı açılır → top sola yuvarlanır → sabit sihirli tüpe düşer →
  //       (öteki tüp) alta çıkar → (rampa) kayar → zili çalar, sepete düşer. Şaşırtmaca: kova.
  B.push({
    no: 90, sure: 30, ad: 'Kış Şenliği', konu: 'ara final: ampul, kapı, tüp, bant, rampa', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 200, y: 250, aci: 0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 100, y: 195 },
      direk(420, 330, 478),
      { tip: 'ampul', x: 1100, y: 580, ozellik: { asili: true, acar: 2 } },
      { tip: 'sepet', x: 640, y: 945 },
      // sağ makine: mavi top
      { tip: 'raf', x: 1420, y: 380, aci: -0.14, ozellik: { w: 340 } },
      { tip: 'top', x: 1500, y: 325, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 1325, y: 270, ozellik: { kanal: 2 } },
      { tip: 'isinlayici', x: 1190, y: 700, aci: 0, ozellik: { cift: 1 } },
      direk(1190, 800, 1000),
      { tip: 'zil', x: 705, y: 790, ozellik: { zincir: 130 } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 2 }, { tip: 'isinlayici', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 520, y: 300, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 870, y: 480, aci: 0.32, ayna: 1 },
      { tip: 'isinlayici', x: 420, y: 560, aci: 3.1416, ayna: 1 },
      { tip: 'rampa', x: 420, y: 780, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b90_giris', bitis: 'b90_bitis' }
  });

  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
