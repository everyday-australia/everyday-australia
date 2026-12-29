/* Affiliate settings for Kite Nest.
   Empty = plain shop links, no commission, no disclosure shown.
   When Kite Nest joins a program, put its own ID here (for example amazon: 'everydayau-22') and the
   links and the disclosure switch on by themselves. Halal products only: no alcohol, pork, gambling,
   interest-based finance or buy now pay later. */
window.EA_AFF = {
  amazon: 'aussteps-22',  // Amazon Associates Australia tracking ID, e.g. 'aussteps-22'
  ebay: '5339266259',    // eBay Partner Network campaign ID (numbers only), from partner.ebay.com
  wise: '',    // Wise affiliate link from Partnerize (full https link), used on the Send money overseas page
  booking: '', // Booking.com affiliate link from Awin (full https link), used on travel and visiting pages
  // Awin: publisher ID and the advertisers that have APPROVED Kite Nest. Links to an approved shop's own site become Awin tracking links by themselves.
  // Add a shop only after Awin shows it as approved: 'shop domain': advertiser ID (the number in the Awin advertiser page address).
  rakuten: { id: 'e37iVn8cU70', shops: {
    'ankersolix.com': 53552,        // Anker SOLIX: approved 14 Dec 2026
    'cheapvuelos.com': 53915,       // Cheapvuelos: approved 14 Dec 2026
    'cwsellors.co.uk': 54389,       // C.W.Sellors: approved 14 Dec 2026 (UK only)
    'mdfskirtingworld.co.uk': 54182, // Skirting World: approved 14 Dec 2026 (UK only)
    'wallpanelsworld.co.uk': 54276  // Walls Panels World: approved 14 Dec 2026 (UK only)
  } },
  awin: { id: '3180913', shops: {
    // 'newcv.io': 0,          // NEWCV.IO resume builder: APPROVED 12 Dec 2026. Replace 0 with the advertiser ID from the Awin advertiser page address, then remove the // at the start
    'simbye.com': 107814,      // Simbye travel eSIMs: JOINED, confirmed by Simbye email 11 Dec 2026 (20% group; reader code AUSSTEPS15)
    'worldbusinessesforsale.com': 116725, // World Businesses for Sale: JOINED, advertiser ID given in their email 13 Dec 2026 (20% on paid selling plans; reader code AWN10)
    'lycamobile.com.au': 128159, // Lyca Mobile AUS: approved on Awin 14 Dec 2026 (ID from the approval email)
    'ottocast.com': 96499, // Ottocast: Awin invitation 12 Dec and check-in email 14 Dec 2026 (ID 96499); join status NOT confirmed in the Awin dashboard
    'bluettipower.com.au': 32271, // BLUETTI AU: approved on Awin 14 Dec 2026 (ID from the Awin advertiser page)
    'au.giraffetools.com': 76248, // Giraffe Tools: approved on Awin 14 Dec 2026 (ID from the Awin advertiser page)
    'fossil.com': 130297, // Fossil AU watches, bags and jewellery: approved on Awin 29 Dec 2026 (ID from the approval email)
    'willandbear.com': 119813, // Will & Bear hats: JOINED, Awin welcome email 12 Dec 2026 (ID from their tracking link)
    // 'wondershare.com': 0,   // Wondershare: JOINED 12 Dec 2026. Put the Awin advertiser ID in place of 0 and remove the // to switch on tracking
    // 'aliexpress.com': 0,    // AliExpress AU: JOINED 13 Dec 2026. Same: needs the Awin advertiser ID
    // BambooSIM (travel eSIM): JOINED 12 Dec 2026. Needs its site address and Awin advertiser ID
    // 'etsy.com': 10781,      // Etsy AU (apply on Awin)
    // 'europcar.com.au': 10777, // Europcar AU/NZ (apply on Awin)
    // 'interparcel.com.au': 32851 // Interparcel (apply on Awin)
  } },
  // Shop partners from Commission Factory, Impact or Awin. Paste the tracking link each network gives you.
  // Topics: pets, moving, kids, energy, outdoors, home, study. Halal only: no alcohol, gambling, pork, interest or buy now pay later.
  // Example: pets: [{ name: 'Pet shop name', url: 'https://t.cfjump.com/...', note: 'Food, toys and supplies' }]
  partners: {}
};
(function () {
  'use strict';
  var A = window.EA_AFF || {}, on = false;
  function ebayLink(h) { var u = new URL(h); if (!/(^|\.)ebay\.com\.au$/.test(u.hostname)) return h; u.searchParams.set('mkcid', '1'); u.searchParams.set('mkrid', '705-53470-19255-0'); u.searchParams.set('siteid', '15'); u.searchParams.set('campid', A.ebay); u.searchParams.set('toolid', '10001'); u.searchParams.set('mkevt', '1'); return u.toString(); }
  if (A.booking && /^https:\/\//.test(A.booking)) document.querySelectorAll('a[data-aff="booking"]').forEach(function (a) { a.href = A.booking; a.rel = 'sponsored nofollow noopener'; on = true; });
  var W = A.awin || {}, WS = W.shops || {};
  if (/^\d+$/.test(W.id || '') && Object.keys(WS).length) document.querySelectorAll('a[href^="https://"]').forEach(function (a) {
    var u; try { u = new URL(a.href); } catch (e) { return; }
    var host = u.hostname.replace(/^www\./, ''), mid = WS[host] || WS[host.split('.').slice(-3).join('.')];
    if (!mid || /awin1\.com$/.test(u.hostname)) return;
    a.href = 'https://www.awin1.com/cread.php?awinmid=' + mid + '&awinaffid=' + W.id + '&ued=' + encodeURIComponent(u.toString());
    a.rel = 'sponsored nofollow noopener'; on = true;
  });
  // Rakuten Advertising: publisher ID and approved shops (host -> advertiser MID). Approved 14 Dec 2026.
  var R = A.rakuten || {}, RS = R.shops || {};
  if (R.id && Object.keys(RS).length) document.querySelectorAll('a[href^="https://"]').forEach(function (a) {
    var u; try { u = new URL(a.href); } catch (e) { return; }
    var host = u.hostname.replace(/^www\./, ''), mid = RS[host];
    if (!mid || /linksynergy\.com$/.test(u.hostname)) return;
    a.href = 'https://click.linksynergy.com/deeplink?id=' + encodeURIComponent(R.id) + '&mid=' + mid + '&murl=' + encodeURIComponent(u.toString());
    a.rel = 'sponsored nofollow noopener'; on = true;
  });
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
    if (k === 'ebay' && /^\d{6,}$/.test(A.ebay || '')) {
      try { a.href = ebayLink(a.href); a.rel = 'sponsored nofollow noopener'; on = true; } catch (e) {}
    }
  });
  // Search box on the Shop online page. Halal only: some searches are not sent.
  var f = document.getElementById('shopq');
  if (f) {
    var NO = /\b(alcohol|wine|beer|vodka|whisk(e)?y|rum|gin|liquor|spirits|cider|champagne|bacon|ham|pork|salami|prosciutto|casino|poker|pokies|lottery|lotto|betting|gambling|vape|vapes|vaping|cigar|cigarettes?|tobacco|shisha|lingerie|adult toys?)\b/i;
    var to = 'amazon';
    f.querySelectorAll('button[data-to]').forEach(function (b) { b.addEventListener('click', function () { to = b.getAttribute('data-to'); }); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = (document.getElementById('shopqi').value || '').trim().slice(0, 80), msg = document.getElementById('shopqmsg');
      if (!q) { msg.textContent = 'Type what you want to buy first.'; return; }
      if (NO.test(q)) { msg.textContent = 'We do not link to that kind of product. Try something else.'; return; }
      msg.textContent = '';
      var url = to === 'ebay' ? 'https://www.ebay.com.au/sch/i.html?_nkw=' + encodeURIComponent(q) : 'https://www.amazon.com.au/s?k=' + encodeURIComponent(q);
      if (to === 'ebay' && /^\d{6,}$/.test(A.ebay || '')) url = ebayLink(url);
      if (to === 'amazon' && A.amazon) url += '&tag=' + encodeURIComponent(A.amazon);
      window.open(url, '_blank', 'noopener');
    });
  }
  var disc = document.getElementById('affdisc'); if (disc) disc.hidden = !on;
  /* Every commission link: rel="sponsored nofollow", an Ad disclosure that comes BEFORE the first one (at the top of the page),
     and, on pages with only a few such links (ordinary guides), a small "Ad" label inside each link. */
  var AFFRE = /amazon\.com\.au\/.*[?&]tag=|ebay\.com\.au\/.*[?&]campid=\d|awin1\.com\/cread|cfjump\.com|prf\.hn\//i;
  var T = [].filter.call(document.querySelectorAll('a[href]'), function (a) { return AFFRE.test(a.href); });
  if (T.length) {
    if (disc) disc.hidden = false;
    T.forEach(function (a) { var r = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean); ['sponsored', 'nofollow', 'noopener'].forEach(function (x) { if (r.indexOf(x) < 0) r.push(x); }); a.setAttribute('rel', r.join(' ')); });
    var ds = [].filter.call(document.querySelectorAll('.affdisc, .disc, #affdisc, .dz-disc'), function (x) { return !x.hidden && /commission|affiliate/i.test(x.textContent); });
    var first = T[0], before = ds.some(function (x) { return x.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING; });
    var main = document.querySelector('main') || document.body;
    if (!before) {
      var p = document.createElement('p'); p.className = 'note affdisc afftop';
      p.textContent = 'Some shop links on this page are affiliate links' + (T.length <= 12 ? ', marked Ad' : '') + '. If you buy through them, Kite Nest may earn a small commission at no extra cost to you. As an Amazon Associate, Kite Nest earns from qualifying purchases. It never changes what we list.';
      var at = main.querySelector('.hero') || main.querySelector('h1');
      if (at && at.parentNode) at.insertAdjacentElement('afterend', p); else main.insertBefore(p, main.firstChild);
      ds.push(p);
    }
    ds.forEach(function (x) { if (x.querySelector('.adtag')) return; var t = document.createElement('span'); t.className = 'adtag'; t.textContent = 'Ad'; x.insertBefore(document.createTextNode(' '), x.firstChild); x.insertBefore(t, x.firstChild); });
    if (T.length <= 12) T.forEach(function (a) {
      if (a.querySelector('.adtag')) return;
      var t = document.createElement('span'); t.className = 'adtag'; t.textContent = 'Ad'; t.setAttribute('title', 'Affiliate link: Kite Nest may earn a commission');
      a.insertBefore(document.createTextNode(' '), a.firstChild); a.insertBefore(t, a.firstChild);
    });
  }
})();
