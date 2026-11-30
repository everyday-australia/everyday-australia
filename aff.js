/* Affiliate settings for AusSteps.
   Empty = plain shop links, no commission, no disclosure shown.
   When Habibur joins a program, put his own ID here (for example amazon: 'everydayau-22') and the
   links and the disclosure switch on by themselves. Halal products only: no alcohol, pork, gambling,
   interest-based finance or buy now pay later. */
window.EA_AFF = {
  amazon: 'aussteps-22',  // Amazon Associates Australia tracking ID, e.g. 'aussteps-22'
  ebay: '5339266259',    // eBay Partner Network campaign ID (numbers only), from partner.ebay.com
  wise: '',    // Wise affiliate link from Partnerize (full https link), used on the Send money overseas page
  booking: '', // Booking.com affiliate link from Awin (full https link), used on travel and visiting pages
  // Shop partners from Commission Factory, Impact or Awin. Paste the tracking link each network gives you.
  // Topics: pets, moving, kids, energy, outdoors, home, study. Halal only: no alcohol, gambling, pork, interest or buy now pay later.
  // Example: pets: [{ name: 'Pet shop name', url: 'https://t.cfjump.com/...', note: 'Food, toys and supplies' }]
  partners: {}
};
(function () {
  'use strict';
  var A = window.EA_AFF || {}, on = false;
  if (A.booking && /^https:\/\//.test(A.booking)) document.querySelectorAll('a[data-aff="booking"]').forEach(function (a) { a.href = A.booking; a.rel = 'sponsored nofollow noopener'; on = true; });
  var P = A.partners || {};
  document.querySelectorAll('[data-partners]').forEach(function (box) {
    var list = (P[box.getAttribute('data-partners')] || []).filter(function (p) { return p && p.name && /^https:\/\//.test(p.url || ''); });
    if (!list.length) return;
    var h = '<h2>Shops we work with</h2><ul class="mylinks">';
    list.forEach(function (p) { h += '<li><a href="' + p.url.replace(/"/g, '%22') + '" target="_blank" rel="sponsored nofollow noopener"><span><b>' + String(p.name).replace(/</g, '&lt;') + '</b>' + (p.note ? '<br><small class="mut">' + String(p.note).replace(/</g, '&lt;') + '</small>' : '') + '</span></a></li>'; });
    box.innerHTML = h + '</ul><p class="affdisc">We may earn a small commission from these links, at no extra cost to you. It never changes what we recommend.</p>';
    box.hidden = false; on = true;
  });
  if (A.wise && /^https:\/\//.test(A.wise)) document.querySelectorAll('a[href^="https://wise.com"]').forEach(function (a) { a.href = A.wise; a.rel = 'sponsored nofollow noopener'; on = true; });
  document.querySelectorAll('a[data-aff]').forEach(function (a) {
    var k = a.getAttribute('data-aff');
    if (k === 'amazon' && A.amazon) {
      try { var u = new URL(a.href); u.searchParams.set('tag', A.amazon); a.href = u.toString(); a.rel = 'sponsored nofollow noopener'; on = true; } catch (e) {}
    }
  });
  var disc = document.getElementById('affdisc'); if (disc) disc.hidden = !on;
})();
