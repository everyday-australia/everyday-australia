/* AusSteps assistant layout for the Ask page: greeting, "Things I can do" cards, chat bubbles,
   and a message bar fixed at the bottom with the mic (two-way voice) and Send. Works with app.js and talk.js. */
(function () {
  var d = document, f = d.getElementById('askf'), q = d.getElementById('askq'), out = d.getElementById('askout');
  if (!f || !q || !out) return;
  d.body.classList.add('asst');
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ask(text) { q.value = text; if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true })); }

  // 1. Greeting and things I can do
  var home = el('section', 'asthome'); home.setAttribute('aria-label', 'What the helper can do');
  home.appendChild(el('p', 'asthi', 'Hello! I am your AusSteps helper.'));
  home.appendChild(el('p', 'astsub', 'Ask me anything about everyday life in Australia. Type, or tap the mic and talk with me in your own language.'));
  home.appendChild(el('h2', 'asth', 'Things I can do'));
  var grid = el('div', 'astcards');
  [['🏦', 'Show me how to open a bank account', 'Show me how to open a bank account, step by step. Before you start, tell me what I need.'],
   ['🩺', 'Find a bulk billing doctor', 'How do I find a bulk billing GP near me?'],
   ['🛡️', 'Check if a message is a scam', 'How can I tell if a text message or email is a scam?'],
   ['🏠', 'Get my rental bond back', 'How do I get my rental bond back when I move out?'],
   ['💳', 'Apply for Medicare', 'How do I apply for a Medicare card?'],
   ['🧾', 'Get a tax file number', 'How do I apply for a tax file number?']].forEach(function (c) {
    var b = el('button', 'astcard'); b.type = 'button';
    b.appendChild(el('span', 'astic', c[0])); b.appendChild(el('span', 'astct', c[1]));
    b.addEventListener('click', function () { ask(c[2]); });
    grid.appendChild(b);
  });
  home.appendChild(grid);
  home.appendChild(el('h2', 'asth', 'Questions? Ask away!'));
  var chips = el('div', 'astchips');
  ['What payments can I get from Centrelink?', 'How do I renew my Australian passport?', 'What are my rights if my landlord wants to raise the rent?', 'How do I start a small business with an ABN?'].forEach(function (t) {
    var b = el('button', 'astchip', t); b.type = 'button'; b.addEventListener('click', function () { ask(t); }); chips.appendChild(b);
  });
  home.appendChild(chips);
  var art = out.parentNode;
  art.insertBefore(home, art.firstChild);
  // language choice, read-aloud and the safety note go below the chat, in small print
  var tail = el('div', 'asttail');
  var tp = d.getElementById('talk'); if (tp) tail.appendChild(tp);
  var note = d.getElementById('aimode'); if (note) tail.appendChild(note);
  art.insertBefore(tail, out.nextSibling);

  // 2. Message bar: text box, mic (two-way voice from talk.js) and Send
  var bar = el('div', 'astbar');
  var T = window.EA_talk;
  if (T && T.btn) { T.btn.classList.add('astmic'); T.btn.setAttribute('aria-label', 'Talk with the helper'); bar.appendChild(T.btn); }
  /* the old Speak button stays in the page (app.js uses it) but is hidden by CSS */
  q.setAttribute('rows', '1'); q.placeholder = 'Ask me anything';
  bar.appendChild(q);
  var send = f.querySelector('button[type=submit]'); if (send) { send.classList.add('astsend'); send.textContent = 'Send'; bar.appendChild(send); }
  f.insertBefore(bar, f.firstChild);
  q.addEventListener('input', function () { q.style.height = 'auto'; q.style.height = Math.min(q.scrollHeight, 140) + 'px'; });
  // the suburb box is optional: fill it from the state the reader picked, keep it tucked away
  var wh = d.getElementById('askwhere');
  if (wh) { try { var st = (localStorage.getItem('ea_state') || '').toUpperCase(); if (st && !wh.value) wh.value = st; } catch (e) { } }

  // 3. Hide the greeting once a conversation starts, and keep the newest message in view
  new MutationObserver(function () {
    if (out.children.length) home.classList.add('used');
    var last = out.lastElementChild; if (last) last.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }).observe(out, { childList: true });
})();
