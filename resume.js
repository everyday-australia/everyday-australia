/* Everyday Australia: resume builder and job application tracker. Saved only on this device. */
(function () {
  'use strict';
  var d = document, root = d.getElementById('jobtool'); if (!root) return;
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var sample = null; try { if (window.claude && window.claude.use) window.claude.use('sample').then(function (s) { sample = s; }); } catch (e) { }
  var bar = el('div', 'mktabs'), pr = el('div'), pt = el('div');
  [['cv', 'Resume builder', pr], ['track', 'Job tracker', pt]].forEach(function (t, i) { var b = el('button', 'mktab', t[1]); b.type = 'button'; b.setAttribute('aria-selected', String(!i)); b.onclick = function () { [].forEach.call(bar.children, function (x) { x.setAttribute('aria-selected', String(x === b)); }); pr.hidden = t[0] !== 'cv'; pt.hidden = t[0] !== 'track'; if (t[0] === 'track') track(); }; bar.appendChild(b); });
  root.appendChild(bar); root.appendChild(pr); root.appendChild(pt); pt.hidden = true;
  // ---------- resume ----------
  var C = jget('ea_cv', { exp: [{}], edu: [{}] });
  function fld(lbl, key, ta, ph) { var p = el('p'), l = el('label', null, lbl), i = el(ta ? 'textarea' : 'input'); l.style.cssText = 'display:block;font-weight:700'; i.id = 'cv_' + key; l.htmlFor = i.id; i.style.width = '100%'; if (ta) i.rows = ta; i.placeholder = ph || ''; i.value = C[key] || ''; i.oninput = function () { C[key] = i.value.slice(0, 1500); jset('ea_cv', C); }; p.appendChild(l); p.appendChild(i); return p; }
  pr.appendChild(el('p', null, 'Fill in the boxes, then tap Print or save as PDF. Australian employers usually want 2 to 3 pages, no photo, no date of birth and no marital status.'));
  [['Full name', 'name'], ['Phone', 'phone', 0, '04xx xxx xxx'], ['Email', 'email'], ['Suburb and state', 'where', 0, 'For example Blacktown NSW'], ['Work rights (optional)', 'rights', 0, 'For example Australian citizen, or full work rights'], ['Career summary', 'summary', 3, '2 to 3 sentences: who you are, your strengths and the job you want'], ['Key skills (one per line)', 'skills', 4], ['Languages', 'langs', 0, 'For example English, Bengali'], ['Licences and checks', 'lic', 0, 'For example NSW driver licence, White Card, Working With Children Check']].forEach(function (f) { pr.appendChild(fld(f[0], f[1], f[2], f[3])); });
  if (sample || true) { var aib = el('button', 'aibtn', 'Help me write my summary (AI)'); aib.type = 'button'; aib.hidden = true; pr.insertBefore(aib, pr.children[7]); setTimeout(function () { aib.hidden = !sample; }, 1500);
    aib.onclick = function () { if (!sample) return; aib.disabled = true; aib.textContent = 'Writing...'; sample('Write a 2 to 3 sentence career summary for an Australian resume. Plain English, first person not needed, no em dashes, no made-up facts: use only these details. Skills: ' + (C.skills || '') + '. Experience: ' + (C.exp || []).map(function (x) { return (x.role || '') + ' at ' + (x.org || ''); }).join('; ') + '. Current notes: ' + (C.summary || '') + '. Reply with the summary only.', { modelTier: 'quick' }).then(function (r) { var t = String((r && r.text) || '').trim(); if (t) { C.summary = t.slice(0, 600); jset('ea_cv', C); d.getElementById('cv_summary').value = C.summary; } }).catch(function () { }).then(function () { aib.disabled = false; aib.textContent = 'Help me write my summary (AI)'; }); }; }
  function list(key, title, fields) {
    var w = el('div'); pr.appendChild(el('h3', null, title)); pr.appendChild(w);
    function draw() { w.textContent = ''; (C[key] || []).forEach(function (x, k) { var c = el('div', 'card'); fields.forEach(function (f) { var i = el(f[2] ? 'textarea' : 'input'); i.placeholder = f[1]; i.setAttribute('aria-label', f[1]); i.style.cssText = 'width:100%;margin:3px 0'; if (f[2]) i.rows = f[2]; i.value = x[f[0]] || ''; i.oninput = function () { C[key][k][f[0]] = i.value.slice(0, 1200); jset('ea_cv', C); }; c.appendChild(i); }); var rm = el('button', 'chip', 'Remove'); rm.type = 'button'; rm.onclick = function () { C[key].splice(k, 1); jset('ea_cv', C); draw(); }; c.appendChild(rm); w.appendChild(c); }); }
    draw(); var add = el('button', 'btn', 'Add ' + title.toLowerCase().replace(/s$/, '')); add.type = 'button'; add.onclick = function () { (C[key] = C[key] || []).push({}); jset('ea_cv', C); draw(); }; pr.appendChild(add);
  }
  list('exp', 'Work experience', [['role', 'Job title'], ['org', 'Employer and suburb'], ['when', 'Dates, for example Mar 2023 to now'], ['did', 'What you did and achieved (one per line)', 4]]);
  list('edu', 'Education and training', [['what', 'Qualification or course'], ['where', 'Where you studied'], ['when', 'Year finished']]);
  pr.appendChild(fld('Referees', 'refs', 2, 'Available on request'));
  var a = el('p', 'acts'), pb = el('button', 'btn', 'Print or save as PDF'), cb = el('button', 'btn', 'Write a cover letter'); pb.type = cb.type = 'button'; a.appendChild(pb); a.appendChild(cb); pr.appendChild(a);
  pr.appendChild(el('p', 'mut', 'Your resume stays on this phone. Check spelling and dates before you send it.'));
  function lines(s) { return String(s || '').split(/\n+/).map(function (x) { return x.replace(/^[-•*]\s*/, '').trim(); }).filter(Boolean); }
  pb.onclick = function () {
    var w = window.open('', '_blank'); if (!w) return;
    var h = '<!doctype html><meta charset="utf-8"><title>' + esc(C.name || 'Resume') + '</title><style>body{font:11pt/1.45 Georgia,serif;max-width:180mm;margin:12mm auto;color:#111}h1{font:700 22pt Arial,sans-serif;margin:0}h2{font:700 12pt Arial,sans-serif;border-bottom:1px solid #999;margin:14pt 0 4pt;text-transform:none}.c{color:#444}.r{display:flex;justify-content:space-between;gap:8pt}ul{margin:2pt 0 6pt 16pt;padding:0}@page{margin:12mm}</style>' +
      '<h1>' + esc(C.name) + '</h1><p class="c">' + [C.phone, C.email, C.where].filter(Boolean).map(esc).join(' · ') + (C.rights ? '<br>' + esc(C.rights) : '') + '</p>' +
      (C.summary ? '<h2>Summary</h2><p>' + esc(C.summary) + '</p>' : '') +
      (lines(C.skills).length ? '<h2>Key skills</h2><ul>' + lines(C.skills).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      ((C.exp || []).some(function (x) { return x.role; }) ? '<h2>Work experience</h2>' + C.exp.filter(function (x) { return x.role; }).map(function (x) { return '<div class="r"><b>' + esc(x.role) + ', ' + esc(x.org) + '</b><span>' + esc(x.when) + '</span></div><ul>' + lines(x.did).map(function (y) { return '<li>' + esc(y) + '</li>'; }).join('') + '</ul>'; }).join('') : '') +
      ((C.edu || []).some(function (x) { return x.what; }) ? '<h2>Education and training</h2>' + C.edu.filter(function (x) { return x.what; }).map(function (x) { return '<div class="r"><span><b>' + esc(x.what) + '</b>, ' + esc(x.where) + '</span><span>' + esc(x.when) + '</span></div>'; }).join('') : '') +
      (C.langs ? '<h2>Languages</h2><p>' + esc(C.langs) + '</p>' : '') + (C.lic ? '<h2>Licences and checks</h2><p>' + esc(C.lic) + '</p>' : '') +
      '<h2>Referees</h2><p>' + esc(C.refs || 'Available on request') + '</p><script>setTimeout(function(){print()},300)<\/script>';
    w.document.write(h); w.document.close();
  };
  cb.onclick = function () { location.href = 'letter-writer.html'; };
  // ---------- tracker ----------
  var ST = ['Saved', 'Applied', 'Interview', 'Offer', 'Not this time'];
  function track() {
    pt.textContent = ''; var T = jget('ea_jobs', []);
    var f = el('form', 'card'), j = el('input'), o = el('input'), u = el('input'), b = el('button', 'btn', 'Add job');
    j.placeholder = 'Job title'; o.placeholder = 'Employer'; u.placeholder = 'Job ad link (optional)'; u.type = 'url'; b.type = 'submit'; [j, o, u].forEach(function (x) { x.setAttribute('aria-label', x.placeholder); x.style.cssText = 'width:100%;margin:3px 0'; f.appendChild(x); }); f.appendChild(b);
    f.onsubmit = function (e) { e.preventDefault(); if (!j.value.trim()) return; T.unshift({ j: j.value.trim().slice(0, 80), o: o.value.trim().slice(0, 60), u: /^https:\/\//.test(u.value) ? u.value.slice(0, 300) : '', s: 'Saved', t: Date.now(), n: '' }); jset('ea_jobs', T); track(); };
    pt.appendChild(f);
    var counts = ST.map(function (s) { return s + ': ' + T.filter(function (x) { return x.s === s; }).length; }).join(' · '); pt.appendChild(el('p', 'mut', counts));
    T.forEach(function (x, k) {
      var c = el('div', 'card'); c.appendChild(el('b', null, x.j + (x.o ? ' · ' + x.o : '')));
      var s = el('select'); s.setAttribute('aria-label', 'Status'); ST.forEach(function (v) { s.appendChild(new Option(v, v)); }); s.value = x.s; s.onchange = function () { T[k].s = s.value; jset('ea_jobs', T); track(); };
      var n = el('textarea'); n.rows = 2; n.placeholder = 'Notes: interview date, contact person, follow up'; n.setAttribute('aria-label', 'Notes'); n.style.width = '100%'; n.value = x.n || ''; n.oninput = function () { T[k].n = n.value.slice(0, 500); jset('ea_jobs', T); };
      c.appendChild(s); c.appendChild(n);
      var a2 = el('p', 'acts'); if (x.u) { var l = el('a', 'btn', 'Open job ad'); l.href = x.u; l.target = '_blank'; l.rel = 'noopener'; a2.appendChild(l); }
      var rm = el('button', 'chip', 'Remove'); rm.type = 'button'; rm.onclick = function () { T.splice(k, 1); jset('ea_jobs', T); track(); }; a2.appendChild(rm); c.appendChild(a2);
      c.appendChild(el('p', 'mut', 'Added ' + new Date(x.t).toLocaleDateString('en-AU'))); pt.appendChild(c);
    });
    if (!T.length) pt.appendChild(el('p', 'mut', 'Save jobs you want to apply for and track where each one is up to.'));
    pt.appendChild(el('p', 'note', 'Never pay to apply for a job, and never send your bank details or tax file number before you have a real written offer.'));
  }
})();
