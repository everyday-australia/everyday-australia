/* Home picture feed: topic tabs, videos that play only while on screen, picture fallbacks. */
(function(){
  var one = !document.getElementById('pf-grid');   /* one set of topic pages on the home page */
  var grid = document.getElementById('pf-grid') || document.getElementById('hp-pages'); if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('.pf-c'));
  var tabs = [].slice.call(document.querySelectorAll('.pf-tab'));
  var calmp = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* pages that change as you swipe: used by the picture feed and by "Find what you need" */
  function mkPager(box, tabs, key){
    var pages = [].slice.call(box.children).filter(function(p){ return p.classList.contains('pf-page'); }), cur = 0, st = null;
    if (!pages.length) return null;
    function fit(){ var p = pages[cur]; if (p) box.style.height = p.offsetHeight + 'px'; }
    function mark(){
      tabs.forEach(function(t, n){ var on = n === cur; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); if (on && t.parentNode.scrollWidth > t.parentNode.clientWidth) { try { t.parentNode.scrollTo({left: t.offsetLeft - 16, behavior: calmp ? 'auto' : 'smooth'}); } catch (e) {} } });
      pages.forEach(function(p, n){ if (n === cur) p.removeAttribute('inert'); else p.setAttribute('inert', ''); });
      fit(); try { sessionStorage.setItem(key, pages[cur].getAttribute('data-cat')); } catch (e) {}
    }
    function go(n, quick){ if (n < 0 || n >= pages.length) return; cur = n; try { box.scrollTo({left: n * box.clientWidth, behavior: quick || calmp ? 'auto' : 'smooth'}); } catch (e) { box.scrollLeft = n * box.clientWidth; } mark(); }
    function byCat(c){ for (var n = 0; n < pages.length; n++) if (pages[n].getAttribute('data-cat') === c) return n; return -1; }
    box.addEventListener('scroll', function(){ clearTimeout(st); st = setTimeout(function(){ var n = Math.round(box.scrollLeft / (box.clientWidth || 1)); if (n !== cur && n >= 0 && n < pages.length) { cur = n; mark(); } }, 90); }, {passive: true});
    tabs.forEach(function(t, n){ t.addEventListener('click', function(){ go(n); }); });
    box.addEventListener('click', function(e){ var b = e.target.closest ? e.target.closest('.pf-next') : null; if (!b) return; var n = byCat(b.getAttribute('data-go')); if (n > -1) { go(n); var tb = tabs[0] && tabs[0].parentNode; if (tb && tb.scrollIntoView) tb.scrollIntoView({block: 'start', behavior: calmp ? 'auto' : 'smooth'}); } });
    box.addEventListener('load', fit, true);
    window.addEventListener('resize', function(){ go(cur, true); });
    if ('ResizeObserver' in window) { var ro2 = new ResizeObserver(fit); pages.forEach(function(p){ ro2.observe(p); }); }
    try { var s = sessionStorage.getItem(key), sn = s ? byCat(s) : -1; if (sn > 0) go(sn, true); else mark(); } catch (e) { mark(); }
    setTimeout(fit, 600); setTimeout(fit, 2500);
    return {go: go, byCat: byCat, pages: pages};
  }
  if (!one) mkPager(grid, tabs.filter(function(t){ return !t.closest('.hp-tabs'); }), 'ea_pf');
  var hpb = document.getElementById('hp-pages');
  if (hpb) {
    var hp = mkPager(hpb, [].slice.call(document.querySelectorAll('.hp-tabs .pf-tab')), 'ea_hp');
    var toHash = function(){ var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} if (!id || !hp) return; var el = document.getElementById(id); if (!el || !hpb.contains(el)) return; var pg = el.closest('.pf-page'), n = hp.pages.indexOf(pg); if (n > -1) { hp.go(n, true); setTimeout(function(){ var tb = document.querySelector('.hp-tabs'); if (tb) tb.scrollIntoView({block: 'start'}); }, 60); } };
    window.addEventListener('hashchange', toHash); toHash();
  }
  /* a picture that fails: use the saved small picture; extra pictures in a rotating card are dropped */
  grid.addEventListener('error', function(e){
    var t = e.target; if (!t || t.tagName !== 'IMG' || !t.hidden) return;
    var m = t.parentNode; if (!m) return;
    if (m.classList.contains('pf-rot')) { m.removeChild(t); var left = m.querySelectorAll('img'); if (left.length < 2) m.classList.add('pf-one'); if (left.length) return; }
    var c = m.closest('.pf-c'); if (c) c.classList.add('pf-noimg');
  }, true);
  /* changing slides at the top: swipe, dots, and a gentle auto-change that stops when touched, paused or off screen */
  (function(){
    var tr = document.getElementById('ps-track'); if (!tr) return;
    var dots = [].slice.call(document.querySelectorAll('.ps-dot')), pb = document.getElementById('ps-pause'), n = dots.length, cur = 0, paused = false, held = false, seen = true, timer = null;
    var calm = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    tr.addEventListener('error', function(e){ if (e.target && e.target.tagName === 'IMG') e.target.hidden = true; }, true);
    function go(i, quick){ cur = (i + n) % n; try { tr.scrollTo({left: cur * tr.clientWidth, behavior: quick || calm ? 'auto' : 'smooth'}); } catch (e) { tr.scrollLeft = cur * tr.clientWidth; } mark(); }
    function mark(){ dots.forEach(function(d, k){ d.classList.toggle('on', k === cur); }); }
    tr.addEventListener('scroll', function(){ var w = tr.clientWidth || 1, k = Math.round(tr.scrollLeft / w); if (k !== cur && k >= 0 && k < n) { cur = k; mark(); } }, {passive: true});
    dots.forEach(function(d, k){ d.addEventListener('click', function(){ stop(); go(k); }); });
    tr.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') { stop(); go(cur + 1); } else if (e.key === 'ArrowLeft') { stop(); go(cur - 1); } });
    function stop(){ paused = true; if (pb) { pb.textContent = 'Play slides'; pb.setAttribute('aria-pressed', 'true'); } }
    if (pb) pb.addEventListener('click', function(){ if (paused) { paused = false; pb.textContent = 'Pause slides'; pb.setAttribute('aria-pressed', 'false'); } else stop(); });
    ['pointerdown', 'touchstart', 'focusin', 'mouseenter'].forEach(function(ev){ tr.addEventListener(ev, function(){ held = true; }, {passive: true}); });
    ['pointerup', 'touchend', 'focusout', 'mouseleave'].forEach(function(ev){ tr.addEventListener(ev, function(){ setTimeout(function(){ held = false; }, 2500); }, {passive: true}); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ seen = es[0].isIntersecting; }, {threshold: 0.4}).observe(tr);
    window.addEventListener('resize', function(){ go(cur, true); });
    if (calm || (navigator.connection && navigator.connection.saveData) || n < 2) { if (pb) pb.hidden = true; return; }
    timer = setInterval(function(){ if (!paused && !held && seen && !document.hidden) go(cur + 1); }, 4500);
  })();
  /* picture cards with 3 photos change only while on screen */
  if ('IntersectionObserver' in window) { var ro = new IntersectionObserver(function(es){ es.forEach(function(en){ en.target.classList.toggle('pf-on', en.isIntersecting); }); }, {threshold: 0.3}); [].slice.call(document.querySelectorAll('.pf-rot')).forEach(function(m){ ro.observe(m); }); }
  /* 3D card sliders: the middle card is in front, the others sit behind it on each side.
     The one at the top changes by itself; the link sliders move only when the reader moves them. */
  function c3init(box){ if (box.getAttribute('data-c3')) return; box.setAttribute('data-c3','1');
    var stage = box.querySelector('.c3-stage'); if (!stage) return;
    var cards = [].slice.call(stage.querySelectorAll('.c3-card')), dots = [].slice.call(box.querySelectorAll('.c3-dot'));
    var auto = box.getAttribute('data-auto') === '1', pb = auto ? document.getElementById('c3-pause') : null;
    var n = cards.length, cur = 0, paused = false, held = false, seen = true, moved = false, sx = null;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!n) return;
    stage.addEventListener('error', function(e){ if (e.target && e.target.tagName === 'IMG') e.target.hidden = true; }, true);
    function place(){
      cards.forEach(function(c, i){ var d = ((i - cur) % n + n) % n; if (d > n / 2) d -= n; if (n === 2 && d === -1) d = 1; c.setAttribute('data-pos', Math.abs(d) <= 2 ? String(d) : 'x'); if (d === 0) { c.removeAttribute('tabindex'); c.removeAttribute('aria-hidden'); } else { c.setAttribute('tabindex', '-1'); c.setAttribute('aria-hidden', 'true'); } });
      dots.forEach(function(d, i){ d.classList.toggle('on', i === cur); });
    }
    function go(i){ cur = ((i % n) + n) % n; place(); }
    function stop(){ paused = true; if (pb) { pb.textContent = 'Play pictures'; pb.setAttribute('aria-pressed', 'true'); } }
    var pv = box.querySelector('.c3-prev'), nx = box.querySelector('.c3-next');
    if (pv) pv.addEventListener('click', function(){ stop(); go(cur - 1); });
    if (nx) nx.addEventListener('click', function(){ stop(); go(cur + 1); });
    if (n < 2) { if (pv) pv.hidden = true; if (nx) nx.hidden = true; }
    dots.forEach(function(d, i){ d.addEventListener('click', function(){ stop(); go(i); }); });
    cards.forEach(function(c, i){ c.addEventListener('click', function(e){ if (moved) { e.preventDefault(); return; } if (i !== cur) { e.preventDefault(); stop(); go(i); } }); });
    box.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') { stop(); go(cur + 1); } else if (e.key === 'ArrowLeft') { stop(); go(cur - 1); } });
    stage.addEventListener('pointerdown', function(e){ sx = e.clientX; moved = false; held = true; }, {passive: true});
    stage.addEventListener('pointerup', function(e){ if (sx != null) { var dx = e.clientX - sx; if (Math.abs(dx) > 40) { moved = true; stop(); go(cur + (dx < 0 ? 1 : -1)); setTimeout(function(){ moved = false; }, 350); } } sx = null; setTimeout(function(){ held = false; }, 2500); }, {passive: true});
    stage.addEventListener('pointercancel', function(){ sx = null; held = false; }, {passive: true});
    /* laptop touchpad: a two-finger sideways slide moves the cards */
    var wacc = 0, wlock = false;
    box.addEventListener('wheel', function(e){
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || n < 2) return;
      e.preventDefault(); e.stopPropagation(); if (wlock) return;
      wacc += e.deltaX;
      if (Math.abs(wacc) > 50) { stop(); go(cur + (wacc > 0 ? 1 : -1)); wacc = 0; wlock = true; setTimeout(function(){ wlock = false; wacc = 0; }, 420); }
    }, {passive: false});
    /* a sideways swipe on a card slider must not also turn the topic page */
    stage.addEventListener('touchmove', function(e){ e.stopPropagation(); }, {passive: true});
    ['mouseenter', 'focusin'].forEach(function(ev){ box.addEventListener(ev, function(){ held = true; }); });
    ['mouseleave', 'focusout'].forEach(function(ev){ box.addEventListener(ev, function(){ held = false; }); });
    if (pb) pb.addEventListener('click', function(){ if (paused) { paused = false; pb.textContent = 'Pause pictures'; pb.setAttribute('aria-pressed', 'false'); } else stop(); });
    place(); box.classList.add('c3-on');
    if (!auto) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ seen = es[0].isIntersecting; }, {threshold: 0.3}).observe(box);
    if (calm || (navigator.connection && navigator.connection.saveData) || n < 2) { if (pb) pb.hidden = true; return; }
    setInterval(function(){ if (!paused && !held && seen && !document.hidden) go(cur + 1); }, 4000);
  }
  window.EA_c3 = c3init;
  [].forEach.call(document.querySelectorAll('.c3'), c3init);
  try { document.dispatchEvent(new Event('ea-c3')); } catch (e) {}
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saver = navigator.connection && navigator.connection.saveData;
  var vids = [].slice.call(grid.querySelectorAll('video[data-src]'));
  if (still || saver || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function(es){
    es.forEach(function(en){
      var v = en.target;
      if (en.isIntersecting) { if (!v.src) v.src = v.getAttribute('data-src'); var p = v.play(); if (p && p.catch) p.catch(function(){}); }
      else if (v.src) v.pause();
    });
  }, {threshold: 0.5});
  vids.forEach(function(v){ io.observe(v); });
})();
