/* LittleGumTree: 1-month stay page. Dates for the live price links, your state first, and a price comparison. */
(function () {
  var d = document, $ = function (id) { return d.getElementById(id); };
  var inp = $('stIn'), nts = $('stNights'), gst = $('stGuests'), out = $('stOut');
  if (!inp) return;
  function iso(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  var t = new Date(); t.setDate(t.getDate() + 14); inp.value = iso(t); inp.min = iso(new Date());
  function upd() {
    var a = new Date(inp.value + 'T12:00:00'); if (isNaN(a)) return;
    var b = new Date(a); b.setDate(b.getDate() + (+nts.value || 30));
    var ci = iso(a), co = iso(b), g = gst.value;
    d.querySelectorAll('a[data-air]').forEach(function (l) { var u = new URL(l.href); u.searchParams.set('checkin', ci); u.searchParams.set('checkout', co); u.searchParams.set('adults', g); l.href = u.toString(); });
    d.querySelectorAll('a[data-bk]').forEach(function (l) { var u = new URL(l.href); u.searchParams.set('checkin', ci); u.searchParams.set('checkout', co); u.searchParams.set('group_adults', g); l.href = u.toString(); });
    out.textContent = 'Showing prices for ' + nts.value + ' nights, ' + a.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }) + ' to ' + b.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + g + (g === '1' ? ' person.' : ' people.');
  }
  [inp, nts, gst].forEach(function (x) { x.addEventListener('change', upd); }); upd();
  var st = ''; try { st = localStorage.getItem('ea_state') || ''; } catch (e) { }
  var sec = st && $('st-' + st);
  if (sec) { sec.open = true; sec.parentNode.insertBefore(sec, sec.parentNode.querySelector('.ststate')); d.querySelectorAll('.strow[data-st="' + st + '"]').forEach(function (r) { r.classList.add('stme'); }); }
  else { var f = d.querySelector('.ststate'); if (f) f.open = true; }
  var money = function (v) { return '$' + Math.round(v).toLocaleString('en-AU'); };
  function calc() {
    var n = +nts.value || 30, rows = [];
    for (var i = 1; i <= 3; i++) {
      var p = parseFloat($('q' + i + 'p').value); if (!(p > 0)) continue;
      var f = parseFloat($('q' + i + 'f').value) || 0, bl = parseFloat($('q' + i + 'b').value) || 0, dp = parseFloat($('q' + i + 'd').value) || 0;
      var tot = p + f + bl; rows.push({ n: $('q' + i + 'n').value.trim() || ('Option ' + i), tot: tot, dp: dp });
    }
    var r = $('stres');
    if (!rows.length) { r.innerHTML = '<p class="mut">Enter at least one price to compare.</p>'; return; }
    var min = Math.min.apply(null, rows.map(function (x) { return x.tot; }));
    var tb = d.createElement('table'); tb.className = 'sttable';
    tb.innerHTML = '<thead><tr><th scope="col">Option</th><th scope="col">Total</th><th scope="col">Per night</th><th scope="col">Per week</th><th scope="col">Pay upfront (incl. bond)</th></tr></thead>';
    var bd = d.createElement('tbody');
    rows.forEach(function (x) {
      var tr = d.createElement('tr'); if (x.tot === min && rows.length > 1) tr.className = 'stbest';
      [x.n + (x.tot === min && rows.length > 1 ? ' (cheapest)' : ''), money(x.tot), money(x.tot / n), money(x.tot / n * 7), money(x.tot + x.dp)].forEach(function (v, k) { var c = d.createElement(k ? 'td' : 'th'); if (!k) c.scope = 'row'; c.textContent = v; tr.appendChild(c); });
      bd.appendChild(tr);
    });
    tb.appendChild(bd); r.innerHTML = ''; var w = d.createElement('div'); w.className = 'tablewrap'; w.appendChild(tb); r.appendChild(w);
    var p = d.createElement('p'); p.className = 'mut'; p.textContent = 'Per night and per week use ' + n + ' nights. The bond is not part of the cost if you get it back, but you need the money at the start.'; r.appendChild(p);
  }
  d.querySelectorAll('.stq input').forEach(function (x) { x.addEventListener('input', calc); }); nts.addEventListener('change', calc);
})();
