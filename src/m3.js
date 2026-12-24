/* 1. kapı bölümleri 21–30: gece odası (21–25), orman kulübesi (26–30). Boru, sarkaç ve su çarkı burada tanıtılır. 2–3 parça. */
(function (g) {
  'use strict';
  var B = g.BOLUMLER = g.BOLUMLER || [];
  function raf(x, y, w, aci) { return { tip: 'raf', x: x, y: y, aci: aci || 0, ozellik: { w: w } }; }
  function direk(x, y1, y2) { return raf(x, Math.round((y1 + y2) / 2), y2 - y1, 1.5708); }
  function top(x, y, renk) { return { tip: 'top', x: x, y: y, ozellik: { renk: renk } }; }
  function zil(x, y, zincir) { return { tip: 'zil', x: x, y: y, ozellik: { zincir: zincir == null ? y - 62 : zincir } }; }
  function domino(x, y) { return { tip: 'domino', x: x, y: y }; }
  function sepet(x, y) { return { tip: 'sepet', x: x, y: y }; }
  function kavanoz(x, y, ters) { return { tip: 'yildiz_kavanoz', x: x, y: y, ozellik: ters ? { ters: true } : {} }; }
  function balon(x, y, renk) { return { tip: 'balon', x: x, y: y, ozellik: { renk: renk } }; }
  function sarkac(x, y, ayna, bas) { return { tip: 'sarkac', x: x, y: y, ayna: ayna, ozellik: { bas: bas || 0 } }; }
  function cicek(x, y) { return { tip: 'cicek', x: x, y: y, ozellik: { gerek: 3 } }; }
  var KIRMIZI = '#e8452c', MAVI = '#2f86d6', SARI = '#f2b51f', YESIL = '#45a85a';
  function bolum(no, eski, ad, konu, o) {
    B.push({ no: no, yeni: true, eski: eski, ad: ad, konu: konu, sure: o.sure, hedefHepsi: !!o.hepsi, sabit: o.sabit, tepsi: o.tepsi, yuvalar: o.yuvalar,
      soz: { giris: o.giris, bitis: o.bitis }, sesler: { giris: 'm' + no + '_giris', bitis: 'm' + no + '_bitis' } });
  }

  // 21 — boru tanıtımı: top sağdan gelir, raf biter → (boru) sola döndürür → zile çarpar → (rampa) geri döner → sepet
  bolum(21, 36, 'Ay Kaydırağı', 'boru topu yana döndürür', {
    sure: 14, hepsi: true,
    sabit: [
      raf(1330, 200, 380, -0.15), top(1470, 140, SARI),
      raf(700, 624, 340, -0.04), zil(400, 640), sepet(800, 945)
    ],
    tepsi: [{ tip: 'boru', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'boru', x: 1015, y: 480, aci: 0, ayna: -1 },
      { tip: 'rampa', x: 560, y: 790, aci: 0.32, ayna: 1 }
    ],
    giris: 'Top aydan kayarak gelecek. Hem zili çalsın hem sepete girsin!', bitis: 'Dönerek indi, zili de çaldı! Boru harika bir kaydırak.'
  });

  // 22 — sarkaç tanıtımı: kırmızı top boşluğun kıyısında durur → (asılı demir top) karşıya vurur → mavi top yola çıkar → (rampa) → dominolar → zil
  bolum(22, 42, 'Gece Salıncağı', 'sarkaç vuruşu karşıya taşır', {
    sure: 13,
    sabit: [
      raf(310, 330, 560, 0.62), top(118, 150, KIRMIZI), raf(575, 510, 110),
      raf(690, 180, 220), 
      raf(796, 520, 104), top(796, 477, MAVI), direk(762, 640, 990),
      raf(1340, 850, 400), domino(1290, 784), domino(1360, 784), domino(1430, 784), zil(1530, 710)
    ],
    tepsi: [{ tip: 'sarkac', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'sarkac', x: 696, y: 204, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 980, y: 680, aci: 0.32, ayna: 1 }
    ],
    giris: 'Kırmızı top karşıya geçemiyor. Mavi topu kim uyandıracak?', bitis: 'Tık diye vurdu, mavi top uyandı, dominolar da zili çaldı!'
  });

  // 23 — su çarkı tanıtımı: top çukura düşecek → (çark) karşıya bırakır → (yokuş yukarı bant) → yıldız kavanozu
  bolum(23, 38, 'Ay Değirmeni', 'çark topu karşıya geçirir', {
    sure: 16,
    sabit: [
      raf(1395, 230, 330, -0.1), top(1500, 170, KIRMIZI),
      direk(1120, 640, 990), raf(940, 611, 380, -0.05),
      raf(320, 851, 170), kavanoz(320, 760)
    ],
    tepsi: [{ tip: 'cark', adet: 1 }, { tip: 'bant', adet: 1 }],
    yuvalar: [
      { tip: 'cark', x: 1228, y: 462, aci: 0, ayna: 1 },
      { tip: 'bant', x: 572, y: 625, aci: -0.2, ayna: -1 }
    ],
    giris: 'Yıldız kavanozu çukurun öbür yanında bekliyor.', bitis: 'Döne döne geçti, kavanoz pırıl pırıl oldu!'
  });

  // 24 — kurbağa topu: (yay) duvardan atlatır → (yay) ikinci duvardan atlatır → sepet
  bolum(24, 53, 'Kurbağa Top', 'iki yay, iki duvar', {
    sure: 12,
    sabit: [
      raf(180, 330, 300, 0.32), top(70, 240, YESIL),
      direk(690, 580, 990), direk(1035, 640, 990), sepet(1160, 945)
    ],
    tepsi: [{ tip: 'yay', adet: 2 }],
    yuvalar: [
      { tip: 'yay', x: 495, y: 965, aci: 0, ayna: 1 },
      { tip: 'yay', x: 853, y: 965, aci: 0, ayna: 1 }
    ],
    giris: 'Yolda iki yüksek duvar var. Sepet en arkada bekliyor.', bitis: 'Hop, bir daha hop! İki duvarın üstünden de atladı.'
  });

  // 25 — gece şenliği: demir top kırmızı topu iter → (boru) → (bant) → zil → sepet; mavi balon tavan rafına takılır → (pervane) → kavanoz
  bolum(25, 55, 'Yıldızlı Gece Şenliği', 'küçük kutlama: sarkaç, boru, balon', {
    sure: 16, hepsi: true,
    sabit: [
      sarkac(700, 90, -1, 0.9), top(778, 350, KIRMIZI), raf(830, 393, 190),
      zil(320, 685), sepet(425, 945),
      balon(1330, 900, MAVI), raf(1330, 600, 260), raf(1130, 800, 130), kavanoz(1515, 330, true)
    ],
    tepsi: [{ tip: 'boru', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [
      { tip: 'boru', x: 900, y: 560, aci: 0, ayna: -1 },
      { tip: 'bant', x: 606, y: 715, aci: 0, ayna: -1 },
      { tip: 'pervane', x: 1130, y: 725, aci: 0, ayna: 1 }
    ],
    giris: 'Gece şenliği başlıyor! Zil, sepet ve kavanoz seni bekliyor.', bitis: 'Zil çaldı, yıldızlar yandı! Gece şenliği çok güzel oldu.'
  });

  // 26 — araba kayar → (kova) devrilir → su (boru)dan geçip çiçeğe akar
  bolum(26, 39, 'Ormanın Su Yolu', 'araba kovayı devirir, boru suyu taşır', {
    sure: 12,
    sabit: [
      raf(1420, 250, 330, -0.15), { tip: 'araba', x: 1490, y: 165 },
      raf(1080, 420, 330), cicek(350, 900)
    ],
    tepsi: [{ tip: 'kova', adet: 1 }, { tip: 'boru', adet: 1 }],
    yuvalar: [
      { tip: 'kova', x: 973, y: 359, aci: 0, ayna: -1 },
      { tip: 'boru', x: 620, y: 741, aci: 0, ayna: -1 }
    ],
    giris: 'Orman çiçeği çok susamış, araba da yola çıkmaya hazır.', bitis: 'Şırıl şırıl aktı, çiçek kocaman açtı!'
  });

  // 27 — iki top yarışı: kırmızı sola → (boru) → sepet; mavi sağa → (boru) → duvar → (rampa) → kavanoz
  bolum(27, 56, 'Kelebek Yarışı', 'iki top iki yana gider, ortada buluşur', {
    sure: 15, hepsi: true,
    sabit: [
      raf(640, 200, 330, -0.2), raf(960, 200, 330, 0.2), top(725, 130, KIRMIZI), top(875, 130, MAVI),
      direk(800, 420, 990), sepet(690, 945), kavanoz(1230, 920)
    ],
    tepsi: [{ tip: 'boru', adet: 2 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'boru', x: 482, y: 515, aci: 0, ayna: 1 },
      { tip: 'boru', x: 1114, y: 478, aci: 0, ayna: -1 },
      { tip: 'rampa', x: 975, y: 735, aci: 0.32, ayna: 1 }
    ],
    giris: 'Kırmızı ve mavi top yarışıyor. İkisi de evine varsın!', bitis: 'İkisi de kazandı, ne tatlı bir yarış oldu!'
  });

  // 28 — gidiş dönüş: top sola gider → (bant) → (boru) geri çevirir → bekleyen arabaya vurur → (rampa) → zil
  bolum(28, 57, 'Uyuyan Araba', 'top gidip döner, arabayı uyandırır', {
    sure: 22,
    sabit: [
      raf(1255, 165, 580, -0.13), top(1500, 85, SARI), raf(545, 245, 180), direk(325, 100, 300),
      raf(792, 420, 300), direk(653, 330, 408), direk(931, 330, 408),
      raf(742, 602, 300, 0.1), raf(975, 620, 190), { tip: 'araba', x: 1005, y: 566 }, raf(1515, 640, 130), zil(1515, 870, 157)
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'boru', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 792, y: 238, aci: 0, ayna: -1 },
      { tip: 'boru', x: 460, y: 460, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1204, y: 688, aci: 0.32, ayna: 1 }
    ],
    giris: 'Küçük araba uyuyor. Top uzun yoldan gelip onu uyandırsın!', bitis: 'Araba uyandı, düt düt gidip zili çaldı!'
  });

  // 29 — balon → (ters boru) yana çıkar → eğik tavanın altından kayar → (pervane) → kavanoz; top → (rampa) → sepet
  bolum(29, 44, 'Baykuşun Bacası', 'balon borudan geçer, top aşağı iner', {
    sure: 15, hepsi: true,
    sabit: [
      balon(480, 900, MAVI), raf(480, 300, 200), raf(850, 430, 360, -0.2),
      raf(890, 275, 130), raf(1080, 170, 240), kavanoz(1310, 110, true),
      raf(1400, 480, 260, -0.15), top(1480, 420, KIRMIZI), sepet(860, 945)
    ],
    tepsi: [{ tip: 'boru', adet: 1 }, { tip: 'pervane', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'boru', x: 551, y: 609, aci: 3.1416, ayna: -1 },
      { tip: 'pervane', x: 890, y: 200, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1130, y: 700, aci: 0.32, ayna: -1 }
    ],
    giris: 'Balon yukarı, top aşağı gidecek. İkisine de yol yapalım!', bitis: 'Balon yıldızlara, top sepete vardı!'
  });

  // 30 — orman şenliği: top → (çark) → raf → demir top → (kova) → (boru) → çiçek; top sepete düşer
  bolum(30, 40, 'Orman Şenliği', 'küçük kutlama: çark, sarkaç ve su', {
    sure: 18, hepsi: true,
    sabit: [
      raf(205, 130, 130, 0.15), raf(362, 150, 200, -0.05), top(185, 83, KIRMIZI),
      raf(695, 501, 260, 0.08), sarkac(893, 200, 1, 0), raf(1015, 521, 150), sepet(890, 945), cicek(1510, 900)
    ],
    tepsi: [{ tip: 'cark', adet: 1 }, { tip: 'kova', adet: 1 }, { tip: 'boru', adet: 1 }],
    yuvalar: [
      { tip: 'cark', x: 462, y: 360, aci: 0, ayna: 1 },
      { tip: 'kova', x: 986, y: 460, aci: 0, ayna: 1 },
      { tip: 'boru', x: 1290, y: 780, aci: 0, ayna: 1 }
    ],
    giris: 'Orman şenliğinde hem çiçek açsın hem sepet dolsun!', bitis: 'Çark döndü, su aktı, çiçek açtı! Şenlik başladı.'
  });
})(window);
