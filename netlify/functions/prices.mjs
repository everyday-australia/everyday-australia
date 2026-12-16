// Netlify Function: search partner store prices for the LittleGumTree "Compare prices" page.
// Data comes from prices-refresh (partner product feeds). GET ?q=air+fryer&c=category
import { getStore } from '@netlify/blobs';

let cache = null, cacheAt = 0;
async function data() {
  if (cache && Date.now() - cacheAt < 10 * 60e3) return cache;
  cache = (await getStore('prices').get('all', { type: 'json' })) || { updated: null, items: [] }; cacheAt = Date.now();
  return cache;
}
const json = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });

export default async (req) => {
  const u = new URL(req.url);
  const q = (u.searchParams.get('q') || '').toLowerCase().replace(/[^a-z0-9 .+-]/g, ' ').trim().slice(0, 80);
  const c = (u.searchParams.get('c') || '').slice(0, 60);
  // ?k=key1,key2 returns those exact products (used by the watchlist saved on the visitor's phone)
  const keys = (u.searchParams.get('k') || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 30);
  let d; try { d = await data(); } catch (e) { return json(200, { updated: null, groups: [], stores: 0 }); }
  const words = q.split(/\s+/).filter(w => w.length > 1).slice(0, 6);
  const stores = new Set(d.items.map(i => i.s)).size;
  if (keys.length) {
    const want = new Set(keys), by = new Map();
    for (const i of d.items) if (want.has(i.k)) { const t = i.p + (i.sh || 0), cur = (by.get(i.k) || new Map()); const o = cur.get(i.s); if (!o || t < o.t) cur.set(i.s, Object.assign({ t }, i)); by.set(i.k, cur); }
    return json(200, { updated: d.updated, groups: [...by.values()].map(m => [...m.values()].sort((a, b) => a.t - b.t)), stores, products: d.items.length });
  }
  if (!words.length) return json(200, { updated: d.updated, groups: [], stores, products: d.items.length });
  const hit = d.items.filter(i => (!c || i.c === c) && words.every(w => (i.n + ' ' + i.b + ' ' + i.c).toLowerCase().includes(w)));
  const by = new Map();
  for (const i of hit.slice(0, 3000)) { if (!by.has(i.k)) by.set(i.k, []); by.get(i.k).push(i); }
  const groups = [...by.values()].map(list => {
    const per = new Map();
    for (const o of list) { const t = o.p + (o.sh || 0); const cur = per.get(o.s); if (!cur || t < cur.t) per.set(o.s, Object.assign({ t }, o)); }
    const offers = [...per.values()].sort((a, b) => a.t - b.t);
    return offers;
  }).sort((a, b) => (b.length - a.length) || (a[0].t - b[0].t)).slice(0, 40);
  return json(200, { updated: d.updated, groups, stores, products: d.items.length });
};
