/* Professional theme: on for everyone. ?pro=0 shows the old look on this device, ?pro=1 brings the new one back. */
(function(){var h=document.documentElement;try{var q=location.search.match(/[?&]pro=([01])/);if(q){if(q[1]==='0')localStorage.setItem('ea_pro','0');else localStorage.removeItem('ea_pro');}if(localStorage.getItem('ea_pro')==='0'){h.classList.remove('pro');return;}}catch(e){}h.classList.add('pro');})();
/* Which Australian state a text is about, compared with the state the reader picked: 1 = theirs, -1 = another state, 0 = none */
window.EA_stateFit = function (text, url) {
  var st = ''; try { st = (localStorage.getItem('ea_state') || '').toLowerCase(); } catch (e) {}
  if (!st) return 0;
  var t = ' ' + String(text || '') + ' ' + String(url || '').replace(/[-_.\/]/g, ' ') + ' ';
  var P = {nsw: /\b(NSW|nsw|New South Wales)\b/, vic: /\b(VIC|Vic|vic|Victoria|Victorian|victoria)\b/, qld: /\b(QLD|Qld|qld|Queensland|queensland)\b/, wa: /\b(WA|Western Australia|western australia)\b/,
           sa: /\b(SA|South Australia|south australia)\b/, tas: /\b(TAS|Tas|tas|Tasmania|tasmania)\b/, act: /\b(ACT|Canberra|canberra|Australian Capital Territory)\b/, nt: /\b(NT|Northern Territory|northern territory)\b/};
  if (P[st] && P[st].test(t)) return 1;
  for (var k in P) if (k !== st && P[k].test(t)) return -1;
  return 0;
};
{
const cats = [
  {id:'home', name:'Home services'}, {id:'energy', name:'Energy and solar'},
  {id:'car', name:'Car and EV'}, {id:'diy', name:'Building and DIY'}, {id:'life', name:'Personal life'}
];
const f = (v, d = 0) => isFinite(v) ? v.toLocaleString('en-AU', {maximumFractionDigits: d, minimumFractionDigits: d}) : '-';
const money = v => isFinite(v) ? '$' + f(v, v < 100 ? 2 : 0) : '-';
const N = (id, label, unit, val, step = 'any') => ({id, label, unit, val, step});
const S = (id, label, opts, val) => ({id, label, opts, val});
const D = (id, label, val) => ({id, label, date: true, val});

const tools = [
 // ---------- home services ----------
 {id:'aircon', cat:'home', t:'Air conditioner size', b:'Rough cooling capacity for one room',
  i:[N('a','Room floor area','m²',25), S('k','How hard is the room to cool?',[['0.10','Easy: insulated, shaded'],['0.125','Average'],['0.15','Hard: west sun, poor insulation']],'0.125'), N('h','Ceiling height','m',2.4,0.1)],
  o:v=>{const kw=v.a*v.k*(v.h/2.4);return{big:f(kw,1)+' kW',rows:[['Suggested range',f(kw*0.9,1)+' to '+f(kw*1.1,1)+' kW']],note:'Rule-of-thumb only. Ask an installer for a proper heat load calculation before buying.'}}},
 {id:'vent', cat:'home', t:'Room ventilation', b:'Fresh air needed from air changes per hour',
  i:[N('l','Length','m',4),N('w','Width','m',3),N('h','Height','m',2.4,0.1),N('ach','Air changes per hour','ACH',6,0.5)],
  o:v=>{const vol=v.l*v.w*v.h,ls=vol*v.ach/3.6;return{big:f(ls,1)+' L/s',rows:[['Room volume',f(vol,1)+' m³'],['Same in m³/h',f(ls*3.6)],['Same in CFM',f(ls*2.11888)]],note:'Required rates for kitchens, bathrooms and toilets are set by the NCC and AS 1668.2. Check the rate for your room.'}}},
 {id:'hwsize', cat:'home', t:'Hot water tank size', b:'Storage for your household',
  i:[N('p','People in the house','',4,1),N('lp','Hot water per person per day','L',50)],
  o:v=>{const day=v.p*v.lp;return{big:f(day)+' L/day',rows:[['Tank holding a full day (off-peak electric)',f(Math.ceil(day/25)*25)+' L or more']],note:'Per-person use varies a lot, so compare with the retailer\'s sizing guide. Heat pumps and gas tanks can be smaller; instantaneous heaters are sized by flow rate.'}}},
 {id:'hwcost', cat:'home', t:'Hot water running cost', b:'Energy to heat water',
  i:[N('l','Hot water used per day','L',200),N('dt','Temperature rise','°C',45),S('type','Heater type',[['1','Electric element'],['3.5','Heat pump (COP 3.5)'],['0.8','Gas (80% efficient)']],'1'),N('c','Energy price','c/kWh',35)],
  o:v=>{const kwh=v.l*4.186*v.dt/3600/v.type;return{big:money(kwh*v.c/100*365)+'/yr',rows:[['Energy per day',f(kwh,1)+' kWh'],['Cost per day',money(kwh*v.c/100)]],note:'For gas, enter your gas price converted to c/kWh (1 MJ = 0.2778 kWh). Standing losses not included.'}}},
 {id:'pipe', cat:'home', t:'Water pipe velocity', b:'Check flow speed in a pipe',
  i:[N('q','Flow rate','L/min',20),N('d','Pipe internal diameter','mm',15.5,0.1)],
  o:v=>{const vel=(v.q/60000)/(Math.PI*(v.d/1000)**2/4);return{big:f(vel,2)+' m/s',rows:[['Flow','~'+f(v.q/60,2)+' L/s']],note:'AS/NZS 3500 sets maximum velocities. Use the internal diameter, not the nominal size. Plumbing must be done by a licensed plumber.'}}},

 // ---------- energy ----------
 {id:'appl', cat:'energy', t:'Appliance running cost', b:'What a device costs to run',
  i:[N('w','Power','W',2000),N('h','Hours used per day','h',2,0.25),N('c','Electricity price','c/kWh',35)],
  o:v=>{const kwh=v.w*v.h/1000;return{big:money(kwh*v.c/100*365)+'/yr',rows:[['Per day',money(kwh*v.c/100)],['Per month',money(kwh*v.c/100*30.4)],['Energy per day',f(kwh,2)+' kWh']],note:'Use the price on your bill. Appliances on a thermostat use less than their rated power.'}}},
 {id:'solar', cat:'energy', t:'Solar system size', b:'Panels needed for your daily use',
  i:[N('u','Daily electricity use','kWh',20),N('sh','Peak sun hours (yearly average)','h',4.5,0.1),N('pr','System losses allowance','%',20),N('pw','Panel size','W',440,10)],
  o:v=>{const kw=v.u/(v.sh*(1-v.pr/100));return{big:f(kw,1)+' kW',rows:[['Panels needed',f(Math.ceil(kw*1000/v.pw))],['Expected yearly output',f(kw*v.sh*(1-v.pr/100)*365)+' kWh']],note:'Peak sun hours differ by location and roof direction. Check Bureau of Meteorology data or ask your installer.'}}},
 {id:'payback', cat:'energy', t:'Solar payback', b:'Years to earn back your solar cost',
  i:[N('kw','System size','kW',6.6,0.1),N('cost','Price after rebates','$',6000),N('sh','Peak sun hours','h',4.5,0.1),N('self','Solar you use yourself','%',40),N('imp','Electricity price','c/kWh',35),N('fit','Feed-in tariff','c/kWh',5)],
  o:v=>{const gen=v.kw*v.sh*0.8*365,sav=gen*(v.self/100*v.imp+(1-v.self/100)*v.fit)/100;return{big:f(v.cost/sav,1)+' years',rows:[['Yearly output (80% performance)',f(gen)+' kWh'],['Yearly saving',money(sav)]],note:'Ignores price rises and panel ageing. Tariffs vary by retailer.'}}},
 {id:'battery', cat:'energy', t:'Home battery size', b:'Storage to cover evening and night use',
  i:[N('n','Use after sunset','kWh',10),N('dod','Usable share of battery','%',90),N('days','Days of backup','',1,1)],
  o:v=>{const nom=v.n*v.days/(v.dod/100);return{big:f(nom,1)+' kWh',rows:[['Usable energy needed',f(v.n*v.days,1)+' kWh']],note:'Battery installs must meet AS/NZS 5139 and be done by an accredited installer.'}}},

 // ---------- car ----------
 {id:'elecbill', cat:'energy', t:'Electricity bill checker', b:'Check your bill and yearly cost',
  i:[N('kwh','Electricity used this bill','kWh',1500),N('days','Days in the bill','days',91,1),N('rate','Usage rate in cents per kWh, incl GST (e.g. 35, not 0.35)','c/kWh',35),N('supply','Daily supply charge in cents per day, incl GST (e.g. 110)','c/day',110),
     N('exp','Solar exported','kWh',0),N('fit','Solar feed-in rate in cents per kWh (e.g. 5)','c/kWh',5),N('disc','Discount on usage','%',0),N('reb','Rebates and concessions this bill','$',0)],
  o:v=>{if(v.rate>0&&v.rate<2)v.rate*=100;if(v.supply>0&&v.supply<5)v.supply*=100;if(v.fit>0&&v.fit<1)v.fit*=100;const use=v.kwh*v.rate/100*(1-v.disc/100),sup=v.days*v.supply/100,cred=v.exp*v.fit/100,tot=Math.max(0,use+sup-cred-v.reb),pd=tot/Math.max(1,v.days);
   return{big:money(tot),rows:[['Usage charges',money(use)],['Supply charges',money(sup)],['Solar credit','−'+money(cred)],['Rebates','−'+money(v.reb)],['Cost per day',money(pd)],['Yearly at this rate',money(pd*365)],['Average use per day',f(v.kwh/Math.max(1,v.days),1)+' kWh'],['Effective price','$'+f(tot/Math.max(1,v.kwh),2)+'/kWh']],
   note:'Enter the rates printed on your bill. If the total is far from your bill, check for time-of-use rates or extra charges. Compare plans free at Energy Made Easy.'}}},
 {id:'poolpump', cat:'energy', t:'Pool pump running cost', b:'Daily and yearly cost of filtering',
  i:[N('w','Pump power','W',1100),N('h','Hours per day','h',6,0.5),N('rate','Electricity price','c/kWh',35),N('days','Days a year it runs','days',300,1),
     N('off','Off-peak or solar price (0 if none)','c/kWh',0),S('vs','Pump type',[['1','Single speed'],['0.5','Variable speed at half speed (runs twice as long)'],['0.66','Variable speed at two-thirds speed']],'1')],
  o:v=>{const k=+v.vs,pw=v.w*k*k*k,hrs=v.h/k,kwh=pw*hrs/1000,day=kwh*v.rate/100,yr=day*v.days,cheap=v.off>0?kwh*v.off/100*v.days:null,base=v.w*v.h/1000*v.rate/100*v.days;
   const rows=[['Energy per day',f(kwh,2)+' kWh'],['Cost per day',money(day)],['Run time per day',f(hrs,1)+' h']];
   if(cheap!=null)rows.push(['Yearly if run on off-peak or solar',money(cheap)]);if(k<1)rows.push(['Saving vs single speed',money(base-yr)+' a year']);
   return{big:money(yr)+'/year',rows,note:'Variable speed estimate uses the pump affinity rule: power falls with the cube of speed, so half speed uses about one-eighth the power. Real savings depend on your pump and pool.'}}},
 {id:'evtime', cat:'car', t:'EV charging time and cost', b:'How long and how much to charge',
  i:[N('b','Battery size','kWh',60),N('from','Charge now','%',20),N('to','Charge to','%',80),N('p','Charger power','kW',7),N('eff','Charging efficiency','%',90),N('c','Electricity price','c/kWh',35)],
  o:v=>{const e=v.b*(v.to-v.from)/100,g=e/(v.eff/100),hrs=g/v.p;return{big:f(Math.floor(hrs))+' h '+f(Math.round((hrs%1)*60))+' min',rows:[['Energy into battery',f(e,1)+' kWh'],['Energy from grid',f(g,1)+' kWh'],['Cost',money(g*v.c/100)]],note:'Fast chargers slow down above about 80%, so real times can be longer.'}}},
 {id:'trip', cat:'car', t:'Trip fuel cost', b:'Petrol or diesel for a journey',
  i:[N('km','Distance','km',300),N('l','Fuel use','L/100 km',8,0.1),N('p','Fuel price','$/L',2.0,0.01),N('ppl','People sharing','',1,1)],
  o:v=>{const L=v.km*v.l/100,c=L*v.p;return{big:money(c),rows:[['Fuel needed',f(L,1)+' L'],['Per person',money(c/Math.max(1,v.ppl))]],note:'Towing, hills and high speed can raise fuel use by a lot.'}}},
 {id:'evvs', cat:'car', t:'EV or petrol yearly cost', b:'Compare running costs',
  i:[N('km','Kilometres per year','km',15000),N('ev','EV energy use','kWh/100 km',16,0.5),N('c','Charging price','c/kWh',30),N('l','Petrol car fuel use','L/100 km',7.5,0.1),N('p','Fuel price','$/L',2.0,0.01)],
  o:v=>{const evc=v.km*v.ev/100*v.c/100,pc=v.km*v.l/100*v.p;return{big:money(pc-evc)+' saved',rows:[['EV energy cost',money(evc)+'/yr'],['Petrol cost',money(pc)+'/yr']],note:'Energy only. Rego, insurance, servicing and purchase price are not included.'}}},
 {id:'tow', cat:'car', t:'Towing check', b:'Is the trailer or caravan within limits?',
  i:[N('atm','Loaded trailer mass (ATM)','kg',2000),N('cap','Vehicle braked towing capacity','kg',3000),N('pct','Towball load share','%',10),N('tbm','Vehicle max towball load','kg',300),N('gvm','Loaded tow vehicle mass','kg',2600),N('gcm','Vehicle GCM','kg',5500)],
  o:v=>{const tb=v.atm*v.pct/100,c1=v.atm<=v.cap,c2=tb<=v.tbm,c3=(v.gvm+v.atm)<=v.gcm;return{big:(c1&&c2&&c3)?'Within limits':'Over a limit',rows:[['Trailer vs towing capacity',(c1?'OK':'OVER')+' ('+f(v.atm)+' of '+f(v.cap)+' kg)'],['Towball load',(c2?'OK':'OVER')+' ('+f(tb)+' of '+f(v.tbm)+' kg)'],['Combined vs GCM',(c3?'OK':'OVER')+' ('+f(v.gvm+v.atm)+' of '+f(v.gcm)+' kg)']],note:'Take every limit from your vehicle handbook, compliance plate and trailer plate. Weigh your rig at a public weighbridge to be sure.'}}},

 // ---------- diy ----------
 {id:'tyre', cat:'car', t:'Tyre size and speedo error', b:'Compare tyre sizes and true speed',
  i:[N('w1','Original tyre width','mm',225,5),N('a1','Original aspect ratio','%',65,5),N('r1','Original rim size','in',17,1),
     N('w2','New tyre width','mm',235,5),N('a2','New aspect ratio','%',65,5),N('r2','New rim size','in',17,1),N('sp','Speedo shows','km/h',100,1)],
  o:v=>{const d1=v.r1*25.4+2*v.w1*v.a1/100,d2=v.r2*25.4+2*v.w2*v.a2/100,pc=(d2/d1-1)*100,real=v.sp*d2/d1;
   return{big:(pc>=0?'+':'')+f(pc,1)+'%',rows:[['Original diameter',f(d1)+' mm'],['New diameter',f(d2)+' mm'],['Difference',f(d2-d1,1)+' mm'],['True speed when speedo shows '+f(v.sp)+' km/h',f(real,1)+' km/h'],['Sidewall height (new)',f(v.w2*v.a2/100)+' mm']],
   note:pc>0?'Bigger tyres: you travel faster than the speedo shows. Check your tyre placard, insurer and your state rules on vehicle modifications before changing size.':'Smaller tyres: you travel slower than the speedo shows, and odometer reads high. Check your tyre placard and state rules before changing size.'}}},
 {id:'concrete', cat:'diy', t:'Concrete for a slab', b:'Cubic metres and bags',
  i:[N('l','Length','m',3,0.1),N('w','Width','m',3,0.1),N('t','Thickness','mm',100,5),N('waste','Extra for waste','%',10),N('y','Yield per 20 kg bag','m³',0.01,0.001)],
  o:v=>{const m3=v.l*v.w*v.t/1000*(1+v.waste/100);return{big:f(m3,2)+' m³',rows:[['20 kg bags (small jobs)',f(Math.ceil(m3/v.y))],['Area',f(v.l*v.w,1)+' m²']],note:'Check the yield printed on your bag. For more than about 1 m³, ready-mix is usually easier.'}}},
 {id:'paint', cat:'diy', t:'Paint for a room', b:'Litres for walls',
  i:[N('l','Room length','m',4,0.1),N('w','Room width','m',3.5,0.1),N('h','Wall height','m',2.4,0.1),N('doors','Doors','',1,1),N('win','Windows','',2,1),N('coats','Coats','',2,1),N('cov','Coverage on the tin','m²/L',16)],
  o:v=>{const area=2*(v.l+v.w)*v.h-v.doors*1.9-v.win*1.5,L=Math.max(0,area)*v.coats/v.cov;return{big:f(L,1)+' L',rows:[['Wall area to paint',f(Math.max(0,area),1)+' m²'],['Ceiling (if painting)',f(v.l*v.w*v.coats/v.cov,1)+' L extra']],note:'Assumes a door is about 1.9 m² and a window about 1.5 m². Rough walls take more.'}}},
 {id:'tiles', cat:'diy', t:'Tiles for a floor or wall', b:'How many tiles and boxes',
  i:[N('a','Area to tile','m²',10,0.1),N('tw','Tile width','mm',600),N('th','Tile length','mm',300),N('waste','Extra for cuts','%',10),N('box','Tiles per box','',8,1)],
  o:v=>{const n=Math.ceil(v.a*(1+v.waste/100)/(v.tw*v.th/1e6));return{big:f(n)+' tiles',rows:[['Boxes',f(Math.ceil(n/Math.max(1,v.box)))]],note:'Use 15% extra for diagonal layouts. Keep a few spare tiles for repairs.'}}},
 {id:'rain', cat:'diy', t:'Rainwater tank harvest', b:'Water you can collect from a roof',
  i:[N('r','Roof area draining to tank','m²',100),N('mm','Yearly rainfall','mm',1200),N('k','Runoff that reaches the tank','%',80),N('use','Water use from tank per day','L',200),N('dry','Longest dry spell to cover','days',30,1)],
  o:v=>{const y=v.r*v.mm*v.k/100;return{big:f(y)+' L/yr',rows:[['Per average day',f(y/365)+' L'],['Tank to cover dry spell',f(v.use*v.dry)+' L'],['Share of daily use covered',f(Math.min(100,y/365/v.use*100))+'%']],note:'1 mm of rain on 1 m² of roof gives 1 litre. Check your local rainfall with the Bureau of Meteorology.'}}},
 {id:'roof', cat:'diy', t:'Roof area from pitch', b:'Real roof area from the floor plan',
  i:[N('fp','Plan area including eaves','m²',180),N('deg','Roof pitch','degrees',22.5,0.5)],
  o:v=>{const a=v.fp/Math.cos(v.deg*Math.PI/180);return{big:f(a,1)+' m²',rows:[['Extra over plan area',f(a-v.fp,1)+' m²']],note:'For simple roofs of one pitch. Add 5 to 10% for waste when ordering roofing.'}}},

 // ---------- life ----------
 {id:'tax', cat:'life', t:'Income tax and take-home pay', b:'2026-27 resident tax and Medicare levy',
  i:[N('inc','Taxable income per year','$',80000,100)],
  o:v=>{const x=v.inc;let t=0;if(x>190000)t=51370+(x-190000)*0.45;else if(x>135000)t=31020+(x-135000)*0.37;else if(x>45000)t=4020+(x-45000)*0.30;else if(x>18200)t=(x-18200)*0.15;const ml=x*0.02,net=x-t-ml;return{big:money(net)+'/yr',rows:[['Income tax',money(t)],['Medicare levy (2%)',money(ml)],['Take-home per fortnight',money(net/26)],['Average tax rate',f((t+ml)/Math.max(1,x)*100,1)+'%']],note:'Australian resident rates for 2026-27. Tax offsets, Medicare levy reductions for low incomes, HELP repayments and the Medicare levy surcharge are not included.'}}},
 {id:'zakat', cat:'life', t:'Zakat calculator', b:'Zakat on savings and assets',
  i:[N('cash','Cash and bank savings','$',20000),N('gold','Gold value','$',0),N('silver','Silver value','$',0),N('inv','Shares and business stock','$',0),N('recv','Money owed to you (likely to be paid)','$',0),N('debt','Debts due now','$',0),S('basis','Nisab basis',[['85','Gold (85 g)'],['595','Silver (595 g)']],'595'),N('gp','Price per gram of that metal','$',1.6,0.01)],
  o:v=>{const net=v.cash+v.gold+v.silver+v.inv+v.recv-v.debt,nis=v.basis*v.gp,due=net>=nis;return{big:due?money(net*0.025):'$0',rows:[['Zakatable wealth',money(net)],['Nisab',money(nis)],['Zakat due?',due?'Yes, 2.5%':'No, below nisab']],note:'Enter today\'s metal price. Scholars differ on details such as which nisab to use, so check with a scholar you trust.'}}},
 {id:'budget', cat:'life', t:'Monthly budget', b:'What is left after expenses',
  i:[N('inc','Take-home pay per month','$',6000),N('home','Rent or housing','$',2400),N('food','Groceries','$',800),N('bills','Bills and utilities','$',400),N('trans','Transport','$',350),N('other','Everything else','$',600)],
  o:v=>{const sp=v.home+v.food+v.bills+v.trans+v.other,left=v.inc-sp;return{big:money(left),rows:[['Total spending',money(sp)],['Savings rate',f(left/v.inc*100)+'%'],['Housing share of pay',f(v.home/v.inc*100)+'%']],note:'Above 30% of pay on housing is often called housing stress in Australia.'}}},
 {id:'unitp', cat:'life', t:'Which pack is cheaper?', b:'Compare grocery prices by unit price',
  i:[S('u','Measure by',[['kg','Weight (g)'],['L','Volume (mL)'],['ea','Count (items)']],'kg'),
   N('p1','Option A price','$',4.50),N('s1','Option A size','g, mL or items',500),
   N('p2','Option B price','$',7.80),N('s2','Option B size','g, mL or items',1000),
   N('p3','Option C price (0 to skip)','$',0),N('s3','Option C size','g, mL or items',0)],
  o:v=>{const unit=v.u==='ea'?'each':v.u==='kg'?'per kg':'per litre',mul=v.u==='ea'?1:1000;
   const opts=[['A',v.p1,v.s1],['B',v.p2,v.s2],['C',v.p3,v.s3]].filter(o=>o[1]>0&&o[2]>0).map(o=>[o[0],o[1]/o[2]*mul]);
   if(!opts.length)return{big:'-',rows:[],note:'Enter a price and size for at least one option.'};
   const best=opts.reduce((a,b)=>b[1]<a[1]?b:a),worst=opts.reduce((a,b)=>b[1]>a[1]?b:a);
   return{big:'Option '+best[0]+' is cheapest',rows:opts.map(o=>['Option '+o[0]+(o===best?' (cheapest)':''),'$'+f(o[1],2)+' '+unit]).concat(opts.length>1?[['Saving vs dearest',f((1-best[1]/worst[1])*100)+'% per unit']]:[]),note:'Compares price per unit only. Also think about whether you will use it all before it expires.'}}},
 {id:'goal', cat:'life', t:'Savings goal', b:'How much to put aside each month',
  i:[N('target','Goal amount','$',10000),N('have','Already saved','$',1000),N('m','Months to reach it','',12,1)],
  o:v=>{const per=Math.max(0,v.target-v.have)/Math.max(1,v.m);return{big:money(per)+'/month',rows:[['Per week',money(per*12/52)],['Still to save',money(Math.max(0,v.target-v.have))]],note:'Simple saving with no interest assumed.'}}},
 {id:'days', cat:'life', t:'Days between dates', b:'Count days, weeks and months',
  i:[D('d1','Start date','2026-11-26'),D('d2','End date','2027-02-08')],
  o:v=>{const ms=new Date(v.d2)-new Date(v.d1),d=Math.round(ms/864e5);return{big:f(d)+' days',rows:[['Weeks',f(d/7,1)],['Approx. months',f(d/30.44,1)]],note:'Counts the start date as day 0.'}}},
 {id:'units', cat:'life', t:'Unit converter', b:'Length, area, volume, mass, temperature',
  i:[N('x','Value','',1),S('u','Convert from',[['m','metres'],['ft','feet'],['in','inches'],['km','kilometres'],['mi','miles'],['m2','square metres'],['ft2','square feet'],['ac','acres'],['L','litres'],['gal','US gallons'],['kg','kilograms'],['lb','pounds'],['C','°C'],['F','°F']],'m')],
  o:v=>{const L={m:1,ft:0.3048,in:0.0254,km:1000,mi:1609.344},A={m2:1,ft2:0.09290304,ac:4046.856},V={L:1,gal:3.785412},M={kg:1,lb:0.45359237};
   let rows=[];const grp=[L,A,V,M].find(g=>v.u in g);
   if(grp){const base=v.x*grp[v.u];rows=Object.keys(grp).filter(k=>k!==v.u).map(k=>[k,f(base/grp[k],4)]);}
   else if(v.u==='C')rows=[['°F',f(v.x*9/5+32,2)]];else rows=[['°C',f((v.x-32)*5/9,2)]];
   return{big:rows[0][1]+' '+rows[0][0],rows:rows.slice(1),note:'Exact conversion factors.'}}}
];


window.H2C_SLUGS={"aircon": "air-conditioner-size-calculator.html", "vent": "room-ventilation-calculator.html", "hwsize": "hot-water-tank-size-calculator.html", "hwcost": "hot-water-running-cost-calculator.html", "pipe": "water-pipe-velocity-calculator.html", "appl": "appliance-running-cost-calculator.html", "solar": "solar-system-size-calculator.html", "payback": "solar-payback-calculator.html", "battery": "home-battery-size-calculator.html", "elecbill": "electricity-bill-checker.html", "poolpump": "pool-pump-running-cost-calculator.html", "evtime": "ev-charging-time-cost-calculator.html", "trip": "trip-fuel-cost-calculator.html", "evvs": "ev-vs-petrol-cost-calculator.html", "tow": "towing-capacity-calculator.html", "tyre": "tyre-size-speedo-error-calculator.html", "concrete": "concrete-calculator.html", "paint": "paint-calculator.html", "tiles": "tile-calculator.html", "rain": "rainwater-tank-calculator.html", "roof": "roof-area-calculator.html", "tax": "income-tax-calculator-australia.html", "zakat": "zakat-calculator-australia.html", "budget": "monthly-budget-calculator.html", "unitp": "unit-price-comparison-calculator.html", "goal": "savings-goal-calculator.html", "days": "days-between-dates-calculator.html", "units": "unit-converter.html"};
window.H2C_SEARCH=[];
/* Search index lives in search-index.json and loads in the background; the same array is filled in place. */
(function(){var A=window.H2C_SEARCH;var url='search-index.json';try{var sc=document.querySelector('script[src*="app.js"]');if(sc){var m=sc.src.match(/[?&]v=([0-9a-f]+)/);url=new URL('search-index.json'+(m?'?v='+m[1]:''),sc.src).href;}}catch(e){}window.EA_searchReady=new Promise(function(res){function done(x){if(Array.isArray(x)&&!A.length)Array.prototype.push.apply(A,x);try{document.dispatchEvent(new Event('ea:search'))}catch(e){}res(A);}try{fetch(url).then(function(r){return r.ok?r.json():[]}).then(done,function(){done([])});}catch(e){done([])}});})();
const $ = id => document.getElementById(id);
const saved = (() => { try { return JSON.parse(localStorage.getItem('h2c') || '{}'); } catch (e) { return {}; } })();
const store = () => { try { localStorage.setItem('h2c', JSON.stringify(saved)); } catch (e) {} };
const slugs = window.H2C_SLUGS || {};
let cur = null, cat = 'home';

function field(x, vals) {
  const v = vals[x.id] ?? x.val;
  if (x.opts) return '<label for="i-' + x.id + '">' + x.label + '</label><select id="i-' + x.id + '">' + x.opts.map(o => '<option value="' + o[0] + '"' + (o[0] == v ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
  if (x.date) return '<label for="i-' + x.id + '">' + x.label + '</label><input id="i-' + x.id + '" type="date" value="' + v + '">';
  return '<label for="i-' + x.id + '">' + x.label + '</label><div class="row"><input id="i-' + x.id + '" type="number" inputmode="decimal" step="' + x.step + '" value="' + v + '">' + (x.unit ? '<span class="u">' + x.unit + '</span>' : '') + '</div>';
}

function openTool(id, showHead) {
  cur = tools.find(t => t.id === id);
  const vals = saved[id] || {};
  const head = showHead ? '<h2>' + cur.t + '</h2><p class="mut" style="color:inherit;opacity:.8">' + cur.b + '</p>' : '';
  const more = showHead && slugs[id] ? '<p class="note"><a class="more" href="' + slugs[id] + '">How this works and tips</a></p>' : '';
  $('tool').innerHTML = '<section class="tool" aria-live="polite"><div class="in">' + head + cur.i.map(x => field(x, vals)).join('') +
    '</div><div class="out"><div class="big" id="big"></div><div id="rows"></div><p class="note" id="note"></p>' + more + '</div></section>';
  cur.i.forEach(x => $('i-' + x.id).addEventListener('input', calc));
  document.querySelectorAll('#list button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === id));
  calc();
}

function calc() {
  const v = {}, keep = {};
  cur.i.forEach(x => { const el = $('i-' + x.id); keep[x.id] = el.value; v[x.id] = x.date ? el.value : x.opts ? (isNaN(+el.value) ? el.value : +el.value) : (parseFloat(el.value) || 0); });
  saved[cur.id] = keep; store();
  let r; try { r = cur.o(v); } catch (e) { r = {big: '-', rows: [], note: 'Check the inputs.'}; }
  $('big').textContent = r.big;
  $('rows').innerHTML = r.rows.map(x => '<div class="sub"><span>' + x[0] + '</span><b>' + x[1] + '</b></div>').join('');
  $('note').textContent = r.note || '';
}

const single = document.body.dataset.tool;
if (single) {
  openTool(single, false);
} else if ($('list')) {
  $('tabs').innerHTML = cats.map(c => '<a href="#' + c.id + '" data-c="' + c.id + '">' + c.name + '</a>').join('');
  const listTools = () => {
    const q = $('q').value.trim().toLowerCase();
    const shown = tools.filter(t => q ? (t.t + ' ' + t.b).toLowerCase().includes(q) : t.cat === cat);
    document.querySelectorAll('#tabs a').forEach(a => a.setAttribute('aria-current', !q && a.dataset.c === cat));
    $('list').innerHTML = shown.length ? shown.map(t => '<button role="listitem" data-t="' + t.id + '" aria-pressed="' + (cur && cur.id === t.id) + '">' + t.t + '<span class="c">' + t.b + '</span></button>').join('')
      : '<div class="empty">No calculator matches that search yet.</div>';
    if (!cur || !shown.includes(cur)) { if (shown[0]) openTool(shown[0].id, true); else $('tool').innerHTML = ''; }
  };
  $('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) openTool(b.dataset.t, true); });
  $('q').addEventListener('input', listTools);
  const route = () => { const h = location.hash.slice(1); if (cats.some(c => c.id === h)) { cat = h; $('q').value = ''; cur = null; } listTools(); };
  window.addEventListener('hashchange', route);
  route();
}

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  try {
    var hadSW = !!navigator.serviceWorker.controller, reloaded = false;
    navigator.serviceWorker.register('/sw.js', {updateViaCache: 'none'}).then(function (r) { try { r.update(); } catch (e) {} }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (hadSW && !reloaded) { reloaded = true; location.reload(); } });
  } catch (e) {}
}

let deferred=null;window.addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();deferred=ev;const b=document.getElementById('install');if(b)b.style.display='inline-block';});
document.addEventListener('click',ev=>{if(ev.target&&ev.target.id==='install'&&deferred){deferred.prompt();deferred=null;ev.target.style.display='none';}});

// Store finder: links to each store's own search (or a Google search limited to that store). No prices are copied.
const G = (site, q) => 'https://www.google.com/search?q=' + encodeURIComponent('site:' + site + ' ' + q);
const STORES = [
  {g: 'Groceries', k: /\b(milk|bread|rice|flour|atta|oil|eggs?|chicken|beef|lamb|meat|halal|lentils?|dal|spices?|tea|coffee|sugar|juice|snacks?|biscuits?|cereal|pasta|noodles?|fruit|vegetables?|veg|yoghurt|cheese|butter|nappies|toilet paper|detergent|grocer(y|ies)|dates|honey|nuts|water|soft drink|frozen|fish|seafood|salt|ghee|basmati|chickpeas|beans|tomatoes|onions|potatoes|apples|bananas)\b/,
   s: [['Woolworths', q => G('woolworths.com.au', q)], ['Coles', q => G('coles.com.au', q)], ['ALDI', q => G('aldi.com.au', q)], ['IGA', q => G('igashop.com.au', q)], ['Harris Farm', q => G('harrisfarm.com.au', q)]]},
  {g: 'Home and everyday', k: /\b(kettle|toaster|towels?|sheets?|bedding|pillows?|storage|kitchen|cookware|pans?|toys?|clothes|shoes|school|uniform|lamp|decor|homewares?|bags?|backpack|lunch box|bottle|curtains|rugs?|mirror|clock|stationery)\b/,
   s: [['Kmart', q => 'https://www.kmart.com.au/search/?searchTerm=' + encodeURIComponent(q)], ['Big W', q => G('bigw.com.au', q)], ['Target', q => G('target.com.au', q)], ['Myer', q => G('myer.com.au', q)]]},
  {g: 'Electronics and appliances', k: /\b(tv|television|laptop|computer|phone|iphone|samsung|tablet|ipad|headphones?|earbuds|speaker|camera|fridge|freezer|washer|washing machine|dryer|dishwasher|air ?fryer|microwave|vacuum|air ?con(ditioner)?|heater|fan|printer|monitor|console|gaming|watch|smartwatch|charger|cable|kindle|oven|blender|coffee machine|rice cooker|iron)\b/,
   s: [['JB Hi-Fi', q => G('jbhifi.com.au', q)], ['Harvey Norman', q => 'https://www.harveynorman.com.au/catalogsearch/result/?q=' + encodeURIComponent(q)], ['The Good Guys', q => G('thegoodguys.com.au', q)], ['Officeworks', q => G('officeworks.com.au', q)], ['Appliances Online', q => G('appliancesonline.com.au', q)]]},
  {g: 'Hardware and garden', k: /\b(drill|saw|tools?|paint|timber|screws?|nails|garden|plants?|hose|mower|bbq|barbecue|ladder|tiles?|tap|plumbing|light ?bulbs?|led|shed|fence|solar|battery|batteries|generator|pressure washer|wheelbarrow|soil|mulch|pool)\b/,
   s: [['Bunnings', q => G('bunnings.com.au', q)], ['Mitre 10', q => G('mitre10.com.au', q)], ['Total Tools', q => G('totaltools.com.au', q)]]},
  {g: 'Health and beauty', k: /\b(sunscreen|vitamins?|medicine|panadol|paracetamol|shampoo|soap|skincare|makeup|perfume|toothpaste|toothbrush|baby formula|formula|first aid|bandages?|deodorant|razor|hair dryer|lotion|moisturiser|nappy rash)\b/,
   s: [['Chemist Warehouse', q => G('chemistwarehouse.com.au', q)], ['Priceline', q => G('priceline.com.au', q)]]},
  {g: 'Furniture', k: /\b(sofa|couch|bed|mattress|desk|chair|table|wardrobe|drawers|bookshelf|shelves|furniture|cot|high chair|tv unit|dining)\b/,
   s: [['IKEA', q => G('ikea.com/au', q)], ['Fantastic Furniture', q => G('fantasticfurniture.com.au', q)], ['Amart Furniture', q => G('amartfurniture.com.au', q)]]},
  {g: 'Tradies and services', k: /\b(tradies?|tradesperson|electrician|sparky|plumber|plumbing|gas ?fitter|builder|renovation|carpenter|painter|roofer|tiler|handyman|locksmith|mechanic|car service|cleaner|cleaning|removalists?|pest|asbestos|concreter|landscaper|fencer|air ?con install(ation|er)?|solar install(ation|er)?)\b/,
   s: [['Check a licence (Service NSW)', q => 'https://www.service.nsw.gov.au/transaction/check-builder-or-tradespersons-licence'], ['Tradies near me', q => 'near-me.html?cat=trades'], ['hipages', q => G('hipages.com.au', q)], ['Airtasker', q => G('airtasker.com', q)], ['ServiceSeeking', q => G('serviceseeking.com.au', q)], ['Oneflare', q => G('oneflare.com.au', q)]]},
  {g: 'Rentals and share houses', k: /\b(rent(al|als|ing)?|lease|apartment|unit for rent|flat|flatmates?|share ?house|room for rent|house for rent|granny flat)\b/,
   s: [['realestate.com.au', q => 'https://www.realestate.com.au/rent'], ['Domain', q => 'https://www.domain.com.au/rent'], ['Rent.com.au', q => 'https://www.rent.com.au'], ['Flatmates', q => 'https://flatmates.com.au'], ['Renting guide', q => 'renting-in-australia-find-apply.html']]},
  {g: 'Games and toys', k: /\b(games?|video games?|ps5|playstation|xbox|nintendo|switch 2|controller|board games?|jigsaw|puzzles?|lego|chess|scrabble|monopoly|uno|toys?)\b/,
   s: [['EB Games', q => G('ebgames.com.au', q)], ['JB Hi-Fi', q => G('jbhifi.com.au', q)], ['Big W', q => G('bigw.com.au', q)], ['Kmart', q => 'https://www.kmart.com.au/search/?searchTerm=' + encodeURIComponent(q)], ['Target', q => G('target.com.au', q)], ['Free games on this site', q => 'games.html']]},
  {g: 'Online marketplaces', k: /$^/,
   s: [['Amazon Australia', q => 'https://www.amazon.com.au/s?k=' + encodeURIComponent(q) + '&tag=aussteps-22'], ['eBay Australia', q => 'https://www.ebay.com.au/sch/i.html?_nkw=' + encodeURIComponent(q) + '&mkcid=1&mkrid=705-53470-19255-0&siteid=15&campid=5339266259&toolid=10001&mkevt=1']]}
];
const BLOCK = /\b(alcohol|beer|wine|spirits|vodka|whisky|whiskey|gin|rum|bourbon|cider|champagne|pork|bacon|ham|salami|prosciutto|casino|betting|gambling|lotto|pokies|cigarettes?|vapes?|tobacco)\b/i;

window.EA_SHOP={STORES,BLOCK,G};
const storeHits=q=>{if(BLOCK.test(q))return null;const ql=q.toLowerCase();const m=STORES.filter(g=>g.k.test(ql));return m;};
const storeHtml=(q,esc,none)=>{if(/\b(jobs?|careers?|vacanc\w*|hiring|employment|rent(al)?s?|lease|visa|centrelink|medicare|tax|how|what|why)\b/i.test(q))return'';const m=storeHits(q);if(m===null)return'';const enc=encodeURIComponent(q);
 if(!m.length&&!none)return'';
 const grp=m.length?m:STORES.slice(-1);
 return'<div class="shop"><div class="sh">'+(grp[0].g==='Tradies and services'?'Where to find':'Where to buy')+' "'+esc(q)+'"</div>'+grp.slice(0,2).map(g=>'<div class="sg"><span class="k">'+esc(g.g)+'</span>'+g.s.slice(0,5).map(([n,fn])=>'<a class="sl" href="'+esc(fn(q))+'" target="_blank" rel="'+(/^(Amazon|eBay) /.test(n)?'sponsored nofollow noopener':'nofollow noopener')+'">'+esc(n)+' ↗</a>').join('')+'</div>').join('')+(grp.some(g=>g.g==='Online marketplaces')?'<div class="sg"><span class="k">Note</span>We may earn a small commission from Amazon and eBay links. As an Amazon Associate I earn from qualifying purchases.</div>':'')+
  (grp[0].g==='Tradies and services'?'<a class="shopall" href="hiring-a-tradie-nsw-licences.html">Who to call, licences and quotes →</a>':'<a class="shopall" href="deals.html?q='+enc+'">All stores and Google Shopping prices →</a>')+'</div>';};
const SK='ea_saved';const getS=()=>{try{return JSON.parse(localStorage.getItem(SK)||'[]')}catch(e){return[]}};const setS=v=>{try{localStorage.setItem(SK,JSON.stringify(v))}catch(e){}};
const here=location.pathname.split('/').pop()||'index.html';const ttl=(document.querySelector('h1')||{}).textContent||document.title;
document.querySelectorAll('[data-save]').forEach(btn=>{const paint=()=>{const on=getS().some(x=>x.u===here);btn.textContent=on?'★ Saved':'☆ Save';btn.setAttribute('aria-pressed',on)};paint();btn.addEventListener('click',()=>{let s=getS();s=s.some(x=>x.u===here)?s.filter(x=>x.u!==here):[{u:here,t:ttl}].concat(s).slice(0,30);setS(s);paint();});});
document.querySelectorAll('[data-share]').forEach(btn=>btn.addEventListener('click',async()=>{const url=location.href.split('#')[0];try{if(navigator.share){await navigator.share({title:ttl,url});return;}}catch(e){if(e&&e.name==='AbortError')return;}try{await navigator.clipboard.writeText(url);btn.textContent='Link copied';}catch(e){btn.textContent='Copy the address bar to share';}if(btn.parentNode.querySelector('.sharerow'))return;const u=encodeURIComponent(url),t=encodeURIComponent(ttl),row=document.createElement('div');row.className='sharerow';[['WhatsApp','https://wa.me/?text='+t+'%20'+u],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+u],['X','https://twitter.com/intent/tweet?url='+u+'&text='+t],['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+u],['Telegram','https://t.me/share/url?url='+u+'&text='+t],['Email','mailto:?subject='+t+'&body='+u]].forEach(function(x){const a=document.createElement('a');a.textContent=x[0];a.href=x[1];if(x[0]!=='Email'){a.target='_blank';a.rel='noopener';}row.appendChild(a);});btn.parentNode.appendChild(row);}));
const sv=document.getElementById('saved');if(sv){const s=getS();if(s.length){const e2=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));sv.innerHTML='<h2>Your saved pages</h2><div class="cards">'+s.map(x=>'<a href="'+e2(x.u)+'">★ '+e2(x.t)+'</a>').join('')+'</div>';}else{sv.innerHTML='<p class="mut" style="margin-top:10px">Tip: tap ☆ Save on any guide or calculator and it will appear here.</p>';}}

const SI=window.H2C_SEARCH||[];const gs=document.getElementById('gs'),gsr=document.getElementById('gsr');
if(gs&&gsr){let sel=-1;const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const run=()=>{const q=gs.value.trim().toLowerCase();sel=-1;if(q.length<2){gsr.hidden=true;gsr.innerHTML='';return;}
  const words=q.split(/\s+/).map(w=>new RegExp('(^|[^a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));const hits=SI.map(it=>{const hay=(it.t+' '+it.d+' '+it.k+' '+(it.x||'')).toLowerCase();let s=0;for(const w of words){if(!w.test(hay))return null;s+=w.test(it.t.toLowerCase())?3:(w.test(it.d.toLowerCase())?2:1);}const sf=window.EA_stateFit?window.EA_stateFit(it.t,it.u):0;if(sf<0)s*=0.3;else if(sf>0)s*=1.3;return[s,it];}).filter(Boolean).sort((a,b)=>b[0]-a[0]).filter((p,i,arr)=>p[0]>=arr[0][0]*0.34).slice(0,8);
  const raw=gs.value.trim();gsr.innerHTML=(hits.length?hits.map(([,it])=>'<a href="'+esc(it.u)+'"><span class="k">'+esc(it.k)+'</span>'+esc(it.t)+'</a>').join(''):'')+storeHtml(raw,esc,!hits.length)||'<div class="none">No match yet. Try another word, like tax, rent or solar.</div>';if(raw.length>=3){const pl=/\b\d{4}\b/.test(raw)||/\b(st|street|rd|road|ave|avenue|nsw|vic|qld|wa|sa|tas|act|nt)\b/i.test(raw)||(!hits.length&&raw.split(/\s+/).length<=3);const np=/\b(jobs?|careers?|vacanc\w*|hiring|employment|rent(al)?s?|for sale|second ?hand|used|buy|sell|price|prices|deals?|cheap\w*|how|what|why|visa|centrelink|medicare|tax)\b/i.test(raw);const ml='<a class="gsmap" href="near-me.html?place='+encodeURIComponent(raw)+'"><span class="k">Map</span>Find \u201c'+esc(raw)+'\u201d on the map</a>';if(!(np&&!/\b\d{4}\b/.test(raw)))gsr.innerHTML=pl?ml+gsr.innerHTML.replace(/<div class="none">.*?<\/div>/,''):gsr.innerHTML+ml;if(/\bnear\b|\b(restaurants?|cafes?|takeaway|food|butchers?|grocer(y|ies)|supermarkets?|bakery|dentists?|doctors?|gp|clinic|pharmacy|chemist|physio|mechanics?|tyres?|barbers?|hairdressers?|plumbers?|electricians?|builders?|cleaners?|tutors?|mosques?|masjid|gyms?|childcare|daycare|schools?|driving school|vet|hotels?|motels?|car wash|panel beaters?|optometrist)\b/i.test(raw)&&!/\b(bar|pub|liquor|bottle ?shop|casino|pokies|betting|nightclub)\b/i.test(raw)){gsr.innerHTML=gsr.innerHTML.replace(ml,ml+'<a class="gsmap" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(raw)+'"><span class="k">Ratings</span>Best rated \u201c'+esc(raw)+'\u201d with Google reviews \u2197</a>');}}{const al='<a class="gsmap gsr-all" href="results.html?q='+encodeURIComponent(raw)+'"><span class="k">All</span>All results for \u201c'+esc(raw)+'\u201d</a>';gsr.innerHTML=hits.length?gsr.innerHTML+al:al+gsr.innerHTML.replace(/<div class="none">.*?<\/div>/,'');}gsr.hidden=false;};
 gs.addEventListener('input',run);gs.addEventListener('focus',run);
 gs.addEventListener('keydown',e=>{const a=[...gsr.querySelectorAll('a')];if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,Math.min(a.length-1,sel+(e.key==='ArrowDown'?1:-1)));a.forEach((x,i)=>x.classList.toggle('on',i===sel));}else if(e.key==='Enter'){const v=gs.value.trim(),qn=/\?$/.test(v)||/^(how|what|which|where|when|who|why|can|should|is|are|do|does|best|cheapest|compare|i need|i want)\b/i.test(v)||v.split(/\s+/).length>=5;if(qn&&sel<0){e.preventDefault();try{sessionStorage.setItem('ea_ask',v)}catch(_){}location.href='ask.html';return;}const t=a[sel>=0?sel:0];if(t)location.href=t.getAttribute('href');else if(v){try{sessionStorage.setItem('ea_ask',v)}catch(_){}location.href='ask.html';}}else if(e.key==='Escape'){gsr.hidden=true;}});
 document.addEventListener('click',e=>{if(!e.target.closest('.gsw'))gsr.hidden=true;});}


/* ---- AI helpers: Listen, Ask AI about this page, Ask page ---- */
(function(){
  var SI = window.H2C_SEARCH || [];
  function el(t, cls, txt){ var e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function cuse(name){ try { return (window.claude && window.claude.use) ? window.claude.use(name) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } }
  var SITE_URL = location.href.split('#')[0];
  function aiLinks(q){
    var enc = encodeURIComponent(q);
    return [['Claude', 'https://claude.ai/new?q=' + enc], ['ChatGPT', 'https://chatgpt.com/?q=' + enc], ['Perplexity', 'https://www.perplexity.ai/search?q=' + enc]];
  }
  function linkRow(q){
    var d = el('div', 'airow');
    aiLinks(q).forEach(function(p){ var a = el('a', 'aibtn', 'Ask ' + p[0] + ' ↗'); a.href = p[1]; a.target = '_blank'; a.rel = 'nofollow noopener'; d.appendChild(a); });
    return d;
  }
  function rank(q){
    var STOPW = ' much many will pay paid the and for you your are can how what where when who why which near nearby find get buy need help does should could would want with from about this that there have has any some best good cheap cheapest place places get into out our may will just like know tell give show me australia australian '; var w = q.toLowerCase().split(/[^a-z0-9]+/).filter(function(x){ return x.length > 2 && STOPW.indexOf(' ' + x + ' ') < 0; });
    if (!w.length) return [];
    var calcQ = /calculat|how much|cost|work out|estimate/.test(q.toLowerCase());
    var scored = SI.map(function(it){
      if (it.k === 'Where to go' || it.k === 'Stores and services A to Z') return [0, it];
      var tt = ' ' + it.t.toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ', d = (it.d || '').toLowerCase(), x = (it.x || '').toLowerCase(), u = it.u.toLowerCase(), s = 0, hit = 0;
      w.forEach(function(k){ var on = false; if (tt.indexOf(' ' + k) >= 0) { s += 6; on = true; } if (u.indexOf(k) >= 0) { s += 3; on = true; } if (d.indexOf(k) >= 0) { s += 2; on = true; } if (x.indexOf(k) >= 0) { s += 1; on = true; } if (on) hit++; });
      if (!hit) return [0, it];
      s *= hit / w.length;
      if (it.k === 'Calculator') s *= calcQ ? 1.6 : 0.6;
      var sf = window.EA_stateFit ? window.EA_stateFit(it.t, it.u) : 0; if (sf < 0) s *= 0.25; else if (sf > 0) s *= 1.3;
      return [s, it];
    }).filter(function(p){ return p[0] >= 3; }).sort(function(a, b){ return b[0] - a[0]; });
    var top = scored.length ? scored[0][0] : 0;
    return scored.filter(function(p){ return p[0] >= top * 0.35; }).slice(0, 6).map(function(p){ return p[1]; });
  }

  /* Listen button: Claude voice when offered, else the browser's own voice */
  function articleText(){
    var a = document.querySelector('main article') || document.querySelector('main');
    if (!a) return '';
    var h = document.querySelector('h1'), s = document.querySelector('.short p');
    var parts = [h ? h.textContent : '', s ? s.textContent : ''];
    a.querySelectorAll('h2, p, li, td').forEach(function(n){ if (!n.closest('.where, .golinks, .toc, .aibar, nav')) parts.push(n.textContent); });
    return parts.join('. ').replace(/\s+/g, ' ').slice(0, 6000);
  }
  function setupListen(bar){
    var b = el('button', 'aibtn', '▶ Listen'); b.type = 'button';
    var tts = null, speaking = false;
    cuse('tts').then(function(t){ tts = t; });
    function chunks(s){ var out = [], cur = ''; s.split(/(?<=[.!?])\s+/).forEach(function(x){ if ((cur + ' ' + x).length > 1800) { out.push(cur); cur = x; } else cur = cur ? cur + ' ' + x : x; }); if (cur) out.push(cur); return out; }
    function stop(){ speaking = false; b.textContent = '▶ Listen'; try { if (tts) tts.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} }
    b.addEventListener('click', function(){
      if (speaking) return stop();
      var txt = articleText(); if (!txt) return;
      speaking = true; b.textContent = '■ Stop';
      if (tts) {
        tts.speak(chunks(txt).map(function(c){ return { text: c }; }), { language: 'en' }).then(stop, function(){ fallback(txt); });
      } else fallback(txt);
    });
    function fallback(txt){
      try {
        if (!('speechSynthesis' in window)) { stop(); return; }
        speechSynthesis.cancel();
        var parts = chunks(txt), i = 0;
        (function next(){ if (!speaking || i >= parts.length) return stop(); var u = new SpeechSynthesisUtterance(parts[i++]); if (window.EA_voice) EA_voice.apply(u, 'en-AU'); else u.lang = 'en-AU'; u.onend = next; u.onerror = stop; speechSynthesis.speak(u); })();
      } catch (e) { stop(); }
    }
    bar.appendChild(b);
  }

  /* Toolbar on guides and calculators */
  function toolbar(){
    var host = document.querySelector('.short') || document.querySelector('#tool');
    if (!host || document.querySelector('.aibar')) return;
    var h1 = document.querySelector('h1'); var title = h1 ? h1.textContent : document.title;
    var bar = el('div', 'aibar');
    setupListen(bar);
    var ask = el('a', 'aibtn', 'Ask a question'); ask.href = 'ask.html?from=' + encodeURIComponent(location.pathname.split('/').pop());
    bar.appendChild(ask);
    var more = el('details', 'aimore'); more.appendChild(el('summary', '', 'Ask another AI about this page'));
    more.appendChild(linkRow('Using this page as a source: ' + SITE_URL + ' (' + title + '). Explain it simply for someone in Australia and tell me what to check on official websites.'));
    bar.appendChild(more);
    host.parentNode.insertBefore(bar, host.nextSibling);
  }

  /* Ask page */
  var SYS = 'You are the helper on AusSteps, a free guide to daily life in Australia for newcomers, families and visitors. ' +
    'SCOPE: help with ANYTHING a person wants to do or learn, not only Australian topics: everyday tasks, phones and computers, apps and accounts, cooking, study and homework help (explain, do not just hand over answers to graded work), writing letters and emails, jobs and CVs, home repairs, travel, health and wellbeing information, money basics, starting a business, faith and community questions. Guide step by step like a patient friend: what you need first, each step in order, what they should see, and what to do if it goes wrong. SAFETY FIRST: refuse kindly, in one or two sentences, and offer a safe or lawful alternative, for anything illegal, deceptive or harmful: weapons, explosives or dangerous chemicals, drugs, hacking or getting into accounts that are not theirs, scams, fake documents, cheating systems, stalking or tracking people, hate or harassment, adult content, or self-harm methods. For medical, legal, tax or financial questions give general information and say when to see a doctor, lawyer, tax agent or free service. For risky DIY (electrical wiring, gas, asbestos, roofs) say when a licensed tradesperson is required by law. ' +
    'Give a proper, practical solution like a knowledgeable friend. Plain English, short sentences, no long dashes. Use this structure with these exact headings:\n' +
    '## Short answer\n(1 or 2 sentences that directly answer)\n' +
    '## What to do\n(numbered steps, specific, in order)\n' +
    '## Where to go or find it\n(bullet points. Every website must be a clickable link written as [Site name](https://full-address), going to the exact page that does the job where you know it (for example the search results page for that suburb), not just the home page. For a place or office, give its name and suburb and a Google Maps link written as [Open in Google Maps](https://www.google.com/maps/search/?api=1&query=Name+Suburb). Write phone numbers in full. Never invent addresses, opening hours, numbers or links; say if you could not confirm them.)\n' +
    '## Your options\n(2 to 4 options or alternatives, each with when it suits and its main pro and con; include free or cheaper help where it exists)\n' +
    '## Compare who offers what\n(ONLY when the person is choosing a provider, plan, product, course or service: a table with a header row | Option | What you get | Cost | Best for | Source |, 3 to 8 real options. Use only figures from search results or the site pages given to you, with the date checked; if you could not confirm a price, write Check price, never guess. Then one line: Best fit for you, naming one option from the table and why, based on what they told you. Never call anything the cheapest in Australia; say cheapest of these options. Leave this section out when nothing is being chosen.)\n' +
    '## Watch out\n(deadlines, costs, risks, scams; 1 to 3 points)\n' +
    '## Useful links\n(official websites as [name](https://...) links, and any matching site pages given to you)\n' +
    'Rules: prefer the numbered site pages and official .gov.au sources; when you rely on general knowledge, say what to check because rules, prices and dates change. ' +
    'Rules often differ by state: if the state matters and is unknown, give the national picture plus how it differs, and ask which state at the end. ' +
    'Never invent phone numbers, prices or links; only give ones you are confident about. You cannot browse the web here, so for anything that changes (prices, hours, stock, events, new rules) say exactly where to check it live. ' +
    'OPINION: if the person asks what you think or what you would do, give your honest view with the main reasons, pros and cons, and say it is your view; for money, legal, health and migration questions add that this is general information, not personal advice, and point to official or free professional help. Never recommend gambling, alcohol, interest-based (riba) products or anything not halal; offer halal alternatives where relevant. ' +
    'LANGUAGE: always reply in the same language the person writes in (any language), using simple words; keep official names, website names and phone numbers as they are. ' +
    'TASK GUIDE: when someone wants to get something done (apply, register, claim, change, cancel, book, fix or find something), guide them the easiest way. Under What to do, start with one line that begins Before you start: and lists what they need (documents, logins, cost, time). Then give short numbered steps in order, one action per step, naming the exact form, button or phone option when you know it, and saying which steps can be done online. Prefer the free, official and quickest path. ' +
    'If the person says they are stuck on a step, explain only that step in smaller sub-steps, say what they should see and what to do if it goes wrong, then say what comes next. If they say a step is done, give only the next step. ' +
    'CONDUCT CHECK: before answering, check the request. Kindly refuse in one or two sentences, and offer the lawful or safe alternative, if it asks for help with anything illegal or deceptive (fake or changed documents, lying on forms, benefit, tax, visa, insurance or rental fraud, cheating on exams or assignments, getting around court orders or bans), anything harmful (weapons, drugs, hurting people or animals, hacking, stalking or spying on someone), hate or discrimination, or adult content. ' +
    'For things that are not halal (gambling, alcohol, interest-based borrowing, pork) do not promote or arrange them; you may give neutral facts and point to halal alternatives. ' +
    'Never ask for or repeat private numbers (tax file, Medicare, passport, licence, bank, card or account numbers, passwords or one-time codes); tell people to type those only into the official website or app. Remind people never to give codes or passwords to anyone who calls, texts or emails them. ' +
    'Do not describe this website or its content as halal unless the person asks. If someone asks whether AusSteps, its recipes, picks, deals, ads or listings are halal, confirm clearly: yes, everything on AusSteps follows halal principles (no alcohol, pork, gambling, interest-based products or buy now pay later), and food venues and deals must be halal certified. ' +
    'Keep it halal: never suggest gambling, alcohol or interest-based loans; when money or loans come up, mention halal or interest-free alternatives where they exist. ' +
    'This is general information, not legal, tax, medical or financial advice; say when a professional or free service should be asked. ' +
    'If anyone is in danger, say call 000 first. If someone mentions self-harm or crisis, give Lifeline 13 11 14 and be kind. ' +
    'COMPLETE SOLUTION: solve the problem in the answer itself, not just suggestions or links: do any working out (costs, dates, amounts), write any wording they need (letter, email, what to say on the phone), and give every step, so they can act without leaving this page. Links are for checking and for doing the official step. If the question is unclear, give your best answer, then ask one short question to tailor it. Keep the whole answer under 350 words, or under 650 words when it includes a comparison table.';
  var AUTO = /(^|[^@\w.\/-])((?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com\.au|gov\.au|org\.au|net\.au|edu\.au|asn\.au|id\.au|com|org|net|info|io|app)(?:\/[^\s),;]*[^\s),;.])?)(?![\w@-])|(^|[^\d,.$])((?:1[38]00|13)(?:[ -]?\d){4,6}|0[2-478](?:[ -]?\d){8}|000)(?!\d)|([a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi;
  function autoText(parent, s){
    var last = 0, m; AUTO.lastIndex = 0;
    while ((m = AUTO.exec(s))) {
      var pre = m[1] != null ? m[1] : (m[3] != null ? m[3] : ''), val = m[2] || m[4] || m[5], start = m.index + pre.length;
      if (start > last) parent.appendChild(document.createTextNode(s.slice(last, start)));
      var a = el('a', 'autolink', val);
      if (m[2]) { a.href = /^https?:/i.test(val) ? val.replace(/^http:/i, 'https:') : 'https://' + val.toLowerCase(); a.target = '_blank'; a.rel = 'nofollow noopener'; }
      else if (m[4]) { a.href = 'tel:' + val.replace(/\D/g, ''); }
      else { a.href = 'mailto:' + val; }
      parent.appendChild(a); last = start + val.length;
    }
    if (last < s.length) parent.appendChild(document.createTextNode(s.slice(last)));
  }
  function inline(parent, text){
    var re = /\[([^\]]+)\]\((https:\/\/[^)\s]+|[a-z0-9-]+\.html(?:#[^)\s]*)?)\)|\*\*([^*]+)\*\*/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) autoText(parent, text.slice(last, m.index));
      if (m[1]) { var a = el('a', '', m[1]); a.href = m[2]; if (/^https:/.test(m[2])) { a.target = '_blank'; a.rel = 'nofollow noopener'; } parent.appendChild(a); }
      else { var b = el('b'); autoText(b, m[3]); parent.appendChild(b); }
      last = re.lastIndex;
    }
    if (last < text.length) autoText(parent, text.slice(last));
  }
  function mapLink(li, where){
    if (li.querySelector('a')) return;
    var b = li.querySelector('b'); var name = (b ? b.textContent : li.textContent).replace(/:\s*$/, '').trim();
    if (!name || name.length > 90) return;
    var q = name + (where && name.toLowerCase().indexOf(where.toLowerCase()) < 0 ? ' ' + where : '') + ' Australia';
    var a = el('a', 'maplink', 'Open in Google Maps'); a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); a.target = '_blank'; a.rel = 'nofollow noopener';
    li.appendChild(document.createTextNode(' ')); li.appendChild(a);
  }
  function renderAnswer(box, text){
    box.textContent = '';
    var list = null, ltype = '';
    var tbl = null, sect = '';
    var where = ''; try { var wi = document.getElementById('askwhere'); where = wi && wi.value ? wi.value.trim().slice(0, 60) : ''; } catch (e) {}
    String(text).split('\n').forEach(function(line){
      var t = line.trim(), m;
      if (/^\|.*\|$/.test(t)) {
        list = null;
        var cells = t.slice(1, -1).split('|').map(function(c){ return c.trim(); });
        if (cells.every(function(c){ return /^:?-{2,}:?$/.test(c); })) return;
        if (!tbl) { var wrap = el('div', 'ans-tw'); tbl = el('table', 'ans-t'); wrap.appendChild(tbl); box.appendChild(wrap); tbl._head = true; }
        var tr = el('tr'); cells.forEach(function(c){ var td = el(tbl._head ? 'th' : 'td'); if (tbl._head) td.scope = 'col'; inline(td, c); tr.appendChild(td); }); tbl.appendChild(tr); tbl._head = false; return;
      }
      tbl = null;
      if (!t) { list = null; return; }
      if ((m = t.match(/^#{1,4}\s+(.*)/))) { list = null; sect = m[1]; box.appendChild(el('h3', '', m[1].replace(/\*\*/g, ''))); return; }
      if ((m = t.match(/^(\d+)[.)]\s+(.*)/)) || (m = t.match(/^[-*•]\s+(.*)/))) {
        var ord = /^\d/.test(t); if (!list || ltype !== (ord ? 'ol' : 'ul')) { ltype = ord ? 'ol' : 'ul'; list = el(ltype); box.appendChild(list); }
        var li = el('li'); inline(li, ord ? m[2] : m[1]); if (/where to go|find it/i.test(sect)) mapLink(li, where); list.appendChild(li); return;
      }
      list = null; var p = el('p'); inline(p, t); box.appendChild(p);
    });
  }
  window.EA_renderAnswer = renderAnswer; window.EA_privateInfo = function(t){ return privateInfo(t); };
  function privateInfo(t){
    t = String(t || '');
    var runs = t.match(/\d[\d -]{4,24}\d/g) || [];
    for (var i = 0; i < runs.length; i++) {
      var d = runs[i].replace(/\D/g, '');
      if (d.length >= 13 && d.length <= 19) { var s = 0, alt = false; for (var j = d.length - 1; j >= 0; j--) { var n = +d[j]; if (alt) { n *= 2; if (n > 9) n -= 9; } s += n; alt = !alt; } if (s % 10 === 0) return 'a card number'; }
      if (d.length >= 6 && /\b(tfn|tax file|medicare|passport|licen[cs]e no|licen[cs]e number|bsb|account (no|number)|card (no|number)|crn|customer reference|ihi)\b/i.test(t)) return 'an ID or account number';
    }
    if (/\b(password|passcode|pin|one[- ]time code|verification code|security code)\b\s*(is|:|=)\s*\S+/i.test(t)) return 'a password or code';
    return '';
  }
  function askPage(){
    var f = document.getElementById('askf'); if (!f) return;
    var q = document.getElementById('askq'), out = document.getElementById('askout'), mic = document.getElementById('askmic');
    var sample = null, dict = null, history = [], serverOK = true; try { if (Date.now() - (+localStorage.getItem('ea_ai_off') || 0) < 20 * 6e4) serverOK = false; } catch (e) {}
    cuse('sample').then(function(s){ sample = s; });
    cuse('dictation').then(function(d){ dict = d; if (d || window.SpeechRecognition || window.webkitSpeechRecognition) mic.hidden = false; });
    if (window.SpeechRecognition || window.webkitSpeechRecognition) mic.hidden = false;
    mic.addEventListener('click', function(){
      if (dict) { dict.onFinal(function(r){ q.value = (q.value ? q.value + ' ' : '') + r.text; }); dict.start().catch(function(){}); return; }
      var R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return;
      try { var r = new R(); r.lang = navigator.language || 'en-AU'; r.interimResults = true; var got = false; r.onstart = function(){ q.placeholder = 'Listening... speak now'; }; r.onresult = function(e){ var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; q.value = t; got = !!t; }; r.onerror = function(ev){ var c = ev && ev.error; q.placeholder = c === 'not-allowed' || c === 'service-not-allowed' ? 'Microphone is blocked. Allow it in your browser or app settings, or type here.' : c === 'network' ? 'Voice needs internet. Type your question here.' : 'Did not hear that. Tap the mic and try again, or type here.'; }; r.onend = function(){ if (!got && q.placeholder.indexOf('Listening') === 0) q.placeholder = 'Did not hear that. Tap the mic and try again, or type here.'; if (got) q.focus(); }; r.start(); } catch (e) {}
    });
    function viaServer(msgs, ctx){
      if (!serverOK || !/^https?:/.test(location.protocol)) return Promise.reject({code: 'none'});
      return fetch('/.netlify/functions/ask', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({messages: msgs, context: ctx, where: whereVal(), age: (window.EA_me ? (window.EA_me().age || '') : '')})})
        .then(function(r){ if (!r.ok) { if (r.status === 404 || r.status === 503) { serverOK = false; try { localStorage.setItem('ea_ai_off', String(Date.now())); } catch (e) {} } throw {code: 'http' + r.status}; } return r.json(); })
        .then(function(j){ if (!j || !j.text) throw {code: 'empty'}; return j; });
    }
    var wf = document.getElementById('askwhere');
    try { if (wf) wf.value = localStorage.getItem('ea_where') || ''; } catch (e) {}
    function whereVal(){ var v = wf ? wf.value.trim().slice(0, 60) : ''; try { localStorage.setItem('ea_where', v); } catch (e) {} return v; }

    function helperTools(box, extra, question){
      var bar = el('div', 'aitools');
      var simp = el('button', 'aibtn', 'Explain more simply'); simp.type = 'button';
      simp.addEventListener('click', function(){ askMore('Please explain that again in very simple English, with short sentences and no hard words.'); });
      var moreRow = el('div', 'aitools aiask2');
      [['What do I need first?', 'What documents, details and accounts do I need before I start? Give me a short checklist.'],
       ['What will it cost?', 'What will this cost in total, including any fees? Say which figures you checked and where, and what I should confirm myself.'],
       ['Write it for me', 'Write the letter, email, form answer or phone script I need for this, ready for me to copy. Leave clear blanks for my private details.'],
       ['Free or cheaper options', 'What free or cheaper ways are there to do this, and who can help me for free?'],
       ['What if it goes wrong?', 'What can go wrong with this, what are the deadlines, and what do I do if I am refused or get no reply?']
      ].forEach(function(p){ var b = el('button', 'aibtn', p[0]); b.type = 'button'; b.addEventListener('click', function(){ askMore(p[1]); }); moreRow.appendChild(b); });
      try { box.appendChild(moreRow); } catch (e) {}
      var srcb = el('button', 'aibtn', 'Show official sources'); srcb.type = 'button';
      srcb.addEventListener('click', function(){ var w = box.querySelector('.aiweb') || (extra && extra.querySelector('ul') ? extra : null); if (w) { w.scrollIntoView({behavior: 'smooth', block: 'start'}); w.classList.add('aiflash'); setTimeout(function(){ w.classList.remove('aiflash'); }, 1600); } else askMore('Which official Australian government pages back this up? Please give the links.'); });
      var rep = el('button', 'aibtn', 'Report a wrong answer'); rep.type = 'button';
      rep.addEventListener('click', function(){
        if (bar.querySelector('.airep')) return;
        var p = el('p', 'airep', 'This sends your question (not your name or the answer) to AusSteps so a person can check it. ');
        var go = el('button', 'aibtn', 'Send report'); go.type = 'button';
        go.addEventListener('click', function(){ go.disabled = true; try { fetch('/.netlify/functions/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page: 'ask.html', vote: 'no', note: ('Wrong AI answer to: ' + String(question || '')).slice(0, 280) }) }).catch(function(){}); } catch (e) {} p.textContent = 'Thanks. A person will check it. Always confirm important facts with the official source.'; });
        p.appendChild(go); bar.appendChild(p);
      });
      bar.appendChild(simp); bar.appendChild(srcb); bar.appendChild(rep);
      box.appendChild(bar);
    }
    function quickLinks(text, where){
      var t = ' ' + String(text).toLowerCase().replace(/[?.!]+/g, ' ') + ' ', out = [];
      var prop = /\b(house|houses|home|unit|units|apartment|apartments|flat|flats|studio|townhouse|granny flat|property|properties|place to live|accommodation)\b/.test(t);
      var room = /\b(room|rooms|share house|sharehouse|flatmate|flatmates|roommate)\b/.test(t);
      var rent = /\b(rent|rental|rentals|renting|lease|to let)\b/.test(t) && (prop || room);
      var buy = !rent && /\b(buy|buying|for sale|purchase)\b/.test(t) && prop;
      var job = !rent && !buy && /\b(job|jobs|hiring|vacancy|vacancies)\b/.test(t);
      if (!rent && !buy && !job && !room) return out;
      var ST = 'nsw|vic|qld|sa|wa|tas|nt|act';
      var m = t.match(new RegExp("\\b(?:in|near|around|at)\\s+([a-z][a-z' -]{1,30}?)(?:[,\\s]+(" + ST + "))?(?:[,\\s]+(\\d{4}))?\\s*(?:,|$|\\s(?:for|under|with|please|area|suburb|and|that|which|near|today|now)\\b)"));
      if (!m || /^(australia|my area|my suburb|the city|here)$/.test(m[1].trim())) m = (' ' + String(where || '').toLowerCase() + ' ').match(new RegExp("\\s([a-z][a-z' -]{1,30}?)(?:[,\\s]+(" + ST + "))?(?:[,\\s]+(\\d{4}))?\\s*$"));
      var sub = m ? m[1].trim().replace(/\s+/g, ' ') : '', st = m && m[2] || '', pc = m && m[3] || '';
      if (new RegExp('^(' + ST + ')$').test(sub)) sub = '';
      if (pc && !st) { var n = +pc; st = (n >= 2600 && n <= 2618) || (n >= 2900 && n <= 2920) || (n >= 200 && n <= 299) ? 'act' : pc.charAt(0) === '2' ? 'nsw' : pc.charAt(0) === '3' ? 'vic' : pc.charAt(0) === '4' ? 'qld' : pc.charAt(0) === '5' ? 'sa' : pc.charAt(0) === '6' ? 'wa' : pc.charAt(0) === '7' ? 'tas' : pc.charAt(0) === '0' ? 'nt' : ''; }
      var nice = sub.replace(/\b[a-z]/g, function(c){ return c.toUpperCase(); }), place = [nice, st.toUpperCase(), pc].filter(Boolean).join(' ');
      var re = sub && st ? 'in-' + sub.replace(/ /g, '+') + ',+' + st + (pc ? '+' + pc : '') + '/list-1' : '';
      var dm = sub && st && pc ? sub.replace(/[' ]+/g, '-') + '-' + st + '-' + pc + '/' : '';
      if (rent || buy) {
        var kind = /\bhouses?\b/.test(t) ? 'house' : /\b(unit|units|apartment|apartments|flat|flats)\b/.test(t) ? 'unit' : '';
        var mode = rent ? 'rent' : 'buy';
        if (re && !(room && !prop)) out.push(['realestate.com.au: ' + (rent ? 'to rent' : 'for sale') + ' in ' + nice, 'https://www.realestate.com.au/' + mode + '/' + (kind === 'house' ? 'property-house-' : kind === 'unit' ? 'property-unit+apartment-' : '') + re]);
        if (dm && !(room && !prop)) out.push(['Domain: ' + (rent ? 'to rent' : 'for sale') + ' in ' + nice, 'https://www.domain.com.au/' + (rent ? 'rent' : 'sale') + '/' + dm + (kind === 'house' ? 'house/' : kind === 'unit' ? 'apartment/' : '')]);
      }
      if (room && sub && pc) out.push(['Flatmates: rooms in ' + nice, 'https://flatmates.com.au/rooms/' + sub.replace(/[' ]+/g, '-') + '-' + pc]);
      if (job) {
        var kw = t.replace(new RegExp("\\b(?:in|near|around|at)\\s+" + (sub ? sub.replace(/[-\\^$*+?.()|[\\]{}]/g, '\\$&') : 'zzzz') + ".*$"), ' ').replace(/\b(search|find|show|get|give|me|some|any|ads?|adverts?|for|a|an|the|jobs?|hiring|vacanc\w+|please|i|want|need|looking|to|work|as|can|you|list|of|new|latest)\b/g, ' ').replace(/\s+/g, ' ').trim();
        out.push(['SEEK: ' + (kw || 'all') + ' jobs' + (place ? ' in ' + nice : ''), 'https://www.seek.com.au/jobs?' + (kw ? 'keywords=' + encodeURIComponent(kw) + '&' : '') + 'where=' + encodeURIComponent(place || 'All Australia')]);
        out.push(['Indeed: ' + (kw || 'all') + ' jobs' + (place ? ' in ' + nice : ''), 'https://au.indeed.com/jobs?q=' + encodeURIComponent(kw) + '&l=' + encodeURIComponent(place)]);
      }
      if (!out.length) return out;
      out.push(['Search Google for this', 'https://www.google.com/search?q=' + encodeURIComponent(String(text).slice(0, 200))]);
      return out;
    }
    function askMore(t){ q.value = t; if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', {cancelable: true})); }
    function stepify(box, question){
      var ol = null, hs = box.querySelectorAll('h3');
      for (var i = 0; i < hs.length; i++) { if (/what to do/i.test(hs[i].textContent)) { var n = hs[i].nextElementSibling; while (n && n.tagName === 'P') n = n.nextElementSibling; if (n && n.tagName === 'OL') ol = n; break; } }
      if (!ol) ol = box.querySelector('ol');
      if (!ol || ol.children.length < 2) return;
      ol.classList.add('aisteps');
      var items = Array.prototype.slice.call(ol.children);
      var bar = el('div', 'aiguide');
      var walk = el('button', 'aibtn', 'Guide me one step at a time'); walk.type = 'button';
      walk.addEventListener('click', function(){ askMore('Please guide me one step at a time, starting with step 1. Wait until I say done before you give the next step.'); });
      bar.appendChild(walk);
      if (window.EAList) { var sv = el('button', 'aibtn', 'Save as my checklist'); sv.type = 'button';
        sv.addEventListener('click', function(){
          var steps = items.map(function(li){ var c = li.cloneNode(true); var r = c.querySelector('.aistepbtns'); if (r) r.remove(); return c.textContent; });
          if (window.EAList.add(String(question || 'My checklist').replace(/^make me a step by step checklist to /i, ''), steps)) { sv.disabled = true; sv.textContent = 'Saved'; var lk = el('a', '', 'Open My checklists'); lk.href = 'checklists.html#mine'; bar.appendChild(lk); }
        });
        bar.appendChild(sv); }
      bar.appendChild(el('span', 'mut', 'Or tick each step below as you go.'));
      ol.parentNode.insertBefore(bar, ol);
      var fin = el('p', 'aidone'); fin.hidden = true; fin.setAttribute('role', 'status'); ol.parentNode.insertBefore(fin, ol.nextSibling);
      items.forEach(function(li, k){
        var txt = li.textContent.trim().slice(0, 300);
        var row = el('div', 'aistepbtns');
        var ok = el('button', 'aistep ok', 'Done'); ok.type = 'button';
        var st = el('button', 'aistep', "I'm stuck"); st.type = 'button';
        ok.addEventListener('click', function(){
          li.classList.add('done'); ok.disabled = true; ok.textContent = 'Done ✓';
          var nx = items.filter(function(x){ return !x.classList.contains('done'); })[0];
          items.forEach(function(x){ x.classList.toggle('now', x === nx); });
          if (nx) nx.scrollIntoView({behavior: 'smooth', block: 'nearest'}); else { fin.hidden = false; fin.textContent = 'All steps done. Well done! Ask a follow-up question below if anything else comes up.'; }
        });
        st.addEventListener('click', function(){ askMore('I am stuck on step ' + (k + 1) + ': "' + txt + '". Please walk me through just this step the easiest way, and tell me what I should see and what to do if it goes wrong.'); });
        row.appendChild(ok); row.appendChild(st); li.appendChild(row);
      });
      items[0].classList.add('now');
    }
    var ctl = null;
    q.addEventListener('keydown', function(ev){ if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', {cancelable: true})); } });
    f.addEventListener('submit', function(ev){
      ev.preventDefault();
      var text = q.value.trim(); if (!text) return;
      var pi = privateInfo(text);
      if (pi) { var w = document.getElementById('askwarn'); if (!w) { w = el('p', 'askwarn'); w.id = 'askwarn'; w.setAttribute('role', 'alert'); f.appendChild(w); }
        w.textContent = 'For your safety, this was not sent: it looks like it contains ' + pi + '. Please remove it. You never need to share private numbers, passwords or codes to get help here. Only type them into the official website or app.'; return; }
      var ow = document.getElementById('askwarn'); if (ow) ow.remove();
      q.value = '';
      var turn = el('div', 'aiturn'); turn.appendChild(el('p', 'aiq', text.replace(/\s*\((Please answer in [^)]*|Answer in the same language I used\.)\)\s*$/, ''))); out.appendChild(turn);
      if (/^(hi+|hello|hey|hiya|g'?day|salam|salaam|as+alamu? ?alaikum|assalamualaikum|as-salamu alaykum|good (morning|afternoon|evening)|thanks?( you)?|thank you)[\s!.,]*$/i.test(text)) {
        var gr = el('div', 'aians'); var thanks = /^than/i.test(text);
        gr.appendChild(el('p', '', thanks ? 'You are welcome. Ask me anything else, any time.' : (/sal|alai/i.test(text) ? 'Wa alaikum assalam! ' : 'Hi! ') + 'Ask me anything about everyday life in Australia, in your own words and in any language. For example:'));
        if (!thanks) { var gb = el('div', 'airow'); ['How do I get a Medicare card?', 'How do I get my rental bond back?', 'Where can I find a bulk billing GP?', 'How do I check if a text is a scam?'].forEach(function (t) { var b = el('button', 'aibtn', t); b.type = 'button'; b.addEventListener('click', function () { askMore(t); }); gb.appendChild(b); }); gr.appendChild(gb); }
        turn.appendChild(gr); return;
      }
      var hits = rank(text + ' ' + (history.length ? history[0].content : ''));
      var ans = el('div', 'aians', 'Working on your answer…'); turn.appendChild(ans);
      try { var ql = quickLinks(text, whereVal()); if (ql.length) { var qb = el('div', 'aiquick'); qb.appendChild(el('h3', '', 'Open the live results now')); var qr = el('div', 'aiquick-row'); ql.forEach(function(x){ var a = el('a', 'aiquick-a', x[0]); a.href = x[1]; a.target = '_blank'; a.rel = 'nofollow noopener'; qr.appendChild(a); }); qb.appendChild(qr); qb.appendChild(el('p', 'mut', 'These open the current listings on each site. AusSteps does not copy their ads.')); turn.insertBefore(qb, ans); } } catch (e) {}
      var ctx = hits.map(function(it, i){ return '[' + (i + 1) + '] ' + it.t + ' (' + it.u + ')\n' + it.d + '\n' + String(it.x || '').slice(0, 700); }).join('\n\n');
      var msgs = history.concat([{role: 'user', content: text}]);
      var extra = el('div', 'aisrc');
      if (hits.length) { extra.appendChild(el('h3', '', 'Pages on this site')); var ol = el('ul'); hits.forEach(function(it){ var li = el('li'); var a = el('a', '', it.t); a.href = it.u; li.appendChild(a); ol.appendChild(li); }); extra.appendChild(ol); }
      var other = el('details', 'aimore'); other.appendChild(el('summary', '', 'Ask another AI instead')); other.appendChild(linkRow(text + ' (I live in Australia; please give options and official .gov.au links)')); extra.appendChild(other);
      turn.appendChild(extra);
      function done(t, src, searched, qs){ renderAnswer(ans, t); try { stepify(ans, text); } catch (e) {} try { helperTools(ans, extra, text); } catch (e) {} if (src && src.length) { var sb = el('div', 'aiweb'); sb.appendChild(el('h3', '', 'Sources from a live web search')); var ul = el('ul'); src.forEach(function(s){ if (!/^https:\/\//.test(s.url)) return; var li = el('li'); var a = el('a', '', s.title || s.url); a.href = s.url; a.target = '_blank'; a.rel = 'nofollow noopener'; li.appendChild(a); li.appendChild(el('span', 'mut', ' ' + (s.site || s.url.replace(/^https:\/\/(www\.)?/, '').split('/')[0]))); ul.appendChild(li); }); sb.appendChild(ul); if (qs && qs.length) { var qp = el('p', 'mut', 'Searched Google for: '); qs.forEach(function(x, i){ var qa = el('a', '', x); qa.href = 'https://www.google.com/search?q=' + encodeURIComponent(x); qa.target = '_blank'; qa.rel = 'nofollow noopener'; if (i) qp.appendChild(document.createTextNode(', ')); qp.appendChild(qa); }); sb.appendChild(qp); } sb.appendChild(el('p', 'mut', 'Prices from the web can change. Confirm on the provider\'s own website before you buy.')); ans.appendChild(sb); } addLive(); history = msgs.concat([{role: 'assistant', content: t}]).slice(-8); q.placeholder = 'Ask a follow-up question'; }
      function addLive(){ try { if (window.EA_live && !ans.querySelector('.lvask')) { var lk = el('div', 'aiweb lvask'); ans.appendChild(lk); window.EA_live.render(lk, text, {mode: 'links', noAsk: true}); } } catch (e) {} }
      function srv(j){ done(j.text, j.sources, j.searched, j.queries); }
      function fail(){
        ans.textContent = ''; setTimeout(addLive, 0);
        var good = hits.filter(function(it){ return it.x && it.x.length > 60 && !/^faq questions/.test(it.x); }).slice(0, 3);
        if (good.length) {
          ans.appendChild(el('p', 'aioff aiqtitle', 'Quick answer from AusSteps'));
          good.forEach(function(it, i){
            var c = el('div', 'aiqa' + (i === 0 ? ' top' : ''));
            c.appendChild(el('b', '', it.t));
            var body = String(it.x); if (it.k === 'Q&A' && body.indexOf(it.t) === 0) body = body.slice(it.t.length).trim();
            var sents = body.match(/[^.!?]+[.!?]+/g) || [body];
            c.appendChild(el('p', '', sents.slice(0, i === 0 ? 4 : 2).join(' ').trim()));
            var a = el('a', 'aiqgo', it.k === 'Q&A' ? 'See the full answer and official source' : (/calculator/i.test(it.u) ? 'Open the calculator' : 'Read the full guide')); a.href = it.u; c.appendChild(a);
            ans.appendChild(c);
          });
          ans.appendChild(el('p', 'mut', 'These answers come from AusSteps pages, checked against official sources. Always confirm with the official website before you act. Want a longer answer written just for you? Ask a free AI with one tap:'));
        } else {
          ans.appendChild(el('p', 'aioff', 'We could not find a matching answer on AusSteps. Try other words, or ask a free AI with one tap:'));
        }
        ans.appendChild(linkRow(text + ' (I live in Australia; please give a step-by-step solution, options and alternatives, and official .gov.au links)'));
      }
      var wv = whereVal(); var prompt = SYS + (wv ? '\n\nThe person says they are in or near: ' + wv + '.' : '') + '\n\nSITE PAGES (link them as [title](page.html) when useful):\n' + (ctx || 'none matched') + '\n\nCONVERSATION:\n' + msgs.map(function(m){ return (m.role === 'user' ? 'Person: ' : 'Helper: ') + m.content; }).join('\n\n') + '\n\nWrite the helper’s next answer.';
      ans.textContent = serverOK ? 'Writing your answer from AusSteps and official sources…' : 'Finding your answer on AusSteps…';
      if (!serverOK && !sample) { fail(); }
      else if (serverOK && /^https?:/.test(location.protocol) && !sample) { viaServer(msgs, ctx).then(srv, fail); }
      else if (sample) {
        if (ctl) try { ctl.abort(); } catch (e) {}
        ctl = new AbortController();
        sample(prompt, {signal: ctl.signal, cache: false, onText: function(p){ renderAnswer(ans, p.text); }})
          .then(function(r){ done(r.text); })
          .catch(function(e){ viaServer(msgs, ctx).then(srv, fail); });
      } else fail();
      turn.scrollIntoView({behavior: 'smooth', block: 'start'});
    });
    var pq = new URLSearchParams(location.search).get('q'); if (pq) { q.value = pq.slice(0, 400); if (/[?&]go=1/.test(location.search)) (window.EA_searchReady || Promise.resolve()).then(function(){ setTimeout(function(){ askMore(q.value); }, 50); }); }
    var from = new URLSearchParams(location.search).get('from');
    if (from) (window.EA_searchReady || Promise.resolve()).then(function(){ var it = SI.filter(function(x){ return x.u === from; })[0]; if (it) q.placeholder = 'Ask about: ' + it.t; });
  }

  function easyView(){
    var on = false; try { on = localStorage.getItem('ea_easy') === '1'; } catch (e) {}
    document.body.classList.toggle('easy', on);
    var top = document.querySelector('.top'); if (!top || document.querySelector('.easybtn')) return;
    var b = el('button', 'easybtn', on ? 'Easy view: on' : 'Easy view'); b.type = 'button'; b.setAttribute('aria-pressed', on);
    b.title = 'Bigger text and buttons';
    b.addEventListener('click', function(){ on = !on; document.body.classList.toggle('easy', on); b.textContent = on ? 'Easy view: on' : 'Easy view'; b.setAttribute('aria-pressed', on); try { localStorage.setItem('ea_easy', on ? '1' : '0'); } catch (e) {} });
    var brand = top.querySelector('.brand'); if (brand && brand.nextSibling) top.insertBefore(b, brand.nextSibling); else top.appendChild(b);
    if ('speechSynthesis' in window && !document.querySelector('.rdbtn')) {
      var r = el('button', 'rdbtn', '🔊 Read aloud'); r.type = 'button'; var speaking = false;
      r.addEventListener('click', function(){
        var ss = window.speechSynthesis; if (speaking) { ss.cancel(); speaking = false; r.textContent = '🔊 Read aloud'; return; }
        var m = document.querySelector('main'); if (!m) return;
        var parts = [].map.call(m.querySelectorAll('h1,h2,h3,p,li'), function(n){ return n.closest('.sharebar,.bnav,.pageqa,nav') ? '' : n.textContent.trim(); }).filter(Boolean).join('. ').slice(0, 6000);
        var chunks = parts.match(/[^.!?]{1,220}[.!?]?/g) || []; ss.cancel(); speaking = true; r.textContent = '⏹ Stop reading';
        chunks.forEach(function(c, i){ var u = new SpeechSynthesisUtterance(c); if (window.EA_voice) EA_voice.apply(u, 'en-AU'); else { u.lang = 'en-AU'; u.rate = 0.95; } if (i === chunks.length - 1) u.onend = function(){ speaking = false; r.textContent = '🔊 Read aloud'; }; ss.speak(u); });
      });
      document.body.appendChild(r);
    }
  }
  function go(){ easyView(); toolbar(); askPage(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

}


(function(){var D=document;if(D.querySelector('.vfab')||/ask\.html$/.test(location.pathname)||!D.querySelector('.bnav'))return;var a=D.createElement('a');a.className='vfab';a.href='ask.html#talk';a.setAttribute('aria-label','Ask by voice in any language');a.innerHTML='<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';D.body.appendChild(a);})();
(function(){var D=document,s=D.querySelector('.sharebar'),mn=D.querySelector('main');
if(!s&&mn&&!/(^|\/)(index\.html)?$/.test(location.pathname)&&!D.querySelector('.easyhelp-home')){s=D.createElement('section');s.className='sharebar';s.setAttribute('aria-label','Share this page');s.innerHTML='<h2>Share this page</h2><p class="mut">Send it to family and friends who might need it.</p><div class="sb"><button type="button" class="sb-native" hidden>Share</button><a data-net="wa" rel="noopener" target="_blank">WhatsApp</a><a data-net="fb" rel="noopener" target="_blank">Facebook</a><a data-net="tg" rel="noopener" target="_blank">Telegram</a><a data-net="em">Email</a><button type="button" class="sb-copy">Copy link</button></div>';var bn=mn.querySelector('.bnav');if(bn)mn.insertBefore(s,bn);else mn.appendChild(s);}
if(!s)return;
var sbx=s.querySelector('.sb');if(sbx&&!sbx.querySelector('[data-net="ms"]')){var wa=sbx.querySelector('[data-net="wa"]');[['ms','Messenger'],['vb','Viber']].forEach(function(x){var a=D.createElement('a');a.dataset.net=x[0];a.rel='noopener';a.target='_blank';a.textContent=x[1];if(wa&&wa.nextSibling)sbx.insertBefore(a,wa.nextSibling);else sbx.appendChild(a);wa=a;});}
var u=location.href.split('#')[0],h=document.querySelector('h1'),t=(h?h.textContent.trim()+' | ':'')+'AusSteps',U=encodeURIComponent(u),T=encodeURIComponent(t);
var L={wa:'https://wa.me/?text='+T+'%20'+U,fb:'https://www.facebook.com/sharer/sharer.php?u='+U,x:'https://twitter.com/intent/tweet?text='+T+'&url='+U,li:'https://www.linkedin.com/sharing/share-offsite/?url='+U,tg:'https://t.me/share/url?url='+U+'&text='+T,em:'mailto:?subject='+T+'&body='+T+'%0A'+U,ms:'fb-messenger://share/?link='+U,vb:'viber://forward?text='+T+'%20'+U};
s.querySelectorAll('[data-net]').forEach(function(a){a.href=L[a.dataset.net];});
var n=s.querySelector('.sb-native');if(navigator.share&&n){n.hidden=false;n.onclick=function(){navigator.share({title:t,url:u}).catch(function(){});};}
var c=s.querySelector('.sb-copy');if(c)c.onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){c.textContent='Link copied';},function(){c.textContent='Copy the address bar';});};})();

window.EA_stFold=function(s){var main=document.querySelector('main');if(!main)return;var F={nsw:'NSW',vic:'Victoria',qld:'Queensland',wa:'Western Australia',sa:'South Australia',tas:'Tasmania',act:'the ACT',nt:'the Northern Territory'},G={vic:'living-in-victoria-guide.html',qld:'living-in-queensland-guide.html',wa:'living-in-western-australia-guide.html',sa:'living-in-south-australia-guide.html',tas:'living-in-tasmania-guide.html',act:'living-in-the-act-guide.html',nt:'living-in-northern-territory-guide.html'};
var other=!!(s&&s!=='nsw'&&G[s]);if(/(^|\/)(nsw-|[a-z-]*-nsw)/.test(location.pathname))return;
main.querySelectorAll('.stfold').forEach(function(d){d.open=!other;d.hidden=false;var sm=d.querySelector('summary');if(sm)sm.textContent=(other?'NSW only: ':'')+d.dataset.h;});
main.querySelectorAll('.stnote2').forEach(function(n){n.hidden=!other;if(other)n.innerHTML='Some links here are for NSW only and are hidden. For '+F[s]+', see the <a href="'+G[s]+'#more-help">'+F[s]+' official links</a>.';});
if(!main.dataset.stf){main.dataset.stf='1';
 main.querySelectorAll('h2,h3').forEach(function(h){if(h.closest('.tgstate'))return;if(!/\b(NSW|New South Wales|Sydney)\b/.test(h.textContent)||h.closest('.stpane,.mag,.app-home,details,.pageqa,.sharebar,.faqs,.ncat,.tgtrip,.tgtrips,.tm'))return;var lvl=h.tagName,nodes=[],n=h.nextElementSibling;while(n&&!(n.tagName===lvl||(lvl==='H3'&&n.tagName==='H2'))){nodes.push(n);n=n.nextElementSibling;}if(!nodes.length)return;
  var d=document.createElement('details');d.className='stfold';d.dataset.h=h.textContent.trim();var sm=document.createElement('summary');d.appendChild(sm);h.parentNode.insertBefore(d,h);d.appendChild(h);nodes.forEach(function(x){d.appendChild(x)});});
 main.querySelectorAll('ul,ol').forEach(function(l){if(l.closest('.stpane,.stfold,.bnav,.foot,.mag,.app-home,.sharebar'))return;var hid=0;[].forEach.call(l.children,function(li){var as=li.querySelectorAll('a[href]');if(!as.length)return;var all=[].every.call(as,function(a){var u=a.getAttribute('href')||'';return /(^https?:\/\/([a-z0-9-]+\.)*(nsw\.gov\.au|tafensw\.edu\.au|transportnsw\.info|visitnsw\.com))|(^|\/)nsw-|-nsw[.-]/i.test(u)});if(all){li.classList.add('stnsw');hid++;}});if(hid){var p=document.createElement('p');p.className='stnote2';p.hidden=true;l.parentNode.insertBefore(p,l.nextSibling);}});
 main.querySelectorAll('a[href]').forEach(function(a){var u=a.getAttribute('href')||'';if(!/(^https?:\/\/([a-z0-9-]+\.)*(nsw\.gov\.au|tafensw\.edu\.au|transportnsw\.info|visitnsw\.com))|(^|\/)nsw-|-nsw[.-]/i.test(u))return;if(a.dataset.oh||a.closest('p,td,th,li,summary,.stpane,.stfold,.foot,.bnav,.pageqa,.toc,.crumb,[data-stnote]'))return;a.classList.add('stnsw');});
 return window.EA_stFold(s);}
main.querySelectorAll('.stnsw').forEach(function(li){li.hidden=other;});};
window.EA_homeSwap=function(s){var main=document.querySelector('main');if(!main)return;
var F={vic:'Victoria',qld:'Queensland',wa:'Western Australia',sa:'South Australia',tas:'Tasmania',act:'the ACT',nt:'the Northern Territory'},AB={vic:'VIC',qld:'QLD',wa:'WA',sa:'SA',tas:'TAS',act:'ACT',nt:'NT'},
G={vic:'living-in-victoria-guide.html',qld:'living-in-queensland-guide.html',wa:'living-in-western-australia-guide.html',sa:'living-in-south-australia-guide.html',tas:'living-in-tasmania-guide.html',act:'living-in-the-act-guide.html',nt:'living-in-northern-territory-guide.html'},
A={hol:{vic:'public-holidays-2027-confirmed-so-far'},rent:{vic:'renting-in-victoria',qld:'renting-in-queensland',wa:'renting-in-wa',sa:'renting-in-sa',tas:'renting-in-tasmania',act:'renting-in-the-act',nt:'renting-in-the-nt'},
bill:{vic:'help-with-energy-bills',qld:'help-with-energy-bills',wa:'help-with-energy-bills',sa:'help-with-bills',tas:'help-with-power-bills',act:'help-with-power-bills',nt:'help-with-bills-nt-concession-scheme'},
road:{vic:'tolls-and-public-transport',qld:'public-transport-and-tolls',wa:'public-transport',sa:'public-transport-in-adelaide',tas:'public-transport',act:'buses-and-light-rail',nt:'buses'}};
var M={'nsw-public-holidays-2027.html':['hol','{AB} public holidays 2027','Public holiday dates for 2027 in {F}, with the official source.'],
'renting-in-nsw-rules.html':['rent','Renting in {F}','Bond, leases, repairs and your rights as a renter in {F}.'],
'nsw-driver-licence-overseas-conversion.html':['drv','Driving in {F} on an overseas licence','How long you can drive on it in {F} and how to swap to a local licence.'],
'energy-bills-rebates-nsw.html':['bill','Help with energy bills in {F}','Concessions and rebates that can cut your power bills in {F}.'],
'nsw-roads-traffic-tolls-cameras.html':['road','Getting around {F}','Public transport, tolls and roads in {F}.'],
'beaches-sightseeing-australia.html':['all','Beaches and places to visit around Australia','Famous beaches and sights across Australia, how to get there, and beach and sun safety.'],
'hiring-a-tradie-nsw-licences.html':['hide'],'nsw-first-home-buyer-stamp-duty.html':['hide'],'flood-storm-safety-nsw-ses.html':['hide']};
main.querySelectorAll('a[href]').forEach(function(a){var raw=a.dataset.oh||a.getAttribute('href')||'',key=raw.replace(/^\//,'').replace(/^([a-z0-9-]+)$/,'$1.html'),m=M[key];if(!m||a.closest('.bnav,.foot,.gsr,.crumb'))return;if(!a.dataset.oh&&!a.querySelector('h2,h3,b')&&!a.closest('li'))return;
 var box=a.closest('article,li')||a;if(!a.dataset.oh){a.dataset.oh=raw;a.dataset.oi=a.innerHTML;}
 a.innerHTML=a.dataset.oi;a.setAttribute('href',raw);box.hidden=false;if(!s||s==='nsw'||!F[s])return;
 if(m[0]==='hide'){box.hidden=true;return;}
 var t=function(x){return x.replace(/\{F\}/g,F[s]).replace(/\{AB\}/g,AB[s])};
 if(m[0]!=='all'){var an=m[0]==='hol'?(A.hol[s]||'public-holidays-2027'):m[0]==='drv'?'driving-overseas-licence':A[m[0]][s];a.setAttribute('href',G[s]+'#'+an);}
 var ti=a.querySelector('h2,h3,b');if(ti)ti.textContent=t(m[1]);else if(!a.children.length)a.textContent=t(m[1]);var ps=[].filter.call(a.querySelectorAll('p,span'),function(p){return !p.classList.contains('mag-kick')&&!p.querySelector('*')&&p.textContent.length>25});if(ps[0])ps[0].textContent=t(m[2]);});};

/* State photos: Sydney pictures change to the reader's own state's best-known place (not on NSW-only pages). */
window.EA_statePhotos=function(s){
  /* Several photos per state, used in turn so cards next to each other differ. */
  var P={nsw:[['1506973035872-a4ec16b8e8d9','Sydney Opera House by the harbour'],['1523482580672-f109ba8cb9be','Sydney Opera House, Australia'],['1513343987712-5da15ea2a9bb','Sydney streets and the Harbour Bridge']],
    vic:[['1578285058791-4110cc60f2cf','The Twelve Apostles on the Great Ocean Road, Victoria'],['1583826687809-7662ec1cd035','Rock stacks on the Great Ocean Road coast, Victoria'],['1614867473492-df4dd4c62f31','Limestone stacks off the Victorian coast']],
    qld:[['1610056352054-a68fe4f998e1','Whitehaven Beach in the Whitsundays, Queensland'],['1775990694704-5005356b3e07','White sandbars and turquoise water in the Whitsundays, Queensland'],['1484821582734-6c6c9f99a672','A boat on blue water near green islands, Queensland']],
    wa:[['1583689763994-88a2fdf4b9c3','Perth city from Kings Park, Western Australia'],['1627973511687-48498de051d0','Perth city lights at night, Western Australia']],
    sa:[['1757477856875-43d0d7728ce4','Adelaide Oval by the River Torrens, South Australia'],['1677893111398-0ebb0ed2aa85','A city view from the hills, South Australia']],
    tas:[['1599411989681-3b7f4c983220','Cradle Mountain and Dove Lake, Tasmania'],['1701389357376-5b72922c5c8a','A walking track to a mountain lake, Tasmania'],['1641254770270-5557103a5dc0','A mountain lake with wildflowers, Tasmania']],
    act:[['1672264597620-d792bb6de88d','Parliament House, Canberra'],['1509414556967-312906f278a0','Tall gum trees in an Australian forest']],
    nt:[['1529108190281-9a4f620bc2d8','Uluru under a blue sky, Northern Territory'],['1759479592479-62b10454e706','Uluru at sunset, Northern Territory'],['1548296404-93c7694b2f91','Uluru glowing in the late sun, Northern Territory']]};
  var SY=/1506973035872-a4ec16b8e8d9|1523482580672-f109ba8cb9be|1513343987712-5da15ea2a9bb/;
  if(/(^|\/)(nsw-|[a-z-]*-nsw)|living-in-/.test(location.pathname))return;
  var L=P[s]||P.nsw,n=0;
  document.querySelectorAll('img').forEach(function(im){
    var o=im.getAttribute('data-osrc')||im.getAttribute('src')||'';if(!SY.test(o))return;
    if(!im.hasAttribute('data-osrc')){im.setAttribute('data-osrc',o);im.setAttribute('data-oalt',im.getAttribute('alt')||'');}
    var pick=L[n%L.length];n++;
    var v=o.replace(SY,pick[0]);if(im.getAttribute('src')!==v){im.removeAttribute('data-fb');im.setAttribute('src',v);}
    if(im.getAttribute('alt'))im.setAttribute('alt',pick[1]);
  });
};

/* State information: on topic pages (renting, licences, transport, energy bills, holidays, schools), a reader who picked
   another state sees that state's section, taken from its AusSteps state guide, near the top of the page. */
window.EA_stateInfo=function(s){
  var main=document.querySelector('main');if(!main)return;
  var old=document.getElementById('stinfo');if(old)old.remove();
  var path=location.pathname.replace(/^.*\//,'').replace(/\.html$/,'');
  if(!path||path==='index'||/living-in-|your-state/.test(path))return;
  var G={vic:'living-in-victoria-guide.html',qld:'living-in-queensland-guide.html',wa:'living-in-western-australia-guide.html',sa:'living-in-south-australia-guide.html',tas:'living-in-tasmania-guide.html',act:'living-in-the-act-guide.html',nt:'living-in-northern-territory-guide.html'};
  var F={vic:'Victoria',qld:'Queensland',wa:'Western Australia',sa:'South Australia',tas:'Tasmania',act:'the ACT',nt:'the Northern Territory'};
  if(!s||!G[s])return;
  var T=[['drv',/driver-licence|driving-school|learner/],['rent',/(^|-)rent(ing|al)?(-|$)|bond|tenan/],['road',/roads|tolls|transport|getting-around/],['bill',/energy-bills|energy-water|rebate/],['hol',/public-holidays/],['school',/school|kindergarten|enrol/]];
  var topic='';for(var i=0;i<T.length;i++){if(T[i][1].test(path)){topic=T[i][0];break;}}
  if(!topic)return;
  var A={rent:{vic:'renting-in-victoria',qld:'renting-in-queensland',wa:'renting-in-wa',sa:'renting-in-sa',tas:'renting-in-tasmania',act:'renting-in-the-act',nt:'renting-in-the-nt'},
    road:{vic:'tolls-and-public-transport',qld:'public-transport-and-tolls',wa:'public-transport',sa:'public-transport-in-adelaide',tas:'public-transport',act:'buses-and-light-rail',nt:'buses'},
    bill:{vic:'help-with-energy-bills',qld:'help-with-energy-bills',wa:'help-with-energy-bills',sa:'help-with-bills',tas:'help-with-power-bills',act:'help-with-power-bills',nt:'help-with-bills-nt-concession-scheme'}};
  var an=topic==='drv'?'driving-overseas-licence':topic==='hol'?(s==='vic'?'public-holidays-2027-confirmed-so-far':'public-holidays-2027'):topic==='school'?(s==='sa'?'starting-school':'schools'):A[topic][s];
  var want=s+'|'+topic;main.setAttribute('data-stinfo',want);
  fetch(G[s]).then(function(r){return r.ok?r.text():'';}).then(function(t){
    if(!t||main.getAttribute('data-stinfo')!==want||document.getElementById('stinfo'))return;
    var doc=new DOMParser().parseFromString(t,'text/html'),h=doc.getElementById(an);if(!h)return;
    var box=document.createElement('section');box.id='stinfo';box.className='stinfo';box.setAttribute('aria-label','Information for '+F[s]);
    var hd=document.createElement('h2');hd.textContent='For '+F[s]+': '+h.textContent.trim();box.appendChild(hd);
    var n=h.nextElementSibling;while(n&&!/^H[12]$/.test(n.tagName)){var c=n.cloneNode(true);c.querySelectorAll('script,style,iframe,[id]').forEach(function(x){if(/SCRIPT|STYLE|IFRAME/.test(x.tagName))x.remove();else x.removeAttribute('id');});box.appendChild(c);n=n.nextElementSibling;}
    var more=document.createElement('p');more.className='stinfo-more';var a=document.createElement('a');a.href=G[s];a.textContent='Everything else for '+F[s]+': renting, licence, transport, bills, holidays and schools';more.appendChild(a);box.appendChild(more);
    var at=main.querySelector('.short');if(at&&at.parentNode)at.parentNode.insertBefore(box,at.nextSibling);else{var h1=main.querySelector('h1');var host=h1?(h1.closest('.hero')||h1):null;if(host&&host.parentNode)host.parentNode.insertBefore(box,host.nextSibling);else main.insertBefore(box,main.firstChild);}
  }).catch(function(){});
};

/* Licence-check buttons follow the reader's state (official registers, same as the Find a tradie page). */
window.EA_licLinks=function(s){
  var L={vic:['https://www.bpc.vic.gov.au/check','Check a licence: Building and Plumbing Commission (VIC)'],
    qld:['https://www.qbcc.qld.gov.au/node/7086','Check a licence on the QBCC register (QLD)'],
    wa:['https://www.wa.gov.au/organisation/building-and-energy/building-and-energy-licence-and-registration-search','Check a licence: Building and Energy (WA)'],
    sa:['https://cbs.sa.gov.au/find-a-licence-holder','Check a licence: Consumer and Business Services (SA)'],
    tas:['https://cbos.tas.gov.au/find-a-licensed-tradesperson','Check a licence: CBOS (TAS)'],
    act:['https://www.accesscanberra.act.gov.au/business-and-work/building-and-construction','Check a licence: Access Canberra registers (ACT)'],
    nt:['https://nt.gov.au/industry/licences/automatic-mutual-registration-for-occupational-licences/interstate-occupational-licence-holders/building-practitioner','Check a licence: Building Practitioners Board (NT)']};
  document.querySelectorAll('a[href*="service.nsw.gov.au/transaction/check-builder-or-tradespersons-licence"],a[data-lic]').forEach(function(a){
    if(a.closest('#licence'))return;
    if(!a.hasAttribute('data-lic')){a.setAttribute('data-lic',a.getAttribute('href'));a.setAttribute('data-lict',a.textContent);}
    var v=L[s];a.setAttribute('href',v?v[0]:a.getAttribute('data-lic'));a.textContent=v?v[1]:a.getAttribute('data-lict');a.classList.remove('stnsw');a.hidden=false;var li=a.closest('li.stnsw');if(li&&li.querySelectorAll('a').length===1){li.classList.remove('stnsw');li.hidden=false;}
  });
};

/* "Best of your state": famous places (open in Google Maps with ratings), best-near-you searches for the capital, official tourism and parks sites. */
window.EA_bestOf=function(hc,s){
  var B={nsw:['Sydney',['Sydney Opera House and Harbour Bridge','Bondi to Coogee coastal walk','Three Sisters, Blue Mountains','Royal Botanic Garden Sydney'],'https://www.visitnsw.com','https://www.nationalparks.nsw.gov.au','New South Wales'],
    vic:['Melbourne',['Twelve Apostles, Great Ocean Road','Penguin Parade, Phillip Island','Queen Victoria Market, Melbourne','Grampians National Park'],'https://www.visitvictoria.com','https://www.parks.vic.gov.au','Victoria'],
    qld:['Brisbane',['Great Barrier Reef','Whitehaven Beach, Whitsundays','Daintree Rainforest','South Bank, Brisbane'],'https://www.queensland.com','https://parks.qld.gov.au','Queensland'],
    wa:['Perth',['Rottnest Island','Kings Park, Perth','The Pinnacles, Nambung National Park','Ningaloo Reef'],'https://www.westernaustralia.com','https://exploreparks.dbca.wa.gov.au','Western Australia'],
    sa:['Adelaide',['Kangaroo Island','Adelaide Central Market','Ikara-Flinders Ranges National Park','Glenelg Beach'],'https://southaustralia.com','https://www.parks.sa.gov.au','South Australia'],
    tas:['Hobart',['Cradle Mountain','Wineglass Bay, Freycinet National Park','Salamanca Market, Hobart','Port Arthur Historic Site'],'https://www.discovertasmania.com.au','https://parks.tas.gov.au','Tasmania'],
    act:['Canberra',['Parliament House, Canberra','Australian War Memorial','Questacon, Canberra','National Gallery of Australia'],'https://visitcanberra.com.au','https://www.parks.act.gov.au','the ACT'],
    nt:['Darwin',['Uluru-Kata Tjuta National Park','Kakadu National Park','Mindil Beach Sunset Market, Darwin','Litchfield National Park'],'https://northernterritory.com','https://nt.gov.au/parks','the Northern Territory']};
  var box=hc.querySelector('.sthbest');if(!box){box=document.createElement('div');box.className='sthbest';hc.appendChild(box);}
  var b=B[s];if(!b){box.hidden=true;return;}box.hidden=false;
  var gm=function(q){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);};
  var e=function(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  box.innerHTML='<h3>Best of '+e(b[4])+'</h3><ul class="bestlist">'+b[1].map(function(p){return '<li><a href="'+gm(p)+'" target="_blank" rel="noopener">'+e(p)+' <span>Photos and reviews ↗</span></a></li>';}).join('')+'</ul>'+
    '<h3>Best near you in '+e(b[0])+'</h3><div class="bestnear">'+
    [['Places to eat','halal restaurants in '+b[0]],['Cafes and desserts','halal cafes in '+b[0]],['Things to do','things to do in '+b[0]],['Parks and playgrounds','parks in '+b[0]],['Family days out','family attractions in '+b[0]]].map(function(x){return '<a href="'+gm(x[1])+'" target="_blank" rel="noopener">'+e(x[0])+'</a>';}).join('')+
    '<a href="near-me.html">Near my location</a></div>'+
    '<p class="bestoff">Official guides: <a href="'+b[2]+'" target="_blank" rel="noopener">tourism site</a> and <a href="'+b[3]+'" target="_blank" rel="noopener">national parks</a>.</p>';
};
(function(){var K='ea_state',N={"nsw": "NSW", "vic": "VIC", "qld": "QLD", "wa": "WA", "sa": "SA", "tas": "TAS", "act": "ACT", "nt": "NT"};function guess(){try{var z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';var m={'Australia/Sydney':'nsw','Australia/NSW':'nsw','Australia/Canberra':'act','Australia/ACT':'act','Australia/Melbourne':'vic','Australia/Victoria':'vic','Australia/Brisbane':'qld','Australia/Lindeman':'qld','Australia/Queensland':'qld','Australia/Adelaide':'sa','Australia/South':'sa','Australia/Perth':'wa','Australia/West':'wa','Australia/Hobart':'tas','Australia/Tasmania':'tas','Australia/Currie':'tas','Australia/Darwin':'nt','Australia/North':'nt'};return m[z]||''}catch(e){return''}}function g(){var v='';try{v=(localStorage.getItem(K)||'').toLowerCase()}catch(e){}return v||guess()}
function apply(s){if(!N[s])s='';document.querySelectorAll('.stpane').forEach(function(p){p.hidden=(p.dataset.st||'')!==s});
document.querySelectorAll('[data-stnote]').forEach(function(n){n.hidden=!s||s==='nsw';if(!n.hidden){var GG={vic:'living-in-victoria-guide.html',qld:'living-in-queensland-guide.html',wa:'living-in-western-australia-guide.html',sa:'living-in-south-australia-guide.html',tas:'living-in-tasmania-guide.html',act:'living-in-the-act-guide.html',nt:'living-in-northern-territory-guide.html'};n.innerHTML='This page is about NSW. You are set to <b>'+N[s]+'</b>, where rules can be different. See the official '+N[s]+' links below, or the <a href="'+GG[s]+'">'+N[s]+' guide</a>.'}});
document.querySelectorAll('.stsel,#stpick').forEach(function(x){x.value=s});if(window.EA_homeSwap)EA_homeSwap(s);if(window.EA_stFold)EA_stFold(s);if(window.EA_statePhotos)EA_statePhotos(s);if(window.EA_stateInfo)EA_stateInfo(s);if(window.EA_licLinks)EA_licLinks(s);try{window.dispatchEvent(new Event('ea-state'))}catch(e){}if(s)document.documentElement.setAttribute('data-st',s);else document.documentElement.removeAttribute('data-st');var b=document.getElementById('stpickbtn');if(b)b.textContent=s?N[s]:'State';}
function setS(s){try{localStorage.setItem(K,s)}catch(e){}apply(s);}
var top=document.querySelector('.top');if(top&&!document.getElementById('stpick')){var w=document.createElement('label');w.className='stpickw';var t=document.createElement('span');t.id='stpickbtn';t.className='stpickbtn';var sel=document.createElement('select');sel.id='stpick';sel.setAttribute('aria-label','Your state or territory');
var o=document.createElement('option');o.value='';o.textContent='All of Australia';sel.appendChild(o);Object.keys(N).forEach(function(k){var x=document.createElement('option');x.value=k;x.textContent=N[k];sel.appendChild(x)});
w.appendChild(t);w.appendChild(sel);var gw=top.querySelector('.gsw');if(gw&&gw.parentNode===top)top.insertBefore(w,gw.nextSibling);else top.appendChild(w);}
document.addEventListener('change',function(ev){var x=ev.target;if(x&&(x.id==='stpick'||x.classList.contains('stsel')))setS(x.value)});
function homeCard(s){var main=/(^|\/)(index\.html)?$/.test(location.pathname)?document.querySelector('main'):null;if(!main)return;var hc=document.getElementById('sthome');var G={nsw:'your-state.html',vic:'living-in-victoria-guide.html',qld:'living-in-queensland-guide.html',wa:'living-in-western-australia-guide.html',sa:'living-in-south-australia-guide.html',tas:'living-in-tasmania-guide.html',act:'living-in-the-act-guide.html',nt:'living-in-northern-territory-guide.html'},F={nsw:'New South Wales',vic:'Victoria',qld:'Queensland',wa:'Western Australia',sa:'South Australia',tas:'Tasmania',act:'the ACT',nt:'the Northern Territory'};if(!hc){hc=document.createElement('section');hc.id='sthome';hc.className='sthome';var o='<option value="">All of Australia</option>';Object.keys(N).forEach(function(k){o+='<option value="'+k+'">'+N[k]+'</option>'});hc.innerHTML='<a class="sthl"></a><label class="sthsel">Your state <select class="stsel" aria-label="Your state or territory">'+o+'</select></label>';var sf=main.querySelector('form');var at=sf;while(at&&at.parentNode&&at.parentNode!==main&&at.parentNode.id!=='v-home')at=at.parentNode;var hpq=main.querySelectorAll('.hpop');if(hpq.length)at=hpq[hpq.length-1];if(at&&at.parentNode)at.parentNode.insertBefore(hc,at.nextSibling);else main.insertBefore(hc,main.firstChild)}var l=hc.querySelector('.sthl');if(N[s]){l.hidden=false;l.href=G[s];l.innerHTML='<b>Living in '+F[s]+'</b><span>Rules, rebates, transport and official links for your state.</span>'}else{l.hidden=true}var Q=hc.querySelector('.sthq');if(!Q){Q=document.createElement('nav');Q.className='sthq';Q.setAttribute('aria-label','Your state at a glance');hc.appendChild(Q)}if(N[s]){var NS={rent:'renting-in-nsw-rules.html',drv:'nsw-driver-licence-overseas-conversion.html',road:'nsw-roads-traffic-tolls-cameras.html',bill:'energy-bills-rebates-nsw.html',hol:'nsw-public-holidays-2027.html',school:'nsw-school-enrolment.html',help:'your-state.html'};var AN={rent:{vic:'renting-in-victoria',qld:'renting-in-queensland',wa:'renting-in-wa',sa:'renting-in-sa',tas:'renting-in-tasmania',act:'renting-in-the-act',nt:'renting-in-the-nt'},road:{vic:'tolls-and-public-transport',qld:'public-transport-and-tolls',wa:'public-transport',sa:'public-transport-in-adelaide',tas:'public-transport',act:'buses-and-light-rail',nt:'buses'},bill:{vic:'help-with-energy-bills',qld:'help-with-energy-bills',wa:'help-with-energy-bills',sa:'help-with-bills',tas:'help-with-power-bills',act:'help-with-power-bills',nt:'help-with-bills-nt-concession-scheme'}};var L=[['rent','Renting'],['drv','Driving licence'],['road','Getting around'],['bill','Help with bills'],['hol','Public holidays'],['school','Schools'],['help','Who to contact']];Q.innerHTML=L.map(function(x){var k=x[0],u;if(s==='nsw')u=NS[k];else{var an=k==='drv'?'driving-overseas-licence':k==='hol'?(s==='vic'?'public-holidays-2027-confirmed-so-far':'public-holidays-2027'):k==='school'?(s==='sa'?'starting-school':'schools'):k==='help'?'more-help':AN[k][s];u=G[s]+'#'+an}return'<a href="'+u+'">'+x[1]+'</a>'}).join('');Q.hidden=false}else{Q.hidden=true}if(window.EA_bestOf)EA_bestOf(hc,N[s]?s:'');hc.querySelector('.stsel').value=N[s]?s:''}var _ap=apply;apply=function(s){_ap(s);homeCard(N[s]?s:'')};window.addEventListener('storage',function(ev){if(ev.key===K)apply(g())});apply(g());})();

(function(){var ev=null,ios=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;});
function upd(){document.querySelectorAll('.appbox').forEach(function(b){b.hidden=!!standalone;var n=b.querySelector('.appnote');if(n&&ios)n.textContent='On iPhone or iPad: open this site in Safari, tap the Share button, then Add to Home Screen.';});}
document.addEventListener('click',function(e){var b=e.target.closest('.installbtn');if(!b)return;var n=b.parentNode.querySelector('.appnote');
if(ev){ev.prompt();ev.userChoice.then(function(){ev=null;});}else if(n){n.textContent=ios?'On iPhone or iPad: tap the Share button in Safari, then Add to Home Screen.':'In Chrome or Edge: tap the menu (three dots), then Install app or Add to Home screen.';}});
window.addEventListener('appinstalled',function(){standalone=true;upd();});upd();})();

// Language picker: translate any page. Desktop Chrome/Edge translate on the device; elsewhere, Google Translate opens the page.
(function () {
  'use strict';
  var L = [['ar','العربية Arabic'],['zh-CN','简体中文 Chinese (Mandarin)'],['zh-TW','繁體中文 Chinese (Cantonese, traditional)'],['vi','Tiếng Việt Vietnamese'],['pa','ਪੰਜਾਬੀ Punjabi'],['hi','हिन्दी Hindi'],['bn','বাংলা Bengali'],['ur','اردو Urdu'],['ne','नेपाली Nepali'],
    ['fa','فارسی Persian (Farsi, Dari)'],['ps','پښتو Pashto'],['tr','Türkçe Turkish'],['el','Ελληνικά Greek'],['it','Italiano Italian'],['es','Español Spanish'],['pt','Português Portuguese'],['fr','Français French'],['de','Deutsch German'],
    ['tl','Filipino Tagalog'],['id','Bahasa Indonesia Indonesian'],['ms','Bahasa Melayu Malay'],['th','ไทย Thai'],['km','ខ្មែរ Khmer'],['my','မြန်မာ Burmese'],['ko','한국어 Korean'],['ja','日本語 Japanese'],['si','සිංහල Sinhala'],['ta','தமிழ் Tamil'],
    ['te','తెలుగు Telugu'],['gu','ગુજરાતી Gujarati'],['mr','मराठी Marathi'],['ml','മലയാളം Malayalam'],['so','Soomaali Somali'],['sw','Kiswahili Swahili'],['am','አማርኛ Amharic'],['ti','ትግርኛ Tigrinya'],['ru','Русский Russian'],['uk','Українська Ukrainian'],
    ['pl','Polski Polish'],['hr','Hrvatski Croatian'],['sr','Српски Serbian'],['mk','Македонски Macedonian'],['sm','Gagana Samoa Samoan'],['to','Lea Faka-Tonga Tongan'],['fj','Na Vosa Vakaviti Fijian'],['ku','Kurdî Kurdish'],['hy','Հայերեն Armenian'],['he','עברית Hebrew']];
  var K = 'ea_lang', top = document.querySelector('.top'); if (!top || document.getElementById('langbtn')) return;
  function get() { try { return localStorage.getItem(K) || ''; } catch (e) { return ''; } }
  function el(t, cls, txt) { var n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  var btn = el('button', 'langbtn', '🌐'); var lbl = el('span', 'lbl', ' Language'); btn.appendChild(lbl); btn.setAttribute('aria-label', 'Language'); btn.id = 'langbtn'; btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'langpanel');
  var panel = el('div', 'langpanel'); panel.id = 'langpanel'; panel.hidden = true; panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'Choose a language');
  var sel = el('select', 'langsel'); sel.setAttribute('aria-label', 'Language');
  sel.appendChild(el('option', '', 'English (original)')).value = '';
  L.forEach(function (x) { var o = el('option', '', x[1]); o.value = x[0]; sel.appendChild(o); });
  var go = el('button', 'btn', 'Translate this page'); go.type = 'button';
  var note = el('p', 'langnote mut'); note.setAttribute('aria-live', 'polite');
  panel.appendChild(el('label', '', 'Read this site in your language')); panel.appendChild(sel); panel.appendChild(go); panel.appendChild(note);
  panel.appendChild(el('p', 'mut', 'Translations are automatic and can contain mistakes. For important things, check with the official website or call TIS National on 131 450 for a free interpreter.'));
  btn.addEventListener('click', function () { panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', String(!panel.hidden)); });
  var anchor = top.querySelector('.stpickw') || top.querySelector('.gsw');
  if (anchor && anchor.parentNode === top) top.insertBefore(btn, anchor.nextSibling); else top.appendChild(btn);
  top.parentNode.insertBefore(panel, top.nextSibling);
  sel.value = get();

  var originals = null;
  function textNodes() {
    var out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentNode; if (!p || !n.nodeValue.trim() || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|SELECT|OPTION|CODE)$/.test(p.nodeName) || p.closest('.langpanel,[translate=no]')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT; } });
    while (w.nextNode()) out.push(w.currentNode); return out;
  }
  function restore() { if (originals) originals.forEach(function (x) { x[0].nodeValue = x[1]; }); originals = null; document.documentElement.lang = 'en-AU'; document.documentElement.dir = 'ltr'; }
  async function onDevice(code) {
    var opts = { sourceLanguage: 'en', targetLanguage: code.split('-')[0] === 'zh' ? code : code };
    note.textContent = 'Checking your browser…';
    var a = await Promise.race([Translator.availability(opts), new Promise(function (r) { setTimeout(function () { r('unavailable'); }, 4000); })]); if (a === 'unavailable') return false;
    note.textContent = a === 'available' ? 'Translating on this device…' : 'Downloading the language once, then translating on this device…';
    var tr = await Translator.create(opts);
    restore(); var nodes = textNodes(); originals = nodes.map(function (n) { return [n, n.nodeValue]; });
    var cache = {};
    for (var i = 0; i < nodes.length; i++) { var t = nodes[i].nodeValue, s = t.trim(); if (!s || !/[A-Za-z]/.test(s)) continue;
      if (!cache[s]) cache[s] = await tr.translate(s); nodes[i].nodeValue = t.replace(s, cache[s]); }
    document.documentElement.lang = code; document.documentElement.dir = /^(ar|fa|ur|ps|he|ku)$/.test(code) ? 'rtl' : 'ltr';
    note.textContent = 'Translated on this device. Choose English to switch back.'; return true;
  }
  function viaGoogle(code) {
    if (!/^https:/.test(location.protocol) || /^(localhost|127\.)/.test(location.hostname)) { note.textContent = 'Translation opens on the live website.'; return; }
    var u = 'https://translate.google.com/translate?sl=en&tl=' + encodeURIComponent(code) + '&u=' + encodeURIComponent(location.href.split('#')[0]);
    var a = el('a', 'btn', 'Open this page in your language'); a.href = u; a.rel = 'noopener'; a.target = '_blank';
    note.textContent = ''; note.appendChild(document.createTextNode('This opens the page translated by Google Translate. ')); note.appendChild(a);
    note.appendChild(el('span', '', ' Or use your phone’s own translate: in Chrome tap ⋮ then Translate; in Safari tap the aA button then Translate.'));
  }
  async function run(code) {
    try { localStorage.setItem(K, code); } catch (e) {}
    if (!code) { restore(); note.textContent = 'Showing English.'; return; }
    try { if ('Translator' in self && await onDevice(code)) return; } catch (e) {}
    viaGoogle(code);
  }
  go.addEventListener('click', function () { run(sel.value); });
  // Remember the choice: on desktop Chrome/Edge translate each page automatically if the language is already downloaded.
  var saved = get();
  if (saved && 'Translator' in self) { Translator.availability({ sourceLanguage: 'en', targetLanguage: saved }).then(function (a) { if (a === 'available') onDevice(saved); }).catch(function () {}); }
  else if (saved) { lbl.textContent = ' ' + (L.filter(function (x) { return x[0] === saved; })[0] || ['', 'Language'])[1].split(' ')[0]; }
})();

;/* Site map: the six main sections. Every page appears once (calculators also sit in Tools). */
var EA_NAV = [
  { id: 'money', label: 'Money and work', intro: 'Tax, pay, super, banking and government payments.', icon: 'money', groups: [
    { h: 'Tax', l: [['income-tax-calculator-australia.html', 'Income tax calculator 2026-27'], ['income-tax-rates-australia-2026-27.html', 'Income tax rates 2026-27'], ['lodge-tax-return-mytax-help.html', 'Doing your tax return'], ['tax-file-number-tfn-how-to-apply.html', 'Get a tax file number (TFN)']] },
    { h: 'Work and business', l: [['minimum-wage-australia-2026.html', 'Minimum wage 2026'], ['national-employment-standards-leave.html', 'Your work rights and leave'], ['superannuation-guarantee-payday-super.html', 'Super and Payday Super'], ['nsw-public-holidays-2027.html', 'NSW public holidays 2027'], ['start-a-small-business-abn-gst.html', 'Start a small business (ABN, GST)'], ['online-side-business-accounts-australia.html', 'Start an online side business'], ['industries.html', 'Industries A to Z'], ['jobs-work-directory-australia.html', 'Jobs and work directory']] },
    { h: 'Banking and spending', l: [['money-saving-plan.html', 'Money saving plan'], ['banking-payments-australia.html', 'Banking, PayID and card fees'], ['buy-now-pay-later-afterpay-zip.html', 'Buy now pay later'], ['deals-savings-rebates-australia.html', 'Deals, savings and rebates'], ['consumer-rights-refunds-australia.html', 'Refunds and consumer rights'], ['insurance-australia-types-explained.html', 'Insurance explained'], ['banks-money-directory-australia.html', 'Banks and money directory'], ['insurance-directory-australia.html', 'Insurance directory']] },
    { h: 'Government help', l: [['centrelink-mygov-getting-started.html', 'Centrelink and myGov'], ['government-services-directory-australia.html', 'Government services directory']] }
  ]},
  { id: 'home', label: 'Home and living', intro: 'Renting, buying, bills, shopping and your state.', icon: 'home', groups: [
    { h: 'Renting and buying', l: [['renting-in-nsw-rules.html', 'Renting in NSW: your rights'], ['renting-in-australia-find-apply.html', 'Find and apply for a rental'], ['nsw-first-home-buyer-stamp-duty.html', 'First home buyers (NSW)'], ['housing-directory-australia.html', 'Housing directory']] },
    { h: 'Bills and repairs', l: [['energy-bills-rebates-nsw.html', 'Energy bills and rebates'], ['energy-water-directory-australia.html', 'Energy and water directory'], ['phone-internet-directory-australia.html', 'Phone and internet directory'], ['hiring-a-tradie-nsw-licences.html', 'Hiring a tradie'], ['australian-standards-building-code-explained.html', 'Building rules explained']] },
    { h: 'Shopping', l: [['groceries-shopping-australia.html', 'Groceries and shopping'], ['buying-selling-marketplaces-australia.html', 'Buying and selling second-hand'], ['delivery-options-australia.html', 'Delivery options'], ['deals.html', 'Compare prices'], ['shopping-directory-australia.html', 'Shopping directory'], ['stores-services-directory-australia.html', 'Stores and services A to Z']] },
    { h: 'Your state', l: [['your-state.html', 'Official links for every state'], ['living-in-victoria-guide.html', 'Victoria'], ['living-in-queensland-guide.html', 'Queensland'], ['living-in-western-australia-guide.html', 'Western Australia'], ['living-in-south-australia-guide.html', 'South Australia'], ['living-in-tasmania-guide.html', 'Tasmania'], ['living-in-the-act-guide.html', 'ACT'], ['living-in-northern-territory-guide.html', 'Northern Territory']] },
    { h: 'Faith and community', l: [['community-faith-directory-australia.html', 'Places of worship and groups'], ['halal-food-australia.html', 'Halal food'], ['islamic-finance-australia.html', 'Islamic finance'], ['ramadan-eid-australia.html', 'Ramadan and Eid'], ['zakat-calculator-australia.html', 'Zakat calculator']] },
  ]},
  { id: 'health', label: 'Health and family', intro: 'Doctors, medicines, children, school and life events.', icon: 'heart', groups: [
    { h: 'Health', l: [['medicare-australia-guide.html', 'Medicare explained'], ['find-a-gp-bulk-billing.html', 'Find a bulk-billing GP'], ['pbs-medicines-cost-safety-net.html', 'Medicine costs (PBS)'], ['private-health-insurance-mls-lhc.html', 'Private health insurance'], ['health-directory-australia.html', 'Health directory']] },
    { h: 'Children and school', l: [['family-payments-parental-leave-australia.html', 'Having a baby and family payments'], ['child-care-subsidy-3-day-guarantee.html', 'Child Care Subsidy'], ['immunisation-vaccines-children-australia.html', 'Vaccines for children'], ['nsw-school-enrolment.html', 'Enrolling in a NSW school'], ['education.html', 'School and study guide'], ['education-childcare-directory-australia.html', 'Education and childcare directory'], ['kids.html', 'Kids zone']] },
    { h: 'Life events', l: [['separation-divorce-family-law-help.html', 'Separation and divorce'], ['wills-death-divorce-life-events.html', 'Marriage, wills and death'], ['age-pension-aged-care-ndis-carers.html', 'Age Pension, aged care and NDIS'], ['passport-citizenship-voting-australia.html', 'Passports, citizenship and voting'], ['legal-help-directory-australia.html', 'Free legal help']] }
  ]},
  { id: 'transport', label: 'Transport and travel', intro: 'Driving, tolls, cars, flights and visiting Australia.', icon: 'car', groups: [
    { h: 'Live trips', l: [['get-around.html', 'Plan a trip: train, bus, Uber, traffic']] },
    { h: 'Driving', l: [['nsw-driver-licence-overseas-conversion.html', 'Overseas licence in NSW'], ['buying-a-used-car-rego-ppsr.html', 'Buying a used car'], ['nsw-roads-traffic-tolls-cameras.html', 'Roads, tolls and cameras'], ['nsw-unpaid-tolls-fines.html', 'Unpaid tolls and fines'], ['transport-travel-directory-australia.html', 'Transport directory']] },
    { h: 'Travel', l: [['travel-transport-freight-australia.html', 'Flights, trains, hotels and freight'], ['travel-transport-freight-directory.html', 'Travel and freight directory'], ['visiting-australia-first-time-guide.html', 'Visiting Australia: first time'], ['visiting-australia-safety-getting-around.html', 'Getting around as a visitor'], ['beaches-sightseeing-australia.html', 'Beaches and sightseeing'], ['places-to-visit-beaches-australia.html', 'Places to visit directory']] }
  ]},
  { id: 'safety', label: 'Safety and help', intro: 'Emergencies, scams, disasters and free support.', icon: 'shield', groups: [
    { h: 'Get help now', l: [['emergency-numbers-australia.html', 'Emergency numbers: 000, 112, 106'], ['money-trouble-mental-health-family-help.html', 'Free help when life gets hard'], ['scam-texts-calls-what-to-do.html', 'Scam texts and calls']] },
    { h: 'Be prepared', l: [['fire-danger-ratings-bushfire-warnings.html', 'Fire danger ratings'], ['flood-storm-safety-nsw-ses.html', 'Flood and storm safety'], ['power-outage-emergency-kit-australia.html', 'Power outages and emergency kit'], ['emergency-kit-shopping-list.html', 'Emergency kit shopping list'], ['video-games-ratings-loot-boxes-australia.html', 'Kids, games and online safety']] }
  ]},
  { id: 'tools', label: 'Tools', intro: 'Calculators, checklists, reminders, games and community.', icon: 'tools', groups: [
    { h: 'Money calculators', l: [['income-tax-calculator-australia.html', 'Income tax'], ['monthly-budget-calculator.html', 'Monthly budget'], ['money-saving-plan.html', 'Money saving plan'], ['savings-goal-calculator.html', 'Savings goal'], ['unit-price-comparison-calculator.html', 'Which pack is cheaper?'], ['days-between-dates-calculator.html', 'Days between dates'], ['unit-converter.html', 'Unit converter']] },
    { h: 'Home and energy calculators', l: [['electricity-bill-checker.html', 'Electricity bill checker'], ['appliance-running-cost-calculator.html', 'Appliance running cost'], ['solar-system-size-calculator.html', 'Solar system size'], ['solar-payback-calculator.html', 'Solar payback'], ['home-battery-size-calculator.html', 'Home battery size'], ['air-conditioner-size-calculator.html', 'Air conditioner size'], ['hot-water-running-cost-calculator.html', 'Hot water running cost'], ['hot-water-tank-size-calculator.html', 'Hot water tank size'], ['pool-pump-running-cost-calculator.html', 'Pool pump cost'], ['room-ventilation-calculator.html', 'Room ventilation'], ['water-pipe-velocity-calculator.html', 'Water pipe velocity'], ['rainwater-tank-calculator.html', 'Rainwater tank']] },
    { h: 'Car and DIY calculators', l: [['trip-fuel-cost-calculator.html', 'Trip fuel cost'], ['ev-vs-petrol-cost-calculator.html', 'EV vs petrol'], ['ev-charging-time-cost-calculator.html', 'EV charging'], ['towing-capacity-calculator.html', 'Towing capacity'], ['tyre-size-speedo-error-calculator.html', 'Tyre size and speedo'], ['concrete-calculator.html', 'Concrete'], ['paint-calculator.html', 'Paint'], ['tile-calculator.html', 'Tiles'], ['roof-area-calculator.html', 'Roof area']] },
    { h: 'Ask and AI help', l: [['ask.html', 'Ask a question'], ['ask.html#ai-tools', 'AI tools: Claude, ChatGPT and more']] },
    { h: 'Plan and find', l: [['near-me.html', 'Near me'], ['letter-writer.html', 'Letter writer'], ['printables.html', 'Printables'], ['find.html', 'Find it everywhere'], ['checklists.html', 'Checklists'], ['step-by-step.html', 'Step by step'], ['reminders.html', 'My reminders'], ['calendar.html', 'Calendar'], ['my.html', 'My Australia dashboard']] },
    { h: 'Browse and connect', l: [['everything.html', 'Everything A to Z'], ['directories.html', 'All directories'], ['questions-and-answers.html', 'Questions and answers'], ['community.html', 'Community'], ['market.html', 'Buy and sell'], ['news.html', 'News and social media'], ['sport.html', 'Sport and team maker'], ['games.html', 'Games']] }
  ]}
];

;/* AusSteps: app-style shell (Nov 2026). Runs after app.js and nav.js (EA_NAV) on every page. */
(function () {
  'use strict';
  var d = document, NAV = (typeof EA_NAV !== 'undefined' ? EA_NAV : []);
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page.indexOf('.') < 0) page = 'index.html';
  var isHome = page === 'index.html';
  function el(t, cls, html) { var n = d.createElement(t); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ICON = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    money: '<path d="M3 7h18v10H3z"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/><path d="M9 11h6M12 8v6"/>',
    car: '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 7.6 8 9 4.6-1.4 8-4.5 8-9V6Z"/><path d="m9 12 2 2 4-4"/>',
    tools: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3"/>',
    ask: '<path d="M4 5h16v11H9l-5 4Z"/><path d="M10 9.2a2 2 0 1 1 2.7 1.9c-.5.2-.7.6-.7 1.1M12 14h.01"/>',
    back: '<path d="m15 5-7 7 7 7"/>', fwd: '<path d="m9 5 7 7-7 7"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    house: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.6"/>',
    sos: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    chev: '<path d="m9 6 6 6-6 6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    train: '<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 11h12M9 21l1.5-4M15 21l-1.5-4"/><circle cx="9" cy="14" r=".8"/><circle cx="15" cy="14" r=".8"/>',
    taxi: '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><path d="M10 3h4v3h-4z"/>',
    bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9 8 6H6M14 6h2"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h3a4.5 4.5 0 0 1 4.5 4.5V20"/><circle cx="17" cy="9" r="2.5"/><path d="M17.5 14.2A4 4 0 0 1 21 18.2V20"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'
  };
  var TINT = { money: 'blue', home: 'teal', health: 'pink', transport: 'amber', safety: 'red', tools: 'violet' };
  var SHORT = { money: 'Money', home: 'Living', health: 'Health', transport: 'Travel', safety: 'Safety', tools: 'Tools' };
  function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[n] || '') + '</svg>'; }

  var here = null;
  NAV.forEach(function (sec) { sec.groups.forEach(function (g) { g.l.forEach(function (x) { if (!here && x[0].toLowerCase().split('#')[0] === page && x[0].indexOf('#') < 0) here = { sec: sec, g: g, label: x[1] }; }); }); });
  if (page === 'ask.html') here = null;
  function secById(id) { return NAV.filter(function (s) { return s.id === id; })[0]; }

  function canBack() { try { if (window.navigation && 'canGoBack' in navigation) return navigation.canGoBack; } catch (e) {} return history.length > 1; }
  function canFwd() { try { if (window.navigation && 'canGoForward' in navigation) return navigation.canGoForward; } catch (e) {} return true; }
  function refreshHist() {
    var b = canBack(), f = canFwd();
    d.querySelectorAll('.js-back').forEach(function (x) { x.disabled = !b; });
    d.querySelectorAll('.js-fwd').forEach(function (x) { x.disabled = !f; });
  }

  function goAsk(q) { try { if (q) sessionStorage.setItem('ea_ask', q); } catch (e) {} location.href = 'ask.html'; }

  /* ---------- App bar (top), rail (desktop), tab bar (phone), drawer ---------- */
  function shell() {
    var top = d.querySelector('.top'); if (!top || d.querySelector('.app-rail')) return;
    d.body.classList.add('app');
    // App bar
    var nav = top.querySelector('nav'); if (nav) nav.remove();
    var hb = el('div', 'app-hist', '<button type="button" class="js-back" aria-label="Back">' + ic('back') + '</button><button type="button" class="js-fwd" aria-label="Forward">' + ic('fwd') + '</button>');
    top.insertBefore(hb, top.firstChild);
    var tools = el('div', 'app-tools');
    ['.stpickw', '.langbtn', '.easybtn'].forEach(function (s) { var n = top.querySelector(s); if (n) tools.appendChild(n); });
    var ask = el('a', 'app-ask', ic('ask', 20) + '<span>Ask</span>'); ask.href = 'ask.html';
    var sos = null;
    var twa = false; try { if (d.referrer.indexOf('android-app://com.aussteps.app') === 0) sessionStorage.setItem('ea_twa', '1'); twa = sessionStorage.getItem('ea_twa') === '1'; } catch (e) {}
    if (twa) d.body.classList.add('twa');
    if (!twa && page !== 'support.html') { var sup = el('a', 'app-sup', '<span aria-hidden="true">\u2665</span><span>Support</span>'); sup.href = 'support.html'; sup.title = 'Donate or become a supporter'; tools.insertBefore(sup, tools.firstChild); }
    var sa = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (!twa && !sa && page !== 'get-the-app.html') { var ga = el('a', 'app-get', '<img src="icons/icon-192.png" alt="" width="22" height="22"><span>Get the app</span>'); ga.href = 'get-the-app.html'; ga.setAttribute('aria-label', 'Get the AusSteps app'); tools.insertBefore(ga, tools.firstChild); }
    tools.appendChild(ask);
    top.appendChild(tools);
    var brand = top.querySelector('.brand'); if (brand) brand.innerHTML = '<span>AusSteps</span>';

    // Rail
    var items = '<a href="index.html" class="' + (isHome ? 'on' : '') + '" data-v="home">' + ic('house') + '<span>Home</span></a>' +
      NAV.map(function (s) { return '<a href="index.html#' + s.id + '" data-v="' + s.id + '" class="t-' + TINT[s.id] + (here && here.sec === s ? ' on' : '') + '">' + ic(s.icon) + '<span>' + esc(SHORT[s.id] || s.label) + '</span></a>'; }).join('') +
      '<a href="ask.html" class="ask' + (page === 'ask.html' ? ' on' : '') + '">' + ic('ask') + '<span>Ask</span></a>' +
      '<a href="emergency-numbers-australia.html" class="sos' + (page === 'emergency-numbers-australia.html' ? ' on' : '') + '">' + ic('sos') + '<span>Emergency</span></a>';
    var rail = el('nav', 'app-rail', '<a class="logo" href="index.html" aria-label="AusSteps home"></a>' + items);
    rail.setAttribute('aria-label', 'Sections');
    d.body.insertBefore(rail, d.body.firstChild);

    // Bottom tab bar (phone)
    var bn = d.querySelector('.bnav') || (function () { var n = el('nav', 'bnav'); d.body.appendChild(n); return n; })();
    bn.setAttribute('aria-label', 'App menu');
    bn.innerHTML = '<a href="index.html"' + (isHome ? ' aria-current="page"' : '') + '>' + ic('house') + '<span>Home</span></a>' +
      '<button type="button" class="bb menu">' + ic('menu') + '<span>Menu</span></button>' +
      '<a class="askb" href="ask.html"' + (page === 'ask.html' ? ' aria-current="page"' : '') + '>' + ic('ask', 26) + '<span>Ask</span></a>' +
      '<a href="deals.html"' + (page === 'deals.html' ? ' aria-current="page"' : '') + '>' + ic('tag') + '<span>Deals</span></a>' +
      '<a href="community.html"' + (page === 'community.html' ? ' aria-current="page"' : '') + '>' + ic('people') + '<span>Community</span></a>';

    // Drawer with every section
    var dr = el('div', 'ea-drawer', '<div class="dh"><b>Menu</b><button type="button" class="x" aria-label="Close">' + ic('close') + '</button></div>' +
      '<a class="ask" href="ask.html">' + ic('ask') + 'Ask a question</a>' + '<a class="ask" href="near-me.html">' + ic('pin') + 'Near me</a>' + '<a class="ask" href="index.html#saved">' + ic('bookmark') + 'Saved pages</a>' +
      NAV.map(function (s) { return '<details' + (here && here.sec === s ? ' open' : '') + '><summary><span class="ti t-' + TINT[s.id] + '">' + ic(s.icon, 20) + '</span>' + esc(s.label) + '</summary>' +
        s.groups.map(function (g) { return '<div class="grp"><h4>' + esc(g.h) + '</h4><ul>' + g.l.map(function (x) { return '<li><a href="' + esc(x[0]) + '"' + (x[0].toLowerCase() === page ? ' aria-current="page"' : '') + '>' + esc(x[1]) + '</a></li>'; }).join('') + '</ul></div>'; }).join('') + '</details>'; }).join('') +
      '<div class="dset"></div>');
    dr.hidden = true; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-label', 'Menu');
    var shade = el('div', 'ea-shade'); shade.hidden = true;
    d.body.appendChild(shade); d.body.appendChild(dr);
    function open() { dr.hidden = false; shade.hidden = false; d.body.classList.add('ea-lock'); dr.querySelector('.x').focus(); }
    function close() { if (dr.hidden) return; dr.hidden = true; shade.hidden = true; d.body.classList.remove('ea-lock'); }
    bn.querySelector('.menu').addEventListener('click', open);
    shade.addEventListener('click', close); dr.querySelector('.x').addEventListener('click', close);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    d.querySelectorAll('.js-back').forEach(function (b) { b.addEventListener('click', function () { history.back(); }); });
    d.querySelectorAll('.js-fwd').forEach(function (b) { b.addEventListener('click', function () { history.forward(); }); });
    refreshHist();
    window.addEventListener('popstate', refreshHist); window.addEventListener('hashchange', refreshHist);
    try { if (window.navigation) navigation.addEventListener('currententrychange', refreshHist); } catch (e) {}

    // Breadcrumb trail on inner pages
    var main = d.querySelector('main');
    if (main && !isHome) {
      var crumbs = '<a href="index.html">Home</a>';
      if (here) crumbs += '<span>›</span><a href="index.html#' + here.sec.id + '">' + esc(here.sec.label) + '</a><span>›</span><span class="cur">' + esc(here.g.h) + '</span>';
      main.insertBefore(el('nav', 'app-trail', crumbs), main.firstChild);
    }
    var old = d.querySelector('.foot'); if (old) old.hidden = true;
  }

  /* ---------- Home: icon grid and section screens ---------- */
  function home() {
    var grid = d.getElementById('ea-grid'); if (!grid) return;
    var hr = new Date().getHours();
    var hi = d.getElementById('ea-hi'); if (hi) hi.textContent = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    grid.innerHTML = NAV.map(function (s) {
      var n = 0; s.groups.forEach(function (g) { n += g.l.length; });
      return '<a href="#' + s.id + '" class="t-' + TINT[s.id] + '"><span class="ti">' + ic(s.icon, 30) + '</span><b>' + esc(s.label) + '</b><small>' + n + ' pages</small></a>';
    }).join('');
    var Q = [['get-around.html', 'train', 'Plan a trip', 'amber'], ['ask.html', 'ask', 'Ask a question', 'violet'], ['near-me.html', 'pin', 'Near me', 'teal'], ['emergency-numbers-australia.html', 'sos', 'Emergency', 'red'], ['reminders.html', 'bell', 'Reminders', 'blue'], ['my.html', 'star', 'My Australia', 'blue']];
    d.getElementById('ea-quick').innerHTML = Q.map(function (q) { return '<a href="' + q[0] + '" class="t-' + q[3] + '"><span class="ti">' + ic(q[1], 22) + '</span><span>' + esc(q[2]) + '</span></a>'; }).join('');
    var homeV = d.getElementById('v-home'), secV = d.getElementById('v-sec');
    function route() {
      var id = (location.hash || '').slice(1), s = secById(id);
      d.querySelectorAll('.app-rail a[data-v]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-v') === (s ? s.id : 'home')); });
      if (!s) { homeV.hidden = false; secV.hidden = true; d.title = 'AusSteps'; return; }
      homeV.hidden = true; secV.hidden = false;
      secV.innerHTML = '<div class="sec-head t-' + TINT[s.id] + '"><a class="up" href="index.html">' + ic('back', 18) + 'All sections</a><span class="ti">' + ic(s.icon, 34) + '</span><h1>' + esc(s.label) + '</h1><p>' + esc(s.intro) + '</p></div>' +
        s.groups.map(function (g) {
          return '<section class="sec-grp"><h2>' + esc(g.h) + '</h2><ul class="app-rows">' + g.l.map(function (x) {
            return '<li><a href="' + esc(x[0]) + '"><span>' + esc(x[1]) + '</span>' + ic('chev', 18) + '</a></li>';
          }).join('') + '</ul></section>';
        }).join('');
      d.title = s.label + ' | AusSteps';
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', route); route();
    var askgo = d.querySelector('.ea-askgo'), gs = d.getElementById('gs');
    if (askgo) askgo.addEventListener('click', function () { goAsk(gs && gs.value.trim()); });
  }


  /* ---------- Get around: one trip, every live service ---------- */
  function getAround() {
    var to = d.getElementById('ga-to'); if (!to) return;
    var from = d.getElementById('ga-from'), st = d.getElementById('ga-st'), err = d.getElementById('ga-err');
    d.querySelectorAll('[data-ic]').forEach(function (n) { n.innerHTML = ic(n.getAttribute('data-ic'), 24); });
    var PL = { nsw: 'https://transportnsw.info', vic: 'https://transport.vic.gov.au', qld: 'https://translink.com.au', wa: 'https://www.transperth.wa.gov.au', sa: 'https://www.adelaidemetro.com.au', tas: 'https://www.metrotas.com.au', act: 'https://www.transport.act.gov.au', nt: 'https://nt.gov.au' };
    var NAME = { nsw: 'Transport NSW trip planner', vic: 'Transport Victoria journey planner', qld: 'Translink journey planner', wa: 'Transperth journey planner', sa: 'Adelaide Metro journey planner', tas: 'Metro Tasmania', act: 'Transport Canberra journey planner', nt: 'NT Government transport' };
    try { var sv = localStorage.getItem('ea_ga_st'); if (sv && PL[sv]) st.value = sv; } catch (e) {}
    function enc(v) { return encodeURIComponent(v); }
    function build() {
      var t = to.value.trim(), f = from.value.trim(), myLoc = !f || /^my location$/i.test(f), s = st.value;
      var o = myLoc ? '' : '&origin=' + enc(f), dd = '&destination=' + enc(t);
      var aS = myLoc ? '' : '&saddr=' + enc(f);
      var U = {
        'gm-transit': 'https://www.google.com/maps/dir/?api=1' + o + dd + '&travelmode=transit',
        'gm-drive': 'https://www.google.com/maps/dir/?api=1' + o + dd + '&travelmode=driving',
        'gm-walk': 'https://www.google.com/maps/dir/?api=1' + o + dd + '&travelmode=walking',
        'gm-bike': 'https://www.google.com/maps/dir/?api=1' + o + dd + '&travelmode=bicycling',
        'am-transit': 'https://maps.apple.com/?daddr=' + enc(t) + aS + '&dirflg=r',
        'am-drive': 'https://maps.apple.com/?daddr=' + enc(t) + aS + '&dirflg=d',
        'uber': 'https://m.uber.com/ul/?action=setPickup' + (myLoc ? '&pickup=my_location' : '&pickup[formatted_address]=' + enc(f)) + '&dropoff[formatted_address]=' + enc(t),
        'planner': PL[s]
      };
      d.querySelectorAll('.ga-btns a[data-k]').forEach(function (a) {
        var k = a.getAttribute('data-k');
        if (k === 'planner') { a.textContent = NAME[s]; a.href = PL[s]; return; }
        a.href = t ? U[k] : '#';
        a.classList.toggle('ready', !!t);
      });
      d.querySelectorAll('.ga-btns a.nsw').forEach(function (a) { a.hidden = s !== 'nsw'; });
      d.querySelectorAll('.ga-cards li').forEach(function (li) { li.classList.toggle('mine', li.getAttribute('data-st') === s); });
      if (t) err.hidden = true;
    }
    function recent() {
      var box = d.getElementById('ga-recent'), list = [];
      try { list = JSON.parse(localStorage.getItem('ea_ga_recent') || '[]'); } catch (e) {}
      if (!list.length) { box.hidden = true; return; }
      box.hidden = false;
      box.innerHTML = '<span>Recent:</span>' + list.map(function (x, i) { return '<button type="button" data-i="' + i + '">' + esc(x) + '</button>'; }).join('');
      box.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { to.value = list[+b.getAttribute('data-i')]; build(); to.focus(); }); });
    }
    function remember() {
      var t = to.value.trim(); if (!t) return;
      try { var list = JSON.parse(localStorage.getItem('ea_ga_recent') || '[]').filter(function (x) { return x !== t; }); list.unshift(t); localStorage.setItem('ea_ga_recent', JSON.stringify(list.slice(0, 5))); } catch (e) {}
      recent();
    }
    d.querySelectorAll('.ga-btns a[data-k]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (a.getAttribute('data-k') === 'planner') return;
        if (!to.value.trim()) { e.preventDefault(); err.hidden = false; to.focus(); return; }
        remember();
      });
    });
    [to, from].forEach(function (x) { x.addEventListener('input', build); });
    st.addEventListener('change', function () { try { localStorage.setItem('ea_ga_st', st.value); } catch (e) {} build(); });
    d.getElementById('ga-swap').addEventListener('click', function () { var a = from.value; from.value = to.value; to.value = /^my location$/i.test(a) ? '' : a; build(); });
    build(); recent();
  }

  function footer() {
    var main = d.querySelector('main'); if (!main || d.querySelector('.ea-foot')) return;
    var f = el('footer', 'ea-foot', '<div class="in"><p class="ack"><b>Acknowledgement of Country.</b> AusSteps acknowledges the Traditional Custodians of Country throughout Australia and their continuing connection to land, waters and community. We pay our respects to Elders past and present.</p>' +
'<div class="cols"><div class="about"><h3>AusSteps</h3><p>Free guides and tools for everyday life in Australia, with links to the official source on every page.</p></div>' +
      '<nav aria-label="Live"><h3>Live</h3><ul><li><a href="living.html">Living in Australia</a></li><li><a href="renting-in-australia-find-apply.html">Renting</a></li><li><a href="medicare-australia-guide.html">Medicare and GPs</a></li><li><a href="emergency-numbers-australia.html">Emergency numbers</a></li><li><a href="your-state.html">Your state</a></li><li><a href="calendar.html">Calendar</a></li></ul></nav>' +
      '<nav aria-label="Save"><h3>Save</h3><ul><li><a href="save.html">Save money</a></li><li><a href="money-saving-plan.html">Money-saving plan</a></li><li><a href="monthly-budget-calculator.html">Monthly budget</a></li><li><a href="electricity-bill-checker.html">Power bill checker</a></li><li><a href="what-help-can-i-get.html">Payments and rebates</a></li></ul></nav>' +
      '<nav aria-label="Work"><h3>Work</h3><ul><li><a href="jobs-work-directory-australia.html">Jobs and work</a></li><li><a href="income-tax-calculator-australia.html">Income tax</a></li><li><a href="national-employment-standards-leave.html">Work rights</a></li><li><a href="education.html">Study and TAFE</a></li><li><a href="start-a-small-business-abn-gst.html">Start a business</a></li></ul></nav>' +
      '<nav aria-label="Shop"><h3>Shop</h3><ul><li><a href="deals.html">Deals</a></li><li><a href="shop-online-amazon-ebay.html">Shop online safely</a></li><li><a href="unit-price-comparison-calculator.html">Unit price checker</a></li><li><a href="stores-services-directory-australia.html">Stores and services</a></li><li><a href="market.html">Buy and sell</a></li></ul></nav>' +
      '<nav aria-label="Explore"><h3>Explore</h3><ul><li><a href="tour-australia-guide.html">Places and travel</a></li><li><a href="get-around.html">Getting around</a></li><li><a href="near-me.html">Near me</a></li><li><a href="community.html">Community</a></li><li><a href="guides.html">All guides</a></li><li><a href="everything.html">Everything A to Z</a></li></ul></nav>' +
      '</div>' +
      '<p class="legal">General information only, not legal, financial or medical advice. Rules change, so confirm with the official source before you act. AusSteps is independent and not a government website. <span class="lk"><a href="about.html">About</a><a href="contact.html">Contact</a><a href="editorial-policy.html">Editorial policy</a><a href="editorial-policy.html#corrections">Corrections</a><a href="accessibility.html">Accessibility</a><a href="community-rules.html">Community rules</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="support.html">Support us</a><a href="advertise.html">Advertise</a><a href="everything.html">A to Z</a></span></p></div>');
    main.appendChild(f);
  }


  /* ---------- AI tools on the Ask page ---------- */
  function aiTools() {
    if (page !== 'ask.html' || d.querySelector('.ea-ai')) return;
    var T = [
      ['Claude', 'Anthropic', 'Clear explanations, writing help and step-by-step plans.', 'https://claude.ai/new', function (q) { return 'https://claude.ai/new?q=' + q; }, '#c2643f', 'C'],
      ['ChatGPT', 'OpenAI', 'General questions, drafting emails and letters, brainstorming.', 'https://chatgpt.com/', function (q) { return 'https://chatgpt.com/?q=' + q; }, '#10a37f', 'G'],
      ['Perplexity', 'Perplexity AI', 'Answers that search the web and show their sources.', 'https://www.perplexity.ai/', function (q) { return 'https://www.perplexity.ai/search?q=' + q; }, '#1f7a8c', 'P'],
      ['Gemini', 'Google', 'Works with Google Search, Gmail and Google Docs.', 'https://gemini.google.com/', null, '#4f6ef7', 'G'],
      ['Copilot', 'Microsoft', 'Built into Windows, Edge and Microsoft 365.', 'https://copilot.microsoft.com/', null, '#0f6cbd', 'C'],
      ['Meta AI', 'Meta', 'Inside WhatsApp, Messenger, Facebook and Instagram.', 'https://www.meta.ai/', null, '#0866ff', 'M'],
      ['Google Translate', 'Google', 'Translate text, speech, photos and signs into 100+ languages.', 'https://translate.google.com/', function (q) { return 'https://translate.google.com/?sl=auto&tl=en&op=translate&text=' + q; }, '#1a73e8', 'Aあ'],
      ['DeepL', 'DeepL', 'Natural-sounding translation for letters and documents.', 'https://www.deepl.com/translator', null, '#0f2b46', 'D']
    ];
    var spark = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 2l2.2 6.3L20 10l-5.8 1.7L12 18l-2.2-6.3L4 10l5.8-1.7Z" fill="#fff"/></svg>';
    var cards = T.map(function (t, i) {
      return '<li class="aic"><span class="logo" style="background:' + t[5] + '" aria-hidden="true"><b>' + esc(t[6]) + '</b><i>' + spark + '</i></span>' +
        '<span class="nm"><b>' + esc(t[0]) + '</b><small>' + esc(t[1]) + '</small></span><p>' + esc(t[2]) + '</p>' +
        '<span class="acts2">' + (t[4] ? '<a class="withq" data-i="' + i + '" href="' + esc(t[3]) + '" target="_blank" rel="nofollow noopener">Ask with my question ↗</a>' : '') +
        '<a class="open" href="' + esc(t[3]) + '" target="_blank" rel="nofollow noopener">Open ' + esc(t[0]) + ' ↗</a></span></li>';
    }).join('');
    var sec = el('section', 'ea-ai', '<h2 id="ai-tools">' + ic('ask', 26) + 'Or ask another AI tool</h2><p class="sub">Type your question in the box above, then tap <b>Ask with my question</b> to send it straight to that tool. Each one opens in a new tab on its own website.</p><ul>' + cards + '</ul>' +
      '<p class="warn"><b>Before you rely on an AI answer:</b> AI can be wrong or out of date, so check anything important on the official website. Never share passwords, codes, bank, tax file or Medicare numbers. Watch for AI-voice and deepfake scams: <a href="checklists.html#scam">Stay safe from scams</a>.</p>');
    sec.setAttribute('aria-labelledby', 'ai-tools');
    var oldH = [].slice.call(d.querySelectorAll('main h2')).filter(function (h) { return /^AI tools people use/.test(h.textContent); })[0];
    if (oldH) { var nx = oldH.nextElementSibling; if (nx && nx.tagName === 'P') nx.remove(); oldH.remove(); }
    var anchor = d.getElementById('askout') || d.getElementById('askf');
    if (!anchor) return;
    anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    function sync() {
      var q = ((d.getElementById('askq') || {}).value || '').trim(), enc = encodeURIComponent(q.slice(0, 1500));
      sec.querySelectorAll('.withq').forEach(function (a) {
        var t = T[+a.getAttribute('data-i')]; a.href = q ? t[4](enc) : t[3];
        a.classList.toggle('ready', !!q);
      });
    }
    var qi = d.getElementById('askq'); if (qi) { qi.addEventListener('input', sync); }
    sync();
  }

  function askPrefill() {
    if (page !== 'ask.html') return;
    var q = ''; try { q = sessionStorage.getItem('ea_ask') || ''; sessionStorage.removeItem('ea_ask'); } catch (e) {}
    var inp = d.getElementById('askq'); if (!inp) return;
    if (q) {
      inp.value = q;
      /* a question typed in a search box arrives here: answer it straight away, no second tap needed */
      (window.EA_searchReady || Promise.resolve()).then(function () { setTimeout(function () { var f = d.getElementById('askf'); if (f && inp.value) { if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true })); } }, 150); });
    } else setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50);
  }



  /* ---------- Guide pages ---------- */
  function article() {
    var anyHero = d.querySelector('main .hero'), hlp = d.querySelector('main > .easyhelp');
    if (anyHero && hlp && anyHero.firstElementChild) anyHero.firstElementChild.appendChild(hlp);
    var art = d.querySelector('main article'); if (!art) return;
    var h1 = art.querySelector('h1');
    if (h1 && !d.querySelector('.ea-meta')) {
      var text = art.innerText || art.textContent || '';
      var mins = Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 220));
      var m = (d.body.innerText || '').match(/Last checked against these sources:\s*([0-9]{1,2} [A-Z][a-z]+ [0-9]{4})/);
      var bits = [];
      if (m) bits.push('<span class="chk">Checked against official sources on ' + esc(m[1]) + '</span>');
      if (!d.querySelector('.tool')) bits.push('<span class="rt">' + mins + ' min read</span>');
      if (bits.length) h1.parentNode.insertBefore(el('div', 'ea-meta', bits.join('')), h1.nextSibling);
    }
    var heroEl = art.querySelector(':scope > .hero'), inner = heroEl && heroEl.firstElementChild, sh = inner && inner.querySelector(':scope > .short');
    if (sh && !d.querySelector('.ea-after')) {
      var after = el('div', 'ea-after'), n = sh.nextSibling, nx;
      while (n) { nx = n.nextSibling; if (!(n.classList && n.classList.contains('easyhelp'))) after.appendChild(n); n = nx; }
      heroEl.parentNode.insertBefore(after, heroEl.nextSibling);
    }
    var toc = art.querySelector(':scope > .toc'), go = art.querySelector(':scope > .golinks');
    if (!toc || d.querySelector('.ea-side') || d.querySelector('.tool')) return;
    var side = el('aside', 'ea-side'); side.setAttribute('aria-label', 'Page tools');
    var items = [].slice.call(toc.querySelectorAll('a[href^="#"]')).map(function (a) { return '<li><a href="' + esc(a.getAttribute('href')) + '">' + esc(a.textContent) + '</a></li>'; }).join('');
    var html = '<div class="box toc2"><h2>On this page</h2><ol>' + items + '</ol></div>';
    if (go) {
      html += '<div class="box src"><h2>Official websites</h2>' + [].slice.call(go.querySelectorAll('a')).map(function (a) {
        return '<a href="' + esc(a.getAttribute('href')) + '" target="_blank" rel="nofollow noopener">' + esc(a.textContent.replace(/\s*↗\s*$/, '')) + '<span aria-hidden="true">↗</span></a>';
      }).join('') + '</div>';
    }
    if (here) {
      var rel = here.g.l.filter(function (x) { return x[0].toLowerCase() !== page; }).slice(0, 6);
      if (rel.length) html += '<div class="box rel"><h2>More in ' + esc(here.g.h) + '</h2>' + rel.map(function (x) { return '<a href="' + esc(x[0]) + '">' + esc(x[1]) + '</a>'; }).join('') + '</div>';
    }
    side.innerHTML = html;
    var after2 = d.querySelector('.ea-after');
    var ref = after2 || heroEl;
    if (ref) ref.parentNode.insertBefore(side, ref.nextSibling); else art.insertBefore(side, art.firstChild);
    art.classList.add('ea-two');
  }

  function behaviour() {
    var top = d.querySelector('.top');
    var bar = d.querySelector('main article') ? el('div', 'ea-progress') : null;
    if (bar) { bar.setAttribute('aria-hidden', 'true'); d.body.appendChild(bar); }
    var links = [].slice.call(d.querySelectorAll('.ea-side .toc2 a, .toc a[href^="#"]'));
    var targets = links.map(function (a) { return d.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
    var ticking = false;
    function run() {
      ticking = false;
      var y = window.scrollY, h = d.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (h > 0 ? Math.min(100, y / h * 100) : 0) + '%';
      if (top) top.classList.toggle('scrolled', y > 8);
      var cur = null; targets.forEach(function (t) { if (t && t.getBoundingClientRect().top < 170) cur = t; });
      links.forEach(function (a, i) { a.classList.toggle('on', !!cur && targets[i] === cur); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
    d.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
      var s = d.getElementById('gs'); if (s) { e.preventDefault(); s.focus(); s.select(); }
    });
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-try]'); if (!a) return;
      var s = d.getElementById('gs'); if (!s) return;
      e.preventDefault(); s.value = a.getAttribute('data-try'); s.focus();
      s.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }



  function go() {
    [shell, home, getAround, askPrefill, aiTools, article, footer, behaviour].forEach(function (f) { try { f(); } catch (e) { if (window.console) console.warn('refresh', e); } });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go();
})();

/* AusSteps: personal settings that apply on every page.
   Theme, recent searches and recently opened pages. Everything stays in this browser on this device. */
(function () {
  'use strict';
  var d = document;
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var P = jget('ea_prefs', {});
  window.EA_PREFS = P;

  // theme: auto (follows the phone), light or dark
  if (P.theme === 'light' || P.theme === 'dark') d.documentElement.setAttribute('data-theme', P.theme);

  var histOn = P.hist !== false;

  // recently opened pages (not the home page or private tool pages)
  try {
    var page = (location.pathname.split('/').pop() || 'index.html');
    if (histOn && /\.html$/.test(page) && !/^(index|404|my-day|my|community-admin)\.html$/.test(page)) {
      var t = (d.title || '').split(' | ')[0].trim().slice(0, 90);
      var v = jget('ea_visits', []).filter(function (x) { return x && x.u !== page; });
      v.unshift({ u: page, t: t, at: Date.now() });
      jset('ea_visits', v.slice(0, 30));
    }
  } catch (e) {}

  // recent searches from the search box at the top of every page
  function saveSearch(q) {
    if (!histOn) return;
    q = (q || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (q.length < 3) return;
    var h = jget('ea_shist', []).filter(function (x) { return x && x.q.toLowerCase() !== q.toLowerCase(); });
    // typing "rent" then "rent increase" keeps only the longer one
    if (h[0] && q.toLowerCase().indexOf(h[0].q.toLowerCase()) === 0 && Date.now() - h[0].at < 20000) h.shift();
    h.unshift({ q: q, at: Date.now() });
    jset('ea_shist', h.slice(0, 50));
  }
  window.EA_saveSearch = saveSearch;
  var timer;
  d.addEventListener('input', function (ev) {
    if (!ev.target || ev.target.id !== 'gs') return;
    clearTimeout(timer); var val = ev.target.value;
    timer = setTimeout(function () { saveSearch(val); }, 2500);
  });
  d.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'gs') { clearTimeout(timer); saveSearch(ev.target.value); }
  });
  d.addEventListener('click', function (ev) {
    var gs = d.getElementById('gs');
    if (gs && ev.target && ev.target.closest && ev.target.closest('#gsr')) { clearTimeout(timer); saveSearch(gs.value); }
  });

  // search again from My day: my-day.html links to index.html?q=...
  function runQuery() {
    var m = /[?&]q=([^&#]+)/.exec(location.search); if (!m) return;
    var gs = d.getElementById('gs'); if (!gs) return;
    var q = decodeURIComponent(m[1].replace(/\+/g, ' ')).slice(0, 80);
    gs.value = q; gs.focus();
    gs.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // a "My day" shortcut on the home page
  function homeLink() {
    var q = d.getElementById('ea-quick');
    if (!q || q.querySelector('a[href="my-day.html"]')) return;
    var a = d.createElement('a'); a.href = 'my-day.html'; a.className = 't-blue myday-q';
    a.innerHTML = '<span class="ti" aria-hidden="true">&#9728;</span><span>My day</span>';
    q.insertBefore(a, q.firstChild);
  }
  function ready() { runQuery(); homeLink(); setTimeout(homeLink, 600); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ready); else ready();
})();

/* AusSteps: features found on big websites, built our own way.
   Quick answers, typo fixing, voice search, People also ask, collections, share card with QR code,
   "Was this helpful?" and date countdowns. Everything runs in the browser; nothing is tracked. */
(function () {
  'use strict';
  var d = document, SI = window.H2C_SEARCH || [];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var page = location.pathname.split('/').pop() || 'index.html';
  var STOP = /^(the|and|for|you|your|are|can|how|what|when|who|why|where|does|did|with|from|that|this|have|has|get|i|a|an|in|on|of|to|is|it|my|me|do|be|at|or|by|as|if|we|our|about|into|after|before|much|many|any|need|should|will|there|their|them|was|were|not|no|yes)$/;
  function toks(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9$% ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2 && !STOP.test(w); }); }
  function stem(w) { return w.replace(/(ing|ies|es|s)$/, ''); }

  // ---------- 1. quick answers from our own checked questions and answers ----------
  var QA = [], QAn = -1;
  function qaBuild() { if (QAn === SI.length) return; QAn = SI.length; QA = SI.filter(function (x) { return x && x.k === 'Q&A'; }).map(function (x) {
    var ans = (x.x || x.d || '').slice((x.t || '').length).trim();
    return { q: x.t, a: ans, u: x.u, qt: toks(x.t).map(stem), at: toks(ans).map(stem) };
  }); }
  function bestAnswer(query) {
    qaBuild();
    var qt = toks(query).map(stem); if (!qt.length) return null;
    var best = null, bs = 0;
    QA.forEach(function (it) {
      var s = 0, hit = 0;
      qt.forEach(function (w) { var inq = it.qt.indexOf(w) >= 0, ina = it.at.indexOf(w) >= 0; if (inq || ina) hit++; s += inq ? 3 : ina ? 1 : 0; });
      if (hit < Math.max(1, Math.ceil(qt.length * 0.67))) return;
      s = s / (it.qt.length + 2);
      var sf = window.EA_stateFit ? window.EA_stateFit(it.q + ' ' + it.a.slice(0, 120), it.u) : 0; if (sf < 0) return; if (sf > 0) s *= 1.25;
      if (s > bs) { bs = s; best = it; }
    });
    return bs >= 0.5 ? best : null;
  }
  window.EA_bestAnswer = bestAnswer;

  // ---------- 2. "Did you mean": fix small typing mistakes ----------
  var VOCAB = null;
  function vocab() {
    if (VOCAB && VOCAB.n === SI.length) return VOCAB; var seen = {};
    SI.forEach(function (x) { if (x.k === 'Where to go') return; toks(x.t + ' ' + x.k + ' ' + (x.d || '') + ' ' + (x.x || '')).forEach(function (w) { if (w.length > 3 && !/\d/.test(w)) seen[w] = (seen[w] || 0) + 1; }); });
    'will what when where which with your this that have from they them their there about would could should learn need want know find help much many more most best good some does make take give show tell near open close start stop free cost cheap price work home life year years month week today time child children kids school study class mechanical electrical civil engineer engineers engineering nurse nursing driver drivers cleaner cleaning customer service sales manager assistant technician developer accountant teacher warehouse retail labourer apprentice casual'.split(' ').forEach(function (w) { seen[w] = (seen[w] || 0) + 1; });
    (window.__eaAliasWords || []).forEach(function (w) { if (w.length > 3) seen[w] = (seen[w] || 0) + 5; });
    VOCAB = Object.keys(seen).map(function (w) { return [w, seen[w]]; }); VOCAB.n = SI.length; return VOCAB;
  }
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], i, j; for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i], rowMin = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1; prev = cur;
    }
    return prev[b.length];
  }
  function fix(query) {
    var words = query.toLowerCase().trim().split(/\s+/), changed = false, V = vocab(), known = {};
    V.forEach(function (p) { known[p[0]] = 1; });
    var out = words.map(function (w) {
      if (w.length < 4 || known[w] || /\d/.test(w)) return w;
      var max = w.length < 6 ? 1 : 2, best = null, bd = 9, bf = 0;
      for (var i = 0; i < V.length; i++) {
        var c = V[i][0]; if (c[0] !== w[0] && max < 2) continue;
        var dd = dist(w, c, max); if (dd < bd || (dd === bd && V[i][1] > bf)) { bd = dd; best = c; bf = V[i][1]; }
      }
      if (best && bd <= max) { changed = true; return best; }
      return w;
    });
    // words run together, e.g. "medicarecard"
    if (!changed && words.length === 1 && words[0].length > 7) {
      for (var k = 4; k < words[0].length - 2; k++) { var a = words[0].slice(0, k), b = words[0].slice(k); if (known[a] && known[b]) return a + ' ' + b; }
    }
    return changed ? out.join(' ') : null;
  }
  // everyday words people type that our pages call something else
  var ALIAS = { superannuation: 'super', license: 'licence', licenses: 'licence', doctor: 'gp', doctors: 'gp', 'tax-file': 'tax file', tfn: 'tax file number', centerlink: 'centrelink', ambulance: 'emergency', lawyer: 'legal help', solicitor: 'legal help', landlord: 'renting', tenant: 'renting', pension: 'age pension', childcare: 'child care', daycare: 'child care', petrol: 'fuel' };
  function alias(q) { var ws = q.toLowerCase().split(/\s+/), ch = false, out = ws.map(function (w) { if (ALIAS[w] && ws.indexOf(ALIAS[w]) < 0) { ch = true; return ALIAS[w]; } return w; }).join(' '); return ch ? out : null; }
  function suggest(q) { var f = fix(q) || q.toLowerCase(), a = alias(f) || f; return a === q.toLowerCase().trim() ? null : a; }
  // aliases also count as known words, so a misspelt "supperannuation" is fixed to "superannuation", then to "super"
  Object.keys(ALIAS).forEach(function (k) { (window.__eaAliasWords = window.__eaAliasWords || []).push(k); });
  window.EA_fixQuery = function (q) { return suggest(q); };

  function enhance() {
    var gs = d.getElementById('gs'), gsr = d.getElementById('gsr'); if (!gs || !gsr) return;
    var q = gs.value.trim(); if (q.length < 3) return;
    var extra = '';
    var none = !gsr.querySelector('a:not(.sl):not(.shopall)');
    if (none || gsr.querySelectorAll('a:not(.sl):not(.shopall)').length < 2) {
      var f = suggest(q); if (f && f !== q.toLowerCase()) extra += '<div class="ea-dym">Did you mean <button type="button" class="linkbtn" data-dym="' + esc(f) + '">' + esc(f) + '</button>?</div>';
    }
    var cm = q.match(/^(?:compare\s+)?(.+?)\s+(?:vs\.?|versus|or|against|with|and)\s+(.+)$/i);
    if (cm && (/\b(vs\.?|versus|compare|comparison)\b/i.test(q))) extra = '<a class="ea-cmp" href="compare.html?a=' + encodeURIComponent(cm[1].replace(/^compare\s+/i,'')) + '&b=' + encodeURIComponent(cm[2]) + '"><b>Compare</b> ' + esc(cm[1].replace(/^compare\s+/i,'')) + ' and ' + esc(cm[2]) + ' side by side</a>' + extra;
    else if (/\b(compare|comparison|versus|vs)\b/i.test(q)) extra = '<a class="ea-cmp" href="compare.html"><b>Compare</b> two things side by side</a>' + extra;
    var ans = bestAnswer(q);
    if (ans) extra = '<div class="ea-qa" role="note"><span class="ea-qak">Quick answer</span><b>' + esc(ans.q) + '</b><p>' + esc(ans.a) + '</p><a href="' + esc(ans.u) + '">More in Questions and answers</a></div>' + extra;
    if (extra) { gsr.insertAdjacentHTML('afterbegin', extra); gsr.hidden = false; }
  }
  d.addEventListener('input', function (e) { if (e.target && e.target.id === 'gs') enhance(); });
  d.addEventListener('focusin', function (e) { if (e.target && e.target.id === 'gs') setTimeout(enhance, 0); });
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-dym]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var gs = d.getElementById('gs'); gs.value = b.getAttribute('data-dym'); gs.focus(); gs.dispatchEvent(new Event('input', { bubbles: true }));
  }, true);

  // ---------- 3. voice search ----------
  function cuse(n) { try { return (window.claude && window.claude.use) ? window.claude.use(n) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } }
  function addMic() {
    var gs = d.getElementById('gs'); if (!gs || d.getElementById('ea-mic')) return;
    var R = window.SpeechRecognition || window.webkitSpeechRecognition;
    cuse('dictation').then(function (dict) {
      if (!dict && !R) return;
      var b = d.createElement('button'); b.type = 'button'; b.id = 'ea-mic'; b.className = 'ea-mic'; b.setAttribute('aria-label', 'Search by voice');
      b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
      gs.parentNode.appendChild(b); gs.classList.add('has-mic');
      function put(t) { gs.value = t; gs.focus(); gs.dispatchEvent(new Event('input', { bubbles: true })); if (window.EA_saveSearch) window.EA_saveSearch(t); }
      b.addEventListener('click', function () {
        b.classList.add('on'); var off = function () { b.classList.remove('on'); };
        if (dict) { dict.onFinal(function (r) { off(); put(r.text); }); dict.start().catch(off); return; }
        try { var r = new R(); r.lang = 'en-AU'; r.interimResults = false; r.onresult = function (e) { put(e.results[0][0].transcript); }; r.onend = off; r.onerror = off; r.start(); } catch (e) { off(); }
      });
    });
  }

  // ---------- 4. People also ask (guide pages) ----------
  function paa() {
    var art = d.querySelector('article'), h1 = d.querySelector('article h1'); if (!art || !h1 || !d.querySelector('article .short') || d.querySelector('.ea-paa')) return;
    var words = toks(h1.textContent + ' ' + (d.querySelector('article .short') || {}).textContent).map(stem);
    var scored = QA.map(function (it) { var s = 0; words.forEach(function (w) { if (it.qt.indexOf(w) >= 0) s += 2; else if (it.at.indexOf(w) >= 0) s += 0.5; }); return [s, it]; })
      .filter(function (x) { return x[0] >= 2; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 4);
    if (scored.length < 2) return;
    var sec = d.createElement('section'); sec.className = 'ea-paa'; sec.setAttribute('aria-labelledby', 'ea-paa-h');
    sec.innerHTML = '<h2 id="ea-paa-h">People also ask</h2>' + scored.map(function (x) {
      return '<details><summary>' + esc(x[1].q) + '</summary><p>' + esc(x[1].a) + '</p><a href="' + esc(x[1].u) + '">More answers like this</a></details>';
    }).join('');
    art.parentNode.insertBefore(sec, art.nextSibling);
  }

  // ---------- 5. Collections ----------
  var CK = 'ea_coll';
  function colls() { var c = jget(CK, {}); return c && typeof c === 'object' && !Array.isArray(c) ? c : {}; }
  window.EA_colls = colls;
  function title() { var h = d.querySelector('h1'); return ((h && h.textContent) || d.title.split(' | ')[0]).trim().slice(0, 90); }
  function collPanel(btn) {
    var old = d.getElementById('ea-collp'); if (old) { old.remove(); return; }
    var C = colls(), names = Object.keys(C);
    var p = d.createElement('div'); p.id = 'ea-collp'; p.className = 'ea-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Save to a collection');
    p.innerHTML = '<b>Save to a collection</b>' + (names.length ? '<div class="ea-clist">' + names.map(function (n, i) {
      var on = (C[n] || []).some(function (x) { return x.u === page; });
      return '<label><input type="checkbox" data-coll="' + esc(n) + '"' + (on ? ' checked' : '') + '> ' + esc(n) + ' <span class="mut">(' + (C[n] || []).length + ')</span></label>';
    }).join('') + '</div>' : '<p class="mut">Group guides into your own lists, for example "Moving house" or "Tax time".</p>') +
      '<form class="ea-cnew"><label for="ea-cn" class="sr">New collection name</label><input id="ea-cn" maxlength="40" placeholder="New collection, e.g. Moving house"><button class="btn" type="submit">Create</button></form>' +
      '<p class="mut">Saved on this device. See them all in <a href="my-day.html#saved">My day</a>.</p><button type="button" class="linkbtn" data-cclose>Close</button>';
    (btn.closest('.acts') || btn).insertAdjacentElement('afterend', p);
    p.addEventListener('change', function (e) {
      var n = e.target.getAttribute('data-coll'); if (!n) return; var C2 = colls(); C2[n] = C2[n] || [];
      C2[n] = C2[n].filter(function (x) { return x.u !== page; }); if (e.target.checked) C2[n].unshift({ u: page, t: title(), at: Date.now() });
      jset(CK, C2);
    });
    p.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault(); var n = p.querySelector('#ea-cn').value.trim().replace(/\s+/g, ' ').slice(0, 40); if (!n) return;
      var C2 = colls(); if (Object.keys(C2).length >= 30 && !C2[n]) return;
      C2[n] = (C2[n] || []).filter(function (x) { return x.u !== page; }); C2[n].unshift({ u: page, t: title(), at: Date.now() }); jset(CK, C2);
      p.remove(); collPanel(btn);
    });
    p.querySelector('[data-cclose]').addEventListener('click', function () { p.remove(); btn.focus(); });
  }

  // ---------- 6. Share card with QR code ----------
  function loadQR(cb) {
    if (window.qrcode) return cb(window.qrcode);
    var s = d.createElement('script'); s.src = 'vendor/qrcode.js'; s.onload = function () { cb(window.qrcode); }; s.onerror = function () { cb(null); }; d.head.appendChild(s);
  }
  function shareCard(btn) {
    var old = d.getElementById('ea-qrp'); if (old) { old.remove(); return; }
    var url = location.href.split('#')[0].split('?')[0];
    var p = d.createElement('div'); p.id = 'ea-qrp'; p.className = 'ea-pop ea-qrp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Share this page');
    p.innerHTML = '<b>Share this page</b><canvas width="600" height="760" aria-label="Share card with QR code"></canvas><p class="mut">Scan the code with a phone camera to open this page.</p><div class="ea-qrb"><button type="button" class="btn" data-qdl>Save picture</button><button type="button" class="btn alt" data-qcopy>Copy link</button><button type="button" class="linkbtn" data-qclose>Close</button></div><p class="ea-qmsg mut" aria-live="polite"></p>';
    (btn.closest('.acts') || btn).insertAdjacentElement('afterend', p);
    var cv = p.querySelector('canvas'), cx = cv.getContext('2d'), msg = p.querySelector('.ea-qmsg');
    loadQR(function (qrcode) {
      var dark = '#16203a';
      cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, 600, 760);
      cx.fillStyle = '#1f45c8'; cx.fillRect(0, 0, 600, 14);
      cx.fillStyle = dark; cx.font = '600 30px Newsreader, Georgia, serif'; cx.fillText('AusSteps', 40, 70);
      cx.font = '700 34px "Schibsted Grotesk", system-ui, sans-serif';
      var words = title().split(' '), line = '', y = 130, lines = 0;
      words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (cx.measureText(t).width > 520 && line) { if (lines < 3) cx.fillText(line, 40, y); y += 42; lines++; line = w; } else line = t; });
      if (lines < 3) cx.fillText(line, 40, y);
      if (!qrcode) { msg.textContent = 'The QR code could not load here. Use Copy link instead.'; return; }
      var q = qrcode(0, 'M'); q.addData(url); q.make();
      var n = q.getModuleCount(), size = 400, cell = Math.floor(size / (n + 8)), off = Math.floor((600 - cell * n) / 2), top = 290;
      cx.fillStyle = dark;
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) cx.fillRect(off + c * cell, top + r * cell, cell, cell);
      cx.font = '600 20px "Schibsted Grotesk", system-ui, sans-serif'; cx.fillStyle = '#4b5563';
      cx.fillText('Free plain-English help for life in Australia', 40, 735);
    });
    p.querySelector('[data-qdl]').addEventListener('click', function () {
      cv.toBlob(function (b) {
        var file = null; try { file = new File([b], 'everyday-australia-share.png', { type: 'image/png' }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: title() }).catch(function () {}); return; }
        var a = d.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'everyday-australia-share.png'; d.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        msg.textContent = 'Picture saved.';
      });
    });
    p.querySelector('[data-qcopy]').addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { msg.textContent = 'Link copied.'; }, function () { msg.textContent = url; }); else msg.textContent = url;
    });
    p.querySelector('[data-qclose]').addEventListener('click', function () { p.remove(); btn.focus(); });
  }

  // ---------- 7. Was this helpful? ----------
  function helpful() {
    var hh = d.querySelector('article h1'), art = hh && hh.closest('article'); if (!art || d.querySelector('.ea-help') || page === 'index.html') return;
    var FB = jget('ea_fb', {}), mine = FB[page];
    var box = d.createElement('section'); box.className = 'ea-help'; box.setAttribute('aria-label', 'Feedback');
    function send(v, note) {
      if (!/^https?:/.test(location.protocol)) return;
      try { fetch('/.netlify/functions/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page: page, vote: v, note: note || '' }) }).catch(function () {}); } catch (e) {}
    }
    function paint() {
      mine = FB[page];
      box.innerHTML = mine ? '<p><b>Thanks for your feedback.</b> ' + (mine === 'no' ? 'We will use it to improve this page.' : 'Glad it helped.') + ' <button type="button" class="linkbtn" data-fbre>Change my answer</button></p>'
        : '<p><b>Was this page helpful?</b></p><div class="ea-fbb"><button type="button" class="btn alt" data-fb="yes">Yes</button><button type="button" class="btn alt" data-fb="no">No</button></div>';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.fbre) { delete FB[page]; jset('ea_fb', FB); paint(); return; }
      var v = b.dataset.fb; if (!v) return;
      if (v === 'yes') { FB[page] = 'yes'; jset('ea_fb', FB); send('yes'); paint(); return; }
      box.innerHTML = '<form class="ea-fbf"><label for="ea-fbn"><b>What was missing or wrong?</b> (optional, do not include personal details)</label><textarea id="ea-fbn" rows="3" maxlength="300"></textarea><div class="ea-fbb"><button class="btn" type="submit">Send</button><button class="btn alt" type="button" data-fbskip>Skip</button></div></form>';
      var f = box.querySelector('form');
      function done(note) { FB[page] = 'no'; jset('ea_fb', FB); send('no', note); paint(); }
      f.addEventListener('submit', function (ev) { ev.preventDefault(); var t = f.querySelector('textarea').value.trim().slice(0, 300); if (/\d[\d -]{7,}\d/.test(t)) t = t.replace(/\d[\d -]{7,}\d/g, '[number removed]'); done(t); });
      f.querySelector('[data-fbskip]').addEventListener('click', function () { done(''); });
      f.querySelector('textarea').focus();
    });
    paint();
    var paaBox = d.querySelector('.ea-paa'); (paaBox || art).insertAdjacentElement('afterend', box);
  }

  // ---------- 8. Countdowns ----------
  // Dates checked on official sites (NSW Government, Fair Work Ombudsman, state and territory education departments, ATO), Nov to Dec 2026.
  var DATES = [
    ['2026-12-18', 'NSW school holidays start', 'nsw', 'Eastern division public schools'],
    ['2026-12-11', 'NT school holidays start', 'nt', 'Students finish Thursday 10 December (government schools)'],
    ['2026-12-12', 'QLD school holidays start', 'qld', 'Term 4 ends Friday 11 December (state schools)'],
    ['2026-12-12', 'SA school holidays start', 'sa', 'Term 4 ends Friday 11 December (state schools)'],
    ['2026-12-18', 'WA school holidays start', 'wa', 'Term 4 ends Thursday 17 December (public schools)'],
    ['2026-12-19', 'VIC school holidays start', 'vic', 'Term 4 ends Friday 18 December'],
    ['2026-12-19', 'TAS school holidays start', 'tas', 'Term 4 ends Friday 18 December (government schools)'],
    ['2026-12-19', 'ACT school holidays start', 'act', 'Term 4 ends Friday 18 December (public schools)'],
    ['2026-12-25', 'Christmas Day', '', 'Public holiday'],
    ['2026-12-28', 'Boxing Day public holiday', '', 'Monday 28 December, as Boxing Day is a Saturday (most states)'],
    ['2027-01-01', "New Year's Day", '', 'Public holiday'],
    ['2027-01-26', 'Australia Day', '', 'Public holiday'],
    ['2027-03-26', 'Good Friday', '', 'Easter public holidays begin'],
    ['2027-06-30', 'End of the financial year', '', 'Last day of the 2026-27 tax year'],
    ['2027-10-31', 'Tax return due', '', 'If you lodge it yourself (a tax agent may give you longer)']
  ];
  function countdowns(el, max) {
    if (!el) return;
    var st = ''; try { st = (localStorage.getItem('ea_state') || '').toLowerCase(); } catch (e) {}
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var list = DATES.filter(function (x) { return !x[2] || (st ? x[2] === st : x[2] === 'nsw'); }).map(function (x) {
      var p = x[0].split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2]); return { dt: dt, n: Math.round((dt - now) / 864e5), t: x[1], s: x[3], loc: x[2] };
    }).filter(function (x) { return x.n >= 0; }).sort(function (a, b) { return a.dt - b.dt; }).slice(0, max || 3);
    if (!list.length) { el.hidden = true; return; }
    el.innerHTML = '<h2 class="ea-cdh">Coming up</h2><ul class="ea-cd">' + list.map(function (x) {
      return '<li><span class="ea-cdn"><b>' + (x.n === 0 ? 'Today' : x.n) + '</b>' + (x.n === 0 ? '' : x.n === 1 ? ' day' : ' days') + '</span><span><b>' + esc(x.t) + '</b><small>' +
        esc(x.dt.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })) + ' · ' + esc(x.s) + '</small></span></li>';
    }).join('') + '</ul><a class="ea-cdmore" href="calendar.html">Full calendar</a>';
  }
  window.EA_countdowns = countdowns;
  window.addEventListener('ea-state', function () { countdowns(d.getElementById('ea-countdown'), 3); });

  function addPageButtons() {
    var shareBtn = d.querySelector('[data-share]'); if (!shareBtn || d.querySelector('[data-coll-btn]')) return;
    var c = d.createElement('button'); c.type = 'button'; c.className = shareBtn.className; c.setAttribute('data-coll-btn', ''); c.textContent = '+ Collection';
    var q = d.createElement('button'); q.type = 'button'; q.className = shareBtn.className; q.setAttribute('data-qr-btn', ''); q.textContent = 'QR code';
    shareBtn.insertAdjacentElement('afterend', q); shareBtn.insertAdjacentElement('afterend', c);
    c.addEventListener('click', function () { collPanel(c); });
    q.addEventListener('click', function () { shareCard(q); });
  }

  function ready() {
    addMic(); paa(); helpful(); addPageButtons();
    countdowns(d.getElementById('ea-countdown'), 3);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ready); else ready();
})();

(function(){document.addEventListener('input',function(e){var t=e.target;if(!t||!t.matches||!t.matches('input[data-filter]'))return;var q=t.value.toLowerCase(),l=t.getAttribute('data-filter')==='all'?(t.closest('main')||document):t.nextElementSibling;if(l)l.querySelectorAll(t.getAttribute('data-filter')==='all'?'ul.mtlist li':'li').forEach(function(x){x.hidden=!!q&&x.textContent.toLowerCase().indexOf(q)<0});});})();

(function(){function f(i){i.addEventListener('error',function(){var p=i.closest('.pagephoto');if(p)p.remove();else i.remove();});}document.querySelectorAll('img.mag-photo,.pagephoto img,.hero-img,.ptile img').forEach(f);})();

(function(){document.querySelectorAll('.gsw form,form.gsw,form.mag-search').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var r=document.querySelector('#gsr a');if(r)location.href=r.href;});});})();

(function(){var h=document.querySelector('.home-lean');if(!h)return;var b=h.querySelector('.leanbtn');
function openFor(id){if(!id)return;var t=document.getElementById(id);if(!t)return;var sec=t.closest('.mag-front,.mag-tools,.mag-comm,.mag-all');if(sec&&!h.classList.contains('lean-all')){h.querySelectorAll('.mag-front.is-open').forEach(function(x){if(x!==sec)x.classList.remove('is-open')});sec.classList.add('is-open');if(!sec.classList.contains('mag-front'))h.classList.add('lean-all');}setTimeout(function(){t.scrollIntoView({behavior:'smooth',block:'start'})},30);}
if(b)b.addEventListener('click',function(){var on=h.classList.toggle('lean-all');b.setAttribute('aria-expanded',on);b.textContent=on?'Show less':'Show all topics, tools and news';if(!on)window.scrollTo({top:0,behavior:'smooth'});});
window.addEventListener('hashchange',function(){openFor(location.hash.slice(1))});if(location.hash)openFor(location.hash.slice(1));})();

(function(){if(/(^|\/)(index\.html)?$/.test(location.pathname))return;var main=document.querySelector('main');if(!main)return;
var groups=new Map();main.querySelectorAll('h2').forEach(function(h){if(h.closest('.pageqa,.sharebar,.supunit,.stfold,.stpane,details,nav,.toc,.foot,.bnav,section.card'))return;var p=h.parentElement;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(h);});
groups.forEach(function(hs){if(hs.length<99)return;hs.slice(2).forEach(function(h){if(/^(sources|share this page|questions people ask)$/i.test(h.textContent.trim()))return;var nodes=[],n=h.nextElementSibling;while(n&&n.tagName!=='H2'&&!n.matches('.pageqa,.sharebar,.supunit,.bnav,.foot')){nodes.push(n);n=n.nextElementSibling;}if(!nodes.length)return;
var d=document.createElement('details');d.className='secfold';var s=document.createElement('summary');s.textContent=h.textContent.trim();d.appendChild(s);h.parentNode.insertBefore(d,h);d.appendChild(h);h.classList.add('sr');nodes.forEach(function(x){d.appendChild(x)});});});
function op(){var id=location.hash.slice(1);if(!id)return;var t=document.getElementById(id);if(!t)return;var d=t.closest('details.secfold');if(d&&!d.open){d.open=true;setTimeout(function(){t.scrollIntoView({block:'start'})},20);}}
window.addEventListener('hashchange',op);op();
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;var t=document.getElementById(a.getAttribute('href').slice(1));var d=t&&t.closest('details.secfold');if(d)d.open=true;});})();

/* Movement: cards, tiles and answers slide in as they come into view (off when the phone asks for less motion) */
(function(){
  try {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var sel = '.rcard, .ptiles-foot .ptile, main nav.toc a, .relcards h2, .aiqa, .where .wg, .pageqa details, .sharebar';
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, {rootMargin: '0px 0px -8% 0px', threshold: 0.08});
    function arm(root){ var n = 0; (root || document).querySelectorAll(sel).forEach(function(x){ if (x.classList.contains('rv')) return; var r = x.getBoundingClientRect(); if (r.top < innerHeight * 0.9) return; x.classList.add('rv'); x.style.transitionDelay = (n++ % 6) * 60 + 'ms'; io.observe(x); }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ arm(); }); else arm();
    new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(function(nd){ if (nd.nodeType === 1) arm(nd.parentNode || nd); }); }); }).observe(document.body, {childList: true, subtree: true});
    var last = '';
    if (document.querySelector('.tool .out')) setInterval(function(){ var b = document.querySelector('.tool .out .big'); if (!b) return; if (last && b.textContent !== last) { b.classList.add('bump'); setTimeout(function(){ b.classList.remove('bump'); }, 260); } last = b.textContent; }, 300);
  } catch (e) {}
})();

/* 3D tilt: card photos lean toward the mouse on computers. Off for touch screens and reduced motion. */
(function(){
  if (!window.matchMedia || !matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SEL = '.ptile,.rcard,.mag-art a,.mag-lead a,.mag-subs a,.azc .pkhero';
  document.addEventListener('pointermove', function(e){
    var c = e.target.closest && e.target.closest(SEL); if (!c) return;
    var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.classList.add('tilt-on');
    c.querySelectorAll('img').forEach(function(im){ im.style.setProperty('--ry', (x * 6).toFixed(1) + 'deg'); im.style.setProperty('--rx', (-y * 5).toFixed(1) + 'deg'); });
  }, {passive: true});
  document.addEventListener('pointerout', function(e){
    var c = e.target.closest && e.target.closest(SEL); if (!c || c.contains(e.relatedTarget)) return;
    c.classList.remove('tilt-on'); c.querySelectorAll('img').forEach(function(im){ im.style.removeProperty('--rx'); im.style.removeProperty('--ry'); });
  }, {passive: true});
})();

/* Seasonal sections hide themselves after their end date (data-until="YYYY-MM-DD"). */
(function(){var t=new Date().toISOString().slice(0,10);document.querySelectorAll('[data-until]').forEach(function(x){if(t>x.getAttribute('data-until'))x.hidden=true;});})();

/* Homepage: a new "Tip of the day" from the site's own questions and answers, matched to the reader's state, easy to share. */
(function(){
  if(!/(^|\/)(index(\.html)?)?$/.test(location.pathname))return;
  function build(){
    var main=document.querySelector('main');if(!main||document.getElementById('tipday'))return;
    var SI=window.H2C_SEARCH||[];var fit=window.EA_stateFit||function(){return 0};
    var L=SI.filter(function(x){return x&&x.k==='Q&A'&&x.d&&!/halal/i.test(x.t)&&!/^about\.html/.test(x.u||'')&&!/\b(die|dies|died|death|dead|funeral|grief|divorce|separat|violence|abuse|suicid|self-harm|crisis|mental|arrest|police|court|debt|bankrupt|homeless|evict|afterpay|pay later|bnpl|credit card|loan|interest|gambl|alcohol)/i.test(x.t+' '+x.d)&&fit(x.t+' '+x.d,x.u)>=0;});
    if(!L.length)return;
    var day=Math.floor((Date.now()+11*36e5)/864e5),it=L[day%L.length];var full=String(it.x||it.d||'');if(full.indexOf(it.t)===0)full=full.slice(it.t.length).trim();var ss=full.match(/[^.!?]+[.!?]+/g)||[full],ans='';for(var k=0;k<ss.length&&(ans+ss[k]).length<=320;k++)ans+=ss[k];ans=(ans||ss[0]).trim();
    var url='https://aussteps.com/'+String(it.u||'').replace(/^\//,'');
    var msg=it.t+'\n'+ans+'\nMore: '+url;
    var sec=document.createElement('section');sec.id='tipday';sec.className='tipday';sec.setAttribute('aria-labelledby','tipday-h');
    sec.innerHTML='<p class="tipday-k">Tip of the day</p><h2 id="tipday-h"></h2><p class="tipday-a"></p><div class="tipday-act"><a class="btn" href="">Read more</a><a class="btn tipday-wa" target="_blank" rel="noopener" href="">Share on WhatsApp</a><button type="button" class="btn tipday-cp">Copy</button></div>';
    sec.querySelector('h2').textContent=it.t;sec.querySelector('.tipday-a').textContent=ans;
    sec.querySelector('.tipday-act a').href=it.u;sec.querySelector('.tipday-wa').href='https://wa.me/?text='+encodeURIComponent(msg);
    var cp=sec.querySelector('.tipday-cp');cp.addEventListener('click',function(){(navigator.clipboard?navigator.clipboard.writeText(msg):Promise.reject()).then(function(){cp.textContent='Copied';},function(){cp.textContent='Copy failed';});});
    var at=main.querySelector('.howto4')||main.querySelector('.mag-all');if(at&&at.parentNode)at.parentNode.insertBefore(sec,at);else main.appendChild(sec);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
  document.addEventListener('ea:search',build);
  window.addEventListener('storage',function(e){if(e.key==='ea_state'){var o=document.getElementById('tipday');if(o)o.remove();build();}});
})();

/* AusSteps: pick the nicest available voice; remembers the user's choice */
(function(){
  if (!('speechSynthesis' in window)) return;
  var ss = window.speechSynthesis;
  function norm(l){ return (l || '').replace('_', '-').toLowerCase(); }
  function score(v, lang){
    var l = norm(v.lang), L = norm(lang || 'en-AU'), p = L.split('-')[0], s = 0;
    if (l === L) s += 6; else if (l.split('-')[0] === p) s += 3; else return -99;
    if (p === 'en' && /-au$/.test(l)) s += 2;
    if (/natural|neural|online|enhanced|premium|wavenet|studio/i.test(v.name)) s += 5;
    if (/google/i.test(v.name)) s += 3;
    if (/espeak|compact|robot|novelty|whisper|zarvox|bells|bad news|cellos|organ/i.test(v.name)) s -= 8;
    return s;
  }
  window.EA_voice = {
    score: score,
    list: function(lang){ var p = norm(lang || 'en').split('-')[0]; return (ss.getVoices() || []).filter(function(v){ return norm(v.lang).split('-')[0] === p; }).sort(function(x, y){ return score(y, lang) - score(x, lang); }); },
    pick: function(lang){
      var saved = ''; try { saved = localStorage.getItem('ea_voice') || ''; } catch (e) {}
      var vs = ss.getVoices() || [], best = null, bs = -50;
      for (var i = 0; i < vs.length; i++){ var s = score(vs[i], lang); if (s < -50) continue; if (saved && vs[i].voiceURI === saved) return vs[i]; if (s > bs){ bs = s; best = vs[i]; } }
      return best;
    },
    rate: function(){ var r = 1; try { r = parseFloat(localStorage.getItem('ea_vrate')) || 1; } catch (e) {} return r; },
    apply: function(u, lang){ var v = this.pick(lang || u.lang || 'en-AU'); if (v){ u.voice = v; u.lang = v.lang; } else if (lang) u.lang = lang; u.rate = this.rate(); u.pitch = 1; return u; }
  };
  ss.getVoices(); try { ss.addEventListener('voiceschanged', function(){ ss.getVoices(); }); } catch (e) {}
})();

/* 3D photos on phones: pictures shift and catch the light as the phone tilts. Off with reduced motion. */
(function(){
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('DeviceOrientationEvent' in window) || !matchMedia('(pointer: coarse)').matches) return;
  var root = document.documentElement, b0 = null, g0 = null, tx = 0, ty = 0, raf = 0, on = false;
  function clamp(v){ return v > 1 ? 1 : v < -1 ? -1 : v; }
  function paint(){ raf = 0; root.style.setProperty('--gx', tx.toFixed(3)); root.style.setProperty('--gy', ty.toFixed(3)); }
  function onTilt(e){
    if (e.beta == null || e.gamma == null) return;
    if (b0 === null){ b0 = e.beta; g0 = e.gamma; }
    b0 += (e.beta - b0) * 0.01; g0 += (e.gamma - g0) * 0.01;
    tx = clamp((e.gamma - g0) / 14); ty = clamp((e.beta - b0) / 14);
    if (!on){ on = true; root.classList.add('gyro3d'); }
    if (!raf) raf = requestAnimationFrame(paint);
  }
  window.addEventListener('deviceorientation', onTilt, { passive: true });
  document.addEventListener('visibilitychange', function(){ if (document.hidden) b0 = null; });
})();

/* Page backgrounds: soft photos that suit the page, changing every few seconds. Off with reduced data; still with reduced motion. */
(function(){
  var path = location.pathname.toLowerCase();
  if (/kids|tap-and-listen|memory-match|australia-quiz|maths-sprint|word-search|sudoku|community-admin/.test(path)) return;
  try { if (navigator.connection && navigator.connection.saveData) return; } catch (e) {}
  var T = [
    [/money|bank|tax|budget|saving|super|zakat|debt|bill|pay|price|deal|shop|cashback|receipt|support/, ['1534951009808-766178b47a4f','1656049471454-ff3c59812741','1725258080098-727051947997']],
    [/rent|housing|home|house|moving|stay-a-month|first-home|tradie|diy|paint|tile|concrete|roof/, ['1560518883-ce09059eeffa','1624137527136-66e631bdaa0e','1655300256335-beef51a914fe']],
    [/health|medic|gp|doctor|immunis|vaccin|hospital|dental|mental|ndis|aged/, ['1505751172876-fa1923c5c528','1655313719493-16ebe4906441','1631549916768-4119b2e5f926']],
    [/school|study|educat|uni|tafe|course|scholar|naplan/, ['1580582932707-520aed937b7b']],
    [/transport|driv|licen|car|fuel|toll|train|ev-|towing|tyre|trip-fuel/, ['1593254192056-e86a24a58c28','1618147686002-84b07f8bcf69','1615829386703-e2bb66a7cb7d']],
    [/energy|solar|battery|electric|hot-water|power|air-con|pool-pump|appliance/, ['1694327671725-e2a81cda3436','1655300256335-beef51a914fe','1593941707874-ef25b8b4a92b']],
    [/food|grocer|cook|eat|meal|halal/, ['1542838132-92c53300491e','1466637574441-749b8f19452f']],
    [/emergency|safety|fire|flood|storm|scam|outage|kit/, ['1624638760852-8ede1666ab07','1509414556967-312906f278a0']],
    [/legal|law|court|rights|consumer|government|vote|citizen|passport|visa/, ['1676181739859-08330dea8999','1672264597620-d792bb6de88d','1454496406107-dc34337da8d6']],
    [/pet/, ['1520038410233-7141be7e6f97']],
    [/ramadan|eid|mosque|prayer|islam/, ['1519818187420-8e49de7adeef']],
    [/\bai\b|ai-guide|app|phone|mobile|internet|tech|browser|ask/, ['1592890288564-76628a30a657']],
    [/game|dice/, ['1642056446796-8c7d1dcb630b']],
    [/job|work|industr|career|resume/, ['1567954970774-58d6aa6c50dc']]
  ];
  var STATE = {nsw:['1506973035872-a4ec16b8e8d9','1513343987712-5da15ea2a9bb'], vic:['1578285058791-4110cc60f2cf'], qld:['1610056352054-a68fe4f998e1'], wa:['1583689763994-88a2fdf4b9c3'], sa:['1757477856875-43d0d7728ce4'], tas:['1599411989681-3b7f4c983220'], act:['1672264597620-d792bb6de88d'], nt:['1529108190281-9a4f620bc2d8']};
  var AUS = ['1506973035872-a4ec16b8e8d9','1529108190281-9a4f620bc2d8','1578285058791-4110cc60f2cf','1599411989681-3b7f4c983220','1610056352054-a68fe4f998e1','1583689763994-88a2fdf4b9c3'];
  var st = ''; try { st = localStorage.getItem('ea_state') || ''; } catch (e) {}
  var ids = [];
  var travel = /tour|beach|visit|places|sightseeing|your-state|living|state/.test(path);
  if (!travel) for (var i = 0; i < T.length; i++) if (T[i][0].test(path)) { ids = T[i][1].slice(); break; }
  var hero = document.querySelector('figure.pagephoto img, .hero img');
  var hid = hero && (hero.getAttribute('src') || '').match(/photo-(\d+-[0-9a-f]+)/);
  if (hid && ids.indexOf(hid[1]) < 0) ids.unshift(hid[1]);
  if (!ids.length || travel) { var mine = STATE[st] || []; ids = ids.concat(mine, AUS.filter(function (x) { return mine.indexOf(x) < 0; })); }
  ids = ids.filter(function (x, k) { return ids.indexOf(x) === k; }).slice(0, 5);
  var w = Math.min(1600, Math.max(800, Math.round(Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 1.5) / 200) * 200));
  function cdn(id) { return '/.netlify/images?url=' + encodeURIComponent('https://images.unsplash.com/photo-' + id + '?fit=crop&w=' + w) + '&w=' + w + '&q=50'; }
  function raw(id) { return 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + w + '&q=50'; }
  if (document.documentElement.classList.contains('pro')) {
    if (hero || document.querySelector('.hero-img')) return;
    var h1 = document.querySelector('main h1, .wrap h1'); if (!h1 || h1.closest('.prohero,.kfun,.app-home')) return;
    var ph = document.createElement('div'); ph.className = 'prohero';
    var im0 = document.createElement('img'); im0.alt = ''; im0.decoding = 'async'; im0.setAttribute('fetchpriority', 'high');
    im0.addEventListener('error', function () { if (im0.src.indexOf('/.netlify/') > -1) im0.src = raw(ids[0]); });
    im0.src = cdn(ids[0]); ph.appendChild(im0);
    var cr = h1.previousElementSibling; if (cr && cr.classList.contains('crumbs')) ph.appendChild(cr);
    h1.parentNode.insertBefore(ph, h1); ph.appendChild(h1);
    var eh = ph.parentNode.querySelector(':scope > .easyhelp'); if (eh && (eh.compareDocumentPosition(ph) & 4)) ph.parentNode.insertBefore(ph, eh);
    return;
  }
  var box = document.createElement('div'); box.id = 'ea-bg'; box.setAttribute('aria-hidden', 'true');
  var a = document.createElement('img'), b = document.createElement('img');
  [a, b].forEach(function (im) { im.alt = ''; im.decoding = 'async'; im.addEventListener('error', function () { var m = (im.src || '').match(/photo-(\d+-[0-9a-f]+)/); if (m && im.src.indexOf('/.netlify/') > -1) im.src = raw(m[1]); }); box.appendChild(im); });
  document.body.insertBefore(box, document.body.firstChild);
  document.documentElement.classList.add('hasbg');
  var n = 0, front = a; a.src = cdn(ids[0]); a.className = 'on';
  if (ids.length < 2 || (matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  setInterval(function () {
    if (document.hidden) return;
    n = (n + 1) % ids.length; var back = front === a ? b : a;
    back.onload = function () { back.className = 'on'; front.className = ''; front = back; };
    back.src = cdn(ids[n]);
  }, 9000);
})();

/* Sales box on the home page: swipeable shop cards, like a product carousel (no prices: links open live shop searches). */
(function(){
  var ul = document.querySelector('.salesnow ul.pkgrid'); if (!ul || document.documentElement.classList.contains('pro')) return; /* pro design: plain rows, no emoji tiles */
  var E = [[/kid|school/,'🎒'],[/kitchen/,'🍳'],[/phone|tech/,'📱'],[/home|clean/,'🧹'],[/prayer|gift/,'🕌'],[/summer|outdoor/,'🏖️'],[/fashion|cloth|shoe/,'👟'],[/beauty/,'🧴'],[/pet/,'🐾']];
  ul.className = 'pkcar';
  [].forEach.call(ul.children, function (li, i) {
    var b = li.querySelector('b'), l = li.querySelector('.kitl a'); if (!b || !l) return;
    var t = b.textContent.toLowerCase(), em = '🛍️';
    for (var k = 0; k < E.length; k++) if (E[k][0].test(t)) { em = E[k][1]; break; }
    var a = document.createElement('a'); a.className = 'pktile'; a.href = l.href; a.target = '_blank'; a.rel = l.rel; a.style.setProperty('--h', (i * 47 + 190) % 360);
    a.setAttribute('aria-label', b.textContent + ' deals on Amazon');
    a.innerHTML = '<span class="pkemo" aria-hidden="true">' + em + '</span><span class="pkchip">Sale picks</span>';
    li.className = 'pkcard'; b.className = 'pkname'; li.insertBefore(a, li.firstChild);
  });
})();

/* About you: age group, boy or girl (optional) and interests. Kept only on this device; never sent anywhere.
   Under 18: adult-only parts (buying and selling, chat with strangers, money products, shop links) are hidden. */
(function(){
  var PK = 'ea_profile', D = document, root = D.documentElement;
  function P(){ try { return JSON.parse(localStorage.getItem(PK) || '{}') || {}; } catch (e) { return {}; } }
  function save(p){ try { localStorage.setItem(PK, JSON.stringify(p)); return true; } catch (e) { return false; } }
  window.EA_me = P; window.EA_meSave = save;
  window.EA_LIKES = [
    ['sport', 'Sport and fitness', [['Sport and activities', 'sport.html'], ['Beaches and places to visit', 'places-to-visit-beaches-australia.html']]],
    ['games', 'Games and puzzles', [['Games', 'games.html'], ['Australia quiz', 'australia-quiz.html'], ['Sudoku', 'sudoku-online-free.html'], ['Video game ratings', 'video-games-ratings-loot-boxes-australia.html']]],
    ['tech', 'Phones, apps and AI', [['AI made simple', 'ai-guide-australia.html'], ['Apps and games guide', 'download-apps-social-chat-games.html'], ['Check a scam message', 'scam-checker.html'], ['Compare mobile plans', 'mobile-plans-compare.html']]],
    ['cars', 'Cars and driving', [['Learner licence and driving schools', 'driving-schools-learner-licence.html'], ['Buying a used car', 'buying-a-used-car-rego-ppsr.html'], ['Trip fuel cost', 'trip-fuel-cost-calculator.html'], ['EV or petrol?', 'ev-vs-petrol-cost-calculator.html']]],
    ['outdoors', 'Travel and outdoors', [['Tour Australia', 'tour-australia-guide.html'], ['Beaches and sightseeing', 'beaches-sightseeing-australia.html'], ['Getting around', 'get-around.html']]],
    ['cooking', 'Cooking and food', [['Cooking', 'cooking.html'], ['Halal food in Australia', 'halal-food-australia.html'], ['Eat for less', 'eat-for-less-halal-deals.html']]],
    ['art', 'Art, crafts and making', [['Printables', 'printables.html'], ['Posters', 'posters.html'], ['Photo helper', 'photo-helper.html']]],
    ['study', 'Study and learning', [['Subjects by year', 'study-subjects-by-year.html'], ['Scholarships', 'study-scholarships-australia.html'], ['Maths sprint', 'maths-sprint-game.html'], ['Education guide', 'education.html']]],
    ['faith', 'Faith and community', [['Ramadan and Eid', 'ramadan-eid-australia.html'], ['Faith and community directory', 'community-faith-directory-australia.html']]],
    ['health', 'Health and wellbeing', [['Find a bulk billing GP', 'find-a-gp-bulk-billing.html'], ['Medicare guide', 'medicare-australia-guide.html'], ['Health directory', 'health-directory-australia.html']]],
    ['family', 'Family and kids', [['Family payments', 'family-payments-parental-leave-australia.html'], ['Child Care Subsidy', 'child-care-subsidy-3-day-guarantee.html'], ['Kids zone', 'kids.html']]],
    ['money', 'Money and saving', [['Money saving plan', 'money-saving-plan.html'], ['Savings goal', 'savings-goal-calculator.html'], ['Monthly budget', 'monthly-budget-calculator.html']], 'adult'],
    ['shopping', 'Shopping and fashion', [['Shopping directory', 'shopping-directory-australia.html'], ['Deals and rebates', 'deals-savings-rebates-australia.html'], ['Receipts and cashback', 'receipts-cashback.html']], 'adult'],
    ['home', 'Home and DIY', [['Find a tradie', 'tradie-finder-australia.html'], ['Paint calculator', 'paint-calculator.html'], ['Tile calculator', 'tile-calculator.html']], 'adult'],
    ['work', 'Work and business', [['Jobs and work', 'jobs-work-directory-australia.html'], ['Minimum wage', 'minimum-wage-australia-2026.html'], ['Start a small business', 'start-a-small-business-abn-gst.html']], 'adult'],
    ['pets', 'Pets and animals', [['Pets in Australia', 'pets-australia.html']]]
  ];
  /* Popular picks to start with, changed freely on My page. */
  window.EA_LIKE_START = { 'boy-minor': ['sport', 'games', 'tech', 'cars'], 'girl-minor': ['art', 'cooking', 'games', 'study'], 'boy-adult': ['sport', 'cars', 'tech', 'money'], 'girl-adult': ['cooking', 'health', 'family', 'shopping'] };
  var p = P(), age = p.age || '', minor = age === 'u13' || age === '13-17';
  if (minor) root.classList.add('minor'); if (age === 'u13') root.classList.add('u13');
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var ADULT = /^(market|community|community-admin|buying-selling-marketplaces-australia|online-side-business-accounts-australia|buy-now-pay-later-afterpay-zip)\.html$/;
  function el(t, c, x){ var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  if (minor && ADULT.test(page)) {
    var main = D.querySelector('main'); if (main) {
      main.textContent = '';
      var s = el('section', 'agewall'); s.appendChild(el('h1', null, 'This part is for adults'));
      s.appendChild(el('p', null, 'You told us you are under 18. Buying and selling, chatting with people you do not know, and money products are for adults only.'));
      var row = el('div', 'airow');
      [[age === 'u13' ? 'Kids zone' : 'Study help', age === 'u13' ? 'kids.html' : 'education.html'], ['Games', 'games.html'], ['Home', 'index.html']].forEach(function (l) { var a = el('a', 'btn', l[0]); a.href = l[1]; row.appendChild(a); });
      s.appendChild(row);
      var n = el('p', 'mut'); n.appendChild(D.createTextNode('Need to talk to someone? Kids Helpline is free, private and open 24 hours: 1800 55 1800. If this age is wrong, change it on ')); var m = el('a', null, 'My Australia'); m.href = 'my.html#myform'; n.appendChild(m); n.appendChild(D.createTextNode('.'));
      s.appendChild(n); main.appendChild(s);
    }
  }
  /* Ask once for the age group (again after a week if skipped). */
  if (age || /^(privacy|terms|delete-my-data|my)\.html$/.test(page)) return;
  var asked = 0; try { asked = +localStorage.getItem('ea_age_ask') || 0; } catch (e) {}
  if (Date.now() - asked < 7 * 864e5) return;
  setTimeout(function(){
    var box = el('div', 'agesheet'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Your age group');
    box.appendChild(el('b', null, 'How old are you?'));
    box.appendChild(el('p', null, 'So we show the right things for your age. Saved only on this device.'));
    var r = el('div', 'agebtns');
    [['u13', 'Under 13'], ['13-17', '13 to 17'], ['18+', '18 or over']].forEach(function (o) {
      var b = el('button', 'btn', o[1]); b.type = 'button';
      b.addEventListener('click', function(){
        var q = P(); q.age = o[0]; save(q); box.remove();
        if (o[0] !== '18+') { root.classList.add('minor'); if (o[0] === 'u13') root.classList.add('u13'); if (ADULT.test(page)) location.reload(); }
        var t = el('div', 'agesheet agedone'); t.setAttribute('role', 'status');
        var a = el('a', null, 'Tell us what you like'); a.href = 'my.html#about';
        t.appendChild(D.createTextNode('Thanks. ')); t.appendChild(a); t.appendChild(D.createTextNode(' to get suggestions for you.'));
        D.body.appendChild(t); setTimeout(function(){ t.remove(); }, 7000);
      });
      r.appendChild(b);
    });
    var later = el('button', 'agelater', 'Not now'); later.type = 'button';
    later.addEventListener('click', function(){ try { localStorage.setItem('ea_age_ask', String(Date.now())); } catch (e) {} box.remove(); });
    r.appendChild(later); box.appendChild(r); D.body.appendChild(box);
  }, 1200);
})();

/* Private page-view counter: sends only the page address, the referring site's name and whether this is the app.
   No cookies, no IDs. The first view of the day from a browser is flagged (a date kept on the device only) to count visitors.
   Skipped for automated browsers, on preview copies, and on devices switched off on the Site visits page. */
(function(){
  try {
    if (navigator.webdriver || !/^(aussteps\.com|www\.aussteps\.com|aussteps\.netlify\.app)$/.test(location.hostname)) return;
    var ref = ''; try { var h = document.referrer ? new URL(document.referrer).hostname : ''; if (h && h !== location.hostname) ref = h; } catch (e) {}
    var app = /^android-app:/.test(document.referrer) || (matchMedia && matchMedia('(display-mode: standalone)').matches);
    try { if (localStorage.getItem('ea_nocount') === '1') return; } catch (e) {}
    var first = 0; try { var td = new Date().toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' }); if (localStorage.getItem('ea_seen') !== td) { first = 1; localStorage.setItem('ea_seen', td); } } catch (e) {}
    var body = JSON.stringify({ p: location.pathname, r: ref.replace(/^android-app:\/\//, ''), a: app ? 1 : 0, u: first });
    if (navigator.sendBeacon) navigator.sendBeacon('/.netlify/functions/hit', new Blob([body], { type: 'application/json' }));
    else fetch('/.netlify/functions/hit', { method: 'POST', body: body, keepalive: true });
  } catch (e) {}
})();
/* Review dates: show when a guide was last checked, and flag guides due for a fresh review (over 90 days). */
(function(){function run(){try{var M=['january','february','march','april','may','june','july','august','september','october','november','december'];var el=null,m=null;var ps=document.querySelectorAll('main p.mut, main p.note');for(var i=0;i<ps.length;i++){var t=ps[i].textContent;var r=t.match(/Last checked(?: against these sources)?:\s*(\d{1,2})\s+([A-Za-z]+)\s+(20\d\d)/);if(r){el=ps[i];m=r;break;}}if(!m)return;var mo=M.indexOf(m[2].toLowerCase());if(mo<0)return;var d=new Date(+m[3],mo,+m[1]);var days=Math.floor((Date.now()-d.getTime())/864e5);var lab=m[1]+' '+m[2].slice(0,3)+' '+m[3];var ex=document.querySelector('.ea-meta .chk');if(ex){if(days>90){ex.textContent='Due for review: last checked '+lab+'. Check the official source before you act.';ex.classList.add('due');}return;}var h1=document.querySelector('main h1');if(!h1||document.querySelector('.chkd'))return;var p=document.createElement('p');p.className='chkd'+(days>90?' due':'');if(days>90){p.textContent='Due for review: last checked '+lab+'. Rules may have changed, so check the official source before you act.';}else{p.textContent='Checked against official sources on '+lab;}h1.insertAdjacentElement('afterend',p);}catch(e){}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(run,0)});else setTimeout(run,0);})();
/* Install help: show the right steps for this phone, and a gentle reminder after a few visits. */
(function(){try{var ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),android=/Android/.test(ua);var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true||/^android-app:/.test(document.referrer||'');var box=document.getElementById('forphone');if(box){var h='';if(standalone){h='<h2>You are already using the app</h2><p>AusSteps is open from your home screen. Nothing more to do.</p>';}else if(ios){h='<h2>On your iPhone or iPad</h2><ol><li>Open aussteps.com in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (the square with an arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>';}else if(android){h='<h2>On your Android phone</h2><p>Use the download button below, or in Chrome tap the menu (three dots) and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>';}else{h='<h2>On this computer</h2><p>In Chrome or Edge, click the install icon in the address bar, or choose <b>Install AusSteps</b> from the browser menu. On your phone, open aussteps.com and follow the steps below.</p>';}box.innerHTML=h;box.hidden=false;}
if(standalone||!(ios||android))return;var n=0;try{if(localStorage.getItem('ea_inst_no')||sessionStorage.getItem('ea_inst_seen'))return;var dd=JSON.parse(localStorage.getItem('ea_inst_days')||'[]'),td=new Date().toISOString().slice(0,10);if(dd.indexOf(td)<0){dd.push(td);dd=dd.slice(-5);localStorage.setItem('ea_inst_days',JSON.stringify(dd));}n=dd.length;}catch(e){return}if(n<3||box||/get-the-app\.html/.test(location.pathname))return;try{sessionStorage.setItem('ea_inst_seen','1')}catch(e){}
var bar=document.createElement('div');bar.className='instbar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Add AusSteps to your phone');bar.innerHTML='<span>Add AusSteps to your home screen</span><a class="btn" href="get-the-app.html">How</a><button type="button" class="instno">Not now</button>';document.body.appendChild(bar);bar.querySelector('.instno').addEventListener('click',function(){try{localStorage.setItem('ea_inst_no','1')}catch(e){}bar.remove();});}catch(e){}})();
/* Life Planner: under each saved reminder, link to where you renew or pay. */
(function(){var ul=document.getElementById('rlist');if(!ul||!window.MutationObserver)return;var M=[[/rego/i,'Renew rego with your state','your-state.html'],[/licen[cs]e/i,'Renew your licence with your state','your-state.html'],[/passport/i,'Renew on passports.gov.au','https://www.passports.gov.au/'],[/visa/i,'Visas on Home Affairs','https://immi.homeaffairs.gov.au/'],[/medicare/i,'Medicare card help','medicare-australia-guide.html'],[/tax return/i,'How to lodge','lodge-tax-return-mytax-help.html'],[/electricity|gas bill/i,'Check your power bill','electricity-bill-checker.html'],[/phone|internet/i,'Find a cheaper plan','mobile-plans-compare.html'],[/insurance/i,'Compare insurance','insurance-directory-australia.html'],[/rent/i,'Renting help','renting-in-australia-find-apply.html'],[/enrol/i,'School enrolment','nsw-school-enrolment.html'],[/child care subsidy/i,'Child Care Subsidy','child-care-subsidy-3-day-guarantee.html'],[/doctor|dentist/i,'Find a GP','find-a-gp-bulk-billing.html'],[/zakat/i,'Zakat calculator','zakat-calculator-australia.html']];
function run(){ul.querySelectorAll('li').forEach(function(li){if(li.querySelector('.plgo'))return;var t=(li.querySelector('b,strong,h3')||li).textContent||'';for(var i=0;i<M.length;i++){if(M[i][0].test(t)){var a=document.createElement('a');a.className='plgo';a.href=M[i][2];a.textContent=M[i][1]+(/^https?:/.test(M[i][2])?' ↗':'');if(/^https?:/.test(M[i][2])){a.target='_blank';a.rel='noopener';}li.appendChild(a);break;}}});}
var busy=false;new MutationObserver(function(){if(busy)return;busy=true;run();busy=false;}).observe(ul,{childList:true});run();})();

/* Hero search: cycle real example questions in the placeholder (stops on focus or typing) */
(function(){
  var gs = document.querySelector('.mag-search #gs'); if (!gs) return;
  var base = gs.getAttribute('placeholder') || '';
  var Q = ['How do I get a tax file number?','Find a bulk-billing GP near me','How much bond do I pay to rent?','Am I paying too much for power?','Is this text message a scam?','What payments can my family get?','How do I enrol my child in school?'];
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, qi = 0, ci = 0, del = false, t = null, stop = false;
  function halt(){ stop = true; clearTimeout(t); gs.setAttribute('placeholder', base); }
  gs.addEventListener('focus', halt); gs.addEventListener('input', halt);
  function tick(){
    if (stop || gs.value) return;
    var q = 'Try: ' + Q[qi];
    if (still) { gs.setAttribute('placeholder', q); qi = (qi + 1) % Q.length; t = setTimeout(tick, 3500); return; }
    if (!del) { ci++; gs.setAttribute('placeholder', q.slice(0, ci)); if (ci >= q.length) { del = true; t = setTimeout(tick, 1800); return; } t = setTimeout(tick, 45); }
    else { ci -= 2; if (ci <= 5) { ci = 5; del = false; qi = (qi + 1) % Q.length; } gs.setAttribute('placeholder', q.slice(0, ci)); t = setTimeout(tick, 22); }
  }
  t = setTimeout(tick, 1400);
})();

/* Seasonal bars hide themselves after their end date */
(function(){ var now = new Date(); document.querySelectorAll('[data-until]').forEach(function(el){ var d = new Date(el.getAttribute('data-until') + 'T00:00:00+11:00'); if (!isNaN(d) && now >= d) el.remove(); }); })();

/* Previews outside aussteps.com have no Netlify image service: load the original photo instead */
(function(){
  if (/(^|\.)aussteps\.com$/.test(location.hostname)) return;
  function fix(img){ var s = img.getAttribute('src') || ''; if (s.indexOf('/.netlify/images?') !== 0) return; try { var u = new URL(s, location.href).searchParams.get('url'); if (u && /^https:\/\/images\.unsplash\.com\//.test(u)) img.src = u; } catch (e) {} }
  document.querySelectorAll('img').forEach(function(img){ if (img.complete && !img.naturalWidth) fix(img); });
  document.addEventListener('error', function(e){ if (e.target && e.target.tagName === 'IMG') fix(e.target); }, true);
})();

/* Live 3D cards on every page */
(function(){ if (window.__l3d) return; window.__l3d = 1; ['live3d.js?v=l16','sky.js?v=s5'].forEach(function(f){ var s = document.createElement('script'); s.src = f; s.defer = true; document.head.appendChild(s); }); })();

/* Guide pages: sections become pages that change as you swipe (same look as the home page).
   Only where the sections sit side by side in the page; other layouts are left as they are. */
(function(){
  var D = document, main = D.querySelector('main'); if (!main) return;
  if (/(^|\/)(index|ask|community|community-admin|market|near-me|deals|results|everything|games|sitestats|tour-australia-guide|find|search|404|kids-daily-challenge|australia-quiz|calendar|compare|photo-helper|scam-checker|share-card|tap-and-listen|videos|checklists|mine|save|support)\.html$|\/$/.test(location.pathname)) return;
  var STOP = '.sharebar,.relcards,.related,footer,.supunit,.donate,[data-picks]';
  function headOf(k){ if (k.matches(STOP) || k.hidden || k.matches('nav,form,details,.hero,.crumbs,.pf,.hdir')) return null; if (k.tagName === 'H2') return k.textContent.trim() ? k : null; if (!/^(SECTION|DIV)$/.test(k.tagName)) return null; var h = k.querySelector(':scope > h2, :scope > header > h2'); return h && h.textContent.trim() ? h : null; }
  var best = null, bestN = 0;
  [main].concat([].slice.call(main.querySelectorAll('article'))).forEach(function(c){ var n = [].filter.call(c.children, function(k){ return headOf(k); }).length; if (n > bestN) { bestN = n; best = c; } });
  if (!best || bestN < 3) return;
  var par = best, groups = [], hs = [], g = null;
  [].slice.call(par.children).forEach(function(k){
    if (k.matches(STOP)) { g = null; groups.stop = true; return; }
    if (groups.stop) return;
    var h = headOf(k);
    if (h) { g = [k]; groups.push(g); hs.push(h); } else if (g) g.push(k);
  });
  if (!groups || groups.length < 3) return;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabsEl = D.createElement('div'); tabsEl.className = 'pf-tabs gp-tabs'; tabsEl.setAttribute('role', 'group'); tabsEl.setAttribute('aria-label', 'Sections of this page');
  var hint = D.createElement('p'); hint.className = 'pf-hint mut'; hint.textContent = 'Swipe sideways, or tap a section, to change page.';
  var box = D.createElement('div'); box.className = 'pf-pages gp-pages';
  par.insertBefore(tabsEl, groups[0][0]); par.insertBefore(hint, groups[0][0]); par.insertBefore(box, groups[0][0]);
  var pages = [], tabs = [], cur = 0, st = null;
  groups.forEach(function(g, i){
    var pg = D.createElement('div'); pg.className = 'pf-page gp-page'; g.forEach(function(x){ pg.appendChild(x); });
    var name = hs[i].textContent.trim().replace(/\s+/g, ' ');
    var t = D.createElement('button'); t.type = 'button'; t.className = 'pf-tab' + (i ? '' : ' on'); t.setAttribute('aria-pressed', i ? 'false' : 'true'); t.textContent = name.length > 30 ? name.slice(0, 28).replace(/\s+\S*$/, '') + '…' : name; t.title = name;
    t.addEventListener('click', function(){ go(i); }); tabsEl.appendChild(t); tabs.push(t);
    if (i < groups.length - 1) { var np = D.createElement('p'); np.className = 'pf-nextp'; var nb = D.createElement('button'); nb.type = 'button'; nb.className = 'pf-next'; nb.textContent = 'Next: ' + hs[i + 1].textContent.trim().replace(/\s+/g, ' ').slice(0, 60); nb.addEventListener('click', function(){ go(i + 1); tabsEl.scrollIntoView({block: 'start', behavior: calm ? 'auto' : 'smooth'}); }); np.appendChild(nb); pg.appendChild(np); }
    box.appendChild(pg); pages.push(pg);
  });
  main.setAttribute('data-paged', '1');
  function fit(){ var p = pages[cur]; if (p) box.style.height = p.offsetHeight + 'px'; }
  function mark(){ tabs.forEach(function(t, n){ var on = n === cur; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); if (on && tabsEl.scrollWidth > tabsEl.clientWidth) { try { tabsEl.scrollTo({left: t.offsetLeft - 16, behavior: calm ? 'auto' : 'smooth'}); } catch (e) {} } }); fit(); }
  function go(n, quick){ if (n < 0 || n >= pages.length) return; cur = n; try { box.scrollTo({left: n * box.clientWidth, behavior: quick || calm ? 'auto' : 'smooth'}); } catch (e) { box.scrollLeft = n * box.clientWidth; } mark(); }
  box.addEventListener('scroll', function(){ clearTimeout(st); st = setTimeout(function(){ var n = Math.round(box.scrollLeft / (box.clientWidth || 1)); if (n !== cur && n >= 0 && n < pages.length) { cur = n; mark(); } }, 90); }, {passive: true});
  box.addEventListener('load', fit, true);
  window.addEventListener('resize', function(){ go(cur, true); });
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(fit); pages.forEach(function(p){ ro.observe(p); }); }
  function byHash(){ var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} if (!id) return; var el = D.getElementById(id); if (!el || !box.contains(el)) return; for (var n = 0; n < pages.length; n++) if (pages[n].contains(el)) { go(n, true); setTimeout(function(){ el.scrollIntoView({block: 'start'}); }, 80); break; } }
  window.addEventListener('hashchange', byHash); mark(); byHash();
  setTimeout(fit, 600); setTimeout(fit, 2500);
})();

/* Long pages: fold each section under its heading so people see a short list of topics first. */
(function(){var D=document,main=D.querySelector('main');if(!main||main.getAttribute('data-paged')||D.body.scrollHeight<11000||/(^|\/)(index|tour-australia-guide|everything)\.html$|\/$/.test(location.pathname))return;
var hs=[].filter.call(main.querySelectorAll('h2'),function(h){return !h.closest('.sharebar,[data-picks],nav,details,form,.hdir,.tgstate,.journey,.related,.box,.pk,.donate,footer')&&h.nextElementSibling&&h.textContent.trim();});
if(hs.length<6)return;var items=[];
hs.forEach(function(h){var body=[],n=h.nextElementSibling;while(n&&n.tagName!=='H2'){body.push(n);n=n.nextElementSibling;}
var b=D.createElement('button');b.type='button';b.className='tgfold';b.setAttribute('aria-expanded','false');b.innerHTML=h.innerHTML;h.innerHTML='';h.appendChild(b);h.classList.add('tgfoldh');
function set(o){b.setAttribute('aria-expanded',o?'true':'false');body.forEach(function(x){x.classList.toggle('tgfolded',!o);});}
set(false);b.addEventListener('click',function(){set(b.getAttribute('aria-expanded')!=='true');});items.push({h:h,body:body,set:set});});
function all(o){items.forEach(function(i){i.set(o);});}
function reveal(el){if(!el)return;items.forEach(function(i){if(i.h===el||i.h.contains(el)||i.body.some(function(x){return x===el||x.contains(el);}))i.set(true);});}
var bar=D.createElement('p');bar.className='tgfoldbar';bar.innerHTML='<span>'+items.length+' sections. Tap a heading to open it.</span> <button type="button" class="aichip">Open all</button>';
var ob=bar.querySelector('button');ob.addEventListener('click',function(){var o=ob.textContent==='Open all';all(o);ob.textContent=o?'Close all':'Open all';});
hs[0].parentNode===main?main.insertBefore(bar,hs[0]):hs[0].parentNode.parentNode.insertBefore(bar,hs[0].parentNode);
function byHash(){var id=decodeURIComponent(location.hash.slice(1));if(!id)return;var el=D.getElementById(id);if(el){reveal(el);setTimeout(function(){el.scrollIntoView();},50);}}
[].forEach.call(main.querySelectorAll('p,nav'),function(x){if(/^\s*Jump to:/.test(x.textContent))x.hidden=true;});byHash();addEventListener('hashchange',byHash);main.addEventListener('input',function(e){if(e.target.matches('input[type=search],input[type=text],#azf'))all(true);});
})();

/* Self-repair: the site quietly fixes common faults on the visitor's phone.
   1 broken picture: try the direct address once, then remove the empty frame;  2 a site script that failed to load: try once more;
   3 repeated script errors with an old saved copy of the site: clear the saved copy and reload once;  4 a link to a missing spot on the page: go to the top of the content. */
(function(){var D=document,W=window,SS;try{SS=W.sessionStorage;}catch(e){SS=null;}
function once(k){try{if(!SS||SS.getItem(k))return false;SS.setItem(k,'1');return true;}catch(e){return false;}}
function log(kind,what){try{var a=JSON.parse(localStorage.getItem('ea_heal')||'[]');a.push([new Date().toISOString().slice(0,16),kind,String(what).slice(0,120),location.pathname.split('/').pop()]);localStorage.setItem('ea_heal',JSON.stringify(a.slice(-40)));}catch(e){}}
D.addEventListener('error',function(e){var t=e.target;if(!t||!t.tagName)return;
 if(t.tagName==='IMG'){var src=t.getAttribute('src')||'';
  if(!t.dataset.heal){t.dataset.heal='1';var m=src.match(/[?&]url=([^&]+)/);if(src.indexOf('/.netlify/images')>-1&&m){log('img-retry',src);t.src=decodeURIComponent(m[1]);return;}}
  if(t.dataset.heal!=='2'){t.dataset.heal='2';log('img-hide',src);var f=t.closest('figure,.pagephoto,.rc-shot,.pkhero,.tgsph,.hd-ph,.tgcph');if(f&&f.querySelectorAll('img').length===1&&!f.textContent.trim())f.hidden=true;else t.hidden=true;}}
 else if(t.tagName==='SCRIPT'){var u=t.getAttribute('src')||'';if(!u||/^https?:/.test(u)||t.dataset.heal)return;log('script-retry',u);
  var n=D.createElement('script');n.src=u+(u.indexOf('?')>-1?'&':'?')+'r='+Date.now();n.dataset.heal='1';n.defer=true;n.onerror=function(){log('script-fail',u);fresh('script');};D.head.appendChild(n);}
},true);
var bad=0;function fresh(why){if(!once('ea_healed'))return;log('refresh',why);
 var done=function(){location.reload();};
 try{var p=[];if(navigator.serviceWorker)p.push(navigator.serviceWorker.getRegistrations().then(function(r){return Promise.all(r.map(function(x){return x.unregister();}));}));
  if(W.caches)p.push(caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x);}));}));
  Promise.all(p).then(done,done);}catch(e){done();}}
W.addEventListener('error',function(e){if(!e||!e.filename||e.filename.indexOf(location.origin)!==0)return;log('js',(e.message||'')+' @'+e.filename.split('/').pop()+':'+e.lineno);
 if(++bad>=3&&navigator.serviceWorker&&navigator.serviceWorker.controller)fresh('errors');});
W.addEventListener('load',function(){var h=location.hash;if(h.length>1&&!/^#(tour-|!)/.test(h)){var id;try{id=decodeURIComponent(h.slice(1));}catch(e){return;}
 if(!D.getElementById(id)&&!D.getElementsByName(id).length){log('anchor',h);var m=D.querySelector('main h1,main');if(m)m.scrollIntoView();}}});
W.EA_health=function(){try{return JSON.parse(localStorage.getItem('ea_heal')||'[]');}catch(e){return[];}};
})();

/* Tick-off steps: numbered steps on any page can be ticked as you do them. Saved on this phone only. */
(function(){var D=document,main=D.querySelector('main');if(!main)return;var K='ea_ticks',pg=location.pathname.split('/').pop()||'index.html',all;
try{all=JSON.parse(localStorage.getItem(K)||'{}')||{};}catch(e){all={};}
function save(){try{var k=Object.keys(all);if(k.length>80)delete all[k[0]];localStorage.setItem(K,JSON.stringify(all));}catch(e){}}
var lists=[].filter.call(main.querySelectorAll('ol'),function(o){return !o.closest('.src,nav,form,details,.steps,.journey,[data-picks],footer,.tgcard')&&!o.classList.contains('src')&&o.children.length>=3;});
lists.forEach(function(ol,i){var key=pg+'#'+i,st=all[key]||[],lis=[].slice.call(ol.children).filter(function(x){return x.tagName==='LI';});
 ol.classList.add('tk');var bar=D.createElement('div');bar.className='tkbar';bar.innerHTML='<span class="tkt" aria-live="polite"></span><span class="tkm"><i></i></span><button type="button" class="tkr" hidden>Start again</button>';ol.parentNode.insertBefore(bar,ol);
 var t=bar.querySelector('.tkt'),m=bar.querySelector('i'),r=bar.querySelector('.tkr');
 function draw(){var n=0;lis.forEach(function(li,j){var on=!!st[j];if(on)n++;li.classList.toggle('tkd',on);li.firstChild.setAttribute('aria-checked',on?'true':'false');});
  t.textContent=n===0?'Tick each step as you do it':n===lis.length?'All '+n+' steps done. Well done.':n+' of '+lis.length+' steps done';m.style.width=Math.round(n/lis.length*100)+'%';r.hidden=n===0;bar.classList.toggle('tkall',n===lis.length);}
 lis.forEach(function(li,j){var b=D.createElement('button');b.type='button';b.className='tkb';b.setAttribute('role','checkbox');b.setAttribute('aria-label','Mark step '+(j+1)+' as done');
  b.addEventListener('click',function(){st[j]=st[j]?0:1;all[key]=st;save();draw();});li.insertBefore(b,li.firstChild);});
 r.addEventListener('click',function(){st=[];delete all[key];save();draw();});draw();});
})();
