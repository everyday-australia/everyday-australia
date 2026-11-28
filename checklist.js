// My checklists: a checklist for any task, saved only on this device (localStorage key ea_lists).
(function () {
  'use strict';
  var K = 'ea_lists', MAXL = 60, MAXS = 40;
  function load() { try { var v = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function save(v) { try { localStorage.setItem(K, JSON.stringify(v.slice(0, MAXL))); return true; } catch (e) { return false; } }
  function clean(s, n) { return String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }
  // Used by the Ask page too: window.EAList.add(title, steps)
  window.EAList = { add: function (title, steps) {
    var l = load(), st = (steps || []).map(function (s) { return clean(s, 300); }).filter(Boolean).slice(0, MAXS);
    if (!st.length) return false;
    l.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), title: clean(title, 120) || 'My checklist', steps: st, done: [], t: Date.now() });
    return save(l);
  } };
  var box = document.getElementById('mylists'); if (!box) return;
  function el(t, cls, txt) { var n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function asText(c) { return c.title + '\n' + c.steps.map(function (s, i) { return (c.done.indexOf(i) >= 0 ? '[x] ' : '[ ] ') + (i + 1) + '. ' + s; }).join('\n') + '\n\nMade with Everyday Australia'; }
  function render() {
    var l = load(); box.textContent = '';
    if (!l.length) { box.appendChild(el('p', 'mut', 'No checklists yet. Make one above, or ask for help with any task on the Ask page and tap Save as my checklist.')); return; }
    l.forEach(function (c, ci) {
      var sec = el('section', 'mylist'); sec.appendChild(el('h3', '', c.title));
      var prog = el('p', 'ckp'); sec.appendChild(prog);
      var ul = el('ul', 'mck');
      function upd() { prog.textContent = c.done.length + ' of ' + c.steps.length + ' done' + (c.done.length === c.steps.length ? '. All done, well done!' : ''); }
      c.steps.forEach(function (s, i) {
        var li = el('li'), id = 'ml-' + c.id + '-' + i, cb = el('input'); cb.type = 'checkbox'; cb.id = id; cb.checked = c.done.indexOf(i) >= 0;
        var lb = el('label', '', s); lb.setAttribute('for', id);
        cb.addEventListener('change', function () { var all = load(), me = all.filter(function (x) { return x.id === c.id; })[0]; if (!me) return;
          me.done = me.done.filter(function (x) { return x !== i; }); if (cb.checked) me.done.push(i); c.done = me.done; save(all); upd(); });
        li.appendChild(cb); li.appendChild(lb); ul.appendChild(li);
      });
      sec.appendChild(ul); upd();
      var row = el('div', 'mylistbtns');
      function b(t, fn, cls) { var x = el('button', 'btn ' + (cls || 'supghost'), t); x.type = 'button'; x.addEventListener('click', fn); row.appendChild(x); return x; }
      b(navigator.share ? 'Share' : 'Copy as text', function (ev) { var t = asText(c);
        if (navigator.share) navigator.share({ title: c.title, text: t }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { ev.target.textContent = 'Copied'; }); });
      b('Print', function () { document.body.classList.add('printone'); sec.classList.add('printme'); window.print(); setTimeout(function () { document.body.classList.remove('printone'); sec.classList.remove('printme'); }, 500); });
      b('Clear ticks', function () { var all = load(); all[ci].done = []; save(all); render(); });
      var del = b('Delete', function () { if (del.dataset.armed) { var all = load().filter(function (x) { return x.id !== c.id; }); save(all); render(); return; }
        del.dataset.armed = '1'; del.textContent = 'Tap again to delete'; setTimeout(function () { delete del.dataset.armed; del.textContent = 'Delete'; }, 4000); }, 'mydel');
      sec.appendChild(row); box.appendChild(sec);
    });
  }
  var f = document.getElementById('mkform');
  if (f) f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var title = f.elements.mktitle.value, steps = f.elements.mksteps.value.split('\n');
    var msg = document.getElementById('mkmsg');
    if (!clean(title, 120)) { msg.textContent = 'Give your checklist a name.'; return; }
    if (!steps.some(function (s) { return clean(s, 300); })) { msg.textContent = 'Add at least one step, one per line. Or tap Get the steps for me.'; return; }
    if (window.EAList.add(title, steps)) { f.reset(); msg.textContent = 'Saved. It is in My checklists below.'; render(); document.getElementById('mylists').scrollIntoView({ block: 'start' }); }
    else msg.textContent = 'Could not save. Your browser may be blocking storage.';
  });
  var g = document.getElementById('mkask');
  if (g) g.addEventListener('click', function () { var t = clean(document.getElementById('mktitle').value, 200);
    location.href = 'ask.html?q=' + encodeURIComponent(t ? 'Make me a step by step checklist to ' + t : '') ; });
  window.addEventListener('storage', function (ev) { if (ev.key === K) render(); });
  render();
})();
