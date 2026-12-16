// Netlify scheduled function: downloads partner product feeds once a day for the Sleepy Possum price comparison.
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
// Matching rules: offers are grouped only when they are the same thing. A bundle, a refurbished or used item,
// another size, colour, storage or capacity never shares a group with the plain new item.
const COND = [[/\b(refurb(ished)?|renewed|remanufactured)\b/i, 'Refurbished'], [/\b(open ?box|ex[- ]?display|ex[- ]?demo|b[- ]?grade|seconds)\b/i, 'Open box'], [/\b(used|pre[- ]?owned|second[- ]?hand)\b/i, 'Used']];
export function condition(name, field) {
  const f = String(field || '');
  for (const [re, label] of COND) if (re.test(f) || re.test(name)) return label;
  return 'New';
}
export const isBundle = n => /\bbundle\b|\bcombo\b|\bvalue pack\b|\s\+\s|\bplus (a |an )?(free|bonus)\b|\bwith (a |an )?(free|bonus)\b|\bincl(udes|uding|\.)? (free|bonus)\b/i.test(n);
// tokens that make two items different products even when the names are close
export function variant(name) {
  const n = String(name).toLowerCase(), t = [];
  for (const m of n.matchAll(/\b(\d+(?:\.\d+)?)\s?(gb|tb)\b/g)) t.push(m[1] + m[2]);
  for (const m of n.matchAll(/\b(\d+(?:\.\d+)?)\s?(l|litre|litres|liter|ml|kg|g|w|mah)\b/g)) t.push(m[1] + m[2].replace(/litres?|liter/, 'l'));
  for (const m of n.matchAll(/\b(\d{2,3})\s?(?:"|inch|in\b|-inch)/g)) t.push(m[1] + 'in');
  for (const m of n.matchAll(/\b(?:gen(?:eration)?\s?(\d+)|(\d+)(?:st|nd|rd|th) gen(?:eration)?)\b/g)) t.push('gen' + (m[1] || m[2]));
  for (const m of n.matchAll(/\b(\d+)\s?(?:pack|pk|piece|pcs?)\b|\bpack of (\d+)\b/g)) t.push('x' + (m[1] || m[2]));
  return [...new Set(t)].sort().join(' ');
}

export function offer(o, storeName) {
  const name = pick(o, ['name', 'productname', 'title', 'producttitle']);
  const url = pick(o, ['deeplink', 'trackinglink', 'affiliatelink', 'trackingurl', 'url', 'link', 'producturl']);
  if (!name || !/^https:\/\//.test(url)) return null;
  const cat = pick(o, ['category', 'productcategory', 'merchantcategory', 'categoryname']);
  if (HARAM.test(name + ' ' + cat)) return null;
  const price = num(pick(o, ['saleprice', 'price', 'currentprice', 'priceaud']));
  if (price == null || price <= 0) return null;
  // The feed's RRP or "was" price is kept for reference only. The page never shows a discount from it:
  // discounts come only from prices Sleepy Possum recorded itself (ACCC: a "was" price must be genuine).
  const wasRaw = num(pick(o, ['rrp', 'wasprice', 'originalprice', 'previousprice']));
  const img = pick(o, ['imageurl', 'image', 'imagelink', 'largeimage']);
  const brand = pick(o, ['brand', 'manufacturer']);
  const gtin = pick(o, ['gtin', 'ean', 'upc', 'barcode', 'gtin13', 'ean13']).replace(/\D/g, '');
  const mpnRaw = pick(o, ['mpn', 'model', 'modelnumber', 'manufacturerpartnumber']);
  const mpn = norm(mpnRaw).replace(/ /g, '');
  const size = norm(pick(o, ['size', 'productsize']));
  const colour = norm(pick(o, ['colour', 'color', 'productcolour', 'productcolor']));
  const cond = condition(name, pick(o, ['condition', 'itemcondition', 'productcondition']));
  const bundle = isBundle(name);
  // extra parts added to the key so different things never match
  const extra = [cond !== 'New' ? norm(cond) : '', bundle ? 'bundle' : '', size ? 'size ' + size : '', colour ? 'col ' + colour : ''];
  let key;
  if (gtin.length >= 8) key = 'g' + gtin.replace(/^0+/, '') + (cond !== 'New' ? '|' + norm(cond) : '') + (bundle ? '|bundle' : '');
  else if (brand && mpn) key = 'm' + norm(brand) + '|' + mpn + '|' + variant(name) + '|' + extra.filter(Boolean).join('|');
  else key = 'n' + norm(brand + ' ' + name) + '|' + extra.filter(x => x && !norm(name).includes(x.replace(/^(size|col) /, ''))).join('|');
  key = key.replace(/\|+$/, '');
  const ship = pick(o, ['shippingcost', 'deliverycost', 'shipping', 'delivery']);
  const stock = pick(o, ['stock', 'instock', 'availability', 'stockstatus']);
  return {
    n: name.slice(0, 140), u: url, s: (pick(o, ['merchant', 'merchantname', 'advertiser', 'advertisername', 'storename']) || storeName).slice(0, 50),
    c: cat.slice(0, 60), p: price, w: wasRaw && wasRaw > price ? wasRaw : null, i: /^https:\/\//.test(img) ? img : '', k: key, b: brand.slice(0, 40),
    m: mpnRaw.slice(0, 40), cd: cond, bu: bundle || undefined, sz: size.slice(0, 20) || undefined, co: colour.slice(0, 20) || undefined,
    sh: ship ? (num(ship) ?? (/free/i.test(ship) ? 0 : null)) : null,
    st: stock ? (/^(y|yes|true|1|in ?stock|available)$/i.test(stock) ? 'In stock' : /out|^(n|no|false|0)$/i.test(stock) ? 'Out of stock' : '') : ''
  };
}

// PRICE_FEEDS (set by the Sleepy Possum team in Netlify): one feed per line, "Store name|https://feed-url". Feed URLs may hold our
// network key, so they live only in Netlify's environment, never in the site files.
export async function refresh() {
  const lines = String(process.env.PRICE_FEEDS || '').split(/\n|;/).map(s => s.trim()).filter(Boolean);
  const items = [], report = [];
  for (const line of lines.slice(0, 40)) {
    const [nm, url] = line.includes('|') ? line.split('|').map(s => s.trim()) : ['', line];
    if (!/^https:\/\//.test(url)) { report.push({ store: nm, ok: false, why: 'not an https link' }); continue; }
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Sleepy Possum price feed reader' } });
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
