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
    /* show the new question at the top of the screen, with its answer below it */
    var last = out.lastElementChild; if (last) requestAnimationFrame(function () { var y = last.getBoundingClientRect().top + window.pageYOffset - 84; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); });
  }).observe(out, { childList: true });
})();

/* Ask page polish (Dec 2026): voice status in the message bar, one conversation (no duplicate voice log),
   tidy settings, smaller step buttons, other AI tools folded away. */
(function () {
  var d = document, f = d.getElementById('askf'), q = d.getElementById('askq'), out = d.getElementById('askout');
  if (!f || !q || !out) return;
  var css = d.createElement('style');
  css.textContent = [
    '.asst .talklog{display:none!important}',
    '.asst .talk>h2,.asst .talk>p.mut{display:none!important}',
    '.asst .talk{margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}',
    '.asst .talk .talkbtn:not(.astmic){display:none!important}',
    '.astvset{margin:14px 0;border:1px solid var(--line);border-radius:14px;padding:10px 14px;background:var(--bg)}',
    '.astvset>summary{cursor:pointer;font-weight:700;list-style:none}',
    '.astvset>summary::-webkit-details-marker{display:none}',
    '.astvset>summary:before{content:"⚙️  "}',
    '.astvoice{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0 0;padding:8px 14px;border-radius:12px;background:light-dark(#eef6ff,#14213a);color:var(--ink);font-weight:600}',
    '.astvoice button{min-height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-weight:700;cursor:pointer}',
    '.astmic.on{background:#dc2626!important;color:#fff!important;animation:astpulse 1.2s ease-in-out infinite}',
    '@keyframes astpulse{0%,100%{box-shadow:0 0 0 0 rgba(220,38,38,.5)}50%{box-shadow:0 0 0 10px rgba(220,38,38,0)}}',
    '@media (prefers-reduced-motion: reduce){.astmic.on{animation:none}}',
    '.asst .aistepbtns{display:flex;gap:8px;margin-top:6px}',
    '.asst .aistep{min-height:32px!important;padding:0 12px!important;font-size:14px!important;border-radius:999px!important}',
    '.asst .aistep.ok:before{content:"✓ "}',
    '.asst ol.aisteps>li.done{opacity:.6}',
    '.asst ol.aisteps>li.done .aistepbtns{display:none}',
    '.astmoreai{margin:18px 0;border:1px solid var(--line);border-radius:14px;padding:12px 16px}',
    '.astmoreai>summary{cursor:pointer;font-weight:700}',
    '.astmoreai .ea-ai{margin:10px 0 0!important}',
    '.astmoreai .ea-ai>h2{display:none}'
  ].join('\n');
  d.head.appendChild(css);

  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var T = window.EA_talk, bar = f.querySelector('.astbar');

  /* 1. Voice: show what is happening right under the message bar, where the person is looking */
  if (T && T.st) {
    var box = el('div', 'astvoice'); box.setAttribute('aria-live', 'polite'); box.hidden = true;
    var msg = el('span'); box.appendChild(msg);
    var stop = el('button', null, 'Stop'); stop.type = 'button'; stop.hidden = true;
    stop.addEventListener('click', function () { if (T.stop) T.stop(); stop.hidden = true; box.hidden = true; });
    box.appendChild(stop);
    f.appendChild(box);
    /* the message bar is fixed to the bottom of the screen, so the voice status floats just above it */
    function place() {
      if (!bar || getComputedStyle(bar).position !== 'fixed') { box.style.cssText = ''; return; }
      var r = bar.getBoundingClientRect();
      box.style.cssText = 'position:fixed;z-index:60;margin:0;box-sizing:border-box;left:' + r.left + 'px;width:' + r.width + 'px;bottom:' + Math.max(0, window.innerHeight - r.top + 6) + 'px;box-shadow:0 6px 20px rgba(0,0,0,.18)';
    }
    window.addEventListener('resize', place);
    var ph = q.placeholder;
    function sync() {
      var t = (T.st.textContent || '').trim(), on = /listening|heard/i.test(t);
      msg.textContent = t; box.hidden = !t; if (t) place();
      if (T.btn) { T.btn.classList.toggle('on', on); T.btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
      q.placeholder = on ? 'Listening... speak now' : ph;
      if (/answer ready|okay\./i.test(t)) setTimeout(function () { if ((T.st.textContent || '').trim() === t && !speaking()) box.hidden = true; }, 6000);
    }
    new MutationObserver(sync).observe(T.st, { childList: true, characterData: true, subtree: true });
    function speaking() { try { return speechSynthesis.speaking; } catch (e) { return false; } }
    setInterval(function () { var s = speaking(), l = T.btn && T.btn.classList.contains('on'); stop.hidden = !(s || l); stop.textContent = l ? 'Stop listening' : 'Stop reading'; if (s && box.hidden) { box.hidden = false; if (!msg.textContent) msg.textContent = 'Reading the answer aloud'; place(); } }, 400);
  }

  /* 2. Language, read-aloud and voice choices: one tidy, closed settings box */
  var panel = d.getElementById('talk');
  if (panel && !panel.closest('.astvset')) {
    var set = el('details', 'astvset'); set.appendChild(el('summary', null, 'Voice and language settings'));
    panel.parentNode.insertBefore(set, panel); set.appendChild(panel);
  }

  /* 3. Fold the long list of other AI tools away; it opens with one tap */
  function foldAI() {
    var s = d.querySelector('section.ea-ai'); if (!s || s.closest('.astmoreai')) return !!s;
    var det = el('details', 'astmoreai'); det.appendChild(el('summary', null, 'Ask another AI tool instead (Claude, ChatGPT, Gemini and more)'));
    s.parentNode.insertBefore(det, s); det.appendChild(s); return true;
  }
  if (!foldAI()) { var n = 0, iv = setInterval(function () { if (foldAI() || ++n > 40) clearInterval(iv); }, 250); }
})();
