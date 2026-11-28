/* Everyday Australia: Weekly money pulse on My day. Saved only on this device (localStorage ea_pulse). */
(function () {
  var d = document, host = d.getElementById('p-today'); if (!host) return;
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function load() { try { var v = JSON.parse(localStorage.getItem('ea_pulse') || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem('ea_pulse', JSON.stringify(P)); } catch (e) { } }
  var P = load(); if (!Array.isArray(P.items)) P.items = []; P.budget = +P.budget || 0;
  function wk(t) { var x = new Date(t); x.setHours(0, 0, 0, 0); var day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day); return x.getTime(); }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-AU', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  var CATS = ['Groceries', 'Fuel and transport', 'Bills', 'Eating out', 'Kids and school', 'Health', 'Giving and sadaqah', 'Other'];
  var sec = el('section', 'card'); sec.id = 'pulse';
  sec.appendChild(el('h2', null, 'Money pulse this week'));
  var sum = el('p', 'lead2'), bar = el('div'), hist = el('div'), list = el('ul');
  bar.style.cssText = 'height:14px;border-radius:999px;background:var(--line,#ddd);overflow:hidden;margin:6px 0 10px';
  var fill = el('div'); fill.style.cssText = 'height:100%;width:0;background:var(--brand-solid,#0d6b4f)'; bar.appendChild(fill);
  var f = el('form'); f.className = 'acts';
  var amt = el('input'); amt.type = 'number'; amt.min = '0'; amt.step = '0.01'; amt.placeholder = 'Amount $'; amt.setAttribute('aria-label', 'Amount spent'); amt.style.maxWidth = '130px';
  var cat = el('select'); cat.setAttribute('aria-label', 'Category'); CATS.forEach(function (c) { cat.appendChild(el('option', null, c)); });
  var add = el('button', 'btn', 'Add'); add.type = 'submit';
  f.appendChild(amt); f.appendChild(cat); f.appendChild(add);
  var bf = el('p', 'mut'); var bi = el('input'); bi.type = 'number'; bi.min = '0'; bi.placeholder = 'Weekly budget $'; bi.setAttribute('aria-label', 'Weekly budget'); bi.style.maxWidth = '160px'; bi.value = P.budget || '';
  bf.appendChild(d.createTextNode('My weekly budget: ')); bf.appendChild(bi);
  sec.appendChild(sum); sec.appendChild(bar); sec.appendChild(f); sec.appendChild(bf); sec.appendChild(hist); sec.appendChild(list);
  sec.appendChild(el('p', 'mut', 'Only you can see this. It stays on this device. Plan bigger costs with the monthly budget calculator.'));
  host.appendChild(sec);
  function render() {
    var now = wk(Date.now()), cur = P.items.filter(function (i) { return wk(i.t) === now; }), tot = cur.reduce(function (a, i) { return a + i.a; }, 0);
    sum.textContent = 'Spent this week: ' + money(tot) + (P.budget ? ' of ' + money(P.budget) + (tot > P.budget ? ' (over by ' + money(tot - P.budget) + ')' : ' (' + money(P.budget - tot) + ' left)') : '');
    fill.style.width = P.budget ? Math.min(100, tot / P.budget * 100) + '%' : (tot ? '100%' : '0');
    fill.style.background = P.budget && tot > P.budget ? '#c0392b' : 'var(--brand-solid,#0d6b4f)';
    hist.textContent = '';
    var by = {}; cur.forEach(function (i) { by[i.c] = (by[i.c] || 0) + i.a; });
    var ks = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; });
    if (ks.length) hist.appendChild(el('p', null, 'Biggest this week: ' + ks.slice(0, 3).map(function (k) { return k + ' ' + money(by[k]); }).join(', ')));
    var weeks = []; for (var w = 1; w <= 3; w++) { var s = now - w * 7 * 86400000, t = P.items.filter(function (i) { return wk(i.t) === wk(s + 3600000); }).reduce(function (a, i) { return a + i.a; }, 0); if (t) weeks.push(money(t)); }
    if (weeks.length) hist.appendChild(el('p', 'mut', 'Last weeks: ' + weeks.join(' · ')));
    list.textContent = '';
    cur.slice(-5).reverse().forEach(function (i) { var li = el('li', null, money(i.a) + ' · ' + i.c + ' '); var x = el('button', 'chip', 'Remove'); x.type = 'button'; x.onclick = function () { P.items = P.items.filter(function (y) { return y !== i; }); save(); render(); }; li.appendChild(x); list.appendChild(li); });
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); var a = parseFloat(amt.value); if (!(a > 0) || a > 100000) { amt.focus(); return; } P.items.push({ t: Date.now(), a: Math.round(a * 100) / 100, c: cat.value }); var cut = Date.now() - 70 * 86400000; P.items = P.items.filter(function (i) { return i.t > cut; }).slice(-500); save(); amt.value = ''; render(); });
  bi.addEventListener('change', function () { P.budget = Math.max(0, +bi.value || 0); save(); render(); });
  render();
})();
