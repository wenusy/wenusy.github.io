/* Ay boşluğu durum kutusu (ana sayfa ve saatler sayfası) */
window.voidBox = function (now) {
  var $ = function (id) { return document.getElementById(id); };
  var vs = Eph.voids(now - 3 * 86400000, now + 8 * 86400000, Eph.TRAD);
  var cur = vs.filter(function (v) { return now >= v.start && now < v.end; })[0];
  var nxt = vs.filter(function (v) { return v.start > now; })[0];
  var d0 = AB.dayStartTR(now), d1 = d0 + 86400000;
  var todays = vs.filter(function (v) { return v.start < d1 && v.end > d0; });
  var today = AB.ymd(now).join();
  var lab = function (t) { return (AB.ymd(t).join() === today ? '' : AB.dayShort(t) + ' ') + AB.hm(t); };
  var span = function (v) { return lab(v.start) + ' – ' + lab(v.end); };
  var box = $('voidBox'), T = $('voidTitle'), P = $('voidText');
  if (cur) {
    box.className = 'void-box on';
    T.textContent = 'Şu an Ay boşlukta';
    P.textContent = 'Boşluk ' + lab(cur.end) + '\'de bitiyor; Ay sonra ' + AB.SIGN_DAT[cur.nextSign] + ' geçiyor. Yeni işleri bu saatten sonraya bırakmak gelenekte tercih edilir.';
  } else if (todays.some(function (v) { return v.start > now; })) {
    box.className = 'void-box on';
    T.textContent = 'Bugün Ay boşluğu var: ' + todays.filter(function (v) { return v.start > now; }).map(span).join(', ');
    P.textContent = 'Önemli işlerini bu saatlerin dışına planlayabilirsin.';
  } else if (todays.length) {
    box.className = 'void-box off';
    T.textContent = 'Bugünkü Ay boşluğu bitti';
    P.textContent = 'Son boşluk ' + todays.map(span).join(', ') + ' arasındaydı.' + (nxt ? ' Sıradaki boşluk: ' + span(nxt) + '.' : '');
  } else {
    box.className = 'void-box off';
    T.textContent = 'Bugün Ay boşluğu yok';
    P.textContent = nxt ? 'Sıradaki boşluk: ' + span(nxt) + '.' : '';
  }
  return { vs: vs, cur: cur };
};
