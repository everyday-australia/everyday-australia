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
  {id:'car', name:'Car and EV'}, {id:'diy', name:'Building and DIY'}, {id:'life', name:'Money and life'}, {id:'eng', name:'Engineering'}, {id:'trade', name:'Tradies'}, {id:'study', name:'Students'}
];
const f = (v, d = 0) => isFinite(v) ? v.toLocaleString('en-AU', {maximumFractionDigits: d, minimumFractionDigits: d}) : '-';
const money = v => isFinite(v) ? '$' + f(v, v < 100 ? 2 : 0) : '-';
const N = (id, label, unit, val, step = 'any') => ({id, label, unit, val, step});
const S = (id, label, opts, val) => ({id, label, opts, val});
const D = (id, label, val) => ({id, label, date: true, val});

const tools = [
 // ---------- home services ----------
 {id:'aircon', cat:'home', t:'Air conditioner size and running cost', b:'Rough capacity for one room, and what it costs to run',
  i:[N('a','Room floor area','m²',25), S('k','How hard is the room to cool?',[['0.10','Easy: insulated, shaded'],['0.125','Average'],['0.15','Hard: west sun, poor insulation'],['0.17','Very hard: big west windows, no insulation, hot climate']],'0.125'), N('h','Ceiling height','m',2.4,0.1),N('ppl','People usually in the room','',2,1),N('hr','Hours used on a hot day','h',6,0.5),N('dy','Days used per year','',90,1),N('eer','Efficiency (EER or COP on the label)','',3.5,0.1),N('c','Electricity price','c/kWh',35)],
  o:v=>{const kw=v.a*v.k*(v.h/2.4)+Math.max(0,v.ppl-2)*0.12,inp=kw/Math.max(1,v.eer)*0.7,ph=inp*v.c/100,yr=ph*v.hr*v.dy;
   return{big:f(kw,1)+' kW',rows:[['Suggested range',f(kw*0.9,1)+' to '+f(kw*1.1,1)+' kW'],['Power drawn while cooling, about',f(inp,2)+' kW'],['Cost per hour, about',money(ph)],['Cost on a hot day',money(ph*v.hr)],['Cost per year',money(yr)],['One degree warmer setting saves, about',money(yr*0.1)+'/yr']],
   tips:['Too big is as bad as too small: an oversized unit cycles on and off, costs more and removes less humidity.','Set cooling to about 24 to 25 degrees. Each degree cooler can add around 10% to running cost.','Shade west windows, close doors and clean the filters every few weeks in summer.','Split systems must be installed by a licensed technician with a refrigerant handling licence.'],note:'Rule of thumb only. Running cost assumes the unit works at about 70% of full power on average. Ask an installer for a proper heat load calculation before buying.'}}},
 {id:'vent', cat:'home', t:'Room ventilation and fan size', b:'Fresh air from air changes per hour, and a fan check',
  i:[N('l','Length','m',4),N('w','Width','m',3),N('h','Height','m',2.4,0.1),N('ach','Air changes per hour','ACH',6,0.5),N('fan','Fan you are looking at (free air rating)','m³/h',250,10),N('loss','Loss from ducting and grilles','%',30,5)],
  o:v=>{const vol=v.l*v.w*v.h,ls=vol*v.ach/3.6,real=v.fan*(1-v.loss/100),got=vol?real/vol:0;return{big:f(ls,1)+' L/s',rows:[['Room volume',f(vol,1)+' m³'],['Same in m³/h',f(ls*3.6)],['Same in CFM',f(ls*2.11888)],['Time for one air change',f(v.ach?60/v.ach:0,1)+' min'],['This fan delivers after losses, about',f(real)+' m³/h'],['Air changes with this fan',f(got,1)+' per hour'],['Fan check',got>=v.ach?'Big enough':'Too small: look for '+f(ls*3.6/(1-v.loss/100))+' m³/h or more']],
   tips:['Fans are rated in free air. Ducts, bends and grilles cut the real flow, often by a third or more.','An exhaust fan needs a path for replacement air, such as a gap under the door.','Duct bathroom and kitchen fans to outside, not into the roof space.'],note:'Required rates for kitchens, bathrooms and toilets are set by the NCC and AS 1668.2. Check the rate for your room.'}}},
 {id:'hwsize', cat:'home', t:'Hot water use and tank size', b:'How much hot water your household uses in a day',
  i:[N('p','People in the house','',4,1),N('sh','Showers per person per day','',1,0.5),N('min','Minutes per shower','min',7,1),N('fl','Shower flow','L/min',9,0.5),N('hot','Share of shower water that is hot','%',65),N('lp','Other hot water per person per day (kitchen, washing)','L',15)],
  o:v=>{const shw=v.p*v.sh*v.min*v.fl*v.hot/100,oth=v.p*v.lp,day=shw+oth,sizes=[50,80,125,160,250,315,400],tank=sizes.find(x=>x>=day)||'more than 400';
   return{big:f(day)+' L/day',rows:[['Showers',f(shw)+' L'],['Kitchen and washing',f(oth)+' L'],['Next common tank size for a full day',tank+' L'],['Per person',f(day/Math.max(1,v.p))+' L'],['One minute less per shower saves',f(v.p*v.sh*v.fl*v.hot/100*365)+' L hot water a year']],parts:[['Showers',shw],['Other',oth]],pu:'L',
   tips:['Off-peak electric tanks heat once a day, so they need to hold a full day of use. Heat pump, gas and solar systems reheat during the day and can often be smaller.','Instantaneous (continuous flow) heaters are sized by flow rate in litres per minute, not by tank size.','A 3 star shower head uses 9 litres a minute or less. Older ones can use twice that.','Ask the retailer or a licensed plumber to confirm the size for your home.'],note:'Estimates only. Hot water use varies a lot between households.'}}},
 {id:'hwcost', cat:'home', t:'Hot water running cost', b:'Energy to heat water',
  i:[N('l','Hot water used per day','L',200),N('dt','Temperature rise','°C',45),S('type','Heater type',[['1','Electric element'],['3.5','Heat pump (COP 3.5)'],['0.8','Gas (80% efficient)']],'1'),N('c','Energy price','c/kWh',35)],
  o:v=>{const kwh=v.l*4.186*v.dt/3600/v.type;return{big:money(kwh*v.c/100*365)+'/yr',rows:[['Energy per day',f(kwh,1)+' kWh'],['Cost per day',money(kwh*v.c/100)]],note:'For gas, enter your gas price converted to c/kWh (1 MJ = 0.2778 kWh). Standing losses not included.'}}},
 {id:'pipe', cat:'home', t:'Water pipe velocity', b:'Flow speed in a pipe, checked against a limit',
  i:[N('q','Flow rate','L/min',20),N('d','Pipe internal diameter','mm',15.5,0.1),N('max','Velocity limit to check against','m/s',3,0.1),N('len','Pipe length (for volume)','m',20,1)],
  o:v=>{const A=Math.PI*(v.d/1000)**2/4,vel=(v.q/60000)/A,dmin=Math.sqrt(4*(v.q/60000)/(Math.PI*Math.max(0.1,v.max)))*1000;return{big:f(vel,2)+' m/s '+(vel<=v.max?'OK':'too fast'),rows:[['Flow',f(v.q/60,2)+' L/s'],['Flow',f(v.q*0.06,2)+' m³/h'],['Most flow this pipe takes at the limit',f(v.max*A*60000,1)+' L/min'],['Smallest internal diameter for this flow',f(dmin,1)+' mm'],['Water held in the pipe',f(A*v.len*1000,1)+' L'],['Time to fill a 9 L bucket',f(v.q?9/v.q*60:0)+' s']],
   tips:['Use the internal diameter, not the nominal size: a DN20 copper tube is not 20 mm inside.','High velocity causes noise, water hammer and erosion. Going up one pipe size cuts velocity a lot.','Measure your flow by timing how long a bucket takes to fill.'],note:'AS/NZS 3500 sets maximum velocities for water services. Check the limit for your pipe and use. Plumbing must be done by a licensed plumber.'}}},

 // ---------- energy ----------
 {id:'appl', cat:'energy', t:'Appliance running cost', b:'What a device costs to run, with standby',
  i:[N('w','Power when running','W',2000),N('h','Hours used per day','h',2,0.25),N('d','Days used per week','',7,1),N('n','How many of them','',1,1),N('sb','Standby power when off (0 if switched off at the wall)','W',0,0.1),N('c','Electricity price','c/kWh',35)],
  o:v=>{const dw=Math.min(7,Math.max(0,v.d)),run=v.w*v.h/1000*dw/7*v.n,sb=v.sb*(24-v.h*dw/7)/1000*v.n,kwh=run+sb,p=v.c/100,yr=kwh*p*365;
   return{big:money(yr)+'/yr',rows:[['Per day, on average',money(kwh*p)],['Per week',money(kwh*p*7)],['Per quarterly bill',money(yr/4)],['Energy per day',f(kwh,2)+' kWh'],['Standby cost per year',money(sb*p*365)],['One more hour a day adds',money(v.w/1000*dw/7*v.n*p*365)+'/yr']],parts:[['Running',run*p*365],['Standby',sb*p*365]],
   tips:['The power in watts is on the rating plate or in the manual. Heaters, dryers, ovens and kettles use the most.','Appliances with a thermostat, like fridges and air conditioners, cycle on and off, so they use less than the plate figure.','Switch off at the wall to stop standby use, and run big loads in off-peak or solar hours if your plan has them.'],note:'Use the price per kWh on your own bill.'}}},
 {id:'solar', cat:'energy', t:'Solar system size', b:'Panels, roof space and yearly output for your use',
  i:[N('u','Daily electricity use (from your bill)','kWh',20),N('cov','Share of your use to cover','%',100),N('sh','Peak sun hours (yearly average)','h',4.5,0.1),N('pr','System losses allowance','%',20),N('pw','Panel size','W',440,10),N('pa','Roof area per panel, about','m²',2,0.1)],
  o:v=>{const k=v.sh*(1-v.pr/100),kw=v.u*v.cov/100/Math.max(0.1,k),n=Math.ceil(kw*1000/v.pw),real=n*v.pw/1000,out=real*k*365;
   return{big:f(kw,1)+' kW',rows:[['Panels needed',f(n)],['System size with whole panels',f(real,2)+' kW'],['Roof area needed, about',f(n*v.pa)+' m²'],['Expected yearly output',f(out)+' kWh'],['Average output per day',f(out/365,1)+' kWh'],['Winter days may give about',f(out/365*0.6,1)+' kWh']],
   tips:['Solar only covers use during daylight unless you add a battery. Most homes use a third to a half of their solar directly.','North-facing panels give the most over a year. East and west panels spread output across the day.','Use an installer accredited by Solar Accreditation Australia, and check the retailer is approved, to be eligible for the federal rebate (STCs).','Get at least three written quotes and compare the panel and inverter brands, not just the price.'],note:'Peak sun hours differ by location and roof direction. Check Bureau of Meteorology data or ask your installer. The winter figure is a rough guide.'}}},
 {id:'payback', cat:'energy', t:'Solar payback', b:'Years to earn back the cost, and savings over 10 and 25 years',
  i:[N('kw','System size','kW',6.6,0.1),N('cost','Price after rebates','$',6000),N('sh','Peak sun hours','h',4.5,0.1),N('self','Solar you use yourself','%',40),N('imp','Electricity price','c/kWh',35),N('fit','Feed-in tariff','c/kWh',5),N('rise','Electricity price rise per year','%',3,0.5),N('age','Panel output loss per year','%',0.5,0.1)],
  o:v=>{const gen=v.kw*v.sh*0.8*365,su=gen*v.self/100*v.imp/100,ex=gen*(1-v.self/100)*v.fit/100,sav=su+ex;let cum=0,pb=null,t10=0,t25=0;for(let y=1;y<=25;y++){const g=Math.pow(1-v.age/100,y-1),r=Math.pow(1+v.rise/100,y-1),s1=su*g*r+ex*g;if(pb==null&&cum+s1>=v.cost)pb=y-1+(v.cost-cum)/s1;cum+=s1;if(y===10)t10=cum;}t25=cum;
   return{big:(pb==null?'over 25':f(pb,1))+' years',rows:[['Yearly output (80% performance)',f(gen)+' kWh'],['Saving in year 1',money(sav)],['From solar you use',money(su)],['From solar you export',money(ex)],['Saved over 10 years',money(t10)],['Ahead after 25 years',money(t25-v.cost)],['Each 10% more self-use adds',money(gen*0.1*(v.imp-v.fit)/100)+'/yr']],parts:[['Used at home',su],['Exported',ex]],
   tips:['Solar you use yourself is worth the full electricity price. Exported solar earns only the feed-in tariff, so run the dishwasher, washing machine and hot water in the daytime.','A timer or a diverter on an electric hot water tank is one of the cheapest ways to raise self-use.','Feed-in tariffs have been falling. Check the current rate with your retailer before you rely on it.'],note:'Assumes the feed-in tariff stays the same. Inverters often need replacing once in 25 years, which is not included.'}}},
 {id:'battery', cat:'energy', t:'Home battery size and payback', b:'Storage for evening use, and whether it pays back',
  i:[N('n','Use after sunset','kWh',10),N('dod','Usable share of battery','%',90),N('days','Days of backup','',1,1),N('sp','Spare solar exported on a normal day','kWh',12),N('imp','Electricity price','c/kWh',35),N('fit','Feed-in tariff','c/kWh',5),N('cost','Battery price installed, after rebates (optional)','$',0)],
  o:v=>{const need=v.n*v.days,nom=need/(v.dod/100),shift=Math.min(v.n,v.sp),yr=shift*(v.imp-v.fit)/100*365,rows=[['Usable energy needed',f(need,1)+' kWh'],['Energy you can shift each day',f(shift,1)+' kWh'],['Saving per year, about',money(yr)],['Share of evening use covered',f(v.n?Math.min(100,shift/v.n*100):0)+'%']];
   if(v.cost>0)rows.push(['Years to pay back',yr>0?f(v.cost/yr,1):'never at these numbers']);if(v.sp<v.n)rows.push(['Solar is the limit','You export less than you use at night']);
   return{big:f(nom,1)+' kWh',rows,tips:['A battery only saves money on the solar you would otherwise export. If you export little, a bigger battery will sit half empty.','Compare the payback years with the battery warranty, which is often about 10 years.','Check current federal and state battery rebates before you get quotes: they change.','Battery installs must meet AS/NZS 5139 and be done by an accredited installer.'],note:'Saving assumes one full use of the shifted energy every day, which is the best case. Cloudy days and winter lower it.'}}},

 // ---------- car ----------
 {id:'elecbill', cat:'energy', t:'Electricity bill checker', b:'Check your bill and yearly cost',
  i:[N('kwh','Electricity used this bill','kWh',1500),N('days','Days in the bill','days',91,1),N('rate','Usage rate in cents per kWh, incl GST (e.g. 35, not 0.35)','c/kWh',35),N('supply','Daily supply charge in cents per day, incl GST (e.g. 110)','c/day',110),
     N('exp','Solar exported','kWh',0),N('fit','Solar feed-in rate in cents per kWh (e.g. 5)','c/kWh',5),N('disc','Discount on usage','%',0),N('reb','Rebates and concessions this bill','$',0),N('rate2','Another plan to compare: usage rate (optional)','c/kWh',0),N('supply2','Another plan: daily supply charge (optional)','c/day',0)],
  o:v=>{if(v.rate>0&&v.rate<2)v.rate*=100;if(v.supply>0&&v.supply<5)v.supply*=100;if(v.fit>0&&v.fit<1)v.fit*=100;const use=v.kwh*v.rate/100*(1-v.disc/100),sup=v.days*v.supply/100,cred=v.exp*v.fit/100,tot=Math.max(0,use+sup-cred-v.reb),pd=tot/Math.max(1,v.days);
   if(v.rate2>0&&v.rate2<2)v.rate2*=100;if(v.supply2>0&&v.supply2<5)v.supply2*=100;
   const dpy=365/Math.max(1,v.days),yrNow=(use+sup-cred)*dpy,has2=v.rate2>0&&v.supply2>0,yr2=has2?(v.kwh*v.rate2/100+v.days*v.supply2/100-cred)*dpy:0,mxp=Math.max(yrNow,yr2,1),diff=yrNow-yr2;
   const extra='<h3>Would another plan be cheaper?</h3>'+(has2?'<p class="mut">Same electricity use and solar export, priced on both plans for a full year, before rebates.</p><div class="up-bars"><div class="up-bar'+(diff<=0?' best':'')+'"><div class="up-bt"><b>Your plan now</b><span>'+money(yrNow)+' a year</span></div><div class="pt-bar"><i style="width:'+(yrNow/mxp*100).toFixed(0)+'%"></i></div></div><div class="up-bar'+(diff>0?' best':'')+'"><div class="up-bt"><b>The other plan</b><span>'+money(yr2)+' a year</span></div><div class="pt-bar"><i style="width:'+(yr2/mxp*100).toFixed(0)+'%"></i></div></div></div><p><b>'+(Math.abs(diff)<1?'The two plans cost about the same.':diff>0?'The other plan is about '+money(diff)+' a year cheaper.':'Your plan now is about '+money(-diff)+' a year cheaper.')+'</b> Check for exit fees, discounts that end, and time-of-use rates before you switch.</p>':'<p>Find a plan on <a href="https://www.energymadeeasy.gov.au" target="_blank" rel="noopener">Energy Made Easy</a> (or Victorian Energy Compare in Victoria), then type its usage rate and daily supply charge in the last two boxes. This tool prices your own usage on both plans.</p>');
   return{lab:'This bill should be about',extra:extra,big:money(tot),rows:[['Usage charges',money(use)],['Supply charges',money(sup)],['Solar credit','−'+money(cred)],['Rebates','−'+money(v.reb)],['Cost per day',money(pd)],['Yearly at this rate',money(pd*365)],['Average use per day',f(v.kwh/Math.max(1,v.days),1)+' kWh'],['Effective price','$'+f(tot/Math.max(1,v.kwh),2)+'/kWh']],parts:[['Usage',use],['Supply charge',sup]],tips:['Compare plans on the free government sites: Energy Made Easy, or Victorian Energy Compare in Victoria.','Ask your retailer if you are on its best offer: in most states they must tell you on the bill.','Concession card holders can get energy rebates. Check with your retailer and your state government.'],
   note:'Enter the rates printed on your bill. If the total is far from your bill, check for time-of-use rates or extra charges. Compare plans free at Energy Made Easy.'}}},
 {id:'poolpump', cat:'energy', t:'Pool pump running cost', b:'Daily and yearly cost of filtering',
  i:[N('w','Pump power','W',1100),N('h','Hours per day','h',6,0.5),N('rate','Electricity price','c/kWh',35),N('days','Days a year it runs','days',300,1),
     N('off','Off-peak or solar price (0 if none)','c/kWh',0),S('vs','Pump type',[['1','Single speed'],['0.5','Variable speed at half speed (runs twice as long)'],['0.66','Variable speed at two-thirds speed']],'1')],
  o:v=>{const k=+v.vs,pw=v.w*k*k*k,hrs=v.h/k,kwh=pw*hrs/1000,day=kwh*v.rate/100,yr=day*v.days,cheap=v.off>0?kwh*v.off/100*v.days:null,base=v.w*v.h/1000*v.rate/100*v.days;
   const rows=[['Energy per day',f(kwh,2)+' kWh'],['Cost per day',money(day)],['Run time per day',f(hrs,1)+' h']];
   if(cheap!=null)rows.push(['Yearly if run on off-peak or solar',money(cheap)]);if(k<1)rows.push(['Saving vs single speed',money(base-yr)+' a year']);
   return{big:money(yr)+'/year',rows,note:'Variable speed estimate uses the pump affinity rule: power falls with the cube of speed, so half speed uses about one-eighth the power. Real savings depend on your pump and pool.'}}},
 {id:'evtime', cat:'car', t:'EV charging time and cost', b:'How long, how much and how far it takes you',
  i:[N('b','Battery size','kWh',60),N('from','Charge now','%',20),N('to','Charge to','%',80),S('p','Charger',[['2.2','Wall socket (about 2.2 kW)'],['7','Home wall charger (7 kW)'],['11','Three-phase charger (11 kW)'],['22','Public AC (22 kW)'],['50','Fast charger (50 kW)'],['150','Ultra-fast (150 kW)']],'7'),N('eff','Charging efficiency','%',90),N('c','Electricity price','c/kWh',35),N('use','Car energy use','kWh/100 km',16,0.5)],
  o:v=>{const e=v.b*Math.max(0,v.to-v.from)/100,g=e/(v.eff/100),hrs=g/v.p,km=e/Math.max(1,v.use)*100,cost=g*v.c/100;
   return{big:f(Math.floor(hrs))+' h '+f(Math.round((hrs%1)*60))+' min',rows:[['Energy into battery',f(e,1)+' kWh'],['Energy from grid',f(g,1)+' kWh'],['Cost',money(cost)],['Range added, about',f(km)+' km'],['Cost per 100 km',money(km?cost/km*100:0)],['Range added per hour of charging',f(hrs?km/hrs:0)+' km'],['Full battery range, about',f(v.b/Math.max(1,v.use)*100)+' km']],
   tips:['Charging to 80% for daily driving is faster and kinder to most batteries. Check your car\'s manual.','A wall socket is fine for short daily trips: plug in overnight.','Public fast chargers usually cost more per kWh than home charging. Enter the price shown on the charger.','A home wall charger must be installed by a licensed electrician.'],note:'Fast chargers slow down above about 80%, and your car may accept less power than the charger offers, so real times can be longer.'}}},
 {id:'trip', cat:'car', t:'Trip and commute cost', b:'Fuel, tolls, parking, cost per person and per year',
  i:[N('km','Distance, one way','km',300),S('ret','Trip type',[[1,'One way'],[2,'Return trip']],1),S('ft','Fuel',[['p','Petrol'],['d','Diesel']],'p'),N('l','Fuel use','L/100 km',8,0.1),N('p','Fuel price','$/L',2.0,0.01),N('toll','Tolls for the whole trip','$',0,0.01),N('park','Parking','$',0,0.01),N('ppl','People sharing the cost','',1,1),N('n','Trips per week (0 for a one-off trip)','',0,1)],
  o:v=>{const dist=v.km*(+v.ret||1),L=dist*v.l/100,fuel=L*v.p,c=fuel+v.toll+v.park,pp=c/Math.max(1,v.ppl),co=L*(v.ft==='d'?2.7:2.3);
   const rows=[['Total distance',f(dist)+' km'],['Fuel needed',f(L,1)+' L'],['Fuel cost',money(fuel)],['Per person',money(pp)],['Cost per km',money(dist?c/dist:0)],['Tailpipe CO2, about',f(co)+' kg']];
   if(v.n>0){rows.push(['Each week ('+f(v.n)+' trips)',money(c*v.n)]);rows.push(['Each year (48 weeks)',money(c*v.n*48)]);}
   return{big:money(c),rows,parts:[['Fuel',fuel],['Tolls',v.toll],['Parking',v.park]],tips:['Find your car\'s fuel use on the fuel consumption label or in the handbook. Real driving often uses more than the label.','Towing, roof racks, hills, air conditioning and speeds over 100 km/h all raise fuel use.','A regular commute? Compare the yearly figure with a public transport pass for the same trip.'],note:'CO2 uses about 2.3 kg per litre of petrol and 2.7 kg per litre of diesel. Servicing, tyres, rego and insurance are not included.'}}},
 {id:'evvs', cat:'car', t:'EV or petrol: yearly cost and payback', b:'Energy, servicing and how long the extra price takes to pay back',
  i:[N('km','Kilometres per year','km',15000),N('ev','EV energy use','kWh/100 km',16,0.5),N('c','Charging price','c/kWh',30),N('l','Petrol car fuel use','L/100 km',7.5,0.1),N('p','Fuel price','$/L',2.0,0.01),N('se','EV servicing per year (optional)','$',0),N('sp','Petrol car servicing per year (optional)','$',0),N('x','Extra purchase price of the EV (optional)','$',0),N('y','Years you will keep the car','',5,1)],
  o:v=>{const evc=v.km*v.ev/100*v.c/100,pc=v.km*v.l/100*v.p,evt=evc+v.se,pt=pc+v.sp,sav=pt-evt,co=v.km*v.l/100*2.3,rows=[['EV energy cost',money(evc)+'/yr'],['Petrol cost',money(pc)+'/yr'],['EV cost per 100 km',money(v.ev*v.c/100)],['Petrol cost per 100 km',money(v.l*v.p)],['Saved over '+f(v.y)+' years',money(sav*v.y)],['Tailpipe CO2 avoided, about',f(co)+' kg/yr']];
   if(v.x>0)rows.push(['Years to pay back the extra price',sav>0?f(v.x/sav,1):'never at these numbers']);if(v.x>0)rows.push(['Ahead or behind after '+f(v.y)+' years',money(sav*v.y-v.x)]);
   return{big:money(sav)+' saved/yr',rows,parts:[['EV per year',evt],['Petrol per year',pt]],tips:['Home charging on an off-peak or solar plan is much cheaper than public fast charging. Use the price you will really pay.','Find a car\'s official energy or fuel use on the Green Vehicle Guide, then add a margin for real driving.','Rego, insurance, tyres and resale value differ between cars and are not included here.'],note:'CO2 is tailpipe only, at about 2.3 kg per litre of petrol. Electricity from the grid also has emissions.'}}},
 {id:'tow', cat:'car', t:'Towing check', b:'Trailer, towball and combined mass against every limit',
  i:[N('atm','Loaded trailer mass (ATM)','kg',2000),N('cap','Vehicle braked towing capacity','kg',3000),N('pct','Towball load share','%',10),N('tbm','Vehicle max towball load','kg',300),N('gvm','Loaded tow vehicle mass, with people and gear','kg',2600),N('gvml','Vehicle GVM limit','kg',3000),N('gcm','Vehicle GCM','kg',5500),N('bar','Towbar rating','kg',3000)],
  o:v=>{const tb=v.atm*v.pct/100,veh=v.gvm+tb,C=[['Trailer vs towing capacity',v.atm,v.cap],['Trailer vs towbar rating',v.atm,v.bar],['Towball load',tb,v.tbm],['Vehicle with towball load vs GVM',veh,v.gvml],['Combined vs GCM',v.gvm+v.atm,v.gcm]],bad=C.filter(c=>c[1]>c[2]),tight=C.slice().sort((a,b)=>b[1]/b[2]-a[1]/a[2])[0];
   return{big:bad.length?'Over '+bad.length+' limit'+(bad.length>1?'s':''):'Within limits',rows:C.map(c=>[c[0],(c[1]<=c[2]?'OK':'OVER')+' ('+f(c[1])+' of '+f(c[2])+' kg, '+f(c[1]/Math.max(1,c[2])*100)+'%)']).concat([['Tightest limit',tight[0]],['Spare on the tightest limit',f(tight[2]-tight[1])+' kg']]),
   tips:['The towball load presses on the car, so it counts toward the vehicle\'s GVM as well.','The lowest of the towing capacity, towbar rating and coupling rating is the one that applies.','Weigh the loaded rig at a public weighbridge. Guessing is how most people end up overweight.','Being over any limit can void insurance and is an offence.'],note:'Take every limit from your vehicle handbook, compliance plate and trailer plate.'}}},

 // ---------- diy ----------
 {id:'tyre', cat:'car', t:'Tyre size and speedo error', b:'Compare tyre sizes and true speed',
  i:[N('w1','Original tyre width','mm',225,5),N('a1','Original aspect ratio','%',65,5),N('r1','Original rim size','in',17,1),
     N('w2','New tyre width','mm',235,5),N('a2','New aspect ratio','%',65,5),N('r2','New rim size','in',17,1),N('sp','Speedo shows','km/h',100,1)],
  o:v=>{const d1=v.r1*25.4+2*v.w1*v.a1/100,d2=v.r2*25.4+2*v.w2*v.a2/100,pc=(d2/d1-1)*100,real=v.sp*d2/d1;
   return{big:(pc>=0?'+':'')+f(pc,1)+'%',rows:[['Original diameter',f(d1)+' mm'],['New diameter',f(d2)+' mm'],['Difference',f(d2-d1,1)+' mm'],['True speed when speedo shows '+f(v.sp)+' km/h',f(real,1)+' km/h'],['Sidewall height (new)',f(v.w2*v.a2/100)+' mm']],
   tips:['Speed cameras measure your true speed, not what the speedo shows.','Each state limits how much the overall tyre diameter can change without engineering approval. Check your state transport authority.','The new tyre must still meet the load and speed rating on the tyre placard.'],note:pc>0?'Bigger tyres: you travel faster than the speedo shows. Check your tyre placard, insurer and your state rules on vehicle modifications before changing size.':'Smaller tyres: you travel slower than the speedo shows, and odometer reads high. Check your tyre placard and state rules before changing size.'}}},
 {id:'concrete', cat:'diy', t:'Concrete for a slab or path', b:'Cubic metres, bags, weight and cost',
  i:[N('l','Length','m',3,0.1),N('w','Width','m',3,0.1),N('t','Thickness','mm',100,5),N('waste','Extra for waste','%',10),N('y','Yield per 20 kg bag (on the bag)','m³',0.01,0.001),N('bp','Price per 20 kg bag (optional)','$',0,0.01),N('rp','Ready-mix price per m³ (optional)','$',0)],
  o:v=>{const net=v.l*v.w*v.t/1000,m3=net*(1+v.waste/100),bags=Math.ceil(m3/v.y),rows=[['Volume before waste',f(net,2)+' m³'],['20 kg bags',f(bags)],['Weight of bags to carry',f(bags*20)+' kg'],['Finished weight, about',f(m3*2400)+' kg'],['Area',f(v.l*v.w,1)+' m²']];
   if(v.bp>0)rows.push(['Cost in bags',money(bags*v.bp)]);if(v.rp>0)rows.push(['Cost as ready-mix',money(m3*v.rp)]);if(v.bp>0&&v.rp>0)rows.push(['Cheaper option',bags*v.bp<m3*v.rp?'Bags':'Ready-mix']);
   return{big:f(m3,2)+' m³',rows,tips:['Check the yield printed on your bag: it changes with the mix.','For more than about 1 m³, ready-mix is usually easier and stronger than hand mixing. Ask about minimum loads and short-load fees.','Paths are often 75 to 100 mm thick and driveways thicker with steel mesh. For anything structural, follow an engineer or your council rules.'],note:'Finished weight uses about 2,400 kg per m³ for normal concrete.'}}},
 {id:'paint', cat:'diy', t:'Paint for a room', b:'Litres, tins to buy and cost',
  i:[N('l','Room length','m',4,0.1),N('w','Room width','m',3.5,0.1),N('h','Wall height','m',2.4,0.1),N('doors','Doors','',1,1),N('win','Windows','',2,1),N('coats','Coats','',2,1),N('cov','Coverage on the tin','m²/L',16),S('ceil','Paint the ceiling too?',[['0','No'],['1','Yes']],'0'),N('pl','Price per litre (optional)','$',0,0.01)],
  o:v=>{const area=Math.max(0,2*(v.l+v.w)*v.h-v.doors*1.9-v.win*1.5),wl=area*v.coats/v.cov,cl=+v.ceil?v.l*v.w*v.coats/v.cov:0,L=wl+cl;let left=Math.ceil(L),t10=Math.floor(left/10);left-=t10*10;let t4=Math.floor(left/4);left-=t4*4;let t1=left;if(t1>=3){t4++;t1=0;}if(t4>=3){t10++;t4=0;t1=0;}
   const tins=[t10?t10+' x 10 L':'',t4?t4+' x 4 L':'',t1?t1+' x 1 L':''].filter(Boolean).join(' + ')||'1 x 1 L',rows=[['Wall area to paint',f(area,1)+' m²'],['Walls',f(wl,1)+' L'],['Ceiling',+v.ceil?f(cl,1)+' L':'not included'],['Tins to buy',tins]];
   if(v.pl>0)rows.push(['Paint cost, about',money(L*v.pl)]);
   return{big:f(L,1)+' L',rows,parts:[['Walls',wl],['Ceiling',cl]],pu:'L',tips:['New plaster, bare timber and big colour changes need an undercoat or primer first.','Rough or textured walls can take 20% more paint.','Buy all the tins in one batch and mix them together, so the colour matches across the room.'],note:'Assumes a door is about 1.9 m² and a window about 1.5 m².'}}},
 {id:'tiles', cat:'diy', t:'Tiles for a floor or wall', b:'Tiles, boxes, spares and cost',
  i:[N('a','Area to tile','m²',10,0.1),N('tw','Tile width','mm',600),N('th','Tile length','mm',300),S('lay','Layout',[['10','Straight (10% extra)'],['15','Diagonal or herringbone (15% extra)'],['5','Large simple room (5% extra)']],'10'),N('box','Tiles per box','',8,1),N('bp','Price per box (optional)','$',0,0.01)],
  o:v=>{const one=v.tw*v.th/1e6,need=Math.ceil(v.a/one),n=Math.ceil(v.a*(1+(+v.lay)/100)/one),bx=Math.ceil(n/Math.max(1,v.box)),got=bx*Math.max(1,v.box),rows=[['Boxes',f(bx)],['Tiles with no waste',f(need)],['Area in each box',f(one*Math.max(1,v.box),2)+' m²'],['Spare tiles after cuts, about',f(got-need)],['Area you are buying',f(got*one,1)+' m²']];
   if(v.bp>0){rows.push(['Tile cost',money(bx*v.bp)]);rows.push(['Cost per m² laid',money(bx*v.bp/Math.max(0.01,v.a))]);}
   return{big:f(n)+' tiles',rows,tips:['Buy every box from the same batch number: shades differ between batches.','Keep a few spare tiles for repairs later.','Wet areas such as showers need waterproofing under the tiles. In most states that work must be done by a licensed person.'],note:'Adhesive, grout and trims are extra.'}}},
 {id:'rain', cat:'diy', t:'Rainwater tank harvest', b:'Water you can collect, tank size and what it saves',
  i:[N('r','Roof area draining to tank','m²',100),N('mm','Yearly rainfall','mm',1200),N('k','Runoff that reaches the tank','%',80),N('use','Water use from tank per day','L',200),N('dry','Longest dry spell to cover','days',30,1),N('tank','Tank size you are thinking of','L',5000,100),N('wp','Water price (on your bill)','$/kL',2.5,0.01)],
  o:v=>{const y=v.r*v.mm*v.k/100,used=Math.min(y,v.use*365);return{big:f(y)+' L/yr',rows:[['Per average day',f(y/365)+' L'],['Tank to cover the dry spell',f(v.use*v.dry)+' L'],['Your tank lasts with no rain',f(v.tank/Math.max(1,v.use))+' days'],['Share of daily use covered',f(Math.min(100,y/365/Math.max(1,v.use)*100))+'%'],['10 mm of rain fills',f(v.r*10*v.k/100)+' L'],['Mains water saved per year, up to',f(used/1000,1)+' kL'],['Worth per year, up to',money(used/1000*v.wp)]],
   tips:['Toilets, the washing machine and the garden are the easiest uses for tank water.','Fit a first-flush diverter and leaf screens, and keep gutters clean.','Connecting a tank to the house plumbing must be done by a licensed plumber. Ask your council about rules and rebates.'],note:'1 mm of rain on 1 m² of roof gives 1 litre. Check your local rainfall with the Bureau of Meteorology.'}}},
 {id:'roof', cat:'diy', t:'Roof area from pitch', b:'Real roof area, sheets or tiles, and rain it sheds',
  i:[N('fp','Plan area including eaves','m²',180),N('deg','Roof pitch','degrees',22.5,0.5),N('waste','Extra for waste and laps','%',10,1),N('cov','Cover of one sheet or tile','m²',0.76,0.01),N('pm','Roofing price per m² (optional)','$',0,1)],
  o:v=>{const a=v.fp/Math.cos(v.deg*Math.PI/180),ord=a*(1+v.waste/100),rows=[['Extra over plan area',f(a-v.fp,1)+' m²'],['Area to order with extra',f(ord,1)+' m²'],['Pitch as rise per metre',f(Math.tan(v.deg*Math.PI/180)*1000)+' mm'],['Pitch multiplier',f(1/Math.cos(v.deg*Math.PI/180),3)],['Sheets or tiles',f(Math.ceil(ord/Math.max(0.01,v.cov)))],['Rain shed in a 10 mm shower',f(v.fp*10)+' L']];if(v.pm>0)rows.push(['Roofing cost',money(ord*v.pm)]);
   return{big:f(a,1)+' m²',rows,tips:['Rain is caught by the plan area, not the sloping area, so gutters and tanks are sized on plan area.','Working on a roof is high risk work. Falls from roofs are a leading cause of death on building sites: use a licensed roofer.','Roofs on older homes can contain asbestos cement. Have it tested before any cutting or removal.'],note:'For simple roofs of one pitch.'}}},

 // ---------- life ----------
 {id:'tax', cat:'life', t:'Income tax and take-home pay', b:'2026-27 tax for employees and ABN sole traders',
  i:[S('k','How are you paid?',[['emp','Employee (TFN, tax taken from pay)'],['abn','ABN: sole trader or contractor']],'emp'),N('inc','Your pay before tax (ABN: total you invoice, without GST)','$',80000,100),S('per','That amount is for each',[['y','Year'],['m','Month'],['f','Fortnight'],['w','Week'],['h','Hour']],'y'),N('exp','ABN only: business expenses you can claim','$',0,100),N('hrs','Hours worked per week','h',38,0.5),N('sup','Super rate (employer pays it; ABN: what you choose to put in)','%',12,0.5),N('extra','A pay rise or extra income to test','$',5000,100)],
  o:v=>{v=Object.assign({},v);v.inc=v.inc*({y:1,m:12,f:26,w:52,h:52*(v.hrs||38)}[v.per]||1);const abn=v.k==='abn',tax=x=>x>190000?51370+(x-190000)*0.45:x>135000?31020+(x-135000)*0.37:x>45000?4020+(x-45000)*0.30:x>18200?(x-18200)*0.15:0,x=Math.max(0,v.inc-(abn?v.exp:0)),t=tax(x),ml=x*0.02,net=x-t-ml,mr=x>190000?45:x>135000?37:x>45000?30:x>18200?15:0,x2=x+v.extra,net2=x2-tax(x2)-x2*0.02,sup=(abn?x:v.inc)*v.sup/100;
   const rows=[['Taxable income',money(x)],['Income tax',money(t)],['Medicare levy (2%)',money(ml)],['Take-home per month',money(net/12)],['Take-home per fortnight',money(net/26)],['Take-home per week',money(net/52)],['Take-home per hour worked',money(v.hrs?net/52/v.hrs:0)],['Average tax rate',f((t+ml)/Math.max(1,x)*100,1)+'%'],['Tax rate on your next dollar',f(mr+(x>0?2:0))+'%'],['From '+money(v.extra)+' extra you keep',money(net2-net)]];
   if(abn){rows.push(['Put aside for tax from every invoice',f(v.inc?(t+ml)/v.inc*100:0)+'% ('+money((t+ml)/12)+' a month)']);rows.push(['Super to pay yourself',money(sup)+'/yr']);rows.push(['Left after tax and your own super',money(net-sup)]);rows.push(['GST',v.inc>=75000?'You must register: add 10% to invoices and send it to the ATO':'Optional under $75,000 turnover']);}else rows.push(['Employer super on top',money(sup)+'/yr']);
   const tips=abn?['On an ABN nobody takes tax out for you. Move the tax share into a separate account the day each invoice is paid.','You must register for GST once turnover reaches $75,000 a year (taxi and ride-share drivers must register from the first dollar). GST you collect is not your income.','Nobody pays super for you on most ABN work. Paying your own may be tax deductible: ask a registered tax agent.','After your first return the ATO usually puts you on pay as you go instalments, paid each quarter.','A small business income tax offset may reduce the tax on business income. It is not included here.','If you work like an employee (set hours, one boss, their tools) you may legally be an employee even with an ABN. The Fair Work Ombudsman and ATO have free checks.']:['A pay rise never lowers your take-home pay: only the dollars above each threshold are taxed at the higher rate.','Lodge a tax return each year. You may get money back for work costs, and low incomes pay less or no Medicare levy.','Check your payslip for super. From 1 July 2026 employers must pay super at the same time as wages.'];
   return{lab:'Take-home pay for the year',extra:(()=>{const B=[[0,18200,'0c','Tax-free'],[18200,45000,'15c',''],[45000,135000,'30c',''],[135000,190000,'37c',''],[190000,250000,'45c','']],mx=250000,pos=Math.min(98,x/mx*100);return '<h3>Your tax bracket</h3><p class="mut">Each slice of your income is taxed at its own rate. Only the dollars inside a slice get that slice\'s rate.</p><div class="txb"><div class="txb-bar">'+B.map((b,i)=>'<i class="b'+i+(x>b[0]?' on':'')+'" style="width:'+((b[1]-b[0])/mx*100).toFixed(2)+'%"><b>'+b[2]+'</b></i>').join('')+'<span class="txb-me" style="left:'+pos.toFixed(1)+'%"></span></div><div class="txb-ax"><span>$0</span><span style="left:7.28%">$18,200</span><span style="left:18%">$45,000</span><span style="left:54%">$135,000</span><span style="left:76%">$190,000</span></div></div><p><b>Your taxable income of '+money(x)+' reaches the '+(mr?mr+'c':'tax-free')+' slice.</b> '+(mr?'Each extra dollar you earn is taxed at '+mr+'c, plus 2c Medicare levy.':'You pay no income tax at this level.')+'</p>'})(),big:money(net)+'/yr',rows,parts:abn?[['Take-home',net-sup],['Income tax',t],['Medicare levy',ml],['Your super',sup],['Expenses',v.exp]]:[['Take-home',net],['Income tax',t],['Medicare levy',ml]],tips,note:'Australian resident rates for 2026-27. Tax offsets, Medicare levy reductions for low incomes, study loan repayments and the Medicare levy surcharge are not included. General information, not tax advice: use the ATO calculators or a registered tax agent for your own figures.'}}},
 {id:'zakat', cat:'life', t:'Zakat calculator', b:'Zakat on savings and assets',
  i:[N('cash','Cash and bank savings','$',20000),N('gold','Gold value','$',0),N('silver','Silver value','$',0),N('inv','Shares and business stock','$',0),N('recv','Money owed to you (likely to be paid)','$',0),N('debt','Debts due now','$',0),S('basis','Nisab basis',[['85','Gold (85 g)'],['595','Silver (595 g)']],'595'),N('gp','Price per gram of that metal','$',1.6,0.01)],
  o:v=>{const net=v.cash+v.gold+v.silver+v.inv+v.recv-v.debt,nis=v.basis*v.gp,due=net>=nis;return{big:due?money(net*0.025):'$0',rows:[['Zakatable wealth',money(net)],['Nisab',money(nis)],['Zakat due?',due?'Yes, 2.5%':'No, below nisab']],note:'Enter today\'s metal price. Scholars differ on details such as which nisab to use, so check with a scholar you trust.'}}},
 {id:'budget', cat:'life', t:'Monthly budget planner', b:'Where your pay goes and what is left',
  i:[N('inc','Take-home pay per month','$',6000),N('home','Rent or housing','$',2400),N('food','Groceries','$',800),N('bills','Power, gas and water','$',250),N('net','Phone and internet','$',150),N('trans','Transport and fuel','$',350),N('ins','Insurance and health','$',150),N('kids','Children, school and child care','$',0),N('fam','Family support and giving','$',100),N('fun','Eating out and fun','$',300),N('other','Everything else','$',200),N('goal','Savings target per month','$',500)],
  o:v=>{const P=[['Housing',v.home],['Groceries',v.food],['Power and water',v.bills],['Phone and internet',v.net],['Transport',v.trans],['Insurance and health',v.ins],['Children',v.kids],['Family and giving',v.fam],['Fun',v.fun],['Other',v.other]],sp=P.reduce((a,p)=>a+p[1],0),left=v.inc-sp,top=P.slice().sort((a,b)=>b[1]-a[1])[0];
   const tips=[];if(left<0)tips.push('You are spending more than you earn. Start with the biggest line, '+top[0].toLowerCase()+', and call providers to ask for a cheaper plan or hardship help.');if(v.inc&&v.home/v.inc>0.3)tips.push('Housing is over 30% of your pay. Check if you can get Rent Assistance or other help.');if(left>=0&&left<v.goal)tips.push('You are '+money(v.goal-left)+' short of your savings target. A small cut to '+top[0].toLowerCase()+' or fun spending could close the gap.');tips.push('Free and confidential help with money: the National Debt Helpline, 1800 007 007.','Check your bills once a year. Energy, internet, phone and insurance are often cheaper for new customers.');
   return{big:money(left),rows:[['Total spending',money(sp)],['Left per week',money(left*12/52)],['Savings rate',f(v.inc?left/v.inc*100:0)+'%'],['Savings target',left>=v.goal?'Met, with '+money(left-v.goal)+' spare':'Short by '+money(v.goal-left)],['Housing share of pay',f(v.inc?v.home/v.inc*100:0)+'%'],['Biggest cost',top[0]+' '+money(top[1])],['Yearly spending',money(sp*12)]],parts:P.sort((a,b)=>b[1]-a[1]).slice(0,6),tips,note:'Above 30% of pay on housing is often called housing stress in Australia.'}}},
 {id:'unitp', cat:'life', t:'Which pack is cheaper?', b:'Compare grocery prices by unit price',
  i:[S('u','Measure by',[['kg','Weight (g)'],['L','Volume (mL)'],['ea','Count (items)']],'kg'),
   N('p1','Option A price','$',4.50),N('s1','Option A size','g, mL or items',500),
   N('p2','Option B price','$',7.80),N('s2','Option B size','g, mL or items',1000),
   N('p3','Option C price (0 to skip)','$',0),N('s3','Option C size','g, mL or items',0)],
  o:v=>{const unit=v.u==='ea'?'each':v.u==='kg'?'per kg':'per litre',mul=v.u==='ea'?1:1000;
   const opts=[['A',v.p1,v.s1],['B',v.p2,v.s2],['C',v.p3,v.s3]].filter(o=>o[1]>0&&o[2]>0).map(o=>[o[0],o[1]/o[2]*mul]);
   if(!opts.length)return{big:'-',rows:[],note:'Enter a price and size for at least one option.'};
   const best=opts.reduce((a,b)=>b[1]<a[1]?b:a),worst=opts.reduce((a,b)=>b[1]>a[1]?b:a);
   return{big:'Option '+best[0]+' is cheapest',rows:opts.map(o=>['Option '+o[0]+(o===best?' (cheapest)':''),'$'+f(o[1],2)+' '+unit]).concat(opts.length>1?[['Saving vs dearest',f((1-best[1]/worst[1])*100)+'% per unit']]:[]),tips:['Large supermarkets must show a unit price on the shelf label. Compare that number, not the pack price.','A special is not always the cheapest: check the unit price of the home brand too.','Buying bulk only saves money if you use it before it goes off.'],note:'Compares price per unit only.'}}},
 {id:'goal', cat:'money', t:'Savings goal planner', b:'How much to put away each pay, and when you will get there',
  i:[N('target','Goal amount','$',10000),N('have','Already saved','$',1000),N('m','Months to reach it','',12,1),N('pay','Your take-home pay each month (optional)','$',0),N('cut','Money you could free up each week (optional)','$',0)],
  o:v=>{const left=Math.max(0,v.target-v.have),mo=left/Math.max(1,v.m),wk=mo*12/52,d=new Date();d.setMonth(d.getMonth()+Math.max(1,Math.round(v.m)));
   const rows=[['Per week',money(wk)],['Per fortnight',money(wk*2)],['Per day',money(mo*12/365)],['Still to save',money(left)],['You are this far',f(v.target?Math.min(100,v.have/v.target*100):0)+'%'],['You get there in',d.toLocaleDateString('en-AU',{month:'long',year:'numeric'})]];
   if(v.pay>0)rows.push(['Share of your pay',f(mo/v.pay*100)+'%']);
   if(v.cut>0)rows.push(['At '+money(v.cut)+' a week it takes',f(Math.ceil(left/(v.cut*52/12)))+' months']);
   const tips=['Set up an automatic transfer for payday, so the money moves before you can spend it.','Keep the savings in a separate account with a name, like "Car" or "Hajj".','Review the plan every three months and raise it when your pay goes up.'];
   if(v.pay>0&&mo/v.pay>0.3)tips.unshift('This is more than 30% of your pay. A longer time frame may be easier to keep up.');
   return{big:money(mo)+'/month',rows,parts:[['Saved',v.have],['To go',left]],tips,note:'Simple saving with no interest assumed.'}}},
 {id:'days', cat:'life', t:'Days between dates', b:'Count days, weeks and months',
  i:[D('d1','Start date','2026-11-26'),D('d2','End date','2027-02-08')],
  o:v=>{const ms=new Date(v.d2)-new Date(v.d1),d=Math.round(ms/864e5);return{big:f(d)+' days',rows:[['Weeks',f(d/7,1)],['Approx. months',f(d/30.44,1)]],note:'Counts the start date as day 0.'}}},
 {id:'units', cat:'life', t:'Unit converter', b:'Length, area, volume, mass, temperature',
  i:[N('x','Value','',1),S('u','Convert from',[['m','metres'],['ft','feet'],['in','inches'],['km','kilometres'],['mi','miles'],['m2','square metres'],['ft2','square feet'],['ac','acres'],['L','litres'],['gal','US gallons'],['kg','kilograms'],['lb','pounds'],['C','°C'],['F','°F']],'m')],
  o:v=>{const L={m:1,ft:0.3048,in:0.0254,km:1000,mi:1609.344},A={m2:1,ft2:0.09290304,ac:4046.856},V={L:1,gal:3.785412},M={kg:1,lb:0.45359237};
   let rows=[];const grp=[L,A,V,M].find(g=>v.u in g);
   if(grp){const base=v.x*grp[v.u];rows=Object.keys(grp).filter(k=>k!==v.u).map(k=>[k,f(base/grp[k],4)]);}
   else if(v.u==='C')rows=[['°F',f(v.x*9/5+32,2)]];else rows=[['°C',f((v.x-32)*5/9,2)]];
   return{big:rows[0][1]+' '+rows[0][0],rows:rows.slice(1),note:'Exact conversion factors.'}}},
 // ---------- engineering ----------
 {id:'ohm', cat:'eng', t:'Ohm\'s law and power', b:'Voltage, current, resistance and power from any two',
  i:[N('v','Voltage (0 to work it out)','V',230),N('i','Current (0 to work it out)','A',0,0.01),N('r','Resistance (0 to work it out)','Ω',23,0.01),N('h','Hours on per day (for energy)','h',1,0.25)],
  o:v=>{let V=v.v,I=v.i,R=v.r;if(V>0&&R>0)I=V/R;else if(V>0&&I>0)R=V/I;else if(I>0&&R>0)V=I*R;else return{big:'-',rows:[],note:'Enter any two of voltage, current and resistance.'};const P=V*I;
   return{big:f(P,P<100?2:0)+' W',rows:[['Voltage',f(V,2)+' V'],['Current',f(I,3)+' A'],['Resistance',f(R,2)+' Ω'],['Power',f(P/1000,3)+' kW'],['Energy per day',f(P*v.h/1000,2)+' kWh'],['Heat given off',f(P*3.6)+' kJ per hour']],tips:['V = I x R and P = V x I. With voltage and resistance both entered, current is worked out from them.','For AC motors and other inductive loads, real power also depends on power factor: use the load current tool.'],note:'For resistive DC or AC loads. Electrical work must be done by a licensed electrician.'}}},
 {id:'vdrop', cat:'eng', t:'Voltage drop', b:'Cable voltage drop, pass or fail and the size that passes',
  i:[S('ph','Supply',[['1','Single phase 230 V'],['3','Three phase 400 V']],'1'),N('i','Load current','A',20,0.1),N('l','Cable run, one way','m',30,0.5),S('a','Conductor size',[1,1.5,2.5,4,6,10,16,25,35,50,70,95,120].map(x=>[String(x),x+' mm²']),'2.5'),S('m','Conductor',[['0.0225','Copper'],['0.036','Aluminium']],'0.0225'),N('lim','Allowed drop','%',5,0.5)],
  o:v=>{const three=+v.ph===3,V=three?400:230,k=three?Math.sqrt(3):2,rho=+v.m,vd=k*v.i*v.l*rho/(+v.a),pc=vd/V*100,ok=pc<=v.lim,sizes=[1,1.5,2.5,4,6,10,16,25,35,50,70,95,120],need=sizes.find(a=>k*v.i*v.l*rho/a/V*100<=v.lim);
   return{big:f(pc,2)+'% '+(ok?'OK':'too high'),rows:[['Voltage drop',f(vd,2)+' V'],['Voltage at the load',f(V-vd,1)+' V'],['Limit',f(v.lim,1)+'% = '+f(V*v.lim/100,1)+' V'],['Longest run at this size',f(v.lim/100*V*(+v.a)/(k*v.i*rho))+' m'],['Smallest size that passes on drop',need?need+' mm²':'larger than 120 mm²'],['Power lost in the cable',f(vd*v.i*(three?Math.sqrt(3):1))+' W']],
   tips:['A cable must pass on both current rating and voltage drop. This tool checks drop only.','AS/NZS 3000 limits total voltage drop to 5% from the point of supply to any point in the installation in most cases.','Long runs to sheds, pumps and EV chargers often need a bigger cable for voltage drop than for current.'],note:'Resistance-only estimate at operating temperature. It ignores reactance, which matters for large cables. Use AS/NZS 3008.1.1 tables for design. Electrical work must be done by a licensed electrician.'}}},
 {id:'load', cat:'eng', t:'Load current and breaker size', b:'Current drawn by a load, single or three phase',
  i:[N('p','Load power','kW',5,0.1),S('ph','Supply',[['1','Single phase 230 V'],['3','Three phase 400 V']],'1'),N('pf','Power factor','',0.9,0.01),N('eff','Efficiency (motors)','%',100,1)],
  o:v=>{const three=+v.ph===3,V=three?400:230,pin=v.p/(Math.max(1,v.eff)/100),I=pin*1000/((three?Math.sqrt(3):1)*V*Math.max(0.1,v.pf)),br=[6,10,16,20,25,32,40,50,63,80,100,125,160,200].find(x=>x>=I);
   return{big:f(I,1)+' A',rows:[['Input power',f(pin,2)+' kW'],['Apparent power',f(pin/Math.max(0.1,v.pf),2)+' kVA'],['Next standard breaker rating above',br?br+' A':'above 200 A'],['Current at 125% (continuous load margin)',f(I*1.25,1)+' A']],tips:['The breaker protects the cable, so the cable must be rated for at least the breaker size after derating for how it is installed.','Motors draw several times their running current when starting. Choose the breaker type and curve with that in mind.'],note:'An estimate to help a conversation with your electrician, not a design. Cable and breaker selection must follow AS/NZS 3000 and AS/NZS 3008 and be done by a licensed electrician.'}}},
 {id:'torque', cat:'eng', t:'Power, torque and speed', b:'Motor torque, and output after a gearbox',
  i:[N('p','Power','kW',7.5,0.1),N('n','Speed','rpm',1450,1),N('g','Gear ratio (1 for none)',':1',1,0.1),N('eff','Gearbox efficiency','%',95,1)],
  o:v=>{const T=9550*v.p/Math.max(1,v.n),To=T*v.g*v.eff/100,no=v.n/Math.max(0.01,v.g);return{big:f(T,1)+' N·m',rows:[['Angular speed',f(v.n*2*Math.PI/60,1)+' rad/s'],['Power in horsepower',f(v.p*1.341,1)+' hp'],['Torque in lb·ft',f(T*0.7376,1)],['Output speed after gearbox',f(no,1)+' rpm'],['Output torque after gearbox',f(To,1)+' N·m'],['Output power',f(v.p*v.eff/100,2)+' kW']],tips:['Torque (N·m) = 9550 x power (kW) / speed (rpm).','A reduction gearbox trades speed for torque: halve the speed and the torque roughly doubles, less the losses.'],note:'Steady running values. Starting and shock loads are higher: apply a service factor when you select equipment.'}}},
 {id:'pump', cat:'eng', t:'Pump power and running cost', b:'Hydraulic, shaft and electrical power for a pump duty',
  i:[N('q','Flow','L/s',5,0.1),N('h','Total head','m',30,0.5),N('sg','Liquid specific gravity (water = 1)','',1,0.01),N('pe','Pump efficiency','%',65,1),N('me','Motor efficiency','%',90,1),N('hr','Hours run per day','h',8,0.5),N('c','Electricity price','c/kWh',35)],
  o:v=>{const hy=9.81*v.sg*v.q*v.h/1000,sh=hy/(Math.max(1,v.pe)/100),el=sh/(Math.max(1,v.me)/100),m=[0.37,0.55,0.75,1.1,1.5,2.2,3,4,5.5,7.5,11,15,18.5,22,30,37,45,55,75,90,110].find(x=>x>=sh*1.1),yr=el*v.hr*365*v.c/100;
   return{big:f(sh,2)+' kW shaft',rows:[['Hydraulic power',f(hy,2)+' kW'],['Electrical input',f(el,2)+' kW'],['Next standard motor (10% margin)',m?m+' kW':'above 110 kW'],['Flow',f(v.q*3.6,1)+' m³/h'],['Pressure rise',f(v.h*9.81*v.sg,0)+' kPa'],['Energy per day',f(el*v.hr,1)+' kWh'],['Running cost per year',money(yr)],['Each 5 points of pump efficiency is worth, about',money(yr*5/Math.max(1,v.pe))+'/yr']],parts:[['Useful work',hy],['Pump losses',sh-hy],['Motor losses',el-sh]],pu:'kW',
   tips:['Hydraulic power (kW) = 9.81 x specific gravity x flow (L/s) x head (m) / 1000.','Total head is static lift plus friction losses in pipes and fittings plus the pressure needed at the outlet.','Pumps run best near their best efficiency point. Read the duty point from the maker\'s curve.'],note:'Preliminary sizing only. Check NPSH, the system curve and the maker\'s data before you buy.'}}},
 {id:'expand', cat:'eng', t:'Thermal expansion', b:'How much a pipe, rail or beam grows with temperature',
  i:[S('m','Material',[['12','Carbon steel'],['17.3','Stainless steel 304'],['23','Aluminium'],['16.5','Copper'],['19','Brass'],['10','Concrete'],['70','PVC (typical)'],['150','Polyethylene (typical)']],'12'),N('l','Length','m',10,0.1),N('t1','Starting temperature','°C',20,1),N('t2','Final temperature','°C',60,1)],
  o:v=>{const a=+v.m,dt=v.t2-v.t1,dl=a*1e-6*v.l*1000*dt;return{big:(dl>=0?'+':'')+f(dl,2)+' mm',rows:[['Temperature change',f(dt)+' °C'],['Coefficient used',f(a,1)+' x 10⁻⁶ per °C'],['Change per metre',f(dl/Math.max(0.001,v.l),3)+' mm/m'],['Strain',f(a*dt,0)+' microstrain'],['Stress if fully restrained (steel only, E = 200 GPa)',a===12?f(200000*a*1e-6*Math.abs(dt))+' MPa':'not shown']],tips:['Change in length = coefficient x length x temperature change.','Long pipe runs need expansion loops, bellows or sliding supports. Plastics move several times more than steel.'],note:'Typical coefficients at room temperature. They vary with alloy, grade and temperature: use the maker\'s data for design.'}}},
 {id:'cyl', cat:'eng', t:'Cylinder force', b:'Push and pull force of a hydraulic or pneumatic cylinder',
  i:[N('b','Bore diameter','mm',63,1),N('r','Rod diameter','mm',28,1),N('p','Pressure','bar',160,1),N('eff','Efficiency (friction)','%',95,1)],
  o:v=>{const A=Math.PI*v.b*v.b/4,Ar=A-Math.PI*v.r*v.r/4,k=v.p*0.1*v.eff/100,Fp=A*k/1000,Fr=Ar*k/1000;return{big:f(Fp,1)+' kN push',rows:[['Pull force',f(Fr,1)+' kN'],['Push in tonnes-force',f(Fp/9.81,2)+' t'],['Pull in tonnes-force',f(Fr/9.81,2)+' t'],['Piston area',f(A/100,1)+' cm²'],['Annulus area',f(Ar/100,1)+' cm²'],['Oil per 100 mm of stroke (push)',f(A*100/1e6,2)+' L']],tips:['Force = pressure x area. 1 bar = 0.1 N/mm².','The pull side is weaker because the rod takes up area.','Typical workshop air is 6 to 8 bar. Hydraulics commonly run 100 to 250 bar.'],note:'Static force. Allow a margin for load, speed and wear, and never exceed the cylinder\'s rated pressure.'}}},
 {id:'beam', cat:'eng', t:'Beam check: simply supported, uniform load', b:'Bending moment, shear, deflection and span ratio',
  i:[N('l','Span','m',4,0.1),N('w','Uniform load including self weight','kN/m',5,0.1),N('e','Elastic modulus E (steel 200, aluminium 70, timber about 10)','GPa',200,1),N('i','Second moment of area I','cm⁴',2000,10),N('z','Section modulus Z (optional)','cm³',0,1),N('lim','Deflection limit: span divided by','',250,10)],
  o:v=>{const L=v.l*1000,M=v.w*v.l*v.l/8,V=v.w*v.l/2,d=5*v.w*Math.pow(L,4)/(384*v.e*1000*v.i*1e4),al=L/Math.max(1,v.lim),rows=[['Maximum bending moment',f(M,2)+' kN·m'],['Maximum shear and each reaction',f(V,2)+' kN'],['Total load',f(v.w*v.l,1)+' kN'],['Allowed deflection',f(al,1)+' mm'],['Span to deflection ratio','span / '+f(d>0?L/d:0)]];if(v.z>0)rows.push(['Bending stress',f(M*1e6/(v.z*1000))+' MPa']);
   return{big:f(d,1)+' mm '+(d<=al?'OK':'too much'),rows,tips:['Moment = wL²/8, shear = wL/2, deflection = 5wL⁴/(384EI).','Find I and Z for a section in the maker\'s section tables.','Deflection often governs before strength for long, light beams.'],note:'A learning and checking aid for one simple case only. Structural members must be designed and certified by a qualified engineer to the relevant Australian Standards.'}}},
 {id:'grade', cat:'eng', t:'Slope, grade and fall', b:'Percent, ratio and degrees, and the fall over a length',
  i:[N('rise','Rise or fall','m',0.5,0.01),N('run','Horizontal run','m',10,0.1),N('len','Another length to apply this slope to','m',25,0.1)],
  o:v=>{const g=v.rise/Math.max(0.001,v.run),deg=Math.atan(g)*180/Math.PI;return{big:f(g*100,2)+'%',rows:[['Ratio','1 in '+f(g?1/g:0,1)],['Angle',f(deg,2)+'°'],['Slope length',f(Math.hypot(v.rise,v.run),3)+' m'],['Fall per metre',f(g*1000,1)+' mm'],['Fall over '+f(v.len,1)+' m',f(g*v.len*1000)+' mm']],tips:['Grade % = rise / run x 100.','Drainage falls, driveways and access ramps each have their own limits in the building code and Australian Standards. Check the one for your job.'],note:'Geometry only.'}}},
 {id:'rebar', cat:'eng', t:'Reinforcing bar weight', b:'Kilograms per metre, total weight and cost',
  i:[S('d','Bar diameter',[10,12,16,20,24,28,32,36,40].map(x=>[String(x),'N'+x+' ('+x+' mm)']),'12'),N('len','Total length of bar','m',100,1),N('lap','Extra for laps and waste','%',10,1),N('pt','Price per tonne (optional)','$',0,10)],
  o:v=>{const d=+v.d,kgm=0.006165*d*d,kg=kgm*v.len*(1+v.lap/100),rows=[['Weight per metre',f(kgm,3)+' kg/m'],['Total length with extra',f(v.len*(1+v.lap/100))+' m'],['Tonnes',f(kg/1000,3)+' t'],['6 m bars needed',f(Math.ceil(v.len*(1+v.lap/100)/6))],['Bar area',f(Math.PI*d*d/4)+' mm²']];if(v.pt>0)rows.push(['Cost',money(kg/1000*v.pt)]);
   return{big:f(kg)+' kg',rows,tips:['Weight per metre (kg) = 0.006165 x diameter² (mm), using steel at 7,850 kg/m³.','Order from the bar schedule on the engineer\'s drawings, not from an estimate.'],note:'Nominal weights. Bar sizes, laps and cover must follow the structural drawings.'}}},
 {id:'brick', cat:'eng', t:'Bricks for a wall', b:'Brick count, mortar allowance and cost',
  i:[N('l','Wall length','m',10,0.1),N('h','Wall height','m',2.4,0.1),N('op','Doors and windows to take off','m²',3,0.1),N('bl','Brick length','mm',230,1),N('bh','Brick height','mm',76,1),N('j','Mortar joint','mm',10,1),S('sk','Wall type',[['1','Single skin'],['2','Double brick']],'1'),N('waste','Extra for cuts and breakage','%',5,1),N('pk','Price per 1,000 bricks (optional)','$',0,10)],
  o:v=>{const area=Math.max(0,v.l*v.h-v.op),per=1e6/((v.bl+v.j)*(v.bh+v.j)),n=Math.ceil(area*per*(+v.sk)*(1+v.waste/100)),rows=[['Wall area after openings',f(area,1)+' m²'],['Bricks per m², one skin',f(per,1)],['Courses high',f(Math.ceil(v.h*1000/(v.bh+v.j)))],['Packs of 500, about',f(Math.ceil(n/500))]];if(v.pk>0)rows.push(['Brick cost',money(n/1000*v.pk)]);
   return{big:f(n)+' bricks',rows,tips:['A standard Australian brick is 230 x 110 x 76 mm, which gives about 48.5 bricks per m² with 10 mm joints.','Order all bricks from one batch if you can: colour varies between batches.','Structural and retaining walls need engineering and often council approval.'],note:'Count only. Mortar, ties, lintels and damp-proof course are extra.'}}},
 {id:'earth', cat:'eng', t:'Excavation and fill', b:'Volume, loose volume, tonnes and truck loads',
  i:[N('l','Length','m',10,0.1),N('w','Width','m',5,0.1),N('d','Depth','m',0.5,0.05),N('bulk','Bulking when dug (soil swells)','%',25,1),N('den','Density in the ground','t/m³',1.8,0.05),N('tr','Truck capacity','m³',10,0.5),N('pr','Disposal or supply price per m³ (optional)','$',0,1)],
  o:v=>{const bank=v.l*v.w*v.d,loose=bank*(1+v.bulk/100),rows=[['Loose volume to cart',f(loose,1)+' m³'],['Weight, about',f(bank*v.den,1)+' t'],['Truck loads',f(Math.ceil(loose/Math.max(0.1,v.tr)))],['Area',f(v.l*v.w,1)+' m²']];if(v.pr>0)rows.push(['Cost',money(loose*v.pr)]);
   return{big:f(bank,1)+' m³ in the ground',rows,tips:['Soil takes up more room once dug. Clay can bulk 20 to 40%, sand about 10 to 15%.','Dial Before You Dig (Before You Dig Australia) is a free check for buried pipes and cables. Lodge it before any digging.','Excavated soil may need testing before a tip accepts it.'],note:'Simple box shape. Trenches deeper than 1.5 m have strict safety rules: see your state work health and safety regulator.'}}},
 {id:'subnet', cat:'eng', t:'IP subnet calculator', b:'Network, broadcast, mask and usable hosts',
  i:[N('a','IP address, first number','',192,1),N('b','Second number','',168,1),N('c','Third number','',1,1),N('d','Fourth number','',10,1),N('n','Prefix length (CIDR)','/',24,1)],
  o:v=>{const o=[v.a,v.b,v.c,v.d].map(x=>Math.min(255,Math.max(0,Math.round(x)))),n=Math.min(32,Math.max(0,Math.round(v.n))),ip=((o[0]<<24)>>>0)+(o[1]<<16)+(o[2]<<8)+o[3],mask=n===0?0:(0xFFFFFFFF<<(32-n))>>>0,net=(ip&mask)>>>0,bc=(net|(~mask>>>0))>>>0,s=x=>[x>>>24,x>>>16&255,x>>>8&255,x&255].join('.'),hosts=n>=31?(n===31?2:1):Math.pow(2,32-n)-2;
   return{big:s(net)+'/'+n,rows:[['Subnet mask',s(mask)],['Broadcast address',s(bc)],['First usable host',n>=31?s(net):s(net+1)],['Last usable host',n>=31?s(bc):s(bc-1)],['Usable hosts',f(hosts)],['Total addresses',f(Math.pow(2,32-n))],['Wildcard mask',s(~mask>>>0)],['Private address range?',(o[0]===10||(o[0]===172&&o[1]>=16&&o[1]<=31)||(o[0]===192&&o[1]===168))?'Yes':'No']],tips:['Each step down in prefix length doubles the addresses: /24 has 256, /23 has 512.','The first address is the network and the last is the broadcast, so usable hosts are two fewer.'],note:'IPv4 only.'}}},
 {id:'dl', cat:'eng', t:'Download and transfer time', b:'How long a file takes at a given speed',
  i:[N('s','File size','GB',50,0.1),N('m','Connection speed','Mbps',100,1),N('o','Overhead and slowdowns','%',10,1),N('up','Upload speed (for sending)','Mbps',20,1)],
  o:v=>{const bits=v.s*8000,t=bits/Math.max(0.01,v.m*(1-v.o/100)),tu=bits/Math.max(0.01,v.up*(1-v.o/100)),hm=x=>x>=3600?f(Math.floor(x/3600))+' h '+f(Math.round(x%3600/60))+' min':x>=60?f(Math.floor(x/60))+' min '+f(Math.round(x%60))+' s':f(x,1)+' s';
   return{big:hm(t),rows:[['To upload the same file',hm(tu)],['Real download rate',f(v.m*(1-v.o/100)/8,1)+' MB/s'],['Data per hour at full speed',f(v.m/8*3.6,1)+' GB'],['Size in megabits',f(bits)+' Mb']],tips:['Internet speeds are sold in megabits per second (Mbps). File sizes are in megabytes or gigabytes. Divide Mbps by 8 to get MB per second.','NBN plans list a typical evening speed. Use that figure, not the plan name.'],note:'Uses 1 GB = 1,000 MB.'}}},
 {id:'raid', cat:'eng', t:'RAID storage capacity', b:'Usable space and how many disks can fail',
  i:[N('n','Number of disks','',4,1),N('s','Size of each disk','TB',4,0.5),S('r','RAID level',[['0','RAID 0 (striping, no protection)'],['1','RAID 1 (mirror)'],['5','RAID 5 (one disk of parity)'],['6','RAID 6 (two disks of parity)'],['10','RAID 10 (mirrored pairs)']],'5')],
  o:v=>{const n=Math.max(1,Math.round(v.n)),r=+v.r,min={0:2,1:2,5:3,6:4,10:4}[r];if(n<min||(r===10&&n%2))return{big:'-',rows:[],note:'RAID '+r+' needs at least '+min+' disks'+(r===10?', in an even number.':'.')};const use=r===0?n*v.s:r===1?v.s:r===5?(n-1)*v.s:r===6?(n-2)*v.s:n/2*v.s,ft=r===0?'None: one failure loses everything':r===1?(n-1)+' disk'+(n>2?'s':''):r===5?'1 disk':r===6?'2 disks':'1 per mirrored pair';
   return{big:f(use,1)+' TB usable',rows:[['Raw capacity',f(n*v.s,1)+' TB'],['Used for protection',f(n*v.s-use,1)+' TB'],['Efficiency',f(use/(n*v.s)*100)+'%'],['Disks that can fail',ft],['As shown by the computer, about',f(use*0.9095,2)+' TiB']],parts:[['Usable',use],['Protection',n*v.s-use]],pu:'TB',tips:['RAID is not a backup. It protects against a disk failing, not against deletion, ransomware, fire or theft.','Keep three copies of important data, on two kinds of storage, with one copy off site.'],note:'Computers count in binary units (TiB), so a 4 TB disk shows as about 3.64 TiB.'}}},
 {id:'uptime', cat:'eng', t:'Uptime and allowed downtime', b:'What an availability percentage means in real time',
  i:[N('p','Availability','%',99.9,0.001),N('h','Service hours per day','h',24,1),N('d','Service days per week','',7,1)],
  o:v=>{const fr=1-Math.min(100,v.p)/100,yr=v.h*v.d*52.14*3600*fr,hm=x=>x>=86400?f(x/86400,1)+' days':x>=3600?f(x/3600,1)+' hours':x>=60?f(x/60,1)+' minutes':f(x,1)+' seconds';
   return{big:hm(yr)+' a year',rows:[['Per month',hm(yr/12)],['Per week',hm(yr/52.14)],['Per day',hm(yr/365)],['Uptime hours per year',f(v.h*v.d*52.14*(1-fr))+' h'],['Nines',v.p>=99.999?'Five nines':v.p>=99.99?'Four nines':v.p>=99.9?'Three nines':v.p>=99?'Two nines':'Less than two nines']],tips:['Each extra nine cuts allowed downtime ten times, and usually costs much more to achieve.','Check whether planned maintenance counts as downtime in the agreement.'],note:'Simple arithmetic on the service hours you enter.'}}},
 // ---------- tradies ----------
 {id:'quote', cat:'trade', t:'Job quote builder', b:'Labour, materials, margin and GST for a quote',
  i:[N('hrs','Labour hours','h',16,0.5),N('rate','Charge-out rate','$/h',95,1),N('mat','Materials at cost','$',1200,10),N('mk','Markup on materials','%',20,1),N('call','Travel, call-out or site fees','$',80,5),N('sub','Subcontractors and hire','$',0,10),N('con','Contingency','%',5,1),S('gst','Registered for GST?',[['1','Yes: add 10% GST'],['0','No: do not charge GST']],'1'),N('dep','Deposit asked','%',10,1)],
  o:v=>{const lab=v.hrs*v.rate,mat=v.mat*(1+v.mk/100),base=lab+mat+v.call+v.sub,con=base*v.con/100,ex=base+con,g=+v.gst?ex*0.1:0,tot=ex+g,cost=v.mat+v.sub;
   return{big:money(tot),rows:[['Labour',money(lab)],['Materials with markup',money(mat)],['Contingency',money(con)],['Total before GST',money(ex)],['GST',money(g)],['Deposit',money(tot*v.dep/100)],['Balance on completion',money(tot*(1-v.dep/100))],['Left after materials and subcontractors',money(ex-cost)],['That is, per labour hour',money(v.hrs?(ex-cost)/v.hrs:0)]],parts:[['Labour',lab],['Materials',mat],['Fees and hire',v.call+v.sub],['Contingency',con],['GST',g]],
   tips:['Put the quote in writing with your ABN, licence number, what is included, what is not, and how long the price is valid.','You must register for GST once your business turnover reaches $75,000 a year. If you are not registered, do not charge GST.','Each state caps the deposit for home building work and may require a written contract and insurance above a set job value. Check your state building regulator.'],note:'A working aid, not tax or legal advice. Check deposit limits and contract rules with your state regulator.'}}},
 {id:'rate', cat:'trade', t:'Charge-out rate calculator', b:'The hourly rate you need to cover costs and pay yourself',
  i:[N('inc','Income you want before tax','$/yr',95000,1000),N('sup','Super for yourself','%',12,0.5),N('oh','Overheads per year (ute, fuel, tools, insurance, phone, licence, accountant)','$',28000,500),N('wk','Weeks worked per year','',46,1),N('bh','Billable hours per week','h',30,1),N('pm','Profit margin for the business','%',10,1)],
  o:v=>{const need=v.inc*(1+v.sup/100)+v.oh,hrs=Math.max(1,v.wk*v.bh),r=need/hrs/(1-Math.min(90,v.pm)/100);
   return{big:money(r)+'/h + GST',rows:[['Including GST',money(r*1.1)+'/h'],['Day rate (8 billable hours)',money(r*8)],['Billable hours per year',f(hrs)],['Turnover needed',money(r*hrs)],['Overheads per billable hour',money(v.oh/hrs)],['If you only bill 25 hours a week',money(need/Math.max(1,v.wk*25)/(1-Math.min(90,v.pm)/100))+'/h']],parts:[['Your income',v.inc],['Your super',v.inc*v.sup/100],['Overheads',v.oh],['Profit',r*hrs-need]],
   tips:['Most sole traders bill far fewer hours than they work. Quoting, travel, invoicing and chasing payment are not billable.','Weeks worked should leave out annual leave, public holidays, sick days and wet days.','Put tax aside from every payment. The ATO can set you up with pay as you go instalments.'],note:'Income is before income tax. Turnover of $75,000 or more means you must register for GST.'}}},
 {id:'gst', cat:'trade', t:'GST calculator', b:'Add GST to a price or find the GST inside one',
  i:[N('a','Amount','$',110,0.01),S('m','The amount is',[['inc','GST inclusive: find the GST inside'],['ex','GST exclusive: add GST']],'inc')],
  o:v=>{const ex=v.m==='inc'?v.a/1.1:v.a,g=ex*0.1;return{big:money(g)+' GST',rows:[['Price before GST',money(ex)],['GST (10%)',money(g)],['Price including GST',money(ex+g)],['Quick check','GST is one-eleventh of the GST-inclusive price']],tips:['To add GST, multiply by 1.1. To find the GST in a total, divide by 11.','A tax invoice is needed for sales of more than $82.50 including GST, if the customer asks for one.','Some things are GST-free, such as most basic food, some health and education services. Check the ATO list.'],note:'Standard 10% GST.'}}},
 {id:'deck', cat:'trade', t:'Decking boards', b:'Boards, lineal metres and screws for a deck',
  i:[N('l','Deck length (direction the boards run)','m',6,0.1),N('w','Deck width','m',4,0.1),N('bw','Board width','mm',90,1),N('gap','Gap between boards','mm',5,1),N('bl','Board length you will buy','m',5.4,0.1),N('js','Joist spacing','mm',450,10),N('waste','Extra for cuts','%',10,1),N('pm','Price per lineal metre (optional)','$',0,0.1)],
  o:v=>{const rows_=Math.ceil(v.w*1000/(v.bw+v.gap)),lm=rows_*v.l*(1+v.waste/100),boards=Math.ceil(lm/Math.max(0.1,v.bl)),joists=Math.floor(v.l*1000/Math.max(100,v.js))+1,screws=rows_*joists*2,rows=[['Rows of boards',f(rows_)],['Lineal metres with extra',f(lm,1)+' m'],['Deck area',f(v.l*v.w,1)+' m²'],['Joists',f(joists)],['Screws (2 per joist crossing)',f(screws)],['Boxes of 500 screws',f(Math.ceil(screws/500))]];if(v.pm>0)rows.push(['Board cost',money(lm*v.pm)]);
   return{big:f(boards)+' boards',rows,tips:['Stagger the joins and land every join on a joist.','Joist spacing depends on the board: 450 mm is common for 19 mm hardwood, but follow the maker\'s span table.','Decks above a set height, or attached to the house, usually need council approval and a balustrade. Check before you build.'],note:'Boards only. Bearers, joists, posts and fixings for the frame are extra.'}}},
 {id:'plaster', cat:'trade', t:'Plasterboard sheets', b:'Sheets for walls and ceiling, with compound and screws',
  i:[N('l','Room length','m',4,0.1),N('w','Room width','m',3.5,0.1),N('h','Wall height','m',2.4,0.1),N('op','Doors and windows to take off','m²',4,0.1),S('sh','Sheet size',[['2.88','2.4 x 1.2 m'],['3.6','3.0 x 1.2 m'],['4.32','3.6 x 1.2 m'],['5.76','4.8 x 1.2 m']],'3.6'),S('ceil','Include the ceiling?',[['1','Yes'],['0','No']],'1'),N('waste','Extra for cuts','%',10,1),N('ps','Price per sheet (optional)','$',0,0.5)],
  o:v=>{const wall=Math.max(0,2*(v.l+v.w)*v.h-v.op),cl=+v.ceil?v.l*v.w:0,area=(wall+cl)*(1+v.waste/100),n=Math.ceil(area/(+v.sh)),rows=[['Wall area',f(wall,1)+' m²'],['Ceiling area',f(cl,1)+' m²'],['Area with extra',f(area,1)+' m²'],['Screws, about (25 per m²)',f(Math.ceil((wall+cl)*25/100)*100)],['Cornice length',f(2*(v.l+v.w),1)+' m']];if(v.ps>0)rows.push(['Sheet cost',money(n*v.ps)]);
   return{big:f(n)+' sheets',rows,parts:[['Walls',wall],['Ceiling',cl]],pu:'m²',tips:['Use wet area board in bathrooms and laundries and fire-rated board where the building code calls for it.','Longer sheets mean fewer joins to set, but they are heavier to lift. Ceilings usually use 10 mm ceiling board or 13 mm.','Homes built before about 1990 can contain asbestos sheeting. Do not cut or sand it: get it tested first.'],note:'Screw count is a rough guide. Follow the board maker\'s fixing guide.'}}},
 // ---------- students ----------
 {id:'final', cat:'study', t:'Mark needed on the final exam', b:'What you need on the rest to reach your target',
  i:[N('cur','Your average mark so far','%',68,0.5),N('done','Share of the subject already marked','%',60,1),N('tar','Overall mark you want','%',75,1),N('pass','Pass mark for the subject','%',50,1)],
  o:v=>{const rem=Math.max(0,100-v.done),got=v.cur*v.done/100,need=rem?(v.tar-got)/rem*100:NaN,np=rem?(v.pass-got)/rem*100:NaN,best=got+rem,msg=x=>!isFinite(x)?'-':x<=0?'Already secured':x>100?'Not possible ('+f(x,1)+'%)':f(x,1)+'%';
   return{big:msg(need),rows:[['Points already banked',f(got,1)+' of '+f(v.done)],['Still to be marked',f(rem)+'%'],['Needed just to pass',msg(np)],['Best overall mark still possible',f(best,1)+'%'],['Overall if you score 50% on the rest',f(got+rem*0.5,1)+'%'],['Overall if you score 80% on the rest',f(got+rem*0.8,1)+'%']],parts:[['Banked',got],['Still available',rem]],pu:'points',
   tips:['Check the subject outline for hurdles: some subjects need a minimum mark on the exam itself, whatever your total.','If the target is out of reach, ask about special consideration or supplementary exams early, not after results.'],note:'Assumes marks simply add up by weight. Scaling and hurdles are not included.'}}},
 {id:'wam', cat:'study', t:'Weighted average mark (WAM)', b:'Average across subjects, weighted by credit points',
  i:[N('m1','Subject 1 mark','%',72,0.5),N('c1','Subject 1 credit points','',6,1),N('m2','Subject 2 mark','%',65,0.5),N('c2','Subject 2 credit points','',6,1),N('m3','Subject 3 mark','%',81,0.5),N('c3','Subject 3 credit points','',6,1),N('m4','Subject 4 mark','%',58,0.5),N('c4','Subject 4 credit points','',6,1),N('m5','Subject 5 mark (0 credit points to skip)','%',0,0.5),N('c5','Subject 5 credit points','',0,1),N('m6','Subject 6 mark','%',0,0.5),N('c6','Subject 6 credit points','',0,1),N('tar','WAM you are aiming for','%',70,0.5),N('nc','Credit points still to come','',24,1)],
  o:v=>{let sum=0,cp=0,hi=0,lo=101,n=0;for(let k=1;k<=6;k++){const c=v['c'+k],m=v['m'+k];if(c>0){sum+=m*c;cp+=c;n++;hi=Math.max(hi,m);lo=Math.min(lo,m);}}if(!cp)return{big:'-',rows:[],note:'Enter at least one subject with credit points.'};const w=sum/cp,need=v.nc>0?(v.tar*(cp+v.nc)-sum)/v.nc:NaN,band=w>=85?'High Distinction range':w>=75?'Distinction range':w>=65?'Credit range':w>=50?'Pass range':'Below pass';
   return{big:f(w,2),rows:[['Subjects counted',f(n)],['Credit points counted',f(cp)],['Highest and lowest',f(hi,1)+' and '+f(lo,1)],['Typical grade band',band],['Average needed in the next '+f(v.nc)+' points to reach '+f(v.tar,1),isFinite(need)?(need>100?'Not possible ('+f(need,1)+')':need<=0?'Already there':f(need,1)):'-']],
   tips:['WAM = sum of (mark x credit points) / total credit points.','Universities differ on which subjects count, whether fails count as zero or the real mark, and how years are weighted for honours. Read your own university\'s rule.'],note:'Grade bands shown are common in Australia (HD 85+, D 75+, C 65+, P 50+) but each university sets its own.'}}},
 {id:'studyplan', cat:'study', t:'Study time planner', b:'Hours per subject, per week and per day before exams',
  i:[N('sub','Subjects this term','',4,1),N('hrs','Total hours each subject needs per week (class and study)','h',10,0.5),N('cls','Class hours per subject per week','h',4,0.5),N('work','Paid work per week','h',12,1),N('sleep','Sleep per night','h',8,0.5),N('wk','Weeks until exams','',6,1)],
  o:v=>{const total=v.sub*v.hrs,self=Math.max(0,v.sub*(v.hrs-v.cls)),free=168-v.sleep*7-total-v.work;
   return{big:f(total)+' h/week',rows:[['Self-study outside class',f(self)+' h/week'],['Self-study per day (6 days)',f(self/6,1)+' h'],['Study and paid work together',f(total+v.work)+' h/week'],['Hours left for everything else',f(free)+' h/week'],['Self-study hours before exams',f(self*v.wk)+' h'],['Per subject before exams',f(v.sub?self*v.wk/v.sub:0)+' h']],parts:[['Class',v.sub*v.cls],['Self-study',self],['Paid work',v.work],['Sleep',v.sleep*7],['Everything else',Math.max(0,free)]],pu:'h',
   tips:[total+v.work>60?'Study plus paid work is over 60 hours a week. That is hard to keep up: think about fewer shifts near exams.':'Block your study into the same times each week, like a job.','Many Australian universities suggest about 10 hours a week in total for each subject. Check your subject outline.','International students: student visas limit paid work hours during study periods. Check your visa conditions.','Short daily sessions with self-testing beat one long session of re-reading.'],note:'A planning aid. Subjects differ.'}}},
 {id:'essay', cat:'study', t:'Assignment planner', b:'Hours and days needed to finish a written assignment',
  i:[N('w','Word count','words',2000,50),N('res','Research and reading','h',6,0.5),N('wph','Drafting speed','words/h',300,10),N('ed','Editing and referencing, as a share of drafting time','%',50,5),N('hd','Hours you can give it per day','h',2,0.25),N('dl','Days until it is due','',10,1)],
  o:v=>{const dr=v.w/Math.max(1,v.wph),ed=dr*v.ed/100,tot=v.res+dr+ed,days=Math.ceil(tot/Math.max(0.25,v.hd)),spare=v.dl-days;
   return{big:f(tot,1)+' hours',rows:[['Drafting',f(dr,1)+' h'],['Editing and referencing',f(ed,1)+' h'],['Days needed at '+f(v.hd,2)+' h a day',f(days)],['Spare days',spare>=0?f(spare):'Short by '+f(-spare)+' days'],['Hours a day to finish on time',f(tot/Math.max(1,v.dl),1)+' h'],['Start by','Today'+(spare>1?', or within '+f(spare)+' days at the latest':'')]],parts:[['Research',v.res],['Drafting',dr],['Editing',ed]],pu:'h',
   tips:['Most word limits allow about 10% over or under, but check the assignment sheet.','Reference as you write. Rebuilding a reference list at the end takes far longer.','Using AI tools or another person\'s words without saying so can be academic misconduct. Read your institution\'s academic integrity policy.'],note:'An estimate. Give yourself a spare day for problems.'}}}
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

function field(x, vals) { return '<div class="fld">' + field0(x, vals) + '</div>'; }
function field0(x, vals) {
  const v = vals[x.id] ?? x.val;
  if (x.opts) return '<label for="i-' + x.id + '">' + x.label + '</label><select id="i-' + x.id + '">' + x.opts.map(o => '<option value="' + o[0] + '"' + (o[0] == v ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
  if (x.date) return '<label for="i-' + x.id + '">' + x.label + '</label><input id="i-' + x.id + '" type="date" value="' + v + '">';
  return '<label for="i-' + x.id + '">' + x.label + '</label><div class="row"><input id="i-' + x.id + '" type="number" inputmode="decimal" step="' + x.step + '" value="' + v + '">' + (x.unit ? '<span class="u">' + x.unit + '</span>' : '') + '</div>';
}

function openTool(id, showHead) {
  cur = tools.find(t => t.id === id);
  const vals = Object.assign({}, saved[id] || {});
  try { const qs = new URLSearchParams(location.search); cur.i.forEach(x => { if (qs.has(x.id)) vals[x.id] = qs.get(x.id); }); } catch (e) {}
  const head = showHead ? '<h2>' + cur.t + '</h2><p class="mut" style="color:inherit;opacity:.8">' + cur.b + '</p>' : '';
  const more = showHead && slugs[id] ? '<p class="note"><a class="more" href="' + slugs[id] + '">How this works and tips</a></p>' : '';
  $('tool').innerHTML = '<section class="tool" aria-live="polite"><div class="in">' + head + cur.i.map(x => field(x, vals)).join('') +
    '</div><div class="out"><p class="bigk" id="bigk"></p><div class="big" id="big"></div><div id="rows"></div><p class="note" id="note"></p>' + more + '</div></section>';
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
  const bk = $('bigk'); if (bk) bk.textContent = r.lab || cur.t;
  $('rows').innerHTML = r.rows.map(x => '<div class="sub"><span>' + x[0] + '</span><b>' + x[1] + '</b></div>').join('');
  $('note').textContent = r.note || '';
  try { toolExtra(v, r); } catch (e) {}
}
/* Deeper tools: cost split, what moves the answer, compare options, tips, share, print and CSV. Works for every calculator. */
const TXC = ['#38bdf8', '#f472b6', '#a78bfa', '#fbbf24', '#34d399', '#fb923c'];
const num = t => { const m = String(t).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; };
function toolExtra(v, r) {
  const sec = document.querySelector('#tool section.tool'); if (!sec) return;
  let box = $('tx'); if (!box) { box = document.createElement('div'); box.id = 'tx'; box.className = 'tx'; sec.parentNode.insertBefore(box, sec.nextSibling); box.addEventListener('click', txClick); }
  let h = '';
  const parts = (r.parts || []).filter(p => p[1] > 0), tot = parts.reduce((a, p) => a + p[1], 0);
  if (parts.length > 1) h += '<div class="tx-card"><h3>Where it goes</h3><div class="pcbar">' + parts.map((p, i) => '<i style="width:' + (p[1] / tot * 100).toFixed(1) + '%;background:' + TXC[i % 6] + '"></i>').join('') + '</div><div class="pcleg">' + parts.map((p, i) => '<span><i style="background:' + TXC[i % 6] + '"></i>' + p[0] + ' ' + (r.pu ? f(p[1], p[1] < 100 ? 1 : 0) + ' ' + r.pu : money(p[1])) + ' (' + f(p[1] / tot * 100) + '%)</span>').join('') + '</div></div>';
  if (r.extra) h += '<div class="tx-card">' + r.extra + '</div>';
  const base = num(r.big), sens = [];
  if (isFinite(base) && base !== 0) cur.i.forEach(x => { if (x.opts || x.date || !(v[x.id] > 0)) return; try { const up = num(cur.o(Object.assign({}, v, {[x.id]: v[x.id] * 1.2})).big), dn = num(cur.o(Object.assign({}, v, {[x.id]: v[x.id] * 0.8})).big); if (isFinite(up) && isFinite(dn)) sens.push([x.label, (up - base) / base * 100, (dn - base) / base * 100]); } catch (e) {} });
  sens.sort((a, b) => Math.max(Math.abs(b[1]), Math.abs(b[2])) - Math.max(Math.abs(a[1]), Math.abs(a[2])));
  const mx = sens.length ? Math.max(Math.abs(sens[0][1]), Math.abs(sens[0][2]), 1) : 1;
  if (sens.length > 1 && mx > 1) h += '<div class="tx-card"><h3>What moves the answer most</h3><p class="mut">If each number were 20% higher or lower, with everything else the same.</p>' + sens.slice(0, 6).map(x => '<div class="tx-s"><span>' + x[0] + '</span><div class="tx-sb"><i class="' + (x[1] >= 0 ? 'up' : 'dn') + '" style="width:' + Math.min(100, Math.abs(x[1]) / mx * 100).toFixed(0) + '%"></i></div><b>' + (x[1] >= 0 ? '+' : '') + f(x[1]) + '% / ' + (x[2] >= 0 ? '+' : '') + f(x[2]) + '%</b></div>').join('') + '</div>';
  const cmp = saved['_c_' + cur.id] || [];
  h += '<div class="tx-card"><h3>Compare options</h3><p class="mut">Save this answer, change the numbers, then save again to see them side by side.</p>' +
    (cmp.length ? '<div class="tx-cmp">' + cmp.map((c, i) => '<div class="tx-opt"><b>Option ' + 'ABC'[i] + '</b><strong>' + c.big + '</strong>' + c.rows.slice(0, 4).map(x => '<span>' + x[0] + ': ' + x[1] + '</span>').join('') + '<small>' + c.inp + '</small></div>').join('') + '</div>' : '') +
    '<p class="tx-acts">' + (cmp.length < 3 ? '<button type="button" class="btn" data-tx="save">Save as option ' + 'ABC'[cmp.length] + '</button>' : '') + (cmp.length ? ' <button type="button" class="btn alt" data-tx="clear">Clear options</button>' : '') + '</p></div>';
  if (r.tips && r.tips.length) h += '<div class="tx-card tx-tips"><h3>Make the number smaller</h3><ul>' + r.tips.map(t => '<li>' + t + '</li>').join('') + '</ul></div>';
  h += '<p class="tx-acts"><button type="button" class="btn" data-tx="link">Copy a link to this answer</button> <button type="button" class="btn" data-tx="csv">Download (CSV)</button> <button type="button" class="btn" data-tx="print">Print or save as PDF</button></p>';
  box.innerHTML = h; box._v = v; box._r = r;
}
function txInputs() { return cur.i.map(x => { const el = $('i-' + x.id); return [x.label, x.opts ? el.options[el.selectedIndex].text : el.value + (x.unit ? ' ' + x.unit : '')]; }); }
function txClick(e) {
  const b = e.target.closest('[data-tx]'); if (!b) return; const box = $('tx'), r = box._r, k = '_c_' + cur.id;
  if (b.dataset.tx === 'save') { const c = saved[k] || []; c.push({big: r.big, rows: r.rows, inp: txInputs().map(x => x[0] + ' ' + x[1]).join(', ')}); saved[k] = c.slice(0, 3); store(); calc(); }
  if (b.dataset.tx === 'clear') { delete saved[k]; store(); calc(); }
  if (b.dataset.tx === 'print') { document.documentElement.classList.add('ptool'); const w = $('tool'); w.classList.add('printme'); window.print(); setTimeout(() => { document.documentElement.classList.remove('ptool'); w.classList.remove('printme'); }, 800); }
  if (b.dataset.tx === 'csv') { const rows = [['Input', 'Value']].concat(txInputs(), [['', ''], ['Result', r.big]], r.rows), t = rows.map(x => x.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + t], {type: 'text/csv'})); a.download = cur.id + '-result.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  if (b.dataset.tx === 'link') { const q = cur.i.map(x => x.id + '=' + encodeURIComponent($('i-' + x.id).value)).join('&'), u = location.href.split(/[?#]/)[0] + '?' + q; const done = () => { b.textContent = 'Link copied'; setTimeout(() => { b.textContent = 'Copy a link to this answer'; }, 1800); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, () => prompt('Copy this link', u)); else prompt('Copy this link', u); }
}

const single = document.body.dataset.tool;
const PROT = {goal: 1, budget: 1, unitp: 1};
if (single && PROT[single]) {
  /* drawn by the pro tools block at the end of this file */
} else if (single) {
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
  $('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { openTool(b.dataset.t, true); try { $('tool').scrollIntoView({behavior: 'smooth', block: 'start'}); } catch (x) {} } });
  $('q').addEventListener('input', listTools);
  const route = () => { const h = location.hash.slice(1); if (cats.some(c => c.id === h)) { cat = h; $('q').value = ''; cur = null; } listTools(); };
  window.addEventListener('hashchange', route);
  route();
  try { const tq = new URLSearchParams(location.search).get('t'), tt = tq && tools.find(t => t.id === tq); if (tt) { cat = tt.cat; listTools(); openTool(tq, true); } } catch (e) {}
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
 return'<div class="shop"><div class="sh">'+(grp[0].g==='Tradies and services'?'Where to find':'Where to buy')+' "'+esc(q)+'"</div>'+grp.slice(0,2).map(g=>'<div class="sg"><span class="k">'+esc(g.g)+'</span>'+g.s.slice(0,5).map(([n,fn])=>'<a class="sl" href="'+esc(fn(q))+'" target="_blank" rel="'+(/^(Amazon|eBay) /.test(n)?'sponsored nofollow noopener':'nofollow noopener')+'">'+esc(n)+' ↗</a>').join('')+'</div>').join('')+(grp.some(g=>g.g==='Online marketplaces')?'<div class="sg"><span class="k">Note</span>We may earn a small commission from Amazon and eBay links. As an Amazon Associate, LittleGumTree earns from qualifying purchases.</div>':'')+
  (grp[0].g==='Tradies and services'?'<a class="shopall" href="hiring-a-tradie-nsw-licences.html">Who to call, licences and quotes →</a>':'<a class="shopall" href="deals.html?q='+enc+'">All stores and Google Shopping prices →</a>')+'</div>';};
const SK='ea_saved';const getS=()=>{try{return JSON.parse(localStorage.getItem(SK)||'[]')}catch(e){return[]}};const setS=v=>{try{localStorage.setItem(SK,JSON.stringify(v))}catch(e){}};
const here=location.pathname.split('/').pop()||'index.html';const ttl=(document.querySelector('h1')||{}).textContent||document.title;
document.querySelectorAll('[data-save]').forEach(btn=>{const paint=()=>{const on=getS().some(x=>x.u===here);btn.textContent=on?'Saved':'Save';btn.setAttribute('aria-pressed',on)};paint();btn.addEventListener('click',()=>{let s=getS();s=s.some(x=>x.u===here)?s.filter(x=>x.u!==here):[{u:here,t:ttl}].concat(s).slice(0,30);setS(s);paint();});});
document.querySelectorAll('[data-share]').forEach(btn=>btn.addEventListener('click',async()=>{const url=location.href.split('#')[0];try{if(navigator.share){await navigator.share({title:ttl,url});return;}}catch(e){if(e&&e.name==='AbortError')return;}try{await navigator.clipboard.writeText(url);btn.textContent='Link copied';}catch(e){btn.textContent='Copy the address bar to share';}if(btn.parentNode.querySelector('.sharerow'))return;const u=encodeURIComponent(url),t=encodeURIComponent(ttl),row=document.createElement('div');row.className='sharerow';[['WhatsApp','https://wa.me/?text='+t+'%20'+u],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+u],['X','https://twitter.com/intent/tweet?url='+u+'&text='+t],['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+u],['Telegram','https://t.me/share/url?url='+u+'&text='+t],['Email','mailto:?subject='+t+'&body='+u]].forEach(function(x){const a=document.createElement('a');a.textContent=x[0];a.href=x[1];if(x[0]!=='Email'){a.target='_blank';a.rel='noopener';}row.appendChild(a);});btn.parentNode.appendChild(row);}));
const sv=document.getElementById('saved');if(sv){const s=getS();if(s.length){const e2=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));sv.innerHTML='<h2>Your saved pages</h2><div class="cards">'+s.map(x=>'<a href="'+e2(x.u)+'">'+e2(x.t)+'</a>').join('')+'</div>';}else{sv.innerHTML='<p class="mut" style="margin-top:10px">Tip: tap ☆ Save on any guide or calculator and it will appear here.</p>';}}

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
    var b = el('button', 'aibtn', 'Listen'); b.type = 'button';
    var tts = null, speaking = false;
    cuse('tts').then(function(t){ tts = t; });
    function chunks(s){ var out = [], cur = ''; s.split(/(?<=[.!?])\s+/).forEach(function(x){ if ((cur + ' ' + x).length > 1800) { out.push(cur); cur = x; } else cur = cur ? cur + ' ' + x : x; }); if (cur) out.push(cur); return out; }
    function stop(){ speaking = false; b.textContent = 'Listen'; try { if (tts) tts.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} }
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
  var SYS = 'You are the helper on LittleGumTree, a free guide to daily life in Australia for newcomers, families and visitors. ' +
    'SCOPE: help with ANYTHING a person wants to do or learn, not only Australian topics: everyday tasks, phones and computers, apps and accounts, cooking, study and homework help (explain, do not just hand over answers to graded work), writing letters and emails, jobs and CVs, home repairs, travel, health and wellbeing information, money basics, starting a business, faith and community questions. Guide step by step like a patient friend: what you need first, each step in order, what they should see, and what to do if it goes wrong. SAFETY FIRST: refuse kindly, in one or two sentences, and offer a safe or lawful alternative, for anything illegal, deceptive or harmful: weapons, explosives or dangerous chemicals, drugs, hacking or getting into accounts that are not theirs, scams, fake documents, cheating systems, stalking or tracking people, hate or harassment, adult content, or self-harm methods. For medical, legal, tax or financial questions give general information and say when to see a doctor, lawyer, tax agent or free service. For risky DIY (electrical wiring, gas, asbestos, roofs) say when a licensed tradesperson is required by law. ' +
    'Give a proper, practical solution like a knowledgeable friend. Plain English, short sentences, no long dashes. Use this structure with these exact headings:\n' +
    '## Short answer\n(1 or 2 sentences that directly answer)\n' +
    '## What to do\n(numbered steps, specific, in order. Any step that tells the person to open, visit, search or sign in to a website, page, form or app MUST contain the clickable link inside that same step, written as [Site or page name](https://full-address) and going to the exact page. Never write "link below", "see below" or "see the links" in a step.)\n' +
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
    'Do not describe this website or its content as halal unless the person asks. If someone asks whether LittleGumTree, its recipes, picks, deals, ads or listings are halal, confirm clearly: yes, everything on LittleGumTree follows halal principles (no alcohol, pork, gambling, interest-based products or buy now pay later), and food venues and deals must be halal certified. ' +
    'Keep it halal: never suggest gambling, alcohol or interest-based loans; when money or loans come up, mention halal or interest-free alternatives where they exist. ' +
    'This is general information, not legal, tax, medical or financial advice; say when a professional or free service should be asked. ' +
    'If anyone is in danger, say call 000 first. If someone mentions self-harm or crisis, give Lifeline 13 11 14 and be kind. ' +
    'SPEED AND LENGTH: people are on a phone and waiting, so be quick to read. Put the Short answer first in one or two sentences. Keep the whole answer to about 250 to 350 words unless the person asks for more detail or a full letter or script. Leave out any heading that has nothing useful under it. Do not repeat the question or the same fact twice. ' +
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
      return fetch('/.netlify/functions/ask', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({messages: msgs, context: ctx, where: ((window.EA_me && window.EA_me().age === 'u13') ? '' : whereVal()), age: (window.EA_me ? (window.EA_me().age || '') : '')})})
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
      [['More detail', 'Give me the full detailed version of that answer: every step, what I will see on each screen, costs, how long it takes, and what to do if something goes wrong.'],
       ['What do I need first?', 'What documents, details and accounts do I need before I start? Give me a short checklist.'],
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
        var p = el('p', 'airep', 'This sends your question (not your name or the answer) to LittleGumTree so a person can check it. ');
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
      // every step that sends you to a website carries its own link: if the answer put the link lower down, bring it into the step
      var pool = Array.prototype.filter.call(box.querySelectorAll('a[href^="http"]'), function(a){ return !ol.contains(a) && !/google\.com\/search/.test(a.href); });
      function words(s){ return (String(s).toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter(function(w){ return !/^(the|and|for|you|your|with|page|link|below|official|open|website|site|www|com|gov|org|https?|this|that|from|check|see|html?)$/.test(w); }); }
      items.forEach(function(li){
        var below = /\((?:see )?(?:the )?links? below\)|links? below|see below/i.test(li.textContent);
        if (li.querySelector('a[href]')) return;
        if (!below && !/\b(open|go to|visit|sign in|log in|search|website|page|online|apply|download|app)\b/i.test(li.textContent)) return;
        var lw = words(li.textContent), best = null, bs = 0;
        pool.forEach(function(a){ var aw = words(a.textContent + ' ' + a.hostname.replace(/\./g, ' ')), sc = 0; lw.forEach(function(w){ if (aw.indexOf(w) > -1) sc++; }); if (sc > bs) { bs = sc; best = a; } });
        if (!best && below && pool.length) best = pool[0];
        if (!best || (!below && bs < 2)) return;
        Array.prototype.forEach.call(li.childNodes, function(n){ if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/\s*\((?:see )?(?:the )?links? below\)/i, ''); });
        var go = el('a', 'aisteplink', 'Open: ' + best.textContent.trim().slice(0, 70)); go.href = best.href; go.target = '_blank'; go.rel = 'noopener';
        li.appendChild(go);
      });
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
      // something useful on screen at once: the best matching LittleGumTree page, while the full answer is being written
      var fast = null, tick = null, t0 = Date.now();
      function stopWait(){ if (tick) { clearInterval(tick); tick = null; } if (fast && fast.parentNode) fast.parentNode.removeChild(fast); fast = null; }
      try {
        var fg = hits.filter(function(it){ return it.x && it.x.length > 60 && !/^faq questions/.test(it.x); })[0];
        if (fg) {
          fast = el('div', 'aifast'); fast.appendChild(el('span', 'aifast-k', 'Closest LittleGumTree guide, while your full answer is written'));
          fast.appendChild(el('b', '', fg.t));
          var fb = String(fg.x); if (fg.k === 'Q&A' && fb.indexOf(fg.t) === 0) fb = fb.slice(fg.t.length).trim();
          fast.appendChild(el('p', '', ((fb.match(/[^.!?]+[.!?]+/g) || [fb]).slice(0, 3).join(' ')).trim()));
          var fa = el('a', 'aiqgo', 'Open this page'); fa.href = fg.u; fast.appendChild(fa);
          turn.insertBefore(fast, ans);
        }
      } catch (e) {}

      try { var ql = quickLinks(text, whereVal()); if (ql.length) { var qb = el('div', 'aiquick'); qb.appendChild(el('h3', '', 'Open the live results now')); var qr = el('div', 'aiquick-row'); ql.forEach(function(x){ var a = el('a', 'aiquick-a', x[0]); a.href = x[1]; a.target = '_blank'; a.rel = 'nofollow noopener'; qr.appendChild(a); }); qb.appendChild(qr); qb.appendChild(el('p', 'mut', 'These open the current listings on each site. LittleGumTree does not copy their ads.')); turn.insertBefore(qb, ans); } } catch (e) {}
      var ctx = hits.map(function(it, i){ return '[' + (i + 1) + '] ' + it.t + ' (' + it.u + ')\n' + it.d + '\n' + String(it.x || '').slice(0, 700); }).join('\n\n');
      var msgs = history.concat([{role: 'user', content: text}]);
      var extra = el('div', 'aisrc');
      if (hits.length) { extra.appendChild(el('h3', '', 'Pages on this site')); var ol = el('ul'); hits.forEach(function(it){ var li = el('li'); var a = el('a', '', it.t); a.href = it.u; li.appendChild(a); ol.appendChild(li); }); extra.appendChild(ol); }
      var other = el('details', 'aimore'); other.appendChild(el('summary', '', 'Ask another AI instead')); other.appendChild(linkRow(text + ' (I live in Australia; please give options and official .gov.au links)')); extra.appendChild(other);
      turn.appendChild(extra);
      function done(t, src, searched, qs){ ans.classList.remove('aiwait'); stopWait(); renderAnswer(ans, t); try { stepify(ans, text); } catch (e) {} try { helperTools(ans, extra, text); } catch (e) {} if (src && src.length) { var sb = el('div', 'aiweb'); sb.appendChild(el('h3', '', 'Sources from a live web search')); var ul = el('ul'); src.forEach(function(s){ if (!/^https:\/\//.test(s.url)) return; var li = el('li'); var a = el('a', '', s.title || s.url); a.href = s.url; a.target = '_blank'; a.rel = 'nofollow noopener'; li.appendChild(a); li.appendChild(el('span', 'mut', ' ' + (s.site || s.url.replace(/^https:\/\/(www\.)?/, '').split('/')[0]))); ul.appendChild(li); }); sb.appendChild(ul); if (qs && qs.length) { var qp = el('p', 'mut', 'Searched Google for: '); qs.forEach(function(x, i){ var qa = el('a', '', x); qa.href = 'https://www.google.com/search?q=' + encodeURIComponent(x); qa.target = '_blank'; qa.rel = 'nofollow noopener'; if (i) qp.appendChild(document.createTextNode(', ')); qp.appendChild(qa); }); sb.appendChild(qp); } sb.appendChild(el('p', 'mut', 'Prices from the web can change. Confirm on the provider\'s own website before you buy.')); ans.appendChild(sb); } addLive(); history = msgs.concat([{role: 'assistant', content: t}]).slice(-8); q.placeholder = 'Ask a follow-up question'; }
      function addLive(){ try { if (window.EA_live && !ans.querySelector('.lvask')) { var lk = el('div', 'aiweb lvask'); ans.appendChild(lk); window.EA_live.render(lk, text, {mode: 'links', noAsk: true}); } } catch (e) {} }
      function srv(j){ done(j.text, j.sources, j.searched, j.queries); }
      function fail(){
        ans.classList.remove('aiwait'); stopWait();
        ans.textContent = ''; setTimeout(addLive, 0);
        var good = hits.filter(function(it){ return it.x && it.x.length > 60 && !/^faq questions/.test(it.x); }).slice(0, 3);
        if (good.length) {
          ans.appendChild(el('p', 'aioff aiqtitle', 'Quick answer from LittleGumTree'));
          good.forEach(function(it, i){
            var c = el('div', 'aiqa' + (i === 0 ? ' top' : ''));
            c.appendChild(el('b', '', it.t));
            var body = String(it.x); if (it.k === 'Q&A' && body.indexOf(it.t) === 0) body = body.slice(it.t.length).trim();
            var sents = body.match(/[^.!?]+[.!?]+/g) || [body];
            c.appendChild(el('p', '', sents.slice(0, i === 0 ? 4 : 2).join(' ').trim()));
            var a = el('a', 'aiqgo', it.k === 'Q&A' ? 'See the full answer and official source' : (/calculator/i.test(it.u) ? 'Open the calculator' : 'Read the full guide')); a.href = it.u; c.appendChild(a);
            ans.appendChild(c);
          });
          ans.appendChild(el('p', 'mut', 'These answers come from LittleGumTree pages, checked against official sources. Always confirm with the official website before you act. Want a longer answer written just for you? Ask a free AI with one tap:'));
        } else {
          ans.appendChild(el('p', 'aioff', 'We could not find a matching answer on LittleGumTree. Try other words, or ask a free AI with one tap:'));
        }
        ans.appendChild(linkRow(text + ' (I live in Australia; please give a step-by-step solution, options and alternatives, and official .gov.au links)'));
      }
      var wv = whereVal(); var prompt = SYS + (wv ? '\n\nThe person says they are in or near: ' + wv + '.' : '') + '\n\nSITE PAGES (link them as [title](page.html) when useful):\n' + (ctx || 'none matched') + '\n\nCONVERSATION:\n' + msgs.map(function(m){ return (m.role === 'user' ? 'Person: ' : 'Helper: ') + m.content; }).join('\n\n') + '\n\nWrite the helper’s next answer.';
      ans.textContent = serverOK ? 'Writing your answer from LittleGumTree and official sources…' : 'Finding your answer on LittleGumTree…';
      if (serverOK || sample) { ans.classList.add('aiwait'); tick = setInterval(function(){ var n = Math.round((Date.now() - t0) / 1000); if (!ans.classList.contains('aiwait')) { clearInterval(tick); tick = null; return; } ans.textContent = (n < 8 ? 'Writing your answer from LittleGumTree and official sources… ' : n < 20 ? 'Checking official sources so the answer is right… ' : 'Nearly there. Long answers take a little longer… ') + n + ' s'; }, 1000); }
      if (!serverOK && !sample) { fail(); }
      else if (serverOK && /^https?:/.test(location.protocol) && !sample) { viaServer(msgs, ctx).then(srv, fail); }
      else if (sample) {
        if (ctl) try { ctl.abort(); } catch (e) {}
        ctl = new AbortController();
        sample(prompt, {signal: ctl.signal, cache: false, onText: function(p){ if (tick) { clearInterval(tick); tick = null; } ans.classList.remove('aiwait'); renderAnswer(ans, p.text); }})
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
      var r = el('button', 'rdbtn', 'Read aloud'); r.type = 'button'; var speaking = false;
      r.addEventListener('click', function(){
        var ss = window.speechSynthesis; if (speaking) { ss.cancel(); speaking = false; r.textContent = 'Read aloud'; return; }
        var m = document.querySelector('main'); if (!m) return;
        var parts = [].map.call(m.querySelectorAll('h1,h2,h3,p,li'), function(n){ return n.closest('.sharebar,.bnav,.pageqa,nav') ? '' : n.textContent.trim(); }).filter(Boolean).join('. ').slice(0, 6000);
        var chunks = parts.match(/[^.!?]{1,220}[.!?]?/g) || []; ss.cancel(); speaking = true; r.textContent = '⏹ Stop reading';
        chunks.forEach(function(c, i){ var u = new SpeechSynthesisUtterance(c); if (window.EA_voice) EA_voice.apply(u, 'en-AU'); else { u.lang = 'en-AU'; u.rate = 0.95; } if (i === chunks.length - 1) u.onend = function(){ speaking = false; r.textContent = 'Read aloud'; }; ss.speak(u); });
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
var u=location.href.split('#')[0],h=document.querySelector('h1'),t=(h?h.textContent.trim()+' | ':'')+'LittleGumTree',U=encodeURIComponent(u),T=encodeURIComponent(t);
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
'beaches-sightseeing-australia.html':['tour','Places to visit in {F}','The best places in {F} on a map, with when to go and how to get around.'],
'hiring-a-tradie-nsw-licences.html':['hide'],'nsw-first-home-buyer-stamp-duty.html':['hide'],'flood-storm-safety-nsw-ses.html':['hide']};
main.querySelectorAll('a[href]').forEach(function(a){var raw=a.dataset.oh||a.getAttribute('href')||'',key=raw.replace(/^\//,'').replace(/^([a-z0-9-]+)$/,'$1.html'),m=M[key];if(!m||a.closest('.bnav,.foot,.gsr,.crumb'))return;if(!a.dataset.oh&&!a.querySelector('h2,h3,b')&&!a.closest('li'))return;
 var box=a.closest('article,li')||a;if(!a.dataset.oh){a.dataset.oh=raw;a.dataset.oi=a.innerHTML;}
 a.innerHTML=a.dataset.oi;a.setAttribute('href',raw);box.hidden=false;if(!s||s==='nsw'||!F[s])return;
 if(m[0]==='hide'){box.hidden=true;return;}
 var t=function(x){return x.replace(/\{F\}/g,F[s]).replace(/\{AB\}/g,AB[s])};
 if(m[0]==='tour'){a.setAttribute('href','tour-australia-guide.html#tour-'+s);}else if(m[0]!=='all'){var an=m[0]==='hol'?(A.hol[s]||'public-holidays-2027'):m[0]==='drv'?'driving-overseas-licence':A[m[0]][s];a.setAttribute('href',G[s]+'#'+an);}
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
   another state sees that state's section, taken from its LittleGumTree state guide, near the top of the page. */
window.EA_stateInfo=function(s){
  var main=document.querySelector('main');if(!main)return;
  var old=document.getElementById('stinfo');if(old)old.remove();
  (function(){var h=main.querySelector('h1');if(h&&h.dataset.nsw){h.textContent=h.dataset.nsw;delete h.dataset.nsw;}var l=document.getElementById('nswlabel');if(l)l.remove();})();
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
    if(/(^|-)nsw(-|$)/.test(path)){var h1=main.querySelector('h1');if(h1&&!h1.dataset.nsw&&/\bNSW\b/.test(h1.textContent)){h1.dataset.nsw=h1.textContent;h1.textContent=h1.textContent.replace(/\bNSW\b/g,F[s].replace(/^the /,''));}
      box.classList.add('stinfo-lead');var anc=main.querySelector('.gp-tabs')||main.querySelector('article h2');if(anc&&!document.getElementById('nswlabel')){var lb=document.createElement('p');lb.id='nswlabel';lb.className='nswlabel';lb.textContent='The sections below were written for New South Wales. For '+F[s]+', use the '+F[s]+' box above and the official '+F[s]+' links. Rules differ between states.';anc.parentNode.insertBefore(lb,anc);}
      try{box.scrollIntoView({block:'nearest'});}catch(e){}}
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
function homeCard(s){var main=/(^|\/)(index\.html)?$/.test(location.pathname)?document.querySelector('main'):null;if(!main)return;var hc=document.getElementById('sthome');var G={nsw:'living-in-nsw-guide.html',vic:'living-in-victoria-guide.html',qld:'living-in-queensland-guide.html',wa:'living-in-western-australia-guide.html',sa:'living-in-south-australia-guide.html',tas:'living-in-tasmania-guide.html',act:'living-in-the-act-guide.html',nt:'living-in-northern-territory-guide.html'},F={nsw:'New South Wales',vic:'Victoria',qld:'Queensland',wa:'Western Australia',sa:'South Australia',tas:'Tasmania',act:'the ACT',nt:'the Northern Territory'};if(!hc){hc=document.createElement('section');hc.id='sthome';hc.className='sthome';var o='<option value="">All of Australia</option>';Object.keys(N).forEach(function(k){o+='<option value="'+k+'">'+N[k]+'</option>'});hc.innerHTML='<a class="sthl"></a><label class="sthsel">Your state <select class="stsel" aria-label="Your state or territory">'+o+'</select></label>';var sf=main.querySelector('form');var at=sf;while(at&&at.parentNode&&at.parentNode!==main&&at.parentNode.id!=='v-home')at=at.parentNode;var hpq=main.querySelectorAll('.hpop');if(hpq.length)at=hpq[hpq.length-1];if(at&&at.parentNode)at.parentNode.insertBefore(hc,at.nextSibling);else main.insertBefore(hc,main.firstChild)}var l=hc.querySelector('.sthl');if(N[s]){l.hidden=false;l.href=G[s];l.innerHTML='<b>Living in '+F[s]+'</b><span>Rules, rebates, transport and official links for your state.</span>'}else{l.hidden=true}var Q=hc.querySelector('.sthq');if(!Q){Q=document.createElement('nav');Q.className='sthq';Q.setAttribute('aria-label','Your state at a glance');hc.appendChild(Q)}if(N[s]){var NS={rent:'renting-in-nsw-rules.html',drv:'nsw-driver-licence-overseas-conversion.html',road:'nsw-roads-traffic-tolls-cameras.html',bill:'energy-bills-rebates-nsw.html',hol:'nsw-public-holidays-2027.html',school:'nsw-school-enrolment.html',help:'your-state.html'};var AN={rent:{vic:'renting-in-victoria',qld:'renting-in-queensland',wa:'renting-in-wa',sa:'renting-in-sa',tas:'renting-in-tasmania',act:'renting-in-the-act',nt:'renting-in-the-nt'},road:{vic:'tolls-and-public-transport',qld:'public-transport-and-tolls',wa:'public-transport',sa:'public-transport-in-adelaide',tas:'public-transport',act:'buses-and-light-rail',nt:'buses'},bill:{vic:'help-with-energy-bills',qld:'help-with-energy-bills',wa:'help-with-energy-bills',sa:'help-with-bills',tas:'help-with-power-bills',act:'help-with-power-bills',nt:'help-with-bills-nt-concession-scheme'}};var L=[['rent','Renting'],['drv','Driving licence'],['road','Getting around'],['bill','Help with bills'],['hol','Public holidays'],['school','Schools'],['help','Who to contact']];Q.innerHTML=L.map(function(x){var k=x[0],u;if(s==='nsw')u=NS[k];else{var an=k==='drv'?'driving-overseas-licence':k==='hol'?(s==='vic'?'public-holidays-2027-confirmed-so-far':'public-holidays-2027'):k==='school'?(s==='sa'?'starting-school':'schools'):k==='help'?'more-help':AN[k][s];u=G[s]+'#'+an}return'<a href="'+u+'">'+x[1]+'</a>'}).join('');Q.hidden=false}else{Q.hidden=true}if(window.EA_bestOf)EA_bestOf(hc,N[s]?s:'');hc.querySelector('.stsel').value=N[s]?s:''}var _ap=apply;apply=function(s){_ap(s);homeCard(N[s]?s:'')};window.addEventListener('storage',function(ev){if(ev.key===K)apply(g())});apply(g());})();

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
  var btn = el('button', 'langbtn', ''); var lbl = el('span', 'lbl', ' Language'); btn.appendChild(lbl); btn.setAttribute('aria-label', 'Language'); btn.id = 'langbtn'; btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'langpanel');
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
    { h: 'Work and business', l: [['minimum-wage-australia-2026.html', 'Minimum wage 2026'], ['national-employment-standards-leave.html', 'Your work rights and leave'], ['superannuation-guarantee-payday-super.html', 'Super and Payday Super'], ['nsw-public-holidays-2027.html', 'NSW public holidays 2027'], ['start-a-small-business-abn-gst.html', 'Start a small business (ABN, GST)'], ['buy-an-existing-business-australia.html', 'Buy an existing business'], ['sell-a-small-business-australia.html', 'Sell a small business'], ['online-side-business-accounts-australia.html', 'Start an online side business'], ['industries.html', 'Industries A to Z'], ['jobs-work-directory-australia.html', 'Jobs and work directory']] },
    { h: 'Banking and spending', l: [['money-saving-plan.html', 'Money saving plan'], ['banking-payments-australia.html', 'Banking, PayID and card fees'], ['buy-now-pay-later-afterpay-zip.html', 'Buy now pay later'], ['deals-savings-rebates-australia.html', 'Deals, savings and rebates'], ['consumer-rights-refunds-australia.html', 'Refunds and consumer rights'], ['insurance-australia-types-explained.html', 'Insurance explained'], ['banks-money-directory-australia.html', 'Banks and money directory'], ['insurance-directory-australia.html', 'Insurance directory']] },
    { h: 'Government help', l: [['centrelink-mygov-getting-started.html', 'Centrelink and myGov'], ['government-services-directory-australia.html', 'Government services directory']] }
  ]},
  { id: 'home', label: 'Home and living', intro: 'Renting, buying, bills, shopping and your state.', icon: 'home', groups: [
    { h: 'Renting and buying', l: [['renting-in-nsw-rules.html', 'Renting in NSW: your rights'], ['renting-in-australia-find-apply.html', 'Find and apply for a rental'], ['nsw-first-home-buyer-stamp-duty.html', 'First home buyers (NSW)'], ['housing-directory-australia.html', 'Housing directory']] },
    { h: 'Bills and repairs', l: [['energy-bills-rebates-nsw.html', 'Energy bills and rebates'], ['energy-water-directory-australia.html', 'Energy and water directory'], ['phone-internet-directory-australia.html', 'Phone and internet directory'], ['hiring-a-tradie-nsw-licences.html', 'Hiring a tradie'], ['australian-standards-building-code-explained.html', 'Building rules explained']] },
    { h: 'Shopping', l: [['groceries-shopping-australia.html', 'Groceries and shopping'], ['buying-selling-marketplaces-australia.html', 'Buying and selling second-hand'], ['delivery-options-australia.html', 'Delivery options'], ['deals.html', 'Compare prices'], ['shopping-directory-australia.html', 'Shopping directory'], ['stores-services-directory-australia.html', 'Stores and services A to Z'], ['partners.html', 'Our partners']] },
    { h: 'Your state', l: [['your-state.html', 'Official links for every state'], ['living-in-nsw-guide.html', 'New South Wales'], ['living-in-victoria-guide.html', 'Victoria'], ['living-in-queensland-guide.html', 'Queensland'], ['living-in-western-australia-guide.html', 'Western Australia'], ['living-in-south-australia-guide.html', 'South Australia'], ['living-in-tasmania-guide.html', 'Tasmania'], ['living-in-the-act-guide.html', 'ACT'], ['living-in-northern-territory-guide.html', 'Northern Territory']] },
    { h: 'Faith and community', l: [['community-faith-directory-australia.html', 'Places of worship and groups'], ['aboriginal-torres-strait-islander-peoples.html', 'Aboriginal and Torres Strait Islander peoples'], ['halal-food-australia.html', 'Halal food'], ['islamic-finance-australia.html', 'Islamic finance'], ['ramadan-eid-australia.html', 'Ramadan and Eid'], ['zakat-calculator-australia.html', 'Zakat calculator']] },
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
    { h: 'Money calculators', l: [['calculators.html', 'All calculators in one place'], ['calculators.html#eng', 'Engineering calculators: electrical, mechanical, civil, IT'], ['calculators.html#trade', 'Tradie calculators: quotes, rates, GST, materials'], ['calculators.html#study', 'Student tools: marks, WAM, study planner'], ['free-work-tools-templates.html', 'Free downloads: quality, engineering, tradie and student templates'], ['iso-certification-toolkit.html', 'ISO certification toolkit: readiness checks and quality tools'], ['income-tax-calculator-australia.html', 'Income tax'], ['monthly-budget-calculator.html', 'Monthly budget'], ['money-saving-plan.html', 'Money saving plan'], ['savings-goal-calculator.html', 'Savings goal'], ['unit-price-comparison-calculator.html', 'Which pack is cheaper?'], ['days-between-dates-calculator.html', 'Days between dates'], ['unit-converter.html', 'Unit converter']] },
    { h: 'Home and energy calculators', l: [['electricity-bill-checker.html', 'Electricity bill checker'], ['appliance-running-cost-calculator.html', 'Appliance running cost'], ['solar-system-size-calculator.html', 'Solar system size'], ['solar-payback-calculator.html', 'Solar payback'], ['home-battery-size-calculator.html', 'Home battery size'], ['air-conditioner-size-calculator.html', 'Air conditioner size'], ['hot-water-running-cost-calculator.html', 'Hot water running cost'], ['hot-water-tank-size-calculator.html', 'Hot water tank size'], ['pool-pump-running-cost-calculator.html', 'Pool pump cost'], ['room-ventilation-calculator.html', 'Room ventilation'], ['water-pipe-velocity-calculator.html', 'Water pipe velocity'], ['rainwater-tank-calculator.html', 'Rainwater tank']] },
    { h: 'Car and DIY calculators', l: [['trip-fuel-cost-calculator.html', 'Trip fuel cost'], ['ev-vs-petrol-cost-calculator.html', 'EV vs petrol'], ['ev-charging-time-cost-calculator.html', 'EV charging'], ['towing-capacity-calculator.html', 'Towing capacity'], ['tyre-size-speedo-error-calculator.html', 'Tyre size and speedo'], ['concrete-calculator.html', 'Concrete'], ['paint-calculator.html', 'Paint'], ['tile-calculator.html', 'Tiles'], ['roof-area-calculator.html', 'Roof area']] },
    { h: 'Ask and AI help', l: [['ask.html', 'Ask a question'], ['ask.html#ai-tools', 'AI tools: Claude, ChatGPT and more']] },
    { h: 'Plan and find', l: [['near-me.html', 'Near me'], ['letter-writer.html', 'Letter writer'], ['printables.html', 'Printables'], ['find.html', 'Find it everywhere'], ['checklists.html', 'Checklists'], ['step-by-step.html', 'Step by step'], ['reminders.html', 'My reminders'], ['calendar.html', 'Calendar'], ['my.html', 'My Australia dashboard']] },
    { h: 'Browse and connect', l: [['everything.html', 'Everything A to Z'], ['directories.html', 'All directories'], ['questions-and-answers.html', 'Questions and answers'], ['community.html', 'Community'], ['market.html', 'Buy and sell'], ['news.html', 'News and social media'], ['sport.html', 'Sport and team maker'], ['games.html', 'Games']] }
  ]}
];
;/* menu: every page */(function(){var A={"money": [{"h": "Send money, parcels and phone plans", "l": [["send-money-overseas.html", "Send money overseas"], ["send-parcel-overseas-from-australia.html", "Send a parcel overseas"], ["mobile-plans-compare.html", "Find a better mobile plan"], ["subscriptions-home-help-services-australia.html", "Subscriptions and home help services"], ["receipts-cashback.html", "Snap your receipts: spending, returns, warranties"], ["save.html", "LittleGumTree Save"], ["rewards.html", "Member offers"]]}, {"h": "Shopping guides and gift ideas", "l": [["shop-online-amazon-ebay.html", "Shop online: Amazon and eBay"], ["halal-picks.html", "Useful picks"], ["eat-for-less-halal-deals.html", "Eat out for less: food deals near you"], ["boxing-day-sales-australia-2026.html", "Boxing Day sales 2026"], ["back-to-school-shopping-list.html", "Back to school shopping list"], ["summer-essentials-australia.html", "Summer essentials"], ["gifts-kids-under-30.html", "Kids gifts under $30"], ["gifts-parents-grandparents.html", "Gifts for parents and grandparents"], ["gifts-for-her-and-him.html", "Gift ideas for her and for him"], ["tech-gifts-under-100.html", "Tech gifts under $100"]]}, {"h": "Tradies and work tools", "l": [["tradie-finder-australia.html", "Find a tradie near you"], ["tools-for-your-job.html", "Tools for your job"]]}], "home": [{"h": "Settling in and everyday life", "l": [["new-to-australia.html", "New to Australia: your first 90 days"], ["living.html", "Living in Australia"], ["life-moments.html", "Life moments: step by step"], ["what-help-can-i-get.html", "What help could I get?"], ["legal-hub-australia.html", "Everyday law in Australia"], ["migration-agents-immigration-lawyers-australia.html", "Migration agents and immigration lawyers"], ["stay-a-month-airbnb-furnished.html", "Staying for a month"], ["pets-australia.html", "Pets: find a pet, vets, food and care"], ["cooking.html", "Cooking from around the world"]]}, {"h": "More faith and community", "l": [["hajj-guide-australia.html", "Hajj guide for pilgrims from Australia"], ["islamic-schools-colleges-australia.html", "Islamic schools and colleges"], ["matrimonial-sites-getting-married-australia.html", "Getting married in Australia"], ["posters.html", "Posters for mosques, shops and community groups"], ["community-rules.html", "Community rules"]]}], "health": [{"h": "Study and English tests", "l": [["study-directory-australia.html", "Australia study directory"], ["study-who-offers-what.html", "Who offers what: courses, careers, universities"], ["study-tafe-schools.html", "TAFE, apprenticeships and schools in every state"], ["study-scholarships-australia.html", "Scholarships and money for study"], ["study-subjects-by-year.html", "What children learn, year by year"], ["study-senior-subjects-by-state.html", "Years 11 and 12 subjects in every state"], ["english-tests-australia-pte-ielts.html", "English tests: PTE, IELTS and others"], ["pte-academic-preparation-guide.html", "PTE Academic preparation guide"], ["ielts-preparation-guide.html", "IELTS preparation guide"], ["maths-helper.html", "Maths helper"]]}, {"h": "Kids activities", "l": [["kids-daily-challenge.html", "Kids daily challenge"], ["tap-and-listen.html", "Tap and listen"], ["screen-free-activities-for-kids.html", "Screen-free activities for kids"], ["road-trip-games-for-kids.html", "Road trip games for kids"], ["christmas-activities-for-kids.html", "Christmas activities for kids"], ["how-to-make-a-toddler-busy-book.html", "How to make a toddler busy book"], ["potty-training-chart-tips.html", "Potty training tips and charts"]]}, {"h": "Games and quizzes", "l": [["australia-quiz.html", "Australia quiz"], ["word-search-australia.html", "Word search"], ["sudoku-online-free.html", "Sudoku"], ["game-2048.html", "2048"], ["memory-match-game.html", "Memory match"], ["maths-sprint-game.html", "Maths sprint"], ["noughts-and-crosses.html", "Noughts and crosses"]]}], "transport": [{"h": "Touring, parking and learning to drive", "l": [["tour-australia-guide.html", "Tour Australia: map and places in every state"], ["parking-rules-australia.html", "Parking: signs, rules and finding a spot"], ["melbourne-live-parking-map.html", "Melbourne live parking map"], ["driving-schools-learner-licence.html", "Driving schools and learning to drive"]]}], "safety": [{"h": "Check before you trust", "l": [["scam-checker.html", "Is this a scam? Free checker"], ["official-sources.html", "Official government sources"]]}], "tools": [{"h": "Smart helpers", "l": [["photo-helper.html", "Photo helper: understand any bill, letter or form"], ["ai-guide-australia.html", "AI made simple"], ["compare.html", "Compare anything"], ["my-day.html", "My day"], ["download-apps-social-chat-games.html", "Download apps: chat, social media and games"], ["videos.html", "Videos"], ["guides.html", "All guides"], ["whats-changed.html", "What has changed this month"], ["share-card.html", "Make a share card"], ["browser-extension.html", "LittleGumTree browser extension"], ["embed-tools.html", "Free tools for your website"]]}, {"h": "About LittleGumTree", "l": [["about.html", "About"], ["contact.html", "Contact"], ["support.html", "Support LittleGumTree"], ["get-the-app.html", "Get the app"], ["become-a-tester.html", "Help test the Android app"], ["advertise.html", "Advertise with us"], ["media-kit.html", "Media kit"], ["links.html", "LittleGumTree links"], ["editorial-policy.html", "Editorial policy and corrections"], ["accessibility.html", "Accessibility"], ["privacy.html", "Privacy policy"], ["terms.html", "Terms of use"], ["delete-my-data.html", "Delete your data"]]}]};EA_NAV.forEach(function(s){(A[s.id]||[]).forEach(function(g){s.groups.push(g);});});})();


;/* LittleGumTree: app-style shell (Nov 2026). Runs after app.js and nav.js (EA_NAV) on every page. */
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
    if (!twa && !sa && page !== 'get-the-app.html') { var ga = el('a', 'app-get', '<img src="icons/icon-192.png" alt="" width="22" height="22"><span>Get the app</span>'); ga.href = 'get-the-app.html'; ga.setAttribute('aria-label', 'Get the LittleGumTree app'); tools.insertBefore(ga, tools.firstChild); }
    tools.appendChild(ask);
    top.appendChild(tools);
    var brand = top.querySelector('.brand'); if (brand) brand.innerHTML = '<span>LittleGumTree</span>';

    // Rail
    var items = '<a href="index.html" class="' + (isHome ? 'on' : '') + '" data-v="home">' + ic('house') + '<span>Home</span></a>' +
      NAV.map(function (s) { return '<a href="index.html#' + s.id + '" data-v="' + s.id + '" class="t-' + TINT[s.id] + (here && here.sec === s ? ' on' : '') + '">' + ic(s.icon) + '<span>' + esc(SHORT[s.id] || s.label) + '</span></a>'; }).join('') +
      '<a href="deals.html" class="t-violet' + (page === 'deals.html' ? ' on' : '') + '">' + ic('tag') + '<span>Deals</span></a>' +
      '<a href="tradie-finder-australia.html" class="t-amber' + (page === 'tradie-finder-australia.html' ? ' on' : '') + '">' + ic('pin') + '<span>Tradies</span></a>' +
      '<a href="ask.html" class="ask' + (page === 'ask.html' ? ' on' : '') + '">' + ic('ask') + '<span>Ask</span></a>' +
      '<a href="emergency-numbers-australia.html" class="sos' + (page === 'emergency-numbers-australia.html' ? ' on' : '') + '">' + ic('sos') + '<span>Emergency</span></a>';
    var rail = el('nav', 'app-rail', '<a class="logo" href="index.html" aria-label="LittleGumTree home"></a>' + items);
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
      '<div class="dsrch"><input type="search" id="dsq" placeholder="Search the menu and every page" aria-label="Search the menu and every page" autocomplete="off" enterkeyhint="search"></div><ul class="dsr" hidden></ul>' + '<a class="ask" href="ask.html">' + ic('ask') + 'Ask a question</a>' + '<a class="ask dealsq" href="deals.html">' + ic('tag') + 'Deals and shopping</a>' + '<a class="ask" href="near-me.html">' + ic('pin') + 'Near me</a>' + '<a class="ask" href="tradie-finder-australia.html">' + ic('tools') + 'Find a tradie</a>' + '<a class="ask" href="tour-australia-guide.html">' + ic('pin') + 'Australia map</a>' + '<a class="ask" href="index.html#saved">' + ic('bookmark') + 'Saved pages</a>' +
      NAV.map(function (s) { return '<details' + (here && here.sec === s ? ' open' : '') + '><summary><span class="ti t-' + TINT[s.id] + '">' + ic(s.icon, 20) + '</span>' + esc(s.label) + '</summary>' +
        s.groups.map(function (g) { return '<div class="grp"><h4>' + esc(g.h) + '</h4><ul>' + g.l.map(function (x) { return '<li><a href="' + esc(x[0]) + '"' + (x[0].toLowerCase() === page ? ' aria-current="page"' : '') + '>' + esc(x[1]) + '</a></li>'; }).join('') + '</ul></div>'; }).join('') + '</details>'; }).join('') +
      '<div class="dset"></div>');
    dr.hidden = true; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-label', 'Menu');
    var shade = el('div', 'ea-shade'); shade.hidden = true;
    d.body.appendChild(shade); d.body.appendChild(dr);
    (function () {
      var q = dr.querySelector('#dsq'), out = dr.querySelector('.dsr'), IDX = null, asked = 0, seen = {}, BASE = [];
      NAV.forEach(function (s) { s.groups.forEach(function (g) { g.l.forEach(function (x) { if (!seen[x[0]]) { seen[x[0]] = 1; BASE.push({ t: x[1], u: x[0], d: s.label + ' › ' + g.h, k: '' }); } }); }); });
      function load() { if (asked) return; asked = 1; fetch('search-index.json').then(function (r) { return r.json(); }).then(function (j) { IDX = j; run(); }).catch(function () {}); }
      function run() {
        var v = q.value.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').trim(), w = v.split(/\s+/).filter(Boolean);
        dr.classList.toggle('dsearching', !!w.length); out.hidden = !w.length; if (!w.length) { out.textContent = ''; return; }
        var pool = BASE.slice(), have = {}; BASE.forEach(function (b) { have[b.u] = 1; });
        (IDX || []).forEach(function (p) { if (p.u && !have[p.u]) { have[p.u] = 1; pool.push({ t: p.t, u: p.u, d: p.d || '', k: (p.k || '') + ' ' + (p.x || '') }); } else if (p.u) { for (var i = 0; i < pool.length; i++) if (pool[i].u === p.u) { pool[i].k = (p.t || '') + ' ' + (p.d || '') + ' ' + (p.x || ''); break; } } });
        var hits = []; pool.forEach(function (p) { var T = ' ' + p.t.toLowerCase().replace(/[^a-z0-9]+/g, ' '), all = T + ' ' + (p.d + ' ' + p.k).toLowerCase().replace(/[^a-z0-9]+/g, ' '), sc = 0; for (var i = 0; i < w.length; i++) { if (all.indexOf(' ' + w[i]) < 0) return; sc += T.indexOf(' ' + w[i]) >= 0 ? 3 : 1; } if (T.indexOf(' ' + v) === 0) sc += 4; hits.push([sc, p]); });
        hits.sort(function (a, b) { return b[0] - a[0]; });
        out.innerHTML = hits.slice(0, 30).map(function (h) { return '<li><a href="' + esc(h[1].u) + '"><b>' + esc(h[1].t) + '</b><span>' + esc(String(h[1].d).slice(0, 90)) + '</span></a></li>'; }).join('') +
          '<li class="dsall"><a href="results.html?q=' + encodeURIComponent(q.value.trim()) + '">' + (hits.length ? 'See every result for' : 'Nothing in the menu. Search the whole site for') + ' "' + esc(q.value.trim()) + '"</a></li>';
      }
      q.addEventListener('focus', load); q.addEventListener('input', function () { load(); run(); });
      q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && q.value.trim()) { var a = out.querySelector('a'); if (a) location.href = a.getAttribute('href'); } });
    })();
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
      if (!s) { homeV.hidden = false; secV.hidden = true; d.title = 'LittleGumTree'; return; }
      homeV.hidden = true; secV.hidden = false;
      var total = 0; s.groups.forEach(function (g) { total += g.l.length; });
      var pic = function (t, w, h) { var id = window.EA_pic ? window.EA_pic(t) : null; return id ? '<img alt="" loading="lazy" decoding="async" width="' + w + '" height="' + h + '" src="ph/' + id + '.webp">' : ''; };
      secV.innerHTML = '<div class="sx t-' + TINT[s.id] + '"><div class="sec-head t-' + TINT[s.id] + '"><a class="up" href="index.html">' + ic('back', 18) + 'Home</a><span class="sx-ic">' + ic(s.icon, 30) + '</span><h1>' + esc(s.label) + '</h1><p>' + esc(s.intro) + '</p><p class="sx-n">' + total + ' pages in ' + s.groups.length + ' topics</p></div>' +
        '<nav class="sx-secs" aria-label="Sections">' + NAV.map(function (x) { return '<a href="#' + x.id + '" class="t-' + TINT[x.id] + (x === s ? ' on' : '') + '"' + (x === s ? ' aria-current="true"' : '') + '>' + ic(x.icon, 20) + '<span>' + esc(SHORT[x.id] || x.label) + '</span></a>'; }).join('') + '</nav>' +
        '<label class="sx-find">' + ic('search', 20) + '<input type="search" placeholder="Find in ' + esc(s.label) + '" aria-label="Find in ' + esc(s.label) + '" autocomplete="off"></label><div class="sx-hits" hidden></div>' +
        '<nav class="sx-jump" aria-label="Topics">' + s.groups.map(function (g, i) { return '<button type="button" data-g="' + i + '">' + esc(g.h) + '<small>' + g.l.length + '</small></button>'; }).join('') + '</nav>' +
        '<div class="sx-body">' + s.groups.map(function (g, i) {
          return '<section class="sx-grp" id="sx-g' + i + '"><h2>' + esc(g.h) + '<small>' + g.l.length + ' pages</small></h2><div class="c3 c3-s" role="region" aria-roledescription="carousel" aria-label="' + esc(g.h) + '"><div class="c3-stage">' + g.l.map(function (x) {
            return '<a class="c3-card" href="' + esc(x[0]) + '">' + pic(x[1] + ' ' + g.h + ' ' + x[0].replace(/[-.]/g, ' '), 480, 600) + '<span class="c3-cap"><span class="c3-k">' + esc(g.h) + '</span><b class="c3-t">' + esc(x[1]) + '</b></span></a>';
          }).join('') + '</div>' + (g.l.length > 1 ? '<button type="button" class="c3-arrow c3-prev" aria-label="Previous card"><span aria-hidden="true">&#8249;</span></button><button type="button" class="c3-arrow c3-next" aria-label="Next card"><span aria-hidden="true">&#8250;</span></button><div class="c3-dots">' + g.l.map(function (x, n) { return '<button type="button" class="c3-dot' + (n ? '' : ' on') + '" aria-label="Show card ' + (n + 1) + ' of ' + g.l.length + '"></button>'; }).join('') + '</div>' : '') + '</div><div class="sx-all">' + g.l.map(function (x, n) { return '<a href="' + esc(x[0]) + '"><i>' + (n + 1) + '</i><span>' + esc(x[1]) + '</span></a>'; }).join('') + '</div></section>';
        }).join('') + '</div></div>';
      var boot = function () { if (window.EA_c3) secV.querySelectorAll('.c3').forEach(window.EA_c3); };
      if (window.EA_c3) boot(); else d.addEventListener('ea-c3', boot, { once: true });
      secV.querySelectorAll('.sx-jump button').forEach(function (b) { b.addEventListener('click', function () { var t = d.getElementById('sx-g' + b.getAttribute('data-g')); if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' }); }); });
      var fin = secV.querySelector('.sx-find input'), hits = secV.querySelector('.sx-hits'), body = secV.querySelector('.sx-body'), jump = secV.querySelector('.sx-jump');
      fin.addEventListener('input', function () {
        var q = fin.value.trim().toLowerCase();
        if (q.length < 2) { hits.hidden = true; body.hidden = false; jump.hidden = false; return; }
        var out = ''; s.groups.forEach(function (g) { g.l.forEach(function (x) { if ((x[1] + ' ' + g.h).toLowerCase().indexOf(q) > -1) out += '<a href="' + esc(x[0]) + '"><small>' + esc(g.h) + '</small><b>' + esc(x[1]) + '</b>' + ic('chev', 18) + '</a>'; }); });
        hits.innerHTML = out || '<p class="mut">Nothing in this section matches. Try the search box at the top of the page, or Ask.</p>';
        hits.hidden = false; body.hidden = true; jump.hidden = true;
      });
      d.title = s.label + ' | LittleGumTree';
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
    var f = el('footer', 'ea-foot', '<div class="in"><p class="ack"><b>Acknowledgement of Country.</b> LittleGumTree acknowledges the Traditional Custodians of Country throughout Australia and their continuing connection to land, waters and community. We pay our respects to Elders past and present.</p>' +
'<div class="cols"><div class="about"><img class="ft-ph" alt="" loading="lazy" decoding="async" width="1200" height="420" src="ph/1523482580672-f109ba8cb9be-l.webp"><div class="ft-tx"><h3>LittleGumTree</h3><p>Free guides and tools for everyday life in Australia, with links to the official source on every page.</p></div></div>' +
      '<nav aria-label="Live"><h3>Live</h3><ul><li><a href="living.html">Living in Australia</a></li><li><a href="renting-in-australia-find-apply.html">Renting</a></li><li><a href="medicare-australia-guide.html">Medicare and GPs</a></li><li><a href="emergency-numbers-australia.html">Emergency numbers</a></li><li><a href="your-state.html">Your state</a></li><li><a href="calendar.html">Calendar</a></li></ul></nav>' +
      '<nav aria-label="Save"><h3>Save</h3><ul><li><a href="save.html">Save money</a></li><li><a href="money-saving-plan.html">Money-saving plan</a></li><li><a href="monthly-budget-calculator.html">Monthly budget</a></li><li><a href="electricity-bill-checker.html">Power bill checker</a></li><li><a href="what-help-can-i-get.html">Payments and rebates</a></li></ul></nav>' +
      '<nav aria-label="Work"><h3>Work</h3><ul><li><a href="jobs-work-directory-australia.html">Jobs and work</a></li><li><a href="income-tax-calculator-australia.html">Income tax</a></li><li><a href="national-employment-standards-leave.html">Work rights</a></li><li><a href="education.html">Study and TAFE</a></li><li><a href="start-a-small-business-abn-gst.html">Start a business</a></li></ul></nav>' +
      '<nav aria-label="Shop"><h3>Shop</h3><ul><li><a href="deals.html">Deals</a></li><li><a href="shop-online-amazon-ebay.html">Shop online safely</a></li><li><a href="unit-price-comparison-calculator.html">Unit price checker</a></li><li><a href="stores-services-directory-australia.html">Stores and services</a></li><li><a href="market.html">Buy and sell</a></li></ul></nav>' +
      '<nav aria-label="Explore"><h3>Explore</h3><ul><li><a href="tour-australia-guide.html">Places and travel</a></li><li><a href="get-around.html">Getting around</a></li><li><a href="near-me.html">Near me</a></li><li><a href="community.html">Community</a></li><li><a href="guides.html">All guides</a></li><li><a href="everything.html">Everything A to Z</a></li></ul></nav>' +
      '</div>' +
      '<p class="legal">General information only, not legal, financial or medical advice. Rules change, so confirm with the official source before you act. LittleGumTree is independent and not a government website. <span class="lk"><a href="about.html">About</a><a href="contact.html">Contact</a><a href="editorial-policy.html">Editorial policy</a><a href="editorial-policy.html#corrections">Corrections</a><a href="accessibility.html">Accessibility</a><a href="community-rules.html">Community rules</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="support.html">Support us</a><a href="advertise.html">Advertise</a><a href="everything.html">A to Z</a></span></p></div>');
    main.appendChild(f);
    var fp = f.querySelector('.ft-ph'); if (fp) fp.addEventListener('error', function(){ fp.remove(); });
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

/* LittleGumTree: personal settings that apply on every page.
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

/* LittleGumTree: features found on big websites, built our own way.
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
      cx.fillStyle = dark; cx.font = '600 30px Newsreader, Georgia, serif'; cx.fillText('LittleGumTree', 40, 70);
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
    var slot=document.getElementById('tipday-slot');if(slot){slot.appendChild(sec);}else{var at=main.querySelector('.howto4')||main.querySelector('.mag-all');if(at&&at.parentNode)at.parentNode.insertBefore(sec,at);else main.appendChild(sec);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
  document.addEventListener('ea:search',build);
  window.addEventListener('storage',function(e){if(e.key==='ea_state'){var o=document.getElementById('tipday');if(o)o.remove();build();}});
})();

/* LittleGumTree: pick the nicest available voice; remembers the user's choice */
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
    [/potty|toddler|busy-book|screen-free|road-trip-games|kids|child|baby|parenting|playgroup/, ['1631512700403-ee66a05fd497','1593103916129-87e179a70c1f']],
    [/money|bank|tax|budget|saving|super|zakat|debt|bill|pay|price|deal|shop|cashback|receipt|support/, ['1534951009808-766178b47a4f','1656049471454-ff3c59812741','1725258080098-727051947997']],
    [/rent|housing|home|house|moving|stay-a-month|first-home|tradie|diy|paint|tile|concrete|roof/, ['1560518883-ce09059eeffa','1624137527136-66e631bdaa0e','1655300256335-beef51a914fe']],
    [/health|medic|gp|doctor|immunis|vaccin|hospital|dental|mental|ndis|aged/, ['1505751172876-fa1923c5c528','1655313719493-16ebe4906441','1631549916768-4119b2e5f926']],
    [/school|study|educat|\buni|tafe|course|scholar|naplan/, ['1580582932707-520aed937b7b']],
    [/transport|driv|licen|\bcars?\b|fuel|toll|\btrains?\b|ev-|towing|tyre|trip-fuel|parking|get-around/, ['1593254192056-e86a24a58c28','1618147686002-84b07f8bcf69','1615829386703-e2bb66a7cb7d']],
    [/energy|solar|battery|electric|hot-water|power|air-con|pool-pump|appliance/, ['1694327671725-e2a81cda3436','1655300256335-beef51a914fe','1593941707874-ef25b8b4a92b']],
    [/food|grocer|cook|eat|meal|halal/, ['1542838132-92c53300491e','1466637574441-749b8f19452f']],
    [/emergency|safety|fire|flood|storm|scam|outage|emergency-kit/, ['1624638760852-8ede1666ab07','1509414556967-312906f278a0']],
    [/legal|law|court|rights|consumer|government|vote|citizen|passport|visa/, ['1676181739859-08330dea8999','1672264597620-d792bb6de88d','1454496406107-dc34337da8d6']],
    [/pet/, ['1520038410233-7141be7e6f97']],
    [/privacy|terms|delete-my-data|about|contact|accessibility|editorial|official-sources|advertise|media-kit|community-rules|whats-changed/, ['1597673030062-0a0f1a801a31']],
    [/summer-essentials/, ['1624138784614-87fd1b6528f8']],
    [/boxing-day|gifts?-|sales/, ['1664455340023-214c33a9d0bd']],
    [/matrimon|married|wedding/, ['1582213782179-e0d53f98f2ca']],
    [/ramadan|eid|mosque|prayer|islam|hajj|umrah/, ['1519818187420-8e49de7adeef']],
    [/\bai\b|ai-guide|app|phone|mobile|internet|tech|browser|ask/, ['1592890288564-76628a30a657']],
    [/game|dice|quiz|noughts|sudoku|word-search|tap-and-listen/, ['1642056446796-8c7d1dcb630b']],
    [/job|work|industr|career|resume/, ['1567954970774-58d6aa6c50dc']]
  ];
  var STATE = {nsw:['1506973035872-a4ec16b8e8d9','1513343987712-5da15ea2a9bb'], vic:['1578285058791-4110cc60f2cf'], qld:['1610056352054-a68fe4f998e1'], wa:['1583689763994-88a2fdf4b9c3'], sa:['1757477856875-43d0d7728ce4'], tas:['1599411989681-3b7f4c983220'], act:['1672264597620-d792bb6de88d'], nt:['1529108190281-9a4f620bc2d8']};
  var AUS = ['1506973035872-a4ec16b8e8d9','1529108190281-9a4f620bc2d8','1578285058791-4110cc60f2cf','1599411989681-3b7f4c983220','1610056352054-a68fe4f998e1','1583689763994-88a2fdf4b9c3'];
  var st = ''; try { st = localStorage.getItem('ea_state') || ''; } catch (e) {}
  var ids = [];
  var travel = /tour|beach|visit|places|sightseeing|your-state|living|state/.test(path);
  if (!travel) for (var i = 0; i < T.length; i++) if (T[i][0].test(path)) { ids = T[i][1].slice(); break; }
  if (ids.length > 1) { var hh = 0; for (var ci = 0; ci < path.length; ci++) hh = (hh * 31 + path.charCodeAt(ci)) % 9973; var rk = hh % ids.length; ids = ids.slice(rk).concat(ids.slice(0, rk)); }
  var hero = document.querySelector('figure.pagephoto img, .hero img');
  var hid = hero && (hero.getAttribute('src') || '').match(/(?:photo-|ph\/)(\d+-[0-9a-f]+)/);
  if (hid && ids.indexOf(hid[1]) < 0) ids.unshift(hid[1]);
  if (!ids.length || travel) { var mine = STATE[st] || []; ids = ids.concat(mine, AUS.filter(function (x) { return mine.indexOf(x) < 0; })); }
  ids = ids.filter(function (x, k) { return ids.indexOf(x) === k; }).slice(0, 5);
  var w = Math.min(1600, Math.max(800, Math.round(Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 1.5) / 200) * 200));
  function cdn(id) { return 'ph/' + id + '-l.webp'; }
  function raw(id) { return 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + w + '&q=50'; }
  if (document.documentElement.classList.contains('pro')) {
    if (hero || document.querySelector('.hero-img')) return;
    var h1 = document.querySelector('main h1, .wrap h1'); if (!h1 || h1.closest('.prohero,.kfun,.app-home')) return;
    var ph = document.createElement('div'); ph.className = 'prohero';
    var im0 = document.createElement('img'); im0.alt = ''; im0.decoding = 'async'; im0.setAttribute('fetchpriority', 'high');
    im0.addEventListener('load', function () { im0.classList.remove('img-gone'); ph.classList.remove('noimg'); });
    im0.addEventListener('error', function () { if (im0.src.indexOf('-l.webp') > -1) im0.src = 'ph/' + ids[0] + '.webp'; else if (im0.src.indexOf('/.netlify/') > -1) im0.src = raw(ids[0]); });
    im0.src = cdn(ids[0]); ph.appendChild(im0);
    var cr = h1.previousElementSibling; if (cr && cr.classList.contains('crumbs')) ph.appendChild(cr);
    h1.parentNode.insertBefore(ph, h1); ph.appendChild(h1);
    var eh = ph.parentNode.querySelector(':scope > .easyhelp'); if (eh && (eh.compareDocumentPosition(ph) & 4)) ph.parentNode.insertBefore(ph, eh);
    return;
  }
  var box = document.createElement('div'); box.id = 'ea-bg'; box.setAttribute('aria-hidden', 'true');
  var a = document.createElement('img'), b = document.createElement('img');
  [a, b].forEach(function (im) { im.alt = ''; im.decoding = 'async'; im.addEventListener('error', function () { var m = (im.src || '').match(/(?:photo-|ph\/)(\d+-[0-9a-f]+)/); if (m && im.src.indexOf('/.netlify/') > -1) im.src = raw(m[1]); }); box.appendChild(im); });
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
  var E = [[/kid|school/,''],[/kitchen/,''],[/phone|tech/,''],[/home|clean/,''],[/prayer|gift/,''],[/summer|outdoor/,''],[/fashion|cloth|shoe/,''],[/beauty/,''],[/pet/,'']];
  ul.className = 'pkcar';
  [].forEach.call(ul.children, function (li, i) {
    var b = li.querySelector('b'), l = li.querySelector('.kitl a'); if (!b || !l) return;
    var t = b.textContent.toLowerCase(), em = '';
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
  if (/[?&]embed=1/.test(location.search)) return;
  setTimeout(function(){
    if (D.querySelector('.eacons')) return;   /* the privacy question is open: ask the age next time */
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

/* Privacy choices and the private page-view counter.
   The counter sends only the page address, the referring site's name and whether this is the app. No cookies, no IDs.
   The first view of the day from a browser is flagged (a date kept on the device only) to count visitors.
   Visitors whose device is set to a European time zone (EU, EEA, UK, Switzerland and nearby) are asked first, and nothing
   is counted or stored for counting until they tap Allow. Don't count is one tap, the same size as Allow.
   Everyone can change the choice on privacy.html#choices. Global Privacy Control and the Site visits switch are respected.
   Skipped for automated browsers and on preview copies. */
(function(){
  var KEY = 'ea_consent';
  function get(){ try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function set(v){ try { localStorage.setItem(KEY, v); if (v === 'no') localStorage.removeItem('ea_seen'); } catch (e) {} }
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var need = /^Europe\//.test(tz) || /^(Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe)|Arctic\/Longyearbyen|Asia\/(Nicosia|Famagusta)|America\/(Guadeloupe|Martinique|Cayenne|Marigot|St_Barthelemy)|Indian\/(Reunion|Mayotte))$/.test(tz);
  var gpc = navigator.globalPrivacyControl === true;
  function ok(){ var c = get(); if (gpc || c === 'no') return false; return need ? c === 'yes' : true; }
  window.EA_consent = { need: need, gpc: gpc, get: get, set: set, ok: ok };
  function count(){
    try {
      if (!ok() || navigator.webdriver || !/^(aussteps\.com|www\.aussteps\.com|aussteps\.netlify\.app)$/.test(location.hostname)) return;
      try { if (localStorage.getItem('ea_nocount') === '1') return; } catch (e) {}
      var ref = ''; try { var h = document.referrer ? new URL(document.referrer).hostname : ''; if (h && h !== location.hostname) ref = h; } catch (e) {}
      var app = /^android-app:/.test(document.referrer) || (matchMedia && matchMedia('(display-mode: standalone)').matches);
      var first = 0; try { var td = new Date().toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' }); if (localStorage.getItem('ea_seen') !== td) { first = 1; localStorage.setItem('ea_seen', td); } } catch (e) {}
      var body = JSON.stringify({ p: location.pathname, r: ref.replace(/^android-app:\/\//, ''), a: app ? 1 : 0, u: first });
      if (navigator.sendBeacon) navigator.sendBeacon('/.netlify/functions/hit', new Blob([body], { type: 'application/json' }));
      else fetch('/.netlify/functions/hit', { method: 'POST', body: body, keepalive: true });
    } catch (e) {}
  }
  window.EA_consent.count = count;
  count();
  var D = document;
  function bar(){
    if (!need || gpc || get() || /[?&]embed=1/.test(location.search) || D.querySelector('.eacons')) return;
    var b = D.createElement('div'); b.className = 'eacons'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Privacy choice');
    b.innerHTML = '<p><b>Can we count your visit?</b> We count page views to see which guides help. No cookies, no ads and nothing that identifies you. <a href="privacy.html#choices">Details</a></p><div class="eacons-btns"><button type="button" class="btn" data-c="yes">Allow counting</button><button type="button" class="btn" data-c="no">Don\'t count</button></div>';
    b.addEventListener('click', function (e) { var t = e.target.closest ? e.target.closest('button[data-c]') : null; if (!t) return; set(t.getAttribute('data-c')); b.remove(); if (t.getAttribute('data-c') === 'yes') count(); paint(); });
    D.body.appendChild(b);
  }
  /* Privacy choices box on the privacy page, for every visitor */
  function paint(){
    var box = D.getElementById('ea-choices'); if (!box) return;
    var c = get(), off = false; try { off = localStorage.getItem('ea_nocount') === '1'; } catch (e) {}
    var now = gpc ? 'Your browser sends Global Privacy Control, so this device is not counted.' : (c === 'no' || off) ? 'This device is not counted.' : (c === 'yes' || !need) ? 'Page views from this device are counted (no cookies, nothing that identifies you).' : 'You have not chosen yet, so this device is not counted.';
    box.innerHTML = '<p class="eacons-now" role="status">' + now + '</p><div class="eacons-btns"><button type="button" class="btn" data-c="yes">Allow counting</button><button type="button" class="btn" data-c="no">Don\'t count my visits</button></div>';
    box.querySelectorAll('button[data-c]').forEach(function (t) { t.addEventListener('click', function () { var v = t.getAttribute('data-c'); set(v); try { if (v === 'yes') localStorage.removeItem('ea_nocount'); } catch (e) {} var cb = D.querySelector('.eacons'); if (cb) cb.remove(); paint(); }); });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function(){ bar(); paint(); }); else { bar(); paint(); }
})();
/* General information notice near the top of guides that rely on official (government) sources. */
(function(){
  function run(){
    try {
      var main = document.querySelector('main'); if (!main || main.querySelector('.ginfo')) return;
      var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      if (/^(index|privacy|terms|contact|about|editorial-policy|delete-my-data|accessibility|community-rules|advertise|media-kit|support|sitestats|community-admin)\.html$/.test(page)) return;
      if (!main.querySelector('a[href*=".gov.au"]')) return;
      var h1 = main.querySelector('h1'); if (!h1) return;
      var top = (main.textContent || '').slice(0, 2500);
      if (/general information only|not (legal|financial|tax|medical|migration|immigration) advice/i.test(top)) return;
      var p = document.createElement('p'); p.className = 'ginfo';
      p.textContent = 'General information only, not legal, financial, tax, medical or migration advice. Check the official source linked on this page before you act.';
      var after = main.querySelector('.chkd') || h1;
      after.insertAdjacentElement('afterend', p);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(run, 30); }); else setTimeout(run, 30);
})();
/* Review dates: show when a guide was last checked, and flag guides due for a fresh review (over 90 days). */
(function(){function run(){try{var M=['january','february','march','april','may','june','july','august','september','october','november','december'];var el=null,m=null;var ps=document.querySelectorAll('main p.mut, main p.note');for(var i=0;i<ps.length;i++){var t=ps[i].textContent;var r=t.match(/Last checked(?: against these sources)?:\s*(\d{1,2})\s+([A-Za-z]+)\s+(20\d\d)/);if(r){el=ps[i];m=r;break;}}if(!m)return;var mo=M.indexOf(m[2].toLowerCase());if(mo<0)return;var d=new Date(+m[3],mo,+m[1]);var days=Math.floor((Date.now()-d.getTime())/864e5);var lab=m[1]+' '+m[2].slice(0,3)+' '+m[3];var ex=document.querySelector('.ea-meta .chk');if(ex){if(days>90){ex.textContent='Due for review: last checked '+lab+'. Check the official source before you act.';ex.classList.add('due');}return;}var h1=document.querySelector('main h1');if(!h1||document.querySelector('.chkd'))return;var p=document.createElement('p');p.className='chkd'+(days>90?' due':'');if(days>90){p.textContent='Due for review: last checked '+lab+'. Rules may have changed, so check the official source before you act.';}else{p.textContent='Checked against official sources on '+lab;}h1.insertAdjacentElement('afterend',p);}catch(e){}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(run,0)});else setTimeout(run,0);})();
/* Install help: show the right steps for this phone, and a gentle reminder after a few visits. */
(function(){try{var ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),android=/Android/.test(ua);var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true||/^android-app:/.test(document.referrer||'');var box=document.getElementById('forphone');if(box){var h='';if(standalone){h='<h2>You are already using the app</h2><p>LittleGumTree is open from your home screen. Nothing more to do.</p>';}else if(ios){h='<h2>On your iPhone or iPad</h2><ol><li>Open aussteps.com in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (the square with an arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>';}else if(android){h='<h2>On your Android phone</h2><p>Use the download button below, or in Chrome tap the menu (three dots) and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>';}else{h='<h2>On this computer</h2><p>In Chrome or Edge, click the install icon in the address bar, or choose <b>Install LittleGumTree</b> from the browser menu. On your phone, open aussteps.com and follow the steps below.</p>';}box.innerHTML=h;box.hidden=false;}
if(standalone||!(ios||android))return;if(window.EA_consent&&window.EA_consent.need&&window.EA_consent.get()!=='yes')return;var n=0;try{if(localStorage.getItem('ea_inst_no')||sessionStorage.getItem('ea_inst_seen'))return;var dd=JSON.parse(localStorage.getItem('ea_inst_days')||'[]'),td=new Date().toISOString().slice(0,10);if(dd.indexOf(td)<0){dd.push(td);dd=dd.slice(-5);localStorage.setItem('ea_inst_days',JSON.stringify(dd));}n=dd.length;}catch(e){return}if(n<3||box||/get-the-app\.html/.test(location.pathname))return;try{sessionStorage.setItem('ea_inst_seen','1')}catch(e){}
var bar=document.createElement('div');bar.className='instbar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Add LittleGumTree to your phone');bar.innerHTML='<span>Add LittleGumTree to your home screen</span><a class="btn" href="get-the-app.html">How</a><button type="button" class="instno">Not now</button>';document.body.appendChild(bar);bar.querySelector('.instno').addEventListener('click',function(){try{localStorage.setItem('ea_inst_no','1')}catch(e){}bar.remove();});}catch(e){}})();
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

/* Every page: a clear line near the top saying LittleGumTree is not a government app, with the official
   government links this page is based on (taken from the page's own links), so the sources are one glance away. */
(function(){
  var D = document, main = D.querySelector('main'); if (!main || D.querySelector('.govsrc')) return;
  if (/(^|\/)(index|official-sources)\.html$|\/$/.test(location.pathname)) return;
  var seen = {}, list = [];
  [].forEach.call(main.querySelectorAll('a[href^="https://"]'), function(a){
    var h = ''; try { h = new URL(a.href).hostname.replace(/^www\./, ''); } catch (e) { return; }
    if (!/(^|\.)gov\.au$/.test(h) || seen[h] || list.length >= 4) return;
    var t = (a.textContent || '').replace(/[\u2197\u2192]/g, '').replace(/\s+/g, ' ').trim(); if (!t || t.length > 60 || /^https?:/i.test(t) || /^((the )?official )?(source|site|website|page|link)s?$|^(here|more|read more|learn more|find out more)$/i.test(t)) t = h;
    seen[h] = 1; list.push([t, a.href, h]);
  });
  var box = D.createElement('aside'); box.className = 'govsrc'; box.setAttribute('aria-label', 'Official sources');
  var p = D.createElement('p'); p.appendChild(D.createTextNode('LittleGumTree is an independent guide. It is not a government app and does not represent any government agency. ')); box.appendChild(p);
  if (list.length) {
    var b = D.createElement('b'); b.textContent = 'Official sources for this page:'; box.appendChild(b);
    var ul = D.createElement('ul');
    list.forEach(function(x){ var li = D.createElement('li'), a = D.createElement('a'); a.href = x[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = x[0]; li.appendChild(a); if (x[0] !== x[2]) { var sp = D.createElement('span'); sp.className = 'mut'; sp.textContent = ' ' + x[2]; li.appendChild(sp); } ul.appendChild(li); });
    box.appendChild(ul);
  }
  var all = D.createElement('a'); all.href = 'official-sources.html'; all.className = 'govsrc-all'; all.textContent = 'See all official government sources'; box.appendChild(all);
  var hero = main.querySelector('.hero'), h1 = main.querySelector('h1');
  var fig = h1 && h1.nextElementSibling && h1.nextElementSibling.matches('figure.pagephoto') ? h1.nextElementSibling : null;
  var ph = h1 && h1.closest('.prohero'); if (ph && ph.parentNode) ph.parentNode.insertBefore(box, ph.nextSibling); else if (h1 && h1.parentNode) h1.parentNode.insertBefore(box, (fig || h1).nextSibling); else if (hero && hero.parentNode) hero.parentNode.insertBefore(box, hero.nextSibling); else main.insertBefore(box, main.firstChild);
  if (!box.offsetHeight) main.insertBefore(box, main.firstChild);
})();

/* Real photos by topic (free Unsplash photos, each one looked at before use) and the words that pick a topic. */
window.EA_PH={lib:{"tax":["1554224154-26032ffc0d07","1554224155-6726b3ff858f","1598432439250-0330f9130e14","1586486855514-8c633cc6fd38"],"budget":["1772588627373-729b0f47e5bb","1724482606633-fa74fe4f5de1","1709080381729-965c62ab0471"],"cash":["1538460330357-cf7b677772db","1581315679433-59bc164ac09e","1551231857-3b3feff73b6f"],"keys":["1741156386380-0236c72eb6f9","1722487631997-cf1e0f92c2c4","1733244766159-f58f4184fd38"],"moving":["1730154838368-c37b1fdebcf6","1714647211902-bb711d643a17","1766040923580-16ad32fae8b4"],"house":["1480074568708-e7b720bb3f09","1572120360610-d971b9d7767c","1787094523866-2556cb09110f"],"interview":["1686771416282-3888ddaf249b","1573497620053-ea5300f94f21","1758691737278-3af15b37af48"],"construction":["1541888946425-d81bb19240f5","1587582423116-ec07293f0395","1759542878135-bc80368e74ef"],"office":["1597673030062-0a0f1a801a31","1602016736566-7ed6a58894bd","1544006659-f0b21884ce1d"],"uni":["1606761568499-6d2451b23c66","1571260899304-425eee4c7efc","1758270705482-cee87ea98738"],"school":["1580582932707-520aed937b7b","1509062522246-3755977927d7","1758270704262-ecc82b23dc37"],"homework":["1560785496-3c9d27877182","1585432959445-662c9bbcd91d","1565843248736-8c41e6db117b"],"doctor":["1532938911079-1b06ac7ceec7","1576091160550-2173dba999ef","1758273240360-76b908e7582a"],"pharmacy":["1631549916768-4119b2e5f926","1607619056574-7b8d3ee536b2"],"hospital":["1519494026892-80bbd2d6fd0d","1758691461990-03b49d969495"],"driving":["1521410843026-323be9ead002","1572401611152-cf63d874b019","1485463611174-f302f6a5c1c9"],"train":["1513343987712-5da15ea2a9bb","1593254192056-e86a24a58c28","1720445614124-7417e6e5537a"],"bus":["1563376043-8ad2936236fa","1621422921200-d2130dd7a368","1759687391122-4e41d779a808"],"supermarket":["1670684684445-a4504dca0bbc","1553531889-56cc480ac5cb","1770392171407-28f7de0aa258"],"onlineshop":["1664455340023-214c33a9d0bd","1768987439370-bd60d3d0b28b"],"family":["1609220136736-443140cffec6","1570129477492-45c003edd2be"],"playground":["1593103916129-87e179a70c1f","1599376672737-bd66af54c8f5","1631512700403-ee66a05fd497"],"baby":["1510154221590-ff63e90a136f","1470116945706-e6bf5d5a53ca","1773243086631-962baefccd8a"],"seniors":["1508963493744-76fce69379c0","1542622475-904e18612fa1","1761839257513-a921710a4291"],"coast":["1624138784614-87fd1b6528f8","1523482580672-f109ba8cb9be","1779629498098-379d15449b4f"],"outback":["1582002061204-977683fd8591","1555062379-eb894126910e","1601173073177-c0faa03462e6"],"melbourne":["1595434971780-79d5c20c5090","1545044846-351ba102b6d5","1766766784935-a89ae5eadf4f"],"brisbane":["1566734904496-9309bb1798ae","1548661625-a30d197ce439"],"perth":["1524586410818-196d249560e4","1580014942344-ce423d2b885a"],"adelaide":["1702252212983-db7e428cc3cf","1720485757241-0402b031ec42","1757477856875-43d0d7728ce4"],"airport":["1530521954074-e64f6810b32d","1517400508447-f8dd518b86db","1763048233661-b068b79598bf"],"passport":["1581553673739-c4906b5d0de8","1767216427262-ce74ba565c3c"],"solar":["1509391366360-2e959784a276","1508514177221-188b1cf16e9d","1768839722298-0491a671634d"],"power":["1473341304170-971dccb5ac1e","1413882353314-73389f63b6fd"],"phone":["1592890288564-76628a30a657","1512428559087-560fa5ceab42","1758876023053-3aa541a0935b"],"wifi":["1645725677294-ed0843b97d5c","1606904825846-647eb07f5be2","1785175861969-b4518b2eaaa6"],"dog":["1534361960057-19889db9621e","1548199973-03cce0bbc87b","1587300003388-59208cc962cb","1425082661705-1834bfd09dca","1450778869180-41d0601e046e","1514888286974-6c03e2ca1dba","1518791841217-8f162f1e1131","1543466835-00a7907e9de1","1548767797-d8c844163c4c","1552728089-57bdde30beb3","1573865526739-10659fec78a5","1574158622682-e40e69881006"],"cooking":["1556911220-e15b29be8c8f","1556911261-6bd341186b2f","1773332589460-5a5d43c80f5b"],"calendar":["1435527173128-983b87201f4d","1611988615248-5d4f0b9ac31e","1506784365847-bbad939e9335"],"tools":["1645651964715-d200ce0939cc","1426927308491-6380b6a9936f","1581166397057-235af2b3c6dd"],"calculator":["1648201637025-1c77b9be3013","1626266061368-46a8f578ddd6","1768839720849-fef976b3ffff"],"savings":["1607863680198-23d4b2565df0","1622219999459-ab5b14e5f45a"],"card":["1563013544-824ae1b704d3","1613243555988-441166d4d6fd","1609429019995-8c40f49535a5"],"sendmoney":["1599050751795-6cdaafbc2319","1726056652582-7c9d202d4018","1616077168712-fc6c788db4af"],"scam":["1544866092-1935c5ef2a8f","1603899122634-f086ca5f5ddd","1594979194853-f7dcd77a0a1b"],"ambulance":["1554734867-bf3c00a49371","1612574935301-af13ccce9258","1579037005241-a79202c7e9fd"],"community":["1582213782179-e0d53f98f2ca","1651514645933-c26e0eb4ace3","1764006195843-e6f9a5781500"],"library":["1588580000645-4562a6d2c839","1524995997946-a1c2e315a42f","1777896193454-8b4863264f0b"],"graduation":["1590012314607-cda9d9b699ae","1627556704290-2b1f5853ff78","1761781342506-821be95168c5"],"mechanic":["1498887960847-2a5e46312788","1625047509248-ec889cbff17f","1771340012378-3c86cb649193"],"petrol":["1629241290025-6bb716261f5f","1695561324569-5e47c76dc0a3","1780443217787-69f8ced5bb6d"],"bicycle":["1584278140365-2ab8bff2be82","1602517232715-c4a366f0ce1b","1588777930357-fb171e43f7ae"],"camping":["1534293151573-e2c3a66742ee","1618817718915-ce09d5fc1213","1723107862121-9d5386df3f15"],"kangaroo":["1575699914911-0027c7b95fb6","1551270988-87c5ea57cdfe","1784437759430-d6685a3fced9"],"sydney":["1624138784614-87fd1b6528f8","1506973035872-a4ec16b8e8d9","1774769584422-44514bbdd90f"],"tasmania":["1627110466624-436b91b5d20b","1770690654027-2767d9915efb"],"darwin":["1552025249-2cecdd0460ee","1662384350690-4aa736fb0b75"],"canberra":["1510546020578-a35ae9fcfb0f","1570587371524-a187051b1b31"]},rules:[["\\bpets?\\b|\\bdogs?\\b|\\bcats?\\b|\\bvets?\\b|puppy|kitten|microchip|desex","dog"],["centrelink|mygov|\\bcrn\\b|services australia","office"],["tfn|tax|\\bato\\b|super|gst|\\babn\\b|payg","tax"],["send.?money|remit|transfer|western union|\\bwise\\b","sendmoney"],["scam|fraud|phish","scam"],["bank|\\bcard|eftpos|pay ?id|account","card"],["budget|bills?\\b|cost|fees?\\b|price|afford|spend|cheap","budget"],["saving|save\\b|deposit|goal","savings"],["calculat|estimat|convert|compare","calculator"],["cash|money|wage|salary|payment|\\bpay\\b|concession","cash"],["rent|lease|bond|tenan|landlord|inspection","keys"],["moving|move in|removal|pack","moving"],["house|home loan|property|mortgage|first home","house"],["interview|resume|job|career|hire|cover letter","interview"],["tradie|construction|white card|safety|apprentice|\\bsite\\b","construction"],["work|employ|leave\\b|business|insur|contract|sign|legal|\\blaw|rights","office"],["graduat|qualif|recogni","graduation"],["\\buni|tafe|student|course|study|hecs|degree","uni"],["school|teacher|classroom|naplan","school"],["homework|learn|reading|maths|quiz|puzzle|games?\\b|activit","homework"],["child ?care|toddler|playgroup|kids|children|holiday","playground"],["baby|pregnan|birth|newborn|parental|potty|toilet train|nappy","baby"],["senior|pension|aged|retire|older","seniors"],["pharmac|medicine|prescription|\\bpbs\\b","pharmacy"],["hospital|dental|dentist|specialist","hospital"],["medicare|\\bgp\\b|doctor|health|bulk bill|medical|ndis|mental","doctor"],["emergenc|\\b000\\b|ambulance|triple zero|fire|flood|urgent|crisis","ambulance"],["rego|registration|mechanic|tyre|roadworthy|pink slip|car service|buy a car|used car","mechanic"],["fuel|petrol|charging","petrol"],["licen[cs]e|driv|road rules|learner|speed|fines?\\b|toll|demerit|parking|\\bcar\\b","driving"],["opal|myki|\\btrains?\\b|tram|metro|public transport|go card|ferry","train"],["\\bbus\\b","bus"],["bike|cycl|scooter|walk","bicycle"],["grocer|supermarket|food|woolworths|coles|aldi","supermarket"],["online|deal|\\bsale|refund|consumer|return|warranty|shop","onlineshop"],["cook|recipe|meal|kitchen|halal|lunch","cooking"],["solar|battery|rebate","solar"],["electric|power|energy|\\bgas\\b","power"],["internet|nbn|wifi|broadband","wifi"],["phone|mobile|\\bsim\\b|esim|\\bapp\\b","phone"],["visa|passport|citizen|immigration|customs|declare","passport"],["camp|caravan|national park|hik|bush","camping"],["wildlife|animal|kangaroo|nature|\\bzoo","kangaroo"],["beach|coast|swim|surf","coast"],["road trip|outback|remote|regional","outback"],["airport|flight|\\bfly|arriv|travel|\\btrip|visitor|tour","airport"],["sydney|\\bnsw\\b|new south wales","sydney"],["melbourne|victoria|\\bvic\\b","melbourne"],["brisbane|queensland|\\bqld\\b|gold coast","brisbane"],["perth|western australia|\\bwa\\b","perth"],["adelaide|south australia","adelaide"],["hobart|tasmania|\\btas\\b","tasmania"],["darwin|northern territory","darwin"],["canberra|\\bact\\b","canberra"],["calendar|\\bdates?\\b|deadline|public holiday|\\bterm|reminder|planner","calendar"],["diy|repair|\\bfix|tools?\\b|paint|garden|maintenance","tools"],["library|book|document|forms?\\b|paper|letter|checklist","library"],["community|volunteer|neighbour|club|sport|faith|settle","community"],["family|\\bhome\\b|parent|partner|marriage","family"]],rel:{"tax":["calculator","budget","office","cash","savings"],"budget":["calculator","savings","cash","card","supermarket"],"cash":["card","budget","savings","calculator"],"card":["cash","phone","onlineshop"],"savings":["budget","cash","calculator"],"calculator":["budget","cash","tax"],"sendmoney":["cash","card","phone","airport"],"scam":["phone","card","office"],"keys":["house","moving","family","cooking"],"moving":["keys","house","family"],"house":["keys","family","tools","solar"],"interview":["office","construction","uni","graduation"],"construction":["tools","office","interview"],"office":["interview","library","calculator"],"uni":["graduation","library","homework","office"],"graduation":["uni","library"],"school":["homework","playground","library","family"],"homework":["school","playground","library"],"playground":["family","homework","baby","school"],"baby":["family","doctor","playground"],"seniors":["family","doctor","community"],"doctor":["hospital","pharmacy","ambulance","family"],"pharmacy":["doctor","hospital"],"hospital":["doctor","ambulance","pharmacy"],"ambulance":["hospital","doctor","phone"],"driving":["mechanic","petrol","outback","train"],"mechanic":["driving","petrol","tools"],"petrol":["driving","mechanic","outback"],"train":["bus","bicycle","sydney","melbourne"],"bus":["train","bicycle"],"bicycle":["train","bus","camping"],"supermarket":["cooking","onlineshop","budget"],"onlineshop":["supermarket","card","phone"],"cooking":["supermarket","family"],"solar":["power","house","budget"],"power":["solar","house","budget"],"wifi":["phone","office"],"phone":["wifi","card","scam"],"dog":["family","camping"],"passport":["airport","sydney","office"],"airport":["passport","sydney","coast","outback"],"camping":["outback","kangaroo","coast"],"kangaroo":["camping","outback","coast"],"coast":["sydney","camping","kangaroo"],"outback":["camping","kangaroo","driving"],"sydney":["coast","train","melbourne"],"melbourne":["train","sydney","bicycle"],"brisbane":["coast","sydney"],"perth":["coast","outback"],"adelaide":["melbourne","coast"],"tasmania":["camping","coast"],"darwin":["outback","coast"],"canberra":["library","sydney"],"calendar":["library","office"],"tools":["construction","house"],"library":["office","uni"],"community":["family","library","seniors"],"family":["cooking","playground","house"]}};
/* pick a real photo for a piece of text (a link name, a product, a heading); never repeats within one page */
window.EA_pic=(function(){var PH=window.EA_PH,rules=null,used={},GEN=['sydney','coast','melbourne','kangaroo','outback','brisbane','perth','adelaide','camping','library','community','family'];
return function(text,salt){if(!PH)return null;if(!rules)rules=PH.rules.map(function(r){return [new RegExp(r[0]),r[1]];});var t=String(text).toLowerCase(),tp=[],n=0,i;for(i=0;i<t.length;i++)n=(n*31+t.charCodeAt(i))%9973;n+=(salt||0);
rules.forEach(function(r){if(r[0].test(t)&&tp.indexOf(r[1])<0)tp.push(r[1]);});var fam=tp.length?(PH.rel[tp[0]]||[]):[],cand=tp.concat(fam,GEN.slice(n%GEN.length),GEN);
for(var c=0;c<cand.length;c++){var L=PH.lib[cand[c]]||[];for(var j=0;j<L.length;j++){var x=L[(j+n)%L.length];if(!used[x]){used[x]=1;return x;}}}
var all=PH.lib[cand[0]]||PH.lib.sydney||[];return all.length?all[n%all.length]:null;};})();
/* a picture that loads after a retry is shown again */
document.addEventListener('load',function(e){var im=e.target;if(!im||im.tagName!=='IMG'||!(im.hidden||im.classList.contains('img-gone')||(im.dataset&&im.dataset.heal)))return;if(!im.naturalWidth)return;im.hidden=false;im.classList.remove('img-gone');var f=im.closest('figure,.pagephoto,.rc-shot,.pkhero,.tgsph,.hd-ph,.tgcph');if(f)f.hidden=false;if(im.parentNode&&im.parentNode.classList)im.parentNode.classList.remove('noimg');},true);
/* a picture that cannot load leaves a colourful panel, never an empty box */
document.addEventListener('error',function(e){var im=e.target;if(!im||im.tagName!=='IMG')return;var p=im.parentNode;if(!p||!p.classList)return;
try{var mm=/ph\/([0-9]+-[0-9a-f]+)(-l)?\.webp/.exec(im.getAttribute('src')||''),PH=window.EA_PH;if(mm&&PH&&PH.lib){var tr=(im.getAttribute('data-try')|0);var at=(im.getAttribute('data-at')|0);if(at<18){var pool=[];for(var k in PH.lib){if(PH.lib[k].indexOf(mm[1])>-1){pool=PH.lib[k].concat((PH.rel&&PH.rel[k]||[]).reduce(function(a,r){return a.concat(PH.lib[r]||[]);},[]));break;}}['sydney','coast','family','community','office','house','library','melbourne','outback','camping'].forEach(function(g){pool=pool.concat(PH.lib[g]||[]);});pool=pool.filter(function(x,i2){return x!==mm[1]&&pool.indexOf(x)===i2;});var U=window.__phu;if(!U){U=window.__phu={};(document.documentElement.innerHTML.match(/ph\/[0-9]+-[0-9a-f]+/g)||[]).forEach(function(z){U[z.slice(3)]=1;});}var pick=null,ix=tr;for(;ix<pool.length;ix++){if(!U[pool[ix]]&&!document.querySelector('img[src*="'+pool[ix]+'"]')){pick=pool[ix];break;}}if(!pick&&pool.length>tr){pick=pool[tr];ix=tr;}if(pick){U[pick]=1;im.setAttribute('data-try',ix+1);im.setAttribute('data-at',at+1);im.src='ph/'+pick+'.webp';return;}}}}catch(x){}
if((im.getAttribute('width')|0)<120&&!im.closest('.c3-card,.pktile'))return;im.classList.add('img-gone');var own='';for(var i=0;i<p.childNodes.length;i++){if(p.childNodes[i].nodeType===3)own+=p.childNodes[i].nodeValue;}if(!own.trim())p.classList.add('noimg');},true);


/* Guide pages: sections become pages that change as you swipe (same look as the home page).
   Only where the sections sit side by side in the page; other layouts are left as they are. */
(function(){
  var D = document, main = D.querySelector('main'); if (!main) return;
  if (/(^|\/)(index|ask|community|community-admin|market|near-me|deals|results|everything|games|sitestats|tour-australia-guide|find|search|404|kids-daily-challenge|australia-quiz|calendar|compare|photo-helper|scam-checker|share-card|tap-and-listen|videos|checklists|mine|save|support|official-sources|privacy|terms|about|delete-my-data|become-a-tester|disclaimer)\.html$|\/$/.test(location.pathname)) return;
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
  /* one wrapper, so the section buttons stay on screen only while these pages are on screen */
  var wrapEl = D.createElement('div'); wrapEl.className = 'gp-wrap'; par.insertBefore(wrapEl, groups[0][0]); wrapEl.appendChild(tabsEl); wrapEl.appendChild(hint); wrapEl.appendChild(box);
  var pages = [], tabs = [], cur = 0, st = null;
  groups.forEach(function(g, i){
    var pg = D.createElement('div'); pg.className = 'pf-page gp-page'; g.forEach(function(x){ pg.appendChild(x); });
    var name = hs[i].textContent.trim().replace(/\s+/g, ' ');
    var t = D.createElement('button'); t.type = 'button'; t.className = 'pf-tab' + (i ? '' : ' on'); t.setAttribute('aria-pressed', i ? 'false' : 'true'); t.textContent = name.length > 30 ? name.slice(0, 28).replace(/\s+\S*$/, '') + '…' : name; t.title = name;
    t.addEventListener('click', function(){ go(i); }); tabsEl.appendChild(t); tabs.push(t);
    if (i < groups.length - 1) { var np = D.createElement('p'); np.className = 'pf-nextp'; var nb = D.createElement('button'); nb.type = 'button'; nb.className = 'pf-next'; nb.textContent = 'Next: ' + hs[i + 1].textContent.trim().replace(/\s+/g, ' ').slice(0, 60); nb.addEventListener('click', function(){ go(i + 1); tabsEl.scrollIntoView({block: 'start', behavior: calm ? 'auto' : 'smooth'}); }); np.appendChild(nb); pg.appendChild(np); }
    box.appendChild(pg); pages.push(pg);
  });
  /* a real photo at the top of every section page, chosen from the section heading, then the page topic */
  (function(){
    var PH = window.EA_PH; if (!PH || (navigator.connection && navigator.connection.saveData)) return;
    var rules = PH.rules.map(function(r){ return [new RegExp(r[0]), r[1]]; });
    function tops(t){ t = String(t).toLowerCase(); var o = []; rules.forEach(function(r){ if (r[0].test(t) && o.indexOf(r[1]) < 0) o.push(r[1]); }); return o; }
    var h1 = main.querySelector('h1'), pageT = tops(location.pathname.replace(/[-_.\/]/g, ' ') + ' ' + (h1 ? h1.textContent : ''));
    var GEN = ['sydney', 'coast', 'melbourne', 'kangaroo', 'outback', 'brisbane', 'perth', 'adelaide', 'camping', 'library', 'community', 'family'];
    var used = {}, seed = 0; for (var q = 0; q < location.pathname.length; q++) seed = (seed * 31 + location.pathname.charCodeAt(q)) % 9973;
    var first = main.querySelector('.pagephoto img'), fm = first && (first.currentSrc || first.src || '').match(/(?:photo-|ph\/)([0-9]+-[0-9a-f]+)/); if (fm) used[fm[1]] = 1;
    pages.forEach(function(pg, i){
      if (pg.querySelector('figure, .pagephoto, video, .tgmap, canvas')) return;
      var ht = tops(hs[i].textContent), fam = pageT.length ? [pageT[0]].concat(PH.rel[pageT[0]] || []) : [];
      var cand = ht.filter(function(t){ return fam.indexOf(t) > -1; }).concat(fam, ht, GEN.slice(seed % GEN.length), GEN), id = null;
      for (var c = 0; c < cand.length && !id; c++) { var L = PH.lib[cand[c]] || []; for (var k = 0; k < L.length; k++) { var x = L[(k + seed + i) % L.length]; if (!used[x]) { id = x; break; } } }
      if (!id) return; used[id] = 1;
      var f = D.createElement('figure'); f.className = 'gp-ph'; var im = D.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = 800; im.height = 400;
      im.src = 'ph/' + id + '.webp';
      im.addEventListener('error', function(){ f.remove(); });
      f.appendChild(im); pg.insertBefore(f, pg.firstChild);
    });
  })();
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

/* All swipe pages (home topics and guide sections): a 3D turn as one page leaves and the next arrives. */
(function(){
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [].forEach.call(document.querySelectorAll('.pf-pages'), function(box){
    var pages = [].filter.call(box.children, function(p){ return p.classList.contains('pf-page'); }); if (pages.length < 2) return;
    var busy = false, rest = null;
    function clear(){ pages.forEach(function(p){ p.style.transform = ''; p.style.opacity = ''; p.style.transformOrigin = ''; }); box.classList.remove('pf-turning'); }
    function draw(){
      busy = false; var w = box.clientWidth || 1, x = box.scrollLeft, moving = false;
      pages.forEach(function(p, i){
        var d = (i * w - x) / w, a = Math.abs(d);
        if (a < 0.02 || a > 1.3) { p.style.transform = ''; p.style.opacity = ''; return; }
        moving = true;
        p.style.transformOrigin = d > 0 ? 'left center' : 'right center';
        p.style.transform = 'perspective(1100px) rotateY(' + (-d * 34).toFixed(2) + 'deg) scale(' + (1 - Math.min(1, a) * 0.08).toFixed(3) + ')';
        p.style.opacity = (1 - Math.min(1, a) * 0.55).toFixed(2);
      });
      box.classList.toggle('pf-turning', moving);
    }
    box.addEventListener('scroll', function(){ if (!busy) { busy = true; requestAnimationFrame(draw); } clearTimeout(rest); rest = setTimeout(function(){ var w = box.clientWidth || 1; if (Math.abs(box.scrollLeft / w - Math.round(box.scrollLeft / w)) < 0.03) clear(); }, 220); }, {passive: true});
  });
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
[].forEach.call(main.querySelectorAll('p,nav'),function(x){if(/^\s*Jump to:/.test(x.textContent))x.hidden=true;});byHash();addEventListener('hashchange',byHash);main.addEventListener('input',function(e){if(e.target.matches('input[type=search],input[type=text],#azf'))all(true);},true);/* capture: open the sections first, then the page's own filter hides what does not match */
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

;/* Vivid layer: real photos on product and related cards (a colourful panel shows if one cannot load). */
(function(){
  var D=document; if(!window.EA_pic||(navigator.connection&&navigator.connection.saveData))return;
  function ph(t,w,h){var id=window.EA_pic(t);if(!id)return null;var im=D.createElement('img');im.alt='';im.loading='lazy';im.decoding='async';im.width=w;im.height=h;im.src='ph/'+id+'.webp';return im;}
  function run(){
    D.querySelectorAll('.rcard:not([data-vv])').forEach(function(c){c.setAttribute('data-vv','1');var sh=c.querySelector('.rc-shot'),b=c.querySelector('.rc-body b');if(!sh||!b)return;var im=ph(b.textContent+' '+(c.getAttribute('href')||'').replace(/[-.]/g,' '),480,300);if(!im)return;var old=sh.querySelector('img');if(old)old.remove();sh.insertBefore(im,sh.firstChild);});
  }
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',run);else run();
  setTimeout(run,900);setTimeout(run,3000);
  /* on pages with swipe sections, the link boxes sit after the sections so the content comes first */
  function tidy(){var m=D.querySelector('main[data-paged]'),w=m&&m.querySelector('.gp-wrap');if(!w||w.getAttribute('data-tidy'))return;w.setAttribute('data-tidy','1');var after=w.nextSibling;
    [].slice.call(m.querySelectorAll('.box.src,.box.rel')).forEach(function(b){if(!w.contains(b)&&(w.compareDocumentPosition(b)&2)){w.parentNode.insertBefore(b,after);}});}
  tidy();setTimeout(tidy,900);
})();

;/* Topic shopping ideas on pages that do not load the picks script themselves (the script decides which pages get a box). */
(function(){ if(document.querySelector('script[src*="affpicks"]')||!document.querySelector('main'))return;
  var a=document.createElement('script');a.src='aff.js';a.onload=function(){var b=document.createElement('script');b.src='affpicks.js?v=6';document.head.appendChild(b);};document.head.appendChild(a);
})();

;/* Footer photo: moves through every state and territory, with the place named. */
(function(){
  var L=[['1506973035872-a4ec16b8e8d9','Sydney, New South Wales'],['1578285058791-4110cc60f2cf','Great Ocean Road, Victoria'],['1610056352054-a68fe4f998e1','Whitsundays, Queensland'],['1583689763994-88a2fdf4b9c3','Perth, Western Australia'],['1757477856875-43d0d7728ce4','Adelaide, South Australia'],['1599411989681-3b7f4c983220','Cradle Mountain, Tasmania'],['1672264597620-d792bb6de88d','Canberra, Australian Capital Territory'],['1529108190281-9a4f620bc2d8','Uluru, Northern Territory'],['1523482580672-f109ba8cb9be','Sydney Harbour, New South Wales'],['1583826687809-7662ec1cd035','Victorian coast'],['1775990694704-5005356b3e07','Whitsundays, Queensland'],['1627973511687-48498de051d0','Perth at night, Western Australia'],['1677893111398-0ebb0ed2aa85','Adelaide Hills, South Australia'],['1701389357376-5b72922c5c8a','Tasmanian highlands']];
  function go(){
    var im=document.querySelector('.ea-foot .ft-ph'); if(!im||im.getAttribute('data-rot'))return; im.setAttribute('data-rot','1');
    var box=im.parentNode, cap=document.createElement('span'); cap.className='ft-cap'; box.appendChild(cap);
    var i=0; try{var st=(localStorage.getItem('ea_state')||'').toLowerCase(),o=['nsw','vic','qld','wa','sa','tas','act','nt'].indexOf(st); if(o>0)i=o;}catch(e){}
    function show(n){ var x=L[n%L.length], pre=new Image(); pre.onload=function(){ im.classList.add('ft-out'); setTimeout(function(){ im.src=pre.src; cap.textContent=x[1]; im.classList.remove('ft-out'); },450); }; pre.src='ph/'+x[0]+'-l.webp'; }
    show(i);
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    setInterval(function(){ var r=box.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight||document.hidden)return; i++; show(i); },6000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(go,600);});else setTimeout(go,600);
})();

;/* calculators: a slider under every number box, so the answer moves as you drag */
(function(){var T=document.querySelector('section.tool .in');if(!T||T.dataset.sl)return;T.dataset.sl='1';
function nice(v){var p=Math.pow(10,Math.floor(Math.log10(v))),m=v/p;return (m<=1?1:m<=2?2:m<=5?5:10)*p;}
[].forEach.call(T.querySelectorAll('input[type=number]'),function(i){var v=parseFloat(i.value);if(!(v>0)||i.closest('.row')===null)return;
var max=i.max?parseFloat(i.max):nice(v*3),min=i.min?parseFloat(i.min):0;if(!(max>min))return;var st=parseFloat(i.step);if(!(st>0))st=max>=1000?max/200:max>=100?1:max>=10?0.5:0.1;
var r=document.createElement('input');r.type='range';r.className='tool-sl';r.min=min;r.max=max;r.step=st;r.value=v;r.setAttribute('aria-label',((T.querySelector('label[for="'+i.id+'"]')||{}).textContent||'Value')+' slider');
r.addEventListener('input',function(){i.value=r.value;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));});
i.addEventListener('input',function(){var x=parseFloat(i.value);if(x>=min&&x<=max)r.value=x;});
var row=i.closest('.row');row.parentNode.insertBefore(r,row.nextSibling);});})();

/* shopping lists: tick items off, saved on this device */
(function(){var L=document.querySelectorAll('ul.kit:not(.pkgrid)>li>span:first-child');if(!L.length)return;var K='ea_kit_'+location.pathname.split('/').pop(),S={};try{S=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}
[].forEach.call(L,function(sp){var t=sp.textContent.trim(),lb=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=!!S[t];lb.className='kitck';lb.appendChild(c);lb.appendChild(document.createTextNode(t));sp.textContent='';sp.appendChild(lb);sp.parentNode.classList.toggle('got',c.checked);c.onchange=function(){if(c.checked)S[t]=1;else delete S[t];sp.parentNode.classList.toggle('got',c.checked);try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}})})();

/* living photo: the harbour header photo plays as a silent loop where the water moves */
(function(){try{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var c=navigator.connection;if(c&&(c.saveData||/2g/.test(c.effectiveType||'')))return;
  var done=0;
  function go(){
    if(done)return;
    var im=null,l=document.querySelectorAll('.prohero>img,figure.pagephoto img,.hc-t img,.hero img');
    for(var i=0;i<l.length;i++){if((l[i].currentSrc||l[i].src||'').indexOf('1506973035872')>-1&&l[i].offsetWidth>200){im=l[i];break;}}
    if(!im||!im.naturalWidth)return;done=1;
    var p=im.parentNode;if(getComputedStyle(p).position==='static')p.style.position='relative';
    var v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.preload='auto';v.tabIndex=-1;
    function fit(){v.style.cssText='position:absolute;left:'+im.offsetLeft+'px;top:'+im.offsetTop+'px;width:'+im.offsetWidth+'px;height:'+im.offsetHeight+'px;object-fit:cover;object-position:'+getComputedStyle(im).objectPosition+';border-radius:'+getComputedStyle(im).borderRadius+';pointer-events:none;transition:opacity .8s;opacity:'+(v.dataset.on?1:0)+';z-index:'+(getComputedStyle(im).zIndex==='auto'?0:getComputedStyle(im).zIndex);}
    v.addEventListener('playing',function(){v.dataset.on='1';v.style.opacity=1;});
    v.addEventListener('error',function(){v.remove();});
    v.src='v/harbour.mp4';fit();im.insertAdjacentElement('afterend',v);
    addEventListener('resize',fit);setTimeout(fit,1200);
    var pr=v.play();if(pr&&pr.catch)pr.catch(function(){v.remove();});
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){if(e[0].isIntersecting){var q=v.play();if(q&&q.catch)q.catch(function(){});}else v.pause();}).observe(v);
  }
  addEventListener('load',function(){setTimeout(go,600);setTimeout(go,2500);});
}catch(e){}})();

/* pill menu (phone): a floating icon rail with a panel beside it, in place of the full-width drawer */
(function(){ var D=document;
  var SV={search:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    chev:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    x:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    gear:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/></svg>',
    sos:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    tradie:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5a1.6 1.6 0 0 0 0 2.3l.7.7a1.6 1.6 0 0 0 2.3 0l5.7-5.7a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.2-.6-.6-2.2z"/></svg>',
    map:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/></svg>',
    home:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/></svg>'};
  function build(){
    var dr=D.querySelector('.ea-drawer'), mb=D.querySelector('.bnav .menu'); if(!dr||!mb||D.querySelector('.ea-pill'))return;
    var COL=['#2f6fed','#17966a','#d6457a','#d98a1f','#c9463d','#6b5bd6'];
    var veil=D.createElement('div'); veil.className='ea-veil'; veil.hidden=true;
    var pill=D.createElement('nav'); pill.className='ea-pill'; pill.hidden=true; pill.setAttribute('aria-label','Menu sections');
    var fly=D.createElement('div'); fly.className='ea-fly'; fly.hidden=true; fly.setAttribute('role','dialog'); fly.setAttribute('aria-label','Menu');
    fly.innerHTML='<div class="fh"><b>Menu</b><span class="fwhere" aria-live="polite"></span><button type="button" class="fx" aria-label="Close menu">'+SV.x+'</button></div><div class="fs"></div><div class="fprog"><i></i></div><div class="fsc" tabindex="-1"><div class="fres"></div><div class="fall"></div></div>';
    var sc=fly.querySelector('.fsc'), fs=fly.querySelector('.fs'), fres=fly.querySelector('.fres'), fall=fly.querySelector('.fall'), where=fly.querySelector('.fwhere'), bar=fly.querySelector('.fprog i');
    var n=0, marks=[];
    function item(tag,cls,label,svg,href){ var e=D.createElement(tag); e.className='pb '+(cls||''); if(tag==='a')e.href=href; else e.type='button'; e.setAttribute('aria-label',label);
      e.innerHTML='<span class="pi">'+svg+'</span><span class="pl"></span>'; e.querySelector('.pl').textContent=label; pill.appendChild(e); n++; return e; }
    function sep(){ var i=D.createElement('i'); i.className='ps'; pill.appendChild(i); }
    function block(id,label,svg,col){ var s=D.createElement('section'); s.className='fsec'; s.id='pm-'+id; if(col)s.style.setProperty('--c',col);
      var h=D.createElement('h3'); h.innerHTML='<span class="hi">'+svg+'</span><span></span>'; h.lastChild.textContent=label; s.appendChild(h); fall.appendChild(s); return s; }
    function go(el){ var y=el.offsetTop-fall.offsetTop+fall.offsetTop-0; sc.scrollTo({top:el.offsetTop-sc.offsetTop-2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); }
    function link(btn,sec,label){ marks.push({b:btn,s:sec,l:label}); btn.addEventListener('click',function(){ pill.classList.remove('hint'); go(sec); }); }
    // search (reuses the drawer's own search box and results)
    var bs=item('button','','Search',SV.search); sep();
    // quick links
    var quick=block('quick','Quick links',SV.chev,'#3b82f6'); quick.classList.add('fquick'); var qg=D.createElement('div'); qg.className='qgrid'; quick.appendChild(qg);
    var qlinks=[];
    [].forEach.call(dr.querySelectorAll(':scope > a.ask'),function(a){ var t=a.textContent.trim(), sv=a.querySelector('svg'); qlinks.push([t,/tradie/i.test(t)?SV.tradie:/map/i.test(t)?SV.map:(sv?sv.outerHTML:SV.chev),a.getAttribute('href')]); });
    qlinks.unshift(['Home',SV.home,'index.html']); qlinks.push(['Emergency numbers',SV.sos,'emergency-numbers-australia.html']);
    qlinks.forEach(function(q){ var a=D.createElement('a'); a.href=q[2]; a.className='qa'+(/Emergency/.test(q[0])?' qsos':''); a.innerHTML='<span class="qi">'+q[1]+'</span><span></span>'; a.lastChild.textContent=q[0]; qg.appendChild(a); });
    // every section, one after another
    [].forEach.call(dr.querySelectorAll('details'),function(dt,ix){ var sm=dt.querySelector('summary'), ti=sm.querySelector('.ti'), label=sm.textContent.trim(), col=COL[ix%6];
      var b=item('button','psec',label,ti?ti.innerHTML:SV.chev); b.style.setProperty('--c',col); if(dt.open)b.classList.add('here');
      var s=block('s'+ix,label,ti?ti.innerHTML:SV.chev,col);
      [].forEach.call(dt.querySelectorAll('.grp'),function(g){ s.appendChild(g.cloneNode(true)); });
      link(b,s,label); });
    sep();
    var bq=item('button','','Quick links',SV.home); link(bq,quick,'Quick links');
    item('a','psos','Emergency numbers',SV.sos,'emergency-numbers-australia.html');
    var bg=item('button','','Settings',SV.gear);
    var setsec=block('set','Settings',SV.gear,'#64748b'); link(bg,setsec,'Settings');
    var bx=item('button','pclose','Close menu',SV.x);
    pill.style.setProperty('--n',n);
    bs.addEventListener('click',function(){ pill.classList.remove('hint'); sc.scrollTo({top:0}); var q=fs.querySelector('input'); if(q)q.focus(); });
    fs.addEventListener('input',function(){ sc.scrollTop=0; setTimeout(spy,60); });
    // scroll: progress bar, current section on the pill, soft edges
    var tick=0;
    function spy(){ tick=0; var top=sc.scrollTop, max=sc.scrollHeight-sc.clientHeight; bar.style.transform='scaleX('+(max>0?Math.min(1,top/max):0)+')';
      fly.classList.toggle('at-top',top<4); fly.classList.toggle('at-end',top>max-4);
      if(!fall.offsetParent){ marks.forEach(function(m){ m.b.classList.remove('on'); }); where.textContent='Search results'; return; }
      var cur=null; for(var i=0;i<marks.length;i++){ if(marks[i].s.offsetTop-sc.offsetTop<=top+40&&!marks[i].s.hidden)cur=(cur&&cur.s.offsetTop>marks[i].s.offsetTop)?cur:marks[i]; }
      marks.forEach(function(m){ m.b.classList.toggle('on',m===cur); }); where.textContent=cur?cur.l:''; }
    sc.addEventListener('scroll',function(){ if(!tick){ tick=1; requestAnimationFrame(spy); } },{passive:true});
    function open(){ var a=dr.querySelector('.dsrch'), o=dr.querySelector('.dsr'), ds=dr.querySelector('.dset'); if(a)fs.appendChild(a); if(o)fres.appendChild(o); if(ds)setsec.appendChild(ds);
      pill.hidden=false; fly.hidden=false; veil.hidden=false; D.documentElement.classList.add('pm-lock'); mb.setAttribute('aria-expanded','true');
      var here=fall.querySelector('a[aria-current="page"]'); sc.scrollTop=0; if(here){ var hs=here.closest('.fsec'); if(hs)sc.scrollTop=hs.offsetTop-sc.offsetTop-2; } spy(); sc.focus({preventScroll:true}); }
    function close(){ if(pill.hidden)return; pill.hidden=true; fly.hidden=true; veil.hidden=true; D.documentElement.classList.remove('pm-lock'); pill.classList.remove('hint'); mb.setAttribute('aria-expanded','false'); }
    mb.addEventListener('click',function(e){ e.stopImmediatePropagation(); e.preventDefault(); if(pill.hidden)open(); else close(); },true);
    veil.addEventListener('click',close); bx.addEventListener('click',close); fly.querySelector('.fx').addEventListener('click',close);
    veil.addEventListener('touchmove',function(e){ e.preventDefault(); },{passive:false});
    D.addEventListener('keydown',function(e){ if(e.key==='Escape')close(); });
    fly.addEventListener('click',function(e){ if(e.target.closest('a[href]'))close(); });
    pill.addEventListener('click',function(e){ if(e.target.closest('a[href]'))close(); });
    D.body.appendChild(veil); D.body.appendChild(fly); D.body.appendChild(pill);
  }
  if(D.readyState==='complete')setTimeout(build,0); else addEventListener('load',function(){setTimeout(build,0);});
  setTimeout(build,1500);
})();

/* Sales box (deals page): photo cards for each category instead of plain rows */
(function(){ var D=document, ul=D.querySelector('.salesnow ul.pkgrid'); if(!ul||!D.documentElement.classList.contains('pro')||!window.EA_pic)return;
  var HINT={kid:'school',kitchen:'cooking',phone:'phone',home:'house',summer:'coast',outdoor:'camping',fashion:'onlineshop',pet:'dog',book:'library',toy:'playground',baby:'baby',car:'driving',garden:'house',sport:'bicycle',office:'office'};
  ul.className='salecards';
  [].forEach.call(ul.children,function(li){ var b=li.querySelector('b'), kl=li.querySelector('.kitl'); if(!b||!kl)return; var t=b.textContent, low=t.toLowerCase(), hint='';
    for(var k in HINT){ if(low.indexOf(k)>-1){ hint=HINT[k]; break; } }
    var id=window.EA_pic(hint?hint+' '+t:t+' shopping'); li.className='salecard';
    var ph=D.createElement('a'); ph.className='scph'; var first=kl.querySelector('a'); ph.href=first?first.href:'#'; ph.target='_blank'; ph.rel=first?first.rel:'noopener'; ph.setAttribute('aria-label',t+' deals');
    if(id){ var im=D.createElement('img'); im.alt=''; im.loading='lazy'; im.decoding='async'; im.width=600; im.height=375; im.src='ph/'+id+'.webp'; ph.appendChild(im); }
    var cap=D.createElement('span'); cap.className='sccap'; cap.textContent=t; ph.appendChild(cap);
    li.insertBefore(ph,li.firstChild); b.hidden=true;
    [].forEach.call(kl.querySelectorAll('a'),function(a){ a.classList.add('scb'); a.textContent='Shop on '+a.textContent.trim(); }); });
})();

/* pro tools: savings goal planner (replaces the plain form on the savings goal page) */
(function(){
  var D=document; if(D.body.getAttribute('data-tool')!=='goal') return;
  var host=D.getElementById('tool'); if(!host) return;
  var LS='ea_goals', DAY=864e5;
  var CYC={w:{n:'week',a:'a week',d:7,l:'Weekly'},f:{n:'fortnight',a:'a fortnight',d:14,l:'Fortnightly'},m:{n:'month',a:'a month',d:30.4375,l:'Monthly'}};
  var PRE=['Emergency fund','Car','Holiday','Rental bond and moving','Wedding','Home deposit','School costs','Phone or laptop','Something else'];
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function num(s){var v=parseFloat(String(s==null?'':s).replace(/[^0-9.]/g,''));return isFinite(v)?v:0;}
  function $$(v){if(!isFinite(v))return '-';var a=Math.abs(v);return '$'+a.toLocaleString('en-AU',{minimumFractionDigits:a<100&&a%1?2:0,maximumFractionDigits:a<100?2:0});}
  function dstr(d,long){return d.toLocaleDateString('en-AU',long?{day:'numeric',month:'long',year:'numeric'}:{month:'short',year:'numeric'});}
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
  function addDays(d,n){return new Date(d.getTime()+Math.round(n)*DAY);}
  function today(){var d=new Date();d.setHours(12,0,0,0);return d;}
  function span(days){var m=Math.round(days/30.4375);if(days<45)return Math.max(1,Math.round(days/7))+' weeks';if(m<24)return m+' months';var y=Math.floor(m/12),r=m%12;return y+' years'+(r?' '+r+' months':'');}
  function load(){try{return JSON.parse(localStorage.getItem(LS)||'[]')||[];}catch(e){return [];}}
  function store(a){try{localStorage.setItem(LS,JSON.stringify(a));return true;}catch(e){return false;}}

  var t0=today(), S={name:'Emergency fund',target:5000,have:500,mode:'date',cyc:'f',date:iso(addDays(t0,365)),amt:100,pay:0,extra:0,id:''};
  (function(){var q=new URLSearchParams(location.search);
    if(q.get('target'))S.target=num(q.get('target')); if(q.get('have'))S.have=num(q.get('have'));
    if(q.get('m'))S.date=iso(addDays(t0,num(q.get('m'))*30.4375));
    if(q.get('n'))S.name=q.get('n').slice(0,40); if(q.get('t'))S.target=num(q.get('t')); if(q.get('h'))S.have=num(q.get('h'));
    if(/^[wfm]$/.test(q.get('c')||''))S.cyc=q.get('c'); if(q.get('d')&&/^\d{4}-\d\d-\d\d$/.test(q.get('d'))){S.date=q.get('d');S.mode='date';}
    if(q.get('a')){S.amt=num(q.get('a'));S.mode='amt';}
  })();

  host.innerHTML='<section class="pt" aria-label="Savings goal planner">'
   +'<div class="pt-grid"><div class="pt-in">'
   +'<div class="pt-card"><h2>What are you saving for?</h2><div class="pt-chips" id="pt-pre">'+PRE.map(function(p){return '<button type="button" data-p="'+esc(p)+'">'+esc(p)+'</button>';}).join('')+'</div>'
   +'<label class="pt-f"><span>Name of your goal</span><input id="pt-name" type="text" maxlength="40" autocomplete="off"></label>'
   +'<div class="pt-two"><label class="pt-f"><span>How much you need</span><span class="pt-money"><i>$</i><input id="pt-target" type="text" inputmode="decimal" autocomplete="off"></span></label>'
   +'<label class="pt-f"><span>Saved so far</span><span class="pt-money"><i>$</i><input id="pt-have" type="text" inputmode="decimal" autocomplete="off"></span></label></div></div>'
   +'<div class="pt-card"><h2>How do you want to plan it?</h2>'
   +'<div class="pt-seg" id="pt-mode" role="group" aria-label="Plan by"><button type="button" data-v="date">I have a date in mind</button><button type="button" data-v="amt">I know what I can spare</button></div>'
   +'<div class="pt-f"><span id="pt-cycl">How often you are paid</span><div class="pt-seg sm" id="pt-cyc" role="group" aria-labelledby="pt-cycl"><button type="button" data-v="w">Weekly</button><button type="button" data-v="f">Fortnightly</button><button type="button" data-v="m">Monthly</button></div></div>'
   +'<div id="pt-bydate"><label class="pt-f"><span>Date you want the money by</span><input id="pt-date" type="date"></label><div class="pt-chips sm" id="pt-quick"><button type="button" data-m="3">3 months</button><button type="button" data-m="6">6 months</button><button type="button" data-m="12">1 year</button><button type="button" data-m="24">2 years</button><button type="button" data-m="60">5 years</button></div></div>'
   +'<div id="pt-byamt" hidden><label class="pt-f"><span id="pt-amtl">What you can put away each pay</span><span class="pt-money"><i>$</i><input id="pt-amt" type="text" inputmode="decimal" autocomplete="off"></span></label><input id="pt-range" class="pt-range" type="range" min="5" max="1000" step="5" aria-labelledby="pt-amtl"></div>'
   +'<label class="pt-f"><span id="pt-payl">Your take-home pay each pay (optional)</span><span class="pt-money"><i>$</i><input id="pt-pay" type="text" inputmode="decimal" autocomplete="off" placeholder="Leave blank to skip"></span></label>'
   +'</div></div>'
   +'<div class="pt-out" aria-live="polite"><div class="pt-res" id="pt-res"></div></div></div>'
   +'<div class="pt-card pt-wide"><h2>Your savings over time</h2><div id="pt-chart" class="pt-chart"></div><div class="pt-legend"><span class="l1">Your plan</span><span class="l2">Saving a quarter more</span><span class="l3">Saving a quarter less</span></div></div>'
   +'<div class="pt-card pt-wide"><h2>What if you change the amount?</h2><div class="pt-sc" id="pt-sc"></div>'
   +'<label class="pt-f pt-extra"><span>Try it: extra money you could add each week</span><span class="pt-money"><i>$</i><input id="pt-extra" type="text" inputmode="decimal" autocomplete="off" placeholder="For example 10"></span></label><p class="pt-note" id="pt-extraout"></p></div>'
   +'<div class="pt-card pt-wide"><h2>Milestones</h2><div class="pt-ms" id="pt-ms"></div><details class="pt-sched"><summary>See every pay, one by one</summary><div id="pt-sched"></div></details></div>'
   +'<div class="pt-card pt-wide"><h2>Keep your plan</h2><div class="pt-acts"><button type="button" class="pt-b pri" id="pt-save">Save this goal on this device</button><button type="button" class="pt-b" id="pt-ics">Add a payday reminder to my calendar</button><button type="button" class="pt-b" id="pt-print">Print or save as PDF</button><button type="button" class="pt-b" id="pt-share">Share this plan</button></div><p class="pt-note" id="pt-msg" role="status"></p>'
   +'<div id="pt-mine"></div></div>'
   +'<div class="pt-card pt-wide"><h2>What to do next</h2><ol class="pt-next">'
   +'<li><b>Find the money.</b> List what comes in and what goes out with the <a href="monthly-budget-calculator.html">LittleGumTree monthly budget</a> or the free <a href="https://moneysmart.gov.au/budgeting/budget-planner" target="_blank" rel="noopener">Moneysmart budget planner</a>.</li>'
   +'<li><b>Make it automatic.</b> Ask your bank app to move the amount on payday, into a separate account named after your goal.</li>'
   +'<li><b>Check your bank is licensed.</b> Look it up on the <a href="https://www.apra.gov.au/register-of-authorised-deposit-taking-institutions" target="_blank" rel="noopener">APRA register</a>.</li>'
   +'<li><b>Come back and add what you saved.</b> Saved goals stay on this device, so you can watch the bar fill up.</li>'
   +'<li><b>Money is tight?</b> Free financial counsellors answer the National Debt Helpline on <a href="tel:1800007007">1800 007 007</a>. Read <a href="https://moneysmart.gov.au/saving/how-to-start-saving" target="_blank" rel="noopener">How to start saving</a> on Moneysmart.</li></ol>'
   +'<p class="pt-note">This planner counts only the money you put in. It adds no interest or returns, and it is a guide, not financial advice.</p></div>'
   +'</section>';

  function el(id){return D.getElementById(id);}
  var I={name:el('pt-name'),target:el('pt-target'),have:el('pt-have'),date:el('pt-date'),amt:el('pt-amt'),range:el('pt-range'),pay:el('pt-pay'),extra:el('pt-extra')};
  function fill(){I.name.value=S.name;I.target.value=S.target||'';I.have.value=S.have||'';I.date.value=S.date;I.date.min=iso(addDays(t0,7));I.amt.value=S.amt||'';I.range.value=Math.min(1000,S.amt||0);I.pay.value=S.pay||'';I.extra.value=S.extra||'';}
  function seg(id,v){[].forEach.call(el(id).children,function(b){var on=b.getAttribute('data-v')===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});}

  function calc(){
    var c=CYC[S.cyc], left=Math.max(0,S.target-S.have), per, n, end;
    if(S.mode==='date'){var dd=new Date(S.date+'T12:00:00'); var days=Math.max(7,(dd-t0)/DAY); n=Math.max(1,Math.floor(days/c.d)); per=left/n; end=dd;}
    else{per=Math.max(0,S.amt); n=per>0?Math.ceil(left/per):0; end=addDays(t0,n*c.d);}
    return{c:c,left:left,per:per,n:n,end:end,days:n*c.d,wk:per*7/c.d};
  }
  function when(left,per,c){if(per<=0)return null;var n=Math.ceil(left/per);return{n:n,end:addDays(t0,n*c.d),days:n*c.d};}

  function ring(p){var r=52,C=2*Math.PI*r;return '<svg class="pt-ring" viewBox="0 0 120 120" role="img" aria-label="'+Math.round(p)+' percent saved"><circle cx="60" cy="60" r="'+r+'" class="bg"/><circle cx="60" cy="60" r="'+r+'" class="fg" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-p/100)).toFixed(1)+'" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" class="n">'+Math.round(p)+'%</text><text x="60" y="76" text-anchor="middle" class="s">saved</text></svg>';}

  function chart(R){
    var cw=el('pt-chart').clientWidth||640,W=Math.max(300,Math.min(640,cw)),H=W<480?230:250,L=W<480?44:52,Rt=14,T=14,B=30,w=W-L-Rt,h=H-T-B, tot=Math.max(1,R.days), maxY=Math.max(S.target,S.have,1)*1.06;
    function X(d){return L+w*Math.min(1,d/tot);} function Y(v){return T+h*(1-v/maxY);}
    function line(per){if(per<=0)return '';var dl=R.left/(per/R.c.d), e=Math.min(dl,tot), ve=S.have+per/R.c.d*e;return 'M'+X(0).toFixed(1)+' '+Y(S.have).toFixed(1)+' L'+X(e).toFixed(1)+' '+Y(Math.min(S.target,ve)).toFixed(1)+(dl<tot?' L'+X(tot).toFixed(1)+' '+Y(S.target).toFixed(1):'');}
    var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Line chart of your savings growing from '+$$(S.have)+' to '+$$(S.target)+' by '+dstr(R.end)+'">';
    for(var i=0;i<=4;i++){var v=S.target*i/4,y=Y(v);s+='<line x1="'+L+'" x2="'+(W-Rt)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="g'+(i===4?' goal':'')+'"/><text x="'+(L-8)+'" y="'+(y+4).toFixed(1)+'" text-anchor="end" class="ax">'+(v>=1000?'$'+(v/1000).toFixed(v%1000?1:0)+'k':'$'+Math.round(v))+'</text>';}
    if(R.per>0){
      s+='<path d="'+line(R.per)+' L'+X(tot).toFixed(1)+' '+Y(0).toFixed(1)+' L'+X(0).toFixed(1)+' '+Y(0).toFixed(1)+' Z" class="area"/>';
      s+='<path d="'+line(R.per*0.75)+'" class="ln l3"/><path d="'+line(R.per*1.25)+'" class="ln l2"/><path d="'+line(R.per)+'" class="ln l1"/>';
      [25,50,75,100].forEach(function(p){var v=S.target*p/100;if(v<=S.have)return;var d=(v-S.have)/(R.per/R.c.d);s+='<circle cx="'+X(d).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="5" class="dot"/>';});
    }
    [0,0.5,1].forEach(function(f,i){s+='<text x="'+X(tot*f).toFixed(1)+'" y="'+(H-8)+'" text-anchor="'+(i===0?'start':i===2?'end':'middle')+'" class="ax">'+(i===0?'Today':dstr(addDays(t0,tot*f)))+'</text>';});
    return s+'</svg>';
  }

  function render(){
    var R=calc(), c=R.c, pct=S.target>0?Math.min(100,S.have/S.target*100):0, o='', nm=esc(S.name||'your goal');
    el('pt-amtl').textContent='What you can put away each '+c.n; el('pt-payl').textContent='Your take-home pay each '+c.n+' (optional)';
    if(S.target<=0){o='<p class="pt-big">Type how much you need</p><p class="pt-sub">Then choose a date, or the amount you can spare.</p>';}
    else if(R.left<=0){o='<div class="pt-top">'+ring(100)+'<div><p class="pt-big">You are there</p><p class="pt-sub">You already have '+$$(S.have)+' for '+nm+'. Time to set the next goal.</p></div></div>';}
    else if(R.per<=0){o='<p class="pt-big">Type what you can spare</p><p class="pt-sub">Even a small amount each '+c.n+' gets you there.</p>';}
    else{
      o='<div class="pt-top">'+ring(pct)+'<div><p class="pt-k">'+(S.mode==='date'?'To reach '+nm+', save':'Saving for '+nm+', you get there')+'</p>'
       +(S.mode==='date'?'<p class="pt-big">'+$$(R.per)+' <small>'+c.a+'</small></p><p class="pt-sub">'+R.n+' pays, ending '+dstr(R.end,true)+'</p>'
                        :'<p class="pt-big">'+dstr(R.end)+'</p><p class="pt-sub">'+R.n+' pays of '+$$(R.per)+', about '+span(R.days)+'</p>')+'</div></div>'
       +'<div class="pt-stats"><div><b>'+$$(R.wk/7)+'</b><span>a day</span></div><div><b>'+$$(R.wk)+'</b><span>a week</span></div><div><b>'+$$(R.wk*52/12)+'</b><span>a month</span></div><div><b>'+$$(R.left)+'</b><span>still to save</span></div></div>';
      if(S.pay>0){var sh=R.per/S.pay*100, lvl=sh>50?'hi':sh>30?'mid':'ok';
        o+='<div class="pt-share '+lvl+'"><div class="pt-bar"><i style="width:'+Math.min(100,sh).toFixed(0)+'%"></i></div><p><b>'+(sh<10?sh.toFixed(1):Math.round(sh))+'% of your take-home pay.</b> '+(lvl==='hi'?'That is more than half of your pay. Choose a later date or a smaller goal so rent, food and bills are covered first.':lvl==='mid'?'That is a large share of your pay. A later date may be easier to keep up.':'You keep '+$$(S.pay-R.per)+' each '+c.n+' for everything else.')+'</p></div>';}
    }
    el('pt-res').innerHTML=o;
    el('pt-chart').innerHTML=(S.target>0&&R.left>0&&R.per>0)?chart(R):'<p class="pt-note">Your chart appears here once the numbers above are filled in.</p>';
    var sc='', ms='', sd='';
    if(S.target>0&&R.left>0&&R.per>0){
      [[0.75,'A quarter less','l3'],[1,'Your plan','l1'],[1.25,'A quarter more','l2']].forEach(function(a){var p=R.per*a[0],w=when(R.left,p,c),diff=Math.round((w.days-R.days)/30.4375);
        sc+='<div class="pt-s '+a[2]+'"><span>'+a[1]+'</span><b>'+$$(p)+' <small>'+c.a+'</small></b><em>'+dstr(w.end)+'</em><i>'+(a[0]===1?span(w.days)+' from today':diff===0?'About the same finish':Math.abs(diff)+(Math.abs(diff)===1?' month ':' months ')+(diff>0?'later':'sooner'))+'</i></div>';});
      [25,50,75,100].forEach(function(p){var v=S.target*p/100, done=v<=S.have, d=done?null:addDays(t0,(v-S.have)/(R.per/c.d));
        ms+='<div class="pt-m'+(done?' done':'')+'"><b>'+p+'%</b><span>'+$$(v)+'</span><em>'+(done?'Already there':dstr(d,true))+'</em></div>';});
      var rows=Math.min(R.n,520), bal=S.have; sd='<table><thead><tr><th>Pay</th><th>Date</th><th>You add</th><th>Total saved</th></tr></thead><tbody>';
      for(var k=1;k<=rows;k++){var add=Math.min(R.per,S.target-bal);bal+=add;sd+='<tr><td>'+k+'</td><td>'+addDays(t0,k*c.d).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'})+'</td><td>'+$$(add)+'</td><td>'+$$(bal)+'</td></tr>';}
      sd+='</tbody></table>'+(R.n>rows?'<p class="pt-note">Showing the first '+rows+' pays.</p>':'');
      var ex=el('pt-extraout'); if(S.extra>0){var p2=R.per+S.extra*c.d/7,w2=when(R.left,p2,c),dd=Math.round(R.days-w2.days);
        ex.textContent=dd>=7?'Adding '+$$(S.extra)+' a week gets you there '+span(dd)+' sooner, in '+dstr(w2.end)+'.':'Adding '+$$(S.extra)+' a week finishes in '+dstr(w2.end)+', close to your plan.';}
      else ex.textContent='Type an amount to see how much sooner you would finish.';
    } else { el('pt-extraout').textContent=''; }
    el('pt-sc').innerHTML=sc||'<p class="pt-note">Fill in the numbers above to compare.</p>';
    el('pt-ms').innerHTML=ms||'<p class="pt-note">Fill in the numbers above to see your milestones.</p>';
    el('pt-sched').innerHTML=sd;
    seg('pt-mode',S.mode); seg('pt-cyc',S.cyc); el('pt-bydate').hidden=S.mode!=='date'; el('pt-byamt').hidden=S.mode!=='amt';
    [].forEach.call(el('pt-pre').children,function(b){b.classList.toggle('on',b.getAttribute('data-p')===S.name);});
  }

  function mine(){
    var a=load(), h='';
    if(a.length){h='<h3>Your saved goals</h3>';a.forEach(function(g){var p=g.target>0?Math.min(100,g.have/g.target*100):0;
      h+='<div class="pt-g" data-id="'+esc(g.id)+'"><div class="pt-gh"><b>'+esc(g.name)+'</b><span>'+$$(g.have)+' of '+$$(g.target)+'</span></div><div class="pt-bar"><i style="width:'+p.toFixed(0)+'%"></i></div>'
       +'<div class="pt-ga"><span class="pt-money sm"><i>$</i><input type="text" inputmode="decimal" aria-label="Amount you just saved for '+esc(g.name)+'" placeholder="Just saved"></span><button type="button" data-a="add">Add</button><button type="button" data-a="open">Open</button><button type="button" data-a="del">Remove</button></div></div>';});}
    el('pt-mine').innerHTML=h;
  }
  function msg(t){el('pt-msg').textContent=t;}
  function link(){var q='n='+encodeURIComponent(S.name)+'&t='+S.target+'&h='+S.have+'&c='+S.cyc+(S.mode==='date'?'&d='+S.date:'&a='+S.amt);return location.href.split(/[?#]/)[0]+'?'+q;}

  host.addEventListener('input',function(e){var t=e.target;
    if(t===I.name)S.name=t.value.slice(0,40); else if(t===I.target)S.target=num(t.value); else if(t===I.have)S.have=num(t.value);
    else if(t===I.date){if(t.value)S.date=t.value;} else if(t===I.amt){S.amt=num(t.value);I.range.value=Math.min(1000,S.amt);} else if(t===I.range){S.amt=num(t.value);I.amt.value=S.amt;}
    else if(t===I.pay)S.pay=num(t.value); else if(t===I.extra)S.extra=num(t.value); else return;
    render();});
  host.addEventListener('click',function(e){var b=e.target.closest('button'); if(!b||!host.contains(b))return; var p=b.parentNode;
    if(p.id==='pt-pre'){S.name=b.getAttribute('data-p')==='Something else'?'':b.getAttribute('data-p');I.name.value=S.name;if(!S.name)I.name.focus();render();}
    else if(p.id==='pt-mode'){S.mode=b.getAttribute('data-v');render();}
    else if(p.id==='pt-cyc'){S.cyc=b.getAttribute('data-v');render();}
    else if(p.id==='pt-quick'){S.date=iso(addDays(t0,num(b.getAttribute('data-m'))*30.4375));I.date.value=S.date;render();}
    else if(b.id==='pt-save'){if(S.target<=0){msg('Type how much you need first.');return;}var a=load(),g={id:S.id||('g'+Date.now()),name:S.name||'My goal',target:S.target,have:S.have,mode:S.mode,cyc:S.cyc,date:S.date,amt:S.amt},i=-1;a.forEach(function(x,k){if(x.id===g.id)i=k;});if(i>=0)a[i]=g;else a.push(g);S.id=g.id;msg(store(a)?'Saved on this device. Come back and add money as you save it.':'Your browser would not save it. Private browsing can block this.');mine();}
    else if(b.id==='pt-print'){D.documentElement.classList.add('ptool');host.classList.add('printme');var sdl=host.querySelector('.pt-sched');sdl.open=true;window.print();setTimeout(function(){D.documentElement.classList.remove('ptool');host.classList.remove('printme');},800);}
    else if(b.id==='pt-share'){var u=link(),tx='My savings plan for '+(S.name||'my goal');if(navigator.share)navigator.share({title:tx,url:u}).catch(function(){});else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(function(){msg('Link copied. Paste it in a message.');},function(){msg(u);});else msg(u);}
    else if(b.id==='pt-ics'){var R=calc();if(!(R.per>0&&R.left>0)){msg('Fill in your plan first.');return;}var st=addDays(t0,R.c.d),ymd=iso(st).replace(/-/g,''),rr=S.cyc==='m'?'FREQ=MONTHLY':'FREQ=WEEKLY;INTERVAL='+(S.cyc==='f'?2:1),nm=(S.name||'my goal').replace(/[,;\\]/g,' ');
      var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LittleGumTree//Savings goal//EN','BEGIN:VEVENT','UID:'+Date.now()+'@aussteps.com','DTSTAMP:'+iso(t0).replace(/-/g,'')+'T000000Z','DTSTART;VALUE=DATE:'+ymd,'RRULE:'+rr+';COUNT='+Math.min(R.n,520),'SUMMARY:Move '+$$(R.per)+' to savings for '+nm,'DESCRIPTION:From your LittleGumTree savings plan.','END:VEVENT','END:VCALENDAR'].join('\r\n');
      var a2=D.createElement('a');a2.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a2.download='savings-reminder.ics';D.body.appendChild(a2);a2.click();setTimeout(function(){URL.revokeObjectURL(a2.href);a2.remove();},500);msg('Open the downloaded file to add the reminder to your calendar.');}
    else if(b.getAttribute('data-a')){var card=b.closest('.pt-g'),id=card.getAttribute('data-id'),arr=load(),g2=null;arr.forEach(function(x){if(x.id===id)g2=x;});if(!g2)return;var act=b.getAttribute('data-a');
      if(act==='add'){var v=num(card.querySelector('input').value);if(v<=0){msg('Type the amount you just saved, then press Add.');return;}g2.have=Math.round((g2.have+v)*100)/100;store(arr);if(S.id===id){S.have=g2.have;I.have.value=S.have;render();}mine();msg(g2.have>=g2.target?'You reached your goal for '+g2.name+'. Well done.':$$(v)+' added to '+g2.name+'.');}
      else if(act==='open'){S.id=g2.id;S.name=g2.name;S.target=g2.target;S.have=g2.have;S.mode=g2.mode||'date';S.cyc=g2.cyc||'f';if(g2.date&&new Date(g2.date+'T12:00:00')>addDays(t0,6))S.date=g2.date;S.amt=g2.amt||S.amt;fill();render();host.scrollIntoView({behavior:'smooth',block:'start'});}
      else if(act==='del'){store(arr.filter(function(x){return x.id!==id;}));if(S.id===id)S.id='';mine();msg('Goal removed from this device.');}}
  });
  fill(); render(); mine();
})();

/* no two different links on a page show the same photo: a repeat is swapped for another photo of the same topic */
(function(){var PH=window.EA_PH;if(!PH||!PH.lib)return;
  function run(){var seen={},used={},ims=[].slice.call(document.querySelectorAll('main img[src*="ph/"],article img[src*="ph/"]')),re=/ph\/([0-9]+-[0-9a-f]+)(-l)?\.webp/;
    ims.forEach(function(im){var m=re.exec(im.getAttribute('src')||'');if(m)used[m[1]]=1;});
    ims.forEach(function(im){var m=re.exec(im.getAttribute('src')||'');if(!m||im.closest('.pagephoto'))return;var a=im.closest('a'),key=a?(a.getAttribute('href')||'').split(/[?#]/)[0]:'';if(!key)return;
      if(!(m[1] in seen)){seen[m[1]]=key;return;} if(seen[m[1]]===key)return;
      var pool=[],k;for(k in PH.lib){if(PH.lib[k].indexOf(m[1])>-1){pool=PH.lib[k].concat((PH.rel&&PH.rel[k]||[]).reduce(function(x,r){return x.concat(PH.lib[r]||[]);},[]));break;}}
      var pick=null,i;for(i=0;i<pool.length;i++){if(!used[pool[i]]){pick=pool[i];break;}}
      if(!pick&&window.EA_pic){var id=EA_pic((a.textContent||'').trim());if(id&&!used[id])pick=id;}
      if(pick){used[pick]=1;seen[pick]=key;if(window.__phu)window.__phu[pick]=1;im.removeAttribute('srcset');im.src='ph/'+pick+'.webp';}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
  setTimeout(run,1800);setTimeout(run,5000);
})();

/* support box: three clear ways to help (share is free), in place of the plain banner */
(function(){var D=document,u=D.querySelector('aside.supunit');if(!u||u.getAttribute('data-v2'))return;u.setAttribute('data-v2','1');
  var I={share:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.7l6.8-4M8.6 13.3l6.8 4"/></svg>',gift:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7S10.5 2 7.5 2a2.5 2.5 0 0 0 0 5zM12 7s1.5-5 4.5-5a2.5 2.5 0 0 1 0 5z"/></svg>',heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/></svg>'};
  u.innerHTML='<div class="sup2-head"><span class="sup2-heart">'+I.heart+'</span><div><b>Did this page help you?</b><span>LittleGumTree is free for everyone. Here are three ways to keep it that way.</span></div></div>'
   +'<div class="sup2-tiles"><button type="button" class="sup2-t" id="sup2-share">'+I.share+'<b>Share this page</b><span>Free. Send it to someone who needs it.</span></button>'
   +'<a class="sup2-t" href="support.html">'+I.gift+'<b>Give once</b><span>Any amount you choose.</span></a>'
   +'<a class="sup2-t pri" href="support.html#plans">'+I.heart+'<b>Support monthly</b><span>From $2 a month.</span></a></div>'
   +'<p class="sup2-foot" role="status">No paywalls. Only family-friendly ads.</p>';
  D.getElementById('sup2-share').addEventListener('click',function(){var f=u.querySelector('.sup2-foot'),url=location.href.split('#')[0],ti=D.title;
    if(navigator.share)navigator.share({title:ti,url:url}).catch(function(){});
    else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(function(){f.textContent='Link copied. Paste it in a message. Thank you.';},function(){f.textContent=url;});
    else f.textContent=url;});
})();

/* pro tools: budget planner (replaces the plain form on the monthly budget page) */
(function(){
  var D=document; if(D.body.getAttribute('data-tool')!=='budget') return;
  var host=D.getElementById('tool'); if(!host) return;
  var LS='ea_budget2', PER={w:['week',52],f:['fortnight',26],m:['month',12],q:['quarter',4],y:['year',1]};
  var COL=['#38bdf8','#34d399','#fbbf24','#f472b6','#a78bfa','#fb923c','#22d3ee'];
  var DEF=[
   ['in','Money coming in',[['Your take-home pay','f'],['Partner\'s take-home pay','f'],['Government payments','f'],['Other income','m']]],
   ['home','Home and bills',[['Rent or home loan payment','f'],['Electricity','q'],['Gas','q'],['Water','q'],['Internet','m'],['Mobile phone','m'],['Home and contents insurance','y']]],
   ['food','Food',[['Groceries','w'],['Eating out and takeaway','w']]],
   ['move','Getting around',[['Fuel','w'],['Public transport','w'],['Car registration and insurance','y'],['Tolls and parking','m'],['Car service and repairs','y']]],
   ['fam','Family and health',[['Child care and school costs','m'],['Health insurance','m'],['Doctor and medicines','m'],['Pets','m']]],
   ['me','Personal',[['Clothes and shoes','m'],['Subscriptions and streaming','m'],['Fun and going out','m'],['Gifts and giving','m']]],
   ['save','Savings you set aside',[['Emergency fund','f'],['Savings goal','f']]]];
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function num(s){var v=parseFloat(String(s==null?'':s).replace(/[^0-9.]/g,''));return isFinite(v)?v:0;}
  function $$(v){var a=Math.abs(v);return (v<0?'-':'')+'$'+a.toLocaleString('en-AU',{maximumFractionDigits:a<100?2:0,minimumFractionDigits:a<100&&a%1?2:0});}
  var S={view:'m',g:DEF.map(function(g){return{id:g[0],n:g[1],r:g[2].map(function(r){return{n:r[0],a:0,p:r[1],c:0};})};})};
  try{var sv=JSON.parse(localStorage.getItem(LS)||'null');if(sv&&sv.g&&sv.g.length===S.g.length){S=sv;}}catch(e){}
  function keep(){try{localStorage.setItem(LS,JSON.stringify(S));}catch(e){}}
  function yr(r){return r.a*PER[r.p][1];}
  function tot(g){return g.r.reduce(function(t,r){return t+yr(r);},0);}
  function per(v){return v/PER[S.view][1];}

  function rowHtml(gi,ri,r){return '<div class="bd-row" data-g="'+gi+'" data-r="'+ri+'">'
    +(r.c?'<input class="bd-n" type="text" maxlength="40" value="'+esc(r.n)+'" aria-label="Name of this item">':'<span class="bd-n">'+esc(r.n)+'</span>')
    +'<span class="pt-money sm"><i>$</i><input class="bd-a" type="text" inputmode="decimal" autocomplete="off" value="'+(r.a||'')+'" aria-label="'+esc(r.n)+' amount"></span>'
    +'<select class="bd-p" aria-label="'+esc(r.n)+' how often">'+['w','f','m','q','y'].map(function(k){return '<option value="'+k+'"'+(k===r.p?' selected':'')+'>a '+PER[k][0]+'</option>';}).join('')+'</select>'
    +(r.c?'<button type="button" class="bd-x" aria-label="Remove '+esc(r.n)+'">Remove</button>':'')+'</div>';}
  function build(){
    host.innerHTML='<section class="pt bd" aria-label="Budget planner"><div class="pt-grid"><div class="pt-in">'
     +S.g.map(function(g,gi){return '<details class="pt-card bd-g"'+(gi<2?' open':'')+' data-g="'+gi+'"><summary><span class="bd-dot" style="background:'+(gi?COL[gi-1]:'#4ade80')+'"></span><b>'+esc(g.n)+'</b><em id="bd-t'+gi+'"></em></summary><div class="bd-rows">'+g.r.map(function(r,ri){return rowHtml(gi,ri,r);}).join('')+'</div><button type="button" class="bd-add" data-g="'+gi+'">Add your own item</button></details>';}).join('')
     +'</div><div class="pt-out" aria-live="polite"><div class="pt-res" id="bd-res"></div>'
     +'<div class="pt-card bd-where"><h2>Where the money goes</h2><div id="bd-chart"></div></div></div></div>'
     +'<div class="pt-card pt-wide"><h2>What stands out</h2><div id="bd-notes" class="bd-notes"></div></div>'
     +'<div class="pt-card pt-wide"><h2>Keep your budget</h2><div class="pt-acts"><button type="button" class="pt-b pri" id="bd-print">Print or save as PDF</button><button type="button" class="pt-b" id="bd-csv">Download as a spreadsheet file</button><button type="button" class="pt-b" id="bd-goal">Plan a savings goal with what is left</button><button type="button" class="pt-b" id="bd-clear">Clear everything</button></div><p class="pt-note" id="bd-msg" role="status">Your numbers save by themselves on this device. LittleGumTree never receives them.</p></div>'
     +'<div class="pt-card pt-wide"><h2>What to do next</h2><ol class="pt-next">'
     +'<li><b>Use real numbers.</b> Check your last three months of bank statements, then fix any guess above.</li>'
     +'<li><b>Start with the biggest bills.</b> See <a href="energy-bills-rebates-nsw.html">energy bill help and rebates</a>, <a href="mobile-plans-compare.html">compare mobile plans</a> and <a href="save.html">every way to spend less</a>.</li>'
     +'<li><b>Check what help you can get.</b> Try <a href="what-help-can-i-get.html">What help can I get?</a> for payments and concessions.</li>'
     +'<li><b>Give the left-over money a job.</b> Open the <a href="savings-goal-calculator.html">savings goal planner</a> and set a date.</li>'
     +'<li><b>Spending more than comes in?</b> Free financial counsellors answer the National Debt Helpline on <a href="tel:1800007007">1800 007 007</a>. Moneysmart also has a free <a href="https://moneysmart.gov.au/budgeting/budget-planner" target="_blank" rel="noopener">budget planner</a>.</li></ol>'
     +'<p class="pt-note">This is a guide from the numbers you type, not financial advice.</p></div></section>';
    seg();render();
  }
  function seg(){var r=D.getElementById('bd-res');}
  function render(){
    var inc=tot(S.g[0]), ex=S.g.slice(1).map(tot), out=ex.reduce(function(a,b){return a+b;},0), left=inc-out, vn=PER[S.view][0];
    S.g.forEach(function(g,gi){var e=D.getElementById('bd-t'+gi);if(e)e.textContent=$$(per(tot(g)))+' a '+vn;});
    var o='<div class="pt-seg sm bd-view" role="group" aria-label="Show amounts for each">'+['w','f','m','y'].map(function(k){return '<button type="button" data-v="'+k+'"'+(k===S.view?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+PER[k][0].charAt(0).toUpperCase()+PER[k][0].slice(1)+'</button>';}).join('')+'</div>';
    if(inc<=0&&out<=0)o+='<p class="pt-big">Type your pay to start</p><p class="pt-sub">Open each group on the left and fill in what you know. Leave the rest blank.</p>';
    else{
      o+='<p class="pt-k">'+(left>=0?'Left over each '+vn:'You are short each '+vn+' by')+'</p><p class="pt-big'+(left<0?' bd-neg':'')+'">'+$$(Math.abs(per(left)))+'</p>'
       +'<div class="pt-stats bd-3"><div><b>'+$$(per(inc))+'</b><span>coming in</span></div><div><b>'+$$(per(out))+'</b><span>going out</span></div><div><b>'+(inc>0?Math.round(out/inc*100)+'%':'-')+'</b><span>of income used</span></div></div>';
      if(inc>0){var p=Math.min(100,out/inc*100);o+='<div class="pt-share '+(left<0?'hi':p>90?'mid':'ok')+'"><div class="pt-bar"><i style="width:'+p.toFixed(0)+'%"></i></div><p>'+(left<0?'<b>More is going out than coming in.</b> Look at the biggest groups below first.':p>90?'<b>Almost all of your income is spoken for.</b> A small cut in one big bill gives you breathing room.':'<b>You have room to save.</b> Give the left-over money a job before it gets spent.')+'</p></div>';}
    }
    D.getElementById('bd-res').innerHTML=o;
    // donut + bars
    var c='';
    if(out>0){var R=54,C=2*Math.PI*R,off=0,arcs='';ex.forEach(function(v,i){if(v<=0)return;var len=C*v/out;arcs+='<circle cx="70" cy="70" r="'+R+'" fill="none" stroke="'+COL[i]+'" stroke-width="22" stroke-dasharray="'+len.toFixed(2)+' '+(C-len).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 70 70)"/>';off+=len;});
      c='<div class="bd-donut"><svg viewBox="0 0 140 140" role="img" aria-label="Ring chart of spending by group">'+arcs+'<text x="70" y="66" text-anchor="middle" class="n">'+$$(per(out))+'</text><text x="70" y="84" text-anchor="middle" class="s">a '+vn+'</text></svg><ul class="bd-leg">'
       +ex.map(function(v,i){return v>0?'<li><span class="bd-dot" style="background:'+COL[i]+'"></span><span>'+esc(S.g[i+1].n)+'</span><b>'+$$(per(v))+'</b><em>'+Math.round(v/out*100)+'%</em></li>':'';}).join('')+'</ul></div>';}
    else c='<p class="pt-note">Your chart appears here once you add some spending.</p>';
    D.getElementById('bd-chart').innerHTML=c;
    // notes
    var all=[];S.g.slice(1,6).forEach(function(g){g.r.forEach(function(r){if(yr(r)>0)all.push([r.n,yr(r)]);});});all.sort(function(a,b){return b[1]-a[1];});
    var n='';
    if(all.length){n+='<div class="bd-note"><b>Your biggest costs</b><ol>'+all.slice(0,3).map(function(x){return '<li>'+esc(x[0])+': '+$$(per(x[1]))+' a '+vn+(inc>0?' ('+Math.round(x[1]/inc*100)+'% of income)':'')+'</li>';}).join('')+'</ol></div>';}
    var housing=S.g[1].r[0]?yr(S.g[1].r[0]):0;
    if(inc>0&&housing>0)n+='<div class="bd-note"><b>Rent or home loan</b><p>'+Math.round(housing/inc*100)+'% of your income goes on your rent or home loan payment.</p></div>';
    var sav=tot(S.g[6]);
    if(inc>0)n+='<div class="bd-note"><b>Savings</b><p>'+(sav>0?'You set aside '+$$(per(sav))+' a '+vn+', which is '+Math.round(sav/inc*100)+'% of your income.':'Nothing is set aside for savings yet.')+(left>0?' You could add up to '+$$(per(left))+' more a '+vn+'.':'')+'</p></div>';
    var small=all.filter(function(x){return /subscription|eating out|fun/i.test(x[0]);}).reduce(function(t,x){return t+x[1];},0);
    if(small>0)n+='<div class="bd-note"><b>Small things add up</b><p>Eating out, subscriptions and fun come to '+$$(small)+' a year.</p></div>';
    D.getElementById('bd-notes').innerHTML=n||'<p class="pt-note">Fill in your numbers and this part will point out what matters most.</p>';
    keep();
  }
  host.addEventListener('input',function(e){var t=e.target,row=t.closest('.bd-row');if(!row)return;var r=S.g[+row.getAttribute('data-g')].r[+row.getAttribute('data-r')];
    if(t.classList.contains('bd-a'))r.a=num(t.value);else if(t.classList.contains('bd-n'))r.n=t.value.slice(0,40);else return;render();});
  host.addEventListener('change',function(e){var t=e.target,row=t.closest('.bd-row');if(row&&t.classList.contains('bd-p')){S.g[+row.getAttribute('data-g')].r[+row.getAttribute('data-r')].p=t.value;render();}});
  host.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!host.contains(b))return;var msg=D.getElementById('bd-msg');
    if(b.classList.contains('bd-add')){var gi=+b.getAttribute('data-g'),g=S.g[gi];g.r.push({n:'My item',a:0,p:'m',c:1});var w=b.previousElementSibling;w.insertAdjacentHTML('beforeend',rowHtml(gi,g.r.length-1,g.r[g.r.length-1]));var inp=w.lastElementChild.querySelector('input.bd-n');inp.focus();inp.select();keep();}
    else if(b.classList.contains('bd-x')){var row=b.closest('.bd-row'),g2=+row.getAttribute('data-g');S.g[g2].r.splice(+row.getAttribute('data-r'),1);var open=[].map.call(host.querySelectorAll('.bd-g'),function(d){return d.open;});build();[].forEach.call(host.querySelectorAll('.bd-g'),function(d,i){d.open=open[i];});}
    else if(b.parentNode.classList.contains('bd-view')){S.view=b.getAttribute('data-v');render();}
    else if(b.id==='bd-print'){[].forEach.call(host.querySelectorAll('.bd-g'),function(d){d.open=true;});D.documentElement.classList.add('ptool');host.classList.add('printme');window.print();setTimeout(function(){D.documentElement.classList.remove('ptool');host.classList.remove('printme');},800);}
    else if(b.id==='bd-csv'){var rows=[['Group','Item','Amount','How often','Each year']];S.g.forEach(function(g){g.r.forEach(function(r){if(r.a>0)rows.push([g.n,r.n,r.a,'a '+PER[r.p][0],Math.round(yr(r)*100)/100]);});});var t=rows.map(function(x){return x.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"';}).join(',');}).join('\r\n'),a=D.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+t],{type:'text/csv'}));a.download='my-budget.csv';D.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);msg.textContent='Saved as my-budget.csv. It opens in Excel or Google Sheets.';}
    else if(b.id==='bd-goal'){var left=(tot(S.g[0])-S.g.slice(1).map(tot).reduce(function(x,y){return x+y;},0))/26;location.href='savings-goal-calculator.html'+(left>0?'?c=f&a='+Math.floor(left):'');}
    else if(b.id==='bd-clear'){if(b.getAttribute('data-sure')){S.g.forEach(function(g){g.r=g.r.filter(function(r){return !r.c;});g.r.forEach(function(r){r.a=0;});});build();D.getElementById('bd-msg').textContent='Cleared.';}else{b.setAttribute('data-sure','1');b.textContent='Press again to clear everything';}}
  });
  build();
})();

/* pro tools: unit price comparer (replaces the plain form on the unit price page) */
(function(){
  var D=document; if(D.body.getAttribute('data-tool')!=='unitp') return;
  var host=D.getElementById('tool'); if(!host) return;
  var LS='ea_unitp', U={g:['w',1],kg:['w',1000],mL:['v',1],L:['v',1000],each:['c',1]}, L4=['A','B','C','D'];
  var BASE={w:['kg',1000,'100 g',100],v:['litre',1000,'100 mL',100],c:['item',1,'100 items',100]};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function num(s){var v=parseFloat(String(s==null?'':s).replace(/[^0-9.]/g,''));return isFinite(v)?v:0;}
  function $$(v){var a=Math.abs(v);return '$'+a.toLocaleString('en-AU',{minimumFractionDigits:2,maximumFractionDigits:a<1?3:2});}
  var S={what:'',p:[{n:'',price:0,size:0,u:'g',q:1},{n:'',price:0,size:0,u:'g',q:1}]};
  (function(){var q=new URLSearchParams(location.search),d=q.get('d');if(q.get('w'))S.what=q.get('w').slice(0,40);
    if(d){var a=d.split('~').slice(0,4).map(function(x){var f=x.split('_');return{n:(f[4]||'').slice(0,30),price:num(f[0]),size:num(f[1]),u:U[f[2]]?f[2]:'g',q:Math.max(1,Math.round(num(f[3]))||1)};});if(a.length>=2)S.p=a;}
    else{[['p1','s1'],['p2','s2'],['p3','s3']].forEach(function(k,i){if(q.get(k[0])){if(!S.p[i])S.p[i]={n:'',price:0,size:0,u:'g',q:1};S.p[i].price=num(q.get(k[0]));S.p[i].size=num(q.get(k[1]));}});}
  })();
  function card(i,p){return '<div class="pt-card up-p" data-i="'+i+'"><div class="up-h"><span class="up-l">'+L4[i]+'</span><input class="up-n" type="text" maxlength="30" placeholder="Brand or shop (optional)" value="'+esc(p.n)+'" aria-label="Name of pack '+L4[i]+'">'+(i>1?'<button type="button" class="up-x" aria-label="Remove pack '+L4[i]+'">Remove</button>':'')+'</div>'
    +'<div class="up-f"><label class="pt-f"><span>Price on the shelf</span><span class="pt-money"><i>$</i><input class="up-price" type="text" inputmode="decimal" autocomplete="off" value="'+(p.price||'')+'"></span></label>'
    +'<label class="pt-f"><span>Size of one pack</span><input class="up-size" type="text" inputmode="decimal" autocomplete="off" value="'+(p.size||'')+'"></label>'
    +'<label class="pt-f"><span>Unit</span><select class="up-u">'+[['g','grams (g)'],['kg','kilograms (kg)'],['mL','millilitres (mL)'],['L','litres (L)'],['each','items (rolls, tablets, sheets)']].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===p.u?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>'
    +'<label class="pt-f"><span>Packs for that price</span><select class="up-q">'+[1,2,3,4,5,6].map(function(n){return '<option value="'+n+'"'+(n===p.q?' selected':'')+'>'+(n===1?'1 pack':n+' packs (a "'+n+' for" offer)')+'</option>';}).join('')+'</select></label></div></div>';}
  function build(){
    host.innerHTML='<section class="pt up" aria-label="Unit price comparer"><div class="pt-card"><h2>What are you comparing?</h2><div class="pt-chips" id="up-pre">'+['Rice','Milk','Laundry liquid','Toilet paper','Nappies','Cooking oil','Coffee','Dishwasher tablets'].map(function(x){return '<button type="button">'+x+'</button>';}).join('')+'</div><label class="pt-f"><span>Product (optional)</span><input id="up-what" type="text" maxlength="40" value="'+esc(S.what)+'" placeholder="For example basmati rice"></label></div>'
     +'<div class="up-grid" id="up-grid">'+S.p.map(function(p,i){return card(i,p);}).join('')+'</div>'
     +(S.p.length<4?'<button type="button" class="bd-add up-add" id="up-add">Add another pack</button>':'')
     +'<div class="pt-out" aria-live="polite"><div class="pt-res" id="up-res"></div></div>'
     +'<div class="pt-card pt-wide"><h2>Keep this comparison</h2><div class="pt-acts"><button type="button" class="pt-b pri" id="up-save">Save on this device</button><button type="button" class="pt-b" id="up-share">Share this comparison</button></div><p class="pt-note" id="up-msg" role="status"></p><div id="up-mine"></div></div>'
     +'<div class="pt-card pt-wide"><h2>Shop smarter</h2><ol class="pt-next"><li><b>Read the small number on the shelf label.</b> Most supermarkets, large grocery stores and online grocery stores must show a unit price beside the selling price. Smaller shops do not have to. See <a href="https://www.accc.gov.au/consumers/groceries/grocery-unit-prices" target="_blank" rel="noopener">grocery unit prices on the ACCC website</a>.</li><li><b>Check the units match.</b> One label may show a price per 100 g and the next per kg. This tool converts them for you.</li><li><b>Test every special.</b> A smaller pack on special can beat a bigger one, and a "2 for" offer is not always cheaper per unit.</li><li><b>Only buy big if you will use it.</b> Food you throw away costs more than the saving.</li><li><b>More ways to save:</b> <a href="groceries-shopping-australia.html">groceries and shopping guide</a>, <a href="deals.html">today\'s deals</a> and the <a href="monthly-budget-calculator.html">budget planner</a>.</li></ol><p class="pt-note">This compares price for the amount you get. It does not judge quality or taste.</p></div></section>';
    render(); mine();
  }
  function calc(){return S.p.map(function(p,i){var t=U[p.u],amt=p.size*t[1]*p.q;return{i:i,ok:p.price>0&&p.size>0,kind:t[0],amt:amt,per:amt>0?p.price/amt:0,p:p};});}
  function render(){
    var R=calc().filter(function(r){return r.ok;}), o='', el=D.getElementById('up-res');
    if(R.length<1)o='<p class="pt-big">Type a price and a size</p><p class="pt-sub">Fill in at least two packs to see which one gives you more for your money.</p>';
    else{var kinds={};R.forEach(function(r){kinds[r.kind]=1;});
      if(Object.keys(kinds).length>1)o='<p class="pt-big">The units do not match</p><p class="pt-sub">One pack is measured by weight and another by volume or by item. Choose the same kind of unit for every pack.</p>';
      else{var b=BASE[R[0].kind],small=R.every(function(r){return r.per*b[1]>=20;}),mul=small?b[3]:b[1],lab=small?b[2]:b[0];
        if(R[0].kind==='c'){mul=1;lab='item';}
        R.sort(function(x,y){return x.per-y.per;});var best=R[0],worst=R[R.length-1],max=worst.per||1;
        var nm=function(r){return 'Pack '+L4[r.i]+(r.p.n?' ('+esc(r.p.n)+')':'');};
        if(R.length<2)o='<p class="pt-k">'+nm(best)+' costs</p><p class="pt-big">'+$$(best.per*mul)+' <small>per '+lab+'</small></p><p class="pt-sub">Add a second pack to compare.</p>';
        else{var tie=Math.abs(worst.per-best.per)/best.per<0.005;
          o='<p class="pt-k">'+(S.what?esc(S.what)+': ':'')+(tie?'these cost the same for what you get':'the best value is')+'</p><p class="pt-big">'+(tie?'No difference':nm(best))+'</p>'
           +(tie?'':'<p class="pt-sub">'+$$(best.per*mul)+' per '+lab+', which is '+Math.round((1-best.per/worst.per)*100)+'% less than the dearest.</p>')
           +'<div class="up-bars">'+R.map(function(r,k){var dear=k?Math.round((r.per/best.per-1)*100):0;return '<div class="up-bar'+(k===0&&!tie?' best':'')+'"><div class="up-bt"><b>'+nm(r)+'</b><span>'+$$(r.per*mul)+' per '+lab+'</span></div><div class="pt-bar"><i style="width:'+Math.max(6,r.per/max*100).toFixed(0)+'%"></i></div><em>'+(k===0?(tie?'Same value':'Best value'):dear<1?'About the same':dear+'% dearer for the same amount')+(r.p.q>1?'. Price is for '+r.p.q+' packs':'')+'</em></div>';}).join('')+'</div>';
          if(!tie){var one=best.p.size*U[best.p.u][1],sv=(worst.per-best.per)*one;o+='<div class="pt-share ok"><p><b>What it adds up to.</b> For the amount in one pack '+L4[best.i]+', you pay '+$$(sv)+' less than with pack '+L4[worst.i]+'. Buy that much every week and it is about '+$$(sv*52).replace(/\.\d+$/,'')+' a year.</p></div>';}
        }
      }
    }
    el.innerHTML=o;
  }
  function load(){try{return JSON.parse(localStorage.getItem(LS)||'[]')||[];}catch(e){return [];}}
  function link(){return location.href.split(/[?#]/)[0]+'?'+(S.what?'w='+encodeURIComponent(S.what)+'&':'')+'d='+S.p.map(function(p){return [p.price,p.size,p.u,p.q,encodeURIComponent(p.n.replace(/[~_]/g,' '))].join('_');}).join('~');}
  function mine(){var a=load(),h='';if(a.length){h='<h3>Saved comparisons</h3>';a.forEach(function(x,i){h+='<div class="pt-g"><div class="pt-gh"><b>'+esc(x.t)+'</b><span>'+esc(x.r)+'</span></div><div class="pt-ga"><button type="button" data-a="open" data-k="'+i+'">Open</button><button type="button" data-a="del" data-k="'+i+'">Remove</button></div></div>';});}D.getElementById('up-mine').innerHTML=h;}
  host.addEventListener('input',function(e){var t=e.target,c=t.closest('.up-p');if(t.id==='up-what'){S.what=t.value.slice(0,40);render();return;}if(!c)return;var p=S.p[+c.getAttribute('data-i')];
    if(t.classList.contains('up-price'))p.price=num(t.value);else if(t.classList.contains('up-size'))p.size=num(t.value);else if(t.classList.contains('up-n'))p.n=t.value.slice(0,30);else return;render();});
  host.addEventListener('change',function(e){var t=e.target,c=t.closest('.up-p');if(!c)return;var p=S.p[+c.getAttribute('data-i')];if(t.classList.contains('up-u')){p.u=t.value;render();}else if(t.classList.contains('up-q')){p.q=+t.value;render();}});
  host.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!host.contains(b))return;var msg=D.getElementById('up-msg');
    if(b.parentNode.id==='up-pre'){S.what=b.textContent;D.getElementById('up-what').value=S.what;render();}
    else if(b.id==='up-add'){if(S.p.length<4){S.p.push({n:'',price:0,size:0,u:S.p[0].u,q:1});build();var cs=host.querySelectorAll('.up-p');cs[cs.length-1].querySelector('.up-price').focus();}}
    else if(b.classList.contains('up-x')){S.p.splice(+b.closest('.up-p').getAttribute('data-i'),1);build();}
    else if(b.id==='up-save'){var big=host.querySelector('#up-res .pt-big'),a=load();if(S.p.filter(function(p){return p.price>0&&p.size>0;}).length<2){msg.textContent='Fill in two packs first.';return;}a.unshift({t:S.what||'Comparison',r:big?big.textContent:'',u:link()});try{localStorage.setItem(LS,JSON.stringify(a.slice(0,20)));msg.textContent='Saved on this device.';}catch(er){msg.textContent='Your browser would not save it. Private browsing can block this.';}mine();}
    else if(b.id==='up-share'){var u=link();if(navigator.share)navigator.share({title:'Which pack is cheaper?',url:u}).catch(function(){});else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(function(){msg.textContent='Link copied. Paste it in a message.';},function(){msg.textContent=u;});else msg.textContent=u;}
    else if(b.getAttribute('data-a')){var arr=load(),k=+b.getAttribute('data-k');if(b.getAttribute('data-a')==='open'){if(arr[k])location.href=arr[k].u;}else{arr.splice(k,1);try{localStorage.setItem(LS,JSON.stringify(arr));}catch(er){}mine();}}
  });
  build();
})();

/* A to Z hub for a state (13 Dec): everything a person new to the place needs, from official links already checked on this site. */
(function(){
  var box=document.getElementById('azhub'); if(!box) return;
  var st=box.getAttribute('data-st'), D={"nsw":{"Check a builder or tradie licence":[["https://www.service.nsw.gov.au/transaction/check-builder-or-tradespersons-licence","Service NSW: check a licence"]],"Fines and tolls":[["https://www.revenue.nsw.gov.au","Revenue NSW: fines"],["https://www.linkt.com.au","Linkt (Sydney toll roads)"]],"Licences, rego and road rules":[["https://www.service.nsw.gov.au","Service NSW"],["https://www.transport.nsw.gov.au","Transport for NSW: roads"]],"Renting rules and bonds":[["https://www.fairtrading.nsw.gov.au/housing-and-property/renting","NSW Fair Trading: renting"],["renting-in-nsw-rules.html","Renting in NSW (our guide)"]],"Buying a home: duty and grants":[["https://www.revenue.nsw.gov.au","Revenue NSW"],["nsw-first-home-buyer-stamp-duty.html","First home buyers in NSW (our guide)"]],"Public holidays and school terms":[["https://www.fairwork.gov.au/employment-conditions/public-holidays/2027-public-holidays","Fair Work: 2027 public holidays (all states)"]],"Things to see, parks and getting around":[["https://www.visitnsw.com","Visit NSW"],["https://www.nationalparks.nsw.gov.au","NSW National Parks"],["https://transportnsw.info","Transport NSW trip planner"]],"Storms, floods, fires and warnings":[["https://www.ses.nsw.gov.au","NSW SES"],["https://www.rfs.nsw.gov.au","NSW Rural Fire Service"]],"Power bill help and concessions":[["https://www.energy.nsw.gov.au","Energy NSW: rebates"],["energy-bills-rebates-nsw.html","Energy bills in NSW (our guide)"]],"Schools and enrolment":[["https://education.nsw.gov.au","NSW Department of Education"]]},"vic":{"Check a builder or tradie licence":[["https://www.consumer.vic.gov.au","Consumer Affairs Victoria"]],"Fines and tolls":[["https://online.fines.vic.gov.au","Fines Victoria: pay a fine"],["https://www.linkt.com.au","Linkt (CityLink)"],["https://www.eastlink.com.au","EastLink"]],"Licences, rego and road rules":[["https://www.vicroads.vic.gov.au","VicRoads"]],"Renting rules and bonds":[["https://www.consumer.vic.gov.au/housing/renting","Consumer Affairs Victoria: renting"],["https://rentalbonds.vic.gov.au","Residential Tenancies Bond Authority"]],"Buying a home: duty and grants":[["https://www.sro.vic.gov.au","State Revenue Office Victoria"]],"Public holidays and school terms":[["https://www.fairwork.gov.au/employment-conditions/public-holidays/2027-public-holidays","Fair Work: 2027 public holidays (all states)"]],"Things to see, parks and getting around":[["https://www.visitvictoria.com","Visit Victoria"],["https://www.parks.vic.gov.au","Parks Victoria"],["https://www.ptv.vic.gov.au","Public Transport Victoria"]],"Storms, floods, fires and warnings":[["https://emergency.vic.gov.au","VicEmergency"],["https://www.ses.vic.gov.au","VIC SES"]],"Power bill help and concessions":[["https://compare.energy.vic.gov.au","Victorian Energy Compare"],["living-in-victoria-guide.html","Living in Victoria (our guide)"]],"Schools and enrolment":[["https://www.vic.gov.au/education","Victorian Department of Education"]]},"qld":{"Check a builder or tradie licence":[["https://www.qbcc.qld.gov.au","QBCC: check a licence"]],"Fines and tolls":[["https://www.qld.gov.au/law/fines-and-penalties","Queensland Government: fines and penalties"],["https://www.linkt.com.au","Linkt (Brisbane toll roads)"]],"Licences, rego and road rules":[["https://www.qld.gov.au/transport","Queensland Government: transport and motoring"]],"Renting rules and bonds":[["https://www.rta.qld.gov.au","Residential Tenancies Authority"]],"Buying a home: duty and grants":[["https://qro.qld.gov.au","Queensland Revenue Office"]],"Public holidays and school terms":[["https://www.fairwork.gov.au/employment-conditions/public-holidays/2027-public-holidays","Fair Work: 2027 public holidays (all states)"]],"Things to see, parks and getting around":[["https://www.queensland.com","Queensland tourism"],["https://parks.qld.gov.au","Queensland national parks"],["https://translink.com.au","Translink"]],"Storms, floods, fires and warnings":[["https://www.disaster.qld.gov.au","Queensland disaster information"],["https://www.ses.qld.gov.au","QLD SES"]],"Power bill help and concessions":[["https://www.qld.gov.au/community/cost-of-living-support","Queensland Government: concessions"]],"Schools and enrolment":[["https://education.qld.gov.au","Queensland Department of Education"]]},"wa":{"Check a builder or tradie licence":[["https://www.commerce.wa.gov.au/building-and-energy","WA Building and Energy"]],"Fines and tolls":[["https://www.wa.gov.au","WA Government (no toll roads in WA)"]],"Licences, rego and road rules":[["https://www.transport.wa.gov.au","WA Department of Transport: licensing"]],"Renting rules and bonds":[["https://www.commerce.wa.gov.au/consumer-protection","WA Consumer Protection: renting"]],"Buying a home: duty and grants":[["https://www.wa.gov.au","WA Government"]],"Public holidays and school terms":[["https://www.fairwork.gov.au/employment-conditions/public-holidays/2027-public-holidays","Fair Work: 2027 public holidays (all states)"]],"Things to see, parks and getting around":[["https://www.westernaustralia.com","Tourism Western Australia"],["https://exploreparks.dbca.wa.gov.au","Explore Parks WA"],["https://www.transperth.wa.gov.au","Transperth"]],"Storms, floods, fires and warnings":[["https://www.emergency.wa.gov.au","Emergency WA"],["https://www.dfes.wa.gov.au","DFES"]],"Power bill help and concessions":[["https://www.wa.gov.au","WA Government"],["living-in-western-australia-guide.html","Living in WA (our guide)"]],"Schools and enrolment":[["https://www.education.wa.edu.au","WA Department of Education"]]},"sa":{"Check a builder or tradie licence":[["https://www.cbs.sa.gov.au","Consumer and Business Services"]],"Fines and tolls":[["https://www.fines.sa.gov.au","Fines SA (no toll roads in SA)"]],"Licences, rego and road rules":[["https://www.sa.gov.au/topics/driving-and-transport","SA Government: driving and transport"]],"Renting rules and bonds":[["https://www.cbs.sa.gov.au","Consumer and Business Services: renting"]],"Buying a home: duty and grants":[["https://www.revenuesa.sa.gov.au","RevenueSA"]],"Public holidays and school terms":[["https://www.fairwork.gov.au/employment-conditions/public-holidays/2027-public-holidays","Fair Work: 2027 public holidays (all states)"]],"Things to see, parks and getting around":[["https://southaustralia.com","South Australia tourism"],["https://www.parks.sa.gov.au","National Parks and Wildlife SA"],["https://www.adelaidemetro.com.au","Adelaide Metro"]],"Storms, floods, fires and warnings":[["https://www.alert.sa.gov.au","Alert SA"],["https://www.ses.sa.gov.au","SA SES"]],"Power bill help and concessions":[["https://www.sa.gov.au/topics/care-and-support/concessions","SA Government: concessions"]],"Schools and enrolment":[["https://www.education.sa.gov.au","SA Department for Education"]]},"tas":{"Check a builder or tradie licence":[["https://www.cbos.tas.gov.au","CBOS: licensing"]],"Fines and tolls":[["https://www.tas.gov.au","Tasmanian Government (no toll roads in Tasmania)"]],"Licences, rego and road rules":[["https://www.transport.tas.gov.au","Transport Tasmania"]],"Renting rules and bonds":[["https://www.cbos.tas.gov.au","CBOS: renting"],["https://www.service.tas.gov.au/services/housing-and-property/renting-a-home/pay-a-rental-bond/","Pay a rental bond"]],"Buying a home: duty and grants":[["https://www.sro.tas.gov.au","State Revenue Office Tasmania"]],"Public holidays and school terms":[["https://www.fairwork.gov.au/employment-conditions/public-holidays/2027-public-holidays","Fair Work: 2027 public holidays (all states)"]],"Things to see, parks and getting around":[["https://www.discovertasmania.com.au","Discover Tasmania"],["https://parks.tas.gov.au","Parks and Wildlife Tasmania"],["https://www.metrotas.com.au","Metro Tasmania"]],"Storms, floods, fires and warnings":[["https://www.alert.tas.gov.au","TasALERT"],["https://www.ses.tas.gov.au","Tasmania SES"]],"Power bill help and concessions":[["https://www.concessions.tas.gov.au","Tasmanian concessions"]],"Schools and enrolment":[["https://www.decyp.tas.gov.au","Department for Education, Children and Young People"]]},"act":{"Check a builder or tradie licence":[["https://www.accesscanberra.act.gov.au","Access Canberra: licensing"]],"Fines and tolls":[["https://www.accesscanberra.act.gov.au","Access Canberra (no toll roads in the ACT)"]],"Licences, rego and road rules":[["https://www.accesscanberra.act.gov.au","Access Canberra: licences and rego"]],"Renting rules and bonds":[["https://www.act.gov.au/housing-planning-and-property/renting","ACT Government: renting"],["https://www.revenue.act.gov.au/rental-bonds","ACT rental bonds"]],"Buying a home: duty and grants":[["https://www.revenue.act.gov.au","ACT Revenue Office"]],"Public holidays and school terms":[["https://www.fairwork.gov.au/employment-conditions/public-holidays/2027-public-holidays","Fair Work: 2027 public holidays (all states)"]],"Things to see, parks and getting around":[["https://visitcanberra.com.au","Visit Canberra"],["https://www.transport.act.gov.au","Transport Canberra"]],"Storms, floods, fires and warnings":[["https://esa.act.gov.au","ACT Emergency Services Agency"]],"Power bill help and concessions":[["https://www.revenue.act.gov.au/community-assistance/utilities-concession","ACT energy rebate"]],"Schools and enrolment":[["https://www.education.act.gov.au","ACT Education"]]},"nt":{"Check a builder or tradie licence":[["https://nt.gov.au","NT Government"]],"Fines and tolls":[["https://nt.gov.au/law","NT Government: fines (no toll roads in the NT)"]],"Licences, rego and road rules":[["https://nt.gov.au/driving","NT Government: driving"],["https://nt.gov.au/driving/licence/new-nt-residents-and-visitors/transfer-your-overseas-licence","Transfer an overseas licence (NT)"]],"Renting rules and bonds":[["https://consumeraffairs.nt.gov.au/for-consumers/residential-tenancies","NT Consumer Affairs: renting"]],"Buying a home: duty and grants":[["https://nt.gov.au","NT Government"]],"Public holidays and school terms":[["https://www.fairwork.gov.au/employment-conditions/public-holidays/2027-public-holidays","Fair Work: 2027 public holidays (all states)"]],"Things to see, parks and getting around":[["https://northernterritory.com","Northern Territory tourism"],["https://nt.gov.au/parks","NT parks"],["https://nt.gov.au/driving/public-transport-cycling","NT public buses"]],"Storms, floods, fires and warnings":[["https://pfes.nt.gov.au","NT Police, Fire and Emergency Services"]],"Power bill help and concessions":[["https://nt.gov.au/community/concessions-and-payments/nt-concession-scheme","NT Concession Scheme"]],"Schools and enrolment":[["https://education.nt.gov.au","NT Department of Education"]]}}, N={"nsw":"New South Wales","vic":"Victoria","qld":"Queensland","wa":"Western Australia","sa":"South Australia","tas":"Tasmania","act":"the ACT","nt":"the Northern Territory"}, F={"nsw":"living-in-nsw-guide.html","vic":"living-in-victoria-guide.html","qld":"living-in-queensland-guide.html","wa":"living-in-western-australia-guide.html","sa":"living-in-south-australia-guide.html","tas":"living-in-tasmania-guide.html","act":"living-in-the-act-guide.html","nt":"living-in-northern-territory-guide.html"}, S=D[st]; if(!S) return;
  function el(t,c,x){var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e;}
  function links(k){return (S[k]||[]).slice();}
  var T=[
    ['Rules that are different here','Road rules, licence and registration change from state to state.',links('Licences, rego and road rules').concat(links('Fines and tolls')),[['driving-schools-learner-licence.html','Licences and learning to drive']]],
    ['Places to see','The best known places, parks and how to get around.',links('Things to see, parks and getting around'),[['tour-australia-guide.html#tour-'+st,'Tour guide for '+N[st]]]],
    ['Finding work','Search jobs by suburb on the government job site, then check pay rules.',[['https://www.workforceaustralia.gov.au/','Workforce Australia: job search'],['https://www.fairwork.gov.au/','Fair Work: pay and rights']],[['jobs-work-directory-australia.html','Jobs and work A to Z']]],
    ['Renting a home','Bonds, notice periods and rent rules are set by each state.',links('Renting rules and bonds'),[['renting-in-australia-find-apply.html','How to find and apply for a rental']]],
    ['Buying a home','Duty and first home buyer help differ in every state.',links('Buying a home: duty and grants'),[]],
    ['Buying and running a car','Check a used car before you pay, then transfer the registration.',[['https://www.ppsr.gov.au/','PPSR: check a car is not under finance']],[['buying-a-used-car-rego-ppsr.html','Buying a used car: checks and rego'],['buying-a-used-car-rego-ppsr.html#paying','Car loans and novated leases explained']]],
    ['Schools','Enrolment, zones and term dates.',links('Schools and enrolment').concat(links('Public holidays and school terms')),[['study-tafe-schools.html','Schools, TAFE and study']]],
    ['Health care','Find a GP, pharmacy or hospital, or call a nurse for advice.',[['https://www.healthdirect.gov.au/australian-health-services','healthdirect: find a health service']],[['health-directory-australia.html','Health A to Z']]],
    ['Power and bills','Rebates and concessions are run by each state.',links('Power bill help and concessions'),[['electricity-bill-checker.html','Electricity bill checker']]],
    ['Tradies and repairs','Check a licence before anyone starts work.',links('Check a builder or tradie licence'),[]],
    ['Warnings and emergencies','Fire, flood and storm warnings for this state. In danger, call 000.',links('Storms, floods, fires and warnings'),[['emergency-numbers-australia.html','Emergency numbers']]]
  ];
  box.className='azhub';
  box.appendChild(el('h2',null,'New to '+N[st]+'? Everything from A to Z'));
  box.appendChild(el('p','mut','Moving here, visiting or changing suburb: start with your suburb, then open the topic you need. Outside links go to the official website.'));
  var f=el('form','azsub'), lab=el('label','ppf'), inp=el('input'); lab.appendChild(el('span','ppfl','Your suburb or town in '+N[st])); inp.placeholder='For example Parramatta'; inp.maxLength=40; inp.autocomplete='address-level2'; lab.appendChild(inp); f.appendChild(lab);
  var row=el('div','azgo'); f.appendChild(row);
  var ST=st.toUpperCase();
  [['Services near it',function(p){return 'near-me.html?place='+encodeURIComponent(p+' '+ST);},0],['Things to do',function(p){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('things to do in '+p+' '+ST);},1],['Homes to rent',function(p){return 'https://www.google.com/search?q='+encodeURIComponent('homes to rent in '+p+' '+ST);},1],['Jobs',function(p){return 'https://www.google.com/search?q='+encodeURIComponent('jobs in '+p+' '+ST);},1],['Local council',function(p){return 'https://www.google.com/search?q='+encodeURIComponent(p+' '+ST+' local council official site');},1]].forEach(function(b){
    var bt=el('button','chip',b[0]); bt.type='button'; bt.onclick=function(){var p=inp.value.replace(/[^A-Za-z0-9 ,'-]/g,'').trim(); if(!p){inp.focus(); note.textContent='Type a suburb or town first.'; return;} note.textContent=b[2]?'Opens Google in a new tab.':''; var u=b[1](p); if(b[2]) window.open(u,'_blank','noopener'); else location.href=u;}; row.appendChild(bt);});
  var note=el('p','mut aznote'); note.setAttribute('role','status'); f.appendChild(note);
  f.addEventListener('submit',function(e){e.preventDefault(); row.firstChild.click();});
  box.appendChild(f);
  var grid=el('div','azgrid');
  T.forEach(function(t){ if(!t[2].length && !t[3].length) return; var c=el('article','azcard'); c.appendChild(el('h3',null,t[0])); c.appendChild(el('p',null,t[1])); var ul=el('ul');
    var seen={}; t[2].forEach(function(l){ if(seen[l[0]]) return; seen[l[0]]=1; var li=el('li'), a=el('a',null,l[1].replace(/ \(our guide\)$/,'')); a.href=l[0]; if(/^https?:/.test(l[0])){a.target='_blank'; a.rel='noopener'; a.className='azout';} li.appendChild(a); ul.appendChild(li);});
    t[3].forEach(function(l){ if(seen[l[0]]) return; var li=el('li'), a=el('a','azin',l[1]); a.href=l[0]; li.appendChild(a); ul.appendChild(li);});
    c.appendChild(ul); grid.appendChild(c);});
  box.appendChild(grid);
  var oth=el('p','azother'); oth.appendChild(el('b',null,'Another state: ')); Object.keys(F).forEach(function(k){ if(k===st) return; var a=el('a',null,k.toUpperCase()); a.href=F[k]+'#azhub'; oth.appendChild(a);}); box.appendChild(oth);
})();

/* Home hero reel (13 Dec): one moving frame of places, like a short film made from photos. */
(function(){
  var R=document.getElementById('reel'); if(!R) return;
  var S=[].slice.call(R.querySelectorAll('.rs')), B=[].slice.call(R.querySelectorAll('.rbars i')), pp=R.querySelector('.rpp'), wash=R.querySelector('.rwash');
  if(!R.querySelector('.rshine')){var sh=document.createElement('span'); sh.className='rshine'; sh.setAttribute('aria-hidden','true'); var gl=document.createElement('span'); gl.className='rglow'; gl.setAttribute('aria-hidden','true'); R.appendChild(gl); R.appendChild(sh);}
  var i=0, DUR=6000, t=null, paused=false, still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  R.style.setProperty('--rd',DUR+'ms');
  function show(n,dir){
    var prev=S[i]; i=(n+S.length)%S.length; var cur=S[i];
    S.forEach(function(s){s.classList.remove('on','out','fromL','fromR','tr1','tr2','tr3','f2','f3');});
    if(prev&&prev!==cur) prev.classList.add('out');
    cur.classList.add('on',dir<0?'fromL':'fromR'); if(dir>0&&i%4) cur.classList.add('tr'+(i%4)); if(i%3) cur.classList.add('f'+(i%3+1));
    var im=cur.querySelector('img'); if(im.loading==='lazy') im.loading='eager';
    var nx=S[(i+1)%S.length].querySelector('img'); if(nx.loading==='lazy') nx.loading='eager';
    R.style.setProperty('--c1',cur.getAttribute('data-c1')); R.style.setProperty('--c2',cur.getAttribute('data-c2'));
    R.style.setProperty('--rd',dur()+'ms');
    B.forEach(function(b,k){b.className=k<i?'done':k===i?'run':'';});
    if(wash&&!still){wash.classList.remove('go'); void wash.offsetWidth; wash.classList.add('go');}
    R.classList.toggle('alt',i%2===1);
    syncVid(prev);
  }
  var V=R.querySelector('.rvid'), VS=S.map(function(s){var a=s.getAttribute('data-v'); return a==null?null:parseFloat(a);}), VEND=V?parseFloat(V.getAttribute('data-end')):0, vAuto=false;
  var vFail=false, vChk=null;
  function isV(k){return V&&VS[k]!=null;}
  function vEnd(k){for(var n=k+1;n<S.length;n++){if(VS[n]!=null) return VS[n];} return VEND;}
  function dur(){return isV(i)?Math.round((vEnd(i)-VS[i])*1000):DUR;}
  function syncVid(prev){
    if(!V) return;
    if(isV(i)&&!still){
      if(!V.src) V.src=V.getAttribute('data-src');
      if(!vAuto){
        var want=VS[i], at=i; vFail=false;
        try{V.currentTime=want;}catch(e){}
        clearTimeout(vChk); vChk=setTimeout(function(){
          if(i!==at) return;
          if(Math.abs(V.currentTime-want)>2.5&&V.currentTime<want-0.5||V.currentTime>vEnd(at)+0.5){ vFail=true; V.pause(); R.classList.remove('vready'); tick(); }
        },900);
      }
      vAuto=false;
      if(!paused){var p=V.play(); if(p&&p.catch) p.catch(function(){});}
      R.classList.add('vslide');
    } else { V.pause(); R.classList.remove('vslide'); }
  }
  if(V){
    V.addEventListener('playing',function(){if(!vFail) R.classList.add('vready');});
    var vStep=function(){
      if(!isV(i)||paused||vFail) return; var t=V.currentTime, e=vEnd(i);
      /* change the caption as the film's own dissolve begins, so words and picture move together */
      if(t>=e-0.5||V.ended){ vAuto=isV((i+1)%S.length)&&VS[(i+1)%S.length]===e; show(i+1,1); tick(); }
    };
    V.addEventListener('timeupdate',vStep);
    (function loop(){ if(!V.paused) vStep(); requestAnimationFrame(loop); })();
  }
  function tick(){clearTimeout(t); if(paused||still||document.hidden) return; if(isV(i)&&R.classList.contains('vready')) return; t=setTimeout(function(){show(i+1,1); tick();},dur()+(isV(i)?1500:0));}
  function setPaused(p){if(V&&isV(i)){ if(p) V.pause(); else { var q=V.play(); if(q&&q.catch) q.catch(function(){}); } } paused=p; R.classList.toggle('paused',p); pp.setAttribute('aria-label',p?'Play the slideshow':'Pause the slideshow'); tick();}
  pp.onclick=function(){setPaused(!paused);};
  R.querySelector('.rnext').onclick=function(){show(i+1,1); tick();};
  R.querySelector('.rprev').onclick=function(){show(i-1,-1); tick();};
  var x0=null; R.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
  R.addEventListener('touchend',function(e){if(x0==null) return; var dx=e.changedTouches[0].clientX-x0; x0=null; if(Math.abs(dx)>40){show(i+(dx<0?1:-1),dx<0?1:-1); tick();}},{passive:true});
  document.addEventListener('visibilitychange',tick);
  if(still){setPaused(true); pp.hidden=true;}
  show(0,1); tick();
})();
/* Carousel cards: never show an empty or repeated picture. If a card photo fails to load, or repeats one in the same row, borrow another loaded photo from the page that this row is not using. */
(function(){
  document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&t.closest&&t.closest('.c3-card'))t._c3fail=1;},true);
  function failed(im){return im._c3fail||im.hidden||im.classList.contains('img-gone')||(im.complete&&!im.naturalWidth&&im.getAttribute('loading')!=='lazy');}
  function ok(im){return !failed(im);}
  function loaded(im){return im.complete&&im.naturalWidth>0&&!failed(im);}
  function key(im){return (im.currentSrc||im.src||'').split('/').pop().replace(/-l(\.\w+)$/,'$1');}
  function run(){
    var all=[].slice.call(document.querySelectorAll('.c3-card img')), pool=[];
    all.forEach(function(im){if(loaded(im)&&pool.indexOf(im.src)<0)pool.push(im.src);});
    if(!pool.length) return;
    [].slice.call(document.querySelectorAll('.c3-stage')).forEach(function(st,si){
      var used={}, ims=[].slice.call(st.querySelectorAll('.c3-card img'));
      ims.forEach(function(im){if(ok(im)&&!used[key(im)]) {used[key(im)]=1; im._keep=1;} else im._keep=0;});
      ims.forEach(function(im,ci){ if(im._keep) return;
        for(var n=0;n<pool.length;n++){var s=pool[(si*7+ci*3+n)%pool.length], k=s.split('/').pop(); if(!used[k]){used[k]=1; im._c3fail=0; im.loading='eager'; im.hidden=false; im.classList.remove('img-gone'); im.removeAttribute('srcset'); im.dataset.heal='2'; im.style.display=''; im.src=s; var c=im.closest('.c3-card'); if(c) c.classList.remove('noimg','img-gone'); break;}}
      });
    });
  }
  if(document.querySelector('.c3-stage')){ window.addEventListener('load',function(){setTimeout(run,1200); setTimeout(run,4000);}); document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.c3-arrow,.c3-dot,.pf-next,[data-go]'))setTimeout(run,900);}); }
})();

/* Home ask box: the same composer as the Ask page. Type, speak, attach or take a photo; Send gives a full answer. */
(function(){
  var f = document.querySelector('form.mag-search'); if (!f || f.classList.contains('hask')) return;
  var gs = f.querySelector('#gs'), go = f.querySelector('.ea-askgo'); if (!gs || !go) return;
  function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ico(p){ return '<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; }
  function ask(t){ t = String(t || '').trim(); try { if (t) sessionStorage.setItem('ea_ask', t); } catch (e) {} location.href = 'ask.html'; }
  f.classList.add('hask');
  var row = el('div', 'hask-row');
  function tb(cls, label, svg){ var b = el('button', 'hask-b ' + cls); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.innerHTML = ico(svg); return b; }
  var att = tb('hask-att', 'Add a photo or screenshot', '<path d="M20 11.5l-8.2 8.2a5 5 0 01-7.1-7.1l8.6-8.6a3.4 3.4 0 014.8 4.8l-8.5 8.5a1.8 1.8 0 01-2.5-2.5l7.8-7.8"/>');
  var cam = tb('hask-cam', 'Take a photo', '<path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13.2" r="3.6"/>');
  var fa = el('input'), fc = el('input'); fa.type = fc.type = 'file'; fa.accept = fc.accept = 'image/*'; fc.setAttribute('capture', 'environment'); fa.hidden = fc.hidden = true; fa.tabIndex = fc.tabIndex = -1;
  att.addEventListener('click', function(){ fa.click(); }); cam.addEventListener('click', function(){ fc.click(); });
  var note = el('p', 'hask-note'); note.setAttribute('role', 'status'); note.hidden = true;
  function pick(inp){
    var file = inp.files && inp.files[0]; if (!file) return;
    if (!/^image\//.test(file.type)) { note.textContent = 'Please choose a photo or screenshot (JPG or PNG).'; note.hidden = false; return; }
    note.textContent = 'Opening your photo…'; note.hidden = false;
    var fr = new FileReader();
    fr.onerror = function(){ note.textContent = 'Could not open that photo. Try another one.'; };
    fr.onload = function(){ var im = new Image();
      im.onerror = fr.onerror;
      im.onload = function(){ var m = 1280, k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        try { sessionStorage.setItem('ea_ask_photo', c.toDataURL('image/jpeg', 0.72)); var t = gs.value.trim(); if (t) sessionStorage.setItem('ea_ask_text', t); location.href = 'ask.html'; }
        catch (e) { note.textContent = 'That photo is too large for this phone to pass on. Open Ask and add it there.'; }
      };
      im.src = fr.result; };
    fr.readAsDataURL(file);
  }
  fa.addEventListener('change', function(){ pick(fa); }); fc.addEventListener('change', function(){ pick(fc); });
  go.type = 'submit'; go.classList.add('hask-send'); go.setAttribute('aria-label', 'Get a full answer'); go.title = 'Get a full answer';
  go.innerHTML = '<span class="sr">Ask</span>' + ico('<path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/>');
  row.appendChild(att); row.appendChild(cam); row.appendChild(el('span', 'hask-sp')); row.appendChild(go);
  f.appendChild(row); f.appendChild(note); f.appendChild(fa); f.appendChild(fc);
  function mic(){ var m = document.getElementById('ea-mic'); if (m && m.parentNode !== row) { m.classList.add('hask-b'); m.setAttribute('aria-label', 'Speak your question'); row.insertBefore(m, row.querySelector('.hask-sp')); return true; } return !!m; }
  if (!mic()) { var n = 0, iv = setInterval(function(){ if (mic() || ++n > 20) clearInterval(iv); }, 300); }
  /* Send or Enter: a full written answer. The quick results under the box stay tappable while you type. */
  f.addEventListener('submit', function(e){ e.preventDefault(); e.stopImmediatePropagation(); var t = gs.value.trim(); if (!t) { gs.focus(); return; } var on = f.querySelector('#gsr a.on'); if (on) { location.href = on.href; return; } ask(t); }, true);
  var chips = el('div', 'hask-chips'); chips.setAttribute('aria-label', 'Popular questions');
  [['Get a tax file number', 'How do I get a tax file number?'], ['Bulk-billing GP near me', 'How do I find a bulk-billing GP near me?'], ['Is this a scam?', 'How do I check if a text message or call is a scam?'], ['What payments can I get?', 'What government payments can my family get?'], ['Enrol a child in school', 'How do I enrol my child in school?']].forEach(function(x){
    var b = el('button', 'hask-chip', x[0]); b.type = 'button'; b.addEventListener('click', function(){ ask(x[1]); }); chips.appendChild(b); });
  f.parentNode.insertBefore(chips, f.nextSibling);
})();

/* Every finder box on the site: one look, and a way out. If the list has no match, one tap sends the words to Ask for a full answer.
   Every "Questions people ask" block also gets its own ask line about that page. */
(function(){
  function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ask(t){ t = String(t || '').trim(); if (!t) return; try { sessionStorage.setItem('ea_ask', t); } catch (e) {} location.href = 'ask.html'; }
  var ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg>';
  var main = document.querySelector('main'); if (!main || /(^|\/)ask\.html$/.test(location.pathname)) return;
  var noFind = /(^|\/)(deals|market|near-me)\.html$/.test(location.pathname); /* those boxes search shops, listings or places, not questions */
  [].forEach.call(noFind ? [] : main.querySelectorAll('input[type=search]'), function(inp){
    if (inp.id === 'gs' || inp.id === 'askq' || inp.closest('.hask,.fbox,.cmc2,.mt,form.nform,.gsw') || inp.dataset.fbox) return;
    inp.dataset.fbox = '1';
    var box = el('span', 'fbox'); inp.parentNode.insertBefore(box, inp); box.appendChild(inp);
    var go = el('button', 'fbox-go'); go.type = 'button'; go.hidden = true; go.setAttribute('aria-label', 'Ask this as a question and get a full answer'); go.title = 'Get a full answer'; go.innerHTML = ARROW;
    box.appendChild(go);
    function sync(){ go.hidden = inp.value.trim().length < 3; }
    inp.addEventListener('input', sync); sync();
    go.addEventListener('click', function(){ ask(inp.value); });
    inp.addEventListener('keydown', function(e){ if (e.key === 'Enter' && !e.isComposing && inp.value.trim().length >= 3 && !inp.form) { e.preventDefault(); ask(inp.value); } });
  });
  var h1 = document.querySelector('main h1'), title = h1 ? h1.textContent.trim().replace(/\s+/g, ' ').slice(0, 90) : '';
  [].forEach.call(document.querySelectorAll('section.pageqa'), function(sec){
    if (sec.querySelector('.pqask')) return;
    var f = el('form', 'pqask'); f.setAttribute('role', 'search');
    var lb = el('label', 'sr', 'Ask your own question about this page'), id = 'pqask' + Math.random().toString(36).slice(2, 7); lb.setAttribute('for', id);
    var inp = el('input'); inp.id = id; inp.type = 'text'; inp.maxLength = 300; inp.autocomplete = 'off'; inp.placeholder = 'Ask your own question about this';
    var go = el('button', 'fbox-go'); go.type = 'submit'; go.setAttribute('aria-label', 'Get a full answer'); go.innerHTML = ARROW;
    f.appendChild(lb); f.appendChild(inp); f.appendChild(go);
    f.addEventListener('submit', function(e){ e.preventDefault(); var t = inp.value.trim(); if (!t) { inp.focus(); return; } ask((title ? 'About "' + title + '": ' : '') + t); });
    var all = sec.querySelector('a[href^="questions-and-answers"]'); var spot = all ? (all.closest('p') || all) : null;
    if (spot && spot.parentNode === sec) sec.insertBefore(f, spot); else sec.appendChild(f);
  });
})();
