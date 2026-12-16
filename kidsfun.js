/* LittleGumTree kids pages: playful theme, animal of the day, jokes, move challenges, and state picks in the Grown-ups corner. */
(function () {
  var d = document; d.body.classList.add('kidtheme');
  var day = Math.floor(Date.now() / 864e5);
  var A = [['Kangaroo', 'Baby kangaroos are called joeys. They grow up in their mum\'s pouch.'], ['Koala', 'Koalas eat gum leaves and sleep for most of the day.'], ['Platypus', 'The platypus is a mammal that lays eggs!'], ['Echidna', 'Echidnas are covered in spines and also lay eggs.'], ['Wombat', 'Wombats do cube-shaped poo. Really!'], ['Emu', 'Emus cannot fly, but they can run very fast. Emu dads sit on the eggs.'], ['Kookaburra', 'A kookaburra\'s call sounds like loud laughing.'], ['Quokka', 'Quokkas live on Rottnest Island and look like they are smiling.'], ['Tasmanian devil', 'In the wild, Tasmanian devils live only in Tasmania. They make a loud screech.'], ['Saltwater crocodile', 'The saltwater crocodile is the biggest reptile in the world. Stay away from croc water!']];
  var J = [['What do you call a sleeping dinosaur?', 'A dino-snore!'], ['Why did the kangaroo see the doctor?', 'It was feeling a bit jumpy!'], ['What do you call a koala that hates trees?', 'Pretty unusual!'], ['Why did the maths book look sad?', 'It had too many problems.'], ['What has hands but cannot clap?', 'A clock!'], ['Why do fish live in salt water?', 'Because pepper makes them sneeze!'], ['What kind of tree fits in your hand?', 'A palm tree!'], ['Why was the computer cold?', 'It left its Windows open!']];
  var M = ['Hop like a kangaroo 10 times!', 'Waddle like a penguin across the room.', 'Stretch up tall like a gum tree for 10 seconds.', 'Do 5 star jumps and shout "G\'day!"', 'Balance on one foot like an emu. Count to 10.', 'Crawl like a crocodile to the door and back.', 'Flap your arms like a kookaburra and laugh!', 'Touch your toes 8 times.'];
  function $(id) { return d.getElementById(id); }
  var ai = day % A.length, ji = day % J.length, mi = day % M.length;
  function showA() { if ($('kAnimal')) { $('kAnimal').textContent = A[ai][0]; $('kAnimalFact').textContent = A[ai][1]; } }
  function showJ() { if ($('kJokeQ')) { $('kJokeQ').textContent = J[ji][0]; $('kJokeA').textContent = J[ji][1]; $('kJokeA').hidden = true; $('kJokeBtn').textContent = 'Show the answer'; } }
  function showM() { if ($('kMove')) $('kMove').textContent = M[mi]; }
  function pop(el) { if (!el) return; el.classList.remove('kpop'); void el.offsetWidth; el.classList.add('kpop'); }
  showA(); showJ(); showM();
  if ($('kAnimalNext')) $('kAnimalNext').addEventListener('click', function () { ai = (ai + 1) % A.length; showA(); pop($('kAnimal').parentNode); });
  if ($('kJokeBtn')) $('kJokeBtn').addEventListener('click', function () { var a = $('kJokeA'); if (a.hidden) { a.hidden = false; this.textContent = 'Next joke'; pop(a.parentNode); } else { ji = (ji + 1) % J.length; showJ(); } });
  if ($('kMoveNext')) $('kMoveNext').addEventListener('click', function () { mi = (mi + 1) % M.length; showM(); pop($('kMove').parentNode); });
  var sel = $('kSt'), st = ''; try { st = localStorage.getItem('ea_state') || ''; } catch (e) { }
  function stShow(v) {
    d.querySelectorAll('.kstate').forEach(function (x) { x.hidden = x.dataset.st !== v; });
    d.querySelectorAll('.kstn').forEach(function (x) { x.hidden = !!st && x.dataset.st !== st; });
  }
  if (sel) { if (st && sel.querySelector('option[value="' + st + '"]')) sel.value = st; stShow(sel.value); sel.addEventListener('change', function () { stShow(sel.value); }); }
  else d.querySelectorAll('.kstn').forEach(function (x) { x.hidden = !!st && x.dataset.st !== st; });
})();
