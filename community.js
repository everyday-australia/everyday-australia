window.EA_ROOMS={"general": "General chat", "newcomers": "New to Australia", "jobs-study": "Jobs and study", "parents": "Parents and families", "halal-food": "Halal food and recipes", "help": "Help each other", "ideas": "Ideas and suggestions"};
// Community page: live chat rooms, ideas and checked file sharing. All text is shown with textContent (never as HTML).
(function () {
  'use strict';
  if (!document.getElementById('cmform')) return;
  var API = '/.netlify/functions/community';
  var ROOMS = window.EA_ROOMS || {};
  var room = Object.keys(ROOMS)[0], last = 0, timer = null, seen = {}, live = true;
  function $(id) { return document.getElementById(id); }
  function el(t, cls, txt) { var n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var list = $('cmlist'), status = $('cmstatus'), form = $('cmform'), text = $('cmtext'), name = $('cmname'), age = $('cmage'), file = $('cmfile'), fileInfo = $('cmfileinfo');
  name.value = get('ea_nick', ''); age.checked = get('ea_age16', '') === '1';
  function say(t, bad) { status.textContent = t; status.className = 'cmstatus' + (bad ? ' bad' : ''); }
  function when(t) { var s = Math.round((Date.now() - t) / 1000); if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; return new Date(t).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }); }
  function size(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }

  function render(m) {
    if (seen[m.id]) return; seen[m.id] = 1;
    var li = el('li', 'cmmsg'); li.dataset.id = m.id;
    var head = el('div', 'cmhead'); head.appendChild(el('b', '', m.name || 'Guest')); head.appendChild(el('span', 'mut', ' · ' + when(m.t)));
    li.appendChild(head);
    if (m.text) { var p = el('p', 'cmtext'); p.textContent = m.text; li.appendChild(p); }
    if (m.file && /^[a-z0-9]+$/.test(m.file.id)) {
      var src = API + '?a=file&id=' + m.file.id;
      if (m.file.type === 'application/pdf') { var a = el('a', 'cmfile', '📄 Download ' + m.file.name + ' (' + size(m.file.size) + ')'); a.href = src; a.setAttribute('download', m.file.name); li.appendChild(a); }
      else { var im = el('img', 'cmimg'); im.src = src; im.alt = 'Image shared by ' + (m.name || 'a member'); im.loading = 'lazy'; li.appendChild(im); var dl = el('a', 'cmfile', 'Download image (' + size(m.file.size) + ')'); dl.href = src; dl.setAttribute('download', m.file.name); li.appendChild(dl); }
    }
    var rep = el('button', 'cmrep', 'Report'); rep.type = 'button';
    rep.addEventListener('click', function () {
      if (li.querySelector('.cmrform')) return;
      var f = el('div', 'cmrform'), sel = el('select'), go = el('button', 'btn', 'Send report');
      ['Rude, hateful or bullying', 'Not family friendly or not allowed', 'Scam, spam or advertising', 'Shares private details', 'Wrong or dangerous advice', 'Something else'].forEach(function (r) { sel.appendChild(el('option', '', r)); });
      go.type = 'button'; sel.setAttribute('aria-label', 'Why are you reporting this?');
      go.addEventListener('click', function () {
        go.disabled = true;
        fetch(API + '?a=report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room: room, id: m.id, reason: sel.value }) })
          .then(function (r) { return r.json(); }).then(function (j) { f.textContent = j.message || 'Thanks. A moderator will look at it.'; })
          .catch(function () { f.textContent = 'Could not send the report. Please try again.'; });
      });
      f.appendChild(sel); f.appendChild(go); li.appendChild(f);
    });
    li.appendChild(rep);
    list.appendChild(li);
  }
  function load(first) {
    if (!live) return;
    fetch(API + '?a=list&room=' + encodeURIComponent(room) + '&after=' + last, { headers: { 'Accept': 'application/json' } })
      .then(function (r) { if (r.status === 404 || r.status === 503) throw 'off'; if (!r.ok) throw r.status; return r.json(); })
      .then(function (j) {
        var nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 120;
        (j.msgs || []).forEach(function (m) { render(m); if (m.t > last) last = m.t; });
        if (first && !(j.msgs || []).length) { list.appendChild(el('li', 'cmempty mut', 'No messages yet. Be the first to say salam!')); }
        if (first || nearBottom) list.scrollTop = list.scrollHeight;
        if (first) say('');
      })
      .catch(function (e) {
        if (e === 'off' || e === 'TypeError') { live = false; showOff(); return; }
        if (first) { live = false; showOff(); }
      });
  }
  function showOff() {
    clearInterval(timer);
    list.textContent = '';
    list.appendChild(el('li', 'cmempty', 'The community opens on the live website. In this preview, messages cannot be sent or loaded.'));
    form.querySelector('button[type=submit]').disabled = true;
  }
  function openRoom(r) {
    room = r; last = 0; seen = {}; list.textContent = ''; say('Loading messages…');
    document.querySelectorAll('.cmroom').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.room === r); });
    $('cmroomname').textContent = ROOMS[r];
    load(true);
  }
  document.querySelectorAll('.cmroom').forEach(function (b) { b.addEventListener('click', function () { openRoom(b.dataset.room); }); });
  timer = setInterval(function () { if (!document.hidden) load(false); }, 6000);

  var picked = null;
  file.addEventListener('change', function () {
    picked = null; fileInfo.textContent = '';
    var f = file.files && file.files[0]; if (!f) return;
    if (['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'].indexOf(f.type) < 0) { fileInfo.textContent = 'Only JPG, PNG, WEBP, GIF images or PDF files.'; file.value = ''; return; }
    if (f.size > 4 * 1024 * 1024) { fileInfo.textContent = 'That file is bigger than 4 MB.'; file.value = ''; return; }
    var rd = new FileReader();
    rd.onload = function () { picked = { name: f.name, type: f.type, data: String(rd.result).split(',')[1] }; fileInfo.textContent = 'Ready to share: ' + f.name + ' (' + size(f.size) + '). It will be checked first.'; };
    rd.readAsDataURL(f);
  });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!age.checked) { say('Please confirm you are 16 or older.', true); return; }
    var t = text.value.trim(); if (!t && !picked) { say('Write a message or choose a file.', true); return; }
    set('ea_nick', name.value.trim().slice(0, 30)); set('ea_age16', '1');
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true; say('Checking your message…');
    fetch(API + '?a=post', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room: room, name: name.value.trim(), text: t, age16: true, file: picked }) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        if (x.j.status === 'posted') { text.value = ''; file.value = ''; picked = null; fileInfo.textContent = ''; say('Posted.'); var e = list.querySelector('.cmempty'); if (e) e.remove(); render(x.j.msg); if (x.j.msg.t > last) last = x.j.msg.t; list.scrollTop = list.scrollHeight; }
        else if (x.j.status === 'held') { text.value = ''; file.value = ''; picked = null; fileInfo.textContent = ''; say(x.j.message); }
        else say(x.j.message || 'Could not post. Please try again.', true);
      })
      .catch(function () { say('Could not post. Check your connection and try again.', true); })
      .then(function () { btn.disabled = false; });
  });
  openRoom(room);
})();
