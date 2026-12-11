/* Send money overseas: pick a country, see its currency, the services to check, and anything to know first.
   Country and currency names are general reference facts. We do not claim which service covers which country:
   each service's own site says straight away whether it sends there. */
(function(){
  var box = document.getElementById('smc'); if (!box) return;
  var R = {
    'South Asia': 'Afghanistan|AFN|Afghani;Bangladesh|BDT|Taka;Bhutan|BTN|Ngultrum;India|INR|Indian rupee;Maldives|MVR|Rufiyaa;Nepal|NPR|Nepalese rupee;Pakistan|PKR|Pakistani rupee;Sri Lanka|LKR|Sri Lankan rupee',
    'East and South-East Asia': 'Brunei|BND|Brunei dollar;Cambodia|KHR|Riel;China|CNY|Yuan (renminbi);Hong Kong|HKD|Hong Kong dollar;Indonesia|IDR|Rupiah;Japan|JPY|Yen;Laos|LAK|Kip;Macau|MOP|Pataca;Malaysia|MYR|Ringgit;Mongolia|MNT|Tugrik;Myanmar|MMK|Kyat;North Korea|KPW|North Korean won;Philippines|PHP|Philippine peso;Singapore|SGD|Singapore dollar;South Korea|KRW|South Korean won;Taiwan|TWD|New Taiwan dollar;Thailand|THB|Baht;Timor-Leste|USD|US dollar;Vietnam|VND|Dong',
    'Pacific': 'Cook Islands|NZD|New Zealand dollar;Fiji|FJD|Fijian dollar;Kiribati|AUD|Australian dollar;Marshall Islands|USD|US dollar;Micronesia|USD|US dollar;Nauru|AUD|Australian dollar;New Caledonia|XPF|CFP franc;New Zealand|NZD|New Zealand dollar;Niue|NZD|New Zealand dollar;Palau|USD|US dollar;Papua New Guinea|PGK|Kina;Samoa|WST|Tala;Solomon Islands|SBD|Solomon Islands dollar;Tonga|TOP|Paʻanga;Tuvalu|AUD|Australian dollar;Vanuatu|VUV|Vatu',
    'Middle East': 'Bahrain|BHD|Bahraini dinar;Iran|IRR|Iranian rial;Iraq|IQD|Iraqi dinar;Israel|ILS|Shekel;Jordan|JOD|Jordanian dinar;Kuwait|KWD|Kuwaiti dinar;Lebanon|LBP|Lebanese pound;Oman|OMR|Omani rial;Palestine|ILS|Shekel (also Jordanian dinar and US dollar);Qatar|QAR|Qatari riyal;Saudi Arabia|SAR|Saudi riyal;Syria|SYP|Syrian pound;Turkey|TRY|Turkish lira;United Arab Emirates|AED|Dirham;Yemen|YER|Yemeni rial',
    'Central Asia and Caucasus': 'Armenia|AMD|Dram;Azerbaijan|AZN|Manat;Georgia|GEL|Lari;Kazakhstan|KZT|Tenge;Kyrgyzstan|KGS|Som;Tajikistan|TJS|Somoni;Turkmenistan|TMT|Manat;Uzbekistan|UZS|Sum',
    'Africa': 'Algeria|DZD|Algerian dinar;Angola|AOA|Kwanza;Benin|XOF|West African CFA franc;Botswana|BWP|Pula;Burkina Faso|XOF|West African CFA franc;Burundi|BIF|Burundian franc;Cabo Verde|CVE|Escudo;Cameroon|XAF|Central African CFA franc;Central African Republic|XAF|Central African CFA franc;Chad|XAF|Central African CFA franc;Comoros|KMF|Comorian franc;Congo (Democratic Republic)|CDF|Congolese franc;Congo (Republic)|XAF|Central African CFA franc;Côte d’Ivoire|XOF|West African CFA franc;Djibouti|DJF|Djiboutian franc;Egypt|EGP|Egyptian pound;Equatorial Guinea|XAF|Central African CFA franc;Eritrea|ERN|Nakfa;Eswatini|SZL|Lilangeni;Ethiopia|ETB|Birr;Gabon|XAF|Central African CFA franc;Gambia|GMD|Dalasi;Ghana|GHS|Cedi;Guinea|GNF|Guinean franc;Guinea-Bissau|XOF|West African CFA franc;Kenya|KES|Kenyan shilling;Lesotho|LSL|Loti;Liberia|LRD|Liberian dollar;Libya|LYD|Libyan dinar;Madagascar|MGA|Ariary;Malawi|MWK|Malawian kwacha;Mali|XOF|West African CFA franc;Mauritania|MRU|Ouguiya;Mauritius|MUR|Mauritian rupee;Morocco|MAD|Moroccan dirham;Mozambique|MZN|Metical;Namibia|NAD|Namibian dollar;Niger|XOF|West African CFA franc;Nigeria|NGN|Naira;Rwanda|RWF|Rwandan franc;São Tomé and Príncipe|STN|Dobra;Senegal|XOF|West African CFA franc;Seychelles|SCR|Seychellois rupee;Sierra Leone|SLE|Leone;Somalia|SOS|Somali shilling;South Africa|ZAR|Rand;South Sudan|SSP|South Sudanese pound;Sudan|SDG|Sudanese pound;Tanzania|TZS|Tanzanian shilling;Togo|XOF|West African CFA franc;Tunisia|TND|Tunisian dinar;Uganda|UGX|Ugandan shilling;Zambia|ZMW|Zambian kwacha;Zimbabwe|ZWG|Zimbabwe Gold (US dollar also widely used)',
    'Europe': 'Albania|ALL|Lek;Andorra|EUR|Euro;Austria|EUR|Euro;Belarus|BYN|Belarusian rouble;Belgium|EUR|Euro;Bosnia and Herzegovina|BAM|Convertible mark;Bulgaria|EUR|Euro (since 1 January 2026);Croatia|EUR|Euro;Cyprus|EUR|Euro;Czechia|CZK|Koruna;Denmark|DKK|Danish krone;Estonia|EUR|Euro;Finland|EUR|Euro;France|EUR|Euro;Germany|EUR|Euro;Greece|EUR|Euro;Hungary|HUF|Forint;Iceland|ISK|Icelandic króna;Ireland|EUR|Euro;Italy|EUR|Euro;Kosovo|EUR|Euro;Latvia|EUR|Euro;Liechtenstein|CHF|Swiss franc;Lithuania|EUR|Euro;Luxembourg|EUR|Euro;Malta|EUR|Euro;Moldova|MDL|Leu;Monaco|EUR|Euro;Montenegro|EUR|Euro;Netherlands|EUR|Euro;North Macedonia|MKD|Denar;Norway|NOK|Norwegian krone;Poland|PLN|Zloty;Portugal|EUR|Euro;Romania|RON|Leu;Russia|RUB|Rouble;San Marino|EUR|Euro;Serbia|RSD|Serbian dinar;Slovakia|EUR|Euro;Slovenia|EUR|Euro;Spain|EUR|Euro;Sweden|SEK|Swedish krona;Switzerland|CHF|Swiss franc;Ukraine|UAH|Hryvnia;United Kingdom|GBP|Pound sterling;Vatican City|EUR|Euro',
    'North America and Caribbean': 'Antigua and Barbuda|XCD|East Caribbean dollar;Bahamas|BSD|Bahamian dollar;Barbados|BBD|Barbadian dollar;Belize|BZD|Belize dollar;Canada|CAD|Canadian dollar;Costa Rica|CRC|Colón;Cuba|CUP|Cuban peso;Dominica|XCD|East Caribbean dollar;Dominican Republic|DOP|Dominican peso;El Salvador|USD|US dollar;Grenada|XCD|East Caribbean dollar;Guatemala|GTQ|Quetzal;Haiti|HTG|Gourde;Honduras|HNL|Lempira;Jamaica|JMD|Jamaican dollar;Mexico|MXN|Mexican peso;Nicaragua|NIO|Córdoba;Panama|USD|US dollar (and balboa);Saint Kitts and Nevis|XCD|East Caribbean dollar;Saint Lucia|XCD|East Caribbean dollar;Saint Vincent and the Grenadines|XCD|East Caribbean dollar;Trinidad and Tobago|TTD|Trinidad and Tobago dollar;United States|USD|US dollar',
    'South America': 'Argentina|ARS|Argentine peso;Bolivia|BOB|Boliviano;Brazil|BRL|Real;Chile|CLP|Chilean peso;Colombia|COP|Colombian peso;Ecuador|USD|US dollar;Guyana|GYD|Guyanese dollar;Paraguay|PYG|Guaraní;Peru|PEN|Sol;Suriname|SRD|Surinamese dollar;Uruguay|UYU|Uruguayan peso;Venezuela|VES|Bolívar'
  };
  var POP = ['India','China','Philippines','Vietnam','Nepal','Bangladesh','Pakistan','Sri Lanka','Indonesia','Thailand','United Kingdom','New Zealand','Lebanon','Fiji','Malaysia','South Korea'];
  var WALLET = {
    'Bangladesh': [['bKash','https://www.bkash.com/'],['Nagad','https://nagad.com.bd/']],
    'Pakistan': [['Easypaisa','https://easypaisa.com.pk/'],['JazzCash','https://www.jazzcash.com.pk/']],
    'Philippines': [['GCash','https://www.gcash.com/'],['Maya','https://www.maya.ph/']],
    'Kenya': [['M-PESA (Safaricom)','https://www.safaricom.co.ke/']],
    'India': [['UPI (NPCI)','https://www.npci.org.in/']]
  };
  var SANC = {'North Korea':1,'Iran':1,'Syria':1,'Russia':1,'Myanmar':1,'Afghanistan':1,'Libya':1,'Sudan':1,'South Sudan':1,'Yemen':1,'Zimbabwe':1,'Central African Republic':1,'Congo (Democratic Republic)':1};
  var SVC = [
    ['Wise','https://wise.com/au/','Bank account to bank account'],
    ['Remitly','https://www.remitly.com/au/en','Bank, mobile wallet or cash pick-up'],
    ['WorldRemit','https://www.worldremit.com/en-au','Bank, mobile wallet or cash pick-up'],
    ['Western Union','https://www.westernunion.com/au/en/home.html','Cash pick-up in most countries'],
    ['MoneyGram','https://www.moneygram.com/au/en','Cash pick-up in most countries'],
    ['Instarem','https://www.instarem.com/en-au/','Bank account to bank account'],
    ['OFX','https://www.ofx.com/en-au/','Larger amounts to a bank account'],
    ['Xe','https://www.xe.com/en-au/send-money/','Bank account to bank account']
  ];
  var OK = {"Western Union": "Afghanistan|Albania|Andorra|Angola|Antigua and Barbuda|Argentina|Austria|Azerbaijan|Bahamas|Bahrain|Bangladesh|Barbados|Belgium|Belize|Benin|Bhutan|Bolivia|Bosnia and Herzegovina|Botswana|Brazil|Brunei|Bulgaria|Burkina Faso|Burundi|Cabo Verde|Cambodia|Cameroon|Canada|Central African Republic|Chad|Chile|China|Colombia|Comoros|Congo (Democratic Republic)|Congo (Republic)|Cook Islands|Costa Rica|Croatia|Cyprus|Czechia|C\u00f4te d\u2019Ivoire|Denmark|Djibouti|Dominica|Dominican Republic|Ecuador|Egypt|El Salvador|Equatorial Guinea|Eritrea|Estonia|Ethiopia|Finland|France|Gabon|Gambia|Georgia|Germany|Ghana|Greece|Grenada|Guatemala|Guinea|Guinea-Bissau|Guyana|Haiti|Honduras|Hong Kong|Hungary|Iceland|Indonesia|Iraq|Ireland|Israel|Italy|Jamaica|Japan|Jordan|Kazakhstan|Kenya|Kosovo|Kuwait|Kyrgyzstan|Laos|Latvia|Lebanon|Lesotho|Liberia|Liechtenstein|Lithuania|Luxembourg|Macau|Madagascar|Malawi|Malaysia|Maldives|Mali|Malta|Marshall Islands|Mauritania|Mauritius|Mexico|Micronesia|Moldova|Mongolia|Montenegro|Morocco|Mozambique|Myanmar|Namibia|Nauru|Nepal|Netherlands|New Zealand|Nicaragua|Niger|Nigeria|Niue|North Macedonia|Norway|Oman|Palau|Palestine|Panama|Papua New Guinea|Paraguay|Peru|Poland|Portugal|Qatar|Romania|Rwanda|Saint Kitts and Nevis|Saint Lucia|Saint Vincent and the Grenadines|Samoa|Saudi Arabia|Senegal|Serbia|Seychelles|Sierra Leone|Singapore|Slovakia|Slovenia|Solomon Islands|South Africa|South Korea|South Sudan|Spain|Sri Lanka|Sudan|Suriname|Sweden|Switzerland|S\u00e3o Tom\u00e9 and Pr\u00edncipe|Taiwan|Tajikistan|Tanzania|Timor-Leste|Togo|Tonga|Trinidad and Tobago|Tunisia|Turkey|Turkmenistan|Tuvalu|Uganda|Ukraine|United Arab Emirates|United Kingdom|United States|Uruguay|Uzbekistan|Vanuatu|Venezuela|Vietnam|Yemen|Zambia|Zimbabwe", "Remitly": "Albania|Algeria|Andorra|Angola|Antigua and Barbuda|Argentina|Armenia|Austria|Azerbaijan|Bahamas|Bahrain|Bangladesh|Barbados|Belgium|Belize|Benin|Bhutan|Bolivia|Bosnia and Herzegovina|Botswana|Brazil|Brunei|Bulgaria|Burkina Faso|Burundi|Cabo Verde|Cambodia|Cameroon|Canada|Chile|China|Colombia|Comoros|Congo (Democratic Republic)|Congo (Republic)|Costa Rica|Croatia|Cyprus|Czechia|C\u00f4te d\u2019Ivoire|Denmark|Djibouti|Dominica|Dominican Republic|Ecuador|Egypt|El Salvador|Equatorial Guinea|Eritrea|Estonia|Eswatini|Ethiopia|Fiji|Finland|France|Gabon|Gambia|Georgia|Germany|Ghana|Greece|Guatemala|Guinea|Guinea-Bissau|Guyana|Haiti|Honduras|Hong Kong|Hungary|Iceland|India|Indonesia|Ireland|Israel|Italy|Jamaica|Japan|Jordan|Kazakhstan|Kenya|Kiribati|Kosovo|Kuwait|Kyrgyzstan|Laos|Latvia|Lebanon|Lesotho|Liberia|Liechtenstein|Lithuania|Luxembourg|Madagascar|Malawi|Malaysia|Maldives|Mali|Malta|Mauritania|Mauritius|Mexico|Moldova|Monaco|Mongolia|Montenegro|Morocco|Mozambique|Myanmar|Namibia|Nepal|Netherlands|New Zealand|Nicaragua|Niger|Nigeria|North Macedonia|Norway|Oman|Pakistan|Panama|Papua New Guinea|Paraguay|Peru|Philippines|Poland|Portugal|Qatar|Romania|Rwanda|Saint Kitts and Nevis|Saint Lucia|Samoa|San Marino|Saudi Arabia|Senegal|Serbia|Seychelles|Sierra Leone|Singapore|Slovakia|Slovenia|Solomon Islands|Somalia|South Africa|South Korea|Spain|Sri Lanka|Suriname|Sweden|Switzerland|Tajikistan|Tanzania|Thailand|Timor-Leste|Togo|Tonga|Trinidad and Tobago|Tunisia|Turkey|Turkmenistan|Uganda|Ukraine|United Arab Emirates|United Kingdom|United States|Uruguay|Uzbekistan|Vanuatu|Venezuela|Vietnam|Zambia|Zimbabwe", "Wise": "Argentina|Bangladesh|Brazil|Bulgaria|Canada|Chile|China|Colombia|Costa Rica|Czechia|Denmark|Egypt|Georgia|Ghana|Hong Kong|Hungary|India|Indonesia|Kenya|Liechtenstein|Malaysia|Mexico|Morocco|Nepal|New Zealand|Nigeria|Norway|Pakistan|Philippines|Poland|Romania|Singapore|South Africa|South Korea|Sri Lanka|Sweden|Switzerland|Tanzania|Thailand|Turkey|Uganda|Ukraine|United Arab Emirates|United Kingdom|United States|Uruguay|Vietnam|Zambia"};
  var OKD = '11 December 2026';
  var all = [], by = {};
  Object.keys(R).forEach(function(reg){ R[reg].split(';').forEach(function(s){ var p = s.split('|'); var c = {n: p[0], c: p[1], cn: p[2], r: reg}; all.push(c); by[p[0]] = c; }); });
  function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ext(a){ a.target = '_blank'; a.rel = 'noopener'; return a; }
  var search = el('input', 'smc-q'); search.type = 'search'; search.placeholder = 'Type a country, for example Nepal'; search.setAttribute('aria-label', 'Type the country you are sending to'); search.autocomplete = 'off';
  var hits = el('div', 'smc-hits'); hits.hidden = true;
  var pop = el('div', 'chips smc-pop');
  var out = el('div', 'smc-out'); out.setAttribute('aria-live', 'polite'); out.hidden = true;
  var regs = el('div', 'smc-regs');
  function btn(c){ var b = el('button', 'chip', c.n); b.type = 'button'; b.addEventListener('click', function(){ pick(c, true); }); return b; }
  POP.forEach(function(n){ if (by[n]) pop.appendChild(btn(by[n])); });
  Object.keys(R).forEach(function(reg){
    var d = el('details', 'smc-reg'), s = el('summary', '', reg + ' (' + R[reg].split(';').length + ')'), w = el('div', 'chips');
    all.filter(function(c){ return c.r === reg; }).forEach(function(c){ w.appendChild(btn(c)); });
    d.appendChild(s); d.appendChild(w); regs.appendChild(d);
  });
  var RATES = null, RWAIT = null;
  function getRates(){
    if (RATES) return Promise.resolve(RATES);
    try { var s = JSON.parse(localStorage.getItem('ea_fx') || 'null'); if (s && s.rates && Date.now() - s.got < (s.hourly ? 900e3 : 3 * 3600e3)) { RATES = s; return Promise.resolve(s); } } catch (e) {}
    if (!RWAIT) { RWAIT = fetch('/.netlify/functions/rates').then(function(r){ if (!r.ok) throw 0; return r.json(); }).then(function(j){ if (!j || !j.rates) throw 0; j.got = Date.now(); RATES = j; try { localStorage.setItem('ea_fx', JSON.stringify(j)); } catch (e) {} return j; }); RWAIT.catch(function(){ RWAIT = null; }); }
    return RWAIT;
  }
  function rateBox(out, c){
    var box = el('div', 'smc-fx'); box.appendChild(el('h4', '', 'Today\'s exchange rate'));
    var lab = el('label', '', 'You send (Australian dollars) '); var inp = el('input'); inp.type = 'number'; inp.min = '1'; inp.max = '100000'; inp.step = '1'; inp.value = '500'; inp.inputMode = 'decimal'; inp.id = 'smc-amt'; lab.htmlFor = 'smc-amt';
    var row = el('p', 'smc-fxrow'); row.appendChild(lab); row.appendChild(inp); box.appendChild(row);
    var res = el('p', 'smc-fxres', 'Loading today\'s rate…'); res.setAttribute('aria-live', 'polite'); box.appendChild(res);
    var note = el('p', 'mut'); box.appendChild(note);
    out.appendChild(box);
    function fmt(n){ var d = n >= 100 ? 0 : n >= 1 ? 2 : 4; try { return n.toLocaleString('en-AU', {minimumFractionDigits: d, maximumFractionDigits: d}); } catch (e) { return n.toFixed(d); } }
    getRates().then(function(j){
      var r = j.rates[c.c];
      if (!r) { res.textContent = 'We do not have a daily rate for the ' + c.cn + '. Check the rate on each service\'s own site.'; return; }
      function draw(){ var a = Math.min(100000, Math.max(0, parseFloat(inp.value) || 0)); res.textContent = ''; res.appendChild(el('b', '', fmt(a) + ' AUD is about ' + fmt(a * r) + ' ' + c.c)); res.appendChild(document.createTextNode(' at the mid-market rate (1 AUD = ' + fmt(r) + ' ' + c.c + ').')); }
      var cmp = null;
      if (OK.Wise && ('|' + OK.Wise + '|').indexOf('|' + c.n + '|') > -1) {
        var cpw = el('p', 'smc-cmp'); cmp = ext(el('a', 'smc-rate', 'Compare companies side by side for this amount')); cmp.setAttribute('data-keep', '1'); cpw.appendChild(cmp);
        cpw.appendChild(el('span', 'mut', ' Opens a live comparison table run by Wise, which is one of the companies in it. It does not list every company.'));
        box.insertBefore(cpw, note);
      }
      function link(){ if (cmp) cmp.href = 'https://wise.com/au/compare/?sourceCurrency=AUD&targetCurrency=' + c.c + '&sendAmount=' + Math.round(Math.min(100000, Math.max(1, parseFloat(inp.value) || 500))); }
      inp.addEventListener('input', function(){ draw(); link(); }); draw(); link();
      var when = ''; try { if (j.updated) when = new Date(j.updated).toLocaleString('en-AU', j.hourly ? {day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit'} : {day: 'numeric', month: 'long', year: 'numeric'}); } catch (e) {}
      note.appendChild(document.createTextNode('This is the mid-market rate, updated ' + (j.hourly ? 'every hour' : 'once a day') + (when ? ' (last update ' + when + ')' : '') + '. It is not any service\'s own rate, and no service gives exactly this. Tap a service below to see its own live rate and fee: the closer to this number after fees, the better the deal. '));
      if (!j.hourly) { var a = ext(el('a', '', 'Rates By Exchange Rate API')); a.href = 'https://www.exchangerate-api.com'; note.appendChild(a); }
    }).catch(function(){ res.textContent = 'We could not load today\'s rate. Check the rate on each service\'s own site.'; });
  }
  function pick(c, scroll){
    out.textContent = ''; out.hidden = false; hits.hidden = true; search.value = c.n;
    out.appendChild(el('h3', '', 'Sending to ' + c.n));
    var p = el('p'); p.appendChild(el('b', '', 'Currency there: ')); p.appendChild(document.createTextNode(c.cn + ' (' + c.c + ')')); out.appendChild(p);
    if (c.c !== 'AUD') rateBox(out, c);
    if (c.c === 'AUD') out.appendChild(el('p', 'mut', c.n + ' uses the Australian dollar, so there is no currency exchange, but a transfer fee can still apply.'));
    if (SANC[c.n]) {
      var w = el('p', 'smc-warn'); w.appendChild(el('b', '', 'Check first: '));
      w.appendChild(document.createTextNode('Australia has sanctions that cover some people, organisations or activities linked to ' + c.n + '. Many services limit transfers or do not send there at all. '));
      var a = ext(el('a', '', 'Read the Australian Government sanctions page')); a.href = 'https://www.dfat.gov.au/international-relations/security/sanctions'; w.appendChild(a); out.appendChild(w);
    }
    var yes = SVC.filter(function(s){ return OK[s[0]] && ('|' + OK[s[0]] + '|').indexOf('|' + c.n + '|') > -1; });
    var rest = SVC.filter(function(s){ return yes.indexOf(s) < 0; });
    var slug = /^[A-Za-z ]+$/.test(c.n) ? c.n.toLowerCase().replace(/ /g, '-') : '';
    var DEEP = {'Wise': 'https://wise.com/au/send-money/send-money-to-*', 'Remitly': 'https://www.remitly.com/au/en/*', 'Western Union': 'https://www.westernunion.com/au/en/send-money-to-*.html'};
    function list(arr, deep){ var ul = el('ul', 'smc-svc'); arr.forEach(function(s){ var li = el('li'), d = deep && slug && DEEP[s[0]] ? DEEP[s[0]].replace('*', slug) : '';
      var a = ext(el('a', d ? 'smc-rate' : '', d ? 'See ' + s[0] + '\'s rate and fee for ' + c.n + ' today' : s[0])); a.href = d || s[1]; if (d) a.setAttribute('data-deep', '1'); li.appendChild(a); li.appendChild(el('span', 'mut', ' ' + s[2]));
      if (d) { li.appendChild(document.createTextNode(' ')); var h = ext(el('a', 'smc-home', s[0] + ' home page')); h.href = s[1]; li.appendChild(h); }
      ul.appendChild(li); }); return ul; }
    if (yes.length) {
      out.appendChild(el('h4', '', 'Listed for ' + c.n));
      out.appendChild(el('p', 'mut', 'These services name ' + c.n + ' on their own list of countries. We checked Western Union and Remitly on ' + OKD + ', and Wise from a copy of its list dated 18 September 2026. Lists change, so confirm on their site before you send.'));
      out.appendChild(list(yes, true));
    }
    out.appendChild(el('h4', '', yes.length ? 'Other services to check' : 'Services to check for ' + c.n));
    out.appendChild(el('p', 'mut', (yes.length ? 'We have not confirmed these for ' + c.n + '. ' : 'We could not confirm any service for ' + c.n + ' from a published list. ') + 'Open each one and choose ' + c.n + ': it shows straight away if it sends there, the rate, the fee and how the money arrives. A to Z by type, not ranked.'));
    out.appendChild(list(rest));
    if (WALLET[c.n]) {
      out.appendChild(el('h4', '', 'Mobile wallets used in ' + c.n));
      var wp = el('p'); WALLET[c.n].forEach(function(x, i){ if (i) wp.appendChild(document.createTextNode(', ')); var a = ext(el('a', '', x[0])); a.href = x[1]; wp.appendChild(a); });
      wp.appendChild(document.createTextNode('. Ask your family which one they use, then pick a service that pays into it.')); out.appendChild(wp);
    }
    var cp = el('p'); var ca = ext(el('a', 'btn', 'Compare prices (World Bank)')); ca.href = 'https://remittanceprices.worldbank.org/'; cp.appendChild(ca);
    cp.appendChild(el('span', 'mut', ' Free and independent. It covers the busiest routes from Australia, not every country.')); out.appendChild(cp);
    try { var W = window.EA_AFF && window.EA_AFF.wise; if (W && /^https:\/\//.test(W)) [].forEach.call(out.querySelectorAll('a[href^="https://wise.com"]:not([data-keep])'), function(a){ a.href = W; a.rel = 'sponsored nofollow noopener'; }); } catch (e) {}
    try { history.replaceState(null, '', '#to=' + encodeURIComponent(c.n)); } catch (e) {}
    if (scroll) out.scrollIntoView({block: 'start', behavior: 'smooth'});
  }
  function norm(s){ return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, ''); }
  var ALIAS = {'uk':'United Kingdom','england':'United Kingdom','scotland':'United Kingdom','wales':'United Kingdom','britain':'United Kingdom','usa':'United States','america':'United States','uae':'United Arab Emirates','dubai':'United Arab Emirates','korea':'South Korea','burma':'Myanmar','ivory coast':'Côte d’Ivoire','drc':'Congo (Democratic Republic)','png':'Papua New Guinea','nz':'New Zealand','holland':'Netherlands','czech republic':'Czechia','east timor':'Timor-Leste','swaziland':'Eswatini','cape verde':'Cabo Verde','turkiye':'Turkey','gaza':'Palestine','west bank':'Palestine'};
  search.addEventListener('input', function(){
    var q = norm(search.value.trim()); hits.textContent = '';
    if (!q) { hits.hidden = true; return; }
    var found = all.filter(function(c){ return norm(c.n).indexOf(q) > -1 || norm(c.c) === q; });
    Object.keys(ALIAS).forEach(function(k){ if (k.indexOf(q) === 0 && found.indexOf(by[ALIAS[k]]) < 0) found.unshift(by[ALIAS[k]]); });
    found.slice(0, 12).forEach(function(c){ hits.appendChild(btn(c)); });
    if (!found.length) hits.appendChild(el('p', 'mut', 'No country found with that name. Check the spelling, or open a region below.'));
    hits.hidden = false;
  });
  var l1 = el('p', 'smc-l'); l1.appendChild(el('b', '', 'Popular from Australia'));
  var l2 = el('p', 'smc-l'); l2.appendChild(el('b', '', 'All ' + all.length + ' countries and territories, by region'));
  box.appendChild(search); box.appendChild(hits); box.appendChild(out); box.appendChild(l1); box.appendChild(pop); box.appendChild(l2); box.appendChild(regs);
  var m = /#to=([^&]+)/.exec(location.hash); if (m) { var c0 = by[decodeURIComponent(m[1])]; if (c0) pick(c0, false); }
})();
