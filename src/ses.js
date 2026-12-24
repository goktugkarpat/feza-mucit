/* Mucit Feza — SES (efekt sentezi + anlatıcı). Sözleşme: SPEC.md
   SES.ac()                 ilk dokunuşta (iOS kilidini açar; kendisi de ilk dokunuşu dinler)
   SES.cal(ad, guc)         efekt: 'al','birak','yapis','dondur','calistir','yuvarlan','carp','domino','zil',
                            'su','yay','kaldirac','kazandi','hoppala','tik' (+ 'raf' = tahta tok, 'kutu' = ağır sandık tok + sürtünme,
                            'pervane' = yumuşak vızıltı döngüsü: çağrıldıkça sürer, ~0,4 sn çağrılmazsa söner; guc 0 → hemen sus). guc 0..1
                            3. tur: 'araba' (döngü, guc = hız 0..1: tahta tekerlek tıkırtısı; ~0,3 sn çağrılmazsa susar; 0 → sus),
                            'balon' (hafif hışırtı, tek atım), 'balon_cin' (balon hedefe ulaştı: tatlı çın),
                            'bant' (yumuşak mekanik uğultu döngüsü; ~0,4 sn çağrılmazsa söner; 0 → sus),
                            'kavanoz' (cam şıngırtısı + parıltı; OLAY 'hedef' yildiz_kavanoz'da kendiliğinden de çalar)
   SES.yuvarlan(hiz)        top uğultusu (döngü); her karede çağrılabilir, çağrılmazsa kendiliğinden söner. hiz 0..1
   SES.konus(anahtar, bitince)  sesler/<anahtar>.mp3; aynı anda tek konuşma. 'hoppala','calistir','ovgu' → rastgele varyasyon
   SES.ovgu()               övgü ARA SIRA (sıklığı burada denetlenir); konuştuysa true
   SES.parcaAdi(tip)        parça alınınca kısa ad (sık tekrar etmez)
   SES.sus(), SES.konusuyor(), SES.sessiz
   Oyun sonu: son bölüm (BOLUMLER.length, 20.) kazanılınca övgü yerine 'final' cümlesi; OLAY 'bitti'de de (söylenmediyse).
   ?sessiz → AudioContext ve <audio> KESİNLİKLE açılmaz; her şey sessizce geçer. */
(function (global) {
  'use strict';
  var MF = global.MF || {};
  var bay = MF.bayrak || {};
  var SESSIZ = !!bay.sessiz || /[?&]sessiz(=|&|$)/.test((global.location && global.location.search) || '');
  function hata(k, e) { try { MF.hata ? MF.hata('ses ' + k, e) : console.warn(k, e); } catch (x) {} }

  var VARYANT = { calistir: 2, hoppala: 3, ovgu: 5 };
  var SES = global.SES = global.SES || {};
  SES.sessiz = SESSIZ;
  SES.VARYANT = VARYANT;

  if (SESSIZ) {
    var bos = function () { return false; };
    SES.ac = bos; SES.cal = bos; SES.yuvarlan = bos; SES.konus = function (a, f) { if (typeof f === 'function') { try { setTimeout(f, 0); } catch (e) {} } return false; };
    SES.ovgu = bos; SES.parcaAdi = bos; SES.sus = bos; SES.konusuyor = bos; SES.durdur = bos;
    return;
  }

  /* ---------------- Web Audio ---------------- */
  var ctx = null, ana = null, efektBus = null, gurultu = null;
  var yuv = null; // yuvarlanma döngüsü
  function kur() {
    if (ctx) return ctx;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      // zincir: efektBus → yumuşatıcı alçak geçiren → sıkıştırıcı → ana → hoparlör (tiz ve sert olmasın)
      ana = ctx.createGain(); ana.gain.value = 0.85;
      var komp = ctx.createDynamicsCompressor();
      komp.threshold.value = -18; komp.knee.value = 12; komp.ratio.value = 4; komp.attack.value = 0.004; komp.release.value = 0.2;
      var yumus = ctx.createBiquadFilter(); yumus.type = 'lowpass'; yumus.frequency.value = 7000; yumus.Q.value = 0.5;
      efektBus = ctx.createGain(); efektBus.gain.value = 0.9;
      efektBus.connect(yumus); yumus.connect(komp); komp.connect(ana); ana.connect(ctx.destination);
      // ortak beyaz gürültü (1 sn)
      var n = ctx.sampleRate | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      gurultu = b;
    } catch (e) { hata('kur', e); ctx = null; }
    return ctx;
  }
  function hazir() { return ctx && ctx.state === 'running'; }

  // yardımcılar
  function kazanc(v, hedef) { var g = ctx.createGain(); g.gain.value = v == null ? 1 : v; g.connect(hedef || efektBus); return g; }
  function zarf(g, t, atak, tepe, sonum) { // üstel sönümlü zarf
    var p = g.gain; p.cancelScheduledValues(t); p.setValueAtTime(0.0001, t);
    p.linearRampToValueAtTime(tepe, t + atak);
    p.setTargetAtTime(0.0001, t + atak, sonum / 4);
  }
  function osc(tip, f, t, sure, hedef) {
    var o = ctx.createOscillator(); o.type = tip; o.frequency.setValueAtTime(f, t);
    o.connect(hedef); o.start(t); o.stop(t + sure + 0.05); return o;
  }
  function gurultuKaynak(t, sure, hedef, oran) {
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true;
    if (oran) s.playbackRate.value = oran;
    s.connect(hedef); s.start(t, Math.random() * 0.5); s.stop(t + sure + 0.05); return s;
  }
  function filtre(tip, f, q, hedef) { var b = ctx.createBiquadFilter(); b.type = tip; b.frequency.value = f; b.Q.value = q || 0.7; b.connect(hedef); return b; }
  function oynat(f) { return f * (0.94 + Math.random() * 0.12); }

  /* ---- tek tek sesler ---- */
  // tahta "tok": kısa sinüs + ikinci kısmi + bant geçiren gürültü vuruşu
  function tahtaTok(t, temel, guc, uzun) {
    var v = 0.18 + 0.42 * guc, s = uzun || 0.12;
    var g = kazanc(0); zarf(g, t, 0.002, v, s);
    var o = osc('sine', temel, t, s * 2, g); o.frequency.exponentialRampToValueAtTime(temel * 0.82, t + s);
    var g2 = kazanc(0); zarf(g2, t, 0.001, v * 0.45, s * 0.5);
    osc('sine', temel * 2.76, t, s, g2);
    var g3 = kazanc(0); zarf(g3, t, 0.001, v * 0.5, 0.03);
    gurultuKaynak(t, 0.06, filtre('bandpass', temel * 2.2, 1.6, g3));
  }
  function tik(t, guc, f) {
    var g = kazanc(0); zarf(g, t, 0.001, 0.12 + 0.2 * guc, 0.035);
    osc('triangle', f || 1500, t, 0.06, filtre('lowpass', 3200, 0.7, g));
    var g2 = kazanc(0); zarf(g2, t, 0.001, 0.1 * (0.5 + guc), 0.015);
    gurultuKaynak(t, 0.03, filtre('bandpass', 2600, 2, g2));
  }
  function pop(t, f1, f2, sure, v) { // yumuşak "pup"
    var g = kazanc(0); zarf(g, t, 0.006, v, sure);
    var o = osc('sine', f1, t, sure * 1.5, g); o.frequency.exponentialRampToValueAtTime(f2, t + sure * 0.8);
  }
  function zil(t, guc) { // pirinç zil: çan benzeri uyumsuz kısmiler, uzun sönüm, hafif vuru
    var f = 740, v = 0.16 + 0.22 * guc;
    var kismi = [[0.5, 1.0, 3.2], [1.0, 1.0, 2.6], [1.19, 0.55, 2.0], [1.5, 0.45, 1.7], [2.0, 0.42, 1.4], [2.74, 0.22, 0.9], [3.76, 0.14, 0.6], [5.4, 0.07, 0.35]];
    var cik = kazanc(1);
    // çok hafif "ding-ding" titreşimi (tremolo)
    var trem = ctx.createOscillator(), tg = ctx.createGain(); trem.frequency.value = 5.5; tg.gain.value = 0.12;
    trem.connect(tg); tg.connect(cik.gain); trem.start(t); trem.stop(t + 3.6);
    for (var i = 0; i < kismi.length; i++) {
      var k = kismi[i], g = ctx.createGain(); g.connect(cik);
      zarf(g, t, 0.003, v * k[1] / 2.2, k[2]);
      osc('sine', f * k[0], t, k[2] * 1.3, g);
      osc('sine', f * k[0] * 1.003 + 0.7, t, k[2] * 1.3, g); // hafif vuru
    }
    var gv = kazanc(0); zarf(gv, t, 0.001, 0.12 * guc + 0.05, 0.02); // çekiç vuruşu
    gurultuKaynak(t, 0.03, filtre('bandpass', 3000, 1.2, gv));
  }
  function damla(t, v) { // su kabarcığı: yükselen sinüs
    var f0 = 380 + Math.random() * 380, s = 0.05 + Math.random() * 0.04;
    var g = kazanc(0); zarf(g, t, 0.004, v, s);
    var o = osc('sine', f0, t, s * 2, g); o.frequency.exponentialRampToValueAtTime(f0 * (2.2 + Math.random()), t + s);
  }
  function su(t, guc) {
    var n = 2 + Math.round(guc * 3), v = 0.1 + 0.16 * guc;
    for (var i = 0; i < n; i++) damla(t + i * (0.03 + Math.random() * 0.05), v * (1 - i * 0.12));
    var g = kazanc(0); zarf(g, t, 0.01, 0.05 + 0.06 * guc, 0.14); // şıpırtı hışırtısı
    gurultuKaynak(t, 0.2, filtre('bandpass', 1400, 1.0, g));
  }
  function yay(t, guc) { // "boing": FM vibratolu, yükselip inen üçgen dalga
    var s = 0.55, v = 0.14 + 0.2 * guc, f = oynat(170);
    var g = kazanc(0); zarf(g, t, 0.004, v, s);
    var o = osc('triangle', f, t, s, filtre('lowpass', 1800, 0.8, g));
    o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.9, t + 0.09); o.frequency.exponentialRampToValueAtTime(f * 1.35, t + s);
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 13; lg.gain.setValueAtTime(f * 0.35, t); lg.gain.exponentialRampToValueAtTime(2, t + s);
    lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + s + 0.05);
    tahtaTok(t, 260, guc * 0.5, 0.06);
  }
  function kaldirac(t, guc) { // tahta gıcırtısı: düzensiz titreşen testere dalga, bant geçiren
    var s = 0.32 + 0.2 * guc, v = 0.035 + 0.05 * guc;
    var g = kazanc(0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.setValueAtTime(v, t + s * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + s);
    var bp = filtre('bandpass', 1100, 3.5, g);
    var f = oynat(95), o = osc('sawtooth', f, t, s, bp);
    o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.45, t + s);
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.type = 'square'; lfo.frequency.value = 23; lg.gain.value = f * 0.25;
    lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + s + 0.05);
    tahtaTok(t + s * 0.9, 330, guc * 0.25, 0.08);
  }
  function calistir(t) { // dişli kurma tıkları (hızlanan) + "vın"
    var z = 0, aralik = 0.085;
    for (var i = 0; i < 7; i++) { tik(t + z, 0.4, 1100 + i * 60); z += aralik; aralik *= 0.86; }
    var tv = t + z + 0.02, s = 0.7;
    var g = kazanc(0); g.gain.setValueAtTime(0.0001, tv); g.gain.linearRampToValueAtTime(0.16, tv + 0.12); g.gain.setTargetAtTime(0.0001, tv + 0.35, 0.12);
    var lp = filtre('lowpass', 600, 1.2, g);
    lp.frequency.setValueAtTime(500, tv); lp.frequency.exponentialRampToValueAtTime(1800, tv + 0.35);
    var o = osc('sawtooth', 110, tv, s, lp); o.frequency.exponentialRampToValueAtTime(420, tv + 0.4);
    var o2 = osc('triangle', 220, tv, s, g); o2.frequency.exponentialRampToValueAtTime(840, tv + 0.4);
  }
  function nota(t, f, s, v, tip) { // marimba/çelesta benzeri yumuşak nota
    var g = kazanc(0); zarf(g, t, 0.004, v, s);
    osc(tip || 'sine', f, t, s * 1.4, g);
    var g2 = kazanc(0); zarf(g2, t, 0.002, v * 0.3, s * 0.3);
    osc('sine', f * 4, t, s * 0.5, g2);
  }
  function kazandi(t) { // neşeli kısa ezgi: Do Mi Sol Do' + akor + ışıltı
    var C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, A5 = 880;
    var ez = [[0, C5], [0.13, E5], [0.26, G5], [0.39, A5], [0.52, G5], [0.68, C6]];
    for (var i = 0; i < ez.length; i++) nota(t + ez[i][0], ez[i][1], 0.35, 0.16);
    var ta = t + 0.68;
    [C5, E5, G5].forEach(function (f) { nota(ta, f, 1.2, 0.07, 'triangle'); });
    for (var j = 0; j < 6; j++) nota(ta + 0.15 + j * 0.07, C6 * [2, 2.5, 3, 2.5, 3, 4][j] / 2, 0.25, 0.035);
  }
  function hoppala(t) { // komik yumuşak "puf" + aşağı kayan "fiyuuv"
    var g = kazanc(0); zarf(g, t, 0.02, 0.13, 0.22);
    var lp = filtre('lowpass', 900, 0.7, g); lp.frequency.setValueAtTime(1200, t); lp.frequency.exponentialRampToValueAtTime(250, t + 0.3);
    gurultuKaynak(t, 0.35, lp);
    var t2 = t + 0.08, g2 = kazanc(0);
    g2.gain.setValueAtTime(0.0001, t2); g2.gain.linearRampToValueAtTime(0.1, t2 + 0.04); g2.gain.setTargetAtTime(0.0001, t2 + 0.45, 0.08);
    var o = osc('sine', 620, t2, 0.7, g2); o.frequency.exponentialRampToValueAtTime(240, t2 + 0.55);
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 7; lg.gain.value = 18;
    lfo.connect(lg); lg.connect(o.frequency); lfo.start(t2); lfo.stop(t2 + 0.7);
  }
  function carp(t, guc) { // genel çarpma: alçak tahta "küt"
    tahtaTok(t, oynat(210 + 120 * guc), guc, 0.1);
    var g = kazanc(0); zarf(g, t, 0.002, 0.1 + 0.2 * guc, 0.08);
    var o = osc('sine', 110, t, 0.2, g); o.frequency.exponentialRampToValueAtTime(60, t + 0.12);
  }

  // kutu: ağır tahta sandık "tok" + kısa sürtünme (gürültü, alçak geçiren, kayan)
  function kutu(t, guc) {
    tahtaTok(t, oynat(150 + 70 * guc), Math.min(1, 0.5 + 0.6 * guc), 0.16);
    var g = kazanc(0); zarf(g, t, 0.003, 0.14 + 0.18 * guc, 0.11);
    var o = osc('sine', 82, t, 0.3, g); o.frequency.exponentialRampToValueAtTime(48, t + 0.2);
    var gs = kazanc(0), ts = t + 0.03, sure = 0.16 + 0.14 * guc;
    gs.gain.setValueAtTime(0.0001, ts); gs.gain.linearRampToValueAtTime(0.05 + 0.07 * guc, ts + 0.03);
    gs.gain.setTargetAtTime(0.0001, ts + sure * 0.6, sure * 0.25);
    var bp = filtre('bandpass', 700, 1.2, gs);
    bp.frequency.setValueAtTime(900, ts); bp.frequency.exponentialRampToValueAtTime(380, ts + sure);
    gurultuKaynak(ts, sure + 0.2, bp, 0.6);
  }

  // pervane: yumuşak vızıltı döngüsü (çağrıldıkça açık kalır, çağrılmazsa yavaşça söner)
  var perv = null;
  function pervKur() {
    if (perv || !ctx) return;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(efektBus);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.5; lp.connect(g);
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600; bp.Q.value = 0.8;
    var ng = ctx.createGain(); ng.gain.value = 0.7; bp.connect(ng); ng.connect(lp);
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true; s.connect(bp); s.start();
    var o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 95; var og = ctx.createGain(); og.gain.value = 0.18; o.connect(og); og.connect(lp); o.start();
    // kanat "vuv vuv" titreşimi
    var am = ctx.createOscillator(), amg = ctx.createGain(); am.frequency.value = 9; amg.gain.value = 0; am.connect(amg); amg.connect(g.gain); am.start();
    perv = { g: g, lp: lp, o: o, am: am, amg: amg, son: -1, bas: -1, acik: false };
  }
  function pervaneAyarla(guc) {
    pervKur(); if (!perv) return;
    var t = ctx.currentTime, v = 0.06 + 0.09 * guc;
    if (!perv.acik) { perv.acik = true; perv.bas = t; }
    perv.son = t;
    perv.g.gain.setTargetAtTime(v, t, 0.15);
    perv.amg.gain.setTargetAtTime(v * 0.3, t, 0.15);
    perv.lp.frequency.setTargetAtTime(700 + 600 * guc, t, 0.2);
    perv.o.frequency.setTargetAtTime(80 + 40 * guc, t, 0.2);
    perv.am.frequency.setTargetAtTime(7 + 6 * guc, t, 0.2);
  }
  function pervaneSondur() {
    if (!perv || !ctx || !perv.acik) return;
    perv.acik = false;
    perv.g.gain.setTargetAtTime(0, ctx.currentTime, 0.18); perv.amg.gain.setTargetAtTime(0, ctx.currentTime, 0.18);
  }
  setInterval(function () { // tek çağrıda en az ~0,9 sn, sonra son çağrıdan 0,4 sn sonra söner
    try { if (perv && ctx && perv.acik && ctx.currentTime - perv.son > 0.4 && ctx.currentTime - perv.bas > 0.9) pervaneSondur(); } catch (e) {}
  }, 120);

  // yuvarlanma döngüsü: kahverengi gürültü + alçak uğultu, hıza göre
  function yuvKur() {
    if (yuv || !ctx) return;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(efektBus);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; lp.Q.value = 0.6; lp.connect(g);
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true; s.playbackRate.value = 0.5; s.connect(lp); s.start();
    var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 55; var og = ctx.createGain(); og.gain.value = 0.5; o.connect(og); og.connect(g); o.start();
    // hafif "tıkırtı" yuvarlanma ritmi
    var am = ctx.createOscillator(), amg = ctx.createGain(); am.frequency.value = 6; amg.gain.value = 0; am.connect(amg); amg.connect(g.gain); am.start();
    yuv = { g: g, lp: lp, o: o, am: am, amg: amg, son: 0, hiz: 0 };
  }
  function yuvarlanAyarla(hiz) {
    if (!hazir()) return;
    yuvKur(); if (!yuv) return;
    hiz = Math.max(0, Math.min(1, +hiz || 0));
    var t = ctx.currentTime, v = hiz < 0.03 ? 0 : 0.03 + 0.11 * hiz;
    yuv.hiz = hiz; yuv.son = t;
    yuv.g.gain.setTargetAtTime(v, t, 0.06);
    yuv.lp.frequency.setTargetAtTime(220 + 600 * hiz, t, 0.08);
    yuv.o.frequency.setTargetAtTime(45 + 50 * hiz, t, 0.1);
    yuv.am.frequency.setTargetAtTime(3 + 14 * hiz, t, 0.1);
    yuv.amg.gain.setTargetAtTime(v * 0.35, t, 0.1);
  }
  // çağrılmazsa sön
  setInterval(function () {
    try { if (yuv && ctx && ctx.currentTime - yuv.son > 0.2 && yuv.hiz > 0) { yuv.hiz = 0; yuv.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08); yuv.amg.gain.setTargetAtTime(0, ctx.currentTime, 0.08); } } catch (e) {}
  }, 120);


  /* ---- 3. tur: araba, balon, bant, kavanoz ---- */
  // araba: tahta tekerlek tıkırtısı (döngü; çağrıldıkça sürer, hız arttıkça tıkırtı sıklaşır; ~0,3 sn çağrılmazsa susar; guc 0 → hemen sus)
  var arb = { acik: false, hiz: 0, son: -1, sonraki: 0, g: null, lp: null };
  function arabaKur() {
    if (arb.g || !ctx) return;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(efektBus);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 0.5; lp.connect(g);
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true; s.playbackRate.value = 0.4; s.connect(lp); s.start();
    arb.g = g; arb.lp = lp; // alttaki yumuşak tahta uğultusu
  }
  function arabaAyarla(hiz) {
    arabaKur(); if (!arb.g) return;
    var t = ctx.currentTime;
    hiz = Math.max(0, Math.min(1, +hiz || 0));
    if (!arb.acik) { arb.acik = true; arb.sonraki = t + 0.02; }
    arb.hiz = hiz; arb.son = t;
    arb.g.gain.setTargetAtTime(0.02 + 0.07 * hiz, t, 0.08);
    arb.lp.frequency.setTargetAtTime(200 + 350 * hiz, t, 0.1);
  }
  function arabaSondur() {
    if (!arb.acik || !ctx) return;
    arb.acik = false; arb.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  }
  function arabaTik(t, hiz, i) { // tekerlek tahta derzinden geçer: kısa, yumuşak "tıkı-tık"
    var f = (i % 2 ? 820 : 700) * (0.96 + 0.08 * ((i * 37) % 10) / 10);
    var g = kazanc(0); zarf(g, t, 0.001, 0.05 + 0.09 * hiz, 0.03);
    gurultuKaynak(t, 0.04, filtre('bandpass', f * 1.8, 2.2, g));
    var g2 = kazanc(0); zarf(g2, t, 0.001, 0.04 + 0.07 * hiz, 0.05);
    osc('sine', f * 0.5, t, 0.08, g2);
  }
  var arbSay = 0;
  setInterval(function () {
    try {
      if (!arb.acik || !ctx) return;
      var t = ctx.currentTime;
      if (t - arb.son > 0.3 || arb.hiz < 0.03) { if (t - arb.son > 0.3) arabaSondur(); return; }
      if (arb.sonraki < t) arb.sonraki = t + 0.01;
      var aralik = 0.26 - 0.19 * arb.hiz; // yavaşta tık... tık, hızlıda tıkıtıkıtık
      while (arb.sonraki < t + 0.12) {
        arabaTik(arb.sonraki, arb.hiz, arbSay++);
        if (arbSay % 2) arabaTik(arb.sonraki + aralik * 0.28, arb.hiz * 0.7, arbSay++); // iki tekerlek
        arb.sonraki += aralik;
      }
    } catch (e) {}
  }, 40);

  // balon: hafif lastik hışırtısı (tek atım; süzülürken ara ara çağrılabilir)
  function balonHis(t, guc) {
    var s = 0.25 + 0.2 * guc;
    var g = kazanc(0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.025 + 0.05 * guc, t + 0.06);
    g.gain.setTargetAtTime(0.0001, t + s * 0.5, s * 0.3);
    var bp = filtre('bandpass', 2400, 0.9, g);
    bp.frequency.setValueAtTime(1800, t); bp.frequency.linearRampToValueAtTime(3000, t + s);
    gurultuKaynak(t, s + 0.2, bp);
    var g2 = kazanc(0); zarf(g2, t + 0.03, 0.02, 0.015 + 0.02 * guc, 0.12); // minik lastik gıcırtısı
    var o = osc('sine', oynat(900), t + 0.03, 0.2, filtre('lowpass', 2000, 0.7, g2));
    o.frequency.linearRampToValueAtTime(1150, t + 0.18);
  }
  // balon hedefe ulaştı: tatlı "çın" (yumuşak çan + ışıltı)
  function balonCin(t, guc) {
    var v = 0.09 + 0.08 * guc;
    nota(t, 1567.98, 1.1, v);           // Sol6
    nota(t + 0.09, 2093, 0.9, v * 0.7); // Do7
    var cik = kazanc(1);
    [[1, 1, 1.6], [2.76, 0.25, 0.6], [5.4, 0.08, 0.3]].forEach(function (k) {
      var g = ctx.createGain(); g.connect(cik); zarf(g, t, 0.002, v * 0.5 * k[1], k[2]);
      osc('sine', 1318.5 * k[0], t, k[2] * 1.3, g);
    });
    for (var j = 0; j < 4; j++) nota(t + 0.2 + j * 0.06, 2637 * [1, 1.26, 1.5, 2][j], 0.2, 0.02);
  }

  // bant: yumuşak mekanik uğultu (döngü; çağrıldıkça sürer, ~0,4 sn çağrılmazsa yavaşça söner; guc 0 → hemen sus)
  var bnt = null;
  function bantKur() {
    if (bnt || !ctx) return;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(efektBus);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; lp.Q.value = 0.6; lp.connect(g);
    var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 62; var og = ctx.createGain(); og.gain.value = 0.22; o.connect(og); og.connect(lp); o.start();
    var o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 124.5; var og2 = ctx.createGain(); og2.gain.value = 0.35; o2.connect(og2); og2.connect(lp); o2.start();
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 1.2;
    var ng = ctx.createGain(); ng.gain.value = 0.25; bp.connect(ng); ng.connect(lp);
    var s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true; s.playbackRate.value = 0.7; s.connect(bp); s.start();
    // silindirlerin hafif "tırr tırr" dalgası
    var am = ctx.createOscillator(), amg = ctx.createGain(); am.frequency.value = 5; amg.gain.value = 0; am.connect(amg); amg.connect(g.gain); am.start();
    bnt = { g: g, lp: lp, o: o, o2: o2, am: am, amg: amg, son: -1, bas: -1, acik: false };
  }
  function bantAyarla(guc) {
    bantKur(); if (!bnt) return;
    var t = ctx.currentTime, v = 0.035 + 0.05 * guc;
    if (!bnt.acik) { bnt.acik = true; bnt.bas = t; }
    bnt.son = t;
    bnt.g.gain.setTargetAtTime(v, t, 0.2);
    bnt.amg.gain.setTargetAtTime(v * 0.25, t, 0.2);
    bnt.lp.frequency.setTargetAtTime(400 + 300 * guc, t, 0.2);
    bnt.am.frequency.setTargetAtTime(4 + 4 * guc, t, 0.2);
  }
  function bantSondur(hemen) {
    if (!bnt || !ctx || !bnt.acik) return;
    bnt.acik = false;
    bnt.g.gain.setTargetAtTime(0, ctx.currentTime, hemen ? 0.05 : 0.25); bnt.amg.gain.setTargetAtTime(0, ctx.currentTime, hemen ? 0.05 : 0.25);
  }
  setInterval(function () {
    try { if (bnt && ctx && bnt.acik && ctx.currentTime - bnt.son > 0.4 && ctx.currentTime - bnt.bas > 0.9) bantSondur(); } catch (e) {}
  }, 120);

  // kavanoz: cam şıngırtısı + parıltı (yıldız kavanozu yandı)
  function kavanoz(t, guc) {
    var v = 0.08 + 0.1 * guc;
    // cam "tın": yüksek, uyumsuz kısmiler, kısa
    [[2300, 1, 0.5], [3420, 0.55, 0.35], [5150, 0.25, 0.2], [6900, 0.06, 0.12]].forEach(function (k, i) {
      var g = kazanc(0); zarf(g, t + i * 0.004, 0.001, v * k[1] * 0.6, k[2]);
      osc('sine', oynat(k[0]), t, k[2] * 1.4, g);
    });
    var gv = kazanc(0); zarf(gv, t, 0.001, 0.035 + 0.035 * guc, 0.012); // çok tiz olmasın
    gurultuKaynak(t, 0.03, filtre('highpass', 3500, 0.7, gv));
    // ikinci küçük şıngırtı
    var g2 = kazanc(0); zarf(g2, t + 0.11, 0.001, v * 0.35, 0.25); osc('sine', oynat(2900), t + 0.11, 0.35, g2);
    // parıltı: yükselen ışıltılı notalar
    var dizi = [1318.5, 1568, 1975.5, 2637, 3136];
    for (var j = 0; j < dizi.length; j++) nota(t + 0.22 + j * 0.075, dizi[j], 0.4, 0.035 + 0.01 * guc);
    nota(t + 0.22 + dizi.length * 0.075, 2093, 1.0, 0.04, 'triangle');
  }

  var ARALIK = { domino: 0.035, carp: 0.06, raf: 0.05, tik: 0.03, su: 0.07, yay: 0.12, kaldirac: 0.35, zil: 0.25, yapis: 0.08, al: 0.06, birak: 0.06, dondur: 0.05, calistir: 0.5, kazandi: 1.0, hoppala: 0.8, kutu: 0.09, balon: 0.35, balon_cin: 0.6, kavanoz: 0.6 };
  var sonCal = {}, sonSaniye = 0, saniyeSayac = 0;
  SES.cal = function (ad, guc) {
    try {
      if (!ctx || !hazir() || !ad) return false;
      if (ad === 'yuvarlan') { yuvarlanAyarla(guc == null ? 0.5 : guc); return true; }
      if (ad === 'araba') { if (guc === 0) arabaSondur(); else arabaAyarla(guc == null ? 0.5 : guc); return true; }
      if (ad === 'bant') { if (guc === 0) bantSondur(true); else bantAyarla(guc == null ? 0.6 : Math.max(0.05, Math.min(1, +guc || 0))); return true; }
      if (ad === 'pervane') { if (guc === 0) pervaneSondur(); else pervaneAyarla(guc == null ? 0.6 : Math.max(0.05, Math.min(1, +guc || 0))); return true; }
      var t = ctx.currentTime;
      if (sonCal[ad] != null && t - sonCal[ad] < (ARALIK[ad] || 0.03)) return false; // aynı sesi üst üste yığma
      // saniyede en fazla ~30 efekt
      if (t - sonSaniye > 1) { sonSaniye = t; saniyeSayac = 0; }
      if (++saniyeSayac > 30) return false;
      sonCal[ad] = t;
      guc = guc == null ? 0.6 : Math.max(0.05, Math.min(1, +guc || 0));
      t += 0.005;
      switch (ad) {
        case 'tik': tik(t, guc); break;
        case 'al': pop(t, 330, 640, 0.09, 0.2 + 0.1 * guc); tik(t, 0.2, 1700); break;
        case 'birak': pop(t, 520, 240, 0.1, 0.13 + 0.08 * guc); tahtaTok(t + 0.01, 420, 0.3, 0.07); break;
        case 'yapis': tik(t, 0.45, 1300); tahtaTok(t + 0.06, 560, 0.35, 0.08); nota(t + 0.1, 1318.5, 0.25, 0.05); break;
        case 'dondur': tik(t, 0.35, 1250); tik(t + 0.05, 0.25, 1500); break;
        case 'domino': tahtaTok(t, oynat(760 + 220 * guc), guc, 0.09); break;
        case 'raf': tahtaTok(t, oynat(380), guc, 0.12); break;
        case 'carp': carp(t, guc); break;
        case 'zil': zil(t, guc); break;
        case 'su': su(t, guc); break;
        case 'yay': yay(t, guc); break;
        case 'kaldirac': kaldirac(t, guc); break;
        case 'calistir': calistir(t); break;
        case 'kazandi': kazandi(t); break;
        case 'hoppala': hoppala(t); break;
        case 'kutu': kutu(t, guc); break;
        case 'balon': balonHis(t, guc); break;
        case 'balon_cin': case 'balonCin': balonCin(t, guc); break;
        case 'kavanoz': kavanoz(t, guc); break;
        default: tik(t, guc * 0.5); return false;
      }
      return true;
    } catch (e) { hata('cal ' + ad, e); return false; }
  };
  SES.yuvarlan = function (hiz) { try { yuvarlanAyarla(hiz); } catch (e) { hata('yuvarlan', e); } };
  SES.durdur = function () { try { if (yuv && ctx) { yuv.hiz = 0; yuv.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); } pervaneSondur(); arabaSondur(); bantSondur(true); } catch (e) {} };

  /* ---------------- Anlatıcı (<audio>, tek konuşma) ---------------- */
  var el = null, simdiki = null, bitinceFn = null, kilitAcik = false, duzey = 1;
  // 0.05 sn sessiz WAV (iOS'ta öğeyi ilk dokunuşta açmak için)
  function sessizWav() {
    var n = 400, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    function yaz(o, s) { for (var i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); }
    yaz(0, 'RIFF'); v.setUint32(4, 36 + n, true); yaz(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); yaz(36, 'data'); v.setUint32(40, n, true);
    for (var i = 0; i < n; i++) b[44 + i] = 128;
    var s = ''; for (var j = 0; j < b.length; j++) s += String.fromCharCode(b[j]);
    return 'data:audio/wav;base64,' + btoa(s);
  }
  function oge() {
    if (el) return el;
    try {
      el = new Audio(); el.preload = 'auto';
      el.addEventListener('ended', bitti);
      el.addEventListener('error', function () { if (simdiki) bitti(); });
    } catch (e) { hata('audio', e); el = null; }
    return el;
  }
  function bitti() {
    var f = bitinceFn; simdiki = null; bitinceFn = null;
    try { if (efektBus && ctx) efektBus.gain.setTargetAtTime(0.9, ctx.currentTime, 0.15); } catch (e) {}
    if (typeof f === 'function') { try { f(); } catch (e) { hata('bitince', e); } }
    if (bekleyen && !simdiki) { var b = bekleyen; bekleyen = null; setTimeout(function () { if (!simdiki || dusuk(simdiki)) SES.konus(b[0], b[1]); else bitinceGec(b[1]); }, 150); }
  }
  var bekleyen = null; // "Hoppala!" bitmeden gelen cümle (ör. ipucu) yarıda kesmesin, ardından söylensin
  function sec(anahtar) {
    var n = VARYANT[anahtar];
    if (!n) return anahtar;
    // aynı varyasyonu art arda söyleme
    var son = sec.son[anahtar], i;
    do { i = 1 + Math.floor(Math.random() * n); } while (n > 1 && i === son);
    sec.son[anahtar] = i;
    return anahtar + '_' + i;
  }
  sec.son = {};
  // 6. tur: anlatıcı cümleleri birbirini yarıda kesmesin, ipucu çocuğu bunaltmasın.
  //  - kısa/önemsiz cümleler (hoppala, calistir, ovgu, parça adı) önemli bir cümle sürerken söylenmez;
  //  - önemli cümle (ogret, ipucu, bitis, yardim_…) sürerken gelen önemli cümle ardından söylenir (sırada tek yer);
  //  - yeni bölüm girişi, hoş geldin ve final her şeyi keser (çocuğun kendi dokunuşuyla gelir), sırayı temizler;
  //  - aynı ipucu cümlesi en az 25 sn, aynı yardım cümlesi en az 20 sn arayla (motor çok sık isterse sessizce geçer).
  function dusuk(a) { return /^(hoppala|calistir|ovgu|ad_)/.test(a); }
  function keser(a) { return /_giris$|^oda_|^kapi_|^final$|^hosgeldin$/.test(a); }
  var sonDeme = {};
  function bitinceGec(f) { if (typeof f === 'function') { try { setTimeout(f, 0); } catch (e) {} } return false; }
  SES.konus = function (anahtar, bitince) {
    try {
      var a = oge(); if (!a || !anahtar) { if (typeof bitince === 'function') setTimeout(bitince, 0); return false; }
      anahtar = String(anahtar);
      var simdi = Date.now();
      if (/_ipucu$|^yardim/.test(anahtar) && simdi - (sonDeme[anahtar] || -1e9) < (/^yardim/.test(anahtar) ? 20000 : 25000)) return bitinceGec(bitince);
      if (keser(anahtar)) bekleyen = null;
      else if (simdiki) {
        if (dusuk(anahtar)) { if (!/^hoppala_/.test(simdiki) || !/^hoppala/.test(anahtar)) return bitinceGec(bitince); }
        else if (simdiki !== 'hosgeldin' && !dusuk(simdiki) || /^hoppala_/.test(simdiki)) {
          if (bekleyen && bekleyen[0] !== anahtar) bitinceGec(bekleyen[1]);
          bekleyen = [anahtar, bitince]; return true;
        }
      }
      sonDeme[anahtar] = simdi;
      var dosya = sec(anahtar);
      if (simdiki) { var eski = bitinceFn; bitinceFn = null; try { a.pause(); } catch (e) {} simdiki = null; if (typeof eski === 'function') { try { eski(); } catch (e) {} } }
      simdiki = dosya; bitinceFn = bitince || null;
      a.src = 'sesler/' + dosya + '.mp3';
      a.volume = duzey;
      try { if (efektBus && ctx) efektBus.gain.setTargetAtTime(0.65, ctx.currentTime, 0.1); } catch (e) {}
      var p = a.play();
      if (p && p.catch) p.catch(function () { if (simdiki === dosya) bitti(); });
      return true;
    } catch (e) { hata('konus', e); return false; }
  };
  SES.konusuyor = function () { return !!simdiki; };
  SES.sus = function () { bekleyen = null; try { if (el && simdiki) { el.pause(); bitinceFn = null; bitti(); } } catch (e) {} };

  // Övgü ara sıra: ilk başarıda değil her zaman; en az 25 sn arayla, yaklaşık 3 fırsatta bir; konuşma sürüyorsa geçer.
  var ovguSon = -1e9, ovguFirsat = 0;
  SES.ovgu = function (zorla) {
    try {
      var simdi = Date.now();
      ovguFirsat++;
      if (!zorla) {
        if (simdiki) return false;
        if (simdi - ovguSon < 25000) return false;
        if (ovguFirsat < 2 && Math.random() > 0.3) return false;  // ilk fırsatta nadiren
        if (Math.random() > 0.55) return false;
      }
      ovguSon = simdi; ovguFirsat = 0;
      return SES.konus('ovgu');
    } catch (e) { hata('ovgu', e); return false; }
  };
  // Aynı parça adını oturumda bir kez söyle, peş peşe ad sayma.
  var duyulanAd = new Set(), sonAd = -Infinity;
  SES.parcaAdi = function (tip) {
    try {
      var simdi = Date.now();
      if (!tip || simdiki || bekleyen || duyulanAd.has(tip) || simdi - sonAd < 15000) return false;
      if (!SES.konus('ad_' + tip)) return false;
      duyulanAd.add(tip);
      sonAd = simdi;
      return true;
    } catch (e) { hata('parcaAdi', e); return false; }
  };

  /* ---------------- iOS kilidi ---------------- */
  SES.ac = function () {
    try {
      kur();
      if (ctx && ctx.state !== 'running' && ctx.resume) ctx.resume();
      if (ctx && !kilitAcik) {
        var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
      }
      var a = oge();
      if (a && !kilitAcik && !simdiki) {
        kilitAcik = true;
        a.src = sessizWav();
        var p = a.play(); if (p && p.catch) p.catch(function () { kilitAcik = false; });
      }
    } catch (e) { hata('ac', e); }
    return true;
  };
  var merhabaDendi = false;
  function ilkDokunus() {
    SES.ac();
    try {
      if (!merhabaDendi) {
        merhabaDendi = true;
        var b = global.OYUN && OYUN.bilgi && OYUN.bilgi();
        if ((!b || b.durum === 'baslik') && !global.KAPILAR) SES.konus('hosgeldin');   // iki kapılı açılışta kapılar kendi sözünü söyler
        // dokunuşun içinde çalar: iOS öğesi de böylece açılır
      }
    } catch (e) { hata('hosgeldin', e); }
  }

  /* ---------------- oyun olaylarına bağlı konuşmalar ----------------
     Motor yalnız bölümün giris/ipucu/bitis cümlelerini söyler; gerisini SES olaylardan yürütür. */
  var bolumNo = 0, tur = 0, ogretildi = new Set(), denendi = new Set();
  function bolumSes(ad) {
    try {
      var L = global.BOLUMLER || [];
      for (var i = 0; i < L.length; i++) if (L[i] && L[i].no === bolumNo) return L[i].sesler && L[i].sesler[ad];
    } catch (e) {}
    return null;
  }
  function susunca(fn, kalan) { // konuşma bitince (en çok ~8 sn bekler)
    kalan = kalan == null ? 40 : kalan;
    setTimeout(function () { if ((simdiki || bekleyen) && kalan > 0) susunca(fn, kalan - 1); else { try { fn(); } catch (e) { hata('susunca', e); } } }, 200);
  }
  var finalSon = -1e9;
  function sonBolum(no) { // son bölüm mü? (BOLUMLER.length, artık 20; 10. bölüm yalnız normal bitiş/övgü)
    try {
      var L = global.BOLUMLER || [], m = L.length;
      if (!m) return false;
      for (var i = 0; i < L.length; i++) if (L[i] && L[i].no > m) m = L[i].no;
      return no >= m;
    } catch (e) { return false; }
  }
  function finalDe() {
    finalSon = Date.now();
    setTimeout(function () { susunca(function () { setTimeout(function () { SES.konus('final'); }, 350); }); }, 400);
  }
  try {
    var O = global.OLAY;
    if (O && O.on) {
      O.on('bolumBasladi', function (v) { bolumNo = v && v.no || 0; tur++; });
      O.on('parcaAlindi', function (v) {
        var p = v && v.p; if (!p || p.sabit) return;
        SES.parcaAdi(p.tip);
      });
      O.on('calisti', function () {
        tur++;
        var og = bolumSes('ogret');
        if (og && !ogretildi.has(og) && !simdiki && SES.konus(og)) ogretildi.add(og);
      });
      O.on('hoppala', function () {
        var no = bolumNo, an = tur;
        if (!no || denendi.has(no)) return;
        denendi.add(no);
        setTimeout(function () {
          if (an === tur && !simdiki && !bekleyen && (!global.OYUN || global.OYUN.durumVerisi().hoppala))
            SES.konus('hoppala');
        }, 350);
      });
      // oyun sonu: son bölüm (BOLUMLER.length) bitince "final" cümlesi (övgünün yerine); 'bitti'de söylenmediyse orada
      O.on('kazandi', function (v) {
        var no = v && v.no || bolumNo;
        tur++;
        if (sonBolum(no)) { finalDe(); return; }
        if (bolumSes('bitis')) return;
        setTimeout(function () { susunca(function () { setTimeout(function () { SES.ovgu(); }, 300); }); }, 400);
      });
      O.on('bitti', function () { if (Date.now() - finalSon > 30000) { finalSon = Date.now(); SES.sus(); SES.konus('final'); } });
      O.on('sifirlandi', function () { try { pervaneSondur(); arabaSondur(); bantSondur(true); } catch (e) {} });
      O.on('bolumBasladi', function () { try { pervaneSondur(); arabaSondur(); bantSondur(true); } catch (e) {} });
      // yıldız kavanozu yanınca şıngırtı (parça kendisi de çağırırsa ARALIK yığılmayı önler)
      O.on('hedef', function (v) { try { var p = v && v.p; if (p && p.tip === 'yildiz_kavanoz') setTimeout(function () { SES.cal('kavanoz', 0.8); }, 60); } catch (e) {} });
    }
  } catch (e) { hata('olaylar', e); }
  ['pointerdown', 'touchend', 'mousedown', 'keydown'].forEach(function (ad) {
    try { global.addEventListener(ad, ilkDokunus, { passive: true, capture: true }); } catch (e) {}
  });
  // uygulama arka plana geçince sustur, dönünce aç
  try {
    document.addEventListener('visibilitychange', function () {
      try {
        if (document.hidden) { if (ctx && ctx.suspend) ctx.suspend(); SES.sus(); }
        else if (ctx && ctx.resume) ctx.resume();
      } catch (e) {}
    });
  } catch (e) {}
})(window);
