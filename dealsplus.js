/* Sleepy Possum Deals v2: live sale countdown, category photo doors, deal checker, shopper quiz, best time to buy, and bigger Amazon/eBay results. Links only: no prices are copied from any store. */
(function () {
  var D = document, $ = function (i) { return D.getElementById(i); };
  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var AMZ = function (q) { return 'https://www.amazon.com.au/s?k=' + encodeURIComponent(q) + '&tag=aussteps-22'; };
  var EBY = function (q) { return 'https://www.ebay.com.au/sch/i.html?_nkw=' + encodeURIComponent(q) + '&mkcid=1&mkrid=705-53470-19255-0&siteid=15&campid=5339266259&toolid=10001&mkevt=1'; };
  var XBLOCK = /\b(liquor|lager|tequila|brandy|sake|cocktails?|hip flask|wine glass(es)?|beer glass(es)?|shot glass(es)?|bongs?|cannabis|weed|hookah|shisha|poker|slot machines?|scratchies?|lottery|tarot|ouija|afterpay|zip ?pay|klarna|payday loans?|credit cards?|personal loans?|sex toys?|vibrators?|porn|adult toys?|lard|pepperoni|chorizo|pancetta|bottle ?shop)\b/i;
  var q = $('dq'), find = $('dfind');

  /* ---- search: rotating examples, big marketplace buttons, guides on this site ---- */
  if (q) {
    var EX = ['air fryer', 'school shoes', 'robot vacuum', 'prayer mat', 'laptop', 'car seat', 'pressure cooker', 'running shoes', 'baby pram', 'cordless drill'], ei = 0;
    setInterval(function () { if (D.activeElement !== q && !q.value) { ei = (ei + 1) % EX.length; q.placeholder = 'Try "' + EX[ei] + '"'; } }, 2200);
    var IDX = null, asked = 0;
    function guides(v) {
      if (!IDX) { if (!asked) { asked = 1; fetch('search-index.json').then(function (r) { return r.json(); }).then(function (j) { IDX = j; extra(); }).catch(function () {}); } return ''; }
      var w = v.toLowerCase().split(/\s+/).filter(function (x) { return x.length > 2; }), hits = [];
      IDX.forEach(function (p) { var t = ' ' + (p.t || '').toLowerCase(), all = t + ' ' + (p.d || '').toLowerCase(), s = 0; var okAll = w.length > 0; w.forEach(function (x) { if (t.indexOf(' ' + x) >= 0) s += 3; else okAll = false; }); if (okAll && p.u !== 'deals.html') hits.push([s, p]); });
      hits.sort(function (a, b) { return b[0] - a[0]; });
      return hits.length ? '<div class="dz-guides"><b>Helpful on Sleepy Possum</b>' + hits.slice(0, 4).map(function (h) { return '<a href="' + esc(h[1].u) + '">' + esc(h[1].t) + '</a>'; }).join('') + '</div>' : '';
    }
    var busy = 0;
    function extra() {
      if (busy || !find) return; var v = q.value.trim(); var old = find.querySelector('.dz-go'); 
      if (old && old.getAttribute('data-q') === v && find.firstChild === old) return;
      if (!v || v.length < 2) { if (old) old.remove(); return; }
      busy = 1;
      if (XBLOCK.test(v)) { find.innerHTML = '<p class="nstatus dz-go">We don\'t list this kind of product.</p>'; find.firstChild.setAttribute('data-q', v); busy = 0; return; }
      if (find.querySelector('.nstatus') && !find.querySelector('.sgrp')) { busy = 0; return; }
      if (old) old.remove();
      var box = el('div', 'dz-go', '<p class="dz-goh">Fastest way to compare <b>' + esc(v) + '</b></p><div class="dz-gor">' +
        '<a class="dz-big amz" href="' + AMZ(v) + '" target="_blank" rel="sponsored nofollow noopener"><span>Search on</span><b>Amazon Australia</b></a>' +
        '<a class="dz-big eby" href="' + EBY(v) + '" target="_blank" rel="sponsored nofollow noopener"><span>Search on</span><b>eBay Australia</b></a>' +
        '<a class="dz-big ggl" href="https://www.google.com/search?tbm=shop&q=' + encodeURIComponent(v) + '" target="_blank" rel="nofollow noopener"><span>Every shop on</span><b>Google Shopping</b></a></div>' + guides(v));
      box.setAttribute('data-q', v); find.insertBefore(box, find.firstChild); busy = 0;
    }
    if (find && window.MutationObserver) new MutationObserver(function () { if (!busy) extra(); }).observe(find, { childList: true });
    q.addEventListener('input', function () { setTimeout(extra, 60); });
  }
  function go(term) { if (!q) return; q.value = term; q.dispatchEvent(new Event('input', { bubbles: true })); var s = D.querySelector('.dsearch'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  /* ---- live countdown to the next big sales ---- */
  var cb = $('dz-count');
  if (cb) {
    var now = new Date(), y = now.getFullYear();
    function nth(yr, mon, dow, n) { var d = new Date(yr, mon, 1), c = 0; while (true) { if (d.getDay() === dow && ++c === n) return d; d.setDate(d.getDate() + 1); } }
    function next(f) { var d = f(y); if (d < now) d = f(y + 1); return d; }
    var EV = [
      ['Boxing Day sales', next(function (Y) { return new Date(Y, 11, 26); }), 'TVs, appliances, furniture and clothes', 'boxing-day-sales-australia-2026.html'],
      ['Back to school', next(function (Y) { return new Date(Y, 0, 15); }), 'Shoes, uniforms, laptops and stationery. Shops discount through January.', 'back-to-school-shopping-list.html'],
      ['End of financial year sales', next(function (Y) { return new Date(Y, 5, 1); }), 'Laptops, office gear, tools and cars. Sales usually run through June.', ''],
      ['Black Friday', next(function (Y) { return nth(Y, 10, 5, 4); }), 'The biggest online sale week of the year', '']
    ].sort(function (a, b) { return a[1] - b[1]; });
    cb.innerHTML = '<h2>Next big sales</h2><div class="dz-cgrid">' + EV.map(function (e, i) { return '<div class="dz-ev' + (i ? '' : ' first') + '"><b>' + e[0] + '</b><span class="dz-date">' + e[1].toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) + '</span><div class="dz-tick" data-t="' + e[1].getTime() + '"></div><small>' + e[2] + '</small>' + (e[3] ? '<a href="' + e[3] + '">Get ready</a>' : '') + '</div>'; }).join('') + '</div><p class="mut">Sale dates are set by each shop and can start earlier. Black Friday is the fourth Friday in November.</p>';
    function tick() { [].forEach.call(cb.querySelectorAll('.dz-tick'), function (t, i) { var ms = +t.dataset.t - Date.now(); if (ms < 0) ms = 0; var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4), s = Math.floor(ms % 6e4 / 1e3);
      t.innerHTML = i ? '<i><b>' + d + '</b>days</i>' : '<i><b>' + d + '</b>days</i><i><b>' + h + '</b>hrs</i><i><b>' + m + '</b>min</i><i><b>' + s + '</b>sec</i>'; }); }
    tick(); setInterval(tick, 1000);
  }

  /* ---- category photo doors: tap a picture, see every product in that aisle ---- */
  var tb = $('dz-tiles'), pn = $('dz-panel');
  if (tb && pn) {
    var PIC = window.DZ_PIC || {}, MORE = window.DZ_MORE || {}, cats = [].slice.call(D.querySelectorAll('details.dcat')).map(function (d) { var n = d.querySelector('summary b').textContent, own = [].map.call(d.querySelectorAll('[data-q]'), function (x) { return x.dataset.q; }); return { n: n, items: own.concat(MORE[n] || []) }; });
    D.documentElement.classList.add('dz-on');
    tb.innerHTML = cats.map(function (c, i) { var p = PIC[c.n]; return '<button type="button" class="qtile dz-tile" data-i="' + i + '" aria-expanded="false">' + (p ? '<img src="ph/' + p + '.webp" alt="" loading="lazy" decoding="async">' : '') + '<span><b>' + esc(c.n) + '</b><i>' + c.items.length + ' items</i></span></button>'; }).join('');
    var open = -1;
    function chips(c, f) { var w = f.toLowerCase().trim(), L = w ? c.items.filter(function (x) { return x.indexOf(w) >= 0; }) : c.items; return L.length ? L.map(function (x) { return '<button type="button" class="chip" data-q="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') : '<p class="mut">Nothing in this aisle matches. Type it in the big search box at the top instead.</p>'; }
    function show(i) { open = i; [].forEach.call(tb.children, function (b, k) { b.setAttribute('aria-expanded', String(k === i)); b.classList.toggle('on', k === i); });
      if (i < 0) { pn.hidden = true; pn.innerHTML = ''; return; } var c = cats[i];
      pn.hidden = false; pn.innerHTML = '<div class="dz-ph"><h3>' + esc(c.n) + ' <small>' + c.items.length + ' items</small></h3><button type="button" class="dz-x" aria-label="Close this aisle">Close</button></div><input type="search" class="dz-f" placeholder="Find in ' + esc(c.n) + '" aria-label="Find in ' + esc(c.n) + '"><div class="pop dz-chips">' + chips(c, '') + '</div>';
      pn.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    tb.addEventListener('click', function (e) { var b = e.target.closest('.dz-tile'); if (b) show(+b.dataset.i === open ? -1 : +b.dataset.i); });
    pn.addEventListener('click', function (e) { if (e.target.closest('.dz-x')) show(-1); });
    pn.addEventListener('input', function (e) { if (e.target.classList.contains('dz-f')) pn.querySelector('.dz-chips').innerHTML = chips(cats[open], e.target.value); });
  }

  /* ---- deal checker ---- */
  var ck = $('dz-check');
  if (ck) {
    var LSK = 'ea_dealchecks', CH = ['I checked the price at one other shop', 'I looked at an older catalogue or a price history site', 'Delivery and any fees are in the price I typed', 'I know the returns policy', 'It is the right model, size and colour'];
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };
    var m$ = function (v) { return '$' + Math.abs(v).toLocaleString('en-AU', {minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2}); };
    var mf = function (id, lab, ph) { return '<label class="pt-f"><span>' + lab + '</span><span class="pt-money"><i>$</i><input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" placeholder="' + ph + '"></span></label>'; };
    ck.innerHTML = '<section class="pt dk" aria-label="Deal checker"><div class="pt-grid"><div class="pt-in"><div class="pt-card"><h2>Is it really a deal?</h2><p class="pt-note" style="margin:0 0 6px">Type what the tag says. Nothing you type leaves your phone.</p>' +
      '<label class="pt-f"><span>What is it? (optional)</span><input id="dk-n" type="text" maxlength="50" placeholder="For example 55 inch TV"></label>' +
      '<div class="pt-two">' + mf('dk-now', 'Sale price now', '149') + mf('dk-was', '"Was" price on the tag', '199') + '</div>' +
      '<div class="pt-two">' + mf('dk-oth', 'Lowest price seen elsewhere (optional)', '') + mf('dk-del', 'Delivery cost (optional)', '') + '</div>' +
      '<div class="pt-f"><span id="dk-nl">Were you going to buy it anyway?</span><div class="pt-seg sm" id="dk-need" role="group" aria-labelledby="dk-nl"><button type="button" data-v="y" class="on" aria-pressed="true">Yes, I need it</button><button type="button" data-v="n" aria-pressed="false">Not really</button></div></div></div>' +
      '<div class="pt-card"><h2>Five checks before you pay</h2><div class="dk-checks">' + CH.map(function (c, i) { return '<label class="dk-c"><input type="checkbox" data-c="' + i + '"><span>' + c + '</span></label>'; }).join('') + '</div><p class="pt-note" id="dk-cn"></p></div></div>' +
      '<div class="pt-out" aria-live="polite"><div class="pt-res" id="dk-res"></div></div></div>' +
      '<div class="pt-card pt-wide"><h2>Keep this check</h2><div class="pt-acts"><button type="button" class="pt-b pri" id="dk-save">Save this check on this device</button><a class="pt-b" href="unit-price-comparison-calculator.html">Compare pack sizes instead</a></div><p class="pt-note" id="dk-msg" role="status"></p><div id="dk-mine"></div>' +
      '<p class="pt-note">A "was" price only means something if the item really sold at that price recently, so check it. Your rights are the same on sale items: see <a href="consumer-rights-refunds-australia.html">consumer rights and refunds</a>.</p></div></section>';
    var need = 'y', nv = function (id) { var v = parseFloat(String($(id).value).replace(/[^0-9.]/g, '')); return isFinite(v) ? v : 0; };
    function calc() {
      var now = nv('dk-now'), was = nv('dk-was'), oth = nv('dk-oth'), del = nv('dk-del'), tot = now + del, o = '', done = ck.querySelectorAll('.dk-c input:checked').length;
      $('dk-cn').textContent = done + ' of ' + CH.length + ' checks done.' + (done === CH.length ? ' You have done your homework.' : '');
      if (!(now > 0)) o = '<p class="pt-big">Type the sale price</p><p class="pt-sub">Add the "was" price too, and the best price you have seen anywhere else.</p>';
      else {
        var sv = was > 0 ? was - tot : 0, pc = was > 0 ? sv / was * 100 : 0, v, why = [], cls = 'ok';
        if (oth > 0 && tot > oth + 0.005) { v = 'Not a deal'; cls = 'hi'; why.push('It is ' + m$(tot - oth) + ' cheaper elsewhere, once delivery is counted.'); }
        else if (was > 0 && sv <= 0) { v = 'No saving'; cls = 'hi'; why.push('With delivery you pay ' + m$(tot) + ', which is the same as or more than the "was" price.'); }
        else if (!(was > 0) && !(oth > 0)) { v = 'Not enough to judge'; cls = 'mid'; why.push('Type the "was" price or a price from another shop to compare.'); }
        else if (was > 0 && pc < 10) { v = 'A small saving'; cls = 'mid'; why.push('Only ' + pc.toFixed(0) + '% off the tag price. Another shop may beat it.'); }
        else { v = 'Looks like a real saving'; if (was > 0) why.push('You pay ' + m$(sv) + ' less than the "was" price, ' + pc.toFixed(0) + '% off' + (del > 0 ? ' after delivery' : '') + '.'); if (oth > 0) why.push(tot < oth - 0.005 ? 'It beats the best price you saw elsewhere by ' + m$(oth - tot) + '.' : 'It matches the best price you saw elsewhere.'); else why.push('You have not typed another shop\'s price yet, so the "was" price is unchecked.'); }
        if (need === 'n') { why.push('You were not planning to buy it, so you are spending ' + m$(tot) + ', not saving.'); if (cls === 'ok') { cls = 'mid'; v = 'A discount, but not a saving'; } }
        if (done < 3) why.push('Finish the checks on this page before you pay.');
        o = '<p class="pt-k">' + (esc($('dk-n').value.trim()) || 'This offer') + '</p><p class="pt-big">' + v + '</p>' +
          '<div class="pt-stats"><div><b>' + m$(tot) + '</b><span>you pay' + (del > 0 ? ' with delivery' : '') + '</span></div><div><b>' + (was > 0 ? m$(Math.max(0, sv)) : '-') + '</b><span>off the tag price</span></div><div><b>' + (was > 0 ? Math.max(0, pc).toFixed(0) + '%' : '-') + '</b><span>real discount</span></div><div><b>' + (oth > 0 ? (tot <= oth ? m$(oth - tot) + ' less' : m$(tot - oth) + ' more') : '-') + '</b><span>than elsewhere</span></div></div>' +
          '<div class="pt-share ' + cls + '"><ul class="dk-why">' + why.map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul></div>';
      }
      $('dk-res').innerHTML = o;
    }
    function mine() { var a = []; try { a = JSON.parse(localStorage.getItem(LSK) || '[]') || []; } catch (e) {} $('dk-mine').innerHTML = a.length ? '<h3>Saved checks</h3>' + a.map(function (x, i) { return '<div class="pt-g"><div class="pt-gh"><b>' + esc(x.n) + '</b><span>' + esc(x.v) + '</span></div><div class="pt-ga"><span class="pt-note" style="margin:0">' + esc(x.d) + '</span><button type="button" data-del="' + i + '">Remove</button></div></div>'; }).join('') : ''; return a; }
    ck.addEventListener('input', calc); ck.addEventListener('change', calc);
    ck.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return;
      if (b.parentNode.id === 'dk-need') { need = b.getAttribute('data-v'); [].forEach.call(b.parentNode.children, function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); calc(); }
      else if (b.id === 'dk-save') { var big = ck.querySelector('#dk-res .pt-big'), a = mine(); if (!(nv('dk-now') > 0)) { $('dk-msg').textContent = 'Type the sale price first.'; return; } a.unshift({n: $('dk-n').value.trim() || 'Offer', v: big ? big.textContent : '', d: m$(nv('dk-now') + nv('dk-del')) + (nv('dk-was') > 0 ? ', was ' + m$(nv('dk-was')) : '')}); try { localStorage.setItem(LSK, JSON.stringify(a.slice(0, 20))); $('dk-msg').textContent = 'Saved on this device.'; } catch (er) { $('dk-msg').textContent = 'Your browser would not save it.'; } mine(); }
      else if (b.hasAttribute('data-del')) { var arr = mine(); arr.splice(+b.getAttribute('data-del'), 1); try { localStorage.setItem(LSK, JSON.stringify(arr)); } catch (er) {} mine(); } });
    calc(); mine();
  }

  /* ---- shopper quiz: your rights, from ACCC guidance ---- */
  var qz = $('dz-quiz');
  if (qz) {
    var Q = [
      ['A shop can put up a "No refunds" sign.', false, 'Signs that say "No refunds" are unlawful, because you may be owed a refund when a product has a major problem.'],
      ['Sale items have the same consumer rights as full price items.', true, 'A shop cannot remove your rights because the item was on sale. "No refund on sale items" signs are also unlawful.'],
      ['If you simply change your mind, the shop must give your money back.', false, 'A shop does not have to refund a change of mind, unless its own returns policy says it will. Ask before you buy.'],
      ['Your rights end on the day the warranty ends.', false, 'Consumer guarantees apply regardless of any warranty. A product should last a reasonable time for what it is and what it cost.'],
      ['If a shop shows two prices for the same item, it must sell at the lower price or take the item off sale until it is fixed.', true, 'This is the multiple pricing rule. Politely point out the lower displayed price.'],
      ['Most gift cards must be valid for at least three years.', true, 'Most gift cards sold in Australia must have at least a three year expiry, and the expiry must be shown on the card.'],
      ['With a major problem, you can choose a refund or a replacement.', true, 'For a major problem the choice is yours. For a minor problem the shop can choose to repair it instead.'],
      ['The biggest pack is always the cheapest.', false, 'Not always. Check the unit price on the shelf label (per 100 g, per litre or each), or use the pack checker above.'],
      ['"Only 10 minutes left!" means you should buy right now.', false, 'Countdown timers are often a pressure tactic. A real deal survives a two minute price check at another shop.'],
      ['Buying online from an Australian business gives you the same rights as buying in a shop.', true, 'Consumer guarantees cover online purchases from Australian businesses too. Rights can be harder to enforce with overseas sellers.']
    ], qi = 0, score = 0;
    function show() {
      if (qi >= Q.length) { qz.querySelector('.dz-q').innerHTML = '<p class="dz-score"><b>' + score + ' out of ' + Q.length + '</b>' + (score >= 8 ? 'You shop like a pro.' : score >= 5 ? 'Good. A few of these could save you money.' : 'Worth knowing: these rules protect your money.') + '</p><button type="button" class="btn" data-again>Play again</button> <a class="btn" href="https://www.accc.gov.au/consumers/problems-with-products-and-services/repair-replace-refund" target="_blank" rel="noopener">Read your rights on ACCC</a>'; return; }
      var x = Q[qi]; qz.querySelector('.dz-q').innerHTML = '<div class="dz-bar"><i style="width:' + (qi / Q.length * 100) + '%"></i></div><p class="dz-n">Question ' + (qi + 1) + ' of ' + Q.length + '</p><p class="dz-s">' + esc(x[0]) + '</p><div class="dz-tf"><button type="button" class="dz-t" data-a="1">True</button><button type="button" class="dz-f" data-a="0">False</button></div><div class="dz-why" hidden></div>';
    }
    qz.innerHTML = '<h2>Shopper quiz: do you know your rights?</h2><p class="mut">Ten quick questions. Based on Australian Consumer Law guidance from the ACCC. General information, not legal advice.</p><div class="dz-q"></div>';
    qz.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-again')) { qi = 0; score = 0; show(); return; }
      if (b.hasAttribute('data-next')) { qi++; show(); return; }
      if (!b.dataset.a) return; var x = Q[qi], right = (b.dataset.a === '1') === x[1]; if (right) score++;
      [].forEach.call(qz.querySelectorAll('.dz-tf button'), function (k) { k.disabled = true; if ((k.dataset.a === '1') === x[1]) k.classList.add('right'); else if (k === b) k.classList.add('wrong'); });
      var w = qz.querySelector('.dz-why'); w.hidden = false; w.className = 'dz-why ' + (right ? 'good' : 'bad'); w.innerHTML = '<b>' + (right ? 'Correct.' : 'Not quite.') + '</b> ' + esc(x[2]) + '<p><button type="button" class="btn" data-next>' + (qi + 1 < Q.length ? 'Next question' : 'See my score') + '</button></p>';
    });
    show();
  }

  /* ---- best time to buy ---- */
  var wn = $('dz-when');
  if (wn) {
    var W = [
      ['TV or big appliance', 'Boxing Day (26 December), Black Friday week (late November) and end of financial year sales (June).', 'tv'],
      ['Laptop, printer or office gear', 'End of financial year sales (June), back to school (January) and Black Friday week.', 'laptop'],
      ['School shoes, uniforms and stationery', 'January, before term 1. Buy early for sizes, late for clearance.', 'school shoes'],
      ['Air conditioner or fan', 'The cooler months, when fewer people are buying. Prices and install waits often rise in summer.', 'air conditioner'],
      ['Heater or winter clothes', 'End of winter clearance (August and September).', 'heater'],
      ['Summer clothes and outdoor furniture', 'End of summer clearance (February and March).', 'outdoor furniture'],
      ['Mattress or furniture', 'Boxing Day and end of financial year sales. Floor stock is often cheaper.', 'mattress'],
      ['Toys', 'Mid-year toy sales (June and July) and Black Friday week.', 'toys'],
      ['Phone', 'Just after a new model comes out, when the older model drops. Also Black Friday week.', 'phone'],
      ['Car', 'End of financial year (June) and December to January run-out, when dealers clear older plates.', 'car accessories']
    ];
    wn.innerHTML = '<h2>When is the best time to buy?</h2><label for="dzwh">I want to buy a</label><select id="dzwh">' + W.map(function (x, i) { return '<option value="' + i + '">' + x[0] + '</option>'; }).join('') + '</select><div class="dz-out good" id="dzwo"></div><p class="mut">These are common patterns in Australian shops, not promises. A good price today beats waiting for a sale that may not come.</p>';
    function wr() { var x = W[+$('dzwh').value]; $('dzwo').innerHTML = '<b>Usually cheapest:</b> ' + x[1] + '<p><button type="button" class="btn" data-go="' + esc(x[2]) + '">Compare ' + esc(x[2]) + ' prices now</button></p>'; }
    wn.addEventListener('change', wr); wn.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); }); wr();
  }
})();
