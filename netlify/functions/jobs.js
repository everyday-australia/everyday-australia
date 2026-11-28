// Netlify Function: live job listings from many Australian job sites in one list, through the Adzuna job search API.
// Adzuna gathers ads from thousands of job sites and employers. Register free at developer.adzuna.com, then set
// ADZUNA_APP_ID and ADZUNA_APP_KEY in Netlify > Site configuration > Environment variables. Keys never reach the browser.
const cache = new Map();
const { check, headers, num } = require('../lib/guard.js');
exports.handler = async (event) => {
  const stop = check('jobs', event, { methods: ['GET'], perHour: num(process.env.JOBS_LIMIT_PER_HOUR, 60), perDay: num(process.env.JOBS_DAILY_LIMIT, 2000) });
  if (stop) return stop;
  const h = headers('private, max-age=600');
  const id = process.env.ADZUNA_APP_ID, key = process.env.ADZUNA_APP_KEY;
  if (!id || !key) return { statusCode: 503, headers: h, body: '{"error":"not_configured"}' };
  const p = event.queryStringParameters || {};
  const what = String(p.q || '').replace(/[^\w\s+&'-]/g, ' ').trim().slice(0, 80);
  const where = String(p.w || '').replace(/[^\w\s,'-]/g, ' ').trim().slice(0, 60);
  const page = Math.max(1, Math.min(5, parseInt(p.page || '1', 10) || 1));
  if (!what) return { statusCode: 400, headers: h, body: '{"error":"no_query"}' };
  const ck = what + '|' + where + '|' + page;
  const c = cache.get(ck); if (c && Date.now() - c.t < 600e3) return { statusCode: 200, headers: h, body: c.b };
  const u = new URL('https://api.adzuna.com/v1/api/jobs/au/search/' + page);
  u.searchParams.set('app_id', id); u.searchParams.set('app_key', key);
  u.searchParams.set('what', what); if (where) u.searchParams.set('where', where);
  u.searchParams.set('results_per_page', '20'); u.searchParams.set('sort_by', 'date'); u.searchParams.set('content-type', 'application/json');
  try {
    const r = await fetch(u.toString());
    if (!r.ok) return { statusCode: 502, headers: h, body: JSON.stringify({ error: 'upstream_' + r.status }) };
    const j = await r.json();
    const results = (j.results || []).map(x => ({
      title: String(x.title || '').replace(/<[^>]+>/g, '').slice(0, 140),
      company: x.company && x.company.display_name ? String(x.company.display_name).slice(0, 100) : '',
      location: x.location && x.location.display_name ? String(x.location.display_name).slice(0, 100) : '',
      created: x.created || '', salary_min: x.salary_min || null, salary_max: x.salary_max || null,
      predicted: x.salary_is_predicted === '1' || x.salary_is_predicted === 1,
      url: (function(v){ v = String(v || '').replace(/^http:\/\//, 'https://'); return /^https:\/\//.test(v) ? v : ''; })(x.redirect_url)
    })).filter(x => x.url);
    const b = JSON.stringify({ count: j.count || results.length, results });
    cache.set(ck, { t: Date.now(), b });
    return { statusCode: 200, headers: h, body: b };
  } catch (e) { return { statusCode: 502, headers: h, body: '{"error":"upstream"}' }; }
};
