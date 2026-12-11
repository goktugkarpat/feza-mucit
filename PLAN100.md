# Mucit Feza — 5. TUR: 100 bölüm, yeni parçalar, yeni odalar (11 Aralık 2026)

`SPEC.md` ve `PLAN50.md` (yardımsız oyun, alt kenar kuralı, sıralı kilit, sahiplik ilkesi, test aracı) AYNEN geçerli. Bu belge onların üstüne gelir.
Kendi dosyan dışındakine DOKUNMA. Başkasının işine ihtiyacın varsa "varsa kullan, yoksa eskisi gibi" yaz.

## Ebeveynin isteği
"Feza bu oyunu çok beğendi, **100 bölüme** çıkaralım. Yeni bölümlere **yeni eklemeler, ilginçlikler** isteriz."
→ 50 yeni bölüm (51–100), 6 yeni parça tipi, 5 yeni atölye odası (görünüm), her 10 bölümde farklı sürpriz kutlama.
Kurallar değişmez: yazı yok (rakam hariç), yardım/ipucu YOK, kaybetmek yok, korkutucu şey yok, 5 yaşında ÇÖZÜLEBİLİR.

## 1) Yeni atölye odaları (grafik ajanı: `atolye.js`, `efekt.js`)
Bölüm numarasına göre atölyenin görünümü değişir (fizik ve sahne düzeni AYNI; yalnız arka plan/ışık/dekor):
| Bölümler | Oda | Görünüm |
|---|---|---|
| 1–50 | Bal rengi atölye | bugünkü (DEĞİŞMEZ) |
| 51–60 | **Gece atölyesi** | pencerede ay ve yıldızlar, sıcak masa lambası, yumuşak ateşböcekleri (korkutucu karanlık YOK, sıcak ve aydınlık kalsın) |
| 61–70 | **Sera atölyesi** | cam tavan, saksılar, yeşillik, su damlaları, gün ışığı |
| 71–80 | **Çatı katı** | eğik tavan kirişleri, yuvarlak pencere, uçurtma, rüzgâr gülü, eski sandıklar |
| 81–90 | **Kış atölyesi** | pencerede yağan kar, sıcak soba, örgü atkı asılı, buğulu cam |
| 91–100 | **Altın mucit salonu** | pirinç borular, büyük dişliler, madalyalar, kırmızı perde; büyük final havası |
- API: `ATOLYE.oda(no)` → `'bal'|'gece'|'sera'|'cati'|'kis'|'altin'`; `ATOLYE.ciz` mevcut imzayla, oda `OYUN.bilgi().bolum`'dan okunur (yoksa 'bal'). Önbellek tuvali oda değişince yenilenir.
- Pano (parçaların durduğu tahta alan) her odada okunaklı kalır; parçalarla karışan desen yok. `kareMs` < 4 ms.
- **ODA İLK BAKIŞTA BELLİ OLMALI (Opus ekledi, zorunlu kabul ölçütü):** yalnız üst şeridin değişmesi YETMEZ (iPad'de pano ekranın çoğunu kaplıyor).
  1) Panonun zemin rengi ve kenar çerçevesi odaya göre belirgin tonlanır (gece: lacivert-mor tonlu sıcak pano, köşelerde yıldız/ay süsü, kenar boşluklarında ateşböcekleri; sera: açık yeşil-krem pano, kenarlarda sarmaşık yaprakları; çatı: kiremit-turuncu ton, kiriş gölgesi, uçurtma; kış: buz mavisi-beyaz pano, kenarlarda kar birikintisi, buğulu köşeler; altın: krem-altın pano, pirinç köşe süsleri).
  2) Alttaki tezgâh/zemin şeridi odaya göre renk ve doku değiştirir (gece koyu ceviz, sera taş+saksı, çatı eski tahta, kış karlı, altın cilalı).
  3) Sağ şerit/üst şeritte odaya özgü 1–2 belirgin nesne (ay penceresi, saksı, yuvarlak pencere+uçurtma, soba, madalya).
  Ölçüt: beş odanın 1180x820 ekran resmi yan yana konunca bir çocuk hangisinin gece/sera/çatı/kış/altın olduğunu hemen ayırabilmeli; parçalar ve hedefler her odada net (kontrast) okunmalı.
- **Sürpriz kutlamalar** (`efekt.js`): 60, 70, 80, 90 ara finalleri kendi odasına uygun farklı kutlama (60: kayan yıldızlar, 70: açan çiçekler/kelebekler, 80: uçurtma ve renkli kurdeleler, 90: kar taneleri ve sıcak ışıklar); 100: en büyük final (havai fişek gibi ama sessiz-yumuşak ışık patlamaları + konfeti + dönen altın dişliler). Normal bölümlerde de odaya uygun küçük kutlama rengi. Yanıp sönme/sarsıntı YOK.

## 2) Yeni parçalar (iki parça ajanı, AYRI dosyalar — `parcalar.js`'e DOKUNMA)
Yeni dosyalar `PARCA.TIPLER[tip] = {...}` ekler (aynı alanlar: `ad, tepsi, donebilir, boy, olustur, ciz, ikon`, isteğe bağlı `guncelle(p, dt, dunya)`, `hedef`).
Mevcut 20 tipin fiziği/çizimi değişmez. Gerekirse `parcalar.js`'deki yardımcıları (çizim fonksiyonları) okuyup kopyala; ortak bir şey gerekiyorsa kendi dosyanda yaz.
Çarpışma/hedef olayları mevcut tiplerin yaptığı gibi (`OLAY.emit('hedef', {p})`, `p.durum.tamam = true`); nasıl yapıldığını `parcalar.js`'den oku.

**`src/parcalar2.js` (parca2 ajanı):**
- `miknatis` — sabit, donebilir: baktığı yöndeki ~260 birimlik alanda METAL olanları (`top` ile `ozellik.metal:true`, `sarkac` topu, `kutu` hariç) kendine çeker; tutup bırakmaz, yalnız yön değiştirir/yavaşça çeker. Kırmızı-gri at nalı mıknatıs çizimi, hafif çekim halkaları.
- `firlatici` — sabit, donebilir: üstüne düşen/gelen topu baktığı yöne (≈45° yukarı) yaylı kaşıkla fırlatır (mancınık). Her çalışmada aynı sonuç (determinist).
- `asansor` — sabit raylı platform: Çalıştır'la birlikte `ozellik.yol` (vars. 300) boyunca yukarı-aşağı yavaşça gider gelir (`ozellik.yon: 'dikey'|'yatay'`); üstündekini taşır.

**`src/parcalar3.js` (parca3 ajanı):**
- `dugme` + `kapi` — `dugme` sabit basma düğmesi (bir şey üstüne basınca yeşil yanar ve `ozellik.kanal` numaralı kapıları açar); `kapi` sabit sürgülü tahta kapı (kanalı açılınca yukarı kayar, yol açılır). İkisi de tepsi ve sabit olabilir; bölüm dosyası kanalı yazar (vars. 1).
- `isinlayici` — sabit çift boru ağzı (sihirli tüp): `ozellik.cift` aynı olan iki `isinlayici`: birine giren top/balon/araba ötekinden aynı hızla çıkar (yön: çıkışın baktığı yön). Mor-mavi parıltılı bakır ağız; ışınlanmada küçük yıldız efekti.
- `ampul` — HEDEF: bir şey çarpınca ya da `ozellik.kanal` düğmesi basılınca yanar (sıcak sarı ışık), `hedef` olur. Büyük eski usul ampul, tel spiral.
Her yeni tip için: tepsi simgesi diğer simgelerle aynı boyda; anlatıcı adı isteği `ad_<tip>` (ör. "Mıknatıs!", "Fırlatıcı!", "Asansör!", "Düğme!", "Kapı!", "Sihirli tüp!", "Ampul!") `…/scratchpad/mucit/istek/<ajan>.md` dosyasına `→ ses: ad_miknatis = "Mıknatıs!"`.
Bitince **PLAN100.md'nin sonuna** "Yeni tiplerin kullanım notu (parca2/parca3)" ekle: boy, ozellik alanları, ağız yönleri, örnek sabit satırı, bilinen sınırlar.

## 3) Arayüz (`arayuz.js`, `style.css`)
- Menü **10 sayfa × 10 kart** (mevcut tasarım); sayfa noktaları 10 tane sığsın (iki sıra ya da küçük noktalar; dokunma ≥ 70 pt kuralı oklar için geçerli, noktalar küçük olabilir ama oklar büyük kalsın). Seçim ilk çözülmemiş bölümün sayfasında açılır.
- Sayfanın/kartların rengi odaya göre ince tonlansın (gece: lacivert-mor, sera: yeşil, çatı: kiremit, kış: buz mavisi, altın: altın). 10, 20 … 90 bakır kart; 100 büyük altın kart.
- Yeni tiplerin tepsi simgeleri `PARCA.TIPLER[tip].ikon` ile otomatik gelir; tepsi 5+ çeşit parçayı alt kenar kuralını bozmadan sığdırır (gerekirse yuvaları küçült/iki sütun).
- Alt kenar kuralı ve yardımsızlık AYNEN.

## 4) 50 yeni bölüm (10 bölüm ajanı, her biri 5 bölüm)
| Dosya | Bölümler | Ajan | Oda | Parçalar / yeni fikir |
|---|---|---|---|---|
| `bolumler15.js` | 51–55 | bolum51 | gece | mevcut 20 tip; gece temalı fikirler (ay ışığına top yolu, yıldız kavanozu zinciri) |
| `bolumler16.js` | 56–60 | bolum56 | gece | mevcut 20 tip; 60 ara final (büyük, çok hedefli) |
| `bolumler17.js` | 61–65 | bolum61 | sera | **61 mıknatıs tanıtımı**, **63 fırlatıcı tanıtımı**, diğerleri karışık |
| `bolumler18.js` | 66–70 | bolum66 | sera | **66 asansör tanıtımı**, **68 düğme+kapı tanıtımı**, 70 ara final |
| `bolumler19.js` | 71–75 | bolum71 | çatı | **71 sihirli tüp tanıtımı**, **73 ampul tanıtımı**, diğerleri karışık |
| `bolumler20.js` | 76–80 | bolum76 | çatı | karışık; 80 ara final |
| `bolumler21.js` | 81–85 | bolum81 | kış | karışık, iki-üç yeni tip birleşimi |
| `bolumler22.js` | 86–90 | bolum86 | kış | karışık; 90 ara final |
| `bolumler23.js` | 91–95 | bolum91 | altın | en yaratıcı zincirler |
| `bolumler24.js` | 96–100 | bolum96 | altın | **100 = EN BÜYÜK FİNAL**: ekranı dolduran, 26 tipten olabildiğince çoğunu kullanan, `hedefHepsi`, 5–6 parça + 1 şaşırtmaca, yine 5 yaşında çözülebilir |
- Biçim ve testler PLAN50 §8 ile AYNI: (a) `?atla&bolum=N&oto&hiz=3` ilk denemede kazanır, (b) önceki bölümden gelince de, (c) parçasız kazanmaz, (d) ±25 kayık yerleşimde çoğu kazanır, (e) `MF.hatalar` boş, (f) ekran resmine bak.
  EK: (g) **her gerekli parça tek tek eksik bırakılınca kazanmaz** (gereksiz parça olmasın), (h) şaşırtmaca tek başına/yanlış yerde kazandırmaz.
- **EBEVEYN DÜZELTMESİ (11 Aralık, öncelikli, aşağıdaki "şaşırtmaca" maddelerini GEÇERSİZ kılar):** "Alakasız araçlar çıkıyor ve onları kullanmadan bölüm tamamlanabiliyor. Ara sıra ekstra bir araç olabilir ama sürekli olmasın."
  → Şaşırtmaca (gereksiz parça) YALNIZ no % 5 === 0 olan bölümlerde (35, 40, 45, 50, 55 … 100) ve en çok 1 tane. Diğer HER bölümde tepsideki HER parça gerekli: biri eksik bırakılınca kazanılamaz (test g). Bölüm yazarı/denetçi/düzeltici buna göre tepsiyi sadeleştirir.
- (Eski) Zorluk: 51–60: 3 parça + 1 şaşırtmaca; yeni tip tanıtım bölümü: 2 parça (biri yeni tip) + 1 şaşırtmaca, fikri AÇIKÇA göstersin; 71+: 3–4 parça + 1 şaşırtmaca. Gidilecek yer gözle anlaşılır (kopuk yol, boş askı) ama hayalet/ok/ışık YOK. 31. bölüm notu: aynı görünen çok sayıda askı karışıklık yapar; askıyı yalnız gerçekten gereken yere koy.
- **İlginçlikler** (her bölüm ajanı 5 bölümünde en az 2 tane kullanır): iki topun yarışı, zincirin sahnenin bir ucundan öbür ucuna gidip geri dönmesi, bir hedefin ötekini tetiklemesi (ampul → kapı), sırayla yanan ampuller, sihirli tüple sahnenin üstünden altına ışınlanma, asansörle taşınan araba, mıknatısla yön değiştiren top, düğmeye basan balon…
- Sesler: `b51_giris` … `b100_bitis` (giris: ne yapılacağı, ipucu VERMEZ; bitis: sevinç) → `istek/<ajan>.md` (`→ ses: b51_giris = "…"`). gen_voice ÇALIŞTIRMA.
- Yeni tipler (61+): parça ajanları bitmeden 61–100 ajanları BAŞLAMAZ (iş akışı bekletir). 51–60 hemen başlar.

## 5) Koordinatör (en son)
`index.html` (satırlar HAZIR), `sw.js` (liste+sürüm), `gen_voice.py` (b51–b100 + yeni `ad_*` kalıcı), `sesler/`, `SPEC.md` ("5. TUR EKLERİ"), `CLAUDE.md`+`AGENTS.md`, `README.md` (100 bölüm, yeni odalar/parçalar), `ekran/` (yeni odalardan resimler).
Ses kaydı için: `pip install -U edge-tts`; ffmpeg: `…\scratchpad\mucit\ffbin` PATH'e eklenir (CLAUDE.md notu).

## Sahiplik
| Ajan | Dosyalar |
|---|---|
| grafik | `src/atolye.js`, `src/efekt.js` |
| parca2 | `src/parcalar2.js` (+ PLAN100.md sonuna not) |
| parca3 | `src/parcalar3.js` (+ PLAN100.md sonuna not) |
| arayuz | `src/arayuz.js`, `style.css` |
| bolum51…bolum96 | kendi `src/bolumlerN.js` + `istek/<ajan>.md` |
| koord | `index.html`, `sw.js`, `gen_voice.py`, `sesler/`, belgeler, `ekran/` |
`src/oyun.js`, `src/ortak.js`, `src/parcalar.js` bu turda DEĞİŞMEZ (zorunlu bir motor hatası bulunursa raporla, düzeltmeyi son düzeltme ajanı yapar).

## Test aracı ve pano
PLAN50 ile aynı: `…\scratchpad\mucit\mlib.py` (görünmez GPU tarayıcı, aynı anda en çok 5, kilit bekler; `with` bloğu ≤ 3 dk; uzun testleri parçala).
İlerleme: `ilerleme('<ajan>', yuzde, 'şu an ne yapıyorum')` — ~%10 adımlarla, bitince 100. Ekran resimlerini `foto(b, '<ajan>_…')` ile al (ebeveyn sık sık görmek istiyor).

## Yeni tiplerin kullanım notu — parca2 (`src/parcalar2.js`: miknatis, firlatici, asansor)
Üçü de `tepsi:true`, `donebilir:true` (dokununca `ayna` çevrilir), sabit satırı ya da tepsi olarak kullanılır. Yönler pervane ile aynı kuralı izler: `ayna` 1 → sağa, -1 → sola (gerçek ayna görüntüsü); `aci` ek eğim.
Hepsi determinist (5 kez aynı kurulum → adım adım aynı yörünge; doğrulandı). Hiçbirinde `p.id`'ye bağlı rastgelelik yok.

**`miknatis`** — boy 110×110 (at nalı, merkez = p.x,p.y). Ağız yönü: ayna 1 + aci 0 → sağa; aci `Math.PI/2` → aşağı; aci `-Math.PI/2` → yukarı; ayna -1 → sola. Statik gövde (sırt + iki kol): top çarpar, üstünde durabilir.
- Çekim: kutup noktası = merkezden ağız yönünde 56; alan = kutuptan ileri 260, yanlara `80 + 0.45·ileri` (koni). Yalnız METAL çekilir: `top` + `ozellik:{metal:true}` ve `sarkac`'ın demir topu. Ahşap/renkli top, kutu, araba, balon, domino ETKİLENMEZ.
- Güç profili: kutba 30'dan yakında 0 (TUTUP BIRAKMAZ; top kutupta yapışıp kalmaz, düşer), 30–80 yükselir, 80–140 tam (≈ 2 g'lik ivme: yerçekimini yenebilir), 140–300 sönümlenir. Çok güçlü olduğundan top kutba ~100 birimden yakın geçerse çarpıp yön değiştirir; 150–250 uzaktan geçerse hafifçe eğilir. `ozellik.guc` (vars. 1) çarpanı.
- Metal top ÇİZİMİ: `T.top.ciz` yalnız `ozellik.metal` true iken çelik-mavi çizer (parcalar.js'e dokunmadan parcalar2.js sarmalar); fizik (kütle, sekme) normal top ile AYNI. Metal topu SABİT satırda yaz (tepsiden alınan parçada `ozellik` boştur).
- Örnek: `{tip:'top', x:500, y:150, ozellik:{metal:true}}` + `{tip:'miknatis', x:760, y:420, ayna:-1}` → top düşerken mıknatısa doğru kıvrılır, ~x 790–800'e savrulur.
- Bilinen sınır: sepetin içindeki metal topu da çeker (mıknatısı sepetin yakınına koyma); çekim kutupta 0 olduğu için topu "kaldırıp taşımaz".

**`firlatici`** — boy 200×130 (mancınık: taban + direk + yaylı kol + pirinç kaşık). Yere oturtma: `p.y = 939`. Kaşık (ayna 1'de) sol-altta, merkezden yaklaşık 35 birim solda ve 10 aşağıda; fırlatma yönü ayna 1 → sağa-YUKARI 45° (aci ile eğilir; ayna -1 → sola-yukarı).
- Kaşığa düşen/yuvarlanan `top` (hız < 7) tutulur: 0,18 sn bekler, 0,2 sn savurur, sabit hızla bırakır (`ozellik.guc`, vars. 13 → düzde yaklaşık 600–700 birim menzil, tepe ≈ 150–170 birim yukarı), kol 0,7 sn'de geri döner (tek top aynı anda; ikinci top o sürede kaşığa girmez). Her top aynı noktadan aynı hızla çıkar → kaşığa nereden düştüğü sonucu değiştirmez.
- Kaşığa girme toleransı: top merkezi kaşık ortasından yaklaşık ±35 birim yatay; ±50'de kenara çarpıp geri sekebilir. Kaşığın sağ duvarı kolun üstündedir: kola düşen top kaşığa kayar.
- Örnek sabit: `{tip:'firlatici', x:400, y:939}`; kaşığın üstü ≈ (365, 928). Sadece `top` (metal olan da) fırlatılır.
- Bilinen sınır: topu tutarken çok kısa süre `collisionFilter.mask=0` yapar (kolu aşar), bırakınca geri koyar; fırlatılış noktası kaşığın savrulmuş yeridir (merkezin ≈ 37 sol, 64 yukarısı).

**`asansor`** — boy 220×60, platform `ozellik.w` (vars. 200) × 24; p.x,p.y = platformun BAŞLANGIÇ ortası. Statik gövde p.x,p.y'den başlayıp Çalıştır'la hareket eder (0,5 sn bekler → `ozellik.yol` (vars. 300) kadar yumuşak gider (`ozellik.hiz` vars. 85 birim/sn → 300 için ≈ 3,5 sn) → 0,5 sn bekler → geri gelir, sürekli). Üstündekini sürtünmeyle taşır.
- Yön: `ozellik.yon` 'dikey' (vars.) | 'yatay'; yön yazılmamışsa `|sin(aci)| > 0.7` ise yatay (tepsiden konan için `yuva.aci = Math.PI/2`). Dikey: ayna 1 YUKARI, -1 AŞAĞI; yatay: ayna 1 SAĞA, -1 SOLA. Ray çizimi başlangıçtan bitişe kadar uzar.
- `ozellik.egim` (radyan, vars. 0; + sağ taraf alçalır): uç noktaya varırken platform yavaşça yatar ve üstündekini döker (top/araba kayar), dönerken düzelir. 0.4 rad iyi kayar; 0.25 yavaş kalır. Eğik platformda yatay taşıma kapalıdır.
- Yatay giderken üstündeki gövdeler hızla platforma yaklaştırılır (topun sürtünmesi 0,05; yoksa geride kalır), araba ≈10 birim/sn kayar. Düşey asansörde araba/top/kutu yerinde durur (ölçüldü).
- Bölümde `sure` (vars. 8 sn) asansör için kısa kalır: yol 300 için tam gidiş ≈ 4 sn + beklemeler; asansörlü bölümlere `sure: 15` (en çok 60) yaz. Motor asansörü statik gövde sayar ("her şey durdu" denetimi onu görmez): üstünde taşınan şey hareket ettikçe erken Hoppala olmaz; uçta bekleme ve yavaşlama toplamı (≈0,75 sn; yol uzadıkça artar) 0,8 sn'yi geçerse ve başka hiçbir şey hareket etmiyorsa Hoppala olur — çok uzun yollu asansörün uçta bekleyeceği bölümde başka hareketli şey (sarkaç, çark, dönen şey) bulunsun ya da yolu ≤ 400 tut.
- Bilinen sınır: yalnız tek eksen (yatay/dikey), eğik rota yok; iki asansörün yolları kesişirse çarpışır (tasarımda yolları ayrı tut); platformu içine alan başka sabit parça (raf) olmamalı.

Test aracı: `…/scratchpad/mucit/p2_t.py` (`bolum_js(no, sabit, tepsi)` geçici bölüm ekler, `izle/al` yörünge kaydeder), `p2_det.py` (5 kez determinizm); hepsi `mlib` üstünde.

## Yeni tiplerin kullanım notu (parca3): `dugme`, `kapi`, `isinlayici`, `ampul`
Hepsi CANLI SAHNEDE denendi (`src/parcalar3.js`). Tepsiden alınan parçada `ozellik` BOŞ'tur: tepsideki düğme/kapı kanal 1, tepsideki iki tüp çift 1 sayılır (kendiliğinden eşleşir).
`ozellik` yalnız `sabit` parçada yazılır. Görünen simgeler: kanal = renk + simge (1 kırmızı daire, 2 mavi kare, 3 yeşil üçgen, 4 sarı elmas, 5 mor artı, 6 pembe daire…); tüp çifti = renk (1 mor, 2 mavi, 3 turkuaz, 4 pembe).

**dugme** (tepsi: evet, `donebilir:false`, boy 176×30) — alçak eğimli basma tablası (yuvarlanan top tırmanabilsin diye yamuk), kırmızı plaka; üstüne herhangi bir dinamik gövde (top, balon, araba, kutu, sarkaç topu…) değince YEŞİL yanar ve KALICI açık kalır (top yuvarlanıp gitse de kapı kapanmaz). `ozellik.kanal` (vars. 1).
- `x,y` = kutunun ortası; yere oturan düğme için `y: 988`; `aci` ile eğik durabilir (rampa üstüne koymak için). Sıfırlanınca/Hoppala'da yeniden basılmamış olur.
- Basıldığı an `ozellik.kanal` açılır: o kanaldaki `kapi`'lar açılır, `ampul`(kanal) yanar. Kanal rengi/simgesi düğmenin iki ucunda mücevher olarak görünür.
- Sınır: düz zeminde yavaş (<2 birim/adım ≈ 120 birim/sn) yuvarlanan top tabladan çıkamaz; düğmeye uzaktan gelen topa eğim/rampa ile hız ver (rampadan inen top yeter). Düğmenin üstüne yukarıdan düşen top her zaman basar.

**kapi** (tepsi: evet, boy 70×260) — sürgülü tahta kapı 30 genişliğinde, yüksekliği `ozellik.h` (vars. 220, 100–420), üstünde sabit pirinç başlık kutusu (68×28). `ozellik.kanal` (vars. 1), `ozellik.yol` (vars. h: kayma uzaklığı).
- `x,y` = KAPALI tahtanın ortası; başlık tahtanın hemen ÜSTÜNDE (y−h/2−28 … y−h/2). Yere oturan kapı: `y: 1000 − h/2` (h 220 → 890). Kanal açılınca tahta 0,9 sn'de yukarı kayıp başlığa girer (içeri girince görünmez), altındaki yol TAMAMEN boşalır (top r ≤ 44, balon, araba geçer). Bir kez açılınca açık kalır.
- Kapıyı raf üstüne de koyabilirsin (`y = raf üstü − h/2`). Tavana yakın kapıda başlık sahne dışına çıkabilir (zararsız), ama başlığın altındaki boşluk 0 olmasın.
- Sınır: kapı yalnız yukarı kayar; yan duvar/ayrı çerçeve yok (kapının iki yanı açık, top kapıyı yanlayıp geçmesin diye yanına raf/duvar koy).

**isinlayici** (sihirli tüp; tepsi: evet, `donebilir:true`: dokununca `ayna` çevrilir; boy 140×100) — kısa bakır tüp, 70 birim derin, iç genişlik 100, ARKASI KAPALI, ağzı mor-mavi parıldar. `ozellik.cift` (vars. 1): aynı `cift` numaralı iki tüp birbirine ışınlar (3+ tüp aynı çifttense sırayla halka olur). Ayrıca `aci`/`ayna` ağzın yönünü verir.
- `x,y` = AĞIZ ORTASI (tüp bu noktadan geriye 70+14 birim uzanır). Ağzın baktığı yön (`aci*ayna` radyan): `0` → YUKARI, `1.5708` → SAĞA, `3.1416` → AŞAĞI, `-1.5708` → SOLA (ayna −1 ile sağ/sol yer değiştirir; `aci:0`'da ayna etkisizdir).
  Örnek: `{ tip:'isinlayici', x:500, y:700, aci:0, ozellik:{ cift:1 } }` ağzı (500,700)'de yukarı bakar, tüp y 700…784 arası.
- Çalışma: top/balon/araba/kutu/domino'nun GÖVDE ORTASI ağız düzlemini geçip tüpün içine (iç 56 birim) girince öteki ağzın baktığı yönde, aynı hızla (en az 4 birim/adım ≈ 240 birim/sn; daha yavaş giren de 4'le çıkar) çıkar. Çıkışın hedefi: öteki ağzın ortası + baktığı yön × (cismin yarı boyu + 6). İki yönde de çalışır. Aynı cisim 0,6 sn tekrar ışınlanmaz (sonsuz döngü yok). Sarkaç, çark, kaldıraç, kova ışınlanmaz. Araba bütün parçalarıyla (tekerlekler) birlikte taşınır; açısı korunur.
- Hız yönü çıkış ağzının yönüdür (giriş açısı ne olursa olsun); gelen hızın BÜYÜKLÜĞÜ korunur. Yatay ağızlar için: yuvarlanan top/araba girebilsin diye ağız ekseni raf/zemin üstünden `top: r`, `araba: ~50` yukarıda olsun (alt iç yüzey = zemin: ağız y = zemin − 50 civarı araba için, top için zemin − 32 yeterli); yoksa alt duvarın 14'lük kenarı topu durdurur.
- Dik ağız (yukarı bakan) için topun düşeceği x ağız ortasının ±45 birimi içinde olsun (iç genişlik 100, top r 32). Tüp zemine oturacaksa y = zemin − 84 (arka duvar zeminde).
- Denenen yönler: aşağı→sağ, aşağı→sol, yatay→yukarı ve ters, balon yukarı→sağ, araba yatay→yatay. Çıkış hızı giriş hızına eşit (14,6→14,7; 12,7→12,8).

**ampul** (HEDEF: tepsi YOK, boy 100×140, `hedef:true`) — büyük eski usul ampul (cam r=42, tel spiral). `x,y` = CAMIN ortası; varsayılan boyun+taban altta: yere oturması için `y: 908`. `ozellik.asili:true` → boyun üstte, tavandan tel iner (cam `y ≥ ~110` olsun).
- Yanma koşulu: (1) bir dinamik gövde cama değer, ya da (2) `ozellik.kanal` açılır (o numaralı düğme basılınca). Bir kez yanınca yanık kalır ve `hedef` sayılır (`hedefHepsi:true` ile birlikte de: öteki hedefler de tamam olunca kazanılır; tek başına `hedefHepsi` yoksa ampul yanınca bölüm hemen biter).
- `ozellik.acar: N` → ampul yanınca N. kanalı AÇAR (ampul → kapı/ampul zinciri). Dikkat: ampul her zaman hedeftir; tetik olarak kullanılan ampullü bölümde `hedefHepsi:true` yaz (yoksa ampul yanınca bölüm biter).
- Işık: yumuşak sıcak halka + kısa ışınlar (yanıp sönme yok).

**Genel** — Kanal mantığı: kanal AÇIK = o kanaldaki bir `dugme` basılmış ya da `acar`'ı o kanal olan bir `ampul` yanmış. Zincir örneği (ampul → kapı): `{tip:'ampul', x:600, y:700, ozellik:{ acar:2 }}` + `{tip:'kapi', x:1000, y:890, ozellik:{ kanal:2 }}` + `{tip:'sepet', …}` + `hedefHepsi:true`.
Test edilenler (canlı sahne): düğme→kapı→top geçti; tüp iki yönde farklı açılarda doğru yönde/hızda; ampul çarpınca (top, kutu), düğme kanalıyla, ampul→kapı; hedefHepsi (ampul+sepet) ancak ikisi bitince kazandı; 5 kez aynı sonuç (1008 adımda aynı özet, ?hiz=3). 1→50 ?oto&hiz=5 zinciri iki parça hâlinde kazandı (hata yok).
Sesler: mevcut `yapis/tik/kaldirac/kavanoz`; adlar `ad_dugme`, `ad_kapi`, `ad_isinlayici`, `ad_ampul` → `…/scratchpad/mucit/istek/parca3.md`.
Test aracı: `…/scratchpad/mucit/p3/` (`h.py` kurulum, `tA2/tB2/tC/tD5.py` senaryolar; `__scene([...])` ile geçici sahne kurar).
