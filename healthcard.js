/* Everyday Australia: My health card. Saved only on this device (localStorage ea_health). Nothing is sent anywhere. */
(function () {
  'use strict';
  var d = document, box = d.getElementById('hcard'); if (!box) return;
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function load() { try { var v = JSON.parse(localStorage.getItem('ea_health') || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem('ea_health', JSON.stringify(H)); msg.textContent = 'Saved on this device.'; } catch (e) { msg.textContent = 'Could not save: storage is full or switched off.'; } }
  var H = load(); H.meds = H.meds || []; H.contacts = H.contacts || [];
  var F = [['name', 'Your name'], ['blood', 'Blood type (if known)'], ['allergies', 'Allergies (medicines, foods, other)'], ['conditions', 'Health conditions'], ['gp', 'Your GP or clinic'], ['gpphone', 'GP phone'], ['pharm', 'Your pharmacy'], ['notes', 'Other notes for emergencies (for example: I speak Bengali)']];
  var form = el('form', 'card'), inputs = {};
  F.forEach(function (f) { var p = el('p'), l = el('label', null, f[1]); l.style.display = 'block'; l.style.fontWeight = '700'; var i = el(f[0] === 'allergies' || f[0] === 'conditions' || f[0] === 'notes' ? 'textarea' : 'input'); i.id = 'h_' + f[0]; l.htmlFor = i.id; i.style.width = '100%'; if (i.tagName === 'TEXTAREA') i.rows = 2; i.value = H[f[0]] || ''; i.maxLength = 300; inputs[f[0]] = i; p.appendChild(l); p.appendChild(i); form.appendChild(p); });
  // medicines
  form.appendChild(el('h3', null, 'My medicines'));
  var mlist = el('div'); form.appendChild(mlist);
  function medRow(m) {
    var r = el('div', 'hrow'), n = el('input'), ds = el('input'), tm = el('input'), x = el('button', 'chip', 'Remove');
    n.placeholder = 'Medicine'; ds.placeholder = 'Dose, for example 1 tablet'; tm.type = 'time'; x.type = 'button';
    n.setAttribute('aria-label', 'Medicine name'); ds.setAttribute('aria-label', 'Dose'); tm.setAttribute('aria-label', 'Time to take');
    n.value = m.n || ''; ds.value = m.d || ''; tm.value = m.t || '08:00';
    x.onclick = function () { r.remove(); }; [n, ds, tm, x].forEach(function (e) { r.appendChild(e); }); mlist.appendChild(r);
  }
  (H.meds.length ? H.meds : [{}]).forEach(medRow);
  var addm = el('button', 'btn', 'Add a medicine'); addm.type = 'button'; addm.onclick = function () { medRow({}); }; form.appendChild(addm);
  // contacts
  form.appendChild(el('h3', null, 'Emergency contacts'));
  var clist = el('div'); form.appendChild(clist);
  function cRow(c) { var r = el('div', 'hrow'), n = el('input'), ph = el('input'), x = el('button', 'chip', 'Remove'); n.placeholder = 'Name and relationship'; ph.placeholder = 'Phone'; ph.type = 'tel'; x.type = 'button'; n.setAttribute('aria-label', 'Contact name'); ph.setAttribute('aria-label', 'Contact phone'); n.value = c.n || ''; ph.value = c.p || ''; x.onclick = function () { r.remove(); }; [n, ph, x].forEach(function (e) { r.appendChild(e); }); clist.appendChild(r); }
  (H.contacts.length ? H.contacts : [{}]).forEach(cRow);
  var addc = el('button', 'btn', 'Add a contact'); addc.type = 'button'; addc.onclick = function () { cRow({}); }; form.appendChild(addc);
  var acts = el('p', 'acts'), sv = el('button', 'btn', 'Save'), pr = el('button', 'btn', 'Print wallet card'), ics = el('button', 'btn', 'Medicine reminders for my calendar'), clr = el('button', 'btn', 'Delete everything');
  sv.type = 'submit'; pr.type = ics.type = clr.type = 'button';
  [sv, pr, ics, clr].forEach(function (b) { acts.appendChild(b); }); form.appendChild(acts);
  var msg = el('p', 'mut'); msg.setAttribute('aria-live', 'polite'); form.appendChild(msg);
  form.appendChild(el('p', 'note', 'This card is for your own use and stays on this phone only. It is not medical advice. Ask your GP or pharmacist about your medicines. In an emergency call 000.'));
  box.appendChild(form);
  function collect() {
    F.forEach(function (f) { H[f[0]] = inputs[f[0]].value.trim().slice(0, 300); });
    H.meds = [].map.call(mlist.querySelectorAll('.hrow'), function (r) { var i = r.querySelectorAll('input'); return { n: i[0].value.trim().slice(0, 60), d: i[1].value.trim().slice(0, 60), t: i[2].value }; }).filter(function (m) { return m.n; });
    H.contacts = [].map.call(clist.querySelectorAll('.hrow'), function (r) { var i = r.querySelectorAll('input'); return { n: i[0].value.trim().slice(0, 60), p: i[1].value.trim().slice(0, 30) }; }).filter(function (c) { return c.n || c.p; });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); collect(); save(); });
  pr.onclick = function () {
    collect(); save();
    var w = window.open('', '_blank'); if (!w) { msg.textContent = 'Allow pop-ups to print the card.'; return; }
    var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var html = '<!doctype html><meta charset="utf-8"><title>Health card</title><style>body{font:14px system-ui,sans-serif;margin:16px}.c{width:85.6mm;min-height:54mm;border:2px solid #c0392b;border-radius:3mm;padding:3mm;box-sizing:border-box;margin-bottom:6mm}h1{font-size:15px;color:#c0392b;margin:0 0 2mm}p{margin:1mm 0;font-size:11px}b{font-weight:700}</style>' +
      '<div class="c"><h1>In an emergency: call 000</h1><p><b>' + esc(H.name) + '</b>' + (H.blood ? ' · Blood ' + esc(H.blood) : '') + '</p><p><b>Allergies:</b> ' + esc(H.allergies || 'none listed') + '</p><p><b>Conditions:</b> ' + esc(H.conditions || 'none listed') + '</p>' + (H.notes ? '<p>' + esc(H.notes) + '</p>' : '') + '</div>' +
      '<div class="c"><h1>Medicines and contacts</h1>' + H.meds.map(function (m) { return '<p>' + esc(m.n) + ' ' + esc(m.d) + (m.t ? ' at ' + esc(m.t) : '') + '</p>'; }).join('') + H.contacts.map(function (c) { return '<p><b>' + esc(c.n) + '</b> ' + esc(c.p) + '</p>'; }).join('') + (H.gp ? '<p><b>GP:</b> ' + esc(H.gp) + ' ' + esc(H.gpphone) + '</p>' : '') + '</div><p>Cut out and fold. Keep it in your wallet.</p><script>setTimeout(function(){print()},300)<\/script>';
    w.document.write(html); w.document.close();
  };
  ics.onclick = function () {
    collect(); save(); if (!H.meds.length) { msg.textContent = 'Add a medicine with a time first.'; return; }
    var now = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; }, day = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate());
    var ev = H.meds.filter(function (m) { return m.t; }).map(function (m, i) {
      return ['BEGIN:VEVENT', 'UID:ea-med-' + i + '-' + day + '@everydayaustralia', 'DTSTAMP:' + day + 'T000000Z', 'DTSTART:' + day + 'T' + m.t.replace(':', '') + '00', 'RRULE:FREQ=DAILY', 'SUMMARY:Take ' + m.n.replace(/[,;\\]/g, ' ') + (m.d ? ' (' + m.d.replace(/[,;\\]/g, ' ') + ')' : ''), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Medicine reminder', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
    });
    var blob = new Blob(['BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Everyday Australia//Health card//EN\r\n' + ev.join('\r\n') + '\r\nEND:VCALENDAR\r\n'], { type: 'text/calendar' });
    var a = d.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'medicine-reminders.ics'; d.body.appendChild(a); a.click(); a.remove();
    msg.textContent = 'Open the downloaded file to add daily reminders to your phone calendar.';
  };
  clr.onclick = function () { if (window.confirm && !window.confirm('Delete your health card from this device?')) return; try { localStorage.removeItem('ea_health'); } catch (e) { } H = { meds: [], contacts: [] }; Object.keys(inputs).forEach(function (k) { inputs[k].value = ''; }); mlist.textContent = ''; clist.textContent = ''; medRow({}); cRow({}); msg.textContent = 'Deleted.'; };
})();
