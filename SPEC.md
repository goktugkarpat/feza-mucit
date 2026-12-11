# Mucit Feza — modül sözleşmesi (SPEC)

5 yaşındaki Feza için (okuma bilmez) 2D fizik bulmaca oyunu: sıcak bir mucit atölyesinde parçaları (rampa, domino, yay…)
parmakla tezgâha yerleştirir, **Çalıştır**'a basar, zincirleme makine çalışır ve amaç gerçekleşir (top sepete girer, zil çalar, çiçek sulanır…).
Fizik: **Matter.js 0.20.0** (`lib/matter.min.js`, global `Matter`). Çizim: Canvas 2D. Klasik `<script>` (ES module yok), `file://` ile çalışır.
Kaybetmek yok: makine amaca ulaşmazsa "Hoppala!" deyip yerine döner; 2. başarısızlıktan sonra ipucu (yuvanın hayaleti) görünür.

## Yükleme sırası (index.html)
`lib/matter.min.js` → `src/ortak.js` → `src/atolye.js` → `src/parcalar.js` → `src/bolumler.js` → `src/efekt.js` → `src/ses.js` → `src/feza.js` → `src/arayuz.js` → `src/oyun.js`

## Koordinatlar
- **Sahne** (fizik dünyası): `MF.W0 = 1600` × `MF.H0 = 1000` birim, sol üst (0,0), y aşağı. Matter dünyası bu birimlerle; yerçekimi `{x:0, y:1, scale:0.001}`.
- Sahnenin altında 40 birim kalın görünmez zemin, sol/sağda görünmez duvar vardır (OYUN kurar). Sahne içinde gözüken "tezgâh/pano" ATOLYE'nin işidir.
- **Kamera** `K = {s, ox, oy}`: ekran pikseli = `ox + x*s`, `oy + y*s` (ekran pikseli = CSS pikseli × DPR). OYUN hesaplar: sahne, ekranda tepsinin üstündeki alana sığdırılır.

## window.MF (`src/ortak.js`, yönetici)
`MF.W0, MF.H0`, `MF.bayrak = {sessiz, atla, oto, bolum, hiz, sw0}` (adres satırından), `MF.clamp, MF.lerp, MF.ease(t), MF.rnd(seed)` (tohumlu, titremesiz),
`MF.hata(kaynak, e)` (hataları `MF.hatalar` listesine yazar; oyun çökmez). `window.OLAY = { on(ad, fn), off(ad, fn), emit(ad, veri) }`.

## window.ATOLYE (`src/atolye.js`)
- `ATOLYE.ciz(ctx, ew, eh, K, zaman)` — TÜM EKRANI kaplayan atölye arka planı (ekran uzayı, `ctx` dönüşümü birim). Sahne dikdörtgeni (K ile ekrandaki yeri) tahta pano/tezgâh duvarı gibi görünür; çevresinde raflar, pencere, lambalar, aletler.
- `ATOLYE.cizOn(ctx, ew, eh, K, zaman)` — parçaların ÜSTÜNE çizilen ön plan (lamba ışık huzmesi, toz zerreleri; çok hafif).
- Önbellek tuvali kullan (ekran boyu değişince yeniden çiz). Rastgele sayı yerine tohumlu sayı.

## window.PARCA (`src/parcalar.js`)
- `PARCA.TIPLER[tip] = { ad, tepsi: bool, donebilir: bool, boy:{w,h} (sahne birimi; dokunma alanı), olustur(p, dunya), ciz(ctx, p, zaman), ikon(ctx, x, y, r, zaman) }`
- Parça örneği `p = { id, tip, x, y, aci, ayna (1|-1), sabit (bölümün parçası, taşınamaz), ozellik:{}, govdeler:[], kisitlar:[], durum:{} }`.
  `olustur(p, dunya)`: Matter gövdelerini/kısıtlarını kurar, `p.govdeler`, `p.kisitlar`'a koyar ve `Matter.Composite.add(dunya, …)` ile ekler. Her gövdeye `govde.parca = p`.
  `ciz(ctx, p, zaman)`: SAHNE uzayında çizer (OYUN dönüşümü kurmuş olur); dinamik parçalar gövdenin `position`/`angle`'ını kullanır.
- `PARCA.guncelle(p, dt, dunya)` (isteğe bağlı, her fizik adımından sonra; ör. pervane kuvveti, balon kaldırma), `PARCA.carpisma(a, b, hiz)` (OYUN çağırır: ses/efekt/hedef).
- Tipler (ilk sürüm): `top` (dinamik, yuvarlanır), `rampa` (sabit eğik tahta; `ayna` ile yön), `domino` (dinamik ince blok), `raf` (sabit düz tahta/platform), `yay` (sabit zıplatıcı, çok esnek), `kaldirac` (menteşeli tahterevalli), `kova` (menteşeli, devrilince su damlaları döker), `sepet` (HEDEF: içine top girince), `zil` (HEDEF: bir şey çarpınca çalar), `cicek` (HEDEF: N su damlası değince açar).
- Hedef parçalar amaç gerçekleşince `OLAY.emit('hedef', {p})` der.
- Görünüş: sıcak çizgi film, kalın koyu kontur, ahşap damarı, bakır/pirinç parlaklığı, yumuşak gölge; titremesiz.

## window.BOLUMLER (`src/bolumler.js`) — dizi
`{ no, ad, konu, sabit:[{tip,x,y,aci,ayna,ozellik}], tepsi:[{tip, adet}], yuvalar:[{tip,x,y,aci,ayna}], sesler:{giris, ipucu, ogret, bitis} }`
- `sabit`: bölümle gelen parçalar (top, hedef, raflar…); `tepsi`: Feza'nın yerleştireceği parçalar; `yuvalar`: çözüm yerleri (oto oyuncu ve ipucu bunları kullanır).
- Yerleştirme cömerttir: tepsi parçası bir yuvaya 150 birimden yakın bırakılırsa yuvaya yapışır (açısı/yönü de). Başka yere de konabilir.
- İlk sürüm: 5 deneme bölümü, kolaydan zora; her biri tek bir fizik fikri öğretir (aşağı yuvarlanma, itme-zincirleme, sekme, kaldıraç, devrilme).

## window.EFEKT (`src/efekt.js`)
`EFEKT.patlat(tur, x, y, veri)` (tur: 'toz','kivilcim','konfeti','su','yildiz','yapis','hoppala'), `EFEKT.guncelle(dt)`, `EFEKT.ciz(ctx)` (sahne uzayı), `EFEKT.cizEkran(ctx, ew, eh, zaman)` (ekran uzayı: kazanma kutlaması), `EFEKT.kutla()`, `EFEKT.sifirla()`.

## window.SES (`src/ses.js`, `gen_voice.py`, `sesler/*.mp3`)
`SES.ac()` (ilk dokunuşta), `SES.cal(ad, guc)` efekt sentezi: 'al','birak','yapis','dondur','calistir','yuvarlan','carp','domino','zil','su','yay','kaldirac','kazandi','hoppala','tik'.
`SES.konus(anahtar)` → `sesler/<anahtar>.mp3` (yoksa sessizce geçer; aynı anda tek konuşma). `?sessiz` → AudioContext ve <audio> KESİNLİKLE açılmaz.

## window.FEZA (`src/feza.js`, `resim/feza_*.png`)
`FEZA.ciz(ctx, x, y, boy, poz, zaman)` — (x,y) ayak ortası, ekran uzayı; poz: 'bekle','dusun','sevin','sasir','goster'. `FEZA.hazir()`.
Görüntü: başka oyunumuzdaki ONAYLI 3B Feza modelinden çıkarılmış saydam PNG'ler (`../feza-kayip-isiklar`, salt okunur).

## window.ARAYUZ (`src/arayuz.js`, `style.css`)
- `ARAYUZ.tepsiYuksekligi(ew, eh)` (ekran pikseli), `ARAYUZ.ciz(ctx, ew, eh, durum, zaman)` (ekran uzayı: tepsi, Çalıştır/Durdur, geri, ipucu ışığı),
  `ARAYUZ.dokun(tur, x, y, id)` → true ise olayı yuttu (tur: 'bas','surukle','birak'), `ARAYUZ.baslik(ctx, …)` başlık ekranı ve bölüm seçimi (resimli kartlar), kazanma ekranı.
- Tepsi parçaları: ikon + kalan adet rakamı. Yazı yok (başlık "MUCİT FEZA" hariç; rakam olur).

## window.OYUN (`src/oyun.js`, motor)
Döngü, tuval/DPR, kamera, Matter motoru (sabit adım 1/120 sn), durumlar `'baslik' | 'kur' | 'calis' | 'kazandi' | 'bitti'`, sürükle-bırak, yuvaya yapışma, dokununca çevirme,
Çalıştır/Sıfırla, başarısızlık (8 sn ya da her şey durdu) → Hoppala ve kur'a dönüş, ipucu, kazanma.
`OYUN.bilgi()` → `{durum, bolum, deneme, kazanilan:[], hatalar, kareMs}`; `?oto` tepsi parçalarını yuvalara koyar, çalıştırır, kazanınca sonraki bölüme geçer.
Olaylar: `bolumBasladi {no}`, `parcaAlindi {p}`, `parcaBirakildi {p, yuva}`, `calisti`, `hedef {p}`, `kazandi {no}`, `hoppala`, `sifirlandi`.

## Test bayrakları
`?sessiz` (ses yok), `?atla` (başlığı atla), `?bolum=N`, `?oto` (otomatik çözüm), `?hiz=N`, `?sw0` (service worker yok).

## 2. TUR EKLERİ (10 bölüm, zorluk, yeni parçalar) — herkes AYNEN uyar
- Bölüm dosyaları: `src/bolumler.js` (1–5), `src/bolumler2.js` (6–8), `src/bolumler3.js` (9–10). Hepsi `window.BOLUMLER.push(...)` yapar; motor `no`'ya göre sıralar. index.html sırası: bolumler.js → bolumler2.js → bolumler3.js.
- Bölüm alanları (yeni, isteğe bağlı): `gosterYuva` (bölüm başında yuva hayaleti gösterilsin mi; YALNIZ 1–3'te true, 4–10'da false), `yapisma` (yuvaya yapışma yarıçapı; 1–3: 150, 4–10: 85), `ipucuSonra` (kaç başarısızlıktan sonra kalıcı ipucu; 1–3: 2, 4–10: 3). Motor bunları kullanır; yoksa 1–3 varsayılanları.
- Zorluk: 1–3 kolay (1 parça, yer gösteriliyor), 4–6 orta (2 parça, yer gösterilmiyor), 7–10 zor ama 5 yaş için çözülebilir (2–3 parça, iki fikri birleştiren zincirler). Yanlış yerleştirmede çözülmemeli.
- Yeni parça tipleri (parca ajanı): `pervane` (sabit, donebilir; önündeki ~300×140 birimlik alanda dinamik gövdeleri baktığı yöne üfler; dönen kanat çizimi), `huni` (sabit; topu dar ağzına yönlendiren V biçimli tahta), `kutu` (dinamik ahşap sandık; itilince kayar/devrilir, domino gibi şeyleri devirebilir, ağır). Tepsi ve sabit olarak kullanılabilirler.
- Arayüz düğmeleri atölye tarzında (pirinç, ahşap, dişli; düz yeşil/turuncu plastik değil) ve HİÇBİR oyun nesnesinin (parçalar, hedef, Feza) üstüne gelmeyecek yerlerde: kazanma/bitiş düğmeleri sahne DIŞINDAKİ şeritte (yatayda sağ şerit ya da tepsi çubuğu, dikeyde alt bant) ya da tepsinin içinde.
- Bölüm seçimi: 10 kart (yatayda 2×5).

## 3. TUR EKLERİ (20 bölüm) — herkes AYNEN uyar
- Yeni bölüm dosyaları: `src/bolumler4.js` (11–12), `bolumler5.js` (13–14), `bolumler6.js` (15–16), `bolumler7.js` (17–18), `bolumler8.js` (19–20). Hepsi `window.BOLUMLER.push(...)`. index.html sırası bolumler3.js'ten sonra.
- **FİNAL = son bölüm (`BOLUMLER.length`, artık 20)**: "10 = final" varsayımı kalkıyor (efekt kutlaması, ses `final`, arayüz final kartı hep son bölüme bakar). 10. bölüm "ara final" gibi kalabilir.
- Zorluk kuralı (EBEVEYN): "Hiçbir bölüm 5 yaşında bir çocuk için çok zor olmasın." 11–20: 2–3 parça; parçaların gideceği yer sahnede gözle anlaşılır (belirgin boşluk/kopuk yol/boş raf); ince ayar gerektirmez; `gosterYuva:false`, `yapisma:120`, `ipucuSonra:2` (3 parçalıda 1). Zorluk artışı yerine ÇEŞİTLİLİK: her bölüm öncekilerden belirgin farklı sahne, farklı hedef sırası, farklı parça birleşimi.
- Yeni parça tipleri (parca ajanı): `araba` (dinamik, tekerlekli tahta araba: rampadan iner, düzde uzun yuvarlanır, önündekini iter), `balon` (dinamik, hafif, yukarı süzülür; üstündeki şeyi kaldırmaz; değdiği zili çalabilir ya da tavandaki hedefe ulaşır; korkutucu patlama YOK — hedefe ulaşınca yumuşakça parlar), `bant` (sabit yürüyen bant/konveyör, üstündeki gövdeleri baktığı yöne taşır; dönen silindirler çizimi; donebilir). Mevcut 13 tip BOZULMAZ.
- Yeni hedef (isteğe bağlı): `yildiz_kavanoz` (HEDEF: içine top/balon girince ışıl ışıl yanar) — bölümler 3 hedef çeşidinden fazlasını kullanabilsin.
- Bölüm seçimi 20 kart (yatayda 4×5 ya da 2 sayfa; dokunma ≥ 70 pt), final kartı son bölüm.

## 4. TUR EKLERİ (50 bölüm, yardımsız oyun, alt kenar) — ayrıntı: `PLAN50.md`
- **50 bölüm**, sırayla açılır: `OYUN.acikMi(no)` → `no === 1 || kazanilan.indexOf(no - 1) >= 0`. `?hepsiAcik`, `?atla&bolum=N` ve `?oto` kilidi yok sayar.
  FİNAL = 50 (altın kart, büyük kutlama, `final` sesi); 10/20/30/40 "ara final" (bakır kart).
- Yeni bölüm dosyaları: `src/bolumler9.js` (21–25), `bolumler10.js` (26–30), `bolumler11.js` (31–35), `bolumler12.js` (36–40), `bolumler13.js` (41–45), `bolumler14.js` (46–50).
  Alanlar: `gosterYuva`, `yapisma`, `ipucuSonra` YAZILMAZ (motor yok sayar); `sesler: { giris, bitis }` (ipucu/ogret yok).
  Zorluk: 21–30 2–3 parça; 31–40 3 parça + 1 şaşırtmaca (gereksiz parça); 41–50 3–4 parça + şaşırtmaca; 50 büyük final 4–5 parça.
- **Yardım yok**: yuva hayaleti, ipucu parıltısı/sesi, gösteren el, boşta yardım, Çalıştır halkası, tepsi parıltısı, mıknatıs kalktı.
  Yanlış yerleşimde makine yine çalışır; başarısızlıkta sahne en az 2,5 sn olduğu gibi kalır (top nereye düştü görünsün), sonra yumuşakça kur'a döner.
  Yapışma sabit 40 birim ("tık" payı). `OYUN.bilgi()` alanları aynı adlarla kalır (`ipucu:false`, `el:false`, `yardim:0`).
- **Tek seferlik sıfırlama**: `localStorage.mucitFezaSifir !== '2026-12-11'` ise yalnız `mucitFeza*` kayıtları silinir, belirteç yazılır (`localStorage.clear()` yok).
- **Alt kenar kuralı**: ekran altından yukarı `max(safe-area-inset-bottom + 48, 64)` px içinde dokunulacak hiçbir şey yok (iPad ana ekran kaydırması oyunu arkaya atıyordu).
  Yatayda tepsi sağ dikey şeritte; Çalıştır/sıfırla şeritte; ev düğmesi sol üstte. Kamera kancası: `ARAYUZ.sahneAlani(ew, eh)` → `{x,y,w,h}` (motor sahneyi buraya sığdırır).
- **Menü**: 5 sayfa × 10 kart, pirinç oklar + sayfa noktaları + yana kaydırma; altın yıldız (çözüldü), kilit (kapalı), sıradaki bölüm hafif parlar.
- Yeni parça tipleri (`parcalar.js`): `boru` (sabit bakır dirsek, topu 90° çevirir, `ozellik.r`), `sarkac` (pim + ipli demir top, `ozellik.ip`/`bas`), `cark` (serbest dönen 6 kanatlı su çarkı, `ozellik.r`).
  Anlatıcı: `ad_boru`, `ad_sarkac`, `ad_cark`. Tepsiden alınan parçada `ozellik` boştur; `ozellik` yalnız sabit parçada.
- Grafik: `atolye.js`/`efekt.js` zenginleştirildi (hedef `kareMs` < 4 ms); `parcalar.js` çizimleri cilalandı, fizik aynı.
- Sesler: b21–b50 `giris`/`bitis` cümleleri `gen_voice.py` içindeki `BOLUM` sözlüğünde kalıcıdır.

## 5. TUR EKLERİ (100 bölüm, yeni parçalar, yeni odalar) — ayrıntı: `PLAN100.md`
- **100 bölüm**, sırayla açılır (kural aynı). FİNAL = 100 (altın kart, en büyük kutlama, `final` sesi); 10, 20 … 90 ara final (bakır kart).
  Yeni bölüm dosyaları: `src/bolumler15.js` (51–55), `bolumler16.js` (56–60), `bolumler17.js` (61–65), `bolumler18.js` (66–70), `bolumler19.js` (71–75),
  `bolumler20.js` (76–80), `bolumler21.js` (81–85), `bolumler22.js` (86–90), `bolumler23.js` (91–95), `bolumler24.js` (96–100). index.html sırası bolumler14.js'ten sonra.
- **Şaşırtmaca kuralı (ebeveyn düzeltmesi):** gereksiz parça YALNIZ `no % 5 === 0` bölümlerde ve en çok 1 tane; öteki bölümlerde tepsideki her parça gereklidir.
- **Yeni parça tipleri** (27 tip): `src/parcalar2.js` → `miknatis`, `firlatici`, `asansor`; `src/parcalar3.js` → `dugme`, `kapi`, `isinlayici`, `ampul` (hedef).
  Yazım ve sınırlar: PLAN100.md sonundaki "kullanım notu". `top` için `ozellik.metal:true` (mıknatıs çeker). Kanal mantığı: düğme basılır / ampul yanar (`acar`) → aynı `kanal`daki kapı açılır, ampul yanar. Asansörlü bölümlerde `sure` 15 yaz.
  Anlatıcı adları: `ad_miknatis`, `ad_firlatici`, `ad_asansor`, `ad_dugme`, `ad_kapi`, `ad_isinlayici`, `ad_ampul`.
- **Atölye odaları** (`ATOLYE.oda(no)` → `bal` 1–50, `gece` 51–60, `sera` 61–70, `cati` 71–80, `kis` 81–90, `altin` 91–100): yalnız arka plan/pano/şerit görünümü değişir, fizik aynı;
  ara finallerde (60, 70, 80, 90) odaya özgü kutlama, 100'de en büyük final. Test için `ATOLYE.odaZorla('gece')`.
- **Menü:** 10 sayfa × 10 kart; sayfa/kart rengi odaya göre tonlanır; 100. kart büyük altın.
- Sesler: `b51`–`b100` `giris`/`bitis` cümleleri ve yeni `ad_*` cümleleri `gen_voice.py` içindeki `GENEL`/`BOLUM` sözlüklerinde kalıcıdır (toplam 215 cümle).
