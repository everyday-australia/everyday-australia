// Netlify Function: deal alert email sign-up (deals page).
// Storage: Netlify Blobs store "subscribers", one record per email address: { email, at, src }. Nothing else is kept (no name, no IP address).
// POST { email, src }            -> subscribe (same-site requests only)
// POST { email, off: true }      -> unsubscribe (deletes the record)
// GET with "Authorization: Bearer <COMMUNITY_ADMIN_TOKEN>" -> list of addresses for the site owner.
import { getStore } from '@netlify/blobs';
import { timingSafeEqual, createHash } from 'node:crypto';

const store = () => getStore('subscribers');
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
const keyOf = email => createHash('sha256').update(email).digest('hex').slice(0, 40);

export default async (req) => {
  if (req.method === 'GET') {
    if (!isAdmin(req)) return json(403, { error: 'admin only' });
    const s = store(), out = [];
    const { blobs } = await s.list();
    for (const b of blobs) { const r = await s.get(b.key, { type: 'json' }); if (r && r.email) out.push(r); }
    out.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return json(200, { count: out.length, list: out });
  }
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!sameSite(req)) return json(403, { error: 'origin' });
  const ip = req.headers.get('x-nf-client-connection-ip') || 'x', now = Date.now();
  const h = (hits.get(ip) || []).filter(t => now - t < 3600000); if (h.length >= 6) return json(429, { error: 'slow down' }); h.push(now); hits.set(ip, h);
  let body; try { body = await req.json(); } catch (e) { return json(400, { error: 'bad json' }); }
  if (body.website) return json(200, { ok: true });   // honeypot field: bots fill it, people never see it
  const email = String(body.email || '').trim().toLowerCase();
  if (email.length > 120 || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/.test(email)) return json(400, { error: 'email' });
  const s = store(), k = keyOf(email);
  if (body.off === true) { await s.delete(k); return json(200, { ok: true, off: true }); }
  const { blobs } = await s.list(); if (blobs.length >= 20000) return json(503, { error: 'full' });
  const src = /^[a-z0-9-]{1,40}$/.test(String(body.src || '')) ? String(body.src) : 'deals';
  await s.setJSON(k, { email, at: new Date().toISOString().slice(0, 10), src });
  return json(200, { ok: true });
};
