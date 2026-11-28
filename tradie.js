/* Everyday Australia: Tradie finder */
(function () {
  var d = document, pos = null;
  function $(id) { return d.getElementById(id); }
  var sub = $('tdsub'), loc = $('tdloc'), st = $('tdst'), filt = $('tdf');
  if (!sub) return;
  try { var saved = localStorage.getItem('ea_tradie_place'); if (saved) sub.value = saved; } catch (e) { }
  function mapUrl(q) {
    var where = sub.value.trim();
    if (pos) return 'https://www.google.com/maps/search/' + encodeURIComponent(q) + '/@' + pos.lat.toFixed(4) + ',' + pos.lng.toFixed(4) + ',13z';
    return 'https://www.google.com/maps/search/' + encodeURIComponent(q + (where ? ' near ' + where : ' near me'));
  }
  function refresh() { d.querySelectorAll('[data-trade]').forEach(function (a) { a.href = mapUrl(a.getAttribute('data-trade')); }); }
  sub.addEventListener('input', function () { pos = null; try { localStorage.setItem('ea_tradie_place', sub.value.trim()); } catch (e) { } refresh(); st.textContent = sub.value.trim() ? 'Searching near ' + sub.value.trim() + '.' : ''; });
  loc.addEventListener('click', function () {
    if (!navigator.geolocation) { st.textContent = 'Your browser cannot share location. Type your suburb instead.'; return; }
    st.textContent = 'Finding your location...';
    navigator.geolocation.getCurrentPosition(function (p) { pos = { lat: p.coords.latitude, lng: p.coords.longitude }; refresh(); st.textContent = 'Using your location. Tap any trade to see tradies near you on the map.'; },
      function () { st.textContent = 'Location was blocked. Type your suburb or postcode instead (location can be blocked inside some apps).'; }, { timeout: 15000, maximumAge: 600000 });
  });
  filt.addEventListener('input', function () {
    var q = filt.value.toLowerCase().trim();
    d.querySelectorAll('.tdl li').forEach(function (li) { li.hidden = q && li.getAttribute('data-t').indexOf(q) < 0; });
  });
  var q0 = new URLSearchParams(location.search).get('q'); if (q0) { filt.value = q0; filt.dispatchEvent(new Event('input')); }
  refresh();
})();
