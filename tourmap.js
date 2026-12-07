/* AusSteps tourist map: tap a state to see top places. Works with mouse, touch and keyboard. */
(function () {
  'use strict';
  var root = document.querySelector('.tm'); if (!root) return;
  var shapes = root.querySelectorAll('.tm-st'), chips = root.querySelectorAll('.tm-chip'), panels = root.querySelectorAll('.tm-panel');
  function pick(st, focusPanel) {
    shapes.forEach(function (s) { var on = s.getAttribute('data-st') === st; s.classList.toggle('on', on); s.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-st') === st ? 'true' : 'false'); });
    panels.forEach(function (p) { p.hidden = p.getAttribute('data-st') !== st; });
    if (focusPanel && window.matchMedia('(max-width: 760px)').matches) { var p = document.getElementById('tm-' + st); if (p) p.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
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
  root.classList.add('tm-js');
  pick('nsw', false);
})();
