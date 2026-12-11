/* Mucit Feza — bölümler 56–60 (PLAN100.md, bolum56 ajanı). Gece atölyesi. 3 parça + tepside 1 şaşırtmaca; 60 = ara final (4 parça).
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ. Yalnız mevcut 20 tip. */
(function (global) {
  'use strict';
  var B = [];
  // Dikey destek direği ("buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // 56 — Ay Yarışı: çatı gibi iki yamaçta iki top aynı anda yarışır. Kırmızı sola iner (rampa onu sepete yollar),
  //      mavi sağa iner (rampa onu kovaya yollar, kova suyu çiçeğe döker). İkisi de bitirmeli.
  B.push({
    no: 56, sure: 22, ad: 'Ay Yarışı', konu: 'iki top yarışı: sepet ve çiçek', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 640, y: 300, aci: -0.2, ozellik: { w: 360 } },
      { tip: 'raf', x: 960, y: 300, aci: 0.2, ozellik: { w: 360 } },
      { tip: 'top', x: 730, y: 236 },
      { tip: 'top', x: 870, y: 236, ozellik: { renk: '#2f86d6' } },
      direk(400, 520, 960),
      direk(1200, 520, 960),
      { tip: 'raf', x: 1010, y: 751, aci: 0, ozellik: { w: 160 } },
      { tip: 'cicek', x: 900, y: 900, ozellik: { gerek: 3 } },
      { tip: 'sepet', x: 640, y: 945 }
    ],
    tepsi: [{ tip: 'rampa', adet: 2 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 400, y: 500, aci: 0.32, ayna: 1 },
      { tip: 'rampa', x: 1200, y: 500, aci: 0.32, ayna: -1 },
      { tip: 'kova', x: 1020, y: 690, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b56_giris', bitis: 'b56_bitis' }
  });

  // 57 — Gidiş Dönüş: top üst rafta sağa gider → (yürüyen bant kopuk yeri kapatır) → sahnenin sağ ucuna varır, raf biter →
  //      (rampa topu geri yöne çevirir) → alt rafta SOLA yuvarlanır → eksik dominoyu (sende) devirerek zil çalar. Zincir sahneyi bir uçtan öbürüne gidip döner.
  B.push({
    no: 57, sure: 24, ad: 'Gidiş Dönüş', konu: 'zincir sağ uca gidip geri döner: bant, rampa, domino',
    sabit: [
      { tip: 'raf', x: 230, y: 250, aci: 0.1, ozellik: { w: 330 } },
      { tip: 'top', x: 130, y: 190 },
      direk(560, 300, 440),
      { tip: 'raf', x: 1065, y: 275, aci: 0, ozellik: { w: 670 } },
      { tip: 'raf', x: 1490, y: 300, aci: 1.5708, ozellik: { w: 300 } },
      direk(1400, 545, 700),
      { tip: 'raf', x: 1020, y: 780, aci: 0, ozellik: { w: 700 } },
      { tip: 'domino', x: 1120, y: 714 },
      { tip: 'domino', x: 1050, y: 714 },
      { tip: 'domino', x: 910, y: 714 },
      { tip: 'domino', x: 840, y: 714 },
      { tip: 'domino', x: 770, y: 714 },
      { tip: 'zil', x: 655, y: 700, ozellik: { zincir: 130 } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'domino', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 560, y: 275, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1400, y: 520, aci: 0.32, ayna: -1 },
      { tip: 'domino', x: 980, y: 714, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b57_giris', bitis: 'b57_bitis' }
  });

  // 58 — Rüzgârlı Araba: (pervane) araba rafın ucundan atlar → alt rafta kovaya çarpar → (kova) su çiçeğe akar.
  //      Sağ altta balon tavan rafının altında sıkışmış → (ikinci pervane) balonu yana üfler → balon yukarı süzülüp yıldız kavanozuna girer.
  B.push({
    no: 58, sure: 26, ad: 'Rüzgârlı Araba', konu: 'pervane arabayı iter, ikinci pervane balonu uçurur', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 270, y: 450, aci: 0, ozellik: { w: 420 } },
      { tip: 'araba', x: 340, y: 380 },
      { tip: 'raf', x: 770, y: 650, aci: 0, ozellik: { w: 460 } },
      { tip: 'cicek', x: 1060, y: 900, ozellik: { gerek: 3 } },
      { tip: 'raf', x: 1380, y: 600, aci: 0, ozellik: { w: 260 } },
      { tip: 'balon', x: 1380, y: 880 },
      { tip: 'raf', x: 1190, y: 776, aci: 0, ozellik: { w: 130 } },
      { tip: 'yildiz_kavanoz', x: 1500, y: 330, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'pervane', adet: 2 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 100, y: 364, aci: 0, ayna: 1 },
      { tip: 'kova', x: 975, y: 589, aci: 0, ayna: 1 },
      { tip: 'pervane', x: 1190, y: 700, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b58_giris', bitis: 'b58_bitis' }
  });

  // 59 — Huni ve Boru: top üst rafta sağa gider → (yürüyen bant kopuk yeri kapatır) → ikinci rafın ucundan düşer → (rampa) →
  //      huni yutar → (boru topu sola çevirir) → duvara çarpıp sepete düşer.
  B.push({
    no: 59, sure: 26, ad: 'Huni ve Boru', konu: 'bant, rampa, huni ve boru: top sepete varır',
    sabit: [
      { tip: 'raf', x: 160, y: 110, aci: 0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 60, y: 55 },
      direk(470, 165, 260),
      { tip: 'raf', x: 780, y: 137, aci: 0, ozellik: { w: 300 } },
      direk(1030, 275, 380),
      { tip: 'huni', x: 1330, y: 400 },
      { tip: 'raf', x: 1030, y: 760, aci: 1.5708, ozellik: { w: 200 } },
      { tip: 'sepet', x: 1090, y: 945 }
    ],
    tepsi: [{ tip: 'boru', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 470, y: 137, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1030, y: 250, aci: 0.32, ayna: 1 },
      { tip: 'boru', x: 1259, y: 689, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b59_giris', bitis: 'b59_bitis' }
  });

  // 60 — ARA FİNAL "Yıldızlar Gecesi" (hedefHepsi: sepet + zil + çiçek + yıldız kavanozu). Dört makine, dört parça:
  //  SOL ÜST: top üst rafta sağa gider → (bant kopuk yeri kapatır) → (rampa) → duvara çarpıp sepete düşer.
  //  SAĞ ÜST: asılı demir top (sarkaç) sallanıp rafta bekleyen topu iter → top (kova) devirir → su çiçeğe akar.
  //  SOL ALT: balon tavan rafının altında sıkışmış → (pervane) yana üfler → balon asılı zile değip süzülerek yıldız kavanozuna girer. Şaşırtmaca: kutu.
  B.push({
    no: 60, sure: 36, ad: 'Yıldızlar Gecesi', konu: 'ara final: bant, rampa, kova, pervane; dört hedef', hedefHepsi: true,
    sabit: [
      // sol üst makine
      { tip: 'raf', x: 330, y: 140, aci: 0.1, ozellik: { w: 190 } },
      { tip: 'top', x: 305, y: 85 },
      direk(590, 190, 320),
      direk(860, 400, 520),
      { tip: 'raf', x: 830, y: 130, aci: 1.5708, ozellik: { w: 140 } },
      { tip: 'raf', x: 1120, y: 450, aci: 1.5708, ozellik: { w: 240 } },
      { tip: 'sepet', x: 1030, y: 945 },
      direk(1130, 780, 960),
      direk(937, 780, 960),
      // sağ üst makine
      { tip: 'raf', x: 1400, y: 70, aci: 0, ozellik: { w: 160 } },
      { tip: 'sarkac', x: 1400, y: 120, ayna: 1, ozellik: { bas: 0.5 } },
      { tip: 'top', x: 1310, y: 380, ozellik: { renk: '#2f86d6' } },
      { tip: 'raf', x: 1285, y: 423, aci: 0, ozellik: { w: 130 } },
      { tip: 'raf', x: 1215, y: 621, aci: 0, ozellik: { w: 130 } },
      { tip: 'cicek', x: 1390, y: 900, ozellik: { gerek: 3 } },
      // sol alt makine
      { tip: 'raf', x: 520, y: 700, aci: 0, ozellik: { w: 220 } },
      { tip: 'balon', x: 580, y: 900 },
      { tip: 'raf', x: 730, y: 835, aci: 0, ozellik: { w: 130 } },
      { tip: 'yildiz_kavanoz', x: 190, y: 550, ozellik: { ters: true } },
      { tip: 'raf', x: 330, y: 516, aci: 0, ozellik: { w: 110 } },
      { tip: 'zil', x: 330, y: 600, ozellik: { zincir: 0 } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'kova', adet: 1 }, { tip: 'pervane', adet: 1 }, { tip: 'kutu', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 590, y: 167, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 860, y: 340, aci: 0.32, ayna: 1 },
      { tip: 'kova', x: 1215, y: 560, aci: 0, ayna: 1 },
      { tip: 'pervane', x: 730, y: 771, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b60_giris', bitis: 'b60_bitis' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
