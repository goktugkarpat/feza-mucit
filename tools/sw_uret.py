#!/usr/bin/env python3
"""sw.js'yi yeniden yazar: iki kapının (kök + iki/) gereken bütün dosyaları + içerikten hesaplanan sürüm.
Çalıştır (herhangi bir yerden):  python3 tools/sw_uret.py          (yaz)
                                 python3 tools/sw_uret.py --rapor  (yazmadan, kullanılmayan dosyaları listele)
HER değişiklikten sonra, yayından önce çalıştırılmalı: sürüm değişmezse iPad'deki kopya eski kalır."""
import hashlib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREFIX = "feza-mucit-"
SAYFALAR = ["index.html", "iki/index.html"]
KOK = ["manifest.webmanifest", "style.css"]
# Resim ve sesler (kod dosyaları klasörden değil, sayfaların gerçekten çağırdıklarından bulunur).
KLASORLER = ["resim", "sesler", "icons", "iki/resim", "iki/sesler"]
ORTAM = {".png", ".jpg", ".jpeg", ".webp", ".svg", ".mp3", ".m4a", ".ogg", ".wav", ".json", ".woff2"}
METIN = {".js", ".css", ".html", ".webmanifest", ".json", ".svg", ".txt"}
BELGE = {".md", ".py", ".command", ".gitignore", ".txt"}


def yol(f):
    return os.path.join(ROOT, *f.split("/"))


def oku(f):
    """İçerik; metinlerde satır sonu farkı (Windows/Mac/GitHub) sürümü değiştirmesin."""
    with open(yol(f), "rb") as fp:
        v = fp.read()
    if os.path.splitext(f)[1].lower() in METIN:
        v = v.replace(b"\r\n", b"\n").removeprefix(b"\xef\xbb\xbf")  # tarayıcı da dosya başı işaretini atar
    return v


def klasor(k):
    for kok, alt, adlar in os.walk(yol(k)):
        alt[:] = sorted(a for a in alt if not a.startswith(".") and a != "__pycache__")
        for a in sorted(adlar):
            if not a.startswith("."):
                yield os.path.relpath(os.path.join(kok, a), ROOT).replace(os.sep, "/")


def dosyalar():
    out, eksik = set(KOK), []

    def ekle(f):
        f = os.path.normpath(f).replace(os.sep, "/")
        if f in out:
            return
        if not os.path.isfile(yol(f)):
            eksik.append(f)
            return
        out.add(f)

    for s in SAYFALAR:
        ekle(s)
        kl = os.path.dirname(s)
        html = re.sub(r"<!--.*?-->", "", oku(s).decode("utf-8"), flags=re.S)
        for u in re.findall(r"""(?:\ssrc|\shref)=["']([^"'#?]+)["'?#]""", html):
            if not re.match(r"[a-z]+:|//", u):
                ekle(os.path.join(kl, u))
        # Sayfaya ve kodlara adıyla yazılmış resim/ses/kod dosyaları
        for kod in [s] + [f for f in sorted(out) if f.endswith((".js", ".css")) and os.path.dirname(f).split("/")[0] == kl or (not kl and f.startswith("src/"))]:
            m = oku(kod).decode("utf-8")
            for u in re.findall(r"""["'(]((?:\.\./)?[\w./-]+\.(?:webp|png|jpe?g|svg|mp3|m4a|js|css))["')?]""", m):
                f = os.path.normpath(os.path.join(kl, u)).replace(os.sep, "/")
                if f != "sw.js" and not f.startswith("..") and os.path.isfile(yol(f)):
                    out.add(f)
    for k in KLASORLER:
        out.update(f for f in klasor(k) if os.path.splitext(f)[1].lower() in ORTAM)
    return sorted(out, key=lambda x: (x not in SAYFALAR, x)), eksik


SABLON = r"""/* Mucit Feza (iki kapı) — internetsiz çalışma (service worker). tools/sw_uret.py yazar; ELLE DEĞİŞTİRME.
   Sayfalar (index.html, iki/index.html) önce ağdan, diğer dosyalar önce önbellekten.
   Eski önbellekleri silerken YALNIZ 'feza-mucit-' ile başlayanları siler; 'feza-mucit-2…' ve öteki oyunlara dokunmaz. */
'use strict';
const PREFIX = '__PREFIX__';
const CACHE = PREFIX + 'kapi-__SURUM__';
// Sayfa ve kodlar: hepsi birlikte ve doğru sürümde inmezse yeni sürüm kurulmaz, eskisi çalışmaya devam eder.
const KOD = __KOD__;
// Resim ve sesler: biri inmezse kurulum bozulmaz, gerektiğinde ağdan tamamlanır.
const ORTAM = __ORTAM__;

const tam = function (u) { return new URL(u, self.registration.scope).href; };
const bizim = function (k) { return k.startsWith(PREFIX) && !k.startsWith('feza-mucit-2') && k !== CACHE; };

async function ozet(r) {
  // Satır sonu farkı (Windows/Mac) dosyayı "bozuk" göstermesin.
  const v = new TextEncoder().encode((await r.text()).replace(/\r\n/g, '\n'));
  const d = await crypto.subtle.digest('SHA-256', v);
  return Array.from(new Uint8Array(d), function (b) { return b.toString(16).padStart(2, '0'); }).join('').slice(0, 16);
}
async function sirayla(liste, is) {   // aynı anda en çok 6 indirme
  const s = liste.slice();
  await Promise.all(Array.from({ length: 6 }, async function () { while (s.length) await is(s.shift()); }));
}

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    const c = await caches.open(CACHE);
    try {
      await sirayla(Object.keys(KOD), async function (u) {
        const r = await fetch(new Request(tam(u), { cache: 'reload' }));
        if (!r.ok) throw Error('Eksik dosya: ' + u);
        if (await ozet(r.clone()) !== KOD[u]) throw Error('Yarım güncelleme: ' + u);
        await c.put(tam(u), r);
      });
    } catch (err) { await caches.delete(CACHE); throw err; }
    await sirayla(ORTAM, function (u) { return c.add(new Request(tam(u), { cache: 'reload' })).catch(function () {}); });
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    const eski = (await caches.keys()).filter(bizim);
    await Promise.all(eski.map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
    // Tek kapılı eski oyundan geçiş: açık sayfa eski kodlarla karışık açılmış olabilir, bir kez tazele.
    if (eski.some(function (k) { return !k.startsWith(PREFIX + 'kapi-'); })) {
      const p = await self.clients.matchAll({ type: 'window' });
      p.forEach(function (w) { if (w.navigate) w.navigate(w.url).catch(function () {}); });
    }
  })());
});

async function sayfa(req, key) {
  const c = await caches.open(CACHE), eski = await c.match(key);
  const ac = new AbortController(), sure = setTimeout(function () { ac.abort(); }, eski ? 2500 : 20000);
  try {
    const r = await fetch(req.url, { cache: 'no-store', signal: ac.signal });
    if (!r.ok) return eski || r;
    if (!eski) return r;
    // Ağdaki sayfa bu sürümünse onu ver. Daha yeniyse: yeni sürüm arkada topluca iner, sonraki açılışta gelir
    // (yeni sayfa + eski kod karışmasın).
    if (await ozet(r.clone()) === KOD[key.slice(self.registration.scope.length)]) return r;
    self.registration.update().catch(function () {});
    return eski;
  } catch (err) {
    return eski || Response.error();
  } finally { clearTimeout(sure); }
}

// iPad ses dosyalarını parça parça ister; önbellekten de parça olarak ver.
async function parca(req, r) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m || (!m[1] && !m[2])) return r;
  const b = await r.blob(), n = b.size;
  const bas = m[1] ? +m[1] : Math.max(0, n - m[2]), son = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (bas > son) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(b.slice(bas, son + 1), { status: 206, headers: {
    'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream', 'Accept-Ranges': 'bytes',
    'Content-Range': 'bytes ' + bas + '-' + son + '/' + n, 'Content-Length': String(son - bas + 1) } });
}

async function dosya(req, key) {
  const c = await caches.open(CACHE), hit = await c.match(key);
  if (hit) return parca(req, hit);
  const r = await fetch(req);
  if (r.status === 200 && r.type === 'basic') c.put(key, r.clone()).catch(function () {});
  return r;
}

self.addEventListener('fetch', function (e) {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  let key = u.origin + u.pathname;
  if (key.endsWith('/')) key += 'index.html';
  if (key === tam('index.html') || key === tam('iki/index.html')) e.respondWith(sayfa(req, key));
  else if (!key.endsWith('/sw.js')) e.respondWith(dosya(req, key));
});
"""


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    liste, eksik = dosyalar()
    for f in eksik:
        print("UYARI, sayfada adı geçiyor ama dosya yok:", f)
    boy = sum(os.path.getsize(yol(f)) for f in liste) / 1e6
    if "--rapor" in sys.argv:
        for f in klasor("."):
            f = os.path.normpath(f).replace(os.sep, "/")
            if f not in liste and f != "sw.js" and os.path.splitext(f)[1] not in BELGE and not f.startswith(("tools/", "ekran/")):
                print("kullanılmıyor:", f, os.path.getsize(yol(f)) // 1024, "KB")
        print(f"{len(liste)} dosya kullanılıyor, {boy:.1f} MB")
        return
    if eksik:
        sys.exit("sw.js YAZILMADI: önce eksik dosyaları tamamla.")
    kod, ortam, h = {}, [], hashlib.sha256()
    for f in liste:
        d = hashlib.sha256(oku(f)).hexdigest()[:16]
        h.update((f + d).encode())
        if f.endswith((".js", ".css", ".html")):
            kod[f] = d
        else:
            ortam.append(f)
    metin = SABLON
    surum = hashlib.sha256((h.hexdigest() + SABLON).encode()).hexdigest()[:10]
    for a, b in [("__PREFIX__", PREFIX), ("__SURUM__", surum), ("__KOD__", json.dumps(kod, indent=1, ensure_ascii=False)),
                 ("__ORTAM__", json.dumps(ortam, indent=1, ensure_ascii=False))]:
        metin = metin.replace(a, b)
    with open(yol("sw.js"), "w", encoding="utf-8", newline="\n") as f:
        f.write(metin)
    print(f"sw.js yazıldı: {len(liste)} dosya, {boy:.1f} MB, önbellek {PREFIX}kapi-{surum}")


if __name__ == "__main__":
    main()
