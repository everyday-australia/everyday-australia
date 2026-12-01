// Netlify scheduled function: downloads partner product feeds once a day for the AusSteps price comparison.
// Prices come only from product feeds that partner stores share through affiliate networks (for example
// Commission Factory). Nothing is scraped from store websites.
import { getStore } from '@netlify/blobs';

export const store = () => getStore('prices');

// Halal only: leave out alcohol, gambling, interest-based credit and pork products.
export const HARAM = /\b(alcohol|beer|beers|wine|wines|spirits|vodka|whisky|whiskey|gin|rum|bourbon|tequila|liqueur|champagne|prosecco|cider|casino|betting|bet|gambling|lottery|lotto|pokies|loan|loans|credit card|afterpay|zip pay|pork|bacon|ham|salami|prosciutto|chorizo|pepperoni)\b/i;

export function parseCSV(text, max = 50000) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',' || ch === '\t' || ch === '|') {
      // the first line decides the separator; others are kept as text
      if (rows.sep === undefined) rows.sep = ch;
      if (ch === rows.sep) { row.push(cell); cell = ''; } else cell += ch;
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = ''; if (row.length > 1 || row[0]) rows.push(row); row = [];
      if (rows.length > max) break;
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  if (!rows.length) return [];
  const head = rows[0].map(h => h.toLowerCase().replace(/[\s_\-]/g, ''));
  return rows.slice(1).map(r => { const o = {}; head.forEach((h, i) => { o[h] = (r[i] || '').trim(); }); return o; });
}

const pick = (o, names) => { for (const n of names) if (o[n]) return o[n]; return ''; };
const num = x => { if (!x || !/[0-9]/.test(x)) return null; const v = parseFloat(String(x).replace(/[^0-9.]/g, '')); return isFinite(v) ? v : null; };
const norm = x => String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Turn one feed row into a compact offer. Same product across stores: barcode, then brand + model, then brand + name.
export function offer(o, storeName) {
  const name = pick(o, ['name', 'productname', 'title', 'producttitle']);
  const url = pick(o, ['deeplink', 'trackinglink', 'affiliatelink', 'trackingurl', 'url', 'link', 'producturl']);
  if (!name || !/^https:\/\//.test(url)) return null;
  const cat = pick(o, ['category', 'productcategory', 'merchantcategory', 'categoryname']);
  if (HARAM.test(name + ' ' + cat)) return null;
  const price = num(pick(o, ['saleprice', 'price', 'currentprice', 'priceaud']));
  if (price == null || price <= 0) return null;
  const wasRaw = num(pick(o, ['rrp', 'wasprice', 'originalprice', 'previousprice']));
  const img = pick(o, ['imageurl', 'image', 'imagelink', 'largeimage']);
  const brand = pick(o, ['brand', 'manufacturer']);
  const gtin = pick(o, ['gtin', 'ean', 'upc', 'barcode', 'gtin13', 'ean13']).replace(/\D/g, '');
  const mpn = norm(pick(o, ['mpn', 'model', 'modelnumber', 'manufacturerpartnumber']));
  const key = gtin.length >= 8 ? 'g' + gtin.replace(/^0+/, '') : (brand && mpn) ? 'm' + norm(brand) + '|' + mpn : 'n' + norm(brand + ' ' + name);
  const ship = pick(o, ['shippingcost', 'deliverycost', 'shipping', 'delivery']);
  const stock = pick(o, ['stock', 'instock', 'availability', 'stockstatus']);
  return {
    n: name.slice(0, 140), u: url, s: (pick(o, ['merchant', 'merchantname', 'advertiser', 'advertisername', 'storename']) || storeName).slice(0, 50),
    c: cat.slice(0, 60), p: price, w: wasRaw && wasRaw > price ? wasRaw : null, i: /^https:\/\//.test(img) ? img : '', k: key, b: brand.slice(0, 40),
    sh: ship ? (num(ship) ?? (/free/i.test(ship) ? 0 : null)) : null,
    st: stock ? (/^(y|yes|true|1|in ?stock|available)$/i.test(stock) ? 'In stock' : /out|^(n|no|false|0)$/i.test(stock) ? 'Out of stock' : '') : ''
  };
}

// PRICE_FEEDS (set by Habibur in Netlify): one feed per line, "Store name|https://feed-url". Feed URLs may hold his
// network key, so they live only in Netlify's environment, never in the site files.
export async function refresh() {
  const lines = String(process.env.PRICE_FEEDS || '').split(/\n|;/).map(s => s.trim()).filter(Boolean);
  const items = [], report = [];
  for (const line of lines.slice(0, 40)) {
    const [nm, url] = line.includes('|') ? line.split('|').map(s => s.trim()) : ['', line];
    if (!/^https:\/\//.test(url)) { report.push({ store: nm, ok: false, why: 'not an https link' }); continue; }
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'AusSteps price feed reader' } });
      if (!r.ok) { report.push({ store: nm, ok: false, why: 'HTTP ' + r.status }); continue; }
      const text = (await r.text()).slice(0, 25e6);
      let n = 0;
      for (const row of parseCSV(text)) { const o = offer(row, nm || 'Partner store'); if (o) { items.push(o); n++; } }
      report.push({ store: nm, ok: true, products: n });
    } catch (e) { report.push({ store: nm, ok: false, why: 'could not download' }); }
  }
  const data = { updated: new Date().toISOString(), items: items.slice(0, 60000), report };
  await store().setJSON('all', data);
  return { updated: data.updated, products: data.items.length, report };
}

// Runs once a day on Netlify. It can also be started from the Netlify dashboard (Functions, prices-refresh, Run now).
export default async () => {
  const out = await refresh();
  console.log('prices refresh', JSON.stringify(out));
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
};
export const config = { schedule: '17 15 * * *' }; // 15:17 UTC = about 2am in Sydney
