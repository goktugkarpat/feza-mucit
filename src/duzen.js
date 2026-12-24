/* Mucit Feza — 1. kapının 50 bölümü. m1–m5.js'teki yeni bölümler (yeni:true, no 1–50) kullanılır; henüz yoksa eskisi geçici olarak durur.
   Test: ?eksik=i (i. yuvayı boş bırak), ?kay=dx,dy (bütün yuvaları kaydır). */
(function (g) {
  'use strict';
  var H = [[1,3,2,14,22,4,5,6,7,10], [11,13,12,18,16,17,21,24,29,30], [36,37,38,43,41,51,53,55,59,60], [61,63,66,68,71,73,74,75,79,80], [81,83,86,88,89,91,93,95,98,100]];
  var eski = {}, yeni = {}, S = [];
  (g.BOLUMLER || []).forEach(function (b) { (b.yeni ? yeni : eski)[b.no] = b; });
  for (var n = 1; n <= 50; n++) { var b = yeni[n] || eski[H[(n - 1) / 10 | 0][(n - 1) % 10]]; if (!b) continue; b.eskiNo = b.eski || b.no; b.no = n; S.push(b); }
  var q = new URLSearchParams(g.location ? g.location.search : ''), e = q.get('eksik'), k = (q.get('kay') || '').split(',').map(Number);
  S.forEach(function (b) {
    if (k.length === 2) (b.yuvalar || []).forEach(function (y) { y.x += k[0]; y.y += k[1]; });
    if (e != null) b.yuvalar.splice(+e, 1);
  });
  g.BOLUMLER = S;
})(window);
