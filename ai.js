/* LittleGumTree AI page: show tools for the task you pick. */
(function () {
  var d = document, chips = d.querySelectorAll('.aichip'), cards = d.querySelectorAll('.aitool'), cnt = d.getElementById('aicount');
  if (!chips.length) return;
  function show(t) {
    var n = 0;
    cards.forEach(function (c) { var on = t === 'all' || (' ' + c.dataset.tags + ' ').indexOf(' ' + t + ' ') > -1; c.hidden = !on; if (on) n++; });
    chips.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === t ? 'true' : 'false'); });
    if (cnt) cnt.textContent = 'Showing ' + n + ' tool' + (n === 1 ? '' : 's') + '.';
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.t); }); });
  show('all');
})();
