/* Everyday Australia: small in-page tools for many sections. Each runs only if its box is on the page. Saved on this device only. */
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
  function ics(name, evs) {
    var stamp = ld().replace(/-/g, '') + 'T000000Z', body = evs.map(function (e, i) { return ['BEGIN:VEVENT', 'UID:ea-' + name + '-' + i + '-' + Date.now() + '@everydayaustralia', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + e.date.replace(/-/g, ''), e.rule ? 'RRULE:' + e.rule : '', 'SUMMARY:' + e.title.replace(/[,;\\\n]/g, ' '), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'TRIGGER:-P' + (e.before || 1) + 'D', 'END:VALARM', 'END:VEVENT'].filter(Boolean).join('\r\n'); }).join('\r\n');
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob(['BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Everyday Australia//EN\r\n' + body + '\r\nEND:VCALENDAR\r\n'], { type: 'text/calendar' })); a.download = name + '.ics'; d.body.appendChild(a); a.click(); a.remove();
  }
  // ---------- Renewals tracker (government, insurance) ----------
  function renewals(box, key, presets, intro) {
    function draw() {
      box.textContent = ''; var L = jget(key, []), today = ld();
      box.appendChild(el('p', null, intro));
      var f = el('form', 'hrow'), n = el('select'), other = input('Or type your own', 'text', 'Name'), dt = input('', 'date', 'Expiry or renewal date'), b = el('button', 'btn', 'Add'); b.type = 'submit';
      n.setAttribute('aria-label', 'What'); presets.forEach(function (p) { n.appendChild(new Option(p, p)); });
      [n, other, dt, b].forEach(function (x) { f.appendChild(x); });
      f.onsubmit = function (e) { e.preventDefault(); var nm = (other.value.trim() || n.value).slice(0, 60); if (!dt.value) { dt.focus(); return; } L.push({ n: nm, d: dt.value }); L.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); jset(key, L); draw(); };
      box.appendChild(f);
      L.forEach(function (x, k) {
        var days = Math.round((new Date(x.d + 'T12:00:00') - new Date(today + 'T12:00:00')) / 864e5);
        var r = el('div', 'card'); r.appendChild(el('b', null, x.n)); r.appendChild(el('p', days < 0 ? 'note' : days <= 30 ? 'dwhen on' : 'mut', x.d + ' · ' + (days < 0 ? 'expired ' + (-days) + ' days ago' : days === 0 ? 'today' : 'in ' + days + ' days')));
        var rm = el('button', 'chip', 'Remove'); rm.type = 'button'; rm.onclick = function () { L.splice(k, 1); jset(key, L); draw(); }; r.appendChild(rm); box.appendChild(r);
      });
      if (L.length) { var c = el('button', 'btn', 'Add reminders to my calendar'); c.type = 'button'; c.onclick = function () { ics(key, L.map(function (x) { return { date: x.d, title: x.n + ' renewal due', before: 30 }; })); }; box.appendChild(c); box.appendChild(el('p', 'mut', 'Your calendar reminds you 30 days before each date.')); }
    }
    draw();
  }
  var g = $('t-renew'); if (g) renewals(g, 'ea_renew', ['Driver licence', 'Car registration', 'Passport', 'Medicare card', 'Working With Children Check', 'Lease end', 'Health care card review', 'Other'], 'Add the things that expire, and see what is coming up. Never type card or document numbers here: just the name and date.');
  var ins = $('t-insrenew'); if (ins) renewals(ins, 'ea_insrenew', ['Car insurance', 'Home and contents', 'Renters contents', 'Health insurance', 'Travel insurance', 'Life insurance', 'Other'], 'Add your policies and renewal dates. A month before renewal, get two or three new quotes: loyalty is often not rewarded.');
  // ---------- Bills calendar + debt planner (money) ----------
  var bm = $('t-money');
  if (bm) {
    var tabs = el('div', 'mktabs'), pb = el('div'), pd = el('div'); bm.appendChild(tabs); bm.appendChild(pb); bm.appendChild(pd); pd.hidden = true;
    [['Bills calendar', pb], ['Pay off debts', pd]].forEach(function (t, i) { var b = el('button', 'mktab', t[0]); b.type = 'button'; b.setAttribute('aria-selected', String(!i)); b.onclick = function () { [].forEach.call(tabs.children, function (x) { x.setAttribute('aria-selected', String(x === b)); }); pb.hidden = t[1] !== pb; pd.hidden = t[1] !== pd; }; tabs.appendChild(b); });
    var FREQ = { w: ['Weekly', 52], f: ['Fortnightly', 26], m: ['Monthly', 12], q: ['Quarterly', 4], y: ['Yearly', 1] };
    (function bills() {
      pb.textContent = ''; var B = jget('ea_bills', []);
      var f = el('form', 'card'), n = input('Bill, for example Electricity'), a = input('Amount $', 'number'), fq = el('select'), dt = input('', 'date', 'Next due date'), b = el('button', 'btn', 'Add bill'); a.step = '0.01'; fq.setAttribute('aria-label', 'How often'); Object.keys(FREQ).forEach(function (k) { fq.appendChild(new Option(FREQ[k][0], k)); }); fq.value = 'm'; b.type = 'submit';
      var r1 = el('div', 'hrow'), r2 = el('div', 'hrow'); r1.appendChild(n); r1.appendChild(a); r2.appendChild(fq); r2.appendChild(dt); f.appendChild(r1); f.appendChild(r2); f.appendChild(b);
      f.onsubmit = function (e) { e.preventDefault(); if (!n.value.trim() || !(+a.value > 0) || !dt.value) return; B.push({ n: n.value.trim().slice(0, 50), a: +a.value, f: fq.value, d: dt.value }); jset('ea_bills', B); bills(); };
      pb.appendChild(f);
      var yr = B.reduce(function (s, x) { return s + x.a * FREQ[x.f][1]; }, 0);
      if (B.length) pb.appendChild(el('p', 'lead2', 'Your bills: about ' + money(yr / 12) + ' a month, ' + money(yr / 52) + ' a week. Put aside ' + money(yr / 26) + ' each fortnight to cover them.'));
      B.forEach(function (x, k) { var c = el('div', 'card'); c.appendChild(el('b', null, x.n + ' · ' + money(x.a) + ' ' + FREQ[x.f][0].toLowerCase())); c.appendChild(el('p', 'mut', 'Next due ' + x.d)); var rm = el('button', 'chip', 'Remove'); rm.type = 'button'; rm.onclick = function () { B.splice(k, 1); jset('ea_bills', B); bills(); }; c.appendChild(rm); pb.appendChild(c); });
      if (B.length) { var c = el('button', 'btn', 'Add bill reminders to my calendar'); c.type = 'button'; c.onclick = function () { ics('bills', B.map(function (x) { return { date: x.d, title: x.n + ' due ' + money(x.a), before: 3, rule: { w: 'FREQ=WEEKLY', f: 'FREQ=WEEKLY;INTERVAL=2', m: 'FREQ=MONTHLY', q: 'FREQ=MONTHLY;INTERVAL=3', y: 'FREQ=YEARLY' }[x.f] }; })); }; pb.appendChild(c); }
      pb.appendChild(el('p', 'mut', 'Struggling to pay? Call your provider and ask for a hardship plan, or the free National Debt Helpline on 1800 007 007.'));
    })();
    (function debts() {
      pd.textContent = ''; var D = jget('ea_debts', []);
      pd.appendChild(el('p', null, 'List what you owe now. We show the order to pay them off and roughly when you will be debt free. Tip: avoid taking on new interest-based debt.'));
      var f = el('form', 'card'), n = input('Debt, for example Credit card'), bal = input('Balance owing $', 'number'), rate = input('Interest or fee % a year (0 if none)', 'number'), min = input('Minimum payment a month $', 'number'), b = el('button', 'btn', 'Add debt'); b.type = 'submit'; rate.step = '0.01';
      [n, bal, rate, min].forEach(function (x) { x.style.cssText = 'width:100%;margin:3px 0'; f.appendChild(x); }); f.appendChild(b);
      f.onsubmit = function (e) { e.preventDefault(); if (!n.value.trim() || !(+bal.value > 0) || !(+min.value > 0)) return; D.push({ n: n.value.trim().slice(0, 50), b: +bal.value, r: Math.max(0, +rate.value || 0), m: +min.value }); jset('ea_debts', D); debts(); };
      pd.appendChild(f);
      if (!D.length) return;
      var ex = input('Extra you can pay each month $', 'number'); ex.value = jget('ea_debtx', ''); var how = el('select'); how.setAttribute('aria-label', 'Method'); how.appendChild(new Option('Smallest balance first (quick wins)', 'snow')); how.appendChild(new Option('Highest interest first (saves the most)', 'aval'));
      var row = el('div', 'hrow'); row.appendChild(ex); row.appendChild(how); pd.appendChild(row); var out = el('div'); pd.appendChild(out);
      D.forEach(function (x, k) { var c = el('div', 'card'); c.appendChild(el('b', null, x.n + ' · ' + money(x.b))); c.appendChild(el('p', 'mut', (x.r ? x.r + '% a year · ' : 'no interest · ') + money(x.m) + ' a month minimum')); var rm = el('button', 'chip', 'Remove'); rm.type = 'button'; rm.onclick = function () { D.splice(k, 1); jset('ea_debts', D); debts(); }; c.appendChild(rm); pd.appendChild(c); });
      function sim() {
        jset('ea_debtx', ex.value); var extra = Math.max(0, +ex.value || 0), L = D.map(function (x) { return { n: x.n, b: x.b, r: x.r / 1200, m: x.m }; });
        var order = L.slice().sort(how.value === 'snow' ? function (a, b) { return a.b - b.b; } : function (a, b) { return b.r - a.r; }), mth = 0, paid = [], cost = 0;
        while (L.some(function (x) { return x.b > 0.005; }) && mth < 600) {
          mth++; var pool = extra;
          L.forEach(function (x) { if (x.b <= 0) { pool += x.m; return; } var i = x.b * x.r; cost += i; x.b += i; var p = Math.min(x.m, x.b); x.b -= p; pool += x.m - p; });
          order.forEach(function (x) { if (x.b > 0 && pool > 0) { var p = Math.min(pool, x.b); x.b -= p; pool -= p; } if (x.b <= 0.005 && paid.indexOf(x.n) < 0) { x.b = 0; paid.push(x.n); } });
        }
        out.textContent = '';
        if (mth >= 600) { out.appendChild(el('p', 'note', 'At these payments the debts may never be paid off. Talk to the free National Debt Helpline on 1800 007 007.')); return; }
        var when = new Date(); when.setMonth(when.getMonth() + mth);
        out.appendChild(el('p', 'lead2', 'Debt free in about ' + mth + ' months (' + when.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' }) + ').'));
        out.appendChild(el('p', null, 'Pay off in this order: ' + paid.join(', then ') + '.'));
        if (cost > 0) out.appendChild(el('p', 'mut', 'Interest and fees along the way: about ' + money(cost) + '. This is an estimate.'));
      }
      ex.oninput = sim; how.onchange = sim; sim();
    })();
  }
  // ---------- Phone data estimator ----------
  var ph = $('t-data');
  if (ph) {
    var U = [['Social media and browsing', 'hours a day', 0.15], ['Watching videos (standard quality)', 'hours a day', 0.7], ['Video calls (WhatsApp, Zoom)', 'hours a day', 0.5], ['Music streaming', 'hours a day', 0.07], ['Maps and navigation', 'hours a day', 0.01]], ins2 = [];
    ph.appendChild(el('p', null, 'How do you use your phone away from Wi-Fi? We estimate how much mobile data you need each month.'));
    U.forEach(function (u) { var r = el('div', 'hrow'), l = el('label', null, u[0]), i = input('0', 'number', u[0] + ' ' + u[1]); i.step = '0.5'; i.min = 0; l.style.cssText = 'flex:1 1 200px;align-self:center'; i.style.maxWidth = '110px'; r.appendChild(l); r.appendChild(i); r.appendChild(el('span', 'mut', u[1])); ph.appendChild(r); ins2.push(i); });
    var o = el('p', 'lead2'); ph.appendChild(o);
    function est() { var gb = 0; U.forEach(function (u, k) { gb += (+ins2[k].value || 0) * u[2] * 30; }); o.textContent = gb ? 'About ' + Math.ceil(gb) + ' GB a month. A plan with ' + (gb < 10 ? '10 to 20' : gb < 30 ? '30 to 50' : gb < 60 ? '60 to 100' : '100 or more') + ' GB should suit you, with some spare.' : ''; }
    ins2.forEach(function (i) { i.oninput = est; });
    ph.appendChild(el('p', 'mut', 'Rough guide only: real use depends on apps and video quality. Check your current usage in your phone settings or your provider app.'));
  }
  // ---------- Energy meter tracker ----------
  var mt = $('t-meter');
  if (mt) (function meter() {
    mt.textContent = ''; var M = jget('ea_meter', { price: '', reads: [] });
    mt.appendChild(el('p', null, 'Read your electricity meter every week or so. We show how much power you use a day and what it costs, so a big bill is never a surprise.'));
    var f = el('form', 'hrow'), dt = input('', 'date', 'Reading date'), kwh = input('Meter reading kWh', 'number'), pr = input('Price c/kWh', 'number', 'Price in cents per kWh'), b = el('button', 'btn', 'Add reading'); dt.value = ld(); pr.value = M.price; b.type = 'submit'; [dt, kwh, pr, b].forEach(function (x) { f.appendChild(x); });
    f.onsubmit = function (e) { e.preventDefault(); if (!(+kwh.value > 0)) return; M.price = pr.value; M.reads.push({ d: dt.value, k: +kwh.value }); M.reads.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); jset('ea_meter', M); meter(); };
    mt.appendChild(f);
    var R = M.reads;
    for (var i = R.length - 1; i > 0 && i > R.length - 6; i--) { var days = (new Date(R[i].d) - new Date(R[i - 1].d)) / 864e5; if (days <= 0) continue; var use = (R[i].k - R[i - 1].k) / days; mt.appendChild(el('p', i === R.length - 1 ? 'lead2' : 'mut', R[i - 1].d + ' to ' + R[i].d + ': ' + use.toFixed(1) + ' kWh a day' + (+M.price ? ', about ' + money(use * M.price / 100) + ' a day before supply charges' : ''))); }
    if (R.length === 1) mt.appendChild(el('p', 'mut', 'Add another reading in a few days to see your daily use.'));
    if (R.length) { var c = el('button', 'chip', 'Clear readings'); c.type = 'button'; c.onclick = function () { M.reads = []; jset('ea_meter', M); meter(); }; mt.appendChild(c); }
  })();
  // ---------- Commute cost ----------
  var cm = $('t-commute');
  if (cm) {
    cm.appendChild(el('p', null, 'Compare what your trip to work or study costs by car and by public transport each week.'));
    var F = [['km', 'Return trip distance (km)'], ['days', 'Days a week'], ['lp', 'Car fuel use (L/100 km)'], ['fuel', 'Fuel price ($ a litre)'], ['park', 'Parking and tolls a day ($)'], ['pt', 'Public transport fare a day ($)']], V = jget('ea_commute', { km: 30, days: 5, lp: 8, fuel: 2, park: 0, pt: 8 }), I = {};
    F.forEach(function (x) { var r = el('div', 'hrow'), l = el('label', null, x[1]), i = input('', 'number', x[1]); i.step = 'any'; i.value = V[x[0]]; l.style.cssText = 'flex:1 1 200px;align-self:center'; i.style.maxWidth = '120px'; r.appendChild(l); r.appendChild(i); cm.appendChild(r); I[x[0]] = i; i.oninput = calc; });
    var out = el('p', 'lead2'); cm.appendChild(out);
    function calc() { Object.keys(I).forEach(function (k) { V[k] = +I[k].value || 0; }); jset('ea_commute', V); var car = V.days * (V.km * V.lp / 100 * V.fuel + V.park), pt = V.days * V.pt; out.textContent = 'Car: ' + money(car) + ' a week (fuel and parking only). Public transport: ' + money(pt) + ' a week. ' + (car > pt ? 'Public transport saves about ' + money((car - pt) * 48) + ' a year.' : car < pt ? 'Driving costs less in fuel, but remember servicing, tyres and wear.' : ''); }
    calc(); cm.appendChild(el('p', 'mut', 'Fares change and many networks have daily or weekly caps. Check your state transport website for your exact fare.'));
  }
  // ---------- Prayer times today ----------
  var pt = $('t-prayer');
  if (pt) {
    var C = [['Sydney', -33.87, 151.21, 'Australia/Sydney'], ['Melbourne', -37.81, 144.96, 'Australia/Melbourne'], ['Brisbane', -27.47, 153.03, 'Australia/Brisbane'], ['Perth', -31.95, 115.86, 'Australia/Perth'], ['Adelaide', -34.93, 138.6, 'Australia/Adelaide'], ['Canberra', -35.28, 149.13, 'Australia/Sydney'], ['Hobart', -42.88, 147.33, 'Australia/Hobart'], ['Darwin', -12.46, 130.84, 'Australia/Darwin'], ['Gold Coast', -28.02, 153.4, 'Australia/Brisbane'], ['Newcastle', -32.93, 151.78, 'Australia/Sydney'], ['Wollongong', -34.42, 150.89, 'Australia/Sydney']], R = Math.PI / 180;
    var s = el('select'); s.setAttribute('aria-label', 'City'); C.forEach(function (c, i) { s.appendChild(new Option(c[0], i)); }); s.value = jget('ea_prcity', '0') || '0';
    var a = el('select'); a.setAttribute('aria-label', 'Asr method'); a.appendChild(new Option('Asr: standard', '1')); a.appendChild(new Option('Asr: Hanafi', '2'));
    var r = el('div', 'hrow'); r.appendChild(s); r.appendChild(a); pt.appendChild(r); var o2 = el('div'); pt.appendChild(o2);
    function times() {
      var c = C[+s.value] || C[0], n = new Date(), jd = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5 + 2440587.5, D = jd + 0.5 - c[2] / 360 - 2451545;
      var gg = (357.529 + 0.98560028 * D) * R, q = 280.459 + 0.98564736 * D, L = (q + 1.915 * Math.sin(gg) + 0.02 * Math.sin(2 * gg)) * R, e = (23.439 - 0.00000036 * D) * R;
      var RA = ((Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / R / 15) % 24 + 24) % 24, eq = q / 15 - RA; eq -= 24 * Math.round(eq / 24); var dec = Math.asin(Math.sin(e) * Math.sin(L)), noon = 12 - c[2] / 15 - eq, la = c[1] * R;
      function T(dep) { var x = (-Math.sin(dep * R) - Math.sin(dec) * Math.sin(la)) / (Math.cos(dec) * Math.cos(la)); return Math.acos(Math.max(-1, Math.min(1, x))) / R / 15; }
      var asr = Math.atan(1 / (+a.value + Math.tan(Math.abs(la - dec)))) / R, H = [['Fajr', noon - T(18)], ['Sunrise', noon - T(0.833)], ['Dhuhr', noon + 2 / 60], ['Asr', noon + T(-asr)], ['Maghrib', noon + T(0.833) + 1 / 60], ['Isha', noon + T(17)]];
      o2.textContent = ''; var ul = el('ul', 'dmenu'), base = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()), next = null;
      H.forEach(function (h) { var t = new Date(base + h[1] * 3600e3), li = el('li'); li.appendChild(el('span', null, h[0])); li.appendChild(el('b', null, t.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: c[3] }))); if (!next && h[0] !== 'Sunrise' && t > n) { next = h[0]; li.className = 'dok'; } ul.appendChild(li); });
      o2.appendChild(ul); if (next) o2.appendChild(el('p', 'mut', 'Next: ' + next + '.'));
      try { localStorage.setItem('ea_prcity', JSON.stringify(s.value)); } catch (x) { }
    }
    s.onchange = a.onchange = times; times();
    pt.appendChild(el('p', 'mut', 'Estimated with the Muslim World League method. Follow your local mosque timetable.'));
  }
  // ---------- Legal: where do I go? ----------
  var lg = $('t-legal');
  if (lg) {
    var Q = [['My employer underpaid me or sacked me', 'Fair Work Ombudsman for pay. For unfair dismissal, apply to the Fair Work Commission quickly: the time limit is short.', 'national-employment-standards-leave.html'], ['A problem with my landlord, bond or repairs', 'Your state fair trading or tenancy service first, then your state tribunal (for example NCAT in NSW or VCAT in Victoria).', 'renting-in-nsw-rules.html'], ['A faulty product or a refund refused', 'Contact the business in writing, then your state fair trading office. Small claims go to your state tribunal or local court.', 'consumer-rights-refunds-australia.html'], ['Separation, children or property after a break-up', 'Family Relationship Advice Line and Legal Aid. Family law cases go to the Federal Circuit and Family Court.', 'separation-divorce-family-law-help.html'], ['A fine or I have to go to court', 'Legal Aid in your state can give free advice. Ask about payment plans or reviews for fines.', 'nsw-unpaid-tolls-fines.html'], ['Discrimination or harassment', 'The Australian Human Rights Commission or your state anti-discrimination body.', 'legal-help-directory-australia.html'], ['I was scammed or hacked', 'Your bank first, then ReportCyber and Scamwatch. IDCARE gives free help on 1800 595 160.', 'scam-checker.html'], ['A will, power of attorney or someone has died', 'Your state public trustee or a lawyer. Legal Aid can point you to free help.', 'wills-death-divorce-life-events.html']];
    var s2 = el('select'); s2.setAttribute('aria-label', 'What is your problem?'); s2.appendChild(new Option('Choose your problem', '')); Q.forEach(function (q, i) { s2.appendChild(new Option(q[0], i)); }); lg.appendChild(s2); var o3 = el('div'); lg.appendChild(o3);
    s2.onchange = function () { o3.textContent = ''; var q = Q[+s2.value]; if (!q || s2.value === '') return; o3.appendChild(el('p', 'lead2', q[1])); var a2 = el('a', 'btn', 'Read our guide'); a2.href = q[2]; o3.appendChild(a2); o3.appendChild(el('p', 'mut', 'General information, not legal advice. For free legal advice, contact Legal Aid in your state.')); };
  }
  // ---------- Study planner ----------
  var sp = $('t-study');
  if (sp) (function plan() {
    sp.textContent = ''; var S = jget('ea_study', []), DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    sp.appendChild(el('p', null, 'Plan your study week: add a subject, the day and how long. Short, regular sessions work better than cramming.'));
    var f = el('form', 'hrow'), n = input('Subject or task'), dy = el('select'), mn = input('Minutes', 'number'), b = el('button', 'btn', 'Add'); dy.setAttribute('aria-label', 'Day'); DAYS.forEach(function (x, i) { dy.appendChild(new Option(x, i)); }); mn.value = 30; b.type = 'submit'; [n, dy, mn, b].forEach(function (x) { f.appendChild(x); });
    f.onsubmit = function (e) { e.preventDefault(); if (!n.value.trim()) return; S.push({ n: n.value.trim().slice(0, 50), d: +dy.value, m: Math.max(5, Math.min(300, +mn.value || 30)), done: false }); jset('ea_study', S); plan(); };
    sp.appendChild(f);
    var tot = 0; DAYS.forEach(function (dn, i) { var items = S.map(function (x, k) { return [x, k]; }).filter(function (p) { return p[0].d === i; }); if (!items.length) return; var c = el('div', 'card'); c.appendChild(el('b', null, dn)); items.forEach(function (p) { var x = p[0], l = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = x.done; cb.onchange = function () { S[p[1]].done = cb.checked; jset('ea_study', S); }; l.appendChild(cb); l.appendChild(d.createTextNode(' ' + x.n + ' · ' + x.m + ' min ')); var rm = el('button', 'chip', 'Remove'); rm.type = 'button'; rm.onclick = function () { S.splice(p[1], 1); jset('ea_study', S); plan(); }; var row = el('p'); row.appendChild(l); row.appendChild(rm); c.appendChild(row); tot += x.m; }); sp.appendChild(c); });
    if (S.length) { sp.appendChild(el('p', 'lead2', 'Total: ' + Math.floor(tot / 60) + ' h ' + (tot % 60) + ' min this week.')); var rs = el('button', 'btn', 'Untick all for a new week'); rs.type = 'button'; rs.onclick = function () { S.forEach(function (x) { x.done = false; }); jset('ea_study', S); plan(); }; sp.appendChild(rs); }
  })();
})();
