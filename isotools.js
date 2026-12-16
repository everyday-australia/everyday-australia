/* LittleGumTree certification toolkit: readiness check, NCR with 5 Whys, risk matrix, supplier scorecard. Everything stays on this device. */
(function () {
  var D = document, $ = function (i) { return D.getElementById(i); }, DATA = window.ISO_DATA;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function csv(name, rows) { var t = rows.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n'); var a = D.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/csv' })); a.download = name; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function printOnly(sec) { D.documentElement.classList.add('ptool'); sec.classList.add('printme'); window.print(); setTimeout(function () { D.documentElement.classList.remove('ptool'); sec.classList.remove('printme'); }, 800); }
  function band(p) { return p >= 80 ? 'good' : p >= 50 ? 'ok' : 'bad'; }

  /* ---------- 1. readiness check ---------- */
  var g = $('iso-gap');
  if (g && DATA) {
    var cur = get('iso_std', 'q'), ans = get('iso_ans', {});
    var OPT = [['n', 'Not started', 0], ['p', 'Partly', 0.5], ['y', 'In place', 1], ['x', 'N/A', null]];
    function draw() {
      var S = DATA.std[cur], a = ans[cur] || {}, by = {}, tot = 0, got = 0, done = 0;
      S.items.forEach(function (it, i) { var v = a[i]; (by[it[0]] = by[it[0]] || { n: 0, s: 0, list: [] }).list.push([i, it[1], v]); if (v) done++; if (v && v !== 'x') { var sc = v === 'y' ? 1 : v === 'p' ? 0.5 : 0; by[it[0]].n++; by[it[0]].s += sc; tot++; got += sc; } });
      var pct = tot ? Math.round(got / tot * 100) : 0;
      var h = '<div class="iq-pick" role="group" aria-label="Standard">' + Object.keys(DATA.std).map(function (k) { return '<button type="button" data-std="' + k + '" aria-pressed="' + (k === cur) + '"><b>' + DATA.std[k].code + '</b><span>' + DATA.std[k].name + '</span></button>'; }).join('') + '</div>' +
        '<p class="mut iq-ed">Written for ' + esc(S.ed) + '.</p>' +
        '<div class="iq-score ' + (tot ? band(pct) : '') + '"><div class="iq-ring"><b>' + (tot ? pct + '%' : '0%') + '</b><span>ready</span></div><div><p><b>' + done + ' of ' + S.items.length + '</b> lines answered.</p><p>' + (!tot ? 'Choose an answer for each line below.' : pct >= 80 ? 'Strong. Close the last gaps, then run an internal audit and a management review.' : pct >= 50 ? 'Part way. Work on the red and amber lines first.' : 'Early days. Start with the policy, scope, roles and document control.') + '</p></div></div>';
      Object.keys(DATA.cl).forEach(function (c) { var b = by[c]; if (!b) return; var p = b.n ? Math.round(b.s / b.n * 100) : 0;
        h += '<details class="iq-cl" ' + (c == 4 ? 'open' : '') + '><summary><span class="iq-c">' + c + '</span><b>' + DATA.cl[c] + '</b><span class="iq-bar ' + (b.n ? band(p) : '') + '"><i style="width:' + p + '%"></i></span><em>' + (b.n ? p + '%' : 'not scored') + '</em></summary>' +
          b.list.map(function (x) { return '<div class="iq-row"><p>' + esc(x[1]) + '</p><div class="iq-opt" role="group">' + OPT.map(function (o) { return '<button type="button" class="o-' + o[0] + '" data-i="' + x[0] + '" data-v="' + o[0] + '" aria-pressed="' + (x[2] === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div></div>'; }).join('') + '</details>'; });
      h += '<p class="iq-acts"><button type="button" class="btn" data-act="csv">Download my answers (CSV)</button> <button type="button" class="btn" data-act="print">Print or save as PDF</button> <button type="button" class="btn alt" data-act="clear">Clear answers</button></p><p class="mut">Saved on this device only. A high score here does not mean you will pass an audit: it shows where to look.</p>';
      var open = [].map.call(g.querySelectorAll('details'), function (d) { return d.open; }); g.innerHTML = h; if (open.length) [].forEach.call(g.querySelectorAll('details'), function (d, i) { d.open = !!open[i]; });
    }
    g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.std) { cur = b.dataset.std; set('iso_std', cur); g.innerHTML = ''; draw(); return; }
      if (b.dataset.v) { ans[cur] = ans[cur] || {}; ans[cur][b.dataset.i] = ans[cur][b.dataset.i] === b.dataset.v ? null : b.dataset.v; set('iso_ans', ans); draw(); return; }
      if (b.dataset.act === 'clear') { ans[cur] = {}; set('iso_ans', ans); draw(); }
      if (b.dataset.act === 'print') { [].forEach.call(g.querySelectorAll('details'), function (d) { d.open = true; }); printOnly(g.closest('section')); }
      if (b.dataset.act === 'csv') { var S = DATA.std[cur], a = ans[cur] || {}, N = { n: 'Not started', p: 'Partly in place', y: 'In place', x: 'Not applicable' }; csv(S.code.replace(/\W+/g, '-').toLowerCase() + '-readiness.csv', [['No.', 'Clause', 'Heading', 'What to check', 'Status']].concat(S.items.map(function (it, i) { return [i + 1, it[0], DATA.cl[it[0]], it[1], N[a[i]] || '']; }))); }
    });
    draw();
  }

  /* ---------- 2. NCR with 5 Whys ---------- */
  var n = $('iso-ncr');
  if (n) {
    var FLD = [['no', 'NCR number', 'text'], ['date', 'Date raised', 'date'], ['by', 'Raised by', 'text'], ['area', 'Area or process', 'text'], ['src', 'Source', ['Inspection', 'Internal audit', 'Customer complaint', 'Supplier', 'Process', 'External audit']], ['sev', 'Severity', ['Minor', 'Major', 'Critical']], ['what', 'What was found (what, where, when, how many)', 'area'], ['cont', 'Containment: what was done straight away', 'area'],
      ['w1', 'Why did it happen?', 'text'], ['w2', 'Why was that?', 'text'], ['w3', 'Why was that?', 'text'], ['w4', 'Why was that?', 'text'], ['w5', 'Why was that?', 'text'], ['type', 'Cause type', ['People', 'Method', 'Machine', 'Material', 'Measurement', 'Environment']],
      ['act', 'Corrective action (stops it happening again)', 'area'], ['own', 'Owner', 'text'], ['due', 'Due date', 'date'], ['closed', 'Date closed', 'date'], ['eff', 'Checked later: did the action work?', ['', 'Yes', 'No']]];
    var v = get('iso_ncr', {});
    n.innerHTML = '<div class="iq-status" id="ncr-st"></div><div class="iq-form">' + FLD.map(function (f, i) { var id = 'ncr-' + f[0], inp = Array.isArray(f[2]) ? '<select id="' + id + '">' + f[2].map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select>' : f[2] === 'area' ? '<textarea id="' + id + '" rows="3"></textarea>' : '<input id="' + id + '" type="' + f[2] + '">';
      return (f[0] === 'w1' ? '<h3 class="iq-h">5 Whys: find the root cause</h3><p class="mut iq-h">Keep asking why until the answer is a process you can fix. You may not need all five.</p>' : f[0] === 'act' ? '<h3 class="iq-h">Fix it and prove it worked</h3>' : '') + '<label class="' + (f[2] === 'area' ? 'wide' : '') + (/^w\d/.test(f[0]) ? ' why' : '') + '" for="' + id + '">' + (/^w\d/.test(f[0]) ? '<i>' + f[0].slice(1) + '</i>' : '') + f[1] + inp + '</label>'; }).join('') + '</div><div class="iq-root" id="ncr-root"></div><p class="iq-acts"><button type="button" class="btn" data-act="print">Print or save as PDF</button> <button type="button" class="btn alt" data-act="clear">Start a new NCR</button></p><p class="mut">Saved on this device only.</p>';
    FLD.forEach(function (f) { if (v[f[0]] != null) $('ncr-' + f[0]).value = v[f[0]]; });
    function st() { FLD.forEach(function (f) { v[f[0]] = $('ncr-' + f[0]).value; }); set('iso_ncr', v);
      var whys = ['w5', 'w4', 'w3', 'w2', 'w1'].map(function (k) { return v[k]; }).filter(Boolean), root = whys[0] || '';
      $('ncr-root').innerHTML = root ? '<b>Root cause so far:</b> ' + esc(root) + (whys.length < 3 ? ' <span class="mut">(only ' + whys.length + ' why' + (whys.length > 1 ? 's' : '') + ': try going one level deeper)</span>' : '') : '';
      var need = ['what', 'cont', 'w1', 'act', 'own', 'due'], have = need.filter(function (k) { return v[k]; }).length, today = new Date().toISOString().slice(0, 10), s, c;
      if (v.closed && v.eff === 'Yes') { s = 'Closed and verified'; c = 'good'; } else if (v.closed) { s = 'Closed: check later that the action worked'; c = 'ok'; } else if (v.due && v.due < today) { s = 'Overdue'; c = 'bad'; } else { s = 'Open'; c = 'ok'; }
      $('ncr-st').className = 'iq-status ' + c; $('ncr-st').innerHTML = '<b>' + s + '</b><span>' + have + ' of ' + need.length + ' key fields filled' + (v.sev ? ' · ' + esc(v.sev) : '') + '</span><span class="iq-bar ' + (have === need.length ? 'good' : 'ok') + '"><i style="width:' + have / need.length * 100 + '%"></i></span>'; }
    n.addEventListener('input', st); n.addEventListener('change', st);
    n.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'print') printOnly(n.closest('section')); if (b.dataset.act === 'clear') { v = {}; set('iso_ncr', v); FLD.forEach(function (f) { $('ncr-' + f[0]).value = Array.isArray(f[2]) ? f[2][0] : ''; }); st(); } });
    st();
  }

  /* ---------- 3. risk matrix ---------- */
  var r = $('iso-risk');
  if (r) {
    var L = ['Rare', 'Unlikely', 'Possible', 'Likely', 'Almost certain'], C = ['Insignificant', 'Minor', 'Moderate', 'Major', 'Severe'], risks = get('iso_risks', []), li = 3, ci = 3;
    function rate(s) { return s >= 17 ? ['Extreme', 'x'] : s >= 10 ? ['High', 'h'] : s >= 5 ? ['Medium', 'm'] : ['Low', 'l']; }
    function rd() {
      var grid = '<div class="rk-grid"><span></span>' + C.map(function (c, i) { return '<span class="rk-hd">' + (i + 1) + '<small>' + c + '</small></span>'; }).join('');
      for (var l = 5; l >= 1; l--) { grid += '<span class="rk-hd">' + l + '<small>' + L[l - 1] + '</small></span>'; for (var c = 1; c <= 5; c++) { var s = l * c; grid += '<button type="button" class="rk-c rk-' + rate(s)[1] + (l === li && c === ci ? ' on' : '') + '" data-l="' + l + '" data-c="' + c + '" aria-label="Likelihood ' + l + ', consequence ' + c + ', score ' + s + '">' + s + '</button>'; } }
      grid += '</div>'; var sc = li * ci, rt = rate(sc);
      r.innerHTML = '<p class="mut">Tap a square: up for how likely, across for how bad. Consequence runs left to right, likelihood bottom to top.</p>' + grid + '<div class="iq-status rk-' + rt[1] + 'b"><b>Score ' + sc + ': ' + rt[0] + '</b><span>' + L[li - 1] + ' x ' + C[ci - 1] + '</span></div>' +
        '<div class="iq-form"><label class="wide" for="rk-t">Describe the risk<input id="rk-t" type="text" placeholder="e.g. Key supplier cannot deliver"></label><label class="wide" for="rk-a">Control or action<input id="rk-a" type="text" placeholder="e.g. Qualify a second supplier"></label></div><p class="iq-acts"><button type="button" class="btn" data-act="add">Add to my risk list</button></p>' +
        (risks.length ? '<div class="rk-list">' + risks.map(function (x, i) { var t = rate(x.s); return '<div class="rk-item rk-' + t[1] + 'b"><b>' + x.s + ' ' + t[0] + '</b><p>' + esc(x.t) + (x.a ? '<span>Action: ' + esc(x.a) + '</span>' : '') + '</p><button type="button" data-del="' + i + '" aria-label="Remove">Remove</button></div>'; }).join('') + '</div><p class="iq-acts"><button type="button" class="btn" data-act="csv">Download my risk list (CSV)</button> <button type="button" class="btn" data-act="print">Print or save as PDF</button></p>' : '') +
        '<p class="mut">Example scale: 1 to 4 low, 5 to 9 medium, 10 to 16 high, 17 to 25 extreme. Use your own organisation\'s scale if it has one.</p>';
    }
    r.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var keepT = ($('rk-t') || {}).value, keepA = ($('rk-a') || {}).value;
      if (b.dataset.l) { li = +b.dataset.l; ci = +b.dataset.c; rd(); $('rk-t').value = keepT || ''; $('rk-a').value = keepA || ''; return; }
      if (b.dataset.act === 'add') { if (!keepT.trim()) { $('rk-t').focus(); return; } risks.push({ t: keepT.trim(), a: keepA.trim(), l: li, c: ci, s: li * ci }); risks.sort(function (a, b) { return b.s - a.s; }); set('iso_risks', risks); rd(); return; }
      if (b.dataset.del) { risks.splice(+b.dataset.del, 1); set('iso_risks', risks); rd(); return; }
      if (b.dataset.act === 'csv') csv('risk-list.csv', [['Risk', 'Control or action', 'Likelihood', 'Consequence', 'Score', 'Rating']].concat(risks.map(function (x) { return [x.t, x.a, x.l, x.c, x.s, rate(x.s)[0]]; })));
      if (b.dataset.act === 'print') printOnly(r.closest('section')); });
    rd();
  }

  /* ---------- 4. supplier scorecard ---------- */
  var s = $('iso-sup');
  if (s) {
    var K = [['Quality', 40, 'Right first time, few rejects, certificates supplied'], ['Delivery', 30, 'On time and in full'], ['Service', 15, 'Answers quickly, fixes problems'], ['Commercial', 15, 'Fair price, clear invoices, stable terms']], val = get('iso_sup', [3, 3, 3, 3]);
    function sd() { var tot = 0; K.forEach(function (k, i) { tot += val[i] / 5 * k[1]; }); var p = Math.round(tot), gr = p >= 85 ? ['A', 'good', 'Preferred supplier. Review yearly.'] : p >= 70 ? ['B', 'good', 'Approved. Raise any weak area at the next review.'] : p >= 50 ? ['C', 'ok', 'Conditional. Agree an improvement plan with dates.'] : ['D', 'bad', 'Not acceptable. Find an alternative or stop new orders until fixed.'];
      s.innerHTML = K.map(function (k, i) { return '<div class="sp-row"><div><b>' + k[0] + ' <em>' + k[1] + '%</em></b><span>' + k[2] + '</span></div><div class="sp-btn" role="group" aria-label="' + k[0] + ' score">' + [1, 2, 3, 4, 5].map(function (x) { return '<button type="button" data-k="' + i + '" data-x="' + x + '" aria-pressed="' + (val[i] === x) + '">' + x + '</button>'; }).join('') + '</div></div>'; }).join('') +
        '<div class="iq-score ' + gr[1] + '"><div class="iq-ring"><b>' + gr[0] + '</b><span>' + p + '%</span></div><div><p><b>Grade ' + gr[0] + '</b></p><p>' + gr[2] + '</p></div></div><p class="mut">1 is poor, 5 is excellent. Example weights and grade limits: change them in the workbook to suit your business.</p>'; }
    s.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; val[+b.dataset.k] = +b.dataset.x; set('iso_sup', val); sd(); });
    sd();
  }
})();
