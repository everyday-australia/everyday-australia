/* AusSteps travel page v3: pick a state by name or on the map, then see that state alone:
   its photo, its own map with numbered pins, and its places. Trip ideas filter by length. */
(function () {
  var d = document, view = d.getElementById('tgview'); if (!view) return;
  var sts = [].slice.call(d.querySelectorAll('.tgstate')), picks = d.querySelectorAll('.tgpk'), hots = d.querySelectorAll('.tghot');
  var chips = view.querySelectorAll('.tgfilter .aichip'), cnt = d.getElementById('tgcount'), cur = null, tag = 'all';
  function go(el, block) { setTimeout(function () { try { el.scrollIntoView({ behavior: 'smooth', block: block || 'start' }); } catch (e) { el.scrollIntoView(); } }, 60); }
  function mark(st) {
    picks.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.st === st ? 'true' : 'false'); });
    hots.forEach(function (a) { a.classList.toggle('on', a.dataset.st === st); a.classList.remove('tgme'); });
  }
  function filter() {
    if (!cur) return;
    var n = 0, all = cur.querySelectorAll('.tgplace');
    all.forEach(function (p, i) {
      var on = tag === 'all' || p.dataset.tags.indexOf(tag) > -1; p.hidden = !on; if (on) { n++; p.classList.add('in'); }
      if (p._mk) p._mk.getElement() && p._mk.getElement().classList.toggle('off', !on);
    });
    chips.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === tag ? 'true' : 'false'); });
    var bx = cur.querySelector('.tgmap'); if (bx && bx._map) declutter(bx._map, bx._mks);
    if (cnt) cnt.textContent = 'Showing ' + n + ' of ' + all.length + ' places in ' + cur.querySelector('h3').textContent + '.';
  }
  function select(st, scroll) {
    var t = d.getElementById('tour-' + st); if (!t) return null;
    sts.forEach(function (s) { s.hidden = s !== t; });
    cur = t; view.hidden = false; mark(st); filter(); setTimeout(function () { realMap(t); filter(); }, 80);
    t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
    if (scroll !== false) go(view);
    try { history.replaceState(null, '', '#tour-' + st); } catch (e) { }
    return t;
  }
  function back() { view.hidden = true; cur = null; mark(''); go(d.getElementById('tgstates')); try { history.replaceState(null, '', location.pathname); } catch (e) { } }
  picks.forEach(function (b) { b.addEventListener('click', function () { select(b.dataset.st); }); });
  hots.forEach(function (a) { a.classList.remove('tgme'); a.addEventListener('click', function (e) { e.preventDefault(); select(a.dataset.st); }); });
  d.querySelectorAll('.tgback').forEach(function (b) { b.addEventListener('click', back); });
  chips.forEach(function (b) { b.addEventListener('click', function () { tag = b.dataset.t; filter(); }); });
  /* Real map: OpenStreetMap tiles, one named pin per place. Tap a name for its photo, details and reviews. */
  var COL = { b: '#0ea5e9', n: '#16a34a', c: '#7c3aed', k: '#ea580c', l: '#d97706', f: '#e11d48' }, wcache = {};
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wiki(title) {
    if (wcache[title]) return wcache[title];
    return wcache[title] = fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title)).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { return { img: j.thumbnail && j.thumbnail.source, url: j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page }; })
      .catch(function () { return {}; });
  }
  function card(t, p) {
    var c = t.querySelector('.tgcard'); if (!c) return;
    var name = p.querySelector('h4').cloneNode(true), n = name.querySelector('.tgn'); if (n) n.remove();
    var desc = p.querySelector('p'), links = p.querySelector('.tglinks'), chips = p.querySelector('.tgchips');
    c.innerHTML = '<div class="tgcph" hidden><img alt="" loading="lazy"><a class="tgccr" rel="noopener" target="_blank">Photo: Wikipedia</a></div><div class="tgcb"><h4>' + name.innerHTML + '</h4>' +
      (desc ? '<p>' + desc.innerHTML + '</p>' : '') + (chips ? chips.outerHTML : '') + (links ? links.outerHTML : '') + '</div>';
    c.hidden = false; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    var q = p.dataset.wiki; if (!q) return;
    wiki(q).then(function (w) {
      if (!w.img || c.querySelector('h4').innerHTML !== name.innerHTML) return;
      var box = c.querySelector('.tgcph'), im = box.querySelector('img'), cr = box.querySelector('.tgccr');
      im.alt = name.textContent.trim(); im.onerror = function () { box.hidden = true; }; im.src = w.img; if (w.url) cr.href = w.url; box.hidden = false;
      var l = c.querySelector('.tglinks'); if (l && w.url) l.insertAdjacentHTML('beforeend', ' <a class="btn tgbtn" rel="noopener" target="_blank" href="' + esc(w.url) + '">About (Wikipedia)</a>');
    });
  }
  function declutter(map, mks) {
    var used = [];
    mks.forEach(function (m) {
      var el = m.getElement(); if (!el) return; el.classList.remove('nolab');
      if (el.classList.contains('off')) return;
      var r = el.getBoundingClientRect(), hit = used.some(function (u) { return !(r.right < u.left || r.left > u.right || r.bottom < u.top || r.top > u.bottom); });
      if (hit && !el.classList.contains('sel')) el.classList.add('nolab'); else used.push(r);
    });
  }
  var lf = null;
  function leaflet() {
    return lf || (lf = new Promise(function (ok) {
      var c = d.createElement('link'); c.rel = 'stylesheet'; c.href = 'leaflet.css'; d.head.appendChild(c);
      var j = d.createElement('script'); j.src = 'leaflet.js'; j.onload = ok; j.onerror = ok; d.head.appendChild(j);
    }));
  }
  function realMap(t) {
    var box = t.querySelector('.tgmap'); if (!box) return;
    if (!window.L) { leaflet().then(function () { if (window.L) { realMap(t); filter(); } }); return; }
    if (box._map) { box._map.invalidateSize(); declutter(box._map, box._mks); return; }
    var L = window.L, map = L.map(box, { scrollWheelZoom: false, zoomSnap: 0.25, attributionControl: true }), mks = [], pts = [];
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener" target="_blank">OpenStreetMap</a> contributors' }).addTo(map);
    var bad = 0, lay = null; map.eachLayer(function (l) { if (l.getTileUrl) lay = l; });
    if (lay) lay.on('tileerror', function () { if (++bad === 3 && !box.querySelector('.tgmapnote')) { var n = d.createElement('p'); n.className = 'tgmapnote'; n.textContent = 'The map background could not load here. The place names still work: tap one.'; box.appendChild(n); } });
    box._map = map; box._mks = mks; var w = box.querySelector('.tgmapwait'); if (w) w.remove();
    t.querySelectorAll('.tgplaces .tgplace[data-lat]').forEach(function (p) {
      var ll = [+p.dataset.lat, +p.dataset.lon], col = COL[(p.dataset.tags || 'c').charAt(0)] || '#2563eb';
      var m = L.marker(ll, { keyboard: true, title: p.querySelector('h4').textContent.replace(/^\d+/, '').trim(), riseOnHover: true,
        icon: L.divIcon({ className: 'tgmk', iconSize: null, iconAnchor: [9, 9], html: '<i style="background:' + col + '"></i><span>' + esc(p.dataset.short || '') + '</span>' }) }).addTo(map);
      m.on('click', function () {
        mks.forEach(function (x) { var e = x.getElement(); if (e) e.classList.remove('sel'); });
        m.getElement().classList.add('sel'); m.setZIndexOffset(1000);
        d.querySelectorAll('.tgplace.tgpick').forEach(function (x) { x.classList.remove('tgsel'); }); p.classList.add('tgsel');
        card(t, p); declutter(map, mks);
      });
      p._mk = m; mks.push(m); pts.push(ll);
    });
    map.fitBounds(pts, { paddingTopLeft: [60, 30], paddingBottomRight: [120, 40], maxZoom: 12 });
    map.on('zoomend moveend', function () { declutter(map, mks); });
    setTimeout(function () { map.invalidateSize(); declutter(map, mks); }, 250);
  }
  function show(p) {
    var t = p.closest('.tgstate'); realMap(t);
    if (!p._mk && !window.L) { leaflet().then(function () { if (window.L) { realMap(t); show(p); } }); return; }
    if (p._mk) { var box = t.querySelector('.tgmap'); box._map.setView(p._mk.getLatLng(), Math.max(box._map.getZoom(), 11)); p._mk.fire('click'); go(box); }
    else { p.hidden = false; p.classList.add('tgsel', 'in'); go(p, 'center'); }
  }
  d.querySelectorAll('.tgfood').forEach(function (b) { b.addEventListener('click', function () { tag = 'f'; filter(); var m = cur && cur.querySelector('.tgsmbox'); if (m) go(m); }); });
  d.querySelectorAll('.tgjump a').forEach(function (a) { a.addEventListener('click', function (e) { var t = d.getElementById(a.getAttribute('href').slice(1)); if (t) { e.preventDefault(); go(t); } }); });
  var sur = d.getElementById('tgsurprise');
  if (sur) sur.addEventListener('click', function () {
    var all = d.querySelectorAll('.tgstate .tgplace'), p = all[Math.floor(Math.random() * all.length)], s = p.closest('.tgstate');
    tag = 'all'; select(s.dataset.st, false); setTimeout(function () { show(p); }, 400);
  });
  d.querySelectorAll('.tgsph img').forEach(function (im) { function gone() { var b = im.closest('.tgsph'); if (b) b.hidden = true; } im.addEventListener('error', gone); if (im.complete && !im.naturalWidth) gone(); });
  if (location.hash.indexOf('#tour-') === 0) select(location.hash.slice(6), true);

  /* Long reading sections fold into tap-to-open rows so the page stays short. */
  ['Know before you go', 'New and recently opened', 'Trip ideas', 'Where to stay', 'Rent a car', 'Plan your trip'].forEach(function (name) {
    var h = [].filter.call(d.querySelectorAll('h2'), function (x) { return x.textContent.trim() === name; })[0]; if (!h) return;
    var body = [], n = h.nextElementSibling; while (n && n.tagName !== 'H2') { body.push(n); n = n.nextElementSibling; }
    if (!body.length) return;
    var b = d.createElement('button'); b.type = 'button'; b.className = 'tgfold'; b.setAttribute('aria-expanded', 'false'); b.innerHTML = h.innerHTML;
    h.innerHTML = ''; h.appendChild(b); h.classList.add('tgfoldh');
    function set(open) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); body.forEach(function (x) { x.classList.toggle('tgfolded', !open); }); }
    set(location.hash === '#' + h.id); b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
  });
  var tf = d.querySelectorAll('.tgtf .aichip'), trips = d.querySelectorAll('.tgtrip');
  tf.forEach(function (b) { b.addEventListener('click', function () {
    var l = b.dataset.l; trips.forEach(function (t) { t.hidden = !(l === 'all' || t.dataset.l === l); if (!t.hidden) t.classList.add('in'); });
    tf.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
  }); });
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anim = d.querySelectorAll('.tgtrip,.tgnew .tgplace');
  if (still || !('IntersectionObserver' in window)) { anim.forEach(function (x) { x.classList.add('in'); }); return; }
  d.documentElement.classList.add('tg-anim');
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  anim.forEach(function (x) { io.observe(x); });
})();

/* Seasons: the state maps follow the calendar. Southern Australia has four seasons; the tropical north has a wet and a dry. */
(function () {
  var d = document, root = d.documentElement, m;
  try { m = +new Intl.DateTimeFormat('en-AU', { month: 'numeric', timeZone: 'Australia/Sydney' }).format(new Date()); } catch (e) { m = new Date().getMonth() + 1; }
  var season = m === 12 || m <= 2 ? 'summer' : m <= 5 ? 'autumn' : m <= 8 ? 'winter' : 'spring';
  var wet = m >= 11 || m <= 4;
  root.setAttribute('data-tgseason', season); root.setAttribute('data-tgwet', wet ? '1' : '0');
  var span = { summer: 'December to February', autumn: 'March to May', winter: 'June to August', spring: 'September to November' };
  var north = { nt: 1, qld: 1, wa: 1 };
  d.querySelectorAll('.tgseason').forEach(function (p) {
    var st = (p.closest('.tgstate') || {}).dataset; st = st ? st.st : '';
    var t = 'Now: ' + season + ' (' + span[season] + ').';
    if (north[st]) t += ' In the tropical north it is the ' + (wet ? 'wet season (about November to April): expect heat, storms and some closed roads.' : 'dry season (about May to October): the best time for the north.');
    p.textContent = t;
  });
})();
