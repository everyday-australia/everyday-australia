/* Letter writer: fill in a few boxes and get a polite, clear letter to copy, print, email or save.
   Everything stays on this device. Nothing is sent anywhere. */
(function () {
  'use strict';
  var d = document, form = d.getElementById('ltform'); if (!form) return;
  function $(id) { return d.getElementById(id); }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var STATE = { nsw: 'New South Wales', vic: 'Victoria', qld: 'Queensland', wa: 'Western Australia', sa: 'South Australia', tas: 'Tasmania', act: 'the ACT', nt: 'the Northern Territory' };
  var T = {
    repair: { t: 'Ask your landlord or agent for repairs', to: 'Landlord or agent name', subj: 'Request for repairs at {addr}',
      f: [['addr', 'Rental property address'], ['issue', 'What needs fixing', 'textarea', 'For example: The hot water system stopped working.'], ['since', 'When it started', 'date'], ['by', 'Please fix it by', 'date']],
      body: function (v) { return 'I am writing to ask for repairs at the property I rent at ' + v.addr + '.\n\nThe problem: ' + v.issue + (v.since ? '\nIt started on ' + v.since + '.' : '') +
        '\n\nPlease arrange for this to be repaired' + (v.by ? ' by ' + v.by : ' as soon as possible') + '. Please contact me to arrange access, and let me know in writing when the work will be done.' +
        '\n\nUnder the renting laws in ' + (STATE[v.state] || 'my state or territory') + ', the landlord must keep the property in reasonable repair. If an issue is urgent and puts anyone at risk, I will report it straight away by phone as well.\n\nThank you for your help.'; } },
    bond: { t: 'Ask for your rental bond back', to: 'Landlord or agent name', subj: 'Return of bond for {addr}',
      f: [['addr', 'Rental property address'], ['left', 'The date you moved out', 'date'], ['note', 'Anything to add (optional)', 'textarea', 'For example: I cleaned the property and returned all keys.']],
      body: function (v) { return 'I moved out of ' + v.addr + (v.left ? ' on ' + v.left : '') + ' and have returned the keys. I am writing to ask for my full bond to be returned.' +
        (v.note ? '\n\n' + v.note : '') + '\n\nPlease sign the bond refund form or lodge the refund with the bond authority in ' + (STATE[v.state] || 'my state or territory') + '. If you plan to claim any part of the bond, please tell me in writing what for and send any quotes or receipts.' +
        '\n\nIf we cannot agree, I understand either of us can ask the state bond authority or tribunal to decide.\n\nThank you.'; } },
    refund: { t: 'Ask a business for a refund, repair or replacement', to: 'Business name', subj: 'Faulty product: {item}',
      f: [['item', 'What you bought'], ['when', 'When you bought it', 'date'], ['price', 'Price paid (optional)'], ['fault', 'What is wrong with it', 'textarea', 'For example: The kettle stopped heating after two weeks of normal use.'], ['want', 'What you want', 'select', ['A refund', 'A replacement', 'A repair']]],
      body: function (v) { return 'On ' + (v.when || '[date]') + ' I bought ' + v.item + (v.price ? ' for ' + v.price : '') + ' from your business.\n\nThe problem: ' + v.fault +
        '\n\nUnder the Australian Consumer Law, products must be of acceptable quality and do what they are supposed to do. When there is a major problem, I can choose a refund or a replacement. When the problem is minor, the business can choose to repair it instead.' +
        '\n\nI am asking for ' + (v.want || 'a refund').toLowerCase() + '. I have my proof of purchase. Please reply within 14 days.\n\nThank you.'; } },
    hardship: { t: 'Ask for help paying a bill (hardship)', to: 'Company name (energy, water, phone or internet)', subj: 'Request for payment help: account {acct}',
      f: [['acct', 'Account number (it is on your bill)'], ['reason', 'Why you need help (keep it short)', 'textarea', 'For example: I lost hours at work and cannot pay the full bill this month.'], ['offer', 'What you can pay', 'text', 'For example: $40 a fortnight']],
      body: function (v) { return 'I am writing about account ' + v.acct + '. I am having trouble paying my bill. ' + v.reason +
        '\n\nPlease tell me about your hardship program and payment plans. I would like to set up a payment plan' + (v.offer ? ' of ' + v.offer : '') + ' that I can afford, and I ask that my service is not disconnected while we agree on a plan.' +
        '\n\nPlease also tell me about any rebates, concessions or government help I may be able to get.\n\nThank you.'; } },
    flex: { t: 'Ask your employer for flexible work', to: 'Manager name', subj: 'Request for flexible working arrangements',
      f: [['change', 'What you are asking for', 'textarea', 'For example: To start and finish one hour earlier on Mondays and Wednesdays.'], ['why', 'Why you need it', 'textarea', 'For example: To pick up my child from school.'], ['from', 'Start date', 'date']],
      body: function (v) { return 'I would like to make a formal request for flexible working arrangements.\n\nWhat I am asking for: ' + v.change + '\n\nWhy: ' + v.why + (v.from ? '\n\nI would like this to start from ' + v.from + '.' : '') +
        '\n\nI am happy to talk about how this can work for the team. Under the National Employment Standards, eligible employees can ask for flexible working arrangements, and the employer must give a written response within 21 days.\n\nThank you for considering my request.'; } },
    council: { t: 'Report a problem to your local council', to: 'Council name', subj: 'Report: {what} at {where}',
      f: [['what', 'What the problem is', 'text', 'For example: Large pothole, dumped rubbish, broken footpath'], ['where', 'Where exactly'], ['detail', 'More detail', 'textarea', 'For example: It is near the bus stop and people are tripping on it.']],
      body: function (v) { return 'I would like to report a problem: ' + v.what + ' at ' + v.where + '.\n\n' + v.detail + '\n\nPlease let me know the reference number for this report and when it will be looked at.\n\nThank you.'; } }
  };
  var pick = $('ltpick'), fields = $('ltfields'), out = $('ltout'), box = $('lttext');
  pick.innerHTML = Object.keys(T).map(function (k) { return '<option value="' + k + '">' + esc(T[k].t) + '</option>'; }).join('');
  var saved = {}; try { saved = JSON.parse(localStorage.getItem('ea_letter_me') || '{}') || {}; } catch (e) {}
  ['ltname', 'ltaddr', 'ltphone', 'ltemail'].forEach(function (id) { if (saved[id]) $(id).value = saved[id]; });
  try { var st = localStorage.getItem('ea_state'); if (st && $('ltstate')) $('ltstate').value = st; } catch (e) {}
  function draw() {
    var t = T[pick.value]; $('ltto').placeholder = t.to;
    fields.innerHTML = t.f.map(function (f) {
      var id = 'lf-' + f[0], lab = '<label for="' + id + '">' + esc(f[1]) + '</label>';
      if (f[2] === 'textarea') return lab + '<textarea id="' + id + '" rows="3" maxlength="1200" placeholder="' + esc(f[3] || '') + '"></textarea>';
      if (f[2] === 'select') return lab + '<select id="' + id + '">' + f[3].map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
      if (f[2] === 'date') return lab + '<input id="' + id + '" type="date">';
      return lab + '<input id="' + id + '" maxlength="200" placeholder="' + esc(f[3] || '') + '">';
    }).join('');
    out.hidden = true;
  }
  function fmtDate(v) { if (!v) return ''; var p = v.split('-'); var dt = new Date(+p[0], +p[1] - 1, +p[2]); return dt.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }); }
  pick.addEventListener('change', draw); draw();
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = T[pick.value], v = { state: $('ltstate') ? $('ltstate').value : '' }, miss = null;
    t.f.forEach(function (f) { var el = $('lf-' + f[0]); var val = (el.value || '').trim(); if (f[2] === 'date') val = fmtDate(val); v[f[0]] = val; if (!val && !/optional/.test(f[1]) && f[2] !== 'date' && !miss) miss = el; });
    var me = { ltname: $('ltname').value.trim(), ltaddr: $('ltaddr').value.trim(), ltphone: $('ltphone').value.trim(), ltemail: $('ltemail').value.trim() };
    if (!me.ltname) miss = miss || $('ltname');
    if (miss) { miss.focus(); $('ltmsg').textContent = 'Please fill in this box first.'; return; }
    $('ltmsg').textContent = '';
    try { localStorage.setItem('ea_letter_me', JSON.stringify(me)); } catch (e2) {}
    var today = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
    var subj = t.subj.replace(/\{(\w+)\}/g, function (_, k) { return v[k] || ''; });
    var to = $('ltto').value.trim();
    var txt = me.ltname + (me.ltaddr ? '\n' + me.ltaddr : '') + (me.ltphone ? '\n' + me.ltphone : '') + (me.ltemail ? '\n' + me.ltemail : '') + '\n\n' + today + '\n\n' + (to ? to + '\n\n' : '') +
      'Subject: ' + subj + '\n\nDear ' + (to || 'Sir or Madam') + ',\n\n' + t.body(v) + '\n\nYours sincerely,\n\n' + me.ltname;
    box.value = txt; out.hidden = false; out.dataset.subj = subj; box.focus();
    out.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  function say(m) { $('ltmsg2').textContent = m; }
  $('ltcopy').addEventListener('click', function () { if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(function () { say('Copied. Paste it into an email or a document.'); }, function () { box.select(); say('Select all the text and copy it.'); }); else { box.select(); say('Select all the text and copy it.'); } });
  $('ltmail').addEventListener('click', function () { location.href = 'mailto:?subject=' + encodeURIComponent(out.dataset.subj || '') + '&body=' + encodeURIComponent(box.value); });
  $('ltsave').addEventListener('click', function () {
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([box.value], { type: 'text/plain' })); a.download = 'letter.txt'; d.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); say('Saved as letter.txt.');
  });
  $('ltprint').addEventListener('click', function () { $('ltprintbox').textContent = box.value; window.print(); });
  $('ltforget').addEventListener('click', function () { try { localStorage.removeItem('ea_letter_me'); } catch (e) {} ['ltname', 'ltaddr', 'ltphone', 'ltemail'].forEach(function (id) { $(id).value = ''; }); say('Your details were removed from this device.'); });
})();
