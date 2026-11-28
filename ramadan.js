/* Everyday Australia: Ramadan and Eid. Approximate prayer times (Muslim World League: Fajr 18, Isha 17) calculated on your device. */
(function () {
  var d = document;
  function $(id) { return d.getElementById(id); }
  function el(t, c, txt) { var e = d.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  var START = Date.UTC(2027, 1, 8); // expected 1 Ramadan 1448, subject to moon sighting
  var CITIES = [['Sydney', -33.87, 151.21, 'Australia/Sydney'], ['Melbourne', -37.81, 144.96, 'Australia/Melbourne'], ['Brisbane', -27.47, 153.03, 'Australia/Brisbane'], ['Perth', -31.95, 115.86, 'Australia/Perth'], ['Adelaide', -34.93, 138.6, 'Australia/Adelaide'], ['Canberra', -35.28, 149.13, 'Australia/Sydney'], ['Hobart', -42.88, 147.33, 'Australia/Hobart'], ['Darwin', -12.46, 130.84, 'Australia/Darwin'], ['Gold Coast', -28.02, 153.4, 'Australia/Brisbane'], ['Newcastle', -32.93, 151.78, 'Australia/Sydney'], ['Wollongong', -34.42, 150.89, 'Australia/Sydney'], ['Geelong', -38.15, 144.36, 'Australia/Melbourne'], ['Cairns', -16.92, 145.77, 'Australia/Brisbane'], ['Townsville', -19.26, 146.82, 'Australia/Brisbane'], ['Toowoomba', -27.56, 151.95, 'Australia/Brisbane']];
  var R = Math.PI / 180;
  function sun(jd) {
    var D = jd - 2451545.0, g = (357.529 + 0.98560028 * D) * R, q = 280.459 + 0.98564736 * D;
    var L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * R, e = (23.439 - 0.00000036 * D) * R;
    var RA = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / R / 15; RA = ((RA % 24) + 24) % 24;
    var eq = q / 15 - RA; eq = eq - 24 * Math.round(eq / 24);
    return { decl: Math.asin(Math.sin(e) * Math.sin(L)), eq: eq };
  }
  function times(y, m, dd, lat, lng, asrF) {
    var jd = Date.UTC(y, m, dd) / 86400000 + 2440587.5; // 0h UTC
    var s = sun(jd + 0.5 - lng / 360), noon = 12 - lng / 15 - s.eq, la = lat * R;
    function T(dep) { var c = (-Math.sin(dep * R) - Math.sin(s.decl) * Math.sin(la)) / (Math.cos(s.decl) * Math.cos(la)); return Math.acos(Math.max(-1, Math.min(1, c))) / R / 15; }
    var asrAlt = Math.atan(1 / (asrF + Math.tan(Math.abs(la - s.decl)))) / R;
    var h = { fajr: noon - T(18), sunrise: noon - T(0.833), dhuhr: noon + 2 / 60, asr: noon + T(-asrAlt), maghrib: noon + T(0.833) + 1 / 60, isha: noon + T(17) };
    var o = {}; for (var k in h) o[k] = new Date(Date.UTC(y, m, dd) + h[k] * 3600000); return o;
  }
  function fmt(dt, tz) { try { return dt.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: tz || undefined }); } catch (e) { return dt.toLocaleTimeString(); } }
  // countdown
  var c = $('rmc'); if (c) { var now = Date.now(), days = Math.ceil((START - now) / 86400000); c.textContent = days > 0 ? 'About ' + days + ' days to go until the expected start, Monday 8 February 2027 (subject to the moon sighting).' : (days > -30 ? 'Ramadan Mubarak. Ramadan is expected to be under way.' : 'Ramadan 1448 has passed. Check back for next year.'); }
  var sel = $('rmcity'), asr = $('rmasr'), out = $('rmout'), place = null;
  if (sel) {
    CITIES.forEach(function (x, i) { var o = el('option', null, x[0]); o.value = i; sel.appendChild(o); });
    try { var sv = localStorage.getItem('ea_rmcity'); if (sv && CITIES[sv]) sel.value = sv; } catch (e) { }
    function cur() { return place || CITIES[sel.value]; }
    function row(tb, cells, th) { var tr = el('tr'); cells.forEach(function (v, i) { tr.appendChild(el(i === 0 || th ? 'th' : 'td', null, v)); }); tb.appendChild(tr); }
    function render() {
      var p = cur(), f = +asr.value, tz = p[3]; out.textContent = '';
      var n = new Date(), t = times(n.getFullYear(), n.getMonth(), n.getDate(), p[1], p[2], f);
      out.appendChild(el('h3', null, 'Today in ' + p[0]));
      var w = el('div'); w.style.overflowX = 'auto'; var tb = el('table', 'rates'), b = el('tbody');
      [['Fajr (sehri ends)', 'fajr'], ['Sunrise', 'sunrise'], ['Dhuhr', 'dhuhr'], ['Asr', 'asr'], ['Maghrib (iftar)', 'maghrib'], ['Isha', 'isha']].forEach(function (r) { row(b, [r[0], fmt(t[r[1]], tz)]); });
      tb.appendChild(b); w.appendChild(tb); out.appendChild(w);
      out.appendChild(el('h3', null, 'Ramadan timetable (expected dates)'));
      var w2 = el('div'); w2.style.overflowX = 'auto'; var tb2 = el('table', 'rates'), hd = el('thead'), b2 = el('tbody');
      row(hd, ['Day', 'Date', 'Sehri ends', 'Iftar'], true); tb2.appendChild(hd);
      for (var i = 0; i < 30; i++) {
        var dt = new Date(START + i * 86400000), x = times(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), p[1], p[2], f);
        row(b2, [String(i + 1), dt.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }), fmt(x.fajr, tz), fmt(x.maghrib, tz)]);
      }
      tb2.appendChild(b2); w2.appendChild(tb2); out.appendChild(w2);
      out.appendChild(el('p', 'mut', 'If Ramadan starts a day later, each time moves down one row. Day 30 only happens if the month has 30 days.'));
    }
    sel.addEventListener('change', function () { place = null; try { localStorage.setItem('ea_rmcity', sel.value); } catch (e) { } render(); });
    asr.addEventListener('change', render);
    var g = $('rmgeo');
    if (g) g.addEventListener('click', function () {
      if (!navigator.geolocation) { g.textContent = 'Location not available'; return; }
      g.textContent = 'Finding you...';
      navigator.geolocation.getCurrentPosition(function (pos) { place = ['your location', pos.coords.latitude, pos.coords.longitude, undefined]; g.textContent = 'Using your location'; render(); }, function () { g.textContent = 'Location not allowed: pick a city'; });
    });
    render();
  }
  // Eid card
  var cv = $('eidc'); if (!cv || !cv.getContext) return;
  var cx = cv.getContext('2d'), nm = $('eidname'), msg = $('eidmsg');
  function draw() {
    var W = 1080, gr = cx.createLinearGradient(0, 0, 0, W); gr.addColorStop(0, '#063b2c'); gr.addColorStop(1, '#0d6b4f'); cx.fillStyle = gr; cx.fillRect(0, 0, W, W);
    cx.fillStyle = 'rgba(255,255,255,.85)'; for (var i = 0; i < 60; i++) { var sx = (i * 397) % W, sy = (i * 211) % 520; cx.beginPath(); cx.arc(sx, sy, (i % 3) + 1.5, 0, 7); cx.fill(); }
    cx.fillStyle = '#f2c94c'; cx.beginPath(); cx.arc(540, 330, 150, 0, 7); cx.fill(); cx.fillStyle = '#0a4d39'; cx.beginPath(); cx.arc(600, 290, 140, 0, 7); cx.fill();
    cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.font = '700 104px system-ui, sans-serif'; cx.fillText(msg.value, 540, 660, 980);
    cx.font = '400 52px system-ui, sans-serif'; var n = (nm.value || '').trim(); if (n) cx.fillText('From ' + n.replace(/^from\s+/i, ''), 540, 770, 980);
    cx.font = '400 34px system-ui, sans-serif'; cx.fillStyle = 'rgba(255,255,255,.8)'; cx.fillText('Made free with Everyday Australia', 540, 1010);
  }
  nm.addEventListener('input', draw); msg.addEventListener('change', draw); draw();
  function blob(cb) { cv.toBlob(function (b) { cb(b); }, 'image/png'); }
  $('eiddl').addEventListener('click', function () { var a = d.createElement('a'); a.download = 'eid-card.png'; a.href = cv.toDataURL('image/png'); d.body.appendChild(a); a.click(); a.remove(); });
  $('eidshare').addEventListener('click', function () {
    blob(function (b) {
      var file; try { file = new File([b], 'eid-card.png', { type: 'image/png' }); } catch (e) { }
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: msg.value }).catch(function () { }); }
      else { $('eiddl').click(); }
    });
  });
})();
