#!/usr/bin/env python3
"""Mucit Feza – anlatıcı seslerini kaydeder: sesler/<anahtar>.mp3

Gerekenler:  python3 -m pip install edge-tts  (kayıt sırasında internet)  ve ffmpeg
Çalıştır:    python3 gen_voice.py            yalnız yeni/değişen cümleler kaydedilir
             python3 gen_voice.py --liste    yalnız listele (YENİ = henüz kaydedilmemiş); ağ yok
             python3 gen_voice.py --hepsi    hepsini yeniden kaydet

Ses: tr-TR-EmelNeural (doğal Türkçe kadın sesi), baş/son sessizlik ffmpeg ile kırpılır, ses düzeyi eşitlenir.
Cümleler: aşağıdaki GENEL + BOLUM sözlükleri; ayrıca proje dışındaki istekler dosyası varsa oradaki
  `→ ses: b1_giris = "…"` satırları (bolum ajanının yazdıkları) BOLUM'ün üstüne yazar.
Hangi cümlenin kaydedildiği sesler/.metinler.json'da tutulur (metin değişince yeniden kaydedilir).
Kural: "Aa", "Oo" gibi kısaltmaya benzeyen sözcük yok; kısa, sıcak, çocuk diliyle.
"""
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "sesler")
KAYIT = os.path.join(OUT, ".metinler.json")
VOICE = "tr-TR-EmelNeural"
RATE, PITCH = "-8%", "+2Hz"   # biraz yavaş, sıcak

GENEL = {
    "hosgeldin": "Mucit atölyesine hoş geldin Feza!",
    "calistir_1": "Haydi bakalım, makineyi çalıştıralım!",
    "calistir_2": "Makine çalışıyor. Bak bak!",
    "hoppala_1": "Hoppala! Bir daha deneyelim.",
    "hoppala_2": "Hoppala! Olsun, yine deneriz.",
    "hoppala_3": "Hoppala! Biraz değiştirip tekrar deneyelim mi?",
    "ovgu_1": "Aferin Feza!",
    "ovgu_2": "Harika bir makine yaptın!",
    "ovgu_3": "Sen gerçek bir mucitsin!",
    "ovgu_4": "Vay, ne güzel çalıştı!",
    "ovgu_5": "Süpersin, küçük mucit!",
    "ad_rampa": "Rampa!",
    "ad_domino": "Domino!",
    "ad_yay": "Zıplayan yay!",
    "ad_kaldirac": "Tahterevalli!",   # bölüm cümleleri de "tahterevalli" diyor: Feza aynı adı duysun
    "ad_top": "Top!",
    "ad_raf": "Tahta raf!",
    "ad_kova": "Kova!",
    "ad_pervane": "Pervane!",
    "ad_huni": "Huni!",
    "ad_kutu": "Sandık!",   # tip adı kutu; Feza'ya "sandık" denir
    "ad_araba": "Araba!",
    "ad_balon": "Balon!",
    "ad_bant": "Yürüyen bant!",
    "ad_boru": "Boru!",
    "ad_sarkac": "Sarkaç!",
    "ad_cark": "Su çarkı!",
    "ad_miknatis": "Mıknatıs!",
    "ad_firlatici": "Fırlatıcı!",
    "ad_asansor": "Asansör!",
    "ad_dugme": "Düğme!",
    "ad_kapi": "Kapı!",
    "ad_isinlayici": "Sihirli tüp!",
    "ad_ampul": "Ampul!",
    "final": "Bütün makineleri sen çalıştırdın! Atölyenin en büyük mucidi sensin Feza!",
}

# bölüm cümleleri (bolum ajanının istekleri; istekler dosyası varsa oradan güncellenir)
BOLUM = {
    "b1_giris": "Top sepete gitmek istiyor. Ona bir rampa koyar mısın?",
    "b1_ogret": "Top aşağı yuvarlanır, çünkü her şey aşağı düşer!",
    "b1_ipucu": "Rampayı boşluğun üstüne koy. Parlayan yere bak!",
    "b1_bitis": "Top rampadan yuvarlandı, sepete girdi!",
    "b2_giris": "Zili çaldırmak için dominoları sıraya diz!",
    "b2_ogret": "Bir domino ötekini iter, hepsi sırayla devrilir!",
    "b2_ipucu": "Dominoları yan yana, zile doğru diz.",
    "b2_bitis": "Dın dın! Dominolar zili çaldı!",
    "b3_giris": "Top yukarıdaki sepete nasıl çıkar? Bir yay dene!",
    "b3_ogret": "Top yaya çarpınca geri sıçrar, yukarı zıplar!",
    "b3_ipucu": "Yayı topun düştüğü yere koy.",
    "b3_bitis": "Hop! Top zıpladı, sepete girdi!",
    "b4_giris": "Küçük top zile uçmak istiyor. Tahterevalliyi kur!",
    "b4_ogret": "Bir uca bastırınca öbür uç yukarı kalkar!",
    "b4_ipucu": "Tahterevalliyi büyük topun altına koy.",
    "b4_bitis": "Fırladı! Zil çaldı!",
    "b5_giris": "Çiçek susamış! Kovayı rafa koy, top kovayı devirsin.",
    "b5_ogret": "Kova devrilince su aşağı akar!",
    "b5_ipucu": "Kovayı rafa, rampayı boşluğa koy. Parlayan yerlere bak!",
    "b5_bitis": "Çiçek suyu içti ve açtı!",
    # 21-50 (4. tur; yardımsız, yalnız giris/bitis)
    "b21_giris": "Arabayı dominolara çarptırıp zili çaldırabilir misin?",
    "b21_bitis": "Harika! Dominolar tek tek devrildi, zil çaldı!",
    "b22_giris": "Topu sepete ulaştırabilir misin?",
    "b22_bitis": "Çok güzel! Top sepete düştü!",
    "b23_giris": "Balonla suyu çiçeğe ulaştırabilir misin?",
    "b23_bitis": "Süper! Çiçek su içti ve açıldı!",
    "b24_giris": "Topu yıldız kavanozuna ulaştırabilir misin?",
    "b24_bitis": "Yıldızlar ışıl ışıl yandı!",
    "b25_giris": "Sandığı fırlatıp zili çaldırabilir misin?",
    "b25_bitis": "Vay canına! Sandık uçtu, zil çaldı!",
    "b26_giris": "Balon yukarı süzülüyor. Onu yıldız kavanozuna ulaştırabilir misin?",
    "b26_bitis": "Harika! Balon yıldız kavanozuna uçtu.",
    "b27_giris": "Top zili çaldırabilir mi? Hadi dene.",
    "b27_bitis": "Çın çın! Zil çaldı.",
    "b28_giris": "Dominolar devrilince zil çalabilir mi? Dene bakalım.",
    "b28_bitis": "Bütün dominolar devrildi ve zil çaldı!",
    "b29_giris": "İki çiçek de çok susamış. Onlara su verebilir misin?",
    "b29_bitis": "Çiçekler suyunu içti ve açtı!",
    "b30_giris": "Büyük makine hazır. Zil, çiçek ve yıldız kavanozu hep birlikte çalışabilir mi?",
    "b30_bitis": "Süper mucit! Büyük makine bütün işleri yaptı.",
    "b31_giris": "Top yukarıdan aşağı zikzak yaparak inecek. Onu sepete ulaştırabilir misin?",
    "b31_bitis": "Harika! Top sepete girdi!",
    "b32_giris": "Çiçek çok susamış. Ona su ulaştırabilir misin?",
    "b32_bitis": "Çiçek açtı! Ne güzel!",
    "b33_giris": "Yıldız kavanozunu ışıldatıp zili çaldırabilir misin?",
    "b33_bitis": "Kavanoz parladı, zil çaldı! Süper!",
    "b34_giris": "Top rafta duruyor. Onu sepete ulaştırabilir misin?",
    "b34_bitis": "Bravo! Top sepete düştü!",
    "b35_giris": "Üç tane zil var. Hepsini çaldırabilir misin?",
    "b35_bitis": "Üç zil de çaldı! Müthiş!",
    "b36_giris": "Topu sepete götürebilir misin?",
    "b36_bitis": "Çok güzel! Top boruda döndü ve sepete girdi!",
    "b37_giris": "Demir topla zili çaldırabilir misin?",
    "b37_bitis": "Harika! Demir top sallandı, zil çaldı!",
    "b38_giris": "Topu çukurdan geçirip sepete ulaştırabilir misin?",
    "b38_bitis": "Süper! Su çarkı topu karşıya taşıdı!",
    "b39_giris": "Çiçeğe su ulaştırabilir misin?",
    "b39_bitis": "Çok güzel! Su boruda aktı, çiçek açıldı!",
    "b40_giris": "Topu sepete, suyu da çiçeğe ulaştırabilir misin?",
    "b40_bitis": "Müthiş! Atölyedeki iki makine de çalıştı!",
    "b41_giris": "Topu sepete ulaştırabilir misin?",
    "b41_bitis": "Harika! Top boruların içinden geçip sepete girdi!",
    "b42_giris": "Zili çaldırabilir misin?",
    "b42_bitis": "Çın çın! Sarkaç dominoları devirdi, zil çaldı!",
    "b43_giris": "Topu yıldız kavanozuna ulaştırabilir misin?",
    "b43_bitis": "Bravo! Çark topu aşağı taşıdı, yıldızlar parladı!",
    "b44_giris": "Balonla zili çaldırıp topu sepete ulaştırabilir misin?",
    "b44_bitis": "Çok güzel! Balon zili çaldı, top da sepete girdi!",
    "b45_giris": "Çiçeği sulayabilir misin?",
    "b45_bitis": "Yaşasın! Sarkaçlar kovayı devirdi, çiçek su içti!",
    "b46_giris": "Topu sepete ulaştırabilir misin?",
    "b46_bitis": "Harika! Bakır boru topu doğru yere taşıdı.",
    "b47_giris": "Topu zile ulaştırabilir misin?",
    "b47_bitis": "Çok güzel! Zil çaldı.",
    "b48_giris": "Su çiçeğe ulaşabilir mi?",
    "b48_bitis": "Yaşasın! Çiçek açtı.",
    "b49_giris": "Balonu yıldız kavanozuna götürebilir misin?",
    "b49_bitis": "Süper! Balon yıldızlara ulaştı.",
    "b50_giris": "Üç makineyi birlikte çalıştırabilir misin?",
    "b50_bitis": "Bravo Mucit Feza! En büyük makineyi sen yaptın!",
    # 51-100 (5. tur; yalnız giris/bitis)
    "b51_bitis": "Yaşasın! Top sepete girdi, balon yıldız kavanozuna uçtu!",
    "b51_giris": "Top aşağı inecek, balon yukarı çıkacak. İkisini de varış yerine ulaştırabilir misin?",
    "b52_bitis": "Harika yolculuk! Top sepete girdi!",
    "b52_giris": "Top uzun bir yolculuğa çıkacak. Onu sepete ulaştırabilir misin?",
    "b53_bitis": "Yaşasın! Top duvarın üstünden uçtu, sepete girdi!",
    "b53_giris": "Duvarın ötesindeki sepeti doldurabilir misin?",
    "b54_bitis": "Çok güzel! Top fırladı, su aktı, çiçek açtı!",
    "b54_giris": "Çiçeği sulayabilir misin?",
    "b55_bitis": "Çın çın! Zil çaldı, top sepete girdi! Harikasın!",
    "b55_giris": "Zili çaldırıp topu sepete ulaştırabilir misin?",
    "b56_bitis": "Yaşasın! İki top da yarışı bitirdi!",
    "b56_giris": "Kırmızı top ile mavi top yarışıyor. İkisini de varış yerine ulaştırabilir misin?",
    "b57_bitis": "Çın çın! Top gitti, geri geldi, zil çaldı!",
    "b57_giris": "Top sağa gidip geri dönecek. Zili çaldırabilir misin?",
    "b58_bitis": "Bravo! Araba koştu, balon uçtu, çiçek açtı!",
    "b58_giris": "Çiçeği sulayıp yıldız kavanozunu da ışıldatabilir misin?",
    "b59_bitis": "Harika! Top huniden boruya, borudan sepete gitti!",
    "b59_giris": "Topu sepete ulaştırabilir misin?",
    "b60_bitis": "Muhteşem! Yıldızlar gecesi çok güzel oldu! Sen gerçek bir mucitsin!",
    "b60_giris": "Sepeti, zili, çiçeği ve yıldız kavanozunu birlikte çalıştırabilir misin?",
    "b61_bitis": "Yaşasın! Mıknatıs topu çekti, top sepete girdi!",
    "b61_giris": "Demir top yolunu şaşırmış. Onu sepete ulaştırabilir misin?",
    "b62_bitis": "Bravo! Demir top sepete, tahta top zile gitti!",
    "b62_giris": "İki top yola çıktı. Zili çaldırıp sepeti de doldurabilir misin?",
    "b63_bitis": "Hop! Top havada uçtu, sepete düştü!",
    "b63_giris": "Top çok uzağa gidecek. Onu sepete ulaştırabilir misin?",
    "b64_bitis": "Çın çın! Zil çaldı, top sepete girdi!",
    "b64_giris": "Topu zile çarptırıp sepete düşürebilir misin?",
    "b65_bitis": "Harika! Çiçek suyunu içti, serada her yer güzel!",
    "b65_giris": "Çiçek susamış. Onu sulayabilir misin?",
    "b66_bitis": "Yaşasın! Top yukarı çıktı, rüzgâr da onu sepete üfledi!",
    "b66_giris": "Topu yukarı çıkarıp sepete ulaştırabilir misin?",
    "b67_bitis": "Harika! Araba yolculuk yaptı, çiçek su içti!",
    "b67_giris": "Arabayı yolculuğa çıkarıp çiçeği sulayabilir misin?",
    "b68_bitis": "Bravo! Düğmeye bastın, kapı açıldı!",
    "b68_giris": "Topu sepete ulaştırabilir misin?",
    "b69_bitis": "Süper! Balon düğmeye bastı, kapı açıldı!",
    "b69_giris": "Kapıyı açıp topu sepete götürebilir misin?",
    "b70_bitis": "Muhteşem! Sera şenliği başladı! Sen gerçek bir mucitsin!",
    "b70_giris": "Sepeti doldurup çiçeği de sulayabilir misin?",
    "b71_bitis": "Harika! Top sihirli tüpe girdi, duvarın ötesinden çıktı!",
    "b71_giris": "Topu sepete ulaştırabilir misin?",
    "b72_bitis": "Bravo! Mıknatıs topu havaya çekti, yay da zili çaldırdı!",
    "b72_giris": "Demir topu zile ulaştırabilir misin?",
    "b73_bitis": "Yaşasın! Bir ampul yandı, ötekisi de ışıldadı!",
    "b73_giris": "İki ampulü de yakabilir misin?",
    "b74_bitis": "Çın çın! Işık yandı, kapı açıldı, araba zili çaldı!",
    "b74_giris": "Ampulü yakıp zili çaldırabilir misin?",
    "b75_bitis": "Muhteşem! Rüzgâr, ışık ve sihirli tüp birlikte çalıştı!",
    "b75_giris": "Ampulü yakıp mavi topu sepete ulaştırabilir misin?",
    "b76_bitis": "Yaşasın! Mavi demir top zile, kırmızı top çiçeğe gitti!",
    "b76_giris": "Kırmızı top ile mavi top yola çıkıyor. İkisini de hedefine ulaştırabilir misin?",
    "b77_bitis": "Vay canına! Top büyülü tüpten girdi, sepetin tepesinde çıktı!",
    "b77_giris": "Top yola çıkıyor. Onu sepete ulaştırabilir misin?",
    "b78_bitis": "Harika! Işıklar sırayla yandı!",
    "b78_giris": "İki top ve iki ampul var. İkisini de yakabilir misin?",
    "b79_bitis": "Yaşasın! Balon uçtu, kapı açıldı, top fırladı, çiçek suya kavuştu!",
    "b79_giris": "Çiçek çok susamış. Onu sulayabilir misin?",
    "b80_bitis": "Muhteşem! Çatı katı gösterisi harika oldu! Sen gerçek bir mucitsin!",
    "b80_giris": "Çatı katında iki top yola çıkıyor. Çiçeği, zili ve sepeti çalıştırabilir misin?",
    "b81_bitis": "Yaşasın! Düğmeye basıldı, kapı açıldı, mavi top sepete girdi!",
    "b81_giris": "İki top var, biri düğmenin yanında. Mavi topu sepete ulaştırabilir misin?",
    "b82_bitis": "Çın çın! Mancınık fırlattı, ampul yandı, zil çaldı!",
    "b82_giris": "Top asansörün üstünde bekliyor. Ampulü yakıp zili çaldırabilir misin?",
    "b83_bitis": "Harika! Top tüpe girdi, öbür tüpten yukarı fırladı ve ampul yandı!",
    "b83_giris": "Top yolculuğa çıkıyor. Onu sihirli tüpten geçirip ampulü yakabilir misin?",
    "b84_bitis": "Bravo! Balon uçtu, düğmeye bastı, mavi top sepete girdi!",
    "b84_giris": "Mavi top kapının arkasında bekliyor. Onu sepete ulaştırabilir misin?",
    "b85_bitis": "Muhteşem! Işık yandı, kapı açıldı, mavi top tüpten geçip sepete düştü!",
    "b85_giris": "Ampulü yakıp mavi topu sepete ulaştırabilir misin?",
    "b86_bitis": "Vay canına! Top bir yerden girdi, başka yerden çıktı!",
    "b86_giris": "Kırmızı top çok uzaklara gitmek istiyor. Onu sepete ulaştırabilir misin?",
    "b87_bitis": "Harika! Kapı açıldı, mavi top sepete gitti!",
    "b87_giris": "Mavi top kapının arkasında bekliyor. Onu sepete ulaştırabilir misin?",
    "b88_bitis": "Bravo! Top yükseldi, su aktı, çiçek açtı!",
    "b88_giris": "Kırmızı top yukarı çıkacak. Çiçeği sulayabilir misin?",
    "b89_bitis": "Muhteşem! Çelik top yıldızlara kadar uçtu!",
    "b89_giris": "Çelik top karşı tarafa gitmek istiyor. Yıldız kavanozunu ışıldatabilir misin?",
    "b90_bitis": "Yaşasın! Kış şenliği başladı! Sen gerçek bir mucitsin!",
    "b90_giris": "Ampulü yakabilir, zili çaldırabilir ve sepeti de doldurabilir misin?",
    "b91_bitis": "Yaşasın! Ampuller sırayla yandı, top sepete girdi!",
    "b91_giris": "Üç top, iki ampul ve bir sepet var. Hepsini sırayla çalıştırabilir misin?",
    "b92_bitis": "Harika! Top sihirli tüpten uçtu, sepete girdi!",
    "b92_giris": "Top sihirli tüpten geçip öbür tarafa gidecek. Sepete ulaştırabilir misin?",
    "b93_bitis": "Çok güzel! Araba düğmeye bastı, çiçek açtı!",
    "b93_giris": "Araba asansörle yukarı çıkacak. Çiçeği sulayabilir misin?",
    "b94_bitis": "Bravo! Mıknatıs topu savurdu, balon yıldızlara uçtu!",
    "b94_giris": "Çelik topu ve balonu yolculuğa çıkarabilir misin?",
    "b95_bitis": "Muhteşem! Ampul yandı, dominolar devrildi, zil çaldı!",
    "b95_giris": "Salınan demir top her şeyi başlatacak. Zili çaldırabilir misin?",
    "b96_bitis": "Harika! Işık yandı, kapı açıldı, çiçek açtı!",
    "b96_giris": "Kırmızı topla ışığı yakıp kapıyı açabilir misin? Sonra mavi topu da çiçeğe ulaştırabilir misin?",
    "b97_bitis": "Vay! Top yukarı çıktı, ışınlandı ve sepete girdi!",
    "b97_giris": "Asansördeki topu sepete ulaştırabilir misin?",
    "b98_bitis": "Yaşasın! Mıknatıs demir topu çekti, ampul yandı, zil çaldı!",
    "b98_giris": "Kırmızı topla zili çaldırıp demir topla ampulü yakabilir misin?",
    "b99_bitis": "Bravo! Balon düğmeye bastı, kapı açıldı, top uçtu!",
    "b99_giris": "Balonla düğmeye basıp topu sepete uçurabilir misin?",
    "b100_bitis": "Muhteşem! Altın salon ışıl ışıl oldu! Sen en büyük mucitsin!",
    "b100_giris": "Zili, ampulü, yıldız kavanozunu ve sepeti birlikte çalıştırabilir misin?",
}

ISTEKLER = [os.environ.get("MF_ISTEKLER", ""),
            os.path.join(os.environ.get("TEMP", ""), "claude", "bcbb18b75291b379",
                         "c808728c-8171-4e41-a6a7-e871c3d240e2", "scratchpad", "mf", "istekler.md")]

# İstekler dosyasının da üstüne yazılanlar (ör. final cümlesiyle üst üste tekrar olmasın)
# (10. bölüm artık final değil; 'final' cümlesi son bölümden — 20. — sonra söylenir)
SON_SOZ = {
}

# Söyleniş düzeltmeleri (yazım aynı kalır)
PRONOUNCE = [
    (r"\.\.\.", "."),
]


def istekleri_oku():
    for yol in ISTEKLER:
        if yol and os.path.exists(yol):
            with open(yol, encoding="utf-8") as f:
                for satir in f:
                    # aynı anahtar birden çok kez yazılırsa SON satır geçerli; "→ ses: (not) b5_x = …" biçimi de olur
                    m = re.match(r'\s*[-*]?\s*→\s*ses:\s*(?:\([^)]*\)\s*)?([a-z0-9_]+)\s*=\s*["“](.+)["”]\s*\.?\s*$', satir)
                    if m:
                        BOLUM[m.group(1)] = m.group(2)
            break
    BOLUM.update(SON_SOZ)


def spoken(text):
    for pat, rep in PRONOUNCE:
        text = re.sub(pat, rep, text)
    return text


FFMPEG = shutil.which("ffmpeg") or ("/opt/homebrew/bin/ffmpeg" if os.path.exists("/opt/homebrew/bin/ffmpeg") else None)
# baş ~40 ms, son ~120 ms sessizlik bırak; uzun iç duraklamaları kısalt; çıtırtıya karşı yumuşak giriş; düzey eşitle
TRIM = ("silenceremove=stop_periods=-1:stop_threshold=-40dB:stop_duration=0.1:stop_silence=0.38,"
        "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04:detection=peak,"
        "areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12:detection=peak,"
        "afade=t=in:d=0.03,areverse,afade=t=in:d=0.006,"
        "loudnorm=I=-17:TP=-2:LRA=11")

try:
    import edge_tts
    import edge_tts.communicate as _etc
    # Eski sunucu bazı bölgelerde 403 veriyor; Edge'in yeni sunucusu aynı anahtarla çalışıyor.
    _KEY = "6A5AA1D4EAFF4E9FB37E23D68491D6F4"
    _HOSTS = [_etc.WSS_URL, f"wss://api.msedgeservices.com/tts/cognitiveservices/websocket/v1?Ocp-Apim-Subscription-Key={_KEY}"]
    _host = {"i": 0}

    def _use_host(i):
        _host["i"] = i % len(_HOSTS)
        _etc.WSS_URL = _HOSTS[_host["i"]]
        if _host["i"] == 1:
            _etc.WSS_HEADERS["Ocp-Apim-Subscription-Key"] = _KEY
        else:
            _etc.WSS_HEADERS.pop("Ocp-Apim-Subscription-Key", None)
    _use_host(1)
except ImportError:
    edge_tts = None


async def kaydet(metin, ham):
    son = None
    for deneme in range(4):
        try:
            await edge_tts.Communicate(spoken(metin), VOICE, rate=RATE, pitch=PITCH).save(ham)
            if os.path.getsize(ham) > 1000:
                return
        except Exception as e:  # sunucu değiştir, tekrar dene
            son = e
            _use_host(_host["i"] + 1)
            await asyncio.sleep(1 + deneme)
    raise RuntimeError(f"kayıt olmadı: {son}")


def kirp(ham, hedef):
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", ham, "-af", TRIM,
                    "-ar", "24000", "-ac", "1", "-b:a", "48k", hedef], check=True)


async def main():
    istekleri_oku()
    hepsi = dict(GENEL)
    hepsi.update(BOLUM)
    os.makedirs(OUT, exist_ok=True)
    try:
        with open(KAYIT, encoding="utf-8") as f:
            eski = json.load(f)
    except Exception:
        eski = {}
    yeniden = "--hepsi" in sys.argv
    yapilacak = [k for k, v in hepsi.items()
                 if yeniden or eski.get(k) != v or not os.path.exists(os.path.join(OUT, k + ".mp3"))]
    if "--liste" in sys.argv:
        for k, v in hepsi.items():
            print(("YENİ " if k in yapilacak else "     ") + f"{k:14} {v}")
        return
    if yapilacak and (edge_tts is None or not FFMPEG):
        sys.exit("edge-tts ya da ffmpeg yok: python3 -m pip install edge-tts ; ffmpeg kurun")
    for k in yapilacak:
        ham = os.path.join(OUT, f".{k}.ham.mp3")
        await kaydet(hepsi[k], ham)
        kirp(ham, os.path.join(OUT, k + ".mp3"))
        try:
            os.remove(ham)
        except OSError:
            pass
        eski[k] = hepsi[k]
        with open(KAYIT, "w", encoding="utf-8") as f:
            json.dump(eski, f, ensure_ascii=False, indent=1)
        print(f"kaydedildi  {k:14} {hepsi[k]}")
    print(f"tamam: {len(hepsi)} cümle, {len(yapilacak)} yeni kayıt")


if __name__ == "__main__":
    asyncio.run(main())
