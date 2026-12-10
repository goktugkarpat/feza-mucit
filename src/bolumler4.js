/* Mucit Feza — BÖLÜMLER 11–12 (bolum4 ajanı). Sözleşme: SPEC.md (3. TUR EKLERİ).
   Sahne 1600×1000, y aşağı. Sol alt köşe (x<270, y>690) Feza'nın yeri: boş bırakılır.
   11 "Araba": SAĞDAN SOLA. Boş rampanın tepesine araba, yoldaki boşluğa rampa → araba yolda gider, alçak zile çarpar.
   12 "Bant": top raftan düşer → yürüyen bant sağa taşır → huni yakalar → yıldız kavanozuna düşer. */
(function (global) {
  'use strict';
  var L = global.BOLUMLER = global.BOLUMLER || [];
  var ORTAK = { gosterYuva: false, yapisma: 120, ipucuSonra: 2 };
  function bolum(o) { for (var k in ORTAK) if (!(k in o)) o[k] = ORTAK[k]; L.push(o); }

  // 11 — Araba: yokuştan in, köprüden geç, düz yolda git, zili çal
  bolum({
    no: 11, ad: 'Araba', konu: 'tekerlek ve yuvarlanma',
    sabit: [
      { tip: 'rampa', x: 1350, y: 420, aci: 0.4, ayna: -1, ozellik: { w: 340 } },
      { tip: 'raf', x: 660, y: 630, aci: 0, ozellik: { w: 560 } },
      { tip: 'zil', x: 430, y: 545, ozellik: { zincir: 440 } },
      { tip: 'raf', x: 1500, y: 290, aci: 1.5708, ozellik: { w: 130 } }, // takoz: araba yokuşun tepesinde buna yaslanır (garajın arka duvarı)
      { tip: 'raf', x: 1394, y: 278, aci: 2.7416, ayna: 1, ozellik: { w: 200 } } // garaj saçağı: yokuşa paralel, arabanın bekleyeceği yer belli olsun
    ],
    tepsi: [{ tip: 'araba', adet: 1 }, { tip: 'rampa', adet: 1 }],
    yuvalar: [
      { tip: 'araba', x: 1403, y: 339, aci: -0.4, ayna: 1 },
      { tip: 'rampa', x: 1070, y: 560, aci: 0.4, ayna: -1 }
    ],
    sesler: { giris: 'b11_giris', ogret: 'b11_ogret', ipucu: 'b11_ipucu', bitis: 'b11_bitis' }
  });

  // 12 — Bant: yürüyen bant topu taşır, huni kavanoza bırakır
  bolum({
    no: 12, ad: 'Bant', konu: 'yürüyen bant ve huni', sure: 12,
    sabit: [
      { tip: 'raf', x: 420, y: 380, aci: 0.22, ozellik: { w: 300 } }, // alt ucu bandın sol başına bakar: yol kopuk, boşluk belli
      { tip: 'top', x: 320, y: 315 },
      { tip: 'yildiz_kavanoz', x: 930, y: 920 },
      // boş yuva ipuçları: bandın oturacağı iki ayak, huninin oturacağı iki direk (yerden yükselir, huni kenarlarından ~25 açık)
      { tip: 'raf', x: 620, y: 535, aci: 1.5708, ozellik: { w: 60 } },
      { tip: 'raf', x: 800, y: 535, aci: 1.5708, ozellik: { w: 60 } },
      { tip: 'raf', x: 775, y: 790, aci: 1.5708, ozellik: { w: 420 } },
      { tip: 'raf', x: 1105, y: 790, aci: 1.5708, ozellik: { w: 420 } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'huni', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 720, y: 480, aci: 0, ayna: 1 },
      { tip: 'huni', x: 940, y: 640, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b12_giris', ogret: 'b12_ogret', ipucu: 'b12_ipucu', bitis: 'b12_bitis' }
  });
})(window);
