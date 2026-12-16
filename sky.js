/* Sleepy Possum sky: the page colours follow the time of day (dawn, day, dusk, night), and the home page shows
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

  var TZ = { sydney: 'Australia/Sydney', melbourne: 'Australia/Melbourne', brisbane: 'Australia/Brisbane', perth: 'Australia/Perth', adelaide: 'Australia/Adelaide', hobart: 'Australia/Hobart', canberra: 'Australia/Sydney', darwin: 'Australia/Darwin' };
  function cityHour() { try { return +new Intl.DateTimeFormat('en-AU', { hour: 'numeric', hourCycle: 'h23', timeZone: TZ[city] }).format(new Date()) % 24; } catch (e) { return new Date().getHours(); } }

  /* A slim bar at the very top of the home page: small icon, temperature, city, local time. Tap More for details. */
  var box = d.createElement('section'); box.className = 'wx wx-mini'; box.setAttribute('aria-label', 'Time and weather');
  box.innerHTML = '<div class="wx-bar"><span class="wx-ic" aria-hidden="true"></span><b class="wx-temp"></b>' +
    '<label class="wx-city"><span class="vh">City</span><select></select></label><span class="wx-hi"></span><span class="wx-uv"></span>' +
    '<button type="button" class="wx-more" aria-expanded="false" aria-label="More weather" hidden>▾</button></div>' +
    '<div class="wx-det" hidden><p class="wx-feels"></p><ul class="wx-facts"></ul><p class="wx-tip"></p>' +
    '<p class="wx-src"><a href="https://api.met.no/" target="_blank" rel="noopener">Weather: MET Norway</a> · <a href="https://www.bom.gov.au/" target="_blank" rel="noopener">Warnings: BOM</a></p></div>';
  var sel = box.querySelector('select');
  Object.keys(CITIES).forEach(function (k) { var o = d.createElement('option'); o.value = k; o.textContent = CITIES[k]; if (k === city) o.selected = true; sel.appendChild(o); });
  var top = d.querySelector('main.wrap') || home.parentNode;
  top.insertBefore(box, top.firstChild);
  var more = box.querySelector('.wx-more'), det = box.querySelector('.wx-det');
  more.addEventListener('click', function () { var open = det.hidden; det.hidden = !open; more.setAttribute('aria-expanded', String(open)); more.textContent = open ? '▴' : '▾'; more.setAttribute('aria-label', open ? 'Less weather' : 'More weather'); });

  function hello() {
    var h = cityHour();
    root.setAttribute('data-sky', phase(h));
    var g = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Good night';
    var t; try { t = new Date().toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: TZ[city] }); } catch (e) { t = new Date().toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }); }
    var hi = box.querySelector('.wx-hi'); hi.textContent = t; hi.title = g + ' in ' + CITIES[city];
    root.setAttribute('data-sky', phase(h));
    if (!box.classList.contains('ready')) box.querySelector('.wx-ic').textContent = '';
  }
  hello(); setInterval(hello, 30e3);

  var WXI = {"storm": "<svg viewBox=\"0 0 48 48\" width=\"1em\" height=\"1em\" aria-hidden=\"true\"><path d=\"M14 36a9 9 0 0 1 1-18 12 12 0 0 1 23 3 7.5 7.5 0 0 1-1 15z\" fill=\"#cbd5e1\"/><path d=\"M24 28l-5 9h5l-3 8 9-11h-5l3-6z\" fill=\"#facc15\"/></svg>", "snow": "<svg viewBox=\"0 0 48 48\" width=\"1em\" height=\"1em\" aria-hidden=\"true\"><path d=\"M14 36a9 9 0 0 1 1-18 12 12 0 0 1 23 3 7.5 7.5 0 0 1-1 15z\" fill=\"#cbd5e1\"/><g fill=\"#e0f2fe\"><circle cx=\"16\" cy=\"42\" r=\"2.5\"/><circle cx=\"25\" cy=\"44\" r=\"2.5\"/><circle cx=\"34\" cy=\"42\" r=\"2.5\"/></g></svg>", "rain": "<svg viewBox=\"0 0 48 48\" width=\"1em\" height=\"1em\" aria-hidden=\"true\"><path d=\"M14 36a9 9 0 0 1 1-18 12 12 0 0 1 23 3 7.5 7.5 0 0 1-1 15z\" fill=\"#cbd5e1\"/><g stroke=\"#38bdf8\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M16 40l-2 5M25 40l-2 5M34 40l-2 5\"/></g></svg>", "fog": "<svg viewBox=\"0 0 48 48\" width=\"1em\" height=\"1em\" aria-hidden=\"true\"><g stroke=\"#cbd5e1\" stroke-width=\"4\" stroke-linecap=\"round\"><path d=\"M6 16h36M10 24h28M6 32h36M12 40h24\"/></g></svg>", "part": "<svg viewBox=\"0 0 48 48\" width=\"1em\" height=\"1em\" aria-hidden=\"true\"><circle cx=\"17\" cy=\"16\" r=\"9\" fill=\"#fbbf24\"/><path d=\"M14 36a9 9 0 0 1 1-18 12 12 0 0 1 23 3 7.5 7.5 0 0 1-1 15z\" fill=\"#cbd5e1\"/></svg>", "cloud": "<svg viewBox=\"0 0 48 48\" width=\"1em\" height=\"1em\" aria-hidden=\"true\"><path d=\"M14 36a9 9 0 0 1 1-18 12 12 0 0 1 23 3 7.5 7.5 0 0 1-1 15z\" fill=\"#cbd5e1\"/></svg>", "moon": "<svg viewBox=\"0 0 48 48\" width=\"1em\" height=\"1em\" aria-hidden=\"true\"><path d=\"M30 6a18 18 0 1 0 12 30A16 16 0 0 1 30 6z\" fill=\"#fde68a\"/></svg>", "sun": "<svg viewBox=\"0 0 48 48\" width=\"1em\" height=\"1em\" aria-hidden=\"true\"><circle cx=\"24\" cy=\"24\" r=\"10\" fill=\"#fbbf24\"/><g stroke=\"#fbbf24\" stroke-width=\"3.5\" stroke-linecap=\"round\"><path d=\"M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4\"/></g></svg>"};
  function icon(sym, night) {
    sym = sym || '';
    if (/thunder/.test(sym)) return WXI.storm;
    if (/snow|sleet/.test(sym)) return WXI.snow;
    if (/rain/.test(sym)) return WXI.rain;
    if (/fog/.test(sym)) return WXI.fog;
    if (/partlycloudy|fair/.test(sym)) return night ? WXI.cloud : WXI.part;
    if (/cloudy/.test(sym)) return WXI.cloud;
    return night ? WXI.moon : WXI.sun;
  }
  function uvWord(u) { return u >= 11 ? 'Extreme' : u >= 8 ? 'Very high' : u >= 6 ? 'High' : u >= 3 ? 'Moderate' : 'Low'; }
  function li(label, value) { var x = d.createElement('li'); var b = d.createElement('b'); b.textContent = value; x.appendChild(b); x.appendChild(d.createTextNode(' ' + label)); return x; }

  function show(w) {
    var night = /night/.test(w.symbol || '') || root.getAttribute('data-sky') === 'night';
    box.querySelector('.wx-ic').innerHTML = icon(w.symbol, night);
    box.querySelector('.wx-temp').textContent = w.temp != null ? w.temp + '°' : '';
    box.querySelector('.wx-feels').textContent = w.feels != null ? 'Feels like ' + w.feels + '°' : '';
    var uvb = box.querySelector('.wx-uv'); uvb.textContent = w.uv_max != null ? 'UV ' + w.uv_max : ''; uvb.className = 'wx-uv' + (w.uv_max != null ? ' uv-' + uvWord(w.uv_max).toLowerCase().replace(' ', '-') : ''); uvb.title = w.uv_max != null ? 'UV today: ' + uvWord(w.uv_max) : '';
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
    box.classList.remove('noweather'); box.classList.add('ready'); more.hidden = false;
  }
  function load() {
    fetch('/.netlify/functions/weather?city=' + encodeURIComponent(city), { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(show)
      .catch(function () { box.classList.remove('ready'); box.classList.add('noweather'); more.hidden = true; det.hidden = true; box.querySelector('.wx-temp').textContent = ''; box.querySelector('.wx-uv').textContent = ''; hello(); });
  }
  sel.addEventListener('change', function () { city = sel.value; try { localStorage.setItem('ea_wx_city', city); } catch (e) {} box.classList.remove('ready'); hello(); load(); });
  load();
})();
