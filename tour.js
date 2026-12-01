/* AusSteps tour guide: your state first, map hotspots open their state, and filters by interest. */
(function () {
  var d = document, sts = d.querySelectorAll('.tgstate'); if (!sts.length) return;
  var st = ''; try { st = localStorage.getItem('ea_state') || ''; } catch (e) { }
  var mine = st && d.getElementById('tour-' + st);
  if (mine) { mine.open = true; mine.parentNode.insertBefore(mine, sts[0]); } else sts[0].open = true;
  d.querySelectorAll('.tghot').forEach(function (a) {
    if (a.dataset.st === st) a.classList.add('tgme');
    a.addEventListener('click', function () { var t = d.getElementById('tour-' + a.dataset.st); if (t) t.open = true; });
  });
  if (location.hash.indexOf('#tour-') === 0) { var h = d.getElementById(location.hash.slice(1)); if (h) h.open = true; }
  var chips = d.querySelectorAll('.tgfilter .aichip'), places = d.querySelectorAll('.tgplace'), cnt = d.getElementById('tgcount');
  function show(t) {
    var n = 0;
    places.forEach(function (p) { var on = t === 'all' || p.dataset.tags.indexOf(t) > -1; p.hidden = !on; if (on) n++; });
    chips.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === t ? 'true' : 'false'); });
    if (t !== 'all') sts.forEach(function (s) { if (s.querySelector('.tgplace:not([hidden])')) s.open = true; });
    if (cnt) cnt.textContent = 'Showing ' + n + ' places.';
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.t); }); });
  show('all');
})();
