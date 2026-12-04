/* English test score checker. Minimum scores from the Department of Home Affairs for tests taken on or after 7 August 2025.
   Checked 3 December 2026. Order of each array: listening, reading, writing, speaking. */
(function () {
  'use strict';
  var T = {
    pte:   { name: 'PTE Academic', min: 10, max: 90, step: 1,
             sup: [69,70,85,88], pro: [58,59,69,76], com: [47,48,51,54], voc: [33,36,29,24] },
    ielts: { name: 'IELTS (Academic or General Training)', min: 0, max: 9, step: 0.5,
             sup: [8,8,8,8], pro: [7,7,7,7], com: [6,6,6,6], voc: [5,5,5,5] },
    toefl: { name: 'TOEFL iBT', min: 0, max: 30, step: 1,
             sup: [26,27,30,28], pro: [22,22,26,24], com: [16,16,19,19], voc: [8,8,9,14] },
    c1:    { name: 'Cambridge C1 Advanced', min: 80, max: 230, step: 1,
             sup: [186,190,210,208], pro: [175,179,193,194], com: [163,163,170,179], voc: null },
    celpip:{ name: 'CELPIP General', min: 1, max: 12, step: 1,
             sup: [10,10,12,10], pro: [9,8,10,8], com: [7,7,7,7], voc: [5,5,5,5] },
    lc:    { name: 'LANGUAGECERT Academic', min: 0, max: 100, step: 1,
             sup: [80,83,89,89], pro: [67,71,78,82], com: [57,60,64,70], voc: [41,44,45,54] },
    met:   { name: 'Michigan English Test (MET)', min: 0, max: 80, step: 1,
             sup: null, pro: [61,63,74,59], com: [56,55,57,48], voc: [49,47,45,38] },
    oet:   { name: 'OET', min: 0, max: 500, step: 10,
             sup: [390,400,420,400], pro: [350,360,380,360], com: [290,310,290,330], voc: [220,240,200,270] }
  };
  var SK = ['Listening', 'Reading', 'Writing', 'Speaking'];
  var LV = [['sup', 'Superior English', 'Skilled points for English: 20.'],
            ['pro', 'Proficient English', 'Skilled points for English: 10.'],
            ['com', 'Competent English', 'Skilled points for English: 0. This is the minimum for points-tested skilled visas.'],
            ['voc', 'Vocational English', 'This meets the level used for some work visas, such as the Skills in Demand (482) Core Skills stream. It is below the minimum for points-tested skilled visas.']];

  function $(id) { return document.getElementById(id); }
  var form = $('ecForm'); if (!form) return;
  var sel = $('ecTest'), out = $('ecOut'), ins = [$('ecL'), $('ecR'), $('ecW'), $('ecS')];

  function setRange() {
    var t = T[sel.value];
    ins.forEach(function (i) { i.min = t.min; i.max = t.max; i.step = t.step; i.placeholder = t.min + ' to ' + t.max; });
  }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function p(txt, cls) { var e = document.createElement('p'); if (cls) e.className = cls; e.textContent = txt; return e; }

  function check(ev) {
    if (ev) ev.preventDefault();
    var t = T[sel.value], v = ins.map(function (i) { return parseFloat(i.value); });
    clear(out);
    if (v.some(function (x) { return isNaN(x); })) { out.appendChild(p('Enter all four scores.', 'note')); return; }
    if (v.some(function (x) { return x < t.min || x > t.max; })) { out.appendChild(p('Each ' + t.name + ' score must be between ' + t.min + ' and ' + t.max + '.', 'note')); return; }
    var got = null;
    for (var k = 0; k < LV.length; k++) {
      var need = t[LV[k][0]]; if (!need) continue;
      if (v.every(function (x, i) { return x >= need[i]; })) { got = LV[k]; break; }
    }
    var h = document.createElement('h3');
    h.textContent = got ? 'Your result: ' + got[1] : 'Below Vocational English';
    out.appendChild(h);
    out.appendChild(p(got ? got[2] : 'These scores do not reach any of the levels in this checker. Functional English uses an overall score instead; see the table on this page.'));
    // Next level up: what is still short
    var idx = got ? LV.indexOf(got) : LV.length;
    for (var j = idx - 1; j >= 0; j--) {
      var nd = t[LV[j][0]]; if (!nd) continue;
      var gaps = [];
      v.forEach(function (x, i) { if (x < nd[i]) gaps.push(SK[i] + ' ' + x + ' (need ' + nd[i] + ')'); });
      out.appendChild(p('To reach ' + LV[j][1] + ': ' + gaps.join(', ') + '.'));
      break;
    }
    out.appendChild(p('Your level is set by your lowest skill, not your overall score. The test must be taken at a test centre (not online or at home) within 3 years before you apply, depending on the visa. Check the official Home Affairs page before you rely on this.', 'mut'));
  }
  sel.addEventListener('change', function () { setRange(); clear(out); });
  form.addEventListener('submit', check);
  $('ecReset').addEventListener('click', function () { ins.forEach(function (i) { i.value = ''; }); clear(out); });
  setRange();
})();
