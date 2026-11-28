/* Everyday Australia: What help could I get? Runs on your device only. Shows official links, never amounts. */
(function () {
  var d = document, SA = 'https://www.servicesaustralia.gov.au';
  function $(id) { return d.getElementById(id); }
  function el(t, c, txt) { var e = d.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  var Q = [
    ['kids', 'I have children under 16'], ['baby', 'We are having or just had a baby'], ['care', 'I use or need child care'],
    ['student', 'I am a student or apprentice'], ['job', 'I am looking for work'], ['low', 'My income is low'],
    ['rent', 'I rent my home'], ['carer', 'I care for someone who is sick, elderly or has a disability'],
    ['disab', 'I have a disability'], ['senior', 'I am near or over Age Pension age'], ['new', 'I am new to Australia'],
    ['bills', 'My energy or other bills are hard to pay'], ['biz', 'I run or want to start a small business']
  ];
  var L = {
    kids: [[SA + '/family-tax-benefit', 'Family Tax Benefit', 'help with the cost of raising children'], ['immunisation-vaccines-children-australia.html', 'Free vaccines for children', 'on the national schedule']],
    baby: [['family-payments-parental-leave-australia.html', 'Parental Leave Pay', 'our guide'], [SA + '/enrolling-your-baby-medicare', 'Enrol your baby in Medicare', 'official']],
    care: [['child-care-subsidy-3-day-guarantee.html', 'Child Care Subsidy', 'our guide to the subsidy and the 3 day guarantee']],
    student: [[SA + '/youth-allowance-for-students-and-australian-apprentices', 'Youth Allowance', 'for students and apprentices'], [SA + '/austudy', 'Austudy', 'for students 25 and over'], [SA + '/abstudy', 'ABSTUDY', 'for Aboriginal and Torres Strait Islander students'], ['study-scholarships-australia.html', 'Scholarships, Free TAFE and placement pay', 'our list']],
    job: [[SA + '/jobseeker-payment', 'JobSeeker Payment', 'income support while you look for work'], ['jobs-work-directory-australia.html', 'Jobs and free training', 'our directory']],
    low: [[SA + '/low-income-health-care-card', 'Low Income Health Care Card', 'cheaper medicines and other discounts'], ['pbs-medicines-cost-safety-net.html', 'Cheaper medicines (PBS)', 'our guide'], ['find-a-gp-bulk-billing.html', 'Bulk billing doctors', 'see a GP at no cost']],
    rent: [[SA + '/rent-assistance', 'Rent Assistance', 'extra help if you get a payment and pay rent'], ['housing-directory-australia.html', 'Housing help', 'social and affordable housing in every state']],
    carer: [[SA + '/carer-payment', 'Carer Payment', 'income support for carers'], [SA + '/carer-allowance', 'Carer Allowance', 'extra help for daily care'], ['https://www.carergateway.gov.au', 'Carer Gateway', 'free support and respite for carers']],
    disab: [['https://www.ndis.gov.au', 'NDIS', 'support for people with a permanent and significant disability'], [SA + '/disability-support-pension', 'Disability Support Pension', 'income support']],
    senior: [[SA + '/age-pension', 'Age Pension', 'income support for older Australians'], [SA + '/pensioner-concession-card', 'Pensioner Concession Card', 'discounts and cheaper medicines'], [SA + '/financial-information-service', 'Financial Information Service', 'free, independent money information']],
    'new': [['medicare-australia-guide.html', 'Medicare', 'check if you can enrol'], ['study-tafe-schools.html#english', 'Free English classes (AMEP)', 'if you are eligible'], ['life-moments.html#arrived', 'Just arrived checklist', 'step by step']],
    bills: [['https://www.energy.gov.au/rebates', 'Energy rebates finder', 'official list of energy rebates by state'], ['https://www.energymadeeasy.gov.au', 'Energy Made Easy', 'compare plans to pay less'], ['money-trouble-mental-health-family-help.html', 'Hardship and free money help', 'National Debt Helpline and more']],
    biz: [['https://business.gov.au/grants-and-programs', 'Grants and programs finder', 'official government grants search'], ['start-a-small-business-abn-gst.html', 'Start a small business', 'our guide']]
  };
  var ST = {
    NSW: ['https://www.service.nsw.gov.au/services/savings-finder', 'Service NSW Savings Finder', 'NSW rebates and vouchers in one place'],
    VIC: ['https://services.dffh.vic.gov.au/concessions-and-benefits', 'Victorian concessions and benefits', 'state concessions'],
    QLD: ['https://www.qld.gov.au/community/cost-of-living-support', 'Queensland cost of living support', 'state rebates and concessions'],
    WA: ['https://www.wa.gov.au/organisation/department-of-communities/concessions-available-western-australia', 'WA cost of living support', 'state rebates and concessions'],
    SA: ['https://www.sa.gov.au/topics/care-and-support/concessions', 'SA concessions', 'state concessions'],
    TAS: ['https://www.concessions.tas.gov.au', 'Tasmanian concessions', 'state concessions'],
    ACT: ['https://www.act.gov.au/assistance', 'ACT cost of living support', 'territory concessions'],
    NT: ['https://nt.gov.au/community/concessions-and-payments', 'NT concessions and payments', 'territory concessions']
  };
  var box = $('enbox'), f = $('enf'), out = $('enout'); if (!f) return;
  Q.forEach(function (q) { var l = el('label'); l.style.display = 'block'; var c = el('input'); c.type = 'checkbox'; c.value = q[0]; l.appendChild(c); l.appendChild(d.createTextNode(' ' + q[1])); box.appendChild(l); });
  function li(x) { var i = el('li'), a = el('a'); a.href = x[0]; var ex = /^https:/.test(x[0]); if (ex) { a.target = '_blank'; a.rel = 'noopener'; } a.appendChild(el('b', null, x[1])); if (ex) a.appendChild(d.createTextNode(' ↗')); i.appendChild(a); i.appendChild(d.createTextNode(': ' + x[2])); return i; }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); out.textContent = ''; out.hidden = false;
    var ticked = [].filter.call(box.querySelectorAll('input'), function (c) { return c.checked; }).map(function (c) { return c.value; });
    var st = $('enst').value;
    out.appendChild(el('h2', null, 'Worth checking for you'));
    var ul = el('ul', 'az'); ul.appendChild(li([SA + '/payment-and-service-finder', 'Payment and Service Finder', 'the official tool: answer a few questions to see what you may be eligible for']));
    var seen = {};
    ticked.forEach(function (k) { (L[k] || []).forEach(function (x) { if (!seen[x[0]]) { seen[x[0]] = 1; ul.appendChild(li(x)); } }); });
    if (st && ST[st]) ul.appendChild(li(ST[st]));
    out.appendChild(ul);
    if (!ticked.length) out.appendChild(el('p', 'mut', 'Tick a few boxes above to see more.'));
    out.appendChild(el('p', 'note', 'Eligibility depends on your income, assets, residency and other rules. The official sites decide. Free help: call Services Australia, or the National Debt Helpline on 1800 007 007 for money worries.'));
    try { out.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { }
  });
})();
