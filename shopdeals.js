{
/* AusSteps "Compare prices and deals" page.
   Store finder (links only, no prices copied), partner product cards from approved feeds, filters,
   and a watchlist saved on this phone only. Discounts are shown only from prices AusSteps recorded itself. */
const $ = id => document.getElementById(id);
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const m = v => v == null ? '' : '$' + Number(v).toFixed(2);
const {STORES, BLOCK} = window.EA_SHOP;
const AMZ = q => 'https://www.amazon.com.au/s?k=' + encodeURIComponent(q) + '&tag=aussteps-22';
const EBY = q => 'https://www.ebay.com.au/sch/i.html?_nkw=' + encodeURIComponent(q) + '&mkcid=1&mkrid=705-53470-19255-0&siteid=15&campid=5339266259&toolid=10001&mkevt=1';
const SPON = 'sponsored nofollow noopener';
let source = [], updated = null, srcLabel = '';

/* ---------- watchlist (this phone only) ---------- */
const WK = 'ea_watch';
const wGet = () => { try { const v = JSON.parse(localStorage.getItem(WK) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const wSet = v => { try { localStorage.setItem(WK, JSON.stringify(v.slice(0, 30))); } catch (e) {} };
const wHas = id => wGet().some(x => x.id === id);
function wToggle(item) {
  let w = wGet();
  w = w.some(x => x.id === item.id) ? w.filter(x => x.id !== item.id) : [Object.assign({at: Date.now(), tg: null}, item)].concat(w);
  wSet(w); drawWatch(); paintWatchBtns();
}
function paintWatchBtns() {
  document.querySelectorAll('[data-watch]').forEach(b => { const on = wHas(b.dataset.watch); b.textContent = on ? 'Watching' : 'Watch'; b.setAttribute('aria-pressed', String(on)); });
}
let wLive = {};
function drawWatch() {
  const box = $('dwatch'); if (!box) return;
  const w = wGet();
  if (!w.length) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = '<h2>Your watchlist</h2><p class="mut">Saved on this phone only. Set a target price and we show when a partner store is at or under it. Nothing is sent to us.</p><ul>' +
    w.map(x => {
      const now = x.t === 'p' ? wLive[x.k] : null;
      let st = '';
      if (x.t === 'p') {
        if (now == null) st = '<span class="mut">No current partner price</span>';
        else if (x.tg && now <= x.tg) st = '<span class="wbadge">At or under your target: ' + m(now) + '</span>';
        else if (x.p && now < x.p) st = '<span class="wbadge">Cheaper now: ' + m(now) + '</span>';
        else st = '<span class="mut">Now ' + m(now) + '</span>';
      }
      return '<li data-id="' + esc(x.id) + '"><span class="wn"><b>' + esc(x.n) + '</b>' + (x.t === 'p' && x.p ? '<br><small class="mut">' + m(x.p) + ' at ' + esc(x.s || '') + ' when you saved it</small>' : '<br><small class="mut">Search</small>') + (st ? '<br>' + st : '') + '</span>' +
        (x.t === 'p' ? '<label class="wt">Target $<input type="number" min="1" step="1" inputmode="decimal" value="' + (x.tg || '') + '" aria-label="Target price for ' + esc(x.n) + '"></label>' : '') +
        '<a class="chip" href="deals.html?q=' + encodeURIComponent(x.q || x.n) + '">Search again</a><button type="button" class="chip wrm">Remove</button></li>';
    }).join('') + '</ul><p class="mut">Email alerts may come later, and only if you ask for them.</p>';
}
function checkWatchPrices() {
  const keys = wGet().filter(x => x.t === 'p' && x.k).map(x => x.k);
  if (!keys.length || !/^https?:/.test(location.protocol)) return;
  fetch('/.netlify/functions/prices?k=' + encodeURIComponent(keys.join(','))).then(r => r.ok ? r.json() : null).then(j => {
    if (!j || !j.groups) return;
    j.groups.forEach(g => { if (g[0]) wLive[g[0].k] = g[0].t; });
    drawWatch();
  }).catch(() => {});
}
document.addEventListener('change', e => {
  const inp = e.target.closest('#dwatch .wt input'); if (!inp) return;
  const id = inp.closest('li').dataset.id, v = parseFloat(inp.value);
  wSet(wGet().map(x => x.id === id ? Object.assign(x, {tg: v > 0 ? v : null}) : x)); drawWatch();
});

/* ---------- store finder ---------- */
function finder(q) {
  if (!q) return '<h2>Popular searches</h2><div class="pop">' + ['rice', 'air fryer', 'school shoes', 'laptop', 'drill', 'sunscreen', 'nappies', 'mattress', 'kettle', 'halal chicken'].map(x => '<button type="button" class="chip" data-q="' + x + '">' + x + '</button>').join('') + '</div>';
  if (BLOCK.test(q)) return '<p class="nstatus">We don\'t list this kind of product.</p>';
  const ql = q.toLowerCase();
  const prod = STORES.filter(g => g.g !== 'Online marketplaces');
  const hit = prod.filter(g => g.k.test(ql));
  const rest = prod.filter(g => !hit.includes(g) && !/Tradies|Rentals/.test(g.g));
  const grp = (g, top) => '<div class="sgrp' + (top ? ' top' : '') + '"><h3>' + esc(g.g) + (top ? ' <span class="off">Best match</span>' : '') + '</h3><div class="pop">' +
    g.s.map(([n, fn]) => '<a class="chip slink" href="' + esc(fn(q)) + '" rel="nofollow noopener" target="_blank">' + esc(n) + ' ↗</a>').join('') + '</div></div>';
  const sid = 'q:' + ql;
  return '<h2>Find "' + esc(q) + '" at Australian stores</h2>' +
    '<p class="frow dtop"><a class="btn" href="' + esc(AMZ(q)) + '" rel="sponsored nofollow noopener" target="_blank">See it on Amazon</a> <a class="btn" href="' + esc(EBY(q)) + '" rel="sponsored nofollow noopener" target="_blank">See it on eBay</a></p>' +
    '<p class="frow"><a class="btn tgbtn gshop" href="https://www.google.com/search?tbm=shop&q=' + encodeURIComponent(q) + '" rel="nofollow noopener" target="_blank">Compare prices on Google Shopping</a> <button type="button" class="chip" data-watch="' + esc(sid) + '" data-wq="' + esc(q) + '">Watch</button></p>' +
    hit.map(g => grp(g, true)).join('') +
    '<div class="sgrp mkt"><h3>Online marketplaces</h3><div class="pop"><a class="chip slink" href="' + esc(AMZ(q)) + '" rel="' + SPON + '" target="_blank">Amazon Australia ↗</a><a class="chip slink" href="' + esc(EBY(q)) + '" rel="' + SPON + '" target="_blank">eBay Australia ↗</a></div></div>' +
    (rest.length ? '<details class="dmore"><summary>More stores (' + rest.reduce((a, g) => a + g.s.length, 0) + ')</summary>' + rest.map(g => grp(g, false)).join('') + '</details>' : '') +
    '<p class="mut">Store links open each store\'s own search, or a Google search limited to that store. We don\'t copy prices from store websites. Amazon and eBay links are affiliate links: we may earn a small commission at no extra cost to you. As an Amazon Associate I earn from qualifying purchases.</p>';
}

/* ---------- product data ---------- */
// a group = one product: {n, b, c, i, md, o: [offers cheapest delivered first]}
function toGroup(offers) {
  const list = offers.map(o => Object.assign({t: (o.p ?? 1e9) + (o.sh || 0)}, o)).sort((a, b) => a.t - b.t);
  const h = list.find(o => o.i) || list[0];
  const drops = list.map(o => o.prev && o.p && o.prev > o.p ? Math.round((1 - o.p / o.prev) * 100) : 0);
  return {n: h.n, b: h.b, c: h.c, i: h.i, md: h.m, k: h.k, o: list, drop: Math.max(0, ...drops), text: (h.n + ' ' + (h.b || '') + ' ' + (h.c || '') + ' ' + list.map(o => o.s).join(' ')).toLowerCase()};
}
function fromItems(items) {
  const by = new Map();
  for (const d of items) { if (!by.has(d.k)) by.set(d.k, new Map()); const per = by.get(d.k), t = (d.p ?? 1e9) + (d.sh || 0), cur = per.get(d.s); if (!cur || t < (cur.p ?? 1e9) + (cur.sh || 0)) per.set(d.s, d); }
  return [...by.values()].map(per => toGroup([...per.values()]));
}
function when(iso) {
  if (!iso) return '';
  const d = new Date(iso); if (isNaN(d)) return '';
  return d.toLocaleString('en-AU', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Australia/Sydney'});
}
const initials = s => String(s || '?').replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
function card(g) {
  const best = g.o[0];
  const offers = g.o.map((o, i) => {
    const del = o.sh == null ? 'Delivery: check store' : o.sh === 0 ? 'Free delivery' : 'Delivery ' + m(o.sh);
    const bits = [del, o.st, o.cd && o.cd !== 'New' ? o.cd : '', o.bu ? 'Bundle' : ''].filter(Boolean).map(esc).join(' · ');
    const drop = o.prev && o.p && o.prev > o.p ? ' <span class="off">' + Math.round((1 - o.p / o.prev) * 100) + '% below our ' + esc(o.prevAt ? 'record on ' + when(o.prevAt) : 'last record') + '</span>' : '';
    return '<li' + (i === 0 ? ' class="best"' : '') + '><span class="rlogo" aria-hidden="true">' + esc(initials(o.s)) + '</span><span class="oinfo"><b>' + esc(o.s) + '</b>' + (i === 0 && g.o.length > 1 ? ' <span class="off">Cheapest</span>' : '') + '<small>' + bits + '</small></span>' +
      '<span class="oprice"><b>' + m(o.p) + '</b>' + (o.sh > 0 && o.p != null ? '<small>' + m(o.t) + ' delivered</small>' : '') + drop + '</span>' +
      '<a class="btn" href="' + esc(o.u) + '" rel="' + SPON + '" target="_blank">View deal at ' + esc(o.s) + '</a></li>';
  }).join('');
  const meta = [g.b, g.md, g.c].filter(Boolean).map(esc).join(' · ');
  const wid = 'p:' + g.k;
  return '<article class="pcard"><div class="pimg">' + (g.i ? '<img loading="lazy" alt="" src="' + esc(g.i) + '">' : '<span class="noimg">No picture</span>') + '</div><div class="pbody"><h3>' + esc(g.n) + '</h3>' +
    (meta ? '<p class="pmeta">' + meta + '</p>' : '') +
    '<p class="pbest">From <b>' + m(best.t < 1e9 ? best.t : null) + '</b> delivered at ' + esc(best.s) + (g.o.length > 1 ? ' · ' + g.o.length + ' stores' : '') + '</p>' +
    '</div><ul class="poffers">' + offers + '</ul>' +
    '<p class="pfoot"><span>Checked ' + esc(when(updated) || 'recently') + '. Prices can change: check the store before you buy.</span><button type="button" class="chip" data-watch="' + esc(wid) + '" data-wk="' + esc(g.k) + '" data-wn="' + esc(g.n) + '" data-wp="' + (best.t < 1e9 ? best.t : '') + '" data-ws="' + esc(best.s) + '">Watch</button></p></article>';
}

/* ---------- filters ---------- */
const F = {r: '', b: '', lo: '', hi: '', d: '', free: false, stock: false, sort: 'match'};
function buildFilters() {
  const box = $('dfilt'); if (!box) return;
  if (!source.length) { box.hidden = true; return; }
  const stores = [...new Set(source.flatMap(g => g.o.map(o => o.s)))].sort(), brands = [...new Set(source.map(g => g.b).filter(Boolean))].sort();
  const opt = (arr, v) => '<option value="">All</option>' + arr.map(x => '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>').join('');
  const anyDrop = source.some(g => g.drop > 0);
  box.hidden = false;
  box.innerHTML = '<summary>Filter and sort</summary><div class="dfgrid">' +
    '<label>Store<select data-f="r">' + opt(stores, F.r) + '</select></label>' +
    '<label>Brand<select data-f="b">' + opt(brands, F.b) + '</select></label>' +
    '<label>Min price $<input type="number" min="0" step="1" inputmode="decimal" data-f="lo" value="' + esc(F.lo) + '"></label>' +
    '<label>Max price $<input type="number" min="0" step="1" inputmode="decimal" data-f="hi" value="' + esc(F.hi) + '"></label>' +
    (anyDrop ? '<label>Price drop<select data-f="d"><option value="">Any</option><option value="10">10% or more</option><option value="20">20% or more</option><option value="30">30% or more</option></select></label>' : '') +
    '<label>Sort<select data-f="sort"><option value="match">Most stores</option><option value="price">Lowest delivered price</option>' + (anyDrop ? '<option value="drop">Biggest price drop</option>' : '') + '</select></label>' +
    '<label class="ck"><input type="checkbox" data-f="free"' + (F.free ? ' checked' : '') + '> Free delivery</label>' +
    '<label class="ck"><input type="checkbox" data-f="stock"' + (F.stock ? ' checked' : '') + '> In stock</label>' +
    '</div>' + (anyDrop ? '' : '<p class="mut">Price drop filters appear once we have our own price record for these products.</p>');
  const s = box.querySelector('[data-f="sort"]'); if (s) s.value = F.sort;
  const d = box.querySelector('[data-f="d"]'); if (d) d.value = F.d;
}
function applyFilters(list) {
  const lo = parseFloat(F.lo), hi = parseFloat(F.hi), dmin = parseFloat(F.d);
  let out = list.filter(g =>
    (!F.r || g.o.some(o => o.s === F.r)) && (!F.b || g.b === F.b) &&
    (!(lo >= 0) || g.o[0].t >= lo) && (!(hi > 0) || g.o[0].t <= hi) &&
    (!(dmin > 0) || g.drop >= dmin) && (!F.free || g.o.some(o => o.sh === 0)) && (!F.stock || g.o.some(o => o.st === 'In stock')) &&
    (!$('donly').checked || g.o.length > 1));
  if (F.sort === 'price') out.sort((a, b) => a.o[0].t - b.o[0].t);
  else if (F.sort === 'drop') out.sort((a, b) => b.drop - a.drop || a.o[0].t - b.o[0].t);
  else out.sort((a, b) => (b.o.length - a.o.length) || (a.o[0].t - b.o[0].t));
  return out;
}
document.addEventListener('input', e => { const f = e.target.closest('#dfilt [data-f]'); if (!f) return; F[f.dataset.f] = f.type === 'checkbox' ? f.checked : f.value; render(); });
document.addEventListener('change', e => { const f = e.target.closest('#dfilt [data-f]'); if (!f) return; F[f.dataset.f] = f.type === 'checkbox' ? f.checked : f.value; render(); });

function render() {
  const list = applyFilters(source);
  if (!source.length) return;
  $('dstatus').textContent = list.length + (list.length === 1 ? ' product' : ' products') + srcLabel + (updated ? ' Checked ' + when(updated) + '.' : '') + ' Prices can change: check the store before you buy. We may earn a small commission from partner links, at no cost to you.';
  $('dlist').innerHTML = list.slice(0, 60).map(card).join('');
  paintWatchBtns();
}

/* ---------- partner prices kept on the server (approved product feeds, refreshed daily) ---------- */
let liveT, liveQ = '', local = [];
function clearList(msg) { source = []; $('dstatus').textContent = msg; $('dlist').innerHTML = ''; buildFilters(); }
function live(raw) {
  const none = raw ? 'No partner store prices for "' + raw + '" yet. Use the store links above.' : 'Type a product above to compare prices from partner stores, or tap a store to search it directly.';
  if (!raw || !/^https?:/.test(location.protocol)) { clearList(none); return; }
  clearTimeout(liveT); liveT = setTimeout(() => {
    liveQ = raw; $('dstatus').textContent = 'Checking partner store prices…';
    fetch('/.netlify/functions/prices?q=' + encodeURIComponent(raw) + '&c=' + encodeURIComponent($('dc').value)).then(r => r.ok ? r.json() : null).then(j => {
      if (liveQ !== raw) return;
      var dp = document.getElementById('dpartner'); if (dp) dp.hidden = !(j && j.groups && j.groups.length);
      if (!j || !j.groups || !j.groups.length) { clearList(j && j.products ? none : 'Partner store prices are coming soon. Use the store links above.'); return; }
      updated = j.updated; srcLabel = ' from ' + j.stores + ' partner stores.';
      source = j.groups.map(toGroup); buildFilters(); render();
    }).catch(() => clearList(none));
  }, 350);
}
function draw() {
  const raw = $('dq').value.trim();
  $('dfind').innerHTML = finder(raw);
  paintWatchBtns();
  if (!local.length) { live(raw); return; }
  const words = raw.toLowerCase().split(/\s+/).filter(Boolean), c = $('dc').value;
  source = local.filter(g => (!c || g.c === c) && words.every(w => g.text.includes(w)));
  srcLabel = '.';
  buildFilters();
  if (!source.length) { clearList('No partner store prices for this yet. Use the store links above.'); return; }
  render();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-q]'); if (b) { $('dq').value = b.dataset.q; draw(); $('dq').scrollIntoView({block: 'start', behavior: 'smooth'}); return; }
  const w = e.target.closest('[data-watch]');
  if (w) {
    const id = w.dataset.watch;
    if (w.dataset.wk) wToggle({id, t: 'p', k: w.dataset.wk, n: w.dataset.wn, p: parseFloat(w.dataset.wp) || null, s: w.dataset.ws, q: w.dataset.wn});
    else wToggle({id, t: 'q', q: w.dataset.wq, n: w.dataset.wq});
    return;
  }
  const rm = e.target.closest('#dwatch .wrm'); if (rm) { const id = rm.closest('li').dataset.id; wSet(wGet().filter(x => x.id !== id)); drawWatch(); paintWatchBtns(); }
});

fetch('deals.json').then(r => r.json()).then(j => {
  const items = j.items || [];
  if (items.length) {
    local = fromItems(items); updated = j.updated;
    const cats = [...new Set(local.map(g => g.c).filter(Boolean))].sort();
    $('dc').innerHTML += cats.map(x => '<option>' + esc(x) + '</option>').join('');
  }
  draw();
}).catch(() => { draw(); });
const q0 = new URLSearchParams(location.search).get('q'); if (q0) $('dq').value = q0;
drawWatch(); checkWatchPrices();
draw();
let tm; $('dq').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(draw, 150); });
$('dc').addEventListener('change', draw); $('donly').addEventListener('change', () => { if (source.length) render(); else draw(); });
}
