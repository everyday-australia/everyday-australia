{
const $ = id => document.getElementById(id);
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const m = v => v == null ? '' : '$' + v.toFixed(2);
let groups = [];
const {STORES, BLOCK} = window.EA_SHOP;
function finder(q) {
  if (!q) return '<h2>Popular searches</h2><div class="pop">' + ['rice', 'air fryer', 'school shoes', 'laptop', 'drill', 'sunscreen', 'nappies', 'mattress', 'kettle', 'halal chicken'].map(x => '<button type="button" class="chip" data-q="' + x + '">' + x + '</button>').join('') + '</div>';
  if (BLOCK.test(q)) return '<p class="nstatus">We don\'t list this kind of product.</p>';
  const ql = q.toLowerCase();
  const ordered = [...STORES].sort((a, b) => (b.k.test(ql) ? 1 : 0) - (a.k.test(ql) ? 1 : 0));
  const any = ordered[0].k.test(ql);
  return '<h2>Find "' + esc(q) + '" at Australian stores</h2>' +
    '<p><a class="btn gshop" href="https://www.google.com/search?tbm=shop&q=' + encodeURIComponent(q) + '" rel="nofollow noopener" target="_blank">Compare prices for "' + esc(q) + '" on Google Shopping</a></p>' +
    ordered.map((grp, i) => '<div class="sgrp' + (any && i === 0 ? ' top' : '') + '"><h3>' + grp.g + (any && i === 0 ? ' <span class="off">Best match</span>' : '') + '</h3><div class="pop">' +
      grp.s.map(([n, fn]) => '<a class="chip slink" href="' + esc(fn(q)) + '" rel="nofollow noopener" target="_blank">' + esc(n) + ' ↗</a>').join('') + '</div></div>').join('') +
    '<p class="mut">These links open each store\'s own search, or a Google search limited to that store. We don\'t copy prices from store websites, and we earn nothing from these links.</p>';
}

function build(items) {
  const by = new Map();
  for (const d of items) { if (!by.has(d.k)) by.set(d.k, []); by.get(d.k).push(d); }
  groups = [...by.values()].map(offers => {
    // one offer per store: keep that store's cheapest
    const per = new Map();
    for (const o of offers) { const t = (o.p ?? 1e9) + (o.sh ?? 0); const cur = per.get(o.s); if (!cur || t < cur.t) per.set(o.s, Object.assign({t}, o)); }
    const list = [...per.values()].sort((a, b) => a.t - b.t);
    const head = list.find(o => o.i) || list[0];
    return {n: head.n, b: head.b, c: head.c, i: head.i, o: list, text: (head.n + ' ' + head.b + ' ' + head.c + ' ' + list.map(o => o.s).join(' ')).toLowerCase()};
  });
}
function card(g) {
  const best = g.o[0], spread = g.o.length > 1 && best.p != null && g.o[g.o.length - 1].p != null ? g.o[g.o.length - 1].t - best.t : 0;
  const rows = g.o.map((o, i) => {
    const off = o.w && o.p ? Math.round((1 - o.p / o.w) * 100) : 0;
    const opts = [o.sh == null ? 'Delivery: check store' : o.sh === 0 ? 'Free delivery' : 'Delivery ' + m(o.sh), o.st, ...(o.x || [])].filter(Boolean).map(esc).join(' · ');
    return '<tr' + (i === 0 ? ' class="best"' : '') + '><td><b>' + esc(o.s) + '</b>' + (i === 0 && g.o.length > 1 ? ' <span class="off">Cheapest</span>' : '') + '<br><span class="mut">' + opts + '</span></td>' +
      '<td class="num"><b>' + m(o.p) + '</b>' + (o.w ? '<br><span class="was">' + m(o.w) + '</span>' : '') + (off > 0 ? ' <span class="off">' + off + '% off</span>' : '') + (o.sh > 0 && o.p != null ? '<br><span class="mut">' + m(o.t) + ' with delivery</span>' : '') +
      '<br><a class="btn" href="' + esc(o.u) + '" rel="sponsored nofollow noopener" target="_blank" aria-label="View at ' + esc(o.s) + '">View</a></td></tr>';
  }).join('');
  return '<section class="cmp">' + (g.i ? '<img loading="lazy" alt="" src="' + esc(g.i) + '">' : '') + '<div><h3>' + esc(g.n) + '</h3>' + (g.o.length > 1 && best.p != null ? '<p class="prange"><b>' + m(best.p) + '</b> to <b>' + m(Math.max(...g.o.map(o => o.p || 0))) + '</b></p>' : '') + '<p class="mut">' + esc([g.b, g.c].filter(Boolean).join(' · ')) +
    ' · ' + g.o.length + (g.o.length === 1 ? ' store' : ' stores') + (spread > 0 ? ' · save up to ' + m(spread) : '') + '</p>' +
    '<div class="scroll"><table class="rates cmpt"><thead><tr><th>Store and options</th><th>Price</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></section>';
}

/* Partner prices kept on the server (product feeds from affiliate networks, refreshed daily). */
let liveT, liveQ = '';
function when(iso) { if (!iso) return ''; const d = new Date(iso), h = (Date.now() - d) / 36e5; return h < 24 ? 'Updated today' : h < 48 ? 'Updated yesterday' : 'Updated ' + d.toLocaleDateString('en-AU', {day: 'numeric', month: 'short'}); }
function live(raw) {
  const none = raw ? 'No partner store prices for "' + raw + '" yet. Tap a store above to search it directly.' : 'Type a product above to compare prices from partner stores, or tap a store to search it directly.';
  if (!raw || !/^https?:/.test(location.protocol)) { $('dstatus').textContent = none; $('dlist').innerHTML = ''; return; }
  clearTimeout(liveT); liveT = setTimeout(() => {
    liveQ = raw; $('dstatus').textContent = 'Checking partner store prices…';
    fetch('/.netlify/functions/prices?q=' + encodeURIComponent(raw) + '&c=' + encodeURIComponent($('dc').value)).then(r => r.ok ? r.json() : null).then(j => {
      if (liveQ !== raw) return;
      if (!j || !j.groups || !j.groups.length) { $('dstatus').textContent = j && j.products ? none : 'Partner store prices are coming soon. Tap a store above to search it directly.'; $('dlist').innerHTML = ''; return; }
      const gs = j.groups.map(o => { const h = o.find(x => x.i) || o[0]; return {n: h.n, b: h.b, c: h.c, i: h.i, o}; }).filter(g => !$('donly').checked || g.o.length > 1);
      $('dstatus').textContent = gs.length + (gs.length === 1 ? ' product' : ' products') + ' from ' + j.stores + ' partner stores. ' + when(j.updated) + '. Prices can change: check the store before you buy. We may earn a small commission from partner links, at no cost to you.';
      $('dlist').innerHTML = gs.map(card).join('');
    }).catch(() => { $('dstatus').textContent = none; $('dlist').innerHTML = ''; });
  }, 350);
}
function draw() {
  const raw = $('dq').value.trim();
  $('dfind').innerHTML = finder(raw);
  const words = $('dq').value.trim().toLowerCase().split(/\s+/).filter(Boolean), c = $('dc').value, multi = $('donly').checked;
  let list = groups.filter(g => (!c || g.c === c) && (!multi || g.o.length > 1) && words.every(w => g.text.includes(w)));
  list.sort((a, b) => (b.o.length - a.o.length) || ((a.o[0].t) - (b.o[0].t)));
  $('partner').hidden = false;
  if (!groups.length) { live(raw); return; }
  if (words.length && !list.length) { $('dstatus').textContent = 'No partner store prices for this yet. Use the store links above.'; $('dlist').innerHTML = ''; return; }
  $('dstatus').textContent = groups.length ? list.length + (list.length === 1 ? ' product found' : ' products found') + (list.length > 60 ? ', showing the first 60.' : '.') : '';
  $('dlist').innerHTML = list.slice(0, 60).map(card).join('');
}
fetch('deals.json').then(r => r.json()).then(j => {
  const items = j.items || [];
  if (!items.length) { draw(); return; }
  build(items);
  const cats = [...new Set(groups.map(g => g.c).filter(Boolean))].sort();
  $('dc').innerHTML += cats.map(x => '<option>' + esc(x) + '</option>').join('');
  draw();
}).catch(() => { draw(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { $('dq').value = b.dataset.q; draw(); $('dq').scrollIntoView({block: 'start', behavior: 'smooth'}); } });
const q0 = new URLSearchParams(location.search).get('q'); if (q0) $('dq').value = q0;
draw();
let tm; $('dq').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(draw, 150); });
$('dc').addEventListener('change', draw); $('donly').addEventListener('change', draw);
}
