/* Mucit Feza — bölümler 31–35 (PLAN50.md, bolum31 ajanı). Mevcut 17 tip; 3 parça + tepside 1 şaşırtmaca (gereksiz parça).
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş. gosterYuva/yapisma/ipucuSonra YAZILMAZ (motor yok sayar).
   31 Zikzak: yukarıdan aşağı zikzak iner (rampa + yürüyen bant + rampa) → sepet; şaşırtmaca: kutu
   32 Geri Dönüş: bant topu geri taşır, top kovaya düşer, kova çiçeği sular (rampa + bant + kova); şaşırtmaca: yay
   33 Tahterevalli ve Balon: ağır top tahterevalliyi vurup küçük topu yıldız kavanoza fırlatır, balon zile süzülür
      (rampa + tahterevalli + balon; hedefHepsi); şaşırtmaca: pervane
   34 Rüzgâr Yolu: iki pervane iki yöne üfler (biri sağa, biri sola), rampa araya girer → sepet; şaşırtmaca: balon
   35 Üç Zil: üç top üç ayrı yoldan üç zile gider (rampa, bant, yay; hedefHepsi); şaşırtmaca: tahterevalli */
(function (global) {
  'use strict';
  var B = [];
  // Boş yuva işareti: tahtanın altına, tahtaya değen dikey askı/ayak (yazısız; "buraya bir şey gelir" demek için)
  function ask(cx, cy, aci, w, f, kal, uz) {
    var ca = Math.cos(aci), sa = Math.sin(aci), px = cx + f * w * ca, py = cy + f * w * sa, alt = py + (kal / 2) / ca;
    return { tip: 'raf', x: Math.round(px), y: Math.round(alt + uz / 2), aci: 1.5708, ozellik: { w: uz } };
  }

  // 31 — Zikzak: top en üst rafta; aşağı inerken üç kez yön değiştirir. Üç basamak kopuk: rampa, yürüyen bant, rampa.
  B.push({
    no: 31, sure: 18, ad: 'Zikzak', konu: 'zikzak iniş: rampa + bant + rampa',
    sabit: [
      { tip: 'raf', x: 730, y: 215, aci: 0.3, ozellik: { w: 340 } },
      { tip: 'top', x: 620, y: 140 },
      { tip: 'raf', x: 1058, y: 690, aci: 1.5708, ozellik: { w: 220 } }, // arka duvar: banttan gelen topu durdurur
      { tip: 'sepet', x: 640, y: 945 },
      ask(900, 420, -0.32, 300, -0.3, 24, 26), ask(900, 420, -0.32, 300, 0.3, 24, 50),
      ask(700, 620, 0, 320, -0.3, 30, 60), ask(700, 620, 0, 320, 0.3, 30, 60),
      ask(890, 800, -0.32, 300, -0.3, 24, 60), ask(890, 800, -0.32, 300, 0.3, 24, 60)
    ],
    tepsi: [{ tip: 'rampa', adet: 2 }, { tip: 'bant', adet: 1 }, { tip: 'kutu', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 900, y: 420, aci: 0.32, ayna: -1 },
      { tip: 'bant', x: 700, y: 620, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 890, y: 800, aci: 0.32, ayna: -1 }
    ],
    sesler: { giris: 'b31_giris', bitis: 'b31_bitis' }
  });

  // 32 — Geri Dönüş: top sağa gider, yürüyen bant onu GERİ taşır, kovaya düşünce kova devrilir, su çiçeği açar.
  B.push({
    no: 32, sure: 18, ad: 'Geri Dönüş', konu: 'bant geri taşır, kova çiçeği sular',
    sabit: [
      { tip: 'rampa', x: 330, y: 210, aci: 0.3, ayna: 1 },
      { tip: 'top', x: 250, y: 138 },
      { tip: 'raf', x: 650, y: 851, aci: 0, ozellik: { w: 120 } },
      { tip: 'cicek', x: 540, y: 900 },
      { tip: 'raf', x: 300, y: 930, aci: 1.5708, ozellik: { w: 140 } }, // arka duvar: dökülen top Feza'ya kadar gitmesin
      ask(640, 400, 0.32, 300, -0.3, 24, 50), ask(640, 400, 0.32, 300, 0.3, 24, 50),
      ask(960, 620, 0, 320, -0.3, 30, 50), ask(960, 620, 0, 320, 0.3, 30, 50)
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'kova', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 640, y: 400, aci: 0.32, ayna: 1 },
      { tip: 'bant', x: 960, y: 620, aci: 0, ayna: -1 },
      { tip: 'kova', x: 650, y: 790, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b32_giris', bitis: 'b32_bitis' }
  });

  // 33 — Tahterevalli ve Balon: sağ üstteki ağır top (Feza'nın rampasından) tahterevallinin yüksek ucuna iner, tahterevalli devrilip
  // diğer uçtaki küçük topu yukarı fırlatır → ters asılı yıldız kavanoz. Balon (Feza koyar) tavandaki zile süzülür. İkisi de gerekir.
  B.push({
    no: 33, sure: 18, ad: 'Tahterevalli ve Balon', konu: 'tahterevalli fırlatır, balon süzülür', hedefHepsi: true,
    sabit: [
      { tip: 'rampa', x: 1270, y: 250, aci: 0.32, ayna: -1, ozellik: { w: 200 } },
      { tip: 'top', x: 1332, y: 175, ozellik: { r: 44, yogunluk: 3 } },
      { tip: 'top', x: 365, y: 950, ozellik: { r: 24, yogunluk: 0.6 } },
      { tip: 'raf', x: 318, y: 930, aci: 1.5708, ozellik: { w: 140 } },
      { tip: 'raf', x: 452, y: 988, aci: 1.5708, ozellik: { w: 24 } }, { tip: 'raf', x: 568, y: 988, aci: 1.5708, ozellik: { w: 24 } }, // tahterevalli ayağının iki yanında takoz
      ask(1070, 475, -0.32, 300, -0.3, 24, 50), ask(1070, 475, -0.32, 300, 0.3, 24, 50),
      { tip: 'raf', x: 550, y: 720, aci: 1.5708, ozellik: { w: 220 } },
      { tip: 'yildiz_kavanoz', x: 365, y: 540, ozellik: { ters: true } },
      { tip: 'zil', x: 800, y: 50, ozellik: { zincir: 0 } },
      { tip: 'raf', x: 800, y: 989, aci: 0, ozellik: { w: 110 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'kaldirac', adet: 1 }, { tip: 'balon', adet: 1 }, { tip: 'pervane', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 1070, y: 475, aci: 0.32, ayna: -1 },
      { tip: 'kaldirac', x: 510, y: 930, aci: 0.42, ayna: -1 },
      { tip: 'balon', x: 800, y: 900, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b33_giris', bitis: 'b33_bitis' }
  });

  // 34 — Rüzgâr Yolu: sol pervane topu rafın ucuna üfler → Feza'nın rampası → alt rafın sağ başındaki pervane (SOLA bakar; tepsiden
  // sağa bakarak gelir, yuvaya yaklaşınca ya da dokununca döner) topu geri sola üfler → rafın ucundan sepete düşer.
  B.push({
    no: 34, sure: 18, ad: 'Rüzgâr Yolu', konu: 'iki pervane iki yöne üfler',
    sabit: [
      { tip: 'raf', x: 410, y: 300, aci: 0, ozellik: { w: 340 } },
      { tip: 'top', x: 430, y: 257 },
      { tip: 'raf', x: 300, y: 279, aci: 0, ozellik: { w: 110 } }, // pervane kaidesi
      { tip: 'raf', x: 1000, y: 800, aci: 0, ozellik: { w: 640 } },
      { tip: 'raf', x: 1250, y: 779, aci: 0, ozellik: { w: 110 } }, // pervane kaidesi
      ask(850, 480, 0.32, 300, -0.3, 24, 50), ask(850, 480, 0.32, 300, 0.3, 24, 50),
      { tip: 'sepet', x: 580, y: 945 }
    ],
    tepsi: [{ tip: 'pervane', adet: 2 }, { tip: 'rampa', adet: 1 }, { tip: 'balon', adet: 1 }],
    yuvalar: [
      { tip: 'pervane', x: 300, y: 215, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 850, y: 480, aci: 0.32, ayna: 1 },
      { tip: 'pervane', x: 1250, y: 715, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b34_giris', bitis: 'b34_bitis' }
  });

  // 35 — Üç Zil: üç top üç ayrı yoldan gider; her yolun bir eksiği var (rampa, bant, yay). Hepsi çalınca kazanılır.
  B.push({
    no: 35, sure: 18, ad: 'Üç Zil', konu: 'üç yol üç zil', hedefHepsi: true,
    sabit: [
      // sol: yay yolu (top yere iner, yay onu zile fırlatır)
      { tip: 'rampa', x: 330, y: 170, aci: 0.3, ayna: 1, ozellik: { w: 170 } },
      { tip: 'top', x: 275, y: 109, ozellik: { renk: '#3f8fd8' } },
      { tip: 'zil', x: 215, y: 522, ozellik: { zincir: 420 } },
      { tip: 'raf', x: 620, y: 989, aci: 0, ozellik: { w: 130 } },
      // üst sıra: rampa yolu
      { tip: 'rampa', x: 860, y: 150, aci: 0.3, ayna: 1, ozellik: { w: 280 } },
      { tip: 'top', x: 790, y: 85 },
      { tip: 'zil', x: 1345, y: 502, ozellik: { zincir: 400 } },
      ask(1130, 440, 0.32, 300, -0.3, 24, 50), ask(1130, 440, 0.32, 300, 0.3, 24, 50),
      // alt sıra: bant yolu
      { tip: 'rampa', x: 840, y: 550, aci: 0.3, ayna: 1, ozellik: { w: 280 } },
      { tip: 'top', x: 770, y: 485, ozellik: { renk: '#f2b52c' } },
      { tip: 'zil', x: 1475, y: 607, ozellik: { zincir: 500 } },
      ask(1260, 680, 0, 320, -0.3, 30, 50), ask(1260, 680, 0, 320, 0.3, 30, 50)
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'yay', adet: 1 }, { tip: 'kaldirac', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 1130, y: 440, aci: 0.32, ayna: 1 },
      { tip: 'bant', x: 1260, y: 680, aci: 0, ayna: 1 },
      { tip: 'yay', x: 620, y: 945, aci: -0.3, ayna: 1 }
    ],
    sesler: { giris: 'b35_giris', bitis: 'b35_bitis' }
  });

  global.BOLUMLER = global.BOLUMLER || [];
  B.forEach(function (b) { global.BOLUMLER.push(b); });
})(window);
