/* LittleGumTree rewards: partner offers confirmed by each business. Expired offers hide themselves. */
(function () {
  'use strict';
  var d = document, box = d.getElementById('rwlist'), sel = d.getElementById('rwsec'), cnt = d.getElementById('rwcount');
  if (!box) return;
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function today() { var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
  function nice(s) { try { return new Date(s + 'T00:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return s; } }
  function safe(u) { return /^https:\/\//.test(u || '') ? u : ''; }
  var all = [];
  function card(o) {
    var a = el('article', 'rwcard');
    var h = el('h3', null, o.name); a.appendChild(h);
    a.appendChild(el('p', 'rwoffer', o.offer));
    if (o.code) {
      var r = el('div', 'rwcode');
      r.appendChild(el('code', null, o.code));
      var b = el('button', 'btn rwcopy', 'Copy code'); b.type = 'button';
      b.addEventListener('click', function () {
        var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy code'; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(o.code).then(done, function () { }); else done();
      });
      r.appendChild(b); a.appendChild(r);
    }
    var m = [];
    if (o.sector) m.push(o.sector);
    if (o.where) m.push(o.where);
    m.push('Ends ' + nice(o.expires));
    a.appendChild(el('p', 'rwmeta', m.join(', ')));
    if (o.terms) a.appendChild(el('p', 'rwterms', o.terms));
    var u = safe(o.url);
    if (u) {
      var l = el('a', 'btn rwgo', 'Get offer at ' + o.name); l.href = u; l.target = '_blank';
      l.rel = o.paid ? 'sponsored nofollow noopener' : 'noopener';
      a.appendChild(l);
    }
    if (o.paid) a.appendChild(el('p', 'rwad', 'LittleGumTree may earn a commission from this link.'));
    if (o.checked) a.appendChild(el('p', 'rwchk', 'Confirmed with ' + o.name + ' on ' + nice(o.checked)));
    return a;
  }
  function draw() {
    var s = sel ? sel.value : '';
    var list = all.filter(function (o) { return !s || o.sector === s; });
    box.textContent = '';
    if (!list.length) {
      box.appendChild(el('p', 'rwempty', all.length ? 'No offers in this group right now. Try All groups.' : 'No offers yet. We are asking Australian businesses for member offers and will add each one here once the business confirms it in writing.'));
    } else list.forEach(function (o) { box.appendChild(card(o)); });
    if (cnt) cnt.textContent = all.length ? all.length + (all.length === 1 ? ' offer' : ' offers') + ' live' : '';
  }
  fetch('/rewards.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
    var t = today();
    all = (j.items || []).filter(function (o) { return o && o.name && o.offer && o.expires && o.expires >= t; })
      .sort(function (a, b) { return a.expires < b.expires ? -1 : 1; });
    if (sel) {
      var secs = {}; all.forEach(function (o) { if (o.sector) secs[o.sector] = 1; });
      Object.keys(secs).sort().forEach(function (k) { var op = el('option', null, k); op.value = k; sel.appendChild(op); });
      sel.parentNode.hidden = Object.keys(secs).length < 2;
      sel.addEventListener('change', draw);
    }
    draw();
  }).catch(function () { box.textContent = ''; box.appendChild(el('p', 'rwempty', 'Offers could not load. Check your connection and try again.')); });
})();
