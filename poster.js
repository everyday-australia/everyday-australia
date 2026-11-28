/* Everyday Australia: printable partner posters with a QR code. Drawn on your device. */
(function () {
  var d = document;
  function $(id) { return d.getElementById(id); }
  var SITE = 'https://claude.ai/artifact/WJNycpwuNnqhaaZSQpfCrx'; // change to your own domain once it is live
  var P = {
    general: ['Free help for everyday life in Australia', ['Bills, Centrelink, Medicare and tax made simple', 'Ask questions by voice, in your language', 'Calculators, checklists and guides', 'Free, no sign up']],
    scam: ['Is it a scam? Check it free', ['Paste the text or email you got', 'See the warning signs in seconds', 'Know who to call next', 'Free and private']],
    ramadan: ['Ramadan and Eid in Australia', ['Sehri and iftar times for your city', 'Iftar recipes', 'Check charities before you give', 'Free Eid cards to share']],
    kids: ['Kids Daily Challenge', ['5 fun questions every day', 'Maths, spelling and Australia facts', 'Build a streak and win a certificate', 'Free']],
    driving: ['Learning to drive?', ['Find driving schools near you', 'Female instructors and lessons in your language', 'Log book hours for every state', 'Free']]
  };
  var sel = $('pstpl'), org = $('psorg'), cv = $('psprev'), lang = $('pslang');
  if (!sel || !cv || typeof qrcode !== 'function') return;
  function draw() {
    var t = P[sel.value] || P.general, x = cv.getContext('2d'), W = 1240, H = 1754; cv.width = W; cv.height = H;
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#0d6b4f'; x.fillRect(0, 0, W, 300);
    x.fillStyle = '#fff'; x.font = '800 60px system-ui, sans-serif'; x.textAlign = 'left'; x.fillText('Everyday Australia', 90, 130);
    x.font = '400 40px system-ui, sans-serif'; x.fillText('Friendly help for everyday life', 90, 210);
    x.fillStyle = '#111'; x.font = '800 80px system-ui, sans-serif';
    var words = t[0].split(' '), line = '', y = 430;
    words.forEach(function (w) { var tt = line ? line + ' ' + w : w; if (x.measureText(tt).width > 1060 && line) { x.fillText(line, 90, y); y += 96; line = w; } else line = tt; }); x.fillText(line, 90, y); y += 90;
    x.font = '400 46px system-ui, sans-serif'; t[1].forEach(function (l) { x.fillStyle = '#0d6b4f'; x.fillText('✓', 90, y); x.fillStyle = '#222'; x.fillText(l, 150, y); y += 70; });
    var l2 = (lang.value || '').trim(); if (l2) { x.fillStyle = '#0d6b4f'; x.font = '700 44px system-ui, sans-serif'; x.fillText('We can help in ' + l2.slice(0, 30), 90, y + 20); }
    var q = qrcode(0, 'M'); q.addData(SITE); q.make();
    var n = q.getModuleCount(), size = 520, cell = Math.floor(size / (n + 8)), qs = cell * (n + 8), qx = (W - qs) / 2, qy = 1050;
    x.fillStyle = '#fff'; x.fillRect(qx, qy, qs, qs); x.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(qx + (c + 4) * cell, qy + (r + 4) * cell, cell, cell);
    x.textAlign = 'center'; x.fillStyle = '#111'; x.font = '700 48px system-ui, sans-serif'; x.fillText('Scan with your phone camera', W / 2, qy + qs + 70);
    var o = (org.value || '').trim(); if (o) { x.font = '400 38px system-ui, sans-serif'; x.fillStyle = '#444'; x.fillText('Shared by ' + o.slice(0, 50), W / 2, H - 70); }
  }
  [sel, org, lang].forEach(function (e) { e.addEventListener('input', draw); e.addEventListener('change', draw); });
  $('psdl').addEventListener('click', function () { var a = d.createElement('a'); a.download = 'everyday-australia-poster.png'; a.href = cv.toDataURL('image/png'); d.body.appendChild(a); a.click(); a.remove(); });
  $('pspr').addEventListener('click', function () {
    var w = window.open('', '_blank'); if (!w) { $('psdl').click(); return; }
    w.document.write('<!doctype html><title>Poster</title><style>@page{size:A4;margin:0}body{margin:0}img{width:100%;display:block}</style><img src="' + cv.toDataURL('image/png') + '" onload="setTimeout(function(){print()},300)">'); w.document.close();
  });
  draw();
})();
