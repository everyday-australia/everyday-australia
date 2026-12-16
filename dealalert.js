/* Sleepy Possum deal alerts: email sign-up on the deals page. The address goes only to this site's own server. */
(function () {
  var d = document, f = d.getElementById('dalert'); if (!f) return;
  var out = d.getElementById('dalert-out'), em = d.getElementById('dalert-em'), API = '/.netlify/functions/subscribe';
  function send(off) {
    var v = em.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) { out.textContent = 'Please type a full email address, like name@example.com.'; em.focus(); return; }
    if (!off && !d.getElementById('dalert-ok').checked) { out.textContent = 'Please tick the box to say yes to the emails.'; return; }
    out.textContent = 'One moment…';
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: v, src: 'deals', off: !!off, website: d.getElementById('dalert-w').value }) })
      .then(function (r) { if (r.status === 429) throw 'slow'; if (!r.ok) throw 'bad'; return r.json(); })
      .then(function () { out.textContent = off ? 'Done. We removed that address and will not email it again.' : 'Thank you. You are on the list. You can stop the emails at any time.'; if (!off) f.classList.add('done'); })
      .catch(function (e) { out.textContent = e === 'slow' ? 'Too many tries. Please try again in an hour.' : 'Sorry, that did not work. It only works on aussteps.com. Please try again later.'; });
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); send(false); });
  d.getElementById('dalert-off').addEventListener('click', function () { send(true); });
})();
