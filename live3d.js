/* Sleepy Possum live 3D cards: cards flip up in 3D as they scroll into view, photos drift slowly,
   and cards tilt toward the pointer, the finger, or (on Android) the way the phone is held.
   Everything stops when "reduce motion" is on. */
(function () {
  var SEL = '.hs-grid a, .hcat5, .rcard, .salebar';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = [].slice.call(document.querySelectorAll(SEL));
  if (!cards.length) return;
  cards.forEach(function (c, i) { c.classList.add('l3d'); c.style.setProperty('--d', (i % 6) * 60 + 'ms'); });
  if (still || !('IntersectionObserver' in window)) { cards.forEach(function (c) { c.classList.add('in'); }); return; }
  document.documentElement.classList.add('l3d-on');

  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      e.target.classList.toggle('play', e.isIntersecting);
      if (e.isIntersecting) e.target.classList.add('in');
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  cards.forEach(function (c) { seen.observe(c); });

  var MAX = 9, raf = 0;
  function tilt(c, x, y) { // x, y from -1 to 1
    c.style.setProperty('--ry', (x * MAX).toFixed(2) + 'deg');
    c.style.setProperty('--rx', (-y * MAX).toFixed(2) + 'deg');
    c.style.setProperty('--gx', (50 + x * 40).toFixed(1) + '%');
    c.style.setProperty('--gy', (50 + y * 40).toFixed(1) + '%');
  }
  function rest(c) { c.classList.remove('tilting'); tilt(c, 0, 0); }
  function fromEvent(c, ev) {
    var r = c.getBoundingClientRect();
    var x = ((ev.clientX - r.left) / r.width) * 2 - 1, y = ((ev.clientY - r.top) / r.height) * 2 - 1;
    c.classList.add('tilting');
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () { tilt(c, Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))); });
  }
  cards.forEach(function (c) {
    c.addEventListener('pointermove', function (ev) { fromEvent(c, ev); }, { passive: true });
    c.addEventListener('pointerdown', function (ev) { fromEvent(c, ev); }, { passive: true });
    c.addEventListener('pointerleave', function () { rest(c); });
    c.addEventListener('pointercancel', function () { rest(c); });
    c.addEventListener('pointerup', function (ev) { if (ev.pointerType !== 'mouse') rest(c); });
  });

  // Phones: tilt the cards on screen gently with the way the phone is held (no permission prompt; skipped where one is needed).
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function' && matchMedia('(hover: none)').matches) {
    var base = null, last = 0;
    window.addEventListener('deviceorientation', function (e) {
      if (e.beta == null || e.gamma == null) return;
      var now = Date.now(); if (now - last < 50) return; last = now;
      if (!base) base = { b: e.beta, g: e.gamma };
      var x = Math.max(-1, Math.min(1, (e.gamma - base.g) / 25)), y = Math.max(-1, Math.min(1, (e.beta - base.b) / 25));
      document.querySelectorAll('.l3d.play:not(.tilting)').forEach(function (c) { tilt(c, x * 0.6, y * 0.6); });
    }, { passive: true });
  }
})();

/* Friendly extras: continue where you left off (home), swipe dots, reading progress bar */
(function () {
  var d = document, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } }
  // 1. Continue where you left off
  var hs = d.querySelector('.hstart');
  if (hs && !d.querySelector('.hcont')) {
    var v = jget('ea_visits').filter(function (x) { return x && /^[a-z0-9-]+\.html$/.test(x.u || ''); }).slice(0, 4);
    if (v.length) {
      var box = d.createElement('section'); box.className = 'hcont'; box.setAttribute('aria-label', 'Continue where you left off');
      var h = d.createElement('h2'); h.textContent = 'Continue where you left off'; box.appendChild(h);
      var ul = d.createElement('ul');
      v.forEach(function (x) { var li = d.createElement('li'), a = d.createElement('a'); a.href = x.u; a.textContent = (x.t || x.u.replace(/\.html$/, '').replace(/-/g, ' ')); li.appendChild(a); ul.appendChild(li); });
      box.appendChild(ul); hs.parentNode.insertBefore(box, hs);
    }
  }
  // 2. Swipe dots under swipe rows
  d.querySelectorAll('.sc-row').forEach(function (row) {
    var items = row.children; if (items.length < 2) return;
    var dots = d.createElement('div'); dots.className = 'sc-dots'; dots.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < items.length; i++) dots.appendChild(d.createElement('i'));
    row.parentNode.insertBefore(dots, row.nextSibling);
    function upd() {
      var w = items[0].getBoundingClientRect().width + 14, n = Math.round(row.scrollLeft / w);
      [].forEach.call(dots.children, function (dot, j) { dot.classList.toggle('on', j === n); });
    }
    row.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true }); upd();
  });
  // 3. Reading progress bar on long guide pages
  var main = d.querySelector('main');
  if (main && d.querySelector('main h1') && !d.querySelector('.app-home') && main.innerText.length > 3500) {
    var bar = d.createElement('div'); bar.className = 'readbar'; bar.setAttribute('aria-hidden', 'true'); d.body.appendChild(bar);
    function prog() { var h = d.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; }
    addEventListener('scroll', function () { requestAnimationFrame(prog); }, { passive: true }); prog();
  }
})();

/* All tools: instant filter */
(function () {
  var box = document.querySelector('.alltools') || document.getElementById('f-tools'); if (!box) return;
  function openHash() { if (location.hash === '#f-tools') { box.open = true; box.scrollIntoView(); } }
  openHash(); window.addEventListener('hashchange', openHash);
  var inp = box.querySelector('input'), none = box.querySelector('.at-none');
  if (!inp) return;
  inp.addEventListener('input', function () {
    var q = inp.value.trim().toLowerCase(), any = false;
    box.querySelectorAll('.at-g').forEach(function (g) {
      var vis = 0;
      g.querySelectorAll('li').forEach(function (li) { var ok = !q || li.textContent.toLowerCase().indexOf(q) > -1; li.hidden = !ok; if (ok) vis++; });
      g.hidden = !vis; if (vis) any = true;
    });
    none.hidden = any;
  });
})();

/* Friendly: easy-use buttons, Aussie word of the day, emojis on guide headings */
(function () {
  var d = document, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 1. Easy-use buttons
  d.querySelectorAll('.ez-b').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-ez');
      if (k === 'big') { var e = d.querySelector('.easybtn'); if (e) e.click(); else d.body.classList.toggle('easy'); b.setAttribute('aria-pressed', d.body.classList.contains('easy')); }
      if (k === 'read') {
        if (!('speechSynthesis' in window)) { location.href = 'tap-and-listen.html'; return; }
        if (speechSynthesis.speaking) { speechSynthesis.cancel(); b.setAttribute('aria-pressed', 'false'); return; }
        var main = d.querySelector('main'), parts = [];
        main.querySelectorAll('h1,h2,.hd-t b,.nd b,.sc-t b,.hc5-main b,.tt b').forEach(function (x) { if (x.offsetParent !== null) parts.push(x.textContent.trim()); });
        var u = new SpeechSynthesisUtterance(parts.slice(0, 40).join('. ')); u.lang = 'en-AU'; u.rate = 0.95;
        u.onend = function () { b.setAttribute('aria-pressed', 'false'); };
        speechSynthesis.speak(u); b.setAttribute('aria-pressed', 'true');
      }
      if (k === 'lang') { var sel = d.querySelector('.langsel'); if (sel) { sel.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); setTimeout(function () { sel.focus(); }, 400); } else location.href = 'ask.html'; }
    });
  });
  // 2. Aussie word of the day (changes daily; "Another one" shows a random word)
  var W = [['','Arvo','afternoon','See you this arvo!'],['','Thongs','flip-flops for your feet (not underwear!)','Don\'t forget your thongs at the beach.'],['','Servo','petrol station','Grab milk at the servo.'],
    ['','Brekkie','breakfast','Brekkie is ready!'],['','Avo','avocado','Avo on toast, please.'],['','Maccas','McDonald\'s','Meet you at Maccas.'],
    ['','Esky','cooler box for drinks and food','Pack the esky for the picnic.'],['','Ute','pickup truck','He moved house with a ute.'],['','No worries','it\'s fine, no problem','Thanks! No worries.'],
    ['','Heaps','a lot, very','It\'s heaps hot today.'],['','Chockers','very full','The train was chockers.'],['','Footy','football (rugby or AFL)','Are you watching the footy?'],
    ['','Swimmers','swimsuit (Queensland: togs)','Bring your swimmers.'],['','Bikkie','biscuit or cookie','Want a bikkie with your tea?'],['','Knackered','very tired','I\'m knackered after work.'],
    ['','Reckon','think','I reckon it will rain.'],['','Mozzie','mosquito','Use spray, the mozzies are out.'],['','Sunnies','sunglasses','Grab your sunnies and hat.'],
    ['','Mate','friend (and also just "you")','Thanks, mate!'],['','Uni','university','She studies at uni.'],['','Sanga','sandwich','A cheese sanga for lunch.'],
    ['','Sickie','a day off sick','He took a sickie.'],['','G\'day','hello','G\'day! How are you going?'],['','Rego','car registration','My rego is due next month.']];
  var aw = d.querySelector('.aword');
  if (aw) {
    var day = Math.floor((Date.now() + 11 * 3600e3) / 864e5), i = day % W.length;
    function show(n) { var w = W[n]; aw.querySelector('.aw-e').textContent = w[0]; aw.querySelector('.aw-w').textContent = w[1]; aw.querySelector('.aw-m').textContent = 'Means: ' + w[2] + '. "' + w[3] + '"'; var c = aw.querySelector('.aw-card'); if (!still) { c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip'); } }
    show(i);
    aw.querySelector('.aw-next').addEventListener('click', function () { var n; do { n = Math.floor(Math.random() * W.length); } while (n === i && W.length > 1); i = n; show(i); });
  }
  // 3. Emojis on guide headings (not on the home page)
  if (!d.querySelector('.app-home')) {
    var M = [[/emergenc|000|urgent/i,''],[/scam|fraud|safe|safety|protect/i,''],[/medicare|health|doctor|gp\b|hospital|medicine/i,''],[/tax|tfn|abn|super/i,''],
      [/rent|bond|house|home|tenant/i,''],[/job|work|pay|wage|employ/i,''],[/school|study|uni|educat|kids|child/i,''],[/money|cost|price|save|budget|payment|fee/i,''],
      [/car|licen|drive|rego|transport|bus|train/i,''],[/phone|mobile|internet/i,''],[/step|how to|what to do/i,''],[/document|form|paper|apply/i,''],
      [/question|faq|ask/i,''],[/official|link|more help|source/i,''],[/tip|good to know/i,''],[/place|visit|travel|trip|map/i,''],[/food|halal|grocer/i,''],[/check|list/i,'']];
    d.querySelectorAll('main h2').forEach(function (h) {
      if (h.querySelector('.hemo') || /^\W/.test(h.textContent.trim()) || h.closest('.tm,.wx,.alltools,.pageqa')) return;
      for (var k = 0; k < M.length; k++) if (M[k][0].test(h.textContent)) { var s = d.createElement('span'); s.className = 'hemo'; s.setAttribute('aria-hidden', 'true'); s.textContent = M[k][1] + ' '; h.insertBefore(s, h.firstChild); break; }
    });
  }
})();

/* Joke of the day: tap to reveal, family friendly */
(function () {
  var box = document.querySelector('.joke'); if (!box) return;
  var J = [['What do you call a lazy kangaroo?','A pouch potato! '],['What do you call a boomerang that won\'t come back?','A stick! '],
    ['Why did the emu cross the road?','To prove it wasn\'t chicken! '],['What do sharks eat at the beach?','Fish and ships! '],
    ['What did the beach say when the tide came in?','Long time, no sea! '],['Why did the koala get the job?','It had all the right koala-fications! '],
    ['Why do kangaroos make great basketball players?','They are always jumping for the hoop! '],['Why did the sun go to school?','To get brighter! '],
    ['Why do magpies swoop in spring?','They want to say G\'day up close! '],['What is a kangaroo\'s favourite season?','Spring, of course! '],
    ['Why was the wombat so good at school?','It always thought outside the burrow! '],['What do you call a koala with no socks on?','Bear-foot! '],
    ['Why did the cockatoo sit on the clock?','It wanted to be on time! ⏰'],['What did the ocean say to the sand?','Nothing, it just waved! '],
    ['How do you make a tissue dance?','Put a little boogie in it! '],['Why did the bicycle fall over at the servo?','It was two-tired! '],
    ['What do you call a dinosaur that is sleeping?','A dino-snore! '],['Why can\'t you trust a crocodile at cards?','It always has a few up its sleeve... and no sleeves! ']];
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = box.querySelector('.jk-q'), a = box.querySelector('.jk-a'), sh = box.querySelector('.jk-show');
  var i = Math.floor((Date.now() + 11 * 3600e3) / 864e5) % J.length;
  function show(n) { q.textContent = J[n][0]; a.textContent = J[n][1]; a.hidden = true; sh.hidden = false; sh.setAttribute('aria-expanded', 'false'); }
  show(i);
  sh.addEventListener('click', function () { a.hidden = false; sh.hidden = true; sh.setAttribute('aria-expanded', 'true'); if (!still) { a.classList.remove('pop'); void a.offsetWidth; a.classList.add('pop'); } });
  box.querySelector('.jk-next').addEventListener('click', function () { var n; do { n = Math.floor(Math.random() * J.length); } while (n === i); i = n; show(i); });
})();

/* Home: keep it short. News, sales and state sections fold behind one button */
(function () {
  var d = document, home = d.querySelector('.app-home'); if (!home) return;
  var guides = d.querySelector('[aria-labelledby="hg-h"]'); if (!guides) return;
  var b = d.createElement('button'); b.type = 'button'; b.className = 'showmore'; b.setAttribute('aria-expanded', 'false');
  b.textContent = 'Show more: news, sales and your state';
  guides.parentNode.insertBefore(b, guides.nextSibling);
  d.documentElement.classList.add('home-short');
  b.addEventListener('click', function () {
    var open = d.documentElement.classList.toggle('home-more');
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
    b.textContent = open ? 'Show less' : 'Show more: news, sales and your state';
  });
})();

/* Home: put the state picker inside the "Your state" topic row */
(function () {
  var t = document.getElementById('hd-state-in'); if (!t) return;
  var n = 0, iv = setInterval(function () {
    var s = document.getElementById('sthome');
    if (s && s.parentNode !== t) { t.textContent = ''; t.appendChild(s); }
    if ((s && s.parentNode === t) || ++n > 40) clearInterval(iv);
  }, 250);
})();

/* Home: short silent clips in the top collage (photos stay as the fallback) */
(function () {
  var tiles = document.querySelectorAll('.hc-col .hc-t'); if (!tiles.length) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
  function add() {
    [].forEach.call(tiles, function (t, i) {
      var v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
      v.addEventListener('playing', function () { t.classList.add('vid-on'); });
      v.addEventListener('error', function () { t.classList.remove('vid-on'); });
      v.src = '/v/hero' + (i + 1) + '.mp4';
      t.appendChild(v);
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  }
  if (document.readyState === 'complete') setTimeout(add, 600); else window.addEventListener('load', function () { setTimeout(add, 600); });
})();

/* Home menu: keep the opened topic in view */
(function () {
  var rows = document.querySelectorAll('.hdir details.hd'); if (!rows.length) return;
  [].forEach.call(rows, function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      setTimeout(function () {
        var r = d.getBoundingClientRect();
        if (r.top < 70 || r.top > innerHeight * 0.55) { try { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { d.scrollIntoView(); } }
      }, 60);
    });
  });
})();

/* Every page: the top photo drifts and fades to a second photo on the same subject */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function go() {
  var fig = document.querySelector('figure.pagephoto, .prohero'); if (!fig) return;
  var img = fig.querySelector('img'); if (!img) return;
  fig.classList.add('pp-live');
  var c = navigator.connection; if (c && c.saveData) return;
  var P = {
    '1506973035872-a4ec16b8e8d9': '1513343987712-5da15ea2a9bb', '1513343987712-5da15ea2a9bb': '1506973035872-a4ec16b8e8d9',
    '1523482580672-f109ba8cb9be': '1513343987712-5da15ea2a9bb', '1655300256335-beef51a914fe': '1694327671725-e2a81cda3436',
    '1694327671725-e2a81cda3436': '1655300256335-beef51a914fe', '1560518883-ce09059eeffa': '1624137527136-66e631bdaa0e',
    '1624137527136-66e631bdaa0e': '1560518883-ce09059eeffa', '1725258080098-727051947997': '1534951009808-766178b47a4f',
    '1534951009808-766178b47a4f': '1656049471454-ff3c59812741', '1656049471454-ff3c59812741': '1725258080098-727051947997',
    '1618147686002-84b07f8bcf69': '1615829386703-e2bb66a7cb7d', '1615829386703-e2bb66a7cb7d': '1618147686002-84b07f8bcf69',
    '1542838132-92c53300491e': '1466637574441-749b8f19452f', '1466637574441-749b8f19452f': '1542838132-92c53300491e',
    '1676181739859-08330dea8999': '1672264597620-d792bb6de88d', '1454496406107-dc34337da8d6': '1672264597620-d792bb6de88d',
    '1505751172876-fa1923c5c528': '1631549916768-4119b2e5f926', '1631549916768-4119b2e5f926': '1505751172876-fa1923c5c528',
    '1593254192056-e86a24a58c28': '1513343987712-5da15ea2a9bb', '1509414556967-312906f278a0': '1523482580672-f109ba8cb9be'
  };
  var src = img.getAttribute('src') || '', m = src.match(/photo-([0-9]+-[0-9a-f]+)/); if (!m || !P[m[1]]) return;
  var i2 = new Image();
  i2.alt = ''; i2.decoding = 'async'; i2.className = 'pp2'; i2.setAttribute('aria-hidden', 'true');
  i2.onload = function () { img.parentNode.insertBefore(i2, img.nextSibling); };
  i2.src = src.replace(m[1], P[m[1]]);
  }
  if (document.readyState === 'complete') setTimeout(go, 1200); else window.addEventListener('load', function () { setTimeout(go, 1200); });
})();

/* The "How to use this page" help starts closed so the page content comes first */
(function () { [].forEach.call(document.querySelectorAll('details.easyhelp[open]'), function (d) { d.open = false; }); })();
