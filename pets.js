/* AusSteps: pet tools. Food safety checker, pet cost calculator, pet profiles with care reminders (.ics).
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
    var w = el('div', 'petcost'), sel = el('select'); sel.setAttribute('aria-label', 'Type of pet');
    [['cat', 'Cat'], ['dog', 'Dog'], ['bird', 'Bird'], ['fish', 'Fish'], ['rabbit', 'Rabbit or guinea pig']].forEach(function (o) { var x = el('option', null, o[1]); x.value = o[0]; sel.appendChild(x); });
    var l0 = el('label', null, 'Pet'); l0.appendChild(sel); w.appendChild(l0);
    var ins = {};
    F.forEach(function (f) { var l = el('label', null, f[1] + ' ($)'), i = el('input'); i.type = 'number'; i.min = 0; i.step = 1; i.inputMode = 'decimal'; ins[f[0]] = i; l.appendChild(i); w.appendChild(l); });
    var out = el('div', 'pcout'); out.setAttribute('aria-live', 'polite');
    function fill() { var p = PRE[sel.value]; F.forEach(function (f) { ins[f[0]].value = p[f[0]]; }); calc(); }
    function v(k) { return Math.max(0, parseFloat(ins[k].value) || 0); }
    function calc() {
      var year = v('food') * 52 + v('vet') + (v('para') + v('ins') + v('groom') + v('other')) * 12;
      out.innerHTML = '';
      var b = el('p', 'pcbig'); b.appendChild(el('b', null, money(year / 12) + ' a month')); b.appendChild(d.createTextNode(' (about ' + money(year) + ' a year), plus ' + money(v('setup')) + ' to set up.')); out.appendChild(b);
      out.appendChild(el('p', 'mut', 'Starting numbers are rough examples, not quotes. Change them to your own prices. Keep some savings for surprise vet bills, which can cost hundreds or more.'));
    }
    sel.addEventListener('change', fill); w.addEventListener('input', calc);
    root.appendChild(w); root.appendChild(out); fill();
  }

  /* ---------- 3. My pets and care reminders ---------- */
  var JOBS = [['flea', 'Flea, tick and worm treatment', 30], ['vacc', 'Vaccination or yearly vet check', 365], ['groom', 'Grooming or nail trim', 42], ['food', 'Buy more food', 14]];
  function pets(root) {
    var wrap = el('div', 'mypets'), list = el('div', 'pplist'), form = el('form', 'ppform');
    var nm = el('input'); nm.placeholder = 'Pet name'; nm.setAttribute('aria-label', 'Pet name'); nm.maxLength = 30; nm.required = true;
    var ty = el('select'); ty.setAttribute('aria-label', 'Type');['Cat', 'Dog', 'Bird', 'Fish', 'Rabbit', 'Other'].forEach(function (t) { ty.appendChild(el('option', null, t)); });
    var vet = el('input'); vet.placeholder = 'Vet name and phone (optional)'; vet.setAttribute('aria-label', 'Vet name and phone'); vet.maxLength = 80;
    var add = el('button', 'btn', 'Add pet'); add.type = 'submit';
    [nm, ty, vet, add].forEach(function (x) { form.appendChild(x); });
    form.addEventListener('submit', function (e) { e.preventDefault(); var a = load(); a.push({ id: Date.now(), n: nm.value.trim(), t: ty.value, v: vet.value.trim(), due: {} }); save(a); form.reset(); draw(); });
    wrap.appendChild(form); wrap.appendChild(list); root.appendChild(wrap);
    function draw() {
      var a = load(); list.innerHTML = '';
      if (!a.length) { list.appendChild(el('p', 'mut', 'Add your pet to keep their vet details handy and get reminders for treatments and check-ups.')); return; }
      var today = new Date(); today.setHours(0, 0, 0, 0);
      a.forEach(function (p) {
        var c = el('div', 'ppcard'); c.appendChild(el('h3', null, p.n + ' (' + p.t + ')'));
        if (p.v) c.appendChild(el('p', 'mut', 'Vet: ' + p.v));
        var ul = el('ul', 'ppjobs');
        JOBS.forEach(function (j) {
          var li = el('li'), due = p.due[j[0]], txt = j[1];
          if (due) { var dd = new Date(due + 'T00:00:00'), n = Math.round((dd - today) / 864e5); txt += n < 0 ? ': overdue by ' + (-n) + ' days' : n === 0 ? ': due today' : ': due in ' + n + ' days'; if (n <= 0) li.className = 'ppdue'; }
          li.appendChild(el('span', null, txt));
          var b = el('button', 'chip', 'Done today'); b.type = 'button';
          b.onclick = function () { var x = load(), q = x.find(function (y) { return y.id === p.id; }); var nd = new Date(); nd.setDate(nd.getDate() + j[2]); q.due[j[0]] = ld(nd); save(x); draw(); };
          li.appendChild(b); ul.appendChild(li);
        });
        c.appendChild(ul);
        var row = el('p', 'hrow'), ics = el('button', 'btn', 'Add reminders to my calendar'), del = el('button', 'chip', 'Remove'); ics.type = del.type = 'button';
        ics.onclick = function () { cal(p); };
        del.onclick = function () { if (confirm('Remove ' + p.n + '?')) { save(load().filter(function (y) { return y.id !== p.id; })); draw(); } };
        row.appendChild(ics); row.appendChild(del); c.appendChild(row); list.appendChild(c);
      });
    }
    function cal(p) {
      var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AusSteps//Pets//EN'], now = new Date(), stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', any = false;
      JOBS.forEach(function (j) {
        var due = p.due[j[0]]; if (!due) return; any = true;
        var dt = due.replace(/-/g, ''), rr = j[2] >= 365 ? 'FREQ=YEARLY' : 'FREQ=DAILY;INTERVAL=' + j[2];
        L.push('BEGIN:VEVENT', 'UID:' + p.id + '-' + j[0] + '@everyday-australia', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + dt, 'RRULE:' + rr, 'SUMMARY:' + (p.n + ': ' + j[1]).replace(/[,;]/g, ' '), 'END:VEVENT');
      });
      if (!any) { alert('Tap "Done today" on at least one job first, so we know when the next one is due.'); return; }
      L.push('END:VCALENDAR');
      var a = el('a'); a.href = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar' })); a.download = p.n.replace(/[^\w-]+/g, '-') + '-reminders.ics'; d.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
    draw();
  }

  var r1 = d.getElementById('petfood'), r2 = d.getElementById('petcost'), r3 = d.getElementById('mypets');
  if (r1) food(r1); if (r2) cost(r2); if (r3) pets(r3);
})();
