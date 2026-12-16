/* Sleepy Possum: "Can I park here now?" Copy what the sign says and get a plain answer for the time on your phone. A guide only: the sign on the street is the rule. */
(function () {
  var d = document, f = d.getElementById('pkc'); if (!f) return;
  var $ = function (id) { return d.getElementById(id); }, ans = $('pkans'), sign = $('pksign');
  var LIM = { '0.25': '1/4P', '0.5': '1/2P', '1': '1P', '2': '2P', '3': '3P', '4': '4P' }, NAMES = { stop: 'NO STOPPING', park: 'NO PARKING', clear: 'CLEARWAY', load: 'LOADING ZONE' };
  function hm(v) { var p = v.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function fmt(m) { m = ((m % 1440) + 1440) % 1440; var h = Math.floor(m / 60), n = m % 60, ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return h + (n ? ':' + (n < 10 ? '0' : '') + n : '') + ap; }
  function dayOn(day, set) { return set === 'all' || (set === 'mf' && day >= 1 && day <= 5) || (set === 'ms' && day >= 1 && day <= 6); }
  function run() {
    var type = $('pkt').value, lim = $('pkl').value, a = hm($('pkf').value), b = hm($('pke').value), days = $('pkd').value, allday = $('pkall').checked;
    $('pklw').hidden = type !== 'limit'; $('pkhrs').hidden = allday;
    var now = new Date(), m = now.getHours() * 60 + now.getMinutes(), on = dayOn(now.getDay(), days) && (allday || (a < b ? m >= a && m < b : true));
    var hours = allday ? 'all day' : fmt(a) + ' to ' + fmt(b), dtxt = { all: 'every day', mf: 'Mon to Fri', ms: 'Mon to Sat' }[days];
    sign.className = 'pksign' + (type === 'limit' ? '' : ' red');
    sign.innerHTML = '<b>' + (type === 'limit' ? LIM[lim] : NAMES[type]) + '</b>' + (type === 'limit' && $('pktk').checked ? 'TICKET<br>' : '') + hours.toUpperCase() + '<br>' + dtxt.toUpperCase();
    var t, cls = '';
    if (!allday && a >= b) { t = 'Check the times: the start must be before the end.'; }
    else if (type === 'limit') {
      if (on) { var out = m + Math.round(+lim * 60), end = allday ? 1440 : b;
        t = out <= end ? 'Yes, you can park now. Leave by ' + fmt(out) + '.' : 'Yes, you can park now. The time limit stops at ' + fmt(end) + ', so after that you can stay unless another line on the sign says otherwise.';
        if ($('pktk').checked) t += ' You must pay at the machine or app.'; cls = 'ok'; }
      else { t = 'Yes. The time limit does not apply right now (it runs ' + hours + ', ' + dtxt + '). Check for other lines on the sign.'; cls = 'ok'; }
    } else if (type === 'load') { t = on ? 'No, unless you are a vehicle allowed to use a loading zone. It applies now (' + hours + ', ' + dtxt + ').' : 'The loading zone does not apply right now (it runs ' + hours + ', ' + dtxt + '). Check for other lines on the sign.'; cls = on ? 'no' : 'ok'; }
    else if (type === 'park') { t = on ? 'No parking now. You may only stop briefly to drop off or pick up (under 2 minutes in NSW), staying with the car.' : 'The No Parking rule does not apply right now (it runs ' + hours + ', ' + dtxt + ').'; cls = on ? 'no' : 'ok'; }
    else { t = on ? 'No. Do not stop here now, not even to drop someone off.' : 'This rule does not apply right now (it runs ' + hours + ', ' + dtxt + '). Check for other lines on the sign.'; cls = on ? 'no' : 'ok'; }
    ans.className = 'pkans ' + cls; ans.textContent = t + ' (Time on your phone: ' + fmt(m) + ', ' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()] + '.)';
  }
  f.addEventListener('input', run); f.addEventListener('change', run); f.addEventListener('submit', function (e) { e.preventDefault(); }); run(); setInterval(run, 30000);
})();
