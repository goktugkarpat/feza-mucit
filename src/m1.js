/* 1. kapı bölümleri 1–10 (1–5 bal odası, 6–10 sera). Sözleşme: ../SOZLESME.md, parçalar: SPEC.md, PLAN100.md
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri. Dik kısa raflar = parçanın oturacağı ayaklar. */
(function (g) {
  'use strict';
  var L = g.BOLUMLER = g.BOLUMLER || [], DIK = 1.5708;
  function bolum(o) { o.yeni = true; o.sesler = { giris: 'm' + o.no + '_giris', bitis: 'm' + o.no + '_bitis' }; L.push(o); }
  function raf(x, y, w, aci) { return { tip: 'raf', x: x, y: y, aci: aci || 0, ozellik: { w: w } }; }
  function ayak(x, y, w) { return raf(x, y, w || 44, DIK); }
  function rampa(x, y, aci, yon, w) { return { tip: 'rampa', x: x, y: y, aci: aci, ayna: yon, ozellik: w ? { w: w } : {} }; }
  function top(x, y, renk, r, yog) { var o = { renk: renk }; if (r) o.r = r; if (yog) o.yogunluk = yog; return { tip: 'top', x: x, y: y, ozellik: o }; }
  function dom(x, rafY) { return { tip: 'domino', x: x, y: rafY - 66 }; }
  function zil(x, y, zincir) { return { tip: 'zil', x: x, y: y, ozellik: { zincir: zincir == null ? y - 62 : zincir } }; }
  function sepet(x, y) { return { tip: 'sepet', x: x, y: y || 945 }; }
  var KIRMIZI = '#e2574c', MAVI = '#4f8fd6', SARI = '#f2b52c', YESIL = '#45b36a', MOR = '#a465d6';

  // 1 — Kopuk yol: top sağ üstten sola iner; ortadaki boşluğa tahta → uçta zile çarpar, sepete düşer.
  bolum({
    no: 1, eski: 1, ad: 'Kopuk Yol', konu: 'aşağı yuvarlanma', hedefHepsi: true, sure: 10,
    sabit: [
      rampa(1290, 230, 0.32, -1), top(1390, 142, SARI),
      raf(640, 500, 380, 0.08), zil(300, 560), rampa(560, 760, 0.3, -1, 270), sepet(345)
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }],
    yuvalar: [{ tip: 'rampa', x: 1028, y: 370, aci: 0.32, ayna: -1 }],
    soz: { giris: 'Yolun ortası kopmuş! Sarı top sepete nasıl iner?', bitis: 'Top yuvarlandı, zili çaldı, sepete düştü!' }
  });
  L[L.length - 1].sabit[2].ayna = -1;

  // 2 — Domino merdiveni: üst sıranın eksik dominosu → son domino topu aşağı iter → ikinci sıra → top sepete.
  bolum({
    no: 2, eski: 2, ad: 'Domino Merdiveni', konu: 'itme ve zincirleme', hedefHepsi: true, sure: 12,
    sabit: [
      rampa(200, 200, 0.4, 1, 220), top(130, 110, KIRMIZI),
      raf(540, 400, 460), dom(420, 400), dom(490, 400), dom(630, 400), dom(690, 400), top(757, 357, MAVI),
      rampa(862, 580, 0.35, 1, 280), raf(1180, 690, 400), dom(1090, 690), dom(1160, 690), dom(1230, 690), dom(1300, 690), top(1367, 647, YESIL),
      sepet(1425)
    ],
    tepsi: [{ tip: 'domino', adet: 1 }],
    yuvalar: [{ tip: 'domino', x: 560, y: 334, aci: 0, ayna: 1 }],
    soz: { giris: 'Taşlar sırayla devrilecek ama biri eksik!', bitis: 'Tık tık tık! Bütün taşlar birbirini devirdi.' }
  });

  // 3 — Zıp zıp yolu: üç yaylı parkurun ortası boş → top üç kez zıplar, yüksekteki sepete girer.
  bolum({
    no: 3, eski: 3, ad: 'Zıp Zıp Yolu', konu: 'sekme', sure: 12,
    sabit: [
      rampa(1430, 280, 0.32, -1, 250), top(1520, 200, MOR),
      { tip: 'yay', x: 1125, y: 965 }, ayak(762, 988, 24), ayak(918, 988, 24), { tip: 'yay', x: 590, y: 965 },
      raf(395, 640, 220), sepet(395, 574)
    ],
    tepsi: [{ tip: 'yay', adet: 1 }],
    yuvalar: [{ tip: 'yay', x: 840, y: 965, aci: 0, ayna: 1 }],
    soz: { giris: 'Mor topun sepeti yukarıda kalmış. Oraya nasıl çıkacak?', bitis: 'Hop, hop, hop! Ne güzel zıpladı!' }
  });

  // 4 — Uçan top: küçük top tahterevallinin alçak ucuna oturur, ağır top öteki uca düşer → küçük top uçup zili çalar, ağır top sepete kayar.
  bolum({
    no: 4, eski: 4, ad: 'Uçan Top', konu: 'kaldıraç', hedefHepsi: true, sure: 12,
    sabit: [
      rampa(1210, 150, 0.25, 1, 220), rampa(1220, 350, 0.28, -1, 440), ayak(1442, 240, 100), top(1130, 68, KIRMIZI, 50, 3),
      rampa(380, 560, 0.35, 1, 260), top(290, 470, SARI, 38, 0.5), ayak(525, 820, 110), raf(720, 861, 120),
      zil(615, 310), sepet(945)
    ],
    tepsi: [{ tip: 'kaldirac', adet: 1 }],
    yuvalar: [{ tip: 'kaldirac', x: 720, y: 780, aci: 0.42, ayna: -1 }],
    soz: { giris: 'Küçük top yüksekteki zile uçmak istiyor. Büyük top da sepetine!', bitis: 'Büyük top indi, küçük top havalanıp zili çaldı!' }
  });

  // 5 — Su kaydırağı: top kovaya çarpar, su kaydıraktan uzaktaki çiçeklere akar.
  bolum({
    no: 5, eski: 5, ad: 'Su Kaydırağı', konu: 'devrilme ve su', hedefHepsi: true, sure: 12,
    sabit: [
      rampa(1330, 240, 0.32, -1), top(1430, 152, MAVI),
      raf(1060, 411, 190), ayak(690, 636), ayak(850, 584),
      { tip: 'cicek', x: 460, y: 900, ozellik: { gerek: 4 } }
    ],
    tepsi: [{ tip: 'kova', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'kova', x: 1030, y: 350, aci: 0, ayna: -1 },
      { tip: 'rampa', x: 770, y: 560, aci: 0.32, ayna: -1 }
    ],
    soz: { giris: 'Çiçek çok uzakta ve susamış. Suyu ona ulaştıralım!', bitis: 'Su kaydıraktan aktı, çiçek gülümsedi!' }
  });

  // 6 — Rüzgâr: raftaki üç top üflenince sırayla uçar, eğik tahtadan geri dönüp kavanoza dolar.
  bolum({
    no: 6, eski: 6, ad: 'Üç Uçan Top', konu: 'rüzgâr ile itme', sure: 12,
    sabit: [
      raf(1140, 330, 460), top(1160, 287, KIRMIZI), top(1080, 287, SARI), top(1000, 287, MAVI),
      rampa(680, 600, 0.35, 1, 340), { tip: 'yildiz_kavanoz', x: 1000, y: 920 }
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }],
    yuvalar: [{ tip: 'pervane', x: 1290, y: 251, aci: 0, ayna: -1 }],
    soz: { giris: 'Toplar rafta uyuyor. Onları kim uçuracak?', bitis: 'Rüzgâr esti, toplar uçtu!' }
  });

  // 7 — Huni uçan topu yakalar, altındaki yay yüksekteki sepete fırlatır.
  bolum({
    no: 7, eski: 9, ad: 'Yakala ve Zıplat', konu: 'huni ve yay', hedefHepsi: true, sure: 12,
    sabit: [
      rampa(330, 210, 0.55, 1, 340), top(220, 90, YESIL),
      ayak(602, 988, 24), ayak(758, 988, 24), raf(1095, 640, 220), sepet(1095, 574)
    ],
    tepsi: [{ tip: 'huni', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'huni', x: 692, y: 470, aci: 0, ayna: 1 },
      { tip: 'yay', x: 688, y: 945, aci: 0.18, ayna: 1 }
    ],
    soz: { giris: 'Yeşil top hep uçup kaçıyor. Onu yakalayıp yukarı gönderelim!', bitis: 'Huni yakaladı, yay fırlattı!' }
  });

  // 8 — Sandık çukuru doldurur → top geçer → domino sırası (biri eksik) → sarı top zikzakla sepete.
  bolum({
    no: 8, eski: 22, ad: 'Sandık Köprü', konu: 'sandıkla köprü kurma', hedefHepsi: true, sure: 14,
    sabit: [
      rampa(1370, 250, 0.32, -1, 340), top(1470, 155, KIRMIZI),
      raf(1110, 341, 190), ayak(1026, 375, 90), ayak(884, 375, 90), raf(955, 431, 164),
      raf(660, 341, 460), dom(720, 341), dom(580, 341), dom(510, 341), top(443, 298, SARI),
      rampa(480, 560, 0.3, 1), rampa(820, 740, 0.3, 1), sepet(1090)
    ],
    tepsi: [{ tip: 'kutu', adet: 1 }, { tip: 'domino', adet: 1 }],
    yuvalar: [
      { tip: 'kutu', x: 955, y: 375, aci: 0, ayna: 1 },
      { tip: 'domino', x: 650, y: 275, aci: 0, ayna: 1 }
    ],
    soz: { giris: 'Yolda derin bir çukur var. Top nasıl geçecek?', bitis: 'Sandık köprü oldu, top karşıya geçti!' }
  });

  // 9 — İki yol: soldaki top huniden kavanoza, sağdaki top zikzak tahtalardan sepete.
  bolum({
    no: 9, eski: 14, ad: 'İki Yol', konu: 'iki yol aynı anda', hedefHepsi: true, sure: 12,
    sabit: [
      rampa(260, 260, 0.5, 1, 300), top(160, 150, MOR), { tip: 'yildiz_kavanoz', x: 500, y: 920 },
      rampa(1000, 200, 0.32, 1, 260), top(910, 115, SARI),
      rampa(970, 780, 0.25, 1, 320), ayak(802, 690, 110), sepet(1220)
    ],
    tepsi: [{ tip: 'huni', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'huni', x: 500, y: 600, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1300, y: 560, aci: 0.4, ayna: -1 }
    ],
    soz: { giris: 'İki top, iki ayrı yol! İkisi de evine varsın.', bitis: 'Biri kavanoza, biri sepete. İkisi de vardı!' }
  });

  // 10 — Sera makinesi: rüzgâr → top → rampa → dominolar → ikinci top → kova → su → çiçek
  bolum({
    no: 10, eski: 10, ad: 'Sera Makinesi', konu: 'zincirleme makine', hedefHepsi: true, sure: 16,
    sabit: [
      raf(170, 190, 300), top(160, 147, SARI),
      raf(955, 470, 550), dom(765, 470), dom(840, 470), dom(915, 470), dom(990, 470), dom(1065, 470), dom(1140, 470), top(1217, 427, KIRMIZI),
      rampa(1160, 655, 0.25, -1, 330), raf(893, 781, 180), { tip: 'kova', x: 863, y: 720, ayna: -1 }, { tip: 'cicek', x: 655, y: 900 }
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 75, y: 111, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 540, y: 350, aci: 0.32, ayna: 1 }
    ],
    soz: { giris: 'Kocaman bir sera makinesi! İki parçası eksik kalmış.', bitis: 'Rüzgâr, top, taşlar, su… Çiçek açtı!' }
  });
})(window);
