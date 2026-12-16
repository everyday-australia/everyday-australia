/* Sleepy Possum live results: shows only what matches the search, right under the box.
   1) matching Sleepy Possum pages  2) live jobs (Adzuna, when keys are set)  3) live web results (Tavily, when key is set)
   4) quick links to the right Australian sites for the topic  5) Search the web on Google and Ask the helper.
   Links only: nothing is copied from other sites. */
(function () {
  'use strict';
  var HARAM = /\b(casino|pokies|betting|bet|sportsbet|bookmaker|lotto|lottery|wagering|liquor|bottle ?shop|wine|beer|whisky|vodka|brewery|nightclub|strip club|escort|porn|xxx|sex shop|adult (?:store|shop)|payday loan|cash loan|credit cards?|personal loans?|buy now pay later|afterpay|zip pay|pork|bacon|ham)\b/i;
  var STOP = { a: 1, an: 1, the: 1, in: 1, at: 1, near: 1, for: 1, of: 1, to: 1, and: 1, or: 1, me: 1, my: 1, i: 1, is: 1, how: 1, what: 1, where: 1, can: 1, do: 1, best: 1, find: 1, get: 1, australia: 1 };
  var TOPICS = {
    jobs: /\b(jobs?|careers?|vacanc\w*|hiring|employment|apprentice\w*|internship|graduate|casual work|part time|full time|engineer\w*|nurse|nursing|driver|cleaner|chef|cook|accountant|teacher|electrician|plumber|carpenter|labourer|warehouse|retail|customer (?:service|care)|receptionist|admin\w*|developer|technician|mechanic|welder|forklift|aged care|disability support|childcare|security guard|barista|sales)\b/i,
    rent: /\b(rent\w*|lease|leasing|apartment|unit|flat|room|share ?house|flatmates?|accommodation|granny flat|house to)\b/i,
    cars: /\b(cars?|ute|suv|vehicle|sedan|hatchback|toyota|mazda|hyundai|kia|honda|nissan|mitsubishi|ford|tesla|byd|motorbike|van)\b/i,
    buysell: /\b(second ?hand|used|for sale|sell|selling|cheap|marketplace|furniture|fridge|sofa|couch|bike|pram|mattress)\b/i,
    shop: /\b(buy|price|prices|deal|deals|sale|cheapest|discount|shop|shopping|online|laptop|phone|tv|vacuum|appliance)\b/i,
    trades: /\b(plumber|electrician|builder|painter|handyman|tradie|carpenter|tiler|roofer|removalist|gardener|landscaper|locksmith|aircon|air con|hvac|pest control|cleaning service|carpet clean\w*)\b/i,
    health: /\b(doctor|gp|clinic|dentist|dental|hospital|pharmacy|chemist|bulk ?bill\w*|psycholog\w*|physio\w*|medical|optometrist|vaccin\w*|urgent care)\b/i,
    gov: /\b(centrelink|medicare|visa|licen[cs]e|rego|registration|tax|ato|mygov|passport|citizenship|abn|services australia|government|council|nsw gov|vic gov)\b/i
  };
  var LOC_RE = /\s+(?:in|near|around|at)\s+([a-z][a-z .'-]{1,40}?)\s*(?:\d{4})?$/i;
  var STATES = /\b(nsw|vic|qld|wa|sa|tas|act|nt|sydney|melbourne|brisbane|perth|adelaide|hobart|canberra|darwin|gold coast|newcastle|wollongong|geelong|parramatta|blacktown|liverpool|penrith)\b/i;

  function e(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function ext(href, text, cls) { var a = e('a', cls || 'lv-btn', text); a.href = href; a.target = '_blank'; a.rel = 'noopener nofollow'; return a; }
  function enc(s) { return encodeURIComponent(s); }
  function g(q) { return 'https://www.google.com/search?q=' + enc(q); }
  function site(dom, q) { return g('site:' + dom + ' ' + q); }
  function tokens(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1 && !STOP[w]; }); }

  function split(q) {
    var m = q.match(LOC_RE), where = '', what = q;
    if (m) { where = m[1].trim(); what = q.slice(0, m.index).trim(); }
    else { var s = q.match(STATES); if (s) { where = s[1]; what = q.replace(s[0], ' ').replace(/\s+/g, ' ').trim(); } }
    var role = what.replace(/\b(jobs?|vacanc\w*|careers?|positions?|roles?|hiring|work)\b/ig, ' ').replace(/\s+/g, ' ').trim();
    return { what: what || q, role: role || what || q, where: where };
  }

  function topicsOf(q) { var out = []; for (var k in TOPICS) if (TOPICS[k].test(q)) out.push(k); if (out.indexOf('trades') > -1) { var i = out.indexOf('jobs'); if (i > -1 && !/\bjobs?\b/i.test(q)) out.splice(i, 1); } return out; }

  var PIN = { jobs: ['jobs-work-directory-australia.html', 'find.html', 'tools-for-your-job.html'], rent: ['renting-in-australia-find-apply.html', 'find.html'],
    cars: ['buying-selling-marketplaces-australia.html', 'find.html'], buysell: ['buying-selling-marketplaces-australia.html', 'market.html'], shop: ['deals.html', 'deals-savings-rebates-australia.html'],
    trades: ['tradie-finder-australia.html'], health: ['find-a-gp-bulk-billing.html', 'medicare-australia-guide.html'], gov: ['centrelink-mygov-getting-started.html'] };
  function sitePages(q, max) {
    var SI = window.H2C_SEARCH || [], tk = tokens(q).filter(function (w) { return !/^(jobs?|vacanc\w*|careers?|sydney|melbourne|brisbane|perth|adelaide|hobart|canberra|darwin|nsw|vic|qld|wa|sa|tas|act|nt)$/.test(w); });
    var res = [], pinned = [], tp = topicsOf(q), seen = {};
    tp.forEach(function (k) { (PIN[k] || []).forEach(function (u) { if (seen[u]) return; for (var i = 0; i < SI.length; i++) if (SI[i].u === u) { pinned.push(SI[i]); seen[u] = 1; break; } }); });
    if (!tk.length) return pinned.slice(0, max || 5);
    for (var i = 0; i < SI.length; i++) {
      var it = SI[i], t = (it.t || '').toLowerCase(), d = ((it.d || '') + ' ' + (it.x || '')).toLowerCase(), sc = 0, hit = 0;
      for (var j = 0; j < tk.length; j++) { var w = tk[j], h = 0; if (t.indexOf(w) > -1) { sc += 3; h = 1; } if (d.indexOf(w) > -1) { sc += 1; h = 1; } hit += h; }
      var th = 0; for (var k2 = 0; k2 < tk.length; k2++) if (t.indexOf(tk[k2]) > -1) th++;
      if (th && (hit === tk.length || (tk.length > 2 && hit >= tk.length - 1)) && !seen[it.u]) res.push({ it: it, sc: sc + hit * 2 + th * 3 });
    }
    res.sort(function (a, b) { return b.sc - a.sc; });
    return pinned.concat(res.map(function (r) { return r.it; })).slice(0, max || 5);
  }

  function quick(q, tp, p) {
    var L = [], who = p.where, r = p.role;
    if (tp.indexOf('jobs') > -1) {
      L.push(['SEEK', 'https://www.seek.com.au/jobs?keywords=' + enc(r) + (who ? '&where=' + enc(who) : '')]);
      L.push(['Indeed', 'https://au.indeed.com/jobs?q=' + enc(r) + (who ? '&l=' + enc(who) : '')]);
      L.push(['Jora', 'https://au.jora.com/j?q=' + enc(r) + (who ? '&l=' + enc(who) : '')]);
      L.push(['LinkedIn', 'https://www.linkedin.com/jobs/search/?keywords=' + enc(r) + (who ? '&location=' + enc(who + ', Australia') : '&location=Australia')]);
      L.push(['Workforce Australia', site('workforceaustralia.gov.au', r + ' jobs ' + who)]);
    }
    if (tp.indexOf('rent') > -1) {
      L.push(['Domain', site('domain.com.au', q)]);
      L.push(['realestate.com.au', site('realestate.com.au', q)]);
      L.push(['Flatmates', site('flatmates.com.au', q)]);
    }
    if (tp.indexOf('cars') > -1) { L.push(['Carsales', site('carsales.com.au', q)]); L.push(['Gumtree', site('gumtree.com.au', q)]); }
    if (tp.indexOf('buysell') > -1) { if (tp.indexOf('cars') < 0) L.push(['Gumtree', site('gumtree.com.au', q)]); L.push(['Facebook Marketplace', 'https://www.facebook.com/marketplace/search/?query=' + enc(q)]); }
    if (tp.indexOf('shop') > -1) { L.push(['Google Shopping', 'https://www.google.com/search?tbm=shop&q=' + enc(q)]); L.push(['Sleepy Possum deals', 'deals.html']); }
    if (tp.indexOf('trades') > -1) L.push(['hipages', site('hipages.com.au', q)]);
    if (tp.indexOf('health') > -1) L.push(['healthdirect', site('healthdirect.gov.au', q)]);
    if (tp.indexOf('gov') > -1) { L.push(['australia.gov.au', site('gov.au', q)]); }
    var seen = {}; return L.filter(function (x) { if (seen[x[0]]) return false; seen[x[0]] = 1; return true; });
  }

  function section(box, title, id) { var s = e('section', 'lv-sec'); if (id) s.id = id; s.appendChild(e('h3', 'lv-h', title)); box.appendChild(s); return s; }

  function liveJobs(sec, p) {
    var u = '/.netlify/functions/jobs?q=' + enc(p.role) + (p.where ? '&w=' + enc(p.where) : '');
    var note = e('p', 'lv-note', 'Loading live jobs...'); sec.appendChild(note);
    fetch(u).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var list = j && j.results ? j.results.filter(function (x) { return x && x.url && /^https:\/\//.test(x.url) && !HARAM.test((x.title || '') + ' ' + (x.company || '')); }).slice(0, 6) : [];
      if (!list.length) { sec.remove(); return; }
      note.textContent = 'Live listings from Adzuna. Open a job to read it and apply on the employer\'s site.';
      var ul = e('ul', 'lv-list');
      list.forEach(function (x) {
        var li = e('li', 'lv-item'), a = ext(x.url, x.title || 'Job', 'lv-title'); li.appendChild(a);
        var meta = [x.company, x.location].filter(Boolean).join(', ');
        if (x.salary_min) meta += (meta ? '. ' : '') + '$' + Math.round(x.salary_min).toLocaleString('en-AU') + (x.salary_max && x.salary_max !== x.salary_min ? ' to $' + Math.round(x.salary_max).toLocaleString('en-AU') : '') + (x.predicted ? ' (estimate)' : '');
        if (meta) li.appendChild(e('span', 'lv-meta', meta)); ul.appendChild(li);
      });
      sec.appendChild(ul);
    }).catch(function () { sec.remove(); });
  }

  function liveWeb(sec, q) {
    var note = e('p', 'lv-note', 'Searching the web...'); sec.appendChild(note);
    fetch('/.netlify/functions/search?q=' + enc(q)).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var list = j && j.results ? j.results.filter(function (x) { return x && /^https:\/\//.test(x.url || '') && !HARAM.test((x.title || '') + ' ' + (x.snippet || '')); }) : [];
      if (!list.length) { sec.remove(); return; }
      note.textContent = 'Results from around the web. Check details on each site before you rely on them.';
      var ul = e('ul', 'lv-list');
      list.forEach(function (x) {
        var li = e('li', 'lv-item'); li.appendChild(ext(x.url, x.title, 'lv-title'));
        var host = ''; try { host = new URL(x.url).host.replace(/^www\./, ''); } catch (er) {}
        if (host) li.appendChild(e('span', 'lv-host', host));
        if (x.snippet) li.appendChild(e('span', 'lv-meta', x.snippet));
        ul.appendChild(li);
      });
      sec.appendChild(ul);
    }).catch(function () { sec.remove(); });
  }

  function render(box, q, opt) {
    opt = opt || {}; q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!box) return; box.textContent = ''; box.classList.add('lv');
    if (q.length < 2) return;
    if (HARAM.test(q)) { box.appendChild(e('p', 'lv-calm', 'Sleepy Possum does not list results for this search.')); return; }
    var p = split(q), tp = topicsOf(q), full = opt.mode !== 'links';
    var head = e('p', 'lv-calm'); head.textContent = opt.noAsk ? 'More places to look' : 'Results for “' + q + '”'; box.appendChild(head);
    // 1. quick links for the topic, plus Google
    var s1 = section(box, tp.length ? 'Search these sites' : 'Search the web');
    var row = e('div', 'lv-row');
    quick(q, tp, p).forEach(function (x) { row.appendChild(/^https?:/.test(x[1]) ? ext(x[1], x[0]) : (function () { var a = e('a', 'lv-btn', x[0]); a.href = x[1]; return a; })()); });
    row.appendChild(ext(g(q + (/australia|nsw|vic|qld|sydney|melbourne/i.test(q) ? '' : ' Australia')), 'Search the web', 'lv-btn lv-main'));
    s1.appendChild(row);
    // 2. live jobs
    if (full && tp.indexOf('jobs') > -1) liveJobs(section(box, 'Live jobs'), p);
    // 3. live web
    if (full) liveWeb(section(box, 'From the web'), q);
    // 4. Sleepy Possum pages
    var slot = e('div', 'lv-slot'); box.appendChild(slot);
    var draw = function () {
      slot.textContent = '';
      var pages = sitePages(q, full ? 5 : 3); if (!pages.length) return;
      var s = section(slot, 'Helpful Sleepy Possum guides'); s.classList.add('lv-site');
      var ul = e('ul', 'lv-list');
      pages.forEach(function (it) { var li = e('li', 'lv-item'), a = e('a', 'lv-title', it.t); a.href = it.u; li.appendChild(a); if (it.d) li.appendChild(e('span', 'lv-meta', it.d)); ul.appendChild(li); });
      s.appendChild(ul);
    };
    draw(); if (window.EA_searchReady && !(window.H2C_SEARCH || []).length) window.EA_searchReady.then(draw);
    // 5. helper
    if (opt.noAsk) return;
    var help = e('p', 'lv-ask'); var a = e('a', 'lv-btn', 'Ask the Sleepy Possum helper'); a.href = 'ask.html?q=' + enc(q) + '&go=1'; help.appendChild(a); box.appendChild(help);
  }

  window.EA_live = { render: render, topics: topicsOf, isHaram: function (q) { return HARAM.test(q); } };

  // results.html: run from ?q=
  function initPage() {
    var box = document.getElementById('lres'); if (!box) return;
    var f = document.getElementById('lform'), inp = document.getElementById('lq');
    var q = new URLSearchParams(location.search).get('q') || '';
    if (inp) inp.value = q;
    if (q) render(box, q, { mode: 'full' });
    if (f) f.addEventListener('submit', function (ev) { ev.preventDefault(); var v = (inp.value || '').trim(); if (!v) return; history.replaceState(null, '', 'results.html?q=' + enc(v)); render(box, v, { mode: 'full' }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPage); else initPage();
})();
