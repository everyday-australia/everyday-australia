/* Kite Nest chat bubble: a small helper on every page.
   Instant answers come from the site's own checked answers (askkb.json) and page list (search-index.json),
   worked out in the visitor's browser. Nothing typed here is sent anywhere until the visitor presses
   "Ask the full helper", which opens the Ask page with their question. */
(function () {
  var D = document;
  if (D.querySelector('.kbub') || /\/ask(\.html)?$/.test(location.pathname)) return;
  var KB = null, loading = false, lastFocus = null;
  var STOP = /^(the|a|an|i|my|me|to|do|does|how|what|is|are|can|of|in|for|on|and|or|it|if|get|need|want|with|at|from|when|where|who|why|you|your|be|have|has|about|back|much|many|there|will|should|would|could|am|not|no|this|that|find|number|apply|australia|australian|near|best|way|please|help|tell|know)$/;
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function words(t) { return String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1 && !STOP.test(w); }); }
  function svg(p) { return '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; }
  var ICON_CHAT = svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>');
  var ICON_X = svg('<path d="M6 6l12 12M18 6L6 18"/>');

  // The button sits where the old voice button was, so the existing rules that hide it (print, embeds, Pro view) still apply.
  var btn = el('button', 'vfab kbub'); btn.type = 'button';
  btn.setAttribute('aria-label', 'Ask Kite Nest a question'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'kbpan');
  btn.innerHTML = ICON_CHAT;

  var pan = el('section', 'kbpan'); pan.id = 'kbpan'; pan.hidden = true;
  pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-modal', 'false'); pan.setAttribute('aria-labelledby', 'kbttl');
  var head = el('div', 'kbhead');
  var ttl = el('h2', 'kbttl', 'Ask Kite Nest'); ttl.id = 'kbttl';
  var cls = el('button', 'kbx'); cls.type = 'button'; cls.setAttribute('aria-label', 'Close the helper'); cls.innerHTML = ICON_X;
  head.appendChild(ttl); head.appendChild(cls); pan.appendChild(head);
  pan.appendChild(el('p', 'kbsub', 'Type a few words, like "bond", "Medicare card" or "tax return", and get checked answers straight away.'));

  var form = el('form', 'kbform'); form.setAttribute('role', 'search');
  var lab = el('label', 'kbsr', 'Your question'); lab.setAttribute('for', 'kbq');
  var q = el('input', 'kbq'); q.id = 'kbq'; q.type = 'search'; q.autocomplete = 'off'; q.maxLength = 300; q.placeholder = 'Ask anything about life in Australia';
  var go = el('button', 'kbgo', 'Ask'); go.type = 'submit';
  form.appendChild(lab); form.appendChild(q); form.appendChild(go); pan.appendChild(form);

  var chips = el('div', 'kbchips');
  ['Rental bond', 'Medicare card', 'Tax return', 'Is this a scam?', 'Find a doctor'].forEach(function (t) {
    var c = el('button', 'kbchip', t); c.type = 'button';
    c.addEventListener('click', function () { q.value = t; show(); q.focus(); });
    chips.appendChild(c);
  });
  pan.appendChild(chips);

  var res = el('div', 'kbres'); res.setAttribute('aria-live', 'polite'); pan.appendChild(res);

  var foot = el('div', 'kbfoot');
  var full = el('a', 'kbfull', 'Ask the full helper'); full.href = 'ask.html';
  var talk = el('a', 'kbtalk', 'Talk instead'); talk.href = 'ask.html#talk';
  foot.appendChild(full); foot.appendChild(talk); pan.appendChild(foot);
  var note = el('p', 'kbnote');
  note.appendChild(D.createTextNode('Instant answers come from Kite Nest\'s own checked answers and stay on your device. Your question is only sent to an AI service if you press Ask the full helper. General information only. Never type passwords, card, bank, tax file or Medicare numbers. '));
  var pv = el('a', null, 'Privacy'); pv.href = 'privacy.html'; note.appendChild(pv);
  pan.appendChild(note);

  function setFull() {
    var v = q.value.trim();
    full.href = v ? 'ask.html?q=' + encodeURIComponent(v.slice(0, 300)) + '&go=1' : 'ask.html';
  }
  function load() {
    if (KB || loading) return; loading = true;
    fetch('askkb.json').then(function (r) { return r.json(); }).then(function (j) { KB = j; show(); })
      .catch(function () { loading = false; });
  }
  function pages(ws) {
    var SI = window.H2C_SEARCH || [], hits = [];
    SI.forEach(function (it) {
      if (!it || !it.t || !it.u || it.k === 'Where to go' || it.k === 'Stores and services A to Z' || /^questions-and-answers/.test(it.u)) return;
      var t = ' ' + it.t.toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ', d = (it.d || '').toLowerCase(), n = 0, m = 0;
      ws.forEach(function (w) { if (t.indexOf(' ' + w) > -1) { n += 3; m++; } else if (d.indexOf(w) > -1) { n += 1; m++; } });
      if (m >= Math.ceil(ws.length * 0.67) && n >= 3) hits.push([n, it]);
    });
    hits.sort(function (a, b) { return b[0] - a[0]; });
    return hits.slice(0, 3).map(function (h) { return h[1]; });
  }
  function show() {
    setFull();
    var ws = words(q.value); res.textContent = '';
    chips.hidden = !!q.value.trim();
    if (!ws.length) return;
    if (!KB) { res.appendChild(el('p', 'kbmut', 'Loading answers…')); load(); return; }
    var qa = [];
    KB.qa.forEach(function (x) {
      var tq = x.q.toLowerCase(), ta = x._a || (x._a = x.a.replace(/<[^>]+>/g, ' ').toLowerCase()), n = 0, m = 0;
      ws.forEach(function (w) { if (tq.indexOf(w) > -1) { n += 3; m++; } else if (ta.indexOf(w) > -1) { n += 1; m++; } });
      if (m >= Math.ceil(ws.length * 0.67) && n >= 3) qa.push([n, x]);
    });
    qa.sort(function (a, b) { return b[0] - a[0]; }); qa = qa.slice(0, 4);
    var pg = pages(ws);
    if (qa.length) {
      res.appendChild(el('h3', 'kbh', 'Checked answers'));
      qa.forEach(function (r, i) {
        var dt = D.createElement('details'); dt.className = 'kbqa'; if (i === 0 && r[0] >= 6) dt.open = true;
        dt.appendChild(el('summary', null, r[1].q));
        var body = el('div', 'kba'); body.innerHTML = r[1].a; // the site's own checked answer text
        dt.appendChild(body); res.appendChild(dt);
      });
    }
    if (pg.length) {
      res.appendChild(el('h3', 'kbh', 'The right page for this'));
      var ul = el('ul', 'kbpages');
      pg.forEach(function (it) { var li = el('li'), a = el('a', null, it.t); a.href = it.u; li.appendChild(a); ul.appendChild(li); });
      res.appendChild(ul);
    }
    if (!qa.length && !pg.length) res.appendChild(el('p', 'kbmut', 'No checked answer for that yet. Press Ask the full helper and it will answer your exact question.'));
    else res.appendChild(el('p', 'kbmut', 'Not what you meant? Press Ask the full helper.'));
  }
  function open() {
    lastFocus = D.activeElement; pan.hidden = false; btn.setAttribute('aria-expanded', 'true'); btn.innerHTML = ICON_X;
    btn.setAttribute('aria-label', 'Close the helper'); D.body.classList.add('kbopen'); load(); setTimeout(function () { q.focus(); }, 30);
  }
  function close(back) {
    pan.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.innerHTML = ICON_CHAT;
    btn.setAttribute('aria-label', 'Ask Kite Nest a question'); D.body.classList.remove('kbopen');
    if (back !== false) (lastFocus && lastFocus.focus ? lastFocus : btn).focus();
  }
  btn.addEventListener('click', function () { if (pan.hidden) open(); else close(); });
  cls.addEventListener('click', function () { close(); });
  q.addEventListener('input', show);
  form.addEventListener('submit', function (e) {
    e.preventDefault(); show();
    if (q.value.trim()) location.href = full.href;
  });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pan.hidden) close(); });
  D.addEventListener('click', function (e) { if (pan.hidden) return; var path = e.composedPath ? e.composedPath() : [e.target]; if (path.indexOf(pan) < 0 && path.indexOf(btn) < 0 && !pan.contains(e.target) && !btn.contains(e.target)) close(false); });
  D.body.appendChild(pan); D.body.appendChild(btn);
})();
