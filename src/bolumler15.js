/* Mucit Feza — bölümler 51–55 (PLAN100.md, bolum51 ajanı). Gece atölyesi; mevcut 20 tip. 3 parça + tepside 1 şaşırtmaca.
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ (motor yok sayar). */
(function (global) {
  'use strict';
  var B = [];
  // Dikey destek direği ("buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // 51 — Top ve Balon (yarış) (iki yarışçı, iki hedef): kırmızı top sol şeritte iki rampadan aşağı inip sepete girer;
  //      mavi balon yukarı süzülür ama tavan tahtasının altında takılır → (pervane yana üfler) → balon yandan çıkıp tavandaki yıldız kavanozuna girer. Şaşırtmaca yok.
  B.push({
    no: 51, sure: 28, ad: 'Top ve Balon', konu: 'top aşağı iner, balon yukarı çıkar: rampa, rampa, pervane', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 230, y: 250, aci: 0.12, ozellik: { w: 350 } },
      { tip: 'top', x: 100, y: 191 },
      { tip: 'raf', x: 415, y: 456, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 585, y: 512, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 635, y: 862, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 805, y: 806, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'sepet', x: 480, y: 945 },
      { tip: 'balon', x: 1150, y: 880, ozellik: { renk: '#3f8fd8' } },
      { tip: 'raf', x: 1150, y: 470, aci: 0, ozellik: { w: 300 } },
      { tip: 'raf', x: 880, y: 595, aci: 0, ozellik: { w: 130 } },
      { tip: 'yildiz_kavanoz', x: 1400, y: 120, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'rampa', adet: 2 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 500, y: 470, aci: 0.32, ayna: 1 },
      { tip: 'rampa', x: 720, y: 820, aci: 0.32, ayna: -1 },
      { tip: 'pervane', x: 880, y: 520, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b51_giris', bitis: 'b51_bitis' }
  });

  // 52 — Ay Yolculuğu: top üst rafta sağa gider → (yürüyen bant boşluğu geçirir) → raf ucunda (boru topu aşağı alıp GERİ, sola çevirir) →
  //      alt rafta sola yuvarlanır → raf ucunda kopuk yer (rampa) → sepet. Şaşırtmaca yok.
  B.push({
    no: 52, sure: 28, ad: 'Ay Yolculuğu', konu: 'bant sağa taşır, boru geri çevirir, rampa sepete indirir',
    sabit: [
      { tip: 'raf', x: 200, y: 190, aci: 0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 100, y: 137 },
      { tip: 'raf', x: 480, y: 280, aci: 0, ozellik: { w: 240 } },
      direk(612, 300, 430),   // bant boşluğunun altı kapalı çukur: bant yoksa top buraya düşüp kalır
      direk(912, 300, 430),
      { tip: 'raf', x: 762, y: 430, aci: 0, ozellik: { w: 330 } },
      { tip: 'raf', x: 1090, y: 280, aci: 0, ozellik: { w: 340 } },
      { tip: 'raf', x: 900, y: 690, aci: -0.08, ozellik: { w: 570 } },
      { tip: 'raf', x: 475, y: 842, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 645, y: 786, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'sepet', x: 345, y: 945 }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'boru', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 760, y: 280, aci: 0, ayna: 1 },
      { tip: 'boru', x: 1325, y: 549, aci: 0, ayna: -1 },
      { tip: 'rampa', x: 560, y: 800, aci: 0.32, ayna: -1 }
    ],
    sesler: { giris: 'b52_giris', bitis: 'b52_bitis' }
  });

  // 53 — Duvarın Ötesi: top sol rafta iner → (rampa) → yaya düşer → (yay topu yüksek duvarın ÜSTÜNDEN aşırır) →
  //      duvarın ötesine düşer → (rampa) → sepet. Şaşırtmaca yok.
  B.push({
    no: 53, sure: 24, ad: 'Duvarın Ötesi', konu: 'yay topu duvarın üstünden aşırır',
    sabit: [
      { tip: 'raf', x: 180, y: 200, aci: 0.12, ozellik: { w: 260 } },
      { tip: 'top', x: 100, y: 147 },
      direk(1030, 640, 960),
      // yuva işareti: ikinci rampanın askıları
      { tip: 'raf', x: 1195, y: 706, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 1365, y: 762, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'sepet', x: 1510, y: 945 }
    ],
    tepsi: [{ tip: 'rampa', adet: 2 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 300, y: 480, aci: 0.32, ayna: 1 },
      { tip: 'yay', x: 820, y: 965, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1280, y: 720, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b53_giris', bitis: 'b53_bitis' }
  });

  // 54 — Yıldız Fırlatan Yay: top sol rafta iner → (yürüyen bant ileri taşır) → bant ucundan düşer → (yay topu yüksek yaya fırlatır) →
  //      yüksek raftaki (kova) top değince devrilir → su akar, çiçek açar. Şaşırtmaca yok.
  B.push({
    no: 54, sure: 28, ad: 'Fırlayan Top', konu: 'bant, yay topu fırlatır, kova çiçeği sular',
    sabit: [
      { tip: 'raf', x: 180, y: 200, aci: 0.12, ozellik: { w: 260 } },
      { tip: 'top', x: 100, y: 147 },
      direk(310, 500, 640),
      direk(590, 500, 640),
      { tip: 'raf', x: 1250, y: 706, aci: 0, ozellik: { w: 200 } },
      { tip: 'cicek', x: 1450, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'yay', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 450, y: 480, aci: 0, ayna: 1 },
      { tip: 'yay', x: 820, y: 965, aci: 0, ayna: 1 },
      { tip: 'kova', x: 1250, y: 645, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b54_giris', bitis: 'b54_bitis' }
  });

  // 55 — Sarkaç Gecesi (hedefHepsi: zil + sepet): demir sarkaç topa vurur → top raftan çıkar → (yürüyen bant ileri taşır) → (rampa) →
  //      asılı zile çarpıp çalar, geri sekip → (rampa) sola kayar → sepete girer. Şaşırtmaca: kutu.
  B.push({
    no: 55, sure: 30, ad: 'Sarkaç Gecesi', konu: 'sarkaç vurur, bant ve rampalar, zil çalar, sepet', hedefHepsi: true,
    sabit: [
      { tip: 'sarkac', x: 330, y: 230, ayna: -1, ozellik: { bas: 0.8 } },
      { tip: 'top', x: 430, y: 490 },
      { tip: 'raf', x: 520, y: 533, aci: 0, ozellik: { w: 300 } },
      direk(700, 560, 700),
      direk(960, 560, 700),
      { tip: 'raf', x: 1045, y: 626, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 1215, y: 682, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'zil', x: 1380, y: 700, ozellik: { zincir: 450 } },
      { tip: 'raf', x: 1145, y: 886, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'raf', x: 1315, y: 830, aci: 1.5708, ozellik: { w: 44 } },
      { tip: 'sepet', x: 990, y: 945 }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 2 }, { tip: 'kutu', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 830, y: 533, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1130, y: 640, aci: 0.32, ayna: 1 },
      { tip: 'rampa', x: 1230, y: 850, aci: 0.32, ayna: -1 }
    ],
    sesler: { giris: 'b55_giris', bitis: 'b55_bitis' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
