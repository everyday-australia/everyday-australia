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
if (qp.get('embed') === '1' && !/fuel/.test(qp.get('cat') || '')) document.documentElement.classList.add('nofuel');
(function () { const sel = $('radius'), form = $('nform'); if (!sel || !form) return;
  const lab = form.querySelector('label[for="radius"]'), seg = document.createElement('div'); seg.className = 'nseg'; seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', 'Distance');
  [...sel.options].forEach(o => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o.textContent; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', o.selected ? 'true' : 'false');
    b.onclick = () => { sel.value = o.value; [...seg.children].forEach(c => c.setAttribute('aria-checked', c === b ? 'true' : 'false')); sel.dispatchEvent(new Event('change', {bubbles: true})); }; seg.appendChild(b); });
  sel.classList.add('nselhide'); sel.setAttribute('tabindex', '-1'); sel.setAttribute('aria-hidden', 'true'); if (lab) lab.removeAttribute('for'); sel.after(seg);
  const row = form.querySelector('.nrow'); if (row) row.classList.add('nsearch');
  const loc = $('locate'); if (loc && !loc.querySelector('svg')) loc.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="currentColor"/><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>');
})();
$('cats').innerHTML = CATS.map(c => '<label class="chip"><input type="checkbox" value="' + c.id + '"' + (c.on ? ' checked' : '') + '> ' + c.name + '</label>').join('');
(function () { const box = $('cats'); if (!box) return; const on = [...box.querySelectorAll('.chip')].filter(c => c.querySelector('input').checked); if (!on.length || on.length > 8) return;
  on.forEach(c => { c.classList.add('keep'); box.prepend(c); }); on.reverse().forEach(c => box.prepend(c));
  const more = document.createElement('button'); more.type = 'button'; more.className = 'ncmore'; more.textContent = 'More types of places'; more.setAttribute('aria-expanded', 'false');
  more.onclick = () => { const open = box.classList.toggle('nless') === false; more.textContent = open ? 'Fewer types' : 'More types of places'; more.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  box.classList.add('nless'); box.appendChild(more);
})();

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

const ST_ABBR = {'New South Wales': 'NSW', 'Victoria': 'VIC', 'Queensland': 'QLD', 'Western Australia': 'WA', 'South Australia': 'SA', 'Tasmania': 'TAS', 'Australian Capital Territory': 'ACT', 'Northern Territory': 'NT'};
function placeName(x) { const a = x.address || {}; return a.suburb || a.town || a.city || a.village || a.hamlet || a.locality || a.municipality || a.postcode || (x.display_name || '').split(',')[0]; }
function placeState(x) { const s = (x.address || {}).state || ''; return ST_ABBR[s] || s; }
function pickPlace(list, text) {
  let mine = ''; try { mine = (localStorage.getItem('ea_state') || '').toUpperCase(); } catch (e) {}
  const typed = (text.toUpperCase().match(/\b(NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\b/) || [])[0] || '';
  const town = x => /^(suburb|town|city|village|hamlet|locality|neighbourhood|quarter|postcode|municipality|administrative)$/.test(x.addresstype || x.type || '') || x.class === 'place' || x.class === 'boundary';
  const score = x => (town(x) ? 4 : 0) + (typed && placeState(x) === typed ? 6 : 0) + (!typed && mine && placeState(x) === mine ? 2 : 0) + (x.importance || 0);
  return list.slice().sort((a, b) => score(b) - score(a))[0];
}
function otherPlaces(list, best) {
  const seen = new Set([placeName(best).toLowerCase() + placeState(best)]), out = [];
  list.forEach(x => { const n = placeName(x), st = placeState(x), k = n.toLowerCase() + st; if (!st || seen.has(k) || n.toLowerCase() !== placeName(best).toLowerCase()) return; seen.add(k); out.push(n + ' ' + st); });
  return out.slice(0, 4);
}
async function geocode(text) {
  const key = 'ea_geo2_' + text.trim().toLowerCase();
  try { const c = JSON.parse(localStorage.getItem(key) || 'null'); if (c) return c; } catch (e) {} // reuse earlier results, as the Nominatim policy asks
  const wait = 1100 - (Date.now() - lastAt); if (wait > 0) await new Promise(r => setTimeout(r, wait)); // stay under 1 request per second
  lastAt = Date.now();
  const r = await tfetch(NOMINATIM + '?format=json&countrycodes=au&addressdetails=1&limit=6&q=' + encodeURIComponent(text), null, 4000);
  const j = await r.json();
  if (!j.length) throw new Error('place not found');
  const best = pickPlace(j, text);
  const res = [parseFloat(best.lat), parseFloat(best.lon), best.display_name, otherPlaces(j, best)];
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
    items.push({cat, catName: c.name, name, lat: la, lon: lo, d: km(center, [la, lo]), addr, phone: t.phone || t['contact:phone'] || '', web: t.website || t['contact:website'] || '', hours: t.opening_hours || '', wc: t.wheelchair || '', osm: el.type && el.id ? el.type + '/' + el.id : ''});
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
      '<li data-d="' + i.d.toFixed(2) + '" data-wc="' + esc(i.wc) + '" data-h="' + (i.hours ? 1 : 0) + '"><div><b>' + esc(i.name) + '</b> <span class="dist">' + i.d.toFixed(1) + ' km</span>' + (i.addr ? '<br><span class="mut">' + esc(i.addr) + '</span>' : '') + (i.hours ? '<br><span class="mut">Hours: ' + esc(i.hours) + '</span>' : '') + (i.wc ? '<br><span class="mut">Wheelchair access: ' + esc(WCL[i.wc] || i.wc) + '</span>' : '') + '</div>' +
      '<div class="nact"><a href="https://www.google.com/maps/dir/?api=1&destination=' + i.lat + ',' + i.lon + '" rel="noopener">Directions</a>' +
      '<a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(i.name + ' ' + (i.addr || label)) + '" rel="noopener" target="_blank">Google reviews \u2197</a>' +
      (i.phone ? '<a href="tel:' + esc(i.phone.replace(/[^+0-9]/g, '')) + '">' + esc(i.phone) + '</a>' : '') +
      (/^https?:\/\//.test(i.web) ? '<a href="' + esc(i.web) + '" rel="noopener nofollow">Website</a>' : '') + '<a class="nfix" href="https://www.openstreetmap.org/note/new#map=19/' + i.lat + '/' + i.lon + '" rel="noopener nofollow" target="_blank">Report a mistake \u2197</a></div></li>').join('') + '</ul></section>';
  }).join('');
  nFilters();
}

/* Understand a typed sentence, e.g. "I wanna book gp in lakemba today": pick the things to find and the place. */
const PHRASES = {
  gp: ['gp', 'gps', 'doctor', 'doctors', 'medical centre', 'medical center', 'clinic', 'bulk billing', 'bulk billed', 'bulkbilling'], hospital: ['hospital', 'emergency department'],
  pharmacy: ['pharmacy', 'pharmacies', 'chemist', 'chemists'], school: ['school', 'schools', 'primary school', 'high school'], college: ['uni', 'university', 'tafe', 'college'],
  childcare: ['childcare', 'child care', 'daycare', 'day care', 'preschool', 'kindy', 'kindergarten'], train: ['train station', 'train stations', 'train', 'station', 'metro'],
  bus: ['bus stop', 'bus stops', 'bus station', 'bus', 'buses'], fuel: ['fuel', 'petrol', 'diesel', 'servo'], ev: ['ev charger', 'ev', 'charger', 'charging'], parking: ['parking', 'car park'],
  police: ['police', 'police station'], library: ['library', 'libraries'], bank: ['bank', 'atm', 'money transfer'], supermarket: ['supermarket', 'grocery', 'groceries', 'grocer', 'woolworths', 'coles', 'aldi', 'iga'],
  halal: ['halal', 'halal butcher', 'butcher'], worship: ['mosque', 'masjid', 'church', 'temple', 'gurdwara', 'prayer room', 'place of worship'], shops: ['shopping centre', 'mall', 'shops'],
  trades: ['plumber', 'electrician', 'tradie', 'repairs'], hardware: ['hardware', 'bunnings'], market: ['market', 'markets'], park: ['park', 'parks', 'playground'], beach: ['beach', 'beaches'],
  vet: ['vet', 'vets'], petshop: ['pet shop', 'groomer'], dogpark: ['dog park'], sights: ['museum', 'lookout', 'sights']
};
const AMB = new Set(['beach', 'beaches', 'park', 'parks', 'station', 'church', 'temple', 'market', 'markets', 'bank', 'shops', 'clinic', 'mall', 'lookout', 'museum', 'sights', 'ev', 'uni', 'college', 'police']);
const PLIST = Object.entries(PHRASES).flatMap(([id, ps]) => ps.map(p => [p, id])).sort((x, y) => y[0].length - x[0].length);
const WORDS = Object.entries(PHRASES).map(([id, ps]) => [new RegExp('\\b(' + ps.slice().sort((x, y) => y.length - x.length).join('|') + ')\\b'), id]);
const FILLER = /\b(i|im|i'm|wanna|want|to|would|like|need|please|pls|help|me|my|can|you|find|search|show|book|booking|make|an|a|the|appointment|today|tonight|tomorrow|now|asap|urgent|some|any|good|best|nearest|closest|cheap|open|for|of|and|with|is|are|there|where|what|which|how|do|get|go|in|near|around|at|close|by)\b/g;
const STATES = /\b(nsw|vic|qld|wa|sa|tas|act|nt|new south wales|victoria|queensland|western australia|south australia|tasmania|australian capital territory|northern territory)\b/;
function catsIn(t) { const c = []; WORDS.forEach(([re, id]) => { if (re.test(' ' + t + ' ') && !c.includes(id)) c.push(id); }); return c; }
function understand(text) {
  const t = ' ' + text.toLowerCase().replace(/[?!.,;:]/g, ' ').replace(/\s+/g, ' ') + ' ';
  let place = '';
  const m = t.match(/\b(?:in|near|around|at|close to|nearby|to)\s+([a-z0-9][a-z0-9' -]{1,50}?)(?=\s+(?:today|tonight|tomorrow|now|please|pls|help|for|asap|and|so|because|i|me|area|suburb|this|next|on|with)\b|\s*$)/);
  if (m) place = m[1].trim();
  let alt = '';
  if (!place) {
    const strip = (str, amb) => { let rest = str, prev; do { prev = rest; for (const [w] of PLIST) { if (!amb && AMB.has(w)) continue; if (rest.startsWith(w + ' ')) rest = rest.slice(w.length + 1); else if (!amb && rest.endsWith(' ' + w)) rest = rest.slice(0, -w.length - 1); } } while (rest !== prev); return rest.trim(); };
    const base = t.replace(FILLER, ' ').replace(/\s+/g, ' ').trim();
    place = strip(base, false); alt = strip(place, true);
    if (alt === place) alt = '';
  }
  if (!place) { const pc = t.match(/\b\d{4}\b/); if (pc) place = pc[0]; }
  place = place.replace(/\s+(australia)$/, '').replace(/\s+/g, ' ').trim();
  const cats = catsIn(place ? t.replace(place, ' ') : t), altCats = alt ? catsIn(t.replace(alt, ' ')) : cats;
  const book = /\b(book|booking|appointment)\b/.test(t);
  const question = /\?|\b(how|what|which|why|should|can i|could|help|need|wanna|want|is there|are there|recommend|suggest|best|cheap|open now|today|tonight)\b/.test(t) && t.trim().split(' ').length > 2;
  return {cats, place, alt, altCats, book, question, sentence: t.trim().split(' ').length > 3};
}
function tickCats(ids) {
  if (!ids.length) return;
  document.querySelectorAll('#cats input').forEach(x => { x.checked = ids.includes(x.value); });
}
function bookBox(place) {
  const w = (place || 'near me').replace(/\b[a-z]/g, ch => ch.toUpperCase());
  return '<section class="ncat nbook"><h2>Book a GP</h2><p>Many clinics take online bookings through the HotDoc or HealthEngine apps, or you can phone the clinic. Ask for a bulk billing appointment if you have a Medicare card.</p><div class="airow">' +
    '<a class="aibtn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('bulk billing GP ' + w) + '">GPs in ' + esc(w) + ' on Google Maps ↗</a>' +
    '<a class="aibtn" target="_blank" rel="noopener" href="https://www.hotdoc.com.au/">HotDoc ↗</a>' +
    '<a class="aibtn" target="_blank" rel="noopener" href="https://healthengine.com.au/">HealthEngine ↗</a>' +
    '<a class="aibtn" href="find-a-gp-bulk-billing.html">How to find a bulk billing GP</a></div>' +
    '<p class="mut">Not sure if you need a GP today? The free healthdirect line 1800 022 222 has nurses 24 hours a day. In an emergency call 000.</p></section>';
}

/* Questions typed here also get an answer from the AusSteps helper (the same one as the Ask page). */
let aiLast = null;
function aiHelp(question, place) {
  if (window.EA_privateInfo && window.EA_privateInfo(question)) return Promise.resolve({err: 'private'});
  if (!/^https?:/.test(location.protocol)) return Promise.resolve({err: 'none', question});
  const where = place || '';
  return tfetch('/.netlify/functions/ask', {method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({messages: [{role: 'user', content: question}], context: 'The person is on the Near me page looking for places' + (where ? ' around ' + where : '') + '. Give short practical next steps (who to contact, how to book, what to bring), then mention they can see places on the map below.', where, age: (window.EA_me ? (window.EA_me().age || '') : '')})}, 25000)
    .then(r => r.ok ? r.json() : {err: 'http' + r.status}).then(j => (j && j.text) ? Object.assign(j, {question}) : Object.assign({err: (j && j.err) || 'empty'}, {question}))
    .catch(() => ({err: 'net', question}));
}
function showAi(res) {
  const box = document.querySelector('#nai .naians'); if (!box) return;
  const ask = '<a class="aibtn" href="ask.html?q=' + encodeURIComponent(res.question || '') + '&go=1">Ask a follow-up question</a>';
  if (res.err === 'private') { box.innerHTML = '<p>Please do not type card, TFN, Medicare or account numbers, or passwords. Ask the question without them.</p>'; return; }
  if (res.err) { box.innerHTML = '<p>The helper could not answer from this page right now. The map results are below, and you can ask the helper on its own page.</p><div class="airow">' + ask + '</div>'; return; }
  const div = document.createElement('div');
  if (window.EA_renderAnswer) window.EA_renderAnswer(div, res.text); else div.textContent = res.text;
  box.textContent = ''; box.appendChild(div);
  box.insertAdjacentHTML('beforeend', '<p class="mut">General information only. Check with the service or an official site before you act. In an emergency call 000.</p><div class="airow">' + ask + '</div>');
}
/* Searches that are not places (jobs, things to buy, questions) get calm, relevant results instead of a map error. */
const LIVE_HIDE = ['#nform > label:not([for])', '.nseg', '#radius', 'fieldset.cats', '#nmap', '#fuelbox', '#fuelbox + article', 'section.pageqa'];
function liveHide(on) { LIVE_HIDE.forEach(sel => document.querySelectorAll(sel).forEach(n => n.classList.toggle('nm-hide', on))); }
function liveMode(raw) {
  liveHide(true);
  $('nstatus').textContent = 'This looks like a search rather than a place, so here are results for it.'; $('nstatus').className = 'nstatus calm';
  if (window.EA_live) window.EA_live.render($('nres'), raw, {mode: 'full'});
  else $('nres').innerHTML = '<p class="lv-calm">Results for this search:</p><p><a class="aibtn" target="_blank" rel="noopener nofollow" href="https://www.google.com/search?q=' + encodeURIComponent(raw + ' Australia') + '">Search the web</a> <a class="aibtn" href="results.html?q=' + encodeURIComponent(raw) + '">All results</a></p>';
}
function notPlace(raw, u) {
  if (!window.EA_live) return false;
  if (window.EA_live.isHaram(raw)) return true;
  const tp = window.EA_live.topics(raw).filter(t => t !== 'health' && t !== 'trades');
  return tp.length > 0 && !u.cats.length;
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.nalt'); if (!b) return; $('place').value = b.dataset.p; if ($('nform').requestSubmit) $('nform').requestSubmit(); else $('nform').dispatchEvent(new Event('submit', {cancelable: true})); });

/* Always offer the same search on Google Maps, so there is a result even when the free map data is thin or offline. */
function gmBar(place) {
  let box = $('ngm'); if (!box) { box = document.createElement('div'); box.id = 'ngm'; box.className = 'ngm'; const m = $('nmap'); m.parentNode.insertBefore(box, m); }
  const chosen = [...document.querySelectorAll('#cats input:checked')].map(x => x.value), where = place ? ' near ' + place : ' near me';
  const list = CATS.filter(c => chosen.includes(c.id)).slice(0, 8);
  if (!list.length) { box.innerHTML = ''; return; }
  box.innerHTML = '<p class="ngm-h">Open on Google Maps' + (place ? ' for <b>' + esc(place) + '</b>' : ' near you') + '</p><div class="ngm-r">' + list.map(c => '<a class="ngm-b" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.name.replace(/ and .*/, '') + where) + '">' + esc(c.name) + '</a>').join('') + '</div><p class="mut ngm-n">Google Maps shows opening hours, phone numbers, reviews and directions.</p>';
}
let gmPlace = '';
document.addEventListener('change', e => { if (e.target.closest && e.target.closest('#cats') && $('ngm')) gmBar(gmPlace); });
$('nform').addEventListener('submit', async e => {
  e.preventDefault();
  const raw = $('place').value.trim(); if (!raw) { status('Type a suburb or postcode first.', false); return; }
  const u = understand(raw);
  if (notPlace(raw, u)) { liveMode(raw); return; }
  liveHide(false); tickCats(u.cats);
  let q = u.place || raw;
  gmPlace = q; gmBar(q);
  const extra = u.book && (u.cats.includes('gp') || !u.cats.length) ? bookBox(q) : '';
  status('Finding ' + q + '…');
  const aiP = u.question ? aiHelp(raw, q) : null;
  let others = [];
  try {
    let g; try { g = await geocode(q); } catch (e1) { if (!u.alt) throw e1; g = await geocode(u.alt); q = u.alt; tickCats(u.altCats); }
    others = g[3] || [];
    await search(g[0], g[1], g[2].split(',').slice(0, 2).join(','));
  } catch (err) {
    if (!u.cats.length && !/\b\d{4}\b/.test(raw) && raw.split(/\s+/).length > 1) { liveMode(raw); return; }
    status('We could not place "' + q + '" on the map. Try adding the state, e.g. "Richmond VIC", or use the Google Maps buttons below.', false); gmFallback(q, 'You can open the same search on Google Maps.');
  }
  if (others.length) $('nres').insertAdjacentHTML('afterbegin', '<p class="nother">Did you mean another ' + esc(others[0].replace(/ \S+$/, '')) + '? ' + others.map(o => '<button type="button" class="aibtn nalt" data-p="' + esc(o) + '">' + esc(o) + '</button>').join(' ') + '</p>');
  if (extra) $('nres').insertAdjacentHTML('afterbegin', extra);
  if (aiP) $('nres').insertAdjacentHTML('afterbegin', '<section class="ncat nai" id="nai"><h2>AusSteps helper</h2><div class="naians" aria-live="polite"><p class="mut">Thinking about your question…</p></div></section>'), aiP.then(showAi);
});
$('locate').addEventListener('click', () => {
  gmPlace = ''; gmBar('');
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
/* Filters for the results: distance, wheelchair access and opening hours, only where the map data has them. */
const WCL = {yes: 'yes', limited: 'limited', no: 'no', designated: 'yes'};
function nFilters() {
  const res = $('nres'); if (!res || !res.querySelector('.nlist li')) return;
  let bar = document.getElementById('nfilt');
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'nfilt'; bar.className = 'nfilt';
    bar.innerHTML = '<b>Show only:</b> <label><input type="checkbox" value="near"> Within 1 km</label> <label><input type="checkbox" value="wc"> Wheelchair access listed</label> <label><input type="checkbox" value="hours"> Opening hours listed</label>' +
      '<p class="mut">Wheelchair access and opening hours come from OpenStreetMap volunteers and are missing for many places. "Not listed" does not mean there is no access, so phone ahead if it matters. Spot something wrong? Use Report a mistake to tell the map volunteers.</p><p class="nfcount mut" role="status"></p>';
    bar.addEventListener('change', apply);
  }
  res.parentNode.insertBefore(bar, res);
  bar.querySelectorAll('input').forEach(x => { x.checked = false; });
  apply();
  function apply() {
    const on = Array.from(bar.querySelectorAll('input:checked')).map(x => x.value); let shown = 0, all = 0;
    res.querySelectorAll('.nlist li').forEach(li => {
      all++;
      const ok = (!on.includes('near') || parseFloat(li.dataset.d) <= 1) && (!on.includes('wc') || /^(yes|limited|designated)$/.test(li.dataset.wc || '')) && (!on.includes('hours') || li.dataset.h === '1');
      li.hidden = !ok; if (ok) shown++;
    });
    res.querySelectorAll('section.ncat').forEach(sec => { const lis = sec.querySelectorAll('.nlist li'); if (!lis.length) return; sec.hidden = !Array.from(lis).some(li => !li.hidden); });
    const c = bar.querySelector('.nfcount'); c.textContent = on.length ? 'Showing ' + shown + ' of ' + all + ' places.' : '';
  }
}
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
