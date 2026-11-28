window.EA_MKCATS={"home": "Home and garden", "furniture": "Furniture", "electronics": "Electronics and computers", "phones": "Phones and tablets", "baby": "Baby and kids", "clothing": "Clothing and modest fashion", "books": "Books and study", "sport": "Sport and fitness", "tools": "Tools and DIY", "vehicles": "Cars, bikes and parts", "islamic": "Islamic books, prayer mats and decor", "free": "Free to a good home", "other": "Other", "wanted": "Wanted to buy", "jobs": "Jobs (casual and local)", "services": "Services (tutors, cleaners, tradies and more)", "lost": "Lost and found", "events": "Community events", "volunteer": "Volunteers needed", "fooddeal": "Food deals"};
// Buy and sell page: browse listings, sell an item, private chats between buyer and seller.
// All text from other people is shown with textContent (never as HTML). No money is handled by the site.
(function () {
  'use strict';
  if (!document.getElementById('mkapp')) return;
  var API = '/.netlify/functions/market';
  var CATS = window.EA_MKCATS || {};
  var STATES = { nsw: 'NSW', vic: 'VIC', qld: 'QLD', wa: 'WA', sa: 'SA', tas: 'TAS', act: 'ACT', nt: 'NT' };
  function $(id) { return document.getElementById(id); }
  function el(t, cls, txt) { var n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function key() {
    var k = get('ea_mkey', '');
    if (!/^[a-f0-9]{64}$/.test(k)) { var b = new Uint8Array(32); crypto.getRandomValues(b); k = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); set('ea_mkey', k); }
    return k;
  }
  function chats() { try { return JSON.parse(get('ea_mchats', '[]')) || []; } catch (e) { return []; } }
  function addChat(id, title) { var c = chats().filter(function (x) { return x.id !== id; }); c.unshift({ id: id, title: title, t: Date.now() }); set('ea_mchats', JSON.stringify(c.slice(0, 60))); }
  function post(a, body) {
    body = body || {}; body.key = key();
    return fetch(API + '?a=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._status = r.status; return j; }); });
  }
  function getJ(q) { return fetch(API + '?' + q).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); }); }
  function money(p, c) { var n = '$' + Number(p).toLocaleString('en-AU', { maximumFractionDigits: 2 }); if (c === 'jobs') return n + ' an hour'; if (c === 'wanted') return p === 0 ? 'Wanted' : 'Wanted, up to ' + n; if (c === 'services') return p === 0 ? 'Ask for a quote' : 'From ' + n; if (c === 'lost') return p === 0 ? 'Lost or found' : 'Reward ' + n; if (c === 'events') return p === 0 ? 'Free event' : 'Entry ' + n; if (c === 'volunteer') return 'Volunteer role'; if (c === 'fooddeal') return p > 0 ? p + '% off' : 'Special'; return p === 0 ? 'Free' : n; }
  function when(t) { var s = Math.round((Date.now() - t) / 1000); if (s < 3600) return Math.max(1, Math.floor(s / 60)) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; return Math.floor(s / 86400) + ' days ago'; }
  function photo(id) { return /^[a-z0-9]+$/.test(id || '') ? API + '?a=photo&id=' + id : ''; }
  function offline(box) { box.textContent = ''; box.appendChild(el('p', 'mkempty', 'Buy and sell works on the live website. It cannot load here.')); }

  // ---------- tabs ----------
  var tabs = document.querySelectorAll('.mktab'), panes = document.querySelectorAll('.mkpane');
  function show(name) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.tab === name)); });
    panes.forEach(function (p) { p.hidden = p.id !== 'mk-' + name; });
    if (name === 'mine') loadMine();
    if (name === 'browse') browse();
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.dataset.tab); history.replaceState(null, '', '#' + t.dataset.tab); }); });

  // ---------- browse ----------
  var grid = $('mkgrid'), fcat = $('mkfcat'), fstate = $('mkfstate'), fq = $('mkq'), count = $('mkcount');
  Object.keys(CATS).forEach(function (k) { fcat.appendChild(new Option(CATS[k], k)); $('mkcat').appendChild(new Option(CATS[k], k)); });
  Object.keys(STATES).forEach(function (k) { fstate.appendChild(new Option(STATES[k], k)); $('mkstate').appendChild(new Option(STATES[k], k)); });
  try { var _pc = new URLSearchParams(location.search).get('cat'); if (_pc && CATS[_pc]) { fcat.value = _pc; $('mkcat').value = _pc; setTimeout(function () { $('mkcat').dispatchEvent(new Event('change')); }, 0); } } catch (e) { }
  var myState = (get('ea_state', '') || '').toLowerCase(); if (STATES[myState]) { fstate.value = myState; $('mkstate').value = myState; }
  var bt = null;
  function browse() {
    var q = 'a=list&cat=' + encodeURIComponent(fcat.value) + '&state=' + encodeURIComponent(fstate.value) + '&q=' + encodeURIComponent(fq.value.trim());
    count.textContent = 'Loading…';
    getJ(q).then(function (j) {
      grid.textContent = '';
      var items = j.items || [];
      count.textContent = items.length ? (j.total + (j.total === 1 ? ' item' : ' items')) : '';
      if (!items.length) { grid.appendChild(el('p', 'mkempty', 'Nothing here yet. Be the first to list something!')); return; }
      items.forEach(function (it) {
        var c = el('button', 'mkcard' + (it.sold ? ' sold' : '')); c.type = 'button';
        var ph = el('div', 'mkph'); var src = photo(it.photo);
        if (src) { var im = el('img'); im.src = src; im.alt = ''; im.loading = 'lazy'; ph.appendChild(im); } else ph.appendChild(el('span', '', '🛍️'));
        c.appendChild(ph);
        if (it.featured) c.appendChild(el('span', 'mkbadge', 'Featured'));
        if (it.sold) c.appendChild(el('span', 'mkbadge sold', 'Sold'));
        c.appendChild(el('b', 'mkprice', money(it.price, it.cat)));
        c.appendChild(el('span', 'mktitle', it.title));
        c.appendChild(el('span', 'mut mkwhere', (it.suburb ? it.suburb + ', ' : '') + (STATES[it.state] || '') + ' · ' + when(it.t)));
        c.addEventListener('click', function () { openItem(it.id); });
        grid.appendChild(c);
      });
    }).catch(function () { count.textContent = ''; offline(grid); });
  }
  [fcat, fstate].forEach(function (x) { x.addEventListener('change', browse); });
  fq.addEventListener('input', function () { clearTimeout(bt); bt = setTimeout(browse, 350); });

  // ---------- one listing ----------
  var dlg = $('mkitem'), body = $('mkitembody'), pollT = null;
  function closeItem() { dlg.hidden = true; clearInterval(pollT); body.textContent = ''; if (location.hash.indexOf('#item-') === 0) history.replaceState(null, '', '#browse'); }
  $('mkclose').addEventListener('click', closeItem);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dlg.hidden) closeItem(); });
  function openItem(id, asSeller) {
    dlg.hidden = false; body.textContent = 'Loading…'; $('mkclose').focus();
    history.replaceState(null, '', '#item-' + id);
    getJ('a=item&id=' + encodeURIComponent(id)).then(function (j) {
      body.textContent = '';
      if (!j.item) { body.appendChild(el('p', '', j.message || 'This listing has ended or was removed.')); return; }
      var it = j.item;
      var pics = el('div', 'mkpics');
      (it.photos || []).forEach(function (p) { var im = el('img'); im.src = photo(p); im.alt = 'Photo of ' + it.title; pics.appendChild(im); });
      if (it.photos && it.photos.length) body.appendChild(pics);
      body.appendChild(el('h2', 'mkh', it.title));
      body.appendChild(el('p', 'mkbig', money(it.price, it.cat) + (it.sold ? ' · ' + (it.cat === 'jobs' ? 'Filled' : it.cat === 'wanted' ? 'Found' : 'Sold') : '')));
      if (it.abn) { var ab = el('p', 'mut'); ab.appendChild(document.createTextNode('ABN ' + it.abn + ': ')); var al = el('a', '', 'check it on the ABN Lookup'); al.href = 'https://abr.business.gov.au/ABN/View?abn=' + encodeURIComponent(it.abn); al.target = '_blank'; al.rel = 'noopener'; ab.appendChild(al); body.appendChild(ab); body.appendChild(el('p', 'mut', 'Pay must be at least the minimum wage or award rate. Never pay to get a job, and never send ID or bank details before you have a written offer.')); }
      if (it.cat === 'services') { var lc = el('p', 'mut'); lc.appendChild(document.createTextNode(it.lic ? 'Licence number given: ' + it.lic + '. ' : 'No licence number given. ')); var ll = el('a', '', 'Check a licence in your state'); ll.href = 'tradie-finder-australia.html#licence'; lc.appendChild(ll); body.appendChild(lc); }
      body.appendChild(el('p', 'mut', (CATS[it.cat] || '') + ' · ' + (it.suburb ? it.suburb + ', ' : '') + (STATES[it.state] || '') + ' · listed ' + when(it.t) + ' by ' + (it.name || 'Seller')));
      if (it.desc) body.appendChild(el('p', 'mkdesc', it.desc));
      var tips = el('details', 'mktips'); tips.appendChild(el('summary', '', 'Stay safe when buying and selling'));
      var ul = el('ul');
      ['Meet in a busy public place in daylight, and bring someone with you.', 'Check the item before you pay. For cars, run a PPSR check first.', 'Never pay a deposit to someone you have not met, and never accept or send gift cards, crypto or "upgrade fees".', 'Never share bank logins, one-time codes or ID documents.', 'Fake payment emails and screenshots are common. Check your own banking app before handing anything over.'].forEach(function (t) { ul.appendChild(el('li', '', t)); });
      tips.appendChild(ul); body.appendChild(tips);
      var chat = el('section', 'mkchat'); body.appendChild(chat);
      post('threads', { id: it.id }).then(function (t) {
        if (t.seller) sellerChats(chat, it); else buyerChat(chat, it);
      }).catch(function () { buyerChat(chat, it); });
      var rep = el('button', 'mkrep', 'Report this listing'); rep.type = 'button'; body.appendChild(rep);
      rep.addEventListener('click', function () {
        var f = el('div', 'mkrform'), sel = el('select'), go = el('button', 'btn', 'Send report'); go.type = 'button'; sel.setAttribute('aria-label', 'Why are you reporting this?');
        ['Not allowed', 'Looks like a scam', 'Fake, stolen or counterfeit', 'Rude or offensive', 'Something else'].forEach(function (r) { sel.appendChild(new Option(r, r)); });
        go.addEventListener('click', function () { go.disabled = true; post('report', { id: it.id, reason: sel.value }).then(function (r) { f.textContent = r.message || 'Thanks.'; }); });
        f.appendChild(sel); f.appendChild(go); rep.replaceWith(f);
      });
    }).catch(function () { offline(body); });
  }

  function thread(box, it, buyer) {
    var list = el('ol', 'mkmsgs'); box.appendChild(list);
    var f = el('form', 'mksend'), ta = el('textarea'), go = el('button', 'btn', 'Send'), st = el('p', 'mkstatus'); st.setAttribute('role', 'status');
    ta.rows = 2; ta.maxLength = 800; ta.setAttribute('aria-label', 'Your message'); ta.placeholder = buyer ? 'Reply to the buyer…' : 'Hi, is this still available?';
    go.type = 'submit'; f.appendChild(ta); f.appendChild(go); box.appendChild(f); box.appendChild(st);
    function load() {
      post('thread', { id: it.id, buyer: buyer }).then(function (j) {
        list.textContent = '';
        (j.msgs || []).forEach(function (m) { var li = el('li', m.mine ? 'mine' : 'theirs'); li.appendChild(el('span', '', m.text)); li.appendChild(el('small', 'mut', when(m.t))); list.appendChild(li); });
        if (!(j.msgs || []).length) list.appendChild(el('li', 'mut none', buyer ? 'No messages yet.' : 'Ask the seller a question. Only you and the seller can see this chat.'));
        list.scrollTop = list.scrollHeight;
      });
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var t = ta.value.trim(); if (!t) return;
      if (!buyer && get('ea_age18', '') !== '1') { if (!confirm18(st)) return; }
      go.disabled = true; st.textContent = 'Sending…';
      post('send', { id: it.id, buyer: buyer, text: t, name: get('ea_nick', '') || 'Buyer', age18: true }).then(function (j) {
        go.disabled = false;
        if (j.ok) { ta.value = ''; st.textContent = ''; if (!buyer) addChat(it.id, it.title); load(); } else st.textContent = j.message || 'Could not send. Please try again.';
      }).catch(function () { go.disabled = false; st.textContent = 'Could not send. Please check your connection.'; });
    });
    load(); clearInterval(pollT); pollT = setInterval(function () { if (!dlg.hidden && document.visibilityState === 'visible') load(); }, 8000);
  }
  function confirm18(st) {
    var ok = window.confirm('Buy and sell is for people aged 18 or over. Are you 18 or older?');
    if (ok) set('ea_age18', '1'); else st.textContent = 'You must be 18 or older to buy or sell.';
    return ok;
  }
  function buyerChat(box, it) {
    box.appendChild(el('h3', '', 'Message the seller'));
    if (it.sold) { box.appendChild(el('p', 'mut', 'This item is sold.')); return; }
    thread(box, it, '');
  }
  function sellerChats(box, it) {
    box.appendChild(el('h3', '', 'Messages from buyers'));
    post('threads', { id: it.id }).then(function (j) {
      var ts = j.threads || [];
      if (!ts.length) { box.appendChild(el('p', 'mut', 'No messages yet. Buyers can message you from this listing.')); return; }
      var nav = el('div', 'mkthreads'), pane = el('div'); box.appendChild(nav); box.appendChild(pane);
      ts.forEach(function (t, i) {
        var b = el('button', 'mkthread', t.name + ': ' + t.last.slice(0, 60)); b.type = 'button';
        b.addEventListener('click', function () { nav.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); pane.textContent = ''; thread(pane, it, t.buyer); });
        nav.appendChild(b); if (i === 0) setTimeout(function () { b.click(); }, 0);
      });
    });
  }

  // ---------- sell ----------
  var sf = $('mksell'), sst = $('mksellstatus'), files = $('mkphotos'), prev = $('mkprev'), pics = [];
  $('mkname').value = get('ea_nick', ''); $('mkage').checked = get('ea_age18', '') === '1';
  $('mkcat').addEventListener('change', function () {
    var c = this.value; if (c === 'free') $('mkprice').value = '0';
    var L = { jobs: ['Job title', 'Pay per hour in dollars (at least $26.44)', 'Hours, days, duties, skills needed, how to apply. Never ask applicants for money, ID or bank details.'], wanted: ['What do you want to buy?', 'Your budget in dollars (0 if open)', 'What you need, condition, when, and where you can pick up'], services: ['What service do you offer?', 'Price from, in dollars (0 for ask for a quote)', 'What you do, areas you cover, qualifications and insurance'], lost: ['What was lost or found? (for example a cat, keys, a wallet)', 'Reward in dollars (0 if none)', 'Where and when, and a short description. Do not post anyone\'s address, ID or card details. Hand found wallets and IDs to the police.'], events: ['Event name', 'Entry cost in dollars (0 if free)', 'Date, time, place, who it is for and how to join. No alcohol or gambling.'], fooddeal: ['Deal headline (for example 30% off lunch, 2 to 4pm weekdays)', 'Discount in % (0 if it is a set-price special)', 'Venue name, halal certifier and certificate number, the days and times, dine-in or takeaway, your best dishes and prices, and any conditions. No alcohol on the menu or in the deal.'], volunteer: ['Volunteer role', 'Put 0 (volunteer roles are unpaid)', 'Which charity or community group, what the role is, hours, and any checks needed (for example a Working With Children Check). Never ask volunteers for money.'] }[c] || ['What are you selling?', 'Price in dollars (0 if free)', 'Condition, size, age, any faults, pickup times'];
    document.querySelector('label[for="mktitle"]').textContent = L[0]; document.querySelector('label[for="mkprice"]').textContent = L[1]; $('mkdesc').placeholder = L[2];
    $('mkprice').step = c === 'jobs' ? '0.01' : '1'; $('mkprice').min = c === 'jobs' ? '26.44' : '0'; $('mkprice').max = c === 'volunteer' ? '0' : c === 'fooddeal' ? '70' : ''; if (c === 'volunteer') $('mkprice').value = '0';
    $('mkabnw').hidden = c !== 'jobs' && c !== 'fooddeal'; $('mkabn').required = c === 'jobs' || c === 'fooddeal'; $('mklicw').hidden = c !== 'services';
  });
  function shrink(file) {
    return new Promise(function (ok, bad) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return bad('Only JPG, PNG or WEBP photos.');
      if (file.size > 25e6) return bad('That photo is too big.');
      var img = new Image(), rd = new FileReader();
      img.onload = function () {
        var s = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var d = c.toDataURL('image/jpeg', 0.82); ok({ type: 'image/jpeg', data: d.split(',')[1], url: d });
      };
      img.onerror = function () { bad('That photo could not be read.'); };
      rd.onload = function () { img.src = rd.result; }; rd.onerror = function () { bad('That photo could not be read.'); };
      rd.readAsDataURL(file);
    });
  }
  files.addEventListener('change', function () {
    var list = Array.prototype.slice.call(files.files, 0, 3 - pics.length);
    Promise.all(list.map(shrink)).then(function (r) { pics = pics.concat(r).slice(0, 3); drawPrev(); files.value = ''; }).catch(function (m) { sst.textContent = m; });
  });
  function drawPrev() {
    prev.textContent = '';
    pics.forEach(function (p, i) { var w = el('div', 'mkpv'), im = el('img'), x = el('button', '', 'Remove'); im.src = p.url; im.alt = 'Photo ' + (i + 1); x.type = 'button';
      x.addEventListener('click', function () { pics.splice(i, 1); drawPrev(); }); w.appendChild(im); w.appendChild(x); prev.appendChild(w); });
    files.disabled = pics.length >= 3;
  }
  sf.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!$('mkage').checked) { sst.textContent = 'Please confirm you are 18 or older.'; return; }
    set('ea_age18', '1'); set('ea_nick', $('mkname').value.trim());
    var btn = sf.querySelector('button[type=submit]'); btn.disabled = true; sst.textContent = 'Checking your listing…';
    post('create', { title: $('mktitle').value, price: $('mkprice').value, cat: $('mkcat').value, abn: $('mkabn').value, lic: $('mklic').value, state: $('mkstate').value, suburb: $('mksuburb').value, desc: $('mkdesc').value, name: $('mkname').value,
      photos: pics.map(function (p) { return { type: p.type, data: p.data }; }), age18: true }).then(function (j) {
      btn.disabled = false;
      if (j.ok) { sf.reset(); pics = []; drawPrev(); $('mkname').value = get('ea_nick', ''); $('mkage').checked = true;
        sst.textContent = j.status === 'live' ? 'Your listing is live. Find it and your messages under My listings.' : (j.message || 'Thanks. A moderator will check your listing.'); }
      else sst.textContent = j.message || 'Could not list it. Please check the form and try again.';
    }).catch(function () { btn.disabled = false; sst.textContent = 'Buy and sell works on the live website. Please try there.'; });
  });

  // ---------- my listings and chats ----------
  function loadMine() {
    var box = $('mkmine'), cbox = $('mkmychats'); box.textContent = 'Loading…';
    post('mine').then(function (j) {
      box.textContent = '';
      var items = j.items || [];
      if (!items.length) box.appendChild(el('p', 'mut', 'You have not listed anything on this device yet.'));
      items.forEach(function (it) {
        var r = el('div', 'mkrow'), info = el('div');
        info.appendChild(el('b', '', it.title + ' · ' + money(it.price, it.cat)));
        var stt = it.status === 'ok' ? (it.sold ? 'Sold' : 'Live') : it.status === 'held' ? 'Waiting for a moderator' : 'Ended';
        info.appendChild(el('span', 'mut', ' ' + stt + ' · ' + it.chats + (it.chats === 1 ? ' chat' : ' chats')));
        r.appendChild(info);
        var acts = el('div', 'mkacts');
        function act(lbl, fn) { var b = el('button', 'btn', lbl); b.type = 'button'; b.addEventListener('click', fn); acts.appendChild(b); return b; }
        if (it.status === 'ok') act('Open and see messages', function () { openItem(it.id); });
        if (it.status === 'ok') act(it.sold ? 'Mark as available' : 'Mark as sold', function () { post('manage', { id: it.id, op: 'sold' }).then(loadMine); });
        if (it.status === 'expired' || it.status === 'ok') act('Renew for 30 days', function () { post('manage', { id: it.id, op: 'renew' }).then(loadMine); });
        var del = act('Delete', function () {
          if (del.dataset.sure !== '1') { del.dataset.sure = '1'; del.textContent = 'Tap again to delete'; return; }
          post('manage', { id: it.id, op: 'delete' }).then(loadMine);
        }); del.classList.add('mkdel');
        r.appendChild(acts); box.appendChild(r);
      });
    }).catch(function () { offline(box); });
    cbox.textContent = '';
    var c = chats();
    if (!c.length) cbox.appendChild(el('p', 'mut', 'Items you message a seller about appear here.'));
    c.forEach(function (x) { var b = el('button', 'mkthread', x.title); b.type = 'button'; b.addEventListener('click', function () { openItem(x.id); }); cbox.appendChild(b); });
  }

  // ---------- start ----------
  var h = location.hash.replace('#', '');
  if (h.indexOf('item-') === 0) { show('browse'); openItem(h.slice(5)); }
  else show(h === 'sell' || h === 'mine' ? h : 'browse');
})();
