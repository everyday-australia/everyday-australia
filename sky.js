/* AusSteps sky: the page colours follow the time of day (dawn, day, dusk, night), and the home page shows
   the time, temperature, feels like, UV with sun advice, wind and rain for the visitor's capital city.
   Weather comes from our own /weather function (MET Norway data, CC BY 4.0), cached for 30 minutes. */
(function () {
  var d = document, root = d.documentElement;
  function phase(h) { return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night'; }
  function setSky() { root.setAttribute('data-sky', phase(new Date().getHours())); }
  setSky(); setInterval(setSky, 5 * 60e3);
  var home = d.querySelector('.app-home');
  if (home) root.classList.add('sky-home');
  if (!home) return;

  var CITIES = { sydney: 'Sydney', melbourne: 'Melbourne', brisbane: 'Brisbane', perth: 'Perth', adelaide: 'Adelaide', hobart: 'Hobart', canberra: 'Canberra', darwin: 'Darwin' };
  var BYSTATE = { NSW: 'sydney', VIC: 'melbourne', QLD: 'brisbane', WA: 'perth', SA: 'adelaide', TAS: 'hobart', ACT: 'canberra', NT: 'darwin' };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var city = get('ea_wx_city');
  if (!CITIES[city]) city = BYSTATE[String(get('ea_state') || '').toUpperCase()] || 'sydney';

  var box = d.createElement('section'); box.className = 'wx'; box.setAttribute('aria-label', 'Time and weather');
  box.innerHTML = '<div class="wx-head"><p class="wx-hi"></p><label class="wx-city"><span class="vh">City</span><select></select></label></div>' +
    '<div class="wx-top"><span class="wx-ic" aria-hidden="true"></span><p class="wx-temp"><b></b><span class="wx-feels"></span></p></div>' +
    '<ul class="wx-facts"></ul><p class="wx-tip"></p><p class="wx-src"><a href="https://api.met.no/" target="_blank" rel="noopener">Weather: MET Norway</a> · <a href="https://www.bom.gov.au/" target="_blank" rel="noopener">Warnings: BOM</a></p>';
  var sel = box.querySelector('select');
  Object.keys(CITIES).forEach(function (k) { var o = d.createElement('option'); o.value = k; o.textContent = CITIES[k]; if (k === city) o.selected = true; sel.appendChild(o); });
  var anchor = d.querySelector('.salebar') || d.querySelector('.hstart');
  if (anchor) anchor.parentNode.insertBefore(box, anchor);

  function hello() {
    var n = new Date(), h = n.getHours();
    var g = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Good night';
    box.querySelector('.wx-hi').textContent = g + ' · ' + n.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
  }
  hello(); setInterval(hello, 30e3);

  function icon(sym, night) {
    sym = sym || '';
    if (/thunder/.test(sym)) return '⛈️';
    if (/snow|sleet/.test(sym)) return '🌨️';
    if (/rain/.test(sym)) return '🌧️';
    if (/fog/.test(sym)) return '🌫️';
    if (/partlycloudy|fair/.test(sym)) return night ? '☁️' : '⛅';
    if (/cloudy/.test(sym)) return '☁️';
    return night ? '🌙' : '☀️';
  }
  function uvWord(u) { return u >= 11 ? 'Extreme' : u >= 8 ? 'Very high' : u >= 6 ? 'High' : u >= 3 ? 'Moderate' : 'Low'; }
  function li(label, value) { var x = d.createElement('li'); var b = d.createElement('b'); b.textContent = value; x.appendChild(b); x.appendChild(d.createTextNode(' ' + label)); return x; }

  function show(w) {
    var night = /night/.test(w.symbol || '') || root.getAttribute('data-sky') === 'night';
    box.querySelector('.wx-ic').textContent = icon(w.symbol, night);
    box.querySelector('.wx-temp b').textContent = w.temp != null ? w.temp + '°' : '';
    box.querySelector('.wx-feels').textContent = w.feels != null ? 'Feels like ' + w.feels + '°' : '';
    var f = box.querySelector('.wx-facts'); f.textContent = '';
    if (w.max != null) f.appendChild(li('max', w.max + '°'));
    if (w.min != null) f.appendChild(li('min', w.min + '°'));
    if (w.uv_max != null) { var u = li('UV today', w.uv_max + ' ' + uvWord(w.uv_max)); u.className = 'uv uv-' + uvWord(w.uv_max).toLowerCase().replace(' ', '-'); f.appendChild(u); }
    if (w.wind_kmh != null) f.appendChild(li('wind', w.wind_kmh + ' km/h'));
    if (w.rain_6h != null) f.appendChild(li('rain next 6 hours', w.rain_6h + ' mm'));
    if (w.humidity != null) f.appendChild(li('humidity', w.humidity + '%'));
    var tip = '';
    if (w.uv_max >= 3) tip = 'Sun protection needed today: slip on clothing, slop on SPF50+ sunscreen, slap on a hat, seek shade, slide on sunglasses.';
    else if (w.rain_6h >= 1) tip = 'Rain is likely in the next few hours. Take an umbrella and never drive into floodwater.';
    if (w.temp >= 35 || w.max >= 35) tip = 'Very hot today: drink water often, stay cool indoors in the afternoon and check on older neighbours.';
    box.querySelector('.wx-tip').textContent = tip; box.querySelector('.wx-tip').hidden = !tip;
    root.setAttribute('data-wx', /rain|thunder/.test(w.symbol || '') ? 'rain' : 'dry');
    box.classList.add('ready');
  }
  function load() {
    fetch('/.netlify/functions/weather?city=' + encodeURIComponent(city), { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(show)
      .catch(function () { box.classList.add('noweather'); });
  }
  sel.addEventListener('change', function () { city = sel.value; try { localStorage.setItem('ea_wx_city', city); } catch (e) {} load(); });
  load();
})();
