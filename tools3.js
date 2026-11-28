/* Everyday Australia: Kids star chart, trip planner and packing list, invoice maker and business log. Saved on this device only. */
(function () {
  'use strict';
  var d = document;
  function $(id) { return d.getElementById(id); }
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function ld(x) { x = x || new Date(); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function input(ph, type, lbl) { var i = el('input'); i.placeholder = ph; if (type) i.type = type; i.setAttribute('aria-label', lbl || ph); return i; }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function tabs(box, list) { var bar = el('div', 'mktabs'), panes = []; box.appendChild(bar); list.forEach(function (t, i) { var b = el('button', 'mktab', t[0]); b.type = 'button'; b.setAttribute('aria-selected', String(!i)); var p = el('div'); p.hidden = !!i; panes.push(p); b.onclick = function () { [].forEach.call(bar.children, function (x) { x.setAttribute('aria-selected', String(x === b)); }); panes.forEach(function (q) { q.hidden = q !== p; }); t[1](p); }; bar.appendChild(b); box.appendChild(p); }); list[0][1](panes[0]); }
  // ================= Kids star chart =================
  var ks = $('t-stars');
  if (ks) (function chart() {
    ks.textContent = ''; var K = jget('ea_stars', { kids: [], tasks: ['Pray on time', 'Homework', 'Tidy my room', 'Read for 20 minutes', 'Help at home', 'Be kind'], week: '', s: {} });
    var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], now = new Date(), mon = new Date(now); mon.setDate(now.getDate() - (now.getDay() + 6) % 7); var wk = ld(mon);
    if (K.week !== wk) { K.last = K.s; K.s = {}; K.week = wk; jset('ea_stars', K); }
    var f = el('form', 'hrow'), n = input('Child\'s first name'), b = el('button', 'btn', 'Add child'); b.type = 'submit'; f.appendChild(n); f.appendChild(b);
    f.onsubmit = function (e) { e.preventDefault(); var v = n.value.trim().slice(0, 20); if (v && K.kids.indexOf(v) < 0 && K.kids.length < 6) { K.kids.push(v); jset('ea_stars', K); chart(); } };
    ks.appendChild(f);
    var tf = el('form', 'hrow'), tn = input('Add a task, for example Brush teeth'), tb = el('button', 'btn', 'Add task'); tb.type = 'submit'; tf.appendChild(tn); tf.appendChild(tb);
    tf.onsubmit = function (e) { e.preventDefault(); var v = tn.value.trim().slice(0, 30); if (v && K.tasks.length < 12) { K.tasks.push(v); jset('ea_stars', K); chart(); } };
    ks.appendChild(tf);
    if (!K.kids.length) { ks.appendChild(el('p', 'mut', 'Add your children\'s first names to start. Tap a box to give a star.')); return; }
    K.kids.forEach(function (kid) {
      var c = el('div', 'card'), total = 0; c.appendChild(el('h3', null, kid));
      var w = el('div'); w.style.overflowX = 'auto'; var t = el('table', 'rates starg'), hr = el('tr'); hr.appendChild(el('th', null, '')); DAYS.forEach(function (x) { hr.appendChild(el('th', null, x)); }); var th = el('thead'); th.appendChild(hr); t.appendChild(th); var tbd = el('tbody');
      K.tasks.forEach(function (task, ti) {
        var tr = el('tr'); tr.appendChild(el('th', null, task));
        DAYS.forEach(function (x, di) { var key = kid + '|' + ti + '|' + di, on = !!K.s[key]; if (on) total++; var td = el('td'), bt = el('button', 'starb', on ? '★' : '☆'); bt.type = 'button'; bt.setAttribute('aria-label', kid + ' ' + task + ' ' + x + (on ? ' done' : '')); bt.setAttribute('aria-pressed', String(on)); bt.onclick = function () { if (K.s[key]) delete K.s[key]; else K.s[key] = 1; jset('ea_stars', K); chart(); }; td.appendChild(bt); tr.appendChild(td); });
        tbd.appendChild(tr);
      });
      t.appendChild(tbd); w.appendChild(t); c.appendChild(w);
      var goal = K.tasks.length * 5; c.appendChild(el('p', total >= goal ? 'dok' : 'lead2', total + ' stars this week' + (total >= goal ? '. Amazing week, well done ' + kid + '!' : '. Goal: ' + goal + ' stars.')));
      if (total >= goal && window.EACard) { var sh = el('button', 'btn', 'Make a well done card'); sh.type = 'button'; sh.onclick = function () { window.EACard.share(window.EACard.make({ tag: 'Star of the week', title: 'Well done ' + kid + '!', lines: [total + ' stars this week', 'Keep it up!'], theme: 'purple', foot: 'Star chart: Everyday Australia' }), 'well-done'); }; c.appendChild(sh); }
      var rm = el('button', 'chip', 'Remove ' + kid); rm.type = 'button'; rm.onclick = function () { if (window.confirm && !window.confirm('Remove ' + kid + '?')) return; K.kids = K.kids.filter(function (x) { return x !== kid; }); jset('ea_stars', K); chart(); }; c.appendChild(rm);
      ks.appendChild(c);
    });
    var rt = el('details'); rt.appendChild(el('summary', null, 'Edit tasks')); K.tasks.forEach(function (task, ti) { var p = el('p'), x = el('button', 'chip', 'Remove ' + task); x.type = 'button'; x.onclick = function () { K.tasks.splice(ti, 1); K.s = {}; jset('ea_stars', K); chart(); }; p.appendChild(x); rt.appendChild(p); }); ks.appendChild(rt);
    ks.appendChild(el('p', 'mut', 'Stars reset every Monday. Rewards work best when they are time together, not money or sweets.'));
  })();
  // ================= Trip planner and packing list =================
  var tp = $('t-trip');
  if (tp) tabs(tp, [['Trip planner', function plan(p) {
    p.textContent = ''; var T = jget('ea_trip', { start: '', days: [] });
    var r = el('div', 'hrow'), sd = input('', 'date', 'First day of the trip'); sd.value = T.start; sd.onchange = function () { T.start = sd.value; jset('ea_trip', T); plan(p); }; r.appendChild(el('label', null, 'First day')); r.appendChild(sd); p.appendChild(r);
    T.days.forEach(function (dy, i) {
      var c = el('div', 'card'), dt = T.start ? new Date(T.start + 'T12:00:00') : null; if (dt) dt.setDate(dt.getDate() + i);
      c.appendChild(el('b', null, 'Day ' + (i + 1) + (dt ? ' · ' + dt.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }) : '')));
      var where = input('Where are you? For example Sydney', '', 'Day ' + (i + 1) + ' city'), plans = el('textarea'); where.value = dy.w || ''; where.style.width = '100%'; plans.rows = 3; plans.style.width = '100%'; plans.placeholder = 'Places to see, bookings, prayer and food stops'; plans.setAttribute('aria-label', 'Day ' + (i + 1) + ' plans'); plans.value = dy.p || '';
      where.oninput = function () { T.days[i].w = where.value.slice(0, 60); jset('ea_trip', T); }; plans.oninput = function () { T.days[i].p = plans.value.slice(0, 800); jset('ea_trip', T); };
      c.appendChild(where); c.appendChild(plans);
      var a = el('p', 'acts'), mp = el('button', 'btn', 'Map'), hf = el('button', 'btn', 'Halal food here'), rm = el('button', 'chip', 'Remove day'); mp.type = hf.type = rm.type = 'button';
      mp.onclick = function () { if (where.value) window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(where.value + ' Australia'), '_blank', 'noopener'); };
      hf.onclick = function () { if (where.value) window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('halal restaurant ' + where.value + ' Australia'), '_blank', 'noopener'); };
      rm.onclick = function () { T.days.splice(i, 1); jset('ea_trip', T); plan(p); };
      [mp, hf, rm].forEach(function (x) { a.appendChild(x); }); c.appendChild(a); p.appendChild(c);
    });
    var ad = el('button', 'btn', 'Add a day'); ad.type = 'button'; ad.onclick = function () { if (T.days.length < 60) { T.days.push({}); jset('ea_trip', T); plan(p); } }; p.appendChild(ad);
    if (T.days.length) { var pr = el('button', 'btn', 'Print my plan'); pr.type = 'button'; pr.onclick = function () { var w = window.open('', '_blank'); if (!w) return; w.document.write('<!doctype html><meta charset="utf-8"><title>Trip plan</title><style>body{font:12pt system-ui,sans-serif;max-width:180mm;margin:10mm auto}h2{font-size:13pt;border-bottom:1px solid #999}</style><h1>My trip plan</h1>' + T.days.map(function (dy, i) { return '<h2>Day ' + (i + 1) + ': ' + esc(dy.w) + '</h2><p>' + esc(dy.p).replace(/\n/g, '<br>') + '</p>'; }).join('') + '<p>Emergency: 000. Made with Everyday Australia.</p><script>setTimeout(function(){print()},300)<\/script>'); w.document.close(); }; p.appendChild(pr); }
    p.appendChild(el('p', 'mut', 'Saved on this phone. Opening times change: check each place before you go.'));
  }], ['Packing list', function pack(p) {
    p.textContent = ''; var P = jget('ea_pack', { m: '', where: [], done: {} });
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var ms = el('select'); ms.setAttribute('aria-label', 'Month of travel'); ms.appendChild(new Option('Month of travel', '')); MONTHS.forEach(function (m, i) { ms.appendChild(new Option(m, i)); }); ms.value = P.m;
    var W = [['beach', 'Beach'], ['tropics', 'Tropical north (Darwin, Cairns)'], ['outback', 'Outback'], ['snow', 'Snow or Tasmania in winter'], ['city', 'Cities'], ['kids', 'Travelling with children']];
    var r = el('div', 'hrow'); r.appendChild(ms); p.appendChild(r); var cw = el('p');
    W.forEach(function (x) { var l = el('label'), c = el('input'); l.style.marginRight = '12px'; c.type = 'checkbox'; c.checked = P.where.indexOf(x[0]) >= 0; c.onchange = function () { P.where = c.checked ? P.where.concat(x[0]) : P.where.filter(function (y) { return y !== x[0]; }); jset('ea_pack', P); pack(p); }; l.appendChild(c); l.appendChild(d.createTextNode(' ' + x[1])); cw.appendChild(l); }); p.appendChild(cw);
    ms.onchange = function () { P.m = ms.value; jset('ea_pack', P); pack(p); };
    var m = +P.m, summer = P.m !== '' && (m >= 10 || m <= 2), winter = P.m !== '' && m >= 5 && m <= 7;
    var L = ['Passport and visa papers (keep copies apart from the originals)', 'Travel insurance details', 'Phone, charger and an Australian plug adaptor (type I)', 'Medicines in original packets, with a doctor\'s letter', 'Prayer mat and a small compass or qibla app', 'Refillable water bottle', 'Comfortable walking shoes'];
    L.push('Sunscreen SPF 50+, hat and sunglasses (the sun is strong all year)');
    if (summer) L.push('Light, loose clothes for hot days', 'Insect repellent');
    if (winter) L.push('Warm jacket and layers', 'Umbrella');
    if (!summer && !winter && P.m !== '') L.push('Layers: days can be warm and nights cool');
    if (P.where.indexOf('beach') >= 0) L.push('Modest swimwear', 'Swim only between the red and yellow flags');
    if (P.where.indexOf('tropics') >= 0) L.push('Rain jacket (wet season is about November to April)', 'Never swim where crocodile signs are posted');
    if (P.where.indexOf('outback') >= 0) L.push('Plenty of water, a paper map and a fuel plan', 'Fly net for your hat');
    if (P.where.indexOf('snow') >= 0) L.push('Thermal layers, gloves and a beanie', 'Snow chains if driving to the snow (check rules)');
    if (P.where.indexOf('city') >= 0) L.push('Transport card or contactless bank card for public transport');
    if (P.where.indexOf('kids') >= 0) L.push('Snacks, wipes and a change of clothes', 'Children\'s medicines and a small first aid kit');
    var ul = el('ul', 'shopl'); L.forEach(function (t, i) { var li = el('li'), c = el('input'), l = el('label', null, t); c.type = 'checkbox'; c.id = 'pk' + i; l.htmlFor = c.id; c.checked = !!P.done[t]; if (c.checked) li.className = 'done'; c.onchange = function () { if (c.checked) P.done[t] = 1; else delete P.done[t]; jset('ea_pack', P); li.className = c.checked ? 'done' : ''; }; li.appendChild(c); li.appendChild(l); ul.appendChild(li); }); p.appendChild(ul);
    var sh = el('button', 'btn', 'Send to my shopping list'); sh.type = 'button'; sh.onclick = function () { if (window.EAShop) { window.EAShop.add(L.filter(function (t) { return !P.done[t]; }), 'packing'); sh.textContent = 'Added to your shopping list'; } }; if (window.EAShop) p.appendChild(sh);
    p.appendChild(el('p', 'mut', 'Check what you can bring into Australia on the Australian Border Force website: food, medicines and plant or animal products must be declared.'));
  }]]);
  // ================= Invoice maker and business log =================
  var bz = $('t-biz');
  if (bz) tabs(bz, [['Invoice maker', function inv(p) {
    p.textContent = ''; var B = jget('ea_biz', { name: '', abn: '', email: '', phone: '', addr: '', gst: false, bank: '', next: 1 }), I = jget('ea_inv', { to: '', toabn: '', items: [{ d: '', q: 1, p: '' }], due: 14, note: '' });
    function fld(lbl, obj, k, key, ph, type) { var q = el('p'), l = el('label', null, lbl), i = el('input'); l.style.cssText = 'display:block;font-weight:700'; i.style.width = '100%'; if (type) i.type = type; i.placeholder = ph || ''; i.value = obj[k] == null ? '' : obj[k]; i.setAttribute('aria-label', lbl); i.oninput = function () { obj[k] = i.value.slice(0, 200); jset(key, obj); }; q.appendChild(l); q.appendChild(i); return q; }
    var you = el('details', 'card'); you.open = !B.name; you.appendChild(el('summary', null, 'Your business details (saved for next time)'));
    [['Business name', 'name'], ['ABN', 'abn', '11 digits'], ['Email', 'email'], ['Phone', 'phone'], ['Address', 'addr'], ['Payment details shown on the invoice (for example PayID or BSB and account)', 'bank', 'Only what you want customers to see']].forEach(function (x) { you.appendChild(fld(x[0], B, x[1], 'ea_biz', x[2])); });
    var gl = el('label'), gc = el('input'); gc.type = 'checkbox'; gc.checked = B.gst; gc.onchange = function () { B.gst = gc.checked; jset('ea_biz', B); inv(p); }; gl.appendChild(gc); gl.appendChild(d.createTextNode(' I am registered for GST (add 10%)')); you.appendChild(el('p')).appendChild(gl);
    you.appendChild(fld('Next invoice number', B, 'next', 'ea_biz', '', 'number')); p.appendChild(you);
    p.appendChild(fld('Bill to (customer name)', I, 'to', 'ea_inv')); p.appendChild(fld('Customer ABN (if a business)', I, 'toabn', 'ea_inv'));
    p.appendChild(el('h3', null, 'Items'));
    var tot = el('p', 'lead2');
    function sums() { var sub = 0; I.items.forEach(function (x) { sub += (+x.q || 0) * (+x.p || 0); }); var gst = B.gst ? sub * 0.1 : 0; tot.textContent = 'Subtotal ' + money(sub) + (B.gst ? ' · GST ' + money(gst) : '') + ' · Total ' + money(sub + gst); return { sub: sub, gst: gst }; }
    I.items.forEach(function (x, k) { var r = el('div', 'hrow'), dd = input('Description', '', 'Item ' + (k + 1) + ' description'), q = input('Qty', 'number', 'Item ' + (k + 1) + ' quantity'), pr = input('Price $', 'number', 'Item ' + (k + 1) + ' price'), rm = el('button', 'chip', 'Remove'); pr.step = '0.01'; q.style.maxWidth = '70px'; pr.style.maxWidth = '110px'; rm.type = 'button'; dd.value = x.d; q.value = x.q; pr.value = x.p; dd.oninput = function () { x.d = dd.value.slice(0, 120); jset('ea_inv', I); }; q.oninput = pr.oninput = function () { x.q = q.value; x.p = pr.value; jset('ea_inv', I); sums(); }; rm.onclick = function () { I.items.splice(k, 1); jset('ea_inv', I); inv(p); }; [dd, q, pr, rm].forEach(function (z) { r.appendChild(z); }); p.appendChild(r); });
    var ai = el('button', 'btn', 'Add item'); ai.type = 'button'; ai.onclick = function () { I.items.push({ d: '', q: 1, p: '' }); jset('ea_inv', I); inv(p); }; p.appendChild(ai); p.appendChild(tot); sums();
    var dr = el('p'), dl = el('label', null, 'Payment due in '), ds = el('select'); [7, 14, 30].forEach(function (n) { ds.appendChild(new Option(n + ' days', n)); }); ds.value = I.due; ds.onchange = function () { I.due = +ds.value; jset('ea_inv', I); }; dl.appendChild(ds); dr.appendChild(dl); p.appendChild(dr);
    var a = el('p', 'acts'), mk = el('button', 'btn', 'Make invoice (print or save PDF)'), nw = el('button', 'btn', 'Clear for a new invoice'); mk.type = nw.type = 'button'; a.appendChild(mk); a.appendChild(nw); p.appendChild(a);
    var msg = el('p', 'mut'); p.appendChild(msg);
    mk.onclick = function () {
      if (!B.name || !I.to) { msg.textContent = 'Add your business name and the customer first.'; return; }
      var s = sums(), no = String(B.next || 1).padStart(4, '0'), today = new Date(), due = new Date(); due.setDate(due.getDate() + (+I.due || 14));
      var rows = I.items.filter(function (x) { return x.d || +x.p; }).map(function (x) { return '<tr><td>' + esc(x.d) + '</td><td>' + esc(x.q) + '</td><td>' + money(+x.p || 0) + '</td><td>' + money((+x.q || 0) * (+x.p || 0)) + '</td></tr>'; }).join('');
      var h = '<!doctype html><meta charset="utf-8"><title>Invoice ' + no + '</title><style>body{font:11pt system-ui,sans-serif;max-width:180mm;margin:12mm auto;color:#111}h1{font-size:22pt;margin:0}table{width:100%;border-collapse:collapse;margin:12pt 0}td,th{border-bottom:1px solid #ccc;padding:5pt;text-align:left}th:nth-child(n+2),td:nth-child(n+2){text-align:right}.r{display:flex;justify-content:space-between;gap:12pt}.t{text-align:right;font-size:13pt}</style>' +
        '<div class="r"><div><h1>' + (B.gst ? 'Tax invoice' : 'Invoice') + '</h1><p>No. ' + no + '<br>Date: ' + today.toLocaleDateString('en-AU') + '<br>Due: ' + due.toLocaleDateString('en-AU') + '</p></div><div><b>' + esc(B.name) + '</b><br>ABN ' + esc(B.abn) + '<br>' + esc(B.addr) + '<br>' + esc(B.email) + ' ' + esc(B.phone) + '</div></div>' +
        '<p><b>Bill to:</b> ' + esc(I.to) + (I.toabn ? ' (ABN ' + esc(I.toabn) + ')' : '') + '</p><table><thead><tr><th>Description</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p class="t">Subtotal ' + money(s.sub) + (B.gst ? '<br>GST (10%) ' + money(s.gst) : '') + '<br><b>Total ' + money(s.sub + s.gst) + (B.gst ? ' (includes GST)' : '') + '</b></p>' + (B.gst ? '' : '<p>No GST has been charged.</p>') + (B.bank ? '<p><b>How to pay:</b> ' + esc(B.bank) + '</p>' : '') + '<p>Thank you for your business.</p><script>setTimeout(function(){print()},300)<\/script>';
      var w = window.open('', '_blank'); if (!w) { msg.textContent = 'Allow pop-ups to make the invoice.'; return; }
      w.document.write(h); w.document.close();
      var L = jget('ea_bizlog', []); L.unshift({ t: 'in', d: ld(), n: 'Invoice ' + no + ' to ' + I.to.slice(0, 40), a: Math.round((s.sub + s.gst) * 100) / 100, g: Math.round(s.gst * 100) / 100, paid: false }); jset('ea_bizlog', L);
      B.next = (+B.next || 1) + 1; jset('ea_biz', B); msg.textContent = 'Invoice ' + no + ' made and added to your business log as unpaid.';
    };
    nw.onclick = function () { jset('ea_inv', { to: '', toabn: '', items: [{ d: '', q: 1, p: '' }], due: I.due, note: '' }); inv(p); };
    p.appendChild(el('p', 'mut', 'Only charge GST if you are registered for GST. Check what a tax invoice must show on the ATO website.'));
  }], ['Money in and out', function log(p) {
    p.textContent = ''; var L = jget('ea_bizlog', []);
    var f = el('form', 'card'), ty = el('select'), n = input('What, for example Paint supplies'), a = input('Amount $ (including any GST)', 'number'), g = input('GST included $ (0 if none)', 'number'), dt = input('', 'date', 'Date'), b = el('button', 'btn', 'Add'); ty.setAttribute('aria-label', 'Type'); ty.appendChild(new Option('Money in (sale)', 'in')); ty.appendChild(new Option('Money out (expense)', 'out')); a.step = g.step = '0.01'; dt.value = ld(); b.type = 'submit';
    [ty, n, a, g, dt].forEach(function (x) { x.style.cssText = 'width:100%;margin:3px 0'; f.appendChild(x); }); f.appendChild(b);
    f.onsubmit = function (e) { e.preventDefault(); if (!n.value.trim() || !(+a.value > 0)) return; L.unshift({ t: ty.value, d: dt.value, n: n.value.trim().slice(0, 60), a: +a.value, g: Math.max(0, +g.value || 0), paid: true }); jset('ea_bizlog', L); log(p); };
    p.appendChild(f);
    var now = new Date(), q0 = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1), qs = ld(q0), inQ = L.filter(function (x) { return x.d >= qs; });
    var sIn = 0, sOut = 0, gIn = 0, gOut = 0, owed = 0; inQ.forEach(function (x) { if (x.t === 'in') { if (x.paid) { sIn += x.a; gIn += x.g; } } else { sOut += x.a; gOut += x.g; } }); L.forEach(function (x) { if (x.t === 'in' && !x.paid) owed += x.a; });
    p.appendChild(el('p', 'lead2', 'This quarter: in ' + money(sIn) + ', out ' + money(sOut) + ', profit before tax ' + money(sIn - sOut) + '.'));
    if (gIn || gOut) p.appendChild(el('p', null, 'GST collected ' + money(gIn) + ' minus GST paid ' + money(gOut) + ' = about ' + money(gIn - gOut) + ' to report on your BAS. Check with the ATO or a registered tax agent.'));
    if (owed) p.appendChild(el('p', 'note', 'Unpaid invoices: ' + money(owed)));
    L.slice(0, 60).forEach(function (x, k) { var c = el('div', 'card'); c.appendChild(el('b', null, (x.t === 'in' ? '+ ' : '- ') + money(x.a) + ' · ' + x.n)); c.appendChild(el('p', 'mut', x.d + (x.g ? ' · GST ' + money(x.g) : '') + (x.t === 'in' && !x.paid ? ' · unpaid' : ''))); if (x.t === 'in' && !x.paid) { var pd = el('button', 'btn', 'Mark as paid'); pd.type = 'button'; pd.onclick = function () { L[k].paid = true; L[k].d = ld(); jset('ea_bizlog', L); log(p); }; c.appendChild(pd); } var rm = el('button', 'chip', 'Remove'); rm.type = 'button'; rm.onclick = function () { L.splice(k, 1); jset('ea_bizlog', L); log(p); }; c.appendChild(rm); p.appendChild(c); });
    if (L.length) { var ex = el('button', 'btn', 'Download for my accountant (CSV)'); ex.type = 'button'; ex.onclick = function () { var rows = [['Date', 'Type', 'Description', 'Amount', 'GST', 'Paid']].concat(L.map(function (x) { return [x.d, x.t === 'in' ? 'Income' : 'Expense', x.n, x.a.toFixed(2), x.g.toFixed(2), x.paid ? 'Yes' : 'No']; })); var csv = rows.map(function (r) { return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n'); var a2 = d.createElement('a'); a2.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a2.download = 'business-log.csv'; d.body.appendChild(a2); a2.click(); a2.remove(); }; p.appendChild(ex); }
    p.appendChild(el('p', 'mut', 'Saved on this phone only. Keep your receipts: the receipts page can store them too.'));
  }]]);
})();
