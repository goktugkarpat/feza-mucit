/* Mucit Feza — bölümler 41–45 (PLAN50.md, bolum41 ajanı). Yeni tipler (boru, sarkaç, çark) + eski tipler. 3–4 parça + tepside 1 şaşırtmaca.
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ (motor yok sayar). */
(function (global) {
  'use strict';
  var B = [];

  // 41 — Boru Labirenti: top rafta sağa yuvarlanır → (1. boru yan ağızdan alıp aşağı bırakır) → alçak raf → (2. boru yan ağızdan alıp aşağı bırakır) →
  // (rampa) → sepet. Her boru iki raf arasındaki kopuk yeri kapatır; borusuz top düz aşağı düşer.
  B.push({
    no: 41, sure: 16, ad: 'Boru Labirenti', konu: 'iki boru ve rampa ile labirent',
    sabit: [
      { tip: 'raf', x: 392, y: 180, aci: 0.2, ozellik: { w: 240 } },
      { tip: 'top', x: 460, y: 130 },
      { tip: 'raf', x: 820, y: 500, aci: 0.12, ozellik: { w: 300 } },
      { tip: 'sepet', x: 1450, y: 945 }
    ],
    tepsi: [{ tip: 'boru', adet: 2 }, { tip: 'rampa', adet: 1 }, { tip: 'balon', adet: 1 }],
    yuvalar: [
      { tip: 'boru', x: 640, y: 222, aci: 1.5708, ayna: -1 },
      { tip: 'boru', x: 1100, y: 536, aci: 1.5708, ayna: -1 },
      { tip: 'rampa', x: 1230, y: 818, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b41_giris', bitis: 'b41_bitis' }
  });

  // 42 — Sarkaç Şelalesi: top eğik rafta iner → (rampa) → kısa rafa geçer → (asılı sarkaç; boş askı) topa vurulunca sallanır →
  // çukurun ötesindeki dominoları vurur (iki domino eksik) → son domino asılı zile devrilir
  B.push({
    no: 42, sure: 20, ad: 'Sarkaç Şelalesi', konu: 'sarkaç dominoları devirir, zil çalar',
    sabit: [
      { tip: 'raf', x: 330, y: 250, aci: 0.2, ozellik: { w: 340 } },
      { tip: 'top', x: 230, y: 150 },
      { tip: 'raf', x: 895, y: 733, aci: 0, ozellik: { w: 210 } },
      { tip: 'raf', x: 1040, y: 394, aci: 0, ozellik: { w: 200 } },
      { tip: 'raf', x: 1280, y: 733, aci: 0, ozellik: { w: 340 } },
      { tip: 'domino', x: 1140, y: 667 },
      { tip: 'domino', x: 1350, y: 667 },
      { tip: 'zil', x: 1490, y: 640, ozellik: { zincir: 400 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'sarkac', adet: 1 }, { tip: 'domino', adet: 2 }, { tip: 'kutu', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 560, y: 520, aci: 0.32, ayna: 1 },
      { tip: 'sarkac', x: 1040, y: 420, aci: 0, ayna: 1 },
      { tip: 'domino', x: 1210, y: 667, aci: 0, ayna: 1 },
      { tip: 'domino', x: 1280, y: 667, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b42_giris', bitis: 'b42_bitis' }
  });

  // 43 — Çark Asansörü: top üst rafta iner → (çark topu alçaltıp öbür rafa bırakır) → raf ucu → (rampa) → (yay) → havadaki yıldız kavanozu
  B.push({
    no: 43, sure: 20, ad: 'Çark Asansörü', konu: 'çark topu alçaltır, rampa ve yay zinciri',
    sabit: [
      { tip: 'raf', x: 441, y: 289, aci: 0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 555, y: 260 },
      { tip: 'raf', x: 880, y: 575, aci: 0.06, ozellik: { w: 360 } },
      { tip: 'yildiz_kavanoz', x: 1480, y: 450, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'cark', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'yay', adet: 1 }, { tip: 'huni', adet: 1 }],
    yuvalar: [
      { tip: 'cark', x: 590, y: 440 },
      { tip: 'rampa', x: 1130, y: 700, aci: 0.32, ayna: 1 },
      { tip: 'yay', x: 1370, y: 930, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b43_giris', bitis: 'b43_bitis' }
  });

  // 44 — Baca ve Boru (hedefHepsi): balon tavan tahtasının altında sıkışır → (ters duran boru balonu yana taşır) → zili çalar;
  // top eğik rafta sola iner → (rampa onu alçak yola indirir) → (boru yan ağızdan alıp aşağı bırakır) → sepet
  B.push({
    no: 44, sure: 20, ad: 'Baca ve Boru', konu: 'balon ve top borularla yön değiştirir', hedefHepsi: true,
    sabit: [
      { tip: 'balon', x: 400, y: 880, ozellik: { r: 30, renk: '#3f8fd8' } },
      { tip: 'raf', x: 430, y: 330, aci: 0, ozellik: { w: 300 } },
      { tip: 'zil', x: 130, y: 300, ozellik: { zincir: 150 } },
      { tip: 'raf', x: 1250, y: 300, aci: -0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 1330, y: 240 },
      { tip: 'sepet', x: 685, y: 945 }
    ],
    tepsi: [{ tip: 'boru', adet: 2 }, { tip: 'rampa', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'boru', x: 329, y: 560, aci: 3.1416, ayna: 1 },
      { tip: 'boru', x: 756, y: 523, aci: 1.5708, ayna: 1 },
      { tip: 'rampa', x: 1035, y: 482, aci: 0.16, ayna: -1 }
    ],
    sesler: { giris: 'b44_giris', bitis: 'b44_bitis' }
  });

  // 45 — Çifte Sarkaç: top eğik rafta iner → (yürüyen bant ona yolu uzatır) → asılı 1. sarkaca çarpar → 1. sarkaç 2.'yi vurur (iki boş askı) →
  // 2. sarkaç çukurun ötesindeki kovayı devirir → su çiçeği açar
  B.push({
    no: 45, sure: 24, ad: 'Çifte Sarkaç', konu: 'iki sarkaç sırayla, kova ve çiçek',
    sabit: [
      { tip: 'raf', x: 300, y: 520, aci: 0.15, ozellik: { w: 340 } },
      { tip: 'top', x: 220, y: 420 },
      { tip: 'raf', x: 845, y: 733, aci: 0, ozellik: { w: 110 } },
      { tip: 'raf', x: 975, y: 394, aci: 0, ozellik: { w: 250 } },
      { tip: 'raf', x: 1145, y: 733, aci: 0, ozellik: { w: 150 } },
      { tip: 'kova', x: 1117, y: 672, aci: 0, ayna: 1 },
      { tip: 'cicek', x: 1290, y: 880, ozellik: { gerek: 4 } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'sarkac', adet: 2 }, { tip: 'huni', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 640, y: 737, aci: 0, ayna: 1 },
      { tip: 'sarkac', x: 930, y: 430, aci: 0, ayna: 1 },
      { tip: 'sarkac', x: 1022, y: 430, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b45_giris', bitis: 'b45_bitis' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
