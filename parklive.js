/* LittleGumTree: free on-street parking bays in central Melbourne, from City of Melbourne open data (CC BY).
   Tap the map (or use your location) to list bays whose in-ground sensor reports no car. Data can be late or wrong: the sign on the street is the rule. */
(function () {
  var d = document, box = d.getElementById('plmap'); if (!box) return;
  var out = d.getElementById('plout'), API = 'https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/on-street-parking-bay-sensors/records';
  var map, layer, ring, busy = false;
  function say(t) { out.textContent = t; }
  function load(cb) {
    if (window.L) return cb();
    var c = d.createElement('link'); c.rel = 'stylesheet'; c.href = 'leaflet.css'; d.head.appendChild(c);
    var j = d.createElement('script'); j.src = 'leaflet.js'; j.onload = cb; j.onerror = function () { say('The map could not load. Please try again later.'); }; d.head.appendChild(j);
  }
  function pt(r) { var g = r.location || r.geo_point_2d || {}; var la = +(g.lat != null ? g.lat : r.lat), lo = +(g.lon != null ? g.lon : r.lon); return isFinite(la) && isFinite(lo) ? [la, lo] : null; }
  function when(r) { var t = r.status_timestamp || r.lastupdated; if (!t) return ''; var x = new Date(t); if (isNaN(x)) return ''; var m = Math.round((Date.now() - x) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; }
  function find(ll) {
    if (busy) return; busy = true; say('Looking for free bays…');
    var q = 'within_distance(location, geom\'POINT(' + ll.lng.toFixed(5) + ' ' + ll.lat.toFixed(5) + ')\', 350m) and status_description="Unoccupied"';
    fetch(API + '?limit=100&where=' + encodeURIComponent(q)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var rows = j.results || j.records || []; layer.clearLayers(); if (ring) ring.remove();
      ring = L.circle(ll, { radius: 350, color: '#1d4ed8', weight: 2, fillOpacity: .05 }).addTo(map);
      var n = 0;
      rows.forEach(function (r) { r = r.record && r.record.fields ? r.record.fields : r; var p = pt(r); if (!p) return; n++;
        L.circleMarker(p, { radius: 8, color: '#fff', weight: 2, fillColor: '#16a34a', fillOpacity: 1 }).addTo(layer)
          .bindPopup('<b>Free bay</b>' + (r.zone_number ? '<br>Zone ' + String(r.zone_number).replace(/[<>&]/g, '') : '') + (when(r) ? '<br>Sensor updated ' + when(r) : '') + '<br><a rel="noopener" target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=' + p[0] + ',' + p[1] + '">Directions</a>'); });
      say(n ? n + ' free bay' + (n > 1 ? 's' : '') + ' with sensors within 350 metres. Tap a green dot. Always read the sign before you leave the car.' : 'No free sensor bays within 350 metres right now. Tap another spot on the map.');
      map.fitBounds(ring.getBounds());
    }).catch(function () { say('Live parking data is not available right now. It only covers central Melbourne. Try again in a minute.'); }).then(function () { busy = false; });
  }
  load(function () {
    map = L.map(box, { scrollWheelZoom: false }).setView([-37.8136, 144.9631], 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener" target="_blank">OpenStreetMap</a> contributors · Parking data: City of Melbourne, CC BY' }).addTo(map);
    layer = L.layerGroup().addTo(map); var w = box.querySelector('.tgmapwait'); if (w) w.remove();
    map.on('click', function (e) { find(e.latlng); });
    say('Tap the map where you want to park.');
    var me = d.getElementById('plme');
    if (me) me.addEventListener('click', function () {
      if (!navigator.geolocation) return say('Your phone did not share a location. Tap the map instead.');
      say('Finding you…');
      navigator.geolocation.getCurrentPosition(function (p) { var ll = L.latLng(p.coords.latitude, p.coords.longitude); map.setView(ll, 17); find(ll); }, function () { say('Your phone did not share a location. Tap the map instead.'); }, { timeout: 10000 });
    });
    var cbd = d.getElementById('plcbd'); if (cbd) cbd.addEventListener('click', function () { find(map.getCenter()); });
  });
})();
