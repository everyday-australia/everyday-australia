/* Money tracker: everything stays on this device (localStorage). No account, no bank login, nothing is sent anywhere. */
(function () {
  'use strict';
  var root = document.getElementById('mt'); if (!root) return;
  var KEY = 'ea_mt', S = { tx: [], budgets: {}, goal: null };
  try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.tx) S = j; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var OUT = ['Rent or home', 'Groceries', 'Transport', 'Bills', 'Health', 'Kids', 'Eating out', 'Shopping', 'Giving', 'Other'], IN = ['Pay', 'Other income'];
  var COL = { 'Rent or home': '#6366f1', Groceries: '#22c55e', Transport: '#0ea5e9', Bills: '#f59e0b', Health: '#ef4444', Kids: '#ec4899', 'Eating out': '#f97316', Shopping: '#a855f7', Giving: '#14b8a6', Other: '#64748b' };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function $(n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-AU', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var now = new Date(), today = iso(now), view = today.slice(0, 7);
  function monthName(m) { var p = m.split('-'); return new Date(+p[0], +p[1] - 1, 1).toLocaleDateString('en-AU', { month: 'long', year: 'numeric' }); }
  function shift(m, k) { var p = m.split('-'), d = new Date(+p[0], +p[1] - 1 + k, 1); return iso(d).slice(0, 7); }
  function sum(f) { var t = 0; S.tx.forEach(function (x) { if (f(x)) t += x.a; }); return t; }
  function weekStart() { var d = new Date(now); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); }

  var card = el('section', 'mt-card mt-add'), h = el('h2', '', 'Add money in or out'); card.appendChild(h);
  var seg = el('div', 'mt-seg'), bOut = el('button', 'on', 'I spent'), bIn = el('button', '', 'I received'); bOut.type = bIn.type = 'button'; seg.appendChild(bOut); seg.appendChild(bIn);
  var kind = 'out', fAmt = el('input'), fCat = el('select'), fDate = el('input'), fNote = el('input'), add = el('button', 'btn mt-go', 'Add');
  fAmt.type = 'number'; fAmt.inputMode = 'decimal'; fAmt.min = '0'; fAmt.step = '0.01'; fAmt.placeholder = 'Amount in dollars'; fAmt.setAttribute('aria-label', 'Amount in dollars');
  fDate.type = 'date'; fDate.value = today; fDate.max = today; fDate.setAttribute('aria-label', 'Date');
  fNote.placeholder = 'Note (optional), for example Coles'; fNote.maxLength = 60; fNote.setAttribute('aria-label', 'Note'); fCat.setAttribute('aria-label', 'Category'); add.type = 'button';
  function cats() { fCat.textContent = ''; (kind === 'out' ? OUT : IN).forEach(function (c) { var o = el('option', '', c); fCat.appendChild(o); }); }
  function setKind(k) { kind = k; bOut.className = k === 'out' ? 'on' : ''; bIn.className = k === 'in' ? 'on' : ''; bOut.setAttribute('aria-pressed', k === 'out'); bIn.setAttribute('aria-pressed', k === 'in'); cats(); }
  bOut.onclick = function () { setKind('out'); }; bIn.onclick = function () { setKind('in'); }; setKind('out');
  var msg = el('p', 'mt-msg'); msg.setAttribute('role', 'status');
  add.onclick = function () {
    var a = parseFloat(fAmt.value); if (!(a > 0)) { msg.textContent = 'Type an amount above 0.'; fAmt.focus(); return; }
    S.tx.push({ id: Date.now() + '' + Math.floor(Math.random() * 1e4), d: fDate.value || today, a: Math.round(a * 100) / 100, c: fCat.value, n: fNote.value.trim(), t: kind });
    save(); fAmt.value = ''; fNote.value = ''; msg.textContent = 'Added.'; view = (fDate.value || today).slice(0, 7); draw();
  };
  [seg, fAmt, fCat, fDate, fNote, add, msg].forEach(function (x) { card.appendChild(x); });

  var sumBox = el('section', 'mt-card'), catBox = el('section', 'mt-card'), goalBox = el('section', 'mt-card'), listBox = el('section', 'mt-card'), dataBox = el('section', 'mt-card');
  [card, sumBox, goalBox, catBox, listBox, dataBox].forEach(function (x) { root.appendChild(x); });

  function draw() {
    var inM = function (x) { return x.d.slice(0, 7) === view; };
    var spent = sum(function (x) { return x.t === 'out' && inM(x); }), got = sum(function (x) { return x.t === 'in' && inM(x); });
    var isNow = view === today.slice(0, 7), dim = new Date(+view.slice(0, 4), +view.slice(5, 7), 0).getDate(), left = isNow ? dim - now.getDate() + 1 : 0;
    sumBox.textContent = '';
    var nav = el('div', 'mt-nav'), p = el('button', '', '‹'), n = el('button', '', '›'), t = el('h2', '', monthName(view)); p.type = n.type = 'button'; p.setAttribute('aria-label', 'Previous month'); n.setAttribute('aria-label', 'Next month');
    p.onclick = function () { view = shift(view, -1); draw(); }; n.onclick = function () { if (view < today.slice(0, 7)) { view = shift(view, 1); draw(); } }; n.disabled = !(view < today.slice(0, 7));
    nav.appendChild(p); nav.appendChild(t); nav.appendChild(n); sumBox.appendChild(nav);
    var grid = el('div', 'mt-grid');
    function tile(k, v, cls) { var d = el('div', 'mt-tile ' + (cls || '')); d.appendChild(el('span', '', k)); d.appendChild(el('b', '', v)); grid.appendChild(d); }
    if (isNow) { tile('Spent today', $(sum(function (x) { return x.t === 'out' && x.d === today; }))); tile('Spent this week', $(sum(function (x) { return x.t === 'out' && x.d >= weekStart() && x.d <= today; }))); }
    tile('Spent this month', $(spent)); tile('Received this month', $(got)); tile(got - spent >= 0 ? 'Left over' : 'Overspent by', $(Math.abs(got - spent)), got - spent >= 0 ? 'ok' : 'bad');
    var need = 0, g = S.goal;
    if (g && g.amt > (g.saved || 0) && g.by > today) { var days = Math.max(1, Math.round((new Date(g.by) - new Date(today)) / 864e5)); need = (g.amt - (g.saved || 0)) / days; }
    if (isNow && got > 0) { var safe = (got - spent - need * left) / left; tile('You can spend per day', safe > 0 ? $(safe) : '$0', safe > 0 ? 'ok' : 'bad'); }
    sumBox.appendChild(grid);
    if (isNow && !got) sumBox.appendChild(el('p', 'mut', 'Add your pay with "I received" to see how much you can safely spend each day.'));

    goalBox.textContent = ''; goalBox.appendChild(el('h2', '', 'Your goal'));
    if (g) {
      var pc = Math.min(100, Math.round(100 * (g.saved || 0) / g.amt));
      goalBox.appendChild(el('p', 'mt-gname', g.name + ': ' + $(g.saved || 0) + ' of ' + $(g.amt) + ' (' + pc + '%)'));
      var bar = el('div', 'mt-bar'), fill = el('i'); fill.style.width = pc + '%'; bar.appendChild(fill); goalBox.appendChild(bar);
      if (need > 0) goalBox.appendChild(el('p', '', 'To get there by ' + new Date(g.by).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) + ', put aside ' + $(need) + ' a day, ' + $(need * 7) + ' a week or about ' + $(need * 30.4) + ' a month.'));
      else if (pc >= 100) goalBox.appendChild(el('p', '', 'Goal reached. Well done.')); else goalBox.appendChild(el('p', '', 'The goal date has passed. Set a new date below.'));
      var row = el('div', 'mt-row'), sv = el('input'), sb = el('button', 'btn', 'Add to savings'), rm = el('button', 'mt-link', 'Remove goal'); sv.type = 'number'; sv.inputMode = 'decimal'; sv.placeholder = 'Amount saved'; sv.setAttribute('aria-label', 'Amount saved towards the goal'); sb.type = rm.type = 'button';
      sb.onclick = function () { var a = parseFloat(sv.value); if (a > 0) { g.saved = Math.round(((g.saved || 0) + a) * 100) / 100; save(); draw(); } };
      rm.onclick = function () { S.goal = null; save(); draw(); };
      row.appendChild(sv); row.appendChild(sb); goalBox.appendChild(row); goalBox.appendChild(rm);
    } else {
      goalBox.appendChild(el('p', 'mut', 'Saving for something? Set an amount and a date and see what to put aside each day, week and month.'));
      var gn = el('input'), ga = el('input'), gd = el('input'), gb = el('button', 'btn', 'Set goal'); gn.placeholder = 'What for, for example Rental bond'; gn.maxLength = 40; gn.setAttribute('aria-label', 'Goal name'); ga.type = 'number'; ga.inputMode = 'decimal'; ga.placeholder = 'Amount in dollars'; ga.setAttribute('aria-label', 'Goal amount'); gd.type = 'date'; gd.min = today; gd.setAttribute('aria-label', 'Goal date'); gb.type = 'button';
      gb.onclick = function () { var a = parseFloat(ga.value); if (a > 0 && gd.value > today) { S.goal = { name: gn.value.trim() || 'My goal', amt: a, by: gd.value, saved: 0 }; save(); draw(); } };
      [gn, ga, gd, gb].forEach(function (x) { goalBox.appendChild(x); });
    }

    catBox.textContent = ''; catBox.appendChild(el('h2', '', 'Where it went'));
    var any = false;
    OUT.forEach(function (c) {
      var v = sum(function (x) { return x.t === 'out' && inM(x) && x.c === c; }), b = S.budgets[c] || 0; if (!v && !b) return; any = true;
      var r = el('div', 'mt-cat'), top = el('div', 'mt-ct'); top.appendChild(el('span', '', c)); top.appendChild(el('b', '', $(v) + (b ? ' of ' + $(b) : ''))); r.appendChild(top);
      var bar = el('div', 'mt-bar' + (b && v > b ? ' over' : '')), f = el('i'); f.style.width = Math.min(100, b ? 100 * v / b : (spent ? 100 * v / spent : 0)) + '%'; f.style.background = b && v > b ? '#ef4444' : COL[c]; bar.appendChild(f); r.appendChild(bar);
      if (b && v > b) r.appendChild(el('small', 'mt-over', 'Over your limit by ' + $(v - b)));
      catBox.appendChild(r);
    });
    if (!any) catBox.appendChild(el('p', 'mut', 'Nothing spent yet this month.'));
    var br = el('div', 'mt-row'), bc = el('select'), ba = el('input'), bb = el('button', 'btn', 'Set limit'); OUT.forEach(function (c) { bc.appendChild(el('option', '', c)); }); bc.setAttribute('aria-label', 'Category for a monthly limit'); ba.type = 'number'; ba.inputMode = 'decimal'; ba.placeholder = 'Monthly limit'; ba.setAttribute('aria-label', 'Monthly limit in dollars'); bb.type = 'button';
    bb.onclick = function () { var a = parseFloat(ba.value); if (a > 0) S.budgets[bc.value] = a; else delete S.budgets[bc.value]; save(); draw(); };
    br.appendChild(bc); br.appendChild(ba); br.appendChild(bb); catBox.appendChild(el('p', 'mt-sub', 'Set a monthly limit for a category (leave empty to remove it)')); catBox.appendChild(br);

    listBox.textContent = ''; listBox.appendChild(el('h2', '', 'Entries'));
    var rows = S.tx.filter(inM).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : (a.id < b.id ? 1 : -1); });
    if (!rows.length) listBox.appendChild(el('p', 'mut', 'No entries for ' + monthName(view) + ' yet.'));
    var ul = el('ul', 'mt-list'), last = '';
    rows.slice(0, 200).forEach(function (x) {
      if (x.d !== last) { last = x.d; ul.appendChild(el('li', 'mt-day', new Date(x.d).toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'short' }))); }
      var li = el('li', 'mt-tx'), dot = el('i'); dot.style.background = x.t === 'in' ? '#22c55e' : (COL[x.c] || '#64748b'); li.appendChild(dot);
      var mid = el('span', 'mt-mid'), cs = el('select', 'mt-cs'); (x.t === 'in' ? IN : OUT).forEach(function (c) { var o = el('option', '', c); if (c === x.c) o.selected = true; cs.appendChild(o); }); if ((x.t === 'in' ? IN : OUT).indexOf(x.c) < 0) { var o2 = el('option', '', x.c); o2.selected = true; cs.appendChild(o2); }
      cs.setAttribute('aria-label', 'Category for ' + $(x.a) + (x.n ? ', ' + x.n : '')); cs.onchange = function () { x.c = cs.value; save(); draw(); };
      mid.appendChild(cs); if (x.n) mid.appendChild(el('small', '', x.n)); li.appendChild(mid);
      li.appendChild(el('span', 'mt-amt ' + x.t, (x.t === 'in' ? '+' : '-') + $(x.a)));
      var del = el('button', 'mt-del', '×'); del.type = 'button'; del.setAttribute('aria-label', 'Delete ' + x.c + ' ' + $(x.a)); del.onclick = function () { S.tx = S.tx.filter(function (y) { return y.id !== x.id; }); save(); draw(); }; li.appendChild(del);
      ul.appendChild(li);
    });
    listBox.appendChild(ul);
  }

  dataBox.appendChild(el('h2', '', 'Bring in a bank statement, or back up'));
  dataBox.appendChild(el('p', 'mut', 'In your bank app or website, export your transactions as a CSV file, then choose that file here. It is read on this phone only and is not uploaded.'));
  var imp = el('label', 'mt-pill'), fi = el('input'); fi.type = 'file'; fi.accept = '.csv,text/csv'; fi.className = 'mt-sr'; imp.appendChild(el('span', '', 'Choose a bank CSV file')); imp.appendChild(fi);
  var ex = el('button', 'mt-pill', 'Save a backup (CSV)'), clr = el('button', 'mt-link', 'Delete everything on this device'), dm = el('p', 'mt-msg'); ex.type = clr.type = 'button'; dm.setAttribute('role', 'status');
  function guess(n) { n = n.toLowerCase(); var M = [['Groceries', /coles|woolworths|aldi|iga|grocer|market|costco/], ['Transport', /opal|myki|go card|fuel|petrol|ampol|bp |shell|7-eleven|uber|taxi|toll|linkt|parking/], ['Bills', /energy|electric|gas|water|telstra|optus|vodafone|internet|nbn|insurance|council/], ['Rent or home', /rent|real estate|strata|bunnings|ikea/], ['Health', /pharmacy|chemist|medical|doctor|dental|hospital/], ['Kids', /school|child ?care|kindy|toys/], ['Eating out', /cafe|restaurant|kebab|pizza|mcdonald|kfc|bakery|coffee/], ['Giving', /donation|charity|zakat|sadaqah|mosque|church/], ['Shopping', /kmart|target|big w|amazon|ebay|jb hi|myer/]]; for (var i = 0; i < M.length; i++) if (M[i][1].test(n)) return M[i][0]; return 'Other'; }
  function parseCSV(t) { var rows = [], r = [], c = '', q = false; for (var i = 0; i < t.length; i++) { var ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { r.push(c); c = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.length > 1) rows.push(r); r = []; } else c += ch; } r.push(c); if (r.length > 1) rows.push(r); return rows; }
  function toDate(s) { s = s.trim(); var m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/); if (m) { var y = +m[3]; if (y < 100) y += 2000; return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2); } m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[0].slice(0, 10) : ''; }
  fi.addEventListener('change', function () {
    var f = fi.files && fi.files[0]; if (!f) return; var rd = new FileReader();
    rd.onload = function () {
      var rows = parseCSV(String(rd.result)), n = 0, seen = {}; S.tx.forEach(function (x) { seen[x.d + '|' + x.a + '|' + x.n] = 1; });
      function num(v) { v = String(v || '').replace(/[$,+\s]/g, ''); if (/^\(.*\)$/.test(v)) v = '-' + v.slice(1, -1); return /^-?\d+(\.\d+)?$/.test(v) ? parseFloat(v) : null; }
      var H = null, hd = rows.length ? rows[0].map(function (c) { return c.trim().toLowerCase(); }) : [];
      function col(re) { for (var i = 0; i < hd.length; i++) if (re.test(hd[i])) return i; return -1; }
      if (hd.some(function (c) { return /date/.test(c); })) { H = { d: col(/date/), deb: col(/debit|withdraw|money out|paid out/), cre: col(/credit|deposit|money in|paid in/), amt: col(/^amount|amount$/), n: col(/descr|narrat|detail|particular|merchant|payee|memo/), ty: col(/^type$|dr\/cr|debit\/credit/) }; rows = rows.slice(1); }
      rows.forEach(function (r) {
        var d = '', a = null, note = '';
        if (H && H.d > -1) {
          d = toDate(r[H.d] || ''); note = H.n > -1 ? String(r[H.n] || '').trim().slice(0, 60) : '';
          var db = H.deb > -1 ? num(r[H.deb]) : null, cr = H.cre > -1 ? num(r[H.cre]) : null;
          if (db) a = -Math.abs(db); else if (cr) a = Math.abs(cr); else if (H.amt > -1) { a = num(r[H.amt]); if (a !== null && H.ty > -1) { var ty = String(r[H.ty] || '').toLowerCase(); if (/^d|debit|withdraw/.test(ty)) a = -Math.abs(a); else if (/^c|credit|deposit/.test(ty)) a = Math.abs(a); } }
        } else {
          r.forEach(function (c) { var v = c.trim(); if (!d && toDate(v)) d = toDate(v); else if (a === null && /^[+-]?\$?[\d,]+\.\d{2}$/.test(v.replace(/\s/g, ''))) a = parseFloat(v.replace(/[$,+\s]/g, '')); else if (!note && /[a-z]{3}/i.test(v)) note = v.slice(0, 60); });
        }
        if (!d || a === null || !a || d > today) return; var amt = Math.abs(a), k = d + '|' + amt + '|' + note; if (seen[k]) return; seen[k] = 1;
        S.tx.push({ id: Date.now() + '' + (n++) + Math.floor(Math.random() * 1e4), d: d, a: amt, c: a < 0 ? guess(note) : 'Other income', n: note, t: a < 0 ? 'out' : 'in' });
      });
      save(); dm.textContent = n ? n + ' entries added. We guessed each category from the description: tap a category in the list to change it.' : 'No new entries found in that file. It needs a date column and an amount column.'; fi.value = ''; draw();
    };
    rd.readAsText(f);
  });
  ex.onclick = function () { var out = 'Date,Type,Category,Amount,Note\n' + S.tx.map(function (x) { return [x.d, x.t === 'in' ? 'Received' : 'Spent', x.c, (x.t === 'in' ? '' : '-') + x.a.toFixed(2), '"' + (x.n || '').replace(/"/g, '""') + '"'].join(','); }).join('\n'); var a = el('a'); a.href = URL.createObjectURL(new Blob([out], { type: 'text/csv' })); a.download = 'kite-nest-money-tracker.csv'; document.body.appendChild(a); a.click(); a.remove(); };
  var armed = false; clr.onclick = function () { if (!armed) { armed = true; clr.textContent = 'Tap again to delete everything'; return; } S = { tx: [], budgets: {}, goal: null }; save(); armed = false; clr.textContent = 'Delete everything on this device'; draw(); };
  [imp, ex, dm, clr].forEach(function (x) { dataBox.appendChild(x); });
  draw();
})();
