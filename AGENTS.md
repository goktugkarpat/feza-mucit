# Mucit Feza (`feza-mucit`) — çalışma notları (AGENTS.md ile aynı)

`../CLAUDE.md` (bütün Feza oyunlarının kuralları: PWA + internetsiz, dokunmatik, Türkçe kadın anlatıcı `tr-TR-EmelNeural`,
`file://` ile çalışır, test `?sessiz`, GitHub'a yalnız ebeveyn "gönder" deyince) BAĞLAYICIDIR.
Modül sözleşmesi, adlar ve imzalar: **`SPEC.md`** (önce onu oku; adları değiştirme, ekleme serbest).

## Ebeveynin isteği (özü)
"Çılgın makine" fikri, adı **Mucit Feza**. Serbest mod yok. Mekân sıcak, gerçek bir mucit atölyesi (bal rengi ahşap tezgâh,
asılı aletler, vidalı kavanozlar, dişliler, sıcak lambalar, pencereden gün ışığı) — bulut/masal diyarı değil. Matter.js ile 2D.
Az ama CİLALI bölüm. Feza yalnız onaylı 3B modelden çıkarılmış resimlerle görünür (`../feza-kayip-isiklar`, salt okunur); elle Feza çizme.

## Oyuncu için kurallar
Yazı yok (başlık "MUCİT FEZA" ve rakamlar hariç). Kaybetmek/ceza yok; korkutucu şey, böcek, ekran sarsıntısı, vuruşta donma,
hızlı yanıp sönme yok. Dokunma alanları ≥ 70 pt, sürükle-bırak cömert (yuvaya 40 birimden yakın → "tık" diye oturur; başka yardım yok). Yatay öncelikli, dikeyde bozulmasın.
Çizimde her karede rastgele sayı kullanma (`MF.rnd(tohum)`), ağır şeyleri önbellek tuvaline çiz. Hedef: iPad'de 60 fps, `OYUN.bilgi().kareMs` < 4 ms.

## Dosyalar ve sahipleri
| Dosya | İçerik |
|---|---|
| `index.html`, `src/ortak.js`, `SPEC.md`, `sw.js`, `manifest.webmanifest` | çatı, ortak yardımcılar (`MF`, `OLAY`), internetsiz çalışma |
| `src/oyun.js` | döngü, kamera, Matter motoru, sürükle-bırak, Çalıştır/Hoppala/kazanma, `?oto` |
| `src/parcalar.js` | parça tipleri (`PARCA.TIPLER`, 20 tip; yeni: `boru`, `sarkac`, `cark`): fizik + çizim + tepsi ikonu |
| `src/bolumler.js` … `bolumler14.js` | 50 bölüm (1–5, 6–8, 9–10, 11–12, 13–14, 15–16, 17–18, 19–20, 21–25, 26–30, 31–35, 36–40, 41–45, 46–50; `BOLUMLER.push`): sabit parçalar, tepsi, çözüm yuvaları, sesler (1–20 eski alanlar yok sayılır: yardım kalktı) |
| `src/atolye.js` | atölye arka planı ve ön plan ışığı (`ATOLYE`) |
| `src/arayuz.js`, `style.css` | tepsi, düğmeler, başlık/bölüm seçimi, kazanma ekranı (`ARAYUZ`) |
| `src/efekt.js` | toz, kıvılcım, konfeti, su, yıldız (`EFEKT`) |
| `src/ses.js`, `gen_voice.py`, `sesler/*.mp3` | efekt sentezi + anlatıcı kayıtları (`SES`) |
| `src/feza.js`, `resim/feza_*.png` | Feza'nın pozları (`FEZA`) |
| `lib/matter.min.js` | Matter.js 0.20.0 (global `Matter`, ES module değil) |
| `icons/`, `README.md`, `yayinla.command` | simgeler (180/192/512), tanıtım, yayınlama |

## Test
Her zaman görünmez tarayıcı + sessiz: `index.html?sessiz`. Bayraklar: `&atla` (başlığı atla), `&bolum=N`, `&oto` (kendi çözer),
`&hiz=N`, `&sw0` (service worker kapalı). Durum: `OYUN.bilgi()` → `{durum, bolum, deneme, kazanilan, hatalar, kareMs}`; hatalar `MF.hatalar`'da.
Ayrıca `&hepsiAcik` (kilitleri aç). Örnek: `index.html?sessiz&atla&bolum=1&oto&hiz=4` 50 bölümü sırayla çözmeli; büyük final son bölümdedir (`BOLUMLER.length` = 50); hata listesi boş kalmalı.
Fizikte rastgelelik parça kimliğine (`p.id`, oyunda artan sayaç) BAĞLANMASIN: aynı bölüm tek başına çözülüp önceki bölümden gelince
çözülmeyebiliyor (16'da oldu). Kova damlaları bu yüzden kovanın yerine bağlı (`parcalar.js`). Bölüm değişince hem tek başına hem 1→50 zincirle dene.

## sw.js (internetsiz çalışma)
- Önbellek adı `feza-mucit-v…`; eski önbellekleri silerken YALNIZ `k.startsWith('feza-mucit-') && k !== CACHE` (aynı sitedeki diğer oyunlar silinmesin).
- `index.html` önce ağ, diğer her şey önce önbellek.
- **Dosya eklendiğinde/silindiğinde/değiştiğinde** (yeni `src/*.js`, `sesler/*.mp3`, `resim/*.png`, simge) `sw.js` içindeki dosya listesini ve
  sürüm adını GÜNCELLE; yoksa iPad eski kopyayı gösterir ya da yeni dosya internetsiz açılmaz. Yayından önce son adım budur.

## Yayın
Yalnız ebeveyn "yükle / GitHub'a gönder" deyince: `yayinla.command` (depo `goktugkarpat/feza-mucit`, doğrudan `main`, PR yok).

## Ebeveyn kararları (10 Aralık 2026)
- 20 bölüm (ilk 10'u 10 Aralık'ta, 11–20 aynı gece; hiçbir bölüm 5 yaşına çok zor olmasın: zorluk değil çeşitlilik, yapışma 110–130, ipucu 1–2 denemede); ilk 3'te yer gösterilir, sonrasında gösterilmez (çok kolay oluyordu).
- Düğmeler atölye tarzında (pirinç dişli çerçeve, emaye/ahşap) ve hiçbir oyun nesnesini örtmez: kazanma/tekrar/ileri tepside, madalya sağ şeritte.
- Pano sahnenin tamamını kaplar; atölye dekoru yalnız sahne dışındaki şeritlerde (kamera yatayda sahneyi ekran genişliğinin %76'sına sığdırır).

## Ebeveyn kararları (11 Aralık 2026) — ayrıntı `PLAN50.md`
- **Yardımlar kaldırıldı** ("oyunu öğrendi, çok kolay"): yuva hayaleti, ipucu, el, boşta yardım, mıknatıs yok. Yanlış yerleşimde makine çalışır, Feza topun nereye düştüğünü görür (Hoppala ≥ 2,5 sn sahne kalır).
- **50 bölüm**, sırayla açılır (N'yi bitirince N+1); menü 5 sayfa × 10 kart. 10/20/30/40 ara final, 50 büyük final. Yeni parçalar: boru, sarkaç, su çarkı.
- **Alt kenar kuralı**: iPad'in ana ekrana kaydırması oyunu arkaya atıyor; ekranın altından `max(safe-area-bottom + 48, 64)` px içinde dokunulacak HİÇBİR şey olmasın.
- **Tek seferlik sıfırlama**: belirteç `mucitFezaSifir = '2026-12-11'`; ilk açılışta yalnız `mucitFeza*` kayıtları silinir (Feza baştan başlar). Belirteci değiştirmek yeniden sıfırlar.
- Test bayrağı `?hepsiAcik` bütün kilitleri açar.
- Seslerde `gen_voice.py` yeni edge-tts sürümü ister (`pip install -U edge-tts`; eski sürüm 403 verdi); Windows'ta ffmpeg PATH'te olmalı.
