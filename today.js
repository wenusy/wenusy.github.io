/* Bugün Ay: canlı hesap (Türkiye saati) */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var DAY = 86400000, FR = { 0: '000', 90: '060', 180: '120', 270: '176' };
  var wd = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', timeZone: 'Europe/Istanbul' });
  var dm = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' });
  var frameOf = function (t) { return String((Math.round(Eph.phaseAngle(t) / 360 * 59) % 59) * 4).padStart(3, '0'); };
  function render() {
    var now = Date.now();
    var pa = Eph.phaseAngle(now), sign = AB.signAt(Eph, now), ill = Math.round(Eph.illum(now) * 100);
    var img = $('moonImg'), f = 'moon/' + frameOf(now) + '.webp';
    if (img.getAttribute('src') !== f) img.src = f;
    $('today').textContent = AB.dayLabel(now);
    $('phase').textContent = AB.phaseName(pa);
    $('sign').textContent = 'Ay ' + AB.SIGN_LOC[sign] + ' · %' + ill + ' aydınlık';
    $('r-sign').textContent = AB.SIGNS[sign];
    $('r-ill').textContent = '%' + ill;
    $('r-trend').textContent = pa < 180 ? 'Ay büyüyor' : 'Ay küçülüyor';

    var r = voidBox(now), vs = r.vs;
    var ing = r.cur || vs.filter(function (v) { return v.end > now; })[0];
    $('r-ing').textContent = ing ? AB.SIGN_DAT[ing.nextSign] + ' geçiş ' + AB.dayShort(ing.end) + ' ' + AB.hm(ing.end) : '—';

    var ph = Eph.phaseEvents(now, now + 40 * DAY).slice(0, 4);
    if (ph[0]) { $('r-nextph').textContent = AB.QN[ph[0].q]; $('r-nextt').textContent = AB.dayShort(ph[0].t) + ' ' + AB.hm(ph[0].t); }
    $('next').innerHTML = ph.map(function (p) {
      return '<div class="pcard"><img src="moon/' + FR[p.q] + '.webp" alt="" width="56" height="56"><div><b>' + AB.QN[p.q] + '</b><span>' + AB.dayLabel(p.t) + '</span><span>' + AB.hm(p.t) + ' · ' + AB.SIGNS[AB.signAt(Eph, p.t)] + '</span></div></div>';
    }).join('');

    var d0 = AB.dayStartTR(now), html = '';
    for (var i = 0; i < 7; i++) {
      var a = d0 + i * DAY, b = a + DAY, noon = a + DAY / 2;
      var dv = vs.filter(function (v) { return v.start < b && v.end > a; });
      var name = i === 0 ? 'Bugün' : i === 1 ? 'Yarın' : wd.format(noon);
      var tag = dv.length ? dv.map(function (v) {
        return '<span class="tag no">' + (v.start < a ? '00:00' : AB.hm(v.start)) + '–' + (v.end > b ? '24:00' : AB.hm(v.end)) + '</span>';
      }).join('') : '<span class="tag ok">Boşluk yok</span>';
      html += '<div class="day' + (i === 0 ? ' today' : '') + '"><span class="dn">' + name + '</span><span class="dd">' + dm.format(noon) + '</span><img src="moon/' + frameOf(noon) + '.webp" alt="" width="64" height="64" loading="lazy"><span class="sg">' + AB.SIGNS[AB.signAt(Eph, noon)] + '</span>' + tag + '</div>';
    }
    $('week').innerHTML = html;
  }
  try { render(); setInterval(render, 60000); } catch (e) { console.error(e); }
})();
