/* Mucit Feza — BÖLÜMLER 8 (bolum8 ajanı): 19 ve 20 (FİNAL). Sözleşme: SPEC.md (3. TUR EKLERİ). */
(function (global) {
  'use strict';
  var L = global.BOLUMLER = global.BOLUMLER || [];

  // 19 "Balon Postası": hafif eğik raftaki araba kendiliğinden yuvarlanır → (Feza'nın rampası) → raf →
  // (Feza'nın yürüyen bandı boşluğu kapatır) → araba, tahta kapağın altında bekleyen balonu dışarı iter →
  // balon yukarı süzülür, tavandaki ağzı aşağı yıldız kavanozuna girer.
  L.push({
    no: 19, ad: 'Balon Postası', konu: 'araba + bant + balon',
    gosterYuva: false, yapisma: 120, ipucuSonra: 2,
    sabit: [
      { tip: 'raf', x: 210, y: 250, aci: 0.22, ozellik: { w: 300 } },
      { tip: 'araba', x: 130, y: 182, aci: 0.22 },
      { tip: 'raf', x: 760, y: 420, aci: 0, ozellik: { w: 240 } },
      { tip: 'raf', x: 1330, y: 420, aci: 0, ozellik: { w: 260 } },
      { tip: 'raf', x: 1280, y: 299, aci: 0, ozellik: { w: 200 } },
      { tip: 'balon', x: 1280, y: 350, ozellik: { ip: 16 } },
      { tip: 'yildiz_kavanoz', x: 1475, y: 110, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'rampa', adet: 1 }, { tip: 'bant', adet: 1 }],
    yuvalar: [
      { tip: 'rampa', x: 500, y: 345, aci: 0.32, ayna: 1 },
      { tip: 'bant', x: 1040, y: 420, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b19_giris', ogret: 'b19_ogret', ipucu: 'b19_ipucu', bitis: 'b19_bitis' }
  });

  // 20 FİNAL "Mucit Feza'nın Şaheseri": sahnenin tamamında yılan gibi kıvrılan zincir (son bölüm).
  // Üst sıra (soldan sağa): pervane arabayı üfler → (Feza'nın BANDI iki raf arasındaki boşluğu kapatır) → araba dominoları
  // devirir → son domino topu raftan iter → top düşerken asılı zile çarpar (zil). Orta sıra (sağdan sola): top eğik tahtadan
  // iner → (Feza'nın RAMPASI) → kovaya çarpar → kova sola devrilir, su çiçeği açtırır (çiçek). Alt sıra (soldan sağa): top yere
  // düşer, yerdeki sandığa takılıp durur (yayın yeri: sandığın önü, gözle belli) → (Feza'nın YAYI) → top sandığın üstünden
  // zıplar → kapağın altındaki balonu iter → balon süzülüp tavandaki yıldız kavanozuna girer (en son).
  // Cila (5. tur): saksı Feza'dan uzaklaştı (sol alt boş), yerdeki bant kalktı (sade), sandık yaysız geçişi engeller.
  // hedefHepsi: zil + çiçek + yıldız kavanozu. Oto ile ~10 sn.
  L.push({
    no: 20, ad: 'Mucit Feza\'nın Şaheseri', konu: 'büyük final: her şey birlikte',
    gosterYuva: false, yapisma: 120, ipucuSonra: 1, hedefHepsi: true, sure: 18,
    sabit: [
      // üst sıra
      { tip: 'raf', x: 190, y: 230, aci: 0, ozellik: { w: 300 } },
      { tip: 'pervane', x: 85, y: 144, aci: 0, ayna: 1 },
      { tip: 'araba', x: 215, y: 177 },
      { tip: 'raf', x: 845, y: 230, aci: 0, ozellik: { w: 370 } },
      { tip: 'domino', x: 810, y: 164 },
      { tip: 'domino', x: 880, y: 164 },
      { tip: 'domino', x: 950, y: 164 },
      { tip: 'top', x: 1022, y: 187 },
      // orta sıra
      { tip: 'rampa', x: 1050, y: 430, aci: 0.32, ayna: -1 },
      { tip: 'raf', x: 630, y: 681, aci: 0, ozellik: { w: 90 } },
      { tip: 'kova', x: 645, y: 620, aci: 0, ayna: -1, ozellik: { damla: 22 } },
      { tip: 'cicek', x: 445, y: 900, ozellik: { gerek: 3 } },
      // alt sıra
      { tip: 'zil', x: 1120, y: 312, ozellik: { zincir: 250 } },
      { tip: 'kutu', x: 1000, y: 950, ozellik: { w: 100 } },
      { tip: 'raf', x: 1370, y: 866, aci: 0.03, ozellik: { w: 200 } },
      { tip: 'balon', x: 1330, y: 915 },
      { tip: 'yildiz_kavanoz', x: 1538, y: 110, ozellik: { ters: true } }
    ],
    tepsi: [{ tip: 'bant', adet: 1 }, { tip: 'rampa', adet: 1 }, { tip: 'yay', adet: 1 }],
    yuvalar: [
      { tip: 'bant', x: 500, y: 234, aci: 0, ayna: 1 },
      { tip: 'rampa', x: 860, y: 548, aci: 0.32, ayna: -1 },
      { tip: 'yay', x: 875, y: 965, aci: 0, ayna: 1 }
    ],
    sesler: { giris: 'b20_giris', ogret: 'b20_ogret', ipucu: 'b20_ipucu', bitis: 'b20_bitis' }
  });
})(window);
