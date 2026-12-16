/* LittleGumTree: type-ahead place and address suggestions (Australia only), like a map app.
   Uses Photon by komoot (OpenStreetMap data), which allows search-as-you-type. Nominatim is still used when someone presses Search. */
(function () {
  'use strict';
  var API = 'https://photon.komoot.io/api/?limit=7&lang=en&bbox=112.5,-44.5,154,-9.5&q=';
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function label(p) {
    var line1 = p.name || [p.housenumber, p.street].filter(Boolean).join(' ');
    if (p.name && p.street && p.name !== p.street) line1 = p.name + ', ' + [p.housenumber, p.street].filter(Boolean).join(' ');
    var line2 = [p.district || p.locality, p.city, p.state, p.postcode].filter(function (v, i, a) { return v && a.indexOf(v) === i && v !== line1; }).join(', ');
    return [line1 || line2, line1 ? line2 : ''];
  }
  window.EA_placeSuggest = function (input, onPick) {
    if (!input || input.dataset.ps) return; input.dataset.ps = '1';
    input.setAttribute('autocomplete', 'off'); input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list'); input.setAttribute('aria-expanded', 'false');
    var box = document.createElement('div'); box.className = 'psbox'; box.id = input.id + '-ps'; box.setAttribute('role', 'listbox'); box.hidden = true;
    input.setAttribute('aria-controls', box.id);
    var wrap = document.createElement('div'); wrap.className = 'pswrap'; input.parentNode.insertBefore(wrap, input); wrap.appendChild(input); wrap.appendChild(box);
    var timer = null, ctl = null, items = [], sel = -1, cache = {};
    function close() { box.hidden = true; input.setAttribute('aria-expanded', 'false'); sel = -1; }
    function render(feats, q) {
      items = feats;
      if (!feats.length) { box.innerHTML = '<div class="psnone">No match yet. Try a suburb, postcode or street.</div>'; }
      else box.innerHTML = feats.map(function (f, i) { var l = label(f.properties); return '<button type="button" role="option" class="psi" data-i="' + i + '"><span class="psic" aria-hidden="true">●</span><span><b>' + esc(l[0]) + '</b>' + (l[1] ? '<small>' + esc(l[1]) + '</small>' : '') + '</span></button>'; }).join('');
      box.hidden = false; input.setAttribute('aria-expanded', 'true');
    }
    function pick(i) {
      var f = items[i]; if (!f) return; var l = label(f.properties), c = f.geometry && f.geometry.coordinates;
      input.value = l[0] + (l[1] ? ', ' + l[1] : ''); close();
      if (c && onPick) onPick(c[1], c[0], l[0]);
    }
    function run() {
      var q = input.value.trim(); if (q.length < 3) { close(); return; }
      if (cache[q]) return render(cache[q], q);
      if (ctl) try { ctl.abort(); } catch (e) { }
      ctl = window.AbortController ? new AbortController() : null;
      fetch(API + encodeURIComponent(q), ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (j) {
        var f = (j.features || []).filter(function (x) { var p = x.properties || {}; return !p.countrycode || p.countrycode === 'AU'; });
        cache[q] = f; if (!stopped && input.value.trim() === q && document.activeElement === input) render(f, q);
      }).catch(function () { });
    }
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 250); });
    input.addEventListener('keydown', function (e) {
      if (box.hidden) return; var b = box.querySelectorAll('.psi');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(b.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); b.forEach(function (x, i) { x.classList.toggle('on', i === sel); x.setAttribute('aria-selected', i === sel); }); }
      else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); pick(sel); }
      else if (e.key === 'Escape') close();
    });
    box.addEventListener('mousedown', function (e) { e.preventDefault(); });
    box.addEventListener('click', function (e) { var b = e.target.closest('.psi'); if (b) pick(+b.getAttribute('data-i')); });
    input.addEventListener('blur', function () { setTimeout(close, 150); });
    var stopped = false;
    if (input.form) input.form.addEventListener('submit', function () { stopped = true; clearTimeout(timer); if (ctl) try { ctl.abort(); } catch (e) { } close(); }, true);
    input.addEventListener('input', function () { stopped = false; });
  };
})();
