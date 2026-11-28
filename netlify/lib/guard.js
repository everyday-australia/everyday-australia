// Shared protection for every Everyday Australia server function.
// - Only this website may call the functions (checks the Origin or Referer header against the site's own host).
//   Extra allowed sites can be listed in the ALLOWED_ORIGINS environment variable, comma separated.
// - Limits how often one visitor can call a function, and how many calls all visitors can make per day.
//   These limits live in the function's memory, so they reset when Netlify starts a fresh copy of the function.
//   They stop casual abuse; for a hard spending cap also set a monthly limit in your Anthropic and Adzuna accounts.
// - Never returns internal error details to the browser.
const buckets = new Map();
let day = '', dayCount = new Map();

function headers(cache) {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': cache || 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cross-Origin-Resource-Policy': 'same-origin'
  };
}

function hostOf(u) { try { return new URL(u).host.toLowerCase(); } catch (e) { return ''; } }

function sameSite(event) {
  const hd = event.headers || {};
  const host = String(hd.host || '').toLowerCase();
  const from = hostOf(hd.origin || '') || hostOf(hd.referer || hd.referrer || '');
  if (!from) return false;
  const allowed = new Set([host, hostOf(process.env.URL || ''), hostOf(process.env.DEPLOY_PRIME_URL || '')]);
  String(process.env.ALLOWED_ORIGINS || '').split(',').map(s => hostOf(s.trim()) || s.trim().toLowerCase()).forEach(x => x && allowed.add(x));
  allowed.delete('');
  return allowed.has(from);
}

function clientIp(event) {
  const hd = event.headers || {};
  return String(hd['x-nf-client-connection-ip'] || hd['x-forwarded-for'] || 'unknown').split(',')[0].trim().slice(0, 64);
}

// Returns true if this call is allowed. perHour: per visitor. perDay: all visitors together (0 = no daily cap).
function allow(name, event, perHour, perDay) {
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; dayCount = new Map(); }
  if (perDay > 0 && (dayCount.get(name) || 0) >= perDay) return false;
  const k = name + '|' + clientIp(event);
  const rec = (buckets.get(k) || []).filter(t => now - t < 3600e3);
  if (rec.length >= perHour) { buckets.set(k, rec); return false; }
  rec.push(now); buckets.set(k, rec);
  dayCount.set(name, (dayCount.get(name) || 0) + 1);
  if (buckets.size > 20000) { for (const [key, v] of buckets) { if (!v.some(t => now - t < 3600e3)) buckets.delete(key); } }
  return true;
}

// Common checks. Returns a response object to send back if the call must be refused, or null if it may go ahead.
function check(name, event, opts) {
  const o = Object.assign({ methods: ['GET'], perHour: 60, perDay: 0, maxBody: 4096 }, opts || {});
  const h = headers();
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (!o.methods.includes(event.httpMethod)) return { statusCode: 405, headers: Object.assign({ Allow: o.methods.join(', ') }, h), body: '{"error":"method_not_allowed"}' };
  if (!sameSite(event)) return { statusCode: 403, headers: h, body: '{"error":"forbidden"}' };
  if (event.body && Buffer.byteLength(event.body, event.isBase64Encoded ? 'base64' : 'utf8') > o.maxBody) return { statusCode: 413, headers: h, body: '{"error":"too_large"}' };
  if (!allow(name, event, o.perHour, o.perDay)) return { statusCode: 429, headers: Object.assign({ 'Retry-After': '3600' }, h), body: '{"error":"rate_limited"}' };
  return null;
}

function num(v, d) { const n = parseInt(v || '', 10); return Number.isFinite(n) && n >= 0 ? n : d; }

module.exports = { check, headers, num };
