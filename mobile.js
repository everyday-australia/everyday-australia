/* Everyday Australia: mobile plan helper. Your needs, a plan comparison with scores and yearly savings, and live plan search links.
   We do not copy or scrape plan prices: you add the plans you find, and they are saved on this device only. */
(function () {
  'use strict';
  var d = document, root = d.getElementById('mobtool'); if (!root) return;
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var N = jget('ea_mobneed', { gb: '', where: 'city', budget: '', intl: false, lock: 'no', lines: 1 });
  var P = jget('ea_mobplans', []);
  // ---------- 1. needs ----------
  var need = el('section', 'card'); root.appendChild(need);
  need.appendChild(el('h3', null, '1. What do you need?'));
  function row(lbl, ctl) { var p = el('p'), l = el('label', null, lbl); l.style.cssText = 'display:block;font-weight:700'; p.appendChild(l); p.appendChild(ctl); ctl.setAttribute('aria-label', lbl); need.appendChild(p); return ctl; }
  var gb = el('input'); gb.type = 'number'; gb.min = 0; gb.value = N.gb; gb.placeholder = 'For example 30'; row('Data you need each month (GB)', gb);
  var est = el('p', 'mut'); var ea = el('a', null, 'Not sure? Work it out here'); ea.href = 'phone-internet-directory-australia.html#t-data-s'; est.appendChild(ea); need.appendChild(est);
  var wh = el('select'); [['city', 'In a big city or town'], ['regional', 'In a regional area'], ['remote', 'Remote, or I travel a lot outside cities']].forEach(function (x) { wh.appendChild(new Option(x[1], x[0])); }); wh.value = N.where; row('Where do you use your phone most?', wh);
  var bd = el('input'); bd.type = 'number'; bd.min = 0; bd.value = N.budget; bd.placeholder = 'For example 30'; row('Most you want to pay a month ($)', bd);
  var lk = el('select'); [['no', 'No lock-in (prepaid or month to month)'], ['ok', 'A contract is fine if it is cheaper']].forEach(function (x) { lk.appendChild(new Option(x[1], x[0])); }); lk.value = N.lock; row('Contract', lk);
  var il = el('label'), ic = el('input'); ic.type = 'checkbox'; ic.checked = N.intl; il.appendChild(ic); il.appendChild(d.createTextNode(' I call family overseas (for example Bangladesh, Pakistan or India)')); need.appendChild(el('p')).appendChild(il);
  var advice = el('div'); need.appendChild(advice);
  function saveN() { N = { gb: gb.value, where: wh.value, budget: bd.value, intl: ic.checked, lock: lk.value }; jset('ea_mobneed', N); tips(); draw(); }
  [gb, wh, bd, lk, ic].forEach(function (x) { x.onchange = x.oninput = saveN; });
  function tips() {
    advice.textContent = ''; var t = [];
    t.push(N.where === 'city' ? 'Network: in cities all three networks (Telstra, Optus, Vodafone) usually work well, so a cheaper smaller provider on any of them is a good bet. Check the coverage map for your street.' : N.where === 'regional' ? 'Network: in regional areas Telstra or Optus networks are usually safer than Vodafone. Check the coverage map for the towns you visit.' : 'Network: for remote areas and travel, the full Telstra network has the widest reach. Most smaller Telstra-network providers use a smaller part of it, so check coverage carefully.');
    t.push('Smaller providers use the same networks as the big three and are often much cheaper for the same coverage. You can keep your number when you switch.');
    t.push('SIM-only plans are much cheaper than plans with a phone. Keep your phone, or buy one outright.');
    if (+N.gb) t.push('Look for about ' + Math.ceil(+N.gb * 1.2) + ' GB a month: a little spare means no surprise top-ups. Data banking (unused data rolls over) is a bonus.');
    if (N.intl) t.push('Many plans include unlimited calls to some countries. Check that your country is on the list, or look at providers that focus on international calls.');
    t.push('Long-expiry prepaid (for example 365 days paid at once) often works out cheapest per month if you can pay up front.');
    t.push('28-day plans cost 13 payments a year, not 12. We convert them for you below.');
    var ul = el('ul'); t.forEach(function (x) { ul.appendChild(el('li', null, x)); }); advice.appendChild(el('b', null, 'Suggestions for you')); advice.appendChild(ul);
  }
  tips();
  // ---------- 2. live search ----------
  var live = el('section', 'card'); root.appendChild(live);
  live.appendChild(el('h3', null, '2. See today\'s plans'));
  live.appendChild(el('p', null, 'These independent comparison sites list current plans from many providers and update them often. Filter by your data and network, then add the best two or three plans to your comparison below.'));
  var lu = el('div', 'acts');
  [['https://www.whistleout.com.au/MobilePhones', 'WhistleOut'], ['https://www.canstarblue.com.au/phone/', 'Canstar Blue'], ['https://www.finder.com.au/mobile-plans/compare-sim-only', 'Finder']].forEach(function (x) { var a = el('a', 'btn', x[1] + ' ↗'); a.href = x[0]; a.target = '_blank'; a.rel = 'noopener'; lu.appendChild(a); });
  live.appendChild(lu);
  live.appendChild(el('p', 'mut', 'Comparison sites may earn money from some providers and may not list every plan. Always read the provider\'s Critical Information Summary before you sign up.'));
  // ---------- 3. compare ----------
  var cmp = el('section', 'card'); root.appendChild(cmp);
  function draw() {
    cmp.textContent = ''; cmp.appendChild(el('h3', null, '3. Compare plans and see your saving'));
    cmp.appendChild(el('p', 'mut', 'Add your current plan first, then the plans you found.'));
    var f = el('form'), fs = {};
    [['who', 'Provider and plan name', 'text'], ['net', 'Network', 'sel'], ['price', 'Price $', 'number'], ['per', 'Every', 'per'], ['data', 'Data GB', 'number'], ['lock', 'Lock-in contract?', 'lock'], ['intl', 'International calls included?', 'yn']].forEach(function (x) {
      var c;
      if (x[2] === 'sel') { c = el('select'); ['Telstra', 'Optus', 'Vodafone', 'Not sure'].forEach(function (n) { c.appendChild(new Option(n, n)); }); }
      else if (x[2] === 'per') { c = el('select'); [['month', 'Month'], ['28', '28 days'], ['30', '30 days'], ['365', '365 days']].forEach(function (n) { c.appendChild(new Option(n[1], n[0])); }); }
      else if (x[2] === 'lock') { c = el('select'); [['no', 'No lock-in'], ['yes', 'Contract']].forEach(function (n) { c.appendChild(new Option(n[1], n[0])); }); }
      else if (x[2] === 'yn') { c = el('select'); [['no', 'No'], ['yes', 'Yes']].forEach(function (n) { c.appendChild(new Option(n[1], n[0])); }); }
      else { c = el('input'); c.type = x[2]; if (x[2] === 'number') c.step = 'any'; }
      c.setAttribute('aria-label', x[1]); c.placeholder = x[1]; c.style.cssText = 'min-height:44px;margin:3px 6px 3px 0;flex:1 1 140px'; fs[x[0]] = c;
    });
    var r1 = el('div', 'hrow'), r2 = el('div', 'hrow'), r3 = el('div', 'hrow'); r1.appendChild(fs.who); r1.appendChild(fs.net); r2.appendChild(fs.price); r2.appendChild(fs.per); r2.appendChild(fs.data); r3.appendChild(fs.lock); r3.appendChild(fs.intl);
    var cur = el('label'), cc = el('input'); cc.type = 'checkbox'; cc.checked = !P.some(function (x) { return x.cur; }); cur.appendChild(cc); cur.appendChild(d.createTextNode(' This is my current plan'));
    var b = el('button', 'btn', 'Add plan'); b.type = 'submit'; [r1, r2, r3, cur, b].forEach(function (x) { f.appendChild(x); });
    f.onsubmit = function (e) { e.preventDefault(); if (!fs.who.value.trim() || !(+fs.price.value > 0)) return; if (cc.checked) P.forEach(function (x) { x.cur = false; }); P.push({ who: fs.who.value.trim().slice(0, 60), net: fs.net.value, price: +fs.price.value, per: fs.per.value, data: +fs.data.value || 0, lock: fs.lock.value, intl: fs.intl.value, cur: cc.checked }); jset('ea_mobplans', P); draw(); };
    cmp.appendChild(f);
    if (!P.length) return;
    function monthly(x) { return x.per === 'month' ? x.price : x.price * 365 / 12 / (+x.per); }
    var needGB = +N.gb || 0, budget = +N.budget || 0, current = P.filter(function (x) { return x.cur; })[0];
    var scored = P.map(function (x, k) {
      var m = monthly(x), s = 100, why = [];
      if (needGB && x.data && x.data < needGB) { s -= 35; why.push('less data than you need'); }
      if (budget && m > budget) { s -= 25; why.push('over your budget'); }
      if (N.lock === 'no' && x.lock === 'yes') { s -= 20; why.push('has a lock-in contract'); }
      if (N.where === 'remote' && x.net !== 'Telstra') { s -= 25; why.push('may not suit remote areas'); } else if (N.where === 'regional' && x.net === 'Vodafone') { s -= 15; why.push('weaker regional coverage'); }
      if (N.intl && x.intl !== 'yes') { s -= 10; why.push('no international calls included'); }
      return { x: x, k: k, m: m, s: s, why: why };
    });
    var cheapestFit = scored.filter(function (z) { return z.s >= 75; }).sort(function (a, b) { return a.m - b.m; })[0];
    scored.sort(function (a, b) { return (b.s - a.s) || (a.m - b.m); });
    var wrap = el('div'); wrap.style.overflowX = 'auto'; var t = el('table', 'rates'), th = el('tr');
    ['Plan', 'Network', 'Per month', 'Data', 'Fit', ''].forEach(function (h) { th.appendChild(el('th', null, h)); }); var thead = el('thead'); thead.appendChild(th); t.appendChild(thead); var tb = el('tbody');
    scored.forEach(function (z) {
      var tr = el('tr'); tr.appendChild(el('td', null, z.x.who + (z.x.cur ? ' (current)' : '') + (cheapestFit && z === cheapestFit ? ' ★ best pick' : ''))); tr.appendChild(el('td', null, z.x.net)); tr.appendChild(el('td', null, money(z.m))); tr.appendChild(el('td', null, z.x.data ? z.x.data + ' GB' : '?'));
      tr.appendChild(el('td', null, z.s >= 75 ? 'Good' : z.s >= 50 ? 'OK' : 'Poor')); var td = el('td'), rm = el('button', 'chip', 'Remove'); rm.type = 'button'; rm.onclick = function () { P.splice(z.k, 1); jset('ea_mobplans', P); draw(); }; td.appendChild(rm); tr.appendChild(td);
      tb.appendChild(tr); if (z.why.length) { var w = el('tr'), wd = el('td', 'mut', 'Watch out: ' + z.why.join(', ')); wd.colSpan = 6; w.appendChild(wd); tb.appendChild(w); }
    });
    t.appendChild(tb); wrap.appendChild(t); cmp.appendChild(wrap);
    if (cheapestFit) {
      var msg = 'Best pick for you: ' + cheapestFit.x.who + ' at about ' + money(cheapestFit.m) + ' a month.';
      if (current && current !== cheapestFit.x && monthly(current) > cheapestFit.m) msg += ' Switching could save about ' + money((monthly(current) - cheapestFit.m) * 12) + ' a year.';
      cmp.appendChild(el('p', 'dok', msg));
    } else cmp.appendChild(el('p', 'note', 'None of these plans fits all your needs yet. Try plans with more data, no lock-in or a different network.'));
    var clr = el('button', 'btn', 'Start again'); clr.type = 'button'; clr.onclick = function () { P = []; jset('ea_mobplans', P); draw(); }; cmp.appendChild(clr);
  }
  draw();
})();
