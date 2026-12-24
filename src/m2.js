/* Mucit Feza — 1. kapı bölümleri 11–20 (11–15 deniz odası, 16–20 kış odası). Sahne 1600×1000, y aşağı;
   sol alt köşe (x<270, y>690) Feza'nın yeri: boş. Biçim: SPEC.md, ../SOZLESME.md. "eski" = ilham alınan eski bölüm. */
(function (global) {
  'use strict';
  var L = global.BOLUMLER = global.BOLUMLER || [];
  function bolum(o) { o.yeni = true; o.sesler = { giris: 'm' + o.no + '_giris', bitis: 'm' + o.no + '_bitis' }; L.push(o); }
  function raf(x, y, w, aci) { return { tip: 'raf', x: x, y: y, aci: aci || 0, ozellik: { w: w } }; }
  function dik(x, y, w) { return raf(x, y, w, 1.5708); }   // dik direk / ayak / duvar

  // 11 — Araba tanıtımı (soldan sağa): garajdaki araba yokuştan iner → (kopuk yola rampa) → iskelede topu iter →
  // top alttaki yokuşa düşer, geri döner, iskelenin altındaki zile çarpar, sepete girer.
  bolum({
    no: 11, eski: 11, ad: 'İskele Arabası', konu: 'tekerlek: yokuştan in, topu iskeleden it', hedefHepsi: true, sure: 16,
    sabit: [
      { tip: 'rampa', x: 250, y: 260, aci: 0.4, ayna: 1, ozellik: { w: 340 } },
      dik(100, 130, 130), raf(206, 118, 200, 0.4),
      raf(930, 470, 560),
      { tip: 'top', x: 1100, y: 427, ozellik: { renk: '#f2b52c' } },
      { tip: 'rampa', x: 1330, y: 720, aci: 0.3, ayna: -1, ozellik: { w: 380 } }, dik(1530, 640, 160),
      { tip: 'zil', x: 1037, y: 765, ozellik: { zincir: 221 } },
      { tip: 'sepet', x: 1140, y: 945 }
    ],
    tepsi: [{ tip: 'araba', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'araba', x: 197, y: 179, aci: 0.4, ayna: 1 },
      { tip: 'rampa', x: 530, y: 400, aci: 0.4, ayna: 1 }
    ],
    soz: { giris: 'Top iskelenin ucunda bekliyor. Onu sepete kim itecek?', bitis: 'Araba topu itti, zil de şarkı söyledi!' }
  });

  // 12 — Bant ve yıldız kavanozu tanıtımı (sağdan sola, sonra geri): yokuş → (yürüyen bant) → (huni) → yay geri zıplatır → kavanoz.
  bolum({
    no: 12, eski: 12, ad: 'Yürüyen İskele', konu: 'yürüyen bant ve huni', sure: 14,
    sabit: [
      { tip: 'rampa', x: 1390, y: 250, aci: 0.3, ayna: -1, ozellik: { w: 320 } },
      { tip: 'top', x: 1480, y: 180, ozellik: { renk: '#4f8fd6' } },
      dik(1000, 470, 60), dik(1180, 470, 60),
      { tip: 'yay', x: 815, y: 965, aci: 0.3, ayna: 1, ozellik: { guc: 14 } },
      { tip: 'yildiz_kavanoz', x: 1480, y: 920 }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'huni', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 1090, y: 425, aci: 0, ayna: -1 },
      { tip: 'huni', x: 810, y: 580, aci: 0, ayna: 1 }
    ],
    soz: { giris: 'Top yıldızlı kavanoza varırsa bütün yıldızlar parlayacak.', bitis: 'Kavanozdaki yıldızlar ışıl ışıl parladı, ne güzel!' }
  });

  // 13 — Balon tanıtımı (sağdan sola, aşağıdan yukarı): (balon) tahtanın altından kayar → zil → (rampa) → tavandaki ters kavanoz.
  bolum({
    no: 13, eski: 13, ad: 'Uçan Balon', konu: 'balon yukarı süzülür', hedefHepsi: true, sure: 14,
    sabit: [
      { tip: 'rampa', x: 1190, y: 760, aci: 0.5, ayna: 1 },
      { tip: 'zil', x: 1010, y: 560, ozellik: { zincir: 498 } },
      { tip: 'rampa', x: 560, y: 250, aci: 0.5, ayna: 1 },
      { tip: 'yildiz_kavanoz', x: 365, y: 90, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'balon', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'balon', x: 1230, y: 900, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 830, y: 440, aci: 0.5, ayna: 1 }
    ],
    soz: { giris: 'Balonu uçuralım, zili çalıp yıldızlara çıksın.', bitis: 'Balon denizin üstünden yıldızlara uçtu!' }
  });

  // 14 — Rüzgâr arabası: (pervane) arabayı üfler → (yürüyen bant) boşluktan geçirir → araba kovayı devirir → iki çiçek açar.
  bolum({
    no: 14, eski: 17, ad: 'Rüzgâr Arabası', konu: 'rüzgâr + yürüyen bant + su', hedefHepsi: true, sure: 16,
    sabit: [
      raf(210, 500, 360), { tip: 'araba', x: 235, y: 447 },
      raf(870, 524, 320, 0.12), raf(1120, 546, 190),
      { tip: 'kova', x: 1170, y: 485, aci: 0, ayna: 1, ozellik: { damla: 24 } },
      { tip: 'cicek', x: 1350, y: 900, ozellik: { gerek: 1 } },
      { tip: 'cicek', x: 1500, y: 900, ozellik: { gerek: 1 } }
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'bant', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 90, y: 414, aci: 0, ayna: 1 },
      { tip: 'bant', x: 550, y: 504, aci: 0, ayna: 1 }
    ],
    soz: { giris: 'Araba yola çıksın, iki çiçek de su içsin.', bitis: 'Çiçekler suyunu içti, ikisi de gülümsedi!' }
  });

  // 15 — Balon postası, küçük kutlama (sağdan sola): araba → (rampa) → (bant) → iki balonu rafın altından iter → ters kavanoz; araba zili çalar.
  bolum({
    no: 15, eski: 19, ad: 'Balon Postası', konu: 'araba + bant + balon', hedefHepsi: true, sure: 18,
    sabit: [
      raf(1430, 460, 300, -0.22), { tip: 'araba', x: 1510, y: 392, aci: -0.22 },
      raf(880, 630, 240),
      raf(250, 630, 380), { tip: 'zil', x: 85, y: 556, ozellik: { zincir: 0 } }, raf(360, 509, 230),
      { tip: 'balon', x: 320, y: 560, ozellik: { ip: 16, renk: '#e8452c' } },
      { tip: 'balon', x: 415, y: 560, ozellik: { ip: 16, renk: '#3f8fd8' } },
      dik(48, 320, 240), { tip: 'yildiz_kavanoz', x: 118, y: 110, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 1140, y: 555, aci: 0.32, ayna: -1 },
      { tip: 'bant', x: 600, y: 630, aci: 0, ayna: -1 }
    ],
    soz: { giris: 'Araba yola çıksın, balonları uçursun, zili çalsın.', bitis: 'Balon postası yerine ulaştı! Deniz feneri sana göz kırpıyor!' }
  });
  // 16 — Domino yılanı (kış): kartopu sağdan iner → (eksik domino) üst sıra sola devrilir → top düşer → (rampa) →
  // alt sıra sağa devrilir → son domino altın topu raftan iter → zile değip sepete düşer.
  bolum({
    no: 16, eski: 28, ad: 'Domino Yılanı', konu: 'kıvrılan domino dizisi', hedefHepsi: true, sure: 24,
    sabit: [
      { tip: 'rampa', x: 1330, y: 230, aci: 0.32, ayna: -1, ozellik: { w: 240 } },
      { tip: 'top', x: 1415, y: 172, ozellik: { renk: '#eef6ff' } },
      raf(790, 370, 920),
      { tip: 'domino', x: 1010, y: 304 }, { tip: 'domino', x: 935, y: 304 }, { tip: 'domino', x: 870, y: 304 },
      { tip: 'domino', x: 690, y: 304 }, { tip: 'domino', x: 620, y: 304 }, { tip: 'domino', x: 550, y: 304 }, { tip: 'domino', x: 480, y: 304 }, { tip: 'domino', x: 415, y: 304 },
      { tip: 'top', x: 348, y: 331, ozellik: { r: 28, renk: '#4f8fd6', yogunluk: 2.5 } },
      raf(815, 590, 850),
      { tip: 'domino', x: 530, y: 524 }, { tip: 'domino', x: 607, y: 524 }, { tip: 'domino', x: 684, y: 524 }, { tip: 'domino', x: 761, y: 524 },
      { tip: 'domino', x: 838, y: 524 }, { tip: 'domino', x: 915, y: 524 }, { tip: 'domino', x: 992, y: 524 }, { tip: 'domino', x: 1069, y: 524 }, { tip: 'domino', x: 1156, y: 524 },
      { tip: 'top', x: 1228, y: 547, ozellik: { renk: '#f2b52c', yogunluk: 0.6 } },
      raf(1360, 520, 150), { tip: 'zil', x: 1315, y: 690, ozellik: { zincir: 97 } },
      { tip: 'rampa', x: 1200, y: 830, aci: 0.3, ayna: -1, ozellik: { w: 260 } }, { tip: 'sepet', x: 990, y: 945 }
    ],
    tepsi: [{ tip: 'domino', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'domino', x: 780, y: 304, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 270, y: 490, aci: 0.45, ayna: 1 }
    ],
    soz: { giris: 'Kartopu yuvarlansın, bütün dominolar sırayla devrilsin.', bitis: 'Domino yılanı kıvrıla kıvrıla sepete vardı!' }
  });

  // 17 — Balon rafın altında takılı → (pervane) yana üfler → balon yükselip kovayı devirir → su (rampa) → çiçek.
  bolum({
    no: 17, eski: 23, ad: 'Balon ve Kova', konu: 'rüzgâr + balon + su', sure: 16,
    sabit: [
      raf(570, 640, 380), raf(330, 797, 160), { tip: 'balon', x: 520, y: 900, ozellik: { renk: '#e8452c', ip: 16 } },
      dik(830, 140, 280), { tip: 'kova', x: 830, y: 330, aci: 0, ayna: 1, ozellik: { damla: 26 } },
      { tip: 'cicek', x: 1370, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 330, y: 711, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1100, y: 510, aci: 0.32, ayna: 1 }
    ],
    soz: { giris: 'Balon rafın altında kalmış, çiçek de çok susamış.', bitis: 'Balon kovayı devirdi, kışın çiçek açtı!' }
  });

  // 18 — Yıldız yolu: pervane kartopunu iter → (yürüyen bant) → (yay) → tepedeki ters kavanoz.
  bolum({
    no: 18, eski: 24, ad: 'Kartopu Zıplaması', konu: 'bant + yay ile yukarı fırlatma', sure: 14,
    sabit: [
      raf(220, 260, 340), { tip: 'pervane', x: 110, y: 174, aci: 0, ayna: 1 },
      { tip: 'top', x: 250, y: 217, ozellik: { renk: '#eef6ff' } },
      raf(1040, 830, 200), dik(1040, 920, 160),
      { tip: 'yildiz_kavanoz', x: 900, y: 300, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 680, y: 480, aci: 0, ayna: 1 },
      { tip: 'yay', x: 1040, y: 784, aci: 0.3, ayna: -1 }
    ],
    soz: { giris: 'Kartopu yukarıdaki yıldızlı kavanoza girmek istiyor.', bitis: 'Hop! Kartopu zıpladı, yıldızlara kadar çıktı!' }
  });

  // 19 — Mancınık: ağır kartopu → (rampa) → (tahterevalli) → öbür uçtaki paket havaya fırlar → zil.
  bolum({
    no: 19, eski: 25, ad: 'Paket Mancınığı', konu: 'tahterevalli ile fırlatma', sure: 14,
    sabit: [
      { tip: 'rampa', x: 200, y: 200, aci: 0.32, ayna: 1 },
      { tip: 'top', x: 123, y: 115, ozellik: { r: 44, yogunluk: 6, renk: '#eef6ff' } },
      dik(1290, 880, 240),
      { tip: 'kutu', x: 1235, y: 924, aci: 0.4, ozellik: { w: 80, yogunluk: 0.5 } },
      raf(1190, 480, 230), { tip: 'zil', x: 1190, y: 650, ozellik: { zincir: 97 } },
      { tip: 'kutu', x: 1140, y: 434, ozellik: { w: 70 } }, { tip: 'kutu', x: 1235, y: 444, ozellik: { w: 50 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'kaldirac', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 430, y: 480, aci: 0.32, ayna: 1 },
      { tip: 'kaldirac', x: 1080, y: 930, aci: -0.42, ayna: -1 }
    ],
    soz: { giris: 'Kocaman kartopu gelsin, paket havalanıp zili çalsın.', bitis: 'Paket havaya uçtu, zil çınladı!' }
  });

  // 20 — küçük kutlama: dağın iki yanından iki top iner. Sol: (rampa) → dominolar → balon rafın altından çıkar → ters kavanoz.
  // Sağ: (geri yürüyen bant) → kova devrilir, çiçek açar → top sepete düşer.
  bolum({
    no: 20, eski: 30, ad: 'Kar Dağı', konu: 'iki yandan işleyen büyük makine', hedefHepsi: true, sure: 22,
    sabit: [
      { tip: 'rampa', x: 660, y: 190, aci: 0.32, ayna: -1 }, { tip: 'rampa', x: 940, y: 190, aci: 0.32, ayna: 1 },
      { tip: 'top', x: 735, y: 118, ozellik: { renk: '#e2574c' } }, { tip: 'top', x: 865, y: 118, ozellik: { renk: '#4f8fd6' } },
      raf(530, 590, 440),
      { tip: 'domino', x: 380, y: 524 }, { tip: 'domino', x: 455, y: 524 }, { tip: 'domino', x: 530, y: 524 },
      { tip: 'balon', x: 640, y: 520, ozellik: { ip: 16, renk: '#f2b52c' } }, raf(660, 469, 140),
      { tip: 'yildiz_kavanoz', x: 800, y: 330, ozellik: { ters: true, ip: 55 } },
      raf(1000, 751, 110), { tip: 'kova', x: 1000, y: 690, aci: 0, ayna: -1, ozellik: { damla: 30 } },
      { tip: 'cicek', x: 850, y: 900, ozellik: { gerek: 3 } }, { tip: 'sepet', x: 690, y: 945 }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 226, y: 424, aci: 0.4, ayna: 1 },
      { tip: 'bant', x: 1260, y: 500, aci: 0, ayna: -1 }
    ],
    soz: { giris: 'Kar dağından iki top inecek. İkisi de yerine ulaşsın!', bitis: 'Kar dağındaki makine çalıştı! Yıldızlar, çiçek ve sepet, hepsi tamam!' }
  });
})(window);
