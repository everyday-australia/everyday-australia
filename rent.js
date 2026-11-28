/* Everyday Australia: renting tools. Affordability check, rental application tracker, and a condition report with photos.
   Everything stays on this device (photos in the browser's own storage). */
(function () {
  'use strict';
  var d = document, root = d.getElementById('renttool'); if (!root) return;
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function jget(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function ld(x) { x = x || new Date(); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // tiny IndexedDB store for photos
  var dbp = null; function db() { if (dbp) return dbp; dbp = new Promise(function (res, rej) { if (!window.indexedDB) return rej(); var r = indexedDB.open('ea_rent', 1); r.onupgradeneeded = function () { r.result.createObjectStore('ph'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(); }; }); return dbp; }
  function put(k, v) { return db().then(function (x) { return new Promise(function (res) { var t = x.transaction('ph', 'readwrite'); t.objectStore('ph').put(v, k); t.oncomplete = res; t.onerror = res; }); }); }
  function getp(k) { return db().then(function (x) { return new Promise(function (res) { var r = x.transaction('ph').objectStore('ph').get(k); r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); }; }); }); }
  function delp(k) { return db().then(function (x) { x.transaction('ph', 'readwrite').objectStore('ph').delete(k); }).catch(function () { }); }
  var bar = el('div', 'mktabs'), P = {};
  [['afford', 'Can I afford it?'], ['apps', 'My applications'], ['report', 'Condition report']].forEach(function (t, i) { var b = el('button', 'mktab', t[1]); b.type = 'button'; b.dataset.t = t[0]; b.setAttribute('aria-selected', String(!i)); b.onclick = function () { show(t[0]); }; bar.appendChild(b); P[t[0]] = el('div'); });
  root.appendChild(bar); Object.keys(P).forEach(function (k) { root.appendChild(P[k]); });
  function show(n) { [].forEach.call(bar.children, function (b) { b.setAttribute('aria-selected', String(b.dataset.t === n)); }); Object.keys(P).forEach(function (k) { P[k].hidden = k !== n; }); ({ afford: afford, apps: apps, report: report })[n](); }
  // ---------- affordability ----------
  function afford() {
    var p = P.afford; p.textContent = ''; var A = jget('ea_afford', { pay: '', rent: '' });
    var r = el('div', 'hrow'), pay = el('input'), rent = el('input'); pay.type = rent.type = 'number'; pay.placeholder = 'Household take-home pay per week $'; rent.placeholder = 'Weekly rent $'; pay.setAttribute('aria-label', 'Household take-home pay per week'); rent.setAttribute('aria-label', 'Weekly rent'); pay.value = A.pay; rent.value = A.rent; r.appendChild(pay); r.appendChild(rent); p.appendChild(r);
    var out = el('div'); out.setAttribute('aria-live', 'polite'); p.appendChild(out);
    function calc() {
      jset('ea_afford', { pay: pay.value, rent: rent.value }); out.textContent = '';
      var w = +pay.value, rr = +rent.value; if (!(w > 0)) return;
      out.appendChild(el('p', null, 'At 30% of take-home pay, a rent of up to $' + Math.floor(w * 0.3) + ' a week is often seen as affordable.'));
      if (rr > 0) { var pc = rr / w * 100; out.appendChild(el('p', pc > 30 ? 'note' : 'dok', 'This rent is ' + pc.toFixed(0) + '% of your take-home pay. ' + (pc > 30 ? 'Above 30% is often called rental stress. Check if you can get Rent Assistance.' : 'That is within the 30% guide.'))); out.appendChild(el('p', 'mut', 'Bond is usually up to 4 weeks of rent: about $' + (rr * 4).toLocaleString('en-AU') + '. Monthly rent: about $' + Math.round(rr * 52 / 12).toLocaleString('en-AU') + '.')); }
    }
    pay.oninput = rent.oninput = calc; calc();
    p.appendChild(el('p', 'mut', 'The 30% guide is a common rule of thumb, not a law. Check bond limits for your state, and Rent Assistance on the Services Australia website.'));
  }
  // ---------- application tracker ----------
  var ST = ['Want to see', 'Inspected', 'Applied', 'Approved', 'Signed lease', 'Not this one'];
  function apps() {
    var p = P.apps; p.textContent = ''; var L = jget('ea_rentapps', []);
    var f = el('form', 'card'), a = el('input'), rr = el('input'), ag = el('input'), b = el('button', 'btn', 'Add place'); a.placeholder = 'Address or suburb'; rr.placeholder = 'Rent $ per week'; rr.type = 'number'; ag.placeholder = 'Agent or landlord (optional)';
    [a, rr, ag].forEach(function (x) { x.setAttribute('aria-label', x.placeholder); x.style.cssText = 'width:100%;margin:3px 0'; f.appendChild(x); }); b.type = 'submit'; f.appendChild(b);
    f.onsubmit = function (e) { e.preventDefault(); if (!a.value.trim()) return; L.unshift({ a: a.value.trim().slice(0, 100), r: +rr.value || 0, g: ag.value.trim().slice(0, 60), s: ST[0], n: '', t: Date.now() }); jset('ea_rentapps', L); apps(); };
    p.appendChild(f);
    L.forEach(function (x, k) {
      var c = el('div', 'card'); c.appendChild(el('b', null, x.a + (x.r ? ' · $' + x.r + ' a week' : ''))); if (x.g) c.appendChild(el('p', 'mut', x.g));
      var s = el('select'); s.setAttribute('aria-label', 'Status'); ST.forEach(function (v) { s.appendChild(new Option(v, v)); }); s.value = x.s; s.onchange = function () { L[k].s = s.value; jset('ea_rentapps', L); };
      var n = el('textarea'); n.rows = 2; n.style.width = '100%'; n.placeholder = 'Notes: inspection time, pros and cons, documents sent'; n.setAttribute('aria-label', 'Notes'); n.value = x.n; n.oninput = function () { L[k].n = n.value.slice(0, 600); jset('ea_rentapps', L); };
      var rm = el('button', 'chip', 'Remove'); rm.type = 'button'; rm.onclick = function () { L.splice(k, 1); jset('ea_rentapps', L); apps(); };
      [s, n, rm].forEach(function (z) { c.appendChild(z); }); p.appendChild(c);
    });
    var chk = el('details', 'card'); chk.appendChild(el('summary', null, 'Documents to have ready'));
    var ul = el('ul'); ['Photo ID (licence or passport)', 'Proof of income: recent payslips or a Centrelink statement', 'Rental history or references', 'A short cover note about you'].forEach(function (t) { ul.appendChild(el('li', null, t)); }); chk.appendChild(ul);
    chk.appendChild(el('p', 'note', 'Only send ID to the real agent through their official form. Never pay a holding deposit before you have seen the place and checked the agent.')); p.appendChild(chk);
  }
  // ---------- condition report ----------
  var ROOMS = ['Entry and hallway', 'Living room', 'Kitchen', 'Bedroom 1', 'Bedroom 2', 'Bathroom', 'Laundry', 'Outside and garage'];
  function report() {
    var p = P.report; p.textContent = ''; var C = jget('ea_cond', { addr: '', date: ld(), rooms: {} });
    p.appendChild(el('p', null, 'Walk through the home on move-in day. Note any damage and take photos. Keep this with your official condition report: it helps you get your bond back.'));
    var ad = el('input'); ad.placeholder = 'Address'; ad.setAttribute('aria-label', 'Address'); ad.style.width = '100%'; ad.value = C.addr; ad.oninput = function () { C.addr = ad.value.slice(0, 120); jset('ea_cond', C); }; p.appendChild(ad);
    ROOMS.forEach(function (rm) {
      var R = C.rooms[rm] = C.rooms[rm] || { n: '', ph: [] }, c = el('details', 'card'); c.appendChild(el('summary', null, rm + (R.n || R.ph.length ? ' ✓' : '')));
      var n = el('textarea'); n.rows = 2; n.style.width = '100%'; n.placeholder = 'Marks, stains, damage, things not working'; n.setAttribute('aria-label', rm + ' notes'); n.value = R.n; n.oninput = function () { R.n = n.value.slice(0, 800); jset('ea_cond', C); }; c.appendChild(n);
      var g = el('div', 'phg'); c.appendChild(g);
      function drawPh() { g.textContent = ''; R.ph.forEach(function (id, i) { var w = el('div'), im = el('img'); im.alt = rm + ' photo ' + (i + 1); getp(id).then(function (v) { if (v) im.src = v.src; }); var x = el('button', 'chip', 'Remove'); x.type = 'button'; x.onclick = function () { delp(id); R.ph.splice(i, 1); jset('ea_cond', C); drawPh(); }; w.appendChild(im); w.appendChild(x); g.appendChild(w); }); }
      drawPh();
      var f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.multiple = true; f.setAttribute('aria-label', 'Add photos for ' + rm);
      f.onchange = function () { [].slice.call(f.files || [], 0, 8).forEach(function (file) { var img = new Image(), u = URL.createObjectURL(file); img.onload = function () { var k = Math.min(1, 1000 / Math.max(img.width, img.height)), cv = d.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); var x = cv.getContext('2d'); x.drawImage(img, 0, 0, cv.width, cv.height); var stamp = new Date().toLocaleString('en-AU'); x.font = '600 ' + Math.max(14, cv.width / 30) + 'px system-ui,sans-serif'; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, cv.height - cv.width / 18, cv.width, cv.width / 18); x.fillStyle = '#fff'; x.fillText(stamp, 8, cv.height - cv.width / 60); URL.revokeObjectURL(u); var id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); put(id, { src: cv.toDataURL('image/jpeg', 0.75), t: Date.now() }).then(function () { R.ph.push(id); jset('ea_cond', C); drawPh(); }).catch(function () { }); }; img.src = u; }); f.value = ''; };
      c.appendChild(f); p.appendChild(c);
    });
    var a = el('p', 'acts'), pr = el('button', 'btn', 'Print or save report as PDF'), cl = el('button', 'btn', 'Start a new report'); pr.type = cl.type = 'button'; a.appendChild(pr); a.appendChild(cl); p.appendChild(a);
    jset('ea_cond', C);
    pr.onclick = function () {
      var ids = []; ROOMS.forEach(function (rm) { (C.rooms[rm].ph || []).forEach(function (id) { ids.push(id); }); });
      Promise.all(ids.map(function (id) { return getp(id).catch(function () { return null; }); })).then(function (vals) {
        var m = {}; ids.forEach(function (id, i) { m[id] = vals[i]; });
        var h = '<!doctype html><meta charset="utf-8"><title>Condition report</title><style>body{font:12pt system-ui,sans-serif;max-width:190mm;margin:10mm auto}h1{font-size:18pt}h2{font-size:13pt;margin:12pt 0 4pt;border-bottom:1px solid #999}img{width:48%;margin:1%;vertical-align:top}</style><h1>Condition report: ' + esc(C.addr) + '</h1><p>Made on ' + esc(new Date().toLocaleDateString('en-AU')) + ' with Everyday Australia. Photos are date-stamped.</p>' +
          ROOMS.map(function (rm) { var R = C.rooms[rm]; return '<h2>' + esc(rm) + '</h2><p>' + esc(R.n || 'No notes') + '</p>' + (R.ph || []).map(function (id) { return m[id] ? '<img src="' + m[id].src + '" alt="">' : ''; }).join(''); }).join('') + '<script>setTimeout(function(){print()},600)<\/script>';
        var w = window.open('', '_blank'); if (!w) return; w.document.write(h); w.document.close();
      });
    };
    cl.onclick = function () { if (window.confirm && !window.confirm('Delete this report and its photos from this device?')) return; ROOMS.forEach(function (rm) { (C.rooms[rm] && C.rooms[rm].ph || []).forEach(delp); }); localStorage.removeItem('ea_cond'); report(); };
  }
  show(location.hash === '#condition' ? 'report' : 'afford');
})();
