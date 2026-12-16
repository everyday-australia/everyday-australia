/* Sleepy Possum: pet tools. Food safety checker, pet cost calculator, pet profiles with care reminders (.ics).
   Everything is saved on this device only. Food list from RSPCA Australia, Agriculture Victoria and RSPCA NSW guidance. */
(function () {
  'use strict';
  var d = document, KEY = 'ea_pets';
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function ld(dt) { var z = new Date(dt.getTime() - dt.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 10); }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  /* ---------- 1. Can my pet eat this? ---------- */
  var BAD = [
    [/chocolate|cocoa|brownie|mud cake/, 'Chocolate', 'Toxic to dogs and cats. Dark and baking chocolate are the most dangerous.'],
    [/onion|garlic|chive|leek|shallot|spring onion|gravy|stuffing|baby food/, 'Onions, garlic, chives and leeks', 'Toxic to dogs and cats, raw, cooked or powdered (check gravy, stuffing and some baby food).'],
    [/grape|raisin|sultana|currant|fruit cake|christmas pudding|mince pie|hot cross/, 'Grapes, raisins, sultanas and currants', 'Can cause kidney failure in dogs, even in small amounts.'],
    [/macadamia/, 'Macadamia nuts', 'Toxic to dogs.'],
    [/xylitol|sugar.?free|chewing gum|\bgum\b|lolly|lollies|diet/, 'Xylitol (in sugar-free gum and lollies)', 'Can cause dangerously low blood sugar and liver failure in dogs.'],
    [/coffee|caffeine|energy drink|\btea\b|cola/, 'Caffeine', 'Toxic to dogs and cats.'],
    [/avocado/, 'Avocado', 'Can make pets sick, and is especially dangerous for birds and rabbits.'],
    [/cooked bone|chicken bone|bone/, 'Cooked bones', 'Can splinter and damage the throat and gut. Never give cooked bones.'],
    [/dough|yeast/, 'Raw bread dough and yeast', 'Can expand in the stomach and make pets very sick.'],
    [/tomato/, 'Tomato (for cats)', 'Tomatoes and the plant are a risk for cats.'],
    [/lily|lilies/, 'Lilies (for cats)', 'Extremely toxic to cats: even pollen or vase water can cause kidney failure. Go to a vet straight away.'],
    [/paracetamol|panadol/, 'Paracetamol', 'Highly poisonous to cats, even a tiny amount, and dangerous for dogs.'],
    [/ibuprofen|nurofen|aspirin|anti.?inflam/, 'Ibuprofen and similar pain medicines', 'Toxic to dogs and cats. Never give human medicine unless your vet says so.'],
    [/rat bait|mouse bait|rat poison|snail bait|rodent/, 'Rat, mouse and snail bait', 'An emergency. Signs can be delayed by days. Call a vet now.'],
    [/flea/, 'Dog flea treatments on cats', 'Some dog flea products are highly toxic to cats. Only use products made for the right animal and weight.'],
    [/mushroom/, 'Wild mushrooms', 'Some are deadly. Call the Animal Poisons Helpline or a vet.'],
    [/alcohol|beer|wine/, 'Alcohol', 'Toxic to pets.']
  ];
  function food(root) {
    var box = el('div', 'petfood');
    var lab = el('label', null, 'Type a food, plant or medicine'); var inp = el('input'); inp.type = 'search'; inp.placeholder = 'for example grapes, onion, lilies'; inp.setAttribute('aria-label', 'Food, plant or medicine');
    var out = el('div', 'pfout'); out.setAttribute('aria-live', 'polite');
    lab.appendChild(inp); box.appendChild(lab); box.appendChild(out);
    function check() {
      var q = inp.value.trim().toLowerCase(); out.innerHTML = '';
      if (q.length < 3) return;
      var hits = BAD.filter(function (b) { return b[0].test(q); });
      if (hits.length) {
        hits.forEach(function (h) { var p = el('p', 'pfbad'); p.appendChild(el('b', null, 'Danger: ' + h[1] + '. ')); p.appendChild(d.createTextNode(h[2])); out.appendChild(p); });
        var c = el('p', 'pfcall'); c.innerHTML = 'Already eaten? Call your vet or the <a href="tel:1300869738">Animal Poisons Helpline 1300 869 738</a> now.'; out.appendChild(c);
      } else {
        out.appendChild(el('p', 'pfok', 'Not on our danger list, but that does not make it safe. Keep human food as a rare treat, plain and in small amounts, and ask your vet first.'));
      }
    }
    inp.addEventListener('input', check); root.appendChild(box);
  }

  /* ---------- 2. What will my pet cost? ---------- */
  var PRE = {
    cat: { food: 15, vet: 300, para: 15, ins: 0, groom: 0, other: 10, setup: 400 },
    dog: { food: 25, vet: 400, para: 25, ins: 0, groom: 30, other: 15, setup: 600 },
    bird: { food: 5, vet: 100, para: 0, ins: 0, groom: 0, other: 5, setup: 200 },
    fish: { food: 3, vet: 0, para: 0, ins: 0, groom: 0, other: 8, setup: 250 },
    rabbit: { food: 12, vet: 200, para: 5, ins: 0, groom: 0, other: 8, setup: 300 }
  };
  var F = [['food', 'Food and treats, per week'], ['vet', 'Vet checks and vaccines, per year'], ['para', 'Flea, tick and worm treatment, per month'], ['ins', 'Pet insurance, per month (optional)'], ['groom', 'Grooming, per month'], ['other', 'Litter, toys and other, per month'], ['setup', 'Setting up (bed, carrier, bowls, registration), one-off']];
  function cost(root) {
    var PETS = [['cat', 'Cat', '1518791841217-8f162f1e1131'], ['dog', 'Dog', '1543466835-00a7907e9de1'], ['bird', 'Bird', '1552728089-57bdde30beb3'], ['rabbit', 'Rabbit', '1548767797-d8c844163c4c'], ['fish', 'Fish', '']];
    var COL = { food: '#38bdf8', vet: '#f472b6', para: '#a78bfa', ins: '#fbbf24', groom: '#34d399', other: '#fb923c' }, MAX = { food: 80, vet: 1500, para: 80, ins: 150, groom: 200, other: 150, setup: 3000 };
    var w = el('div', 'petcost pc2'), cur = 'cat', ins = {}, rng = {};
    var pick = el('div', 'pcpick'); pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'Type of pet');
    PETS.forEach(function (p) { var bt = el('button', 'pcpet'); bt.type = 'button'; bt.dataset.p = p[0]; if (p[2]) { var im = d.createElement('img'); im.src = 'ph/' + p[2] + '.webp'; im.alt = ''; im.loading = 'lazy'; bt.appendChild(im); } else { var ic = el('i', 'pcico'); ic.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 24c6-9 16-12 25-8 4 2 7 5 9 8-2 3-5 6-9 8-9 4-19 1-25-8z" fill="#fff" opacity=".95"/><path d="M40 24l6-7v14z" fill="#fff" opacity=".8"/><circle cx="15" cy="21" r="2.2" fill="#0b1b3a"/></svg>'; bt.appendChild(ic); } bt.appendChild(el('span', null, p[1])); pick.appendChild(bt); });
    w.appendChild(pick);
    var grid = el('div', 'pcgrid');
    F.forEach(function (f) { var box = el('div', 'pcf'), l = el('label', null, f[1]), i = el('input'), r = el('input'), row = el('div', 'pcrow'), dot = el('i', 'pcdot');
      if (COL[f[0]]) dot.style.background = COL[f[0]]; else dot.style.background = '#94a3b8';
      i.type = 'number'; i.min = 0; i.step = 1; i.inputMode = 'decimal'; i.setAttribute('aria-label', f[1] + ' in dollars'); r.type = 'range'; r.min = 0; r.max = MAX[f[0]]; r.step = f[0] === 'setup' || f[0] === 'vet' ? 10 : 1; r.setAttribute('aria-label', f[1] + ' slider');
      r.addEventListener('input', function () { i.value = r.value; calc(); }); i.addEventListener('input', function () { r.value = i.value; calc(); });
      ins[f[0]] = i; rng[f[0]] = r; l.insertBefore(dot, l.firstChild); box.appendChild(l); row.appendChild(el('b', 'pcd', '$')); row.appendChild(i); row.appendChild(r); box.appendChild(row); grid.appendChild(box); });
    w.appendChild(grid);
    var out = el('div', 'pcout pcres'); out.setAttribute('aria-live', 'polite');
    function fill() { var p = PRE[cur]; F.forEach(function (f) { ins[f[0]].value = p[f[0]]; rng[f[0]].value = p[f[0]]; }); [].forEach.call(pick.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.p === cur)); }); calc(); }
    function v(k) { return Math.max(0, parseFloat(ins[k].value) || 0); }
    function whole(n) { return '$' + Math.round(n).toLocaleString('en-AU'); }
    function calc() {
      var parts = { food: v('food') * 52, vet: v('vet'), para: v('para') * 12, ins: v('ins') * 12, groom: v('groom') * 12, other: v('other') * 12 }, year = 0, k; for (k in parts) year += parts[k];
      var NAME = { food: 'Food', vet: 'Vet', para: 'Flea, tick, worm', ins: 'Insurance', groom: 'Grooming', other: 'Other' };
      var bar = '', leg = ''; for (k in parts) if (parts[k] > 0) { var pc = parts[k] / (year || 1) * 100; bar += '<i style="width:' + pc.toFixed(1) + '%;background:' + COL[k] + '"></i>'; leg += '<span><i style="background:' + COL[k] + '"></i>' + NAME[k] + ' ' + money(parts[k]) + '</span>'; }
      out.innerHTML = '<div class="pcnums"><div><b>' + whole(year / 52) + '</b><span>a week</span></div><div class="main"><b>' + whole(year / 12) + '</b><span>a month</span></div><div><b>' + whole(year) + '</b><span>a year</span></div></div>' +
        '<div class="pcbar">' + bar + '</div><div class="pcleg">' + leg + '</div>' +
        '<p class="pcset">Plus <b>' + money(v('setup')) + '</b> to set up. Over 10 years that is about <b>' + money(year * 10 + v('setup')) + '</b>.</p>' +
        '<p class="mut">Starting numbers are rough examples, not quotes. Change them to your own prices. Keep some savings for surprise vet bills, which can cost hundreds or more.</p>';
    }
    pick.addEventListener('click', function (e) { var b = e.target.closest('.pcpet'); if (b) { cur = b.dataset.p; fill(); } });
    root.appendChild(w); root.appendChild(out); fill();
  }

  /* ---------- 3. My pets and care reminders ---------- */
  var JOBS = [['flea', 'Flea, tick and worm treatment', 30], ['vacc', 'Vaccination or yearly vet check', 365], ['groom', 'Grooming or nail trim', 42], ['food', 'Buy more food', 14]];
  var TYPES = [['Cat', '1518791841217-8f162f1e1131'], ['Dog', '1543466835-00a7907e9de1'], ['Bird', '1552728089-57bdde30beb3'], ['Rabbit', '1548767797-d8c844163c4c'], ['Fish', ''], ['Other', '']];
  var ICO = { Fish: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 24c6-9 16-12 25-8 4 2 7 5 9 8-2 3-5 6-9 8-9 4-19 1-25-8z" fill="#fff" opacity=".95"/><path d="M40 24l6-7v14z" fill="#fff" opacity=".8"/><circle cx="15" cy="21" r="2.2" fill="#0b1b3a"/><path d="M24 17c3 4 3 10 0 14" fill="none" stroke="#0b1b3a" stroke-width="1.6" stroke-linecap="round" opacity=".45"/></svg>', Other: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#fff"><ellipse cx="24" cy="31" rx="9" ry="7.5"/><circle cx="12" cy="21" r="4"/><circle cx="20" cy="13" r="4.2"/><circle cx="29" cy="13" r="4.2"/><circle cx="36" cy="21" r="4"/></g></svg>' };
  function avatar(type, cls) { var a = el('span', cls || 'ppav'), t = TYPES.filter(function (x) { return x[0] === type; })[0] || TYPES[5]; if (t[1]) { var im = d.createElement('img'); im.src = 'ph/' + t[1] + '.webp'; im.alt = ''; im.loading = 'lazy'; a.appendChild(im); } else a.innerHTML = ICO[t[0]] || ICO.Other; return a; }
  function field(label, input, hint) { var l = el('label', 'ppf'); l.appendChild(el('span', 'ppfl', label)); l.appendChild(input); if (hint) l.appendChild(el('small', null, hint)); return l; }
  function pets(root) {
    var wrap = el('div', 'mypets'), list = el('div', 'pplist'), form = el('form', 'ppform ppnew'), type = 'Cat';
    form.setAttribute('aria-label', 'Add a pet');
    form.appendChild(el('p', 'ppstep', 'Add a pet'));
    var types = el('div', 'pptypes'); types.setAttribute('role', 'radiogroup'); types.setAttribute('aria-label', 'Type of pet');
    TYPES.forEach(function (t) { var b = el('button', 'pptype'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', t[0] === type ? 'true' : 'false'); b.appendChild(avatar(t[0], 'pptav')); b.appendChild(el('span', null, t[0]));
      b.onclick = function () { type = t[0]; [].forEach.call(types.children, function (c) { c.setAttribute('aria-checked', c === b ? 'true' : 'false'); }); nm.focus(); };
      types.appendChild(b); });
    form.appendChild(types);
    var nm = el('input'); nm.placeholder = 'For example Milo'; nm.maxLength = 30; nm.required = true; nm.autocomplete = 'off';
    var vet = el('input'); vet.placeholder = 'Clinic name'; vet.maxLength = 60; vet.autocomplete = 'off';
    var ph = el('input'); ph.type = 'tel'; ph.placeholder = 'Clinic phone'; ph.maxLength = 20; ph.inputMode = 'tel'; ph.autocomplete = 'off';
    var grid = el('div', 'ppgrid'); grid.appendChild(field("Pet's name", nm)); grid.appendChild(field('Vet clinic (optional)', vet)); grid.appendChild(field('Vet phone (optional)', ph));
    form.appendChild(grid);
    var add = el('button', 'btn ppadd'); add.type = 'submit'; add.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'; add.appendChild(el('span', null, 'Add pet'));
    form.appendChild(add);
    form.addEventListener('submit', function (e) { e.preventDefault(); if (!nm.value.trim()) { nm.focus(); return; } var a = load(); a.push({ id: Date.now(), n: nm.value.trim(), t: type, v: vet.value.trim(), ph: ph.value.trim(), due: {} }); save(a); form.reset(); draw(); list.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    wrap.appendChild(list); wrap.appendChild(form); root.appendChild(wrap);
    function draw() {
      var a = load(); list.innerHTML = '';
      if (!a.length) {
        var em = el('div', 'ppempty'); em.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><ellipse cx="24" cy="31" rx="9" ry="7.5"/><circle cx="12" cy="21" r="4"/><circle cx="20" cy="13" r="4.2"/><circle cx="29" cy="13" r="4.2"/><circle cx="36" cy="21" r="4"/></g></svg>';
        var bx = el('div'); bx.appendChild(el('b', null, 'No pets added yet')); var ul0 = el('ul');
        ['Keep your vet’s name and phone one tap away', 'See when flea, worm and vaccination jobs are due', 'Send the reminders to your phone calendar'].forEach(function (x) { ul0.appendChild(el('li', null, x)); });
        bx.appendChild(ul0); em.appendChild(bx); list.appendChild(em); return; }
      var today = new Date(); today.setHours(0, 0, 0, 0);
      a.forEach(function (p) {
        var c = el('div', 'ppcard'), hd = el('div', 'pphead'), tx = el('div');
        hd.appendChild(avatar(p.t)); tx.appendChild(el('h3', null, p.n)); tx.appendChild(el('p', 'mut', p.t + (p.v ? ' · Vet: ' + p.v : ''))); hd.appendChild(tx);
        var tel = (p.ph || '').replace(/[^\d+]/g, '');
        if (tel.length >= 8) { var call = el('a', 'ppcall'); call.href = 'tel:' + tel; call.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.25c1.1.37 2.3.57 3.6.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z" fill="currentColor"/></svg>'; call.appendChild(el('span', null, 'Call vet')); hd.appendChild(call); }
        c.appendChild(hd);
        var ul = el('ul', 'ppjobs');
        JOBS.forEach(function (j) {
          var li = el('li'), due = p.due[j[0]], pill = el('span', 'pppill'), tx2 = el('div', 'ppjt');
          tx2.appendChild(el('b', null, j[1]));
          if (due) { var dd = new Date(due + 'T00:00:00'), n = Math.round((dd - today) / 864e5); pill.textContent = n < 0 ? 'Overdue by ' + (-n) + (n === -1 ? ' day' : ' days') : n === 0 ? 'Due today' : 'Due in ' + n + (n === 1 ? ' day' : ' days'); pill.className += n <= 0 ? ' due' : n <= 7 ? ' soon' : ' ok'; if (n <= 0) li.className = 'ppdue'; }
          else { pill.textContent = 'Not set yet'; pill.className += ' none'; }
          tx2.appendChild(pill); li.appendChild(tx2);
          var b = el('button', 'chip ppdone', 'Done today'); b.type = 'button';
          b.onclick = function () { var x = load(), q = x.find(function (y) { return y.id === p.id; }); var nd = new Date(); nd.setDate(nd.getDate() + j[2]); q.due[j[0]] = ld(nd); save(x); draw(); };
          li.appendChild(b); ul.appendChild(li);
        });
        c.appendChild(ul);
        var note = el('p', 'ppnote'); note.hidden = true; note.setAttribute('role', 'status');
        var row = el('p', 'hrow ppacts'), ics = el('button', 'btn', 'Add reminders to my calendar'), del = el('button', 'chip', 'Remove'); ics.type = del.type = 'button';
        ics.onclick = function () { if (!cal(p)) { note.textContent = 'Tap "Done today" on at least one job first, so we know when the next one is due.'; note.hidden = false; } };
        del.onclick = function () { if (del.dataset.sure) { save(load().filter(function (y) { return y.id !== p.id; })); draw(); } else { del.dataset.sure = '1'; del.textContent = 'Tap again to remove ' + p.n; del.classList.add('sure'); setTimeout(function () { delete del.dataset.sure; del.textContent = 'Remove'; del.classList.remove('sure'); }, 4000); } };
        row.appendChild(ics); row.appendChild(del); c.appendChild(note); c.appendChild(row); list.appendChild(c);
      });
    }
    function cal(p) {
      var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sleepy Possum//Pets//EN'], now = new Date(), stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', any = false;
      JOBS.forEach(function (j) {
        var due = p.due[j[0]]; if (!due) return; any = true;
        var dt = due.replace(/-/g, ''), rr = j[2] >= 365 ? 'FREQ=YEARLY' : 'FREQ=DAILY;INTERVAL=' + j[2];
        L.push('BEGIN:VEVENT', 'UID:' + p.id + '-' + j[0] + '@everyday-australia', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + dt, 'RRULE:' + rr, 'SUMMARY:' + (p.n + ': ' + j[1]).replace(/[,;]/g, ' '), 'END:VEVENT');
      });
      if (!any) return false;
      L.push('END:VCALENDAR');
      var a = el('a'); a.href = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar' })); a.download = p.n.replace(/[^\w-]+/g, '-') + '-reminders.ics'; d.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); return true;
    }
    draw();
  }

  var r1 = d.getElementById('petfood'), r2 = d.getElementById('petcost'), r3 = d.getElementById('mypets');
  if (r1) food(r1); if (r2) cost(r2); if (r3) pets(r3);
})();
