/* Mucit Feza — bölümler 46–50 (PLAN50.md, bolum46 ajanı). 3–4 parça + tepside 1 şaşırtmaca; 50 = büyük final.
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ (motor yok sayar). */
(function (global) {
  'use strict';
  var B = [];
  // Dikey destek direği (parça için "buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // 46 — Bakır Boru: top kısa raftan düşer; boru onu yana çevirir; yürüyen bant boşluğu kapatır; son basamakta rampa sepete indirir.
  B.push({
    no: 46, sure: 24, ad: 'Bakır Boru', konu: 'boru, bant, rampa',
    sabit: [
      { tip: 'raf', x: 230, y: 250, aci: 0.12, ozellik: { w: 330 } },
      { tip: 'top', x: 120, y: 200 },
      direk(481, 740, 960),
      { tip: 'raf', x: 725, y: 714, aci: 0, ozellik: { w: 250 } },
      { tip: 'raf', x: 1260, y: 714, aci: 0, ozellik: { w: 200 } },
      direk(1010, 740, 960),
      { tip: 'raf', x: 1490, y: 730, aci: 1.5708, ozellik: { w: 260 } },
      direk(1330, 880, 960),
      { tip: 'sepet', x: 1100, y: 945 }
    ],
    tepsi: [{ tip: 'boru', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'boru', x: 481, y: 600, aci: 0, ayna: 1 },
      { tip: 'bant', x: 1010, y: 714, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1330, y: 830, aci: 0.32, ayna: -1 }
    ],
    sesler: { giris: 'b46_giris', bitis: 'b46_bitis' }
  });

  // 47 — Salıncak Vuruşu: demir sarkaç sallanıp raftaki topu iter; top raftan düşer → (rampa) → (yürüyen bant boşluğu kapatır) →
  //      bant sonunda top düşer → (yay topu yukarı fırlatır) → asılı zile çarpar. Şaşırtmaca: huni.
  B.push({
    no: 47, sure: 24, ad: 'Salıncak Vuruşu', konu: 'sarkaç topu vurur, rampa + bant + yay, zil',
    sabit: [
      { tip: 'sarkac', x: 330, y: 230, ayna: -1, ozellik: { bas: 0.8 } },
      { tip: 'top', x: 430, y: 490 },
      { tip: 'raf', x: 520, y: 533, aci: 0, ozellik: { w: 300 } },
      direk(800, 700, 960),
      { tip: 'raf', x: 950, y: 800, aci: 0, ozellik: { w: 150 } },
      direk(1170, 830, 960),
      { tip: 'zil', x: 1395, y: 450, ozellik: { zincir: 340 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'yay', adet: 1 }, { tip: 'huni', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 800, y: 640, aci: 0.32, ayna: 1 },
      { tip: 'bant', x: 1170, y: 800, aci: 0, ayna: 1 },
      { tip: 'yay', x: 1470, y: 965, aci: -0.2, ayna: 1 }
    ],
    sesler: { giris: 'b47_giris', bitis: 'b47_bitis' }
  });

  // 48 — Su Çarkı: top kısa raftan çarkın üstüne düşer; çark onu sağa fırlatır; alttaki uzun raf → rampa → kova devrilir, su çiçeğe.
  B.push({
    no: 48, sure: 26, ad: 'Dönen Kanatlar', konu: 'çark topu fırlatır, kova çiçeği sular',
    sabit: [
      { tip: 'raf', x: 230, y: 230, aci: 0.12, ozellik: { w: 330 } },
      { tip: 'top', x: 120, y: 180 },
      { tip: 'raf', x: 750, y: 690, aci: 0.08, ozellik: { w: 460 } },
      direk(415, 590, 960),
      direk(1130, 860, 960),
      { tip: 'raf', x: 1410, y: 923, aci: 0, ozellik: { w: 130 } },
      { tip: 'cicek', x: 1510, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'cark', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'kova', adet: 1 }, { tip: 'kutu', adet: 1 }],
    yuvalar: [
      { tip: 'cark', x: 415, y: 470, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1130, y: 830, aci: 0.32, ayna: 1 },
      { tip: 'kova', x: 1410, y: 860, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b48_giris', bitis: 'b48_bitis' }
  });

  // 49 — Balon Rüzgârı: top rafta iner → (rampa) → boru yerine düşer → (boru topu yana çevirir) → raf boyunca gidip kapağın altındaki
  //      balonu iter → balon süzülür → (pervane balonu yana üfler) → tavandaki yıldız kavanozuna girer. Şaşırtmaca: kaldıraç.
  B.push({
    no: 49, sure: 26, ad: 'Balon Rüzgârı', konu: 'rampa, boru, pervane: balon kavanoza taşınır',
    sabit: [
      { tip: 'raf', x: 200, y: 200, aci: 0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 100, y: 150 },
      direk(560, 520, 960),
      direk(770, 740, 960),
      direk(1440, 480, 780),
      { tip: 'raf', x: 1110, y: 834, aci: 0, ozellik: { w: 440 } },
      { tip: 'raf', x: 1230, y: 700, aci: 0, ozellik: { w: 200 } },
      { tip: 'balon', x: 1250, y: 783, ozellik: { renk: '#3f8fd8' } },
      { tip: 'raf', x: 1530, y: 520, aci: 0, ozellik: { w: 110 } },
      { tip: 'yildiz_kavanoz', x: 955, y: 110, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'boru', adet: 1 }, { tip: 'pervane', adet: 1 }, { tip: 'kaldirac', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 560, y: 480, aci: 0.12, ayna: 1 },
      { tip: 'boru', x: 770, y: 720, aci: 0, ayna: 1 },
      { tip: 'pervane', x: 1530, y: 456, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b49_giris', bitis: 'b49_bitis' }
  });

  // 50 — BÜYÜK FİNAL: üç makine bir arada; hedefHepsi = zil + çiçek + sepet.
  //  Sol üst: top → boru → raf → bant → zil.  Alt: top → rampa → kova → çiçek.  Sağ: sarkaç topu vurur → raf → rampa → sepet.
  B.push({
    no: 50, sure: 34, ad: 'Mucit Feza\'nın En Büyük Makinesi', konu: 'büyük final: üç makine, üç hedef', hedefHepsi: true,
    sabit: [
      // sol üst
      { tip: 'raf', x: 150, y: 95, aci: 0.12, ozellik: { w: 220 } },
      { tip: 'top', x: 60, y: 45, ozellik: { renk: '#e8452c' } },
      direk(330, 540, 590),
      { tip: 'raf', x: 560, y: 514, aci: 0, ozellik: { w: 220 } },
      direk(810, 545, 600),
      { tip: 'zil', x: 1010, y: 440, ozellik: { zincir: 60 } },
      // alt orta
      { tip: 'raf', x: 400, y: 680, aci: 0.12, ozellik: { w: 260 } },
      { tip: 'top', x: 320, y: 630, ozellik: { renk: '#2f86d6' } },
      direk(680, 840, 960),
      { tip: 'raf', x: 910, y: 933, aci: 0, ozellik: { w: 130 } },
      { tip: 'cicek', x: 1010, y: 900, ozellik: { gerek: 3 } },
      // sağ
      { tip: 'sarkac', x: 1230, y: 300, ayna: -1, ozellik: { bas: 0.6 } },
      { tip: 'top', x: 1335, y: 560, ozellik: { renk: '#f2b51f' } },
      { tip: 'raf', x: 1385, y: 603, aci: 0, ozellik: { w: 180 } },
      direk(1430, 840, 960),
      { tip: 'raf', x: 1105, y: 870, aci: 1.5708, ozellik: { w: 170 } },
      { tip: 'sepet', x: 1195, y: 945 }
    ],
    tepsi: [{ tip: 'boru', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 2 }, { tip: 'kova', adet: 1 }, { tip: 'cark', adet: 1 }],
    yuvalar: [
      { tip: 'boru', x: 330, y: 400, aci: 0, ayna: 1 },
      { tip: 'bant', x: 810, y: 514, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 680, y: 800, aci: 0.32, ayna: 1 },
      { tip: 'kova', x: 910, y: 870, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1430, y: 760, aci: 0.32, ayna: -1 }
    ],
    sesler: { giris: 'b50_giris', bitis: 'b50_bitis' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
