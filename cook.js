/* Everyday Australia: recipe serving scaler and cuisine filter */
(function () {
  var d = document;
  function fmt(n) { if (n >= 10) return String(Math.round(n)); var w = Math.floor(n), f = n - w, fr = [[0, ''], [0.25, '¼'], [0.33, '⅓'], [0.5, '½'], [0.67, '⅔'], [0.75, '¾'], [1, '']]; var best = fr[0]; fr.forEach(function (x) { if (Math.abs(f - x[0]) < Math.abs(f - best[0])) best = x; }); if (best[0] === 1) { w += 1; best = fr[0]; } return (w ? w : '') + best[1] || '0'; }
  d.querySelectorAll('.rcp').forEach(function (r) {
    var base = +r.getAttribute('data-serves'), inp = r.querySelector('.rsv');
    function upd() { var n = Math.max(1, Math.min(40, +inp.value || base)), k = n / base; r.querySelectorAll('[data-q]').forEach(function (s) { s.textContent = fmt(+s.getAttribute('data-q') * k); }); }
    inp.addEventListener('input', upd);
    var ul = r.querySelector('ul'); if (ul && !r.querySelector('.addshop')) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'btn addshop'; b.textContent = 'Add to my shopping list';
      b.addEventListener('click', function () { if (!window.EAShop) return; var nm = (r.querySelector('summary b') || {}).textContent || 'recipe'; window.EAShop.add([].map.call(ul.querySelectorAll('li'), function (li) { return li.textContent.replace(/\s+/g, ' ').trim(); }), nm); b.textContent = 'Added. Open my list'; b.onclick = function () { location.href = 'groceries-shopping-australia.html#shoptools'; }; });
      ul.parentNode.insertBefore(b, ul.nextSibling);
    }
  });
  var f = d.getElementById('ckf'); if (!f) return;
  f.addEventListener('input', function () {
    var q = f.value.toLowerCase().trim();
    d.querySelectorAll('.cuis').forEach(function (c) {
      var any = false;
      c.querySelectorAll('.rcp').forEach(function (r) { var hit = !q || r.getAttribute('data-t').indexOf(q) >= 0 || c.getAttribute('data-t').indexOf(q) >= 0; r.hidden = !hit; if (hit) any = true; });
      c.hidden = !any;
    });
  });
})();
