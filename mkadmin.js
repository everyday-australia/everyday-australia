// Admin for Buy and sell: review held listings, remove, feature, block sellers. Uses the same admin password as the community.
(function () {
  'use strict';
  var box = document.getElementById('mkadm'); if (!box) return;
  var API = '/.netlify/functions/market';
  function el(t, cls, txt) { var n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function tok() { try { return sessionStorage.getItem('ea_adm') || ''; } catch (e) { return ''; } }
  function call(op, extra) {
    return fetch(API + '?a=admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok() }, body: JSON.stringify(Object.assign({ op: op }, extra || {})) })
      .then(function (r) { if (r.status === 401) throw 'auth'; return r.json(); });
  }
  function card(it, held) {
    var d = el('div', 'admitem');
    d.appendChild(el('b', '', it.title + ' · ' + (it.price === 0 ? 'Free' : '$' + it.price) + ' · ' + (it.suburb || '') + ' ' + String(it.state || '').toUpperCase()));
    if (it.reason) d.appendChild(el('p', 'mut', 'Why it is here: ' + it.reason));
    if (it.desc) d.appendChild(el('p', '', it.desc));
    var pics = el('div', 'mkpics');
    (it.photos || [it.photo]).filter(Boolean).forEach(function (p) {
      var b = el('button', 'btn', 'Show photo'); b.type = 'button';
      b.addEventListener('click', function () { call('peek', { id: p }).then(function (j) { var im = el('img'); im.src = 'data:' + j.type + ';base64,' + j.b64; im.alt = 'Listing photo'; b.replaceWith(im); }); });
      pics.appendChild(b);
    });
    d.appendChild(pics);
    var row = el('div', 'admrow');
    function act(lbl, op, cls) { var b = el('button', 'btn' + (cls ? ' ' + cls : ''), lbl); b.type = 'button'; b.addEventListener('click', function () { b.disabled = true; call(op, { id: it.id }).then(load); }); row.appendChild(b); }
    if (held) act('Approve', 'approve');
    act(held ? 'Reject' : 'Remove', held ? 'reject' : 'remove', 'admdel');
    if (!held) act(it.featured ? 'Stop featuring' : 'Feature', 'feature');
    act('Remove and block seller', 'ban', 'admdel');
    d.appendChild(row); return d;
  }
  function load() {
    if (!tok()) return;
    box.textContent = 'Loading…';
    call('queue').then(function (q) {
      box.textContent = '';
      box.appendChild(el('h3', '', 'Listings waiting for review (' + q.items.length + ')'));
      if (!q.items.length) box.appendChild(el('p', 'mut', 'Nothing waiting.'));
      q.items.forEach(function (it) { box.appendChild(card(it, true)); });
      return call('listings');
    }).then(function (l) {
      box.appendChild(el('h3', '', 'Live listings (newest 200)'));
      (l.items || []).forEach(function (it) { box.appendChild(card(it, false)); });
    }).catch(function (e) { box.textContent = e === 'auth' ? '' : 'Could not load Buy and sell. It runs on the live website only.'; });
  }
  var r = document.getElementById('admrefresh'); if (r) r.addEventListener('click', load);
  var f = document.getElementById('admform'); if (f) f.addEventListener('submit', function () { setTimeout(load, 50); });
  load();
})();
