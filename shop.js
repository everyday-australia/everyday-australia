/* Everyday Australia: shopping list, meal planner and price book. Saved only on this device. */
(function () {
  'use strict';
  var d = document;
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function fmt(n) { return n == null ? '' : (Math.round(n * 100) / 100).toString(); }
  // Shared helper so recipes can add to the list from any page
  window.EAShop = { add: function (items, tag) { var L = jget('ea_shop', []); items.forEach(function (t) { t = String(t).trim().slice(0, 120); if (t && !L.some(function (x) { return x.t.toLowerCase() === t.toLowerCase() && !x.done; })) L.push({ t: t, done: false, tag: tag || '' }); }); jset('ea_shop', L.slice(-300)); return true; } };
  var root = d.getElementById('shoptool'); if (!root) return;
  var tabs = [['list', 'Shopping list'], ['plan', 'Meal planner'], ['price', 'Price book']], bar = el('div', 'mktabs'), panes = {};
  tabs.forEach(function (t) { var b = el('button', 'mktab', t[1]); b.type = 'button'; b.dataset.t = t[0]; b.setAttribute('aria-selected', String(t[0] === 'list')); b.onclick = function () { show(t[0]); }; bar.appendChild(b); panes[t[0]] = el('div'); });
  root.appendChild(bar); tabs.forEach(function (t) { root.appendChild(panes[t[0]]); });
  function show(n) { [].forEach.call(bar.children, function (b) { b.setAttribute('aria-selected', String(b.dataset.t === n)); }); Object.keys(panes).forEach(function (k) { panes[k].hidden = k !== n; }); ({ list: drawList, plan: drawPlan, price: drawPrice })[n](); }
  // ----- shopping list -----
  function drawList() {
    var p = panes.list; p.textContent = ''; var L = jget('ea_shop', []);
    var f = el('form', 'hrow'), i = el('input'), b = el('button', 'btn', 'Add'); i.placeholder = 'Add an item, for example 2 kg rice'; i.setAttribute('aria-label', 'New item'); b.type = 'submit'; f.appendChild(i); f.appendChild(b);
    f.onsubmit = function (e) { e.preventDefault(); if (i.value.trim()) { window.EAShop.add([i.value]); drawList(); p.querySelector('input').focus(); } };
    p.appendChild(f);
    if (!L.length) p.appendChild(el('p', 'mut', 'Your list is empty. Add items here, or tap "Add to my shopping list" on any recipe or in the meal planner.'));
    var ul = el('ul', 'shopl');
    L.forEach(function (x, k) { var li = el('li'), c = el('input'), l = el('label'); c.type = 'checkbox'; c.checked = x.done; c.id = 'sh' + k; l.htmlFor = c.id; l.textContent = x.t + (x.tag ? ' (' + x.tag + ')' : ''); if (x.done) li.className = 'done'; c.onchange = function () { L[k].done = c.checked; jset('ea_shop', L); li.className = c.checked ? 'done' : ''; }; li.appendChild(c); li.appendChild(l); ul.appendChild(li); });
    p.appendChild(ul);
    if (L.length) {
      var a = el('p', 'acts'), cl = el('button', 'btn', 'Remove ticked'), sh = el('button', 'btn', 'Send list'), all = el('button', 'btn', 'Clear all');
      [cl, sh, all].forEach(function (x) { x.type = 'button'; a.appendChild(x); });
      cl.onclick = function () { jset('ea_shop', L.filter(function (x) { return !x.done; })); drawList(); };
      all.onclick = function () { if (!window.confirm || window.confirm('Clear the whole list?')) { jset('ea_shop', []); drawList(); } };
      sh.onclick = function () { var t = 'Shopping list:\n' + L.filter(function (x) { return !x.done; }).map(function (x) { return '- ' + x.t; }).join('\n'); if (navigator.share) navigator.share({ text: t }).catch(function () { }); else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener'); };
      p.appendChild(a);
    }
  }
  // ----- meal planner -----
  var R = null, DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  function drawPlan() {
    var p = panes.plan; p.textContent = '';
    if (!R) { p.appendChild(el('p', 'mut', 'Loading recipes...')); fetch('recipes.json').then(function (r) { return r.json(); }).then(function (j) { R = j; drawPlan(); }).catch(function () { p.textContent = 'Could not load recipes.'; }); return; }
    var P = jget('ea_plan', { people: 4, days: {} });
    var pp = el('p'), pl = el('label', null, 'People to cook for '), pn = el('input'); pn.type = 'number'; pn.min = 1; pn.max = 20; pn.value = P.people; pn.style.maxWidth = '80px'; pl.appendChild(pn); pp.appendChild(pl); p.appendChild(pp);
    pn.onchange = function () { P.people = Math.max(1, Math.min(20, +pn.value || 4)); jset('ea_plan', P); };
    DAYS.forEach(function (dn) {
      var row = el('p', 'hrow'), lb = el('label', null, dn), s = el('select'); lb.style.cssText = 'flex:0 0 110px;font-weight:700;align-self:center'; s.id = 'pl_' + dn; lb.htmlFor = s.id;
      s.appendChild(new Option('Choose a dinner', '')); s.appendChild(new Option('Leftovers or eating out', '-'));
      R.forEach(function (r, i) { s.appendChild(new Option(r.n, String(i))); });
      s.value = P.days[dn] || ''; s.onchange = function () { P.days[dn] = s.value; jset('ea_plan', P); };
      s.style.cssText = 'flex:1 1 180px;min-height:44px'; row.appendChild(lb); row.appendChild(s); p.appendChild(row);
    });
    var a = el('p', 'acts'), sb = el('button', 'btn', 'Surprise me'), go = el('button', 'btn', 'Add all ingredients to my shopping list'); sb.type = go.type = 'button';
    sb.onclick = function () { DAYS.forEach(function (dn) { if (!P.days[dn]) P.days[dn] = String(Math.floor(Math.random() * R.length)); }); jset('ea_plan', P); drawPlan(); };
    go.onclick = function () {
      var items = [];
      DAYS.forEach(function (dn) { var v = P.days[dn]; if (!v || v === '-') return; var r = R[+v], k = P.people / r.s; r.i.forEach(function (x) { items.push((x[0] != null ? fmt(x[0] * k) + ' ' : '') + x[1]); }); });
      if (!items.length) { msg.textContent = 'Choose some dinners first.'; return; }
      window.EAShop.add(items, 'meal plan'); msg.textContent = 'Added ' + items.length + ' items. Open the Shopping list tab.';
    };
    a.appendChild(sb); a.appendChild(go); p.appendChild(a); var msg = el('p', 'mut'); msg.setAttribute('aria-live', 'polite'); p.appendChild(msg);
    p.appendChild(el('p', 'mut', 'Recipes come from our cooking page. Amounts are scaled to how many people you cook for. Check what you already have before you shop.'));
  }
  // ----- price book -----
  function drawPrice() {
    var p = panes.price; p.textContent = ''; var B = jget('ea_prices', []);
    p.appendChild(el('p', null, 'Write down prices you see, and the price book shows where each item is cheapest per kg, litre or item. Only you see it.'));
    var f = el('form', 'card'), it = el('input'), sh = el('input'), pr = el('input'), sz = el('input'), un = el('select'), b = el('button', 'btn', 'Save price');
    it.placeholder = 'Item, for example Basmati rice'; sh.placeholder = 'Shop'; pr.placeholder = 'Price $'; pr.type = 'number'; pr.step = '0.01'; sz.placeholder = 'Size'; sz.type = 'number'; sz.step = 'any';
    [['kg', 'kg'], ['g', 'g'], ['L', 'L'], ['mL', 'mL'], ['each', 'each']].forEach(function (u) { un.appendChild(new Option(u[1], u[0])); });
    [it, sh, pr, sz, un].forEach(function (x, i) { x.setAttribute('aria-label', ['Item', 'Shop', 'Price', 'Size', 'Unit'][i]); });
    var r1 = el('div', 'hrow'), r2 = el('div', 'hrow'); r1.appendChild(it); r1.appendChild(sh); r2.appendChild(pr); r2.appendChild(sz); r2.appendChild(un); f.appendChild(r1); f.appendChild(r2); b.type = 'submit'; f.appendChild(b);
    f.onsubmit = function (e) { e.preventDefault(); var x = { i: it.value.trim().slice(0, 60), s: sh.value.trim().slice(0, 30), p: +pr.value, z: +sz.value, u: un.value, t: Date.now() }; if (!x.i || !(x.p > 0) || !(x.z > 0)) return; B.push(x); jset('ea_prices', B.slice(-400)); drawPrice(); };
    p.appendChild(f);
    function per(x) { var k = x.u === 'g' ? x.z / 1000 : x.u === 'mL' ? x.z / 1000 : x.z; return x.p / k; }
    function lab(u) { return u === 'g' || u === 'kg' ? 'per kg' : u === 'mL' || u === 'L' ? 'per L' : 'each'; }
    var groups = {}; B.forEach(function (x, k) { var g = x.i.toLowerCase(); (groups[g] = groups[g] || []).push(Object.assign({ k: k }, x)); });
    Object.keys(groups).sort().forEach(function (g) {
      var arr = groups[g].sort(function (a, b) { return per(a) - per(b); }), c = el('div', 'card');
      c.appendChild(el('b', null, arr[0].i));
      arr.forEach(function (x, j) { var r = el('p', j === 0 ? 'dok' : 'mut', (j === 0 ? 'Cheapest: ' : '') + (x.s || 'Shop') + ' $' + x.p.toFixed(2) + ' for ' + x.z + x.u + ' = $' + per(x).toFixed(2) + ' ' + lab(x.u) + ' · ' + new Date(x.t).toLocaleDateString('en-AU')); var del = el('button', 'chip', 'Remove'); del.type = 'button'; del.onclick = function () { B.splice(x.k, 1); jset('ea_prices', B); drawPrice(); }; r.appendChild(d.createTextNode(' ')); r.appendChild(del); c.appendChild(r); });
      p.appendChild(c);
    });
    if (!B.length) p.appendChild(el('p', 'mut', 'No prices yet.'));
  }
  show(location.hash === '#mealplan' ? 'plan' : 'list');
})();
