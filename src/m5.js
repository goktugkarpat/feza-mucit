/* Mucit Feza — 1. kapı, bölüm 41–50 (41–45 balonlu gözlem evi, 46–50 altın salon). Uzun zincirler, 3–4 parça; tepsideki her parça gerekli.
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. */
(function (global) {
  'use strict';
  var B = [], MAVI = '#2f86d6', YESIL = '#3fae5a', SARI = '#f2b51f', MOR = '#9b59d0';
  // Dik destek direği: x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }
  // Tahta, ÜST yüzeyinin iki ucuyla: sol (x1,y1) → sağ (x2,y2)
  function yuzey(x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
    return { tip: 'raf', x: Math.round((x1 + x2) / 2 - Math.sin(a) * 11), y: Math.round((y1 + y2) / 2 + Math.cos(a) * 11), aci: Math.round(a * 10000) / 10000, ozellik: { w: Math.round(L) } };
  }
  function ekle(b) { b.yeni = true; b.sesler = { giris: 'm' + b.no + '_giris', bitis: 'm' + b.no + '_bitis' }; B.push(b); }

  // 41 — balon rafın altında sıkışmış → (pervane) sola üfler → balon tavandaki düğmeye basar → sağ üstteki kapı açılır → mavi top
  //      (rampa)(rampa) zikzak iner → yıldız kavanozu.
  ekle({
    no: 41, eski: 84, sure: 30, ad: 'Balon Nöbetçisi', konu: 'balon tavandaki düğmeye basar, top yıldız kavanozuna iner',
    sabit: [
      { tip: 'raf', x: 640, y: 400, ozellik: { w: 260 } },
      { tip: 'balon', x: 700, y: 455 },
      { tip: 'raf', x: 860, y: 561, ozellik: { w: 150 } },
      { tip: 'dugme', x: 340, y: 40, aci: 3.1416, ozellik: { kanal: 1 } },
      direk(240, 10, 300),
      { tip: 'raf', x: 780, y: 200, aci: 0.15, ozellik: { w: 360 } },
      { tip: 'top', x: 670, y: 130, ozellik: { renk: MAVI } },
      { tip: 'kapi', x: 800, y: 124, ozellik: { h: 130, kanal: 1 } },
      direk(1588, 330, 560),
      { tip: 'yildiz_kavanoz', x: 1195, y: 920 },
      direk(1095, 355, 520), direk(1425, 666, 960)
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'rampa', adet: 2 }],
    yuvalar: [
      { tip: 'pervane', x: 860, y: 475, ayna: -1 },
      { tip: 'rampa', x: 1095, y: 330, aci: 0.32, ayna: 1 },
      { tip: 'rampa', x: 1425, y: 640, aci: 0.32, ayna: -1 }
    ],
    soz: { giris: 'Balon rafın altında sıkışmış, mavi top da kapının arkasında bekliyor.', bitis: 'Balon kapıyı açtı, top da yıldızların yanına indi!' }
  });

  // 42 — çelik top sağ üstten iner → (mıknatıs) sola çeker, orta rafa konar → (boru) sola döndürür → (yay) → tavandaki ters kavanoz.
  ekle({
    no: 42, eski: 89, sure: 30, ad: 'Yıldız Avcısı', konu: 'mıknatıs, boru ve yay çelik topu yıldız kavanozuna uçurur',
    sabit: [
      yuzey(1240, 170, 1540, 130),
      { tip: 'top', x: 1480, y: 95, ozellik: { metal: true } },
      yuzey(790, 610, 1080, 580),
      direk(690, 440, 590),
      { tip: 'raf', x: 430, y: 936, ozellik: { w: 240 } },
      { tip: 'yildiz_kavanoz', x: 420, y: 420, ozellik: { ters: true } },
      { tip: 'raf', x: 945, y: 486, ozellik: { w: 130 } }, { tip: 'raf', x: 700, y: 881, ozellik: { w: 190 } }
    ],
    tepsi: [{ tip: 'miknatis', adet: 1 }, { tip: 'boru', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'miknatis', x: 960, y: 420, ayna: 1 },
      { tip: 'boru', x: 670, y: 740, ayna: -1 },
      { tip: 'yay', x: 420, y: 890, aci: 0.1, ayna: 1 }
    ],
    soz: { giris: 'Çelik top yıldız kavanozuna gitmek istiyor. Kavanoz çok yukarıda!', bitis: 'Çelik top uçtu, bütün yıldızlar parladı!' }
  });

  // 43 — top sağdan sola iner (rampa, bant) → huniden tüpe → (sihirli tüp) sağda yukarı fırlar → asılı ampul → balonun tavan kapısı kayar →
  //      balon yıldız kavanozuna süzülür.
  ekle({
    no: 43, eski: 83, sure: 36, ad: 'Ters Yağmur', konu: 'tüp topu yukarı fırlatır, ampul balonun kapısını açar', hedefHepsi: true,
    sabit: [
      { tip: 'ampul', x: 900, y: 640, ozellik: { asili: true, acar: 1, ip: 80 } },
      { tip: 'yildiz_kavanoz', x: 1325, y: 400, ozellik: { ters: true, ip: 100 } },
      yuzey(1220, 170, 1540, 130),
      { tip: 'top', x: 1480, y: 95 },
      { tip: 'huni', x: 400, y: 570 },
      { tip: 'isinlayici', x: 400, y: 650, ozellik: { cift: 1 } },
      direk(400, 750, 1000),
      { tip: 'raf', x: 860, y: 936, ozellik: { w: 200 } },
      direk(1240, 660, 900), direk(1410, 660, 900),
      { tip: 'raf', x: 1325, y: 911, ozellik: { w: 200 } },
      { tip: 'kapi', x: 1325, y: 640, aci: 1.5708, ozellik: { h: 190, kanal: 1 } },
      { tip: 'balon', x: 1325, y: 760, ozellik: { renk: SARI } },
      direk(1080, 295, 460), direk(740, 420, 600)
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'isinlayici', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 1080, y: 270, aci: 0.32, ayna: -1 },
      { tip: 'bant', x: 740, y: 400, ayna: -1 },
      { tip: 'isinlayici', x: 860, y: 841, aci: 0.1, ayna: 1 }
    ],
    soz: { giris: 'Top ampulü yakabilirse balon da özgür kalacak.', bitis: 'Ampul yandı, balon yıldızlara kavuştu!' }
  });

  // 44 — asansör arabayı sağda yukarı çıkarır, yatıp bırakır → (rampa) → rafta (düğme)ye basar, uçta zili çalar → kapı açılır →
  //      üst rafta bekleyen mavi top sola yuvarlanır → (kova) → çiçek.
  ekle({
    no: 44, eski: 93, sure: 40, ad: 'Göğe Çıkan Araba', konu: 'araba asansörle çıkar, düğmeye basar, zili çalar; top kovayı devirir', hedefHepsi: true,
    sabit: [
      { tip: 'asansor', x: 1240, y: 820, ayna: 1, ozellik: { yon: 'dikey', yol: 340, egim: -0.4, w: 200 } },
      { tip: 'araba', x: 1240, y: 755 },
      yuzey(500, 703, 845, 652),
      { tip: 'zil', x: 540, y: 630, ozellik: { zincir: 40 } },
      yuzey(620, 262, 960, 206),
      { tip: 'top', x: 910, y: 180, ozellik: { renk: MAVI } },
      { tip: 'kapi', x: 820, y: 172, ozellik: { h: 110, kanal: 1 } },
      { tip: 'cicek', x: 365, y: 900, ozellik: { gerek: 3 } },
      direk(985, 628, 960), { tip: 'raf', x: 600, y: 501, ozellik: { w: 125 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'dugme', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 985, y: 602, aci: 0.32, ayna: -1 },
      { tip: 'dugme', x: 690, y: 664, aci: -0.147, ayna: 1 },
      { tip: 'kova', x: 580, y: 440, ayna: -1 }
    ],
    soz: { giris: 'Araba asansörle göğe çıkıyor, çiçek de susamış.', bitis: 'Araba zili çaldı, çiçek de suyunu içti!' }
  });

  // 45 — KÜÇÜK KUTLAMA: top sola yuvarlanır → (bant) → (rampa) geri döner → (fırlatıcı) sağa uçurur → düğmeye konar → balon evinin çatısı kayar →
  //      sarı balon zile, kırmızı balon (pervane) ile kavanoza uçar.
  ekle({
    no: 45, eski: 99, sure: 40, ad: 'Balon Şenliği', konu: 'uçan top düğmeye konar, balonlar serbest kalır', hedefHepsi: true,
    sabit: [
      yuzey(690, 172, 890, 135),
      { tip: 'top', x: 850, y: 108 },
      direk(90, 180, 350), { tip: 'raf', x: 470, y: 616, ozellik: { w: 230 } },
      { tip: 'raf', x: 1120, y: 650, ozellik: { w: 200 } },
      { tip: 'dugme', x: 1120, y: 627, ozellik: { kanal: 1 } },
      { tip: 'kapi', x: 1420, y: 720, aci: -1.5708, ozellik: { h: 300, kanal: 1 } },
      direk(1226, 540, 684), direk(1262, 755, 1000), direk(1578, 730, 1000),
      { tip: 'balon', x: 1325, y: 800 },
      { tip: 'balon', x: 1520, y: 800, ozellik: { renk: SARI } },
      { tip: 'zil', x: 1520, y: 110, ozellik: { zincir: 40 } },
      { tip: 'raf', x: 1425, y: 516, ozellik: { w: 110 } },
      { tip: 'yildiz_kavanoz', x: 985, y: 130, ozellik: { ters: true } },
      direk(530, 242, 340), direk(250, 435, 640)
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'firlatici', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 530, y: 222, ayna: -1 },
      { tip: 'rampa', x: 250, y: 410, aci: 0.32, ayna: 1 },
      { tip: 'firlatici', x: 470, y: 544, ayna: 1 },
      { tip: 'pervane', x: 1425, y: 430, ayna: -1 }
    ],
    soz: { giris: 'Balonlar evlerinde uyuyor, uzaktaki düğme çatıyı açıyor.', bitis: 'Çatı açıldı, balonlar gökyüzünde şenlik yaptı!' }
  });

  // 46 — ışıklar AŞAĞIDAN YUKARI yanar: alt top (bant) sağdaki ampule → orta top (rampa) soldaki ampule → üst top (sihirli tüp) sağ üstteki sepete.
  ekle({
    no: 46, eski: 91, sure: 45, ad: 'Işık Merdiveni', konu: 'ampuller aşağıdan yukarı yanar, son top sepete ışınlanır', hedefHepsi: true,
    sabit: [
      yuzey(330, 800, 640, 836),
      { tip: 'top', x: 380, y: 768 },
      yuzey(975, 850, 1420, 866),
      { tip: 'ampul', x: 1370, y: 772, ozellik: { acar: 2 } },
      yuzey(1060, 500, 1560, 430),
      { tip: 'top', x: 1500, y: 402, ozellik: { renk: MAVI } },
      { tip: 'kapi', x: 1420, y: 402, ozellik: { kanal: 2, h: 90 } },
      yuzey(330, 662, 775, 636),
      { tip: 'ampul', x: 390, y: 565, ozellik: { acar: 3 } },
      yuzey(330, 240, 760, 300),
      { tip: 'top', x: 385, y: 212, ozellik: { renk: YESIL } },
      { tip: 'kapi', x: 470, y: 212, ozellik: { kanal: 3, h: 90 } },
      { tip: 'raf', x: 860, y: 455, ozellik: { w: 180 } },
      { tip: 'isinlayici', x: 1290, y: 95, aci: 3.1416, ozellik: { cift: 1 } },
      { tip: 'sepet', x: 1290, y: 260 },
      { tip: 'raf', x: 1290, y: 326, ozellik: { w: 170 } },
      direk(808, 882, 1000)
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'isinlayici', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 808, y: 862, ayna: 1 },
      { tip: 'rampa', x: 925, y: 580, aci: 0.32, ayna: -1 },
      { tip: 'isinlayici', x: 860, y: 360, ayna: 1 }
    ],
    soz: { giris: 'Işıklar bu kez aşağıdan yukarıya sırayla yanacak.', bitis: 'Bütün ışıklar yandı, yeşil top sepete ışınlandı!' }
  });

  // 47 — iki makine: kırmızı top sola iner → (rampa) geri döner → (yay) → yüksekteki zil. Çelik top düz rafta durur → (mıknatıs) sola çeker → (kova) → çiçek.
  ekle({
    no: 47, eski: 98, sure: 30, ad: 'Mıknatısla Sulama', konu: 'yay topu zile zıplatır; mıknatıs çelik topu kovaya düşürür', hedefHepsi: true,
    sabit: [
      yuzey(400, 180, 680, 140),
      { tip: 'top', x: 630, y: 112 },
      { tip: 'raf', x: 560, y: 906, ozellik: { w: 240 } },
      { tip: 'zil', x: 650, y: 450, ozellik: { zincir: 60 } },
      { tip: 'raf', x: 910, y: 366, ozellik: { w: 150 } },
      { tip: 'raf', x: 1332, y: 341, ozellik: { w: 330 } },
      { tip: 'top', x: 1204, y: 298, ozellik: { metal: true } },
      { tip: 'raf', x: 1080, y: 461, ozellik: { w: 150 } },
      { tip: 'cicek', x: 1290, y: 900, ozellik: { gerek: 3 } },
      direk(215, 330, 540)
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'yay', adet: 1 }, { tip: 'miknatis', adet: 1 }, { tip: 'kova', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 300, y: 330, aci: 0.32, ayna: 1 },
      { tip: 'yay', x: 560, y: 860, aci: 0, ayna: 1 },
      { tip: 'miknatis', x: 910, y: 300, ayna: 1 },
      { tip: 'kova', x: 1075, y: 400, ayna: 1 }
    ],
    soz: { giris: 'Zil çalsın, kuruyan çiçek de su içsin.', bitis: 'Zil çınladı, çiçek kocaman açtı!' }
  });

  // 48 — sarkaç sola savrulur → dominolar (ikisi eksik) → uçtaki kırmızı top düşer → (boru) sağa döndürür → ampul → sağdaki kapı →
  //      mavi top sola → (rampa) → zil ve sepet.
  ekle({
    no: 48, eski: 95, sure: 45, ad: 'Altın Domino', konu: 'sarkaç, dominolar, boru, ampul, kapı, rampa', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 1170, y: 20, ozellik: { w: 260 } },
      { tip: 'sarkac', x: 1170, y: 42, ayna: 1, ozellik: { bas: 1.1 } },
      yuzey(712, 345, 1150, 345),
      { tip: 'domino', x: 1110, y: 290 },
      { tip: 'domino', x: 1035, y: 290 },
      { tip: 'domino', x: 810, y: 290 },
      { tip: 'top', x: 742, y: 313 },
      yuzey(862, 656, 1330, 675),
      { tip: 'ampul', x: 1280, y: 581, ozellik: { acar: 1 } },
      yuzey(1130, 800, 1560, 735),
      { tip: 'top', x: 1500, y: 707, ozellik: { renk: MAVI } },
      { tip: 'kapi', x: 1420, y: 709, ozellik: { kanal: 1, h: 90 } },
      { tip: 'sepet', x: 770, y: 945 },
      { tip: 'raf', x: 730, y: 685, ozellik: { w: 170 } }, direk(990, 890, 1000)
    ],
    tepsi: [{ tip: 'domino', adet: 2 }, { tip: 'boru', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'domino', x: 960, y: 290 },
      { tip: 'domino', x: 885, y: 290 },
      { tip: 'boru', x: 730, y: 545, ayna: 1 },
      { tip: 'rampa', x: 990, y: 862, aci: 0.25, ayna: -1 }
    ],
    soz: { giris: 'Sarkaç hazır bekliyor. Altın ışığı yakabilir miyiz?', bitis: 'Dominolar devrildi, altın ışık yandı!' }
  });

  // 49 — top asansörle çıkar, tepedeki ampulü yakar (sağ üstte sarı top salınır, zili çalar), rafa yuvarlanır → (sihirli tüp) ... (sihirli tüp) sağ alttan çıkar → (bant) → (fırlatıcı) sola uçurur → sepet.
  ekle({
    no: 49, eski: 97, sure: 45, ad: 'Sihirli Kule', konu: 'asansördeki top ampulü yakar, ışınlanır, uçup sepete konar', hedefHepsi: true,
    sabit: [
      { tip: 'asansor', x: 400, y: 530, ozellik: { yol: 270, w: 200, egim: 0.45 } },
      { tip: 'top', x: 400, y: 486 },
      yuzey(505, 300, 900, 335),
      { tip: 'raf', x: 1490, y: 720, ozellik: { w: 200 } },
      { tip: 'ampul', x: 400, y: 140, ozellik: { asili: true, acar: 1 } },
      yuzey(1190, 225, 1560, 170),
      { tip: 'top', x: 1505, y: 138, ozellik: { renk: SARI } },
      { tip: 'kapi', x: 1420, y: 130, ozellik: { kanal: 1, h: 120 } },
      { tip: 'zil', x: 1060, y: 340, ozellik: { zincir: 60 } },
      yuzey(985, 500, 1290, 500), direk(974, 410, 522), direk(1301, 370, 522),
      { tip: 'raf', x: 930, y: 916, ozellik: { w: 230 } },
      { tip: 'sepet', x: 400, y: 760 }, { tip: 'raf', x: 400, y: 826, ozellik: { w: 190 } },
      direk(905, 200, 330), direk(1230, 745, 960)
    ],
    tepsi: [{ tip: 'isinlayici', adet: 2 }, { tip: 'bant', adet: 1 }, { tip: 'firlatici', adet: 1 }],
    yuvalar: [
      { tip: 'isinlayici', x: 800, y: 294, aci: -1.5708, ayna: 1 },
      { tip: 'isinlayici', x: 1440, y: 660, aci: -1.5708, ayna: 1 },
      { tip: 'bant', x: 1230, y: 725, ayna: -1 },
      { tip: 'firlatici', x: 930, y: 844, ayna: -1 }
    ],
    soz: { giris: 'Top kuleden inip uzaktaki sepete varmak istiyor.', bitis: 'Top bir kayboldu, bir göründü, sepete kondu!' }
  });

  // 50 — BÜYÜK FİNAL, üç makine tek zincir: kırmızı top (bant) → ampul → sağ üst kapı → mavi top (sihirli tüp) → sol alttan çıkar, düğme + zil →
  //      düğme iki şeyi açar: yeşil top (rampa) → fırlatıcı → sepet; balon evinin çatısı → balon rafın altına → (pervane) → kavanoz.
  ekle({
    no: 50, eski: 100, sure: 60, ad: 'Altın Salon Şenliği', konu: 'büyük final: üç makine tek zincir, dört parça, dört hedef', hedefHepsi: true,
    sabit: [
      { tip: 'yildiz_kavanoz', x: 1235, y: 400, ozellik: { ters: true, ip: 32 } },
      yuzey(60, 170, 330, 210),
      { tip: 'top', x: 110, y: 138 },
      yuzey(675, 215, 1000, 230),
      { tip: 'ampul', x: 950, y: 136, ozellik: { acar: 1 } },
      yuzey(1150, 262, 1560, 205),
      { tip: 'top', x: 1510, y: 176, ozellik: { renk: MAVI } },
      { tip: 'kapi', x: 1430, y: 178, ozellik: { kanal: 1, h: 90 } },
      { tip: 'raf', x: 1065, y: 435, ozellik: { w: 180 } },
      { tip: 'isinlayici', x: 380, y: 868, aci: 1.5708, ozellik: { cift: 1 } },
      yuzey(385, 906, 480, 918),
      { tip: 'dugme', x: 600, y: 988, ozellik: { kanal: 2 } },
      { tip: 'zil', x: 830, y: 925, ozellik: { zincir: 20 } },
      yuzey(430, 490, 780, 440),
      { tip: 'top', x: 740, y: 412, ozellik: { renk: YESIL } },
      { tip: 'kapi', x: 660, y: 412, ozellik: { kanal: 2, h: 90 } },
      { tip: 'raf', x: 640, y: 806, ozellik: { w: 230 } },
      { tip: 'firlatici', x: 640, y: 734 },
      { tip: 'raf', x: 1195, y: 811, ozellik: { w: 170 } },
      { tip: 'sepet', x: 1195, y: 745 },
      { tip: 'kapi', x: 1450, y: 760, aci: -1.5708, ozellik: { h: 230, kanal: 2 } },
      direk(1328, 795, 1000), direk(1575, 775, 1000),
      { tip: 'balon', x: 1430, y: 850, ozellik: { renk: SARI } },
      { tip: 'raf', x: 1410, y: 520, ozellik: { w: 180 } },
      { tip: 'raf', x: 1540, y: 686, ozellik: { w: 110 } },
      direk(1172, 485, 550),
      direk(502, 248, 340), direk(400, 636, 780)
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'isinlayici', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 502, y: 228, ayna: 1 },
      { tip: 'isinlayici', x: 1065, y: 340, ayna: 1 },
      { tip: 'rampa', x: 400, y: 610, aci: 0.32, ayna: 1 },
      { tip: 'pervane', x: 1540, y: 600, ayna: -1 }
    ],
    soz: { giris: 'Altın salonda büyük şenlik var, bütün makineler sırasını bekliyor.', bitis: 'Bütün makineler birlikte çalıştı, şenlik başladı!' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
