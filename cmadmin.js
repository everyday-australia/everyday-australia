// Community admin page. The admin password stays in this browser tab only (sessionStorage) and is sent only to this site's server.
(function () {
  'use strict';
  var root = document.getElementById('adm'); if (!root) return;
  var API = '/.netlify/functions/community?a=admin';
  function $(id) { return document.getElementById(id); }
  function el(t, cls, txt) { var n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  var tok = ''; try { tok = sessionStorage.getItem('ea_adm') || ''; } catch (e) {}
  function call(body) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok }, body: JSON.stringify(body) })
      .then(function (r) { if (r.status === 401) throw 'auth'; return r.json(); });
  }
  function msgView(m) {
    var d = el('div', 'admmsg');
    d.appendChild(el('b', '', m.name || 'Guest')); d.appendChild(el('span', 'mut', ' · ' + new Date(m.t).toLocaleString('en-AU')));
    if (m.text) d.appendChild(el('p', 'cmtext', m.text));
    if (m.file) {
      var pv = el('button', 'btn', 'Preview ' + (m.file.type === 'application/pdf' ? 'PDF' : 'image') + ': ' + m.file.name); pv.type = 'button';
      pv.addEventListener('click', function () {
        pv.disabled = true;
        call({ op: 'peek', id: m.file.id }).then(function (f) {
          if (f.type === 'application/pdf') { var bin = atob(f.b64), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            var a = el('a', '', 'Download the PDF to check it'); a.href = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' })); a.download = f.name; pv.replaceWith(a); }
          else { var im = el('img', 'cmimg'); im.alt = 'Uploaded image'; im.src = 'data:' + f.type + ';base64,' + f.b64; pv.replaceWith(im); }
        }, function () { pv.disabled = false; });
      });
      d.appendChild(pv);
    }
    return d;
  }
  function btn(t, cls, fn) { var b = el('button', 'btn ' + (cls || ''), t); b.type = 'button'; b.addEventListener('click', function () { b.disabled = true; fn().then(refresh, function () { b.disabled = false; }); }); return b; }
  function refresh() {
    $('admstatus').textContent = 'Loading…';
    return call({ op: 'queue' }).then(function (j) {
      $('admstatus').textContent = j.items.length + ' waiting for review · ' + j.reports + ' reports · ' + j.bans + ' banned visitors';
      var q = $('admqueue'); q.textContent = '';
      if (!j.items.length) q.appendChild(el('p', 'mut', 'Nothing waiting. Well done.'));
      j.items.forEach(function (it) {
        var c = el('div', 'admcard');
        c.appendChild(el('p', 'admwhy', (it.kind === 'reports' ? 'Reported: ' : 'Held by the automatic check: ') + (it.reason || '') + ' · Room: ' + it.roomName));
        c.appendChild(msgView(it.msg));
        var row = el('div', 'admrow');
        row.appendChild(btn('Approve', '', function () { return call({ op: 'approve', id: it.msg.id }); }));
        row.appendChild(btn('Delete', 'admdel', function () { return call({ op: 'reject', id: it.msg.id }); }));
        row.appendChild(btn('Delete and ban', 'admdel', function () { return call({ op: 'reject', id: it.msg.id }).then(function () { return call({ op: 'ban', who: it.who }); }); }));
        c.appendChild(row); q.appendChild(c);
      });
      var sel = $('admroom'); if (!sel.options.length) Object.keys(j.rooms).forEach(function (k) { var o = el('option', '', j.rooms[k]); o.value = k; sel.appendChild(o); });
    }).catch(function (e) { if (e === 'auth') { $('admstatus').textContent = 'Wrong password, or the admin password is not set on Netlify.'; $('admlogin').hidden = false; root.hidden = true; } else $('admstatus').textContent = 'Could not load. The community runs on the live website only.'; });
  }
  function showRoom() {
    var r = $('admroom').value, out = $('admroomlist'); out.textContent = 'Loading…';
    call({ op: 'room', room: r }).then(function (j) {
      out.textContent = '';
      j.msgs.slice().reverse().forEach(function (m) {
        var c = el('div', 'admcard'); if (m.reports) c.appendChild(el('p', 'admwhy', m.reports + ' report(s)'));
        c.appendChild(msgView(m)); var row = el('div', 'admrow');
        row.appendChild(btn('Remove', 'admdel', function () { return call({ op: 'remove', room: r, id: m.id }).then(showRoom); }));
        row.appendChild(btn('Remove and ban', 'admdel', function () { return call({ op: 'remove', room: r, id: m.id }).then(function () { return call({ op: 'ban', who: m.who }); }).then(showRoom); }));
        c.appendChild(row); out.appendChild(c);
      });
    }).catch(function () { out.textContent = 'Could not load this room.'; });
  }
  $('admform').addEventListener('submit', function (ev) { ev.preventDefault(); tok = $('admtok').value; try { sessionStorage.setItem('ea_adm', tok); } catch (e) {} $('admlogin').hidden = true; root.hidden = false; refresh(); });
  $('admrefresh').addEventListener('click', refresh);
  $('admshow').addEventListener('click', showRoom);
  $('admclear').addEventListener('click', function () { call({ op: 'clearreports' }).then(refresh); });
  $('admout').addEventListener('click', function () { try { sessionStorage.removeItem('ea_adm'); } catch (e) {} tok = ''; location.reload(); });
  if (tok) { $('admlogin').hidden = true; root.hidden = false; refresh(); }
})();
