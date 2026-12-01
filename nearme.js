{
// Near me finder: OpenStreetMap data via Overpass, place search via Nominatim, map via Leaflet.
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const CATS = [
  {id: 'school', name: 'Schools', q: ['nwr["amenity"="school"]'], on: true, check: ['My School (compare schools)', 'https://www.myschool.edu.au/']},
  {id: 'college', name: 'Colleges and universities', q: ['nwr["amenity"~"^(college|university)$"]'], on: false, check: null},
  {id: 'childcare', name: 'Childcare and preschool', q: ['nwr["amenity"~"^(kindergarten|childcare)$"]'], on: false, check: ['Starting Blocks (childcare ratings)', 'https://www.startingblocks.gov.au/']},
  {id: 'train', name: 'Train and metro stations', q: ['nwr["railway"="station"]'], on: true, check: ['Transport NSW trip planner', 'https://transportnsw.info/trip']},
  {id: 'bus', name: 'Bus stations and stops', q: ['nwr["amenity"="bus_station"]', 'node["highway"="bus_stop"]'], on: true, check: ['Transport NSW trip planner', 'https://transportnsw.info/trip']},
  {id: 'gp', name: 'GPs and clinics', q: ['nwr["amenity"="doctors"]', 'nwr["healthcare"="doctor"]', 'nwr["amenity"="clinic"]'], on: true, check: ['healthdirect Service Finder (bulk billing, hours)', 'https://www.healthdirect.gov.au/australian-health-services']},
  {id: 'hospital', name: 'Hospitals', q: ['nwr["amenity"="hospital"]'], on: true, check: ['healthdirect Service Finder', 'https://www.healthdirect.gov.au/australian-health-services']},
  {id: 'pharmacy', name: 'Pharmacies', q: ['nwr["amenity"="pharmacy"]'], on: true, check: ['healthdirect Service Finder (opening hours)', 'https://www.healthdirect.gov.au/australian-health-services']},
  {id: 'fuel', name: 'Fuel stations', q: ['nwr["amenity"="fuel"]'], on: false, check: ['NSW FuelCheck (live fuel prices)', 'https://www.fuelcheck.nsw.gov.au/']},
  {id: 'ev', name: 'EV chargers', q: ['nwr["amenity"="charging_station"]'], on: false, check: null},
  {id: 'parking', name: 'Parking', q: ['nwr["amenity"="parking"]'], on: false, check: null},
  {id: 'police', name: 'Police stations', q: ['nwr["amenity"="police"]'], on: false, check: null},
  {id: 'library', name: 'Libraries', q: ['nwr["amenity"="library"]'], on: false, check: null},
  {id: 'bank', name: 'Banks and money transfer', q: ['nwr["amenity"="bank"]', 'nwr["amenity"="money_transfer"]', 'nwr["amenity"="bureau_de_change"]'], on: false, check: null},
  {id: 'supermarket', name: 'Supermarkets and groceries', q: ['nwr["shop"~"^(supermarket|greengrocer|convenience)$"]'], on: false, check: ['How to save on groceries', 'groceries-shopping-australia.html']},
  {id: 'halal', name: 'Halal food and butchers', q: ['nwr["diet:halal"~"^(yes|only)$"]', 'nwr["shop"="butcher"]["butcher"="halal"]'], on: false, check: ['Halal certification explained', 'groceries-shopping-australia.html#halal-food']},
  {id: 'shops', name: 'Shopping centres and department stores', q: ['nwr["shop"~"^(mall|department_store|variety_store)$"]'], on: false, check: ['Your rights: refunds and lay-by', 'consumer-rights-refunds-australia.html']},
  {id: 'trades', name: 'Tradies and repairs', q: ['nwr["craft"~"^(electrician|plumber|hvac|builder|carpenter|painter|roofer|tiler|plasterer|glazier|locksmith|gardener|stonemason|metal_construction|window_construction|floorer|insulation|sweep|handyman)$"]', 'nwr["shop"~"^(car_repair|locksmith)$"]'], on: false, check: ['Check a licence (Service NSW)', 'https://www.service.nsw.gov.au/transaction/check-builder-or-tradespersons-licence']},
  {id: 'hardware', name: 'Hardware stores', q: ['nwr["shop"~"^(hardware|doityourself)$"]'], on: false, check: null},
  {id: 'market', name: 'Markets', q: ['nwr["amenity"="marketplace"]'], on: false, check: null},
  {id: 'park', name: 'Parks and playgrounds', q: ['nwr["leisure"~"^(park|playground)$"]'], on: false, check: null},
  {id: 'worship', name: 'Places of worship', q: ['nwr["amenity"="place_of_worship"]'], on: false, check: null},
  {id: 'beach', name: 'Beaches', q: ['nwr["natural"="beach"]'], on: false, check: ['Beachsafe: is it patrolled today?', 'https://beachsafe.org.au']},
  {id: 'vet', name: 'Vets and animal hospitals', q: ['nwr["amenity"="veterinary"]'], on: false, check: ['Animal Poisons Helpline 1300 869 738', 'tel:1300869738']},
  {id: 'petshop', name: 'Pet shops and groomers', q: ['nwr["shop"~"^(pet|pet_grooming)$"]'], on: false, check: null},
  {id: 'shelter', name: 'Animal shelters and rescues', q: ['nwr["amenity"="animal_shelter"]'], on: false, check: ['PetRescue (adopt a pet)', 'https://www.petrescue.com.au/']},
  {id: 'dogpark', name: 'Off-leash dog parks', q: ['nwr["leisure"="dog_park"]'], on: false, check: null},
  {id: 'sights', name: 'Sights, museums and lookouts', q: ['nwr["tourism"~"^(attraction|viewpoint|museum|zoo|aquarium|gallery)$"]'], on: false, check: ['Places to visit directory', 'places-to-visit-beaches-australia.html']}
];
const $ = id => document.getElementById(id);
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
let map = null, layer = null, center = null, lastAt = 0;

const qp = new URLSearchParams(location.search), pre = (qp.get('cat') || '').split(',').filter(x => CATS.some(c => c.id === x));
if (pre.length) CATS.forEach(c => { c.on = pre.includes(c.id); });
if (qp.get('embed') === '1') document.documentElement.classList.add('embed');
$('cats').innerHTML = CATS.map(c => '<label class="chip"><input type="checkbox" value="' + c.id + '"' + (c.on ? ' checked' : '') + '> ' + c.name + '</label>').join('');

function status(t, bad) { $('nstatus').textContent = t; $('nstatus').className = bad ? 'nstatus bad' : 'nstatus'; }
function km(a, b) {
  const R = 6371, r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function classify(t, chosen = []) {
  const isHalal = /^(yes|only)$/.test(t['diet:halal'] || '') || t.butcher === 'halal';
  if (isHalal && chosen.includes('halal')) return 'halal';
  if (t.amenity === 'school') return 'school';
  if (t.amenity === 'college' || t.amenity === 'university') return 'college';
  if (t.amenity === 'kindergarten' || t.amenity === 'childcare') return 'childcare';
  if (t.railway === 'station') return 'train';
  if (t.amenity === 'bus_station' || t.highway === 'bus_stop') return 'bus';
  if (t.amenity === 'hospital') return 'hospital';
  if (t.amenity === 'doctors' || t.healthcare === 'doctor' || t.amenity === 'clinic') return 'gp';
  if (t.amenity === 'pharmacy') return 'pharmacy';
  if (t.amenity === 'fuel') return 'fuel';
  if (t.amenity === 'charging_station') return 'ev';
  if (t.amenity === 'parking') return 'parking';
  if (t.amenity === 'police') return 'police';
  if (t.amenity === 'library') return 'library';
  if (t.amenity === 'bank' || t.amenity === 'money_transfer' || t.amenity === 'bureau_de_change') return 'bank';
  if (/^(supermarket|greengrocer|convenience)$/.test(t.shop || '')) return 'supermarket';
  if (/^(mall|department_store|variety_store)$/.test(t.shop || '')) return 'shops';
  if (/^(hardware|doityourself)$/.test(t.shop || '')) return 'hardware';
  if (t.craft || /^(car_repair|locksmith)$/.test(t.shop || '')) return 'trades';
  if (t.amenity === 'marketplace') return 'market';
  if (t.leisure === 'park' || t.leisure === 'playground') return 'park';
  if (t.amenity === 'place_of_worship') return 'worship';
  if (t.amenity === 'veterinary') return 'vet';
  if (/^(pet|pet_grooming)$/.test(t.shop || '')) return 'petshop';
  if (t.amenity === 'animal_shelter') return 'shelter';
  if (t.leisure === 'dog_park') return 'dogpark';
  if (t.natural === 'beach') return 'beach';
  if (/^(attraction|viewpoint|museum|zoo|aquarium|gallery)$/.test(t.tourism || '')) return 'sights';
  if (isHalal) return 'halal';
  return null;
}
function bestAround(label) {
  const bestQ = [['Places to eat', 'halal restaurants'], ['Cafes and desserts', 'halal cafes'], ['Things to do', 'things to do'], ['Parks and playgrounds', 'parks'], ['Grocers and butchers', 'halal grocery'], ['Doctors and dentists', 'bulk billing GP']];
  const c = center || ['', ''];
  return '<section class="ncat bestaround"><h2>Best around ' + esc(label) + '</h2><p class="mut">Tap one to see the best rated places near you, with reviews.</p>' +
    bestQ.map(x => '<div class="bestitem"><button type="button" class="btn grate" data-q="' + esc(x[1] + ' near ' + label) + '" data-lat="' + c[0] + '" data-lng="' + c[1] + '">' + esc(x[0]) + '</button><div class="grout"></div></div>').join('') + '</section>';
}
function tfetch(url, opts, ms) { // fetch that gives up after ms, so a search never spins forever
  const ac = window.AbortController ? new AbortController() : null;
  const t = setTimeout(() => { if (ac) ac.abort(); }, ms);
  return fetch(url, Object.assign({}, opts || {}, ac ? {signal: ac.signal} : {})).finally(() => clearTimeout(t));
}
async function overpass(query) {
  // ask every free map server at once and take the first good answer; give up after 6 seconds
  const ctls = OVERPASS.map(() => window.AbortController ? new AbortController() : null);
  const one = (url, i) => fetch(url, {method: 'POST', body: 'data=' + encodeURIComponent(query), headers: {'Content-Type': 'application/x-www-form-urlencoded'}, signal: ctls[i] ? ctls[i].signal : undefined})
    .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
  const timer = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 6000));
  try {
    const any = Promise.any ? Promise.any(OVERPASS.map(one)) : Promise.race(OVERPASS.map(one));
    return await Promise.race([any, timer]);
  } catch (e) { throw new Error('map data service busy'); }
  finally { ctls.forEach(c => { try { c && c.abort(); } catch (e) {} }); }
}
async function geocode(text) {
  const key = 'ea_geo_' + text.trim().toLowerCase();
  try { const c = JSON.parse(localStorage.getItem(key) || 'null'); if (c) return c; } catch (e) {} // reuse earlier results, as the Nominatim policy asks
  const wait = 1100 - (Date.now() - lastAt); if (wait > 0) await new Promise(r => setTimeout(r, wait)); // stay under 1 request per second
  lastAt = Date.now();
  const r = await tfetch(NOMINATIM + '?format=json&countrycodes=au&limit=1&q=' + encodeURIComponent(text), null, 4000);
  const j = await r.json();
  if (!j.length) throw new Error('place not found');
  const res = [parseFloat(j[0].lat), parseFloat(j[0].lon), j[0].display_name];
  try { localStorage.setItem(key, JSON.stringify(res)); } catch (e) {}
  return res;
}
function showMap(items) {
  if (!window.L) { $('nmap').innerHTML = '<p class="mut" style="padding:12px">Map could not load. The list below still works.</p>'; return; }
  if (!map) {
    map = L.map('nmap', {scrollWheelZoom: false});
    L.tileLayer(TILES, {maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Search: Nominatim, Photon | <a href="https://www.openstreetmap.org/fixthemap">Report a map issue</a>'}).addTo(map);
  }
  if (layer) layer.remove();
  layer = L.layerGroup().addTo(map);
  L.circleMarker(center, {radius: 9, color: '#04140d', fillColor: '#ffd6e0', fillOpacity: 1}).addTo(layer).bindPopup('Search centre');
  items.slice(0, 200).forEach(it => L.marker([it.lat, it.lon]).addTo(layer).bindPopup('<b>' + esc(it.name) + '</b><br>' + esc(it.catName) + ' · ' + it.d.toFixed(1) + ' km'));
  map.setView(center, parseFloat($('radius').value) <= 1 ? 15 : parseFloat($('radius').value) <= 2 ? 14 : 13);
}
function gmFallback(where, why) {
  const chosen = [...document.querySelectorAll('#cats input:checked')].map(x => x.value);
  const cats = CATS.filter(c => chosen.includes(c.id));
  const w = where || $('place').value.trim() || 'near me';
  $('nres').innerHTML = bestAround(w) + '<section class="ncat"><h2>Search these on Google Maps</h2><p class="mut">' + esc(why) + '</p><div class="airow">' +
    cats.map(c => '<a class="aibtn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.name + ' near ' + w) + '">' + esc(c.name) + ' near ' + esc(w) + ' \u2197</a>').join('') + '</div></section>';
}
async function search(lat, lon, label) {
  center = [lat, lon];
  const chosen = [...document.querySelectorAll('#cats input:checked')].map(x => x.value);
  if (!chosen.length) { status('Tick at least one thing to find.', true); return; }
  const rad = Math.round(parseFloat($('radius').value) * 1000);
  const parts = [];
  CATS.filter(c => chosen.includes(c.id)).forEach(c => c.q.forEach(q => parts.push(q + '(around:' + (c.id === 'bus' && q.includes('bus_stop') ? Math.min(rad, 800) : rad) + ',' + lat + ',' + lon + ');')));
  status('Searching near ' + label + '…');
  gmFallback(label, 'While you wait, or if nothing shows, you can open the same search on Google Maps.');
  let data;
  try { data = await overpass('[out:json][timeout:6];(' + parts.join('') + ');out center tags 250;'); }
  catch (e) { status('The free map service did not answer within 6 seconds, so here are the same searches on Google Maps. You can also try again in a minute.', true); gmFallback(label, 'Tap a button to see these places on Google Maps.'); return; }
  const items = [];
  for (const el of data.elements || []) {
    const t = el.tags || {}, cat = classify(t, chosen); if (!cat || !chosen.includes(cat)) continue;
    const la = el.lat ?? el.center?.lat, lo = el.lon ?? el.center?.lon; if (la == null) continue;
    const c = CATS.find(x => x.id === cat);
    const name = t.name || (cat === 'bus' ? 'Bus stop' + (t.ref ? ' ' + t.ref : '') : c.name.replace(/s( and.*)?$/, ''));
    const addr = [t['addr:housenumber'], t['addr:street'], t['addr:suburb'] || t['addr:city']].filter(Boolean).join(' ');
    items.push({cat, catName: c.name, name, lat: la, lon: lo, d: km(center, [la, lo]), addr, phone: t.phone || t['contact:phone'] || '', web: t.website || t['contact:website'] || '', hours: t.opening_hours || ''});
  }
  items.sort((a, b) => a.d - b.d);
  const seen = new Set(), uniq = items.filter(i => { const k = i.cat + i.name + i.lat.toFixed(4); if (seen.has(k)) return false; seen.add(k); return true; });
  status(uniq.length ? uniq.length + ' places found within ' + $('radius').value + ' km of ' + label + '.' : 'Nothing found. Try a bigger distance or other categories.', !uniq.length);
  showMap(uniq);
  if (!uniq.length) { gmFallback(label, 'Nothing was found in the free map data. Google Maps may have more.'); return; }
  $('nres').innerHTML = bestAround(label) + CATS.filter(c => chosen.includes(c.id)).map(c => {
    const list = uniq.filter(i => i.cat === c.id); if (!list.length) return '';
    const more = c.check ? '<a class="chk" href="' + c.check[1] + '" rel="noopener">How to check quality: ' + esc(c.check[0]) + '</a>' : '';
    return '<section class="ncat"><h2>' + esc(c.name) + ' <span class="mut">(' + list.length + ')</span></h2>' + more +
      '<button type="button" class="btn grate" data-q="' + esc(c.name + ' near ' + label) + '" data-lat="' + center[0] + '" data-lng="' + center[1] + '">Best rated on Google</button><div class="grout"></div><ul class="nlist">' + list.slice(0, 25).map(i =>
      '<li><div><b>' + esc(i.name) + '</b> <span class="dist">' + i.d.toFixed(1) + ' km</span>' + (i.addr ? '<br><span class="mut">' + esc(i.addr) + '</span>' : '') + (i.hours ? '<br><span class="mut">Hours: ' + esc(i.hours) + '</span>' : '') + '</div>' +
      '<div class="nact"><a href="https://www.google.com/maps/dir/?api=1&destination=' + i.lat + ',' + i.lon + '" rel="noopener">Directions</a>' +
      '<a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(i.name + ' ' + (i.addr || label)) + '" rel="noopener" target="_blank">Google reviews \u2197</a>' +
      (i.phone ? '<a href="tel:' + esc(i.phone.replace(/[^+0-9]/g, '')) + '">' + esc(i.phone) + '</a>' : '') +
      (/^https?:\/\//.test(i.web) ? '<a href="' + esc(i.web) + '" rel="noopener nofollow">Website</a>' : '') + '</div></li>').join('') + '</ul></section>';
  }).join('');
}
$('nform').addEventListener('submit', async e => {
  e.preventDefault();
  const q = $('place').value.trim(); if (!q) { status('Type a suburb or postcode first.', true); return; }
  status('Finding ' + q + '…');
  try { const [la, lo, name] = await geocode(q); await search(la, lo, name.split(',').slice(0, 2).join(',')); }
  catch (err) { status('Could not look up that place here. Use the Google Maps buttons below, or try a suburb and state, e.g. "St Marys NSW".', true); gmFallback(q, 'The place lookup service could not be reached from this page.'); }
});
$('locate').addEventListener('click', () => {
  const framed = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();
  const newTab = '<a href="' + location.href.split('#')[0] + '" target="_blank" rel="noopener">open this page in its own tab</a>';
  const fail = (why) => {
    $('nstatus').innerHTML = why + ' You can type your suburb or postcode above instead' +
      (framed ? ', or ' + newTab + ' and tap "Use my location" there.' : '.');
    $('nstatus').className = 'nstatus bad';
    $('place').focus();
  };
  if (!navigator.geolocation || !window.isSecureContext) { fail('This browser cannot share your location here.'); return; }
  status('Getting your location…');
  navigator.geolocation.getCurrentPosition(
    p => search(p.coords.latitude, p.coords.longitude, 'your location'),
    e => {
      if (e && e.code === 1) fail(framed ? 'Location is blocked inside this preview window.' : 'Location permission is off for this site. Turn it on in your browser or phone settings (Location or Site settings).');
      else if (e && e.code === 3) fail('Finding your location took too long.');
      else fail('Your phone could not find your location (try turning on Location or Wi-Fi).');
    },
    {timeout: 15000, maximumAge: 300000, enableHighAccuracy: false});
});

// ---- live cheapest fuel (needs the Netlify fuel function with API keys) ----
const fbox = document.getElementById('fuelbox');
if (fbox) {
  (function () {
    const w = document.createElement('div'); w.className = 'fuelalert';
    w.innerHTML = '<label for="fuelalert"><b>Price alert:</b> tell me when it is at or under</label> <input id="fuelalert" type="number" min="50" max="400" step="0.1" placeholder="c/L" style="max-width:110px"> <button type="button" class="btn" id="fuelalertsave">Save alert</button> <span class="mut" id="fuelalertmsg"></span><p class="mut">Saved on this phone only. We check when you tap the price button on this page. For alerts while the page is closed, use your state fuel app, for example <a href="https://www.fuelcheck.nsw.gov.au/" rel="noopener" target="_blank">NSW FuelCheck</a> or <a href="https://www.fuelwatch.wa.gov.au/" rel="noopener" target="_blank">WA FuelWatch</a>.</p>';
    fbox.appendChild(w);
    const inp = document.getElementById('fuelalert'), msg = document.getElementById('fuelalertmsg');
    try { inp.value = localStorage.getItem('ea_fuelalert') || ''; } catch (e) {}
    document.getElementById('fuelalertsave').addEventListener('click', () => {
      const v = parseFloat(inp.value);
      try { if (v > 0) localStorage.setItem('ea_fuelalert', String(v)); else localStorage.removeItem('ea_fuelalert'); } catch (e) {}
      msg.textContent = v > 0 ? 'Saved: ' + v.toFixed(1) + ' c/L' : 'Alert removed';
      try { if (v > 0 && window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {}
    });
  })();
  document.getElementById('fuelgo').addEventListener('click', async () => {
    const out = document.getElementById('fuelres');
    if (!center) { out.innerHTML = '<p class="nstatus bad">Search a suburb or use your location first.</p>'; return; }
    out.innerHTML = '<p class="nstatus">Checking prices…</p>';
    try {
      const r = await tfetch('/.netlify/functions/fuel?fuel=' + encodeURIComponent($('fueltype').value) + '&lat=' + center[0] + '&lng=' + center[1] + '&radius=' + $('radius').value, null, 10000);
      const j = await r.json();
      if (!r.ok || !j.results) throw new Error(j.error || 'error');
      if (!j.results.length) { out.innerHTML = '<p class="nstatus">No prices found nearby. Try a bigger distance.</p>'; return; }
      let alertTxt = '';
      try { const tgt = parseFloat(localStorage.getItem('ea_fuelalert') || ''); const low = Math.min.apply(null, j.results.map(s => Number(s.price))); if (tgt > 0 && low <= tgt) { alertTxt = '<p class="nstatus" style="font-weight:800">Price alert: ' + low.toFixed(1) + ' c/L is at or under your target of ' + tgt.toFixed(1) + ' c/L.</p>'; try { if (window.Notification && Notification.permission === 'granted') new Notification('Fuel price alert', { body: low.toFixed(1) + ' c/L near you' }); } catch (x) {} } } catch (x) {}
      out.innerHTML = alertTxt + '<ul class="nlist">' + j.results.map(s => '<li><div><b>' + esc(s.name) + '</b> <span class="dist">' + Number(s.price).toFixed(1) + ' c/L</span><br><span class="mut">' + esc(s.address) + (s.updated ? ' · updated ' + esc(s.updated) : '') + '</span></div>' +
        (s.lat ? '<div class="nact"><a href="https://www.google.com/maps/dir/?api=1&destination=' + s.lat + ',' + s.lng + '" rel="noopener">Directions</a></div>' : '') + '</li>').join('') + '</ul><p class="mut">Prices from the NSW Government FuelCheck service.</p>';
    } catch (e) {
      out.innerHTML = '<div class="fuelnone" role="status"><b>Live prices are not available on AusSteps yet.</b><p>Your state\'s free official fuel price service shows today\'s cheapest fuel near you:</p><div class="airow"><a class="aibtn" href="https://www.fuelcheck.nsw.gov.au/" rel="noopener" target="_blank">NSW FuelCheck \u2197</a><a class="aibtn" href="https://www.fuelwatch.wa.gov.au/" rel="noopener" target="_blank">WA FuelWatch \u2197</a><a class="aibtn" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('petrol station near ' + ($('place').value.trim() || 'me')) + '" rel="noopener" target="_blank">Petrol stations on Google Maps \u2197</a></div></div>';
      out.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    }
  });
}

if (window.EA_placeSuggest) window.EA_placeSuggest($('place'), (la, lo, name) => { status('Finding ' + name + '…'); search(la, lo, name); });
{ const pp = qp.get('place'); if (pp) { $('place').value = pp.slice(0, 120); setTimeout(() => $('nform').requestSubmit ? $('nform').requestSubmit() : $('nform').dispatchEvent(new Event('submit', {cancelable: true})), 400); } }
}

// Best rated on Google: shown only when someone taps the button (each look-up uses the site's monthly Google allowance).
// Needs GOOGLE_PLACES_KEY in Netlify. Without it, the button opens the same search in Google Maps instead.
const gesc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const stars = r => { const n = Math.round(r * 2) / 2; return '\u2605'.repeat(Math.floor(n)) + (n % 1 ? '\u00bd' : ''); };
document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('.grate'); if (!b) return;
  const out = b.nextElementSibling, q = b.dataset.q;
  const gm = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  b.disabled = true; out.innerHTML = '<p class="nstatus">Getting Google ratings\u2026</p>';
  try {
    const r = await tfetch('/.netlify/functions/places?q=' + encodeURIComponent(q) + '&lat=' + b.dataset.lat + '&lng=' + b.dataset.lng, {}, 8000);
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    if (!j.results || !j.results.length) { out.innerHTML = '<p class="nstatus">No Google ratings found here. <a href="' + gm + '" target="_blank" rel="noopener">Open in Google Maps \u2197</a></p>'; return; }
    out.innerHTML = '<ol class="nlist grlist">' + j.results.map(p => '<li><div><b>' + gesc(p.name) + '</b>' +
      (p.rating ? ' <span class="grstar" aria-label="' + p.rating + ' out of 5 stars">' + stars(p.rating) + '</span> <b>' + Number(p.rating).toFixed(1) + '</b> <span class="mut">(' + Number(p.count || 0).toLocaleString('en-AU') + ' Google reviews)</span>' : ' <span class="mut">No Google rating yet</span>') +
      (p.open === true ? ' <span class="gropen">Open now</span>' : p.open === false ? ' <span class="mut">Closed now</span>' : '') +
      (p.address ? '<br><span class="mut">' + gesc(p.address) + '</span>' : '') + '</div>' +
      (/^https:\/\//.test(p.url || '') ? '<div class="nact"><a href="' + gesc(p.url) + '" target="_blank" rel="noopener">Reviews on Google Maps \u2197</a></div>' : '') + '</li>').join('') +
      '</ol><p class="mut grattr">Ratings from Google Maps, sorted by rating and number of reviews. A high rating from only a few reviews counts for less.</p>';
  } catch (err) { if (window.console) console.warn('ratings', err);  window.open(gm, '_blank', 'noopener'); out.innerHTML = '<p class="nstatus">Opened this search in Google Maps, where you can see the ratings.</p>'; }
  finally { b.disabled = false; }
});
