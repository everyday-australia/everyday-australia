// Netlify Function: LittleGumTree private page-view counter.
// Counts page views per page per day. No cookies, no IP addresses, no device IDs are stored:
// only the page path, the referring website's name (for example google.com) and whether it was the app.
import { getStore } from '@netlify/blobs';

const BOT = /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|curl|wget|python|axios|node-fetch/i;
const recent = new Map(); // short-lived, in memory only: drops floods from one address, never saved
const day = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' });

export default async (req) => {
  if (req.method !== 'POST') return new Response(null, { status: 204 });
  const ua = req.headers.get('user-agent') || '';
  if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });
  const ip = req.headers.get('x-nf-client-connection-ip') || '';
  const now = Date.now(), last = recent.get(ip) || [];
  const keep = last.filter(t => now - t < 60e3); keep.push(now); recent.set(ip, keep);
  if (recent.size > 5000) recent.clear();
  if (keep.length > 30) return new Response(null, { status: 204 });
  let b = {}; try { b = JSON.parse(await req.text() || '{}'); } catch (e) {}
  const p = String(b.p || '/').toLowerCase().replace(/[^a-z0-9/._-]/g, '').slice(0, 80) || '/';
  const r = String(b.r || '').toLowerCase().replace(/^www\./, '').replace(/[^a-z0-9.-]/g, '').slice(0, 60);
  const key = 'd/' + day();
  const store = getStore('stats');
  const d = (await store.get(key, { type: 'json' })) || { views: 0, app: 0, pages: {}, refs: {} };
  d.views++; if (b.a) d.app++;
  if (b.u) d.uniq = (d.uniq || 0) + 1;   // first view today from that browser: a plain count, nothing about the visitor is kept
  d.pages[p] = (d.pages[p] || 0) + 1;
  if (r) d.refs[r] = (d.refs[r] || 0) + 1;
  await store.setJSON(key, d);
  return new Response(null, { status: 204 });
};
