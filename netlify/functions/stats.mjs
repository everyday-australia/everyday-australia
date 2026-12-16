// Netlify Function: LittleGumTree visit totals (page views only, no personal data). GET ?days=30
import { getStore } from '@netlify/blobs';

export default async (req) => {
  const days = Math.min(90, Math.max(1, parseInt(new URL(req.url).searchParams.get('days') || '30', 10) || 30));
  const store = getStore('stats'), out = [], pages = {}, refs = {};
  let views = 0, app = 0, visitors = 0;
  for (let i = 0; i < days; i++) {
    const dt = new Date(Date.now() - i * 864e5).toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' });
    const d = await store.get('d/' + dt, { type: 'json' });
    if (!d) continue;
    out.push({ day: dt, views: d.views, app: d.app || 0, visitors: typeof d.uniq === 'number' ? d.uniq : null }); views += d.views; app += d.app || 0; visitors += d.uniq || 0;
    for (const [k, v] of Object.entries(d.pages || {})) pages[k] = (pages[k] || 0) + v;
    for (const [k, v] of Object.entries(d.refs || {})) refs[k] = (refs[k] || 0) + v;
  }
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 25);
  return new Response(JSON.stringify({ days, views, app, visitors, byDay: out, topPages: top(pages), topReferrers: top(refs) }, null, 1),
    { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
};
