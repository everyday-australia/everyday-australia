/* LittleGumTree travel map: tap a state (map or chip) to see top places, local time and best time to visit.
   "Surprise me" picks a random place. Works with mouse, touch and keyboard. */
(function () {
  'use strict';
  var root = document.querySelector('.tm'); if (!root) return;
  var groups = root.querySelectorAll('.tm-g'), shapes = root.querySelectorAll('.tm-st'), chips = root.querySelectorAll('.tm-chip'), panels = root.querySelectorAll('.tm-panel');
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function times() {
    root.querySelectorAll('.tm-time').forEach(function (t) {
      try { t.textContent = new Date().toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: t.getAttribute('data-tz') }); } catch (e) {}
    });
  }
  function pick(st, scroll) {
    groups.forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-st') === st); });
    shapes.forEach(function (s) { s.setAttribute('aria-pressed', s.getAttribute('data-st') === st ? 'true' : 'false'); });
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-st') === st ? 'true' : 'false'); });
    panels.forEach(function (p) { var on = p.getAttribute('data-st') === st; p.hidden = !on; if (on && !still) { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); } });
    times();
    if (scroll && window.matchMedia('(max-width: 760px)').matches) { var p = document.getElementById('tm-' + st); if (p) p.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); }
  }
  shapes.forEach(function (s) {
    s.addEventListener('click', function () { pick(s.getAttribute('data-st'), true); });
    s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(s.getAttribute('data-st'), true); } });
  });
  chips.forEach(function (c) { c.addEventListener('click', function () { pick(c.getAttribute('data-st'), true); }); });
  root.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.tm-all'); if (!a) return;
    var d = document.getElementById(a.getAttribute('data-open')); if (d && d.tagName === 'DETAILS') d.open = true;
  });
  var pool = []; try { pool = JSON.parse(document.getElementById('tm-pool').textContent); } catch (e) {}
  var sb = root.querySelector('.tm-surprise');
  if (sb && pool.length) sb.addEventListener('click', function () {
    var x = pool[Math.floor(Math.random() * pool.length)];
    pick(x.st, true);
    var cards = document.querySelectorAll('#tm-' + x.st + ' .tm-card');
    cards.forEach(function (c) {
      var hit = c.querySelector('h4') && c.querySelector('h4').textContent === x.n;
      c.classList.toggle('hl', hit);
      if (hit) setTimeout(function () { c.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); }, 350);
    });
  });
  root.classList.add('tm-js');
  setInterval(times, 30e3);
  var start = 'nsw'; try { var s = (localStorage.getItem('ea_state') || '').toLowerCase(); if (s && document.getElementById('tm-' + s)) start = s; } catch (e) {}
  pick(start, false);
})();
