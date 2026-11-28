/* Everyday Australia: Kids daily challenge. Same 5 questions for everyone each day. Streaks are saved on this device only. */
(function () {
  var d = document;
  function $(id) { return d.getElementById(id); }
  function el(t, c, txt) { var e = d.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  var box = $('kdq'); if (!box) return;
  var now = new Date(), key = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
  var seed = 0; for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
  function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function shuf(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var FACTS = [
    ['What is the capital city of Australia?', 'Canberra', ['Sydney', 'Melbourne', 'Perth']],
    ['How many states does Australia have?', '6', ['5', '7', '8']],
    ['Which is the largest state by area?', 'Western Australia', ['Queensland', 'New South Wales', 'Victoria']],
    ['Which animal carries its baby in a pouch?', 'Kangaroo', ['Echidna', 'Emu', 'Dingo']],
    ['What number do you call in an emergency in Australia?', '000', ['911', '999', '111']],
    ['Which ocean is on the east coast of Australia?', 'Pacific Ocean', ['Indian Ocean', 'Atlantic Ocean', 'Arctic Ocean']],
    ['The Great Barrier Reef is off the coast of which state?', 'Queensland', ['Tasmania', 'South Australia', 'Victoria']],
    ['Which island state is south of Victoria?', 'Tasmania', ['Kangaroo Island', 'Fraser Island', 'Phillip Island']],
    ['Which bird is on the Australian coat of arms with the kangaroo?', 'Emu', ['Kookaburra', 'Magpie', 'Cockatoo']],
    ['What do bees make?', 'Honey', ['Milk', 'Silk', 'Wax crayons']],
    ['How many days are in a week?', '7', ['5', '6', '10']],
    ['What gas do plants take in from the air?', 'Carbon dioxide', ['Oxygen', 'Helium', 'Steam']],
    ['Which planet do we live on?', 'Earth', ['Mars', 'Venus', 'Jupiter']],
    ['Which is the biggest ocean on Earth?', 'Pacific Ocean', ['Indian Ocean', 'Atlantic Ocean', 'Southern Ocean']],
    ['What should you do before crossing the road?', 'Stop, look and listen', ['Run fast', 'Close your eyes', 'Look at your phone']],
    ['Which sense do you use your nose for?', 'Smell', ['Taste', 'Hearing', 'Touch']]
  ];
  var WORDS = [['because', ['becuase', 'becos', 'beacause']], ['friend', ['freind', 'frend', 'friennd']], ['Wednesday', ['Wensday', 'Wednsday', 'Wedensday']], ['beautiful', ['beutiful', 'beautifull', 'beatiful']], ['library', ['libary', 'liberry', 'librery']], ['necessary', ['neccessary', 'necesary', 'nessesary']], ['February', ['Febuary', 'Februry', 'Feburary']], ['school', ['skool', 'shcool', 'scool']], ['different', ['diffrent', 'differant', 'difrent']], ['separate', ['seperate', 'separete', 'seprate']], ['kangaroo', ['kangaru', 'kangeroo', 'kangarooo']], ['environment', ['enviroment', 'envirnment', 'environmant']]];
  var Q = [];
  for (var k = 0; k < 2; k++) {
    var op = ri(0, 2), a, b, ans, q;
    if (op === 0) { a = ri(5, 60); b = ri(5, 40); ans = a + b; q = a + ' + ' + b; }
    else if (op === 1) { a = ri(20, 90); b = ri(1, a); ans = a - b; q = a + ' − ' + b; }
    else { a = ri(2, 12); b = ri(2, 12); ans = a * b; q = a + ' × ' + b; }
    var wrong = {}; while (Object.keys(wrong).length < 3) { var w = ans + ri(-10, 10); if (w !== ans && w >= 0) wrong[w] = 1; }
    Q.push(['Maths: what is ' + q + '?', String(ans), Object.keys(wrong)]);
  }
  var wd = WORDS[ri(0, WORDS.length - 1)]; Q.push(['Spelling: which one is spelt correctly?', wd[0], wd[1]]);
  var fs = shuf(FACTS.slice()); Q.push(fs[0]); Q.push(fs[1]);
  var S; try { S = JSON.parse(localStorage.getItem('ea_kids') || '{}'); } catch (e) { S = {}; }
  function save() { try { localStorage.setItem('ea_kids', JSON.stringify(S)); } catch (e) { } }
  function yday() { var y = new Date(now.getTime() - 86400000); return y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate(); }
  var score = 0, done = 0;
  function stat() { $('kdst').textContent = 'Streak: ' + (S.streak || 0) + ' day' + ((S.streak || 0) === 1 ? '' : 's') + ' · Best: ' + (S.best || 0) + ' · Challenges done: ' + (S.total || 0); }
  stat();
  if (S.last === key) { box.appendChild(el('p', 'note', 'You already did today\'s challenge (' + (S.lastScore || 0) + ' out of 5). Come back tomorrow for new questions!')); cert(); return; }
  Q.forEach(function (x, n) {
    var s = el('div', 'card'); s.appendChild(el('p', null, (n + 1) + '. ' + x[0]));
    var opts = shuf([x[1]].concat(x[2])), row = el('p', 'chips'), fb = el('p', 'mut');
    opts.forEach(function (o) {
      var b = el('button', 'chip', o); b.type = 'button';
      b.addEventListener('click', function () {
        [].forEach.call(row.children, function (c) { c.disabled = true; });
        if (o === x[1]) { score++; fb.textContent = 'Correct! Well done.'; b.style.outline = '3px solid #0a8a5a'; }
        else { fb.textContent = 'Not quite. The answer is ' + x[1] + '.'; b.style.outline = '3px solid #c0392b'; }
        if (++done === Q.length) finish();
      });
      row.appendChild(b);
    });
    s.appendChild(row); s.appendChild(fb); box.appendChild(s);
  });
  function finish() {
    S.streak = S.last === yday() ? (S.streak || 0) + 1 : 1; S.best = Math.max(S.best || 0, S.streak); S.total = (S.total || 0) + 1; S.last = key; S.lastScore = score; save(); stat();
    var r = el('section', 'card'); r.appendChild(el('h2', null, 'You got ' + score + ' out of 5!'));
    r.appendChild(el('p', null, S.streak > 1 ? 'That is a ' + S.streak + ' day streak. Keep it going tomorrow!' : 'Come back tomorrow to start a streak.'));
    if (window.EACard) { var sh = el('button', 'btn', 'Share my score'); sh.type = 'button'; sh.onclick = function () { window.EACard.share(window.EACard.make({ tag: 'Kids daily challenge', title: 'I got ' + score + ' out of 5 today!', lines: ['Streak: ' + S.streak + ' day' + (S.streak === 1 ? '' : 's'), 'Can you beat me? Same questions for everyone today'], theme: 'blue', foot: 'Free kids challenge: Everyday Australia' }), 'kids-score'); }; r.appendChild(sh); }
    box.appendChild(r); cert();
  }
  function cert() {
    var lv = (S.best || 0) >= 30 ? 30 : (S.best || 0) >= 7 ? 7 : (S.best || 0) >= 3 ? 3 : 0, c = $('kdcert'); if (!c) return;
    c.textContent = '';
    if (!lv) { c.appendChild(el('p', 'mut', 'Get a 3 day streak to unlock your first certificate.')); return; }
    c.appendChild(el('p', null, 'You unlocked the ' + lv + ' day certificate!'));
    var n = el('input'); n.placeholder = 'First name for the certificate'; n.maxLength = 20; n.setAttribute('aria-label', 'First name for the certificate');
    var b = el('button', 'btn', 'Make my certificate'); b.type = 'button';
    b.onclick = function () {
      var cv = d.createElement('canvas'); cv.width = 1400; cv.height = 990; var x = cv.getContext('2d');
      x.fillStyle = '#fffdf5'; x.fillRect(0, 0, 1400, 990); x.strokeStyle = '#0d6b4f'; x.lineWidth = 18; x.strokeRect(30, 30, 1340, 930); x.lineWidth = 4; x.strokeRect(60, 60, 1280, 870);
      x.fillStyle = '#0d6b4f'; x.textAlign = 'center'; x.font = '800 84px system-ui, sans-serif'; x.fillText('Certificate of Achievement', 700, 230);
      x.fillStyle = '#222'; x.font = '400 44px system-ui, sans-serif'; x.fillText('This is to say that', 700, 340);
      x.font = '800 96px system-ui, sans-serif'; x.fillText((n.value || 'A Super Learner').slice(0, 20), 700, 470);
      x.font = '400 44px system-ui, sans-serif'; x.fillText('completed the Kids Daily Challenge', 700, 570); x.fillText('for ' + lv + ' days in a row!', 700, 635);
      x.font = '400 32px system-ui, sans-serif'; x.fillText(new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) + ' · Everyday Australia', 700, 820);
      var a = d.createElement('a'); a.download = 'certificate.png'; a.href = cv.toDataURL('image/png'); d.body.appendChild(a); a.click(); a.remove();
    };
    c.appendChild(n); c.appendChild(b);
  }
})();
