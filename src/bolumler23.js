/* Mucit Feza — bölümler 91–95 (PLAN100.md, bolum91 ajanı). Altın mucit salonu. 3–4 parça (yalnız 95'te şaşırtmaca: pervane).
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ. */
(function (global) {
  'use strict';
  var B = [];
  // Dikey destek direği ("buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // Tahta yüzeyi iki uç noktasıyla (üst yüzey): sol uç (x1,y1) → sağ uç (x2,y2). Merkez ve açıyı hesaplar.
  function yuzey(x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
    return { tip: 'raf', x: Math.round((x1 + x2) / 2 - Math.sin(a) * 11), y: Math.round((y1 + y2) / 2 + Math.cos(a) * 11), aci: Math.round(a * 10000) / 10000, ozellik: { w: Math.round(L) } };
  }

  // 91 — Sırayla Yanan Ampuller: üç top, iki ampul, bir sepet. Üstteki top sağa gider (bant kopuk yeri kapatır), 1. ampulü yakar →
  //      ampul sağdaki kapıyı açar → ortadaki top SOLA gider (rampa basamağı iner), 2. ampulü yakar → alttaki kapı açılır →
  //      alttaki top SAĞA gider, rafın ucundan (huni) sepete düşer. Zincir sahneyi sağa, sola, sağa dolaşır.
  B.push({
    no: 91, sure: 40, ad: 'Sırayla Yan', konu: 'ampuller sırayla yanar: bant, rampa, huni', hedefHepsi: true,
    sabit: [
      // 1. kat (üst): top sağa gider
      yuzey(230, 120, 540, 200),
      { tip: 'top', x: 290, y: 50 },
      yuzey(850, 200, 1540, 228),
      { tip: 'ampul', x: 1440, y: 182, ozellik: { asili: true, acar: 2 } },
      // 2. kat (orta): top sola gider
      yuzey(1045, 430, 1555, 359),
      { tip: 'top', x: 1470, y: 300, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 1390, y: 337, ozellik: { kanal: 2, h: 90 } },
      yuzey(120, 551, 900, 527),
      { tip: 'ampul', x: 200, y: 507, ozellik: { asili: true, acar: 3 } },
      // 3. kat (alt): top sağa gider
      yuzey(300, 660, 560, 720),
      yuzey(560, 720, 950, 745),
      { tip: 'top', x: 345, y: 600, ozellik: { renk: '#3fae5a' } },
      { tip: 'kapi', x: 425, y: 644, ozellik: { kanal: 3, h: 90 } },
      { tip: 'sepet', x: 1330, y: 945 }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 2 }],
    yuvalar: [
      { tip: 'bant', x: 680, y: 215, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 912, y: 506, aci: 0.32, ayna: -1 },
      { tip: 'rampa', x: 1100, y: 835, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b91_giris', bitis: 'b91_bitis' }
  });

  // 92 — Sihirli Tüp: top üst rafta uzun bir yol inip sağ uca varır → (rampa) topu tüp ağzına indirir → (sihirli tüp) topu sahnenin öbür ucundaki
  //      (sol alt) tüpten SAĞA fırlatır → alt raf topu tekrar sağa taşır, rafta geniş boşluk → (bant) kapatır → son rafın ucundan sepete düşer.
  //      Üstteki orta raf, rampa/tüp eksikse topu yakalayıp sıkıştırır (alt yola inemesin).
  B.push({
    no: 92, sure: 40, ad: 'Sihirli Tüp', konu: 'tüple ışınlan: rampa, tüp, bant',
    sabit: [
      yuzey(100, 140, 900, 250),
      { tip: 'top', x: 170, y: 60 },
      yuzey(800, 520, 1540, 445),
      direk(790, 410, 540),
      { tip: 'isinlayici', x: 360, y: 670, aci: 1.5708, ayna: 1, ozellik: { cift: 1 } },
      yuzey(380, 720, 800, 731),
      yuzey(1100, 731, 1330, 740),
      { tip: 'sepet', x: 1480, y: 945 }
    ],
    tepsi: [{ tip: 'isinlayici', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 1054, y: 324, aci: 0.32, ayna: 1 },
      { tip: 'isinlayici', x: 1204, y: 310, aci: -1.5708, ayna: 1 },
      { tip: 'bant', x: 950, y: 746, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b92_giris', bitis: 'b92_bitis' }
  });

  // 93 — Asansörlü Araba: araba asansörle yukarı çıkar, tepede platform yatıp arabayı bırakır → (rampa) arabayı rafa indirir →
  //      araba rafta (düğme) tablasına basar → kırmızı düğme sağ üstteki kapıyı açar → bekleyen top yuvarlanır → (kova) devrilir, su çiçeğe akar.

  B.push({
    no: 93, sure: 40, ad: 'Asansörlü Araba', konu: 'asansör arabayı çıkarır: rampa, düğme, kova',
    sabit: [
      { tip: 'asansor', x: 380, y: 800, ayna: 1, ozellik: { yon: 'dikey', yol: 420, egim: 0.4, w: 200 } },
      { tip: 'araba', x: 380, y: 735 },
      yuzey(775, 552, 1160, 612),
      yuzey(1120, 330, 1300, 356),
      { tip: 'top', x: 1160, y: 270, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 1225, y: 300, ozellik: { kanal: 1, h: 90 } },
      { tip: 'cicek', x: 1540, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'dugme', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 624, y: 514, aci: 0.32, ayna: 1 },
      { tip: 'dugme', x: 952, y: 568, aci: 0.155, ayna: 1 },
      { tip: 'kova', x: 1420, y: 520, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b93_giris', bitis: 'b93_bitis' }
  });

  // 94 — Mıknatıs ve Balon: çelik top rafın ucundan düşer → (mıknatıs) topu sağa savurur, boşluğun üstünden aşar → sağ rafta (düğme) tablasına basar →
  //      düğme sağ üstteki balon odasının kapısını açar → (pervane) balonu kapıdan dışarı üfler → balon yıldız kavanozuna süzülür.
  //      Top rafın ucundaki ampulü de yakar.
  B.push({
    no: 94, sure: 40, ad: 'Mıknatıs ve Balon', konu: 'mıknatıs topu savurur, düğme kapıyı açar, pervane balonu uçurur', hedefHepsi: true,
    sabit: [
      yuzey(250, 160, 450, 185),
      { tip: 'top', x: 300, y: 100, ozellik: { metal: true } },
      yuzey(300, 830, 880, 830),
      yuzey(1020, 826, 1540, 846),
      { tip: 'ampul', x: 1490, y: 752, ozellik: {} },
      // balon odası
      direk(1050, 250, 470),
      yuzey(1050, 260, 1360, 260),
      yuzey(1050, 470, 1500, 470),
      { tip: 'kapi', x: 1380, y: 339, ozellik: { kanal: 1, h: 240 } },
      { tip: 'balon', x: 1200, y: 420 },
      { tip: 'yildiz_kavanoz', x: 1500, y: 150, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'miknatis', adet: 1 }, { tip: 'dugme', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [
      { tip: 'miknatis', x: 800, y: 430, aci: 0, ayna: -1 },
      { tip: 'dugme', x: 1150, y: 818, aci: 0.0385, ayna: 1 },
      { tip: 'pervane', x: 1110, y: 400, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b94_giris', bitis: 'b94_bitis' }
  });

  // 95 — Altın Zincir: sarkaç topa vurur → top (boru) ile aşağı iner, alt rafta sağa gidip ampulü yakar → ampul sağ üstteki kapıyı açar →
  //      bekleyen mavi top (rampa) ile rafa iner, dominolara çarpar → eksik domino (sende) tamamlanırsa dominolar devrilip zili çaldırır.
  //      Şaşırtmaca: pervane.
  B.push({
    no: 95, sure: 45, ad: 'Altın Zincir', konu: 'sarkaç, boru, ampul, kapı, domino, zil', hedefHepsi: true,
    sabit: [
      // sol makine: sarkaç topa vurur → top boruya düşer → alt rafta sağa gider → ampulü yakar
      { tip: 'raf', x: 340, y: 120, aci: 0, ozellik: { w: 300 } },
      { tip: 'sarkac', x: 330, y: 170, ayna: -1, ozellik: { bas: 1.1 } },
      yuzey(380, 462, 600, 462),
      { tip: 'top', x: 415, y: 430 },
      yuzey(950, 860, 1540, 880),
      { tip: 'ampul', x: 1490, y: 786, ozellik: { acar: 1 } },
      // sağ makine: kapı açılınca mavi top sola yuvarlanır → rampa → domino sırası → zil
      yuzey(1330, 350, 1560, 316),
      { tip: 'top', x: 1500, y: 260, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 1420, y: 292, ozellik: { kanal: 1, h: 90 } },
      yuzey(780, 560, 1140, 560),
      { tip: 'domino', x: 1060, y: 505 },
      { tip: 'domino', x: 920, y: 505 },
      { tip: 'zil', x: 805, y: 491, ozellik: { zincir: 130 } }
    ],
    tepsi: [{ tip: 'boru', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'domino', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [
      { tip: 'boru', x: 751, y: 729, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1281, y: 522, aci: 0.32, ayna: -1 },
      { tip: 'domino', x: 990, y: 505, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b95_giris', bitis: 'b95_bitis' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
