/* AusSteps: Talk mode for the Ask page (any language, hands-light voice) */
(function () {
  var d = document, f = d.getElementById('askf'), q = d.getElementById('askq'), out = d.getElementById('askout');
  if (!f || !q || !out) return;
  function cuse(n) { try { return (window.claude && window.claude.use) ? window.claude.use(n) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } }
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var LANGS = [['', 'Any language (auto)'], ['en-AU', 'English'], ['bn-BD', 'বাংলা Bengali'], ['ar-SA', 'العربية Arabic'], ['ur-PK', 'اردو Urdu'], ['hi-IN', 'हिन्दी Hindi'], ['pa-IN', 'ਪੰਜਾਬੀ Punjabi'], ['ta-IN', 'தமிழ் Tamil'], ['ne-NP', 'नेपाली Nepali'], ['zh-CN', '中文 Chinese'], ['vi-VN', 'Tiếng Việt Vietnamese'], ['id-ID', 'Bahasa Indonesia'], ['ms-MY', 'Bahasa Melayu'], ['tr-TR', 'Türkçe Turkish'], ['fa-IR', 'فارسی Persian'], ['so-SO', 'Soomaali Somali'], ['fil-PH', 'Filipino'], ['ko-KR', '한국어 Korean'], ['ja-JP', '日本語 Japanese'], ['el-GR', 'Ελληνικά Greek'], ['it-IT', 'Italiano'], ['es-ES', 'Español'], ['fr-FR', 'Français']];
  var panel = el('section', 'talk'); panel.setAttribute('aria-label', 'Talk to the helper');
  panel.appendChild(el('h2', null, 'Talk to AusSteps'));
  panel.appendChild(el('p', 'mut', 'Tap the button and speak in your own language. You see what you said, then the reply appears below it and is read aloud in the same language. Say "next step" to hear the steps one by one, "take me to" a page, or "directions to" a place.'));
  var row = el('div', 'talkrow');
  var lab = el('label', 'sr', 'Language'); lab.htmlFor = 'talklang';
  var sel = el('select'); sel.id = 'talklang'; LANGS.forEach(function (l) { sel.appendChild(new Option(l[1], l[0])); });
  try { sel.value = localStorage.getItem('ea_talklang') || ''; } catch (e) { }
  sel.addEventListener('change', function () { try { localStorage.setItem('ea_talklang', sel.value); } catch (e) { } });
  var btn = el('button', 'talkbtn', '🎤 Tap to talk'); btn.type = 'button';
  var spk = el('label', 'talkspk'); var cb = el('input'); cb.type = 'checkbox'; cb.checked = true; spk.appendChild(cb); spk.appendChild(d.createTextNode(' Read answers aloud'));
  row.appendChild(lab); row.appendChild(sel); row.appendChild(btn); row.appendChild(spk); panel.appendChild(row);
  var st = el('p', 'talkst'); st.setAttribute('aria-live', 'polite'); panel.appendChild(st);
  var log = el('div', 'talklog'); log.setAttribute('aria-live', 'polite'); log.hidden = true; panel.appendChild(log);
  function bubble(who, text, link) {
    log.hidden = false; var b = el('div', 'tmsg ' + (who === 'you' ? 'tyou' : 'tbot'));
    b.appendChild(el('span', 'twho', who === 'you' ? 'You said' : 'AusSteps replied'));
    var p = el('p', null, text); if (sel.value) p.lang = sel.value.split('-')[0]; b.appendChild(p);
    if (link) { var a = el('a', null, link[0]); a.href = link[1]; b.appendChild(a); }
    log.appendChild(b); b.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return b;
  }
  var pending = null;
  var chips = el('div', 'talkchips'); chips.appendChild(el('span', 'mut', 'Show me how to: '));
  ['open a bank account', 'apply for a tax file number', 'get a Medicare card', 'renew my Australian passport', 'find a bulk billing GP', 'get my rental bond back', 'apply for Centrelink payments', 'start a small business with an ABN'].forEach(function (t) {
    var c = el('button', 'chip', t); c.type = 'button'; c.addEventListener('click', function () { bubble('you', 'Show me how to ' + t); send('Show me how to ' + t + ', step by step. Before you start, tell me what I need.'); }); chips.appendChild(c);
  });
  panel.appendChild(chips);
  f.parentNode.insertBefore(panel, f);
  panel.id = 'talk';
  if (location.hash === '#talk') setTimeout(function () { try { panel.scrollIntoView({ block: 'start' }); btn.focus(); } catch (e) { } }, 300);
  var dict = null, tts = null, R = window.SpeechRecognition || window.webkitSpeechRecognition, listening = false, buf = '', stepIdx = 0;
  cuse('dictation').then(function (x) { dict = x; if (dict) { dict.onFinal(function (r) { buf = (buf ? buf + ' ' : '') + r.text; st.textContent = 'Heard: ' + buf; }); dict.onPartial(function (r) { st.textContent = 'Listening: ' + (buf ? buf + ' ' : '') + r.text; }); dict.onState(function (s) { if (s.state === 'listening') { listening = true; btn.textContent = '■ Done talking'; } else { listening = false; btn.textContent = '🎤 Tap to talk'; if (buf.trim()) { var t = buf.trim(); buf = ''; handle(t); } } }); } });
  cuse('tts').then(function (x) { tts = x; });
  if (!R) setTimeout(function () { if (!dict) { btn.disabled = true; st.textContent = 'Voice input is not available in this browser. Use Chrome or Edge, or type below.'; } }, 1500);
  btn.addEventListener('click', function () {
    stopSpeaking();
    if (dict) { if (listening) { dict.stop().catch(function () { }); return; } buf = ''; dict.start().catch(function (e) { st.textContent = e && e.code === 'not_granted' ? 'Microphone is off for this page. You can type instead.' : 'Could not start the microphone. Try again.'; }); return; }
    if (!R) return;
    try {
      var r = new R(); r.lang = sel.value || navigator.language || 'en-AU'; r.interimResults = true;
      r.onstart = function () { listening = true; btn.textContent = '■ Listening...'; st.textContent = 'Listening...'; };
      r.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; st.textContent = 'Heard: ' + t; if (e.results[e.results.length - 1].isFinal) buf = t; };
      r.onend = function () { listening = false; btn.textContent = '🎤 Tap to talk'; if (buf.trim()) { var t = buf.trim(); buf = ''; handle(t); } };
      r.onerror = function () { st.textContent = 'Could not hear that. Tap and try again, or type below.'; };
      r.start();
    } catch (e) { st.textContent = 'Voice input could not start. Please type instead.'; }
  });
  function langName() { var o = sel.options[sel.selectedIndex]; return sel.value ? o.textContent.replace(/^[^A-Za-z]*\s/, '') : ''; }
  function send(text) { var ln = langName(); q.value = text + (ln && ln !== 'English' ? ' (Please answer in ' + ln + '.)' : (ln ? '' : ' (Answer in the same language I used.)')); pending = bubble('bot', '...'); if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true })); watch(); }
  function rank(t) { var SI = window.H2C_SEARCH || [], ws = t.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 2; }); var best = null, bs = 0; SI.forEach(function (x) { if (/^https?:/.test(x.u)) return; var h = (x.t + ' ' + (x.x || '')).toLowerCase(), s = 0; ws.forEach(function (w) { if (x.t.toLowerCase().indexOf(w) >= 0) s += 3; else if (h.indexOf(w) >= 0) s += 1; }); if (s > bs) { bs = s; best = x; } }); return best; }
  function handle(t) {
    var m; bubble('you', t);
    if (/^(next|next step|done|continue)\.?$/i.test(t)) return readStep(1);
    if (/^(repeat|again|say that again)\.?$/i.test(t)) return readStep(0);
    if (/^(stop|be quiet|quiet)\.?$/i.test(t)) return stopSpeaking();
    if ((m = t.match(/^(?:directions to|navigate to|how do i get to|take me to the address)\s+(.+)/i))) {
      var url = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(m[1].replace(/[.?!]$/, ''));
      st.textContent = 'Opening directions to ' + m[1] + ' in Google Maps.'; bubble('bot', 'Opening directions to ' + m[1] + ' in Google Maps.'); say('Opening directions to ' + m[1]); window.open(url, '_blank', 'noopener'); return;
    }
    if ((m = t.match(/^(?:take me to|open|go to|show me the)\s+(?:the\s+)?(.+?)(?:\s+page)?[.?!]?$/i))) {
      var hit = rank(m[1]); if (hit) { st.textContent = 'Opening ' + hit.t + '...'; bubble('bot', 'Opening ' + hit.t + '.'); say('Opening ' + hit.t); setTimeout(function () { location.href = hit.u; }, 1200); return; }
    }
    send(t);
  }
  var obs = null, lastLen = 0, timer = null;
  function watch() {
    stepIdx = 0; if (obs) obs.disconnect();
    obs = new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var a = out.querySelectorAll('.aians'); a = a[a.length - 1]; if (!a) return;
        var txt = a.textContent || ''; if (/^(Working|Searching)/.test(txt.trim()) || txt.length === lastLen) return;
        lastLen = txt.length; obs.disconnect(); answered(a);
      }, 1800);
    });
    obs.observe(out, { childList: true, subtree: true, characterData: true });
  }
  function section(a, re) { var hs = a.querySelectorAll('h2,h3'), s = ''; for (var i = 0; i < hs.length; i++) { if (re.test(hs[i].textContent)) { var n = hs[i].nextElementSibling; while (n && !/^H[23]$/.test(n.tagName)) { s += ' ' + n.textContent; n = n.nextElementSibling; } break; } } return s.trim(); }
  function answered(a) {
    var short = section(a, /short answer/i) || (a.querySelector('p') || {}).textContent || '';
    var steps = a.querySelectorAll('ol.aisteps > li, ol > li');
    var off = !!a.querySelector('.aioff'), top = a.parentNode && a.parentNode.querySelector('.aisrc a');
    var qa = a.querySelector('.aiqa p'); if (off) short = qa ? qa.textContent : ((top ? 'The best matching page is: ' + top.textContent + '.' : 'Here are the best matching pages.') + ' You can also tap a free AI below.');
    if (pending) { pending.querySelector('p').textContent = short || 'The full answer is below.'; var ja = el('a', null, 'See the full answer'); ja.href = '#'; ja.addEventListener('click', function (e) { e.preventDefault(); a.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); pending.appendChild(ja); if (off && top) { var tl = el('a', null, ' Open ' + top.textContent); tl.href = top.href; pending.appendChild(tl); } pending = null; }
    st.textContent = 'Answer ready.' + (steps.length ? ' Say "next step" to hear the steps.' : '');
    if (cb.checked && short) say(short.slice(0, 1200) + (steps.length ? ' Tap to talk and say next step to hear the steps one by one.' : ''));
  }
  function readStep(delta) {
    var a = out.querySelectorAll('.aians'); a = a[a.length - 1]; if (!a) return;
    var steps = a.querySelectorAll('ol.aisteps > li, ol > li'); if (!steps.length) return say('There are no steps in this answer.');
    stepIdx = Math.min(steps.length, Math.max(1, stepIdx + delta || 1));
    var li = steps[stepIdx - 1], c = li.cloneNode(true), r = c.querySelector('.aistepbtns'); if (r) r.remove();
    li.scrollIntoView({ behavior: 'smooth', block: 'center' });
    say('Step ' + stepIdx + '. ' + c.textContent.trim() + (stepIdx === steps.length ? ' That was the last step.' : ''));
  }
  function stopSpeaking() { try { if (tts) tts.stop(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
  function say(text) {
    if (!cb.checked || !text) return;
    if (tts) { tts.speak(text.slice(0, 1900)).catch(function () { webSay(text); }); return; }
    webSay(text);
  }
  function webSay(text) { try { var u = new SpeechSynthesisUtterance(text.slice(0, 1900)); if (sel.value) u.lang = sel.value; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } }
})();
