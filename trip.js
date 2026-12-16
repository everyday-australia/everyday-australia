/* LittleGumTree: Plan a trip. Opens Google Maps directions; nothing is stored or sent to us. */
(function () {
  var f = document.getElementById('tripf'); if (!f) return;
  var from = document.getElementById('tfrom'), to = document.getElementById('tto'), pick = {};
  if (window.EA_placeSuggest) {
    window.EA_placeSuggest(from, function (la, lo) { pick.from = la + ',' + lo; });
    window.EA_placeSuggest(to, function (la, lo) { pick.to = la + ',' + lo; });
  }
  from.addEventListener('input', function () { pick.from = null; }); to.addEventListener('input', function () { pick.to = null; });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var dest = pick.to || to.value.trim(); if (!dest) { to.focus(); return; }
    var m = (f.querySelector('input[name=tm]:checked') || {}).value || 'transit';
    var u = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dest + (pick.to ? '' : ', Australia')) + '&travelmode=' + m;
    var o = pick.from || from.value.trim(); if (o) u += '&origin=' + encodeURIComponent(o + (pick.from ? '' : ', Australia'));
    window.open(u, '_blank', 'noopener');
  });
})();
