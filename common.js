/* Ay Boşluğu web — ortak yardımcılar (tarayıcı ve Node) */
(function (root) {
  const TZ = 'Europe/Istanbul';
  const SIGNS = ['Koç','Boğa','İkizler','Yengeç','Aslan','Başak','Terazi','Akrep','Yay','Oğlak','Kova','Balık'];
  const SIGN_LOC = ["Koç'ta","Boğa'da","İkizler'de","Yengeç'te","Aslan'da","Başak'ta","Terazi'de","Akrep'te","Yay'da","Oğlak'ta","Kova'da","Balık'ta"];
  const SIGN_DAT = ["Koç'a","Boğa'ya","İkizler'e","Yengeç'e","Aslan'a","Başak'a","Terazi'ye","Akrep'e","Yay'a","Oğlak'a","Kova'ya","Balık'a"];
  const QN = { 0: 'Yeni Ay', 90: 'İlk Dördün', 180: 'Dolunay', 270: 'Son Dördün' };
  const MONTHS = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  const APP = 'https://apps.apple.com/tr/app/id6848296472';
  const PLAY = 'https://play.google.com/store/apps/details?id=com.aybosluk.app';
  function phaseName(a) {
    if (a < 6 || a >= 354) return 'Yeni Ay';
    if (a < 84) return 'Büyüyen Hilal';
    if (a < 96) return 'İlk Dördün';
    if (a < 174) return 'Büyüyen Ay';
    if (a < 186) return 'Dolunay';
    if (a < 264) return 'Küçülen Ay';
    if (a < 276) return 'Son Dördün';
    return 'Küçülen Hilal';
  }
  const parts = t => { const o = {}; new Intl.DateTimeFormat('tr-TR', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).forEach(p => o[p.type] = p.value); return o; };
  const hm = t => { const p = parts(t); return p.hour + ':' + p.minute; };
  const dayLabel = t => { const p = parts(t); return p.day + ' ' + MONTHS[p.month - 1] + ' ' + p.weekday; };
  const dayShort = t => { const p = parts(t); return p.day + ' ' + MONTHS[p.month - 1]; };
  const ymd = t => { const p = parts(t); return [p.year, p.month, p.day].map(Number); };
  const signAt = (Eph, t) => Math.floor(Eph.moonLon(t) / 30);
  // İstanbul saatiyle bir günün başlangıcı (UTC+3, yaz saati yok)
  const dayStartTR = t => { const [y, m, d] = ymd(t); return Date.UTC(y, m - 1, d) - 3 * 3600000; };
  const api = { TZ, SIGNS, SIGN_LOC, SIGN_DAT, QN, MONTHS, APP, PLAY, phaseName, parts, hm, dayLabel, dayShort, ymd, signAt, dayStartTR };
  if (typeof module !== 'undefined') module.exports = api; else root.AB = api;
})(this);
