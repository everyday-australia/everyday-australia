/* Handy picks for each page (affiliate-ready).
   Every link is a plain Amazon Australia search, not a single product, so there are no prices to go stale.
   When Habibur adds his Amazon Associates ID in aff.js (window.EA_AFF.amazon), every link gets his tag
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
    support: ['Support AusSteps for free: popular picks', [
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
      ['Business card holder', 'business card holder', 'Keep cards neat for markets and meetings.']]]
  };
  var IMG = {moving: '1624137527136-66e631bdaa0e', arrival: '1523482580672-f109ba8cb9be', emergency: '1624638760852-8ede1666ab07', kids: '1580582932707-520aed937b7b', study: '1580582932707-520aed937b7b',
    cooking: '1466637574441-749b8f19452f', groceries: '1542838132-92c53300491e', pets: '1520038410233-7141be7e6f97', business: '1725258080098-727051947997', energy: '1534951009808-766178b47a4f'};
  var EMO = [[/radio/,'📻'],[/torch|flashlight|head ?torch/,'🔦'],[/box|carton/,'📦'],[/tape/,'📦'],[/tool/,'🧰'],[/powerboard|plug|adapter|charger|usb/,'🔌'],[/power bank|battery|batteries/,'🔋'],[/draught|door/,'🚪'],[/sunscreen|spf/,'🧴'],[/water bottle|fountain/,'💧'],[/cooler|ice/,'🧊'],[/torch|flashlight|lantern/,'🔦'],[/first aid/,'🩹'],[/led|globe|bulb|light/,'💡'],[/timer|clock/,'⏲️'],[/thermometer/,'🌡️'],[/fan/,'🌀'],[/blanket|bed|sheet/,'🛏️'],[/dash ?cam|camera/,'📷'],[/tyre|tire/,'🛞'],[/jump|jumper/,'⚡'],[/l plate|p plate|learner|car|steering/,'🚗'],[/phone|mobile/,'📱'],[/laptop|computer|keyboard|mouse/,'💻'],[/calculator/,'🧮'],[/backpack|school bag|bag/,'🎒'],[/book|quran|rehal|dictionary/,'📚'],[/pen|pencil|stationery/,'✏️'],[/lunch|container|box/,'🍱'],[/prayer|mat|qibla|tasbih|mosque/,'🕌'],[/dates/,'🌴'],[/rice/,'🍚'],[/pan|wok|pot|cook/,'🍳'],[/knife/,'🔪'],[/scale|weigh/,'⚖️'],[/blender|mixer|kettle|air fryer/,'🥤'],[/dog|lead|harness|leash/,'🐕'],[/cat|scratch/,'🐈'],[/pet|carrier|food bowl/,'🐾'],[/label/,'🏷️'],[/receipt|invoice/,'🧾'],[/card holder|business card/,'📇'],[/boot|shoe/,'🥾'],[/hi-vis|vest|safety/,'🦺'],[/glove/,'🧤'],[/hat|cap/,'🧢'],[/umbrella|rain/,'☂️'],[/clean|vacuum|mop|broom/,'🧹'],[/drill|screw|saw|ladder/,'🪛'],[/paint|brush/,'🖌️'],[/plant|garden|seed/,'🌱'],[/toy|game|puzzle|lego|kids/,'🧸'],[/eid|gift|lantern/,'🎁'],[/towel|beach/,'🏖️'],[/headphone|earbud/,'🎧'],[/sim|wifi|router/,'📶']];
  function emo(t) { t = t.toLowerCase(); for (var i = 0; i < EMO.length; i++) if (EMO[i][0].test(t)) return EMO[i][1]; return '🛍️'; }
  var A = window.EA_AFF || {}, tag = A.amazon || '', ebay = A.ebay || '';
  document.querySelectorAll('[data-picks]').forEach(function (box) {
    var d = P[box.getAttribute('data-picks')]; if (!d) return;
    var k = box.getAttribute('data-picks'), im = IMG[k], n = 0;
    var h = (im ? '<div class="pkhero"><img src="/.netlify/images?url=' + encodeURIComponent('https://images.unsplash.com/photo-' + im + '?fit=crop&w=1000') + '&w=1000&q=65" alt="" loading="lazy" decoding="async"></div>' : '') + '<h2>' + d[0] + '</h2><ul class="pkcar">';
    d[1].forEach(function (it) {
      var u = 'https://www.amazon.com.au/s?k=' + encodeURIComponent(it[1]).replace(/%20/g, '+') + (tag ? '&tag=' + encodeURIComponent(tag) : '');
      var e = 'https://www.ebay.com.au/sch/i.html?_nkw=' + encodeURIComponent(it[1]).replace(/%20/g, '+') + (ebay ? '&mkcid=1&mkrid=705-53470-19255-0&siteid=15&campid=' + encodeURIComponent(ebay) + '&toolid=10001&mkevt=1' : '');
      h += '<li class="pkcard"><a class="pktile" href="' + u + '" target="_blank" rel="' + (tag ? 'sponsored nofollow noopener' : 'noopener') + '" style="--h:' + ((n++ * 47 + 190) % 360) + '" aria-label="' + it[0] + ' on Amazon"><span class="pkemo" aria-hidden="true">' + emo(it[0] + ' ' + it[1]) + '</span><span class="pkchip">Compare prices</span></a><b class="pkname">' + it[0] + '</b><span class="pknote">' + it[2] + '</span><span class="kitl"><a href="' + u + '" target="_blank" rel="' + (tag ? 'sponsored nofollow noopener' : 'noopener') + '">Amazon</a><a href="' + e + '" target="_blank" rel="' + (ebay ? 'sponsored nofollow noopener' : 'noopener') + '">eBay</a></span></li>';
    });
    h += '</ul><p class="affdisc">' + ((tag || ebay) ? 'We may earn a small commission from shop links, at no extra cost to you. It never changes what we recommend. ' : '') + 'Links open shop searches so you can compare prices and reviews yourself. Check sellers and labels before you buy. <a href="halal-picks.html">More useful picks</a></p>';
    box.innerHTML = h; var pi = box.querySelector('.pkhero img'); if (pi) pi.addEventListener('error', function () { pi.parentNode.remove(); });
  });
})();
