window.EA_ROOMS={"general": "General chat", "newcomers": "New to Australia", "jobs-study": "Jobs and study", "parents": "Parents and families", "halal-food": "Food and recipes", "help": "Help each other", "ideas": "Ideas and suggestions"};
// Community page: a feed of posts by room, with replies, saved posts, search and checked file sharing.
// All text is shown with textContent (never as HTML). Works with the same list / post / report calls as before.
(function () {
  'use strict';
  if (!document.getElementById('cmform')) return;
  var API = '/.netlify/functions/community';
  var ROOMS = window.EA_ROOMS || {};
  var room = Object.keys(ROOMS)[0], last = 0, timer = null, seen = {}, live = true, msgs = [], newest = true, query = '', onlySaved = false, replyTo = null;
  function $(id) { return document.getElementById(id); }
  function el(t, cls, txt) { var n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function svg(d) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var IC = { reply: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h9a7 7 0 0 1 7 7v3"/>'), save: svg('<path d="M6 4h12v16l-6-4-6 4z"/>'), flag: svg('<path d="M5 21V4h11l-1.5 4L16 12H5"/>'), clip: svg('<path d="M20 11.5l-8.2 8.2a5 5 0 0 1-7-7l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7L9.8 17.1a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/>'), send: svg('<path d="M4 12l16-8-6 16-3-7z"/>'), file: svg('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>'), search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>') };
  var list = $('cmlist'), status = $('cmstatus'), form = $('cmform'), text = $('cmtext'), name = $('cmname'), age = $('cmage'), file = $('cmfile'), fileInfo = $('cmfileinfo');
  name.value = get('ea_nick', ''); age.checked = get('ea_age16', '') === '1';
  var saved = {}; try { saved = JSON.parse(get('ea_cmsaved', '{}')) || {}; } catch (e) { saved = {}; }
  function say(t, bad) { status.textContent = t; status.className = 'cmstatus' + (bad ? ' bad' : ''); }
  function when(t) { var s = Math.round((Date.now() - t) / 1000); if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; if (s < 604800) return Math.floor(s / 86400) + ' d ago'; return new Date(t).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }); }
  function size(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function hue(n) { var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360; return h; }
  function initials(n) { var p = n.trim().split(/\s+/); return ((p[0] || 'G').charAt(0) + (p[1] ? p[1].charAt(0) : '')).toUpperCase(); }
  function avatar(n) { var a = el('span', 'cmav', initials(n)); a.style.setProperty('--h', hue(n)); a.setAttribute('aria-hidden', 'true'); return a; }

  // layout: toolbar above the feed, composer first
  var main = form.parentNode;
  form.classList.add('cmcomposer'); main.insertBefore(form, list);
  var bar = el('div', 'cmbar');
  var sw = el('label', 'cmsearch'); sw.innerHTML = IC.search; var sq = el('input'); sq.type = 'search'; sq.placeholder = 'Search this room'; sq.setAttribute('aria-label', 'Search posts in this room'); sw.appendChild(sq);
  var bsort = el('button', 'cmchip', 'Newest first'); bsort.type = 'button'; bsort.setAttribute('aria-pressed', 'true');
  var bsaved = el('button', 'cmchip', 'Saved'); bsaved.type = 'button'; bsaved.setAttribute('aria-pressed', 'false');
  var count = el('span', 'cmcount mut', '');
  bar.appendChild(sw); bar.appendChild(bsort); bar.appendChild(bsaved); bar.appendChild(count); main.insertBefore(bar, list);
  var rbox = el('div', 'cmreplying'); rbox.hidden = true; form.insertBefore(rbox, text.previousElementSibling || text);
  var cnt = el('span', 'cmchars mut', '0 / 1000'); text.parentNode.insertBefore(cnt, text.nextSibling);
  var sub = form.querySelector('button[type=submit]'); sub.classList.add('cmsend'); sub.innerHTML = IC.send + '<span>Post</span>';
  text.addEventListener('input', function () { cnt.textContent = text.value.length + ' / 1000'; text.style.height = 'auto'; text.style.height = Math.min(220, text.scrollHeight + 2) + 'px'; });
  // composer: one tidy card. Message box first; name, file and rules open when you start to write.
  (function () {
    form.classList.add('cmc2');
    var lbN = form.querySelector('label[for=cmname]'), lbT = form.querySelector('label[for=cmtext]'), att = form.querySelector('.cmattach'), ageL = form.querySelector('.cmagel');
    if (lbN) lbN.classList.add('cmsr'); if (lbT) lbT.classList.add('cmsr');
    var top = el('div', 'cmtop'), av = el('span', 'cmav cmav-me', 'G'); av.setAttribute('aria-hidden', 'true');
    name.placeholder = 'Nickname, not your full name'; name.setAttribute('aria-label', 'Your nickname (do not use your full name)');
    top.appendChild(av); top.appendChild(name);
    function me() { var n = name.value.trim() || 'Guest'; av.textContent = initials(n); av.style.setProperty('--h', hue(n)); }
    name.addEventListener('input', me); me();
    var more = el('div', 'cmmore'), foot = el('div', 'cmfoot');
    if (att) { var fi = att.querySelector('input'); att.textContent = ''; att.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.5l-8.5 8.5a6 6 0 0 1-8.5-8.5L13 3.5a4 4 0 0 1 5.7 5.7L10 18a2 2 0 0 1-2.8-2.8l8-8"/></svg><span>Photo or PDF</span>'; fi.classList.add('cmsr'); fi.setAttribute('aria-label', 'Add an image or PDF, optional, up to 4 MB'); att.appendChild(fi); att.classList.add('cmpill'); foot.appendChild(att); }
    foot.appendChild(cnt); foot.appendChild(sub);
    more.appendChild(top); if (fileInfo) more.appendChild(fileInfo); if (ageL) more.appendChild(ageL); more.appendChild(foot);
    text.parentNode.insertBefore(more, text.nextSibling); form.appendChild(status);
    var rn = $('cmroomname');
    function ph() { text.placeholder = 'Write a message'; text.setAttribute('aria-label', 'Your message in ' + ((rn && rn.textContent) || 'this room')); }
    ph(); if (rn && window.MutationObserver) new MutationObserver(ph).observe(rn, { childList: true, characterData: true, subtree: true });
    function open() { form.classList.add('open'); }
    form.addEventListener('focusin', open); if (text.value) open();
    if (ageL && !ageL.querySelector('a')) { var ra = el('a', '', 'Read the rules'); ra.href = 'community-rules.html'; ageL.appendChild(document.createTextNode(' ')); ageL.appendChild(ra); }
  })();
  sq.addEventListener('input', function () { query = sq.value.trim().toLowerCase(); draw(); });
  bsort.addEventListener('click', function () { newest = !newest; bsort.textContent = newest ? 'Newest first' : 'Oldest first'; draw(); });
  bsaved.addEventListener('click', function () { onlySaved = !onlySaved; bsaved.setAttribute('aria-pressed', onlySaved ? 'true' : 'false'); draw(); });
  function setReply(m) {
    replyTo = m; rbox.textContent = '';
    if (!m) { rbox.hidden = true; return; }
    rbox.hidden = false; rbox.appendChild(el('span', '', 'Replying to ' + (m.name || 'Guest')));
    var x = el('button', 'cmx', 'Cancel'); x.type = 'button'; x.addEventListener('click', function () { setReply(null); }); rbox.appendChild(x);
    form.scrollIntoView({ block: 'center', behavior: 'smooth' }); text.focus();
  }
  // a reply is an ordinary post whose first line names the post it answers
  function parse(t) { var m = /^Reply to ([^:\n]{1,30}): "([^\n]{0,90})"\n([\s\S]*)$/.exec(t || ''); return m ? { to: m[1], quote: m[2], body: m[3] } : { body: t || '' }; }

  function card(m) {
    var li = el('li', 'cmpost'); li.dataset.id = m.id;
    var nm = m.name || 'Guest', p = parse(m.text);
    var head = el('div', 'cmhead'); head.appendChild(avatar(nm));
    var who = el('div', 'cmwho'); who.appendChild(el('b', '', nm)); who.appendChild(el('span', 'mut', when(m.t) + ' in ' + (ROOMS[room] || 'Community'))); head.appendChild(who); li.appendChild(head);
    if (p.to) { var q = el('blockquote', 'cmquote'); q.appendChild(el('b', '', p.to)); q.appendChild(el('span', '', p.quote)); li.appendChild(q); }
    if (p.body) li.appendChild(el('p', 'cmtext', p.body));
    if (m.file && /^[a-z0-9]+$/.test(m.file.id)) {
      var src = API + '?a=file&id=' + m.file.id;
      if (m.file.type === 'application/pdf') { var a = el('a', 'cmfile'); a.innerHTML = IC.file; a.appendChild(el('span', '', m.file.name + ' (' + size(m.file.size) + ')')); a.href = src; a.setAttribute('download', m.file.name); li.appendChild(a); }
      else { var im = el('img', 'cmimg'); im.src = src; im.alt = 'Image shared by ' + nm; im.loading = 'lazy'; li.appendChild(im); }
    }
    var acts = el('div', 'cmacts');
    function act(cls, icon, label, fn) { var b = el('button', 'cmact ' + cls); b.type = 'button'; b.innerHTML = icon; b.appendChild(el('span', '', label)); b.addEventListener('click', fn); acts.appendChild(b); return b; }
    act('', IC.reply, 'Reply', function () { setReply(m); });
    var sv = act('cmsv', IC.save, saved[m.id] ? 'Saved' : 'Save', function () { if (saved[m.id]) delete saved[m.id]; else saved[m.id] = 1; set('ea_cmsaved', JSON.stringify(saved)); sv.lastChild.textContent = saved[m.id] ? 'Saved' : 'Save'; sv.setAttribute('aria-pressed', saved[m.id] ? 'true' : 'false'); if (onlySaved) draw(); });
    sv.setAttribute('aria-pressed', saved[m.id] ? 'true' : 'false');
    act('cmrep', IC.flag, 'Report', function () {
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
    li.appendChild(acts);
    return li;
  }
  function empty(t, s) { var li = el('li', 'cmempty'); li.appendChild(el('b', '', t)); if (s) li.appendChild(el('span', 'mut', s)); return li; }
  // starter prompts: tap one and it goes into the message box, ready to edit
  var START = {
    general: ['Hello, I am new here.', 'What is one thing you wish you knew sooner about living in Australia?', 'Can anyone suggest a free family day out near me?'],
    newcomers: ['I arrived this month. What should I set up first?', 'How did you find your first rental?', 'What surprised you most in your first year?'],
    'jobs-study': ['Any tips for a first job interview in Australia?', 'How did you get your overseas qualification recognised?', 'Which short course helped you most?'],
    parents: ['How did you choose a school or child care?', 'What are good low-cost school holiday activities?', 'Any tips for a first baby in Australia?'],
    'halal-food': ['What is your easiest weeknight dinner?', 'Where do you buy good value groceries?', 'Can someone share a lunchbox idea kids will eat?'],
    help: ['Can someone explain how this form works?', 'I need help understanding a bill.', 'Who do I call about a problem with my rental?'],
    ideas: ['A guide I would like to see on Sleepy Possum is', 'One thing that would make this site easier is', 'A tool I wish Sleepy Possum had is']
  };
  function starters() {
    var li = el('li', 'cmstart'); li.appendChild(el('b', '', 'Not sure what to write? Tap one to start.'));
    var box = el('div', 'cmstartrow');
    (START[room] || START.general).forEach(function (t) {
      var b = el('button', 'cmstartb', t); b.type = 'button';
      b.addEventListener('click', function () { text.value = t + (/[.?]$/.test(t) ? '' : ' '); text.dispatchEvent(new Event('input', { bubbles: true })); form.classList.add('open'); form.scrollIntoView({ block: 'center', behavior: 'smooth' }); text.focus(); try { text.setSelectionRange(text.value.length, text.value.length); } catch (e) {} });
      box.appendChild(b);
    });
    li.appendChild(box); return li;
  }
  function draw() {
    list.textContent = '';
    var a = msgs.filter(function (m) { if (onlySaved && !saved[m.id]) return false; if (!query) return true; return ((m.name || '') + ' ' + (m.text || '')).toLowerCase().indexOf(query) > -1; });
    a.sort(function (x, y) { return newest ? y.t - x.t : x.t - y.t; });
    count.textContent = msgs.length ? (a.length === msgs.length ? msgs.length + (msgs.length === 1 ? ' post' : ' posts') : a.length + ' of ' + msgs.length) : '';
    if (!live) { list.appendChild(empty('The community opens on the live website.', 'In this preview, posts cannot be sent or loaded.')); list.appendChild(starters()); return; }
    if (!msgs.length) { list.appendChild(empty('No posts here yet.', 'Be the first to say hello or ask a question.')); list.appendChild(starters()); return; }
    if (!a.length) { list.appendChild(empty(onlySaved ? 'No saved posts in this room.' : 'Nothing matches that search.', onlySaved ? 'Tap Save on a post to keep it here.' : 'Try a shorter word.')); return; }
    a.forEach(function (m) { list.appendChild(card(m)); });
  }
  function add(m) { if (seen[m.id]) return false; seen[m.id] = 1; msgs.push(m); if (m.t > last) last = m.t; return true; }
  function skeleton() { list.textContent = ''; for (var i = 0; i < 3; i++) { var li = el('li', 'cmpost cmskel'); li.appendChild(el('span', 'sk a')); li.appendChild(el('span', 'sk b')); li.appendChild(el('span', 'sk c')); list.appendChild(li); } }
  function load(first) {
    if (!live) { if (first) draw(); return; }
    fetch(API + '?a=list&room=' + encodeURIComponent(room) + '&after=' + last, { headers: { 'Accept': 'application/json' } })
      .then(function (r) { if (r.status === 404 || r.status === 503) throw 'off'; if (!r.ok) throw r.status; return r.json(); })
      .then(function (j) { var n = 0; (j.msgs || []).forEach(function (m) { if (add(m)) n++; }); if (first || n) draw(); if (first) say(''); })
      .catch(function (e) { if (e === 'off' || e === 'TypeError' || first) { live = false; showOff(); } });
  }
  function showOff() { clearInterval(timer); draw(); sub.disabled = true; say(''); }
  function openRoom(r) {
    room = r; last = 0; seen = {}; msgs = []; setReply(null); skeleton(); say('');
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
    if (replyTo) { var q = parse(replyTo.text).body.replace(/\s+/g, ' ').slice(0, 80); t = ('Reply to ' + (replyTo.name || 'Guest').slice(0, 30) + ': "' + q + '"\n' + t).slice(0, 1000); }
    set('ea_nick', name.value.trim().slice(0, 30)); set('ea_age16', '1');
    sub.disabled = true; say('Checking your post…');
    fetch(API + '?a=post', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room: room, name: name.value.trim(), text: t, age16: true, file: picked }) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        function clear() { text.value = ''; text.style.height = ''; cnt.textContent = '0 / 1000'; file.value = ''; picked = null; fileInfo.textContent = ''; setReply(null); }
        if (x.j.status === 'posted') { clear(); say('Posted.'); add(x.j.msg); draw(); }
        else if (x.j.status === 'held') { clear(); say(x.j.message); }
        else say(x.j.message || 'Could not post. Please try again.', true);
      })
      .catch(function () { say('Could not post. Check your connection and try again.', true); })
      .then(function () { sub.disabled = false; });
  });
  openRoom(room);
})();
