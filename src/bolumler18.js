/* Mucit Feza — bölümler 66–70 (PLAN100.md, bolum66 ajanı). Sera atölyesi. 66 = asansör tanıtımı, 68 = düğme+kapı tanıtımı, 70 = ara final.
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ. */
(function (global) {
  'use strict';
  var B = [];
  // Dikey destek direği ("buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // 66 — Asansör: top aşağıdaki küçük rıhtımda duruyor; yukarıdaki raf ona çok uzak. Asansör topu yukarı taşır,
  //      yukarıda pervane (direğin üstünde) topu raf boyunca üfler, raf sepete indirir.
  B.push({
    no: 66, sure: 22, ad: 'Asansör', konu: 'asansör topu yukarı taşır, pervane üfler',
    sabit: [
      { tip: 'raf', x: 520, y: 899, aci: 0, ozellik: { w: 120 } },
      { tip: 'top', x: 520, y: 853 },
      direk(350, 592, 960),
      { tip: 'raf', x: 849, y: 637, aci: 0.1, ozellik: { w: 460 } },
      { tip: 'sepet', x: 1180, y: 945 }
    ],
    tepsi: [{ tip: 'asansor', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [
      { tip: 'asansor', x: 520, y: 900, aci: 0, ayna: 1 },
      { tip: 'pervane', x: 350, y: 516, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b66_giris', bitis: 'b66_bitis' }
  });

  // 67 — Sera Tramvayı: araba yukarıdaki tramvayın (kendi giden asansör) üstünde; tramvay uca varınca yatar ve arabayı bırakır.
  //      (rampa arabayı yakalar) → raf → (bant kopuk yeri kapatır) → ikinci raf → (kova) arabanın vurmasıyla devrilir, su çiçeğe akar.
  B.push({
    no: 67, sure: 28, ad: 'Sera Tramvayı', konu: 'tramvay arabayı taşır ve bırakır: rampa, bant, kova',
    sabit: [
      { tip: 'asansor', x: 170, y: 180, aci: 1.5708, ayna: 1, ozellik: { yon: 'yatay', yol: 340, egim: 0.45 } },
      { tip: 'araba', x: 170, y: 126 },
      { tip: 'raf', x: 930, y: 440, aci: 0, ozellik: { w: 160 } },
      direk(1095, 460, 960),
      { tip: 'raf', x: 1280, y: 440, aci: 0, ozellik: { w: 200 } },
      direk(1280, 460, 960),
      { tip: 'cicek', x: 1525, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 770, y: 340, aci: 0.32, ayna: 1 },
      { tip: 'bant', x: 1095, y: 440, aci: 0, ayna: 1 },
      { tip: 'kova', x: 1320, y: 379, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b67_giris', bitis: 'b67_bitis' }
  });

  // 68 — Düğme ve Kapı: top yamaçtan iner ve küçük bir kaideye düşer (kaideye düğme konur: düşen top basar), düğme kapıyı açar;
  //      top aşağıdaki rafta kapıya doğru yuvarlanır, kapının ötesinde raf biter → (rampa) topu sepete yollar.
  B.push({
    no: 68, sure: 26, ad: 'Düğme ve Kapı', konu: 'düğme kapıyı açar',
    sabit: [
      { tip: 'raf', x: 192, y: 258, aci: 0.3, ozellik: { w: 360 } },
      { tip: 'top', x: 70, y: 150 },
      { tip: 'raf', x: 520, y: 470, aci: 0, ozellik: { w: 200 } },
      { tip: 'raf', x: 900, y: 560, aci: 0, ozellik: { w: 460 } },
      { tip: 'kapi', x: 1000, y: 439, ozellik: { kanal: 1 } },
      { tip: 'sepet', x: 1520, y: 945 }
    ],
    tepsi: [{ tip: 'dugme', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'dugme', x: 490, y: 439, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1260, y: 760, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b68_giris', bitis: 'b68_bitis' }
  });

  // 69 — Balon Düğmesi: top yamaçtan iner → (rampa kopuk yeri kapatır) → rafta kapıya dayanıp bekler.
  //      Sağda balon rafın altında sıkışmış → (pervane) balonu yana üfler → balon tavana süzülüp ASILI düğmeye değer → kapı açılır →
  //      top raf ucundan düşer → (huni) topu sepete indirir.
  B.push({
    no: 69, sure: 34, ad: 'Balon Düğmesi', konu: 'balon tavandaki düğmeye basar, kapı açılır',
    sabit: [
      { tip: 'raf', x: 190, y: 200, aci: 0.1, ozellik: { w: 300 } },
      { tip: 'top', x: 80, y: 142 },
      { tip: 'raf', x: 720, y: 351, aci: 0, ozellik: { w: 240 } },
      { tip: 'kapi', x: 770, y: 230, ozellik: { kanal: 1 } },
      { tip: 'sepet', x: 900, y: 945 },
      { tip: 'raf', x: 1300, y: 760, aci: 0, ozellik: { w: 240 } },
      { tip: 'balon', x: 1300, y: 900 },
      direk(1100, 911, 960),
      { tip: 'dugme', x: 1450, y: 58, aci: 3.1416, ozellik: { kanal: 1 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'huni', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 480, y: 300, aci: 0.32, ayna: 1 },
      { tip: 'huni', x: 900, y: 520, aci: 0, ayna: 1 },
      { tip: 'pervane', x: 1100, y: 835, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b69_giris', bitis: 'b69_bitis' }
  });

  // 70 — ARA FİNAL "Sera Şenliği" (hedefHepsi: sepet + çiçek). İki makine, dört parça:
  //  SOL ALT: top rıhtımda → (asansör) yukarı taşır → (pervane) rafa üfler → raf sepete indirir.
  //  ÜST: ikinci top yamaçtan iner → kaideye (düğme) düşüp basar, kapı açılır → aşağı rafta kapıdan geçer → (kova) vurulunca devrilir, su çiçeğe akar.
  //  Şaşırtmaca: rampa.
  B.push({
    no: 70, sure: 36, ad: 'Sera Şenliği', konu: 'ara final: asansör, pervane, düğme ve kapı, kova; iki hedef', hedefHepsi: true,
    sabit: [
      // sol alt makine
      { tip: 'raf', x: 500, y: 899, aci: 0, ozellik: { w: 120 } },
      { tip: 'top', x: 500, y: 853 },
      direk(330, 592, 960),
      { tip: 'raf', x: 749, y: 629, aci: 0.1, ozellik: { w: 300 } },
      { tip: 'sepet', x: 1000, y: 945 },
      // üst makine
      { tip: 'raf', x: 192, y: 168, aci: 0.3, ozellik: { w: 360 } },
      { tip: 'top', x: 70, y: 60, ozellik: { renk: '#2f86d6' } },
      { tip: 'raf', x: 520, y: 380, aci: 0, ozellik: { w: 200 } },
      { tip: 'raf', x: 900, y: 470, aci: 0, ozellik: { w: 460 } },
      { tip: 'kapi', x: 1000, y: 349, ozellik: { kanal: 1 } },
      { tip: 'cicek', x: 1390, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'asansor', adet: 1 }, { tip: 'pervane', adet: 1 }, { tip: 'dugme', adet: 1 }, { tip: 'kova', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'asansor', x: 500, y: 900, aci: 0, ayna: 1 },
      { tip: 'pervane', x: 330, y: 516, aci: 0, ayna: 1 },
      { tip: 'dugme', x: 470, y: 349, aci: 0, ayna: 1 },
      { tip: 'kova', x: 1070, y: 409, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b70_giris', bitis: 'b70_bitis' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
