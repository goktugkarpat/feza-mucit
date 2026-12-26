# Mucit Feza (`feza-mucit`) — çalışma notları (AGENTS.md ile aynı)

`../CLAUDE.md` (bütün Feza oyunlarının kuralları) BAĞLAYICIDIR; tek fark ses: burada Emel değil, Dinozor Vadisi ve Meyve Şöleni'nin anlatıcısı konuşur (aşağıda).
24 Aralık 2026'da Mucit Feza ile Mucit Feza 2 birleşti: **tek simge, iki kapı, 50 + 50 makine**. Eski 100'er bölümden kalan dosyalar yalnız malzeme deposudur.

## Yapı
- **1. kapı (yeşil, zil ve çiçek)** = kök klasör. Fizik: Matter.js. Odalar: bal (= ayçiçeği odası; Feza sevmediği için arı, petek, kovan, böcek HİÇBİR yere konmaz, kelebek olur), sera, deniz, kis, gece, orman, cati, gar, gokyuzu, altin.
- **2. kapı (kırmızı, top ve sepet)** = `iki/`. Kendi motoru (`engine.js` + `early/middle/late.js`), kendi sayfası `iki/index.html`.
  İki motor birbirine karışmaz: makineler, parçalar ve kayıtlar ayrıdır.
- İki kapıda da 10 oda × 5 makine; oda = `floor((n-1)/5)`. Her 5. makine küçük kutlama, 50 büyük final. Kapılar baştan açık, makineler sırayla açılır.

| Dosya | İçerik |
|---|---|
| `src/kapilar.js`, `src/raf.js`, `src/ebeveyn.js` | iki kapılı açılış, ortak ödül rafı (madalya + oyuncak), ebeveyn kutusu (sağ üst köşeye 3 sn basılı tut) |
| `src/m1.js` … `m5.js`, `src/duzen.js` | 1. kapının 50 makinesi (onar onar) ve onları sıraya koyan dosya |
| `src/bolumler*.js` | eski 100 bölüm; `duzen.js` yalnız yenisi eksikse kullanır. Yeni makineyi buraya yazma |
| `src/oyun.js`, `src/arayuz.js` | döngü, fizik, sürükleme, çalıştır/yavaşlat; tepsi, düğmeler, menü, kazanma ve hediyeler |
| `src/parcalar*.js`, `src/boya_a.js`, `src/boya_b.js` | parçaların fiziği ve eski çizimi; üstüne oturan boyalı çizim |
| `src/atolye.js`, `src/yenipano.js` | odalar: `yenipano.js` boyalı oda resmini basar, resim gelene dek `atolye.js` çizer |
| `src/efekt.js`, `src/ses.js`, `src/feza.js` | konfeti, kutlama, tren; ses; Feza'nın duruşları |
| `iki/m1.js` … `m5.js`, `iki/duzen.js` | 2. kapının 50 makinesi. `level.eski` = eski sıra; oyuncak ve ezgi buna bağlıdır, değiştirme |
| `iki/game.js`, `iki/world.js`, `iki/scenery.js` | 2. kapının ekranları, odaları, kıpırtıları |
| `iki/toys.js`, `iki/tray.js`, `iki/boya.js` | parçalar ve tepsi; `boya.js` boyalı çizim (index.html'de `tray.js`'den sonra gelir) |
| `iki/*Prizes.js`, `iki/prizes.js` | 50 ödül oyuncağı (raf da bunları kullanır) |
| `iki/voice.js`, `iki/workshopVoice.js`, `iki/narrator.js` | 2. kapının sesleri; `gen_voice.py` yazar, elle değiştirme |
| `resim/b/` | iki kapının ortak boyalı resimleri: `o1_`/`atolye` odalar, `c1_`/`a2_` canlılar, `p1_`/`b2_`/`p3_` parçalar, `oy` oyuncaklar, `k_` kutlama, `kp_`/`km_` kapı, düğme, rozet |
| `tools/sw_uret.py`, `tools/simge_uret.py` | internetsiz çalışma listesi, simgeler |

`SPEC.md`, `PLAN50.md`, `PLAN100.md` eski oyunun belgeleridir: modül adları ve parça ölçüleri için geçerli, bölüm sayısı/ses/yardım bilgisi eski.

## Oyuncu için kurallar
- Feza okuma bilmez: yazıya bağlı hiçbir şey yok (oyun adı, rakam ve 2. kapının süs levhaları hariç). Ceza, süre, korku, sarsıntı, vuruşta donma, hızlı yanıp sönme yok.
- **Parçanın yerini gösteren yardım yok.** Olmayan denemede parçalar iki kapıda da YERİNDE kalır. 2. kapıdaki ampul yalnız parçanın ne yaptığını gösterir.
- Ev sol üstte, Başlat sağ alt köşede. Dokunma alanı ≥ 70 px; ekranın altındaki 64 px ile üstündeki 24 px'te düğme yok (iPad'in kaydırması oyunu kapatıyor).
- **Düz, çıkartma gibi duran çizim yok (ebeveyn kararı):** her nesne boyalı, ışık sol üstten, koyu kahve kontur, pirinç ve cilalı ahşap. Yeni bir şey eklenirse resmi de boyanır.
- Feza yalnız `resim/feza_*.webp`, `iki/resim/` ve `resim/kapi_feza.webp` ile görünür; elle Feza çizme, fotoğraf kullanma.
- Resimlerde `getImageData`/`toDataURL` yok (`file://` ile açılınca hata verir). Kare süresi hedefi: iPad'de 6 ms'nin altı.

## Makine yazma
- Zorluk: 1–5 tek parça (4 ve 5'te iki olabilir), 6–20 en çok 2, 21–35 2–3, 36–50 3–4 parça.
- Tepsideki her parça gerekli: biri eksikse ve tepsi boşken kazanılmaz. Çözüm yeri 12 birim kaydırılınca da çözülsün.
- Her makinenin sözü `soz:{giris,bitis}` (2. kapıda `giris`): 5–12 sözcük, görevi söyler, çözümü söylemez.
- Fizikte rastgelelik parça kimliğine (`p.id`) bağlanmasın; aynı makine tek başına ve önceki makineden gelince aynı sonucu versin.

## Kayıtlar
1. kapı `mucit3-bir` (biten makinelerin JSON listesi); 2. kapı `mucit3-iki` ve `mucit3-iki-completed` (sayı), `-notes`, `-mute`.
Eski oyunların kayıtlarına (`mucitFeza*`, 2. oyunun anahtarları) dokunma, okuma.

## Test (hep görünmez pencere ve sessiz)
- 1. kapı: `index.html?sessiz&sw0&atla&hepsiAcik&bolum=N&oto&hiz=4`. Durum: `OYUN.bilgi()`, `OYUN.durum()`; hatalar `MF.hatalar`; dokunma yerleri `ARAYUZ.hedefler()`; hediyeler `ARAYUZ.odulDene(i)`.
  `&eksik=i` bir parçayı çıkarır, `&kay=dx,dy` çözümü kaydırır.
- 2. kapı: `iki/index.html?sessiz&sw0`, konsolda `TEST2(n)` kurar, `TEST2run()` çalıştırır, `TEST2durum()` söyler. Raf dolu görünsün: `?raf=hepsi`.
- Makine değişince ellisi de denenir; ekran ölçüleri 1194×834, 1024×768 ve 834×1194.

## İnternetsiz çalışma ve yayın
- Dosya değişince/eklenince `python3 tools/sw_uret.py` çalıştır: `sw.js` listesi ve sürümü kendiliğinden yazılır, elle değiştirme. `--rapor` kullanılmayan dosyaları söyler.
  `yayinla.command` bunu gönderimden önce kendisi yapar.
- Önbellek öneki `feza-mucit-kapi-…`; silme kuralı `feza-mucit-2` ile öteki oyunlara dokunmaz.
- Yalnız ebeveyn "yükle / GitHub'a gönder" deyince `yayinla.command` (depo `goktugkarpat/feza-mucit`, doğrudan `main`).
- README resimleri `ekran/` altındadır; görünüş değişince yeniden çek.

## Ses
`gen_voice.py`: bilgisayarda çalışan model, metinler internete gitmez; örnek ses `sesler/.anlatici_ornek.flac` (silme). Yalnız yeni/değişen sözü kaydeder.
Kullanımı dosyanın başında yazar. "Aa", "Oo" gibi kısaltmaya benzeyen sözcük kullanma.
