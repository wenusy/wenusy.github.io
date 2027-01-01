/* Ay boşluğu saatleri: durum kutusu, şu an süren ve sıradaki boşluk */
(function () {
  var now = Date.now();
  try { voidBox(now); } catch (e) { console.error(e); }
  var rows = document.querySelectorAll('tr[data-s]'), marked = false;
  rows.forEach(function (r) {
    var s = +r.dataset.s, e = +r.dataset.e;
    if (now >= s && now < e) r.className = 'now';
    else if (!marked && s > now) { r.className = 'next'; marked = true; }
  });
})();
