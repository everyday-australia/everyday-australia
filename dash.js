/* My Australia dashboard: joins reminders, checklists, saved pages and your state in one place.
   Reads only what is saved in this browser (ea_reminders, ea_lists, ea_saved, ea_profile, ea_state). Nothing is sent anywhere. */
(function () {
  'use strict';
  var box = document.getElementById('mydash'); if (!box) return;
  function j(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function a(href, txt, c) { var e = el('a', c, txt); e.href = href; return e; }
  function step(d, rep) { var n = new Date(d); if (rep === 'week') n.setDate(n.getDate() + 7); else if (rep === 'fortnight') n.setDate(n.getDate() + 14); else if (rep === 'month') n.setMonth(n.getMonth() + 1); else if (rep === 'quarter') n.setMonth(n.getMonth() + 3); else if (rep === 'year') n.setFullYear(n.getFullYear() + 1); return n; }
  function next(r) { var d = new Date((r.d || '') + 'T' + (r.h || '09:00') + ':00'); if (isNaN(d)) return null; if (!r.r || r.r === 'none') return d; var now = new Date(), i = 0; while (d < now && i < 600) { d = step(d, r.r); i++; } return d; }
  function inDays(d) { var t = new Date(); t.setHours(0, 0, 0, 0); var x = new Date(d); x.setHours(0, 0, 0, 0); var n = Math.round((x - t) / 864e5); return n < 0 ? 'Overdue' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days'; }
  var STATES = { nsw: ['New South Wales', 'your-state.html'], vic: ['Victoria', 'living-in-victoria-guide.html'], qld: ['Queensland', 'living-in-queensland-guide.html'], wa: ['Western Australia', 'living-in-western-australia-guide.html'], sa: ['South Australia', 'living-in-south-australia-guide.html'], tas: ['Tasmania', 'living-in-tasmania-guide.html'], act: ['the ACT', 'living-in-the-act-guide.html'], nt: ['the Northern Territory', 'living-in-northern-territory-guide.html'] };

  function card(title, cls) { var c = el('section', 'dcard ' + (cls || '')); c.appendChild(el('h2', null, title)); return c; }

  // 1. Coming up: next reminders
  var rem = j('ea_reminders', []); if (!Array.isArray(rem)) rem = [];
  var up = rem.map(function (r) { return { r: r, d: next(r) }; }).filter(function (x) { return x.d; }).sort(function (x, y) { return x.d - y.d; }).slice(0, 4);
  var c1 = card('Coming up', 'dup');
  if (up.length) {
    var ul = el('ul', 'dlist');
    up.forEach(function (x) { var li = el('li'); li.appendChild(el('b', null, x.r.t || 'Reminder')); li.appendChild(el('span', x.d < new Date() ? 'dwhen due' : 'dwhen', inDays(x.d) + ', ' + x.d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }))); ul.appendChild(li); });
    c1.appendChild(ul); c1.appendChild(a('reminders.html', 'All reminders and Life Planner', 'dmore'));
  } else {
    c1.appendChild(el('p', 'mut', 'Nothing yet. Add rego, rent, bills, passport or tax dates and they count down here.'));
    c1.appendChild(a('reminders.html#planner', 'Open the Life Planner', 'btn'));
  }

  // 2. Checklists in progress
  var lists = j('ea_lists', []); if (!Array.isArray(lists)) lists = [];
  var c2 = card('My checklists', 'dlists');
  if (lists.length) {
    var ul2 = el('ul', 'dlist');
    lists.slice(0, 3).forEach(function (l) { var n = (l.steps || []).length, dn = (l.done || []).length; var li = el('li'); li.appendChild(el('b', null, l.title || 'Checklist')); var bar = el('span', 'dbar'); var f = el('i'); f.style.width = (n ? Math.round(dn / n * 100) : 0) + '%'; bar.appendChild(f); li.appendChild(bar); li.appendChild(el('span', 'dwhen', dn + ' of ' + n + ' done')); ul2.appendChild(li); });
    c2.appendChild(ul2); c2.appendChild(a('checklists.html', 'Open my checklists', 'dmore'));
  } else {
    c2.appendChild(el('p', 'mut', 'Ask a big question, like "I am moving to Sydney next month", then tap Make a checklist. It is saved here.'));
    c2.appendChild(a('ask.html', 'Ask a question', 'btn'));
  }

  // 3. Saved pages
  var saved = j('ea_saved', []); if (!Array.isArray(saved)) saved = [];
  var c3 = card('Saved pages', 'dsaved');
  if (saved.length) {
    var ul3 = el('ul', 'dlist');
    saved.slice(0, 4).forEach(function (s) { if (!s || !s.u) return; var li = el('li'); li.appendChild(a(s.u, s.t || s.u)); ul3.appendChild(li); });
    c3.appendChild(ul3); c3.appendChild(a('my-day.html#saved', 'All saved pages and collections', 'dmore'));
  } else {
    c3.appendChild(el('p', 'mut', 'Tap the heart on any guide to keep it here.'));
  }

  // 4. Your state and today
  var prof = j('ea_profile', {}) || {}, st = String(prof.state || localStorage.getItem('ea_state') || '').toLowerCase().replace(/[^a-z]/g, '');
  var c4 = card('Your Australia', 'dstate');
  var ul4 = el('ul', 'dlist');
  if (STATES[st]) { var li4 = el('li'); li4.appendChild(a(STATES[st][1], 'Living in ' + STATES[st][0])); ul4.appendChild(li4); }
  [['my-day.html', 'My day: routine and notes'], ['save.html', 'Sleepy Possum Save: spend less'], ['near-me.html', 'Near me'], ['calendar.html', 'Key dates and public holidays']].forEach(function (x) { var li = el('li'); li.appendChild(a(x[0], x[1])); ul4.appendChild(li); });
  c4.appendChild(ul4);
  if (!STATES[st]) c4.appendChild(el('p', 'mut', 'Choose your state below to see your state guide here.'));

  box.appendChild(c1); box.appendChild(c2); box.appendChild(c3); box.appendChild(c4);
  box.hidden = false;
})();
