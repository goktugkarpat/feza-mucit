/* Mucit Feza — ebeveyn kutusu. Açılış ekranında sağ üst köşeye 3 saniye basılı tutunca açılır (Feza'ya görünmez, ipucu çizilmez).
   Her kapının biten makine sayısını (0–50) değiştirir. Kayıtlar: mucit3-bir = [1,2,…,k]; mucit3-iki ve mucit3-iki-completed = "k". */
(function (g) {
  'use strict';
  var KOSE = 130, SURE = 3000, KAY = 30, SON = 50;
  var tut = null, kutu = null, degisti = false;

  function al(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function yaz(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function sinir(n) { n = Math.floor(+n) || 0; return n < 0 ? 0 : n > SON ? SON : n; }

  var KAPI = [
    { ad: '1. kapı', alt: 'zil ve çiçek makineleri',
      oku: function () {
        try { var a = JSON.parse(al('mucit3-bir') || '[]'); return Array.isArray(a) ? sinir(Math.max.apply(null, [0].concat(a.filter(isFinite)))) : 0; } catch (e) { return 0; }
      },
      koy: function (n) { var a = []; for (var i = 1; i <= n; i++) a.push(i); yaz('mucit3-bir', JSON.stringify(a)); } },
    { ad: '2. kapı', alt: 'kırmızı top ve sepet makineleri',
      oku: function () { return Math.max(sinir(al('mucit3-iki')), sinir(al('mucit3-iki-completed'))); },
      koy: function (n) {
        yaz('mucit3-iki', String(n)); yaz('mucit3-iki-completed', String(n));
        // Silinen makinelerin nota rozetleri de gitsin.
        try { var a = JSON.parse(al('mucit3-iki-notes') || 'null'); if (Array.isArray(a)) yaz('mucit3-iki-notes', JSON.stringify(a.map(function (x, i) { return i < n ? x : 0; }))); } catch (e) {}
      } }
  ];

  function acilista() {
    try { return !g.OYUN || !OYUN.durum || (OYUN.durum() === 'baslik' && (!g.ARAYUZ || !ARAYUZ.ekran || ARAYUZ.ekran() === 'baslik')); } catch (e) { return false; }
  }

  // ---------- köşeye basılı tutma ----------
  function birak() { if (tut) { clearTimeout(tut.s); tut = null; } }
  g.addEventListener('pointerdown', function (e) {
    if (tut) return birak();                       // ikinci parmak: vazgeç
    if (kutu || e.clientX < g.innerWidth - KOSE || e.clientY > KOSE || !acilista()) return;
    tut = { id: e.pointerId, x: e.clientX, y: e.clientY, s: setTimeout(function () { tut = null; if (acilista()) ac(); }, SURE) };
  }, true);
  g.addEventListener('pointermove', function (e) {
    if (tut && e.pointerId === tut.id && Math.abs(e.clientX - tut.x) + Math.abs(e.clientY - tut.y) > KAY) birak();
  }, true);
  ['pointerup', 'pointercancel', 'blur'].forEach(function (a) { g.addEventListener(a, birak, true); });

  // ---------- kutu ----------
  var STIL = '#ebeveyn{position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:rgba(30,14,4,.62);font-family:-apple-system,"Segoe UI",Roboto,sans-serif;color:#4a2417;touch-action:none}' +
    '#ebeveyn .k{box-sizing:border-box;width:min(720px,94vw);max-height:calc(100vh - 90px);overflow:auto;padding:22px 28px 24px;border-radius:26px;background:#fff3d6;border:5px solid #4a2417;box-shadow:0 0 0 5px #e9a63a inset,0 16px 44px rgba(0,0,0,.5)}' +
    '#ebeveyn h2{margin:0 0 4px;font-size:27px}#ebeveyn p{margin:0;font-size:17px;line-height:1.35}' +
    '#ebeveyn .s{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:14px;padding:14px 16px;border-radius:18px;background:#ffe3a8}' +
    '#ebeveyn .a{flex:1 1 150px}#ebeveyn .a b{font-size:22px}#ebeveyn .a p{font-size:15px;opacity:.85}' +
    '#ebeveyn .n{min-width:96px;text-align:center;font-size:36px;font-weight:700;line-height:1}#ebeveyn .n small{display:block;font-size:14px;font-weight:500;margin-top:5px}' +
    '#ebeveyn button{min-width:72px;height:72px;padding:0 18px;border:4px solid #4a2417;border-radius:18px;background:#f6b63f;color:#4a2417;font-family:inherit;font-weight:700;font-size:19px;line-height:1.1;touch-action:none;cursor:pointer}' +
    '#ebeveyn button:active{background:#ffd476}#ebeveyn button:disabled{opacity:.35}#ebeveyn .p{font-size:38px;padding:0}' +
    '#ebeveyn .r{background:#e2593f;color:#fff}#ebeveyn .r:active{background:#f07a62}#ebeveyn .t{background:#2f9a57;color:#fff;width:100%;margin-top:16px;font-size:23px}#ebeveyn .t:active{background:#46b871}';

  function el(ad, sinif, yazi, ata) { var x = document.createElement(ad); if (sinif) x.className = sinif; if (yazi) x.textContent = yazi; if (ata) ata.appendChild(x); return x; }
  function basinca(b, f) { b.type = 'button'; b.addEventListener('click', f); return b; }

  function ac() {
    if (kutu) return;
    if (!document.getElementById('ebeveynStil')) { var st = el('style', '', STIL, document.head); st.id = 'ebeveynStil'; }
    degisti = false;
    kutu = el('div'); kutu.id = 'ebeveyn';
    // Köşede hâlâ basılı duran parmak kutudaki bir düğmeye basmış sayılmasın.
    kutu.style.pointerEvents = 'none';
    var hazirla = function () { if (kutu) kutu.style.pointerEvents = ''; g.removeEventListener('pointerup', hazirla, true); g.removeEventListener('pointercancel', hazirla, true); };
    g.addEventListener('pointerup', function () { setTimeout(hazirla, 60); }, { capture: true, once: true });
    g.addEventListener('pointercancel', hazirla, true);
    var k = el('div', 'k', '', kutu);
    el('h2', '', 'Ebeveyn ayarı', k);
    el('p', '', 'Feza’nın her kapıda kaç makine bitirdiğini buradan değiştirebilirsiniz. Sıradaki makine kendiliğinden açılır.', k);
    KAPI.forEach(function (d) { satir(d, el('div', 's', '', k)); });
    basinca(el('button', 't', 'Tamam', k), kapat);
    ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'keydown'].forEach(function (a) { kutu.addEventListener(a, function (e) { e.stopPropagation(); }); });
    document.body.appendChild(kutu);
  }

  function satir(d, s) {
    var n = d.oku(), sayi, eksi, arti, sifir;
    function goster() {
      sayi.firstChild.nodeValue = String(n);
      sayi.lastChild.textContent = n >= SON ? 'hepsi bitti' : 'sıradaki: ' + (n + 1);
      eksi.disabled = sifir.disabled = n <= 0; arti.disabled = n >= SON;
    }
    function yap(y) { y = sinir(y); if (y === n) return; n = y; d.koy(n); degisti = true; goster(); }
    function kur() {
      s.textContent = '';
      var a = el('div', 'a', '', s); el('b', '', d.ad, a); el('p', '', d.alt, a);
      eksi = tekrarli(el('button', 'p', '−', s), function () { yap(n - 1); }); eksi.setAttribute('aria-label', d.ad + ' bir azalt');
      sayi = el('div', 'n', '', s); sayi.appendChild(document.createTextNode('')); el('small', '', '', sayi);
      arti = tekrarli(el('button', 'p', '+', s), function () { yap(n + 1); }); arti.setAttribute('aria-label', d.ad + ' bir artır');
      sifir = basinca(el('button', '', 'Baştan başlat', s), sor);
      goster();
    }
    function sor() {
      s.textContent = '';
      var a = el('div', 'a', '', s); el('b', '', d.ad + ' baştan başlasın mı?', a); el('p', '', 'Biten ' + n + ' makinenin kaydı silinir.', a);
      basinca(el('button', '', 'Vazgeç', s), kur);
      basinca(el('button', 'r', 'Evet, baştan başlat', s), function () { yap(0); kur(); });
    }
    kur();
  }

  // Dokununca bir, basılı tutunca art arda.
  function tekrarli(b, f) {
    var z = 0; b.type = 'button';
    function dur() { clearTimeout(z); z = 0; }
    b.addEventListener('pointerdown', function (e) {
      if (b.disabled) return; dur(); try { b.setPointerCapture(e.pointerId); } catch (x) {}
      f(); (function yine(ms) { z = setTimeout(function () { if (b.disabled || !b.isConnected) return dur(); f(); yine(110); }, ms); })(500);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (a) { b.addEventListener(a, dur); });
    b.addEventListener('click', function (e) { if (e.detail === 0) f(); });   // klavye
    return b;
  }

  function kapat() {
    if (kutu) { kutu.remove(); kutu = null; }
    if (degisti) location.reload();                // oyun yeni kaydı baştan okusun
  }

  g.EBEVEYN = { ac: ac, kapat: kapat };
})(window);
