/* Sleepy Possum maths helper: step-by-step answers for school maths.
   Everything runs on the device. Exact fractions (no rounding errors) using whole-number arithmetic.
   Handles: sums with brackets, powers, fractions and percentages; equations with one letter (linear);
   quadratic equations. Anything else gets a plain "cannot do this yet" message, never a guess. */
(function (root) {
  'use strict';
  /* ---------- exact fractions ---------- */
  function gcd(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { var t = a % b; a = b; b = t; } return a; }
  function F(n, d) { if (d === undefined) d = 1n; if (d === 0n) throw new Error('DIV0'); if (d < 0n) { n = -n; d = -d; } var g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; }
  var ZERO = F(0n), ONE = F(1n);
  function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return F(a.n * b.n, a.d * b.d); }
  function div(a, b) { if (b.n === 0n) throw new Error('DIV0'); return F(a.n * b.d, a.d * b.n); }
  function neg(a) { return F(-a.n, a.d); }
  function isZero(a) { return a.n === 0n; }
  function isInt(a) { return a.d === 1n; }
  function eq(a, b) { return a.n === b.n && a.d === b.d; }
  function powF(a, k) { if (k < 0) { if (isZero(a)) throw new Error('DIV0'); a = div(ONE, a); k = -k; } var r = ONE; for (var i = 0; i < k; i++) r = mul(r, a); return r; }
  function fromDecimal(s) { var p = s.split('.'); if (p.length === 1) return F(BigInt(s)); var den = 10n ** BigInt(p[1].length); return F(BigInt(p[0] + p[1]), den); }
  function toNum(a) { return Number(a.n) / Number(a.d); }
  function dec(a) { var v = toNum(a); if (!isFinite(v)) return ''; var r = Math.abs(v) >= 1000 ? v.toFixed(2) : v.toPrecision(6); r = String(parseFloat(r)); return r.replace('-', '−'); }
  function show(a) { var s = (a.n < 0n ? '−' : '') + String(a.n < 0n ? -a.n : a.n); return isInt(a) ? s : s + '/' + a.d; }
  function showBoth(a) { if (isInt(a)) return show(a); var d = dec(a); var exact = eq(a, fromDecimalSafe(d)); return show(a) + ' (' + (exact ? 'which is ' : 'about ') + d + ')'; }
  function fromDecimalSafe(d) { try { var t = d.replace('−', '-'); if (!/^-?\d+(\.\d+)?$/.test(t)) return F(1n, 3n * 7919n); var ng = t[0] === '-'; var v = fromDecimal(ng ? t.slice(1) : t); return ng ? neg(v) : v; } catch (e) { return F(1n, 3n * 7919n); } }

  /* ---------- tokens ---------- */
  function clean(s) {
    return String(s).replace(/[×✕✖·•]/g, '*').replace(/[÷]/g, '/').replace(/[−–—]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3')
      .replace(/\bof\b/gi, '*').replace(/\b(times|multiplied by)\b/gi, '*').replace(/\b(divided by|over)\b/gi, '/').replace(/\bplus\b/gi, '+').replace(/\bminus\b/gi, '-')
      .replace(/,(?=\d{3}\b)/g, '').replace(/\s+/g, ' ').trim();
  }
  function tokens(s) {
    var out = [], i = 0, m;
    while (i < s.length) {
      var c = s[i];
      if (c === ' ') { i++; continue; }
      if ((m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i)))) { var t = m[0][0] === '.' ? '0' + m[0] : m[0]; if (t.length > 18) throw new Error('BIG'); out.push({ t: 'num', v: fromDecimal(t), s: t }); i += m[0].length; continue; }
      if (/[a-zA-Z]/.test(c)) { if (/[a-zA-Z]/.test(s[i + 1] || '')) throw new Error('WORD'); out.push({ t: 'var', v: c.toLowerCase() }); i++; continue; }
      if ('+-*/^()=%'.indexOf(c) > -1) { out.push({ t: c }); i++; continue; }
      throw new Error('CHAR:' + c);
    }
    return out;
  }
  /* ---------- parser: builds a small tree ---------- */
  function parse(tk) {
    var p = 0;
    function peek() { return tk[p]; }
    function expr() { var l = term(); while (peek() && (peek().t === '+' || peek().t === '-')) { var o = tk[p++].t; var r = term(); l = { o: o, l: l, r: r }; } return l; }
    function startsFactor(t) { return t && (t.t === 'num' || t.t === 'var' || t.t === '('); }
    function term() {
      var l = unary();
      for (;;) {
        var t = peek();
        if (t && (t.t === '*' || t.t === '/')) { p++; var r = unary(); l = { o: t.t, l: l, r: r }; }
        else if (startsFactor(t)) { var r2 = power(); l = { o: '*', l: l, r: r2, imp: true }; }
        else break;
      }
      return l;
    }
    function unary() { if (peek() && peek().t === '-') { p++; return { o: 'neg', l: unary() }; } if (peek() && peek().t === '+') { p++; return unary(); } return power(); }
    function power() {
      var b = primary();
      if (peek() && peek().t === '^') {
        p++; var ng = false; if (peek() && peek().t === '-') { ng = true; p++; }
        var e = tk[p++]; if (!e || e.t !== 'num' || !isInt(e.v) || e.v.n > 12n) throw new Error('POW');
        b = { o: '^', l: b, k: Number(e.v.n) * (ng ? -1 : 1) };
      }
      while (peek() && peek().t === '%') { p++; b = { o: '%', l: b }; }
      return b;
    }
    function primary() {
      var t = tk[p++]; if (!t) throw new Error('END');
      if (t.t === 'num') return { num: t.v, s: t.s };
      if (t.t === 'var') return { v: t.v };
      if (t.t === '(') { var e = expr(); if (!tk[p] || tk[p].t !== ')') throw new Error('BRACKET'); p++; return { o: 'grp', l: e }; }
      throw new Error('SYNTAX');
    }
    var e = expr(); if (p < tk.length) throw new Error(tk[p].t === ')' ? 'BRACKET' : 'SYNTAX'); return e;
  }
  /* ---------- printing a tree ---------- */
  function prec(n) { if (n.num || n.v || n.o === 'grp' || n.o === '%') return 9; if (n.o === '^') return 4; if (n.o === 'neg') return 3; if (n.o === '*' || n.o === '/') return 2; return 1; }
  function str(n) {
    if (n.num) { var s = show(n.num); return s; }
    if (n.v) return n.v;
    if (n.o === 'grp') return '(' + str(n.l) + ')';
    if (n.o === '%') return str(n.l) + '%';
    if (n.o === 'neg') return '−' + wrap(n.l, 3);
    if (n.o === '^') return wrap(n.l, 5) + sup(n.k);
    if (n.o === '*' && n.imp && n.l.num && isInt(n.l.num) && n.l.num.n >= 0n && (n.r.v || n.r.o === 'grp' || (n.r.o === '^' && (n.r.l.v || n.r.l.o === 'grp')))) return str(n.l) + str(n.r);
    var sym = n.o === '*' ? ' × ' : n.o === '/' ? ' ÷ ' : n.o === '+' ? ' + ' : ' − ';
    var L = wrap(n.l, prec(n)), R = wrap(n.r, prec(n) + (n.o === '-' || n.o === '/' ? 1 : 0));
    if (n.r.num && n.r.num.n < 0n) R = '(' + str(n.r) + ')';
    return L + sym + R;
  }
  function sup(k) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }; return String(k).split('').map(function (c) { return m[c]; }).join(''); }
  function wrap(n, p) { var s = str(n); if (n.num && (n.num.n < 0n || !isInt(n.num)) && p > 1) return '(' + s + ')'; return prec(n) < p ? '(' + s + ')' : s; }
  function hasVar(n) { if (!n) return false; if (n.v) return true; return hasVar(n.l) || hasVar(n.r); }
  function vars(n, set) { if (!n) return set; if (n.v) set[n.v] = 1; vars(n.l, set); vars(n.r, set); return set; }

  /* ---------- sums: one step at a time, in the school order ---------- */
  function isVal(n) { return !!n.num; }
  function val(x) { return { num: x }; }
  /* finds the next thing to work out and returns [newTree, sentence] or null when finished */
  function stepNum(n) {
    if (n.num) return null;
    if (n.o === 'grp') { if (isVal(n.l)) return [n.l, null]; var s = stepNum(n.l); return [{ o: 'grp', l: s[0] }, s[1] ? s[1] : null, 'Brackets first']; }
    if (n.o === '%') { if (!isVal(n.l)) { var a = stepNum(n.l); return [{ o: '%', l: a[0] }, a[1], a[2]]; } var r = div(n.l.num, F(100n)); return [val(r), show(n.l.num) + '% means ' + show(n.l.num) + ' ÷ 100 = ' + show(r), 'Percent']; }
    if (n.o === '^') { if (!isVal(n.l)) { var b = stepNum(n.l); return [{ o: '^', l: b[0], k: n.k }, b[1], b[2]]; } var pr = powF(n.l.num, n.k); return [val(pr), wrap(n.l, 5) + sup(n.k) + ' = ' + show(pr), 'Powers']; }
    if (n.o === 'neg') { if (!isVal(n.l)) { var c = stepNum(n.l); return [{ o: 'neg', l: c[0] }, c[1], c[2]]; } return [val(neg(n.l.num)), null]; }
    /* binary: brackets and powers inside come first, then × ÷ left to right, then + − left to right */
    var deep = firstDeep(n); if (deep) return deep;
    var md = firstOp(n, true); if (md) return md;
    return firstOp(n, false);
  }
  function isBin(n) { return n.o === '+' || n.o === '-' || n.o === '*' || n.o === '/'; }
  function firstDeep(n) {
    if (!isBin(n)) { if (isVal(n)) return null; var s = stepNum(n); return s; }
    var a = firstDeep(n.l); if (a) return [{ o: n.o, l: a[0], r: n.r, imp: n.imp }, a[1], a[2]];
    var b = firstDeep(n.r); if (b) return [{ o: n.o, l: n.l, r: b[0], imp: n.imp }, b[1], b[2]];
    return null;
  }
  function firstOp(n, md) {
    if (!isBin(n)) return null;
    var a = firstOp(n.l, md); if (a) return [{ o: n.o, l: a[0], r: n.r, imp: n.imp }, a[1], a[2]];
    var mine = md ? (n.o === '*' || n.o === '/') : (n.o === '+' || n.o === '-');
    if (mine && isVal(n.l) && isVal(n.r)) {
      var x = n.l.num, y = n.r.num, r = n.o === '+' ? add(x, y) : n.o === '-' ? sub(x, y) : n.o === '*' ? mul(x, y) : div(x, y);
      var sym = n.o === '*' ? '×' : n.o === '/' ? '÷' : n.o === '+' ? '+' : '−';
      return [val(r), wrap(n.l, 3) + ' ' + sym + ' ' + wrap(n.r, 3) + ' = ' + show(r), md ? 'Multiply and divide, left to right' : 'Add and subtract, left to right'];
    }
    var b = firstOp(n.r, md); if (b) return [{ o: n.o, l: n.l, r: b[0], imp: n.imp }, b[1], b[2]];
    return null;
  }
  function solveSum(tree) {
    var steps = [], cur = tree, guard = 0;
    steps.push({ h: 'The sum', t: str(cur) });
    while (!cur.num) {
      if (++guard > 200) throw new Error('LONG');
      var s = stepNum(cur); if (!s) break; cur = s[0];
      if (s[1]) steps.push({ h: s[2] || 'Next', t: s[1], after: cur.num ? '' : str(cur) });
    }
    return { kind: 'sum', steps: steps, answer: showBoth(cur.num), value: cur.num };
  }

  /* ---------- polynomials in one letter, up to power 2 ---------- */
  function P(c, b, a) { return [c || ZERO, b || ZERO, a || ZERO]; }
  function pAdd(p, q) { return [add(p[0], q[0]), add(p[1], q[1]), add(p[2], q[2])]; }
  function pNeg(p) { return [neg(p[0]), neg(p[1]), neg(p[2])]; }
  function pMul(p, q) {
    var r = [ZERO, ZERO, ZERO, ZERO, ZERO];
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) r[i + j] = add(r[i + j], mul(p[i], q[j]));
    if (!isZero(r[3]) || !isZero(r[4])) throw new Error('DEGREE');
    return [r[0], r[1], r[2]];
  }
  function pConst(p) { return isZero(p[1]) && isZero(p[2]); }
  function poly(n) {
    if (n.num) return P(n.num);
    if (n.v) return P(ZERO, ONE);
    if (n.o === 'grp') return poly(n.l);
    if (n.o === 'neg') return pNeg(poly(n.l));
    if (n.o === '%') { var q = poly(n.l); return [div(q[0], F(100n)), div(q[1], F(100n)), div(q[2], F(100n))]; }
    if (n.o === '+') return pAdd(poly(n.l), poly(n.r));
    if (n.o === '-') return pAdd(poly(n.l), pNeg(poly(n.r)));
    if (n.o === '*') return pMul(poly(n.l), poly(n.r));
    if (n.o === '/') { var d = poly(n.r); if (!pConst(d)) throw new Error('VARDIV'); if (isZero(d[0])) throw new Error('DIV0'); var u = poly(n.l); return [div(u[0], d[0]), div(u[1], d[0]), div(u[2], d[0])]; }
    if (n.o === '^') { if (n.k < 0) { var b = poly(n.l); if (!pConst(b)) throw new Error('VARDIV'); return P(powF(b[0], n.k)); } var r = P(ONE), base = poly(n.l); for (var i = 0; i < n.k; i++) r = pMul(r, base); return r; }
    throw new Error('SYNTAX');
  }
  function term1(c, tail, first) { /* "+ 3x" style piece */
    if (isZero(c)) return '';
    var a = c.n < 0n ? neg(c) : c, s = show(a); if (!isInt(a)) s = '(' + s + ')';
    if (tail && eq(a, ONE)) s = '';
    var sign = c.n < 0n ? (first ? '−' : ' − ') : (first ? '' : ' + ');
    return sign + s + tail;
  }
  function pStr(p, x) { var s = term1(p[2], x + '²', true); s += term1(p[1], x, !s); s += term1(p[0], '', !s); return s || '0'; }

  function solveEquation(L, R, x) {
    var steps = [], pl = poly(L), pr = poly(R);
    steps.push({ h: 'The equation', t: str(L) + ' = ' + str(R) });
    var simp = pStr(pl, x) + ' = ' + pStr(pr, x);
    if (simp !== str(L) + ' = ' + str(R)) steps.push({ h: 'Tidy up each side', t: 'Open any brackets and collect like terms:', after: simp });
    if (isZero(pl[2]) && isZero(pr[2]) || eq(pl[2], pr[2])) return linear(pl, pr, x, steps);
    return quadratic(pAdd(pl, pNeg(pr)), x, steps, !(pConst(pr) && isZero(pr[0])));
  }
  function linear(pl, pr, x, steps) {
    if (!isZero(pl[2])) { steps.push({ h: 'Take ' + term1(pl[2], x + '²', true) + ' from both sides', t: 'The ' + x + '² terms are the same on both sides, so they cancel.', after: pStr(P(pl[0], pl[1]), x) + ' = ' + pStr(P(pr[0], pr[1]), x) }); }
    var a = pl[1], b = pl[0], c = pr[1], d = pr[0];
    if (!isZero(c)) {
      var how = c.n < 0n ? 'Add ' + term1(neg(c), x, true) + ' to both sides' : 'Take ' + term1(c, x, true) + ' from both sides';
      a = sub(a, c); steps.push({ h: how, t: 'This puts every ' + x + ' on the left.', after: pStr(P(b, a), x) + ' = ' + show(d) }); c = ZERO;
    }
    if (isZero(a)) {
      if (eq(b, d)) return { kind: 'equation', steps: steps, answer: 'Every number works. Both sides are always equal.', all: true };
      steps.push({ h: 'Look at what is left', t: show(b) + ' = ' + show(d) + ' is never true.' });
      return { kind: 'equation', steps: steps, answer: 'No solution. No number makes this equation true.', none: true };
    }
    if (!isZero(b)) {
      var how2 = b.n < 0n ? 'Add ' + show(neg(b)) + ' to both sides' : 'Take ' + show(b) + ' from both sides';
      d = sub(d, b); steps.push({ h: how2, t: 'This leaves the ' + x + ' term by itself.', after: pStr(P(ZERO, a), x) + ' = ' + show(d) });
    }
    var sol = d;
    if (!eq(a, ONE)) { sol = div(d, a); steps.push({ h: (isInt(a) ? 'Divide both sides by ' + show(a) : 'Divide both sides by ' + show(a)), t: show(d) + ' ÷ ' + (a.n < 0n || !isInt(a) ? '(' + show(a) + ')' : show(a)) + ' = ' + show(sol), after: x + ' = ' + show(sol) }); }
    var lv = add(mul(pl[1], sol), pl[0]), rv = add(mul(pr[1], sol), pr[0]);
    if (!isZero(pl[2])) { lv = add(lv, mul(pl[2], mul(sol, sol))); rv = add(rv, mul(pr[2], mul(sol, sol))); }
    if (!eq(lv, rv)) throw new Error('CHECK');
    steps.push({ h: 'Check', t: 'Put ' + x + ' = ' + show(sol) + ' back in. Left side = ' + show(lv) + ', right side = ' + show(rv) + '. They match.' });
    return { kind: 'equation', steps: steps, answer: x + ' = ' + showBoth(sol), roots: [sol] };
  }
  function isqrt(n) { if (n < 0n) return null; if (n < 2n) return n; var x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }
  function sqrtF(a) { if (a.n < 0n) return null; var p = isqrt(a.n), q = isqrt(a.d); return p * p === a.n && q * q === a.d ? F(p, q) : null; }
  function quadratic(p, x, steps, moved) {
    var a = p[2], b = p[1], c = p[0];
    if (moved) steps.push({ h: 'Move everything to the left side', t: 'Make the right side 0:', after: pStr(p, x) + ' = 0' });
    steps.push({ h: 'Read off a, b and c', t: 'This is a quadratic equation, a' + x + '² + b' + x + ' + c = 0, with a = ' + show(a) + ', b = ' + show(b) + ', c = ' + show(c) + '.' });
    var D = sub(mul(b, b), mul(F(4n), mul(a, c)));
    steps.push({ h: 'Work out b² − 4ac', t: '(' + show(b) + ')² − 4 × (' + show(a) + ') × (' + show(c) + ') = ' + show(mul(b, b)) + ' − (' + show(mul(F(4n), mul(a, c))) + ') = ' + show(D) });
    var two = mul(F(2n), a);
    if (D.n < 0n) { steps.push({ h: 'Look at the sign', t: 'b² − 4ac is negative, so there is no real square root.' }); return { kind: 'quadratic', steps: steps, answer: 'No real solutions.', none: true }; }
    var r = sqrtF(D);
    if (r) {
      steps.push({ h: 'Take the square root', t: '√' + (isInt(D) ? show(D) : '(' + show(D) + ')') + ' = ' + show(r) });
      var x1 = div(add(neg(b), r), two), x2 = div(sub(neg(b), r), two);
      steps.push({ h: 'Use the formula ' + x + ' = (−b ± √(b² − 4ac)) ÷ 2a', t: x + ' = (' + show(neg(b)) + ' + ' + show(r) + ') ÷ ' + show(two) + ' = ' + show(x1) + (isZero(D) ? '' : '   and   ' + x + ' = (' + show(neg(b)) + ' − ' + show(r) + ') ÷ ' + show(two) + ' = ' + show(x2)) });
      [x1, x2].forEach(function (v) { var t = add(add(mul(a, mul(v, v)), mul(b, v)), c); if (!isZero(t)) throw new Error('CHECK'); });
      steps.push({ h: 'Check', t: 'Putting ' + (isZero(D) ? 'this value' : 'each value') + ' back into ' + pStr(p, x) + ' gives 0.' });
      if (isZero(D)) return { kind: 'quadratic', steps: steps, answer: x + ' = ' + showBoth(x1) + ' (one repeated solution)', roots: [x1] };
      var lo = toNum(x1) < toNum(x2) ? [x1, x2] : [x2, x1];
      return { kind: 'quadratic', steps: steps, answer: x + ' = ' + showBoth(lo[0]) + '  or  ' + x + ' = ' + showBoth(lo[1]), roots: lo };
    }
    var sd = Math.sqrt(toNum(D)), n1 = (-toNum(b) + sd) / toNum(two), n2 = (-toNum(b) - sd) / toNum(two);
    function f(v) { return String(parseFloat(v.toFixed(4))).replace('-', '−'); }
    var rootTxt = '√' + (isInt(D) ? show(D) : '(' + show(D) + ')');
    steps.push({ h: 'Use the formula ' + x + ' = (−b ± √(b² − 4ac)) ÷ 2a', t: x + ' = (' + show(neg(b)) + ' ± ' + rootTxt + ') ÷ ' + (two.n < 0n || !isInt(two) ? '(' + show(two) + ')' : show(two)) + '. ' + rootTxt + ' is not a whole number, so the decimal answers are rounded.' });
    var lo2 = n1 < n2 ? [n1, n2] : [n2, n1];
    return { kind: 'quadratic', steps: steps, answer: x + ' ≈ ' + f(lo2[0]) + '  or  ' + x + ' ≈ ' + f(lo2[1]) + ' (rounded to 4 decimal places)', approx: lo2 };
  }

  /* ---------- entry point ---------- */
  var WHY = {
    DIV0: 'This asks to divide by zero, which has no answer.', BIG: 'That number is too long for this helper.', WORD: 'Use one letter for the unknown, like x. Words are not understood here.',
    POW: 'Powers must be a whole number up to 12, like x² or 2^5.', BRACKET: 'A bracket is not closed, or there is an extra one.', END: 'The problem looks unfinished. Check the end of it.',
    SYNTAX: 'Some symbols are in an order this helper cannot read. Check the problem.', DEGREE: 'This has a power higher than 2 after tidying up. This helper stops at x².',
    VARDIV: 'This divides by the unknown letter. This helper cannot do that kind yet.', LONG: 'That sum is too long for this helper.', CHECK: 'The answer did not pass its own check, so it is not shown.',
    TWOVARS: 'This has more than one letter. This helper solves problems with one unknown letter.', TWOEQ: 'Use only one equals sign.', EMPTY: 'Type a problem first, for example 2x + 5 = 9.',
    NOEQ: 'This has a letter but no equals sign, so there is nothing to solve. Add what it equals, for example = 0.'
  };
  function solve(input) {
    try {
      var s = clean(input); if (!s) throw new Error('EMPTY');
      var parts = s.split('='); if (parts.length > 2) throw new Error('TWOEQ');
      if (parts.length === 2 && (!parts[0].trim() || !parts[1].trim())) throw new Error('END');
      var trees = parts.map(function (q) { return parse(tokens(q)); });
      var vs = {}; trees.forEach(function (t) { vars(t, vs); }); var names = Object.keys(vs);
      if (names.length > 1) throw new Error('TWOVARS');
      if (!names.length) {
        if (trees.length === 1) return solveSum(trees[0]);
        var a = solveSum(trees[0]), b = solveSum(trees[1]), same = eq(a.value, b.value);
        return { kind: 'check', steps: [{ h: 'Left side', t: str(trees[0]) + ' = ' + show(a.value) }, { h: 'Right side', t: str(trees[1]) + ' = ' + show(b.value) }], answer: same ? 'True. Both sides equal ' + show(a.value) + '.' : 'False. The left side is ' + show(a.value) + ' and the right side is ' + show(b.value) + '.' };
      }
      if (trees.length === 1) {
        var pp = poly(trees[0]); return { kind: 'simplify', steps: [{ h: 'The expression', t: str(trees[0]) }, { h: 'Open brackets and collect like terms', t: pStr(pp, names[0]) }], answer: pStr(pp, names[0]), note: WHY.NOEQ };
      }
      return solveEquation(trees[0], trees[1], names[0]);
    } catch (e) {
      var k = String(e && e.message || '').split(':')[0];
      if (k === 'CHAR') return { error: 'This symbol is not understood: ' + String(e.message).slice(5) };
      return { error: WHY[k] || 'This helper cannot do that problem yet.' };
    }
  }
  root.EA_maths = { solve: solve };

  /* ---------- page ---------- */
  if (typeof document === 'undefined') return;
  var form = document.getElementById('mxform'); if (!form) return;
  var q = document.getElementById('mxq'), out = document.getElementById('mxout');
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function run() {
    var r = solve(q.value); out.textContent = '';
    if (r.error) { var w = el('p', 'mx-err', r.error); w.setAttribute('role', 'alert'); out.appendChild(w); return; }
    out.appendChild(el('h2', '', 'Step by step'));
    var ol = el('ol', 'mx-steps');
    r.steps.forEach(function (s) { var li = el('li'); li.appendChild(el('b', '', s.h)); li.appendChild(el('span', 'mx-t', s.t)); if (s.after) li.appendChild(el('span', 'mx-after', s.after)); ol.appendChild(li); });
    out.appendChild(ol);
    var box = el('div', 'mx-ans'); box.appendChild(el('span', 'mx-al', r.kind === 'simplify' ? 'Simplified' : 'Answer')); box.appendChild(el('b', '', r.answer)); out.appendChild(box);
    if (r.note) out.appendChild(el('p', 'mut', r.note));
    try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
  [].forEach.call(document.querySelectorAll('[data-mxk]'), function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-mxk'), a = q.selectionStart == null ? q.value.length : q.selectionStart, z = q.selectionEnd == null ? a : q.selectionEnd; q.value = q.value.slice(0, a) + k + q.value.slice(z); q.focus(); try { q.setSelectionRange(a + k.length, a + k.length); } catch (e) {} }); });
  [].forEach.call(document.querySelectorAll('[data-mxe]'), function (b) { b.addEventListener('click', function () { q.value = b.getAttribute('data-mxe'); run(); }); });
  var clr = document.getElementById('mxclear'); if (clr) clr.addEventListener('click', function () { q.value = ''; out.textContent = ''; q.focus(); });
})(typeof window !== 'undefined' ? window : globalThis);
