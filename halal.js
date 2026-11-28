{
// Halal food directory: live from OpenStreetMap (ODbL) via Overpass, one state at a time, cached for a day per browser.
const OVERPASS = ['https://overpass.private.coffee/api/interpreter', 'https://overpass-api.de/api/interpreter'];
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const $ = id => document.getElementById(id);
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
let all = [], map = null, layer = null;

function kind(t) {
  if (t.shop === 'butcher') return 'Butcher';
  if (/^(supermarket|convenience|greengrocer|deli|grocery|bakery|seafood|spices|frozen_food|general)$/.test(t.shop || '')) return 'Grocery and food shop';
  if (t.shop) return 'Other shop';
  if (/^(restaurant|fast_food|cafe|food_court|ice_cream)$/.test(t.amenity || '')) return 'Restaurant, cafe or takeaway';
  return 'Other';
}
function addr(t) {
  const a = [[t['addr:unit'], t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:suburb'] || t['addr:city'], t['addr:postcode']].filter(Boolean).join(', ');
  return a || t['addr:full'] || '';
}
function status(x, bad) { $('hstatus').textContent = x; $('hstatus').className = bad ? 'nstatus bad' : 'nstatus'; }

async function overpass(q) {
  for (const url of OVERPASS) {
    try {
      const r = await fetch(url, {method: 'POST', body: 'data=' + encodeURIComponent(q), headers: {'Content-Type': 'application/x-www-form-urlencoded'}});
      if (r.ok) return await r.json();
    } catch (e) {}
  }
  throw new Error('busy');
}
async function load(state) {
  const key = 'ea_halal_' + state;
  try { const c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && c.items && c.items.length && Date.now() - c.at < 864e5) return c.items; } catch (e) {}
  const q = '[out:json][timeout:60];area["ISO3166-2"="AU-' + state + '"]->.a;(' +
    'nwr["diet:halal"~"^(yes|only)$"](area.a);' +
    'nwr["shop"="butcher"]["butcher"="halal"](area.a);' +
    'nwr["name"~"halal",i]["shop"](area.a);' +
    'nwr["name"~"halal",i]["amenity"~"^(restaurant|fast_food|cafe|food_court)$"](area.a);' +
    ');out center tags;';
  const j = await overpass(q);
  const seen = new Set(), items = [];
  for (const el of j.elements || []) {
    const t = el.tags || {}; if (!t.name) continue;
    const id = el.type + el.id; if (seen.has(id)) continue; seen.add(id);
    const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon; if (lat == null) continue;
    const tagged = /^(yes|only)$/.test(t['diet:halal'] || '') || t.butcher === 'halal';
    items.push({n: t.name, k: kind(t), a: addr(t), p: t.phone || t['contact:phone'] || '', w: t.website || t['contact:website'] || '', o: t.opening_hours || '',
      h: t['diet:halal'] === 'only' ? 'Halal only' : tagged ? 'Halal options' : 'Halal in name', c: t['halal:certification'] || t['diet:halal:certification'] || '', lat, lon, osm: 'https://www.openstreetmap.org/' + el.type + '/' + el.id});
  }
  items.sort((a, b) => a.n.localeCompare(b.n));
  if (items.length) try { localStorage.setItem(key, JSON.stringify({at: Date.now(), items})); } catch (e) {}
  return items;
}
function draw() {
  const q = $('hq').value.trim().toLowerCase(), k = $('hk').value;
  const list = all.filter(x => (!k || x.k === k) && (!q || (x.n + ' ' + x.a).toLowerCase().includes(q)));
  if (!all.length) status('The live map list could not load here (it needs a connection to OpenStreetMap). Use the checked listings and search buttons above.', true);
  else status(list.length + ' of ' + all.length + ' places shown in ' + $('hs').selectedOptions[0].text + '.');
  $('hlist').innerHTML = list.slice(0, 300).map(x => {
    const web = /^https?:\/\//.test(x.w) ? x.w : x.w ? 'https://' + x.w : '';
    return '<li><div class="nname">' + esc(x.n) + ' <span class="off">' + esc(x.h) + '</span></div>' +
      '<div class="mut">' + esc(x.k) + (x.a ? ' · ' + esc(x.a) : '') + '</div>' +
      (x.c ? '<div class="mut">Certifier listed: ' + esc(x.c) + '</div>' : '') +
      (x.o ? '<div class="mut">Hours: ' + esc(x.o) + '</div>' : '') +
      '<div class="nact"><a href="https://www.google.com/maps/dir/?api=1&destination=' + x.lat + ',' + x.lon + '" rel="noopener">Directions</a>' +
      (x.p ? '<a href="tel:' + esc(x.p.replace(/[^0-9+]/g, '')) + '">Call</a>' : '') +
      (web ? '<a href="' + esc(web) + '" rel="nofollow noopener" target="_blank">Website</a>' : '') +
      '<a href="' + esc(x.osm) + '" rel="noopener" target="_blank">Fix details</a></div></li>';
  }).join('') + (list.length > 300 ? '<li class="mut">Showing the first 300. Type a suburb to narrow the list.</li>' : '');
  if (window.L) {
    if (!map) { map = L.map('hmap', {scrollWheelZoom: false}); L.tileLayer(TILES, {maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | <a href="https://www.openstreetmap.org/fixthemap">Report a map issue</a>'}).addTo(map); }
    if (layer) layer.remove();
    layer = L.featureGroup(list.slice(0, 300).map(x => L.circleMarker([x.lat, x.lon], {radius: 7, color: '#04140d', weight: 2, fillColor: '#00a86b', fillOpacity: .9}).bindPopup('<b>' + esc(x.n) + '</b><br>' + esc(x.k) + '<br>' + esc(x.a)))).addTo(map);
    if (list.length) map.fitBounds(layer.getBounds().pad(0.1)); else map.setView([-25.3, 133.8], 4);
  }
}
function drawFixed() {
  const s = $('hs').value, k = $('hk').value, q = $('hq').value.trim().toLowerCase(), sn = $('hs').selectedOptions[0].text;
  let n = 0;
  document.querySelectorAll('#hfixed li').forEach(li => { const ok = li.dataset.s === s && (!k || li.dataset.k === k) && (!q || li.dataset.t.includes(q)); li.style.display = ok ? '' : 'none'; if (ok) n++; });
  const nn = $('hnone'); if (nn) nn.hidden = n > 0;
  const kinds = k ? [k] : ['Butcher', 'Grocery and food shop', 'Restaurant, cafe or takeaway'];
  const word = {'Butcher': 'halal butcher', 'Grocery and food shop': 'halal grocery', 'Restaurant, cafe or takeaway': 'halal restaurant', 'Other shop': 'halal shop'};
  const where = q ? q + ' ' + sn : sn;
  $('hgm').innerHTML = kinds.map(x => '<a class="aibtn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(word[x] + ' ' + where) + '">Search Google Maps: ' + esc(word[x]) + ' in ' + esc(where) + ' \u2197</a>').join('');
}
async function go() {
  drawFixed();
  const s = $('hs').value; $('hlist').innerHTML = ''; status('Loading halal places in ' + $('hs').selectedOptions[0].text + '. This can take up to a minute the first time...');
  try { all = await load(s); draw(); }
  catch (e) { status('The live map list could not load here (it needs a connection to OpenStreetMap). Use the checked listings and Google Maps buttons above.', true); }
}
$('hs').addEventListener('change', go); $('hk').addEventListener('change', () => { draw(); drawFixed(); });
let tm; $('hq').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { draw(); drawFixed(); }, 150); });
go();
}
