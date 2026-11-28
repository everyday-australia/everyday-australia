/* Everyday Australia: find driving schools near you (opens Google Maps search). Nothing is stored except your suburb on this device. */
(function () {
  var d = document;
  function $(id) { return d.getElementById(id); }
  var OPT = [['auto', 'Automatic car'], ['manual', 'Manual car'], ['female', 'Female instructor'], ['test', 'Test ready lessons'], ['overseas', 'Overseas licence holders'], ['nervous', 'Nervous or older learners'], ['truck', 'Truck or heavy vehicle'], ['motorbike', 'Motorbike']];
  var Q = { auto: 'automatic driving lessons', manual: 'manual driving lessons', female: 'female driving instructor', test: 'driving test preparation', overseas: 'driving lessons overseas licence', nervous: 'driving lessons nervous learners', truck: 'truck driving school', motorbike: 'motorcycle rider training' };
  var box = $('dvopt'), s = $('dvs'), lang = $('dvlang'), go = $('dvgo'), geo = $('dvgeo'), pos = null, picked = {};
  if (!box) return;
  OPT.forEach(function (o) {
    var b = d.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = o[1]; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { picked[o[0]] = !picked[o[0]]; b.setAttribute('aria-pressed', String(!!picked[o[0]])); b.style.fontWeight = picked[o[0]] ? '700' : ''; b.style.outline = picked[o[0]] ? '2px solid currentColor' : ''; });
    box.appendChild(b);
  });
  try { s.value = localStorage.getItem('ea_suburb') || ''; } catch (e) { }
  geo.addEventListener('click', function () {
    if (!navigator.geolocation) { geo.textContent = 'Location not available'; return; }
    geo.textContent = 'Finding you...';
    navigator.geolocation.getCurrentPosition(function (p) { pos = p.coords; geo.textContent = 'Using your location'; }, function () { geo.textContent = 'Location not allowed: type a suburb'; });
  });
  go.addEventListener('click', function () {
    var keys = Object.keys(picked).filter(function (k) { return picked[k]; });
    var what = keys.length ? keys.map(function (k) { return Q[k]; }).join(' ') : 'driving school';
    var l = (lang.value || '').trim().slice(0, 30); if (l) what = l + ' speaking ' + what;
    var where = (s.value || '').trim().slice(0, 60);
    try { if (where) localStorage.setItem('ea_suburb', where); } catch (e) { }
    var url;
    if (pos && !where) url = 'https://www.google.com/maps/search/' + encodeURIComponent(what) + '/@' + pos.latitude.toFixed(4) + ',' + pos.longitude.toFixed(4) + ',13z';
    else url = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(what + ' near ' + (where || 'me') + ' Australia');
    window.open(url, '_blank', 'noopener');
  });
})();
