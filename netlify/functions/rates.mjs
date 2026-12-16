// Netlify Function: Sleepy Possum daily exchange rates from the Australian dollar (mid-market, for the Send money page).
// Fetches the free open endpoint of ExchangeRate-API at most once every 6 hours and keeps the answer in Netlify Blobs.
// Nothing about the visitor is sent or stored. The page shows the required credit link.
import { getStore } from '@netlify/blobs';

const SRC = 'https://open.er-api.com/v6/latest/AUD';
const json = (o, s, age) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=' + age } });

export default async (req) => {
  if (req.method !== 'GET') return json({ error: 'method' }, 405, 0);
  let store = null, saved = null;
  try { store = getStore('rates'); saved = await store.get('aud', { type: 'json' }); } catch (e) {}
  // Optional hourly rates: set OXR_APP_ID (a free Open Exchange Rates key) in Netlify. Without it, the daily source is used.
  const key = process.env.OXR_APP_ID || '';
  const fresh = key ? 3600e3 : 6 * 3600e3;
  if (saved && !!saved.hourly === !!key && Date.now() - saved.fetched < fresh) return json(saved, 200, key ? 900 : 3600);
  try {
    let out = null;
    if (key) {
      const r = await fetch('https://openexchangerates.org/api/latest.json?app_id=' + encodeURIComponent(key), { headers: { accept: 'application/json' } });
      const j = r.ok ? await r.json() : null;
      if (j && j.rates && typeof j.rates.AUD === 'number' && j.rates.AUD > 0) {
        const rates = {};
        for (const [k, v] of Object.entries(j.rates)) if (/^[A-Z]{3}$/.test(k) && typeof v === 'number' && v > 0) rates[k] = v / j.rates.AUD;
        out = { base: 'AUD', hourly: true, updated: (j.timestamp || 0) * 1000, fetched: Date.now(), rates };
      }
    }
    if (!out) {
      const r = await fetch(SRC, { headers: { accept: 'application/json' } });
      const j = r.ok ? await r.json() : null;
      if (!j || j.result !== 'success' || !j.rates || typeof j.rates.USD !== 'number') throw 0;
      const rates = {};
      for (const [k, v] of Object.entries(j.rates)) if (/^[A-Z]{3}$/.test(k) && typeof v === 'number' && v > 0) rates[k] = v;
      out = { base: 'AUD', hourly: false, updated: (j.time_last_update_unix || 0) * 1000, fetched: Date.now(), rates };
    }
    try { if (store) await store.setJSON('aud', out); } catch (e) {}
    return json(out, 200, out.hourly ? 900 : 3600);
  } catch (e) {
    if (saved) return json(saved, 200, 600);   // source is down: an older saved answer, with its own date
    return json({ error: 'unavailable' }, 502, 60);
  }
};
