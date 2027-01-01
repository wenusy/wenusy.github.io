const Eph = (() => {
  const A = (typeof Astronomy !== 'undefined') ? Astronomy : require('./astronomy.js');
  const D = d => new Date(d);
  const norm = a => ((a % 360) + 360) % 360;
  const sgn180 = a => { a = norm(a); return a > 180 ? a - 360 : a; };
  const H = 3600000, DAY = 86400000;
  const BODY = { sun: 'Sun', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' };

  const moon = ms => { const m = A.EclipticGeoMoon(D(ms)); return { lon: norm(m.lon), lat: m.lat }; };
  const moonLon = ms => norm(A.EclipticGeoMoon(D(ms)).lon);
  const planetLon = (name, ms) => name === 'moon' ? moonLon(ms) : norm(A.Ecliptic(A.GeoVector(A.Body[BODY[name]], D(ms), true)).elon);
  const sunLon = ms => planetLon('sun', ms);
  const speed = (name, ms) => sgn180(planetLon(name, ms + 43200000) - planetLon(name, ms - 43200000));
  const phaseAngle = ms => norm(A.MoonPhase(D(ms)));
  const illum = ms => A.Illumination(A.Body.Moon, D(ms)).phase_fraction;

  function bisect(f, a, b, it = 40) {
    let fa = f(a);
    for (let i = 0; i < it; i++) { const m = (a + b) / 2, fm = f(m); if ((fa <= 0) === (fm <= 0)) { a = m; fa = fm; } else b = m; }
    return (a + b) / 2;
  }

  // Ana fazlar: {t, q (0/90/180/270)}
  function phaseEvents(from, to) {
    const out = []; let q = A.SearchMoonQuarter(A.MakeTime(D(from)));
    while (q.time.date.getTime() < to) { out.push({ t: q.time.date.getTime(), q: q.quarter * 90 }); q = A.NextMoonQuarter(q); }
    return out;
  }

  function ingresses(from, to) {
    const out = []; const step = 2 * H;
    let l1 = moonLon(from);
    for (let t = from; t < to; t += step) {
      const l2 = moonLon(t + step);
      const s1 = Math.floor(l1 / 30), s2 = Math.floor(l2 / 30);
      if (s1 !== s2) { const b = s2 * 30; out.push({ t: bisect(x => sgn180(moonLon(x) - b), t, t + step), sign: s2 }); }
      l1 = l2;
    }
    return out;
  }

  const ASPECTS = [0, 60, 90, 120, 180];
  const TRAD = ['sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
  const MODERN = TRAD.concat(['uranus', 'neptune', 'pluto']);
  function moonAspects(from, to, planets) {
    const out = []; const step = H;
    const ts = []; for (let t = from - step; t <= to + step; t += step) ts.push(t);
    const ml = ts.map(moonLon);
    for (const p of planets) {
      // gezegenler yavaş: 6 saatte bir hesaplayıp ara değer al
      const pl = ts.map((t, i) => i % 6 === 0 || i === ts.length - 1 ? planetLon(p, t) : null);
      for (let i = 0; i < ts.length; i++) if (pl[i] === null) {
        const a = i - (i % 6), b = Math.min(a + 6, ts.length - 1); const f = (i - a) / (b - a);
        pl[i] = norm(pl[a] + sgn180(pl[b] - pl[a]) * f);
      }
      for (let i = 1; i < ts.length; i++) {
        const d0 = norm(ml[i - 1] - pl[i - 1]), d1 = norm(ml[i] - pl[i]);
        for (const asp of ASPECTS) for (const target of asp === 0 || asp === 180 ? [asp] : [asp, 360 - asp]) {
          const f1 = sgn180(d0 - target), f2 = sgn180(d1 - target);
          if (f1 <= 0 && f2 > 0 && Math.abs(f1) < 20) {
            // saat içinde gezegen neredeyse sabit: uçlarda gerçek değer, arada doğrusal (hata < 1 sn)
            const p0 = planetLon(p, ts[i - 1]), p1 = planetLon(p, ts[i]), dp = sgn180(p1 - p0), t0 = ts[i - 1];
            const tt = bisect(x => sgn180(norm(moonLon(x) - (p0 + dp * (x - t0) / step)) - target), ts[i - 1], ts[i], 14);
            if (tt >= from && tt < to) out.push({ t: tt, p, asp });
          }
        }
      }
    }
    return out.sort((a, b) => a.t - b.t);
  }

  function voids(from, to, planets, pre) {
    const ing = ingresses(from - 4 * DAY, to + 4 * DAY);
    const asps = pre ? pre.filter(a => planets.includes(a.p) && a.t >= from - 7 * DAY && a.t < to + 4 * DAY) : moonAspects(from - 7 * DAY, to + 4 * DAY, planets);
    const out = [];
    for (let i = 1; i < ing.length; i++) {
      const prevIng = ing[i - 1].t, cur = ing[i].t; let last = null;
      for (const a of asps) if (a.t > prevIng && a.t < cur) last = a;
      const start = last ? last.t : prevIng;
      if (cur > from && start < to) out.push({ start, end: cur, last, nextSign: ing[i].sign });
    }
    return out;
  }

  function retroPeriods(name, from, to) {
    const out = []; const step = DAY;
    let t = from - 120 * DAY; let s0 = speed(name, t); let cur = s0 < 0 ? { start: null } : null;
    for (t += step; t < to + 120 * DAY; t += step) {
      const s = speed(name, t);
      if (s0 >= 0 && s < 0) cur = { start: bisect(x => -speed(name, x), t - step, t, 22) };
      if (s0 < 0 && s >= 0 && cur) { cur.end = bisect(x => speed(name, x), t - step, t, 22); out.push(cur); cur = null; }
      s0 = s;
    }
    if (cur) { cur.end = null; out.push(cur); }
    if (name === 'mercury') for (const r of out) {
      if (!r.start || !r.end) continue;
      const lS = planetLon(name, r.start), lE = planetLon(name, r.end);
      const fPre = x => sgn180(planetLon(name, x) - lE);
      for (let x = r.start - 40 * DAY; x < r.start; x += DAY) if (fPre(x) <= 0 && fPre(x + DAY) > 0) { r.preShadow = bisect(fPre, x, x + DAY, 22); break; }
      const fPost = x => sgn180(planetLon(name, x) - lS);
      for (let x = r.end; x < r.end + 40 * DAY; x += DAY) if (fPost(x) <= 0 && fPost(x + DAY) > 0) { r.postShadow = bisect(fPost, x, x + DAY, 22); break; }
    }
    return out;
  }

  const LK = { penumbral: 'Yarıgölge Ay', partial: 'Parçalı Ay', total: 'Tam Ay' };
  const SK = { partial: 'Parçalı Güneş', annular: 'Halkalı Güneş', total: 'Tam Güneş', hybrid: 'Melez Güneş' };
  function eclipses(from, to) {
    const out = [];
    let e = A.SearchLunarEclipse(A.MakeTime(D(from)));
    while (e.peak.date.getTime() < to) { out.push({ t: e.peak.date.getTime(), kind: LK[e.kind] || 'Ay' }); e = A.NextLunarEclipse(e.peak); }
    let s = A.SearchGlobalSolarEclipse(A.MakeTime(D(from)));
    while (s.peak.date.getTime() < to) { out.push({ t: s.peak.date.getTime(), kind: SK[s.kind] || 'Güneş' }); s = A.NextGlobalSolarEclipse(s.peak); }
    return out.sort((a, b) => a.t - b.t);
  }

  // Konuma göre doğuş/batış (from: aranacak başlangıç anı)
  function riseSet(body, from, lat, lon, days = 1.2) {
    const obs = new A.Observer(lat, lon, 0);
    const r = A.SearchRiseSet(A.Body[body], obs, +1, A.MakeTime(D(from)), days);
    const s = A.SearchRiseSet(A.Body[body], obs, -1, A.MakeTime(D(from)), days);
    return { rise: r ? r.date.getTime() : null, set: s ? s.date.getTime() : null };
  }

  // Ay'ın gökyüzündeki görünümü (aydınlık kenar yönü) — gözlemciye göre
  function moonGeometry(ms, lat, lon) {
    const DEG = Math.PI / 180, date = D(ms);
    const obs = new A.Observer(lat, lon, 0);
    const ill = A.Illumination(A.Body.Moon, date);
    const m = A.Equator(A.Body.Moon, date, obs, true, true), s = A.Equator(A.Body.Sun, date, obs, true, true);
    const raM = m.ra * 15 * DEG, decM = m.dec * DEG, raS = s.ra * 15 * DEG, decS = s.dec * DEG;
    const pa = Math.atan2(Math.cos(decS) * Math.sin(raS - raM), Math.sin(decS) * Math.cos(decM) - Math.cos(decS) * Math.sin(decM) * Math.cos(raS - raM));
    const lst = (A.SiderealTime(date) * 15 + lon) * DEG, Hh = lst - raM, phi = lat * DEG;
    const q = Math.atan2(Math.sin(Hh), Math.tan(phi) * Math.cos(decM) - Math.sin(decM) * Math.cos(Hh));
    const hor = A.Horizon(date, obs, m.ra, m.dec, 'normal');
    return { phaseAngle: ill.phase_angle, frac: ill.phase_fraction, limbAngle: (pa - q) / DEG, northAngle: -q / DEG, alt: hor.altitude };
  }

  return { A, norm, sgn180, sunLon, moon, moonLon, planetLon, speed, phaseAngle, illum, phaseEvents, ingresses, moonAspects, voids, retroPeriods, eclipses, riseSet, moonGeometry, TRAD, MODERN, H, DAY };
})();
if(typeof module!=='undefined')module.exports=Eph;
