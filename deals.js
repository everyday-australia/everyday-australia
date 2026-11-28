/* Everyday Australia: halal food deals. Live feed, redeem codes with QR, favourites, and a venue area.
   Talks to the site's own deals service (Netlify function). No money passes through the site. */
(function () {
  'use strict';
  var d = document, API = '/.netlify/functions/deals';
  function $(id) { return d.getElementById(id); }
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function key() { var k = ''; try { k = localStorage.getItem('ea_dkey') || ''; } catch (e) { } if (!/^[a-f0-9]{64}$/.test(k)) { var b = new Uint8Array(32); crypto.getRandomValues(b); k = [].map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); try { localStorage.setItem('ea_dkey', k); } catch (e) { } } return k; }
  function get(q) { return fetch(API + '?' + q, { credentials: 'same-origin' }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); }); }
  function post(a, body) { body = body || {}; body.key = key(); return fetch(API + '?a=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }, function () { throw { message: 'The deals service is not available here yet.' }; }); }); }
  var root = $('dealapp'); if (!root) return;
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], STATES = { nsw: 'NSW', vic: 'VIC', qld: 'QLD', wa: 'WA', sa: 'SA', tas: 'TAS', act: 'ACT', nt: 'NT' };
  var KIND = { dine: 'Dine in', take: 'Takeaway', both: 'Dine in or takeaway' };
  var CUIS = ['Bangladeshi', 'Indian', 'Pakistani', 'Afghan', 'Lebanese', 'Turkish', 'Arabic', 'Persian', 'Malaysian', 'Indonesian', 'Somali', 'African', 'Asian', 'Burgers', 'Pizza', 'Chicken', 'Kebab', 'Bakery', 'Cafe', 'Dessert', 'Other'];
  var offline = false, all = [];
  function t12(s) { var h = +s.slice(0, 2), m = s.slice(3); return (h % 12 || 12) + (m === '00' ? '' : ':' + m) + (h < 12 ? 'am' : 'pm'); }
  function days(a) { a = (a || []).slice().sort(); if (a.length === 7) return 'Every day'; if (a.join() === '1,2,3,4,5') return 'Weekdays'; if (a.join() === '0,6') return 'Weekends'; return a.map(function (i) { return DAYS[i]; }).join(', '); }
  function badge(x) { return x.live ? 'On now until ' + t12(x.end) : (x.days.indexOf(new Date().getDay()) >= 0 ? 'Today ' + t12(x.start) + ' to ' + t12(x.end) : days(x.days) + ' ' + t12(x.start) + ' to ' + t12(x.end)); }
  // ---------- tabs ----------
  var tabs = [].slice.call(root.querySelectorAll('[data-dtab]'));
  function show(n) { tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.dtab === n)); }); ['feed', 'mine', 'venue'].forEach(function (p) { $('dp-' + p).hidden = p !== n; }); if (n === 'mine') renderMine(); if (n === 'venue') loadVenue(); }
  tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.dataset.dtab); }); });
  // ---------- feed ----------
  var fs = $('dfstate'), fc = $('dfcuis'), fk = $('dfkind'), fn = $('dfnow'), fq = $('dfq'), grid = $('dgrid'), msg = $('dmsg');
  Object.keys(STATES).forEach(function (k) { fs.appendChild(new Option(STATES[k], k)); }); CUIS.forEach(function (c) { fc.appendChild(new Option(c, c)); });
  var st = (jget('ea_state', '') || '').toString().toLowerCase(); try { st = (localStorage.getItem('ea_state') || '').toLowerCase(); } catch (e) { } if (STATES[st]) fs.value = st;
  function load() {
    msg.textContent = 'Loading deals...'; grid.textContent = '';
    get('a=list&state=' + encodeURIComponent(fs.value)).then(function (j) { offline = false; all = j.items || []; render(); }).catch(function () { offline = true; all = []; render(); });
  }
  function render() {
    grid.textContent = '';
    if (offline) { msg.textContent = 'Live deals start once Everyday Australia is on its own web address. Until then, use the map search above.'; return; }
    var q = fq.value.trim().toLowerCase(), favs = jget('ea_dfav', []);
    var items = all.filter(function (x) { return (!fc.value || x.cuisine === fc.value) && (!fk.value || x.kind === fk.value || x.kind === 'both') && (!fn.checked || x.live) && (!q || (x.venue + ' ' + x.suburb + ' ' + x.title + ' ' + x.cuisine).toLowerCase().indexOf(q) >= 0); });
    items.sort(function (a, b) { return (b.live - a.live) || ((favs.indexOf(b.vid) >= 0) - (favs.indexOf(a.vid) >= 0)) || (b.featured - a.featured) || (b.pct - a.pct); });
    msg.textContent = items.length ? items.length + (items.length === 1 ? ' deal' : ' deals') : (all.length ? 'No deals match. Try other filters.' : 'No deals here yet. Know a good place? Tell them they can post deals free in For venues.');
    items.forEach(function (x) {
      var c = el('button', 'dcard' + (x.live ? ' live' : '')); c.type = 'button';
      c.appendChild(el('span', 'dpct', x.pct + '%')); c.appendChild(el('span', 'doff', 'off'));
      var b = el('span', 'dbody'); b.appendChild(el('b', null, x.venue + (favs.indexOf(x.vid) >= 0 ? ' ♥' : '')));
      b.appendChild(el('span', null, x.title)); b.appendChild(el('span', 'mut', x.cuisine + ' · ' + x.suburb + ' ' + (STATES[x.state] || '') + ' · ' + KIND[x.kind]));
      b.appendChild(el('span', 'dwhen' + (x.live ? ' on' : ''), badge(x))); if (x.featured) b.appendChild(el('span', 'dfeat', 'Featured'));
      c.appendChild(b); c.addEventListener('click', function () { open(x.id); }); grid.appendChild(c);
    });
  }
  [fs].forEach(function (x) { x.addEventListener('change', function () { try { localStorage.setItem('ea_state', fs.value); } catch (e) { } load(); }); });
  [fc, fk, fn].forEach(function (x) { x.addEventListener('change', render); }); fq.addEventListener('input', render);
  // ---------- deal detail ----------
  var dlg = $('ddlg'), body = $('ddbody');
  $('ddclose').addEventListener('click', function () { dlg.hidden = true; });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.hidden = true; });
  function open(id) {
    body.textContent = 'Loading...'; dlg.hidden = false;
    get('a=deal&id=' + encodeURIComponent(id)).then(function (j) {
      var x = j.deal, v = j.venue; body.textContent = '';
      body.appendChild(el('p', 'dbigpct', x.pct + '% off'));
      body.appendChild(el('h2', null, v.name)); body.appendChild(el('p', null, x.title));
      body.appendChild(el('p', 'dwhen' + (x.live ? ' on' : ''), badge(x) + ' · ' + days(x.days)));
      body.appendChild(el('p', 'mut', KIND[x.kind] + ' · ' + v.cuisine + ' · Halal certified by ' + v.certifier + (v.cert ? ' (certificate ' + v.cert + ')' : '')));
      if (x.items && x.items.length) {
        body.appendChild(el('h3', null, 'Popular dishes'));
        var ul = el('ul', 'dmenu'); x.items.forEach(function (i) { var li = el('li'); li.appendChild(el('span', null, i.name)); var p = el('span', 'dprice'); var was = el('s', 'mut', '$' + i.price.toFixed(2)); p.appendChild(was); p.appendChild(d.createTextNode(' $' + (i.price * (1 - x.pct / 100)).toFixed(2))); li.appendChild(p); ul.appendChild(li); });
        body.appendChild(ul); body.appendChild(el('p', 'mut', 'Prices after the discount are worked out for you. The venue sets the final price.'));
      }
      if (x.note) body.appendChild(el('p', null, 'Conditions: ' + x.note));
      var addr = [v.address, v.suburb, STATES[v.state]].filter(Boolean).join(', ');
      var acts = el('p', 'acts');
      var map = el('a', 'btn', 'Directions'); map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v.name + ' ' + addr); map.target = '_blank'; map.rel = 'noopener'; acts.appendChild(map);
      if (v.phone) { var ph = el('a', 'btn', 'Call'); ph.href = 'tel:' + v.phone.replace(/[^\d+]/g, ''); acts.appendChild(ph); }
      if (/^https:\/\//.test(v.web || '')) { var w = el('a', 'btn', 'Website'); w.href = v.web; w.target = '_blank'; w.rel = 'noopener'; acts.appendChild(w); }
      var favs = jget('ea_dfav', []), fb = el('button', 'btn', favs.indexOf(v.id) >= 0 ? '♥ Saved' : '♡ Save venue'); fb.type = 'button';
      fb.onclick = function () { var f = jget('ea_dfav', []), i = f.indexOf(v.id); if (i >= 0) f.splice(i, 1); else f.push(v.id); jset('ea_dfav', f); var n = jget('ea_dfavn', {}); n[v.id] = v.name; jset('ea_dfavn', n); fb.textContent = i >= 0 ? '♡ Save venue' : '♥ Saved'; render(); };
      acts.appendChild(fb);
      var sh = el('button', 'btn', 'Share'); sh.type = 'button'; sh.onclick = function () { var t = x.pct + '% off at ' + v.name + ' (' + v.suburb + '): ' + x.title + '. Deal on Everyday Australia'; if (navigator.share) navigator.share({ title: v.name, text: t, url: location.href.split('#')[0] }).catch(function () { }); else location.href = 'https://wa.me/?text=' + encodeURIComponent(t + ' ' + location.href.split('#')[0]); }; acts.appendChild(sh);
      body.appendChild(acts);
      var rbox = el('div', 'dredeem'); body.appendChild(rbox);
      if (x.live) { var rb = el('button', 'btn dbig', 'Redeem this deal'); rb.type = 'button'; rb.onclick = function () { redeem(x, v, rbox, rb); }; rbox.appendChild(rb); rbox.appendChild(el('p', 'mut', 'Redeem when you arrive. You get a one-time code to show at the counter before you pay.')); }
      else rbox.appendChild(el('p', 'note', 'You can redeem this deal when it is on: ' + days(x.days) + ', ' + t12(x.start) + ' to ' + t12(x.end) + '.'));
      body.appendChild(el('p', 'mut', 'Halal status is set by the venue\'s certifier. If anything looks wrong, tell us on the support page.'));
    }).catch(function (e) { body.textContent = (e && e.message) || 'This deal is not available.'; });
  }
  function qr(text, size) {
    var c = el('canvas'); if (typeof qrcode !== 'function') return c; var q = qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), cell = Math.floor(size / (n + 8)), s = cell * (n + 8); c.width = c.height = s; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, s, s); x.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + 4) * cell, (r + 4) * cell, cell, cell); c.setAttribute('aria-label', 'QR code ' + text); return c;
  }
  function codeCard(r, box) {
    box.textContent = '';
    box.appendChild(el('p', 'dcodelbl', 'Show this at the counter'));
    box.appendChild(el('p', 'dcode', r.code.slice(0, 3) + ' ' + r.code.slice(3)));
    box.appendChild(el('p', null, r.pct + '% off at ' + r.venue + ' · ' + r.title));
    box.appendChild(qr(r.code, 220));
    box.appendChild(el('p', 'mut', 'Valid until ' + new Date(r.until).toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }) + ' today. One use only.'));
  }
  function redeem(x, v, box, btn) {
    btn.disabled = true; btn.textContent = 'Getting your code...';
    post('redeem', { id: x.id }).then(function (j) {
      var r = { code: j.code, until: j.until, did: x.id, venue: v.name, suburb: v.suburb, title: x.title, pct: x.pct, t: Date.now() };
      var m = jget('ea_dredeem', []).filter(function (y) { return y.code !== r.code; }); m.unshift(r); jset('ea_dredeem', m.slice(0, 30));
      codeCard(r, box);
    }).catch(function (e) { btn.disabled = false; btn.textContent = 'Redeem this deal'; box.appendChild(el('p', 'note', (e && e.message) || 'Could not redeem right now.')); });
  }
  // ---------- my deals ----------
  function renderMine() {
    var box = $('dp-mine'); box.textContent = '';
    var m = jget('ea_dredeem', []), now = Date.now();
    box.appendChild(el('h3', null, 'My codes'));
    if (!m.length) box.appendChild(el('p', 'mut', 'Codes you redeem show here, so you can find them again at the counter.'));
    m.forEach(function (r) { var c = el('div', 'card'); if (r.until > now) codeCard(r, c); else { c.appendChild(el('b', null, r.venue + ': ' + r.pct + '% off')); c.appendChild(el('p', 'mut', 'Code ' + r.code + ' · expired ' + new Date(r.until).toLocaleDateString('en-AU'))); } box.appendChild(c); });
    var saved = 0; m.forEach(function (r) { saved++; });
    box.appendChild(el('h3', null, 'Saved venues'));
    var f = jget('ea_dfav', []), n = jget('ea_dfavn', {});
    if (!f.length) box.appendChild(el('p', 'mut', 'Tap ♡ Save venue on a deal. Saved venues show first in the feed.'));
    else { var ul = el('ul'); f.forEach(function (id) { ul.appendChild(el('li', null, n[id] || 'Venue')); }); box.appendChild(ul); }
    if (m.length) { var cl = el('button', 'btn', 'Clear old codes'); cl.type = 'button'; cl.onclick = function () { jset('ea_dredeem', jget('ea_dredeem', []).filter(function (r) { return r.until > Date.now(); })); renderMine(); }; box.appendChild(cl); }
  }
  // ---------- venue area ----------
  var vbox = $('dp-venue');
  function field(lbl, inp) { var p = el('p'); var l = el('label', null, lbl); l.style.display = 'block'; l.style.fontWeight = '700'; if (inp.id) l.htmlFor = inp.id; p.appendChild(l); p.appendChild(inp); inp.style.width = '100%'; return p; }
  function input(id, ph, type) { var i = el('input'); i.id = id; i.placeholder = ph || ''; if (type) i.type = type; return i; }
  function loadVenue() {
    vbox.textContent = ''; vbox.appendChild(el('p', 'mut', 'Loading...'));
    post('mine').then(function (j) { vbox.textContent = ''; if (!j.venue) venueForm(null); else dash(j); })
      .catch(function (e) { vbox.textContent = ''; vbox.appendChild(el('p', 'note', 'The venue area works once Everyday Australia is on its own web address. Here is what venues will be able to do: post deals with times and a daily limit, show their best dishes and prices, and check customers\' codes at the counter. Free.')); });
  }
  function venueForm(v) {
    vbox.textContent = '';
    vbox.appendChild(el('h3', null, v ? 'Edit your venue' : 'List your venue (free)'));
    vbox.appendChild(el('p', 'mut', 'Only halal-certified food businesses without alcohol can post deals. We check every venue before it goes live. This device becomes your venue login: keep it safe.'));
    var f = el('form', 'card');
    var nm = input('vn', 'Venue name'), abn = input('vabn', '11-digit ABN', 'text'), cer = input('vcer', 'For example the name of your halal certifier'), cno = input('vcno', 'Certificate number (optional)'), ad = input('vad', 'Street address'), sb = input('vsb', 'Suburb'), ph = input('vph', 'Business phone (optional)', 'tel'), web = input('vweb', 'https:// (optional)', 'url');
    var stt = el('select'); stt.id = 'vst'; Object.keys(STATES).forEach(function (k) { stt.appendChild(new Option(STATES[k], k)); }); var cu = el('select'); cu.id = 'vcu'; CUIS.forEach(function (c) { cu.appendChild(new Option(c, c)); });
    if (v) { nm.value = v.name; cer.value = v.certifier; cno.value = v.cert || ''; ad.value = v.address || ''; sb.value = v.suburb; stt.value = v.state; cu.value = v.cuisine; ph.value = v.phone || ''; web.value = v.web || ''; }
    [field('Venue name', nm), field('ABN', abn), field('Halal certifier', cer), field('Halal certificate number', cno), field('Address', ad), field('Suburb', sb), field('State', stt), field('Cuisine', cu), field('Phone', ph), field('Website', web)].forEach(function (x) { f.appendChild(x); });
    var c1 = el('label'); var k1 = el('input'); k1.type = 'checkbox'; c1.appendChild(k1); c1.appendChild(d.createTextNode(' I am 18 or older and allowed to list this business')); f.appendChild(el('p')).appendChild(c1);
    var c2 = el('label'); var k2 = el('input'); k2.type = 'checkbox'; c2.appendChild(k2); c2.appendChild(d.createTextNode(' The venue is halal certified and does not serve alcohol')); f.appendChild(el('p')).appendChild(c2);
    var sbm = el('button', 'btn', v ? 'Save venue' : 'Send for checking'); sbm.type = 'submit'; f.appendChild(sbm); var out = el('p', 'note'); out.hidden = true; f.appendChild(out);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); out.hidden = false;
      if (!k1.checked || !k2.checked) { out.textContent = 'Please tick both boxes.'; return; }
      sbm.disabled = true; out.textContent = 'Saving...';
      post('venue', { name: nm.value, abn: abn.value, certifier: cer.value, cert: cno.value, address: ad.value, suburb: sb.value, state: stt.value, cuisine: cu.value, phone: ph.value, web: web.value, age18: true, owner: k1.checked && k2.checked })
        .then(function (j) { out.textContent = j.venue.status === 'ok' ? 'Approved. You can post deals now.' : j.venue.status === 'blocked' ? 'Not approved: ' + (j.reason || 'this venue does not meet our halal rules.') : 'Thanks. We are checking your venue. You can prepare deals now; they go live once approved.'; setTimeout(loadVenue, 1200); })
        .catch(function (e) { out.textContent = (e && e.message) || 'Could not save.'; }).then(function () { sbm.disabled = false; });
    });
    vbox.appendChild(f);
  }
  function dash(j) {
    var v = j.venue; vbox.textContent = '';
    var top = el('div', 'card'); top.appendChild(el('h3', null, v.name)); top.appendChild(el('p', 'mut', v.suburb + ' ' + (STATES[v.state] || '') + ' · ' + v.cuisine + ' · ' + (v.status === 'ok' ? 'Approved' : v.status === 'blocked' ? 'Not approved' : 'Being checked')));
    var eb = el('button', 'btn', 'Edit venue'); eb.type = 'button'; eb.onclick = function () { venueForm(v); }; top.appendChild(eb); vbox.appendChild(top);
    // check a code
    var ck = el('form', 'card'); ck.appendChild(el('h3', null, 'Check a customer\'s code'));
    var ci = input('dcin', 'For example ABC 234'); ci.autocapitalize = 'characters'; ci.maxLength = 8; ck.appendChild(field('Code', ci));
    var cb = el('button', 'btn', 'Check code'); cb.type = 'submit'; ck.appendChild(cb); var co = el('div'); ck.appendChild(co);
    ck.addEventListener('submit', function (e) {
      e.preventDefault(); co.textContent = 'Checking...';
      post('check', { code: ci.value }).then(function (r) {
        co.textContent = ''; co.appendChild(el('p', 'dok', '✓ Valid: ' + r.pct + '% off · ' + r.title));
        var ub = el('button', 'btn', 'Mark as used'); ub.type = 'button'; ub.onclick = function () { post('check', { code: ci.value, use: true }).then(function () { co.textContent = ''; co.appendChild(el('p', 'dok', 'Done. Code marked as used. Give the ' + r.pct + '% discount.')); ci.value = ''; loadDeals(); }).catch(function (e) { co.textContent = (e && e.message) || 'Could not update.'; }); }; co.appendChild(ub);
      }).catch(function (e) { co.textContent = ''; co.appendChild(el('p', 'note', '✗ ' + ((e && e.message) || 'Not valid.'))); });
    });
    vbox.appendChild(ck);
    var list = el('div'); vbox.appendChild(list);
    function loadDeals() { post('mine').then(function (k) { drawDeals(k.deals || []); }).catch(function () { }); }
    function drawDeals(ds) {
      list.textContent = ''; list.appendChild(el('h3', null, 'Your deals'));
      if (!ds.length) list.appendChild(el('p', 'mut', 'No deals yet. Post your first one below.'));
      ds.forEach(function (x) {
        var c = el('div', 'card'); c.appendChild(el('b', null, x.pct + '% off · ' + x.title));
        c.appendChild(el('p', 'mut', days(x.days) + ' ' + t12(x.start) + ' to ' + t12(x.end) + ' · ' + KIND[x.kind] + ' · ' + (x.status === 'ok' ? (x.live ? 'On now' : 'Approved') : x.status === 'blocked' ? 'Not approved' : 'Being checked') + ' · ends ' + new Date(x.until).toLocaleDateString('en-AU')));
        c.appendChild(el('p', null, 'Redeemed today: ' + x.today + (x.limit ? ' of ' + x.limit : '')));
        var a = el('p', 'acts'), e1 = el('button', 'btn', 'Edit'), e2 = el('button', 'btn', 'Delete'); e1.type = e2.type = 'button';
        e1.onclick = function () { dealForm(x); form.scrollIntoView({ behavior: 'smooth' }); };
        e2.onclick = function () { if (!window.confirm || window.confirm('Delete this deal?')) post('del', { id: x.id }).then(loadDeals); };
        a.appendChild(e1); a.appendChild(e2); c.appendChild(a); list.appendChild(c);
      });
    }
    drawDeals(j.deals || []);
    var fmsg = el('p', 'note'); fmsg.hidden = true; fmsg.setAttribute('aria-live', 'polite'); vbox.appendChild(fmsg);
    var form = el('form', 'card'); vbox.appendChild(form);
    function dealForm(x) {
      form.textContent = ''; form.appendChild(el('h3', null, x ? 'Edit deal' : 'Post a new deal'));
      var ti = input('dti', 'For example 30% off the whole bill, 2 to 5pm'), pc = input('dpc', '5 to 70', 'number'); pc.min = 5; pc.max = 70;
      var kd = el('select'); kd.id = 'dkd'; Object.keys(KIND).forEach(function (k) { kd.appendChild(new Option(KIND[k], k)); });
      var s1 = input('ds1', '', 'time'), s2 = input('ds2', '', 'time'); s1.value = '14:00'; s2.value = '17:00';
      var lim = input('dlim', '0 = no limit', 'number'); lim.min = 0; var wk = el('select'); wk.id = 'dwk'; [1, 2, 4, 8].forEach(function (n) { wk.appendChild(new Option(n + (n === 1 ? ' week' : ' weeks'), n)); }); wk.value = '4';
      var note = el('textarea'); note.id = 'dnote'; note.rows = 2; note.placeholder = 'For example: not with other offers, min 2 people';
      form.appendChild(field('Headline', ti)); form.appendChild(field('Discount %', pc)); form.appendChild(field('Dine in or takeaway', kd));
      var dp = el('p'); dp.appendChild(el('b', null, 'Days')); dp.appendChild(el('br')); var dbx = [];
      DAYS.forEach(function (n, i) { var l = el('label'); l.style.marginRight = '10px'; var c = el('input'); c.type = 'checkbox'; c.value = i; c.checked = x ? x.days.indexOf(i) >= 0 : (i >= 1 && i <= 5); dbx.push(c); l.appendChild(c); l.appendChild(d.createTextNode(' ' + n)); dp.appendChild(l); });
      form.appendChild(dp); form.appendChild(field('Starts', s1)); form.appendChild(field('Ends', s2)); form.appendChild(field('Daily limit (how many customers a day)', lim)); form.appendChild(field('Run for', wk));
      var ip = el('div'); ip.appendChild(el('b', null, 'Your best dishes (shown with the discounted price)')); var rows = [];
      for (var r = 0; r < 5; r++) { var row = el('p'); row.style.display = 'flex'; row.style.gap = '6px'; var n1 = input('', 'Dish name'), p1 = input('', 'Price $', 'number'); p1.step = '0.01'; p1.style.maxWidth = '110px'; n1.setAttribute('aria-label', 'Dish ' + (r + 1)); p1.setAttribute('aria-label', 'Price of dish ' + (r + 1)); if (x && x.items && x.items[r]) { n1.value = x.items[r].name; p1.value = x.items[r].price; } row.appendChild(n1); row.appendChild(p1); rows.push([n1, p1]); ip.appendChild(row); }
      form.appendChild(ip); form.appendChild(field('Conditions (optional)', note));
      if (x) { ti.value = x.title; pc.value = x.pct; kd.value = x.kind; s1.value = x.start; s2.value = x.end; lim.value = x.limit || ''; note.value = x.note || ''; }
      var sb = el('button', 'btn', x ? 'Save deal' : 'Post deal'); sb.type = 'submit'; form.appendChild(sb); var out = el('p', 'note'); out.hidden = true; form.appendChild(out);
      form.onsubmit = function (e) {
        e.preventDefault(); out.hidden = false; sb.disabled = true; out.textContent = 'Saving...';
        post('deal', { id: x ? x.id : '', title: ti.value, pct: pc.value, kind: kd.value, start: s1.value, end: s2.value, limit: lim.value, weeks: wk.value, note: note.value, days: dbx.filter(function (c) { return c.checked; }).map(function (c) { return +c.value; }), items: rows.map(function (r) { return { name: r[0].value, price: r[1].value }; }) })
          .then(function (k) { out.hidden = true; fmsg.hidden = false; fmsg.textContent = k.status === 'ok' ? 'Your deal is live now. Customers can see it.' : k.status === 'blocked' ? 'Not approved: ' + (k.reason || 'it does not meet our halal rules.') : 'Deal saved. It goes live once we have checked it.'; loadDeals(); dealForm(null); })
          .catch(function (e) { out.textContent = (e && e.message) || 'Could not save.'; }).then(function () { sb.disabled = false; });
      };
    }
    dealForm(null);
  }
  load();
  if (location.hash === '#venues') show('venue');
  window.addEventListener('hashchange', function () { if (location.hash === '#venues') { show('venue'); try { $('deals').scrollIntoView({ block: 'start' }); } catch (e) { } } });
})();
