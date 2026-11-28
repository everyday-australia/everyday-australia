// Money saving plan: people enter their own monthly costs and get a personal step-by-step plan.
// Everything stays in this browser (localStorage key ea_saveplan). No money advice is given: steps link to official tools.
(function () {
  'use strict';
  var f = document.getElementById('spform'); if (!f) return;
  var out = document.getElementById('spout');
  var K = 'ea_saveplan';
  var F = ['income', 'housing', 'groceries', 'energy', 'phone', 'transport', 'insurance', 'subs', 'debt', 'other'];
  function el(t, cls, txt) { var n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function num(id) { var v = parseFloat(String(document.getElementById('sp-' + id).value).replace(/[^0-9.]/g, '')); return isFinite(v) && v > 0 ? v : 0; }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-AU'); }
  function link(txt, href) { var a = el('a', '', txt); a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } return a; }
  try { var s = JSON.parse(localStorage.getItem(K) || '{}'); F.forEach(function (k) { if (s[k]) document.getElementById('sp-' + k).value = s[k]; }); if (s.state) f.state.value = s.state; if (s.goal) document.getElementById('sp-goal').value = s.goal; } catch (e) {}
  if (!f.state.value) { try { var st = (localStorage.getItem('ea_state') || '').toLowerCase(); if (st) f.state.value = st; } catch (e) {} }

  function plan() {
    var v = {}; F.forEach(function (k) { v[k] = num(k); });
    var goal = Math.min(90, Math.max(0, num('goal'))), state = f.state.value;
    try { var save = { state: state, goal: goal }; F.forEach(function (k) { save[k] = v[k] || ''; }); localStorage.setItem(K, JSON.stringify(save)); } catch (e) {}
    var spend = F.slice(1).reduce(function (a, k) { return a + v[k]; }, 0);
    var left = v.income - spend;
    var essentials = v.housing + v.groceries + v.energy + v.phone + v.transport + v.insurance + v.debt;
    var steps = [];
    function step(t, d, links) { steps.push({ t: t, d: d, links: links || [] }); }

    if (v.debt > 0) step('Deal with debts first', 'Debt repayments cost you ' + money(v.debt) + ' a month. If you are behind or worried, call the free National Debt Helpline on 1800 007 007 (Monday to Friday). Never pay a company to "fix" debts: financial counselling is free.', [['National Debt Helpline', 'https://ndh.org.au'], ['Free help when life gets hard', 'money-trouble-mental-health-family-help.html']]);
    if (v.energy > 0) {
      var cmp = state === 'vic' ? ['Victorian Energy Compare', 'https://compare.energy.vic.gov.au'] : (state === 'wa' || state === 'nt') ? ['Your state links', 'your-state.html'] : ['Energy Made Easy', 'https://www.energymadeeasy.gov.au'];
      step('Compare your energy plan and claim rebates', 'You spend ' + money(v.energy) + ' a month on power and gas. Compare plans with your latest bill, ask your retailer for its best offer, and check the rebates and concessions in your state.' + ((state === 'wa' || state === 'nt') ? ' In WA and the NT, prices are mostly set by the government, so focus on rebates and using less.' : ''), [cmp, ['Electricity bill checker', 'electricity-bill-checker.html'], ['Deals, savings and rebates', 'deals-savings-rebates-australia.html']]);
    }
    if (v.groceries > 0) step('Cut the grocery bill', 'At ' + money(v.groceries) + ' a month, small changes add up. Plan meals for the week, shop with a list, and compare the unit price (per kg or per litre) on the shelf label.', [['Unit price calculator', 'unit-price-comparison-calculator.html'], ['Groceries and shopping', 'groceries-shopping-australia.html']]);
    if (v.phone > 0) step('Check your phone and internet plans', 'You pay ' + money(v.phone) + ' a month. Check how much data you really use and compare plans, including smaller providers that use the big networks.', [['Phone and internet directory', 'phone-internet-directory-australia.html']]);
    if (v.subs > 0) step('Cancel subscriptions you do not use', 'Subscriptions cost ' + money(v.subs) + ' a month, or ' + money(v.subs * 12) + ' a year. List them from your bank statement and cancel the ones you have not used in the last month.');
    if (v.insurance > 0) step('Shop around at renewal time', 'Before insurance renews, compare at least three quotes for the same cover, and check what you really need.', [['Insurance in Australia', 'insurance-australia-types-explained.html']]);
    if (v.transport > 0) step('Spend less getting around', 'Transport costs ' + money(v.transport) + ' a month. Check concession fares, combine trips, and compare fuel prices before you fill up.', [['Trip fuel cost calculator', 'trip-fuel-cost-calculator.html'], ['Near me (fuel prices in NSW)', 'near-me.html']]);
    step('Check payments and concessions you may be missing', 'Use the free government Payment and Service Finder to see what you may be able to get.', [['Payment and Service Finder', 'https://www.servicesaustralia.gov.au/payment-and-service-finder'], ['Centrelink and myGov', 'centrelink-mygov-getting-started.html']]);
    step('Avoid interest and buy now pay later', 'Pay for things you can afford now, and avoid interest-based loans and late fees. If you want an Islamic (riba-free) option for a home or savings, compare the providers carefully.', [['Islamic finance in Australia', 'islamic-finance-australia.html'], ['Buy now pay later explained', 'buy-now-pay-later-afterpay-zip.html']]);
    step('Pay yourself first', 'On payday, move your savings amount into a separate account straight away, so you do not spend it. Calculate your zakat once a year if it applies to you.', [['Savings goal calculator', 'savings-goal-calculator.html'], ['Zakat calculator', 'zakat-calculator-australia.html']]);

    out.textContent = '';
    var sum = el('section', 'spsum');
    function row(a, b, cls) { var r = el('div', 'sprow' + (cls ? ' ' + cls : '')); r.appendChild(el('span', '', a)); r.appendChild(el('b', '', b)); sum.appendChild(r); }
    row('Money coming in each month', money(v.income));
    row('Money going out each month', money(spend));
    row(left >= 0 ? 'Left over each month' : 'Short each month', money(Math.abs(left)), left >= 0 ? 'good' : 'bad');
    out.appendChild(el('h2', '', 'Your plan'));
    out.appendChild(sum);
    var msg = el('p', 'spmsg');
    if (!v.income) msg.textContent = 'Enter your take-home pay to see how much is left over.';
    else if (left < 0) msg.textContent = 'You are spending more than comes in. Start with the steps below, and talk to a free financial counsellor on 1800 007 007 before things get harder.';
    else {
      var aim = left * goal / 100;
      var buffer = essentials * 3;
      msg.textContent = 'If you save ' + goal + '% of what is left over, that is ' + money(aim) + ' a month, or ' + money(aim * 12) + ' a year.' +
        (aim > 0 && buffer > 0 ? ' Many people first build a buffer of about three months of essential costs (' + money(buffer) + ' for you), which would take about ' + Math.ceil(buffer / aim) + ' months at this rate.' : '');
    }
    out.appendChild(msg);
    var ol = el('ol', 'spsteps');
    steps.forEach(function (s) { var li = el('li'); li.appendChild(el('b', '', s.t)); li.appendChild(el('p', '', s.d)); if (s.links.length) { var p = el('p', 'splinks'); s.links.forEach(function (l, i) { if (i) p.appendChild(document.createTextNode(' · ')); p.appendChild(link(l[0], l[1])); }); li.appendChild(p); } ol.appendChild(li); });
    out.appendChild(ol);
    var acts = el('div', 'spacts');
    if (window.EAList) {
      var b = el('button', 'btn', 'Save as my checklist'); b.type = 'button';
      b.addEventListener('click', function () { window.EAList.add('My money saving plan', steps.map(function (s) { return s.t; })); b.textContent = 'Saved to My checklists'; b.disabled = true; });
      acts.appendChild(b);
    }
    var pr = el('button', 'btn alt', 'Print'); pr.type = 'button'; pr.addEventListener('click', function () { window.print(); }); acts.appendChild(pr);
    out.appendChild(acts);
    out.appendChild(el('p', 'mut', 'The plan is worked out only from what you typed, and it stays on this device.'));
    out.hidden = false;
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); plan(); out.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  var clear = document.getElementById('spclear');
  if (clear) clear.addEventListener('click', function () { f.reset(); try { localStorage.removeItem(K); } catch (e) {} out.hidden = true; out.textContent = ''; });
  if (num('income')) plan();
})();
