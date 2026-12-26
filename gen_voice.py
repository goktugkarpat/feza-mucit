#!/usr/bin/env python3
"""Mucit Feza – iki kapının bütün anlatıcı sözlerini kaydeder.

YÖNTEM: bilgisayarda çalışan açık model; hiçbir metin internete gitmez. Ses, Dinozor Vadisi ve Meyve Şöleni'ndeki anlatıcının AYNISIDIR.
  Model : openbmb/VoxCPM2 (Apache-2.0)
  Ses   : sesler/.anlatici_ornek.flac — gerçek kimseye ait değil; modele yazılı tarifle ("sıcak, doğal, genç kadın sesi") ürettirildi.
  Seçim : her cümle en çok DENEME kez üretilir; Whisper geri yazar, harfi harfine tutmayan elenir; kalanlardan doğallık puanı (DistillMOS),
          hızı ve perdesi en iyi olan alınır. Hiçbiri tutmazsa cümle KAYDEDİLMEZ, uyarı çıkar.
  Son   : baş/son sessizliği kırpılır, -17 LUFS, tepe en çok -1,5 dB, 24 kHz mono 48k mp3.

SÖZLER:  BIR = 1. kapının genel sözleri, IKI = 2. kapının genel sözleri (aşağıda).
         Bölüm sözlerini kendisi okur (node ile): src/m1–m5.js `soz:{giris,bitis}` → m<no>_giris, m<no>_bitis; iki/m1–m5.js `giris` → n<no>.
ÇIKTI :  1. kapı → sesler/<anahtar>.mp3
         2. kapı → iki/voice.js (açılışta gereken genel sözler), iki/workshopVoice.js (atölye ve oyuncak sözleri), iki/narrator.js (n1–n50); hepsi window.VOICE içinde veri adresi.
         sesler/.metinler.json hangi sözün kaydedildiğini tutar; söz değişince yalnız o yeniden kaydedilir.

Çalıştır:  python gen_voice.py                   yalnız yeni/değişen sözler
           python gen_voice.py --genel           yalnız genel sözlerin yenileri  (--bolum: yalnız bölüm sözleri)
           python gen_voice.py --liste           listele (YENİ = henüz kaydedilmemiş)
           python gen_voice.py --yalniz=raf,iki:map   bunları yeniden kaydet (2. kapının sözleri iki: ile başlar)
           python gen_voice.py --denetle         paketteki SON kayıtları ölç ve yeniden yazdır (--genel / --bolum ile daraltılır)
           python gen_voice.py --paketle         kayıt yapmadan 2. kapının paketlerini yeniden yaz, artık kullanılmayan mp3'leri söyle
Modeller ve Python ortamı (yalnız okunur): DINO_SES ortam değişkeni, yoksa <kullanıcı>/dino-atolye/ses_tts (kurulumu Dinozor Vadisi/gen_voice.py başında).
Denemelerin yazıldığı yer: MUCIT_SES, yoksa <kullanıcı>/oyun-atolye/mucit/ses/ham
Kural: "Aa", "Oo" gibi kısaltmaya benzeyen sözcük, İngilizce sözcük, azarlama yok; söz çözümü söylemez."""
import base64, json, os, re, subprocess, sys
sys.dont_write_bytecode = True
try: sys.stdout.reconfigure(encoding="utf-8")
except Exception: pass

BIR = {
    # --- ortak açılış: iki kapı ve ödül rafı
    "kapi_acilis": "Merhaba Feza! Burada iki kapı var. Hangisini açalım?",
    "kapi_bir": "Zilli, çiçekli makineler! Haydi, içeri girelim.",
    "kapi_iki": "Kırmızı top sepetine gitmek istiyor. Ona yardım edelim!",
    "raf": "İşte ödül rafın! Kazandığın her şey burada.",
    # --- 1. kapı
    "hosgeldin": "Merhaba Feza! Atölyemiz yepyeni makinelerle doldu.",
    "calistir_1": "Hazır mısın? Makine başlıyor!",
    "calistir_2": "Bak, makine çalışmaya başladı!",
    "hoppala_1": "Hoppala! Olsun, parçalar yerinde duruyor.",
    "hoppala_2": "Az kaldı! Bir şeyi değiştirip yine bakalım.",
    "hoppala_3": "Bu sefer olmadı. Sence neyi oynatalım?",
    "ovgu_1": "Bravo Feza!",
    "ovgu_2": "Bu makineyi sen kurdun, harika!",
    "ovgu_3": "Tam bir mucit gibi düşündün!",
    "ovgu_4": "Vay, nasıl da güzel çalıştı!",
    "ovgu_5": "Çok güzel buldun Feza!",
    "final": "Elli makinenin hepsi çalıştı! Bu atölyenin baş mucidi sensin Feza!",
    "yardim_koy": "Aşağıdan bir parça tut, makineye doğru sürükle.",
    "yardim_yer": "Bir parça daha bekliyor. Sence nereye koyalım?",
    "yardim_calistir": "Bütün parçalar hazır! Şimdi yeşil düğmeye dokun.",
    # --- 1. kapının odaları
    "oda_bal": "Burası ayçiçeği odası! Güneş pencereden bize gülümsüyor.",
    "oda_sera": "Seraya geldik! Her yer çiçek dolu.",
    "oda_deniz": "Deniz fenerine geldik! Pencereden deniz görünüyor.",
    "oda_kis": "Kış odasına geldik! Dışarıda lapa lapa kar yağıyor.",
    "oda_gece": "Gece oldu! Yıldızlar pencereden bize bakıyor.",
    "oda_orman": "Orman kulübesine geldik! Ağaçlar ne kadar büyük!",
    "oda_cati": "Çatı katına çıktık! Eski oyuncaklar burada saklanmış.",
    "oda_gar": "Oyuncak tren garına geldik! Trenler yola hazır.",
    "oda_gokyuzu": "Gökyüzüne çıktık! Bulutlar ne kadar yakın!",
    "oda_altin": "Altın odaya geldik! En büyük makineler burada.",
    # --- parça alınınca kısa ad
    "ad_rampa": "Kaydırak gibi bir rampa!",
    "ad_domino": "Tık diye devrilen domino!",
    "ad_yay": "Hop hop, zıplatan yay!",
    "ad_kaldirac": "İnip çıkan tahterevalli!",
    "ad_top": "Yuvarlanan bir top!",
    "ad_raf": "Dümdüz bir tahta!",
    "ad_kova": "Küçük bir kova!",
    "ad_pervane": "Rüzgâr yapan pervane!",
    "ad_huni": "Kocaman ağızlı huni!",
    "ad_kutu": "Tahta bir sandık!",   # tip adı kutu; Feza'ya "sandık" denir
    "ad_araba": "Bak, tekerlekli bir araba!",
    "ad_balon": "Havada uçan balon!",
    "ad_bant": "Bu, yürüyen bant!",
    "ad_boru": "İçi boş bir boru!",
    "ad_sarkac": "Bir o yana, bir bu yana sallanan sarkaç!",
    "ad_cark": "Suyla dönen çark!",
    "ad_miknatis": "Demiri çeken mıknatıs!",
    "ad_firlatici": "Güçlü bir fırlatıcı!",
    "ad_asansor": "Yukarı çıkan asansör!",
    "ad_dugme": "Kocaman bir düğme!",
    "ad_kapi": "Açılıp kapanan kapı!",
    "ad_isinlayici": "Işıl ışıl, sihirli bir tüp!",
    "ad_ampul": "Pırıl pırıl bir ampul!",
}
IKI = {
    # --- açılışta hemen gerekenler (iki/voice.js)
    "cover": "Kırmızı topun atölyesine hoş geldin Feza!",
    "map": "Sıradaki makine hangisi? Dokun, başlayalım!",
    "hint": "Önce bir parça seç, sonra makinede bir yere dokun.",
    "run": "Yeşil düğmeye dokun, kırmızı top yola çıksın!",
    "retry": "Bir parça daha bekliyor. Onu da koyup yine deneyelim!",
    "tryagain": "Top nereden geçti, gördün mü? Bir parçayı biraz oynatalım.",
    "praise1": "Bak, kırmızı top sepetine kavuştu!",
    "praise2": "Yolu sen buldun Feza, bravo!",
    "praise3": "Yaşasın! Top doğruca sepete girdi.",
    "locked": "Burası henüz kapalı. Önce sıradaki makineyi çalıştıralım.",
    # --- kutlama, atölyeler, oyuncaklar (iki/workshopVoice.js)
    "final": "Bu atölyenin bütün makineleri çalışıyor! Haydi kutlayalım!",
    "allDone": "Elli makinenin hepsi çalışıyor! Sen büyük bir mucitsin Feza!",
    "express": "Yıldız Ekspresi geldi! Bütün oyuncaklarını getirmiş. Haydi, trene dokun!",
    "encore": "Şimdi müzik zamanı! Renkli tuşlara dokun, şarkını çal.",
    "page0": "Çılgın makineler! Rampalar, yaylar, rüzgârlar burada.",
    "page1": "Paket atölyesi! Bantlar durmadan yürüyor.",
    "page2": "Ritim bahçesi! Davullar topu zıplatmaya hazır.",
    "page3": "Gökyüzü iskelesi! Asansörler bulutlara çıkıyor.",
    "page4": "Fıskiye bahçesi! Sular havaya fışkırıyor.",
    "page5": "Köpük adası! Köpükler topu uçurmak istiyor.",
    "page6": "Sirk çadırı! Gösteri birazdan başlıyor.",
    "page7": "Dönen köprüler! Bu köprüler topu taşımayı çok seviyor.",
    "page8": "Gezegen salıncağı! Top yıldızların arasında sallanacak.",
    "page9": "Roket şenliği! Bütün roketler uçmaya hazır.",
    "earlyBelt": "Bant hep yürür, üstündeki topu okun gösterdiği yere taşır.",
    "earlyDrum": "Top davula düşünce hop diye havaya zıplar.",
    "earlyLift": "Top asansöre biner, yukarı çıkar, sonra okun yönüne gider.",
    "midJet": "Fıskiyenin suyu topu yukarı fırlatır.",
    "midBubble": "Köpük topu içine alır, yavaş yavaş yukarı taşır.",
    "midCannon": "Bu sirk oyuncağı topu havaya fırlatır!",
    "lateBridge": "Top köprüye konunca köprü döner, topu öbür yana bırakır.",
    "latePlanet": "Gezegen topu yakalar, çevresinde döndürüp fırlatır.",
    "lateRocket": "Top rokete biner, gökyüzüne çıkar, sonra ileri uçar.",
}
ON = "cover map hint run retry tryagain praise1 praise2 praise3 locked".split()   # iki/voice.js; gerisi workshopVoice.js
OKUNUS = [(r"\bFeza\b", "Fezâ")]   # uzatma işareti olmazsa model "Feyza" okuyor
SAYI = {"50": "elli", "100": "yüz", "10": "on", "5": "beş", "4": "dört", "3": "üç", "2": "iki", "1": "bir"}   # Whisper sayıları rakamla yazar
ROOT = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ROOT, "sesler"); KAYIT = os.path.join(OUT, ".metinler.json")
EV = os.path.expanduser("~"); ATOLYE = os.environ.get("DINO_SES") or os.path.join(EV, "dino-atolye", "ses_tts")
HAM = os.environ.get("MUCIT_SES") or os.path.join(EV, "oyun-atolye", "mucit", "ses", "ham")
ORNEK = os.path.join(OUT, ".anlatici_ornek.flac")
ORNEK_METIN = "Merhaba! Bugün seninle birlikte kocaman bir ormana gidiyoruz. Bak bakalım, orada kimler varmış? Hadi, elimi tut, hiç korkma!"
DENEME, YETER, ESIK, COKIYI, LUFS = 12, 2, 3.5, 4.0, -17.0   # ESIK üstü YETER kayıt ya da COKIYI üstü tek kayıt çıkınca durur; puan hızlı okumayı ağır cezalandırır: 5 yaş için hece/sn 5,5 civarı

# Bölüm sözleri: dosyaları olduğu gibi çalıştırır; biri bozuksa ötekiler yine okunur.
OKU_JS = r"""
const fs=require('fs'),p=require('path'),vm=require('vm'),R=process.argv[1],o={},not=[];
const kur=()=>{const w={console:{log(){},warn(){},error(){}},location:{search:''},URLSearchParams,setTimeout(){},Path2D:function(){},Math,JSON};w.window=w;w.globalThis=w;w.global=w;return vm.createContext(w)};
const kos=(w,f,zor)=>{try{vm.runInContext(fs.readFileSync(p.join(R,f),'utf8'),w,{filename:f})}catch(e){not.push(f+': '+e.message)}};
let w=kur();for(let i=1;i<6;i++)kos(w,'src/m'+i+'.js');
for(const b of w.BOLUMLER||[]){if(!b||b.no<1||b.no>50)continue;const s=b.soz||{};if(s.giris)o['m'+b.no+'_giris']=s.giris;if(s.bitis)o['m'+b.no+'_bitis']=s.bitis;}
w=kur();for(const f of 'engine early middle late anchors signals m1 m2 m3 m4 m5'.split(' '))kos(w,'iki/'+f+'.js');
for(let n=1;n<=50;n++){try{const l=w.YENI2[n](w.LEVELS),g=l.soz&&l.soz.giris||l.giris;if(g)o['iki:n'+n]=g;else not.push('2. kapı '+n+': söz yok')}catch(e){not.push('2. kapı '+n+': '+e.message)}}
process.stdout.write(JSON.stringify({o,not}));
"""
def bolum_sozleri():
    try: j = json.loads(subprocess.run(["node", "-e", OKU_JS, ROOT], capture_output=True, check=True).stdout.decode("utf-8"))
    except Exception as e: print("DİKKAT, bölüm sözleri okunamadı:", e); return {}
    for n in j["not"]: print("DİKKAT", n)
    sira = lambda k: (k.startswith("iki:"), int(re.search(r"\d+", k)[0]), k.endswith("bitis"))
    return {k: j["o"][k] for k in sorted(j["o"], key=sira)}
GENEL = {**BIR, **{"iki:" + k: v for k, v in IKI.items()}}
BOLUM = bolum_sozleri()
SOZ = {**GENEL, **BOLUM}


def okunus(t):
    for a, b in OKUNUS: t = re.sub(a, b, t)
    return t
def harfler(s):
    s = re.sub(r"\d+", lambda m: SAYI.get(m[0], m[0]), s)
    s = s.replace("I", "ı").replace("İ", "i").lower().replace("â", "a").replace("î", "i").replace("haydi", "hadi")
    return re.sub(r"[^a-zçğıöşü]", "", s)
def tutar(t, k): return harfler(t) == harfler(SOZ[k])
def dosya(k): return os.path.join(HAM, "son", k.replace(":", "_") + ".mp3") if k.startswith("iki:") else os.path.join(OUT, k + ".mp3")
def oku():
    try: return json.load(open(KAYIT, encoding="utf-8"))
    except Exception: return {}
def yaz(P):
    with open(KAYIT + ".yeni", "w", encoding="utf-8", newline="\n") as f: json.dump({k: P[k] for k in SOZ if k in P} | {k: v for k, v in P.items() if k not in SOZ}, f, ensure_ascii=False, indent=1)
    os.replace(KAYIT + ".yeni", KAYIT)
IKI_DOSYA = ("voice.js", "workshopVoice.js", "narrator.js")
def iki_oku():
    """2. kapının paketlerindeki kayıtlar: {anahtar: base64}"""
    V = {}
    for f in IKI_DOSYA:
        try: V.update(re.findall(r'"(\w+)":"data:audio/mpeg;base64,([^"]+)"', open(os.path.join(ROOT, "iki", f), encoding="utf-8").read()))
        except OSError: pass
    return V
def paketle():
    """2. kapının dosyalarını yazar; yalnız bu programın kaydettiği sözler girer."""
    P, V = oku(), iki_oku(); D = {f: [] for f in IKI_DOSYA}
    for k in SOZ:
        if not k.startswith("iki:") or k not in P: continue
        a = k[4:]
        if os.path.exists(dosya(k)): b = base64.b64encode(open(dosya(k), "rb").read()).decode()
        elif a in V: b = V[a]
        else: continue
        D["narrator.js" if k in BOLUM else "voice.js" if a in ON else "workshopVoice.js"].append(f'"{a}":"data:audio/mpeg;base64,{b}"')
    for f, L in D.items():
        h = os.path.join(ROOT, "iki", f)
        with open(h + ".yeni", "w", encoding="utf-8", newline="\n") as c:
            c.write("/* gen_voice.py yazar; elle değiştirme. */\n" + ("window.VOICE={" if f == "voice.js" else "Object.assign(window.VOICE||={},{") + "\n" + ",\n".join(L) + ("\n};\n" if f == "voice.js" else "\n});\n"))
        os.replace(h + ".yeni", h)
    fazla = [f for f in os.listdir(OUT) if f.endswith(".mp3") and f[:-4] not in SOZ]
    if fazla: print("Artık kullanılmayan kayıtlar (elle sil):", *fazla)
def ff():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()
def kes(x, sr, esik=-42, bas=0.04, son=0.12):
    import numpy as np
    n = int(sr * 0.01); e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2) + 1e-12) for i in range(0, len(x) - n, n)])
    s = np.where(20 * np.log10(e / (e.max() + 1e-9) + 1e-9) > esik)[0]
    return x[max(0, int((s[0] * 0.01 - bas) * sr)):min(len(x), int(((s[-1] + 1) * 0.01 + son) * sr))].copy()
def olc_lufs(x, sr):
    import numpy as np, pyloudnorm as pyln
    return float(pyln.Meter(sr, block_size=0.4).integrated_loudness(np.pad(x, int(sr * 0.25))))
def duzey(x, sr):
    import numpy as np
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    x = x - x.mean(); lim, n = 10 ** (-1.5 / 20), int(sr * 0.005) | 1
    for _ in range(4):
        x = x * 10 ** ((LUFS - olc_lufs(x, sr)) / 20); x = x * uniform_filter1d(minimum_filter1d(np.minimum(1, lim / np.maximum(np.abs(x), 1e-9)), 2 * n + 1), n)
    a, b = int(sr * 0.008), int(sr * 0.05); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); return x
def mp3(wav, k):
    import librosa, soundfile as sf
    x, sr = librosa.load(wav, sr=48000, mono=True); x = duzey(kes(x, sr), sr); ara, h = os.path.join(HAM, "_ara.wav"), dosya(k)
    os.makedirs(os.path.dirname(h), exist_ok=True); sf.write(ara, x, sr); subprocess.run([ff(), "-y", "-loglevel", "error", "-i", ara, "-ar", "24000", "-ac", "1", "-b:a", "48k", h], check=True)
    return {"m": SOZ[k], "s": round(len(x) / sr, 2)}


class Kulak:
    """geri yazma + doğallık + perde"""
    def __init__(s):
        os.environ["TORCH_FORCE_WEIGHTS_ONLY_LOAD"] = "1"
        import torch, distillmos
        from transformers import WhisperForConditionalGeneration, WhisperProcessor
        y = os.path.join(ATOLYE, "m", "whisper")
        if not any(f.endswith(".safetensors") for f in os.listdir(y)): y += "_turbo"   # büyük modelin ağırlığı yoksa large-v3-turbo
        s.pr = WhisperProcessor.from_pretrained(y)
        s.wh = WhisperForConditionalGeneration.from_pretrained(y, dtype=torch.float16, use_safetensors=True).to("cuda").eval(); s.mos = distillmos.ConvTransformerSQAModel().eval().cuda(); s.torch = torch
    def dinle(s, x, metin):
        """x: 16 kHz; döner: (yazılan, mos, hız, perde, puan)"""
        import librosa, numpy as np
        T = s.torch
        with T.no_grad():
            f = s.pr(x, sampling_rate=16000, return_tensors="pt").input_features.to("cuda", T.float16)
            t = s.pr.batch_decode(s.wh.generate(f, language="tr", task="transcribe", max_new_tokens=100), skip_special_tokens=True)[0].strip(); d = float(s.mos(T.tensor(x, dtype=T.float32)[None].cuda())[0])
        hiz = len(re.findall("[aeıioöuü]", harfler(metin))) / max(0.2, len(x) / 16000 - 0.16)
        f0 = librosa.pyin(x.astype(np.float64), fmin=110, fmax=550, sr=16000)[0]; f0 = float(np.nanmedian(f0)) if np.isfinite(f0).any() else 110.0
        return t, d, hiz, f0, d - 0.9 * max(0, hiz - 5.4) - 0.15 * max(0, abs(12 * np.log2(f0 / 240)) - 2)


def kaydet(L):
    import librosa, soundfile as sf, torch
    from voxcpm import VoxCPM
    os.makedirs(HAM, exist_ok=True); ornek = os.path.join(HAM, "ornek.wav"); x, sr = sf.read(ORNEK); sf.write(ornek, x, sr)
    o = Kulak(); m = VoxCPM.from_pretrained(os.path.join(ATOLYE, "m", "voxcpm2"), load_denoiser=False, optimize=False); kotu = []
    for no, k in enumerate(L):
        R = []
        for i in range(DENEME):
            wav = os.path.join(HAM, f"{k.replace(':', '_')}-{i:02d}.wav"); torch.manual_seed(2000 + 37 * i + len(k))
            w = m.generate(text=okunus(SOZ[k]), cfg_value=(2.0, 1.7, 2.3)[i % 3], inference_timesteps=(10, 14)[i % 2], reference_wav_path=ornek, prompt_wav_path=ornek, prompt_text=ORNEK_METIN)
            sf.write(wav, w, m.tts_model.sample_rate); x, sr = librosa.load(wav, sr=16000); t, d, hiz, f0, p = o.dinle(kes(x, sr), SOZ[k]); R.append((tutar(t, k), p, wav, t))
            print(f"   {k}-{i:02d} {'+' if R[-1][0] else '-'} puan {p:.2f} mos {d:.2f} hız {hiz:.1f} perde {f0:.0f}  {t}", flush=True)
            iyi = [r[1] for r in R if r[0]]
            if iyi and (max(iyi) > COKIYI or sum(p > ESIK for p in iyi) >= YETER or len(iyi) >= 5 and max(iyi) > 2.8): break
        R.sort(key=lambda r: (r[0], r[1]), reverse=True)
        if R[0][0]: q = mp3(R[0][2], k); P = oku(); P[k] = q; yaz(P); print(f"TAMAM {no + 1}/{len(L)}", k, os.path.basename(R[0][2]), f"puan {R[0][1]:.2f}", q["s"], flush=True)
        else: kotu.append(k); print(f"TUTMADI {no + 1}/{len(L)}", k, flush=True)
    return kotu
def denetle(S):
    import librosa, numpy as np
    P, V = oku(), iki_oku(); o = Kulak(); tam = n = 0; eksik = []
    for k in S:
        a = k[4:] if k.startswith("iki:") else None; h = dosya(k)
        if a is not None and a in V: h = os.path.join(HAM, "_d.mp3"); open(h, "wb").write(base64.b64decode(V[a]))
        if P.get(k, {}).get("m") != S[k] or (a is not None and a not in V) or not os.path.exists(h): eksik.append(k); continue
        x, sr = librosa.load(h, sr=None); t, d, hiz, f0, p = o.dinle(librosa.resample(x, orig_sr=sr, target_sr=16000), S[k]); ok = tutar(t, k); tam += ok; n += 1
        a = np.abs(x); s = np.where(a > 0.01)[0]
        print(f"{'OK  ' if ok else 'FARK'} {k:16} {len(x) / sr:.2f} sn  {olc_lufs(x, sr):6.1f} LUFS  tepe {20 * np.log10(a.max()):5.1f} dB  baş {s[0] / sr * 1000:3.0f} ms son {(len(x) - s[-1]) / sr * 1000:3.0f} ms  mos {d:.2f} hız {hiz:.1f} perde {f0:.0f}  {t}", flush=True)
    print(f"{tam}/{n} harfi harfine; eksik: {eksik}")


if __name__ == "__main__":
    A = sys.argv[1:]; P = oku(); S = GENEL if "--genel" in A else BOLUM if "--bolum" in A else SOZ
    yeni = lambda k: not isinstance(P.get(k), dict) or P[k].get("m") != SOZ[k] or (not k.startswith("iki:") and not os.path.exists(dosya(k)))
    L = [k for k in S if yeni(k)]
    if "--liste" in A:
        for k, v in S.items(): print("YENİ" if k in L else "    ", f"{k:16} {v}")
        print(f"{len(S)} söz, {len(L)} yeni"); sys.exit()
    if "--paketle" in A: paketle(); sys.exit()
    if not os.environ.get("MUCIT_ORTAM"):   # kendi ortamı varsa onu, yoksa hazır ComfyUI Python'u + ek/ klasörünü kullanır
        aday = [os.path.join(ATOLYE, "ortam", "Scripts", "python.exe"), os.path.join(ATOLYE, "ortam", "bin", "python"),
                os.path.join(os.path.dirname(ATOLYE), "araclar", "comfy", "ComfyUI_windows_portable", "python_embeded", "python.exe")]
        py = next((p for p in aday if os.path.exists(p)), sys.executable)
        sys.exit(subprocess.run([py, "-B", os.path.abspath(__file__), *A], env={**os.environ, "MUCIT_ORTAM": "1", "PYTHONUTF8": "1", "HF_HUB_OFFLINE": "1", "TRANSFORMERS_OFFLINE": "1",
                                "HF_HUB_DISABLE_TELEMETRY": "1", "NUMBA_CACHE_DIR": os.path.join(HAM, "nb")}).returncode)
    ek = os.path.join(ATOLYE, "ek")
    if "python_embeded" in sys.executable and os.path.isdir(ek): sys.path.insert(0, ek)
    if "--denetle" in A: denetle(S); sys.exit()
    for a in A:
        if a.startswith("--yalniz="): L = [k for k in a[9:].split(",") if k in SOZ]
    k = kaydet(L) if L else []; paketle()
    print("DİKKAT, doğru okunmadı, kaydedilmedi:" if k else "tamam", *k)
