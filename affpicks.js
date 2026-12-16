/* Handy picks for each page (affiliate-ready).
   Every link is a plain Amazon Australia search, not a single product, so there are no prices to go stale.
   When LittleGumTree adds its Amazon Associates ID in aff.js (window.EA_AFF.amazon), every link gets its tag
   and the commission notice switches on by itself. Halal only: no alcohol, pork, gambling, interest-based
   finance or buy now pay later. Each pick was chosen for the page it sits on. */
(function () {
  'use strict';
  var P = {
    moving: ['Moving house and renting', [
      ['Moving boxes', 'moving boxes', 'Cheaper in packs than one at a time.'],
      ['Packing tape and dispenser', 'packing tape dispenser', 'A dispenser makes packing much faster.'],
      ['Basic home tool kit', 'home tool kit', 'For flat-pack furniture and small fixes.'],
      ['Powerboard with surge protection', 'powerboard surge protection', 'Older rentals often have few power points.'],
      ['Door draught stopper', 'door draught stopper', 'Cuts drafts and heating costs in winter.']]],
    arrival: ['Handy for your first weeks in Australia', [
      ['Australian plug adapter (Type I)', 'australia travel adapter type i', 'Australia uses the angled three-pin plug.'],
      ['Power bank', 'power bank', 'Keeps maps and transport apps going all day.'],
      ['SPF 50+ sunscreen', 'sunscreen spf 50', 'The Australian sun is strong, even on cloudy days.'],
      ['Reusable water bottle', 'insulated water bottle', 'Tap water is safe to drink in Australian cities.'],
      ['Cooler bag', 'insulated cooler bag', 'For beach days and picnics.']]],
    energy: ['Small buys that can cut your power bill', [
      ['Smart plug with energy monitoring', 'smart plug energy monitoring', 'Shows what each appliance really uses.'],
      ['Plug-in power meter', 'plug in power meter energy', 'Check running costs without an app.'],
      ['LED globes', 'led light globes', 'Use far less power than old halogen globes.'],
      ['Thermal curtains', 'thermal blockout curtains', 'Keep heat in during winter and out in summer.'],
      ['Door draught stopper', 'door draught stopper', 'A cheap fix for cold drafts.'],
      ['Shower timer', 'shower timer', 'Shorter showers save hot water costs.']]],
    diy: ['Tools for the job', [
      ['Laser measure', 'laser distance measure', 'Measure rooms quickly and accurately.'],
      ['Paint roller and tray kit', 'paint roller tray kit', 'Everything for one room in one pack.'],
      ['Tile spacers and leveller', 'tile spacers leveling system', 'Keeps tile gaps even.'],
      ['Safety glasses', 'safety glasses', 'Protect your eyes when cutting or drilling.'],
      ['Dust mask (P2)', 'p2 dust mask', 'For sanding, cutting and concrete dust.']]],
    travel: ['Handy for your trip', [
      ['Sunscreen SPF 50+', 'sunscreen spf 50+', 'The Australian sun is strong all year.'],
      ['Wide brim sun hat', 'wide brim sun hat', 'Shade for face and neck on walks and beaches.'],
      ['Insulated water bottle', 'insulated water bottle', 'Carry water on every walk and drive.'],
      ['Cooler bag', 'cooler bag', 'Keeps food and drinks cold on long drives.'],
      ['Insect repellent', 'insect repellent', 'Useful in the tropical north and the bush.'],
      ['Travel first aid kit', 'travel first aid kit', 'Small kit for the car or day pack.'],
      ['Power bank', 'power bank', 'Phone signal and charging are patchy outside towns.'],
      ['Beach shelter', 'beach shelter', 'Shade for families on a long beach day.']]],
    car: ['Handy for your car', [
      ['Dash cam', 'dash cam', 'Useful evidence if there is an accident.'],
      ['Tyre pressure gauge', 'tyre pressure gauge', 'Correct pressure saves fuel and tyres.'],
      ['Portable jump starter', 'portable jump starter', 'Start a flat battery without another car.'],
      ['Car phone holder', 'car phone holder', 'Holding your phone while driving is illegal.'],
      ['Car first aid kit', 'car first aid kit', 'Good to keep in the boot.']]],
    learner: ['Handy for learner and new drivers', [
      ['L plates', 'l plates magnetic', 'Check your state rules for how to display them.'],
      ['P plates', 'p plates magnetic', 'Red and green P plates for NSW provisional drivers.'],
      ['Dash cam', 'dash cam', 'Helps review practice drives too.'],
      ['Car phone holder', 'car phone holder', 'Learners and P platers have strict phone rules.']]],
    emergency: ['For your emergency kit', [
      ['Wind-up or battery radio', 'emergency radio wind up', 'Hear warnings when power and internet are down.'],
      ['LED torch or head torch', 'led head torch', 'Safer than candles in a blackout.'],
      ['Power bank', 'power bank', 'Keep your phone charged for alerts.'],
      ['First aid kit', 'first aid kit home', 'Check what is inside and top it up.'],
      ['Water containers', 'water container jerry can', 'Store drinking water for a few days.']]],
    kids: ['Fun learning for kids', [
      ['Australia map puzzle', 'australia map puzzle kids', 'Learn the states and territories.'],
      ['Kids activity books', 'kids activity book', 'Puzzles, mazes and colouring for quiet time.'],
      ['Washable crayons and markers', 'washable markers kids', 'For colouring pages and printables.'],
      ['Early maths games', 'maths board games kids', 'Practise numbers through play.'],
      ['Kids reading books', 'early readers books kids', 'Short books for new readers.']]],
    study: ['For study and school', [
      ['Scientific calculator', 'scientific calculator', 'Check which model your school or exam allows first.'],
      ['Desk lamp', 'led desk lamp', 'Better light helps with long study sessions.'],
      ['Stationery set', 'school stationery set', 'Pens, highlighters and rulers in one pack.'],
      ['Small whiteboard', 'small whiteboard', 'Good for revision and planning.'],
      ['Headphones', 'over ear headphones', 'Block out noise while studying.']]],
    support: ['Support LittleGumTree for free: popular picks', [
      ['School backpack', 'kids school backpack', 'School goes back in late January.'],
      ['Power bank', 'power bank', 'Keeps your phone going all day out.'],
      ['Insulated water bottle', 'insulated water bottle', 'Stays cold on hot summer days.'],
      ['SPF 50+ sunscreen', 'sunscreen spf 50', 'The Australian summer sun is strong.'],
      ['First aid kit', 'first aid kit home', 'For the car, home and holidays.'],
      ['Rice cooker', 'rice cooker', 'Perfect rice with no watching.']]],
    ramadan: ['For Ramadan and Eid', [
      ['Prayer mat', 'prayer mat', 'Soft and travel options available.'],
      ['Quran stand (rehal)', 'quran stand rehal', 'Wooden and foldable stands.'],
      ['Kids Ramadan activity book', 'ramadan activity book kids', 'Helps children count down to Eid.'],
      ['Eid decorations', 'eid decorations', 'Banners, lights and balloons.'],
      ['Medjool dates', 'medjool dates', 'For iftar. Check the label and seller.']]],
    cooking: ['Kitchen helpers', [
      ['Rice cooker', 'rice cooker', 'Perfect rice with no watching.'],
      ['Pressure cooker', 'electric pressure cooker', 'Cooks meat and lentils much faster.'],
      ['Spice jars with labels', 'spice jars labels', 'Keep your spices fresh and easy to find.'],
      ['Air fryer', 'air fryer', 'Crispy food with little oil.'],
      ['Kitchen scale', 'digital kitchen scale', 'Accurate amounts for recipes.']]],
    groceries: ['Shop smarter', [
      ['Reusable shopping bags', 'reusable shopping bags', 'Most stores charge for bags.'],
      ['Food storage containers', 'food storage containers set', 'Store leftovers and cut waste.'],
      ['Freezer bags', 'freezer bags', 'Buy in bulk and freeze portions.'],
      ['Kitchen scale', 'digital kitchen scale', 'Compare loose and packed prices fairly.']]],
    work: ['Work gear', [
      ['Steel cap boots', 'steel cap work boots', 'Needed on most sites and warehouses.'],
      ['High-vis vest', 'hi vis vest', 'Often required for site and warehouse work.'],
      ['Laptop bag', 'laptop backpack', 'For interviews and office work.'],
      ['Lunch box', 'insulated lunch box', 'Bringing lunch saves a lot each week.']]],
    phone: ['Look after your phone', [
      ['Phone case', 'phone case', 'A cheap case beats an expensive repair.'],
      ['Screen protector', 'tempered glass screen protector', 'Protects against cracks.'],
      ['USB-C fast charger', 'usb c fast charger', 'Check it suits your phone model.'],
      ['Power bank', 'power bank', 'For long days out.']]],
    pets: ['Pet supplies', [
      ['Pet carrier', 'pet carrier', 'Needed for vet visits and travel.'],
      ['Cat scratching post', 'cat scratching post', 'Saves your furniture.'],
      ['Lead and harness', 'dog harness lead', 'Pick the right size for your pet.'],
      ['Pet water fountain', 'pet water fountain', 'Helps pets drink more on hot days.'],
      ['Pet first aid kit', 'pet first aid kit', 'Handy until you can reach a vet.']]],
    business: ['For your small business', [
      ['Label printer', 'label printer', 'For parcels, stock and pricing.'],
      ['Parcel scale', 'postal scale', 'Weigh parcels before you post them.'],
      ['Receipt book', 'receipt book', 'Handy backup to digital receipts.'],
      ['Business card holder', 'business card holder', 'Keep cards neat for markets and meetings.']]],
    office: ['Handy for paperwork and money admin', [
      ['Expanding document folder', 'expanding file folder', 'Keep payslips, bills and letters together by month.'],
      ['Fireproof document bag', 'fireproof document bag', 'For passports, certificates and other papers you cannot replace.'],
      ['Desk calculator', 'desk calculator', 'Handy for budgets and at tax time.'],
      ['Paper shredder', 'paper shredder', 'Destroy letters that show your details before you bin them.'],
      ['Label maker', 'label maker', 'Label folders and storage boxes so you can find things.'],
      ['Wall planner', 'wall planner calendar', 'See due dates and appointments at a glance.']]],
    health: ['Handy for health at home', [
      ['First aid kit', 'first aid kit', 'One for home and one for the car.'],
      ['Digital thermometer', 'digital thermometer', 'Check a temperature before you call the doctor.'],
      ['Pill organiser', 'weekly pill organiser', 'Sort medicines by day so none are missed.'],
      ['Blood pressure monitor', 'blood pressure monitor', 'Ask your GP how to use the readings.'],
      ['SPF 50+ sunscreen', 'sunscreen spf 50', 'The Australian sun is strong all year.'],
      ['Hot and cold pack', 'reusable hot cold pack', 'For sprains, aches and bumps.']]],
    sport: ['Handy for sport and keeping active', [
      ['Soccer ball', 'soccer ball', 'For the park or the backyard.'],
      ['Bike helmet', 'bike helmet', 'You must wear a helmet when you ride a bike in Australia.'],
      ['Insulated drink bottle', 'insulated water bottle', 'Keep water cold at training.'],
      ['Sports bag', 'sports duffle bag', 'For boots, towel and a change of clothes.'],
      ['Swimming goggles', 'swimming goggles', 'For the pool or lessons.']]]
  };
  var IMG = {moving: '1624137527136-66e631bdaa0e', arrival: '1523482580672-f109ba8cb9be', emergency: '1624638760852-8ede1666ab07', kids: '1580582932707-520aed937b7b', study: '1580582932707-520aed937b7b',
    cooking: '1466637574441-749b8f19452f', groceries: '1542838132-92c53300491e', pets: '1520038410233-7141be7e6f97', business: '1725258080098-727051947997', energy: '1534951009808-766178b47a4f'};
  function emo(t) { return ''; }
  var X = {"moving":["mattress protector","clothes airer","laundry basket","storage tubs","vacuum cleaner","coat hangers","shower curtain","door mat","extension lead","smoke alarm","furniture sliders","bubble wrap","step ladder","LED light bulbs","kettle","toaster","bedding set","curtains"],"arrival":["luggage scale","travel wallet","umbrella","rain jacket","backpack","document folder","wide brim hat","sunglasses","insect repellent","bath towel","pillow","quilt","lunch box","reusable coffee cup","laptop bag","phone case","notebook","alarm clock"],"energy":["smart plug","LED light bulbs","door seal strip","window insulation film","thermal curtains","pedestal fan","electric blanket","timer switch","power meter","low flow shower head","clothes airer","solar garden lights","rechargeable batteries","room thermometer","ceiling fan","heated throw"],"diy":["cordless drill","screwdriver set","tape measure","spirit level","paint roller kit","drop sheet","safety glasses","work gloves","sandpaper","stud finder","caulking gun","utility knife","hammer","pliers set","tool box","wall plugs","masking tape","wheelbarrow"],"travel":["packing cubes","neck pillow","luggage tags","dry bag","beach towel","snorkel set","rash vest","picnic rug","camping chair","head torch","first aid kit","car phone mount","walking shoes","daypack","binoculars","portable fan","cooler box","beach umbrella","suitcase","travel adapter"],"car":["car phone charger","phone mount","windscreen sunshade","seat covers","floor mats","tyre inflator","jumper leads","car first aid kit","boot organiser","microfibre cloths","car vacuum","wiper blades","warning triangle","torch","child car seat","baby car mirror","roof racks","car wash kit"],"learner":["L plates","P plates","blind spot mirror","phone cradle","dash cam","car first aid kit","seat cushion","windscreen sunshade","tyre pressure gauge"],"emergency":["LED torch","battery radio","power bank","first aid kit","water containers","LED lantern","waterproof document bag","emergency blanket","P2 masks","AA batteries","duct tape","fire blanket","smoke alarm","solar charger","whistle","gas camp stove","tarpaulin"],"kids":["school backpack","lunch box","drink bottle","pencil case","colouring pencils","craft kit","jigsaw puzzle","building blocks","picture books","kids headphones","scooter","kids helmet","sun hat","name labels","board games","play dough","sticker book","kids watch","night light"],"study":["laptop stand","notebooks","highlighters","desk lamp","scientific calculator","USB drive","student planner","noise cancelling headphones","whiteboard","sticky notes","pens","laptop sleeve","wireless mouse","keyboard","webcam","desk organiser","index cards","backpack"],"support":[],"ramadan":["dates gift box","prayer mat","Eid decorations","lantern","gift bags","serving platter","water flask","Eid gifts for kids","Ramadan calendar","tea set"],"cooking":["non-stick frypan","saucepan set","chef knife","chopping board","rice cooker","pressure cooker","air fryer","blender","measuring cups","mixing bowls","baking tray","spice rack","food storage containers","kitchen scale","oven mitts","wok","tongs","slow cooker"],"groceries":["reusable shopping bags","cooler bag","food storage containers","freezer bags","pantry labels","spice jars","water filter jug","lunch box","bread bin","fruit basket","shopping trolley bag","vacuum sealer"],"work":["steel cap boots","hi-vis vest","work gloves","safety glasses","lunch cooler bag","water jug","tool belt","knee pads","ear muffs","wide brim sun hat","laptop bag","seat cushion","notebook","document folder"],"phone":["phone case","screen protector","charging cable","wireless charger","power bank","earbuds","car phone mount","phone stand","wifi extender","tablet case","USB wall charger"],"pets":["dog lead","pet ID tag","pet bed","pet food bowls","dog waste bags","cat litter tray","scratching post","pet carrier","grooming brush","chew toys","pet cooling mat","dog car harness","pet water fountain"],"business":["receipt book","label printer","thermal labels","shipping mailers","packing tape","postal scale","business card holder","cash box","ring light","tripod","external hard drive","whiteboard","document organiser","barcode scanner"],"office":["receipt organiser","USB drive","external hard drive","printer paper","stapler","pens","clipboard","home safe","passport holder","laminator","document scanner","sticky notes","diary planner","envelopes","magnifying glass","desk lamp"],"health":["hand sanitiser","face masks","bathroom scale","wheat heat pack","water bottle","walking shoes","yoga mat","resistance bands","humidifier","reading glasses","pulse oximeter","knee support","back support cushion","foam roller","sun hat","medicine storage box"],"sport":["cricket set","tennis racquet","yoga mat","skipping rope","dumbbells","running shoes","fitness tracker","basketball","badminton set","resistance bands","foam roller","football boots","shin guards","sun hat","cooler bag","table tennis set"]};
  /* pages with no picks box get one that fits the page (not on utility, legal-notice or shopping pages) */
  (function () {
    if (document.querySelector('[data-picks]')) return;
    var p = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (/^(index|404|about|accessibility|advertise|ask|become-a-tester|browser-extension|community|community-admin|community-rules|compare|contact|delete-my-data|deals|directories|editorial-policy|embed-tools|everything|find|get-the-app|guides|halal-picks|links|market|media-kit|my|my-day|official-sources|posters|privacy|questions-and-answers|results|rewards|share-card|shop-online-amazon-ebay|sitestats|terms|whats-changed|boxing-day-sales-australia-2026|gifts-|tech-gifts|summer-essentials|support|zakat|islamic-finance|matrimonial|money-trouble|separation|wills)/.test(p)) return;
    var R = [[/health|gp-|pbs|medicare|pension|aged|ndis|immunis/, 'health'], [/sport/, 'sport'], [/quiz|maths|study|photo-helper|calendar|reminders|converter|days-between/, 'study'], [/news|videos|near-me/, 'arrival'], [/send-money|travel|passport/, 'travel']];
    var k = 'office'; for (var i = 0; i < R.length; i++) if (R[i][0].test(p)) { k = R[i][1]; break; }
    var at = document.querySelector('main .sharebar, main .relcards'), main = document.querySelector('main'); if (!main) return;
    var sec = document.createElement('section'); sec.className = 'card azc'; sec.setAttribute('data-picks', k);
    if (at && at.parentNode) at.parentNode.insertBefore(sec, at); else main.appendChild(sec);
  })();
  var A = window.EA_AFF || {}, tag = A.amazon || '', ebay = A.ebay || '';
  document.querySelectorAll('[data-picks]').forEach(function (box) {
    var d = P[box.getAttribute('data-picks')]; if (!d) return;
    var k = box.getAttribute('data-picks'), im = IMG[k], n = 0;
    var h = (im ? '<div class="pkhero"><img src="ph/' + im + '-l.webp" alt="" loading="lazy" decoding="async"></div>' : '') + '<h2>' + d[0] + '</h2>' + ((tag || ebay) ? '<p class="affdisc pkad"><span class="adtag">Ad</span> Shop links below are affiliate links: LittleGumTree may earn a small commission at no extra cost to you. As an Amazon Associate, LittleGumTree earns from qualifying purchases.</p>' : '') + '<ul class="pkcar">';
    d[1].forEach(function (it) {
      var u = 'https://www.amazon.com.au/s?k=' + encodeURIComponent(it[1]).replace(/%20/g, '+') + (tag ? '&tag=' + encodeURIComponent(tag) : '');
      var e = 'https://www.ebay.com.au/sch/i.html?_nkw=' + encodeURIComponent(it[1]).replace(/%20/g, '+') + (ebay ? '&mkcid=1&mkrid=705-53470-19255-0&siteid=15&campid=' + encodeURIComponent(ebay) + '&toolid=10001&mkevt=1' : '');
      h += '<li class="pkcard"><a class="pktile" href="' + u + '" target="_blank" rel="' + (tag ? 'sponsored nofollow noopener' : 'noopener') + '" style="--h:' + ((n++ * 47 + 190) % 360) + '" aria-label="' + it[0] + ' on Amazon"><span class="pkemo" aria-hidden="true">' + emo(it[0] + ' ' + it[1]) + '</span><span class="pkchip">Compare prices</span></a><b class="pkname">' + it[0] + '</b><span class="pknote">' + it[2] + '</span><span class="kitl"><a href="' + u + '" target="_blank" rel="' + (tag ? 'sponsored nofollow noopener' : 'noopener') + '">Amazon</a><a href="' + e + '" target="_blank" rel="' + (ebay ? 'sponsored nofollow noopener' : 'noopener') + '">eBay</a><a href="deals.html?q=' + encodeURIComponent(it[1]) + '">All stores</a></span></li>';
    });
    var ex = X[k] || [];
    if (ex.length) {
      h += '</ul><p class="pkmore-h">More ideas for this topic</p><ul class="pkmore">';
      ex.forEach(function (name) {
        var qq = encodeURIComponent(name).replace(/%20/g, '+');
        var u2 = 'https://www.amazon.com.au/s?k=' + qq + (tag ? '&tag=' + encodeURIComponent(tag) : ''), e2 = 'https://www.ebay.com.au/sch/i.html?_nkw=' + qq + (ebay ? '&mkcid=1&mkrid=705-53470-19255-0&siteid=15&campid=' + encodeURIComponent(ebay) + '&toolid=10001&mkevt=1' : '');
        h += '<li><b>' + name.charAt(0).toUpperCase() + name.slice(1) + '</b><span class="kitl"><a href="' + u2 + '" target="_blank" rel="' + (tag ? 'sponsored nofollow noopener' : 'noopener') + '">Amazon</a><a href="' + e2 + '" target="_blank" rel="' + (ebay ? 'sponsored nofollow noopener' : 'noopener') + '">eBay</a><a href="deals.html?q=' + encodeURIComponent(name) + '">All stores</a></span></li>';
      });
    }
    h += '</ul><p class="pknote2 mut">' + ((tag || ebay) ? 'Commission never changes what we recommend. ' : '') + 'Links open shop searches so you can compare prices and reviews yourself. Check sellers and labels before you buy. <a href="halal-picks.html">More useful picks</a></p>';
    box.innerHTML = h; var pi = box.querySelector('.pkhero img'); if (pi) pi.addEventListener('error', function () { pi.parentNode.remove(); });
  });
})();
