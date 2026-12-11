/* Mucit Feza — internetsiz çalışma (service worker).
   index.html önce ağdan (güncel kalsın), diğer dosyalar önce önbellekten.
   Eski önbellekleri silerken YALNIZ 'feza-mucit-' ile başlayanları siler (aynı sitedeki diğer oyunlara dokunmaz).
   Dosya eklenince/değişince listeyi ve sürümü yenile (paket_swliste.py). */
'use strict';
const PREFIX = 'feza-mucit-';
const CACHE = PREFIX + 'v189b6cc89a';
const DOSYALAR = [
  './',
  'index.html',
  'manifest.webmanifest',
  'style.css',
  'lib/LICENSE-matter.txt',
  'lib/matter.min.js',
  'src/arayuz.js',
  'src/atolye.js',
  'src/bolumler.js',
  'src/bolumler10.js',
  'src/bolumler11.js',
  'src/bolumler12.js',
  'src/bolumler13.js',
  'src/bolumler14.js',
  'src/bolumler2.js',
  'src/bolumler3.js',
  'src/bolumler4.js',
  'src/bolumler5.js',
  'src/bolumler6.js',
  'src/bolumler7.js',
  'src/bolumler8.js',
  'src/bolumler9.js',
  'src/efekt.js',
  'src/feza.js',
  'src/ortak.js',
  'src/oyun.js',
  'src/parcalar.js',
  'src/ses.js',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'resim/feza_bekle.png',
  'resim/feza_dusun.png',
  'resim/feza_goster.png',
  'resim/feza_sasir.png',
  'resim/feza_sevin.png',
  'sesler/.metinler.json',
  'sesler/ad_araba.mp3',
  'sesler/ad_balon.mp3',
  'sesler/ad_bant.mp3',
  'sesler/ad_boru.mp3',
  'sesler/ad_cark.mp3',
  'sesler/ad_domino.mp3',
  'sesler/ad_huni.mp3',
  'sesler/ad_kaldirac.mp3',
  'sesler/ad_kova.mp3',
  'sesler/ad_kutu.mp3',
  'sesler/ad_pervane.mp3',
  'sesler/ad_raf.mp3',
  'sesler/ad_rampa.mp3',
  'sesler/ad_sarkac.mp3',
  'sesler/ad_top.mp3',
  'sesler/ad_yay.mp3',
  'sesler/b10_bitis.mp3',
  'sesler/b10_giris.mp3',
  'sesler/b10_ipucu.mp3',
  'sesler/b10_ogret.mp3',
  'sesler/b11_bitis.mp3',
  'sesler/b11_giris.mp3',
  'sesler/b11_ipucu.mp3',
  'sesler/b11_ogret.mp3',
  'sesler/b12_bitis.mp3',
  'sesler/b12_giris.mp3',
  'sesler/b12_ipucu.mp3',
  'sesler/b12_ogret.mp3',
  'sesler/b13_bitis.mp3',
  'sesler/b13_giris.mp3',
  'sesler/b13_ipucu.mp3',
  'sesler/b13_ogret.mp3',
  'sesler/b14_bitis.mp3',
  'sesler/b14_giris.mp3',
  'sesler/b14_ipucu.mp3',
  'sesler/b14_ogret.mp3',
  'sesler/b15_bitis.mp3',
  'sesler/b15_giris.mp3',
  'sesler/b15_ipucu.mp3',
  'sesler/b15_ogret.mp3',
  'sesler/b16_bitis.mp3',
  'sesler/b16_giris.mp3',
  'sesler/b16_ipucu.mp3',
  'sesler/b16_ogret.mp3',
  'sesler/b17_bitis.mp3',
  'sesler/b17_giris.mp3',
  'sesler/b17_ipucu.mp3',
  'sesler/b17_ogret.mp3',
  'sesler/b18_bitis.mp3',
  'sesler/b18_giris.mp3',
  'sesler/b18_ipucu.mp3',
  'sesler/b18_ogret.mp3',
  'sesler/b19_bitis.mp3',
  'sesler/b19_giris.mp3',
  'sesler/b19_ipucu.mp3',
  'sesler/b19_ogret.mp3',
  'sesler/b1_bitis.mp3',
  'sesler/b1_giris.mp3',
  'sesler/b1_ipucu.mp3',
  'sesler/b1_ogret.mp3',
  'sesler/b20_bitis.mp3',
  'sesler/b20_giris.mp3',
  'sesler/b20_ipucu.mp3',
  'sesler/b20_ogret.mp3',
  'sesler/b21_bitis.mp3',
  'sesler/b21_giris.mp3',
  'sesler/b22_bitis.mp3',
  'sesler/b22_giris.mp3',
  'sesler/b23_bitis.mp3',
  'sesler/b23_giris.mp3',
  'sesler/b24_bitis.mp3',
  'sesler/b24_giris.mp3',
  'sesler/b25_bitis.mp3',
  'sesler/b25_giris.mp3',
  'sesler/b26_bitis.mp3',
  'sesler/b26_giris.mp3',
  'sesler/b27_bitis.mp3',
  'sesler/b27_giris.mp3',
  'sesler/b28_bitis.mp3',
  'sesler/b28_giris.mp3',
  'sesler/b29_bitis.mp3',
  'sesler/b29_giris.mp3',
  'sesler/b2_bitis.mp3',
  'sesler/b2_giris.mp3',
  'sesler/b2_ipucu.mp3',
  'sesler/b2_ogret.mp3',
  'sesler/b30_bitis.mp3',
  'sesler/b30_giris.mp3',
  'sesler/b31_bitis.mp3',
  'sesler/b31_giris.mp3',
  'sesler/b32_bitis.mp3',
  'sesler/b32_giris.mp3',
  'sesler/b33_bitis.mp3',
  'sesler/b33_giris.mp3',
  'sesler/b34_bitis.mp3',
  'sesler/b34_giris.mp3',
  'sesler/b35_bitis.mp3',
  'sesler/b35_giris.mp3',
  'sesler/b36_bitis.mp3',
  'sesler/b36_giris.mp3',
  'sesler/b37_bitis.mp3',
  'sesler/b37_giris.mp3',
  'sesler/b38_bitis.mp3',
  'sesler/b38_giris.mp3',
  'sesler/b39_bitis.mp3',
  'sesler/b39_giris.mp3',
  'sesler/b3_bitis.mp3',
  'sesler/b3_giris.mp3',
  'sesler/b3_ipucu.mp3',
  'sesler/b3_ogret.mp3',
  'sesler/b40_bitis.mp3',
  'sesler/b40_giris.mp3',
  'sesler/b41_bitis.mp3',
  'sesler/b41_giris.mp3',
  'sesler/b42_bitis.mp3',
  'sesler/b42_giris.mp3',
  'sesler/b43_bitis.mp3',
  'sesler/b43_giris.mp3',
  'sesler/b44_bitis.mp3',
  'sesler/b44_giris.mp3',
  'sesler/b45_bitis.mp3',
  'sesler/b45_giris.mp3',
  'sesler/b46_bitis.mp3',
  'sesler/b46_giris.mp3',
  'sesler/b47_bitis.mp3',
  'sesler/b47_giris.mp3',
  'sesler/b48_bitis.mp3',
  'sesler/b48_giris.mp3',
  'sesler/b49_bitis.mp3',
  'sesler/b49_giris.mp3',
  'sesler/b4_bitis.mp3',
  'sesler/b4_giris.mp3',
  'sesler/b4_ipucu.mp3',
  'sesler/b4_ogret.mp3',
  'sesler/b50_bitis.mp3',
  'sesler/b50_giris.mp3',
  'sesler/b5_bitis.mp3',
  'sesler/b5_giris.mp3',
  'sesler/b5_ipucu.mp3',
  'sesler/b5_ogret.mp3',
  'sesler/b6_bitis.mp3',
  'sesler/b6_giris.mp3',
  'sesler/b6_ipucu.mp3',
  'sesler/b6_ogret.mp3',
  'sesler/b7_bitis.mp3',
  'sesler/b7_giris.mp3',
  'sesler/b7_ipucu.mp3',
  'sesler/b7_ogret.mp3',
  'sesler/b8_bitis.mp3',
  'sesler/b8_giris.mp3',
  'sesler/b8_ipucu.mp3',
  'sesler/b8_ogret.mp3',
  'sesler/b9_bitis.mp3',
  'sesler/b9_giris.mp3',
  'sesler/b9_ipucu.mp3',
  'sesler/b9_ogret.mp3',
  'sesler/calistir_1.mp3',
  'sesler/calistir_2.mp3',
  'sesler/final.mp3',
  'sesler/hoppala_1.mp3',
  'sesler/hoppala_2.mp3',
  'sesler/hoppala_3.mp3',
  'sesler/hosgeldin.mp3',
  'sesler/ovgu_1.mp3',
  'sesler/ovgu_2.mp3',
  'sesler/ovgu_3.mp3',
  'sesler/ovgu_4.mp3',
  'sesler/ovgu_5.mp3',
  'sesler/yardim_calistir.mp3',
  'sesler/yardim_koy.mp3',
  'sesler/yardim_yer.mp3'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // Tek dosya eksik olsa da kurulum bozulmasın: her dosyayı ayrı ekle.
    return Promise.all(DOSYALAR.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.startsWith('feza-mucit-') && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function sayfaMi(req) {
  if (req.mode === 'navigate') return true;
  var p = new URL(req.url).pathname;
  return /\/$/.test(p) || /\/index\.html$/.test(p);
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (sayfaMi(req)) {
    // index.html: önce ağ, olmazsa önbellek
    e.respondWith(fetch(req).then(function (r) {
      if (r && r.ok) { var k = r.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', k); }); }
      return r;
    }).catch(function () {
      return caches.match('index.html', { ignoreSearch: true }).then(function (r) { return r || caches.match('./'); });
    }));
    return;
  }
  // diğerleri: önce önbellek, yoksa ağ (ve önbelleğe koy)
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (r) {
      if (r && r.ok && r.type === 'basic') { var k = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, k); }); }
      return r;
    });
  }));
});
