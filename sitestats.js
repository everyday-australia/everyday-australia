/* AusSteps private visit totals page. Reads the site's own counter (no personal data). */
(function () {
  var box = document.getElementById('st-out'), sel = document.getElementById('st-days');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function merge(list) { var o = {}; list.forEach(function (x) { var k = x[0].replace(/\.html$/, '').replace(/^\/index$/, '/'); o[k] = (o[k] || 0) + x[1]; }); return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  function load() {
    box.innerHTML = '<p>Loading…</p>';
    fetch('/.netlify/functions/stats?days=' + sel.value, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var days = d.byDay.slice().reverse(), max = Math.max.apply(null, days.map(function (x) { return x.views; }).concat([1]));
      var search = 0; d.topReferrers.forEach(function (x) { if (/google\.com$|bing\.com$|duckduckgo|yahoo|googlequicksearchbox/.test(x[0]) && !/corp\.google/.test(x[0])) search += x[1]; });
      var h = '<div class="st-tiles"><div><b>' + d.views + '</b><span>page views</span></div><div><b>' + d.app + '</b><span>from the app</span></div><div><b>' + search + '</b><span>from search engines</span></div></div>';
      h += '<h2>By day</h2><table class="st-t"><tbody>' + days.map(function (x) { return '<tr><th scope="row">' + esc(x.day) + '</th><td><span class="st-bar" style="width:' + Math.round(x.views / max * 100) + '%"></span></td><td>' + x.views + '</td></tr>'; }).join('') + '</tbody></table>';
      h += '<h2>Most viewed pages</h2><ol class="st-l">' + merge(d.topPages).slice(0, 15).map(function (x) { return '<li><a href="' + esc(x[0] === '/' ? 'index.html' : x[0].slice(1) + '.html') + '">' + esc(x[0]) + '</a> <b>' + x[1] + '</b></li>'; }).join('') + '</ol>';
      h += '<h2>Where visitors came from</h2><ol class="st-l">' + (d.topReferrers.length ? d.topReferrers.map(function (x) { return '<li>' + esc(x[0]) + ' <b>' + x[1] + '</b></li>'; }).join('') : '<li>Not recorded yet</li>') + '</ol>';
      h += '<p class="st-n">Visits with no referrer (typed in, bookmarks, links in apps) are not listed above. Counting started on 1 December 2026. Your own visits are included.</p>';
      box.innerHTML = h;
    }).catch(function () { box.innerHTML = '<p>Could not load the numbers right now. Check your connection and try again.</p>'; });
  }
  sel.addEventListener('change', load); load();
})();
