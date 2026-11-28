/* Sport tools: fair team picker, round-robin fixture maker and a scoreboard with a timer.
   Everything stays on this device. */
(function () {
  'use strict';
  var d = document;
  function $(id) { return d.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function copy(text, out) { if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { out.textContent = 'Copied. Paste it into your group chat.'; }, function () { out.textContent = 'Select the text and copy it.'; }); }

  // ---------- 1. Team picker ----------
  var tp = $('tpform');
  if (tp) {
    var S = jget('ea_sport', {});
    if (S.names) $('tpnames').value = S.names;
    var NAMES = ['Team Gold', 'Team Green', 'Team Blue', 'Team Red', 'Team Purple', 'Team Orange', 'Team Teal', 'Team Silver'];
    tp.addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = $('tpnames').value, n = Math.max(2, Math.min(8, parseInt($('tpn').value, 10) || 2));
      var people = raw.split(/\n|,/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 80).map(function (x) {
        var m = /^(.*?)\s*\*\s*([1-3])$/.exec(x); return m ? { n: m[1].trim(), s: +m[2] } : { n: x, s: 2 };
      });
      if (people.length < n) { $('tpout').innerHTML = '<p class="mdmsg">Add at least ' + n + ' names, one per line.</p>'; return; }
      S.names = raw; jset('ea_sport', S);
      // balance by skill: strongest first, snake order, random within each level
      var lv = [3, 2, 1].map(function (s) { return shuffle(people.filter(function (p) { return p.s === s; })); });
      var order = [].concat.apply([], lv), teams = [];
      for (var i = 0; i < n; i++) teams.push({ name: NAMES[i], p: [], s: 0 });
      order.forEach(function (p, i) { var r = Math.floor(i / n), k = i % n, t = teams[r % 2 ? n - 1 - k : k]; t.p.push(p); t.s += p.s; });
      var text = teams.map(function (t) { return t.name + ' (' + t.p.length + '): ' + t.p.map(function (p) { return p.n; }).join(', '); }).join('\n');
      $('tpout').innerHTML = '<div class="tpteams">' + teams.map(function (t) {
        return '<div class="tpteam"><h3>' + esc(t.name) + '</h3><ol>' + t.p.map(function (p) { return '<li>' + esc(p.n) + '</li>'; }).join('') + '</ol></div>';
      }).join('') + '</div><div class="spacts"><button type="button" class="btn" id="tpagain">Shuffle again</button><button type="button" class="btn alt" id="tpcopy">Copy teams</button><button type="button" class="btn alt" id="tptofix">Make a fixture for these teams</button></div><p class="mdmsg" id="tpmsg" aria-live="polite"></p>';
      $('tpagain').addEventListener('click', function () { tp.requestSubmit ? tp.requestSubmit() : tp.dispatchEvent(new Event('submit', { cancelable: true })); });
      $('tpcopy').addEventListener('click', function () { copy(text, $('tpmsg')); });
      $('tptofix').addEventListener('click', function () { $('fxteams').value = teams.map(function (t) { return t.name; }).join('\n'); $('fxform').scrollIntoView({ block: 'start' }); $('fxteams').focus(); });
    });
  }

  // ---------- 2. Round-robin fixture maker ----------
  var fx = $('fxform');
  if (fx) {
    fx.addEventListener('submit', function (e) {
      e.preventDefault();
      var teams = $('fxteams').value.split(/\n|,/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 20);
      var twice = $('fxtwice').checked;
      if (teams.length < 2) { $('fxout').innerHTML = '<p class="mdmsg">Add at least 2 teams.</p>'; return; }
      var t = teams.slice(); if (t.length % 2) t.push('Bye');
      var n = t.length, rounds = [];
      for (var r = 0; r < n - 1; r++) {
        var games = [];
        for (var i = 0; i < n / 2; i++) { var a = t[i], b = t[n - 1 - i]; games.push(r % 2 ? [b, a] : [a, b]); }
        rounds.push(games); t.splice(1, 0, t.pop());
      }
      if (twice) rounds = rounds.concat(rounds.map(function (g) { return g.map(function (x) { return [x[1], x[0]]; }); }));
      var text = rounds.map(function (g, i) { return 'Round ' + (i + 1) + '\n' + g.map(function (x) { return x[0] === 'Bye' || x[1] === 'Bye' ? '  ' + (x[0] === 'Bye' ? x[1] : x[0]) + ' has a bye' : '  ' + x[0] + ' v ' + x[1]; }).join('\n'); }).join('\n\n');
      $('fxout').innerHTML = '<div class="fxrounds">' + rounds.map(function (g, i) {
        return '<div class="fxr"><h3>Round ' + (i + 1) + '</h3><ul>' + g.map(function (x) { return x[0] === 'Bye' || x[1] === 'Bye' ? '<li class="mut">' + esc(x[0] === 'Bye' ? x[1] : x[0]) + ' has a bye</li>' : '<li>' + esc(x[0]) + ' <span class="mut">v</span> ' + esc(x[1]) + '</li>'; }).join('') + '</ul></div>';
      }).join('') + '</div><div class="spacts"><button type="button" class="btn alt" id="fxcopy">Copy fixture</button><button type="button" class="btn alt" id="fxprint">Print</button></div><p class="mdmsg" id="fxmsg" aria-live="polite"></p>';
      $('fxcopy').addEventListener('click', function () { copy(text, $('fxmsg')); });
      $('fxprint').addEventListener('click', function () { window.print(); });
    });
  }

  // ---------- 3. Scoreboard and timer ----------
  var sb = $('sb');
  if (sb) {
    var st = jget('ea_score', { a: 'Home', b: 'Away', sa: 0, sb: 0, mins: 10 });
    var left = (st.mins || 10) * 60, tick = null;
    function paint() {
      $('sbna').value = st.a; $('sbnb').value = st.b; $('sbsa').textContent = st.sa; $('sbsb').textContent = st.sb;
      $('sbtime').textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); jset('ea_score', st);
    }
    sb.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var side = b.dataset.side, add = +b.dataset.add;
      if (side) { var k = side === 'a' ? 'sa' : 'sb'; st[k] = Math.max(0, st[k] + add); paint(); return; }
      if (b.id === 'sbgo') {
        if (tick) { clearInterval(tick); tick = null; b.textContent = 'Start'; return; }
        b.textContent = 'Pause';
        tick = setInterval(function () { left--; if (left <= 0) { left = 0; clearInterval(tick); tick = null; $('sbgo').textContent = 'Start'; $('sbmsg').textContent = 'Time is up!'; try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (x) {} } paint(); }, 1000);
      }
      if (b.id === 'sbreset') { clearInterval(tick); tick = null; $('sbgo').textContent = 'Start'; st.sa = 0; st.sb = 0; left = (st.mins || 10) * 60; $('sbmsg').textContent = ''; paint(); }
    });
    $('sbna').addEventListener('input', function () { st.a = this.value.slice(0, 24); jset('ea_score', st); });
    $('sbnb').addEventListener('input', function () { st.b = this.value.slice(0, 24); jset('ea_score', st); });
    $('sbmins').value = st.mins || 10;
    $('sbmins').addEventListener('change', function () { st.mins = Math.max(1, Math.min(90, parseInt(this.value, 10) || 10)); if (!tick) left = st.mins * 60; paint(); });
    paint();
  }
})();
