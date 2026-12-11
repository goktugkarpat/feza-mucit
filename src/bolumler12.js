/* Mucit Feza — bölümler 36–40 (PLAN50.md, bolum36 ajanı). Sahne 1600×1000, sol alt köşe (x<270, y>690) boş.
   Yeni tipler: 36 boru, 37 sarkaç, 38 çark ilk kez; 39 karışık; 40 ara final. */
(function (global) {
  'use strict';
  var B = global.BOLUMLER = global.BOLUMLER || [];
  function bolum(o) { B.push(o); }

  // 36 — Dirsek Borusu (boru ilk kez): top yüksek raftan yuvarlanıp aşağı düşer → (boru topu yana çevirir) →
  // sağdaki rafa çıkar, rafın ucundan düşer → (rampa) → sepete kayar.
  bolum({
    no: 36, ad: 'Dirsek Borusu', konu: 'boru topu yana çevirir', sure: 14,
    sabit: [
      { tip: 'raf', x: 260, y: 200, aci: 0.16, ozellik: { w: 360 } },
      { tip: 'top', x: 150, y: 135 },
      { tip: 'raf', x: 880, y: 726, aci: 0.04, ozellik: { w: 320 } },
      { tip: 'sepet', x: 1430, y: 905 }
    ],
    tepsi: [{ tip: 'boru', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'domino', adet: 1 }],
    yuvalar: [
      { tip: 'boru', x: 560, y: 570, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 1190, y: 787, aci: 0.32, ayna: 1 }
    ],
    sesler: { giris: 'b36_giris', bitis: 'b36_bitis' }
  });

  // 37 — Demir Top (sarkaç ilk kez): kirişten asılı demir top yana çekilmiş; bırakılınca sallanıp raftaki topa vurur →
  // top rafın ucundan fırlar → (rampa) → kayar → (yay) zıplatır → yukarıda asılı zile çarpar.
  bolum({
    no: 37, ad: 'Demir Top', konu: 'sarkaç topa vurur', sure: 12,
    sabit: [
      { tip: 'raf', x: 340, y: 120, aci: 0, ozellik: { w: 300 } },
      { tip: 'sarkac', x: 330, y: 170, ayna: -1, ozellik: { bas: 1.1 } },
      { tip: 'raf', x: 590, y: 473, aci: 0, ozellik: { w: 420 } },
      { tip: 'top', x: 415, y: 430 },
      { tip: 'raf', x: 1305, y: 296, aci: 0, ozellik: { w: 260 } },
      { tip: 'zil', x: 1305, y: 380, ozellik: { zincir: 0 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'yay', adet: 1 }, { tip: 'kutu', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 950, y: 625, aci: 0.32, ayna: 1 },
      { tip: 'yay', x: 1281, y: 965, aci: -0.1, ayna: 1 }
    ],
    sesler: { giris: 'b37_giris', bitis: 'b37_bitis' }
  });

  // 38 — Su Çarkı (çark ilk kez): top eğik raftan yuvarlanır, rafın ucundan çukura düşecek →
  // (çark) topu yakalayıp çukurun üstünden öbür rafa taşır → raf biter → (yürüyen bant) → huniden sepete düşer.
  // Şaşırtmaca: sandık.
  bolum({
    no: 38, ad: 'Su Çarkı', konu: 'çark topu çukurdan geçirir', sure: 18,
    sabit: [
      { tip: 'raf', x: 205, y: 240, aci: 0.15, ozellik: { w: 130 } },
      { tip: 'raf', x: 362, y: 260, aci: -0.05, ozellik: { w: 200 } },
      { tip: 'top', x: 185, y: 193 },
      { tip: 'raf', x: 566, y: 800, aci: 1.5708, ozellik: { w: 400 } },
      { tip: 'raf', x: 760, y: 611, aci: 0.04, ozellik: { w: 400 } },
      { tip: 'huni', x: 1445, y: 720 },
      { tip: 'sepet', x: 1445, y: 905 }
    ],
    tepsi: [{ tip: 'cark', adet: 1 }, { tip: 'bant', adet: 1 }, { tip: 'kutu', adet: 1 }],
    yuvalar: [
      { tip: 'cark', x: 462, y: 470, aci: 0, ayna: 1 },
      { tip: 'bant', x: 1120, y: 643, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b38_giris', bitis: 'b38_bitis' }
  });

  // 39 — Su Borusu: top eğik raftan iner, rafın ucu kopuk → (rampa) → masaya çıkar, boş masada duran →
  // (kova) devrilir, su dökülür → (boru) suyu sağa taşır → çiçek açar.
  bolum({
    no: 39, ad: 'Su Borusu', konu: 'rampa, kova ve boru: suyu çiçeğe taşı', sure: 20,
    sabit: [
      { tip: 'raf', x: 260, y: 240, aci: 0.14, ozellik: { w: 340 } },
      { tip: 'top', x: 250, y: 211 },
      { tip: 'raf', x: 815, y: 376, aci: 0, ozellik: { w: 230 } },
      { tip: 'cicek', x: 1480, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'kova', adet: 1 }, { tip: 'boru', adet: 1 }, { tip: 'huni', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 572, y: 329, aci: 0.32, ayna: 1 },
      { tip: 'kova', x: 860, y: 315, aci: 0, ayna: 1 },
      { tip: 'boru', x: 1213, y: 741, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b39_giris', bitis: 'b39_bitis' }
  });

  // 40 — ARA FİNAL "Mucit Atölyesi" (hedefHepsi: sepet + çiçek). İki makine yan yana:
  // SOL: top eğik raftan iner, rafın ucundaki çukura düşecek → (çark) topu çukurun üstünden taşır → raf biter, huniden sepete düşer.
  // SAĞ: asılı demir top yana çekilmiş, sallanınca BOŞ masaya vurur → (kova) devrilir, su dökülür → (boru) suyu sola taşır → çiçek açar.
  bolum({
    no: 40, ad: 'Mucit Atölyesi', konu: 'ara final: çark, sarkaç, kova ve boru birlikte', hedefHepsi: true, sure: 18,
    sabit: [
      // sol makine
      { tip: 'raf', x: 205, y: 240, aci: 0.15, ozellik: { w: 130 } },
      { tip: 'raf', x: 362, y: 260, aci: -0.05, ozellik: { w: 200 } },
      { tip: 'top', x: 185, y: 193 },
      { tip: 'raf', x: 566, y: 800, aci: 1.5708, ozellik: { w: 400 } },
      { tip: 'raf', x: 710, y: 611, aci: 0.04, ozellik: { w: 300 } },
      { tip: 'huni', x: 930, y: 730 },
      { tip: 'sepet', x: 930, y: 905 },
      // sağ makine
      { tip: 'raf', x: 1030, y: 120, aci: 0, ozellik: { w: 160 } },
      { tip: 'sarkac', x: 1030, y: 170, ayna: -1, ozellik: { bas: 1.1 } },
      { tip: 'raf', x: 1180, y: 473, aci: 0, ozellik: { w: 240 } },
      { tip: 'cicek', x: 1100, y: 900, ozellik: { gerek: 3 } }
    ],
    tepsi: [{ tip: 'cark', adet: 1 }, { tip: 'kova', adet: 1 }, { tip: 'boru', adet: 1 }, { tip: 'domino', adet: 1 }],
    yuvalar: [
      { tip: 'cark', x: 462, y: 470, aci: 0, ayna: 1 },
      { tip: 'kova', x: 1121, y: 412, aci: 0, ayna: 1 },
      { tip: 'boru', x: 1355, y: 800, aci: 0, ayna: -1 }
    ],
    sesler: { giris: 'b40_giris', bitis: 'b40_bitis' }
  });
})(window);
