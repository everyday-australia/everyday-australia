/* Jobs directory: type a job and a place once, then open that search on each big job site. Nothing is sent to LittleGumTree. */
(function () {
  'use strict';
  var q = document.getElementById('jf-q'), w = document.getElementById('jf-w'), out = document.getElementById('jf-out'); if (!q || !out) return;
  var e = encodeURIComponent;
  var SITES = [
    ['SEEK', function (a, b) { return 'https://www.seek.com.au/jobs?keywords=' + e(a) + (b ? '&where=' + e(b) : ''); }],
    ['Indeed', function (a, b) { return 'https://au.indeed.com/jobs?q=' + e(a) + (b ? '&l=' + e(b) : ''); }],
    ['Jora', function (a, b) { return 'https://au.jora.com/j?q=' + e(a) + (b ? '&l=' + e(b) : ''); }],
    ['LinkedIn', function (a, b) { return 'https://www.linkedin.com/jobs/search/?keywords=' + e(a) + '&location=' + e(b || 'Australia'); }],
    ['Workforce Australia', function (a, b) { return 'https://www.workforceaustralia.gov.au/individuals/jobs/search?searchText=' + e(a) + (b ? '&locationCodes=' + e(b) : ''); }],
    ['Adzuna', function (a, b) { return 'https://www.adzuna.com.au/search?q=' + e(a) + (b ? '&w=' + e(b) : ''); }]
  ];
  function draw() {
    var a = q.value.trim(), b = w.value.trim(); out.textContent = '';
    if (a.length < 2) return;
    var p = document.createElement('p'); p.className = 'jf-h'; p.textContent = 'Open "' + a + '"' + (b ? ' in ' + b : '') + ' on:'; out.appendChild(p);
    var box = document.createElement('div'); box.className = 'jf-links';
    SITES.forEach(function (s) { var l = document.createElement('a'); l.href = s[1](a, b); l.target = '_blank'; l.rel = 'nofollow noopener'; l.textContent = s[0]; box.appendChild(l); });
    out.appendChild(box);
    if (/pick|harvest|farm|fruit|pack/i.test(a)) { var h = document.createElement('p'); h.className = 'mut'; h.innerHTML = 'For farm work also check the free government <a href="https://www.harvesttrail.gov.au" target="_blank" rel="nofollow noopener">Harvest Trail</a> jobs board, or call 1800 062 332.'; out.appendChild(h); }
  }
  q.addEventListener('input', draw); w.addEventListener('input', draw);
  [].forEach.call(document.querySelectorAll('.jf-chips button'), function (b) { b.addEventListener('click', function () { q.value = b.getAttribute('data-q'); draw(); out.scrollIntoView({ block: 'nearest' }); }); });
  try { var st = (localStorage.getItem('ea_state') || '').toUpperCase(); if (st && !w.value) w.placeholder = 'Place, for example ' + ({ NSW: 'Sydney', VIC: 'Melbourne', QLD: 'Brisbane', WA: 'Perth', SA: 'Adelaide', TAS: 'Hobart', ACT: 'Canberra', NT: 'Darwin' }[st] || 'Sydney'); } catch (x) {}
})();
