/* Sleepy Possum: payment and shop links, all in one place.
   Sleepy Possum team: paste our OWN links between the quotes once each account is set up (the accounts are created by the team).
   Empty = the button stays "coming soon". Only https:// links are used. Halal only: no interest, no buy now pay later.
     donate         - one-off card payment page (for example a PayPal or Stripe payment link)
     paypal         - your PayPal.Me link, for example https://paypal.me/YourName
     coffee         - Ko-fi or Buy Me a Coffee page
     plan_supporter - $2 a month Supporter subscription link
     plan_family    - $5 a month Family subscription link
     plan_plus      - $10 a month Family Plus subscription link
     plan_listing   - $19 a month halal business listing link
     shop_budget    - Payhip product link for the Family budget planner
     shop_ramadan   - Payhip product link for the Ramadan 2027 family planner
     shop_coloring  - your colouring book product link
     newsletter     - your email list sign-up page (for example a MailerLite form link)
     contact        - your contact email address (not a link) */
window.EA_MONEY = {
  donate: 'https://www.paypal.com/paypalme/AusSteps', paypal: 'https://www.paypal.com/paypalme/AusSteps', coffee: 'https://www.paypal.com/paypalme/AusSteps/5AUD',
  // Monthly plans stay "coming soon" until real PayPal SUBSCRIPTION links exist (15 Dec 2026, legal check):
  // a paypal.me link takes ONE payment, so a button that says "$2 a month" must not point to it (misleading, ACL s18).
  // Business listings stay off until paid listings open (advertise.html says nothing is charged today).
  // When ready: paste the PayPal subscription button link for each plan, and check support.html "How monthly plans will work".
  plan_supporter: '', plan_family: '', plan_plus: '', plan_listing: '',
  shop_budget: '', shop_ramadan: '', shop_coloring: '',
  newsletter: '', contact: '',
  shopback_ref: ''   // your own ShopBack refer-a-friend link, if you join
};
(function () {
  var M = window.EA_MONEY || {};
  document.querySelectorAll('[data-k]').forEach(function (n) {
    var k = n.getAttribute('data-k'), u = String(M[k] || '');
    if (!/^https:\/\/[^\s"'<>]+$/.test(u)) return;
    var a = document.createElement('a'); a.className = n.classList.contains('prsoon') ? 'btn' : n.className.replace(/\bsoon\b/, '').trim();
    a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n.getAttribute('data-label') || n.textContent.replace(/\s*\(coming soon\)/i, '');
    n.parentNode.replaceChild(a, n);
  });
  document.querySelectorAll('[data-show-k]').forEach(function (n) { var u = String(M[n.getAttribute('data-show-k')] || ''); n.hidden = !/^https:\/\//.test(u); });
})();
