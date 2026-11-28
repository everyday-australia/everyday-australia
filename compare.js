/* Everyday Australia: Compare A vs B */
(function () {
  var d = document;
  function $(id) { return d.getElementById(id); }
  function el(t, c, txt) { var e = d.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function cuse(n) { try { return (window.claude && window.claude.use) ? window.claude.use(n) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } }
  var CATS = [
    { id: 'car', name: 'Cars and vehicles', k: /\b(car|cars|ute|suv|ev|hybrid|sedan|hatch|wagon|van|tesla|toyota|mazda|hyundai|kia|ford|byd|mitsubishi|nissan|honda|subaru|volkswagen|vw|mg|isuzu|suzuki|bmw|audi|mercedes|lexus|gwm|haval|chery|corolla|camry|rav4|hilux|ranger|cx-5|cx5|model 3|model y|outlander|navara|triton|dmax|d-max|kluger|prado|landcruiser|i30|tucson|sportage|seltos|atto)\b/i,
      rows: ['Price (drive-away)', 'Fuel or energy use', 'Yearly running cost', 'Safety rating (ANCAP)', 'Seats and boot space', 'Towing capacity', 'Warranty', 'Servicing cost', 'Resale value'],
      tools: [['https://www.greenvehicleguide.gov.au/Vehicle/Search', 'Green Vehicle Guide', 'official fuel use, emissions and running costs, compare up to 3'], ['https://www.ancap.com.au', 'ANCAP', 'official new car safety ratings'], ['https://www.howsafeisyourcar.com.au', 'How Safe Is Your Car', 'used car safety ratings'], ['ev-vs-petrol-cost-calculator.html', 'EV vs petrol calculator', 'our running cost comparison'], ['trip-fuel-cost-calculator.html', 'Trip fuel cost', 'our calculator'], ['buying-a-used-car-rego-ppsr.html', 'Buying a used car', 'PPSR check and rego']] },
    { id: 'appliance', name: 'Appliances', k: /\b(fridge|freezer|washing machine|washer|dryer|dishwasher|air ?con|aircon|air conditioner|split system|heater|heat pump|tv|television|oven|cooktop|microwave|vacuum|kettle|toaster)\b/i,
      rows: ['Price', 'Energy star rating', 'Energy use (kWh a year)', 'Yearly running cost', 'Size or capacity', 'Noise', 'Warranty', 'Water rating (if it uses water)'],
      tools: [['https://calculator.energyrating.gov.au', 'Energy Rating Calculator', 'official star ratings and running costs, side by side'], ['https://www.waterrating.gov.au', 'Water Rating (WELS)', 'official water efficiency ratings'], ['appliance-running-cost-calculator.html', 'Appliance running cost', 'our calculator'], ['air-conditioner-size-calculator.html', 'Air conditioner size', 'our calculator']] },
    { id: 'energy', name: 'Electricity and gas plans', k: /\b(electricity|power plan|energy plan|gas plan|agl|origin|energyaustralia|energy australia|red energy|alinta|simply energy|powershop|amber|ovo|lumo|momentum)\b/i,
      rows: ['Supply charge (per day)', 'Usage rate (per kWh)', 'Solar feed-in', 'Estimated yearly bill', 'Contract and exit fees', 'Billing and payment options', 'Customer service'],
      tools: [['https://www.energymadeeasy.gov.au', 'Energy Made Easy', 'official plan comparison for NSW, QLD, SA, TAS and ACT'], ['https://compare.energy.vic.gov.au', 'Victorian Energy Compare', 'official plan comparison for Victoria'], ['electricity-bill-checker.html', 'Bill checker', 'our tool']] },
    { id: 'phone', name: 'Phones and internet', k: /\b(phone|iphone|samsung|galaxy|pixel|oppo|motorola|nokia|nbn|internet|broadband|mobile plan|sim|telstra|optus|vodafone|tpg|aussie broadband|belong|boost|amaysim|felix|starlink)\b/i,
      rows: ['Price', 'Plan length or contract', 'Data included', 'Network coverage where you live', 'Speed (internet)', 'Camera, battery and storage (phones)', 'Years of software updates (phones)', 'Warranty and support'],
      tools: [['phone-internet-directory-australia.html', 'Phone and internet directory', 'every provider in one place']] },
    { id: 'health', name: 'Private health insurance', k: /\b(health insurance|hospital cover|extras cover|bupa|medibank|hcf|nib|ahm|gmhba|hbf|teachers health)\b/i,
      rows: ['Monthly premium', 'Hospital tier', 'What is excluded', 'Excess', 'Waiting periods', 'Extras limits'],
      tools: [['https://www.privatehealth.gov.au', 'privatehealth.gov.au', 'official comparison of every fund and policy'], ['private-health-insurance-mls-lhc.html', 'Private health insurance guide', 'our guide']] },
    { id: 'super', name: 'Super funds', k: /\b(super|superannuation|australiansuper|australian super|hostplus|rest super|aware super|unisuper|cbus|hesta|art super|australian retirement trust)\b/i,
      rows: ['Fees (on your balance)', 'Net returns over 7 to 10 years', 'Investment options', 'Insurance included', 'Ethical or Islamic option'],
      tools: [['https://www.ato.gov.au/yoursuper', 'YourSuper comparison tool', 'official ATO comparison of MySuper products'], ['superannuation-guarantee-payday-super.html', 'Super guide', 'our guide']] },
    { id: 'study', name: 'Universities, TAFE and schools', k: /\b(uni|university|tafe|college|school|course|degree|unsw|usyd|monash|uts|mq|macquarie|wsu|western sydney|deakin|rmit|uq|qut|anu|curtin|uwa|adelaide)\b/i,
      rows: ['Course or entry requirements', 'Fees and HECS', 'Location and campus', 'Student satisfaction', 'Jobs after graduation', 'Online or part-time options', 'Scholarships'],
      tools: [['https://www.qilt.edu.au', 'QILT', 'official student ratings and job outcomes'], ['https://www.courseseeker.edu.au', 'CourseSeeker', 'every uni course'], ['https://www.myschool.edu.au', 'My School', 'compare schools'], ['study-directory-australia.html', 'Australia study directory', 'our directory']] },
    { id: 'bank', name: 'Bank accounts', k: /\b(bank|account|cba|commbank|commonwealth bank|westpac|nab|anz|ing|macquarie bank|ubank|bendigo|suncorp|st george|bankwest)\b/i,
      rows: ['Monthly account fee', 'ATM and overseas fees', 'App features', 'Branches near you', 'Islamic or interest-free option'],
      tools: [['https://moneysmart.gov.au', 'Moneysmart', 'official, independent money guidance'], ['banking-payments-australia.html', 'Banking and payments', 'our guide'], ['islamic-finance-australia.html', 'Islamic finance', 'our guide']] },
    { id: 'place', name: 'Suburbs, cities and states', k: /\b(sydney|melbourne|brisbane|perth|adelaide|hobart|darwin|canberra|gold coast|newcastle|wollongong|geelong|nsw|victoria|queensland|suburb|city|state)\b/i,
      rows: ['Rent and house prices', 'Jobs', 'Transport', 'Schools', 'Weather', 'Community and mosques', 'Cost of living'],
      tools: [['your-state.html', 'Your state', 'our state guides'], ['renting-in-australia-find-apply.html', 'Renting in Australia', 'our guide']] }
  ];
  var BLOCK = /\b(beer|wine|vodka|whisky|whiskey|rum|gin|alcohol|liquor|bottle ?shop|pork|bacon|ham|casino|pokies|betting|bet365|sportsbet|tab|lotto|lottery|gambling|crypto casino|cigarette|vape|tobacco)\b/i;
  function detect(a, b) { var t = a + ' ' + b; for (var i = 0; i < CATS.length; i++) if (CATS[i].k.test(t)) return CATS[i]; return null; }
  var GEN = ['Price', 'What it is best for', 'Quality and reviews', 'Running or ongoing costs', 'Warranty or guarantees', 'Where to get it', 'Risks or downsides'];
  var form = $('cmpf'), A = $('cmpa'), B = $('cmpb'), out = $('cmpout'), aiBox = $('cmpai'), tools = $('cmptools'), sheet = $('cmpsheet');
  if (!form) return;
  var sample = null; cuse('sample').then(function (s) { sample = s; });
  var p = new URLSearchParams(location.search);
  if (p.get('a')) A.value = p.get('a'); if (p.get('b')) B.value = p.get('b');
  if (p.get('q') && !p.get('a')) { var m = p.get('q').match(/^(?:compare\s+)?(.+?)\s+(?:vs\.?|versus|or|and|with)\s+(.+)$/i); if (m) { A.value = m[1]; B.value = m[2]; } }
  function renderTools(cat) {
    tools.textContent = '';
    if (!cat) { tools.appendChild(el('p', 'mut', 'Tip: for cars, appliances, energy plans, phones, health insurance, super, unis, bank accounts and suburbs we also show the official comparison tools.')); return; }
    tools.appendChild(el('h2', null, 'Official tools for ' + cat.name.toLowerCase()));
    var ul = el('ul', 'az');
    cat.tools.forEach(function (t) {
      var li = el('li'), a = el('a'); a.href = t[0]; if (/^https:/.test(t[0])) { a.target = '_blank'; a.rel = 'noopener'; }
      var b = el('b', null, t[1]); a.appendChild(b); if (/^https:/.test(t[0])) a.appendChild(d.createTextNode(' ↗'));
      li.appendChild(a); li.appendChild(d.createTextNode(': ' + t[2])); ul.appendChild(li);
    });
    tools.appendChild(ul);
  }
  function renderSheet(cat, a, b, rows) {
    sheet.textContent = '';
    sheet.appendChild(el('h2', null, 'Your comparison sheet'));
    sheet.appendChild(el('p', 'mut', 'Type what you find into the boxes, then print or save it. Nothing leaves your device.'));
    var wrap = el('div', 'scroll'); wrap.style.overflowX = 'auto';
    var tb = el('table', 'rates'), th = el('thead'), tr = el('tr');
    ['', a || 'Option A', b || 'Option B'].forEach(function (h) { tr.appendChild(el('th', null, h)); }); th.appendChild(tr); tb.appendChild(th);
    var body = el('tbody');
    function addRow(label) { var r = el('tr'), l = el('th', null, label); l.contentEditable = 'true'; r.appendChild(l); for (var i = 0; i < 2; i++) { var c = el('td'); c.contentEditable = 'true'; c.setAttribute('aria-label', label + ' for ' + (i ? (b || 'Option B') : (a || 'Option A'))); r.appendChild(c); } body.appendChild(r); }
    (rows || (cat ? cat.rows : GEN)).forEach(addRow); tb.appendChild(body); wrap.appendChild(tb); sheet.appendChild(wrap);
    var bar = el('p', 'acts'), add = el('button', 'btn', 'Add a row'), pr = el('button', 'btn', 'Print or save as PDF');
    add.type = pr.type = 'button'; add.onclick = function () { addRow('New row'); }; pr.onclick = function () { window.print(); };
    bar.appendChild(add); bar.appendChild(pr); sheet.appendChild(bar);
  }
  function aiCompare(a, b, cat) {
    aiBox.textContent = '';
    if (!sample) { aiBox.appendChild(el('p', 'mut', 'The instant AI comparison works when this page is opened in the Claude app. Use the official tools and the sheet below instead.')); return; }
    var st = el('p', 'mut', 'Comparing... this can take a few seconds.'); aiBox.appendChild(st);
    var prompt = 'You compare two things for people living in Australia. Compare "' + a + '" and "' + b + '"' + (cat ? ' (category: ' + cat.name + ')' : '') + '.\n' +
      'Reply with JSON only, no other text: {"refuse":false,"reason":"","rows":[{"label":"","a":"","b":""}],"summary":"","tips":[""],"check":[""]}\n' +
      'Rules: 6 to 10 rows of the most useful differences. Be honest: only give a number if you are confident it is right for Australia; mark it "approx." and write "Check" when unsure. Never invent prices, specs or ratings. Prices in AUD. ' +
      'summary: 2 to 3 neutral sentences on who each option suits; you may say which you would lean to and why, as an opinion. tips: up to 3 practical tips. check: official or primary sources to confirm (names only). ' +
      'Set refuse true with a short reason if either item is alcohol, pork, gambling or betting, tobacco or vapes, weapons, adult content, or an interest-based loan or credit product; then leave rows empty. Plain English, no em dashes.';
    sample(prompt, { modelTier: 'default' }).then(function (r) {
      var txt = (r && r.text) || ''; var j = null;
      try { j = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)); } catch (e) { }
      aiBox.textContent = '';
      if (!j) { aiBox.appendChild(el('p', 'mut', 'Sorry, the AI comparison did not come through. Use the official tools and the sheet below.')); return; }
      if (j.refuse) { aiBox.appendChild(el('p', 'note', 'We do not compare this here. ' + (j.reason || ''))); return; }
      aiBox.appendChild(el('h2', null, 'Quick comparison'));
      aiBox.appendChild(el('p', 'note', 'AI answer: it may be wrong or out of date. Check prices, specs and ratings on the official sources before you decide.'));
      var wrap = el('div', 'scroll'); wrap.style.overflowX = 'auto';
      var tb = el('table', 'rates'), th = el('thead'), tr = el('tr');
      ['', a, b].forEach(function (h) { tr.appendChild(el('th', null, h)); }); th.appendChild(tr); tb.appendChild(th);
      var body = el('tbody'); (j.rows || []).slice(0, 12).forEach(function (r) { var x = el('tr'); x.appendChild(el('th', null, String(r.label || ''))); x.appendChild(el('td', null, String(r.a || ''))); x.appendChild(el('td', null, String(r.b || ''))); body.appendChild(x); });
      tb.appendChild(body); wrap.appendChild(tb); aiBox.appendChild(wrap);
      if (j.summary) aiBox.appendChild(el('p', null, String(j.summary)));
      if (j.tips && j.tips.length) { var ul = el('ul'); j.tips.slice(0, 3).forEach(function (t) { ul.appendChild(el('li', null, String(t))); }); aiBox.appendChild(ul); }
      if (j.check && j.check.length) aiBox.appendChild(el('p', 'mut', 'Check with: ' + j.check.slice(0, 5).map(String).join(', ')));
      renderSheet(cat, a, b, (j.rows || []).map(function (r) { return String(r.label || ''); }).filter(Boolean));
    }).catch(function (e) {
      aiBox.textContent = '';
      aiBox.appendChild(el('p', 'mut', e && e.code === 'rate_limited' ? 'Too many comparisons right now. Try again in a minute.' : 'The AI comparison is not available right now. Use the official tools and the sheet below.'));
    });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = A.value.trim(), b = B.value.trim(); if (!a || !b) { (a ? B : A).focus(); return; }
    out.hidden = false; $('cmptitle').textContent = a + ' vs ' + b;
    if (BLOCK.test(a + ' ' + b)) { aiBox.textContent = ''; tools.textContent = ''; sheet.textContent = ''; aiBox.appendChild(el('p', 'note', 'We do not compare alcohol, pork, gambling or tobacco products.')); return; }
    var cat = detect(a, b); renderTools(cat); renderSheet(cat, a, b); aiCompare(a, b, cat);
    try { history.replaceState(null, '', 'compare.html?a=' + encodeURIComponent(a) + '&b=' + encodeURIComponent(b)); } catch (x) { }
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('cmpswap').addEventListener('click', function () { var t = A.value; A.value = B.value; B.value = t; });
  if (A.value && B.value) setTimeout(function () { form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }, 400);
})();
