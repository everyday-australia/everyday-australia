/* Everyday Australia: Life moments. Adds "Save to My checklists" to each journey. Saved only on this device. */
(function () {
  var d = document;
  d.querySelectorAll('section.journey').forEach(function (s) {
    var h = s.querySelector('h2'); if (!h) return;
    var steps = [].map.call(s.querySelectorAll('.steps .st'), function (x) { return x.textContent.trim(); });
    var p = d.createElement('p'); p.className = 'acts';
    var b = d.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Save to My checklists';
    b.addEventListener('click', function () {
      if (window.EAList && window.EAList.add(h.textContent, steps)) {
        b.textContent = 'Saved'; b.disabled = true;
        var a = d.createElement('a'); a.href = 'checklists.html#mylists'; a.textContent = 'Open My checklists'; p.appendChild(a);
      } else { b.textContent = 'Could not save on this device'; }
    });
    p.appendChild(b); s.appendChild(p);
  });
})();
