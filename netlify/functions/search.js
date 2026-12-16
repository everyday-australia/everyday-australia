// Netlify Function: live web results for any search on Sleepy Possum.
// Live since 7 Dec 2026: TAVILY_API_KEY added in Netlify by the Sleepy Possum team (free Researcher plan, pay as you go off).
// Free option: Tavily (tavily.com, free "Researcher" plan, 1,000 credits a month, no card). Set TAVILY_API_KEY.
// Paid option, only if the Sleepy Possum team chooses it later: Brave Search API. Set SEARCH_PROVIDER=brave and BRAVE_API_KEY.
// Keys are set in Netlify > Site configuration > Environment variables and never reach the browser.
// SEARCH_DAILY_LIMIT caps calls for all visitors together (default 30 a day, about 900 a month, inside the free plan).
// Results are cached for 24 hours so the same question does not use another credit.
// Results from gambling, alcohol, adult, loan and credit card sites are removed before anything is shown.
const cache = new Map();
const { check, headers, num } = require('../lib/guard.js');

const BLOCK_DOMAINS = ['bet365.com', 'bet365.com.au', 'sportsbet.com.au', 'ladbrokes.com.au', 'tab.com.au', 'pointsbet.com.au', 'neds.com.au',
  'unibet.com.au', 'betfair.com.au', 'palmerbet.com', 'betr.com.au', 'lottery.com.au', 'thelott.com', 'ozlotteries.com', 'crownresorts.com.au',
  'star.com.au', 'danmurphys.com.au', 'bws.com.au', 'liquorland.com.au', 'firstchoiceliquor.com.au', 'vintagecellars.com.au', 'boozebud.com',
  'jimmybrings.com.au', 'cellarbrations.com.au', 'nakedwines.com.au', 'winesdirect.com.au', 'pornhub.com', 'onlyfans.com', 'xvideos.com',
  'adultmatchmaker.com.au', 'ashleymadison.com', 'nimble.com.au', 'cashconverters.com.au', 'moneyme.com.au', 'walletwizard.com.au', 'finder.com.au/credit-cards'];
const BLOCK_WORDS = /\b(casino|pokies|betting|sportsbet|bookmaker|lotto|lottery|wagering|liquor|bottle ?shop|wine shop|beer|whisky|vodka|brewery|nightclub|strip club|escort|porn|xxx|adult (?:store|shop)|payday loan|cash loan|credit card|personal loan|buy now pay later|afterpay|zip pay|pork|bacon|ham)\b/i;

function clean(s, n) { return String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, n); }
function okUrl(u) { u = String(u || ''); return /^https:\/\//.test(u) ? u : ''; }
function blocked(r) {
  let host = ''; try { host = new URL(r.url).host.replace(/^www\./, ''); } catch (e) { return true; }
  if (BLOCK_DOMAINS.some(d => host === d || host.endsWith('.' + d) || (d.includes('/') && r.url.includes(d)))) return true;
  return BLOCK_WORDS.test(r.title + ' ' + r.snippet);
}

async function tavily(q, key) {
  const r = await fetch('https://api.tavily.com/search', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
    body: JSON.stringify({ query: q, search_depth: 'basic', max_results: 10, topic: 'general', country: 'australia',
      exclude_domains: BLOCK_DOMAINS.filter(d => !d.includes(' ') && !d.includes('/')).slice(0, 150) })
  });
  if (!r.ok) throw new Error('upstream_' + r.status);
  const j = await r.json();
  return (j.results || []).map(x => ({ title: clean(x.title, 140), url: okUrl(x.url), snippet: clean(x.content, 260) }));
}

async function brave(q, key) {
  const u = new URL('https://api.search.brave.com/res/v1/web/search');
  u.searchParams.set('q', q); u.searchParams.set('country', 'AU'); u.searchParams.set('count', '10'); u.searchParams.set('safesearch', 'strict');
  const r = await fetch(u.toString(), { headers: { accept: 'application/json', 'x-subscription-token': key } });
  if (!r.ok) throw new Error('upstream_' + r.status);
  const j = await r.json();
  return ((j.web && j.web.results) || []).map(x => ({ title: clean(x.title, 140), url: okUrl(x.url), snippet: clean(x.description, 260) }));
}

exports.handler = async (event) => {
  const stop = check('search', event, { methods: ['GET'], perHour: num(process.env.SEARCH_LIMIT_PER_HOUR, 20), perDay: num(process.env.SEARCH_DAILY_LIMIT, 30) });
  if (stop) return stop;
  const h = headers('public, max-age=3600');
  const p = event.queryStringParameters || {};
  const q = String(p.q || '').replace(/[^\w\s+&'.,?-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (q.length < 2) return { statusCode: 400, headers: h, body: '{"error":"no_query"}' };
  if (BLOCK_WORDS.test(q)) return { statusCode: 200, headers: h, body: '{"results":[],"blocked":true}' };
  const useBrave = String(process.env.SEARCH_PROVIDER || '').toLowerCase() === 'brave' && !!process.env.BRAVE_API_KEY;
  const tKey = process.env.TAVILY_API_KEY;
  if (!useBrave && !tKey) return { statusCode: 503, headers: h, body: '{"error":"not_configured"}' };
  const ck = q.toLowerCase();
  const c = cache.get(ck); if (c && Date.now() - c.t < 864e5) return { statusCode: 200, headers: h, body: c.b };
  try {
    const raw = useBrave ? await brave(q, process.env.BRAVE_API_KEY) : await tavily(q, tKey);
    const results = raw.filter(r => r.url && r.title && !blocked(r)).slice(0, 8);
    const b = JSON.stringify({ results });
    cache.set(ck, { t: Date.now(), b });
    if (cache.size > 500) cache.delete(cache.keys().next().value);
    return { statusCode: 200, headers: h, body: b };
  } catch (e) { return { statusCode: 502, headers: h, body: '{"error":"upstream"}' }; }
};
