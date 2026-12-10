# Mucit Feza

5 yaşındaki Feza için sıcak bir mucit atölyesinde geçen fizik bulmaca oyunu. Feza tepsideki parçaları
(rampa, domino, yay, tahterevalli, kova…) parmağıyla tezgâha yerleştirir, **Çalıştır**'a basar; zincirleme
makine çalışır ve amaç gerçekleşir: top sepete girer, zil çalar, çiçek sulanır. Okuma gerekmez: her şey resim ve
Türkçe kadın anlatıcının sesiyle. Kaybetmek yok: makine amaca ulaşmazsa "Hoppala!" deyip baştan dener,
birkaç denemeden sonra parçanın gideceği yer hafifçe parlar.

## 20 bölüm
İlk 3 bölümde parçanın gideceği yer başta kısaca gösterilir; 4. bölümden sonra gösterilmez (1–2 başarısız denemeden sonra ipucu çıkar). 11–20 daha zor değil, daha çeşitli: yeni parçalar araba, balon, yürüyen bant ve yıldız kavanozu.
1. **Yuvarlan** – rampa koy, top aşağı yuvarlanıp sepete girsin.
2. **Domino** – dominoları diz, biri ötekini itsin, sonuncusu zili çalsın.
3. **Zıpla** – yayı koy, top sekip sepete ulaşsın.
4. **Tahterevalli** – rampa ve tahterevalli: büyük top düşsün, küçük top zile fırlasın.
5. **Su** – kovayı ve rampayı koy; kova devrilsin, çiçek açsın.
6. **Rüzgâr** – pervane topu üflesin, rampa sepete götürsün.
7. **Huni** – huni uçan topu yakalasın, dominolar zili çalsın.
8. **Sandık** – ağır sandık kaysın, tahterevalliyi bassın, top zile fırlasın.
9. **Zıpla ve Sula** – yay topu kovaya fırlatsın, su çiçeği açtırsın.
10. **Büyük Makine** – pervane, rampa ve yayla: çiçek açsın, zil çalsın, top sepete girsin.
11. **Araba** – arabayı yokuşa koy, aşağı insin, zili çalsın.
12. **Bant** – yürüyen bant topu taşısın, huni kavanoza indirsin.
13. **Balon** – iki rampa: top yuvarlansın, balon zile süzülsün.
14. **İki Yol** – rampa ve huni: iki top iki ayrı yoldan hedefe gitsin.
15. **Merdiven** – eksik basamakları (raf ve bant) koy, top kavanoza insin.
16. **Su Yolu** – sandık ve yay: iki çiçek açsın, zil de çalsın.
17. **Rüzgâr Arabası** – pervane ve bant: araba ve top yola çıksın.
18. **Zil Konseri** – rampa ve yay: üç zil sırayla çalsın.
19. **Balon Postası** – araba, bant ve balon birlikte çalışsın.
20. **Mucit Feza'nın Şaheseri** – büyük final: bant, rampa ve yayla her şey birlikte.

## Nasıl oynanır
- Parçayı aşağıdaki tepsiden parmakla sürükleyip tezgâha bırak; doğru yere yakın bırakınca kendiliğinden oturur.
- Yerleşmiş parçaya dokununca yönü değişir; geri sürükleyince tepsiye döner.
- **Çalıştır** düğmesine bas, makineyi izle. Durdurup yeniden deneyebilirsin.
- iPad'de: Safari › Paylaş › **Ana Ekrana Ekle** — uygulama gibi açılır, internetsiz de çalışır.
- Bilgisayarda: `index.html`'ye çift tıklamak yeter.

## Test bayrakları (adresin sonuna)
| Bayrak | Ne yapar |
|---|---|
| `?sessiz` | hiç ses çalmaz (test ederken her zaman) |
| `&atla` | başlık ekranını atlar |
| `&bolum=N` | N. bölümden başlar |
| `&oto` | parçaları kendisi yerleştirip çözer, sonraki bölüme geçer |
| `&hiz=N` | oyunu N kat hızlı oynatır |
| `&sw0` | internetsiz çalışmayı (service worker) kapatır |

Örnek: `index.html?sessiz&atla&bolum=3&oto`

Fizik: Matter.js 0.20.0 (`lib/`, MIT lisansı). Yayınlamak için `yayinla.command`'a çift tıkla.
