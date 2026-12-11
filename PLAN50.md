# Mucit Feza — 4. TUR: 50 bölüm, yardımsız oyun, alt kenar düzeltmesi (11 Aralık 2026)

Bu sözleşme `SPEC.md`'nin üstüne gelir. Herkes AYNEN uyar. Adları değiştirme, ekleme serbest.
Kendi dosyan dışındakine DOKUNMA (aşağıdaki sahiplik tablosu). Başkasının işine ihtiyacın varsa onu beklemeden
kendi tarafını "varsa kullan, yoksa eskisi gibi" biçiminde yaz.

## Ebeveynin istekleri (özü, kelimesi kelimesine sayılır)
1. **Tablette ilerleme 1 defalık sıfırlansın**: Feza oyunu ilk kez açıyormuş gibi 1. bölümden başlasın.
2. **Bütün yardımlar kalksın** ("oyunu öğrendi, çok kolay oldu, hemen bitirdi"): yuva hayaleti, ipucu parıltısı, ipucu sesi,
   gösteren el, boşta yardım, Çalıştır'a dikkat halkası, tepsi parıltısı, parçayı yuvaya çeken mıknatıs — hepsi gider.
   Yanlış yerleştirse bile **bırak çalıştırsın**, topun nereye nasıl düştüğünü **görsün**.
3. **Alt kenar sorunu**: iPad'de araçlar ve oynat düğmesi ekranın en altında; oradan basmaya/sürüklemeye çalışınca
   iPad'in "ana ekrana dön" kaydırması tetiklenip oyun arkaya atılıyor. Ekranın alt kenarında HİÇBİR dokunulacak şey olmasın.
4. **30 yeni bölüm** → toplam **50**. Bölümler **sırayla açılır** (1 açık; N'yi bitirince N+1 açılır).
5. **50 bölüme uygun menü** (bölüm seçimi).
6. **Grafikler iyileşsin** (atölye, parçalar, efektler, arayüz).

## 1) Tek seferlik sıfırlama (motor)
- `oyun.js` açılışta, ilerleme okunmadan ÖNCE: `localStorage['mucitFezaSifir'] !== '2026-12-11'` ise yalnız `mucitFezaKazanilan`
  (ve varsa oyunun kendi diğer `mucitFeza*` anahtarları) silinir, sonra `mucitFezaSifir = '2026-12-11'` yazılır. `localStorage.clear()` YASAK
  (aynı sitedeki diğer oyunların kayıtları). İkinci açılışta bir şey silinmez. try/catch ile (gizli mod).

## 2) Yardımsız oyun (motor + arayüz)
- Motor: `gosterYuva` her zaman false (bölüm alanı yok sayılır), `ipucuAc`/ipucu hayaleti/ipucu sesi çağrılmaz, `elVeri()` → hep null,
  `yardimGuncelle` çalışmaz (boşta yardım sesi `yardim_*` çalınmaz), `cekilme()` görsel çekme yok.
- **Yapışma**: büyük mıknatıs kalkar. Yalnız çok yakına (≤ **40** sahne birimi) bırakılan parça, yuvanın tam yerine/açısına "tık" diye oturur
  (titrek parmak payı; görünür yardım değil). Bölümün `yapisma` alanı yok sayılır; sabit 40. `?oto` yuvalara tam koyduğu için etkilenmez.
- Tepsiden alınan parçanın ilk açısı/yönü bugünkü gibi (ilk eşleşen yuvanınki) kalır; dokununca yön değiştirme aynen.
- **Başarısızlık**: makine amaca ulaşmazsa top/parçalar hemen geri sarılmaz. Her şey durduktan (ya da süre dolduktan) sonra
  "Hoppala" + sahne olduğu gibi **en az 2,5 sn** görünür kalır (Feza topun nereye düştüğünü görsün), sonra yumuşakça kur'a döner.
  Çalışırken kırmızı sıfırla/durdur düğmesi her an basılabilir (hemen kur'a döner). Hoppala sesi aynen; ipucu sesi YOK.
- `bilgi()` alanları aynı adlarla kalır (`ipucu:false`, `el:false`, `yardim:0` olur); `bolumAyar()` → `{gosterYuva:false, yapisma:40, ipucuSonra:0}`.

## 3) Alt kenar (arayüz, motor yalnız kamera kancası)
- **Kural**: ekranın alt kenarından yukarı **max(safe-area-inset-bottom + 48, 64) CSS pikseli** içinde dokunulan/sürüklenen hiçbir şey yok
  (tepsi yuvaları, Çalıştır, sıfırla, ev, kazanınca çıkan düğmeler, bölüm kartları, sayfa okları). Orası yalnız dekor (tezgâh kenarı, tahta).
- Önerilen düzen (arayüz ajanı karar verir, kuralı bozmadan): **yatayda** tepsi sağdaki dikey şeride taşınır (yukarıdan aşağı parça yuvaları),
  Çalıştır ve sıfırla şeridin orta-üst kısmında; ev düğmesi sol üst; Feza sol şeritte. Sahne alttan tepsiye yaslanmaz, tam yüksekliği kullanır.
  **Dikeyde** tepsi bandı alt kenardan yukarı kaldırılır (altında ≥ 64 px dekor).
- `style.css`: `:root { --alt: env(safe-area-inset-bottom, 0px); --ust: env(safe-area-inset-top, 0px); }` gibi; JS `getComputedStyle` ile okur.
- Kamera kancası (motor yazar, arayüz doldurur): `ARAYUZ.sahneAlani(ew, eh)` → `{x, y, w, h}` (ekran pikseli) varsa sahne bu dikdörtgene
  en-boy oranı korunarak sığdırılır (ortalanır); yoksa bugünkü `kamera()` aynen. `OYUN.kamera()` (kameraDik) aynı alanlarla kalır.
- Tepsiye geri bırakma `ARAYUZ.tepsideMi(x, y)`, tepsi noktası `ARAYUZ.tepsiNoktasi(tip)`, `ARAYUZ.calistirNoktasi()` yeni düzene göre doğru dönmeli
  (motor bunları kullanır).

## 4) Sırayla açılan 50 bölüm (motor + arayüz)
- `OYUN.acikMi(no)` → `no === 1 || kazanilan.indexOf(no - 1) >= 0`. Test bayrağı `?hepsiAcik` (ya da `?atla&bolum=N`, `?oto`) kilidi yok sayar.
  Kilitli bölüme basılırsa açılmaz (kartta kilit küçük sallanır + yumuşak "tık"; ceza yok).
- Başlıktaki oynat düğmesi → bölüm seçimi; seçim ilk çözülmemiş bölümün sayfasında açılır. Kazanınca "sonraki bölüm" düğmesi bir sonrakini açar.
- **FİNAL = son bölüm (50)**. 10, 20, 30, 40 "ara final" (bakır kart, ara kutlama). 50 altın kart, büyük kutlama + `final` sesi.

## 5) Menü (arayüz)
- 50 kart: **5 sayfa × 10 kart** (yatayda 2×5, dikeyde 5×2 ya da 4+…; dokunma ≥ 70 pt), her sayfa bir atölye rafı/pano; büyük pirinç oklar +
  sayfa noktaları; parmakla yana kaydırma da çalışır. Kartta: rakam, bölümün minik resmi (varsa), çözülene altın yıldız, kilitliye kilit,
  sıradaki açık bölüm hafifçe parlar (tek "sıradaki" vurgusu; yardım sayılmaz, menüdür). Yazı yok (rakam hariç).

## 6) Grafik
- `atolye.js` + `efekt.js` (grafik ajanı): daha zengin, sıcak, derinlikli atölye (ışık huzmeleri, gölgeler, raf eşyaları, pencere ışığı, hafif
  toz); efektler daha tatlı (kıvılcım, konfeti, su, yıldız). Önbellek tuvali; titremesiz (`MF.rnd`); hızlı yanıp sönme/sarsıntı YOK.
  Hedef `OYUN.bilgi().kareMs` < 4 ms (1180×820). Hiçbir oyun nesnesini örtme.
- `parcalar.js` (parça ajanı): mevcut parçaların ÇİZİMİ cilalanabilir; **FİZİĞİ DEĞİŞMEZ** (1–20 bölümler buna bağlı: boy, kütle, sürtünme,
  esneklik, kuvvet, gövde şekli aynı kalır).

## 7) Yeni parça tipleri (parça ajanı, `parcalar.js`)
Mevcut 17 tip bozulmaz. Eklenecekler (`PARCA.TIPLER`), hepsi tepsi ve sabit olarak kullanılabilir:
- `boru` — sabit, donebilir: çeyrek daire dirsek (giren topu 90° çevirip öbür ağızdan çıkarır). `ozellik.r` (yarıçap, vars. 150). Bakır boru çizimi.
- `sarkac` — sabit pim + ipe asılı ağır demir top (dinamik, `Matter.Constraint`). Bir şey çarpınca ya da `ozellik.bas` açısından bırakılınca sallanır,
  önündekini vurur. `ozellik.ip` (ip boyu, vars. 260), `ozellik.bas` (radyan, vars. 0 = asılı durur).
- `cark` — sabit mil etrafında serbest dönen kanatlı tahta çark (su değirmeni gibi; 6 kanat). Üstüne düşen top/su çarkı döndürür; dönen
  kanat yanındaki şeyi iter. `ozellik.r` (vars. 110).
Her yeni tip için `boy`, `ikon`, sesler (`SES.cal` mevcut adlarla), `ad_<tip>` anlatıcı cümlesi isteği (bkz. 9). Parça ajanı bitince
`src/parca_ornek.html` GEREKMEZ; bunun yerine kısa bir deneme bölümü dosyası YAZMA — kendi testini `?atla&bolum=…` yerine
`OYUN.yerlestir(tip, x, y, ayna, aci)` ile canlı sahnede yap.

## 8) 30 yeni bölüm (bölüm ajanları)
| Dosya | Bölümler | Ajan | Parçalar |
|---|---|---|---|
| `src/bolumler9.js`  | 21–25 | bolum21 | mevcut 17 tip |
| `src/bolumler10.js` | 26–30 (30 ara final) | bolum26 | mevcut 17 tip |
| `src/bolumler11.js` | 31–35 | bolum31 | mevcut 17 tip |
| `src/bolumler12.js` | 36–40 (40 ara final) | bolum36 | + `boru`, `sarkac`, `cark` |
| `src/bolumler13.js` | 41–45 | bolum41 | + yeni tipler |
| `src/bolumler14.js` | 46–50 (50 BÜYÜK FİNAL) | bolum46 | + yeni tipler |
- Biçim SPEC'teki gibi: `window.BOLUMLER.push({...})`; `gosterYuva:false`, `yapisma` ve `ipucuSonra` YAZMA (motor yok sayar).
  `sesler: { giris: 'b21_giris', bitis: 'b21_bitis' }` (ipucu/ogret YOK).
- **Zorluk (ebeveyn: "çok kolay oldu")**: 1–20'den belirgin zor ama 5 yaşında, okuma bilmeyen, oyunu öğrenmiş bir çocuk için ÇÖZÜLEBİLİR.
  21–30: 2–3 parça; 31–40: 3 parça + tepside **1 şaşırtmaca** (gereksiz parça); 41–50: 3–4 parça + 1 şaşırtmaca; 50 büyük final 4–5 parça.
  Parçanın gideceği yer sahnede GÖZLE anlaşılabilir olmalı (kopuk yol, boş askı, yerde takoz, boşluk) ama hayalet/ok/ışık YOK.
  Tek doğru yer için piksel avı yok: ≤40 yapışma payı + çözümün kendisi biraz toleranslı olsun (yuvadan ±25 birim kayık konunca da çoğu zaman çözülsün).
- **Yanlış yerleşimde çözülmemeli**: parçasız çalıştırınca, parçalar tepsi yakınına/rastgele konunca kazanılmaz.
- **Çeşitlilik**: her bölüm öncekilerden (1–20 dahil) belirgin farklı sahne/zincir/hedef sırası; aynı fikri tekrarlama. Konu ve `ad` (Türkçe, kısa).
- Sahne 1600×1000; sol alt köşe (x<270, y>690) Feza'nın yeri boş. Hedefler: `sepet`, `zil`, `cicek`, `yildiz_kavanoz`; `hedefHepsi:true` çok hedefli.
- **Determinizm**: `?atla&bolum=N&oto` tek başına VE önceki bölümden gelince çözülmeli; rastgelelik `p.id`'ye bağlanmaz.
- **Test (zorunlu, her bölüm)**: (a) `?atla&bolum=N&oto&hiz=3` ilk denemede kazanır (`bilgi().kazanilan` N içerir, `otoAtlanan` boş);
  (b) `&bolum=N-1&oto` zincirinden gelince de; (c) parçasız `OYUN.calistir()` → kazanmaz; (d) yuvalardan ±25 birim kayık
  `OYUN.yerlestir` ile konunca (en az 3 farklı kaydırma) çoğu kazanır; (e) `MF.hatalar` boş; (f) ekran resmi bak: üst üste binen, ekran dışına
  taşan, okunaksız şey yok. Sonuçları raporla.
- Sesler: her bölüm için `giris` (ne yapacağını resimsiz anlatan 1 kısa cümle, ipucu VERMEZ: "Topu yıldız kavanozuna ulaştırabilir misin?") ve `bitis`
  (sevinç). Satırları `…/scratchpad/mucit/istek/<ajan>.md` dosyasına `→ ses: b21_giris = "…"` biçiminde yaz. "Aa/Oo" yok; kısaltmaya benzeyen sözcük yok.
  mp3 üretmeyi koordinatör yapar (sen gen_voice ÇALIŞTIRMA).

## 9) Sesler (koordinatör, en sonda)
- `gen_voice.py`: yeni tipler için `ad_boru` ("Boru!"), `ad_sarkac` ("Sarkaç!"), `ad_cark` ("Su çarkı!") ve b21–b50 cümleleri
  (`MF_ISTEKLER` ile istek dosyaları). Yardım sesleri dosyada kalabilir, çağrılmaz.

## Sahiplik (yalnız kendi dosyana yaz)
| Ajan | Dosyalar |
|---|---|
| motor | `src/oyun.js`, `src/ortak.js` |
| arayuz | `src/arayuz.js`, `style.css`, `src/feza.js` (yalnız yer) |
| grafik | `src/atolye.js`, `src/efekt.js` |
| parca | `src/parcalar.js`, `src/ses.js` (yalnız yeni tip efekt sesleri) |
| bolum21…bolum46 | kendi `src/bolumlerN.js` dosyası + `istek/<ajan>.md` |
| koord (en son) | `index.html`, `sw.js`, `gen_voice.py`, `sesler/`, `SPEC.md`, `CLAUDE.md`/`AGENTS.md`, `README.md`, `ekran/` |
`index.html`'de `bolumler9.js`…`bolumler14.js` satırları ve boş dosyalar HAZIR (Opus koydu).

## Test aracı (herkes)
- `C:\Users\gktgk\AppData\Local\Temp\claude\bcbb18b75291b379\023091a0-ddeb-40f4-93c0-92dd0f71414e\scratchpad\mucit\mlib.py` —
  görünmez GPU tarayıcı (aynı anda en çok 3; kilit kendisi bekler). `with Tarayici('?atla&bolum=21&oto&hiz=3', kim='bolum21') as b:` …
  `bilgi(b)`, `b.ev(js)`, `foto(b, ad)` (→ `mucit/ss/`), `b.dokun(x, y)`, `b.logs`. Dikey: `w=820, h=1180`.
  `with` bloğunu KISA tut (≤ 3 dk); kendi başına msedge açma; başka tarayıcı açma.
- **İlerleme panosu (zorunlu)**: işin her ~%10'unda `ilerleme('<ajan>', yuzde, 'şu an ne yapıyorum')` (mlib içinde) çağır
  (ör. `python -c "import sys; sys.path.insert(0, r'…\mucit'); from mlib import ilerleme; ilerleme('bolum21', 40, '23. bölüm deneniyor')"`).
  Bitince 100.
- Oyun açılmıyorsa başka ajan o an dosyasını düzenliyor olabilir: 20–30 sn bekleyip yeniden dene; başkasının dosyasını "düzeltme".

## Yeni tiplerin kullanım notu (parca ajanı yazdı, bölüm ajanları okur)
Üç yeni tip hazır ve CANLI SAHNEDE denendi (`parcalar.js`): `boru`, `sarkac`, `cark`. Üçü de tepsiye konabilir ve sabit olabilir.
**Önemli:** tepsiden alınan parçanın `ozellik`'i HEP boştur (motor yalnız ilk yuvanın `aci`/`ayna`'sını verir) → tepside hep varsayılan boy/ayar.
`ozellik` yalnız `sabit` parçalarda kullanılabilir. Yuvaya `aci`/`ayna` yaz; `ozellik` yazma.

**boru** — sabit bakır dirsek, topu 90° çevirir. Varsayılan (`aci:0, ayna:1`): top ÜSTTEN girer (aşağı akarken), SAĞDAN çıkar.
- `x,y` = 258×258'lik kutunun ORTASI (`ozellik.r`=150 orta çizgi yarıçapı, `ozellik.ic`=84 iç boşluk; top r ≤ 40 geçer). Ayna çevirince boru yerinde kalır.
- Varsayılanda **giriş ağzı** (ağzın orta noktası, yukarı bakar): `(x−71, y−129)`; top bu x'e (±20) yukarıdan düşmeli. **Çıkış ağzı** (sağa bakar): `(x+129, y+71)`.
- `ayna:-1`: giriş `(x+71, y−129)` (üstten), çıkış `(x−129, y+71)` SOLA doğru. `aci`: önce ayna, sonra `aci*ayna` kadar bütün boru döner (ör. `aci:1.5708` → giriş sağ tarafta sola bakar, çıkış aşağı).
  10 yönün (aci 0, ±π/2, π, 0.5 × ayna ±1) hepsi denendi: top girip beklenen yönden çıkıyor. Dokununca ayna çevrilir (`donebilir`).
- Çıkış hızı düşme yüksekliğine bağlı: girişin üstünde ≥ ~150 birim düşüş/yuvarlanma olsun (yoksa top dirsekte yavaşça yuvarlanır). Çıkışın 50 birim ötesinde boru biter, top oradan fırlar/düşer.
- Örnek sabit satır: `{ tip: 'boru', x: 700, y: 600, aci: 0, ayna: 1 }` → giriş (629,471), çıkış (829,671).  Yuva: `{ tip:'boru', x:700, y:600, aci:0, ayna:1 }`.

**sarkac** — `x,y` = ASKI NOKTASI (pim); ipe asılı demir top (r 36, ağır) pimden `ozellik.ip` (260) aşağıda durur: top `(x, y+260)` merkezde. Bir şey çarpınca sallanır (periyot ≈ 3 sn), alçak vuruşta dominoyu/topu devirir.
- `ozellik.bas` (radyan, dikeyden; sağa +, `ayna:-1` ile sola): top orada bekler, Çalıştır'a basınca BIRAKILIP sallanır. Sabit parçada kullan; bas=0.8 ile 260 ip: top `(x+187, y+181)`'de başlar, en altta `(x, y+260)`, sonra karşı tarafa geçer (alt noktada hız ≈ 400 birim/sn).
- Tepsiden gelen sarkaçta `bas` yok → asılı durur, ancak çarpılınca sallanır (`donebilir:false`; tepsiden gelende ayna anlamsız). İp, pim yere çok yakınsa topun zemine değmemesi için otomatik kısalır.
- Hedef boy 150×150 (pim çevresi) + topu da tutulur. Çarpma yarıçapı 36: önündeki domino/top aynı yükseklikte olmalı. Örnek: `{ tip:'sarkac', x:900, y:560, ayna:1, ozellik:{ bas:0.8 } }` (sol altta raf `y:880`, dominolar `y:814`, `x:630–770` devrildi).
- Salınım ~8 sn sürer; uzun salınan sarkaç "durdu" sayılmayı geciktirir (süre dolunca yine Hoppala olur).

**cark** — `x,y` = MİL merkezi; 6 kanatlı tahta su çarkı, kanat uzunluğu `ozellik.r` (110, kutu 240×240). Serbest döner (sürtünme düşük, dönme hızı sınırlı).
- Üstüne düşen top (ya da su damlası) çarkı döndürür, top kanatta taşınıp çarkın öbür yanında düşer; dönen kanat yanındaki domino/topu iter. Kanatlar 0.18 rad (+`aci`) kayık başlar (tam dengede kalmasın); top hangi yana düşerse o yana döner.
- Çarkın hemen altına/yanına ~15 birim payla eşya koyma (kanat uçları `r` yarıçapında süpürür). Örnek: top x=712'den `cark(700,600)` üstüne düşünce çark ~1,5 sn'de 100°+ döner, top sağa inip raftaki dominoyu devirir.
- Örnek sabit satır: `{ tip: 'cark', x: 700, y: 600 }` (ayna/aci gerekmez; `donebilir:false`).

**Genel:** üçünün sesi mevcut efektlerdir (`tik`/`carp`/`domino`); `ad_boru`, `ad_sarkac`, `ad_cark` anlatıcı cümleleri koordinatörde. Tepsi simgeleri hazır. Canlı denemede kullanılan sabit parça ekleme:
`var p={id:900,tip:'boru',x:500,y:500,aci:0,ayna:1,sabit:true,ozellik:{},govdeler:[],kisitlar:[],durum:{},yuva:null}; OYUN.parcalar().push(p); PARCA.TIPLER.boru.olustur(p, OYUN.motor().world);`
