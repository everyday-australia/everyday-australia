// Netlify Function: live NSW fuel prices near a point, via the NSW Government Fuel API (api.nsw.gov.au).
// Set FUEL_API_KEY and FUEL_API_SECRET in Netlify > Site settings > Environment variables. Keys never reach the browser.
const BASE = 'https://api.onegov.nsw.gov.au';
let token = null, tokenUntil = 0;

async function getToken() {
  if (token && Date.now() < tokenUntil) return token;
  const basic = Buffer.from(process.env.FUEL_API_KEY + ':' + process.env.FUEL_API_SECRET).toString('base64');
  const r = await fetch(BASE + '/oauth/client_credential/accesstoken?grant_type=client_credentials', { headers: { Authorization: 'Basic ' + basic } });
  if (!r.ok) throw new Error('token ' + r.status);
  const j = await r.json();
  token = j.access_token; tokenUntil = Date.now() + 50 * 60 * 1000;
  return token;
}
const stamp = () => { const d = new Date(); const p = n => String(n).padStart(2, '0');
  return p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear() + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':' + p(d.getUTCSeconds()) + ' ' + (d.getUTCHours() < 12 ? 'AM' : 'PM'); };

const { check, headers, num } = require('../lib/guard.js');
exports.handler = async (event) => {
  const stop = check('fuel', event, { methods: ['GET'], perHour: num(process.env.FUEL_LIMIT_PER_HOUR, 60) });
  if (stop) return stop;
  const h = headers('private, max-age=300');
  if (!process.env.FUEL_API_KEY || !process.env.FUEL_API_SECRET) return { statusCode: 503, headers: h, body: JSON.stringify({ error: 'not_configured' }) };
  const q = event.queryStringParameters || {};
  const lat = parseFloat(q.lat), lng = parseFloat(q.lng), radius = Math.min(10, Math.max(1, parseFloat(q.radius) || 5));
  const fuel = /^[A-Z0-9]{2,4}$/.test(q.fuel || '') ? q.fuel : 'E10';
  if (!isFinite(lat) || !isFinite(lng) || lat < -44.5 || lat > -9 || lng < 112 || lng > 154.5) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'bad_location' }) };
  try {
    const t = await getToken();
    const r = await fetch(BASE + '/FuelPriceCheck/v1/fuel/prices/nearby', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8', Authorization: 'Bearer ' + t, apikey: process.env.FUEL_API_KEY,
                 transactionid: String(Date.now()), requesttimestamp: stamp() },
      body: JSON.stringify({ fueltype: fuel, latitude: String(lat), longitude: String(lng), radius: String(radius), sortby: 'price', sortascending: 'true' })
    });
    if (!r.ok) throw new Error('prices ' + r.status);
    const j = await r.json();
    const st = Object.fromEntries((j.stations || []).map(s => [String(s.code), s]));
    const out = (j.prices || []).map(p => { const s = st[String(p.stationcode)] || {}; return {
      name: s.name || 'Station', brand: s.brand || '', address: s.address || '', lat: s.location?.latitude, lng: s.location?.longitude,
      price: p.price, fuel: p.fueltype, updated: p.lastupdated }; }).filter(x => x.price).slice(0, 20);
    return { statusCode: 200, headers: h, body: JSON.stringify({ fuel, results: out }) };
  } catch (e) {
    return { statusCode: 502, headers: h, body: '{"error":"upstream"}' };
  }
};
