/* Everyday Australia: Photo helper. Explains a bill, letter or form from a photo. The photo goes to Claude only when you tap Explain; we store nothing. */
(function () {
  var d = document;
  function $(id) { return d.getElementById(id); }
  function el(t, c, txt) { var e = d.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  var inp = $('phf'), prev = $('phprev'), go = $('phgo'), out = $('phout'), lang = $('phlang'), kind = $('phkind');
  if (!inp) return;
  var sample = null, canImg = false, blob = null;
  try { if (window.claude && window.claude.use) window.claude.use('sample').then(function (s) { sample = s; if (s && s.limits) s.limits().then(function (l) { canImg = !!(l && l.images); ready(); }).catch(ready); else ready(); }); } catch (e) { }
  function ready() { if (!sample || !canImg) { $('phnote').textContent = 'The photo helper works when this page is opened in the Claude app. You can still use the guides below.'; go.disabled = true; } }
  if (!(window.claude && window.claude.use)) ready(); else setTimeout(function () { if (!sample) ready(); }, 11000);
  function shrink(file, cb) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var m = 1600, w = img.width, h = img.height, k = Math.min(1, m / Math.max(w, h));
      var c = d.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      c.toBlob(function (b) { cb(b, c.toDataURL('image/jpeg', 0.6)); }, 'image/jpeg', 0.85);
    };
    img.onerror = function () { cb(null); };
    img.src = url;
  }
  inp.addEventListener('change', function () {
    var f = inp.files && inp.files[0]; out.textContent = ''; blob = null; prev.hidden = true;
    if (!f) return;
    if (!/^image\//.test(f.type)) { out.appendChild(el('p', 'note', 'Please choose a photo (JPG or PNG). For a PDF, take a screenshot first.')); return; }
    shrink(f, function (b, du) { if (!b) { out.appendChild(el('p', 'note', 'Could not open that photo. Try another one.')); return; } blob = b; prev.src = du; prev.hidden = false; });
  });
  go.addEventListener('click', function () {
    if (!blob) { inp.click(); return; }
    if (!sample) return;
    out.textContent = ''; var st = el('p', 'mut', 'Reading your photo... this can take a few seconds.'); out.appendChild(st);
    go.disabled = true;
    var L = lang.value || 'English';
    var prompt = 'You help people in Australia understand a ' + (kind.value || 'bill, letter or form') + ' from a photo. Reply in ' + L + ', plain and simple words, short lines, no em dashes. Use these headings:\n' +
      '1. What this is (who sent it and what it is about)\n2. Key details (amount, due date, reference, deadline) only if clearly visible; write "not shown" if not\n3. What you need to do next, as numbered steps\n4. Warning signs of a scam, if any; if it might be a scam, say to contact the organisation using details from its official website, not from the letter\n5. Free help in Australia that fits (for example the organisation itself, National Debt Helpline 1800 007 007, Legal Aid, Services Australia)\n' +
      'Rules: do not repeat full account numbers, card numbers, tax file numbers, Medicare numbers or ID numbers; show only the last 3 digits if needed. Do not guess anything you cannot read; say it is unclear. This is general information, not legal or financial advice. If the image is not a document, say so briefly.';
    sample(prompt, { images: [blob], modelTier: 'default', onText: function (x) { st.textContent = x.text; } }).then(function (r) {
      out.textContent = '';
      out.appendChild(el('p', 'note', 'AI explanation: it can misread things. Check the original document, and contact the sender if anything is unclear.'));
      String((r && r.text) || '').split(/\n+/).forEach(function (l) { l = l.trim(); if (!l) return; out.appendChild(/^#+\s|^\d\.\s+[A-Z]/.test(l) && l.length < 80 ? el('h3', null, l.replace(/^#+\s*/, '')) : el('p', null, l.replace(/^\*\*|\*\*$/g, ''))); });
      var b = el('p', 'acts'), a = el('a', 'btn', 'Write a reply letter'); a.href = 'letter-writer.html'; b.appendChild(a);
      var c = el('a', 'btn', 'Check if it is a scam'); c.href = 'scam-checker.html'; b.appendChild(c); out.appendChild(b);
    }).catch(function (e) {
      out.textContent = '';
      out.appendChild(el('p', 'mut', e && e.code === 'rate_limited' ? 'Too many requests right now. Try again in a minute.' : e && e.code === 'not_granted' ? 'The photo helper needs your OK to use Claude. Tap Explain again and allow it.' : 'The photo helper is not available right now.'));
    }).then(function () { go.disabled = false; });
  });
})();
