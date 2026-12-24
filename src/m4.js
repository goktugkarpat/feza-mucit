/* Mucit Feza — 1. kapı, bölümler 31–40. 31–35 çatı katı, 36–40 oyuncak tren garı.
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. Tepside yalnız gerekli parçalar.
   Tanıtım sırası: 31 mıknatıs, 32 fırlatıcı, 33 asansör, 34 düğme + kapı, 35 sihirli tüp, 36 ampul; 37–39 birleşimler, 40 oda finali. */
(function (g) {
  'use strict';
  var B = g.BOLUMLER = g.BOLUMLER || [];
  // dikey direk: x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }
  function sagDirek(x, y1, y2) { var d = direk(x, y1, y2); d.aci = -1.5708; return d; }   // köşebentleri sağda (solundaki sepete değmesin)
  function raf(x, y, w, aci) { return { tip: 'raf', x: x, y: y, aci: aci || 0, ozellik: { w: w } }; }
  // rampa yerinin iki kısa ayağı ("burada bir tahta eksik"); yon: 1 sağa iner, -1 sola iner
  function ayak(x, y, yon) { return [direk(x - 100, y - yon * 33 + 14, y - yon * 33 + 58), direk(x + 100, y + yon * 33 + 14, y + yon * 33 + 58)]; }

  // 31 — demir top sağdan sola iner, boşluğa düşerken mıknatıs onu kendine çeker; raftan dönüp öbür yöne kayar
  B.push({
    no: 31, yeni: true, eski: 61, sure: 16, ad: 'Mıknatıslı Baca', konu: 'mıknatıs demir topu yana çeker, rampa geri çevirir',
    sabit: [
      raf(1290, 210, 420, -0.15), { tip: 'top', x: 1400, y: 160, ozellik: { metal: true } },
      direk(738, 310, 470),
      raf(660, 650, 300), raf(910, 712, 230, 0.3),
      direk(400, 580, 810)
    ].concat(ayak(550, 800, 1), [sagDirek(882, 790, 960), { tip: 'sepet', x: 795, y: 945 }]),
    tepsi: [{ tip: 'miknatis', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [{ tip: 'miknatis', x: 800, y: 390, aci: 0, ayna: 1 }, { tip: 'rampa', x: 550, y: 800, aci: 0.32, ayna: 1 }],
    soz: { giris: 'Bu top demirden. Onu sepete götürecek makineyi kurar mısın?', bitis: 'Demir top mıknatısı görünce yolunu değiştirdi.' },
    sesler: { giris: 'm31_giris', bitis: 'm31_bitis' }
  });

  // 32 — fırlatıcı ilk kez: top huniden kaşığa düşer, bacanın üstünden uçar, zile çarpıp kavanoza iner
  B.push({
    no: 32, yeni: true, eski: 64, sure: 18, ad: 'Bacanın Üstünden', konu: 'fırlatıcı topu bacanın üstünden uçurur', hedefHepsi: true,
    sabit: [
      raf(760, 180, 340, 0.12), { tip: 'top', x: 640, y: 125 }
    ].concat(ayak(1110, 380, 1), [
      { tip: 'zil', x: 1450, y: 536, ozellik: { zincir: 300 } }, { tip: 'huni', x: 1385, y: 672 },
      direk(1040, 830, 990), direk(1120, 830, 990), raf(1080, 820, 130),
      direk(680, 700, 960), { tip: 'yildiz_kavanoz', x: 770, y: 920 }
    ]),
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'firlatici', adet: 1 }],
    yuvalar: [{ tip: 'rampa', x: 1110, y: 380, aci: 0.32, ayna: 1 }, { tip: 'firlatici', x: 1355, y: 939, aci: 0, ayna: -1 }],
    soz: { giris: 'Top, bacanın öbür yanındaki kavanoza ulaşmak istiyor.', bitis: 'Hop! Top bacanın üstünden uçup kavanoza indi.' },
    sesler: { giris: 'm32_giris', bitis: 'm32_bitis' }
  });

  // 33 — asansör ilk kez: top sağ alttan yukarı çıkar, pervane sola üfler, hazır yay onu zıplatır, zil çalar
  B.push({
    no: 33, yeni: true, eski: 66, sure: 22, ad: 'Çatıya Çıkan Top', konu: 'asansör topu çatıya çıkarır, pervane üfler, yay zile zıplatır',
    sabit: [
      raf(1290, 899, 120), { tip: 'top', x: 1290, y: 853, ozellik: { renk: '#f2b51f' } },
      direk(1470, 592, 960),
      raf(961, 637, 460, -0.1),
      { tip: 'yay', x: 560, y: 965 },
      { tip: 'zil', x: 430, y: 470, ozellik: { zincir: 260 } }
    ],
    tepsi: [{ tip: 'asansor', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [{ tip: 'asansor', x: 1290, y: 900, aci: 0, ayna: 1 }, { tip: 'pervane', x: 1470, y: 516, aci: 0, ayna: -1 }],
    soz: { giris: 'Sarı top aşağıda kalmış. Yukarıdaki zili çalmasına yardım eder misin?', bitis: 'Top yukarı çıktı, sonra zıpladı ve zili çaldı!' },
    sesler: { giris: 'm33_giris', bitis: 'm33_bitis' }
  });

  // 34 — düğme ve kapı ilk kez: top düğmeye düşer, uzaktaki kapı açılır, çatıdaki araba yola çıkıp kovayı devirir
  B.push({
    no: 34, yeni: true, eski: 68, sure: 22, ad: 'Uzaktan Açılan Kapı', konu: 'düğme kapıyı açar, araba iner, kova çiçeği sular',
    sabit: [
      raf(230, 210, 340, 0.15), { tip: 'top', x: 110, y: 150 },
      raf(500, 500, 220), direk(600, 420, 489), direk(500, 511, 960),
      raf(1360, 300, 300, -0.2), { tip: 'araba', x: 1420, y: 230, aci: -0.2 }, { tip: 'kapi', x: 1275, y: 236, ozellik: { kanal: 1, h: 140 } },
      raf(1030, 570, 440), direk(1030, 581, 960),
      { tip: 'cicek', x: 680, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'dugme', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [{ tip: 'dugme', x: 490, y: 469, aci: 0, ayna: 1 }, { tip: 'kova', x: 870, y: 509, aci: 0, ayna: -1 }],
    soz: { giris: 'Araba kapının arkasında bekliyor. Çiçek de çok susamış.', bitis: 'Top bastı, kapı açıldı, araba çiçeği suladı!' },
    sesler: { giris: 'm34_giris', bitis: 'm34_bitis' }
  });

  // 35 — sihirli tüp ilk kez: top alttaki tüpte kaybolur, çatının öbür ucundan çıkar
  B.push({
    no: 35, yeni: true, eski: 77, sure: 24, ad: 'Kaybolan Top', konu: 'mor tüpler topu yukarı ışınlar, rampa huniye götürür, mavi tüpler sepete',
    sabit: [
      raf(240, 330, 380, 0.14), { tip: 'top', x: 110, y: 262, ozellik: { renk: '#9b59d0' } },
      raf(530, 570, 180), direk(530, 581, 960),
      direk(738, 330, 960),
      raf(1470, 266, 200)
    ].concat(ayak(1190, 380, -1), [
      { tip: 'huni', x: 890, y: 640 }, { tip: 'isinlayici', x: 890, y: 916, aci: 0, ozellik: { cift: 2 } },
      { tip: 'isinlayici', x: 1490, y: 740, aci: -1.5708, ozellik: { cift: 2 } }, raf(1480, 816, 200), direk(1040, 740, 960), { tip: 'sepet', x: 1130, y: 945 }
    ]),
    tepsi: [{ tip: 'isinlayici', adet: 2 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [{ tip: 'isinlayici', x: 530, y: 480, aci: 0, ayna: 1 }, { tip: 'isinlayici', x: 1490, y: 190, aci: -1.5708, ayna: 1 }, { tip: 'rampa', x: 1190, y: 380, aci: 0.32, ayna: -1 }],
    soz: { giris: 'Yüksek duvar yolu kapatmış. Mor top öbür yana nasıl geçer?', bitis: 'Top burada kayboldu, orada ortaya çıktı!' },
    sesler: { giris: 'm35_giris', bitis: 'm35_bitis' }
  });

  // 36 — ampul ilk kez: gar karanlık; top zıplayıp bir lambaya değince peronun bütün lambaları yanar
  B.push({
    no: 36, yeni: true, eski: 73, sure: 22, ad: 'Garın Lambaları', konu: 'rampa, bant, yay: top lambaya değer, hepsi yanar', hedefHepsi: true,
    sabit: [
      raf(1390, 190, 320, -0.12), { tip: 'top', x: 1510, y: 130 }
    ].concat(ayak(1090, 330, -1), [
      direk(760, 520, 960),
      raf(420, 760, 190),
      { tip: 'ampul', x: 210, y: 330, ozellik: { asili: true, acar: 1, kanal: 1 } },
      { tip: 'ampul', x: 345, y: 330, ozellik: { asili: true, acar: 1, kanal: 1 } },
      { tip: 'ampul', x: 480, y: 330, ozellik: { asili: true, acar: 1, kanal: 1 } },
      { tip: 'ampul', x: 980, y: 908, ozellik: { kanal: 1 } },
      { tip: 'ampul', x: 1200, y: 908, ozellik: { kanal: 1 } },
      { tip: 'ampul', x: 1420, y: 908, ozellik: { kanal: 1 } }
    ]),
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [{ tip: 'rampa', x: 1090, y: 330, aci: 0.32, ayna: -1 }, { tip: 'bant', x: 760, y: 490, aci: 0, ayna: -1 }, { tip: 'yay', x: 420, y: 725, aci: 0, ayna: 1 }],
    soz: { giris: 'Oyuncak gar karanlık kalmış. Lambaları yakalım mı?', bitis: 'Bir lamba yandı, bütün gar aydınlandı!' },
    sesler: { giris: 'm36_giris', bitis: 'm36_bitis' }
  });

  // 37 — lamba yanınca gar kapısı açılır, araba raylardan geçip varış zilini çalar
  B.push({
    no: 37, yeni: true, eski: 74, sure: 26, ad: 'Yolcu Kalmasın', konu: 'top lambayı yakar, kapı açılır, araba raydan geçip zili çalar', hedefHepsi: true,
    sabit: [
      raf(200, 170, 300, 0.12), { tip: 'top', x: 90, y: 118 }
    ].concat(ayak(480, 320, 1), [
      { tip: 'ampul', x: 760, y: 395, ozellik: { asili: true, acar: 2 } },
      raf(710, 510, 220), direk(610, 440, 500), direk(810, 440, 500),
      raf(330, 570, 400, 0.2), { tip: 'araba', x: 220, y: 486, aci: 0.2 }, { tip: 'kapi', x: 370, y: 497, ozellik: { kanal: 2, h: 140 } },
      raf(1050, 690, 260), direk(1050, 701, 960)
    ], ayak(1330, 780, 1), [
      { tip: 'zil', x: 1530, y: 830, ozellik: { zincir: 420 } }
    ]),
    tepsi: [{ tip: 'rampa', adet: 2 }, { tip: 'bant', adet: 1 }],
    yuvalar: [{ tip: 'rampa', x: 480, y: 320, aci: 0.32, ayna: 1 }, { tip: 'bant', x: 740, y: 690, aci: 0, ayna: 1 }, { tip: 'rampa', x: 1330, y: 780, aci: 0.32, ayna: 1 }],
    soz: { giris: 'Araba kalkış lambasını bekliyor. Varınca zili çalacak.', bitis: 'Lamba yandı, araba kalktı, varış zili çaldı!' },
    sesler: { giris: 'm37_giris', bitis: 'm37_bitis' }
  });

  // 38 — tepedeki tramvay arabayı taşıyıp bırakır; araba topa çarpar, top aşağı yoldan geri döner
  B.push({
    no: 38, yeni: true, eski: 67, sure: 28, ad: 'Tepedeki Tramvay', konu: 'tramvay arabayı bırakır, araba topa çarpar, top geri döner',
    sabit: [
      { tip: 'asansor', x: 1430, y: 180, ayna: -1, ozellik: { yon: 'yatay', yol: 340, hiz: 130, egim: -0.45 } }, { tip: 'araba', x: 1430, y: 126 }
    ].concat(ayak(830, 340, -1), [
      raf(240, 450, 300), { tip: 'top', x: 150, y: 407, ozellik: { renk: '#3fae5a' } },
      raf(295, 610, 560, 0.18)
    ], ayak(740, 730, 1), [
      { tip: 'sepet', x: 1072, y: 945 }, sagDirek(1160, 740, 960)
    ]),
    tepsi: [{ tip: 'rampa', adet: 2 }, { tip: 'bant', adet: 1 }],
    yuvalar: [{ tip: 'rampa', x: 830, y: 340, aci: 0.32, ayna: -1 }, { tip: 'bant', x: 540, y: 450, aci: 0, ayna: -1 }, { tip: 'rampa', x: 740, y: 730, aci: 0.32, ayna: 1 }],
    soz: { giris: 'Tramvay arabayı getiriyor. Yeşil top sepete varsın.', bitis: 'Araba itti, yeşil top dönüp sepete girdi.' },
    sesler: { giris: 'm38_giris', bitis: 'm38_bitis' }
  });

  // 39 — balon tavandaki düğmeye değer, kapı açılır; top geri dönüp uçar, kova çiçeği sular
  B.push({
    no: 39, yeni: true, eski: 79, sure: 30, ad: 'Balonlu Makinist', konu: 'pervane, balon düğmesi, rampa, fırlatıcı, kova',
    sabit: [
      raf(400, 430, 200), { tip: 'balon', x: 430, y: 510 }, raf(220, 606, 130), direk(1000, 10, 130), { tip: 'dugme', x: 890, y: 58, aci: 3.1416, ozellik: { kanal: 1 } },
      raf(1420, 240, 250, -0.25), { tip: 'top', x: 1505, y: 170, ozellik: { renk: '#2f86d6' } }, { tip: 'kapi', x: 1315, y: 180, ozellik: { kanal: 1, h: 160 } }
    ].concat(ayak(1140, 430, -1), [
      { tip: 'huni', x: 880, y: 650 },
      raf(1360, 880, 150), direk(1360, 891, 960),
      { tip: 'cicek', x: 1530, y: 900, ozellik: { gerek: 3 } }
    ]),
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'firlatici', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [{ tip: 'pervane', x: 220, y: 530, aci: 0, ayna: 1 }, { tip: 'rampa', x: 1140, y: 430, aci: 0.32, ayna: -1 }, { tip: 'firlatici', x: 915, y: 939, aci: 0, ayna: 1 }, { tip: 'kova', x: 1360, y: 819, aci: 0, ayna: 1 }],
    soz: { giris: 'Balon yukarıdaki düğmeye basabilir mi? Çiçek su bekliyor.', bitis: 'Balon bastı, top uçtu, çiçek suya kavuştu!' },
    sesler: { giris: 'm39_giris', bitis: 'm39_bitis' }
  });

  // 40 — gar şenliği: solda mıknatıs + tüp (zil, sepet), sağda asansör + pervane (lambalar)
  B.push({
    no: 40, yeni: true, eski: 80, sure: 32, ad: 'Gar Şenliği', konu: 'mıknatıs, tüp, asansör, pervane: zil, sepet ve lambalar', hedefHepsi: true,
    sabit: [
      raf(140, 240, 240, 0.15), { tip: 'top', x: 80, y: 187, ozellik: { metal: true } },
      { tip: 'zil', x: 410, y: 500, ozellik: { zincir: 300 } }, direk(600, 60, 420), { tip: 'huni', x: 410, y: 715 },
      { tip: 'isinlayici', x: 410, y: 916, aci: 0 },
      raf(750, 190, 160), { tip: 'sepet', x: 750, y: 945 },
      raf(1400, 899, 120), { tip: 'top', x: 1400, y: 853, ozellik: { renk: '#f2b51f' } }, direk(1550, 592, 960),
      raf(1130, 632, 340, -0.1),
      { tip: 'ampul', x: 875, y: 650, ozellik: { asili: true, acar: 1 } },
      { tip: 'ampul', x: 1130, y: 230, ozellik: { asili: true, kanal: 1 } },
      { tip: 'ampul', x: 1400, y: 230, ozellik: { asili: true, kanal: 1 } }
    ],
    tepsi: [{ tip: 'miknatis', adet: 1 }, { tip: 'isinlayici', adet: 1 }, { tip: 'asansor', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [{ tip: 'miknatis', x: 600, y: 480, aci: 0, ayna: -1 }, { tip: 'isinlayici', x: 750, y: 285, aci: 3.1416, ayna: 1 }, { tip: 'asansor', x: 1400, y: 900, aci: 0, ayna: 1 }, { tip: 'pervane', x: 1550, y: 516, aci: 0, ayna: -1 }],
    soz: { giris: 'Garda şenlik var! Zil, sepet ve lambalar seni bekliyor.', bitis: 'Zil çaldı, lambalar yandı, gar bayram yerine döndü!' },
    sesler: { giris: 'm40_giris', bitis: 'm40_bitis' }
  });
})(window);
