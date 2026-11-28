/* Everyday Australia: find cheap halal food near you (opens a Google Maps search). Only your suburb is saved, on this device. */
(function () {
  var d = document;
  function $(id) { return d.getElementById(id); }
  var s = $('ecs'), c = $('ecc'), go = $('ecgo'), geo = $('ecgeo'), box = $('ecb'), pos = null, picked = {};
  if (!go) return;
  try { s.value = localStorage.getItem('ea_suburb') || ''; } catch (e) { }
  [].forEach.call(box.querySelectorAll('[data-b]'), function (b) {
    b.addEventListener('click', function () { var k = b.getAttribute('data-b'); picked[k] = !picked[k]; b.setAttribute('aria-pressed', String(!!picked[k])); b.style.fontWeight = picked[k] ? '700' : ''; b.style.outline = picked[k] ? '2px solid currentColor' : ''; });
  });
  geo.addEventListener('click', function () {
    if (!navigator.geolocation) { geo.textContent = 'Location not available'; return; }
    geo.textContent = 'Finding you...';
    navigator.geolocation.getCurrentPosition(function (p) { pos = p.coords; geo.textContent = 'Using your location'; }, function () { geo.textContent = 'Location not allowed: type a suburb'; });
  });
  go.addEventListener('click', function () {
    var food = c.value === 'Any' ? 'restaurant' : c.value.toLowerCase();
    var extra = Object.keys(picked).filter(function (k) { return picked[k]; }).join(' ');
    var what = ('halal ' + food + ' ' + extra).replace(/\s+/g, ' ').trim();
    var where = (s.value || '').trim().slice(0, 60);
    try { if (where) localStorage.setItem('ea_suburb', where); } catch (e) { }
    var url = (pos && !where) ? 'https://www.google.com/maps/search/' + encodeURIComponent(what) + '/@' + pos.latitude.toFixed(4) + ',' + pos.longitude.toFixed(4) + ',14z'
      : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(what + ' near ' + (where || 'me') + ' Australia');
    window.open(url, '_blank', 'noopener');
  });
})();
