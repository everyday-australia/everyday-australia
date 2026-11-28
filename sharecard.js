/* Everyday Australia: share cards. window.EACard.make({title, lines, tag}) returns a canvas; EACard.share(canvas, name). Also powers share-card.html. */
(function () {
  var d = document;
  var THEMES = { green: ['#063b2c', '#0d6b4f', '#f2c94c'], blue: ['#0b2a4a', '#1d5c96', '#ffd166'], red: ['#5a1010', '#a32020', '#ffe08a'], purple: ['#2c1450', '#5b2a9e', '#9ff0c8'] };
  function wrap(cx, text, max) { var w = String(text).split(/\s+/), lines = [], cur = ''; w.forEach(function (x) { var t = cur ? cur + ' ' + x : x; if (cx.measureText(t).width > max && cur) { lines.push(cur); cur = x; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  function make(o) {
    var c = d.createElement('canvas'); c.width = 1080; c.height = 1350; var cx = c.getContext('2d'), th = THEMES[o.theme] || THEMES.green;
    var g = cx.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, th[0]); g.addColorStop(1, th[1]); cx.fillStyle = g; cx.fillRect(0, 0, 1080, 1350);
    cx.fillStyle = th[2]; cx.fillRect(80, 110, 160, 14);
    cx.fillStyle = 'rgba(255,255,255,.85)'; cx.font = '600 40px system-ui, sans-serif'; cx.fillText(o.tag || 'Everyday Australia', 80, 90);
    cx.fillStyle = '#fff'; cx.font = '800 86px system-ui, sans-serif'; var y = 250;
    wrap(cx, o.title || '', 920).slice(0, 4).forEach(function (l) { cx.fillText(l, 80, y); y += 100; });
    y += 30; cx.font = '400 46px system-ui, sans-serif';
    (o.lines || []).slice(0, 6).forEach(function (t) { wrap(cx, t, 880).slice(0, 3).forEach(function (l, i) { if (i === 0) { cx.fillStyle = th[2]; cx.fillText('•', 80, y); cx.fillStyle = '#fff'; } cx.fillText(l, 130, y); y += 60; }); y += 18; });
    cx.fillStyle = 'rgba(255,255,255,.75)'; cx.font = '400 34px system-ui, sans-serif'; cx.fillText(o.foot || 'Free help for everyday life: Everyday Australia', 80, 1280);
    return c;
  }
  function share(c, name) {
    c.toBlob(function (b) {
      var f; try { f = new File([b], (name || 'everyday-australia') + '.png', { type: 'image/png' }); } catch (e) { }
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () { }); return; }
      var a = d.createElement('a'); a.download = (name || 'everyday-australia') + '.png'; a.href = c.toDataURL('image/png'); d.body.appendChild(a); a.click(); a.remove();
    }, 'image/png');
  }
  window.EACard = { make: make, share: share };
  // share-card.html maker
  var f = d.getElementById('scmk'); if (!f) return;
  var T = {
    scam: { tag: 'Scam warning', title: 'Got a text about an unpaid toll or parcel?', lines: ['Do not tap the link', 'Go to the official website or app yourself', 'Shared your bank details? Call your bank now', 'Report it at scamwatch.gov.au'], theme: 'red' },
    money: { tag: 'Money tip', title: 'Paying too much for power?', lines: ['Compare plans free on Energy Made Easy or Victorian Energy Compare', 'Ask your provider for their best offer', 'Check rebates you may get'], theme: 'blue' },
    help: { tag: 'Did you know?', title: 'Free help is out there', lines: ['National Debt Helpline: 1800 007 007', 'Payment and Service Finder on servicesaustralia.gov.au', 'Legal Aid in every state'], theme: 'green' },
    ramadan: { tag: 'Ramadan 1448', title: 'Ramadan is expected to start around 8 February 2027', lines: ['Subject to the moon sighting', 'Check times with your local mosque', 'Give zakat to registered charities: check the ACNC register'], theme: 'purple' },
    own: { tag: 'Tip', title: 'Write your own tip', lines: ['Line one', 'Line two'], theme: 'green' }
  };
  var sel = d.getElementById('sctpl'), ti = d.getElementById('scttl'), li = d.getElementById('sclines'), thm = d.getElementById('scthm'), pv = d.getElementById('scprev');
  function load() { var t = T[sel.value]; ti.value = t.title; li.value = t.lines.join('\n'); thm.value = t.theme; draw(); }
  function cur() { var t = T[sel.value] || T.own; return { tag: t.tag, title: ti.value.slice(0, 120), lines: li.value.split('\n').map(function (x) { return x.trim().slice(0, 140); }).filter(Boolean), theme: thm.value }; }
  function draw() { var c = make(cur()); pv.width = c.width; pv.height = c.height; pv.getContext('2d').drawImage(c, 0, 0); }
  sel.addEventListener('change', load); [ti, li].forEach(function (x) { x.addEventListener('input', draw); }); thm.addEventListener('change', draw);
  f.addEventListener('submit', function (e) { e.preventDefault(); share(make(cur()), 'tip-card'); });
  load();
})();
