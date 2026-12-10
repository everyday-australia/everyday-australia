/* Community admin page: show the deal alert email list (same admin password as the rest of the page). */
(function () {
  var d = document, b = d.getElementById('subshow'), box = d.getElementById('sublist'); if (!b) return;
  b.addEventListener('click', function () {
    var tok = ''; try { tok = sessionStorage.getItem('ea_adm') || ''; } catch (e) {}
    box.textContent = 'Loading…';
    fetch('/.netlify/functions/subscribe', { headers: { 'Authorization': 'Bearer ' + tok } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      box.textContent = '';
      var p = d.createElement('p'); p.textContent = j.count + ' address' + (j.count === 1 ? '' : 'es') + ' on the list.'; box.appendChild(p);
      var t = d.createElement('textarea'); t.rows = 8; t.readOnly = true; t.style.width = '100%'; t.value = j.list.map(function (x) { return x.email + ', ' + x.at; }).join('\n'); box.appendChild(t);
    }).catch(function () { box.textContent = 'Could not load the list. Sign in above first.'; });
  });
})();
