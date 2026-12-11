/* Mucit Feza — bölümler 71–75 (PLAN100.md, bolum71 ajanı). Çatı katı. Sahne 1600×1000, y aşağı.
   Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ (motor yok sayar). */
(function (global) {
  'use strict';
  var B = [];
  // Dikey destek direği ("buraya bir şey gelir" işareti): x'te, y1'den y2'ye
  function direk(x, y1, y2) { return { tip: 'raf', x: x, y: Math.round((y1 + y2) / 2), aci: 1.5708, ozellik: { w: y2 - y1 } }; }

  // Boş yuva işareti: tahtanın altına, tahtaya değen dikey askı/ayak (yazısız; "buraya bir şey gelir" demek için)
  function ask(cx, cy, aci, w, f, kal, uz) {
    var ca = Math.cos(aci), sa = Math.sin(aci), px = cx + f * w * ca, py = cy + f * w * sa, alt = py + (kal / 2) / ca;
    return { tip: 'raf', x: Math.round(px), y: Math.round(alt + uz / 2), aci: 1.5708, ozellik: { w: uz } };
  }

  // 71 — Sihirli Tüp (tüp ilk kez): top üst rafta iner; yüksek duvar yolu keser, sepet duvarın ÖTESİNDE →
  //      (sihirli tüp çifti: biri topu yutar, öteki duvarın arkasından sağa fırlatır) → top sepete düşer.
  B.push({
    no: 71, sure: 20, ad: 'Sihirli Tüp', konu: 'tüp topu duvarın ötesine ışınlar',
    sabit: [
      { tip: 'raf', x: 250, y: 260, aci: 0.14, ozellik: { w: 420 } },
      { tip: 'top', x: 120, y: 200 },
      { tip: 'raf', x: 830, y: 690, aci: 1.5708, ozellik: { w: 620 } },
      { tip: 'raf', x: 560, y: 640, aci: 0, ozellik: { w: 200 } },
      { tip: 'raf', x: 960, y: 760, aci: 0, ozellik: { w: 200 } },
      { tip: 'sepet', x: 1400, y: 945 }
    ],
    tepsi: [{ tip: 'isinlayici', adet: 2 }],
    yuvalar: [
      { tip: 'isinlayici', x: 560, y: 550, aci: 0, ayna: 1 },
      { tip: 'isinlayici', x: 925, y: 700, aci: 1.5708, ayna: 1 }
    ],
    sesler: { giris: 'b71_giris', bitis: 'b71_bitis' }
  });

  // 72 — Mıknatıs Yolu: demir top kısa raftan iner → (rampa) uçuşa geçer → yüksek duvar yolu keser →
  //      (mıknatıs, kirişe asılı) topu yukarı çekip duvarın ÜSTÜNDEN aşırır → top yere iner → (yay) zıplatır → asılı zile çarpar.
  B.push({
    no: 72, sure: 22, ad: 'Mıknatıs Yolu', konu: 'rampa, mıknatıs demir topu yan yola çeker',
    sabit: [
      { tip: 'raf', x: 150, y: 240, aci: 0.12, ozellik: { w: 250 } },
      { tip: 'top', x: 90, y: 195, ozellik: { metal: true } },
      { tip: 'raf', x: 830, y: 770, aci: 1.5708, ozellik: { w: 460 } },
      { tip: 'raf', x: 800, y: 252, aci: 0, ozellik: { w: 200 } }, // mıknatıs kirişi
      ask(400, 380, 0.32, 300, -0.3, 24, 50), ask(400, 380, 0.32, 300, 0.3, 24, 50),
      { tip: 'raf', x: 1380, y: 989, aci: 0, ozellik: { w: 130 } },
      { tip: 'zil', x: 1480, y: 560, ozellik: { zincir: 300 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'miknatis', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 400, y: 380, aci: 0.32, ayna: 1 },
      { tip: 'miknatis', x: 800, y: 340, aci: 0, ayna: -1 },
      { tip: 'yay', x: 1380, y: 965, aci: -0.2, ayna: 1 }
    ],
    sesler: { giris: 'b72_giris', bitis: 'b72_bitis' }
  });

  // 73 — İlk Işık (ampul ilk kez): top eğik raftan iner → (rampa) → eğik rafta yuvarlanır, ucundan düşer → (yay) topu yukarı zıplatır →
  //      asılı ampule değer, ampul yanar; yanan ampul öteki ampulü de yakar (ampul → ampul). hedefHepsi: iki ampul.
  B.push({
    no: 73, sure: 24, ad: 'İlk Işık', konu: 'ampul ilk kez: biri yanınca öteki de yanar', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 230, y: 250, aci: 0.12, ozellik: { w: 360 } },
      { tip: 'top', x: 110, y: 197 },
      { tip: 'raf', x: 1010, y: 640, aci: 0.1, ozellik: { w: 520 } },
      ask(540, 430, 0.32, 300, -0.3, 24, 50), ask(540, 430, 0.32, 300, 0.3, 24, 50),
      { tip: 'raf', x: 1380, y: 989, aci: 0, ozellik: { w: 130 } },
      { tip: 'ampul', x: 1360, y: 450, ozellik: { asili: true, acar: 1 } },
      { tip: 'ampul', x: 880, y: 250, ozellik: { asili: true, kanal: 1 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 540, y: 430, aci: 0.32, ayna: 1 },
      { tip: 'yay', x: 1380, y: 965, aci: -0.2, ayna: 1 }
    ],
    sesler: { giris: 'b73_giris', bitis: 'b73_bitis' }
  });

  // 74 — Işık Kapıyı Açar: top rampadan inip asılı ampule çarpar → ampul yanınca (kanal) tahta kapı açılır →
  //      kapının arkasında bekleyen araba eğik raftan iner → (rampa) → bant sonunda asılı zili çalar. hedefHepsi: ampul + zil.
  B.push({
    no: 74, sure: 30, ad: 'Işık Kapıyı Açar', konu: 'ampul yanınca kapı açılır, araba yola çıkar', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 230, y: 250, aci: 0.12, ozellik: { w: 360 } },
      { tip: 'top', x: 110, y: 197 },
      ask(540, 430, 0.32, 300, -0.3, 24, 50), ask(540, 430, 0.32, 300, 0.3, 24, 50),
      { tip: 'ampul', x: 800, y: 520, ozellik: { asili: true, acar: 2 } },
      { tip: 'raf', x: 990, y: 330, aci: 0.2, ozellik: { w: 300 } },
      { tip: 'araba', x: 930, y: 260, aci: 0.2 },
      { tip: 'kapi', x: 1075, y: 266, ozellik: { kanal: 2, h: 140 } },
      ask(1230, 470, 0.32, 300, -0.3, 24, 50), ask(1230, 470, 0.32, 300, 0.3, 24, 50),
      { tip: 'zil', x: 1500, y: 450, ozellik: { zincir: 200 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 2 }],
    yuvalar: [
      { tip: 'rampa', x: 540, y: 430, aci: 0.32, ayna: 1 },
      { tip: 'rampa', x: 1230, y: 470, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b74_giris', bitis: 'b74_bitis' }
  });

  // 75 — Çatı Işıkları: kırmızı top raftan düşerken (pervane) onu asılı ampule üfler → ampul yanınca kapı açılır →
  //      kapının arkasındaki mavi top eğik raftan iner, yere düşecek → (sihirli tüp çifti) topu duvarın ötesine ışınlar → sepet.
  //      hedefHepsi: ampul + sepet.
  B.push({
    no: 75, sure: 30, ad: 'Çatı Işıkları', konu: 'pervane topu ampule üfler, kapı açılır, top tüple ışınlanır', hedefHepsi: true,
    sabit: [
      { tip: 'raf', x: 200, y: 230, aci: 0.12, ozellik: { w: 300 } },
      { tip: 'top', x: 100, y: 185 },
      { tip: 'raf', x: 420, y: 470, aci: 0, ozellik: { w: 80 } },
      { tip: 'ampul', x: 640, y: 470, ozellik: { asili: true, acar: 3 } },
      // alt sahne: mavi top kapının arkasında bekler
      { tip: 'raf', x: 230, y: 640, aci: 0.2, ozellik: { w: 280 } },
      { tip: 'top', x: 140, y: 560, ozellik: { renk: '#2f86d6' } },
      { tip: 'kapi', x: 285, y: 560, ozellik: { kanal: 3, h: 140 } },
      { tip: 'raf', x: 450, y: 960, aci: 0, ozellik: { w: 200 } },
      { tip: 'raf', x: 640, y: 880, aci: 1.5708, ozellik: { w: 240 } },
      { tip: 'raf', x: 760, y: 870, aci: 0, ozellik: { w: 200 } },
      { tip: 'sepet', x: 1050, y: 945 }
    ],
    tepsi: [{ tip: 'pervane', adet: 1 }, { tip: 'isinlayici', adet: 2 }, { tip: 'kutu', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 420, y: 400, aci: 0, ayna: 1 },
      { tip: 'isinlayici', x: 450, y: 860, aci: 0, ayna: 1 },
      { tip: 'isinlayici', x: 725, y: 800, aci: 1.5708, ayna: 1 }
    ],
    sesler: { giris: 'b75_giris', bitis: 'b75_bitis' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
