/* My day: daily routine, notes, recent searches and personal settings.
   Everything is kept only in this browser on this device (localStorage). Nothing is sent anywhere. */
(function () {
  'use strict';
  var d = document;
  function $(id) { return d.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { say('Could not save: this browser storage is full or switched off.'); return false; } }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function say(t) { var m = $('mdmsg'); if (m) { m.textContent = t; clearTimeout(say.t); say.t = setTimeout(function () { m.textContent = ''; }, 4000); } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dkey(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function ago(ts) {
    var s = (Date.now() - ts) / 1000;
    if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    var n = Math.floor(s / 86400); return n === 1 ? 'yesterday' : n + ' days ago';
  }
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var CATS = ['Home', 'Work', 'Family', 'Money', 'Health', 'Study', 'Faith', 'Other'];

  // ---------- data ----------
  var R = jget('ea_routine', { tasks: [], done: {} });
  if (!Array.isArray(R.tasks)) R.tasks = []; if (!R.done || typeof R.done !== 'object') R.done = {};
  var N = jget('ea_notes', []); if (!Array.isArray(N)) N = [];
  var P = jget('ea_prefs', {});
  function saveR() {
    // keep 60 days of ticks
    var keys = Object.keys(R.done).sort(); while (keys.length > 60) delete R.done[keys.shift()];
    jset('ea_routine', R);
  }

  function dueOn(t, dt) {
    var wd = dt.getDay();
    switch (t.repeat) {
      case 'daily': return true;
      case 'weekdays': return wd >= 1 && wd <= 5;
      case 'weekends': return wd === 0 || wd === 6;
      case 'days': return (t.days || []).indexOf(wd) >= 0;
      case 'monthly': return dt.getDate() === (t.dom || 1);
      case 'once': return t.date === dkey(dt);
      default: return false;
    }
  }
  function repeatText(t) {
    switch (t.repeat) {
      case 'daily': return 'Every day'; case 'weekdays': return 'Weekdays'; case 'weekends': return 'Weekends';
      case 'days': return (t.days || []).map(function (i) { return DAYS[i]; }).join(', ') || 'No days chosen';
      case 'monthly': return 'Every month on day ' + (t.dom || 1);
      case 'once': return 'Once on ' + (t.date || '?');
    }
    return '';
  }
  function byTime(a, b) { return (a.time || '99') < (b.time || '99') ? -1 : (a.time || '99') > (b.time || '99') ? 1 : 0; }

  // ---------- tabs ----------
  var tabs = [].slice.call(d.querySelectorAll('.mdtab'));
  function show(id) {
    tabs.forEach(function (b) { var on = b.dataset.p === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    [].forEach.call(d.querySelectorAll('.mdpanel'), function (p) { p.hidden = p.id !== 'p-' + id; });
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
    render(id);
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { show(b.dataset.p); });
    b.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
      if (j < 0) return; j = (j + tabs.length) % tabs.length; tabs[j].focus(); show(tabs[j].dataset.p);
    });
  });
  function render(id) { ({ today: today, routine: routine, notes: notes, saved: saved, history: hist, custom: custom })[id](); }

  // ---------- Today ----------
  function streak() {
    var n = 0, dt = new Date();
    for (var i = 0; i < 60; i++) {
      var due = R.tasks.filter(function (t) { return dueOn(t, dt); }), done = R.done[dkey(dt)] || [];
      var all = due.length && due.every(function (t) { return done.indexOf(t.id) >= 0; });
      if (all) n++; else if (due.length && i > 0) break;
      dt.setDate(dt.getDate() - 1);
    }
    return n;
  }
  // two taps to delete, because pop-up confirm boxes are blocked in some app windows
  function sure(b, fn) {
    if (b.dataset.armed) { fn(); return; }
    var old = b.textContent; b.dataset.armed = '1'; b.textContent = 'Tap again to delete';
    setTimeout(function () { if (b.isConnected) { delete b.dataset.armed; b.textContent = old; } }, 3000);
  }
  function today() {
    var now = new Date(), k = dkey(now), hr = now.getHours();
    $('mdhi').textContent = (hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + (P.name ? ', ' + P.name : '');
    $('mddate').textContent = now.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var due = R.tasks.filter(function (t) { return dueOn(t, now); }).sort(byTime);
    var done = R.done[k] || [];
    var nd = due.filter(function (t) { return done.indexOf(t.id) >= 0; }).length;
    var pct = due.length ? Math.round(nd / due.length * 100) : 0;
    $('mdprog').innerHTML = due.length
      ? '<div class="mdbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + due.length + '" aria-valuenow="' + nd + '" aria-label="Tasks done today"><span style="width:' + pct + '%"></span></div><p><b>' + nd + ' of ' + due.length + '</b> done today' + (streak() > 1 ? ' · ' + streak() + ' days in a row with everything done' : '') + '</p>'
      : '<p>Nothing planned for today. <button type="button" class="linkbtn" data-go="routine">Add a task or pick a ready-made routine</button>.</p>';
    $('mdtoday').innerHTML = due.map(function (t) {
      var on = done.indexOf(t.id) >= 0;
      return '<li class="mdtask' + (on ? ' on' : '') + '"><label><input type="checkbox" data-tick="' + esc(t.id) + '"' + (on ? ' checked' : '') + '><span class="mdt">' + (t.time ? '<b class="mdtime">' + esc(t.time) + '</b>' : '') + esc(t.title) + '</span>' +
        (t.cat ? '<span class="mdcat">' + esc(t.cat) + '</span>' : '') + '</label>' + (t.link ? '<a class="mdlink" href="' + esc(t.link) + '">Open guide</a>' : '') + '</li>';
    }).join('');
    // shortcuts
    var sc = Array.isArray(P.shortcuts) ? P.shortcuts : [];
    $('mdshort').innerHTML = sc.length ? sc.map(function (s) { return '<a href="' + esc(s.u) + '">' + esc(s.t) + '</a>'; }).join('')
      : '<p class="mut">No shortcuts yet. <button type="button" class="linkbtn" data-go="custom">Choose the pages you use most</button>.</p>';
    // recent
    var sh = jget('ea_shist', []).slice(0, 4), vis = jget('ea_visits', []).slice(0, 4);
    $('mdrecent').innerHTML = (vis.length ? '<h3>Continue where you left off</h3><ul class="mdlist">' + vis.map(function (v) { return '<li><a href="' + esc(v.u) + '">' + esc(v.t || v.u) + '</a><span class="mut"> ' + ago(v.at) + '</span></li>'; }).join('') + '</ul>' : '') +
      (sh.length ? '<h3>Your recent searches</h3><div class="mdchips">' + sh.map(function (s) { return '<a href="index.html?q=' + encodeURIComponent(s.q) + '">' + esc(s.q) + '</a>'; }).join('') + '</div>' : '');
    var pin = N.filter(function (n) { return n.pinned; }).slice(0, 3);
    if (window.EA_countdowns) window.EA_countdowns($('ea-countdown'), 4);
    $('mdpins').innerHTML = pin.length ? '<h3>Pinned notes</h3>' + pin.map(noteCard).join('') : '';
  }
  d.addEventListener('change', function (e) {
    var id = e.target.getAttribute && e.target.getAttribute('data-tick'); if (!id) return;
    var k = dkey(new Date()), arr = R.done[k] || [];
    if (e.target.checked) { if (arr.indexOf(id) < 0) arr.push(id); } else arr = arr.filter(function (x) { return x !== id; });
    R.done[k] = arr; saveR(); today();
    var due = R.tasks.filter(function (t) { return dueOn(t, new Date()); });
    if (e.target.checked && due.length && due.every(function (t) { return arr.indexOf(t.id) >= 0; })) say('All done for today. Well done!');
  });
  d.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-go]'); if (g) { e.preventDefault(); show(g.getAttribute('data-go')); }
  });

  // ---------- Routine ----------
  var TPL = {
    morning: { n: 'Morning start', l: [['Check the weather and fire danger rating', '07:00', 'daily', 'Home', 'fire-danger-ratings-bushfire-warnings.html'], ['Plan the day and check reminders', '07:15', 'daily', 'Home', 'reminders.html'], ['Pack lunch and water', '07:30', 'weekdays', 'Home', '']] },
    work: { n: 'Work day', l: [['Check emails and messages', '09:00', 'weekdays', 'Work', ''], ['Top 3 jobs for today', '09:15', 'weekdays', 'Work', ''], ['Write down what is finished and what is next', '16:45', 'weekdays', 'Work', '']] },
    money: { n: 'Money check-in', l: [['Check bank balance and spending', '19:00', 'days', 'Money', 'monthly-budget-calculator.html', [0]], ['Move money to savings', '19:10', 'monthly', 'Money', 'money-saving-plan.html', null, 1], ['Review subscriptions and bills', '19:20', 'monthly', 'Money', 'money-saving-plan.html', null, 15]] },
    home: { n: 'Home and family', l: [['Bins out (check your council day)', '19:00', 'days', 'Home', '', [1]], ['Laundry', '', 'days', 'Home', '', [6]], ['Grocery list and shop', '', 'days', 'Family', 'groceries-shopping-australia.html', [6]], ['Call family', '', 'days', 'Family', '', [0]]] },
    faith: { n: 'Prayer and reflection', l: [['Fajr', '', 'daily', 'Faith', ''], ['Dhuhr', '', 'daily', 'Faith', ''], ['Asr', '', 'daily', 'Faith', ''], ['Maghrib', '', 'daily', 'Faith', ''], ['Isha', '', 'daily', 'Faith', ''], ['Read and reflect', '', 'daily', 'Faith', '']] },
    newcomer: { n: 'New to Australia', l: [['Get a tax file number', '', 'once', 'Money', 'tax-file-number-tfn-how-to-apply.html'], ['Open a bank account', '', 'once', 'Money', 'banking-payments-australia.html'], ['Enrol in Medicare (if eligible)', '', 'once', 'Health', 'medicare-australia-guide.html'], ['Find a GP near you', '', 'once', 'Health', 'find-a-gp-bulk-billing.html'], ['Set up myGov', '', 'once', 'Other', 'centrelink-mygov-getting-started.html']] },
    health: { n: 'Healthy habits', l: [['Drink water', '', 'daily', 'Health', ''], ['30-minute walk', '17:30', 'daily', 'Health', ''], ['Screens off, wind down', '21:30', 'daily', 'Health', '']] }
  };
  function routine() {
    $('mdtpl').innerHTML = Object.keys(TPL).map(function (k) { return '<button type="button" class="btn alt" data-tpl="' + k + '">+ ' + esc(TPL[k].n) + '</button>'; }).join('');
    var list = R.tasks.slice().sort(byTime);
    $('mdall').innerHTML = list.length ? list.map(function (t) {
      return '<li><div><b>' + esc(t.title) + '</b><span class="mut"> ' + esc(repeatText(t)) + (t.time ? ' at ' + esc(t.time) : '') + (t.cat ? ' · ' + esc(t.cat) : '') + '</span></div><div class="mdrow"><button type="button" class="linkbtn" data-edit="' + esc(t.id) + '">Edit</button><button type="button" class="linkbtn danger" data-del="' + esc(t.id) + '">Delete</button></div></li>';
    }).join('') : '<li class="mut">No tasks yet. Add your own below, or tap a ready-made routine above.</li>';
  }
  function fillDays(sel) { $('rdays').innerHTML = DAYS.map(function (n, i) { return '<label><input type="checkbox" value="' + i + '"' + (sel.indexOf(i) >= 0 ? ' checked' : '') + '> ' + n + '</label>'; }).join(''); }
  function syncRepeat() { var r = $('rrep').value; $('rdaysw').hidden = r !== 'days'; $('rdatew').hidden = r !== 'once'; $('rdomw').hidden = r !== 'monthly'; }
  $('rrep').addEventListener('change', syncRepeat);
  function resetForm() { $('rform').reset(); $('rid').value = ''; fillDays([1, 2, 3, 4, 5]); $('rdate').value = dkey(new Date()); syncRepeat(); $('rsubmit').textContent = 'Add task'; }
  $('rcats').innerHTML = '<option value="">No category</option>' + CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('');
  resetForm();
  $('rform').addEventListener('submit', function (e) {
    e.preventDefault();
    var title = $('rtitle').value.trim().slice(0, 100); if (!title) { $('rtitle').focus(); return; }
    var t = { id: $('rid').value || uid(), title: title, time: $('rtime').value, repeat: $('rrep').value, cat: $('rcats').value,
      days: [].slice.call(d.querySelectorAll('#rdays input:checked')).map(function (x) { return +x.value; }),
      date: $('rdate').value, dom: Math.min(28, Math.max(1, parseInt($('rdom').value, 10) || 1)), link: '' };
    var i = R.tasks.findIndex(function (x) { return x.id === t.id; });
    if (i >= 0) { t.link = R.tasks[i].link || ''; R.tasks[i] = t; } else R.tasks.push(t);
    saveR(); say(i >= 0 ? 'Task updated.' : 'Task added.'); resetForm(); routine();
  });
  $('rcancel').addEventListener('click', resetForm);
  $('p-routine').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tpl) {
      var T = TPL[b.dataset.tpl], add = 0;
      T.l.forEach(function (x) {
        if (R.tasks.some(function (t) { return t.title === x[0]; })) return;
        R.tasks.push({ id: uid(), title: x[0], time: x[1], repeat: x[2], cat: x[3], link: x[4], days: x[5] || [], dom: x[6] || 1, date: dkey(new Date()) }); add++;
      });
      saveR(); routine(); say(add ? 'Added ' + add + ' tasks from "' + T.n + '". Edit or delete any of them below.' : 'You already have these tasks.');
    } else if (b.dataset.del) {
      var t = R.tasks.find(function (x) { return x.id === b.dataset.del; });
      if (t) sure(b, function () { R.tasks = R.tasks.filter(function (x) { return x.id !== t.id; }); saveR(); routine(); say('Task deleted.'); });
    } else if (b.dataset.edit) {
      var u = R.tasks.find(function (x) { return x.id === b.dataset.edit; }); if (!u) return;
      $('rid').value = u.id; $('rtitle').value = u.title; $('rtime').value = u.time || ''; $('rrep').value = u.repeat; $('rcats').value = u.cat || '';
      fillDays(u.days || []); $('rdate').value = u.date || dkey(new Date()); $('rdom').value = u.dom || 1; syncRepeat();
      $('rsubmit').textContent = 'Save changes'; $('rtitle').focus(); $('rform').scrollIntoView({ block: 'center' });
    }
  });
  // add the routine to the phone's own calendar (.ics file), so the phone gives the alerts
  $('rics').addEventListener('click', function () {
    var withTime = R.tasks.filter(function (t) { return t.time; });
    if (!withTime.length) { say('Give at least one task a time first. Only tasks with a time go into your calendar.'); return; }
    var BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], now = new Date(), st = dkey(now).replace(/-/g, '');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LittleGumTree//My day//EN', 'CALSCALE:GREGORIAN'];
    withTime.forEach(function (t) {
      var rr = { daily: 'FREQ=DAILY', weekdays: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', weekends: 'FREQ=WEEKLY;BYDAY=SA,SU',
        days: 'FREQ=WEEKLY;BYDAY=' + (t.days || []).map(function (i) { return BY[i]; }).join(','), monthly: 'FREQ=MONTHLY;BYMONTHDAY=' + (t.dom || 1) }[t.repeat];
      if (t.repeat === 'days' && !(t.days || []).length) return;
      var date = t.repeat === 'once' ? (t.date || dkey(now)).replace(/-/g, '') : st;
      var hm = t.time.replace(':', '') + '00';
      L.push('BEGIN:VEVENT', 'UID:' + t.id + '@everyday-australia', 'DTSTAMP:' + now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
        'DTSTART:' + date + 'T' + hm, 'DURATION:PT15M', 'SUMMARY:' + t.title.replace(/[,;\\]/g, ' ').replace(/\n/g, ' '));
      if (rr) L.push('RRULE:' + rr);
      L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + t.title.replace(/[,;\\]/g, ' '), 'TRIGGER:-PT0M', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    download(L.join('\r\n'), 'my-day-routine.ics', 'text/calendar');
    say('Calendar file downloaded. Open it to add your routine to your phone calendar, with an alert at each time.');
  });
  function download(text, name, type) {
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
    d.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  // ---------- Notes ----------
  var nfilter = '';
  function noteCard(n) {
    return '<article class="mdnote' + (n.pinned ? ' pin' : '') + '"><header><b>' + esc(n.title || 'Untitled') + '</b>' + (n.tag ? '<span class="mdcat">' + esc(n.tag) + '</span>' : '') + '</header>' +
      '<p>' + esc(n.body).replace(/\n/g, '<br>') + '</p><footer><span class="mut">Saved ' + ago(n.at) + '</span>' +
      '<button type="button" class="linkbtn" data-npin="' + esc(n.id) + '">' + (n.pinned ? 'Unpin' : 'Pin') + '</button>' +
      '<button type="button" class="linkbtn" data-nedit="' + esc(n.id) + '">Edit</button>' +
      '<button type="button" class="linkbtn" data-ncopy="' + esc(n.id) + '">Copy</button>' +
      '<button type="button" class="linkbtn danger" data-ndel="' + esc(n.id) + '">Delete</button></footer></article>';
  }
  function notes() {
    var q = ($('nfind').value || '').toLowerCase();
    var list = N.filter(function (n) { return (!nfilter || n.tag === nfilter) && (!q || (n.title + ' ' + n.body).toLowerCase().indexOf(q) >= 0); })
      .sort(function (a, b) { return (b.pinned - a.pinned) || (b.at - a.at); });
    $('nfilt').innerHTML = ['All'].concat(CATS).map(function (c) { var v = c === 'All' ? '' : c; return '<button type="button" class="mdchip' + (v === nfilter ? ' on' : '') + '" data-nf="' + v + '">' + c + '</button>'; }).join('');
    $('nlist').innerHTML = list.length ? list.map(noteCard).join('') : '<p class="mut">' + (N.length ? 'No notes match.' : 'No notes yet. Save work details, to-do lists, numbers you need often, or anything else here.') + '</p>';
  }
  $('ntags').innerHTML = '<option value="">No tag</option>' + CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('');
  function resetNote() { $('nform').reset(); $('nid').value = ''; $('nsubmit').textContent = 'Save note'; }
  $('nform').addEventListener('submit', function (e) {
    e.preventDefault();
    var body = $('nbody').value.trim().slice(0, 4000), title = $('ntitle').value.trim().slice(0, 100);
    if (!body && !title) { $('ntitle').focus(); return; }
    var id = $('nid').value, old = N.find(function (n) { return n.id === id; });
    var n = { id: id || uid(), title: title, body: body, tag: $('ntags').value, pinned: old ? old.pinned : false, at: Date.now() };
    if (old) N[N.indexOf(old)] = n; else N.unshift(n);
    jset('ea_notes', N); resetNote(); notes(); say(old ? 'Note updated.' : 'Note saved on this device.');
  });
  $('ncancel').addEventListener('click', resetNote);
  $('nfind').addEventListener('input', notes);
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b) return;
    var ds = b.dataset, n;
    if (ds.nf !== undefined) { nfilter = ds.nf; notes(); return; }
    if (ds.npin) { n = N.find(function (x) { return x.id === ds.npin; }); if (n) { n.pinned = !n.pinned; jset('ea_notes', N); notes(); today(); } }
    else if (ds.ndel) { n = N.find(function (x) { return x.id === ds.ndel; }); if (n) sure(b, function () { N = N.filter(function (x) { return x !== n; }); jset('ea_notes', N); notes(); today(); say('Note deleted.'); }); }
    else if (ds.ncopy) { n = N.find(function (x) { return x.id === ds.ncopy; }); if (n && navigator.clipboard) navigator.clipboard.writeText((n.title ? n.title + '\n' : '') + n.body).then(function () { say('Copied.'); }, function () { say('Could not copy here. Select the text and copy it instead.'); }); }
    else if (ds.nedit) { n = N.find(function (x) { return x.id === ds.nedit; }); if (n) { show('notes'); $('nid').value = n.id; $('ntitle').value = n.title; $('nbody').value = n.body; $('ntags').value = n.tag || ''; $('nsubmit').textContent = 'Save changes'; $('ntitle').focus(); } }
  });


  // ---------- Saved pages and collections ----------
  function saved() {
    var C = jget('ea_coll', {}); if (!C || typeof C !== 'object' || Array.isArray(C)) C = {};
    var names = Object.keys(C);
    $('mdcoll').innerHTML = names.length ? names.map(function (n) {
      var items = C[n] || [];
      return '<details class="mdcol" open><summary><b>' + esc(n) + '</b> <span class="mut">(' + items.length + ')</span></summary><ul class="mdlist">' +
        (items.length ? items.map(function (x, i) { return '<li><a href="' + esc(x.u) + '">' + esc(x.t || x.u) + '</a><button type="button" class="linkbtn danger" data-crm="' + esc(n) + '" data-ci="' + i + '">Remove</button></li>'; }).join('') : '<li class="mut">Empty</li>') +
        '</ul><button type="button" class="linkbtn danger" data-cdel="' + esc(n) + '">Delete this collection</button></details>';
    }).join('') : '<p class="mut">No collections yet.</p>';
    var S = jget('ea_saved', []); if (!Array.isArray(S)) S = [];
    $('mdsaved').innerHTML = S.length ? S.map(function (x) { return '<li><a href="' + esc(x.u) + '">' + esc(x.t || x.u) + '</a></li>'; }).join('') : '<li class="mut">Nothing saved yet. Tap Save on any guide.</li>';
  }
  $('p-saved').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var C = jget('ea_coll', {});
    if (b.dataset.crm) { (C[b.dataset.crm] || []).splice(+b.dataset.ci, 1); jset('ea_coll', C); saved(); }
    else if (b.dataset.cdel) { var n = b.dataset.cdel; sure(b, function () { delete C[n]; jset('ea_coll', C); saved(); say('Collection deleted.'); }); }
  });

  // ---------- History ----------
  function hist() {
    var on = P.hist !== false;
    $('hon').checked = on;
    var sh = jget('ea_shist', []), vis = jget('ea_visits', []);
    $('hsearch').innerHTML = sh.length ? sh.map(function (s) { return '<li><a href="index.html?q=' + encodeURIComponent(s.q) + '">' + esc(s.q) + '</a><span class="mut"> ' + ago(s.at) + '</span></li>'; }).join('') : '<li class="mut">No searches saved yet. Use the search box at the top of any page.</li>';
    $('hvisit').innerHTML = vis.length ? vis.map(function (v) { return '<li><a href="' + esc(v.u) + '">' + esc(v.t || v.u) + '</a><span class="mut"> ' + ago(v.at) + '</span></li>'; }).join('') : '<li class="mut">No pages opened yet.</li>';
  }
  $('hon').addEventListener('change', function () { P.hist = this.checked; jset('ea_prefs', P); say(this.checked ? 'History is on. It stays on this device.' : 'History is paused. Nothing new will be saved.'); });
  $('hclrs').addEventListener('click', function () { var b = this; sure(b, function () { try { localStorage.removeItem('ea_shist'); } catch (e) {} delete b.dataset.armed; b.textContent = 'Clear searches'; hist(); say('Searches cleared.'); }); });
  $('hclrv').addEventListener('click', function () { var b = this; sure(b, function () { try { localStorage.removeItem('ea_visits'); } catch (e) {} delete b.dataset.armed; b.textContent = 'Clear pages'; hist(); say('Page history cleared.'); }); });

  // ---------- Customise ----------
  var PAGES = [], PAGESn = -1;
  function pagesNow() { var A = window.H2C_SEARCH || []; if (PAGESn !== A.length) { PAGESn = A.length; PAGES = A.filter(function (x, i, a) { return x && x.u && /\.html$/.test(x.u) && a.findIndex(function (y) { return y.u === x.u; }) === i; }); } return PAGES; }
  function custom() {
    $('cname').value = P.name || '';
    [].forEach.call(d.querySelectorAll('input[name=ctheme]'), function (r) { r.checked = r.value === (P.theme || 'auto'); });
    var sc = Array.isArray(P.shortcuts) ? P.shortcuts : [];
    $('cshort').innerHTML = sc.length ? sc.map(function (s, i) {
      return '<li><span>' + esc(s.t) + '</span><span class="mdrow"><button type="button" class="linkbtn" data-sup="' + i + '" aria-label="Move ' + esc(s.t) + ' up"' + (i ? '' : ' disabled') + '>Up</button><button type="button" class="linkbtn danger" data-srm="' + i + '">Remove</button></span></li>';
    }).join('') : '<li class="mut">No shortcuts yet.</li>';
    cfind();
  }
  function cfind() {
    var q = ($('cfind').value || '').toLowerCase().trim(), sc = P.shortcuts || [];
    var hits = q.length < 2 ? [] : pagesNow().filter(function (p) { return (p.t + ' ' + (p.x || '')).toLowerCase().indexOf(q) >= 0 && !sc.some(function (s) { return s.u === p.u; }); }).slice(0, 8);
    $('cres').innerHTML = hits.map(function (p) { return '<li><span>' + esc(p.t) + '</span><button type="button" class="linkbtn" data-sadd="' + esc(p.u) + '">Add</button></li>'; }).join('') || (q.length >= 2 ? '<li class="mut">No pages match.</li>' : '');
  }
  $('cfind').addEventListener('input', cfind);
  $('p-custom').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var sc = P.shortcuts = Array.isArray(P.shortcuts) ? P.shortcuts : [];
    if (b.dataset.sadd) {
      if (sc.length >= 12) { say('You can have up to 12 shortcuts. Remove one first.'); return; }
      var p = pagesNow().find(function (x) { return x.u === b.dataset.sadd; }); if (p) sc.push({ u: p.u, t: p.t.slice(0, 60) });
    } else if (b.dataset.srm) sc.splice(+b.dataset.srm, 1);
    else if (b.dataset.sup) { var i = +b.dataset.sup; if (i > 0) { var t = sc[i - 1]; sc[i - 1] = sc[i]; sc[i] = t; } }
    else return;
    jset('ea_prefs', P); custom();
  });
  [].forEach.call(d.querySelectorAll('input[name=ctheme]'), function (r) {
    r.addEventListener('change', function () {
      P.theme = r.value; jset('ea_prefs', P);
      if (r.value === 'auto') d.documentElement.removeAttribute('data-theme'); else d.documentElement.setAttribute('data-theme', r.value);
    });
  });
  $('cname').addEventListener('change', function () { P.name = this.value.trim().slice(0, 30); jset('ea_prefs', P); say('Saved.'); });

  // start
  var first = (location.hash || '').slice(1);
  show(['today', 'routine', 'notes', 'saved', 'history', 'custom'].indexOf(first) >= 0 ? first : 'today');
})();
