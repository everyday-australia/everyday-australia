/* Affiliate settings for Everyday Australia.
   Empty = plain shop links, no commission, no disclosure shown.
   When Habibur joins a program, put his own ID here (for example amazon: 'everydayau-22') and the
   links and the disclosure switch on by themselves. Halal products only: no alcohol, pork, gambling,
   interest-based finance or buy now pay later. */
window.EA_AFF = {
  amazon: ''   // Amazon Associates Australia tracking ID
};
(function () {
  'use strict';
  var A = window.EA_AFF || {}, on = false;
  document.querySelectorAll('a[data-aff]').forEach(function (a) {
    var k = a.getAttribute('data-aff');
    if (k === 'amazon' && A.amazon) {
      try { var u = new URL(a.href); u.searchParams.set('tag', A.amazon); a.href = u.toString(); a.rel = 'sponsored nofollow noopener'; on = true; } catch (e) {}
    }
  });
  var disc = document.getElementById('affdisc'); if (disc) disc.hidden = !on;
})();
