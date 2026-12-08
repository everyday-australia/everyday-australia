/* AusSteps live 3D cards: cards flip up in 3D as they scroll into view, photos drift slowly,
   and cards tilt toward the pointer, the finger, or (on Android) the way the phone is held.
   Everything stops when "reduce motion" is on. */
(function () {
  var SEL = '.hs-grid a, .hcat5, .rcard, .salebar';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = [].slice.call(document.querySelectorAll(SEL));
  if (!cards.length) return;
  cards.forEach(function (c, i) { c.classList.add('l3d'); c.style.setProperty('--d', (i % 6) * 60 + 'ms'); });
  if (still || !('IntersectionObserver' in window)) { cards.forEach(function (c) { c.classList.add('in'); }); return; }
  document.documentElement.classList.add('l3d-on');

  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      e.target.classList.toggle('play', e.isIntersecting);
      if (e.isIntersecting) e.target.classList.add('in');
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  cards.forEach(function (c) { seen.observe(c); });

  var MAX = 9, raf = 0;
  function tilt(c, x, y) { // x, y from -1 to 1
    c.style.setProperty('--ry', (x * MAX).toFixed(2) + 'deg');
    c.style.setProperty('--rx', (-y * MAX).toFixed(2) + 'deg');
    c.style.setProperty('--gx', (50 + x * 40).toFixed(1) + '%');
    c.style.setProperty('--gy', (50 + y * 40).toFixed(1) + '%');
  }
  function rest(c) { c.classList.remove('tilting'); tilt(c, 0, 0); }
  function fromEvent(c, ev) {
    var r = c.getBoundingClientRect();
    var x = ((ev.clientX - r.left) / r.width) * 2 - 1, y = ((ev.clientY - r.top) / r.height) * 2 - 1;
    c.classList.add('tilting');
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () { tilt(c, Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))); });
  }
  cards.forEach(function (c) {
    c.addEventListener('pointermove', function (ev) { fromEvent(c, ev); }, { passive: true });
    c.addEventListener('pointerdown', function (ev) { fromEvent(c, ev); }, { passive: true });
    c.addEventListener('pointerleave', function () { rest(c); });
    c.addEventListener('pointercancel', function () { rest(c); });
    c.addEventListener('pointerup', function (ev) { if (ev.pointerType !== 'mouse') rest(c); });
  });

  // Phones: tilt the cards on screen gently with the way the phone is held (no permission prompt; skipped where one is needed).
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function' && matchMedia('(hover: none)').matches) {
    var base = null, last = 0;
    window.addEventListener('deviceorientation', function (e) {
      if (e.beta == null || e.gamma == null) return;
      var now = Date.now(); if (now - last < 50) return; last = now;
      if (!base) base = { b: e.beta, g: e.gamma };
      var x = Math.max(-1, Math.min(1, (e.gamma - base.g) / 25)), y = Math.max(-1, Math.min(1, (e.beta - base.b) / 25));
      document.querySelectorAll('.l3d.play:not(.tilting)').forEach(function (c) { tilt(c, x * 0.6, y * 0.6); });
    }, { passive: true });
  }
})();
