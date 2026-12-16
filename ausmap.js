/* LittleGumTree travel overview map: tap a state to see its photo, capital, local time and top places.
   The map tilts gently with the pointer. No data leaves the device. */
(function () {
  'use strict';
  var root = document.getElementById('am'); if (!root) return;
  var q = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var sts = q('.am-st'), chips = q('.am-chip'), panels = q('.am-p'), marks = q('.am-dots,.am-cap,.am-lab');
  var svg = root.querySelector('.am-svg'), stage = root.querySelector('.am-stage');
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function times() {
    q('.am-time').forEach(function (t) {
      try { t.textContent = new Date().toLocaleString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: t.getAttribute('data-tz') }); } catch (e) {}
    });
  }
  function pick(st, user) {
    sts.forEach(function (g) { var on = g.getAttribute('data-st') === st; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    marks.forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-st') === st); });
    chips.forEach(function (c) {
      var on = c.getAttribute('data-st') === st; c.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on && user && c.scrollIntoView) { try { c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: still ? 'auto' : 'smooth' }); } catch (e) {} }
    });
    panels.forEach(function (p) {
      var on = p.getAttribute('data-st') === st; p.hidden = !on;
      if (on && user && !still) { p.classList.remove('am-in'); void p.offsetWidth; p.classList.add('am-in'); }
    });
    times();
  }
  sts.forEach(function (g) {
    g.addEventListener('click', function () { pick(g.getAttribute('data-st'), true); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g.getAttribute('data-st'), true); } });
  });
  chips.forEach(function (c) { c.addEventListener('click', function () { pick(c.getAttribute('data-st'), true); }); });
  root.querySelectorAll('.am-ph img').forEach(function (im) {
    im.addEventListener('error', function () { im.parentNode.classList.add('am-noimg'); im.remove(); });
  });
  if (!still && stage && svg) {
    var raf = 0;
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () { svg.classList.add('am-live'); svg.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg'); svg.style.setProperty('--rx', (16 - y * 10).toFixed(2) + 'deg'); });
    });
    stage.addEventListener('pointerleave', function () { svg.classList.remove('am-live'); svg.style.removeProperty('--ry'); svg.style.removeProperty('--rx'); });
  }
  var start = 'nsw';
  try { var s = (localStorage.getItem('ea_state') || '').toLowerCase(); if (s && root.querySelector('.am-p[data-st="' + s + '"]')) start = s; } catch (e) {}
  pick(start, false);
  setInterval(times, 30000);
})();
