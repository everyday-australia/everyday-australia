window.EA_MY={"who": [{"id": "baby", "links": [["Step by step: having a baby", "step-by-step.html#baby"], ["Family payments and parental leave", "family-payments-parental-leave-australia.html"], ["Child Care Subsidy", "child-care-subsidy-3-day-guarantee.html"], ["Vaccines for children", "immunisation-vaccines-children-australia.html"], ["Before school: child care and preschool", "education.html#early"], ["Kids zone: learning games", "kids.html"]]}, {"id": "school", "links": [["Kids zone: learning games", "kids.html"], ["Starting school step by step", "step-by-step.html#school"], ["Primary school", "education.html#primary"], ["High school and leaving age", "education.html#high"], ["Finishing school and the ATAR", "education.html#senior"]]}, {"id": "student", "links": [["TAFE and apprenticeships", "education.html#vet"], ["University", "education.html#uni"], ["Paying for study and student payments", "education.html#pay"], ["Monthly budget calculator", "monthly-budget-calculator.html"]]}, {"id": "intl", "links": [["International students", "education.html#intl"], ["Minimum wage", "minimum-wage-australia-2026.html"], ["Renting in Australia", "renting-in-australia-find-apply.html"], ["Banking and payments", "banking-payments-australia.html"]]}, {"id": "work", "links": [["Minimum wage", "minimum-wage-australia-2026.html"], ["Leave and work rights", "national-employment-standards-leave.html"], ["Super and payday super", "superannuation-guarantee-payday-super.html"], ["Income tax calculator", "income-tax-calculator-australia.html"], ["Doing your tax return", "lodge-tax-return-mytax-help.html"]]}, {"id": "jobseek", "links": [["Losing your job: step by step", "step-by-step.html#job"], ["Find jobs on every site", "find.html?type=jobs"], ["Industries in Australia", "industries.html"], ["Centrelink and myGov", "centrelink-mygov-getting-started.html"]]}, {"id": "business", "links": [["Starting a small business", "start-a-small-business-abn-gst.html"], ["Industries and licences", "industries.html"], ["Income tax calculator", "income-tax-calculator-australia.html"]]}, {"id": "newcomer", "links": [["New to Australia checklist", "checklists.html"], ["Medicare", "medicare-australia-guide.html"], ["Centrelink and myGov", "centrelink-mygov-getting-started.html"], ["Get a tax file number", "tax-file-number-tfn-how-to-apply.html"], ["Banking and payments", "banking-payments-australia.html"], ["Free English classes", "education.html#adult"], ["Passports, citizenship and voting", "passport-citizenship-voting-australia.html"]]}, {"id": "renting", "links": [["Renting in Australia", "renting-in-australia-find-apply.html"], ["Housing directory", "housing-directory-australia.html"], ["Electricity bill checker", "electricity-bill-checker.html"]]}, {"id": "home", "links": [["Islamic finance (no interest)", "islamic-finance-australia.html"], ["First home buyers in NSW", "nsw-first-home-buyer-stamp-duty.html"], ["Insurance types explained", "insurance-australia-types-explained.html"], ["Solar payback calculator", "solar-payback-calculator.html"]]}, {"id": "senior", "links": [["Age Pension and aged care", "age-pension-aged-care-ndis-carers.html"], ["PBS medicines and the Safety Net", "pbs-medicines-cost-safety-net.html"], ["Medicare", "medicare-australia-guide.html"], ["Emergency numbers", "emergency-numbers-australia.html"]]}, {"id": "care", "links": [["NDIS, carers and aged care", "age-pension-aged-care-ndis-carers.html"], ["Free help when life gets hard", "money-trouble-mental-health-family-help.html"], ["Extra support in education", "education.html#support"]]}, {"id": "car", "links": [["Buying a used car", "buying-a-used-car-rego-ppsr.html"], ["Trip fuel cost calculator", "trip-fuel-cost-calculator.html"], ["EV vs petrol calculator", "ev-vs-petrol-cost-calculator.html"]]}, {"id": "halal", "links": [["Halal food across Australia", "halal-food-australia.html"], ["Zakat calculator", "zakat-calculator-australia.html"], ["Islamic finance", "islamic-finance-australia.html"]]}], "states": {"nsw": ["New South Wales: official links", "your-state.html#st-nsw"], "vic": ["Living in Victoria", "living-in-victoria-guide.html"], "qld": ["Living in Queensland", "living-in-queensland-guide.html"], "wa": ["Living in Western Australia", "living-in-western-australia-guide.html"], "sa": ["Living in South Australia", "living-in-south-australia-guide.html"], "tas": ["Living in Tasmania", "living-in-tasmania-guide.html"], "act": ["Living in the ACT", "living-in-the-act-guide.html"], "nt": ["Living in the Northern Territory", "living-in-northern-territory-guide.html"]}, "base": [["Step by step: big life events", "step-by-step.html"], ["School and study", "education.html"], ["Emergency numbers", "emergency-numbers-australia.html"], ["Your state", "your-state.html"]]};
// "My page": personal settings and links for each visitor. Everything stays in this browser on this device.
// Nothing is sent to a server. window.EA_MY (rules and state guides) is added by build.py.
(function () {
  'use strict';
  var D = window.EA_MY || { who: [], states: {}, base: [] };
  var PK = 'ea_profile';
  var KEEP = /^(ea_|h2c$)/, SKIP = /^ea_(geo_|halal_)/; // backups skip map caches, which can be fetched again
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function json(k, d) { try { return JSON.parse(get(k, '')) || d; } catch (e) { return d; } }
  function el(t, attrs, kids) {
    var n = document.createElement(t);
    if (attrs) Object.keys(attrs).forEach(function (a) { if (a === 'text') n.textContent = attrs[a]; else n.setAttribute(a, attrs[a]); });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function profile() {
    var p = json(PK, {});
    return { who: Array.isArray(p.who) ? p.who.filter(function (x) { return typeof x === 'string'; }) : [], state: (get('ea_state', '') || '').toLowerCase(), where: get('ea_where', ''), age: p.age || '', gender: p.gender || '', likes: Array.isArray(p.likes) ? p.likes : [] };
  }
  // Links that match this person: their state guide, then links for each thing they ticked, without repeats.
  function picks(p) {
    var out = [], seen = {};
    function add(l) { if (l && !seen[l[1]]) { seen[l[1]] = 1; out.push(l); } }
    var minor = p.age === 'u13' || p.age === '13-17', ADULTP = /^(market|community|buying-selling|online-side-business|buy-now-pay-later)/;
    if (p.age === 'u13') add(['Kids zone: games and learning', 'kids.html']);
    (window.EA_LIKES || []).forEach(function (L) { if (p.likes.indexOf(L[0]) >= 0 && !(minor && L[3] === 'adult')) L[2].slice(0, 2).forEach(add); });
    if (D.states[p.state]) add(D.states[p.state]);
    D.who.forEach(function (w) { if (p.who.indexOf(w.id) >= 0) w.links.forEach(add); });
    if (out.length < 4) D.base.forEach(add);
    if (minor) out = out.filter(function (l) { return !ADULTP.test(l[1]); });
    return out.slice(0, 18);
  }
  function linkList(list) {
    return el('ul', { 'class': 'mylinks' }, list.map(function (l) { return el('li', null, [el('a', { href: l[1], text: l[0] })]); }));
  }
  function counts() {
    var saved = json('ea_saved', []), rem = json('ea_reminders', []), steps = json('ea_steps', {});
    var done = 0; Object.keys(steps).forEach(function (k) { if (steps[k]) done++; });
    return [[Array.isArray(saved) ? saved.length : 0, 'saved pages', 'index.html#saved'], [Array.isArray(rem) ? rem.length : 0, 'reminders', 'reminders.html'], [done, 'steps ticked', 'step-by-step.html']];
  }

  // ----- home page "For you" box -----
  var fy = document.getElementById('foryou');
  if (fy) {
    var p0 = profile();
    if (p0.who.length || p0.state || p0.likes.length) {
      fy.textContent = '';
      fy.appendChild(el('h2', { text: 'For you' }));
      fy.appendChild(linkList(picks(p0).slice(0, 8)));
      fy.appendChild(el('p', { 'class': 'mut' }, [el('a', { href: 'my.html', text: 'Change what you see' })]));
    } else {
      fy.textContent = '';
      fy.appendChild(el('h2', { text: 'Make this site yours' }));
      fy.appendChild(el('p', { text: 'Tell us your state and what is going on in your life, and we will show the guides that matter to you. It stays on this device only.' }));
      fy.appendChild(el('p', null, [el('a', { 'class': 'btn', href: 'my.html', text: 'Set up My Australia' })]));
    }
    fy.hidden = false;
  }

  // ----- My page -----
  var form = document.getElementById('myform');
  if (!form) return;
  var out = document.getElementById('myout'), stat = document.getElementById('mystat'), msg = document.getElementById('mymsg');
  function say(t, bad) { msg.textContent = t; msg.className = 'mymsg' + (bad ? ' bad' : ''); }
  (function addAbout() {
    var fs = el('fieldset', { id: 'about' }); fs.appendChild(el('legend', { text: 'About you (optional)' }));
    function radios(name, opts) { var r = el('div', { 'class': 'myrow' }); opts.forEach(function (o) { var i = el('input', { type: 'radio', name: name, value: o[0] }); r.appendChild(el('label', null, [i, document.createTextNode(' ' + o[1])])); }); return r; }
    fs.appendChild(el('p', { 'class': 'mut', text: 'Age group' })); fs.appendChild(radios('age', [['u13', 'Under 13'], ['13-17', '13 to 17'], ['18+', '18 or over']]));
    fs.appendChild(el('p', { 'class': 'mut', text: 'I am' })); fs.appendChild(radios('gender', [['boy', 'A boy or man'], ['girl', 'A girl or woman'], ['', 'Prefer not to say']]));
    fs.appendChild(el('p', { 'class': 'mut', text: 'Things I like (we suggest pages for these)' }));
    var lk = el('div', { 'class': 'mylikes' });
    (window.EA_LIKES || []).forEach(function (L) { var i = el('input', { type: 'checkbox', name: 'likes', value: L[0] }); var lb = el('label', { 'data-adult': L[3] ? '1' : '' }, [i, document.createTextNode(' ' + L[1])]); lk.appendChild(lb); });
    fs.appendChild(lk);
    fs.appendChild(el('p', { 'class': 'mut', id: 'mystart' }));
    form.insertBefore(fs, form.querySelector('button[type=submit]'));
    function minorNow() { var a = form.querySelector('input[name=age]:checked'); return a && a.value !== '18+'; }
    function showAdult() { var m = minorNow(); Array.prototype.forEach.call(lk.querySelectorAll('label[data-adult="1"]'), function (l) { l.hidden = m; if (m) l.querySelector('input').checked = false; }); }
    function starter() {
      var g = form.querySelector('input[name=gender]:checked'); g = g ? g.value : ''; if (!g) return;
      if (lk.querySelector('input:checked')) return;
      var key = g + (minorNow() ? '-minor' : '-adult'), start = (window.EA_LIKE_START || {})[key] || [];
      start.forEach(function (v) { var i = lk.querySelector('input[value="' + v + '"]'); if (i && !i.closest('label').hidden) i.checked = true; });
      if (start.length) document.getElementById('mystart').textContent = 'We ticked some popular picks to start. Change them to what you really like, then press Save.';
    }
    fs.addEventListener('change', function (e) { if (e.target.name === 'age') showAdult(); if (e.target.name === 'gender' || e.target.name === 'age') starter(); });
    var p = profile();
    Array.prototype.forEach.call(fs.querySelectorAll('input[name=age]'), function (i) { i.checked = i.value === p.age; });
    Array.prototype.forEach.call(fs.querySelectorAll('input[name=gender]'), function (i) { i.checked = p.gender ? i.value === p.gender : false; });
    Array.prototype.forEach.call(lk.querySelectorAll('input'), function (i) { i.checked = p.likes.indexOf(i.value) >= 0; });
    showAdult();
  })();
  function load() {
    var p = profile();
    form.elements.state.value = p.state || '';
    form.elements.where.value = p.where || '';
    Array.prototype.forEach.call(form.querySelectorAll('input[name=who]'), function (c) { c.checked = p.who.indexOf(c.value) >= 0; });
  }
  function render() {
    var p = profile();
    out.textContent = '';
    if (!p.who.length && !p.state && !p.likes.length) { out.appendChild(el('p', { 'class': 'mut', text: 'Choose your state and tick what applies, then press Save. Your links will show here.' })); }
    else { out.appendChild(el('h2', { text: 'Your links' })); out.appendChild(linkList(picks(p))); }
    stat.textContent = '';
    counts().forEach(function (c) { stat.appendChild(el('a', { 'class': 'mystat', href: c[2] }, [el('b', { text: String(c[0]) }), el('span', { text: c[1] })])); });
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var who = Array.prototype.map.call(form.querySelectorAll('input[name=who]:checked'), function (c) { return c.value; })
      .filter(function (v) { return D.who.some(function (w) { return w.id === v; }); });
    var st = form.elements.state.value; if (st && !D.states[st]) st = '';
    var where = String(form.elements.where.value || '').replace(/[^A-Za-z0-9 ,'-]/g, '').slice(0, 60);
    var ag = form.querySelector('input[name=age]:checked'), gd = form.querySelector('input[name=gender]:checked');
    var likes = Array.prototype.map.call(form.querySelectorAll('input[name=likes]:checked'), function (c) { return c.value; });
    var prev = json(PK, {}); prev.v = 1; prev.who = who; prev.age = ag ? ag.value : (prev.age || ''); prev.gender = gd ? gd.value : ''; prev.likes = likes;
    var ok = set(PK, JSON.stringify(prev)) && set('ea_state', st) && set('ea_where', where);
    document.documentElement.classList.toggle('minor', prev.age === 'u13' || prev.age === '13-17'); document.documentElement.classList.toggle('u13', prev.age === 'u13');
    say(ok ? 'Saved on this device.' : 'Could not save. Your browser may be blocking storage (for example in private mode).', !ok);
    render();
  });

  // Backup to a file and restore from it, so people can move their settings to another device without an account.
  document.getElementById('myexport').addEventListener('click', function () {
    var data = {};
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (KEEP.test(k) && !SKIP.test(k)) data[k] = localStorage.getItem(k); } } catch (e) {}
    var blob = new Blob([JSON.stringify({ app: 'everyday-australia', v: 1, made: new Date().toISOString(), data: data }, null, 1)], { type: 'application/json' });
    var a = el('a', { href: URL.createObjectURL(blob), download: 'everyday-australia-my-settings.json' });
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    say('Backup file downloaded. Keep it private: it holds your saved pages, reminders and settings.');
  });
  document.getElementById('myimport').addEventListener('change', function (ev) {
    var f = ev.target.files && ev.target.files[0]; ev.target.value = '';
    if (!f) return;
    if (f.size > 500000) { say('That file is too big to be a Sleepy Possum backup.', true); return; }
    var r = new FileReader();
    r.onload = function () {
      var j; try { j = JSON.parse(r.result); } catch (e) { say('That file is not a valid backup.', true); return; }
      if (!j || j.app !== 'everyday-australia' || typeof j.data !== 'object' || !j.data) { say('That file is not a Sleepy Possum backup.', true); return; }
      var n = 0;
      Object.keys(j.data).forEach(function (k) {
        var v = j.data[k];
        if (KEEP.test(k) && !SKIP.test(k) && typeof v === 'string' && v.length < 200000 && set(k, v)) n++;
      });
      load(); render(); say('Restored ' + n + ' settings from your backup.');
    };
    r.readAsText(f);
  });
  var del = document.getElementById('mydelete'), armed = false;
  del.addEventListener('click', function () {
    if (!armed) { armed = true; del.textContent = 'Tap again to delete everything'; setTimeout(function () { armed = false; del.textContent = 'Delete all my data on this device'; }, 5000); return; }
    var ks = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (KEEP.test(k)) ks.push(k); } ks.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    try { if (window.caches) caches.keys().then(function (c) { c.forEach(function (x) { caches.delete(x); }); }); } catch (e) {}
    armed = false; del.textContent = 'Delete all my data on this device';
    load(); render(); say('Deleted. Nothing about you is stored on this device now.');
  });
  load(); render();
})();
