// Kids zone: learning activities for children, from toddlers to high school. No sign up, nothing leaves the device.
(function () {
  'use strict';
  var root = document.getElementById('kz'); if (!root) return;
  function $(t, a, kids) {
    var n = document.createElement(t);
    if (a) Object.keys(a).forEach(function (k) {
      if (k === 'text') n.textContent = a[k]; else if (k === 'cls') n.className = a[k];
      else if (k === 'on') Object.keys(a.on).forEach(function (ev) { n.addEventListener(ev, a.on[ev]); });
      else n.setAttribute(k, a[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function say(t) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'en-AU'; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) {} }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function best(k, v) { var key = 'ea_game_kz_' + k, o = 0; try { o = +localStorage.getItem(key) || 0; if (v != null && v > o) { localStorage.setItem(key, v); return true; } } catch (e) {} return v == null ? o : false; }
  function panel(title, help) { var p = $('div', { cls: 'kzp' }, [$('h3', { text: title }), help ? $('p', { cls: 'mut', text: help }) : null]); return p; }
  function choices(box, opts, right, done) {
    var row = $('div', { cls: 'kzch' });
    opts.forEach(function (o) {
      row.appendChild($('button', { type: 'button', cls: 'kzbtn', text: String(o), on: { click: function (ev) {
        var ok = String(o) === String(right);
        ev.target.classList.add(ok ? 'ok' : 'no');
        if (ok) { Array.prototype.forEach.call(row.children, function (b) { b.disabled = true; }); setTimeout(function () { done(true); }, 600); }
        else { say('Try again'); done(false); }
      } } }));
    });
    box.appendChild(row);
  }
  // A quiz runner: make() returns {q, opts, right, speak}; 10 questions, stars at the end.
  function quiz(p, name, make, total) {
    total = total || 10;
    var area = $('div', { cls: 'kzq' }), n = 0, score = 0, first = true;
    p.appendChild(area);
    function next() {
      area.textContent = '';
      if (n >= total) {
        var nb = best(name, score);
        area.appendChild($('p', { cls: 'kzbig', text: score + ' out of ' + total }));
        area.appendChild($('p', { cls: 'kzstars', text: new Array(Math.round(score / total * 5) + 1).join('⭐') }));
        area.appendChild($('p', { text: nb ? 'New best score!' : 'Best score: ' + best(name) + ' out of ' + total }));
        area.appendChild($('button', { type: 'button', cls: 'btn', text: 'Play again', on: { click: function () { n = 0; score = 0; next(); } } }));
        say('Well done! You got ' + score + ' out of ' + total);
        return;
      }
      var it = make(); first = true;
      area.appendChild($('p', { cls: 'kzcount', text: 'Question ' + (n + 1) + ' of ' + total }));
      if (it.node) area.appendChild(it.node);
      area.appendChild($('p', { cls: 'kzbig', text: it.q }));
      if (it.speak) { area.appendChild($('button', { type: 'button', cls: 'kzsay', text: '🔊 Hear it', on: { click: function () { say(it.speak); } } })); say(it.speak); }
      if (it.type) {
        var inp = $('input', { cls: 'kzin', inputmode: it.type === 'num' ? 'numeric' : 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Your answer' });
        var fb = $('p', { cls: 'kzfb', 'aria-live': 'polite' });
        var go = function () {
          var v = inp.value.trim().toLowerCase();
          if (!v) return;
          if (v === String(it.right).toLowerCase()) { if (first) score++; fb.textContent = '✅ Correct!'; say('Correct'); n++; setTimeout(next, 800); }
          else { first = false; fb.textContent = 'Not quite. ' + (it.hint || 'Try again.'); say('Try again'); }
        };
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
        area.appendChild($('div', { cls: 'kzrow' }, [inp, $('button', { type: 'button', cls: 'btn', text: 'Check', on: { click: go } })]));
        area.appendChild(fb); inp.focus();
      } else {
        choices(area, it.opts, it.right, function (ok) { if (ok) { if (first) score++; n++; next(); } else first = false; });
      }
    }
    next();
  }
  function opts(right, make, k) { var s = {}; s[right] = 1; var o = [right]; var guard = 0; while (o.length < (k || 4) && guard++ < 50) { var v = make(); if (!s[v]) { s[v] = 1; o.push(v); } } return shuffle(o); }

  var A = {
    // ---------- early primary ----------
    abc: function (p) {
      var W = 'Apple Ball Cat Dog Egg Fish Goat Hat Igloo Jam Kite Lion Moon Nest Orange Pencil Queen Rabbit Sun Tree Umbrella Van Water Box Yoyo Zebra'.split(' ');
      var E = ['🍎', '⚽', '🐱', '🐶', '🥚', '🐟', '🐐', '🧢', '🛧', '🍓', '🪁', '🦁', '🌙', '🪹', '🍊', '✏️', '👸', '🐇', '☀️', '🌳', '☂️', '🚐', '💧', '📦', '🪀', '🦓'];
      var show = $('p', { cls: 'kzbig', 'aria-live': 'polite', text: 'Tap a letter' });
      var g = $('div', { cls: 'kzgrid' });
      W.forEach(function (w, i) {
        var L = w[0];
        g.appendChild($('button', { type: 'button', cls: 'kzl', 'aria-label': L, text: L + L.toLowerCase(), on: { click: function () { show.textContent = E[i] + ' ' + L + ' is for ' + w; say(L + '. ' + L + ' is for ' + w); } } }));
      });
      p.appendChild(show); p.appendChild(g);
    },
    count: function (p) {
      var EM = ['🍎', '⭐', '🐟', '🎈', '🚗', '🌼'];
      quiz(p, 'count', function () {
        var add = Math.random() < 0.5, a = rnd(1, add ? 5 : 9), b = add ? rnd(1, 5) : 0, e = EM[rnd(0, EM.length - 1)];
        var pic = $('p', { cls: 'kzpic', 'aria-hidden': 'true', text: new Array(a + 1).join(e) + (add ? '  +  ' + new Array(b + 1).join(e) : '') });
        var r = a + b;
        return { node: pic, q: add ? a + ' + ' + b + ' = ?' : 'How many?', right: r, opts: opts(r, function () { return Math.max(0, r + rnd(-3, 3)); }), speak: add ? a + ' plus ' + b : 'How many can you count?' };
      });
    },
    clock: function (p) {
      quiz(p, 'clock', function () {
        var h = rnd(1, 12), m = [0, 15, 30, 45][rnd(0, 3)];
        function txt(h, m) { return h + ':' + (m < 10 ? '0' : '') + m; }
        var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
        s.setAttribute('viewBox', '0 0 120 120'); s.setAttribute('class', 'kzclock'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'A clock face');
        function el(t, at) { var x = document.createElementNS(ns, t); Object.keys(at).forEach(function (k) { x.setAttribute(k, at[k]); }); s.appendChild(x); return x; }
        el('circle', { cx: 60, cy: 60, r: 54, fill: 'none', stroke: 'currentColor', 'stroke-width': 4 });
        for (var i = 1; i <= 12; i++) { var a = i * Math.PI / 6; var t = el('text', { x: 60 + 42 * Math.sin(a), y: 64 - 42 * Math.cos(a), 'text-anchor': 'middle', 'font-size': 11, fill: 'currentColor' }); t.textContent = i; }
        var ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
        el('line', { x1: 60, y1: 60, x2: 60 + 26 * Math.sin(ha), y2: 60 - 26 * Math.cos(ha), stroke: 'currentColor', 'stroke-width': 6, 'stroke-linecap': 'round' });
        el('line', { x1: 60, y1: 60, x2: 60 + 40 * Math.sin(ma), y2: 60 - 40 * Math.cos(ma), stroke: '#00a86b', 'stroke-width': 4, 'stroke-linecap': 'round' });
        var r = txt(h, m);
        return { node: s, q: 'What time is it?', right: r, opts: opts(r, function () { return txt(rnd(1, 12), [0, 15, 30, 45][rnd(0, 3)]); }) };
      });
    },
    // ---------- upper primary ----------
    times: function (p) {
      var pick = $('select', { cls: 'kzsel', 'aria-label': 'Choose a times table' }, [$('option', { value: '0', text: 'Mixed 1 to 12' })]);
      for (var i = 1; i <= 12; i++) pick.appendChild($('option', { value: String(i), text: i + ' times table' }));
      var wrap = $('div');
      p.appendChild(pick); p.appendChild(wrap);
      function start() { wrap.textContent = ''; var t = +pick.value; quiz(wrap, 'times' + t, function () { var a = t || rnd(2, 12), b = rnd(1, 12); return { q: a + ' × ' + b + ' = ?', right: a * b, type: 'num' }; }); }
      pick.addEventListener('change', start); start();
    },
    spell: function (p) {
      var L = { 'Year 1 and 2': 'cat dog sun big red run fish jump play tree book look said have come', 'Year 3 and 4': 'because friend school beautiful animal people water family garden yellow should would answer castle', 'Year 5 and 6': 'necessary separate environment government temperature knowledge rhythm neighbour library Wednesday February immediately recommend' };
      var pick = $('select', { cls: 'kzsel', 'aria-label': 'Choose a level' });
      Object.keys(L).forEach(function (k) { pick.appendChild($('option', { value: k, text: k })); });
      var wrap = $('div'); p.appendChild(pick); p.appendChild(wrap);
      function start() { wrap.textContent = ''; var words = shuffle(L[pick.value].split(' ')); var i = 0;
        quiz(wrap, 'spell' + pick.selectedIndex, function () { var w = words[i++ % words.length]; return { q: 'Listen, then type the word', speak: w, right: w, type: 'text', hint: 'Tap Hear it and try again.' }; }); }
      pick.addEventListener('change', start); start();
    },
    states: function (p) {
      var S = [['New South Wales', 'Sydney'], ['Victoria', 'Melbourne'], ['Queensland', 'Brisbane'], ['Western Australia', 'Perth'], ['South Australia', 'Adelaide'], ['Tasmania', 'Hobart'], ['Australian Capital Territory', 'Canberra'], ['Northern Territory', 'Darwin']];
      quiz(p, 'states', function () { var s = S[rnd(0, 7)], cap = Math.random() < 0.5;
        if (cap) return { q: 'What is the capital of ' + s[0] + '?', right: s[1], opts: opts(s[1], function () { return S[rnd(0, 7)][1]; }) };
        return { q: s[1] + ' is the capital of which state or territory?', right: s[0], opts: opts(s[0], function () { return S[rnd(0, 7)][0]; }) }; }, 8);
    },
    // ---------- high school ----------
    maths: function (p) {
      var pick = $('select', { cls: 'kzsel', 'aria-label': 'Choose a topic' }, ['Percentages', 'Solve for x', 'Fractions', 'Negative numbers', 'Squares and roots'].map(function (t) { return $('option', { value: t, text: t }); }));
      var wrap = $('div'); p.appendChild(pick); p.appendChild(wrap);
      function gcd(a, b) { return b ? gcd(b, a % b) : a; }
      var G = {
        'Percentages': function () { var pc = [5, 10, 15, 20, 25, 50, 75][rnd(0, 6)], n = rnd(1, 20) * 20; return { q: pc + '% of ' + n + ' = ?', right: n * pc / 100, type: 'num' }; },
        'Solve for x': function () { var x = rnd(-9, 12), a = rnd(2, 9), b = rnd(-20, 20); return { q: a + 'x ' + (b < 0 ? '− ' + (-b) : '+ ' + b) + ' = ' + (a * x + b) + '.  x = ?', right: x, type: 'num', hint: 'Undo the + or − first, then divide.' }; },
        'Fractions': function () { var d = [2, 3, 4, 5, 6, 8, 10, 12][rnd(0, 7)], a = rnd(1, d - 1), b = rnd(1, d - 1), n = a + b, g = gcd(n, d); var r = (n / g) + (d / g === 1 ? '' : '/' + (d / g)); return { q: a + '/' + d + ' + ' + b + '/' + d + ' = ?  (simplest form)', right: r, type: 'text', hint: 'Add the tops, keep the bottom, then simplify.' }; },
        'Negative numbers': function () { var a = rnd(-15, 15), b = rnd(-15, 15), m = Math.random() < 0.5; return { q: '(' + a + ') ' + (m ? '×' : '−') + ' (' + b + ') = ?', right: m ? a * b : a - b, type: 'num' }; },
        'Squares and roots': function () { var n = rnd(2, 15), r = Math.random() < 0.5; return r ? { q: '√' + (n * n) + ' = ?', right: n, type: 'num' } : { q: n + '² = ?', right: n * n, type: 'num' }; }
      };
      function start() { wrap.textContent = ''; quiz(wrap, 'maths' + pick.selectedIndex, G[pick.value]); }
      pick.addEventListener('change', start); start();
    },
    timer: function (p) {
      var left = 25 * 60, t = null, mode = 'Study';
      var big = $('p', { cls: 'kzbig kztime', 'aria-live': 'off', text: '25:00' }), lab = $('p', { cls: 'kzfb', 'aria-live': 'polite', text: 'Study for 25 minutes, then take a 5 minute break.' });
      function draw() { big.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); }
      function tick() { left--; draw(); if (left <= 0) { clearInterval(t); t = null; var brk = mode === 'Study'; mode = brk ? 'Break' : 'Study'; left = (brk ? 5 : 25) * 60; draw(); lab.textContent = brk ? 'Break time! Stand up, drink some water, rest your eyes.' : 'Break over. Ready for the next session?'; say(brk ? 'Time for a break' : 'Break is over'); } }
      var go = $('button', { type: 'button', cls: 'btn', text: 'Start', on: { click: function () { if (t) { clearInterval(t); t = null; go.textContent = 'Start'; } else { t = setInterval(tick, 1000); go.textContent = 'Pause'; } } } });
      var reset = $('button', { type: 'button', cls: 'btn kzghost', text: 'Reset', on: { click: function () { clearInterval(t); t = null; go.textContent = 'Start'; mode = 'Study'; left = 25 * 60; draw(); } } });
      p.appendChild(big); p.appendChild($('div', { cls: 'kzrow' }, [go, reset])); p.appendChild(lab);
    }
  };
  // open an activity when its button is tapped
  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]'); if (!b) return;
    var box = document.getElementById('kz-' + b.dataset.box);
    root.querySelectorAll('[data-box="' + b.dataset.box + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    box.textContent = '';
    var pnl = panel(b.dataset.title, b.dataset.help);
    box.appendChild(pnl); A[b.dataset.act](pnl);
    box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  });
})();
