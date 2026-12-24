/* Mucit Feza — OYUN (motor): döngü, tuval/DPR, kamera, Matter dünyası, sürükle-bırak, çalıştır/sıfırla, kazanma. Sözleşme: SPEC.md */
(function (global) {
  'use strict';
  var MF = global.MF || { W0: 1600, H0: 1000, bayrak: {}, hatalar: [], hata: function () {}, clamp: function (v, a, b) { return v < a ? a : v > b ? b : v; }, ease: function (t) { return t; } };
  var OLAY = global.OLAY || { on: function () {}, emit: function () {} };
  var M = global.Matter;
  var W0 = MF.W0, H0 = MF.H0, B = MF.bayrak || {};
  var ADIM = 1000 / 120;          // sabit fizik adımı (ms)
  var VMAX = 40;                  // tünellemeye karşı hız sınırı (birim / 16.7 ms; adım başına ≤ 20 birim)
  var YAPIS = 40;                // yuvaya yapışma mesafesi
  var SURE = 8;                   // başarısızlık süresi (sn)

  function hata(k, e) { try { MF.hata('motor ' + k, e); } catch (x) {} }
  function A() { return global.ARAYUZ || null; }
  function P() { return global.PARCA || null; }
  function tipOf(tip) { var p = P(); return p && p.TIPLER && p.TIPLER[tip] || null; }
  function sesCal(ad, g) { try { global.SES && SES.cal && SES.cal(ad, g); } catch (e) { hata('SES.cal', e); } }
  function konus(k) { try { if (k && global.SES && SES.konus) SES.konus(k); } catch (e) { hata('SES.konus', e); } }
  function efekt(tur, x, y, v) { try { global.EFEKT && EFEKT.patlat && EFEKT.patlat(tur, x, y, v); } catch (e) { hata('EFEKT', e); } }

  var tuval = document.getElementById('tuval');
  if (!tuval) { tuval = document.createElement('canvas'); tuval.id = 'tuval'; document.body.appendChild(tuval); }
  tuval.style.touchAction = 'none';
  var ctx = tuval.getContext('2d');
  var ew = 0, eh = 0, dpr = 1;
  var K = { s: 1, ox: 0, oy: 0 };

  var O = global.OYUN = global.OYUN || {};
  var durum = 'baslik', bolumNo = 0, bolum = null, deneme = 0, kazanilan = [];
  var motor = null, dunya = null;
  var parcalar = [];         // sahnedeki tüm parçalar (sabit + yerleştirilen)
  var sayac = 1;
  var calisT = 0, durgunT = 0, yerdeT = 0, hoppalaT = -1, kazandiT = -1;
  var surukle = null;        // {p, id, dx, dy, yeni}
  var basIz = null;          // {p, id, x, y, t, hareket}
  var animler = [];          // yapışma animasyonu
  var ucanlar = [];          // tepsiye geri uçan parçalar
  var oturma = [];           // yalnız görünüş: yuvaya oturma 'tık' sekmesi / serbest bırakınca yumuşak yerleşme {p, t, tur}
  var kaldirK = 0, alT = 0, cekX = 0, cekY = 0;   // yalnız görünüş: tutulan parçanın kalkışı, tepsiden çıkış, yuvaya çekilme
  var fezaAn = { poz: null, t: 0, sure: 0 };      // Feza'nın kısa tepkisi
  var ipucu = null;          // yuva listesi ya da null
  var ipucuHayalet = [];
  var oto = { faz: 0, t: 0, deneme: 0 };
  var otoAtlanan = [];
  var simZ = 0;              // fizik saati (sn): yalnız fizik adımlarıyla ilerler (hiz'dan bağımsız aynı davranış için)
  var baslaZ = -99, zaman = 0, sonT = 0, birikim = 0, kareMs = 0;
  var kayitliIzler = {};
  // 6. tur (5 yaş): sözsüz gösterim eli, boşta nazik yardım, yanlış dokunuşa karşı koruma (yalnız görünüş/ses; fizik ve oto aynen)
  var sonDokunZ = -99, kurZ = -99;       // son dokunuş (zaman)
  var yardim = { n: 0, son: -99, tur: null, yv: null, t: -1 };   // boşta yardım: en çok 2 kez/bölüm
  var iptalOlay = false;     // pointercancel: parçayı eski yerine/tepsiye döndür

  // ---------- tuval ve kamera ----------
  function boyutla() {
    dpr = Math.min(global.devicePixelRatio || 1, 2.5);
    var w = Math.max(1, Math.round((global.innerWidth || 1024) * dpr)), h = Math.max(1, Math.round((global.innerHeight || 768) * dpr));
    if (w !== tuval.width || h !== tuval.height) { tuval.width = w; tuval.height = h; }
    ew = w; eh = h; kamera();
  }
  function tepsiH() {
    var a = A(), v = 0;
    try { if (a && a.tepsiYuksekligi) v = +a.tepsiYuksekligi(ew, eh) || 0; } catch (e) { hata('tepsiYuksekligi', e); }
    return v > 0 ? v : Math.round(eh * 0.17);
  }
  // ARAYUZ sahne dışında alan isteyebilir: ARAYUZ.sagSerit(ew,eh) (yatayda sağda ayrılan piksel), ARAYUZ.altBant(ew,eh) (dikeyde tepsinin üstünde ayrılan piksel)
  function arayuzAlan(ad) {
    var a = A(), v = 0;
    try { if (a && typeof a[ad] === 'function') v = +a[ad](ew, eh) || 0; else if (a && typeof a[ad] === 'number') v = a[ad]; } catch (e) { hata(ad, e); }
    return v > 0 && isFinite(v) ? v : 0;
  }
  // ARAYUZ.sahneAlani(ew, eh) → {x,y,w,h} (ekran pikseli) varsa sahne bu dikdörtgene sığdırılır; yoksa eski kamera
  function sahneAlaniAl() {
    var a = A();
    try {
      if (a && typeof a.sahneAlani === 'function') {
        var r = a.sahneAlani(ew, eh);
        if (r && isFinite(r.x) && isFinite(r.y) && r.w > 10 && r.h > 10) return r;
      }
    } catch (e) { hata('sahneAlani', e); }
    return null;
  }
  function kamera() {
    var sa = sahneAlaniAl();
    if (sa) {
      var ss0 = Math.min(sa.w / W0, sa.h / H0);
      K.s = ss0; K.ox = sa.x + (sa.w - W0 * ss0) / 2; K.oy = sa.y + (sa.h - H0 * ss0) / 2;
      return;
    }
    var th = tepsiH(), h = eh - th;
    if (eh > ew * 1.1) {   // dikey: tam genişlik, Feza alttaki bantta
      var ab = Math.min(arayuzAlan('altBant'), h * 0.3);
      var sd = Math.min(ew * 0.97 / W0, (h - ab) * 0.93 / H0);
      K.s = sd; K.ox = (ew - W0 * sd) / 2;
      // sahneyi biraz aşağı kaydır: alt bant yalnız Feza'nın (≈ eh*0.17) sığacağı kadar kalsın
      var bantIste = Math.max(ab, eh * 0.17 * 1.12 + 6);
      K.oy = Math.max(0, Math.min((h - ab - H0 * sd) * 0.62, h - H0 * sd - bantIste));
    } else {               // yatay: yanlarda ~%12 ve üstte ≥ %7 atölye dekoru şeridi; sahne tepsiye yaslı
      var tavan = eh * 0.07, alt = eh * 0.008, ss = Math.min(arayuzAlan('sagSerit'), ew * 0.2);
      var s = Math.min((ss ? Math.min(ew * 0.76, ew - 2 * ss - ew * 0.02) : ew * 0.76) / W0, (h - tavan - alt) / H0);
      K.s = s; K.ox = (ew - W0 * s) / 2; K.oy = h - alt - H0 * s;
      if (ss && K.ox + W0 * s > ew - ss) K.ox = Math.max(ew * 0.01, ew - ss - W0 * s);
    }
  }
  // sahnenin ekrandaki dikdörtgeni (ekran pikseli) — arayüz düğmelerini bunun dışına koysun
  function kameraDik() {
    return { x: K.ox, y: K.oy, w: W0 * K.s, h: H0 * K.s, s: K.s, ox: K.ox, oy: K.oy, ew: ew, eh: eh, tepsi: tepsiH(), dikey: eh > ew * 1.1 };
  }
  function ekranSahne(x, y) { return { x: (x - K.ox) / K.s, y: (y - K.oy) / K.s }; }
  O.K = K;

  // ---------- dünya ----------
  function dunyaKur() {
    if (!M) return;
    try {
      if (motor) { M.World.clear(motor.world, false); M.Engine.clear(motor); }
      motor = M.Engine.create({ gravity: { x: 0, y: 1, scale: 0.001 }, positionIterations: 10, velocityIterations: 8, constraintIterations: 4, enableSleeping: false });
      dunya = motor.world;
      var st = { isStatic: true, friction: 0.6, label: 'sinir' };
      M.Composite.add(dunya, [
        M.Bodies.rectangle(W0 / 2, H0 + 20, W0 + 400, 40, st),
        M.Bodies.rectangle(-20, H0 / 2 - 500, 40, H0 + 1200, st),
        M.Bodies.rectangle(W0 + 20, H0 / 2 - 500, 40, H0 + 1200, st)
      ]);
      M.Events.on(motor, 'collisionStart', carpisma);
    } catch (e) { hata('dunyaKur', e); }
  }
  function yedekOlustur(p, dn) {
    var b, o = p.ozellik || {};
    if (p.tip === 'top') b = M.Bodies.circle(p.x, p.y, o.r || 30, { restitution: 0.3, friction: 0.02 });
    else if (p.tip === 'domino') b = M.Bodies.rectangle(p.x, p.y, 20, 110, { angle: p.aci || 0 });
    else b = M.Bodies.rectangle(p.x, p.y, 220, 22, { isStatic: true, angle: (p.aci || 0) * (p.ayna || 1) });
    b.parca = p; p.govdeler = [b]; p.kisitlar = [];
    M.Composite.add(dn, b);
  }
  function parcaKur(p, dn) {
    dn = dn || dunya; p.govdeler = []; p.kisitlar = []; p.durum = {};
    if (!M || !dn) return;
    try {
      var T = tipOf(p.tip);
      if (T && T.olustur) T.olustur(p, dn); else yedekOlustur(p, dn);
      (p.govdeler || []).forEach(function (g) { g.parca = p; });
    } catch (e) { hata('olustur ' + p.tip, e); }
  }
  function parcaKaldir(p) {
    if (!M || !dunya) return;
    try {
      var Pm = P();
      if (Pm && Pm.kaldir) { Pm.kaldir(p, dunya); }
      (p.kisitlar || []).forEach(function (c) { M.Composite.remove(dunya, c, true); });
      (p.govdeler || []).forEach(function (g) { M.Composite.remove(dunya, g, true); });
    } catch (e) { hata('kaldir', e); }
    p.govdeler = []; p.kisitlar = [];
  }
  function hepsiniKur() {
    dunyaKur();
    parcalar.forEach(function (p) { parcaKur(p); });
  }
  function yeniParca(d, sabit) {
    return { id: sayac++, tip: d.tip, x: +d.x || 0, y: +d.y || 0, aci: +d.aci || 0, ayna: d.ayna === -1 ? -1 : 1, sabit: !!sabit,
      ozellik: JSON.parse(JSON.stringify(d.ozellik || {})), govdeler: [], kisitlar: [], durum: {}, yuva: null };
  }

  // ---------- topun izi: gittiği yol nokta nokta panoda kalır (yeni denemede eskisi söner) ----------
  var IZLI = { top: 1, araba: 1, balon: 1 }, IZ_ARA = 36, IZ_COK = 700, topIzi = null, eskiIz = null;
  function izYeni() {
    if (topIzi && topIzi.n) { eskiIz = topIzi; eskiIz.sol = 1; }
    topIzi = { n: 0, son: {}, yol: global.Path2D ? new global.Path2D() : null, sol: 1 };
  }
  function izSil() { topIzi = eskiIz = null; }
  function izKaydet() {
    if (!topIzi || !topIzi.yol || topIzi.n >= IZ_COK) return;
    for (var i = 0; i < parcalar.length; i++) {
      var p = parcalar[i]; if (!IZLI[p.tip] || !p.govdeler || !p.govdeler[0]) continue;
      var q = p.govdeler[0].position, s = topIzi.son[p.id];
      if (s && Math.pow(q.x - s.x, 2) + Math.pow(q.y - s.y, 2) < IZ_ARA * IZ_ARA) continue;
      topIzi.son[p.id] = { x: q.x, y: q.y };
      if (!s) continue;                               // topun durduğu yer: nokta konmaz
      topIzi.yol.moveTo(q.x + 7, q.y); topIzi.yol.arc(q.x, q.y, 7, 0, Math.PI * 2); topIzi.n++;
    }
  }
  function izCiz(c, dt) {
    [eskiIz, topIzi].forEach(function (z, i) {
      if (!z || !z.n || !z.yol) return;
      if (!i || durum === 'kazandi') z.sol = Math.max(0, z.sol - dt / 0.9);   // eski iz ve kazanınca kalan iz yumuşakça söner
      if (z.sol <= 0) return;
      c.save(); c.globalAlpha = (durum === 'kur' ? 0.62 : 0.4) * z.sol;
      c.strokeStyle = 'rgba(4,34,40,0.55)'; c.lineWidth = 4; c.stroke(z.yol);
      c.fillStyle = '#ffedb8'; c.fill(z.yol); c.restore();
    });
    if (eskiIz && eskiIz.sol <= 0) eskiIz = null;
  }

  // ---------- menü kartı resmi: bölümün sahnesi küçük boyda (tepsi parçaları çizilmez) ----------
  function minik(c, no, x, y, w, h) {   // (x,y,w,h) kutusuna, sahnenin dolu kısmı büyütülerek sığdırılır
    var b = bolumBul(no); if (!b || !M) return false;
    var dn = M.Composite.create(), L = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    (b.sabit || []).forEach(function (d, i) {
      var p = yeniParca(d, true); p.id = 900000 + no * 100 + i;
      try { parcaKur(p, dn); L.push(p); } catch (e) { hata('minik', e); }
      var T = tipOf(p.tip), bw = (T && T.boy && T.boy.w || 100) / 2, bh = (T && T.boy && T.boy.h || 100) / 2, q = Math.max(Math.abs(Math.cos(p.aci)) * bw, 40), kut = [p.x - q, p.y - bh, p.x + q, p.y + bh];
      (p.govdeler || []).forEach(function (g) { if (!g.isSensor && g.bounds) { kut[0] = Math.min(kut[0], g.bounds.min.x); kut[1] = Math.min(kut[1], g.bounds.min.y); kut[2] = Math.max(kut[2], g.bounds.max.x); kut[3] = Math.max(kut[3], g.bounds.max.y); } });
      x0 = Math.min(x0, kut[0]); y0 = Math.min(y0, kut[1]); x1 = Math.max(x1, kut[2]); y1 = Math.max(y1, kut[3]);
    });
    if (!L.length) return false;
    x0 = Math.max(0, x0 - 50); y0 = Math.max(0, y0 - 60); x1 = Math.min(W0, x1 + 50); y1 = Math.min(H0, y1 + 40);
    var s = Math.min(w / (x1 - x0), h / (y1 - y0), w / W0 * 1.7);
    c.save(); c.translate(x + (w - (x1 - x0) * s) / 2, y1 > H0 - 10 ? y + h - (y1 - y0) * s : y + (h - (y1 - y0) * s) / 2); c.scale(s, s); c.translate(-x0, -y0);
    L.forEach(function (p) { c.save(); parcaCiz(c, p); c.restore(); });
    c.restore();
    try { M.Composite.clear(dn, false); } catch (e) {}
    return true;
  }

  // ---------- bölüm ----------
  var siraliN = -1;
  function bolumler() {
    var L = global.BOLUMLER;
    if (!L || !L.length) return null;
    if (L.length !== siraliN) {   // bölüm dosyaları sırasız eklenebilir: no'ya göre sırala (kararlı)
      try {
        var k = L.map(function (b, i) { return { b: b, i: i }; }).filter(function (x) { return x.b && typeof x.b === 'object'; });
        k.sort(function (a, b) { var na = +a.b.no || 999, nb = +b.b.no || 999; return na - nb || a.i - b.i; });
        L.length = 0; k.forEach(function (x) { L.push(x.b); });
      } catch (e) { hata('sirala', e); }
      siraliN = L.length;
    }
    return L.length ? L : null;
  }
  // 2. tur alanları: varsa bölümünkini, yoksa no'ya göre varsayılanı kullan (1–3 kolay, 4+ gizli yuva)
  function kolayMi() { return !bolum || (+bolum.no || bolumNo || 1) <= 3; }
  function gosterYuva() { return false; }   // 4. tur: hiçbir yardım yok
  function yapisma() { return YAPIS; }   // sabit 40: yalnız titrek parmak payı
  function sure() { var v = bolum && +bolum.sure; return v > 0 ? Math.min(60, v) : SURE; }
  // hedefHepsi: sahnedeki bütün hedef parçalar tamam olunca kazan
  function hedeflerTamam() {
    if (!bolum || !bolum.hedefHepsi) return true;
    for (var i = 0; i < parcalar.length; i++) {
      var p = parcalar[i], T = tipOf(p.tip);
      if (T && T.hedef && !(p.durum && p.durum.tamam)) return false;
    }
    return true;
  }
  function ipucuSonra() { return 0; }
  function bolumBul(no) {
    var L = bolumler(); if (!L) return null;
    for (var i = 0; i < L.length; i++) if (L[i].no === no) return L[i];
    return L[Math.max(0, Math.min(L.length - 1, no - 1))];
  }
  function bolumBasla(no) {
    var b = bolumBul(no);
    bolum = b; bolumNo = b ? (b.no || no) : no;
    parcalar = []; deneme = 0; ipucu = null; ipucuHayalet = []; O.ipucu = null; animler = []; ucanlar = []; oturma = []; surukle = null; basIz = null; kaldirK = 0; fezaAn.sure = 0; izSil();
    if (b) (b.sabit || []).forEach(function (d) { parcalar.push(yeniParca(d, true)); });
    hepsiniKur();
    durum = 'kur'; hoppalaT = -1; kazandiT = -1; calisT = 0; baslaZ = zaman;
    oto = { faz: 0, t: 0, deneme: 0 };
    yardim = { n: 0, son: -99, tur: null, yv: null, t: -1 };
    try { global.EFEKT && EFEKT.sifirla && EFEKT.sifirla(); } catch (e) { hata('EFEKT.sifirla', e); }
    OLAY.emit('bolumBasladi', { no: bolumNo });
    girisDe(b);
  }
  // Yeni odaya girildiyse önce odanın sözü ('oda_<ad>'; kaydı yoksa sessiz geçer), bitince bölümün giriş sözü
  function girisDe(b) {
    var a = A(), no = bolumNo, once = null, giris = b && b.sesler && b.sesler.giris;
    try { once = a && a.odaSozu ? a.odaSozu(no) : null; } catch (e) { hata('odaSozu', e); }
    if (!once) { konus(giris); return; }
    try { global.SES && SES.konus && SES.konus(once, function () { if (bolumNo === no && durum === 'kur') konus(giris); }); } catch (e) { hata('SES.konus', e); konus(giris); }
  }
  function tepsiListe() {
    var L = [];
    if (!bolum) return L;
    (bolum.tepsi || []).forEach(function (t) {
      var kullanilan = 0;
      parcalar.forEach(function (p) { if (!p.sabit && p.tip === t.tip) kullanilan++; });
      if (surukle && surukle.yeni && surukle.p.tip === t.tip && parcalar.indexOf(surukle.p) < 0) kullanilan++;
      L.push({ tip: t.tip, adet: t.adet || 1, kalan: Math.max(0, (t.adet || 1) - kullanilan) });
    });
    return L;
  }
  function kalan(tip) { var L = tepsiListe(); for (var i = 0; i < L.length; i++) if (L[i].tip === tip) return L[i].kalan; return 0; }

  // ---------- çalıştır / sıfırla ----------
  var yavas = false;   // kaplumbağa düğmesi: makineyi yavaş izleme (her çalıştırmada normal hızla başlar)
  function calistir() {
    if (durum !== 'kur') return;
    yavas = false;
    animleriBitir();
    if (surukle) birak(surukle.id, null, null, true);
    hepsiniKur();
    izYeni();
    durum = 'calis'; calisT = 0; durgunT = 0; yerdeT = 0; hoppalaT = -1;
    sesCal('calistir');
    OLAY.emit('calisti');
  }
  function sifirla(sessiz) {
    if (durum === 'baslik' || durum === 'bitti') return;
    durum = 'kur'; hoppalaT = -1; kazandiT = -1; calisT = 0; kurZ = zaman;
    parcalar.forEach(function (p) { p.durum = {}; });
    hepsiniKur();
    try { global.EFEKT && EFEKT.sifirla && EFEKT.sifirla(); } catch (e) { hata('EFEKT.sifirla', e); }
    if (!sessiz) sesCal('tik');
    OLAY.emit('sifirlandi');
  }
  function hoppala() {
    if (hoppalaT >= 0 || durum !== 'calis') return;
    hoppalaT = 0; deneme++;
    var t = topBul();
    efekt('hoppala', t ? t.x : W0 / 2, t ? t.y : H0 / 2);
    sesCal('hoppala');
    OLAY.emit('hoppala');
  }
  function ipucuAc() {   // 4. tur: çağrılmaz
    return;
    ipucu = (bolum.yuvalar || []).slice();
    O.ipucu = { yuvalar: ipucu };
    ipucuHayalet = ipucu.map(function (y) {
      var p = yeniParca(y, false);
      try { if (M) parcaKur(p, M.Composite.create()); } catch (e) { hata('ipucu', e); }
      return p;
    });
  }
  function kazan() {
    if (durum !== 'calis') return;
    durum = 'kazandi'; kazandiT = 0; hoppalaT = -1;
    if (kazanilan.indexOf(bolumNo) < 0) kazanilan.push(bolumNo);
    try { localStorage.setItem('mucit3-bir', JSON.stringify(kazanilan)); } catch (e) {}
    try { global.EFEKT && EFEKT.kutla && EFEKT.kutla(); } catch (e) { hata('EFEKT.kutla', e); }
    sesCal('kazandi');
    if (bolum && bolum.sesler) konus(bolum.sesler.bitis);
    OLAY.emit('kazandi', { no: bolumNo });
  }
  function sonraki() {
    var L = bolumler(); if (!L) return;
    var i = L.indexOf(bolum);
    if (i < 0 || i + 1 >= L.length) { durum = 'bitti'; OLAY.emit('bitti'); return; }
    bolumBasla(L[i + 1].no || i + 2);
  }
  function topBul() {
    for (var i = 0; i < parcalar.length; i++) if (parcalar[i].tip === 'top' && parcalar[i].govdeler[0]) return parcalar[i].govdeler[0].position;
    return null;
  }
  try { kazanilan = JSON.parse(localStorage.getItem('mucit3-bir') || '[]') || []; } catch (e) { kazanilan = []; }
  if (!Array.isArray(kazanilan)) kazanilan = [];

  // ---------- fizik ----------
  function carpisma(ev) {
    var Pm = P();
    ev.pairs.forEach(function (pr) {
      try {
        var a = pr.bodyA, b = pr.bodyB;
        var va = hizV(a), vb = hizV(b);
        var hiz = Math.sqrt(Math.pow(va.x - vb.x, 2) + Math.pow(va.y - vb.y, 2));
        var ust = false;
        if (Pm && Pm.carpisma) ust = Pm.carpisma(a, b, hiz);
        if (ust !== true && hiz > 2.5) {
          var c = pr.collision && pr.collision.supports && pr.collision.supports[0];
          var x = c ? c.x : (a.position.x + b.position.x) / 2, y = c ? c.y : (a.position.y + b.position.y) / 2;
          var anah = Math.min(a.id, b.id) + '_' + Math.max(a.id, b.id);
          if (!kayitliIzler[anah] || calisT - kayitliIzler[anah] > 0.25) {
            kayitliIzler[anah] = calisT;
            var tip = (a.parca && a.parca.tip === 'domino' && b.parca && b.parca.tip === 'domino') ? 'domino' : 'carp';
            sesCal(tip, Math.min(1, hiz / 12));
            if (hiz > 4) efekt('toz', x, y, { guc: Math.min(1, hiz / 14) });
          }
        }
      } catch (e) { hata('carpisma', e); }
    });
  }
  function hizV(g) { return (M.Body.getVelocity ? M.Body.getVelocity(g) : g.velocity); }
  function hizS(g) { return (M.Body.getSpeed ? M.Body.getSpeed(g) : g.speed); }
  function fizikAdim() {
    if (!motor) return;
    try { M.Engine.update(motor, ADIM); } catch (e) { hata('Engine.update', e); }
    simZ += ADIM / 1000;
    var Pm = P();
    var bodies = M.Composite.allBodies(dunya);
    for (var i = 0; i < bodies.length; i++) {
      var g = bodies[i];
      if (g.isStatic) continue;
      var v = hizV(g), sp = Math.sqrt(v.x * v.x + v.y * v.y);
      if (sp > VMAX) M.Body.setVelocity(g, { x: v.x * VMAX / sp, y: v.y * VMAX / sp });
      // sahneden çok uzağa kaçan gövdeyi durdur
      if (g.position.y > H0 + 300 || g.position.x < -300 || g.position.x > W0 + 300) { M.Body.setStatic(g, true); }
    }
    // parça güncellemesi (pervane kuvveti, kova, yay…): PARCA.guncelle yoksa tipin kendi guncelle'si
    for (var pi = 0; pi < parcalar.length; pi++) {
      var pp = parcalar[pi];
      try {
        if (Pm && Pm.guncelle) Pm.guncelle(pp, ADIM / 1000, dunya);
        else { var Tg = tipOf(pp.tip); if (Tg && typeof Tg.guncelle === 'function' && pp.govdeler && pp.govdeler.length) Tg.guncelle(pp, ADIM / 1000, dunya); }
      } catch (e) { hata('guncelle ' + pp.tip, e); }
    }
  }
  function yuvarlanSes() {
    if (!(global.SES && SES.yuvarlan) || !motor) return;
    try {
      var h = 0, L = motor.pairs.list;
      for (var i = 0; i < L.length; i++) {
        var pr = L[i]; if (!pr.isActive) continue;
        var a = pr.bodyA, b = pr.bodyB, t = (a.parca && a.parca.tip === 'top') ? a : (b.parca && b.parca.tip === 'top') ? b : null;
        var ts = t ? hizS(t) : 0; if (ts > 0.6) h = Math.max(h, Math.min(1, ts / 12));
      }
      SES.yuvarlan(hoppalaT >= 0 ? 0 : h);
    } catch (e) { hata('SES.yuvarlan', e); }
  }
  function hepsiDurgun() {
    var bodies = M.Composite.allBodies(dunya), var0 = false;
    for (var i = 0; i < bodies.length; i++) {
      var g = bodies[i];
      if (g.isStatic) continue;
      var0 = true;
      if (hizS(g) > 0.25 || Math.abs(g.angularVelocity) > 0.004) return false;
    }
    return var0 || true;
  }

  // 7. tur: top(lar) taban çizgisinde yavaşça yuvarlanıyor, başka her şey durgun ve önünde ulaşabileceği bir şey yok → erken Hoppala.
  // (sepet tabandan tırmanılamaz; topun önündeki başka her parça — zil, domino, yay… — erken kesmeyi engeller)
  function yerdeTakildi() {
    var bodies = M.Composite.allBodies(dunya), toplar = [];
    for (var i = 0; i < bodies.length; i++) {
      var g = bodies[i]; if (g.isStatic) continue;
      if (g.parca && g.parca.tip === 'top') { toplar.push(g); continue; }
      if (hizS(g) > 0.4 || Math.abs(g.angularVelocity) > 0.01) return false;
    }
    if (!toplar.length) return false;
    for (var t = 0; t < toplar.length; t++) {
      var tg = toplar[t], r = tg.circleRadius || 30, v = hizV(tg);
      if (tg.position.y < H0 - r - 6 || hizS(tg) > 5) return false;
      var yon = v.x > 0.05 ? 1 : v.x < -0.05 ? -1 : 0, menzil = 140 + Math.abs(v.x) * 60;
      for (var j = 0; j < parcalar.length; j++) {
        var p = parcalar[j]; if (p.tip === 'top' || p.tip === 'sepet') continue;
        var gv = p.govdeler || [];
        for (var k = 0; k < gv.length; k++) {
          var b = gv[k].bounds; if (!b || b.max.y < H0 - 2.5 * r) continue;   // tabana yakın değil
          var dx = b.max.x < tg.position.x ? b.max.x - tg.position.x : b.min.x > tg.position.x ? b.min.x - tg.position.x : 0;
          if (dx === 0 || (Math.abs(dx) < menzil && (yon === 0 || dx * yon > 0))) return false;
        }
      }
    }
    return true;
  }

  // ---------- güncelleme ----------
  function guncelle(dt) {
    zaman += dt;
    // yapışma animasyonları
    for (var i = animler.length - 1; i >= 0; i--) {
      var an = animler[i]; an.t += dt / 0.28;
      var k = MF.ease(Math.min(1, an.t)), p = an.p;
      p.x = an.x0 + (an.x1 - an.x0) * k; p.y = an.y0 + (an.y1 - an.y0) * k; p.aci = an.a0 + (an.a1 - an.a0) * k;
      if (an.t >= 1) { animler.splice(i, 1); p.ayna = an.ayna; gorOtur(p, 'tik'); sesCal('tik', 0.3); fezaTepki('goster', 1.1); }
      yenidenKur(p);
    }
    for (var o = oturma.length - 1; o >= 0; o--) { oturma[o].t += dt / (oturma[o].tur === 'tik' ? 0.26 : oturma[o].tur === 'salla' ? 0.4 : 0.2); if (oturma[o].t >= 1) oturma.splice(o, 1); }
    var tutuyor = !!(surukle && durum === 'kur' && (!basIz || basIz.hareket));
    kaldirK = MF.clamp(kaldirK + (tutuyor ? 1 : -1) * dt / 0.12, 0, 1);
    if (surukle) alT += dt; else alT = 0;
    if (fezaAn.sure > 0) fezaAn.t += dt;
    for (var u = ucanlar.length - 1; u >= 0; u--) {
      var uc = ucanlar[u]; uc.t += dt / 0.34;
      if (uc.t >= 1) { ucanlar.splice(u, 1); tepsiyeKoy(uc.p); }
    }
    if (durum === 'calis') {
      var akis = dt * 1000 * (B.hiz || 1) * (yavas ? 0.48 : 1) / ADIM + birikim, n = Math.min(24, Math.round(akis));   // yavas: kaplumbağa; adımlar aynı, yalnız saniyede daha az adım
      birikim = Math.min(1, akis - n);   // eksi artan da taşınır: hız her ekranda (60/120 Hz) aynı kalır
      for (var j = 0; j < n && durum === 'calis'; j++) { fizikAdim(); izKaydet(); }
      var sdt = j * ADIM / 1000;   // gerçekten işlenen fizik süresi (yavaş karede sayaç fizikten öne geçmesin)
      yuvarlanSes();
      calisT += sdt;
      if (hoppalaT >= 0) {
        hoppalaT += sdt;
        if (hoppalaT >= 1.8) {   // Feza topun nereye düştüğünü görsün (yol izi panoda kalır)
          sifirla(true); fezaTepki('dusun', 1.6);
          if (B.oto) { oto.faz = 1; oto.t = 0; }
        }
      } else {
        if (M && dunya && hepsiDurgun() && calisT > 1.2) durgunT += sdt; else durgunT = 0;
        if (calisT > 2.5 && yerdeTakildi()) yerdeT += sdt; else yerdeT = 0;
        if (calisT > sure() || durgunT > 0.8 || yerdeT > 1.2) hoppala();
      }
    } else if (durum === 'kazandi') {
      kazandiT += dt;
      if (M && motor) { for (var q = 0; q < 2; q++) fizikAdim(); }  // kutlamada top yerine otursun
      if (B.oto && kazandiT > 2) sonraki();
    }
    if (B.oto) otoGuncelle(dt);
    try { global.EFEKT && EFEKT.guncelle && EFEKT.guncelle(dt); } catch (e) { hata('EFEKT.guncelle', e); }
  }
  function otoGuncelle(dt) {
    if (durum !== 'kur' || !bolum) return;
    oto.t += dt;
    if (oto.faz === 0 && oto.t > 0.5) {
      (bolum.yuvalar || []).forEach(function (y) {
        if (yuvaDolu(y)) return;
        if (kalan(y.tip) <= 0) return;
        var p = yeniParca(y, false); p.x = y.x; p.y = y.y; p.yuva = y;
        parcalar.push(p); parcaKur(p);
        OLAY.emit('parcaBirakildi', { p: p, yuva: y });
      });
      oto.faz = 1; oto.t = 0;
    } else if (oto.faz === 1 && oto.t > 0.8 && !animler.length) {
      if (oto.deneme++ < 4) { oto.faz = 2; calistir(); }
      else { otoAtlanan.push(bolumNo); oto.faz = 3; sonraki(); }   // 4 denemede çözülemedi: zinciri sürdür, bilgi().otoAtlanan'a yaz
    }
  }
  function yuvaDolu(y) {
    for (var i = 0; i < parcalar.length; i++) if (parcalar[i].yuva === y) return true;
    return false;
  }
  function tepsiyeKoy(p) {
    var i = parcalar.indexOf(p);
    if (i >= 0) { parcaKaldir(p); parcalar.splice(i, 1); }
  }
  function gorOtur(p, tur) { oturma = oturma.filter(function (o) { return o.p !== p; }); oturma.push({ p: p, t: 0, tur: tur }); }
  function oturmaBul(p) { for (var i = 0; i < oturma.length; i++) if (oturma[i].p === p) return oturma[i]; return null; }
  var fezaR = null;   // Feza'nın ekrandaki yeri (dokunuş için)
  function fezaTepki(poz, sure) { fezaAn = { poz: poz, t: 0, sure: sure }; }

  // ---------- 6. tur: sözsüz yardım (yalnız ?oto yokken; fizik/yapışma/kazanma aynen) ----------
  function konusuyor() { try { return !!(global.SES && SES.konusuyor && SES.konusuyor()); } catch (e) { return false; } }
  function siradakiYuva() {
    if (!bolum) return null;
    var L = bolum.yuvalar || [];
    for (var i = 0; i < L.length; i++) if (!yuvaDolu(L[i]) && kalan(L[i].tip) > 0) return L[i];
    return null;
  }
  function tepsiBos() { var L = tepsiListe(); for (var i = 0; i < L.length; i++) if (L[i].kalan > 0) return false; return L.length > 0; }
  function konanVar() { for (var i = 0; i < parcalar.length; i++) if (!parcalar[i].sabit) return true; return false; }
  function bostaSure() { return zaman - Math.max(baslaZ, sonDokunZ, yardim.son, kurZ); }
  // çocuk ~15 sn hiçbir şeye dokunmazsa nazik yardım: Feza gösterir + parçanın yeri hafifçe parlar ya da Çalıştır'a dikkat; en çok 2 kez/bölüm
  function yardimGuncelle(dt) {
    if (yardim.t >= 0) { yardim.t += dt; if (yardim.t > 4.5) yardim.t = -1; }
    if (durum !== 'kur' || !bolum || surukle || animler.length || ucanlar.length) return;
    if (yardim.n >= 2 || bostaSure() < (yardim.n ? 30 : 15)) return;
    var yv = siradakiYuva(), tur = yv ? 'yer' : (tepsiBos() ? 'calistir' : null);
    if (!tur) return;
    yardim.n++; yardim.son = zaman; yardim.tur = tur; yardim.yv = yv; yardim.t = 0;
    fezaTepki('goster', 3.5);
    if (!konusuyor()) konus(tur === 'calistir' ? 'yardim_calistir' : (konanVar() ? 'yardim_yer' : 'yardim_koy'));
  }
  function calistirNoktasi() {
    var a = A();
    try { if (a && typeof a.calistirNoktasi === 'function') { var n = a.calistirNoktasi(); if (n && isFinite(n.x)) return n; } } catch (e) { hata('calistirNoktasi', e); }
    // arayüzün düzeniyle aynı hesap (arayuz.js › duzen)
    var u = Math.max(1, ew / Math.max(1, global.innerWidth || ew)), th = tepsiH(), cr = th * 0.42;
    return { x: ew - 14 * u - cr - 22 * u, y: eh - th + th * 0.53, r: cr };
  }
  // gösterim eli: tepsideki parçadan yuvaya (1–3) ya da sahneye doğru (yer gösterilmeyen bölümler) kayan yarı saydam parmak
  function elVeri() {
    return null;   // 4. tur: gösteren el yok
    if (B.oto || durum !== 'kur' || !bolum || surukle || ucanlar.length || animler.length || konanVar()) return null;
    var hic = sonDokunZ < baslaZ;                  // bu bölümde henüz dokunmadı
    var gec = hic ? ((+bolum.no || bolumNo) === 1 ? 1.6 : 5) : 9;
    var t = zaman - Math.max(baslaZ, sonDokunZ) - gec;
    if (t < 0) return null;
    var DON = 3.4, tur = t % (3 * DON + 12);       // 3 kez göster, sonra 12 sn dinlen
    if (tur >= 3 * DON) return null;
    var yv = siradakiYuva(), a = A(); if (!yv || !a || !a.tepsiNoktasi) return null;
    var tn = null; try { tn = a.tepsiNoktasi(yv.tip); } catch (e) { hata('tepsiNoktasi', e); }
    if (!tn || !isFinite(tn.x)) return null;
    var hx, hy;
    if (gosterYuva()) { hx = K.ox + yv.x * K.s; hy = K.oy + yv.y * K.s; }
    else { hx = tn.x + (K.ox + W0 * K.s * 0.5 - tn.x) * 0.5; hy = K.oy + H0 * K.s * 0.5; }
    return { u: tur % DON, ilk: MF.clamp(t / 0.6, 0, 1), tip: yv.tip, x0: tn.x, y0: tn.y, x1: hx, y1: hy };
  }
  var elTuval = null, elTuvalR = 0;
  function elResmi(r) {
    r = Math.max(8, Math.round(r));
    if (elTuval && elTuvalR === r) return elTuval;
    var cv = document.createElement('canvas'); cv.width = Math.ceil(r * 1.6); cv.height = Math.ceil(r * 1.75);
    var c = cv.getContext('2d'); c.translate(r * 0.55, r * 0.08);      // parmak ucu (0,0)
    function yuv(x, y, w, h, rr) { c.beginPath(); c.moveTo(x + rr, y); c.arcTo(x + w, y, x + w, y + h, rr); c.arcTo(x + w, y + h, x, y + h, rr); c.arcTo(x, y + h, x, y, rr); c.arcTo(x, y, x + w, y, rr); c.closePath(); }
    function sekiller(f) {
      yuv(-0.14 * r, -0.02 * r, 0.28 * r, 0.8 * r, 0.14 * r); f();                    // işaret parmağı
      yuv(-0.3 * r, 0.5 * r, 0.78 * r, 0.82 * r, 0.26 * r); f();                       // avuç
      [0.2, 0.36, 0.5].forEach(function (k, i) { c.beginPath(); c.ellipse(k * r + 0.04 * r, 0.62 * r + i * 0.05 * r, 0.12 * r, 0.15 * r, 0, 0, Math.PI * 2); f(); });   // kıvrık parmaklar
      c.beginPath(); c.ellipse(-0.3 * r, 0.82 * r, 0.11 * r, 0.24 * r, -0.5, 0, Math.PI * 2); f();   // başparmak
    }
    c.lineJoin = 'round'; c.strokeStyle = '#5a3418'; c.lineWidth = 0.11 * r;
    sekiller(function () { c.stroke(); });
    var g = c.createLinearGradient(-0.3 * r, 0, 0.5 * r, 1.3 * r); g.addColorStop(0, '#fff8ec'); g.addColorStop(1, '#f6d2b0');
    c.fillStyle = g; sekiller(function () { c.fill(); });
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-0.04 * r, 0.12 * r, 0.04 * r, 0.1 * r, 0, 0, Math.PI * 2); c.fill();   // parmak ucu parıltısı
    c.fillStyle = 'rgba(214,150,120,0.55)'; yuv(-0.09 * r, 0.03 * r, 0.18 * r, 0.14 * r, 0.07 * r); c.fill();                          // tırnak
    elTuval = cv; elTuvalR = r; return cv;
  }
  function elCiz(c, x, y, r, alfa, bas) {
    var im = elResmi(r);
    c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(-0.32); var s = 1 - 0.1 * bas; c.scale(s, s);
    c.drawImage(im, -r * 0.55, -r * 0.08); c.restore();
  }
  function halka(c, x, y, r, k, alfa) {   // yumuşak dokunuş halkası (k: 0..1 genişleme)
    c.save(); c.strokeStyle = 'rgba(255,226,150,' + (alfa * (1 - k)).toFixed(3) + ')'; c.lineWidth = r * 0.16 * (1 - k) + 1;
    c.beginPath(); c.arc(x, y, r * (0.35 + 0.65 * k), 0, Math.PI * 2); c.stroke(); c.restore();
  }
  function gosterimCiz(c) {
    var e = elVeri(); if (!e) return;
    var th = tepsiH(), r = th * 0.5, u = e.u, A0 = 0.82 * e.ilk;
    var fa = MF.clamp(u / 0.4, 0, 1), git = MF.ease(MF.clamp((u - 0.8) / 1.5, 0, 1)), cik = MF.clamp((u - 2.4) / 0.5, 0, 1);
    var bas = MF.clamp((u - 0.45) / 0.25, 0, 1) * (1 - cik);
    var x = e.x0 + (e.x1 - e.x0) * git, y = e.y0 + (e.y1 - e.y0) * git - Math.sin(Math.PI * git) * th * 0.35;
    var alfa = A0 * fa * (1 - cik);
    if (u > 2.9) return;
    if (bas > 0 && u < 0.95) halka(c, e.x0, e.y0, th * 0.45, MF.clamp((u - 0.5) / 0.45, 0, 1), A0);
    // yarı saydam parça parmağın ucunda
    if (u > 0.6) {
      var T = tipOf(e.tip), pa = A0 * 0.6 * MF.clamp((u - 0.6) / 0.2, 0, 1) * (1 - MF.clamp((u - 2.45) / 0.4, 0, 1));
      if (T && T.ikon && pa > 0.01) { c.save(); c.globalAlpha = pa; try { T.ikon(c, x, y - th * 0.05, th * 0.3, zaman); } catch (er) { hata('ikon', er); } c.restore(); }
      if (cik > 0 && cik < 1) halka(c, e.x1, e.y1, th * 0.5, cik, A0 * 0.8);
    }
    elCiz(c, x + r * 0.08, y + r * 0.12 - r * 0.25 * cik, r, alfa, bas);
  }
  // boşta yardım: parçanın yerinde hafif parıltı (sahne uzayı)
  function yardimSahneCiz(c) {
    if (yardim.t < 0 || yardim.tur !== 'yer' || !yardim.yv || durum !== 'kur' || yuvaDolu(yardim.yv)) return;
    var t = yardim.t, zarf = MF.clamp(t / 0.6, 0, 1) * MF.clamp((4.5 - t) / 1, 0, 1), yv = yardim.yv;
    var T = tipOf(yv.tip), R = Math.max(90, Math.min(200, ((T && T.boy && Math.max(T.boy.w, T.boy.h)) || 160) * 0.62));
    var nab = 0.75 + 0.25 * Math.sin(t * 4);
    c.save();
    var g = c.createRadialGradient(yv.x, yv.y, 0, yv.x, yv.y, R);
    g.addColorStop(0, 'rgba(255,236,160,' + (0.55 * zarf * nab).toFixed(3) + ')'); g.addColorStop(0.55, 'rgba(255,214,110,' + (0.2 * zarf * nab).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,200,90,0)');
    c.fillStyle = g; c.beginPath(); c.arc(yv.x, yv.y, R, 0, Math.PI * 2); c.fill();
    for (var i = 0; i < 5; i++) {               // küçük yıldızcıklar (tohumlu, titremesiz)
      var a = i * 1.2566 + t * 0.6, rr = R * (0.55 + 0.12 * Math.sin(t * 2 + i)), sx = yv.x + Math.cos(a) * rr, sy = yv.y + Math.sin(a) * rr * 0.7, ys = 9 * (0.6 + 0.4 * Math.sin(t * 5 + i * 2));
      c.globalAlpha = 0.8 * zarf; c.fillStyle = '#fff3c4';
      c.beginPath(); c.moveTo(sx, sy - ys); c.quadraticCurveTo(sx, sy, sx + ys, sy); c.quadraticCurveTo(sx, sy, sx, sy + ys); c.quadraticCurveTo(sx, sy, sx - ys, sy); c.quadraticCurveTo(sx, sy, sx, sy - ys); c.fill();
    }
    c.restore();
  }
  // boşta yardım: her şey yerindeyse Çalıştır düğmesine dikkat (halkalar + dokunan el), ekran uzayı
  function yardimEkranCiz(c) {
    if (yardim.t < 0 || yardim.tur !== 'calistir' || durum !== 'kur') return;
    var n = calistirNoktasi(); if (!n) return;
    var t = yardim.t, zarf = MF.clamp(t / 0.5, 0, 1) * MF.clamp((4.5 - t) / 0.8, 0, 1), r = n.r || tepsiH() * 0.42;
    for (var i = 0; i < 2; i++) halka(c, n.x, n.y, r * 1.7, ((t * 0.8) + i * 0.5) % 1, 0.9 * zarf);
    var u = (t * 0.9) % 1, bas = u < 0.5 ? Math.sin(Math.PI * u / 0.5) : 0;
    elCiz(c, n.x + r * 0.25, n.y + r * 0.2 + r * 0.25 * (1 - bas), tepsiH() * 0.5, 0.8 * zarf, bas);
  }
  // yuvaya yaklaşınca parçanın yuvaya doğru hafifçe çekilmesi (yalnız görünüş; yapışma kuralı p.x/p.y ile aynen)
  function cekilme(p) {
    return { x: 0, y: 0, yv: null, k: 0 };   // 4. tur: görsel çekme yok
    var yv = enYakinYuva(p); if (!yv) return { x: 0, y: 0, yv: null, k: 0 };
    var R = yapisma(), d = Math.hypot(p.x - yv.x, p.y - yv.y), k = 1 - d / R; k = k * k * 0.3;
    return { x: (yv.x - p.x) * k, y: (yv.y - p.y) * k, yv: yv, k: 1 - d / R };
  }
  function ucanBul(p) { for (var i = 0; i < ucanlar.length; i++) if (ucanlar[i].p === p) return ucanlar[i]; return null; }
  function yenidenKur(p) { parcaKaldir(p); parcaKur(p); }
  function animleriBitir() {
    ucanlar.forEach(function (u) { tepsiyeKoy(u.p); }); ucanlar = [];
    animler.forEach(function (an) { an.p.x = an.x1; an.p.y = an.y1; an.p.aci = an.a1; an.p.ayna = an.ayna; yenidenKur(an.p); });
    animler = [];
  }

  // ---------- dokunma ----------
  function parcaBul(sx, sy) {
    // en üstteki (son eklenen) parça; dokunma alanı = TIPLER.boy (cömert)
    for (var i = parcalar.length - 1; i >= 0; i--) {
      var p = parcalar[i];
      if (ucanlar.length && ucanBul(p)) continue;
      var T = tipOf(p.tip), w = (T && T.boy && T.boy.w) || 160, h = (T && T.boy && T.boy.h) || 80;
      var g = p.govdeler && p.govdeler[0];
      var cx = p.x, cy = p.y;
      var c = Math.cos(-(p.aci || 0)), s = Math.sin(-(p.aci || 0));
      var dx = sx - cx, dy = sy - cy, lx = dx * c - dy * s, ly = dx * s + dy * c;
      var pay = 40;
      if (Math.abs(lx) <= w / 2 + pay && Math.abs(ly) <= Math.max(h, 70) / 2 + pay) return p;
      if (g && Math.hypot(sx - g.position.x, sy - g.position.y) < 60) return p;
    }
    return null;
  }
  function tepsideMi(x, y) {
    var a = A();
    try { if (a && a.tepsideMi) return !!a.tepsideMi(x, y); } catch (e) { hata('tepsideMi', e); }
    return y > eh - tepsiH();
  }
  function tepsidenAl(tip, x, y, id) {
    if (durum !== 'kur' || !bolum || kalan(tip) <= 0) return false;
    var s = ekranSahne(x, y);
    var ilk = null;
    (bolum.yuvalar || []).forEach(function (yv) { if (!ilk && yv.tip === tip) ilk = yv; });
    var p = yeniParca({ tip: tip, x: s.x, y: Math.min(s.y, H0 - 60), aci: ilk ? ilk.aci : 0, ayna: ilk ? ilk.ayna : 1 }, false);
    parcalar.push(p); parcaKur(p);
    surukle = { p: p, id: id, dx: 0, dy: -30, yeni: true, t0: zaman, sx0: x, sy0: y };
    sesCal('al');
    OLAY.emit('parcaAlindi', { p: p });
    return true;
  }
  function enYakinYuva(p) {
    if (!bolum) return null;
    var en = null, ed = yapisma();
    (bolum.yuvalar || []).forEach(function (y) {
      if (y.tip !== p.tip) return;
      for (var i = 0; i < parcalar.length; i++) if (parcalar[i] !== p && parcalar[i].yuva === y) return;
      var d = Math.hypot(p.x - y.x, p.y - y.y);
      if (d < ed) { ed = d; en = y; }
    });
    return en;
  }
  function bas(x, y, id) {
    if (durum === 'baslik') { evdenDon(ilkCozulmemis()); return; }
    if (durum === 'bitti') { durum = 'baslik'; return; }
    if (durum === 'kazandi') { if (kazandiT > 1.5) sonraki(); return; }
    if (durum === 'calis' && hoppalaT > 0.5) { sifirla(true); fezaTepki('dusun', 1.6); }   // olmadı: beklemeden düzeltmeye başlayabilir
    if (durum === 'calis') return;
    if (surukle) return;
    if (yedekTepsiDokun(x, y, id)) return;
    var s = ekranSahne(x, y);
    var p = parcaBul(s.x, s.y);
    if (!p) {   // 7. tur: Feza'ya dokununca kısa sevinç
      if (fezaR && Math.abs(x - fezaR.x) < fezaR.boy * 0.38 && y < fezaR.y + 10 && y > fezaR.y - fezaR.boy) { fezaTepki('sevin', 0.7); sesCal('yapis', 0.3); }
      return;
    }
    basIz = { p: p, id: id, x: x, y: y, t: zaman, hareket: false };
    if (!p.sabit) {
      animler = animler.filter(function (an) { if (an.p === p) { p.x = an.x1; p.y = an.y1; p.aci = an.a1; p.ayna = an.ayna; } return an.p !== p; });
      surukle = { p: p, id: id, dx: p.x - s.x, dy: p.y - s.y, yeni: false, orj: { x: p.x, y: p.y, aci: p.aci, ayna: p.ayna, yuva: p.yuva, eskiYuva: p.eskiYuva } }; oturma = oturma.filter(function (o) { return o.p !== p; });
    }
  }
  function tasi(x, y, id) {
    if (basIz && basIz.id === id && Math.hypot(x - basIz.x, y - basIz.y) > 14 * dpr) {
      if (!basIz.hareket && surukle && surukle.p === basIz.p) { sesCal('al'); OLAY.emit('parcaAlindi', { p: surukle.p }); }
      basIz.hareket = true;
    }
    if (!surukle || surukle.id !== id) return;
    if (basIz && basIz.p === surukle.p && !basIz.hareket) return;
    var s = ekranSahne(x, y), p = surukle.p;
    p.x = MF.clamp(s.x + surukle.dx, 20, W0 - 20); p.y = MF.clamp(s.y + surukle.dy, 20, H0 - 10);
    p.yuva = null;
    yenidenKur(p);
  }
  function birak(id, x, y, zorla) {
    var p, tik = basIz && basIz.id === id && !basIz.hareket;
    if (tik) {
      p = basIz.p; basIz = null;
      if (surukle && surukle.p === p) surukle = null;
      var T = tipOf(p.tip);
      if (!p.sabit && T && T.donebilir) {
        p.ayna = -(p.ayna || 1);
        if (p.yuva && (p.yuva.ayna === -1 ? -1 : 1) !== p.ayna) { p.eskiYuva = p.yuva; p.yuva = null; }
        else if (!p.yuva && p.eskiYuva && Math.abs(p.eskiYuva.x - p.x) < 1 && Math.abs(p.eskiYuva.y - p.y) < 1) { p.yuva = p.eskiYuva; }
        yenidenKur(p); sesCal('dondur'); gorOtur(p, 'tik');
        efekt('yapis', p.x, p.y);
      } else if (p.sabit) {   // 7. tur: sabit nesneye dokununca küçük sallanma + hafif ses (yalnız çizim/ses; fizik aynen)
        gorOtur(p, 'salla');
        var T2 = tipOf(p.tip);
        if (p.tip === 'zil') sesCal('zil', 0.3); else if (p.tip === 'top') sesCal('carp', 0.35); else if (T2 && T2.hedef) sesCal('yapis', 0.3); else sesCal('tik', 0.5);
      } else sesCal('tik', 0.5);
      return;
    }
    var iz0 = basIz; basIz = null;
    if (!surukle || (surukle.id !== id && !zorla)) return;
    p = surukle.p;
    var iptal = iptalOlay && !zorla;
    // yanlış dokunuş: yerindeki parçaya dokunup parmak hafifçe kayınca/hemen bırakınca parça eski yerinde kalsın
    if (!zorla && !surukle.yeni && surukle.orj && (iptal || (iz0 && iz0.p === p && x != null && zaman - iz0.t < 0.35 && Math.hypot(x - iz0.x, y - iz0.y) < 40 * dpr))) {
      var o0 = surukle.orj; surukle = null;
      p.x = o0.x; p.y = o0.y; p.aci = o0.aci; p.ayna = o0.ayna; p.yuva = o0.yuva; p.eskiYuva = o0.eskiYuva;
      yenidenKur(p); gorOtur(p, 'tik'); sesCal('tik', 0.3);
      return;
    }
    // tepsiden yeni çıkan parça: hemen bırakılır ya da parmak tepsinin hemen üstünde kalırsa tepsiye geri döner (kaybolmaz)
    var geriDon = !zorla && surukle.yeni && x != null && (iptal || (zaman - (surukle.t0 || 0) < 0.3 && Math.hypot(x - surukle.sx0, y - surukle.sy0) < 48 * dpr));
    surukle = null;
    if (!zorla && x != null && (geriDon || tepsideMi(x, y))) {
      var tn = null, a = A();
      try { if (a && a.tepsiNoktasi) tn = a.tepsiNoktasi(p.tip); } catch (e) { hata('tepsiNoktasi', e); }
      var hs = tn ? ekranSahne(tn.x, tn.y) : ekranSahne(x, y);
      ucanlar.push({ p: p, t: 0, x0: p.x, y0: p.y, x1: hs.x, y1: hs.y, k0: kaldirK });
      sesCal('birak', 0.6);
      return;
    }
    var yv = enYakinYuva(p);
    if (yv) {
      p.yuva = yv;
      var ck = cekilme(p);
      animler.push({ p: p, t: 0, x0: p.x + ck.x, y0: p.y + ck.y, k0: kaldirK, a0: p.aci || 0, x1: yv.x, y1: yv.y, a1: yv.aci || 0, ayna: yv.ayna === -1 ? -1 : 1 });
      sesCal('yapis'); efekt('yapis', yv.x, yv.y);
    } else {
      var kay = sabitCakisma(p);
      if (kay === 'tepsi') { tepsiyeUc(p); return; }
      if (kay) { animler.push({ p: p, t: 0, x0: p.x, y0: p.y, k0: kaldirK, a0: p.aci || 0, x1: kay.x, y1: kay.y, a1: p.aci || 0, ayna: p.ayna }); sesCal('birak'); }
      else { cakismaCoz(p); gorOtur(p, 'koy'); sesCal('birak'); efekt('toz', p.x, p.y + 20, { guc: 0.3 }); }
    }
    OLAY.emit('parcaBirakildi', { p: p, yuva: yv || null });
  }
  function tepsiyeUc(p) {
    var tn = null, a = A();
    try { if (a && a.tepsiNoktasi) tn = a.tepsiNoktasi(p.tip); } catch (e) { hata('tepsiNoktasi', e); }
    var hs = tn ? ekranSahne(tn.x, tn.y) : { x: p.x, y: H0 + 80 };
    ucanlar.push({ p: p, t: 0, x0: p.x, y0: p.y, x1: hs.x, y1: hs.y, k0: kaldirK });
    sesCal('birak', 0.6);
  }
  // serbest bırakılan SABİT parça (yay, rampa, raf…) başka bir nesnenin içine gömülüyse en yakın boş yere kaysın; yer yoksa tepsiye uçsun.
  // Yalnız elle bırakmada (oto/yerlestir kullanmaz); yuvaya yapışma kuralı aynen.
  function sabitCakisma(p) {
    if (!M || !dunya || !M.Query) return null;
    try {
      var gv = p.govdeler || [];
      if (!gv.length || gv.some(function (g) { return !g.isStatic; })) return null;
      var digerleri = M.Composite.allBodies(dunya).filter(function (g) { return g.parca !== p && !g.isSensor && g.label !== 'sinir'; });
      function gomulu() {
        for (var i = 0; i < p.govdeler.length; i++) {
          var L = M.Query.collides(p.govdeler[i], digerleri);
          for (var j = 0; j < L.length; j++) if ((L[j].depth || 0) > 1.5) return true;
        }
        return false;
      }
      if (!gomulu()) return null;
      var x0 = p.x, y0 = p.y, bul = null;
      for (var r = 25; r <= 225 && !bul; r += 25) {
        for (var k = 0; k < 16 && !bul; k++) {
          var a = -Math.PI / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8;   // önce yukarı, sonra yanlara
          var nx = x0 + Math.cos(a) * r, ny = y0 + Math.sin(a) * r;
          if (nx < 40 || nx > W0 - 40 || ny < 40 || ny > H0 - 10) continue;
          p.x = nx; p.y = ny; yenidenKur(p);
          if (!gomulu()) bul = { x: nx, y: ny };
        }
      }
      p.x = x0; p.y = y0; yenidenKur(p);
      return bul || 'tepsi';
    } catch (e) { hata('sabitCakisma', e); return null; }
  }
  // serbest bırakılan dinamik parça başka gövdenin içine girdiyse yukarı it (çalışınca fırlamasın)
  function cakismaCoz(p) {
    if (!M || !dunya || !M.Query) return;
    try {
      var dinamik = (p.govdeler || []).filter(function (g) { return !g.isStatic; });
      if (!dinamik.length) return;
      var digerleri = M.Composite.allBodies(dunya).filter(function (g) { return g.parca !== p && !g.isSensor; });
      for (var k = 0; k < 40; k++) {
        var var0 = false;
        for (var i = 0; i < dinamik.length && !var0; i++) if (M.Query.collides(dinamik[i], digerleri).length) var0 = true;
        if (!var0) return;
        p.y -= 6; yenidenKur(p);
        dinamik = (p.govdeler || []).filter(function (g) { return !g.isStatic; });
      }
    } catch (e) { hata('cakisma', e); }
  }
  function acikMi(no) {
    if (B.hepsiAcik || B.oto || (B.atla && B.bolum)) return true;
    no = +no;
    return no === 1 || kazanilan.indexOf(no - 1) >= 0;
  }
  function ilkCozulmemis() {
    var L = bolumler(); if (!L) return 1;
    for (var i = 0; i < L.length; i++) if (kazanilan.indexOf(L[i].no) < 0) return L[i].no;
    return L[0].no;
  }

  // Yedek tepsi (ARAYUZ yokken): basit kutular + Çalıştır düğmesi
  function yedekKutular() {
    var L = tepsiListe(), th = tepsiH(), y0 = eh - th, n = L.length, kw = Math.min(th * 0.85, ew * 0.6 / Math.max(1, n));
    var R = [];
    L.forEach(function (t, i) { R.push({ tip: t.tip, kalan: t.kalan, x: ew * 0.1 + i * (kw + 20 * dpr), y: y0 + (th - kw) / 2, w: kw, h: kw }); });
    R.dugme = { x: ew - th * 1.1, y: y0 + th * 0.1, w: th * 0.9, h: th * 0.8 };
    return R;
  }
  function yedekTepsiDokun(x, y, id) {
    var a = A(); if (a && a.ciz) return false;
    var R = yedekKutular(), d = R.dugme;
    if (x > d.x && x < d.x + d.w && y > d.y && y < d.y + d.h) { if (durum === 'kur') calistir(); return true; }
    for (var i = 0; i < R.length; i++) { var r = R[i]; if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) { tepsidenAl(r.tip, x, y, id); return true; } }
    return false;
  }

  function nokta(e) { var r = tuval.getBoundingClientRect(); return { x: (e.clientX - r.left) * (tuval.width / Math.max(1, r.width)), y: (e.clientY - r.top) * (tuval.height / Math.max(1, r.height)) }; }
  var yutulan = {}, basili = {};
  function dokunOlay(tur, e) {
    try {
      if (e.cancelable) e.preventDefault();
      var n = nokta(e), id = e.pointerId;
      if (tur === 'bas') basili[id] = 1;
      else if (!basili[id]) return;
      sonDokunZ = zaman; if (yardim.t >= 0 && tur === 'bas') yardim.t = -1;
      if (tur === 'birak') delete basili[id];
      if (tur === 'bas') { try { global.SES && SES.ac && SES.ac(); } catch (x) {} }
      var surukBenim = surukle && surukle.id === id;
      var a = A();
      if (!surukBenim && !(basIz && basIz.id === id)) {
        var yut = false;
        try { if (a && a.dokun) yut = a.dokun(tur, n.x, n.y, id) === true; } catch (x) { hata('ARAYUZ.dokun', x); }
        if (surukle && surukle.id === id) yut = false; // tepsidenAl ile parmak bize geçti
        if (yut) { if (tur === 'bas') yutulan[id] = 1; if (tur === 'birak') delete yutulan[id]; return; }
        if (yutulan[id] && tur !== 'bas') { if (tur === 'birak') delete yutulan[id]; return; }
      }
      if (tur === 'bas') bas(n.x, n.y, id);
      else if (tur === 'surukle') tasi(n.x, n.y, id);
      else birak(id, n.x, n.y);
    } catch (x) { hata('dokun ' + tur, x); }
  }
  tuval.addEventListener('pointerdown', function (e) { try { tuval.setPointerCapture && tuval.setPointerCapture(e.pointerId); } catch (x) {} dokunOlay('bas', e); });
  tuval.addEventListener('pointermove', function (e) { dokunOlay('surukle', e); });
  tuval.addEventListener('pointerup', function (e) { dokunOlay('birak', e); });
  tuval.addEventListener('pointercancel', function (e) { iptalOlay = true; try { dokunOlay('birak', e); } finally { iptalOlay = false; } });
  global.addEventListener('keydown', function (e) {
    try {
      if (e.key === ' ' || e.key === 'Enter') { if (durum === 'kur') calistir(); else if (durum === 'calis') sifirla(); else if (durum === 'kazandi') sonraki(); else if (durum === 'baslik') bolumBasla(ilkCozulmemis()); }
      else if (e.key === 'Escape' || e.key === 'Backspace') { if (durum === 'calis') sifirla(); }
    } catch (x) { hata('klavye', x); }
  });

  // 7. tur: ev düğmesiyle çıkıp AYNI bölüme dönünce konan parçalar yerinde kalsın (başka bölüme geçince unutulur)
  var evKayit = null;
  function evKaydet() {
    evKayit = null;
    try {
      if ((durum !== 'kur' && durum !== 'calis') || !bolum) return;
      if (durum === 'kur') animleriBitir();
      var Y = bolum.yuvalar || [], L = [];
      parcalar.forEach(function (p) {
        if (p.sabit || (surukle && surukle.p === p)) return;
        L.push({ tip: p.tip, x: p.x, y: p.y, aci: p.aci, ayna: p.ayna, ozellik: p.ozellik, yi: p.yuva ? Y.indexOf(p.yuva) : -1 });
      });
      if (L.length) evKayit = { no: bolumNo, b: bolum, L: L };
    } catch (e) { hata('evKaydet', e); evKayit = null; }
  }
  function evdenDon(no) {
    var k = evKayit; evKayit = null;
    bolumBasla(no);
    if (!k || k.no !== bolumNo || k.b !== bolum || durum !== 'kur') return;
    try {
      var Y = bolum.yuvalar || [];
      k.L.forEach(function (d) {
        if (kalan(d.tip) <= 0) return;
        var p = yeniParca(d, false);
        if (d.yi >= 0 && Y[d.yi] && !yuvaDolu(Y[d.yi])) p.yuva = Y[d.yi];
        parcalar.push(p); parcaKur(p);
      });
    } catch (e) { hata('evdenDon', e); }
  }

  // ARAYUZ komutları
  OLAY.on('arayuz', function (v) {
    v = v || {};
    switch (v.komut) {
      case 'bolumSec': if (acikMi(+v.no || 1)) evdenDon(+v.no || 1); else OLAY.emit('kilitli', { no: +v.no || 1 }); break;
      case 'calistir': calistir(); break;
      case 'yavas': if (durum === 'calis') yavas = !yavas; break;
      case 'sifirla': if (durum === 'calis' || durum === 'kazandi') sifirla(); break;
      case 'ev': evKaydet(); durum = 'baslik'; surukle = null; basIz = null; break;
      case 'sonraki': sonraki(); break;
      case 'tekrar': bolumBasla(bolumNo); break;
      case 'tepsidenAl': tepsidenAl(v.tip, v.x, v.y, v.id); break;
    }
  });
  OLAY.on('hedef', function () { try { if (durum === 'calis' && hoppalaT < 0 && hedeflerTamam()) kazan(); } catch (e) { hata('hedef', e); } });

  // ---------- çizim ----------
  function fezaPoz() {
    if (durum === 'kazandi' || durum === 'bitti') return 'sevin';
    if (durum === 'calis') return hoppalaT >= 0 ? 'sasir' : 'goster';
    if (surukle && kaldirK > 0.5) return 'dusun';
    if (fezaAn.sure > 0 && fezaAn.t < fezaAn.sure) return fezaAn.poz;
    return (zaman % 9 > 6) ? 'dusun' : 'bekle';
  }
  function yedekCiz(c, p) {
    (p.govdeler || []).forEach(function (g) {
      c.beginPath();
      if (g.circleRadius) c.arc(g.position.x, g.position.y, g.circleRadius, 0, 7);
      else { var v = g.vertices; c.moveTo(v[0].x, v[0].y); for (var i = 1; i < v.length; i++) c.lineTo(v[i].x, v[i].y); c.closePath(); }
      c.fillStyle = p.tip === 'top' ? '#d9502e' : '#c48a4a'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#3a2412'; c.stroke();
    });
  }
  function parcaCiz(c, p) {
    try { var T = tipOf(p.tip), Pm = P(); if (T && T.ciz) { if (Pm.ciz) Pm.ciz(c, p, zaman); else { c.save(); T.ciz(c, p, zaman); c.restore(); } } else yedekCiz(c, p); }
    catch (e) { hata('ciz ' + p.tip, e); yedekCiz(c, p); }
  }
  function ipucuVeri() {
    return null;   // 4. tur: yuva/ipucu görünmez
    if (durum !== 'kur' || !bolum) return null;
    var bos = (bolum.yuvalar || []).filter(function (y) { return !yuvaDolu(y); });
    if (!bos.length) return null;
    if (ipucu) return { yuvalar: bos };
    if (gosterYuva() && zaman - baslaZ < 6 && !B.oto) return { yuvalar: bos, gecici: true };   // bölüm başında yuvalar kısa süre görünür
    return null;
  }
  function durumVerisi() {
    O.ipucu = ipucuVeri();
    return { durum: durum, bolum: bolumNo, tepsi: tepsiListe(), ipucu: O.ipucu, K: K, deneme: deneme, kazanilan: kazanilan.slice(),
      surukTip: surukle ? surukle.p.tip : null, hoppala: hoppalaT >= 0, calisT: calisT, kazandiT: kazandiT, bolumSayisi: (bolumler() || []).length };
  }
  var izZ = 0;
  function ciz() {
    var c = ctx, a = A(), d = durumVerisi();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#3a2616'; c.fillRect(0, 0, ew, eh);
    try { global.ATOLYE && ATOLYE.ciz && ATOLYE.ciz(c, ew, eh, K, zaman); } catch (e) { hata('ATOLYE.ciz', e); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (durum === 'baslik' || (durum === 'bitti' && !(a && a.ciz))) {
      var ok = false;
      try { if (a && a.baslik) { a.baslik(c, ew, eh, d, zaman); ok = true; } } catch (e) { hata('ARAYUZ.baslik', e); }
      if (!ok) { c.fillStyle = '#ffe9b8'; c.font = 'bold ' + Math.round(eh * 0.09) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('MUCİT FEZA', ew / 2, eh * 0.45); }
      return;
    }
    // sahne
    c.setTransform(K.s, 0, 0, K.s, K.ox, K.oy);
    // ipucu hayaletleri (yuvalar)
    if (ipucu && durum === 'kur' && !(a && a.ipucuCizer) && !(P() && P().ipucuCizer)) {
      c.save(); c.globalAlpha = 0.28 + 0.14 * Math.sin(zaman * 3);
      ipucuHayalet.forEach(function (h, i) { if (!yuvaDolu(ipucu[i])) parcaCiz(c, h); });
      c.restore();
    }
    izCiz(c, Math.min(0.05, Math.max(0, zaman - izZ))); izZ = zaman;
    try { yardimSahneCiz(c); } catch (e) { hata('yardimSahneCiz', e); }
    // sürüklenen parçanın yuva gölgesi
    if (surukle && durum === 'kur' && (!basIz || basIz.hareket)) {
      var sp = surukle.p, ckG = cekilme(sp), yv = ckG.yv;
      if (yv) {
        c.save(); c.globalAlpha = (0.26 + 0.22 * MF.clamp(ckG.k, 0, 1)) * kaldirK;
        c.translate(yv.x, yv.y); c.rotate((yv.aci || 0) - (sp.aci || 0)); c.translate(-sp.x, -sp.y);
        parcaCiz(c, sp); c.restore();
      }
    }
    // asansörün rayı topun ve arabanın ARKASINDA kalsın: önce asansörler, sonra ötekiler
    var asn = 0, i, nP = parcalar.length; for (i = 0; i < nP; i++) if (parcalar[i].tip === 'asansor') asn++;
    for (i = asn ? -nP : 0; i < nP; i++) {
      var p = parcalar[i < 0 ? i + nP : i];
      if (asn && (p.tip === 'asansor') !== (i < 0)) continue;
      if (surukle && surukle.p === p) continue;
      var uc = ucanlar.length ? ucanBul(p) : null;
      if (uc) {
        var k = MF.ease(uc.t), cx = uc.x0 + (uc.x1 - uc.x0) * k, cy = uc.y0 + (uc.y1 - uc.y0) * k - Math.sin(Math.PI * k) * 60, sc = (1 + 0.07 * (uc.k0 || 0) * (1 - k)) * (1 - 0.62 * k);
        c.save(); c.globalAlpha = 1 - 0.55 * k * k; c.translate(cx, cy); c.scale(sc, sc); c.translate(-p.x, -p.y); parcaCiz(c, p); c.restore();
        continue;
      }
      if (p.tip === 'top' && durum !== 'kur') { try { global.EFEKT && EFEKT.iz && EFEKT.iz(p, c); } catch (e) { hata('EFEKT.iz', e); } }
      var gs = durum === 'kur' ? gorOlcek(p) : null;
      if (gs) { c.save(); c.translate(p.x, p.y); c.scale(gs.sx, gs.sy); c.translate(-p.x, -p.y); parcaCiz(c, p); c.restore(); }
      else parcaCiz(c, p);
    }
    if (surukle) {
      var q = surukle.p, ck = (!basIz || basIz.hareket) ? cekilme(q) : { x: 0, y: 0 };
      var cy0 = 0.45 * (1 - MF.ease(alT / 0.16));          // tepsiden yeni çıkan parça küçükten büyür
      var ks = (1 + 0.07 * kaldirK) * (surukle.yeni ? 1 - cy0 : 1);
      cekX += (ck.x - cekX) * 0.35; cekY += (ck.y - cekY) * 0.35;
      c.save(); c.globalAlpha = 0.1 + 0.14 * kaldirK; c.translate(cekX + 4 + 10 * kaldirK, cekY + 6 + 16 * kaldirK);
      c.fillStyle = '#2a1608'; parcaGolge(c, q); c.restore();
      c.save(); c.translate(q.x + cekX, q.y + cekY - 4 * kaldirK); c.scale(ks, ks); c.translate(-q.x, -q.y); parcaCiz(c, q); c.restore();
    } else { cekX = 0; cekY = 0; }
    try { global.EFEKT && EFEKT.ciz && EFEKT.ciz(c); } catch (e) { hata('EFEKT.ciz', e); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    try { global.ATOLYE && ATOLYE.cizOn && ATOLYE.cizOn(c, ew, eh, K, zaman); } catch (e) { hata('ATOLYE.cizOn', e); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    try {
      if (global.FEZA && FEZA.ciz) {
        var dikey = eh > ew * 1.1, boy = dikey ? Math.max(40, Math.min(eh * 0.17, (eh - tepsiH() - K.oy - H0 * K.s - 6) * 0.94)) : Math.min(eh * 0.24, H0 * K.s * 0.34), fx = K.ox + Math.max(boy * 0.32, 95 * K.s), fy = dikey ? eh - tepsiH() : Math.min(eh - tepsiH(), K.oy + H0 * K.s);
        if (sahneAlaniAl()) { boy = Math.min(eh * 0.24, H0 * K.s * 0.3); fx = K.ox + Math.max(boy * 0.32, 95 * K.s); fy = K.oy + H0 * K.s - 4 * K.s; }
        try { var fy2 = global.ARAYUZ && ARAYUZ.fezaYeri && ARAYUZ.fezaYeri(ew, eh); if (fy2 && isFinite(fy2.x)) { fx = fy2.x; fy = fy2.y; if (fy2.boy > 0) boy = fy2.boy; } } catch (e) { hata('fezaYeri', e); }
        fezaR = { x: fx, y: fy, boy: boy };
        FEZA.ciz(c, fx, fy, boy, fezaPoz(), zaman);
      }
    } catch (e) { hata('FEZA.ciz', e); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    try { global.EFEKT && EFEKT.cizEkran && EFEKT.cizEkran(c, ew, eh, zaman); } catch (e) { hata('EFEKT.cizEkran', e); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (a && a.ciz) { try { a.ciz(c, ew, eh, d, zaman); } catch (e) { hata('ARAYUZ.ciz', e); } }
    else yedekArayuz(c);
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  // yalnız görünüş: yuvaya giderken kalkıştan inme, oturunca küçük 'tık' sekmesi, serbest bırakınca yumuşak yerleşme
  function gorOlcek(p) {
    for (var i = 0; i < animler.length; i++) if (animler[i].p === p) { var s0 = 1 + 0.07 * (animler[i].k0 || 0) * (1 - MF.ease(animler[i].t)); return { sx: s0, sy: s0 }; }
    var o = oturma.length ? oturmaBul(p) : null; if (!o) return null;
    var t = MF.clamp(o.t, 0, 1);
    if (o.tur === 'salla') { var w = Math.sin(Math.PI * 4 * t) * (1 - t); return { sx: 1 + 0.06 * Math.abs(w), sy: 1 - 0.04 * w }; }
    if (o.tur === 'tik') { var b = Math.sin(Math.PI * 2.5 * t) * (1 - t) * (1 - t); return { sx: 1 + 0.05 * b, sy: 1 - 0.06 * b }; }
    var e = 1 - MF.ease(t), z = Math.sin(Math.PI * t) * 0.03;
    return { sx: 1 + 0.06 * e + z, sy: 1 + 0.06 * e - z };
  }
  function parcaGolge(c, p) {
    (p.govdeler || []).forEach(function (g) {
      c.beginPath();
      if (g.circleRadius) c.arc(g.position.x, g.position.y, g.circleRadius, 0, 7);
      else { var v = g.vertices; c.moveTo(v[0].x, v[0].y); for (var i = 1; i < v.length; i++) c.lineTo(v[i].x, v[i].y); c.closePath(); }
      c.fill();
    });
  }
  function yedekArayuz(c) {
    var th = tepsiH();
    c.fillStyle = '#6b4526'; c.fillRect(0, eh - th, ew, th);
    var R = yedekKutular();
    R.forEach(function (r) {
      c.fillStyle = '#8a5a32'; c.fillRect(r.x, r.y, r.w, r.h);
      var T = tipOf(r.tip);
      try { if (T && T.ikon) T.ikon(c, r.x + r.w / 2, r.y + r.h / 2, r.w * 0.4, zaman); } catch (e) { hata('ikon', e); }
      c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(r.h * 0.3) + 'px sans-serif'; c.fillText(String(r.kalan), r.x + r.w - r.h * 0.25, r.y + r.h * 0.3);
    });
    var d = R.dugme; c.fillStyle = durum === 'kur' ? '#4caf50' : '#999';
    c.beginPath(); c.moveTo(d.x + d.w * 0.3, d.y + d.h * 0.15); c.lineTo(d.x + d.w * 0.8, d.y + d.h / 2); c.lineTo(d.x + d.w * 0.3, d.y + d.h * 0.85); c.fill();
  }

  // ---------- döngü ----------
  var kamT = 0;
  function kare(t) {
    if (++kamT % 30 === 0) { try { kamera(); } catch (e) { hata('kamera', e); } }   // arayüz şerit isteği sonradan gelebilir
    var t0 = (global.performance && performance.now()) || Date.now();
    var dt = sonT ? Math.min(0.05, Math.max(0, (t - sonT) / 1000)) : 1 / 60; sonT = t;
    try { guncelle(dt); } catch (e) { hata('guncelle', e); }
    try { ciz(); } catch (e) { hata('ciz', e); }
    var t1 = (global.performance && performance.now()) || Date.now();
    kareMs = kareMs * 0.9 + (t1 - t0) * 0.1;
    global.requestAnimationFrame(kare);
  }

  // ---------- dışa açık ----------
  O.bilgi = function () {
    return { durum: durum, bolum: bolumNo, deneme: deneme, kazanilan: kazanilan.slice(), hatalar: (MF.hatalar || []).slice(), kareMs: Math.round(kareMs * 100) / 100,
      parca: parcalar.length, govde: (M && dunya) ? M.Composite.allBodies(dunya).length : 0, calisT: Math.round(calisT * 10) / 10, ipucu: !!ipucu, bolumSayisi: (bolumler() || []).length, gosterYuva: gosterYuva(), otoAtlanan: otoAtlanan.slice(), el: !!elVeri(), yardim: yardim.n };
  };
  O.durum = function () { return durum; }; O.yavasMi = function () { return yavas; };
  O.durumVerisi = durumVerisi;
  O.basla = bolumBasla; O.calistir = calistir; O.sifirla = sifirla; O.sonraki = sonraki; O.tepsidenAl = tepsidenAl;
  O.tepsiListe = tepsiListe; O.parcalar = function () { return parcalar; }; O.motor = function () { return motor; };
  O.ekranSahne = ekranSahne; O.ipucu = null;
  O.ev = function () { durum = 'baslik'; };
  O.kamera = kameraDik;
  O.simZaman = function () { return simZ; };
  // deneme için: tepsiden bir parçayı sahnede (x,y)'ye bırakılmış gibi koy (yapışma kuralı geçerli); yuvayı döndürür
  O.yerlestir = function (tip, x, y, ayna, aci) {
    if (durum !== 'kur' || !bolum || kalan(tip) <= 0) return false;
    var p = yeniParca({ tip: tip, x: x, y: y, aci: aci || 0, ayna: ayna }, false);
    parcalar.push(p); parcaKur(p);
    var yv = enYakinYuva(p);
    if (yv) { p.yuva = yv; p.x = yv.x; p.y = yv.y; p.aci = yv.aci || 0; p.ayna = yv.ayna === -1 ? -1 : 1; yenidenKur(p); } else cakismaCoz(p);
    return yv ? 'yuva' : 'serbest';
  };
  O.bolumAyar = function () { return { gosterYuva: false, yapisma: 40, ipucuSonra: 0 }; };
  O.minik = minik;
  O.izSayisi = function () { return topIzi ? topIzi.n : 0; };
  O.acikMi = acikMi; O.ilkCozulmemis = ilkCozulmemis;

  global.addEventListener('resize', boyutla);
  global.addEventListener('orientationchange', function () { setTimeout(boyutla, 200); });
  boyutla();
  if (B.atla || B.bolum || B.oto) bolumBasla(B.bolum || ilkCozulmemis());
  else durum = 'baslik';
  global.requestAnimationFrame(kare);
})(window);
