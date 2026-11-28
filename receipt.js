/* Everyday Australia: Snap a receipt. AI reads the receipt (inside the Claude app), or type it in. Saved only on this device.
   Adds the total to My day money pulse, and tracks return and warranty dates. */
(function () {
  'use strict';
  var d = document, root = d.getElementById('rcptool'); if (!root) return;
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function ld(x) { x = x || new Date(); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  var CATS = ['Groceries', 'Fuel and transport', 'Bills', 'Eating out', 'Kids and school', 'Health', 'Clothing', 'Electronics', 'Home', 'Giving and sadaqah', 'Other'];
  var sample = null, canImg = false;
  try { if (window.claude && window.claude.use) window.claude.use('sample').then(function (s) { sample = s; if (s && s.limits) s.limits().then(function (l) { canImg = !!(l && l.images); paint(); }); }); } catch (e) { }
  var blob = null, thumb = '';
  var snap = el('section', 'card'), list = el('section'), sum = el('p', 'lead2');
  root.appendChild(sum); root.appendChild(snap); root.appendChild(list);
  function shrink(file, cb) { var img = new Image(), u = URL.createObjectURL(file); img.onload = function () { var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = d.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); var t = d.createElement('canvas'), tk = 160 / Math.max(img.width, img.height); t.width = Math.round(img.width * tk); t.height = Math.round(img.height * tk); t.getContext('2d').drawImage(img, 0, 0, t.width, t.height); URL.revokeObjectURL(u); c.toBlob(function (b) { cb(b, t.toDataURL('image/jpeg', 0.6)); }, 'image/jpeg', 0.85); }; img.onerror = function () { cb(null); }; img.src = u; }
  function paint() {
    snap.textContent = '';
    snap.appendChild(el('h3', null, 'Snap a receipt'));
    var f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.setAttribute('capture', 'environment'); f.setAttribute('aria-label', 'Receipt photo');
    var pv = el('img'); pv.alt = 'Receipt'; pv.hidden = true; pv.style.cssText = 'max-height:200px;border-radius:8px;display:block;margin:6px 0';
    snap.appendChild(f); snap.appendChild(pv);
    var go = el('button', 'btn', sample && canImg ? 'Read my receipt' : 'Type it in'); go.type = 'button'; snap.appendChild(el('p', 'acts')).appendChild(go);
    var st = el('p', 'mut', sample && canImg ? 'The AI reads the store, date, items and total. You check it before saving.' : 'Reading receipts automatically works inside the Claude app. Here you can type the details in.'); snap.appendChild(st);
    var form = el('div'); snap.appendChild(form);
    f.onchange = function () { var x = f.files && f.files[0]; if (!x) return; shrink(x, function (b, t) { blob = b; thumb = t || ''; pv.src = t; pv.hidden = !t; }); };
    go.onclick = function () {
      if (!(sample && canImg) || !blob) { edit(form, { store: '', date: ld(), total: '', items: [] }); return; }
      go.disabled = true; st.textContent = 'Reading your receipt...';
      sample('Read this Australian shop receipt. Reply with JSON only: {"store":"","date":"YYYY-MM-DD","total":0,"gst":0,"items":[{"name":"","price":0}],"category":"one of ' + CATS.join(', ') + '"}. Use 0 or "" when you cannot read something; never guess. Do not include card numbers or any personal details. If it is not a receipt, reply {"error":"not a receipt"}.', { images: [blob], modelTier: 'default' }).then(function (r) {
        var t = (r && r.text) || '', j = null; try { j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e) { }
        if (!j || j.error) { st.textContent = 'That did not look like a receipt. Type it in instead.'; edit(form, { store: '', date: '', total: '', items: [] }); return; }
        st.textContent = 'Check the details, fix anything wrong, then save.'; edit(form, j);
      }).catch(function () { st.textContent = 'Could not read it right now. Type it in instead.'; edit(form, { store: '', date: '', total: '', items: [] }); }).then(function () { go.disabled = false; });
    };
  }
  function edit(box, j) {
    box.textContent = '';
    function inp(lbl, v, type) { var p = el('p'), l = el('label', null, lbl), i = el('input'); l.style.cssText = 'display:block;font-weight:700'; i.style.width = '100%'; i.value = v == null ? '' : v; if (type) i.type = type; i.setAttribute('aria-label', lbl); p.appendChild(l); p.appendChild(i); box.appendChild(p); return i; }
    var s = inp('Store', j.store), dt = inp('Date', j.date || ld(), 'date'), tot = inp('Total $', j.total || '', 'number'); tot.step = '0.01';
    var cp = el('p'), cl = el('label', null, 'Category'), cs = el('select'); cl.style.cssText = 'display:block;font-weight:700'; CATS.forEach(function (c) { cs.appendChild(new Option(c, c)); }); if (CATS.indexOf(j.category) >= 0) cs.value = j.category; cs.setAttribute('aria-label', 'Category'); cp.appendChild(cl); cp.appendChild(cs); box.appendChild(cp);
    var rp = el('p'), rl = el('label', null, 'Can I return it until (optional)'), rd = el('input'); rd.type = 'date'; rl.style.cssText = 'display:block;font-weight:700'; rd.setAttribute('aria-label', 'Return by'); rp.appendChild(rl); rp.appendChild(rd); box.appendChild(rp);
    var wp = el('p'), wl = el('label', null, 'Warranty'), ws = el('select'); wl.style.cssText = 'display:block;font-weight:700'; [['0', 'None or not sure'], ['12', '1 year'], ['24', '2 years'], ['36', '3 years'], ['60', '5 years']].forEach(function (x) { ws.appendChild(new Option(x[1], x[0])); }); ws.setAttribute('aria-label', 'Warranty'); wp.appendChild(wl); wp.appendChild(ws); box.appendChild(wp);
    var items = (j.items || []).filter(function (i) { return i && i.name; }).slice(0, 40);
    if (items.length) { box.appendChild(el('b', null, items.length + ' items')); var ul = el('ul'); items.forEach(function (i) { ul.appendChild(el('li', null, i.name + (i.price ? ' $' + Number(i.price).toFixed(2) : ''))); }); box.appendChild(ul); }
    var ap = el('label'); var ac = el('input'); ac.type = 'checkbox'; ac.checked = true; ap.appendChild(ac); ap.appendChild(d.createTextNode(' Add the total to my weekly money pulse')); box.appendChild(el('p')).appendChild(ap);
    var sv = el('button', 'btn', 'Save receipt'); sv.type = 'button'; box.appendChild(sv); var m = el('p', 'mut'); box.appendChild(m);
    sv.onclick = function () {
      var t = Math.round(parseFloat(tot.value) * 100) / 100; if (!(t > 0)) { m.textContent = 'Enter the total.'; tot.focus(); return; }
      var date = dt.value || ld(), w = +ws.value, wu = '';
      if (w) { var x = new Date(date + 'T12:00:00'); x.setMonth(x.getMonth() + w); wu = ld(x); }
      var R = jget('ea_rcpt', []), rec = { id: Date.now().toString(36), s: s.value.trim().slice(0, 60) || 'Receipt', d: date, t: t, c: cs.value, ret: rd.value || '', war: wu, items: items.map(function (i) { return { n: String(i.name).slice(0, 60), p: +i.price || 0 }; }), th: thumb };
      R.unshift(rec); while (R.length > 80) R.pop();
      if (!jset('ea_rcpt', R)) { rec.th = ''; R[0] = rec; jset('ea_rcpt', R); }
      if (ac.checked) { var P = jget('ea_pulse', {}); P.items = P.items || []; P.items.push({ t: new Date(date + 'T12:00:00').getTime(), a: t, c: CATS.indexOf(cs.value) >= 0 && ['Groceries', 'Fuel and transport', 'Bills', 'Eating out', 'Kids and school', 'Health', 'Giving and sadaqah'].indexOf(cs.value) >= 0 ? cs.value : 'Other' }); jset('ea_pulse', P); }
      blob = null; thumb = ''; paint(); draw();
    };
  }
  function draw() {
    var R = jget('ea_rcpt', []), now = new Date(), m0 = ld(new Date(now.getFullYear(), now.getMonth(), 1)), today = ld(now);
    var month = R.filter(function (r) { return r.d >= m0; }), tot = month.reduce(function (a, r) { return a + r.t; }, 0);
    sum.textContent = R.length ? 'This month: $' + tot.toFixed(2) + ' across ' + month.length + ' receipts' : '';
    list.textContent = '';
    var soon = R.filter(function (r) { return (r.ret && r.ret >= today && (new Date(r.ret) - now) < 7 * 864e5) || (r.war && r.war >= today && (new Date(r.war) - now) < 30 * 864e5); });
    if (soon.length) { var n = el('div', 'note'); n.appendChild(el('b', null, 'Coming up')); soon.forEach(function (r) { n.appendChild(el('p', null, r.s + ': ' + (r.ret && r.ret >= today && (new Date(r.ret) - now) < 7 * 864e5 ? 'return by ' + r.ret : 'warranty ends ' + r.war))); }); list.appendChild(n); }
    if (R.length) list.appendChild(el('h3', null, 'My receipts'));
    var by = {}; month.forEach(function (r) { by[r.c] = (by[r.c] || 0) + r.t; }); var ks = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; });
    if (ks.length) list.appendChild(el('p', 'mut', 'Where it went this month: ' + ks.map(function (k) { return k + ' $' + by[k].toFixed(2); }).join(', ')));
    R.forEach(function (r, k) {
      var c = el('div', 'card rcpc'); if (r.th) { var im = el('img'); im.src = r.th; im.alt = ''; c.appendChild(im); }
      var b = el('div'); b.appendChild(el('b', null, r.s + ' · $' + r.t.toFixed(2))); b.appendChild(el('p', 'mut', r.d + ' · ' + r.c + (r.ret ? ' · return by ' + r.ret : '') + (r.war ? ' · warranty to ' + r.war : '')));
      if (r.items && r.items.length) { var det = el('details'); det.appendChild(el('summary', null, r.items.length + ' items')); var ul = el('ul'); r.items.forEach(function (i) { ul.appendChild(el('li', null, i.n + (i.p ? ' $' + i.p.toFixed(2) : ''))); }); det.appendChild(ul); b.appendChild(det); }
      var x = el('button', 'chip', 'Remove'); x.type = 'button'; x.onclick = function () { R.splice(k, 1); jset('ea_rcpt', R); draw(); }; b.appendChild(x); c.appendChild(b); list.appendChild(c);
    });
    if (R.length) { var ex = el('button', 'btn', 'Download as spreadsheet (CSV)'); ex.type = 'button'; ex.onclick = function () { var rows = [['Date', 'Store', 'Category', 'Total', 'Return by', 'Warranty to']].concat(R.map(function (r) { return [r.d, r.s, r.c, r.t.toFixed(2), r.ret, r.war]; })); var csv = rows.map(function (r) { return r.map(function (v) { return '"' + String(v || '').replace(/"/g, '""') + '"'; }).join(','); }).join('\n'); var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'my-receipts.csv'; d.body.appendChild(a); a.click(); a.remove(); }; list.appendChild(ex); }
  }
  paint(); draw();
})();
