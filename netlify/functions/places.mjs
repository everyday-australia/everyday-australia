// Netlify Function: best-rated places for a search, from Google Places API (New) Text Search.
// Switched on only when GOOGLE_PLACES_KEY is set in Netlify > Site configuration > Environment variables (the key stays on the server).
// Ratings are a Text Search Enterprise request at Google. PLACES_MONTHLY_CAP (default 950) keeps use inside Google's free monthly
// allowance: the count is kept in Netlify Blobs so it holds across every copy of this function. Check current Google pricing.
// Google content is not stored here: responses are only cached briefly in the visitor's browser.
import { getStore } from '@netlify/blobs';

const json = (code, obj, cache) => new Response(JSON.stringify(obj), { status: code, headers: {
  'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache || 'no-store',
  'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin' } });

// Halal rule: never list these kinds of places.
const NOT = /\b(bar|pub|hotel bar|liquor|bottle ?shop|bws|dan murphy|wine|brewery|tavern|casino|tab\b|pokies|betting|sportsbet|nightclub|strip|adult)\b/i;
const NOTTYPE = new Set(['bar', 'night_club', 'liquor_store', 'casino', 'wine_bar', 'pub', 'brewery', 'winery', 'adult_entertainment_store']);

function sameSite(req) {
  const host = (new URL(req.url)).host.toLowerCase();
  const o = req.headers.get('origin') || req.headers.get('referer') || '';
  try { const h = new URL(o).host.toLowerCase(); return h === host || h === 'aussteps.com' || h === 'www.aussteps.com'; } catch (e) { return false; }
}

export default async (req) => {
  if (req.method !== 'GET') return json(405, { error: 'method_not_allowed' });
  if (!sameSite(req)) return json(403, { error: 'forbidden' });
  const key = process.env.GOOGLE_PLACES_KEY;
  if (!key) return json(503, { error: 'not_configured' });
  const u = new URL(req.url);
  const q = String(u.searchParams.get('q') || '').replace(/[^\w\s,'&+-]/g, ' ').trim().slice(0, 90);
  const lat = parseFloat(u.searchParams.get('lat')), lng = parseFloat(u.searchParams.get('lng'));
  if (!q) return json(400, { error: 'no_query' });
  if (NOT.test(q)) return json(200, { results: [] });

  // Monthly cap, shared by everyone.
  const cap = parseInt(process.env.PLACES_MONTHLY_CAP || '950', 10);
  let store = null, mkey = new Date().toISOString().slice(0, 7), used = 0;
  try { store = getStore('places-usage'); used = parseInt((await store.get(mkey)) || '0', 10) || 0; } catch (e) { store = null; }
  if (!store) return json(503, { error: 'not_configured' });   // no counter, no spending
  if (used >= cap) return json(429, { error: 'monthly_limit' });
  await store.set(mkey, String(used + 1));

  const body = { textQuery: q, regionCode: 'AU', languageCode: 'en-AU', pageSize: 20 };
  if (isFinite(lat) && isFinite(lng) && lat < -9 && lat > -44.5 && lng > 112 && lng < 154.5)
    body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 8000 } };
  try {
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.googleMapsUri,places.currentOpeningHours.openNow,places.types,places.businessStatus' },
      body: JSON.stringify(body) });
    if (!r.ok) return json(502, { error: 'upstream_' + r.status });
    const j = await r.json();
    const score = p => ((p.rating || 0) * (p.userRatingCount || 0) + 4 * 20) / ((p.userRatingCount || 0) + 20);
    const results = (j.places || [])
      .filter(p => p.businessStatus !== 'CLOSED_PERMANENTLY')
      .filter(p => !(p.types || []).some(t => NOTTYPE.has(t)) && !NOT.test((p.displayName || {}).text || ''))
      .sort((a, b) => score(b) - score(a)).slice(0, 8)
      .map(p => ({ name: String((p.displayName || {}).text || '').slice(0, 120), address: String(p.formattedAddress || '').slice(0, 160),
        rating: p.rating || null, count: p.userRatingCount || 0,
        open: p.currentOpeningHours && typeof p.currentOpeningHours.openNow === 'boolean' ? p.currentOpeningHours.openNow : null,
        url: /^https:\/\//.test(p.googleMapsUri || '') ? p.googleMapsUri : '' }));
    return json(200, { results, source: 'Google Maps' }, 'private, max-age=600');
  } catch (e) { return json(502, { error: 'upstream' }); }
};
