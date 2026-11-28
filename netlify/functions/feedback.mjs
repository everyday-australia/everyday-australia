// Netlify Function: "Was this page helpful?" votes and short notes.
// Storage: Netlify Blobs store "feedback" (one small record per page). No names, emails or IP addresses are kept.
// Read the results with GET ?admin=1 and the header "Authorization: Bearer <COMMUNITY_ADMIN_TOKEN>".
import { getStore } from '@netlify/blobs';
import { timingSafeEqual } from 'node:crypto';

const store = () => getStore('feedback');
const json = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const hostOf = u => { try { return new URL(u).host.toLowerCase(); } catch (e) { return ''; } };
const hits = new Map();
function sameSite(req) {
  const host = (req.headers.get('host') || '').toLowerCase();
  const from = hostOf(req.headers.get('origin') || '') || hostOf(req.headers.get('referer') || '');
  return !!from && (from === host || from === hostOf(process.env.URL || ''));
}
function isAdmin(req) {
  const want = process.env.COMMUNITY_ADMIN_TOKEN || ''; if (want.length < 24) return false;
  const got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const a = Buffer.from(got), b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}
function clean(t) {
  t = String(t || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);
  return t.replace(/\d[\d -]{7,}\d/g, '[number removed]').replace(/\S+@\S+\.\S+/g, '[email removed]');
}

export default async (req) => {
  if (req.method === 'GET') {
    if (!isAdmin(req)) return json(403, { error: 'admin only' });
    const s = store(), out = [];
    const { blobs } = await s.list();
    for (const b of blobs) { const r = await s.get(b.key, { type: 'json' }); if (r) out.push({ page: b.key, ...r }); }
    out.sort((a, b) => (b.no - b.yes) - (a.no - a.yes));
    return json(200, { pages: out });
  }
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!sameSite(req)) return json(403, { error: 'origin' });
  const ip = req.headers.get('x-nf-client-connection-ip') || 'x', now = Date.now();
  const h = (hits.get(ip) || []).filter(t => now - t < 60000); if (h.length >= 10) return json(429, { error: 'slow down' }); h.push(now); hits.set(ip, h);
  let body; try { body = await req.json(); } catch (e) { return json(400, { error: 'bad json' }); }
  const page = String(body.page || ''); if (!/^[a-z0-9-]{1,90}\.html$/.test(page)) return json(400, { error: 'page' });
  const vote = body.vote === 'yes' ? 'yes' : body.vote === 'no' ? 'no' : ''; if (!vote) return json(400, { error: 'vote' });
  const s = store(); const r = (await s.get(page, { type: 'json' })) || { yes: 0, no: 0, notes: [] };
  r[vote]++; const note = clean(body.note); if (vote === 'no' && note) { r.notes.unshift({ t: note, at: new Date().toISOString().slice(0, 10) }); r.notes = r.notes.slice(0, 50); }
  await s.setJSON(page, r);
  return json(200, { ok: true });
};
