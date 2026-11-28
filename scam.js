/* Everyday Australia: Scam checker. Rules run on your device; nothing is sent unless you tap the AI check in the Claude app. */
(function () {
  var d = document;
  function $(id) { return d.getElementById(id); }
  function el(t, c, txt) { var e = d.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function cuse(n) { try { return (window.claude && window.claude.use) ? window.claude.use(n) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } }
  var sample = null; cuse('sample').then(function (s) { sample = s; });
  var R = [
    [3, /gift ?cards?|itunes card|google play card|steam card/i, 'Asks for gift cards. No real business or government agency asks you to pay with gift cards.'],
    [3, /\b(bitcoin|crypto|usdt|tether|btc|eth)\b/i, 'Mentions crypto payment. Scammers love crypto because it is hard to get back.'],
    [3, /remote access|anydesk|teamviewer|quick ?support|download (this|the) app to fix/i, 'Asks you to install remote access software. Never let a stranger control your device.'],
    [3, /(one[- ]time|verification|security) code|\bOTP\b|6[- ]digit code/i, 'Asks for a code sent to your phone. Never share these codes with anyone.'],
    [3, /hi (mum|mom|dad)|new (phone )?number.{0,30}(mum|mom|dad)|lost my phone/i, '"Hi Mum" style message from a new number. Call your child on their old number to check.'],
    [2, /(urgent|immediately|within 24 hours|today only|final notice|act now|last chance|suspend(ed)?|locked|blocked|arrest|warrant|deport)/i, 'Uses pressure or threats to rush you. Real organisations give you time.'],
    [2, /(toll|linkt|e-?toll|unpaid toll|parking fine)/i, 'Unpaid toll or fine message. These are a very common scam. Check by going to the official toll or fines site yourself.'],
    [2, /(parcel|package|delivery|auspost|australia post|courier).{0,40}(fee|pay|redeliver|missed|held|address)/i, 'Parcel or redelivery fee. A very common text scam.'],
    [2, /(ato|tax office|mygov|centrelink|medicare|services australia).{0,60}(refund|debt|suspend|verify|update|link|click)/i, 'Claims to be the ATO, myGov, Centrelink or Medicare and wants you to click or pay. They do not send links in texts asking you to log in.'],
    [2, /(bank|commbank|westpac|nab|anz).{0,60}(verify|confirm|suspend|unusual|locked|click|call)/i, 'Claims to be your bank. Hang up or ignore it and call the number on the back of your card.'],
    [2, /(won|winner|prize|lottery|inheritance|unclaimed|free iphone|selected)/i, 'Says you won something you never entered. That is a scam.'],
    [2, /(guaranteed|risk[- ]free|double your money|\d{2,}% (return|profit)|passive income)/i, 'Promises big or guaranteed returns. Real investments never guarantee profits.'],
    [2, /(work from home|earn \$?\d+ ?(a|per) (day|hour)|like (videos|posts) and earn|task job)/i, 'Easy money job offer. Task and "like videos" jobs are a common scam.'],
    [2, /(bsb|account number|card number|cvv|pin\b|password|passport|licence number|tax file number|\btfn\b)/i, 'Asks for bank, card, password or ID details. Do not send these.'],
    [1, /https?:\/\/|www\.|bit\.ly|tinyurl|\.(top|xyz|click|info|cc|icu|shop)\b/i, 'Has a link. Do not tap links in unexpected messages. Type the official address yourself.'],
    [1, /(dear customer|dear user|valued customer)/i, 'Does not use your name.'],
    [1, /(pay|transfer|payid|send money|wire)/i, 'Asks for a payment or transfer.'],
    [1, /(love|darling|sweetheart|soulmate).{0,80}(money|visa|ticket|hospital|customs)/i, 'Online friend or partner asking for money. A sign of a romance scam.']
  ];
  var f = $('scf'), t = $('sct'), out = $('scout');
  if (!f) return;
  function show(score, hits) {
    out.textContent = ''; out.hidden = false;
    var lvl = score >= 4 ? ['High risk: this looks like a scam', 'bad'] : score >= 2 ? ['Be careful: some warning signs', 'warn'] : ['No common warning signs found', 'ok'];
    var h = el('h2', 'sc-' + lvl[1], lvl[0]); out.appendChild(h);
    if (hits.length) { var ul = el('ul'); hits.forEach(function (x) { ul.appendChild(el('li', null, x)); }); out.appendChild(ul); }
    out.appendChild(el('p', 'note', score >= 2 ? 'Do not click, reply, pay or share details. If you already did, call your bank now and contact IDCARE on 1800 595 160 (free).' : 'This check only looks for common signs. A scam can still look normal. If in doubt, contact the organisation using details you find yourself, not the ones in the message.'));
    var a = el('p', 'acts');
    [['https://www.scamwatch.gov.au/report-a-scam', 'Report it to Scamwatch'], ['https://www.cyber.gov.au/report-and-recover/report', 'Report cybercrime (ReportCyber)'], ['https://www.idcare.org', 'Get help from IDCARE']].forEach(function (l) { var x = el('a', 'btn', l[1] + ' ↗'); x.href = l[0]; x.target = '_blank'; x.rel = 'noopener'; a.appendChild(x); });
    out.appendChild(a);
    if (window.EACard && score >= 2) { var w = el('button', 'btn', 'Warn your family: share a card'); w.type = 'button'; w.onclick = function () { window.EACard.share(window.EACard.make({ tag: 'Scam warning', title: 'Watch out for this kind of message', lines: hits.slice(0, 4), theme: 'red', foot: 'Check any message free: Everyday Australia scam checker' }), 'scam-warning'); }; out.appendChild(w); }
    if (sample) { var b = el('button', 'aibtn', 'Ask the AI for a second opinion'); b.type = 'button'; b.onclick = function () { ai(b); }; out.appendChild(b); }
    try { out.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
  }
  function ai(b) {
    b.disabled = true; b.textContent = 'Checking...';
    var box = el('div'); out.appendChild(box);
    sample('You help people in Australia spot scams. Read the message below and reply in plain English, under 120 words, no em dashes: 1) is it likely a scam, maybe, or likely real, 2) the warning signs, 3) what to do next in Australia (Scamwatch, the official organisation, IDCARE 1800 595 160 if details were shared). Never tell them to click the link or call numbers in the message. Message:\n"""' + t.value.slice(0, 3000) + '"""', { modelTier: 'default' }).then(function (r) {
      box.appendChild(el('p', 'note', 'AI opinion: it can be wrong. When in doubt, treat it as a scam.'));
      String((r && r.text) || '').split(/\n+/).forEach(function (l) { if (l.trim()) box.appendChild(el('p', null, l.trim())); });
      b.textContent = 'Done';
    }).catch(function () { box.appendChild(el('p', 'mut', 'The AI check is not available right now.')); b.textContent = 'Not available'; });
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = t.value; if (!v.trim()) { t.focus(); return; }
    var score = 0, hits = [];
    R.forEach(function (r) { if (r[1].test(v)) { score += r[0]; hits.push(r[2]); } });
    show(score, hits);
  });
  d.querySelectorAll('[data-ex]').forEach(function (b) { b.addEventListener('click', function () { t.value = b.getAttribute('data-ex'); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit')); }); });
})();
