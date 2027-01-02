/* Ana sayfa: şu an Ay boşluğu var mı? Canlı geri sayım, şehir seçimi */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var CITIES = [
    ['İstanbul', 'Europe/Istanbul'], ['Ankara', 'Europe/Istanbul'], ['İzmir', 'Europe/Istanbul'], ['Bursa', 'Europe/Istanbul'],
    ['Antalya', 'Europe/Istanbul'], ['Adana', 'Europe/Istanbul'], ['Konya', 'Europe/Istanbul'], ['Gaziantep', 'Europe/Istanbul'],
    ['Kayseri', 'Europe/Istanbul'], ['Samsun', 'Europe/Istanbul'], ['Trabzon', 'Europe/Istanbul'], ['Diyarbakır', 'Europe/Istanbul'],
    ['Eskişehir', 'Europe/Istanbul'], ['Mersin', 'Europe/Istanbul'], ['Erzurum', 'Europe/Istanbul'], ['Van', 'Europe/Istanbul'],
    ['Lefkoşa', 'Asia/Nicosia'], ['Bakü', 'Asia/Baku'], ['Berlin', 'Europe/Berlin'], ['Köln', 'Europe/Berlin'], ['Münih', 'Europe/Berlin'],
    ['Amsterdam', 'Europe/Amsterdam'], ['Brüksel', 'Europe/Brussels'], ['Paris', 'Europe/Paris'], ['Viyana', 'Europe/Vienna'],
    ['Zürih', 'Europe/Zurich'], ['Stockholm', 'Europe/Stockholm'], ['Londra', 'Europe/London'], ['Dubai', 'Asia/Dubai'],
    ['New York', 'America/New_York'], ['Los Angeles', 'America/Los_Angeles'], ['Sidney', 'Australia/Sydney']
  ];
  var KEY = 'ayb.city', sel = $('city'), idx = 0;
  try { var s = localStorage.getItem(KEY); if (s !== null && CITIES[+s]) idx = +s; else {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone; var f = CITIES.findIndex(function (c) { return c[1] === tz; }); if (f > 0) idx = f; } } catch (e) {}
  sel.innerHTML = CITIES.map(function (c, i) { return '<option value="' + i + '"' + (i === idx ? ' selected' : '') + '>' + c[0] + '</option>'; }).join('');
  sel.addEventListener('change', function () { idx = +sel.value; try { localStorage.setItem(KEY, idx); } catch (e) {} draw(true); });

  var MON = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  function P(t) { var o = {}; new Intl.DateTimeFormat('tr-TR', { timeZone: CITIES[idx][1], year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).forEach(function (p) { o[p.type] = p.value; }); return o; }
  function hm(t) { var p = P(t); return p.hour + ':' + p.minute; }
  function dkey(t) { var p = P(t); return p.year + '-' + p.month + '-' + p.day; }
  function dlab(t, now) {
    var k = dkey(t); if (k === dkey(now)) return 'Bugün'; if (k === dkey(now + 864e5)) return 'Yarın';
    var p = P(t); return p.day + ' ' + MON[p.month - 1] + ' ' + p.weekday;
  }
  var MS = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'], WS = {Pazartesi:'Pzt',Salı:'Sal','Çarşamba':'Çar','Perşembe':'Per',Cuma:'Cum',Cumartesi:'Cmt',Pazar:'Paz'};
  function dshort(t, now) { var k = dkey(t); if (k === dkey(now)) return 'Bugün'; if (k === dkey(now + 864e5)) return 'Yarın'; var p = P(t); return p.day + ' ' + MS[p.month - 1] + ' ' + (WS[p.weekday] || ''); }
  function dur(ms) {
    var m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60), d = Math.floor(h / 24);
    if (d) return d + ' gün ' + (h % 24) + ' sa';
    return h ? h + ' sa ' + (m % 60) + ' dk' : (m % 60) + ' dk';
  }
  function clock(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    var z = function (n) { return String(n).padStart(2, '0'); };
    if (h >= 24) return Math.floor(h / 24) + ' gün ' + (h % 24) + ':' + z(m);
    return (h ? h + ':' : '') + z(m) + ':' + z(x);
  }
  var VS = [], built = 0;
  function list(now) {
    if (!VS.length || now - built > 6 * 3600e3) { VS = Eph.voids(now - 3 * 864e5, now + 20 * 864e5, Eph.TRAD); built = now; }
    return VS;
  }
  function span(v, now) {
    var a = dlab(v.start, now), b = dlab(v.end, now);
    return a + ' ' + hm(v.start) + ' – ' + (a === b ? '' : b + ' ') + hm(v.end);
  }
  function draw(full) {
    var now = Date.now(), vs = list(now);
    var cur = vs.filter(function (v) { return now >= v.start && now < v.end; })[0];
    var up = vs.filter(function (v) { return v.start > now; });
    var nx = up[0], card = $('now');
    card.className = 'now ' + (cur ? 'in' : 'out');
    if (cur) {
      $('st').textContent = 'Şu an Ay boşlukta';
      $('cdl').textContent = 'Boşluğun bitmesine';
      $('cd').textContent = clock(cur.end - now);
      $('when').textContent = span(cur, now) + ' · Ay sonra ' + AB.SIGN_DAT[cur.nextSign] + ' geçiyor';
      $('bar').style.width = Math.min(100, (now - cur.start) / (cur.end - cur.start) * 100) + '%';
      $('tip').textContent = 'Yeni bir işe başlamayı, imzayı ve önemli alışverişi boşluk bitene kadar ertele (bitiş: saat ' + hm(cur.end) + ').';
    } else {
      $('st').textContent = 'Şu an Ay boşluğu yok';
      $('cdl').textContent = nx ? 'Sıradaki boşluğa' : '';
      $('cd').textContent = nx ? clock(nx.start - now) : '—';
      $('when').textContent = nx ? span(nx, now) + ' · ' + dur(nx.end - nx.start) + ' sürecek' : '';
      $('bar').style.width = '0';
      $('tip').textContent = 'Planladığın işe başlamak için uygun bir zaman.';
    }
    if (full !== false) {
      $('city-note').textContent = CITIES[idx][1] === 'Europe/Istanbul' ? 'Türkiye saati. Ay boşluğu Türkiye\'nin her şehrinde aynı saatte yaşanır.' : CITIES[idx][0] + ' yerel saatiyle.';
      $('date').textContent = dlab(now, now + 3 * 864e5);
      var rows = (cur ? [cur] : []).concat(up).slice(0, 8);
      $('rows').innerHTML = rows.map(function (v) {
        var live = v === cur;
        return '<tr' + (live ? ' class="live"' : '') + '><td>' + dshort(v.start, now) + '</td><td><b>' + hm(v.start) + '</b></td><td><b>' + hm(v.end) + '</b>' + (dkey(v.end) !== dkey(v.start) ? ' <small>' + dshort(v.end, now) + '</small>' : '') + '</td><td>' + dur(v.end - v.start) + '</td></tr>';
      }).join('');
      var pa = Eph.phaseAngle(now);
      $('moonline').textContent = 'Ay ' + AB.SIGN_LOC[AB.signAt(Eph, now)] + ' · ' + AB.phaseName(pa) + ' · %' + Math.round(Eph.illum(now) * 100) + ' aydınlık';
      var f = 'moon/' + String(Math.round(pa / 360 * 236) % 236).padStart(3, '0') + '.webp', im = $('mimg');
      if (im.getAttribute('src') !== f) im.src = f;
    }
  }
  try { draw(true); var n = 0; setInterval(function () { n++; draw(n % 60 === 0); }, 1000); } catch (e) { console.error(e); }
})();
